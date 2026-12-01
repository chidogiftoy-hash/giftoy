<?php

namespace App\Cash;

use App\Cash\CashDomain as D;

/**
 * თანამშრომლის სალარო: ჩაბარება → დათვლა → ჩეკები → თანხის აღება → ჩარიცხვა → გადაბარება.
 * cash/workflow.js → practiceEmployee()-ის სერვერული ვერსია რეალური მონაცემებისთვის.
 * ყოველი ჩაწერა: ვერსიის შემოწმება (409), ეტაპის დაცვა, აუდიტი, ერთ ტრანზაქციაში.
 */
class EmployeeWorkflow
{
    public function __construct(private CashStore $store, private CashAccess $access, private ControlService $control)
    {
    }

    private function out(array $value): array
    {
        if (isset($value['shift'])) {
            $value['shift'] = D::employeeView($value['shift']);
        }
        return $value;
    }

    /** ისტორია: source=employee; თუ ჩანაწერის სტატუსი შეიცვალა — status {from, to} */
    private function log(?array $s, string $action, mixed $before, mixed $after, string $comment = '', ?string $statusFrom = null): void
    {
        // v44: ისტორიაში ყოველთვის ის წერია, ვინც მოქმედება შეასრულა
        $from = $statusFrom ?? (is_array($before) && !empty($before['openedAt']) ? $this->stOf($before) : null);
        $to = $this->stOf($s);
        $extra = ['source' => 'employee'] + ($from && $to && $from !== $to ? ['status' => ['from' => $from, 'to' => $to]] : []);
        $this->store->addEvent($s['id'] ?? null, $this->access->actor(), $action, $before, $after, $comment, $extra);
    }

    private function stOf(?array $s): ?string
    {
        return $s && !empty($s['id']) && !empty($s['openedAt']) ? D::shiftStatus($s, $this->store->record('case:' . $s['id'])) : null;
    }

    /** „ჩაბარება დათვლის გარეშე“: წინა თანამშრომლის დათვლიდან 10 წუთი */
    public const QUICK_ACCEPT_MS = 600000;

    /**
     * სად მუშაობს თანამშრომელი ახლა (api.js): მოთხოვნაში დასახელებული სმენის ობიექტი → მისი ღია სმენის ობიექტი →
     * გახსნამდე არჩეული სხვა ობიექტი (at) → საკუთარი ობიექტი.
     */
    public function workBranch(array $employee, array $b = [], ?string $at = null): string
    {
        $ref = $b['id'] ?? $b['shiftId'] ?? null;
        if (is_string($ref) && ($named = $this->store->shift($ref)) && $named['employeeId'] === $employee['id']) {
            return $named['branchId'];
        }
        if ($mine = $this->store->openShiftOf($employee['id'])) {
            return $mine['branchId'];
        }
        $asked = (string) ($b['at'] ?? $at ?? '');
        return $asked !== '' && $this->store->branch($asked) ? $asked : $employee['branch_id'];
    }

