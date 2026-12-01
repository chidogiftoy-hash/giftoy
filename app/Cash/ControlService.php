<?php

namespace App\Cash;

use App\Cash\CashDomain as D;

/**
 * მართვის პანელი (admin.html / control.js): დაფა, სმენის დეტალი, განხილვა, ორი დასტურით ცვლილებები,
 * ბანკის დასტური, თვის დახურვა, თანამშრომლები/ობიექტები, ხურდის მინიმუმი, ისტორია, ასლები.
 * cash/api.js → management() და cash/workflow.js → controls()-ის სერვერული ვერსია.
 */
class ControlService
{
    public function __construct(private CashStore $store, private CashAccess $access)
    {
    }

    /** დახურულ თვეში ცვლილება იბლოკება */
    public function unlocked(array $s): void
    {
        $p = $this->store->record('period:' . $s['branchId'] . ':' . substr(D::localDate($s['openedAt']), 0, 7));
        if (!empty($p['closed'])) {
            D::fail('ეს თვე დახურულია. საჭიროა ხელახლა გახსნის დადასტურება.', 409);
        }
    }

    private function audit(?string $shiftId, string $action, mixed $before, mixed $after, string $comment = ''): void
    {
        $this->store->addEvent($shiftId, $this->access->actor(), $action, $before, $after, $comment);
    }

    /** მენეჯერის მოქმედება ისტორიაში: source=manager + სტატუსის ცვლილება */
    private function managerEvent(array $shift, string $action, mixed $before, mixed $after, string $comment, array $extra = []): void
    {
        $this->store->addEvent($shift['id'], $this->access->actor(), $action, $before, $after, $comment, ['source' => 'manager'] + $extra);
    }

    private function stOf(array $s, ?array $c = null, bool $loadCase = true): string
    {
        return D::shiftStatus($s, $c ?? ($loadCase ? $this->store->record('case:' . $s['id']) : null));
    }

    private static function statusExtra(string $from, string $to): array
    {
        return ['status' => ['from' => $from, 'to' => $to]];
    }

    /** თანამშრომლის „ჩემი ობიექტის სალარო“ (მხოლოდ დათვალიერება): null — მენეჯერისთვის */
    private function viewer(): ?array
    {
        if ($this->access->isManager()) {
            return null;
        }
        $e = $this->access->employee();
        if (!$e || $e['status'] !== 'active' || !$e['branch_id']) {
            D::fail('ობიექტი ჯერ არ არის მინიჭებული.', 403);
        }
        return ['branchId' => $e['branch_id'], 'employeeId' => $e['id']];
    }

    public const VIEWER_DAYS = 30;

    public static function viewerFrom(): string
    {
        return D::localDate(D::isoFromMs(D::nowMs() - (self::VIEWER_DAYS - 1) * 86400000));
    }

    /** რას ხედავს არამენეჯერი: თანხები და თანამშრომლების კომენტარები — არა მენეჯერების შენიშვნები, სახელები და განხილვა */
    public static function viewerShift(array $s): array
    {
        unset($s['lastCorrection'], $s['adminReview'], $s['recoveryConfirmedBy'], $s['reviewBasis']);
        $comments = (array) ($s['comments'] ?? []);
        unset($comments['exception']);
        $s['comments'] = $comments;
        $s['operations'] = array_map(fn ($o) => !empty($o['manager']) ? ['id' => $o['id'] ?? null, 'kind' => $o['kind'] ?? null, 'amount' => $o['amount'] ?? null, 'at' => $o['at'] ?? null, 'manager' => true] : $o, $s['operations'] ?? []);
        if (isset($s['receipts']) && is_array($s['receipts'])) {
            $s['receipts']['photos'] = array_map(function ($p) {
                unset($p['by'], $p['actorId']);
                return $p;
            }, $s['receipts']['photos'] ?? []);
        }
        return $s;
    }

    /** ობიექტის ბოლო სმენიდან თანამშრომელი ხედავს მხოლოდ ჩაბარებას — სანამ შემდეგი თანამშრომელი თავად არ დათვლის */
    public static function concealedShift(array $s): array
    {
        return ['id' => $s['id'], 'employeeId' => $s['employeeId'], 'employeeName' => $s['employeeName'] ?? null, 'branchId' => $s['branchId'], 'openedAt' => $s['openedAt'],
            'closedAt' => null, 'opening' => $s['opening'] ?? null, 'expected' => $s['expected'] ?? null, 'delta' => $s['delta'] ?? null,
            'shift' => $s['shift'] ?? null, 'previousHandoverId' => ($s['previousHandoverId'] ?? null) ?: null, 'previousEmployee' => ($s['previousEmployee'] ?? null) ?: null,
            'version' => $s['version'], 'flowPhase' => 'working', 'receiptsRequired' => true,
            'receipts' => ['amounts' => ['cash' => null, 'tbc' => null, 'bog' => null], 'photos' => [], 'comment' => '', 'completedAt' => null],
            'operations' => [], 'files' => array_values(array_filter($s['files'] ?? [], fn ($f) => ($f['phase'] ?? '') === 'arrival')),
            'comments' => ['arrival' => $s['comments']['arrival'] ?? ''], 'concealed' => true];
    }

    /** ერთადერთი მენეჯერი: მეორე დასტურის მიმცემი არავინაა */
    public function soleManager(): bool
    {
        $me = $this->access->actor()['userId'];
        foreach ($this->managerEmployees() as $e) {
            if ($e['id'] !== $me) {
                return false;
            }
        }
        return true;
    }

    /** აქტიური მენეჯერები: სალაროს როლი manager/reviewer ან საიტის როლი (ადმინისტრატორი/მენეჯერი) */
    public function managerEmployees(): array
    {
        $users = $this->access->managerUserIds();
        // იგივე წესი, რაც control.js-ის soleManager()-ში: აქტიური და მენეჯერის როლით (დაფაზე საიტის მენეჯერი 'manager' როლით ჩანს)
        return array_values(array_filter($this->store->employees(), fn ($e) => ($e['status'] ?? '') === 'active' && empty($e['archived'])
            && (in_array($e['role'] ?? '', ['manager', 'admin', 'reviewer'], true) || in_array((string) ($e['user_id'] ?? ''), $users, true))));
    }

    private function getShift(mixed $id, bool $lock = true): array
    {
        return $this->store->shift(is_string($id) ? $id : null, $lock) ?? D::fail('სმენა ვერ მოიძებნა', 404);
    }

    // ─────────────── პროფილი / რეგისტრაცია (თანამშრომლის გვერდი) ───────────────

    public function profile(): array
    {
        $this->access->requireStaff();
        // serverAuth რეჟიმში საცდელი რეჟიმი v44-ში თავად გამორთულია
        return ['employee' => $this->access->employee(), 'owner' => $this->access->isOwner(), 'manager' => $this->access->isManager(), 'branches' => $this->store->branches()];
    }

    public function register(array $b): array
    {
        $this->access->requireStaff();
        $e = $this->access->employee() ?? D::fail('თანამშრომელი ვერ მოიძებნა');
        $e = $this->store->employee($e['id'], true);
        if (!$this->store->branch($b['branchId'] ?? null)) {
            D::fail('აირჩიეთ ობიექტი');
        }
        if ($e['status'] === 'active' && $e['branch_id'] && $e['branch_id'] !== $b['branchId']) {
            D::fail('ობიექტის შეცვლა ადმინმა უნდა დაადასტუროს');
        }
        $before = $e;
        $e['name'] = D::text($b['name'] ?? '', 2, 100);
        $e['requested_branch_id'] = $b['branchId'];
        if (config('cash.auto_approve', false) && $e['status'] === 'pending') {
            $e['branch_id'] = $b['branchId'];   // ავტომატური დაშვება — ადმინის დადასტურება არ სჭირდება
            $e['status'] = 'active';
        }
        $e['access_version']++;
        $this->store->saveEmployee($e);
        $this->audit(null, 'რეგისტრაციის მონაცემები შეივსო', $before, $e);
        return ['ok' => true];
    }

