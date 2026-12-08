{{--
    ერთიანი გვერდითი მენიუ (ნავიგაციის რუკა).
    ერთი სია, ერთი თანმიმდევრობა (მფლობელის განლაგება, 2026-12-07): მთავარი → HR → შეკვეთები →
    პროდუქცია და საწყობი → სალარო → ინვოისები → აქციები → კომუნიკაცია → ფილიალები → სისტემის პარამეტრები → დირექტორი.
    ჯგუფები, სათაურები და რიგი: App\Services\GmFunctions::registry().
    როლების წესები გადმოტანილია admin/partials/sidebar.blade.php-დან უცვლელად.
    სტილი: public/gm-nav.css, ქცევა: public/gm-nav.js.
--}}
@php
    $u = auth()->user();
    $is = fn (string ...$roles) => $u && collect($roles)->contains(fn ($r) => $u->hasRole($r));

    $admin    = $is('ადმინისტრატორი');
    $manager  = $is('მენეჯერი');
    $stock    = $is('საწყობის თანამშრომელი');
    $employee = $is('თანამშრომელი');
    $seo      = $is('SEO მენეჯერი');

    $hrRole   = \App\Services\Hr\HrDirectory::roleOf($u);
    $cashRole = \App\Services\Cash\CashDirectory::roleOf($u);
    $invoices = $u && (int) $u->is_admin === 1 && $u->hasAnyRole(config('invoices.roles', []));

    $ic = [
        'home'    => '<path d="M3 10.5 12 3l9 7.5V21H3z"/><path d="M9 21v-6h6v6"/>',
        'req'     => '<rect x="6" y="3" width="12" height="18" rx="3"/><path d="M9 10h6M9 14h4"/>',
        'clock'   => '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        'chat'    => '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
        'survey'  => '<path d="M4 5h16v11H9l-5 4z"/><path d="m9 10 2 2 4-4"/>',
        'folder'  => '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
        'card'    => '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M15 15h3"/>',
        'star'    => '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
        'bag'     => '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
        'up'      => '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
        'down'    => '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
        'check'   => '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 14l2 2 4-4"/>',
        'warn'    => '<path d="M12 3 2 20h20z"/><path d="M12 10v5M12 18v.5"/>',
        'box'     => '<path d="M12 3 3 7.5v9L12 21l9-4.5v-9z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
        'grid'    => '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
        'wallet'  => '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M3 11h18M7 15h3"/>',
        'users'   => '<circle cx="9" cy="9" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5.5a3.5 3.5 0 0 1 0 7M18 20a6.5 6.5 0 0 0-2-4.7"/>',
        'chart'   => '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>',
        'bell'    => '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
        'sync'    => '<path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
        'doc'     => '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
        'case'    => '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
        'gear'    => '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
        'globe'   => '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
        'tag'     => '<path d="M3 4h8l10 10-7 7L3 10z"/><circle cx="7.2" cy="7.5" r="1.1"/>',
        'shield'  => '<path d="m12 2 8 3v6.3c0 4.5-4.6 8-8 9.8-3.7-1.8-8-5.3-8-9.8V5z"/><path d="m8 11 2.8 2.8 5.6-5.8"/>',
    ];

    // პუნქტი: [სათაური, ხატულა, ბმული ან null, HR-ის ხედი ან null, ახალ ფანჯარაში?]
    $hr  = fn ($label, $icon, $view) => [$label, $icon, '/hr', $view, false];
    $lnk = fn ($label, $icon, $url, $blank = false) => [$label, $icon, $url, null, $blank];

    $groups = [];

    // ფუნქციები როლების მიხედვით: ნაგულისხმევი + დირექტორის ჩართვა/გამორთვა (App\Services\GmFunctions)
    $fn = \App\Services\GmFunctions::class;
    $fn::ensureDirectors();
    if ($u) { $u->unsetRelation('roles'); }
    $director = $fn::isDirector($u);
    $hrManage = $hrRole === 'admin' || $hrRole === 'manager';
    $by = [];
    $names = [];
    foreach ($fn::registry() as [$key, $group, $label, $icon, $kind, $target, $base]) {
        $names[$key] = $label;
        if ($kind === 'gt') {
            continue;   // აქციები — ქვემოთ, GtPromoController::rightsOf()-ით
        }
        if (!$fn::allowed($u, $key)) {
            continue;
        }
        if ($key === 'm_roles' && !($director && $hrRole === 'admin')) {
            continue;
        }
        if ($kind === 'hr') {
            if (!$hrRole || (str_starts_with($target, 'm:') && !$hrManage)) {
                continue;
            }
            $by[$group][] = $hr($label, $icon, $target);
        } else {
            try {
                $by[$group][] = $lnk($label, $icon, route($target[0], $target[1]), $key === 'site');
            } catch (\Throwable $e) {
                // არარსებული მისამართი მენიუს არ უნდა ამტვრევდეს
            }
        }
    }

    $groups[] = ['', $by['მთავარი'] ?? []];
    $groups[] = ['HR', $by['HR'] ?? []];
    $groups[] = ['შეკვეთები', $by['შეკვეთები'] ?? []];
    $groups[] = ['პროდუქცია და საწყობი', $by['პროდუქცია და საწყობი'] ?? []];

    // სალარო: /cash მენეჯერს სალაროების მართვას უხსნის, თანამშრომელს — ფილიალის სალაროს; /cash/employee — ფილიალის მხარე.
    $cash = [];
    if ($cashRole === 'manager') {
        $cash[] = $lnk('ფილიალის სალარო', 'wallet', route('cash.employee'));
        $cash[] = $lnk('სალაროების მართვა', 'wallet', route('cash.entry'));
    } elseif ($cashRole) {
        $cash[] = $lnk('ფილიალის სალარო', 'wallet', route('cash.entry'));
    }
    $groups[] = ['სალარო', $cash];

    $inv = [];
    if ($admin && $invoices) {
        $inv[] = $lnk('ყველა ინვოისი', 'doc', route('admin.invoices.index'));
        $inv[] = $lnk('ახალი ინვოისი', 'doc', route('admin.invoices.create'));
        $inv[] = $lnk('გამგზავნები', 'users', route('admin.invoices.senders.index'));
        $inv[] = $lnk('მიმღებები', 'users', route('admin.invoices.recipients.index'));
    }
    $groups[] = ['ინვოისები', $inv];

    // აქციები: იგივე წესი, რაც გვერდს, მის API-ს და gt-admin.js-ს აქვს. data-gt-promo-ს გამო gt-admin.js მეორედ აღარ ამატებს
    // და მხოლოდ დასადასტურებელთა რაოდენობას აწერს. ვარსკვლავი არ აქვს — მთავარ გვერდზე ამ ღილაკებს gt-admin.js ხატავს.
    $promo = [];
    try {
        $pr = class_exists(\App\Http\Controllers\GtPromoController::class) && method_exists(\App\Http\Controllers\GtPromoController::class, 'rightsOf')
            ? \App\Http\Controllers\GtPromoController::rightsOf($u) : [false, false];
        if (!empty($pr[0])) {
            $promo[] = [$names['promo_plan'] ?? 'აქციების დაგეგმვა', 'tag', '/admin/promotions', null, false, '1'];
        }
        if (!empty($pr[1])) {
            $promo[] = [$names['promo_confirm'] ?? 'აქციების დადასტურება', 'shield', '/admin/promotions?as=reviewer', null, false, '2'];
        }
    } catch (\Throwable $e) {
        $promo = [];
    }
    $groups[] = ['აქციები', $promo];

    $groups[] = ['კომუნიკაცია', $by['კომუნიკაცია'] ?? []];
    $groups[] = ['ფილიალები', $by['ფილიალები'] ?? []];
    $groups[] = ['სისტემის პარამეტრები', $by['სისტემის პარამეტრები'] ?? []];

    if ($director) {
        try {
            $groups[] = ['დირექტორი', [$lnk('დირექტორის დაფა', 'grid', route('admin.board.index')), $lnk('ფუნქციების ჩართვა / გამორთვა', 'gear', route('admin.functions.index'))]];
        } catch (\Throwable $e) {
        }
    }

    // რეესტრში ახალი ჯგუფი რომ გაჩნდეს და აქ ჯერ არ იყოს ჩამოთვლილი — ბოლოში მაინც გამოჩნდეს
    foreach ($by as $g => $items) {
        if (!in_array($g, ['მთავარი', 'HR', 'შეკვეთები', 'პროდუქცია და საწყობი', 'კომუნიკაცია', 'ფილიალები', 'სისტემის პარამეტრები'], true)) {
            $groups[] = [$g, $items];
        }
    }
