<?php

namespace App\Support;

use App\Models\User;
use App\Services\GmFunctions;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * ზედა ძიების ველის (public/gm-search.js) მონაცემთა ნაწილი: შეკვეთები, მომხმარებლები, ფილიალები, კატეგორიები,
 * დოკუმენტები, კომპანიები, ინვოისები, სიახლეები, გვერდები, საკითხის სათაურები, მოთხოვნადი პროდუქცია, SMS, აქციები.
 * თითო ჯგუფი ჩანს მხოლოდ მაშინ, როცა მომხმარებელს იმ გვერდის გახსნის უფლება აქვს (იგივე შემოწმება, რაც IsAdmin-ში).
 * მხოლოდ კითხულობს. ერთი ჯგუფის შეცდომა დანარჩენს არ აჩერებს.
 */
class GmFind
{
    private const PER = 5;

    /** ბოლო გაშვებისას გამორთული ჯგუფების შეცდომები (შემოწმებისთვის) */
    public static array $errors = [];

    /** ბოლო გაშვებისას თითო ჯგუფის დრო, მწმ */
    public static array $ms = [];

    /** @return array<int, array{t: string, items: array<int, array{l: string, s: string, h: string}>}> */
    public static function run(User $user, string $q, string $alt = ''): array
    {
        $variants = [];
        foreach ([$q, $alt] as $text) {
            $text = trim(preg_replace('~\s+~u', ' ', $text) ?? '');
            if (mb_strlen($text) < 2 || mb_strlen($text) > 60) {
                continue;
            }
            $words = array_slice(array_values(array_filter(explode(' ', $text), fn ($w) => $w !== '')), 0, 4);
            $words = array_map(fn ($w) => addcslashes($w, '%_\\'), $words);
            if ($words && !in_array($words, $variants, true)) {
                $variants[] = $words;
            }
        }
        if (!$variants) {
            return [];
        }
        $num = ctype_digit(trim($q)) && strlen(trim($q)) <= 12 ? (int) trim($q) : null;
        $out = [];
        self::$people = null;
        self::$ms = [];
        foreach (['orders', 'users', 'stocks', 'categories', 'documents', 'companies', 'invoices', 'requested', 'blogs', 'pages', 'subjects', 'sms', 'promos'] as $group) {
            $t0 = microtime(true);
            try {
                $items = self::$group($user, $variants, $num);
            } catch (\Throwable $e) {
                $items = null;
                self::$errors[$group] = mb_substr($e->getMessage(), 0, 160);
            }
            self::$ms[$group] = (int) round((microtime(true) - $t0) * 1000);
            if ($items && !empty($items[1])) {
                $out[] = ['t' => $items[0], 'items' => array_values($items[1])];
            }
        }
        return $out;
    }

    /* ---------- საერთო ---------- */

    private static function can(User $user, string $route, array $params = []): bool
    {
        if (!GmFunctions::areaAllowed($user, $route)) {
            return false;
        }
        $key = GmFunctions::keyForRoute($route, $params);
        return !$key || GmFunctions::allowed($user, $key);
    }

    /** ცხრილის ნამდვილი სვეტები (დღეში ერთხელ იკითხება) — ძიება მხოლოდ არსებულ სვეტებს ეხება. */
    private static function cols(string $table, array $want): array
    {
        $all = Cache::remember('gm_find_cols_v1:' . $table, 86400, function () use ($table) {
            try {
                return Schema::hasTable($table) ? Schema::getColumnListing($table) : [];
            } catch (\Throwable $e) {
                return [];
            }
        });
        return array_values(array_intersect($want, $all));
    }

    private static function has(string $table, string $col): bool
    {
        return (bool) self::cols($table, [$col]);
    }