    // ─────────────── დაფა ───────────────

    public function dashboard(array $q): array
    {
        $viewer = $this->viewer();
        $month = D::monthValue($q['month'] ?? substr(D::localDate(D::now()), 0, 7));
        $from = $q['from'] ?? null;
        $to = $q['to'] ?? null;
        if ($viewer) {
            // თანამშრომელი ხედავს მხოლოდ საკუთარ ობიექტს და მხოლოდ ბოლო 30 დღეს, რაც არ უნდა მოითხოვოს გვერდმა
            $to = D::localDate(D::now());
            $from = self::viewerFrom();
            $month = substr($to, 0, 7);
        } elseif (($q['latest'] ?? null) === '1' && !$from && !$to) {
            $scope = D::selectionScope($q);
            $from = $to = $this->store->latestShiftDate($scope['employees'], $scope['branches']) ?? D::localDate(D::now());
            $month = substr($from, 0, 7);
        }
        $range = D::dashboardRange($month, $from, $to);
        $docs = $this->store->shiftsInRange($range['from'], $range['to']);
        // v44: „ბოლო დღე“ + includeOngoing — ადრე გახსნილი ღია სმენები და დაუსრულებელი ჩარიცხვებიც
        if (!$viewer && ($q['includeOngoing'] ?? null) === '1') {   // დაუსრულებელი საქმე ჩანს, რა თარიღისაც არ უნდა იყოს
            $docs = array_merge($this->store->ongoingBefore($range['from']), $docs);
        }
        if ($viewer) {
            $docs = array_values(array_filter($docs, fn ($s) => $s['branchId'] === $viewer['branchId']));
        }
        $ids = array_column($docs, 'id');
        $cases = $this->store->casesFor($ids);
        $previous = $this->store->shiftsByIds(array_column($docs, 'previousHandoverId'));
        $actions = [];
        foreach ($this->store->eventsForShifts($ids) as $e) {
            $actions[$e['shift_id']][] = ['action' => $e['action'], 'actor' => $e['actor_name'], 'comment' => $e['comment'], 'at' => $e['at'], 'employee' => CashStore::employeeEvent($e)];
        }
        $actor = $this->access->actor();

        if ($viewer) {
            $shifts = [];
            foreach ($docs as $s) {
                $hide = $this->store->isLatestInBranch($s);
                $v = $hide ? self::concealedShift($s) : self::viewerShift($s);
                $analysis = $hide ? D::analyze($v, null) : D::analyze($s, $cases[$s['id']] ?? null);
                $analysis['case'] = null;
                $shifts[] = array_merge(D::present($v), ['handoverCheck' => D::compareHandover($previous[$s['previousHandoverId'] ?? ''] ?? null, $s),
                    'actions' => [], 'hasHistory' => false, 'lastCorrection' => null, 'analysis' => $analysis]);
            }
            $employees = array_values(array_map(fn ($e) => ['id' => $e['id'], 'name' => $e['name'], 'branch_id' => $e['branch_id'], 'status' => $e['status'], 'role' => 'employee'],
                array_filter($this->store->employees(), fn ($e) => $e['branch_id'] === $viewer['branchId'])));
            return ['viewer' => true, 'training' => false, 'month' => $month, 'range' => $range, 'owner' => false, 'manager' => false,
                'me' => ['id' => $actor['userId'], 'userId' => $actor['userId'], 'name' => $actor['displayName']],
                'branches' => array_values(array_filter($this->store->branches(), fn ($b) => $b['id'] === $viewer['branchId'])),
                'employees' => $employees, 'shifts' => $shifts, 'records' => [], 'globalAlerts' => [], 'notifications' => []];
        }

        $shifts = [];
        foreach ($docs as $s) {
            $row = D::present($s);
            $row['actions'] = $actions[$s['id']] ?? [];
            $row['hasHistory'] = D::some($row['actions'], fn ($a) => !$a['employee']);
            $row['handoverCheck'] = D::compareHandover($previous[$s['previousHandoverId'] ?? ''] ?? null, $s);
            $row['analysis'] = D::analyze($s, $cases[$s['id']] ?? null);
            $shifts[] = $row;
        }
        // საიტის როლით მენეჯერი სიაშიც მენეჯერად ჩანს (მეორე დასტურის ღილაკებისთვის)
        $managerUsers = $this->access->managerUserIds();
        $employees = array_map(function ($e) use ($managerUsers) {
            if (($e['role'] ?? 'employee') === 'employee' && in_array((string) ($e['user_id'] ?? ''), $managerUsers, true)) {
                $e['role'] = 'manager';
            }
            return $e;
        }, $this->store->employees());
        return [
            'smsConfigured' => false, 'training' => false, 'trainingCounts' => ['branches' => 0, 'employees' => 0, 'shifts' => 0], 'archivedCount' => 0,
            'month' => $month, 'range' => $range, 'owner' => $this->access->isOwner(), 'manager' => true,
            'me' => ['id' => $actor['userId'], 'userId' => $actor['userId'], 'name' => $actor['displayName']],
            'branches' => $this->store->branches(), 'employees' => $employees, 'shifts' => $shifts,
            'records' => $this->store->dashboardRecords($ids), 'globalAlerts' => [], 'notifications' => [],
        ];
    }

    // ─────────────── სმენის დეტალი ───────────────

    public function shift(?string $id): array
    {
        $viewer = $this->viewer();
        $s = $this->getShift($id, false);
        if ($viewer && ($s['branchId'] !== $viewer['branchId'] || D::localDate($s['openedAt']) < self::viewerFrom())) {
            D::fail('სმენა ვერ მოიძებნა', 404);
        }
        $near = $this->store->shiftsByIds([$s['previousHandoverId'] ?? null, $s['nextShiftId'] ?? null]);
        $prev = $near[$s['previousHandoverId'] ?? ''] ?? null;
        $next = $near[$s['nextShiftId'] ?? ''] ?? null;
        if ($next && ($next['branchId'] !== $s['branchId'] || ($next['previousHandoverId'] ?? null) !== $s['id'])) {
            $next = null;
        }
        $fileRow = function (array $p, string $defaultPhase) use ($viewer) {
            unset($p['objectKey']);
            if ($viewer) {
                unset($p['by'], $p['actorId']);
            }
            return array_merge($p, ['name' => ($p['name'] ?? '') ?: 'ფოტო', 'phase' => ($p['phase'] ?? '') ?: $defaultPhase, 'training' => false, 'practiceFile' => false]);
        };

        if ($viewer && $this->store->isLatestInBranch($s)) {
            $v = self::concealedShift($s);
            $analysis = D::analyze($v, null);
            $analysis['case'] = null;
            return ['leftCounts' => null, 'incoming' => D::compareHandover($prev, $s), 'outgoing' => null, 'successor' => null, 'floatAlert' => null,
                'shift' => D::present($v), 'analysis' => $analysis, 'case' => null,
                'files' => array_values(array_map(fn ($p) => $fileRow($p, 'arrival'), array_filter($v['files'], fn ($p) => empty($p['deletedAt'])))),
                'events' => [], 'corrections' => [], 'correctionRequests' => [], 'statusHistory' => [], 'pendingRequests' => [], 'viewer' => true];
        }

        $c = $this->store->record('case:' . $s['id']);
        $files = [];
        foreach ([...($s['receipts']['photos'] ?? []), ...($s['files'] ?? [])] as $p) {
            if (empty($p['deletedAt'])) {
                $files[] = $fileRow($p, 'receipt-' . ($p['category'] ?? ''));
            }
        }
        $base = ['leftCounts' => ($prev && $prev['branchId'] === $s['branchId']) ? ($prev['recoveryRemaining'] ?? $prev['remaining'] ?? null) : null,
            'incoming' => D::compareHandover($prev, $s), 'outgoing' => D::compareHandover($s, $next),
            'successor' => $next ? ['id' => $next['id'], 'name' => $next['employeeName'], 'opening' => D::total($next['opening'] ?? null)] : null,
            'floatAlert' => null, 'files' => $files];
        if ($viewer) {
            $analysis = D::analyze($s, $c);
            $analysis['case'] = null;
            return $base + ['shift' => D::present(self::viewerShift($s)), 'analysis' => $analysis, 'case' => null, 'events' => [], 'corrections' => [],
                'correctionRequests' => [], 'statusHistory' => [], 'pendingRequests' => [], 'viewer' => true];
        }

        $events = $this->store->shiftEvents($s['id']);
        $statusHistory = [];
        foreach ($events as $e) {
            if (!empty($e['after']['statusReview'])) {
                $statusHistory[] = $e['after']['statusReview'];
            }
        }
        $events = array_map(fn ($e) => array_merge($this->auditedActor($e, $next), ['source' => CashStore::employeeEvent($e) ? 'employee' : 'manager']), $events);
        $approvals = $this->store->approvalsForShift($s['id']);
        return $base + ['shift' => D::present($s), 'analysis' => D::analyze($s, $c), 'case' => $c, 'events' => $events,
            'corrections' => $this->correctionsFor($events),
            'correctionRequests' => array_values(array_filter($approvals, fn ($a) => ($a['type'] ?? '') === 'correction')),
            'statusHistory' => $statusHistory,
            'pendingRequests' => array_values(array_map(fn ($a) => ['id' => $a['id'], 'type' => $a['type'], 'requestedName' => $a['requestedName'] ?? null, 'requestedAt' => $a['requestedAt'] ?? null],
                array_filter($approvals, fn ($a) => ($a['state'] ?? '') === 'pending'))),
            'viewer' => false];
    }

