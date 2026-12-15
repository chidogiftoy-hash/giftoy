<?php

namespace App\Services\Cash;

use App\Models\Stock;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Laravel-ის users/stocks/roles -> სალაროს ცნობარი (თანამშრომლები და ობიექტები).
 * ID-ები სტაბილურია: თანამშრომელი "u{users.id}", ობიექტი "s{stocks.id}".
 */
class CashDirectory
{
    public static function employeeId(User $user): string
    {
        return 'u' . $user->id;
    }

    /** null = სალაროზე წვდომა არ აქვს; თორემ 'employee' | 'manager' */
    public static function roleOf(User $user): ?string
    {
        if (!$user->is_admin) {
            return null;
        }
        if (self::holds($user, 'manager_roles')) {
            return 'manager';
        }
        if (self::holds($user, 'employee_roles')) {
            return 'employee';
        }
        // ნებისმიერი სხვა როლი, რომელსაც საიტი სამართავ პანელში უშვებს: თუ პროფილში საწყობი უწერია, იმ საწყობის სალაროს ხედავს.
        // საიტის მყიდველი პანელის მომხმარებელი არ არის და სალაროს ვერ ხედავს — არც მაშინ, როცა საწყობი უწერია
        // (მაგ. საბითუმო მყიდველი). ბაზაში is_admin = 1 მყიდველებსაც აქვთ, ამიტომ მხოლოდ is_admin წვდომას არ იძლევა.
        if ($user->stock_id && self::holds($user, 'panel_roles')) {
            return 'employee';
        }
        return null;
    }

    /** როლები, რომლებსაც საიტი სამართავ პანელში უშვებს, თუ საიტის წესი ვერ წაიკითხა (იხ. sitePanelRoles). */
    private const PANEL_ROLES = ['ადმინისტრატორი', 'მენეჯერი', 'თანამშრომელი', 'საწყობის თანამშრომელი', 'SEO მენეჯერი', 'ინფლუენსერი'];

    /** @var array{at: int|null, names: string[]} */
    private static array $sitePanel = ['at' => null, 'names' => []];

    /**
     * სამართავ პანელში შემსვლელი როლები ისე, როგორც თვითონ საიტი წყვეტს: app/Http/Middleware/IsAdmin.php-ში ჩამოთვლილი
     * როლები (hasRole / hasAnyRole). საიტზე ამ სიაში როლის დამატება ან ამოღება სალაროსაც მაშინვე ეხება.
     * კომენტარში დარჩენილი ძველი კოდი არ ითვლება.
     *
     * @return string[]
     */
    public static function sitePanelRoles(): array
    {
        $file = app_path('Http/Middleware/IsAdmin.php');
        $at = @filemtime($file) ?: null;
        if ($at === null) {
            return [];
        }
        if (self::$sitePanel['at'] === $at) {
            return self::$sitePanel['names'];
        }
        $names = self::rolesNamedIn((string) @file_get_contents($file));
        self::$sitePanel = ['at' => $at, 'names' => $names];
        return self::$sitePanel['names'];
    }

    /**
     * როლების სახელები PHP კოდის hasRole('…') / hasAnyRole([…]) გამოძახებებიდან; კომენტარები არ ითვლება.
     *
     * @return string[]
     */
    public static function rolesNamedIn(string $code): array
    {
        $names = [];
        try {
            $tokens = token_get_all($code);
            $count = count($tokens);
            for ($i = 0; $i < $count; $i++) {
                $token = $tokens[$i];
                if (!is_array($token) || $token[0] !== T_STRING || !in_array($token[1], ['hasRole', 'hasAnyRole'], true)) {
                    continue;
                }
                $depth = 0;
                for ($j = $i + 1; $j < $count; $j++) {
                    $next = $tokens[$j];
                    if ($next === '(') {
                        $depth++;
                    } elseif ($next === ')') {
                        if (--$depth <= 0) {
                            break;
                        }
                    } elseif ($depth > 0 && is_array($next) && $next[0] === T_CONSTANT_ENCAPSED_STRING) {
                        $names[] = stripslashes(substr($next[1], 1, -1));
                    }
                }
            }
        } catch (\Throwable $e) {
            return [];
        }
        return array_values(array_unique(array_filter($names, fn ($name) => $name !== '')));
    }

    /** @return string[] */
    private static function panelRoleNames(): array
    {
        $fixed = (array) config('cash.panel_roles');          // .env-ში ხელით მითითებული სია ყველაფერს ცვლის
        return $fixed ?: (self::sitePanelRoles() ?: self::PANEL_ROLES);
    }

