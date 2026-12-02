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
