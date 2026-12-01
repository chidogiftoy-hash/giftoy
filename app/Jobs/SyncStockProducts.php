<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\Services\InfinatiIntegrationService;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Stock;

class SyncStockProducts implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $stockId;
    /**
     * Create a new job instance.
     */
    public function __construct($stockId)
    {
        $this->stockId = $stockId;
    }

    /**
     * Execute the job.
     */
    public function handle(
        InfinatiIntegrationService $infinatiIntegrationService
    ): void {
        $response = $infinatiIntegrationService
            ->getProductStocks($this->stockId);

        if (!$response->successful()) {
            Log::error('Infinati stock request failed', [
                'stock_id' => $this->stockId,
                'status' => $response->status(),
                'response' => $response->body(),
            ]);

            return;
        }

        $products = $response->json();
        $stockQuantities = data_get($products, 'Result');

        /*
         * მნიშვნელოვანია:
         * თუ Result არ არსებობს ან array არ არის,
         * ძველი ნაშთები არ გაანულოს.
         */
        if (!is_array($stockQuantities)) {
            Log::error('Invalid Infinati stock response', [
                'stock_id' => $this->stockId,
                'response' => $products,
            ]);

            return;
        }

        DB::transaction(function () use ($stockQuantities) {
            /*
             * კონკრეტულ საწყობში არსებული ყველა პროდუქტის
             * ნაშთი ჯერ განულდება.
             */
            ProductStock::where('stock_id', $this->stockId)
                ->update([
                    'quantity' => 0,
                ]);

            foreach ($stockQuantities as $stockQuantity) {
                if (!is_array($stockQuantity)) {
                    continue;
                }

                $goodsId = data_get($stockQuantity, 'GoodsID');
                $quantity = data_get($stockQuantity, 'Quantity', 0);

                if ($goodsId === null) {
                    Log::warning('GoodsID is missing', [
                        'stock_id' => $this->stockId,
                        'item' => $stockQuantity,
                    ]);

                    continue;
                }

                $product = Product::where('product_id', $goodsId)->where('is_hidden',0)->first();

                if (!$product) {
                    Log::warning('Product not found', [
                        'stock_id' => $this->stockId,
                        'goods_id' => $goodsId,
                    ]);

                    continue;
                }

                ProductStock::updateOrCreate(
                    [
                        'product_id' => $product->id,
                        'stock_id' => $this->stockId,
                    ],
                    [
                        'quantity' => (float) $quantity,
                    ]
                );
            }
        });
    }
}
