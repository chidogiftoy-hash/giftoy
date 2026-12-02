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
    $tickets = $q->limit($arch ? 60 : 150)->get();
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
