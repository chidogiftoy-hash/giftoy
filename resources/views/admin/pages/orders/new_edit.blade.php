@extends('admin.layouts.app')

@push('css')
    <style>
        /* ─── Base & Utilities ─── */
        .removed { text-decoration: line-through; color: gray; }
        .green { background-color: #9eff9e; }

        /* ─── Product Box ─── */
        .product-box {
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .product-img img {
            width: 70px;
            height: 70px;
            object-fit: cover;
            border-radius: 12px;
            background: #f8f8f8;
            padding: 4px;
        }
        .product-info { display: flex; flex-direction: column; }
        .product-title { font-weight: 600; font-size: 15px; color: #222; }
        .product-barcode { font-size: 12px; color: #888; margin-top: 2px; }

        /* ─── Actions ─── */
        .action-wrap { display: flex; gap: 6px; }
        .action-wrap .btn { padding: 6px 10px; font-size: 13px; }

        /* ─── Modal & Animations ─── */
        #imgModal {
            display: none; position: fixed; top: 0; left: 0;
            width: 100%; height: 100%; background: rgba(0,0,0,0.85);
            z-index: 9999; justify-content: center; align-items: center;
        }
        #modalImg { animation: zoomIn 0.25s ease; max-width: 90%; max-height: 90%; border-radius: 10px; }
        @keyframes zoomIn {
            from { transform: scale(0.8); opacity: 0; }
            to { transform: scale(1); opacity: 1; }
        }
        #closeImgModal {
            position: absolute; top: 20px; right: 25px;
            font-size: 30px; color: #fff; cursor: pointer; z-index: 10000;
        }

        /* ─── Scanner Modal ─── */
        #scannerModal {
            display: none; position: fixed; top: 0; left: 0;
            width: 100%; height: 100%; background: #000;
            z-index: 99999; flex-direction: column;
            align-items: center; justify-content: center;
        }
        #scannerVideo { width: 100%; height: 100%; object-fit: cover; display: block; }
        .scanner-guide {
            position: absolute; top: 50%; left: 50%;
            transform: translate(-50%, -50%);
            width: 75%; height: 90px;
            border: 2px solid rgba(255,255,255,0.85);
            border-radius: 6px; pointer-events: none;
        }
        .scanner-label {
            position: absolute; top: calc(50% + 60px); left: 50%;
            transform: translateX(-50%);
            color: rgba(255,255,255,0.7); font-size: 13px;
            pointer-events: none;
        }
        .scanner-close {
            position: absolute; top: 20px; right: 20px;
            background: rgba(255,0,0,0.85); color: #fff;
            border: none; width: 44px; height: 44px;
            border-radius: 50%; font-size: 22px;
            z-index: 100000; cursor: pointer;
        }

        /* ─── Pagination ─── */
        .pagination {
            display: flex !important; flex-wrap: wrap; gap: 6px;
        }
        .pagination .page-item { display: block !important; }
        .pagination .page-link {
            display: block !important; padding: 8px 14px;
            border-radius: 10px; border: 1px solid #ddd;
            color: #333; background: #fff; text-decoration: none;
        }
        .pagination .active .page-link {
            background: #556ee6; border-color: #556ee6; color: #fff;
        }
        .pagination .disabled .page-link { opacity: .5; }
        .pagination .page-link[aria-label="Previous"]::after {
            content: "უკან"; font-size: 13px; font-weight: 600; margin-left: 4px;
        }
        .pagination .page-link[aria-label="Next"]::before {
            content: "წინ "; font-size: 13px; font-weight: 600; margin-right: 4px;
        }

        /* ─── Mobile Filter ─── */
        .mob-filtres { display: none; }
        .is-fixed {
            position: fixed; top: 0; left: 0; width: 100%;
            z-index: 999; background: #fff; padding: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.05);
            margin-top: 70px; transition: all 0.2s ease;
        }
        .filter-placeholder { height: 60px; }

        /* ─── Mobile Orders ─── */
        .mobile-orders { display: none; }
        .order-card-new {
            background: #fff; border-radius: 14px;
            padding: 12px; margin-bottom: 12px; border: 1px solid #eee;
        }
        .order-card-new.finished { background: #bee598; }
        .order-row { display: flex; gap: 10px; }
        .product-img-new {
            width: 100px; height: 80px;
            border-radius: 10px; object-fit: cover;
        }
        .barcode-blue {
            background: #2f6bff00; color: #2f6bff;
            padding: 6px 10px; border-radius: 8px;
            font-size: 13px; font-weight: 600;
        }
        .datamatrix-box {
            background: #f4f2ff; color: #5a46ff;
            padding: 2px 6px; border-radius: 8px;
            border: 1px solid #4444440a; margin-top: 5px; font-size: 13px;
        }
        .product-title-new { font-weight: 600; margin-top: 5px; }
        .product-meta { font-size: 13px; color: #777; }
        .qty-row { display: flex; gap: 6px; margin-top: 30px; }
        .qty-row button {
            width: 32px; height: 32px;
            border: none; border-radius: 6px;
        }
        .minus { background: #ffe5e5; }
        .plus { background: #e6ffe9; }
        .qty-input {
            width: 45px; text-align: center;
            border: 1px solid #4444441c; border-radius: 5px;
        }
        .done-btn {
            flex: 1; background: #000; color: #00ff88;
            border-radius: 10px; border: none;
        }
        .no-img {
            width: 70px; height: 70px; background: #f3f3f3;
            border-radius: 10px; display: flex;
            align-items: center; justify-content: center; font-size: 24px;
        }
        .old-qty { font-size: 20px; }

        /* ─── Responsive ─── */
        @media (max-width: 768px) {
            .mob-filtres { display: block; }
            .mobile-orders { display: block; }
            .table > tbody { display: none; }
            .page-content { padding: 0; }
            .card-body { padding: 10px; }

            #orderTable thead { display: none; }
            #orderTable tbody tr {
                display: block; border-radius: 12px;
                padding: 12px; margin-bottom: 12px;
                box-shadow: 0 5px 15px rgba(0,0,0,0.05);
            }
            #orderTable tbody td {
                display: flex; justify-content: space-between;
                align-items: center; padding: 6px 0; border: none;
            }
            #orderTable tbody td::before {
                content: attr(data-label);
                font-weight: 600; color: #888; font-size: 13px;
            }
            #orderTable img {
                height: 70px !important; width: 70px !important;
                object-fit: contain; border-radius: 8px;
                margin-right: 8px; padding: 0; background: #fff;
            }
            .product-cell { display: flex; align-items: center; gap: 10px; }
            .actions { justify-content: flex-end; gap: 5px; }

            .product-box { align-items: flex-start; }
            .product-img img { width: 55px; height: 55px; }
            .product-title { font-size: 14px; }
            .product-barcode { font-size: 11px; }

            .action-wrap { width: 100%; }
            .action-wrap .btn {
                width: 50%; display: flex;
                justify-content: center; align-items: center;
                gap: 6px; font-size: 13px;
                padding: 10px; border-radius: 10px;
            }
            .action-wrap .btn span { display: inline; }

            .product-img-new-wrap {
                width: 100px; height: 80px; position: relative;
            }
            .product-img-new {
                object-fit: contain; border-radius: 10px; background: #f5f5f5;
            }
        }

        @media (max-width: 600px) {
            .mob-filtres { display: block; }
        }

        @media (max-width: 768px) {
            .pagination-wrap { padding-bottom: 10px; }
            .pagination .page-link { padding: 6px 10px; font-size: 13px; }
        }
    </style>
@endpush

@section('content')
    @php
        $type = request()->type;

$isReceiver = $type == 1; // მიმღები
$isSender   = $type == 2; // გამგზავნი

$query = request('search');

$orderProductsQuery = $order->order_details()
    ->with('product')
;


// =====================
// ROLE FILTERS (FIXED LOGIC)
// =====================

// 🚚 SENDER (გამგზავნი)
// 👉 ვაჩვენებთ ყველაფერს რაც "შესაგროვებელია" + რაც უკვე შესრულდა
if ($isSender) {
    $orderProductsQuery
        ->where(function ($q) {
            $q->whereNull('finished_at')
              ->orWhereNotNull('finished_at');
        });
}

// 📦 RECEIVER (მიმღები)
if ($isReceiver) {
    $orderProductsQuery

        ->where('quantity','>',0)
        ->whereNotNull('finished_at')
       ->orderByRaw('user_finished_at IS NOT NULL ASC')
        ->orderByRaw('user_finished_at IS NULL DESC')
        ->orderBy('user_finished_at', 'asc');
}

if($isSender && \request()->user_id){
    $orderProductsQuery->where('admin_id',\request()->user_id);
}

if($isReceiver && \request()->user_id){
    $orderProductsQuery->where('user_id',\request()->user_id);
}

// =====================
// SEARCH
// =====================

if ($query) {
    $orderProductsQuery->whereHas('product', function ($q) use ($query) {
        $q->where('title', 'LIKE', "%{$query}%")
          ->orWhere('barcode', 'LIKE', "%{$query}%")
          ->orWhere('id', 'LIKE', "%{$query}%");
    });
}


// =====================
// PAGINATION
// =====================

$orderProducts = $orderProductsQuery->paginate(20);


// =====================
// COUNTS (CORRECT)
// =====================

$baseQuery = $order->order_details();
$userId = \request()->user_id;
$userIds = [];
$fullNotCollectedCount = 0;
$fullCollectedCount = 0;
if ($isSender) {

    $fullCollectedCount = (clone $baseQuery)
    ->when($userId, function ($q) use ($userId) {
            $q->where('admin_id', $userId);
        })
        ->whereNotNull('finished_at')
        ->where('quantity','>',0)
        ->count();

    $fullNotCollectedCount = (clone $baseQuery)
    ->when($userId, function ($q) use ($userId) {
            $q->where('admin_id', $userId);
        })
        ->whereNull('finished_at')
        ->count();

    $userIds = (clone $baseQuery)->pluck('admin_id')->all();
}

if ($isReceiver) {

    $fullCollectedCount = (clone $baseQuery)
    ->when($userId, function ($q) use ($userId) {
            $q->where('user_id', $userId);
        })
        ->whereNotNull('user_finished_at')
        ->where('new_quantity', '>', 0)
        ->count();

    $fullNotCollectedCount = (clone $baseQuery)
    ->when($userId, function ($q) use ($userId) {
            $q->where('user_id', $userId);
        })
        ->whereNull('user_finished_at')
        ->where('quantity','>',0)
        ->whereNotNull('finished_at')
        ->count();

    $userIds = (clone $baseQuery)->pluck('user_id')->all();
}


// =====================
// UI FILTER
// =====================

$collected = $orderProducts->getCollection()
    ->filter(function ($item) use ($isReceiver) {

        if ($isReceiver) {
            return !is_null($item->user_finished_at)
                && $item->new_quantity > 0;
        }

        return !is_null($item->finished_at);
    });

$notCollected = $orderProducts->getCollection()
    ->filter(function ($item) use ($isReceiver) {

        if ($isReceiver) {
            return $item->quantity > 0 && is_null($item->user_finished_at);
        }

        return is_null($item->finished_at);
    });

$users = App\Models\User::whereIn('id',$userIds)->get();
    @endphp

    <div class="page-content">
        <div class="container-fluid">
            <!-- Page Title -->
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18">შეკვეთის რედაქტირება</h4>
                    </div>
                </div>
            </div>

            <!-- Edit Form -->
            <div class="row">
                <div class="col-12">
                    <div class="card">
                        <div class="card-body">
                            @if ($errors->any())
                                <div class="alert alert-danger">
                                    <strong>Whoops!</strong> There were some problems with your input.<br><br>
                                    <ul>
                                        @foreach($errors->all() as $error)
                                            <li>{{ $error }}</li>
                                        @endforeach
                                    </ul>
                                </div>
                            @endif

                            <form action="{{ route('admin.orders.update', $order->id) }}" method="POST" enctype="multipart/form-data">
                                @csrf
                                <input type="hidden" value="{{ $type }}" name="type">

                                <!-- Status -->
                                <div class="mb-3 row">
                                    <label class="col-md-2 col-form-label">სტატუსი</label>
                                    <div class="col-md-10">
                                        <select class="form-control" name="status">
                                            @foreach($orderStatuses as $orderStatus)
                                                <option value="{{ $orderStatus['key'] }}" @selected($orderStatus['key'] == $order->status)>
                                                    {{ $orderStatus['title'] }}
                                                </option>
                                            @endforeach
                                        </select>
                                    </div>
                                </div>
                                @if($order->order_type == 3)
                                    <div class="mb-3 row order_type_office">
                                        <label class="col-md-2 col-form-label">გამგზავნი ფილიალი</label>
                                        <div class="col-md-10">
                                            <select class="form-control" name="stock_id">
                                                <option value="">აირჩიეთ</option>
                                                @foreach($stocks as $stock)
                                                    <option value="{{ $stock->id }}" @selected($stock->id == $order->stock_id)>
                                                        {{ $stock->address }}
                                                    </option>
                                                @endforeach
                                            </select>
                                        </div>
                                    </div>

                                    <div class="mb-3 row order_type_office">
                                        <label class="col-md-2 col-form-label">მიმღები ფილიალი</label>
                                        <div class="col-md-10">
                                            <select class="form-control" name="admin_stock_id">
                                                <option value="">აირჩიეთ</option>
                                                @foreach($stocks as $stock)
                                                    <option value="{{ $stock->id }}" @selected($stock->id == $order->admin_stock_id)>
                                                        {{ $stock->address }}
                                                    </option>
                                                @endforeach
                                            </select>
                                        </div>
                                    </div>
                                @endif
                                <!-- Stock (Office) -->
                                <div class="mb-3 row order_type_office" @if($order->order_type != 2) style="display:none" @endif>
                                    <label class="col-md-2 col-form-label">ფილიალი</label>
                                    <div class="col-md-10">
                                        <select class="form-control" name="stock_id">
                                            <option value="">აირჩიეთ</option>
                                            @foreach($stocks as $stock)
                                                <option value="{{ $stock->id }}" @selected($stock->id == $order->stock_id)>
                                                    {{ $stock->title }}
                                                </option>
                                            @endforeach
                                        </select>
                                    </div>
                                </div>

                                <!-- Courier Address -->
                                <div class="order_type_courier" @if($order->order_type != 1) style="display:none" @endif>
                                    <div class="mb-3 row">
                                        <label class="col-md-2 col-form-label">ქალაქი</label>
                                        <div class="col-md-10">
                                            <select class="form-control" name="city">
                                                <option value="">აირჩიეთ</option>
                                                @foreach($cities as $city)
                                                    <option value="{{ $city->id }}" @isset($shipping_address->city) @selected($city->id == $shipping_address->city) @endisset>
                                                        {{ $city->city_ka }}
                                                    </option>
                                                @endforeach
                                            </select>
                                        </div>
                                    </div>
                                    <div class="mb-3 row">
                                        <label class="col-md-2 col-form-label">მისამართი</label>
                                        <div class="col-md-10">
                                            <input type="text" class="form-control" name="address"
                                                   value="@isset($shipping_address->address) {{ $shipping_address->address }} @endisset">
                                        </div>
                                    </div>
                                </div>

                                <div class="col-12 mt-3">
                                    <button type="submit" class="btn btn-primary mb-2">განახლება</button>
                                </div>
                            </form>

                            <!-- Filter Bar -->
                            <div id="mobileFilter" class="d-flex align-items-center">
                                <a class="btn btn-sm btn-primary shadow btn-xs sharp mr-1 edit-order-detail" href="javascript:void(0)">
                                    <i class="fa fa-plus"></i>
                                </a>
                                <!-- SELECT -->
                                <select id="filterType"
                                        class="form-control"
                                        style="margin-left:5px; height:29px; width:120px;">
                                    <option value="">ყველა</option>
                                    @foreach($users as $user)
                                        <option value="{{ $user->id }}" @selected($user->id == \request()->user_id)>{{ $user->full_name }}</option>
                                    @endforeach
                                </select>
                                <input type="text" id="filterInput" class="form-control filter mob-filtres"
                                       autofocus data-col="0" style="margin-left: 5px; height: 29px;"
                                       placeholder="შეიყვანეთ საძიებო სიტყვა">
                                <button type="button" id="scanBarcodeBtn" class="btn btn-sm btn-dark" style="margin-left:5px; height:29px;">
                                    <svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <circle cx="12" cy="13" r="3" stroke="#ffffff" stroke-width="1.5"/>
                                        <path opacity="0.5" d="M9.77778 21H14.2222C17.3433 21 18.9038 21 20.0248 20.2646C20.51 19.9462 20.9267 19.5371 21.251 19.0607C22 17.9601 22 16.4279 22 13.3636C22 10.2994 22 8.76721 21.251 7.6666C20.9267 7.19014 20.51 6.78104 20.0248 6.46268C19.3044 5.99013 18.4027 5.82123 17.022 5.76086C16.3631 5.76086 15.7959 5.27068 15.6667 4.63636C15.4728 3.68489 14.6219 3 13.6337 3H10.3663C9.37805 3 8.52715 3.68489 8.33333 4.63636C8.20412 5.27068 7.63685 5.76086 6.978 5.76086C5.59733 5.82123 4.69555 5.99013 3.97524 6.46268C3.48995 6.78104 3.07328 7.19014 2.74902 7.6666C2 8.76721 2 10.2994 2 13.3636C2 16.4279 2 17.9601 2.74902 19.0607C3.07328 19.5371 3.48995 19.9462 3.97524 20.2646C5.09624 21 6.65675 21 9.77778 21Z" stroke="#ffffff" stroke-width="1.5"/>
                                        <path d="M19 10H18" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>
                                    </svg>
                                </button>
                                <button type="button" onclick="clearFilter()" class="btn btn-sm btn-danger" style="margin-left: 5px; height: 29px;">✕</button>
                            </div>

                            <!-- Desktop Table -->
                            <table class="table" id="orderTable">
                                <thead>
                                <tr>
                                    <th>პროდუქტი</th>
                                    <th>საწყობის რ-ბა</th>
                                    <th>ფასი</th>
                                    <th>რაოდენობა</th>
                                    <th></th>
                                </tr>
                                <tr>
                                    <th><input type="text" class="form-control filter" data-col="0"></th>
                                    <th></th><th></th><th></th><th></th>
                                </tr>
                                </thead>
                                <tbody>
                                @foreach($orderProducts as $orderDetail)
                                    @php
                                        $isFinished = ($isSender && $orderDetail->finished_at) || ($isReceiver && $orderDetail->user_finished_at);
                                        $rowClass = $orderDetail->status == 'removed' ? 'removed' : '';
                                        $rowClass .= $isFinished ? ' green' : '';
                                    @endphp
                                    <tr class="{{ trim($rowClass) }}">
                                        <td>
                                            <div class="product-box">
                                                <div class="product-img">
                                                    <img src="{{ $orderDetail->product->get_image }}" data-src="{{ $orderDetail->product->get_image }}"
                                                         class="preview-img lazy" style="cursor:pointer;">
                                                </div>
                                                <div class="product-info">
                                                    <div class="product-title">#{{ $orderDetail->product->barcode }}</div>
                                                    <div class="product-barcode">{{ $orderDetail->product->title }}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td data-label="რ-ბა">
                                            @if($isSender && $order->stock_id)
                                                {{ $orderDetail->product->product_stocks()->where('stock_id', $order->stock->infinati_stock_id)->sum('quantity') }}
                                            @elseif($isReceiver)
                                                {{ $orderDetail->product->product_stocks()->where('stock_id', currentUser()->stock->infinati_stock_id)->sum('quantity') }}
                                            @endif
                                        </td>
                                        <td data-label="ფასი">{{ number_format($orderDetail->base_price, 2) }}</td>
                                        <td data-label="რაოდენობა" class="old-qty">
                                            @if($isSender) {{ $orderDetail->quantity }} @endif

                                            @if(currentUser()->hasRole('ადმინისტრატორი'))
                                                    <a href="javascript:void(0)" class="btn btn-outline-info mb-2 show-quantity-attempts" data-id="{{ $orderDetail->id }}" data-title="{{ $orderDetail->product->title }}" title="ლოგების ნახვა" style="font-size: 11px; margin-left: 5px;">

                                                        <i class="fa fa-eye"></i>
                                                    </a>
                                                @endif
                                        </td>
                                        <td>
                                            @if($orderDetail->status == 'active')
                                                <div class="action-wrap">
                                                    @if($isSender && !$orderDetail->finished_at)
                                                        <a class="btn btn-primary edit-order-detail" data-id="{{ $orderDetail->id }}">
                                                            <i class="fa fa-edit"></i> <span>შეცვლა</span>
                                                        </a>
                                                        <input type="hidden" class="form-control new-qty" min="1" max="{{ $orderDetail->quantity }}"
                                                               value="{{ $orderDetail->quantity }}" data-id="{{ $orderDetail->id }}">
                                                        <a class="btn btn-success save-qty" data-id="{{ $orderDetail->id }}">
                                                            💾 <span>შენახვა</span>
                                                        </a>
                                                        <a href="javascript:void(0)" data-id="{{ $orderDetail->product->id }}"
                                                           class="btn btn-outline-primary waves-effect waves-light mb-2 quantity_update">
                                                            ნაშთის განახლება
                                                        </a>
                                                    @elseif($isSender && $orderDetail->finished_at)
                                                        <p>{{ $orderDetail->admin->full_name ?? '-' }}</p>
                                                        <p>{{ Carbon\Carbon::parse($orderDetail->finished_at)->format('d.m.Y H:i') }}</p>
                                                    @elseif($isReceiver && !$orderDetail->new_quantity)
                                                        <input type="number" class="form-control new-qty" min="1" max="{{ $orderDetail->new_quantity }}"
                                                               value="{{ $orderDetail->new_quantity }}" data-id="{{ $orderDetail->id }}">
                                                        <a class="btn btn-success save-qty" data-id="{{ $orderDetail->id }}">
                                                            💾 <span>შენახვა</span>
                                                        </a>
                                                    @endif
                                                </div>
                                            @elseif($isSender && $orderDetail->finished_at)
                                                <p>{{ $orderDetail->admin->full_name ?? '-' }}</p>
                                                <p>{{ Carbon\Carbon::parse($orderDetail->finished_at)->format('d.m.Y H:i') }}</p>
                                            @endif
                                        </td>
                                    </tr>
                                @endforeach
                                </tbody>
                            </table>

                            <!-- Mobile View -->
                            <div class="mobile-orders">
                            <div class="d-flex justify-content-center mt-4 pagination-wrap">
                                {{ $orderProducts->withQueryString()->links() }}
</div>


                                <p>შესაგროვებელი პროდუქტები ({{ $fullNotCollectedCount }})</p>
                                <p>შეგროვებული პროდუქტები ({{ $fullCollectedCount }})</p>
                                <!-- Not Collected -->
                                @if($notCollected->count())
                                    <div class="section-title pending" style="color: #2f6bff; margin-bottom: 10px;">
                                        <svg fill="#2f6bff" width="15px" height="15px" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M256,409.7,152.05,305.75,173.5,284.3l67.33,67.32V34h30.34V351.62L338.5,284.3,360,305.75ZM445.92,351v93.22a3.61,3.61,0,0,1-3.47,3.48H69.15a3.3,3.3,0,0,1-3.07-3.48V351H35.74v93.22A33.66,33.66,0,0,0,69.15,478h373.3a33.85,33.85,0,0,0,33.81-33.82V351Z"/>
                                        </svg>
                                        შესაგროვებელი პროდუქტები
                                        <span style="background: #e7f1ee; font-size: 10px; padding: 5px; border-radius: 5px;">@if(\request()->type == 2){{ $fullNotCollectedCount }}@else {{ $fullNotCollectedCount }} @endif</span>
                                    </div>
                                    @foreach($notCollected as $orderDetail)
                                        @include('admin.pages.orders.partials.mobile-card', [
                                            'orderDetail' => $orderDetail,
                                            'isOffice' => $isSender,
                                            'isCourier' => $isReceiver,
                                            'order' => $order,
                                            'finished' => false
                                        ])
                                    @endforeach
                                @endif

                                <!-- Collected -->
                                @if($collected->count())
                                    <div class="section-title success" style="color: #0c8a3d; margin-bottom: 10px;">
                                        <svg width="15px" height="15px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <circle cx="12" cy="12" r="10" stroke="#0c8a3d" stroke-width="1.5"/>
                                            <path d="M8.5 12.5L10.5 14.5L15.5 9.5" stroke="#0c8a3d" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                        </svg>
                                        შეგროვებული პროდუქტები ({{ $fullCollectedCount }})
                                    </div>
                                    @foreach($collected as $orderDetail)
                                        @include('admin.pages.orders.partials.mobile-card', [
                                            'orderDetail' => $orderDetail,
                                            'isOffice' => $isSender,
                                            'isCourier' => $isReceiver,
                                            'order' => $order,
                                            'finished' => true
                                        ])
                                    @endforeach
                                @endif
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Modals -->
    <div class="modal fade" id="modal_form_detail" tabindex="-1" role="dialog" aria-labelledby="exampleStandardModalLabel"
         data-bs-backdrop="static" aria-hidden="true">
         <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable"
         role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="modal_title">პროდუქტის რედაქტირება</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <div class="htmlDisplay"></div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-danger" data-bs-dismiss="modal">
                        <i class="fa fa-times mr-2" aria-hidden="true"></i> დახურვა
                    </button>
                </div>
            </div>
        </div>
    </div>

    <div id="imgModal">
        <span id="closeImgModal">&times;</span>
        <img id="modalImg">
    </div>

    <div class="modal fade" id="barcodeScannerModal" tabindex="-1" aria-labelledby="scannerModalTitle" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="scannerModalTitle">შტრიხკოდის სკანირება · V4.3</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="დახურვა"></button>
                </div>
                <div class="modal-body p-0" style="overflow-y:auto;-webkit-overflow-scrolling:touch;">
                    <iframe id="giftoyScannerFrame" title="Giftoy შტრიხკოდის სკანერი"
                        data-src="{{ asset('assets/giftoy-scanner/index.html') }}"
                        allow="camera; vibrate" src="about:blank"
                        style="display:block;width:100%;height:75vh;height:75dvh;min-height:320px;border:0;"></iframe>
                </div>
            </div>
        </div>
    </div>
<div id="scannerModal" style="
    display:none;
    position:fixed;
    top:0; left:0;
    width:100%; height:100%;
    background:#000;
    z-index:99999;
    flex-direction:column;
    align-items:center;
    justify-content:center;
">
    <video id="scannerVideo"
        playsinline
        muted
        autoplay
        style="width:100%; height:100%; object-fit:cover; display:block;">
    </video>

    <!-- aim guide -->
    <div style="
        position:absolute;
        top:50%; left:50%;
        transform:translate(-50%,-50%);
        width:75%; height:90px;
        border:2px solid rgba(255,255,255,0.85);
        border-radius:6px;
        pointer-events:none;
    "></div>

    <!-- label -->
    <div style="
        position:absolute;
        top:calc(50% + 60px); left:50%;
        transform:translateX(-50%);
        color:rgba(255,255,255,0.7);
        font-size:13px;
        pointer-events:none;
    ">შტრიხ კოდი მიუახლოვეთ ჩარჩოს</div>

    <!-- close -->
    <button type="button" aria-label="დახურვა" onclick="stopScanner()" style="
        position:absolute;
        top:20px; right:20px;
        background:rgba(255,0,0,0.85);
        color:#fff; border:none;
        width:44px; height:44px;
        border-radius:50%;
        font-size:22px;
        z-index:100000;
        cursor:pointer;
    ">✕</button>
</div>

@endsection

@push('js')
    <script src="https://unpkg.com/html5-qrcode"></script>
    <script src="https://unpkg.com/@zxing/library@0.19.1/umd/index.min.js"></script>
    <script src="{{ asset('/admin/lozad.min.js') }}"></script>

    <script>
        // ─── Lazy Loading ───
        lozad().observe();

        // ─── Filter Logic ───
        let filterTimer;
        let lastFilterValue = '';

        $('#filterInput').on('input', function() {

            const value = $(this).val().trim();
            console.log(value)
            if (value === lastFilterValue) return;
            lastFilterValue = value;
            clearTimeout(filterTimer);
            filterTimer = setTimeout(() => {
                const url = new URL(window.location.href);
                value.length > 0 ? url.searchParams.set('search', value) : url.searchParams.delete('search');
                window.location.href = url.toString();
            }, 800);
        });
        $('#filterType').on('change', function () {
            const value = $(this).val().trim();
            console.log(value)
            const url = new URL(window.location.href);
            value.length > 0 ? url.searchParams.set('user_id', value) : url.searchParams.delete('user_id');
            window.location.href = url.toString();
        });
        // Client-side filter
        $('.filter, #filterInput').on('keyup', function() {
            const value = $(this).val().toLowerCase().trim();
            $('#orderTable tbody tr').each(function() {
                $(this).toggle($(this).text().toLowerCase().indexOf(value) !== -1);
            });
            $('.order-card-new').each(function() {
                const text = ($(this).data('search') || '').toString().toLowerCase();
                $(this).toggle(text.indexOf(value) !== -1);
            });
        });

        // Save filter to localStorage
        $('#filterInput').on('keyup', function() {
            localStorage.setItem('filterInputValue', $(this).val());
        });

        // Restore filter on load
        $(function() {
            const saved = localStorage.getItem('filterInputValue');
            if (saved) {
                $('#filterInput').val(saved).trigger('keyup');
            }
        });

        function clearFilter() {
            localStorage.removeItem('filterInputValue');
            $('#filterInput').val('');

            const url = new URL(window.location.href);
            url.searchParams.delete('search');

            // Reset to page 1 when clearing search
            url.searchParams.delete('page');

            window.location.href = url.toString();
        }

        // ─── Order Type Toggle ───
        $(document).ready(function() {
            $('#order_type').change(function() {
                $('.next-btn-shipping').show();
                if (this.value == 2) {
                    $('.order_type_courier').hide();
                    $('.order_type_office').show();
                } else {
                    $('.order_type_courier').show();
                    $('.order_type_office').hide();
                }
            });
        });

        // ─── Quantity Controls ───
        $(document).on('click', '.btn-increment', function() {
            const input = $(this).siblings('.quantity-field');
            input.val(parseInt(input.val()) + 1);
        });

        $(document).on('click', '.btn-decrement', function() {
            const input = $(this).siblings('.quantity-field');
            input.val(Math.max(1, parseInt(input.val()) - 1));
        });

        // ─── Save Quantity ───
        $(document).on('click', '.save-qty', function() {
            const $this = $(this);
            const row = $this.closest('.qty-row, td');
            const id = $this.data('id');
            const input = row.find('.new-qty');
            const newQty = parseInt(input.val() || $this.data('sum'));
            const img = row.find('img').attr('src');

            localStorage.setItem('orderScroll', window.scrollY);

            Swal.fire({
                title: 'დარწმუნებული ხარ ააგროვე (' + newQty + ') რაოდენობა?',
                imageUrl: img,
                imageWidth: 120,
                imageHeight: 120,
                imageAlt: 'პროდუქტი',
                showCancelButton: true,
                confirmButtonText: 'დიახ',
                cancelButtonText: 'გაუქმება',
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33'
            }).then((result) => {
                if (!result.isConfirmed) return;

                $.ajax({
                    url: '{{ route("admin.orders.order.update.quantity") }}',
                    type: 'POST',
                    data: {
                        _token: '{{ csrf_token() }}',
                        id: id,
                        quantity: newQty,
                        type: '{{ $type }}'
                    },
                    success: function(res) {
                        if (res.success) {
                            Swal.fire({
                                title: 'წარმატებული!',
                                text: "დარჩენილი რაოდენობაა: " + res.current_quantity,
                                icon: 'success',
                                showConfirmButton: false,
                                timer: 2000
                            }).then(() => location.reload());
                        } else {
                            if (res.show_discrepancy) {
                                $this.closest('td')
                                    .find('.btn-report-discrepancy')
                                    .show();
                            }
                            Swal.fire({
                                title: 'შეცდომა!',
                                text: res.msg,
                                icon: 'warning',
                                showCancelButton: false
                            }).then(() => location.reload());
                        }
                    },
                    error: function() {
                        Swal.fire({ icon: 'error', title: 'შეცდომა', text: 'დაფიქსირდა შეცდომა' });
                    }
                });
            });
        });

        // ─── Quantity Update ───
        $(document).on('click', '.quantity_update', function() {
            const id = $(this).data('id');
            $.ajax({
                url: "{{ route('admin.products.update.quantity') }}",
                method: "POST",
                data: { _token: '{{ csrf_token() }}', id: id },
                success: function(msg) {
                    if (msg.status == 0) {
                        $('.htmlDisplay').html(msg.html);
                        Swal.fire('წარმატებული!', 'რაოდენობა წარმატებით განახლდა!', 'success');
                    } else if (msg.status == 2) {
                        $('.htmlDisplay').html(`<h3 align=center class=text-danger>${msg.error}</h3>`);
                    } else {
                        $('.htmlDisplay').html('<h3 align=center class=text-danger>შეკვეთაზე ინფორმაცია ვერ მოიძებნა!</h3>');
                    }
                },
                error: function() {
                    alert('შეცდომა, გაიმეორეთ მოქმედება.');
                }
            });
        });

        // ─── Delete Order Product ───
        function deleteOrderProduct(id) {
            Swal.fire({
                title: 'ნამდვილად გსურთ შეკვეთის პროდუქციის წაშლა?',
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33',
                confirmButtonText: 'დიახ!',
                cancelButtonText: 'არა!',
                preConfirm: function() {
                    return new Promise(function(resolve) {
                        $('.swal2-confirm').html('<i class="fa fa-spinner fa-spin mr-1"></i>');
                        $.ajax({
                            url: "{{ route('admin.orders.delete.order.product') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: { _token: '{{ csrf_token() }}', id: id }
                        })
                            .done(function(response) {
                                if (response.status === 1) {
                                    Swal.fire('წარმატებული!', 'პროდუქცია წარმატებით წაიშალა', 'success')
                                        .then(() => location.reload());
                                } else {
                                    Swal.fire('შეცდომა!', 'სცადეთ მოგვიანებით', 'error');
                                }
                            })
                            .fail(function() {
                                Swal.fire('შეცდომა!', 'სცადეთ მოგვიანებით', 'error');
                            });
                    });
                }
            });
        }

        // ─── Edit Order Detail ───
        $(document).on('click', '.edit-order-detail', function() {
            $('#modal_form_detail').modal('show');
            $('.htmlDisplay').html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');
            const id = $(this).data('id');
            $.ajax({
                url: "{{ route('admin.orders.edit.order.product.render') }}",
                method: "POST",
                data: {
                    _token: '{{ csrf_token() }}',
                    id: id,
                    order_id: '{{ $order->id }}'
                },
                success: function(msg) {
                    if (msg.status == 0) {
                        $('.htmlDisplay').html(msg.html);
                    } else if (msg.status == 2) {
                        $('.htmlDisplay').html(`<h3 align=center class=text-danger>${msg.error}</h3>`);
                    } else {
                        $('.htmlDisplay').html('<h3 align=center class=text-danger>შეკვეთაზე ინფორმაცია ვერ მოიძებნა!</h3>');
                    }
                },
                error: function() {
                    alert('შეცდომა, გაიმეორეთ მოქმედება.');
                }
            });
        });

        // ─── Save Detail Data ───
        $(document).on('click', '.save-detail-data', function() {
            const form = $('#form')[0];
            const formData = new FormData(form);
            $.ajax({
                url: '{{ route("admin.orders.save.detail.data") }}',
                type: 'POST',
                data: formData,
                success: function(data) {
                    if (data.status == 1) {
                        Swal.fire('@lang("successful")!', '@lang("file_uploaded_successfully")', 'success');
                        reload();
                        $('#modal_form_detail').modal('hide');
                    }
                },
                cache: false,
                contentType: false,
                processData: false
            });
        });

        // ─── Save Order Product ───
        $(document).on('click', '.save-order-product', function() {
            const form = $('#form')[0];
            const formData = new FormData(form);
            $.ajax({
                url: '{{ route("admin.orders.save.order.product") }}',
                type: 'POST',
                data: formData,
                success: function(data) {
                    if (data.status == 1) {
                        Swal.fire('წარმატებული!', 'შეკვეთის პროდუქტი წარმატებით განახლდა!', 'success')
                            .then(() => location.reload());
                    }
                },
                cache: false,
                contentType: false,
                processData: false
            });
        });

        // ─── Scroll Position Restore ───
        $(window).on('load', function() {
            const scrollPos = localStorage.getItem('orderScroll');
            if (scrollPos) {
                const input = $('#filterInput');
                const wasFocused = document.activeElement === input[0];
                if (wasFocused) input.blur();
                setTimeout(() => {
                    window.scrollTo(0, parseInt(scrollPos));
                    if (window.innerWidth > 768) input.focus();
                    localStorage.removeItem('orderScroll');
                }, 200);
            }
        });

        // ─── Sticky Filter ───
        $(function() {
            const filter = document.getElementById('mobileFilter');
            if (!filter) return;
            const offsetTop = filter.offsetTop;
            const placeholder = document.createElement('div');
            placeholder.classList.add('filter-placeholder');

            $(window).on('scroll', function() {
                if (window.scrollY >= offsetTop) {
                    if (!filter.classList.contains('is-fixed')) {
                        filter.classList.add('is-fixed');
                        filter.parentNode.insertBefore(placeholder, filter);
                    }
                } else {
                    if (filter.classList.contains('is-fixed')) {
                        filter.classList.remove('is-fixed');
                        if (placeholder.parentNode) placeholder.parentNode.removeChild(placeholder);
                    }
                }
            });
        });

        // ─── Image Preview ───
        $(document).on('click', '.preview-img', function() {
            $('#modalImg').attr('src', $(this).attr('src'));
            $('#imgModal').css('display', 'flex').hide().fadeIn();
        });

        $('#closeImgModal').on('click', function() {
            $('#imgModal').fadeOut();
        });

        $('#imgModal').on('click', function(e) {
            if (e.target.id === 'imgModal') $(this).fadeOut();
        });

function applyScannerCode(value) {
    $('#filterInput').val(value).trigger('keyup');
    clearTimeout(filterTimer);
    const url = new URL(window.location.href);
    url.searchParams.set('search', value);
    setTimeout(function () { window.location.href = url.toString(); }, 650);
}
function scannerNotify(status, message) {
    if (window.iziToast && typeof window.iziToast[status] === 'function') {
        window.iziToast[status]({message:message,position:'topRight'});
    } else if (status === 'error') {
        window.alert(message);
    }
}
let scanStream = null;
let scanFrame = null;
let zxReader = null;

let scanGeneration = 0;
async function startBarcodeScanner() {
    stopScanner();
    const generation = scanGeneration;
    $('#scannerModal').css('display', 'flex');
    const video = document.getElementById('scannerVideo');
    try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera unavailable');
        let stream;
        try {
            stream = await navigator.mediaDevices.getUserMedia({audio:false, video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}});
        } catch (error) {
            if (generation !== scanGeneration) return;
            stream = await navigator.mediaDevices.getUserMedia({audio:false,video:true});
        }
        if (generation !== scanGeneration) { stream.getTracks().forEach(track => track.stop()); return; }
        scanStream = stream;
        video.onloadedmetadata = async function () {
            video.onloadedmetadata = null;
            try {
                await video.play();
                if (generation === scanGeneration && scanStream) startDecoding(video);
            } catch (error) {
                if (generation === scanGeneration) { stopScanner(); scannerNotify('error','კამერის გამოსახულება ვერ ჩაირთო.'); }
            }
        };
        video.srcObject = stream;
    } catch (error) {
        if (generation !== scanGeneration) return;
        stopScanner();
        scannerNotify('error','კამერა ვერ ჩაირთო. დაუშვით კამერის გამოყენება და გახსენით საიტი HTTPS-ით.');
    }
}

