<?php
// 2026-12-25 (Claude): აგროვების სტატისტიკა. is_admin = ნებისმიერი თანამშრომელი; ვინ რას ხედავს, კონტროლერი წყვეტს.
use App\Http\Controllers\GmPickStatsController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'is_admin'])->get('/admin/pick-stats', [GmPickStatsController::class, 'index'])->name('admin.pick_stats.index');
Route::middleware(['auth', 'is_admin'])->get('/admin/pick-stats/mini', [GmPickStatsController::class, 'mini'])->name('admin.pick_stats.mini');