    private function correctionsFor(array $events): array
    {
        $out = [];
        foreach ($events as $e) {
            if (!in_array($e['action'], ['ველები შესწორდა ორი დასტურით', 'ველები შესწორდა მენეჯერის მიერ', 'დაკავშირებული სმენის შედარება განახლდა'], true) || !is_array($e['before']) || !is_array($e['after'])) {
                continue;
            }
            $issues = fn (array $s) => array_merge(...array_map(fn ($p) => $p['issues'], D::inspectStages($s)));
            $out[] = ['id' => $e['id'], 'at' => $e['at'], 'actor' => $e['actor_name'], 'requestedBy' => $e['after']['lastCorrection']['requestedBy'] ?? $e['actor_name'],
                'comment' => $e['comment'], 'before' => $e['before'], 'after' => $e['after'],
                'beforeIssues' => $issues($e['before']), 'afterIssues' => $issues($e['after']),
                'beforeCash' => D::analyze($e['before'])['cashDelta'], 'afterCash' => D::analyze($e['after'])['cashDelta'],
                'beforeHandover' => D::total(D::handoverDelta($e['before'])), 'afterHandover' => D::total(D::handoverDelta($e['after']))];
        }
        return $out;
    }

    // ─────────────── განხილვა: სტატუსი / კომენტარი / გადამოწმება ───────────────

    public function review(string $path, array $b): array
    {
        $this->access->requireManager();
        $s = $this->getShift($b['shiftId'] ?? null);
        $this->unlocked($s);
        $c = $this->store->record('case:' . $s['id'], true);
        $comment = D::text(($b['comment'] ?? '') ?: 'შემოწმება');
        $actor = $this->access->actor();
        $next = array_merge($c ?? [], ['shiftId' => $s['id'], 'branchId' => $s['branchId'], 'id' => 'case:' . $s['id'], 'kind' => 'case', 'lastComment' => $comment]);

        if ($path === 'review-status') {
            if ($s['version'] !== ($b['shiftVersion'] ?? null) || ($c['version'] ?? 0) !== ($b['caseVersion'] ?? null)) {
                D::fail('ჩანაწერი შეიცვალა', 409);
            }
            $status = $b['status'] ?? null;
            if (!in_array($status, ['accurate', 'issue', 'clarified'], true)) {
                D::fail('სტატუსი არასწორია');
            }
            if (in_array($status, ['clarified', 'accurate'], true) && empty($s['closedAt'])) {
                D::fail('ჯერ დაასრულეთ სმენა');
            }
            $prior = D::analyze($s, $c)['reviewStatus'];
            if ($status === 'clarified' && $prior === 'accurate') {
                D::fail('გასწორება შესაძლებელია არასწორი ჩანაწერისთვის');
            }
            if ($status === 'accurate' && ($prior === 'issue' || $prior === 'clarified' || D::stagesHaveIssues($s))) {
                D::fail('აირჩიეთ „გასწორებული“');
            }
            $next['state'] = $status === 'issue' ? 'investigating' : ($status === 'clarified' ? 'clarified' : 'verified');
            $next['reviewedShiftVersion'] = $s['version'];
            $next['reviewedSignature'] = D::reviewSignature($s);
            $next['statusReview'] = ['from' => D::analyze($s, $c)['reviewStatus'], 'to' => $status, 'actor' => $actor['displayName'], 'at' => D::now(), 'comment' => $comment];
        } elseif ($path === 'case') {
            if (($c['version'] ?? 0) !== ($b['version'] ?? null)) {
                D::fail('ჩანაწერი შეიცვალა', 409);
            }
            if (!in_array($b['action'] ?? null, ['comment', 'investigating'], true)) {
                D::fail('მოქმედება არასწორია');
            }
            $next['state'] = $b['action'] === 'comment' ? ($c['state'] ?? 'needs') : 'investigating';
            unset($next['statusReview']);
        } else { // verify
            if ($s['version'] !== ($b['version'] ?? null)) {
                D::fail('ჩანაწერი შეიცვალა', 409);
            }
            if (empty($s['closedAt']) || D::stagesHaveIssues($s)) {
                D::fail('ჯერ დაასრულეთ სმენა და დააზუსტეთ უზუსტობა');
            }
            $s['adminReview'] = ['signature' => D::reviewSignature($s), 'shiftVersion' => $s['version'], 'at' => D::now(), 'actorName' => $actor['displayName']];
            $this->store->saveShift($s);
            $next['state'] = 'verified';
            unset($next['statusReview']);
        }
        $stBefore = $this->stOf($s, $c, false);
        $saved = $this->store->putRecord($next);
        $this->managerEvent($s, $path === 'review-status' ? 'შემოწმების სტატუსი შეიცვალა' : ($path === 'verify' ? 'ჩანაწერი გადამოწმდა' : 'კომენტარი დაემატა'), $c, $saved, $comment,
            self::statusExtra($stBefore, $this->stOf($s, $saved)));
        return $saved;
    }

    // ─────────────── ორი დასტურით ცვლილებები ───────────────

    private function correctionContext(array $s, mixed $patch): array
    {
        $next = D::correctedShift($s, $patch);
        $this->unlocked($s);
        $this->unlocked($next);
        $this->unlocked(['branchId' => $next['branchId'], 'openedAt' => $next['closedAt']]);
        $neighbors = [];
        foreach (['previousHandoverId' => 'previous', 'nextShiftId' => 'next'] as $key => $kind) {
            if (empty($s[$key])) {
                continue;
            }
            $neighbor = $this->store->shift($s[$key], true);
            if (!$neighbor || $neighbor['branchId'] !== $s['branchId']) {
                D::fail('სმენების კავშირი არასწორია');
            }
            $this->unlocked($neighbor);
            if (($kind === 'previous' && D::ms($neighbor['closedAt']) > D::ms($next['openedAt'])) || ($kind === 'next' && D::ms($next['closedAt']) > D::ms($neighbor['openedAt']))) {
                D::fail('თარიღი მეზობელ სმენას გადაფარავს');
            }
            $neighbors[] = ['kind' => $kind, 'shift' => $neighbor];
        }
        return ['next' => $next, 'neighbors' => $neighbors];
    }

