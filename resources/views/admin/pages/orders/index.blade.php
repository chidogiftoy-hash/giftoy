@extends('admin.layouts.app')
@php
    // „შეკვეთის მიღება" (/admin/orders/3/1), 2026-12-12: ტელეფონის ბარათის დიზაინი გვერდის საკუთარ კოდშია.
    // ადრე მას ჩატვირთვის შემდეგ ხატავდა gm-fix.js (ჯერ ძველი სახე ჩანდა, მერე ახალი). გარეგნობა და მოქმედებები იგივეა.
    $gmRecv = (string) request()->route('order_type') === '3' && (string) request()->route('type') === '1';
    // სათაური „შეკვეთების მიღება" და რაოდენობა იმავე როლებს აქვთ, ვისაც მენიუში „შეკვეთის მიღება" უჩანს.
    $gmRecvT = $gmRecv && (currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('მენეჯერი') || currentUser()->hasRole('საწყობის თანამშრომელი') || currentUser()->hasRole('თანამშრომელი'));
    // „შეკვეთის გაგზავნა / აგროვება" (/admin/orders/3/2), 2026-12-12: იგივე წესით. ბარათის დიზაინი, საკითხები და მოქმედებების სია
    // გვერდის საკუთარ კოდშია (ადრე gm-fix.js ხატავდა ჩატვირთვის შემდეგ, მანამდე კი გვერდს ფარდა ფარავდა). გარეგნობა და მოქმედებები იგივეა.
    $gmSend = (string) request()->route('order_type') === '3' && (string) request()->route('type') === '2';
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
<style id="gm-rcv-css">html.gm-rcv .page-title-box{display:flex!important;align-items:baseline;justify-content:space-between;gap:10px;padding:6px 2px 10px!important}html.gm-rcv .page-title-box h4{font-size:24px!important;font-weight:800!important;letter-spacing:-.01em;margin:0!important;color:#14121f}html.gm-rcv .rc-cnt{font-size:14px;font-weight:600;color:#4b4366;white-space:nowrap}html.gm-rcv .card:has(#blogs){background:transparent!important;border:0!important;box-shadow:none!important}html.gm-rcv .card:has(#blogs)>.card-body{padding:0!important}html.gm-rcv #blogs_length{display:none!important}html.gm-rcv #blogs_filter{margin:0 0 14px!important;text-align:left!important}html.gm-rcv #blogs_filter label{display:block!important;width:100%;margin:0!important;font-size:0!important}html.gm-rcv #blogs_filter input{display:block!important;width:100%!important;height:52px!important;margin:0!important;box-sizing:border-box;padding:0 14px 0 50px!important;border:1px solid #e3def0!important;border-radius:16px!important;font-size:16px!important;color:#1f1a33!important;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236d4fd1' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m20 20-3.5-3.5'/%3E%3C/svg%3E") 16px 50%/22px no-repeat!important}html.gm-rcv #blogs.o-cards tbody tr{grid-template-columns:1fr auto!important;grid-template-areas:"num status" "stock stock" "user user" "act act"!important;gap:0 12px!important;padding:18px 16px 16px!important;border:1px solid #e6e1f0!important;border-radius:20px!important;background:#fff!important;box-shadow:0 1px 2px rgba(30,20,60,.04)!important;margin-bottom:14px!important;cursor:default!important}html.gm-rcv #blogs.o-cards td:nth-child(1),html.gm-rcv #blogs.o-cards td:nth-child(6){display:none!important}html.gm-rcv #blogs.o-cards td:nth-child(2){padding-bottom:14px!important}html.gm-rcv #blogs.o-cards .o-num{font-size:24px!important;font-weight:800!important;line-height:1.15;color:#14121f}html.gm-rcv #blogs.o-cards .o-num::before{content:"#"}html.gm-rcv #blogs.o-cards .o-dt{display:block;margin-top:3px;font-size:14px!important;color:#5a5470}html.gm-rcv #blogs.o-cards td:nth-child(5)>.badge{display:none!important}html.gm-rcv .rc-st{display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 13px;border-radius:999px;font-size:13.5px;font-weight:700;white-space:nowrap;background-image:linear-gradient(#e9e6f5,#e9e6f5);color:#4b3fb0}html.gm-rcv .rc-st.ok{background-image:linear-gradient(#dff5df,#dff5df);color:#2e7d32}html.gm-rcv .rc-st.warn{background-image:linear-gradient(#fff1d2,#fff1d2);color:#8a5a00}html.gm-rcv .rc-st.bad{background-image:linear-gradient(#fde8e6,#fde8e6);color:#b3261e}html.gm-rcv .rc-st svg{width:16px;height:16px;flex:none}html.gm-rcv #blogs.o-cards td:nth-child(3){background:transparent!important;background-image:none!important;border-radius:0!important;padding:16px 0!important;border-top:1px solid #eeeaf4!important;font-size:14px!important}html.gm-rcv .rc-rt{position:relative;display:grid;grid-template-columns:28px 1fr;gap:14px 12px}html.gm-rcv .rc-rt::before{content:"";position:absolute;left:13px;top:26px;bottom:34px;width:2px;border-radius:2px;background:#d9d0f5}html.gm-rcv .rc-rt .rc-dot{position:relative;justify-self:center;margin-top:9px;width:14px;height:14px;border-radius:50%;border:2.5px solid #6d4fd1;background:#fff;box-sizing:border-box}html.gm-rcv .rc-rt .rc-pin{position:relative;justify-self:center;margin-top:4px;width:22px;height:26px;color:#6d4fd1;background:#fff}html.gm-rcv .rc-rt small{display:block;font-size:13px;color:#5a5470;font-weight:500}html.gm-rcv .rc-rt b{display:block;margin-top:2px;font-size:16.5px;font-weight:800;color:#14121f;line-height:1.25;overflow-wrap:anywhere}html.gm-rcv #blogs.o-cards td:nth-child(4){display:flex!important;align-items:center;justify-content:space-between;gap:10px;padding:12px 0!important;border-top:1px solid #eeeaf4!important}html.gm-rcv #blogs.o-cards td:nth-child(4)>.o-name,html.gm-rcv #blogs.o-cards td:nth-child(4)>.o-tel,html.gm-rcv #blogs.o-cards td:nth-child(4)>.o-addr{display:none!important}html.gm-rcv .rc-snd{min-width:0;font-size:14px;color:#4b4366;overflow-wrap:anywhere}html.gm-rcv .rc-sms{flex:none;display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 16px;border-radius:14px;border:1px solid #d9d0f5;background-image:linear-gradient(#faf8ff,#faf8ff);color:#6d4fd1!important;font-size:14.5px;font-weight:700;text-decoration:none!important}html.gm-rcv .rc-sms svg{width:20px;height:20px}html.gm-rcv #blogs.o-cards tr:has(.rc-up) td:nth-child(4){display:none!important}html.gm-rcv .rc-sms.rc-up{position:absolute;right:0;top:2px;height:40px;padding:0 14px}html.gm-rcv .rc-rt:has(.rc-up)>div:first-of-type{padding-right:104px}html.gm-rcv #blogs.o-cards td:nth-child(7){padding:14px 0 0!important;border-top:1px solid #eeeaf4!important}html.gm-rcv .rc-bar{display:flex;gap:10px}html.gm-rcv .rc-go{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:10px;height:54px;border-radius:16px;background-image:linear-gradient(#e2d9fb,#e2d9fb);color:#4b2fc0!important;font-size:16px;font-weight:800;text-decoration:none!important}html.gm-rcv .rc-go svg{width:24px;height:24px}html.gm-rcv .rc-more{flex:none;width:58px;height:54px;border-radius:16px;border:1px solid #d9d0f5;background-image:linear-gradient(#fff,#fff);color:#6d4fd1;font-size:22px;font-weight:800;letter-spacing:1px;line-height:1;cursor:pointer}html.gm-rcv #blogs.o-cards td:nth-child(7)>.o-acts{display:none!important;margin-top:10px}html.gm-rcv #blogs.o-cards tr.rc-open td:nth-child(7)>.o-acts{display:flex!important}html.gm-rcv #blogs:not(.o-cards){display:none!important}.page-title-box h4.rc-h-m{display:none}html.gm-rcv .page-title-box h4.rc-h-d{display:none!important}html.gm-rcv .page-title-box h4.rc-h-m{display:block}html.gm-rcv .page-content .card.gm-ol-card{background:transparent!important;border:0!important;box-shadow:none!important}html.gm-rcv .page-content .card.gm-ol-card>.card-body{padding:0!important}</style>
@endverbatim
@endif
@if($gmSend)
<script>(function(){var d=document.documentElement;d.classList.add('gm-snd');if(!(window.matchMedia&&window.matchMedia('(max-width: 767px)').matches))d.classList.add('gm-snd-d');})();</script>
@verbatim
<style id="gm-snd-css">html.gm-snd .page-title-box{display:flex!important;align-items:baseline;justify-content:space-between;gap:10px;padding:6px 2px 10px!important}html.gm-snd .page-title-box h4{font-size:24px!important;font-weight:800!important;letter-spacing:-.01em;margin:0!important;color:#14121f}html.gm-snd .card:has(#blogs){background:transparent!important;border:0!important;box-shadow:none!important}html.gm-snd .card:has(#blogs)>.card-body{padding:0!important}html.gm-snd #blogs_length{display:none!important}html.gm-snd #blogs_filter{margin:0 0 14px!important;text-align:left!important}html.gm-snd #blogs_filter label{display:block!important;width:100%;margin:0!important;font-size:0!important}html.gm-snd #blogs_filter input{display:block!important;width:100%!important;height:52px!important;margin:0!important;box-sizing:border-box;padding:0 14px 0 50px!important;border:1px solid #e3def0!important;border-radius:16px!important;font-size:16px!important;color:#1f1a33!important;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236d4fd1' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m20 20-3.5-3.5'/%3E%3C/svg%3E") 16px 50%/22px no-repeat!important}html.gm-snd #blogs.o-cards tbody tr{grid-template-columns:1fr auto!important;grid-template-areas:"num status" "user user" "stock stock" "act act"!important;gap:0 12px!important;padding:18px 16px 16px!important;border:1px solid #e6e1f0!important;border-radius:20px!important;background:#fff!important;box-shadow:0 1px 2px rgba(30,20,60,.04)!important;margin-bottom:14px!important;cursor:default!important}html.gm-snd #blogs.o-cards td{border:0!important;background:transparent!important;background-image:none!important}html.gm-snd #blogs.o-cards td:nth-child(1),html.gm-snd #blogs.o-cards td:nth-child(6){display:none!important}html.gm-snd #blogs.o-cards td:nth-child(2){grid-area:num!important;padding:0 0 14px!important}html.gm-snd #blogs.o-cards .o-num{font-size:24px!important;font-weight:800!important;line-height:1.15;color:#14121f}html.gm-snd #blogs.o-cards .o-num::before{content:"#"}html.gm-snd #blogs.o-cards .o-dt{display:block;margin-top:3px;font-size:14px!important;color:#5a5470}html.gm-snd #blogs.o-cards td:nth-child(5){grid-area:status!important;padding:0!important;text-align:right}html.gm-snd #blogs.o-cards td:nth-child(5)>.badge{display:none!important}html.gm-snd .rc-st{display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 13px;border-radius:999px;font-size:13.5px;font-weight:700;white-space:nowrap;background-image:linear-gradient(#e9e6f5,#e9e6f5);color:#4b3fb0}html.gm-snd .rc-st.ok{background-image:linear-gradient(#dff5df,#dff5df);color:#2e7d32}html.gm-snd .rc-st.warn{background-image:linear-gradient(#fff1d2,#fff1d2);color:#8a5a00}html.gm-snd .rc-st.bad{background-image:linear-gradient(#fde8e6,#fde8e6);color:#b3261e}html.gm-snd .rc-st svg{width:16px;height:16px;flex:none}html.gm-snd #blogs.o-cards td:nth-child(4){grid-area:user!important;display:block!important;padding:14px 0!important;border-top:1px solid #eeeaf4!important}html.gm-snd #blogs.o-cards td:nth-child(4)>.o-addr,html.gm-snd #blogs.o-cards td:nth-child(4)>.o-type{display:none!important}html.gm-snd #blogs.o-cards td:nth-child(4)>.o-name{display:block!important;font-size:18px!important;font-weight:800!important;color:#14121f!important;line-height:1.25;overflow-wrap:anywhere}html.gm-snd #blogs.o-cards td:nth-child(4)>.o-tel{display:inline-block!important;margin-top:4px;font-size:17px!important;font-weight:700!important;color:#6d4fd1!important;text-decoration:none!important}html.gm-snd #blogs.o-cards td:nth-child(4):not(:has(.o-name:not(:empty))):not(:has(.o-tel)){display:none!important}html.gm-snd #blogs.o-cards td:nth-child(3){grid-area:stock!important;padding:16px 0!important;border-top:1px solid #eeeaf4!important;font-size:14px!important}html.gm-snd .rc-rt{position:relative;display:grid;grid-template-columns:28px 1fr;gap:14px 12px}html.gm-snd .rc-rt::before{content:"";position:absolute;left:13px;top:26px;bottom:34px;width:2px;border-radius:2px;background:#d9d0f5}html.gm-snd .rc-rt.rc-one::before{display:none}html.gm-snd .rc-rt .rc-dot{position:relative;justify-self:center;margin-top:9px;width:14px;height:14px;border-radius:50%;border:2.5px solid #6d4fd1;background:#fff;box-sizing:border-box}html.gm-snd .rc-rt .rc-pin{position:relative;justify-self:center;margin-top:4px;width:22px;height:26px;color:#6d4fd1;background:#fff}html.gm-snd .rc-rt small{display:block;font-size:13px;color:#5a5470;font-weight:500}html.gm-snd .rc-rt b{display:block;margin-top:2px;font-size:16.5px;font-weight:800;color:#14121f;line-height:1.25;overflow-wrap:anywhere}html.gm-snd #blogs.o-cards td:nth-child(7){grid-area:act!important;padding:0!important}html.gm-snd .sn-row{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 14px}html.gm-snd .sn-b.sn-fin{border-color:#2e7d32;background-image:linear-gradient(#eaf6ec,#eaf6ec);color:#1b5e20!important}html.gm-snd .sn-b.sn-fin svg{width:20px;height:20px;color:#1b5e20}html.gm-snd .sn-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 16px;border-radius:14px;border:1px solid #d9d0f5;background-image:linear-gradient(#faf8ff,#faf8ff);color:#6d4fd1!important;font-size:15px;font-weight:700;font-family:inherit;text-decoration:none!important;cursor:pointer;white-space:nowrap}html.gm-snd .sn-b svg{width:22px;height:22px;flex:none}html.gm-snd .sn-chat{flex:0 0 auto;min-width:124px}html.gm-snd .sn-iss{flex:1 1 auto;min-width:0}html.gm-snd .sn-iss span:last-child{overflow:hidden;text-overflow:ellipsis}html.gm-snd .sn-n{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:26px;padding:0 6px;box-sizing:border-box;border-radius:13px;background:#6d4fd1;color:#fff;font-size:14px;font-weight:800}html.gm-snd .sn-n.z{display:none}html.gm-snd .rc-bar{display:flex;gap:10px}html.gm-snd .rc-go{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:10px;height:56px;border-radius:16px;background-image:linear-gradient(#6d4fd1,#6d4fd1);color:#fff!important;font-size:16.5px;font-weight:800;text-decoration:none!important}html.gm-snd .rc-go svg{width:24px;height:24px}html.gm-snd.gm-snd .page-content a.rc-go.rc-go.rc-go.rc-go,html.gm-snd.gm-snd .page-content a.rc-go.rc-go.rc-go.rc-go span{color:#fff!important;-webkit-text-fill-color:#fff!important;opacity:1!important}html.gm-snd.gm-snd .page-content a.sn-chat.sn-chat.sn-chat.sn-chat{color:#6d4fd1!important}html.gm-snd .rc-more{flex:none;width:58px;height:56px;border-radius:16px;border:1px solid #d9d0f5;background-image:linear-gradient(#fff,#fff);color:#6d4fd1;font-size:22px;font-weight:800;letter-spacing:1px;line-height:1;cursor:pointer}html.gm-snd #blogs.o-cards td:nth-child(7)>.o-acts{display:none!important}#gm-sheet{position:fixed;inset:0;z-index:99995;display:flex;flex-direction:column;justify-content:flex-end;background:rgba(20,16,40,.38);-webkit-tap-highlight-color:transparent}#gm-sheet .sh-p{max-height:86vh;overflow:auto;padding:10px 18px calc(22px + env(safe-area-inset-bottom));border-radius:28px 28px 0 0;background:#fff;box-shadow:0 -10px 30px rgba(30,20,60,.18)}#gm-sheet .sh-h{width:44px;height:5px;margin:0 auto 14px;border-radius:3px;background:#cfc6ef}#gm-sheet .sh-t{margin:0 2px 12px;font-size:26px;font-weight:800;color:#14121f}#gm-sheet .sh-s{margin:-6px 2px 12px;font-size:14px;color:#5a5470}#gm-sheet .sh-i{display:flex;align-items:center;gap:14px;width:100%;min-height:50px;margin:0 0 9px;padding:8px 16px;box-sizing:border-box;border:1.5px solid #d9d0f5;border-radius:12px;background:#fff;color:#14121f;font-size:17px;font-weight:600;font-family:inherit;text-align:left;cursor:pointer}#gm-sheet .sh-i svg{width:26px;height:26px;flex:none;color:#14121f}#gm-sheet .sh-i.red{color:#d32f2f}#gm-sheet .sh-i.red svg{color:#d32f2f}#gm-sheet .sh-i.grn{color:#2e7d32}#gm-sheet .sh-i.grn svg{color:#2e7d32}#gm-sheet .sh-i small{display:block;margin-top:2px;font-size:13px;font-weight:500;color:#5a5470}#gm-sheet .sh-e{padding:10px 2px 16px;font-size:15px;color:#5a5470}#gm-sheet .sh-i>span{flex:1;min-width:0;text-align:left}#gm-sheet .sh-i .sh-eye{flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:10px;background:#f3effd;color:#4b34c9}#gm-sheet .sh-i .sh-eye svg{color:#4b34c9}#gm-sheet .sh-m{margin:0 0 9px;padding:10px 14px;border-radius:12px;background:#f6f3fd;font-size:15px;line-height:1.45;color:#14121f;white-space:pre-wrap;word-break:break-word}#gm-sheet .sh-m b{display:block;margin-bottom:3px;font-size:13px;font-weight:600;color:#5a5470;white-space:normal}#gm-sheet .sh-m.me{background:#eaf6ec}#gm-sheet .sh-m img{display:block;max-width:100%;max-height:320px;margin-top:8px;border-radius:10px}#gm-sheet .sh-s .sh-more{border:0;background:#efeaf9;color:#6d4fd1;font:inherit;font-weight:800;border-radius:8px;padding:0 8px;margin-left:4px;cursor:pointer}#gm-sheet .sh-new select.sh-sel{width:100%;box-sizing:border-box;padding:12px 14px;border:1px solid #ddd6f3;border-radius:12px;background:#fff;font:inherit;font-size:16px;margin:0 0 10px}#gm-sheet .sh-new .sh-urg{display:flex;align-items:center;gap:8px;margin:8px 0 2px;font-weight:700;color:#b45309}#gm-sheet .sh-new .sh-urg input{width:20px;height:20px}#gm-sheet .sh-ok{color:#15803d!important;font-weight:700}#gm-sheet .sh-f{margin:4px 0 6px}#gm-sheet .sh-f textarea{display:block;width:100%;min-height:74px;box-sizing:border-box;padding:10px 12px;border:1.5px solid #d9d0f5;border-radius:12px;background:#fff;color:#14121f;font:inherit;font-size:16px;resize:vertical}#gm-sheet .sh-f textarea:focus{outline:2px solid #6d55e0;outline-offset:1px}#gm-sheet .sh-r{display:flex;flex-wrap:wrap;gap:8px;margin:9px 0 4px}#gm-sheet .sh-r button{flex:1 1 auto;min-height:44px;padding:8px 14px;border:1.5px solid #d9d0f5;border-radius:12px;background:#fff;color:#14121f;font:inherit;font-size:15px;font-weight:700;cursor:pointer}#gm-sheet .sh-r button.go{flex:2 1 100%;border-color:#4b34c9;background:#4b34c9;color:#fff}#gm-sheet .sh-r button.on{border-color:#2e7d32;background:#eaf6ec;color:#1b5e20}#gm-sheet .sh-r button:disabled{opacity:.55;cursor:default}#gm-sheet .sh-k{margin:10px 2px 2px;font-size:13px;font-weight:700;color:#5a5470}#gm-sheet .sh-w{margin:6px 2px 0;font-size:14px;color:#b3261e}html.gm-snd-d #blogs{display:block!important;width:100%!important;border:0!important;margin:0!important;white-space:normal!important}html.gm-snd-d #blogs thead{display:none!important}html.gm-snd-d #blogs tbody{display:block!important;border:0!important}html.gm-snd-d #blogs tbody tr{display:grid!important;grid-template-columns:150px minmax(150px,220px) minmax(230px,1fr) auto;grid-template-areas:"num user stock status" "act act act act";align-items:center;padding:16px 10px!important;border:1px solid #e6e1f0!important;border-radius:20px!important;background:#fff!important;box-shadow:0 1px 2px rgba(30,20,60,.04)!important;margin-bottom:14px!important;cursor:default!important}html.gm-snd-d #blogs tbody tr.o-done{background:#f1faef!important;border-color:#bfe3c6!important}html.gm-snd-d #blogs tbody tr.child{display:none!important}html.gm-snd-d #blogs tbody td{display:block!important;width:auto!important;min-width:0!important;padding:6px 18px!important;border:0!important;background:transparent!important;background-image:none!important;box-shadow:none!important;white-space:normal!important;vertical-align:middle}html.gm-snd-d #blogs tbody td:nth-child(1),html.gm-snd-d #blogs tbody td:nth-child(6){display:none!important}html.gm-snd-d #blogs tbody td:nth-child(2){grid-area:num;padding-left:14px!important}html.gm-snd-d #blogs tbody td:nth-child(4){grid-area:user;border-left:1px solid #eeeaf4!important}html.gm-snd-d #blogs tbody td:nth-child(3){grid-area:stock;border-left:1px solid #eeeaf4!important;font-size:14px}html.gm-snd-d #blogs tbody td:nth-child(5){grid-area:status;border-left:1px solid #eeeaf4!important;text-align:center}html.gm-snd-d #blogs tbody td:nth-child(7){grid-area:act;display:flex!important;align-items:center;justify-content:flex-end;gap:10px;margin-top:12px;padding-top:14px!important;border-top:1px solid #eeeaf4!important}html.gm-snd-d #blogs tbody td.dataTables_empty{display:block!important;grid-column:1/-1;text-align:center;color:#7a7386}html.gm-snd-d #blogs td:nth-child(5)>.badge,html.gm-snd-d #blogs td:nth-child(7)>.o-acts,html.gm-snd-d #blogs td:nth-child(4)>.o-addr,html.gm-snd-d #blogs td:nth-child(4)>.o-type{display:none!important}html.gm-snd-d #blogs .o-num{font-size:22px!important;font-weight:800!important;line-height:1.15;color:#14121f}html.gm-snd-d #blogs .o-num::before{content:"#"}html.gm-snd-d #blogs .o-dt{display:block;margin-top:4px;font-size:13.5px!important;color:#5a5470}html.gm-snd-d #blogs td:nth-child(4)>.o-name{display:block!important;font-size:17px!important;font-weight:800!important;color:#14121f!important;line-height:1.25;overflow-wrap:anywhere}html.gm-snd-d #blogs td:nth-child(4)>.o-tel{display:inline-block!important;margin-top:4px;font-size:16px!important;font-weight:700!important;color:#6d4fd1!important;text-decoration:none!important}html.gm-snd-d .rc-rt b{font-size:15.5px}html.gm-snd-d .sn-row{margin:0;flex:none}html.gm-snd-d .sn-b{height:50px}html.gm-snd-d .sn-iss{flex:none;flex-direction:row-reverse}html.gm-snd-d .rc-bar{flex:none}html.gm-snd-d .rc-go{flex:none;height:50px;padding:0 20px;font-size:15.5px;white-space:nowrap}html.gm-snd-d .rc-more{width:52px;height:50px}@media(min-width:1720px){html.gm-snd-d #blogs tbody tr{grid-template-columns:150px minmax(150px,210px) minmax(200px,1fr) auto auto;grid-template-areas:"num user stock status act"}html.gm-snd-d #blogs tbody td:nth-child(7){min-width:max-content;margin-top:0;padding-top:6px!important;border-top:0!important;border-left:1px solid #eeeaf4!important}html.gm-snd-d .sn-iss span:last-child{white-space:normal;max-width:108px;line-height:1.2;text-align:center}}html.gm-snd-d #blogs_wrapper>.row:first-child>div{flex:0 0 100%!important;max-width:100%!important;width:100%!important}html.gm-snd-d #blogs_filter{display:flex!important;align-items:center;gap:14px;margin:0 0 18px!important}html.gm-snd-d #blogs_filter label{flex:1 1 auto;width:auto!important}html.gm-snd-d .sn-flt{flex:none;display:inline-flex;align-items:center;gap:10px;height:52px;padding:0 18px;border:1px solid #e3def0;border-radius:16px;background:#fff;color:#1f1a33;font-size:16px;font-weight:600;font-family:inherit;cursor:pointer}html.gm-snd-d .sn-flt svg{width:22px;height:22px;flex:none}html.gm-snd-d .sn-flt svg:last-child{width:18px;height:18px;margin-left:26px;transition:transform .15s}html.gm-snd-d.gm-snd-fo .sn-flt{border-color:#6d4fd1}html.gm-snd-d.gm-snd-fo .sn-flt svg:last-child{transform:rotate(180deg)}html.gm-snd-d:not(.gm-snd-fo) .gm-snd-frow{display:none!important}html.gm-snd-d .gm-snd-frow{background:#fff;border:1px solid #e6e1f0;border-radius:16px;padding:14px 8px;margin:0 0 14px!important}html.gm-snd-d .gm-snd-frow .select2-container{width:100%!important}html.gm-snd-d #gm-sheet{justify-content:center;align-items:center}html.gm-snd-d #gm-sheet .sh-p{width:480px;max-width:92vw;max-height:84vh;border-radius:24px;padding:22px 22px 14px}html.gm-snd-d #gm-sheet .sh-h{display:none}html.gm-snd:not(.gm-snd-d) #blogs:not(.o-cards){display:none!important}html.gm-snd .page-title-box h4.sn-h-o{display:none!important}html.gm-snd .page-content .card.gm-ol-card{background:transparent!important;border:0!important;box-shadow:none!important}html.gm-snd .page-content .card.gm-ol-card>.card-body{padding:0!important}html.gm-snd .sn-dlv{margin:12px 0 0;padding:12px 14px;border-radius:14px;background:#eef3ff;border:1px solid #c9d8fb;display:flex;flex-direction:column;gap:4px}html.gm-snd .sn-dlv.done{background:#f1faef;border-color:#bfe3c6}html.gm-snd .sn-dh{display:flex;align-items:center;gap:8px;color:#1d4ed8;font-weight:800;font-size:14px}html.gm-snd .sn-dh svg{width:20px;height:20px;flex:none}html.gm-snd .sn-dn{font-size:16px;font-weight:800;color:#14121f;line-height:1.35}html.gm-snd .sn-dw{font-size:12.5px;color:#4a5578}html.gm-snd .sn-dok{display:flex;align-items:center;gap:8px;margin-top:4px;color:#1b5e20;font-weight:800}html.gm-snd .sn-dok svg{width:18px;height:18px;flex:none}html.gm-snd .page-content a.sn-map{display:inline-flex;align-items:center;gap:6px;margin-top:6px;color:#1d4ed8!important;font-weight:800;text-decoration:none!important}html.gm-snd .sn-map .rc-pin{width:16px;height:20px;margin:0;color:#1d4ed8}html.gm-snd .page-content button.sn-dlvb{background:#1d4ed8!important;background-image:none!important;border-color:#1d4ed8!important;color:#fff!important}html.gm-snd .sn-dlvb svg{width:20px;height:20px}#gm-sheet .dl-list .sh-i input,#gm-sheet .dl-ok input{width:24px;height:24px;flex:none;accent-color:#4b34c9}#gm-sheet .sh-i.on{border-color:#4b34c9;background:#f3effd}#gm-sheet .dl-nd{border-style:dashed}#gm-sheet .dl-ph{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 8px}#gm-sheet .dl-th{position:relative;width:72px;height:72px;border:0;border-radius:12px;background:#eee center/cover no-repeat;cursor:pointer}#gm-sheet .dl-th span{position:absolute;top:2px;right:2px;width:22px;height:22px;border-radius:50%;background:rgba(0,0,0,.6);color:#fff;font-size:15px;line-height:22px;text-align:center}html.gm-snd .sn-dlv[role=button]{cursor:pointer}html.gm-snd .sn-dmore{margin-top:6px;color:#1b5e20;font-weight:800;font-size:14px}#gm-sheet .dl-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin:6px 0 10px}#gm-sheet .dl-gal a{display:block;aspect-ratio:1;border-radius:12px;overflow:hidden;background:#eee}#gm-sheet .dl-gal img{width:100%;height:100%;object-fit:cover;display:block}#gm-sheet .sh-p{position:relative}#gm-sheet .dl-x{position:absolute;top:12px;right:12px;width:44px;height:44px;display:flex;align-items:center;justify-content:center;border:0;border-radius:50%;background:#f1eef9;color:#14121f;cursor:pointer}#gm-sheet .dl-x svg{width:22px;height:22px}#gm-sheet .sh-p>.sh-t{padding-right:52px}#gm-sheet .dl-add{display:flex;align-items:center;justify-content:center;min-height:50px;margin:0 0 10px;border:2px dashed #b9a8ef;border-radius:12px;color:#6d4fd1;font-weight:800;cursor:pointer}</style>
@endverbatim
@endif

    <div class="page-content">
        <div class="container-fluid">

            <!-- start page title -->
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18{{ $gmRecvT ? ' rc-h-d' : ($gmSend ? ' sn-h-o' : '') }}">შეკვეთები</h4>
@if($gmSend)
                        <h4 class="mb-sm-0 font-size-18">შეკვეთის აგროვება</h4>
                        {{-- 2026-12-25 (Claude): აგროვების სტატისტიკის პატარა ნაწილი --}}
                        <script src="/gm-pick-mini.js?v=1" defer></script>
                        {{-- 2026-12-25 (Claude): მძღოლის გასვლის დასრულება („დავბრუნდი, მანქანა ჩავაბარე“) --}}
                        <script src="/gm-trip.js?v=1" defer></script>
@endif
@if($gmRecvT)
                        <h4 class="mb-sm-0 font-size-18 rc-h-m">შეკვეთების მიღება</h4>
@endif


                    </div>
                </div>
            </div>
            <!-- end page title -->
            <div class="row">
                <div class="col-12">
                    <div class="card{{ ($gmRecv || $gmSend) ? ' gm-ol-card' : '' }}">
                        <div class="card-body">
                            @if ($message = Session::get('success'))
                                <div class="alert alert-success alert-dismissible fade show" role="alert">
                                    <strong>{{ $message }}</strong>
                                    <button type="button" class="btn-close" data-bs-dismiss="alert"
                                            aria-label="Close"></button>
                                </div>
                            @endif
							@if(currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('საწყობის თანამშრომელი') && \request()->type != 3)
                            <div class="row mb-3{{ $gmSend ? ' gm-snd-frow' : '' }}">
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
@if($gmRecv || $gmSend)
{{-- ტელეფონი: გრძელი ფილტრი თავიდანვე ჩაკეცილია. ადრე მას gm-fix.js კეცავდა გვერდის მზაობიდან 0.4 წამში და მანამდე მთელი ფორმა ჩანდა. აგებულება იგივეა (details.gm-filt). --}}
<script>(function(){var s=document.currentScript;try{var w=window.innerWidth,mob=w?w<768:!!(window.matchMedia&&window.matchMedia('(max-width: 767px)').matches),r=s&&s.previousElementSibling;if(mob&&r&&r.classList.contains('row')&&!r.parentNode.classList.contains('gm-filt')){var n=0,i;for(i=0;i<r.children.length;i++){if(r.children[i].classList.contains('form-group'))n++}if(n>=5){var d=document.createElement('details');d.className='gm-filt';var m=document.createElement('summary');m.textContent='ფილტრი';d.appendChild(m);r.parentNode.insertBefore(d,r);d.appendChild(r)}}}catch(e){}try{s.parentNode.removeChild(s)}catch(e){}})();</script>
@endif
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
<script>window.gmHistUrl = '{{ route('admin.orders.delivery.history', ['order' => '__ID__']) }}';</script>
<script src="{{ asset('gm-hist.js') }}?v=2" defer></script>
    <!-- Required datatable js -->
    <script src="{{ asset('admin/libs/datatables.net/js/jquery.dataTables.min.js') }}"></script>
    <script src="{{ asset('admin/libs/datatables.net-bs4/js/dataTables.bootstrap4.min.js') }}"></script>
@if(!$gmRecv && !$gmSend)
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

@if(!$gmRecv && !$gmSend)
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
            var gmSnd = {{ $gmSend ? 'true' : 'false' }}, gmSndAfter = null;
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
var bd=td[4].querySelector('.badge');var dj=null;try{var de=td[6].querySelector('.o-dlv');dj=de?JSON.parse(de.getAttribute('data-j')||'null'):null}catch(x){}
if(bd){var t=(bd.textContent||'').trim(),k=bd.classList.contains('bg-success')||/გამზადებული|მიღებული|დასრულებული/.test(t)?'ok':bd.classList.contains('bg-warning')?'warn':bd.classList.contains('bg-danger')?'bad':'';
if(dj&&dj.at){t='მიტანილი';k='ok'}else if(dj&&dj.dep){t='გზაშია';k='go'}
var sp=document.createElement('span');sp.className='rc-st'+(k?' '+k:'');sp.innerHTML=(k==='ok'?I.ok:'')+'<span>'+esc(t)+'</span>';td[4].appendChild(sp)}
/* მარშრუტი: „გამგზ: X <br> მიმღ: Y“ */
var raw=(td[2].innerText||td[2].textContent||''),a=(raw.match(/გამგზ[^:]*:\s*([^\n]*)/)||[])[1],b=(raw.match(/მიმღ[^:]*:\s*([^\n]*)/)||[])[1];
if(a||b){var keep=document.createElement('div');keep.style.display='none';while(td[2].firstChild)keep.appendChild(td[2].firstChild);
var rt=document.createElement('div');rt.className='rc-rt';
rt.innerHTML=(a?'<span class="rc-dot"></span><div><small>გამგზავნი საწყობი</small><b>'+esc(a.trim())+'</b></div>':'')+(b?I.pin+'<div><small>მიმღები საწყობი</small><b>'+esc(b.trim())+'</b></div>':'');
if(!(a&&b))rt.className+=' rc-one';td[2].appendChild(rt);td[2].appendChild(keep)}
/* 2026-12-13: მძღოლი და გასვლა/მიტანა მიმღების ბარათზე */
if(dj&&(dj.dep||dj.at)){var dl=document.createElement('div');dl.className='rc-dl'+(dj.at?' ok':'');dl.textContent=dj.at?('მიტანილია '+dj.at+(dj.ab?' · '+dj.ab:'')):((dj.nd?'მძღოლის გარეშე':(dj.d||[]).join(', '))+' · გავიდა '+dj.dep);var rh=td[2].querySelector('.rc-rt');if(rh&&rh.parentNode)rh.parentNode.insertBefore(dl,rh.nextSibling);else td[2].appendChild(dl)}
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
@if($gmSend)
            // „შეკვეთის აგროვება" (ტელეფონი და კომპიუტერი): ბარათი სრულდება სიის დახატვისთანავე (იგივე კოდი, რაც ადრე gm-fix.js-ში იყო).
            if (gmSnd) {
window.gmDlv = {people: '{{ route('admin.orders.delivery.people', ['order' => '__ID__']) }}', write: '{{ route('admin.orders.delivery.write') }}', done: '{{ route('admin.orders.delivery.done') }}', details: '{{ route('admin.orders.delivery.details', ['order' => '__ID__']) }}', mine: '{{ route('admin.orders.delivery.mine') }}', depart: '{{ route('admin.orders.delivery.depart') }}', csrf: '{{ csrf_token() }}'};
@verbatim
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function sv(p,w){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(w||2)+'" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
var I={ok:sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>',3),
pin:'<svg class="rc-pin" viewBox="0 0 22 26" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><path d="M11 24s8-7.2 8-13a8 8 0 1 0-16 0c0 5.8 8 13 8 13z" fill="#fff"/><circle cx="11" cy="11" r="2.6" fill="currentColor" stroke="none"/></svg>',
sms:sv('<path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.2A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/>'),
box:sv('<path d="M12 3 4 7v9l8 4"/><path d="M4 7l8 4 8-4-8-4"/><path d="M12 11v9"/><path d="M20 7v5"/><path d="m15.5 17.5 2 2 3.5-4"/>',1.9),
eye:sv('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
pdf:'<svg viewBox="0 0 24 24"><path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="currentColor"/><path d="M14 2v5h5" fill="none" stroke="#fff" stroke-width="1.4"/><text x="11.5" y="18" fill="#fff" font-size="5.6" font-weight="800" text-anchor="middle" font-family="Arial,sans-serif">PDF</text></svg>',
xls:sv('<path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path d="M14 2v5h5"/><path d="m9 12 5 6M14 12l-5 6"/>',1.8),
edit:sv('<path d="M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z"/>'),
copy:sv('<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>'),
check:sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>',2.6),trash:sv('<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>'),
x:sv('<path d="M6 6l12 12M18 6 6 18"/>',2.4),doc:sv('<path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path d="M14 2v5h5M8 13h8M8 17h6"/>'),
plus:sv('<path d="M12 5v14M5 12h14"/>',2.4),iss:sv('<path d="M5 3h14v18l-7-4-7 4z"/>')};
/* მოქმედებების სახელები და რიგი — როგორც დიზაინშია */
var NAME={'დათვალიერება':'ნახვა','ინვოისი საწყობისთვის':'საწყობის ინვოისი','კოპირება - აღწერის გარეშე':'ახალი აღწერის გარეშე','კოპირება - აღწერით':'ახალი აღწერით'};
var ORDER=['დათვალიერება','ინვოისი','ინვოისი საწყობისთვის','საკურიერო სტიკერი','ექსელი','რედაქტირება','ახალი რედაქტირება','კოპირება - აღწერის გარეშე','კოპირება - აღწერით'];
function ttl(a){return ((a.getAttribute('title')||a.getAttribute('data-bs-original-title')||a.getAttribute('data-original-title')||a.textContent||'')+'').replace(/\s+/g,' ').trim()}
function icon(t,a){var h=a.innerHTML||'';if(/დათვალ/.test(t)||/fa-eye/.test(h))return I.eye;if(/ექსელ/.test(t)||/excel/.test(h))return I.xls;if(/ინვოის|სტიკერ/.test(t)||/pdf/.test(h))return I.pdf;if(/კოპირ/.test(t)||/fa-copy/.test(h))return I.copy;if(/რედაქტ/.test(t)||/fa-edit/.test(h))return I.edit;if(/წაშლ/.test(t)||/trash/.test(h))return I.trash;if(/გაუქმ/.test(t)||/fa-times/.test(h))return I.x;if(/fa-check/.test(h))return I.check;return I.doc}
/* ქვემოდან ამომავალი სია */
function sheet(title,sub,items,empty){var old=document.getElementById('gm-sheet');if(old)old.remove();
var o=document.createElement('div');o.id='gm-sheet';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
var p=document.createElement('div');p.className='sh-p';p.innerHTML='<div class="sh-h"></div><div class="sh-t">'+esc(title)+'</div>'+(sub?'<div class="sh-s">'+esc(sub)+'</div>':'')+(items.length?'':'<div class="sh-e">'+esc(empty||'')+'</div>');
items.forEach(function(it){var b=document.createElement('button');b.type='button';b.className='sh-i'+(it.cls?' '+it.cls:'');b.innerHTML=it.icon+'<span>'+esc(it.label)+(it.note?'<small>'+esc(it.note)+'</small>':'')+'</span>'+(it.tail?'<i class="sh-eye" aria-hidden="true">'+it.tail+'</i>':'');
b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();close();setTimeout(it.run,0)});p.appendChild(b)});
o.appendChild(p);
function close(){o.remove();document.removeEventListener('keydown',key,true)}
function key(e){if(e.key==='Escape')close()}
o.addEventListener('click',function(e){if(e.target===o)close()});document.addEventListener('keydown',key,true);
var y0=null;p.addEventListener('touchstart',function(e){y0=p.scrollTop<=0?e.touches[0].clientY:null},{passive:true});
p.addEventListener('touchend',function(e){if(y0!=null&&e.changedTouches[0].clientY-y0>70)close();y0=null},{passive:true});
(document.body||document.documentElement).appendChild(o)}
/* ღია საკითხები, სადაც შეკვეთის ნომერი წერია (იგივე სია, რასაც „ჩატი და საკითხები“ აჩვენებს) */
var ISS={},q=[],run=0;
function issues(num,cb){var c=ISS[num];if(c&&Date.now()-c.at<120000){cb(c.rows);return}q.push([num,cb]);pump()}
function pump(){while(run<2&&q.length){(function(x){run++;fetch('/gm-tickets?q='+encodeURIComponent(x[0]),{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():{rows:[]}}).catch(function(){return null}).then(function(j){run--;
var rows=j&&j.rows?j.rows.filter(function(t){return !(String(t.id)===x[0]&&(String(t.title||'')+String(t.last||'')).indexOf(x[0])<0)}):null;if(rows)ISS[x[0]]={at:Date.now(),rows:rows};x[1](rows);pump()})})(q.shift())}}
/* მიმღები საწყობის ღია საკითხები: ყველა ღია საკითხი ერთხელ იტვირთება და საწყობის მისამართით იფილტრება (2026-12-08) */
var ALL=null,ALLat=0,ALLq=[],ALLb=0;
function allOpen(cb){if(ALL&&Date.now()-ALLat<120000){cb(ALL);return}ALLq.push(cb);if(ALLb)return;ALLb=1;
fetch('/gm-tickets',{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():null}).catch(function(){return null}).then(function(j){ALLb=0;var rows=j&&j.rows?j.rows:null;if(rows){ALL=rows;ALLat=Date.now()}var l=ALLq;ALLq=[];l.forEach(function(f){try{f(rows)}catch(e){}})})}
function nk(x){return String(x==null?'':x).toLowerCase().replace(/[^0-9a-z\u10d0-\u10ff]+/g,'')}
/* 2026-12-08: „N4“ აღარ ემთხვევა „N40“-ს — ნაწილობრივი დამთხვევა მხოლოდ მაშინ, როცა მის შემდეგ ციფრი არ მოდის */
function inn(a,b){var i=a.indexOf(b);while(i>=0){var nx=a.charAt(i+b.length);if(!/[0-9]/.test(nx)&&!(i>0&&/[0-9]/.test(a.charAt(i-1))&&/^[0-9]/.test(b)))return true;i=a.indexOf(b,i+1)}return false}
function same(p,w){p=nk(p);w=nk(w);return !!p&&!!w&&(p===w||(Math.min(p.length,w.length)>=8&&(inn(p,w)||inn(w,p))))}
function hr(name){try{window.name=name}catch(e){}location.href='/hr'}
/* ახალი საკითხი იმავე ფანჯარაში (2026-12-09): ტიპი, სასწრაფო, ტექსტი — /gm-tickets/create; სხვა გვერდზე აღარ გადადის */
var NTYPES=['პროდუქციის მომარაგება / ჰიგიენური','პროგრამული / IT მხარდაჭერა','ფინანსური საკითხი','სარემონტო სამუშაოები','ნივთის ამოცვლა','დაზიანებული ნივთი','ტექნიკური პრობლემა','საწყობის თანამშრომლების საჭიროებები','მომხმარებლის პრეტენზია','შვებულება','დაგვიანება / გაცდენა','ცვლის გადაცვლა','იდეა / განვითარების შეთავაზება','სხვადასხვა'];
function newIssue(num,place,recv){sheet('#'+num+' · ახალი საკითხი',place||'',[],'');
var p=document.querySelector('#gm-sheet .sh-p');if(!p)return;var f=document.createElement('div');f.className='sh-f sh-new';
var k1=document.createElement('div');k1.className='sh-k';k1.textContent='საკითხის ტიპი';
var sel=document.createElement('select');sel.className='sh-sel';sel.setAttribute('aria-label','საკითხის ტიპი');sel.innerHTML='<option value="">აირჩიეთ…</option>'+NTYPES.map(function(x,i){return '<option'+(i===0?' selected':'')+'>'+esc(x)+'</option>'}).join('');
var k2=document.createElement('div');k2.className='sh-k';k2.textContent='აღწერა';
var ta=document.createElement('textarea');ta.setAttribute('aria-label','საკითხის აღწერა');ta.maxLength=4900;ta.placeholder='დაწერეთ, რა მოხდა…';
var ul=document.createElement('label');ul.className='sh-urg';ul.innerHTML='<input type="checkbox"> <span>⚡ სასწრაფო</span>';
var r1=document.createElement('div');r1.className='sh-r';var go=document.createElement('button');go.type='button';go.className='go';go.textContent='საკითხის დარეგისტრირება';r1.appendChild(go);
var w=document.createElement('div');w.className='sh-w';w.setAttribute('role','alert');
[k1,sel,k2,ta,ul,r1,w].forEach(function(x){f.appendChild(x)});p.appendChild(f);
f.addEventListener('click',function(e){e.stopPropagation()});
go.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var ty=sel.value,m=ta.value.trim();
if(!ty){w.textContent='აირჩიეთ საკითხის ტიპი.';sel.focus();return}if(!m){w.textContent='დაწერეთ აღწერა.';ta.focus();return}
go.disabled=true;go.textContent='იგზავნება…';w.textContent='';
var mt=document.querySelector('meta[name="csrf-token"]'),csrf=mt?mt.getAttribute('content'):'';
var tok=csrf?Promise.resolve(csrf):fetch('/gm-tickets/full?id=0',{credentials:'same-origin',cache:'no-store'}).then(function(r){return r.json()}).then(function(j){return j.csrf||''});
tok.then(function(c){var h={'Content-Type':'application/json',Accept:'application/json','X-Requested-With':'XMLHttpRequest'};if(c)h['X-CSRF-TOKEN']=c;
return fetch('/gm-tickets/create',{method:'POST',credentials:'same-origin',headers:h,body:JSON.stringify({type:ty,message:'შეკვეთა #'+num+(place?' ('+place+')':'')+'\n'+m,urgent:ul.querySelector('input').checked,branch:recv||''})})})
.then(function(r){if(!r.ok)throw r.status;return r.json()}).then(function(j){if(!j||!j.ok)throw 0;try{ISS={};ALLat=0}catch(x){}
f.innerHTML='';var ok=document.createElement('div');ok.className='sh-e sh-ok';ok.textContent='საკითხი #'+j.id+' დარეგისტრირდა.'+(j.added?' მიმღები ფილიალის თანამშრომლები დაემატა ('+j.added+').':'');f.appendChild(ok);
var r2=document.createElement('div');r2.className='sh-r';var vb=document.createElement('button');vb.type='button';vb.className='go';vb.textContent='საკითხის ნახვა';vb.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();view({id:j.id,title:ty,statusLabel:'მიმდინარე',place:place||''})});r2.appendChild(vb);f.appendChild(r2);
})
.catch(function(c){go.disabled=false;go.textContent='საკითხის დარეგისტრირება';w.textContent=c===419?'სესია ამოიწურა — გადატვირთეთ გვერდი.':c===422?'შეამოწმეთ ველები.':'ვერ დარეგისტრირდა — სცადეთ ხელახლა.'})});
setTimeout(function(){try{ta.focus()}catch(e){}},50)}
/* საკითხის ნახვა იმავე ფანჯარაში (2026-12-08): იგივე სია-ფანჯარა, შიგნით მიმოწერა; ცარიელ ადგილზე დაჭერით იხურება */
var STL={cancel:'გაუქმებული',pending:'მიმდინარე',preparing:'მუშავდება',done:'შესრულებული',completed:'დასრულებული',show_user:'შენიშვნა'};
function when(x){try{var d=new Date(x);if(isNaN(d))return '';var z=function(n){return (n<10?'0':'')+n};return z(d.getDate())+'.'+z(d.getMonth()+1)+' '+z(d.getHours())+':'+z(d.getMinutes())}catch(e){return ''}}
function view(t){var ttl='#'+t.id+' · '+(t.title||'საკითხი');
sheet(ttl,[t.statusLabel,t.place].filter(Boolean).join(' · ')||'',[{icon:I.sms,label:'პასუხის დაწერა',note:'გაიხსნება საკითხების გვერდი',run:function(){hr('gmdo:issue:'+t.id)}}],'');
var p=document.querySelector('#gm-sheet .sh-p');if(!p)return;var first=p.querySelector('.sh-i');
var ld=document.createElement('div');ld.className='sh-e';ld.textContent='იტვირთება…';p.insertBefore(ld,first);
fetch('/gm-tickets/full?id='+encodeURIComponent(t.id),{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():null}).catch(function(){return null}).then(function(j){
if(!ld.parentNode)return;var it=null;((j&&j.issues)||[]).forEach(function(x){if(String(x.id)===String(t.id))it=x});
if(!it){ld.textContent='საკითხი ვერ ჩაიტვირთა — სცადეთ ხელახლა.';return}
var me=j.me&&j.me.id,sb=p.querySelector('.sh-s');if(sb){var nm=(it.users||[]).map(function(u){return u.name}).filter(Boolean),st0=STL[it.status]||it.status;sb.textContent=[st0,nm.slice(0,4).join(', ')].filter(Boolean).join(' · ');if(nm.length>4){var mo=document.createElement('button');mo.type='button';mo.className='sh-more';mo.textContent=' … +'+(nm.length-4);mo.setAttribute('aria-label','ყველა მონაწილის ჩვენება');mo.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();sb.textContent=[st0,nm.join(', ')].filter(Boolean).join(' · ')});sb.appendChild(mo)}}
var ms=it.messages||[];if(!ms.length){ld.textContent='შეტყობინება არ არის.';return}
ms.forEach(function(m){var d=document.createElement('div');d.className='sh-m'+(m.uid===me?' me':'');
d.innerHTML='<b>'+esc([m.name,m.place,when(m.at)].filter(Boolean).join(' · '))+'</b>'+esc(String(m.text||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').trim())+(m.img?'<img alt="" loading="lazy" src="'+esc(m.img)+'">':'');p.insertBefore(d,first)});
ld.remove();form(it,j.csrf||'')});
function form(it,csrf){if(first)first.remove();var f=document.createElement('div');f.className='sh-f';
var ta=document.createElement('textarea');ta.setAttribute('aria-label','პასუხი');ta.placeholder='დაწერეთ პასუხი…';ta.maxLength=5000;
var r1=document.createElement('div');r1.className='sh-r';var go=document.createElement('button');go.type='button';go.className='go';go.textContent='პასუხის გაგზავნა';r1.appendChild(go);
var k=document.createElement('div');k.className='sh-k';k.textContent='სტატუსი';var r2=document.createElement('div');r2.className='sh-r';var w=document.createElement('div');w.className='sh-w';w.setAttribute('role','alert');
function send(path,body,btn){var all=[].slice.call(f.querySelectorAll('button'));all.forEach(function(b){b.disabled=true});w.textContent='';var h={'Content-Type':'application/json',Accept:'application/json','X-Requested-With':'XMLHttpRequest'};if(csrf)h['X-CSRF-TOKEN']=csrf;
fetch('/gm-tickets/'+it.id+'/'+path,{method:'POST',credentials:'same-origin',headers:h,body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw r.status;return r.json()}).then(function(){try{ISS={};ALLat=0}catch(e){}view(t)})
.catch(function(c){all.forEach(function(b){b.disabled=false});w.textContent=c===403?'ამ საკითხზე მოქმედების უფლება არ გაქვთ.':'ვერ შესრულდა — სცადეთ ხელახლა.'})}
go.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var m=ta.value.trim();if(!m){w.textContent='ჯერ დაწერეთ პასუხი.';ta.focus();return}send('message',{message:m},go)});
[['pending','მიმდინარე'],['done','შესრულებული'],['completed','დასრულებული'],['cancel','გაუქმებული']].forEach(function(x){var b=document.createElement('button');b.type='button';b.textContent=x[1];if(it.status===x[0]){b.className='on';b.setAttribute('aria-pressed','true')}
b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(it.status===x[0])return;send('status',{status:x[0]},b)});r2.appendChild(b)});
f.appendChild(ta);f.appendChild(r1);f.appendChild(k);f.appendChild(r2);f.appendChild(w);p.appendChild(f);try{p.scrollTop=p.scrollHeight}catch(e){}}}
/* 2026-12-12: გაწერა (ვის მიაქვს) და მიტანა — ბარათზე */
var DL=window.gmDlv||{};
function dlvHdr(){var h={Accept:'application/json','X-Requested-With':'XMLHttpRequest'};if(DL.csrf)h['X-CSRF-TOKEN']=DL.csrf;return h}
function dlvReload(){try{$('#blogs').DataTable().ajax.reload(null,false)}catch(e){location.reload()}}
function dlvSheet(build){var old=document.getElementById('gm-sheet');if(old)old.remove();
var o=document.createElement('div');o.id='gm-sheet';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
var p=document.createElement('div');p.className='sh-p';p.innerHTML='<div class="sh-h"></div>';o.appendChild(p);
function close(){o.remove();document.removeEventListener('keydown',key,true)}
var xb=document.createElement('button');xb.type='button';xb.className='dl-x';xb.setAttribute('aria-label','დახურვა');xb.innerHTML=I.x;xb.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();close()});p.appendChild(xb);
function key(e){if(e.key==='Escape')close()}
o.addEventListener('click',function(e){if(e.target===o)close()});document.addEventListener('keydown',key,true);
p.addEventListener('click',function(e){e.stopPropagation()});
document.body.appendChild(o);build(p,close);return o}
var TRK=sv('<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>');
/* გაწერა: ვის მიაქვს */
function dlvWrite(id,num,from,to){dlvSheet(function(p,close){
p.insertAdjacentHTML('beforeend','<div class="sh-t">შეკვეთის გაწერა</div><div class="sh-s">'+esc('#'+num+(from||to?' · '+(from||'')+' → '+(to||''):''))+'</div><div class="sh-k">ვინ მიაქვს? მონიშნე ერთი ან რამდენიმე</div><div class="dl-list"><div class="sh-e">იტვირთება…</div></div>');
var list=p.querySelector('.dl-list'),w=document.createElement('div');w.className='sh-w';w.setAttribute('role','alert');
var r=document.createElement('div');r.className='sh-r';var go=document.createElement('button');go.type='button';go.className='go';go.textContent='გაწერე';go.disabled=true;r.appendChild(go);p.appendChild(r);p.appendChild(w);
var nd=null;
function count(){var n=[].filter.call(list.querySelectorAll('input[data-u]'),function(x){return x.checked}).length,none=nd&&nd.checked;
[].forEach.call(list.querySelectorAll('label.sh-i'),function(l){l.classList.toggle('on',l.querySelector('input').checked)});
go.disabled=!(n||none);go.textContent=none?'გაწერე · მძღოლის გარეშე':(n?'გაწერე · '+n+' მძღოლი':'გაწერე')}
fetch(String(DL.people||'').replace('__ID__',id),{credentials:'same-origin',headers:dlvHdr(),cache:'no-store'}).then(function(x){if(!x.ok)throw x.status;return x.json()}).then(function(j){
list.innerHTML='';(j.people||[]).forEach(function(u){var l=document.createElement('label');l.className='sh-i';l.innerHTML='<span>'+esc(u.name)+'</span><input type="checkbox" data-u="'+u.id+'" aria-label="'+esc(u.name)+'">';list.appendChild(l);
l.querySelector('input').addEventListener('change',function(){if(this.checked&&nd)nd.checked=false;count()})});
if(!(j.people||[]).length)list.insertAdjacentHTML('beforeend','<div class="sh-e">გამგზავნ საწყობს თანამშრომელი არ ჰყავს.</div>');
var l=document.createElement('label');l.className='sh-i dl-nd';l.innerHTML='<span>მძღოლის გარეშე<small>გაიწერება მძღოლის მონიშვნის გარეშე</small></span><input type="checkbox" aria-label="მძღოლის გარეშე">';list.appendChild(l);
nd=l.querySelector('input');nd.addEventListener('change',function(){if(this.checked)[].forEach.call(list.querySelectorAll('input[data-u]'),function(x){x.checked=false});count()});count()
}).catch(function(c){list.innerHTML='';w.textContent=c===403?'გაწერის უფლება არ გაქვთ.':'სია ვერ ჩაიტვირთა — სცადეთ ხელახლა.'});
go.addEventListener('click',function(e){e.preventDefault();var fd=new FormData();fd.append('order_id',id);
[].forEach.call(list.querySelectorAll('input[data-u]'),function(x){if(x.checked)fd.append('user_ids[]',x.getAttribute('data-u'))});if(nd&&nd.checked)fd.append('no_driver','1');
go.disabled=true;go.textContent='ინახება…';w.textContent='';
fetch(DL.write,{method:'POST',credentials:'same-origin',headers:dlvHdr(),body:fd}).then(function(x){return x.json().catch(function(){return {}}).then(function(j){if(!x.ok||!j.ok)throw (j&&(j.msg||j.message))||'ვერ შეინახა — სცადეთ ხელახლა.';return j})})
.then(function(){close();dlvReload()}).catch(function(m){w.textContent=typeof m==='string'?m:'ვერ შეინახა — სცადეთ ხელახლა.';count()})})})}
/* ფოტოს შემცირება (1600 px, JPEG) */
function dlvShrink(f){return new Promise(function(res){if(!/^image\//.test(f.type)){res(f);return}var u=URL.createObjectURL(f),im=new Image();
im.onload=function(){try{var k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
c.toBlob(function(b){res(b?new File([b],(f.name||'photo').replace(/\.[^.]+$/,'')+'.jpg',{type:'image/jpeg'}):f)},'image/jpeg',.85)}catch(e){res(f)}};im.onerror=function(){URL.revokeObjectURL(u);res(f)};im.src=u})}
/* მიტანის დასტური */
function dlvDone(d,num,to){dlvSheet(function(p,close){
p.insertAdjacentHTML('beforeend','<div class="sh-t">მიტანის დასტური</div><div class="sh-s">'+esc('#'+num+(to?' → '+to:''))+'</div>'
+'<div class="sh-m"><b>მძღოლი</b>'+esc(d.nd?'მძღოლის გარეშე':(d.d||[]).join(', '))+'</div><div class="sh-m"><b>გაიწერა</b>'+esc(d.w+(d.wb?' · '+d.wb:''))+'</div>'
+'<div class="sh-k">ფოტო ობიექტზე (მინიმუმ 1, მაქსიმუმ 5)</div><div class="dl-ph"></div><label class="dl-add"><input type="file" accept="image/*" multiple hidden><span>+ ფოტოს დამატება</span></label>'
+'<div class="sh-f"><textarea class="dl-cm" maxlength="1000" placeholder="კომენტარი (არასავალდებულო)" aria-label="კომენტარი"></textarea></div>');
var files=[],ph=p.querySelector('.dl-ph'),inp=p.querySelector('.dl-add input'),cm=p.querySelector('.dl-cm');
var r=document.createElement('div');r.className='sh-r';var go=document.createElement('button');go.type='button';go.className='go';go.textContent='დადასტურება';r.appendChild(go);p.appendChild(r);
var w=document.createElement('div');w.className='sh-w';w.setAttribute('role','alert');p.appendChild(w);
function draw(){ph.innerHTML='';files.forEach(function(f,i){var b=document.createElement('button');b.type='button';b.className='dl-th';b.setAttribute('aria-label','ფოტოს წაშლა');var u=URL.createObjectURL(f);b.style.backgroundImage='url('+u+')';b.innerHTML='<span>×</span>';
b.addEventListener('click',function(){files.splice(i,1);draw()});ph.appendChild(b)});p.querySelector('.dl-add').style.display=files.length>=5?'none':'';go.textContent=files.length?'დადასტურება · '+files.length+' ფოტო':'დადასტურება'}
inp.addEventListener('change',function(){w.textContent='';var l=[].slice.call(inp.files||[]).slice(0,5-files.length);inp.value='';Promise.all(l.map(dlvShrink)).then(function(a){files=files.concat(a).slice(0,5);draw()})});
go.addEventListener('click',function(e){e.preventDefault();w.textContent='';
if(!files.length){w.textContent='ატვირთე მინიმუმ ერთი ფოტო.';return}
var fd=new FormData();fd.append('order_id',d.id);files.forEach(function(f){fd.append('photos[]',f)});if(cm&&cm.value.trim())fd.append('comment',cm.value.trim());go.disabled=true;go.textContent='იგზავნება…';
fetch(DL.done,{method:'POST',credentials:'same-origin',headers:dlvHdr(),body:fd}).then(function(x){return x.json().catch(function(){return {}}).then(function(j){if(!x.ok||!j.ok)throw (j&&(j.msg||j.message))||'ვერ შეინახა — სცადეთ ხელახლა.';return j})})
.then(function(){close();dlvReload()}).catch(function(m){go.disabled=false;go.textContent=files.length?'დადასტურება · '+files.length+' ფოტო':'დადასტურება';w.textContent=typeof m==='string'?m:'ვერ შეინახა — სცადეთ ხელახლა.'})})})}
/* მიტანის დეტალები */
function dlvInfo(id){dlvSheet(function(p,close){p.insertAdjacentHTML('beforeend','<div class="sh-t">მიტანის დეტალები</div><div class="dl-inf"><div class="sh-e">იტვირთება…</div></div>');var box=p.querySelector('.dl-inf');
fetch(String(DL.details||'').replace('__ID__',id),{credentials:'same-origin',headers:dlvHdr(),cache:'no-store'}).then(function(x){if(!x.ok)throw x.status;return x.json()}).then(function(j){
var h='<div class="sh-s">'+esc('#'+(j.num||'')+(j.from||j.to?' · '+(j.from||'')+' → '+(j.to||''):''))+'</div>';
h+='<div class="sh-m"><b>მძღოლი</b>'+esc(j.nd?'მძღოლის გარეშე':(j.drivers||[]).join(', '))+'</div>';
h+='<div class="sh-m"><b>გაიწერა</b>'+esc((j.w||'')+(j.wb?' · '+j.wb:''))+'</div>';
if(j.dep)h+='<div class="sh-m"><b>გავიდა</b>'+esc(j.dep+(j.depb?' · '+j.depb:''))+'</div>';
h+='<div class="sh-m me"><b>მიიტანა</b>'+esc((j.at||'')+(j.ab?' · '+j.ab:''))+'</div>';
if(j.comment)h+='<div class="sh-m"><b>კომენტარი</b>'+esc(j.comment)+'</div>';
h+='<div class="sh-k">ფოტოები ('+((j.photos||[]).length)+')</div><div class="dl-gal">'+(j.photos||[]).map(function(u){return '<a href="'+esc(u)+'" target="_blank" rel="noopener"><img src="'+esc(u)+'" alt="მიტანის ფოტო" loading="lazy"></a>'}).join('')+'</div>';
box.innerHTML=h}).catch(function(c){box.innerHTML='<div class="sh-w">'+(c===403?'ნახვის უფლება არ გაქვთ.':'ვერ ჩაიტვირთა — სცადეთ ხელახლა.')+'</div>'})})}
/* 2026-12-13: ბარათის მდგომარეობები — გაწერილი (ექსელი, გასვლა) → გზაშია (მიტანა) → მიტანილი */
(function(){if(document.getElementById('gm-dlv13-css'))return;var st=document.createElement('style');st.id='gm-dlv13-css';
st.textContent='.rc-st.go{background-image:linear-gradient(#e3ecff,#e3ecff)!important;color:#1d4ed8!important}'
+'.rc-dl{margin:8px 0 0;padding:9px 12px;border-radius:12px;background:#eef3ff;color:#1d2b55;font-size:13.5px;font-weight:600;line-height:1.4}.rc-dl.ok{background:#f1faef;color:#1b5e20}'
+'.sn-dx{font-size:12.5px;color:#1b5e20;font-weight:700}'
+'html .page-content a.sn-xl,html .page-content a.sn-xl span{border-color:#2e7d32!important;background-image:linear-gradient(#eaf6ec,#eaf6ec)!important;color:#1b5e20!important}'
+'html .page-content button.sn-depb{background:#1d4ed8!important;background-image:none!important;border-color:#1d4ed8!important;color:#fff!important}'
+'#gm-sheet .dl-dep .sh-i small{display:block;margin-top:2px;font-size:12.5px;font-weight:500;color:#4a5578}';
(document.head||document.documentElement).appendChild(st)})();
function dlvData(td){try{var el=td[6].querySelector('.o-dlv');return el?JSON.parse(el.getAttribute('data-j')||'null'):null}catch(e){return null}}
/* გასვლა: მძღოლი ნიშნავს, რომელი შეკვეთებით გადის ახლა */
function dlvDepart(id,num){dlvSheet(function(p,close){
p.insertAdjacentHTML('beforeend','<div class="sh-t">ნამდვილად გადიხარ?</div><div class="sh-s">მონიშნე, რომელი შეკვეთები მიგაქვს ახლა</div><div class="dl-list dl-dep"><div class="sh-e">იტვირთება…</div></div>');
var list=p.querySelector('.dl-dep'),w=document.createElement('div');w.className='sh-w';w.setAttribute('role','alert');
var r=document.createElement('div');r.className='sh-r';var no=document.createElement('button');no.type='button';no.textContent='არა';no.style.flex='1 1 100%';var go=document.createElement('button');go.type='button';go.className='go';go.textContent='კი, გავდივარ';go.disabled=true;r.appendChild(go);r.appendChild(no);p.appendChild(r);p.appendChild(w);
p.insertAdjacentHTML('beforeend','<div class="sh-s" style="margin-top:8px;text-align:center">მოუნიშნავი რჩება „გამზადებულში“ და გავა შემდეგ ჯერზე. მონიშნულებზე ჩაიწერება გასვლის დრო და მიმღები დაინახავს „გზაშია“.</div>');
no.addEventListener('click',function(e){e.preventDefault();close()});
function count(){var n=[].filter.call(list.querySelectorAll('input[data-o]'),function(x){return x.checked}).length;[].forEach.call(list.querySelectorAll('label.sh-i'),function(l){l.classList.toggle('on',l.querySelector('input').checked)});go.disabled=!n;go.textContent=n?'კი, გავდივარ · '+n+' შეკვეთა':'კი, გავდივარ'}
fetch(String(DL.mine||'')+'?order='+encodeURIComponent(id),{credentials:'same-origin',headers:dlvHdr(),cache:'no-store'}).then(function(x){if(!x.ok)throw x.status;return x.json()}).then(function(j){
list.innerHTML='';(j.orders||[]).forEach(function(o){var l=document.createElement('label');l.className='sh-i';l.innerHTML='<span>'+esc(o.to||'')+'<small>#'+esc(o.num)+' · '+esc(o.lines)+' ხაზი</small></span><input type="checkbox" data-o="'+o.id+'" checked aria-label="#'+esc(o.num)+'">';list.appendChild(l);l.querySelector('input').addEventListener('change',count)});
if(!(j.orders||[]).length)list.innerHTML='<div class="sh-e">გასასვლელი შეკვეთა არ არის.</div>';count()
}).catch(function(c){list.innerHTML='';w.textContent=c===403?'უფლება არ გაქვთ.':'სია ვერ ჩაიტვირთა — სცადეთ ხელახლა.'});
go.addEventListener('click',function(e){e.preventDefault();var fd=new FormData();[].forEach.call(list.querySelectorAll('input[data-o]'),function(x){if(x.checked)fd.append('order_ids[]',x.getAttribute('data-o'))});
go.disabled=true;go.textContent='ინახება…';w.textContent='';
fetch(DL.depart,{method:'POST',credentials:'same-origin',headers:dlvHdr(),body:fd}).then(function(x){return x.json().catch(function(){return {}}).then(function(j){if(!x.ok||!j.ok)throw (j&&(j.msg||j.message))||'ვერ შეინახა — სცადეთ ხელახლა.';return j})})
.then(function(){close();dlvReload()}).catch(function(m){w.textContent=typeof m==='string'?m:'ვერ შეინახა — სცადეთ ხელახლა.';count()})})})}
/* ბარათზე: მძღოლი, ექსელი, გასვლა, რუკა, მიტანა */
function dlvCard(td,line,num,b){var d=dlvData(td);if(!d)return;
var box=document.createElement('div');box.className='sn-dlv'+(d.at?' done':'');
var who=d.nd?'მძღოლის გარეშე':(d.d||[]).map(esc).join('<br>');
var h='<div class="sn-dh">'+TRK+'<span>მძღოლი</span></div><div class="sn-dn">'+who+'</div><div class="sn-dw">მიუთითა '+esc(d.w+(d.wb?' · '+d.wb:''))+'</div>';
if(d.xl)h+='<div class="sn-dx">ექსელი ჩამოტვირთა '+esc(d.xl)+'</div>';
if(d.dep)h+='<div class="sn-dw">გავიდა '+esc(d.dep+(d.depb?' · '+d.depb:''))+'</div>';
if(d.at)h+='<div class="sn-dok">'+I.ok+'<span>მიტანილია · '+esc(d.at)+'</span></div>'+(d.ab?'<div class="sn-dw">მიიტანა: '+esc(d.ab)+'</div>':'')+'<div class="sn-dmore">დეტალები და ფოტოები ›</div>';
else if(b)h+='<a class="sn-map" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(b)+'">'+I.pin+'<span>ობიექტი რუკაზე</span></a>';
box.innerHTML=h;
if(d.at&&DL.details){box.setAttribute('role','button');box.tabIndex=0;box.setAttribute('aria-label','მიტანის დეტალები და ფოტოები');
var op=function(e){if(e.target&&e.target.closest&&e.target.closest('a'))return;e.preventDefault();e.stopPropagation();dlvInfo(d.id)};box.addEventListener('click',op);box.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')op(e)})}
td[2].appendChild(box);
var bt=[];
if(!d.at&&d.can){var db=document.createElement('button');db.type='button';db.className='sn-b sn-dlvb';db.innerHTML=I.ok+'<span>მიტანა</span>';
db.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();dlvDone(d,num,b)});bt.push(db)}
if(d.canDep){var gb=document.createElement('button');gb.type='button';gb.className='sn-b sn-depb';gb.innerHTML=TRK+'<span>გასვლა</span>';
gb.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();dlvDepart(d.id,num)});bt.push(gb)}
if(!d.at&&d.xlu){var xb=document.createElement('a');xb.className='sn-b sn-xl';xb.href=d.xlu;xb.target='_blank';xb.rel='noopener';xb.innerHTML='<span>ექსელი</span>';
xb.addEventListener('click',function(e){e.stopPropagation();setTimeout(dlvReload,2500)});if(d.dep)bt.push(xb);else bt.unshift(xb)}
for(var q=bt.length-1;q>=0;q--)line.insertBefore(bt[q],line.firstChild)}
function row(tr){try{
if(tr.getAttribute('data-sn')||tr.children.length<7)return;tr.setAttribute('data-sn','1');
var td=tr.children,nb=td[1].querySelector('.o-num'),num=nb?(nb.textContent||'').trim():'';
/* სტატუსი */
var bd=td[4].querySelector('.badge');if(bd){var t=(bd.textContent||'').trim(),k=bd.classList.contains('bg-success')||/გამზადებული|მიღებული|დასრულებული/.test(t)?'ok':bd.classList.contains('bg-warning')?'warn':bd.classList.contains('bg-danger')?'bad':'';
var dj=dlvData(td);if(dj&&dj.at){t='მიტანილი';k='ok'}else if(dj&&dj.dep){t='გზაშია';k='go'}
var sp=document.createElement('span');sp.className='rc-st'+(k?' '+k:'');sp.innerHTML=(k==='ok'?I.ok:'')+'<span>'+esc(t)+'</span>';td[4].appendChild(sp)}
/* მარშრუტი: „გამგზ: X <br> მიმღ: Y“ */
var raw=(td[2].innerText||td[2].textContent||''),a=((raw.match(/გამგზ[^:]*:\s*([^\n]*)/)||[])[1]||'').split(/\s*მიმღ[^:]*:/)[0].trim(),b=((raw.match(/მიმღ[^:]*:\s*([^\n]*)/)||[])[1]||'').trim();
if(a||b){var keep=document.createElement('div');keep.style.display='none';while(td[2].firstChild)keep.appendChild(td[2].firstChild);
var rt=document.createElement('div');rt.className='rc-rt'+(a&&b?'':' rc-one');
rt.innerHTML=(a?'<span class="rc-dot"></span><div><small>გამგზავნი საწყობი</small><b>'+esc(a)+'</b></div>':'')+(b?I.pin+'<div><small>მიმღები საწყობი</small><b>'+esc(b)+'</b></div>':'');
td[2].appendChild(rt);td[2].appendChild(keep)}
/* ჩატი (მიმღებ საწყობთან) და მიმდინარე საკითხები */
var line=document.createElement('div');line.className='sn-row';
var peer=b||a;if(peer){var ch=document.createElement('a');ch.className='sn-b sn-chat';ch.href='/hr';ch.setAttribute('aria-label','ჩატი — '+peer);ch.innerHTML=I.sms+'<span>ჩატი</span>';
ch.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();hr('gmdo:chatto:'+encodeURIComponent(peer))});line.appendChild(ch)}
if(num){var is=document.createElement('button');is.type='button';is.className='sn-b sn-iss';is.innerHTML='<span class="sn-n z">0</span><span>მიმდინარე საკითხები</span>';line.appendChild(is);
var got=null,gA=null,gB=null;function mix(){var m={},l=[];(gB||[]).concat(gA||[]).forEach(function(t){if(t&&!m[t.id]){m[t.id]=1;l.push(t)}});got=(gA||gB)?l:null;var n=l.length,c=is.querySelector('.sn-n');c.textContent=n>99?'99+':String(n);c.classList.toggle('z',!n)}
issues(num,function(rows){gA=rows;mix()});if(b)allOpen(function(rows){gB=rows?rows.filter(function(t){return same(t.place,b)}):null;mix()});
is.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var list=(got||[]).map(function(t){return {icon:I.iss,label:'#'+t.id+' · '+(t.title||'საკითხი'),note:[t.statusLabel,t.last].filter(Boolean).join(' · '),tail:I.eye,run:function(){view(t)}}});
list.push({icon:I.plus,label:'ახალი საკითხი',cls:'grn',run:function(){newIssue(num,b||a,b)}});
sheet('#'+num+' · საკითხები',got==null?'იტვირთება ან ვერ ჩაიტვირთა — სცადეთ ხელახლა.':(got.length?(b?'მიმღები საწყობის ღია საკითხები და ისინი, სადაც ეს შეკვეთაა ნახსენები':'ღია საკითხები, სადაც ეს შეკვეთაა ნახსენები'):''),list,'')})}
/* მოქმედებები */
var acts=td[6].querySelector('.o-acts'),links=acts?[].slice.call(acts.querySelectorAll('a,button')):[];
var main=links.filter(function(x){return /\/orders\/edit\/\d+/.test(x.getAttribute('href')||'')})[0];
var bar=document.createElement('div');bar.className='rc-bar';
if(main){var go=document.createElement('a');go.className='rc-go';go.href=main.getAttribute('href');go.innerHTML=I.box+'<span>შეკვეთის აგროვება</span>';
go.addEventListener('click',function(){try{var id=(/\/orders\/edit\/(\d+)/.exec(go.getAttribute('href'))||[])[1];if(id&&num){var mp={};try{mp=JSON.parse(localStorage.getItem('gm_ordnum')||'{}')||{}}catch(x){}if(Object.keys(mp).length>40)mp={};mp[id]=num;localStorage.setItem('gm_ordnum',JSON.stringify(mp))}}catch(x){}});bar.appendChild(go)}
if(links.length){var mb=document.createElement('button');mb.type='button';mb.className='rc-more';mb.setAttribute('aria-label','სხვა მოქმედებები');mb.textContent='•••';
mb.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();
var cur=[].slice.call((td[6].querySelector('.o-acts')||document.createElement('i')).querySelectorAll('a,button'));
var items=cur.map(function(x){var t=ttl(x);return {x:x,t:t,i:ORDER.indexOf(t)}}).filter(function(o){return o.t}).sort(function(p,q){return (p.i<0?99:p.i)-(q.i<0?99:q.i)}).map(function(o){
return {icon:icon(o.t,o.x),label:NAME[o.t]||o.t,cls:o.x.classList.contains('btn-danger')?'red':o.x.classList.contains('btn-success')?'grn':'',run:function(){o.x.click()}}});
sheet(num?'#'+num:'მოქმედებები','',items,'მოქმედება არ არის')});bar.appendChild(mb)}
/* „შეკვეთის გაწერა“ ბარათზევე (2026-12-08): იგივე მოქმედება, რაც „•••“ სიაშია */
var fin=links.filter(function(x){return ttl(x)==='შეკვეთის გაწერა'})[0],fid=fin?((/orderCompleted\((\d+)\)/.exec(fin.getAttribute('onclick')||'')||[])[1]):null;
if(fin){var fb2=document.createElement('button');fb2.type='button';fb2.className='sn-b sn-fin';fb2.innerHTML=I.ok+'<span>შეკვეთის გაწერა</span>';
fb2.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var c=[].slice.call((td[6].querySelector('.o-acts')||document.createElement('i')).querySelectorAll('a,button')).filter(function(x){return ttl(x)==='შეკვეთის გაწერა'})[0];if(DL.write&&fid){dlvWrite(fid,num,a,b);return}if(c)c.click()});line.appendChild(fb2)}
try{dlvCard(td,line,num,b)}catch(e){}
if(line.children.length)td[6].insertBefore(line,td[6].firstChild);
td[6].insertBefore(bar,line.parentNode?line.nextSibling:td[6].firstChild);
}catch(e){}}
gmSndAfter=function(){try{var PH=gmPhone;if(!PH){var f=document.getElementById('blogs_filter'),tb=document.getElementById('blogs'),cb=tb&&tb.closest?tb.closest('.card-body'):null,fr=null;if(cb)[].forEach.call(cb.children,function(c){if(!fr&&c.classList&&c.classList.contains('row')&&c.classList.contains('mb-3'))fr=c});if(fr&&!fr.classList.contains('gm-snd-frow'))fr.classList.add('gm-snd-frow');if(f&&fr&&!f.querySelector('.sn-flt')){var fb=document.createElement('button');fb.type='button';fb.className='sn-flt';fb.setAttribute('aria-expanded','false');fb.innerHTML=sv('<path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/>')+'<span>ფილტრი</span>'+sv('<path d="m6 9 6 6 6-6"/>',2.4);fb.addEventListener('click',function(e){e.preventDefault();var on=document.documentElement.classList.toggle('gm-snd-fo');fb.setAttribute('aria-expanded',on?'true':'false')});f.insertBefore(fb,f.firstChild)}}}catch(e){}};
@endverbatim
                gmDtOpts.language = { searchPlaceholder: 'ნომერი ან საწყობი' };
                gmDtOpts.drawCallback = function () { try { [].forEach.call(document.querySelectorAll('#blogs tbody tr'), row); } catch (e) {} };
            }
@endif
            table = $('#blogs').DataTable(gmDtOpts);
            if (gmSndAfter) { gmSndAfter(); }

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