    /** ყველა სიტყვა უნდა შეხვდეს რომელიმე სვეტში; ვარიანტები (ქართული / ლათინურით აკრეფილი) ერთმანეთს ენაცვლება. */
    private static function match($query, array $cols, array $variants, ?\Closure $extra = null): void
    {
        $query->where(function ($outer) use ($cols, $variants, $extra) {
            foreach ($variants as $words) {
                $outer->orWhere(function ($all) use ($cols, $words) {
                    foreach ($words as $w) {
                        $all->where(function ($any) use ($cols, $w) {
                            foreach ($cols as $c) {
                                $any->orWhere($c, 'like', '%' . $w . '%');
                            }
                        });
                    }
                });
            }
            if ($extra) {
                $extra($outer);
            }
        });
    }

    private static function table(string $table)
    {
        $q = DB::table($table);
        if (self::has($table, 'deleted_at')) {
            $q->whereNull($table . '.deleted_at');
        }
        return $q;
    }

    private static function day($value): string
    {
        try {
            return $value ? \Carbon\Carbon::parse($value)->format('d.m.Y') : '';
        } catch (\Throwable $e) {
            return '';
        }
    }

    private static function clip($text, int $n = 70): string
    {
        $text = trim(preg_replace('~\s+~u', ' ', strip_tags((string) $text)) ?? '');
        return mb_strlen($text) > $n ? mb_substr($text, 0, $n - 1) . '…' : $text;
    }

    private static function sub(array $parts): string
    {
        return implode(' · ', array_values(array_filter(array_map(fn ($p) => self::clip($p, 50), $parts), fn ($p) => $p !== '')));
    }

    private static ?array $people = null;

    /** სახელით, გვარით ან ტელეფონით ნაპოვნი ადამიანები (ერთ ძიებაში ერთხელ ითვლება). */
    private static function userIds(array $variants): array
    {
        if (self::$people !== null) {
            return self::$people;
        }
        $cols = self::cols('users', ['name', 'surname', 'tel']);
        if (!$cols) {
            return self::$people = [];
        }
        $q = self::table('users');
        self::match($q, $cols, $variants);
        return self::$people = $q->orderByDesc('id')->limit(40)->pluck('id')->all();
    }

    /* ---------- ჯგუფები ---------- */

    /** ცხრილის ბოლო N ჩანაწერის ქვედა ზღვარი (id) — დიდ ცხრილებში ძიება მხოლოდ ბოლო ნაწილს კითხულობს. */
    private static function floor(string $table, int $last): int
    {
        return max(0, (int) DB::table($table)->max('id') - $last);
    }

    private static function indexed(string $table, string $col): bool
    {
        return (bool) Cache::remember('gm_find_idx_v1:' . $table . ':' . $col, 86400, function () use ($table, $col) {
            try {
                foreach (DB::select('SHOW INDEX FROM `' . $table . '`') as $i) {
                    if ($i->Column_name === $col && (int) $i->Seq_in_index === 1) {
                        return 1;
                    }
                }
            } catch (\Throwable $e) {
            }
            return 0;
        });
    }

