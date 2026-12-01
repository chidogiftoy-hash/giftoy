<?php

use App\Http\Controllers\Cash\CashController;
use Illuminate\Support\Facades\Route;

// ფრონტის სტატიკური ფაილები: public/cash-app (იხ. INSTALL-CASH.md).
Route::get('/cash', [CashController::class, 'entry'])->middleware('auth')->name('cash.entry');
// მენეჯერის მეორე გვერდი: სალარო ისე, როგორც თანამშრომელი ხედავს.
Route::get('/cash/employee', [CashController::class, 'employeeSide'])->middleware('auth')->name('cash.employee');

// მხოლოდ სალაროს გვერდებისთვის. ავტორიზაცია კონტროლერშია, რომ fetch-ს 302-ის ნაცვლად JSON 401 მიეღოს.
Route::match(['GET', 'POST'], '/cash-api/api/{path}', [CashController::class, 'api'])
    ->where('path', '[A-Za-z0-9._/-]+')
    ->middleware('throttle:240,1')
    ->name('cash.api');
