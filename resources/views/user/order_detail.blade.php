@extends('website.layouts.app')
@section('metatags')
<title>შეკვეთის დეტალები</title>
@endsection
@section('content')

<style>
 .gift-open-review i{color:#f89828;margin-top:3px}.gift-open-review:hover{color:#f56b21}.gift-review-dialog{max-width:760px;width:calc(100% - 30px)}.gift-review-modal{position:relative;border:0!important;border-radius:28px;padding:28px 38px 27px;background:#fff;overflow:hidden;box-shadow:0 30px 100px rgba(0,0,0,.25)}.gift-review-close{position:absolute;right:20px;top:18px;z-index:100;width:47px;height:47px;padding:0;border:none;border-radius:50%;background:#f0f1f5;color:#656b7d;font-family:Arial,sans-serif;font-size:37px;font-weight:300;line-height:42px;text-align:center;cursor:pointer;transition:.2s}.gift-review-close:hover{background:#e5e7ed;color:#303542;transform:rotate(5deg)}.gift-review-hero{position:relative;height: 72px;}.gift-review-brand{position:absolute;left:50%;top:3px;transform:translateX(-50%);z-index:5;text-align:center}.gift-review-logo-img{display:block;width:170px;max-height:58px;object-fit:contain;margin:0 auto}.gift-review-tagline{margin-top:1px;color:#72788d;font-size:11px;line-height:1.4;white-space:nowrap}.gift-review-tagline span{color:#ff4b16;font-size:15px;vertical-align:-1px}.gift-review-side-message{position:absolute;left:8px;top:9px;width:145px;z-index:7;transform:rotate(-10deg);color:#171824;font-size:17px;line-height:1.22;font-weight:600;letter-spacing:-.3px}.gift-review-side-message strong{font-size:18px;font-weight:900}.gift-side-heart{position:absolute;right:-2px;top:26px;color:#ff681b;font-size:22px;transform:rotate(10deg)}.gift-orange-line{position:relative;width:110px;height:13px;margin:1px 0 0 9px;border-bottom:5px solid #ffa50e;border-radius:50%;transform:rotate(-4deg)}.gift-review-bear{position:absolute;right:-37px;top:17px;width:190px;height:170px;z-index:12;pointer-events:none}.gift-review-bear img{display:block;width:100%;height:100%;object-fit:contain;object-position:right top}.gift-bear-mark{position:absolute;display:block;width:7px;height:24px;border-radius:20px;background:#ff7417;z-index:-1}.gift-bear-mark.mark-one{left:-4px;top:63px;transform:rotate(-65deg)}.gift-bear-mark.mark-two{left:2px;top:40px;transform:rotate(-35deg)}.gift-bear-mark.mark-three{left:21px;top:26px;transform:rotate(-10deg)}.gift-review-heading{position:relative;z-index:8;max-width:520px;margin:-1px auto 0;color:#121321;text-align:center;font-size:36px;line-height:1.18;font-weight:900;letter-spacing:-.9px}.gift-review-heading span{color:#f24d17}.gift-review-subtitle{position:relative;z-index:7;max-width:565px;margin:13px auto 25px;color:#73798d;text-align:center;font-size:14px;line-height:1.65}.gift-review-subtitle span{color:#ff4b19;font-size:19px}.gift-rating-options{position:relative;z-index:20;display:grid;grid-template-columns:repeat(3,1fr);gap:15px;margin-bottom:26px}.gift-rating-card{position:relative;min-height:165px;margin:0;padding:18px 10px 15px;border:2px solid transparent;border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;transition:transform .2s,border-color .2s,box-shadow .2s}.gift-rating-card input{position:absolute;opacity:0;pointer-events:none}.gift-rating-card:hover{transform:translateY(-3px)}.gift-rating-bad{background:linear-gradient(145deg,#fff3f4,#ffe7e9)}.gift-rating-normal{background:linear-gradient(145deg,#fffaf0,#fff3d9)}.gift-rating-good{background:linear-gradient(145deg,#effff8,#ddfcef)}.gift-rating-card.gift-selected{border-color:#ff741c;transform:translateY(-3px);box-shadow:0 10px 30px rgba(255,112,25,.14)}.gift-emoji{position:relative;width:73px;height:73px;margin-bottom:12px;border-radius:50%;box-shadow:0 9px 20px rgba(0,0,0,.12)}.gift-emoji-bad{background:linear-gradient(145deg,#ff5c66,#ee3448)}.gift-emoji-normal{background:linear-gradient(145deg,#ffd252,#ffb829)}.gift-emoji-good{background:linear-gradient(145deg,#62e9a7,#2dcc7d)}.emoji-eyes{position:absolute;left:19px;top:22px;width:36px;display:flex;justify-content:space-between}.emoji-eyes span{width:7px;height:10px;border-radius:50%;background:#542014}.emoji-happy-eyes{position:absolute;left:17px;top:23px;width:40px;display:flex;justify-content:space-between}.emoji-happy-eyes span{width:13px;height:8px;border-top:4px solid #164f39;border-radius:50% 50% 0 0}.emoji-mouth{position:absolute;left:50%;transform:translateX(-50%)}.emoji-mouth-bad{bottom:17px;width:28px;height:15px;border-top:5px solid #542014;border-radius:50% 50% 0 0}.emoji-mouth-normal{bottom:20px;width:27px;height:4px;border-radius:20px;background:#542014}.emoji-mouth-good{bottom:16px;width:31px;height:18px;border-bottom:5px solid #164f39;border-radius:0 0 50% 50%}.gift-rating-card strong{display:block;color:#151624;font-size:18px;font-weight:900;line-height:1.2}.gift-rating-card small{display:block;margin-top:5px;color:#73798c;font-size:12px;line-height:1.3}.gift-comment-title{display:flex;align-items:center;width:100%;margin-bottom:10px}.gift-comment-symbol{position:relative;width:27px;height:24px;margin-right:10px;border:3px solid #141827;border-radius:50%}.gift-comment-symbol::after{content:"";position:absolute;left:1px;bottom:-6px;width:9px;height:9px;border-left:3px solid #141827;transform:rotate(30deg)}.gift-comment-label{display:flex;align-items:center;gap:5px;flex-wrap:wrap}.gift-comment-label strong{color:#171927;font-size:14px;font-weight:800}.gift-comment-label span{color:#747a8e;font-size:12px}.gift-counter{margin-left:auto;padding-left:10px;color:#646b80;font-size:13px}.gift-comment-box{width:100%;min-height:125px;display:flex;overflow:hidden;margin-bottom:13px;border:1px solid #d8dce6;border-radius:15px;background:#fff;transition:border-color .2s,box-shadow .2s}.gift-comment-box:focus-within{border-color:#ff812f;box-shadow:0 0 0 3px rgba(255,129,47,.08)}.gift-comment-box textarea{flex:1;width:100%;min-height:125px;padding:17px 18px;border:none!important;border-radius:0!important;outline:0!important;background:0 0;resize:none;box-shadow:none!important;color:#444a5d;font-size:14px;line-height:1.55}.gift-comment-box textarea::placeholder{color:#969cad;opacity:1}.gift-photo-upload{width:155px;min-width:155px;height:102px;align-self:center;margin:11px 11px 11px 0;border:1px dashed #adb4c5;border-radius:11px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;transition:.2s}.gift-photo-upload:hover{border-color:#ff7624;background:#fffaf7}.gift-camera-icon{position:relative;width:39px;height:32px;margin-bottom:5px}.camera-body{position:absolute;left:2px;bottom:0;width:35px;height:25px;border-radius:4px;background:#555f7a}.camera-top{position:absolute;left:10px;top:1px;width:14px;height:8px;border-radius:3px 3px 0 0;background:#555f7a}.camera-lens{position:absolute;left:14px;bottom:6px;width:12px;height:12px;border:3px solid #fff;border-radius:50%;z-index:3}.gift-photo-upload strong{color:#555d73;font-size:11px;line-height:1.3}.gift-photo-upload small{margin-top:2px;color:#9298a8;font-size:9px}.gift-photo-preview{position:relative;display:none;width:80px;height:80px;margin-bottom:14px}.gift-photo-preview img{width:100%;height:100%;border-radius:10px;object-fit:cover}.gift-photo-preview button{position:absolute;right:-7px;top:-7px;width:23px;height:23px;padding:0;border:0;border-radius:50%;background:#ff4e32;color:#fff;font-size:17px;line-height:21px}.gift-review-privacy{width:100%;display:flex;align-items:center;gap:13px;padding:13px 15px;margin-bottom:17px;border:1px solid #cce5f5;border-radius:13px;background:linear-gradient(90deg,#eff9ff,#f5fbff)}.gift-lock-icon{width:37px;min-width:37px;text-align:center;font-size:28px}.gift-privacy-text{flex:1}.gift-privacy-text strong{display:block;margin-bottom:3px;color:#455169;font-size:12px;line-height:1.4}.gift-privacy-text strong b{color:#243451;font-weight:900}.gift-privacy-text p{margin:0;color:#717b8e;font-size:10px;line-height:1.45}.gift-secure{display:flex;align-items:center;gap:7px;padding-left:12px}.gift-shield{width:32px;height:37px;display:flex;align-items:center;justify-content:center;background:#23a6a5;color:#fff;font-size:17px;font-weight:700;clip-path:polygon(50% 0,90% 15%,88% 65%,50% 100%,12% 65%,10% 15%)}.gift-secure>div:last-child{display:flex;flex-direction:column}.gift-secure strong{color:#40516b;font-size:12px;line-height:1}.gift-secure small{margin-top:3px;color:#6f788c;font-size:8px}.gift-review-submit{position:relative;width:100%;height:58px;display:flex;align-items:center;justify-content:center;gap:16px;border-radius:50px;text-decoration:none!important;overflow:hidden;background:linear-gradient(90deg,#ffb51b 0,#ff8a17 25%,#ff641a 57%,#ff3122 100%);box-shadow:0 12px 28px rgba(255,87,25,.25);transition:transform .2s,box-shadow .2s}.gift-review-submit:hover{transform:translateY(-2px);box-shadow:0 16px 34px rgba(255,87,25,.32)}.gift-submit-text{color:#fff;font-size:18px;font-weight:800}.gift-submit-arrow{color:#fff;font-family:Arial,sans-serif;font-size:33px;font-weight:300;line-height:1}.gift-review-footer{width:100%;display:flex;align-items:center;gap:15px;margin-top:20px}.gift-footer-line{flex:1;height:1px;background:#dfe2e9}.gift-footer-heart{color:#ff3d36;font-size:23px;line-height:1}.gift-review-thanks{margin:6px 0 0;text-align:center;color:#697084;font-size:11px;line-height:1.5}.gift-review-thanks span{color:#ff3e35;font-size:17px;margin-left:3px}@media (max-width:767px){.gift-review-dialog{width:calc(100% - 18px);margin:9px auto}.gift-review-modal{padding:21px 15px 20px;border-radius:21px}.gift-review-close{right:10px;top:10px;width:37px;height:37px;font-size:28px;line-height:34px}.gift-review-hero{height:100px;margin-bottom:0}.gift-review-brand{top:1px}.gift-review-logo-img{width:120px;max-height:45px}.gift-review-tagline{font-size:7px}.gift-counter,.gift-review-tagline span{font-size:10px}.gift-review-side-message{left:1px;top:8px;width:88px;font-size:10px;line-height:1.25}.gift-comment-label strong,.gift-review-side-message strong{font-size:11px}.gift-side-heart{right:-2px;top:18px;font-size:13px}.gift-orange-line{width:68px;height:8px;margin-left:4px;border-bottom-width:3px}.gift-review-bear{right:-31px;top:20px;width:117px;height:112px}.gift-bear-mark{width:4px;height:15px}.gift-bear-mark.mark-one{left:3px;top:43px}.gift-bear-mark.mark-two{left:8px;top:28px}.gift-bear-mark.mark-three{left:19px;top:19px}.gift-review-heading{max-width:300px;font-size:25px;line-height:1.17;letter-spacing:-.5px}.gift-review-subtitle{max-width:310px;margin:10px auto 18px;padding:0 10px;font-size:11px;line-height:1.5}.gift-rating-options{gap:7px;margin-bottom:21px}.gift-rating-card{min-height:125px;padding:12px 3px;border-radius:14px}.gift-emoji{width:53px;height:53px;margin-bottom:9px}.emoji-eyes{left:14px;top:16px;width:26px}.emoji-eyes span{width:5px;height:7px}.emoji-happy-eyes{left:12px;top:16px;width:29px}.emoji-happy-eyes span{width:10px;height:6px;border-top-width:3px}.emoji-mouth-bad{bottom:12px;width:21px;height:11px;border-top-width:4px}.emoji-mouth-normal{bottom:15px;width:20px;height:3px}.emoji-mouth-good{bottom:11px;width:23px;height:14px;border-bottom-width:4px}.gift-rating-card strong{font-size:13px}.gift-rating-card small{font-size:9px;text-align:center}.gift-comment-symbol{width:22px;min-width:22px;height:20px;margin-right:7px;border-width:2px}.gift-comment-label span,.gift-privacy-text strong,.gift-review-thanks{font-size:9px}.gift-comment-box{min-height:145px;flex-direction:column}.gift-comment-box textarea{min-height:80px;padding:13px 14px;font-size:12px}.gift-photo-upload{width:auto;min-width:0;height:65px;margin:0 10px 10px;flex-direction:row;gap:7px}.gift-camera-icon{transform:scale(.75);margin:0 -3px 0 0}.gift-review-privacy{gap:8px;padding:10px 11px}.gift-lock-icon{width:27px;min-width:27px;font-size:21px}.gift-privacy-text p{font-size:8px}.gift-secure{display:none}.gift-review-submit{height:52px;gap:10px}.gift-submit-text{font-size:15px}.gift-submit-arrow{font-size:27px}.gift-review-footer{margin-top:17px;gap:10px}.gift-footer-heart{font-size:19px}}@media (max-width:390px){.gift-review-side-message{transform:rotate(-8deg) scale(.9);transform-origin:left top}.gift-review-bear{width:105px;right:-30px}.gift-review-logo-img{width:105px}.gift-review-heading{font-size:23px}.gift-rating-card strong{font-size:12px}.gift-rating-card small{font-size:8px}}
</style>
 <section class="aq-category-hero">

<div class="container">

    <nav class="aq-breadcrumb">

        <a href="/">მთავარი</a>

        <span>/</span>

        <a href="#">ჩემი ანგარიში</a>

        <span>/</span>

        <strong>შეკვეთის დეტალები</strong>

     

    </nav>


    <h1 class="aq-category-title">

    შეკვეთის დეტალები

</h1>

   

</div>

</section>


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

<div class="order-wrapper">

    {{-- HEADER --}}
    <div class="order-header">

        <div class="d-flex flex-wrap justify-content-between align-items-center">

            <div>

                <span class="order-label">
                    შეკვეთა
                </span>

                <h2 class="order-number">
                    #{{ $order->order_number }}
                </h2>

                <div class="mt-2">
                    {!! $order->order_status !!}
                </div>

            </div>

            <div>

                <a href="{{ route('user.orders.invoice',$order->id) }}"
                   target="_blank"
                   class="btn btn-dark btn-download">

                    <i class="bi bi-download me-2"></i>

                    ინვოისის გადმოწერა

                </a>

            </div>

        </div>

    </div>


    @if($order->order_type == 1)

    @php
        $shipping_address=json_decode($order->shipping_address);
    @endphp

    @endif


    {{-- INFO CARDS --}}

    <div class="row g-4 mt-1">

        @if($order->order_type == 1)

        <div class="col-lg-4">

            <div class="info-card">

                <div class="info-icon">

                    <i class="bi bi-person-circle"></i>

                </div>

                <h5>მყიდველის ინფორმაცია</h5>

                <ul>

                    <li>
                        <strong>სახელი</strong>

                        <span>
                            {{$shipping_address->firstname}}
                            {{$shipping_address->lastname}}
                        </span>
                    </li>

                    <li>

                        <strong>ელ.ფოსტა</strong>

                        <span>—</span>

                    </li>

                    <li>

                        <strong>ტელეფონი</strong>

                        <span>—</span>

                    </li>

                </ul>

            </div>

        </div>



        <div class="col-lg-4">

            <div class="info-card">

                <div class="info-icon">

                    <i class="bi bi-geo-alt"></i>

                </div>

                <h5>მიწოდების ინფორმაცია</h5>

                <ul>

                    <li>

                        <strong>მისამართი</strong>

                        <span>{{$shipping_address->address}}</span>

                    </li>

                    <li>

                        <strong>ქალაქი</strong>

                        <span>

{{ \App\Models\City::findOrFail($shipping_address->city)->city_ka }}

                        </span>

                    </li>

                    <li>

                        <strong>ტიპი</strong>

                        <span>

{{ $order->formatted_order_type }}

                        </span>

                    </li>

                </ul>

            </div>

        </div>

        @endif



        <div class="col-lg-4">

            <div class="info-card">

                <div class="info-icon">

                    <i class="bi bi-receipt"></i>

                </div>

                <h5>შეკვეთის ინფორმაცია</h5>

                <ul>

                    <li>

                        <strong>ID</strong>

                        <span>

{{ $order->order_number }}

                        </span>

                    </li>

                    <li>

                        <strong>თარიღი</strong>

                        <span>

{{ $order->formatted_order_date }}

                        </span>

                    </li>

                    <li>

                        <strong>ჯამი</strong>

                        <span>

{{ number_format($order->order_details->sum('total_price') + $order->shipping_charge,2) }} ₾

                        </span>

                    </li>

                    @if($order->tracking_code && $order->order_type==1)

                    <li>

                        <strong>Tracking</strong>

                        <span>

{{ $order->tracking_code }}

                        </span>

                    </li>

                    @endif

                </ul>

            </div>

        </div>

    </div>



    @if($order->tracking_code && $order->order_type==1)

    <div class="tracking-box mt-4">

        <div>

            <strong>გზავნილის ნომერი:</strong>

            {{ $order->tracking_code }}

        </div>

        <a class="delivery_detail"
           data-id="{{ $order->tracking_code }}">

            ამანათის სტატუსი

        </a>

    </div>

    @endif


    {{-- PRODUCTS --}}

<div class="products-card mt-5">

    <div class="products-header">

        <h4>

            <i class="bi bi-bag-check me-2"></i>

            შეკვეთილი პროდუქტები

        </h4>

    </div>

    <div class="table-responsive">

        <table class="table order-table align-middle mb-0">

            <thead>

            <tr>

                <th>პროდუქტი</th>

                <th class="text-center">ფასი</th>

                <th class="text-center">რაოდენობა</th>

                <th class="text-end">ჯამი</th>

            </tr>

            </thead>

            <tbody>

            @foreach($order->order_details as $detail)

            <tr>

                <td>

                    <div class="product-info">

                        @if($detail->product->img)

                            <img
                                src="{{ $detail->product->get_image }}"
                                class="product-thumb"
                                alt="">

                        @endif

                        <div>

                            <a href="{{ route('product.detail',['id'=>$detail->product->id,'slug'=>$detail->product->slug]) }}">

                                {{ $detail->product->title }}

                            </a>
                            <p style="    text-align: left;">
                                
                            {{-- =========================================================
     REVIEW LINK
========================================================= --}}

<a href="javascript:void(0)"
   data-bs-toggle="modal"
   data-bs-target="#giftReviewModal"
   class="gift-open-review">

    <i class="sr-star ci-star-filled active"></i>

    შეფასების დამატება
</a>


{{-- =========================================================
     REVIEW MODAL
========================================================= --}}

<div class="modal fade"
     id="giftReviewModal"
     tabindex="-1"
     aria-labelledby="giftReviewModalLabel"
     aria-hidden="true">

    <div class="modal-dialog modal-dialog-centered gift-review-dialog">

        <div class="modal-content gift-review-modal">

            {{-- CLOSE --}}
            <button type="button"
                    class="gift-review-close"
                    data-bs-dismiss="modal"
                    aria-label="Close">
                ×
            </button>


            {{-- =================================================
                 TOP HERO
            ================================================== --}}
            <div class="gift-review-hero">

                {{-- LEFT TEXT --}}
                <div class="gift-review-side-message">

                    <div>
                        თქვენი აზრი<br>
                        ჩვენთვის<br>
                        <strong>მნიშვნელოვანია!</strong>
                    </div>

                    <span class="gift-side-heart">♥</span>

                    <div class="gift-orange-line"></div>

                </div>


                {{-- CENTER LOGO --}}
                <div class="gift-review-brand">

                    <img
                        src="{{ asset('/assets/images/logo.svg') }}"
                        alt="Giftoy"
                        class="gift-review-logo-img">

                    <div class="gift-review-tagline">
                        სათამაშო ბავშვების საქართველოსთვის
                        <span>♥</span>
                    </div>

                </div>


                {{-- RIGHT BEAR --}}
                <div class="gift-review-bear">

                    <!-- <span class="gift-bear-mark mark-one"></span>
                    <span class="gift-bear-mark mark-two"></span>
                    <span class="gift-bear-mark mark-three"></span> -->

                    <img
                        src="{{ asset('/assets/images/bear.webp') }}"
                        alt="Giftoy Bear">

                </div>

            </div>


            {{-- =================================================
                 TITLE
            ================================================== --}}

            <div class="gift-review-heading">

                როგორ შეაფასებთ<br>

                ჩვენს <span>მომსახურებას?</span>

            </div>


            <div class="gift-review-subtitle">

                თქვენი შეფასებით გვეხმარებით, რომ უფრო მეტად
                გავაუმჯობესოთ ჩვენი მომსახურება!

                <span>♥</span>

            </div>


            {{-- =================================================
                 RATING CARDS
            ================================================== --}}

            <div class="gift-rating-options">


                {{-- BAD --}}
                <label class="gift-rating-card gift-rating-bad">

                    <input
                        type="radio"
                        name="gift_rating"
                        value="1">

                    <div class="gift-emoji gift-emoji-bad">

                        <div class="emoji-eyes">
                            <span></span>
                            <span></span>
                        </div>

                        <div class="emoji-mouth emoji-mouth-bad"></div>

                    </div>

                    <strong>ცუდი</strong>

                    <small>
                        არ მაწყობს
                    </small>

                </label>


                {{-- NORMAL --}}
                <label class="gift-rating-card gift-rating-normal">

                    <input
                        type="radio"
                        name="gift_rating"
                        value="3">

                    <div class="gift-emoji gift-emoji-normal">

                        <div class="emoji-eyes">
                            <span></span>
                            <span></span>
                        </div>

                        <div class="emoji-mouth emoji-mouth-normal"></div>

                    </div>

                    <strong>საშუალო</strong>

                    <small>
                        იყო ნორმალური
                    </small>

                </label>


                {{-- GOOD --}}
                <label class="gift-rating-card gift-rating-good">

                    <input
                        type="radio"
                        name="gift_rating"
                        value="5">

                    <div class="gift-emoji gift-emoji-good">

                        <div class="emoji-happy-eyes">
                            <span></span>
                            <span></span>
                        </div>

                        <div class="emoji-mouth emoji-mouth-good"></div>

                    </div>

                    <strong>სასიამოვნო</strong>

                    <small>
                        ძალიან მომეწონა
                    </small>

                </label>

            </div>


            {{-- =================================================
                 COMMENT TITLE
            ================================================== --}}

            <div class="gift-comment-title">

                <div class="gift-comment-symbol">
                    <span></span>
                </div>

                <div class="gift-comment-label">

                    <strong>
                        გსურთ, კომენტარის დატოვება
                    </strong>

                    <span>
                        (სურვილისამებრ)
                    </span>

                </div>


                <div class="gift-counter">

                    <span id="giftReviewCount">0</span>/300

                </div>

            </div>


            {{-- =================================================
                 COMMENT BOX
            ================================================== --}}

            <div class="gift-comment-box">

                <textarea
                    id="giftReviewText"
                    maxlength="300"
                    placeholder="დაგვიტოვეთ თქვენი შთაბეჭდილება..."></textarea>


                {{-- PHOTO --}}
                <label class="gift-photo-upload">

                    <input
                        type="file"
                        id="giftReviewPhoto"
                        accept="image/*"
                        hidden>

                    <div class="gift-camera-icon">

                        <span class="camera-body"></span>
                        <span class="camera-lens"></span>
                        <span class="camera-top"></span>

                    </div>

                    <strong>
                        ფოტოს დამატება
                    </strong>

                    <small>
                        (სურვილისამებრ)
                    </small>

                </label>

            </div>


            {{-- IMAGE PREVIEW --}}
            <div id="giftPhotoPreview"
                 class="gift-photo-preview">

                <img id="giftPreviewImage"
                     src=""
                     alt="Preview">

                <button type="button"
                        id="giftRemovePhoto">
                    ×
                </button>

            </div>


            {{-- =================================================
                 PRIVACY
            ================================================== --}}

            <div class="gift-review-privacy">

                <div class="gift-lock-icon">
                    🔒
                </div>


                <div class="gift-privacy-text">

                    <strong>
                        თქვენი შეფასება არის
                        <b>კონფიდენციალური</b>
                    </strong>

                    <p>
                        ინფორმაცია გამოიყენება მხოლოდ მომსახურების
                        ხარისხის გასაუმჯობესებლად.
                    </p>

                </div>


                <div class="gift-secure">

                    <div class="gift-shield">
                        ✓
                    </div>

                    <div>
                        <strong>100%</strong>
                        <small>
                            კონფიდენციალურობა
                        </small>
                    </div>

                </div>

            </div>


            {{-- =================================================
                 SUBMIT
            ================================================== --}}

            <a
                href="{{ route('product.detail', [
                    'id'   => $detail->product->id,
                    'slug' => $detail->product->slug
                ]) }}?order_id={{ $order->id }}#reviews"

                id="giftReviewSubmit"
                class="gift-review-submit">

                <span class="gift-submit-text">
                    შეფასების გაგრძელება
                </span>

                <span class="gift-submit-arrow">
                    →
                </span>

            </a>


            {{-- =================================================
                 FOOTER
            ================================================== --}}

            <div class="gift-review-footer">

                <span class="gift-footer-line"></span>

                <span class="gift-footer-heart">
                    ♥
                </span>

                <span class="gift-footer-line"></span>

            </div>


            <p class="gift-review-thanks">

                მადლობა, რომ ჩვენთან ერთად ქმნით უკეთეს გამოცდილებას!

                <span>♥</span>

            </p>

        </div>

    </div>

