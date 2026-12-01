<!DOCTYPE html>
<html lang="ka_GE">

<head>

    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
    <link rel="apple-touch-icon" sizes="180x180" href="{{asset('/assets/favicon/apple-touch-icon.png')}}">
    <link rel="icon" type="image/png" sizes="32x32" href="{{asset('/assets/favicon/favicon-32x32.png')}}">
    <link rel="icon" type="image/png" sizes="16x16" href="{{asset('/assets/favicon/favicon-16x16.png')}}">
    <link rel="manifest" href="{{asset('/assets/favicon/site.webmanifest')}}">
    <meta name="msapplication-TileColor" content="#da532c">
    <meta name="theme-color" content="#ffffff">
   
    <meta name="apple-itunes-app" content="app-id=6738738009, app-argument=https://apps.apple.com/us/app/giftoy/id6738738009">
    <meta name="google-play-app" content="app-id=com.giftoy.app">


    @yield('metatags')

    <link rel="stylesheet" href="{{ asset('assets/css/apps.min.css') }}?2" />

    <style>
   .home_slider_height{height: 435px;}@media only screen and (max-width: 600px) { .home_slider_height{height: 100%;} } a:hover{color:#FF7300;}.inp-buttons,.main-buttom{padding-top:20px;padding-bottom:20px;padding-left:20px}.profile-button,.shortcut-icons{color:#451952!important;box-shadow:0 5px 12px rgb(0 0 0 / 7%)}.shortcut-icons li img,.svg-color-for-sub-menu{filter:invert(16%) sepia(37%) saturate(2145%) hue-rotate(256deg) brightness(83%) contrast(101%)}.buy-together h6,.cat-menu-modal .cat-title{font-size:16px;font-weight:700}.profile-button{background:#fff}.inp-buttons{background-color:#f8f8f8;border:0;margin-bottom:10px}.inp-buttons:focus{background-color:#f8f8f8;opacity:.8}.buy-together{background-color:#f7f7f7;padding:20px 30px 10px;border-radius:8px;margin-top:20px}.buy-together ul,.cat-menu-modal ul{padding-left:0}.buy-together span small{color:#ff7300!important;font-size:13px;font-feature-settings:'case' on}.buy-together ul li{border-bottom:1px solid #e0e0e0!important;padding-bottom:15px;margin-bottom:20px}.stock-branches ul li{padding-bottom:0;margin-bottom:0}.buy-together ul li .ms-3{padding-top:10px;padding-left:10px}.boxes-cart{background-color:#f8f8f8;border-radius:8px;padding:20px}.nav-pills-dark .nav-item .nav-link.active{background-color:#ff7300}.mobile-show{display:none!important}.shortcut-icons{background:#fff;position:fixed;left:0;border-top:2px solid #f3f3f3!important;bottom:-6px;width:100%;z-index:10000;padding:10px 0;margin-bottom:0!important;align-items:center}.shortcut-icons li{text-align:center;flex-grow:1;padding:5px;list-style:none}.shortcut-icons li a{padding:10px;font-size:20px;color:rgba(255,255,255,.9);position:relative}.shortcut-icons li a i{font-size:30px;line-height:1}.shortcut-icons li a .amount{position:absolute;top:0;right:0;display:block;line-height:22px;width:22px;font-size:12px;background:#FF7300;color:#fff;text-align:center;-webkit-border-radius:50%;-moz-border-radius:50%;border-radius:50%;background-color:#FF7300!important}.shortcut-icons li img{height:30px}@media only screen and (max-width:600px){.card-product .btn-action,.mobile-disable{display:none}.mobile-show{display:block!important}.add-to-cart-btn,.width-100-mobile{width:100%}.button-for-menu{position:absolute;right:0;margin-top:-43px;margin-right:20px;background:#fff;color:#451952!important;box-shadow:0 5px 12px rgb(0 0 0 / 7%);padding:10px}.button-for-menu svg{filter:invert(49%) sepia(58%) saturate(3597%) hue-rotate(3deg) brightness(105%) contrast(105%)}.shortcut-icons{display:flex!important}.logo-class{width:30%}}@media only screen and (min-width:1700px){.add-to-cart-btn{width:7vw}}header{position:sticky;position:-webkit-sticky;top:0;z-index:10000;transition:2s}.offcanvas{z-index:100000}.cat-menu-modal .cat-title{color:#f28b00}.cat-menu-modal ul li{list-style:none;padding-bottom:6px;padding-top:6px;border-bottom:var(--fc-border-width) var(--fc-border-style) #dfe2e180!important;margin-bottom:5px}.cat-menu-modal ul li a{color:#484848}.modal {z-index:100000;}

   .shortcut-icons li a .amount {
    background: #f70000!important;
    background-color: #f70000!important;
   }
     #menu {
        overflow: hidden;
        max-height: 385px;
     }

     .see-more {
    padding: 6px 7px;
    text-align: center;
    background-color: #f8f8f8;
    cursor: pointer;
    margin-top: 0px;
    border-radius: 6px;
}

