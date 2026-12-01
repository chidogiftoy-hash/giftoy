<?php

namespace App\Cash;

use DateTimeImmutable;
use DateTimeZone;

/**
 * სალაროს სუფთა ფინანსური წესები — cash/domain.js-ის PHP ვერსია.
 * Laravel-ზე არ არის დამოკიდებული. ყველა თანხა მთელ თეთრებშია (100 = 1 ₾).
 * სმენა არის ასოციაციური მასივი იმავე ველებით, რასაც frontend იყენებს (camelCase).
 */
final class CashDomain
{
    /** ნომინალები თეთრებში: 200 ₾ ... 0.01 ₾ (14 ცალი, frontend-ის რიგით) */
    public const DENOMS = [20000, 10000, 5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];

    public const DEFAULT_FLOAT = [
        'minimum' => 25000, 'coins' => 3000, 'notes' => 21000,
        'counts' => ['10' => 20, '20' => 20, '50' => 20, '500' => 10, '1000' => 8, '2000' => 4],
    ];

    /** ტესტებისთვის: დროის ჩანაცვლება (მილიწამები). null = რეალური დრო */
    public static ?int $fixedNowMs = null;

    // ───────────────────────── დამხმარეები ─────────────────────────

    public static function fail(string $message, int $status = 400, array $extra = []): never
    {
        throw new CashException($message, $status, $extra);
    }

    public static function nowMs(): int
    {
        return self::$fixedNowMs ?? (int) floor(microtime(true) * 1000);
    }

    /** ISO 8601 UTC მილიწამებით, როგორც JS-ის toISOString() */
    public static function now(): string
    {
        return self::isoFromMs(self::nowMs());
    }

    public static function isoFromMs(int $ms): string
    {
        $sec = intdiv($ms, 1000);
        $milli = $ms - $sec * 1000;
        return gmdate('Y-m-d\TH:i:s', $sec) . '.' . str_pad((string) $milli, 3, '0', STR_PAD_LEFT) . 'Z';
    }

    /** Date.parse() ანალოგი; არასწორ თარიღზე null */
    public static function ms(?string $iso): ?int
    {
        if ($iso === null || $iso === '') {
            return null;
        }
        try {
            $d = new DateTimeImmutable($iso);
        } catch (\Throwable) {
            return null;
        }
        return (int) $d->format('U') * 1000 + (int) $d->format('v');
    }

    public static function iso(string $value): string
    {
        $ms = self::ms($value);
        if ($ms === null) {
            self::fail('თარიღი არასწორია');
        }
        return self::isoFromMs($ms);
    }

    /** თბილისის (UTC+4) კალენდარული თარიღი */
    public static function localDate(string $iso): string
    {
        return (new DateTimeImmutable($iso))->setTimezone(new DateTimeZone('Asia/Tbilisi'))->format('Y-m-d');
    }

