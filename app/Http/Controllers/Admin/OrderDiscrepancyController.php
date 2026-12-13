<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\OrderDetail;
use App\Models\OrderDiscrepancy;
use App\Models\OrderDetailUserAttempt;
use App\Models\Stock;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Throwable;
use Carbon\Carbon;

class OrderDiscrepancyController extends Controller
{
 public function bulkResolve(Request $request)
 {
     $data = $request->validate([
         'order_id' => ['required', 'integer'],
         'issue_ids' => ['required', 'array', 'min:1', 'max:500'],
         'issue_ids.*' => ['required', 'integer', 'distinct'],
     ]);

     $updated = OrderDiscrepancy::
         where('order_id', $data['order_id'])
         ->whereIn('id', $data['issue_ids'])

         ->update(['status' => 'resolved', 'updated_at' => now()]);

     return response()->json([
         'success' => true,
         'updated' => $updated,
         'message' => "დასრულდა {$updated} საკითხი.",
     ]);
 }
    /** სიის საერთო ფილტრები (ძებნა, საწყობები, თარიღი) და თანამშრომლის შეზღუდვა. */
    private function dqBase(Request $request)
    {
        $q = OrderDiscrepancy::query();
        if (currentUser()->hasRole('თანამშრომელი')) {
            $q->where('reported_by', currentUser()->id)->where('status', '!=', 'resolved');
        }
        if ($request->filled('search')) {
            $search = trim((string) $request->search);
            $q->where(function ($w) use ($search) {
                $w->whereHas('product', function ($p) use ($search) {
                    $p->where('title', 'like', "%{$search}%")->orWhere('barcode', 'like', "%{$search}%");
                })->orWhereHas('order', function ($o) use ($search) {
                    $o->where('order_number', 'like', "%{$search}%");
                });
                if (ctype_digit($search)) {
                    $w->orWhere('order_id', (int) $search);
                }
            });
        }
        if ($request->filled('sender_stock_id')) {
            $q->where('sender_stock_id', (int) $request->sender_stock_id);
        }
        if ($request->filled('receiver_stock_id')) {
            $q->where('receiver_stock_id', (int) $request->receiver_stock_id);
        }
        $days = (int) $request->input('days');
        if (in_array($days, [1, 7, 30], true)) {
            $q->where('created_at', '>=', now()->subDays($days - 1)->startOfDay());
        }
        if ($request->filled('date_from')) {
            $q->whereDate('created_at', '>=', $request->date_from);
        }
        if ($request->filled('date_to')) {
            $q->whereDate('created_at', '<=', $request->date_to);
        }
        return $q;
    }

    /** შეკვეთის ეტაპი: new → view → excel (ექსელი ითვლება, თუ ბოლო ცვლილების შემდეგაა ჩამოტვირთული). */
    private function dqStages(array $orderIds, array $changedAt, array $kinds = []): array
    {
        $out = [];
        if (!$orderIds || !\Illuminate\Support\Facades\Schema::hasTable('order_discrepancy_reviews')) {
            return $out;
        }
        $rows = DB::table('order_discrepancy_reviews')->whereIn('order_id', $orderIds)
            ->whereIn('action', ['view', 'xlm', 'xlp'])
            ->select('order_id', 'action', DB::raw('MAX(created_at) as at'))
            ->groupBy('order_id', 'action')->get();
        foreach ($rows as $r) {
            $out[$r->order_id][$r->action] = $r->at;
        }
        $st = [];
        foreach ($orderIds as $id) {
            $x = $out[$id] ?? [];
            $need = $kinds[$id] ?? ['xlm', 'xlp'];
            $ok = (bool) $need;
            foreach ($need as $k) {
                if (empty($x[$k]) || (!empty($changedAt[$id]) && $x[$k] < $changedAt[$id])) {
                    $ok = false;
                }
            }
            if ($ok) {
                $st[$id] = 'excel';
            } elseif (!empty($x['view'])) {
                $st[$id] = 'view';
            } else {
                $st[$id] = 'new';
            }
        }
        return $st;
    }

