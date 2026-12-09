@extends('admin.layouts.app')
@push('css')
    <link href="{{ asset('admin/libs/datatables.net-bs4/css/dataTables.bootstrap4.min.css') }}" rel="stylesheet"
          type="text/css"/>
    <link href="{{ asset('admin/libs/datatables.net-buttons-bs4/css/buttons.bootstrap4.min.css') }}"
          rel="stylesheet" type="text/css"/>

    <!-- Responsive datatable examples -->
    <link href="{{ asset('admin/libs/datatables.net-responsive-bs4/css/responsive.bootstrap4.min.css') }}"
          rel="stylesheet" type="text/css"/>

<link href="{{ asset('/admin/libs/select2/css/select2.min.css') }}" rel="stylesheet" type="text/css" />
<style id="product-label-layout">
    .product-label {
        box-sizing:border-box; width:var(--label-width); height:var(--label-height);
        padding:1mm .5mm; display:flex; flex-direction:column; align-items:stretch; gap:.3mm;
        overflow:hidden; background:white; color:black; text-align:center;
        font:normal min(3mm,calc(var(--label-height) * .13)) / 1.1 Arial, sans-serif;
    }
    .product-label .label-name { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; overflow-wrap:anywhere; flex:none; }
    .product-label .label-name[hidden] { display:none; }
    .product-label .barcode-symbol { display:block; flex:1 1 0; min-height:0; width:100%; height:0; margin:0; }
    .product-label .label-code { flex:none; font-family:monospace; font-weight:700; white-space:nowrap; }
    .product-label .label-price { flex:none; font-size:1.3em; font-weight:700; }