.mb-apps-hide {
    display: none;
}
@media only screen and (max-width: 600px) {
    .mb-apps-hide {
    display: block;
    text-align: right;
}
.mob-number-class {
    float: left;
}
}
.dhmoval { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0, 0, 0, 0.5);    z-index: 10000; }
    .dhmodal-content { background: #fff; padding: 20px; border-radius: 8px; max-width: 400px; margin: 100px auto; text-align: center; }
    .dhclose { cursor: pointer; color: #fff; background: #333; padding: 10px 20px; border: none; border-radius: 8px; }


    @media (max-width: 480px) {
    #giftoy-chat-bubble {
        bottom: 80px!important;
        right: 10px!important;
    }
}


@media (max-width: 480px) {
    #giftoy-attention {
        bottom: 80px!important;
        right: 88px!important;

       
    }
}
     </style>
  <!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-KRW2GTPJ');</script>
<!-- End Google Tag Manager -->

<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-Z4VJDGD4ET"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-Z4VJDGD4ET');
</script>

<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-NMDSY6E7Z2">
</script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-NMDSY6E7Z2');
</script>

<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-KGCKMQZJXB"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-KGCKMQZJXB');
</script>

<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-WRKSCC8M');</script>
<!-- End Google Tag Manager -->
</head>

<body>
<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-KRW2GTPJ"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->

<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-WRKSCC8M"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->

<header>

    <div class="sub_header py-2">
        <div class="container">
            <div class="row">
                <div class="col-md-4 text-center text-md-start">
                <a href="tel:+995706706706" style="color:#fff;" class="mob-number-class">   
                <img class="icons_phone" src="{{ asset('assets/images/svg-icons/phone-icon.svg') }}">+995 706 706 706
                </a> 

                <div class="mb-apps-hide">

          
                <a href="https://apps.apple.com/us/app/giftoy/id6738738009" target="_blank" class="text-reset "><img style="    height: 23px;" src="{{asset('/assets/images/apple.svg')}}"></a>
                    <a href="https://play.google.com/store/apps/details?id=com.giftoy.app&amp;hl=en" target="_blank" class="text-reset "><img style="    height: 23px;" src="{{asset('/assets/images/android.svg')}}"></a>
                    </div>
                </div>
                <div class="col-md-8 text-end d-none d-md-block sub-menus">


             
                    <a href="https://apps.apple.com/us/app/giftoy/id6738738009" target="_blank" class="text-reset"><img style="    height: 20px;" src="{{asset('/assets/images/apple.svg')}}"></a>
                    <a href="https://play.google.com/store/apps/details?id=com.giftoy.app&amp;hl=en" target="_blank" class="text-reset"><img style="    height: 20px;" src="{{asset('/assets/images/android.svg')}}"></a>
                   
                    <a href="{{ route('page',1) }}" class="text-reset">ჩვენ შესახებ</a>
                    <a href="/branches" class="text-reset">ფილიალები</a>
                    <a href="/contact" class="text-reset">კონტაქტი</a>


                </div>


            </div>
        </div>
    </div>
    
    <div class="container">



        <div class="row align-items-center pt-4 pb-4 mt-4 mt-lg-0">


            <div class="col-xl-2 col-md-3 mb-4 mb-md-0  ">
                <a href="{{ route('index') }}"><img src="{{ asset('assets/images/logo.png') }}" class="logo-class" alt="Gift Toy" /></a>


                <!-- change langauge -->
                <div class="btn  text-muted mobile-show" style="position: absolute; right: 0; margin-top: -43px;     margin-right: 185px;">


                    <div class="dropdown selectBox">
                        <a class="dropdown-toggle selectValue text-reset" href="javascript:void(0)" data-bs-toggle="dropdown" aria-expanded="false">
                            <img src="{{ asset('assets/images/svg-icons/language-icon.svg') }}">

                        </a>

                        <ul class="dropdown-menu">
                            <li>
                                <a class="dropdown-item" href="javascript:void(0)">
         <span class="me-2">
            <svg width="16" height="13" viewBox="0 0 16 13" fill="none" xmlns="http://www.w3.org/2000/svg">
               <g clip-path="url(#selectedlang)">
                  <path d="M0 0.5H16V12.5H0V0.5Z" fill="#012169" />
                  <path d="M1.875 0.5L7.975 5.025L14.05 0.5H16V2.05L10 6.525L16 10.975V12.5H14L8 8.025L2.025 12.5H0V11L5.975 6.55L0 2.1V0.5H1.875Z" fill="white" />
                  <path
                      d="M10.6 7.525L16 11.5V12.5L9.225 7.525H10.6ZM6 8.025L6.15 8.9L1.35 12.5H0L6 8.025ZM16 0.5V0.575L9.775 5.275L9.825 4.175L14.75 0.5H16ZM0 0.5L5.975 4.9H4.475L0 1.55V0.5Z"
                      fill="#C8102E" />
                  <path d="M6.025 0.5V12.5H10.025V0.5H6.025ZM0 4.5V8.5H16V4.5H0Z" fill="white" />
                  <path d="M0 5.325V7.725H16V5.325H0ZM6.825 0.5V12.5H9.225V0.5H6.825Z" fill="#C8102E" />
               </g>
               <defs>
                  <clipPath id="selectedlang">
                     <rect width="16" height="12" fill="white" transform="translate(0 0.5)" />
                  </clipPath>
               </defs>
            </svg>
         </span>
                                    EN
                                </a>
                            </li>

                        </ul>
                    </div>
                </div>


                <!-- ... change language -->

                <button
                    class="navbar-toggler collapsed mobile-show button-for-menu"
                    type="button"
                    data-bs-toggle="offcanvas"
                    data-bs-target="#navbar-default"
                    aria-controls="navbar-default"
                    aria-label="Toggle navigation" style="font-weight:bold;">

                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" class="bi bi-text-indent-left text-primary" viewBox="0 0 16 16">
                        <path
                            d="M2 3.5a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5zm.646 2.146a.5.5 0 0 1 .708 0l2 2a.5.5 0 0 1 0 .708l-2 2a.5.5 0 0 1-.708-.708L4.293 8 2.646 6.354a.5.5 0 0 1 0-.708zM7 6.5a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5zm0 3a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5zm-5 3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5z" />
                    </svg>
                კატეგორიები
                </button>

            </div>



            <div class="col-xxl-6 col-xl-5 col-lg-6 col-md-9 mobile-disable" style="text-align: right;">

                <form action="{{ route('products') }}" class="nav-buttons">

                    <div class="input-group">
                       
                        <a href="javascript:0;" data-bs-toggle="modal" data-bs-target="#all_menu" style="  background: #451952; color: #fff; border-radius: 8px!important; padding-right: 20px; margin-right: 20px; padding-left: 20px; padding-top: 8px;"> <img src="{{ asset('assets/images/svg-icons/navigate.svg') }}" style="margin-right: 5px; position: relative; margin-left: 0px; margin-top: -3px;"> 
    <span>
    ნავიგაცია
    </span>
    

