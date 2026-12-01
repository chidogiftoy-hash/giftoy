<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use App\Services\InfinatiIntegrationService;
use App\Models\Product;
use Illuminate\Support\Str;
use App\Models\Category;

class UpdateProducts implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * Create a new job instance.
     */
    public function __construct()
    {
        //
    }

    /**
     * Execute the job.
     */
    public function handle(InfinatiIntegrationService $infinatiIntegrationService): void
    {
        $products = $infinatiIntegrationService->getProducts();
        // return $products->Result;
        foreach ($products->Result as $key => $product){
            $groupCategory = Category::where('type',2)->where('title', trim($product->GroupName))
                ->first();

            $category = Category::where('type',1)->where('title', trim($product->CategoryName))->first();
            if($category && $groupCategory){
                $category->update(['parent_id' => $groupCategory->infinati_category_id]);
            }

            // echo "$product->BarCode - $product->GroupName - $product->Price <br>";
            if($product->Price){
                $slug = Str::slug(translit($product->GoodsName),'-');
                Product::updateOrCreate([
                    'product_id' => $product->GoodsID,
                ],[
                    'barcode' => $product->BarCode,

                    'category_id' => (($category) ? $category->infinati_category_id : null),
                    // 'sub_category_id' => $subCategory->infinati_sub_category_id	?? null,
                    'title' => $product->GoodsName,
                    'price' => $product->Price,
                    'slug' => $slug
                ]);
            }
        }
    }
}
