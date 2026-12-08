<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/**
 * Search-engine helpers kept in gt-owned files.
 *
 * Addresses made of words:
 *   /satamashoebi                        a main category
 *   /satamashoebi/lego                   a subcategory (main category, then its own name)
 *   /satamashoebi/lego/lego-city-60312   a product (category, subcategory, product name)
 * The words are the site's own Latin spelling of the Georgian names (the translit() helper that already
 * names the products). The old addresses (/products?category_id=N and /product/N/name) answer with a
 * permanent redirect to the new ones, see App\Http\Middleware\GtSeo.
 *
 * The category map is read from the database at most once every two hours (storage/app/gt-seo-tree.json).
 * Every address that was ever handed out is kept in storage/app/gt-seo-paths.json, so a renamed
 * category keeps answering at its old address with a redirect.
 *
 * /sitemap.xml lists the pages a visitor can open without signing in. Addresses are built from the
 * address the site is opened at, so the same file is correct after the site moves to another domain.
 */
class GtSeoController extends Controller
{
    /** Cities with Giftoy branches: address slug => name and its "in the city" form. */
    public const CITIES = [
        'batumi' => ['name' => 'ბათუმი', 'in' => 'ბათუმში'],
        'kutaisi' => ['name' => 'ქუთაისი', 'in' => 'ქუთაისში'],
        'tbilisi' => ['name' => 'თბილისი', 'in' => 'თბილისში'],
        'kobuleti' => ['name' => 'ქობულეთი', 'in' => 'ქობულეთში'],
        'zugdidi' => ['name' => 'ზუგდიდი', 'in' => 'ზუგდიდში'],
        'poti' => ['name' => 'ფოთი', 'in' => 'ფოთში'],
    ];

    private const TREE_KEY = 'gt_seo_tree_v1';
    private const TREE_TTL = 7200;

    /** First words of addresses that belong to other parts of the site or to folders in public/. */
    private const RESERVED = [
        'admin', 'api', 'assets', 'back', 'blog', 'branches', 'career', 'cart', 'cash', 'cash-app', 'cash-ui',
        'category', 'category_images', 'contact', 'css', 'custom', 'favorites', 'fonts', 'gt', 'gt-banners',
        'gt-test', 'hr', 'hr-app', 'images', 'img', 'index', 'invoices', 'js', 'login', 'logout', 'page',
        'password', 'product', 'products', 'register', 'search', 'storage', 'user', 'vendor',
    ];

    // ---- category map ---------------------------------------------------------------------------

    /**
     * The category map:
     *   c      id => [id, title, parent, main, top, slug, path, n (own products on sale), total (with subcategories)]
     *   tops   ids of the main categories, the biggest first
     *   kids   main category id => ids of its subcategories, by name
     *   paths  address => id        alias  earlier address => id        heads  first words of all addresses
     *   dups   "category|product slug" => 1 for product names that repeat inside one category
     */
    public static function tree(): array
    {
        static $memo = null;
        if ($memo !== null) {
            return $memo;
        }
        // Kept in a file of its own (storage/app/gt-seo-tree.json), so it does not depend on the cache settings.
        $file = storage_path('app/gt-seo-tree.json');
        $data = null;
        try {
            $data = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
        } catch (\Throwable $e) {
            $data = null;
        }
        $fromFile = self::whole($data);
        if (! $fromFile) {
            try {
                $data = Cache::get(self::TREE_KEY);
            } catch (\Throwable $e) {
                $data = null;
            }
            if (! self::whole($data)) {
                $data = null;
            }
        }
        if ($data !== null && time() - (int) $data['time'] < self::TREE_TTL) {
            if (! $fromFile) {
                self::keep($file, $data); // the file was missing or unreadable: write it again
            }

            return $memo = $data;
        }
        // Rebuilt by one request at a time; the others keep using the previous map meanwhile.
        $lock = null;
        $mine = false;
        try {
            $lock = @fopen($file . '.lock', 'c');
            $mine = $lock && flock($lock, LOCK_EX | LOCK_NB);
        } catch (\Throwable $e) {
            $mine = false;
        }
        if (! $mine && $data !== null) {
            if ($lock) {
                @fclose($lock);
            }

            return $memo = $data;
        }
        try {
            $fresh = self::buildTree();
        } catch (\Throwable $e) {
            if ($data === null) {
                throw $e;
            }
            report($e);
            $fresh = $data;
            $fresh['time'] = time() - self::TREE_TTL + 300; // the previous map stays; the next try is in five minutes
        } finally {
            if ($lock) {
                if ($mine) {
                    @flock($lock, LOCK_UN);
                }
                @fclose($lock);
            }
        }
        self::keep($file, $fresh);
        try {
            Cache::put(self::TREE_KEY, $fresh, self::TREE_TTL * 2);
        } catch (\Throwable $e) {
            report($e);
        }

        return $memo = $fresh;
    }