</a>
    {{--
                        <select class="form-select" >

                            <option selected>ნავიგაცია</option>
                        

                        </select>
                        --}}
                        
                            
                        
                            <input type="text" style="    padding-left: 60px;" aria-label="Last name" name="title" class="form-control w-45" placeholder="ჩაწერეთ სიტყვა და კოდი" />
                            <img src="{{ asset('assets/images/svg-icons/search-icon.svg') }}" style="    margin-left: 30%;">
                            <button class="input-group-text bg-transparent" type="submit">
                               <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  stroke-width="2"
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                  class="feather feather-search">
                                  <circle cx="11" cy="11" r="8"></circle>
                                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                               </svg>
                            </button>
                       
                    </div>
                </form>

            </div>



            <div class="col-xxl-4 col-xl-5 col-lg-3 d-none d-lg-block home-buttons mobile-disable" style="text-align: right;">

                <div class="float-right">
                    <a href="{{ route('cart') }}" class="btn  text-muted profile-button" style="margin-right: 5px;">
                        <img src="{{ asset('assets/images/svg-icons/cart.svg') }}">
                        კალათა <span id="cart_count">{{ $carts->count() }}</span>
                    </a>
                    {{--- 
                    <button type="button" class="btn  text-muted" data-bs-toggle="offcanvas" data-bs-target="#offcanvasRight" href="#offcanvasExample" role="button" aria-controls="offcanvasRight">
                        <img src="{{ asset('assets/images/svg-icons/cart.svg') }}">
                        კალათა <span id="cart_count">{{ $carts->count() }}</span>
                    </button>
                    ---}}
                    @auth
                        <a href="{{ route('user.dashboard') }}" class="btn  text-muted profile-button" style="margin-right: 0px;">
                            <img src="{{ asset('assets/images/svg-icons/profile.svg') }}">
                             პროფილი {{-- currentUser()->full_name --}}
                        </a>
                        <!-- <a href="{{ route('logout') }}" onclick="event.preventDefault();
                                                     document.getElementById('logout-form').submit();" class="btn  text-muted" style="margin-right: 0px;">
                            <img src="{{ asset('assets/images/svg-icons/profile.svg') }}">
                            გასვლა
                        </a> -->
                        <form id="logout-form" action="{{ route('logout') }}" method="POST" class="d-none">
                            @csrf
                        </form>
                    @else
                        <a href="{{ route('login') }}" class="btn profile-button text-muted" style="margin-right: 0px;">
                            <img src="{{asset('assets/images/svg-icons/profile.svg')}}">
                            პროფილი
                        </a>
                    @endauth

                    <div class="btn  text-muted">


                        <div class="dropdown selectBox">
                            <a class="dropdown-toggle selectValue text-reset" href="javascript:void(0)" data-bs-toggle="dropdown" aria-expanded="false">
                                <img src="{{ asset('assets/images/svg-icons/language-icon.svg') }}">

                            </a>

                            <ul class="dropdown-menu">
                                <li>
                                    <a class="dropdown-item" href="javascript:void(0)">
                                 <span class="me-2">
                                    <svg width="16" height="13" viewBox="0 0 16 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                                       <g clip-path="url(#selectedlang)">
                                          <path d="M0 0.5H16V12.5H0V0.5Z" fill="#012169" />
                                          <path d="M1.875 0.5L7.975 5.025L14.05 0.5H16V2.05L10 6.525L16 10.975V12.5H14L8 8.025L2.025 12.5H0V11L5.975 6.55L0 2.1V0.5H1.875Z" fill="white" />
                                          <path
                                              d="M10.6 7.525L16 11.5V12.5L9.225 7.525H10.6ZM6 8.025L6.15 8.9L1.35 12.5H0L6 8.025ZM16 0.5V0.575L9.775 5.275L9.825 4.175L14.75 0.5H16ZM0 0.5L5.975 4.9H4.475L0 1.55V0.5Z"
                                              fill="#C8102E" />
                                          <path d="M6.025 0.5V12.5H10.025V0.5H6.025ZM0 4.5V8.5H16V4.5H0Z" fill="white" />
                                          <path d="M0 5.325V7.725H16V5.325H0ZM6.825 0.5V12.5H9.225V0.5H6.825Z" fill="#C8102E" />
                                       </g>
                                       <defs>
                                          <clipPath id="selectedlang">
                                             <rect width="16" height="12" fill="white" transform="translate(0 0.5)" />
                                          </clipPath>
                                       </defs>
                                    </svg>
                                 </span>
                                        EN
                                    </a>
                                </li>

                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
 
    </div>
</header>
<!-- mobile button fixed -->

<ul class="shortcut-icons mobile-show">

    <li>
        <a href="{{ route('index') }}" class="dashboard-menu-bar ">
        <img src="/assets/images/icons/home.png">
        </a>
    </li>

    <li>
        <a href="javascript:0;" class="dashboard-menu-bar " data-bs-toggle="modal" data-bs-target="#search_modal">
        <img src="/assets/images/icons/magnifying-glass.png">
        </a>
    </li>

    
{{--- 
    <li>
        <a href="{{ route('favorites') }}" id="wish-button">
            <img src="/assets/images/icons/heart.png">
            <span class="wishlist-count amount" id="count_favorites">{{ $favoritesCount }}</span>
        </a>
    </li>
    ---}}
    <li>
        <a href="{{ route('cart') }}" class="cart-button cart_count">
            <img src="/assets/images/icons/shopping-bag.png">
            <span class="cart-count amount" id="cart_count_mobile">{{ $carts->count() }}</span>
        </a>
        {{--- 
        <a href="{{ route('cart') }}" class="cart-button cart_count" data-bs-toggle="offcanvas" data-bs-target="#offcanvasRight" href="#offcanvasExample">
            <img src="/assets/images/icons/shopping-bag.png">
            <span class="cart-count amount" id="cart_count_mobile">{{ $carts->count() }}</span>
        </a>
        ---}}
    </li>
    <li>

    @auth
    <button class="btn  text-muted d-md-none btn-icon btn-sm ms-3" type="button" data-bs-toggle="offcanvas" data-bs-target="#offcanvasAccount" aria-controls="offcanvasAccount">
    <img src="/assets/images/icons/user.png">
    </button>
@else

        <a href="{{ route('login') }}" class="dashboard-menu-bar">
            <img src="/assets/images/icons/user.png">
        </a>

        @endauth
    </li>
</ul>


<!-- ... mobile button fixed -->


<nav class="navbar navbar-expand-lg navbar-light navbar-default py-0 pb-lg-4 mobile-show" aria-label="Offcanvas navbar large">
    <div class="container">
        <div class="offcanvas offcanvas-start" tabindex="-1" id="navbar-default" aria-labelledby="navbar-defaultLabel">
            <div class="offcanvas-header pb-1">
                <a href="{{ route('index') }}"><img src="{{ asset('assets/images/logo.png') }}" class="logo-class" alt="" /></a>
                <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
            </div>
            <div class="offcanvas-body">
                <div class="d-block d-lg-none mb-4">
                    <form action="{{ route('products') }}">
                        <div class="input-group">
                            <input class="form-control rounded" type="search" name="title" placeholder="შეიყვანეთ საძებო სიტყვა" />
                            <span class="input-group-append">
                                 <button class="btn bg-white border border-start-0 ms-n10 rounded-0 rounded-end" type="button">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        stroke-width="2"
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        class="feather feather-search">
                                       <circle cx="11" cy="11" r="8"></circle>
                                       <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                    </svg>
                                 </button>
                              </span>
                        </div>
                    </form>

                </div>


                <div>
                    <ul class="navbar-nav align-items-center">

               
                        @foreach($categories as $category)
                        <li class="nav-item dropdown w-100 w-lg-auto">
                            <a class="nav-link dropdown-toggle" href="@if(count($category['subCategories']) > 0) # @else {{ route('products',['category_id' => $category->infinati_category_id]) }}  @endif" role="button" @if(count($category['sub_categories']) > 0) data-bs-toggle="dropdown" aria-expanded="false" @endif> {{ $category->title }}</a>
                            <ul class="dropdown-menu">
                            @foreach($category->subCategories as $subCategory)
                                <li><a class="dropdown-item" href="{{ route('products',['category_id' => $subCategory->infinati_category_id]) }}" title="{{ $subCategory->title }}">{{ $subCategory->title }}</a></li>
                            @endforeach
                            </ul>
                        </li>
                        @endforeach
                    </ul>
                </div>
            </div>
        </div>
    </div>
</nav>





<div class="offcanvas offcanvas-end" tabindex="-1" id="offcanvasRight" aria-labelledby="offcanvasRightLabel">
    <div class="offcanvas-header border-bottom">
        <div class="text-start">
            <h5 id="offcanvasRightLabel" class="mb-0 fs-4">კალათა</h5>

        </div>
        <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>
    <div class="offcanvas-body">
        <div>

            <ul class="list-group list-group-flush">
                <div class="cart-products"></div>
            </ul>

            <div class="d-flex justify-content-between mt-4">
              
                <a href="/" class="btn btn-dark" style="opacity: 0;">ყიდვის გაგრძელება</a>
                <a href="{{ route('cart') }}" class="btn btn-primary">გაგრძელება</a>
            </div>
        </div>
    </div>
</div>

@yield('content')


<footer class="footer">
    <div class="container">
        <div class="row g-4 py-4">
            <div class="col-md-3 ">
                <h6 class="mb-4">ნავიგაცია</h6>


                <ul class="nav flex-column">
                    <li class="nav-item mb-2"><a href="{{ route('page',1) }}" class="nav-link">ჩვენ შესახებ</a></li>
                    <li class="nav-item mb-2"><a href="{{ route('page',2) }}" class="nav-link">წესები და პირობები</a></li>
                    <li class="nav-item mb-2"><a href="{{ route('page',3) }}" class="nav-link">კორპორატიული გაყიდვები</a></li>
                    <li class="nav-item mb-2"><a href="{{ route('page',4) }}" class="nav-link">მიწოდების სერვისი</a></li>

                </ul>

            </div>


            <div class="col-md-3 ">
                <h6 class="mb-4">პროფილი</h6>


                <ul class="nav flex-column">
                <li class="nav-item mb-2"><a href="{{ route('page',5) }}" class="nav-link">ნივთის დაბრუნება</a></li>
                    <li class="nav-item mb-2"><a href="{{ route('page',6) }}" class="nav-link">გადახდის მეთოდები</a></li>
                    <li class="nav-item mb-2"><a href="{{ route('page',7) }}" class="nav-link">კონფიდენციალობის პოლიტიკა</a></li>
                    <li class="nav-item mb-2"><a href="{{ route('page',2) }}" class="nav-link">წესები და პირობები</a></li>
                    <li class="nav-item mb-2"><a href="/contact" class="nav-link">კონტაქტი</a></li>
                    

                </ul>

            </div>


            <div class="col-md-3 ">
                <h6 class="mb-4">კონტაქტი</h6>


                <ul class="nav flex-column">
                    <li class="nav-item mb-2"><a href="mailto:info@giftoy.ge" class="nav-link"><img src="{{ asset('assets/images/svg-icons/email.svg') }}"> info@giftoy.ge</a></li>
                    <li class="nav-item mb-2"><a href="tel:+995706706706" class="nav-link"><img src="{{ asset('assets/images/svg-icons/phone.svg') }}">706 706 706</a></li>
                    <li class="nav-item mb-2"><a href="/branches" class="nav-link"><img src="{{ asset('assets/images/svg-icons/location.svg') }}"> ფილიალები</a></li>


                </ul>

            </div>

            <div class="col-md-3 ">
                <h6 class="mb-4">გამოიწერეთ</h6>


                <ul class="nav flex-column">
                    <li class="nav-item mb-2"><a href="https://www.facebook.com/Giftoy.ge"  target="_blank" class="nav-link"><img src="{{ asset('assets/images/svg-icons/facebook-logo.svg') }}"> giftoy</a></li>

                    <li class="nav-item mb-2"><a href="https://www.instagram.com/Gif_toy"  target="_blank" class="nav-link"><img src="{{ asset('assets/images/svg-icons/instagram.svg') }}"> @giftoy</a></li>



                    <li class="nav-item mb-2">
                    
                    <div style="display: flex;">
                    <a href="https://apps.apple.com/us/app/giftoy/id6738738009"  target="_blank" class="nav-link"><img style="    height: 30px;" src="{{ asset('/assets/images/apple.svg') }}"></a>
                    <a href="https://play.google.com/store/apps/details?id=com.giftoy.app&hl=en"  target="_blank" class="nav-link"><img style="    height: 30px;" src="{{ asset('/assets/images/android.svg') }}"></a></li>

                </div>

                </ul>

            </div>

        </div>


    </div>
    <div class="sub-footer">
        <div class="container py-2">
            <div class="row align-items-center">
                <div class="col-md-6">
                     <span class="small ">
                        ©
                        <span id="copyright">

                           <script>
                              document.getElementById("copyright").appendChild(document.createTextNode(new Date().getFullYear()));
                           </script>
                        </span>
                        All rights reserved
                        <a href="/" style="color:#fff;">Giftoy.ge</a>
                     </span>
                </div>

            </div>
        </div>
    </div>
</footer>


<div class="offcanvas offcanvas-start" tabindex="-1" id="offcanvasAccount" aria-labelledby="offcanvasAccountLabel">
        
         <div class="offcanvas-header">
            <h5 class="offcanvas-title" id="offcanvasAccountLabel">პირადი პროფილი</h5>
            <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
         </div>
      
         <div class="offcanvas-body">
           

<ul class="list-group list-group-flush">


                           
<li class="list-group-item py-5 px-0">
   <div class="d-flex justify-content-between">
      <div class="d-flex">
       
         <img src="{{asset('/assets/images/icons/no-photo.png')}}" style="height: 35px; object-fit: contain;" alt="">

         <div class="ms-4">
            <h5 class="mb-0 h6 h6">{{ currentUser()->full_name ?? '' }}</h5>
            <p class="mb-0 small">პრომო კოდი:  <b>{{ currentUser()->promo_code ?? '' }}</b></p>
            {{---- 
            <p class="mb-0 small">ბონუს ქულა:  <b>{{ number_format(currentUser()->bonus_balance,2) }} ₾</b></p>
            ----}}
         </div>
      </div>
      
   </div>
</li>



</ul>



<ul class="nav flex-column nav-pills nav-pills-dark">
@if(!currentUser()->hasRole('მომხმარებელი') && !currentUser()->hasRole('საბითუმო'))
<li class="nav-item">
<a class="nav-link" aria-current="page" href="{{ route('admin.dashboard') }}">
<i class="feather-icon icon-shopping-bag me-2"></i>
სამართავი პანელი
</a>
</li>
@endif



<li class="nav-item">
<a class="nav-link" aria-current="page" href="{{ route('user.dashboard') }}">
<i class="feather-icon icon-shopping-bag me-2"></i>
ჩემი შეკვეთები
</a>
</li>

<li class="nav-item">
<a class="nav-link" href="{{ route('user.invited.users') }}">

<i class="feather-icon icon-credit-card me-2"></i>
მოწვეული მომხმარებლები
</a>
</li>

<li class="nav-item">
<a class="nav-link" href="{{ route('user.profile') }}">
<i class="feather-icon icon-settings me-2"></i>
პარამეტრები
</a>
</li>


<li class="nav-item">
<a class="nav-link" href="{{ route('favorites') }}">
<i class="bi bi-heart me-2"></i>
რჩეულები
</a>
</li>


<li class="nav-item">
<a class="nav-link" href="{{ route('user.transactions') }}">

<i class="feather-icon icon-credit-card me-2"></i>
გადახდები
</a>
</li>

<li class="nav-item">
<a class="nav-link" href="{{ route('user.change.password') }}">
<i class="bi bi-person-gear me-2"></i>


პაროლის შეცვლა
</a>
</li>

<li class="nav-item">
<hr/>
</li>

<li class="nav-item">
<a class="nav-link" style="  background-color:#451952;color:#fff;"
href="{{ route('logout') }}" onclick="event.preventDefault();
                          document.getElementById('logout-form').submit();">
<form id="logout-form" action="{{ route('logout') }}" method="POST"
class="d-none">
@csrf
</form>
<i class="feather-icon icon-log-out me-2"></i>
გამოსვლა
</a>
</li>
</ul>

         </div>
      </div>

<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="{{ asset('assets/libs/bootstrap/dist/js/bootstrap.bundle.min.js') }}"></script>
<script src="{{ asset('assets/libs/simplebar/dist/simplebar.min.js') }}"></script>
<script src="{{ asset('assets/js/theme.min.js') }}"></script>

<script src="{{ asset('assets/js/vendors/jquery.min.js') }}"></script>
<script src="{{ asset('assets/libs/slick-carousel/slick/slick.min.js') }}"></script>
<script src="{{ asset('assets/js/vendors/slick-slider.js') }}"></script>
<script src="{{ asset('assets/libs/tiny-slider/dist/min/tiny-slider.js') }}"></script>
<script src="{{ asset('assets/js/vendors/tns-slider.js') }}"></script>
<script src="{{ asset('assets/js/vendors/zoom.js') }}"></script>

<script src="{{ asset('assets/js/vendors/countdown.js') }}"></script>
<script src="{{ asset('assets/libs/sticky-sidebar/dist/sticky-sidebar.min.js') }}"></script>
<script src="{{ asset('assets/js/vendors/sticky.js') }}"></script>
<script src="{{ asset('assets/js/vendors/modal.js') }}"></script>

@stack('js')

<div class="modal fade" id="all_menu" tabindex="-1" aria-labelledby="all_menuLabel" aria-hidden="true">
         <div class="modal-dialog modal-xl modal-dialog-centered">
            <div class="modal-content p-4">
               <div class="modal-header border-0">
                  <h5 class="modal-title fs-3 fw-bold" id="all_menuLabel">კატეგორიები</h5>

                  <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
               </div>
               <div class="modal-body cat-menu-modal">
                 <div class="row">





                 @foreach($categories as $category)
                 <div class="col-md-3">

                 <div class="cat-title">
                    <a href="{{ route('products',['category_id' => $category->infinati_category_id]) }}">
                 {{ $category->title }}
                    </a>
                </div>
                <ul>
                @foreach($category->subCategories as $subCategory)
                    <li>
                    <a href="{{ route('products',['category_id' => $subCategory->infinati_category_id]) }}" title="{{ $subCategory->title }}">{{ $subCategory->title }}</a>
                    </li>
                    @endforeach
                 
                    </ul>
                 </div>
                 @endforeach

                



                 </div>
               </div>
               
            </div>
         </div>
      </div>



      <div class="modal fade" id="search_modal" tabindex="-1" aria-labelledby="search_modalLabel" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h1 class="modal-title fs-5" id="search_modalLabel">ძიება</h1>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body">
      

      <form action="{{ route('products') }}">
                                <input hidden name="category_id" value="{{ \request()->category_id }}">
                                
                                <div class="my-4">
                                <input type="text" name="title" class="form-control" placeholder="ჩაწერეთ საძიებო სიტყვა">
                                </div>
                                    <div class="my-4">
                                        <input type="search" class="form-control" name="price_min" value="{{ \request()->price_min }}" placeholder="ფასი-დან" />
                                    </div>
                                    <div class="my-4">
                                        <input type="search" class="form-control" name="price_max" value="{{ \request()->price_max }}" placeholder="ფასი-მდე" />
                                    </div>
                                <button class="input-group-text bg-transparent" type="submit" style="width: 100%;">
                                    <svg  style="margin-right:10px;" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-search">
                                        <circle cx="11" cy="11" r="8"></circle>
                                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                    </svg>
                                    ძიება
                                </button>
                            </form>


      </div>
     
    </div>
  </div>
</div>

      




<link rel="stylesheet" href="{{asset('/assets/css/iziToast.min.css')}}">
    <script src="{{asset('/assets/js/iziToast.min.js')}}"></script>

<script>
function notify(status, message) {
            if(typeof message == 'string'){
                iziToast[status]({
                    message: message,
                    position: "topRight"
                });
            }else{

                console.log(message);
                $.each(message, function(i, val) {
                    iziToast[status]({
                        message: val,
                        position: "topRight"
                    });
                });
            }
        }
    (function () {
        getCartData()
        const second = 1000,
            minute = second * 60,
            hour = minute * 60,
            day = hour * 24;

        //I'm adding this section so I don't have to keep updating this pen every year :-)
        //remove this if you don't need it
        let today = new Date(),
            dd = String(today.getDate()).padStart(2, "0"),
            mm = String(today.getMonth() + 1).padStart(2, "0"),
            yyyy = today.getFullYear(),
            nextYear = yyyy + 1,
            dayMonth = "09/30/",
            birthday = dayMonth + yyyy;

        today = mm + "/" + dd + "/" + yyyy;
        if (today > birthday) {
            birthday = dayMonth + nextYear;
        }
        //end

        // const countDown = new Date(birthday).getTime(),
        //     x = setInterval(function() {
        //
        //         const now = new Date().getTime(),
        //             distance = countDown - now;
        //
        //         document.getElementById("days").innerText = Math.floor(distance / (day)),
        //             document.getElementById("hours").innerText = Math.floor((distance % (day)) / (hour)),
        //             document.getElementById("minutes").innerText = Math.floor((distance % (hour)) / (minute)),
        //             document.getElementById("seconds").innerText = Math.floor((distance % (minute)) / second);
        //
        //         //do something later when date is reached
        //         if (distance < 0) {
        //             document.getElementById("headline").innerText = "It's my birthday!";
        //             document.getElementById("countdown").style.display = "none";
        //             document.getElementById("content").style.display = "block";
        //             clearInterval(x);
        //         }
        //         //seconds
        //     }, 0)
    }());

    $(document).on('click', '.remove-cart' ,function (e) {
        var btn = $(this);
        var id  = btn.data('id');

        var parent      = btn.parents('.cart-row');
        var subTotal    = parseFloat($('#cartSubtotal').text());
        var thisPrice   = parseFloat(parent.find('.total_price').text());


        var url = '{{ route('remove.cart.item') }}'+'/'+id;
        $.ajax({
            headers: {"X-CSRF-TOKEN": "{{ csrf_token() }}"},
            url: url,
            method:"POST",
            success: function(response){
                if(response.success) {
                    location.reload()
                }else{
                    notify('error', response.error);
                }
            }
        });
    });


    function getCartData(){
        $.ajax({
            headers: {"X-CSRF-TOKEN": "{{ csrf_token() }}"},
            url: "{{ route('get_cart') }}",
            method: "POST",
            success: function(response){
                $('.cart-products').html(response.html);
            }
        });
    }
</script>

<style>
#map{

  height: 500px;
}

