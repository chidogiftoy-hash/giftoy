<?php

namespace App\Services;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;

/**
 * Image Search Service-ის კლიენტი.
 *
 * config/services.php:
 *   'image_search' => [
 *       'url' => env('IMAGE_SEARCH_URL'),
 *       'key' => env('IMAGE_SEARCH_KEY'),
 *   ],
 */
class ImageSearchClient
{
    private function http(int $timeout = 30): PendingRequest
    {
        return Http::baseUrl(rtrim(config('services.image_search.url'), '/'))
            ->withHeaders(['X-API-Key' => config('services.image_search.key')])
            ->acceptJson()
            ->timeout($timeout)
            ->throw();
    }

    /** ფოტოს ინდექსაცია ლოკალური ფაილიდან. */
    public function indexFile(int $productId, string $path, ?string $imageId = null, ?int $categoryId = null, bool $inStock = true): array
    {
        return $this->http()
            ->attach('file', fopen($path, 'r'), basename($path))
            ->post('/index', array_filter([
                'product_id'  => $productId,
                'image_id'    => $imageId,
                'category_id' => $categoryId,
                'in_stock'    => $inStock ? 'true' : 'false',
            ], fn ($v) => $v !== null))
            ->json();
    }

    /** ფოტოს ინდექსაცია საჯარო URL-ით. */
    public function indexUrl(int $productId, string $url, ?string $imageId = null, ?int $categoryId = null, bool $inStock = true): array
    {
        return $this->http()
            ->asMultipart()
            ->post('/index', array_filter([
                'product_id'  => $productId,
                'image_url'   => $url,
                'image_id'    => $imageId,
                'category_id' => $categoryId,
                'in_stock'    => $inStock ? 'true' : 'false',
            ], fn ($v) => $v !== null))
            ->json();
    }

    /**
     * ბევრის ინდექსაცია ერთად.
     * $items = [['product_id'=>1,'image_url'=>'https://...','image_id'=>'5','category_id'=>3,'in_stock'=>true], ...]
     */
    public function indexBatch(array $items): array
    {
        return $this->http(300)->post('/index/batch', ['items' => $items])->json();
    }

    /**
     * ფოტოთი ძიება. აბრუნებს [['product_id'=>..,'image_id'=>..,'score'=>..], ...]
     */
    public function search(string $path, int $limit = 24, ?float $threshold = null, ?int $categoryId = null, ?bool $inStock = null): array
    {
        return $this->http()
            ->attach('file', fopen($path, 'r'), 'query.jpg')
            ->post('/search', array_filter([
                'limit'       => $limit,
                'threshold'   => $threshold,
                'category_id' => $categoryId,
                'in_stock'    => $inStock === null ? null : ($inStock ? 'true' : 'false'),
            ], fn ($v) => $v !== null))
            ->json('results', []);
    }

    /** ტექსტით ძიება ფოტოებში (ინგლისურად). */
    public function searchText(string $query, int $limit = 24, ?int $categoryId = null): array
    {
        return $this->http()
            ->post('/search/text', array_filter([
                'query'       => $query,
                'limit'       => $limit,
                'category_id' => $categoryId,
            ], fn ($v) => $v !== null))
            ->json('results', []);
    }

    public function setStock(int $productId, bool $inStock): void
    {
        $this->http()->patch("/products/{$productId}", ['in_stock' => $inStock]);
    }

    public function deleteProduct(int $productId): void
    {
        $this->http()->delete("/products/{$productId}");
    }

    public function deleteImage(int $productId, string $imageId): void
    {
        $this->http()->delete("/products/{$productId}/images/{$imageId}");
    }

    public function stats(): array
    {
        return $this->http()->get('/stats')->json();
    }
}
