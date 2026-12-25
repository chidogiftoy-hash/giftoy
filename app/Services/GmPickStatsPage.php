<?php

namespace App\Services;

use App\Services\GmPickStats as PS;

/**
 * 2026-12-25 (Claude): აგროვების სტატისტიკის გვერდი — საჩვენებელი მონაცემის აწყობა და პატარა HTML ნაწილები.
 * ბაზას არ ეხება; სახელები და სათაურები კონტროლერიდან მოდის.
 */
class GmPickStatsPage
{
    public const PERIODS = ['today' => 'დღეს', 'yday' => 'გუშინ', '7' => '7 დღე', '30' => '30 დღე'];
    private const MONTHS = ['იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი', 'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'];

    /** პერიოდის გასაღები → [პირველი დღე, ბოლო დღე] (სამუშაო დღეები, Ymd) */
    public static function range(string $p, ?int $now = null): array
    {
        $now = $now ?? time();
        $today = PS::day($now);
        switch ($p) {
            case 'yday': $d = PS::day($now - 86400); return [$d, $d];
            case '7': return [PS::day($now - 6 * 86400), $today];
            case '30': return [PS::day($now - 29 * 86400), $today];
        }
        return [$today, $today];
    }

    public static function dayLabel(int $d, bool $month = true): string
    {
        return (int) substr((string) $d, 6, 2) . ($month ? ' ' . self::MONTHS[(int) substr((string) $d, 4, 2) - 1] : '');
    }

    public static function rangeLabel(int $d0, int $d1): string
    {
        if ($d0 === $d1) { return self::dayLabel($d0); }
        $same = intdiv($d0, 100) === intdiv($d1, 100);
        return self::dayLabel($d0, !$same) . ' – ' . self::dayLabel($d1);
    }

    public static function num($n): string
    {
        return number_format((float) $n, 0, '.', ' ');
    }

    /** სიჩქარის ხაზი: შუა ნიშნული = 100%, სკალა 50%..150% */
    public static function meter(?int $v): string
    {
        if ($v === null) { return '<div class="gp-dv"></div>'; }
        $d = max(-50, min(50, $v - 100));
        return '<div class="gp-dv"><i class="' . ($d >= 0 ? 'f' : 's') . '" style="width:' . abs($d) . '%"></i></div>';
    }

    /** დღის ზოლი: w = აგროვება, l = გაცდენილი, b = შეკვეთებს შორის */
    public static function strip(array $segs, int $t0, int $t1, string $cls = ''): string
    {
        $w = max(1, $t1 - $t0);
        $h = '';
        foreach ($segs as $s) {
            $l = max(0, ($s[0] - $t0) / $w * 100);
            $ww = min(100 - $l, ($s[1] - $s[0]) / $w * 100);
            if ($ww <= 0) { continue; }
            $h .= sprintf('<i class="gp-sg %s" style="left:%.2f%%;width:%.2f%%"></i>', $s[2], $l, max(0.25, $ww));
        }
        return '<div class="gp-strip ' . $cls . '">' . $h . '</div>';
    }

    /** რამდენიმე დღის ჯამი ერთ ზოლად: აგროვება და გაცდენა წილებად */
    public static function share(int $work, int $lost): string
    {
        $t = max(1, $work + $lost);
        $a = $work / $t * 100;
        return '<div class="gp-strip">' . sprintf('<i class="gp-sg w" style="left:0;width:%.2f%%"></i><i class="gp-sg l" style="left:%.2f%%;width:%.2f%%"></i>', $a, $a, 100 - $a) . '</div>';
    }