</style>
<link rel='stylesheet' href='https://unpkg.com/leaflet@1.0.3/dist/leaflet.css'>

<link rel='stylesheet' href='https://ppete2.github.io/Leaflet.PolylineMeasure/Leaflet.PolylineMeasure.css'>
<script src='https://unpkg.com/leaflet@1.0.3/dist/leaflet.js'></script>

<script src='https://ppete2.github.io/Leaflet.PolylineMeasure/Leaflet.PolylineMeasure.js'></script>

<script>


var map = L.map('map').setView([41.7020,41.7261], 10);
var OpenStreetMap_Mapnik = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
	maxZoom: 19,
	attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

function addRowTable(code, coords){
  var tr = document.createElement("tr");
  var td = document.createElement("td");
  td.textContent = code;
  tr.appendChild(td);
  tr.onclick = function(){map.flyTo(coords, 17);};
  document.getElementById("t_points").appendChild(tr);
}
var buffers = [];
function addMarker(code,lat,lng){
  var p = L.marker([lat,lng]);
  p.title = code;
  p.alt = code;
  p.bindPopup(code);
  p.addTo(map);
  addRowTable(code, [lat,lng]);
  var c = L.circle([lat,lng], {
    color: 'red',
    fillColor: '#f03',
    fillOpacity: 0.5,
    radius: 0
  }).addTo(map);
  buffers.push(c);
}

