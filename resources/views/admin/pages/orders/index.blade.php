@extends('admin.layouts.app')
@php
    // „შეკვეთის მიღება" (/admin/orders/3/1), 2026-12-12: ტელეფონის ბარათის დიზაინი გვერდის საკუთარ კოდშია.
    // ადრე მას ჩატვირთვის შემდეგ ხატავდა gm-fix.js (ჯერ ძველი სახე ჩანდა, მერე ახალი). გარეგნობა და მოქმედებები იგივეა.
    $gmRecv = (string) request()->route('order_type') === '3' && (string) request()->route('type') === '1';
    // სათაური „შეკვეთების მიღება" და რაოდენობა იმავე როლებს აქვთ, ვისაც მენიუში „შეკვეთის მიღება" უჩანს.
    $gmRecvT = $gmRecv && (currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('მენეჯერი') || currentUser()->hasRole('საწყობის თანამშრომელი') || currentUser()->hasRole('თანამშრომელი'));
@endphp
@push('css')
    <link href="{{ asset('admin/libs/datatables.net-bs4/css/dataTables.bootstrap4.min.css') }}" rel="stylesheet"
          type="text/css"/>
    <link href="{{ asset('admin/libs/datatables.net-buttons-bs4/css/buttons.bootstrap4.min.css') }}"
          rel="stylesheet" type="text/css"/>

    <!-- Responsive datatable examples -->
    <link href="{{ asset('admin/libs/datatables.net-responsive-bs4/css/responsive.bootstrap4.min.css') }}"
          rel="stylesheet" type="text/css"/>
    <link href="{{ asset('/admin/libs/select2/css/select2.min.css') }}" rel="stylesheet" type="text/css" />
