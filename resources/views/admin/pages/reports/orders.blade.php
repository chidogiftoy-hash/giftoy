@extends('admin.layouts.app')

@section('content')

    <div class="page-content">
        <div class="container-fluid">

            <!-- start page title -->
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18">რეპორტები</h4>
                        <span class="text-muted" style="font-size:12px">ჯამები მთელ პერიოდზეა · ახლდება 10 წუთში ერთხელ</span>

                    </div>
                </div>
            </div>
            <!-- end page title -->
            <div class="row">
                <div class="col-lg-6 col-md-12">
                    <a href="#">
                        <div class="card">
                            <div class="card-body">
                                <div class="item-box text-center">
                                    {{--                                    <div class="stamp text-center stamp-lg bg-azure"></div>--}}
                                    <div class="item-box-wrap">
                                        <h5 class="mb-2">ჯამური შეკვეთები</h5>
                                        <p class="text-muted mb-0"><strong>{{ number_format((float) $orders, 0, '.', ' ') }}</strong></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </a>
                </div>

                <div class="col-lg-6 col-md-12">
                    <a href="#">
                        <div class="card">
                            <div class="card-body">
                                <div class="item-box text-center">
                                    {{--                                    <div class="stamp text-center stamp-lg bg-purple"><i class="fa fa-money"></i></div>--}}
                                    <div class="item-box-wrap">
                                        <h5 class="mb-2">გადახდილი შეკვეთები</h5>
                                        <p class="text-muted mb-0"><strong>{{ number_format((float) $activeProperties, 0, '.', ' ') }}</strong></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </a>
                </div>

                <div class="col-lg-6 col-md-12">
                    <a href="#">
                        <div class="card">
                            <div class="card-body">
                                <div class="item-box text-center">
                                    {{--                                    <div class="stamp text-center stamp-lg bg-primary"><i class="fa fa-money"></i></div>--}}
                                    <div class="item-box-wrap">
                                        <h5 class="mb-2">გადაუხდელი შეკვეთები</h5>
                                        <p class="text-muted mb-0"><strong>{{ number_format((float) $expiredProperties, 0, '.', ' ') }}</strong></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </a>
                </div>

                <div class="col-lg-6 col-md-12">
                    <a href="#">
                        <div class="card">
                            <div class="card-body">
                                <div class="item-box text-center">
                                    {{--                                    <div class="stamp text-center stamp-lg bg-primary"><i class="fa fa-money"></i></div>--}}
                                    <div class="item-box-wrap">
                                        <h5 class="mb-2">მომხმარებლები</h5>
                                        <p class="text-muted mb-0"><strong>{{ number_format((float) $users, 0, '.', ' ') }}</strong></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </a>
                </div>

                <div class="col-lg-6 col-md-12">
                    <a href="#">
                        <div class="card">
                            <div class="card-body">
                                <div class="item-box text-center">
                                    {{--                                    <div class="stamp text-center stamp-lg bg-purple"><i class="fa fa-money"></i></div>--}}
                                    <div class="item-box-wrap">
                                        <h5 class="mb-2">გადახდილი შეკვეთები ჯამური თანხა</h5>
                                        <p class="text-muted mb-0"><strong>{{ number_format((float) $paidOrdersTotalPrice, 2, '.', ' ') }} ₾</strong></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </a>
                </div>

            </div>
        </div> <!-- container-fluid -->
    </div>

@endsection
