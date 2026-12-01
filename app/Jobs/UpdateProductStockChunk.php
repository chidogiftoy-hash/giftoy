<?php

namespace App\Jobs;

use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Stock;
use App\Services\InfinatiIntegrationService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class UpdateProductStockChunk implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected array $productIds;

    public $timeout = 1200; // 20 წუთი
    public $tries = 3;

    public function __construct(array $productIds)
    {
        $this->productIds = $productIds;
    }

    public function handle(InfinatiIntegrationService $service): void
    {
        // 🔥 ერთხელ ვტვირთავთ ყველა stock-ს (N+1-ის თავიდან აცილება)
        $stocks = Stock::pluck('id', 'infinati_stock_id');

        $products = Product::whereIn('id', $this->productIds)->get();

        foreach ($products as $product) {

            try {
                $response = $service->getProductStocks($product->product_id);

                if (!isset($response['Result']) || !is_array($response['Result'])) {
                    continue;
                }

                foreach ($response['Result'] as $item) {

                    $stockId = $stocks[$item['StockID']] ?? null;

                    if (!$stockId) {
                        continue;
                    }
					// info($item['StockID']);
                    ProductStock::updateOrCreate(
                        [
                            'product_id' => $product->id,
                            'stock_id' => $item['StockID'],
                        ],
                        [
							'product_acc_id' => $item['GoodsAccID'],
                            'quantity' => $item['Saldo']
                        ]
                    );
                }

            } catch (\Throwable $e) {

                \Log::error('Stock update failed', [
                    'product_id' => $product->id,
                    'external_id' => $product->product_id,
                    'error' => $e->getMessage(),
                ]);
            }
        }
    }
}