    // ─────────────── GET /api/employee/state ───────────────
    public function state(?string $at = null): array
    {
        $employee = $this->access->employee();
        if (!$employee || $employee['status'] !== 'active' || !$employee['branch_id']) {
            return ['registered' => false];
        }
        $branch = $this->store->branch($this->workBranch($employee, [], $at));
        if (!$branch) {
            return ['registered' => false];
        }
        $all = $this->store->branchShifts($branch['id']);
        $holder = null;
        foreach ($all as $s) {
            if (empty($s['closedAt'])) {
                $holder = ['id' => $s['employeeId'], 'name' => $s['employeeName'], 'simulatedHandoverId' => null];
                break;
            }
        }
        $pending = [];
        foreach ($this->store->closedWithoutDeposit($employee['id']) as $s) {
            $receipt = null;
            foreach ($s['receipts']['photos'] ?? [] as $p) {
                if (($p['category'] ?? '') === 'deposit' && empty($p['deletedAt'])) {
                    $receipt = $p['id'];
                    break;
                }
            }
            $pending[] = ['id' => $s['id'], 'branchId' => $s['branchId'], 'branchName' => $this->store->branch($s['branchId'])['name'] ?? 'სალარო',
                'closedAt' => $s['closedAt'], 'comment' => ($s['receipts']['depositComment'] ?? '') ?: '', 'amount' => D::total($s['withdrawn']) / 100,
                'version' => $s['version'], 'receiptId' => $receipt, 'hasReceipt' => $receipt !== null];
        }
        // ჩაბარება მოწმის თანდასწრებით: წინა თანამშრომლის დათვლიდან 10 წუთის განმავლობაში შემდეგს შეუძლია ჩაიბაროს დათვლის გარეშე
        $quick = null;
        if (!$holder) {
            $closed = null;
            $left = null;
            foreach ($all as $row) {
                if (!empty($row['closedAt'])) {
                    $closed ??= $row;
                    if (empty($row['nextShiftId'])) {
                        $left ??= $row;
                    }
                }
            }
            $remain = $left ? (($left['recoveryRemaining'] ?? null) ?: ($left['remaining'] ?? null)) : null;
            if ($left && $closed && $left['id'] === $closed['id'] && empty($left['exceptionClosed']) && is_array($remain)
                && D::nowMs() - D::ms($left['closedAt']) <= self::QUICK_ACCEPT_MS) {
                $quick = ['from' => $left['employeeName'], 'closedAt' => $left['closedAt'], 'until' => D::isoFromMs(D::ms($left['closedAt']) + self::QUICK_ACCEPT_MS)];
            }
        }
        return ['registered' => true, 'quickAccept' => $quick, 'employee' => $employee, 'branch' => $branch,
            'branches' => array_map(fn ($r) => ['id' => $r['id'], 'name' => $r['name']], $this->store->branches()), 'holder' => $holder,
            'sessions' => D::employeeSessions($all, $employee['id']), 'pendingDeposits' => $pending, 'lastHandover' => null];
    }

    // ─────────────── GET /api/employee/receipts?id= ───────────────
    public function receipts(string $id): array
    {
        $employee = $this->access->activeEmployee();
        $s = $this->store->shift($id);
        if (!$s || $s['employeeId'] !== $employee['id']) {   // სხვა ობიექტზეც შეიძლება მუშაობდეს — სმენა მისია
            D::fail('სმენა ვერ მოიძებნა', 404);
        }
        if (!empty($s['closedAt'])) {
            D::fail('სმენა დასრულებულია', 403);
        }
        return $this->out(['shift' => $s]);
    }

