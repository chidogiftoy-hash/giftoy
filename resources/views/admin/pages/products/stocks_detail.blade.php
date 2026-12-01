@extends('admin.layouts.app')

@push('css')
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css">

    <style>
        :root {
            --card: #ffffff;
            --border: #e2e8f0;
            --muted: #64748b;
            --primary: #3b82f6;
            --success: #22c55e;
            --danger: #ef4444;
            --warning: #f59e0b;
        }

        .inventory-container {
            max-width: 1400px;
            margin: 0 auto;
        }

        .inventory-title {
            font-size: 22px;
            font-weight: 700;
            color: #1e293b;
            margin-bottom: 5px;
        }

        .inventory-subtitle {
            color: var(--muted);
            font-size: 14px;
        }

        /* სტატისტიკის ბარათები */
        .inventory-summary-card {
            position: relative;
            min-height: 130px;
            padding: 22px;
            border: 2px solid transparent;
            border-radius: 16px;
            background: var(--card);
            cursor: pointer;
            transition: all 0.2s ease;
            box-shadow: 0 4px 15px rgba(15, 23, 42, 0.07);
            user-select: none;
            overflow: hidden;
        }

        .inventory-summary-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 8px 25px rgba(15, 23, 42, 0.12);
        }

        .inventory-summary-card.active {
            border-color: var(--primary);
            background: #eff6ff;
        }

        .inventory-summary-card .summary-number {
            font-size: 34px;
            line-height: 1;
            font-weight: 800;
            margin-bottom: 10px;
        }

        .inventory-summary-card .summary-name {
            color: var(--muted);
            font-size: 14px;
            font-weight: 600;
        }

        .inventory-summary-card .summary-icon {
            position: absolute;
            right: 20px;
            top: 20px;
            font-size: 36px;
            opacity: 0.17;
        }

        .inventory-summary-card.total .summary-number,
        .inventory-summary-card.total .summary-icon {
            color: #3b82f6;
        }

        .inventory-summary-card.correct .summary-number,
        .inventory-summary-card.correct .summary-icon {
            color: #16a34a;
        }

        .inventory-summary-card.incorrect .summary-number,
        .inventory-summary-card.incorrect .summary-icon {
            color: #dc2626;
        }

        .inventory-summary-card.not-described .summary-number,
        .inventory-summary-card.not-described .summary-icon {
            color: #f59e0b;
        }

        .inventory-summary-card.active.total {
            border-color: #3b82f6;
            background: #eff6ff;
        }

        .inventory-summary-card.active.correct {
            border-color: #16a34a;
            background: #f0fdf4;
        }

        .inventory-summary-card.active.incorrect {
            border-color: #dc2626;
            background: #fef2f2;
        }

        .inventory-summary-card.active.not-described {
            border-color: #f59e0b;
            background: #fffbeb;
        }

        /* ფილტრის ინფორმაცია */
        .filter-info {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 15px;
            margin-bottom: 15px;
            padding: 14px 18px;
            border: 1px solid var(--border);
            border-radius: 12px;
            background: #f8fafc;
        }

        .current-filter-title {
            font-size: 15px;
            font-weight: 600;
            color: #334155;
        }

        #currentFilterLabel {
            color: var(--primary);
            font-weight: 700;
        }

        .visible-count {
            font-size: 14px;
            color: var(--muted);
        }

        .visible-count strong {
            color: #1e293b;
            font-size: 16px;
        }

        /* ცხრილი */
        .inventory-table-wrapper {
            border: 1px solid var(--border);
            border-radius: 14px;
            overflow: hidden;
            background: #ffffff;
        }

        .inventory-table {
            margin-bottom: 0;
        }

        .inventory-table thead th {
            background: #f8fafc;
            color: #475569;
            font-size: 13px;
            font-weight: 700;
            text-transform: uppercase;
            border-bottom: 1px solid var(--border);
            padding: 15px;
            white-space: nowrap;
        }

        .inventory-table thead .inventory-column-filters th {
            padding: 9px 10px;
            background: #eff6ff;
            border-bottom: 1px solid var(--border);
            text-transform: none;
        }

        .inventory-column-filters .form-control,
        .inventory-column-filters .form-select {
            min-width: 95px;
            font-size: 12px;
            font-weight: 400;
            text-transform: none;
        }

        .inventory-table tbody td {
            padding: 14px 15px;
            vertical-align: middle;
            color: #334155;
            border-color: #edf2f7;
        }

        .inventory-table tbody tr {
            transition: background-color 0.15s ease;
        }

        .inventory-table tbody tr:hover {
            background: #f8fafc;
        }

        .product-title {
            font-weight: 600;
            color: #1e293b;
        }

        .quantity-value {
            font-weight: 700;
            font-size: 15px;
        }

        .status-badge {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            padding: 7px 11px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 700;
        }

        .status-badge.correct {
            color: #15803d;
            background: #dcfce7;
        }

        .status-badge.incorrect {
            color: #b91c1c;
            background: #fee2e2;
        }

        .status-badge.not-described {
            color: #b45309;
            background: #fef3c7;
        }

        /* ცარიელი შედეგი */
        .inventory-empty-filter {
            display: none;
            padding: 50px 20px;
            text-align: center;
            color: var(--muted);
            background: #ffffff;
            border: 1px dashed #cbd5e1;
            border-radius: 14px;
            margin-top: 15px;
        }

        .inventory-empty-filter i {
            display: block;
            font-size: 45px;
            margin-bottom: 12px;
            color: #94a3b8;
        }

        .inventory-empty-filter h5 {
            color: #475569;
            font-weight: 700;
            margin-bottom: 5px;
        }

        .inventory-empty-filter p {
            margin-bottom: 0;
        }

        @media (max-width: 768px) {
            .filter-info {
                flex-direction: column;
                align-items: flex-start;
            }

            .inventory-summary-card {
                min-height: 115px;
            }

            .inventory-summary-card .summary-number {
                font-size: 28px;
            }
        }

        .employee-stat-card {
            background: #ffffff;
            border: 2px solid #e2e8f0;
            border-radius: 16px;
            padding: 20px;
            height: 100%;
            cursor: pointer;
            transition: all 0.2s ease;
        }

        .employee-stat-card:hover {
            border-color: #93c5fd;
            box-shadow: 0 8px 25px rgba(15, 23, 42, 0.08);
            transform: translateY(-2px);
        }

        .employee-stat-card.active {
            border-color: #3b82f6;
            background: #eff6ff;
        }

        .employee-avatar {
            width: 48px;
            height: 48px;
            background: #dbeafe;
            color: #2563eb;
            border-radius: 14px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
        }

        .employee-name {
            color: #1e293b;
            font-size: 15px;
        }

        .employee-count {
            font-size: 32px;
            font-weight: 800;
            color: #2563eb;
            line-height: 1.2;
        }
    </style>
