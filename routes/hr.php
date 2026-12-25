<?php

use App\Http\Controllers\Hr\HrController;
use Illuminate\Support\Facades\Route;

// CHIDO HR. სტატიკური ფაილები: public/hr-app (იხ. INSTALL-HR.md).
// ავტორიზაცია კონტროლერშია, რომ fetch-ს 302-ის ნაცვლად 401 მიეღოს.
Route::any('/hr/{path?}', [HrController::class, 'handle'])
    ->where('path', '.*')
    ->middleware('throttle:600,1')
    ->name('hr.entry');

\Illuminate\Support\Facades\Route::get("/hr-menu", fn () => view(request()->boolean("old") ? "admin.hr-menu" : "admin.nav-menu"))->middleware("auth")->name("hr.menu");

// ძიების ველი (public/gm-search.js): გვერდების შიდა სათაურები და ფუნქციები. ბრაუზერი გახსნილი გვერდის სათაურებს აგზავნის,
// სია ერთია ყველა თანამშრომლისთვის; ძიება აჩვენებს მხოლოდ იმ გვერდებისას, რომლებიც მომხმარებლის მენიუშია.
// ინახება: გვერდის გასაღები => [სათაური => ბოლოს ნახვის დღე]. 60 დღე უნახავი სათაური იშლება.
\Illuminate\Support\Facades\Route::match(['get', 'post'], '/gm-fn-index', function (\Illuminate\Http\Request $request) {
    $user = $request->user();
    if (!$user || (int) $user->is_admin !== 1) {
        return response()->json(['ok' => false], 403);
    }
    $file = storage_path('app/gm-fn-index.json');
    $load = function (?string $raw) {
        $data = $raw ? json_decode($raw, true) : null;
        return is_array($data) && is_array($data['pages'] ?? null) ? $data['pages'] : [];
    };
    $today = (int) floor(time() / 86400);
    if ($request->isMethod('post')) {
        $key = (string) $request->input('key', '');
        $labels = $request->input('labels');
        if (!preg_match('~^(v:[A-Za-z:]{1,40}|h:/[A-Za-z0-9_\-/?=&.%]{0,120})$~', $key) || !is_array($labels) || count($labels) > 100) {
            return response()->json(['ok' => false], 422);
        }
        $clean = [];
        foreach ($labels as $label) {
            if (!is_string($label)) { continue; }
            $label = trim(preg_replace('~\s+~u', ' ', $label) ?? '');
            $size = mb_strlen($label);
            if ($size < 3 || $size > 44 || preg_match('~[<>&"\'\d@]~u', $label) || !preg_match('~[\x{10D0}-\x{10FF}]{3}~u', $label)) { continue; }
            $clean[$label] = $today;
        }
        if (!$clean) {
            return response()->json(['ok' => true, 'added' => 0]);
        }
        $handle = @fopen($file, 'c+');
        if (!$handle) {
            return response()->json(['ok' => false], 500);
        }
        try {
            flock($handle, LOCK_EX);
            $pages = $load(stream_get_contents($handle) ?: null);
            if (!isset($pages[$key]) && count($pages) >= 150) {
                return response()->json(['ok' => false], 422);
            }
            $have = is_array($pages[$key] ?? null) ? $pages[$key] : [];
            $lower = [];
            foreach ($have as $label => $day) { $lower[mb_strtolower((string) $label)] = (string) $label; }
            $added = 0;
            foreach ($clean as $label => $day) {
                $known = $lower[mb_strtolower($label)] ?? null;
                if ($known === null) { $added++; $have[$label] = $day; } else { $have[$known] = $day; }
            }
            foreach ($have as $label => $day) { if ($today - (int) $day > 60) { unset($have[$label]); } }
            if (count($have) > 150) { arsort($have); $have = array_slice($have, 0, 150, true); }
            $pages[$key] = $have;
            ftruncate($handle, 0);
            rewind($handle);
            fwrite($handle, json_encode(['pages' => $pages], JSON_UNESCAPED_UNICODE));
            fflush($handle);
        } finally {
            flock($handle, LOCK_UN);
            fclose($handle);
        }
        return response()->json(['ok' => true, 'added' => $added]);
    }
    $out = [];
    foreach ($load(is_file($file) ? (string) @file_get_contents($file) : null) as $key => $labels) {
        if (is_array($labels) && $labels) { $out[$key] = array_map('strval', array_keys($labels)); }
    }
    return response()->json(['pages' => (object) $out]);
})->middleware(['auth', 'throttle:240,1'])->name('gm.fnindex');

// ძიების ველი (public/gm-search.js): მონაცემები — შეკვეთები, მომხმარებლები, ფილიალები, დოკუმენტები, ინვოისები და სხვ.
// მხოლოდ კითხულობს; რომელ ჯგუფს ვინ ხედავს — App\Support\GmFind. POST, რომ აკრეფილი სახელი/ნომერი მისამართში და ლოგში არ დარჩეს.
\Illuminate\Support\Facades\Route::post('/gm-find', function (\Illuminate\Http\Request $request) {
    $user = $request->user();
    if (!$user || (int) $user->is_admin !== 1) {
        return response()->json(['ok' => false], 403);
    }
    $q = mb_substr(trim((string) $request->input('q', '')), 0, 60);
    $g = mb_substr(trim((string) $request->input('g', '')), 0, 60);
    $groups = mb_strlen($q) >= 2 ? \App\Support\GmFind::run($user, $q, $g) : [];
    return response()->json(['ok' => true, 'groups' => $groups])->header('Cache-Control', 'private, no-store');
})->middleware(['auth', 'throttle:120,1'])->name('gm.find');