</div>




          
                        
                        </p>
                        </div>

                    </div>

                </td>

                <td class="text-center">

                    {{ number_format($detail->base_price,2) }} ₾

                </td>

                <td class="text-center">

                    <span class="qty-badge">

                        {{ $detail->quantity }}

                    </span>

                </td>

                <td class="text-end fw-bold">

                    {{ number_format($detail->total_price,2) }} ₾

                </td>

            </tr>

            @endforeach

            </tbody>

        </table>

    </div>

</div>



{{-- TOTALS --}}

<div class="row mt-4">

    <div class="col-lg-5 ms-auto">

        <div class="summary-card">

            <h5>

                შეკვეთის შეჯამება

            </h5>

            <div class="summary-row">

                <span>პროდუქტების თანხა</span>

                <strong>

{{ number_format($order->order_details->sum('total_price'),2) }} ₾

                </strong>

            </div>

            @if($order->shipping_charge)

            <div class="summary-row">

                <span>მიწოდება</span>

                <strong>

{{ number_format($order->shipping_charge,2) }} ₾

                </strong>

            </div>

            @endif

            <div class="summary-total">

                <span>სულ</span>

                <strong>

{{ number_format($order->order_details->sum('total_price') + $order->shipping_charge,2) }} ₾

                </strong>

            </div>

        </div>

    </div>

