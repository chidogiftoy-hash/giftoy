<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use App\Services\InfinatiIntegrationService;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Stock;

class UpdateProductStock implements ShouldQueue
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
        $products = Product::select('id','product_id')->whereNotNull('img')->get();
        // return $products;
        foreach ($products as $product){
            // echo "$product->product_id <br>";
            $productStocks = $infinatiIntegrationService->getProductStocks($product->product_id);
            foreach ($productStocks['Result'] as $productStock){
                $stock = Stock::where('infinati_stock_id',$productStock['StockID'])->first();
                if($stock){
                    ProductStock::updateOrCreate([
                        'product_id' => $product->id,
                        'stock_id' => $productStock['StockID'],
                    ],
                    [
                        'quantity' => $productStock['Saldo']
                    ]);
                }
            }
        }
    }
}