    public function index(Request $request)
    {
        $worker = currentUser()->hasRole('თანამშრომელი');
        $closed = $request->input('tab') === 'closed' && !$worker;
        $openSql = "status IN ('pending','done')";
        $cnt = $closed ? '1=1' : $openSql;

        $agg = $this->dqBase($request)->reorder()
            ->select('order_id')
            ->selectRaw("SUM(CASE WHEN {$cnt} THEN 1 ELSE 0 END) as n")
            ->selectRaw("SUM(CASE WHEN {$cnt} AND actual_quantity < expected_quantity THEN 1 ELSE 0 END) as minus_n")
            ->selectRaw("SUM(CASE WHEN {$cnt} AND actual_quantity > expected_quantity THEN 1 ELSE 0 END) as plus_n")
            ->selectRaw("MAX(CASE WHEN {$openSql} THEN updated_at END) as changed_at")
            ->selectRaw('MAX(created_at) as last_at')
            ->selectRaw('MAX(resolved_at) as resolved_at')
            ->selectRaw('MAX(sender_stock_id) as sender_stock_id')
            ->selectRaw('MAX(receiver_stock_id) as receiver_stock_id')
            ->groupBy('order_id');
        $openHaving = "SUM(CASE WHEN {$openSql} THEN 1 ELSE 0 END) > 0";
        $closedHaving = "SUM(CASE WHEN {$openSql} THEN 1 ELSE 0 END) = 0";

        $openCount = DB::query()->fromSub((clone $agg)->havingRaw($openHaving), 'g')->count();

        $orders = (clone $agg)
            ->havingRaw($closed ? $closedHaving : $openHaving)
            ->orderByRaw($closed ? 'MAX(resolved_at) DESC' : 'MAX(created_at) DESC')
            ->paginate(20)
            ->withQueryString();

        $ids = $orders->getCollection()->pluck('order_id')->map(fn ($v) => (int) $v)->all();
        $changed = $orders->getCollection()->mapWithKeys(fn ($r) => [(int) $r->order_id => $r->changed_at])->all();
        $kinds = $orders->getCollection()->mapWithKeys(fn ($r) => [(int) $r->order_id => array_values(array_filter([$r->minus_n ? 'xlm' : null, $r->plus_n ? 'xlp' : null]))])->all();
        $stages = $closed ? [] : $this->dqStages($ids, $changed, $kinds);
        $orderModels = \App\Models\Order::query()->whereIn('id', $ids)->get(['id', 'order_number'])->keyBy('id');

        $stocks = Stock::query()->orderBy('id')->get();
        $stockNames = $stocks->mapWithKeys(fn ($s) => [$s->id => ($s->title ?: $s->address ?: ('#' . $s->id))])->all();

        $filters = collect(['sender_stock_id', 'receiver_stock_id', 'days', 'date_from', 'date_to'])
            ->filter(fn ($k) => $request->filled($k))->count();

        return view('admin.pages.orders.discrepancies.index', compact(
            'orders', 'stages', 'orderModels', 'stocks', 'stockNames', 'closed', 'openCount', 'filters', 'worker'
        ));
    }

    /** ერთი შეკვეთის ხაზები: ნახვა → ექსელი → დასრულება */
    private function dqLines(int $orderId)
    {
        $q = OrderDiscrepancy::query()->where('order_id', $orderId)
            ->with(['product', 'photos', 'comments.user', 'senderUser', 'receiverUser', 'reporter', 'orderDetail']);
        if (currentUser()->hasRole('თანამშრომელი')) {
            $q->where('reported_by', currentUser()->id)->where('status', '!=', 'resolved');
        }
        return $q->orderBy('id')->get();
    }

    private function dqLog(int $orderId, string $action, int $lines = 0): void
    {
        if (\Illuminate\Support\Facades\Schema::hasTable('order_discrepancy_reviews')) {
            DB::table('order_discrepancy_reviews')->insert([
                'order_id' => $orderId, 'user_id' => currentUser()->id, 'action' => $action,
                'lines' => $lines, 'created_at' => now(),
            ]);
        }
    }

