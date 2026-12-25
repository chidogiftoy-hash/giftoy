<?php

namespace App\Services;

/**
 * 2026-12-25 (Claude): აგროვების სტატისტიკა — გამოთვლა.
 *
 * საფუძველი: order_details-ში ყოველ შეგროვებულ სტრიქონზე წერია ვინ (admin_id) და როდის (finished_at).
 * დრო = თანამშრომლის წინა შენახვიდან ამ შენახვამდე. ერთმანეთს ვადარებთ მხოლოდ იმავე ნივთს იმავე რაოდენობით,
 * იმავე საწყობში: ნორმა არის სხვა თანამშრომლების დროების შუა მნიშვნელობა (მინიმუმ MIN_OTHERS მაგალითი).
 *
 * სამი მაჩვენებელი:
 *  - სიჩქარე %  = ნორმების ჯამი / მისი დროების ჯამი. 100% = გუნდის ჩვეულებრივი ტემპი ბოლო NORM_DAYS დღეში.
 *  - უწყვეტობა % = აგროვების დრო / (აგროვების დრო + შეკვეთის შიგნით გაცდენილი დრო).
 *  - შედეგი      = სტრიქონები და ცალები.
 *
 * ორი დაშვება, რომელიც ნამდვილ მონაცემებზე შემოწმდა (13 742 სტრიქონი, 45 დღე):
 *  - PHI: ხშირად რამდენიმე ნივთს ერთად აგროვებენ და მერე ზედიზედ ინახავენ. სტრიქონი, რომელიც წინას მოჰყვა
 *         მოსალოდნელი დროის PHI ნაწილზე სწრაფად, წინასთან ერთ ერთეულად ითვლება (დროც და ნორმაც ჯამდება).
 *  - K:   თუ ერთეულის დრო მოსალოდნელს K-ჯერ აღემატება, ზედმეტი გაცდენად ითვლება და სიჩქარეში არ შედის.
 *         შეკვეთიდან შეკვეთაზე გადასვლისას იგივე ზედმეტი „შეკვეთებს შორის“ დროა და არც ერთ მაჩვენებელში არ შედის.
 *
 * კლასი მონაცემთა ბაზას არ ეხება: იღებს სტრიქონებს და აბრუნებს რიცხვებს (ჩატვირთვა კონტროლერშია).
 */
class GmPickStats
{
    public const K = 5.0;
    public const PHI = 0.5;
    public const NORM_DAYS = 90;
    public const MIN_OTHERS = 3;
    public const MIN_CMP = 30;       // ამდენ შედარებაზე ნაკლებზე სიჩქარეს არ ვაჩვენებთ
    public const MIN_UNITS = 20;     // ამდენ ერთეულზე ნაკლებზე უწყვეტობას არ ვაჩვენებთ
    public const DAY_SHIFT = 18000;  // სამუშაო დღე 05:00-ზე იწყება (ღამის 4-მდე მუშაობენ)
    public const WEEK_DAYS = 5;      // კვირაში 5 სამუშაო დღე: ამდენ დღეზე ითვლება ნორმა
    public const MIN_DAY_LINES = 10; // ამაზე ნაკლები სტრიქონის დღე ნორმის გამოთვლაში არ შედის
    public const MIN_NORM_DAYS = 20; // ამდენ ადამიან-დღეზე ნაკლებზე ნორმას არ ვაჩვენებთ
    public const BREAK = 3600;       // სამუშაო დღე 9 საათია 1-საათიანი შესვენებით: დღეში ამდენი პაუზა დაკარგულ დროდ არ ითვლება
    public const ROAD_DAY = 28800;   // მიწოდებაზე გზაში გატარებული 8 საათი = ერთი დღის ნორმა
    public const ROAD_MAX = 43200;   // 12 საათზე გრძელი „გზაში“ ჩანაწერი დავიწყებულ ღილაკად ითვლება და არ შედის
    public const BANDS = ['1–2 ცალი', '3–5 ცალი', '6–10 ცალი', '11 და მეტი'];