// გარეთ გამოტანილი ღილაკები (პინები) ანგარიშზე ინახება, რომ ყველა მოწყობილობაზე ერთნაირად ჩანდეს.
\Illuminate\Support\Facades\Route::match(['get', 'post'], '/gm-pins', function (\Illuminate\Http\Request $request) {
    $file = storage_path('app/gm-pins/' . (int) $request->user()->id . '.json');
    // 2026-12-08: პინის ბმული სრულ მისამართად ინახება. დომენის შეცვლის შემდეგ (giftoy.chido.ge → giftoy.ge) ძველი
    // დომენის ბმულები თანამშრომლებს ძველ სერვერზე აგზავნიდა — ჩვენი ძველი დომენის ბმულს მიმდინარე დომენზე ვაბრუნებთ.
    $rehost = function (array $pins, &$changed) use ($request) {
        $here = strtolower($request->getHttpHost());
        $base = rtrim(url('/'), '/');
        foreach ($pins as $i => $p) {
            if (!is_array($p) || !isset($p['h']) || !is_string($p['h'])) { continue; }
            if (!preg_match('~^https?://([^/?#]+)(.*)$~i', $p['h'], $m)) { continue; }
            $host = strtolower($m[1]);
            if ($host === $here) { continue; }
            if (preg_match('~(^|\.)chido\.ge$~', $host) || in_array($host, ['giftoy.ge', 'www.giftoy.ge'], true)) {
                $pins[$i]['h'] = $base . ($m[2] === '' ? '/' : $m[2]);
                $changed = true;
            }
        }
        return $pins;
    };
    if ($request->isMethod('post')) {
        $pins = $request->input('pins');
        if (!is_array($pins) || count($pins) > 60) { return response()->json(['ok' => false], 422); }
        $clean = [];
        foreach ($pins as $p) {
            if (!is_array($p)) { continue; }
            $row = [];
            foreach ($p as $k => $v) { if (is_string($k) && strlen($k) <= 12 && is_scalar($v)) { $row[$k] = mb_substr((string) $v, 0, 4000); } }
            $clean[] = $row;
        }
        // შესწორებული სია ერთი ნიშნულით ახალი ინახება, რომ ბრაუზერმა ის სერვერიდან წამოიღოს და ძველი ბმულები ჩაანაცვლოს.
        $changed = false;
        $clean = $rehost($clean, $changed);
        $t = (int) $request->input('t', 0) + ($changed ? 1 : 0);
        @mkdir(dirname($file), 0775, true);
        file_put_contents($file, json_encode(['pins' => $clean, 't' => $t], JSON_UNESCAPED_UNICODE), LOCK_EX);
        return response()->json(['ok' => true]);
    }
    $saved = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
    if (is_array($saved) && is_array($saved['pins'] ?? null)) {
        $changed = false;
        $saved['pins'] = $rehost($saved['pins'], $changed);
        if ($changed) {
            $saved['t'] = max((int) ($saved['t'] ?? 0) + 1, (int) round(microtime(true) * 1000));
            file_put_contents($file, json_encode(['pins' => $saved['pins'], 't' => $saved['t']], JSON_UNESCAPED_UNICODE), LOCK_EX);
        }
    }
    return response()->json(is_array($saved) ? $saved : ['pins' => null, 't' => 0])->header('Cache-Control', 'no-store');
})->middleware('auth')->withoutMiddleware([\App\Http\Middleware\VerifyCsrfToken::class])->name('gm.pins');

// პირადი პარამეტრები (ინტერფეისის არჩევანი, ხმა) ანგარიშზე ინახება, რომ ყველა მოწყობილობაზე ერთნაირი იყოს.
// მხოლოდ ქვემოთ ჩამოთვლილი მოკლე მნიშვნელობები ინახება; სხვა მონაცემს ეს მისამართი არ ეხება.
\Illuminate\Support\Facades\Route::match(['get', 'post'], '/gm-prefs', function (\Illuminate\Http\Request $request) {
    $file = storage_path('app/gm-prefs/' . (int) $request->user()->id . '.json');
    $saved = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
    $prefs = is_array($saved) && is_array($saved['prefs'] ?? null) ? $saved['prefs'] : [];
    if ($request->isMethod('post')) {
        $in = $request->input('prefs');
        if (!is_array($in)) { return response()->json(['ok' => false], 422); }
        foreach (['ghr-theme', 'gm_sound'] as $k) {
            if (isset($in[$k]) && is_string($in[$k]) && preg_match('/^[A-Za-z0-9_-]{1,40}$/', $in[$k])) { $prefs[$k] = $in[$k]; }
        }
        $t = (int) round(microtime(true) * 1000);
        @mkdir(dirname($file), 0775, true);
        file_put_contents($file, json_encode(['prefs' => $prefs, 't' => $t]), LOCK_EX);
        return response()->json(['ok' => true, 't' => $t]);
    }
    return response()->json(['prefs' => $prefs ?: null, 't' => (int) ($saved['t'] ?? 0)])->header('Cache-Control', 'no-store');
})->middleware(['auth', 'throttle:120,1'])->withoutMiddleware([\App\Http\Middleware\VerifyCsrfToken::class])->name('gm.prefs');

// ჩემი შეფასების ბარათი: გამოკითხვის ქულა (100-ში) და პირადი მონაცემები — მხოლოდ შემსვლელი ანგარიშის საკუთარი.
\Illuminate\Support\Facades\Route::get('/gm-my-rating', function (\Illuminate\Http\Request $request) {
    $u = $request->user();
    return response()->json([
        'name' => $u->full_name,
        'warehouse' => $u->stock?->address,
        'email' => $u->email,
        'tel' => $u->tel,
        'personal_num' => $u->personal_num,
        'percentage' => (int) ($u->getRatingStatistics()['percentage'] ?? 0),
    ])->header('Cache-Control', 'no-store');
})->middleware(['auth', 'throttle:60,1'])->name('gm.myrating');

