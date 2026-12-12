@extends('admin.layouts.app')
@push('css')
<style>
.removed {
    text-decoration: line-through;
    color: gray;
}

	.green{
		background-color:#9eff9e;
	}

    @media (max-width: 768px) {
    #orderTable thead {
        display: none;
    }

    #orderTable tbody tr {
        display: block;
        /* background: #fff; */
        border-radius: 12px;
        padding: 12px;
        margin-bottom: 12px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.05);
    }

    #orderTable tbody td {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 6px 0;
        border: none;
    }

    #orderTable tbody td::before {
        content: attr(data-label);
        font-weight: 600;
        color: #888;
        font-size: 13px;
    }

    #orderTable img {
        height: 70px !important;
        width: 70px !important;
        object-fit: contain;
        border-radius: 8px;
        margin-right: 8px;
        padding: 0px;
        background: #fff;
    }

    .product-cell {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .actions {
        justify-content: flex-end;
        gap: 5px;
    }
}.product-box {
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

.product-info {
    display: flex;
    flex-direction: column;
}

.product-title {
    font-weight: 600;
    font-size: 15px;
    color: #222;
}

.product-barcode {
    font-size: 12px;
    color: #888;
    margin-top: 2px;
}

/* 🔥 MOBILE IMPROVEMENT */
@media (max-width: 768px) {
    .product-box {
        align-items: flex-start;
    }

    .product-img img {
        width: 55px;
        height: 55px;
    }

    .product-title {
        font-size: 14px;
    }

    .product-barcode {
        font-size: 11px;
    }
}

.action-wrap {
    display: flex;
    gap: 6px;
}

/* desktop */
.action-wrap .btn {
    padding: 6px 10px;
    font-size: 13px;
}

/* 🔥 MOBILE */
@media (max-width: 768px) {
    .action-wrap {
        width: 100%;
    }

    .action-wrap .btn {
        width: 50%;
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 6px;
        font-size: 13px;
        padding: 10px;
        border-radius: 10px;
    }

    .action-wrap .btn span {
        display: inline; /* ტექსტიც გამოჩნდეს */
    }
}
.old-qty {
    font-size: 20px;
}
.mob-filtres {
    display: none;
}
@media (max-width: 600px) {
.mob-filtres {
    display: block;
}
}
@media (max-width: 768px) {
    .is-fixed {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        z-index: 999;
        background: #fff;
        padding: 10px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.05);
        margin-top: 70px;
    }

    .filter-placeholder {
        height: 60px; /* same height as filter */
    }

    .is-fixed {
    transition: all 0.2s ease;
}
}

#modalImg {
    animation: zoomIn 0.25s ease;
}