    public static function isOwner(User $user): bool
    {
        return self::roleOf($user) === 'manager' && self::holds($user, 'owner_roles');
    }

    /** @var array<string, int[]> */
    private static array $ids = [];

    private static bool $batch = false;

    /**
     * აქვს თუ არა მომხმარებელს ამ სიის რომელიმე როლი.
     *
     * როლები სერვერზე იცვლება: ემატება, იშლება, სახელი ეცვლება. სალარო როლს სახელით პოულობს, მაგრამ იმახსოვრებს მის
     * ნომერს (id): თუ „მენეჯერს“ ხვალ სხვა სახელს დაარქმევენ, ის ისევ მენეჯერის პანელს ხედავს. წაშლილი როლი თავისით
     * ქრება; ახალი როლი, რომელსაც სიის სახელი ჰქვია, თავისით ემატება.
     */
    private static function holds(User $user, string $list): bool
    {
        $ids = self::roleIds($list);
        return $ids && $user->roles->pluck('id')->intersect($ids)->isNotEmpty();
    }

    /** @return int[] */
    private static function roleIds(string $list): array
    {
        if (self::$batch && isset(self::$ids[$list])) {   // ერთი სიის აგებისას როლები ერთხელ იკითხება
            return self::$ids[$list];
        }
        if ($list === 'panel_roles') {
            return self::$ids[$list] = \Spatie\Permission\Models\Role::query()->whereIn('name', self::panelRoleNames())
                ->pluck('id')->map(fn ($id) => (int) $id)->all();
        }
        $names = array_values(array_map('strval', (array) config('cash.' . $list)));
        $file = rtrim((string) config('cash.data_dir'), '/') . '/roles.json';
        // დამახსოვრებული როლი: ნომერი + სახელი, რომლითაც სიაში მოხვდა + რომელი ბაზისაა.
        //  - როლს სახელი შეეცვალა → ნომრით ისევ იპოვება (სანამ ძველი სახელი სიაშია);
        //  - სახელი სიიდან ამოიღეს → დამახსოვრებული ნომერიც იშლება და წვდომა ქრება;
        //  - ფაილი სხვა ბაზის მქონე სერვერზე მოხვდა → არ გამოიყენება (ნომრები იქ სხვა როლებია).
        $key = (string) config('database.default') . ':' . (string) DB::connection()->getDatabaseName();
        $all = [];
        try {
            $all = is_file($file) ? (array) json_decode((string) file_get_contents($file), true) : [];
        } catch (\Throwable $e) {
            $all = [];
        }
        if (($all['key'] ?? null) !== $key || !is_array($all['lists'] ?? null)) {
            $all = ['key' => $key, 'lists' => []];       // ძველი წყობის ან სხვა ბაზის ფაილი
        }
        $kept = [];
        foreach ((array) ($all['lists'][$list] ?? []) as $row) {
            if (is_array($row) && isset($row['id'], $row['as']) && in_array((string) $row['as'], $names, true)) {
                $kept[(int) $row['id']] = (string) $row['as'];
            }
        }
        $roles = \Spatie\Permission\Models\Role::query()->get(['id', 'name']);
        $alive = $roles->pluck('id')->map(fn ($id) => (int) $id)->all();
        $now = [];
        foreach ($kept as $id => $as) {
            if (in_array($id, $alive, true)) {
                $now[$id] = $as;
            }
        }
        foreach ($roles as $role) {
            if (in_array((string) $role->name, $names, true)) {
                $now[(int) $role->id] = (string) $role->name;
            }
        }
        ksort($now);
        $rows = [];
        foreach ($now as $id => $as) {
            $rows[] = ['id' => $id, 'as' => $as];
        }
        if ($rows !== ($all['lists'][$list] ?? null)) {
            try {
                $all['lists'][$list] = $rows;
                if (!is_dir(dirname($file))) {
                    @mkdir(dirname($file), 0700, true);
                }
                file_put_contents($file, json_encode($all, JSON_UNESCAPED_UNICODE), LOCK_EX);
            } catch (\Throwable $e) {
                // ჩაწერა ვერ მოხერხდა: სახელით ძებნა მაინც მუშაობს
            }
        }
        return self::$ids[$list] = array_keys($now);
    }