    private function replaceShift(array $old, array $next, string $action, string $comment): void
    {
        $next['version'] = $old['version'] + 1;
        $c = $this->store->record('case:' . $old['id']);
        $from = $this->stOf($old, $c, false);
        $to = $this->stOf($next, $c, false);
        $this->store->saveShift($next);
        $this->store->addEvent($old['id'], $this->access->actor(), $action, $old, $next, $comment, $from !== $to ? self::statusExtra($from, $to) : []);
    }

    public function propose(array $b): array
    {
        $this->access->requireManager();
        $actor = $this->access->actor();
        $type = $b['type'] ?? null;
        $comment = $type === 'exception' && trim((string) ($b['comment'] ?? '')) === '' ? 'მენეჯერმა დახურა სმენა' : D::text($b['comment'] ?? '');
        if (!in_array($type, ['resolve', 'adjustment', 'exception', 'recovery', 'reopen', 'correction'], true)) {
            D::fail('ცვლილების ტიპი არასწორია');
        }
        $branchId = $b['branchId'] ?? null;
        $s = null;
        $correction = null;
        if ($type === 'reopen') {
            if (!preg_match('/^20\d{2}-(0[1-9]|1[0-2])$/', (string) ($b['month'] ?? ''))) {
                D::fail('აირჩიეთ სწორი თვე');
            }
            $target = $this->store->record('period:' . $branchId . ':' . $b['month']);
            if (empty($target['closed'])) {
                D::fail('თვე არ არის დახურული');
            }
        } else {
            $s = $this->getShift($b['shiftId'] ?? null);
            $branchId = $s['branchId'];
            $this->unlocked($s);
            $target = $this->store->record('case:' . $s['id']);
            if ($type === 'exception' && !empty($s['closedAt'])) {
                D::fail('სმენა უკვე დასრულებულია');
            }
            if ($type === 'adjustment' && empty($s['closedAt'])) {
                D::fail('შესწორება გამოიყენეთ დასრულებულ სმენაზე');
            }
        }
        $outcome = ($b['outcome'] ?? null) ?: 'other';
        if (!in_array($outcome, ['counting', 'technical', 'documents', 'unexplained', 'other'], true)) {
            D::fail('აირჩიეთ განხილვის შედეგი');
        }
        $amount = $b['amount'] ?? null;
        if ($type === 'adjustment' && (!D::isSafeInt($amount) || !$amount || abs($amount) > 100000000)) {
            D::fail('შესწორების თანხა არასწორია');
        }
        if ($type === 'recovery') {
            if (empty($s['exceptionClosed'])) {
                D::fail('ნაშთის აღდგენას სჭირდება გამონაკლისით დახურული სმენა და 14 ნომინალი');
            }
            D::counts($b['counts'] ?? null);
        }
        if ($type === 'correction') {
            if ($s['version'] !== ($b['shiftVersion'] ?? null)) {
                D::fail('სმენა შეიცვალა', 409);
            }
            $result = $this->correctionContext($s, $b['patch'] ?? null);
            $correction = ['patch' => $b['patch'], 'before' => $s, 'after' => $result['next'],
                'neighbors' => array_map(fn ($n) => ['id' => $n['shift']['id'], 'version' => $n['shift']['version']], $result['neighbors'])];
        }
        $approval = $this->store->putRecord(['id' => 'approval:' . D::uuid(), 'kind' => 'approval', 'branchId' => $branchId, 'type' => $type, 'correction' => $correction,
            'counts' => $type === 'recovery' ? $b['counts'] : null, 'shiftId' => $s['id'] ?? null, 'month' => $type === 'reopen' ? $b['month'] : null,
            'amount' => $type === 'adjustment' ? $amount : 0, 'outcome' => $outcome, 'comment' => $comment, 'state' => 'pending',
            'requestedBy' => $actor['userId'], 'requestedName' => $actor['displayName'], 'targetVersion' => $target['version'] ?? 0,
            'shiftVersion' => $s['version'] ?? null, 'requestedAt' => D::now()]);
        $this->audit($s['id'] ?? null, 'მეორე დასტურის მოთხოვნა', null, $approval, $comment);
        // ღია სმენის დახურვა მენეჯერის გადაწყვეტილებაა ნებისმიერ დროს: სრულდება მაშინვე, ისტორიაში მისი სახელით
        if ($type === 'exception') {
            return $this->decide(['id' => $approval['id'], 'version' => $approval['version'], 'decision' => 'approved', 'comment' => 'მენეჯერმა დახურა სმენა'], true);
        }
        // ერთადერთი მენეჯერი მეორე დასტურს ვერავისგან მიიღებს — მოთხოვნა მაშინვე დასტურდება
        if ($type !== 'correction' && $this->soleManager() && ($s['employeeId'] ?? null) !== $actor['userId']) {
            return $this->decide(['id' => $approval['id'], 'version' => $approval['version'], 'decision' => 'approved', 'comment' => 'ერთადერთი მენეჯერი — მეორე დასტური არ მოითხოვება']);
        }
        return $approval;
    }

