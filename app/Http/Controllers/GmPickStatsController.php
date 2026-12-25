<?php

namespace App\Http\Controllers;

use App\Services\GmPickStats as PS;
use App\Services\GmPickStatsPage as PG;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * 2026-12-25 (Claude): აგროვების სტატისტიკა (/admin/pick-stats).
 * ადმინისტრატორი და დირექტორი ხედავენ ყველა საწყობს. თანამშრომელი ხედავს თავისი საწყობის (users.stock_id) ყველა
 * თანამშრომელს, იმავე სახით; სხვა საწყობს ვერ ხსნის. ვისაც საწყობი არ უწერია, მხოლოდ საკუთარ გვერდს ხედავს.
 * გვერდი მხოლოდ კითხულობს: order_details (finished_at, admin_id) გადაზიდვის შეკვეთებზე. არაფერს წერს.
 */
class GmPickStatsController extends Controller
{
    private const SEE_ALL = ['ადმინისტრატორი', 'დირექტორი'];

    public function index(Request $request)
    {
        $me = $request->user();
        $all = $me->roles->pluck('name')->intersect(self::SEE_ALL)->isNotEmpty();
        $out = self::compose(
            (int) $me->id, $all, $request->query(), self::data(),
            fn (array $ids) => self::names($ids), fn (array $ids) => self::stockNames($ids), fn (array $ids) => self::meta($ids),
            fn (array $q) => route('admin.pick_stats.index', $q), null, $me->stock_id ? (int) $me->stock_id : null
        );
        $html = view('gm.pickstats._css')->render() . view('gm.pickstats.' . $out['tpl'], $out['vars'])->render();
        return view('gm.pickstats.page', ['html' => $html]);
    }