$(document).ready(function () {
  // Fetch points from the server
  
  $.ajax({
    headers: {"X-CSRF-TOKEN": "{{ csrf_token() }}"},
    url: "{{ route('ajax.stocks') }}", // Update with your actual API endpoint
    method: 'POST',
    success: function (response) {
      // Assuming the response is an array of points in the same format as your 'points' variable
      var points = response;

      for (var i = 0; i < points.length; i++) {
        addMarker(points[i]['address'], points[i]['latitude'], points[i]['longitude']);
      }
    },
    error: function (xhr, status, error) {
      console.error('Error fetching points:', error);
    }
  });
});

// $(document).ready(function (){
//   var points = [["ბათუმი ჭავჭავაძის #54",41.643609, 41.631883],
//                 ["ბათუმი ტბელ აბუსერიძის #9",41.638698, 41.620504],
//                 ["ბათუმი გოგებაშვილის #32",41.6474223,41.6443912],
//                 ["ბათუმი გორგილაძის #69",41.644420, 41.624406],
//                 ["ბათუმი ლერმონტოვის #107",41.634541, 41.631362], 
//                 ["ჩოხატაური ლომთათიძის N3",42.008835, 42.236047], 
//                 ["ბათუმი აბაშიძის #3",41.635839, 41.613119],  
//                 ["ქობულეთი თავისუფლების #18",41.82043,41.77831],  
//                 ["ოზურგეთი აპლონ წულაძის #3",41.921628, 42.003733],
//                 ["ქუთაისი ჭავჭავაძის გამზირი N67ბ",42.2568169,42.6712713]
//                 ];  
               
