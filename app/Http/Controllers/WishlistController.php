<?php

namespace App\Http\Controllers;

use App\Models\Wishlist;
use Illuminate\Http\Request;

class WishlistController extends Controller
{
    public function getFavorites()
    {
        $user = auth()->user();
        if(!$user){
            return response()->json([
                'status' => 'error',
            ]);
        }
        $favorites = $user->wishlists()->pluck('product_id'); // Assuming a `favorites` relationship

        return response()->json([
            'status' => 'success',
            'favorites' => $favorites
        ]);
    }


    public function add(Request $request)
    {
        $user_id = auth()->user()->id??null;
        $s_id = session()->get('session_id');
        if ($s_id == null) {
            session()->put('session_id', uniqid());
            $s_id = session()->get('session_id');
        }
        // if(!$user){
        //     return response()->json([
        //         'status' => 'error',
        //         'message' => 'პროდუქციის ფავორიტებში დამატებისთვის გთხოვთ გაიაროთ ავტორიზაცია!'
        //     ]);
        // }
        $request->validate([
            'product_id' => 'required|exists:products,id',
        ]);

        $wishlist = Wishlist::firstOrCreate([
            'user_id' => $user_id,
            'session_id' => $s_id,
            'product_id' => $request->product_id,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => __('product_added_to_wishlist'),
            'wishlist_count' => Wishlist::where('user_id', auth()->id())->count(),
        ]);
    }

    public function remove(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
        ]);

        Wishlist::where('user_id', auth()->id())
            ->where('product_id', $request->product_id)
            ->delete();

        return response()->json([
            'status' => 'success',
            'message' => __('product_removed_wishlist'),
            'wishlist_count' => Wishlist::where('user_id', auth()->id())->count(),
        ]);
    }

    public function removeSelectedWishlistItem(Request $request){
        Wishlist::whereIn('id', $request->checkboxes)->delete();
        return jsonResponse(['status' => 1]);
    }
}