    /**
     * გვერდის აწყობა ჩატვირთული მონაცემიდან. ბაზას თვითონ არ ეხება (სახელებს გადმოცემული ფუნქციებით იღებს).
     * უფლება აქ წყდება. $all=false: მისამართში რაც არ უნდა ეწეროს, საწყობი მხოლოდ $myStock-ია და სხვა ადამიანის
     * გვერდი იხსნება მხოლოდ მაშინ, თუ იმ ადამიანს ამ საწყობში აგროვება აქვს. $myStock=null: მხოლოდ საკუთარი გვერდი.
     */
    public static function compose(int $meId, bool $all, array $q, array $data, callable $names, callable $stockNames, callable $meta, callable $route, ?int $now = null, ?int $myStock = null): array
    {
        $now = $now ?? time();
        $q = array_map(fn ($v) => is_scalar($v) ? (string) $v : '', $q);
        $rows = $data['rows'];
        $ctx = PS::prepare($rows);
        $ctx['road'] = PS::roadPrep($data['road'] ?? []);   // მიწოდება: გასვლიდან საწყობში დაბრუნებამდე

        // საწყობი: ადმინისტრატორი ირჩევს; თანამშრომელს მხოლოდ თავისი საწყობი აქვს
        $cnt = []; $inStock = [];
        foreach ($rows as $r) { $cnt[$r[6]] = ($cnt[$r[6]] ?? 0) + 1; if ($myStock !== null && $r[6] === $myStock) { $inStock[$r[4]] = 1; } }
        arsort($cnt);
        if ($myStock !== null) { foreach (($data['road'] ?? []) as $rr) { if ((int) $rr[3] === $myStock) { $inStock[(int) $rr[0]] = 1; } } }   // მხოლოდ მიწოდებაზე მყოფი კოლეგაც იხსნება
        $team = !$all && $myStock !== null && isset($cnt[$myStock]);   // თანამშრომელი, რომლის საწყობშიც აგროვება ყოფილა
        $stockName = ($all || $team) ? $stockNames($all ? array_keys($cnt) : [$myStock]) : [];
        $stockList = [];
        foreach ($cnt as $id => $c) { if ($id > 0 && ($all || $id === $myStock)) { $stockList[$id] = $stockName[$id] ?? ('საწყობი ' . $id); } }
        $stParam = (string) ($q['st'] ?? '');
        if ($team) { $st = $myStock; $stParam = ''; }
        elseif (!$all) { $st = null; $stParam = ''; }
        elseif ($stParam === 'all') { $st = null; }
        elseif (ctype_digit($stParam) && isset($stockList[(int) $stParam])) { $st = (int) $stParam; }
        else { $st = $stockList ? (int) array_key_first($stockList) : null; $stParam = ''; }

        // ვისი გვერდი
        $uid = null;
        $asked = isset($q['u']) && ctype_digit((string) $q['u']) ? (int) $q['u'] : null;
        if ($all) { $uid = $asked; }
        elseif ($team) { $uid = $asked !== null && ($asked === $meId || isset($inStock[$asked])) ? $asked : null; }
        else { $uid = $meId; }
        $list = $all || $team;

        // პერიოდი
        $p = (string) ($q['p'] ?? '');
        $d = (string) ($q['d'] ?? '');
        $today = PS::day($now);
        if ($p === 'day' && preg_match('/^20\d{6}$/', $d) && (int) $d <= $today) {
            $d0 = $d1 = (int) $d;
        } elseif (isset(PG::PERIODS[$p])) {
            [$d0, $d1] = PG::range($p, $now);
        } else {
            $has = false;
            for ($i = count($ctx['units']) - 1; $i >= 0; $i--) {
                $x = $ctx['units'][$i];
                if ($x['d'] === $today && ($uid === null || $x['u'] === $uid) && ($st === null || $x['s'] === $st)) { $has = true; break; }
            }
            $p = $has ? 'today' : 'yday';
            [$d0, $d1] = PG::range($p, $now);
        }
        $sort = 'out';   // 2026-12-25: სია ყოველთვის ერთი რიცხვით (ნორმის პროცენტი) ლაგდება; ძველი ბმულის sort= აღარ მოქმედებს

        $base = ['p' => $p, 'd' => $p === 'day' ? $d0 : null, 'st' => $all && $stParam !== '' ? $stParam : null, 'sort' => $sort !== 'out' ? $sort : null, 'u' => $list ? $uid : null];
        $url = function (array $over) use ($base, $route, $all, $list) {
            $x = array_merge($base, $over);
            if (!$all) { unset($x['st']); }
            if (!$list) { unset($x['u'], $x['sort']); }
            if (($x['p'] ?? '') !== 'day') { unset($x['d']); }
            return $route(array_filter($x, fn ($v) => $v !== null && $v !== ''));
        };
        $common = ['p' => $p, 'd0' => $d0, 'd1' => $d1, 'st' => $st, 'url' => $url, 'K' => PS::K, 'all' => $all, 'list' => $list, 'me' => $meId];

        if ($uid === null) {
            $ids = [];
            foreach ($ctx['units'] as $x) { if ($x['d'] >= $d0 && $x['d'] <= $d1 && ($st === null || $x['s'] === $st)) { $ids[$x['u']] = 1; } }
            foreach (array_keys($ctx['road']['iv']) as $ru) { $ids[$ru] = 1; }
            $M = PG::listModel($ctx, $d0, $d1, $st, $sort, $names(array_keys($ids)), $today);
            return ['tpl' => 'list', 'vars' => $common + ['M' => $M, 'stockNames' => $stockList, 'sort' => $sort, 'trips' => $data['trips'] ?? [], 'tripNames' => $names(array_values(array_unique(array_map(fn ($t) => (int) $t[0], $data['trips'] ?? []))))]];
        }
        $pids = [];
        foreach ($rows as $r) { if ($r[4] === $uid) { $pids[$r[2]] = 1; } }
        $mt = $pids ? $meta(array_keys($pids)) : ['title' => [], 'cat' => []];
        $D = PG::showModel($ctx, $uid, $d0, $d1, $st, $mt['cat'], $today);
        $nm = $names([$uid]);
        return ['tpl' => 'show', 'vars' => $common + ['D' => $D, 'name' => $nm[$uid] ?? ('№' . $uid), 'mine' => $uid === $meId, 'stockName' => $st !== null ? ($stockList[$st] ?? '') : '', 'titles' => $mt['title'], 'trips' => $data['trips'] ?? [], 'uid' => $uid]];
    }

    /**
     * პატარა შეჯამება აგროვების გვერდებისთვის (public/gm-pick-mini.js): სია „შეკვეთის აგროვება“ და შეკვეთის „პარამეტრები“.
     * თანამშრომელს მხოლოდ საკუთარი რიცხვები მიდის; ადმინისტრატორს — დღის ჯამი და შეკვეთაში ყველა.
     */
    public function mini(Request $request)
    {
        $me = $request->user();
        if (!\App\Services\GmFunctions::allowed($me, 'pick_stats')) { return response()->json(['ok' => false]); }
        $all = $me->roles->pluck('name')->intersect(self::SEE_ALL)->isNotEmpty();
        $order = ctype_digit((string) $request->query('order', '')) ? (int) $request->query('order') : 0;
        // 2026-12-25 (Claude): ქეში: დღის ნაწილი თითო მომხმარებელზე ერთი ჩანაწერი, შეკვეთის ნაწილი თითო შეკვეთაზე ერთი (ყველასთვის საერთო).
        // ადრე თითო მომხმარებელზე თითო შეკვეთის ჩანაწერი იქმნებოდა და ფაილები გროვდებოდა.
        $day = Cache::remember('gm.pick.mini.day.v2.' . $me->id . '.' . ($all ? 1 : 0), 60, function () use ($me, $all) {
            return ['d' => self::composeMini((int) $me->id, $all, 0, self::data(), fn (array $ids) => [])['day']];
        });
        $out = ['ok' => true, 'all' => $all, 'day' => $day['d'] ?? null, 'order' => null];
        if ($order > 0) {
            $rows = Cache::remember('gm.pick.mini.ord.v2.' . $order, 60, function () use ($order) {
                $O = PS::order(PS::prepare(self::data()['rows']), $order); $r = [];
                foreach ($O as $u => $f) { $r[] = [(int) $u, $f['lines'], $f['qty'], $f['speed']]; }
                return ['r' => $r];
            })['r'] ?? [];
            if (!$all) { $rows = array_values(array_filter($rows, fn ($r) => $r[0] === (int) $me->id)); }
            if ($rows) {
                $nm = $all ? self::names(array_column($rows, 0)) : [];
                $lines = 0; $list = [];
                foreach ($rows as $r) { $lines += $r[1]; $list[] = ['name' => $all ? ($nm[$r[0]] ?? ('№' . $r[0])) : '', 'lines' => $r[1], 'qty' => $r[2], 'speed' => $r[3]]; }
                $out['order'] = ['lines' => $lines, 'people' => count($rows), 'rows' => array_slice($list, 0, 12)];
            }
        }
        $out['url'] = route('admin.pick_stats.index');
        return response()->json($out);
    }

