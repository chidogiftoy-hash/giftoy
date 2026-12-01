<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CoreController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\InfinatiController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});
Route::get('/chatbot/catalog', \App\Http\Controllers\ChatbotCatalogController::class);
Route::get('/chatbot/search', \App\Http\Controllers\ChatbotSearchController::class);
Route::get('/chatbot', function (){
    return view('chatbot');
});
Route::post('/infinati/webhook/order',[InfinatiController::class,'orderCallback']);

Route::post('/login', [AuthController::class,'login_token'])->name('api.login');
Route::post('/register', [AuthController::class,'register'])->name('register');
Route::post('/login_send_code', [AuthController::class,'loginSendCode'])->name('login.send.code');
Route::post('/login_code_verify', [AuthController::class,'loginCodeVerify'])->name('login.code.verify');
Route::post('/logout', [AuthController::class,'logout_token'])->name('logout');
Route::post('/users/check-unique', [CoreController::class,'checkUserUnique'])->name('check.user.unique');
Route::post('/forgot-password', [AuthController::class, 'autoResetPassword']);

//Route::get('/users', function (){
//    $users = App\Models\User::role(5)->get();
//    return jsonResponse($users,200,['Content-Type' => 'application/json;charset=UTF-8', 'Charset' => 'utf-8'],JSON_UNESCAPED_UNICODE);
//});

Route::get('/finish_pay', function(){
    return view('finish_pay');
});

Route::get('/app-version', function(){
    $arr = [
  "android" => "1.1.11",
  "ios" => "1.1.11",
  "force_update" => true
    ];

    return jsonResponse($arr);
});

Route::post('/save-token', function(Request $request){
    if($request->token){
        App\Models\PushToken::updateOrCreate(['token' => $request->token],['token' => $request->token]);   
    }
    info($request->all());
    // return view('finish_pay');
});

Route::get('/categories', [CoreController::class,'categories']);
Route::get('/cities', [CoreController::class,'cities']);
Route::get('/products', [CoreController::class,'products']);
Route::get('/products/{id}/stock', [CoreController::class,'productStocks']);
Route::get('/product_hot_offers', [CoreController::class,'productHotOffers']);
Route::get('/branches', [CoreController::class,'branches']);
Route::get('/terms_and_conditions', [CoreController::class,'termsAndConditions']);

Route::middleware('auth:sanctum')->group(function() {
    Route::get('/user', function (Request $request) {
        return $request->user();
    })->name('current_user');
    

    Route::post('/add_to_cart', [CartController::class,'addToCart']);
    Route::post('/update_quantity/{id}', [CartController::class,'updateQuantity']);
    Route::post('/delete_quantity/{id}', [CartController::class,'deleteCart']);
    Route::get('/cart', [CartController::class,'getCart']);

    Route::get('/orders', [OrderController::class,'orders']);
    Route::get('/orders/available_branches', [OrderController::class,'availableBranches']);
    Route::get('/orders/cities', [OrderController::class,'cities']);
    Route::post('/orders/make_order', [OrderController::class,'makeOrder']);
    Route::post('/orders/delete_order', [OrderController::class,'deleteOrder']);
    Route::post('/user/update', [UserController::class,'updateUser']);
    Route::post('/user/change-password', [UserController::class,'changePassword']);
    Route::get('/user/invited_users', [UserController::class,'invitedUsers']);
    Route::post('/user/account-delete', [UserController::class,'deleteAccount']);
});
