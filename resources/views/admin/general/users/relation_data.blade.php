@if(count($orders) > 0)

    <style>
        .orders-wrapper {
            display: flex;
            flex-direction: column;
            gap: 20px;
        }

        .order-card {
            background: #fff;
            border: 1px solid #e9ecef;
            border-radius: 14px;
            overflow: hidden;
            box-shadow: 0 4px 14px rgba(0,0,0,.05);
        }

        .order-card-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 16px 20px;
            background: #f8f9fa;
            border-bottom: 1px solid #e9ecef;
        }

        .order-number {
            font-size: 16px;
            font-weight: 700;
            color: #212529;
        }

        .order-total {
            font-size: 16px;
            font-weight: 700;
            color: #198754;
        }

        .order-card-body {
            padding: 0;
        }

        .order-products-table {
            margin-bottom: 0;
            width: 100%;
        }

        .order-products-table th {
            background: #fff;
            color: #6c757d;
            font-size: 13px;
            font-weight: 600;
            border-bottom: 1px solid #eee;
            padding: 12px 18px;
        }

        .order-products-table td {
            padding: 14px 18px;
            vertical-align: middle;
            border-bottom: 1px solid #f1f1f1;
        }

        .order-products-table tr:last-child td {
            border-bottom: none;
        }

        .product-name {
            font-weight: 600;
            color: #212529;
        }

        .product-meta {
            font-size: 12px;
            color: #888;
            margin-top: 3px;
        }

        .qty-badge {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-width: 36px;
            height: 30px;
            padding: 0 10px;
            border-radius: 8px;
            background: #f1f3f5;
            font-weight: 600;
        }

        .price-text {
            font-weight: 600;
            white-space: nowrap;
        }

        .orders-summary {
            margin-top: 25px;
            background: #212529;
            color: #fff;
            border-radius: 14px;
            padding: 20px 24px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .orders-summary-title {
            font-size: 16px;
            opacity: .8;
        }

        .orders-summary-price {
            font-size: 24px;
            font-weight: 700;
        }

        .empty-details {
            padding: 20px;
            text-align: center;
            color: #999;
        }

        @media (max-width: 768px) {
            .order-card-header,
            .orders-summary {
                flex-direction: column;
                align-items: flex-start;
                gap: 8px;
            }

            .order-products-table {
                font-size: 13px;
            }

            .order-products-table th,
            .order-products-table td {
                padding: 10px;
            }
        }

        .order-info {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 15px;
            margin-top: 7px;
            font-size: 13px;
            color: #6c757d;
        }

        .order-info span {
            display: inline-flex;
            align-items: center;
            gap: 5px;
        }

        .order-info i {
            color: #8b5cf6;
        }
    </style>

    @php
        $totalPrice = 0;
        $totalQuantity = 0;
    @endphp

    <div class="orders-wrapper" style="    margin-top: 130px;">

        @foreach($orders as $order)

            @php
                $orderTotal = $order->order_details->sum('total_price');
                $orderQuantity = $order->order_details->sum(function ($detail) {
                    return $detail->quantity ?? 1;
                });

                $totalPrice += $orderTotal;
                $totalQuantity += $orderQuantity;
            @endphp

            <div class="order-card">

                <div class="order-card-header">

                    <div>
                        <div class="order-number">
                            შეკვეთა #{{ $order->order_number }}
                        </div>

                        <div class="order-info">
        <span>
            <i class="fa fa-calendar"></i>
            {{ $order->created_at->format('d.m.Y') }}
        </span>

                            <span>
            <i class="fa fa-clock-o"></i>
            {{ $order->created_at->format('H:i') }}
        </span>

                            <span>
            <i class="fa fa-shopping-cart"></i>
            {{ $orderQuantity }} პროდუქტი
        </span>
                        </div>
                    </div>

                    <div class="order-total">
                        {{ number_format($orderTotal, 2) }} ლარი
                    </div>

                </div>

                <div class="order-card-body">

                    @if($order->order_details->count() > 0)

                        <div class="table-responsive">

                            <table class="table order-products-table">

                                <thead>
                                <tr>
                                    <th>პროდუქტი</th>
                                    <th width="120">რაოდენობა</th>
                                    <th width="140">ერთეულის ფასი</th>
                                    <th width="140">ჯამი</th>
                                </tr>
                                </thead>

                                <tbody>

                                @foreach($order->order_details as $detail)

                                    @php
                                        $quantity = $detail->quantity ?? 1;

                                        $unitPrice = $quantity > 0
                                            ? $detail->total_price / $quantity
                                            : $detail->total_price;
                                    @endphp

                                    <tr>

                                    <td>
    <div style="display:flex; align-items:center; gap:12px;">

        {{-- PRODUCT PHOTO --}}
        @if(isset($detail->product) && $detail->product->get_thumb_image)
            <img
                src="{{ asset($detail->product->get_thumb_image) }}"
                alt="{{ $detail->product->title ?? 'Product' }}"
                style="
                    width:55px;
                    height:55px;
                    object-fit:cover;
                    border-radius:8px;
                    border:1px solid #e5e7eb;
                    flex-shrink:0;
                "
            >
        @endif

        <div>
            <div class="product-name">
                {{ $detail->product->title ?? '-' }}
            </div>

            @if(isset($detail->product_id) && isset($detail->product))
                <div class="product-meta">
                    Barcode: {{ $detail->product->barcode ?? '-' }}
                </div>
            @endif
        </div>

    </div>
</td>

                                        <td>
                                            <span class="qty-badge">
                                                {{ $quantity }}
                                            </span>
                                        </td>

                                        <td class="price-text">
                                            {{ number_format($unitPrice, 2) }} ლარი
                                        </td>

                                        <td class="price-text">
                                            {{ number_format($detail->total_price, 2) }} ლარი
                                        </td>

                                    </tr>

                                @endforeach

                                </tbody>

                            </table>

                        </div>

                    @else

                        <div class="empty-details">
                            შეკვეთის დეტალები ვერ მოიძებნა
                        </div>

                    @endif

                </div>

            </div>

        @endforeach

    </div>


    <div class="orders-summary" style="    position: absolute;
    top: 0;
    width: 96%;">

        <div>
            <div class="orders-summary-title">
                სულ შეკვეთები
            </div>

            <strong>
                {{ $orders->count() }}
            </strong>

            <span class="mx-2">•</span>

            <span>
            {{ $totalQuantity }} პროდუქტი
        </span>
        </div>

        <div>
            <div class="orders-summary-title">
                ჯამური თანხა
            </div>

            <div class="orders-summary-price">
                {{ number_format($totalPrice, 2) }} ლარი
            </div>
        </div>

    </div>

@else

    <div class="alert alert-light border text-center py-4">
        შეკვეთები ვერ მოიძებნა.
    </div>

@endif
@if(count($users) > 0)
    <p>მოწვეული მომხმარებლების რაოდენობა: {{ $users->count() }}</p>
    <table class="table">
        <tr>
            <th>მომხმარებელი</th>
            <th>შენაძენის რაოდენობა</th>
        </tr>
        @php
            $totalPrice = 0;
        @endphp
        @foreach($users as $user)

            <tr>
                <td>{{ $user->full_name }}</td>
                <td>{{ $user->orders()->where('payment_status',2)->count() }}</td>

            </tr>
        @endforeach
    </table>
@endif