    public static function day(int $ts): int
    {
        return (int) date('Ymd', $ts - self::DAY_SHIFT);
    }

    public static function band(int $q): int
    {
        return $q <= 2 ? 0 : ($q <= 5 ? 1 : ($q <= 10 ? 2 : 3));
    }

    private static function median(array $a): float
    {
        sort($a);
        $n = count($a);
        return $n % 2 ? (float) $a[intdiv($n, 2)] : ($a[$n / 2 - 1] + $a[$n / 2]) / 2;
    }

    /**
     * @param array $rows [id, order, product, qty, user, ts, stock] — ბოლო NORM_DAYS დღის შეგროვებული სტრიქონები
     * @return array კონტექსტი period() და detail()-სთვის
     */
    public static function prepare(array $rows): array
    {
        usort($rows, fn ($a, $b) => [$a[4], $a[5], $a[0]] <=> [$b[4], $b[5], $b[0]]);
        $n = count($rows);
        $day = []; $gap = []; $so = [];
        $S = []; $SI = []; $SB = [];
        for ($i = 0; $i < $n; $i++) {
            $r = $rows[$i];
            $day[$i] = self::day($r[5]);
            $gap[$i] = null; $so[$i] = 0;
            if ($i && $rows[$i - 1][4] === $r[4] && $day[$i - 1] === $day[$i]) {
                $gap[$i] = $r[5] - $rows[$i - 1][5];
                $so[$i] = $rows[$i - 1][1] === $r[1] ? 1 : 0;
            }
            if ($gap[$i] !== null && $gap[$i] > 1) {
                $S[$r[6] . ':' . $r[2] . ':' . $r[3]][] = [$gap[$i], $r[4]];
                $SI[$r[6] . ':' . $r[2]][] = $gap[$i];
                $SB[$r[6] . ':' . ($r[3] <= 0 ? 'z' : self::band($r[3]))][] = $gap[$i];
            }
        }
        $MI = []; foreach ($SI as $k => $a) { if (count($a) >= 3) { $MI[$k] = self::median($a); } }
        $MB = []; foreach ($SB as $k => $a) { $MB[$k] = self::median($a); }

        // ნორმა: სხვების დროების შუა მნიშვნელობა იმავე საწყობში, იმავე ნივთზე, იმავე რაოდენობით
        $norm = []; $exp = []; $memo = [];
        for ($i = 0; $i < $n; $i++) {
            $r = $rows[$i];
            $k = $r[6] . ':' . $r[2] . ':' . $r[3];
            $mk = $k . '|' . $r[4];
            if (!array_key_exists($mk, $memo)) {
                $o = [];
                foreach ($S[$k] ?? [] as $s) { if ($s[1] !== $r[4]) { $o[] = $s[0]; } }
                $memo[$mk] = count($o) >= self::MIN_OTHERS ? self::median($o) : null;
            }
            $norm[$i] = $memo[$mk];
            $exp[$i] = $norm[$i] ?? ($MI[$r[6] . ':' . $r[2]] ?? ($MB[$r[6] . ':' . ($r[3] <= 0 ? 'z' : self::band($r[3]))] ?? 45.0));
            if ($exp[$i] < 1) { $exp[$i] = 1.0; }
        }
        unset($memo, $S, $SI, $SB);

        // ერთეულები: თავი + სწრაფად მიყოლებული სტრიქონები იმავე შეკვეთაში
        $units = [];
        for ($i = 0; $i < $n;) {
            $r = $rows[$i];
            if ($gap[$i] === null) {
                $units[] = ['u' => $r[4], 'd' => $day[$i], 's' => $r[6], 't0' => null, 't1' => $r[5], 'G' => 0, 'E' => $exp[$i], 'so' => 0, 'm' => [$i], 'c' => 'f'];
                $i++;
                continue;
            }
            $m = [$i]; $G = $gap[$i]; $E = $exp[$i]; $j = $i + 1;
            while ($j < $n && $gap[$j] !== null && $rows[$j][4] === $r[4] && $day[$j] === $day[$i] && $rows[$j][1] === $r[1] && $gap[$j] < self::PHI * $exp[$j]) {
                $m[] = $j; $G += $gap[$j]; $E += $exp[$j]; $j++;
            }
            $cls = $G <= self::K * $E ? 'w' : ($so[$i] ? 'l' : 'b');
            $units[] = ['u' => $r[4], 'd' => $day[$i], 's' => $r[6], 't0' => $rows[$i - 1][5], 't1' => $rows[$j - 1][5], 'G' => $G, 'E' => $E, 'so' => $so[$i], 'm' => $m, 'c' => $cls];
            $i = $j;
        }

        // დაკალიბრება: მთელი გუნდი NORM_DAYS დღეში = 100% (საწყობების მიხედვით); თითო თანამშრომლის ჩვეულებრივი თანაფარდობა
        $T = []; $N = []; $uT = []; $uN = [];
        foreach ($units as $x) {
            if ($x['c'] !== 'w') { continue; }
            foreach ($x['m'] as $i) {
                if ($norm[$i] === null) { continue; }
                $t = $x['G'] * $exp[$i] / $x['E'];
                $T[$x['s']] = ($T[$x['s']] ?? 0) + $t; $N[$x['s']] = ($N[$x['s']] ?? 0) + $norm[$i];
                $uT[$x['u']] = ($uT[$x['u']] ?? 0) + $t; $uN[$x['u']] = ($uN[$x['u']] ?? 0) + $norm[$i];
            }
        }
        $cal = []; foreach ($T as $s => $t) { $cal[$s] = $N[$s] > 0 ? $t / $N[$s] : 1.0; }
        $ru = []; foreach ($uT as $u => $t) { $ru[$u] = $uN[$u] > 0 ? max(0.5, min(3.0, $t / $uN[$u])) : 1.0; }
        for ($i = 0; $i < $n; $i++) { if ($norm[$i] !== null) { $norm[$i] *= $cal[$rows[$i][6]] ?? 1.0; } }

        return ['rows' => $rows, 'units' => $units, 'norm' => $norm, 'exp' => $exp, 'ru' => $ru, 'cal' => $cal, 'n' => $n];
    }

