<?php

namespace App\Cash;

use Illuminate\Support\Facades\Auth;

/**
 * ვინ არის მომხმარებელი სალაროში — giftoy.ge-ის users + spatie როლებით.
 * იდენტობა მოდის მხოლოდ Auth::user()-დან; ბრაუზერის employeeId-ს ან როლს სერვერი არ ენდობა.
 *
 *  owner    — როლი „ადმინისტრატორი“ (config cash.owner_roles) ან CASH_OWNER_EMAILS
 *  manager  — როლი „მენეჯერი“ ან სალაროს „თანამშრომლებში“ manager/reviewer + active
 *  employee — users.is_admin=1 + თანამშრომლის რომელიმე როლი, სალაროში დაშვებული (active) და ობიექტზე მიმაგრებული
 */
class CashAccess
{
    private ?array $employeeCache = null;
    private bool $loaded = false;

    public function __construct(protected CashStore $store)
    {
    }

    public function user()
    {
        $user = Auth::user();
        if (!$user) {
            CashDomain::fail('საჭიროა ანგარიშში შესვლა', 401);
        }
        return $user;
    }

    private function hasAnyRole(array $roles): bool
    {
        $user = $this->user();
        return $roles && method_exists($user, 'hasAnyRole') && $user->hasAnyRole($roles);
    }

    public function isOwner(): bool
    {
        $emails = array_filter(array_map(fn ($e) => mb_strtolower(trim($e)), explode(',', (string) config('cash.owner_emails', ''))));
        return $this->hasAnyRole((array) config('cash.owner_roles', [])) || in_array(mb_strtolower((string) $this->user()->email), $emails, true);
    }

    /** იგივე პირობა, რაც app/Http/Middleware/IsAdmin.php-ში: is_admin=1 და თანამშრომლის როლი */
    public function isStaffUser(): bool
    {
        if ($this->isOwner()) {
            return true;
        }
        return (int) ($this->user()->is_admin ?? 0) === 1 && $this->hasAnyRole((array) config('cash.staff_roles', []));
    }

    /**
     * სალაროს პროფილი. პირველ შესვლაზე იქმნება „მოლოდინში“ ჩანაწერი: სახელი = name + surname,
     * მოთხოვნილი ობიექტი = users.stock_id. მფლობელი ადასტურებს მართვის პანელში (თანამშრომლები).
     */
    public function employee(): ?array
    {
        if ($this->loaded) {
            return $this->employeeCache;
        }
        $user = $this->user();
        $employee = $this->store->employeeByUser($user->getAuthIdentifier());
        if (!$employee && $this->isStaffUser()) {
            $name = trim(($user->name ?? '') . ' ' . ($user->surname ?? '')) ?: (string) $user->email;
            $stock = !empty($user->stock_id) ? 'b' . $user->stock_id : null;
            $employee = ['id' => 'emp-' . CashDomain::uuid(), 'user_id' => $user->getAuthIdentifier(), 'name' => mb_substr($name, 0, 100),
                'email' => (string) $user->email, 'phone' => '', 'branch_id' => null,
                'requested_branch_id' => $stock && $this->store->branch($stock) ? $stock : null,
                'role' => 'employee', 'status' => 'pending', 'access_version' => 1];
            $this->store->saveEmployee($employee);
        }
        // ავტომატური დაშვება (config/cash.php → auto_approve): მოლოდინში მყოფი თანამშრომელი, რომელსაც ფილიალი (users.stock_id)
        // ან მოთხოვნილი ობიექტი აქვს, ადმინის დადასტურების გარეშე აქტიურდება. შეჩერებულს (suspended) არ ეხება.
        if ($employee && $employee['status'] === 'pending' && config('cash.auto_approve', false)) {
            $branch = $employee['requested_branch_id'] ?: (!empty($user->stock_id) ? 'b' . $user->stock_id : null);
            if ($branch && $this->store->branch($branch)) {
                $employee['branch_id'] = $branch;
                $employee['status'] = 'active';
                $employee['access_version']++;
                $this->store->saveEmployee($employee);
            }
        }
        $this->loaded = true;
        return $this->employeeCache = $employee;
    }

    public function isManager(): bool
    {
        if ($this->isOwner() || ($this->isStaffUser() && $this->hasAnyRole((array) config('cash.manager_roles', [])))) {
            return true;
        }
        $e = $this->employee();
        return $e && $e['status'] === 'active' && in_array($e['role'], ['manager', 'reviewer'], true);
    }

    /** საიტის მომხმარებლები, ვისაც სალაროს მართვის როლი აქვს (ადმინისტრატორი / მენეჯერი) — users.id სტრიქონებად */
    public function managerUserIds(): array
    {
        if ($this->managerIds !== null) {
            return $this->managerIds;
        }
        $roles = array_values(array_unique(array_merge((array) config('cash.owner_roles', []), (array) config('cash.manager_roles', []))));
        $ids = [];
        try {
            $model = get_class($this->user());
            if ($roles && method_exists($model, 'role')) {
                $ids = $model::role($roles)->pluck((new $model())->getKeyName())->map(fn ($v) => (string) $v)->all();
            }
        } catch (\Throwable) {
            $ids = [];   // როლი ბაზაში არ არსებობს — ვითვლით მხოლოდ სალაროს როლებით
        }
        return $this->managerIds = $ids;
    }

    private ?array $managerIds = null;

    /** აუდიტში ჩასაწერი მოქმედი პირი */
    public function actor(): array
    {
        $e = $this->employee();
        $user = $this->user();
        return ['userId' => $e['id'] ?? ('user-' . $user->getAuthIdentifier()), 'displayName' => $e['name'] ?? trim(($user->name ?? '') . ' ' . ($user->surname ?? ''))];
    }

    public function requireStaff(): void
    {
        if (!$this->isStaffUser()) {
            CashDomain::fail('სალაროზე წვდომა არ გაქვთ', 403);
        }
    }

    public function requireManager(): void
    {
        if (!$this->isManager()) {
            CashDomain::fail('ეს მოქმედება მხოლოდ მენეჯერისთვისაა', 403);
        }
    }

    public function requireOwner(): void
    {
        if (!$this->isOwner()) {
            CashDomain::fail('ეს მოქმედება მხოლოდ საიტის მფლობელისთვისაა', 403);
        }
    }

    /** აქტიური, ობიექტზე მიმაგრებული თანამშრომელი; სხვა შემთხვევაში 403 */
    public function activeEmployee(): array
    {
        $e = $this->employee();
        if (!$e) {
            CashDomain::fail('სალაროზე წვდომა არ გაქვთ', 403);
        }
        if ($e['status'] !== 'active' || !$e['branch_id']) {
            CashDomain::fail('ობიექტზე მუშაობა ჯერ ადმინისტრატორმა უნდა დაგიდასტუროთ', 403);
        }
        return $e;
    }
}
