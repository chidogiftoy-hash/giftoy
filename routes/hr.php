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

// გარეთ გამოტანილი ღილაკები (პინები) ანგარიშზე ინახება, რომ ყველა მოწყობილობაზე ერთნაირად ჩანდეს.
\Illuminate\Support\Facades\Route::match(['get', 'post'], '/gm-pins', function (\Illuminate\Http\Request $request) {
    $file = storage_path('app/gm-pins/' . (int) $request->user()->id . '.json');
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
        @mkdir(dirname($file), 0775, true);
        file_put_contents($file, json_encode(['pins' => $clean, 't' => (int) $request->input('t', 0)], JSON_UNESCAPED_UNICODE), LOCK_EX);
        return response()->json(['ok' => true]);
    }
    $saved = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
    return response()->json(is_array($saved) ? $saved : ['pins' => null, 't' => 0])->header('Cache-Control', 'no-store');
})->middleware('auth')->withoutMiddleware([\App\Http\Middleware\VerifyCsrfToken::class])->name('gm.pins');

// საკითხების (tickets) სია HR-ის სამსახურებრივი ჩატისთვის — მხოლოდ წაკითხვა.
// ხილვადობის წესი იგივეა, რაც საკითხების გვერდზე (AdminTicketController::getProductsForAjax).
\Illuminate\Support\Facades\Route::get('/gm-tickets', function (\Illuminate\Http\Request $request) {
    $me = $request->user();
    $arch = $request->boolean('arch');
    $open = ['pending', 'preparing', 'show_user'];
    $labels = ['cancel' => 'გაუქმებული', 'pending' => 'მიმდინარე', 'preparing' => 'მუშავდება', 'done' => 'შესრულებული', 'completed' => 'დასრულებული', 'show_user' => 'შენიშვნა'];
    $q = \App\Models\Ticket::query()->with(['subject:id,title'])->latest('id');
    if ($me->hasRole('თანამშრომელი') || $me->hasRole('საწყობის თანამშრომელი')) {
        $q->whereHas('users', fn ($u) => $u->where('users.id', $me->id));
    }
    $arch ? $q->whereNotIn('status', $open) : $q->whereIn('status', $open);
    $term = trim((string) $request->input('q', ''));
    if ($term !== '') {
        $q->where(function ($w) use ($term) {
            if (ctype_digit($term)) { $w->orWhere('tickets.id', (int) $term); }
            $w->orWhere('title', 'like', '%' . $term . '%')
              ->orWhereHas('subject', fn ($s) => $s->where('title', 'like', '%' . $term . '%'))
              ->orWhereHas('ticket_messages', fn ($m) => $m->where('message', 'like', '%' . $term . '%'));
        });
    }
    $tickets = $q->limit($arch ? 400 : 300)->get();
    $ids = $tickets->pluck('id');
    $firstIds = \App\Models\TicketMessage::whereIn('ticket_id', $ids)->selectRaw('MIN(id) as id')->groupBy('ticket_id')->pluck('id');
    $lastIds = \App\Models\TicketMessage::whereIn('ticket_id', $ids)->selectRaw('MAX(id) as id')->groupBy('ticket_id')->pluck('id');
    $msgs = \App\Models\TicketMessage::whereIn('id', $firstIds->merge($lastIds)->unique())->with('user.stock')->get()->groupBy('ticket_id');
    $unread = \Illuminate\Support\Facades\DB::table('ticket_users')->whereIn('ticket_id', $ids)->where('user_id', $me->id)->where('is_unread', 1)->pluck('ticket_id')->flip();
    $rows = $tickets->map(function ($t) use ($msgs, $unread, $labels) {
        $m = ($msgs[$t->id] ?? collect())->sortBy('id');
        $first = $m->first(); $last = $m->last();
        return [
            'id' => $t->id,
            'title' => $t->subject_id ? ($t->subject?->title ?? $t->title) : $t->title,
            'status' => $t->status,
            'statusLabel' => $labels[$t->status] ?? $t->status,
            'sender' => $first?->user?->full_name ?? '',
            'place' => $first?->user?->stock?->address ?? '',
            'last' => \Illuminate\Support\Str::words(strip_tags((string) ($last?->message ?? '')), 12, '…'),
            'at' => optional($last?->created_at ?? $t->updated_at ?? $t->created_at)->toIso8601String(),
            'unread' => isset($unread[$t->id]),
        ];
    })->values();
    return response()->json(['rows' => $rows])->header('Cache-Control', 'private, no-store');
})->middleware('auth')->name('gm.tickets');

