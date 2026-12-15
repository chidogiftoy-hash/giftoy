<?php

use App\Http\Controllers\GtPromoController;
use App\Http\Controllers\GtRatingController;
use App\Http\Controllers\GtSeoController;
use App\Http\Controllers\GtStaffController;
use App\Http\Middleware\GtSeo;
use App\Http\Middleware\GtStaffSession;
use Illuminate\Support\Facades\Route;

// Storefront: product rating tied to purchases (see GtRatingController).
Route::get('/gt/rating/{product}', [GtRatingController::class, 'show'])
    ->whereNumber('product')->middleware('throttle:240,1')->name('gt.rating.show');
Route::post('/gt/rating/{product}', [GtRatingController::class, 'store'])
    ->whereNumber('product')->middleware('throttle:30,1')->name('gt.rating.store');

// Storefront: photos of one product for the in-card gallery on listing pages.
Route::get('/gt/images/{product}', [GtRatingController::class, 'images'])
    ->whereNumber('product')->middleware('throttle:300,1')->name('gt.images');

// Storefront: newsletter band. A signed-in customer with no email on file gets the entered one saved to the profile.
Route::post('/gt/subscribe', [GtRatingController::class, 'subscribe'])
    ->middleware('throttle:10,1')->name('gt.subscribe');

// Storefront: rating and number of raters for the product cards of a listing (one request per screenful).
Route::get('/gt/ratings', [GtRatingController::class, 'ratings'])
    ->middleware('throttle:120,1')->name('gt.ratings');

// Storefront: per-order extras for the signed-in customer's own orders (estimated saving, branch).
Route::get('/gt/orders/info', [GtRatingController::class, 'ordersInfo'])
    ->middleware('throttle:60,1')->name('gt.orders.info');

// Storefront: branch list for the pick-up selector on the checkout page.
Route::get('/gt/stocks', [GtRatingController::class, 'stocks'])
    ->middleware('throttle:60,1')->name('gt.stocks');

// Staff sessions: an 8-hour login limit for staff and "who is in the panel" for the director's home screen.
// The middleware joins the "web" group here so that the whole feature stays in gt-owned files;
// removing this block switches it off. See App\Http\Middleware\GtStaffSession.
try {
    if (class_exists(GtStaffSession::class)) {
        Route::pushMiddlewareToGroup('web', GtStaffSession::class);
    }
} catch (\Throwable $e) {
    report($e); // a broken middleware file must not take the site down
}
// Old service addresses (copying from the accounting program, bank tests) are for a signed-in
// administrator only. See App\Http\Middleware\GtGuard; removing this block opens them again.
try {
    if (class_exists(\App\Http\Middleware\GtGuard::class)) {
        Route::pushMiddlewareToGroup('web', \App\Http\Middleware\GtGuard::class);
    }
} catch (\Throwable $e) {
    report($e);
}
Route::get('/gt/staff/ping', [GtStaffController::class, 'ping'])
    ->middleware('throttle:120,1')->name('gt.staff.ping');
Route::get('/gt/staff/online', [GtStaffController::class, 'online'])
    ->middleware('throttle:60,1')->name('gt.staff.online');

// Admin panel: promotion planner (marketing plans; a manager, administrator or director confirms).
// The page and its data both check the signed-in account themselves; shop prices are not touched here.
Route::get('/admin/promotions', [GtPromoController::class, 'page'])->name('gt.promo.page');
Route::get('/gt/promo/state', [GtPromoController::class, 'state'])
    ->middleware('throttle:60,1')->name('gt.promo.state');
Route::get('/gt/promo/top', [GtPromoController::class, 'top'])
    ->middleware('throttle:120,1')->name('gt.promo.top');
Route::put('/gt/promo/state', [GtPromoController::class, 'save'])
    ->middleware('throttle:60,1')->name('gt.promo.save');

// Search engines: the list of public pages, built from the address the site is opened at.
// City pages: Giftoy branches in one city (ბათუმი, ქუთაისი, თბილისი, ქობულეთი, ზუგდიდი, ფოთი).
Route::get('/branches/{city}', [GtSeoController::class, 'city'])
    ->where('city', 'batumi|kutaisi|tbilisi|kobuleti|zugdidi|poti')->middleware('throttle:120,1')->name('gt.city');
Route::get('/sitemap.xml', [GtSeoController::class, 'sitemap'])
    ->middleware('throttle:30,1')->name('gt.sitemap');

