<?php

use App\Http\Controllers\GmRestrictController;
use Illuminate\Support\Facades\Route;

// მომხმარებლის შეზღუდვა / გაფრთხილება (საიტის წესები, მუხლი 3)
Route::get('/account-restricted', [GmRestrictController::class, 'page'])->name('gm.restrict.page');
Route::get('/account-restricted/appeal', [GmRestrictController::class, 'appealForm'])->name('gm.restrict.appeal');
Route::post('/account-restricted/appeal', [GmRestrictController::class, 'appealStore'])->middleware('throttle:10,1')->name('gm.restrict.appeal.store');
Route::get('/user/warnings', [GmRestrictController::class, 'myWarnings'])->middleware('auth')->name('gm.restrict.mine');
Route::post('/account-restricted/ack/{id}', [GmRestrictController::class, 'ack'])->whereNumber('id')->name('gm.restrict.ack');

Route::middleware(['auth', 'is_admin'])->prefix('admin/customer-restrictions')->name('admin.customer_restrictions.')->group(function () {
    Route::get('/', [GmRestrictController::class, 'adminIndex'])->name('index');
    Route::get('/users', [GmRestrictController::class, 'adminUsers'])->name('users');
    Route::post('/', [GmRestrictController::class, 'adminStore'])->name('store');
    Route::post('/{id}/lift', [GmRestrictController::class, 'adminLift'])->whereNumber('id')->name('lift');
    Route::post('/appeals/{id}/decide', [GmRestrictController::class, 'adminDecide'])->whereNumber('id')->name('decide');
});
