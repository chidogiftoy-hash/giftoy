<?php

namespace App\Cash;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;

/**
 * მონაცემთა ბაზასთან და ფაილებთან მუშაობა.
 * სმენები/ჩანაწერები ინახება იმავე JSON დოკუმენტის ფორმით, რასაც frontend ელოდება.
 * ყველა ცვლილება სრულდება კონტროლერის DB::transaction()-ში; $lock=true იყენებს SELECT ... FOR UPDATE-ს.
 */
class CashStore
{
    private const JSON = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES;

    public static function encode(mixed $v): string
    {
        return json_encode($v, self::JSON | JSON_THROW_ON_ERROR);
    }

    public static function decode(?string $v): mixed
    {
        return $v === null ? null : json_decode($v, true, 512, JSON_THROW_ON_ERROR);
    }

    private static function dbTime(?string $iso): ?string
    {
        if (!$iso) {
            return null;
        }
        $ms = CashDomain::ms($iso);
        return gmdate('Y-m-d H:i:s', intdiv($ms, 1000)) . '.' . str_pad((string) ($ms % 1000), 3, '0', STR_PAD_LEFT);
    }

    /** თბილისის კალენდარული დღის დასაწყისი UTC-ში (DB-ის ფილტრისთვის) */
    public static function utcStartOfLocalDay(string $date): string
    {
        return gmdate('Y-m-d H:i:s', strtotime($date . ' 00:00:00 +04:00'));
    }

    // ───────────── ობიექტები (ფილიალები) ─────────────

    private static bool $stocksSynced = false;

    /**
     * giftoy.ge-ის ფილიალები (stocks) → სალაროს ობიექტები. ID = 'b{stocks.id}' (როგორც კარიერის მოდულში).
     * სახელი ახლდება stocks.title-დან; სალაროს პანელიდან დამატებული ობიექტები ('branch-...') უცვლელი რჩება.
     */
    public function syncStocks(): void
    {
        if (self::$stocksSynced || !config('cash.sync_stocks', true) || !Schema::hasTable('stocks')) {
            return;
        }
        self::$stocksSynced = true;
        $q = DB::table('stocks')->select('id', 'title');
        if (Schema::hasColumn('stocks', 'is_published')) {
            $q->where('is_published', 1);
        }
        $rows = $q->get()->map(fn ($r) => ['id' => 'b' . $r->id, 'name' => mb_substr((string) $r->title, 0, 160), 'created_at' => now(), 'updated_at' => now()])->all();
        if ($rows) {
            DB::table('cash_branches')->upsert($rows, ['id'], ['name', 'updated_at']);
        }
    }

    public function branches(): array
    {
        return DB::table('cash_branches')->orderBy('name')->get(['id', 'name'])
            ->map(fn ($r) => ['id' => $r->id, 'name' => $r->name])->all();
    }

    public function branch(mixed $id): ?array
    {
        if (!is_string($id) || $id === '') {
            return null;
        }
        $r = DB::table('cash_branches')->where('id', $id)->first(['id', 'name']);
        return $r ? ['id' => $r->id, 'name' => $r->name] : null;
    }

    /** ობიექტის სტრიქონის დაბლოკვა — ერთ სალაროზე ერთდროულად ორი სმენა ვერ გაიხსნება */
    public function lockBranch(string $id): void
    {
        DB::table('cash_branches')->where('id', $id)->lockForUpdate()->first();
    }

    public function branchByRequest(string $requestId): ?array
    {
        $r = DB::table('cash_branches')->where('request_id', $requestId)->first(['id', 'name']);
        return $r ? ['id' => $r->id, 'name' => $r->name] : null;
    }

    public function insertBranch(array $b): void
    {
        DB::table('cash_branches')->insert(['id' => $b['id'], 'name' => $b['name'], 'request_id' => $b['requestId'] ?? null, 'created_at' => now(), 'updated_at' => now()]);
    }

    // ───────────── თანამშრომლები ─────────────