    /**
     * შეკვეთები: ნომრით ან id-ით, და მყიდველის/თანამშრომლის სახელით ან ტელეფონით. სამი ცალკე მოკლე მოთხოვნა —
     * ერთიანი „ან“ პირობა მთელ ცხრილს კითხულობდა (2 წმ-მდე). ნომრით ძიება, თუ სვეტს ინდექსი არ აქვს, ბოლო 40 000 შეკვეთაშია.
     */
    private static function orders(User $user, array $variants, ?int $num): ?array
    {
        if (!GmFunctions::allowed($user, 'orders') || !self::cols('orders', ['order_number'])) {
            return null;
        }
        $roles = GmFunctions::roleNames($user);
        $boss = in_array('ადმინისტრატორი', $roles, true) || in_array(GmFunctions::DIRECTOR, $roles, true);
        $employee = !$boss && in_array('თანამშრომელი', $roles, true);
        $stock = (int) $user->stock_id;
        if ($employee && !$stock) {
            return null;
        }
        // ხილვადობა — როგორც შეკვეთების სიაში (AdminOrderController::getOrdersForAjax)
        $base = function () use ($boss, $employee, $stock) {
            $q = self::table('orders');
            if ($boss) {
                return $q;
            }
            if ($employee) {
                return $q->where(function ($w) use ($stock) {
                    $w->where(fn ($a) => $a->where('status', 2)->where('stock_id', $stock))
                      ->orWhere(fn ($b) => $b->where('status', 3)->where('admin_stock_id', $stock));
                });
            }
            return $q->where(function ($w) use ($stock) {
                if ($stock) {
                    $w->where('admin_stock_id', $stock)->orWhere('stock_id', $stock);
                }
                $w->orWhere(fn ($n) => $n->whereNull('admin_stock_id')->whereNull('stock_id'));
            });
        };
        $pick = ['id', 'order_number', 'user_id', 'order_type', 'status', 'created_at'];
        $found = collect();
        if ($num !== null) {
            $found = $found->concat($base()->where('orders.id', $num)->limit(1)->get($pick));
        }
        $codes = [];
        foreach ($variants as $words) {
            if (count($words) === 1 && preg_match('~\d~', $words[0]) && mb_strlen($words[0]) >= 3) {
                $codes[] = $words[0];
            }
        }
        if ($codes) {
            $q = $base();
            $fast = self::indexed('orders', 'order_number');
            if (!$fast) {
                $q->where('orders.id', '>', self::floor('orders', 40000));
            }
            $q->where(function ($w) use ($codes, $fast) {
                foreach ($codes as $c) {
                    $w->orWhere('order_number', 'like', ($fast ? '' : '%') . $c . '%');
                }
            });
            $found = $found->concat($q->orderByDesc('id')->limit(self::PER)->get($pick));
        }
        $people = self::userIds($variants);
        if ($people) {
            $found = $found->concat($base()->whereIn('orders.user_id', $people)->orderByDesc('id')->limit(self::PER)->get($pick));
        }
        $rows = $found->unique('id')->sortByDesc('id')->take(self::PER)->values();
        if ($rows->isEmpty()) {
            return null;
        }
        $names = self::table('users')->whereIn('id', $rows->pluck('user_id')->filter()->unique()->all())->get(['id', 'name', 'surname'])->keyBy('id');
        $items = [];
        foreach ($rows as $r) {
            $u = $names[$r->user_id] ?? null;
            $items[] = [
                'l' => 'შეკვეთა № ' . ($r->order_number ?: $r->id),
                's' => self::sub([(int) $r->order_type === 3 ? 'ფილიალებს შორის' : 'საიტის შეკვეთა', $u ? trim($u->name . ' ' . $u->surname) : '', self::day($r->created_at)]),
                // თანამშრომელს — იგივე ფანჯარა, რასაც სიიდან ხსნის (გაგზავნა: სტატუსი 2, მიღება: სტატუსი 3)
                'h' => $employee ? '/admin/orders/edit/' . $r->id . '/' . ((int) $r->status === 2 ? 2 : 1) : '/admin/orders/show/' . $r->id,
            ];
        }
        return ['შეკვეთები', $items];
    }

    private static function users(User $user, array $variants, ?int $num): ?array
    {
        if (!self::can($user, 'admin.users.index')) {
            return null;
        }
        $cols = self::cols('users', ['name', 'surname', 'tel', 'email', 'personal_num', 'promo_code', 'company_name', 'identification_code']);
        if (!$cols) {
            return null;
        }
        $q = self::table('users');
        self::match($q, $cols, $variants, fn ($outer) => $num !== null && $num < 100000000 ? $outer->orWhere('users.id', $num) : null);
        if (self::has('users', 'is_admin')) {
            $q->orderByDesc('is_admin');
        }
        $rows = $q->orderByDesc('id')->limit(self::PER)->get(['id', 'name', 'surname', 'tel']);
        $roles = DB::table('model_has_roles')->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
            ->where('model_type', User::class)->whereIn('model_id', $rows->pluck('id')->all())->get(['model_id', 'name'])->groupBy('model_id');
        $items = [];
        foreach ($rows as $r) {
            $items[] = [
                'l' => trim($r->name . ' ' . $r->surname) ?: ('მომხმარებელი #' . $r->id),
                's' => self::sub([$r->tel, isset($roles[$r->id]) ? $roles[$r->id]->pluck('name')->implode(', ') : 'მყიდველი']),
                'h' => '/admin/users/' . $r->id . '/edit',
            ];
        }
        return ['მომხმარებლები', $items];
    }