    private static function blank(): array
    {
        return ['l' => 0, 'q' => 0, 'o' => [], 'd' => [], 'T' => 0.0, 'N' => 0.0, 'c' => 0, 'nc' => 0, 'w' => 0.0, 'x' => 0.0, 'b' => 0.0, 'tu' => 0, 'np' => 0, 'xd' => [], 'f' => null, 'e' => null];
    }

    /** ერთეულის ჩაწერა მთვლელში. აბრუნებს [სამუშაო ნაწილი წამებში] სეგმენტებისთვის. */
    private static function add(array &$A, array $x, array $ctx): float
    {
        $rows = $ctx['rows'];
        $A['l'] += count($x['m']);
        foreach ($x['m'] as $i) { $A['q'] += $rows[$i][3]; $A['o'][$rows[$i][1]] = 1; }
        $A['d'][$x['d']] = 1;
        $ru = $ctx['ru'][$x['u']] ?? 1.0;
        $w = 0.0;
        if ($x['c'] === 'f') {
            $w = $x['E'] * $ru; $A['w'] += $w; $A['nc']++;
        } elseif ($x['c'] === 'w') {
            $w = $x['G']; $A['w'] += $w; $A['tu']++;
            foreach ($x['m'] as $i) {
                if ($ctx['norm'][$i] === null) { $A['nc']++; continue; }
                $A['T'] += $x['G'] * $ctx['exp'][$i] / $x['E']; $A['N'] += $ctx['norm'][$i]; $A['c']++;
            }
        } else {
            $w = min($x['G'], $x['E'] * $ru); $A['w'] += $w; $A['nc'] += count($x['m']);
            if ($x['c'] === 'l') {
                // 2026-12-25 (Claude): პაუზის ის ნაწილი, როცა მიწოდებაზე გზაში იყო, დაკარგულ დროდ არ ითვლება
                $lost = $x['G'] - $w;
                if (!empty($ctx['road']['iv'][$x['u']])) { $lost = max(0.0, $lost - self::roadOverlap($ctx['road']['iv'][$x['u']], $x['t1'] - $x['G'], $x['t1'])); }
                $A['x'] += $lost; $A['np']++; $A['tu']++;
                $k = $x['u'] . ':' . $x['d']; $A['xd'][$k] = ($A['xd'][$k] ?? 0.0) + $lost;
            } else { $A['b'] += $x['G'] - $w; }
        }
        $start = $x['t0'] ?? ($x['t1'] - $w);
        if ($A['f'] === null || $start < $A['f']) { $A['f'] = (int) $start; }
        if ($A['e'] === null || $x['t1'] > $A['e']) { $A['e'] = $x['t1']; }
        return $w;
    }