    // ─────────────── POST /api/employee/open ───────────────
    public function open(array $b): array
    {
        $employee = $this->access->activeEmployee();
        $branch = $this->store->branch($this->workBranch($employee, ['at' => $b['at'] ?? null])) ?? D::fail('ობიექტი ვერ მოიძებნა', 403);
        $requestId = $b['requestId'] ?? null;
        if (!is_string($requestId) || strlen($requestId) > 100 || strlen($requestId) < 8) {
            D::fail('მოთხოვნის ნომერი არასწორია');
        }
        $this->store->lockBranch($branch['id']);
        if ($replay = $this->store->shiftByOpenRequest($employee['id'], $requestId)) {
            return $this->out(['shift' => $replay, 'replayed' => true]);
        }
        if ($ownOpen = $this->store->openShiftOf($employee['id'])) {
            D::fail('თქვენ უკვე გაქვთ ღია სალარო (' . ($this->store->branch($ownOpen['branchId'])['name'] ?? 'სხვა ობიექტი') . '). ახალს მხოლოდ მისი დასრულების შემდეგ გახსნით.', 409);
        }
        if ($this->store->branchOccupied($branch['id'])) {
            D::fail('სალარო ჯერ არ არის გადაბარებული', 409);
        }
        $openedAt = D::now();
        // v44: წინა = ბოლოს დახურული სმენა, რომელსაც ჯერ შემცვლელი არ ჰყავს
        $previous = null;
        foreach ($this->store->branchShifts($branch['id'], 200) as $row) {
            if (empty($row['closedAt']) || !empty($row['nextShiftId']) || D::ms($row['closedAt']) > D::ms($openedAt)) {
                continue;
            }
            if (!$previous || D::ms($row['closedAt']) > D::ms($previous['closedAt'])) {
                $previous = $row;
            }
        }
        // მენეჯერის მიერ დახურული სმენა დათვლას არ ტოვებს: შემდეგი უბრალოდ დათვლის და ჩაიბარებს (შესადარებელი არაფერია)
        $this->control->unlocked(['branchId' => $branch['id'], 'openedAt' => $openedAt]);
        $opening = D::counts($b['counts'] ?? null);
        $expected = $previous ? (($previous['recoveryRemaining'] ?? null) ?: ($previous['remaining'] ?? null)) : null;
        $accepted = ($b['accept'] ?? null) === true;
        if ($accepted) {
            if (!$previous || !empty($previous['exceptionClosed']) || !$expected || D::ms($openedAt) - D::ms($previous['closedAt']) > self::QUICK_ACCEPT_MS) {
                D::fail('დათვლის გარეშე ჩაბარების დრო (10 წუთი) გავიდა. დათვალეთ სალარო.', 422);
            }
            $opening = array_values($expected);
        }
        $delta = $expected ? array_map(fn ($n, $i) => $n - $expected[$i], $opening, array_keys($opening)) : null;
        // ნამდვილი დათვლა: მინიმუმ 3 სახის ფული, ან იმდენი, რამდენიც წინამ დატოვა (თუ ნაკლებია)
        $least = is_int(config('cash.min_count')) ? config('cash.min_count') : 3;
        $need = min($least, $expected ? count(array_filter($expected, fn ($n) => $n > 0)) : $least);
        $kinds = count(array_filter($opening, fn ($n) => $n > 0));
        $few = !$accepted && $kinds < $need;
        $fewConfirmed = $few && ($b['confirmFew'] ?? null) === true && $kinds > 0;
        if ($few && !$fewConfirmed) {
            D::fail('თქვენ სალაროში ხურდა არ დაგითვლიათ. დათვალეთ კუპიურები და მონეტები და შეიყვანეთ რაოდენობები.', 422);
        }
        $shift = [
            'id' => 'shift-' . D::uuid(), 'employeeId' => $employee['id'], 'employeeName' => $employee['name'], 'branchId' => $branch['id'],
            ...($branch['id'] !== $employee['branch_id'] ? ['homeBranchId' => $employee['branch_id']] : []),
            'openRequestId' => $requestId, 'openedAt' => $openedAt, 'closedAt' => null, 'opening' => $opening, 'expected' => $expected, 'delta' => $delta,
            ...($accepted ? ['acceptedWithoutCount' => true] : []), ...($fewConfirmed ? ['fewCountConfirmed' => true] : []),
            'shift' => ($b['shift'] ?? '') === 'morning' ? 'morning' : 'evening',
            'incomingFloatNotice' => !empty($previous['floatAssessment']['deficit']) ? ['critical' => !empty($previous['floatAssessment']['critical'])] : null,
            'previousHandoverId' => $previous['id'] ?? null, 'previousEmployee' => $previous['employeeName'] ?? null, 'version' => 1,
            'flowPhase' => 'working', 'receiptsRequired' => true,
            'receipts' => ['amounts' => ['cash' => null, 'tbc' => null, 'bog' => null], 'photos' => [], 'comment' => '', 'completedAt' => null],
            'operations' => [], 'files' => [], 'comments' => ['arrival' => D::memo($b['comment'] ?? '')],
        ];
        if ($previous) {
            $previous = $this->store->shift($previous['id'], true);
            $before = $previous;
            D::preserveReview($previous);
            $previous['nextShiftId'] = $shift['id'];
            $previous['outgoingVerified'] = true;
            $previous['outgoingMismatch'] = D::some($delta, fn ($n) => $n !== 0);
            $previous['versionBeforeHandover'] = $previous['version'];
            $previous['version']++;
            $this->store->saveShift($previous);
            $this->log($previous, 'შემდეგმა თანამშრომელმა ჩაიბარა', $before, $previous);
        }
        $this->store->saveShift($shift);
        $this->log($shift, 'სალარო ჩაიბარა', null, $shift, $accepted
            ? 'დათვლის გარეშე ჩაიბარა — პასუხისმგებლობა აიღო' . ($shift['comments']['arrival'] ? ' · ' . $shift['comments']['arrival'] : '')
            : $shift['comments']['arrival']);
        return $this->out(['shift' => $shift]);
    }

