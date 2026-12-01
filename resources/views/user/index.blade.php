@extends('website.layouts.app')

@section('content')


<style>
.product-image img {
    height: 182px;
    object-fit: contain;
    transition: .35s;
    width: 100%;
}
/* =========================
   ORDER TABS
========================= */

.order-tabs {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
}

.order-tabs .tab {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;

    padding: 10px 15px;

    text-decoration: none;
    white-space: nowrap;

    border-radius: 10px;

    font-size: 14px;
    font-weight: 500;

    color: #667085;
    background: #f7f7f8;

    transition: all .2s ease;
}

.order-tabs .tab span {
    display: inline-flex;
    align-items: center;
    justify-content: center;

    min-width: 22px;
    height: 22px;
    padding: 0 6px;

    border-radius: 20px;

    font-size: 11px;
    font-weight: 600;

    background: #e9eaec;
    color: #667085;
}

.order-tabs .tab.active {
    background: #FF7300;
    color: #fff;
}

.order-tabs .tab.active span {
    background: rgba(255,255,255,.2);
    color: #fff;
}


/* =========================
   MOBILE
========================= */

@media (max-width: 767.98px) {

    .order-tabs {
        width: 100%;

        overflow-x: auto;
        overflow-y: hidden;

        flex-wrap: nowrap;

        gap: 7px;

        padding: 4px 2px 10px;

        -webkit-overflow-scrolling: touch;

        scrollbar-width: none;
    }

    .order-tabs::-webkit-scrollbar {
        display: none;
    }

    .order-tabs .tab {
        flex: 0 0 auto;

        padding: 9px 13px;

        font-size: 13px;

        border-radius: 9px;
    }

    .order-tabs .tab span {
        min-width: 20px;
        height: 20px;

        padding: 0 5px;

        font-size: 10px;
    }

}
</style>
<section class="aq-category-hero">

<div class="container">

    <nav class="aq-breadcrumb">

        <a href="/">მთავარი</a>

        <span>/</span>

        <a href="#">ჩემი ანგარიში</a>

        <span>/</span>

        <strong>პროფილი</strong>



    </nav>


    <h1 class="aq-category-title">

პროფილი

</h1>



</div>

