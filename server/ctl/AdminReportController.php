<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\Property;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminReportController extends Controller
{
    public function index()
    {
        // მძიმე ჯამები 10 წუთით ინახება — გვერდი 8 წამის ნაცვლად მაშინვე იხსნება (რიცხვები მაქს. 10 წუთით ძველია)
        $data = \Illuminate\Support\Facades\Cache::remember('admin.reports.orders.v1', 600, function () {
        $orders = Order::count();
            $activeProperties = Order::where('payment_status',2)->count();
            $paidOrderDetailsTotalPrice = DB::table('order_details')
            ->join('orders', 'orders.id', '=', 'order_details.order_id')
            ->where('orders.payment_status', 2)
            ->sum('order_details.total_price');
            $totalShippingCharges = Order::where('payment_status', 2)->sum('shipping_charge');
            $paidOrdersTotalPrice = $paidOrderDetailsTotalPrice + $totalShippingCharges;
            $expiredProperties = Order::where('payment_status',1)->count();
            $users = User::count();
    return compact('orders','users','activeProperties','expiredProperties','paidOrdersTotalPrice');
        });
        return view('admin.pages.reports.orders', $data);
    }
}