// საკითხების (tickets) სია HR-ის სამსახურებრივი ჩატისთვის — მხოლოდ წაკითხვა.
// ხილვადობის წესი იგივეა, რაც საკითხების გვერდზე (AdminTicketController::getProductsForAjax).
\Illuminate\Support\Facades\Route::get('/gm-tickets', function (\Illuminate\Http\Request $request) {
    $me = $request->user();
    $arch = $request->boolean('arch');
    $open = ['pending', 'preparing', 'show_user'];
    $labels = ['cancel' => 'გაუქმებული', 'pending' => 'მიმდინარე', 'preparing' => 'მუშავდება', 'done' => 'შესრულებული', 'completed' => 'დასრულებული', 'show_user' => 'შენიშვნა'];
    $q = \App\Models\Ticket::query()->with(['subject:id,title'])->latest('id');
    // 2026-12-08: „პრობლემის დაფიქსირების“ შეტყობინებები საკითხებში აღარ ჩანს — მხოლოდ „პრობლემებში“.
    \App\Models\Ticket::gmNotBug($q);
    $gmEmpL = $me->hasRole('თანამშრომელი') || $me->hasRole('საწყობის თანამშრომელი');
    if ($gmEmpL) {
        $q->whereHas('users', fn ($u) => $u->where('users.id', $me->id));
    }
    // 2026-12-23 (Claude, №4128): რაოდენობებისთვის — იგივე ხილვადობა, ჩანართის ფილტრამდე
    $gmBase = clone $q;
    // 2026-12-23 (Claude, №4127): თანამშრომელთან დახურული საკითხი „მიმდინარეში“ რჩება, სანამ არ წაიკითხავს; წაკითხვიდან 1 საათში გადადის არქივში.
    // წაკითხვა = ნახვის ჩანაწერი (ticket_view_logs) დახურვის შემდეგ. არ ეხება: თვითონ დახურულს, 22.12.2026-მდე დახურულს და დახურვიდან 7 დღეზე ძველს.
    $gmLinger = null; $gmLingerBind = [];
    if ($gmEmpL) {
        $gmLinger = "tickets.status not in ('pending','preparing','show_user') and tickets.updated_at >= ? and tickets.updated_at >= ?"
            . " and coalesce((select gl.user_id from ticket_status_logs gl where gl.ticket_id = tickets.id order by gl.id desc limit 1), 0) <> ?"
            . " and not exists (select 1 from ticket_view_logs gv where gv.ticket_id = tickets.id and gv.user_id = ? and gv.created_at >= tickets.updated_at and gv.created_at < ?)";
        $gmLingerBind = ['2026-12-22 00:00:00', now()->subDays(7)->toDateTimeString(), $me->id, $me->id, now()->subHour()->toDateTimeString()];
    }
    if ($arch) {
        $q->whereNotIn('tickets.status', $open);
        if ($gmLinger) { $q->whereRaw('coalesce((' . $gmLinger . '), 0) = 0', $gmLingerBind); }
    } elseif ($gmLinger) {
        $q->where(fn ($w) => $w->whereIn('tickets.status', $open)->orWhereRaw('coalesce((' . $gmLinger . '), 0) = 1', $gmLingerBind));
    } else {
        $q->whereIn('tickets.status', $open);
    }
    // 2026-12-09: ?unread=1 — მხოლოდ წაუკითხავების რაოდენობა (ზედა ღილაკისთვის), სიის ჩამოტვირთვის გარეშე
    if ($request->boolean('unread')) {
        $n = \Illuminate\Support\Facades\DB::table('ticket_users')->where('user_id', $me->id)->where('is_unread', 1)
            ->whereIn('ticket_id', (clone $q)->reorder()->select('tickets.id'))->count();
        return response()->json(['unread' => $n, 'rows' => []])->header('Cache-Control', 'private, no-store');
    }
    // 2026-12-23 (Claude, №4110): „მიმდინარე“ სია მესენჯერივით — ჯერ წაუკითხავი, მერე ბოლო შეტყობინების მიხედვით (ახალი ზემოთ)
    if (!$arch) {
        $q->reorder()
            ->orderByRaw('exists (select 1 from ticket_users gu where gu.ticket_id = tickets.id and gu.user_id = ? and gu.is_unread = 1) desc', [$me->id])
            ->orderByRaw('coalesce((select max(gm.id) from ticket_messages gm where gm.ticket_id = tickets.id), 0) desc')
            ->orderByDesc('tickets.id');
    }
    $term = trim((string) $request->input('q', ''));
    // 2026-12-19 (Claude, №4105–4107): ძებნა სიტყვებით — თითოეული სიტყვა უნდა მოიძებნოს ობიექტში (ფილიალის სახელი/მისამართი),
    // თანამშრომლის სახელსა/გვარში, საკითხის თემაში, ნომერში ან მიმოწერის ნებისმიერ წინადადებაში. რიგი: ობიექტი → თანამშრომელი → ტექსტი.
    $gmWords = [];
    if ($term !== '') {
        $gmWords = array_values(array_filter(preg_split('/[\s,.;:№#()\/-]+/u', mb_strtolower($term)), fn ($x) => $x !== ''));
        foreach ($gmWords as $wd) {
            $like = '%' . str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $wd) . '%';
            $q->where(function ($w) use ($wd, $like) {
                if (ctype_digit($wd)) { $w->orWhere('tickets.id', (int) $wd); }
                $w->orWhere('tickets.title', 'like', $like)
                  ->orWhereHas('subject', fn ($s) => $s->where('title', 'like', $like))
                  ->orWhereHas('ticket_messages', fn ($m) => $m->where('message', 'like', $like)
                      ->orWhereHas('user', fn ($u) => $u->where('name', 'like', $like)->orWhere('surname', 'like', $like)
                          ->orWhereHas('stock', fn ($st) => $st->where('title', 'like', $like)->orWhere('address', 'like', $like))));
            });
        }
    }
    // 2026-12-09: ?per=10&page=N — გვერდებად (ძველი საკითხები მხოლოდ მაშინ იტვირთება, როცა იმ გვერდზე გადახვალ)
    $per = (int) $request->input('per', 0);
    $page = max(1, (int) $request->input('page', 1));
    $more = false;
    if ($per > 0 && !$gmWords) {
        $per = min($per, 50);
        $tickets = $q->offset(($page - 1) * $per)->limit($per + 1)->get();
        $more = $tickets->count() > $per;
        $tickets = $tickets->take($per)->values();
    } else {
        $tickets = $q->limit($gmWords ? 500 : ($arch ? 400 : 300))->get();
    }
    $ids = $tickets->pluck('id');
    $firstIds = \App\Models\TicketMessage::whereIn('ticket_id', $ids)->selectRaw('MIN(id) as id')->groupBy('ticket_id')->pluck('id');
    $lastIds = \App\Models\TicketMessage::whereIn('ticket_id', $ids)->selectRaw('MAX(id) as id')->groupBy('ticket_id')->pluck('id');
    $msgs = \App\Models\TicketMessage::whereIn('id', $firstIds->merge($lastIds)->unique())->with('user.stock')->get()->groupBy('ticket_id');
    $unread = \Illuminate\Support\Facades\DB::table('ticket_users')->whereIn('ticket_id', $ids)->where('user_id', $me->id)->where('is_unread', 1)->pluck('ticket_id')->flip();
    // 2026-12-10: თანამშრომელს ადმინისტრატორის სახელის ნაცვლად „ადმინისტრატორი“ ჩანს
    $gmEmpView = $me->hasRole('თანამშრომელი') || $me->hasRole('საწყობის თანამშრომელი');
    $gmAdm = fn ($u) => $gmEmpView && $u && $u->id !== $me->id && $u->hasRole('ადმინისტრატორი');
    $rows = $tickets->map(function ($t) use ($msgs, $unread, $labels, $gmAdm) {
        $m = ($msgs[$t->id] ?? collect())->sortBy('id');
        $first = $m->first(); $last = $m->last();
        return [
            'id' => $t->id,
            'title' => $t->subject_id ? ($t->subject?->title ?? $t->title) : $t->title,
            'status' => $t->status,
            'statusLabel' => $labels[$t->status] ?? $t->status,
            'priority' => $t->priority,
            'sender' => $gmAdm($first?->user) ? 'ადმინისტრატორი' : ($first?->user?->full_name ?? ''),
            'place' => $gmAdm($first?->user) ? '' : ($first?->user?->stock?->address ?? ''),
            'last' => \Illuminate\Support\Str::words(strip_tags((string) ($last?->message ?? '')), 12, '…'),
            'at' => optional($last?->created_at ?? $t->updated_at ?? $t->created_at)->toIso8601String(),
            'unread' => isset($unread[$t->id]),
        ];
    })->values();
    if ($gmWords) {   // ძებნის შედეგების რიგი: ჯერ ობიექტით ნაპოვნი, მერე თანამშრომლით, მერე ტექსტით; თითოეულში — ახალი პირველი
        $rows = $rows->map(function ($r) use ($gmWords) {
            $p = mb_strtolower((string) $r['place']); $s = mb_strtolower((string) $r['sender']); $sc = 2;
            foreach ($gmWords as $wd) {
                if ($p !== '' && str_contains($p, $wd)) { $sc = 0; break; }
                if ($s !== '' && str_contains($s, $wd)) { $sc = min($sc, 1); }
            }
            $r['_sc'] = $sc; return $r;
        })->sort(fn ($a, $b) => [$a['_sc'], -$a['id']] <=> [$b['_sc'], -$b['id']])->values();
        $pp = $per > 0 ? min($per, 50) : 500;
        $more = $rows->count() > $page * $pp;
        $rows = $rows->slice(($page - 1) * $pp, $pp)->map(function ($r) { unset($r['_sc']); return $r; })->values();
    }
    // 2026-12-23 (Claude, №4128): მიმდინარე და მუშავდება საკითხების რაოდენობა (ჩანართისა და ძებნის მიუხედავად, იმავე ხილვადობით)
    $gmCnt = (clone $gmBase)->reorder()->toBase()->whereIn('tickets.status', ['pending', 'preparing'])->selectRaw('tickets.status as s, count(*) as n')->groupBy('tickets.status')->pluck('n', 's');
    $gmCounts = ['pending' => (int) ($gmCnt['pending'] ?? 0), 'preparing' => (int) ($gmCnt['preparing'] ?? 0)];
    return response()->json(['rows' => $rows, 'page' => $page, 'more' => $more, 'counts' => $gmCounts])->header('Cache-Control', 'private, no-store');
})->middleware('auth')->name('gm.tickets');

