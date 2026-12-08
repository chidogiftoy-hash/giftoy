<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\SubCategory;
use App\Models\Product;
use App\Models\Order;
use App\Models\OrderDetail;
use App\Models\ProductStock;
use App\Models\ProductStocksInventory;
use App\Models\ProductStockInventoryLog;
use App\Models\Image;
use App\Models\Stock;
use App\Models\Language;
use App\Models\File;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\View\View;
use Carbon\Carbon;
use ImageIntervention;
use App\Services\InfinatiIntegrationService;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\ProductExport;
use App\Exports\InventoryDifferenceExport;

class AdminProductController extends Controller
{
    private const SALES_STORES_FILE = 'app/product-sales-stores.json';
    private const BALANCE_SOURCES_FILE = 'app/product-balance-sources.json';
    private const STORE_SETTINGS_FILE = 'app/product-store-settings.json';

    private function storeSelections(): array
    {
        $read = static fn ($path) => json_decode(file_get_contents(storage_path($path)), true, 512, JSON_THROW_ON_ERROR);
        if (is_file(storage_path(self::STORE_SETTINGS_FILE))) {
            return $read(self::STORE_SETTINGS_FILE);
        }
        return [
            'sales' => is_file(storage_path(self::SALES_STORES_FILE)) ? $read(self::SALES_STORES_FILE) : null,
            'balance' => is_file(storage_path(self::BALANCE_SOURCES_FILE)) ? $read(self::BALANCE_SOURCES_FILE) : null,
        ];
    }

    private function salesStoreOptions()
    {
        return Stock::query()->orderBy('title')->get(['id', 'title', 'infinati_stock_id', 'is_published'])
            ->unique(fn ($stock) => $stock->infinati_stock_id ?? 'local-'.$stock->id)->values();
    }

    private function selectedSalesStores($options, ?array $ids)
    {
        $options = $options->whereNotNull('infinati_stock_id')->unique('infinati_stock_id');
        if ($ids === null) {
            return $options->where('is_published', 1);
        }
        return $options->whereIn('infinati_stock_id', $ids);
    }

    public function saveSalesStores(Request $request): JsonResponse
    {
        abort_unless(currentUser()->hasRole('ადმინისტრატორი'), 403);
        $idRules = ['required', 'integer', 'distinct', 'exists:stocks,infinati_stock_id'];
        if ($request->has('ids')) {
            $data = $request->validate([
                'scope' => ['sometimes', 'in:sales,balance'], 'all_sources' => ['sometimes', 'boolean'],
                'ids' => ['present', 'array'], 'ids.*' => $idRules,
            ]);
            $scope = $data['scope'] ?? 'sales';
            $changes = [$scope => $scope === 'balance' && $request->boolean('all_sources') ? null : $data['ids']];
        } else {
            $changes = $request->validate([
                'sales' => ['sometimes', 'array'], 'sales.*' => $idRules,
                'balance' => ['sometimes', 'nullable', 'array'], 'balance.*' => $idRules,
                'levels' => ['sometimes', 'array'],
                'levels.*' => ['array:store,level'],
                'levels.*.store' => ['required', 'integer', 'distinct', 'exists:stocks,id'],
                'levels.*.level' => ['present', 'nullable', 'integer', 'between:1,5'],
            ]);
        }
        if ($changes) {
            \Illuminate\Support\Facades\Cache::store('file')->lock('product-store-settings-write', 10)->block(5, function () use ($changes) {
                $settings = $this->storeSelections();
                foreach ($changes['levels'] ?? [] as $item) {
                    $settings['levels'][$item['store']] = $item['level'] === null ? null : (int) $item['level'];
                }
                unset($changes['levels']);
                $settings = array_replace($settings, $changes);
                \Illuminate\Support\Facades\File::replace(storage_path(self::STORE_SETTINGS_FILE), json_encode($settings, JSON_THROW_ON_ERROR));
            });
        }
        return response()->json(['saved' => true]);
    }

    public function index(): View
    {
		$stocks = Stock::where('is_published',1)->get();
		$categories = Category::all();
        $storeOptions = $this->salesStoreOptions();
        $settings = $this->storeSelections();
        $selectedStoreIds = $this->selectedSalesStores($storeOptions, $settings['sales'])->pluck('infinati_stock_id');
        $balanceIds = $settings['balance'];
        $storeLevels = $settings['levels'] ?? [];
        return view('admin.pages.products.index',compact('stocks','categories','storeOptions','selectedStoreIds','balanceIds','storeLevels'));
    }

    public function myProductStocks()
    {
        $stock = Stock::find(currentUser()->stock_id);
        $productStocksInventories = ProductStocksInventory::where('date',Carbon::today())->pluck('product_id')->all();
        $products = Product::query()->where('is_hidden',0)->whereIn('product_id',$productStocksInventories)->whereHas('product_stocks',function ($q) use($stock){
            return $q->where('stock_id',$stock->infinati_stock_id);
        })->get();
//        return $products;
        return view('admin.pages.products.my_product_stocks',compact('products'));
    }

    public function deleteFile(Request $request): JsonResponse
    {
        try {
            $file = File::findOrFail($request->id);
            $filePath = public_path().'/'.$file->file;
            
            $file->delete();
            return jsonResponse(['status' => 1]);
        } catch (\Exception $exception){
            return jsonResponse(['status' => 0,'ex' => $exception->getMessage()]);
        }
    }


