<?php

namespace App\Http\Controllers;

use App\Http\Middleware\GtStaffSession;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Promotion planner inside the admin panel (/admin/promotions).
 *
 * The page itself is resources/gt/promo.html. It loads and saves the whole campaign list through
 * /gt/promo/state. Marketing plans a campaign and sends it for confirmation; any manager, administrator
 * or director confirms or stops it (they may plan as well). The server records who sent and who
 * confirmed each campaign. Campaigns are kept in storage/app/gt-promo.json and every saved change
 * is appended to storage/app/gt-promo-log.jsonl with the account that made it.
 *
 * This file does not change shop prices. It only stores what was planned and confirmed.
 */
class GtPromoController extends Controller
{
    public const MARKETING = 'მარკეტინგი';
    public const PLAN_ROLES = [self::MARKETING, 'მენეჯერი', 'ადმინისტრატორი', 'დირექტორი'];
    // 'აქციების დამდასტურებელი' — ცალკე როლი: ვისაც მიენიჭება, აქციებს ადასტურებს და ცვლის
    public const CONFIRM_ROLES = ['მენეჯერი', 'ადმინისტრატორი', 'დირექტორი', 'აქციების დამდასტურებელი'];
    /** Written by the server only: who sent the campaign for confirmation and who confirmed it. */
    private const STAMPS = ['sentBy', 'sentAt', 'confirmedBy', 'confirmedAt', 'changedBy', 'changedAt'];
    private const TYPES = ['hourly', 'daily', 'weekly', 'regular', 'big', 'permanent'];
    private const PHASES = ['draft', 'pending', 'confirmed', 'stopped'];
    private const JSON = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION;