// ===== საკითხები HR-ის ფორმისთვის (ძველი დიზაინი, ნამდვილი მონაცემები) =====
// წაკითხვა და ჩაწერა იმავე წესებით და იმავე მოქმედებებით, რაც საკითხების გვერდზეა (AdminTicketController).
\Illuminate\Support\Facades\Route::middleware('auth')->prefix('gm-tickets')->group(function () {
    $isEmp = fn ($u) => $u->hasRole('თანამშრომელი') || $u->hasRole('საწყობის თანამშრომელი');
    // 2026-12-10: SMS-ის შეცდომა (მომწოდებელი არ პასუხობს) საკითხის რეგისტრაციას აღარ აწყვეტინებს — იწერება ლოგში
    $sms = fn () => new class extends \App\Services\MessageService {
        public function sms($destination, $text)
        {
            try { return parent::sms($destination, $text); }
            catch (\Throwable $e) { \Illuminate\Support\Facades\Log::warning('gm-tickets sms: ' . $e->getMessage()); return null; }
        }
    };
    $guard = function ($ticket, $me) use ($isEmp) {
        if ($isEmp($me) && !$ticket->users()->where('users.id', $me->id)->exists()) { abort(403); }
    };
    $upload = function (?string $dataUrl) {
        if (!$dataUrl || !preg_match('#^data:(image/(png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$#', $dataUrl, $m)) { return null; }
        $bin = base64_decode($m[3], true);
        if ($bin === false || strlen($bin) > 10 * 1024 * 1024) { return null; }
        $tmp = tempnam(sys_get_temp_dir(), 'gmt');
        file_put_contents($tmp, $bin);
        return new \Illuminate\Http\UploadedFile($tmp, 'upload.' . ($m[2] === 'jpeg' ? 'jpg' : $m[2]), $m[1], null, true);
    };

    \Illuminate\Support\Facades\Route::get('/full', function (\Illuminate\Http\Request $request) use ($isEmp) {
        $me = $request->user();
        $emp = $isEmp($me);
        $open = ['pending', 'preparing', 'show_user'];
        $base = function () use ($me, $emp, $request) {
            $q = \App\Models\Ticket::query()->with(['subject:id,title', 'users', 'ticket_messages.user.stock', 'ticket_status_logs.user'])->latest('id');
            // ?bugs=1 — მხოლოდ „პრობლემები“ (HR-ის „პრობლემების“ გვერდი); სხვაგან ისინი არ ჩანს.
            $request->boolean('bugs') ? \App\Models\Ticket::gmOnlyBug($q) : \App\Models\Ticket::gmNotBug($q);
            if ($emp) { $q->whereHas('users', fn ($u) => $u->where('users.id', $me->id)); }
            return $q;
        };
        $tickets = $base()->whereIn('status', $open)->limit(150)->get()->concat($base()->whereNotIn('status', $open)->limit(60)->get());
        $one = (int) $request->input('id');
        if ($one && !$tickets->contains('id', $one)) { $tickets = $tickets->concat($base()->where('tickets.id', $one)->get()); }
        $unread = \Illuminate\Support\Facades\DB::table('ticket_users')->whereIn('ticket_id', $tickets->pluck('id'))->where('user_id', $me->id)->where('is_unread', 1)->pluck('ticket_id')->flip();
        $iso = fn ($d) => $d ? \Carbon\Carbon::parse($d)->toIso8601String() : null;
        // 2026-12-10: თანამშრომელს ადმინისტრატორის სახელი/ტელეფონი/მისამართი არ ეჩვენება — „ადმინისტრატორი“
        $adm = fn ($u) => $emp && $u && $u->id !== $me->id && $u->hasRole('ადმინისტრატორი');
        $issues = $tickets->map(function ($t) use ($iso, $unread, $adm) {
            return [
                'id' => $t->id,
                'title' => $t->subject_id ? ($t->subject?->title ?? $t->title) : $t->title,
                'status' => $t->status, 'priority' => $t->priority, 'communication' => $t->communication, 'phone' => $t->phone,
                'createdAt' => $iso($t->created_at), 'unread' => isset($unread[$t->id]),
                'users' => $t->users->map(fn ($u) => ['id' => $u->id, 'name' => $adm($u) ? 'ადმინისტრატორი' : $u->full_name])->values(),
                'messages' => $t->ticket_messages->sortBy('id')->map(fn ($m) => [
                    'uid' => $m->user_id, 'name' => $adm($m->user) ? 'ადმინისტრატორი' : ($m->user?->full_name ?? '—'), 'tel' => $adm($m->user) ? '' : ($m->user?->tel ?? ''),
                    'place' => $adm($m->user) ? '' : ($m->user?->stock?->address ?? ''), 'text' => (string) $m->message, 'image' => (bool) $m->image, 'img' => $m->image ? '/storage/' . ltrim($m->image, '/') : null, 'at' => $iso($m->created_at),
                ])->values(),
                'logs' => $t->ticket_status_logs->sortBy('id')->map(fn ($l) => ['status' => $l->status, 'uid' => $l->user_id, 'name' => $adm($l->user) ? 'ადმინისტრატორი' : ($l->user?->full_name ?? ''), 'at' => $iso($l->created_at)])->values(),
            ];
        })->values();
        $users = $emp ? [] : \App\Models\User::role([2, 5, 7, 8, 9])->with('stock')->get()->map(fn ($u) => ['id' => $u->id, 'name' => $u->full_name, 'tel' => $u->tel ?? '', 'place' => $u->stock?->address ?? ''])->values();
        return response()->json([
            'csrf' => csrf_token(),
            'me' => ['id' => $me->id, 'name' => $me->full_name, 'tel' => $me->tel ?? '', 'place' => $me->stock?->address ?? ''],
            'seesAll' => !$emp,
            'subjects' => \App\Models\TicketSubject::query()->get(['id', 'title']),
            'users' => $users,
            'issues' => $issues,
        ])->header('Cache-Control', 'private, no-store');
    });

    \Illuminate\Support\Facades\Route::post('/create', function (\Illuminate\Http\Request $request) use ($upload, $sms) {
        $request->validate(['message' => 'required|string|max:5000', 'type' => 'required|string|max:200', 'urgent' => 'nullable|boolean', 'image' => 'nullable|string']);
        $me = $request->user();
        $subject = \App\Models\TicketSubject::where('title', $request->input('type'))->first();
        $before = \App\Models\Ticket::max('id');
        $inner = \Illuminate\Http\Request::create('/admin/tickets/store', 'POST', [
            'title' => $subject ? null : $request->input('type'),
            'subject_id' => $subject?->id,
            'message' => $request->input('message'),
            'communication' => 'text',
            'phone' => $me->tel ?? '',
            'priority' => $request->boolean('urgent') ? 'critical' : 'medium',
        ], [], array_filter(['image' => $upload($request->input('image'))]));
        $inner->setUserResolver(fn () => $me);
        $bug = $request->input('type') === \App\Models\Ticket::GM_BUG;
        try { app(\App\Http\Controllers\Admin\AdminTicketController::class)->store($inner, $bug ? \App\Models\Ticket::gmSilentSms() : $sms()); }
        catch (\Throwable $e) { \Illuminate\Support\Facades\Log::warning('gm-tickets create: ' . $e->getMessage()); }
        $ticket = \App\Models\Ticket::where('id', '>', (int) $before)->whereHas('ticket_messages', fn ($m) => $m->where('user_id', $me->id))->latest('id')->first();
        // 2026-12-09: ?branch=<მიმღები ფილიალის მისამართი> (შეკვეთის ფანჯრიდან) — ამ ფილიალის თანამშრომლებიც ემატება საკითხს
        $added = 0;
        $branch = trim((string) $request->input('branch', ''));
        if ($ticket && $branch !== '') {
            try {
                $nk = fn ($x) => preg_replace('/[^\p{L}\p{N}]+/u', '', mb_strtolower((string) $x));
                $want = $nk($branch);
                $rel = (new \App\Models\User)->stock(); $stockModel = $rel->getRelated(); $fk = $rel instanceof \Illuminate\Database\Eloquent\Relations\BelongsTo ? $rel->getForeignKeyName() : 'stock_id';
                $sids = $stockModel->newQuery()->get()->filter(fn ($st) => $want !== '' && $nk($st->address) === $want)->pluck('id');
                if ($sids->count()) {
                    $have = $ticket->users()->pluck('users.id')->all();
                    $ctl = app(\App\Http\Controllers\Admin\AdminTicketController::class);
                    $staff = \App\Models\User::role(['თანამშრომელი', 'საწყობის თანამშრომელი'])->whereIn($fk, $sids)->get();
                    foreach ($staff as $u) {
                        if (in_array($u->id, $have)) { continue; }
                        $inner = \Illuminate\Http\Request::create('/', 'POST', ['user_id' => $u->id]);
                        $inner->setUserResolver(fn () => $me);
                        $ctl->userStore($inner, $ticket, $sms());
                        $added++;
                    }
                }
            } catch (\Throwable $e) { \Illuminate\Support\Facades\Log::warning('gm-tickets branch staff: ' . $e->getMessage()); }
        }
        return response()->json(['ok' => (bool) $ticket, 'id' => $ticket?->id, 'added' => $added]);
    });

    \Illuminate\Support\Facades\Route::post('/{ticket}/message', function (\Illuminate\Http\Request $request, \App\Models\Ticket $ticket) use ($guard, $upload, $sms) {
        $request->validate(['message' => 'required|string|max:5000', 'image' => 'nullable|string']);
        $guard($ticket, $request->user());
        $inner = \Illuminate\Http\Request::create('/admin/tickets/message_store/' . $ticket->id, 'POST', ['message' => $request->input('message')], [], array_filter(['image' => $upload($request->input('image'))]));
        $inner->setUserResolver(fn () => $request->user());
        app(\App\Http\Controllers\Admin\AdminTicketController::class)->messageStore($inner, $ticket->gmIsBug() ? \App\Models\Ticket::gmSilentSms() : $sms(), $ticket->id);
        // 2026-12-23 (Claude, №4110): საკუთარი შეტყობინება გამგზავნს წაუკითხავად აღარ ეთვლება (messageStore ყველა მონაწილეს უნიშნავს)
        $ticket->users()->updateExistingPivot($request->user()->id, ['is_unread' => 0]);
        return response()->json(['ok' => true]);
    });

    \Illuminate\Support\Facades\Route::post('/{ticket}/status', function (\Illuminate\Http\Request $request, \App\Models\Ticket $ticket) use ($guard) {
        $request->validate(['status' => 'required|in:pending,completed,done,cancel']);
        $guard($ticket, $request->user());
        $inner = \Illuminate\Http\Request::create('/admin/tickets/update/' . $ticket->id, 'PUT', ['status' => $request->input('status')]);
        $inner->setUserResolver(fn () => $request->user());
        app(\App\Http\Controllers\Admin\AdminTicketController::class)->update($inner, $ticket);
        return response()->json(['ok' => true]);
    });

    \Illuminate\Support\Facades\Route::post('/{ticket}/seen', function (\Illuminate\Http\Request $request, \App\Models\Ticket $ticket) use ($guard) {
        $guard($ticket, $request->user());
        $ticket->users()->updateExistingPivot($request->user()->id, ['is_unread' => 0]);
        $ticket->ticket_view_logs()->create(['user_id' => $request->user()->id]);
        return response()->json(['ok' => true]);
    });

    \Illuminate\Support\Facades\Route::post('/{ticket}/users', function (\Illuminate\Http\Request $request, \App\Models\Ticket $ticket) use ($isEmp, $sms) {
        $request->validate(['user_id' => 'required|integer|exists:users,id', 'remove' => 'nullable|boolean']);
        if ($isEmp($request->user())) { abort(403); }
        $ctl = app(\App\Http\Controllers\Admin\AdminTicketController::class);
        if ($request->boolean('remove')) { $ctl->userDestroy($ticket, \App\Models\User::findOrFail($request->input('user_id'))); }
        else {
            $inner = \Illuminate\Http\Request::create('/', 'POST', ['user_id' => $request->input('user_id')]);
            $inner->setUserResolver(fn () => $request->user());
            $ctl->userStore($inner, $ticket, $sms());
        }
        return response()->json(['ok' => true]);
    });
});

