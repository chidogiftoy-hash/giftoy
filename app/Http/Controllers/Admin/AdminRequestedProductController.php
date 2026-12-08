<?php
namespace App\Http\Controllers\Admin;
use App\Http\Controllers\Controller;
use App\Models\RequestedProduct;
use App\Models\Product;
use App\Services\Demand;
use App\Services\DemandInventory;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
class AdminRequestedProductController extends Controller
{
    private function dates(Request $request): array
    {
        $data = $request->validate([
            'date_from' => ['nullable', 'date_format:Y-m-d'],
            'date_to' => ['nullable', 'date_format:Y-m-d'],
            'all_time' => ['nullable', 'boolean'],
        ]);
        $from = $data['date_from'] ?? null;
        $to = $data['date_to'] ?? null;
        if ($from === null && $to === null && !$request->boolean('all_time')) {
            $today = now('Asia/Tbilisi');
            return [$today->copy()->startOfWeek(1)->toDateString(), $today->copy()->endOfWeek(7)->toDateString()];
        }

        if ($from && $to && $from > $to) {
            throw ValidationException::withMessages([
                'date_to' => 'საბოლოო თარიღი საწყისზე ადრე ვერ იქნება.',
            ]);
        }
        return [$from, $to];
    }
    private function dateScope($query, ?string $from, ?string $to)
    {
        return $query
            ->when(
                $from,
                fn ($q) => $q->whereDate('created_at', '>=', $from)
            )
            ->when(
                $to,
                fn ($q) => $q->whereDate('created_at', '<=', $to)
            );
    }
    private function demandRows()
    {
        $store = RequestedProduct::query()->select('id','user_id','stock_id','description','created_at')
            ->selectRaw('0 as from_web, NULL as event_key');
        $web = \Illuminate\Support\Facades\DB::table('catalog_search_events')
            ->selectRaw('NULL as id, NULL as user_id, NULL as stock_id, term as description, created_at, 1 as from_web, intent as event_key');
        return RequestedProduct::query()->fromSub($store->unionAll($web), 'requested_products');
    }

    private function grouped(?string $from, ?string $to)
    {
        return $this->dateScope($this->demandRows(), $from, $to)
            ->select('description')
            ->selectRaw('COUNT(*) as total, COUNT(DISTINCT stock_id) as trend_locations')
            ->whereNotNull('description')
            ->where('description', '!=', '')
            ->groupBy('description')
            ->orderByRaw('CASE WHEN COUNT(DISTINCT stock_id) >= 3 THEN 1 ELSE 0 END DESC')
            ->orderByDesc('total')
            ->orderBy('description');
    }

    private function rankedEmployees(?string $from, ?string $to)
    {
        return $this->dateScope(RequestedProduct::query(), $from, $to)
            ->whereNotNull('user_id')
            ->select('user_id')
            ->selectRaw('COUNT(*) AS total')
            ->with('user')
            ->groupBy('user_id')
            ->orderByDesc('total')
            ->orderBy('user_id');
    }

