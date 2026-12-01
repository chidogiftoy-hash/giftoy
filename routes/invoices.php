<?php

use App\Http\Controllers\Admin\Invoices\InvoiceController;
use App\Http\Controllers\Admin\Invoices\InvoiceRecipientController;
use App\Http\Controllers\Admin\Invoices\InvoiceSenderController;
use Illuminate\Support\Facades\Route;

/*
| ინვოისები. routes/web.php-ის ბოლოს:   require __DIR__.'/invoices.php';
| როლები: config/invoices.php → roles (ნაგულისხმევად ადმინისტრატორი, მენეჯერი)
|
|  /admin/invoices              — ინვოისების სია
|  /admin/invoices/senders      — გამგზავნები (თქვენი კომპანიები)
|  /admin/invoices/recipients   — მიმღები კომპანიები
*/

Route::middleware(['auth', 'is_admin'])->prefix('admin/invoices')->name('admin.invoices.')->group(function () {
    // გამგზავნები და მიმღებები — {invoice} პარამეტრამდე, რომ /senders ინვოისის ID-ად არ აღიქვას
    Route::resource('senders', InvoiceSenderController::class)->except(['show']);
    Route::resource('recipients', InvoiceRecipientController::class)->except(['show']);

    Route::get('/', [InvoiceController::class, 'index'])->name('index');
    Route::get('/create', [InvoiceController::class, 'create'])->name('create');
    Route::post('/', [InvoiceController::class, 'store'])->name('store');
    Route::get('/{invoice}', [InvoiceController::class, 'show'])->whereNumber('invoice')->name('show');
    Route::get('/{invoice}/edit', [InvoiceController::class, 'edit'])->whereNumber('invoice')->name('edit');
    Route::put('/{invoice}', [InvoiceController::class, 'update'])->whereNumber('invoice')->name('update');
    Route::delete('/{invoice}', [InvoiceController::class, 'destroy'])->whereNumber('invoice')->name('destroy');
    Route::post('/{invoice}/status', [InvoiceController::class, 'status'])->whereNumber('invoice')->name('status');
    Route::get('/{invoice}/pdf', [InvoiceController::class, 'pdf'])->whereNumber('invoice')->name('pdf');
});
