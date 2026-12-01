<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Services\ImageSearchClient;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ImageSearchController extends Controller
{
    /** ძიების გვერდი (ფორმა, შედეგების გარეშე) */
    public function index()
    {
        return view('search.image-results', [
            'products'   => collect(),
            'queryImage' => null,
            'searched'   => false,
            'error'      => null,
        ]);
    }

    /** ფოტოს ატვირთვა → შედეგები */
    public function search(Request $request, ImageSearchClient $client)
    {
        $request->validate([
            'photo'       => 'required|image|max:10240',
            'category_id' => 'nullable|integer',
        ], [
            'photo.required' => 'აირჩიე ფოტო',
            'photo.image'    => 'ფაილი ფოტო უნდა იყოს',
            'photo.max'      => 'ფოტო 10MB-ზე დიდი არ უნდა იყოს',
        ]);

        $file = $request->file('photo');

        // საძიებო ფოტოს პრევიუ — დისკზე არ ვინახავთ, პირდაპირ data URL-ად ვაბრუნებთ
        $queryImage = 'data:'.$file->getMimeType().';base64,'.base64_encode(file_get_contents($file->getRealPath()));

        $products = collect();
        $error = null;
        try {
            $hits = $client->search(
                $file->getRealPath(),
                limit: 48,
                categoryId: $request->integer('category_id') ?: null,
                inStock: true,
            );

            $scores = collect($hits)->pluck('score', 'product_id');

            $products = Product::with('images')
                ->whereIn('id', $scores->keys())
                ->get()
                ->each(fn ($p) => $p->similarity = (int) round($scores[$p->id] * 100))
                ->sortByDesc('similarity')
                ->values();
        } catch (ConnectionException|RequestException $e) {
            Log::error('Image search failed', ['error' => $e->getMessage()]);
            $error = 'ფოტოთი ძიება დროებით მიუწვდომელია. სცადე მოგვიანებით.';
        }

        return view('search.image-results', [
            'products'   => $products,
            'queryImage' => $queryImage,
            'searched'   => true,
            'error'      => $error,
        ]);
    }
}