//   for (var i=0; i < points.length; i++){
//     addMarker(points[i][0],points[i][1],points[i][2]);
//   }
// });

L.control.scale({maxWidth:240, metric:true, position: 'bottomleft'}).addTo(map);

L.control.polylineMeasure({position:'topleft', imperial:false, clearMeasurementsOnStop: false, showMeasurementsClearControl: true}).addTo(map);


$("#range").change(function(e){
  var radius = parseInt($(this).val())
  buffers.forEach(function(e){
    e.setRadius(radius);
    e.addTo(map);
  });
});


</script>

<script>
    $(document).ready(function() {
        var currentPath = window.location.pathname;
        if(currentPath != '/'){
            $('.nav-link').each(function() {
                var linkPath = $(this).attr('href');
                if (linkPath.includes(currentPath)) {
                    $(this).addClass('active');
                }
            });
        }
    });
</script>


<script>
    document.getElementById("seeMoreBtn").addEventListener("click", function () {
      const menu = document.getElementById("menu");
      const isCollapsed = menu.style.maxHeight === "385px" || !menu.style.maxHeight;

      if (isCollapsed) {
        menu.style.maxHeight = "none"; // Expand the menu
        this.innerText = "დახურვა";
      } else {
        menu.style.maxHeight = "385px"; // Collapse back to default height
        this.innerText = "ყველა კატეგორია";
      }
    });
  </script>

