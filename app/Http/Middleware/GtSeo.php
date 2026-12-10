<?php

namespace App\Http\Middleware;

use App\Http\Controllers\GtSeoController;
use Closure;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

/**
 * Search-engine layer for the storefront pages, without touching their templates.
 *
 * Before a page is built: the old addresses (/products?category_id=N, /product/N/name) answer with a
 * permanent redirect to the word addresses (see GtSeoController), and an unknown category answers 404.
 *
 * After a page is built:
 *  - every link to a category or a product is written with its word address;
 *  - a category page gets its own title, description, canonical address, breadcrumbs (main category,
 *    subcategory), links to its subcategories, the first products in the page itself and page links;
 *  - a product page gets the same breadcrumbs, a canonical address and the product data block with
 *    the price that the page shows;
 *  - other pages get the title, description and canonical address they are missing; sign-in and
 *    account pages are marked "noindex".
 *
 * Joined to the "web" group from routes/gt.php; removing that line switches all of this off.
 */
class GtSeo
{
    private const BRAND = 'Giftoy.ge';
    private const HOME_TITLE = 'GIFTOY — სათამაშოები და კანცელარია | ონლაინ მაღაზია საქართველოში';
    private const HOME_H1 = 'GIFTOY — სათამაშოები და კანცელარია';
    private const HOME_DESCRIPTION = 'GIFTOY — სათამაშოებისა და საკანცელარიო ნივთების მაღაზია საქართველოს მასშტაბით: ბათუმი, ქუთაისი, თბილისი, ქობულეთი, ზუგდიდი, ფოთი. შეუკვეთეთ ონლაინ და აიღეთ უახლოეს ფილიალში.';
    private const PICKUP = 'შეუკვეთეთ ონლაინ Giftoy.ge-ზე და აიღეთ უახლოეს ფილიალში: ბათუმი, ქუთაისი, თბილისი, ქობულეთი, ზუგდიდი, ფოთი.';
    private const CITIES = ['batumi' => 'ბათუმი', 'kutaisi' => 'ქუთაისი', 'tbilisi' => 'თბილისი', 'kobuleti' => 'ქობულეთი', 'zugdidi' => 'ზუგდიდი', 'poti' => 'ფოთი'];

    /** Query keys that turn a product list into a search or a filtered view. */
    private const FILTERS = ['title', 'search', 'sort_by', 'price_min', 'price_max', 'hot_offer', 'popular', 'sub_categories', 'sub_category_id'];

    /** path => [title, description, noindex] */
    private const PAGES = [
        'branches' => ['ფილიალები — Giftoy-ს სათამაშოების მაღაზიები საქართველოში', 'Giftoy-ს ფილიალების მისამართები, სამუშაო საათები და რუკა: ბათუმი, ქუთაისი, თბილისი, ფოთი, ზუგდიდი, ქობულეთი და სხვა ქალაქები.', false],
        'contact' => ['კონტაქტი', 'დაგვიკავშირდით: Giftoy-ს საკონტაქტო ინფორმაცია, ტელეფონი და ფილიალების მისამართები.', false],
        'login' => ['ავტორიზაცია', 'შედით თქვენს Giftoy-ს ანგარიშში: შეკვეთები, ფავორიტები და პირადი ფასდაკლებები.', true],
        'register' => ['რეგისტრაცია', 'დარეგისტრირდით Giftoy.ge-ზე და შეუკვეთეთ სათამაშოები ონლაინ.', true],
        'password/reset' => ['პაროლის აღდგენა', 'აღადგინეთ Giftoy-ს ანგარიშის პაროლი.', true],
    ];

    private ?array $tree = null;
    private bool $treeTried = false;

    public function handle(Request $request, Closure $next)
    {
        $early = null;
        try {
            $early = $this->legacy($request);
        } catch (HttpExceptionInterface $e) {
            throw $e;
        } catch (\Throwable $e) {
            report($e);
        }
        if ($early) {
            return $early;
        }

        $response = $next($request);
        try {
            if ($this->applies($request, $response)) {
                $html = $response->getContent();
                if (is_string($html) && strlen($html) < 3000000) {
                    $new = $this->fill($request, $response, $html);
                    $new = $this->noFlash($new ?? $html);
                    if ($new !== null && $new !== $html) {
                        $original = $response->original ?? null;
                        $response->setContent($new);
                        if ($original !== null) {
                            $response->original = $original;
                        }
                    }
                }
            } elseif ($request->is('products_ajax') && $response instanceof JsonResponse && $response->getStatusCode() === 200) {
                $this->addAddresses($response);
            } elseif ($this->isFragment($request, $response)) {
                // Pieces of a page that scripts ask for (search suggestions, the cart): their links get word addresses too.
                $html = $response->getContent();
                $tree = $this->tree();
                if ($tree && is_string($html) && $html !== '' && strlen($html) < 2000000
                    && (strpos($html, '/product/') !== false || strpos($html, 'category_id=') !== false)) {
                    $new = $this->links($html, $tree, rtrim(url('/'), '/'), (string) $request->getHost());
                    if ($new !== $html) {
                        $response->setContent($new);
                    }
                }
            }
            // Data addresses serve the pages' own scripts; they are not pages for search results.
            if ($request->is('products_ajax', 'gt/*', 'autocomplete/*') && method_exists($response, 'header')) {
                $response->headers->set('X-Robots-Tag', 'noindex');
            }
        } catch (\Throwable $e) {
            report($e);
        }

        return $response;
    }

    // ---- before the page: old addresses ---------------------------------------------------------

    private function legacy(Request $request)
    {
        if (! in_array($request->method(), ['GET', 'HEAD'], true) || $request->ajax() || $request->wantsJson()) {
            return null;
        }
        $path = trim($request->path(), '/');
        if ($path === 'products') {
            $raw = $request->query('category_id');
            if ($raw === null || $raw === '' || $raw === '0') {
                return null;
            }
            if (! is_scalar($raw) || ! ctype_digit((string) $raw)) {
                abort(404);
            }
            $id = (int) $raw;
            $tree = GtSeoController::tree();
            $to = $tree['c'][$id]['path'] ?? null;
            if ($to !== null) {
                return redirect(GtSeoController::withQuery($to, $request, ['category_id']), 301);
            }
            if (! isset($tree['c'][$id]) && ! DB::table('categories')->where('infinati_category_id', $id)->exists()) {
                abort(404);
            }

            return null;
        }
        if (preg_match('~^product/(\d{1,9})(?:/[^/]*)?$~', $path, $m)) {
            $row = DB::table('products')->where('id', (int) $m[1])->first(['id', 'slug', 'category_id']);
            if (! $row) {
                return null; // the page itself answers 404
            }
            $to = GtSeoController::productPath(GtSeoController::tree(), (int) $row->id, (string) $row->slug, (int) $row->category_id);
            if (strncmp($to, '/product/', 9) !== 0) {
                return redirect(GtSeoController::withQuery($to, $request, []), 301);
            }
        }

        return null;
    }

    // ---- after the page -------------------------------------------------------------------------

