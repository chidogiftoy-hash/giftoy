<?php

namespace App\Services;

use App\Models\User;

/**
 * ფუნქციების ჩართვა/გამორთვა როლების მიხედვით.
 * ნაგულისხმევი: პირადი და მაღაზიის ფუნქციები (პროდუქციების ჩათვლით) — ყველას;
 * დანარჩენი — ადმინისტრატორს და მენეჯერს. დირექტორს ყოველთვის ყველაფერი აქვს
 * და მხოლოდ ის ცვლის ამ ცხრილს (შენახვა: storage/app/gm-functions.json).
 */
class GmFunctions
{
    public const DIRECTOR = 'დირექტორი';
    public const ROLES = ['თანამშრომელი', 'საწყობის თანამშრომელი', 'SEO მენეჯერი', 'მენეჯერი', 'ადმინისტრატორი', 'დირექტორი', 'მარკეტინგი', 'აქციების დამდასტურებელი', 'საბითუმო', 'ინფლუენსერი'];
    private const FULL = ['მენეჯერი', 'ადმინისტრატორი'];
    private const LEGACY = ['orders', 'discrepancies', 'requested'];

    private static ?array $saved = null;

    /** [key, ჯგუფი, სათაური, ხატულა, 'hr'|'lnk', HR ხედი ან [route, params], 'all'|'full'] */
    public static function registry(): array
    {
        return [
            // გვერდითი მენიუს განლაგება 2026-12-07 (მფლობელის სია): ჯგუფები და რიგი აქედან მოდის.
            // უსათაურო ზედა ჯგუფი — მთავარი და საიტზე გადასვლა.
            ['home', 'მთავარი', 'მთავარი', 'home', 'hr', 'home', 'all'],
            ['site', 'მთავარი', 'საიტზე გადასვლა', 'globe', 'lnk', ['index', []], 'all'],

            ['requests', 'HR', 'ჩემი განაცხადები', 'req', 'hr', 'requests', 'all'],
            ['payslip', 'HR', 'ჩემი ხელფასი', 'card', 'hr', 'payslip', 'all'],
            ['my_ratings', 'HR', 'ჩემი შეფასებები', 'star', 'lnk', ['admin.my.ratings', []], 'all'],
            ['work', 'HR', 'გრაფიკი და დრო', 'clock', 'hr', 'work', 'all'],
            ['surveys', 'HR', 'გამოკითხვა', 'survey', 'hr', 'surveys', 'all'],
            ['docs', 'HR', 'HR-ის წესები და დოკუმენტები', 'folder', 'hr', 'docs', 'all'],
            ['m_home', 'HR', 'HR-ის მართვის მთავარი გვერდი', 'grid', 'hr', 'm:home', 'full'],
            ['m_inbox', 'HR', 'დასამტკიცებელი განაცხადები', 'check', 'hr', 'm:inbox', 'full'],
            ['m_work', 'HR', 'გრაფიკის მართვა', 'clock', 'hr', 'm:work', 'full'],
            ['m_people', 'HR', 'თანამშრომლები', 'users', 'hr', 'm:people', 'full'],
            ['m_board', 'HR', 'კონტროლი', 'chart', 'hr', 'm:board', 'full'],
            ['m_reports', 'HR', 'HR რეპორტები', 'doc', 'hr', 'm:reports', 'full'],
            ['m_ratings', 'HR', 'რეიტინგი', 'star', 'hr', 'm:staffRatings', 'full'],
            ['ratings', 'HR', 'თანამშრომლების შეფასებები', 'star', 'lnk', ['admin.employee_ratings.index', []], 'full'],
            ['ratings_low', 'HR', '20-ზე დაბალი შეფასებები', 'star', 'lnk', ['admin.employee_ratings.index', [2]], 'full'],
            ['m_payroll', 'HR', 'ხელფასები და დადასტურება', 'card', 'hr', 'm:payroll', 'full'],
            ['bonus', 'HR', 'თანამშრომლების ბონუს-ქულები', 'card', 'lnk', ['admin.users.bonus.index', []], 'full'],
            ['m_vacancies', 'HR', 'HR ვაკანსიები', 'case', 'hr', 'm:vacancies', 'full'],
            ['career', 'HR', 'კარიერა და ვაკანსიები', 'case', 'lnk', ['admin.career.index', []], 'full'],
            ['m_registrations', 'HR', 'რეგისტრაციები', 'req', 'hr', 'm:registrations', 'full'],
            ['m_admin', 'HR', 'HR ადმინის პანელი', 'gear', 'hr', 'm:admin', 'full'],

            ['orders', 'შეკვეთები', 'ყველა შეკვეთა', 'bag', 'lnk', ['admin.orders.index', []], 'all'],
            ['receive', 'შეკვეთები', 'შეკვეთის მიღება', 'down', 'lnk', ['admin.orders.index', [3, 1]], 'all'],
            ['send', 'შეკვეთები', 'შეკვეთის გაგზავნა', 'up', 'lnk', ['admin.orders.index', [3, 2]], 'all'],
            // 2026-12-25 (Claude): აგროვების სტატისტიკა — თანამშრომელი ხედავს თავისას, ადმინისტრატორი ყველას (GmPickStatsController)
            ['pick_stats', 'შეკვეთები', 'აგროვების სტატისტიკა', 'chart', 'lnk', ['admin.pick_stats.index', []], 'all'],
            ['transactions', 'შეკვეთები', 'შეკვეთების ტრანზაქციები', 'card', 'lnk', ['admin.transactions.index', []], 'full'],
            ['reports', 'შეკვეთები', 'შეკვეთების რეპორტები', 'chart', 'lnk', ['admin.reports.orders', []], 'full'],

            ['products', 'პროდუქცია და საწყობი', 'პროდუქცია', 'grid', 'lnk', ['admin.products.index', []], 'all'],
            ['categories', 'პროდუქცია და საწყობი', 'პროდუქციის კატეგორიები', 'grid', 'lnk', ['admin.settings.categories.index', []], 'full'],
            ['requested', 'პროდუქცია და საწყობი', 'მოთხოვნადი პროდუქცია', 'box', 'lnk', ['admin.requested-products.index', []], 'all'],
            ['inventory', 'პროდუქცია და საწყობი', 'პროდუქციის ინვენტარიზაცია', 'check', 'lnk', ['admin.products.my.product.stocks', []], 'all'],
            ['discrepancies', 'პროდუქცია და საწყობი', 'უზუსტობები', 'warn', 'lnk', ['admin.discrepancies.index', []], 'all'],
            ['inv_stats', 'პროდუქცია და საწყობი', 'საწყობების აღწერის სტატისტიკა', 'chart', 'lnk', ['admin.products.product.stock.inventories', []], 'full'],

            // აქციები (/admin/promotions, App\Http\Controllers\GtPromoController). სახეობა 'gt': ცხრილში ჩანს და უფლებას
            // წყვეტს; მენიუში ბმულებს nav.blade.php ხატავს GtPromoController::rightsOf()-ით (data-gt-promo, gt-admin.js აღარ ამატებს).
            ['promo_plan', 'აქციები', 'აქციების დაგეგმვა', 'card', 'gt', ['gt.menu.none', []], 'full'],
            ['promo_confirm', 'აქციები', 'აქციების დადასტურება', 'check', 'gt', ['gt.menu.none', []], 'full'],

            ['workchat', 'კომუნიკაცია', 'ჩატი და საკითხები', 'chat', 'hr', 'workchat', 'all'],
            ['blogs', 'კომუნიკაცია', 'სიახლეები', 'doc', 'lnk', ['admin.blogs.index', []], 'full'],
            ['push', 'კომუნიკაცია', 'PUSH შეტყობინებები', 'bell', 'lnk', ['admin.push_notifications.index', []], 'full'],
            ['sms', 'კომუნიკაცია', 'გაგზავნილი SMS-ების ისტორია', 'chat', 'lnk', ['admin.sms_histories.index', []], 'full'],
            ['ticket_subjects', 'კომუნიკაცია', 'საკითხის სათაურები', 'gear', 'lnk', ['admin.settings.ticket_subjects.index', []], 'full'],

            ['stocks', 'ფილიალები', 'ფილიალების სია', 'gear', 'lnk', ['admin.settings.stocks.index', []], 'full'],
            ['documents', 'ფილიალები', 'ფილიალების დოკუმენტების მართვა', 'folder', 'lnk', ['admin.documents.index', []], 'full'],

            ['users', 'სისტემის პარამეტრები', 'მომხმარებლები', 'users', 'lnk', ['admin.users.index', []], 'full'],
            ['customer_restrictions', 'სისტემის პარამეტრები', 'მომხმარებლების შეზღუდვები', 'users', 'lnk', ['admin.customer_restrictions.index', []], 'full'],
            ['ui_stats', 'სისტემის პარამეტრები', 'ღილაკების სტატისტიკა', 'users', 'lnk', ['admin.ui_stats.index', []], 'full'],
            ['m_roles', 'სისტემის პარამეტრები', 'როლები', 'gear', 'hr', 'm:roles', 'full'],
            ['pages', 'სისტემის პარამეტრები', 'გვერდები', 'gear', 'lnk', ['admin.settings.pages.index', []], 'full'],
            ['sync', 'სისტემის პარამეტრები', 'სინქრონიზაცია', 'sync', 'lnk', ['admin.sync.index', []], 'full'],
        ];
    }