    private static function stocks(User $user, array $variants, ?int $num): ?array
    {
        if (!self::can($user, 'admin.settings.stocks.index')) {
            return null;
        }
        $cols = self::cols('stocks', ['title', 'address', 'phone', 'tel']);
        if (!$cols) {
            return null;
        }
        $q = self::table('stocks');
        self::match($q, $cols, $variants);
        $items = [];
        foreach ($q->orderBy('id')->limit(self::PER)->get() as $r) {
            $items[] = ['l' => self::clip($r->title ?? ('ფილიალი #' . $r->id)), 's' => self::sub([$r->address ?? '']), 'h' => '/admin/settings/stocks/edit/' . $r->id];
        }
        return ['ფილიალები', $items];
    }

    private static function categories(User $user, array $variants, ?int $num): ?array
    {
        if (!self::can($user, 'admin.settings.categories.index')) {
            return null;
        }
        $cols = self::cols('categories', ['title']);
        if (!$cols) {
            return null;
        }
        $q = self::table('categories');
        self::match($q, $cols, $variants);
        $typed = self::has('categories', 'type');
        if ($typed) {
            $q->orderByDesc('type');
        }
        $items = [];
        foreach ($q->orderBy('title')->limit(self::PER)->get() as $r) {
            $main = !$typed || (int) $r->type === 2;
            $items[] = ['l' => self::clip($r->title), 's' => $main ? 'მთავარი კატეგორია' : 'ქვეკატეგორია', 'h' => $main ? '/admin/settings/categories/edit/' . $r->id : '/admin/settings/categories'];
        }
        return ['კატეგორიები', $items];
    }

    private static function documents(User $user, array $variants, ?int $num): ?array
    {
        if (!self::can($user, 'admin.documents.index')) {
            return null;
        }
        $cols = self::cols('documents', ['title', 'original_filename', 'description']);
        if (!$cols) {
            return null;
        }
        $q = self::table('documents');
        self::match($q, $cols, $variants);
        $rows = $q->orderByDesc('id')->limit(self::PER)->get(['id', 'title', 'original_filename', 'branch_id', 'created_at']);
        $branches = self::table('stocks')->whereIn('id', $rows->pluck('branch_id')->filter()->unique()->all())->pluck('title', 'id');
        $items = [];
        foreach ($rows as $r) {
            $items[] = [
                'l' => self::clip($r->title ?: $r->original_filename),
                's' => self::sub([$branches[$r->branch_id] ?? '', $r->original_filename, self::day($r->created_at)]),
                'h' => '/admin/documents?q=' . rawurlencode((string) ($r->title ?: $r->original_filename)),
            ];
        }
        return ['ფილიალების დოკუმენტები', $items];
    }

    private static function companies(User $user, array $variants, ?int $num): ?array
    {
        if (!self::can($user, 'admin.documents.companies.index')) {
            return null;
        }
        $items = [];
        $cols = self::cols('dms_companies', ['name', 'identification_code', 'contact_person', 'phone', 'email', 'address', 'notes']);
        if ($cols) {
            $q = self::table('dms_companies');
            self::match($q, $cols, $variants);
            foreach ($q->orderBy('name')->limit(self::PER)->get() as $r) {
                $items[] = ['l' => self::clip($r->name), 's' => self::sub(['კომპანია', $r->identification_code ?? '', $r->contact_person ?? '', $r->phone ?? '']), 'h' => '/admin/documents/companies/' . $r->id];
            }
        }
        $cols = self::cols('dms_company_documents', ['title', 'description', 'original_filename']);
        if ($cols) {
            $q = self::table('dms_company_documents');
            self::match($q, $cols, $variants);
            $rows = $q->orderByDesc('id')->limit(self::PER)->get(['id', 'company_id', 'title', 'original_filename']);
            $names = self::table('dms_companies')->whereIn('id', $rows->pluck('company_id')->unique()->all())->pluck('name', 'id');
            foreach ($rows as $r) {
                $items[] = ['l' => self::clip($r->title ?: $r->original_filename), 's' => self::sub(['კომპანიის დოკუმენტი', $names[$r->company_id] ?? '']), 'h' => '/admin/documents/companies/' . $r->company_id];
            }
        }
        return ['კომპანიები და მათი დოკუმენტები', array_slice($items, 0, 8)];
    }