// ტელეფონი · შეკვეთის შეგროვება (/admin/orders): ნივთების სია აგროვების ნიშნით და ნივთის ცვლილება კომენტარით.
// აგროვება თავად ძველი მისამართით ხდება (/admin/orders/update_quantity). ცვლილება შეუძლია მხოლოდ იმ ფილიალს, რომელმაც შეკვეთა აიღო,
// სანამ შეკვეთა გაუქმებული ან დასრულებული არ არის. ყველა ცვლილება კომენტარით ინახება storage/app/gm-order-changes/{შეკვეთა}.json-ში.
\Illuminate\Support\Facades\Route::middleware(['auth', 'throttle:240,1'])->group(function () {
    $can = function (\App\Models\Order $o, $u): bool {
        return (bool) $o->admin_id && $u->stock_id && (int) $o->admin_stock_id === (int) $u->stock_id && !in_array((int) $o->status, [1, 4], true);
    };
    $logFile = fn (int $orderId): string => storage_path('app/gm-order-changes/' . $orderId . '.json');
    $readLog = function (int $orderId) use ($logFile): array {
        $f = $logFile($orderId);
        $rows = is_file($f) ? json_decode((string) file_get_contents($f), true) : null;
        return is_array($rows) ? $rows : [];
    };
    $stockOf = function ($product, $u): int {
        $sid = $u->stock?->infinati_stock_id;
        return $product && $sid ? (int) $product->product_stocks()->where('stock_id', $sid)->sum('quantity') : 0;
    };

    \Illuminate\Support\Facades\Route::get('/gm-order/{id}', function (\Illuminate\Http\Request $request, $id) use ($can, $readLog, $stockOf) {
        $u = $request->user();
        $order = \App\Models\Order::with(['order_details', 'order_details.product'])->findOrFail((int) $id);
        $notes = [];
        foreach ($readLog((int) $order->id) as $row) { if (isset($row['detail_id'])) { $notes[(int) $row['detail_id']] = $row; } }
        $items = [];
        foreach ($order->order_details as $d) {
            $p = $d->product;
            $n = $notes[(int) $d->id] ?? null;
            // განულებული ნივთი (ამოღებული კომენტარით) სიაში რჩება გადახაზული; სხვა გზით წაშლილი — არ ჩანს.
            $zero = $d->status !== 'active';
            if ($zero && !($n && !empty($n['after']['zero']))) { continue; }
            $items[] = [
                'zero' => $zero,
                'id' => (int) $d->id,
                'product_id' => (int) $d->product_id,
                'title' => (string) ($p->title ?? ''),
                'barcode' => (string) ($p->barcode ?? ''),
                'thumb' => ($p && $p->img) ? (string) $p->get_thumb_image : null,
                'qty' => (int) $d->quantity,
                'price' => round((float) $d->base_price, 2),
                'total' => round((float) $d->total_price, 2),
                'stock' => $stockOf($p, $u),
                'done' => (bool) $d->finished_at,
                'note' => $n ? [
                    'comment' => (string) ($n['comment'] ?? ''),
                    'by' => (string) ($n['by'] ?? ''),
                    'at' => (string) ($n['at'] ?? ''),
                    'was' => (string) ($n['before']['title'] ?? ''),
                    'before' => \Illuminate\Support\Arr::only((array) ($n['before'] ?? []), ['product_id', 'title', 'quantity', 'price', 'total']),
                    'after' => \Illuminate\Support\Arr::only((array) ($n['after'] ?? []), ['product_id', 'title', 'quantity', 'price', 'total', 'zero']),
                ] : null,
            ];
        }
        return response()->json([
            'id' => (int) $order->id,
            'number' => (string) $order->order_number,
            'status' => (int) $order->status,
            'taken' => (bool) $order->admin_id,
            'mine' => (int) $order->admin_id === (int) $u->id,
            'can' => $can($order, $u),
            'total' => round((float) $order->total_price, 2),
            'items' => $items,
        ])->header('Cache-Control', 'private, no-store');
    })->whereNumber('id')->name('gm.order');

    // ნივთის აგროვება: ძველი მისამართი (/admin/orders/update_quantity) მომხმარებლის შეკვეთაზე ვერ მუშაობს (შეკვეთას საწყობი არ აქვს მითითებული),
    // ამიტომ აქ იგივე ჩანაწერი კეთდება პირდაპირ: finished_at + ვინ ააგროვა, და მცდელობა ჟურნალში ინახება.
    \Illuminate\Support\Facades\Route::post('/gm-order-collect/{id}', function (\Illuminate\Http\Request $request, $id) use ($can) {
        $u = $request->user();
        $d = \App\Models\OrderDetail::with('order')->findOrFail((int) $id);
        if (!$d->order) { return response()->json(['ok' => false, 'msg' => 'შეკვეთა ვერ მოიძებნა.'], 404); }
        if (!$d->order->admin_id) { return response()->json(['ok' => false, 'msg' => 'შეკვეთა ჯერ აღებული არ არის — ჯერ აიღეთ შეკვეთა.'], 422); }
        if (!$u->stock_id || (int) $d->order->admin_stock_id !== (int) $u->stock_id) { return response()->json(['ok' => false, 'msg' => 'ეს შეკვეთა სხვა ფილიალმა აიღო — აგროვება მხოლოდ მას შეუძლია.'], 403); }
        if (in_array((int) $d->order->status, [1, 4], true)) { return response()->json(['ok' => false, 'msg' => 'შეკვეთა გაუქმებული ან დასრულებულია — აგროვება აღარ შეიძლება.'], 422); }
        if ($d->status !== 'active') { return response()->json(['ok' => false, 'msg' => 'ეს ნივთი შეკვეთიდან ამოღებულია.'], 422); }
        if ($d->finished_at) { return response()->json(['ok' => true, 'already' => true]); }
        $d->finished_at = now();
        $d->admin_id = $u->id;
        $d->save();
        try {
            \App\Models\OrderDetailUserAttempt::create(['order_detail_id' => $d->id, 'user_id' => $u->id, 'expected_quantity' => $d->quantity, 'entered_quantity' => $d->quantity]);
        } catch (\Throwable $e) { report($e); }
        return response()->json(['ok' => true]);
    })->whereNumber('id')->name('gm.order.collect');

    \Illuminate\Support\Facades\Route::get('/gm-order-product', function (\Illuminate\Http\Request $request) use ($stockOf) {
        $q = trim((string) $request->query('q', ''));
        if (mb_strlen($q) < 2) { return response()->json(['items' => []]); }
        $u = $request->user();
        $items = \App\Models\Product::query()->where('is_hidden', 0)->gmSearch($q)
            ->orderByRaw('CASE WHEN barcode = ? THEN 0 WHEN title LIKE ? THEN 1 ELSE 2 END', [$q, addcslashes($q, '%_\\') . '%'])
            ->limit(8)->get()
            ->map(fn ($p) => ['id' => (int) $p->id, 'title' => (string) $p->title, 'barcode' => (string) $p->barcode, 'thumb' => $p->img ? (string) $p->get_thumb_image : null, 'price' => round((float) $p->sale_price, 2), 'stock' => $stockOf($p, $u)]);
        return response()->json(['items' => $items])->header('Cache-Control', 'private, no-store');
    })->name('gm.order.product');

    \Illuminate\Support\Facades\Route::post('/gm-order-item/{id}', function (\Illuminate\Http\Request $request, $id) use ($can, $logFile, $readLog) {
        // ნივთის განულება: ნივთი შეკვეთიდან ამოდის (როგორც ძველი „წაშლა“), ჯამი 0 ხდება, მიზეზი ინახება.
        if ($request->boolean('zero')) {
            $z = $request->validate(['comment' => 'required|string|min:3|max:500']);
            $u = $request->user();
            $d = \App\Models\OrderDetail::with(['order', 'product'])->findOrFail((int) $id);
            if (!$d->order || $d->status !== 'active' || !$can($d->order, $u)) {
                return response()->json(['ok' => false, 'msg' => 'ამ შეკვეთის ნივთის განულება არ შეგიძლიათ: შეკვეთა თქვენს ფილიალს არ აუღია ან უკვე დასრულებულია.'], 403);
            }
            $before = ['product_id' => (int) $d->product_id, 'title' => (string) ($d->product->title ?? ''), 'quantity' => (int) $d->quantity, 'price' => round((float) $d->base_price, 2), 'total' => round((float) $d->total_price, 2)];
            $d->status = 'removed';
            $d->total_price = 0;
            $d->finished_at = null;
            $d->save();
            $rows = $readLog((int) $d->order_id);
            $rows[] = ['detail_id' => (int) $d->id, 'by' => (string) ($u->full_name ?? $u->name ?? $u->id), 'user_id' => (int) $u->id, 'at' => now()->format('d.m.Y H:i'), 'comment' => trim((string) $z['comment']), 'before' => $before, 'after' => ['zero' => true]];
            $f = $logFile((int) $d->order_id);
            @mkdir(dirname($f), 0775, true);
            file_put_contents($f, json_encode($rows, JSON_UNESCAPED_UNICODE), LOCK_EX);
            return response()->json(['ok' => true]);
        }
        $data = $request->validate([
            'product_id' => 'nullable|integer|exists:products,id',
            'quantity' => 'required|integer|min:1|max:9999',
            'price' => 'required|numeric|min:0|max:100000',
            'comment' => 'required|string|min:3|max:500',
        ]);
        $u = $request->user();
        $d = \App\Models\OrderDetail::with(['order', 'product'])->findOrFail((int) $id);
        if (!$d->order || $d->status !== 'active' || !$can($d->order, $u)) {
            return response()->json(['ok' => false, 'msg' => 'ამ შეკვეთის ნივთის შეცვლა არ შეგიძლიათ: შეკვეთა თქვენს ფილიალს არ აუღია ან უკვე დასრულებულია.'], 403);
        }
        $newPid = (int) ($data['product_id'] ?? $d->product_id) ?: (int) $d->product_id;
        if ($newPid !== (int) $d->product_id) {
            $dup = \App\Models\OrderDetail::where('order_id', $d->order_id)->where('status', 'active')->where('product_id', $newPid)->where('id', '!=', $d->id)->exists();
            if ($dup) { return response()->json(['ok' => false, 'msg' => 'ეს ნივთი ამ შეკვეთაში უკვე არის.'], 422); }
        }
        $qty = (int) $data['quantity'];
        $price = round((float) $data['price'], 2);
        $before = ['product_id' => (int) $d->product_id, 'title' => (string) ($d->product->title ?? ''), 'quantity' => (int) $d->quantity, 'price' => round((float) $d->base_price, 2), 'total' => round((float) $d->total_price, 2)];
        $changedGoods = $newPid !== (int) $d->product_id || $qty !== (int) $d->quantity;
        $d->product_id = $newPid;
        $d->quantity = $qty;
        $d->base_price = $price;
        $d->total_price = round($price * $qty, 2);
        // ნივთი ან რაოდენობა შეიცვალა → თავიდან უნდა შეგროვდეს.
        if ($changedGoods) { $d->finished_at = null; }
        $d->save();
        $newTitle = (string) (\App\Models\Product::find($newPid)->title ?? '');
        $rows = $readLog((int) $d->order_id);
        $rows[] = [
            'detail_id' => (int) $d->id,
            'by' => (string) ($u->full_name ?? $u->name ?? $u->id),
            'user_id' => (int) $u->id,
            'at' => now()->format('d.m.Y H:i'),
            'comment' => trim((string) $data['comment']),
            'before' => $before,
            'after' => ['product_id' => $newPid, 'title' => $newTitle, 'quantity' => $qty, 'price' => $price, 'total' => round($price * $qty, 2)],
        ];
        $f = $logFile((int) $d->order_id);
        @mkdir(dirname($f), 0775, true);
        file_put_contents($f, json_encode($rows, JSON_UNESCAPED_UNICODE), LOCK_EX);
        return response()->json(['ok' => true]);
    })->whereNumber('id')->name('gm.order.item');
});