    public static function uuid(): string
    {
        $b = random_bytes(16);
        $b[6] = chr((ord($b[6]) & 0x0f) | 0x40);
        $b[8] = chr((ord($b[8]) & 0x3f) | 0x80);
        return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($b), 4));
    }

    /** JavaScript-ის truthiness: მასივი ყოველთვის true, 0/''/null/false — false */
    public static function js(mixed $v): bool
    {
        if (is_array($v) || is_object($v)) {
            return true;
        }
        return $v !== null && $v !== false && $v !== 0 && $v !== 0.0 && $v !== '' && $v !== '0' && !(is_float($v) && is_nan($v));
    }

    public static function isSafeInt(mixed $v): bool
    {
        return is_int($v) && $v <= 9007199254740991 && $v >= -9007199254740991;
    }

    public static function text(mixed $v, int $min = 3, int $max = 4000): string
    {
        $s = trim((string) ($v ?? ''));
        $len = mb_strlen($s);
        if ($len < $min || $len > $max) {
            self::fail("განმარტება უნდა შეიცავდეს {$min}–{$max} სიმბოლოს");
        }
        return $s;
    }

    public static function memo(mixed $v): string
    {
        if (!is_string($v) || mb_strlen($v) > 4000) {
            self::fail('კომენტარი მაქსიმუმ 4000 სიმბოლოა');
        }
        return $v;
    }

    public static function monthValue(mixed $v): string
    {
        if (!preg_match('/^20\d{2}-(0[1-9]|1[0-2])$/', (string) $v)) {
            self::fail('აირჩიეთ სწორი თვე');
        }
        return (string) $v;
    }

    /** 14 მთელი, არაუარყოფითი რაოდენობა */
    public static function counts(mixed $v): array
    {
        if (!is_array($v) || !array_is_list($v) || count($v) !== count(self::DENOMS)) {
            self::fail('კუპიურების რაოდენობა არასწორია');
        }
        foreach ($v as $n) {
            if (!self::isSafeInt($n) || $n < 0 || $n > 100000) {
                self::fail('კუპიურების რაოდენობა არასწორია');
            }
        }
        return array_values($v);
    }

    public static function total(mixed $a): ?int
    {
        if (!is_array($a)) {
            return null;
        }
        $sum = 0;
        foreach ($a as $i => $n) {
            $sum += ((int) ($n ?: 0)) * (self::DENOMS[$i] ?? 0);
        }
        return $sum;
    }

    public static function money(?int $tetri): string
    {
        return sprintf('%.2f', ($tetri ?? 0) / 100);
    }

    public static function some(?array $a, callable $fn): bool
    {
        if ($a === null) {
            return false;
        }
        foreach ($a as $i => $v) {
            if ($fn($v, $i)) {
                return true;
            }
        }
        return false;
    }

    /**
     * ყველაზე დიდი თანხა, რისი აღებაც დათვლილი კუპიურებით/მონეტებით შეიძლება ისე, რომ ჩასარიცხს არ გადააჭარბოს
     * (50 თეთრამდე დამრგვალებით ქვემოთ). იგივე წესი, რაც თანამშრომლის გვერდზე რეკომენდაციისთვის — domain.js bestWithdrawal().
     */
    public static function bestWithdrawal(mixed $available, mixed $dueTetri): int
    {
        if (!is_int($dueTetri) && !is_float($dueTetri) || !is_finite((float) $dueTetri) || $dueTetri <= 0 || !is_array($available)) {
            return 0;
        }
        $D = self::DENOMS;
        $stock = [];
        foreach ($D as $i => $_) {
            $stock[$i] = max(0, (int) floor((float) (($available[$i] ?? 0) ?: 0)));
        }
        $have = 0;
        foreach ($stock as $i => $n) {
            $have += $n * $D[$i];
        }
        $limit = (int) (floor(min(floor($dueTetri / 50) * 50, $have) / 50) * 50);
        if ($limit <= 0) {
            return 0;
        }
        // 200-ლარიანი „შეკვრები“ ურთიერთშემცვლელია; თითო შეკვრა + ნაშთი რჩება ზუსტი ძებნისთვის
        $bundleValue = $D[0];
        $sizes = array_map(fn ($u) => intdiv($bundleValue, $u), $D);
        $bundles = [];
        $reserve = 0;
        foreach ($stock as $i => $n) {
            $bundles[$i] = max(0, intdiv($n, $sizes[$i]) - 1);
            $reserve += $n * $D[$i] - $bundles[$i] * $bundleValue;
        }
        $needed = max(0, (int) floor(($limit - $reserve) / $bundleValue));
        $bulk = 0;
        for ($i = 0; $i < count($stock) && $needed > 0; $i++) {
            $take = min($bundles[$i], $needed);
            $stock[$i] -= $take * $sizes[$i];
            $bulk += $take * $bundleValue;
            $needed -= $take;
        }
        $residual = $limit - $bulk;
        $reachable = array_fill(0, $residual + 1, false);
        $reachable[0] = true;
        for ($i = count($D) - 1; $i >= 0; $i--) {
            $unit = $D[$i];
            $left = array_fill(0, $residual + 1, -1);
            $row = array_fill(0, $residual + 1, false);
            for ($j = 0; $j <= $residual; $j++) {
                if ($reachable[$j]) {
                    $left[$j] = $stock[$i];
                } elseif ($j >= $unit && $left[$j - $unit] > 0) {
                    $left[$j] = $left[$j - $unit] - 1;
                }
                if ($left[$j] >= 0) {
                    $row[$j] = true;
                }
            }
            $reachable = $row;
        }
        $goal = $residual;
        while ($goal > 0 && !$reachable[$goal]) {
            $goal -= 50;
        }
        return $bulk + $goal;
    }

    public static function opsNet(array $s): int
    {
        $n = 0;
        foreach ($s['operations'] ?? [] as $o) {
            $n += ($o['kind'] ?? '') === 'addition' ? (int) $o['amount'] : -(int) $o['amount'];
        }
        return $n;
    }

    public static function hasPhoto(array $s, string $category): bool
    {
        foreach ($s['receipts']['photos'] ?? [] as $p) {
            if (($p['category'] ?? '') === $category && empty($p['deletedAt'])) {
                return true;
            }
        }
        return false;
    }

    // ───────────────────────── ფილტრები / თარიღები ─────────────────────────

    public static function dashboardRange(string $month, ?string $from, ?string $to): array
    {
        $valid = static function (string $v): bool {
            if (!preg_match('/^20\d{2}-\d{2}-\d{2}$/', $v)) {
                return false;
            }
            $d = DateTimeImmutable::createFromFormat('!Y-m-d', $v, new DateTimeZone('UTC'));
            return $d && $d->format('Y-m-d') === $v;
        };
        if ((bool) $from !== (bool) $to) {
            self::fail('მიუთითეთ ორივე თარიღი');
        }
        $start = $from ?: $month . '-01';
        $end = $to ?: (new DateTimeImmutable($month . '-01', new DateTimeZone('UTC')))->modify('last day of this month')->format('Y-m-d');
        if (!$valid($start) || !$valid($end) || $start > $end) {
            self::fail('თარიღების შუალედი არასწორია');
        }
        return ['from' => $start, 'to' => $end];
    }

    public static function selectionScope(array $query): array
    {
        $ids = static function (string $key) use ($query): array {
            $values = array_values(array_filter(explode(',', (string) ($query[$key] ?? '')), fn ($v) => $v !== ''));
            if (count($values) > 500 || self::some($values, fn ($v) => strlen($v) > 100)) {
                self::fail('მონიშნული ჩანაწერების სია არასწორია');
            }
            return array_values(array_unique($values));
        };
        return ['employees' => $ids('scopeEmployee'), 'branches' => $ids('scopeBranch')];
    }

    // ───────────────────────── ანალიზი ─────────────────────────

    public static function salesDifferenceIssue(?int $difference): bool
    {
        return $difference !== null && ($difference <= -100 || $difference > 900);
    }

    public static function handoverDelta(array $s): ?array
    {
        if (!is_array($s['opening'] ?? null) || !is_array($s['expected'] ?? null)) {
            return null;
        }
        return array_map(fn ($n, $i) => $n - ($s['expected'][$i] ?? 0), $s['opening'], array_keys($s['opening']));
    }

    /** v44: წინა თანამშრომლის დატოვებული და შემცვლელის დათვლილი ნაშთის შედარება ნომინალებით */
    public static function compareHandover(?array $previous, ?array $current): ?array
    {
        if (!$previous || !$current || ($current['previousHandoverId'] ?? null) !== ($previous['id'] ?? null) || ($current['branchId'] ?? null) !== ($previous['branchId'] ?? null)) {
            return null;
        }
        $left = $previous['recoveryRemaining'] ?? $previous['remaining'] ?? null;
        $found = $current['opening'] ?? null;
        foreach ([$left, $found] as $c) {
            if (!is_array($c) || count($c) !== count(self::DENOMS) || self::some($c, fn ($n) => !self::isSafeInt($n) || $n < 0)) {
                return null;
            }
        }
        $differences = [];
        foreach (self::DENOMS as $i => $value) {
            if ($left[$i] !== $found[$i]) {
                $differences[] = ['value' => $value, 'left' => $left[$i], 'found' => $found[$i]];
            }
        }
        return ['differences' => $differences, 'amount' => self::total($found) - self::total($left), 'from' => $previous['employeeName'] ?? null, 'to' => $current['employeeName'] ?? null,
            'closedAt' => $previous['closedAt'] ?? null, 'openedAt' => $current['openedAt'] ?? null];
    }

    private static function stage(string $id, string $title, string $number, bool $reached, bool $complete): array
    {
        return ['id' => $id, 'title' => $title, 'number' => $number, 'status' => $complete ? 'saved' : ($reached ? 'current' : 'waiting'), 'issues' => [], 'notes' => []];
    }

    public static function inspectStages(array $s): array
    {
        $ended = self::js($s['closedAt'] ?? null);
        $countedArr = $ended ? ($s['closing'] ?? null) : ($s['counted'] ?? $s['closing'] ?? null);
        $withdrawnArr = $ended ? ($s['withdrawn'] ?? null) : ($s['withdrawnSelection'] ?? $s['withdrawn'] ?? null);
        $opening = self::total($s['opening'] ?? null);
        $counted = self::total($countedArr);
        $withdrawn = self::total($withdrawnArr);
        $cash = $s['receipts']['amounts']['cash'] ?? null;
        $net = self::opsNet($s);
        $expected = $opening !== null && self::isSafeInt($cash) ? $opening + $cash + $net : null;
        $difference = $counted !== null && $expected !== null ? $counted - $expected : null;
        $receiptSaved = self::js($s['receipts']['completedAt'] ?? null);
        $photo = fn (string $k) => self::hasPhoto($s, $k);

        $arrival = self::stage('arrival', 'სალაროს ჩაბარება', 'ჩაბარება', true, $opening !== null);
        if ($opening === null) {
            $arrival['issues'][] = 'ჩაბარებული თანხა არ არის შენახული.';
        }
        $delta = self::handoverDelta($s);
        if (self::some($delta, fn ($n) => $n !== 0)) {
            $arrival['issues'][] = 'ჩაბარების დათვლა წინა თანამშრომლის დატოვებულ თანხას / ნომინალებს არ ემთხვევა. სხვაობა: ' . self::money(self::total($delta) ?? 0) . ' ₾.';
        }
        if (($s['expected'] ?? null) === null) {
            $arrival['notes'][] = 'პირველი სმენა — წინა თანამშრომლის ნაშთთან შედარება არ კეთდება.';
        }

        $count = self::stage('count', 'სალაროს დათვლა', '1', $counted !== null || $ended, $counted !== null);
        if (($ended || $receiptSaved || self::js($s['withdrawnSelection'] ?? null) || self::js($s['depositCompletedAt'] ?? null)) && $counted === null) {
            $count['issues'][] = 'დასრულებულ სმენაში საბოლოო დათვლა არ არის შენახული.';
        }

        $receipts = self::stage('receipts', 'ჩეკების დაფიქსირება', '2', $counted !== null || $receiptSaved || $ended, $receiptSaved);
        foreach (['cash' => 'ნაღდი', 'tbc' => 'TBC', 'bog' => 'საქართველოს ბანკი'] as $key => $label) {
            $amount = $s['receipts']['amounts'][$key] ?? null;
            if ($key !== 'cash' && $amount === null) {
                continue;   // v44: TBC / საქართველოს ბანკი არასავალდებულოა
            }
            if (!self::isSafeInt($amount) || $amount < 0) {
                if ($receipts['status'] === 'current') {
                    $receipts['notes'][] = $label . ': თანხა ჯერ არ არის შენახული.';
                }
            } elseif ($amount > 0 && !$photo($key)) {
                // ჩეკის ფოტო სავალდებულოა: ეტაპის დასრულების შემდეგ უფოტო თანხა შეცდომაა (ეტაპი წითლდება).
                if ($ended || $receiptSaved) {
                    $receipts['issues'][] = $label . ': ჩეკის ფოტო არ არის ატვირთული (' . self::money($amount) . ' ₾).';
                } else {
                    $receipts['notes'][] = $label . ': ჩეკის ფოტო ჯერ არ არის ატვირთული.';
                }
            }
        }
        if (($ended || $receiptSaved) && self::salesDifferenceIssue($difference)) {
            $count['issues'][] = 'ნავაჭრთან სხვაობა: ' . self::money($difference ?? 0) . ' ₾. დაზუსტება საჭიროა 1.00 ₾ ან მეტი დანაკლისის ან 9.00 ₾-ზე მეტი ზედმეტობის შემთხვევაში.';
        }
        if ($counted !== null && $expected === null) {
            $count['notes'][] = 'შედარება ჩეკების თანხის შენახვის შემდეგ იქნება შესაძლებელი.';
        }

        $withdrawal = self::stage('withdraw', 'თანხის აღება', '3', $receiptSaved || $withdrawn !== null || $ended, $withdrawn !== null);
        if (($ended || self::js($s['depositCompletedAt'] ?? null)) && $withdrawn === null) {
            $withdrawal['issues'][] = 'გასატანი თანხა არ არის შენახული.';
        }
        if ($withdrawn !== null && $counted !== null) {
            if ($withdrawn > $counted || self::some($withdrawnArr, fn ($n, $i) => $n > ($countedArr[$i] ?? 0))) {
                $withdrawal['issues'][] = 'გასატანი კუპიურები დათვლილზე მეტია.';
            }
        }
        if ($ended && $counted !== null && $withdrawn !== null && self::total($s['remaining'] ?? null) !== $counted - $withdrawn) {
            $withdrawal['issues'][] = 'დარჩენილი თანხა არ ემთხვევა დათვლილს მინუს გატანილი თანხა.';
        }
        $recommended = self::isSafeInt($cash) ? max(0, $cash + $net) : null;
        // რეკომენდებულზე მეტის აღება შეცდომაა (გვერდი წითლდება); 50 თეთრამდე სხვაობა დამრგვალებაა, ნაკლების აღება — მხოლოდ შენიშვნა.
        if ($withdrawn !== null && $recommended !== null && $withdrawn - $recommended >= 50) {
            $withdrawal['issues'][] = 'თანამშრომელმა ჩასარიცხად მეტი აიღო: რეკომენდებულია ' . self::money($recommended) . ' ₾, აღებულია ' . self::money($withdrawn) . ' ₾ (სხვაობა ' . self::money($withdrawn - $recommended) . ' ₾).';
        } elseif ($withdrawn !== null && $recommended !== null && $withdrawn !== $recommended) {
            $withdrawal['notes'][] = 'რეკომენდებულია ' . self::money($recommended) . ' ₾; არჩეულია ' . self::money($withdrawn) . ' ₾. სხვაობა შეიძლება კუპიურების შერჩევას ან დამრგვალებას უკავშირდებოდეს.';
        }

        $deposit = self::stage('deposit', 'ჩარიცხვა', '4', $withdrawn !== null || $ended, self::js($s['depositCompletedAt'] ?? null) || ($ended && $withdrawn === 0));
        if ($withdrawn === 0) {
            $deposit['notes'][] = 'გატანილი თანხა ნულია — ჩარიცხვა საჭირო არ არის.';
        } elseif ($withdrawn !== null && $withdrawn > 0 && !$photo('deposit')) {
            // ქვითრის ფოტო სავალდებულოა: ჩარიცხვის დასრულების შემდეგ უფოტო ჩარიცხვა შეცდომაა (ეტაპი წითლდება).
            if (self::js($s['depositCompletedAt'] ?? null)) {
                $deposit['issues'][] = 'ჩარიცხვის ქვითრის ფოტო არ არის ატვირთული (' . self::money($withdrawn) . ' ₾).';
            } else {
                $deposit['notes'][] = 'ჩარიცხვის ქვითრის ფოტო ჯერ არ არის ატვირთული.';
            }
        }
        if ($ended && $withdrawn > 0) {
            $deposit['status'] = self::js($s['depositCompletedAt'] ?? null) ? 'saved' : 'current';
            $deposit['notes'][] = self::js($s['depositCompletedAt'] ?? null) ? 'თანამშრომელმა სმენის დასრულება დაადასტურა.' : 'საქმე მიმდინარეა — თანამშრომელს დასრულება ჯერ არ დაუდასტურებია.';
        }
        if ($ended && $withdrawn > 0 && !empty($s['bankConfirmation'])) {
            $deposit['notes'][] = 'ბანკში მიღება დადასტურებულია ' . ($s['bankConfirmation']['actorName'] ?? 'ადმინისტრატორის') . ' მიერ.';
        }
        if (($ended || self::js($s['depositCompletedAt'] ?? null)) && $withdrawn === null) {
            $deposit['issues'][] = 'ქვითრის ეტაპი ვერ მოწმდება: გატანილი თანხა არ არის შენახული. გადაამოწმეთ თანხის აღების გვერდი.';
        }
        if ($ended && $withdrawn > 0 && empty($s['bankConfirmation'])) {
            $deposit['notes'][] = 'ადმინის მოქმედება: ბანკში მიღების დასტური ჯერ არ არის. ეს თანამშრომლის გვერდის შეცდომას თავისთავად არ ნიშნავს.';
        }

        if ($ended || $withdrawn !== null || self::js($s['depositCompletedAt'] ?? null)) {
            $receipts['status'] = 'saved';
        }
        $stages = [$arrival, $count, $receipts, $withdrawal, $deposit];
        foreach ($stages as &$item) {
            if ($item['issues']) {
                $item['status'] = 'issue';
            }
        }
        unset($item);
        return $stages;
    }

    public static function stagesHaveIssues(array $s): bool
    {
        foreach (self::inspectStages($s) as $p) {
            if ($p['issues']) {
                return true;
            }
        }
        return false;
    }

    /** განხილვის ძალადობა მიბმულია წარდგენილ მონაცემებზე და არა შემდგომ ბანკის/გადაბარების ველებზე */
    public static function reviewSignature(array $s): string
    {
        $keys = ['employeeId', 'branchId', 'openedAt', 'closedAt', 'shift', 'opening', 'expected', 'counted', 'closing', 'withdrawn', 'withdrawnSelection', 'remaining', 'recoveryRemaining', 'receipts', 'depositCompletedAt', 'operations', 'comments', 'exceptionClosed'];
        return json_encode(array_map(fn ($k) => $s[$k] ?? null, $keys), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    public static function preserveReview(array &$s): void
    {
        $s['reviewBasis'] = ['version' => $s['version'], 'signature' => self::reviewSignature($s)];
    }

    public static function sameReview(array $s, mixed $version, ?string $signature): bool
    {
        if ($signature) {
            return $signature === self::reviewSignature($s);
        }
        return $version === $s['version'] || ($version === ($s['reviewBasis']['version'] ?? null) && ($s['reviewBasis']['signature'] ?? null) === self::reviewSignature($s));
    }

    public static function analyze(array $s, ?array $c = null, int $editCount = 0): array
    {
        $closed = self::js($s['closedAt'] ?? null);
        $receiptDone = self::js($s['receipts']['completedAt'] ?? null);
        $opening = self::total($s['opening'] ?? null);
        $closing = self::total($closed ? ($s['closing'] ?? null) : ($receiptDone ? ($s['counted'] ?? $s['closing'] ?? null) : null));
        $handover = self::total(self::handoverDelta($s));
        $cash = $s['receipts']['amounts']['cash'] ?? null;
        $operations = self::opsNet($s);
        $expectedClosing = self::isSafeInt($cash) && $opening !== null ? $opening + $cash + $operations : null;
        $cashDelta = $closing !== null && $expectedClosing !== null ? $closing - $expectedClosing : null;
        $reasons = [];
        $add = function (string $code, string $label, string $severity) use (&$reasons) {
            $reasons[] = ['code' => $code, 'label' => $label, 'severity' => $severity];
        };
        $delta = self::handoverDelta($s);
        if (self::some($delta, fn ($n) => $n !== 0)) {
            $add('handover', 'ჩაბარების სხვაობა: ' . self::money($handover) . ' ₾' . ($handover === 0 ? ' · ნომინალები განსხვავდება' : ''), 'high');
        }
        if (($closed || $receiptDone) && self::salesDifferenceIssue($cashDelta)) {
            $add('cash', 'სმენის ნაღდი ფულის სხვაობა: ' . self::money($cashDelta ?? 0) . ' ₾', 'high');
        }
        if ($closed) {
            if (!$receiptDone) {
                $add('receipts', 'ჩეკების თანხები დაუდასტურებელია', 'medium');
            }
            if (self::total($s['withdrawn'] ?? null) > 0 && empty($s['bankConfirmation'])) {
                $add('bank', 'ბანკში მიღება დამოუკიდებლად არ დადასტურებულა', 'medium');
            }
            if (empty($s['outgoingVerified'])) {
                $add('handover-pending', 'შემდეგი თანამშრომლის ჩაბარება მოსალოდნელია', 'low');
            }
        }
        if (!$closed && self::nowMs() - (self::ms($s['openedAt'] ?? null) ?? self::nowMs()) > 14 * 3600000) {
            $add('late', 'სმენა 14 საათზე მეტია ღიაა', 'high');
        }
        if ($editCount >= 6) {
            $add('edits', "თანხა/დათვლა {$editCount}-ჯერ შესწორდა", 'medium');
        }
        if (!empty($s['exceptionClosed'])) {
            $add('exception', 'სმენა გამონაკლისის წესით დასრულდა; საბოლოო დათვლა არ არის', 'high');
        }
        $cState = $c['state'] ?? null;
        if (!empty($c['dueAt']) && !in_array($cState, ['resolved', 'corrected', 'verified', 'clarified'], true) && self::ms($c['dueAt']) < self::nowMs()) {
            $add('overdue', 'განხილვის ვადა გასულია', 'high');
        }
        $resolved = $cState === 'resolved' && self::sameReview($s, $c['reviewedShiftVersion'] ?? null, $c['reviewedSignature'] ?? null);
        $stages = self::inspectStages($s);
        $rawHasIssue = self::some($stages, fn ($p) => count($p['issues']) > 0) || $cState === 'investigating';
        $clarified = $closed && (($cState === 'clarified' && self::sameReview($s, $c['reviewedShiftVersion'] ?? null, $c['reviewedSignature'] ?? null)) || ($cState === 'corrected' && !$rawHasIssue));
        $hasIssue = !$clarified && $rawHasIssue;
        $status = !$closed ? 'active' : ($cState === 'investigating' ? 'investigating' : ($hasIssue ? ($resolved ? 'resolved' : (self::some($reasons, fn ($r) => in_array($r['code'], ['cash', 'handover'], true)) ? 'difference' : 'missing')) : 'matched'));
        $severity = self::some($reasons, fn ($r) => $r['severity'] === 'high') ? 'high' : (self::some($reasons, fn ($r) => $r['severity'] === 'medium') ? 'medium' : 'low');
        return [
            'hasIssue' => $hasIssue,
            'rawHasIssue' => $rawHasIssue,
            'clarified' => $clarified,
            'reviewStatus' => !$closed ? 'active' : ($clarified ? 'clarified' : ($hasIssue ? 'issue' : 'accurate')),
            'verified' => $closed && !$hasIssue && !empty($s['adminReview']) && self::sameReview($s, $s['adminReview']['shiftVersion'] ?? null, $s['adminReview']['signature'] ?? null),
            'stages' => $stages,
            'opening' => $opening,
            'closing' => $closing,
            'handoverDelta' => $handover,
            'cash' => $cash,
            'operations' => $operations,
            'expectedClosing' => $expectedClosing,
            'cashDelta' => $cashDelta,
            'withdrawn' => self::total($s['withdrawn'] ?? null),
            'remaining' => self::total($s['remaining'] ?? null),
            'status' => $status,
            'reasons' => $reasons,
            'severity' => $severity,
            'adjustment' => $c['adjustment'] ?? 0,
            'case' => $c,
        ];
    }

    /** ორი დასტურით ველების შესწორება — აბრუნებს ახალ სმენას, ძველს არ ცვლის */
    /** ერთი სტატუსი სიისთვის, ისტორიისთვის და ექსპორტისთვის: active | clarified | issue | accurate */
    public static function shiftStatus(array $s, ?array $c = null): string
    {
        if (!self::js($s['closedAt'] ?? null) || (self::total($s['withdrawn'] ?? null) > 0 && !self::js($s['depositCompletedAt'] ?? null))) {
            return 'active';
        }
        $a = self::analyze($s, $c);
        return $a['clarified'] ? 'clarified' : ($a['hasIssue'] ? 'issue' : 'accurate');
    }

    /** მენეჯერის პირდაპირი ცვლილება მიმდინარე (ჯერ დაუხურავ) სმენაზე */
    public static function editedOpenShift(array $s, mixed $patch): array
    {
        if (!is_array($patch) || array_is_list($patch) || !$patch) {
            self::fail('აირჩიეთ შესაცვლელი ველი');
        }
        $next = $s;
        foreach ($patch as $key => $value) {
            if (in_array($key, ['opening', 'closing', 'withdrawn'], true)) {
                if (!is_array($value) || !array_is_list($value) || count($value) !== 14 || self::some($value, fn ($n) => !self::isSafeInt($n) || $n < 0 || $n > 100000)) {
                    self::fail('კუპიურების რაოდენობა არასწორია');
                }
                if ($key === 'opening') {
                    $next['opening'] = $value;
                } elseif ($key === 'closing') {
                    $next['counted'] = $value;
                } else {
                    $next['withdrawnSelection'] = $value;
                }
            } elseif (in_array($key, ['cash', 'tbc', 'bog'], true)) {
                if (!self::isSafeInt($value) || $value < 0 || $value > 100000000) {
                    self::fail('ჩეკის თანხა არასწორია');
                }
                $next['receipts'] = $next['receipts'] ?? [];
                $next['receipts']['amounts'] = $next['receipts']['amounts'] ?? [];
                $next['receipts']['amounts'][$key] = $value;
            } else {
                self::fail('ამ ველის შეცვლა მიმდინარე სმენაზე არ არის დაშვებული');
            }
        }
        if (!empty($next['counted']) && !empty($next['withdrawnSelection']) && self::some($next['withdrawnSelection'], fn ($n, $i) => $n > ($next['counted'][$i] ?? 0))) {
            self::fail('გატანილი კუპიურები დათვლილზე მეტია');
        }
        $next['delta'] = self::handoverDelta($next);
        $next['adminReview'] = null;
        $cmp = $next;
        if (array_key_exists('adminReview', $s)) {
            $cmp['adminReview'] = $s['adminReview'];
        } else {
            unset($cmp['adminReview']);
        }
        if (json_encode($cmp) === json_encode($s)) {
            self::fail('მნიშვნელობა არ შეცვლილა');
        }
        return $next;
    }

    public static function correctedShift(array $s, mixed $patch, array $opt = []): array
    {
        if (!self::js($s['closedAt'] ?? null)) {
            self::fail('ველების შესწორება შესაძლებელია სმენის დასრულების შემდეგ');
        }
        if (!is_array($patch) || array_is_list($patch) || !$patch) {
            self::fail('აირჩიეთ შესაცვლელი ველი');
        }
        $next = $s;
        foreach ($patch as $key => $value) {
            if (in_array($key, ['opening', 'closing', 'withdrawn'], true)) {
                $next[$key] = self::counts($value);
            } elseif (in_array($key, ['cash', 'tbc', 'bog'], true)) {
                if (!self::isSafeInt($value) || $value < 0 || $value > 100000000) {
                    self::fail('ჩეკის თანხა არასწორია');
                }
                $next['receipts']['amounts'][$key] = $value;
            } elseif (in_array($key, ['openedAt', 'closedAt'], true)) {
                if (!is_string($value) || !preg_match('/^20\d{2}-/', $value) || self::ms($value) === null) {
                    self::fail('თარიღი არასწორია');
                }
                $next[$key] = self::iso($value);
            } elseif ($key === 'shift') {
                if (!in_array((string) $value, ['morning', 'evening'], true)) {
                    self::fail('სმენა არასწორია');
                }
                $next['shift'] = $value;
            } elseif (in_array($key, ['arrivalComment', 'receiptComment', 'depositComment'], true)) {
                if (!is_string($value) || mb_strlen($value) > 4000) {
                    self::fail('კომენტარი არასწორია');
                }
                if ($key === 'arrivalComment') {
                    $next['comments']['arrival'] = $value;
                } else {
                    $next['receipts'][$key === 'receiptComment' ? 'comment' : 'depositComment'] = $value;
                }
            } else {
                self::fail('ამ ველის შეცვლა არ არის დაშვებული');
            }
        }
        if (self::ms($next['openedAt']) > self::ms($next['closedAt']) || self::ms($next['closedAt']) > self::nowMs() + 60000) {
            self::fail('სმენის თარიღების თანმიმდევრობა არასწორია');
        }
        if ((isset($patch['closing']) || isset($patch['withdrawn'])) && !empty($next['withdrawn']) && !empty($next['closing']) && self::some($next['withdrawn'], fn ($n, $i) => $n > $next['closing'][$i])) {
            self::fail('გატანილი კუპიურები დათვლილზე მეტია');
        }
        $next['delta'] = self::handoverDelta($next);
        if (!empty($next['closing']) && !empty($next['withdrawn'])) {
            $next['remaining'] = array_map(fn ($n, $i) => max(0, $n - $next['withdrawn'][$i]), $next['closing'], array_keys($next['closing']));
        }
        if (isset($patch['closing'])) {
            $next['counted'] = $next['closing'];
        }
        if (isset($patch['withdrawn'])) {
            $next['withdrawnSelection'] = $next['withdrawn'];
        }
        // v44: გატანილი თანხის შეცვლისას წინა ჩარიცხვა ისტორიაში გადადის და ჩარიცხვა თავიდან იწყება
        if (isset($patch['withdrawn']) && self::total($s['withdrawn'] ?? null) !== self::total($next['withdrawn']) && empty($opt['keepDeposit'])) {
            $depositPhotos = array_values(array_filter($s['receipts']['photos'] ?? [], fn ($p) => ($p['category'] ?? '') === 'deposit' && empty($p['deletedAt'])));
            if (self::js($s['depositCompletedAt'] ?? null) || !empty($s['bankConfirmation']) || $depositPhotos || self::js($s['receipts']['depositComment'] ?? null)) {
                $next['depositHistory'] ??= [];
                $next['depositHistory'][] = ['amount' => self::total($s['withdrawn'] ?? null), 'completedAt' => ($s['depositCompletedAt'] ?? null) ?: null,
                    'bankConfirmation' => ($s['bankConfirmation'] ?? null) ?: null, 'photos' => $depositPhotos,
                    'comment' => ($s['receipts']['depositComment'] ?? '') ?: '', 'version' => $s['version']];
            }
            $next['depositCompletedAt'] = null;
            $next['bankConfirmation'] = null;
            if (isset($next['receipts'])) {
                $next['receipts']['depositComment'] = $patch['depositComment'] ?? '';
                $next['receipts']['photos'] = array_values(array_filter($next['receipts']['photos'] ?? [], fn ($p) => ($p['category'] ?? '') !== 'deposit' || !empty($p['deletedAt'])));
                if (isset($next['receipts']['noPhoto'])) {
                    unset($next['receipts']['noPhoto']['deposit']);
                }
            }
        }
        $next['adminReview'] = null;
        $cmp = $next;
        if (array_key_exists('adminReview', $s)) {
            $cmp['adminReview'] = $s['adminReview'];
        } else {
            unset($cmp['adminReview']);
        }
        if (json_encode($cmp) === json_encode($s)) {
            self::fail('მნიშვნელობა არ შეცვლილა');
        }
        return $next;
    }

    // ───────────────────────── თანამშრომლის ხედი ─────────────────────────

    /** თანამშრომელი იღებს მხოლოდ მიმდინარე შეყვანის მონაცემებს — შედარება/ისტორია არა */
    public static function employeeView(?array $s): ?array
    {
        if (!$s) {
            return $s;
        }
        $out = ['id' => $s['id'], 'employeeId' => $s['employeeId'], 'employeeName' => $s['employeeName'], 'branchId' => $s['branchId'], 'openedAt' => $s['openedAt'], 'closedAt' => $s['closedAt'] ?? null, 'shift' => $s['shift'], 'version' => $s['version']];
        if (self::js($s['closedAt'] ?? null)) {
            return $out;
        }
        foreach (['incomingFloatNotice', 'flowPhase', 'counted', 'withdrawnSelection', 'depositRequired', 'depositCompletedAt', 'receiptsRequired', 'depositDue'] as $k) {
            if (array_key_exists($k, $s)) {
                $out[$k] = $s[$k];
            }
        }
        if (!empty($s['receipts'])) {
            $r = $s['receipts'];
            $noPhoto = [];
            foreach ($r['noPhoto'] ?? [] as $k => $v) {
                $noPhoto[$k] = ['active' => !empty($v['active'])];
            }
            $photos = [];
            foreach ($r['photos'] ?? [] as $p) {
                if (empty($p['deletedAt'])) {
                    $photos[] = ['id' => $p['id'], 'category' => $p['category'], 'at' => $p['at']];
                }
            }
            $out['receipts'] = ['amounts' => $r['amounts'], 'comment' => $r['comment'] ?? '', 'depositComment' => $r['depositComment'] ?? '', 'completedAt' => $r['completedAt'] ?? null, 'noPhoto' => (object) $noPhoto, 'photos' => $photos];
        }
        $out['operations'] = array_map(fn ($o) => ['id' => $o['id'], 'kind' => $o['kind'], 'amount' => $o['amount']], $s['operations'] ?? []);
        return $out;
    }

    /** $all — ობიექტის სმენები, უახლესი პირველი */
    public static function employeeSessions(array $all, string $employeeId): array
    {
        $active = null;
        $closed = null;
        foreach ($all as $s) {
            if ($s['employeeId'] !== $employeeId) {
                continue;
            }
            if (!$active && !self::js($s['closedAt'] ?? null)) {
                $active = $s;
            }
            if (!$closed && self::js($s['closedAt'] ?? null)) {
                $closed = $s;
            }
        }
        return array_values(array_map([self::class, 'employeeView'], array_filter([$active, $closed])));
    }

    /** დადასტურებული ეტაპი თანამშრომლისთვის აღარ იცვლება; ზუსტი გამეორება უვნებელია (true = replay) */
    public static function employeeStageGuard(array $s, array $b): bool
    {
        $r = $s['receipts'] ?? [];
        $locked = fn () => self::fail('მონაცემები უკვე გაგზავნილია და აღარ იცვლება. მიმართეთ ადმინისტრატორს.', 409);
        $action = $b['action'] ?? null;
        if ($action === 'count' && !empty($s['counted'])) {
            if ($s['counted'] === ($b['counts'] ?? null)) {
                return true;
            }
            $locked();
        }
        if ($action === 'withdrawal' && !empty($s['withdrawnSelection'])) {
            if ($s['withdrawnSelection'] === ($b['withdrawn'] ?? null)) {
                return true;
            }
            $locked();
        }
        if (($action === 'continue' && self::js($r['completedAt'] ?? null)) || ($action === 'deposit-complete' && self::js($s['depositCompletedAt'] ?? null))) {
            return true;
        }
        $category = $b['category'] ?? null;
        if ($action === 'delete') {
            $category = null;
            foreach ($r['photos'] ?? [] as $p) {
                if ($p['id'] === ($b['fileId'] ?? null)) {
                    $category = $p['category'];
                    break;
                }
            }
        }
        if (in_array($action, ['amount', 'comment', 'photo', 'delete', 'no-photo', 'deposit-comment'], true)) {
            $deposit = $action === 'deposit-comment' || (in_array($action, ['photo', 'delete', 'no-photo'], true) && $category === 'deposit');
            if ($deposit) {
                if (empty($s['withdrawnSelection'])) {
                    self::fail('ჯერ შეარჩიეთ გასატანი კუპიურები');
                }
                if (self::js($s['depositCompletedAt'] ?? null)) {
                    $locked();
                }
            } else {
                if (empty($s['counted'])) {
                    self::fail('ჯერ შეინახეთ სალაროს დათვლა');
                }
                if (self::js($r['completedAt'] ?? null)) {
                    $locked();
                }
            }
        }
        return false;
    }

    // ───────────────────────── ხურდა ─────────────────────────

    public static function floatPolicy(?array $value = null): array
    {
        $value ??= self::DEFAULT_FLOAT;
        $p = ['minimum' => $value['minimum'] ?? null, 'coins' => $value['coins'] ?? null, 'notes' => $value['notes'] ?? null, 'counts' => (array) ($value['counts'] ?? [])];
        foreach (['minimum', 'coins', 'notes'] as $key) {
            if (!self::isSafeInt($p[$key]) || $p[$key] < 0 || $p[$key] > 100000000) {
                self::fail('ხურდის ლიმიტი არასწორია');
            }
        }
        if ($p['minimum'] <= 0 || $p['coins'] + $p['notes'] > $p['minimum']) {
            self::fail('მონეტებისა და წვრილი კუპიურების მინიმუმების ჯამი საერთო ლიმიტს არ უნდა აჭარბებდეს');
        }
        $allowed = ['10', '20', '50', '500', '1000', '2000'];
        foreach (array_keys($p['counts']) as $d) {
            if (!in_array((string) $d, $allowed, true)) {
                self::fail('უცნობი ნომინალი');
            }
        }
        $counts = [];
        foreach ($allowed as $d) {
            $n = $p['counts'][$d] ?? null;
            if (!self::isSafeInt($n) || $n < 0 || $n > 10000) {
                self::fail('ნომინალის მინიმუმი არასწორია');
            }
            $counts[$d] = $n;
        }
        $p['counts'] = $counts;
        $sum = fn (array $ds) => array_sum(array_map(fn ($d) => (int) $d * $counts[$d], $ds));
        if ($sum(['10', '20', '50']) > $p['coins'] || $sum(['500', '1000', '2000']) > $p['notes']) {
            self::fail('ნომინალების რაოდენობები შესაბამის თანხობრივ ლიმიტს აჭარბებს');
        }
        return $p;
    }

    public static function assessFloat(array $counts, ?array $policy = null): array
    {
        $p = self::floatPolicy($policy);
        if (count($counts) !== count(self::DENOMS) || self::some($counts, fn ($n) => !self::isSafeInt($n) || $n < 0)) {
            self::fail('დასატოვებელი ნომინალები არასწორია');
        }
        $sum = function (array $ds) use ($counts) {
            $n = 0;
            foreach (self::DENOMS as $i => $d) {
                if (in_array($d, $ds, true)) {
                    $n += $d * $counts[$i];
                }
            }
            return $n;
        };
        $coins = $sum([10, 20, 50, 100, 200]);
        $notes = $sum([500, 1000, 2000]);
        $eligible = $coins + $notes;
        $missing = [];
        foreach ($p['counts'] as $d => $n) {
            $actual = $counts[array_search((int) $d, self::DENOMS, true)];
            if ($actual < $n) {
                $missing[] = ['denomination' => (int) $d, 'actual' => $actual, 'minimum' => $n, 'missing' => $n - $actual];
            }
        }
        $coinDeficit = $coins < $p['coins'] || self::some($missing, fn ($m) => $m['denomination'] < 500);
        $noteDeficit = $notes < $p['notes'] || self::some($missing, fn ($m) => $m['denomination'] >= 500);
        return ['policy' => $p, 'remaining' => $counts, 'actual' => self::total($counts), 'eligible' => $eligible, 'coins' => $coins, 'notes' => $notes, 'missing' => $missing, 'deficit' => $eligible < $p['minimum'] || $coinDeficit || $noteDeficit, 'critical' => $coinDeficit && $noteDeficit, 'at' => self::now()];
    }

    public static function normalizePhone(mixed $value): string
    {
        $phone = preg_replace('/[\s()-]/', '', (string) ($value ?? ''));
        if ($phone !== '' && !preg_match('/^\+[1-9]\d{7,14}$/', $phone)) {
            self::fail('ტელეფონი მიუთითეთ საერთაშორისო ფორმატით, მაგალითად +995555123456');
        }
        return $phone;
    }

    public static function resetWithdrawal(array &$s): void
    {
        if (self::js($s['closedAt'] ?? null)) {
            self::fail('გადაბარებული სალარო აღარ იცვლება');
        }
        if (empty($s['counted']) || !self::js($s['receipts']['completedAt'] ?? null)) {
            self::fail('ჯერ დაასრულეთ დათვლა და ჩეკები');
        }
        $s['withdrawnSelection'] = null;
        $s['depositCompletedAt'] = null;
        $s['flowPhase'] = 'withdraw';
        $s['receipts']['depositComment'] = '';
        foreach ($s['receipts']['photos'] ?? [] as $i => $p) {
            if (($p['category'] ?? '') === 'deposit' && empty($p['deletedAt'])) {
                $s['receipts']['photos'][$i]['deletedAt'] = self::now();
                $s['receipts']['photos'][$i]['reason'] = 'გასატანი ნომინალების ხელახლა შერჩევა';
            }
        }
        if (isset($s['receipts']['noPhoto']['deposit'])) {
            $s['receipts']['noPhoto']['deposit']['active'] = false;
        }
    }

    /** JSON-ში ცარიელი ობიექტები ({}) ობიექტებად დარჩეს და არა [] */
    public static function present(?array $s): ?array
    {
        if ($s === null) {
            return null;
        }
        if (array_key_exists('comments', $s)) {
            $s['comments'] = (object) ($s['comments'] ?? []);
        }
        if (isset($s['receipts']) && is_array($s['receipts']) && array_key_exists('noPhoto', $s['receipts'])) {
            $noPhoto = [];
            foreach ((array) $s['receipts']['noPhoto'] as $k => $v) {
                $noPhoto[$k] = $v;
            }
            $s['receipts']['noPhoto'] = (object) $noPhoto;
        }
        return $s;
    }
}
