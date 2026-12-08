<?php
// გაცემის კოდის შემოწმება ატვირთვის შემდეგ: მხოლოდ კითხულობს.
require '/var/www/vendor/autoload.php';
$app = require '/var/www/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
$has = Illuminate\Support\Facades\Schema::hasTable('order_pickups');
$cols = $has ? Illuminate\Support\Facades\Schema::getColumnListing('order_pickups') : [];
$m = new ReflectionMethod(App\Http\Controllers\Admin\AdminOrderController::class, 'saveOrderStatus');
echo 'table=', $has ? 'yes' : 'no', ' cols=', implode(',', $cols), ' method=', $m->getName(), "\n";
echo ($has && in_array('code_hash', $cols, true) && in_array('issued_stock_id', $cols, true)) ? "PICKUP_SMOKE_OK\n" : "PICKUP_SMOKE_FAIL\n";
