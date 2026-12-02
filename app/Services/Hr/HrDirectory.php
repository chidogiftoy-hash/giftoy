<?php

namespace App\Services\Hr;

use App\Models\Stock;
use App\Models\User;
use Spatie\Permission\Models\Role;

/**
 * Laravel-ის users/stocks/roles -> HR-ის შემადგენლობა.
 * ID-ები სტაბილურია და სალაროსთან საერთო: თანამშრომელი "u{users.id}", ობიექტი "s{stocks.id}".
 */
class HrDirectory
{
    public const EXTRA_EMPLOYEE_ROLES = ['საწყობის თანამშრომელი', 'SEO მენეჯერი'];

    public static function employeeId(User $user): string
    {
        return 'u' . $user->id;
    }

    /** null = HR-ზე წვდომა არ აქვს; თორემ 'admin' | 'manager' | 'employee' */
    public static function roleOf(?User $user): ?string
    {
        if (!$user || !$user->is_admin) {
            return null;
        }
        foreach (['admin' => 'hr.admin_roles', 'manager' => 'hr.manager_roles', 'employee' => 'hr.employee_roles'] as $role => $key) {
            if (config($key) && $user->hasAnyRole(config($key))) {
                return $role;
            }
        }
        // საწყობის თანამშრომელს და SEO მენეჯერსაც აქვთ თანამშრომლის პირადი სივრცე
        if ($user->hasAnyRole(self::EXTRA_EMPLOYEE_ROLES)) {
            return 'employee';
        }
        return null;
    }

    public static function build(): array
    {
        $branches = [];
        foreach (Stock::query()->where('is_published', 1)->orderBy('id')->get(['id', 'title']) as $stock) {
            $branches[] = ['id' => 's' . $stock->id, 'name' => (string) $stock->title];
        }
        $live = array_column($branches, 'id');

        // ბაზაში არარსებული როლის სახელი (მაგ. .env-ში შეცდომით) მოთხოვნას არ უნდა ამტვრევდეს.
        $names = array_merge(config('hr.admin_roles'), config('hr.manager_roles'), config('hr.employee_roles'), self::EXTRA_EMPLOYEE_ROLES, ['მენეჯერი']);
        $roles = Role::query()->whereIn('name', $names)->pluck('name')->unique()->values()->all();
        $employees = [];
        $director = null;
        $firstAdmin = null;
        if ($roles) {
            foreach (User::query()->role($roles)->where('is_admin', 1)->orderBy('id')->get() as $user) {
                $role = self::roleOf($user);
                if ($role === null) {
                    continue;
                }
                $id = self::employeeId($user);
                $branch = $user->stock_id ? 's' . $user->stock_id : '';
                $employees[] = [
                    'id' => $id,
                    'firstName' => trim((string) $user->name) ?: ('#' . $user->id),
                    'lastName' => trim((string) $user->surname),
                    'role' => $role,
                    'unitId' => in_array($branch, $live, true) ? $branch : '',
                    'hireDate' => $user->created_at ? $user->created_at->format('Y-m-d') : null,
                    'phone' => (string) ($user->tel ?? ''),
                    'email' => (string) ($user->email ?? ''),
                ];
                if ($role === 'admin') {
                    $firstAdmin ??= $id;
                    if ($director === null && config('hr.director_roles') && $user->hasAnyRole(config('hr.director_roles'))) {
                        $director = $id;
                    }
                }
            }
        }

        return ['company' => (string) config('hr.company'), 'branches' => $branches, 'employees' => $employees, 'directorId' => $director ?? $firstAdmin];
    }
}