// ===== საკითხები HR-ის ფორმისთვის (ძველი დიზაინი, ნამდვილი მონაცემები) =====
// წაკითხვა და ჩაწერა იმავე წესებით და იმავე მოქმედებებით, რაც საკითხების გვერდზეა (AdminTicketController).
\Illuminate\Support\Facades\Route::middleware('auth')->prefix('gm-tickets')->group(function () {
    $isEmp = fn ($u) => $u->hasRole('თანამშრომელი') || $u->hasRole('საწყობის თანამშრომელი');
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
        $base = function () use ($me, $emp) {
            $q = \App\Models\Ticket::query()->with(['subject:id,title', 'users', 'ticket_messages.user.stock', 'ticket_status_logs.user'])->latest('id');
            if ($emp) { $q->whereHas('users', fn ($u) => $u->where('users.id', $me->id)); }
            return $q;
        };
        $tickets = $base()->whereIn('status', $open)->limit(150)->get()->concat($base()->whereNotIn('status', $open)->limit(60)->get());
        $one = (int) $request->input('id');
        if ($one && !$tickets->contains('id', $one)) { $tickets = $tickets->concat($base()->where('tickets.id', $one)->get()); }
        $unread = \Illuminate\Support\Facades\DB::table('ticket_users')->whereIn('ticket_id', $tickets->pluck('id'))->where('user_id', $me->id)->where('is_unread', 1)->pluck('ticket_id')->flip();
        $iso = fn ($d) => $d ? \Carbon\Carbon::parse($d)->toIso8601String() : null;
        $issues = $tickets->map(function ($t) use ($iso, $unread) {
            return [
                'id' => $t->id,
                'title' => $t->subject_id ? ($t->subject?->title ?? $t->title) : $t->title,
                'status' => $t->status, 'priority' => $t->priority, 'communication' => $t->communication, 'phone' => $t->phone,
                'createdAt' => $iso($t->created_at), 'unread' => isset($unread[$t->id]),
                'users' => $t->users->map(fn ($u) => ['id' => $u->id, 'name' => $u->full_name])->values(),
                'messages' => $t->ticket_messages->sortBy('id')->map(fn ($m) => [
                    'uid' => $m->user_id, 'name' => $m->user?->full_name ?? '—', 'tel' => $m->user?->tel ?? '',
                    'place' => $m->user?->stock?->address ?? '', 'text' => (string) $m->message, 'image' => (bool) $m->image, 'img' => $m->image ? '/storage/' . ltrim($m->image, '/') : null, 'at' => $iso($m->created_at),
                ])->values(),
                'logs' => $t->ticket_status_logs->sortBy('id')->map(fn ($l) => ['status' => $l->status, 'uid' => $l->user_id, 'name' => $l->user?->full_name ?? '', 'at' => $iso($l->created_at)])->values(),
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

    \Illuminate\Support\Facades\Route::post('/create', function (\Illuminate\Http\Request $request) use ($upload) {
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
        app(\App\Http\Controllers\Admin\AdminTicketController::class)->store($inner, app(\App\Services\MessageService::class));
        $ticket = \App\Models\Ticket::where('id', '>', (int) $before)->whereHas('ticket_messages', fn ($m) => $m->where('user_id', $me->id))->latest('id')->first();
        return response()->json(['ok' => (bool) $ticket, 'id' => $ticket?->id]);
    });

    \Illuminate\Support\Facades\Route::post('/{ticket}/message', function (\Illuminate\Http\Request $request, \App\Models\Ticket $ticket) use ($guard, $upload) {
        $request->validate(['message' => 'required|string|max:5000', 'image' => 'nullable|string']);
        $guard($ticket, $request->user());
        $inner = \Illuminate\Http\Request::create('/admin/tickets/message_store/' . $ticket->id, 'POST', ['message' => $request->input('message')], [], array_filter(['image' => $upload($request->input('image'))]));
        $inner->setUserResolver(fn () => $request->user());
        app(\App\Http\Controllers\Admin\AdminTicketController::class)->messageStore($inner, app(\App\Services\MessageService::class), $ticket->id);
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

    \Illuminate\Support\Facades\Route::post('/{ticket}/users', function (\Illuminate\Http\Request $request, \App\Models\Ticket $ticket) use ($isEmp) {
        $request->validate(['user_id' => 'required|integer|exists:users,id', 'remove' => 'nullable|boolean']);
        if ($isEmp($request->user())) { abort(403); }
        $ctl = app(\App\Http\Controllers\Admin\AdminTicketController::class);
        if ($request->boolean('remove')) { $ctl->userDestroy($ticket, \App\Models\User::findOrFail($request->input('user_id'))); }
        else {
            $inner = \Illuminate\Http\Request::create('/', 'POST', ['user_id' => $request->input('user_id')]);
            $inner->setUserResolver(fn () => $request->user());
            $ctl->userStore($inner, $ticket, app(\App\Services\MessageService::class));
        }
        return response()->json(['ok' => true]);
    });
});
