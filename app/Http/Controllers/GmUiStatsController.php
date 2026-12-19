<?php

namespace App\Http\Controllers;

use App\Services\GmRestrict;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

// 2026-12-19 (Claude): ღილაკების სტატისტიკა — ჩაწერა (gm-track.js) და ადმინის გვერდი
class GmUiStatsController extends Controller
{
    const AREAS = ['home' => 'HR მთავარი — ფილები', 'menu' => 'გვერდითა მენიუ', 'top' => 'ზედა ზოლი', 'page' => 'გვერდის ღილაკები', 'search' => 'ძიება'];

    public function track(Request $request)
    {
        $u = $request->user();
        if (!$u || !GmRestrict::isStaff($u)) return response()->noContent();
        $j = json_decode((string) $request->getContent(), true);
        if (!is_array($j)) return response()->noContent();
        $role = (string) ($u->roles->pluck('name')->first() ?? '');
        $now = now();
        $rows = [];
        foreach (array_slice((array) ($j['e'] ?? []), 0, 200) as $e) {
            if (!is_array($e)) continue;
            $k = mb_substr(trim((string) ($e['k'] ?? '')), 0, 150);
            if ($k === '') continue;
            $a = in_array($e['a'] ?? '', array_keys(self::AREAS), true) ? $e['a'] : 'page';
            $t = (int) ($e['t'] ?? 0);
            $at = $t > 0 ? Carbon::createFromTimestampMs($t)->setTimezone(config('app.timezone')) : $now;
            if ($at->gt($now->copy()->addMinutes(5)) || $at->lt($now->copy()->subDays(3))) $at = $now;
            $r = (int) ($e['r'] ?? 0);
            $rows[] = ['user_id' => $u->id, 'role' => mb_substr($role, 0, 40), 'area' => $a, 'ukey' => $k,
                'label' => mb_substr((string) ($e['l'] ?? ''), 0, 120), 'view' => mb_substr((string) ($e['v'] ?? ''), 0, 60),
                'res' => in_array($r, [0, 1, 2], true) ? $r : 0, 'at' => $at];
        }
        try { if ($rows) DB::table('gm_ui_clicks')->insert($rows); } catch (\Throwable $x) {}
        $items = [];
        foreach (array_slice((array) ($j['i'] ?? []), 0, 300) as $it) {
            if (!is_array($it)) continue;
            $k = mb_substr(trim((string) ($it['k'] ?? '')), 0, 150);
            if ($k === '') continue;
            $a = in_array($it['a'] ?? '', array_keys(self::AREAS), true) ? $it['a'] : 'page';
            $items[$k] = ['ukey' => $k, 'area' => $a, 'label' => mb_substr((string) ($it['l'] ?? ''), 0, 120), 'first_seen' => $now, 'last_seen' => $now];
        }
        try { if ($items) DB::table('gm_ui_items')->upsert(array_values($items), ['ukey'], ['area', 'label', 'last_seen']); } catch (\Throwable $x) {}
        return response()->noContent();
    }

    private static function spark(array $v, int $w = 120, int $h = 26): string
    {
        $m = max(1, max($v ?: [0])); $n = max(1, count($v)); $bw = $w / $n; $out = '';
        foreach (array_values($v) as $i => $x) {
            $bh = max(1, $x / $m * $h);
            $out .= sprintf('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="1.5" fill="%s"/>', $i * $bw + 1, $h - $bh, max(1, $bw - 2), $bh, $x ? '#6d4fd1' : '#e5e1ec');
        }
        return '<svg width="' . $w . '" height="' . $h . '" viewBox="0 0 ' . $w . ' ' . $h . '" aria-hidden="true">' . $out . '</svg>';
    }

    private static function status(int $c, int $days): string
    {
        if ($c >= 5 * $days) return 'act';
        if ($c > 3) return 'low';
        return 'dead';
    }

