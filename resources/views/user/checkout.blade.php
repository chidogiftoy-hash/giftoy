@extends('website.layouts.app')

@section('content')
<style>
/*==================================================
CHECKOUT
==================================================*/

.checkout-page{

padding:20px 0 60px;

}

.checkout-card{

background:#fff;

border-radius:28px;

padding:45px;

box-shadow:0 15px 50px rgba(30,15,60,.07);

border:1px solid #ebe7f2;

}

.checkout-header{

display:flex;

justify-content:space-between;

align-items:center;

padding-bottom:25px;

margin-bottom:25px;

border-bottom:1px solid #ececec;

}

.checkout-logo img{

height:42px;

}

.checkout-user{

display:flex;

align-items:center;

gap:10px;

font-weight:600;

color:#666;

}

.checkout-user i{

width:42px;

height:42px;

display:flex;

align-items:center;

justify-content:center;

border-radius:50%;

background:#f7f4fb;

color:#4a2169;

}

.checkout-breadcrumb{

display:flex;

align-items:center;

gap:12px;

font-size:15px;

margin-bottom:45px;

color:#999;

}

.checkout-breadcrumb strong{

color:#4a2169;

font-weight:700;

}

.checkout-section{

margin-bottom:45px;

}

.section-title{

font-size:28px;

font-weight:700;

color:#31144c;

margin-bottom:8px;

}

.section-subtitle{

font-size:16px;

color:#888;

margin-bottom:30px;

}

.modern-label{

font-weight:700;

font-size:15px;

margin-bottom:8px;

display:block;

color:#666;

}

.modern-input{

height:58px;

border-radius:16px;

border:2px solid #ece8f4;

padding:0 18px;

box-shadow:none!important;

transition:.3s;

}

textarea.modern-input{

height:auto;

padding:18px;

}

.modern-input:focus{

border-color:#4a2169;

}

.modern-check{

margin-top:15px;

}

.modern-check label{

margin-left:8px;

}

/*==================================================
SHIPPING
==================================================*/

.shipping-switch{

display:grid;

grid-template-columns:repeat(2,1fr);

gap:20px;

}

.shipping-option input{

display:none;

}

.shipping-card{

display:flex;

align-items:center;

gap:18px;

padding:25px;

border:2px solid #ece8f4;

border-radius:20px;

cursor:pointer;

transition:.35s;

}

.shipping-card i{

font-size:30px;

color:#4a2169;

}

.shipping-card strong{

display:block;

font-size:18px;

}

.shipping-card small{

color:#777;

}

.shipping-option input:checked+.shipping-card{

border-color:#4a2169;

background:#faf8fd;

box-shadow:0 8px 25px rgba(74,33,105,.08);

}
/*==================================================
PAYMENT
==================================================*/

.payment-card{

display:block;

cursor:pointer;

margin-bottom:15px;

}

.payment-card input{

display:none;

}

.payment-box{

display:flex;

justify-content:space-between;

align-items:center;

padding:24px;

border:2px solid #ece8f4;

border-radius:18px;

transition:.35s;

}

.payment-left{

display:flex;

align-items:center;

gap:18px;

}

.payment-radio{

width:22px;

height:22px;

border-radius:50%;

border:2px solid #bbb;

}

.payment-card input:checked+.payment-box{

border-color:#4a2169;

background:#faf8fd;

}

.payment-card input:checked+.payment-box .payment-radio{

background:#4a2169;

border-color:#4a2169;

}

.payment-icons{

display:flex;

gap:10px;

}

.payment-icons img{

height:28px;

}

.checkout-buttons{

display:flex;

justify-content:space-between;

align-items:center;

margin-top:50px;

}

.btn-checkout{

height:58px;

padding:0 35px;

background:#4a2169;

color:#fff;

border:none;

border-radius:18px;

font-weight:700;

font-size:18px;

}

.btn-checkout:hover{

background:#32144c;

color:#fff;

}
/*==================================================
SUMMARY
==================================================*/

.checkout-summary{

position:sticky;

top:30px;

background:#fff;

border-radius:28px;

padding:35px;

border:1px solid #ece8f4;

box-shadow:0 15px 45px rgba(30,15,60,.07);

}