    /**
     * HR-ის გრაფიკიდან: თანამშრომელი => ობიექტი, ვისაც დღეს (თბილისის დროით) ცვლა საკუთარის გარდა სხვა ობიექტზე აქვს.
     * გაცვლილ ცვლას ობიექტი თუ არ უწერია, ობიექტი გაცვლის მეორე მხარისაა (swapFrom ან swapId).
     * HR-ში ID-ები იგივეა: თანამშრომელი "u{users.id}", ობიექტი "s{stocks.id}". შეცდომისას — ცარიელი (სალარო ჩვეულებრივ მუშაობს).
     *
     * @return array<string, string>
     */
    public static function hrAway(?string $file = null, ?string $day = null): array
    {
        try {
            $test = $file !== null;
            $file ??= rtrim((string) config('hr.data_dir'), '/') . '/bucket/simulation/assigned-workspace-v1.json.obj';
            $day ??= now('Asia/Tbilisi')->toDateString();
            $at = @filemtime($file);
            if (!$at) {
                return [];
            }
            $read = static function () use ($file, $day): array {
                $all = json_decode((string) @file_get_contents($file), true);
                $d = is_array($all['data'] ?? null) ? $all['data'] : [];
                $home = [];
                foreach ((array) ($d['employees'] ?? []) as $e) {
                    if (is_array($e) && isset($e['id'])) {
                        $home[(string) $e['id']] = [(string) ($e['unitId'] ?? ''), (string) ($e['status'] ?? '')];
                    }
                }
                // გაცვლის მოთხოვნები: ნომერი => [ვინ ითხოვა, ვისთან გაცვალა]
                $swaps = [];
                foreach ((array) ($d['swaps'] ?? []) as $w) {
                    if (is_array($w) && isset($w['id'])) {
                        $swaps[(string) $w['id']] = [(string) ($w['fromId'] ?? ''), (string) ($w['toId'] ?? '')];
                    }
                }
                $out = [];
                foreach ((array) ($d['shifts'] ?? []) as $s) {
                    if (!is_array($s) || ($s['date'] ?? '') !== $day) {
                        continue;
                    }
                    $who = (string) ($s['employeeId'] ?? '');
                    $unit = (string) ($s['unitId'] ?? '');
                    if ($unit === '') {
                        // ცვლას ობიექტი არ უწერია (გრაფიკი ობიექტს თანამშრომლის მიხედვით აჩვენებს). გაცვლილი ცვლა კი
                        // იმ ობიექტზეა, სადაც ის ადრე ეკუთვნოდა: ვისგანაც გადმოვიდა (swapFrom), ან გაცვლის მეორე მხარე (swapId).
                        $partner = (string) ($s['swapFrom'] ?? '');
                        if ($partner === '' && isset($s['swapId'], $swaps[(string) $s['swapId']])) {
                            [$from, $to] = $swaps[(string) $s['swapId']];
                            $partner = $who === $to ? $from : ($who === $from ? $to : '');
                        }
                        $unit = $partner !== '' ? ($home[$partner][0] ?? '') : '';
                    }
                    if ($unit === '') {
                        continue;
                    }
                    $h = $home[$who] ?? null;
                    if ($h && $h[0] !== '' && $h[0] !== $unit && $h[1] === 'active') {
                        $out[$who] = $unit;
                    }
                }
                return $out;
            };
            if ($test) {
                return $read();
            }
            return (array) \Illuminate\Support\Facades\Cache::remember('cash.hr-away.v2.' . $day . '.' . $at, 86400, $read);
        } catch (\Throwable $e) {
            return [];
        }
    }

    /** ტესტებისთვის და გრძელი პროცესებისთვის: დამახსოვრებული სიების გასუფთავება მეხსიერებიდან. */
    public static function forget(): void
    {
        self::$ids = [];
    }

    /** წინა ვერსიის კონტროლერი ამ სახელით იძახებდა (სია მაშინ ქეშში ინახებოდა). ახლა აგება იაფია და სია ყოველთვის ახალია. */
    public static function cached(): array
    {
        return self::build();
    }