<div id="dailyDhmoval" class="dhmoval">
    <div class="dhmodal-content">
      <p style="font-size: 18px;">გადმოწერეთ ჩვენი მობილური აპლიკაცია</p>
      <div style="display: flex ; align-items: center; justify-content: center; margin-bottom: 15px; margin-top: 30px;">
                    <a href="https://apps.apple.com/us/app/giftoy/id6738738009" target="_blank" class="nav-link"><img style="        height: 40px;" src="{{asset('/assets/images/apple.svg')}}"></a>
                    <a href="https://play.google.com/store/apps/details?id=com.giftoy.app&amp;hl=en" target="_blank" class="nav-link"><img style="        height: 40px;" src="{{asset('/assets/images/android.svg')}}"></a></div>
      <button class="dhclose" onclick="closeDhmoval()">დახურვა</button>
    </div>
  </div>

<script>
    document.addEventListener('DOMContentLoaded', () => {
      const lastVisit = localStorage.getItem('lastDhmovalShow');
      const now = new Date().getTime();
      const oneDay = 24 * 60 * 60 * 1000;

      if (!lastVisit || now - lastVisit > oneDay) {
        document.getElementById('dailyDhmoval').style.display = 'block';
        localStorage.setItem('lastDhmovalShow', now);
      }
    });

    function closeDhmoval() {
      document.getElementById('dailyDhmoval').style.display = 'none';
    }
  </script>

<script>window.GIFTOY_CHAT_API = "https://giftoy-admin.nebulahub.ai";</script>
<script src="https://giftoy-admin.nebulahub.ai/widget.js"></script>

</body>

</html>