@endpush

@section('content')
    <div class="page-content">
        <div class="container-fluid">

            {{-- გვერდის სათაური --}}
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18">
                            საწყობის აღწერის დეტალური სტატისტიკა
                        </h4>
                    </div>
                </div>
            </div>

            <div class="row">
                <div class="col-12">

                    <div class="card">
                        <div class="card-body">

                            <div class="inventory-container">

                                <div class="mb-4">
                                    <div class="inventory-title">
                                        საწყობი - {{ $stock->address }}
                                    </div>

                                    <div class="inventory-subtitle">
                                        აღწერის თარიღი:
                                        <strong>{{ \Carbon\Carbon::parse($date)->format('d.m.Y') }}</strong>
                                    </div>
                                </div>
                                @php
                                    $employeeStatistics = $products
                                        ->filter(function ($product) {
                                            return !empty($product->inventory_id)
                                                && !empty($product->user_name);
                                        })
                                        ->groupBy(function ($product) {
                                            return trim($product->user_name . '|' . ($product->user_tel ?? ''));
                                        })
                                        ->map(function ($items, $key) {
                                            $employee = $items->first();

                                            return [
                                                'key' => $key,
                                                'name' => $employee->user_name,
                                                'tel' => $employee->user_tel,
                                                'total' => $items->count(),
                                                'correct' => $items->where('status', 'correct')->count(),
                                                'incorrect' => $items->where('status', 'incorrect')->count(),
                                            ];
                                        })
                                        ->sortByDesc('total')
                                        ->values();

                                    $totalDescribed = $employeeStatistics->sum('total');
                                @endphp
                                {{-- სტატისტიკის ბარათები --}}
                                <div class="row g-3 mb-4">

                                    {{-- ყველა პროდუქტი --}}
                                    <div class="col-xl-3 col-lg-6 col-md-6">
                                        <div class="inventory-summary-card total active"
                                             data-filter="all">

                                            <i class="bi bi-boxes summary-icon"></i>

                                            <div class="summary-number">
                                                {{ $statistics['total'] }}
                                            </div>

                                            <div class="summary-name">
                                                სულ პროდუქტი
                                            </div>
                                        </div>
                                    </div>

                                    {{-- სწორი --}}
                                    <div class="col-xl-3 col-lg-6 col-md-6">
                                        <div class="inventory-summary-card correct"
                                             data-filter="correct">

                                            <i class="bi bi-check-circle-fill summary-icon"></i>

                                            <div class="summary-number">
                                                {{ $statistics['correct'] }}
                                            </div>

                                            <div class="summary-name">
                                                სწორი
                                            </div>
                                        </div>
                                    </div>

                                    {{-- არასწორი --}}
                                    <div class="col-xl-3 col-lg-6 col-md-6">
                                        <div class="inventory-summary-card incorrect"
                                             data-filter="incorrect">

                                            <i class="bi bi-x-circle-fill summary-icon"></i>

                                            <div class="summary-number">
                                                {{ $statistics['incorrect'] }}
                                            </div>

                                            <div class="summary-name">
                                                არასწორი
                                            </div>
                                        </div>
                                    </div>

                                    {{-- ასაღწერი --}}
                                    <div class="col-xl-3 col-lg-6 col-md-6">
                                        <div class="inventory-summary-card not-described"
                                             data-filter="not_described">

                                            <i class="bi bi-pencil-square summary-icon"></i>

                                            <div class="summary-number">
                                                {{ $statistics['not_described'] }}
                                            </div>

                                            <div class="summary-name">
                                                ასაღწერი
                                            </div>
                                        </div>
                                    </div>

                                </div>
                                <div class="employee-statistics mb-4">

                                    <div class="d-flex justify-content-between align-items-center mb-3">
                                        <div>
                                            <h5 class="fw-bold mb-1">
                                                თანამშრომლების აღწერის სტატისტიკა
                                            </h5>

                                            <small class="text-muted">
                                                სულ აღწერილია {{ $totalDescribed }} პროდუქტი
                                            </small>
                                        </div>

                                        <span class="badge bg-primary fs-6">
            {{ $employeeStatistics->count() }} თანამშრომელი
        </span>
                                    </div>

                                    <div class="row g-3">

                                        @foreach($employeeStatistics as $employee)

                                            @php
                                                $percent = $totalDescribed > 0
                                                    ? round(($employee['total'] / $totalDescribed) * 100, 1)
                                                    : 0;
                                            @endphp

                                            <div class="col-xl-3 col-lg-4 col-md-6">

                                                <div class="employee-stat-card"
                                                     data-employee="{{ $employee['key'] }}">

                                                    <div class="d-flex align-items-center gap-3 mb-3">

                                                        <div class="employee-avatar">
                                                            <i class="bi bi-person-fill"></i>
                                                        </div>

                                                        <div class="flex-grow-1">

                                                            <div class="fw-bold employee-name">
                                                                {{ $employee['name'] }}
                                                            </div>

                                                            <small class="text-muted">
                                                                {{ $employee['tel'] }}
                                                            </small>

                                                        </div>

                                                    </div>

                                                    <div class="employee-count">
                                                        {{ $employee['total'] }}
                                                    </div>

                                                    <div class="text-muted mb-3">
                                                        აღწერილი პროდუქტი
                                                    </div>

                                                    {{--                                                    <div class="d-flex justify-content-between mb-2">--}}

                                                    {{--                        <span class="text-success">--}}
                                                    {{--                            სწორი: {{ $employee['correct'] }}--}}
                                                    {{--                        </span>--}}

                                                    {{--                                                        <span class="text-danger">--}}
                                                    {{--                            არასწორი: {{ $employee['incorrect'] }}--}}
                                                    {{--                        </span>--}}

                                                    {{--                                                    </div>--}}

                                                    <div class="progress" style="height:8px;">
                                                        <div class="progress-bar bg-primary"
                                                             role="progressbar"
                                                             style="width: {{ $percent }}%"
                                                             aria-valuenow="{{ $percent }}"
                                                             aria-valuemin="0"
                                                             aria-valuemax="100">
                                                        </div>
                                                    </div>

                                                    <div class="d-flex justify-content-between mt-2">

                                                        <small class="text-muted">
                                                            საერთო აღწერიდან
                                                        </small>

                                                        <small class="fw-bold">
                                                            {{ $percent }}%
                                                        </small>

                                                    </div>

                                                </div>

                                            </div>

                                        @endforeach

                                    </div>

                                </div>
                                <div class="mb-3">
                                    <div class="d-flex justify-content-end gap-2 mb-3">
                                        @if($statistics['incorrect'] > 0)
                                            <button
                                                    type="button"
                                                    class="btn btn-warning"
                                                    id="returnAllIncorrect"
                                            >
                                                <i class="bi bi-arrow-counterclockwise me-1"></i>

                                                ყველა არასწორის დაბრუნება

                                                <span class="badge bg-light text-warning ms-1">
                {{ $statistics['incorrect'] }}
            </span>
                                            </button>
                                        @endif
                                            <button type="button"
                                                    class="btn btn-primary"
                                                    id="bulkInventoryAutofill">
                                                <i class="bi bi-check2-all me-1"></i>
                                                გაფილტრულების ნაშთით აღწერა
                                                <span class="badge bg-light text-primary ms-1"
                                                      id="bulkInventoryCount">0</span>
                                            </button>
                                        <a href="{{ route('admin.products.inventory.excess.export', $stockId) }}"
                                           class="btn btn-success inventory-filtered-export">

                                            <i class="bi bi-file-earmark-excel me-1"></i>

                                            მეტობის Excel

                                            <span class="badge bg-light text-success ms-1" id="filteredExcessCount">
            {{ $statistics['excess'] }}
        </span>
                                        </a>


                                        <a href="{{ route('admin.products.inventory.shortage.export', $stockId) }}"
                                           class="btn btn-danger inventory-filtered-export">

                                            <i class="bi bi-file-earmark-excel me-1"></i>

                                            ნაკლებობის Excel

                                            <span class="badge bg-light text-danger ms-1" id="filteredShortageCount">
            {{ $statistics['shortage'] }}
        </span>
                                        </a>

                                    </div>
                                    <div class="input-group">
        <span class="input-group-text">
            <i class="bi bi-search"></i>
        </span>

                                        <input
                                                type="text"
                                                id="productSearch"
                                                class="form-control"
                                                placeholder="ძებნა პროდუქტით, შტრიხკოდით ან მომხმარებლით..."
                                                autocomplete="off"
                                        >

                                        <button
                                                type="button"
                                                class="btn btn-outline-secondary"
                                                id="clearProductSearch"
                                        >
                                            <i class="bi bi-x-lg"></i>
                                        </button>
                                    </div>
                                </div>

                                {{-- მიმდინარე ფილტრი --}}
                                <div class="filter-info">
                                    <div class="current-filter-title">
                                        ნაჩვენებია:
                                        <span id="currentFilterLabel">
                                            ყველა პროდუქტი
                                        </span>
                                    </div>

                                    <div class="visible-count">
                                        რაოდენობა:
                                        <strong id="visibleProductsCount">
                                            {{ $statistics['total'] }}
                                        </strong>
                                    </div>
                                </div>

                                {{-- პროდუქტების ცხრილი --}}
                                <div id="inventoryTableWrapper"
                                     class="inventory-table-wrapper">

                                    <div class="table-responsive">
                                        <table class="table inventory-table table-hover align-middle">
                                            <thead>
                                            {{-- თითოეული სვეტის დამოუკიდებელი ფილტრი --}}
                                            <tr class="inventory-column-filters">
                                                <th><input type="search" class="form-control form-control-sm inventory-column-filter" data-column="0" placeholder="პროდუქტი / კოდი"></th>
                                                <th><input type="search" class="form-control form-control-sm inventory-column-filter" data-column="1" placeholder="რაოდენობა"></th>
                                                <th><input type="search" class="form-control form-control-sm inventory-column-filter" data-column="2" placeholder="რაოდენობა"></th>
                                                <th><input type="search" class="form-control form-control-sm inventory-column-filter" data-column="3" placeholder="თანამშრომელი"></th>
                                                <th><input type="search" class="form-control form-control-sm inventory-column-filter" data-column="4" placeholder="თარიღი"></th>
                                                <th>
                                                    <select class="form-select form-select-sm inventory-column-filter" data-column="5">
                                                        <option value="">ყველა სტატუსი</option>
                                                        <option value="correct">სწორი</option>
                                                        <option value="incorrect">არასწორი</option>
                                                        <option value="not_described">ასაღწერი</option>
                                                    </select>
                                                </th>
                                            </tr>
                                            <tr>
                                                <th style="min-width: 280px;">
                                                    პროდუქტი
                                                </th>

                                                <th style="width: 130px;">
                                                    სისტემა
                                                </th>

                                                <th style="width: 130px;">
                                                    ფაქტი
                                                </th>

                                                <th style="min-width: 200px;">
                                                    თანამშრომელი
                                                </th>

                                                <th style="min-width: 200px;">
                                                    თარიღი
                                                </th>

                                                <th style="width: 150px;">
                                                    სტატუსი
                                                </th>
                                            </tr>
                                            </thead>

                                            <tbody id="inventoryProductsBody">
                                            @forelse($products as $product)
                                                <tr class="inventory-table-row"
                                                    data-status="{{ $product->status }}" data-title="{{ strtolower($product->title) }}"
                                                    data-barcode="{{ strtolower($product->barcode) }}"
                                                    data-product-id="{{ $product->product_id }}"
                                                    data-employee="{{ trim(($product->user_name ?? '') . '|' . ($product->user_tel ?? '')) }}"
                                                    data-user="{{ strtolower(trim(($product->user_name ?? '') . ' ' . ($product->user_tel ?? '') . ' ' . ($product->stock_address ?? ''))) }}">

                                                    <td>
                                                        @if($product->img)
                                                            <img
                                                                    src="{{ $product->get_image }}"
                                                                    alt="{{ $product->title }}"
                                                                    loading="lazy"
                                                                    style="width:100px; height:100px; object-fit:contain;"
                                                            >
                                                        @endif
                                                        <div class="product-title">
                                                            {{ $product->title }}

                                                        </div>

                                                        <small class="text-muted">
                                                            კოდი: {{ $product->barcode }}
                                                        </small>
                                                    </td>

                                                    <td>
                                                        <span class="quantity-value">
                                                            {{ $product->system_qty ?? '-' }}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <span class="quantity-value">
                                                            {{ $product->actual_qty ?? '-' }}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        @if($product->user_name)
                                                            <i class="bi bi-person me-1 text-muted"></i>
                                                            {{ $product->user_name }}<br>{{ $product->user_tel }}<br>{{ $product->stock_address }}
                                                        @else
                                                            <span class="text-muted">
                                                                -
                                                            </span>
                                                        @endif
                                                    </td>

                                                    <td>
                                                        @if($product->user_name)
                                                            <i class="bi bi-calendar-date me-1 text-muted"></i>
                                                            {{ Carbon\Carbon::parse($product->created_at)->format('d.m.Y H:i') }}
                                                        @else
                                                            <span class="text-muted">
                                                                -
                                                            </span>
                                                        @endif
                                                    </td>

                                                    <td>
                                                        @if($product->status === 'correct')
                                                            <span class="status-badge correct">
                                                                <i class="bi bi-check-circle-fill"></i>
                                                                სწორი
                                                            </span>
                                                            <button
                                                                    type="button"
                                                                    class="btn btn-sm btn-warning btn-return-inventory"
                                                                    data-id="{{ $product->inventory_id }}"
                                                            >
                                                                <i class="bi bi-arrow-counterclockwise"></i>
                                                                ასაღწერში დაბრუნება
                                                            </button>
                                                        @elseif($product->status === 'incorrect')
                                                            <span class="status-badge incorrect">
                                                                <i class="bi bi-x-circle-fill"></i>
                                                                არასწორი
                                                            </span>
                                                            <button
                                                                    type="button"
                                                                    class="btn btn-sm btn-warning btn-return-inventory"
                                                                    data-id="{{ $product->inventory_id }}"
                                                            >
                                                                <i class="bi bi-arrow-counterclockwise"></i>
                                                                ასაღწერში დაბრუნება
                                                            </button>
                                                        @else
                                                            <span class="status-badge not-described">
                                                                <i class="bi bi-pencil-square"></i>
                                                                ასაღწერი
                                                            </span>
                                                        @endif

                                                        @if(in_array($product->status, ['incorrect', 'not_described']))
                                                            <button type="button"
                                                                    class="btn btn-sm btn-success btn-inventory-autofill"
                                                                    data-product-id="{{ $product->product_id }}"
                                                                    data-stock-id="{{ $stockId }}"
                                                                    data-date="{{ $date }}"
                                                                    data-system-qty="{{ $product->system_qty }}">
                                                                <i class="bi bi-check2-circle me-1"></i>
                                                                ნაშთით აღწერა
                                                            </button>
                                                        @endif

                                                        <button
                                                                type="button"
                                                                class="btn btn-sm btn-info btn-inventory-logs"
                                                                data-product-id="{{ $product->product_id }}"
                                                                data-stock-id="{{ $stockId }}"
                                                        >
                                                            <i class="bi bi-clock-history"></i>
                                                            ისტორია
                                                        </button>
                                                    </td>
                                                </tr>
                                            @empty
                                                <tr>
                                                    <td colspan="6"
                                                        class="text-center py-5 text-muted">

                                                        <i class="bi bi-inbox fs-1 d-block mb-2"></i>

                                                        ამ საწყობში პროდუქტები ვერ მოიძებნა
                                                    </td>
                                                </tr>
                                            @endforelse
                                            </tbody>
                                        </table>
                                    </div>

                                </div>

                                {{-- ფილტრის ცარიელი შედეგი --}}
                                <div id="inventoryEmptyFilter"
                                     class="inventory-empty-filter">

                                    <i class="bi bi-inbox"></i>

                                    <h5>პროდუქტი ვერ მოიძებნა</h5>

                                    <p>
                                        არჩეული სტატუსის შესაბამისი პროდუქტი არ არსებობს.
                                    </p>
                                </div>

                            </div>

                        </div>
                    </div>

                </div>
            </div>

        </div>
    </div>

    <div class="modal fade" id="inventoryLogModal" tabindex="-1">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">

            <div class="modal-content">

                <div class="modal-header">
                    <h5 class="modal-title">
                        <i class="bi bi-clock-history me-1"></i>
                        ინვენტარიზაციის ისტორია
                    </h5>

                    <button
                            type="button"
                            class="btn-close"
                            data-bs-dismiss="modal">
                    </button>
                </div>

                <div class="modal-body">

                    <div
                            id="inventoryLogLoader"
                            class="text-center py-5 d-none"
                    >
                        <div class="spinner-border text-primary"></div>

                        <div class="mt-2">
                            იტვირთება...
                        </div>
                    </div>

                    <div id="inventoryLogContent"></div>

                </div>

                <div class="modal-footer">

                    <button
                            type="button"
                            class="btn btn-secondary"
                            data-bs-dismiss="modal"
                    >
                        დახურვა
                    </button>

                </div>

            </div>

        </div>
    </div>
