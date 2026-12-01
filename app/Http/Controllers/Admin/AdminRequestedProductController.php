<?php
namespace App\Http\Controllers\Admin;
use App\Http\Controllers\Controller;
use App\Models\RequestedProduct;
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
            $today = now();
            return [$today->copy()->startOfMonth()->toDateString(), $today->toDateString()];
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
    private function grouped(?string $from, ?string $to)
    {
        return $this->dateScope(RequestedProduct::query(), $from, $to)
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
            RequestedProduct::with([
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
            ->latest()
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
        $filterDescriptions = (clone $filterQuery)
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
            RequestedProduct::with([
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
                        'employee' =>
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
            'description' => [
                'required',
                'string',
                'max:2000',
            ],
        ]);
        $user = currentUser();
        RequestedProduct::create([
            'user_id' => $user->id,
            'stock_id' => $user->stock?->id,
            'description' => trim(
                $request->description
            ),
        ]);
        return back()->with(
            'success',
            'მოთხოვნადი პროდუქცია წარმატებით დაემატა.'
        );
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
        RequestedProduct::findOrFail($id)
            ->update([
                'description' => trim(
                    $request->description
                ),
            ]);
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