    public function index(Request $request)
    {
        $days = in_array((int) $request->get('days'), [7, 30, 90], true) ? (int) $request->get('days') : 30;
        $role = (string) $request->get('role', '');
        $area = array_key_exists((string) $request->get('area'), self::AREAS) ? (string) $request->get('area') : '';
        $from = now()->subDays($days);
        $base = function ($q) use ($role, $area) {
            if ($role !== '') $q->where('role', $role);
            if ($area !== '') $q->where('area', $area);
            return $q;
        };
        $roles = DB::table('gm_ui_clicks')->where('at', '>=', now()->subDays(90))->distinct()->orderBy('role')->pluck('role')->filter()->values();

        // ერთი ღილაკის დეტალები
        $k = (string) $request->get('k', '');
        if ($k !== '') {
            $q = fn () => $base(DB::table('gm_ui_clicks')->where('ukey', $k)->where('at', '>=', $from));
            $tot = (int) $q()->count();
            $dayRows = $q()->selectRaw('DATE(at) d, COUNT(*) c')->groupBy('d')->pluck('c', 'd');
            $series = [];
            for ($i = $days - 1; $i >= 0; $i--) { $d = now()->subDays($i)->toDateString(); $series[$d] = (int) ($dayRows[$d] ?? 0); }
            $byRole = $q()->selectRaw("COALESCE(NULLIF(role,''),'—') r, COUNT(*) c")->groupBy('r')->orderByDesc('c')->get();
            $people = $q()->leftJoin('users as u', 'u.id', '=', 'gm_ui_clicks.user_id')
                ->selectRaw('gm_ui_clicks.user_id, MAX(u.name) n, MAX(u.surname) s, MAX(gm_ui_clicks.role) r, COUNT(*) c')
                ->groupBy('gm_ui_clicks.user_id')->orderByDesc('c')->limit(8)->get();
            $res = $q()->selectRaw('res, COUNT(*) c')->groupBy('res')->pluck('c', 'res');
            $hours = $q()->selectRaw('HOUR(at) h, COUNT(*) c')->groupBy('h')->orderByDesc('c')->limit(2)->pluck('h')->sort()->values();
            $meta = DB::table('gm_ui_clicks')->where('ukey', $k)->orderByDesc('id')->first(['label', 'area', 'at']);
            $item = DB::table('gm_ui_items')->where('ukey', $k)->first();
            $label = $meta->label ?? ($item->label ?? $k);
            $ar = $meta->area ?? ($item->area ?? 'page');
            $users = (int) $q()->distinct()->count('user_id');
            return view('gm.uistats.show', [
                'k' => $k, 'label' => $label, 'area' => $ar, 'areaName' => self::AREAS[$ar] ?? $ar, 'days' => $days, 'role' => $role, 'areaF' => $area,
                'tot' => $tot, 'users' => $users, 'status' => self::status($tot, $days), 'chart' => self::spark(array_values($series), 760, 120),
                'firstDay' => array_key_first($series), 'lastDay' => array_key_last($series),
                'byRole' => $byRole, 'people' => $people, 'res' => [(int) ($res[0] ?? 0), (int) ($res[1] ?? 0), (int) ($res[2] ?? 0)],
                'hours' => $hours, 'roles' => $roles, 'areas' => self::AREAS,
            ]);
        }

        $agg = $base(DB::table('gm_ui_clicks')->where('at', '>=', $from))
            ->selectRaw('ukey, MAX(label) label, MAX(area) area, COUNT(*) c, COUNT(DISTINCT user_id) u, MAX(at) last, SUM(res=1) act, SUM(res=2) quick')
            ->groupBy('ukey')->get()->keyBy('ukey');
        $sparkFrom = now()->subDays(13)->startOfDay();
        $sp = $base(DB::table('gm_ui_clicks')->where('at', '>=', $sparkFrom))->selectRaw('ukey, DATE(at) d, COUNT(*) c')->groupBy('ukey', 'd')->get();
        $spm = [];
        foreach ($sp as $r) $spm[$r->ukey][$r->d] = (int) $r->c;
        $dayKeys = [];
        for ($i = 13; $i >= 0; $i--) $dayKeys[] = now()->subDays($i)->toDateString();
        $items = DB::table('gm_ui_items')->where('last_seen', '>=', now()->subDays(30))->when($area !== '', fn ($q) => $q->where('area', $area))->get()->keyBy('ukey');
        $rows = [];
        foreach ($agg as $key => $r) {
            $rows[$key] = (object) ['k' => $key, 'label' => $r->label ?: $key, 'area' => $r->area, 'c' => (int) $r->c, 'u' => (int) $r->u, 'last' => $r->last,
                'act' => (int) $r->act, 'quick' => (int) $r->quick];
        }
        if ($role === '') foreach ($items as $key => $it) {
            if (!isset($rows[$key])) $rows[$key] = (object) ['k' => $key, 'label' => $it->label ?: $key, 'area' => $it->area, 'c' => 0, 'u' => 0, 'last' => null, 'act' => 0, 'quick' => 0];
        }
        foreach ($rows as $r) {
            $r->status = self::status($r->c, $days);
            $r->spark = self::spark(array_map(fn ($d) => $spm[$r->k][$d] ?? 0, $dayKeys));
            $r->lastTxt = $r->last ? self::ago(Carbon::parse($r->last)) : 'არასდროს (' . $days . ' დღე)';
        }
        $rows = collect($rows)->sortByDesc('c')->values();
        $total = (int) $rows->sum('c');
        $prev = (int) $base(DB::table('gm_ui_clicks')->whereBetween('at', [now()->subDays(2 * $days), $from]))->count();
        $usersN = (int) $base(DB::table('gm_ui_clicks')->where('at', '>=', $from))->distinct()->count('user_id');
        $kpi = ['total' => $total, 'prev' => $prev, 'users' => $usersN,
            'act' => $rows->where('status', 'act')->count(), 'low' => $rows->where('status', 'low')->count(), 'dead' => $rows->where('status', 'dead')->count()];

        if ($request->boolean('csv')) {
            $csv = "\xEF\xBB\xBFღილაკი;ადგილი;დაჭერა;ადამიანი;გამოიყენა;შეცდომით;ბოლოს;სტატუსი\n";
            $st = ['act' => 'აქტიური', 'low' => 'იშვიათი', 'dead' => 'არ გამოიყენება'];
            foreach ($rows as $r) $csv .= implode(';', array_map(fn ($x) => '"' . str_replace('"', '""', (string) $x) . '"',
                [$r->label, self::AREAS[$r->area] ?? $r->area, $r->c, $r->u, $r->act, $r->quick, $r->last ?? '', $st[$r->status]])) . "\n";
            return response($csv, 200, ['Content-Type' => 'text/csv; charset=UTF-8', 'Content-Disposition' => 'attachment; filename="button-stats-' . $days . 'd.csv"']);
        }

        $since = DB::table('gm_ui_clicks')->min('at');
        return view('gm.uistats.index', compact('days', 'role', 'area', 'rows', 'kpi', 'roles', 'since') + ['areas' => self::AREAS]);
    }

    private static function ago(Carbon $t): string
    {
        $d = (int) floor($t->copy()->startOfDay()->diffInDays(now()->startOfDay()));
        if ($d <= 0) return 'დღეს ' . $t->format('H:i');
        if ($d === 1) return 'გუშინ';
        return $d . ' დღის წინ';
    }
}
