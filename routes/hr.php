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