    // ─────────────── POST: close / deposit / receipts / files / operation ───────────────
    public function post(string $path, array $b): array
    {
        $employee = $this->access->activeEmployee();
        $sid = $b['id'] ?? $b['shiftId'] ?? null;
        $s = $this->store->shift(is_string($sid) ? $sid : null, true);
        if (!$s || $s['employeeId'] !== $employee['id']) {   // ობიექტი = ამ სმენის ობიექტი (სხვა ობიექტზე მუშაობაც შეიძლება)
            D::fail('სმენა ვერ მოიძებნა', 404);
        }
        $action = $b['action'] ?? null;

        if ($path === 'close' && !empty($s['closedAt']) && !empty($b['requestId']) && ($s['closeRequestId'] ?? null) === $b['requestId']) {
            return $this->out(['shift' => $s, 'replayed' => true]);
        }
        if (!empty($s['closedAt']) && $path !== 'deposit') {
            D::fail('დასრულებული სმენა არ იცვლება', 409);
        }
        if ($action === 'photo') {
            foreach ($s['receipts']['photos'] ?? [] as $p) {
                if ($p['id'] === ($b['uploadId'] ?? null)) {
                    return $this->out(['shift' => $s, 'replayed' => true]);
                }
            }
        }
        if ($path === 'operation') {
            foreach ($s['operations'] ?? [] as $old) {
                if ($old['id'] === ($b['requestId'] ?? null)) {
                    if ($old['kind'] !== ($b['kind'] ?? null) || $old['amount'] !== ($b['amount'] ?? null) || $old['comment'] !== D::text($b['comment'] ?? '')) {
                        D::fail('ამ ნომრით სხვა ოპერაცია უკვე არსებობს', 409);
                    }
                    return $this->out(['shift' => $s, 'replayed' => true]);
                }
            }
        }
        if ($path === 'receipts' && D::employeeStageGuard($s, $b)) {
            return $this->out(['shift' => $s, 'replayed' => true]);
        }
        if ($path === 'operation' && !empty($s['counted'])) {
            D::fail('დათვლა უკვე გაგზავნილია. მიმართეთ ადმინისტრატორს.', 409);
        }
        if ($path === 'deposit' && !empty($s['closedAt'])) {
            $done = $action === 'complete' ? !empty($s['depositCompletedAt']) : D::some($s['receipts']['photos'] ?? [], fn ($p) => $p['id'] === ($b['uploadId'] ?? null) && $p['category'] === 'deposit' && empty($p['deletedAt']));
            if ($done) {
                return $this->out(['ok' => true, 'shift' => $s, 'replayed' => true]);
            }
        }
        // v44: შემცვლელის მიერ ჩაბარება სმენის ვერსიას ზრდის, მაგრამ წინა თანამშრომლის ჩარიცხვას არ ცვლის
        $bv = $b['version'] ?? null;
        $successorOnly = $path === 'deposit' && !empty($s['nextShiftId']) && is_int($bv) && $s['version'] === $bv + 1
            && (($s['versionBeforeHandover'] ?? null) === $bv || (!isset($s['versionBeforeHandover']) && $this->handoverEventMatches($s, $bv)));
        if ($path !== 'upload' && $s['version'] !== $bv && !$successorOnly) {
            D::fail('ჩანაწერი ამასობაში შეიცვალა და მონაცემები განახლდა. გთხოვთ, დააჭიროთ ხელახლა.', 409);
        }
        $this->control->unlocked($s);

        if ($path === 'deposit') {
            return $this->depositAfterClose($s, $b);
        }

        $before = $s;
        $keys = ['cash', 'tbc', 'bog'];
        // v44: ნაღდი სავალდებულოა, TBC/BOG შეიძლება ცარიელი იყოს; ფოტოები არასავალდებულოა
        $receiptsReady = function () use (&$s, $keys) {
            foreach ($keys as $k) {
                $a = $s['receipts']['amounts'][$k] ?? null;
                if ($k !== 'cash' && $a === null) {
                    continue;
                }
                if (!D::isSafeInt($a) || $a < 0) {
                    return false;
                }
            }
            return true;
        };
        $logAction = '';
        $fileId = null;

        if ($path === 'close') {
            if (!$receiptsReady() || empty($s['receipts']['completedAt'])) {
                D::fail('ჯერ დაასრულეთ ჩეკების დაფიქსირება');
            }
            $closing = D::counts($b['counts'] ?? null);
            $withdrawn = D::counts($b['withdrawn'] ?? null);
            if ($closing !== ($s['counted'] ?? null) || $withdrawn !== ($s['withdrawnSelection'] ?? null)) {
                D::fail('დათვლა ან გასატანი თანხა შეიცვალა — გაიარეთ ეტაპები ხელახლა');
            }
            $remaining = array_map(fn ($n, $i) => max(0, $n - $withdrawn[$i]), $closing, array_keys($closing));
            $s['floatAssessment'] = D::assessFloat($remaining, $this->store->floatPolicyFor($s['branchId']));
            $s['closing'] = $closing;
            $s['withdrawn'] = $withdrawn;
            $s['remaining'] = $remaining;
            $s['closedAt'] = D::now();
            $s['flowPhase'] = 'completed';
            $s['closeRequestId'] = $b['requestId'] ?? null;
            $s['comments'] ??= [];
            $s['comments']['departure'] = array_key_exists('departureComment', $b) ? self::memoMax($b['departureComment'], 2000) : D::memo($b['comment'] ?? '');
            if (array_key_exists('withdrawalComment', $b)) {
                $s['comments']['withdraw'] = self::memoMax($b['withdrawalComment'], 2000);
            }
            $logAction = 'სალარო გადააბარა';
        } elseif ($path === 'upload') {
            if (!in_array($b['phase'] ?? null, ['arrival', 'departure', 'withdraw'], true)) {
                D::fail('ეტაპი არასწორია');
            }
            $p = $this->upload($s, $b, '', $b['phase']);
            $s['files'][] = $p;
            $fileId = $p['id'];
            $logAction = 'ფოტო დაემატა';
        } elseif ($path === 'operation') {
            $amount = $b['amount'] ?? null;
            if (!in_array($b['kind'] ?? null, ['addition', 'refund', 'expense', 'withdrawal'], true) || !D::isSafeInt($amount) || $amount <= 0 || $amount > 100000000 || !is_string($b['requestId'] ?? null) || strlen($b['requestId']) > 100) {
                D::fail('ოპერაცია არასწორია');
            }
            $op = ['id' => $b['requestId'], 'kind' => $b['kind'], 'amount' => $amount, 'comment' => D::text($b['comment'] ?? ''), 'at' => D::now()];
            if (!empty($b['photo'])) {
                $p = $this->upload($s, ['data' => $b['photo']['data'] ?? null, 'uploadId' => D::uuid()], 'expense', 'receipt-expense');
                $p['phase'] = 'operation-' . $b['kind'];
                $s['files'][] = $p;
                $op['photoId'] = $p['id'];
            }
            $s['operations'][] = $op;
            $logAction = 'სალაროს ოპერაცია დაემატა';
        } elseif ($path === 'receipts') {
            $logAction = $this->receiptAction($s, $b, $keys, $receiptsReady);
        } else {
            D::fail('უცნობი მოქმედება', 404);
        }

        $s['version']++;
        $this->store->saveShift($s);
        $this->log($s, $logAction, $before, $s);
        return $this->out(['shift' => $s] + ($fileId ? ['id' => $fileId] : []));
    }