    public function index(Request $request)
    {
        if (!$request->query() && (currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('დირექტორი') || currentUser()->hasRole('System Administrator'))) {
            return response()->view('admin.pages.requested-products.workspace', [
                'workspace' => \App\Services\DemandWorkspace::data(),
            ])->header('Cache-Control', 'private, no-store');
        }
        [$dateFrom, $dateTo] = $this->dates($request);
        $allTime = $dateFrom === null && $dateTo === null;
        $employeeIds = collect($request->input('employees', []))
            ->filter()
            ->map(fn ($id) => (int) $id)
            ->values()
            ->all();
        $stockIds = collect($request->input('stocks', []))
            ->filter()
            ->map(fn ($id) => (int) $id)
            ->values()
            ->all();
        $descriptions = collect($request->input('descriptions', []))
            ->filter(fn ($v) => $v !== null && $v !== '')
            ->values()
            ->all();
        $query = $this->dateScope(
            $this->demandRows()->with([
                'user',
                'stock',
            ]),
            $dateFrom,
            $dateTo
        );
        $isRequestAdmin = currentUser()->hasRole('ადმინისტრატორი');

        if (!$isRequestAdmin) {
            $query->where('user_id', currentUser()->id);
        } elseif ($employeeIds) {
            $query->whereIn('user_id', $employeeIds);
        }
        if ($stockIds) {
            $query->whereIn('stock_id', $stockIds);
        }
        if ($descriptions) {
            $query->whereIn('description', $descriptions);
        }
        $requestedProducts = $query
            ->latest()->orderByDesc('id')->orderByDesc('event_key')
            ->paginate(20)
            ->withQueryString();
        $topRequestedProducts = $this
            ->grouped($dateFrom, $dateTo)
            ->limit(10)
            ->get();

        // The shared leaderboard uses the same period as the request list.
        $topEmployees = $this->rankedEmployees($dateFrom, $dateTo)->limit(3)->get();

        $filterQuery = $this->dateScope(RequestedProduct::query(), $dateFrom, $dateTo)
            ->when(!$isRequestAdmin, fn ($q) => $q->where('user_id', currentUser()->id));

        $filterEmployees = (clone $filterQuery)->with('user')
            ->whereNotNull('user_id')
            ->get()
            ->pluck('user')
            ->filter()
            ->unique('id')
            ->sortBy(
                fn ($user) => mb_strtolower(
                    $user->full_name
                    ?? $user->name
                    ?? ''
                )
            )
            ->values();
        $filterStocks = (clone $filterQuery)->with('stock')
            ->whereNotNull('stock_id')
            ->get()
            ->pluck('stock')
            ->filter()
            ->unique('id')
            ->sortBy(
                fn ($stock) => mb_strtolower(
                    $stock->address ?? ''
                )
            )
            ->values();
        $filterDescriptions = ($isRequestAdmin ? $this->dateScope($this->demandRows(), $dateFrom, $dateTo) : clone $filterQuery)
            ->whereNotNull('description')
            ->where('description', '!=', '')
            ->distinct()
            ->orderBy('description')
            ->pluck('description');
        return view(
            'admin.pages.requested-products.index',
            compact(
                'requestedProducts',
                'topRequestedProducts',
                'topEmployees',
                'isRequestAdmin',
                'filterEmployees',
                'filterStocks',
                'filterDescriptions',
                'employeeIds',
                'stockIds',
                'descriptions',
                'dateFrom',
                'dateTo',
                'allTime'
            )
        );
    }
    public function allTop(Request $request)
    {
        abort_unless(
            currentUser()->hasRole('ადმინისტრატორი'),
            403
        );
        [$from, $to] = $this->dates($request);
        $query = $this->grouped($from, $to);
        $search = trim(
            (string) $request->input('q', '')
        );
        if ($search !== '') {
            $escapedSearch = addcslashes(
                $search,
                '%\_\\\\'
            );
            $query->where(
                'description',
                'LIKE',
                '%' . $escapedSearch . '%'
            );
        }
        return response()->json(
            $query->paginate(50)
        );
    }

    public function allTopEmployees(Request $request)
    {
        abort_unless(
            currentUser()->hasRole('ადმინისტრატორი'),
            403
        );

        [$from, $to] = $this->dates($request);
        $employees = $this->rankedEmployees($from, $to)
            ->get()
            ->map(fn ($row) => [
                'user_id' => $row->user_id,
                'employee' => $row->user?->full_name
                    ?? $row->user?->name
                    ?? 'უცნობი თანამშრომელი',
                'total' => (int) $row->total,
            ])
            ->values();

        return response()->json($employees);
    }

