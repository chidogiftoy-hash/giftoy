<?php

use App\Http\Controllers\Admin\AdminBlogController;
use App\Http\Controllers\Admin\AdminOrderController;
use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminProductController;
use App\Http\Controllers\Admin\AdminReportController;
use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Controllers\Admin\AdminLanguageController;
use App\Http\Controllers\Admin\AdminPageController;
use App\Http\Controllers\Admin\AdminFileController;
use App\Http\Controllers\Admin\AdminStockController;
use App\Http\Controllers\Admin\AdminTicketSubjectController;
use App\Http\Controllers\Admin\AdminRequestedProductController;
use App\Http\Controllers\Admin\AdminSyncController;
use App\Http\Controllers\Admin\AdminCategoryController;
use App\Http\Controllers\Admin\AdminTicketController;
use App\Http\Controllers\Admin\AdminPushNotificationController;
use App\Http\Controllers\Admin\AdminMessageController;
use App\Http\Controllers\Admin\AdminInventoryController;
use App\Http\Controllers\Admin\AdminTransactionController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CoreController;
use App\Http\Controllers\InfinatiController;
use App\Http\Controllers\ImageSearchController;
use App\Http\Controllers\User\UserOrderController;
use App\Http\Controllers\User\UserProfileController;
use Carbon\Carbon;
use Illuminate\Support\Facades\Route;
use App\Services\InfinatiIntegrationService;
use App\Http\Controllers\WishlistController;
use App\Http\Controllers\BlogController;
use App\Http\Controllers\Admin\OrderDiscrepancyController;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "web" middleware group. Make something great!
|
*/
Auth::routes();

Route::group(['prefix' => 'infinati'], function () {
    Route::get('/get_categories',[InfinatiController::class,'getCategories']);
    Route::get('/get_groups',[InfinatiController::class,'getGroups']);
    Route::get('/get_sub_categories',[InfinatiController::class,'getSubCategories']);
    Route::get('/get_stocks',[InfinatiController::class,'getStocks']);
    Route::get('/get_products',[InfinatiController::class,'getProducts']);
    Route::get('/get_product_stocks',[InfinatiController::class,'getProductStock']);
    Route::get('/assign_infinati_customers',[InfinatiController::class,'assignInfinatiCustomers']);
    Route::get('/fetch_user_orders',[InfinatiController::class,'fetchUserOrders']);
    Route::get('/fetch_users',[InfinatiController::class,'fetchUsers']);
    Route::post('/webhook_order',[InfinatiController::class,'orderCallback']);
});

Route::get('/search/image', [ImageSearchController::class, 'index'])->name('search.image.page');
Route::post('/search/image', [ImageSearchController::class, 'search'])
    ->middleware('throttle:20,1')   // 20 ძიება წუთში ერთ IP-ზე
    ->name('search.image');

Route::get('/bog_pay', function(\App\Services\BogPayService $bogPayService){
    abort(404);
    return $bogPayService->orderDetail('3db4f5ae-d39d-4007-8932-8564f8ccd58b');
    return $bogPayService->purchaseUnits(1,[
        ['quantity' => 1,'unit_price' => 1,'product_id' => '1']
    ])->paymentMethod(['card'])->order();
});

Route::get('/bog_pay_refund', function(\App\Services\BogPayService $bogPayService){
    abort(404);
    // return $bogPayService->refund('4c178cc2-4173-4490-938f-33f5cfc9e877','35');
    return $bogPayService->orderDetail('a14a9ded-01c9-4a87-b0f4-c73c9c452a0a');
    // return $bogPayService->purchaseUnits(1,[
    //     ['quantity' => 1,'unit_price' => 1,'product_id' => '1']
    // ])->paymentMethod(['card'])->order();
});

Route::get('/tbc_pay_refund', function(\App\Services\TbcPayService $tbcPayService){
    abort(404);
    return $tbcPayService->refund('100iIWxmBT52518729','23.54');
    // return $tbcPayService->orderDetail('YDpLHC26yOk24201212',10);
    // return $bogPayService->purchaseUnits(1,[
    //     ['quantity' => 1,'unit_price' => 1,'product_id' => '1']
    // ])->paymentMethod(['card'])->order();
});
use Illuminate\Support\Facades\File;
Route::get('/test', function(InfinatiIntegrationService $infinatiIntegrationService,\App\Services\DelivoService $delivoService,Request $request){
//    $user = \App\Models\User::findOrFail(45364);
//    $statistics = $user->getRatingStatistics()['percentage'];
//
//    return $statistics;
    return $infinatiIntegrationService->getProducts();
	// return $infinatiIntegrationService->inventorySearch(3303371,30260832);
    abort(404);
    // $logPath = storage_path('logs');
    // $files = collect(File::files($logPath))
    //     ->filter(fn($file) => str_contains($file->getFilename(), 'laravel-') && $file->getExtension() === 'log')
    //     ->sortByDesc(fn($file) => $file->getFilename())
    //     ->map(fn($file) => $file->getFilename());

    // $selectedFile = $request->file ?? $files->first();

    // $logContent = '';
    // if ($selectedFile && File::exists("$logPath/$selectedFile")) {
    //     $content = File::get("$logPath/$selectedFile");
    //     $logLines = explode("\n", $content);
    //     $logContent = implode("\n", array_slice($logLines, -200)); // ბოლო 200 ხაზი
    // }

    // return view('admin.logs', [
    //     'files' => $files,
    //     'selectedFile' => $selectedFile,
    //     'logContent' => $logContent,
    // ]);

    // $response = \Illuminate\Support\Facades\Http::post('https://exp.host/--/api/v2/push/send', [
    //     'to' => 'ExponentPushToken[QqI5RnLsPnGj_DIMgASLjo]',
    //     'title' => 'Giftoy',
    //     'body' => 'სატესტო შეტყობინება - Test Notification - '.Carbon::today()->format('d.m.Y'),
    //     'sound' => 'default',
    //     'priority' => 'high',
    //     // 'data' => [
    //     //     'image' => 'https://giftoy.ge/assets/images/home_slider_1.png',
    //     // ],
    // ]);
    // return $response;
//     $activities = Spatie\Activitylog\Models\Activity::latest()->paginate(10);
//    return view('activities',compact('activities'));
//    // return $acc = collect($infinatiIntegrationService->getUserOrders()->Result)->where('CustomerAccID','!=',0);
//    // return $delivoService->fetchCities();
//    // return $infinatiIntegrationService->getUsers();
//    abort(404);
//    // $user = App\Models\User::findOrFail(8163);
//    // return $infinatiIntegrationService->saveCustomer($user);
//    // return $infinatiIntegrationService->getCustomers()->Result;
//    $users = App\Models\User::where('id','>=',25911)->whereNull('acc_id')->get();
//    // return $users->count();
//    foreach($users as $user){
//        // $acc = collect($infinatiIntegrationService->getCustomers()->Result)->where('OrgTaxID',$user->personal_num)->first();
//        // echo $acc->OrgID;
//        $infinatiIntegrationService->saveCustomer($user);
//    }
});

