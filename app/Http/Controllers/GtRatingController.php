<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Product rating tied to purchases (storefront).
 * - Everyone who bought the product (order not cancelled) counts as a 5-star rating by default.
 * - A buyer can change their own rating at any time (1..5); the latest value replaces the default.
 * - Reviews left earlier through the old form keep counting.
 * Routes: routes/gt.php
 */
class GtRatingController extends Controller
{
    private const CANCELED = 1; // App\Enums\OrderStatus::CANCELED

    public function show(int $product)
    {
        $sum = $this->summary($product);
        $uid = auth()->id();
        $can = false;
        $mine = null;

        if ($uid) {
            $can = $this->bought($product, (int) $uid);
            if ($can) {
                $own = DB::table('product_reviews')
                    ->where('product_id', $product)->where('user_id', $uid)
                    ->orderByDesc('id')->value('rating');
                $mine = $own !== null ? (int) $own : 5;
            }
        }

        return response()->json($sum + ['auth' => (bool) $uid, 'can_rate' => $can, 'my' => $mine])
            ->header('Cache-Control', 'no-store');
    }

    public function store(Request $request, int $product)
    {
        $uid = auth()->id();
        if (!$uid) {
            return response()->json(['message' => 'auth'], 401);
        }
        $data = $request->validate(['rating' => 'required|integer|min:1|max:5']);

        if (!DB::table('products')->where('id', $product)->exists()) {
            return response()->json(['message' => 'not_found'], 404);
        }
        if (!$this->bought($product, (int) $uid)) {
            return response()->json(['message' => 'not_buyer'], 403);
        }

        $rating = (int) $data['rating'];
        $now = now();
        $id = DB::table('product_reviews')
            ->where('product_id', $product)->where('user_id', $uid)
            ->orderByDesc('id')->value('id');

        if ($id) {
            DB::table('product_reviews')->where('id', $id)->update(['rating' => $rating, 'updated_at' => $now]);
        } else {
            DB::table('product_reviews')->insert([
                'product_id' => $product, 'user_id' => $uid, 'rating' => $rating,
                'created_at' => $now, 'updated_at' => $now,
            ]);
        }

        Cache::forget($this->key($product));

        return response()->json($this->summary($product) + ['auth' => true, 'can_rate' => true, 'my' => $rating])
            ->header('Cache-Control', 'no-store');
    }

    /** Photo list of one product for the in-card gallery on listing pages (read-only, cached). */
    public function images(int $product)
    {
        $urls = Cache::remember('gt.product.images.v1.' . $product, 600, function () use ($product) {
            return DB::table('images')
                ->where('imageable_id', $product)
                ->where('imageable_type', 'like', '%Product')
                ->orderByDesc('is_main')->orderBy('id')
                ->limit(8)->pluck('url')
                ->filter()
                ->map(fn ($u) => asset($u))
                ->unique()->values()->all();
        });

        return response()->json(['images' => $urls])
            ->header('Cache-Control', 'public, max-age=300');
    }

    /**
     * Newsletter band: keeps the entered email in the signed-in customer's profile.
     * Never replaces an email that is already on file; guests are not stored.
     */
    public function subscribe(Request $request)
    {
        $data = $request->validate(['email' => 'required|string|email|max:190']);
        $email = mb_strtolower(trim($data['email']));
        $uid = auth()->id();
        $no = ['Cache-Control' => 'no-store'];

        if (!$uid) {
            return response()->json(['saved' => false, 'auth' => false], 200, $no);
        }
        $current = DB::table('users')->where('id', $uid)->value('email');
        if ($current !== null && trim((string) $current) !== '') {
            return response()->json(['saved' => true, 'auth' => true, 'kept' => true], 200, $no);
        }
        if (DB::table('users')->where('email', $email)->where('id', '!=', $uid)->exists()) {
            return response()->json(['saved' => false, 'auth' => true, 'message' => 'taken'], 422, $no);
        }
        DB::table('users')->where('id', $uid)->update(['email' => $email, 'updated_at' => now()]);

        return response()->json(['saved' => true, 'auth' => true], 200, $no);
    }

    /** Rating summary for several products at once (listing cards). Read-only, each product cached like show(). */
    public function ratings(Request $request)
    {
        $ids = array_slice(array_values(array_unique(array_filter(
            array_map('intval', explode(',', (string) $request->query('ids', ''))),
            fn ($i) => $i > 0
        ))), 0, 48);

        $out = [];
        foreach ($ids as $id) {
            $out[$id] = $this->summary($id);
        }

        return response()->json(['ratings' => (object) $out])
            ->header('Cache-Control', 'public, max-age=120');
    }