    /** ბოლო ჩამოტვირთვა თითო ფაილზე: xlm = მინუსები, xlp = პლუსები */
    private function dqLastExcel(int $orderId): array
    {
        $out = [];
        if (!\Illuminate\Support\Facades\Schema::hasTable('order_discrepancy_reviews')) {
            return $out;
        }
        foreach (['xlm', 'xlp'] as $k) {
            $r = DB::table('order_discrepancy_reviews')->where('order_id', $orderId)->where('action', $k)->orderByDesc('id')->first();
            if ($r) {
                $u = $r->user_id ? \App\Models\User::find($r->user_id) : null;
                $out[$k] = ['at' => (string) $r->created_at, 'by' => $u ? ($u->full_name ?? $u->name ?? '') : ''];
            }
        }
        return $out;
    }

    /** ექსელი მზადაა: ყველა საჭირო ფაილი ბოლო ცვლილების შემდეგაა ჩამოტვირთული */
    private function dqExcelOk($open, array $excel): bool
    {
        $need = [];
        if ($open->filter(fn ($l) => $l->actual_quantity < $l->expected_quantity)->isNotEmpty()) $need[] = 'xlm';
        if ($open->filter(fn ($l) => $l->actual_quantity > $l->expected_quantity)->isNotEmpty()) $need[] = 'xlp';
        $changed = (string) $open->max('updated_at');
        foreach ($need as $k) {
            if (empty($excel[$k]) || ($changed !== '' && $excel[$k]['at'] < $changed)) {
                return false;
            }
        }
        return true;
    }

    public function order(Request $request, $order)
    {
        $model = \App\Models\Order::findOrFail((int) $order);
        $lines = $this->dqLines($model->id);
        abort_if($lines->isEmpty(), 404);
        $open = $lines->whereIn('status', ['pending', 'done']);

        if ($open->isNotEmpty() && \Illuminate\Support\Facades\Schema::hasTable('order_discrepancy_reviews')) {
            $recent = DB::table('order_discrepancy_reviews')->where('order_id', $model->id)
                ->where('user_id', currentUser()->id)->where('action', 'view')
                ->where('created_at', '>=', now()->subMinutes(30))->exists();
            if (!$recent) {
                $this->dqLog($model->id, 'view', $open->count());
            }
        }

        $excel = $this->dqLastExcel($model->id);
        $excelOk = $open->isNotEmpty() && $this->dqExcelOk($open, $excel);
        $first = $lines->first();
        $stockIds = array_filter([$first->sender_stock_id, $first->receiver_stock_id]);
        $stockNames = Stock::whereIn('id', $stockIds)->get()
            ->mapWithKeys(fn ($s) => [$s->id => ($s->title ?: $s->address ?: ('#' . $s->id))])->all();
        $finishedLog = null;
        if ($open->isEmpty() && \Illuminate\Support\Facades\Schema::hasTable('order_discrepancy_reviews')) {
            $f = DB::table('order_discrepancy_reviews')->where('order_id', $model->id)->where('action', 'finish')->orderByDesc('id')->first();
            if ($f) {
                $u = $f->user_id ? \App\Models\User::find($f->user_id) : null;
                $finishedLog = ['at' => $f->created_at, 'by' => $u ? ($u->full_name ?? $u->name ?? '') : ''];
            }
        }

        // თვლის ცდები (დაფიქსირებამდე, დამფიქსირებლის) და შემდგომი შესწორებები — ყველაფერი გარეთ
        $attempts = OrderDetailUserAttempt::query()->with('user')
            ->whereIn('order_detail_id', $lines->pluck('order_detail_id')->filter()->unique()->values())
            ->orderBy('id')->get()->groupBy('order_detail_id');

        return view('admin.pages.orders.discrepancies.order', [
            'attempts' => $attempts,
            'order' => $model, 'lines' => $lines, 'open' => $open, 'excel' => $excel, 'excelOk' => $excelOk,
            'stockNames' => $stockNames, 'first' => $first, 'finishedLog' => $finishedLog,
            'back' => $request->input('back'),
        ]);
    }