    private function applies(Request $request, $response): bool
    {
        if (! $request->isMethod('GET') || $request->ajax() || ! method_exists($response, 'getContent')
            || ! method_exists($response, 'getStatusCode') || $response->getStatusCode() !== 200) {
            return false;
        }
        $type = (string) $response->headers->get('Content-Type', '');
        if ($type !== '' && stripos($type, 'text/html') === false) {
            return false;
        }

        return ! $request->is('admin', 'admin/*', 'hr', 'hr/*', 'cash', 'cash/*', 'invoices', 'invoices/*', 'gt/*', 'api/*');
    }

    private function isFragment(Request $request, $response): bool
    {
        if (! in_array($request->method(), ['GET', 'POST'], true) || $response instanceof JsonResponse
            || ! method_exists($response, 'getContent') || ! method_exists($response, 'getStatusCode') || $response->getStatusCode() !== 200) {
            return false;
        }
        if (! $request->ajax() && ! $request->isMethod('POST')) {
            return false;
        }
        $type = (string) $response->headers->get('Content-Type', '');
        if ($type !== '' && stripos($type, 'text/html') === false) {
            return false;
        }

        return ! $request->is('admin', 'admin/*', 'hr', 'hr/*', 'cash', 'cash/*', 'invoices', 'invoices/*', 'gt/*', 'api/*');
    }

    private function tree(): ?array
    {
        if (! $this->treeTried) {
            $this->treeTried = true;
            try {
                $this->tree = GtSeoController::tree();
            } catch (\Throwable $e) {
                report($e);
            }
        }

        return $this->tree;
    }

    /** Product lists for the pages' scripts: every product gets its word address as "gt_url". */
    private function addAddresses(JsonResponse $response): void
    {
        $tree = $this->tree();
        $data = $response->getData();
        if (! $tree || ! is_object($data) || ! isset($data->data) || ! is_array($data->data)) {
            return;
        }
        foreach ($data->data as $item) {
            if (is_object($item) && isset($item->id)) {
                $item->gt_url = GtSeoController::productPath($tree, (int) $item->id, (string) ($item->slug ?? ''), (int) ($item->category_id ?? 0));
            }
        }
        $response->setData($data);
    }

