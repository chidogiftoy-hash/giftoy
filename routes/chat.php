<?php

use App\Http\Controllers\Chat\ChatAiController;
use App\Http\Controllers\Chat\ChatController;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;

// 2026-12-14: შიდა ჩატი ცალკე სერვისად (იხ. App\Http\Controllers\Chat\ChatController).
// ლიმიტებს ცალკე გასაღები აქვს: ჩვეულებრივი „throttle:N“ ერთ მომხმარებელზე ერთ მთვლელს იყენებს და
// ჩადგმული ლიმიტი (გაგზავნა) კითხვის მოთხოვნებსაც ითვლიდა.
RateLimiter::for('gm-chat', fn (Request $r) => Limit::perMinute(600)->by('gmc:' . ($r->user()?->id ?: $r->ip())));
RateLimiter::for('gm-ai', fn (Request $r) => Limit::perMinute(20)->by('gmai:' . ($r->user()?->id ?: $r->ip())));
RateLimiter::for('gm-chat-send', fn (Request $r) => Limit::perMinute(40)->by('gmcs:' . ($r->user()?->id ?: $r->ip())));

Route::middleware(['auth'])->group(function () {
    // ფოტო: ლიმიტის გარეშე (ბრაუზერი ინახავს, ფოტოიანი ჩატის გადახვევისას ბევრი მოთხოვნაა)
    Route::get('/chat/photo/{id}/{size?}', [ChatController::class, 'photo'])->whereNumber('id')->where('size', 's|f')->name('chat.photo');
    Route::middleware('throttle:gm-chat')->group(function () {
        Route::get('/chat', [ChatController::class, 'page'])->name('chat');
        Route::prefix('/chat/api')->name('chat.api.')->group(function () {
            Route::get('/units', [ChatController::class, 'units'])->name('units');
            Route::get('/persons', [ChatController::class, 'personList'])->name('persons');   // 2026-12-16: პირადი ჩატი
            Route::get('/products', [ChatController::class, 'productSearch'])->name('products');   // 2026-12-16: 🔎 პროდუქტის ძებნა მესიჯიდან
            Route::get('/unread', [ChatController::class, 'unread'])->name('unread');
            Route::get('/u/{unit}', [ChatController::class, 'messages'])->name('messages');
            Route::get('/u/{unit}/poll', [ChatController::class, 'poll'])->name('poll');
            Route::post('/u/{unit}/read', [ChatController::class, 'read'])->name('read');
            Route::get('/u/{unit}/mentionable', [ChatController::class, 'mentionable'])->name('mentionable');
            Route::get('/m/{id}/seen', [ChatController::class, 'seenList'])->whereNumber('id')->name('seen');
            Route::post('/m/{id}/react', [ChatController::class, 'react'])->whereNumber('id')->name('react');
            Route::post('/m/{id}/edit', [ChatController::class, 'edit'])->whereNumber('id')->name('edit');
            Route::post('/m/{id}/delete', [ChatController::class, 'remove'])->whereNumber('id')->name('delete');
            // დახურული ჯგუფები
            Route::get('/people', [ChatController::class, 'people'])->name('people');
            Route::get('/groups/{id}', [ChatController::class, 'groupGet'])->whereNumber('id')->name('group');
            Route::post('/groups', [ChatController::class, 'groupSave'])->name('group.save');
            Route::get('/demand/products', [ChatController::class, 'demandProducts'])->middleware('throttle:120,1')->name('demand.products');
            Route::post('/u/{unit}/demand', [ChatController::class, 'demand'])->where('unit', '[a-z0-9]+')->middleware('throttle:gm-chat-send')->name('demand');
            Route::get('/push', [ChatController::class, 'pushInfo'])->name('push');
            Route::post('/push/sub', [ChatController::class, 'pushSub'])->middleware('throttle:20,1')->name('push.sub');
            Route::post('/push/off', [ChatController::class, 'pushOff'])->middleware('throttle:20,1')->name('push.off');
            Route::post('/push/test', [ChatController::class, 'pushTest'])->middleware('throttle:6,1')->name('push.test');
            Route::post('/presence', [ChatController::class, 'presence'])->middleware('throttle:30,1')->name('presence');
            Route::post('/m/{id}/demand', [ChatController::class, 'toDemand'])->whereNumber('id')->name('demand.from');
            Route::post('/m/{id}/forward', [ChatController::class, 'forward'])->whereNumber('id')->middleware('throttle:gm-chat-send')->name('forward');
            Route::post('/groups/{id}/restore', [ChatController::class, 'groupRestore'])->whereNumber('id')->name('group.restore');
            // AI: შემოთავაზება და ბიბლიოთეკა
            Route::post('/m/{id}/suggestion', [ChatAiController::class, 'suggestion'])->whereNumber('id')->name('suggestion');
            Route::get('/lib', [ChatAiController::class, 'list'])->name('lib');
            Route::post('/lib', [ChatAiController::class, 'save'])->name('lib.save');
            Route::post('/lib/{id}/delete', [ChatAiController::class, 'delete'])->whereNumber('id')->name('lib.delete');
            Route::post('/lib/test', [ChatAiController::class, 'test'])->name('lib.test');
            Route::post('/lib/{id}/resolve', [ChatAiController::class, 'resolve'])->whereNumber('id')->name('lib.resolve');
            Route::post('/lib/learn', [ChatAiController::class, 'learn'])->name('lib.learn');
            Route::post('/lib/{id}/auto', [ChatAiController::class, 'auto'])->whereNumber('id')->name('lib.auto');
            Route::get('/lib/from/{id}', [ChatAiController::class, 'from'])->whereNumber('id')->name('lib.from');
            Route::post('/ai/settings', [ChatAiController::class, 'settings'])->name('ai.settings');
            Route::post('/ai/key', [ChatAiController::class, 'key'])->middleware('throttle:10,1')->name('ai.key');
        });
        Route::get('/chat/library', [ChatAiController::class, 'page'])->name('chat.library');
    });
    Route::post('/chat/api/u/{unit}', [ChatController::class, 'send'])->middleware('throttle:gm-chat-send')->name('chat.api.send');
    // 2026-12-16: AI ხელსაწყოები — 🎤 ხმოვანი → ტექსტი, ✨ გამართვა (ფასიანი: ცალკე ლიმიტი), ადმინის „AI მართვა“
    Route::post('/chat/api/ait/transcribe', [\App\Http\Controllers\Chat\AiToolsController::class, 'transcribe'])->middleware('throttle:gm-ai')->name('chat.api.ait.transcribe');
    Route::post('/chat/api/ait/polish', [\App\Http\Controllers\Chat\AiToolsController::class, 'polish'])->middleware('throttle:gm-ai')->name('chat.api.ait.polish');
    Route::match(['GET', 'POST'], '/chat/ai-admin', [\App\Http\Controllers\Chat\AiToolsController::class, 'adminPage'])->middleware('throttle:60,1')->name('chat.ai.admin');
});