    public function decide(array $b, bool $direct = false): array
    {
        $this->access->requireManager();
        $actor = $this->access->actor();
        $a = $this->store->record($b['id'] ?? null, true);
        if (!$a || $a['kind'] !== 'approval') {
            D::fail('მოთხოვნა ვერ მოიძებნა');
        }
        if ($a['state'] !== 'pending' || $a['version'] !== ($b['version'] ?? null)) {
            D::fail('მოთხოვნა უკვე განხილულია ან შეიცვალა', 409);
        }
        if ($a['requestedBy'] === $actor['userId'] && !$direct && !$this->soleManager()) {
            D::fail('საკუთარ მოთხოვნას ვერ დაადასტურებთ — საჭიროა მეორე მენეჯერის დასტური.', 403);
        }
        $decision = $b['decision'] ?? null;
        if (!in_array($decision, ['approved', 'rejected'], true)) {
            D::fail('აირჩიეთ გადაწყვეტილება');
        }
        $comment = D::text(($b['comment'] ?? '') ?: ($decision === 'approved' ? 'გადამოწმებულია და დადასტურებულია' : 'მოთხოვნა უარყოფილია'));

        if ($decision === 'approved') {
            if ($a['type'] === 'reopen') {
                $p = $this->store->record('period:' . $a['branchId'] . ':' . $a['month'], true);
                if (empty($p['closed']) || $p['version'] !== $a['targetVersion']) {
                    D::fail('თვის სტატუსი შეიცვალა', 409);
                }
                $next = $this->store->putRecord(array_merge($p, ['closed' => false, 'reopenedBy' => $actor['userId'], 'reopenedAt' => D::now()]));
                $this->audit(null, 'თვე ხელახლა გაიხსნა', $p, $next, $comment);
            } else {
                $s = $this->getShift($a['shiftId']);
                $c = $this->store->record('case:' . $s['id'], true);
                // ღია სმენის დახურვა საკუთარ სმენაზეც შეიძლება; ფინანსური გადაწყვეტილება — არა
                if ($s['employeeId'] === $actor['userId'] && $a['type'] !== 'exception') {
                    D::fail('საკუთარი სმენის ფინანსურ გადაწყვეტილებას ვერ დაადასტურებთ', 403);
                }
                $this->unlocked($s);
                if (($c['version'] ?? 0) !== $a['targetVersion'] || $s['version'] !== $a['shiftVersion']) {
                    D::fail('სმენა ან განხილვა შეიცვალა. შექმენით ახალი მოთხოვნა.', 409);
                }
                if ($a['type'] === 'correction') {
                    $result = $this->correctionContext($s, $a['correction']['patch']);
                    foreach ($result['neighbors'] as $n) {
                        if (!D::some($a['correction']['neighbors'], fn ($old) => $old['id'] === $n['shift']['id'] && $old['version'] === $n['shift']['version'])) {
                            D::fail('მეზობელი სმენა შეიცვალა. შექმენით ახალი მოთხოვნა.', 409);
                        }
                    }
                    $attribution = ['requestedBy' => $a['requestedName'], 'approvedBy' => $actor['displayName'], 'at' => D::now()];
                    $next = $result['next'];
                    $next['lastCorrection'] = $attribution;
                    foreach ($result['neighbors'] as ['kind' => $kind, 'shift' => $neighbor]) {
                        $changed = null;
                        $oldRemain = $s['recoveryRemaining'] ?? $s['remaining'] ?? null;
                        $newRemain = $next['recoveryRemaining'] ?? $next['remaining'] ?? null;
                        if ($kind === 'next' && $oldRemain !== $newRemain) {
                            $changed = array_merge($neighbor, ['expected' => $newRemain, 'adminReview' => null]);
                            $changed['delta'] = D::handoverDelta($changed);
                            $next['outgoingMismatch'] = D::some($changed['delta'], fn ($n) => $n !== 0);
                        }
                        if ($kind === 'previous' && $s['opening'] !== $next['opening']) {
                            $changed = array_merge($neighbor, ['outgoingMismatch' => D::some($next['delta'] ?? null, fn ($n) => $n !== 0), 'adminReview' => null]);
                        }
                        if ($changed) {
                            $changed['lastCorrection'] = $attribution;
                            $this->replaceShift($neighbor, $changed, 'დაკავშირებული სმენის შედარება განახლდა', $a['comment']);
                        }
                    }
                    $next['correctionApprovalId'] = $a['id'];
                    $this->replaceShift($s, $next, 'ველები შესწორდა ორი დასტურით', $a['comment'] . ' · ' . $comment);
                    if (($c['state'] ?? null) === 'investigating' && !D::stagesHaveIssues($next)) {
                        $this->store->putRecord(array_merge($c, ['state' => 'corrected', 'dueAt' => null, 'lastComment' => $a['comment'], 'correctedAt' => D::now(), 'correctedBy' => $actor['displayName']]));
                    }
                } elseif (in_array($a['type'], ['exception', 'recovery'], true)) {
                    if ($a['type'] === 'exception' && !empty($s['closedAt'])) {
                        D::fail('სმენა უკვე დასრულებულია');
                    }
                    $next = $a['type'] === 'exception'
                        ? array_merge($s, ['closedAt' => D::now(), 'closing' => null, 'withdrawn' => null, 'remaining' => null, 'exceptionClosed' => true, 'comments' => array_merge($s['comments'] ?? [], ['exception' => $a['comment']])])
                        : array_merge($s, ['recoveryRemaining' => $a['counts'], 'recoveryConfirmedBy' => $actor['userId'], 'recoveryConfirmedAt' => D::now()]);
                    $this->replaceShift($s, $next, $a['type'] === 'recovery' ? 'ნაშთი აღდგენილია ორი დასტურით' : 'გამონაკლისით დასრულება', $comment);
                } else {
                    $next = $this->store->putRecord(array_merge($c ?? [], ['id' => 'case:' . $s['id'], 'kind' => 'case', 'branchId' => $s['branchId'], 'shiftId' => $s['id'],
                        'state' => $a['type'] === 'resolve' ? 'resolved' : ($c['state'] ?? 'needs'), 'reviewedShiftVersion' => $s['version'], 'reviewedSignature' => D::reviewSignature($s),
                        'outcome' => $a['outcome'], 'resolution' => $a['comment'], 'adjustment' => ($c['adjustment'] ?? 0) + ($a['type'] === 'adjustment' ? $a['amount'] : 0),
                        'approvedBy' => $actor['userId'], 'approvedAt' => D::now()]));
                    $this->audit($s['id'], $a['type'] === 'resolve' ? 'განხილვა დასრულდა' : 'შესწორება დადასტურდა', $c, $next, $comment);
                }
            }
        }
        $next = $this->store->putRecord(array_merge($a, ['state' => $decision, 'decidedBy' => $actor['userId'], 'decidedName' => $actor['displayName'], 'decidedAt' => D::now(), 'decisionComment' => $comment]));
        $this->audit($a['shiftId'] ?? null, 'მოთხოვნის გადაწყვეტილება', $a, $next, $comment);
        return $next;
    }

    // ─────────────── მენეჯერის პირდაპირი ცვლილებები (ახალი ვერსია) ───────────────

    /** საერთო: სმენა + დახურული თვის შემოწმება (api.js-ში ეს ყველა ამ მოთხოვნისთვის ხდება) */
    private function managedShift(array $b): array
    {
        $this->access->requireManager();
        $s = $this->getShift($b['shiftId'] ?? null);
        $this->unlocked($s);
        return $s;
    }

    private static function reason(array $b, string $message, int $max = 0): string
    {
        $why = trim((string) ($b['comment'] ?? ''));
        if (mb_strlen($why) < 3 || ($max && mb_strlen($why) > $max)) {
            D::fail($message);
        }
        return $why;
    }

    private static function recalcDepositDue(array &$s): void
    {
        $cash = $s['receipts']['amounts']['cash'] ?? null;
        if (D::js($s['receipts']['completedAt'] ?? null) && D::isSafeInt($cash)) {
            $s['depositDue'] = max(0, $cash + D::opsNet($s)) / 100;
        }
    }

    /** POST control/edit — ველების შესწორება მენეჯერის მიერ (მეორე დასტურის გარეშე), მეზობელი სმენების შედარება ახლდება */
    public function edit(array $b): array
    {
        $s = $this->managedShift($b);
        if ($s['version'] !== ($b['version'] ?? null)) {
            D::fail('ჩანაწერი შეიცვალა', 409);
        }
        $why = self::reason($b, 'მიუთითეთ შეცვლის მიზეზი', 4000);
        $stFrom = $this->stOf($s);
        $changed = D::js($s['closedAt'] ?? null)
            ? D::correctedShift($s, $b['patch'] ?? null, ['keepDeposit' => ($b['keepDeposit'] ?? true) !== false])
            : D::editedOpenShift($s, $b['patch'] ?? null);
        $this->unlocked($changed);
        $neighbors = [];
        foreach (['previousHandoverId' => 'previous', 'nextShiftId' => 'next'] as $key => $kind) {
            if (empty($s[$key])) {
                continue;
            }
            $n = $this->store->shift($s[$key], true);
            if (!$n || $n['branchId'] !== $s['branchId']) {
                continue;
            }
            $this->unlocked($n);
            $neighbors[] = ['kind' => $kind, 'shift' => $n];
        }
        $actor = $this->access->actor();
        $attribution = ['requestedBy' => $actor['displayName'], 'approvedBy' => null, 'direct' => true, 'at' => D::now()];
        $changed['lastCorrection'] = $attribution;
        $remain = fn (array $x) => ($x['recoveryRemaining'] ?? null) ?: ($x['remaining'] ?? null);
        $touched = [];
        foreach ($neighbors as ['kind' => $kind, 'shift' => $n]) {
            $upd = null;
            $linked = null;
            if ($kind === 'next' && json_encode($remain($s)) !== json_encode($remain($changed))) {
                $upd = array_merge($n, ['expected' => $remain($changed), 'adminReview' => null]);
                $upd['delta'] = D::handoverDelta($upd);
                $changed['outgoingMismatch'] = D::some($upd['delta'], fn ($v) => $v !== 0);
                $linked = ['shiftId' => $s['id'], 'employeeName' => $s['employeeName'] ?? null, 'openedAt' => $s['openedAt'], 'label' => 'წინა სმენის დატოვებული თანხა',
                    'from' => D::total($remain($s)), 'to' => D::total($remain($changed))];
            }
            if ($kind === 'previous' && json_encode($s['opening'] ?? null) !== json_encode($changed['opening'] ?? null)) {
                $upd = array_merge($n, ['outgoingMismatch' => D::some($changed['delta'] ?? null, fn ($v) => $v !== 0), 'adminReview' => null]);
                $linked = ['shiftId' => $s['id'], 'employeeName' => $s['employeeName'] ?? null, 'openedAt' => $s['openedAt'], 'label' => 'შემდეგი სმენის ჩაბარებული თანხა',
                    'from' => D::total($s['opening'] ?? null), 'to' => D::total($changed['opening'] ?? null)];
            }
            if ($upd) {
                $upd['lastCorrection'] = $attribution;
                $upd['version'] = $n['version'] + 1;
                $this->store->saveShift($upd);
                $touched[] = $upd['id'];
                $this->managerEvent($n, 'დაკავშირებული სმენის შედარება განახლდა', $n, $upd, $why,
                    self::statusExtra($this->stOf($n), $this->stOf($upd)) + ['linked' => $linked]);
            }
        }
        $changed['version'] = $s['version'] + 1;
        $this->store->saveShift($changed);
        $this->managerEvent($s, 'ველები შესწორდა მენეჯერის მიერ', $s, $changed, $why, self::statusExtra($stFrom, $this->stOf($changed)));
        return ['ok' => true, 'shift' => D::present($changed), 'updatedNeighbors' => $touched];
    }