@endphp
<nav id="gm-nav" aria-label="მთავარი მენიუ">
    @foreach($groups as [$title, $items])
        @continue(empty($items))
        @if($title)
            <div class="gn-t" @if($title === 'აქციები') data-gt-promo="t" @endif>{{ $title }}</div>
        @endif
        @foreach($items as $it)
            @php([$label, $icon, $url, $view, $blank] = $it)
            @php($gp = $it[5] ?? null)
            <a class="gn-i" href="{{ $url }}" data-ic="{{ $icon }}" @if($gp) data-gt-promo="{{ $gp }}" @endif @if($view) data-v="{{ $view }}" @endif @if($blank) target="_blank" rel="noopener" data-ext="1" @endif>
                <svg viewBox="0 0 24 24" aria-hidden="true">{!! $ic[$icon] ?? $ic['doc'] !!}</svg>
                <span class="gn-l">{{ $label }}</span>
                @unless($gp)
                    <button type="button" class="gn-p" aria-label="მთავარ გვერდზე გამოტანა">☆</button>
                @endunless
            </a>
        @endforeach
    @endforeach
    <button type="button" class="gn-i gn-e" id="gn-edit">
        <svg viewBox="0 0 24 24" aria-hidden="true">{!! $ic['star'] !!}</svg>
        <span class="gn-l">გარეთ გამოტანა (<span id="gn-n">0</span>)</span>
    </button>
</nav>
