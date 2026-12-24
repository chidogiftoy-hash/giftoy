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
    public static function listModel(array $ctx, int $d0, int $d1, ?int $stock, string $sort, array $names): array
    {
        $single = $d0 === $d1;
        $P = PS::period($ctx, $d0, $d1, $stock, $single);
        $rows = array_values($P['users']);
        $t0 = null; $t1 = null;
        foreach ($rows as $i => $r) {
            $rows[$i]['name'] = $names[$r['user']] ?? ('№' . $r['user']);
            $rows[$i]['tag'] = PS::tag($r['speed'], $r['cont'], $P['team']['cont']);
            if ($r['first'] !== null) { $t0 = $t0 === null ? $r['first'] : min($t0, $r['first']); $t1 = $t1 === null ? $r['last'] : max($t1, $r['last']); }
        }
        $key = $sort === 'speed' ? 'speed' : ($sort === 'cont' ? 'cont' : 'lines');
        usort($rows, fn ($a, $b) => [($b[$key] ?? -1), $b['lines']] <=> [($a[$key] ?? -1), $a['lines']]);
        $axis = $t0 === null ? [0, 1] : [intdiv($t0, 3600) * 3600, (int) ceil($t1 / 3600) * 3600];
        return ['rows' => $rows, 'team' => $P['team'], 'single' => $single, 'axis' => $axis, 'stocks' => $P['stocks']];
    }

    /** ერთი თანამშრომელი */
    public static function showModel(array $ctx, int $user, int $d0, int $d1, ?int $stock, array $cat): array
    {
        $D = PS::detail($ctx, $user, $d0, $d1, $stock, $cat);
        $P = PS::period($ctx, $d0, $d1, $stock);
        $D['single'] = $d0 === $d1;
        $D['team_cont'] = $P['team']['cont'];
        $D['tag'] = PS::tag($D['speed'], $D['cont'], $P['team']['cont']);
        $D['trend'] = PS::trend($ctx, $user, $stock);
        $D['axis'] = $D['first'] === null ? [0, 1] : [intdiv($D['first'], 3600) * 3600, (int) ceil($D['last'] / 3600) * 3600];
        return $D;
    }
}