    /**
     * 2026-12-25 (Claude): მიწოდება. $road: [[user, გასვლა ts, მიტანა ts, საწყობი, შეკვეთა], ...].
     * აბრუნებს ['iv' => [user => [[t0, t1, stock], ...] გაერთიანებული (ერთ გასვლაზე რამდენიმე შეკვეთა ერთი მონაკვეთია)], 'n' => [user => [day => [stock => მიწოდება]]]].
     */
    public static function roadPrep(array $road): array
    {
        // სტრიქონი: [user, გასვლა, დაბრუნება ან მიტანა, საწყობი, შეკვეთა, მიწოდებების რაოდენობა = 1, დაუსრულებელი (დაბრუნება არ დაუჭერია) = 0]
        $by = []; $n = []; $open = [];
        foreach ($road as $r) {
            [$u, $a, $b, $s] = [(int) $r[0], (int) $r[1], (int) $r[2], (int) $r[3]];
            if ($b <= $a || $b - $a > self::ROAD_MAX) { continue; }
            $by[$u][] = [$a, $b, $s];
            $d = self::day($a); $n[$u][$d][$s] = ($n[$u][$d][$s] ?? 0) + (int) ($r[5] ?? 1);
            if (!empty($r[6])) { $open[$u][$d][$s] = ($open[$u][$d][$s] ?? 0) + 1; }
        }
        $iv = [];
        foreach ($by as $u => $list) {
            usort($list, fn ($p, $q) => $p[0] <=> $q[0]);
            $o = [];
            foreach ($list as $x) {
                $k = count($o) - 1;
                if ($k >= 0 && $x[0] <= $o[$k][1]) { $o[$k][1] = max($o[$k][1], $x[1]); } else { $o[] = $x; }
            }
            $iv[$u] = $o;
        }
        return ['iv' => $iv, 'n' => $n, 'open' => $open];
    }

    /** ერთეულის სამუშაო წამები (იგივე წესი, რაც add()-ში) */
    private static function unitWork(array $x, array $ctx): float
    {
        $ru = $ctx['ru'][$x['u']] ?? 1.0;
        return $x['c'] === 'f' ? $x['E'] * $ru : ($x['c'] === 'w' ? (float) $x['G'] : min($x['G'], $x['E'] * $ru));
    }

    private static function roadOverlap(array $iv, float $a, float $b): float
    {
        $t = 0.0;
        foreach ($iv as $x) { $t += max(0.0, min($b, $x[1]) - max($a, $x[0])); }
        return $t;
    }

    /** Ymd დღეების სია d0..d1 */
    public static function dayList(int $d0, int $d1): array
    {
        $o = []; $t = mktime(12, 0, 0, (int) substr((string) $d0, 4, 2), (int) substr((string) $d0, 6, 2), (int) substr((string) $d0, 0, 4));
        for ($i = 0; $i < 400; $i++) { $d = (int) date('Ymd', $t + $i * 86400); if ($d > $d1) { break; } $o[] = $d; }
        return $o;
    }

