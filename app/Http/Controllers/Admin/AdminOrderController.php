<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\AdminBlogStoreRequest;
use App\Http\Requests\AdminBlogUpdateRequest;
use App\Models\Blog;
use App\Models\Order;
use App\Models\OrderDetail;
use App\Models\City;
use App\Models\Stock;
use App\Models\ProductStocksInventory;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;
use App\Services\MessageService;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\OrderExport;
use Carbon\Carbon;
use App\Models\OrderDetailUserAttempt;
use Illuminate\Support\Facades\DB;

class AdminOrderController extends Controller
{
    public function index()
    {
        // 2026-12-16: ძველი „გადაზიდვების“ სია (/admin/orders/3, მიღება/გაგზავნის გარეშე) თანამშრომელს აღარ ეხსნება —
        // „უკან“ ან შენახვის შემდეგ აქ ხვდებოდა. ადმინს რჩება.
        if ((string) request()->route('order_type') === '3' && !in_array((string) request()->route('type'), ['1', '2'], true) && !currentUser()->hasRole('ადმინისტრატორი')) {
            return redirect()->route('admin.orders.index', [3, 1]);
        }
        $orderStatuses = OrderStatus::all();
		$stocks = Stock::all();
        return view('admin.pages.orders.index',compact('orderStatuses','stocks'));
    }

    public function duplicateOrder($id,$type)
    {

        $newOrder = DB::transaction(function () use ($id,$type) {

            $order = Order::with('order_details')->findOrFail($id);

            $newOrder = $order->replicate();
            $orderNumber = getTrx();
            $orderExist = Order::where('order_number',$orderNumber)->exists();
            if($orderExist){
                $orderNumber = getTrx();
            }
            // უნიკალური ან შესაცვლელი ველები
            $newOrder->order_number = $orderNumber;
            $newOrder->save();

            foreach ($order->order_details as $detail) {
                $newDetail = $detail->replicate();
                $newDetail->order_id = $newOrder->id;
                if ($type == 1){
                    $newDetail->new_quantity = 0;
                    $newDetail->user_finished_at = null;
                    $newDetail->user_id = null;
                    $newDetail->finished_at = null;
                    $newDetail->admin_id = null;
                }
                $newDetail->save();
            }

            return $newOrder;
        });

        return redirect()
            ->route('admin.orders.edit.test',[$newOrder->id, 2])
            ->with('success', 'Order duplicated successfully');
    }

    public function quantityAttempts($id)
    {
        $detail = OrderDetail::with('product')->findOrFail($id);

        $attempts = OrderDetailUserAttempt::with('user')
            ->where('order_detail_id', $detail->id)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($attempt) {
                return [
                    'entered_quantity' => $attempt->entered_quantity,
                    'expected_quantity' => $attempt->expected_quantity,
                    'user' => optional($attempt->user)->full_name ?? '-',
                    'date' => $attempt->created_at
                        ? $attempt->created_at->format('d.m.Y H:i:s')
                        : '-',
                ];
            });

