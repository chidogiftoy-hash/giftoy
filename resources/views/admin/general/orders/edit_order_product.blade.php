<form action="" method="POST" enctype="multipart/form-data" id="form" data-product-scanner-form>
    @csrf
    <input type="hidden" name="order_id" value="{{ $order->id ?? '' }}">
    <input type="hidden" name="main_order_id" value="{{ $orderId }}">
    <input type="hidden" name="product_id" id="product_id" value="{{ $order->product->id ?? '' }}">
    @php
        // 2026-12-09: აგროვების გვერდზე (type 2) „+ დამატება“: ფასი და ჯამური ფასი არ ჩანს, ჩანს დამმატებლის საწყობის ნაშთი; ჯამი = ნაშთი + დამატებული
        $gmAdd = !empty($orderId) && !is_object($order) && $type == 2;
        // 2026-12-10: ამ რეჟიმში საწყობის ნაშთი მხოლოდ საცნობაროა. შეკვეთაში იწერება ზუსტად ის რაოდენობა, რაც ველში „დაამატეთ რაოდენობა“
        // ჩაიწერა (აქამდე იწერებოდა ნაშთი + დამატებული). ქვემოთ ჩანს, რამდენი დარჩება საწყობში (ნაშთი − დამატებული).
        // ინვენტარიზაცია და შეკვეთის მიღება უცვლელია.
    @endphp
    <div class="row g-3">
        <div class="col-md-12">
            <label for="prod_barcode">პროდუქცია — სახელი ან კოდი</label>
            <style>
                .gm-ps{position:relative}
                .gm-ps-list{position:absolute;left:0;right:0;top:100%;z-index:30;margin-top:6px;background:#fff;border:1px solid #dfe3e8;border-radius:12px;box-shadow:0 10px 28px rgba(20,24,31,.16);max-height:330px;overflow:auto;display:none}
                .gm-ps-list.on{display:block}
                .gm-ps-it{display:flex;align-items:center;gap:12px;width:100%;padding:10px 12px;border:0;border-bottom:1px solid #eef0f3;background:#fff;text-align:left;cursor:pointer;min-height:56px}
                .gm-ps-it:last-child{border-bottom:0}
                .gm-ps-it:hover,.gm-ps-it:focus{background:#f3f8f4;outline:0}
                .gm-ps-it img,.gm-ps-it i{flex:0 0 auto;width:44px;height:44px;object-fit:contain;border-radius:8px;background:#f4f6f8}
                .gm-ps-it b{display:block;font-size:15px;font-weight:700;color:#14181f;line-height:1.3;overflow-wrap:anywhere}
                .gm-ps-it span{display:block;font-size:13px;color:#6b7280}
                .gm-ps-none{padding:14px;color:#6b7280;font-size:14px}
            </style>
            <div class="input-group flex-wrap gm-ps">
                <input type="text" id="prod_barcode" value="{{ $order->product->barcode ?? '' }}" class="form-control" autocomplete="off" placeholder="მაგ: ხმალი, NJ777, 30266537" style="min-width:120px;">
                <div class="gm-ps-list" id="gm-ps-list" role="listbox" aria-label="ნაპოვნი პროდუქცია"></div>
                <button type="button" class="btn btn-dark" data-open-product-scanner>📷 სკანირება</button>
                <button type="button" class="btn btn-success search-product">ძიება</button>
            </div>
        </div>
        <div class="col-md-12">
            <h5>პროდუქცია: <span id="product_title">{{ $order->product->title ?? '' }} - {{ $order->product->barcode ?? '' }}</span></h5>
        </div>
        <div class="col-md-12 mt-3">

            <style>
                .product-info-wrapper {
                    display: flex;
                    align-items: flex-start;
                    flex-wrap: wrap;
                    gap: 15px;
                }

                .product-photo {
                    width: 145px;
                    height: 145px;
                    object-fit: contain;
                    padding: 8px;
                    background: #fff;
                    border: 1px solid #e5e7eb;
                    border-radius: 12px;
                }

                .inventory-card {
                    flex: 1;
                    min-width: 210px;
                    padding: 15px;
                    border: 1px solid #dceee3;
                    background: #f5fbf7;
                    border-radius: 12px;
                }

                .inventory-label {
                    font-size: 13px;
                    color: #64748b;
                    margin-bottom: 5px;
                }

                .inventory-value {
                    font-size: 30px;
                    font-weight: 700;
                    color: #198754;
                    line-height: 1.3;
                }

                .movement-section {
                    margin-top: 18px;
                    width: 100%;
                }

                .movement-card {
                    border: 1px solid #e5e7eb;
                    border-radius: 10px;
                    margin-bottom: 9px;
                    background: #fff;
                    overflow: hidden;
                }

                .movement-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 12px 15px;
                    gap: 10px;
                }

                .movement-quantity {
                    font-size: 22px;
                    font-weight: 700;
                    color: #2563eb;
                }

                .movement-label {
                    font-size: 12px;
                    color: #64748b;
                }

                .movement-eye {
                    border: 0;
                    background: #eff6ff;
                    color: #2563eb;
                    border-radius: 8px;
                    width: 38px;
                    height: 38px;
                    cursor: pointer;
                }

                .movement-eye:hover {
                    background: #dbeafe;
                }

                .movement-details {
                    display: none;
                    padding: 12px 15px;
                    background: #f8fafc;
                    border-top: 1px solid #e5e7eb;
                    font-size: 13px;
                }

                .movement-detail-row {
                    display: flex;
                    justify-content: space-between;
                    gap: 10px;
                    padding: 5px 0;
                }

                .movement-detail-row span:first-child {
                    color: #64748b;
                }

                .movement-detail-row strong {
                    text-align: right;
                    color: #334155;
                }

                .movement-title {
                    font-size: 14px;
                    font-weight: 600;
                    margin-bottom: 12px;
                    color: #334155;
                }
            </style>

            <div class="col-md-12 mt-3">
                <div class="product-info-wrapper">

                    <img id="product_image"
                         src="{{ !empty($order->product->image) ? asset($order->product->image) : '' }}"
                         alt="{{ $order->product->title ?? '' }}"
                         class="product-photo"
                         style="{{ empty($order->product->image) ? 'display:none;' : '' }}">
                    @if(!$type)
                    <!-- ბოლო აღწერა -->
                    <div id="inventory_info" class="inventory-card" style="display:none;">

                        <div class="inventory-label">
                            <i class="mdi mdi-clipboard-check-outline"></i>
                            ბოლო აღწერილი რაოდენობა
                        </div>

                        <div class="inventory-value">
                            <span id="inventory_quantity">0</span>
                        </div>

                        <small class="text-muted">
                            <i class="mdi mdi-calendar"></i>
                            <span id="inventory_date"></span>
                        </small>
                        <small class="text-muted">
                            <i class="mdi mdi-calendar"></i>
                            <span id="inventory_user"></span>
                        </small>
                    </div>
                    @endif
                </div>
                @if(!$type)
                <!-- გადაადგილებები -->
                <div id="stock_movements" class="movement-section" style="display:none;">

                    <div class="movement-title">
                        <i class="mdi mdi-swap-horizontal text-primary"></i>
                        აღწერის შემდეგ გადაადგილება
                    </div>

                    <div id="stock_movements_body"></div>

                </div>
                @endif
            </div>
            @if($gmAdd)
            <div id="gm_user_stock" style="display:none;margin:0 0 14px;padding:12px 14px;border:1px solid #dceee3;background:#f5fbf7;border-radius:12px">
                <div style="font-size:13px;color:#64748b">საწყობის ნაშთი <span id="gm_user_stock_name"></span></div>
                <div style="font-size:28px;font-weight:700;color:#198754;line-height:1.3" id="gm_user_stock_qty">0</div>
            </div>
            @endif
            <div class="form-group" >
                <label>დაამატეთ რაოდენობა</label>
                <input type="number"
                       id="additional_quantity"
                       class="form-control"
                       min="0"
                       step="1"
                       value="0">
            </div>
            @if($gmAdd)
            <div id="gm_left_box" style="display:none;margin:12px 0 0;padding:12px 14px;border:1px solid #e2e8f0;background:#f8fafc;border-radius:12px">
                <div style="font-size:13px;color:#64748b">დარჩება საწყობში (ნაშთი − დამატებული)</div>
                <div style="font-size:24px;font-weight:700;color:#0f172a;line-height:1.3" id="gm_left_qty">0</div>
                <div id="gm_left_warn" style="display:none;font-size:13px;font-weight:600;color:#b42318">საწყობის ნაშთზე მეტია</div>
            </div>
            @endif
        </div>
        @if($orderId)
            <div class="col-md-12" @if($type == 1 || $gmAdd) style="display:none" @endif>
                <label>ფასი</label>
                <input type="text" name="base_price" id="base_price" value="{{ $order->base_price ?? '' }}" class="form-control">
            </div>
        @endif
        <div class="col-md-12" @if($gmAdd) style="display:none" @endif>
            <label>რაოდენობა</label>
            <input type="number" name="quantity" id="quantity" value="{{ $order->quantity ?? '' }}" class="form-control">
        </div>
        @if($orderId)
            <div class="col-md-12" @if($type == 1 || $gmAdd) style="display:none" @endif>
                <label>ჯამური ფასი</label>
                <input type="text" name="total_price" id="total_price" value="{{ $order->total_price ?? '' }}" class="form-control">
            </div>
        @endif
        <div class="col-sm-6 mt-3">
            <div class="text-sm-end mt-2 mt-sm-0">
                <a href="javascript:void(0)" class="btn btn-success save-order-product" data-id="{{ $order->id ?? '' }}">
                    <i class="mdi mdi-content-save me-1"></i> შენახვა
                </a>
            </div>
        </div>
    </div>
</form>
<script>
(function () {
    window.productFormScanners = window.productFormScanners || new WeakMap();
    document.querySelectorAll('[data-product-scanner-form]').forEach(function (form) {
    if (window.productFormScanners.has(form)) return;
    window.productFormScanners.set(form, true);
    const $form = $(form);
    const parentModal = form.closest('.modal');
    const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let disposed = false, lookup = null, resultAccepted = false;
    const overlay = document.createElement('div');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', 'შტრიხკოდის სკანირება');
    overlay.setAttribute('aria-modal', 'true');
    overlay.style.cssText = 'display:none;position:fixed;inset:0;background:#000;z-index:100000;align-items:center;justify-content:center;';
    overlay.innerHTML = `<video playsinline muted autoplay style="width:100%;height:100%;object-fit:cover;"></video>
        <div data-guide style="position:absolute;left:12.5%;top:45%;width:75%;height:90px;border:2px solid white;border-radius:8px;pointer-events:none;"></div>
        <iframe title="Giftoy სკანერი" allow="camera; vibrate" src="about:blank" style="display:none;width:100%;height:100%;border:0;background:#f3f6f1;"></iframe>
        <button type="button" aria-label="სკანერის დახურვა" style="position:absolute;right:16px;top:16px;width:44px;height:44px;border:0;border-radius:50%;background:#b42318;color:white;font-size:24px;">×</button>`;
    document.body.appendChild(overlay);
    const video = overlay.querySelector('video');
    const frame = overlay.querySelector('iframe');
    const guide = overlay.querySelector('[data-guide]');
    const closeButton = overlay.querySelector('button');
    const openButton = form.querySelector('[data-open-product-scanner]');
    function scannerNotify(status, message) {
        if (status === 'error') window.alert(message);
    }
    @if($gmAdd)
    (function () {
        const saveButton = form.querySelector('.save-order-product');
        if (!saveButton) return;
        saveButton.addEventListener('click', function (event) {
            const amount = parseFloat($form.find('#additional_quantity').val()) || 0;
            if (amount >= 1 && $form.find('#product_id').val()) { $form.find('#quantity').val(amount); return; }
            event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation();
            const text = $form.find('#product_id').val() ? 'მიუთითეთ, რა რაოდენობა ემატება შეკვეთას.' : 'ჯერ აირჩიეთ პროდუქცია.';
            if (window.Swal && Swal.fire) Swal.fire('ყურადღება', text, 'warning'); else window.alert(text);
        }, true);
    })();
    @endif
    function calculateTotal() {
        const price = parseFloat($form.find('#base_price').val()) || 0;
        const quantity = parseInt($form.find('#quantity').val(), 10) || 0;
        $form.find('#total_price').val((price * quantity).toFixed(2));
    }
    $form.on('input.productLookup', '#quantity, #base_price', function () {
        if (this.id === 'quantity' && this.value !== '' && Number(this.value) < 1) this.value = 0;
        calculateTotal();
    });
        $form.on('click.productLookup', '[data-movement-toggle]', function () {

            const button = $(this);
            const card = button.closest('.movement-card');
            const details = card.find('.movement-details');
            const icon = button.find('i');

            details.stop(true, true).slideToggle(200, function () {

                if (details.is(':visible')) {
                    icon.removeClass('mdi-eye-outline')
                        .addClass('mdi-eye-off-outline');
                } else {
                    icon.removeClass('mdi-eye-off-outline')
                        .addClass('mdi-eye-outline');
                }

            });

        });
    // აკრეფისას მინიშნებები: სახელით, კოდით ან მოდელით
    let suggestTimer = null, suggestReq = null, pickedId = null;
    const $list = $form.find('#gm-ps-list');
    function hideSuggest() { $list.removeClass('on').empty(); }
    function suggest() {
        const q = String($form.find('#prod_barcode').val() || '').trim();
        if (suggestReq) suggestReq.abort();
        if (q.length < 2) { hideSuggest(); return; }
        suggestReq = $.ajax({
            url: "{{ route('admin.orders.search.product') }}",
            method: 'POST',
            data: {_token: '{{ csrf_token() }}', barcode: q, list: 1},
            success: function (response) {
                if (disposed) return;
                if (String($form.find('#prod_barcode').val() || '').trim() !== q) return;
                const items = (response && response.items) || [];
                $list.empty();
                if (!items.length) {
                    $list.append($('<div class="gm-ps-none">').text('ვერაფერი მოიძებნა — სცადეთ სხვა სიტყვა ან კოდი'));
                } else {
                    items.forEach(function (it) {
                        const $b = $('<button type="button" class="gm-ps-it" role="option">').attr('data-id', it.id).attr('data-code', it.barcode || '');
                        if (it.thumb) $b.append($('<img alt="">').attr('src', it.thumb)); else $b.append('<i></i>');
                        $b.append($('<div>').append($('<b>').text(it.title || '')).append($('<span>').text(it.barcode || '')));
                        $list.append($b);
                    });
                }
                $list.addClass('on');
            }
        });
    }
    $form.on('input.productLookup', '#prod_barcode', function () {
        pickedId = null;
        clearTimeout(suggestTimer);
        suggestTimer = setTimeout(suggest, 300);
    });
    $form.on('click.productLookup', '.gm-ps-it', function (event) {
        event.preventDefault(); event.stopPropagation();
        pickedId = $(this).data('id');
        const code = String($(this).data('code') || '');
        if (code) $form.find('#prod_barcode').val(code);
        hideSuggest();
        searchProduct();
    });
    function searchProduct() {
        const barcode = String($form.find('#prod_barcode').val() || '').trim();
        if (!barcode && !pickedId) return;
        clearTimeout(suggestTimer);
        if (suggestReq) suggestReq.abort();
        hideSuggest();
        if (lookup) lookup.abort();
        const sendId = pickedId; pickedId = null;
        lookup = $.ajax({
            url: "{{ route('admin.orders.search.product') }}",
            method: 'POST',
            data: {_token: '{{ csrf_token() }}', barcode: barcode, id: sendId || ''},
            success: function (response) {
                if (disposed) return;
                if (response.status == 1 && response.product) {
                    const product = response.product;
                    $form.find('#product_id').val(product.id);
                    $form.find('#product_title').text((product.title || '') + ' - ' + (product.barcode || ''));
                    $form.find('#base_price').val(parseFloat(product.sale_price) || 0);
                    calculateTotal();
                    if (product.img && product.get_thumb_image) {
                        $form.find('#product_image').attr('src', product.get_thumb_image).attr('alt', product.title || '').show();
                    } else {
                        $form.find('#product_image').attr('src', '').hide();
                    }


                    function escapeHtml(value) {
                        return $('<div>').text(value ?? '').html();
                    }

// ბოლო აღწერილი რაოდენობა
                    if (response.inventory_quantity !== null &&
                        response.inventory_quantity !== undefined) {

                        $form.find('#inventory_quantity').text(response.inventory_quantity);

                        $form.find('#inventory_date').text(
                            response.inventory_date || ''
                        );

                        $form.find('#inventory_user').text(
                            response.inventory_user || ''
                        );

                        $form.find('#inventory_info').show();

                    } else {
                        $form.find('#inventory_info').hide();
                    }

// გადაადგილებები
                    const movements = response.stock_movements || [];

                    if (movements.length) {

                        let html = '';

                        movements.forEach(function (item) {

                            const orderId = escapeHtml(item.order_id);
                            const quantity = escapeHtml(item.quantity);
                            const sender = escapeHtml(item.sender_stock_name);
                            const receiver = escapeHtml(item.receiver_stock_name);
                            const userName = escapeHtml(item.user_name);
                            const date = escapeHtml(item.date);

                            html += `
            <div class="movement-card">

                <div class="movement-header">

                    <div>
                        <div class="movement-label">
                            გაგზავნილი რაოდენობა
                        </div>

                        <div class="movement-quantity">
                            ${quantity}
                        </div>
                    </div>

                    <div class="text-muted small">
                        #${orderId}
                    </div>

                    <button type="button"
                            class="movement-eye"
                            data-movement-toggle
                            title="დეტალების ნახვა">

                        <i class="mdi mdi-eye-outline"></i>

                    </button>

                </div>

                <div class="movement-details">

                    <div class="movement-detail-row">
                        <span>გამგზავნი საწყობი</span>
                        <strong>${sender}</strong>
                    </div>

                    <div class="movement-detail-row">
                        <span>მიმღები საწყობი</span>
                        <strong>${receiver}</strong>
                    </div>

                    <div class="movement-detail-row">
                        <span>გადაადგილების რაოდენობა</span>
                        <strong>${quantity}</strong>
                    </div>

                    <div class="movement-detail-row">
                        <span>თარიღი</span>
                        <strong>${date}</strong>
                    </div>
<div class="movement-detail-row">
                        <span>თანამშრომელი</span>
                        <strong>${userName}</strong>
                    </div>
                    <div class="movement-detail-row">
                        <span>შეკვეთის ნომერი</span>
                        <strong>#${orderId}</strong>
                    </div>

                </div>

            </div>
        `;
                        });

                        $form.find('#stock_movements_body').html(html);
                        $form.find('#stock_movements').show();

                    } else {

                        $form.find('#stock_movements_body').html('');
                        $form.find('#stock_movements').hide();
                    }



                    // if (movements.length > 0) {
                        const gmAddMode = @json($gmAdd);
                        const gmHasStock = gmAddMode && response.user_stock_quantity !== null && response.user_stock_quantity !== undefined;
                        const calculatedQuantity = gmHasStock ? (parseFloat(response.user_stock_quantity) || 0) : (parseFloat(response.calculated_quantity) || 0);
                        if (gmAddMode) {
                            $form.find('#gm_user_stock_qty').text(gmHasStock ? calculatedQuantity : '—');
                            $form.find('#gm_user_stock_name').text(response.user_stock_name ? '(' + response.user_stock_name + ')' : '');
                            $form.find('#gm_user_stock').show();
                        }

                        if (gmAddMode) {
                            // შეკვეთაში მიდის მხოლოდ დამატებული რაოდენობა; ნაშთი არ იცვლება, ჩანს რამდენი დარჩება
                            const gmLeft = function (additional) {
                                if (!gmHasStock) { $form.find('#gm_left_box').hide(); return; }
                                const left = Math.round((calculatedQuantity - additional) * 1000) / 1000;
                                $form.find('#gm_left_qty').text(left).css('color', left < 0 ? '#b42318' : '#0f172a');
                                $form.find('#gm_left_warn').toggle(left < 0);
                                $form.find('#gm_left_box').show();
                            };
                            $form.find('#quantity').val(0).prop('readonly', true);
                            $form.find('#additional_quantity_box').show();
                            $form.find('#additional_quantity').val(0)
                                .off('input.quantitySum')
                                .on('input.quantitySum', function () {
                                    const additional = Math.max(0, parseFloat($(this).val()) || 0);
                                    $form.find('#quantity').val(additional);
                                    calculateTotal();
                                    gmLeft(additional);
                                });
                            gmLeft(0);
                        } else {
                        $form.find('#quantity')
                            .val(calculatedQuantity)
                            .prop('readonly', true);

                        $form.find('#additional_quantity_box').show();
                        $form.find('#additional_quantity').val(0);

                        $form.find('#additional_quantity')
                            .off('input.quantitySum')
                            .on('input.quantitySum', function () {
                                const additional = parseFloat($(this).val()) || 0;

                                $form.find('#quantity').val(calculatedQuantity + additional);
                            });
                        }

                    // } else {
                    //     $form.find('#quantity')
                    //         .val('')
                    //         .prop('readonly', false);
                    //
                    //     $form.find('#additional_quantity_box').hide();
                    //     $form.find('#additional_quantity').val(0);
                    // }
                } else {
                    $form.find('#product_id').val('');
                    // $form.find('#product_id').val('');
                    $form.find('#inventory_info').hide();
                    $form.find('#gm_user_stock').hide();
                    $form.find('#gm_left_box').hide();
                    Swal.fire('შეცდომა', 'პროდუქცია არ მოიძებნა!', 'warning');
                }
            },
            error: function (xhr, status) {
                if (status !== 'abort' && !disposed) alert('შეცდომა, გაიმეორეთ მოქმედება.');
            }
        });
    }
    // Replace this partial’s previous delegated handler when loaded through AJAX.
    // Events belong only to this form; other pages keep their handlers.
    $form.on('click.productLookup', '.search-product', function (event) { event.preventDefault(); event.stopPropagation(); searchProduct(); });
    $form.on('keydown.productLookup', '#prod_barcode', function (event) {
        if (event.key === 'Enter') { event.preventDefault(); searchProduct(); }
    });
    function applyCode(value) {
        if (disposed || resultAccepted) return;
        value = String(value || '').trim();
        if (!value || /[\x00-\x1f\x7f]/.test(value)) return;
        resultAccepted = true;
        closeScanner();
        $form.find('#prod_barcode').val(value);
        searchProduct();
    }
let scanStream = null;
let scanFrame = null;
let zxReader = null;

let scanGeneration = 0;
async function startBarcodeScanner() {
    stopScanner();
    const generation = scanGeneration;
    $(overlay).css('display', 'flex');
    // Use this form’s camera preview.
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
    applyCode(value);
}

function stopScanner() {
    scanGeneration++;
    if (scanFrame) { cancelAnimationFrame(scanFrame); scanFrame = null; }
    if (scanStream) { scanStream.getTracks().forEach(t => t.stop()); scanStream = null; }
    // Use this form’s camera preview.
    if (video) { video.onloadedmetadata = null; video.pause(); video.srcObject = null; }
    if (zxReader) { zxReader.reset(); zxReader = null; }
    $(overlay).hide();
}


    function closeScanner() {
        stopScanner();
        frame.contentWindow?.postMessage({type:'giftoy:stop'}, window.location.origin);
        frame.src = 'about:blank';
        overlay.style.display = 'none';
        if (!disposed && form.isConnected) openButton.focus();
    }
    async function openScanner() {
        resultAccepted = false;
        video.style.display = isAppleMobile ? 'none' : 'block';
        guide.style.display = isAppleMobile ? 'none' : 'block';
        frame.style.display = isAppleMobile ? 'block' : 'none';
        if (isAppleMobile) {
            overlay.style.display = 'flex';
            frame.src = "{{ asset('assets/giftoy-scanner/index.html') }}";
        } else {
            if (typeof ZXing === 'undefined' && typeof BarcodeDetector === 'undefined') {
                try {
                    await new Promise((resolve, reject) => {
                        const script = document.createElement('script');
                        script.src = 'https://unpkg.com/@zxing/library@0.19.1/umd/index.min.js';
                        script.onload = resolve; script.onerror = reject;
                        document.head.appendChild(script);
                    });
                } catch (error) { alert('სკანერი ვერ ჩაიტვირთა.'); return; }
            }
            if (!disposed) startBarcodeScanner();
        }
    }
    function onMessage(event) {
        if (event.origin !== window.location.origin || event.source !== frame.contentWindow || overlay.style.display === 'none') return;
        if (event.data?.type === 'giftoy:result') applyCode(event.data.text);
    }
    function onKey(event) { if (event.key === 'Escape' && overlay.style.display !== 'none') { event.preventDefault(); event.stopImmediatePropagation(); closeScanner(); } }
    function onVisibility() { if (document.hidden) closeScanner(); }
    function cleanup() {
        if (disposed) return;
        disposed = true;
        closeScanner();
        if (lookup) lookup.abort();
        $form.off('.productLookup');
        if (parentModal) $(parentModal).off('hide.bs.modal.productFormScanner', closeScanner);
        window.removeEventListener('message', onMessage);
        window.removeEventListener('pagehide', closeScanner);
        document.removeEventListener('visibilitychange', onVisibility);
        document.removeEventListener('keydown', onKey, true);
        observer.disconnect();
        overlay.remove();
        window.productFormScanners.delete(form);
        document.removeEventListener('focusin', onScannerFocus, true);
    }
    openButton.addEventListener('click', function (event) { event.preventDefault(); event.stopPropagation(); openScanner(); });
    closeButton.addEventListener('click', closeScanner);
    window.addEventListener('message', onMessage);
    window.addEventListener('pagehide', closeScanner);
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('keydown', onKey, true);
    if (parentModal) $(parentModal).on('hide.bs.modal.productFormScanner', closeScanner);
    const observer = new MutationObserver(function () { if (!form.isConnected) cleanup(); });
    observer.observe(document.body, {childList:true, subtree:true});
    function onScannerFocus(event) {
        if (overlay.style.display !== 'none' && overlay.contains(event.target)) event.stopImmediatePropagation();
    }
    document.addEventListener('focusin', onScannerFocus, true);
    });
})();
</script>