    /** POST control/cash-move — სალაროს შევსება / სალაროდან გამოტანა მენეჯერის მიერ */
    public function cashMove(array $b): array
    {
        $s = $this->managedShift($b);
        if ($s['version'] !== ($b['version'] ?? null)) {
            D::fail('ჩანაწერი შეიცვალა', 409);
        }
        $kind = $b['kind'] ?? null;
        $amount = $b['amount'] ?? null;
        if (!in_array($kind, ['addition', 'withdrawal'], true) || !D::isSafeInt($amount) || $amount <= 0 || $amount > 100000000) {
            D::fail('თანხა ან მოქმედება არასწორია');
        }
        $why = self::reason($b, 'მიუთითეთ მიზეზი');
        // გამოსატანი თანხა ვერ აღემატება იმას, რაც ამ სმენაში სალაროში შეიძლებოდა ყოფილიყო
        $cash = $s['receipts']['amounts']['cash'] ?? null;
        $available = max((D::total($s['opening'] ?? null) ?? 0) + (D::isSafeInt($cash) ? $cash : 0) + D::opsNet($s),
            D::total(D::js($s['closedAt'] ?? null) ? ($s['closing'] ?? null) : ($s['counted'] ?? null)) ?? 0);
        if ($kind === 'withdrawal' && $amount > $available) {
            D::fail('გამოსატანი თანხა სალაროში არსებულზე მეტია. მაქსიმუმ ' . D::money($available) . ' ₾.');
        }
        $stFrom = $this->stOf($s);
        $before = ['operations' => $s['operations'] ?? [], 'depositDue' => $s['depositDue'] ?? null];
        $actor = $this->access->actor();
        $s['operations'] = $s['operations'] ?? [];
        $s['operations'][] = ['id' => is_string($b['requestId'] ?? null) && strlen($b['requestId']) <= 100 ? $b['requestId'] : D::uuid(), 'kind' => $kind, 'amount' => $amount,
            'comment' => D::text($why), 'at' => D::now(), 'by' => $actor['displayName'], 'byId' => $actor['userId'], 'manager' => true];
        self::recalcDepositDue($s);
        $s['adminReview'] = null;
        $s['lastCorrection'] = ['requestedBy' => $actor['userId'], 'approvedBy' => null, 'direct' => true];
        $s['version']++;
        $this->store->saveShift($s);
        $this->managerEvent($s, $kind === 'addition' ? 'სალაროს შევსება მენეჯერის მიერ' : 'სალაროდან გამოტანა მენეჯერის მიერ', $before,
            ['operations' => $s['operations'], 'depositDue' => $s['depositDue'] ?? null], $why, self::statusExtra($stFrom, $this->stOf($s)));
        return ['ok' => true, 'shift' => D::present($s)];
    }

    /** POST control/cash-move-cancel — მენეჯერის შევსების / გამოტანის გაუქმება */
    public function cashMoveCancel(array $b): array
    {
        $s = $this->managedShift($b);
        if ($s['version'] !== ($b['version'] ?? null)) {
            D::fail('ჩანაწერი შეიცვალა', 409);
        }
        $op = null;
        foreach ($s['operations'] ?? [] as $o) {
            if (($o['id'] ?? null) === ($b['operationId'] ?? null)) {
                $op = $o;
                break;
            }
        }
        if (!$op || empty($op['manager'])) {
            D::fail('გასაუქმებელი ჩანაწერი ვერ მოიძებნა', 404);
        }
        $why = self::reason($b, 'მიუთითეთ გაუქმების მიზეზი');
        $stFrom = $this->stOf($s);
        $before = ['operations' => $s['operations'], 'depositDue' => $s['depositDue'] ?? null];
        $s['operations'] = array_values(array_filter($s['operations'], fn ($o) => ($o['id'] ?? null) !== $op['id']));
        self::recalcDepositDue($s);
        $actor = $this->access->actor();
        $s['adminReview'] = null;
        $s['lastCorrection'] = ['requestedBy' => $actor['userId'], 'approvedBy' => null, 'direct' => true];
        $s['version']++;
        $this->store->saveShift($s);
        $this->managerEvent($s, $op['kind'] === 'addition' ? 'სალაროს შევსება გაუქმდა' : 'სალაროდან გამოტანა გაუქმდა', $before,
            ['operations' => $s['operations'], 'depositDue' => $s['depositDue'] ?? null], D::text($why), self::statusExtra($stFrom, $this->stOf($s)) + ['cancelled' => $op]);
        return ['ok' => true, 'shift' => D::present($s)];
    }