    /**
     * Extras for the signed-in customer's own orders (order list and order page). Read-only.
     * "saved" is an estimate: today's regular product price minus what was paid per line
     * (orders do not store the pre-discount price).
     */
    public function ordersInfo(Request $request)
    {
        $uid = auth()->id();
        $no = ['Cache-Control' => 'no-store'];
        if (!$uid) {
            return response()->json(['orders' => (object) []], 401, $no);
        }
        $ids = array_slice(array_values(array_unique(array_filter(
            array_map('intval', explode(',', (string) $request->query('ids', ''))),
            fn ($i) => $i > 0
        ))), 0, 40);
        $out = [];
        if ($ids) {
            try {
                $orders = DB::table('orders as o')
                    ->leftJoin('stocks as s', 's.id', '=', DB::raw('COALESCE(o.stock_id, o.admin_stock_id)'))
                    ->where('o.user_id', $uid)->whereIn('o.id', $ids)
                    ->get(['o.id', 'o.order_number', 'o.tracking_code', 'o.admin_stock_id', 'o.admin_id', 'o.payment_status', 'o.created_at', 'o.order_type', 'o.status', 'o.shipping_charge', 's.title as place', 's.address as place_address']);
                foreach ($orders as $o) {
                    $out[(int) $o->id] = [
                        'paid' => round((float) $o->shipping_charge, 2), 'saved' => 0.0, 'items' => 0,
                        'delivery' => (int) $o->order_type === 1,
                        'status' => (int) $o->status,
                        // cancelled after an online payment: the money has to go back to the customer
                        'refund_due' => (int) $o->status === 1 && (int) $o->payment_status === 2,
                        // courier orders: has a warehouse/branch taken ("აღება") the order yet
                        'taken' => (int) $o->order_type !== 1 || ! empty($o->admin_stock_id),
                        // pick-up code: shown only to the owner while the order waits at the branch
                        'pickup_code' => ((int) $o->status === 3 && (int) $o->order_type !== 1) ? $this->pickupCode((int) $o->id, (string) $o->order_number) : null,
                        'tracking' => (int) $o->order_type === 1 ? (string) ($o->tracking_code ?? '') : '',
                        'place' => $o->place, 'place_address' => $o->place_address,
                        // when each stage was reached: 1 = received, 3 = prepared, 4 = finished
                        'times' => $o->created_at ? [1 => date('d.m H:i', strtotime((string) $o->created_at))] : [],
                        // staff user ids per stage (2 = took, 3 = prepared, 4 = handed over); replaced by short names below
                        'staff' => $o->admin_id ? [2 => (int) $o->admin_id] : [],
                    ];
                }
                if ($out) {
                    try {
                        $logs = DB::table('order_logs')->whereIn('order_id', array_keys($out))
                            ->whereIn('status', [1, 3, 4])->orderBy('id')->get(['order_id', 'status', 'user_id', 'created_at']);
                        foreach ($logs as $g) {
                            $oid = (int) $g->order_id;
                            // stage key: 3 = prepared, 4 = finished, 'x' = cancelled
                            $key = (int) $g->status === 1 ? 'x' : (int) $g->status;
                            if ($g->created_at) {
                                $out[$oid]['times'][$key] = date('d.m H:i', strtotime((string) $g->created_at));
                            }
                            if ($g->user_id) {
                                $out[$oid]['staff'][$key] = (int) $g->user_id;
                            }
                        }
                        // pick-up orders have no "take" action: the first employee who worked on the lines counts
                        $need = array_keys(array_filter($out, fn ($r) => empty($r['staff'][2])));
                        if ($need) {
                            $det = DB::table('order_details')->whereIn('order_id', $need)->whereNotNull('admin_id')
                                ->orderBy('updated_at')->orderBy('id')->get(['order_id', 'admin_id']);
                            foreach ($det as $d) {
                                if (empty($out[(int) $d->order_id]['staff'][2])) {
                                    $out[(int) $d->order_id]['staff'][2] = (int) $d->admin_id;
                                }
                            }
                        }
                        $uids = [];
                        foreach ($out as $r) {
                            foreach ($r['staff'] as $u) {
                                $uids[$u] = true;
                            }
                        }
                        $names = [];
                        if ($uids) {
                            foreach (DB::table('users')->whereIn('id', array_keys($uids))->get(['id', 'name', 'surname']) as $u) {
                                $sn = trim((string) $u->surname);
                                // first name + initial of the surname only
                                $names[(int) $u->id] = trim(trim((string) $u->name) . ($sn !== '' ? ' ' . mb_substr($sn, 0, 1) . '.' : ''));
                            }
                        }
                        foreach ($out as $oid => $r) {
                            $st = [];
                            foreach ($r['staff'] as $stage => $u) {
                                if (! empty($names[$u])) {
                                    $st[$stage] = $names[$u];
                                }
                            }
                            $out[$oid]['staff'] = $st;
                            if ((int) $r['status'] >= 2 && ! $r['delivery']) {
                                $out[$oid]['taken'] = ! empty($st[2]) || (int) $r['status'] >= 3;
                            }
                        }
                    } catch (\Throwable $e) {
                        report($e);
                        foreach ($out as $oid => $r) {
                            $out[$oid]['staff'] = [];
                        }
                    }
                }
                if ($out) {
                    $lines = DB::table('order_details as d')
                        ->leftJoin('products as p', 'p.id', '=', 'd.product_id')
                        ->whereIn('d.order_id', array_keys($out))->where('d.status', 'active')
                        ->get(['d.order_id', 'd.quantity', 'd.total_price', 'p.price']);
                    foreach ($lines as $l) {
                        $oid = (int) $l->order_id;
                        $paid = (float) $l->total_price;
                        $out[$oid]['paid'] = round($out[$oid]['paid'] + $paid, 2);
                        $out[$oid]['items'] += (int) $l->quantity;
                        if ($l->price !== null) {
                            $diff = (float) $l->price * (float) $l->quantity - $paid;
                            if ($diff > 0.004) {
                                $out[$oid]['saved'] = round($out[$oid]['saved'] + $diff, 2);
                            }
                        }
                    }
                }
            } catch (\Throwable $e) {
                report($e);
                $out = [];
            }
        }

        return response()->json(['orders' => (object) $out], 200, $no);
    }