    private function employeeRow(object $r): array
    {
        return ['id' => $r->id, 'user_id' => $r->user_id, 'name' => $r->name, 'email' => $r->email ?? '', 'phone' => $r->phone ?? '',
            'branch_id' => $r->branch_id, 'requested_branch_id' => $r->requested_branch_id, 'role' => $r->role,
            'status' => $r->status, 'access_version' => (int) $r->access_version];
    }

    public function employees(): array
    {
        return DB::table('cash_employees')->orderBy('name')->get()->map(fn ($r) => $this->employeeRow($r))->all();
    }

    public function employee(mixed $id, bool $lock = false): ?array
    {
        if (!is_string($id) || $id === '') {
            return null;
        }
        $q = DB::table('cash_employees')->where('id', $id);
        $r = $lock ? $q->lockForUpdate()->first() : $q->first();
        return $r ? $this->employeeRow($r) : null;
    }

    public function employeeByUser(int|string $userId): ?array
    {
        $r = DB::table('cash_employees')->where('user_id', $userId)->first();
        return $r ? $this->employeeRow($r) : null;
    }

    public function saveEmployee(array $e): void
    {
        $values = ['user_id' => $e['user_id'] ?? null, 'name' => $e['name'], 'email' => $e['email'] ?? null, 'phone' => ($e['phone'] ?? '') ?: null,
            'branch_id' => $e['branch_id'] ?? null, 'requested_branch_id' => $e['requested_branch_id'] ?? null, 'role' => $e['role'] ?? 'employee',
            'status' => $e['status'] ?? 'pending', 'access_version' => $e['access_version'] ?? 1, 'updated_at' => now()];
        if (DB::table('cash_employees')->where('id', $e['id'])->exists()) {
            DB::table('cash_employees')->where('id', $e['id'])->update($values);
        } else {
            DB::table('cash_employees')->insert(['id' => $e['id'], 'created_at' => now()] + $values);
        }
    }

    // ───────────── სმენები ─────────────

    private function shiftDoc(?object $r): ?array
    {
        return $r ? self::decode($r->data) : null;
    }

    public function shift(mixed $id, bool $lock = false): ?array
    {
        if (!is_string($id) || $id === '') {
            return null;
        }
        $q = DB::table('cash_shifts')->where('id', $id);
        return $this->shiftDoc($lock ? $q->lockForUpdate()->first() : $q->first());
    }

    /** ობიექტის სმენები, უახლესი პირველი */
    public function branchShifts(string $branchId, int $limit = 50): array
    {
        return DB::table('cash_shifts')->where('branch_id', $branchId)->orderByDesc('opened_at')->limit($limit)->get()
            ->map(fn ($r) => $this->shiftDoc($r))->all();
    }

    /** ობიექტში ამ სმენის შემდეგ ახალი სმენა ჯერ არ გახსნილა */
    public function isLatestInBranch(array $s): bool
    {
        return !DB::table('cash_shifts')->where('branch_id', $s['branchId'])->where('id', '!=', $s['id'])
            ->where('opened_at', '>', self::dbTime($s['openedAt']))->exists();
    }

    /** თანამშრომლის ღია სმენა (ნებისმიერ ობიექტზე) */
    public function openShiftOf(string $employeeId): ?array
    {
        $r = DB::table('cash_shifts')->whereNull('closed_at')->where('employee_id', $employeeId)->orderByDesc('opened_at')->first();
        return $r ? $this->shiftDoc($r) : null;
    }

    public function branchOccupied(string $branchId): bool
    {
        return DB::table('cash_shifts')->whereNull('closed_at')->where('branch_id', $branchId)->exists();
    }

    public function hasOpenShift(string $branchId, string $employeeId): bool
    {
        return DB::table('cash_shifts')->whereNull('closed_at')
            ->where(fn ($q) => $q->where('branch_id', $branchId)->orWhere('employee_id', $employeeId))->exists();
    }

    public function shiftByOpenRequest(string $employeeId, string $requestId): ?array
    {
        return $this->shiftDoc(DB::table('cash_shifts')->where('employee_id', $employeeId)->where('open_request_id', $requestId)->first());
    }