    private function receiptAction(array &$s, array $b, array $keys, callable $receiptsReady): string
    {
        $category = (string) ($b['category'] ?? '');
        $r = &$s['receipts'];
        switch ($b['action'] ?? null) {
            case 'count':
                // საბოლოო დათვლა ვერ გამოტოვდება: მინიმუმ ის, რაც ჩაიბარა (მინუს ოფიციალურად გატანილი/დახარჯული)
                $least = D::total($s['opening'] ?? null) - array_sum(array_map(fn ($o) => ($o['kind'] ?? '') === 'addition' ? 0 : (int) $o['amount'], $s['operations'] ?? []));
                if (empty($s['simulation']) && D::total(D::counts($b['counts'] ?? null)) < $least) {
                    if (($b['confirmShort'] ?? null) === true) {
                        $s['shortCountConfirmed'] = true;
                    } else {
                        D::fail('დათვლილი თანხა ნაკლებია იმაზე, რაც სმენის დაწყებისას ჩაიბარეთ. გადათვალეთ სალარო და შეიყვანეთ სრული თანხა.', 422);
                    }
                }
                $s['counted'] = D::counts($b['counts'] ?? null);
                $s['depositRequired'] = true;
                $s['depositCompletedAt'] = null;
                $r['completedAt'] = null;
                $s['flowPhase'] = 'receipts';
                return 'სალაროს დათვლა შენახულია';
            case 'amount':
                $v = $b['value'] ?? null;
                if (!in_array($category, $keys, true) || !($v === null || (D::isSafeInt($v) && $v >= 0 && $v <= 100000000))) {
                    D::fail('შეიყვანეთ სწორი თანხა');
                }
                if (empty($s['counted'])) {
                    D::fail('ჯერ შეინახეთ დათვლა');
                }
                $r['amounts'][$category] = $v;
                $r['completedAt'] = null;
                $s['flowPhase'] = 'receipts';
                return 'ჩეკის თანხა შეიცვალა';
            case 'comment':
                $r['comment'] = D::memo($b['comment'] ?? null);
                return 'ჩეკის კომენტარი შეიცვალა';
            case 'deposit-comment':
                $r['depositComment'] = D::memo($b['comment'] ?? null);
                return 'ჩარიცხვის კომენტარი შეიცვალა';
            case 'no-photo':
                if (!in_array($category, [...$keys, 'deposit'], true) || !is_bool($b['active'] ?? null)) {
                    D::fail('ფოტოს სტატუსი არასწორია');
                }
                if ($category === 'deposit' && empty($s['withdrawnSelection'])) {
                    D::fail('ჯერ შეარჩიეთ გასატანი თანხა');
                }
                $r['noPhoto'][$category] = ['active' => $b['active'], 'at' => D::now()];
                if ($category === 'deposit') {
                    $s['depositCompletedAt'] = null;
                    $s['flowPhase'] = 'deposit';
                } else {
                    $r['completedAt'] = null;
                    $s['flowPhase'] = 'receipts';
                }
                return 'ფოტოს არქონის სტატუსი შეიცვალა';
            case 'photo':
                if (!in_array($category, [...$keys, 'deposit'], true) || empty($s['counted']) || ($category === 'deposit' && empty($s['withdrawnSelection']))) {
                    D::fail('ფოტოს ეტაპი არასწორია');
                }
                $active = array_filter($r['photos'], fn ($p) => $p['category'] === $category && empty($p['deletedAt']));
                if (count($active) >= 12 && empty($b['replaceId'])) {
                    D::fail('ერთ კატეგორიაში მაქსიმუმ 12 ფოტო');
                }
                $oldIndex = null;
                if (!empty($b['replaceId'])) {
                    foreach ($r['photos'] as $i => $p) {
                        if ($p['id'] === $b['replaceId'] && $p['category'] === $category && empty($p['deletedAt']) && empty($p['manager'])) {
                            $oldIndex = $i;
                        }
                    }
                    if ($oldIndex === null) {
                        D::fail('შესაცვლელი ფოტო ვერ მოიძებნა');
                    }
                }
                $p = $this->upload($s, $b, $category, 'receipt-' . $category);
                if ($oldIndex !== null) {
                    $r['photos'][$oldIndex]['deletedAt'] = D::now();
                    $r['photos'][$oldIndex]['replacedBy'] = $p['id'];
                }
                $r['photos'][] = $p;
                if (isset($r['noPhoto'][$category])) {
                    $r['noPhoto'][$category]['active'] = false;
                }
                if ($category === 'deposit') {
                    $s['depositCompletedAt'] = null;
                } else {
                    $r['completedAt'] = null;
                }
                return 'ჩეკის ფოტო დაემატა';
            case 'delete':
                $found = null;
                foreach ($r['photos'] as $i => $p) {
                    if ($p['id'] === ($b['fileId'] ?? null) && empty($p['deletedAt'])) {
                        $found = $i;
                    }
                }
                if ($found === null) {
                    D::fail('ფოტო ვერ მოიძებნა');
                }
                if (!empty($r['photos'][$found]['manager'])) {
                    D::fail('მენეჯერის დამატებული ფოტო თანამშრომელს ვერ წაშლის', 403);
                }
                $r['photos'][$found]['deletedAt'] = D::now();
                if ($r['photos'][$found]['category'] === 'deposit') {
                    $s['depositCompletedAt'] = null;
                } else {
                    $r['completedAt'] = null;
                }
                return 'ჩეკის ფოტო წაიშალა';
            case 'continue':
                if (empty($s['counted']) || !$receiptsReady()) {
                    D::fail('შეავსეთ ნაღდი გაყიდვების თანხა.');
                }
                $r['completedAt'] = D::now();
                $s['flowPhase'] = 'withdraw';
                $s['depositDue'] = max(0, $r['amounts']['cash'] + D::opsNet($s)) / 100;
                return 'ჩეკების დაფიქსირება დასრულდა';
            case 'revise-withdrawal':
                D::resetWithdrawal($s);
                return 'გასატანი ნომინალების ჩასწორება';
            case 'withdrawal':
                if (empty($s['counted']) || empty($r['completedAt'])) {
                    D::fail('ჯერ დაასრულეთ ჩეკების ეტაპი');
                }
                $withdrawn = D::counts($b['withdrawn'] ?? null);
                if (empty($s['simulation'])) {
                    // არ აიღება ის, რაც არ დაითვალა; და ჩასარიცხის აუღებლად ეტაპი არ გაივლება
                    if (D::some($withdrawn, fn ($n, $i) => $n > ($s['counted'][$i] ?? 0))) {
                        D::fail('ასაღებად მითითებულია იმაზე მეტი კუპიურა ან მონეტა, ვიდრე სალაროში დათვალეთ. შეასწორეთ რაოდენობა.', 422);
                    }
                    $due = max(0, (($r['amounts']['cash'] ?? 0) ?: 0) + D::opsNet($s));
                    $least = D::bestWithdrawal($s['counted'], $due);
                    if (D::total($withdrawn) < $least) {
                        if (($b['confirmLess'] ?? null) === true) {
                            $s['lessWithdrawalConfirmed'] = true;
                        } else {
                            D::fail('ასაღები თანხა სრულად არ არის შეყვანილი. ჩასარიცხად უნდა აიღოთ მინიმუმ ' . D::money($least) . ' ₾.', 422);
                        }
                    }
                }
                $s['withdrawnSelection'] = $withdrawn;
                $s['depositRequired'] = true;
                $s['depositCompletedAt'] = null;
                $s['flowPhase'] = 'deposit';
                return 'გასატანი კუპიურები შენახულია';
            case 'deposit-complete':
                if (!is_array($s['withdrawnSelection'] ?? null)) {
                    D::fail('ჯერ შეარჩიეთ გასატანი თანხა');
                }
                $s['depositCompletedAt'] = D::now();
                return D::hasPhoto($s, 'deposit') ? 'ჩარიცხვის ეტაპი დასრულდა' : 'ჩარიცხვის ეტაპი დასრულდა ფოტოს გარეშე';
            default:
                D::fail('უცნობი მოქმედება');
        }
    }