.summary-header{

display:flex;

justify-content:space-between;

align-items:center;

margin-bottom:30px;

}

.summary-header h3{

font-size:28px;

font-weight:700;

margin:0;

}

.summary-header span{

font-size:14px;

color:#999;

}

.summary-header a{

font-size:14px;

}

.summary-product{

display:flex;

align-items:center;

margin-bottom:22px;

}

.product-image{

position:relative;

width:72px;

height:72px;

margin-right:18px;

}

.product-image img{

width:100%;

height:100%;

border-radius:14px;

object-fit:cover;

}

.qty{

position:absolute;

right:-8px;

top:-8px;

width:24px;

height:24px;

border-radius:50%;

background:#4a2169;

color:#fff;

font-size:12px;

display:flex;

align-items:center;

justify-content:center;

}

.product-content{

flex:1;

}

.product-content h5{

font-size:15px;

margin-bottom:5px;

font-weight:700;

}

.product-content small{

color:#888;

}

.product-price{

text-align:right;

font-weight:700;

}

.product-price del{

display:block;

font-size:13px;

color:#999;

}

.summary-totals{

margin-top:30px;

padding-top:25px;

border-top:1px solid #ececec;

}

.summary-totals>div{

display:flex;

justify-content:space-between;

margin-bottom:16px;

}

.summary-final{

padding-top:20px;

margin-top:20px;

border-top:1px solid #ececec;

font-size:24px;

font-weight:700;

}

.summary-footer{

margin-top:30px;

font-size:14px;

color:#777;

}

.coupon-success{

margin-top:25px;

padding:18px;

background:#eefaf2;

border-radius:16px;

display:flex;

justify-content:space-between;

align-items:center;

color:#1d8f47;

}
@media(max-width:991px){

.checkout-card{

padding:25px;

}

.checkout-summary{

margin-top:30px;

position:relative;

top:0;

}

.shipping-switch{

grid-template-columns:1fr;

}

.checkout-buttons{

flex-direction:column;

gap:15px;

}

.btn-checkout,

.checkout-buttons .btn{

width:100%;

}

.summary-header{

flex-direction:column;

align-items:flex-start;

gap:10px;

}

}
.active-card{
    border-color:#4a2169 !important;
    background:#faf8fd;
    box-shadow:0 12px 30px rgba(74,33,105,.10);
}

.payment-active{
    border-color:#4a2169 !important;
    background:#faf8fd;
    box-shadow:0 12px 30px rgba(74,33,105,.10);
}

.shipping-card,
.payment-box{
    transition:all .3s ease;
}

.shipping-card:hover,
.payment-box:hover{
    transform:translateY(-2px);
    box-shadow:0 15px 35px rgba(0,0,0,.08);
}
.top-bar, .info-bar, .main-header, .aq-newsletter, .aq-footer {
    display: none;
}
/* PAGE BACKGROUND */
.checkout-page{
    position: relative;
    min-height: 100vh;
    overflow: hidden;
}

/* LEFT SIDE */
.checkout-page::before{
    content:"";
    position:fixed;
    left:0;
    top:0;
    width:58%;
    height:100%;
    background:#ffffff;
    z-index:-2;
}

/* RIGHT SIDE */
.checkout-page::after{
    content:"";
    position:fixed;
    right:0;
    top:0;
    width:42%;
    height:100%;
    background:#f5f2f8;
    border-left:1px solid #e8e3ee;
    z-index:-2;
}

/* REMOVE WHITE CARD */
.checkout-card{
    background:transparent;
    box-shadow:none;
    border:none;
    padding:45px 35px;
}

/* RIGHT SUMMARY */
.checkout-summary{
    background:transparent;
    border:none;
    box-shadow:none;
    border-radius:0;
    padding:45px 20px;
}

/* MOBILE */
@media(max-width:991px){

.checkout-page::before,
.checkout-page::after{
    display:none;
}

.checkout-page{
    background:#fff;
}

.checkout-card{
    padding:25px;
}

.checkout-summary{
    background:#fff;
    border:1px solid #ece8f4;
    border-radius:24px;
    box-shadow:0 15px 40px rgba(0,0,0,.06);
    padding:30px;
}

}

