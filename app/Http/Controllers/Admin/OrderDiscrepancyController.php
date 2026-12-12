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
    public function index(Request $request)
    {
//        $request->validate([
//            'search' => ['nullable', 'string', 'max:100'],
//            'status' => [
//                'nullable',
//                Rule::in(['pending', 'in_review', 'resolved', 'rejected','done'])
//            ],
//            'sender_stock_id' => ['nullable', 'integer'],
//            'receiver_stock_id' => ['nullable', 'integer'],
//            'date_from' => ['nullable', 'date'],
//            'date_to' => ['nullable', 'date', 'after_or_equal:date_from'],
//        ]);

        $query = OrderDiscrepancy::query()
            ->with([
                'product',
                'order',
                'reporter',
                'senderStock',
                'receiverStock',
                'senderUser',
                'receiverUser',
            ]);
        if(currentUser()->hasRole('თანამშრომელი')){
            $query->where('reported_by',currentUser()->id)->where('status', '!=','resolved');
        }
        if ($request->filled('search')) {
            $search = trim($request->search);

            $query->where(function ($q) use ($search) {
                $q->whereHas('product', function ($productQuery) use ($search) {
                    $productQuery
                        ->where('title', 'like', "%{$search}%")
                        ->orWhere('barcode', 'like', "%{$search}%");
                });

                if (ctype_digit($search)) {
                    $q->orWhere('order_id', (int) $search)
                        ->orWhere('id', (int) $search);
                }
            });
        }
        $statuses = $request->has('status')
            ? (array) $request->input('status', [])
            : ['pending', 'done'];

        $statuses = array_intersect(
            $statuses,
            ['pending', 'done', 'resolved', 'rejected']
        );

        if (!empty($statuses)) {
            $query->whereIn('status', $statuses);
        }

        if ($request->filled('sender_stock_id')) {
            $query->where('sender_stock_id', $request->sender_stock_id);
        }

        if ($request->filled('receiver_stock_id')) {
            $query->where('receiver_stock_id', $request->receiver_stock_id);
        }

        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        // სტატისტიკა ითვლის მიმდინარე ფილტრებით მოძიებულ საკითხებს.
        $statistics = (clone $query)
            ->reorder()
            ->selectRaw('COUNT(*) as total')
            ->selectRaw("SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending")
            ->selectRaw("SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) as done")
            ->selectRaw("SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved")
            ->selectRaw("SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected")
            ->first();

        $discrepancies = $query
            ->latest('id')
            ->paginate(15)
            ->withQueryString();

        $stocks = Stock::query()
            ->orderBy('id')
            ->get();

        return view('admin.pages.orders.discrepancies.index', compact(
            'discrepancies',
            'statistics',
            'stocks'
        ));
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