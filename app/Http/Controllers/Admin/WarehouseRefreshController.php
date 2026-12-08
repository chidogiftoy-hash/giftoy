<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Stock;
use App\Services\InfinatiIntegrationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class WarehouseRefreshController extends Controller
{
    public function __invoke(Request $request, InfinatiIntegrationService $service)
    {
        $data = $request->validate([
            'scope' => 'required|in:mine,receiver',
            'stock_id' => 'required|integer',
            'run' => 'nullable|uuid',
            'cursor' => 'required_with:run|integer|min:0',
        ]);
        $stock = Stock::where('infinati_stock_id', $data['stock_id'])
            ->when($data['scope'] === 'mine',
                fn ($query) => $query->whereKey(currentUser()->stock_id),
                fn ($query) => $query->where('is_published', 1))
            ->firstOrFail();
        $stockId = $stock->infinati_stock_id;
        $key = 'product-warehouse-refresh.'.$stockId;
        $cache = Cache::store('file');
        $lock = $cache->lock($key.'.lock', 120);
        if (!$lock->get()) {
            return response()->json(['busy' => true], 409);
        }
        try {
            $state = $cache->get($key);
            $catalog = Product::where('is_hidden', 0)->whereNotNull('product_id');
            if (empty($data['run'])) {
                if (!$state || $state['done']) {
                    $last = (int) (clone $catalog)->max('id');
                    $state = [
                        'run' => (string) Str::uuid(), 'cursor' => 0, 'last' => $last,
                        'total' => $catalog->where('id', '<=', $last)->count(),
                        'checked' => 0, 'updated' => 0, 'failed' => 0, 'done' => !$last,
                    ];
                    $cache->put($key, $state, now()->addDay());
                }
                return response()->json($state);
            }
            abort_unless($state && $state['run'] === $data['run'], 409);
            if ($state['done'] || $state['cursor'] !== (int) $data['cursor']) {
                return response()->json($state);
            }
            $items = $catalog->whereBetween('id', [$state['cursor'] + 1, $state['last']])
                ->orderBy('id')->limit(12)->get(['id', 'product_id']);
            $started = microtime(true);
            foreach ($items as $product) {
                // The integration returns all warehouse balances for one external product ID.
                $response = $service->getProductStocks($product->product_id);
                $response->throw();
                $balances = $response->json('Result');
                if (!is_array($balances) || !array_is_list($balances)
                    || $response->json('Success') === false || $response->json('Error')) {
                    return response()->json(['message' => 'ნაშთების მიღება ვერ მოხერხდა.', 'progress' => $state], 502);
                }
                $refreshed = $this->saveBalance($product->id, $stockId, $balances);
                $state['updated'] += (int) ($refreshed === true);
                $state['failed'] += (int) ($refreshed === null);
                $state['checked']++;
                $state['cursor'] = (int) $product->id;
                $cache->put($key, $state, now()->addDay());
                if (microtime(true) - $started >= 2) {
                    break;
                }
            }
            $state['done'] = $items->isEmpty() || $state['cursor'] >= $state['last'];
            $cache->put($key, $state, now()->addDay());
            return response()->json($state);
        } finally {
            $lock->release();
        }
    }

    private function saveBalance($productId, $stockId, array $balances): ?bool
    {
        $matches = [];
        foreach ($balances as $balance) {
            if (!is_array($balance) || !isset($balance['StockID']) || !is_numeric($balance['Saldo'] ?? null)) {
                return null;
            }
            if ((string) $balance['StockID'] === (string) $stockId) {
                $matches[] = $balance;
            }
        }
        // One product may have multiple accounting records. Never overwrite them with a partial balance.
        if (count($matches) > 1) {
            return null;
        }
        return DB::transaction(function () use ($stockId, $productId, $matches) {
            $keys = ['stock_id' => $stockId, 'product_id' => $productId];
            $rows = ProductStock::where($keys)->lockForUpdate()->limit(2)->get();
            if ($rows->count() > 1) {
                return null;
            }
            if (!$matches && $rows->isEmpty()) {
                return false;
            }
            $row = $rows->first() ?? new ProductStock($keys);
            $row->quantity = $matches[0]['Saldo'] ?? 0;
            if (isset($matches[0]['GoodsAccID'])) {
                $row->product_acc_id = $matches[0]['GoodsAccID'];
            }
            $row->updated_at = now();
            $row->save();
            return true;
        }, 3);
    }
}