</section>


    <style>

        td {
            padding: 10px 10px 10px 0px !important;
        }

        div.zoom img {
            height: 220px;
            object-fit: contain;
        }
    </style>



        <section style="padding-bottom:50px;">
            <div class="container">

                <div class="row">

                    <div class="col-12">
                        <div class="d-flex justify-content-between align-items-center d-md-none py-4">

                            <h3 class="fs-5 mb-0">ჩემი შეკვეთები</h3>

                            <button
                                class="btn btn-outline-gray-400 text-muted d-md-none btn-icon btn-sm ms-3"
                                type="button"
                                data-bs-toggle="offcanvas"
                                data-bs-target="#offcanvasAccount"
                                aria-controls="offcanvasAccount">
                                <i class="bi bi-text-indent-left fs-3"></i>
                            </button>
                        </div>
                    </div>

                    <div class="col-lg-3 col-md-4 col-12  d-none d-md-block">
                        <div class="pe-lg-10">

                            @include('user.general.sidebar')
                        </div>
                    </div>

                    <div class="col-lg-9 col-md-8 col-12">




    <!-- ========================= -->
    <!-- FILTER TABS -->
    <!-- ========================= -->

                        <div class="order-tabs">

                            <a href="{{ request()->fullUrlWithQuery(['status' => 'all']) }}"
                               class="tab {{ request('status', 'all') == 'all' ? 'active' : '' }}">

                                ყველა
                                <span>{{ $counts['all'] }}</span>

                            </a>

                            <a href="{{ request()->fullUrlWithQuery(['status' => 2]) }}"
                               class="tab {{ request('status') == 2 ? 'active' : '' }}">

                                მზადდება
                                <span>{{ $counts['pending'] }}</span>

                            </a>

                            <a href="{{ request()->fullUrlWithQuery(['status' => 3]) }}"
                               class="tab {{ request('status') == 3 ? 'active' : '' }}">

                                გამზადებული
                                <span>{{ $counts['prepared'] }}</span>

                            </a>

                            <a href="{{ request()->fullUrlWithQuery(['status' => 4]) }}"
                               class="tab {{ request('status') == 4 ? 'active' : '' }}">

                                დასრულებული
                                <span>{{ $counts['completed'] }}</span>

                            </a>

                            <a href="{{ request()->fullUrlWithQuery(['status' => 1]) }}"
                               class="tab {{ request('status') == 1 ? 'active' : '' }}">

                                გაუქმებული
                                <span>{{ $counts['cancelled'] }}</span>

                            </a>

                        </div>




                        <form method="GET" action="{{ url()->current() }}">

                            <div class="row mt-2 g-3 align-items-center">

                                <div class="col-lg-8">

                                    <div class="search-box">

                                        <i class="bi bi-search"></i>

                                        <input
                                                type="text"
                                                name="search"
                                                value="{{ request('search') }}"
                                                class="form-control"
                                                placeholder="შეკვეთის ნომრის ან პროდუქტის ძებნა...">

                                    </div>

                                </div>

                                <div class="col-lg-2">

                                    <select
                                            name="period"
                                            class="form-select modern-select"
                                            onchange="this.form.submit()">

                                        <option value="">ყველა პერიოდი</option>

                                        <option value="30"
                                                {{ request('period') == '30' ? 'selected' : '' }}>
                                            ბოლო 30 დღე
                                        </option>

                                        <option value="180"
                                                {{ request('period') == '180' ? 'selected' : '' }}>
                                            ბოლო 6 თვე
                                        </option>

                                        <option value="365"
                                                {{ request('period') == '365' ? 'selected' : '' }}>
                                            ბოლო 1 წელი
                                        </option>

                                    </select>

                                </div>

                                <div class="col-lg-2">

                                    <select
                                            name="sort"
                                            class="form-select modern-select"
                                            onchange="this.form.submit()">

                                        <option value="newest"
                                                {{ request('sort', 'newest') == 'newest' ? 'selected' : '' }}>
                                            ყველაზე ახალი
                                        </option>

                                        <option value="oldest"
                                                {{ request('sort') == 'oldest' ? 'selected' : '' }}>
                                            ყველაზე ძველი
                                        </option>

                                        <option value="price_asc"
                                                {{ request('sort') == 'price_asc' ? 'selected' : '' }}>
                                            ფასი ↑
                                        </option>

                                        <option value="price_desc"
                                                {{ request('sort') == 'price_desc' ? 'selected' : '' }}>
                                            ფასი ↓
                                        </option>

                                    </select>

                                </div>

                            </div>

                        </form>



    <div class="orders-wrapper mt-5">


    @foreach($orders as $order)

        <div class="order-card" style="cursor:pointer;" onclick="window.location.href='{{ route('user.orders.show',$order->id) }}'">

            <div class="row align-items-center">

                <div class="col-lg-9">

                    <div class="d-flex">

                        <div class="product-image">
                            @if ($detail = $order->order_details()->first())
                            <img src="{{ asset($order->order_details()->first()->product->get_image) }}" alt="">
                            @endif
                            <span class="more-count">
                                +{{ $order->order_details()->count() }}
                            </span>

                        </div>

                        <div class="flex-grow-1 ms-4">

                            <div class="order-id">

                                შეკვეთა

                                <span>#{{ $order->order_number }}</span>

                            </div>

                            <h4 class="product-title">
                                @if ($detail = $order->order_details()->first())
                                {{ $detail->product->title }}
                                @endif
                            </h4>

                            <div class="order-meta">

                                <span>

                                    <i class="bi bi-calendar3"></i>

                                    {{ $order->formatted_order_date }}

                                </span>

                                <span>

                                    <i class="bi bi-box-seam"></i>

                                    {{ $order->formatted_order_type }}

                                </span>

                                <span>

                                    <i class="bi bi-credit-card"></i>

                                    @if($order->payment_status == 2 || ($order->payment_status == 1 && $order->order_type == 3))

                                    {{  $order->formatted_payment_status }}

                                    @else

                                    {{  $order->formatted_payment_status }}

                                    @endif

                                </span>


                                {{--
                                <span>
                                    <a href="{{ route('user.orders.show',$order->id) }}" style="color: #FF7300; text-decoration: none;">
                                    <i class="bi bi-eye"></i>

                                    სრულად ნახვა
                                    </a>


                                    </span>
                                    --}}
                            </div>

                        </div>

                    </div>

                </div>


                <div class="col-lg-3">

                    <div class="price-status">

                        <div class="price">

                            {{ $order->total_price }} ₾

                        </div>

                        <span class="status processing">

                                {!!  $order->order_status !!}

                        </span>

                    </div>

                </div>

            </div>

        </div>

        @endforeach






</div>



                    </div>
                </div>
            </div>
        </section>


@endsection
@push('js')
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>

<script>
function deleteOrder(id) {
            Swal.fire({
                title: 'ნამდვილად გსურთ შეკვეთის წაშლა?',
                text: "",
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33',
                confirmButtonText: 'დიახ!',
                cancelButtonText: 'არა!',
                preConfirm: function () {
                    return new Promise(function (resolve) {
                        $('.swal2-confirm').html('<i class="fa fa-spinner fa-spin mr-1"></i>');
                        $.ajax({
                            url: "{{ route('user.orders.delete.order') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: {
                                '_token': '{{ csrf_token() }}',
                                'id': id
                            },
                        })
                            .done(function (response) {
                                if (response.status === 1) {
                                    Swal.fire({
                                        title: 'წარმატებული!',
                                        text: "შეკვეთა წარმატებით წაიშალა",
                                        icon: 'success',
                                        showCancelButton: false
                                    }).then((result) => {
                                        if (result.value) {
                                            location.reload()
                                        }
                                    })
                                }else if(response.status == 2){
                                    Swal.fire('წაშლა შეუძლებელია!', 'შეკვეთაზე თანხა უკვე გადახდილია!', 'error');
                                }
                                else {
                                    Swal.fire('შეცდომა!', 'სცადეთ მოგვიანებით', 'error');
                                }
                            })
                            .fail(function () {
                                Swal.fire('შეცდომა!', 'სცადეთ მოგვიანებით', 'error');
                            });
                    });
                },
                allowOutsideClick: true
            });
        }
</script>
@endpush