    public function orderExcel(Request $request, $order)
    {
        $kind = $request->input('kind') === 'p' ? 'xlp' : 'xlm';
        $model = \App\Models\Order::findOrFail((int) $order);
        $open = $this->dqLines($model->id)->whereIn('status', ['pending', 'done']);
        abort_if($open->isEmpty(), 422, 'დასამუშავებელი ხაზი აღარაა.');
        $this->dqLog($model->id, $kind, $open->count());
        $u = currentUser();
        return response()->json(['ok' => 1, 'by' => $u->full_name ?? $u->name ?? '', 'at' => now()->format('H:i'),
            'ready' => $this->dqExcelOk($open, $this->dqLastExcel($model->id))]);
    }

    public function orderFinish($order)
    {
        $model = \App\Models\Order::findOrFail((int) $order);
        $open = $this->dqLines($model->id)->whereIn('status', ['pending', 'done']);
        if ($open->isEmpty()) {
            return response()->json(['ok' => 1, 'updated' => 0]);
        }
        if (!$this->dqExcelOk($open, $this->dqLastExcel($model->id))) {
            return response()->json(['ok' => 0, 'message' => 'ჯერ ჩამოტვირთე ექსელი (რაოდენობა შეიცვალა ან ექსელი არ ჩამოტვირთულა).'], 422);
        }
        $updated = OrderDiscrepancy::whereIn('id', $open->pluck('id'))->whereIn('status', ['pending', 'done'])
            ->update(['status' => 'resolved', 'resolved_at' => now(), 'updated_at' => now()]);
        $this->dqLog($model->id, 'finish', $updated);
        session()->flash('dq_done', 'შეკვეთა #' . ($model->order_number ?: $model->id) . ' დასრულდა და სიიდან გავიდა');
        return response()->json(['ok' => 1, 'updated' => $updated]);
    }

    public function storeComment(Request $request, OrderDiscrepancy $discrepancy)
    {
        $data = $request->validate([
            'body' => ['required', 'string', 'max:2000'],
        ], [
            'body.required' => 'კომენტარი ცარიელია.',
            'body.max'      => 'კომენტარი მაქსიმუმ 2000 სიმბოლოა.',
        ]);

        $comment = $discrepancy->comments()->create([
            'user_id' => currentUser()->id,
            'body'    => trim($data['body']),
        ]);

        $comment->load('user');

        return response()->json([
            'success' => true,
            'html'    => view('admin.pages.orders.discrepancies.partials.comment', compact('comment', 'discrepancy'))->render(),
            'count'   => $discrepancy->comments()->count(),
        ]);
    }