function startDecoding(video) {
    if (scanFrame) cancelAnimationFrame(scanFrame);

    const generation = scanGeneration;
    const alive = () => generation === scanGeneration && !!scanStream;
    if (typeof BarcodeDetector !== 'undefined') {
        try {
            const detector = new BarcodeDetector({formats:['code_128','ean_13','ean_8','upc_a','upc_e','qr_code']});
            let failures = 0;
            async function detectNative() {
                if (!alive()) return;
                try {
                    const results = await detector.detect(video);
                    if (!alive()) return;
                    failures = 0;
                    if (results.length && results[0].rawValue) { onBarcodeScanned(results[0].rawValue); return; }
                } catch (error) {
                    if (!alive()) return;
                    if (++failures >= 3) { startZxing(); return; }
                }
                if (alive()) scanFrame = requestAnimationFrame(detectNative);
            }
            detectNative();
            return;
        } catch (error) { /* Fall back to the supplied ZXing reader. */ }
    }
    startZxing();
    function startZxing() {
    // ZXing fallback (older iOS Safari, Firefox)
    if (typeof ZXing === 'undefined') {
        alert('სკანერი ვერ ჩაიტვირთა. განაახლეთ გვერდი.');
        stopScanner();
        return;
    }

    const hints = new Map();
    hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [
        ZXing.BarcodeFormat.CODE_128,
        ZXing.BarcodeFormat.EAN_13,
        ZXing.BarcodeFormat.EAN_8,
    ]);
    hints.set(ZXing.DecodeHintType.TRY_HARDER, true);

    zxReader = new ZXing.MultiFormatReader();
    zxReader.setHints(hints);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    function detectZxing() {
        if (!alive()) return;
        try {
            if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
                canvas.width  = video.videoWidth;
                canvas.height = video.videoHeight;
                ctx.drawImage(video, 0, 0);
                const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const pixels = new Int32Array(canvas.width * canvas.height);
                for (let i = 0; i < pixels.length; i++) {
                    const offset = i * 4;
                    pixels[i] = (imgData.data[offset] << 16) | (imgData.data[offset + 1] << 8) | imgData.data[offset + 2];
                }
                const lum = new ZXing.RGBLuminanceSource(pixels, canvas.width, canvas.height);
                const bmp    = new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(lum));
                const result = zxReader.decode(bmp);
                if (result) { onBarcodeScanned(result.getText()); return; }
            }
        } catch (e) { /* not found this frame, keep trying */ }
        scanFrame = requestAnimationFrame(detectZxing);
    }
    detectZxing();
    }
}

