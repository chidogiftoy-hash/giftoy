@extends('admin.layouts.app')

@push('css')

    <link

            rel="stylesheet"

            href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css"

    >

@endpush

@section('content')
@if($isRequestAdmin)
@include('admin.pages.requested-products.search-demand')
@endif
<style>

    :root {

        --request-orange: #ff670d;

        --request-orange-dark: #ec5b00;

        --request-warm: #fff8ee;

        --request-text: #252525;

        --request-muted: #7b7f87;

        --request-border: #e9e9e9;

    }

    .request-visual-intro {

        position: relative;

        min-height: 178px;

        display: grid;

        grid-template-columns: 92px 1fr 110px;

        align-items: center;

        gap: 18px;

        padding: 24px 24px;

        overflow: hidden;

        border: 1px solid #f0e9df;

        border-radius: 22px;

        background:

            radial-gradient(circle at 84% 22%, rgba(255,190,78,.12), transparent 26%),

            linear-gradient(135deg, #fffaf3 0%, #fff7ea 100%);

        box-shadow: 0 8px 28px rgba(66, 46, 23, .08);

    }

/* 

    .request-visual-intro::before,

    .request-visual-intro::after {

        content: "✦";

        position: absolute;

        color: #ffb40c;

        font-size: 24px;

        line-height: 1;

    } */

    .request-visual-intro::before {

        right: 108px;

        top: 23px;

    }

    .request-visual-intro::after {

        right: 22px;

        top: 50px;

        font-size: 19px;

    }

    .request-intro-icon {

        position: relative;

        display: flex;

        align-items: center;

        justify-content: center;

    }

    .request-intro-icon-left {

        width: 84px;

        height: 84px;

        border-radius: 24px;

        background: linear-gradient(145deg, #ffbd21, #f49a00);

        color: #4a2b12;

        transform: rotate(-5deg);

        box-shadow: 0 12px 20px rgba(234, 144, 0, .22);

    }

    .request-intro-icon-left > i {

        font-size: 50px;

    }

    .request-question-badge {

        position: absolute;

        right: -8px;

        top: -8px;

        width: 34px;

        height: 34px;

        display: flex;

        align-items: center;

        justify-content: center;

        border: 4px solid #fff8ee;

        border-radius: 50%;

        background: #ee3525;

        color: #fff;

        font-size: 19px;

        font-weight: 800;

    }

    .request-intro-icon-right {

        width: 98px;

        height: 98px;

        align-self: end;

        color: #efa300;

    }

    .request-intro-icon-right > i {

        font-size: 82px;

        filter: drop-shadow(0 8px 8px rgba(218, 143, 0, .16));

    }

    .request-paper {

        position: absolute;

        top: -18px;

        left: 28px;

        width: 52px;

        height: 62px;

        display: flex;

        align-items: center;

        justify-content: center;

        border-radius: 8px 8px 2px 2px;

        background: #fff;

        color: #b6b2aa;

        box-shadow: 0 5px 13px rgba(0,0,0,.08);

        transform: rotate(8deg);

    }

    .request-paper i {

        font-size: 30px;

    }

    .request-intro-content {

        min-width: 0;

    }

    .request-intro-title {

        margin-bottom: 10px;

        color: var(--request-text);

        font-size: 22px;

        font-weight: 800;

        line-height: 1.25;

    }

    .request-intro-text {

        max-width: 390px;

        color: #5f5f62;

        font-size: 14px;

        font-weight: 500;

        line-height: 1.65;

    }

    .request-form-card {

        position: relative;

        padding: 22px;

        border: 1px solid #ececec;

        border-radius: 22px;

        background: #fff;

        box-shadow: 0 8px 28px rgba(27, 37, 51, .08);

    }

    .request-form-heading {

        display: flex;

        align-items: center;

        gap: 12px;

        margin-bottom: 18px;

    }

    .request-pencil-icon {

        width: 38px;

        height: 38px;

        flex: 0 0 38px;

        display: flex;

        align-items: center;

        justify-content: center;

        color: var(--request-orange);

        font-size: 24px;

    }

    .request-form-title {

        color: var(--request-text);

        font-size: 18px;

        font-weight: 800;

    }

    .request-form-subtitle {

        margin-top: 2px;

        color: var(--request-muted);

        font-size: 12px;

    }

    .request-search-wrap {

        position: relative;

    }

    .request-main-input {

        min-height: 58px;

        padding: 14px 48px 14px 16px !important;

        border: 1px solid #dedede !important;

        border-radius: 15px !important;

        background: #fff !important;

        color: #242424;

        font-size: 16px;

        box-shadow: none !important;

    }

    .request-main-input::placeholder {

        color: #adb0b5;

    }

    .request-main-input:focus {

        border-color: var(--request-orange) !important;

        box-shadow: 0 0 0 4px rgba(255, 103, 13, .10) !important;

    }

    .request-input-footer {

        display: flex;

        justify-content: space-between;

        gap: 12px;

        padding: 8px 3px 14px;

        color: #94979c;

        font-size: 12px;

    }

    #descriptionCounter {

        margin-left: auto;

        color: #5e6267;

        font-size: 13px;

        font-weight: 700;

        white-space: nowrap;

    }

    .product-search-loader {

        position: absolute;

        right: 16px;

        top: 50%;

        z-index: 5;

        color: var(--request-orange);

        transform: translateY(-50%);

    }

    .request-submit-btn {

        width: 100%;

        min-height: 58px;

        display: flex;

        align-items: center;

        justify-content: center;

        gap: 11px;

        border: 0;

        border-radius: 15px;

        background: linear-gradient(135deg, #ff7316 0%, #ff5b05 100%);

        color: #fff;

        font-size: 18px;

        font-weight: 800;

        box-shadow: 0 10px 22px rgba(255, 103, 13, .22);

        transition: transform .16s ease, box-shadow .16s ease, background .16s ease;

    }

    .request-submit-btn i {

        font-size: 24px;

    }

    .request-submit-btn:hover {

        background: linear-gradient(135deg, #ff650b 0%, #ee5200 100%);

        box-shadow: 0 12px 28px rgba(255, 103, 13, .28);

        transform: translateY(-1px);

    }

    .request-submit-btn:active {

        transform: translateY(0);

    }

    .product-suggestions {

        position: absolute;

        left: 0;

        right: 0;

        z-index: 1080;

        margin-top: 6px;

        max-height: 330px;

        overflow-y: auto;

        padding: 7px;

        border: 1px solid #ececec;

        border-radius: 15px;

        background: #fff;

        box-shadow: 0 18px 42px rgba(30, 37, 46, .14);

    }

    .product-suggestion-item {

        width: 100%;

        display: flex;

        align-items: center;

        gap: 11px;

        padding: 11px 12px;

        border: 0;

        border-radius: 11px;

        background: transparent;

        text-align: left;

        transition: .15s ease;

    }

    .product-suggestion-item:hover {

        background: #fff7f1;

    }

    .product-suggestion-icon {

        width: 38px;

        height: 38px;

        flex: 0 0 38px;

        display: flex;

        align-items: center;

        justify-content: center;

        border-radius: 10px;

        background: rgba(255, 103, 13, .09);

        color: var(--request-orange);

    }

    .product-suggestion-icon-new {

        background: rgba(25, 135, 84, .10);

        color: #198754;

    }

    .product-suggestion-title {

        color: #252525;

        font-size: 14px;

        font-weight: 700;

    }

    .product-suggestion-meta {

        margin-top: 2px;

        color: #8f9399;

        font-size: 12px;

    }

    .product-suggestion-new {

        margin-top: 4px;

        border-top: 1px solid #f0f0f0;

    }

    .selected-product {

        margin: 2px 0 14px;

        padding: 10px;

        border: 1px solid #ffd8be;

        border-radius: 12px;

        background: #fff8f3;

    }

    .selected-product-icon {

        width: 34px;

        height: 34px;

        flex: 0 0 34px;

        display: flex;

        align-items: center;

        justify-content: center;

        border-radius: 50%;

        background: var(--request-orange);

        color: #fff;

    }

    @media (max-width: 1199px) {

        .request-visual-intro {

            grid-template-columns: 76px 1fr 84px;

            padding: 20px;

        }

        .request-intro-icon-left {

            width: 70px;

            height: 70px;

        }

        .request-intro-icon-left > i {

            font-size: 42px;

        }

        .request-intro-icon-right {

            width: 78px;

            height: 78px;

        }

        .request-intro-icon-right > i {

            font-size: 66px;

        }

    }

    @media (max-width: 575px) {

        .request-visual-intro {

            min-height: 0;

            grid-template-columns: 62px 1fr;

            gap: 14px;

            padding: 18px;

            border-radius: 18px;

        }

        .request-intro-icon-left {

            width: 58px;

            height: 58px;

            border-radius: 18px;

        }

        .request-intro-icon-left > i {

            font-size: 34px;

        }

        .request-question-badge {

            width: 27px;

            height: 27px;

            right: -6px;

            top: -6px;

            border-width: 3px;

            font-size: 15px;

        }

        .request-intro-icon-right {

            display: none;

        }

        .request-intro-title {

            margin-bottom: 5px;

            font-size: 18px;

        }

        .request-intro-text {

            font-size: 12px;

            line-height: 1.5;

        }

        .request-form-card {

            padding: 17px;

            border-radius: 18px;

        }

        .request-form-subtitle,

        #requestHint {

            display: none;

        }

        .request-input-footer {

            justify-content: flex-end;

        }

        .request-main-input,

        .request-submit-btn {

            min-height: 54px;

        }

    }

    .request-date-bar{display:flex;gap:12px;align-items:end;flex-wrap:wrap;padding:16px 18px;border-bottom:1px solid #eef0f3;background:#fafbfd}
    .request-date-field{flex:1 1 160px;max-width:220px}
    .request-date-field label{font-size:12px;font-weight:700;color:#667085;display:block;margin-bottom:5px}
    .request-date-field .form-control{min-height:38px;border-radius:9px}
    .request-date-buttons{display:flex;gap:6px;flex-wrap:wrap}
    .request-date-buttons .btn{min-height:38px;border-radius:9px;font-size:12px;font-weight:650}

    /* Today's multi-location priority (three or more unique warehouses). */
    .top-request-item.request-priority-item,
    .request-all-top-item.request-priority-item {
        background:linear-gradient(105deg,#fff2d2 0%,#fff9ed 100%) !important;
        border:1px solid #f4be58 !important;
        box-shadow:inset 4px 0 0 #ed9e1b;
    }
    .top-request-item.request-priority-item:hover,
    .request-all-top-item.request-priority-item:hover { background:#ffedc0 !important; }
    .request-priority-label { display:block; margin-top:5px; color:#a65c07; font-size:11px; font-weight:800; }
    .request-all-top-item{width:100%;border:1px solid #edf0f5;background:white;border-radius:12px;padding:12px 14px;display:flex;align-items:center;gap:12px;text-align:left;margin:0 0 8px;transition:background .15s}
    .request-all-top-item:hover{background:#fff6ef;border-color:#ffd3ba}
    .request-all-top-number{width:35px;height:35px;display:grid;place-items:center;flex:none;border-radius:10px;background:#fff1e8;color:#ed610b;font-weight:800}
    .request-all-top-label{flex:1;min-width:0;overflow-wrap:anywhere;font-weight:700}
    .request-all-top-count{border-radius:20px;padding:4px 10px;background:#edf4ff;color:#2151a5;font-weight:700;white-space:nowrap}
    @media(max-width:575px){.request-date-field{max-width:none;flex-basis:calc(50% - 6px)}.request-date-bar{padding:12px}.request-date-buttons{width:100%}.request-date-buttons .btn{flex:1}}

    .request-employee-board{border-radius:16px;overflow:hidden}
    .request-employee-board-icon{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:#fff2d3;color:#dc890a;font-size:21px}
    .request-employee-row{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:12px}
    .request-employee-row+.request-employee-row{border-top:1px solid #f2f3f5}
    .request-employee-row.request-employee-winner{background:linear-gradient(110deg,#fff1cf,#fffaf0);border:1px solid #f6d386}
    .request-employee-rank{width:24px;font-weight:800;text-align:center;color:#9a7b55;flex:none}
    .request-employee-avatar{width:33px;height:33px;border-radius:50%;display:grid;place-items:center;background:#eef2ff;color:#5269ba;flex:none}
    .request-employee-total{min-width:34px;padding:6px;border-radius:12px;text-align:center;background:#f1f5fa;color:#334155;font-weight:800}

    /* Independent, accessible section toggles; no Bootstrap JS dependency. */
    .request-section-toggle{width:36px;height:36px;flex:0 0 36px;display:inline-flex;align-items:center;justify-content:center;border:1px solid #e5e7eb;border-radius:10px;background:#f8fafc;color:#64748b;cursor:pointer;transition:background .15s,color .15s,transform .15s}
    .request-section-toggle:hover{background:#fff3e9;color:#f06412}
    .request-section-toggle:focus-visible{outline:3px solid rgba(255,103,13,.35);outline-offset:2px}
    .request-section-toggle i{transition:transform .2s ease}
    .request-section-toggle[aria-expanded="false"] i{transform:rotate(180deg)}
    .request-section-collapsed{display:none !important}
</style><div class="page-content">    <div class="container-fluid py-4">
        {{-- PAGE HEADER --}}

        <div class="d-flex justify-content-between align-items-center mb-4">

            <div>

                <h4 class="mb-1 fw-bold">

                    მოთხოვნადი პროდუქცია

                </h4>
                <div class="text-muted">

                    დაამატეთ და მართეთ მოთხოვნადი პროდუქციის სია

                </div>

            </div>

        </div>

        {{-- SUCCESS MESSAGE --}}

        @if(session('success'))

            <div class="alert alert-success alert-dismissible fade show" role="alert">

                <i class="bi bi-check-circle me-2"></i>
                {{ session('success') }}
                <button

                        type="button"

                        class="btn-close"

                        data-bs-dismiss="alert"

                ></button>

            </div>

        @endif

        {{-- VALIDATION ERRORS --}}

        @if($errors->any())

            <div class="alert alert-danger">

                <div class="fw-bold mb-2">

                    დაფიქსირდა შეცდომა:

                </div>
                <ul class="mb-0">

                    @foreach($errors->all() as $error)

                        <li>

                            {{ $error }}

                        </li>

                    @endforeach

                </ul>

            </div>

        @endif

        <div class="row">
            {{-- ADD REQUEST --}}

            <div class="col-lg-4 mb-4">
                {{-- REQUEST INTRO --}}

                <div class="request-visual-intro mb-4">

                    <div class="request-intro-icon request-intro-icon-left">

                        <i class="bi bi-basket2-fill"></i>

                        <span class="request-question-badge">?</span>

                    </div>

                    <div class="request-intro-content">

                        <div class="request-intro-title">

                            მოთხოვნილი პროდუქტები

                        </div>

                        <div class="request-intro-text">

                            ჩაწერეთ, რა ნივთი მოითხოვა მომხმარებელმა, რომელიც მაღაზიაში არ გვაქვს.

                        </div>

                    </div>

                    <div class="request-intro-icon request-intro-icon-right">

                        <i class="bi bi-box-seam-fill"></i>

                        <span class="request-paper">

                            <i class="bi bi-file-earmark-text"></i>

                        </span>

                    </div>

                </div>

                {{-- ADD REQUEST --}}

                <div class="request-form-card">

                    <div class="request-form-heading">

                        <div class="request-pencil-icon">

                            <i class="bi bi-pencil"></i>

                        </div>

                        <div>

                            <div class="request-form-title">ნივთის დასახელება</div>

                            <div class="request-form-subtitle">

                                დაიწყეთ წერა და აირჩიეთ უკვე არსებული მოთხოვნებიდან

                            </div>

                        </div>

                    </div>

                    <form

                            action="{{ route('admin.requested-products.store') }}"

                            method="POST"

                            id="requestedProductForm"

                    >

                        @csrf

                        <div class="request-search-wrap">

                            <div class="position-relative">

                                <input

                                        type="text"

                                        name="description"

                                        id="productSearch"

                                        value="{{ old('description') }}"

                                        class="form-control request-main-input product-search-input @error('description') is-invalid @enderror"

                                        placeholder="მაგ: USB Type-C კაბელი"

                                        autocomplete="off"

                                        maxlength="50"

                                        required

                                >

                                <div

                                        id="productSearchLoader"

                                        class="product-search-loader d-none"

                                >

                                    <span class="spinner-border spinner-border-sm"></span>

                                </div>

                            </div>

                            <div

                                    id="productSuggestions"

                                    class="product-suggestions d-none"

                            ></div>

                            <div class="request-input-footer">

                                <span id="requestHint">

                                    თუ სიაში არ არის, დაემატება როგორც ახალი

                                </span>

                                <span id="descriptionCounter">0/50</span>

                            </div>
                            @include('admin.pages.requested-products.pick-catalog')
                            <label class="form-label mt-2" for="request-outcome">მიიღო მომხმარებელმა პროდუქტი?</label>
                            <select class="form-select mb-2" name="outcome" id="request-outcome">
                                <option value="">არ არის მითითებული</option>
                                <option value="supplied" @selected(old('outcome') === 'supplied')>მივაწოდე</option>
                                <option value="not_supplied" @selected(old('outcome') === 'not_supplied')>ვერ მივაწოდე</option>
                            </select>

                            <div

                                    id="selectedProduct"

                                    class="selected-product d-none"

                            >

                                <div class="d-flex align-items-center gap-2">

                                    <div class="selected-product-icon">

                                        <i class="bi bi-check-lg"></i>

                                    </div>

                                    <div class="flex-grow-1 min-w-0">

                                        <small class="text-muted d-block">არჩეული მოთხოვნა</small>

                                        <strong id="selectedProductTitle"></strong>

                                    </div>

                                    <button

                                            type="button"

                                            class="btn btn-sm btn-light"

                                            id="removeSelectedProduct"

                                            title="არჩევის გაუქმება"

                                    >

                                        <i class="bi bi-x-lg"></i>

                                    </button>

                                </div>

                            </div>

                            @error('description')

                            <div class="invalid-feedback d-block">

                                {{ $message }}

                            </div>

                            @enderror

                        </div>

                        <button

                                type="submit"

                                class="request-submit-btn"

                        >

                            <i class="bi bi-send"></i>

                            გაგზავნა

                        </button>

                    </form>

                </div>

{{-- EMPLOYEE LEADERBOARD (visible to everyone) --}}
                <div class="card border-0 shadow-sm mt-4 request-employee-board">
                    <div class="card-header bg-white py-3 border-bottom">
                        <div class="d-flex align-items-center justify-content-between gap-2">
                            <div class="d-flex align-items-center gap-2">
                                <span class="request-employee-board-icon"><i class="bi bi-trophy-fill"></i></span>
                                <div>
                                    <div class="fw-bold">ტოპ თანამშრომლები</div>
                                    <small class="text-muted">ყველაზე მეტი მოთხოვნა {{ $allTime ? 'სრული პერიოდის განმავლობაში' : 'არჩეულ პერიოდში' }}</small>
                                </div>
                            </div>
                            <div class="d-flex align-items-center gap-2">
                                @if($isRequestAdmin)
                                    <button type="button" class="btn btn-sm btn-outline-primary request-all-top-btn" data-bs-toggle="modal" data-bs-target="#allTopEmployeesModal">
                                        <i class="bi bi-people-fill me-1"></i> ყველა
                                    </button>
                                @endif
                                <button type="button" class="request-section-toggle" data-request-toggle="topEmployeesBody" aria-controls="topEmployeesBody" aria-expanded="true" aria-label="ტოპ თანამშრომლების ჩაკეცვა" title="ჩაკეცვა">
                                    <i class="bi bi-chevron-up" aria-hidden="true"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                    <div class="card-body p-2" id="topEmployeesBody">
                        @forelse($topEmployees as $rank => $employeeRow)
                            <div class="request-employee-row {{ $rank === 0 ? 'request-employee-winner' : '' }}">
                                <span class="request-employee-rank">{{ $rank + 1 }}</span>
                                <span class="request-employee-avatar"><i class="bi bi-person-fill"></i></span>
                                <div class="flex-grow-1 text-truncate">
                                    <div class="fw-semibold text-truncate">{{ $employeeRow->user?->full_name ?? $employeeRow->user?->name ?? 'უცნობი თანამშრომელი' }}</div>
                                    <small class="text-muted">{{ $employeeRow->total }} დამატებული მოთხოვნა</small>
                                </div>
                                <span class="request-employee-total">{{ $employeeRow->total }}</span>
                            </div>
                        @empty
                            <div class="text-center text-muted py-4">ჯერ მოთხოვნები არ არის დამატებული</div>
                        @endforelse
                    </div>
                </div>

@if($isRequestAdmin)

                {{-- TOP REQUESTED PRODUCTS --}}

                <div class="card border-0 shadow-sm mt-4">

                    <div class="card-header bg-white border-bottom py-3">

                        <div class="d-flex justify-content-between align-items-center">

                            <div class="d-flex align-items-center gap-2">

                                <div

                                        class="d-flex align-items-center justify-content-center rounded-circle bg-warning bg-opacity-10 text-warning"

                                        style="width: 40px; height: 40px;"

                                >

                                    <i class="bi bi-bar-chart-fill"></i>

                                </div>

                                <div>

                                    <div class="fw-bold">

                                        ტოპ მოთხოვნადი

                                    </div>

                                    <small class="text-muted">

                                        ყველაზე ხშირად მოთხოვნილი პროდუქცია

                                    </small>

                                </div>

                            </div>

                            <div class="d-flex align-items-center gap-2">
                                <button type="button" class="btn btn-sm btn-outline-primary request-all-top-btn" data-bs-toggle="modal" data-bs-target="#allTopProductsModal">
                                    <i class="bi bi-list-ol me-1"></i> ყველა
                                </button>
                                <button type="button" class="request-section-toggle" data-request-toggle="topProductsBody" aria-controls="topProductsBody" aria-expanded="true" aria-label="ტოპ მოთხოვნადის ჩაკეცვა" title="ჩაკეცვა">
                                    <i class="bi bi-chevron-up" aria-hidden="true"></i>
                                </button>
                            </div>

                        </div>

                    </div>

                    <div class="card-body p-0" id="topProductsBody">


                        @forelse($topRequestedProducts as $index => $topItem)

                            <button
                                    type="button"
                                    class="top-request-item top-request-open d-flex align-items-center gap-3 w-100 {{ $topItem->trend_locations >= 3 ? 'request-priority-item' : '' }}"
                                    data-description="{{ $topItem->description }}"
                                    data-total="{{ $topItem->total }}"
                            >

                                <div class="top-request-rank">
                                    {{ $index + 1 }}
                                </div>

                                <div class="flex-grow-1 min-w-0 text-start">

                                    <div class="fw-semibold top-request-title">
                                        {{ $topItem->description }}
                                    </div>

                                    <div class="small text-muted">
                                        მოთხოვნილია {{ $topItem->total }} ჯერ
                                        @if($topItem->trend_locations >= 3)
                                            <span class="request-priority-label">
                                                <i class="bi bi-lightning-charge-fill"></i>
                                                {{ $allTime ? 'სრულ პერიოდში' : 'არჩეულ პერიოდში' }}
                                                {{ $topItem->trend_locations }} ლოკაციიდან
                                            </span>
                                        @endif
                                    </div>

                                </div>

                                <span class="badge bg-primary rounded-pill">
                                    {{ $topItem->total }}
                                </span>

                                <i class="bi bi-chevron-right top-request-chevron"></i>

                            </button>

                        @empty

                            <div class="text-center py-4 text-muted">

                                <i class="bi bi-bar-chart d-block mb-2" style="font-size: 28px;"></i>

                                სტატისტიკა ჯერ არ არის

                            </div>

                        @endforelse

                    </div>

                </div>

                @endif

            </div>

            {{-- REQUEST LIST --}}
            <div class="col-lg-8">

                <div class="request-list-card">

                    <div class="request-list-header">

                        <div>
                            <div class="request-list-title">
                                მოთხოვნების სია
                            </div>

                            <div class="request-list-subtitle">
                                {{ $isRequestAdmin ? 'თანამშრომლების მიერ დამატებული პროდუქცია' : 'ჩემ მიერ დამატებული მოთხოვნები' }}
                            </div>
                        </div>

                        <div class="d-flex align-items-center gap-2">

                            @if(count($employeeIds) || count($stockIds) || count($descriptions) || $allTime || request()->filled('date_from') || request()->filled('date_to'))
                                <a
                                        href="{{ route('admin.requested-products.index') }}"
                                        class="btn btn-sm request-clear-filters"
                                >
                                    <i class="bi bi-x-circle me-1"></i>
                                    ფილტრების გასუფთავება
                                </a>
                            @endif

                            <span class="request-count-badge">
                                {{ $requestedProducts->total() }}
                            </span>

                        </div>

                    </div>

                    <form
                            method="GET"
                            action="{{ route('admin.requested-products.index') }}"
                            id="requestedProductsFilterForm"
                    >

                        <input type="hidden" name="all_time" id="requestsAllTime" value="{{ $allTime ? 1 : 0 }}">
                        <div class="request-date-bar">
                            <div class="request-date-field">
                                <label for="requestsDateFrom">თარიღიდან</label>
                                <input id="requestsDateFrom" type="date" name="date_from" class="form-control" value="{{ $dateFrom }}">
                            </div>
                            <div class="request-date-field">
                                <label for="requestsDateTo">თარიღამდე</label>
                                <input id="requestsDateTo" type="date" name="date_to" class="form-control" value="{{ $dateTo }}">
                            </div>
                            <div class="request-date-buttons">
                                @php($presetToday = now())
                                <button type="button" class="btn btn-light request-date-preset" data-date-from="{{ $presetToday->copy()->subDays(0)->toDateString() }}" data-date-to="{{ $presetToday->toDateString() }}">დღეს</button>
                                <button type="button" class="btn btn-light request-date-preset" data-date-from="{{ $presetToday->copy()->subDays(6)->toDateString() }}" data-date-to="{{ $presetToday->toDateString() }}">7 დღე</button>
                                <button type="button" class="btn btn-light request-date-preset" data-date-from="{{ $presetToday->copy()->subDays(29)->toDateString() }}" data-date-to="{{ $presetToday->toDateString() }}">30 დღე</button>
                                <button type="button" class="btn {{ $allTime ? 'btn-primary' : 'btn-light' }} request-date-preset" data-all-time="1" aria-pressed="{{ $allTime ? 'true' : 'false' }}">სრული პერიოდი</button>
                                <button type="submit" class="btn btn-primary"><i class="bi bi-funnel me-1"></i> გაფილტვრა</button>
                            </div>
                        </div>
                        <div class="table-responsive request-table-wrap">

                            <table class="table request-table align-middle mb-0">

                                <thead>
                                <tr>

                                    <th class="request-id-column">
                                        #
                                    </th>

                                    <th>
                                        <div class="request-th-with-filter">
                                            <span>თანამშრომელი</span>

                                            @if($isRequestAdmin)
                                            <button
                                                    type="button"
                                                    class="request-filter-trigger {{ count($employeeIds) ? 'active' : '' }}"
                                                    data-filter-target="employeeFilterMenu"
                                                    title="თანამშრომლის ფილტრი"
                                            >
                                                <i class="bi bi-funnel-fill"></i>

                                                @if(count($employeeIds))
                                                    <span class="request-filter-count">
                                                        {{ count($employeeIds) }}
                                                    </span>
                                                @endif
                                            </button>
                                            @endif
                                        </div>

                                        @if($isRequestAdmin)
                                        <div
                                                class="request-filter-menu d-none"
                                                id="employeeFilterMenu"
                                        >
                                            <div class="request-filter-menu-head">
                                                <span>თანამშრომელი</span>

                                                <button
                                                        type="button"
                                                        class="request-filter-close"
                                                >
                                                    <i class="bi bi-x-lg"></i>
                                                </button>
                                            </div>

                                            <div class="request-filter-search-wrap">
                                                <i class="bi bi-search"></i>

                                                <input
                                                        type="search"
                                                        class="request-filter-search"
                                                        data-group="employees"
                                                        placeholder="თანამშრომლის ძებნა..."
                                                        autocomplete="off"
                                                >

                                                <button
                                                        type="button"
                                                        class="request-filter-search-clear d-none"
                                                        data-group="employees"
                                                        title="გასუფთავება"
                                                >
                                                    <i class="bi bi-x-lg"></i>
                                                </button>
                                            </div>

<label class="request-filter-option request-filter-select-all">
                                                <input
                                                        type="checkbox"
                                                        class="form-check-input filter-select-all"
                                                        data-group="employees"
                                                >
                                                <span>ყველას მონიშვნა</span>
                                            </label>

                                            <div class="request-filter-options">
                                                @foreach($filterEmployees as $employee)
                                                    <label class="request-filter-option">
                                                        <input
                                                                type="checkbox"
                                                                class="form-check-input filter-option-checkbox"
                                                                name="employees[]"
                                                                value="{{ $employee->id }}"
                                                                data-group="employees"
                                                                {{ in_array($employee->id, $employeeIds) ? 'checked' : '' }}
                                                        >

                                                        <span>
                                                            {{ $employee->full_name ?? $employee->name ?? '-' }}
                                                        </span>
                                                    </label>
                                                @endforeach
                                            </div>

                                            <div class="request-filter-actions">
                                                <button
                                                        type="button"
                                                        class="btn btn-light btn-sm filter-reset-group"
                                                        data-group="employees"
                                                >
                                                    გასუფთავება
                                                </button>

                                                <button
                                                        type="submit"
                                                        class="btn btn-primary btn-sm px-3"
                                                >
                                                    გაფილტვრა
                                                </button>
                                            </div>
                                        </div>
                                        @endif
                                    </th>

                                    <th>
                                        <div class="request-th-with-filter">
                                            <span>საწყობი</span>

                                            <button
                                                    type="button"
                                                    class="request-filter-trigger {{ count($stockIds) ? 'active' : '' }}"
                                                    data-filter-target="stockFilterMenu"
                                                    title="საწყობის ფილტრი"
                                            >
                                                <i class="bi bi-funnel-fill"></i>

                                                @if(count($stockIds))
                                                    <span class="request-filter-count">
                                                        {{ count($stockIds) }}
                                                    </span>
                                                @endif
                                            </button>
                                        </div>

                                        <div
                                                class="request-filter-menu d-none"
                                                id="stockFilterMenu"
                                        >
                                            <div class="request-filter-menu-head">
                                                <span>საწყობი</span>

                                                <button
                                                        type="button"
                                                        class="request-filter-close"
                                                >
                                                    <i class="bi bi-x-lg"></i>
                                                </button>
                                            </div>

                                            <div class="request-filter-search-wrap">
                                                <i class="bi bi-search"></i>

                                                <input
                                                        type="search"
                                                        class="request-filter-search"
                                                        data-group="stocks"
                                                        placeholder="საწყობის ძებნა..."
                                                        autocomplete="off"
                                                >

                                                <button
                                                        type="button"
                                                        class="request-filter-search-clear d-none"
                                                        data-group="stocks"
                                                        title="გასუფთავება"
                                                >
                                                    <i class="bi bi-x-lg"></i>
                                                </button>
                                            </div>

<label class="request-filter-option request-filter-select-all">
                                                <input
                                                        type="checkbox"
                                                        class="form-check-input filter-select-all"
                                                        data-group="stocks"
                                                >
                                                <span>ყველას მონიშვნა</span>
                                            </label>

                                            <div class="request-filter-options">
                                                @foreach($filterStocks as $stock)
                                                    <label class="request-filter-option">
                                                        <input
                                                                type="checkbox"
                                                                class="form-check-input filter-option-checkbox"
                                                                name="stocks[]"
                                                                value="{{ $stock->id }}"
                                                                data-group="stocks"
                                                                {{ in_array($stock->id, $stockIds) ? 'checked' : '' }}
                                                        >

                                                        <span>
                                                            {{ $stock->address ?? '-' }}
                                                        </span>
                                                    </label>
                                                @endforeach
                                            </div>

                                            <div class="request-filter-actions">
                                                <button
                                                        type="button"
                                                        class="btn btn-light btn-sm filter-reset-group"
                                                        data-group="stocks"
                                                >
                                                    გასუფთავება
                                                </button>

                                                <button
                                                        type="submit"
                                                        class="btn btn-primary btn-sm px-3"
                                                >
                                                    გაფილტვრა
                                                </button>
                                            </div>
                                        </div>
                                    </th>

                                    <th>
                                        <div class="request-th-with-filter">
                                            <span>აღწერა</span>

                                            <button
                                                    type="button"
                                                    class="request-filter-trigger {{ count($descriptions) ? 'active' : '' }}"
                                                    data-filter-target="descriptionFilterMenu"
                                                    title="აღწერის ფილტრი"
                                            >
                                                <i class="bi bi-funnel-fill"></i>

                                                @if(count($descriptions))
                                                    <span class="request-filter-count">
                                                        {{ count($descriptions) }}
                                                    </span>
                                                @endif
                                            </button>
                                        </div>

                                        <div
                                                class="request-filter-menu request-filter-menu-description d-none"
                                                id="descriptionFilterMenu"
                                        >
                                            <div class="request-filter-menu-head">
                                                <span>აღწერა</span>

                                                <button
                                                        type="button"
                                                        class="request-filter-close"
                                                >
                                                    <i class="bi bi-x-lg"></i>
                                                </button>
                                            </div>

                                            <div class="request-filter-search-wrap">
                                                <i class="bi bi-search"></i>

                                                <input
                                                        type="search"
                                                        class="request-filter-search"
                                                        data-group="descriptions"
                                                        placeholder="აღწერის ძებნა..."
                                                        autocomplete="off"
                                                >

                                                <button
                                                        type="button"
                                                        class="request-filter-search-clear d-none"
                                                        data-group="descriptions"
                                                        title="გასუფთავება"
                                                >
                                                    <i class="bi bi-x-lg"></i>
                                                </button>
                                            </div>

<label class="request-filter-option request-filter-select-all">
                                                <input
                                                        type="checkbox"
                                                        class="form-check-input filter-select-all"
                                                        data-group="descriptions"
                                                >
                                                <span>ყველას მონიშვნა</span>
                                            </label>

                                            <div class="request-filter-options">
                                                @foreach($filterDescriptions as $filterDescription)
                                                    <label class="request-filter-option">
                                                        <input
                                                                type="checkbox"
                                                                class="form-check-input filter-option-checkbox"
                                                                name="descriptions[]"
                                                                value="{{ $filterDescription }}"
                                                                data-group="descriptions"
                                                                {{ in_array($filterDescription, $descriptions) ? 'checked' : '' }}
                                                        >

                                                        <span>
                                                            {{ $filterDescription }}
                                                        </span>
                                                    </label>
                                                @endforeach
                                            </div>

                                            <div class="request-filter-actions">
                                                <button
                                                        type="button"
                                                        class="btn btn-light btn-sm filter-reset-group"
                                                        data-group="descriptions"
                                                >
                                                    გასუფთავება
                                                </button>

                                                <button
                                                        type="submit"
                                                        class="btn btn-primary btn-sm px-3"
                                                >
                                                    გაფილტვრა
                                                </button>
                                            </div>
                                        </div>
                                    </th>

                                    <th class="request-date-column">
                                        თარიღი
                                    </th>

                                    @if($isRequestAdmin)
                                    <th class="request-actions-column text-end">
                                        მოქმედება
                                    </th>
                                    @endif

                                </tr>
                                </thead>

                                <tbody>

                                @forelse($requestedProducts as $item)
                                    @if($item->from_web)
                                    <tr><td data-label="#">—</td><td data-label="წყარო">საიტის ძიება</td><td data-label="საწყობი">—</td><td data-label="აღწერა">{{ $item->description }}</td><td data-label="თარიღი">{{ $item->created_at->format('d.m.Y H:i') }}</td><td></td></tr>
                                    @continue
                                    @endif

                                    <tr>

                                        <td class="request-id-column" data-label="#">
                                            <span class="request-row-id">
                                                #{{ $item->id }}
                                            </span>
                                        </td>

                                        <td data-label="თანამშრომელი">
                                            <div class="request-user-cell">

                                                <div class="request-user-avatar">
                                                    {{ strtoupper(
                                                        mb_substr(
                                                            $item->user->full_name
                                                                ?? $item->user->name
                                                                ?? '?',
                                                            0,
                                                            1
                                                        )
                                                    ) }}
                                                </div>

                                                <div class="request-user-info">
                                                    <div class="request-user-name">
                                                        {{ $item->user->full_name ?? $item->user->name ?? '-' }}
                                                    </div>

                                                    @if($item->user && $item->user->email)
                                                        <div class="request-user-email">
                                                            {{ $item->user->email }}
                                                        </div>
                                                    @endif
                                                </div>

                                            </div>
                                        </td>

                                        <td data-label="საწყობი">
                                            <span class="request-stock-badge">
                                                <i class="bi bi-box-seam"></i>
                                                {{ $item->stock->address ?? '-' }}
                                            </span>
                                        </td>

                                        <td data-label="აღწერა">
                                            <div class="request-description-cell">
                                                {{ $item->description }}
                                            </div>
                                        </td>

                                        <td data-label="თარიღი">
                                            <div class="request-date-main">
                                                {{ $item->created_at->format('d.m.Y') }}
                                            </div>

                                            <div class="request-date-time">
                                                {{ $item->created_at->format('H:i') }}
                                            </div>
                                        </td>

                                        @if($isRequestAdmin)
                                        <td class="text-end" data-label="მოქმედება">

                                            <div class="request-action-buttons">

                                                <button
                                                        type="button"
                                                        class="request-action-btn edit edit-request-btn"
                                                        data-id="{{ $item->id }}"
                                                        data-description="{{ $item->description }}"
                                                        title="რედაქტირება"
                                                >
                                                    <i class="bi bi-pencil-square"></i>
                                                </button>

                                                <form
                                                        action="{{ route('admin.requested-products.destroy', $item->id) }}"
                                                        method="POST"
                                                        class="d-inline"
                                                        onsubmit="return confirm('ნამდვილად გსურთ ამ მოთხოვნის წაშლა?')"
                                                >
                                                    @csrf
                                                    @method('DELETE')

                                                    <button
                                                            type="submit"
                                                            class="request-action-btn delete"
                                                            title="წაშლა"
                                                    >
                                                        <i class="bi bi-trash"></i>
                                                    </button>
                                                </form>

                                            </div>

                                        </td>
                                        @endif

                                    </tr>

                                @empty

                                    <tr>
                                        <td colspan="{{ $isRequestAdmin ? 6 : 5 }}">

                                            <div class="request-empty-state">
                                                <div class="request-empty-icon">
                                                    <i class="bi bi-inbox"></i>
                                                </div>

                                                <div class="fw-bold mb-1">
                                                    მოთხოვნები არ მოიძებნა
                                                </div>

                                                <div class="text-muted small">
                                                    შეცვალეთ ფილტრები ან დაამატეთ ახალი მოთხოვნა
                                                </div>
                                            </div>

                                        </td>
                                    </tr>

                                @endforelse

                                </tbody>

                            </table>

                        </div>

                    </form>

                    @if($requestedProducts->hasPages())
                        <div class="request-list-footer">
                            {{ $requestedProducts->links() }}
                        </div>
                    @endif

                </div>

            </div>

        </div>
    </div>    </div>

    @if(currentUser()->hasRole('ადმინისტრატორი'))
        {{-- EDIT REQUEST MODAL --}}
        <div
                class="modal fade"
                id="editRequestedProductModal"
                tabindex="-1"
                aria-labelledby="editRequestedProductModalLabel"
                aria-hidden="true"
        >
            <div class="modal-dialog modal-dialog-centered request-edit-dialog">

                <div class="modal-content request-edit-modal">

                    <form
                            method="POST"
                            id="editRequestedProductForm"
                            action=""
                    >
                        @csrf
                        @method('PUT')

                        <div class="modal-header request-edit-header">

                            <div class="d-flex align-items-center gap-3">

                                <div class="request-edit-header-icon">
                                    <i class="bi bi-pencil-square"></i>
                                </div>

                                <div>
                                    <div class="small text-muted mb-1">
                                        მოთხოვნის რედაქტირება
                                    </div>

                                    <h5
                                            class="modal-title fw-bold mb-0"
                                            id="editRequestedProductModalLabel"
                                    >
                                        დასახელების შეცვლა
                                    </h5>
                                </div>

                            </div>

                            <button
                                    type="button"
                                    class="btn-close"
                                    data-bs-dismiss="modal"
                                    aria-label="Close"
                            ></button>

                        </div>

                        <div class="modal-body">

                            <label
                                    for="editRequestedProductDescription"
                                    class="form-label fw-semibold"
                            >
                                პროდუქციის მოთხოვნა
                            </label>

                            <div class="position-relative">

                                <input
                                        type="text"
                                        name="description"
                                        id="editRequestedProductDescription"
                                        class="form-control request-edit-input"
                                        maxlength="50"
                                        autocomplete="off"
                                        required
                                >

                                <div
                                        id="editProductSearchLoader"
                                        class="edit-product-search-loader d-none"
                                >
                                    <span class="spinner-border spinner-border-sm"></span>
                                </div>

                                <div
                                        id="editProductSuggestions"
                                        class="edit-product-suggestions d-none"
                                ></div>

                            </div>

                            <div class="d-flex justify-content-between mt-2">

                                <small class="text-muted">
                                    დაიწყეთ წერა და აირჩიეთ არსებული მოთხოვნებიდან — ასე ერთნაირი პროდუქტი ერთ სტატისტიკაში გაერთიანდება
                                </small>

                                <small
                                        class="fw-semibold text-muted"
                                        id="editDescriptionCounter"
                                >
                                    0/50
                                </small>

                            </div>

                        </div>

                        <div class="modal-footer border-0 pt-0">

                            <button
                                    type="button"
                                    class="btn btn-light"
                                    data-bs-dismiss="modal"
                            >
                                გაუქმება
                            </button>

                            <button
                                    type="submit"
                                    class="btn btn-primary px-4"
                            >
                                <i class="bi bi-check-lg me-1"></i>
                                შენახვა
                            </button>

                        </div>

                    </form>

                </div>

            </div>
        </div>
    @endif

@if(currentUser()->hasRole('ადმინისტრატორი'))
        {{-- ALL TOP EMPLOYEES MODAL --}}
        <div class="modal fade" id="allTopEmployeesModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
                <div class="modal-content request-details-modal">
                    <div class="modal-header request-details-header">
                        <div>
                            <h5 class="modal-title fw-bold"><i class="bi bi-trophy-fill me-2"></i> ყველა ტოპ თანამშრომელი</h5>
                            <small class="text-muted">{{ $allTime ? 'სრული პერიოდის' : 'არჩეული პერიოდის' }} მოთხოვნების მიხედვით</small>
                        </div>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="დახურვა"></button>
                    </div>
                    <div class="modal-body">
                        <div id="allTopEmployeesLoading" class="text-center py-4 d-none"><div class="spinner-border text-primary"></div></div>
                        <div id="allTopEmployeesError" class="alert alert-danger d-none">მონაცემები ვერ ჩაიტვირთა.</div>
                        <div id="allTopEmployeesEmpty" class="text-muted text-center py-4 d-none">თანამშრომლები არ მოიძებნა</div>
                        <div id="allTopEmployeesList" class="request-all-top-list"></div>
                    </div>
                </div>
            </div>
        </div>

        {{-- ALL TOP REQUESTS MODAL --}}
        <div class="modal fade" id="allTopProductsModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
                <div class="modal-content request-details-modal">
                    <div class="modal-header request-details-header">
                        <div>
                            <h5 class="modal-title fw-bold"><i class="bi bi-bar-chart-fill me-2"></i> ყველა ტოპ მოთხოვნადი</h5>
                            <small class="text-muted">პროდუქტები მოთხოვნების რაოდენობის მიხედვით</small>
                        </div>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="დახურვა"></button>
                    </div>
                    <div class="modal-body">
                        <input id="allTopSearch" class="form-control mb-3" type="search" placeholder="მოძებნეთ პროდუქტის დასახელება..." autocomplete="off">
                        <div id="allTopLoading" class="text-center py-4 d-none"><div class="spinner-border text-primary"></div></div>
                        <div id="allTopError" class="alert alert-danger d-none">მონაცემები ვერ ჩაიტვირთა.</div>
                        <div id="allTopEmpty" class="text-muted text-center py-4 d-none">მოთხოვნები არ მოიძებნა</div>
                        <div id="allTopList" class="request-all-top-list"></div>
                        <button type="button" id="allTopLoadMore" class="btn btn-outline-primary w-100 mt-3 d-none">მეტის ნახვა</button>
                    </div>
                </div>
            </div>
        </div>

        {{-- TOP REQUEST DETAILS MODAL --}}
        <div
                class="modal fade"
                id="topRequestDetailsModal"
                tabindex="-1"
                aria-labelledby="topRequestDetailsModalLabel"
                aria-hidden="true"
        >
            <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">

                <div class="modal-content request-details-modal">

                    <div class="modal-header request-details-header">

                        <div class="d-flex align-items-center gap-3">

                            <div class="request-details-header-icon">
                                <i class="bi bi-people-fill"></i>
                            </div>

                            <div>
                                <div class="small text-muted mb-1">
                                    მოთხოვნის დეტალები
                                </div>

                                <h5
                                        class="modal-title fw-bold mb-0"
                                        id="topRequestDetailsModalLabel"
                                >
                                    პროდუქტი
                                </h5>
                            </div>

                        </div>

                        <button
                                type="button"
                                class="btn-close"
                                data-bs-dismiss="modal"
                                aria-label="Close"
                        ></button>

                    </div>

                    <div class="modal-body p-0">

                        <div class="request-details-summary">

                            <div>
                                <div class="request-details-summary-label">
                                    სულ მოთხოვნა
                                </div>

                                <div
                                        class="request-details-summary-value"
                                        id="topRequestTotal"
                                >
                                    0
                                </div>
                            </div>

                            <div class="request-details-summary-icon">
                                <i class="bi bi-bar-chart-fill"></i>
                            </div>

                        </div>

                        <div
                                id="topRequestDetailsLoading"
                                class="request-details-loading"
                        >
                            <div class="spinner-border" role="status"></div>

                            <div class="mt-3 fw-semibold">
                                მონაცემები იტვირთება...
                            </div>
                        </div>

                        <div
                                id="topRequestDetailsError"
                                class="request-details-empty d-none"
                        >
                            <i class="bi bi-exclamation-circle"></i>

                            <div class="fw-semibold mt-2">
                                მონაცემების ჩატვირთვა ვერ მოხერხდა
                            </div>
                        </div>

                        <div
                                id="topRequestDetailsEmpty"
                                class="request-details-empty d-none"
                        >
                            <i class="bi bi-inbox"></i>

                            <div class="fw-semibold mt-2">
                                მოთხოვნები ვერ მოიძებნა
                            </div>
                        </div>

                        <div
                                id="topRequestDetailsList"
                                class="request-details-list d-none"
                        ></div>

                    </div>

                    <div class="modal-footer border-0 pt-0">
                        <button
                                type="button"
                                class="btn btn-light px-4"
                                data-bs-dismiss="modal"
                        >
                            დახურვა
                        </button>
                    </div>

                </div>

            </div>
        </div>
    @endif

<style>
        .card {

            border-radius: 14px;

        }
        .card-header {

            border-top-left-radius: 14px !important;

            border-top-right-radius: 14px !important;

        }
        .form-control {

            border-radius: 10px;

            padding: 10px 12px;

        }
        textarea.form-control {

            resize: vertical;

            min-height: 140px;

        }
        .btn {

            border-radius: 9px;

        }
        .table > :not(caption) > * > * {

            padding-top: 14px;

            padding-bottom: 14px;

        }
        .table tbody tr {

            transition: 0.15s;

        }
        .table tbody tr:hover {

            background-color: #f8fafc;

        }

        .product-search-input {

            min-height: 48px;

            padding-right: 48px;

        }

        .product-search-loader {

            position: absolute;

            right: 15px;

            top: 50%;

            transform: translateY(-50%);

            z-index: 5;

        }

        .product-suggestions {

            position: absolute;

            left: 0;

            right: 0;

            z-index: 1080;

            margin-top: 5px;

            background: #fff;

            border: 1px solid #e4e9ef;

            border-radius: 12px;

            padding: 6px;

            max-height: 380px;

            overflow-y: auto;

            box-shadow: 0 15px 40px rgba(15, 23, 42, .12);

        }

        .product-suggestion-item {

            width: 100%;

            display: flex;

            align-items: center;

            gap: 12px;

            padding: 11px;

            border: 0;

            border-radius: 9px;

            background: transparent;

            text-align: left;

            transition: .15s ease;

        }

        .product-suggestion-item:hover {

            background: #f5f8fc;

        }

        .product-suggestion-icon {

            width: 40px;

            height: 40px;

            flex: 0 0 40px;

            display: flex;

            align-items: center;

            justify-content: center;

            border-radius: 9px;

            color: #0d6efd;

            background: rgba(13, 110, 253, .08);

        }

        .product-suggestion-icon-new {

            color: #198754;

            background: rgba(25, 135, 84, .10);

        }

        .product-suggestion-title {

            color: #172033;

            font-size: 14px;

            font-weight: 600;

        }

        .product-suggestion-meta {

            margin-top: 2px;

            color: #8893a3;

            font-size: 12px;

        }

        .product-suggestion-new {

            margin-top: 5px;

            border-top: 1px solid #edf0f4;

        }

        .product-suggestion-new:hover {

            background: #f1faf5;

        }

        .selected-product {

            margin-top: 10px;

            padding: 10px;

            border: 1px solid #bde5cd;

            border-radius: 10px;

            background: #f3fbf6;

        }

        .selected-product-icon {

            width: 34px;

            height: 34px;

            flex: 0 0 34px;

            display: flex;

            align-items: center;

            justify-content: center;

            border-radius: 50%;

            background: #198754;

            color: #fff;

        }

        .top-request-item {

            padding: 13px 16px;

            border-bottom: 1px solid #eef1f5;

        }

        .top-request-item:last-child {

            border-bottom: 0;

        }

        .top-request-rank {

            width: 32px;

            height: 32px;

            flex: 0 0 32px;

            display: flex;

            align-items: center;

            justify-content: center;

            border-radius: 9px;

            background: #f1f5f9;

            color: #64748b;

            font-size: 13px;

            font-weight: 700;

        }

        .top-request-title {

            overflow: hidden;

            text-overflow: ellipsis;

            white-space: nowrap;

        }

        .top-request-open {
            border: 0;
            background: transparent;
            text-align: left;
            cursor: pointer;
            transition: background-color .15s ease, transform .15s ease;
        }

        .top-request-open:hover {
            background: #fff8f3;
        }

        .top-request-open:focus {
            outline: none;
            background: #fff8f3;
            box-shadow: inset 0 0 0 2px rgba(255, 103, 13, .14);
        }

        .top-request-chevron {
            color: #a2a8b0;
            font-size: 14px;
            transition: transform .15s ease, color .15s ease;
        }

        .top-request-open:hover .top-request-chevron {
            color: var(--request-orange, #ff670d);
            transform: translateX(2px);
        }

        .request-edit-dialog {
            overflow: visible !important;
        }

        .request-edit-modal {
            overflow: visible !important;
            border: 0;
            border-radius: 22px;
            box-shadow: 0 24px 70px rgba(24, 32, 45, .18);
        }

        #editRequestedProductModal .modal-body {
            overflow: visible !important;
        }

        #editRequestedProductModal .modal-content {
            overflow: visible !important;
        }

        .request-edit-header {
            padding: 18px 20px;
            border-bottom: 1px solid #eef1f4;
            background: #fff;
        }

        .request-edit-header-icon {
            width: 44px;
            height: 44px;
            flex: 0 0 44px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 13px;
            background: rgba(255, 103, 13, .10);
            color: var(--request-orange, #ff670d);
            font-size: 20px;
        }

        .request-edit-input {
            min-height: 52px;
            border-radius: 12px !important;
            border: 1px solid #dedede !important;
            box-shadow: none !important;
        }

        .request-edit-input:focus {
            border-color: var(--request-orange, #ff670d) !important;
            box-shadow: 0 0 0 4px rgba(255, 103, 13, .10) !important;
        }

        .edit-product-search-loader {
            position: absolute;
            right: 14px;
            top: 50%;
            z-index: 6;
            color: var(--request-orange, #ff670d);
            transform: translateY(-50%);
        }

        .edit-product-suggestions {
            position: absolute;
            left: 0;
            right: 0;
            top: calc(100% + 6px);
            z-index: 9999;
            max-height: min(320px, 45vh);
            overflow-y: auto;
            overscroll-behavior: contain;
            padding: 6px;
            border: 1px solid #e5e9ef;
            border-radius: 12px;
            background: #fff;
            box-shadow: 0 18px 48px rgba(24, 32, 45, .20);
        }

        .edit-product-suggestion-item {
            width: 100%;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 10px 11px;
            border: 0;
            border-radius: 9px;
            background: transparent;
            text-align: left;
            transition: .15s ease;
        }

        .edit-product-suggestion-item:hover {
            background: #fff7f1;
        }

        .edit-product-suggestion-icon {
            width: 34px;
            height: 34px;
            flex: 0 0 34px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 9px;
            background: rgba(255, 103, 13, .09);
            color: var(--request-orange, #ff670d);
        }

        .edit-product-suggestion-title {
            color: #2f343b;
            font-size: 13px;
            font-weight: 700;
        }

        .edit-product-suggestion-meta {
            margin-top: 2px;
            color: #8a919c;
            font-size: 11px;
        }

        .request-details-modal {
            overflow: hidden;
            border: 0;
            border-radius: 22px;
            box-shadow: 0 24px 70px rgba(24, 32, 45, .18);
        }

        .request-details-header {
            padding: 18px 20px;
            border-bottom: 1px solid #eef1f4;
            background: #fff;
        }

        .request-details-header-icon {
            width: 44px;
            height: 44px;
            flex: 0 0 44px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 13px;
            background: rgba(255, 103, 13, .10);
            color: var(--request-orange, #ff670d);
            font-size: 20px;
        }

        .request-details-summary {
            margin: 18px 20px 8px;
            padding: 14px 16px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            border: 1px solid #ffe0ca;
            border-radius: 15px;
            background: #fff8f3;
        }

        .request-details-summary-label {
            color: #7c8087;
            font-size: 12px;
        }

        .request-details-summary-value {
            margin-top: 2px;
            color: #27292d;
            font-size: 24px;
            font-weight: 800;
        }

        .request-details-summary-icon {
            width: 42px;
            height: 42px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 12px;
            background: #fff;
            color: var(--request-orange, #ff670d);
            box-shadow: 0 5px 15px rgba(255, 103, 13, .10);
        }

        .request-details-list {
            padding: 10px 20px 20px;
        }

        .request-detail-row {
            display: flex;
            align-items: flex-start;
            gap: 12px;
            padding: 14px 0;
            border-bottom: 1px solid #eef1f4;
        }

        .request-detail-row:last-child {
            border-bottom: 0;
        }

        .request-detail-avatar {
            width: 42px;
            height: 42px;
            flex: 0 0 42px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            background: rgba(255, 103, 13, .10);
            color: var(--request-orange, #ff670d);
            font-size: 15px;
            font-weight: 800;
        }

        .request-detail-content {
            min-width: 0;
            flex: 1;
        }

        .request-detail-name {
            color: #27292d;
            font-size: 14px;
            font-weight: 700;
        }

        .request-detail-meta {
            display: flex;
            flex-wrap: wrap;
            gap: 6px 14px;
            margin-top: 4px;
            color: #858a92;
            font-size: 12px;
        }

        .request-detail-meta span {
            display: inline-flex;
            align-items: center;
            gap: 5px;
        }

        .request-detail-date {
            flex: 0 0 auto;
            color: #686d75;
            font-size: 12px;
            font-weight: 600;
            text-align: right;
        }

        .request-details-loading,
        .request-details-empty {
            padding: 42px 20px;
            color: #92979f;
            text-align: center;
        }

        .request-details-loading .spinner-border {
            color: var(--request-orange, #ff670d);
        }

        .request-details-empty > i {
            font-size: 32px;
        }

        .request-list-card {
            overflow: visible;
            border: 1px solid #edf0f4;
            border-radius: 20px;
            background: #fff;
            box-shadow: 0 8px 30px rgba(25, 33, 46, .06);
        }

        .request-list-header {
            min-height: 88px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            padding: 20px 24px;
            border-bottom: 1px solid #eef1f4;
        }

        .request-list-title {
            color: #292d33;
            font-size: 18px;
            font-weight: 800;
        }

        .request-list-subtitle {
            margin-top: 4px;
            color: #87909e;
            font-size: 13px;
        }

        .request-count-badge {
            min-width: 34px;
            height: 34px;
            padding: 0 10px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border-radius: 999px;
            background: #eef2ff;
            color: #526ee8;
            font-size: 13px;
            font-weight: 800;
        }

        .request-clear-filters {
            border: 1px solid #e8eaf0;
            background: #fff;
            color: #68707c;
        }

        .request-table-wrap {
            overflow: visible;
        }

        .request-table {
            --bs-table-bg: transparent;
            --bs-table-hover-bg: #fcfcfd;
        }

        .request-table thead th {
            position: relative;
            padding: 15px 18px;
            border-bottom: 1px solid #dfe4ea;
            background: #f4f6f9;
            color: #2d3239;
            font-size: 13px;
            font-weight: 800;
            white-space: nowrap;
            vertical-align: middle;
        }

        .request-table tbody td {
            padding: 15px 18px;
            border-bottom: 1px solid #edf0f4;
            color: #3e444d;
            vertical-align: middle;
        }

        .request-table tbody tr:last-child td {
            border-bottom: 0;
        }

        .request-table tbody tr {
            height: auto !important;
            transition: background-color .15s ease;
        }

        .request-table tbody tr:hover {
            background: #fcfcfd;
        }

        .request-id-column {
            width: 70px;
        }

        .request-date-column {
            width: 130px;
        }

        .request-actions-column {
            width: 115px;
        }

        .request-row-id {
            color: #8b94a2;
            font-size: 13px;
            font-weight: 700;
        }

        .request-user-cell {
            display: flex;
            align-items: center;
            gap: 11px;
            min-width: 210px;
        }

        .request-user-avatar {
            width: 40px;
            height: 40px;
            flex: 0 0 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 12px;
            background: #f0f3ff;
            color: #5570e9;
            font-size: 15px;
            font-weight: 800;
        }

        .request-user-info {
            min-width: 0;
        }

        .request-user-name {
            color: #343941;
            font-size: 14px;
            font-weight: 700;
            line-height: 1.35;
        }

        .request-user-email {
            margin-top: 3px;
            color: #8c94a0;
            font-size: 12px;
        }

        .request-stock-badge {
            max-width: 280px;
            display: inline-flex;
            align-items: center;
            gap: 7px;
            padding: 7px 10px;
            border: 1px solid #e7eaf0;
            border-radius: 9px;
            background: #f8f9fb;
            color: #59616c;
            font-size: 12px;
            line-height: 1.35;
        }

        .request-description-cell {
            max-width: 310px;
            color: #424851;
            font-size: 14px;
            font-weight: 600;
            line-height: 1.45;
            white-space: normal;
            word-break: break-word;
        }

        .request-date-main {
            color: #505761;
            font-size: 12px;
            font-weight: 700;
        }

        .request-date-time {
            margin-top: 3px;
            color: #8490a0;
            font-size: 12px;
        }

        .request-action-buttons {
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }

        .request-action-btn {
            width: 36px;
            height: 36px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border-radius: 10px;
            background: #fff;
            transition: .15s ease;
        }

        .request-action-btn.edit {
            border: 1px solid #5b76ee;
            color: #5b76ee;
        }

        .request-action-btn.edit:hover {
            background: #5b76ee;
            color: #fff;
        }

        .request-action-btn.delete {
            border: 1px solid #ff626d;
            color: #ff626d;
        }

        .request-action-btn.delete:hover {
            background: #ff626d;
            color: #fff;
        }

        .request-th-with-filter {
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }

        .request-filter-trigger {
            position: relative;
            width: 29px;
            height: 29px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border: 1px solid #dde2e9;
            border-radius: 8px;
            background: #fff;
            color: #8a93a1;
            font-size: 12px;
            transition: .15s ease;
        }

        .request-filter-trigger:hover,
        .request-filter-trigger.active {
            border-color: #ffb47f;
            background: #fff7f1;
            color: #ff670d;
        }

        .request-filter-count {
            position: absolute;
            right: -6px;
            top: -7px;
            min-width: 16px;
            height: 16px;
            padding: 0 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 2px solid #f4f6f9;
            border-radius: 999px;
            background: #ff670d;
            color: #fff;
            font-size: 9px;
            font-weight: 800;
        }

        .request-filter-menu {
            position: absolute;
            top: calc(100% + 7px);
            left: 14px;
            z-index: 1200;
            width: 300px;
            overflow: hidden;
            border: 1px solid #e5e9ef;
            border-radius: 14px;
            background: #fff;
            box-shadow: 0 16px 44px rgba(25, 33, 46, .16);
        }

        .request-filter-menu-description {
            width: 340px;
        }

        .request-filter-menu-head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 12px 14px;
            border-bottom: 1px solid #eef1f4;
            font-size: 13px;
            font-weight: 800;
        }

        .request-filter-close {
            width: 28px;
            height: 28px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border: 0;
            border-radius: 8px;
            background: #f5f6f8;
            color: #7c8592;
        }

        .request-filter-search-wrap {
            position: relative;
            padding: 10px 12px;
            border-bottom: 1px solid #eef1f4;
            background: #fff;
        }

        .request-filter-search-wrap > i {
            position: absolute;
            left: 24px;
            top: 50%;
            color: #9aa2ad;
            font-size: 13px;
            transform: translateY(-50%);
            pointer-events: none;
        }

        .request-filter-search {
            width: 100%;
            height: 38px;
            padding: 7px 36px 7px 34px;
            border: 1px solid #e2e6ec;
            border-radius: 9px;
            outline: 0;
            background: #f9fafb;
            color: #3d444d;
            font-size: 12px;
            transition: .15s ease;
        }

        .request-filter-search:focus {
            border-color: #ffb47f;
            background: #fff;
            box-shadow: 0 0 0 3px rgba(255, 103, 13, .08);
        }

        .request-filter-search::placeholder {
            color: #a0a7b1;
        }

        .request-filter-search-clear {
            position: absolute;
            right: 20px;
            top: 50%;
            width: 25px;
            height: 25px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border: 0;
            border-radius: 7px;
            background: #eef1f4;
            color: #7c8590;
            font-size: 11px;
            transform: translateY(-50%);
        }

        .request-filter-no-results {
            padding: 22px 14px;
            color: #9aa2ad;
            font-size: 12px;
            text-align: center;
        }

        .request-filter-options {
            max-height: 270px;
            overflow-y: auto;
            padding: 5px 0;
        }

        .request-filter-option {
            width: 100%;
            display: flex;
            align-items: flex-start;
            gap: 9px;
            margin: 0;
            padding: 9px 14px;
            color: #505761;
            font-size: 12px;
            font-weight: 500;
            white-space: normal;
            cursor: pointer;
        }

        .request-filter-option:hover {
            background: #f8f9fb;
        }

        .request-filter-option input {
            flex: 0 0 auto;
            margin-top: 1px;
        }

        .request-filter-select-all {
            border-bottom: 1px solid #eef1f4;
            background: #fafbfc;
            font-weight: 700;
        }

        .request-filter-actions {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding: 10px 12px;
            border-top: 1px solid #eef1f4;
            background: #fafbfc;
        }

        .request-empty-state {
            padding: 60px 20px;
            text-align: center;
        }

        .request-empty-icon {
            width: 58px;
            height: 58px;
            margin: 0 auto 13px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 16px;
            background: #f4f6f9;
            color: #9aa2ae;
            font-size: 25px;
        }

        .request-list-footer {
            padding: 14px 20px;
            border-top: 1px solid #eef1f4;
            background: #fff;
            border-radius: 0 0 20px 20px;
        }

@media(max-width: 767px) {
            .container-fluid {

                padding-left: 12px;

                padding-right: 12px;

            }
            .table {

                min-width: 850px;

            }
        }

        /* MOBILE / NARROW SCREEN VERTICAL TABLE */
        @media (max-width: 991.98px) {

            .request-list-card {
                border-radius: 16px;
            }

            .request-table *,
            .request-table *::before,
            .request-table *::after {
                box-sizing: border-box;
            }

            .request-list-card,
            .request-list-card form,
            .request-table-wrap,
            .request-table,
            .request-table tbody,
            .request-table tbody tr,
            .request-table tbody td {
                min-width: 0 !important;
                max-width: 100% !important;
            }

            .request-list-header {
                align-items: flex-start;
                flex-direction: column;
                padding: 16px;
            }

            .request-list-header > .d-flex {
                width: 100%;
                justify-content: space-between;
                flex-wrap: wrap;
            }

            .request-table-wrap {
                width: 100% !important;
                max-width: 100% !important;
                overflow: visible !important;
            }

            .request-table {
                width: 100% !important;
                max-width: 100% !important;
                min-width: 0 !important;
                border-collapse: separate;
                border-spacing: 0 12px;
                padding: 0 12px 12px;
            }

            .request-table thead {
                display: none !important;
            }

            .request-table,
            .request-table tbody,
            .request-table tr {
                display: block !important;
                width: 100% !important;
            }

            .request-table > :not(caption) > * > *,
            .request-table tbody td {
                width: 100% !important;
            }

            .request-table tbody tr {
                width: 100% !important;
                min-width: 0 !important;
                height: auto !important;
                margin-bottom: 12px;
                overflow: hidden;
                border: 1px solid #e9edf2;
                border-radius: 16px;
                background: #fff;
                box-shadow: 0 6px 18px rgba(24, 32, 45, .05);
            }

            .request-table tbody tr:hover {
                background: #fff;
            }

            .request-table tbody td {
                position: relative;
                min-height: 48px;
                display: flex !important;
                align-items: flex-start;
                justify-content: space-between;
                gap: 16px;
                padding: 12px 14px !important;
                border-bottom: 1px solid #f0f2f5 !important;
                text-align: right !important;
            }

            .request-table tbody td:last-child {
                border-bottom: 0 !important;
            }

            .request-table tbody td::before {
                content: attr(data-label);
                flex: 0 0 105px;
                max-width: 105px;
                color: #8a93a1;
                font-size: 11px;
                font-weight: 800;
                line-height: 1.45;
                text-align: left;
                text-transform: uppercase;
            }

            .request-id-column {
                width: auto !important;
            }

            .request-row-id {
                margin-left: auto;
            }

            .request-user-cell {
                width: calc(100% - 121px);
                min-width: 0;
                justify-content: flex-end;
                text-align: right;
            }

            .request-user-info {
                text-align: right;
            }

            .request-user-avatar {
                order: 2;
            }

            .request-stock-badge {
                max-width: calc(100% - 121px);
                margin-left: auto;
                justify-content: flex-end;
                text-align: right;
                white-space: normal;
            }

            .request-description-cell {
                max-width: calc(100% - 121px);
                margin-left: auto;
                text-align: right;
            }

            .request-date-main,
            .request-date-time {
                text-align: right;
            }

            .request-table td[data-label="თარიღი"] {
                align-items: center;
            }

            .request-table td[data-label="თარიღი"]::after {
                content: "";
            }

            .request-table td[data-label="მოქმედება"] {
                align-items: center;
            }

            .request-action-buttons {
                margin-left: auto;
            }

            .request-action-btn {
                width: 40px;
                height: 40px;
            }

            .request-empty-state {
                padding: 40px 16px;
            }

            .request-table tbody tr:has(.request-empty-state) td {
                display: block;
                padding: 0 !important;
            }

            .request-table tbody tr:has(.request-empty-state) td::before {
                display: none;
            }

            .request-filter-menu {
                position: fixed;
                left: 14px !important;
                right: 14px !important;
                top: 90px !important;
                width: auto !important;
                max-height: calc(100vh - 120px);
                overflow: auto;
                z-index: 2000;
            }

            .request-filter-options {
                max-height: 48vh;
            }

            .request-list-footer {
                padding: 12px;
            }
        }

        @media (max-width: 575px) {
            #editRequestedProductModal .modal-dialog {
                margin: 12px;
            }

            .edit-product-suggestions {
                max-height: 38vh;
            }
        }

</style>    <script>

        document.addEventListener('DOMContentLoaded', function () {

            const input = document.getElementById('productSearch');

            const suggestions = document.getElementById('productSuggestions');

            const loader = document.getElementById('productSearchLoader');

            const selectedProduct = document.getElementById('selectedProduct');

            const selectedProductTitle = document.getElementById('selectedProductTitle');

            const removeSelectedProduct = document.getElementById('removeSelectedProduct');

            let timeout = null;

            let abortController = null;

            if (!input || !suggestions) {

                return;

            }

            input.addEventListener('input', function () {

                const search = this.value.trim();

                selectedProduct.classList.add('d-none');

                selectedProductTitle.textContent = '';

                clearTimeout(timeout);

                if (abortController) {

                    abortController.abort();

                }

                if (search.length < 2) {

                    hideSuggestions();

                    return;

                }

                timeout = setTimeout(function () {

                    searchRequests(search);

                }, 250);

            });

            async function searchRequests(search) {

                loader.classList.remove('d-none');

                abortController = new AbortController();

                try {

                    const url = requestedProductsUrl(@json(route('admin.requested-products.search')));
                    url.searchParams.set('q', search);

                    const response = await fetch(url, {

                        headers: {

                            'Accept': 'application/json',

                            'X-Requested-With': 'XMLHttpRequest'

                        },

                        signal: abortController.signal

                    });

                    if (!response.ok) {

                        throw new Error('Search failed');

                    }

                    const items = await response.json();

                    renderSuggestions(items, search);

                } catch (error) {

                    if (error.name !== 'AbortError') {

                        console.error(error);

                    }

                } finally {

                    loader.classList.add('d-none');

                }

            }

            function renderSuggestions(items, search) {

                suggestions.innerHTML = '';

                items.forEach(function (item) {

                    const button = document.createElement('button');

                    button.type = 'button';

                    button.className = 'product-suggestion-item';

                    button.innerHTML = `

                        <div class="product-suggestion-icon">

                            <i class="bi bi-clock-history"></i>

                        </div>

                        <div class="flex-grow-1">

                            <div class="product-suggestion-title">

                                ${escapeHtml(item.description)}

                            </div>

@if(currentUser()->hasRole('ადმინისტრატორი'))

                            <div class="product-suggestion-meta">

                                მოთხოვნილია ${item.total} ჯერ

                            </div>

                            @endif

                        </div>

                        <span class="badge bg-light text-primary border">

                            არჩევა

                        </span>

                    `;

                    button.addEventListener('click', function () {

                        selectRequest(item);

                    });

                    suggestions.appendChild(button);

                });

                const newButton = document.createElement('button');

                newButton.type = 'button';

                newButton.className = 'product-suggestion-item product-suggestion-new';

                newButton.innerHTML = `

                    <div class="product-suggestion-icon product-suggestion-icon-new">

                        <i class="bi bi-plus-lg"></i>

                    </div>

                    <div class="flex-grow-1">

                        <div class="product-suggestion-title">

                            ახალი მოთხოვნის დამატება

                        </div>

                        <div class="product-suggestion-meta">

                            "${escapeHtml(search)}"

                        </div>

                    </div>

                    <span class="badge bg-success bg-opacity-10 text-success border">

                        ახალი

                    </span>

                `;

                newButton.addEventListener('click', function () {

                    input.value = search;

                    selectedProduct.classList.add('d-none');

                    selectedProductTitle.textContent = '';

                    hideSuggestions();

                    input.focus();

                });

                suggestions.appendChild(newButton);

                suggestions.classList.remove('d-none');

            }

            function selectRequest(item) {

                input.value = item.description;

                selectedProductTitle.textContent = item.description;

                selectedProduct.classList.remove('d-none');

                hideSuggestions();

            }

            removeSelectedProduct.addEventListener('click', function () {

                input.value = '';

                selectedProductTitle.textContent = '';

                selectedProduct.classList.add('d-none');

                hideSuggestions();

                input.focus();

            });

            document.addEventListener('click', function (event) {

                if (

                    !suggestions.contains(event.target) &&

                    event.target !== input

                ) {

                    hideSuggestions();

                }

            });

            input.addEventListener('keydown', function (event) {

                if (event.key === 'Escape') {

                    hideSuggestions();

                }

            });

            function hideSuggestions() {

                suggestions.classList.add('d-none');

                suggestions.innerHTML = '';

            }

            function escapeHtml(value) {

                const element = document.createElement('div');

                element.textContent = value ?? '';

                return element.innerHTML;

            }
            /*
            |--------------------------------------------------------------------------
            | EDIT REQUEST MODAL
            |--------------------------------------------------------------------------
            */
            const editRequestButtons = document.querySelectorAll('.edit-request-btn');
            const editRequestModalElement = document.getElementById('editRequestedProductModal');
            const editRequestForm = document.getElementById('editRequestedProductForm');
            const editRequestDescription = document.getElementById('editRequestedProductDescription');
            const editDescriptionCounter = document.getElementById('editDescriptionCounter');
            const editProductSuggestions = document.getElementById('editProductSuggestions');
            const editProductSearchLoader = document.getElementById('editProductSearchLoader');

            let editSearchTimer = null;
            let editSearchController = null;

            function updateEditDescriptionCounter() {
                if (!editRequestDescription || !editDescriptionCounter) {
                    return;
                }

                const length = editRequestDescription.value.length;
                editDescriptionCounter.textContent = length + '/50';

                if (length >= 45) {
                    editDescriptionCounter.style.color = '#ff5b05';
                } else {
                    editDescriptionCounter.style.color = '';
                }
            }

            editRequestButtons.forEach(function (button) {

                button.addEventListener('click', function () {

                    const id = this.dataset.id;
                    const description = this.dataset.description || '';

                    if (
                        !id ||
                        !editRequestModalElement ||
                        !editRequestForm ||
                        !editRequestDescription
                    ) {
                        return;
                    }

                    const updateUrl =
                        "{{ route('admin.requested-products.update', ['id' => '__ID__']) }}"
                            .replace('__ID__', encodeURIComponent(id));

                    editRequestForm.action = updateUrl;
                    editRequestDescription.value = description;

                    if (editProductSuggestions) {
                        editProductSuggestions.classList.add('d-none');
                        editProductSuggestions.innerHTML = '';
                    }

                    updateEditDescriptionCounter();

                    if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
                        bootstrap.Modal
                            .getOrCreateInstance(editRequestModalElement)
                            .show();
                    }

                    setTimeout(function () {
                        editRequestDescription.focus();
                        editRequestDescription.select();
                    }, 250);
                });
            });

            if (editRequestDescription) {

                editRequestDescription.addEventListener('input', function () {

                    updateEditDescriptionCounter();

                    const search = this.value.trim();

                    clearTimeout(editSearchTimer);

                    if (editSearchController) {
                        editSearchController.abort();
                    }

                    if (!editProductSuggestions) {
                        return;
                    }

                    if (search.length < 2) {
                        editProductSuggestions.classList.add('d-none');
                        editProductSuggestions.innerHTML = '';
                        return;
                    }

                    editSearchTimer = setTimeout(function () {
                        searchEditRequestedProducts(search);
                    }, 250);
                });
            }

            async function searchEditRequestedProducts(search) {

                if (!editProductSuggestions) {
                    return;
                }

                if (editProductSearchLoader) {
                    editProductSearchLoader.classList.remove('d-none');
                }

                editSearchController = new AbortController();

                try {

                    const url = requestedProductsUrl(@json(route('admin.requested-products.search')));
                    url.searchParams.set('q', search);

                    const response = await fetch(url, {
                        headers: {
                            'Accept': 'application/json',
                            'X-Requested-With': 'XMLHttpRequest'
                        },
                        signal: editSearchController.signal
                    });

                    if (!response.ok) {
                        throw new Error('Edit prediction search failed');
                    }

                    const items = await response.json();

                    renderEditRequestedProductSuggestions(items);

                } catch (error) {

                    if (error.name !== 'AbortError') {
                        console.error(error);
                    }

                } finally {

                    if (editProductSearchLoader) {
                        editProductSearchLoader.classList.add('d-none');
                    }
                }
            }

            function renderEditRequestedProductSuggestions(items) {

                if (!editProductSuggestions) {
                    return;
                }

                editProductSuggestions.innerHTML = '';

                if (!items.length) {
                    editProductSuggestions.classList.add('d-none');
                    return;
                }

                items.forEach(function (item) {

                    const button = document.createElement('button');

                    button.type = 'button';
                    button.className = 'edit-product-suggestion-item';

                    button.innerHTML = `
                        <div class="edit-product-suggestion-icon">
                            <i class="bi bi-clock-history"></i>
                        </div>

                        <div class="flex-grow-1 min-w-0">
                            <div class="edit-product-suggestion-title">
                                ${escapeHtml(item.description)}
                            </div>

                            <div class="edit-product-suggestion-meta">
                                მოთხოვნილია ${item.total} ჯერ
                            </div>
                        </div>

                        <span class="badge bg-light text-primary border">
                            არჩევა
                        </span>
                    `;

                    button.addEventListener('click', function () {

                        editRequestDescription.value = item.description;

                        updateEditDescriptionCounter();

                        editProductSuggestions.classList.add('d-none');
                        editProductSuggestions.innerHTML = '';

                        editRequestDescription.focus();
                    });

                    editProductSuggestions.appendChild(button);
                });

                editProductSuggestions.classList.remove('d-none');
            }

            document.addEventListener('click', function (event) {

                if (
                    editProductSuggestions &&
                    editRequestDescription &&
                    !editProductSuggestions.contains(event.target) &&
                    event.target !== editRequestDescription
                ) {
                    editProductSuggestions.classList.add('d-none');
                }
            });

            /*
            |--------------------------------------------------------------------------
            | TOP REQUEST DETAILS MODAL
            |--------------------------------------------------------------------------
            */
            function requestedProductsUrl(route) {
                const url = new URL(route, location.origin);
                url.searchParams.set('date_from', @json($dateFrom ?? ''));
                url.searchParams.set('date_to', @json($dateTo ?? ''));
                url.searchParams.set('all_time', @json($allTime ? '1' : '0'));
                return url;
            }

            const filterForm = document.getElementById('requestedProductsFilterForm');
            const dateFromInput = document.getElementById('requestsDateFrom');
            const dateToInput = document.getElementById('requestsDateTo');
            const allTimeInput = document.getElementById('requestsAllTime');

            [dateFromInput, dateToInput].forEach(function (input) {
                input.addEventListener('change', function () {
                    allTimeInput.value = '0';
                });
            });

            document.querySelectorAll('.request-date-preset').forEach(function (button) {
                button.addEventListener('click', function () {
                    const allTime = button.dataset.allTime === '1';
                    allTimeInput.value = allTime ? '1' : '0';
                    dateFromInput.value = allTime ? '' : button.dataset.dateFrom;
                    dateToInput.value = allTime ? '' : button.dataset.dateTo;
                    filterForm.requestSubmit();
                });
            });

            const allTopModal = document.getElementById('allTopProductsModal');
            const allTopSearch = document.getElementById('allTopSearch');
            const allTopList = document.getElementById('allTopList');
            const allTopMore = document.getElementById('allTopLoadMore');
            let allTopPage=1, allTopNext=false, allTopAbort=null, allTopTimer=null;
            let returnToAllTop = false;
            let restoringAllTop = false;

            const allTopEmployeesModal = document.getElementById('allTopEmployeesModal');
            const allTopEmployeesList = document.getElementById('allTopEmployeesList');
            const allTopEmployeesLoading = document.getElementById('allTopEmployeesLoading');
            const allTopEmployeesError = document.getElementById('allTopEmployeesError');
            const allTopEmployeesEmpty = document.getElementById('allTopEmployeesEmpty');
            let allTopEmployeesAbort = null;

            async function fetchAllTopEmployees() {
                if (!allTopEmployeesModal) return;
                if (allTopEmployeesAbort) allTopEmployeesAbort.abort();
                allTopEmployeesAbort = new AbortController();
                allTopEmployeesList.replaceChildren();
                allTopEmployeesError.classList.add('d-none');
                allTopEmployeesEmpty.classList.add('d-none');
                allTopEmployeesLoading.classList.remove('d-none');

                try {
                    const response = await fetch(requestedProductsUrl(@json(route('admin.requested-products.all-top-employees'))), {
                        signal: allTopEmployeesAbort.signal,
                        headers: { Accept: 'application/json' }
                    });
                    if (!response.ok) throw Error('Request failed');
                    const rows = await response.json();

                    rows.forEach(function (item, index) {
                        const row = document.createElement('div');
                        row.className = 'request-all-top-item';

                        const rank = document.createElement('span');
                        rank.className = 'request-all-top-number';
                        rank.textContent = index + 1;

                        const label = document.createElement('span');
                        label.className = 'request-all-top-label';
                        label.textContent = item.employee;

                        const count = document.createElement('span');
                        count.className = 'request-all-top-count';
                        count.textContent = item.total + ' მოთხოვნა';

                        row.append(rank, label, count);
                        allTopEmployeesList.appendChild(row);
                    });

                    allTopEmployeesEmpty.classList.toggle('d-none', rows.length > 0);
                } catch (error) {
                    if (error.name !== 'AbortError') {
                        allTopEmployeesError.classList.remove('d-none');
                    }
                } finally {
                    allTopEmployeesLoading.classList.add('d-none');
                }
            }

            if (allTopEmployeesModal) {
                allTopEmployeesModal.addEventListener('show.bs.modal', fetchAllTopEmployees);
            }

            async function fetchAllTop(reset){
                if (!allTopModal) return;
                if(allTopAbort) allTopAbort.abort();
                allTopAbort=new AbortController();
                if(reset){allTopPage=1;allTopList.replaceChildren();}
                document.getElementById('allTopError').classList.add('d-none');
                document.getElementById('allTopEmpty').classList.add('d-none');
                document.getElementById('allTopLoading').classList.remove('d-none');
                allTopMore.classList.add('d-none');
                const url = requestedProductsUrl(@json(route('admin.requested-products.all-top')));
                url.searchParams.set('page', String(allTopPage));
                url.searchParams.set('q',allTopSearch.value.trim());
                try {
                    const r=await fetch(url.toString(),{signal:allTopAbort.signal,headers:{Accept:'application/json'}});
                    if(!r.ok) throw Error('Request failed');
                    const data=await r.json();
                    (data.data||[]).forEach(function(item,index){
                        const b=document.createElement('button');
                        b.type='button'; b.className='request-all-top-item' + (Number(item.trend_locations) >= 3 ? ' request-priority-item' : '');
                        b.dataset.description=item.description;b.dataset.total=item.total;
                        const rank=document.createElement('span');rank.className='request-all-top-number';rank.textContent=(allTopPage-1)*50+index+1;
                        const label=document.createElement('span');label.className='request-all-top-label';label.textContent=item.description;
                        if (Number(item.trend_locations) >= 3) {
                            const flag=document.createElement('span');flag.className='request-priority-label';
                            flag.textContent='⚡ '+(@json($allTime ? 'სრულ პერიოდში' : 'არჩეულ პერიოდში'))+' '+item.trend_locations+' ლოკაციიდან';
                            label.appendChild(flag);
                        }
                        const count=document.createElement('span');count.className='request-all-top-count';count.textContent=item.total+' ჯერ';
                        const chev=document.createElement('i');chev.className='bi bi-chevron-right text-muted';
                        b.append(rank,label,count,chev);allTopList.appendChild(b);
                    });
                    allTopNext=!!data.next_page_url;
                    allTopMore.classList.toggle('d-none',!allTopNext);
                    document.getElementById('allTopEmpty').classList.toggle('d-none',allTopList.children.length>0);
                }catch(e){if(e.name!=='AbortError')document.getElementById('allTopError').classList.remove('d-none');}
                finally{document.getElementById('allTopLoading').classList.add('d-none');}
            }
            if(allTopModal){
                allTopModal.addEventListener('show.bs.modal',()=>{
                    if (restoringAllTop) { restoringAllTop = false; return; }
                    allTopSearch.value = '';
                    fetchAllTop(true);
                });
                allTopSearch.addEventListener('input',()=>{clearTimeout(allTopTimer);allTopTimer=setTimeout(()=>fetchAllTop(true),250);});
                allTopMore.addEventListener('click',()=>{if(allTopNext){allTopPage++;fetchAllTop(false);}});
                allTopList.addEventListener('click',function(e){
                    const b=e.target.closest('.request-all-top-item');if(!b)return;
                    // First close the list; Bootstrap does not reliably stack modals.
                    const description = b.dataset.description;
                    const total = b.dataset.total;
                    returnToAllTop = true;
                    allTopModal.addEventListener('hidden.bs.modal', function openDetail() {
                        allTopModal.removeEventListener('hidden.bs.modal', openDetail);
                        openTopRequestDetails(description, total);
                    }, { once: true });
                    bootstrap.Modal.getOrCreateInstance(allTopModal).hide();
                });
            }
            const topRequestButtons = document.querySelectorAll('.top-request-open');
            const topRequestModalElement = document.getElementById('topRequestDetailsModal');
            // Return to the full ranking only if details were opened from it.
            if (topRequestModalElement) {
                topRequestModalElement.addEventListener('hidden.bs.modal', function () {
                    if (!returnToAllTop || !allTopModal) return;
                    returnToAllTop = false;
                    restoringAllTop = true;
                    bootstrap.Modal.getOrCreateInstance(allTopModal).show();
                });
            }
            const topRequestModalTitle = document.getElementById('topRequestDetailsModalLabel');
            const topRequestTotal = document.getElementById('topRequestTotal');
            const topRequestLoading = document.getElementById('topRequestDetailsLoading');
            const topRequestError = document.getElementById('topRequestDetailsError');
            const topRequestEmpty = document.getElementById('topRequestDetailsEmpty');
            const topRequestList = document.getElementById('topRequestDetailsList');

            let topRequestDetailsController = null;

            function openTopRequestDetails(description,total) {
                if (!description || !topRequestModalElement) return;
                topRequestModalTitle.textContent = description;
                topRequestTotal.textContent = total || '0';
                topRequestLoading.classList.remove('d-none');
                topRequestError.classList.add('d-none');
                topRequestEmpty.classList.add('d-none');
                topRequestList.classList.add('d-none');
                topRequestList.innerHTML = '';
                bootstrap.Modal.getOrCreateInstance(topRequestModalElement).show();
                loadTopRequestDetails(description);
            }
            topRequestButtons.forEach(function(button){
                button.addEventListener('click',function(){openTopRequestDetails(this.dataset.description,this.dataset.total);});
            });

            async function loadTopRequestDetails(description) {

                if (topRequestDetailsController) {
                    topRequestDetailsController.abort();
                }

                topRequestDetailsController = new AbortController();

                try {

                    const url = requestedProductsUrl(@json(route('admin.requested-products.details')));
                    url.searchParams.set('description', description);

                    const response = await fetch(url, {
                        headers: {
                            'Accept': 'application/json',
                            'X-Requested-With': 'XMLHttpRequest'
                        },
                        signal: topRequestDetailsController.signal
                    });

                    if (!response.ok) {
                        throw new Error('Details request failed');
                    }

                    const data = await response.json();

                    topRequestLoading.classList.add('d-none');

                    if (!data.items || data.items.length === 0) {
                        topRequestEmpty.classList.remove('d-none');
                        return;
                    }

                    topRequestTotal.textContent = data.total ?? data.items.length;

                    renderTopRequestDetails(data.items);

                } catch (error) {

                    if (error.name === 'AbortError') {
                        return;
                    }

                    console.error(error);

                    topRequestLoading.classList.add('d-none');
                    topRequestError.classList.remove('d-none');
                }
            }

            function renderTopRequestDetails(items) {

                topRequestList.innerHTML = '';

                items.forEach(function (item) {

                    const row = document.createElement('div');
                    row.className = 'request-detail-row';

                    const initial = getInitials(item.employee);

                    row.innerHTML = `
                        <div class="request-detail-avatar">
                            ${escapeHtml(initial)}
                        </div>

                        <div class="request-detail-content">

                            <div class="request-detail-name">
                                ${escapeHtml(item.employee || '-')}
                            </div>

                            <div class="request-detail-meta">

                                ${
                                    item.stock
                                        ? `
                                            <span>
                                                <i class="bi bi-box-seam"></i>
                                                ${escapeHtml(item.stock)}
                                            </span>
                                        `
                                        : ''
                                }

                                ${
                                    item.email
                                        ? `
                                            <span>
                                                <i class="bi bi-envelope"></i>
                                                ${escapeHtml(item.email)}
                                            </span>
                                        `
                                        : ''
                                }

                            </div>

                        </div>

                        <div class="request-detail-date">
                            <div>${escapeHtml(item.date || '')}</div>
                            <div class="text-muted fw-normal">
                                ${escapeHtml(item.time || '')}
                            </div>
                        </div>
                    `;

                    topRequestList.appendChild(row);
                });

                topRequestList.classList.remove('d-none');
            }

            function getInitials(name) {

                if (!name) {
                    return '?';
                }

                const parts = name.trim().split(/\s+/).filter(Boolean);

                if (parts.length === 1) {
                    return parts[0].charAt(0).toUpperCase();
                }

                return (
                    parts[0].charAt(0)
                    + parts[parts.length - 1].charAt(0)
                ).toUpperCase();
            }

            /*
            |--------------------------------------------------------------------------
            | TABLE FILTER DROPDOWNS
            |--------------------------------------------------------------------------
            */
            const filterTriggers = document.querySelectorAll('.request-filter-trigger');
            const filterMenus = document.querySelectorAll('.request-filter-menu');
            const filterCloseButtons = document.querySelectorAll('.request-filter-close');
            const selectAllCheckboxes = document.querySelectorAll('.filter-select-all');
            const optionCheckboxes = document.querySelectorAll('.filter-option-checkbox');
            const resetGroupButtons = document.querySelectorAll('.filter-reset-group');
            const filterSearchInputs = document.querySelectorAll('.request-filter-search');
            const filterSearchClearButtons = document.querySelectorAll('.request-filter-search-clear');

            function normalizeFilterText(value) {
                return (value || '')
                    .toString()
                    .toLocaleLowerCase('ka-GE')
                    .trim();
            }

            function filterDropdownOptions(group, searchValue) {

                const search = normalizeFilterText(searchValue);

                const options = Array.from(
                    document.querySelectorAll(
                        '.filter-option-checkbox[data-group="' + group + '"]'
                    )
                );

                let visibleCount = 0;

                options.forEach(function (checkbox) {

                    const label = checkbox.closest('.request-filter-option');

                    if (!label) {
                        return;
                    }

                    const labelText = normalizeFilterText(label.textContent);

                    const visible =
                        search === '' ||
                        labelText.includes(search);

                    label.classList.toggle('d-none', !visible);

                    if (visible) {
                        visibleCount++;
                    }
                });

                const firstOption = options[0];
                const optionsContainer = firstOption
                    ? firstOption.closest('.request-filter-options')
                    : null;

                if (!optionsContainer) {
                    return;
                }

                let emptyState =
                    optionsContainer.querySelector('.request-filter-no-results');

                if (visibleCount === 0) {

                    if (!emptyState) {
                        emptyState = document.createElement('div');
                        emptyState.className = 'request-filter-no-results';
                        emptyState.innerHTML =
                            '<i class="bi bi-search d-block mb-2"></i>შედეგი ვერ მოიძებნა';

                        optionsContainer.appendChild(emptyState);
                    }

                    emptyState.classList.remove('d-none');

                } else if (emptyState) {

                    emptyState.classList.add('d-none');
                }
            }

            filterSearchInputs.forEach(function (input) {

                input.addEventListener('input', function () {

                    const group = this.dataset.group;
                    const clearButton = document.querySelector(
                        '.request-filter-search-clear[data-group="' + group + '"]'
                    );

                    filterDropdownOptions(group, this.value);

                    if (clearButton) {
                        clearButton.classList.toggle(
                            'd-none',
                            this.value.length === 0
                        );
                    }
                });
            });

            filterSearchClearButtons.forEach(function (button) {

                button.addEventListener('click', function () {

                    const group = this.dataset.group;

                    const input = document.querySelector(
                        '.request-filter-search[data-group="' + group + '"]'
                    );

                    if (!input) {
                        return;
                    }

                    input.value = '';

                    filterDropdownOptions(group, '');

                    this.classList.add('d-none');

                    input.focus();
                });
            });

            function closeAllFilterMenus(exceptId = null) {
                filterMenus.forEach(function (menu) {
                    if (menu.id !== exceptId) {
                        menu.classList.add('d-none');
                    }
                });
            }

            filterTriggers.forEach(function (trigger) {
                trigger.addEventListener('click', function (event) {
                    event.stopPropagation();

                    const targetId = this.dataset.filterTarget;
                    const menu = document.getElementById(targetId);

                    if (!menu) {
                        return;
                    }

                    const willOpen = menu.classList.contains('d-none');

                    closeAllFilterMenus(targetId);

                    if (willOpen) {
                        menu.classList.remove('d-none');

                        const searchInput =
                            menu.querySelector('.request-filter-search');

                        if (searchInput) {
                            setTimeout(function () {
                                searchInput.focus();
                            }, 50);
                        }

                    } else {
                        menu.classList.add('d-none');
                    }
                });
            });

            filterMenus.forEach(function (menu) {
                menu.addEventListener('click', function (event) {
                    event.stopPropagation();
                });
            });

            filterCloseButtons.forEach(function (button) {
                button.addEventListener('click', function () {
                    const menu = this.closest('.request-filter-menu');

                    if (menu) {
                        menu.classList.add('d-none');
                    }
                });
            });

            document.addEventListener('click', function () {
                closeAllFilterMenus();
            });

            function getGroupOptions(group) {
                return Array.from(
                    document.querySelectorAll(
                        '.filter-option-checkbox[data-group="' + group + '"]'
                    )
                );
            }

            function syncSelectAll(group) {
                const allCheckbox = document.querySelector(
                    '.filter-select-all[data-group="' + group + '"]'
                );

                if (!allCheckbox) {
                    return;
                }

                const options = getGroupOptions(group);
                const checkedCount = options.filter(function (item) {
                    return item.checked;
                }).length;

                allCheckbox.checked =
                    options.length > 0 && checkedCount === options.length;

                allCheckbox.indeterminate =
                    checkedCount > 0 && checkedCount < options.length;
            }

            selectAllCheckboxes.forEach(function (checkbox) {
                checkbox.addEventListener('change', function () {
                    const group = this.dataset.group;

                    getGroupOptions(group).forEach(function (option) {
                        option.checked = checkbox.checked;
                    });

                    syncSelectAll(group);
                });

                syncSelectAll(this.dataset.group);
            });

            optionCheckboxes.forEach(function (checkbox) {
                checkbox.addEventListener('change', function () {
                    syncSelectAll(this.dataset.group);
                });
            });

            resetGroupButtons.forEach(function (button) {
                button.addEventListener('click', function () {
                    const group = this.dataset.group;

                    getGroupOptions(group).forEach(function (option) {
                        option.checked = false;
                    });

                    syncSelectAll(group);
                });
            });

        });

    </script>


<script>
(function () {
    document.querySelectorAll('[data-request-toggle]').forEach(function (button) {
        var target = document.getElementById(button.getAttribute('data-request-toggle'));
        if (!target) return;
        button.addEventListener('click', function () {
            var expanded = button.getAttribute('aria-expanded') === 'true';
            button.setAttribute('aria-expanded', expanded ? 'false' : 'true');
            button.setAttribute('aria-label', expanded ? 'სიის გაშლა' : 'სიის ჩაკეცვა');
            button.setAttribute('title', expanded ? 'გაშლა' : 'ჩაკეცვა');
            target.classList.toggle('request-section-collapsed', expanded);
        });
    });
})();
</script>

@endsection