    private static function keep(string $file, array $tree): void
    {
        try {
            $json = json_encode($tree, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
            if (! is_string($json) || strlen($json) < 50) {
                return;
            }
            file_put_contents($file . '.tmp', $json, LOCK_EX);
            rename($file . '.tmp', $file);
            file_put_contents(storage_path('app/gt-seo-heads.json'), json_encode(array_values($tree['heads'])), LOCK_EX);
        } catch (\Throwable $e) {
            report($e);
        }
    }

    private static function whole($data): bool
    {
        return is_array($data) && isset($data['time'], $data['c'], $data['paths'], $data['heads'], $data['tops'])
            && is_array($data['c']) && is_array($data['paths']) && is_array($data['heads']);
    }

    /** First words of the category addresses, for the route pattern in routes/gt.php. */
    public static function heads(): array
    {
        try {
            $file = storage_path('app/gt-seo-heads.json');
            $heads = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
            if (! is_array($heads) || ! $heads) {
                $heads = self::tree()['heads'];
            }
            $clean = [];
            foreach ($heads as $head) {
                if (is_string($head) && preg_match('/^[a-z0-9][a-z0-9\-]{0,90}$/', $head) && ! in_array($head, self::RESERVED, true)) {
                    $clean[] = $head;
                }
            }

            return $clean;
        } catch (\Throwable $e) {
            report($e);

            return [];
        }
    }

    private static function buildTree(): array
    {
        $c = [];
        foreach (DB::table('categories')->orderBy('id')->get() as $row) {
            $id = (int) ($row->infinati_category_id ?? 0);
            if ($id <= 0 || isset($c[$id])) {
                continue;
            }
            $c[$id] = [
                'id' => $id,
                'title' => trim(preg_replace('/\s+/u', ' ', (string) ($row->title ?? '')) ?? ''),
                'parent' => (int) ($row->parent_id ?? 0),
                'main' => ((int) ($row->type ?? 0) === 2 && empty($row->parent_id)) ? 1 : 0,
                'top' => 0, 'slug' => '', 'path' => null, 'n' => 0, 'total' => 0,
            ];
        }
        // The main category each one belongs to.
        foreach ($c as $id => $row) {
            $cur = $id;
            for ($hop = 0; $hop < 8 && isset($c[$cur]); $hop++) {
                if ($c[$cur]['main']) {
                    $c[$id]['top'] = $cur;
                    break;
                }
                $next = $c[$cur]['parent'];
                if ($next <= 0 || $next === $cur) {
                    break;
                }
                $cur = $next;
            }
        }

        // Products a visitor can open: a verified photo and stock in a published branch.
        $counted = false;
        try {
            foreach (self::visibleProducts()->groupBy('p.category_id')->get(['p.category_id', DB::raw('COUNT(*) as n')]) as $row) {
                $id = (int) $row->category_id;
                if (isset($c[$id])) {
                    $c[$id]['n'] = (int) $row->n;
                }
            }
            $counted = true;
        } catch (\Throwable $e) {
            report($e);
        }
        foreach ($c as $id => $row) {
            $c[$id]['total'] += $row['n'];
            $parent = $row['parent'];
            if ($parent > 0 && $parent !== $id && isset($c[$parent])) {
                $c[$parent]['total'] += $row['n'];
            }
        }

        // Addresses. The order of naming is by id, so an older category keeps its plain name.
        $ids = array_keys($c);
        sort($ids);
        $paths = [];
        $taken = [];
        foreach ($ids as $id) {
            if (! $c[$id]['main']) {
                continue;
            }
            $slug = self::slug($c[$id]['title']);
            if ($slug === '') {
                $slug = 'c' . $id;
            }
            if (in_array($slug, self::RESERVED, true) || isset($taken[0][$slug])) {
                $slug .= '-' . $id;
            }
            $taken[0][$slug] = true;
            $c[$id]['slug'] = $slug;
            $c[$id]['path'] = '/' . $slug;
            $paths['/' . $slug] = $id;
        }
        $kids = [];
        foreach ($ids as $id) {
            $top = $c[$id]['top'];
            if ($c[$id]['main'] || ! $top || $c[$top]['path'] === null) {
                continue;
            }
            $slug = self::slug($c[$id]['title']);
            if ($slug === '') {
                $slug = 'c' . $id;
            }
            if (isset($taken[$top][$slug])) {
                $slug .= '-' . $id;
            }
            $taken[$top][$slug] = true;
            $c[$id]['slug'] = $slug;
            $c[$id]['path'] = $c[$top]['path'] . '/' . $slug;
            $paths[$c[$id]['path']] = $id;
            $kids[$top][] = $id;
        }
        foreach ($kids as $top => $list) {
            usort($list, function ($a, $b) use ($c) {
                return strcmp($c[$a]['title'], $c[$b]['title']) ?: ($a <=> $b);
            });
            $kids[$top] = $list;
        }
        $tops = [];
        foreach ($ids as $id) {
            if ($c[$id]['main']) {
                $tops[] = $id;
            }
        }
        usort($tops, function ($a, $b) use ($c) {
            return ($c[$b]['total'] <=> $c[$a]['total']) ?: ($a <=> $b);
        });

        // Every address ever handed out stays known: a renamed category redirects from its old one.
        $alias = [];
        try {
            $file = storage_path('app/gt-seo-paths.json');
            $old = is_file($file) ? json_decode((string) file_get_contents($file), true) : [];
            if (! is_array($old)) {
                $old = [];
            }
            $merged = $old;
            foreach ($paths as $path => $id) {
                $merged[$path] = $id;
            }
            if ($merged !== $old) {
                file_put_contents($file, json_encode($merged, JSON_UNESCAPED_SLASHES), LOCK_EX);
            }
            foreach ($merged as $path => $id) {
                $id = (int) $id;
                if (! isset($paths[$path]) && isset($c[$id]) && $c[$id]['path'] !== null && preg_match('~^/[a-z0-9][a-z0-9\-]*(/[a-z0-9][a-z0-9\-]*)?$~', (string) $path)) {
                    $alias[$path] = $id;
                }
            }
        } catch (\Throwable $e) {
            report($e);
        }
        $heads = [];
        foreach (array_merge(array_keys($paths), array_keys($alias)) as $path) {
            $heads[explode('/', ltrim((string) $path, '/'))[0]] = true;
        }

        // Product names that repeat inside one category get the product number added to their address.
        $dups = [];
        try {
            $rows = DB::table('products')->whereNotNull('slug')->where('slug', '!=', '')
                ->groupBy('category_id', 'slug')->havingRaw('COUNT(*) > 1')->get(['category_id', 'slug']);
            foreach ($rows as $row) {
                $dups[(int) $row->category_id . '|' . $row->slug] = 1;
            }
        } catch (\Throwable $e) {
            report($e);
        }
        self::trackProductNames();

        return [
            'v' => 1, 'time' => time(), 'counted' => $counted, 'c' => $c, 'tops' => $tops, 'kids' => $kids,
            'paths' => $paths, 'alias' => $alias, 'heads' => array_keys($heads), 'dups' => $dups,
        ];
    }

    /** Products a visitor who is not signed in can open, as "p". */
    public static function visibleProducts()
    {
        $query = DB::table('products as p')->whereNotNull('p.img');
        if (Schema::hasColumn('products', 'img_verified')) {
            $query->where('p.img_verified', 1);
        }

        return $query->whereExists(function ($stock) {
            $stock->select(DB::raw(1))->from('product_stocks as ps')
                ->join('stocks as st', 'st.infinati_stock_id', '=', 'ps.stock_id')
                ->whereColumn('ps.product_id', 'p.id')->where('ps.quantity', '>', 0)->where('st.is_published', 1);
        });
    }

    /**
     * Remembers the address name of every product; when a product is renamed, its previous name is
     * kept in storage/app/gt-seo-products.json so that the old address can redirect to the new one.
     */
    private static function trackProductNames(): void
    {
        try {
            $file = storage_path('app/gt-seo-products.json');
            $state = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
            $known = is_array($state) && is_array($state['slug'] ?? null) ? $state['slug'] : [];
            $alias = is_array($state) && is_array($state['alias'] ?? null) ? $state['alias'] : [];
            $now = [];
            $changed = ! is_array($state);
            foreach (DB::table('products')->orderBy('id')->get(['id', 'slug']) as $row) {
                $id = (int) $row->id;
                $slug = trim((string) $row->slug);
                $now[$id] = $slug;
                $before = $known[$id] ?? null;
                if ($before === null) {
                    $changed = true;
                } elseif ($before !== $slug) {
                    $changed = true;
                    if ($before !== '') {
                        $alias[$before] = $id;
                    }
                }
            }
            if ($changed || count($now) !== count($known)) {
                if (count($alias) > 20000) {
                    $alias = array_slice($alias, -20000, null, true);
                }
                file_put_contents($file, json_encode(['slug' => $now, 'alias' => $alias], JSON_UNESCAPED_SLASHES), LOCK_EX);
            }
        } catch (\Throwable $e) {
            report($e);
        }
    }

    /** A Georgian name in Latin letters and dashes, spelled the way the product addresses already are. */
    public static function slug(string $text): string
    {
        $text = trim($text);
        if ($text === '') {
            return '';
        }
        try {
            if (function_exists('translit')) {
                $text = (string) translit($text);
            }
        } catch (\Throwable $e) {
            // fall through to the framework's own spelling
        }

        return (string) Str::slug($text, '-');
    }

    /** Whether a category is a page for search engines: it has an address, a real name and products. */
    public static function indexable(array $tree, int $id): bool
    {
        $row = $tree['c'][$id] ?? null;
        if (! $row || $row['path'] === null || ! preg_match('/\p{L}{2}/u', $row['title'])) {
            return false;
        }

        return ! $tree['counted'] || $row['total'] > 0;
    }

    /** Address of a product: its category address and its name; the old /product/N/name when the category has none. */
    public static function productPath(array $tree, int $id, string $slug, int $category): string
    {
        $slug = trim($slug);
        $base = $tree['c'][$category]['path'] ?? null;
        if ($base === null) {
            return '/product/' . $id . ($slug !== '' ? '/' . rawurlencode($slug) : '');
        }
        if ($slug === '' || ! preg_match('/^[A-Za-z0-9][A-Za-z0-9\-_.]*$/', $slug)) {
            return $base . '/p-' . $id;
        }
        if (isset($tree['dups'][$category . '|' . $slug]) || isset($tree['paths'][$base . '/' . $slug]) || isset($tree['alias'][$base . '/' . $slug])) {
            return $base . '/' . $slug . '-' . $id;
        }

        return $base . '/' . $slug;
    }

    /** Main category, then subcategory (when the category is one) as [[title, path], ...]. */
    public static function trail(array $tree, int $id): array
    {
        $row = $tree['c'][$id] ?? null;
        if (! $row || $row['path'] === null) {
            return [];
        }
        $trail = [];
        if ($row['top'] && $row['top'] !== $id && isset($tree['c'][$row['top']])) {
            $trail[] = [$tree['c'][$row['top']]['title'], $tree['c'][$row['top']]['path']];
        }
        $trail[] = [$row['title'], $row['path']];

        return $trail;
    }

    // ---- pages at the word addresses ------------------------------------------------------------

    /** /{main category}/{subcategory or product?}/{product?} */
    public function path(Request $request, string $gtTop, ?string $gtSub = null, ?string $gtItem = null)
    {
        $tree = self::tree();
        $first = '/' . $gtTop;
        if ($gtSub === null) {
            return $this->category($request, $tree, $first);
        }
        $second = $first . '/' . $gtSub;
        if ($gtItem === null) {
            if (isset($tree['paths'][$second]) || isset($tree['alias'][$second])) {
                return $this->category($request, $tree, $second);
            }

            // A product that sits in the main category itself.
            return $this->product($request, $tree, $tree['paths'][$first] ?? ($tree['alias'][$first] ?? null), $gtSub);
        }

        return $this->product($request, $tree, $tree['paths'][$second] ?? ($tree['alias'][$second] ?? null), $gtItem);
    }

    private function category(Request $request, array $tree, string $path)
    {
        $id = $tree['paths'][$path] ?? null;
        if ($id === null) {
            $old = $tree['alias'][$path] ?? null;
            if ($old !== null && ($tree['c'][$old]['path'] ?? null) !== null) {
                return redirect(self::withQuery($tree['c'][$old]['path'], $request, []), 301);
            }
            abort(404);
        }
        // Another category picked in the filter of this page: open that category's own address.
        $picked = $request->query('category_id');
        if (is_scalar($picked) && (string) $picked !== '' && (string) $picked !== (string) $id) {
            $other = ctype_digit((string) $picked) ? ($tree['c'][(int) $picked]['path'] ?? null) : null;
            if ($other !== null) {
                return redirect(self::withQuery($other, $request, ['category_id', 'page']), 302);
            }
        }
        $request->merge(['category_id' => $id]);
        $request->attributes->set('gt_category', $id);

        return app(CoreController::class)->products($request);
    }

    private function product(Request $request, array $tree, ?int $category, string $name)
    {
        $columns = ['id', 'slug', 'category_id'];
        $row = null;
        if ($category !== null) {
            $row = DB::table('products')->where('category_id', $category)->where('slug', $name)->orderBy('id')->first($columns);
        }
        if (! $row && preg_match('/^(.*)-(\d{1,9})$/', $name, $m)) {
            // "name-number": a product whose name repeats in its category, or one without a name ("p-number").
            $byId = DB::table('products')->where('id', (int) $m[2])->first($columns);
            if ($byId && ((string) $byId->slug === $m[1] || $m[1] === 'p')) {
                $row = $byId;
            }
        }
        if (! $row) {
            // Moved to another category: the name is still its own.
            $same = DB::table('products')->where('slug', $name)->orderBy('id')->limit(2)->get($columns);
            if (count($same) === 1) {
                $row = $same[0];
            }
        }
        if (! $row) {
            // Renamed: the earlier name is remembered.
            try {
                $file = storage_path('app/gt-seo-products.json');
                $state = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
                $was = is_array($state) ? ($state['alias'][$name] ?? null) : null;
                if ($was !== null) {
                    $row = DB::table('products')->where('id', (int) $was)->first($columns);
                }
            } catch (\Throwable $e) {
                report($e);
            }
        }
        if (! $row) {
            abort(404);
        }
        $canonical = self::productPath($tree, (int) $row->id, (string) $row->slug, (int) $row->category_id);
        $asked = '/' . trim(rawurldecode($request->path()), '/');
        if ($canonical !== $asked) {
            return redirect(self::withQuery($canonical, $request, []), 301);
        }
        $request->attributes->set('gt_product', (int) $row->id);

        return app(CoreController::class)->productDetail((int) $row->id);
    }

    /** /gt/paths?ids=1,2,3: word addresses of products, for links that the pages' scripts build themselves. */
    public function paths(Request $request)
    {
        $ids = [];
        foreach (explode(',', (string) $request->query('ids', '')) as $part) {
            $id = (int) $part;
            if ($id > 0 && count($ids) < 60) {
                $ids[$id] = $id;
            }
        }
        $out = [];
        if ($ids) {
            $tree = self::tree();
            foreach (DB::table('products')->whereIn('id', array_values($ids))->get(['id', 'slug', 'category_id']) as $row) {
                $out[(string) $row->id] = self::productPath($tree, (int) $row->id, (string) $row->slug, (int) $row->category_id);
            }
        }

        return response()->json((object) $out)->header('Cache-Control', 'public, max-age=600');
    }

    /** The address with the request's own query string, without the listed keys and without empty values. */
    public static function withQuery(string $path, Request $request, array $drop): string
    {
        $query = [];
        foreach ($request->query() as $key => $value) {
            if (in_array($key, $drop, true) || $value === null || $value === '' || $value === []) {
                continue;
            }
            $query[$key] = $value;
        }

        return $path . ($query ? '?' . http_build_query($query) : '');
    }

    // ---- city pages -----------------------------------------------------------------------------

    /** /branches/{city}: the branches of one city, with their addresses and a map link each. */
    public function city(string $city)
    {
        if (! isset(self::CITIES[$city])) {
            abort(404);
        }
        $info = self::CITIES[$city];
        $branches = $this->branches($info['name']);
        if (! $branches) {
            abort(404);
        }
        $base = rtrim(url('/'), '/');
        $canonical = $base . '/branches/' . $city;
        $count = count($branches);
        $title = 'სათამაშოების მაღაზია ' . $info['in'] . ' — Giftoy-ს ფილიალები | Giftoy.ge';
        $description = 'Giftoy-ს სათამაშოებისა და კანცელარიის ' . ($count > 1 ? $count . ' მაღაზია ' : 'მაღაზია ') . $info['in']
            . ': მისამართები, რუკა და სამუშაო საათები (ყოველდღე 09:00–23:45). შეუკვეთეთ ონლაინ და აიღეთ უახლოეს ფილიალში.';

        $stores = [];
        foreach ($branches as $i => $b) {
            $store = [
                '@type' => 'ToyStore',
                'name' => 'Giftoy — ' . $b['address'],
                'url' => $canonical,
                'address' => ['@type' => 'PostalAddress', 'streetAddress' => $b['address'], 'addressLocality' => $info['name'], 'addressCountry' => 'GE'],
                'openingHours' => 'Mo-Su 09:00-23:45',
            ];
            if ($b['lat'] !== null) {
                $store['geo'] = ['@type' => 'GeoCoordinates', 'latitude' => $b['lat'], 'longitude' => $b['lng']];
            }
            $stores[] = ['@type' => 'ListItem', 'position' => $i + 1, 'item' => $store];
        }
        $schema = json_encode([
            '@context' => 'https://schema.org',
            '@graph' => [
                ['@type' => 'BreadcrumbList', 'itemListElement' => [
                    ['@type' => 'ListItem', 'position' => 1, 'name' => 'მთავარი', 'item' => $base . '/'],
                    ['@type' => 'ListItem', 'position' => 2, 'name' => 'ფილიალები', 'item' => $base . '/branches'],
                    ['@type' => 'ListItem', 'position' => 3, 'name' => $info['name'], 'item' => $canonical],
                ]],
                ['@type' => 'ItemList', 'name' => 'Giftoy-ს ფილიალები ' . $info['in'], 'itemListElement' => $stores],
            ],
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP);

        // The main categories, then the subcategories with the most products.
        $categories = [];
        try {
            $tree = self::tree();
            foreach ($tree['tops'] as $id) {
                if (self::indexable($tree, $id)) {
                    $categories[] = ['title' => $tree['c'][$id]['title'], 'url' => $tree['c'][$id]['path']];
                }
            }
            $subs = [];
            foreach ($tree['c'] as $id => $row) {
                if (! $row['main'] && $row['n'] > 0 && mb_strlen($row['title']) >= 4 && self::indexable($tree, $id)) {
                    $subs[$id] = $row['n'];
                }
            }
            arsort($subs);
            foreach (array_slice(array_keys($subs), 0, 14) as $id) {
                $categories[] = ['title' => $tree['c'][$id]['title'], 'url' => $tree['c'][$id]['path']];
            }
        } catch (\Throwable $e) {
            report($e);
        }
        $others = self::CITIES;
        unset($others[$city]);

        return view('gt.city', [
            'city' => $info, 'gtBranches' => $branches, 'gtCategories' => $categories, 'others' => $others,
            'title' => $title, 'description' => $description, 'canonical' => $canonical, 'schema' => $schema,
        ]);
    }

    /** Published shops (not warehouses) whose name or address mentions the city. */
    private function branches(string $name): array
    {
        static $stocks = null;
        if ($stocks === null) {
            $query = DB::table('stocks');
            if (Schema::hasColumn('stocks', 'is_published')) {
                $query->where('is_published', 1);
            }
            if (Schema::hasColumn('stocks', 'sort_order')) {
                $query->orderBy('sort_order');
            }
            $stocks = $query->get();
        }
        $list = [];
        foreach ($stocks as $s) {
            $title = (string) ($s->title ?? '');
            $address = trim(preg_replace('/[^\p{L}\p{N}\p{P}\p{Zs}]/u', '', (string) ($s->address ?? '')) ?? '');
            if ($address === '' || mb_stripos($title . ' ' . $address, 'საწყობ') !== false || mb_stripos($title . ' ' . $address, 'სატესტო') !== false) {
                continue;
            }
            if (mb_stripos($title . ' ' . $address, $name) === false) {
                continue;
            }
            $lat = isset($s->latitude) && is_numeric($s->latitude) ? (float) $s->latitude : null;
            $lng = isset($s->longitude) && is_numeric($s->longitude) ? (float) $s->longitude : null;
            if ($lat === null || $lng === null) {
                $lat = $lng = null;
            }
            $list[] = [
                'address' => $address, 'lat' => $lat, 'lng' => $lng,
                'map' => $lat !== null ? 'https://www.google.com/maps?q=' . $lat . ',' . $lng : '',
            ];
        }

        return $list;
    }

    // ---- sitemap --------------------------------------------------------------------------------

    public function sitemap()
    {
        try {
            $base = rtrim(url('/'), '/');
            // Rebuilt at most once in three hours; kept in storage/app, one file per site address.
            $file = storage_path('app/gt-sitemap-' . substr(md5($base), 0, 12) . '.xml');
            $xml = null;
            if (is_file($file) && time() - (int) filemtime($file) < 10800) {
                $xml = (string) file_get_contents($file);
            }
            if ($xml === null || strlen($xml) < 200) {
                $xml = $this->build($base);
                try {
                    file_put_contents($file, $xml, LOCK_EX);
                } catch (\Throwable $e) {
                    report($e);
                }
            }
        } catch (\Throwable $e) {
            report($e);
            abort(503);
        }

        return response($xml, 200, [
            'Content-Type' => 'application/xml; charset=utf-8',
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }

    /** Only pages that open for a visitor who is not signed in and are meant for search engines. */
    private function build(string $base): string
    {
        $out = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'];
        $add = function (string $path, $date = null) use (&$out, $base) {
            $row = '<url><loc>' . htmlspecialchars($base . $path, ENT_XML1 | ENT_QUOTES, 'UTF-8') . '</loc>';
            $day = $date ? substr((string) $date, 0, 10) : '';
            if (preg_match('/^\d{4}-\d\d-\d\d$/', $day) && $day > '2000-01-01') {
                $row .= '<lastmod>' . $day . '</lastmod>';
            }
            $out[] = $row . '</url>';
        };
        $tree = self::tree();

        $add('/');
        foreach ($tree['tops'] as $top) {
            if (! self::indexable($tree, $top)) {
                continue;
            }
            $add($tree['c'][$top]['path']);
            foreach ($tree['kids'][$top] ?? [] as $kid) {
                if (self::indexable($tree, $kid)) {
                    $add($tree['c'][$kid]['path']);
                }
            }
        }
        $add('/products');
        $add('/branches');
        foreach (self::CITIES as $slug => $info) {
            if ($this->branches($info['name'])) {
                $add('/branches/' . $slug);
            }
        }
        $add('/contact');
        $add('/blog');

        if (Schema::hasTable('pages')) {
            foreach (DB::table('pages')->orderBy('id')->get(['id', 'updated_at']) as $p) {
                $add('/page/' . (int) $p->id, $p->updated_at);
            }
        }
        if (Schema::hasTable('blogs') && Schema::hasColumn('blogs', 'slug')) {
            $blogs = DB::table('blogs')->whereNotNull('slug')->where('slug', '!=', '');
            if (Schema::hasColumn('blogs', 'is_published')) {
                $blogs->where('is_published', 1);
            }
            foreach ($blogs->orderBy('id')->get(['slug', 'updated_at']) as $b) {
                $add('/blog/' . rawurlencode((string) $b->slug), $b->updated_at);
            }
        }
        foreach (self::visibleProducts()->orderBy('p.id')->limit(45000)->get(['p.id', 'p.slug', 'p.category_id', 'p.updated_at']) as $p) {
            $add(self::productPath($tree, (int) $p->id, (string) $p->slug, (int) $p->category_id), $p->updated_at);
        }
        $out[] = '</urlset>';

        return implode("\n", $out);
    }
}