// შეკვეთის გაცემა 4-ნიშნა კოდით (2026-12-08): ადგილიდან გატანის შეკვეთა „გამზადებულზე“ გადასვლისას მომხმარებელს SMS-ით უგზავნის კოდს (AdminOrderController::saveOrderStatus);
// თანამშრომელი კოდს შეკვეთების გვერდზე წერს (find), შემდეგ „შეკვეთა გაიტანეს“ (release) — შეკვეთა დასრულებულში გადადის.
\Illuminate\Support\Facades\Route::middleware(['auth','throttle:20,1'])->prefix('gm-pickup')->group(function () {
    $lookup = function ($request, $locking) {
        $code = $request->validate(['code' => ['required','string','regex:/^\d{4}$/D']])['code'];
        $staff = $request->user();
        $stock = (int) $staff->stock_id;
        abort_unless($stock > 0 && ($staff->hasRole('ადმინისტრატორი') ||
            $staff->hasRole('საწყობის თანამშრომელი') || $staff->hasRole('თანამშრომელი')), 403);
        $digest = hash_hmac('sha256', $stock.':'.$code, config('app.key'));
        $table = \Illuminate\Support\Facades\DB::table('order_pickups');
        $id = (clone $table)->where('code_hash',$digest)->where('issued_stock_id',$stock)->value('order_id');
        $order = $id ? \App\Models\Order::whereKey($id)->when($locking, fn($q) => $q->lockForUpdate())->first() : null;
        abort_unless($order && (int)$order->status === 3 && (int)($order->admin_stock_id ?: $order->stock_id) === $stock &&
            $table->where('order_id',$id)->where('code_hash',$digest)->whereNull('released_at')->exists(), 422, 'კოდი ვერ მოიძებნა');
        return $order;
    };
    \Illuminate\Support\Facades\Route::post('find', function (\Illuminate\Http\Request $request) use ($lookup) {
        $order = $lookup($request,false);
        $customer = $order->user;
        return response()->json(['id'=>$order->id,'number'=>$order->order_number,
            'customer'=>trim(($customer->name ?? '').' '.($customer->surname ?? '')),
            'items'=>$order->order_details()->where('status','active')->with('product')->get()->map(fn($d)=>['title'=>$d->product->title ?? '', 'qty'=>$d->quantity])]);
    });
    \Illuminate\Support\Facades\Route::post('release', function (\Illuminate\Http\Request $request) use ($lookup) {
        $request->validate(['id'=>'required|integer']);
        $order = \Illuminate\Support\Facades\DB::transaction(function () use ($request,$lookup) {
            $order = $lookup($request,true);
            abort_unless((int)$order->id === (int)$request->id,422);
            $order->update(['status'=>4]);
            $order->order_logs()->create(['status'=>4,'user_id'=>$request->user()->id,'comment'=>'გაცემულია კოდით']);
            \Illuminate\Support\Facades\DB::table('order_pickups')->where('order_id',$order->id)->update(['code_hash'=>null,'released_by'=>$request->user()->id,'released_at'=>now()]);
            return $order;
        });
        if ((int)$order->order_type === 2) {
            try {
                app(\App\Services\MessageService::class)->sms($order->user->tel,'თქვენი შეკვეთა ('.$order->order_number.') დასრულებულია');
            } catch (\Throwable $error) {
                report($error);
            }
        }
        return response()->json(['ok'=>true]);
    });
});