@endsection

@push('js')
    <link rel="stylesheet" href="{{asset('/assets/css/iziToast.min.css')}}">
    <script src="{{asset('/assets/js/iziToast.min.js')}}"></script>
    <script>

        $(document).on('click', '#bulkInventoryAutofill', async function () {

            const btn = $(this);

            // მხოლოდ გაფილტრული პროდუქტების ღილაკები
            const buttons = $('#inventoryProductsBody .inventory-table-row')
                .filter(function () {
                    return window.getComputedStyle(this).display !== 'none';
                })
                .find('.btn-inventory-autofill:not(:disabled)')
                .toArray();

            if (buttons.length === 0) {
                Swal.fire({
                    icon: 'warning',
                    text: 'გასასწორებელი პროდუქცია ვერ მოიძებნა!'
                });
                return;
            }

            const confirm = await Swal.fire({
                title: 'გაფილტრული პროდუქტების აღწერა',
                html: `
            <p>ნამდვილად გსურთ <b>${buttons.length}</b>
            პროდუქტის ნაშთით აღწერა?</p>
            <p class="text-muted">
                ფაქტობრივი რაოდენობა გაუტოლდება სისტემურ ნაშთს.
            </p>
        `,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'დიახ, ყველას აღწერა',
                cancelButtonText: 'გაუქმება',
                confirmButtonColor: '#2563eb'
            });

            if (!confirm.isConfirmed) return;

            btn.prop('disabled', true);

            let successCount = 0;
            let errorCount = 0;

            const errors = [];

            Swal.fire({
                title: 'მიმდინარეობს აღწერა',
                html: `
            <div id="bulkProgressText">0 / ${buttons.length}</div>
            <div class="progress mt-3">
                <div id="bulkProgressBar"
                     class="progress-bar progress-bar-striped progress-bar-animated"
                     style="width:0%"></div>
            </div>
        `,
                allowOutsideClick: false,
                allowEscapeKey: false,
                showConfirmButton: false,
                didOpen: () => Swal.showLoading()
            });

            // თითოეული პროდუქტის დამუშავება
            for (let i = 0; i < buttons.length; i++) {

                const item = $(buttons[i]);

                try {
                    const response = await $.ajax({
                        url: '{{ route("admin.products.inventory.autofill") }}',
                        type: 'POST',
                        data: {
                            _token: '{{ csrf_token() }}',
                            product_id: item.attr('data-product-id'),
                            stock_id: item.attr('data-stock-id'),
                            date: item.attr('data-date')
                        }
                    });

                    if (response.status) {
                        successCount++;
                    } else {
                        errorCount++;
                        errors.push(
                            'პროდუქტი ' + item.attr('data-product-id') +
                            ': ' + (response.message || 'შეცდომა')
                        );
                    }

                } catch (error) {
                    errorCount++;

                    errors.push(
                        'პროდუქტი ' + item.attr('data-product-id') +
                        ': ' + (error.responseJSON?.message || 'სერვერის შეცდომა')
                    );
                }

                const completed = i + 1;
                const percent = Math.round(completed / buttons.length * 100);

                $('#bulkProgressText').text(
                    `${completed} / ${buttons.length}`
                );

                $('#bulkProgressBar').css('width', percent + '%');
            }

            Swal.close();

            btn.prop('disabled', false);

            await Swal.fire({
                icon: errorCount === 0 ? 'success' : 'warning',
                title: 'აღწერა დასრულებულია',
                html: `
            <div class="text-success">
                წარმატებით: <b>${successCount}</b>
            </div>
            <div class="text-danger">
                შეცდომა: <b>${errorCount}</b>
            </div>
        `,
                confirmButtonText: 'დახურვა'
            });

            if (errors.length) {
                console.error('აღწერის შეცდომები:', errors);
            }

            if (successCount > 0) {
                window.location.reload();
            }
        });

        $(document).on('click', '.inventory-filtered-export', function (e) {
            e.preventDefault();

            const url = $(this).attr('href');

            const productIds = [];

            $('#inventoryProductsBody .inventory-table-row').each(function () {

                if (window.getComputedStyle(this).display === 'none') {
                    return;
                }

                const productId = this.dataset.productId;

                if (productId) {
                    productIds.push(productId);
                }
            });

            if (productIds.length === 0) {
                Swal.fire({
                    icon: 'warning',
                    text: 'ფილტრაციის მიხედვით პროდუქცია ვერ მოიძებნა!'
                });
                return;
            }

            const form = $('<form>', {
                method: 'POST',
                action: url
            });

            form.append($('<input>', {
                type: 'hidden',
                name: '_token',
                value: '{{ csrf_token() }}'
            }));

            form.append($('<input>', {
                type: 'hidden',
                name: 'product_ids',
                value: JSON.stringify([...new Set(productIds)])
            }));

            $('body').append(form);
            form[0].submit();
            form.remove();
        });

        function notify(status, message) {
            if(typeof message == 'string'){
                iziToast[status]({
                    message: message,
                    position: "topRight"
                });
            }else{


                $.each(message, function(i, val) {
                    iziToast[status]({
                        message: val,
                        position: "topRight"
                    });
                });
            }
        }
        $(document).on('click', '#returnAllIncorrect', function (e) {

            e.preventDefault();

            let btn = $(this);

            Swal.fire({
                title: 'ნამდვილად გსურთ დაბრუნება?',
                text: 'ყველა არასწორი პროდუქტი ისევ ასაღწერ სიაში გადავა.',
                icon: 'warning',

                showCancelButton: true,

                confirmButtonText: 'დიახ, ყველას დაბრუნება',
                cancelButtonText: 'გაუქმება',

                confirmButtonColor: '#dc2626'
            }).then((result) => {

                if (!result.isConfirmed) {
                    return;
                }

                btn.prop('disabled', true);

                let originalHtml = btn.html();

                btn.html(`
            <span class="spinner-border spinner-border-sm me-1"></span>
            დაბრუნება...
        `);

                $.ajax({

                    url: '{{ route("admin.products.inventory.return.all.incorrect") }}',

                    type: 'POST',

                    data: {
                        _token: '{{ csrf_token() }}',
                        stock_id: '{{ $stockId }}',
                        date: '{{ $date }}'
                    },

                    success: function (response) {

                        if (response.status) {

                            notify(
                                'success',
                                response.message
                            );

                            /*
                             * რადგან ეს გვერდი Blade-ითაა გენერირებული
                             * ყველაზე სწორი იქნება reload
                             *
                             * ამით statistics-იც განახლდება
                             */
                            setTimeout(function () {
                                location.reload();
                            }, 700);

                        } else {

                            notify(
                                'error',
                                response.message ?? 'შეცდომა დაფიქსირდა!'
                            );

                            btn.prop('disabled', false);
                            btn.html(originalHtml);
                        }
                    },

                    error: function (xhr) {

                        notify(
                            'error',
                            xhr.responseJSON?.message
                            ?? 'სერვერთან კავშირის შეცდომა!'
                        );

                        btn.prop('disabled', false);
                        btn.html(originalHtml);
                    }
                });

            });

        });

        document.addEventListener('DOMContentLoaded', function () {

            const filterCards = document.querySelectorAll(
                '.inventory-summary-card'
            );

            const productRows = document.querySelectorAll(
                '.inventory-table-row'
            );

            const currentFilterLabel = document.getElementById(
                'currentFilterLabel'
            );

            const visibleProductsCount = document.getElementById(
                'visibleProductsCount'
            );

            const inventoryTableWrapper = document.getElementById(
                'inventoryTableWrapper'
            );

            const emptyFilter = document.getElementById(
                'inventoryEmptyFilter'
            );

            const productSearch = document.getElementById(
                'productSearch'
            );

            const clearProductSearch = document.getElementById(
                'clearProductSearch'
            );


            const filterLabels = {
                all: 'ყველა პროდუქტი',
                correct: 'სწორი პროდუქტები',
                incorrect: 'არასწორი პროდუქტები',
                not_described: 'ასაღწერი პროდუქტები'
            };


            let currentStatus = 'all';
            let currentSearch = '';
            const columnFilters = document.querySelectorAll('.inventory-column-filter');
            const normalize = value => String(value ?? '').trim().toLocaleLowerCase();

            columnFilters.forEach(function (filter) {
                filter.addEventListener(filter.tagName === 'SELECT' ? 'change' : 'input', filterProducts);
            });


            function filterProducts() {

                let visibleCount = 0;
                let excessCount = 0;
                let shortageCount = 0;
                productRows.forEach(function (row) {

                    const rowStatus = row.dataset.status ?? '';
                    const title = (row.dataset.title ?? '').toLowerCase();
                    const barcode = (row.dataset.barcode ?? '').toLowerCase();
                    const user = (row.dataset.user ?? '').toLowerCase();

                    // სტატუსის ფილტრი
                    const statusMatch =
                        currentStatus === 'all' ||
                        rowStatus === currentStatus;


                    // ძებნის ფილტრი
                    const searchMatch =
                        currentSearch === '' ||
                        title.includes(currentSearch) ||
                        barcode.includes(currentSearch) ||
                        user.includes(currentSearch);


                    // ორივე პირობა უნდა შესრულდეს
                    const employeeMatch =
                        currentEmployee === '' ||
                        row.dataset.employee === currentEmployee;

                    // თითოეული სვეტის ფილტრი მოქმედებს დანარჩენებთან ერთად
                    const columnsMatch = Array.from(columnFilters).every(function (filter) {
                        const value = normalize(filter.value);
                        if (!value) return true;

                        const column = Number(filter.dataset.column);
                        if (column === 5) return rowStatus === value;

                        const cell = row.cells[column];
                        if (!cell) return false;

                        // სისტემური და ფაქტობრივი რაოდენობა: მხოლოდ ზუსტი რიცხვითი დამთხვევა
                        if (column === 1 || column === 2) {
                            const actualValue = cell.querySelector('.quantity-value')?.textContent.trim() ?? '';
                            const searchValue = value.replace(',', '.');
                            const quantity = actualValue.replace(',', '.');
                            return actualValue !== '-' && actualValue !== '' &&
                                searchValue !== '' && Number.isFinite(Number(searchValue)) &&
                                Number.isFinite(Number(quantity)) &&
                                Number(quantity) === Number(searchValue);
                        }

                        return normalize(cell.textContent).includes(value);
                    });

                    const shouldShow =
                        statusMatch &&
                        searchMatch &&
                        employeeMatch &&
                        columnsMatch;


                    if (shouldShow) {
                        row.style.display = '';
                        visibleCount++;

                        // მხოლოდ ხილული პროდუქტებისთვის მეტობა/ნაკლებობის დათვლა
                        const cells = row.querySelectorAll('td');

                        const systemText = cells[1]
                            ?.querySelector('.quantity-value')
                            ?.textContent.trim();

                        const actualText = cells[2]
                            ?.querySelector('.quantity-value')
                            ?.textContent.trim();

                        if (
                            systemText !== undefined &&
                            actualText !== undefined &&
                            systemText !== '' &&
                            actualText !== '' &&
                            systemText !== '-' &&
                            actualText !== '-'
                        ) {
                            const systemQty = Number(systemText);
                            const actualQty = Number(actualText);

                            if (Number.isFinite(systemQty) && Number.isFinite(actualQty)) {
                                if (actualQty > systemQty) {
                                    excessCount++;
                                } else if (actualQty < systemQty) {
                                    shortageCount++;
                                }
                            }
                        }

                    } else {
                        row.style.display = 'none';
                    }

                });

                const bulkCount = Array.from(productRows).filter(function (row) {
                    return window.getComputedStyle(row).display !== 'none' &&
                        row.querySelector('.btn-inventory-autofill') !== null;
                }).length;

                document.getElementById('bulkInventoryCount').textContent = bulkCount;

                document.getElementById('filteredExcessCount').textContent = excessCount;
                document.getElementById('filteredShortageCount').textContent = shortageCount;

                currentFilterLabel.textContent =
                    filterLabels[currentStatus] ?? 'ყველა პროდუქტი';


                visibleProductsCount.textContent = visibleCount;


                if (visibleCount === 0 && productRows.length > 0) {

                    inventoryTableWrapper.style.display = 'block';
                    emptyFilter.style.display = 'block';

                } else {

                    inventoryTableWrapper.style.display = 'block';
                    emptyFilter.style.display = 'none';

                }

            }


            let currentEmployee = '';

            document.querySelectorAll('.employee-stat-card').forEach(function(card) {

                card.addEventListener('click', function() {

                    const employee = this.dataset.employee;

                    if (currentEmployee === employee) {
                        currentEmployee = '';
                        this.classList.remove('active');
                    } else {

                        currentEmployee = employee;

                        document.querySelectorAll('.employee-stat-card')
                            .forEach(function(item) {
                                item.classList.remove('active');
                            });

                        this.classList.add('active');
                    }

                    filterProducts();
                });

            });


            // ===============================
            // STATUS FILTER
            // ===============================

            filterCards.forEach(function (card) {

                card.addEventListener('click', function () {

                    currentStatus = this.dataset.filter;

                    filterCards.forEach(function (item) {
                        item.classList.remove('active');
                    });

                    this.classList.add('active');

                    filterProducts();

                });

            });


            // ===============================
            // PRODUCT SEARCH
            // ===============================

            productSearch.addEventListener('input', function () {

                currentSearch = this.value
                    .trim()
                    .toLowerCase();

                filterProducts();

            });


            // ===============================
            // CLEAR SEARCH
            // ===============================

            clearProductSearch.addEventListener('click', function () {

                productSearch.value = '';
                currentSearch = '';

                productSearch.focus();

                filterProducts();

            });


            // საწყისი მდგომარეობა
            filterProducts();

        });
    </script>

    <script>
        $(document).on('click', '.btn-inventory-logs', function () {

            let productId = $(this).data('product-id');
            let stockId = $(this).data('stock-id');

            $('#inventoryLogContent').html('');
            $('#inventoryLogLoader').removeClass('d-none');

            $('#inventoryLogModal').modal('show');

            $.ajax({

                url: '{{ route("admin.products.inventory.logs") }}',

                type: 'POST',

                data: {
                    _token: '{{ csrf_token() }}',
                    product_id: productId,
                    stock_id: stockId
                },

                success: function (response) {

                    $('#inventoryLogLoader').addClass('d-none');

                    if (!response.status || !response.logs.length) {

                        $('#inventoryLogContent').html(`
                    <div class="text-center py-5 text-muted">

                        <i class="bi bi-inbox fs-1 d-block mb-2"></i>

                        ისტორია ვერ მოიძებნა

                    </div>
                `);

                        return;
                    }

                    let html = `
                <div class="table-responsive">

                    <table class="table table-bordered table-hover align-middle">

                        <thead>
                            <tr>
                                <th>#</th>
                                <th>სისტემური რ-ბა</th>
                                <th>აღწერილი რ-ბა</th>
                                <th>სხვაობა</th>
                                <th>ვინ აღწერა</th>
                                <th>აღწერის დრო</th>
                                <th>ვინ დააბრუნა</th>
                                <th>დაბრუნების დრო</th>
                            </tr>
                        </thead>

                        <tbody>
            `;

                    response.logs.forEach(function (log, index) {

                        let difference = '-';

                        if (
                            log.system_qty !== null &&
                            log.actual_qty !== null
                        ) {
                            difference =
                                parseFloat(log.actual_qty) -
                                parseFloat(log.system_qty);
                        }

                        let describedUser = '-';

                        if (log.described_user) {

                            describedUser =
                                (log.described_user.name ?? '') +
                                ' ' +
                                (log.described_user.surname ?? '');
                        }

                        let returnedUser = '-';

                        if (log.returned_user) {

                            returnedUser =
                                (log.returned_user.name ?? '') +
                                ' ' +
                                (log.returned_user.surname ?? '');
                        }

                        html += `

                    <tr>

                        <td>
                            ${index + 1}
                        </td>

                        <td>
                            ${parseInt(log.system_qty)}
                        </td>

                        <td>
                            ${parseInt(log.actual_qty)}
                        </td>

                        <td>
                            ${difference}
                        </td>

                        <td>
                            <i class="bi bi-person me-1"></i>
                            ${describedUser}
                        </td>

                        <td>
                            ${formatInventoryDate(log.described_at)}
                        </td>

                        <td>
                            ${
                            log.returned_by
                                ? `
                                        <i class="bi bi-person me-1"></i>
                                        ${returnedUser}
                                      `
                                : '<span class="text-muted">-</span>'
                        }
                        </td>

                        <td>
                            ${
                            log.returned_at
                                ? formatInventoryDate(log.returned_at)
                                : `
                                        <span class="badge bg-success">
                                            აქტიური
                                        </span>
                                      `
                        }
                        </td>

                    </tr>
                `;
                    });

                    html += `
                        </tbody>
                    </table>
                </div>
            `;

                    $('#inventoryLogContent').html(html);
                },

                error: function (xhr) {

                    $('#inventoryLogLoader').addClass('d-none');

                    $('#inventoryLogContent').html(`
                <div class="alert alert-danger">
                    ისტორიის ჩატვირთვისას დაფიქსირდა შეცდომა.
                </div>
            `);

                }

            });

        });
        function formatInventoryDate(date) {
            if (!date) {
                return '-';
            }

            const d = new Date(date);

            const day = String(d.getDate()).padStart(2, '0');
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const year = d.getFullYear();

            const hours = String(d.getHours()).padStart(2, '0');
            const minutes = String(d.getMinutes()).padStart(2, '0');

            return `${day}.${month}.${year} ${hours}:${minutes}`;
        }
        // სისტემური ნაშთით ავტომატური აღწერა (არასწორი / ასაღწერი)
        $(document).on('click', '.btn-inventory-autofill', function (e) {
            e.preventDefault();
            const btn = $(this);
            const qty = btn.attr('data-system-qty');

            Swal.fire({
                title: 'ნაშთით აღწერა',
                text: `ფაქტობრივ რაოდენობად ჩაიწერება სისტემური ნაშთი: ${qty}. გააგრძელოთ?`,
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'დიახ, ჩაწერა',
                cancelButtonText: 'გაუქმება'
            }).then(result => {
                if (!result.isConfirmed) return;

                btn.prop('disabled', true);
                $.ajax({
                    url: '{{ route("admin.products.inventory.autofill") }}',
                    type: 'POST',
                    data: {
                        _token: '{{ csrf_token() }}',
                        product_id: btn.data('product-id'),
                        stock_id: btn.data('stock-id'),
                        date: btn.data('date')
                    },
                    success: function(response) {
                        if (response.status) {
                            notify('success', response.message || 'პროდუქტი აღწერილია სისტემური ნაშთით');
                            window.location.reload();
                        } else {
                            notify('error', response.message || 'ჩაწერა ვერ შესრულდა');
                        }
                    },
                    error: function(xhr) {
                        notify('error', xhr.responseJSON?.message || 'სერვერთან კავშირის შეცდომა');
                    },
                    complete: function() {
                        btn.prop('disabled', false);
                    }
                });
            });
        });

        $(document).on('click', '.btn-return-inventory', function (e) {

            e.preventDefault();

            let btn = $(this);
            let id = btn.data('id');

            $.ajax({
                url: '{{ route("admin.products.inventory.return") }}',
                type: 'POST',
                data: {
                    _token: '{{ csrf_token() }}',
                    id: id
                },

                success: function (response) {

                    if (response.status) {

                        notify(
                            'success',
                            response.message
                        );

                        // მხოლოდ DataTable გადაიტვირთება
                        table.ajax.reload(null, false);

                    } else {

                        notify(
                            'error',
                            response.message ?? 'შეცდომა დაფიქსირდა!'
                        );
                    }
                },

                error: function (xhr) {

                    notify(
                        'error',
                        xhr.responseJSON?.message ?? 'სერვერთან კავშირის შეცდომა!'
                    );

                },

                complete: function () {
                    btn.prop('disabled', false);
                }
            });

        });
        {{--$(document).on('click', '.btn-return-inventory', function (e) {--}}

        {{--    e.preventDefault();--}}

        {{--    let btn = $(this);--}}
        {{--    let id = btn.data('id');--}}

        {{--    Swal.fire({--}}
        {{--        title: 'ნამდვილად გსურთ დაბრუნება?',--}}
        {{--        text: 'პროდუქცია ისევ ასაღწერ სიაში გადავა.',--}}
        {{--        icon: 'question',--}}
        {{--        showCancelButton: true,--}}
        {{--        confirmButtonText: 'დიახ, დაბრუნება',--}}
        {{--        cancelButtonText: 'გაუქმება'--}}
        {{--    }).then((result) => {--}}

        {{--        if (!result.isConfirmed) {--}}
        {{--            return;--}}
        {{--        }--}}

        {{--        btn.prop('disabled', true);--}}

        {{--        $.ajax({--}}
        {{--            url: '{{ route("admin.products.inventory.return") }}',--}}
        {{--            type: 'POST',--}}
        {{--            data: {--}}
        {{--                _token: '{{ csrf_token() }}',--}}
        {{--                id: id--}}
        {{--            },--}}

        {{--            success: function (response) {--}}

        {{--                if (response.status) {--}}

        {{--                    notify(--}}
        {{--                        'success',--}}
        {{--                        response.message--}}
        {{--                    );--}}

        {{--                    // მხოლოდ DataTable გადაიტვირთება--}}
        {{--                    table.ajax.reload(null, false);--}}

        {{--                } else {--}}

        {{--                    notify(--}}
        {{--                        'error',--}}
        {{--                        response.message ?? 'შეცდომა დაფიქსირდა!'--}}
        {{--                    );--}}
        {{--                }--}}
        {{--            },--}}

        {{--            error: function (xhr) {--}}

        {{--                notify(--}}
        {{--                    'error',--}}
        {{--                    xhr.responseJSON?.message ?? 'სერვერთან კავშირის შეცდომა!'--}}
        {{--                );--}}

        {{--            },--}}

        {{--            complete: function () {--}}
        {{--                btn.prop('disabled', false);--}}
        {{--            }--}}
        {{--        });--}}

        {{--    });--}}

        {{--});--}}
    </script>

@endpush
