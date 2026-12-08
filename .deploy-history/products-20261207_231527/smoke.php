<?php
// პროდუქციების სიის შემოწმება ატვირთვის შემდეგ: მხოლოდ კითხულობს (ორი პროდუქტი, საწყობიანი მომხმარებლის სახელით).
require '/var/www/vendor/autoload.php';
$app = require '/var/www/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
$u = App\Models\User::query()->where('is_admin', 1)->whereNotNull('stock_id')->orderBy('id')->first();
if (!$u) {
    echo "no user with stock\n";
    $u = App\Models\User::query()->where('is_admin', 1)->orderBy('id')->first();
}
auth()->setUser($u);
$req = Illuminate\Http\Request::create('/admin/products/ajax', 'POST', ['draw' => 1, 'start' => 0, 'length' => 2, 'search' => ['value' => '', 'regex' => 'false']]);
app()->instance('request', $req);
$res = app(App\Http\Controllers\Admin\AdminProductController::class)->getProductsForAjax($req);
$j = json_decode($res->getContent(), true);
$rows = $j['data'] ?? [];
echo 'user=', $u ? $u->id : '-', ' stock=', optional($u->stock)->infinati_stock_id ?? '-', ' rows=', count($rows), ' total=', $j['recordsTotal'] ?? '?', "\n";
echo 'my_count=', json_encode(array_column($rows, 'my_count')), ' product_counts=', json_encode(array_column($rows, 'product_counts')), "\n";
if (isset($j['error'])) {
    echo 'error: ', $j['error'], "\n";
}
echo ($rows && array_key_exists('my_count', $rows[0]) && !isset($j['error'])) ? "PRODUCTS_SMOKE_OK\n" : "PRODUCTS_SMOKE_FAIL\n";