</div>



{{-- PAYMENT --}}

<div class="payment-card mt-4">

    <div class="payment-icon">

        <i class="bi bi-credit-card"></i>

    </div>

    <div>

        <h5>

            გადახდის მეთოდი

        </h5>

        <p>

            @if($order->payment_method == 1)

                ადგილზე გადახდა

            @elseif($order->card_payment_method == 'paid_cod')

                კურიერთან გადახდა

            @else

                ონლაინ გადახდა

            @endif

        </p>

    </div>

</div>

</div>

</div>

                </div>
            </div>
            </div>
        </section>
    </main>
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
<script>
$(document.body).on('click', '.delivery_detail', function () {
    var tracking = $(this).data('id');
    $('#modal_form_detail').modal('show'); // show bootstrap modal when complete loaded
    $(".htmlDisplay").html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');
    $("#ModalTaskLabel").html('');
    $('#SaveProfile').hide();
    $.ajax({
        url: "{{ route('user.orders.delivery.detail') }}",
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
</script>



<script>

document.addEventListener('DOMContentLoaded', function () {


    /* =====================================================
       CHARACTER COUNTER
    ===================================================== */

    const textarea =
        document.getElementById('giftReviewText');

    const counter =
        document.getElementById('giftReviewCount');


    if (textarea && counter) {

        textarea.addEventListener('input', function () {

            counter.textContent =
                this.value.length;

        });

    }



    /* =====================================================
       RATING SELECT
    ===================================================== */

    const ratingCards =
        document.querySelectorAll('.gift-rating-card');


    ratingCards.forEach(function(card) {

        card.addEventListener('click', function() {

            ratingCards.forEach(function(item) {

                item.classList.remove(
                    'gift-selected'
                );

            });


            this.classList.add(
                'gift-selected'
            );


            const radio =
                this.querySelector(
                    'input[type="radio"]'
                );


            if (radio) {

                radio.checked = true;

            }

        });

    });



    /* =====================================================
       PHOTO PREVIEW
    ===================================================== */

    const photoInput =
        document.getElementById(
            'giftReviewPhoto'
        );

    const previewBox =
        document.getElementById(
            'giftPhotoPreview'
        );

    const previewImage =
        document.getElementById(
            'giftPreviewImage'
        );

    const removePhoto =
        document.getElementById(
            'giftRemovePhoto'
        );


    if (
        photoInput &&
        previewBox &&
        previewImage
    ) {

        photoInput.addEventListener(
            'change',
            function(event) {

                const file =
                    event.target.files[0];


                if (!file) {

                    return;

                }


                if (
                    !file.type.startsWith(
                        'image/'
                    )
                ) {

                    return;

                }


                const reader =
                    new FileReader();


                reader.onload =
                    function(e) {

                        previewImage.src =
                            e.target.result;

                        previewBox.style.display =
                            'block';

                    };


                reader.readAsDataURL(file);

            }
        );

    }



    /* =====================================================
       REMOVE PHOTO
    ===================================================== */

    if (
        removePhoto &&
        photoInput &&
        previewBox &&
        previewImage
    ) {

        removePhoto.addEventListener(
            'click',
            function() {

                photoInput.value = '';

                previewImage.src = '';

                previewBox.style.display =
                    'none';

            }
        );

    }

});

</script>              
@endpush