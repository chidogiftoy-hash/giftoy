<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\City;
use App\Models\Stock;
use App\Models\Order;
use App\Models\OrderDetail;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class CartController extends Controller
{
    public function addToCart(Request $request): JsonResponse
    {
        $request->validate([
            'product_id' => 'required',
            'quantity' => 'required'
        ]);
        $product = Product::findorFail($request->product_id);
        if($product->product_stocks()->sum('quantity') == 0){
            return jsonResponse(['status' => 1,'message' => __('product_is_out_of_stock')]);
        }
        if($product->product_stocks()->sum('quantity') < $request->quantity){
            return jsonResponse(['status' => 1,'message' => __('product_is_out_of_stock')]);
        }
        $user_id = auth()->user()->id??null;
        $s_id = session()->get('session_id');
        if ($s_id == null) {
            session()->put('session_id', uniqid());
            $s_id = session()->get('session_id');
        }
        // $cart = Cart::where('session_id',$s_id)->where('product_id',$request->product_id)->first();
        if($user_id != null){
            $cart = Cart::where('user_id', $user_id)->where('product_id', $request->product_id)->first();
        }else{
            $cart = Cart::where('session_id', $s_id)->where('product_id', $request->product_id)->first();
        }
        // dd($cart);
        if($cart){

            $quantity = $cart->quantity + 1;
            if($product->product_stocks()->sum('quantity') < $quantity){
                return jsonResponse(['status' => 1,'message' => __('product_is_out_of_stock')]);
            }
            $cart->update(['quantity' => $quantity]);
            // return jsonResponse(['status' => 1,'message' => 'აღნიშნული პროდუქცია კალათაში უკვე დამატებულია']);
        }else{
            Cart::create([
                'session_id' => $s_id,
                'user_id' => $user_id,
                'product_id' => $request->product_id,
                'quantity' => $request->quantity
            ]);
        }


        $cartCount = Cart::where('session_id',$s_id)->count();

        return response()->json(['status' => 0,'cart_count' => $cartCount,'message' => 'კალათაში წარმატებით დაემატა']);
    }

    public function getCart(): JsonResponse
    {
        $user_id    = auth()->user()->id??null;
        if($user_id){
            $carts = Cart::where('user_id',$user_id)->get();
        }else{
            $carts = Cart::where('session_id',session()->get('session_id'))->get();
        }
        $totalPrice = 0;
        $totalPriceDiscounted = 0;
        foreach($carts as $cart){
            $totalPrice += $cart->product->price * $cart->quantity;
            $totalPriceDiscounted += $cart->product->sale_price * $cart->quantity;
        }
        $totalPriceHtml = number_format($totalPriceDiscounted,2).' ₾';
        if($totalPriceDiscounted < $totalPrice){
            $totalPriceHtml .= '<del class="d-inline-block ms-2 ps-1 text-muted" style="    color: #AAAAAA !important;font-size: 13px;">'.number_format($totalPrice,2).' ₾</del>';
        }

        return jsonResponse(['status' => 0,'cart_count' => $carts->count(),'html' => view('website.general.get_cart',compact('carts'))->render(),'total_price' => $totalPriceHtml,'original_total_price' => $totalPrice,'discounted_price' => $totalPrice - $totalPriceDiscounted]);
    }

    public function clear()
    {
        $user_id    = auth()->user()->id??null;
        if($user_id){
            Cart::where('user_id',$user_id)->delete();
        }else{
            Cart::where('session_id',session()->get('session_id'))->delete();
        }

        return response()->json([
            'status' => true,
            'message' => 'კალათა გასუფთავებულია'
        ]);
    }

    public function cart(): View
    {
        $user_id    = auth()->user()->id??null;
        if($user_id != null){
            $data = Cart::where('user_id', $user_id)
                ->with(['product'])
                ->orderBy('id', 'desc')
                ->get();
        }else{
            $s_id = session()->get('session_id');
            $data = Cart::where('session_id', $s_id)
                ->with(['product'])
                ->orderBy('id', 'desc')
                ->get();
        }

        return view('website.pages.cart', compact('data'));
    }

    public function updateCartItem(Request $request, $id)
    {
        if(session()->has('coupon')){
            return response()->json(['error' => 'You have applied a coupon on your cart. If you want to delete any item form your cart please remove the coupon first.']);
        }

        $cart_item = Cart::findorFail($id);


        if($request->quantity == 0){
            return response()->json(['error' => 'Quantity must be greater than  0']);
        }
        $cart_item->quantity = $request->quantity;
        $cart_item->save();
        $carts = Cart::where('session_id',session('session_id'))->get();
        $totalPrice = 0;
        foreach($carts as $cart){
            $totalPrice += $cart->product->sale_price * $cart->quantity;
        }
        return response()->json(['success' => 'Quantity updated','total_price' => $totalPrice]);
    }

    public function checkout()
    {
        $user_id    = auth()->user()->id ?? null;

        if($user_id){
            $data = Cart::where('user_id', $user_id)
                ->with('product')
                ->get();
        }else{
            $data = Cart::where('session_id', session('session_id'))
                ->with('product')
                ->get();
        }
        if($data->count() == 0){
            $notify[] = ['success', 'No product in your cart'];
            return back()->withNotify($notify);
        }
        $productIds = $data->unique('product_id')->pluck('product_id')->all();
        $cities = City::all();
        $stocks = Stock::where('is_published',1)->whereHas('product_stocks',function($q) use($productIds) {
            return $q->whereIn('product_id',$productIds)->where('quantity','>',0);
        },count($productIds))->get();
        $totalPrice = 0;
        foreach($data as $cart){
            $totalPrice += $cart->product->sale_price * $cart->quantity;
        }
        // if(currentUser()->id == 1){
        //     $productQuantities = $data->mapWithKeys(function ($item) {
        //         return [$item->product_id => $item->quantity];
        //     });

        //     $stocks = Stock::whereHas('product_stocks',function($q) use($productQuantities) {
        //         $query = $q;
        //         foreach ($productQuantities as $productId => $requestedQuantity) {
        //             info($productId.' - '.$requestedQuantity);
        //             $query->where('product_id',$productId)->where('quantity','>=',$requestedQuantity);
        //         }
        //         // info($query->get());
        //         return $query;
        //     },count($productIds))->get();

        //     // $stocks = Stock::whereHas('product_stocks', function ($q) use ($productQuantities) {
        //     //     foreach ($productQuantities as $productId => $requestedQuantity) {
        //     //         $q->orWhere(function ($query) use ($productId, $requestedQuantity) {
        //     //             $query->where('product_id', $productId)
        //     //                 ->havingRaw('SUM(quantity) >= ?', [$requestedQuantity]); // Ensure sufficient stock
        //     //         });
        //     //     }
        //     // })->get();
        //     return $stocks;
        // }
        return view('user.checkout', compact('data',
            'cities',
            'stocks',
            'totalPrice'));
    }

    public function checkoutInvoice(){
        if(currentUser()->hasRole('საბითუმო') || currentUser()->hasRole('თანამშრომელი') || currentUser()->hasRole('ადმინისტრატორი')){
            $shipping_address= [
                'firstname' => '',
                'lastname'  => '',
                'mobile'    => '',
                'city'      => '',
                'address'   => '',
                'additional_information' => ''
            ];
            $carts_data = Cart::where('session_id', session('session_id'))->get();

            // return $request->shipping_method;
            $orderNumber = getTrx();
            $orderExist = Order::where('order_number',$orderNumber)->exists();
            if($orderExist){
                $orderNumber = getTrx();
            }
            $payment_status = 1;
            $order = new Order;
            $order->order_number        = $orderNumber;
            $order->user_id             = auth()->user()->id;
            $order->stock_id             = auth()->user()->stock_id;
            $order->shipping_address    = json_encode($shipping_address);
            $order->order_type          = 3;
            $order->payment_status      = $payment_status??0;
            $order->payment_method =    2;
            $order->shipping_charge = 0;
            $order->status = 2;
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
            // return $totalPrice;
            $order->order_logs()->create([
                'status' => 2,
                'user_id' => currentUser()->id
            ]);

            return redirect()->to(route('user.dashboard'));
        }
    }

    public function removeCartItem($id): JsonResponse
    {
        $cart_item = Cart::findorFail($id);
        $cart_item->delete();
        return response()->json(['success' => 'Item Deleted Successfully']);
    }
}