    /** სიჩქარე დღეების მიხედვით: ხაზი და წყვეტილი ნიშნული 100%-ზე */
    public static function trendSvg(array $pts): string
    {
        $n = count($pts);
        if ($n < 2) { return ''; }
        $W = 334; $H = 132; $L = 20; $R = 98; $T = 16; $B = 26;
        $v = array_values($pts); $d = array_keys($pts);
        $hi = max(120, max($v) + 8); $lo = min(80, min($v) - 8);
        $y = fn ($p) => $T + ($hi - $p) / ($hi - $lo) * ($H - $T - $B);
        $x = fn ($i) => $L + $i * ($W - $L - $R) / ($n - 1);
        $s = sprintf('<line x1="%d" x2="%d" y1="%.1f" y2="%.1f" stroke="#77708a" stroke-width="1.5" stroke-dasharray="6 4"/>', $L, $W - $R + 6, $y(100), $y(100));
        $s .= sprintf('<text x="%d" y="%.1f" font-size="11.5" fill="#77708a">ნორმა 100%%</text>', $W - $R + 12, $y(100) + 4);
        $path = '';
        foreach ($v as $i => $p) { $path .= ($i ? 'L' : 'M') . sprintf('%.1f %.1f ', $x($i), $y($p)); }
        $s .= '<path d="' . trim($path) . '" fill="none" stroke="#6d4fd1" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
        $ly = $y($v[$n - 1]) + 4;
        if (abs($ly - ($y(100) + 4)) < 13) { $ly += $v[$n - 1] >= 100 ? -13 : 13; }
        $s .= sprintf('<circle cx="%.1f" cy="%.1f" r="4.5" fill="#6d4fd1" stroke="#fff" stroke-width="2"/>', $x($n - 1), $y($v[$n - 1]));
        $s .= sprintf('<text x="%.1f" y="%.1f" font-size="13" font-weight="600" fill="#1f1b2d">%d%%</text>', $x($n - 1) + 12, $ly, $v[$n - 1]);
        foreach ($d as $i => $day) {
            $s .= sprintf('<text x="%.1f" y="%d" font-size="11.5" fill="#77708a" text-anchor="middle">%s</text>', $x($i), $H - 6, (int) substr((string) $day, 6, 2) . '.' . substr((string) $day, 4, 2));
        }
        return '<svg class="gp-trend" viewBox="0 0 ' . $W . ' ' . $H . '" role="img" aria-label="სიჩქარე დღეების მიხედვით">' . $s . '</svg>';
    }

    /** სია: ყველა თანამშრომელი პერიოდში */
    public static function listModel(array $ctx, int $d0, int $d1, ?int $stock, string $sort, array $names, ?int $today = null): array
    {
        $O = self::outModel($ctx, $d0, $d1, $stock, $today);
        $single = $d0 === $d1;
        $P = PS::period($ctx, $d0, $d1, $stock, $single);
        // 2026-12-25 (Claude): ვინც ამ პერიოდში მხოლოდ მიწოდებაზე იყო, სიაში ისიც ჩანს
        foreach ($O['by'] as $u => $dd) { if (!isset($P['users'][$u])) { $P['users'][$u] = PS::emptyFigures() + ['user' => $u, 'share' => 0]; } }
        $rows = array_values($P['users']);
        $t0 = null; $t1 = null;
        foreach ($rows as $i => $r) {
            $rows[$i]['name'] = $names[$r['user']] ?? ('№' . $r['user']);
            $rows[$i]['tag'] = PS::tag($r['speed'], $r['cont'], $P['team']['cont']);
            [$rd, $dl, $dy, $op] = self::roadSum($O, $r['user']);
            $rows[$i]['road'] = $rd; $rows[$i]['deliv'] = $dl; $rows[$i]['ropen'] = $op; $rows[$i]['days'] = $r['days'] = $dy;
            $rows[$i]['pct'] = PS::pct($r['lines'], $O['norm'], $O['expect'], $rd);
            $rows[$i]['perday'] = $r['days'] > 0 ? (int) round($r['lines'] / $r['days']) : 0;
            $rows[$i]['lostp'] = ($r['work'] + $r['lost']) > 0 ? (int) round(100 * $r['lost'] / ($r['work'] + $r['lost'])) : null;
            $rows[$i]['cells'] = self::cells($O, $r['user']);
            if ($r['first'] !== null) { $t0 = $t0 === null ? $r['first'] : min($t0, $r['first']); $t1 = $t1 === null ? $r['last'] : max($t1, $r['last']); }
        }
        $key = $sort === 'speed' ? 'speed' : ($sort === 'cont' ? 'cont' : 'pct');
        usort($rows, fn ($a, $b) => [($b[$key] ?? -1), $b['lines']] <=> [($a[$key] ?? -1), $a['lines']]);
        $axis = $t0 === null ? [0, 1] : [intdiv($t0, 3600) * 3600, (int) ceil($t1 / 3600) * 3600];
        return ['rows' => $rows, 'team' => $P['team'], 'single' => $single, 'axis' => $axis, 'stocks' => $P['stocks'], 'out' => $O];
    }