    public function productStockInventories()
    {
        $date = request('date') ?? Carbon::today()->format('Y-m-d');

        /*
         * ბოლო 30 დღის დასაწყისი
         *
         * მაგალითად:
         * დღეს თუ არის 2026-08-12,
         * ჩაითვლება 2026-07-14-ის შემდეგ აღწერილები.
         *
         * იგივე ლოგიკაა რაც getMyProductsForAjax()-ში.
         */
        $fromDate = Carbon::today()->subDays(30);

        /*
         * ყველა საწყობი, რომელსაც ბოლო 30 დღის განმავლობაში
         * მინიმუმ ერთი აღწერა მაინც აქვს.
         */
        $stockIds = ProductStocksInventory::query()
            ->whereDate('date', '>', $fromDate)
            ->distinct()
            ->pluck('stock_id');

        $stocks = Stock::query()
            ->where('is_published',1)->orderBy('title','asc')
            ->get();

        $results = [];

        $totals = [
            'total' => 0,
            'described' => 0,
            'correct' => 0,
            'incorrect' => 0,
            'not_described' => 0,
        ];

        foreach ($stocks as $stock) {

            $stockId = $stock->infinati_stock_id;

            /*
             * ==========================================================
             * 1. ამ საწყობში არსებული ყველა აქტიური პროდუქტი
             * ==========================================================
             */
            $baseProducts = Product::query()
                ->where('products.is_hidden', 0)
                ->whereHas('product_stocks', function ($query) use ($stockId) {
                    $query->where('stock_id', $stockId);
                });

            $totalProducts = (clone $baseProducts)->count();


            /*
             * ==========================================================
             * 2. ბოლო 30 დღეში აღწერილი პროდუქტის ID-ები
             * ==========================================================
             *
             * DISTINCT საჭიროა, რადგან ერთი პროდუქტი შესაძლოა
             * რამდენჯერმე იყოს აღწერილი.
             */
            $describedProductIds = ProductStocksInventory::query()
                ->where('stock_id', $stockId)
                ->whereDate('date', '>', $fromDate)
                ->distinct()
                ->pluck('product_id');


            /*
             * ==========================================================
             * 3. ბოლო 30 დღეში აღწერილი პროდუქტების რაოდენობა
             * ==========================================================
             */
            $described = Product::query()
                ->where('products.is_hidden', 0)
                ->whereHas('product_stocks', function ($query) use ($stockId) {
                    $query->where('stock_id', $stockId);
                })
                ->whereIn(
                    'products.product_id',
                    $describedProductIds
                )
                ->count();


            /*
             * ==========================================================
             * 4. თითო პროდუქტზე ბოლო აღწერის ID
             * ==========================================================
             *
             * ეს საჭიროა იმისთვის, რომ თუ ერთი პროდუქტი
             * ბოლო 30 დღეში რამდენჯერმე იყო აღწერილი,
             * correct / incorrect-ში მხოლოდ ბოლო აღწერა ჩაითვალოს.
             */
            $latestInventoryIds = ProductStocksInventory::query()
                ->selectRaw('MAX(id) as id')
                ->where('stock_id', $stockId)
                ->whereDate('date', '>', $fromDate)
                ->groupBy('product_id')
                ->pluck('id');


            /*
             * ==========================================================
             * 5. სწორად აღწერილი პროდუქტები
             * ==========================================================
             *
             * ვამოწმებთ მხოლოდ პროდუქტის ბოლო აღწერას.
             */
            $correctProductIds = ProductStocksInventory::query()
                ->whereIn('id', $latestInventoryIds)
                ->whereColumn('system_qty', 'actual_qty')
                ->pluck('product_id');

            $correct = Product::query()
                ->where('products.is_hidden', 0)
                ->whereHas('product_stocks', function ($query) use ($stockId) {
                    $query->where('stock_id', $stockId);
                })
                ->whereIn(
                    'products.product_id',
                    $correctProductIds
                )
                ->count();


            /*
             * ==========================================================
             * 6. არასწორად აღწერილი პროდუქტები
             * ==========================================================
             *
             * აქაც მხოლოდ ბოლო აღწერა მოწმდება.
             */
            $incorrectProductIds = ProductStocksInventory::query()
                ->whereIn('id', $latestInventoryIds)
                ->whereColumn('system_qty', '!=', 'actual_qty')
                ->pluck('product_id');

            $incorrect = Product::query()
                ->where('products.is_hidden', 0)
                ->whereHas('product_stocks', function ($query) use ($stockId) {
                    $query->where('stock_id', $stockId);
                })
                ->whereIn(
                    'products.product_id',
                    $incorrectProductIds
                )
                ->count();


            /*
             * ==========================================================
             * 7. ბოლო 30 დღეში საერთოდ არ აღწერილი პროდუქტები
             * ==========================================================
             *
             * ზუსტად იგივე პროდუქტებია, რაც მომხმარებელთან
             * getMyProductsForAjax()-ში უნდა გამოჩნდეს.
             */
            $notDescribed = Product::query()
                ->where('products.is_hidden', 0)
                ->whereHas('product_stocks', function ($query) use ($stockId) {
                    $query->where('stock_id', $stockId);
                })
                ->whereNotIn(
                    'products.product_id',
                    $describedProductIds
                )
                ->count();


            /*
             * ==========================================================
             * შედეგი
             * ==========================================================
             */
            $results[] = [
                'stock_id' => $stockId,

                'stock_name' => $stock->title
                    ?? 'საწყობი #' . $stockId,

                'total' => $totalProducts,

                'described' => $described,

                'correct' => $correct,

                'incorrect' => $incorrect,

                'not_described' => $notDescribed,
            ];


            /*
             * ==========================================================
             * საერთო ჯამები
             * ==========================================================
             */
            $totals['total'] += $totalProducts;
            $totals['described'] += $described;
            $totals['correct'] += $correct;
            $totals['incorrect'] += $incorrect;
            $totals['not_described'] += $notDescribed;
        }


        return view(
            'admin.pages.products.inventory_summary',
            compact(
                'results',
                'totals',
                'date'
            )
        );
    }

    public function returnAllIncorrectToInventory(Request $request)
    {
        $request->validate([
            'stock_id' => ['required', 'integer'],
            'date' => ['nullable', 'date'],
        ]);

        $date = $request->date ?? Carbon::today()->format('Y-m-d');

        /*
         * ბოლო 30 დღის დასაწყისი
         */
        $fromDate = Carbon::today()->subDays(30);

        return DB::transaction(function () use ($request, $date, $fromDate) {

            $inventories = ProductStocksInventory::query()
                ->where('stock_id', $request->stock_id)

                /*
                 * ბოლო 30 დღის ჩანაწერები
                 */
                ->whereDate('date', '>', $fromDate)

                /*
                 * უკვე აღწერილი
                 */
                ->whereNotNull('actual_qty')

                /*
                 * არასწორი რაოდენობა
                 */
                ->whereColumn('actual_qty', '!=', 'system_qty')

                ->get();

            if ($inventories->isEmpty()) {
                return response()->json([
                    'status' => false,
                    'message' => 'არასწორი პროდუქცია ვერ მოიძებნა.'
                ], 404);
            }

            $count = 0;

            foreach ($inventories as $inventory) {

                /*
                 * დაბრუნებამდე არსებული მონაცემები
                 */
                $snapshot = [
                    'id' => $inventory->id,
                    'product_id' => $inventory->product_id,
                    'stock_id' => $inventory->stock_id,

                    'system_qty' => $inventory->system_qty,
                    'actual_qty' => $inventory->actual_qty,

                    'user_id' => $inventory->user_id,

                    'date' => $inventory->date,

                    'created_at' => $inventory->created_at?->toDateTimeString(),
                    'updated_at' => $inventory->updated_at?->toDateTimeString(),
                ];

                /*
                 * ბოლო აქტიური Log
                 */


                /*
                 * თუ Log არ არსებობს
                 */


                    $log = ProductStockInventoryLog::create([

                        'product_id' => $inventory->product_id,
                        'stock_id' => $inventory->stock_id,

                        'described_by' => $inventory->user_id,
                        'date' => $inventory->date,

                        'system_qty' => $inventory->system_qty,
                        'actual_qty' => $inventory->actual_qty,

                        'described_at' => $inventory->updated_at,

                        'data' => $snapshot,
                    ]);


                /*
                 * დაბრუნების ისტორია
                 */
                $log->update([
                    'returned_by' => auth()->id(),
                    'returned_at' => now(),

                    'data' => array_merge(
                        $log->data ?? [],
                        [
                            'before_return' => $snapshot,
                            'bulk_return' => true,
                        ]
                    )
                ]);

                /*
                 * ისევ ასაღწერში დაბრუნება
                 */
                $inventory->delete();

                $count++;
            }

            return response()->json([
                'status' => true,
                'message' => "{$count} არასწორი პროდუქტი წარმატებით დაბრუნდა ასაღწერში.",
                'count' => $count,
            ]);
        });
    }