    public function searchProducts(Request $request)
    {
        $search = trim(
            (string) $request->get('q', '')
        );
        if (mb_strlen($search) < 2) {
            return response()->json([]);
        }
        /*
         * This intentionally searches REQUESTED PRODUCTS,
         * not the main products table.
         *
         * The exact existing description is returned so both
         * Create and Edit can choose one canonical value.
         * Once selected and saved, GROUP BY(description) automatically
         * combines the statistics.
         */
        [$from, $to] = $this->dates($request);
        $pattern = '%' . $search . '%';
        $periodCounts = $this->dateScope(RequestedProduct::query(), $from, $to)
            ->select('description')
            ->selectRaw('COUNT(*) as total')
            ->where('description', 'LIKE', $pattern)
            ->groupBy('description');

        $descriptionColumn = (new RequestedProduct())->qualifyColumn('description');
        $items = RequestedProduct::query()
            ->select($descriptionColumn)
            ->selectRaw('COALESCE(period_counts.total, 0) as total')
            ->leftJoinSub($periodCounts, 'period_counts', 'period_counts.description', '=', $descriptionColumn)
            ->where($descriptionColumn, '!=', '')
            ->where($descriptionColumn, 'LIKE', $pattern)
            ->distinct()
            ->orderByDesc('total')
            ->orderBy('requested_products.description')
            ->limit(12)
            ->get();
        return response()->json($items);
    }
    public function details(Request $request)
    {
        abort_unless(
            currentUser()->hasRole('ადმინისტრატორი'),
            403
        );
        $request->validate([
            'description' => [
                'required',
                'string',
                'max:2000',
            ],
        ]);
        [$from, $to] = $this->dates($request);
        $description = trim(
            $request->description
        );
        $items = $this->dateScope(
            $this->demandRows()->with([
                'user',
                'stock',
            ]),
            $from,
            $to
        )
            ->where(
                'description',
                $description
            )
            ->latest()
            ->get();
        return response()->json([
            'description' => $description,
            'total' => $items->count(),
            'items' => $items
                ->map(
                    fn ($item) => [
                        'id' => $item->id,
                        'employee' => $item->from_web ? 'საიტის ძიება' :
                            $item->user?->full_name
                            ?? $item->user?->name
                            ?? '-',
                        'email' =>
                            $item->user?->email,
                        'stock' =>
                            $item->stock?->address,
                        'date' =>
                            $item->created_at?->format('d.m.Y'),
                        'time' =>
                            $item->created_at?->format('H:i'),
                    ]
                )
                ->values(),
        ]);
    }
    public function store(Request $request)
    {
        $request->validate([
            'outcome' => ['nullable', 'in:supplied,not_supplied'],
            'catalog_id' => ['nullable', 'integer'],
            'description' => [
                'required',
                'string',
                'max:2000',
            ],
        ]);
        $user = currentUser();
        DB::transaction(function () use ($user, $request) {
            $product = null;
            if ($request->filled('catalog_id')) {
                $product = Product::query()->when(!$user->hasRole('ადმინისტრატორი'), fn ($q) => $q->where('is_hidden', 0))
                    ->findOrFail((int) $request->input('catalog_id'), ['id', 'title']);
            }
            $term = $product ? $product->title : trim($request->description);
            $branch = $user->stock?->id;
            RequestedProduct::create([
                'user_id' => $user->id, 'stock_id' => $branch, 'description' => $term,
                'product_id' => $product?->id,
                'service_record' => DemandInventory::capture($term, $branch, $request->input('outcome'), $product?->id),
            ]);
        });
        return back()->with(
            'success',
            'მოთხოვნადი პროდუქცია წარმატებით დაემატა.'
        );
    }
    public function catalog(Request $request)
    {
        $user = currentUser();
        abort_unless($user, 403);
        $query = $request->validate(['q' => ['required', 'string', 'max:2000']])['q'];
        return response()->json(Product::query()->when(!$user->hasRole('ადმინისტრატორი'), fn ($q) => $q->where('is_hidden', 0))
            ->gmSearch($query)->orderBy('title')->orderBy('id')
            ->limit(30)->get(['id', 'title', 'barcode'])->map(fn ($product) => [
                'id' => $product->id, 'title' => $product->title, 'barcode' => $product->barcode,
            ]));
    }