    public static function composeMini(int $meId, bool $all, int $order, array $data, callable $names, ?int $now = null): array
    {
        $now = $now ?? time();
        $ctx = PS::prepare($data['rows']);
        $today = PS::day($now); $min = PS::day($now - 14 * 86400);
        // დღე: დღევანდელი; თუ დღეს არაფერია, ბოლო დღე 14 დღის ფარგლებში
        $day = 0;
        foreach ($ctx['units'] as $x) { if ($x['d'] <= $today && $x['d'] >= $min && $x['d'] > $day && ($all || $x['u'] === $meId)) { $day = $x['d']; } }
        $res = ['ok' => true, 'all' => $all, 'day' => null, 'order' => null];
        if ($day) {
            $P = PS::period($ctx, $day, $day, null);
            $f = $all ? $P['team'] : ($P['users'][$meId] ?? null);
            if ($f) {
                $res['day'] = ['label' => $day === $today ? 'დღეს' : PG::dayLabel($day), 'lines' => $f['lines'], 'qty' => $f['qty'], 'speed' => $f['speed'], 'cont' => $f['cont'], 'people' => $all ? $P['team']['people'] : null];
            }
        }
        if ($order > 0) {
            $O = PS::order($ctx, $order);
            if (!$all) { $O = array_intersect_key($O, [$meId => 1]); }
            if ($O) {
                $nm = $all ? $names(array_keys($O)) : [];
                $rows = []; $lines = 0;
                foreach ($O as $u => $f) { $lines += $f['lines']; $rows[] = ['name' => $all ? ($nm[$u] ?? ('№' . $u)) : '', 'lines' => $f['lines'], 'qty' => $f['qty'], 'speed' => $f['speed']]; }
                $res['order'] = ['lines' => $lines, 'people' => count($O), 'rows' => array_slice($rows, 0, 12)];
            }
        }
        return $res;
    }

    /** ბოლო NORM_DAYS დღის შეგროვებული სტრიქონები: [id, order, product, qty, user, ts, stock]. ქეში 5 წუთი. */
    public static function data(): array
    {
        return Cache::remember('gm.pick.data.v3', 300, function () {
            $from = time() - (PS::NORM_DAYS + 1) * 86400;
            // აგროვება მხოლოდ გადაზიდვის შეკვეთებზეა (order_type = 3); ძებნა შეკვეთებიდან მიდის, რომ დიდი ცხრილი არ გადაითვალოს
            $orders = DB::table('orders')->where('order_type', 3)->where('created_at', '>=', date('Y-m-d H:i:s', $from - 45 * 86400))->pluck('stock_id', 'id')->all();
            $rows = [];
            foreach (array_chunk(array_keys($orders), 400) as $ch) {
                $q = DB::table('order_details')->whereIn('order_id', $ch)->whereNotNull('finished_at')->whereNotNull('admin_id')
                    ->where('finished_at', '>=', date('Y-m-d H:i:s', $from))->get(['id', 'order_id', 'product_id', 'quantity', 'admin_id', 'finished_at', 'created_at']);
                foreach ($q as $r) {
                    $ts = strtotime($r->finished_at);
                    $cts = $r->created_at ? strtotime($r->created_at) : 0;
                    if ($cts && abs($ts - $cts) <= 2) { continue; }   // შეკვეთის შექმნისას პირდაპირ „შეგროვებულად“ ჩაწერილი სტრიქონი აგროვება არ არის
                    $rows[] = [(int) $r->id, (int) $r->order_id, (int) $r->product_id, (int) $r->quantity, (int) $r->admin_id, $ts, (int) ($orders[$r->order_id] ?? 0)];
                }
            }
            [$road, $trips] = self::road($from);
            return ['rows' => $rows, 'road' => $road, 'trips' => $trips, 'at' => time()];
        });
    }

