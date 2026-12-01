<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderDetail;
use Illuminate\Http\RedirectResponse;
use App\Services\TbcPayService;
use Illuminate\Http\Request;
use Illuminate\View\View;
use PDF;

class UserOrderController extends Controller
{
    public function orderShow($id): View
    {
        $order = Order::with(['order_details' => function ($query) {
            return $query->where('status','active'); // Get only future bookings
        }])->findOrFail($id);
        return view('user.order_detail',compact('order'));
    }

    public function orderInvoice($id,$type = 1){
        $order = Order::findOrFail($id);
        $pdf = PDF::loadView('general.order_invoice', compact('order','type'),[],['title' => $order->order_number]);
    	return $pdf->stream('invoice.pdf');
    }

    public function confirmOrder(Request $request,\App\Services\BogPayService $bogPayService,TbcPayService $tbcPayService)
    {
//        return $request->all();
        $shipping_address= [
            'firstname' => $request->name,
            'lastname'  => $request->surname,
            'mobile'    => $request->tel,
            'city'      => $request->city,
            'address'   => $request->address,
            'additional_information' => $request->additional_information
        ];
        $user_id = auth()->user()->id??null;
        if($user_id != null){
            $carts_data = Cart::where('user_id', $user_id)->get();
        }else{
            $carts_data = Cart::where('session_id', session('session_id'))->get();
        }
        $totalPrice = 0;
        foreach($carts_data as $cart){
            $totalPrice += $cart->product->sale_price * $cart->quantity;
        }
        // $carts_data = Cart::where('session_id', session('session_id'))->get();
        $charge = 0;
        if($request->shipping_method == 'courier' && $totalPrice < 50){
            $charge = 10;
        }
        // return $charge;
        if($request->card_payment_method == 'paid_cod'){
            $charge = 10;
        }
        // return $request->shipping_method;
        $orderNumber = getTrx();
        $orderExist = Order::where('order_number',$orderNumber)->exists();
        if($orderExist){
            $orderNumber = getTrx();
        }
        // return $request->card_payment_method;
        $payment_status = ($request->card_payment_method == 'paid_cod') ? 3 : 1;
        $order = new Order;
        $order->order_number        = $orderNumber;
        $order->user_id             = auth()->user()->id;
        $order->stock_id            = $request->stock_id;
        $order->shipping_address    = json_encode($shipping_address);
        $order->order_type          = ($request->shipping_method == 'courier') ? 1 : 2;
        $order->payment_status      = $payment_status??0;
        $order->payment_method =    $request->payment_method;
        $order->shipping_charge = $charge;
        $order->status = 2;
        $order->card_payment_method = $request->card_payment_method;
        $order->save();
        $totalPrice = 0;
        foreach ($carts_data as $cart){
            $od = new OrderDetail();
            $od->order_id       = $order->id;
            $od->product_id     = $cart->product_id;
            $od->quantity       = $cart->quantity;
            $od->base_price     = $cart->product->sale_price;
            $od->total_price =  $cart->product->sale_price * $cart->quantity;
            $od->save();
            $totalPrice+=$cart->product->sale_price * $cart->quantity;
        }
        $totalPrice += $charge;
        // return $totalPrice;
        $order->order_logs()->create([
            'status' => 2,
            'user_id' => currentUser()->id
        ]);
        $totalPrice = number_format($totalPrice,2);
        if($request->payment_method == 2){
            $order = Order::findOrFail($order->id);

            if($request->card_payment_method == 'paid_cod'){
                return redirect()->to(route('user.dashboard'));
            }
            if($request->card_payment_method == 'tbc_pay'){
                return $tbcPayService->for($order)->setPaymentMethods([4,5,7])->setAmount($totalPrice)->order();
            }
            return $bogPayService->for($order)->purchaseUnits($totalPrice,[
                ['quantity' => 1,'unit_price' => 1,'product_id' => '1']
            ])->paymentMethod(['card'])->order();
        }



        return redirect()->to(route('user.dashboard'));
    }

    public function pay(\App\Services\BogPayService $bogPayService,TbcPayService $tbcPayService,$id){
        $order = Order::findOrFail($id);
        $totalPrice = $order['order_details']->sum('total_price') + $order->shipping_charge;
        if($order->card_payment_method == 'tbc_pay'){
            return $tbcPayService->for($order)->setPaymentMethods([4,5,7])->setAmount($totalPrice)->order();
        }
        return $bogPayService->for($order)->purchaseUnits($totalPrice,[
            ['quantity' => 1,'unit_price' => 1,'product_id' => '1']
        ])->paymentMethod(['card'])->order();
    }

    public function deleteOrder(Request $request){
        $order = Order::findOrFail($request->id);
        if($order->payment_status == 2){
            return jsonResponse(['status' => 2]);
        }
        $order->delete();
        return jsonResponse(['status' => 1]);
    }
}
