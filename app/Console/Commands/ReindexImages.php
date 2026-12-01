<?php

namespace App\Console\Commands;

use App\Models\Product;
use App\Services\ImageSearchClient;
use Illuminate\Console\Command;

class ReindexImages extends Command
{
    protected $signature = 'image-search:reindex {--chunk=50}';
    protected $description = 'ყველა პროდუქტის ფოტოს ინდექსაცია';

    public function handle(ImageSearchClient $client): void
    {
        $bar = $this->output->createProgressBar(Product::count());

        Product::with('images')->chunkById((int) $this->option('chunk'), function ($products) use ($client, $bar) {
            $items = [];
            foreach ($products as $p) {
                foreach ($p->images as $img) {
                    $items[] = [
                        'product_id'  => $p->id,
                        'image_id'    => (string) $img->id,
                        'image_url'   => asset($img->url),   // სერვისი ამ URL-ს ჩამოტვირთავს
                        'category_id' => $p->category_id,
                        'in_stock'    => $p->stock > 0,
                    ];
                }
                $bar->advance();
            }
            foreach (array_chunk($items, 64) as $batch) {
                $res = $client->indexBatch($batch);
                foreach ($res['failed'] as $f) {
                    $this->warn("\n#{$f['product_id']}: {$f['error']}");
                }
            }
        });

        $bar->finish();
        $this->info("\n".json_encode($client->stats()));
    }
}