    public function returnToInventory(Request $request)
    {
        $request->validate([
            'id' => ['required', 'integer'],
        ]);

        return DB::transaction(function () use ($request) {

            $inventory = ProductStocksInventory::find($request->id);

            if (!$inventory) {
                return response()->json([
                    'status' => false,
                    'message' => 'ინვენტარიზაციის ჩანაწერი ვერ მოიძებნა.'
                ], 404);
            }

            /*
             * დაბრუნებამდე არსებული მონაცემები აუცილებლად
             * შევინახოთ, რადგან ქვემოთ actual_qty = null გახდება.
             */
            $snapshot = [
                'id' => $inventory->id,
                'product_id' => $inventory->product_id,
                'stock_id' => $inventory->stock_id,

                'system_qty' => $inventory->system_qty,
                'actual_qty' => $inventory->actual_qty,

                'user_id' => $inventory->user_id,

                'created_at' => $inventory->created_at?->toDateTimeString(),
                'updated_at' => $inventory->updated_at?->toDateTimeString(),
            ];

            /*
             * ვეძებთ ბოლო აღწერის Log-ს.
             */
//            $log = ProductStockInventoryLog::where(
//                'inventory_id',
//                $inventory->id
//            )
//                ->whereNull('returned_at')
//                ->latest('id')
//                ->first();

            /*
             * თუ რაიმე მიზეზით Log არ არსებობს,
             * მაინც შევქმნათ, რომ ისტორია არ დაიკარგოს.
             */
//            if (!$log) {

                $log = ProductStockInventoryLog::create([
                    'product_id' => $inventory->product_id,
                    'stock_id' => $inventory->stock_id,

                    'described_by' => $inventory->user_id,
                    'date' => $inventory->date,

                    'system_qty' => $inventory->system_qty,
                    'actual_qty' => $inventory->actual_qty,

                    'described_at' => $inventory->updated_at,

                    'data' => $snapshot,
                ]);
//            }

            /*
             * ვინ დააბრუნა ასაღწერში
             */
            $log->update([
                'returned_by' => auth()->id(),
                'returned_at' => now(),

                // snapshot დაბრუნებამდე
                'data' => array_merge(
                    $log->data ?? [],
                    [
                        'before_return' => $snapshot
                    ]
                )
            ]);

            /*
             * ისევ ასაღწერ მდგომარეობაში გადავიყვანოთ
             */
            $inventory->delete();

            return response()->json([
                'status' => true,
                'message' => 'პროდუქცია წარმატებით დაბრუნდა ასაღწერში.'
            ]);
        });
    }

    public function inventoryLogs(Request $request)
    {
        $request->validate([
            'product_id' => ['required', 'integer'],
            'stock_id' => ['required', 'integer'],
        ]);

        $logs = ProductStockInventoryLog::query()
            ->where('product_id', $request->product_id)
            ->where('stock_id', $request->stock_id)
            ->with([
                'describedUser:id,name,surname',
                'returnedUser:id,name,surname',
            ])
            ->latest('id')
            ->get();

        return response()->json([
            'status' => true,
            'logs' => $logs,
        ]);
    }