    /** დასრულებული სმენები, რომლებსაც ჩარიცხვის დასრულება აკლია */
    public function closedWithoutDeposit(string $employeeId): array
    {
        return DB::table('cash_shifts')->where('employee_id', $employeeId)->whereNotNull('closed_at')
            ->where('opened_at', '>=', now()->subDays(60))->orderByDesc('opened_at')->get()
            ->map(fn ($r) => $this->shiftDoc($r))
            ->filter(fn ($s) => CashDomain::total($s['withdrawn'] ?? null) > 0 && empty($s['depositCompletedAt']))->values()->all();
    }

    /** $from/$to — თბილისის თარიღები (Y-m-d), ორივე ჩათვლით */
    public function shiftsInRange(string $from, string $to): array
    {
        $end = gmdate('Y-m-d H:i:s', strtotime($to . ' 00:00:00 +04:00') + 86400);
        return DB::table('cash_shifts')->where('opened_at', '>=', self::utcStartOfLocalDay($from))->where('opened_at', '<', $end)
            ->orderBy('opened_at')->get()->map(fn ($r) => $this->shiftDoc($r))->all();
    }

    public function latestShiftDate(array $employees, array $branches): ?string
    {
        $q = DB::table('cash_shifts');
        if ($employees) {
            $q->whereIn('employee_id', $employees);
        }
        if ($branches) {
            $q->whereIn('branch_id', $branches);
        }
        $r = $q->max('opened_at');
        return $r ? CashDomain::localDate($r . 'Z') : null;
    }

    /** სმენის ID → თანამშრომლის სახელი (დაფაზე „ვისგან ჩაიბარა / ვის გადააბარა“) */
    public function shiftEmployeeNames(array $ids): array
    {
        if (!$ids) {
            return [];
        }
        $out = [];
        foreach (DB::table('cash_shifts')->whereIn('id', array_values(array_unique($ids)))->get(['id', 'data']) as $r) {
            $out[$r->id] = self::decode($r->data)['employeeName'] ?? null;
        }
        return $out;
    }

    /** ობიექტის სმენები თბილისის თვეში (YYYY-MM) */
    public function branchMonthShifts(string $branchId, string $month, bool $lock = false): array
    {
        $start = self::utcStartOfLocalDay($month . '-01');
        $end = gmdate('Y-m-d H:i:s', strtotime(date('Y-m-d', strtotime($month . '-01 +1 month')) . ' 00:00:00 +04:00'));
        $q = DB::table('cash_shifts')->where('branch_id', $branchId)->where('opened_at', '>=', $start)->where('opened_at', '<', $end);
        return ($lock ? $q->lockForUpdate() : $q)->get()->map(fn ($r) => $this->shiftDoc($r))->all();
    }

    public function employeeHasOpenShift(string $employeeId): bool
    {
        return DB::table('cash_shifts')->where('employee_id', $employeeId)->whereNull('closed_at')->exists();
    }

    public function saveShift(array $s): void
    {
        $values = ['employee_id' => $s['employeeId'], 'branch_id' => $s['branchId'], 'opened_at' => self::dbTime($s['openedAt']),
            'closed_at' => self::dbTime($s['closedAt'] ?? null), 'version' => $s['version'], 'open_request_id' => $s['openRequestId'] ?? null,
            'data' => self::encode($s), 'updated_at' => now()];
        if (DB::table('cash_shifts')->where('id', $s['id'])->exists()) {
            DB::table('cash_shifts')->where('id', $s['id'])->update($values);
        } else {
            DB::table('cash_shifts')->insert(['id' => $s['id'], 'created_at' => now()] + $values);
        }
    }

    public function allShiftsForBackup(): array
    {
        return DB::table('cash_shifts')->orderBy('opened_at')->get()->map(fn ($r) => $this->shiftDoc($r))->all();
    }

    // ───────────── ჩანაწერები (case / approval / period / float-policy / backup) ─────────────