.product-content h5 {
    font-family: 'FiraGO';
}
a {
    color:#E66800
}
.btn-checkout {
    background: linear-gradient(103.79deg, #FF7300 0%, #E66800 100%);

}
.payment-left h5 {
    font-family: 'FiraGO';
}
.payment-icons img {
    height: 52px;
}
</style>
<div class="checkout-page">
    <div class="container">

    
    <div class="row g-5">

        {{-- LEFT SIDE --}}

        <div class="col-lg-7">

            <div class="checkout-card">

                {{-- LOGO --}}

                <div class="checkout-header">

                    <a href="{{ url('/') }}" class="checkout-logo">

                        <img src="{{ asset('assets/images/logo.svg') }}" alt="Logo">

                    </a>

                    <div class="checkout-user">

                        <i class="bi bi-lock"></i>

                        <span>

                            უსაფრთხო გადახდა

                        </span>

                    </div>

                </div>

                {{-- BREADCRUMB --}}

                <div class="checkout-breadcrumb">

                    <span>კალათა</span>

                    <i class="bi bi-chevron-right"></i>

                  

                    <strong>გადახდის გვერდი</strong>

                </div>

                {{-- FORM START --}}

                <form
                    action="{{ route('user.confirm.order') }}"
                    method="POST"
                    id="checkoutForm">

                    @csrf

                    {{-- CONTACT SECTION --}}

                    <div class="checkout-section">

                        <div class="section-title">

                            საკონტაქტო

                        </div>

                        <div class="section-subtitle">

                            შეამოწმეთ ინფორმაცია შეკვეთის დასრულებამდე.

                        </div>

                        <div class="mb-3">

                            <label class="modern-label">

                                ელ. ფოსტა

                            </label>

                            <input
                                class="modern-input form-control"
                                type="email"
                                name="email"
                                value="{{ auth()->user()->email ?? '' }}">

                        </div>

                        <div class="mb-4">

                            <label class="modern-label">

                                მობილური

                            </label>

                            <input
                                class="modern-input form-control"
                                id="phone"
                                type="text"
                                name="mobile"
                                value="{{ auth()->user()->tel ?? '' }}">

                        </div>

                        <div class="form-check modern-check">

                            <input
                                class="form-check-input"
                                checked
                                type="checkbox">

                            <label class="form-check-label">

                                გამოგვიგზავნეთ სიახლეები და ფასდაკლებები ელფოსტაზე

                            </label>

                        </div>

                    </div>


                    {{-- ========================================= --}}
{{-- SHIPPING --}}
{{-- ========================================= --}}

<div class="checkout-section mt-5">

    <div class="section-title">

        მიწოდების მისამართი

    </div>

    <div class="section-subtitle">

        აირჩიეთ მიღების სასურველი მეთოდი.

    </div>

    <div class="shipping-switch">

        <label class="shipping-option">

            <input
                type="radio"
                name="shipping_method"
                class="shipping_method"
                value="courier"
                checked>

            <div class="shipping-card active-card">

                <i class="bi bi-truck"></i>

                <div>

                    <strong>

                        მიწოდება მისამართზე

                    </strong>

                    <small>

                        ჩვენი კურიერი მოგიტანთ სახლში

                    </small>

                </div>

            </div>

        </label>

        <label class="shipping-option">

            <input
                type="radio"
                name="shipping_method"
                class="shipping_method"
                value="from_office">

            <div class="shipping-card">

                <i class="bi bi-shop"></i>

                <div>

                    <strong>

                        ფილიალიდან გატანა

                    </strong>

                    <small>

                        მიიღეთ სასურველ ფილიალში

                    </small>

                </div>

            </div>

        </label>

    </div>



    {{-- COURIER --}}

    <div class="courier_information mt-4">

        <div class="row g-3">

            <div class="col-md-12">

                <label class="modern-label">

                    ქალაქი

                </label>

                <select
                    name="city"
                    id="city_id"
                    class="modern-input form-select" required>

                    <option value="">

                        აირჩიეთ ქალაქი

                    </option>

                    @foreach($cities as $city)

                    <option
                        value="{{ $city->id }}"
                        @selected($city->id==currentUser()->city_id)>

                        {{ $city->city_ka }}

                    </option>

                    @endforeach

                </select>

            </div>

{{---
            <div class="col-md-6">

<label class="modern-label">

სახელი

</label>

<input
    class="modern-input form-control"
    name="name"
    value="{{auth()->user()->name?? old('firstname')}}">

</div>





            <div class="col-md-6">

                <label class="modern-label">

                    გვარი

                </label>

                <input
                    class="modern-input form-control"
                    name="surname"
                    value="{{ auth()->user()->surname ?? '' }}">

            </div>
---}}


            <div class="col-md-12">

                <label class="modern-label">

                    მისამართი

                </label>

                <input
                    class="modern-input form-control"
                    id="courier_address"
                    name="address" required
                    value="{{ currentUser()->address }}">

            </div>

        </div>

    </div>



    {{-- PICKUP --}}

    <div
        class="office_information mt-4"
        style="display:none;">

        <label class="modern-label">

            აირჩიეთ ფილიალი

        </label>

        <select
            class="modern-input form-select"
            id="stock_id"
            name="stock_id">

            <option value="">

                აირჩიეთ ფილიალი

            </option>

            @foreach($stocks as $stock)

            <option value="{{ $stock->id }}">

                {{ $stock->title }}

            </option>

            @endforeach

        </select>

    </div>



    <div class="mt-4">

        <label class="modern-label">

            დამატებითი ინფორმაცია

        </label>

        <textarea
            class="modern-input form-control"
            rows="4"
            name="additional_information"
            placeholder="მაგ: სადარბაზოს კოდი, სართული, ზარი..."></textarea>

    </div>

</div>

{{-- ========================================= --}}
{{-- PAYMENT --}}
{{-- ========================================= --}}

<div class="checkout-section mt-5">

    <div class="section-title">

        გადახდა

    </div>

    <div class="section-subtitle">

    ყველა გადახდა დაცულია 256-bit SSL დაშიფვრით.

    </div>


    {{-- BOG --}}

{{--    <label class="payment-card">--}}

{{--        <input--}}
{{--            type="radio"--}}
{{--            name="card_payment_method"--}}
{{--            value="bog_pay"--}}
{{--            checked>--}}

{{--        <div class="payment-box">--}}

{{--            <div class="payment-left">--}}

{{--                <div class="payment-radio"></div>--}}

{{--                <div>--}}

{{--                    <h5>--}}

{{--                        საქართველოს ბანკი--}}

{{--                    </h5>--}}

{{--                    <span>--}}

{{--                        Visa, Mastercard, American Express--}}

{{--                    </span>--}}

{{--                </div>--}}

{{--            </div>--}}

{{--            <div class="payment-icons">--}}

{{--                <img src="{{ asset('/assets/images/banks/georgian_bank_logo_svg.svg') }}">--}}

{{--             --}}

{{--            </div>--}}

{{--        </div>--}}

{{--    </label>--}}



    {{-- INSTALLMENT --}}

{{--    <label class="payment-card mt-3">--}}

{{--        <input--}}
{{--            type="radio"--}}
{{--            name="card_payment_method"--}}
{{--            value="tbc_pay">--}}

{{--        <div class="payment-box">--}}

{{--            <div class="payment-left">--}}

{{--                <div class="payment-radio"></div>--}}

{{--                <div>--}}

{{--                    <h5>--}}

{{--                        თიბისი ბანკი--}}

{{--                    </h5>--}}

{{--                    <span>--}}

{{--                    Visa, Mastercard--}}

{{--                    </span>--}}

{{--                </div>--}}

{{--            </div>--}}

{{--            <div>--}}

{{--            <svg xmlns="http://www.w3.org/2000/svg" width="36" height="32" viewBox="0 0 36 32" fill="none" class="tbcge" data-inject-url="https://images.eu.ctfassets.net/psnuheg7hu1m/2naQr5wRk6zwV8nxO2EgFf/debc16ae60c6dd82b8d83b74863a80dc/tbcge-logo.svg" loading="lazy" decoding="async">--}}
{{--<path fill-rule="evenodd" clip-rule="evenodd" d="M15.8945 17.7202C16.038 19.2318 16.1139 20.0171 14.8893 21.3092C12.5472 23.5071 9.95366 25.4204 7.16301 27.0092C5.67532 27.8817 4.12248 28.6383 2.51851 29.2724C1.47944 29.6524 0.592931 29.8129 0.162458 29.0529C0.0552523 28.8466 0 28.6179 0 28.3857C0 28.1536 0.0552523 27.9248 0.162458 27.7186C1.30214 24.6364 4.57027 18.894 6.70697 15.1532C6.92633 14.7731 7.14569 14.3762 7.38237 13.9794C10.6587 8.313 14.9824 1.38006 15.8269 0.265422C15.9539 0.104922 16.1815 -0.0808334 16.3844 0.0374026C16.4116 0.0570915 16.4355 0.0798728 16.4569 0.105231C16.4883 0.142856 16.513 0.186048 16.5295 0.232951C16.5567 0.3115 16.5592 0.396543 16.5361 0.476536L16.4924 0.651364L16.4602 0.78898C15.0501 6.51431 15.2018 12.13 15.8525 17.7202H15.8945ZM20.6907 19.4852C19.3144 18.8603 18.5969 18.531 18.0898 16.8252C17.355 13.6983 16.9946 10.495 17.0177 7.28289C17.0086 6.30907 17.0424 5.33576 17.1191 4.36575C17.1777 3.61871 17.2626 2.87362 17.3723 2.13174C17.5752 1.0339 17.8704 0.18945 18.7487 0.18945C18.9804 0.201511 19.2055 0.269236 19.4051 0.386854C19.6055 0.504471 19.7737 0.668476 19.8974 0.865055C21.9995 3.39842 25.3435 9.09849 27.4975 12.814L28.1729 13.9794C31.441 19.6542 35.2658 26.8996 35.773 28.1916C35.8488 28.3774 35.8991 28.6729 35.688 28.7911C35.6476 28.8074 35.6047 28.8172 35.5619 28.8205C35.5231 28.8234 35.4843 28.821 35.4464 28.8132C35.401 28.8039 35.3573 28.7871 35.3178 28.7638C35.2864 28.7458 35.2576 28.7238 35.232 28.6983L35.0044 28.4787C30.7821 24.3916 25.8168 21.723 20.6487 19.4852H20.6907ZM16.8627 22.6862L16.7645 22.7533C12.2462 26.1226 7.46731 29.0529 1.80106 30.6995L1.49676 30.784C1.41429 30.803 1.33925 30.8474 1.28317 30.911C1.2271 30.9747 1.19246 31.0543 1.18421 31.1386C1.18421 31.3751 1.46295 31.5018 1.66582 31.5018C3.05042 31.6876 11.2335 32 17.7863 32H19.1371L19.26 31.9994C23.5696 31.9739 30.0869 31.9357 33.2899 31.3836C33.5225 31.3744 33.7493 31.3089 33.9513 31.1927C34.1525 31.0765 34.3232 30.9131 34.4469 30.7164C34.8865 29.9648 34.3034 29.2809 33.459 28.5631C32.9972 28.197 32.5255 27.8433 32.0447 27.5024C31.1186 26.8449 30.1587 26.235 29.1691 25.675C26.4007 24.0523 23.4501 22.7625 20.379 21.8327C18.6934 21.4301 18.0329 21.8832 16.8627 22.6862Z" fill="#00ADEE"></path>--}}
{{--</svg>--}}
{{--            </div>--}}

{{--        </div>--}}

{{--    </label>--}}



    {{-- COD --}}

    <label
        class="payment-card mt-3"
        id="paid_cod">

        <input
            type="radio"
            name="card_payment_method"
            value="paid_cod" checked>

        <div class="payment-box">

            <div class="payment-left">

                <div class="payment-radio"></div>

                <div>

                    <h5>

                        გადახდა კურიერთან

                    </h5>

                    <span>

                        გადაიხადეთ მიღებისას

                    </span>

                </div>

            </div>

            <strong>

                +10 ₾

            </strong>

        </div>

    </label>

    <input
        type="hidden"
        name="payment_method"
        value="2">

</div>



{{-- TERMS --}}

<div class="checkout-section mt-4">

    <div class="form-check modern-check">

        <input
            class="form-check-input"
            required
            type="checkbox">

        <label class="form-check-label">

            ვეთანხმები
            <a href="#">წესებს</a>
            და
            <a href="#">პირობებს</a>

        </label>

    </div>

</div>



{{-- BUTTONS --}}

<div class="checkout-buttons mt-5">

    <button
        type="button"
        class="btn btn-outline-dark previous">

        <i class="bi bi-arrow-left"></i>

        უკან

    </button>

    <button
        type="submit"
        class="btn btn-checkout ">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_20_15351)">