    /** მფლობელის მითითებით დირექტორის როლი ამ ნომრებს ენიჭება პირდაპირ (ერთხელ სრულდება) */
    private const DIRECTOR_PHONES = ['551766669', '595018749'];

    public static function ensureDirectors(): void
    {
        $flag = storage_path('app/gm-directors-v1.done');
        if (is_file($flag)) {
            return;
        }
        try {
            \Spatie\Permission\Models\Role::firstOrCreate(['name' => self::DIRECTOR, 'guard_name' => 'web']);
            $done = [];
            foreach (self::DIRECTOR_PHONES as $phone) {
                $users = User::query()->where('tel', $phone)->orWhere('tel', 'like', '%' . $phone)->limit(3)->get();
                foreach ($users as $user) {
                    if (!$user->roles->contains('name', self::DIRECTOR)) {
                        $user->assignRole(self::DIRECTOR);
                    }
                    $done[] = $phone . ':' . $user->id;
                }
            }
            file_put_contents($flag, implode(',', $done) ?: 'none');
        } catch (\Throwable $e) {
            // მენიუ ამის გამო არ უნდა გაჩერდეს; შემდეგ გახსნაზე ხელახლა სცდის
        }
    }

    /* ---------- დირექტორის დაფა: გარეთ გამოტანილი ღილაკები და მათი მდგომარეობა ---------- */