    /**
     * 2026-12-25 (Claude): მიწოდების დრო სტატისტიკისთვის. მხოლოდ კითხულობს. აბრუნებს [$road, $trips].
     * 1) დასრულებული გასვლები (gm_delivery_trips): გასვლიდან საწყობში დაბრუნებამდე.
     * 2) მიწოდება, რომელზეც „დავბრუნდი“ ჯერ არ დაუჭერიათ: გასვლიდან მიტანამდე, „დაუსრულებელი“ ნიშნით.
     * $road სტრიქონი: [user, დაწყება ts, დასრულება ts, გამგზავნი საწყობი, შეკვეთა, მიწოდებების რაოდენობა, დაუსრულებელი].
     */
    private static function road(int $from): array
    {
        $out = []; $trips = []; $closed = [];
        $since = date('Y-m-d H:i:s', $from);
        try {
            foreach (DB::table('gm_delivery_trips')->where('departed_at', '>=', $since)->orderBy('id')->get() as $t) {
                $a = strtotime($t->departed_at); $b = strtotime($t->returned_at);
                $out[] = [(int) $t->user_id, $a, $b, (int) $t->stock_id, 0, (int) $t->orders, 0];
                $ph = array_map(fn ($p) => asset('storage/' . $p), (array) json_decode((string) $t->photos, true));
                $trips[] = [(int) $t->user_id, $a, $b, (int) $t->stock_id, (int) $t->orders, (int) $t->delivered, $ph, (int) $t->auto];
            }
            foreach (DB::table('gm_delivery_trip_orders')->where('created_at', '>=', $since)->get(['user_id', 'order_id']) as $r) { $closed[(int) $r->user_id . ':' . (int) $r->order_id] = 1; }
        } catch (\Throwable $e) { /* ცხრილი ჯერ არ არის: მხოლოდ მე-2 ნაწილი იმუშავებს */ }
        try {
            $q = DB::table('order_deliveries as d')->join('orders as o', 'o.id', '=', 'd.order_id')
                ->whereNotNull('d.departed_at')->whereNotNull('d.delivered_at')->where('d.departed_at', '>=', $since)
                ->get(['d.order_id', 'd.departed_at', 'd.departed_by', 'd.delivered_at', 'o.stock_id']);
            if (count($q)) {
                $drv = [];
                foreach (DB::table('order_delivery_drivers')->whereIn('order_id', $q->pluck('order_id')->all())->get(['order_id', 'user_id']) as $r) { $drv[(int) $r->order_id][] = (int) $r->user_id; }
                foreach ($q as $r) {
                    $who = $drv[(int) $r->order_id] ?? ($r->departed_by ? [(int) $r->departed_by] : []);
                    foreach (array_unique($who) as $u) {
                        if (isset($closed[$u . ':' . (int) $r->order_id])) { continue; }
                        $out[] = [$u, strtotime($r->departed_at), strtotime($r->delivered_at), (int) $r->stock_id, (int) $r->order_id, 1, 1];
                    }
                }
            }
        } catch (\Throwable $e) { /* სტატისტიკა მიწოდების გარეშე მუშაობს */ }
        return [$out, $trips];
    }

    private static function names(array $ids): array
    {
        $o = [];
        foreach (array_chunk($ids, 500) as $ch) {
            foreach (DB::table('users')->whereIn('id', $ch)->get(['id', 'name', 'surname']) as $u) { $o[(int) $u->id] = trim(trim((string) $u->name) . ' ' . trim((string) $u->surname)); }
        }
        return $o;
    }

    private static function stockNames(array $ids): array
    {
        return $ids ? array_map('strval', DB::table('stocks')->whereIn('id', $ids)->pluck('title', 'id')->all()) : [];
    }

    /** ნივთების სათაურები და ჯგუფები ერთი თანამშრომლის გვერდისთვის */
    private static function meta(array $ids): array
    {
        $cats = Cache::remember('gm.pick.cats.v1', 3600, fn () => DB::table('categories')->whereNotNull('infinati_category_id')->pluck('title', 'infinati_category_id')->all());
        $title = []; $cat = [];
        foreach (array_chunk($ids, 1000) as $ch) {
            foreach (DB::table('products')->whereIn('id', $ch)->get(['id', 'title', 'category_id']) as $r) {
                $title[(int) $r->id] = (string) $r->title;
                if (isset($cats[$r->category_id])) { $cat[(int) $r->id] = (string) $cats[$r->category_id]; }
            }
        }
        return ['title' => $title, 'cat' => $cat];
    }
}