Route::post('/bog-pay/payment-callback', function(\Illuminate\Http\Request $request,\App\Services\BogPayService $bogPayService){
    $data = $request->body;
    // return $request->all();
    $bogPayService->transactionMark($data);
    return response(['message' => 'HTTP/1.1 200 Ok'], 200);
});

Route::post('/tbc-pay/payment-callback', function(\Illuminate\Http\Request $request,\App\Services\TbcPayService $tbcPayService){
    $data = $request->all();
    // $orderDetail = $tbcPayService->orderDetail($request->PaymentId);
    // return $orderDetail;
    $tbcPayService->transactionMark($data);
    return response(['message' => 'HTTP/1.1 200 Ok'], 200);
});

Route::get('/blog', [BlogController::class, 'index'])
    ->name('blog.index');

Route::get('/blog/{slug}', [BlogController::class, 'show'])
    ->name('blog.show');


Route::get('/', [CoreController::class,'index'])->name('index');
Route::post('/register_user', [CoreController::class,'registerUser'])->name('register.user');
Route::post('/login_phone_number', [CoreController::class,'loginPhoneNumber'])->name('login.phone.number');
Route::post('/login_phone_number_auth', [CoreController::class,'loginPhoneNumberAuth'])->name('login.phone.number.auth');
Route::get('/app', [CoreController::class,'app'])->name('app');
Route::view('/contact', 'website.pages.contact');
Route::view('/branches', 'website.pages.branches');
Route::get('/download_file/{id}',[CoreController::class,'downloadFile'])->name('download.file');
Route::post('/wishlist/add', [WishlistController::class, 'add'])->name('wishlist.add');
Route::post('/wishlist/remove', [WishlistController::class, 'remove'])->name('wishlist.remove');

Route::post('/autocomplete/fetch', [CoreController::class, 'fetchProducts'])->name('fetch.products');
Route::post('/product_review', [CoreController::class, 'productReview'])->name('product.review');

Route::get('/order/receipt/{order}', [CoreController::class, 'showReceipt'])
    ->name('order.receipt')
    ->middleware('signed');

Route::post('/receipt_rate_store', [CoreController::class, 'receiptRateStore'])->name('receipt.rate.store');

Route::post('check_promo_code', function(\Illuminate\Http\Request $request){
    $promoCode = \App\Models\User::where('promo_code', $request->code)->latest()->first();
    if ($promoCode){
        return jsonResponse(['status' => 1]);
    }
    return jsonResponse(['status' => 0]);
})->name('check.promo.code');

Route::post('add_to_cart',[CartController::class,'addToCart'])->name('add-to-cart');
Route::get('/cart',[CartController::class,'cart'])->name('cart');
Route::post('/cart/clear', [CartController::class, 'clear'])->name('cart.clear');
Route::get('/products',[CoreController::class,'products'])->name('products');
Route::view('/products_new','website.pages.products_ajax');

Route::get('/catalog-demand/suggestions',[\App\Http\Controllers\SearchDemandController::class,'suggest'])->middleware('throttle:120,1');
Route::post('/catalog-demand',[\App\Http\Controllers\SearchDemandController::class,'record'])->middleware('throttle:60,1');

