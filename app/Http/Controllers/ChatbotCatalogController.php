<?php

/*
 * ჩასვი ონლაინ მაღაზიის (giftoy.ge) პროექტში:
 *   app/Http/Controllers/ChatbotCatalogController.php
 *
 * routes/web.php (ან api.php):
 *   Route::get('/api/chatbot/catalog', \App\Http\Controllers\ChatbotCatalogController::class);
 *
 * .env (მაღაზიის):
 *   CHATBOT_SITE_KEY=cb_....   ← პანელში საიტის "Site key"
 *
 * ⚠️ ველების სახელები (name, price, slug, stock, category...) შეცვალე შენი ბაზის მიხედვით.
 */

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class ChatbotCatalogController extends Controller
{
    public function __invoke(Request $request)
    {
        // მხოლოდ ჩატბოტის პანელს მივცეთ წვდომა
        $key = 'cb_ugae2tltzcgha4jkzjoqge1ohgwfys0s';
        abort_unless($key && hash_equals($key, (string) $request->header('X-Chatbot-Key')), 403);

        $data = Cache::remember('chatbot_catalog', now()->addMinutes(10), function () {
            $base = rtrim(config('app.url'), '/');

            return [
                'store' => 'Giftoy.ge',
                'currency' => 'GEL',
                'updated_at' => now()->toDateTimeString(),
                'products' => Product::query()

                    ->with('category:id,title')                    // ← თუ გაქვს კატეგორიები
                    ->orderByDesc('id')
                    ->limit(400)                                   // ტოკენების ლიმიტისთვის
                    ->get()
                    ->map(fn ($p) => array_filter([
                        'n' => $p->title,
                        'p' => (float) $p->price,
                        'old' => $p->old_price ? (float) $p->old_price : null,
                        'cat' => $p->category?->name,
                        'stock' => $p->quantity > 0 ? 'yes' : 'no',
                        'age' => $p->age_range ?? null,
                        'url' => $base.'/product/'.$p->slug,       // ← შენი URL სტრუქტურა
                        'd' => mb_substr(strip_tags((string) $p->short_description), 0, 160),
                    ], fn ($v) => $v !== null && $v !== ''))
                    ->values(),
            ];
        });

        return response()->json($data);
    }
}