// „შეკვეთები“ ფილის რიცხვები მთავარ გვერდზე (2026-12-08): მხოლოდ ორი რიცხვი, სიის ჩატვირთვის გარეშე.
// ხილვადობა და ფილტრი იგივეა, რაც შეკვეთების სიაში (AdminOrderController::getOrdersForAjax, ტიპი 1-2, სტატუსი 2-3).
\Illuminate\Support\Facades\Route::get('/gm-order-counts', function (\Illuminate\Http\Request $request) {
    $me = $request->user();
    $q = \App\Models\Order::query()->whereIn('order_type', [1, 2])->whereIn('status', [2, 3])->whereIn('payment_status', [1, 2, 3]);
    if (!$me->hasRole('ადმინისტრატორი')) {
        $stockId = $me->stock_id;
        $q->where(function ($w) use ($stockId) {
            $w->where(function ($a) use ($stockId) {
                if ($stockId) { $a->where('admin_stock_id', $stockId)->orWhere('stock_id', $stockId); }
            });
            $w->orWhere(function ($b) { $b->whereNull('admin_stock_id')->whereNull('stock_id'); });
        });
    }
    // ასაღები: სიაში „შეკვეთის აღების“ ღილაკი აქვს
    $take = (clone $q)->where('payment_status', '!=', 1)->where('order_type', 1)
        ->where(fn ($w) => $w->whereNull('admin_id')->orWhere('admin_id', 0))
        ->where(fn ($w) => $w->whereNull('admin_stock_id')->orWhere('admin_stock_id', 0))->count();
    // შესაგროვებელი: უკვე აღებული
    $collect = (clone $q)->whereNotNull('admin_id')->where('admin_id', '!=', 0)->count();
    return response()->json(['t' => $take, 'c' => $collect])->header('Cache-Control', 'private, no-store');
})->middleware(['auth', 'throttle:120,1'])->name('gm.order.counts');

