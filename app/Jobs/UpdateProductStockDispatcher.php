<?php

namespace App\Jobs;

use App\Models\Product;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class UpdateProductStockDispatcher implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $timeout = 1200;

    public function handle(): void
    {
        Product::select('id', 'product_id')
            
			
            ->chunk(200, function ($products) {

                dispatch(new UpdateProductStockChunk(
                    $products->pluck('id')->toArray()
                ));

            });
    }
}