    /**
     * 2026-12-25 (Claude): დღიური ნორმა = ჩვეულებრივი (შუა) ნამუშევარი ადამიან-დღე საწყობში, სტრიქონებით (მთელი ფანჯარა, დაუმთავრებელი დღის გარეშე).
     * null, თუ მონაცემი ცოტაა.
     */
    public static function dayNorm(array $ctx, ?int $stock, ?int $skipDay = null): ?float
    {
        $pd = []; $tot = 0;
        foreach ($ctx['units'] as $x) {
            if (($stock !== null && $x['s'] !== $stock) || $x['d'] === $skipDay) { continue; }
            $k = $x['u'] . ':' . $x['d']; $n = count($x['m']);
            $pd[$k] = ($pd[$k] ?? 0) + $n; $tot += $n;
        }
        $full = []; foreach ($pd as $n) { if ($n >= self::MIN_DAY_LINES) { $full[] = $n; } }
        return count($full) >= self::MIN_NORM_DAYS ? self::median($full) : null;
    }

    /** დღეებად: ['by' => [user => [day => [სტრიქონი, ცალი, გზაში წამი, მიწოდება, დაუსრულებელი გასვლა]]], 'team' => [day => საწყობის აქტივობა]] */
    public static function daily(array $ctx, int $d0, int $d1, ?int $stock): array
    {
        $by = []; $team = []; $ovl = [];
        $iv = $ctx['road']['iv'] ?? [];
        foreach ($ctx['units'] as $x) {
            if ($x['d'] < $d0 || $x['d'] > $d1 || ($stock !== null && $x['s'] !== $stock)) { continue; }
            $n = count($x['m']); $q = 0; foreach ($x['m'] as $i) { $q += $ctx['rows'][$i][3]; }
            $a = $by[$x['u']][$x['d']] ?? [0, 0, 0, 0, 0];
            $a[0] += $n; $a[1] += $q; $by[$x['u']][$x['d']] = $a;
            $team[$x['d']] = ($team[$x['d']] ?? 0) + $n;
            // გზაში ყოფნისას დაფიქსირებული აგროვება ორჯერ არ ითვლება: ამ დროს გზის დროს ვაკლებთ
            if (!empty($iv[$x['u']])) { $w = self::unitWork($x, $ctx); $o = self::roadOverlap($iv[$x['u']], $x['t1'] - $w, $x['t1']); if ($o > 0) { $ovl[$x['u']][$x['d']] = ($ovl[$x['u']][$x['d']] ?? 0) + $o; } }
        }
        foreach ($iv as $u => $list) {
            foreach ($list as $x) {
                $d = self::day($x[0]);
                if ($d < $d0 || $d > $d1 || ($stock !== null && $x[2] !== $stock)) { continue; }
                $a = $by[$u][$d] ?? [0, 0, 0, 0, 0];
                $a[2] += $x[1] - $x[0]; $by[$u][$d] = $a;
                $team[$d] = ($team[$d] ?? 0) + 1;
            }
        }
        foreach ($ovl as $u => $dd) { foreach ($dd as $d => $o) { if (isset($by[$u][$d]) && $by[$u][$d][2] > 0) { $by[$u][$d][2] = (int) max(0, round($by[$u][$d][2] - $o)); } } }
        foreach ([3 => 'n', 4 => 'open'] as $ix => $key) {
            foreach (($ctx['road'][$key] ?? []) as $u => $days) {
                foreach ($days as $d => $st) { if (isset($by[$u][$d])) { foreach ($st as $sid => $c) { if ($stock === null || $sid === $stock) { $by[$u][$d][$ix] += $c; } } } }
            }
        }
        return ['by' => $by, 'team' => $team];
    }

    /**
     * რამდენ დღეზე ითვლება ნორმა ამ დღეებში: კვირაში WEEK_DAYS დღე, მაგრამ არა იმაზე მეტი, რამდენ დღესაც საწყობში აგროვება იყო.
     * ნამუშევარი და გაცდენილი დღე ერთნაირად მოქმედებს: პროცენტი = ნამუშევარი / (ნორმა × ეს რიცხვი).
     */
    public static function expectDays(array $days, array $team): int
    {
        $w = 0; foreach ($days as $d) { if (($team[$d] ?? 0) > 0) { $w++; } }
        if ($w === 0) { return 0; }
        return max(1, min($w, (int) round(count($days) * self::WEEK_DAYS / 7)));
    }

