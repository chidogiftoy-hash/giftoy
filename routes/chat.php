<?php

use App\Http\Controllers\Chat\ChatController;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;

// 2026-12-14: შიდა ჩატი ცალკე სერვისად (იხ. App\Http\Controllers\Chat\ChatController).
// ლიმიტებს ცალკე გასაღები აქვს: ჩვეულებრივი „throttle:N“ ერთ მომხმარებელზე ერთ მთვლელს იყენებს და
// ჩადგმული ლიმიტი (გაგზავნა) კითხვის მოთხოვნებსაც ითვლიდა.
RateLimiter::for('gm-chat', fn (Request $r) => Limit::perMinute(600)->by('gmc:' . ($r->user()?->id ?: $r->ip())));
RateLimiter::for('gm-chat-send', fn (Request $r) => Limit::perMinute(40)->by('gmcs:' . ($r->user()?->id ?: $r->ip())));

Route::middleware(['auth'])->group(function () {
    // ფოტო: ლიმიტის გარეშე (ბრაუზერი ინახავს, ფოტოიანი ჩატის გადახვევისას ბევრი მოთხოვნაა)
    Route::get('/chat/photo/{id}/{size?}', [ChatController::class, 'photo'])->whereNumber('id')->where('size', 's|f')->name('chat.photo');
    Route::middleware('throttle:gm-chat')->group(function () {
        Route::get('/chat', [ChatController::class, 'page'])->name('chat');
        Route::prefix('/chat/api')->name('chat.api.')->group(function () {
            Route::get('/units', [ChatController::class, 'units'])->name('units');
            Route::get('/unread', [ChatController::class, 'unread'])->name('unread');
            Route::get('/u/{unit}', [ChatController::class, 'messages'])->name('messages');
            Route::get('/u/{unit}/poll', [ChatController::class, 'poll'])->name('poll');
            Route::post('/u/{unit}/read', [ChatController::class, 'read'])->name('read');
            Route::post('/m/{id}/react', [ChatController::class, 'react'])->whereNumber('id')->name('react');
        });
    });
    Route::post('/chat/api/u/{unit}', [ChatController::class, 'send'])->middleware('throttle:gm-chat-send')->name('chat.api.send');
});
