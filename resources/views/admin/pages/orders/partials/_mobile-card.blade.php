@php
    $product = $orderDetail->product;
    $isFinished = ($isOffice && $orderDetail->finished_at) || ($isCourier && $orderDetail->user_finished_at);
@endphp

<div class="order-card-new {{ $isFinished ? 'finished' : '' }}"
     data-search="{{ strtolower($product->title) }} {{ $product->barcode }}">

    <div class="order-row">
        @if($product->get_image)
            <div class="product-img-new-wrap">
                <img data-src="{{ $product->get_image }}" src="{{ $product->get_image }}"
                     class="product-img-new preview-img lazy">
                @if($isOffice)
                    <div style="position: absolute; margin-top: 85px; text-align: center; background: #eef2fd; padding: 1px; font-size: 11px; border-radius: 5px; width: 85px;">
                        <div style="font-size: 25px; font-weight: bold; font-family: tahoma; color: red;">{{ $orderDetail->quantity }}</div>
                    </div>
                @endif
            </div>
        @else
            <div class="no-img product-img-new">
                <svg width="28" height="28" viewBox="0 0 24 24">
                    <path d="M3 7L12 2L21 7V17L12 22L3 17V7Z" stroke="#999" stroke-width="1.5" fill="#eee"/>
                </svg>
            </div>
            @if($isOffice)
                <div style="position: absolute; margin-top: 90px; text-align: center; background: #eaefe6; padding: 5px; font-size: 11px; border-radius: 5px; color: green; width: 85px;">
                    <div style="font-size: 20px; margin-bottom: -6px;">{{ $orderDetail->quantity }}</div>
                    <div>რაოდენობა</div>
                </div>
            @endif
        @endif

        <div style="flex:1">
            <!-- Barcode -->
            <div class="barcode-blue d-flex" style="font-size: 15px; padding-left: 0px;">
                <div style="margin-right: 10px; border-radius: 5px; background: #2f6bff;">
                    <svg style="filter: brightness(0) saturate(100%) invert(83%) sepia(100%) saturate(0%) hue-rotate(184deg) brightness(107%) contrast(106%);"
                         fill="#000000" width="40px" height="30px" viewBox="-4 0 32 32" xmlns="http://www.w3.org/2000/svg">
                        <path d="M0 25.281h0.781v-18.563h-0.781v18.563zM2.344 25.281h1.531v-18.563h-1.531v18.563zM5.406 25.281h1.563v-18.563h-1.563v18.563zM8.5 25.281h3.125v-18.563h-3.125v18.563zM13.156 25.281h2.344v-18.563h-2.344v18.563zM17.031 25.281h1.563v-18.563h-1.563v18.563zM20.125 25.281h0.781v-18.563h-0.781v18.563zM22.469 25.281h1.531v-18.563h-1.531v18.563z"/>
                    </svg>
                </div>
                <span style="margin-top: -4px; font-size: 17px;">{{ $product->barcode }}</span>
                <span style="color: #444444b5; font-size: 10px; position: absolute; margin-left: 50px; margin-top: 18px;">შტრიხ კოდი</span>
            </div>

            <!-- Datamatrix ID -->
            <div class="datamatrix-box">
                <svg width="15px" height="15px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2 16.9C2 15.5906 2 14.9359 2.29472 14.455C2.45963 14.1859 2.68589 13.9596 2.955 13.7947C3.43594 13.5 4.09063 13.5 5.4 13.5H6.5C8.38562 13.5 9.32843 13.5 9.91421 14.0858C10.5 14.6716 10.5 15.6144 10.5 17.5V18.6C10.5 19.9094 10.5 20.5641 10.2053 21.045C10.0404 21.3141 9.81411 21.5404 9.545 21.7053C9.06406 22 8.40937 22 7.1 22C5.13594 22 4.15391 22 3.4325 21.5579C3.02884 21.3106 2.68945 20.9712 2.44208 20.5675" stroke="#b5a6f0" stroke-width="1.5" stroke-linecap="round"/>
                    <path d="M22 7.1C22 8.40937 22 9.06406 21.7053 9.545C21.5404 9.81411 21.3141 10.0404 21.045 10.2053C20.5641 10.5 19.9094 10.5 18.6 10.5H17.5C15.6144 10.5 14.6716 10.5 14.0858 9.91421C13.5 9.32843 13.5 8.38562 13.5 6.5V5.4C13.5 4.09063 13.5 3.43594 13.7947 2.955C13.9596 2.68589 14.1859 2.45963 14.455 2.29472C14.9359 2 15.5906 2 16.9 2C18.8641 2 19.8461 2 20.5675 2.44208C20.9712 2.68945 21.3106 3.02884 21.5579 3.4325" stroke="#b5a6f0" stroke-width="1.5" stroke-linecap="round"/>
                    <path d="M16.5 6.25C16.5 5.73459 16.5 5.47689 16.6291 5.29493C16.6747 5.23072 16.7307 5.17466 16.7949 5.12911C16.9769 5 17.2346 5 17.75 5C18.2654 5 18.5231 5 18.7051 5.12911C18.7693 5.17466 18.8253 5.23072 18.8709 5.29493C19 5.47689 19 5.73459 19 6.25C19 6.76541 19 7.02311 18.8709 7.20507C18.8253 7.26928 18.7693 7.32534 18.7051 7.37089C18.5231 7.5 18.2654 7.5 17.75 7.5C17.2346 7.5 16.9769 7.5 16.7949 7.37089C16.7307 7.32534 16.6747 7.26928 16.6291 7.20507C16.5 7.02311 16.5 6.76541 16.5 6.25Z" fill="#b5a6f0"/>
                </svg>
                <span style="font-size: 10px; margin-left: 10px; margin-right: 10px;">კოდი:</span>
                <span style="font-weight: bold; font-size: 14px; margin-top: 5px;">{{ $product->id }}</span>
            </div>

            <!-- Title -->
            <div class="product-title-new">{{ $product->title }}</div>

            <!-- Price & Stock -->
            <div class="product-meta">
                <div class="d-flex">
                    <div>
                        <svg width="12px" height="12px" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
                            <path fill="#231F20" d="M62.828,37.172L48.347,22.69l0.012,0.011C48.764,21.201,49,19.629,49,18c0-9.94-8.059-18-18-18 c-1.663,0-3.266,0.244-4.793,0.666C25.557,0.236,24.791,0,24,0H4C1.791,0,0,1.791,0,4v20c0,1.061,0.422,2.078,1.172,2.828l36,36 C37.952,63.609,38.977,64,40,64s2.048-0.391,2.828-1.172l20-20C64.391,41.267,64.391,38.733,62.828,37.172z"/>
                        </svg>
                        {{ number_format($orderDetail->base_price, 2) }} ₾
                    </div>
                    @if($isOffice)
                        <div style="font-size: 12px; margin-left: 5px;">
                            საწყობის რაო:
                            @if($order->stock_id)
                                {{ $product->product_stocks()->where('stock_id', $order->stock->infinati_stock_id)->sum('quantity') }}
                            @endif
                        </div>
                    @endif
                </div>
            </div>
        </div>
    </div>

    <!-- Actions -->
    @if($orderDetail->status == 'active')
        @if($isOffice && !$orderDetail->finished_at && !$finished)
            <div class="qty-row">
                <div class="d-flex">
                    <input type="hidden" class="form-control new-qty" min="1" max="{{ $orderDetail->quantity }}"
                           value="{{ $orderDetail->quantity }}" data-id="{{ $orderDetail->id }}">
                    <img data-src="{{ $product->get_image }}" src="{{ $product->get_image }}" class="product-img-new lazy" style="display:none">

                    <a class="btn btn-primary edit-order-detail" data-id="{{ $orderDetail->id }}" style="height:35px; margin-right: 8px;">
                        <i class="fa fa-edit"></i> <span style="font-size: 11px;">შეცვლა</span>
                    </a>

                    <a class="btn btn-success save-qty" data-id="{{ $orderDetail->id }}" data-sum="{{ $orderDetail->quantity }}"
                       style="height: 35px; margin-right: 10px; background: #34c38f; border: 0;">
                        <svg width="12px" height="12px" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="#ffffff">
                            <path d="M171,525 C171.552,525 172,524.553 172,524 L172,520 C172,519.447 171.552,519 171,519 C170.448,519 170,519.447 170,520 L170,524 C170,524.553 170.448,525 171,525 L171,525 Z M182,543 C182,544.104 181.104,545 180,545 L156,545 C154.896,545 154,544.104 154,543 L154,519 C154,517.896 154.896,517 156,517 L158,517 L158,527 C158,528.104 158.896,529 160,529 L176,529 C177.104,529 178,528.104 178,527 L178,517 L180,517 C181.104,517 182,517.896 182,519 L182,543 L182,543 Z M160,517 L176,517 L176,526 C176,526.553 175.552,527 175,527 L161,527 C160.448,527 160,526.553 160,526 L160,517 L160,517 Z M180,515 L156,515 C153.791,515 152,516.791 152,519 L152,543 C152,545.209 153.791,547 156,547 L180,547 C182.209,547 184,545.209 184,543 L184,519 C184,516.791 182.209,515 180,515 L180,515 Z"/>
                        </svg>
                        <span style="font-size: 11px;">შენახვა</span>
                    </a>

                    <a href="javascript:void(0)" data-id="{{ $product->id }}"
                       class="btn btn-outline-primary waves-effect waves-light mb-2 quantity_update" style="font-size: 11px;">
                        <svg fill="#556ee6" width="12px" height="12px" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path fill-rule="evenodd" d="M19,13 C20.6568542,13 22,14.3431458 22,16 L22,19 C22,20.6568542 20.6568542,22 19,22 L16,22 C14.3431458,22 13,20.6568542 13,19 L13,16 C13,14.3431458 14.3431458,13 16,13 L19,13 Z M8,13 C9.65685425,13 11,14.3431458 11,16 L11,19 C11,20.6568542 9.65685425,22 8,22 L5,22 C3.34314575,22 2,20.6568542 2,19 L2,16 C2,14.3431458 3.34314575,13 5,13 L8,13 Z M19,15 L16,15 C15.4477153,15 15,15.4477153 15,16 L15,19 C15,19.5522847 15.4477153,20 16,20 L19,20 C19.5522847,20 20,19.5522847 20,19 L20,16 C20,15.4477153 19.5522847,15 19,15 Z M8,15 L5,15 C4.44771525,15 4,15.4477153 4,16 L4,19 C4,19.5522847 4.44771525,20 5,20 L8,20 C8.55228475,20 9,19.5522847 9,19 L9,16 C9,15.4477153 8.55228475,15 8,15 Z M8,2 C9.65685425,2 11,3.34314575 11,5 L11,8 C11,9.65685425 9.65685425,11 8,11 L5,11 C3.34314575,11 2,9.65685425 2,8 L2,5 C2,3.34314575 3.34314575,2 5,2 L8,2 Z M19,2 C20.6568542,2 22,3.34314575 22,5 L22,8 C22,9.65685425 20.6568542,11 19,11 L16,11 C14.3431458,11 13,9.65685425 13,8 L13,5 C13,3.34314575 14.3431458,2 16,2 L19,2 Z M8,4 L5,4 C4.44771525,4 4,4.44771525 4,5 L4,8 C4,8.55228475 4.44771525,9 5,9 L8,9 C8.55228475,9 9,8.55228475 9,8 L9,5 C9,4.44771525 8.55228475,4 8,4 Z M19,4 L16,4 C15.4477153,4 15,4.44771525 15,5 L15,8 C15,8.55228475 15.4477153,9 16,9 L19,9 C19.5522847,9 20,8.55228475 20,8 L20,5 C20,4.44771525 19.5522847,4 19,4 Z"/>
                        </svg>
                        განახლება
                    </a>
                </div>
            </div>
        @endif

        @if($isCourier && !$orderDetail->new_quantity && !$finished)
            <div class="qty-row">
                <button class="minus btn-decrement">-</button>
                <input type="number" class="form-control qty-input quantity-field new-qty" min="1"
                       max="{{ $orderDetail->new_quantity }}" value="{{ $orderDetail->new_quantity }}" data-id="{{ $orderDetail->id }}">
                <img src="{{ $product->get_image }}" data-src="{{ $product->get_image }}" class="product-img-new lazy" style="display:none">
                <button class="plus btn-increment">+</button>
                <button class="done-btn save-qty" data-id="{{ $orderDetail->id }}" style="color:#fff; font-size: 10px;">
                    <svg width="15px" height="15px" style="margin-right: 5px;" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="#000000">
                        <circle class="cls-1" cx="256" cy="256" r="246" stroke="#367d2f" stroke-width="20" fill="none"/>
                        <polyline points="115.54 268.77 200.67 353.9 396.46 158.1" stroke="#367d2f" stroke-width="20" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    შენახვა
                </button>
            </div>
        @endif
    @endif

    <!-- Finished Info -->
    @if($finished)
        <div class="product-meta d-flex" style="margin-top: 10px; flex-direction: column; justify-content: space-between; flex-wrap: wrap;">
            <div style="margin-right: 10px;">
                <svg width="12px" height="12px" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
                    <path fill="#231F20" d="M62.828,37.172L48.347,22.69l0.012,0.011C48.764,21.201,49,19.629,49,18c0-9.94-8.059-18-18-18 c-1.663,0-3.266,0.244-4.793,0.666C25.557,0.236,24.791,0,24,0H4C1.791,0,0,1.791,0,4v20c0,1.061,0.422,2.078,1.172,2.828l36,36 C37.952,63.609,38.977,64,40,64s2.048-0.391,2.828-1.172l20-20C64.391,41.267,64.391,38.733,62.828,37.172z"/>
                </svg>
                {{ number_format($orderDetail->base_price, 2) }} ₾
            </div>
            <div style="margin-right: 10px;">
                <svg width="12px" height="12px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18.5 19.5L20 21M11 14C7.13401 14 4 17.134 4 21H11M19 17.5C19 18.8807 17.8807 20 16.5 20C15.1193 20 14 18.8807 14 17.5C14 16.1193 15.1193 15 16.5 15C17.8807 15 19 16.1193 19 17.5ZM15 7C15 9.20914 13.2091 11 11 11C8.79086 11 7 9.20914 7 7C7 4.79086 8.79086 3 11 3C13.2091 3 15 4.79086 15 7Z" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                @if($isOffice)
                    {{ $orderDetail->admin->full_name ?? '-' }}
                @else
                    {{ $orderDetail->user->full_name ?? '-' }}
                @endif
            </div>
            <div>
                <svg width="12px" height="12px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21Z" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M12 6V12" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M16.24 16.24L12 12" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                @if($isOffice)
                    {{ Carbon\Carbon::parse($orderDetail->finished_at)->format('d.m.Y H:i') }}
                @else
                    {{ Carbon\Carbon::parse($orderDetail->user_finished_at)->format('d.m.Y H:i') }}
                @endif
            </div>
            <div style="font-size: 12px; margin-left: 5px;">
                საწყობის რაო:
                @if($order->stock_id && $isOffice)
                    {{ $product->product_stocks()->where('stock_id', $order->stock->infinati_stock_id)->sum('quantity') }}
                @elseif($isCourier)
                    {{ $product->product_stocks()->where('stock_id', currentUser()->stock->infinati_stock_id)->sum('quantity') }}
                @endif
            </div>
        </div>
    @endif
</div>