@keyframes zoomIn {
    from { transform: scale(0.8); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
}
@media (max-width: 768px) {

.mobile-orders {
    display: block;
}

.order-card-new {
    background: #fff;
    border-radius: 14px;
    padding: 12px;
    margin-bottom: 12px;
    border: 1px solid #eee;
}

.order-card-new.finished {
    background: #bee598;
}

.order-row {
    display: flex;
    gap: 10px;
}

.product-img-new {
    width: 100px;
    height: 100px;
    border-radius: 10px;
    object-fit: cover;
}

.barcode-blue {
    background: #2f6bff00;
        color: #2f6bff;
        padding: 6px 10px;
        border-radius: 8px;
        font-size: 13px;
        font-weight: 600;

}

.datamatrix-box {
    background: #f4f2ff;
        color: #5a46ff;
        padding: 2px 6px;
        border-radius: 8px;
        border: 1px solid #4444440a;
        margin-top: 5px;
        font-size: 13px;
}

.product-title-new {
    font-weight: 600;
    margin-top: 5px;
}

.product-meta {
    font-size: 13px;
    color: #777;
}

.qty-row {
    display: flex;
    gap: 6px;
    margin-top: 8px;
}

.qty-row button {
    width: 32px;
    height: 32px;
    border: none;
    border-radius: 6px;
}

.minus {
    background: #ffe5e5;
}

.plus {
    background: #e6ffe9;
}

.qty-input {
    width: 45px;
        text-align: center;
        border: 1px solid #4444441c;
        border-radius: 5px;
}

.done-btn {
    flex: 1;
    background: #000;
    color: #00ff88;
    border-radius: 10px;
    border: none;
}

}
.mobile-orders {
    display: none;
}

@media (max-width: 768px) {
    .mobile-orders {
        display: block;
    }
    .table>tbody {
        display: none;
    }

    .page-content {
        padding: 0px;
    }
    .card-body {
        padding: 10px;
    }

    .product-img-new-wrap {
    width: 70px;
    height: 70px;
    position: relative;
}

.product-img-new {
    /* width: 100%;
    height: 100%; */
    object-fit: cover;
    border-radius: 10px;
    background: #f5f5f5;
}

.no-img {
    width: 100%;
    height: 100%;
    border-radius: 10px;
    background: #f3f3f3;
    display: flex;
    align-items: center;
    justify-content: center;
}
.no-img {
    width: 70px;
    height: 70px;
    background: #f3f3f3;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
}
}
</style>

<style>
.discrepancy-upload { --du-accent:#b84400; --du-soft:#fff5ed; --du-border:#e4e7ec; color:#263142; }
.discrepancy-upload .du-heading,.discrepancy-upload .du-meta { display:flex; align-items:center; justify-content:space-between; gap:12px; }
.discrepancy-upload .du-count { background:var(--du-soft); color:var(--du-accent); border-radius:20px; padding:4px 12px; font-weight:700; white-space:nowrap; }
.discrepancy-upload .du-help { color:#667085; font-size:13px; line-height:1.6; margin:8px 0; }
.discrepancy-upload .du-zone { display:flex; flex-direction:column; align-items:center; padding:22px 14px; border:1.5px dashed #cbd1da; background:#fafbfc; border-radius:14px; text-align:center; gap:6px; }
.discrepancy-upload .du-zone>svg { color:var(--du-accent); margin-bottom:6px; }
.discrepancy-upload .du-zone.is-dragging { border-color:var(--du-accent); background:var(--du-soft); }
.discrepancy-upload .du-actions { display:flex; flex-wrap:wrap; gap:8px; justify-content:center; width:100%; }
.discrepancy-upload button { cursor:pointer; font:inherit; }
.discrepancy-upload .du-button { min-height:44px; padding:10px 14px; border:1px solid var(--du-border); border-radius:9px; background:white; color:#344054; font-size:13px; font-weight:600; }
.discrepancy-upload .du-choose { background:var(--du-accent); border-color:var(--du-accent); color:white; }
.discrepancy-upload .du-button:hover { box-shadow:0 0 0 3px #b844001a; }
.discrepancy-upload button:focus-visible { outline:3px solid #2563eb; outline-offset:3px; }
.discrepancy-upload button:active { transform:translateY(1px); }
.discrepancy-upload button:disabled { opacity:.5; cursor:not-allowed; box-shadow:none; }
.discrepancy-upload .du-meta { margin-top:10px; align-items:flex-start; color:#667085; font-size:12px; flex-wrap:wrap; }
.discrepancy-upload .du-clear { border:0; background:none; color:#b42318; min-height:44px; padding:0 4px; }
.discrepancy-upload .du-clear:hover { text-decoration:underline; }
.discrepancy-upload .du-errors { color:#b42318; font-size:13px; line-height:1.6; white-space:pre-line; overflow-wrap:anywhere; }
.discrepancy-upload .discrepancy-photos-preview { display:grid; grid-template-columns:repeat(auto-fit,minmax(120px,1fr)); gap:10px; margin-top:12px; }
.discrepancy-upload .du-card { position:relative; min-width:0; border:1px solid var(--du-border); border-radius:12px; overflow:hidden; background:#fff; }
.discrepancy-upload .discrepancy-photos-preview img { display:block; width:100%; height:115px; object-fit:contain; background:#f2f4f7; border:0; border-radius:0; }
.discrepancy-upload .du-file-info { padding:9px; display:grid; gap:3px; font-size:12px; }
.discrepancy-upload .du-file-info span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.discrepancy-upload .du-file-info small { color:#667085; }
.discrepancy-upload .du-remove { position:absolute; top:4px; right:4px; width:44px; height:44px; border:1px solid var(--du-border); border-radius:9px; background:#fff; color:#b42318; font-size:25px; }
.discrepancy-upload .du-remove:hover { background:#fef3f2; }
@media(max-width:480px) { .discrepancy-upload .du-actions>* { flex:1 1 145px; } .discrepancy-upload .discrepancy-photos-preview { grid-template-columns:repeat(2,minmax(0,1fr)); } }
</style>

@endpush
@section('content')

    <div class="page-content">
        <div class="container-fluid">

            <!-- start page title -->
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18">შეკვეთის რედაქტირება</h4>

                    </div>
                </div>
            </div>
            <!-- end page title -->
            <div class="row">
                <div class="col-12">
                    <div class="card">
                        <div class="">

                            <div class="card-body">
                                @if (count($errors) > 0)
                                    <div class="alert alert-danger">
                                        <strong>Whoops!</strong> There were some problems with your input.<br><br>
                                        <ul>
                                            @foreach ($errors->all() as $error)
                                                <li>{{ $error }}</li>
                                            @endforeach
                                        </ul>
                                    </div>
                                @endif
                                <form action="{{ route('admin.orders.update',$order->id) }}" method="POST"
                                      enctype="multipart/form-data">
                                    @csrf
                                    <div class="mb-3 row">
                                        <label for="example-text-input"
                                               class="col-md-2 col-form-label">სტატუსი</label>
                                        <div class="col-md-10">
                                            <select class="form-control" name="status">
                                                @foreach($orderStatuses as $orderStatus)

                                                    <option value="{{ $orderStatus['key'] }}" @selected($orderStatus['key'] == $order->status)>{{ $orderStatus['title'] }}</option>

                                                @endforeach
                                            </select>
                                        </div>
                                    </div>

                                    <div class="card border-0 shadow-sm mb-3">
                                        <div class="card-body p-4">
                                            <h5 class="card-title fw-bold mb-4">
                                                <i class="fas fa-map-marker-alt me-2 text-primary"></i>
                                                ფილიალები
                                            </h5>

                                            <div class="d-flex align-items-start mb-3">
                                                <div class="me-3">
                                                    <span class="d-flex align-items-center justify-content-center bg-light rounded-circle"
                                                          style="width: 42px; height: 42px;">
                                                        <i class="fas fa-box text-primary"></i>
                                                    </span>
                                                </div>

                                                <div>
                                                    <small class="text-muted d-block mb-1">
                                                        გამგზავნი ფილიალი
                                                    </small>

                                                    <div class="fw-semibold">
                                                        {{ $order->stock->address ?? '-' }}
                                                    </div>
                                                </div>
                                            </div>

                                            <hr class="my-3">

                                            <div class="d-flex align-items-start">
                                                <div class="me-3">
                                                <span class="d-flex align-items-center justify-content-center bg-light rounded-circle"
                                                      style="width: 42px; height: 42px;">
                                                    <i class="fas fa-location-arrow text-success"></i>
                                                </span>
                                                </div>

                                                <div>
                                                    <small class="text-muted d-block mb-1">
                                                        მიმღები ფილიალი
                                                    </small>

                                                    <div class="fw-semibold">
                                                        {{ $order->admin_stock->address ?? '-' }}
                                                    </div>
                                                </div>
                                            </div>
                                            <hr class="my-3">
                                            <div class="d-flex align-items-start">
                                                <div class="me-3">
                                                <span class="d-flex align-items-center justify-content-center bg-light rounded-circle"
                                                      style="width: 42px; height: 42px;">
                                                    <i class="fas fa-user text-success"></i>
                                                </span>
                                                </div>

                                                <div>
                                                    <small class="text-muted d-block mb-1">
                                                        თანამშრომელი
                                                    </small>

                                                    <div class="fw-semibold">
                                                        {{ currentUser()->full_name }}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <input hidden value="{{ \request()->type }}" name="type">

                                    <div class="mb-3 row order_type_office" @if($order->order_type != 2) style="display:none" @endif>
                                        <label for="example-text-input"
                                               class="col-md-2 col-form-label">ფილიალი</label>
                                        <div class="col-md-10">
                                            <select class="form-control" name="stock_id">
                                                <option value="">აირჩიეთ</option>
                                                @foreach($stocks as $stock)
                                                    <option
                                                        value="{{ $stock->id }}" @selected($stock->id == $order->stock_id)>{{ $stock->title }}</option>
                                                @endforeach
                                            </select>
                                        </div>
                                    </div>
                                    @php
                                        $shipping_address = json_decode($order->shipping_address);
                                    @endphp
                                    <div class="order_type_courier" @if($order->order_type != 1) style="display:none" @endif>
                                        <div class="mb-3 row">
                                            <label for="example-text-input"
                                                class="col-md-2 col-form-label">ქალაქი</label>
                                            <div class="col-md-10">
                                                <select class="form-control" name="city">
                                                    <option value="">აირჩიეთ</option>
                                                    @foreach($cities as $city)
                                                        <option
                                                            value="{{ $city->id }}" @isset($shipping_address->city) @selected($city->id == $shipping_address->city) @endisset>{{ $city->city_ka }}</option>
                                                    @endforeach
                                                </select>
                                            </div>
                                        </div>

                                        <div class="mb-3 row">
                                            <label for="example-text-input"
                                                class="col-md-2 col-form-label">მისამართი</label>
                                            <div class="col-md-10">
                                                <input type="text" class="form-control" name="address" value="@isset($shipping_address->address) {{ $shipping_address->address }} @endisset">
                                            </div>
                                        </div>
                                    </div>

									<div class="col-xs-12 col-sm-12 col-md-12 mt-3">
                                        <button type="submit" class="btn btn-primary mb-2">განახლება</button>
                                    </div>
@php
    // 2026-12-08: მთავარი კატეგორიების ღილაკები საძიებო ველის თავზე. პროდუქტის კატეგორია → მისი მთავარი კატეგორია (GtSeoController::tree()).
    try { $gmTree = \App\Http\Controllers\GtSeoController::tree(); } catch (\Throwable $e) { $gmTree = []; }
    $gmCats = [];
    foreach (($gmTree['tops'] ?? []) as $gmTop) { if (isset($gmTree['c'][$gmTop])) { $gmCats[(int) $gmTop] = $gmTree['c'][$gmTop]['title']; } }
    $gmTopOf = function ($cat) use ($gmTree) { $cat = (int) $cat; $row = $gmTree['c'][$cat] ?? null; return $row ? (int) ($row['top'] ?: $cat) : 0; };
@endphp
@if(count($gmCats))
<button type="button" id="gm-cats-t" aria-expanded="false" aria-controls="gm-cats"><span>კატეგორია: ყველა</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
<div id="gm-cats" role="group" aria-label="კატეგორიები">
    @foreach($gmCats as $gmId => $gmTitle)
        <button type="button" class="gm-cat" data-cat="{{ $gmId }}" aria-pressed="false">{{ $gmTitle }}</button>
    @endforeach
</div>
<style>
    #gm-cats{display:flex;flex-wrap:wrap;gap:8px;width:100%;margin:0 0 10px}
    /* 2026-12-12: კატეგორიები ჩაკეცილია; ჩაკეცილისას ძიება და სია ყველა კატეგორიაზეა */
    #gm-cats-t{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:50px;margin:0 0 10px;padding:0 16px;border:1.5px solid #d9d0f5;border-radius:14px;background:#fff;color:#2a2345;font-size:15px;font-weight:700;cursor:pointer;text-align:left}
    #gm-cats-t span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #gm-cats-t svg{width:20px;height:20px;flex:none;transition:transform .15s}
    #gm-cats-t[aria-expanded="true"]{border-color:#4b34c9}#gm-cats-t[aria-expanded="true"] svg{transform:rotate(180deg)}
    html:not(.gm-cats-o) #gm-cats{display:none!important}
    .gm-tb{display:flex;align-items:center;gap:10px;margin-top:8px;min-width:0}
    .gm-tb .oe-rfb{margin-top:0!important;flex:none}
    .gm-tb #gm-cats-t{flex:1 1 auto;width:auto;min-width:0;margin:0;min-height:48px}
    #gm-xcard{margin:4px 0 14px}
    #gm-xcard .gx-card{padding:16px;border-radius:20px;background:#fff;border:2px dashed #b9a8ef;display:flex;flex-direction:column;gap:10px}
    #gm-xcard .gx-card b{font-size:17px;color:#14121f}#gm-xcard .gx-card p{margin:0;font-size:14px;line-height:1.45;color:#5a5470}
    #gm-xcard .gx-open{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:56px;padding:8px 14px;border:0;border-radius:16px;background:#6d4fd1;color:#fff!important;font-size:16px;font-weight:800;cursor:pointer}
    #gm-xcard .gx-open svg{width:22px;height:22px;flex:none}
    html.gm-oed.oe-pop #gm-cats-t{display:none!important}
    #gm-cats .gm-cat{flex:1 1 calc(33.33% - 8px);min-height:44px;padding:8px 10px;border:1.5px solid #d9d0f5;border-radius:14px;background:#fff;color:#2a2345;font-size:14px;font-weight:700;line-height:1.2;cursor:pointer;transition:background .15s,color .15s,border-color .15s}
    html body #gm-cats button.gm-cat{background:#fff!important;background-image:none!important;color:#2a2345!important;border-color:#d9d0f5!important;box-shadow:none!important}
    html body #gm-cats button.gm-cat[aria-pressed="true"]{background:#4b34c9!important;background-image:none!important;border-color:#4b34c9!important;color:#fff!important;box-shadow:0 2px 8px rgba(75,52,201,.35)!important}
    @media (min-width:768px){#gm-cats .gm-cat{flex:0 1 auto;padding:8px 16px}}
    .order-card-new.gm-cat-off,#orderTable tbody tr.gm-cat-off{display:none!important}
    .order-card-new.gm-l-off,#orderTable tbody tr.gm-l-off{display:none!important}
    #gm-lst{display:flex;flex-wrap:wrap;gap:10px;width:100%;margin:0 0 12px}
    #gm-lst button{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:8px 16px;border-radius:14px;border:1.5px solid;font-size:15px;font-weight:700;cursor:pointer}
    #gm-lst button b{font-size:15px}
    html.gm-oed.oe-pop #gm-cats{display:none!important}
</style>
<script>
(function(){
    /* რამდენიმე კატეგორიის ერთდროული მონიშვნა; მონიშვნა რჩება, სანამ ხელით არ მოხსნით */
    var K='gm_order_cats',bar=document.getElementById('gm-cats');if(!bar)return;
    var on={};try{(JSON.parse(localStorage.getItem(K)||'[]')||[]).forEach(function(id){if(bar.querySelector('.gm-cat[data-cat="'+id+'"]'))on[id]=1})}catch(e){}
    try{var old=localStorage.getItem('gm_order_cat');if(old&&!Object.keys(on).length&&bar.querySelector('.gm-cat[data-cat="'+old+'"]'))on[old]=1;localStorage.removeItem('gm_order_cat')}catch(e){}
    function save(){try{var l=Object.keys(on);if(l.length)localStorage.setItem(K,JSON.stringify(l));else localStorage.removeItem(K)}catch(e){}}
    var tg=document.getElementById('gm-cats-t'),opened=false;
    function label(){if(!tg)return;var n=[];if(opened)[].forEach.call(bar.querySelectorAll('.gm-cat'),function(b){if(on[b.getAttribute('data-cat')])n.push(b.textContent.trim())});tg.querySelector('span').textContent='კატეგორია: '+(n.length?n.join(', '):'ყველა')}
    if(tg)tg.addEventListener('click',function(e){e.preventDefault();opened=!opened;tg.setAttribute('aria-expanded',String(opened));document.documentElement.classList.toggle('gm-cats-o',opened);apply()});
    /* 2026-12-12: ტელეფონზე ზოლი „განახლების" გვერდით დგება; „მოვიდა ნივთი…" ბლოკი — პროდუქტების თავში */
    (function place(n){try{var rb=document.querySelector('.oe-who .oe-rfb');if(tg&&rb){if(!rb.parentNode.classList.contains('gm-tb')){var w=document.createElement('div');w.className='gm-tb';rb.parentNode.insertBefore(w,rb);w.appendChild(rb);w.appendChild(tg)}return}}catch(e){}if(n<120)setTimeout(function(){place(n+1)},50)})(0);
    function apply(){
        var any=opened&&Object.keys(on).length>0;label();
        [].forEach.call(bar.querySelectorAll('.gm-cat'),function(b){var p=!!on[b.getAttribute('data-cat')];b.setAttribute('aria-pressed',String(p));
            /* ფერი პირდაპირ ღილაკზე — საიტის საერთო სტილი მას ვეღარ გადაფარავს */
            b.style.setProperty('background',p?'#4b34c9':'#fff','important');b.style.setProperty('background-image','none','important');
            b.style.setProperty('color',p?'#fff':'#2a2345','important');b.style.setProperty('border-color',p?'#4b34c9':'#d9d0f5','important');
            b.style.setProperty('-webkit-text-fill-color',p?'#fff':'#2a2345','important')});
        /* რაოდენობები მონიშნული კატეგორიების მიხედვით + „შესაგროვებელი / შეგროვებული“ ღილაკები (ტელეფონი და კომპიუტერი) */
        var nT=0,nD=0;[].forEach.call(document.querySelectorAll('.order-card-new[data-gm-l]'),function(el){if(any&&!on[el.getAttribute('data-cat')])return;if(el.getAttribute('data-gm-l')==='done')nD++;else nT++});
        var cT=document.getElementById('gm-cnt-todo');var gp=window.__gmPart;if(gp){nT=gp.t;nD=gp.d}if(cT)cT.textContent=String(nT);
        lst();var bt=document.getElementById('gm-l-todo'),bd=document.getElementById('gm-l-done');
        if(bt)bt.querySelector('b').textContent=String(nT);if(bd)bd.querySelector('b').textContent=String(nD);
        paintL();
        [].forEach.call(document.querySelectorAll('.order-card-new[data-gm-l],#orderTable tbody tr[data-gm-l]'),function(el){el.classList.toggle('gm-l-off',!!mode&&el.getAttribute('data-gm-l')!==mode)});
        [].forEach.call(document.querySelectorAll('.order-card-new[data-cat],#orderTable tbody tr[data-cat]'),function(el){el.classList.toggle('gm-cat-off',any&&!on[el.getAttribute('data-cat')])});
    }
    var mode='';
    function lst(){
        if(document.getElementById('gm-lst'))return;
        var host=document.getElementById('mobileFilter');if(!host||!host.parentNode)return;
        var w=document.createElement('div');w.id='gm-lst';w.setAttribute('role','group');w.setAttribute('aria-label','სია');
        w.innerHTML='<button type="button" id="gm-l-todo" data-m="todo" aria-pressed="false"><span>შესაგროვებელი</span><b>0</b></button><button type="button" id="gm-l-done" data-m="done" aria-pressed="false"><span>შეგროვებული</span><b>0</b></button>';
        host.parentNode.insertBefore(w,host.nextSibling);
        w.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;e.preventDefault();var m=b.getAttribute('data-m');mode=mode===m?'':m;apply()});
        /* ნებისმიერ საძიებო ველში (ტელეფონის და კომპიუტერის, ცხრილის ფილტრებიც) კურსორის ჩადგმისას მონიშვნა იხსნება */
        document.addEventListener('focusin',function(e){var t=e.target;if(mode&&t&&t.matches&&t.matches('#filterInput, .filter, input[type=search], input[type=text]:not([name])')&&!t.closest('.modal')){mode='';apply()}},true);
        document.addEventListener('mousedown',function(e){var t=e.target;if(mode&&t&&t.matches&&t.matches('#filterInput, .filter, input[type=search]')){mode='';apply()}},true);
    }
    function paintL(){
        [['gm-l-todo','todo','#4b34c9','#efedf9'],['gm-l-done','done','#1b7a3a','#e3f4e8']].forEach(function(x){var b=document.getElementById(x[0]);if(!b)return;var p=mode===x[1];
            b.setAttribute('aria-pressed',String(p));
            b.style.setProperty('background',p?x[2]:x[3],'important');b.style.setProperty('background-image','none','important');
            b.style.setProperty('border-color',x[2],'important');b.style.setProperty('color',p?'#fff':x[2],'important');b.style.setProperty('-webkit-text-fill-color',p?'#fff':x[2],'important')});
    }
    bar.addEventListener('click',function(e){var b=e.target.closest('.gm-cat');if(!b)return;e.preventDefault();var id=b.getAttribute('data-cat');if(on[id])delete on[id];else on[id]=1;save();apply()});
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
    window.addEventListener('load',apply);
    /* სია შენახვის შემდეგ თავიდან იხატება — ფილტრი და რაოდენობები ხელახლა ედება */
    var tm=0;try{new MutationObserver(function(ms){if(ms.some(function(m){return m.addedNodes.length&&m.target.closest&&m.target.closest('.mobile-orders,#orderTable')})){clearTimeout(tm);tm=setTimeout(apply,30)}}).observe(document.body,{childList:true,subtree:true})}catch(e){}
})();
</script>
@endif
                                    <div id="mobileFilter" class="d-flex align-items-center">
{{-- 2026-12-12: მიღებაში „+ დამატება" აღარ არის — სიაში არმყოფი ნივთი ფიქსირდება ქვემოთ, „ზედმეტად მოსულად" --}}
@if((string) request()->type !== '1')
<a class="btn btn-sm btn-primary shadow btn-xs sharp mr-1 edit-order-detail"
   href="javascript:void(0)">
    <i class="fa fa-plus"></i>
</a>
@endif

<!-- 🔍 SEARCH INPUT -->
<input type="text"
    id="filterInput"
    class="form-control filter mob-filtres"
    data-col="0" autofocus

    style="margin-left: 5px; height: 29px;"
    placeholder="შეიყვანეთ საძიებო სიტყვა">

<!-- 📷 CAMERA SCAN BUTTON -->
<button type="button"
    id="scanBarcodeBtn"
    class="btn btn-sm btn-dark"
    style="margin-left:5px; height:29px;">
   <!-- Uploaded to: SVG Repo, www.svgrepo.com, Transformed by: SVG Repo Mixer Tools -->
<svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">

<g id="SVGRepo_bgCarrier" stroke-width="0"/>

<g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"/>

<g id="SVGRepo_iconCarrier"> <circle cx="12" cy="13" r="3" stroke="#ffffff" stroke-width="1.5"/> <path opacity="0.5" d="M9.77778 21H14.2222C17.3433 21 18.9038 21 20.0248 20.2646C20.51 19.9462 20.9267 19.5371 21.251 19.0607C22 17.9601 22 16.4279 22 13.3636C22 10.2994 22 8.76721 21.251 7.6666C20.9267 7.19014 20.51 6.78104 20.0248 6.46268C19.3044 5.99013 18.4027 5.82123 17.022 5.76086C16.3631 5.76086 15.7959 5.27068 15.6667 4.63636C15.4728 3.68489 14.6219 3 13.6337 3H10.3663C9.37805 3 8.52715 3.68489 8.33333 4.63636C8.20412 5.27068 7.63685 5.76086 6.978 5.76086C5.59733 5.82123 4.69555 5.99013 3.97524 6.46268C3.48995 6.78104 3.07328 7.19014 2.74902 7.6666C2 8.76721 2 10.2994 2 13.3636C2 16.4279 2 17.9601 2.74902 19.0607C3.07328 19.5371 3.48995 19.9462 3.97524 20.2646C5.09624 21 6.65675 21 9.77778 21Z" stroke="#ffffff" stroke-width="1.5"/> <path d="M19 10H18" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/> </g>

</svg>
</button>

<!-- ❌ CLEAR -->
<button type="button"
    onclick="clearFilter()"
    class="btn btn-sm btn-danger"
    style="margin-left: 5px; height: 29px;">
    ✕
</button>

</div>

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
            <th></th>
            <th></th>
            <th></th>
			<th></th>
            <th></th> <!-- filter არ გვინდა -->
        </tr>
    </thead>
										@php
                                            $barcodesText = function ($product) {
        $raw = $product->barcodes ?? null;
        if (blank($raw)) return '';

        if (is_string($raw)) {
            $decoded = json_decode($raw, true);
            $raw = is_array($decoded) ? $decoded : preg_split('/[\s,;|]+/', $raw);
        }

        return collect((array) $raw)->flatten()->filter()->implode(' ');
    };
    $orderProducts = [];
                                            if(\request()->type == 2){
                                            $orderProducts = $order->order_details()->with(['product','admin','user'])->where('status','!=','extra')->orderBy('finished_at')->get();
                                            }else{
                                            $orderProducts = $order->order_details()->with(['product','admin','user'])->where('quantity','>',0)->whereNotNull('finished_at')->orderBy('finished_at')->get();
                                            }
    // 2026-12-10 (სისწრაფე): თითო პროდუქტზე ცალკე მოთხოვნების ნაცვლად — ერთი მოთხოვნა მთელ შეკვეთაზე.
    // შედეგი იგივეა, რაც აქამდე: ცდების რაოდენობა, გაგზავნილი უზუსტობა და საწყობის ნაშთი (Product::product_stocks()-ის წესებით).
    $gmIds = $orderProducts->pluck('id')->all();
    $gmPids = $orderProducts->pluck('product_id')->filter()->unique()->values()->all();
    $gmAttemptsAll = \App\Models\OrderDetailUserAttempt::whereIn('order_detail_id', $gmIds)->selectRaw('order_detail_id, COUNT(*) as c')->groupBy('order_detail_id')->pluck('c', 'order_detail_id');
    $gmAttemptsWrong = \App\Models\OrderDetailUserAttempt::whereIn('order_detail_id', $gmIds)->whereColumn('entered_quantity', '!=', 'expected_quantity')->selectRaw('order_detail_id, COUNT(*) as c')->groupBy('order_detail_id')->pluck('c', 'order_detail_id');
    $gmDiscSent = \App\Models\OrderDiscrepancy::whereIn('order_detail_id', $gmIds)->pluck('order_detail_id')->flip();
    $gmStockCache = [];
    $gmStock = function ($product, $stockKey) use (&$gmStockCache, $gmPids) {
        $k = (string) $stockKey;
        if (!array_key_exists($k, $gmStockCache)) {
            $me = currentUser();
            $q = \App\Models\ProductStock::query()->whereIn('product_id', $gmPids)->where('quantity', '>', 0)->where('stock_id', $stockKey);
            if ($me->hasRole('საბითუმო')) {
                $q->where('stock_id', 693079)->whereHas('stock', function ($st) { return $st->where('is_published', 1); });
            } elseif (!($me->hasRole('ადმინისტრატორი') || $me->hasRole('თანამშრომელი'))) {
                $q->whereHas('stock', function ($st) { return $st->where('is_published', 1); });
            }
            $gmStockCache[$k] = $q->selectRaw('product_id, SUM(quantity) as s')->groupBy('product_id')->pluck('s', 'product_id');
        }
        return $gmStockCache[$k][$product->id] ?? 0;
    };
    // სიაში პატარა ფოტო (250 პიქსელი, ~27 კბ) დიდის (1200×1500, ~230 კბ) ნაცვლად; დიდი იხსნება მხოლოდ ფოტოზე დაჭერისას.
    $gmThumb = function ($product) { return ($product && $product->img) ? '/storage/images/thumbnail/' . $product->img : ($product ? $product->get_image : ''); };
										@endphp
    <tbody>
@php
    // 2026-12-10: განახლებისას ჯერ მხოლოდ ის ბარათები, სადაც თანამშრომელი დგას (ქუქი gm_pos); სრული სია — ფონზე (X-Gm-Soft)
    $gmFullR = request()->hasHeader('X-Gm-Soft') || request()->has('gmfull') || $orderProducts->count() <= 24;
    $gmI = 0; $gmJ = 0; $gmFrom = 1; $gmTo = 24;
    if (!$gmFullR && preg_match('/^(\d+)\.(\d+)$/', (string) ($_COOKIE['gm_pos'] ?? ''), $gmM) && (int) $gmM[1] === (int) request()->segment(4) && preg_match('/max-age=0|no-cache/i', (string) request()->header('Cache-Control'))) { $gmFrom = max(1, (int) $gmM[2] - 3); $gmTo = $gmFrom + 23; }
@endphp
@if(($gmOv = ($_COOKIE['gm_ov'] ?? '')) !== 'm')
        @foreach($orderProducts as $orderDetail)
        @if(!$gmFullR && ++$gmJ > 25) @break @endif
        <tr data-cat="{{ isset($gmTopOf) ? $gmTopOf($orderDetail->product->category_id ?? 0) : '' }}" data-gm-l="{{ (\request()->type == 2 ? $orderDetail->finished_at : $orderDetail->user_finished_at) ? 'done' : 'todo' }}" class="{{ $orderDetail->status == 'removed' ? 'removed' : '' }} {{ $orderDetail->finished_at && \request()->type == 2 ? 'green' : '' }} {{ $orderDetail->user_finished_at && \request()->type == 1 ? 'green' : '' }}">
        <td >
    <div class="product-box">
    <div class="product-img">
    <img src="{{ $gmThumb($orderDetail->product) }}" data-full="{{ $orderDetail->product->get_image }}" onerror="this.onerror=null;this.src=this.getAttribute('data-full')" loading="lazy" decoding="async" width="70" height="70"
     class="preview-img lazy"
     style="cursor:pointer;">
</div>

        <div class="product-info">
            <div class="product-title">
            #{{ $orderDetail->product->barcode }}

            </div>

            <div class="product-barcode">
            {{ $orderDetail->product->title }}
            </div>

            <span class="d-none">{{ $barcodesText($orderDetail->product) }}</span>
        </div>
    </div>
</td>
            <td data-label="რ-ბა">
				@if($order->stock_id && \request()->type == 2)
				{{ $gmStock($orderDetail->product, $order->stock->infinati_stock_id) }}
				@elseif(\request()->type == 1)
				{{ $gmStock($orderDetail->product, currentUser()->stock->infinati_stock_id) }}
				@endif
			</td>
            <td data-label="ფასი">{{ number_format($orderDetail->base_price,2) }}</td>
            <td data-label="რაოდენობა" class="old-qty">@if(\request()->type == 2) {{ $orderDetail->quantity }} @endif @if(currentUser()->hasRole('ადმინისტრატორი'))
                    <a href="javascript:void(0)" class="btn btn-outline-info mb-2 show-quantity-attempts" data-id="{{ $orderDetail->id }}" data-title="{{ $orderDetail->product->title }}" title="ლოგების ნახვა" style="font-size: 11px; margin-left: 5px;">
                        {{ $gmAttemptsAll[$orderDetail->id] ?? 0 }}
                        <i class="fa fa-eye"></i>
                    </a>
                @endif</td>


            <td >
    @if($orderDetail->status == 'active')
    <div class="action-wrap">
		@if(\request()->type == 2 && !$orderDetail->finished_at)
    <a class="btn btn-primary edit-order-detail" data-id="{{ $orderDetail->id }}">
            <i class="fa fa-edit"></i> <span>შეცვლა</span>
        </a>
		@endif
		@if(\request()->type == 1 && !$orderDetail->new_quantity)

                <input
                    type="number"
                    class="form-control new-qty"
                    min="1"
                    max="{{ $orderDetail->new_quantity }}"
                    value="{{ $orderDetail->new_quantity }}"
                    data-id="{{ $orderDetail->id }}"
                >
         <a class="btn btn-success save-qty" data-id="{{ $orderDetail->id }}">
            💾 <span>შენახვა</span>
        </a>


		@endif


		@if(\request()->type == 2 && !$orderDetail->finished_at)
		<input
                    type="hidden"
                    class="form-control new-qty"
                    min="1"
                    max="{{ $orderDetail->quantity }}"
                    value="{{ $orderDetail->quantity }}"
                    data-id="{{ $orderDetail->id }}"
                >
		<a class="btn btn-success save-qty" data-id="{{ $orderDetail->id }}">
            💾 <span>შენახვა</span>
        </a>
		<a type="submit" href="javascript:void(0)" data-id="{{ $orderDetail->product->id }}" class="btn btn-outline-primary waves-effect waves-light mb-2 quantity_update">
	        ნაშთის განახლება
	    </a>
		@elseif($orderDetail->finished_at)
		<p>{{ $orderDetail->admin->full_name ?? ($orderDetail->order_detail_user_attempts()->latest()->first()->user->full_name ?? '-') }}</p>
				<p>{{ Carbon\Carbon::parse($orderDetail->finished_at)->format('d.m.Y H:i') }}</p>
		@endif


    </div>
				@elseif(\request()->type == 2 && $orderDetail->finished_at)
				<p>{{ $orderDetail->admin->full_name ?? '-' }}</p>
				<p>{{ Carbon\Carbon::parse($orderDetail->finished_at)->format('d.m.Y H:i') }}</p>

				@elseif(\request()->type == 1 && $orderDetail->user_finished_at)
    @endif
</td>
        </tr>
        @endforeach
@endif
    </tbody>
</table>

<!-- for mobiles -->

{{-- 2026-12-10 (სისწრაფე): ხატულების ნახაზი ერთხელ იწერება აქ და ყველა ბარათი მას იყენებს (<use>). აქამდე თითო ბარათში
     ~14 კბ ნახაზი მეორდებოდა — 250 პროდუქტიან შეკვეთაზე გვერდის 5 მბ-დან ~3.5 მბ მხოლოდ ეს იყო. --}}
<svg aria-hidden="true" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden"><defs>
<g id="gm-i-f3cee334"><g id="SVGRepo_bgCarrier" stroke-width="0"/> <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"/> <g id="SVGRepo_iconCarrier"> <path d="M256,409.7,152.05,305.75,173.5,284.3l67.33,67.32V34h30.34V351.62L338.5,284.3,360,305.75ZM445.92,351v93.22a3.61,3.61,0,0,1-3.47,3.48H69.15a3.3,3.3,0,0,1-3.07-3.48V351H35.74v93.22A33.66,33.66,0,0,0,69.15,478h373.3a33.85,33.85,0,0,0,33.81-33.82V351Z"/> </g></g>
<g id="gm-i-f0618426"><title>barcode</title> <path d="M0 25.281h0.781v-18.563h-0.781v18.563zM2.344 25.281h1.531v-18.563h-1.531v18.563zM5.406 25.281h1.563v-18.563h-1.563v18.563zM8.5 25.281h3.125v-18.563h-3.125v18.563zM13.156 25.281h2.344v-18.563h-2.344v18.563zM17.031 25.281h1.563v-18.563h-1.563v18.563zM20.125 25.281h0.781v-18.563h-0.781v18.563zM22.469 25.281h1.531v-18.563h-1.531v18.563z"></path></g>
<g id="gm-i-052bd8eb"><g id="SVGRepo_bgCarrier" stroke-width="0"/> <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"/> <g id="SVGRepo_iconCarrier"> <path d="M2 16.9C2 15.5906 2 14.9359 2.29472 14.455C2.45963 14.1859 2.68589 13.9596 2.955 13.7947C3.43594 13.5 4.09063 13.5 5.4 13.5H6.5C8.38562 13.5 9.32843 13.5 9.91421 14.0858C10.5 14.6716 10.5 15.6144 10.5 17.5V18.6C10.5 19.9094 10.5 20.5641 10.2053 21.045C10.0404 21.3141 9.81411 21.5404 9.545 21.7053C9.06406 22 8.40937 22 7.1 22C5.13594 22 4.15391 22 3.4325 21.5579C3.02884 21.3106 2.68945 20.9712 2.44208 20.5675" stroke="#b5a6f0" stroke-width="1.5" stroke-linecap="round"/> <path d="M22 7.1C22 8.40937 22 9.06406 21.7053 9.545C21.5404 9.81411 21.3141 10.0404 21.045 10.2053C20.5641 10.5 19.9094 10.5 18.6 10.5H17.5C15.6144 10.5 14.6716 10.5 14.0858 9.91421C13.5 9.32843 13.5 8.38562 13.5 6.5V5.4C13.5 4.09063 13.5 3.43594 13.7947 2.955C13.9596 2.68589 14.1859 2.45963 14.455 2.29472C14.9359 2 15.5906 2 16.9 2C18.8641 2 19.8461 2 20.5675 2.44208C20.9712 2.68945 21.3106 3.02884 21.5579 3.4325" stroke="#b5a6f0" stroke-width="1.5" stroke-linecap="round"/> <path d="M16.5 6.25C16.5 5.73459 16.5 5.47689 16.6291 5.29493C16.6747 5.23072 16.7307 5.17466 16.7949 5.12911C16.9769 5 17.2346 5 17.75 5C18.2654 5 18.5231 5 18.7051 5.12911C18.7693 5.17466 18.8253 5.23072 18.8709 5.29493C19 5.47689 19 5.73459 19 6.25C19 6.76541 19 7.02311 18.8709 7.20507C18.8253 7.26928 18.7693 7.32534 18.7051 7.37089C18.5231 7.5 18.2654 7.5 17.75 7.5C17.2346 7.5 16.9769 7.5 16.7949 7.37089C16.7307 7.32534 16.6747 7.26928 16.6291 7.20507C16.5 7.02311 16.5 6.76541 16.5 6.25Z" fill="#b5a6f0"/> <path d="M12.75 22C12.75 22.4142 13.0858 22.75 13.5 22.75C13.9142 22.75 14.25 22.4142 14.25 22H12.75ZM14.3889 13.8371L14.8055 14.4607L14.8055 14.4607L14.3889 13.8371ZM13.8371 14.3889L13.2135 13.9722L13.2135 13.9722L13.8371 14.3889ZM19 12.75H17V14.25H19V12.75ZM12.75 19V22H14.25V19H12.75ZM17 12.75C16.3134 12.75 15.742 12.7491 15.281 12.796C14.8075 12.8441 14.3682 12.9489 13.9722 13.2135L14.8055 14.4607C14.914 14.3882 15.078 14.3244 15.4328 14.2883C15.8002 14.2509 16.2822 14.25 17 14.25V12.75ZM14.25 17C14.25 16.2822 14.2509 15.8002 14.2883 15.4328C14.3244 15.078 14.3882 14.914 14.4607 14.8055L13.2135 13.9722C12.9489 14.3682 12.8441 14.8075 12.796 15.281C12.7491 15.742 12.75 16.3134 12.75 17H14.25ZM13.9722 13.2135C13.6719 13.4141 13.4141 13.6719 13.2135 13.9722L14.4607 14.8055C14.5519 14.669 14.669 14.5519 14.8055 14.4607L13.9722 13.2135Z" fill="#b5a6f0"/> <path d="M22.75 13.5C22.75 13.0858 22.4142 12.75 22 12.75C21.5858 12.75 21.25 13.0858 21.25 13.5H22.75ZM20.7654 21.8478L21.0524 22.5407L21.0524 22.5407L20.7654 21.8478ZM21.8478 20.7654L21.1548 20.4784V20.4784L21.8478 20.7654ZM17 22.75H19V21.25H17V22.75ZM22.75 17V13.5H21.25V17H22.75ZM19 22.75C19.4557 22.75 19.835 22.7504 20.1454 22.7292C20.4625 22.7076 20.762 22.661 21.0524 22.5407L20.4784 21.1548C20.4012 21.1868 20.284 21.2163 20.0433 21.2327C19.7958 21.2496 19.4762 21.25 19 21.25V22.75ZM21.25 19C21.25 19.4762 21.2496 19.7958 21.2327 20.0433C21.2163 20.284 21.1868 20.4012 21.1548 20.4784L22.5407 21.0524C22.661 20.762 22.7076 20.4625 22.7292 20.1454C22.7504 19.835 22.75 19.4557 22.75 19H21.25ZM21.0524 22.5407C21.7262 22.2616 22.2616 21.7262 22.5407 21.0524L21.1548 20.4784C21.028 20.7846 20.7846 21.028 20.4784 21.1549L21.0524 22.5407Z" fill="#b5a6f0"/> <path d="M2 7.1C2 5.13594 2 4.15391 2.44208 3.4325C2.68945 3.02884 3.02884 2.68945 3.4325 2.44208C4.15391 2 5.13594 2 7.1 2C8.40937 2 9.06406 2 9.545 2.29472C9.81411 2.45963 10.0404 2.68589 10.2053 2.955C10.5 3.43594 10.5 4.09063 10.5 5.4V6.5C10.5 8.38562 10.5 9.32843 9.91421 9.91421C9.32843 10.5 8.38562 10.5 6.5 10.5H5.4C4.09063 10.5 3.43594 10.5 2.955 10.2053C2.68589 10.0404 2.45963 9.81411 2.29472 9.545C2 9.06406 2 8.40937 2 7.1Z" stroke="#b5a6f0" stroke-width="1.5"/> <path d="M5 6.25C5 5.73459 5 5.47689 5.12911 5.29493C5.17466 5.23072 5.23072 5.17466 5.29493 5.12911C5.47689 5 5.73459 5 6.25 5C6.76541 5 7.02311 5 7.20507 5.12911C7.26928 5.17466 7.32534 5.23072 7.37089 5.29493C7.5 5.47689 7.5 5.73459 7.5 6.25C7.5 6.76541 7.5 7.02311 7.37089 7.20507C7.32534 7.26928 7.26928 7.32534 7.20507 7.37089C7.02311 7.5 6.76541 7.5 6.25 7.5C5.73459 7.5 5.47689 7.5 5.29493 7.37089C5.23072 7.32534 5.17466 7.26928 5.12911 7.20507C5 7.02311 5 6.76541 5 6.25Z" fill="#b5a6f0"/> <path d="M5 17.75C5 17.2346 5 16.9769 5.12911 16.7949C5.17466 16.7307 5.23072 16.6747 5.29493 16.6291C5.47689 16.5 5.73459 16.5 6.25 16.5C6.76541 16.5 7.02311 16.5 7.20507 16.6291C7.26928 16.6747 7.32534 16.7307 7.37089 16.7949C7.5 16.9769 7.5 17.2346 7.5 17.75C7.5 18.2654 7.5 18.5231 7.37089 18.7051C7.32534 18.7693 7.26928 18.8253 7.20507 18.8709C7.02311 19 6.76541 19 6.25 19C5.73459 19 5.47689 19 5.29493 18.8709C5.23072 18.8253 5.17466 18.7693 5.12911 18.7051C5 18.5231 5 18.2654 5 17.75Z" fill="#b5a6f0"/> <path d="M16 17.75C16 17.0478 16 16.6967 16.1685 16.4444C16.2415 16.3352 16.3352 16.2415 16.4444 16.1685C16.6967 16 17.0478 16 17.75 16C18.4522 16 18.8033 16 19.0556 16.1685C19.1648 16.2415 19.2585 16.3352 19.3315 16.4444C19.5 16.6967 19.5 17.0478 19.5 17.75C19.5 18.4522 19.5 18.8033 19.3315 19.0556C19.2585 19.1648 19.1648 19.2585 19.0556 19.3315C18.8033 19.5 18.4522 19.5 17.75 19.5C17.0478 19.5 16.6967 19.5 16.4444 19.3315C16.3352 19.2585 16.2415 19.1648 16.1685 19.0556C16 18.8033 16 18.4522 16 17.75Z" fill="#b5a6f0"/> </g></g>
<g id="gm-i-9111cee2"><g> <path fill="#231F20" d="M62.828,37.172L48.347,22.69l0.012,0.011C48.764,21.201,49,19.629,49,18c0-9.94-8.059-18-18-18 c-1.663,0-3.266,0.244-4.793,0.666C25.557,0.236,24.791,0,24,0H4C1.791,0,0,1.791,0,4v20c0,1.061,0.422,2.078,1.172,2.828l36,36 C37.952,63.609,38.977,64,40,64s2.048-0.391,2.828-1.172l20-20C64.391,41.267,64.391,38.733,62.828,37.172z M31,2.001 c8.837,0,16,7.163,16,16c0,1.003-0.117,2.088-0.295,3.048l-1.77-1.77l-0.024-0.025C44.949,18.855,45,18.383,45,18.001 c0-7.731-6.268-14-14-14c-0.432,0-0.856,0.026-1.278,0.064c-0.82,0.074-1.616,0.228-2.391,0.438 c-3.525,0.955-6.49,3.249-8.327,6.308c-0.345,0.573-0.66,1.165-0.921,1.788C17.387,14.262,17,16.086,17,18.001 c0,0.617,0.131,1.817,0.131,1.817S16.396,20,16,20c-0.303,0-0.595-0.04-0.878-0.104c-0.033-0.008-0.038-0.008,0,0 C15.049,19.273,15,18.644,15,18.001c0-2.118,0.421-4.134,1.168-5.983c0.268-0.662,0.577-1.299,0.927-1.913 c1.899-3.337,4.963-5.915,8.64-7.198c0.72-0.252,1.458-0.461,2.221-0.607C28.941,2.108,29.958,2.001,31,2.001z M42.965,17.309 L31.692,6.036C37.765,6.383,42.617,11.235,42.965,17.309z M20,16c0,0.991-0.371,1.885-0.971,2.579 C19.021,18.387,19,18.197,19,18.001c0-1.301,0.213-2.55,0.596-3.724C19.848,14.801,20,15.381,20,16z M13,18 c0,0.211,0.022,0.418,0.031,0.627C12.402,17.924,12,17.018,12,16c0-1.397,0.72-2.625,1.806-3.34C13.282,14.348,13,16.141,13,18z M61.414,41.414l-20.001,20C41.036,61.792,40.534,62,40,62s-1.036-0.208-1.414-0.586l-36-36C2.214,25.041,2,24.525,2,24V4 c0-1.104,0.897-2,2-2h18.778c-3.446,1.775-6.235,4.627-7.94,8.115C12.081,10.656,10,13.084,10,16c0,3.313,2.687,6,6,6s6-2.687,6-6 c0-1.488-0.545-2.848-1.443-3.896c1.748-3.088,4.822-5.316,8.451-5.924l32.406,32.406C61.792,38.964,62,39.466,62,40 S61.792,41.036,61.414,41.414z"/> <path fill="#231F20" d="M50.122,37.88c-1.17-1.17-3.073-1.171-4.243-0.001l-7.984,7.984c-1.169,1.169-1.212,3.116-0.042,4.286 c1.168,1.17,3.108,1.134,4.278-0.036l7.992-7.99h-0.002C51.291,40.953,51.291,39.049,50.122,37.88z M48.707,40.709l-7.96,7.96 c-0.391,0.391-1.092,0.457-1.48,0.066c-0.391-0.391-0.34-1.074,0.051-1.465l7.976-7.976c0.391-0.391,1.023-0.391,1.414,0 C49.098,39.684,49.098,40.318,48.707,40.709z"/> <path fill="#231F20" d="M42.122,34.124c1.17-1.17,1.17-3.074,0.001-4.243c-1.17-1.17-3.073-1.171-4.243-0.001l-7.984,7.984 c-1.169,1.169-1.212,3.116-0.042,4.286c1.168,1.17,3.108,1.134,4.278-0.036l7.992-7.99H42.122z M40.708,32.71l-7.96,7.96 c-0.391,0.391-1.092,0.457-1.48,0.066c-0.391-0.391-0.34-1.074,0.051-1.465l7.976-7.976c0.391-0.391,1.023-0.391,1.414,0 C41.099,31.685,41.099,32.319,40.708,32.71z"/> <path fill="#231F20" d="M34.118,26.12c1.17-1.17,1.17-3.074,0.001-4.243c-1.17-1.17-3.073-1.171-4.243-0.001l-7.984,7.984 c-1.169,1.169-1.212,3.116-0.042,4.286c1.168,1.17,3.108,1.134,4.278-0.036l7.992-7.99H34.118z M32.704,24.706l-7.96,7.96 c-0.391,0.391-1.092,0.457-1.48,0.066c-0.391-0.391-0.34-1.074,0.051-1.465l7.976-7.976c0.391-0.391,1.023-0.391,1.414,0 C33.095,23.681,33.095,24.315,32.704,24.706z"/> </g></g>
<g id="gm-i-9053a958"><g id="SVGRepo_bgCarrier" stroke-width="0"/> <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"/> <g id="SVGRepo_iconCarrier"> <path fill-rule="evenodd" d="M19,13 C20.6568542,13 22,14.3431458 22,16 L22,19 C22,20.6568542 20.6568542,22 19,22 L16,22 C14.3431458,22 13,20.6568542 13,19 L13,16 C13,14.3431458 14.3431458,13 16,13 L19,13 Z M8,13 C9.65685425,13 11,14.3431458 11,16 L11,19 C11,20.6568542 9.65685425,22 8,22 L5,22 C3.34314575,22 2,20.6568542 2,19 L2,16 C2,14.3431458 3.34314575,13 5,13 L8,13 Z M19,15 L16,15 C15.4477153,15 15,15.4477153 15,16 L15,19 C15,19.5522847 15.4477153,20 16,20 L19,20 C19.5522847,20 20,19.5522847 20,19 L20,16 C20,15.4477153 19.5522847,15 19,15 Z M8,15 L5,15 C4.44771525,15 4,15.4477153 4,16 L4,19 C4,19.5522847 4.44771525,20 5,20 L8,20 C8.55228475,20 9,19.5522847 9,19 L9,16 C9,15.4477153 8.55228475,15 8,15 Z M8,2 C9.65685425,2 11,3.34314575 11,5 L11,8 C11,9.65685425 9.65685425,11 8,11 L5,11 C3.34314575,11 2,9.65685425 2,8 L2,5 C2,3.34314575 3.34314575,2 5,2 L8,2 Z M19,2 C20.6568542,2 22,3.34314575 22,5 L22,8 C22,9.65685425 20.6568542,11 19,11 L16,11 C14.3431458,11 13,9.65685425 13,8 L13,5 C13,3.34314575 14.3431458,2 16,2 L19,2 Z M8,4 L5,4 C4.44771525,4 4,4.44771525 4,5 L4,8 C4,8.55228475 4.44771525,9 5,9 L8,9 C8.55228475,9 9,8.55228475 9,8 L9,5 C9,4.44771525 8.55228475,4 8,4 Z M19,4 L16,4 C15.4477153,4 15,4.44771525 15,5 L15,8 C15,8.55228475 15.4477153,9 16,9 L19,9 C19.5522847,9 20,8.55228475 20,8 L20,5 C20,4.44771525 19.5522847,4 19,4 Z"/> </g></g>
<g id="gm-i-b51103ef"><g id="SVGRepo_bgCarrier" stroke-width="0"/> <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"/> <g id="SVGRepo_iconCarrier"> <circle cx="12" cy="12" r="10" stroke="#0c8a3d" stroke-width="1.5"/> <path d="M8.5 12.5L10.5 14.5L15.5 9.5" stroke="#0c8a3d" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/> </g></g>
<g id="gm-i-809926a5"><path d="M18.5 19.5L20 21M11 14C7.13401 14 4 17.134 4 21H11M19 17.5C19 18.8807 17.8807 20 16.5 20C15.1193 20 14 18.8807 14 17.5C14 16.1193 15.1193 15 16.5 15C17.8807 15 19 16.1193 19 17.5ZM15 7C15 9.20914 13.2091 11 11 11C8.79086 11 7 9.20914 7 7C7 4.79086 8.79086 3 11 3C13.2091 3 15 4.79086 15 7Z" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>
<g id="gm-i-fe057f65"><path d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21Z" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/> <path d="M12 6V12" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/> <path d="M16.24 16.24L12 12" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g>
</defs></svg>
<script>window.__gmOrdMe=@json(optional(currentUser())->full_name);</script>
<div class="mobile-orders">


@php
$collected = $orderProducts->filter(function($item){
    if(request()->type == 2){
        return !is_null($item->finished_at);
    }

    if(request()->type == 1){
        return !is_null($item->user_finished_at);
    }

    return false;
});

$type = request()->type;

$notCollected = $orderProducts->filter(function($item) use ($type){
    if($type == 2){
        return is_null($item->finished_at);
    }

    if($type == 1){
        return is_null($item->user_finished_at);
    }

    return false;
});
@endphp





@if((string) request()->type === '1' && (int) $order->order_type === 3 && $notCollected->count() === 0 && (currentUser()->hasRole('ადმინისტრატორი') || (int) currentUser()->stock_id === (int) $order->admin_stock_id))
<div id="gm-xcard"><div class="gx-card">
        <b>ყველა პროდუქტი დათვლილია</b>
        <p>თუ ამანათში მოვიდა ნივთი, რომელიც ამ სიაში არ წერია, დააფიქსირე აქ. ჩაიწერება უზუსტობად და ადმინი განიხილავს.</p>
        <button type="button" class="gx-open"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>მოვიდა ნივთი, რომელიც სიაში არ არის</span></button>
    </div></div>
@endif
@if(!$gmFullR)<script>window.__gmPart={t:{{ $notCollected->count() }},d:{{ $collected->count() }}};</script>@endif
@if(($gmOv ?? '') !== 'd')
<!-- ⚪ NOT COLLECTED -->
@if($notCollected->count())
<div class="section-title pending" style="    color: #2f6bff;margin-bottom: 10px;">
<svg fill="#2f6bff" width="15px" height="15px" viewBox="0 0 512 512" data-name="Layer 1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" stroke="#2f6bff"><use href="#gm-i-f3cee334" xlink:href="#gm-i-f3cee334"/></svg>
შესაგროვებელი პროდუქტები
<span id="gm-cnt-todo" style="background: #e7f1ee; font-size: 10px; padding: 5px; border-radius: 5px;">
{{ $notCollected->count() }}
</span>


</div>

        @foreach($notCollected as $orderDetail)
        @php $gmI++; @endphp
        @if(!$gmFullR && ($gmI < $gmFrom || $gmI > $gmTo)) @continue @endif


            <div data-cat="{{ isset($gmTopOf) ? $gmTopOf($orderDetail->product->category_id ?? 0) : '' }}" data-gm-i="{{ $gmI }}" data-gm-l="todo" class="order-card-new {{ ($orderDetail->finished_at && \request()->type == 2) ? 'finished' : '' }} {{ ($orderDetail->user_finished_at && \request()->type == 1) ? 'finished' : '' }} "
                 data-search="
        {{ strtolower($orderDetail->product->title) }}
        {{ $orderDetail->product->barcode }}
        {{ strtolower($barcodesText($orderDetail->product)) }}
     ">

                <div class="order-row">

                    @if($orderDetail->product->get_image)
                        <img src="{{ $gmThumb($orderDetail->product) }}" data-full="{{ $orderDetail->product->get_image }}" onerror="this.onerror=null;this.src=this.getAttribute('data-full')" loading="lazy" decoding="async" width="100" height="100" class="product-img-new preview-img lazy">
                        @if(\request()->type == 2)

                            <div style="position: absolute; margin-top: 85px; text-align: center; background: #eef2fd; padding: 1px; font-size: 11px; border-radius: 5px; width: 85px;">
                                <div style="font-size: 25px;  font-weight: bold; font-family: tahoma; color: red;"> {{ $orderDetail->quantity }} </div>

                            </div>

                        @endif
                    @else
                        <div class="no-img product-img-new">
                            <svg width="28" height="28" viewBox="0 0 24 24">
                                <path d="M3 7L12 2L21 7V17L12 22L3 17V7Z"
                                      stroke="#999"
                                      stroke-width="1.5"
                                      fill="#eee"/>
                            </svg>
                        </div>
                        @if(\request()->type == 2)

                            <div style="position: absolute; margin-top: 90px; text-align: center; background: #eaefe6; padding: 5px; font-size: 11px; border-radius: 5px; color: green;width:85px;">
                                <div style="font-size: 20px; margin-bottom: -6px;">რანოდება  {{ $orderDetail->quantity }} </div>

                            </div>
                        @endif
                    @endif

                    <div style="flex:1">


                        <div class="barcode-blue d-flex" style="       font-size: 15px; padding-left: 0px;">
                            <div style="    margin-right: 10px;border-radius: 5px 5px;background: #2f6bff;">
                                <svg style="    filter: brightness(0) saturate(100%) invert(83%) sepia(100%) saturate(0%) hue-rotate(184deg) brightness(107%) contrast(106%);" fill="#000000" width="40px" height="30px" viewBox="-4 0 32 32" version="1.1" xmlns="https://www.w3.org/2000/svg"><use href="#gm-i-f0618426" xlink:href="#gm-i-f0618426"/></svg>
                            </div>
                            <span style="margin-top: -4px; font-size: 17px;">{{ $orderDetail->product->barcode }}</span>

                            <span style="color: #444444b5; font-size: 10px; position: absolute; margin-left: 50px; margin-top: 18px;">შტრიხ კოდი</span>


                        </div>


                        <div class="datamatrix-box">
                            <svg width="15px" height="15px" viewBox="0 0 24 24" fill="none" xmlns="https://www.w3.org/2000/svg"><use href="#gm-i-052bd8eb" xlink:href="#gm-i-052bd8eb"/></svg>

                            <span style="    font-size: 10px;
    margin-left: 10px;
    margin-right: 10px;">
 კოდი:
</span><span style="font-weight: bold; font-size: 14px; margin-top: 5px;">
                {{ $orderDetail->product->id }}
                </span>
                        </div>


                        <div class="product-title-new">
                            {{ $orderDetail->product->title }}
                        </div>


                        <div class="product-meta" >
                            <div class="d-flex" style="">


                                <div>
                                    <svg version="1.0" id="Layer_1" xmlns="https://www.w3.org/2000/svg" xmlns:xlink="https://www.w3.org/1999/xlink"
                                         width="12px" height="12px" viewBox="0 0 64 64" enable-background="new 0 0 64 64" xml:space="preserve"><use href="#gm-i-9111cee2" xlink:href="#gm-i-9111cee2"/></svg>
                                    {{ number_format($orderDetail->base_price,2) }} ₾

                                </div>
                                @if(\request()->type == 2)
                                    <div style="    font-size: 12px;
    margin-left: 5px;">
                                        საწყობის რაო:
                                        @if($order->stock_id && \request()->type == 2)
                                            {{ $gmStock($orderDetail->product, $order->stock->infinati_stock_id) }}
                                        @endif
                                    </div>
                                @endif
                            </div>
                        </div>

                    </div>

                </div>

                @if($orderDetail->status == 'active')



                    @if(\request()->type == 2 && !$orderDetail->finished_at)
                        <div class="qty-row">

                            <div class="d-flex">






                                <input
                                        type="hidden"
                                        class="form-control new-qty "
                                        min="1"
                                        max="{{ $orderDetail->quantity }}"
                                        value="{{ $orderDetail->quantity }}"
                                        data-id="{{ $orderDetail->id }}"
                                >
                                <img data-src="{{ $gmThumb($orderDetail->product) }}" data-full="{{ $orderDetail->product->get_image }}" class="product-img-new lazy" style="display:none">


                                <a class="btn btn-primary edit-order-detail" data-id="{{ $orderDetail->id }}" style="height:35px;margin-right: 8px;">
                                    <i class="fa fa-edit"></i> <span style="font-size: 11px;">შეცვლა</span>
                                </a>


                                <a class="btn btn-success save-qty" data-id="{{ $orderDetail->id }}" data-sum="{{ $orderDetail->quantity }}" style="      height: 35px;
    margin-right: 10px;
    background: #34c38f;
    border: 0;
">
                                    <svg width="12px" height="12px" viewBox="0 0 32 32" version="1.1" xmlns="https://www.w3.org/2000/svg" xmlns:xlink="https://www.w3.org/1999/xlink" xmlns:sketch="https://www.bohemiancoding.com/sketch/ns" fill="#000000">

                                        <g id="SVGRepo_bgCarrier" stroke-width="0"/>

                                        <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"/>

                                        <g id="SVGRepo_iconCarrier"> <title>save-floppy</title> <desc>Created with Sketch Beta.</desc> <defs> </defs> <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" sketch:type="MSPage"> <g id="Icon-Set" sketch:type="MSLayerGroup" transform="translate(-152.000000, -515.000000)" fill="#ffffff"> <path d="M171,525 C171.552,525 172,524.553 172,524 L172,520 C172,519.447 171.552,519 171,519 C170.448,519 170,519.447 170,520 L170,524 C170,524.553 170.448,525 171,525 L171,525 Z M182,543 C182,544.104 181.104,545 180,545 L156,545 C154.896,545 154,544.104 154,543 L154,519 C154,517.896 154.896,517 156,517 L158,517 L158,527 C158,528.104 158.896,529 160,529 L176,529 C177.104,529 178,528.104 178,527 L178,517 L180,517 C181.104,517 182,517.896 182,519 L182,543 L182,543 Z M160,517 L176,517 L176,526 C176,526.553 175.552,527 175,527 L161,527 C160.448,527 160,526.553 160,526 L160,517 L160,517 Z M180,515 L156,515 C153.791,515 152,516.791 152,519 L152,543 C152,545.209 153.791,547 156,547 L180,547 C182.209,547 184,545.209 184,543 L184,519 C184,516.791 182.209,515 180,515 L180,515 Z" id="save-floppy" sketch:type="MSShapeGroup"> </path> </g> </g> </g>

                                    </svg>
                                    <span style="font-size: 11px;">შენახვა</span>
                                </a>
                                <a type="submit" href="javascript:void(0)" data-id="{{ $orderDetail->product->id }}" class="btn btn-outline-primary waves-effect waves-light mb-2 quantity_update" style="font-size: 11px;">
                                    <svg fill="#556ee6" width="12px" height="12px" viewBox="0 0 24 24" xmlns="https://www.w3.org/2000/svg"><use href="#gm-i-9053a958" xlink:href="#gm-i-9053a958"/></svg>
                                    განახლება
                                </a>
                            </div>






                        </div>

                    @endif



                    @if(\request()->type == 1 && !$orderDetail->new_quantity)


                        <div class="qty-row">

                            <button class="minus btn-decrement">-</button>



                            <input
                                    type="number"
                                    class="form-control qty-input quantity-field new-qty"
                                    min="1"
                                    max="{{ $orderDetail->new_quantity }}"
                                    value="{{ $orderDetail->new_quantity }}"
                                    data-id="{{ $orderDetail->id }}"
                            >

                            <img data-src="{{ $gmThumb($orderDetail->product) }}" data-full="{{ $orderDetail->product->get_image }}" class="product-img-new lazy" style="display:none">

                            <button class="plus btn-increment">+</button>





                            <button class="done-btn save-qty" data-id="{{ $orderDetail->id }}" style="color:#fff;    font-size: 10px;">
                                <svg width="15px" height="15px" style="margin-right: 5px;" viewBox="0 0 512 512" xmlns="https://www.w3.org/2000/svg" fill="#000000">

                                    <g id="SVGRepo_bgCarrier" stroke-width="0"/>

                                    <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"/>

                                    <g id="SVGRepo_iconCarrier"> <defs> <style>.cls-1{fill:none;stroke:#367d2f;stroke-linecap:round;stroke-linejoin:round;stroke-width:20px;}</style> </defs> <g data-name="Layer 2" id="Layer_2"> <g data-name="E408, Success, Media, media player, multimedia" id="E408_Success_Media_media_player_multimedia"> <circle class="cls-1" cx="256" cy="256" r="246"/> <polyline class="cls-1" points="115.54 268.77 200.67 353.9 396.46 158.1"/> </g> </g> </g>

                                </svg>
                                შენახვა
                            </button>

                        </div>

                            @php
                                $attemptCount = $gmAttemptsWrong[$orderDetail->id] ?? 0;

                                $product = $orderDetail->product;

                                $discrepancySent = isset($gmDiscSent[$orderDetail->id]);

                                $showButton = $type == 1 && (
                                    $attemptCount > 2 || $discrepancySent
                                );
                            @endphp

                            <button
                                    type="button"
                                    class="btn-report-discrepancy mt-2 {{ $discrepancySent ? 'discrepancy-sent' : '' }}"
                                    data-modal-id="discrepancyModal-{{ $orderDetail->id }}"
                                    data-detail-id="{{ $orderDetail->id }}"
                                    data-product-name="{{ $orderDetail->product->title }}"
                                    data-product-image="{{ $orderDetail->product->get_image }}"
                                    data-expected-qty="{{ $orderDetail->quantity }}"
                                    style="{{ $showButton ? '' : 'display:none;' }}"
                                    {{ $discrepancySent ? 'disabled' : '' }}
                            >
                                @if($discrepancySent)
                                    <span class="report-icon">✓</span>
                                    უზუსტობა გაგზავნილია
                                @else
                                    <span class="report-icon">⚠</span>
                                    უზუსტობის დაფიქსირება
                                @endif
                            </button>

                            @if($showButton && !$discrepancySent)
                            <div
                                    class="modal fade discrepancy-modal"
                                    id="discrepancyModal-{{ $orderDetail->id }}"
                                    tabindex="-1"
                                    aria-hidden="true"
                            >
                                <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
                                    <div class="modal-content discrepancy-modal-content">

                                        <div class="modal-header">
                                            <h5 class="modal-title">
                                                უზუსტობის დაფიქსირება
                                            </h5>

                                            <button
                                                    type="button"
                                                    class="btn-close"
                                                    data-bs-dismiss="modal"
                                            ></button>
                                        </div>

                                        <form
                                                class="discrepancy-form"
                                                id="discrepancyForm-{{ $orderDetail->id }}"
                                                enctype="multipart/form-data"
                                                novalidate
                                        >
                                            @csrf

                                            <div class="modal-body">

                                                <input
                                                        type="hidden"
                                                        name="order_detail_id"
                                                        value="{{ $orderDetail->id }}"
                                                >

                                                <div class="discrepancy-product">
                                                    <img
                                                            class="discrepancy-product-image"
                                                            loading="lazy" decoding="async"
                                                            src="{{ $gmThumb($orderDetail->product) }}"
                                                            alt="პროდუქტი"
                                                    >

                                                    <div>
                                                        <div class="fw-semibold">
                                                            {{ $orderDetail->product->title }}
                                                        </div>

                                                        <small class="text-muted">
                                                            შეკვეთილი რაოდენობა:
                                                            <strong>{{ $orderDetail->quantity }}</strong>
                                                        </small>
                                                    </div>
                                                </div>

                                                <div class="mb-3 mt-3">
                                                    <label class="form-label fw-semibold">
                                                        ფაქტობრივი რაოდენობა
                                                        <span class="text-danger">*</span>
                                                    </label>

                                                    <div class="discrepancy-qty-control">
                                                        <button
                                                                type="button"
                                                                class="discrepancy-minus"
                                                        >−</button>

                                                        <input
                                                                type="number"
                                                                class="discrepancy-actual-qty"
                                                                name="actual_quantity"
                                                                value="0"
                                                                min="0"
                                                                step="1"
                                                                required
                                                        >

                                                        <button
                                                                type="button"
                                                                class="discrepancy-plus"
                                                        >+</button>
                                                    </div>
                                                </div>

                                                <div class="mb-3 discrepancy-upload">
                                                    <div class="du-heading"><strong>
                                                            ფოტოების ატვირთვა
                                                            <span class="text-danger discrepancy-photo-required" style="display:none;">*</span>
                                                        </strong><span class="du-count" aria-live="polite">0 / 5</span></div>
                                                    <p class="du-help" style="color: red;">გადაიღეთ ისე, რომ პროდუქციის რაოდენობის დათვლა შესაძლებელი იყოს.</p>
                                                    <div class="du-zone">
                                                        <svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 16V4m-4 4 4-4 4 4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/></svg>
                                                        <strong>ჩააგდეთ ფოტოები აქ</strong>
                                                        <span class="du-help">ან აირჩიეთ მოწყობილობიდან</span>
                                                        <div class="du-actions">
                                                            <button type="button" class="du-button du-choose">ფოტოების არჩევა</button>
                                                            <button type="button" class="du-button du-camera">ფოტოს გადაღება</button>
                                                        </div>
                                                        <input type="file" name="photos[]" accept="image/jpeg,image/png,image/webp" multiple class="discrepancy-photos" hidden aria-label="პროდუქციის ფოტოები">
                                                        <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" class="du-camera-input" hidden aria-label="ფოტოს გადაღება">
                                                    </div>
                                                    <div class="du-meta"><small>JPG, PNG, WEBP · მაქს. 5 ფოტო · თითოეული 5 MB-მდე</small><button type="button" class="du-clear" hidden>ყველას წაშლა</button></div>
                                                    <div class="du-errors" role="alert"></div>
                                                    <div class="discrepancy-photos-preview"></div>
                                                </div>

                                                <div class="mb-3">
                                                    <label class="form-label fw-semibold">
                                                        კომენტარი (არასავალდებულო)
                                                    </label>

                                                    <textarea
                                                            name="comment"
                                                            class="form-control"
                                                            rows="3"
                                                            maxlength="2000"
                                                            placeholder="დაწერეთ კომენტარი..."
                                                    ></textarea>
                                                </div>

                                                <div class="alert alert-primary small">
                                                    ფოტო გადაიღე ისე რომ რაოდენობის დათვლა შესაძლებელი იყოს ფოტოდან.
                                                </div>

                                                <button
                                                        type="button"
                                                        class="btn btn-discrepancy-submit w-100"
                                                >
    <span class="submit-label">
        ➤ საკითხის გაგზავნა
    </span>

                                                    <span class="spinner-border spinner-border-sm d-none discrepancy-spinner"></span>
                                                </button>
                                            </div>

                                            <div class="modal-footer">
                                               
                                            </div>

                                        </form>
                                    </div>
                                </div>
                            </div>
                            @endif
                            @once
                            <script>
                                $(function () {
                                    $(document).on('input change', '.discrepancy-actual-qty', function () {
                                        const modal = $(this).closest('.discrepancy-modal');
                                        const quantity = Number($(this).val());

                                        modal.find('.discrepancy-photo-required')
                                            .toggle(quantity > 0);
                                    });
                                    // მოდალის გახსნა
                                    $(document)
                                        .off('click.discrepancyOpen', '.btn-report-discrepancy')
                                        .on('click.discrepancyOpen', '.btn-report-discrepancy', function (e) {
                                            e.preventDefault();
                                            e.stopPropagation();

                                            const modalId = $(this).attr('data-modal-id');
                                            const modalElement = document.getElementById(modalId);

                                            if (!modalElement) return;

                                            const $modal = $(modalElement);
                                            const form = $modal.find('.discrepancy-form')[0];

                                            if (form) form.reset();

                                            $modal.find('.discrepancy-actual-qty').val(0);
                                            $modal.find('.discrepancy-upload').each(function () { if (this.resetPhotos) this.resetPhotos(); });

                                          //  bootstrap.Modal.getOrCreateInstance(modalElement).show();
                                          if (modalElement.parentElement !== document.body) {
    document.body.appendChild(modalElement);
}

$modal.find('.modal-body').scrollTop(0);

bootstrap.Modal.getOrCreateInstance(modalElement).show();
                                        });

                                    // მინუსი
                                    $(document)
                                        .off('click.discrepancyMinus', '.discrepancy-minus')
                                        .on('click.discrepancyMinus', '.discrepancy-minus', function (e) {
                                            e.preventDefault();
                                            e.stopImmediatePropagation();

                                            const input = $(this)
                                                .closest('.discrepancy-qty-control')
                                                .find('.discrepancy-actual-qty');

                                            const qty = parseInt(input.val(), 10) || 0;

                                            input.val(Math.max(0, qty - 1));
                                        });

                                    $(document)
                                        .off('click.discrepancyPlus', '.discrepancy-plus')
                                        .on('click.discrepancyPlus', '.discrepancy-plus', function (e) {
                                            e.preventDefault();
                                            e.stopImmediatePropagation();

                                            const input = $(this)
                                                .closest('.discrepancy-qty-control')
                                                .find('.discrepancy-actual-qty');

                                            const qty = parseInt(input.val(), 10) || 0;

                                            input.val(qty + 1);
                                        });


                                    // საკითხის გაგზავნა
                                    $(document)
                                        .off('click.discrepancySend', '.btn-discrepancy-submit')
                                        .on('click.discrepancySend', '.btn-discrepancy-submit', function (e) {

                                            e.preventDefault();
                                            e.stopPropagation();

                                            const button = $(this);
                                            const modal = button.closest('.discrepancy-modal');

                                            const detailId = modal.find('[name="order_detail_id"]').val();

                                            const quantityRaw = modal
                                                .find('[name="actual_quantity"]')
                                                .val();

                                            const quantity = Number(quantityRaw);

                                            const comment = modal
                                                .find('[name="comment"]')
                                                .val() || '';

                                            const photosInput = modal.find('[name="photos[]"]')[0];

                                            const photos = photosInput
                                                ? Array.from(photosInput.files)
                                                : [];

                                            if (!detailId) {
                                                Swal.fire({
                                                    icon: 'warning',
                                                    text: 'პროდუქტი ვერ განისაზღვრა.'
                                                });
                                                return;
                                            }

                                            if (
                                                quantityRaw === '' ||
                                                !Number.isInteger(quantity) ||
                                                quantity < 0
                                            ) {
                                                Swal.fire({
                                                    icon: 'warning',
                                                    text: 'მიუთითეთ სწორი ფაქტობრივი რაოდენობა.'
                                                });
                                                return;
                                            }

                                            if (quantity > 0 && photos.length < 1) {
                                                Swal.fire({
                                                    icon: 'warning',
                                                    text: 'როდესაც რაოდენობა 0-ზე მეტია, აუცილებელია მინიმუმ 1 ფოტო.'
                                                });
                                                return;
                                            }

                                            if (photos.length > 5) {
                                                Swal.fire({
                                                    icon: 'warning',
                                                    text: 'მაქსიმუმ 5 ფოტოს ატვირთვაა შესაძლებელი.'
                                                });
                                                return;
                                            }

                                            for (const photo of photos) {

                                                if (
                                                    !['image/jpeg', 'image/png', 'image/webp']
                                                        .includes(photo.type)
                                                ) {
                                                    Swal.fire({
                                                        icon: 'warning',
                                                        text: 'დაშვებულია JPG, PNG და WEBP ფოტოები.'
                                                    });
                                                    return;
                                                }

                                                if (photo.size > 5 * 1024 * 1024) {
                                                    Swal.fire({
                                                        icon: 'warning',
                                                        text: 'თითოეული ფოტო უნდა იყოს მაქსიმუმ 5 MB.'
                                                    });
                                                    return;
                                                }
                                            }

                                            // ხელით ვქმნით FormData-ს
                                            const formData = new FormData();

                                            formData.append(
                                                '_token',
                                                $('meta[name="csrf-token"]').attr('content') ||
                                                modal.find('[name="_token"]').val()
                                            );

                                            formData.append('order_detail_id', detailId);
                                            formData.append('actual_quantity', String(quantity));
                                            formData.append('comment', comment);

                                            photos.forEach(function (photo) {
                                                formData.append('photos[]', photo);
                                            });

                                            // ორჯერ გაგზავნის დაბლოკვა
                                            if (button.prop('disabled')) {
                                                return;
                                            }

                                            button.prop('disabled', true);

                                            modal.find('.discrepancy-spinner')
                                                .removeClass('d-none');

                                            button.find('.submit-label')
                                                .text('იგზავნება...');

                                            $.ajax({
                                                url: '{{ route("admin.orders.discrepancies.store") }}',
                                                type: 'POST',
                                                data: formData,
                                                processData: false,
                                                contentType: false,
                                                dataType: 'json',

                                                success: function (res) {

                                                    if (res.success) {

                                                        bootstrap.Modal
                                                            .getOrCreateInstance(modal[0])
                                                            .hide();

                                                        Swal.fire({
                                                            icon: 'success',
                                                            title: 'საკითხი გაგზავნილია!',
                                                            text: res.message || 'უზუსტობა წარმატებით დაფიქსირდა.',
                                                            confirmButtonColor: '#ff6200',
                                                            confirmButtonText: 'კარგი'
                                                        }).then(() => {
                                                            (window.gmSoft?window.gmSoft():location.reload());
                                                        });

                                                    } else {

                                                        Swal.fire({
                                                            icon: 'warning',
                                                            title: 'შეცდომა',
                                                            text: res.message || 'საკითხი ვერ გაიგზავნა.'
                                                        });
                                                    }
                                                },

                                                error: function (xhr) {

                                                    console.error('Discrepancy AJAX Error:', {
                                                        status: xhr.status,
                                                        response: xhr.responseJSON || xhr.responseText
                                                    });

                                                    let message = 'დაფიქსირდა შეცდომა.';

                                                    if (xhr.status === 422 && xhr.responseJSON?.errors) {

                                                        message = Object.values(xhr.responseJSON.errors)
                                                            .flat()
                                                            .join('\n');

                                                    } else if (xhr.responseJSON?.message) {

                                                        message = xhr.responseJSON.message;
                                                    }

                                                    Swal.fire({
                                                        icon: 'error',
                                                        title: 'შეცდომა',
                                                        text: message
                                                    });
                                                },

                                                complete: function () {

                                                    button.prop('disabled', false);

                                                    modal.find('.discrepancy-spinner')
                                                        .addClass('d-none');

                                                    button.find('.submit-label')
                                                        .text('➤ საკითხის გაგზავნა');
                                                }
                                            });

                                        });

                                });
                            </script>
                            <style>
                                .discrepancy-modal-content {
                                    border: none;
                                    border-radius: 16px;
                                    overflow: hidden;
                                }

                                .discrepancy-modal-content .modal-header {
                                    border-bottom: 1px solid #eef0f4;
                                    padding: 18px;
                                }

                                .discrepancy-modal-content .modal-body {
                                    padding: 18px;
                                }

                                .discrepancy-product {
                                    display: flex;
                                    align-items: center;
                                    gap: 12px;
                                    padding: 12px;
                                    background: #f7f8fb;
                                    border-radius: 10px;
                                }

                                .discrepancy-product img {
                                    width: 80px;
                                    height: 80px;
                                    object-fit: contain;
                                    border-radius: 8px;
                                    background: #fff;
                                }

                                .discrepancy-qty-control {
                                    display: flex;
                                    height: 48px;
                                    overflow: hidden;
                                    border: 1px solid #dce1e9;
                                    border-radius: 9px;
                                }

                                .discrepancy-qty-control button {
                                    width: 65px;
                                    border: 0;
                                    background: #f5f7fc;
                                    color: #1363e8;
                                    font-size: 25px;
                                    font-weight: 600;
                                }

                                .discrepancy-qty-control input {
                                    flex: 1;
                                    width: 60px;
                                    min-width: 0;
                                    border: 0;
                                    border-left: 1px solid #dce1e9;
                                    border-right: 1px solid #dce1e9;
                                    text-align: center;
                                    font-size: 20px;
                                    font-weight: 700;
                                    outline: none;
                                    appearance: textfield;
                                    -moz-appearance: textfield;
                                }

                                .discrepancy-qty-control input::-webkit-inner-spin-button,
                                .discrepancy-qty-control input::-webkit-outer-spin-button {
                                    -webkit-appearance: none;
                                    margin: 0;
                                }

                                .discrepancy-photos-preview {
                                    display: grid;
                                    grid-template-columns: repeat(4, 1fr);
                                    gap: 8px;
                                    margin-top: 12px;
                                }

                                .discrepancy-photos-preview img {
                                    width: 100%;
                                    height: 75px;
                                    object-fit: cover;
                                    border-radius: 7px;
                                    border: 1px solid #e4e6eb;
                                }

                                .btn-discrepancy-submit {
                                    background: #ff6200;
                                    color: white;
                                    padding: 13px;
                                    font-weight: 600;
                                    border-radius: 9px;
                                }

                                .btn-discrepancy-submit:hover {
                                    background: #e85700;
                                    color: #fff;
                                }

                                .btn-discrepancy-submit:disabled {
                                    opacity: .65;
                                }


                                .product-qty-section {
                                    width: 100%;
                                }

                                .btn-report-discrepancy {
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    gap: 10px;

                                    width: 100%;
                                    padding: 13px 15px;

                                    background: #ff6200;
                                    color: #fff;

                                    border: 2px solid #ff6200;
                                    border-radius: 9px;

                                    font-size: 13px;
                                    font-weight: 700;

                                    cursor: pointer;
                                    transition: .2s;
                                }

                                .btn-report-discrepancy:hover {
                                    background: #e95700;
                                    color: #fff;
                                }

                                .btn-report-discrepancy.discrepancy-sent {
                                    background: #16a34a !important;
                                    border-color: #16a34a !important;
                                    color: #fff !important;
                                    cursor: not-allowed !important;
                                    opacity: 1 !important;
                                }



                                .btn-report-discrepancy.discrepancy-sent:hover {
                                    background: #16a34a !important;
                                    color: #fff !important;
                                }

                                .report-icon {
                                    font-size: 21px;
                                }

                                .qty-attempt-message {
                                    font-size: 12px;
                                }
                            </style>
                            @endonce
                    @endif








                @endif

            </div>



        @endforeach
@endif


<!-- 🟢 COLLECTED -->
@if($collected->count())
<div class="section-title success" style="color: #0c8a3d; margin-bottom: 10px;">
<svg width="15px" height="15px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><use href="#gm-i-b51103ef" xlink:href="#gm-i-b51103ef"/></svg>
შეგროვებული პროდუქტები ({{ $collected->count() }})
</div>

@foreach($collected as $orderDetail)
        @php $gmI++; @endphp
        @if(!$gmFullR && ($gmI < $gmFrom || $gmI > $gmTo)) @continue @endif

    @php
        $discrepancySent = isset($gmDiscSent[$orderDetail->id]);
    @endphp
@once
<style>
    .discrepancy-sented_red {
        background: #ffb3b3 !important;
        border-color: #ffb3b3 !important;
        color: #fff !important;
        cursor: not-allowed !important;
        opacity: 1 !important;
    }
</style>
@endonce
<div data-cat="{{ isset($gmTopOf) ? $gmTopOf($orderDetail->product->category_id ?? 0) : '' }}" data-gm-i="{{ $gmI }}" data-gm-l="done" class="order-card-new {{ $orderDetail->finished_at && !$discrepancySent ? 'finished' : '' }} {{ $discrepancySent ? 'discrepancy-sented_red' : '' }}"
     data-search="
        {{ strtolower($orderDetail->product->title) }}
        {{ $orderDetail->product->barcode }}
        {{ strtolower($barcodesText($orderDetail->product)) }}
     ">

    <div class="order-row">

    @if($orderDetail->product->get_image)
    <img src="{{ $gmThumb($orderDetail->product) }}" data-full="{{ $orderDetail->product->get_image }}" onerror="this.onerror=null;this.src=this.getAttribute('data-full')" loading="lazy" decoding="async" class="product-img-new lazy">

    @if(\request()->type == 2)

    <div style="position: absolute; margin-top: 100px; text-align: center; background: #eaefe6; padding: 5px; font-size: 11px; border-radius: 5px; color: green;">
        <div style="font-size: 20px; margin-bottom: -6px;"> {{ $orderDetail->quantity }} </div>
        <div>რანოდება </div>
    </div>
    @endif
@else
    <div class="no-img product-img-new">
    <svg width="28" height="28" viewBox="0 0 24 24">
        <path d="M3 7L12 2L21 7V17L12 22L3 17V7Z"
              stroke="#999"
              stroke-width="1.5"
              fill="#eee"/>
    </svg>
    </div>

    @if(\request()->type == 2)

    <div style="position: absolute; margin-top: 100px; text-align: center; background: #eaefe6; padding: 5px; font-size: 11px; border-radius: 5px; color: green;">
        <div style="font-size: 20px; margin-bottom: -6px;"> {{ $orderDetail->quantity }} </div>
        <div>რანოდება </div>
    </div>
    @endif
@endif
        @if(\request()->type == 1 && $orderDetail->new_quantity)
            <div style="position: absolute; margin-top: 85px; text-align: center; background: #eef2fd; padding: 1px; font-size: 11px; border-radius: 5px; width: 85px;">
                <div style="font-size: 25px;  font-weight: bold; font-family: tahoma; color: red;"> {{ $orderDetail->new_quantity }} </div>

            </div>
        @endif
        <div style="flex:1">


            <div class="barcode-blue d-flex" style="       font-size: 15px; padding-left: 0px;">
                <div style="    margin-right: 10px;border-radius: 5px 5px;background: #2f6bff;">
            <svg style="    filter: brightness(0) saturate(100%) invert(83%) sepia(100%) saturate(0%) hue-rotate(184deg) brightness(107%) contrast(106%);" fill="#000000" width="40px" height="30px" viewBox="-4 0 32 32" version="1.1" xmlns="http://www.w3.org/2000/svg"><use href="#gm-i-f0618426" xlink:href="#gm-i-f0618426"/></svg>
                </div>
                <span style="margin-top: -4px; font-size: 17px;">{{ $orderDetail->product->barcode }}</span>

                <span style="color: #444444b5; font-size: 10px; position: absolute; margin-left: 50px; margin-top: 18px;">შტრიხ კოდი</span>


            </div>


            <div class="datamatrix-box">
            <svg width="15px" height="15px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><use href="#gm-i-052bd8eb" xlink:href="#gm-i-052bd8eb"/></svg>

<span style="    font-size: 10px;
    margin-left: 10px;
    margin-right: 10px;">
 კოდი:
</span><span style="font-weight: bold; font-size: 14px; margin-top: 5px;">
                {{ $orderDetail->product->id }}
                </span>
            </div>


            <div class="product-title-new">
                {{ $orderDetail->product->title }}
            </div>




            @if($orderDetail->status == 'active')
            @if(\request()->type == 2 && !$orderDetail->finished_at)

            <div class="qty-row">

                <button class="minus">-</button>



                       <input
                    type="hidden"
                    class="form-control new-qty"
                    min="1"
                    max="{{ $orderDetail->quantity }}"
                    value="{{ $orderDetail->quantity }}"
                    data-id="{{ $orderDetail->id }}"
                >


                <button class="plus">+</button>


                <a class="btn btn-success save-qty" data-id="{{ $orderDetail->id }}">
            💾 <span>შენახვა</span>
        </a>
		<a type="submit" href="javascript:void(0)" data-id="{{ $orderDetail->product->id }}" class="btn btn-outline-primary waves-effect waves-light mb-2 quantity_update">
	        ნაშთის განახლება
	    </a>





            </div>

            @elseif(\request()->type == 2 && $orderDetail->finished_at)
            <div class="product-meta d-flex" style="margin-top: 10px; flex-direction: column;
  justify-content: space-between;
  flex-wrap: wrap;">

<div style="    margin-right: 10px;">


<svg version="1.0" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
width="12px" height="12px" viewBox="0 0 64 64" enable-background="new 0 0 64 64" xml:space="preserve"><use href="#gm-i-9111cee2" xlink:href="#gm-i-9111cee2"/></svg>
    {{ number_format($orderDetail->base_price,2) }} ₾

    </div>

    <div style="    margin-right: 10px;">
    <svg width="12px" height="12px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><use href="#gm-i-809926a5" xlink:href="#gm-i-809926a5"/></svg>
    {{ $orderDetail->admin->full_name ?? '-' }}
    </div>
    <div>
    <svg width="12px" height="12px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><use href="#gm-i-fe057f65" xlink:href="#gm-i-fe057f65"/></svg>
{{ Carbon\Carbon::parse($orderDetail->finished_at)->format('d.m.Y H:i') }}
    </div>

    <div style="    font-size: 12px;
    margin-left: 5px;">
                საწყობის რაო:
                @if($order->stock_id && \request()->type == 2)
				{{ $gmStock($orderDetail->product, $order->stock->infinati_stock_id) }}
				@elseif(\request()->type == 1)
				{{ $gmStock($orderDetail->product, currentUser()->stock->infinati_stock_id) }}
				@endif
        @if(currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('საწყობის თანამშრომელი'))
        <a class="btn btn-primary edit-order-detail" data-id="{{ $orderDetail->id }}">
            <i class="fa fa-edit"></i> <span>შეცვლა</span>
        </a>
        @endif
    </div>
</div>




            @elseif(\request()->type == 1 && $orderDetail->user_finished_at && $orderDetail->user_id)
            <div class="product-meta d-flex" style="margin-top: 10px; flex-direction: column;
  justify-content: space-between;
  flex-wrap: wrap;">

<div style="    margin-right: 10px;">


<svg version="1.0" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
width="12px" height="12px" viewBox="0 0 64 64" enable-background="new 0 0 64 64" xml:space="preserve"><use href="#gm-i-9111cee2" xlink:href="#gm-i-9111cee2"/></svg>
    {{ number_format($orderDetail->base_price,2) }} ₾

    </div>

    <div style="    margin-right: 10px;">
    <svg width="12px" height="12px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><use href="#gm-i-809926a5" xlink:href="#gm-i-809926a5"/></svg>
    {{ $orderDetail->user->full_name ?? '-' }}
    </div>
    <div>
    <svg width="12px" height="12px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><use href="#gm-i-fe057f65" xlink:href="#gm-i-fe057f65"/></svg>
    {{ Carbon\Carbon::parse($orderDetail->user_finished_at)->format('d.m.Y H:i') }}
    </div>

    <div style="    font-size: 12px;
    margin-left: 5px;">
                საწყობის რაო:
                @if($order->stock_id && \request()->type == 2)
				{{ $gmStock($orderDetail->product, $order->stock->infinati_stock_id) }}
				@elseif(\request()->type == 1)
				{{ $gmStock($orderDetail->product, currentUser()->stock->infinati_stock_id) }}
				@endif
                </div>
</div>



            @endif

            @endif



        </div>

    </div>





</div>

@endforeach
@endif
@endif

@if((string) request()->type === '1' && (int) $order->order_type === 3)
@php
    // 2026-12-12: ზედმეტად მოსული ნივთები (სიაში არ იყო) — დაფიქსირება ყველა პროდუქტის დათვლის შემდეგ, ჩვეულებრივ უზუსტობად.
    $gmExtras = $order->order_details()->with('product')->where('status', 'extra')->orderBy('id')->get();
    $gmExtraSt = \App\Models\OrderDiscrepancy::whereIn('order_detail_id', $gmExtras->pluck('id'))->pluck('status', 'order_detail_id');
    $gmExtraLb = ['pending' => 'განხილვაში', 'done' => 'შესრულებული', 'resolved' => 'დასრულებული', 'rejected' => 'უარყოფილი'];
@endphp
<div id="gm-extra" data-order="{{ $order->id }}">
@if($gmExtras->count())
    <div class="gx-h">ზედმეტად მოსული (სიაში არ იყო)</div>
    @foreach($gmExtras as $gx)
    <div class="gx-row">
        <div class="gx-im">@if($gx->product && $gx->product->img)<img src="{{ $gx->product->get_thumb_image }}" alt="" loading="lazy">@endif</div>
        <div class="gx-tx"><b>{{ $gx->product->title ?? '' }}</b><span>მოვიდა {{ (int) $gx->new_quantity }}</span></div>
        <span class="gx-st">{{ $gmExtraLb[$gmExtraSt[$gx->id] ?? 'pending'] ?? 'განხილვაში' }}</span>
    </div>
    @endforeach
@endif

</div>
@endif

</div>
@if((string) request()->type === '1' && (int) $order->order_type === 3)
<style>
#gm-extra{margin:14px 0 18px;display:flex;flex-direction:column;gap:10px}
#gm-extra .gx-h{font-size:14px;font-weight:700;color:#5a5470;margin:4px 2px 0}
#gm-extra .gx-row{display:flex;gap:12px;align-items:center;padding:12px;border-radius:16px;background:#fff;border:1px solid #f3d3a0}
#gm-extra .gx-im{width:56px;height:56px;border-radius:10px;background:#efedf9;flex:none;overflow:hidden}
#gm-extra .gx-im img{width:100%;height:100%;object-fit:contain}
#gm-extra .gx-tx{flex:1;min-width:0}#gm-extra .gx-tx b{display:block;font-size:15px;color:#14121f}#gm-extra .gx-tx span{font-size:13px;color:#8a5a00}
#gm-extra .gx-st{flex:none;padding:4px 10px;border-radius:999px;background:#fff1d2;color:#8a5a00;font-size:12px;font-weight:700}
#gm-extra .gx-card{padding:16px;border-radius:20px;background:#fff;border:2px dashed #b9a8ef;display:flex;flex-direction:column;gap:10px}
#gm-extra .gx-card b{font-size:17px;color:#14121f}#gm-extra .gx-card p{margin:0;font-size:14px;line-height:1.45;color:#5a5470}
#gm-extra .gx-open,#gx-sheet .gx-go{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:56px;border:0;border-radius:16px;background:#6d4fd1;color:#fff!important;font:inherit;font-size:16px;font-weight:800;cursor:pointer;padding:8px 14px}
#gm-extra .gx-open svg{width:22px;height:22px;flex:none}
#gx-sheet{position:fixed;inset:0;z-index:1040;display:flex;flex-direction:column;justify-content:flex-end;background:rgba(20,16,40,.38)}
#gx-sheet[hidden]{display:none}
#gx-sheet .gx-p{max-height:92vh;overflow:auto;padding:12px 18px calc(22px + env(safe-area-inset-bottom));border-radius:26px 26px 0 0;background:#f7f4ef;display:flex;flex-direction:column;gap:12px;font-family:inherit;color:#14121f}
#gx-sheet .gx-t{display:flex;align-items:center;gap:10px}#gx-sheet .gx-t b{flex:1;font-size:19px}#gx-sheet .gx-t small{display:block;font-size:13px;color:#5a5470;font-weight:500}
#gx-sheet .gx-x{width:44px;height:44px;border-radius:12px;border:0;background:#ece8fa;color:#4b34c9;font-size:22px;cursor:pointer}
#gx-sheet label,#gx-sheet .gx-l{font-size:13px;color:#5a5470;font-weight:600;margin:0}
#gx-sheet .gx-in{display:flex;gap:8px}
#gx-sheet input[type=text],#gx-sheet input[type=number],#gx-sheet textarea{width:100%;box-sizing:border-box;min-height:52px;padding:0 14px;border:1px solid #ddd6f3;border-radius:14px;background:#fff;font:inherit;font-size:16px;color:#14121f}
#gx-sheet textarea{min-height:84px;padding:12px 14px;resize:vertical}
#gx-sheet .gx-b2{flex:none;min-width:52px;min-height:52px;padding:0 14px;border-radius:14px;border:1px solid #d9d0f5;background:#faf8ff;color:#4b34c9;font:inherit;font-weight:700;cursor:pointer}
#gx-sheet .gx-cam{background:#2f2b3a;color:#fff;border-color:#2f2b3a;display:inline-flex;align-items:center;justify-content:center}
#gx-sheet .gx-cam svg{width:24px;height:24px}
#gx-sheet .gx-pc{display:flex;gap:14px;align-items:center;padding:14px;border-radius:18px;background:#fff;border:1px solid #b9a8ef}
#gx-sheet .gx-pc img,#gx-sheet .gx-pc i{width:68px;height:68px;border-radius:12px;background:#efedf9;object-fit:contain;flex:none}
#gx-sheet .gx-pc b{display:block;font-size:16px}#gx-sheet .gx-pc span{font-size:13px;color:#5a5470}
#gx-sheet .gx-it{display:flex;gap:12px;align-items:center;width:100%;padding:10px 12px;border:1px solid #e6e1f0;border-radius:14px;background:#fff;text-align:left;font:inherit;cursor:pointer}
#gx-sheet .gx-it img,#gx-sheet .gx-it i{width:44px;height:44px;border-radius:8px;background:#efedf9;object-fit:contain;flex:none}
#gx-sheet .gx-it b{display:block;font-size:15px;color:#14121f}#gx-sheet .gx-it span{font-size:13px;color:#5a5470}
#gx-sheet .gx-msg{padding:12px 14px;border-radius:14px;font-size:14px;line-height:1.45}
#gx-sheet .gx-msg.w{background:#fff1d2;color:#6b4a00}#gx-sheet .gx-msg.i{background:#f1eefb;color:#4b3fb0}#gx-sheet .gx-msg.e{background:#fde8e6;color:#b3261e}
#gx-sheet .gx-q{display:flex;gap:10px;align-items:center}#gx-sheet .gx-q input{text-align:center;font-size:22px;font-weight:800}
#gx-sheet .gx-ph{display:flex;flex-wrap:wrap;gap:10px}
#gx-sheet .gx-ph img{width:84px;height:84px;border-radius:12px;object-fit:cover}
#gx-sheet .gx-add{width:84px;height:84px;border-radius:12px;border:2px dashed #b9a8ef;background:#faf8ff;color:#6d4fd1;font-size:28px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
#gx-sheet .gx-go.warn{background:#b45309}
#gx-sheet .gx-go:disabled{opacity:.6}
#gx-sheet .gx-note{font-size:13px;color:#5a5470;text-align:center;line-height:1.45}
</style>
<div id="gx-sheet" hidden role="dialog" aria-modal="true" aria-label="ზედმეტად მოსული ნივთი"><div class="gx-p"></div></div>
<script>
(function(){
    var OID={{ (int) $order->id }},TOK='{{ csrf_token() }}',U1='{{ route('admin.orders.extra.item.lookup') }}',U2='{{ route('admin.orders.extra.item') }}';
    var sh=document.getElementById('gx-sheet'),P=sh.querySelector('.gx-p'),st={p:null,q:1,files:[]},scan=false;
    function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
    var CAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
    function head(step,back){return '<div class="gx-t">'+(back?'<button type="button" class="gx-x" data-gx="back" aria-label="უკან">‹</button>':'')+'<b>ზედმეტად მოსული ნივთი<small>ნაბიჯი '+step+' / 2</small></b><button type="button" class="gx-x" data-gx="close" aria-label="დახურვა">×</button></div>'}
    function open(){st={p:null,q:1,files:[]};one();sh.hidden=false;document.documentElement.style.overflow='hidden'}
    function close(){sh.hidden=true;document.documentElement.style.overflow='';scan=false}
    function one(msg){
        P.innerHTML=head(1,false)+'<label for="gx-q">შტრიხკოდი, კოდი ან სახელი</label><div class="gx-in"><input type="text" id="gx-q" autocomplete="off" inputmode="search" placeholder="მაგ: 4860012345678"><button type="button" class="gx-b2 gx-cam" data-gx="cam" aria-label="კამერით სკანირება">'+CAM+'</button><button type="button" class="gx-b2" data-gx="find">ძიება</button></div><div id="gx-res">'+(msg||'')+'</div>'+
        '<div class="gx-msg i">თუ ნივთი ამ შეკვეთაში უკვე წერია, დათვალე სიაში. აქ მხოლოდ ის ფიქსირდება, რაც სიაში არ არის.</div>';
        var q=document.getElementById('gx-q');q.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();find()}});setTimeout(function(){try{q.focus()}catch(e){}},60)}
    function find(id){
        var q=(document.getElementById('gx-q')||{}).value||'';q=q.trim();if(!q&&!id)return;var r=document.getElementById('gx-res');r.innerHTML='<div class="gx-msg i">იძებნება…</div>';
        var fd=new FormData();fd.append('_token',TOK);fd.append('order_id',OID);fd.append('q',q||String(id));if(id)fd.append('id',id);
        fetch(U1,{method:'POST',body:fd,credentials:'same-origin',headers:{Accept:'application/json','X-Requested-With':'XMLHttpRequest'}}).then(function(x){return x.json().then(function(j){return [x.ok,j]})}).then(function(a){
            var j=a[1];if(!a[0]){r.innerHTML='<div class="gx-msg e">'+esc(j.message||'ძიება ვერ მოხერხდა.')+'</div>';return}
            if(j.product){var p=j.product;st.p=p;
                r.innerHTML='<div class="gx-pc">'+(p.thumb?'<img src="'+esc(p.thumb)+'" alt="">':'<i></i>')+'<div><b>'+esc(p.title)+'</b><span>'+esc(p.barcode)+' · კოდი '+esc(p.id)+'</span></div></div>'+
                (j.in_order?'<div class="gx-msg w">ეს პროდუქტი შეკვეთის სიაშია — დათვალე იქ.</div>':'<button type="button" class="gx-go" data-gx="next">ეს ნივთია, გაგრძელება</button>');return}
            if(j.items&&j.items.length){r.innerHTML=j.items.map(function(p){return '<button type="button" class="gx-it" data-gx="pick" data-id="'+esc(p.id)+'">'+(p.thumb?'<img src="'+esc(p.thumb)+'" alt="">':'<i></i>')+'<span style="flex:1;min-width:0"><b>'+esc(p.title)+'</b><span>'+esc(p.barcode)+'</span></span></button>'}).join('');return}
            r.innerHTML='<div class="gx-msg w">ვერ მოიძებნა. გადაამოწმე შტრიხკოდი ან სცადე სახელით.</div>'}).catch(function(){r.innerHTML='<div class="gx-msg e">კავშირი ვერ დამყარდა — სცადე ხელახლა.</div>'})}
    function two(){var p=st.p;
        P.innerHTML=head(2,true)+'<div class="gx-pc">'+(p.thumb?'<img src="'+esc(p.thumb)+'" alt="">':'<i></i>')+'<div><b>'+esc(p.title)+'</b><span>შეკვეთაში ელოდნენ: 0</span></div></div>'+
        '<label for="gx-n">რამდენი მოვიდა</label><div class="gx-q"><button type="button" class="gx-b2" data-gx="minus" aria-label="ერთით ნაკლები">−</button><input type="number" id="gx-n" min="1" step="1" inputmode="numeric" value="'+st.q+'"><button type="button" class="gx-b2" data-gx="plus" aria-label="ერთით მეტი">+</button></div>'+
        '<span class="gx-l">ფოტო (სავალდებულო, მაქს. 5)</span><div class="gx-ph" id="gx-ph"></div><input type="file" id="gx-f" accept="image/*" multiple hidden>'+
        '<label for="gx-c">კომენტარი</label><textarea id="gx-c" maxlength="2000" placeholder="მაგ: ყუთში დამატებით იდო, ინვოისში არ წერია."></textarea>'+
        '<div id="gx-err"></div><button type="button" class="gx-go warn" data-gx="send">⚠ უზუსტობის დაფიქსირება</button><div class="gx-note">შეკვეთაში და საწყობის ნაშთში არაფერი იცვლება. ადმინი განიხილავს უზუსტობებში.</div>';
        document.getElementById('gx-f').addEventListener('change',function(){var fs=[].slice.call(this.files||[]);this.value='';var er=document.getElementById('gx-err');if(er)er.innerHTML='';fs.forEach(function(f){if(st.files.length<5)shrink(f,function(b){if(st.files.length<5)st.files.push(b);thumbs()})})});
        document.getElementById('gx-n').addEventListener('input',function(){st.q=Math.max(1,parseInt(this.value,10)||1)});thumbs()}
    function thumbs(){var h=document.getElementById('gx-ph');if(!h)return;h.innerHTML=st.files.map(function(b,i){return '<img alt="ფოტო '+(i+1)+'" src="'+URL.createObjectURL(b)+'">'}).join('')+(st.files.length<5?'<button type="button" class="gx-add" data-gx="photo" aria-label="ფოტოს დამატება">+</button>':'')}
    /* ტელეფონის ფოტო პატარავდება 1600px-მდე (ატვირთვის ლიმიტი 5 მბ) */
    function shrink(f,cb){try{var im=new Image(),u=URL.createObjectURL(f);im.onload=function(){var k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){cb(b||f)},'image/jpeg',.85)};im.onerror=function(){cb(f)};im.src=u}catch(e){cb(f)}}
    function send(btn){var e=document.getElementById('gx-err');st.q=Math.max(1,parseInt(document.getElementById('gx-n').value,10)||0);
        if(!st.files.length){e.innerHTML='<div class="gx-msg e">ატვირთე მინიმუმ ერთი ფოტო.</div>';return}
        btn.disabled=true;btn.textContent='იგზავნება…';e.innerHTML='';
        var fd=new FormData();fd.append('_token',TOK);fd.append('order_id',OID);fd.append('product_id',st.p.id);fd.append('actual_quantity',st.q);fd.append('comment',document.getElementById('gx-c').value||'');
        st.files.forEach(function(b,i){fd.append('photos[]',b,'photo'+(i+1)+'.jpg')});
        fetch(U2,{method:'POST',body:fd,credentials:'same-origin',headers:{Accept:'application/json','X-Requested-With':'XMLHttpRequest'}}).then(function(x){return x.json().then(function(j){return [x.ok,j]},function(){return [false,{}]})}).then(function(a){var j=a[1];
            if(!a[0]||!j.ok){var m=j.message||'';if(j.errors){m=Object.keys(j.errors).map(function(k){return j.errors[k][0]}).join(' ')}btn.disabled=false;btn.textContent='⚠ უზუსტობის დაფიქსირება';e.innerHTML='<div class="gx-msg e">'+esc(m||'დაფიქსირება ვერ მოხერხდა — სცადე ხელახლა.')+'</div>';return}
            close();if(window.Swal&&Swal.fire)Swal.fire({icon:'success',title:'დაფიქსირდა',text:j.message||'',confirmButtonText:'კარგი'});
            if(window.gmSoft)window.gmSoft()}).catch(function(){btn.disabled=false;btn.textContent='⚠ უზუსტობის დაფიქსირება';e.innerHTML='<div class="gx-msg e">კავშირი ვერ დამყარდა — სცადე ხელახლა.</div>'})}
    document.addEventListener('click',function(ev){var t=ev.target.closest&&ev.target.closest('.gx-open,[data-gx]');if(!t)return;
        if(t.classList.contains('gx-open')){ev.preventDefault();open();return}
        if(!sh.contains(t))return;ev.preventDefault();var a=t.getAttribute('data-gx');
        if(a==='close')close();else if(a==='back')one();else if(a==='find')find();else if(a==='pick')find(t.getAttribute('data-id'));
        else if(a==='next')two();else if(a==='photo')document.getElementById('gx-f').click();else if(a==='send')send(t);
        else if(a==='minus'||a==='plus'){var n=document.getElementById('gx-n');st.q=Math.max(1,(parseInt(n.value,10)||1)+(a==='plus'?1:-1));n.value=st.q}
        else if(a==='cam'){var sb=document.getElementById('scanBarcodeBtn');if(sb){scan=true;sb.click()}}});
    sh.addEventListener('click',function(e){if(e.target===sh)close()});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!sh.hidden)close()});
    /* კამერა: გვერდის არსებული სკანერი შედეგს ძიების ველში წერს — აქედან ვიღებთ და ძიების ველს ვასუფთავებთ */
    if(window.jQuery)jQuery(document).on('keyup input','#filterInput',function(){if(!scan)return;var v=String(this.value||'').trim();if(!v)return;scan=false;jQuery(this).val('').trigger('keyup');var q=document.getElementById('gx-q');if(q){q.value=v;find()}});
})();
</script>
@endif

<!-- for mobiles -->

                                    {{---
                                    <div class="mb-3 row">
                                        <label for="example-text-input"
                                               class="col-md-2 col-form-label">ვიდეოს ატვირთვა</label>
                                        <div class="col-md-10">
                                            <input class="form-control" type="file"
                                                   name="video" id="example-text-input">
                                        </div>
                                    </div>
                                    @if($order->status == 3)
                                        <video width="320" height="240" controls>
                                            <source src="movie.mp4" type="video/mp4">
                                            <source src="movie.ogg" type="video/ogg">
                                            Your browser does not support the video tag.
                                        </video>
                                    @endif

                                    ---}}

                                </form>
                            </div>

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
                <h5 class="modal-title" id="modal_title">პროდუქტის რედაქტირება</h5>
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

<div id="imgModal" style="
    display:none;
    position:fixed;
    top:0;
    left:0;
    width:100%;
    height:100%;
    background:rgba(0,0,0,0.85);
    z-index:9999;
    justify-content:center;
    align-items:center;
">

    <!-- ❌ CLOSE BUTTON -->
    <span id="closeImgModal" style="
        position:absolute;
        top:20px;
        right:25px;
        font-size:30px;
        color:#fff;
        cursor:pointer;
        z-index:10000;
    ">&times;</span>

    <!-- 🖼 IMAGE -->
    <img id="modalImg" style="
        max-width:90%;
        max-height:90%;
        border-radius:10px;
        box-shadow:0 5px 20px rgba(0,0,0,0.5);
    ">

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

@if(request()->type == 2)
@php
    // 2026-12-08: „შეცვლის“ ფანჯრის ახალი სახე მხოლოდ ამ გვერდზე — პროდუქტის მონაცემები ფანჯრისთვის (შეკვეთის სტრიქონის id-ით).
    $gmItems = [];
    foreach (($orderProducts ?? []) as $gmD) {
        $gmP = $gmD->product; if (!$gmP) { continue; }
        $gmRaw = $gmP->barcodes ?? null; $gmList = [];
        if (!blank($gmRaw)) {
            if (is_string($gmRaw)) { $gmDec = json_decode($gmRaw, true); $gmRaw = is_array($gmDec) ? $gmDec : preg_split('/[\s,;|]+/', $gmRaw); }
            $gmList = collect((array) $gmRaw)->flatten()->map(fn ($x) => trim((string) $x))->filter()->reject(fn ($x) => $x === (string) $gmP->barcode)->unique()->values()->all();
        }
        $gmItems[$gmD->id] = ['img' => ($gmP->img ? '/storage/images/thumbnail/' . $gmP->img : ($gmP->get_image ?: '')), 'title' => (string) $gmP->title, 'barcode' => (string) $gmP->barcode, 'extra' => $gmList];
    }
@endphp
<style>
    form.gm-pe .row>*:not(.gm-pe-box){display:none!important}
    form.gm-pe .gm-pe-box{display:block;width:100%;padding:0 12px}
    .modal:has(form.gm-pe) .modal-footer{display:none!important}
    .gm-pe-card{display:flex;align-items:center;gap:16px;padding:14px;border-radius:18px;background:#efedf9;margin:0 0 14px}
    .gm-pe-card img{flex:none;width:92px;height:92px;object-fit:contain;border-radius:10px;background:#fff}
    .gm-pe-card b{display:block;font-size:18px;font-weight:800;color:#14121f;line-height:1.3}
    .gm-pe-card span{display:block;margin-top:6px;font-size:16px;color:#5a5470;letter-spacing:.02em}
    .gm-pe-x{margin:0 0 16px;border:1.5px solid #d9d0f5;border-radius:16px;background:#fff}
    .gm-pe-x summary,.gm-pe-x .gm-pe-xh{display:flex;align-items:center;justify-content:space-between;min-height:54px;padding:0 18px;font-size:16px;font-weight:700;color:#14121f;list-style:none;cursor:pointer}
    .gm-pe-x summary::-webkit-details-marker{display:none}
    .gm-pe-x summary::after{content:"";width:10px;height:10px;border-right:2px solid #5a5470;border-bottom:2px solid #5a5470;transform:rotate(45deg);margin-top:-4px;transition:transform .15s}
    .gm-pe-x[open] summary::after{transform:rotate(-135deg);margin-top:4px}
    .gm-pe-x ul{margin:0;padding:0 18px 12px;list-style:none}.gm-pe-x li{padding:6px 0;font-size:16px;color:#14121f;border-top:1px solid #efedf9}
    .gm-pe-x.off{background:#ecebf1;border-color:#dcdae4}.gm-pe-x.off .gm-pe-xh{color:#9a97a8;cursor:default}
    .gm-pe-l{margin:0 2px 8px;font-size:16px;font-weight:700;color:#14121f}
    .gm-pe-row{display:flex;gap:12px;align-items:stretch}
    .gm-pe-row #quantity{flex:1 1 50%;min-width:0;height:58px;border:1.5px solid #d9d0f5!important;border-radius:16px!important;font-size:22px!important;padding:0 16px!important;background:#fff!important}
    .gm-pe-save{flex:1 1 50%;display:inline-flex;align-items:center;justify-content:center;gap:10px;height:58px;border:0;border-radius:16px;background:#4535b5;color:#fff;font-size:18px;font-weight:800;cursor:pointer}
    .gm-pe-save svg{width:24px;height:24px}
</style>
<script>
(function(){
    var D=@json($gmItems, JSON_UNESCAPED_UNICODE),seen=null;
    function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
    function build(){
        var q=document.getElementById('quantity');if(!q||q===seen)return;
        var form=q.closest('form');if(!form||!form.querySelector('.save-order-product'))return;seen=q;
        var save=form.querySelector('.save-order-product'),id=save.getAttribute('data-id'),it=D[id]||{};
        /* 2026-12-09: ახალი სახე მხოლოდ არსებული პროდუქტის „შეცვლაზე“. „+ დამატებაზე“ (id ცარიელია) რჩება ჩვეულებრივი ფორმა პროდუქტის ძებნით. */
        var ttl=document.getElementById('modal_title');
        if(!id){if(ttl)ttl.textContent='პროდუქტის დამატება';return}
        if(ttl)ttl.textContent='პროდუქტის რედაქტირება';
        var im=form.querySelector('#product_image');
        var title=it.title||((form.querySelector('#product_title')||{}).textContent||'').replace(/\s+-\s+\S*$/,'').trim();
        var img=it.img||(im&&im.getAttribute('src'))||'',code=it.barcode||'',extra=it.extra||[];
        var row=form.querySelector('.row')||form;
        var box=document.createElement('div');box.className='gm-pe-box';
        box.innerHTML='<div class="gm-pe-card">'+(img?'<img alt="" src="'+esc(img)+'">':'')+'<div><b>'+esc(title)+'</b>'+(code?'<span>'+esc(code)+'</span>':'')+'</div></div>'+
            (extra.length?'<details class="gm-pe-x"><summary>დამატებითი შტრიხკოდი</summary><ul>'+extra.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></details>'
                         :'<div class="gm-pe-x off" aria-disabled="true"><div class="gm-pe-xh">დამატებითი შტრიხკოდი</div></div>')+
            '<div class="gm-pe-l">რაოდენობა</div><div class="gm-pe-row"></div>';
        var r=box.querySelector('.gm-pe-row');r.appendChild(q);
        var b=document.createElement('button');b.type='button';b.className='gm-pe-save';
        b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg><span>შენახვა</span>';
        b.addEventListener('click',function(e){e.preventDefault();save.click()});r.appendChild(b);
        q.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();save.click()}});
        row.insertBefore(box,row.firstChild);form.classList.add('gm-pe');
        var f=function(){try{q.focus();q.select()}catch(e){}};setTimeout(f,60);setTimeout(f,450);
    }
    try{new MutationObserver(build).observe(document.body,{childList:true,subtree:true})}catch(e){}
    try{window.jQuery&&jQuery(document).on('shown.bs.modal',function(){build()})}catch(e){}
})();
</script>
@endif

@endsection

@push('js')
<script src="/gm-order-live.js?v=6"></script>

{{-- 2026-12-10: html5-qrcode აქ არ გამოიყენებოდა (სკანერი BarcodeDetector / ZXing / giftoy-scanner-ია) — აღარ იტვირთება --}}

<script>
    $(document).ready(function() {
        $('#order_type').change(function() {
            $('.next-btn-shipping').show()
            // console.log(this.value)
            if(this.value == 2){
                $('.order_type_courier').hide();
                $('.order_type_office').show()
            }else{
                $('.order_type_courier').show();
                $('.order_type_office').hide()
            }

        });
    });

	$(document).ready(function(){

        /* 2026-12-09: სკანერით აკრეფისას აღარ ჭედავს — ფილტრი ეშვება ერთხელ, აკრეფის დასრულებისას
           (ადრე ყოველ სიმბოლოზე ორჯერ გადიოდა ყველა სტრიქონს), სტრიქონების ტექსტი ერთხელ იკითხება. */
        var gmRows = null, gmCards = null, gmFilterTimer = null;
        function gmIndex() {
            var r = document.querySelectorAll('#orderTable tbody tr'), c = document.querySelectorAll('.order-card-new');
            if (gmRows && gmRows.length === r.length && gmCards.length === c.length) return;
            gmRows = [].map.call(r, function (el) { return {el: el, t: (el.textContent || '').toLowerCase()}; });
            gmCards = [].map.call(c, function (el) { var t = el.getAttribute('data-search'); return {el: el, t: t ? t.toLowerCase() : null}; });
        }
        function applyFilter(raw) {
            let value = (raw || '').toLowerCase().trim();

            // ორივე ინფუთში ერთი და იგივე მნიშვნელობა
            $('.filter, #filterInput').each(function () { if (this.value !== raw) this.value = raw; });
            try { localStorage.setItem('filterInputValue', raw || ''); } catch (e) {}
            gmIndex();
            var i, x, on;
            for (i = 0; i < gmRows.length; i++) { x = gmRows[i]; on = x.t.indexOf(value) !== -1; if ((x.el.style.display === 'none') === on) x.el.style.display = on ? '' : 'none'; }
            for (i = 0; i < gmCards.length; i++) { x = gmCards[i]; if (x.t === null) continue; on = x.t.indexOf(value) !== -1; if ((x.el.style.display === 'none') === on) x.el.style.display = on ? '' : 'none'; }
        }

        /* 2026-12-09 (2): კამერით სკანირება ველს პროგრამულად ავსებს და მხოლოდ „keyup“-ს აგზავნის — ფილტრი ამაზეც უნდა გაეშვას
           (დილის ცვლილების შემდეგ კამერით დასკანერებული კოდი ველში ჩანდა, მაგრამ სია არ იფილტრებოდა). */
        function gmRunFilter(el) { applyFilter(el.value); }
        $('.filter, #filterInput').on('input keyup change', function (e) {
            var el = this;
            clearTimeout(gmFilterTimer);
            if (e.type === 'keyup' && e.key === 'Enter') { gmRunFilter(el); return; }
            gmFilterTimer = setTimeout(function () { gmRunFilter(el); }, 90);
        });

        // შენახული მნიშვნელობის აღდგენა
        let savedValue = localStorage.getItem('filterInputValue');
        if (savedValue) {
            applyFilter(savedValue);
        }

    $(document).ready(function () {

const input = $('#filterInput');

if (!input.length) return;

// ✅ 1. LOAD saved value
let savedValue = localStorage.getItem('filterInputValue');

if (savedValue) {
    input.val(savedValue);

    // (ფილტრი ზემოთ უკვე გაეშვა შენახული მნიშვნელობით)
}

// ✅ 2. SAVE + FILTER (use SAME event!)
input.on('keyup', function () {
    let value = $(this).val();

    localStorage.setItem('filterInputValue', value);
});

});
});

	$(document.body).on('click', '.quantity_update', function () {
            let id = $(this).data('id');
            $.ajax({
                url: "{{ route('admin.products.update.quantity') }}",
                method: "POST",
                data: {
                    _token: '{{ csrf_token() }}',
                    'id': id,
                },
                success: function (msg) {
                    if (msg.status == 0) {
                        $('.htmlDisplay').html(msg.html);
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
$(window).on('load', function () {

    let scrollPos = localStorage.getItem('orderScroll');

    if (scrollPos) {

        // 🔥 დროებით გათიშე autofocus
        const input = $('#filterInput');
        const wasFocused = document.activeElement === input[0];

        if (wasFocused) {
            input.blur();
        }

        setTimeout(() => {
            window.scrollTo(0, parseInt(scrollPos));

            // სურვილის შემთხვევაში დააბრუნე focus
            if (window.innerWidth > 768) {
                input.focus();
                try { input[0].select(); } catch (e) {} // შემდეგი სკანირება ძველ კოდს ჩაანაცვლებს
            }

            localStorage.removeItem('orderScroll');
        }, 200); // შეგიძლია 100-300 ითამაშო
    }
});
	$(document).on('click', '.btn-increment', function () {
            let input = $(`.quantity-field`);
            let currentQuantity = parseInt(input.val());
            let newQuantity = currentQuantity + 1;
            input.val(newQuantity);
        });

        // Decrement quantity
        $(document).on('click', '.btn-decrement', function () {
            let input = $(`.quantity-field`);
            let currentQuantity = parseInt(input.val());
            let newQuantity = currentQuantity > 1 ? currentQuantity - 1 : 1;
            input.val(newQuantity);
        });
$(document).on('click', '.save-qty', function(){

    let row = $(this).closest('.qty-row');
    let id = $(this).data('id');
    let input = row.find('.new-qty');

    let newQty = parseInt(input.val() ?? $(this).data('sum'));
    let maxQty = parseInt(input.attr('max'));

    localStorage.setItem('orderScroll', window.scrollY);
	let imgEl = row.find('img').first();
	let img = imgEl.attr('src') || imgEl.attr('data-src');
	let imgFull = imgEl.attr('data-full') || '';
	setTimeout(function () { var si = document.querySelector('.swal2-image'); if (si && imgFull) { si.onerror = function () { this.onerror = null; this.src = imgFull; }; if (si.complete && !si.naturalWidth) { si.src = imgFull; } } }, 60);
	console.log(newQty,$(this).data('sum'))
    // ✅ CONFIRM DIALOG
    Swal.fire({
    title: 'დარწმუნებული ხარ ააგროვე ('+newQty+') რაოდენობა?',
    text: '',
    imageUrl: img, // ✅ აქ ვსვამთ ფოტოს
    imageWidth: 120,
    imageHeight: 120,
    imageAlt: 'პროდუქტი',
    showCancelButton: true,
    confirmButtonText: 'დიახ',
    cancelButtonText: 'გაუქმება',
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33'
    }).then((result) => {

        if (result.isConfirmed) {

            $.ajax({
                url: '{{ route("admin.orders.order.update.quantity") }}',
                type: 'POST',
                data: {
                    _token: '{{ csrf_token() }}',
                    id: id,
                    quantity: newQty,
					type: '{{ \request()->type }}'
                },
                success: function(res){
					if(res.success == true){
						Swal.fire({
							title: 'წარმატებული!',
							text: "დარჩენილი რაოდენობაა: " + res.current_quantity,
							icon: 'success',
							showCancelButton: false,
							showConfirmButton: false,
                        timer: 700
						}).then((result) => {
    if (result.dismiss === Swal.DismissReason.timer) {
        (window.gmSoft?window.gmSoft():location.reload());
    }
});
					}else{
						Swal.fire({
							title: 'შეცდომა!',
							text: res.msg,
							icon: 'warning',
							showCancelButton: false
						}).then((result) => {
							if (result.value) {
								(window.gmSoft?window.gmSoft():location.reload())
							}
						})
					}




                    // row.find('.old-qty').text(newQty);
                },
                error: function(){

                    Swal.fire({
                        icon: 'error',
                        title: 'შეცდომა',
                        text: 'დაფიქსირდა შეცდომა'
                    });
                }
            });

        }

    });

});

    function deleteOrderProduct(id) {
        Swal.fire({
            title: 'ნამდვილად გსურთ შეკვეთის პროდუქციის წაშლა?',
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
                        url: "{{ route('admin.orders.delete.order.product') }}",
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
                                    text: "პროდუქცია წარმატებით წაიშალა",
                                    icon: 'success',
                                    showCancelButton: false
                                }).then((result) => {
                                    if (result.value) {
                                        (window.gmSoft?window.gmSoft():location.reload())
                                    }
                                })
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

    $(document.body).on('click', '.edit-order-detail', function () {
        $('#modal_form_detail').modal('show');
        $(".htmlDisplay").html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');
        let id = $(this).data('id');
        $.ajax({
            url: "{{ route('admin.orders.edit.order.product.render') }}",
            method: "POST",
            data: {
                _token: '{{ csrf_token() }}',
                'id': id,
                'type': '{{ \request()->type }}',
                'order_id': '{{ $order->id }}'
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

    $(document).ready(function () {
        const scrollPosition = sessionStorage.getItem('orderScrollPosition');

        if (scrollPosition !== null) {
            history.scrollRestoration = 'manual';

            $(window).on('load', function () {
                window.scrollTo(0, parseInt(scrollPosition, 10));
                sessionStorage.removeItem('orderScrollPosition');
            });
        }
    });

    $(document.body).on('click', '.save-order-product', function(){
        var form = $('#form')[0];
        var formData = new FormData(form);
        // დამატებითი field
        formData.append('ord_type', '{{ $type }}');
        $.ajax({
            url: '{{ route('admin.orders.save.order.product') }}',
            type: 'POST',
            data: formData,
            success: function (data)
            {
                if (data.status == 1){
                    Swal.fire({
                        title: 'წარმატებული!',
                        text: "შეკვეთის პროდუქტი წარმატებით განახლდა!",
                        icon: 'success',
                        showCancelButton: false
                    }).then((result) => {
                        if (result.isConfirmed) {

                            // Scroll პოზიციის შენახვა
                            sessionStorage.setItem(
                                'orderScrollPosition',
                                window.scrollY
                            );

                            // გვერდის გადარეფრეშება
                            (window.gmSoft?window.gmSoft():location.reload());
                        }
                    })
                }else {
                    Swal.fire('შეცდომა','პროდუქცია უკვე დამატებულია შეკვეთაში!','warning')
                }


            },
            cache: false,
            contentType: false,
            processData: false
        });
    });
    </script>
    <script>
    document.addEventListener('DOMContentLoaded', function () {

const filter = document.getElementById('mobileFilter');

if (!filter) return;

const offsetTop = filter.offsetTop;

// create placeholder (prevents jump)
const placeholder = document.createElement('div');
placeholder.classList.add('filter-placeholder');

window.addEventListener('scroll', function () {

    if (window.scrollY >= offsetTop) {

        if (!filter.classList.contains('is-fixed')) {
            filter.classList.add('is-fixed');
            filter.parentNode.insertBefore(placeholder, filter);
        }

    } else {

        if (filter.classList.contains('is-fixed')) {
            filter.classList.remove('is-fixed');
            if (placeholder.parentNode) {
                placeholder.parentNode.removeChild(placeholder);
            }
        }

    }

});

});

</script>
<script>
    function clearFilter() {
        localStorage.removeItem('filterInputValue');
        $('.filter, #filterInput').val('');
        $('#orderTable tbody tr').show();
        $('.order-card-new').show();
    }


$(document).on('click', '.preview-img', function () {
    let src = $(this).attr('data-full') || $(this).attr('src');

    $('#modalImg').attr('src', src);

    // 🔥 IMPORTANT → enable flex for centering
    $('#imgModal').css('display', 'flex').hide().fadeIn();
});

// ❌ close button
$('#closeImgModal').on('click', function () {
    $('#imgModal').fadeOut();
});

// ❌ close on background click
$('#imgModal').on('click', function (e) {
    if (e.target.id === 'imgModal') {
        $(this).fadeOut();
    }
});
</script>

<script>
/* 2026-12-10: ZXing (დიდი ბიბლიოთეკა) აღარ იტვირთება გვერდის ყოველ გახსნაზე — მხოლოდ მაშინ, როცა სკანერს ნამდვილად სჭირდება */
window.gmLoadZxing = function () {
    if (typeof ZXing !== 'undefined') return Promise.resolve();
    if (!window.__gmZx) {
        window.__gmZx = new Promise(function (resolve, reject) {
            var s = document.createElement('script');
            s.src = 'https://unpkg.com/@zxing/library@0.19.1/umd/index.min.js';
            s.onload = function () { resolve(); };
            s.onerror = function () { window.__gmZx = null; reject(new Error('zxing')); };
            document.head.appendChild(s);
        });
    }
    return window.__gmZx;
};
</script>
<script>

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
    if (typeof BarcodeDetector === 'undefined' && window.gmLoadZxing) { window.gmLoadZxing().catch(function () {}); }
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
        window.gmLoadZxing().then(function () { if (alive()) startZxing(); }, function () { if (!alive()) return; alert('სკანერი ვერ ჩაიტვირთა. განაახლეთ გვერდი.'); stopScanner(); });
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
    $('#filterInput').val(value).trigger('keyup');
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
            $('#filterInput').val(barcode).trigger('keyup');
            // textContent avoids interpreting barcode characters as HTML in notifications.
            const safeText = document.createElement('span');
            safeText.textContent = 'შტრიხკოდი: ' + barcode;
            scannerNotify('success', safeText.innerHTML);
            scannerCloseTimer = setTimeout(function () {
                $('#barcodeScannerModal').modal('hide');
            }, 500);
        });
    </script>
{{-- 2026-12-10: უცხო საიტიდან (cars-rent.ge) ჩატვირთული lozad ამოღებულია: ამ გვერდზე არაფერს აკეთებდა (ფოტოებს loading="lazy" აქვს),
     მაგრამ იმ საიტის შენელებისას მთელ გვერდს აჩერებდა --}}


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
.discrepancy-modal .modal-dialog {
    margin: 12px auto;
    height: calc(100vh - 24px);
    height: calc(100dvh - 24px);
    padding: 0 10px;
}

.discrepancy-modal .discrepancy-modal-content {
    display: flex;
    flex-direction: column;
    max-height: 100%;
    min-height: 0;
    overflow: hidden;
}

.discrepancy-modal .modal-header,
.discrepancy-modal .modal-footer {
    flex-shrink: 0;
}

.discrepancy-modal .discrepancy-form {
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    min-height: 0;
    overflow: hidden;
    margin: 0;
}

.discrepancy-modal .modal-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
    overscroll-behavior-y: contain;
    -webkit-overflow-scrolling: touch;
}
</style>

<script>
(function () {
    'use strict';
    document.querySelectorAll('.discrepancy-upload').forEach(function (root, number) {
        const input = root.querySelector('.discrepancy-photos');
        const camera = root.querySelector('.du-camera-input');
        const zone = root.querySelector('.du-zone');
        const preview = root.querySelector('.discrepancy-photos-preview');
        const errors = root.querySelector('.du-errors');
        const choose = root.querySelector('.du-choose');
        const take = root.querySelector('.du-camera');
        let files = [], urls = [], dragDepth = 0;
        errors.id = 'du-errors-' + number;
        input.setAttribute('aria-describedby', errors.id);
        function render() {
            urls.forEach(URL.revokeObjectURL); urls = [];
            const transfer = new DataTransfer();
            files.forEach(file => transfer.items.add(file));
            input.files = transfer.files;
            preview.replaceChildren();
            root.querySelector('.du-count').textContent = files.length + ' / 5';
            root.querySelector('.du-clear').hidden = files.length === 0;
            choose.disabled = take.disabled = files.length >= 5;
            files.forEach(function (file, index) {
                const card = document.createElement('div'); card.className = 'du-card';
                const img = document.createElement('img');
                const url = URL.createObjectURL(file); urls.push(url);
                img.src = url; img.alt = file.name;
                const info = document.createElement('div'); info.className = 'du-file-info';
                const name = document.createElement('span'); name.textContent = file.name; name.title = file.name;
                const size = document.createElement('small'); size.textContent = (file.size / 1024 / 1024).toFixed(2) + ' MB';
                const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'du-remove';
                remove.textContent = '×'; remove.setAttribute('aria-label', file.name + ' — წაშლა');
                remove.addEventListener('click', function () {
                    files.splice(index, 1); errors.textContent = ''; render();
                    const next = preview.querySelectorAll('.du-remove')[Math.min(index, files.length - 1)];
                    (next || choose).focus();
                });
                info.append(name, size); card.append(img, info, remove); preview.append(card);
            });
        }
        function add(incoming) {
            const messages = [];
            Array.from(incoming).forEach(function (file) {
                if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { messages.push(file.name + ': დაშვებულია მხოლოდ JPG, PNG და WEBP.'); return; }
                if (file.size === 0 || file.size > 5 * 1024 * 1024) { messages.push(file.name + ': ფოტო უნდა იყოს 5 MB-მდე და არ უნდა იყოს ცარიელი.'); return; }
                if (files.some(f => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified)) { messages.push(file.name + ': უკვე დამატებულია.'); return; }
                if (files.length >= 5) { messages.push('მაქსიმუმ 5 ფოტო. დამატებამდე წაშალეთ ერთ-ერთი.'); return; }
                files.push(file);
            });
            errors.textContent = [...new Set(messages)].join('\n');
            input.setAttribute('aria-invalid', messages.length ? 'true' : 'false');
            render();
        }
        choose.addEventListener('click', () => input.click());
        take.addEventListener('click', () => camera.click());
        // Keep the accumulated queue even when the native picker is cancelled.
        input.addEventListener('change', () => add(input.files));
        camera.addEventListener('change', function () { add(camera.files); camera.value = ''; });
        root.querySelector('.du-clear').addEventListener('click', function () { root.resetPhotos(); choose.focus(); });
        zone.addEventListener('dragenter', function (e) { e.preventDefault(); dragDepth++; zone.classList.add('is-dragging'); });
        zone.addEventListener('dragover', e => e.preventDefault());
        zone.addEventListener('dragleave', function (e) { e.preventDefault(); if (--dragDepth <= 0) { dragDepth = 0; zone.classList.remove('is-dragging'); } });
        zone.addEventListener('drop', function (e) { e.preventDefault(); dragDepth = 0; zone.classList.remove('is-dragging'); add(e.dataTransfer.files); });
        root.resetPhotos = function () { files = []; camera.value = ''; errors.textContent = ''; input.removeAttribute('aria-invalid'); render(); };
        if (input.form) input.form.addEventListener('reset', () => setTimeout(root.resetPhotos, 0));
        window.addEventListener('pagehide', () => urls.forEach(URL.revokeObjectURL));
        render();
    });
})();
</script>
@endpush