    private function getInventoryProducts($stockId)
    {
        $fromDate = Carbon::today()->subDays(30);

        $latestInventoryIds = ProductStocksInventory::query()
            ->selectRaw('MAX(id) as id')
            ->where('stock_id', $stockId)
            ->whereDate('date', '>', $fromDate)
            ->groupBy('product_id')
            ->pluck('id');

        return Product::query()
            ->where('products.is_hidden', 0)

            ->where(function ($query) use ($stockId) {

                $query->whereHas('product_stocks', function ($q) use ($stockId) {
                    $q->where('stock_id', $stockId);
                })

                    ->orWhereIn(
                        'products.product_id',
                        ProductStocksInventory::query()
                            ->where('stock_id', $stockId)
                            ->select('product_id')
                    );
            })

            ->leftJoin(
                'product_stocks_inventories as psi',
                function ($join) use ($latestInventoryIds) {

                    $join->on(
                        'psi.product_id',
                        '=',
                        'products.product_id'
                    )
                        ->whereIn(
                            'psi.id',
                            $latestInventoryIds
                        );
                }
            )

            ->leftJoin(
                'users as u',
                'u.id',
                '=',
                'psi.user_id'
            )

            ->leftJoin(
                'stocks as s',
                's.id',
                '=',
                'u.stock_id'
            )

            ->select([
                'products.product_id',
                'products.barcode',
                'products.title',
                'products.img',

                'psi.system_qty',
                'psi.actual_qty',

                'psi.id as inventory_id',
                'psi.date as inventory_date',
                'psi.created_at',

                's.address as stock_address',
                'u.tel as user_tel',

                DB::raw("
                CONCAT(
                    COALESCE(u.name, ''),
                    ' ',
                    COALESCE(u.surname, '')
                ) as user_name
            ")
            ])

            ->get()

            ->map(function ($product) {

                if (!$product->inventory_id) {

                    $product->status = 'not_described';

                    $product->difference = null;

                } else {

                    $product->difference =
                        (float) $product->actual_qty -
                        (float) $product->system_qty;

                    if ((float) $product->system_qty ===
                        (float) $product->actual_qty) {

                        $product->status = 'correct';

                    } else {

                        $product->status = 'incorrect';
                    }
                }

                return $product;
            });
    }

    public function inventoryExcessExport(Request $request, $stockId)
    {
        $stock = Stock::where(
            'infinati_stock_id',
            $stockId
        )->firstOrFail();

        // ცხრილიდან გამოგზავნილი გაფილტრული ID-ები
        $productIds = json_decode(
            $request->input('product_ids', '[]'),
            true
        );

        if (!is_array($productIds)) {
            abort(422, 'არასწორი ფილტრი');
        }

        $products = $this
            ->getInventoryProducts($stockId)
            ->filter(function ($product) use ($productIds, $request) {

                // მხოლოდ მეტობის პროდუქცია
                if ($product->difference === null || $product->difference <= 0) {
                    return false;
                }

                // POST მოთხოვნისას მხოლოდ არჩეული პროდუქტები
                if ($request->isMethod('post')) {
                    return in_array(
                        (string) $product->product_id,
                        array_map('strval', $productIds),
                        true
                    );
                }

                return true;
            })
            ->values();

        $fileName =
            'inventory-excess-' .
            $stockId . '-' .
            now()->format('Y-m-d') .
            '.xlsx';

        return Excel::download(
            new InventoryDifferenceExport($products),
            $fileName
        );
    }
    public function inventoryShortageExport(Request $request, $stockId)
    {
        $stock = Stock::where(
            'infinati_stock_id',
            $stockId
        )->firstOrFail();

        // ცხრილიდან გამოგზავნილი გაფილტრული პროდუქტების ID-ები
        $productIds = json_decode(
            $request->input('product_ids', '[]'),
            true
        );

        if (!is_array($productIds)) {
            abort(422, 'არასწორი ფილტრი');
        }

        $productIds = array_map('strval', $productIds);

        $products = $this
            ->getInventoryProducts($stockId)
            ->filter(function ($product) use ($productIds, $request) {

                // მხოლოდ ნაკლებობის პროდუქცია
                if (
                    $product->difference === null ||
                    $product->difference >= 0
                ) {
                    return false;
                }

                // POST მოთხოვნისას მხოლოდ გაფილტრული პროდუქცია
                if ($request->isMethod('post')) {
                    return in_array(
                        (string) $product->product_id,
                        $productIds,
                        true
                    );
                }

                return true;
            })
            ->values();

        $fileName =
            'inventory-shortage-' .
            $stockId . '-' .
            now()->format('Y-m-d') .
            '.xlsx';

        return Excel::download(
            new InventoryDifferenceExport($products),
            $fileName
        );
    }
    public function stockDetails($stockId, Request $request)
    {
        $date = $request->date ?? now()->format('Y-m-d');

        $stock = Stock::where(
            'infinati_stock_id',
            $stockId
        )->first();

        $products = $this->getInventoryProducts($stockId);

        $statistics = [

            'total' => $products->count(),

            'described' => $products
                ->whereNotNull('inventory_id')
                ->count(),

            'correct' => $products
                ->where('status', 'correct')
                ->count(),

            'incorrect' => $products
                ->where('status', 'incorrect')
                ->count(),

            'not_described' => $products
                ->where('status', 'not_described')
                ->count(),

            // ფაქტიური რაოდენობა მეტია სისტემურზე
            'excess' => $products
                ->filter(function ($product) {
                    return $product->difference !== null
                        && $product->difference > 0;
                })
                ->count(),

            // ფაქტიური რაოდენობა ნაკლებია სისტემურზე
            'shortage' => $products
                ->filter(function ($product) {
                    return $product->difference !== null
                        && $product->difference < 0;
                })
                ->count(),
        ];

        return view(
            'admin.pages.products.stocks_detail',
            compact(
                'products',
                'stockId',
                'stock',
                'date',
                'statistics'
            )
        );
    }

//    public function getMyProductsForAjax(Request $request): JsonResponse
//    {
//        $stock = Stock::find(currentUser()->stock_id);
//        $productStocksInventories = ProductStocksInventory::where('stock_id',$stock->infinati_stock_id)->where('date',Carbon::today())->pluck('product_id')->all();
//        $products = Product::query()->where('is_hidden',0)->whereNotIn('product_id',$productStocksInventories)->whereHas('product_stocks',function ($q) use($stock){
//            return $q->where('stock_id',$stock->infinati_stock_id);
//        });
//        if($request->code){
//            $products = $products->where('barcode',$request->code);
//        }
//        $products = $products->latest();
//        return Datatables()->of($products)
//            ->addIndexColumn()
//            ->addColumn('product_counts', function ($data) use ($request) {
//                if($request->stock_id){
//                    return $data->product_stocks()
//                        ->where('stock_id', $request->stock_id)
//                        ->sum('quantity');
//                }
//
//                return $data->product_stocks()->sum('quantity');
//            })
//            ->addColumn('formatted_img', function ($data) {
//                $html = '';
//                if($data->img){
//                    $html = '<img src="'.$data->get_image.'" style="width:100px">';
//                }
//                return $html;
//            })
//
//            ->addColumn('min_qty_input', function ($data) {
//                return '
//<div class="d-flex align-items-center gap-2">
//    <input type="number"
//           class="form-control qty-input"
//           data-id="'.$data->id.'"
//           value=""
//           style="width:80px;">
//
//    <button type="button"
//            class="btn btn-success btn-save-qty"
//            data-id="'.$data->id.'">
//        <i class="bi bi-check-lg"></i>
//    </button>
//</div>';
//            })
//            ->addColumn('formatted_barcodes', function ($data) {
//                $html = $data->barcode.'<br><br>'.$data->barcodes;
//                return $html;
//            })
//            ->rawColumns(['seo_status','formatted_status', 'action','formatted_img','min_qty_input','levels','formatted_barcodes'])
//            ->make(true);
//    }

    public function getMyProductsForAjax(Request $request): JsonResponse
    {
        $stock = Stock::findOrFail(currentUser()->stock_id);

        /*
         * ბოლო 30 დღის განმავლობაში აღწერილი პროდუქტები.
         *
         * მაგალითად:
         * თუ პროდუქტი აღწერილია 2026-08-05-ში,
         * მისი ხელახლა აღწერა შესაძლებელი იქნება 2026-09-04-დან.
         */

        $blockedProductIds = ProductStocksInventory::query()
            ->where('stock_id', $stock->infinati_stock_id)
            ->whereDate('date', '>', Carbon::today()->subDays(30))
            ->pluck('product_id');
        $stockId = $stock->infinati_stock_id;
        $products = Product::query()
            ->where('products.is_hidden', 0)
            ->whereNotIn('products.product_id', $blockedProductIds)
            ->where(function ($query) use ($stockId) {

                $query->whereHas('product_stocks', function ($q) use ($stockId) {
                    $q->where('stock_id', $stockId);
                })

                    ->orWhereIn(
                        'products.product_id',
                        ProductStocksInventory::query()
                            ->where('stock_id', $stockId)
                            ->select('product_id')
                    );
            });

        if ($request->filled('code')) {
            $code = trim($request->code);

            $products->where(function ($query) use ($code) {
                $query->where('barcode', $code)
                    ->orWhere('barcodes', 'like', '%' . $code . '%');
            });
        }

        $products->latest('products.id');

        return Datatables()->of($products)
            ->addIndexColumn()
            // საკუთარი ძიება: სახელის ნაწილი, კოდი, რამდენიმე სიტყვა, ლათინურით აკრეფილი ქართული
            ->filter(function ($query) use ($request) {
                $term = trim((string) $request->input('search.value'));
                if ($term !== '') {
                    $query->gmSearch($term);
                }
            }, false)

            ->addColumn('product_counts', function ($product) use ($stock) {
                return $product->product_stocks()
                    ->where('stock_id', $stock->infinati_stock_id)
                    ->sum('quantity');
            })

            ->addColumn('formatted_img', function ($product) {
                if (!$product->img) {
                    return '';
                }

                return '<img
                        src="' . e($product->get_image) . '"
                        alt="' . e($product->title) . '"
                        style="width:100px; height:100px; object-fit:contain;"
                    >';
            })

            ->addColumn('min_qty_input', function ($product) {
                return '
                <div class="d-flex align-items-center gap-2 qty-wrapper">
                    <input
                        type="number"
                        class="form-control qty-input"
                        data-id="' . $product->id . '"
                        value=""
                        min="0"
                        step="1"
                        style="width:100px;"
                    >

                    <button
                        type="button"
                        class="btn btn-success btn-save-qty"
                        data-id="' . $product->id . '"
                    >
                        <i class="bi bi-check-lg"></i>
                    </button>
                </div>
            ';
            })

            ->addColumn('formatted_barcodes', function ($product) {
                return e($product->barcode)
                    . '<br><br>'
                    . e($product->barcodes);
            })

            ->rawColumns([
                'formatted_img',
                'min_qty_input',
                'formatted_barcodes',
            ])

            ->make(true);
    }

    public function getProductsForAjax(Request $request): JsonResponse
    {
        $products = Product::query()->where('is_hidden',0);
		if($request->title){
            $products = $products->where('title','LIKE',"%{$request->title}%");
        }
        if($request->code){
            $products = $products->where('barcode',$request->code);
        }
		if($request->price){
            $products = $products->where('price',$request->price);
        }
        if($request->is_photo == 1){
            $products = $products->whereNotNull('img');
        }
        if($request->is_photo == 2){
            $products = $products->whereNull('img');
        }
		if($request->is_min_qty == 1){
            $products = $products->whereNotNull('min_quantity');
        }
        if($request->is_min_qty == 2){
            $products = $products->whereNull('min_quantity');
        }
		if($request->is_seo == 1){
            $products = $products->whereNotNull('meta_title')->whereNotNull('meta_description')->whereNotNull('meta_keywords');
        }
        if($request->is_seo == 2){
            $products = $products->whereNull('meta_title')->whereNull('meta_description')->whereNull('meta_keywords');
        }
		if($request->quantity_from || $request->quantity_to){
		    $products = $products->whereHas('product_stocks', function($q) use ($request){

		        $q->selectRaw('product_id, SUM(quantity) as total_quantity')
		          ->groupBy('product_id');

				if($request->from_stock_id){
					$q->where('stock_id',$request->from_stock_id);
				}
		        if($request->quantity_from){
		            $q->havingRaw('SUM(quantity) >= ?', [$request->quantity_from]);
		        }

		        if($request->quantity_to){
		            $q->havingRaw('SUM(quantity) <= ?', [$request->quantity_to]);
		        }
		    });
		}


		if($request->stock_id){
		    $stockSub = DB::table('product_stocks')
    ->select('product_stocks.product_id', DB::raw('SUM(quantity) as total_quantity'))
    ->where('stock_id', $request->stock_id)
    ->groupBy('product_stocks.product_id');

$products = $products->leftJoinSub($stockSub, 'stock_sum', function ($join) {
        $join->on('products.id', '=', 'stock_sum.product_id');
    })
    ->where(function ($q) {
        $q->whereRaw('stock_sum.total_quantity <= products.min_quantity')
          ->orWhereNull('stock_sum.total_quantity'); // 🔥 ეს ამატებს იმ პროდუქტებსაც, რაც საერთოდ არ არის საწყობში
    })
    ->select('products.*');
		}
		if($request->level_id){
            $products = $products->where('qty_level_'.$request->level_id,'>',0);
        }
		if($request->category_id){
            $products = $products->whereIn('category_id',$request->category_id);
        }
        $settings = $this->storeSelections();
        $balanceIds = $settings['balance'];
        $products->withSum([
            'product_stocks as product_counts' => function ($query) use ($balanceIds) {
                if ($balanceIds !== null) {
                    $query->whereIn('stock_id', $balanceIds);
                }
            },
        ], 'quantity');

        $storeOptions = $this->salesStoreOptions();
        $salesStores = $this->selectedSalesStores($storeOptions, $settings['sales'])->pluck('title', 'infinati_stock_id');
        $positiveStoreBalances = function ($query) use ($salesStores) {
            $query->select('product_id', 'stock_id')->whereIn('stock_id', $salesStores->keys())
                ->groupBy('product_id', 'stock_id')->havingRaw('SUM(quantity) > 0');
            return $query;
        };
        $products->with(['product_stocks' => $positiveStoreBalances]);
        $stockedStoreCount = DB::query()
            ->fromSub($positiveStoreBalances(ProductStock::query()), 'positive_balances')
            ->whereColumn('positive_balances.product_id', 'products.id')
            ->selectRaw('COUNT(*)');

        // ჩემი საწყობის ნაშთი (2026-12-07): შესული მომხმარებლის საწყობი (users.stock_id → stocks.infinati_stock_id)
        $myStockId = optional(currentUser()->stock)->infinati_stock_id;
        if ($myStockId) {
            $products->withSum([
                'product_stocks as my_count' => function ($query) use ($myStockId) {
                    $query->where('stock_id', $myStockId);
                },
            ], 'quantity');
        }

        return Datatables()->of($products)
            ->with('salesStores', $salesStores)
            ->with('warehouseTotal', $storeOptions->count())
            ->addColumn('stocked_store_ids', fn ($product) => $product->product_stocks->pluck('stock_id')->values()->all())
            ->removeColumn('product_stocks')
            ->addIndexColumn()
            ->editColumn('product_counts', function ($product) {
                return $product->product_counts ?? 0;
            })
            ->addColumn('my_count', function ($product) use ($myStockId) {
                return $myStockId ? ($product->my_count ?? 0) : null;
            })
            ->orderColumn('product_counts', function ($query, $direction) {
                $query->orderByRaw('COALESCE(product_counts, 0) ' . ($direction === 'desc' ? 'DESC' : 'ASC'));
            })
            ->orderColumn('stocked_store_count', function ($query, $direction) use ($stockedStoreCount) {
                $query->orderBy($stockedStoreCount, $direction);
            })
            ->orderColumn('missing_store_count', function ($query, $direction) use ($stockedStoreCount) {
                // Every product uses the same selected stores, so missing counts sort in reverse.
                $query->orderBy($stockedStoreCount, $direction === 'desc' ? 'asc' : 'desc');
            })
            ->addColumn('seo_status', function ($data) {
                $html = '<i style="font-size:21px; color:red" class="fa fa-times"></i>';
                if($data->meta_title && $data->meta_description && $data->meta_keywords){
                    $html = '<i style="font-size:21px; color:green" class="fa fa-check"></i>';
                }
                return $html;
            })
			->addColumn('min_qty_input', function ($data) {
			    return '<input type="number"
			                    class="form-control qty-input"
			                    data-id="'.$data->id.'"
			                    value="'.$data->min_quantity.'"
			                    style="width:80px;">';
			})
			->addColumn('levels', function ($data) use($request) {
				if($request->level_id){
					$field = 'qty_level_' . $request->level_id;

					return $data->$field;
					// return $request->qty_level_
				}
			    return '
			        <div style="display:flex; gap:5px;">
			            <input type="number" class="level-input" data-id="'.$data->id.'" data-level="1" value="'.$data->qty_level_1.'" placeholder="L1" style="width:60px;">
			            <input type="number" class="level-input" data-id="'.$data->id.'" data-level="2" value="'.$data->qty_level_2.'" placeholder="L2" style="width:60px;">
			            <input type="number" class="level-input" data-id="'.$data->id.'" data-level="3" value="'.$data->qty_level_3.'" placeholder="L3" style="width:60px;">
					   	<input type="number" class="level-input" data-id="'.$data->id.'" data-level="4" value="'.$data->qty_level_4.'" placeholder="L4" style="width:60px;">
			  			<input type="number" class="level-input" data-id="'.$data->id.'" data-level="5" value="'.$data->qty_level_5.'" placeholder="L5" style="width:60px;">
			        </div>
			    ';
			})
            ->addColumn('formatted_img', function ($data) {
                $html = '';
                if($data->img){
                    $html = '<img src="'.$data->get_image.'" style="width:100px">';
                }
                return $html;
            })
            ->addColumn('formatted_barcodes', function ($data) {
                $html = $data->barcode.'<br><br>'.$data->barcodes;
                return $html;
            })
            ->addColumn('action', function ($data) {
//                $html = '';
                $html = $btn = '';
                $html = $btn .= ' <a class="btn btn-primary shadow btn-xs sharp mr-1 product-show" data-bs-toggle="tooltip" data-bs-placement="top" title="დათვალიერება" data-id="'.$data->id.'" href="javascript:void(0)"><i class="fa fa-eye"></i></a>';
                $html = $btn .= ' <a class="btn btn-primary shadow btn-xs sharp mr-1" data-bs-toggle="tooltip" data-bs-placement="top" title="რედაქტირება" href="'.route('admin.products.edit',$data->id).'"><i class="fa fa-edit"></i></a>';
                $html = $btn .= ' <a class="btn btn-primary shadow btn-xs sharp mr-1" data-bs-toggle="tooltip" data-bs-placement="top" title="რედაქტირება" href="'.route('admin.products.edit.files',$data->id).'"><i class="fa fa-file"></i></a>';
                if($data->is_hot_offer == 1){
                    $html .= $btn = ' <a class="btn btn-danger shadow btn-xs sharp mr-1 hot_offer" data-id='.$data->id.' href="javascript:void(0)" data-bs-toggle="tooltip" data-bs-placement="top" title="ცხელი შეთავაზებიდან წაშლა" ><i class="fa fa-times"></i></a>';
                }else{
                    $html .= $btn = ' <a class="btn btn-success shadow btn-xs sharp mr-1 hot_offer" data-id='.$data->id.' href="javascript:void(0)" data-bs-toggle="tooltip" data-bs-placement="top" title="ცხელ შეთავაზებაში დამატება" ><i class="fa fa-check" ></i></a>';
                }
                if($data->img_verified == 0){
                    $html .= $btn = ' <a class="btn btn-success shadow btn-xs sharp mr-1" onclick="imgVerify('.$data->id.')" href="javascript:void(0)" data-bs-toggle="tooltip" data-bs-placement="top" title="ფოტოს დადასტურება" ><i class="fa fa-image"></i></a>';
                }


                return $html;
            })
            ->rawColumns(['seo_status','formatted_status', 'action','formatted_img','min_qty_input','levels','formatted_barcodes'])
            ->make(true);
    }

	public function updateMinQuantity(Request $request)
	{
	    $product = Product::find($request->id);

	    if(!$product){
	        return response()->json(['status' => false]);
	    }

	    $product->min_quantity = $request->qty;
	    $product->save();

	    return response()->json(['status' => true,'barcode' => $product->barcode]);
	}

    public function updateInventoryQuantity(Request $request)
    {
        $product = Product::find($request->id);
        $inventory = ProductStocksInventory::firstOrCreate([
            'stock_id' => currentUser()->stock->infinati_stock_id,
            'product_id' => $product->product_id,
            'date' => Carbon::today(),
        ], [
            'system_qty' => $product->product_stocks()
                ->where('stock_id', currentUser()->stock->infinati_stock_id)
                ->sum('quantity'),
            'actual_qty' => $request->qty ?? 0,
            'user_id' => currentUser()->id
        ]);

        $log = ProductStockInventoryLog::create([
            'product_id' => $inventory->product_id,
            'stock_id' => $inventory->stock_id,

            'described_by' => $inventory->user_id,
            'date' => $inventory->date,

            'system_qty' => $inventory->system_qty,
            'actual_qty' => $inventory->actual_qty,

            'described_at' => $inventory->updated_at,

            'data' => $inventory,
        ]);

        return response()->json(['status' => true,'barcode' => $product->barcode]);
    }

    public function inventoryAutofill(Request $request)
    {
        $product = Product::where('product_id',$request->product_id)->first();
//        return $product->product_stocks()
//            ->where('stock_id', $request->stock_id)
//            ->sum('quantity');
//        return $request->all();
        $inventory = ProductStocksInventory::firstOrCreate([
            'stock_id' => $request->stock_id,
            'product_id' => $product->product_id,
            'date' => Carbon::today(),
        ], [
            'system_qty' => $product->product_stocks()
                ->where('stock_id', $request->stock_id)
                ->sum('quantity'),
            'actual_qty' => $product->product_stocks()
                ->where('stock_id', $request->stock_id)
                ->sum('quantity'),
            'user_id' => currentUser()->id
        ]);

        $log = ProductStockInventoryLog::create([
            'product_id' => $inventory->product_id,
            'stock_id' => $inventory->stock_id,

            'described_by' => $inventory->user_id,
            'date' => $inventory->date,

            'system_qty' => $inventory->system_qty,
            'actual_qty' => $inventory->actual_qty,

            'described_at' => $inventory->updated_at,

            'data' => $inventory,
        ]);

        return response()->json(['status' => true,'barcode' => $inventory]);
    }

    public function updateInventoryQuantityWithLog(Request $request)
    {
        $product = Product::find($request->product_id);
        $inventory = ProductStocksInventory::where('stock_id', currentUser()->stock->infinati_stock_id)->where('product_id', $product->product_id)->first();
        if($inventory){
            $snapshot = [
                'id' => $inventory->id,
                'product_id' => $inventory->product_id,
                'stock_id' => $inventory->stock_id,

                'system_qty' => $inventory->system_qty,
                'actual_qty' => $inventory->actual_qty,

                'user_id' => $inventory->user_id,

                'created_at' => $inventory->created_at?->toDateTimeString(),
                'updated_at' => $inventory->updated_at?->toDateTimeString(),
            ];

            $log = ProductStockInventoryLog::create([
                'product_id' => $inventory->product_id,
                'stock_id' => $inventory->stock_id,

                'described_by' => $inventory->user_id,
                'date' => $inventory->date,

                'system_qty' => $inventory->system_qty,
                'actual_qty' => $inventory->actual_qty,

                'described_at' => $inventory->updated_at,

                'data' => $snapshot,
            ]);
        }
//        return $request->quantity;
        $inventory = ProductStocksInventory::updateOrCreate([
            'stock_id' => currentUser()->stock->infinati_stock_id,
            'product_id' => $product->product_id,
            'date' => Carbon::today(),
        ], [
            'system_qty' => $product->product_stocks()
                ->where('stock_id', currentUser()->stock->infinati_stock_id)
                ->sum('quantity'),
            'actual_qty' => $request->quantity,
            'user_id' => currentUser()->id
        ]);
        return response()->json(['status' => true,'barcode' => $product->barcode]);
    }

	public function updateLevel(Request $request)
	{
	    $product = Product::find($request->id);

	    if(!$product){
	        return response()->json(['status' => false]);
	    }

	    $field = 'qty_level_' . $request->level;

	    $product->$field = $request->value;
	    $product->save();

	    return response()->json(['status' => true]);
	}

	public function createWholesaleOrder(Request $request)
    {
        $request->validate([
            'stock_id' => 'required|integer',
            'from_stock_id' => 'required|integer',
            'level_id' => 'required|integer|between:1,5',
            'expected_count' => 'nullable|integer|min:1',
        ]);
        $fromStock = Stock::where('infinati_stock_id', $request->from_stock_id)->first();
        $stock = Stock::where('infinati_stock_id', $request->stock_id)->first();
        if (!$fromStock || !$stock) {
            return response()->json(['message' => 'აირჩიეთ გამგზავნი და მიმღები საწყობები.'], 422);
        }
        $shipping_address= [
			'firstname' => '',
			'lastname'  => '',
			'mobile'    => '',
			'city'      => '',
			'address'   => '',
			'additional_information' => ''
		];
		$products = Product::query()->where('is_hidden',0);
		if($request->title){
            $products = $products->where('title','LIKE',"%{$request->title}%");
        }
        if($request->code){
            $products = $products->where('barcode',$request->code);
        }
		if($request->price){
            $products = $products->where('price',$request->price);
        }
        if($request->is_photo == 1){
            $products = $products->whereNotNull('img');
        }
        if($request->is_photo == 2){
            $products = $products->whereNull('img');
        }
		if($request->is_min_qty == 1){
            $products = $products->whereNotNull('min_quantity');
        }
        if($request->is_min_qty == 2){
            $products = $products->whereNull('min_quantity');
        }
		if($request->is_seo == 1){
            $products = $products->whereNotNull('meta_title')->whereNotNull('meta_description')->whereNotNull('meta_keywords');
        }
        if($request->is_seo == 2){
            $products = $products->whereNull('meta_title')->whereNull('meta_description')->whereNull('meta_keywords');
        }
		if($request->quantity_from || $request->quantity_to){
		    $products = $products->whereHas('product_stocks', function($q) use ($request){

		        $q->selectRaw('product_id, SUM(quantity) as total_quantity')
		          ->groupBy('product_id');

				if($request->from_stock_id){
					$q->where('stock_id',$request->from_stock_id);
				}
		        if($request->quantity_from){
		            $q->havingRaw('SUM(quantity) >= ?', [$request->quantity_from]);
		        }

		        if($request->quantity_to){
		            $q->havingRaw('SUM(quantity) <= ?', [$request->quantity_to]);
		        }
		    });
		}


		if($request->stock_id){
		    $stockSub = DB::table('product_stocks')
    ->select('product_stocks.product_id', DB::raw('SUM(quantity) as total_quantity'))
    ->where('stock_id', $request->stock_id)
    ->groupBy('product_stocks.product_id');

$products = $products->leftJoinSub($stockSub, 'stock_sum', function ($join) {
        $join->on('products.id', '=', 'stock_sum.product_id');
    })
    ->where(function ($q) {
        $q->whereRaw('stock_sum.total_quantity <= products.min_quantity')
          ->orWhereNull('stock_sum.total_quantity'); // 🔥 ეს ამატებს იმ პროდუქტებსაც, რაც საერთოდ არ არის საწყობში
    })
    ->select('products.*');
		}
		if($request->level_id){
            $products = $products->where('qty_level_'.$request->level_id,'>',0);
        }
		if($request->category_id){
            $products = $products->whereIn('category_id', (array) $request->category_id);
        }
        if ($request->boolean('preview')) {
            return response()->json(['count' => $products->count('products.id')]);
        }
        $products = $products->get();
        if ($products->isEmpty()) {
            return response()->json(['message' => 'შეკვეთისთვის პროდუქტები ვერ მოიძებნა.'], 422);
        }
        if ($request->filled('expected_count') && $products->count() !== (int) $request->expected_count) {
            return response()->json(['message' => 'პროდუქტების რაოდენობა შეიცვალა. გადაამოწმეთ და ხელახლა დაადასტურეთ.'], 409);
        }

        return DB::transaction(function () use ($request, $shipping_address, $products, $fromStock, $stock) {

		// return $request->shipping_method;
		$orderNumber = getTrx();
		$orderExist = Order::where('order_number',$orderNumber)->exists();
		if($orderExist){
			$orderNumber = getTrx();
		}
		$payment_status = 1;
		$order = new Order;
		$order->order_number        = $orderNumber;
		$order->user_id             = auth()->user()->id;
		$order->stock_id             = $fromStock->id;
		$order->admin_stock_id         = $stock->id;
		$order->shipping_address    = json_encode($shipping_address);
		$order->order_type          = 3;
		$order->payment_status      = $payment_status??0;
		$order->payment_method =    2;
		$order->shipping_charge = 0;
		$order->status = 2;
		$order->save();
		$totalPrice = 0;
		foreach ($products as $cart){
			$field = 'qty_level_' . $request->level_id;

			// return $data->$field;
			$od = new OrderDetail();
			$od->order_id       = $order->id;
			$od->product_id     = $cart->id;
			$od->quantity       = $cart->$field;
			$od->base_price     = $cart->price;
			$od->total_price =  $cart->price * $cart->$field;
			$od->save();
			$totalPrice+=$cart->price * $cart->$field;
		}
		$order->order_logs()->create([
			'status' => 2,
			'user_id' => currentUser()->id
		]);
        return response()->json(['status' => true, 'order_number' => $orderNumber, 'count' => $products->count()]);
        });

    }

    public function edit($id): View
    {
        $categories = Category::all();
        $subCategories = SubCategory::all();
        $product = Product::findOrFail($id);
        $languages = Language::all();
        return view('admin.pages.products.edit',compact('product','categories','subCategories','languages'));
    }

    public function editFiles($id): View
    {
        $categories = Category::all();
        $subCategories = SubCategory::all();
        $product = Product::findOrFail($id);
        $languages = Language::all();
        return view('admin.pages.products.edit_files',compact('product','categories','subCategories','languages'));
    }

    public function update(Request $request,$id): RedirectResponse
    {
        $data = $request->except('image','images','file_titles');

        DB::transaction(function () use ($data,$request,$id) {
            $product = Product::findOrFail($id);
            $filePath = $product->img;
            if ($request->image){
                $image = ImageIntervention::make($request->file('image'));

                $imageName = uniqid('product_img_') . '.jpg';
                $destinationPath = public_path('storage/images/');
                $image->resize(1200, null, function ($constraint) {
                    $constraint->aspectRatio();
                    $constraint->upsize();
                });
                $image->save($destinationPath.'/'.$imageName);
                $filePath2 = 'storage/images/' . $imageName;

                $destinationPathThumbnail = public_path('storage/images/thumbnail/');
                $image->resize(250,null, function ($constraint) {
                    $constraint->aspectRatio();
                    $constraint->upsize();
                });
                $image->save($destinationPathThumbnail.'/'.$imageName);
                $data['img'] = $imageName;
                $filePath = $imageName;

                $product->images()->create(['url' => $filePath2,'is_main' => 1]);
            }
            if ($request->images){
                foreach($request->images as $image){
                    $image = ImageIntervention::make($image);
                    $imageName1 = uniqid('product_img_') . '.jpg';
                    $destinationPath = public_path('storage/images/');
                    $image->resize(1200, null, function ($constraint) {
                        $constraint->aspectRatio();
                        $constraint->upsize();
                    });
                    $image->save($destinationPath.'/'.$imageName1);
                    $filePath1 = 'storage/images/' . $imageName1;
                    $product->images()->create(['url' => $filePath1]);
                }
            }

            if (isset($data['files']) && count($request->files) > 0) {
                // Loop through the files
                foreach ($request->file('files') as $index => $file) {
                    // Generate a unique file name
                    $fileName = time() . '_' . $file->getClientOriginalName();

                    // Move the file to the 'files' directory
                    $file->move(public_path('storage/files/'), $fileName);

                    // Store the file path
                    $filePath = 'files/' . $fileName;

                    // Create the file record in the database
                    $fileRecord = $product->files()->create([
                        'file' => $filePath
                    ]);

                    // Loop through the translations (locales)
                    foreach ($request->file_titles as $locale => $titlesByIndex) {
                        // Check if translation exists for current file index
                        if (isset($titlesByIndex[$index])) {
                            $title = $titlesByIndex[$index];

                            // Create a translation for this file
                            $fileRecord->translations()->create([
                                'locale' => $locale,
                                'content' => [
                                    'title' => mb_convert_encoding($title, 'UTF-8', 'UTF-8'),
                                ],
                            ]);
                        }
                    }
                }

            }

            $product->update(array_merge($data, ['user_id' => currentUser()->id]));
        });
        return redirect()->to(route('admin.products.index'))->with('success','პროდუქტი წარმატებით განახლდა!');
    }

    public function updateFiles(Request $request,$id): RedirectResponse
    {
        $data = $request->except('image','images','file_titles');

        DB::transaction(function () use ($data,$request,$id) {
            $product = Product::findOrFail($id);

            if (isset($data['files']) && count($request->files) > 0) {
                // Loop through the files
                foreach ($request->file('files') as $index => $file) {
                    // Generate a unique file name
                    $fileName = time() . '_' . $file->getClientOriginalName();

                    // Move the file to the 'files' directory
                    $file->move(public_path('storage/files/'), $fileName);

                    // Store the file path
                    $filePath = 'files/' . $fileName;

                    // Create the file record in the database
                    $fileRecord = $product->files()->create([
                        'file' => $filePath
                    ]);

                    // Loop through the translations (locales)
                    foreach ($request->file_titles as $locale => $titlesByIndex) {
                        // Check if translation exists for current file index
                        if (isset($titlesByIndex[$index])) {
                            $title = $titlesByIndex[$index];

                            // Create a translation for this file
                            $fileRecord->translations()->create([
                                'locale' => $locale,
                                'content' => [
                                    'title' => mb_convert_encoding($title, 'UTF-8', 'UTF-8'),
                                ],
                            ]);
                        }
                    }
                }

            }

            $product->update(array_merge($data, ['user_id' => currentUser()->id]));
        });
        return redirect()->to(route('admin.products.index'))->with('success','პროდუქტი წარმატებით განახლდა!');
    }

    public function uploadUserProductImg(Request $request,$id)
    {
        // try {
        $product = Product::findOrFail($request->id);
        $filePath = $product->img;
        if ($request->image){
            $image = ImageIntervention::make($request->file('image'));

            $imageName = uniqid('product_img_') . '.jpg';
            $destinationPath = public_path('storage/images/');
            $image->resize(700, null, function ($constraint) {
                $constraint->aspectRatio();
                $constraint->upsize();
            });
            $image->save($destinationPath.'/'.$imageName);
            $filePath2 = 'storage/images/' . $imageName;

            $destinationPathThumbnail = public_path('storage/images/thumbnail/');
            $image->resize(250,null, function ($constraint) {
                $constraint->aspectRatio();
                $constraint->upsize();
            });
            $image->save($destinationPathThumbnail.'/'.$imageName);

            $filePath = $imageName;

            $product->images()->create(['url' => $filePath2,'is_main' => 1]);
        }
        $product->update(['img' => $filePath,'img_verified' => 0]);
        return redirect()->back();
    }

    public function imgVerify(Request $request){
        $product = Product::findOrFail($request->id)->update(['img_verified' => 1]);
        return jsonResponse(['status' => 1]);
    }

    public function showComments(Request $request): JsonResponse
    {
        $property = Property::findOrFail($request->id);
        return jsonResponse(['status' => 0,'html' => view('admin.general.properties.show_comments',compact('property'))->render()]);
    }

    public function hotOfferRender(Request $request){
        $product = Product::findOrFail($request->id);
        return jsonResponse(['status' => 0,'html' => view('admin.general.products.hot_offer',compact('product'))->render()]);
    }

    public function deleteProperty(Request $request): JsonResponse
    {
        try {
            Property::findOrFail($request->id)->delete();
            return jsonResponse(['status' => 1]);
        } catch (\Exception $exception){
            return jsonResponse(['status' => 0]);
        }
    }

    public function changeHotOfferStatus(Request $request): JsonResponse
    {
        try {
            $product = Product::findOrFail($request->id);
            if($request->is_hot_offer == 'on'){
                $product->update(['is_hot_offer' => 1,'hot_offer_price' => $request->hot_offer_price]);
            }else{
                $product->update(['is_hot_offer' => 0,'hot_offer_price' => $request->hot_offer_price]);
            }

            return jsonResponse(['status' => 0]);
        } catch (\Exception $exception){
            return jsonResponse(['status' => 1]);
        }
    }

    private function stockDetailHtml(Product $product, Request $request): string
    {
        $salesStores = null;
        $balances = collect();
        if ($request->boolean('all_warehouses') || $request->boolean('sales_stores_only')) {
            $options = $this->salesStoreOptions();
            $salesStores = $request->boolean('all_warehouses') ? $options : $this->selectedSalesStores($options, $this->storeSelections()['sales']);
            $balances = $product->product_stocks()
                ->whereIn('stock_id', $salesStores->pluck('infinati_stock_id'))
                ->selectRaw('stock_id, SUM(quantity) AS quantity, MAX(updated_at) AS updated_at')
                ->groupBy('stock_id')->get()->keyBy('stock_id');
        }
        return view('admin.general.products.detail', compact('product', 'salesStores', 'balances'))->render();
    }

    public function productDetailShow(Request $request)
    {
        $product = Product::findOrFail($request->id);
        return jsonResponse(['status' => 0, 'html' => $this->stockDetailHtml($product, $request)]);
    }

    public function productUpdateQuantity(Request $request,InfinatiIntegrationService $infinatiIntegrationService)
    {
        $product = Product::findOrFail($request->id);
        $productStocks = $infinatiIntegrationService->getProductStocks($product->product_id);
        foreach ($productStocks['Result'] as $productStock){
            $stock = Stock::where('infinati_stock_id',$productStock['StockID'])->first();
            if($stock){
                ProductStock::updateOrCreate([
                    'product_id' => $product->id,
                    'stock_id' => $productStock['StockID'],
                ],
                [
                    'quantity' => $productStock['Saldo']
                ]);
            }
        }
        return jsonResponse(['status' => 0, 'data' => $productStocks['Result'], 'html' => $this->stockDetailHtml($product, $request)]);
    }

    public function updateDateProperty(Request $request){
        try {
            $endDate = Carbon::today()->addDays(30);
            Property::findOrFail($request->id)->update(['end_date' => $endDate]);
            return jsonResponse(['status' => 1]);
        } catch (\Exception $exception){
            return jsonResponse(['status' => 0]);
        }
    }

    public function deleteImage(Request $request): JsonResponse
    {
        try{
            $image = Image::findOrFail($request->id);
            if($image->is_main == 1){
                Product::findOrFail($image->imageable_id)->update(['img' => null]);
            }
            $image->delete();
            return jsonResponse(['status' => 1]);
        } catch(\Exception $ex){
            return jsonResponse(['status' => 0]);
        }
    }

	public function productExportExcel(Request $request){
		// return $request->all();
        return Excel::download(new ProductExport($request->stock_id,$request->is_photo,$request->code,$request->is_seo,$request->quantity_from,$request->quantity_to,$request->price,$request->title,$request->category_id,$request->is_min_qty,$request->level_id,$request->from_stock_id), 'პროდუქციები.xlsx');
    }
}
