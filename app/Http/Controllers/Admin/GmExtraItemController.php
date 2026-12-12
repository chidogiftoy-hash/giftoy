<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderDetail;
use App\Models\OrderDiscrepancy;
use App\Models\Product;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Throwable;

/**
 * 2026-12-12: „შეკვეთის მიღება" — ნივთი, რომელიც გადაზიდვით მოვიდა, მაგრამ შეკვეთის სიაში არ წერია.
 * ყველა პროდუქტის დათვლის შემდეგ თანამშრომელი შტრიხკოდით ამოიცნობს ნივთს, წერს რაოდენობას, ფოტოს და კომენტარს.
 * იქმნება შეკვეთის სტრიქონი სტატუსით „extra" (შეკვეთილი 0, მიღებული N) და ჩვეულებრივი უზუსტობა (ელოდნენ 0, მოვიდა N),
 * რომელსაც ადმინი „უზუსტობებში" სხვების მსგავსად განიხილავს. საწყობის ნაშთს ეს არ ეხება.
 */
class GmExtraItemController extends Controller
{
    private function orderFor(int $id): Order
    {
        $order = Order::findOrFail($id);
        $me = currentUser();
        abort_unless((int) $order->order_type === 3, 422, 'ეს შეკვეთა გადაზიდვა არ არის.');
        abort_unless($me->hasRole('ადმინისტრატორი') || (int) $me->stock_id === (int) $order->admin_stock_id, 403, 'ამ გადაზიდვის მიღება თქვენს ფილიალს არ ეკუთვნის.');
        return $order;
    }

    private function pendingCount(Order $order): int
    {
        return OrderDetail::where('order_id', $order->id)->where('status', 'active')->where('quantity', '>', 0)
            ->whereNotNull('finished_at')->whereNull('user_finished_at')->count();
    }

    private function inOrder(Order $order, int $productId): bool
    {
        return OrderDetail::where('order_id', $order->id)->where('product_id', $productId)->where('status', 'active')->where('quantity', '>', 0)->exists();
    }

    private function card(Product $p): array
    {
        return ['id' => $p->id, 'title' => (string) $p->title, 'barcode' => (string) $p->barcode, 'thumb' => $p->img ? $p->get_thumb_image : null];
    }

    public function lookup(Request $request)
    {
        $v = $request->validate(['order_id' => 'required|integer', 'q' => 'required|string|max:100', 'id' => 'nullable|integer']);
        $order = $this->orderFor((int) $v['order_id']);
        $q = trim($v['q']);
        $product = null;
        if (!empty($v['id'])) {
            $product = Product::find((int) $v['id']);
        }
        if (!$product) {
            $product = Product::where('barcode', $q)->first() ?: Product::where('barcodes', 'LIKE', '%' . $q . '%')->first();
        }
        if (!$product && ctype_digit($q)) {
            $product = Product::find((int) $q);
        }
        $items = [];
        if (!$product && mb_strlen($q) >= 2) {
            $items = Product::query()->where('is_hidden', 0)->gmSearch($q)->limit(8)->get()->map(fn ($p) => $this->card($p))->values();
        }
        return response()->json([
            'ok' => true,
            'product' => $product ? $this->card($product) : null,
            'in_order' => $product ? $this->inOrder($order, $product->id) : false,
            'items' => $items,
        ]);
    }

    public function store(Request $request)
    {
        $v = $request->validate([
            'order_id' => 'required|integer',
            'product_id' => 'required|integer|exists:products,id',
            'actual_quantity' => 'required|integer|min:1|max:100000',
            'comment' => 'nullable|string|max:2000',
            'photos' => 'required|array|min:1|max:5',
            'photos.*' => 'required|image|mimes:jpg,jpeg,png,webp|max:5120',
        ], [
            'photos.required' => 'ატვირთეთ მინიმუმ ერთი ფოტო.',
            'photos.min' => 'ატვირთეთ მინიმუმ ერთი ფოტო.',
            'photos.max' => 'მაქსიმუმ 5 ფოტო.',
            'photos.*.image' => 'ფაილი ფოტო უნდა იყოს.',
            'photos.*.max' => 'ფოტო 5 მბ-ზე დიდია.',
            'actual_quantity.min' => 'მიუთითეთ რაოდენობა.',
        ]);
        $order = $this->orderFor((int) $v['order_id']);
        $me = currentUser();
        if ($this->pendingCount($order) > 0) {
            return response()->json(['ok' => false, 'message' => 'ჯერ დაასრულეთ სიის ყველა პროდუქტის დათვლა.'], 422);
        }
        if ($this->inOrder($order, (int) $v['product_id'])) {
            return response()->json(['ok' => false, 'message' => 'ეს პროდუქტი შეკვეთის სიაშია — დათვალეთ იქ.'], 422);
        }
        if (OrderDetail::where('order_id', $order->id)->where('product_id', $v['product_id'])->where('status', 'extra')->exists()) {
            return response()->json(['ok' => false, 'message' => 'ეს ნივთი ამ შეკვეთაზე უკვე დაფიქსირებულია.'], 422);
        }
        $product = Product::findOrFail((int) $v['product_id']);
        $stored = [];
        try {
            $disc = DB::transaction(function () use ($request, $v, $order, $me, $product, &$stored) {
                $detail = new OrderDetail();
                $detail->order_id = $order->id;
                $detail->product_id = $product->id;
                $detail->quantity = 0;
                $detail->base_price = (float) ($product->sale_price ?? 0);
                $detail->total_price = 0;
                $detail->status = 'extra';
                $detail->new_quantity = (int) $v['actual_quantity'];
                $detail->user_finished_at = Carbon::now();
                $detail->user_id = $me->id;
                $detail->save();

                $disc = OrderDiscrepancy::create([
                    'order_id' => $order->id,
                    'order_detail_id' => $detail->id,
                    'product_id' => $product->id,
                    'sender_stock_id' => $order->stock_id,
                    'receiver_stock_id' => $order->admin_stock_id,
                    'sender_user_id' => null,
                    'receiver_user_id' => $me->id,
                    'reported_by' => $me->id,
                    'expected_quantity' => 0,
                    'actual_quantity' => (int) $v['actual_quantity'],
                    'attempt_count' => 0,
                    'comment' => $v['comment'] ?? null,
                    'status' => 'pending',
                ]);
                foreach ($request->file('photos', []) as $photo) {
                    $path = $photo->store('order-discrepancies/' . $disc->id, 'public');
                    if ($path === false) {
                        throw new \RuntimeException('ფოტოს შენახვა ვერ მოხერხდა.');
                    }
                    $stored[] = $path;
                    $disc->photos()->create(['path' => $path]);
                }
                return $disc;
            });
        } catch (Throwable $e) {
            foreach ($stored as $p) {
                Storage::disk('public')->delete($p);
            }
            report($e);
            return response()->json(['ok' => false, 'message' => 'დაფიქსირება ვერ მოხერხდა — სცადეთ ხელახლა.'], 500);
        }
        return response()->json(['ok' => true, 'id' => $disc->id, 'message' => 'დაფიქსირდა. ადმინი განიხილავს უზუსტობებში.']);
    }
}
