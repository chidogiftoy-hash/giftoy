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
                    <div style="margin-top: 5px; text-align: center; background: #eef2fd; padding: 1px; font-size: 11px; border-radius: 5px; width: 85px;">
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
                <div style="margin-top: 5px; text-align: center; background: #eaefe6; padding: 5px; font-size: 11px; border-radius: 5px; color: green; width: 85px;">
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
                @if($isOffice && !$orderDetail->finished_at)
                <div class="input-group me-2" style="width:120px;">
                    <button class="btn btn-outline-primary qty-minus" type="button">−</button>
                    <input type="number"
                           class="form-control text-center increment-qty"
                           value="{{ $orderDetail->quantity }}"
                           min="1"
                           max="{{ $orderDetail->quantity }}"
                           data-id="{{ $orderDetail->id }}">
                    <button class="btn btn-outline-primary qty-plus" type="button">+</button>
                </div>
                @endif
            </div>

            <!-- Datamatrix ID -->
            <div class="datamatrix-box">
            <svg width="15px" height="15px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">

<g id="SVGRepo_bgCarrier" stroke-width="0"></g>

<g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>

<g id="SVGRepo_iconCarrier"> <path d="M2 16.9C2 15.5906 2 14.9359 2.29472 14.455C2.45963 14.1859 2.68589 13.9596 2.955 13.7947C3.43594 13.5 4.09063 13.5 5.4 13.5H6.5C8.38562 13.5 9.32843 13.5 9.91421 14.0858C10.5 14.6716 10.5 15.6144 10.5 17.5V18.6C10.5 19.9094 10.5 20.5641 10.2053 21.045C10.0404 21.3141 9.81411 21.5404 9.545 21.7053C9.06406 22 8.40937 22 7.1 22C5.13594 22 4.15391 22 3.4325 21.5579C3.02884 21.3106 2.68945 20.9712 2.44208 20.5675" stroke="#b5a6f0" stroke-width="1.5" stroke-linecap="round"></path> <path d="M22 7.1C22 8.40937 22 9.06406 21.7053 9.545C21.5404 9.81411 21.3141 10.0404 21.045 10.2053C20.5641 10.5 19.9094 10.5 18.6 10.5H17.5C15.6144 10.5 14.6716 10.5 14.0858 9.91421C13.5 9.32843 13.5 8.38562 13.5 6.5V5.4C13.5 4.09063 13.5 3.43594 13.7947 2.955C13.9596 2.68589 14.1859 2.45963 14.455 2.29472C14.9359 2 15.5906 2 16.9 2C18.8641 2 19.8461 2 20.5675 2.44208C20.9712 2.68945 21.3106 3.02884 21.5579 3.4325" stroke="#b5a6f0" stroke-width="1.5" stroke-linecap="round"></path> <path d="M16.5 6.25C16.5 5.73459 16.5 5.47689 16.6291 5.29493C16.6747 5.23072 16.7307 5.17466 16.7949 5.12911C16.9769 5 17.2346 5 17.75 5C18.2654 5 18.5231 5 18.7051 5.12911C18.7693 5.17466 18.8253 5.23072 18.8709 5.29493C19 5.47689 19 5.73459 19 6.25C19 6.76541 19 7.02311 18.8709 7.20507C18.8253 7.26928 18.7693 7.32534 18.7051 7.37089C18.5231 7.5 18.2654 7.5 17.75 7.5C17.2346 7.5 16.9769 7.5 16.7949 7.37089C16.7307 7.32534 16.6747 7.26928 16.6291 7.20507C16.5 7.02311 16.5 6.76541 16.5 6.25Z" fill="#b5a6f0"></path> <path d="M12.75 22C12.75 22.4142 13.0858 22.75 13.5 22.75C13.9142 22.75 14.25 22.4142 14.25 22H12.75ZM14.3889 13.8371L14.8055 14.4607L14.8055 14.4607L14.3889 13.8371ZM13.8371 14.3889L13.2135 13.9722L13.2135 13.9722L13.8371 14.3889ZM19 12.75H17V14.25H19V12.75ZM12.75 19V22H14.25V19H12.75ZM17 12.75C16.3134 12.75 15.742 12.7491 15.281 12.796C14.8075 12.8441 14.3682 12.9489 13.9722 13.2135L14.8055 14.4607C14.914 14.3882 15.078 14.3244 15.4328 14.2883C15.8002 14.2509 16.2822 14.25 17 14.25V12.75ZM14.25 17C14.25 16.2822 14.2509 15.8002 14.2883 15.4328C14.3244 15.078 14.3882 14.914 14.4607 14.8055L13.2135 13.9722C12.9489 14.3682 12.8441 14.8075 12.796 15.281C12.7491 15.742 12.75 16.3134 12.75 17H14.25ZM13.9722 13.2135C13.6719 13.4141 13.4141 13.6719 13.2135 13.9722L14.4607 14.8055C14.5519 14.669 14.669 14.5519 14.8055 14.4607L13.9722 13.2135Z" fill="#b5a6f0"></path> <path d="M22.75 13.5C22.75 13.0858 22.4142 12.75 22 12.75C21.5858 12.75 21.25 13.0858 21.25 13.5H22.75ZM20.7654 21.8478L21.0524 22.5407L21.0524 22.5407L20.7654 21.8478ZM21.8478 20.7654L21.1548 20.4784V20.4784L21.8478 20.7654ZM17 22.75H19V21.25H17V22.75ZM22.75 17V13.5H21.25V17H22.75ZM19 22.75C19.4557 22.75 19.835 22.7504 20.1454 22.7292C20.4625 22.7076 20.762 22.661 21.0524 22.5407L20.4784 21.1548C20.4012 21.1868 20.284 21.2163 20.0433 21.2327C19.7958 21.2496 19.4762 21.25 19 21.25V22.75ZM21.25 19C21.25 19.4762 21.2496 19.7958 21.2327 20.0433C21.2163 20.284 21.1868 20.4012 21.1548 20.4784L22.5407 21.0524C22.661 20.762 22.7076 20.4625 22.7292 20.1454C22.7504 19.835 22.75 19.4557 22.75 19H21.25ZM21.0524 22.5407C21.7262 22.2616 22.2616 21.7262 22.5407 21.0524L21.1548 20.4784C21.028 20.7846 20.7846 21.028 20.4784 21.1549L21.0524 22.5407Z" fill="#b5a6f0"></path> <path d="M2 7.1C2 5.13594 2 4.15391 2.44208 3.4325C2.68945 3.02884 3.02884 2.68945 3.4325 2.44208C4.15391 2 5.13594 2 7.1 2C8.40937 2 9.06406 2 9.545 2.29472C9.81411 2.45963 10.0404 2.68589 10.2053 2.955C10.5 3.43594 10.5 4.09063 10.5 5.4V6.5C10.5 8.38562 10.5 9.32843 9.91421 9.91421C9.32843 10.5 8.38562 10.5 6.5 10.5H5.4C4.09063 10.5 3.43594 10.5 2.955 10.2053C2.68589 10.0404 2.45963 9.81411 2.29472 9.545C2 9.06406 2 8.40937 2 7.1Z" stroke="#b5a6f0" stroke-width="1.5"></path> <path d="M5 6.25C5 5.73459 5 5.47689 5.12911 5.29493C5.17466 5.23072 5.23072 5.17466 5.29493 5.12911C5.47689 5 5.73459 5 6.25 5C6.76541 5 7.02311 5 7.20507 5.12911C7.26928 5.17466 7.32534 5.23072 7.37089 5.29493C7.5 5.47689 7.5 5.73459 7.5 6.25C7.5 6.76541 7.5 7.02311 7.37089 7.20507C7.32534 7.26928 7.26928 7.32534 7.20507 7.37089C7.02311 7.5 6.76541 7.5 6.25 7.5C5.73459 7.5 5.47689 7.5 5.29493 7.37089C5.23072 7.32534 5.17466 7.26928 5.12911 7.20507C5 7.02311 5 6.76541 5 6.25Z" fill="#b5a6f0"></path> <path d="M5 17.75C5 17.2346 5 16.9769 5.12911 16.7949C5.17466 16.7307 5.23072 16.6747 5.29493 16.6291C5.47689 16.5 5.73459 16.5 6.25 16.5C6.76541 16.5 7.02311 16.5 7.20507 16.6291C7.26928 16.6747 7.32534 16.7307 7.37089 16.7949C7.5 16.9769 7.5 17.2346 7.5 17.75C7.5 18.2654 7.5 18.5231 7.37089 18.7051C7.32534 18.7693 7.26928 18.8253 7.20507 18.8709C7.02311 19 6.76541 19 6.25 19C5.73459 19 5.47689 19 5.29493 18.8709C5.23072 18.8253 5.17466 18.7693 5.12911 18.7051C5 18.5231 5 18.2654 5 17.75Z" fill="#b5a6f0"></path> <path d="M16 17.75C16 17.0478 16 16.6967 16.1685 16.4444C16.2415 16.3352 16.3352 16.2415 16.4444 16.1685C16.6967 16 17.0478 16 17.75 16C18.4522 16 18.8033 16 19.0556 16.1685C19.1648 16.2415 19.2585 16.3352 19.3315 16.4444C19.5 16.6967 19.5 17.0478 19.5 17.75C19.5 18.4522 19.5 18.8033 19.3315 19.0556C19.2585 19.1648 19.1648 19.2585 19.0556 19.3315C18.8033 19.5 18.4522 19.5 17.75 19.5C17.0478 19.5 16.6967 19.5 16.4444 19.3315C16.3352 19.2585 16.2415 19.1648 16.1685 19.0556C16 18.8033 16 18.4522 16 17.75Z" fill="#b5a6f0"></path> </g>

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
                    <svg version="1.0" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="12px" height="12px" viewBox="0 0 64 64" enable-background="new 0 0 64 64" xml:space="preserve">