    /** POST control/photo-add — მენეჯერი ამატებს ჩეკის / ჩარიცხვის ქვითრის ფოტოს. თანამშრომლის ფოტოები უცვლელია */
    public function photoAdd(array $b): array
    {
        $s = $this->managedShift($b);
        if ($s['version'] !== ($b['version'] ?? null)) {
            D::fail('ჩანაწერი შეიცვალა', 409);
        }
        $category = (string) ($b['category'] ?? '');
        if (!in_array($category, ['cash', 'tbc', 'bog', 'deposit'], true)) {
            D::fail('ფოტოს კატეგორია არასწორია');
        }
        $s['receipts'] = $s['receipts'] ?? ['amounts' => ['cash' => null, 'tbc' => null, 'bog' => null], 'comment' => '', 'photos' => [], 'completedAt' => null];
        $s['receipts']['photos'] = $s['receipts']['photos'] ?? [];
        if (count(array_filter($s['receipts']['photos'], fn ($p) => ($p['category'] ?? '') === $category && empty($p['deletedAt']))) >= 12) {
            D::fail('ერთ კატეგორიაში მაქსიმუმ 12 ფოტო');
        }
        [$mime, $binary] = EmployeeWorkflow::decodeImage($b['data'] ?? null, ['image/jpeg', 'image/png', 'image/webp'], 2097152);
        $stFrom = $this->stOf($s);
        $actor = $this->access->actor();
        $fid = D::uuid();
        $path = 'cash/shifts/' . $s['id'] . '/manager-' . $fid . '.' . ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$mime];
        $this->store->putFile($fid, $path, $binary, $mime, $s['id'], $s['employeeId']);
        $s['receipts']['photos'][] = ['id' => $fid, 'category' => $category, 'phase' => 'receipt-' . $category, 'objectKey' => $path, 'mime' => $mime,
            'name' => $category === 'deposit' ? 'ჩარიცხვის ქვითარი' : 'ჩეკის ფოტო', 'at' => D::now(), 'actorId' => $actor['userId'], 'manager' => true, 'by' => $actor['displayName']];
        $s['adminReview'] = null;
        $s['version']++;
        $this->store->saveShift($s);
        $this->managerEvent($s, $category === 'deposit' ? 'მენეჯერმა ჩარიცხვის ქვითრის ფოტო დაამატა' : 'მენეჯერმა ჩეკის ფოტო დაამატა', null,
            ['category' => $category, 'mime' => $mime], mb_substr(trim((string) ($b['comment'] ?? '')), 0, 4000), self::statusExtra($stFrom, $this->stOf($s)));
        return ['ok' => true, 'shift' => D::present($s), 'fileId' => $fid];
    }

    /** POST control/finish — მენეჯერი ასრულებს ჩარიცხვის ეტაპს (თანამშრომლის მაგივრად) */
    public function finish(array $b): array
    {
        $s = $this->managedShift($b);
        if (!D::js($s['closedAt'] ?? null)) {
            D::fail('სმენა ჯერ დახურული არ არის', 409);
        }
        if (!(D::total($s['withdrawn'] ?? null) > 0)) {
            D::fail('ჩასარიცხი თანხა არ არის', 409);
        }
        if (D::js($s['depositCompletedAt'] ?? null)) {
            return ['ok' => true, 'shift' => D::present($s)];
        }
        if ($s['version'] !== ($b['version'] ?? null)) {
            D::fail('ჩანაწერი შეიცვალა', 409);
        }
        $stFrom = $this->stOf($s);
        $actor = $this->access->actor();
        $s['depositCompletedAt'] = D::now();
        $s['depositCompletedBy'] = ['id' => $actor['userId'], 'name' => $actor['displayName'], 'role' => 'manager'];
        $s['version']++;
        $this->store->saveShift($s);
        $this->managerEvent($s, 'მენეჯერმა ჩარიცხვის ეტაპი დაასრულა', ['depositCompletedAt' => null], ['depositCompletedAt' => $s['depositCompletedAt']],
            D::text(($b['comment'] ?? '') ?: 'მიმდინარე საქმე დასრულდა მენეჯერის მიერ'), self::statusExtra($stFrom, $this->stOf($s)));
        return ['ok' => true, 'shift' => D::present($s)];
    }

    // ─────────────── ბანკის დასტური / თვის დახურვა ───────────────

    public function bank(array $b): array
    {
        $this->access->requireManager();
        $actor = $this->access->actor();
        $s = $this->getShift($b['shiftId'] ?? null);
        $this->unlocked($s);
        if (empty($s['closedAt']) || empty($s['withdrawn'])) {
            D::fail('ჯერ დაასრულეთ სმენა');
        }
        if ($s['employeeId'] === $actor['userId']) {
            D::fail('საკუთარ ჩარიცხვას დამოუკიდებლად ვერ დაადასტურებთ', 403);
        }
        if ($s['version'] !== ($b['version'] ?? null)) {
            D::fail('სმენა შეიცვალა', 409);
        }
        if (!empty($s['bankConfirmation'])) {
            D::fail('ჩარიცხვა უკვე დადასტურებულია');
        }
        if (($b['amount'] ?? null) !== D::total($s['withdrawn'])) {
            D::fail('თანხა არ ემთხვევა გატანილ თანხას');
        }
        $before = $s;
        D::preserveReview($s);
        $s['bankConfirmation'] = ['amount' => $b['amount'], 'reference' => D::text($b['reference'] ?? '', 3, 150), 'at' => D::now(), 'actorId' => $actor['userId'], 'actorName' => $actor['displayName'], 'method' => 'manual'];
        $s['version']++;
        $this->store->saveShift($s);
        $this->audit($s['id'], 'მენეჯერმა ჩარიცხვა ხელით დაადასტურა', $before, $s, D::text(($b['comment'] ?? '') ?: 'მენეჯერმა ჩარიცხვა ხელით დაადასტურა'));
        return ['shift' => D::present($s)];
    }

    public function period(array $b): array
    {
        $this->access->requireOwner();
        $actor = $this->access->actor();
        $month = (string) ($b['month'] ?? '');
        $branchId = (string) ($b['branchId'] ?? '');
        if (!preg_match('/^20\d{2}-(0[1-9]|1[0-2])$/', $month)) {
            D::fail('აირჩიეთ სწორი თვე');
        }
        if ($month >= substr(D::localDate(D::now()), 0, 7)) {
            D::fail('მიმდინარე ან მომავალი თვე ჯერ ვერ დაიხურება');
        }
        if (!$this->store->branch($branchId)) {
            D::fail('ობიექტი ვერ მოიძებნა');
        }
        $this->store->lockBranch($branchId);
        $p = $this->store->record('period:' . $branchId . ':' . $month, true);
        if (!empty($p['closed'])) {
            D::fail('თვე უკვე დახურულია');
        }
        $rows = $this->store->branchMonthShifts($branchId, $month, true);
        if (!$rows) {
            D::fail('ამ თვეში სმენები არ არის');
        }
        $cases = $this->store->casesFor(array_column($rows, 'id'));
        $blocked = array_filter($rows, function ($s) use ($cases) {
            $a = D::analyze($s, $cases[$s['id']] ?? null);
            return empty($s['closedAt']) || (D::total($s['withdrawn'] ?? null) > 0 && empty($s['depositCompletedAt'])) || D::some($a['reasons'], fn ($r) => $r['code'] === 'bank')
                || (!$a['clarified'] && $a['status'] !== 'resolved' && ($a['hasIssue'] || D::some($a['reasons'], fn ($r) => $r['code'] !== 'handover-pending')));
        });
        if ($blocked) {
            D::fail(count($blocked) . ' სმენას დასრულება, შემოწმება ან ბანკის დასტური სჭირდება');
        }
        if ($this->store->pendingApprovalExists($branchId, array_column($rows, 'id'))) {
            D::fail('ჯერ განიხილეთ მოლოდინში მყოფი მოთხოვნები');
        }
        $next = $this->store->putRecord(['id' => 'period:' . $branchId . ':' . $month, 'kind' => 'period', 'branchId' => $branchId, 'month' => $month, 'closed' => true,
            'closedBy' => $actor['userId'], 'closedAt' => D::now(), 'shiftCount' => count($rows)]);
        $this->audit(null, 'თვე დაიხურა', $p, $next, D::text(($b['comment'] ?? '') ?: 'ადმინისტრატორმა დახურა შემოწმებული თვე'));
        return $next;
    }

    // ─────────────── ობიექტები / თანამშრომლები / ხურდა ───────────────

    public function branch(array $b): array
    {
        $this->access->requireOwner();
        if (!empty($b['requestId']) && ($existing = $this->store->branchByRequest((string) $b['requestId']))) {
            return $existing;
        }
        $branch = ['id' => 'branch-' . D::uuid(), 'name' => D::text($b['name'] ?? '', 2, 160), 'requestId' => $b['requestId'] ?? null];
        $this->store->insertBranch($branch);
        $this->audit(null, 'ობიექტი დაემატა', null, $branch);
        return ['id' => $branch['id'], 'name' => $branch['name']];
    }

    public function staff(array $b): array
    {
        $this->access->requireOwner();
        $target = $this->store->employee($b['id'] ?? null, true) ?? D::fail('თანამშრომელი ვერ მოიძებნა', 404);
        if ($target['access_version'] !== ($b['version'] ?? null)) {
            D::fail('განაახლეთ ჩანაწერი', 409);
        }
        $branchId = ($b['branchId'] ?? null) ?: ($target['branch_id'] ?: $target['requested_branch_id']);
        $status = ($b['status'] ?? null) ?: $target['status'];
        $role = ($b['role'] ?? null) ?: $target['role'];
        if ($branchId !== $target['branch_id'] && $this->store->employeeHasOpenShift($target['id'])) {
            D::fail('ობიექტის შეცვლამდე დაასრულეთ მიმდინარე სმენა', 409);
        }
        if (!$this->store->branch($branchId) || !in_array($status, ['active', 'suspended', 'pending'], true) || !in_array($role, ['employee', 'manager', 'reviewer'], true)) {
            D::fail('მონაცემები არასწორია');
        }
        $before = $target;
        $target['branch_id'] = $branchId;
        $target['status'] = $status;
        $target['role'] = $role;
        $target['phone'] = D::normalizePhone(array_key_exists('phone', $b) ? $b['phone'] : $target['phone']);
        $target['access_version']++;
        $this->store->saveEmployee($target);
        $this->audit(null, 'თანამშრომლის წვდომა შეიცვალა', $before, $target, (string) ($b['comment'] ?? ''));
        return ['ok' => true];
    }

    public function floatPolicy(array $b): array
    {
        $this->access->requireOwner();
        if (!$this->store->branch($b['branchId'] ?? null)) {
            D::fail('ობიექტი ვერ მოიძებნა');
        }
        $policy = D::floatPolicy(is_array($b['policy'] ?? null) ? $b['policy'] : []);
        $old = $this->store->record('float:' . $b['branchId'], true);
        if (($old['version'] ?? 0) !== (($b['version'] ?? 0) ?: 0)) {
            D::fail('განაახლეთ ჩანაწერი', 409);
        }
        $next = $this->store->putRecord(['id' => 'float:' . $b['branchId'], 'kind' => 'float-policy', 'branchId' => $b['branchId'], 'policy' => $policy]);
        $this->audit(null, 'ხურდის მინიმუმი შეიცვალა', $old, $next, (string) ($b['comment'] ?? ''));
        return $next;
    }

    public function auditLog(array $q): array
    {
        $this->access->requireManager();
        $index = (string) ($q['page'] ?? '0');
        if (!preg_match('/^\d{1,6}$/', $index)) {
            D::fail('გვერდის ნომერი არასწორია');
        }
        $month = D::monthValue($q['month'] ?? substr(D::localDate(D::now()), 0, 7));
        $page = $this->store->eventsPage((int) $index, 50, $month);
        $page['events'] = array_map(fn ($e) => array_merge($this->auditedActor($e), ['source' => CashStore::employeeEvent($e) ? 'employee' : 'manager']), $page['events']);
        return $page;
    }

    // ─────────────── სარეზერვო ასლი (მონაცემთა JSON ექსპორტი) ───────────────

    public function backupCreate(array $b): array
    {
        $this->access->requireOwner();
        $id = !empty($b['automatic']) ? 'backup:auto-' . D::localDate(D::now()) : 'backup:' . D::uuid();
        if ($existing = $this->store->record($id)) {
            return $existing;
        }
        $tables = ['branches' => $this->store->branches(), 'employees' => $this->store->employees(), 'shifts' => $this->store->allShiftsForBackup(),
            'records' => $this->store->allRecordsForBackup()];
        $snapshot = ['format' => 'giftoy-laravel-cash-v1', 'createdAt' => D::now(), 'tables' => $tables, 'auditEvents' => $this->store->eventCountForBackup(), 'photoFiles' => $this->store->fileCount()];
        $raw = CashStore::encode($snapshot);
        $path = 'cash/backups/' . str_replace(':', '-', $id) . '.json';
        $this->store->putBackup($path, $raw);
        $record = $this->store->putRecord(['id' => $id, 'kind' => 'backup', 'branchId' => null, 'createdAt' => $snapshot['createdAt'], 'digest' => hash('sha256', $raw), 'path' => $path,
            'rowCounts' => array_map('count', $tables), 'photoCount' => $snapshot['photoFiles'], 'verified' => true]);
        $this->audit(null, 'სარეზერვო ასლი შეიქმნა', null, ['id' => $id, 'digest' => $record['digest']], 'მონაცემთა JSON ასლი სერვერზე; ფოტოები და ისტორია DB/ფაილების საერთო backup-ით ინახება.');
        return $record;
    }

    /** @return array{0:array,1:string} [record, raw json] */
    public function backupRead(?string $id): array
    {
        $this->access->requireOwner();
        $r = $this->store->record($id);
        if (!$r || $r['kind'] !== 'backup') {
            D::fail('ასლი ვერ მოიძებნა', 404);
        }
        $raw = $this->store->getBackup($r['path'] ?? '') ?? D::fail('ასლის ფაილი ვერ მოიძებნა', 404);
        if (!hash_equals($r['digest'], hash('sha256', $raw))) {
            D::fail('ასლის მთლიანობის შემოწმება ვერ შესრულდა');
        }
        return [$r, $raw];
    }

    public function backupCheck(array $b): array
    {
        [$r] = $this->backupRead($b['id'] ?? null);
        return ['ok' => true, 'format' => 'giftoy-laravel-cash-v1', 'complete' => true, 'omittedTables' => [], 'rowCounts' => $r['rowCounts'], 'photos' => $r['photoCount'], 'checkedAt' => D::now()];
    }

    /** v44: ძველ ჩანაწერებში „შემდეგმა თანამშრომელმა ჩაიბარა“ წინა თანამშრომლის სახელით იწერებოდა — ჩვენება შემცვლელის სახელით */
    private function auditedActor(array $e, ?array $successor = null): array
    {
        if ($e['action'] !== 'შემდეგმა თანამშრომელმა ჩაიბარა' || empty($e['after']['nextShiftId'])) {
            return $e;
        }
        $successor = ($successor && $successor['id'] === $e['after']['nextShiftId']) ? $successor : $this->store->shift($e['after']['nextShiftId']);
        if (!$successor || ($successor['previousHandoverId'] ?? null) !== $e['shift_id'] || $successor['employeeId'] !== $e['actor_id'] || $successor['employeeName'] === $e['actor_name']) {
            return $e;
        }
        $e['actor_name'] = $successor['employeeName'];
        return $e;
    }

    /** რომელი ჩანაწერები აკლია ბაზას ასლთან შედარებით (არსებული არასოდეს გადაიწერება) */
    private function restoreDiff(array $snapshot): array
    {
        $live = $this->store->snapshotTables();
        $missing = [];
        $differences = 0;
        foreach (['branches', 'employees', 'shifts', 'records'] as $table) {
            $current = [];
            foreach ($live[$table] as $row) {
                $current[$row['id']] = $row;
            }
            foreach ($snapshot['tables'][$table] ?? [] as $row) {
                if (!isset($row['id'])) {
                    continue;
                }
                if (!isset($current[$row['id']])) {
                    $missing[] = ['table' => $table, 'row' => $row];
                } elseif (CashStore::encode($current[$row['id']]) !== CashStore::encode($row)) {
                    $differences++;
                }
            }
        }
        return [$missing, $differences];
    }

    public function restorePlan(array $b): array
    {
        [$r, $raw] = $this->backupRead($b['id'] ?? null);
        [$missing, $differences] = $this->restoreDiff(CashStore::decode($raw));
        return ['digest' => $r['digest'], 'missing' => array_map(fn ($m) => ['table' => $m['table'], 'id' => $m['row']['id']], $missing), 'differences' => $differences, 'policy' => 'missing-only'];
    }

    public function restore(array $b): array
    {
        [$r, $raw] = $this->backupRead($b['id'] ?? null);
        if (($b['digest'] ?? null) !== $r['digest']) {
            D::fail('ასლის საკონტროლო მნიშვნელობა არ ემთხვევა');
        }
        [$missing, $differences] = $this->restoreDiff(CashStore::decode($raw));
        if (count($missing) > 500) {
            D::fail('500-ზე მეტი ჩანაწერის აღდგენას სჭირდება პროგრამისტი');
        }
        $comment = D::text($b['comment'] ?? '');
        // ჯერ ობიექტები და თანამშრომლები, მერე სმენები და ჩანაწერები
        usort($missing, fn ($x, $y) => array_search($x['table'], ['branches', 'employees', 'shifts', 'records']) <=> array_search($y['table'], ['branches', 'employees', 'shifts', 'records']));
        foreach ($missing as $m) {
            $this->store->insertMissing($m['table'], $m['row']);
        }
        $this->audit(null, 'დაკარგული ჩანაწერები აღდგა ასლიდან', null, ['restored' => count($missing), 'existingPreserved' => $differences, 'backup' => $r['id']], $comment);
        return ['ok' => true, 'restored' => count($missing), 'existingPreserved' => $differences];
    }
}
