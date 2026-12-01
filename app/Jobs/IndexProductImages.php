<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use App\Models\Product;
use App\Services\ImageSearchClient;
class IndexProductImages implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable;

    public $tries = 3;
    public $backoff = [10, 60, 300];

    public function __construct(public int $productId) {}

    public function handle(ImageSearchClient $client): void
    {
        $product = Product::with('images')->find($this->productId);
        if (! $product) {
            $client->deleteProduct($this->productId);
            return;
        }

        foreach ($product->images as $image) {
            $client->indexFile(
                $product->id,
                asset($image->url),   // მოარგე შენს სტრუქტურას
                imageId: (string) $image->id,
                categoryId: $product->category_id,
                inStock: $product->stock > 0,
            );
        }
    }
}