</style>
<style>
    #product-label-settings { width:min(27rem,94vw); max-height:90dvh; padding:1.25rem; border:1px solid #ded8e7; border-radius:1rem; }
    #product-label-settings::backdrop { background:#251a3055; }
    #product-label-settings .label-fields { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.6rem; margin:.8rem 0; }
    #product-label-settings .label-copies { display:block; margin:1rem 0 .6rem; font-weight:700; }
    #product-label-settings .label-copies input { font-size:1.6rem; font-weight:700; text-align:center; height:auto; padding:.35rem; }
    #product-label-settings .label-size { margin:0 0 .4rem; }
    #product-label-settings .label-size > summary { display:inline-flex; align-items:center; gap:.35rem; list-style:none; cursor:pointer; font-size:.82rem; color:#5b4a6b; border:1px solid #d9d1e3; border-radius:999px; padding:.2rem .7rem; user-select:none; }
    #product-label-settings .label-size > summary::-webkit-details-marker { display:none; }
    #product-label-settings .label-size[open] > summary { background:#f1ecf6; }
    #product-label-settings .label-size-now { color:#8a7d98; }
    #product-label-settings .label-fields label { font-size:.85rem; }
    #product-label-settings .label-preview { margin:1rem 0; padding:.75rem; overflow:auto; background:#f4f3f6; }
    #product-label-settings .product-label { margin:auto; box-shadow:0 0 0 1px #ccc; }
    #product-label-settings footer { display:flex; justify-content:flex-end; gap:.5rem; }
    #product-label-settings .label-presets { display:flex; flex-wrap:wrap; gap:.4rem; margin:-.3rem 0 .8rem; }
    #product-label-settings .label-presets button { border:1px solid #cfc6dc; background:#fff; border-radius:999px; padding:.25rem .7rem; font-size:.85rem; cursor:pointer; }
    #product-label-settings .label-presets button.on { background:#451952; border-color:#451952; color:#fff; }
    #product-label-settings .label-warn { margin:.5rem 0 0; padding:.5rem .7rem; border-radius:.5rem; background:#fff3cd; color:#7a5200; font-size:.85rem; }
    #product-label-settings .label-ok { margin:.5rem 0 0; color:#1b7a3d; font-size:.85rem; }
    .product-scroll { max-height: max(14rem, calc(100dvh - 23rem)); overflow: auto; overscroll-behavior: contain; }
    #users thead th {
        position: sticky !important;
        top: 0;
        z-index: 2;
        background-color: var(--bs-body-bg, #fff);
        box-shadow: inset 0 -1px #d7d2dd;
    }
    @media (min-width: 992px) {
        .product-scroll {
            max-height: none;
            overflow: visible;
        }
        html:has(#users), body:has(#users), body *:has(#users) {
            overflow: visible !important;
        }
        #users thead {
            position: sticky;
            top: 76px;
            z-index: 5;
        }
        #users thead th {
            position: relative !important;
        }
    }
    .product-toolbar { display:flex; align-items:flex-end; gap:.5rem; margin-bottom:.75rem; }
    .product-toolbar-field { min-width:0; margin:0; flex:0 1 13rem; }
    #order-level-field { flex:0 0 3.4rem; }
    .product-toolbar label { display:block; font-size:.78rem; margin-bottom:.2rem; }
    .product-toolbar select { width:100%; min-width:0; text-overflow:ellipsis; }
    .product-toolbar .btn,.product-toolbar select { height:42px; padding:.35rem .55rem; white-space:nowrap; }
    .product-page-length { flex:0 0 4rem; min-width:0; }
    .product-page-length select { text-align:center; }
    .product-actions { display:flex; gap:.35rem; }
    .tool-symbol { display:none; }
    #order-feedback { margin:0; overflow-wrap:anywhere; }
    #order-feedback:not(:empty) { margin-bottom:.75rem; }
    :is(#order-confirm,#warehouse-confirm) { width:min(26rem,calc(100% - 2rem)); padding:1rem; border:1px solid #ded8e7; border-radius:1rem; }
    :is(#order-confirm,#warehouse-confirm)::backdrop { background:#20142d66; }
    :is(#order-confirm,#warehouse-confirm) footer { display:flex; justify-content:flex-end; gap:.5rem; }
    @media(max-width:767px){
        .card-body:has(.product-toolbar) { padding-inline:clamp(6px,2vw,14px); }
        .product-toolbar,.product-actions { gap:3px; }
        .product-toolbar-field { flex:1 1 0; }
        #order-level-field { flex:0 0 2.1rem; }
        .product-page-length { flex-basis:2.8rem; }
        .product-toolbar select,.product-toolbar .btn { font-size:.78rem; padding-inline:.3rem; height:42px; }
        .product-toolbar label { white-space:nowrap; font-size:.7rem; }
        .product-actions .btn { width:32px; }
        .tool-name { display:none; }
        .tool-symbol { display:inline; font-size:1rem; font-weight:700; }
        #users_wrapper .dataTables_info { white-space:normal; }
        #users_wrapper .pagination { flex-wrap:wrap; justify-content:center; }
        #users_wrapper .product-scroll { max-height:65dvh; }
    }
    #sales-stores { width:min(41rem,94vw); padding:0; border:1px solid #ded8e7; border-radius:1rem; color:inherit; }
    #sales-stores::backdrop { background:#251a3055; }
    #sales-stores form { display:flex; flex-direction:column; gap:.75rem; padding:1.25rem; max-height:80dvh; }
    #sales-stores .store-list { overflow-y:auto; min-height:0; }
    #sales-stores table { width:100%; table-layout:fixed; border-spacing:0; color:inherit; }
    #sales-stores th, #sales-stores td { padding:.45rem .3rem; border-bottom:1px solid #e6e0eb; }
    #sales-stores thead th { position:sticky; top:0; background:var(--bs-body-bg,#fff); z-index:1; }
    #sales-stores thead th:not(:first-child) { width:25%; text-align:center; }
    #sales-stores thead th:last-child { width:4.5rem; }
    #sales-stores select[data-store-level] { display:block; width:100%; padding:.25rem; }
    #sales-stores tbody th { text-align:start; font-weight:500; overflow-wrap:anywhere; }
    #sales-stores label { display:flex; align-items:center; justify-content:center; gap:.25rem; padding:.25rem; margin:0; cursor:pointer; }
    #sales-stores input { width:1.15rem; height:1.15rem; flex:none; accent-color:#7156a9; }
    #sales-stores footer { display:flex; gap:.5rem; justify-content:flex-end; }
    .barcode-extras { margin-top: .5rem; }
    .barcode-print { display: block; border: 0; padding: 0; background: transparent; color: inherit; text-align: start; cursor: pointer; }
    #users .barcode-print .barcode-number { display: inline; }
    #users .product-photo img {
        display: block;
        width: 100px;
        height: 100px;
        object-fit: contain;
        object-position: center;
        background: #fff;
    }
    .barcode-print .fa-print {
        display: inline-grid;
        place-items: center;
        width: 28px;
        height: 28px;
        margin-inline-start: .35rem;
        vertical-align: middle;
        border-radius: 6px;
        color: #fff;
        background: #086ba8;
        font-size: 15px;
    }
    .barcode-print:hover .fa-print, .barcode-print:focus-visible .fa-print { background: #064f80; }
    @media print {
        .barcode-extras, .barcode-print .fa-print { display: none !important; }
    }
#users td.product-name {white-space:normal}
.warehouse-refresh {display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin:.75rem 0}
.warehouse-refresh [role=status]:not(:empty) {flex-basis:100%}
.product-category-filter {min-width:0;max-width:36rem}
.product-category-filter > label {display:block;margin-bottom:.25rem}
.product-category-filter .select2-selection--multiple {min-height:44px;cursor:text}
.product-category-filter .select2-search--inline:only-child {width:100%}
.product-category-filter .select2-search--inline:only-child .select2-search__field {width:100%!important}
.product-category-filter .select2-selection__choice {max-width:100%;white-space:normal;overflow-wrap:anywhere}
#select2-category_id-results .select2-results__option {padding:.5rem .75rem;white-space:normal;overflow-wrap:anywhere}
#users .product-levels {display:none}
#users .product-category {display:none}
#users.show-product-levels .product-category {display:block;margin-top:.3rem;font-size:.85rem;line-height:1.35}
#users.show-product-levels .product-levels {display:flex;flex-wrap:wrap;gap:.35rem;margin:.45rem 0 0;padding:0;border:0}
#users .product-levels label {display:grid;gap:.15rem;margin:0;font-size:.75rem;font-weight:600}
#users .product-levels input {width:4.25rem;min-height:2rem;padding:.25rem}
.qty-strip,.qty-group {display:flex;align-items:center;gap:.35rem;flex-wrap:wrap}
.qty-strip {margin-top:.45rem;gap:.5rem .85rem}
.qty-group strong,.qty-level {font-size:.75rem}
.qty-level {display:grid;gap:2px;text-align:center;margin:0;color:#554e62}
#users .qty-strip input {width:4.5em!important;max-width:100%;padding:.25rem;font-size:.85rem}
.stock-count{min-width:3rem;padding:.3rem .75rem;border:1px solid #bbaad1;border-radius:.65rem;background:#f4eef9;color:#472863;font-weight:700;cursor:pointer}.stock-count:hover,.stock-count:focus-visible{background:#62448a;color:white}#no-stock{width:min(25rem,90vw);max-height:70vh;border:1px solid #d8cfdf;border-radius:1rem;padding:1.3rem}#no-stock::backdrop{background:#251a304a}.warehouse-tools .quantity_update{font-weight:600;font-family:inherit;font-size:14px;line-height:1.35;padding:5px 10px;min-height:32px;white-space:nowrap}.barcode-item{width:160px;max-width:100%;margin:0 0 5px}.barcode-item:last-child{margin-bottom:0}.barcode-number{display:block;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;line-height:1.3}.barcode-symbol{display:block;width:100%;height:50px;margin-top:3px;background:#fff}.product-seo{display:inline-flex;align-items:center;gap:.25rem;margin-inline-end:.4rem;font-size:.85rem;font-weight:600;vertical-align:middle}.warehouse-tools{display:inline-grid;gap:.3rem;justify-items:stretch}</style>@endpush
@section('content')
<dialog id="warehouse-confirm" aria-labelledby="warehouse-confirm-title" aria-describedby="warehouse-confirm-name">
    <form method="dialog">
        <h4 id="warehouse-confirm-title">განვაახლოთ საწყობის ნაშთები?</h4>
        <p id="warehouse-confirm-name"></p>
        <footer>
            <button type="submit" value="no" class="btn btn-secondary" autofocus>არა</button>
            <button type="submit" value="yes" class="btn btn-primary">კი</button>
        </footer>
    </form>
</dialog>
<dialog id="order-confirm" aria-labelledby="order-confirm-title">
    <form method="dialog">
        <h4 id="order-confirm-title">შევქმნათ შეკვეთა?</h4>
        <p id="order-summary"></p>
        <footer>
            <button type="submit" value="no" class="btn btn-secondary" autofocus>არა</button>
            <button type="submit" value="yes" class="btn btn-primary">კი</button>
        </footer>
    </form>
</dialog>
<dialog id="product-label-settings" aria-labelledby="product-label-title">
    <form>
        <h4 id="product-label-title">ეტიკეტის ბეჭდვა</h4>
        <label class="label-copies">რაოდენობა<input class="form-control" name="copies" type="number" min="1" max="999" step="1" value="1" required autofocus></label>
        <details class="label-size">
            <summary><i class="fa fa-cog" aria-hidden="true"></i> პარამეტრები <span class="label-size-now"></span></summary>
            <div class="label-fields">
                <label>სიგანე (მმ)<input class="form-control" name="width" type="number" min="10" max="300" step="0.1" value="30" required></label>
                <label>სიმაღლე (მმ)<input class="form-control" name="height" type="number" min="10" max="500" step="0.1" value="20" required></label>
            </div>
            <div class="label-presets" aria-label="ეტიკეტის მზა ზომები">
                <button type="button" data-w="30" data-h="20">30×20</button>
                <button type="button" data-w="40" data-h="25">40×25</button>
                <button type="button" data-w="40" data-h="30">40×30</button>
                <button type="button" data-w="50" data-h="30">50×30</button>
                <button type="button" data-w="58" data-h="40">58×40</button>
            </div>
            <label><input name="showName" type="checkbox"> პროდუქტის სახელის დაბეჭდვა</label>
        </details>
        <div class="label-preview"><div class="product-label"><span class="label-name" hidden></span><span class="label-code"></span><strong class="label-price"></strong></div></div>
        <p class="label-warn" hidden></p><p class="label-ok" hidden></p>
        <footer><button type="button" class="btn btn-secondary">გაუქმება</button><button type="submit" class="btn btn-primary">ბეჭდვა</button></footer>
    </form>
</dialog>
<dialog id="no-stock"><h4>&#4321;&#4304;&#4332;&#4327;&#4317;&#4305;&#4308;&#4305;&#4312; &#4316;&#4304;&#4328;&#4322;&#4312;&#4321; &#4306;&#4304;&#4320;&#4308;&#4328;&#4308;</h4><p></p><ul></ul><form method="dialog"><button class="btn btn-secondary">&#4307;&#4304;&#4334;&#4323;&#4320;&#4309;&#4304;</button></form></dialog>
@if(currentUser()->hasRole('ადმინისტრატორი'))
<dialog id="sales-stores" aria-labelledby="sales-stores-title">
    <form id="sales-stores-form">
        <h4 id="sales-stores-title" class="mb-0">საწყობები</h4>
        <div class="store-list">
            <table aria-labelledby="sales-stores-title">
                <thead><tr>
                    <th scope="col">საწყობი</th>
                    @foreach(['sales' => 'გასაყიდი ობიექტი', 'balance' => 'ნაშთის წყარო'] as $scope => $heading)
                        <th scope="col">{{ $heading }}
                            <label><input type="checkbox" data-all="{{ $scope }}" aria-label="{{ $heading }} — ყველას მონიშვნა">
                                <output data-count="{{ $scope }}"></output></label>
                        </th>
                    @endforeach
                    <th scope="col">დონე</th>
                </tr></thead>
                <tbody>
                @foreach($storeOptions as $store)
                    <tr>
                        <th scope="row">{{ $store->title }}@if($store->infinati_stock_id === null) (საწყობის კოდი აკლია)@endif</th>
                        <td><label><input type="checkbox" data-scope="sales" value="{{ $store->infinati_stock_id }}"
                            aria-label="{{ $store->title }} — გასაყიდი ობიექტი"
                            @checked($store->infinati_stock_id !== null && $selectedStoreIds->contains($store->infinati_stock_id))
                            @disabled($store->infinati_stock_id === null)></label></td>
                        <td><label><input type="checkbox" data-scope="balance" value="{{ $store->infinati_stock_id }}"
                            aria-label="{{ $store->title }} — ნაშთის წყარო"
                            @checked($store->infinati_stock_id !== null && ($balanceIds === null || in_array($store->infinati_stock_id, $balanceIds)))
                            @disabled($store->infinati_stock_id === null)></label></td>
                        <td><select data-store-level="{{ $store->id }}" aria-label="{{ $store->title }} — დონე">
                            @php
                                $currentLevel = array_key_exists($store->id, $storeLevels) ? $storeLevels[$store->id] : 2;
                            @endphp
                            <option value="" @selected($currentLevel === null)>აირჩიეთ</option>
                            @foreach(range(1,5) as $level)
                                <option value="{{ $level }}" @selected($currentLevel == $level)>{{ $level }}</option>
                            @endforeach
                        </select></td>
                    </tr>
                @endforeach
                </tbody>
            </table>
        </div>
        <div class="text-danger" role="alert" hidden></div>
        <footer>
            <button type="button" class="btn btn-outline-secondary" id="cancel-sales-stores">გაუქმება</button>
            <button type="submit" class="btn btn-primary">შენახვა</button>
        </footer>
    </form>
</dialog>
@endif

    <div class="page-content">
        <div class="container-fluid">

            <!-- start page title -->
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18">პროდუქციები</h4>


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
                            {{--                            <h4 class="card-title">Default Datatable</h4>--}}
                            {{--                            <p class="card-title-desc">DataTables has most features enabled by--}}
                            {{--                                default, so all you need to do to use it with your own tables is to call--}}
                            {{--                                the construction function: <code>$().DataTable();</code>.--}}
                            {{--                            </p>--}}
<div class="product-toolbar"><div class="product-toolbar-field">
                                    <label for="stock_id" class="fw-bold">საწყობი</label>
                                    <select class="form-control " id="stock_id" required>
                                        <option value="">აირჩიეთ</option>
										@foreach($stocks as $stock)
                                        <option value="{{ $stock->infinati_stock_id }}" data-level="{{ array_key_exists($stock->id, $storeLevels) ? $storeLevels[$stock->id] : 2 }}">{{ $stock->title }}</option>
										@endforeach
                                    </select>
                                </div><div class="product-toolbar-field" id="order-level-field" hidden>
                                    <label for="level_id" class="fw-bold">დონე</label>
                                    <select class="form-control " id="level_id" required>
                                        <option value="">—</option>
                                        <option value="1">1</option>
                                        <option value="2">2</option>
										<option value="3">3</option>
										<option value="4">4</option>
										<option value="5">5</option>
                                    </select>
                                </div><button class="btn btn-primary" type="button" id="createOrder" disabled>შეკვეთა · 0</button><div class="product-actions"><button class="btn btn-outline-primary" type="button" aria-label="Excel" title="Excel" onclick="exportExcel()"><span class="tool-symbol" aria-hidden="true">⇩</span><span class="tool-name">Excel</span></button><button class="btn btn-outline-secondary" type="button" aria-label="პარამეტრები" title="პარამეტრები" aria-controls="product-settings" aria-expanded="false" onclick="const panel=document.getElementById('product-settings');panel.hidden=!panel.hidden;this.setAttribute('aria-expanded',String(!panel.hidden))"><span class="tool-symbol" aria-hidden="true">⚙</span><span class="tool-name">პარამეტრები</span></button></div>
                                <div class="product-page-length">
                                    <label for="product-page-size" class="fw-bold">აჩვენე</label>
                                    <select id="product-page-size" class="form-control" aria-label="აჩვენე ჩანაწერი">
                                        @foreach ([10, 25, 50, 100] as $size)
                                            <option value="{{ $size }}">{{ $size }}</option>
                                        @endforeach
                                    </select>
                                </div>
                                <div class="product-page-search-box" style="flex:1 1 240px;min-width:200px">
                                    <label for="product-search" class="fw-bold">ძებნა</label>
                                    <input type="search" id="product-search" class="form-control" placeholder="დასახელება, კოდი ან შტრიხკოდი" autocomplete="off" aria-label="პროდუქტის ძებნა">
                                </div>
                            </div><div id="product-search-hint" class="alert alert-warning my-2" role="status" hidden></div><div hidden id="product-settings">
    <label class="d-inline-flex align-items-center gap-2 my-2 me-3">
        <input type="checkbox" id="show-product-levels" aria-controls="users">
        კატეგორიის, მინიმალური რაოდენობისა და დონეების ჩვენება ცხრილში
    </label>
    @if(currentUser()->hasRole('ადმინისტრატორი'))
        <button type="button" class="btn btn-outline-primary my-2" id="open-sales-stores" aria-haspopup="dialog" aria-controls="sales-stores">საწყობები</button>
    @endif
    @php($myWarehouse = currentUser()->stock)
    <div class="warehouse-refresh">
        <button class="btn btn-outline-primary" type="button" id="refresh-my-warehouse"
                data-stock="{{ $myWarehouse?->infinati_stock_id }}" data-title="{{ $myWarehouse?->title }}"
                @disabled($myWarehouse?->infinati_stock_id === null)>ჩემი საწყობის განახლება</button>
        <button class="btn btn-outline-primary" type="button" id="refresh-receiving-warehouse" disabled>მიმღები საწყობის განახლება</button>
        <span id="warehouse-refresh-status" role="status"></span>
    </div>
    <div class="row mt-2"><div class="form-group col-md-3">
                                    <strong>გამგზავნი საწყობი</strong>
                                    <select class="form-control " id="from_stock_id">
                                        <option value="">აირჩიეთ</option>
										@foreach($stocks as $stock)
                                        <option value="{{ $stock->infinati_stock_id }}" {{ $stock->id == currentUser()->stock_id ? "selected" : "" }}>{{ $stock->title }}</option>
										@endforeach
                                    </select>
                                </div><div class="form-group col-md-3">
                                    <strong>სურათი</strong>
                                    <select class="form-control " id="is_photo">
                                        <option value="">აირჩიეთ</option>
                                        <option value="1">კი</option>
                                        <option value="2">არა</option>
                                    </select>
                                </div><div class="form-group col-md-3">
                                    <strong>SEO</strong>
                                    <select class="form-control " id="is_seo">
                                        <option value="">აირჩიეთ</option>
                                        <option value="1">კი</option>
                                        <option value="2">არა</option>
                                    </select>
                                </div><div class="form-group col-md-3">
                                    <strong>მინიმალური რ-ბა</strong>
                                    <select class="form-control " id="is_min_qty">
                                        <option value="">აირჩიეთ</option>
                                        <option value="1">კი</option>
                                        <option value="2">არა</option>
                                    </select>
                                </div><div class="form-group col-md-2">
                                    <strong>რაოდენობა - დან:</strong>
                                    <input type="text" class="form-control" id="quantity_from" value="1">
                                </div><div class="form-group col-md-2">
                                    <strong>რაოდენობა - მდე:</strong>
                                    <input type="text" class="form-control" id="quantity_to" >
                                </div><div class="form-group col-12 col-md-8 product-category-filter">
                                    <label for="category_id" class="fw-bold">კატეგორია</label>
                                    <select class="form-control js-example-basic-multiple" id="category_id" multiple="multiple">
										@foreach($categories as $category)
                                        <option value="{{ $category->infinati_category_id }}">{{ $category->title }}</option>
										@endforeach
                                    </select>
                                </div></div></div>

                            <p id="order-feedback" role="status"></p>
                            <table id="users" class="table table-bordered dt-responsive  nowrap w-100">
                                <thead>
                                <tr>
                                    <th scope="col">#</th>
                                    <th scope="col">სურათი</th>
                                    <th class="all" scope="col">პროდუქცია</th>
									<th scope="col">ჯამური ნაშთი</th>
									
                                    <th scope="col">კოდი</th>
									<th class="all" scope="col">საწყობების რაოდენობა</th><th class="all" scope="col">&#4304;&#4320; &#4304;&#4325;&#4309;&#4321; (&#4321;&#4304;&#4332;&#4327;&#4317;&#4305;&#4312;)</th><th class="all" scope="col">აქვს (საწყობი)</th>
                                    <th class="all" scope="col">ფასი</th>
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

    <div id="modal_form" class="modal fade" tabindex="-1" aria-labelledby="myModalLabel" aria-hidden="true" style="display: none;">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="modal_label"></h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <div class="htmlDisplay"></div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary waves-effect" data-bs-dismiss="modal">დახურვა</button>
                </div>
            </div><!-- /.modal-content -->
        </div><!-- /.modal-dialog -->
    </div>
@endsection

@push('js')
    <!-- Required datatable js -->
    <script src="{{ asset('admin/libs/datatables.net/js/jquery.dataTables.min.js') }}"></script>
    <script src="{{ asset('admin/libs/datatables.net-bs4/js/dataTables.bootstrap4.min.js') }}"></script>
    <!-- Buttons examples -->
    <script src="{{ asset('admin/libs/datatables.net-buttons/js/dataTables.buttons.min.js') }}"></script>
    <script src="{{ asset('admin/libs/datatables.net-buttons-bs4/js/buttons.bootstrap4.min.js') }}"></script>
    <script src="{{ asset('admin/libs/jszip/jszip.min.js') }}"></script>
    <script src="{{ asset('admin/libs/pdfmake/build/pdfmake.min.js') }}"></script>
    <script src="{{ asset('admin/libs/pdfmake/build/vfs_fonts.js') }}"></script>
    <script src="{{ asset('admin/libs/datatables.net-buttons/js/buttons.html5.min.js') }}"></script>
    <script src="{{ asset('admin/libs/datatables.net-buttons/js/buttons.print.min.js') }}"></script>
    <script src="{{ asset('admin/libs/datatables.net-buttons/js/buttons.colVis.min.js') }}"></script>

    <!-- Responsive examples -->
    <script src="{{ asset('admin/libs/datatables.net-responsive/js/dataTables.responsive.min.js') }}"></script>
    <script
        src="{{ asset('admin/libs/datatables.net-responsive-bs4/js/responsive.bootstrap4.min.js') }}"></script>

    <!-- Datatable init js -->
    <script src="{{ asset('admin/js/pages/datatables.init.js') }}"></script>
<link rel="stylesheet" href="{{asset('/assets/css/iziToast.min.css')}}">
    <script src="{{asset('/assets/js/iziToast.min.js')}}"></script>
<script src="{{ asset('admin/libs/select2/js/select2.min.js') }}"></script>
    <script>
        // Code 128 module widths, indexed by symbol value.
        function productBarcode(value) {
            const patterns = ('212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112').split(' ');
            if (!value || /[^ -~]/.test(value)) return '';
            const svg = (bits, quietLeft, quietRight) => {
                // ერთი ფართო ზოლი ერთ მართკუთხედად, რომ ბეჭდვისას ხაზები არ დაიშალოს
                let path = '';
                for (let i = 0; i < bits.length; i++) {
                    if (bits[i] !== '1') continue;
                    let j = i;
                    while (bits[j + 1] === '1') j++;
                    path += 'M' + (quietLeft + i) + ' 0h' + (j - i + 1) + 'v42h-' + (j - i + 1) + 'z';
                    i = j;
                }
                return '<svg class="barcode-symbol" aria-hidden="true" width="160" height="50" viewBox="0 0 ' + (quietLeft + bits.length + quietRight) + ' 42" preserveAspectRatio="none" shape-rendering="crispEdges"><path fill="black" d="' + path + '"/></svg>';
            };
            // EAN-13 / EAN-8: ნაკლები და უფრო მსხვილი ხაზები, სკანერი ადვილად კითხულობს.
            // მხოლოდ მაშინ, როცა საკონტროლო ციფრი სწორია; სკანერი იმავე ციფრებს აბრუნებს.
            const eanValid = digits => {
                const d = Array.from(digits, Number), last = d.pop();
                const sum = d.reverse().reduce((t, n, i) => t + n * (i % 2 === 0 ? 3 : 1), 0);
                return (10 - sum % 10) % 10 === last;
            };
            if (/^(\d{8}|\d{13})$/.test(value) && eanValid(value)) {
                const L = ['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
                const R = L.map(c => Array.from(c, b => b === '1' ? '0' : '1').join(''));
                const G = R.map(c => Array.from(c).reverse().join(''));
                if (value.length === 8) {
                    const d = Array.from(value, Number);
                    return svg('101' + d.slice(0, 4).map(n => L[n]).join('') + '01010' + d.slice(4).map(n => R[n]).join('') + '101', 7, 7);
                }
                const d = Array.from(value, Number);
                const parity = ['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'][d[0]];
                let bits = '101';
                for (let i = 1; i <= 6; i++) bits += (parity[i - 1] === 'L' ? L : G)[d[i]];
                bits += '01010';
                for (let i = 7; i <= 12; i++) bits += R[d[i]];
                return svg(bits + '101', 11, 7);
            }
            // დანარჩენი კოდები: Code 128. ციფრები წყვილებად (C ნაკრები) — ხაზები თითქმის ორჯერ ნაკლებია.
            let symbols;
            if (/^\d{2,}$/.test(value)) {
                const even = value.length % 2 === 0 ? value : value.slice(0, -1);
                symbols = [105, ...even.match(/../g).map(Number)];
                if (even.length !== value.length) symbols.push(100, value.charCodeAt(value.length - 1) - 32);
            } else {
                symbols = [104, ...Array.from(value, ch => ch.charCodeAt(0) - 32)];
            }
            const check = symbols.reduce((sum, symbol, i) => sum + symbol * (i || 1), 0) % 103;
            let bits = '';
            for (const symbol of [...symbols, check, 106]) {
                Array.from(patterns[symbol], Number).forEach((width, i) => { bits += (i % 2 === 0 ? '1' : '0').repeat(width); });
            }
            return svg(bits, 10, 10);
        }

        $(document).ready(function () {
        $('#category_id').select2({width: '100%', placeholder: 'აირჩიეთ კატეგორია'});
        });
    </script>
    <script>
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
        let warehouses = {};
        let warehouseTotal = 0;
        function stockLocations(product, available) {
            const stocked = new Set(product.stocked_store_ids.map(String));
            return Object.entries(warehouses).filter(([key]) => stocked.has(key) === available);
        }
        let table;
        const pageSearchReady = () => Boolean(table);
const applyProductQuery = value => table.search(value).draw();
  function openPageSearch(button) {
    let input = button.parentElement.querySelector('.product-page-search');
    if (!input) {
      input = document.createElement('input');
      input.type = 'search';
      input.className = 'form-control product-page-search';
      input.placeholder = 'პროდუქტის ძიება';
      input.setAttribute('aria-label', input.placeholder);
      input.style.cssText = 'width:100%;min-width:0;flex:1';
      button.after(input);
      let timer;
      const apply = () => { clearTimeout(timer); applyProductQuery(input.value.trim()); };
      input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(apply, 200); });
      input.addEventListener('keydown', event => {
        if (event.key === 'Enter') { event.preventDefault(); apply(); }
        if (event.key === 'Escape') { input.value = ''; apply(); input.hidden = true; button.style.display = ''; button.focus(); }
      });
    }
    button.style.display = 'none';
    input.hidden = false;
    input.focus();
  }
  window.addEventListener('click', event => {
    const button = event.target.closest?.('.tb-nav > .tb-nb');
    if (!button || !pageSearchReady()) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openPageSearch(button);
  }, true);
  window.addEventListener('keydown', event => {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k' || !pageSearchReady()) return;
    const button = Array.from(document.querySelectorAll('.tb-nav > .tb-nb')).find(b => b.parentElement.offsetWidth);
    if (button) { event.preventDefault(); event.stopImmediatePropagation(); openPageSearch(button); }
  }, true);
let save_method;
        var categoryIds = [];
        $(document).ready(function () {

            const dialog = document.getElementById('sales-stores');
            if (dialog) {
                const form = dialog.querySelector('form');
                const error = form.querySelector('[role=alert]');
                const columns = ['sales', 'balance'].map(scope => {
                    const inputs = Array.from(form.querySelectorAll('[data-scope="' + scope + '"]:enabled'));
                    const all = form.querySelector('[data-all="' + scope + '"]');
                    const count = form.querySelector('[data-count="' + scope + '"]');
                    const update = () => {
                        const checked = inputs.filter(input => input.checked).length;
                        count.value = checked;
                        all.checked = inputs.length > 0 && checked === inputs.length;
                        all.indeterminate = checked > 0 && checked < inputs.length;
                    };
                    all.onchange = () => {
                        inputs.forEach(input => input.checked = all.checked);
                        update();
                    };
                    inputs.forEach(input => input.onchange = update);
                    return {scope, inputs, update};
                });
                document.getElementById('open-sales-stores').onclick = () => {
                    form.reset();
                    columns.forEach(column => column.update());
                    error.hidden = true;
                    dialog.showModal();
                };
                form.querySelector('#cancel-sales-stores').onclick = () => dialog.close();
                form.onsubmit = async event => {
                    event.preventDefault();
                    const changes = {};
                    for (const {scope, inputs} of columns) {
                        if (inputs.some(input => input.checked !== input.defaultChecked)) {
                            const ids = inputs.filter(input => input.checked).map(input => input.value);
                            changes[scope] = scope === 'balance' && ids.length === inputs.length ? null : ids;
                        }
                    }
                    const editedLevels = Array.from(form.querySelectorAll('[data-store-level]')).filter(select => !select.selectedOptions[0].defaultSelected);
                    if (editedLevels.length) changes.levels = editedLevels.map(select => ({
                        store: Number(select.dataset.storeLevel),
                        level: select.value === '' ? null : Number(select.value)
                    }));
                    const buttons = form.querySelectorAll('button,input,select');
                    const active = Array.from(buttons).filter(el => !el.disabled);
                    active.forEach(el => el.disabled = true);
                    dialog.oncancel = e => e.preventDefault();
                    error.hidden = true;
                    try {
                        const response = await fetch(@json(route('admin.products.sales-stores.save')), {
                            method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json','X-CSRF-TOKEN': '{{ csrf_token() }}'},
                            body:JSON.stringify(changes)
                        });
                        if (!response.ok || !(await response.json()).saved) throw new Error();
                        columns.forEach(({inputs}) => inputs.forEach(input => input.defaultChecked = input.checked));
                        editedLevels.forEach(select => {
                            const chosen = select.value;
                            for (const option of select.options) option.defaultSelected = option.value === chosen;
                            select.value = chosen;
                        });
                        dialog.close();
                        table.ajax.reload(null, false);
                        notify('success', 'საწყობების არჩევანი შენახულია');
                    } catch {
                        error.textContent = 'არჩევანი ვერ შეინახა. სცადე ხელახლა.';
                        error.hidden = false;
                    } finally {
                        active.forEach(el => el.disabled = false);
                        dialog.oncancel = null;
                    }
                };
            }

            const labelDialog = document.getElementById('product-label-settings');
            const labelForm = labelDialog.querySelector('form');
            const fields = labelForm.elements;
            const label = labelForm.querySelector('.product-label');
            const nameLine = label.querySelector('.label-name');
            const codeLine = label.querySelector('.label-code');
            const priceLine = label.querySelector('.label-price');
            const labelPreferences = 'giftoy.productLabel.v2'; // 2026-12-09: ნაგულისხმევი ზომა 30×20 (v1-ში შენახული 50×30 აღარ იკითხება)
            try {
                const saved = JSON.parse(localStorage.getItem(labelPreferences)) || {};
                for (const key of ['width', 'height']) {
                    if (Number.isFinite(saved[key])) {
                        fields[key].value = saved[key];
                        if (!fields[key].validity.valid) fields[key].value = fields[key].defaultValue;
                    }
                }
                fields.showName.checked = saved.showName === true;
            } catch {}

            function saveLabelPreferences() {
                // ზომა ინახება ყოველ ცვლილებაზე, რომ შემდეგ ჯერზე იგივე დაგხვდეს
                try {
                    localStorage.setItem(labelPreferences, JSON.stringify({
                        width: fields.width.valueAsNumber, height: fields.height.valueAsNumber, showName: fields.showName.checked
                    }));
                } catch {}
            }
            function fitLabelBarcode() {
                // შტრიხკოდის ყოველი ხაზი პრინტერის მთელი წერტილების ჯერადია (203 dpi = 8 წერტილი მმ-ზე):
                // ხაზები მუქი და თანაბარი გამოდის და სკანერი ადვილად კითხულობს.
                const symbol = label.querySelector('svg');
                const warn = labelForm.querySelector('.label-warn'), ok = labelForm.querySelector('.label-ok');
                if (!symbol) return;
                const units = symbol.viewBox.baseVal.width, dot = 0.125;
                const room = fields.width.valueAsNumber - 1;
                const dots = Math.floor(room / units / dot);
                symbol.style.alignSelf = 'center';
                if (dots >= 2) {
                    symbol.style.width = (units * dots * dot).toFixed(3) + 'mm';
                    warn.hidden = true; ok.hidden = false;
                    ok.textContent = 'ხაზის სისქე ' + (dots * dot).toFixed(2).replace('.', ',') + ' მმ — სკანერისთვის კარგია.';
                } else {
                    symbol.style.width = '100%';
                    ok.hidden = true; warn.hidden = false;
                    warn.textContent = 'ამ კოდისთვის ეტიკეტი ვიწროა: ხაზები ძალიან წვრილი გამოვა და სკანერმა შეიძლება ვერ წაიკითხოს. საჭირო სიგანე მინიმუმ '
                        + Math.ceil(units * 2 * dot + 1) + ' მმ.';
                }
            }
            function updateLabelPreview() {
                if (!fields.width.validity.valid || !fields.height.validity.valid) return;
                label.style.setProperty('--label-width', fields.width.valueAsNumber + 'mm');
                label.style.setProperty('--label-height', fields.height.valueAsNumber + 'mm');
                nameLine.hidden = !fields.showName.checked;
                fitLabelBarcode();
                saveLabelPreferences();
                labelForm.querySelector('.label-size-now').textContent = '· ' + fields.width.value + '×' + fields.height.value + ' მმ';
                for (const button of labelForm.querySelectorAll('.label-presets button')) {
                    button.classList.toggle('on', Number(button.dataset.w) === fields.width.valueAsNumber && Number(button.dataset.h) === fields.height.valueAsNumber);
                }
                for (const line of [codeLine, priceLine]) {
                    line.style.fontSize = '';
                    if (line.scrollWidth > line.clientWidth && line.clientWidth > 0) {
                        line.style.fontSize = (parseFloat(getComputedStyle(line).fontSize) * line.clientWidth / line.scrollWidth) + 'px';
                    }
                }
            }

            $('#users').on('click', '.barcode-print', function () {
                let tr = $(this).closest('tr');
                if (tr.hasClass('child')) tr = tr.prev();
                const row = table.row(tr);
                const product = row.data();
                const symbol = this.querySelector('svg');
                if (!product || !symbol) {
                    notify('error', 'პროდუქტის მთავარი შტრიხკოდი ვერ მოიძებნა.');
                    return;
                }
                if (product.price == null || String(product.price).trim() === '' || !Number.isFinite(Number(product.price))) {
                    notify('error', 'ეტიკეტის დასაბეჭდად პროდუქტს ფასი მიუთითე.');
                    return;
                }
                nameLine.textContent = table.cell(row.index(), 2).node().textContent.trim();
                codeLine.textContent = this.querySelector('.barcode-number').textContent;
                priceLine.textContent = Number(product.price).toLocaleString('ka-GE', {
                    minimumFractionDigits: 2, maximumFractionDigits: 2
                }) + ' ₾';
                label.querySelector('svg')?.remove();
                codeLine.before(symbol.cloneNode(true));
                fields.copies.value = '1';
                labelForm.querySelector('.label-size').open = false;
                labelDialog.showModal();
                updateLabelPreview();
                // კურსორი პირდაპირ რაოდენობაში დგება: აკრიფე ციფრი და Enter
                fields.copies.focus();
                fields.copies.select();
            });
            labelForm.addEventListener('input', updateLabelPreview);
            labelForm.querySelector('.label-presets').addEventListener('click', event => {
                const button = event.target.closest('button');
                if (!button) return;
                fields.width.value = button.dataset.w;
                fields.height.value = button.dataset.h;
                updateLabelPreview();
            });
            labelForm.querySelector('footer button[type=button]').onclick = () => labelDialog.close();
            // ფანჯრის გარეთ დაჭერა ხურავს მას (X ღილაკის ნაცვლად)
            labelDialog.addEventListener('mousedown', event => {
                if (event.target !== labelDialog) return;
                const box = labelDialog.getBoundingClientRect();
                if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) labelDialog.close();
            });
            labelForm.onsubmit = async event => {
                event.preventDefault();
                if (!fields.width.validity.valid || !fields.height.validity.valid) labelForm.querySelector('.label-size').open = true;
                if (!labelForm.reportValidity()) return;
                const width = fields.width.valueAsNumber, height = fields.height.valueAsNumber;
                const copies = fields.copies.valueAsNumber;
                const labelWindow = window.open('', '_blank', 'width=560,height=480');
                if (!labelWindow) {
                    notify('error', 'ბეჭდვისთვის დაუშვი ახალი ფანჯრის გახსნა.');
                    return;
                }
                try {
                    localStorage.setItem(labelPreferences, JSON.stringify({width, height, showName: fields.showName.checked}));
                } catch {}
                const doc = labelWindow.document;
                doc.open();
                doc.write('<!doctype html><html lang="ka"><head><meta charset="utf-8"><title></title></head><body></body></html>');
                doc.close();
                doc.title = codeLine.textContent;
                const style = doc.createElement('style');
                style.textContent = document.getElementById('product-label-layout').textContent
                    + '@page { size: ' + width + 'mm ' + height + 'mm; margin:0; }'
                    + 'html,body { margin:0; padding:0; } .product-label { break-inside:avoid; }'
                    + '.product-label + .product-label { break-before:page; }';
                doc.head.appendChild(style);
                const pages = doc.createDocumentFragment();
                for (let i = 0; i < copies; i++) pages.appendChild(doc.importNode(label, true));
                doc.body.appendChild(pages);
                labelWindow.addEventListener('afterprint', () => labelWindow.close(), {once:true});
                labelDialog.close();
                await doc.fonts.ready;
                if (!labelWindow.closed) {
                    labelWindow.focus();
                    labelWindow.print();
                }
            };

            const levelToggle = document.getElementById('show-product-levels');
            const categoryNames = new Map(Array.from(document.getElementById('category_id').options,
                option => [option.value, option.textContent.trim()]).filter(([id]) => id !== ''));
            const levelPreference = 'products.inline-levels.{{ currentUser()->id }}';
            try { levelToggle.checked = localStorage.getItem(levelPreference) === '1'; } catch {}
            function displayLevels() {
                document.getElementById('users').classList.toggle('show-product-levels', levelToggle.checked);
            }
            displayLevels();
            levelToggle.addEventListener('change', () => {
                displayLevels();
                try { localStorage.setItem(levelPreference, levelToggle.checked ? '1' : '0'); } catch {}
                table.columns.adjust();
                if (table.responsive) table.responsive.recalc();
            });
            table = $('#users').DataTable({
                dom: 'r<"product-scroll"t>ip', processing: true,
                initComplete: function () {
                    const api = this.api();
                    $('#product-page-size').val(api.page.len()).on('change', function () {
                        api.page.len(Number(this.value)).draw();
                    });
                    // 2026-12-09: ძებნის ველი გვერდზე (დასახელება, კოდი, შტრიხკოდი)
                    const searchBox = document.getElementById('product-search');
                    let searchTimer;
                    searchBox.addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(() => api.search(searchBox.value.trim()).draw(), 250); });
                    searchBox.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); clearTimeout(searchTimer); api.search(searchBox.value.trim()).draw(); } });
                    // ძებნისას ფილტრი თუ ყველაფერს მალავს — მინიშნება და ფილტრების მოხსნის ღილაკი
                    const hint = document.getElementById('product-search-hint');
                    const filterIds = ['stock_id', 'from_stock_id', 'level_id', 'is_photo', 'is_seo', 'is_min_qty', 'quantity_from', 'quantity_to'];
                    const activeFilters = () => filterIds.filter(id => { const el = document.getElementById(id); return el && el.value; }).length + (categoryIds && categoryIds.length ? 1 : 0);
                    api.on('draw', () => {
                        const term = api.search(), info = api.page.info();
                        if (searchBox.value.trim() !== term) searchBox.value = term;
                        if (term && info.recordsDisplay === 0 && activeFilters()) {
                            hint.innerHTML = 'ამ ფილტრებით „' + $('<span>').text(term).html() + '" ვერ მოიძებნა. <button type="button" class="btn btn-sm btn-primary ms-2">ყველა პროდუქტში ძებნა</button>';
                            hint.hidden = false;
                            hint.querySelector('button').onclick = () => {
                                filterIds.forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
                                categoryIds = [];
                                try { $('#category_id').val(null).trigger('change.select2'); } catch (e) {}
                                hint.hidden = true;
                                api.draw();
                            };
                        } else { hint.hidden = true; }
                    });
                },
                order: [[0, 'desc']],
                orderFixed: { post: [[0, 'desc']] },
                serverSide: true,
                language: {
                    url: "{{ __('table-language') }}"
                },
                ajax: {
                    url: "{{ route('admin.products.ajax') }}",
                    dataSrc: function (response) {
                        warehouses = response.salesStores;
                        warehouseTotal = response.warehouseTotal;
                        return response.data;
                    },
                    type: 'POST',
                    data: function (d) {
                        d._token = '{{ csrf_token() }}'
						d.is_photo = $('#is_photo').val()
						d.is_min_qty = $('#is_min_qty').val()
						d.is_seo = $('#is_seo').val()
						d.quantity_from = $('#quantity_from').val()
						d.quantity_to = $('#quantity_to').val()
						d.stock_id = $('#stock_id').val()
						d.from_stock_id = $('#from_stock_id').val()
						d.level_id = $('#level_id').val()
						d.category_id = categoryIds
                    }
                },
                columns: [
                    {data: 'id', name: 'id'},
                    {data: 'formatted_img', name: 'img', className: 'product-photo'},
                    {data: 'title', name: 'title', className: 'all product-name'},
					{data: 'product_counts', name: 'product_counts', searchable: false, orderSequence: ['desc', 'asc']},
                    {data: 'formatted_barcodes', name: 'barcode', className: 'all', render: function (value, type) {
                        if (type !== 'display') return value;
                        const [primary, ...other] = String(value || '').split(/<br\s*\/?\s*>\s*<br\s*\/?\s*>/i);
                        const main = primary.trim();
                        const codes = other.join(',').split(/<br\s*\/?\s*>|[\s,;|\[\]"]+/i).filter(Boolean);
                        const extra = [...new Set(codes)].filter(code => code !== main);
                        const number = code => $('<span class="barcode-number">').text(code).prop('outerHTML');
                        const primaryHtml = main ? 
                            '<button type="button" class="barcode-item barcode-print" title="მთავარი შტრიხკოდის ბეჭდვა" aria-label="მთავარი შტრიხკოდის ბეჭდვა">' +
                            number(main) + '<i class="fa fa-print" aria-hidden="true"></i>' + productBarcode(main) + '</button>' : '';
                        return primaryHtml + (extra.length ? '<div class="barcode-extras">' + extra.map(number).join('') + '</div>' : '');
                    }},
                    {data: null, searchable: false, orderable: false, render: (_value, type, row) => {
                        if (type !== 'display' || !String(row.action).includes('product-show')) return warehouseTotal;
                        const id = Number(row.id);
                        return `<div class="warehouse-tools"><button type="button" class="stock-count product-show" data-id="${id}" aria-label="&#4321;&#4304;&#4332;&#4327;&#4317;&#4305;&#4308;&#4305;&#4312;&#4321;&#32;&#4307;&#4304;&#4311;&#4309;&#4304;&#4314;&#4312;&#4308;&#4320;&#4308;&#4305;&#4304;">${warehouseTotal}</button><button type="button" class="stock-count quantity_update" data-id="${id}">ნაშთის განახლება</button></div>`;
                    }},
                    ...[false, true].map(available => ({
                        data: null, name: available ? 'stocked_store_count' : 'missing_store_count',
                        searchable: false, orderSequence: ['desc', 'asc'],
                        render: (_value, type, row) => {
                            const count = stockLocations(row, available).length;
                            return type === 'display' ? '<button type="button" aria-haspopup="dialog" class="stock-count" data-available="'+available+'">'+count+'</button>' : count;
                        }
                    })),
                    // {data: 'real_estate_title', name: 'real_estate_type',searchable:false},
                    // {data: 'name', name: 'name',searchable:false},
                    {data: 'price', name: 'price',searchable:false},
                    {data: 'action', name: 'action', searchable: false, orderable: false, render: function (actions, type, row) {
                        if (type !== 'display') return actions;
                        const group = $('<div>').html(actions || '');
                        const status = $('<span class="product-seo">').text('SEO ').append(row.seo_status);
                        const eye = group.find('.product-show');
                        if (eye.length) eye.replaceWith(status);
                        else group.prepend(status);
                        return group.html();
                    }},

                ],
                createdRow: function (row, data, index) {
                    const productName = $(row).find('td.product-name');
                    const category = categoryNames.get(String(data.category_id ?? ''));
                    $('<span class="product-category">').text('კატეგორია: ' + (category || 'მიუთითებელია')).appendTo(productName);
                    if (String(data.action).includes('fa-edit')) {
                        const group = $('<fieldset class="product-levels">').attr('aria-label', 'რაოდენობები · ' + data.title);
                        for (const level of ['min', 1, 2, 3, 4, 5]) {
                            const minimum = level === 'min';
                            const value = data[minimum ? 'min_quantity' : 'qty_level_' + level] ?? '';
                            const label = $('<label>').text(minimum ? 'მინ. რაოდენობა' : 'დონე ' + level).appendTo(group);
                            $('<input type="number" class="form-control product-level-input" min="0" step="1" inputmode="numeric">')
                                .attr({'data-level': level, 'data-id': data.id, 'value': value}).appendTo(label);
                        }
                        productName.append(group);
                    }
                    $(row).find('[data-bs-toggle="tooltip"]').tooltip();
                }
            });
            $('#users').on('click', '.stock-count[aria-haspopup=dialog]', function (event) {
                event.stopPropagation();
                const product = table.row($(this).closest('tr')).data();
                const dialog = document.getElementById('no-stock');
                const available = this.dataset.available === 'true';
                const items = stockLocations(product, available);
                $(dialog).find('h4').text(available ? 'საწყობები მარაგით' : 'საწყობები მარაგის გარეშე');
                $(dialog).find('p').text(product.title + ' · ' + items.length);
                const list = $(dialog).find('ul').empty();
                items.forEach(([, title]) => list.append($('<li>').text(title)));
                dialog.showModal();
            });
            $.fn.dataTable.ext.errMode = 'none';

            $('#status1').on('change', function () {
                    table.draw();
                });

			$('#quantity_from').on('input', function () {
                table.draw();
            });
			$('#quantity_to').on('input', function () {
                table.draw();
            });
           $('#is_seo').on('change', function () {
                table.draw();
            });
            $('#is_photo').on('change', function () {
                table.draw();
            });
			$('#is_min_qty').on('change', function () {
                table.draw();
            });
			$('#level_id').on('change', function () {
                table.draw();
            });
			$('#category_id').on('change', function () {
                var selectedValues = $(this).val();
                categoryIds = [];
                selectedValues.forEach(function(value) {
                    if (!categoryIds.includes(value)) { // Avoid duplicates
                        categoryIds.push(value);
                    }
                });
                table.draw();
            });
			$('#from_stock_id').on('change', function () {

                table.draw();
            });
			$('#stock_id').on('change', function () {
                $('#order-level-field').prop('hidden', !this.value);
                $('#level_id').val(this.selectedOptions[0]?.dataset.level || '');
                table.draw();
            });
        });

		$(document).on('change', '.qty-input', function () {
		    let id = $(this).data('id');
		    let qty = $(this).val();

		    $.ajax({
		        url: '{{ route("admin.products.update.min.quantity") }}', // შენი route
		        type: "POST",
		        data: {
		            _token: '{{ csrf_token() }}',
		            id: id,
		            qty: qty
		        },
		        success: function (response) {
		            if(response.status){
		                console.log('Updated');
						notify('success', '('+response.barcode+') მინიმალური რაოდენობა წარმატებით განახლდა!');
		            } else {
		                alert('Error');
		            }
		        }
		    });
		});

		$(document).on('input', '.level-input', function () {

		    let el = $(this);

		    clearTimeout(el.data('timer'));

		    let timer = setTimeout(() => {

		        $.ajax({
		            url: '{{ route("admin.products.update.level.quantity") }}',
		            type: "POST",
		            data: {
		                _token: '{{ csrf_token() }}',
		                id: el.data('id'),
		                level: el.data('level'),
		                value: el.val()
		            }
		        });

		    }, 500);

		    el.data('timer', timer);
		});

		$(function () {
    const button = document.getElementById('createOrder');
    const dialog = document.getElementById('order-confirm');
    const feedback = document.getElementById('order-feedback');
    const endpoint = '{{ route("admin.products.create.wholesale.order") }}';
    const filters = ['stock_id', 'from_stock_id', 'level_id', 'is_photo', 'is_seo', 'is_min_qty', 'quantity_from', 'quantity_to', 'category_id'];
    const filterSelector = filters.map(id => '#' + id).join(',');
    let preview = null;
    let pendingOrder = null;
    let timer;
    let version = 0;
    let saving = false;

    function requestData() {
        const data = {_token: '{{ csrf_token() }}'};
        filters.forEach(id => { data[id] = $('#' + id).val(); });
        return data;
    }

    function refreshCount() {
        const revision = ++version;
        clearTimeout(timer);
        preview = null;
        button.disabled = true;
        const data = requestData();
        button.textContent = 'შეკვეთა · 0';
        if (saving || !data.stock_id || !data.level_id || !data.from_stock_id) return;
        button.textContent = 'შეკვეთა · …';
        timer = setTimeout(() => {
            $.ajax({url: endpoint, type: 'POST', dataType: 'json', data: {...data, preview: 1}})
                .done(result => {
                    if (revision !== version) return;
                    preview = {data, count: result.count};
                    button.textContent = 'შეკვეთა · ' + result.count;
                    button.disabled = result.count < 1;
                })
                .fail(() => {
                    if (revision !== version) return;
                    button.textContent = 'განმეორება';
                    button.disabled = false;
                });
        }, 250);
    }

    $(filterSelector).on('input change', refreshCount);
    const ownWarehouse = document.getElementById('refresh-my-warehouse');
    const receivingWarehouse = document.getElementById('refresh-receiving-warehouse');
    const destination = document.getElementById('stock_id');
    const syncStatus = document.getElementById('warehouse-refresh-status');
    let refreshingWarehouse = false;

    function updateWarehouseButtons() {
        ownWarehouse.disabled = refreshingWarehouse || !ownWarehouse.dataset.stock;
        receivingWarehouse.disabled = refreshingWarehouse || !destination.value;
    }
    $(destination).on('change', updateWarehouseButtons);
    updateWarehouseButtons();

    async function refreshWarehouse(scope) {
        const mine = scope === 'mine';
        const stockId = mine ? ownWarehouse.dataset.stock : destination.value;
        const title = mine ? ownWarehouse.dataset.title : destination.selectedOptions[0]?.textContent;
        if (refreshingWarehouse || !stockId) return;
        const confirmation = document.getElementById('warehouse-confirm');
        document.getElementById('warehouse-confirm-name').textContent = title;
        confirmation.returnValue = '';
        const confirmed = new Promise(resolve => confirmation.addEventListener('close',
            () => resolve(confirmation.returnValue === 'yes'), {once:true}));
        confirmation.showModal();
        if (!await confirmed) return;
        refreshingWarehouse = true;
        updateWarehouseButtons();
        let progress;
        let retries = 0;
        const request = {scope, stock_id: stockId, _token: '{{ csrf_token() }}'};
        syncStatus.textContent = title + ' · იწყება განახლება…';
        try {
            do {
                try {
                    progress = await $.ajax({
                        url: '{{ route("admin.products.warehouse.refresh") }}', type: 'POST', dataType: 'json',
                        data: progress ? {...request, run: progress.run, cursor: progress.cursor} : request
                    });
                    retries = 0;
                } catch (error) {
                    if (error.status === 409 && error.responseJSON?.busy && retries++ < 20) {
                        await new Promise(resolve => setTimeout(resolve, 1500));
                        continue;
                    }
                    if (error.responseJSON?.progress) progress = error.responseJSON.progress;
                    throw error;
                }
                const summary = 'განახლდა ' + progress.updated + ' პროდუქტი';
                syncStatus.textContent = title + ' · ' + (progress.done ? summary :
                    'შემოწმდა ' + progress.checked + ' / ' + progress.total + ' · ' + summary + ' · გვერდი ღია დატოვე')
                    + (progress.failed ? ' · ვერ განახლდა ' + progress.failed : '');
            } while (!progress?.done);
        } catch {
            syncStatus.textContent = title + ' · განახლება შეჩერდა. ' +
                (progress ? 'ბოლო დადასტურებული რაოდენობა: ' + progress.updated + '. ' : '') +
                'გასაგრძელებლად კვლავ დააჭირე განახლებას.';
        } finally {
            refreshingWarehouse = false;
            updateWarehouseButtons();
            if (progress) {
                table.ajax.reload(null, false);
                refreshCount();
            }
        }
    }
    ownWarehouse.addEventListener('click', () => refreshWarehouse('mine'));
    receivingWarehouse.addEventListener('click', () => refreshWarehouse('receiver'));
    $('#users').on('change', '.product-level-input', async function () {
        const input = this;
        if (!input.reportValidity()) { input.value = input.defaultValue; return; }
        const value = input.value;
        if (value === input.defaultValue) return;
        const minimum = input.dataset.level === 'min';
        const update = minimum ? {qty: value} : {level: input.dataset.level, value};
        input.readOnly = true;
        try {
            const result = await $.ajax({
                url: minimum ? '{{ route("admin.products.update.min.quantity") }}' : '{{ route("admin.products.update.level.quantity") }}',
                type: 'POST', dataType: 'json',
                data: {_token: '{{ csrf_token() }}', id: input.dataset.id, ...update}
            });
            if (!result.status) throw new Error();
            input.defaultValue = value;
            const visibleInput = document.querySelector('#users .product-level-input[data-id="' + input.dataset.id + '"][data-level="' + input.dataset.level + '"]');
            if (visibleInput && visibleInput !== input && visibleInput.value === visibleInput.defaultValue) {
                visibleInput.value = visibleInput.defaultValue = value;
            }
            refreshCount();
        } catch {
            input.value = input.defaultValue;
            notify('error', 'რაოდენობა ვერ შეინახა. სცადეთ ხელახლა.');
        } finally {
            input.readOnly = false;
        }
    });
    button.addEventListener('click', () => {
        if (!preview) { refreshCount(); return; }
        pendingOrder = preview;
        const stock = document.getElementById('stock_id').selectedOptions[0].textContent;
        document.getElementById('order-summary').textContent =
            stock + ' · დონე ' + preview.data.level_id + ' · ' + preview.count + ' პროდუქტი';
        dialog.returnValue = '';
        dialog.showModal();
    });
    dialog.addEventListener('close', () => {
        if (dialog.returnValue !== 'yes' || saving || pendingOrder !== preview) return;
        saving = true;
        button.disabled = true;
        feedback.textContent = 'შეკვეთა იქმნება…';
        $.ajax({
            url: endpoint,
            type: 'POST',
            dataType: 'json',
            data: {...pendingOrder.data, expected_count: pendingOrder.count}
        }).done(result => {
            feedback.textContent = result.status
                ? 'შეკვეთა №' + result.order_number + ' შეიქმნა · ' + result.count + ' პროდუქტი'
                : 'შეკვეთა ვერ შეიქმნა.';
        }).fail(xhr => {
            feedback.textContent = xhr.responseJSON?.message || (xhr.status
                ? 'შეკვეთა ვერ შეიქმნა.'
                : 'დადასტურება ვერ მივიღეთ. ხელახლა ცდამდე გადაამოწმეთ შეკვეთების სია.');
        }).always(() => {
            saving = false;
            refreshCount();
        });
    });
    const stock = document.getElementById('stock_id');
    if (stock.value) $(stock).trigger('change');
});

        function reload() {
            table.ajax.reload();
        }

		function exportExcel(){
            let stock_id = $('#stock_id').val()
            let isPhoto = $('#is_photo').val()
			let quantityFrom = $('#quantity_from').val()
			let quantityTo = $('#quantity_to').val()
			let isSeo = $('#is_seo').val()
			let categoryId = $('#category_id').val()
			let isMinQty = $('#is_min_qty').val();
			let level_id = $('#level_id').val();
			let from_stock_id = $('#from_stock_id').val();

            return window.location.href = '{{ route("admin.products.export.excel") }}?stock_id='+stock_id+'&is_photo='+isPhoto+'&quantity_from='+quantityFrom+'&quantity_to='+quantityTo+'&is_seo='+isSeo+'&category_id='+categoryId+'&is_min_qty='+isMinQty+'&level_id='+level_id+'&from_stock_id='+from_stock_id
        }

        $(document.body).on('click', '.hot_offer', function () {
            var id = $(this).data('id');
            $('#modal_form').modal('show'); // show bootstrap modal when complete loaded
            $(".htmlDisplay").html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');
            $("#ModalTaskLabel").html('');
            $('#SaveProfile').hide();
            $.ajax({
                url: "{{ route('admin.products.hot.offer.render') }}",
                method: "POST",
                data: {
                    '_token': '{{ csrf_token() }}',
                    'id': id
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

        $(document.body).on('click', '.product-show', function () {
            $('#modal_form').modal('show'); // show bootstrap modal when complete loaded
            $(".htmlDisplay").html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');
            let id = $(this).data('id');
            $.ajax({
                url: "{{ route('admin.products.detail') }}",
                method: "POST",
                data: {
                    all_warehouses: true,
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

        $(document.body).on('click', '.quantity_update', function () {
            let id = $(this).data('id');
            $.ajax({
                url: "{{ route('admin.products.update.quantity') }}",
                method: "POST",
                data: {
                    all_warehouses: true,
                    _token: '{{ csrf_token() }}',
                    'id': id,
                },
                success: function (msg) {
                    if (msg.status == 0) {
                        $('.htmlDisplay').html(msg.html);
                        if (table) table.ajax.reload(null, false);
                        Swal.fire('წარმატებული!','რაოდენობა წარმატებით განახლდა!','success');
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

        $(document.body).on('click', '.save-btn', function () {
            let form = $('#hot_offer_form').serialize();
            let $this = $(this)
            console.log($this)
            $this.html('<i class="fa fa-spin fa-spinner"></i> დაელოდეთ...');
            $this.prop('disabled', true);
            $.ajax({
                url: $this.data('link'),
                method: "POST",
                data: form,
                success: function (response) {
                    if (response.status == 0) {
                        Swal.fire('წარმატებული!','ცხელი შეთავაზება წარმატებით განახლდა','success')
                        $this.html('შენახვა');
                        reload()
                        $this.prop('disabled', false);
                        $('#modal_form').modal('hide')
                    }else if(response.status == 1){
                        Swal.fire('შეცდომა!',response.msg,'warning');
                        $this.html('შენახვა');
                        reload()
                        $this.prop('disabled', false);
                        $('#modal_form').modal('hide')
                    }
                },
                error: function (xhr, ajaxOptions, thrownError) {
                    if (xhr.status == 422) { // when status code is 422, it's a validation issue
                        $('.errors').html('');
                        $.each(xhr.responseJSON.errors, function (i, error) {
                            $('.'+i+'_err').html(error);
                        });
                    }
                    $this.html('შენახვა');
                    $this.prop('disabled', false);
                }
            })
        })

        function imgVerify(id) {
            Swal.fire({
                title: 'ნამდვილად გსურთ პროდუქციაზე ფოტოს დადასტურება?',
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
                            url: "{{ route('admin.products.img.verify') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: {
                                '_token': '{{ csrf_token() }}',
                                'id': id
                            },
                        })
                            .done(function (response) {
                                if (response.status === 1) {
                                    Swal.fire('წარმატებული','პროდუქციაზე ფოტო წარმატებით დადასტურდა','success');
                                    reload();
                                } else {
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