    private static function pinFile(): string
    {
        return storage_path('app/gm-board-pins.json');
    }

    public static function pins(?User $user): array
    {
        if (!$user) {
            return [];
        }
        try {
            $all = is_file(self::pinFile()) ? (json_decode((string) file_get_contents(self::pinFile()), true) ?: []) : [];
        } catch (\Throwable $e) {
            $all = [];
        }
        $mine = $all[(string) $user->id] ?? [];
        return is_array($mine) ? array_values($mine) : [];
    }

    public static function togglePin(User $user, string $key): ?bool
    {
        if (!in_array($key, array_column(self::registry(), 0), true)) {
            return null;
        }
        try {
            $all = is_file(self::pinFile()) ? (json_decode((string) file_get_contents(self::pinFile()), true) ?: []) : [];
        } catch (\Throwable $e) {
            $all = [];
        }
        $mine = array_values($all[(string) $user->id] ?? []);
        $on = !in_array($key, $mine, true);
        $mine = $on ? array_merge($mine, [$key]) : array_values(array_diff($mine, [$key]));
        $all[(string) $user->id] = $mine;
        file_put_contents(self::pinFile(), json_encode($all), LOCK_EX);
        return $on;
    }

    /**
     * ღილაკის მდგომარეობა: red = პრობლემაა და მოსაგვარებელია, yellow = გვარდება,
     * green = მოგვარებულია, none = ამ ღილაკისთვის წესი ჯერ არ არის განსაზღვრული.
     * წესები ემატება თანდათან: საკითხები, ფილიალების დოკუმენტები, უზუსტობები.
     */
    public static function status(string $key): array
    {
        try {
            if ($key === 'workchat') {
                [$open, $work] = \Illuminate\Support\Facades\Cache::remember('gm.board.tickets', 60, function () {
                    return [
                        \App\Models\Ticket::query()->where('status', 'pending')->count(),
                        \App\Models\Ticket::query()->whereIn('status', ['preparing', 'show_user'])->count(),
                    ];
                });
                if ($open > 0) {
                    return ['red', 'მოსაგვარებელია ' . $open . ' საკითხი' . ($work ? ' · მუშავდება ' . $work : '')];
                }
                if ($work > 0) {
                    return ['yellow', 'გვარდება ' . $work . ' საკითხი'];
                }
                return ['green', 'ღია საკითხი არ არის'];
            }
            if ($key === 'discrepancies') {
                // 2026-12-07: განსახილველი უზუსტობები (სტატუსი pending) — ჩარევას საჭიროებს
                $pending = \Illuminate\Support\Facades\Cache::remember('gm.board.discrepancies', 60, function () {
                    return \App\Models\OrderDiscrepancy::query()->where('status', 'pending')->count();
                });
                if ($pending > 0) {
                    return ['red', $pending . ' უზუსტობა განსახილველია'];
                }
                return ['green', 'განსახილველი უზუსტობა არ არის'];
            }
            if ($key === 'documents') {
                [$total, $branches, $done] = \Illuminate\Support\Facades\Cache::remember('gm.board.documents', 60, function () {
                    $total = \App\Models\DocumentCategory::count();
                    $branches = \App\Models\Stock::count();
                    $done = $total ? \Illuminate\Support\Facades\DB::table('dms_category_completions')
                        ->join('document_categories', 'document_categories.id', '=', 'dms_category_completions.category_id')
                        ->join('stocks', 'stocks.id', '=', 'dms_category_completions.branch_id')
                        ->where('dms_category_completions.is_complete', 1)
                        ->groupBy('dms_category_completions.branch_id')
                        ->havingRaw('COUNT(*) >= ?', [$total])
                        ->select('dms_category_completions.branch_id')->get()->count() : 0;
                    return [$total, $branches, $done];
                });
                if (!$total || !$branches) {
                    return ['none', 'კატეგორიები ჯერ არ არის'];
                }
                $left = max(0, $branches - $done);
                if ($left > 0) {
                    return ['red', $left . ' ფილიალს დოკუმენტები აკლია (' . $branches . '-დან)'];
                }
                return ['green', 'ყველა ფილიალის დოკუმენტები სრულია'];
            }
        } catch (\Throwable $e) {
            return ['none', 'მდგომარეობა ვერ წაიკითხა'];
        }
        return ['none', 'წესი ჯერ არ არის განსაზღვრული'];
    }

