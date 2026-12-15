<?php

namespace App\Http\Controllers\V7;

use App\Models\Product;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * 2026-12-15: ახალი დიზაინის (V7.1) მონაცემები — მხოლოდ კითხულობს, ბაზაში არაფერს წერს.
 * ყოველი შეცდომისას ცარიელ სიას აბრუნებს, რომ გვერდი არ გაჩერდეს.
 */
class V7Data
{
    /** მარაგში და ფოტოიანი ნივთების საერთო პირობა */
    private static function shelf($q)
    {
        return $q->whereNotNull('img')->whereHas('product_stocks', fn ($s) => $s->where('quantity', '>', 0));
    }

    /** პოპულარული: ბოლო 90 დღის გადახდილ შეკვეთებში ყველაზე მეტად გაყიდული (30 წუთი ქეშში) */
    public static function popular(int $n = 16)
    {
        try {
            $ids = Cache::remember('v7.popular.ids', 1800, function () {
                return DB::table('order_details as d')->join('orders as o', 'o.id', '=', 'd.order_id')
                    ->where('o.payment_status', 2)->where('o.created_at', '>=', now()->subDays(90))
                    ->groupBy('d.product_id')->orderByRaw('sum(d.quantity) desc')->limit(80)->pluck('d.product_id')->all();
            });
            if (!$ids) {
                return collect();
            }
            $items = self::shelf(Product::whereIn('id', $ids))->get()->keyBy('id');
            return collect($ids)->map(fn ($id) => $items[$id] ?? null)->filter()->take($n)->values();
        } catch (\Throwable $e) {
            report($e);
            return collect();
        }
    }

    /** შესული მომხმარებლის ბარათის ნომერი და ბონუსი (ბარათის ბლოკისთვის) */
    public static function card(): ?array
    {
        try {
            $u = auth()->user();
            if (!$u) {
                return null;
            }
            return [
                'num' => preg_replace('/\D/', '', (string) ($u->personal_num ?? '')),
                'name' => trim((string) ($u->name ?? '')),
                'bonus' => (float) ($u->bonus_balance ?? 0),
            ];
        } catch (\Throwable $e) {
            return null;
        }
    }

    /** შეფასებების რიგით: ავტორს ეს ნივთი გადახდილი შეკვეთით ნაყიდი აქვს თუ არა ("✓ ნაყიდია") */
    public static function bought($product): array
    {
        try {
            $reviews = $product->product_reviews;
            $uids = $reviews->pluck('user_id')->filter()->unique()->values()->all();
            if (!$uids) {
                return [];
            }
            $buyers = DB::table('order_details as d')->join('orders as o', 'o.id', '=', 'd.order_id')
                ->where('o.payment_status', 2)->where('d.product_id', $product->id)
                ->whereIn('o.user_id', $uids)->distinct()->pluck('o.user_id')->map(fn ($v) => (int) $v)->all();
            return $reviews->map(fn ($r) => in_array((int) $r->user_id, $buyers, true))->values()->all();
        } catch (\Throwable $e) {
            report($e);
            return [];
        }
    }
}