// Word addresses for categories and products: /{main category}/{subcategory}/{product name}
// (see GtSeoController). Only addresses that start with a main category's own name come here,
// so no other page of the site is affected; when the category list cannot be read, nothing is added.
try {
    $gtHeads = GtSeoController::heads();
    if ($gtHeads) {
        Route::get('/{gtTop}/{gtSub?}/{gtItem?}', [GtSeoController::class, 'path'])
            ->where('gtTop', implode('|', array_map(function ($head) {
                return preg_quote($head, '#');
            }, $gtHeads)))
            ->where('gtSub', '[^/]+')->where('gtItem', '[^/]+')
            ->name('gt.path');
    }
} catch (\Throwable $e) {
    report($e);
}

// Word addresses of products for links that the pages' own scripts build (search suggestions, the cart).
Route::get('/gt/paths', [GtSeoController::class, 'paths'])
    ->middleware('throttle:120,1')->name('gt.paths');

// Search engines: old category and product addresses redirect to the word addresses, and storefront
// pages get the title, description, canonical address, breadcrumbs and product data they need
// (see App\Http\Middleware\GtSeo). Removing this block switches it off.
try {
    if (class_exists(GtSeo::class)) {
        Route::pushMiddlewareToGroup('web', GtSeo::class);
    }
} catch (\Throwable $e) {
    report($e);
}

// Confirmed promotions of the planner come into force on the site at their time and are taken
// off when they end (see App\Support\GtPromoApply). Removing this block switches it off.
try {
    if (class_exists(\App\Http\Middleware\GtPromoTick::class) && class_exists(\App\Support\GtPromoApply::class)) {
        Route::pushMiddlewareToGroup('web', \App\Http\Middleware\GtPromoTick::class);
        Route::pushMiddlewareToGroup('api', \App\Http\Middleware\GtPromoTick::class);
    }
} catch (\Throwable $e) {
    report($e);
}

// Storefront (2026-12-10): discount card and estimated saving on the home page; subcategory dropdown on category pages.
try {
    if (class_exists(\App\Http\Controllers\GtCardController::class)) {
        Route::get('/gt/card', [\App\Http\Controllers\GtCardController::class, 'card'])->middleware('throttle:60,1')->name('gt.card');
        Route::get('/gt/c/{token}', [\App\Http\Controllers\GtCardController::class, 'shared'])->where('token', '[0-9]{1,10}-[a-f0-9]{20}')->middleware('throttle:60,1')->name('gt.card.shared');
        Route::get('/gt/cat-kids', [\App\Http\Controllers\GtCardController::class, 'kids'])->middleware('throttle:120,1')->name('gt.catkids');
    }
} catch (\Throwable $e) {
    report($e);
}

// Order collecting page (2026-12-10): small change signature for live updates between employees (see GtOrderLiveController).
try {
    if (class_exists(\App\Http\Controllers\GtOrderLiveController::class)) {
        Route::middleware(['auth'])->get('/gt/order-sig/{id}', [\App\Http\Controllers\GtOrderLiveController::class, 'sig'])
            ->whereNumber('id')->middleware('throttle:240,1')->name('gt.order.sig');
    }
} catch (\Throwable $e) {
    report($e);
}

// 2026-12-15: ახალი დიზაინი (V7.1) — ცალკე ფენა, გადამრთველით (App\Http\Middleware\GtV7Theme, App\Http\Controllers\V7).
// ამ ბლოკის მოშლა ახალ დიზაინს მთლიანად თიშავს.
try {
    if (class_exists(\App\Http\Middleware\GtV7Theme::class)) {
        Route::pushMiddlewareToGroup('web', \App\Http\Middleware\GtV7Theme::class);
        Route::match(['GET', 'POST'], '/gt/v7', [\App\Http\Controllers\V7\V7Controller::class, 'switch'])->middleware('auth')->name('gt.v7');
    }
} catch (\Throwable $e) {
    report($e);
}

// 2026-12-15: მომხმარებლის ჩატბოტი — საიტზე რომელი ფანჯარა ჩანს (ძველი/ახალი გუნდისთვის/ყველასთვის/გამორთული)
Route::match(['GET', 'POST'], '/gt/chatbot', [\App\Http\Controllers\Admin\ChatbotSsoController::class, 'switch'])->middleware('auth')->name('gt.chatbot');
