<?php
// 2026-12-19 (Claude): ღილაკების სტატისტიკა
use App\Http\Controllers\GmUiStatsController;
use Illuminate\Support\Facades\Route;

Route::post('/gm-ui-track', [GmUiStatsController::class, 'track'])->middleware(['auth', 'throttle:60,1'])->name('gm.ui.track');
Route::middleware(['auth', 'is_admin'])->prefix('admin/ui-stats')->group(function () {
    Route::get('/', [GmUiStatsController::class, 'index'])->name('admin.ui_stats.index');
});