    private static function invoices(User $user, array $variants, ?int $num): ?array
    {
        // ინვოისების გვერდი ფუნქციების ცხრილში არ არის — ძიებაში მხოლოდ მათ, ვისაც ფინანსური გვერდები (ტრანზაქციები) აქვს
        if (!self::can($user, 'admin.invoices.index') || !GmFunctions::allowed($user, 'transactions')) {
            return null;
        }
        if (!self::cols('invoices', ['number'])) {
            return null;
        }
        $rc = self::cols('invoice_recipients', ['name', 'identification_code', 'contact_person', 'phone', 'email']);
        $recipients = [];
        if ($rc) {
            $rq = self::table('invoice_recipients');
            self::match($rq, $rc, $variants);
            $recipients = $rq->limit(30)->pluck('id')->all();
        }
        $q = self::table('invoices');
        self::match($q, ['number'], $variants, fn ($outer) => $recipients ? $outer->orWhereIn('recipient_id', $recipients) : null);
        $rows = $q->orderByDesc('id')->limit(self::PER)->get(['id', 'number', 'recipient_id', 'total', 'currency', 'issue_date']);
        $names = self::table('invoice_recipients')->whereIn('id', $rows->pluck('recipient_id')->unique()->all())->pluck('name', 'id');
        $items = [];
        foreach ($rows as $r) {
            $items[] = [
                'l' => 'ინვოისი ' . $r->number,
                's' => self::sub([$names[$r->recipient_id] ?? '', $r->total !== null ? rtrim(rtrim(number_format((float) $r->total, 2, '.', ' '), '0'), '.') . ' ' . ($r->currency ?: '') : '', self::day($r->issue_date)]),
                'h' => '/admin/invoices/' . $r->id,
            ];
        }
        return ['ინვოისები', $items];
    }

    private static function requested(User $user, array $variants, ?int $num): ?array
    {
        if (!GmFunctions::allowed($user, 'requested')) {
            return null;
        }
        $cols = self::cols('requested_products', ['description']);
        if (!$cols) {
            return null;
        }
        $q = self::table('requested_products');
        $roles = GmFunctions::roleNames($user);
        if (!array_intersect($roles, ['ადმინისტრატორი', 'მენეჯერი', GmFunctions::DIRECTOR])) {
            if (!(int) $user->stock_id) {
                return null;
            }
            $q->where('stock_id', (int) $user->stock_id);
        }
        self::match($q, $cols, $variants);
        $rows = $q->orderByDesc('id')->limit(self::PER)->get(['id', 'description', 'stock_id', 'created_at']);
        $branches = self::table('stocks')->whereIn('id', $rows->pluck('stock_id')->filter()->unique()->all())->pluck('title', 'id');
        $items = [];
        foreach ($rows as $r) {
            $items[] = ['l' => self::clip($r->description), 's' => self::sub([$branches[$r->stock_id] ?? '', self::day($r->created_at)]), 'h' => '/admin/requested-products'];
        }
        return ['მოთხოვნადი პროდუქცია', $items];
    }