    /** დასრულებული სმენის ჩარიცხვა (v44): ქვითრის ატვირთვა/მოხსნა ვადის გარეშე, დასრულება ფოტოთი ან მის გარეშე */
    private function depositAfterClose(array $s, array $b): array
    {
        if (empty($s['closedAt']) || D::total($s['withdrawn'] ?? null) <= 0) {
            D::fail('ჩარიცხვის ქვითარი ვერ მოიძებნა');
        }
        $action = $b['action'] ?? null;
        if ($action === 'remove') {
            $index = null;
            foreach ($s['receipts']['photos'] ?? [] as $i => $p) {
                if ($p['id'] === ($b['fileId'] ?? null) && ($p['category'] ?? '') === 'deposit' && empty($p['deletedAt'])) {
                    $index = $i;
                }
            }
            if ($index === null || !empty($s['depositCompletedAt'])) {
                D::fail('ქვითრის შეცვლა შეუძლებელია', 409);
            }
            $s['receipts']['photos'][$index]['deletedAt'] = D::now();
            $s['version']++;
            $this->store->saveShift($s);
            $this->log($s, 'ჩარიცხვის ქვითრის ფოტო მოიხსნა', null, $s['receipts']['photos'][$index]['id']);
            return $this->out(['ok' => true, 'shift' => $s]);
        }
        if ($action === 'complete') {
            if (!empty($s['depositCompletedAt'])) {
                return $this->out(['ok' => true, 'shift' => $s]);
            }
            $stFrom = $this->stOf($s);
            if (is_string($b['comment'] ?? null)) {
                $s['receipts']['depositComment'] = D::memo($b['comment']);
            }
            $s['depositCompletedAt'] = D::now();
            $s['version']++;
            $this->store->saveShift($s);
            $this->log($s, 'ჩარიცხვის დასრულება', null, $s['depositCompletedAt'], (string) (($s['receipts']['depositComment'] ?? '') ?: ''), $stFrom);
            return $this->out(['ok' => true, 'shift' => $s]);
        }
        if (D::hasPhoto($s, 'deposit')) {
            D::fail('ქვითარი უკვე ატვირთულია');
        }
        if (!preg_match('/^[a-zA-Z0-9-]{12,80}$/', (string) ($b['uploadId'] ?? ''))) {
            D::fail('ფოტოს ნომერი არასწორია');
        }
        foreach ($s['depositHistory'] ?? [] as $entry) {
            foreach ($entry['photos'] ?? [] as $p) {
                if (($p['id'] ?? null) === $b['uploadId']) {
                    D::fail('ეს ქვითარი წინა თანხას ეკუთვნის. თავიდან აირჩიეთ ფოტო.', 409);
                }
            }
        }
        $p = $this->upload($s, $b, 'deposit', 'receipt-deposit');
        $s['receipts']['photos'][] = $p;
        $s['version']++;
        $this->store->saveShift($s);
        $this->log($s, 'დასრულებული სმენის ჩარიცხვის ქვითარი აიტვირთა', null, $p);
        return $this->out(['ok' => true, 'shift' => $s]);
    }

