<?php

namespace App\Http\Controllers;

use App\Services\GmPickStats as PS;
use App\Services\GmPickStatsPage as PG;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * 2026-12-25 (Claude): აგროვების სტატისტიკა (/admin/pick-stats).
 * თანამშრომელი ხედავს მხოლოდ საკუთარ მონაცემს; ადმინისტრატორი და დირექტორი — ყველას.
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
            fn (array $q) => route('admin.pick_stats.index', $q)
        );
        $html = view('gm.pickstats._css')->render() . view('gm.pickstats.' . $out['tpl'], $out['vars'])->render();
        return view('gm.pickstats.page', ['html' => $html]);
    }

    /**
     * გვერდის აწყობა ჩატვირთული მონაცემიდან. ბაზას თვითონ არ ეხება (სახელებს გადმოცემული ფუნქციებით იღებს).
     * უფლება აქ წყდება: $all=false ნიშნავს, რომ მისამართში რაც არ უნდა ეწეროს, იხსნება მხოლოდ $meId.
     */
    public static function compose(int $meId, bool $all, array $q, array $data, callable $names, callable $stockNames, callable $meta, callable $route, ?int $now = null): array
    {
        $now = $now ?? time();
        $q = array_map(fn ($v) => is_scalar($v) ? (string) $v : '', $q);
        $rows = $data['rows'];
        $ctx = PS::prepare($rows);

        // საწყობი: ადმინისტრატორი ირჩევს; თანამშრომლის გვერდზე მისი ყველა აგროვებაა
        $cnt = [];
        foreach ($rows as $r) { $cnt[$r[6]] = ($cnt[$r[6]] ?? 0) + 1; }
        arsort($cnt);
        $stockName = $all ? $stockNames(array_keys($cnt)) : [];
        $stockList = [];
        foreach ($cnt as $id => $c) { if ($id > 0) { $stockList[$id] = $stockName[$id] ?? ('საწყობი ' . $id); } }
        $stParam = (string) ($q['st'] ?? '');
        if (!$all) { $st = null; $stParam = ''; }
        elseif ($stParam === 'all') { $st = null; }
        elseif (ctype_digit($stParam) && isset($stockList[(int) $stParam])) { $st = (int) $stParam; }
        else { $st = $stockList ? (int) array_key_first($stockList) : null; $stParam = ''; }

        // ვისი გვერდი
        $uid = null;
        if (!$all) { $uid = $meId; }
        elseif (isset($q['u']) && ctype_digit((string) $q['u'])) { $uid = (int) $q['u']; }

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
        $sort = in_array($q['sort'] ?? '', ['speed', 'cont'], true) ? $q['sort'] : 'out';

        $base = ['p' => $p, 'd' => $p === 'day' ? $d0 : null, 'st' => $all && $stParam !== '' ? $stParam : null, 'sort' => $sort !== 'out' ? $sort : null, 'u' => $all ? $uid : null];
        $url = function (array $over) use ($base, $route, $all) {
            $x = array_merge($base, $over);
            if (!$all) { unset($x['u'], $x['st'], $x['sort']); }
            if (($x['p'] ?? '') !== 'day') { unset($x['d']); }
            return $route(array_filter($x, fn ($v) => $v !== null && $v !== ''));
        };
        $common = ['p' => $p, 'd0' => $d0, 'd1' => $d1, 'st' => $st, 'url' => $url, 'K' => PS::K, 'all' => $all];

        if ($uid === null) {
            $ids = [];
            foreach ($ctx['units'] as $x) { if ($x['d'] >= $d0 && $x['d'] <= $d1) { $ids[$x['u']] = 1; } }
            $M = PG::listModel($ctx, $d0, $d1, $st, $sort, $names(array_keys($ids)));
            return ['tpl' => 'list', 'vars' => $common + ['M' => $M, 'stockNames' => $stockList, 'sort' => $sort]];
        }
        $pids = [];
        foreach ($rows as $r) { if ($r[4] === $uid) { $pids[$r[2]] = 1; } }
        $mt = $pids ? $meta(array_keys($pids)) : ['title' => [], 'cat' => []];
        $D = PG::showModel($ctx, $uid, $d0, $d1, $st, $mt['cat']);
        $nm = $names([$uid]);
        return ['tpl' => 'show', 'vars' => $common + ['D' => $D, 'name' => $nm[$uid] ?? ('№' . $uid), 'stockName' => $st !== null ? ($stockList[$st] ?? '') : '', 'titles' => $mt['title']]];
    }

    /** ბოლო NORM_DAYS დღის შეგროვებული სტრიქონები: [id, order, product, qty, user, ts, stock]. ქეში 5 წუთი. */
    public static function data(): array
    {
        return Cache::remember('gm.pick.data.v1', 300, function () {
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
            return ['rows' => $rows, 'at' => time()];
        });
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