    private static function simple(User $user, array $variants, string $route, string $table, array $want, string $title, string $link): ?array
    {
        if (!self::can($user, $route)) {
            return null;
        }
        $cols = self::cols($table, $want);
        if (!$cols) {
            return null;
        }
        $q = self::table($table);
        self::match($q, $cols, $variants);
        $items = [];
        foreach ($q->orderByDesc('id')->limit(self::PER)->get() as $r) {
            $label = '';
            foreach ($cols as $c) {
                if (trim((string) ($r->$c ?? '')) !== '') {
                    $label = self::clip($r->$c);
                    break;
                }
            }
            $items[] = ['l' => $label ?: ('#' . $r->id), 's' => self::sub([self::day($r->created_at ?? null)]), 'h' => str_replace('{id}', (string) $r->id, $link)];
        }
        return [$title, $items];
    }

    private static function blogs(User $user, array $variants, ?int $num): ?array
    {
        return self::simple($user, $variants, 'admin.blogs.index', 'blogs', ['title', 'name', 'slug'], 'სიახლეები', '/admin/blogs/edit/{id}');
    }

    private static function pages(User $user, array $variants, ?int $num): ?array
    {
        return self::simple($user, $variants, 'admin.settings.pages.index', 'pages', ['title', 'name', 'slug'], 'საიტის გვერდები', '/admin/settings/pages/edit/{id}');
    }

    private static function subjects(User $user, array $variants, ?int $num): ?array
    {
        return self::simple($user, $variants, 'admin.settings.ticket_subjects.index', 'ticket_subjects', ['title'], 'საკითხის სათაურები', '/admin/settings/ticket_subjects/edit/{id}');
    }

    /** SMS — ბოლო 30 000 გაგზავნილში და მხოლოდ ნომრით: ტექსტში ერთჯერადი კოდებია და ძიებით მათი გამოცნობა არ უნდა შეიძლებოდეს. */
    private static function sms(User $user, array $variants, ?int $num): ?array
    {
        if ($num === null || $num < 10000 || !self::can($user, 'admin.sms_histories.index')) {
            return null;
        }
        $cols = self::cols('sms_histories', ['tel', 'phone', 'number', 'mobile', 'to']);
        if (!$cols) {
            return null;
        }
        $q = self::table('sms_histories')->where('id', '>', self::floor('sms_histories', 30000));
        self::match($q, [$cols[0]], $variants);
        $col = $cols[0];
        $items = [];
        foreach ($q->orderByDesc('id')->limit(3)->get(['id', $col, 'created_at']) as $r) {
            $items[] = ['l' => 'SMS ნომერზე ' . self::clip($r->$col, 20), 's' => self::sub([self::day($r->created_at)]), 'h' => '/admin/sms_histories'];
        }
        return ['გაგზავნილი SMS', $items];
    }

    private static function promos(User $user, array $variants, ?int $num): ?array
    {
        if (!class_exists(\App\Http\Controllers\GtPromoController::class)) {
            return null;
        }
        [$plan, $confirm] = \App\Http\Controllers\GtPromoController::rightsOf($user);
        if (!$plan && !$confirm) {
            return null;
        }
        $file = storage_path('app/gt-promo.json');
        $data = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
        $list = is_array($data) && is_array($data['items'] ?? null) ? $data['items'] : [];
        $items = [];
        foreach ($list as $c) {
            if (!is_array($c)) {
                continue;
            }
            $name = (string) ($c['name'] ?? $c['title'] ?? '');
            if ($name === '') {
                continue;
            }
            $low = mb_strtolower($name);
            $hit = false;
            foreach ($variants as $words) {
                $all = true;
                foreach ($words as $w) {
                    if (mb_strpos($low, mb_strtolower(stripcslashes($w))) === false) {
                        $all = false;
                        break;
                    }
                }
                if ($all) {
                    $hit = true;
                    break;
                }
            }
            if ($hit) {
                $items[] = ['l' => self::clip($name), 's' => self::sub([is_string($c['start'] ?? null) ? self::day($c['start']) : '', is_string($c['end'] ?? null) ? self::day($c['end']) : '']), 'h' => '/admin/promotions'];
                if (count($items) >= self::PER) {
                    break;
                }
            }
        }
        return ['აქციები', $items];
    }
}