<path d="M12.6667 7.3335H3.33333C2.59695 7.3335 2 7.93045 2 8.66683V13.3335C2 14.0699 2.59695 14.6668 3.33333 14.6668H12.6667C13.403 14.6668 14 14.0699 14 13.3335V8.66683C14 7.93045 13.403 7.3335 12.6667 7.3335Z" stroke="white" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M4.66699 7.3335V4.66683C4.66699 3.78277 5.01818 2.93493 5.6433 2.30981C6.26842 1.68469 7.11627 1.3335 8.00033 1.3335C8.88438 1.3335 9.73223 1.68469 10.3573 2.30981C10.9825 2.93493 11.3337 3.78277 11.3337 4.66683V7.3335" stroke="white" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<defs>
<clipPath id="clip0_20_15351">
<rect width="16" height="16" fill="white"/>
</clipPath>
</defs>
</svg>

        შეკვეთის გაფორმება



    </button>

</div>

</form>

</div>
</div>
{{-- END LEFT --}}

{{-- ========================================= --}}
{{-- ORDER SUMMARY --}}
{{-- ========================================= --}}

<div class="col-lg-5">

<div class="checkout-summary">

<div class="summary-header">

<h3>

თქვენი შეკვეთა

</h3>

<div>

<span>{{ $data->count() }} ნივთი</span>