    public function record(mixed $id, bool $lock = false): ?array
    {
        if (!is_string($id) || $id === '') {
            return null;
        }
        $q = DB::table('cash_records')->where('id', $id);
        $r = $lock ? $q->lockForUpdate()->first() : $q->first();
        return $r ? self::decode($r->data) : null;
    }

    /** putRecord: ვერსია +1, updatedAt; აბრუნებს შენახულს */
    public function putRecord(array $record): array
    {
        $old = $this->record($record['id']);
        $record['version'] = ($old['version'] ?? 0) + 1;
        $record['updatedAt'] = CashDomain::now();
        $values = ['kind' => $record['kind'], 'branch_id' => $record['branchId'] ?? null, 'shift_id' => $record['shiftId'] ?? null,
            'state' => isset($record['state']) && is_string($record['state']) ? $record['state'] : null, 'version' => $record['version'],
            'data' => self::encode($record), 'updated_at' => now()];
        if ($old) {
            DB::table('cash_records')->where('id', $record['id'])->update($values);
        } else {
            DB::table('cash_records')->insert(['id' => $record['id'], 'created_at' => now()] + $values);
        }
        return $record;
    }

    /** დაფისთვის: განხილვები მხოლოდ ნაჩვენები სმენების, დანარჩენი ყველა (ასლები snapshot-ის გარეშე) */
    public function dashboardRecords(array $shiftIds): array
    {
        $rows = DB::table('cash_records')
            ->where(fn ($q) => $q->where('kind', '!=', 'case')->orWhereIn('shift_id', $shiftIds ?: ['-']))
            ->where(fn ($q) => $q->where('kind', '!=', 'approval')->orWhere('state', 'pending')->orWhere('updated_at', '>=', now()->subDays(120)))
            ->orderBy('created_at')->get();
        return $rows->map(function ($r) {
            $d = self::decode($r->data);
            unset($d['snapshot']);
            return $d;
        })->all();
    }

    public function casesFor(array $shiftIds): array
    {
        if (!$shiftIds) {
            return [];
        }
        $out = [];
        foreach (DB::table('cash_records')->where('kind', 'case')->whereIn('shift_id', $shiftIds)->get() as $r) {
            $out[$r->shift_id] = self::decode($r->data);
        }
        return $out;
    }

    public function approvalsForShift(string $shiftId): array
    {
        return DB::table('cash_records')->where('kind', 'approval')->where('shift_id', $shiftId)->get()
            ->map(fn ($r) => self::decode($r->data))->all();
    }

    public function pendingApprovalExists(string $branchId, array $shiftIds): bool
    {
        return $shiftIds && DB::table('cash_records')->where('kind', 'approval')->where('state', 'pending')
            ->where('branch_id', $branchId)->whereIn('shift_id', $shiftIds)->exists();
    }

    public function floatPolicyFor(string $branchId): ?array
    {
        return $this->record('float:' . $branchId)['policy'] ?? null;
    }

    public function allRecordsForBackup(): array
    {
        return DB::table('cash_records')->where('kind', '!=', 'backup')->get()->map(fn ($r) => self::decode($r->data))->all();
    }

    // ───────────── ისტორია ─────────────

    /** @param array $extra source / status / linked / cancelled (ახალი ვერსია) */
    public function addEvent(?string $shiftId, array $user, string $action, mixed $before, mixed $after, string $comment = '', array $extra = []): void
    {
        DB::table('cash_events')->insert([
            'uid' => CashDomain::uuid(), 'shift_id' => $shiftId, 'at' => self::dbTime(CashDomain::now()),
            'actor_id' => $user['userId'] ?? null, 'actor_name' => mb_substr((string) ($user['displayName'] ?? ''), 0, 160), 'action' => $action,
            'before' => $before === null ? null : self::encode($before), 'after' => $after === null ? null : self::encode($after), 'comment' => $comment,
            'extra' => $extra ? self::encode($extra) : null,
        ]);
    }

