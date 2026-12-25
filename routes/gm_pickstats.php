<?php
// 2026-12-25 (Claude): აგროვების სტატისტიკა. is_admin = ნებისმიერი თანამშრომელი; ვინ რას ხედავს, კონტროლერი წყვეტს.
use App\Http\Controllers\GmPickStatsController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'is_admin'])->get('/admin/pick-stats', [GmPickStatsController::class, 'index'])->name('admin.pick_stats.index');
Route::middleware(['auth', 'is_admin'])->get('/admin/pick-stats/mini', [GmPickStatsController::class, 'mini'])->name('admin.pick_stats.mini');
// 2026-12-25 (Claude): მძღოლის გასვლის დასრულება („დავბრუნდი, მანქანა ჩავაბარე“)
Route::middleware(['auth', 'is_admin'])->get('/admin/delivery-trip/mine', [\App\Http\Controllers\GmTripController::class, 'mine'])->name('admin.delivery_trip.mine');
Route::middleware(['auth', 'is_admin'])->post('/admin/delivery-trip/back', [\App\Http\Controllers\GmTripController::class, 'back'])->name('admin.delivery_trip.back');