<a href="{{ route('cart') }}">

რედაქტირება

</a>

</div>

</div>




<div class="summary-products">

@foreach($data as $item)

<div class="summary-product">

    <div class="product-image">

        <img
            src="{{ asset($item->product->get_image) }}"
            alt="{{ $item->product->title }}">

        <span class="qty">
            {{ $item->quantity }}
        </span>

    </div>

    <div class="product-content">

        <h5>
            {{ $item->product->title }}
        </h5>

        <small>
            რაოდენობა: {{ $item->quantity }}
        </small>

    </div>

    <div class="product-price">

        {{ number_format($item->product->sale_price * $item->quantity,2) }} ₾

        @if($item->product->price > $item->product->sale_price)

            <del>
                {{ number_format($item->product->price * $item->quantity,2) }} ₾
            </del>

        @endif

    </div>

</div>

@endforeach

</div>


{{-- COUPON --}}

@if(session()->has('coupon'))

<div class="coupon-success">

<div>

<i class="bi bi-check-lg"></i>

<strong>

{{ session('coupon')['code'] }}

</strong>

გამოყენებულია

</div>

<a href="{{ route('coupon.remove') }}">

×

</a>

</div>

@endif



{{-- TOTALS --}}

<div class="summary-totals">

<div>

<span>