    /** ერთი თანამშრომელი */
    public static function showModel(array $ctx, int $user, int $d0, int $d1, ?int $stock, array $cat, ?int $today = null): array
    {
        $O = self::outModel($ctx, $d0, $d1, $stock, $today);
        $D = PS::detail($ctx, $user, $d0, $d1, $stock, $cat);
        $P = PS::period($ctx, $d0, $d1, $stock);
        $D['single'] = $d0 === $d1;
        $D['out'] = $O;
        [$D['road'], $D['deliv'], $D['days'], $D['ropen']] = self::roadSum($O, $user);
        $D['pct'] = PS::pct($D['lines'], $O['norm'], $O['expect'], $D['road']);
        $D['perday'] = $D['days'] > 0 ? (int) round($D['lines'] / $D['days']) : 0;
        $D['lostp'] = ($D['work'] + $D['lost']) > 0 ? (int) round(100 * $D['lost'] / ($D['work'] + $D['lost'])) : null;
        $D['weeks'] = $d0 === $d1 ? [] : self::weeks($O, $user);
        $D['team_cont'] = $P['team']['cont'];
        $D['tag'] = PS::tag($D['speed'], $D['cont'], $P['team']['cont']);
        $D['trend'] = PS::trend($ctx, $user, $stock);
        $D['axis'] = $D['first'] === null ? [0, 1] : [intdiv($D['first'], 3600) * 3600, (int) ceil($D['last'] / 3600) * 3600];
        return $D;
    }

    /** 2026-12-25 (Claude): დღიური გამომუშავების საერთო ნაწილი: ნორმა, დღეები, რამდენ დღეზე ითვლება */
    public static function outModel(array $ctx, int $d0, int $d1, ?int $stock, ?int $today = null): array
    {
        $today = $today ?? PS::day(time());
        $days = PS::dayList($d0, $d1);
        $dl = PS::daily($ctx, $d0, $d1, $stock);
        return ['norm' => PS::dayNorm($ctx, $stock, $today), 'days' => $days, 'by' => $dl['by'], 'team' => $dl['team'],
            'expect' => PS::expectDays($days, $dl['team']), 'today' => $today, 'open' => $d1 >= $today];
    }

    /** [გზაში წამი, მიწოდება, ნამუშევარი დღე (აგროვება ან მიწოდება)] პერიოდში */
    public static function roadSum(array $O, int $user): array
    {
        $r = 0; $n = 0; $op = 0; foreach (($O['by'][$user] ?? []) as $a) { $r += $a[2]; $n += $a[3]; $op += $a[4]; }
        return [$r, $n, count($O['by'][$user] ?? []), $op];
    }

    /** „გზაში 3 სთ 20 წთ · 4 მიწოდება“ ან '' */
    public static function roadText(int $road, int $deliv, int $open = 0): string
    {
        return $road > 0 ? 'მიწოდებაზე გზაში ' . PS::dur($road) . ' · ' . $deliv . ' მიწოდება' . ($open > 0 ? ' · დაბრუნება არ დაუჭერია: ' . $open : '') : '';
    }

    /**
     * 2026-12-25 (Claude): გასვლების სია (ვინ როდის გავიდა და როდის დაბრუნდა საწყობში), ახლიდან ძველისკენ.
     * $trips: [[user, გასვლა ts, დაბრუნება ts, საწყობი, შეკვეთა, მიტანილი, [ფოტოს მისამართები], ავტომატურად დახურული], ...]
     */
    public static function tripsHtml(array $trips, int $d0, int $d1, ?int $stock, ?int $user, array $names, int $max = 30): string
    {
        $rows = [];
        foreach ($trips as $t) {
            $d = PS::day((int) $t[1]);
            if ($d < $d0 || $d > $d1 || ($stock !== null && (int) $t[3] !== $stock) || ($user !== null && (int) $t[0] !== $user)) { continue; }
            $rows[] = $t;
        }
        if (!$rows) { return ''; }
        usort($rows, fn ($a, $b) => $b[1] <=> $a[1]);
        $h = '<h2 style="margin:18px 0 0">გასვლები: ვინ როდის დაბრუნდა საწყობში</h2><div class="gp-panel gp-tr">';
        foreach (array_slice($rows, 0, $max) as $t) {
            $ph = '';
            foreach (array_slice((array) $t[6], 0, 6) as $i => $u) { $ph .= ' <a href="' . e($u) . '" target="_blank" rel="noopener">ფოტო ' . ($i + 1) . '</a>'; }
            $h .= '<div class="gp-trr"><div><b>' . e($user !== null ? self::dayLabel(PS::day((int) $t[1])) : ($names[(int) $t[0]] ?? ('№' . (int) $t[0]))) . '</b>'
                . '<span>' . ($user !== null ? '' : e(self::dayLabel(PS::day((int) $t[1]))) . ' · ') . 'გავიდა ' . date('H:i', (int) $t[1]) . ' · დაბრუნდა ' . date('H:i', (int) $t[2]) . (!empty($t[7]) ? ' (ავტომატურად)' : '') . '</span></div>'
                . '<div><b>' . e(PS::dur(max(0, (int) $t[2] - (int) $t[1]))) . '</b><span>' . (int) $t[4] . ' შეკვეთა · მიტანილი ' . (int) $t[5] . ($ph !== '' ? ' ·' . $ph : '') . '</span></div></div>';
        }
        if (count($rows) > $max) { $h .= '<div class="gp-trr"><div><span>კიდევ ' . (count($rows) - $max) . ' გასვლა</span></div></div>'; }
        return $h . '</div>';
    }