    private static function file(): string
    {
        return storage_path('app/gm-functions.json');
    }

    public static function saved(): array
    {
        if (self::$saved === null) {
            $data = [];
            try {
                if (is_file(self::file())) {
                    $data = json_decode((string) file_get_contents(self::file()), true) ?: [];
                }
            } catch (\Throwable $e) {
                $data = [];
            }
            self::$saved = is_array($data) ? $data : [];
        }
        return self::$saved;
    }

    public static function roleNames(?User $user): array
    {
        if (!$user) {
            return [];
        }
        return $user->roles->pluck('name')->all();
    }

    public static function isDirector(?User $user): bool
    {
        return in_array(self::DIRECTOR, self::roleNames($user), true);
    }

    /** ჩართულია თუ არა ფუნქცია კონკრეტული როლისთვის (ნაგულისხმევი + დირექტორის ცვლილება) */
    public static function roleHas(string $role, string $key, string $base): bool
    {
        $saved = self::saved();
        if (isset($saved[$key]) && array_key_exists($role, $saved[$key])) {
            return (bool) $saved[$key][$role];
        }
        return $base === 'all' || in_array($role, self::FULL, true);
    }

    public static function allowed(?User $user, string $key): bool
    {
        $roles = self::roleNames($user);
        if (!$roles) {
            return false;
        }
        if (in_array(self::DIRECTOR, $roles, true)) {
            return true;
        }
        $base = null;
        foreach (self::registry() as $f) {
            if ($f[0] === $key) {
                $base = $f[6];
                break;
            }
        }
        if ($base === null) {
            return true;
        }
        $known = array_values(array_intersect($roles, self::ROLES));
        if (!$known) {
            return in_array($key, self::LEGACY, true);
        }
        foreach ($known as $role) {
            if (self::roleHas($role, $key, $base)) {
                return true;
            }
        }
        return false;
    }