ჯამი

</span>

<strong class="cartTotal">

{{ number_format($totalPrice,2) }} ₾

</strong>

</div>

<div>

<span>

მიწოდება

</span>

<strong id="shippingCharge">

0 ₾

</strong>

</div>

@if(session()->has('coupon'))

<div>

<span>

ფასდაკლება

</span>

<strong class="text-success">

-{{ number_format(session('coupon')['amount'],2) }} ₾

</strong>

</div>

@endif



<div class="summary-final">

<span>

სულ

</span>

<strong id="cartTotal">

{{ number_format($totalPrice,2) }} ₾

</strong>

</div>

</div>



<div class="summary-footer">

გჭირდებათ დახმარება?

<a href="tel:+995706706706">

706 706 706

</a>

·

24/7 მხარდაჭერა

</div>

</div>

</div>
</div>
</div>
</div>
</div>

                    @endsection

@push('js')
    <script>
  // ===========================================
// CHECKOUT
// ===========================================

document.addEventListener("DOMContentLoaded", function () {

const shippingRadios = document.querySelectorAll(".shipping_method");
const courierBox = document.querySelector(".courier_information");
const officeBox = document.querySelector(".office_information");

const paymentRadios = document.querySelectorAll("input[name='card_payment_method']");
const hiddenPayment = document.querySelector("input[name='payment_method']");

const shippingPriceElement = document.getElementById("shippingCharge");
const totalElement = document.getElementById("cartTotal");

const citySelect = document.getElementById("city_id");

let cartSubtotal = parseFloat(
    document.querySelector(".cartTotal")
        .innerText
        .replace("₾", "")
        .replace(",", "")
);

let shippingPrice = 0;
let codFee = 0;

// ==========================================
// SHIPPING TYPE
// ==========================================

function updateShippingView() {

    const value = document.querySelector(".shipping_method:checked").value;

    if (value === "courier") {

        courierBox.style.display = "block";
        officeBox.style.display = "none";

    } else {

        courierBox.style.display = "none";
        officeBox.style.display = "block";

        shippingPrice = 0;

        updateTotal();

    }

}

shippingRadios.forEach(radio => {

    radio.addEventListener("change", updateShippingView);

});

updateShippingView();


// ==========================================
// CITY SHIPPING PRICE
// ==========================================

if (citySelect) {

    citySelect.addEventListener("change", function () {

        const option = this.options[this.selectedIndex];

        /*
         * If your original Blade stores delivery price
         * inside option data-price
         */

        shippingPrice = parseFloat(option.dataset.price || 0);

        updateTotal();

    });

}


// ==========================================
// PAYMENT
// ==========================================

paymentRadios.forEach(function (radio) {

    radio.addEventListener("change", function () {

        switch (this.value) {

            case "bog_pay":

                hiddenPayment.value = 2;
                codFee = 0;

                break;

            case "tbc_pay":

                hiddenPayment.value = 3;
                codFee = 0;

                break;

            case "paid_cod":

                hiddenPayment.value = 1;
                codFee = 10;

                break;

        }

        updateTotal();

    });

});


// ==========================================
// TOTAL
// ==========================================

    function updateTotal() {

        let charge = codFee;

        const selectedPayment = document.querySelector(
            'input[name="card_payment_method"]:checked'
        );

        const selectedShipping = document.querySelector(
            'input[name="shipping_method"]:checked'
        );

        // Charge დაემატოს მხოლოდ თუ:
        // 1. subtotal > 50
        // 2. payment = bog_pay
        // 3. shipping_method = courier
        if (
            cartSubtotal < 50 &&
            selectedPayment &&
            (selectedPayment.value === "bog_pay" || selectedPayment.value === "tbc_pay") &&
            selectedShipping &&
            selectedShipping.value === "courier"
        ) {
            charge = 10;
        }

        const total = cartSubtotal + shippingPrice + charge;

        shippingPriceElement.innerHTML =
            shippingPrice.toFixed(2) + " ₾";

        document.getElementById("shippingCharge").innerHTML =
            charge.toFixed(2) + " ₾";

        totalElement.innerHTML =
            total.toFixed(2) + " ₾";
    }


updateTotal();


// ==========================================
// ACTIVE SHIPPING CARD
// ==========================================

document.querySelectorAll(".shipping-option").forEach(function (item) {

    item.addEventListener("click", function () {

        document.querySelectorAll(".shipping-card")
            .forEach(card => card.classList.remove("active-card"));

        this.querySelector(".shipping-card")
            .classList.add("active-card");

    });

    item.addEventListener("change", function () {

        updateTotal();

    });
});


// ==========================================
// ACTIVE PAYMENT CARD
// ==========================================

document.querySelectorAll(".payment-card").forEach(function (item) {

    item.addEventListener("click", function () {

        document.querySelectorAll(".payment-box")
            .forEach(box => box.classList.remove("payment-active"));

        this.querySelector(".payment-box")
            .classList.add("payment-active");

    });

    item.addEventListener("change", function () {

        updateTotal();

    });

});

});
</script>
@endpush