        return response()->json([
            'success' => true,

            'product' => [
                'title' => optional($detail->product)->title,
                'barcode' => optional($detail->product)->barcode,
            ],

            'attempts' => $attempts,
        ]);
    }

    public function getOrdersForAjax(Request $request,$orderType = 2,$type = null): JsonResponse
    {
        $orders = Order::query();

        // Admin User
        if (currentUser()->hasRole('ადმინისტრატორი')) {
            if ($orderType == 2) {
                $orders->whereIn('order_type', [1,2])
                    // ->where('status', '!=', 4)
                    ->latest();
            } else {
                $orders->where('order_type', 3)
                    ->latest();
            }
        } else {
            $stockId = currentUser()->stock_id;

            if ($orderType == 2) {
                $orders->whereIn('order_type', [1,2])

                    ->where(function ($q) use ($stockId) {
                        $q->where(function ($q2) use ($stockId) {
                            if ($stockId) {
                                $q2->where('admin_stock_id', $stockId)
                                    ->orWhere('stock_id', $stockId);
                            }
                        });

                        // Universal visibility for unassigned orders
                        $q->orWhere(function ($q3) {
                            $q3->whereNull('admin_stock_id')
                                ->whereNull('stock_id');
                        });
                    })
                    ->latest();
            } else {
                $orders->where('order_type', 3)
                    ->latest();
            }
        }
        if($type == 2 && $request->is_completed){
            $isCompleted = $request->is_completed == 1 ? 0 : 1;

            // 2026-12-12: გაწერილი, მაგრამ ჯერ მიუტანელი გადაზიდვა სიაში რჩება (ბარათზე „მიტანა")
            if ($isCompleted === 0 && \Illuminate\Support\Facades\Schema::hasTable('order_deliveries')) {
                $orders->where(function ($q) {
                    $q->where('is_completed', 0)->orWhereIn('id', \Illuminate\Support\Facades\DB::table('order_deliveries')->whereNull('delivered_at')->select('order_id'));
                });
            } else {
                $orders->where('is_completed', $isCompleted);
            }
        }
		if($type == 2 && currentUser()->hasRole('თანამშრომელი')){
			// 2026-12-13: მძღოლი ხედავს თავის გაწერილ, ჯერ მიუტანელ შეკვეთებს (გასვლა/მიტანა)
			$gmMe = currentUser()->id;
			$orders->where(function ($q) use ($gmMe) {
				$q->where(function ($q2) { $q2->where('status',2)->where('stock_id',currentUser()->stock_id); });
				if (\Illuminate\Support\Facades\Schema::hasTable('order_delivery_drivers')) {
					$q->orWhereIn('id', \Illuminate\Support\Facades\DB::table('order_delivery_drivers as dd')->join('order_deliveries as od', 'od.order_id', '=', 'dd.order_id')->where('dd.user_id', $gmMe)->whereNull('od.delivered_at')->select('dd.order_id'));
				}
			});
		}
		if($type == 1 && currentUser()->hasRole('თანამშრომელი')){
			// 2026-12-13: მიმღები შეკვეთას ხედავს შექმნის წამიდან („მზადდება“ და „გამზადებული“)
			$orders->whereIn('status',[2,3])->where('admin_stock_id',currentUser()->stock_id);
		}

//		if($orderType == 2){


        // Apply filters
            if ($request->date_from) {
                $orders->whereDate('created_at', '>=', $request->date_from);
                // $orders1->whereDate('created_at', '>=', $request->date_from);
            }
            if ($request->date_to) {
                $orders->whereDate('created_at', '<=', $request->date_to);
                // $orders1->whereDate('created_at', '<=', $request->date_to);
            }
            if ($request->personal_num) {
                $orders->whereHas('user', fn($q) => $q->where('personal_num', $request->personal_num));
                // $orders1->whereHas('user', fn($q) => $q->where('personal_num', $request->personal_num));
            }
            if ($request->user_full_name) {
                $orders->whereHas('user', fn($q) =>
                    $q->where('name', 'LIKE', "%{$request->user_full_name}%")
                    ->orWhere('surname', 'LIKE', "%{$request->user_full_name}%")
                    ->orWhereRaw("concat(name, ' ', surname) like ?", ["%{$request->user_full_name}%"]));

                // $orders1->whereHas('user', fn($q) =>
                //     $q->where('name', 'LIKE', "%{$request->user_full_name}%")
                //     ->orWhere('surname', 'LIKE', "%{$request->user_full_name}%")
                //     ->orWhereRaw("concat(name, ' ', surname) like ?", ["%{$request->user_full_name}%"]));
            }
            if ($request->order_number) {
                $orders->where('order_number', 'like', "%{$request->order_number}%");
                // $orders1->where('order_number', 'like', "%{$request->order_number}%");
            }
            if ($orderType == 2 && $request->order_type) {
                $orders->whereIn('order_type', $request->order_type);
                // $orders1->whereIn('order_type', $request->order_type);
            }
            if ($request->status) {
                $orders->whereIn('status', $request->status);
                // $orders1->whereIn('status', $request->status);
            }
            if ($request->payment_status) {
                $orders->whereIn('payment_status', $request->payment_status);
                // $orders1->whereIn('payment_status', $request->payment_status);
            }
            if ($request->from_stock_id) {
                $orders->where('stock_id', $request->from_stock_id);
                // $orders1->whereIn('payment_status', $request->payment_status);
            }
            if ($request->stock_id) {
                $orders->where('admin_stock_id', $request->stock_id);
                // $orders1->whereIn('payment_status', $request->payment_status);
            }
//        }
        // $mergedOrders = $orders->union($orders1);

        // 2026-12-12: სიას არ სჭირდება შეკვეთის ყველა ხაზი და ჯამი — ადრე ყოველ შეკვეთაზე ჩაიტვირთებოდა და პასუხში იგზავნებოდა (10 გადაზიდვა ≈ 1.9 მბ)
        return Datatables()->of($orders)
            ->makeHidden(['order_details', 'total_price'])
            ->addIndexColumn()
            ->addColumn('formatted_order_number', function ($data) {
                return '<b class="o-num">'.e($data->order_number).'</b><span class="o-dt">'.$data->created_at->format('d.m.Y').' · '.$data->created_at->format('H:i').'</span>';
            })
            ->addColumn('formatted_user', function ($data) {
                $user = $data->user;
                $fullName = e(optional($user)->full_name);
                $tel = e(optional($user)->tel);
                $html = '<div class="o-name">'.$fullName.'</div>';
                if ($tel !== '') {
                    $html .= '<a class="o-tel" href="tel:'.$tel.'">'.$tel.'</a>';
                }
                if($data->order_type == 1){
                    $shipping_address = json_decode($data->shipping_address);
                    $city = '';
                    if($shipping_address && !empty($shipping_address->city)){
                        $city = optional(\App\Models\City::find($shipping_address->city))->city_ka;
                    }
                    $addr = trim(e($city).(($city && !empty($shipping_address->address)) ? ', ' : '').e($shipping_address->address ?? ''));
                    if ($addr !== '') {
                        $html .= '<div class="o-addr">'.$addr.'</div>';
                    }
                    $html .= '<span class="o-type">'.e($data->formatted_order_type).'</span>';
                }
                return $html;
            })
            ->addColumn('formatted_pay_status', function ($data) {
                $html = '<span class="'.$data->formatted_payment_status_color.'">'.$data->formatted_payment_status.'</span>';
                if($data->card_payment_method == 'tbc_pay'){
                    $paymentMethod = 'თიბისი ბანკი';
                }elseif($data->card_payment_method == 'bog_pay'){
                    $paymentMethod = 'საქართველოს ბანკი';
                }else{
                    $paymentMethod = 'კურიერთან გადახდა';
                }
                return $html.'<span class="o-pm">'.$paymentMethod.'</span>';
            })
            ->addColumn('formatted_stock_title', function ($data) {
                if($data->order_type == 2 || $data->order_type == 3 && $data->stock_id){
					$html = '';
					if($data->stock){
						$html .= 'გამგზ: '.$data->stock->address ?? '';
					}
					if($data->admin_stock){
						$html .= '<br> მიმღ: '.$data->admin_stock->address ?? '';
					}
                    return $html;
                }
                if($data->order_type == 1 && $data->admin_id && $data->admin_stock_id){
                    $adminInfo = $data->admin->full_name.' - '.$data->admin_stock->title ?? '';

                    $deliveryBtn = '';
                    if($data->tracking_code){
                        $deliveryBtn = '<a class="delivery_detail o-trk" style="cursor:pointer" data-id='.$data->tracking_code.'>'.$data->tracking_code.' </a>';
                    }
                    return "<span class='o-prep'>ამზადებს საწყობი</span><div class='o-st'>$adminInfo</div> $deliveryBtn";
                }
                return '<span class="o-none">—</span>';
            })
            ->addColumn('action', function ($data) use($type) {
//                $html = '';
                $html = $btn = '';


                    if (currentUser()->hasRole('ადმინისტრატორი')){
                        $html .= $btn . ' <a target="_blank" class="btn btn-primary shadow btn-xs sharp mr-1" data-bs-toggle="tooltip" data-bs-placement="top" title="ინვოისი" href="' . route('user.orders.invoice', $data->id) . '"><i class="bx bxs-file-pdf"></i></a>';
                    $html .= $btn . ' <a target="_blank" class="btn btn-primary shadow btn-xs sharp mr-1" data-bs-toggle="tooltip" data-bs-placement="top" title="ინვოისი საწყობისთვის" href="' . route('user.orders.invoice', ['id' => $data->id, 'type' => 2]) . '"><i class="bx bxs-file-pdf"></i></a>';
                }
                if($data->tracking_code){
                    $html .= $btn . ' <a target="_blank" class="btn btn-primary shadow btn-xs sharp mr-1" data-bs-toggle="tooltip" data-bs-placement="top" title="საკურიერო სტიკერი" href="'.route('admin.orders.delivery.sticker',$data->tracking_code).'"><i class="bx bxs-file-pdf"></i></a>';
                }
                if($data->status == 3 || ((int) $data->order_type === 3 && (int) $data->status === 4)){

                    $html .= $btn . ' <a target="_blank" class="btn btn-primary shadow btn-xs sharp mr-1" data-bs-toggle="tooltip" data-bs-placement="top" title="ექსელი" href="'.route('admin.orders.export.order.detail.excel',$data->id).'"><i class="mdi mdi-file-excel-outline"></i></a>';
                }
                // if (currentUser()->can('blog-edit')) {
                if(currentUser()->hasRole('ადმინისტრატორი')){

                    $html .= $btn . ' <a class="btn btn-primary shadow btn-xs sharp mr-1 order-show" data-bs-toggle="tooltip" data-bs-placement="top" title="დათვალიერება" data-id="'.$data->id.'" href="javascript:void(0)"><i class="fa fa-eye"></i></a>';
                }

                    if(currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('საწყობის თანამშრომელი') || currentUser()->hasRole('თანამშრომელი')){
                        $html .= $btn . ' <a class="btn btn-primary shadow btn-xs sharp mr-1" data-bs-toggle="tooltip" data-bs-placement="top" title="რედაქტირება" target="_blank" href="'.route('admin.orders.edit',[$data->id, $type]).'"><i class="fa fa-edit"></i></a>';

                    }
                $html .= $btn . ' <a class="btn btn-danger shadow btn-xs sharp mr-1" data-bs-toggle="tooltip" data-bs-placement="top" title="ახალი რედაქტირება" target="_blank" href="'.route('admin.orders.edit.test',[$data->id, $type]).'"><i class="fa fa-edit"></i></a>';

                    if(currentUser()->hasRole('ადმინისტრატორი') && $data->order_type == 3){
                        $html .= $btn . ' <a class="btn btn-danger shadow btn-xs sharp mr-1" data-bs-toggle="tooltip" data-bs-placement="top" title="კოპირება - აღწერის გარეშე" target="_blank" href="'.route('admin.orders.duplicate.order',[$data->id,1]).'"><i class="fa fa-copy"></i></a>';
                        $html .= $btn . ' <a class="btn btn-danger shadow btn-xs sharp mr-1" data-bs-toggle="tooltip" data-bs-placement="top" title="კოპირება - აღწერით" target="_blank" href="'.route('admin.orders.duplicate.order',[$data->id,2]).'"><i class="fa fa-copy"></i></a>';
                    }
                // }
                if ($data->payment_status != 1 && ($data->order_type == 1 && !$data->admin_id && !$data->admin_stock_id)) {
                   $html .= $btn . ' <a class="btn btn-success shadow btn-xs sharp mr-1" href="javascript:void(0)" data-bs-toggle="tooltip" data-bs-placement="top" title="შეკვეთის აღება" onclick="confirmDeliveryOrder(' . $data->id . ')"><i class="fa fa-check"></i></a>';
                }

                if((currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('საწყობის თანამშრომელი')) && $data->is_completed == 0 && ((int) $data->order_type !== 3 || (int) $data->status === 3)){
                    $html .= $btn . ' <a class="btn btn-success shadow btn-xs sharp mr-1" href="javascript:void(0)" data-bs-toggle="tooltip" data-bs-placement="top" title="შეკვეთის გაწერა" onclick="orderCompleted(' . $data->id . ')"><i class="fa fa-check"></i></a>';
                }

                if(currentUser()->hasRole('ადმინისტრატორი') && $data->payment_status != 1 && ($data->order_type == 1 && $data->admin_id && $data->admin_stock_id)){
                    $html .= $btn . ' <a class="btn btn-danger shadow btn-xs sharp mr-1" href="javascript:void(0)" data-bs-toggle="tooltip" data-bs-placement="top" title="აღებული შეკვეთის გაუქმება" onclick="orderCancel(' . $data->id . ')"><i class="fa fa-times"></i></a>';
                }

//                if($data->order_type == 3 ){
//                    $html .= $btn . ' <a class="btn btn-primary shadow btn-xs sharp mr-1" data-bs-toggle="tooltip" data-bs-placement="top" title="შეკვეთის რედაქტირება" data-id="'.$data->id.'" href="'.route('admin.orders.edit',[$data->id, $type]).'"><i class="fa fa-edit"></i></a>';
//                }
                if(currentUser()->hasRole('ადმინისტრატორი') && ($data->payment_status == 1 || $data->payment_status == 3) && ($data->status == 2 || $data->status == 1) && !$data->created_at->lt(Carbon::now()->subMinutes(30))){
                    $html .= $btn . ' <a class="btn btn-danger shadow btn-xs sharp mr-1" href="javascript:void(0)" data-bs-toggle="tooltip" data-bs-placement="top" title="შეკვეთის წაშლა" onclick="deleteOrder(' . $data->id . ')"><i class="fa fa-trash"></i></a>';
                }


                // 2026-12-12: გაწერა/მიტანა — ბარათისთვის (გადაზიდვა, „შეკვეთის აგროვების" სია)
                if ((int) $data->order_type === 3 && (int) $data->is_completed === 1) {
                    try { $gmD = \App\Http\Controllers\Admin\GmDeliveryController::info($data); if ($gmD) { $html .= '<span class="o-dlv" hidden data-j="' . e(json_encode($gmD, JSON_UNESCAPED_UNICODE)) . '"></span>'; } } catch (\Throwable $e) {}
                }
                // 2026-12-13: ისტორია (ვინ, რა, როდის — ფოტოებით)
                if ((int) $data->order_type === 3) {
                    $html .= ' <a class="btn btn-primary shadow btn-xs sharp mr-1 gm-hist" title="ისტორია" href="javascript:void(0)" onclick="window.gmHist&&window.gmHist(' . (int) $data->id . ')"><i class="fa fa-history"></i></a>';
                }
                return $html;
            })
            ->rawColumns(['order_status', 'action','formatted_user','formatted_pay_status','formatted_stock_title','formatted_order_number'])
            ->make(true);
    }

    public function create(): View
    {
        return view('admin.pages.orders.create');
    }

    public function edit($id): View
    {
        $order = Order::findOrFail($id);
        $orderStatuses = OrderStatus::all();
        $stocks = Stock::all();
        $cities = City::all();
        return view('admin.pages.orders.edit',compact('order','orderStatuses','stocks','cities'));
    }

    public function editTest($id): View
    {
        $order = Order::findOrFail($id);
        $orderStatuses = OrderStatus::all();
        $stocks = Stock::all();
        $cities = City::all();
        return view('admin.pages.orders.new_edit',compact('order','orderStatuses','stocks','cities'));
    }

    public function show($id): View
    {
        $order = Order::findOrFail($id);
        return view('admin.pages.orders.show',compact('order'));
    }

    public function orderDetailExportExcel($orderId){
		// return $orderId;
        $order = Order::findOrFail($orderId);
        \App\Http\Controllers\Admin\GmDeliveryController::logExcel($order);
        return Excel::download(new OrderExport($orderId), 'საქონლის ნუსხა - '.$order->order_number.'.xlsx');
    }

    public function renderDeliveryDetailHtml(Request $request,\App\Services\DelivoService $delivoService,\App\Services\TrackingsGeService $trackingsGeService)
    {
        $deliveryData = $trackingsGeService->orderDetail($request->tracking);
        // return $deliveryData;
        // usort($delivoService['status_changes'], function($a, $b) {
        //     return strtotime($b['status_date']) - strtotime($a['status_date']);
        // });
        if($delivoService){
            return jsonResponse(['html' => view('admin.general.orders.delivery_detail', compact('deliveryData'))->render(),'status' => 0]);
        }else{
            return jsonResponse(['status' => 2,'error' => $deliveryData['error']]);
        }
    }

    public function renderDelivoSticker($tracking,\App\Services\DelivoService $delivoService,\App\Services\TrackingsGeService $trackingsGeService)
    {
        $deliveryData = $trackingsGeService->orderDetail($tracking);
        return redirect()->to($deliveryData['label']);
    }

    public function detailShow(Request $request)
    {
        $order = Order::with(['order_details' => function ($query) {
            return $query->where('status','active'); // Get only future bookings
        }])->findOrFail($request->id);
        $orderStatuses = OrderStatus::all();
        return jsonResponse(['status' => 0,'html' => view('admin.general.orders.detail',compact('order','orderStatuses'))->render()]);;
    }

    public function editOrderDetail(Request $request)
    {
        $order = Order::findOrFail($request->id);
        return jsonResponse(['status' => 0,'html' => view('admin.general.orders.edit_order_detail',compact('order'))->render()]);;
    }

    public function editOrderProductRender(Request $request)
    {
        $orderId = $request->order_id;
        $type = $request->type;
        $order = [];
        if($request->id){
            $order = OrderDetail::findOrFail($request->id);
        }

        $products = collect(); // 2026-12-10: the window searches products itself; loading every product here only slowed it down
        return jsonResponse(['status' => 0,'html' => view('admin.general.orders.edit_order_product',compact('order','products','orderId','type'))->render()]);;
    }

    public function deleteOrderProduct(Request $request)
    {
        $order = OrderDetail::findOrFail($request->id)->update(['status' => 'removed']);
        // $products = Product::whereNotNull('img')->get();
        return jsonResponse(['status' => 0]);;
    }

    public function confirmDelivery(Request $request)
    {
        $order = Order::findOrFail($request->id);
        if(!currentUser()->stock_id){
            return jsonResponse(['status' => 2,'msg' => 'თქვენ არ გაქვთ ფილიალი არჩეული, გთხოვთ დაუკავშირდით ადმინისტრატორს!']);
        }
        if($order->admin_id && $order->admin_stock_id){
            return jsonResponse(['status' => 2,'msg' => 'საკურიერო შეკვეთა უკვე აღებულია!']);
        }
        $productIds = $order->order_details()->where('status','active')->pluck('product_id')->all();
        $stocks = Stock::whereHas('product_stocks',function($q) use($productIds) {
            return $q->whereIn('product_id',$productIds)->where('quantity','>',0);
        },count($productIds))->find(currentUser()->stock_id);
        if(!$stocks){
            return jsonResponse(['status' => 2,'msg' => 'მოთხოვნილი პროდუქტები არ აქვს თქვენს საწყობს საჭირო რაოდენობით!']);
        }
        $order->update(['admin_id' => currentUser()->id,'admin_stock_id' => currentUser()->stock_id]);
        return jsonResponse(['status' => 1]);
    }

    public function saveDetailData(Request $request){
        $ids = $request->order_detail_ids;
        $data = $request->all();
        foreach ($ids as $key => $id){
            if (isset($data['quantity_'.$id])){
                $quantity = $data['quantity_'.$id];
                $product = Product::findOrFail($data['product_ids'][$key]);
                $totalPrice = $product->sale_price * $quantity;
                $orderDetail = OrderDetail::findOrFail($id)->update([
                    'quantity' => $quantity,
                    'total_price' => $totalPrice
                ]);
            }
        }
        return \jsonResponse(['status' => 1]);
    }

    public function searchProduct(Request $request){
        $barcode = trim((string) $request->barcode);
        // მინიშნებების სია აკრეფისას: სახელი, კოდი, მოდელი — ნებისმიერი ფორმით
        if ($request->boolean('list')) {
            if (mb_strlen($barcode) < 2) {
                return jsonResponse(['status' => 1, 'items' => []]);
            }
            $items = Product::query()->where('is_hidden', 0)->gmSearch($barcode)
                ->orderByRaw('CASE WHEN barcode = ? THEN 0 WHEN title LIKE ? THEN 1 ELSE 2 END', [$barcode, addcslashes($barcode, '%_\\').'%'])
                ->limit(8)->get()
                ->map(fn ($p) => ['id' => $p->id, 'title' => $p->title, 'barcode' => $p->barcode, 'thumb' => $p->img ? $p->get_thumb_image : null]);
            return jsonResponse(['status' => 1, 'items' => $items]);
        }
        $product = null;
        if ($request->filled('id')) {
            $product = Product::find((int) $request->id);
        }
        if (!$product && $barcode !== '') {
            $product = Product::where('barcode',$barcode)->orWhere('barcodes','LIKE','%'.$barcode.'%')->first();
        }
        if (!$product && $barcode !== '') {
            $product = Product::query()->where('is_hidden', 0)->gmSearch($barcode)
                ->orderByRaw('CASE WHEN title LIKE ? THEN 0 ELSE 1 END', [addcslashes($barcode, '%_\\').'%'])->first();
        }
        if($product){
            $inventory = ProductStocksInventory::where('product_id', $product->product_id)->where('stock_id', currentUser()->stock->infinati_stock_id)
                ->orderByDesc('id')
                ->first();

            $result = [
                'status' => 1,
                'product' => $product,
                'inventory_quantity' => $inventory->actual_qty ?? null,
                'inventory_date' => $inventory ? $inventory->created_at->format('d.m.Y H:i') : null,
                'inventory_user' => $inventory->user->full_name ?? null,
            ];
            // 2026-12-09: დამმატებელი თანამშრომლის საწყობის ნაშთი — შეკვეთაში პროდუქტის დამატების ფანჯრისთვის (ნაშთი + დამატებული = ჯამი)
            $gmUserStock = currentUser()->stock;
            $result['user_stock_quantity'] = $gmUserStock ? (float) $product->product_stocks()->where('stock_id', $gmUserStock->infinati_stock_id)->sum('quantity') : null;
            $result['user_stock_name'] = $gmUserStock->address ?? null;
            if($inventory){
                $inventoryDate = Carbon::parse($inventory->date)->startOfDay();

                $movements = OrderDetail::with(['order.stock', 'order.admin_stock'])
                    ->where('product_id', $product->id)
                    ->whereHas('order', function ($query) use ($inventoryDate,$inventory) {

                        $query->where('order_type', 3)
                            ->where(
                                $query->getModel()->qualifyColumn('created_at'),
                                '>=',
                                $inventory->created_at
                            )->where('status', '!=',1)
                            ->where(function ($q) {
                                $q->where('stock_id', currentUser()->stock_id)
                                    ->orWhere('admin_stock_id', currentUser()->stock_id);
                            });
                    })
                    ->get();


                $movementTotal = $movements->sum(function ($item) {
                    $order = $item->order;

                    // თუ მიმდინარე საწყობი მიმღებია — ემატება
                    if ($order->admin_stock_id == currentUser()->stock_id) {
                        return $item->quantity;
                    }

                    // თუ მიმდინარე საწყობი გამგზავნია — აკლდება
                    if ($order->stock_id == currentUser()->stock_id) {
                        return -$item->quantity;
                    }

                    return 0;
                });

                $result['movement_total'] = $movementTotal;

                $result['calculated_quantity'] =
                    (float) ($inventory->actual_qty ?? 0) + $movementTotal;

                $result['stock_movements'] = $movements
                    ->groupBy('order_id')
                    ->map(function ($items) {

                        $order = $items->first()->order;

                        return [
                            'order_id' => $order->order_number,
                            'quantity' => $items->sum('quantity'),
                            'sender_stock_name' => $order->stock->address ?? '',
                            'receiver_stock_name' => $order->admin_stock->address ?? '',
                            'date' => $order->created_at?->format('d.m.Y H:i'),
                            'user_name' => $order ? $items->first()->admin?->full_name : '',
                        ];
                    })
                    ->values();
            }

            return response()->json($result);
        }
        return \jsonResponse(['status' => 0]);
    }

    public function saveOrderProduct(Request $request){
        $id = $request->order_id;
        if($id){
            // 2026-12-12: აგროვებისას (გადაზიდვა) რაოდენობა საწყობის ნაშთს ვერ გადააჭარბებს
            if ((string) $request->ord_type === '2') {
                $gmD = OrderDetail::with(['order.stock', 'product'])->find($id);
                if ($gmD && $gmD->order && (int) $gmD->order->order_type === 3 && $gmD->order->stock && $gmD->product) {
                    $gmAvail = max(0, (int) \App\Models\ProductStock::where('product_id', $gmD->product_id)->where('stock_id', $gmD->order->stock->infinati_stock_id)->where('quantity', '>', 0)->sum('quantity'));
                    if ((int) $request->quantity > $gmAvail) {
                        return \jsonResponse(['status' => 3, 'available' => $gmAvail, 'msg' => 'საწყობში მხოლოდ ' . $gmAvail . ' ცალია. ჩაწერე ' . $gmAvail . ' ან ნაკლები.']);
                    }
                }
            }
            $data = array_merge($request->except('order_id','main_order_id','ord_type'),['finished_at' => Carbon::now(),'admin_id' => currentUser()->id]);
            $orderDetail = OrderDetail::findOrFail($id)->update($data);
        }else{
            $orderDetail = OrderDetail::where('order_id',$request->main_order_id)->where('product_id',$request->product_id)->exists();
            if($orderDetail){
                return \jsonResponse(['status' => 0]);
            }
            $data = $request->except('order_id','main_order_id','ord_type');
            $data['order_id'] = $request->main_order_id;
            if($request->ord_type == 1){
                $data['finished_at'] = Carbon::now();
                $data['admin_id'] = currentUser()->id;
            }
            $data['total_price'] = $request->base_price * $request->quantity;
            $orderDetail = OrderDetail::create($data);
        }

        return \jsonResponse(['status' => 1]);
    }

    public function changeOrderStatus(Request $request,\App\Services\DelivoService $delivoService,\App\Services\TrackingsGeService $trackingsGeService,MessageService $messageService,\App\Services\InfinatiIntegrationService $infinatiIntegrationService){
        $order = Order::findOrFail($request->id);
        if(!currentUser()->hasRole('ადმინისტრატორი') && $order->admin_stock_id != currentUser()->stock_id && $order->stock_id != currentUser()->stock_id){
            return jsonResponse(['status' => 1,'msg' => 'აღნიშნული შეკვეთა არ ეკუთვნის თქვენს საწყობს!']);
        }

        $newStatus = $request->select;
        $comment = $request->comment ?? null;

        // Optional: validation
        if ($newStatus == 1 && empty($comment)) {
            return response()->json([
                'status' => 1,
                'msg' => 'სტატუსისთვის საჭიროა კომენტარის მითითება.'
            ]);
        }

        $tracking = $order->tracking_code;
        $msg = '';
        $err = 0;
        if($order->order_type == 1 && $request->select == 3){
            preg_match_all('!\d+!', $order->user->tel, $matches);
            $phone = implode($matches[0]);

            if (substr($phone, 0, 3) != '+995') {
                $phone = '+995' . $phone;
            }
            $shipping_address = json_decode($order->shipping_address);
            $city = City::findOrFail($shipping_address->city);
            $arr = [
                'recipient_name' => $order->user->name,
                'recipient_last_name' => $order->user->surname,
                'recipient_phone' => $phone,
                'recipient_city' => $city->trackings_city_id,
                'recipient_address' => $shipping_address->address,
                'description' => $order->order_details->count(),
                'total_price' => number_format($order['order_details']->sum('total_price') + $order->shipping_charge,2),
                'cod' => $order->card_payment_method == 'paid_cod' ? true : false
            ];
//            $res = $trackingsGeService->send($arr);
            // info($res);

            $err = 0;
            // return $res;
//            if(isset($res) && isset($res['success']) == true && isset($res['order']['tracking_code'])){
//                $tracking = $res['order']['tracking_code'];
//                $msg = '';
//                $err = 0;
//            }else{
//                $errors = $res['errors'] ?? [];
//                $allMessages = [];
//
//                foreach ($errors as $fieldErrors) {
//                    foreach ($fieldErrors as $errorMessage) {
//                        $allMessages[] = $errorMessage;
//                    }
//                }
//
//                $msgText = implode(' ', $allMessages);
//                $err = 1;
//                $msg = 'შეცდომა!. '.$msgText;
//
//                return jsonResponse(['status' => 1,'msg' => $msgText]);
//            }
        }

        // if($request->payment_status == 2 && $request->select == 4){
        //     $deliveryPrice = $order->shipping_charge;
        //     $prc = 0;
        //     if($deliveryPrice > 0){
        //         $prc = $deliveryPrice / $order->order_details()->count();
        //     }
        //     $items = $order->order_details->map(function ($detail) use($order,$prc) {
        //         return [
        //             'ItemID' => '0', // თუ გჭირდება კონკრეტული ველი, ჩაანაცვლე
        //             'GoodsAccID' => $detail->product_stocks()->where('stock_id',$order->admin_stock->infinati_stock_id)->first()->product_acc_id, // შენი ველი order_details ცხრილიდან
        //             'Quantity' => $detail->quantity,
        //             'Amount' => round($detail->base_price + $prc), // ფორმატით 2 ათწილადი
        //         ];
        //     })->toArray();

        //     $orderData = [
        //         'stock_id' => $order->admin_stock->infinati_stock_id,
        //         'date' => Carbon::parse($order->created_at)->format('Y-m-d'),
        //         'client_acc_id' => $order->user->acc_id ?? null
        //     ];

        //     $infinatiIntegrationService->saveOrder($orderData,$items);
        //     // info($orderData);
        // }

        $userTel = $order->user->tel;
        $orderId = $order->order_number;
        $code = $this->saveOrderStatus($order, (int)$request->select, ['tracking_code'=>$tracking], $comment, $messageService);
        if($request->select == 3 && $code === null && (int)$order->order_type !== 2){
            $messageService->sms($userTel,'თქვენი შეკვეთა ('.$orderId.') გამზადებულია');
        }
        if($err == 1){
            $messageService->sms('595018749','შეკვეთის ('.$orderId.') '.$msg);
        }
        if($order->order_type == 2 && $request->select == 4){
            $messageService->sms($userTel,'თქვენი შეკვეთა ('.$orderId.') დასრულებულია');
        }
        return jsonResponse(['status' => 0,'msg' => $msg]);
    }

    /**
     * სტატუსის შენახვა (2026-12-08): „ადგილიდან გატანის“ შეკვეთა „გამზადებულზე“ (3) გადასვლისას იღებს 4-ნიშნა კოდს (ფილიალში უნიკალური,
     * ბაზაში მხოლოდ ჰეში) და მომხმარებელს SMS მიდის. „დასრულებული“ (4) ასეთ შეკვეთაზე მხოლოდ კოდით (/gm-pickup/release).
     * აბრუნებს გაგზავნილ კოდს ან null-ს.
     */
    private function saveOrderStatus(Order $order, int $next, array $changes, ?string $comment, MessageService $messageService): ?string
    {
        $code = DB::transaction(function () use ($order,$changes,$next,$comment) {
            $locked = Order::whereKey($order->id)->lockForUpdate()->firstOrFail();
            $customerOrder = (int)$locked->order_type === 2; // კოდი მხოლოდ „ადგილიდან გატანას“ (მიწოდება და შიდა გადატანა ძველებურად)
            $sameStatus = (int)$locked->status === $next;
            $stock = (int)($locked->admin_stock_id ?: $locked->stock_id);
            $table = DB::table('order_pickups');
            $row = $customerOrder ? (clone $table)->where('order_id',$locked->id)->first() : null;
            // კოდიანი შეკვეთა სრულდება მხოლოდ კოდით; კოდამდე (ატვირთვამდე) გამზადებული ან SMS-ჩავარდნილი — ძველებურად
            abort_if($customerOrder && $next === 4 && !$sameStatus && $row && $row->code_hash, 422, 'გაცემისთვის შეიყვანეთ კოდი');
            $code = null;
            if ($customerOrder && $next === 3 && (!$sameStatus || !$row || !$row->code_hash)) {
                abort_unless($stock > 0,422,'ფილიალი ვერ მოიძებნა');
                for ($attempt=0; $attempt<20; $attempt++) {
                    $code = str_pad((string)random_int(0,9999),4,'0',STR_PAD_LEFT);
                    $digest = hash_hmac('sha256',$stock.':'.$code,config('app.key'));
                    try {
                        $table->updateOrInsert(['order_id'=>$locked->id],['code_hash'=>$digest,'issued_stock_id'=>$stock,'released_at'=>null,'released_by'=>null]);
                        break;
                    } catch (\Illuminate\Database\QueryException $e) {
                        if (($e->errorInfo[1] ?? null) != 1062 || $attempt === 19) {throw $e;}
                    }
                }
            } elseif ($next !== 3 && $row && $row->code_hash) {
                $table->where('order_id',$locked->id)->update(['code_hash'=>null]);
            }
            $locked->update(['status'=>$next] + $changes);
            if (!$sameStatus) {
                $locked->order_logs()->create(['status'=>$next,'user_id'=>currentUser()->id,'comment'=>$comment]);
            }
            return $code;
        });
        if ($code !== null) {
            try {
                $messageService->sms($order->user->tel,'თქვენი შეკვეთა №'.$order->order_number.' მზადაა. გაცემის კოდი: '.$code.'.');
            } catch (\Throwable $error) {
                $stock = (int)($order->admin_stock_id ?: $order->stock_id);
                DB::table('order_pickups')->where('order_id',$order->id)
                    ->where('code_hash',hash_hmac('sha256',$stock.':'.$code,config('app.key')))
                    ->update(['code_hash'=>null]);
                throw $error;
            }
        }
        return $code;
    }

    public function update(Request $request,MessageService $messageService,$id)
    {
//        return $request->all();
        $data = $request->except('city','address','type','status');
        $order = Order::findOrFail($id);
		// return $order;
        $shipping_address = json_decode($order->shipping_address);
        $shipping_address= [
            'firstname' => $shipping_address->firstname,
            'lastname'  => $shipping_address->lastname,
            'mobile'    => $shipping_address->mobile,
            'city'      => $request->city ?? null,
            'address'   => $request->address ?? null,
            'additional_information' => $shipping_address->additional_information
        ];
        $data['shipping_address'] = json_encode($shipping_address);
		// return $data;
        if ($request->filled('status')) {
            $request->validate(['status'=>'integer']);
            // 2026-12-13: გადაზიდვა „დასრულებული“ ხდება თავისით, მიღების ბოლოს (ხელით — მხოლოდ ადმინი)
            if ((int) $order->order_type === 3 && (int) $request->status === 4 && (int) $order->status !== 4 && !currentUser()->hasRole('ადმინისტრატორი')) {
                return back()->with('error', '„დასრულებული“ თავისით ხდება, როცა მაღაზია ყველაფერს მიიღებს.');
            }
            $this->saveOrderStatus($order,(int)$request->status,$data,$request->input('comment'),$messageService);
        } else {
            $order->update($data);
        }
        if($order->order_type == 3){
			// 2026-12-16: ტიპი თუ არ მოვიდა — მიმღებს „მიღებაში“, სხვას „გაგზავნაში“ (ძველ საერთო სიაში აღარ)
			$gmType = in_array((string) $request->type, ['1', '2'], true) ? (string) $request->type : ((int) currentUser()->stock_id === (int) $order->admin_stock_id ? '1' : '2');
			return redirect(route('admin.orders.index',[3,$gmType]))->with('success','შეკვეთა წარმატებით განახლდა!');
		}
        return redirect(route('admin.orders.index'))->with('success','შეკვეთა წარმატებით განახლდა!');
    }

    public function deleteOrder(Request $request)
    {
        $order = Order::findOrFail($request->id);
        if($order->payment_status == 2){
            return jsonResponse(['status' => 1,'msg' => 'შეკვეთის წაშლა შეუძლებელია!']);
        }
        $order->order_details()->delete();
        $order->order_logs()->delete();
        $order->delete();
        // $products = Product::whereNotNull('img')->get();
        return jsonResponse(['status' => 1]);;
    }

    public function orderCompleted(Request $request)
    {
        $order = Order::findOrFail($request->id);
        $order->update(['is_completed' => 1]);
        // $products = Product::whereNotNull('img')->get();
        return jsonResponse(['status' => 1]);;
    }

    public function orderCancel(Request $request)
    {
        $order = Order::findOrFail($request->id);
        $order->update(['admin_id' => null,'admin_stock_id' => null]);
        return jsonResponse(['status' => 1]);
    }

	public function updateQuantity(Request $request)
	{
	    $detail = OrderDetail::findOrFail($request->id);
		// return $detail->quantity .' - '.$request->quantity;

        // 2026-12-12: „შეინახე N" (საწყობის ნაშთზე ჩამოჭრა) მცდელობად არ ითვლება — მიმღების მცდელობებს არ ერევა
        if (!($request->type == 2 && $request->boolean('accept_stock')))
        OrderDetailUserAttempt::create([
            'order_detail_id'   => $detail->id,
            'user_id'           => currentUser()->id ?? null,
            'expected_quantity' => $detail->quantity,
            'entered_quantity'  => $request->quantity,
        ]);

		if($request->type == 1 && $detail->quantity != $request->quantity){
			return response()->json(['success' => false,'msg' => 'გთხოვთ გადაამოწმოთ რაოდენობა']);
		}
		if($request->type == 2 && $detail->finished_at){
			return response()->json(['success' => false,'msg' => 'პროდუქცია უკვე აღწერილია!']);
		}
		// 2026-12-12: გადაზიდვის აგროვება — საწყობის ნაშთზე მეტს ვერ შეინახავს; გაიგზავნება იმდენი, რამდენიც პროგრამაშია
		$gmCutFrom = null;
		if ($request->type == 2 && (int) optional($detail->order)->order_type === 3 && $detail->status === 'active' && $detail->order->stock) {
			$gmAvail = max(0, (int) \App\Models\ProductStock::where('product_id', $detail->product_id)->where('stock_id', $detail->order->stock->infinati_stock_id)->where('quantity', '>', 0)->sum('quantity'));
			if ((int) $detail->quantity > $gmAvail) {
				if (!$request->boolean('accept_stock') || (int) $request->quantity !== $gmAvail) {
					return response()->json(['success' => false, 'stock_short' => true, 'available' => $gmAvail, 'requested' => (int) $detail->quantity, 'msg' => 'საწყობში მხოლოდ ' . $gmAvail . ' ცალია.']);
				}
				$gmCutFrom = (int) $detail->quantity;
				$gmUnit = $gmCutFrom > 0 ? ((float) $detail->total_price / $gmCutFrom) : (float) optional($detail->product)->sale_price;
				$detail->quantity = $gmAvail;
				$detail->total_price = round($gmUnit * $gmAvail, 2);
			}
		}
        // ვითვლით მხოლოდ არასწორ მცდელობებს.
        $attemptCount = OrderDetailUserAttempt::query()
            ->where('order_detail_id', $detail->id)

            ->whereColumn('entered_quantity', '!=', 'expected_quantity')
            ->count();
        $validated = $request->all();
        // 4-ზე მეტი ნიშნავს მეხუთე მცდელობიდან.
        $showDiscrepancy = $request['type'] == 1
            && $attemptCount > 4
            && (int) $detail->quantity !== (int) $validated['quantity'];

        if (
            $validated['type'] == 1 &&
            (int) $detail->quantity !== (int) $validated['quantity']
        ) {
            return response()->json([
                'success' => false,
                'msg' => 'გთხოვთ გადაამოწმოთ რაოდენობა',
                'attempt_count' => $attemptCount,
                'remaining_attempts' => max(0, 5 - $attemptCount),
                'show_discrepancy' => $showDiscrepancy,
            ]);
        }
		// return $detail;
		$currentQuantity = $detail->product->product_stocks()->where('stock_id',$detail->order->stock->infinati_stock_id)->sum('quantity') - $detail->quantity;

		if($request->type == 1){
			$detail->new_quantity = $request->quantity;
			$detail->user_finished_at = Carbon::now();
			$detail->user_id = currentUser()->id;
		}else{
			$detail->finished_at = Carbon::now();
			$detail->admin_id = currentUser()->id;
		}

	    $detail->save();
		if ($gmCutFrom !== null) {
			try {
				\Illuminate\Support\Facades\DB::table('order_detail_user_attempts')->insert(['order_detail_id' => $detail->id, 'user_id' => currentUser()->id, 'expected_quantity' => (int) $detail->quantity, 'entered_quantity' => (int) $detail->quantity, 'action_type' => 'stock_cut', 'old_quantity' => $gmCutFrom, 'created_at' => now(), 'updated_at' => now()]);
			} catch (\Throwable $e) { report($e); }
			$currentQuantity = 0;
		}
		// 2026-12-13: მიღებისას — მიტანა თავისით იხურება, ბოლო ხაზზე შეკვეთა თავისით „დასრულებული“
		if ($request->type == 1) { \App\Http\Controllers\Admin\GmDeliveryController::afterReceive($detail->order_id); }

	    return response()->json(['success' => true,'current_quantity' => $currentQuantity]);
	}

    public function updateOrderDetailQuantity(Request $request)
    {
        $request->validate([
            'id' => 'required|exists:order_details,id',
            'quantity' => 'required|integer|min:1',
        ]);

        $orderDetail = OrderDetail::findOrFail($request->id);

        $orderDetail->update([
            'quantity' => $request->quantity,
//            'finished_at' => Carbon::now(),
//            'admin_id' => currentUser()->id
        ]);

        return response()->json([
            'success' => true,
            'quantity' => $orderDetail->quantity
        ]);
    }
}
