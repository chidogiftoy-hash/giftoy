<?php

use App\Http\Controllers\Cash\CashApiController;
use App\Http\Controllers\Cash\CashPageController;
use Illuminate\Support\Facades\Route;

/*
| სალარო (giftoy.ge). routes/web.php-ის ბოლოს, career.php-ის შემდეგ:
|     require __DIR__.'/cash.php';
| web.php უკვე 'web' middleware-ით იტვირთება (RouteServiceProvider), ამიტომ აქ აღარ ვწერთ.
|
|  /admin/cash                  — სალარო · მართვა (მენეჯერი/ადმინისტრატორი) — Blade, ადმინ პანელის შიგნით
|  /admin/cash/employee         — თანამშრომლის სალარო — Blade, ადმინ პანელის შიგნით
|  /cash-ui/embed/{page}.css    — ადმინ პანელისთვის scoped სტილები (ავტომატურად გენერირდება v44-ის CSS-იდან)
|  /cash-ui/cash/employee.html  — თანამშრომლის სალარო სრულ ეკრანზე (ტელეფონი/პლანშეტი)
|  /cash-ui/cash/admin.html     — მართვის პანელი (ცალკე ფანჯარაშიც იხსნება)
|  /cash-ui/api/...             — frontend-ის JSON API
*/

$prefix = config('cash.prefix', 'cash-ui');

Route::prefix($prefix)->group(function () {
    // API-ზე 'auth' მიზანმიმართულად არ არის: შეუსვლელს კონტროლერი 401 JSON-ს უბრუნებს და არა login-ის HTML-ს.
    // უფლებებს (is_admin + როლები) თავად კონტროლერი ამოწმებს.
    Route::match(['get', 'post'], 'api/{path}', [CashApiController::class, 'handle'])
        ->where('path', '[A-Za-z0-9/_\-.%]+')
        ->middleware('throttle:240,1')
        ->name('cash.api');

    // ადმინ პანელში ჩაშენებული გვერდების სტილები
    Route::get('embed/{page}.css', [CashPageController::class, 'css'])
        ->where('page', 'employee|admin')
        ->middleware(['auth', 'is_admin'])
        ->name('cash.embed.css');

    // HTML გვერდები სრულ ეკრანზე — იგივე დაცვა, რაც ადმინ პანელს
    Route::get('cash/{page}', [CashPageController::class, 'show'])
        ->where('page', '[a-z\-]+\.html')
        ->middleware(['auth', 'is_admin'])
        ->name('cash.page');
});

Route::middleware(['auth', 'is_admin'])->prefix('admin/cash')->name('admin.cash.')->group(function () {
    Route::get('/', [CashPageController::class, 'admin'])->name('index');              // სალარო · მართვა
    Route::get('/employee', [CashPageController::class, 'register'])->name('register'); // თანამშრომლის სალარო
    Route::redirect('/register', '/admin/cash/employee', 301);                         // ძველი ბმული
});