    /** ერთი დღის უჯრა: ['d','lines','qty','pct','k'] k: hi|lo|mid|zero|off */
    private static function cell(array $O, int $user, int $d): array
    {
        $a = $O['by'][$user][$d] ?? null;
        if ($a === null) { return ['d' => $d, 'lines' => 0, 'qty' => 0, 'road' => 0, 'on' => false, 'pct' => null, 'k' => ($O['team'][$d] ?? 0) > 0 ? 'zero' : 'off']; }
        $pc = PS::pct($a[0], $O['norm'], 1, $a[2]);
        return ['d' => $d, 'lines' => $a[0], 'qty' => $a[1], 'road' => $a[2], 'on' => true, 'pct' => $pc, 'k' => $pc === null ? 'mid' : ($pc >= 110 ? 'hi' : ($pc < 90 ? 'lo' : 'mid'))];
    }

    /** სიის ცხრილისთვის: დღეები, როცა საწყობში აგროვება იყო */
    public static function cells(array $O, int $user): array
    {
        $o = [];
        foreach ($O['days'] as $d) { if (($O['team'][$d] ?? 0) > 0) { $o[] = self::cell($O, $user, $d); } }
        return $o;
    }

    /** კვირები დღეებად (ორშაბათიდან), ახლიდან ძველისკენ */
    public static function weeks(array $O, int $user): array
    {
        $W = [];
        foreach ($O['days'] as $d) {
            $t = mktime(12, 0, 0, (int) substr((string) $d, 4, 2), (int) substr((string) $d, 6, 2), (int) substr((string) $d, 0, 4));
            $wd = (int) date('N', $t); $k = (int) date('Ymd', $t - ($wd - 1) * 86400);
            if (!isset($W[$k])) { $W[$k] = ['cells' => array_fill(1, 7, null), 'in' => []]; }
            $W[$k]['cells'][$wd] = self::cell($O, $user, $d); $W[$k]['in'][] = $d;
        }
        krsort($W);
        $out = [];
        foreach ($W as $w) {
            $lines = 0; $wk = 0;
            $road = 0; foreach ($w['cells'] as $c) { if ($c && $c['on']) { $lines += $c['lines']; $road += $c['road']; $wk++; } }
            $e = PS::expectDays($w['in'], $O['team']);
            $out[] = ['cells' => $w['cells'], 'from' => $w['in'][0], 'to' => $w['in'][count($w['in']) - 1], 'lines' => $lines, 'worked' => $wk, 'expect' => $e, 'road' => $road, 'pct' => PS::pct($lines, $O['norm'], $e, $road)];
        }
        return $out;
    }

    /** ერთიანი რიცხვის ზოლი: ნიშნული = 100%, სკალა 0..250% */
    public static function outBar(?int $v): string
    {
        if ($v === null) { return '<span class="gp-ob"><u></u></span>'; }
        return '<span class="gp-ob"><i class="' . ($v < 90 ? 'lo' : '') . '" style="width:' . round(min(100, $v * 0.4), 1) . '%"></i><u></u></span>';
    }

    /** სიის მოკლე ახსნა */
    public static function outNote(array $O): string
    {
        if ($O['norm'] === null) { return 'ნორმის გამოსათვლელად მონაცემი ჯერ ცოტაა.'; }
        $n = count($O['days']);
        return '100% = საწყობის ჩვეულებრივი დღიური გამომუშავება: ' . (int) round($O['norm']) . ' სტრიქონი ერთ ნამუშევარ დღეზე. '
            . ($n === 1 ? 'ეს ერთი დღეა.' : 'ამ ' . $n . ' დღეში ნორმა ითვლება ' . $O['expect'] . ' სამუშაო დღეზე (კვირაში ' . PS::WEEK_DAYS . '). გაცდენილი დღე პროცენტს აკლებს, ზედმეტი ნამუშევარი დღე უმატებს.')
            . ' მიწოდებაზე გზაში გატარებული დრო სამუშაოდ ითვლება: ' . intdiv(PS::ROAD_DAY, 3600) . ' საათი = ერთი დღის ნორმა.'
            . ($O['open'] ? ' დღევანდელი დღე ჯერ არ დასრულებულა.' : '');
    }
}