    /** ძველი ჩანაწერები versionBeforeHandover-ის გარეშე: ვერსია მხოლოდ შემცვლელის ჩაბარებამ გაზარდა? */
    private function handoverEventMatches(array $s, int $version): bool
    {
        foreach ($this->store->shiftEvents($s['id']) as $e) {
            if ($e['action'] === 'შემდეგმა თანამშრომელმა ჩაიბარა' && ($e['before']['version'] ?? null) === $version
                && ($e['after']['version'] ?? null) === $s['version'] && ($e['after']['nextShiftId'] ?? null) === $s['nextShiftId']) {
                return true;
            }
        }
        return false;
    }

    private static function memoMax(mixed $v, int $limit): string
    {
        if (!is_string($v) || mb_strlen($v) > $limit) {
            D::fail("კომენტარი მაქსიმუმ {$limit} სიმბოლოა");
        }
        return $v;
    }

    /**
     * data URL ფოტოს შემოწმება და შენახვა. ჩეკები მხოლოდ JPG; დანარჩენი JPG/PNG/WebP. მაქს. 2 მბ.
     * ფორმატი მოწმდება ფაილის პირველი ბაიტებით (signature), არა მხოლოდ MIME-ით.
     */
    private function upload(array $s, array $b, string $category, string $phase): array
    {
        $receipt = str_starts_with($phase, 'receipt-');
        $fid = $receipt ? (string) ($b['uploadId'] ?? '') : D::uuid();
        if (!preg_match('/^[a-zA-Z0-9-]{12,80}$/', $fid)) {
            D::fail('ფოტოს ნომერი არასწორია');
        }
        if ($this->store->fileMeta($fid)) {
            D::fail('ფოტოს ნომერი უკვე გამოყენებულია', 409);
        }
        [$mime, $binary] = self::decodeImage($b['data'] ?? null, $receipt ? ['image/jpeg'] : ['image/jpeg', 'image/png', 'image/webp'], 2097152);
        $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$mime];
        $path = 'cash/shifts/' . $s['id'] . '/' . $fid . '.' . $ext;
        $this->store->putFile($fid, $path, $binary, $mime, $s['id'], $s['employeeId']);
        return ['id' => $fid, 'category' => $category, 'phase' => $phase, 'objectKey' => $path, 'mime' => $mime,
            'name' => $receipt ? 'ჩეკის ფოტო' : mb_substr((string) ($b['name'] ?? 'ფოტო'), 0, 150), 'at' => D::now(), 'actorId' => $this->access->actor()['userId']];
    }

    /** @return array{0:string,1:string} [mime, bytes] */
    public static function decodeImage(mixed $data, array $allowed, int $maxBytes): array
    {
        if (!is_string($data) || !preg_match('/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+\/=]+)$/', $data, $m) || !in_array($m[1], $allowed, true)) {
            D::fail(count($allowed) === 1 ? 'ფოტო JPG ფორმატში უნდა იყოს' : 'ფოტოს ფორმატი არასწორია');
        }
        $binary = base64_decode($m[2], true);
        if ($binary === false || strlen($binary) < 4 || strlen($binary) > $maxBytes) {
            D::fail('ფოტო უნდა იყოს ' . round($maxBytes / 1048576, 1) . ' მბ-მდე');
        }
        $ok = match ($m[1]) {
            'image/jpeg' => ord($binary[0]) === 0xFF && ord($binary[1]) === 0xD8,
            'image/png' => str_starts_with($binary, "\x89PNG\r\n\x1a\n"),
            'image/webp' => substr($binary, 0, 4) === 'RIFF' && substr($binary, 8, 4) === 'WEBP',
        };
        if (!$ok) {
            D::fail('ფოტოს ბაიტები მითითებულ ფორმატს არ ემთხვევა');
        }
        return [$m[1], $binary];
    }
}