    /** ნორმის პროცენტი: აგროვება ნორმასთან + გზაში დრო (ROAD_DAY = ერთი დღე), გაყოფილი სათვლელ დღეებზე */
    public static function pct(int $lines, ?float $norm, int $days, int $road = 0): ?int
    {
        return $norm !== null && $norm > 0 && $days > 0 ? (int) round(100 * ($lines / $norm + $road / self::ROAD_DAY) / $days) : null;
    }

    public static function emptyFigures(): array
    {
        return self::figures(self::blank());
    }

    /** მთვლელიდან საჩვენებელი რიცხვები */
    public static function figures(array $A, int $minCmp = self::MIN_CMP): array
    {
        // 2026-12-25 (Claude): თითო ადამიანის თითო დღეზე პაუზების პირველი BREAK წამი შესვენებაა და დაკარგულში არ შედის
        $brk = 0.0; foreach ($A['xd'] as $v) { $brk += min($v, self::BREAK); }
        $lost = max(0.0, $A['x'] - $brk);
        return [
            'lines' => $A['l'], 'qty' => $A['q'], 'orders' => count($A['o']), 'days' => count($A['d']),
            'speed' => $A['c'] >= $minCmp && $A['T'] > 0 ? (int) round(100 * $A['N'] / $A['T']) : null,
            'cont' => $A['tu'] >= self::MIN_UNITS && ($A['w'] + $lost) > 0 ? (int) round(100 * $A['w'] / ($A['w'] + $lost)) : null,
            'cmp' => $A['c'], 'nocmp' => $A['nc'], 'work' => (int) round($A['w']), 'lost' => (int) round($lost), 'break' => (int) round($brk), 'between' => (int) round($A['b']),
            'pauses' => $A['np'], 'first' => $A['f'], 'last' => $A['e'],
        ];
    }

    /**
     * პერიოდის შეჯამება თანამშრომლების მიხედვით.
     * @param int|null $stock null = ყველა საწყობი
     * @param bool $segments დღის ზოლის ნაწილები (მხოლოდ ერთი დღისთვის აქვს აზრი)
     */
    public static function period(array $ctx, int $dayFrom, int $dayTo, ?int $stock, bool $segments = false): array
    {
        $by = []; $team = self::blank(); $seg = []; $stocks = [];
        foreach ($ctx['units'] as $x) {
            if ($x['d'] < $dayFrom || $x['d'] > $dayTo) { continue; }
            $stocks[$x['s']] = ($stocks[$x['s']] ?? 0) + count($x['m']);
            if ($stock !== null && $x['s'] !== $stock) { continue; }
            $u = $x['u'];
            if (!isset($by[$u])) { $by[$u] = self::blank(); }
            $w = self::add($by[$u], $x, $ctx);
            self::add($team, $x, $ctx);
            if ($segments) {
                foreach (self::segs($x, $w) as $s) { $seg[$u][] = $s; }
            }
        }
        $out = [];
        foreach ($by as $u => $A) {
            $f = self::figures($A);
            $f['user'] = $u;
            $f['share'] = $team['l'] > 0 ? (int) round(100 * $A['l'] / $team['l']) : 0;
            if ($segments) { $f['segs'] = self::merge($seg[$u] ?? []); }
            $out[$u] = $f;
        }
        $tf = self::figures($team);
        $tf['people'] = count($by);
        arsort($stocks);
        return ['users' => $out, 'team' => $tf, 'stocks' => $stocks];
    }