    /** თანამშრომლის საკუთარი შეყვანა (ძველ ჩანაწერებს source არ აქვს — მოქმედების სახელით ვარჩევთ) */
    public const EMPLOYEE_ACTIONS = ['სალარო ჩაიბარა', 'შემდეგმა თანამშრომელმა ჩაიბარა', 'სიმულაციური სმენის გადაბარება', 'სალარო გადააბარა', 'ფოტო დაემატა',
        'სალაროს ოპერაცია დაემატა', 'საცდელი სმენის მონაცემები შენახულია', 'სალაროს დათვლა შენახულია', 'ჩეკის თანხა შეიცვალა', 'ჩეკის კომენტარი შეიცვალა',
        'ჩარიცხვის კომენტარი შეიცვალა', 'ფოტოს არქონის სტატუსი შეიცვალა', 'ჩეკის ფოტო დაემატა', 'ჩეკის ფოტო წაიშალა', 'ჩეკების დაფიქსირება დასრულდა',
        'გასატანი ნომინალების ჩასწორება', 'გასატანი კუპიურები შენახულია', 'ჩარიცხვის ეტაპი დასრულდა', 'ჩარიცხვის ეტაპი დასრულდა ფოტოს გარეშე',
        'ჩარიცხვის ქვითრის ფოტო მოიხსნა', 'ჩარიცხვის დასრულება', 'დასრულებული სმენის ჩარიცხვის ქვითარი აიტვირთა', 'რეგისტრაციის მონაცემები შეივსო'];

    public static function employeeEvent(array $e): bool
    {
        return !empty($e['source']) ? $e['source'] === 'employee' : in_array($e['action'] ?? '', self::EMPLOYEE_ACTIONS, true);
    }

    private function eventRow(object $r): array
    {
        $row = ['id' => $r->uid, 'shift_id' => $r->shift_id, 'at' => CashDomain::iso($r->at . 'Z'), 'actor_id' => $r->actor_id, 'actor_name' => $r->actor_name,
            'action' => $r->action, 'before' => self::decode($r->before), 'after' => self::decode($r->after), 'comment' => $r->comment ?? ''];
        $extra = isset($r->extra) ? self::decode($r->extra) : null;
        return is_array($extra) ? array_merge($row, $extra) : $row;
    }

    public function eventsForShifts(array $shiftIds): array
    {
        if (!$shiftIds) {
            return [];
        }
        return DB::table('cash_events')->whereIn('shift_id', $shiftIds)->orderBy('id')->get(['uid', 'shift_id', 'at', 'actor_id', 'actor_name', 'action', 'comment', 'extra'])
            ->map(function ($r) {
                $row = ['id' => $r->uid, 'shift_id' => $r->shift_id, 'at' => CashDomain::iso($r->at . 'Z'), 'actor_id' => $r->actor_id, 'actor_name' => $r->actor_name,
                    'action' => $r->action, 'comment' => $r->comment ?? ''];
                $extra = self::decode($r->extra);
                return is_array($extra) && isset($extra['source']) ? $row + ['source' => $extra['source']] : $row;
            })->all();
    }

    public function shiftEvents(string $shiftId): array
    {
        return DB::table('cash_events')->where('shift_id', $shiftId)->orderBy('id')->get()->map(fn ($r) => $this->eventRow($r))->all();
    }

    /** v44: არჩეული თვის (თბილისის დროით) ისტორია, უახლესი პირველი, 50 ჩანაწერი გვერდზე */
    public function eventsPage(int $page, int $size = 50, ?string $month = null): array
    {
        $q = DB::table('cash_events');
        if ($month) {
            $q->where('at', '>=', self::utcStartOfLocalDay($month . '-01'))
              ->where('at', '<', self::utcStartOfLocalDay(date('Y-m-d', strtotime($month . '-01 +1 month'))));
        }
        $rows = $q->orderByDesc('at')->orderByDesc('id')->offset($page * $size)->limit($size + 1)->get();
        return ['events' => $rows->take($size)->map(fn ($r) => $this->eventRow($r))->all(), 'hasMore' => $rows->count() > $size];
    }