    /**
     * Branches for the pick-up selector on the checkout page. Read-only.
     * For a signed-in customer each branch also says whether it has every cart item in the wanted quantity
     * ("ok"), so only such branches can be chosen.
     */
    public function stocks()
    {
        $list = [];
        try {
            $stocks = Cache::remember('gt.stocks.v2', 600, function () {
                return DB::table('stocks')->where('is_published', 1)->orderBy('title')
                    ->get(['id', 'infinati_stock_id', 'title', 'address'])
                    ->filter(fn ($s) => trim((string) $s->title) !== '')->values()->all();
            });
            $cart = [];
            $have = [];
            $uid = auth()->id();
            if ($uid) {
                foreach (DB::table('carts')->where('user_id', $uid)->get(['product_id', 'quantity']) as $c) {
                    $pid = (int) $c->product_id;
                    $cart[$pid] = ($cart[$pid] ?? 0) + (float) $c->quantity;
                }
                if ($cart) {
                    $rows = DB::table('product_stocks')->whereIn('product_id', array_keys($cart))
                        ->where('quantity', '>', 0)->get(['product_id', 'stock_id', 'quantity']);
                    foreach ($rows as $r) {
                        $k = $r->stock_id . ':' . (int) $r->product_id;
                        $have[$k] = ($have[$k] ?? 0) + (float) $r->quantity;
                    }
                }
            }
            foreach ($stocks as $s) {
                $missing = 0;
                foreach ($cart as $pid => $qty) {
                    if (($have[$s->infinati_stock_id . ':' . $pid] ?? 0) < $qty) {
                        $missing++;
                    }
                }
                $list[] = [
                    'id' => (int) $s->id, 'title' => trim((string) $s->title), 'address' => trim((string) $s->address),
                    'ok' => $cart ? $missing === 0 : null, 'missing' => $missing,
                ];
            }
        } catch (\Throwable $e) {
            report($e);
            $list = [];
        }

        return response()->json(['stocks' => $list, 'items' => isset($cart) ? count($cart) : 0])
            ->header('Cache-Control', 'no-store');
    }

    /** Four-digit pick-up code of an order: stable for the order, cannot be guessed from the order number. */
    private function pickupCode(int $id, string $number): string
    {
        $h = hash_hmac('sha256', 'gt-pickup:' . $id . ':' . $number, (string) config('app.key'));

        return str_pad((string) (hexdec(substr($h, 0, 12)) % 10000), 4, '0', STR_PAD_LEFT);
    }

    private function key(int $product): string
    {
        return 'gt.rating.sum.v1.' . $product;
    }

    private function bought(int $product, int $uid): bool
    {
        return DB::table('order_details as d')
            ->join('orders as o', 'o.id', '=', 'd.order_id')
            ->where('d.product_id', $product)
            ->where('o.user_id', $uid)
            ->where('o.status', '!=', self::CANCELED)
            ->exists();
    }

    private function summary(int $product): array
    {
        return Cache::remember($this->key($product), 300, function () use ($product) {
            $buyers = DB::table('order_details as d')
                ->join('orders as o', 'o.id', '=', 'd.order_id')
                ->where('d.product_id', $product)
                ->where('o.status', '!=', self::CANCELED)
                ->distinct()->pluck('o.user_id')->all();

            $sum = 0;
            $count = 0;
            $explicit = [];
            $rows = DB::table('product_reviews')->where('product_id', $product)
                ->orderBy('id')->get(['user_id', 'rating']);
            foreach ($rows as $r) {
                if ($r->user_id === null) { // old anonymous reviews: each one counts
                    $sum += (int) $r->rating;
                    $count++;
                } else {
                    $explicit[(int) $r->user_id] = (int) $r->rating; // latest per user wins
                }
            }
            foreach ($explicit as $rating) {
                $sum += $rating;
                $count++;
            }
            foreach ($buyers as $b) {
                if (!isset($explicit[(int) $b])) { // bought, did not change the rating: 5 by default
                    $sum += 5;
                    $count++;
                }
            }

            return ['avg' => $count ? round($sum / $count, 1) : 0, 'count' => $count];
        });
    }
}