function onBarcodeScanned(value) {
    value = String(value || '').trim();
    if (!value || !scanStream) return;
    stopScanner();
    applyScannerCode(value);
}

function stopScanner() {
    scanGeneration++;
    if (scanFrame) { cancelAnimationFrame(scanFrame); scanFrame = null; }
    if (scanStream) { scanStream.getTracks().forEach(t => t.stop()); scanStream = null; }
    const video = document.getElementById('scannerVideo');
    if (video) { video.onloadedmetadata = null; video.pause(); video.srcObject = null; }
    if (zxReader) { zxReader.reset(); zxReader = null; }
    $('#scannerModal').hide();
}

document.addEventListener('visibilitychange', function () { if (document.hidden) stopScanner(); });
window.addEventListener('pagehide', stopScanner);
document.addEventListener('keydown', function (event) { if (event.key === 'Escape') stopScanner(); });


        // Keep the supplied scanner isolated so its styles cannot change the admin UI.
        const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        const scannerFrame = document.getElementById('giftoyScannerFrame');
        let scannerResultAccepted = false;
        let scannerCloseTimer;

        $('#scanBarcodeBtn').on('click', function () {
            if (isAppleMobile) {
                $('#barcodeScannerModal').modal('show');
            } else {
                startBarcodeScanner();
            }
        });

        $('#barcodeScannerModal').on('shown.bs.modal', function () {
            scannerResultAccepted = false;
            clearTimeout(scannerCloseTimer);
            scannerFrame.src = scannerFrame.dataset.src;
        });

        $('#barcodeScannerModal').on('hide.bs.modal', function () {
            clearTimeout(scannerCloseTimer);
            scannerFrame.contentWindow.postMessage({type: 'giftoy:stop'}, window.location.origin);
            // Unloading also releases camera tracks and decoding workers.
            scannerFrame.src = 'about:blank';
        });

        window.addEventListener('message', function (event) {
            if (event.origin !== window.location.origin || event.source !== scannerFrame.contentWindow) return;
            if (event.data?.type !== 'giftoy:result' || scannerResultAccepted) return;
            if (!$('#barcodeScannerModal').hasClass('show')) return;
            const barcode = typeof event.data.text === 'string' ? event.data.text.trim() : '';
            if (!barcode || /[\x00-\x1f\x7f]/.test(barcode)) return;
            scannerResultAccepted = true;
            applyScannerCode(barcode);
            // textContent avoids interpreting barcode characters as HTML in notifications.
            const safeText = document.createElement('span');
            safeText.textContent = 'შტრიხკოდი: ' + barcode;
            scannerNotify('success', safeText.innerHTML);
            scannerCloseTimer = setTimeout(function () {
                $('#barcodeScannerModal').modal('hide');
            }, 500);
        });
    
    </script>

    <script>
        function updateQuantity(id, quantity)
        {
            $.ajax({
                url: '{{ route("admin.orders.update.order.detail.qty") }}',
                type: 'POST',
                data: {
                    _token: '{{ csrf_token() }}',
                    id: id,
                    quantity: quantity
                },
                success: function (response) {
                    console.log('განახლდა');
                },
                error: function () {
                    alert('შეცდომა განახლებისას');
                }
            });
        }

        $(document).on('click', '.qty-minus', function () {

            let input = $(this).siblings('.increment-qty');
            let value = parseInt(input.val());
            let min = parseInt(input.attr('min'));

            value--;

            input.val(value);

            updateQuantity(
                input.data('id'),
                value
            );
        });

        $(document).on('click', '.qty-plus', function () {

            let input = $(this).siblings('.increment-qty');
            let value = parseInt(input.val());

            value++;

            input.val(value);

            updateQuantity(
                input.data('id'),
                value
            );
        });

        $(document).on('change', '.increment-qty', function () {

            let value = parseInt($(this).val());

            $(this).val(value);

            updateQuantity(
                $(this).data('id'),
                value
            );
        });
    </script>

    <script>
        $(document).on('click', '.show-quantity-attempts', function () {

            const button = $(this);
            const orderDetailId = button.data('id');
            const productTitle = button.data('title');

            Swal.fire({
                title: 'იტვირთება...',
                allowOutsideClick: false,
                didOpen: function () {
                    Swal.showLoading();
                }
            });

            $.ajax({
                url: '/admin/orders/order-details/' + orderDetailId + '/quantity-attempts',
                type: 'GET',

                success: function (response) {

                    if (!response.success) {
                        Swal.fire({
                            icon: 'error',
                            title: 'შეცდომა',
                            text: 'ლოგების მიღება ვერ მოხერხდა'
                        });

                        return;
                    }

                    let rows = '';

                    if (response.attempts.length === 0) {
                        rows = `
                    <tr>
                        <td colspan="5" class="text-center text-muted">
                            ამ პროდუქტზე მცდელობები არ დაფიქსირებულა
                        </td>
                    </tr>
                `;
                    } else {
                        response.attempts.forEach(function (attempt, index) {
                            rows += `
                        <tr>
                            <td>${index + 1}</td>

                            <td>
                                <span class="badge bg-danger">
                                    ${attempt.entered_quantity}
                                </span>
                            </td>

                            <td>
                                <span class="badge bg-success">
                                    ${attempt.expected_quantity}
                                </span>
                            </td>

                            <td>
                                ${escapeHtml(attempt.user)}
                            </td>

                            <td style="white-space: nowrap;">
                                ${attempt.date}
                            </td>
                        </tr>
                    `;
                        });
                    }

                    const html = `
                <div class="text-start">

                    <div class="mb-3">
                        <div>
                            <strong>პროდუქტი:</strong>
                            ${escapeHtml(response.product.title ?? productTitle)}
                        </div>

                        <div>
                            <strong>შტრიხკოდი:</strong>
                            ${escapeHtml(response.product.barcode ?? '-')}
                        </div>

                        <div>
                            <strong>მცდელობების რაოდენობა:</strong>
                            <span class="text-danger">
                                ${response.attempts.length}
                            </span>
                        </div>
                    </div>

                    <div style="max-height: 400px; overflow-y: auto;">
                        <table class="">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>შეყვანილი</th>
                                    <th>სწორი</th>
                                    <th>მომხმარებელი</th>
                                    <th>თარიღი</th>
                                </tr>
                            </thead>

                            <tbody>
                                ${rows}
                            </tbody>
                        </table>
                    </div>

                </div>
            `;

                    Swal.fire({
                        title: '<i class="fa fa-eye"></i> მცდელობების რაოდენობა',
                        html: html,
                        width: 850,
                        confirmButtonText: 'დახურვა'
                    });
                },

                error: function () {
                    Swal.fire({
                        icon: 'error',
                        title: 'შეცდომა',
                        text: 'ლოგების მიღება ვერ მოხერხდა'
                    });
                }
            });
        });

        function escapeHtml(value) {
            return $('<div>').text(value ?? '').html();
        }
    </script>
    <style>
    #modal_form_detail .modal-dialog {
    height: calc(100vh - 24px);
    height: calc(100dvh - 24px);
    margin: 12px auto;
    padding: 0 10px;
}

#modal_form_detail .modal-content {
    max-height: 100%;
    overflow: hidden;
}

#modal_form_detail .modal-body {
    min-height: 0;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
}

#modal_form_detail .modal-header,
#modal_form_detail .modal-footer {
    flex-shrink: 0;
}
</style>
@endpush