<g>
	<path fill="#231F20" d="M62.828,37.172L48.347,22.69l0.012,0.011C48.764,21.201,49,19.629,49,18c0-9.94-8.059-18-18-18
		c-1.663,0-3.266,0.244-4.793,0.666C25.557,0.236,24.791,0,24,0H4C1.791,0,0,1.791,0,4v20c0,1.061,0.422,2.078,1.172,2.828l36,36
		C37.952,63.609,38.977,64,40,64s2.048-0.391,2.828-1.172l20-20C64.391,41.267,64.391,38.733,62.828,37.172z M31,2.001
		c8.837,0,16,7.163,16,16c0,1.003-0.117,2.088-0.295,3.048l-1.77-1.77l-0.024-0.025C44.949,18.855,45,18.383,45,18.001
		c0-7.731-6.268-14-14-14c-0.432,0-0.856,0.026-1.278,0.064c-0.82,0.074-1.616,0.228-2.391,0.438
		c-3.525,0.955-6.49,3.249-8.327,6.308c-0.345,0.573-0.66,1.165-0.921,1.788C17.387,14.262,17,16.086,17,18.001
		c0,0.617,0.131,1.817,0.131,1.817S16.396,20,16,20c-0.303,0-0.595-0.04-0.878-0.104c-0.033-0.008-0.038-0.008,0,0
		C15.049,19.273,15,18.644,15,18.001c0-2.118,0.421-4.134,1.168-5.983c0.268-0.662,0.577-1.299,0.927-1.913
		c1.899-3.337,4.963-5.915,8.64-7.198c0.72-0.252,1.458-0.461,2.221-0.607C28.941,2.108,29.958,2.001,31,2.001z M42.965,17.309
		L31.692,6.036C37.765,6.383,42.617,11.235,42.965,17.309z M20,16c0,0.991-0.371,1.885-0.971,2.579
		C19.021,18.387,19,18.197,19,18.001c0-1.301,0.213-2.55,0.596-3.724C19.848,14.801,20,15.381,20,16z M13,18
		c0,0.211,0.022,0.418,0.031,0.627C12.402,17.924,12,17.018,12,16c0-1.397,0.72-2.625,1.806-3.34C13.282,14.348,13,16.141,13,18z
		 M61.414,41.414l-20.001,20C41.036,61.792,40.534,62,40,62s-1.036-0.208-1.414-0.586l-36-36C2.214,25.041,2,24.525,2,24V4
		c0-1.104,0.897-2,2-2h18.778c-3.446,1.775-6.235,4.627-7.94,8.115C12.081,10.656,10,13.084,10,16c0,3.313,2.687,6,6,6s6-2.687,6-6
		c0-1.488-0.545-2.848-1.443-3.896c1.748-3.088,4.822-5.316,8.451-5.924l32.406,32.406C61.792,38.964,62,39.466,62,40
		S61.792,41.036,61.414,41.414z"></path>
	<path fill="#231F20" d="M50.122,37.88c-1.17-1.17-3.073-1.171-4.243-0.001l-7.984,7.984c-1.169,1.169-1.212,3.116-0.042,4.286
		c1.168,1.17,3.108,1.134,4.278-0.036l7.992-7.99h-0.002C51.291,40.953,51.291,39.049,50.122,37.88z M48.707,40.709l-7.96,7.96
		c-0.391,0.391-1.092,0.457-1.48,0.066c-0.391-0.391-0.34-1.074,0.051-1.465l7.976-7.976c0.391-0.391,1.023-0.391,1.414,0
		C49.098,39.684,49.098,40.318,48.707,40.709z"></path>
	<path fill="#231F20" d="M42.122,34.124c1.17-1.17,1.17-3.074,0.001-4.243c-1.17-1.17-3.073-1.171-4.243-0.001l-7.984,7.984
		c-1.169,1.169-1.212,3.116-0.042,4.286c1.168,1.17,3.108,1.134,4.278-0.036l7.992-7.99H42.122z M40.708,32.71l-7.96,7.96
		c-0.391,0.391-1.092,0.457-1.48,0.066c-0.391-0.391-0.34-1.074,0.051-1.465l7.976-7.976c0.391-0.391,1.023-0.391,1.414,0
		C41.099,31.685,41.099,32.319,40.708,32.71z"></path>
	<path fill="#231F20" d="M34.118,26.12c1.17-1.17,1.17-3.074,0.001-4.243c-1.17-1.17-3.073-1.171-4.243-0.001l-7.984,7.984
		c-1.169,1.169-1.212,3.116-0.042,4.286c1.168,1.17,3.108,1.134,4.278-0.036l7.992-7.99H34.118z M32.704,24.706l-7.96,7.96
		c-0.391,0.391-1.092,0.457-1.48,0.066c-0.391-0.391-0.34-1.074,0.051-1.465l7.976-7.976c0.391-0.391,1.023-0.391,1.414,0
		C33.095,23.681,33.095,24.315,32.704,24.706z"></path>