    /** დაფის „მიმდინარე საქმეები“: დიაპაზონამდე გახსნილი ღია სმენები და დაუსრულებელი ჩარიცხვები */
    public function ongoingBefore(string $fromDate): array
    {
        return DB::table('cash_shifts')->where('opened_at', '<', self::utcStartOfLocalDay($fromDate))
            ->where(fn ($q) => $q->whereNull('closed_at')->orWhere('opened_at', '>=', now()->subDays(120)))
            ->orderBy('opened_at')->get()->map(fn ($r) => $this->shiftDoc($r))
            ->filter(fn ($s) => empty($s['closedAt']) || (CashDomain::total($s['withdrawn'] ?? null) > 0 && empty($s['depositCompletedAt'])))
            ->values()->all();
    }

    /** ID-ების მიხედვით სმენები (დაფაზე ჩაბარების შედარებისთვის) */
    public function shiftsByIds(array $ids): array
    {
        $ids = array_values(array_unique(array_filter($ids, 'is_string')));
        if (!$ids) {
            return [];
        }
        $out = [];
        foreach (DB::table('cash_shifts')->whereIn('id', $ids)->get() as $r) {
            $out[$r->id] = $this->shiftDoc($r);
        }
        return $out;
    }

    public function eventCountForBackup(): int
    {
        return DB::table('cash_events')->count();
    }

    // ───────────── ფაილები ─────────────

    private function disk()
    {
        return Storage::disk(config('cash.disk', 'local'));
    }

    public function putFile(string $id, string $path, string $bytes, string $mime, ?string $shiftId, ?string $employeeId, ?string $damagedId = null): void
    {
        $this->disk()->put($path, $bytes);
        DB::table('cash_files')->insert(['id' => $id, 'shift_id' => $shiftId, 'damaged_item_id' => $damagedId, 'employee_id' => $employeeId,
            'path' => $path, 'mime' => $mime, 'size' => strlen($bytes), 'created_at' => now(), 'updated_at' => now()]);
    }

    public function fileMeta(string $id): ?object
    {
        return DB::table('cash_files')->where('id', $id)->first();
    }

    public function fileBytes(object $meta): ?string
    {
        return $this->disk()->exists($meta->path) ? $this->disk()->get($meta->path) : null;
    }

    public function fileCount(): int
    {
        return DB::table('cash_files')->count();
    }

    // ───────────── აღდგენა ასლიდან (მხოლოდ დაკარგული ჩანაწერები) ─────────────

    /** იგივე ცხრილები, რაც ასლში: branches, employees, shifts, records */
    public function snapshotTables(): array
    {
        return ['branches' => $this->branches(), 'employees' => $this->employees(), 'shifts' => $this->allShiftsForBackup(), 'records' => $this->allRecordsForBackup()];
    }

    /** დაკარგული ჩანაწერის ჩასმა უცვლელი სახით (ვერსიით) — არსებულს არ ეხება */
    public function insertMissing(string $table, array $row): void
    {
        match ($table) {
            'branches' => $this->branch($row['id']) ?: $this->insertBranch($row),
            'employees' => $this->employee($row['id']) ?: $this->saveEmployee($row),
            'shifts' => $this->shift($row['id']) ?: $this->saveShift($row),
            'records' => $this->record($row['id']) ?: DB::table('cash_records')->insert(['id' => $row['id'], 'kind' => $row['kind'], 'branch_id' => $row['branchId'] ?? null,
                'shift_id' => $row['shiftId'] ?? null, 'state' => is_string($row['state'] ?? null) ? $row['state'] : null, 'version' => $row['version'] ?? 1,
                'data' => self::encode($row), 'created_at' => now(), 'updated_at' => now()]),
            default => CashDomain::fail('ცხრილი არასწორია'),
        };
    }

    public function putBackup(string $path, string $content): void
    {
        $this->disk()->put($path, $content);
    }

    public function getBackup(string $path): ?string
    {
        return $this->disk()->exists($path) ? $this->disk()->get($path) : null;
    }
}
