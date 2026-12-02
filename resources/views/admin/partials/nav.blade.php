{{--
    ერთიანი გვერდითი მენიუ (ნავიგაციის რუკა).
    ერთი სია, ერთი თანმიმდევრობა: მთავარი → ჩემი სამუშაო → მაღაზია → სალარო → მართვა.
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
    ];

    // პუნქტი: [სათაური, ხატულა, ბმული ან null, HR-ის ხედი ან null, ახალ ფანჯარაში?]
    $hr  = fn ($label, $icon, $view) => [$label, $icon, '/hr', $view, false];
    $lnk = fn ($label, $icon, $url, $blank = false) => [$label, $icon, $url, null, $blank];

    $groups = [];

    $groups[] = [null, [$hr('მთავარი', 'home', 'home')]];

    $mine = [];
    if ($hrRole) {
        $mine[] = $hr('განაცხადები', 'req', 'requests');
        $mine[] = $hr('გრაფიკი და დრო', 'clock', 'work');
        $mine[] = $hr('სამსახურებრივი ჩატი', 'chat', 'workchat');
        $mine[] = $hr('გამოკითხვა', 'survey', 'surveys');
        $mine[] = $hr('დოკუმენტები', 'folder', 'docs');
        $mine[] = $hr('ჩემი ხელფასი', 'card', 'payslip');
    }
    if ($employee) {
        $mine[] = $lnk('ჩემი შეფასებები', 'star', route('admin.my.ratings'));
    }
    $mine[] = $lnk('საკითხები', 'doc', route('admin.tickets.index'));
    $groups[] = ['ჩემი სამუშაო', $mine];

    // HR-ის მართვის სივრცის პუნქტები: მენიუდანვე იხსნება, ცალკე შესვლის გარეშე (ჩამოსაშლელი ჯგუფი).
    if ($hrRole === 'admin' || $hrRole === 'manager') {
        $mg = [
            $hr('მართვის მთავარი', 'grid', 'm:home'),
            $hr('დასამტკიცებელი', 'check', 'm:inbox'),
            $hr('გრაფიკის მართვა', 'clock', 'm:work'),
            $hr('კონტროლი', 'chart', 'm:board'),
            $hr('თანამშრომლები', 'users', 'm:people'),
            $hr('რეპორტები', 'doc', 'm:reports'),
            $hr('რეიტინგი', 'star', 'm:staffRatings'),
        ];
        if ($hrRole === 'admin') {
            $mg[] = $hr('ვაკანსიები', 'case', 'm:vacancies');
            $mg[] = $hr('რეგისტრაციები', 'req', 'm:registrations');
            $mg[] = $hr('როლები', 'gear', 'm:roles');
            $mg[] = $hr('ადმინის პანელი', 'gear', 'm:admin');
        }
        $groups[] = ['HR მართვა', $mg];
    }

    $shop = [$lnk('შეკვეთები', 'bag', route('admin.orders.index'))];
    if ($admin || $manager || $stock || $employee) {
        $shop[] = $lnk('შეკვეთის გაგზავნა', 'up', route('admin.orders.index', [3, 2]));
        $shop[] = $lnk('შეკვეთის მიღება', 'down', route('admin.orders.index', [3, 1]));
        $shop[] = $lnk('პროდუქციის ინვენტარიზაცია', 'check', route('admin.products.my.product.stocks'));
    }
    $shop[] = $lnk('უზუსტობები', 'warn', route('admin.discrepancies.index'));
    $shop[] = $lnk('მოთხოვნადი პროდუქციები', 'box', route('admin.requested-products.index'));
    if ($admin || $stock || $seo || $manager) {
        $shop[] = $lnk('პროდუქციები', 'grid', route('admin.products.index'));
    }
    if ($admin || $seo || $manager) {
        $shop[] = $lnk('კატეგორიები', 'grid', route('admin.settings.categories.index'));
    }
    $groups[] = ['მაღაზია', $shop];

    $cash = [];
    if ($cashRole) {
        $cash[] = $lnk('სალარო', 'wallet', route('cash.entry'));
    }
    if ($cashRole === 'manager') {
        $cash[] = $lnk('სალარო · თანამშრომლის მხარე', 'wallet', route('cash.employee'));
    }
    $groups[] = ['სალარო', $cash];

    $manage = [];
    if ($admin || $manager) {
        $manage[] = $lnk('მომხმარებლები', 'users', route('admin.users.index'));
        $manage[] = $lnk('თანამშრომლის შეფასებები', 'star', route('admin.employee_ratings.index'));
        $manage[] = $lnk('თანამშრომლის შეფასებები < 20', 'star', route('admin.employee_ratings.index', 2));
        $manage[] = $lnk('კარიერა · ვაკანსიები', 'case', route('admin.career.index'));
        $manage[] = $lnk('სიახლეები', 'doc', route('admin.blogs.index'));
    }
    if ($admin) {
        $manage[] = $lnk('გამომუშავებული თანხა', 'card', route('admin.users.bonus.index'));
        $manage[] = $lnk('რეპორტები', 'chart', route('admin.reports.orders'));
        $manage[] = $lnk('ტრანზაქციები', 'card', route('admin.transactions.index'));
        $manage[] = $lnk('დოკუმენტების მართვა', 'folder', route('admin.documents.index'));
        $manage[] = $lnk('საწყობების აღწერის სტატისტიკა', 'chart', route('admin.products.product.stock.inventories'));
        $manage[] = $lnk('PUSH შეტყობინებები', 'bell', route('admin.push_notifications.index'));
        $manage[] = $lnk('გაგზავნილი შეტყობინებები', 'chat', route('admin.sms_histories.index'));
        $manage[] = $lnk('სინქრონიზაცია', 'sync', route('admin.sync.index'));
    }
    $groups[] = ['მართვა', $manage];

    $inv = [];
    if ($admin && $invoices) {
        $inv[] = $lnk('ყველა ინვოისი', 'doc', route('admin.invoices.index'));
        $inv[] = $lnk('ახალი ინვოისი', 'doc', route('admin.invoices.create'));
        $inv[] = $lnk('გამგზავნები', 'users', route('admin.invoices.senders.index'));
        $inv[] = $lnk('მიმღებები', 'users', route('admin.invoices.recipients.index'));
    }
    $groups[] = ['ინვოისები', $inv];

    $set = [];
    if ($admin) {
        $set[] = $lnk('გვერდები', 'gear', route('admin.settings.pages.index'));
        $set[] = $lnk('ფილიალები', 'gear', route('admin.settings.stocks.index'));
        $set[] = $lnk('საკითხის სათაურები', 'gear', route('admin.settings.ticket_subjects.index'));
    }
    $groups[] = ['პარამეტრები', $set];

    $groups[] = ['სხვა', [$lnk('საიტზე გადასვლა', 'globe', route('index'), true)]];
@endphp
<nav id="gm-nav" aria-label="მთავარი მენიუ">
    @foreach($groups as [$title, $items])
        @continue(empty($items))
        @if($title)
            <div class="gn-t">{{ $title }}</div>
        @endif
        @foreach($items as [$label, $icon, $url, $view, $blank])
            <a class="gn-i" href="{{ $url }}" data-ic="{{ $icon }}" @if($view) data-v="{{ $view }}" @endif @if($blank) target="_blank" rel="noopener" data-ext="1" @endif>
                <svg viewBox="0 0 24 24" aria-hidden="true">{!! $ic[$icon] !!}</svg>
                <span class="gn-l">{{ $label }}</span>
                <button type="button" class="gn-p" aria-label="მთავარ გვერდზე გამოტანა">☆</button>
            </a>
        @endforeach
    @endforeach
    <button type="button" class="gn-i gn-e" id="gn-edit">
        <svg viewBox="0 0 24 24" aria-hidden="true">{!! $ic['star'] !!}</svg>
        <span class="gn-l">გარეთ გამოტანა (<span id="gn-n">0</span>)</span>
    </button>
</nav>