</g>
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

                    @if(currentUser()->hasRole('ადმინისტრატორი'))
                        <a href="javascript:void(0)"
                           class="btn btn-outline-info mb-2 show-quantity-attempts"
                           data-id="{{ $orderDetail->id }}"
                           data-title="{{ $product->title }}"
                           title="ლოგების ნახვა"
                           style="font-size: 11px; margin-left: 5px;">

                            <i class="fa fa-eye"></i>
                        </a>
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
                       <svg width="12px" height="12px" viewBox="0 0 32 32" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:sketch="http://www.bohemiancoding.com/sketch/ns" fill="#000000">

<g id="SVGRepo_bgCarrier" stroke-width="0"></g>

<g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>

<g id="SVGRepo_iconCarrier"> <title>save-floppy</title> <desc>Created with Sketch Beta.</desc> <defs> </defs> <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" sketch:type="MSPage"> <g id="Icon-Set" sketch:type="MSLayerGroup" transform="translate(-152.000000, -515.000000)" fill="#ffffff"> <path d="M171,525 C171.552,525 172,524.553 172,524 L172,520 C172,519.447 171.552,519 171,519 C170.448,519 170,519.447 170,520 L170,524 C170,524.553 170.448,525 171,525 L171,525 Z M182,543 C182,544.104 181.104,545 180,545 L156,545 C154.896,545 154,544.104 154,543 L154,519 C154,517.896 154.896,517 156,517 L158,517 L158,527 C158,528.104 158.896,529 160,529 L176,529 C177.104,529 178,528.104 178,527 L178,517 L180,517 C181.104,517 182,517.896 182,519 L182,543 L182,543 Z M160,517 L176,517 L176,526 C176,526.553 175.552,527 175,527 L161,527 C160.448,527 160,526.553 160,526 L160,517 L160,517 Z M180,515 L156,515 C153.791,515 152,516.791 152,519 L152,543 C152,545.209 153.791,547 156,547 L180,547 C182.209,547 184,545.209 184,543 L184,519 C184,516.791 182.209,515 180,515 L180,515 Z" id="save-floppy" sketch:type="MSShapeGroup"> </path> </g> </g> </g>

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

                @php
                    $attemptCount = \App\Models\OrderDetailUserAttempt::where('order_detail_id', $orderDetail->id)

                        ->whereColumn('entered_quantity', '!=', 'expected_quantity')
                        ->count();
                @endphp

                <button
                        type="button"
                        class="btn-report-discrepancy mt-2"
                        data-detail-id="{{ $orderDetail->id }}"
                        data-product-name="{{ $product->title }}"
                        data-product-image="{{ $product->get_image }}"
                        data-expected-qty="{{ $orderDetail->quantity }}"
                        style="{{ $type == 1 && $attemptCount >= 3 ? '' : 'display:none;' }}"
                >
                    <span class="report-icon">⚠</span>
                    უზუსტობის დაფიქსირება
                </button>

                <div
                        class="modal fade"
                        id="discrepancyModal"
                        tabindex="-1"
                        aria-labelledby="discrepancyModalLabel"
                        aria-hidden="true"
                >
                    <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
                        <div class="modal-content discrepancy-modal-content">

                            <div class="modal-header">
                                <h5 class="modal-title" id="discrepancyModalLabel">
                                    უზუსტობის დაფიქსირება
                                </h5>

                                <button
                                        type="button"
                                        class="btn-close"
                                        data-bs-dismiss="modal"
                                        aria-label="Close"
                                ></button>
                            </div>

                            <form id="discrepancyForm" enctype="multipart/form-data">
                                @csrf

                                <div class="modal-body">

                                    <input
                                            type="hidden"
                                            id="discrepancyDetailId"
                                            name="order_detail_id"
                                    >

                                    <div class="discrepancy-product">
                                        <img
                                                id="discrepancyProductImage"
                                                src=""
                                                alt="პროდუქტი"
                                        >

                                        <div>
                                            <div
                                                    id="discrepancyProductName"
                                                    class="fw-semibold"
                                            ></div>

                                            <small class="text-muted">
                                                შეკვეთილი რაოდენობა:
                                                <strong id="discrepancyExpectedQty"></strong>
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
                                                    id="discrepancyMinus"
                                            >−</button>

                                            <input
                                                    type="number"
                                                    id="discrepancyActualQty"
                                                    name="actual_quantity"
                                                    value="0"
                                                    min="0"
                                                    required
                                            >

                                            <button
                                                    type="button"
                                                    id="discrepancyPlus"
                                            >+</button>
                                        </div>
                                    </div>

                                    <div class="mb-3">
                                        <label class="form-label fw-semibold">
                                            ფოტოების ატვირთვა
                                            <span class="text-danger">*</span>
                                        </label>

                                        <input
                                                type="file"
                                                id="discrepancyPhotos"
                                                name="photos[]"
                                                accept="image/jpeg,image/png,image/webp"
                                                multiple
                                                class="form-control"
                                                required
                                        >

                                        <small class="text-muted">
                                            მაქსიმუმ 5 ფოტო, თითოეული 5 MB-მდე.
                                        </small>

                                        <div
                                                id="discrepancyPhotoPreview"
                                                class="discrepancy-photos-preview"
                                        ></div>
                                    </div>

                                    <div class="mb-3">
                                        <label class="form-label fw-semibold">
                                            კომენტარი (არასავალდებულო)
                                        </label>

                                        <textarea
                                                name="comment"
                                                id="discrepancyComment"
                                                class="form-control"
                                                rows="3"
                                                maxlength="2000"
                                                placeholder="დაწერეთ კომენტარი..."
                                        ></textarea>
                                    </div>

                                    <div class="alert alert-primary small">
                                        ატვირთეთ ფოტოები, სადაც მკაფიოდ ჩანს
                                        პროდუქცია და დაფიქსირებული უზუსტობა.
                                    </div>

                                </div>

                                <div class="modal-footer">
                                    <button
                                            type="submit"
                                            id="submitDiscrepancy"
                                            class="btn btn-discrepancy-submit w-100"
                                    >
                        <span class="submit-label">
                            ➤ საკითხის გაგზავნა
                        </span>

                                        <span
                                                class="spinner-border spinner-border-sm d-none"
                                                id="discrepancySpinner"
                                        ></span>
                                    </button>
                                </div>

                            </form>
                        </div>
                    </div>
                </div>
            <script>
                $(function () {
                    const modalElement = document.getElementById('discrepancyModal');
                    const discrepancyModal = bootstrap.Modal.getOrCreateInstance(modalElement);

                    // უზუსტობის ღილაკზე დაჭერა
                    $(document).on('click', '.btn-report-discrepancy', function () {
                        const button = $(this);

                        const detailId = button.attr('data-detail-id');
                        const productName = button.attr('data-product-name');
                        const productImage = button.attr('data-product-image');
                        const expectedQty = button.attr('data-expected-qty');

                        const qtyRow = button.closest('.product-qty-section');
                        const actualQty = qtyRow.find('.new-qty').val();

                        $('#discrepancyForm')[0].reset();
                        $('#discrepancyPhotoPreview').empty();

                        $('#discrepancyDetailId').val(detailId);
                        $('#discrepancyProductName').text(productName);
                        $('#discrepancyProductImage').attr('src', productImage);
                        $('#discrepancyExpectedQty').text(expectedQty);
                        $('#discrepancyActualQty').val(actualQty || 0);

                        discrepancyModal.show();
                    });

                    // რაოდენობის შემცირება
                    $(document)
                        .off('click.discrepancyQty', '#discrepancyMinus')
                        .on('click.discrepancyQty', '#discrepancyMinus', function (e) {
                            e.preventDefault();

                            const input = $('#discrepancyActualQty');
                            const value = parseInt(input.val(), 10) || 0;

                            input.val(Math.max(0, value - 1));
                        });

                    // რაოდენობის გაზრდა
                    $(document)
                        .off('click.discrepancyQty', '#discrepancyPlus')
                        .on('click.discrepancyQty', '#discrepancyPlus', function (e) {
                            e.preventDefault();

                            const input = $('#discrepancyActualQty');
                            const value = parseInt(input.val(), 10) || 0;

                            input.val(value + 1);
                        });

                    // ფოტოების Preview
                    $(document)
                        .off('change.discrepancyPhotos', '#discrepancyPhotos')
                        .on('change.discrepancyPhotos', '#discrepancyPhotos', function () {

                            const files = Array.from(this.files);
                            const preview = $('#discrepancyPhotoPreview');

                            preview.empty();

                            if (files.length > 5) {
                                Swal.fire({
                                    icon: 'warning',
                                    title: 'მაქსიმუმ 5 ფოტო',
                                    text: 'აირჩიეთ მაქსიმუმ 5 ფოტო.'
                                });

                                this.value = '';
                                return;
                            }

                            for (const file of files) {

                                if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                                    Swal.fire({
                                        icon: 'warning',
                                        title: 'არასწორი ფორმატი',
                                        text: 'დაშვებულია JPG, PNG და WEBP.'
                                    });

                                    this.value = '';
                                    preview.empty();
                                    return;
                                }

                                if (file.size > 5 * 1024 * 1024) {
                                    Swal.fire({
                                        icon: 'warning',
                                        title: 'ფოტო ძალიან დიდია',
                                        text: 'თითოეული ფოტო უნდა იყოს 5 MB-მდე.'
                                    });

                                    this.value = '';
                                    preview.empty();
                                    return;
                                }

                                const reader = new FileReader();

                                reader.onload = function (e) {
                                    preview.append(
                                        $('<img>', {
                                            src: e.target.result,
                                            alt: 'ფოტო'
                                        })
                                    );
                                };

                                reader.readAsDataURL(file);
                            }
                        });

                    // უზუსტობის გაგზავნა
                    $('#discrepancyForm').on('submit', function (e) {
                        e.preventDefault();

                        const form = this;
                        const formData = new FormData(form);
                        const button = $('#submitDiscrepancy');

                        const photos = $('#discrepancyPhotos')[0].files;

                        if (!photos.length) {
                            Swal.fire({
                                icon: 'warning',
                                text: 'გთხოვთ ატვირთოთ მინიმუმ ერთი ფოტო.'
                            });
                            return;
                        }

                        const quantity = Number($('#discrepancyActualQty').val());

                        if (!Number.isInteger(quantity) || quantity < 0) {
                            Swal.fire({
                                icon: 'warning',
                                text: 'მიუთითეთ სწორი რაოდენობა.'
                            });
                            return;
                        }

                        button.prop('disabled', true);
                        $('#discrepancySpinner').removeClass('d-none');
                        button.find('.submit-label').text('იგზავნება...');

                        $.ajax({
                            url: '{{ route("admin.orders.discrepancies.store") }}',
                            type: 'POST',
                            data: formData,
                            processData: false,
                            contentType: false,

                            success: function (res) {
                                if (res.success) {
                                    discrepancyModal.hide();

                                    Swal.fire({
                                        icon: 'success',
                                        title: 'საკითხი გაგზავნილია!',
                                        text: res.message,
                                        confirmButtonColor: '#ff6200',
                                        confirmButtonText: 'კარგი'
                                    }).then(() => {
                                        location.reload();
                                    });

                                } else {
                                    Swal.fire({
                                        icon: 'warning',
                                        text: res.message || 'შეცდომა'
                                    });
                                }
                            },

                            error: function (xhr) {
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
                                $('#discrepancySpinner').addClass('d-none');
                                button.find('.submit-label').text('➤ საკითხის გაგზავნა');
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

                    .report-icon {
                        font-size: 21px;
                    }

                    .qty-attempt-message {
                        font-size: 12px;
                    }
                </style>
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

                @if($isOffice && (currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('საწყობის თანამშრომელი')))
                    <a class="btn btn-primary edit-order-detail" data-id="{{ $orderDetail->id }}" style="height:35px; margin-right: 8px;">
                        <i class="fa fa-edit"></i> <span style="font-size: 11px;">შეცვლა</span>
                    </a>

                    <a href="javascript:void(0)"
                       class="btn btn-outline-info mb-2 show-quantity-attempts"
                       data-id="{{ $orderDetail->id }}"
                       data-title="{{ $product->title }}"
                       title="ლოგების ნახვა"
                       style="font-size: 11px; margin-left: 5px;">

                        <i class="fa fa-eye"></i>
                    </a>
                @endif
            </div>
        </div>
    @endif
</div>