    /** ერთი შეკვეთა: ვინ რამდენი შეაგროვა და რა სიჩქარით. [user => figures], სტრიქონების კლებით. */
    public static function order(array $ctx, int $order): array
    {
        $by = [];
        foreach ($ctx['units'] as $x) {
            if ($ctx['rows'][$x['m'][0]][1] !== $order) { continue; }
            if (!isset($by[$x['u']])) { $by[$x['u']] = self::blank(); }
            self::add($by[$x['u']], $x, $ctx);
        }
        $out = [];
        foreach ($by as $u => $A) { $out[$u] = self::figures($A, 20); }
        uasort($out, fn ($a, $b) => $b['lines'] <=> $a['lines']);
        return $out;
    }

    private static function segs(array $x, float $w): array
    {
        if ($x['t0'] === null) { return [[(int) ($x['t1'] - $w), $x['t1'], 'w']]; }
        if ($x['c'] === 'w') { return [[$x['t0'], $x['t1'], 'w']]; }
        $cut = (int) round($x['t1'] - $w);
        return [[$x['t0'], $cut, $x['c']], [$cut, $x['t1'], 'w']];
    }

    private static function merge(array $s): array
    {
        usort($s, fn ($a, $b) => $a[0] <=> $b[0]);
        $o = [];
        foreach ($s as $x) {
            if ($x[1] <= $x[0]) { continue; }
            $k = count($o) - 1;
            if ($k >= 0 && $o[$k][2] === $x[2] && $x[0] - $o[$k][1] <= 1) { $o[$k][1] = max($o[$k][1], $x[1]); } else { $o[] = $x; }
        }
        return $o;
    }

    /**
     * ერთი თანამშრომელი დაწვრილებით.
     * @param array $cat [product_id => ჯგუფის სახელი]
     */
    public static function detail(array $ctx, int $user, int $dayFrom, int $dayTo, ?int $stock, array $cat = []): array
    {
        $rows = $ctx['rows'];
        $tot = self::blank(); $days = []; $seg = []; $pauses = [];
        $G = []; $B = []; $slow = []; $teamL = 0;
        foreach ($ctx['units'] as $x) {
            if ($x['d'] < $dayFrom || $x['d'] > $dayTo || ($stock !== null && $x['s'] !== $stock)) { continue; }
            $teamL += count($x['m']);
            if ($x['u'] !== $user) { continue; }
            $w = self::add($tot, $x, $ctx);
            if (!isset($days[$x['d']])) { $days[$x['d']] = self::blank(); }
            self::add($days[$x['d']], $x, $ctx);
            foreach (self::segs($x, $w) as $s) { $seg[] = $s; }
            if ($x['c'] === 'l') { $pauses[] = [$x['t0'], (int) round($x['t1'] - $w), (int) round($x['G'] - $w)]; }
            if ($x['c'] !== 'w') { continue; }
            foreach ($x['m'] as $i) {
                if ($ctx['norm'][$i] === null) { continue; }
                $t = $x['G'] * $ctx['exp'][$i] / $x['E']; $nm = $ctx['norm'][$i];
                $g = $cat[$rows[$i][2]] ?? '';
                if ($g !== '') { $G[$g] = [($G[$g][0] ?? 0) + $t, ($G[$g][1] ?? 0) + $nm, ($G[$g][2] ?? 0) + 1]; }
                $b = $rows[$i][3] <= 0 ? -1 : self::band($rows[$i][3]);
                if ($b >= 0) { $B[$b] = [($B[$b][0] ?? 0) + $t, ($B[$b][1] ?? 0) + $nm, ($B[$b][2] ?? 0) + 1]; }
                if (count($x['m']) === 1 && $t >= 1.5 * $nm) { $slow[] = [$t - $nm, $rows[$i][2], $rows[$i][3], (int) round($t), (int) round($nm), $rows[$i][5]]; }
            }
        }
        $f = self::figures($tot);
        $f['user'] = $user;
        $f['share'] = $teamL > 0 ? (int) round(100 * $tot['l'] / $teamL) : 0;
        $f['segs'] = self::merge($seg);
        usort($pauses, fn ($a, $b) => $b[2] <=> $a[2]);
        $f['pause_list'] = $pauses;
        $mk = function (array $a) { return $a[2] >= 15 && $a[0] > 0 ? ['speed' => (int) round(100 * $a[1] / $a[0]), 'cmp' => $a[2]] : null; };
        $groups = [];
        uasort($G, fn ($a, $b) => $b[2] <=> $a[2]);
        foreach ($G as $name => $a) { $m = $mk($a); if ($m) { $groups[] = ['name' => $name] + $m; } if (count($groups) >= 5) { break; } }
        usort($groups, fn ($a, $b) => $b['speed'] <=> $a['speed']);
        $bands = [];
        ksort($B);
        foreach ($B as $b => $a) { $m = $mk($a); if ($m) { $bands[] = ['name' => self::BANDS[$b]] + $m; } }
        usort($slow, fn ($a, $b) => $b[0] <=> $a[0]);
        $f['groups'] = $groups; $f['bands'] = $bands;
        $f['slow'] = array_map(fn ($s) => ['product' => $s[1], 'qty' => $s[2], 'time' => $s[3], 'norm' => $s[4], 'ts' => $s[5]], array_slice($slow, 0, 3));
        ksort($days);
        $f['by_day'] = [];
        foreach ($days as $d => $A) { $f['by_day'][$d] = self::figures($A); }
        return $f;
    }

