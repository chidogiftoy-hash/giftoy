<?php

namespace App\Services\Chat;

use App\Models\Product;
use Illuminate\Support\Facades\DB;

/**
 * 2026-12-14: მოთხოვნად პროდუქტზე ჩატი თვითონ პასუხობს ნაშთით — გვაქვს თუ არა, სად და რამდენი.
 * AI-ის გასაღები არ სჭირდება: პასუხი პირდაპირ კატალოგიდან და ნაშთებიდან იკრიბება.
 */
final class StockAnswer
{
    public const MAX = 3;

    public static function text(string $term, int $stock, ?int $productId): string
    {
        $q = Product::query()->where('is_hidden', 0);
        $rows = $productId
            ? $q->where('id', $productId)->get(['id', 'title', 'barcode'])
            : $q->gmSearch(mb_substr($term, 0, 80))->orderBy('title')->orderBy('id')->limit(self::MAX + 1)->get(['id', 'title', 'barcode']);
        if ($rows->isEmpty()) {
            return "❌ კატალოგში ვერ ვიპოვე.\nჩაიწერა მოთხოვნად პროდუქტებში.";
        }
        $more = $rows->count() > self::MAX;
        $rows = $rows->take(self::MAX);
        $bal = [];
        $q = DB::table('product_stocks as ps')->join('stocks as s', 's.infinati_stock_id', '=', 'ps.stock_id')
            ->whereIn('ps.product_id', $rows->pluck('id')->all())->groupBy('ps.product_id', 's.id', 's.title')
            ->selectRaw('ps.product_id as pid, s.id as sid, s.title as st, SUM(ps.quantity) as qty')->get();
        foreach ($q as $b) {
            if ((int) $b->qty > 0) {
                $bal[(int) $b->pid][(int) $b->sid] = [(string) $b->st, (int) $b->qty];
            }
        }
        $out = [];
        foreach ($rows as $p) {
            $all = $bal[(int) $p->id] ?? [];
            $mine = $all[$stock][1] ?? 0;
            unset($all[$stock]);
            uasort($all, fn ($x, $y) => $y[1] <=> $x[1]);
            $else = implode(', ', array_map(fn ($x) => $x[0] . ' ' . $x[1], array_slice($all, 0, 6)));
            $name = $p->title . ((string) $p->barcode !== '' ? ' · ' . $p->barcode : '');
            if ($mine > 0) {
                $out[] = "✅ გვაქვს: {$name}\nშენთან: {$mine} ც" . ($else !== '' ? " · სხვაგან: {$else}" : '');
            } elseif ($else !== '') {
                $out[] = "🔁 შენთან არ არის: {$name}\nარის: {$else}";
            } else {
                $out[] = "❌ ნაშთი არსად არის: {$name}";
            }
        }
        return mb_substr(implode("\n\n", $out) . ($more ? "\n\nკიდევ არის მსგავსი — დააზუსტე სახელი ან კოდი." : ''), 0, 2000);
    }

    /** პასუხი იწერება ჩატში, როგორც ავტომატური შეტყობინება. შეცდომა ჩაწერას არ აფერხებს. */
    public static function post(object $m, int $stock, ?int $productId, string $term): ?int
    {
        try {
            if (DB::table('gm_chat_messages')->where('reply_to', $m->id)->where('author_kind', 'ai')->where('status', 'sent')->exists()) {
                return null;
            }
            $id = DB::table('gm_chat_messages')->insertGetId([
                'unit' => $m->unit, 'author_id' => null, 'author_kind' => 'ai', 'author_role' => 'admin',
                'on_behalf_id' => AiAssistant::ownerId(), 'body' => self::text($term, $stock, $productId), 'status' => 'sent',
                'reply_to' => $m->id, 'ai_meta' => json_encode(['mode' => 'stock']),
                'created_at' => now(), 'updated_at' => now(),
            ]);
            ChatPulse::bump();
            return $id;
        } catch (\Throwable $e) {
            report($e);
            return null;
        }
    }
}
