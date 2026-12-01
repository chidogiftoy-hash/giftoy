<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Stock;
use App\Models\Category;
use App\Models\City;
use App\Models\User;
use App\Models\Page;
use Illuminate\Http\Request;
use App\Services\MessageService;

class CoreController extends Controller
{
    public function products(Request $request)
    {
        $isAuthenticated = auth('sanctum')->check();
        $products = Product::with('images', 'category')->whereNotNull('img')->whereHas('product_stocks', function ($query) {
            $query->where('quantity', '>', 0);
        });

        if ($request->search) {
            $products = $products->where(function ($q) use ($request) {
                $q->where('title','LIKE',"%{$request->search}%")
                ->orWhere('barcode','LIKE',"%{$request->search}%");
            })->where('img_verified', 1)
            ->whereNotNull('img');
        }

        if ($request->category_id) {
            $products = $products->where('category_id', $request->category_id);
        }

        if ($request->hot_offer) {
            $products = $products->where('is_hot_offer', 1);
        }

        if ($request->min_price) {
            $products = $products->where('price', '>=', $request->min_price);
        }

        if ($request->max_price) {
            $products = $products->where('price', '<=', $request->max_price);
        }

        $products = $products->simplePaginate(12);
        return jsonResponse($products);
    }

    public function productHotOffers()
    {
        $productsHotOffers = Product::with('images')->where('is_hot_offer',1)->orWhereHas('category', function ($query) {
            $query->where('is_sale', 1);
        })->whereNotNull('img')->take(12)->get();
        return jsonResponse($productsHotOffers);
    }

    public function productStocks($id)
    {
        // $product = Product::findOrFail($id);
        $productStocks = ProductStock::with('stock')->where('product_id',$id)->where('quantity','>',0)->whereHas('stock',function($q){
            return $q->where('is_published',1);
        })->get();
        return jsonResponse($productStocks);
    }

    public function categories(){
        $categories = Category::whereNull('parent_id')->whereHas('limit_products')
            ->orderBy('sort_by', 'desc')
            ->get()
            ->map(function ($category) {
                // Manually limit products for each category
                $category->setRelation('limit_products', $category->limit_products->take(6));
                return $category;
            });
        return jsonResponse($categories);
    }

    public function cities(){
        $cities = City::all();
        return jsonResponse($cities);
    }

    public function checkUserUnique(Request $request){
        // info($request->all());
        $field = $request->field;
        $value = $request->value;

        $exists = User::where($field, $value)->exists();
        info($exists);
        return response()->json([
            'isUnique' => !$exists
        ]);
    }

    public function termsAndConditions(){
        $page = Page::findOrFail(2);
        return response()->json([
            'content' => $page->description
        ]);
    }

    public function branches(){
        return Stock::select('address','latitude','longitude')->where('is_published',1)->whereNotNull('latitude')->whereNotNull('longitude')->orderBy('address','asc')->get();
    }
}