    /** სიჩქარე ბოლო დღეებში (ყოველთვის NORM_DAYS ფანჯრიდან, პერიოდისგან დამოუკიდებლად) */
    public static function trend(array $ctx, int $user, ?int $stock, int $points = 7): array
    {
        $d = [];
        foreach ($ctx['units'] as $x) {
            if ($x['u'] !== $user || $x['c'] !== 'w' || ($stock !== null && $x['s'] !== $stock)) { continue; }
            foreach ($x['m'] as $i) {
                if ($ctx['norm'][$i] === null) { continue; }
                $a = $d[$x['d']] ?? [0.0, 0.0, 0];
                $d[$x['d']] = [$a[0] + $x['G'] * $ctx['exp'][$i] / $x['E'], $a[1] + $ctx['norm'][$i], $a[2] + 1];
            }
        }
        ksort($d);
        $o = [];
        foreach ($d as $day => $a) { if ($a[2] >= 15 && $a[0] > 0) { $o[$day] = (int) round(100 * $a[1] / $a[0]); } }
        return array_slice($o, -$points, null, true);
    }

    /** ერთი წინადადება თანამშრომელზე: ტემპი და გაცდენა გუნდთან შედარებით */
    public static function tag(?int $speed, ?int $cont, ?int $teamCont): string
    {
        if ($speed === null) { return ''; }
        $s = $speed >= 108 ? 1 : ($speed <= 92 ? -1 : 0);
        $c = 0;
        if ($cont !== null && $teamCont !== null) { $c = $cont >= $teamCont + 6 ? 1 : ($cont <= $teamCont - 6 ? -1 : 0); }
        $map = [
            '1:1' => 'სწრაფია და ნაკლებს აცდენს', '1:0' => 'სწრაფია', '1:-1' => 'სწრაფია, მაგრამ ბევრს აცდენს',
            '0:1' => 'ჩვეულებრივი ტემპი, ნაკლებს აცდენს', '0:0' => 'ჩვეულებრივ ტემპზეა', '0:-1' => 'ჩვეულებრივი ტემპი, ბევრს აცდენს',
            '-1:1' => 'ნელია, მაგრამ ნაკლებს აცდენს', '-1:0' => 'ნელია', '-1:-1' => 'ნელია და ბევრს აცდენს',
        ];
        return $map[$s . ':' . $c];
    }

    public static function dur(int $sec): string
    {
        $m = (int) round($sec / 60);
        return $m >= 60 ? intdiv($m, 60) . ' სთ ' . str_pad((string) ($m % 60), 2, '0', STR_PAD_LEFT) . ' წთ' : $m . ' წთ';
    }

    public static function clock(int $sec): string
    {
        return intdiv($sec, 60) . ':' . str_pad((string) ($sec % 60), 2, '0', STR_PAD_LEFT);
    }
}
