<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\Product;
use App\Models\Category;
use Illuminate\Http\Request;
use App\Services\MessageService;

class CartController extends Controller
{
    public function addToCart(Request $request)
    {
        // return $request->all();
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
        if($cart){
            $quantity = $cart->quantity + 1;
            if($product->product_stocks()->sum('quantity') < $quantity){
                return jsonResponse(['status' => 1,'message' => __('product_is_out_of_stock')]);
            }
            $cart->update(['quantity' => $quantity]);
            // return jsonResponse(['status' => 1,'message' => 'აღნიშნული პროდუქცია კალათაში უკვე დამატებულია']);
        }else{
            Cart::create([
                'user_id' => $user_id,
                'session_id' => $s_id,
                'product_id' => $request->product_id,
                'quantity' => $request->quantity
            ]);
        }

        if($user_id != null){
            $cartCount = Cart::where('user_id',$user_id)->count();
        }else{
            $cartCount = Cart::where('session_id', $s_id)->count();
        }
        

        return response()->json(['status' => 0,'cart_count' => $cartCount,'message' => 'კალათაში წარმატებით დაემატა']);
    }

    public function getCart()
    {
        $carts = Cart::with('product')->where('user_id',apiUser()->id)->get();
        return jsonResponse(['status' => 0,'data' => $carts]);
    }

    public function updateQuantity(Request $request,$id){
        $cart_item = Cart::findorFail($id);

        if($request->type == 1){
            $product = Product::findorFail($cart_item->product_id);
            $quantity = $cart_item->quantity + 1;
            if($product->product_stocks()->sum('quantity') < $quantity){
                return jsonResponse(['status' => 2,'message' => __('product_is_out_of_stock')]);
            }
            $cart_item->quantity = $quantity;
        }
        if($request->type == 0){
            $cart_item->quantity = $cart_item->quantity - 1;
        }
        if($cart_item->quantity == 0){
            $cart_item->quantity = 1;
            return jsonResponse(['status' => 1]);
        }
        $cart_item->save();
        return response()->json(['status' => 0]);
    }

    public function deleteCart(Request $request,$id){
        $cart_item = Cart::findorFail($id);
        
        $cart_item->delete();
        $cartCount = Cart::where('user_id',$cart_item->user_id)->count();
        return response()->json(['status' => 0,'cart_count' => $cartCount]);
    }
}