    /**
     * სალაროს ცნობარი: თანამშრომლები და ობიექტები.
     *
     * მომხმარებლების ცხრილი მთლიანად არასოდეს იკითხება: საიტზე ის ათასობით მყიდველს შეიცავს (is_admin = 1 მათაც აქვთ).
     * ჯერ როლების ცხრილიდან (model_has_roles) მოიძებნება, ვის აქვს სალაროსთვის მნიშვნელოვანი როლი, და მხოლოდ ეს
     * რამდენიმე ათეული ადამიანი იკითხება — მყიდველების რაოდენობაზე დრო აღარ არის დამოკიდებული.
     */
    public static function build(): array
    {
        self::$ids = [];
        self::$batch = true;
        try {
            // მენეჯერის და თანამშრომლის როლები: ყველა მფლობელი (უსაწყობო თანამშრომელიც ჩანს სიაში „საწყობი არ აქვს“);
            // პანელის სხვა როლები: მხოლოდ ის, ვისაც საწყობი უწერია.
            $core = self::holders(array_merge(self::roleIds('manager_roles'), self::roleIds('employee_roles')));
            $rest = array_values(array_diff(self::holders(self::roleIds('panel_roles')), $core));
            $people = self::people($core, false)->concat(self::people($rest, true))->sortBy('id')->values();

            $rows = [];
            $assigned = [];
            foreach ($people as $user) {
                $role = self::roleOf($user);
                if ($role === null) {
                    continue;
                }
                if ($user->stock_id) {
                    $assigned[(int) $user->stock_id] = true;
                }
                $rows[] = [$user, $role];
            }

            // ობიექტები: გამოქვეყნებული საწყობები და ის საწყობებიც, რომლებიც სალაროს მომხმარებელს აქვს მითითებული
            // (მაგ. „ცენტრალური საწყობი“). რაც თანამშრომელს საიტზე უწერია, სალაროც იმას იყენებს.
            $branches = [];
            foreach (Stock::query()->where(fn ($q) => $q->where('is_published', 1)->orWhereIn('id', array_keys($assigned)))->orderBy('id')->get(['id', 'title']) as $stock) {
                $branches[] = ['id' => 's' . $stock->id, 'name' => (string) $stock->title];
            }
            $live = array_column($branches, 'id');

            $employees = [];
            foreach ($rows as [$user, $role]) {
                $branch = $user->stock_id ? 's' . $user->stock_id : '';
                $employees[] = [
                    'id' => self::employeeId($user),
                    'name' => trim($user->name . ' ' . $user->surname) ?: ('#' . $user->id),
                    'role' => $role,
                    // როლი ისე, როგორც საიტზეა (მაგ. „ადმინისტრატორი“, „საწყობის თანამშრომელი“) — მხოლოდ საჩვენებლად
                    'roleTitle' => $user->getRoleNames()->implode(', '),
                    'branchId' => in_array($branch, $live, true) ? $branch : '',
                    'phone' => (string) ($user->tel ?? ''),
                ];
            }
        } finally {
            self::$batch = false;
        }

        // გრაფიკი: ვისაც დღეს ცვლა სხვა ობიექტზე აქვს (ცვლის გაცვლით), სალარო იმ დღეს იქ ეხსნება.
        // ძრავი ობიექტს ღია სალაროს შუაში არ ცვლის — ცვლა რომ დაიხურება, მერე გადადის.
        $away = self::hrAway();
        foreach ($employees as &$row) {
            $to = $away[$row['id']] ?? null;
            if ($to && in_array($to, $live, true)) {
                $row['branchId'] = $to;
            }
        }
        unset($row);

        return ['branches' => $branches, 'employees' => $employees, 'autoActivate' => true, 'archiveDays' => (int) config('cash.archive_days', 35)];
    }

    /**
     * ვის აქვს ამ როლებიდან რომელიმე: მომხმარებლების ნომრები პირდაპირ როლების ცხრილიდან (ინდექსით, users-ის გარეშე).
     *
     * @param  int[]  $roleIds
     * @return int[]
     */
    private static function holders(array $roleIds): array
    {
        $roleIds = array_values(array_unique(array_map('intval', $roleIds)));
        if (!$roleIds) {
            return [];
        }
        $user = new User();
        $table = (string) (config('permission.table_names.model_has_roles') ?: 'model_has_roles');
        $key = (string) (config('permission.column_names.model_morph_key') ?: 'model_id');
        $roleKey = (string) (config('permission.column_names.role_pivot_key') ?: 'role_id');
        return $user->getConnection()->table($table)->whereIn($roleKey, $roleIds)->where('model_type', $user->getMorphClass())
            ->distinct()->pluck($key)->map(fn ($id) => (int) $id)->all();
    }

    /**
     * @param  int[]  $ids
     * @return \Illuminate\Support\Collection<int, User>
     */
    private static function people(array $ids, bool $withStockOnly): \Illuminate\Support\Collection
    {
        $found = collect();
        foreach (array_chunk($ids, 500) as $chunk) {
            $query = User::query()->whereIn('id', $chunk)->where('is_admin', 1)->with('roles');
            if ($withStockOnly) {
                $query->whereNotNull('stock_id');
            }
            $found = $found->concat($query->get());
        }
        return $found;
    }
}