    public function show(OrderDiscrepancy $discrepancy)
    {
        $discrepancy->load([
            'product',
            'order',
            'reporter',
            'senderStock',
            'receiverStock',
            'senderUser',
            'receiverUser',
            'photos',
        ]);

        $attempts = OrderDetailUserAttempt::query()
            ->with('user')
            ->where('order_detail_id', $discrepancy->order_detail_id)
            ->where('user_id', $discrepancy->reported_by)
            ->orderBy('id')
            ->get();

        return view('admin.pages.orders.discrepancies.partials.details', compact(
            'discrepancy',
            'attempts'
        ));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'order_detail_id' => [
                'required',
                'integer',
                'exists:order_details,id',
            ],
            'actual_quantity' => [
                'required',
                'integer',
                'min:0',
            ],
            'comment' => [
                'nullable',
                'string',
                'max:2000',
            ],
            'photos' => [
                Rule::requiredIf(fn () => (int) $request->input('actual_quantity') > 0),
                'array',
                'max:5',
            ],
            'photos.*' => [
                'required',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:5120',
            ],
        ]);

        $userId = currentUser()->id;
        $storedPaths = [];

        try {
            $discrepancy = DB::transaction(function () use (
                $request,
                $validated,
                $userId,
                &$storedPaths
            ) {
                $detail = OrderDetail::with([
                    'order.stock',
                    'product',
                ])
                    ->lockForUpdate()
                    ->findOrFail($validated['order_detail_id']);

                $order = $detail->order;

                // აქ აუცილებელია შეკვეთაზე თანამშრომლის
                // წვდომის შემოწმება შენი authorization წესებით.

                // 2026-12-12: გამგზავნის უზუსტობა (აგროვებისას ფიზიკურად მეტი ჰქონდა) — იგივე ჩანაწერი, იგივე განხილვა ადმინთან
                $gmSend = $request->input('side') === 'send';
                if ($gmSend) {
                    $gmU = currentUser();
                    if ((int) $order->order_type !== 3 || !$detail->finished_at || $detail->status !== 'active') {
                        throw ValidationException::withMessages(['order_detail_id' => 'ეს პროდუქტი ჯერ აგროვებული არ არის.']);
                    }
                    if (!($gmU->hasRole('ადმინისტრატორი') || (int) $gmU->stock_id === (int) $order->stock_id)) {
                        throw ValidationException::withMessages(['order_detail_id' => 'ამ შეკვეთის გამგზავნი საწყობი არ ხართ.']);
                    }
                    if ((int) $validated['actual_quantity'] <= (int) $detail->quantity) {
                        throw ValidationException::withMessages(['actual_quantity' => 'ფაქტობრივი რაოდენობა გაგზავნილზე (' . (int) $detail->quantity . ') მეტი უნდა იყოს.']);
                    }
                    $attemptCount = 0;
                } else {
                if ($detail->user_finished_at) {
                    throw ValidationException::withMessages([
                        'order_detail_id' =>
                            'პროდუქცია უკვე დადასტურებულია.',
                    ]);
                }
                $detail->new_quantity = $validated['actual_quantity'];
                $detail->user_finished_at = Carbon::now();
                $detail->user_id = currentUser()->id;
                $detail->save();
                $attemptCount = OrderDetailUserAttempt::query()
                    ->where('order_detail_id', $detail->id)
                    
                    ->whereColumn(
                        'entered_quantity',
                        '!=',
                        'expected_quantity'
                    )
                    ->count();

                if ($attemptCount <= 2) {
                    throw ValidationException::withMessages([
                        'order_detail_id' =>
                            'უზუსტობის დაფიქსირება შესაძლებელია 2-ზე მეტი არასწორი მცდელობის შემდეგ.',
                    ]);
                }

                }

                $existing = OrderDiscrepancy::query()
                    ->where('order_detail_id', $detail->id)
                    ->where('reported_by', $userId)
                    ->where('status', 'pending')
                    ->exists();

                if ($existing) {
                    throw ValidationException::withMessages([
                        'order_detail_id' =>
                            'ამ პროდუქტზე საკითხი უკვე გაგზავნილია.',
                    ]);
                }

                /*
                 * მოარგე შეკვეთის რეალურ ველებს.
                 *
                 * აქ გამოყენებული ველების სახელები მაგალითია.
                 */
                $senderStockId = $order->stock_id;
                $receiverStockId = $order->admin_stock_id;

                $senderUserId = $gmSend ? $userId : $detail->admin_id;
                $receiverUserId = $gmSend ? null : currentUser()->id;

                $discrepancy = OrderDiscrepancy::create([
                    'order_id' => $order->id,
                    'order_detail_id' => $detail->id,

                    'product_id' => $detail->product_id,

                    'sender_stock_id' => $senderStockId,
                    'receiver_stock_id' => $receiverStockId,

                    'sender_user_id' => $senderUserId,
                    'receiver_user_id' => $receiverUserId,

                    'reported_by' => $userId,

                    'expected_quantity' => $detail->quantity,
                    'actual_quantity' => $validated['actual_quantity'],

                    'attempt_count' => $attemptCount,
                    'comment' => $validated['comment'] ?? null,

                    'status' => 'pending',
                ]);

                foreach ($request->file('photos', []) as $photo) {
                    $path = $photo->store(
                        'order-discrepancies/' . $discrepancy->id,
                        'public'
                    );

                    if ($path === false) {
                        throw new \RuntimeException(
                            'ფოტოს შენახვა ვერ მოხერხდა.'
                        );
                    }

                    $storedPaths[] = $path;

                    $discrepancy->photos()->create([
                        'path' => $path,
                    ]);
                }

                return $discrepancy;
            });
            // 2026-12-13: მიღების მხარის უზუსტობაც თვლად ითვლება — ბოლო ხაზზე შეკვეთა თავისით „დასრულებული“
            \App\Http\Controllers\Admin\GmDeliveryController::afterReceive($discrepancy->order_id);

            return response()->json([
                'success' => true,
                'message' => 'უზუსტობის საკითხი წარმატებით გაიგზავნა!',
                'discrepancy_id' => $discrepancy->id,
            ]);

        } catch (Throwable $e) {
            foreach ($storedPaths as $path) {
                Storage::disk('public')->delete($path);
            }

            if ($e instanceof ValidationException) {
                throw $e;
            }

            report($e);

            return response()->json([
                'success' => false,
                'message' => 'საკითხის გაგზავნა ვერ მოხერხდა.'.$e,
            ], 500);
        }
    }

    public function updateStatus(
        Request $request,
        OrderDiscrepancy $discrepancy
    ) {
        // აქ დატოვე შენი არსებული ადმინისტრატორის
        // ავტორიზაციის/უფლებების შემოწმება.

        $allowedUsers = collect([
            $discrepancy->sender_user_id,
            $discrepancy->receiver_user_id,
        ])
            ->filter(fn ($id) => $id !== null)
            ->unique()
            ->values()
            ->all();

        $validated = $request->validate([
            'status' => [
                'required',
                Rule::in([
                    'pending',
                    'done',
                    'resolved',
                    'rejected',
                ]),
            ],

            'responsible_user_id' => [
                'nullable',
                'integer',
                Rule::in($allowedUsers),
            ],
        ]);

        $discrepancy->update([
            'status' => $validated['status'],

            'responsible_user_id' =>
                $validated['responsible_user_id'] ?? null,

            'resolved_at' => in_array(
                $validated['status'],
                ['resolved', 'rejected']
            ) ? ($discrepancy->resolved_at ?? now()) : null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'საკითხი წარმატებით განახლდა.',
            'status' => $discrepancy->status,
            'responsible_user_id' => $discrepancy->responsible_user_id,
        ]);
    }

    public function updateQuantity(
        Request $request,
        OrderDiscrepancy $discrepancy
    ) {
        $validated = $request->validate([
            'actual_quantity' => [
                'required',
                'integer',
                'min:0',
            ],
            'expected_current_quantity' => [
                'required',
                'integer',
                'min:0',
            ],
        ]);

        // აქ გამოიყენე იგივე ადმინისტრატორის უფლებების შემოწმება,
        // რაც updateStatus() მეთოდში გაქვს.

        $result = DB::transaction(function () use ($discrepancy, $validated) {

            $issue = OrderDiscrepancy::query()
                ->lockForUpdate()
                ->findOrFail($discrepancy->id);

            $oldQuantity = (int) $issue->actual_quantity;
            $newQuantity = (int) $validated['actual_quantity'];

            // სხვა მოთხოვნამ თუ მანამდე შეცვალა რაოდენობა,
            // ძველი მნიშვნელობიდან ცვლილება აღარ შესრულდეს.
            if ($oldQuantity !== (int) $validated['expected_current_quantity']) {
                throw ValidationException::withMessages([
                    'actual_quantity' =>
                        'რაოდენობა უკვე შეიცვალა. განაახლეთ მონაცემები და სცადეთ თავიდან.',
                ]);
            }

            if ($oldQuantity !== $newQuantity) {

                OrderDetailUserAttempt::create([
                    'order_detail_id' => $issue->order_detail_id,
                    'order_discrepancy_id' => $issue->id,
                    'user_id' => currentUser()->id,
                    'expected_quantity' => $issue->expected_quantity,
                    'entered_quantity' => $newQuantity,
                    'old_quantity' => $oldQuantity,
                    'action_type' => 'quantity_edit',
                ]);

                $issue->actual_quantity = $newQuantity;
                $issue->save();
            }

            return [
                'old_quantity' => $oldQuantity,
                'actual_quantity' => $newQuantity,
                'expected_quantity' => (int) $issue->expected_quantity,
                'difference' => $newQuantity - (int) $issue->expected_quantity,
                'changed' => $oldQuantity !== $newQuantity,
            ];
        });

        return response()->json([
            'success' => true,
            'message' => 'რაოდენობა შენახულია.',
            ...$result,
        ]);
    }
}