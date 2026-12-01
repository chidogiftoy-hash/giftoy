<?php

/*
 * ჩასვი ონლაინ მაღაზიის (giftoy.ge) პროექტში:
 *   app/Http/Controllers/ChatbotSearchController.php
 *
 * routes/web.php (ან api.php):
 *   Route::get('/api/chatbot/search', \App\Http\Controllers\ChatbotSearchController::class)
 *       ->middleware('throttle:120,1');
 *
 * config/services.php:   'chatbot' => ['key' => env('CHATBOT_SITE_KEY')],
 * .env (მაღაზიის):       CHATBOT_SITE_KEY=cb_....   ← პანელში საიტის "Site key"
 *
 * პანელში საიტის პარამეტრებში: "პროდუქტების ძებნის URL" = https://giftoy.ge/api/chatbot/search
 *
 * ⚠️ ქვემოთ "← შეცვალე" ხაზები შენი products ცხრილის ველებზე მოარგე.
 */

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;

class ChatbotSearchController extends Controller
{
    public function __invoke(Request $request)
    {
        $key = 'cb_ugae2tltzcgha4jkzjoqge1ohgwfys0s';
        abort_unless($key && hash_equals($key, (string) $request->header('X-Chatbot-Key')), 403);

        $q = trim(mb_substr((string) $request->query('q'), 0, 100));
        $min = $request->query('min_price');
        $max = $request->query('max_price');
        $limit = min(20, max(1, (int) $request->query('limit', 8)));

        // სიტყვებად დაყოფა; თითოეული სიტყვა სახელში, აღწერაში ან კატეგორიაში უნდა მოიძებნოს
        $words = collect(preg_split('/\s+/u', $q))
            ->map(fn ($w) => trim($w, " ,.!?\"'"))
            ->filter(fn ($w) => mb_strlen($w) >= 2)
            ->take(5);

        $query = Product::query()
            ->with('category:id,title')                                   // ← შეცვალე (ან წაშალე)
            ;                                     // ← შეცვალე

        foreach ($words as $w) {
            $like = '%'.addcslashes($w, '%_\\').'%';
            $query->where(function ($x) use ($like) {
                $x->where('title', 'like', $like)                         // ← შეცვალე
                ->orWhere('description', 'like', $like)                // ← შეცვალე
                ->orWhereHas('category', fn ($c) => $c->where('title', 'like', $like));
            });
        }

        if (is_numeric($min)) {
            $query->where('price', '>=', (float) $min);                  // ← შეცვალე
        }
        if (is_numeric($max)) {
            $query->where('price', '<=', (float) $max);
        }

        $base = rtrim(config('app.url'), '/');

        $products = $query
                                        // ← მარაგში მყოფი პირველი
            ->orderBy('price')
            ->limit($limit)
            ->get()
            ->map(fn ($p) => [
                'name' => $p->title,
                'price' => (float) $p->price,
                'old_price' => $p->old_price ? (float) $p->old_price : null,   // ← შეცვალე
                'in_stock' => $p->product_stocks()->count() > 0,                                  // ← შეცვალე
                'category' => $p->category?->title,
                'url' => $base.'/product/'.$p->slug,                             // ← შენი URL სტრუქტურა
                'description' => mb_substr(strip_tags((string) $p->description), 0, 200),
            ]);

        return response()->json(['query' => $q, 'products' => $products]);
    }
}