Route::get('/products_ajax',[CoreController::class,'productsAjax'])->name('products.ajax');
Route::get('/product/{id}/{slug?}',[CoreController::class,'productDetail'])->name('product.detail');
Route::post('/update_cart_item/{id}',[CartController::class,'updateCartItem'])->name('update-cart-item');
Route::post('/remove_cart_item/{id?}',[CartController::class,'removeCartItem'])->name('remove.cart.item');
Route::post('/get_cart',[CartController::class,'getCart'])->name('get_cart');
Route::get('/favorites',[CoreController::class,'favorites'])->name('favorites');
Route::get('/page/{id}',[CoreController::class,'page'])->name('page');
Route::post('/save_product_favorite',[CoreController::class,'actionProductFavorite'])->name('save.product.favorite');
Route::post('/ajax_stocks',[CoreController::class,'ajaxStocks'])->name('ajax.stocks');
Route::middleware(['auth'])->group(function () {
    Route::group(['prefix' => 'user', 'as' => 'user.'], function () {

        Route::middleware(['is_verified'])->group(function () {
            Route::get('/dashboard',[\App\Http\Controllers\HomeController::class,'index'])->name('dashboard');
            Route::get('/invited_users',[\App\Http\Controllers\HomeController::class,'invitedUsers'])->name('invited.users');
            Route::get('/transactions',[\App\Http\Controllers\User\UserTransactionController::class,'index'])->name('transactions');

            Route::get('checkout/', [CartController::class,'checkout'])->name('checkout');
            Route::get('checkout/invoice', [CartController::class,'checkoutInvoice'])->name('checkout.invoice');
            Route::post('confirm_order',[UserOrderController::class,'confirmOrder'])->name('confirm.order');

            Route::get('/change-password', [UserProfileController::class, 'changePassword'])->name('change.password');
            Route::post('/update-password', [UserProfileController::class, 'updatePassword'])->name('update.password');
            Route::get('/balance',[UserProfileController::class,'balance'])->name('balance');

            Route::post('/resendVerifyPhone', [UserProfileController::class, 'resendVerifiyPhone'])->name('resend.verify.phone');
            Route::post('/verifiyPhone', [UserProfileController::class, 'verifiyPhone'])->name('verify.phone');

            Route::group(['prefix' => 'orders','as' => 'orders.'], function (){
                Route::get('/show/{id}',[UserOrderController::class,'orderShow'])->name('show');
                Route::get('/pay/{id}',[UserOrderController::class,'pay'])->name('pay');
                Route::get('/order_invoice/{id}/{type?}',[UserOrderController::class,'orderInvoice'])->name('invoice');
                Route::post('/delete_order', [UserOrderController::class, 'deleteOrder'])->name('delete.order');
                Route::post('/delivery_detail',[AdminOrderController::class,'renderDeliveryDetailHtml'])->name('delivery.detail');
            });
        });

        #Route::post('/update-profile', [UserProfileController::class, 'updateProfile'])->name('update.profile');

        Route::get('/profile', [UserProfileController::class, 'profile'])->name('profile');
        Route::post('/update_profile',[UserProfileController::class,'updateProfile'])->name('update.profile');


    });
//
    Route::group(['prefix' => 'admin','as' => 'admin.','middleware' => 'is_admin'], function (){
        Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');
        Route::get('/my_ratings', [AdminDashboardController::class, 'myRatings'])->name('my.ratings');
        Route::get('/functions', [\App\Http\Controllers\Admin\AdminFunctionController::class, 'index'])->name('functions.index');
        Route::post('/functions/toggle', [\App\Http\Controllers\Admin\AdminFunctionController::class, 'toggle'])->name('functions.toggle');
        Route::get('/board', [\App\Http\Controllers\Admin\AdminFunctionController::class, 'board'])->name('board.index');
        Route::get('/board/status', [\App\Http\Controllers\Admin\AdminFunctionController::class, 'status'])->name('board.status');
        Route::post('/board/pin', [\App\Http\Controllers\Admin\AdminFunctionController::class, 'pin'])->name('board.pin');
        Route::post('/users/{user}/deactivate', [
            AdminDashboardController::class,
            'deactivate'
        ])->name('user.deactivate');
        Route::post('/movement_action', [AdminDashboardController::class, 'movementAction'])->name('movement.action');

        Route::group(['prefix' => 'push_notifications','as' => 'push_notifications.'], function (){
            Route::get('/', [AdminPushNotificationController::class, 'index'])->name('index');
            Route::post('/send', [AdminPushNotificationController::class, 'send'])->name('send');
        });

        Route::group(['prefix' => 'sms_histories','as' => 'sms_histories.'], function (){
            Route::get('/',[AdminMessageController::class,'smsHistories'])->name('index');
            Route::post('/ajax',[AdminMessageController::class,'getSmsHistoriesAjax'])->name('ajax');
        });

        Route::group(['prefix' => 'inventory','as' => 'inventory.'], function (){
            Route::get('/',[AdminInventoryController::class,'index'])->name('index');
            Route::post('/search',[AdminInventoryController::class,'searchProduct'])->name('search');
            Route::post('/update-quantity', [AdminInventoryController::class, 'updateQuantity'])->name('updateQuantity');

			Route::post('/save-document-number', [AdminInventoryController::class, 'saveDocumentNumber'])->name('session.save');
        });

        // Route::group(['prefix' => 'requested-products','as' => 'requested-products.'], function (){
        //     Route::get(
        //         '/',
        //         [AdminRequestedProductController::class, 'index']
        //     )->name('index');

        //     Route::post(
        //         '/requested-products',
        //         [AdminRequestedProductController::class, 'store']
        //     )->name('store');

        //     Route::delete(
        //         '/requested-products/{id}',
        //         [AdminRequestedProductController::class, 'destroy']
        //     )->name('destroy');
        // });

        Route::group([
            'prefix' => 'requested-products',
            'as' => 'requested-products.'
        ], function () {
        
            Route::get(
                '/',
                [AdminRequestedProductController::class, 'index']
            )->name('index');
        
            Route::get(
                '/search',
                [AdminRequestedProductController::class, 'searchProducts']
            )->name('search');
        
            Route::post(
                '/store',
                [AdminRequestedProductController::class, 'store']
            )->name('store');
        
            Route::delete(
                '/{id}',
                [AdminRequestedProductController::class, 'destroy']
            )->name('destroy');

            Route::get(
                '/details',
                [AdminRequestedProductController::class, 'details']
            )->name('details');

            Route::put(
                '/{id}',
                [AdminRequestedProductController::class, 'update']
            )->name('update');

            Route::get(
                '/all-top',
                [AdminRequestedProductController::class, 'allTop']
            )->name('all-top');

            Route::get(
                '/all-top-employees',
                [AdminRequestedProductController::class, 'allTopEmployees']
            )->name('all-top-employees');
            Route::get('/catalog-products', [AdminRequestedProductController::class, 'catalog'])->name('catalog-products');
            Route::post('/catalog-review', [AdminRequestedProductController::class, 'reviewCatalog'])->name('catalog-review');
            Route::get('/branch-history', [AdminRequestedProductController::class, 'branchHistory'])->name('branch-history');
        
        });

        Route::group(['prefix' => 'tickets','as' => 'tickets.'], function (){
            Route::get('/', [AdminTicketController::class, 'index'])->name('index');
            Route::post('/ajax',[AdminTicketController::class,'getProductsForAjax'])->name('ajax');
            Route::get('/create', [AdminTicketController::class, 'create'])->name('create');
            Route::get('/create_admin', [AdminTicketController::class, 'createAdmin'])->name('create.admin');
            Route::post('/store',[AdminTicketController::class,'store'])->name('store');
            Route::get('/show/{id}', [AdminTicketController::class, 'show'])->name('show');
            Route::post('/message_store/{id}',[AdminTicketController::class,'messageStore'])->name('message.store');
            Route::put('/update/{ticket}',[AdminTicketController::class,'update'])->name('update');

            Route::post('tickets/{ticket}/users', [AdminTicketController::class, 'userStore'])->name('users.store');
            Route::delete('tickets/{ticket}/users/{user}', [AdminTicketController::class, 'userDestroy'])->name('users.destroy');
        });

        Route::group(['prefix' => 'files','as' => 'files.'], function (){
            Route::get('/', [AdminFileController::class, 'index'])->name('index');
            Route::post('/ajax',[AdminFileController::class,'getProductsForAjax'])->name('ajax');
            Route::get('/create', [AdminTicketController::class, 'create'])->name('create');
            Route::get('/create_admin', [AdminTicketController::class, 'createAdmin'])->name('create.admin');
            Route::post('/store',[AdminTicketController::class,'store'])->name('store');
            Route::get('/show/{id}', [AdminTicketController::class, 'show'])->name('show');
            Route::post('/message_store/{id}',[AdminTicketController::class,'messageStore'])->name('message.store');
            Route::put('/update/{ticket}',[AdminTicketController::class,'update'])->name('update');

            Route::post('tickets/{ticket}/users', [AdminTicketController::class, 'userStore'])->name('users.store');
            Route::delete('tickets/{ticket}/users/{user}', [AdminTicketController::class, 'userDestroy'])->name('users.destroy');
        });

      // Add inside existing admin group in routes/web.php (after dashboard route):
Route::prefix('documents')->name('documents.')->group(function () {
    Route::get('/', [\App\Http\Controllers\Admin\AdminDocumentController::class, 'index'])->name('index');
    Route::get('/create', [\App\Http\Controllers\Admin\AdminDocumentController::class, 'create'])->name('create');
    Route::get('/categories/create', [\App\Http\Controllers\Admin\AdminDocumentController::class, 'createCategory'])->name('categories.create');
    Route::post('/', [\App\Http\Controllers\Admin\AdminDocumentController::class, 'store'])->name('store');
    Route::post('/categories', [\App\Http\Controllers\Admin\AdminDocumentController::class, 'storeCategory'])->name('categories.store');
    Route::patch('/categories/{category}', [\App\Http\Controllers\Admin\AdminDocumentController::class, 'updateCategory'])->name('categories.update');
    Route::delete('/categories/{category}', [\App\Http\Controllers\Admin\AdminDocumentController::class, 'destroyCategory'])->name('categories.destroy');
    Route::post('/categories/completion', [\App\Http\Controllers\Admin\AdminDocumentController::class, 'updateCategoryCompletion'])->name('categories.completion');
    Route::post('/folders/sort', [\App\Http\Controllers\Admin\AdminDocumentController::class, 'sortFolders'])->name('folders.sort');
    Route::get('/{document}/edit' , [\App\Http\Controllers\Admin\AdminDocumentController::class, 'edit'])->name('edit');
    Route::put('/{document}', [\App\Http\Controllers\Admin\AdminDocumentController::class, 'update'])->name('update');
    Route::get('/{document}/preview', [\App\Http\Controllers\Admin\AdminDocumentController::class, 'preview'])->name('preview');
    Route::get('/{document}/download', [\App\Http\Controllers\Admin\AdminDocumentController::class, 'download'])->name('download');
    Route::delete('/{document}', [\App\Http\Controllers\Admin\AdminDocumentController::class, 'destroy'])->name('destroy');

    Route::prefix('companies')->name('companies.')->group(function () {
        Route::get('/', [\App\Http\Controllers\Admin\AdminDmsCompanyController::class, 'index'])->name('index');
        Route::get('/create', [\App\Http\Controllers\Admin\AdminDmsCompanyController::class, 'create'])->name('create');
        Route::post('/', [\App\Http\Controllers\Admin\AdminDmsCompanyController::class, 'store'])->name('store');
        Route::post('/sort', [\App\Http\Controllers\Admin\AdminDmsCompanyController::class, 'sort'])->name('sort');
        Route::get('/{company}', [\App\Http\Controllers\Admin\AdminDmsCompanyController::class, 'show'])->name('show');
        Route::get('/{company}/edit', [\App\Http\Controllers\Admin\AdminDmsCompanyController::class, 'edit'])->name('edit');
        Route::put('/{company}', [\App\Http\Controllers\Admin\AdminDmsCompanyController::class, 'update'])->name('update');
        Route::delete('/{company}', [\App\Http\Controllers\Admin\AdminDmsCompanyController::class, 'destroy'])->name('destroy');
        Route::post('/{company}/documents', [\App\Http\Controllers\Admin\AdminDmsCompanyController::class, 'upload'])->name('upload');
        Route::get('/{company}/documents/{document}/edit', [\App\Http\Controllers\Admin\AdminDmsCompanyController::class, 'editDocument'])->name('documents.edit');
        Route::put('/{company}/documents/{document}', [\App\Http\Controllers\Admin\AdminDmsCompanyController::class, 'updateDocument'])->name('documents.update');
        Route::get('/{company}/documents/{document}/preview', [\App\Http\Controllers\Admin\AdminDmsCompanyController::class, 'preview'])->name('documents.preview');
        Route::get('/{company}/documents/{document}/download', [\App\Http\Controllers\Admin\AdminDmsCompanyController::class, 'download'])->name('documents.download');
        Route::delete('/{company}/documents/{document}', [\App\Http\Controllers\Admin\AdminDmsCompanyController::class, 'destroyDocument'])->name('documents.destroy');
    });

    
    
});






        Route::group(['prefix' => 'products','as' => 'products.'], function (){
            Route::post('/sales-stores', [AdminProductController::class, 'saveSalesStores'])->name('sales-stores.save');
            Route::post('/warehouse-refresh', \App\Http\Controllers\Admin\WarehouseRefreshController::class)->name('warehouse.refresh');
            Route::get('/',[AdminProductController::class,'index'])->name('index');
            Route::get('/my_product_stocks',[AdminProductController::class,'myProductStocks'])->name('my.product.stocks');
            Route::get('/product_stock_inventories',[AdminProductController::class,'productStockInventories'])->name('product.stock.inventories');
            Route::post('/delete_file',[AdminProductController::class,'deleteFile'])->name('delete.file');
            Route::get('/edit_files/{id}',[AdminProductController::class,'editFiles'])->name('edit.files');
            Route::post('/update_files/{id}',[AdminProductController::class,'updateFiles'])->name('update.files');
            Route::post(
                '/inventory/autofill',
                [AdminProductController::class, 'inventoryAutofill']
            )->name('inventory.autofill');

            Route::get('/stocks/{stockId}/inventory-details', [AdminProductController::class, 'stockDetails'])->name('stock.details');
            Route::post(
                '/inventory/return-all-incorrect',
                [AdminProductController::class, 'returnAllIncorrectToInventory']
            )->name('inventory.return.all.incorrect');
            Route::match(['GET', 'POST'],
                '/stocks/{stockId}/inventory-excess-export',
                [AdminProductController::class, 'inventoryExcessExport']
            )->name('inventory.excess.export');

            Route::match(['GET', 'POST'],
                '/stocks/{stockId}/inventory-shortage-export',
                [AdminProductController::class, 'inventoryShortageExport']
            )->name('inventory.shortage.export');

            Route::post(
                '/inventory/return',
                [AdminProductController::class, 'returnToInventory']
            )->name('inventory.return');

            Route::post(
                '/inventory/logs',
                [AdminProductController::class, 'inventoryLogs']
            )->name('inventory.logs');

            Route::post('/ajax',[AdminProductController::class,'getProductsForAjax'])->name('ajax');
            Route::post('/my_products_ajax',[AdminProductController::class,'getMyProductsForAjax'])->name('my.products.ajax');
            Route::get('/edit/{id}',[AdminProductController::class,'edit'])->name('edit');

            Route::post('/delete',[AdminProductController::class,'deleteProperty'])->name('delete');
            Route::post('/update/{id}',[AdminProductController::class,'update'])->name('update');
            Route::post('/upload_user_product_img/{id}',[AdminProductController::class,'uploadUserProductImg'])->name('upload.user.product.img');
            Route::post('/show_comments',[AdminProductController::class,'showComments'])->name('show.comments');
            Route::post('/change_hot_offer_status',[AdminProductController::class,'changeHotOfferStatus'])->name('change.hot_offer.status');
            Route::post('/delete_image',[AdminProductController::class,'deleteImage'])->name('delete.image');
            Route::post('/hot_offer_render',[AdminProductController::class,'hotOfferRender'])->name('hot.offer.render');
            Route::post('/img_verify',[AdminProductController::class,'imgVerify'])->name('img.verify');
            Route::post('/detail_show',[AdminProductController::class,'productDetailShow'])->name('detail');
            Route::post('/update_quantity',[AdminProductController::class,'productUpdateQuantity'])->name('update.quantity');
			Route::post('/update_min_quantity',[AdminProductController::class,'updateMinQuantity'])->name('update.min.quantity');
			Route::post('/update_inventory_quantity',[AdminProductController::class,'updateInventoryQuantity'])->name('update.inventory.quantity');
			Route::post('/update_inventory_quantity_with_log',[AdminProductController::class,'updateInventoryQuantityWithLog'])->name('update.inventory.quantity.with.log');
			Route::post('/update_level',[AdminProductController::class,'updateLevel'])->name('update.level.quantity');
			Route::post('/create_wholesale_order',[AdminProductController::class,'createWholesaleOrder'])->name('create.wholesale.order');
			Route::get('/product_export_excel', [AdminProductController::class, 'productExportExcel'])->name('export.excel');
        });

        Route::get('change_password',[AdminDashboardController::class,'changePassword'])->name('change.password');
        Route::post('update_password',[AdminDashboardController::class,'updatePassword'])->name('update.password');

        Route::group(['prefix' => 'orders','as' => 'orders.'], function (){
            Route::get('/edit/{id}/{type?}',[AdminOrderController::class,'edit'])->name('edit');
            Route::get('/edit_test/{id}/{type?}',[AdminOrderController::class,'editTest'])->name('edit.test');
			Route::get('/export_order_detail_excel/{orderId}', [AdminOrderController::class, 'orderDetailExportExcel'])->name('export.order.detail.excel');
            Route::get('/duplicate/{id}/{type}',[AdminOrderController::class,'duplicateOrder'])->name('duplicate.order');
            Route::get('/{order_type?}/{type?}',[AdminOrderController::class,'index'])->name('index');
            Route::post('/ajax/{order_type?}/{type?}',[AdminOrderController::class,'getOrdersForAjax'])->name('ajax');
            Route::get('/create',[AdminOrderController::class,'create'])->name('create');
            Route::get('/show/{id}',[AdminOrderController::class,'show'])->name('show');
            Route::post('/detail',[AdminOrderController::class,'detailShow'])->name('detail');



            Route::post('{id}/update',[AdminOrderController::class,'update'])->name('update');
            Route::post('/store',[AdminOrderController::class,'store'])->name('store');
            Route::post('/delete_order',[AdminOrderController::class,'deleteOrder'])->name('delete.order');
            Route::post('/confirm_delivery',[AdminOrderController::class,'confirmDelivery'])->name('confirm.delivery');
            Route::post('/change_status',[AdminOrderController::class,'changeOrderStatus'])->name('change.status');
            Route::post('/delivery_detail',[AdminOrderController::class,'renderDeliveryDetailHtml'])->name('delivery.detail');
            Route::get('/delivery_sticker/{tracking}',[AdminOrderController::class,'renderDelivoSticker'])->name('delivery.sticker');
            Route::post('/edit_order_detail',[AdminOrderController::class,'editOrderDetail'])->name('edit.order.detail');
            Route::post('/save_detail_data',[AdminOrderController::class,'saveDetailData'])->name('save.detail.data');
            Route::post('/update_order_detail_qty',[AdminOrderController::class,'updateOrderDetailQuantity'])->name('update.order.detail.qty');
            Route::get(
                '/order-details/{id}/quantity-attempts',
                [AdminOrderController::class, 'quantityAttempts']
            )->name('order-details.quantity-attempts');

            Route::post('/search_product',[AdminOrderController::class,'searchProduct'])->name('search.product');
            // 2026-12-12: მიღება — სიაში არმყოფი (ზედმეტად მოსული) ნივთის დაფიქსირება უზუსტობად
            Route::post('/extra_item_lookup',[\App\Http\Controllers\Admin\GmExtraItemController::class,'lookup'])->name('extra.item.lookup');
            Route::post('/extra_item',[\App\Http\Controllers\Admin\GmExtraItemController::class,'store'])->name('extra.item');
            // 2026-12-16: მიღების დასრულება — მიმღები ობიექტის თანამშრომელი შეკვეთას თვითონ გადაიტანს „დასრულებულში“
            Route::post('/gm_finish',[\App\Http\Controllers\Admin\GmDeliveryController::class,'finish'])->name('gm.finish');
            Route::get('/delivery/people/{order}',[\App\Http\Controllers\Admin\GmDeliveryController::class,'people'])->name('delivery.people');
            Route::post('/delivery/write',[\App\Http\Controllers\Admin\GmDeliveryController::class,'write'])->name('delivery.write');
            Route::get('/delivery/details/{order}',[\App\Http\Controllers\Admin\GmDeliveryController::class,'details'])->name('delivery.details');
            Route::post('/delivery/done',[\App\Http\Controllers\Admin\GmDeliveryController::class,'done'])->name('delivery.done');
            Route::get('/delivery/mine/list',[\App\Http\Controllers\Admin\GmDeliveryController::class,'mine'])->name('delivery.mine');
            Route::post('/delivery/depart',[\App\Http\Controllers\Admin\GmDeliveryController::class,'depart'])->name('delivery.depart');
            Route::get('/delivery/left/{order}',[\App\Http\Controllers\Admin\GmDeliveryController::class,'left'])->name('delivery.left');
            Route::get('/delivery/history/{order}',[\App\Http\Controllers\Admin\GmDeliveryController::class,'history'])->name('delivery.history');
            Route::post('/edit_order_detail_render',[AdminOrderController::class,'editOrderProductRender'])->name('edit.order.product.render');
            Route::post('/save_order_product',[AdminOrderController::class,'saveOrderProduct'])->name('save.order.product');
            Route::post('/delete_order_product',[AdminOrderController::class,'deleteOrderProduct'])->name('delete.order.product');
            Route::post('/order_completed',[AdminOrderController::class,'orderCompleted'])->name('order.completed');
            Route::post('/order_cancel',[AdminOrderController::class,'orderCancel'])->name('order.cancel');
			Route::post('/update_quantity',[AdminOrderController::class,'updateQuantity'])->name('order.update.quantity');


            Route::post(
                '/discrepancies',
                [OrderDiscrepancyController::class, 'store']
            )->name('discrepancies.store');


        });
        Route::group(['prefix' => 'discrepancies','as' => 'discrepancies.'], function () {
            Route::get(
                '/',
                [OrderDiscrepancyController::class, 'index']
            )->name('index');
            // 2026-12-13: შეკვეთად — ნახვა → ექსელი → დასრულება
            Route::get('/order/{order}', [OrderDiscrepancyController::class, 'order'])->whereNumber('order')->name('order');
            Route::post('/order/{order}/excel', [OrderDiscrepancyController::class, 'orderExcel'])->whereNumber('order')->name('order.excel');
            Route::post('/order/{order}/finish', [OrderDiscrepancyController::class, 'orderFinish'])->whereNumber('order')->name('order.finish');
            Route::patch('/bulk-resolve', [OrderDiscrepancyController::class, 'bulkResolve'])
                ->name('bulk-resolve');
            Route::get(
                '/{discrepancy}',
                [OrderDiscrepancyController::class, 'show']
            )->name('show');

            Route::patch(
                '/{discrepancy}/status',
                [OrderDiscrepancyController::class, 'updateStatus']
            )->name('status');

            Route::patch(
                '/{discrepancy}/quantity',
                [OrderDiscrepancyController::class, 'updateQuantity']
            )->name('quantity');

            Route::post('/{discrepancy}/comments', [OrderDiscrepancyController::class, 'storeComment'])
                ->name('comments.store');
        });
        Route::group(['prefix' => 'blogs','as' => 'blogs.'], function (){
            Route::get('/',[AdminBlogController::class,'index'])->name('index');
            Route::post('/ajax',[AdminBlogController::class,'getBlogsForAjax'])->name('ajax');
            Route::get('/create',[AdminBlogController::class,'create'])->name('create');
            Route::get('/edit/{id}',[AdminBlogController::class,'edit'])->name('edit');
            Route::post('{id}/update',[AdminBlogController::class,'update'])->name('update');
            Route::post('/store',[AdminBlogController::class,'store'])->name('store');
            Route::post('/delete_blog',[AdminBlogController::class,'deleteBlog'])->name('delete');
        });

        Route::group(['prefix' => 'transactions','as' => 'transactions.'], function (){
            Route::get('/',[AdminTransactionController::class,'index'])->name('index');
            Route::post('/ajax',[AdminTransactionController::class,'ajax'])->name('ajax');
            Route::post('/refund',[AdminTransactionController::class,'refund'])->name('refund');
            Route::post('/refund/send-otp', [AdminTransactionController::class, 'sendRefundOtp'])->name('refund.sendOtp');
        });

        Route::group(['prefix' => 'sync','as' => 'sync.'], function (){
            Route::get('/',[AdminSyncController::class,'index'])->name('index');
            Route::post('/products',[AdminSyncController::class,'getProducts'])->name('products');
            Route::post('/product_stocks',[AdminSyncController::class,'getProductStocks'])->name('product.stocks');
            Route::post('/categories',[AdminSyncController::class,'getCategories'])->name('categories');
            Route::post('/items',[AdminSyncController::class,'getItems'])->name('items');
            Route::get('/stock_products/{stockId}',[AdminSyncController::class,'getStockProducts'])->name('stock.products');
        });

        Route::group(['prefix' => 'settings','as' => 'settings.'], function (){
            Route::group(['prefix' => 'pages','as' => 'pages.'], function (){
                Route::get('/',[AdminPageController::class,'index'])->name('index');
                Route::post('/ajax',[AdminPageController::class,'getPartnerCompaniesAjax'])->name('ajax');
                Route::get('/create',[AdminPageController::class,'create'])->name('create');
                Route::post('/store',[AdminPageController::class,'store'])->name('store');
                Route::get('/edit/{id}',[AdminPageController::class,'edit'])->name('edit');
                Route::post('/update/{id}',[AdminPageController::class,'update'])->name('update');
                Route::post('/delete',[AdminPageController::class,'delete'])->name('delete');
            });

            Route::group(['prefix' => 'stocks','as' => 'stocks.'], function (){
                Route::get('/',[AdminStockController::class,'index'])->name('index');
                Route::post('/ajax',[AdminStockController::class,'getStocksForAjax'])->name('ajax');
                Route::get('/create',[AdminServiceController::class,'create'])->name('create');
                Route::post('/store',[AdminServiceController::class,'store'])->name('store');
                Route::get('/edit/{id}',[AdminStockController::class,'edit'])->name('edit');
                Route::post('/update/{id}',[AdminStockController::class,'update'])->name('update');
                Route::post('/delete',[AdminServiceController::class,'delete'])->name('delete');
                Route::post('/sort', [AdminStockController::class, 'sort'])
                    ->name('sort');
            });

          Route::group(['prefix' => 'ticket_subjects','as' => 'ticket_subjects.'], function (){
                Route::get('/',[AdminTicketSubjectController::class,'index'])->name('index');
                Route::post('/ajax',[AdminTicketSubjectController::class,'getTicketSubjectsForAjax'])->name('ajax');
                Route::get('/create',[AdminServiceController::class,'create'])->name('create');
                Route::post('/store',[AdminServiceController::class,'store'])->name('store');
                Route::get('/edit/{id}',[AdminTicketSubjectController::class,'edit'])->name('edit');
                Route::post('/update/{id}',[AdminTicketSubjectController::class,'update'])->name('update');
                Route::post('/delete',[AdminServiceController::class,'delete'])->name('delete');
            });

            Route::group(['prefix' => 'categories','as' => 'categories.'], function (){
                Route::get('/',[AdminCategoryController::class,'index'])->name('index');
                Route::post('/ajax',[AdminCategoryController::class,'getCategoriesForAjax'])->name('ajax');
                Route::get('/create',[AdminCategoryController::class,'create'])->name('create');
                Route::post('/store',[AdminCategoryController::class,'store'])->name('store');
                Route::get('/edit/{id}',[AdminCategoryController::class,'edit'])->name('edit');
                Route::post('/delete',[AdminCategoryController::class,'deleteCategory'])->name('delete');
                Route::post('/update/{id}',[AdminCategoryController::class,'update'])->name('update');
                Route::post('/sub_categories',[AdminCategoryController::class,'subCategoriesAjax'])->name('sub.ajax');
                Route::post('/sub_category_save',[AdminCategoryController::class,'subCategorySave'])->name('sub_category.save');
                Route::post('/sub_category_edit',[AdminCategoryController::class,'editSubCategory'])->name('edit.sub.category');
                Route::post('/category_sale_render',[AdminCategoryController::class,'categorySaleRender'])->name('category.sale.render');
                Route::post('/category_sale_status_save',[AdminCategoryController::class,'categorySaleStatusSave'])->name('sale.status.save');
                Route::post('/show_main_category',[AdminCategoryController::class,'showMainCategory'])->name('show.main');
            });

            Route::group(['prefix' => 'languages', 'as' => 'languages.'], function () {
                Route::get('/', [AdminLanguageController::class, 'index'])->name('index');
                Route::get('/{code}/show', [AdminLanguageController::class, 'show'])->name('show');
                Route::post('/show/ajax', [AdminLanguageController::class, 'languageJsonAjax'])->name('show.ajax');
                Route::post('/create_language_json', [AdminLanguageController::class, 'createLanguageJson'])->name('create.language.json');
                Route::post('/edit_language_json', [AdminLanguageController::class, 'editLanguageJson'])->name('edit.language.json');
                Route::post('/store_language_json/{id}', [AdminLanguageController::class, 'storeLanguageJson'])->name('store.language.json');
                Route::post('/update_language_json/{id}', [AdminLanguageController::class, 'updateLanguageJson'])->name('update.language.json');
                Route::post('/delete_language_json', [AdminLanguageController::class, 'deleteLanguageJson'])->name('delete.language.json');

                Route::get('/json_lang_import', [AdminLanguageController::class, 'jsonLangImport'])->name('json.lang.import');
            });

            Route::group(['prefix' => 'contact','as' => 'contact.'], function (){
                Route::get('/',[AdminContactController::class,'index'])->name('index');
                Route::post('/update',[AdminContactController::class,'update'])->name('update');
            });

            Route::group(['prefix' => 'about','as' => 'about.'], function (){
                Route::get('/',[AdminAboutController::class,'index'])->name('index');
                Route::post('/update',[AdminAboutController::class,'update'])->name('update');
            });
        });

        Route::group(['prefix' => 'reports','as' => 'reports.'], function (){
            Route::get('/orders',[AdminReportController::class,'index'])->name('orders');
        });

        Route::group(['prefix' => 'employee_ratings','as' => 'employee_ratings.'], function (){
            Route::get('/{type?}', [AdminUserController::class, 'employeeRatings'])->name('index');
            Route::post('/employee_ratings_ajax', [AdminUserController::class, 'getEmployeeRatingsForAjax'])->name('ajax');
            Route::post('/employee_ratings_ajax1', [AdminUserController::class, 'getEmployeeRatingsLessThanForAjax'])->name('less_ajax');
            Route::get('/bank_excel_export', [AdminUserController::class, 'usersBonusBankExportExcel'])->name('export.bank.excel');
            Route::get('/rs_excel_export', [AdminUserController::class, 'usersBonusRSExportExcel'])->name('export.rs.excel');
        });

        Route::group(['prefix' => 'users_bonus','as' => 'users.bonus.'], function (){
            Route::get('/', [AdminUserController::class, 'usersBonus'])->name('index');
            Route::post('/users_bonus_ajax', [AdminUserController::class, 'getUsersBalanceForAjax'])->name('ajax');
            Route::get('/bank_excel_export', [AdminUserController::class, 'usersBonusBankExportExcel'])->name('export.bank.excel');
            Route::get('/rs_excel_export', [AdminUserController::class, 'usersBonusRSExportExcel'])->name('export.rs.excel');
        });

        Route::group(['prefix' => 'users','as' => 'users.'], function () {
            Route::get('/', [AdminUserController::class, 'index'])->name('index');

            Route::get('/verify', [AdminUserController::class, 'verifyPage'])
                ->name('verify');

            Route::post('/verify', [AdminUserController::class, 'verifyCode'])
                ->name('verify.code');

            Route::get('/create', [AdminUserController::class, 'create'])->name('create');
            Route::post('/store', [AdminUserController::class, 'store'])->name('store');
            Route::get('/{id}/edit', [AdminUserController::class, 'edit'])->name('edit');
            Route::patch('/{id}/update', [AdminUserController::class, 'update'])->name('update');
            Route::post('/users_ajax', [AdminUserController::class, 'getUsersForAjax'])->name('ajax');
            Route::post('/delete_user', [UserController::class, 'deleteUser']);
            Route::post('/disable_user', [AdminUserController::class, 'disableUser'])->name('disabe.user');
            Route::post('/render_relation_data', [AdminUserController::class, 'renderRelationData'])->name('render.relation.data');
            Route::get('/show_ratings/{id}',[AdminUserController::class,'showEmployeeRating'])->name('show.employee.ratings');
            Route::put('/poll_confirm/{id}',[AdminUserController::class,'pollConfirm'])->name('poll.confirm');
            Route::post('/poll_comment/{id}',[AdminUserController::class,'pollComment'])->name('poll.comment');
            Route::get('/impersonate/{id}', function ($id) {
                $user = User::findOrFail($id);
                Auth::user()->impersonate($user);
                return redirect(url('/dashboard'));
            });
            Route::get('/impersonate_leave', function () {
                Auth::user()->leaveImpersonation();
                return redirect(url('/dashboard'));
            });
            Route::get('/test', function () {
                $user = User::role(6)->get();
                return $user;
            });
        });
    });
});

Route::get('/home', [App\Http\Controllers\HomeController::class, 'index'])->name('home');

// Giftoy Career module
require __DIR__.'/career.php';
require __DIR__.'/cash.php';
require __DIR__.'/invoices.php';
require __DIR__.'/hr.php';
require __DIR__.'/chat.php';
require __DIR__.'/gt.php';

// მომხმარებლის შეზღუდვა / გაფრთხილება (cg301)
require __DIR__.'/gm_restrict.php';

// ღილაკების სტატისტიკა (2026-12-19)
require __DIR__ . '/gm_uistats.php';
// 2026-12-25 (Claude): აგროვების სტატისტიკა
require __DIR__ . '/gm_pickstats.php';