    public function reviewCatalog(Request $request)
    {
        $user = currentUser();
        abort_unless($user->hasRole('ადმინისტრატორი'), 403);
        $data = $request->validate([
            'term' => ['required', 'string', 'max:2000'], 'decision' => ['required', 'in:link,absent'],
            'product_ids' => ['required_if:decision,link', 'array', 'max:150'],
            'product_ids.*' => ['integer', 'distinct', 'exists:products,id'],
        ]);
        $ids = $data['decision'] === 'link' ? array_map('intval', $data['product_ids']) : [];
        $term = trim($data['term']);
        DB::transaction(function () use ($user, $term, $ids) {
            DB::table('demand_catalog_reviews')->upsert([[
                'term_hash' => hash('sha256', Demand::key($term)), 'term' => $term,
                'product_ids' => json_encode(array_values($ids)), 'reviewer_id' => $user->id,
                'created_at' => now(), 'updated_at' => now(),
            ]], ['term_hash'], ['term', 'product_ids', 'reviewer_id', 'updated_at']);
            if (!$ids) {
                $key = Demand::key($term);
                if (DemandInventory::forRows([$key => []])[$key]['matched']) {
                    throw ValidationException::withMessages(['catalog' => 'ამ დასახელებით პროდუქტი კატალოგში არსებობს.']);
                }
            }
        });
        return back()->with('success', 'კატალოგის შემოწმება შენახულია.')->with('reviewedDemand', $term);
    }

    public function branchHistory(Request $request)
    {
        abort_unless(currentUser()->hasRole('ადმინისტრატორი'), 403);
        $data = $request->validate([
            'term' => ['required','string','max:2000'], 'branch' => ['required','integer','min:0'],
            'page' => ['nullable','integer','min:1'],
        ]);
        [$from,$to] = $this->dates($request);
        $key = Demand::key($data['term']);
        $query = $this->dateScope(RequestedProduct::query(), $from, $to);
        if ((int) $data['branch'] === 0) {
            $query->where(fn ($q) => $q->whereNull('stock_id')->orWhere('stock_id', 0));
        } else {
            $query->where('stock_id', $data['branch']);
        }
        $terms = (clone $query)->distinct()->pluck('description')->filter(fn ($v) => Demand::key((string) $v) === $key);
        $page = $query->with('user:id,name,surname')->whereIn('description', $terms)
            ->orderByDesc('created_at')->orderByDesc('id')->simplePaginate(20);
        return response()->json([
            'more' => $page->hasMorePages(),
            'items' => collect($page->items())->map(function ($event) use ($key) {
                $record = $event->service_record;
                $sameTerm = ($record['key'] ?? null) === $key;
                return [
                    'date' => $event->created_at?->format('d.m.Y H:i'),
                    'employee' => trim(($event->user?->name ?? '').' '.($event->user?->surname ?? '')) ?: 'უცნობია',
                    'quantity' => $sameTerm ? ($record['quantity'] ?? null) : null,
                    'outcome' => $sameTerm ? ($record['outcome'] ?? null) : null,
                ];
            }),
        ]);
    }

    public function update(
        Request $request,
        $id
    ) {
        abort_unless(
            currentUser()->hasRole('ადმინისტრატორი'),
            403
        );
        $request->validate([
            'description' => [
                'required',
                'string',
                'max:2000',
            ],
        ]);
        $item = RequestedProduct::findOrFail($id);
        $description = trim($request->description);
        if (Demand::key($description) !== Demand::key($item->description)) {
            $item->product_id = null;
        }
        $item->description = $description;
        $item->save();
        return back()->with(
            'success',
            'მოთხოვნა წარმატებით განახლდა.'
        );
    }
    public function destroy($id)
    {
        abort_unless(
            currentUser()->hasRole('ადმინისტრატორი'),
            403
        );
        RequestedProduct::findOrFail($id)
            ->delete();
        return back()->with(
            'success',
            'მოთხოვნა წარმატებით წაიშალა.'
        );
    }
}