// 2026-12-17 (cg243): ანონიმური გამოკითხვის შედეგების გაზიარება ბმულით (მხოლოდ სანახავად, შესვლის გარეშე).
// ბმულის კოდი HR-ის მონაცემებში მხოლოდ sha256-ით ინახება; სახელები, ობიექტები და დრო არ ჩანს; ტექსტები არეულია; მინიმუმ 3 პასუხი.
\Illuminate\Support\Facades\Route::get('/hr-share/{token}', function (string $token) {
    abort_unless(preg_match('/^[A-Za-z0-9_-]{20,64}$/', $token), 404);
    $file = rtrim((string) config('hr.data_dir'), '/') . '/bucket/simulation/assigned-workspace-v1.json.obj';
    $all = json_decode((string) @file_get_contents($file), true);
    $d = is_array($all['data'] ?? null) ? $all['data'] : [];
    $h = hash('sha256', $token);
    $s = collect((array) ($d['surveys'] ?? []))->first(fn ($v) => is_array($v) && ($v['anon'] ?? false) === true
        && ($v['status'] ?? '') === 'active' && is_array($v['share'] ?? null) && hash_equals((string) ($v['share']['h'] ?? ''), $h));
    abort_unless($s, 404);
    $resp = array_values(array_filter((array) ($d['survresp'] ?? []), fn ($r) => is_array($r) && ($r['surveyId'] ?? '') === $s['id']));
    $ex = (array) ($s['exclude'] ?? []);
    $unit = (string) ($s['unit'] ?? 'all');
    $total = count(array_filter((array) ($d['employees'] ?? []), fn ($e) => is_array($e) && ($e['status'] ?? '') === 'active'
        && ($unit === '' || $unit === 'all' ? !in_array($e['unitId'] ?? '', $ex, true) : ($e['unitId'] ?? '') === $unit)));
    $n = count($resp);
    $choice = [];
    $texts = [];
    foreach ((array) ($s['questions'] ?? []) as $i => $q) {
        $ans = array_values(array_filter(array_map(fn ($r) => $r['answers'][$q['id']] ?? null, $resp), fn ($v) => $v !== null && $v !== ''));
        if (($q['type'] ?? '') === 'text') {
            $t = array_values(array_filter(array_map(fn ($v) => trim((string) $v), $ans), 'strlen'));
            shuffle($t);
            $texts[] = ['no' => $i + 1, 'text' => $q['text'] ?? '', 'list' => $t];
            continue;
        }
        $opts = ($q['type'] ?? '') === 'yesno' ? [['yes', 'კი'], ['no', 'არა']] : array_map(fn ($o, $k) => [(string) $k, $o], (array) ($q['options'] ?? []), array_keys((array) ($q['options'] ?? [])));
        $m = count($ans);
        $list = array_map(fn ($o) => ['t' => $o[1], 'c' => $c = count(array_filter($ans, fn ($a) => (string) $a === $o[0])), 'p' => $m ? (int) round($c / $m * 100) : 0], $opts);
        usort($list, fn ($a, $b) => $b['c'] <=> $a['c']);
        $nz = array_values(array_filter($list, fn ($x) => $x['c'] > 0));
        $k = count($nz);
        foreach ($list as &$x) {
            if (!$x['c']) { $x['col'] = 'z'; continue; }
            $first = 0;
            foreach ($nz as $j => $y) { if ($y['c'] === $x['c']) { $first = $j; break; } }
            $x['col'] = $first === 0 ? 'g' : (($k >= 3 && $x['c'] === $nz[$k - 1]['c']) ? 'r' : ($first === 1 ? 'y' : 'o'));
        }
        unset($x);
        $choice[] = ['no' => $i + 1, 'text' => $q['text'] ?? '', 'n' => $m, 'list' => $list];
    }
    $maxc = max(2, ...array_map(fn ($q) => count($q['list']), $choice ?: [['list' => []]]));
    return response()->view('hr.survey-share', ['s' => $s, 'n' => $n, 'total' => $total, 'few' => $n < 3, 'choice' => $choice, 'texts' => $texts, 'maxc' => $maxc])
        ->header('X-Robots-Tag', 'noindex, nofollow')->header('Referrer-Policy', 'no-referrer')->header('Cache-Control', 'private, max-age=60');
})->middleware('throttle:60,1')->name('hr.survey.share');

// ახალი საიტის მართვის გვერდები (დიზაინი, SEO) იხსნება აქვე, შიდა ადმინის ჩარჩოში, ცალკე მენიუს გარეშე.
Route::get('/admin/site-panel/{page}', function (string $page) {
    abort_unless(auth()->user()->roles->contains('name', 'ადმინისტრატორი') && Route::has('staff.next'), 403);

    return view('admin.pages.next-panel', ['page' => $page, 'title' => ['site' => 'დიზაინი', 'seo' => 'SEO'][$page]]);
})->whereIn('page', ['site', 'seo'])->middleware(['auth', 'is_admin'])->name('admin.next.panel');
