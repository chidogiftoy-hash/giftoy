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
        // როლის სახელი ზუსტად უნდა ემთხვეოდეს. User::hasRole('ადმინისტრატორი') მენეჯერსაც ატარებს,
        // ამიტომ აქ არ გამოიყენება — თორემ მენეჯერი HR-ში ადმინისტრატორი ხდებოდა.
        $own = $user->roles->pluck('name')->all();
        foreach (['admin' => 'hr.admin_roles', 'manager' => 'hr.manager_roles', 'employee' => 'hr.employee_roles'] as $role => $key) {
            if (array_intersect((array) config($key), $own)) {
                return $role;
            }
        }
        // საწყობის თანამშრომელს და SEO მენეჯერსაც აქვთ თანამშრომლის პირადი სივრცე
        if (array_intersect(self::EXTRA_EMPLOYEE_ROLES, $own)) {
            return 'employee';
        }
        return null;
    }

    /**
     * შემადგენლობა ქეშიდან. გასაღებში ჩადებულია მომხმარებლებისა და როლების მოკლე ანაბეჭდი,
     * ამიტომ როლის, სახელის ან ფილიალის ცვლილება HR-ში მაშინვე ჩანს (ადრე 5 წუთამდე იგვიანებდა).
     */
    public static function cached(): array
    {
        // ანაბეჭდი თვითონაც 15 წამით ინახება: HR-ის ყოველ მოთხოვნაზე ბაზას აღარ ვეკითხებით,
        // როლის ცვლილება კი მაქსიმუმ 15 წამში ჩანს.
        $mark = \Illuminate\Support\Facades\Cache::remember('hr.directory.mark', 15, function () {
            try {
                $u = \Illuminate\Support\Facades\DB::table('users')->where('is_admin', 1)->selectRaw('count(*) as c, max(updated_at) as m')->first();
                $r = \Illuminate\Support\Facades\DB::table(config('permission.table_names.model_has_roles', 'model_has_roles'))->selectRaw('count(*) as c, sum(role_id * model_id) as s')->first();
                return md5(json_encode([$u->c ?? 0, $u->m ?? '', $r->c ?? 0, $r->s ?? 0]));
            } catch (\Throwable $e) {
                return 'plain';
            }
        });
        return \Illuminate\Support\Facades\Cache::remember('hr.directory.' . $mark, 300, fn () => self::build());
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
                    if ($director === null && array_intersect((array) config('hr.director_roles'), $user->roles->pluck('name')->all())) {
                        $director = $id;
                    }
                }
            }
        }

        return ['company' => (string) config('hr.company'), 'branches' => $branches, 'employees' => $employees, 'directorId' => $director ?? $firstAdmin];
    }
}