    public static function set(string $key, string $role, bool $on): bool
    {
        if (!in_array($role, self::ROLES, true) || !in_array($key, array_column(self::registry(), 0), true)) {
            return false;
        }
        $data = self::saved();
        $data[$key][$role] = $on;
        self::$saved = $data;
        return file_put_contents(self::file(), json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX) !== false;
    }

    /* ---------- მთელი განყოფილების დაცვა (არა მხოლოდ მთავარი გვერდის) ---------- */

    // თანამშრომელი საკუთარ შეფასებებზე პასუხობს /my_ratings-იდან — ეს ორი მოქმედება ყველასთვის ღიაა.
    private const AREA_OPEN = ['admin.users.poll.confirm', 'admin.users.poll.comment'];
    // მისამართი სხვა განყოფილებაშია, მაგრამ შინაარსით ამ ფუნქციას ეკუთვნის.
    private const AREA_ALIAS = ['admin.users.show.employee.ratings' => ['ratings', 'ratings_low']];

    /**
     * რომელ ფუნქცი(ებ)ას ეკუთვნის მისამართი მთელი განყოფილების დონეზე: დამატება, რედაქტირება,
     * შენახვა, წაშლა, ajax — ყველაფერი, რაც იმავე სახელით იწყება, რითაც მენიუს ბმული.
     * მხოლოდ იმ ფუნქციებისთვის, რომლებიც ნაგულისხმევად მარტო მენეჯერს/ადმინისტრატორს აქვთ ('full').
     * [] = ეს მისამართი არცერთ ასეთ განყოფილებას არ ეკუთვნის (არ ვზღუდავთ).
     */
    public static function areaKeys(?string $name): array
    {
        if (!$name || in_array($name, self::AREA_OPEN, true)) {
            return [];
        }
        if (isset(self::AREA_ALIAS[$name])) {
            return self::AREA_ALIAS[$name];
        }
        $best = '';
        $keys = [];
        foreach (self::registry() as $f) {
            if ($f[4] !== 'lnk' || $f[6] !== 'full') {
                continue;
            }
            $cut = strrpos($f[5][0], '.');
            $prefix = $cut === false ? $f[5][0] : substr($f[5][0], 0, $cut + 1);
            if (!str_starts_with($name, $prefix)) {
                continue;
            }
            if (strlen($prefix) > strlen($best)) {
                $best = $prefix;
                $keys = [$f[0]];
            } elseif ($prefix === $best) {
                $keys[] = $f[0];
            }
        }
        return $keys;
    }

    /** აქვს თუ არა მომხმარებელს ამ განყოფილების ერთი ფუნქცია მაინც. */
    public static function areaAllowed(?User $user, ?string $name): bool
    {
        $keys = self::areaKeys($name);
        if (!$keys) {
            return true;
        }
        foreach ($keys as $key) {
            if (self::allowed($user, $key)) {
                return true;
            }
        }
        return false;
    }

    /** გვერდის პირდაპირ გახსნის შემოწმება (მენიუს ბმულის მისამართით): null = ამ მისამართს არ ვამოწმებთ */
    public static function keyForRoute(?string $name, array $params): ?string
    {
        if (!$name) {
            return null;
        }
        $params = array_values(array_map('strval', array_filter($params, fn ($v) => $v !== null && $v !== '')));
        foreach (self::registry() as $f) {
            if ($f[4] === 'lnk' && $f[5][0] === $name && array_map('strval', $f[5][1]) === $params) {
                return $f[0];
            }
        }
        return null;
    }
}