    /** The planner page. */
    public function page(Request $request)
    {
        $user = auth()->user();
        if (! $user) {
            return redirect('/login');
        }
        try {
            // the role exists so that it can be given to marketing staff on the users page
            \Spatie\Permission\Models\Role::firstOrCreate(['name' => self::MARKETING, 'guard_name' => 'web']);
        } catch (\Throwable $e) {
            report($e);
        }
        [$plan, $confirm] = $this->rights($user);
        if (! $plan && ! $confirm) {
            abort(403);
        }
        $file = resource_path('gt/promo.html');
        if (! is_file($file)) {
            abort(404);
        }
        $role = $this->role($request, $plan, $confirm);
        $bar = '<a href="' . ($confirm ? '/admin/dashboard' : '/hr') . '" class="gt-back" aria-label="უკან დაბრუნება"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>უკან</a>';
        if ($plan && $confirm) {
            $waiting = 0;
            try {
                foreach ($this->read()->items as $c) {
                    $waiting += (int) (is_object($c) && ($c->phase ?? null) === 'pending');
                }
            } catch (\Throwable $e) {
                $waiting = 0;
            }
            $bar .= $role === 'editor'
                ? '<span>დაგეგმვა</span><a class="gt-switch" href="/admin/promotions?as=reviewer">დადასტურება' . ($waiting ? '<i>' . $waiting . '</i>' : '') . '</a>'
                : '<span>დადასტურება</span><a class="gt-switch" href="/admin/promotions">დაგეგმვა</a>';
        } else {
            $bar .= '<span>' . ($plan ? 'დაგეგმვა' : 'დადასტურება') . '</span>';
        }
        $html = strtr(file_get_contents($file), [
            '__GT_CSRF__' => e(csrf_token()),
            '__GT_BAR__' => $bar,
            '__GT_HERO__' => (string) max(1, min(30, (int) @file_get_contents(storage_path('app/gt-hero-count.txt')) ?: 6)),
        ]);

        return response($html, 200, [
            'Content-Type' => 'text/html; charset=utf-8',
            'Cache-Control' => 'no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    /**
     * Home page "აქციები" block: products whose planner promotion is in force now, the biggest
     * discount first (up to 60 — nine rows on the widest screen —, only products a visitor can open). Public, no personal data.
     */
    public function top()
    {
        try {
            $file = storage_path('app/gt-promo-top.json');
            $list = Cache::remember('gt_promo_top60_' . (int) @filemtime($file) . '_' . (int) @filesize($file), 300, function () {
                $top = \App\Support\GtPromoApply::top();
                if (! $top) {
                    return [];
                }
                $price = [];
                // products given a row of the block in the planner ("რიგში გამოტანა") always take part
                $pin = [];
                foreach (\App\Support\GtPromoApply::applied() as $id => $row) {
                    if (((int) ($row[4] ?? 0) & 4) && (int) ($row[5] ?? 0) > 0) {
                        $pin[(int) $id] = min(9, (int) $row[5]);
                        $price[(int) $id] = [(float) $row[2], (float) $row[3]];
                    }
                }
                foreach ($top as $row) {
                    $price[(int) $row[0]] = $price[(int) $row[0]] ?? [(float) $row[1], (float) $row[2]];
                }
                $tree = GtSeoController::tree();
                $rows = [];
                foreach (array_chunk(array_keys($price), 300) as $chunk) {
                    foreach (GtSeoController::visibleProducts()->whereIn('p.id', $chunk)->where('p.img', '!=', '')
                        ->get(['p.id', 'p.title', 'p.slug', 'p.img', 'p.category_id']) as $p) {
                        $rows[(int) $p->id] = $p;
                    }
                    if (count($rows) >= 60 + count($pin)) {
                        break;
                    }
                }
                $out = [];
                foreach ($price as $id => [$new, $old]) {
                    $p = $rows[$id] ?? null;
                    if (! $p || $old <= 0 || $new >= $old) {
                        continue;
                    }
                    $out[] = [
                        'id' => $id, 'slug' => (string) $p->slug, 'title' => (string) $p->title,
                        'sale' => number_format($new, 2, '.', ''), 'price' => number_format($old, 2, '.', ''),
                        'img' => '/storage/images/thumbnail/' . implode('/', array_map('rawurlencode', explode('/', trim((string) $p->img)))),
                        'gt_url' => $tree ? GtSeoController::productPath($tree, $id, (string) $p->slug, (int) $p->category_id) : null,
                    ] + (isset($pin[$id]) ? ['row' => $pin[$id]] : []);
                    if (count($out) >= 60) {
                        break;
                    }
                }

                return $out;
            });

            return response()->json(['list' => $list])->header('Cache-Control', 'public, max-age=60');
        } catch (\Throwable $e) {
            report($e);

            return response()->json(['list' => []]);
        }
    }

    /** Campaign list, product catalogue and the role this account works in. */
    public function state(Request $request)
    {
        $user = auth()->user();
        if (! $user) {
            return $this->json(401, ['error' => 'Sign in required.']);
        }
        [$plan, $confirm] = $this->rights($user);
        if (! $plan && ! $confirm) {
            return $this->json(403, ['error' => 'Forbidden.']);
        }
        try {
            $saved = $this->read();

            return $this->json(200, [
                'revision' => $saved->revision,
                'items' => $saved->items,
                'catalog' => $this->catalog(),
                'role' => $this->role($request, $plan, $confirm),
            ]);
        } catch (\Throwable $e) {
            report($e);

            return $this->json(500, ['error' => 'Server error.']);
        }
    }

    /** Save the campaign list. Each changed campaign is checked against what this account may do. */
    public function save(Request $request)
    {
        $user = auth()->user();
        if (! $user) {
            return $this->json(401, ['error' => 'Sign in required.']);
        }
        [$plan, $confirm] = $this->rights($user);
        if (! $plan && ! $confirm) {
            return $this->json(403, ['error' => 'Forbidden.']);
        }
        $raw = (string) $request->getContent();
        if (strlen($raw) > 1048576) {
            return $this->json(400, ['error' => 'Request too large.']);
        }
        $data = json_decode($raw);
        if (! is_object($data) || ! isset($data->items) || ! is_array($data->items)) {
            return $this->json(400, ['error' => 'Invalid JSON.']);
        }
        // The page shows one role at a time; the same limit applies to what it may save.
        $role = $this->role($request, $plan, $confirm);
        $asEditor = $plan && $role === 'editor';
        $asReviewer = $confirm && $role === 'reviewer';

        $path = storage_path('app/gt-promo.json');
        $handle = @fopen($path, 'c+');
        if (! $handle) {
            return $this->json(500, ['error' => 'Server error.']);
        }
        try {
            if (! flock($handle, LOCK_EX)) {
                return $this->json(500, ['error' => 'Server error.']);
            }
            $saved = $this->parse(stream_get_contents($handle));
            if (! isset($data->revision) || $data->revision !== $saved->revision) {
                return $this->json(409, ['error' => 'Campaign list changed. Reload and retry.']);
            }
            $name = $this->clip(trim(trim((string) ($user->name ?? '')) . ' ' . trim((string) ($user->surname ?? '')))) ?: ('#' . (int) $user->id);
            $changes = $this->check($saved->items, $data->items, $asEditor, $asReviewer, mb_substr($name, 0, 70));
            $next = (object) ['revision' => $saved->revision + 1, 'items' => $data->items];
            $body = json_encode($next, self::JSON);
            if ($body === false) {
                return $this->json(400, ['error' => 'Invalid JSON.']);
            }
            ftruncate($handle, 0);
            rewind($handle);
            fwrite($handle, $body);
            fflush($handle);
            $this->log((int) $user->id, $next->revision, $changes);
            // confirmed, stopped or changed: site prices are re-checked on the next request
            if (class_exists(\App\Support\GtPromoApply::class)) {
                \App\Support\GtPromoApply::invalidate();
            }

            return $this->json(200, ['revision' => $next->revision, 'items' => $next->items]);
        } catch (\DomainException $e) {
            return $this->json($e->getCode() ?: 400, ['error' => $e->getMessage()]);
        } catch (\Throwable $e) {
            report($e);

            return $this->json(500, ['error' => 'Server error.']);
        } finally {
            @flock($handle, LOCK_UN);
            @fclose($handle);
        }
    }

    // ---- rights -------------------------------------------------------------------------------

    /** [may plan, may confirm] */
    private function rights($user): array
    {
        return self::rightsOf($user);
    }

    /**
     * [may plan, may confirm] — one rule for the page, its API and the panel buttons (GtStaffController).
     * The two dedicated roles always keep their right: marketing plans, 'აქციების დამდასტურებელი' confirms.
     * Everybody else follows the director's table "ფუნქციების ჩართვა / გამორთვა" (App\Services\GmFunctions,
     * keys promo_plan and promo_confirm): on for managers and administrators by default, always on for the director.
     * If that table does not know the two keys, the earlier fixed role lists decide.
     */
    public static function rightsOf($user): array
    {
        try {
            if (! $user || ! GtStaffSession::isStaff($user) || ! method_exists($user, 'hasRole')) {
                return [false, false];
            }
            $fn = \App\Services\GmFunctions::class;
            $keys = class_exists($fn) ? array_column($fn::registry(), 0) : [];
            if (! in_array('promo_plan', $keys, true) || ! in_array('promo_confirm', $keys, true)) {
                return [(bool) $user->hasAnyRole(self::PLAN_ROLES), (bool) $user->hasAnyRole(self::CONFIRM_ROLES)];
            }
            $own = $user->roles->pluck('name')->all();

            return [
                in_array(self::MARKETING, $own, true) || $fn::allowed($user, 'promo_plan'),
                in_array('აქციების დამდასტურებელი', $own, true) || $fn::allowed($user, 'promo_confirm'),
            ];
        } catch (\Throwable $e) {
            return [false, false];
        }
    }

    /** Whoever may do both plans by default and confirms with ?as=reviewer; marketing always plans. */
    private function role(Request $request, bool $plan, bool $confirm): string
    {
        if ($confirm && ! ($plan && $request->query('as') !== 'reviewer')) {
            return 'reviewer';
        }

        return $plan ? 'editor' : 'reviewer';
    }

    // ---- storage ------------------------------------------------------------------------------

    private function read(): object
    {
        $path = storage_path('app/gt-promo.json');

        return $this->parse(is_file($path) ? (string) @file_get_contents($path) : '');
    }

    private function parse(string $text): object
    {
        $saved = $text !== '' ? json_decode($text) : null;
        if (! is_object($saved) || ! isset($saved->items) || ! is_array($saved->items)) {
            return (object) ['revision' => 0, 'items' => []];
        }
        $saved->revision = (int) ($saved->revision ?? 0);

        return $saved;
    }

    private function log(int $userId, int $revision, array $changes): void
    {
        try {
            $line = json_encode(['t' => date('c'), 'user' => $userId, 'revision' => $revision, 'changes' => $changes], self::JSON);
            @file_put_contents(storage_path('app/gt-promo-log.jsonl'), $line . "\n", FILE_APPEND | LOCK_EX);
        } catch (\Throwable $e) {
            report($e);
        }
    }

    // ---- catalogue ----------------------------------------------------------------------------

    /** Categories first, then products. Prices are in tetri. The page reads but never sends back name, base or img. */
    /**
     * Categories and every priced product. A product a visitor can open on the site (photo and
     * stock) carries "on": only such a product can be put forward on the site by the planner.
     */
    private function catalog(): array
    {
        return Cache::remember('gt_promo_catalog_v4', 300, function () {
            $list = [];
            $known = [];
            foreach (DB::table('categories')->orderBy('title')->get(['infinati_category_id', 'title']) as $c) {
                $id = 'c' . (int) $c->infinati_category_id;
                if (isset($known[$id])) {
                    continue;
                }
                $known[$id] = true;
                $list[] = ['id' => $id, 'name' => $this->clip($c->title), 'category' => true, 'kind' => 'toy'];
            }
            $on = [];
            try {
                foreach (GtSeoController::visibleProducts()->where('p.img', '!=', '')->pluck('p.id') as $id) {
                    $on[(int) $id] = true;
                }
            } catch (\Throwable $e) {
                report($e);
            }
            // why a product is not shown on the site: no stock in a published warehouse, or the photo
            $stocked = [];
            $verified = Schema::hasColumn('products', 'img_verified');
            try {
                foreach (DB::table('product_stocks as ps')->join('stocks as st', 'st.infinati_stock_id', '=', 'ps.stock_id')
                    ->where('ps.quantity', '>', 0)->where('st.is_published', 1)->distinct()->pluck('ps.product_id') as $id) {
                    $stocked[(int) $id] = true;
                }
            } catch (\Throwable $e) {
                report($e);
                $stocked = null;
            }
            $query = DB::table('products as p')->where('p.price', '>', 0)->orderBy('p.title')->limit(20000);
            if (Schema::hasColumn('products', 'is_published')) {
                $query->where('p.is_published', 1);
            }
            $other = false;
            $items = [];
            foreach ($query->get(array_merge(['p.id', 'p.title', 'p.price', 'p.category_id', 'p.img'], $verified ? ['p.img_verified'] : [])) as $p) {
                $cat = 'c' . (int) $p->category_id;
                if (! isset($known[$cat])) {
                    $cat = 'c0';
                    $other = true;
                }
                $item = ['id' => 'p' . (int) $p->id, 'name' => $this->clip($p->title), 'cat' => $cat, 'kind' => 'toy', 'base' => (int) round(((float) $p->price) * 100)];
                // photo file name; the page shows /storage/images/thumbnail/<name>
                $img = trim((string) ($p->img ?? ''));
                if ($img !== '' && mb_strlen($img) <= 200 && strpos($img, '..') === false && strpos($img, '\\') === false && ! preg_match('/[[:cntrl:]]/', $img)) {
                    $item['img'] = $img;
                }
                if (isset($on[(int) $p->id])) {
                    $item['on'] = 1;
                } else {
                    $why = [];
                    if (trim((string) ($p->img ?? '')) === '') {
                        $why[] = 'photo';
                    } elseif ($verified && (int) ($p->img_verified ?? 0) !== 1) {
                        $why[] = 'check';
                    }
                    if ($stocked !== null && ! isset($stocked[(int) $p->id])) {
                        $why[] = 'stock';
                    }
                    if ($why) {
                        $item['why'] = implode(',', $why);
                    }
                }
                $items[] = $item;
            }
            if ($other && ! isset($known['c0'])) {
                $list[] = ['id' => 'c0', 'name' => 'კატეგორიის გარეშე', 'category' => true, 'kind' => 'toy'];
            }

            return array_merge($list, $items);
        });
    }

    private function clip($text): string
    {
        $text = trim(preg_replace('/\s+/u', ' ', (string) $text) ?? '');

        return mb_strlen($text) > 120 ? mb_substr($text, 0, 120) : $text;
    }

    // ---- checks (same rules as the planner's own server) ----------------------------------------

    private function fail(string $message, int $status = 400): void
    {
        throw new \DomainException($message, $status);
    }

    private function same($a, $b): bool
    {
        return json_encode($a, self::JSON) === json_encode($b, self::JSON);
    }

    /** Returns the list of changes for the log, or throws when a change is not allowed. */
    private function check(array $previous, array $next, bool $editor, bool $reviewer, string $name = ''): array
    {
        if (count($next) > 1000) {
            $this->fail('Invalid campaign list.');
        }
        $catalog = [];
        foreach ($this->catalog() as $row) {
            $catalog[$row['id']] = $row;
        }
        $old = [];
        foreach ($previous as $c) {
            if (is_object($c) && isset($c->key) && is_string($c->key)) {
                $old[$c->key] = $c;
            }
        }
        $keys = [];
        $changes = [];
        foreach ($next as $c) {
            if (! is_object($c) || ! isset($c->key) || ! is_string($c->key) || isset($keys[$c->key])) {
                $this->fail('Duplicate or invalid campaign ID.');
            }
            $keys[$c->key] = true;
            $before = $old[$c->key] ?? null;
            // who sent / who confirmed is kept from the saved copy; the page cannot set it
            foreach (self::STAMPS as $stamp) {
                unset($c->{$stamp});
                if ($before !== null && isset($before->{$stamp})) {
                    $c->{$stamp} = $before->{$stamp};
                }
            }
            if ($before !== null && $this->same($before, $c)) {
                continue;
            }
            $this->campaign($c, $catalog);
            $from = $before->phase ?? null;
            $to = $c->phase;
            $changes[] = ['key' => $c->key, 'name' => $c->name, 'from' => $from, 'to' => $to];
            if (($before === null && $to === 'draft' && $editor)
                || ($from === 'draft' && in_array($to, ['draft', 'pending'], true) && $editor)) {
                if ($to === 'pending') {
                    $c->sentBy = $name;
                    $c->sentAt = date('c');
                }
                continue;
            }
            // დამდასტურებელს პირობების შეცვლა შეუძლია დადასტურებამდეც და მერეც (მაგ. დროის გადაწევა); სტატუსი არ იცვლება
            if ((($from === 'pending' && $to === 'pending') || ($from === 'confirmed' && $to === 'confirmed')) && $reviewer) {
                $c->changedBy = $name;
                $c->changedAt = date('c');
                continue;
            }
            $allowed = ($from === 'pending' && $to === 'confirmed' && $reviewer)
                || ($from === 'pending' && $to === 'draft' && ($editor || $reviewer))
                || ($from === 'confirmed' && $to === 'stopped' && $reviewer);
            $onlyPhase = false;
            if ($before !== null) {
                $copy = clone $before;
                $copy->phase = $to;
                $onlyPhase = $this->same($copy, $c);
            }
            if (! $allowed || ! $onlyPhase) {
                $this->fail('Action is unavailable for this role or campaign status.', 403);
            }
            if ($to === 'confirmed') {
                $c->confirmedBy = $name;
                $c->confirmedAt = date('c');
            } elseif ($to === 'draft') {
                unset($c->sentBy, $c->sentAt);
            }
        }
        foreach ($old as $key => $c) {
            if (! isset($keys[$key])) {
                $this->fail('Campaign deletion is unavailable.');
            }
        }

        return $changes;
    }

    private function ymd($s): bool
    {
        if (! is_string($s) || ! preg_match('/^\d{4}-\d\d-\d\d$/', $s)) {
            return false;
        }
        $d = \DateTime::createFromFormat('!Y-m-d', $s);

        return $d !== false && $d->format('Y-m-d') === $s;
    }

    private function hhmm($s): bool
    {
        return is_string($s) && preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $s) === 1;
    }

    private function number($v, float $max): bool
    {
        return (is_int($v) || is_float($v)) && is_finite((float) $v) && $v >= 0 && $v <= $max;
    }

    private function whole($v): bool
    {
        return is_int($v) || (is_float($v) && is_finite($v) && floor($v) === $v);
    }

    private function sku(array $catalog, $id): bool
    {
        return is_string($id) && isset($catalog[$id]) && empty($catalog[$id]['category']);
    }

    private function campaign(object $c, array $catalog): void
    {
        $type = $c->type ?? null;
        $end = $c->end ?? null;
        $week = $c->week ?? null;
        $ok = preg_match('/^[\w-]{1,100}$/', $c->key) === 1
            && isset($c->name) && is_string($c->name) && trim($c->name) !== '' && mb_strlen($c->name) <= 100
            && in_array($type, self::TYPES, true)
            && in_array($c->phase ?? null, self::PHASES, true)
            && $this->ymd($c->start ?? null)
            && ($end === null ? in_array($type, ['big', 'permanent'], true) : ($this->ymd($end) && $end >= $c->start))
            && is_array($week) && count($week) >= 1 && count($week) <= 7
            && $this->hhmm($c->from ?? null) && $this->hhmm($c->to ?? null)
            && isset($c->rules) && is_array($c->rules) && count($c->rules) <= 200;
        if ($ok) {
            foreach ($week as $day) {
                if (! $this->whole($day) || $day < 0 || $day > 6) {
                    $ok = false;
                }
            }
        }
        if ($ok && ($type === 'hourly' || ! empty($c->timed)) && $c->from >= $c->to) {
            $ok = false;
        }
        if (! $ok) {
            $this->fail('Invalid campaign.');
        }
        if ($c->phase !== 'draft') {
            $reviewer = $c->reviewer ?? null;
            if (! count($c->rules) || ($reviewer !== null && (! is_string($reviewer) || mb_strlen($reviewer) > 70))) {
                $this->fail('Campaign requires rules.');
            }
        }
        foreach ($c->rules as $r) {
            if (! is_object($r) || ! in_array($r->unit ?? null, ['%', '₾', 'price'], true)
                || ! $this->number($r->amount ?? null, ($r->unit === '%') ? 100 : 1e7)
                || ! isset($r->ids) || ! is_array($r->ids) || ! count($r->ids)) {
                $this->fail('Invalid discount rule.');
            }
            foreach ($r->ids as $id) {
                if ($id !== 'all' && ! (is_string($id) && isset($catalog[$id]))) {
                    $this->fail('Invalid discount rule.');
                }
            }
            if (isset($r->exclude)) {
                if (! is_array($r->exclude)) {
                    $this->fail('Invalid discount rule.');
                }
                foreach ($r->exclude as $id) {
                    if (! $this->sku($catalog, $id)) {
                        $this->fail('Invalid discount rule.');
                    }
                }
            }
            $from = $r->from ?? null;
            $to = $r->to ?? null;
            if (($from || $to) && (! $this->hhmm($from) || ! $this->hhmm($to) || $from >= $to)) {
                $this->fail('Invalid discount rule.');
            }
            foreach ((array) ($r->itemRates ?? []) as $id => $v) {
                $id = (string) $id;
                $price = is_object($v) && ($v->unit ?? null) === 'price' && $this->sku($catalog, $id)
                    && $this->number($v->amount ?? null, $catalog[$id]['base'] / 100);
                if (! $this->sku($catalog, $id) || ! ($this->number($v, 100) || $price)) {
                    $this->fail('Invalid item discount.');
                }
            }
            foreach ((array) ($r->placements ?? []) as $id => $v) {
                if (! $this->sku($catalog, (string) $id) || ! is_object($v) || ! is_bool($v->home ?? null)
                    || ! is_bool($v->slide ?? null) || ! is_bool($v->category ?? false) || ! $this->whole($v->slot ?? null) || $v->slot < 1 || $v->slot > 99
                    || ! $this->whole($v->hero ?? 0) || ($v->hero ?? 0) < 0 || ($v->hero ?? 0) > 30) {
                    $this->fail('Invalid placement.');
                }
            }
        }
    }

    private function json(int $status, array $value)
    {
        return response(json_encode($value, self::JSON), $status, [
            'Content-Type' => 'application/json; charset=utf-8',
            'Cache-Control' => 'no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