<style>
    table.dataTable td {
    white-space: normal !important;
    word-break: break-word;
}
/* ===== შეკვეთების ცხრილი: სუფთა, ადვილად წასაკითხი განლაგება ===== */
#blogs{border:0!important;border-collapse:separate!important;border-spacing:0;font-size:14px;color:#1f1b2d}
#blogs thead th{border:0!important;border-bottom:1px solid #e6e1ec!important;background:#f7f5fa;color:#6f6880;font-size:12px;font-weight:700;letter-spacing:.02em;padding:11px 14px!important;white-space:nowrap}
#blogs thead th:first-child{border-radius:10px 0 0 0}#blogs thead th:last-child{border-radius:0 10px 0 0}
#blogs tbody td{border:0!important;border-bottom:1px solid #eeeaf2!important;padding:14px!important;vertical-align:top;line-height:1.45}
#blogs tbody tr:hover td{background:#faf8fd}
#blogs tbody tr.o-done td{background:#f1faef}
#blogs tbody tr.o-done td:first-child{box-shadow:inset 3px 0 0 #3aa655}
#blogs td:nth-child(1){white-space:nowrap!important;color:#8b86a0;font-size:13px}
#blogs th:nth-child(1),#blogs td:nth-child(1){width:70px!important}
#blogs th:nth-child(2),#blogs td:nth-child(2){width:150px!important}
#blogs th:nth-child(3),#blogs td:nth-child(3){width:15%!important}
#blogs th:nth-child(4),#blogs td:nth-child(4){width:24%!important}
#blogs th:nth-child(5),#blogs td:nth-child(5){width:120px!important}
#blogs th:nth-child(6),#blogs td:nth-child(6){width:170px!important}
#blogs th:nth-child(7),#blogs td:nth-child(7){width:auto!important;min-width:300px}
#blogs .o-num{display:block;font-size:16px;font-weight:800;letter-spacing:.01em}
#blogs .o-dt{display:block;color:#7a7386;font-size:13px;white-space:nowrap}
#blogs .o-name{font-size:15px;font-weight:700}
#blogs .o-tel{display:inline-block;color:#4b3fb0;font-weight:600;text-decoration:none;margin-top:1px}
#blogs .o-addr{color:#5f5870;font-size:13px;margin-top:3px}
#blogs .o-type{display:inline-block;margin-top:7px;padding:2px 10px;border-radius:999px;background:#efeaf9;color:#4b3fb0;font-size:12px;font-weight:700}
#blogs .o-pm{display:block;color:#7a7386;font-size:13px;margin-top:5px}
#blogs .o-prep{display:inline-block;padding:2px 10px;border-radius:999px;background:#e7f6ea;color:#1f7a37;font-size:12px;font-weight:700}
#blogs .o-st{margin-top:5px}
#blogs .o-trk{display:inline-block;margin-top:5px;color:#4b3fb0;font-weight:600;cursor:pointer}
#blogs .o-none{color:#c3bed0}
#blogs td:nth-child(5) span,#blogs td:nth-child(6)>span:first-child{display:inline-block;padding:4px 11px!important;border-radius:999px;font-size:12.5px!important;font-weight:700;line-height:1.3;white-space:nowrap}
html:root body #blogs#blogs#blogs tbody td span.badge.bg-warning{background:#fff1d2!important;color:#8a5a00!important}
html:root body #blogs#blogs#blogs tbody td span.badge.bg-info{background:#e1f0fb!important;color:#0b5a8a!important}
html:root body #blogs#blogs#blogs tbody td span.badge.bg-success{background:#e3f5e7!important;color:#1f7a37!important}
html:root body #blogs#blogs#blogs tbody td span.badge.bg-danger{background:#fde8e6!important;color:#b3261e!important}
#blogs td .badge.bg-primary,#blogs td .badge.bg-secondary{background:#efeaf9!important;color:#4b3fb0!important}
#blogs .o-acts{display:flex;flex-wrap:wrap;gap:6px}
#blogs .o-acts>a.btn{display:inline-flex;align-items:center;gap:6px;width:auto!important;height:32px!important;min-width:0;padding:0 11px!important;margin:0!important;border-radius:8px!important;font-size:12.5px;font-weight:600;line-height:1;white-space:nowrap;box-shadow:none!important}
#blogs .o-acts>a.btn i{font-size:14px}
#blogs .o-acts>a.btn-primary{background:#fff!important;border:1px solid #d9d3e4!important;color:#2a2440!important}
#blogs .o-acts>a.btn-primary:hover{border-color:#6d4fd1!important;color:#4b3fb0!important}
#blogs .o-acts>a.btn-danger{background:#fff!important;border:1px solid #f0c9c9!important;color:#b3261e!important}
#blogs .o-acts>a.btn-danger:hover{background:#fdf1f0!important}
#blogs .o-acts>a.btn-success{background:#1f8a3d!important;border:1px solid #1f8a3d!important;color:#fff!important}
.dataTables_wrapper .dataTables_length,.dataTables_wrapper .dataTables_filter{margin-bottom:10px}
.card-body>.row.mb-3{row-gap:12px}
.card-body>.row.mb-3 strong{display:block;font-size:12.5px;color:#6f6880;margin-bottom:4px}

/* ===== ტელეფონი: თითო შეკვეთა ერთი ბარათია, ყველაფერი ერთბაშად ჩანს ===== */
@media(max-width:767px){
#blogs.o-cards,#blogs.o-cards tbody{display:block;width:100%!important}
#blogs.o-cards thead{display:none}
#blogs.o-cards tbody tr{display:grid;grid-template-columns:1fr auto;grid-template-areas:"num status" "user user" "stock stock" "pay id" "act act";gap:10px 12px;align-items:start;background:#fff;border:1px solid #e6e1ec;border-radius:14px;padding:14px;margin:0 0 12px;box-shadow:0 1px 2px rgba(30,20,60,.05)}
#blogs.o-cards tbody tr.o-done{background:#f1faef;border-color:#bfe3c6}
#blogs.o-cards tbody td{display:block;width:auto!important;min-width:0!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important}
#blogs.o-cards td:nth-child(1){grid-area:id;align-self:center;text-align:right;font-size:12px}
#blogs.o-cards td:nth-child(1)::before{content:"# "}
#blogs.o-cards td:nth-child(2){grid-area:num}
#blogs.o-cards td:nth-child(3){grid-area:stock;font-size:13.5px;color:#3d364f;background:#f7f5fa!important;border-radius:10px;padding:9px 11px!important}
#blogs.o-cards td:nth-child(3):has(>.o-none){display:none}
#blogs.o-cards td:nth-child(4){grid-area:user;padding-top:10px!important;border-top:1px solid #eeeaf2!important}
#blogs.o-cards td:nth-child(5){grid-area:status;text-align:right}
#blogs.o-cards td:nth-child(6){grid-area:pay;display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px}
#blogs.o-cards td:nth-child(7){grid-area:act;padding-top:12px!important;border-top:1px solid #eeeaf2!important}
#blogs.o-cards td.dataTables_empty{grid-column:1/-1;text-align:center;color:#7a7386}
#blogs.o-cards td.dataTables_empty::before{content:none}
#blogs.o-cards .o-num{font-size:19px}
#blogs.o-cards .o-dt{font-size:13px}
#blogs.o-cards .o-name{font-size:16px}
#blogs.o-cards .o-tel{font-size:15px;padding:3px 0}
#blogs.o-cards .o-addr{font-size:14px}
#blogs.o-cards .o-pm{margin:0;display:inline}
#blogs.o-cards .o-acts{gap:8px}
#blogs.o-cards .o-acts>a.btn{flex:1 1 calc(50% - 8px);justify-content:center;height:42px!important;font-size:13px;gap:5px;padding:0 4px!important;border-radius:10px!important;overflow:hidden}
.dataTables_wrapper .dataTables_length,.dataTables_wrapper .dataTables_filter{text-align:left!important}
.dataTables_wrapper .dataTables_filter label{display:flex;align-items:center;gap:8px;width:100%}
.dataTables_wrapper .dataTables_filter input{flex:1 1 auto;margin:0!important;min-height:40px}
.card-body>.row.mb-3>.form-group{width:100%}
/* ცარიელი კიდეების შევსება: ბარათები თითქმის მთელ სიგანეზე */
html:root body .page-content{padding-left:10px!important;padding-right:10px!important}
html:root body .page-content>.container-fluid{padding-left:0!important;padding-right:0!important}
html:root body .page-content>.container-fluid>.row{margin-left:0!important;margin-right:0!important}
html:root body .page-content>.container-fluid>.row>[class*="col-"]{padding-left:0!important;padding-right:0!important}
html:root body .page-content .card:has(#blogs){background:transparent!important;border:0!important;box-shadow:none!important}
html:root body .page-content .card:has(#blogs)>.card-body{padding:0!important}
#blogs_wrapper>.row{margin-left:0!important;margin-right:0!important}
#blogs_wrapper>.row>[class*="col-"]{padding-left:0!important;padding-right:0!important}
#blogs.o-cards tbody tr{padding:16px}
}
</style>
@endpush
@section('content')
@if($gmRecv)
<script>if(window.matchMedia&&window.matchMedia('(max-width: 767px)').matches)document.documentElement.classList.add('gm-rcv');</script>
@verbatim
<style id="gm-rcv-css">html.gm-rcv .page-title-box{display:flex!important;align-items:baseline;justify-content:space-between;gap:10px;padding:6px 2px 10px!important}html.gm-rcv .page-title-box h4{font-size:24px!important;font-weight:800!important;letter-spacing:-.01em;margin:0!important;color:#14121f}html.gm-rcv .rc-cnt{font-size:14px;font-weight:600;color:#4b4366;white-space:nowrap}html.gm-rcv .card:has(#blogs){background:transparent!important;border:0!important;box-shadow:none!important}html.gm-rcv .card:has(#blogs)>.card-body{padding:0!important}html.gm-rcv #blogs_length{display:none!important}html.gm-rcv #blogs_filter{margin:0 0 14px!important;text-align:left!important}html.gm-rcv #blogs_filter label{display:block!important;width:100%;margin:0!important;font-size:0!important}html.gm-rcv #blogs_filter input{display:block!important;width:100%!important;height:52px!important;margin:0!important;box-sizing:border-box;padding:0 14px 0 50px!important;border:1px solid #e3def0!important;border-radius:16px!important;font-size:16px!important;color:#1f1a33!important;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236d4fd1' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m20 20-3.5-3.5'/%3E%3C/svg%3E") 16px 50%/22px no-repeat!important}html.gm-rcv #blogs.o-cards tbody tr{grid-template-columns:1fr auto!important;grid-template-areas:"num status" "stock stock" "user user" "act act"!important;gap:0 12px!important;padding:18px 16px 16px!important;border:1px solid #e6e1f0!important;border-radius:20px!important;background:#fff!important;box-shadow:0 1px 2px rgba(30,20,60,.04)!important;margin-bottom:14px!important;cursor:default!important}html.gm-rcv #blogs.o-cards td:nth-child(1),html.gm-rcv #blogs.o-cards td:nth-child(6){display:none!important}html.gm-rcv #blogs.o-cards td:nth-child(2){padding-bottom:14px!important}html.gm-rcv #blogs.o-cards .o-num{font-size:24px!important;font-weight:800!important;line-height:1.15;color:#14121f}html.gm-rcv #blogs.o-cards .o-num::before{content:"#"}html.gm-rcv #blogs.o-cards .o-dt{display:block;margin-top:3px;font-size:14px!important;color:#5a5470}html.gm-rcv #blogs.o-cards td:nth-child(5)>.badge{display:none!important}html.gm-rcv .rc-st{display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 13px;border-radius:999px;font-size:13.5px;font-weight:700;white-space:nowrap;background-image:linear-gradient(#e9e6f5,#e9e6f5);color:#4b3fb0}html.gm-rcv .rc-st.ok{background-image:linear-gradient(#dff5df,#dff5df);color:#2e7d32}html.gm-rcv .rc-st.warn{background-image:linear-gradient(#fff1d2,#fff1d2);color:#8a5a00}html.gm-rcv .rc-st.bad{background-image:linear-gradient(#fde8e6,#fde8e6);color:#b3261e}html.gm-rcv .rc-st svg{width:16px;height:16px;flex:none}html.gm-rcv #blogs.o-cards td:nth-child(3){background:transparent!important;background-image:none!important;border-radius:0!important;padding:16px 0!important;border-top:1px solid #eeeaf4!important;font-size:14px!important}html.gm-rcv .rc-rt{position:relative;display:grid;grid-template-columns:28px 1fr;gap:14px 12px}html.gm-rcv .rc-rt::before{content:"";position:absolute;left:13px;top:26px;bottom:34px;width:2px;border-radius:2px;background:#d9d0f5}html.gm-rcv .rc-rt .rc-dot{position:relative;justify-self:center;margin-top:9px;width:14px;height:14px;border-radius:50%;border:2.5px solid #6d4fd1;background:#fff;box-sizing:border-box}html.gm-rcv .rc-rt .rc-pin{position:relative;justify-self:center;margin-top:4px;width:22px;height:26px;color:#6d4fd1;background:#fff}html.gm-rcv .rc-rt small{display:block;font-size:13px;color:#5a5470;font-weight:500}html.gm-rcv .rc-rt b{display:block;margin-top:2px;font-size:16.5px;font-weight:800;color:#14121f;line-height:1.25;overflow-wrap:anywhere}html.gm-rcv #blogs.o-cards td:nth-child(4){display:flex!important;align-items:center;justify-content:space-between;gap:10px;padding:12px 0!important;border-top:1px solid #eeeaf4!important}html.gm-rcv #blogs.o-cards td:nth-child(4)>.o-name,html.gm-rcv #blogs.o-cards td:nth-child(4)>.o-tel,html.gm-rcv #blogs.o-cards td:nth-child(4)>.o-addr{display:none!important}html.gm-rcv .rc-snd{min-width:0;font-size:14px;color:#4b4366;overflow-wrap:anywhere}html.gm-rcv .rc-sms{flex:none;display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 16px;border-radius:14px;border:1px solid #d9d0f5;background-image:linear-gradient(#faf8ff,#faf8ff);color:#6d4fd1!important;font-size:14.5px;font-weight:700;text-decoration:none!important}html.gm-rcv .rc-sms svg{width:20px;height:20px}html.gm-rcv #blogs.o-cards tr:has(.rc-up) td:nth-child(4){display:none!important}html.gm-rcv .rc-sms.rc-up{position:absolute;right:0;top:2px;height:40px;padding:0 14px}html.gm-rcv .rc-rt:has(.rc-up)>div:first-of-type{padding-right:104px}html.gm-rcv #blogs.o-cards td:nth-child(7){padding:14px 0 0!important;border-top:1px solid #eeeaf4!important}html.gm-rcv .rc-bar{display:flex;gap:10px}html.gm-rcv .rc-go{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:10px;height:54px;border-radius:16px;background-image:linear-gradient(#e2d9fb,#e2d9fb);color:#4b2fc0!important;font-size:16px;font-weight:800;text-decoration:none!important}html.gm-rcv .rc-go svg{width:24px;height:24px}html.gm-rcv .rc-more{flex:none;width:58px;height:54px;border-radius:16px;border:1px solid #d9d0f5;background-image:linear-gradient(#fff,#fff);color:#6d4fd1;font-size:22px;font-weight:800;letter-spacing:1px;line-height:1;cursor:pointer}html.gm-rcv #blogs.o-cards td:nth-child(7)>.o-acts{display:none!important;margin-top:10px}html.gm-rcv #blogs.o-cards tr.rc-open td:nth-child(7)>.o-acts{display:flex!important}html.gm-rcv #blogs:not(.o-cards){display:none!important}.page-title-box h4.rc-h-m{display:none}html.gm-rcv .page-title-box h4.rc-h-d{display:none!important}html.gm-rcv .page-title-box h4.rc-h-m{display:block}</style>
@endverbatim
@endif

    <div class="page-content">
        <div class="container-fluid">

            <!-- start page title -->
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18{{ $gmRecvT ? ' rc-h-d' : '' }}">შეკვეთები</h4>
@if($gmRecvT)
                        <h4 class="mb-sm-0 font-size-18 rc-h-m">შეკვეთების მიღება</h4>
@endif


                    </div>
                </div>
            </div>
            <!-- end page title -->
            <div class="row">
                <div class="col-12">
                    <div class="card">
                        <div class="card-body">
                            @if ($message = Session::get('success'))
                                <div class="alert alert-success alert-dismissible fade show" role="alert">
                                    <strong>{{ $message }}</strong>
                                    <button type="button" class="btn-close" data-bs-dismiss="alert"
                                            aria-label="Close"></button>
                                </div>
                            @endif
							@if(currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('საწყობის თანამშრომელი') && \request()->type != 3)
                            <div class="row mb-3">
                                <div class="form-group col-md-4">
                                    <strong>პირადი ნომერი:</strong>
                                    <input type="text" class="form-control" id="personal_num" >
                                </div>
                                <div class="form-group col-md-4">
                                    <strong>შეკვეთის ნომერი:</strong>
                                    <input type="text" class="form-control" id="order_number" >
                                </div>
                                <div class="form-group col-md-4">
                                    <strong>შეკვეთის ტიპი</strong>
                                    <select class="form-control js-example-basic-multiple" multiple="multiple" id="order_type">
                                        <option value="">აირჩიეთ</option>
                                        <option value="2" selected>ადგილზე გატანა</option>
                                        <option value="1" selected>მიწოდების სერვისი</option>
                                        <option value="4">მაღაზიის შეკვეთა</option>
                                    </select>
                                </div>
                                <div class="form-group col-md-4">
                                    <strong>მომხმარებელი:</strong>
                                    <input type="text" class="form-control" id="user_full_name" >
                                </div>
                                <div class="form-group col-md-4">
                                    <strong>სტატუსი</strong>
                                    <select class="form-control js-example-basic-multiple" multiple="multiple" id="status_id">
                                        <option value="">აირჩიეთ</option>
                                        @foreach($orderStatuses as $key => $orderStatus)
                                            @if($key < 3 || currentUser()->hasRole('ადმინისტრატორი'))
                                                <option value="{{ $orderStatus['key'] }}" @selected($orderStatus['key'] == 2) @if($orderStatus['key'] == 3) selected @endif>{{ $orderStatus['title'] }}</option>
                                            @endif
                                        @endforeach
                                    </select>
                                </div>
                                <div class="form-group col-md-4">
                                    <strong>გადახდის სტატუსი</strong>
                                    <select class="form-control js-example-basic-multiple" multiple="multiple" id="payment_status">
                                        <option value="" @selected(\request()->order_type && \request()->order_type == 3)>აირჩიეთ</option>
                                        <option value="2" @selected(\request()->order_type != 3)>გადახდილი</option>
                                        <option value="1" selected>გადაუხდელი</option>
                                        <option value="3" selected>კურიერთან გადახდა</option>
                                    </select>
                                </div>
                                @if(currentUser()->hasRole('ადმინისტრატორი'))
                                <div class="form-group col-md-6">
                                    <strong>თარიღი - დან</strong>
                                    <input type="date" class="form-control" id="date_from" >
                                </div>
                                <div class="form-group col-md-6">
                                    <strong>თარიღი - მდე</strong>
                                    <input type="date" class="form-control" id="date_to" >
                                </div>
                                @endif
								@if(\request()->order_type == 3)
                                <div class="form-group col-md-6">
                                    <strong>გამგზავნი საწყობი</strong>
                                    <select class="form-control " id="from_stock_id">
                                        <option value="">აირჩიეთ</option>
										@foreach($stocks as $stock)
                                        <option value="{{ $stock->id }}">{{ $stock->title }}</option>
										@endforeach
                                    </select>
                                </div>

	<div class="form-group col-md-6">
                                    <strong>მიმღები საწყობი</strong>
                                    <select class="form-control " id="stock_id">
                                        <option value="">აირჩიეთ</option>
										@foreach($stocks as $stock)
                                        <option value="{{ $stock->id }}">{{ $stock->title }}</option>
										@endforeach
                                    </select>
                                </div>
                                @if(\request()->type == 2)
                                    <div class="form-group col-md-6">
                                        <strong>გაწერილი</strong>
                                        <select class="form-control " id="is_completed">
                                            <option value="1">კი</option>
                                            <option value="2">არა</option>

                                        </select>
                                    </div>
                                    @endif
                                @endif
                            </div>
												@endif
                            <table id="blogs" class="table table-bordered dt-responsive  nowrap w-100">
                                <thead>
                                <tr>
                                    <th scope="col">#</th>
                                    <th scope="col">შეკვეთის #</th>
                                    <th scope="col">საწყობი</th>
                                    <th scope="col">მომხმარებელი</th>
                                    <th scope="col">სტატუსი</th>
                                    <th scope="col">გადახდილი</th>
                                    <th scope="col">მოქმედება</th>
                                </tr>
                                </thead>


                                <tbody>

                                </tbody>
                            </table>

                        </div>
                    </div>
                </div> <!-- end col -->
            </div> <!-- end row -->
        </div> <!-- container-fluid -->
    </div>
<div class="modal fade" id="modal_form_detail" tabindex="-1" role="dialog"
     aria-labelledby="exampleStandardModalLabel"
     data-bs-backdrop="static"
     aria-hidden="true">
    <div class="modal-dialog modal-lg" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="modal_title">შეკვეთის დეტალები</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
                <div class="htmlDisplay"></div>
            </div>
            <div class="modal-footer">

                <button type="button" class="btn btn-danger" data-bs-dismiss="modal"><i
                            class="fa fa-times mr-2"
                            aria-hidden="true"></i> დახურვა
                </button>
            </div>

        </div>
    </div>
</div>
@endsection

@push('js')
    <!-- Required datatable js -->
    <script src="{{ asset('admin/libs/datatables.net/js/jquery.dataTables.min.js') }}"></script>
    <script src="{{ asset('admin/libs/datatables.net-bs4/js/dataTables.bootstrap4.min.js') }}"></script>
@if(!$gmRecv)
    <!-- Buttons examples -->
    <script src="{{ asset('admin/libs/datatables.net-buttons/js/dataTables.buttons.min.js') }}"></script>
    <script src="{{ asset('admin/libs/datatables.net-buttons-bs4/js/buttons.bootstrap4.min.js') }}"></script>
    <script src="{{ asset('admin/libs/jszip/jszip.min.js') }}"></script>
    <script src="{{ asset('admin/libs/pdfmake/build/pdfmake.min.js') }}"></script>
    <script src="{{ asset('admin/libs/pdfmake/build/vfs_fonts.js') }}"></script>
    <script src="{{ asset('admin/libs/datatables.net-buttons/js/buttons.html5.min.js') }}"></script>
    <script src="{{ asset('admin/libs/datatables.net-buttons/js/buttons.print.min.js') }}"></script>
    <script src="{{ asset('admin/libs/datatables.net-buttons/js/buttons.colVis.min.js') }}"></script>
@endif

    <!-- Responsive examples -->
    <script src="{{ asset('admin/libs/datatables.net-responsive/js/dataTables.responsive.min.js') }}"></script>
    <script
        src="{{ asset('admin/libs/datatables.net-responsive-bs4/js/responsive.bootstrap4.min.js') }}"></script>

@if(!$gmRecv)
    <!-- Datatable init js -->
    <script src="{{ asset('admin/js/pages/datatables.init.js') }}"></script>
@endif
    <script src="{{ asset('admin/libs/select2/js/select2.min.js') }}"></script>
    <script>
        $(document).ready(function () {
            $('.js-example-basic-multiple').select2();
        });
    </script>
    <script>
        let table;
        let save_method;
        $(document).ready(function () {
            var orderTypes = [1,2];
            var orderStatuses = [2,3];
            var paymentStatuses = [1,2,3];

            var gmPhone = window.matchMedia('(max-width: 767px)').matches;
            if (gmPhone) { $('#blogs').removeClass('dt-responsive nowrap').addClass('o-cards'); }
            var gmRcv = {{ $gmRecv ? 'true' : 'false' }} && gmPhone;
            var gmDtOpts = {
                responsive: gmPhone ? false : true,
                autoWidth: !gmPhone,
                processing: true,
                order: [[0, 'desc']],
                serverSide: true,

                ajax: {
                    url: "{{ route('admin.orders.ajax',['order_type' => \request()->order_type,'type' => \request()->type]) }}",
                    type: 'POST',
                    data: function (d) {
                        d._token = '{{ csrf_token() }}'
                        d.personal_num = $('#personal_num').val()
                        d.order_number = $('#order_number').val()
                        d.order_type = orderTypes
                        d.status = orderStatuses
                        d.user_full_name = $('#user_full_name').val()
                        d.payment_status = paymentStatuses
                        d.date_from = $('#date_from').val()
                        d.date_to = $('#date_to').val()
                        d.is_completed = $('#is_completed').val()

						d.stock_id = $('#stock_id').val()
						d.from_stock_id = $('#from_stock_id').val()
                    }
                },
                columns: [
                    {data: 'id', name: 'id'},
                    {data: 'formatted_order_number', name: 'order_number'},
                    {data: 'formatted_stock_title', name: 'stock_id'},
                    {data: 'formatted_user', name: 'user_id'},
                    {data: 'order_status',searchable:false},
                    {data: 'formatted_pay_status'},
                    {data: 'action', name: 'action'},
                    { data: 'tracking_code', name: 'tracking_code', visible: false}
                ],
                createdRow: function (row, data, index) {
                    var cell = $(row).children('td').last();
                    var links = cell.children('a');
                    if (links.length) {
                        links.each(function () {
                            var t = this.getAttribute('title') || '';
                            var short = {'ინვოისი საწყობისთვის':(window.innerWidth<768?'ინვ. საწყობი':'ინვოისი (საწყობი)'),'რედაქტირება':(window.innerWidth<768?'რედაქტ.':'რედაქტირება'),'დათვალიერება':'ნახვა','ახალი რედაქტირება':'ახალი რედ.','შეკვეთის აღება':'აღება','შეკვეთის გაწერა':'გაწერა','აღებული შეკვეთის გაუქმება':'აღების გაუქმება','შეკვეთის წაშლა':'წაშლა','საკურიერო სტიკერი':'სტიკერი','კოპირება - აღწერის გარეშე':'ასლი (აღწერის გარეშე)','კოპირება - აღწერით':'ასლი (აღწერით)'};
                            if (t && !this.querySelector('.o-bl')) {
                                var sp = document.createElement('span');
                                sp.className = 'o-bl'; sp.textContent = short[t] || t;
                                this.appendChild(sp);
                                this.setAttribute('aria-label', t);
                                this.removeAttribute('data-bs-toggle');
                            }
                        });
                        links.wrapAll('<div class="o-acts"></div>');
                    }
                    var pc = {'bg-warning':['#fff1d2','#8a5a00'],'bg-info':['#e1f0fb','#0b5a8a'],'bg-success':['#e3f5e7','#1f7a37'],'bg-danger':['#fde8e6','#b3261e']};
                    $(row).find('td span.badge').each(function () {
                        for (var k in pc) { if (this.classList.contains(k)) { this.style.setProperty('background', pc[k][0], 'important'); this.style.setProperty('color', pc[k][1], 'important'); } }
                    });
                    $(row).css('cursor', 'pointer');
                    if (data.is_completed == 1) { $(row).addClass('o-done'); }
                }
            };
@if($gmRecv)
            // ტელეფონი · „შეკვეთის მიღება": ბარათი სრულდება სიის დახატვისთანავე (იგივე კოდი, რაც ადრე gm-fix.js-ში იყო).
            if (gmRcv) {
@verbatim
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var I={ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
pin:'<svg class="rc-pin" viewBox="0 0 22 26" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><path d="M11 24s8-7.2 8-13a8 8 0 1 0-16 0c0 5.800 8 13 8 13z" fill="#fff"/><circle cx="11" cy="11" r="2.6" fill="currentColor" stroke="none"/></svg>',
sms:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.500a8.500 8.500 0 0 1-12.300 7.600L3 21l1.900-5.200A8.500 8.500 0 1 1 21 11.500z"/><path d="M8.500 11.500h.01M12 11.500h.01M15.500 11.500h.01"/></svg>',
box:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 7v9l8 4"/><path d="M4 7l8 4 8-4-8-4"/><path d="M12 11v9"/><path d="M20 7v5"/><path d="m15.500 17.500 2 2 3.500-4"/></svg>'};
function row(tr){try{
if(tr.getAttribute('data-rc')||tr.children.length<7)return;tr.setAttribute('data-rc','1');
var td=tr.children;
/* სტატუსი */
var bd=td[4].querySelector('.badge');if(bd){var t=(bd.textContent||'').trim(),k=bd.classList.contains('bg-success')||/გამზადებული|მიღებული|დასრულებული/.test(t)?'ok':bd.classList.contains('bg-warning')?'warn':bd.classList.contains('bg-danger')?'bad':'';
var sp=document.createElement('span');sp.className='rc-st'+(k?' '+k:'');sp.innerHTML=(k==='ok'?I.ok:'')+'<span>'+esc(t)+'</span>';td[4].appendChild(sp)}
/* მარშრუტი: „გამგზ: X <br> მიმღ: Y“ */
var raw=(td[2].innerText||td[2].textContent||''),a=(raw.match(/გამგზ[^:]*:\s*([^\n]*)/)||[])[1],b=(raw.match(/მიმღ[^:]*:\s*([^\n]*)/)||[])[1];
if(a||b){var keep=document.createElement('div');keep.style.display='none';while(td[2].firstChild)keep.appendChild(td[2].firstChild);
var rt=document.createElement('div');rt.className='rc-rt';
rt.innerHTML=(a?'<span class="rc-dot"></span><div><small>გამგზავნი საწყობი</small><b>'+esc(a.trim())+'</b></div>':'')+(b?I.pin+'<div><small>მიმღები საწყობი</small><b>'+esc(b.trim())+'</b></div>':'');
if(!(a&&b))rt.className+=' rc-one';td[2].appendChild(rt);td[2].appendChild(keep)}
/* ჩატი გამგზავნ საწყობთან — ღილაკი მარშრუტის ბლოკშია, გამგზავნი საწყობის გასწვრივ (HR-ის ობიექტებს შორის მიმოწერა) */
if(a){var sm=document.createElement('a');sm.className='rc-sms';sm.href='/hr';sm.setAttribute('aria-label','ჩატი — '+a.trim());sm.innerHTML=I.sms+'<span>ჩატი</span>';
sm.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();try{window.name='gmdo:chatto:'+encodeURIComponent(a.trim())}catch(x){}location.href='/hr'});var host=td[2].querySelector('.rc-rt');if(host){sm.className+=' rc-up';host.appendChild(sm)}else td[3].appendChild(sm)}
/* მოქმედებები */
var acts=td[6].querySelector('.o-acts'),links=acts?[].slice.call(acts.querySelectorAll('a')):[];
var main=links.filter(function(x){return /\/orders\/edit\/\d+/.test(x.getAttribute('href')||'')})[0]||links.filter(function(x){return /რედაქტ/.test(x.getAttribute('title')||'')})[0];
var bar=document.createElement('div');bar.className='rc-bar';
if(main){var go=document.createElement('a');go.className='rc-go';go.href=main.getAttribute('href');go.addEventListener('click',function(){try{var id=(/\/orders\/edit\/(\d+)/.exec(go.getAttribute('href'))||[])[1],nb=td[1].querySelector('.o-num'),nv=nb?(nb.textContent||'').trim():'';if(id&&nv){var mp={};try{mp=JSON.parse(localStorage.getItem('gm_ordnum')||'{}')||{}}catch(x){}var ks=Object.keys(mp);if(ks.length>40){mp={}}mp[id]=nv;try{var nmE=td[3].querySelector('.o-name'),tlE=td[3].querySelector('.o-tel'),sd=JSON.parse(localStorage.getItem('gm_ordsnd')||'{}')||{};if(Object.keys(sd).length>40)sd={};sd[id]={n:nmE?(nmE.textContent||'').trim():'',t:tlE?(tlE.textContent||'').replace(/[^\d+]/g,''):''};localStorage.setItem('gm_ordsnd',JSON.stringify(sd))}catch(x){}localStorage.setItem('gm_ordnum',JSON.stringify(mp))}}catch(x){}});go.innerHTML=I.box+'<span>შეკვეთის მიღება</span>';bar.appendChild(go)}
if(links.length){var mb=document.createElement('button');mb.type='button';mb.className='rc-more';mb.setAttribute('aria-label','სხვა მოქმედებები');mb.textContent='•••';mb.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();tr.classList.toggle('rc-open')});bar.appendChild(mb)}
td[6].insertBefore(bar,td[6].firstChild);
}catch(e){}}
function gmRcvCount(){try{var h=document.querySelector('.page-title-box h4.rc-h-m');if(!h)return;
var n=null;try{n=window.jQuery('#blogs').DataTable().page.info().recordsTotal}catch(e){}
var c=document.querySelector('.rc-cnt');if(!c){c=document.createElement('span');c.className='rc-cnt';h.parentNode.appendChild(c)}
c.textContent=(n===null||isNaN(n))?'':n+' გადაზიდვა'}catch(e){}}
@endverbatim
                gmDtOpts.language = { searchPlaceholder: 'ნომერი ან საწყობი' };
                gmDtOpts.drawCallback = function () { try { [].forEach.call(document.querySelectorAll('#blogs tbody tr'), row); gmRcvCount(); } catch (e) {} };
            }
@endif
            table = $('#blogs').DataTable(gmDtOpts);

            $('#personal_num').on('input', function () {
                table.draw();
            });
            $('#user_full_name').on('input', function () {
                table.draw();
            });
            $('#order_number').on('input', function () {
                table.draw();
            });
			$('#from_stock_id').on('change', function () {

                table.draw();
            });
			$('#stock_id').on('change', function () {

                table.draw();
            });
            $('#is_completed').on('change', function () {

                table.draw();
            });
            $('#order_type').on('change', function () {
                var selectedValues = $(this).val();
                orderTypes = [];
                selectedValues.forEach(function(value) {
                    if (!orderTypes.includes(value)) { // Avoid duplicates
                        orderTypes.push(value);
                    }
                });
                table.draw();
            });
            $('#status_id').on('change', function () {
                var selectedValues = $(this).val();
                orderStatuses = [];
                selectedValues.forEach(function(value) {
                    if (!orderStatuses.includes(value)) { // Avoid duplicates
                        orderStatuses.push(value);
                    }
                });
                table.draw();
            });
            $('#payment_status').on('change', function () {
                var selectedValues = $(this).val();
                paymentStatuses = [];
                selectedValues.forEach(function(value) {
                    if (!paymentStatuses.includes(value)) { // Avoid duplicates
                        paymentStatuses.push(value);
                    }
                });
                table.draw();
            });

            $('#date_from').on('change', function () {
                table.draw();
            });
            $('#date_to').on('change', function () {
                table.draw();
            });
        });

        $(document.body).on('click', '.order-show', function () {
            $('#modal_form_detail').modal('show'); // show bootstrap modal when complete loaded
            $(".htmlDisplay").html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');
            let id = $(this).data('id');
            $.ajax({
                url: "{{ route('admin.orders.detail') }}",
                method: "POST",
                data: {
                    _token: '{{ csrf_token() }}',
                    'id': id,
                },
                success: function (msg) {
                    if (msg.status == 0) {
                        $('.htmlDisplay').html(msg.html);
                    }else if(msg.status == 2){
                        $('.htmlDisplay').html(`<h3 align=center class=text-danger>${msg.error}</h3>`);
                    }
                    else {
                        $('.htmlDisplay').html('<h3 align=center class=text-danger><i class="fa fa-spin fa-spinner"></i> შეკვეთაზე ინფორმაცია ვერ მოიძებნა!</h3>');
                    }
                },
                error: function () {
                    alert('შეცდომა, გაიმეორეთ მოქმედება.');
                }
            })
        })

        $(document.body).on('click', '.edit-order-detail', function () {
            $('#modal_form_detail').modal('show'); // show bootstrap modal when complete loaded
            $(".htmlDisplay").html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');
            let id = $(this).data('id');
            $.ajax({
                url: "{{ route('admin.orders.edit.order.detail') }}",
                method: "POST",
                data: {
                    _token: '{{ csrf_token() }}',
                    'id': id,
                },
                success: function (msg) {
                    if (msg.status == 0) {
                        $('.htmlDisplay').html(msg.html);
                    }else if(msg.status == 2){
                        $('.htmlDisplay').html(`<h3 align=center class=text-danger>${msg.error}</h3>`);
                    }
                    else {
                        $('.htmlDisplay').html('<h3 align=center class=text-danger><i class="fa fa-spin fa-spinner"></i> შეკვეთაზე ინფორმაცია ვერ მოიძებნა!</h3>');
                    }
                },
                error: function () {
                    alert('შეცდომა, გაიმეორეთ მოქმედება.');
                }
            })
        })

        $(document.body).on('click', '.save-detail-data', function(){
            var form = $('#form')[0];
            var formData = new FormData(form);
            $.ajax({
                url: '{{ route('admin.orders.save.detail.data') }}',
                type: 'POST',
                data: formData,
                success: function (data)
                {
                    if (data.status == 1){
                        Swal.fire('@lang('successful')!','@lang('file_uploaded_successfully')','success');
                        reload()
                        $('#modal_form_detail').modal('hide');
                    }
                },
                cache: false,
                contentType: false,
                processData: false
            });
        });

        $(document.body).on('click', '.delivery_detail', function () {
            var tracking = $(this).data('id');
            $('#modal_form_detail').modal('show'); // show bootstrap modal when complete loaded
            $(".htmlDisplay").html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');
            $("#ModalTaskLabel").html('');
            $('#SaveProfile').hide();
            $.ajax({
                url: "{{ route('admin.orders.delivery.detail') }}",
                method: "POST",
                data: {
                    '_token': '{{ csrf_token() }}',
                    'tracking': tracking
                },
                success: function (msg) {
                    if (msg.status == 0) {
                        $('.htmlDisplay').html(msg.html);
                    }else if(msg.status == 2){
                        $('.htmlDisplay').html(`<h3 align=center class=text-danger>${msg.error}</h3>`);
                    }
                    else {
                        $('.htmlDisplay').html('<h3 align=center class=text-danger><i class="fa fa-spin fa-spinner"></i> ამანათზე ინფორმაცია ვერ მოიძებნა!</h3>');
                    }
                },
                error: function () {
                    alert('შეცდომა, გაიმეორეთ მოქმედება.');
                }
            })
            $('#ModalTask').modal({backdrop: 'static'});
        })

        function reload() {
            table.ajax.reload();
        }

        function confirmDeliveryOrder(id) {
            Swal.fire({
                title: 'ნამდვილად გსურთ საკურიერო შეკვეთის აღება?',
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
                            url: "{{ route('admin.orders.confirm.delivery') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: {
                                '_token': '{{ csrf_token() }}',
                                'id': id
                            },
                        })
                            .done(function (response) {
                                if (response.status === 1) {
                                    Swal.fire('წარმატებული','საკურიერო შეკვეთა აღებულია','success');
                                    reload();
                                }else if(response.status == 2){
                                    Swal.fire('შეცდომა',response.msg,'warning');
                                    reload();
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

        function orderCompleted(id) {
            Swal.fire({
                title: 'ნამდვილად გსურთ შეკვეთის გაწერილად მონიშვნა?',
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
                            url: "{{ route('admin.orders.order.completed') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: {
                                '_token': '{{ csrf_token() }}',
                                'id': id
                            },
                        })
                            .done(function (response) {
                                if (response.status === 1) {
                                    Swal.fire('წარმატებული','შეკვეთა გაწერილია','success');
                                    reload();
                                }else if(response.status == 2){
                                    Swal.fire('შეცდომა',response.msg,'warning');
                                    reload();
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

        function orderCancel(id) {
            Swal.fire({
                title: 'ნამდვილად გსურთ აღებული საკურიერო შეკვეთის გაუქმება?',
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
                            url: "{{ route('admin.orders.order.cancel') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: {
                                '_token': '{{ csrf_token() }}',
                                'id': id
                            },
                        })
                            .done(function (response) {
                                if (response.status === 1) {
                                    Swal.fire('წარმატებული','საკურიერო შეკვეთა გაუქმებულია','success');
                                    reload();
                                }else if(response.status == 2){
                                    Swal.fire('შეცდომა',response.msg,'warning');
                                    reload();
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
                            url: "{{ route('admin.orders.delete.order') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: {
                                '_token': '{{ csrf_token() }}',
                                'id': id
                            },
                        })
                            .done(function (response) {
                                if (response.status === 1) {
                                    Swal.fire('წარმატებული','შეკვეთა წარმატებით წაიშალა!','success');
                                    reload();
                                }else if(response.status == 2){
                                    Swal.fire('შეცდომა',response.msg,'warning');
                                    reload();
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