    private function fill(Request $request, $response, string $html): ?string
    {
        $end = stripos($html, '</head>');
        if ($end === false) {
            return null;
        }
        $head = substr($html, 0, $end);
        $body = substr($html, $end);
        $path = trim($request->path(), '/');
        $base = rtrim(url('/'), '/');
        $tree = $this->tree();
        $add = [];

        // The page language for search engines is "ka" (the template says "ka_GE", which is not a language code).
        $head = preg_replace('~<html\b([^>]*)\blang=(["\'])ka_GE\2~i', '<html$1lang=$2ka$2', $head, 1) ?? $head;

        $view = null;
        $data = [];
        $original = $response->original ?? null;
        if (is_object($original) && method_exists($original, 'name') && method_exists($original, 'getData')) {
            $view = (string) $original->name();
            $data = (array) $original->getData();
        }

        $title = '';
        if (preg_match('~<title[^>]*>(.*?)</title>~is', $head, $m)) {
            $title = trim(html_entity_decode(strip_tags($m[1]), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
        }
        $hasDescription = (bool) preg_match('~<meta[^>]+name=["\']description["\'][^>]*content=["\'][^"\']{20,}~i', $head);
        $description = '';
        $noindex = false;
        $newTitle = '';
        $canonical = $base . ($path === '' ? '/' : '/' . $path);
        $forceCanonical = false;
        $product = null;

        if ($path === '') {
            // The home page leads with the brand and its two main product groups.
            $head = $this->setMeta($head, self::HOME_TITLE, self::HOME_DESCRIPTION);
            $title = self::HOME_TITLE;
            $hasDescription = true;
            $body = preg_replace('~(<h1[^>]*>)\s*[^<]{3,120}\s*(</h1>)~u', '${1}' . $this->e(self::HOME_H1) . '${2}', $body, 1) ?? $body;
            if ($tree) {
                $body = $this->homePromoCats($body, $tree, $base);
                $body = $this->homePromoSlider($body, $tree, $base);
                $body = $this->homePromoHero($body, $tree, $base);
            }
        } elseif ($view === 'website.pages.products') {
            [$head, $body, $canonical, $noindex, $title] = $this->listing($request, $head, $body, $data, $tree, $base, $title);
            $hasDescription = true;
            $forceCanonical = true;
        } elseif ($view === 'website.pages.product_detail' && isset($data['product']) && is_object($data['product'])) {
            $product = $this->product($data['product'], $tree, $base);
            if ($product) {
                $canonical = $product['url'];
                $forceCanonical = true;
                $name = $this->cut($product['name'], 70 - mb_strlen(' | ' . self::BRAND));
                $where = $product['trail'] ? ' ' . implode(', ', array_reverse(array_column($product['trail'], 0))) . '.' : '';
                $text = $product['name'] . ' — ფასი ' . $product['priceText'] . ' ₾.' . $where . ' შეიძინეთ ონლაინ Giftoy.ge-ზე და აიღეთ უახლოეს ფილიალში.';
                $head = $this->setMeta($head, $name . ' | ' . self::BRAND, $this->cut($text, 170));
                $title = $name . ' | ' . self::BRAND;
                $hasDescription = true;
                [$head, $body] = $this->productPage($head, $body, $product, $base);
            }
        } elseif (isset(self::PAGES[$path])) {
            [$t, $description, $noindex] = self::PAGES[$path];
            if ($title === '') {
                $newTitle = $t . ' | ' . self::BRAND;
            }
        } elseif ($request->is('user', 'user/*', 'cart')) {
            $noindex = true;
            if ($title === '') {
                $newTitle = ($request->is('cart') ? 'კალათა' : 'ჩემი ანგარიში') . ' | ' . self::BRAND;
            }
        } else {
            $h1 = $this->h1($html);
            if ($title === '' && $h1 !== '') {
                $newTitle = $this->cut($h1, 60) . ' | ' . self::BRAND;
            }
            if (! $hasDescription && $h1 !== '') {
                $text = $this->lead($html);
                $description = $text !== '' ? $text : ($h1 . ' — Giftoy.ge, სათამაშოებისა და საკანცელარიო ნივთების ონლაინ მაღაზია საქართველოში.');
            }
        }
        // Search result lists are not pages of their own.
        if ($request->query('title') || $request->query('search')) {
            $noindex = true;
        }

        if ($newTitle !== '') {
            $tag = '<title>' . $this->e($newTitle) . '</title>';
            if (preg_match('~<title[^>]*>.*?</title>~is', $head)) {
                $head = preg_replace('~<title[^>]*>.*?</title>~is', $tag, $head, 1) ?? $head;
            } else {
                $add[] = $tag;
            }
            $title = $newTitle;
        }
        if (! $hasDescription && $description !== '') {
            $description = $this->cut($description, 160);
            $add[] = '<meta name="description" content="' . $this->e($description) . '">';
        }
        $hasCanonical = (bool) preg_match('~<link[^>]+rel=["\']canonical["\']~i', $head);
        if ($noindex) {
            // A page kept out of search results names no canonical address: the two would contradict each other.
            $head = $this->setRobots($head, 'noindex, follow', $add);
            if ($forceCanonical) {
                $head = $this->setAddress($head, $this->shareAddress($request, $base, $path, $canonical, $view), $add, false);
            }
            $head = preg_replace('~<link[^>]+rel=["\']canonical["\'][^>]*>\s*~i', '', $head) ?? $head;
        } elseif ($forceCanonical) {
            $head = $this->setAddress($head, $canonical, $add, true);
        } elseif (! $hasCanonical) {
            $add[] = '<link rel="canonical" href="' . $this->e($canonical) . '">';
        }
        if (! preg_match('~property=["\']og:title["\']~i', $head) && $title !== '') {
            $add[] = '<meta property="og:title" content="' . $this->e($title) . '">';
            $add[] = '<meta property="og:url" content="' . $this->e($canonical) . '">';
            $add[] = '<meta property="og:type" content="website">';
            if ($description !== '') {
                $add[] = '<meta property="og:description" content="' . $this->e($this->cut($description, 160)) . '">';
            }
        }

        // City links under every page that search engines keep; all cities on the home and branches pages.
        if (! $noindex && ! $request->is('/') && ! $request->is('login', 'register', 'password/*', 'user', 'user/*', 'cart', 'branches/*') && stripos($body, 'class="gt-cities"') === false) {
            $links = '';
            foreach (self::CITIES as $slug => $name) {
                $links .= '<a href="' . $base . '/branches/' . $slug . '">' . $name . '</a>';
            }
            $nav = '<nav class="gt-cities" aria-label="Giftoy-ს მაღაზიები ქალაქების მიხედვით"><b>სათამაშოებისა და საკანცელარიო ნივთების მაღაზიები:</b>' . $links . '<a href="' . $base . '/branches">ყველა ფილიალი</a></nav>';
            $pos = stripos($body, '<footer');
            if ($pos !== false) {
                $body = substr($body, 0, $pos) . $nav . "\n" . substr($body, $pos);
            }
        }

        // The pages' own scripts ask for products by category number: the list and product pages carry "number => address".
        if ($tree && in_array($view, ['website.pages.products', 'website.pages.product_detail'], true)) {
            $map = [];
            foreach ($tree['c'] as $cid => $row) {
                if ($row['path'] !== null) {
                    $map[$cid] = $row['path'];
                }
            }
            $json = json_encode($map, JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP);
            if ($json !== false) {
                $add[] = '<script type="application/json" id="gt-cat-paths">' . $json . '</script>';
            }
        }

        // Photos in product cards are named after their product.
        $body = $this->cardAlts($body);
        $out = $head . ($add ? implode("\n", $add) . "\n" : '') . $body;
        if ($tree) {
            $out = $this->links($out, $tree, $base, (string) $request->getHost());
        }

        return $out === $html ? null : $out;
    }

    // ---- product lists --------------------------------------------------------------------------

    /** @return array{0:string,1:string,2:string,3:bool,4:string} head, body, canonical, noindex, title */
    private function listing(Request $request, string $head, string $body, array $data, ?array $tree, string $base, string $title): array
    {
        $category = $data['category'] ?? null;
        $id = is_object($category) && isset($category->infinati_category_id) ? (int) $category->infinati_category_id : 0;
        $row = $tree && $id ? ($tree['c'][$id] ?? null) : null;
        $paginator = ($data['products'] ?? null) instanceof LengthAwarePaginator ? $data['products'] : null;

        $filtered = false;
        foreach (self::FILTERS as $key) {
            $value = $request->query($key);
            if ($value !== null && $value !== '' && $value !== []) {
                $filtered = true;
            }
        }
        $page = max(1, (int) $request->query('page', 1));
        $last = $paginator ? max(1, (int) $paginator->lastPage()) : 1;
        $address = $base . ($row && $row['path'] !== null ? $row['path'] : '/products' . ($id ? '?category_id=' . $id : ''));
        $pageAddress = function (int $n) use ($address) {
            return $n <= 1 ? $address : $address . (strpos($address, '?') === false ? '?' : '&') . 'page=' . $n;
        };
        $canonical = (! $filtered && $page > 1 && $page <= $last) ? $pageAddress($page) : $address;
        $noindex = $filtered || $page > $last || ($row && $tree && ! GtSeoController::indexable($tree, $id));

        if ($row && $row['path'] !== null && $row['title'] !== '') {
            $top = ($row['top'] && $row['top'] !== $id) ? ($tree['c'][$row['top']] ?? null) : null;
            $name = $row['title'];
            if ($top && $top['title'] !== $name) {
                $newTitle = $name . ' — ' . $top['title'] . ', ფასები';
                $text = $name . ' (' . $top['title'] . ') — ' . self::PICKUP;
            } elseif ($top) {
                $newTitle = $name . ' — ფასები';
                $text = $name . ' — ' . self::PICKUP;
            } else {
                $newTitle = $name . ' — ონლაინ მაღაზია, ფასები';
                $text = $name . ' — სრული არჩევანი და ფასები. ' . self::PICKUP;
            }
            if ($page > 1 && ! $filtered) {
                $newTitle .= ' — გვერდი ' . $page;
                $text = 'გვერდი ' . $page . '. ' . $text;
            }
            $title = $newTitle . ' | ' . self::BRAND;
            $head = $this->setMeta($head, $title, $this->cut($text, 170));

            // Breadcrumbs: home, main category, subcategory.
            $trail = GtSeoController::trail($tree, $id);
            $crumbs = '<a href="' . $base . '/">მთავარი</a>';
            $items = [['მთავარი', $base . '/']];
            foreach ($trail as $i => [$label, $to]) {
                $lastOne = $i === count($trail) - 1;
                $crumbs .= '<span>/</span>' . ($lastOne ? '<strong>' . $this->e($label) . '</strong>' : '<a href="' . $base . $to . '">' . $this->e($label) . '</a>');
                $items[] = [$label, $base . $to];
            }
            $body = preg_replace('~<nav class="aq-breadcrumb"[^>]*>.*?</nav>~s', '<nav class="aq-breadcrumb" aria-label="breadcrumb">' . $this->slash($crumbs) . '</nav>', $body, 1) ?? $body;
            $head = $this->setBreadcrumbs($head, $items);

        } elseif (! $id && $page > 1 && ! $filtered && $title !== '') {
            $title = preg_replace('~\s*\|\s*Giftoy\.ge\s*$~u', '', $title) . ' — გვერდი ' . $page . ' | ' . self::BRAND;
            $head = preg_replace('~<title[^>]*>.*?</title>~is', '<title>' . $this->e($title) . '</title>', $head, 1) ?? $head;
            foreach ([['name', 'title'], ['property', 'og:title'], ['name', 'twitter:title']] as [$attr, $key]) {
                $head = preg_replace('~<meta[^>]+' . $attr . '=["\']' . preg_quote($key, '~') . '["\'][^>]*>~i',
                    '<meta ' . $attr . '="' . $key . '" content="' . $this->e($title) . '">', $head, 1) ?? $head;
            }
        }

        // The first products are part of the page itself; the page's own script loads the rest while scrolling.
        $marker = "var nextPageUrl = '/products_ajax';";
        if (! $filtered && $paginator && $paginator->count() > 0 && substr_count($body, $marker) === 1
            && preg_match('~<div id="posts-container"[^>]*>\s*</div>~', $body, $m, PREG_OFFSET_CAPTURE)) {
            try {
                if (method_exists($paginator, 'getCollection') && method_exists($paginator->getCollection(), 'loadMissing')) {
                    $paginator->getCollection()->loadMissing('category');
                }
                $cards = '';
                foreach ($paginator->items() as $n => $item) {
                    $cards .= $this->card($item, $tree, $base, $n);
                }
                $pages = $this->pages($paginator->currentPage(), $last, $pageAddress);
                $open = substr($m[0][0], 0, strpos($m[0][0], '>') + 1);
                $body = substr($body, 0, $m[0][1]) . $open . "\n" . $cards . '</div>' . $pages . substr($body, $m[0][1] + strlen($m[0][0]));
                $next = $paginator->hasMorePages() ? '/products_ajax?page=' . ($paginator->currentPage() + 1) : null;
                $body = str_replace($marker, 'var nextPageUrl = ' . json_encode($next, JSON_UNESCAPED_SLASHES) . ';', $body);
            } catch (\Throwable $e) {
                report($e); // the page stays as its own script builds it
            }
        }

        return [$head, $body, $canonical, $noindex, $title];
    }

    /** One product card, with the same markup as the list script builds. */
    private function card($item, ?array $tree, string $base, int $n): string
    {
        $id = (int) $item->id;
        $name = trim(preg_replace('/\s+/u', ' ', (string) $item->title) ?? '');
        $slug = (string) ($item->slug ?? '');
        $to = $tree
            ? GtSeoController::productPath($tree, $id, $slug, (int) $item->category_id)
            : '/product/' . $id . ($slug !== '' ? '/' . rawurlencode($slug) : '');
        $url = $this->e($base . $to);
        $sale = (string) $item->sale_price;
        $price = (float) $item->price;
        $old = ((float) str_replace(',', '', $sale) < $price) ? "\n<del>" . number_format($price, 2, '.', '') . '₾</del>' : '';

        return '<div class="col-xl-3 col-md-6 col-6" style="margin-bottom:25px;">' . "\n"
            . '<div class="product-card">' . "\n"
            . '<button class="wishlist"><i class="bi bi-heart"></i></button>' . "\n"
            . '<div class="product-image"><a href="' . $url . '"><img src="' . $this->e((string) $item->get_thumb_image) . '" class="img-fluid" alt="' . $this->e($name) . '"' . ($n >= 4 ? ' loading="lazy"' : '') . '></a></div>' . "\n"
            . '<div class="product-body">' . "\n"
            . '<small>კოდი: ' . $this->e((string) $item->barcode) . '</small>' . "\n"
            . '<a href="' . $url . '"><h4>' . $this->e($name) . '</h4></a>' . "\n"
            . '<div class="d-flex justify-content-between align-items-center">' . "\n"
            . '<div class="prices"><span>' . $this->e($sale) . '₾</span>' . $old . '</div>' . "\n"
            . '<button class="cart-btn add-to-cart-btn add-to-cart" data-id="' . $id . '"><i class="bi bi-cart"></i></button>' . "\n"
            . '</div></div></div></div>' . "\n";
    }

    /** Page links under the list: search engines reach every product through them. */
    private function pages(int $current, int $last, callable $address): string
    {
        if ($last < 2) {
            return '';
        }
        $show = [1 => true, $last => true];
        for ($n = $current - 2; $n <= $current + 2; $n++) {
            if ($n >= 1 && $n <= $last) {
                $show[$n] = true;
            }
        }
        ksort($show);
        $out = '<nav class="gt-pages" aria-label="გვერდები">';
        if ($current > 1) {
            $out .= '<a class="gt-pages-step" rel="prev" href="' . $this->e($address($current - 1)) . '">‹ წინა</a>';
        }
        $before = 0;
        foreach (array_keys($show) as $n) {
            if ($before && $n > $before + 1) {
                $out .= '<span>…</span>';
            }
            $out .= $n === $current ? '<b aria-current="page">' . $n . '</b>' : '<a href="' . $this->e($address($n)) . '">' . $n . '</a>';
            $before = $n;
        }
        if ($current < $last) {
            $out .= '<a class="gt-pages-step" rel="next" href="' . $this->e($address($current + 1)) . '">შემდეგი ›</a>';
        }

        return $out . '</nav>';
    }

    // ---- product page ---------------------------------------------------------------------------

    private function product($model, ?array $tree, string $base): ?array
    {
        $id = (int) ($model->id ?? 0);
        $name = trim(preg_replace('/\s+/u', ' ', (string) ($model->title ?? '')) ?? '');
        if (! $id || $name === '') {
            return null;
        }
        $slug = trim((string) ($model->slug ?? ''));
        $category = (int) ($model->category_id ?? 0);
        $to = $tree
            ? GtSeoController::productPath($tree, $id, $slug, $category)
            : '/product/' . $id . ($slug !== '' ? '/' . rawurlencode($slug) : '');
        // The price the page shows to this visitor (a promotion or a hot offer included).
        $price = (float) str_replace(',', '', (string) $model->sale_price);
        if ($price <= 0) {
            $price = (float) ($model->price ?? 0);
        }
        $image = trim((string) ($model->img ?? ''));
        if ($image !== '' && ! preg_match('~^https?://~i', $image)) {
            $image = $base . '/storage/images/' . ltrim($image, '/');
        }
        $barcode = preg_replace('/\D+/', '', (string) ($model->barcode ?? '')) ?? '';
        $inStock = false;
        try {
            $inStock = DB::table('product_stocks')->where('product_id', $id)->where('quantity', '>', 0)->exists();
        } catch (\Throwable $e) {
            $inStock = false;
        }

        return [
            'id' => $id, 'name' => $name, 'url' => $base . $to,
            'trail' => $tree ? GtSeoController::trail($tree, $category) : [],
            'priceText' => number_format($price, 2, '.', ''),
            'image' => $image,
            'barcode' => in_array(strlen($barcode), [8, 12, 13, 14], true) ? $barcode : '',
            'inStock' => $inStock,
        ];
    }

    /** @return array{0:string,1:string} head, body */
    private function productPage(string $head, string $body, array $product, string $base): array
    {
        // Sharing tags: this is a product, and its photo is served from this site.
        $head = preg_replace('~(<meta[^>]+property=["\']og:type["\'][^>]*content=["\'])[^"\']*~i', '${1}product', $head, 1) ?? $head;
        if ($base !== 'https://giftoy.ge') {
            $head = preg_replace('~(<meta[^>]+(?:og|twitter):image["\'][^>]*content=["\'])https://giftoy\.ge/storage/~i', '${1}' . $base . '/storage/', $head) ?? $head;
        }

        // Breadcrumbs: home, main category, subcategory, product.
        $crumbs = '<a href="' . $base . '/">მთავარი</a>';
        $items = [['მთავარი', $base . '/']];
        foreach ($product['trail'] as [$label, $to]) {
            $crumbs .= '<span>/</span><a href="' . $base . $to . '">' . $this->e($label) . '</a>';
            $items[] = [$label, $base . $to];
        }
        $crumbs .= '<span>/</span><strong>' . $this->e($product['name']) . '</strong>';
        $items[] = [$product['name'], $product['url']];
        if ($product['trail']) {
            $body = preg_replace('~<nav class="aq-breadcrumb"[^>]*>.*?</nav>~s', '<nav class="aq-breadcrumb" aria-label="breadcrumb">' . $this->slash($crumbs) . '</nav>', $body, 1) ?? $body;
        }
        $head = $this->setBreadcrumbs($head, $items);

        // The main photo is named after the product.
        $alt = $this->e($product['name']);
        $body = preg_replace_callback('~<img\b[^>]*\bid=["\']mainImage["\'][^>]*>~i', function ($m) use ($alt) {
            if (preg_match('~\balt=(["\'])[^"\']+\1~i', $m[0])) {
                return $m[0];
            }
            $tag = preg_replace('~\s*\balt=(""|\'\')~i', '', $m[0]) ?? $m[0];

            return preg_replace('~\s*/?>$~', ' alt="' . $alt . '">', $tag, 1) ?? $m[0];
        }, $body, 1) ?? $body;

        if (stripos($head, '"@type":"Product"') === false && stripos($head, '"@type": "Product"') === false) {
            $data = [
                '@context' => 'https://schema.org',
                '@type' => 'Product',
                'name' => $product['name'],
                'sku' => (string) $product['id'],
                'url' => $product['url'],
                'offers' => [
                    '@type' => 'Offer',
                    'url' => $product['url'],
                    'priceCurrency' => 'GEL',
                    'price' => $product['priceText'],
                    'availability' => 'https://schema.org/' . ($product['inStock'] ? 'InStock' : 'OutOfStock'),
                    'itemCondition' => 'https://schema.org/NewCondition',
                ],
            ];
            if ($product['image'] !== '') {
                $data['image'] = $product['image'];
            }
            if ($product['trail']) {
                $data['category'] = implode(' > ', array_column($product['trail'], 0));
            }
            if ($product['barcode'] !== '') {
                $data['gtin'] = $product['barcode'];
            }
            $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP);
            if ($json !== false) {
                $head .= '<script type="application/ld+json">' . $json . '</script>' . "\n";
            }
        }

        return [$head, $body];
    }

    // ---- home -----------------------------------------------------------------------------------

    /**
     * Home page, sale slider: while planner promotions are in force, the slider shows the products
     * with the biggest discount at this moment, biggest first (the theme takes any twelve).
     * The theme's own first slide is the pattern, so the cards look and work as before.
     */
    private function homePromoSlider(string $body, array $tree, string $base): string
    {
        try {
            if (! class_exists(\App\Support\GtPromoApply::class)) {
                return $body;
            }
            $top = \App\Support\GtPromoApply::top();
            $start = strpos($body, 'swiper flashSwiper');
            $first = $start === false ? false : strpos($body, '<div class="swiper-slide">', $start);
            $end = $first === false ? false : strpos($body, '<div class="flash-actions d-flex d-lg-none', $first);
            if (! $top || $first === false || $end === false) {
                return $body;
            }
            $block = substr($body, $first, $end - $first);
            if (! preg_match('~^(.*)((?:\s*</div>){2}\s*)$~s', $block, $m)) {
                return $body;
            }
            $slides = $m[1];
            $close = $m[2];
            $parts = explode('<div class="swiper-slide">', $slides);
            $pattern = '<div class="swiper-slide">' . ($parts[1] ?? '');
            if (strpos($pattern, 'class="discount"') === false || strpos($pattern, 'class="prices"') === false) {
                return $body;
            }
            $price = [];
            foreach ($top as $row) {
                $price[(int) $row[0]] = [(float) $row[1], (float) $row[2]];
            }
            $rows = [];
            foreach (array_chunk(array_keys($price), 300) as $chunk) {
                foreach (GtSeoController::visibleProducts()->whereIn('p.id', $chunk)->where('p.img', '!=', '')
                    ->get(['p.id', 'p.title', 'p.slug', 'p.img', 'p.barcode', 'p.category_id']) as $p) {
                    $rows[(int) $p->id] = $p;
                }
                if (count($rows) >= 12) {
                    break;
                }
            }
            $out = '';
            $n = 0;
            foreach ($price as $id => [$new, $old]) {
                $p = $rows[$id] ?? null;
                if (! $p || $old <= 0 || $new >= $old) {
                    continue;
                }
                $to = $this->e($base . GtSeoController::productPath($tree, $id, (string) $p->slug, (int) $p->category_id));
                $img = $this->e($base . '/storage/images/thumbnail/' . implode('/', array_map('rawurlencode', explode('/', trim((string) $p->img)))));
                $title = $this->e((string) $p->title);
                $oldText = rtrim(rtrim(number_format($old, 2, '.', ''), '0'), '.');
                $slide = $pattern;
                $slide = preg_replace('~(<span class="discount">)[^<]*~u', '${1}-' . (int) round(100 - $new * 100 / $old) . '%', $slide, 1);
                $slide = preg_replace('~data-id="\d+"~', 'data-id="' . $id . '"', $slide);
                $slide = preg_replace('~href="[^"]*"~', 'href="' . $to . '"', $slide);
                $slide = preg_replace('~(<img\b[^>]*?\bsrc=")[^"]*(")~s', '${1}' . $img . '${2}', $slide, 1);
                $slide = preg_replace('~(<img\b[^>]*?\balt=")[^"]*(")~s', '${1}' . $title . '${2}', $slide, 1);
                $slide = preg_replace('~(კოდი:)\s*[^<]*~u', '${1} ' . $this->e((string) $p->barcode) . "\n", $slide, 1);
                $slide = preg_replace('~(<h4>)\s*[^<]*~u', '${1}' . $title, $slide, 1);
                $slide = preg_replace('~(<div class="prices">\s*<span\s*>)\s*[^<]*(</span>)(\s*<del>.*?</del>)?~su',
                    '${1}' . number_format($new, 2, '.', '') . '₾${2}<del>' . $oldText . '₾</del>', $slide, 1);
                $slide = str_replace(['remove-from-wishlist', 'bi bi-heart-fill'], ['add-to-wishlist', 'bi bi-heart'], $slide);
                if (! is_string($slide)) {
                    return $body;
                }
                $out .= $slide;
                if (++$n >= 12) {
                    break;
                }
            }
            if ($n < 1) {
                return $body;
            }

            return substr($body, 0, $first) . $out . $close . substr($body, $end);
        } catch (\Throwable $e) {
            report($e);

            return $body;
        }
    }

    /**
     * Home page banner: a product marked "მთავარ გვერდზე" with a slide number in the planner puts a
     * label at the top of that slide — its photo, how far the discount goes ("N%-მდე") and its category,
     * leading to that category. The number of slides is remembered for the planner's list.
     */
    private function homePromoHero(string $body, array $tree, string $base): string
    {
        try {
            $start = strpos($body, 'giftoy-home-slider');
            $end = $start === false ? false : strpos($body, 'giftoy-slider-pagination', $start);
            if ($end === false) {
                return $body;
            }
            $block = substr($body, $start, $end - $start);
            $n = preg_match_all('~<div class="swiper-slide[^"]*"[^>]*>~', $block, $mm, PREG_OFFSET_CAPTURE);
            if (! $n) {
                return $body;
            }
            $file = storage_path('app/gt-hero-count.txt');
            if ((int) @file_get_contents($file) !== $n) {
                @file_put_contents($file, (string) $n);
            }
            if (! class_exists(\App\Support\GtPromoApply::class)) {
                return $body;
            }
            $marks = [];
            foreach (\App\Support\GtPromoApply::applied() as $id => $row) {
                // marked for the banner without a slide number: the first slide
                $k = max(1, (int) ($row[6] ?? 0));
                $new = (float) ($row[2] ?? 0);
                $old = (float) ($row[3] ?? 0);
                if (((int) ($row[4] ?? 0) & 1) && $k >= 1 && $k <= $n && $old > 0 && $new < $old) {
                    $marks[(int) $id] = [$k, (int) round(100 - $new * 100 / $old)];
                }
            }
            if (! $marks) {
                return $body;
            }
            $slides = [];
            foreach (GtSeoController::visibleProducts()->whereIn('p.id', array_slice(array_keys($marks), 0, 200))->where('p.img', '!=', '')
                ->get(['p.id', 'p.title', 'p.img', 'p.category_id']) as $p) {
                [$k, $pct] = $marks[(int) $p->id];
                if (! isset($slides[$k]) || $pct > $slides[$k]['pct']) {
                    $slides[$k] = ['pct' => $pct, 'p' => $p];
                }
            }
            krsort($slides);
            foreach ($slides as $k => $it) {
                $p = $it['p'];
                $cat = $tree['c'][(int) $p->category_id] ?? null;
                $name = $cat ? (string) ($cat['title'] ?? '') : '';
                $to = $cat && ($cat['path'] ?? null) ? $base . $cat['path'] : $base . '/products?category_id=' . (int) $p->category_id;
                $img = $base . '/storage/images/thumbnail/' . implode('/', array_map('rawurlencode', explode('/', trim((string) $p->img))));
                $chip = '<a class="gt-hero-chip" href="' . $this->e($to) . '"><img src="' . $this->e($img) . '" alt="' . $this->e((string) $p->title)
                    . '" loading="lazy" decoding="async"><span><b class="gt-pct">−' . (int) $it['pct'] . '%<small>-მდე</small></b>'
                    . ($name === '' ? '' : '<em>' . $this->e($name) . '</em>') . '</span></a>';
                $at = $start + $mm[0][$k - 1][1] + strlen($mm[0][$k - 1][0]);
                $body = substr($body, 0, $at) . $chip . substr($body, $at);
            }

            return $body;
        } catch (\Throwable $e) {
            report($e);

            return $body;
        }
    }

    /**
     * For every main category: the promotion products marked for the site in the planner
     * ("კატეგორიის გვერდზე", "მთავარ გვერდზე" or "სლაიდი") whose promotion is in force now, the biggest
     * discount first (up to 8). A product the shop does not show yet (no photo) is kept without a
     * picture. Worked out once per change of the promotion prices (storage/app/gt-promo-cats.json).
     */
    private function promoCats(array $tree): array
    {
        $state = storage_path('app/gt-promo-applied.json');
        $stamp = 'v7:' . (string) @filemtime($state) . ':' . (string) @filesize($state) . ':' . (int) ($tree['time'] ?? 0);
        $file = storage_path('app/gt-promo-cats.json');
        $kept = json_decode((string) @file_get_contents($file), true);
        if (is_array($kept) && ($kept['stamp'] ?? '') === $stamp) {
            return $kept['tops'] ?? [];
        }
        $tops = [];
        $marked = [];
        $applied = \App\Support\GtPromoApply::applied();
        foreach ($applied as $id => $row) {
            // the category button shows the products marked for it ("კატეგორიის ღილაკზე")
            if ((int) ($row[4] ?? 0) & 2) {
                $marked[(int) $id] = $row;
            }
        }
        if ($marked) {
            $topOf = function (int $cat) use ($tree) {
                for ($i = 0; $i < 8 && isset($tree['c'][$cat]); $i++) {
                    if (in_array($cat, $tree['tops'], true)) {
                        return $cat;
                    }
                    $cat = (int) ($tree['c'][$cat]['parent'] ?? 0);
                }

                return 0;
            };
            $ids = array_slice(array_keys($marked), 0, 500);
            $shown = [];
            foreach (array_chunk($ids, 250) as $chunk) {
                foreach (GtSeoController::visibleProducts()->whereIn('p.id', $chunk)->where('p.img', '!=', '')->get(['p.id', 'p.img']) as $p) {
                    $shown[(int) $p->id] = trim((string) $p->img);
                }
            }
            foreach (array_chunk($ids, 250) as $chunk) {
                foreach (DB::table('products')->whereIn('id', $chunk)->get(['id', 'title', 'category_id']) as $p) {
                    $row = $marked[(int) $p->id];
                    $top = $topOf((int) $p->category_id);
                    $new = (float) $row[2];
                    $old = (float) $row[3];
                    // a product the shop does not show (no photo or stock) cannot be bought, so it is not advertised
                    if (! $top || $old <= 0 || $new >= $old || ! isset($shown[(int) $p->id])) {
                        continue;
                    }
                    $tops[$top][] = ['pct' => (int) round(100 - $new * 100 / $old), 'new' => $new, 'old' => $old,
                        'title' => (string) $p->title, 'img' => $shown[(int) $p->id] ?? ''];
                }
            }
            foreach ($tops as $top => $items) {
                usort($items, function ($x, $y) {
                    return $y['pct'] <=> $x['pct'];
                });
                $tops[$top] = array_slice($items, 0, 8);
            }
        }
        @file_put_contents($file, json_encode(['stamp' => $stamp, 'tops' => $tops]));

        return $tops;
    }

    /**
     * Home page, "კატეგორიები": a main category with marked promotion products keeps its round
     * button and shows them inside it — the product's photo (the category picture when it has none),
     * the discount and the price now; two or more take turns like slides. Other buttons are untouched.
     */
    private function homePromoCats(string $body, array $tree, string $base): string
    {
        try {
            if (! class_exists(\App\Support\GtPromoApply::class) || stripos($body, 'aqcat-card') === false) {
                return $body;
            }
            $tops = $this->promoCats($tree);
            if (! $tops) {
                return $body;
            }
            $money = function (float $v) {
                return number_format($v, 2, '.', '') . ' ₾';
            };
            $used = false;
            $body = preg_replace_callback('~<a\b[^>]*\bclass="[^"]*\baqcat-card\b[^"]*"[^>]*>.*?</a>~su', function ($m) use ($tops, $tree, $money, &$used) {
                if (! preg_match('~\bhref="([^"]*)"~', $m[0], $h)) {
                    return $m[0];
                }
                $href = html_entity_decode($h[1]);
                $path = rtrim((string) parse_url($href, PHP_URL_PATH), '/');
                foreach ($tops as $top => $items) {
                    $own = $tree['c'][$top]['path'] ?? '';
                    $hit = ($own !== '' && (rawurldecode($path) === $own || $path === $own))
                        || preg_match('~[?&]category_id=' . (int) $top . '(?:&|$)~', $href);
                    if (! $hit || ! $items) {
                        continue;
                    }
                    $slides = '';
                    // the button always says how far the discounts of this category's marked products go
                    $upTo = 0;
                    foreach ($items as $b) {
                        $upTo = max($upTo, (int) $b['pct']);
                    }
                    foreach ($items as $k => $b) {
                        $img = $b['img'] === '' ? '' : '<img src="' . $this->e('/storage/images/thumbnail/'
                            . implode('/', array_map('rawurlencode', explode('/', $b['img'])))) . '" alt="' . $this->e($b['title']) . '" loading="lazy" decoding="async">';
                        $slides .= '<span class="gt-pcr-s' . ($img === '' ? '' : ' gt-pcr-ph') . ($k === 0 ? ' on' : '') . '">' . $img
                            . '<i class="gt-pcr-b">−' . $upTo . '%<small>-მდე</small></i>'
                            . '<b class="gt-pcr-p">' . $money((float) $b['new']) . '<s>' . $money((float) $b['old']) . '</s></b></span>';
                    }
                    $box = '<span class="gt-pcr" data-n="' . count($items) . '">' . $slides . '</span>';
                    $out = preg_replace('~</a>\s*$~', $box . '</a>', $m[0], 1);
                    $out = preg_replace('~\bclass="([^"]*\baqcat-card\b[^"]*)"~', 'class="$1 gt-has-promo"', (string) $out, 1);
                    $used = true;

                    return is_string($out) ? $out : $m[0];
                }

                return $m[0];
            }, $body) ?? $body;
            if ($used && stripos($body, 'id="gt-pcr-js"') === false) {
                // two or more marked products take turns, like slides
                $js = '<script id="gt-pcr-js">(function(){var b=document.querySelectorAll(".gt-pcr");for(var i=0;i<b.length;i++){(function(x){var s=x.querySelectorAll(".gt-pcr-s");if(s.length<2)return;var k=0;setInterval(function(){s[k].classList.remove("on");k=(k+1)%s.length;s[k].classList.add("on");},3200);})(b[i]);}})();</script>';
                $pos = strripos($body, '</body>');
                $body = $pos === false ? $body . $js : substr($body, 0, $pos) . $js . substr($body, $pos);
            }

            return $body;
        } catch (\Throwable $e) {
            report($e);

            return $body;
        }
    }

    /**
     * The shop's look comes from /gt-skin.css, which the page links low in its body, so for a moment a
     * visitor saw the bare old layout before the new one. The page now stays blank until that file has
     * arrived (it is fetched from the very top), with a 2.5 second limit and no wait without scripts.
     * The order of the style files is not changed.
     */
    private function noFlash(string $html): string
    {
        try {
            if (stripos($html, 'id="gt-noflash"') !== false
                || ! preg_match('~<link rel="stylesheet" href="(/gt-skin\.css\?v=\d+)">~', $html, $m)) {
                return $html;
            }
            $end = stripos($html, '</head>');
            if ($end === false) {
                return $html;
            }
            $tag = '<link rel="preload" as="style" href="' . $m[1] . '">'
                . '<style id="gt-noflash">html.gt-wait body{opacity:0}</style>'
                . '<script>(function(d){var h=d.documentElement;h.classList.add("gt-wait");'
                . 'setTimeout(function(){h.classList.remove("gt-wait")},2500);})(document);</script>';

            return substr($html, 0, $end) . $tag . substr($html, $end);
        } catch (\Throwable $e) {
            report($e);

            return $html;
        }
    }

    // ---- shared helpers -------------------------------------------------------------------------

    /** Writes every link to a category or a product with its word address. */
    private function links(string $html, array $tree, string $base, string $host): string
    {
        $h = '(?:https?://' . preg_quote($host, '~') . ')?';
        $html = preg_replace_callback('~href=(["\'])' . $h . '/products\?category_id=(\d+)((?:&amp;|&)[^"\'#]*)?\1~i', function ($m) use ($tree, $base) {
            $to = $tree['c'][(int) $m[2]]['path'] ?? null;
            if ($to === null) {
                return $m[0];
            }
            $rest = isset($m[3]) && $m[3] !== '' ? '?' . preg_replace('~^(?:&amp;|&)~', '', $m[3]) : '';

            return 'href=' . $m[1] . $base . $to . $rest . $m[1];
        }, $html) ?? $html;

        $re = '~href=(["\'])' . $h . '/product/(\d{1,9})(?:/[^"\'?#]*)?([?#][^"\']*)?\1~i';
        if (preg_match_all($re, $html, $all)) {
            $ids = array_slice(array_values(array_unique(array_map('intval', $all[2]))), 0, 400);
            $to = [];
            try {
                foreach (DB::table('products')->whereIn('id', $ids)->get(['id', 'slug', 'category_id']) as $row) {
                    $to[(int) $row->id] = GtSeoController::productPath($tree, (int) $row->id, (string) $row->slug, (int) $row->category_id);
                }
            } catch (\Throwable $e) {
                report($e);
            }
            if ($to) {
                $html = preg_replace_callback($re, function ($m) use ($to, $base) {
                    $path = $to[(int) $m[2]] ?? null;

                    return $path === null ? $m[0] : 'href=' . $m[1] . $base . $path . ($m[3] ?? '') . $m[1];
                }, $html) ?? $html;
            }
        }

        return $html;
    }

    /** Product card photos without a description get the product's name. */
    private function cardAlts(string $body): string
    {
        return preg_replace_callback(
            '~(<div class="product-image">\s*<a\b[^>]*>\s*<img\b)([^>]*)(>)(.{0,900}?<h4[^>]*>\s*)([^<]{1,300}?)(\s*</h4>)~su',
            function ($m) {
                if (preg_match('~\balt=(["\'])[^"\']+\1~i', $m[2])) {
                    return $m[0];
                }
                $attrs = preg_replace('~\s*\balt=(""|\'\')~i', '', $m[2]) ?? $m[2];
                $alt = htmlspecialchars(html_entity_decode(trim($m[5]), ENT_QUOTES | ENT_HTML5, 'UTF-8'), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

                return $m[1] . rtrim($attrs, " /\t\n\r") . ' alt="' . $alt . '"' . $m[3] . $m[4] . $m[5] . $m[6];
            },
            $body
        ) ?? $body;
    }

    /** Replaces the title, description and their sharing copies; adds the ones that are absent. */
    private function setMeta(string $head, string $title, string $description): string
    {
        $t = $this->e($title);
        $d = $this->e($description);
        $extra = '';
        if (preg_match('~<title[^>]*>.*?</title>~is', $head)) {
            $head = preg_replace('~<title[^>]*>.*?</title>~is', '<title>' . $t . '</title>', $head, 1) ?? $head;
        } else {
            $extra .= '<title>' . $t . '</title>' . "\n";
        }
        $tags = [
            ['name', 'title', $t], ['name', 'description', $d], ['property', 'og:title', $t], ['property', 'og:description', $d],
            ['name', 'twitter:title', $t], ['name', 'twitter:description', $d], ['property', 'twitter:title', $t], ['property', 'twitter:description', $d],
        ];
        foreach ($tags as [$attr, $key, $value]) {
            $re = '~<meta[^>]+' . $attr . '=["\']' . preg_quote($key, '~') . '["\'][^>]*>~i';
            $tag = '<meta ' . $attr . '="' . $key . '" content="' . $value . '">';
            if (preg_match($re, $head)) {
                $head = preg_replace($re, $tag, $head, 1) ?? $head;
            } elseif ($key === 'description') {
                $extra .= $tag . "\n";
            }
        }

        return $head . $extra;
    }

    private function setRobots(string $head, string $value, array &$add): string
    {
        $tag = '<meta name="robots" content="' . $value . '">';
        if (preg_match('~<meta[^>]+name=["\']robots["\'][^>]*>~i', $head)) {
            return preg_replace('~<meta[^>]+name=["\']robots["\'][^>]*>~i', $tag, $head, 1) ?? $head;
        }
        $add[] = $tag;

        return $head;
    }

    /**
     * A filtered catalogue page (a search, a price range, the offers) is shared as the visitor sees it:
     * its sharing tags name the address with the filters, not the unfiltered catalogue.
     */
    private function shareAddress(Request $request, string $base, string $path, string $fallback, ?string $view): string
    {
        if ($view !== 'website.pages.products') {
            return $fallback;
        }
        $query = [];
        $filtered = false;
        foreach (array_merge(['category_id'], self::FILTERS) as $key) {
            $value = $request->query($key);
            if (is_scalar($value) && (string) $value !== '') {
                $query[$key] = mb_substr((string) $value, 0, 120);
                $filtered = $filtered || $key !== 'category_id';
            }
        }
        if (! $filtered) {
            return $fallback;
        }
        $address = implode('/', array_map('rawurlencode', explode('/', $path)));

        return $base . '/' . $address . '?' . http_build_query($query, '', '&', PHP_QUERY_RFC3986);
    }

    /** One canonical address, repeated in the sharing tags. */
    private function setAddress(string $head, string $url, array &$add, bool $canonical): string
    {
        $u = $this->e($url);
        $tag = '<link rel="canonical" href="' . $u . '">';
        if (! $canonical) {
            // sharing tags only
        } elseif (preg_match('~<link[^>]+rel=["\']canonical["\'][^>]*>~i', $head)) {
            $head = preg_replace('~<link[^>]+rel=["\']canonical["\'][^>]*>~i', $tag, $head, 1) ?? $head;
        } else {
            $add[] = $tag;
        }
        foreach ([['property', 'og:url'], ['property', 'twitter:url'], ['name', 'twitter:url']] as [$attr, $key]) {
            $re = '~<meta[^>]+' . $attr . '=["\']' . preg_quote($key, '~') . '["\'][^>]*>~i';
            if (preg_match($re, $head)) {
                $head = preg_replace($re, '<meta ' . $attr . '="' . $key . '" content="' . $u . '">', $head, 1) ?? $head;
            }
        }

        return $head;
    }

    /** One breadcrumb data block: the page's own one is replaced, otherwise it is added. */
    private function setBreadcrumbs(string $head, array $items): string
    {
        $list = [];
        foreach ($items as $i => [$name, $url]) {
            $list[] = ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $name, 'item' => $url];
        }
        $json = json_encode(['@context' => 'https://schema.org', '@type' => 'BreadcrumbList', 'itemListElement' => $list],
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP);
        if ($json === false) {
            return $head;
        }
        $tag = '<script type="application/ld+json">' . $json . '</script>';
        $done = false;
        $head = preg_replace_callback('~<script type="application/ld\+json">(.*?)</script>~s', function ($m) use ($tag, &$done) {
            if (! $done && strpos($m[1], 'BreadcrumbList') !== false && strpos($m[1], '@graph') === false) {
                $done = true;

                return $tag;
            }

            return $m[0];
        }, $head) ?? $head;

        return $done ? $head : $head . $tag . "\n";
    }

    /** Breadcrumb parts on separate lines, as the templates write them. */
    private function slash(string $crumbs): string
    {
        return "\n" . str_replace('<span>/</span>', "\n<span>/</span>\n", $crumbs) . "\n";
    }

    private function h1(string $html): string
    {
        if (! preg_match_all('~<h1[^>]*>(.*?)</h1>~is', $html, $m)) {
            return '';
        }
        // A page with two headings has the page's own name last (the first one is a banner).
        $text = html_entity_decode(strip_tags((string) end($m[1])), ENT_QUOTES | ENT_HTML5, 'UTF-8');

        return trim(preg_replace('/\s+/u', ' ', $text) ?? '');
    }

    /** First sentences of the page text after its heading, for the description. */
    private function lead(string $html): string
    {
        $pos = strripos($html, '</h1>');
        if ($pos === false) {
            return '';
        }
        $rest = substr($html, $pos + 5, 20000);
        // Stop before the newsletter band and the footer: they are not this page's text.
        foreach (['<footer', 'aq-newsletter', 'gt-nw', 'gt-f3', 'aq-store-section'] as $mark) {
            $stop = stripos($rest, $mark);
            if ($stop !== false) {
                $rest = substr($rest, 0, $stop);
            }
        }
        $rest = preg_replace('~<(script|style|nav|form|button|select)[^>]*>.*?</\1>~is', ' ', $rest) ?? '';
        $text = html_entity_decode(strip_tags($rest), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = trim(preg_replace('/\s+/u', ' ', $text) ?? '');

        return mb_strlen($text) >= 60 ? $this->cut($text, 160) : '';
    }

    private function cut(string $text, int $max): string
    {
        $text = trim($text);
        if ($max < 10 || mb_strlen($text) <= $max) {
            return $text;
        }
        $short = mb_substr($text, 0, $max - 1);
        $space = mb_strrpos($short, ' ');
        if ($space !== false && $space > $max * 0.6) {
            $short = mb_substr($short, 0, $space);
        }

        return rtrim($short, " ,.;:-—") . '…';
    }

    private function e(string $text): string
    {
        return htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}
