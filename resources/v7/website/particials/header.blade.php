
<style>
.aq-mega-content,.aq-mega-panel{padding-bottom:30px}.aq-mega-menu{overflow:hidden}.aq-mega-content,.aq-mega-sidebar{max-height:calc(100dvh - 170px);overflow-y:auto!important;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-gutter:stable}.aq-mega-menu .row,.aq-mega-menu [class*=col-]{min-height:0}.aq-mega-panel{overflow:visible!important}.aq-mega-content::-webkit-scrollbar,.aq-mega-sidebar::-webkit-scrollbar{width:6px}.aq-mega-content::-webkit-scrollbar-track,.aq-mega-sidebar::-webkit-scrollbar-track{background:0 0}.aq-mega-content::-webkit-scrollbar-thumb,.aq-mega-sidebar::-webkit-scrollbar-thumb{background:#d8d1db;border-radius:50px}.aq-mega-content::-webkit-scrollbar-thumb:hover,.aq-mega-sidebar::-webkit-scrollbar-thumb:hover{background:#451952}
</style>
{{-- 2026-12-15: V7.1 ზედა ზოლი. ძველი ფუნქციების ღილაკები (კალათა, ძიება, ანგარიში, მენიუ) იგივე id-ებით რჩება. --}}
<div class="main-header v7-header" id="siteHeader">
  <div class="v7-header-in">
    <button id="aqMegaOpen" type="button" hidden aria-hidden="true" tabindex="-1"></button>{{-- ძველი კატეგორიების მენიუს ღილაკი: v7.js აჭერს --}}
    <a href="{{ route('index') }}" class="v7-logo" aria-label="გიფთოი — მთავარი"><img src="{{asset('/assets/images/logo.svg')}}" width="143" height="38" alt="გიფთოი"></a>
    <div class="v7-search">
      <button type="button" class="catalog-launch-wide" data-open-catalog aria-haspopup="dialog" aria-controls="catalogDialog">
        <i class="bi bi-search" aria-hidden="true"></i> მოძებნე ნივთი, კატეგორია ან კოდი
      </button>
      <a href="{{ route('search.image.page') }}" class="v7-cam" aria-label="ფოტოთი ძიება"><i class="bi bi-camera"></i></a>
    </div>
    <div class="v7-actions">
      <button type="button" class="catalog-launch-small icon-btn v7-ib v7-only-m" data-open-catalog aria-label="ძიება" aria-haspopup="dialog" aria-controls="catalogDialog"><i class="bi bi-search"></i></button>
      <a href="{{ route('search.image.page') }}" class="icon-btn v7-ib v7-only-m" aria-label="ფოტოთი ძიება"><i class="bi bi-camera"></i></a>
      @auth
      <a href="{{ route('user.dashboard') }}" class="v7-link v7-only-d" id="accountBtn"><i class="bi bi-person"></i> შეკვეთები</a>
      @else
      <a href="{{ route('login') }}" class="v7-link v7-only-d"><i class="bi bi-person"></i> შესვლა</a>
      @endauth
      <a href="{{ route('favorites') }}" class="icon-btn v7-ib" aria-label="რჩეულები"><i class="bi bi-heart"></i></a>
      <a href="javascript:0;" class="icon-btn v7-cart" id="gtOpenCart" aria-label="კალათა">
        <i class="bi bi-bag"></i><span class="v7-only-d">კალათა</span>
        <span class="cart-count" id="cart_count">{{ $carts->count() }}</span>
      </a>
      <button class="menu-toggle-icon menu-tootgle-icon v7-ib" type="button" data-bs-toggle="offcanvas" data-bs-target="#mobileMenu" aria-label="მენიუ"><i class="bi bi-list"></i></button>
    </div>
  </div>


    <div class="aq-mega-menu">

<div class="container-fluid p-0">

    <div class="row g-0">

        <div class="col-xl-3">

            <div class="aq-mega-sidebar">

                <div class="aq-mega-close">
                    <i class="bi bi-x-lg"></i>
                    კატეგორიები
                </div>

                @foreach($categories as $category)

                    @php
                        // მხოლოდ ისეთი subcategory-ები,
                        // რომლებსაც პროდუქტები აქვთ
                        $activeSubCategories = $category->subCategories->filter(function ($subCategory) {
                            return $subCategory->products->count() > 0;
                        });

                        // თვითონ category-ს აქვს პროდუქტები?
                        $hasProducts = $category->products->count() > 0;

                        // აქვს აქტიური subcategory?
                        $hasSubCategories = $activeSubCategories->count() > 0;
                    @endphp


                    {{-- საერთოდ ცარიელი category არ გამოჩნდეს --}}
                    @if($hasSubCategories || $hasProducts)

                        @if($hasSubCategories)

                            {{-- აქვს SubCategory → Mega Menu --}}
                            <div class="aq-mega-category {{ $loop->first ? 'active' : '' }}"
                                 data-target="category-{{ $category->id }}">

                                {{ $category->title }}

                                <i class="bi bi-chevron-right"></i>

                            </div>

                        @else

                            {{-- მხოლოდ პროდუქტები აქვს → პირდაპირ category-ზე --}}
                            <a href="{{ route('products', [
                                'category_id' => $category->infinati_category_id
                            ]) }}"
                               class="aq-mega-category" style="text-decoration: none;color: #000;">

                                {{ $category->title }}

                            </a>

                        @endif

                    @endif

                @endforeach

            </div>

        </div>


        <div class="col-xl-9">

            <div class="aq-mega-content">

                @foreach($categories as $category)

                    @php
                        $activeSubCategories = $category->subCategories->filter(function ($subCategory) {
                            return $subCategory->products->count() > 0;
                        });

                        $hasProducts = $category->products->count() > 0;
                        $hasSubCategories = $activeSubCategories->count() > 0;
                    @endphp


                    @if($hasSubCategories)

                        <div class="aq-mega-panel"
                             id="category-{{ $category->id }}">

                            <a href="{{ route('products', [
                                'category_id' => $category->infinati_category_id
                            ]) }}"><h2>
                                {{ $category->title }}
                            </h2></a>

                            <div class="row">

                                @php
                                    $columns = $activeSubCategories->chunk(
                                        max(1, ceil($activeSubCategories->count() / 3))
                                    );
                                @endphp


                                @foreach($columns as $column)

                                    <div class="col-lg-4">

                                        @foreach($column as $subCategory)

                                            <a href="{{ route('products', [
                                                'category_id' => $subCategory->infinati_category_id
                                            ]) }}">

                                                {{ $subCategory->title }}

                                            </a>

                                        @endforeach

                                    </div>

                                @endforeach


                                {{-- Category-ს თვითონ აქვს პროდუქტები --}}
                                @if($hasProducts)

                                    <div class="col-lg-4">

                                        <a href="{{ route('products', [
                                            'category_id' => $category->infinati_category_id
                                        ]) }}">

                                            იხილეთ ყველა პროდუქცია

                                        </a>

                                    </div>

                                @endif

                            </div>

                        </div>

                    @endif

                @endforeach

            </div>

        </div>

    </div>

</div>

</div>

  </div>


<div class="aq-mega-overlay"></div>

<div class="gt-cart-overlay"></div>


<div class="gt-cart-drawer">


    <div class="gt-cart-header">

        <div class="gt-cart-title">
            კალათა
            <span class="gt-cart-badge cart-count1">{{ $carts->count() }}</span>
        </div>

        <button class="gt-cart-close">
            <i class="bi bi-x-lg"></i>
        </button>

    </div>


    <div class="gt-cart-progress d-flex justify-content-between align-items-center dsp-free-courier d-none">

        <div class="gt-cart-progress-icon">
        <svg width="20" height="20" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_20_13154)">
<path d="M9.3335 1.75H0.583496V9.33333H9.3335V1.75Z" stroke="#7DFF9F" stroke-width="1.28333" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M9.3335 4.6665H11.6668L13.4168 6.4165V9.33317H9.3335V4.6665Z" stroke="#7DFF9F" stroke-width="1.28333" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M3.20833 12.2502C4.01375 12.2502 4.66667 11.5972 4.66667 10.7918C4.66667 9.98641 4.01375 9.3335 3.20833 9.3335C2.40292 9.3335 1.75 9.98641 1.75 10.7918C1.75 11.5972 2.40292 12.2502 3.20833 12.2502Z" stroke="#7DFF9F" stroke-width="1.28333" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M10.7918 12.2502C11.5972 12.2502 12.2502 11.5972 12.2502 10.7918C12.2502 9.98641 11.5972 9.3335 10.7918 9.3335C9.98641 9.3335 9.3335 9.98641 9.3335 10.7918C9.3335 11.5972 9.98641 12.2502 10.7918 12.2502Z" stroke="#7DFF9F" stroke-width="1.28333" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<defs>
<clipPath id="clip0_20_13154">
<rect width="14" height="14" fill="white"/>
</clipPath>
</defs>
</svg>

        </div>

        <div class="gt-cart-progress-text">
            უფასო მიწოდება გააქტიურებულია ✓
        </div>



    </div>




    <div class="gt-cart-body">






    <div class="cart-products"></div>








    </div>






    <!-- Footer -->

    <div class="gt-cart-footer">

    {{--
        <div class="gt-coupon">

            <input
                type="text"
                placeholder="შეიყვანე პრომო კოდი...">

            <button>
                გააქტიურება
            </button>

        </div>
        --}}
        <div class="gt-summary">

            <div>

                <span>ქვე-ჯამი</span>

                <strong class="total_cart_price">0 ₾</strong>

            </div>

            <div>

                <span>ფასდაკლება</span>

                <strong class="text-success discounted_price">
                    0 ₾
                </strong>

            </div>

            <div class="gt-total">

                <span>სულ</span>

                <strong class="total_cart_price">
                    0 ₾
                </strong>

            </div>

        </div>

        <button class="gt-checkout" onclick="document.location='{{ route('cart') }}'">

            შეკვეთის გაფორმება

            <i class="bi bi-arrow-right"></i>

        </button>

    </div>

</div>

{{-- 2026-12-15: V7.1 მთავარი მენიუ (ტელეფონზე და კომპიუტერზე ☰-ით) --}}
<div class="offcanvas offcanvas-end v7-menu" tabindex="-1" id="mobileMenu" aria-label="მენიუ">
  <div class="offcanvas-header">
    <a href="{{ route('index') }}"><img src="{{asset('/assets/images/logo.svg')}}" width="120" height="32" alt="გიფთოი"></a>
    <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="დახურვა"></button>
  </div>
  <div class="offcanvas-body">
    @auth
    <a href="{{ route('user.dashboard') }}" class="v7-menu-card"><i class="bi bi-upc-scan"></i><span>ჩემი ბარათი</span><i class="bi bi-chevron-right"></i></a>
    @else
    <a href="{{ route('login') }}" class="v7-menu-card"><i class="bi bi-person"></i><span>შესვლა ან რეგისტრაცია</span><i class="bi bi-chevron-right"></i></a>
    @endauth
    <div class="v7-menu-grid">
      <a href="#" data-v7-cats><i class="bi bi-grid"></i>კატეგორიები</a>
      <a href="/products?hot_offer=1"><i class="bi bi-percent"></i>ფასდაკლებები</a>
      <a href="/products"><i class="bi bi-box-seam"></i>ყველა ნივთი</a>
      <a href="{{ route('search.image.page') }}"><i class="bi bi-camera"></i>ფოტოთი ძიება</a>
      <a href="{{ route('favorites') }}"><i class="bi bi-heart"></i>რჩეულები</a>
      @auth
      <a href="{{ route('user.dashboard') }}"><i class="bi bi-receipt"></i>ჩემი შეკვეთები</a>
      <a href="{{ route('user.invited.users') }}"><i class="bi bi-person-plus"></i>მოიწვიე მეგობარი</a>
      @endauth
      <a href="/branches"><i class="bi bi-geo-alt"></i>ფილიალები</a>
      <a href="/contact"><i class="bi bi-question-circle"></i>დახმარება</a>
      <a href="/blog"><i class="bi bi-newspaper"></i>სიახლეები</a>
    </div>
    <div class="v7-menu-sec">მაღაზიის ინფორმაცია</div>
    <a class="v7-menu-row" href="{{ route('page',1) }}">ჩვენ შესახებ</a>
    <a class="v7-menu-row" href="/page/4">მიწოდება და გატანა</a>
    <a class="v7-menu-row" href="/page/5">ნივთის დაბრუნება</a>
    <a class="v7-menu-row" href="/page/6">გადახდის მეთოდები</a>
    <a class="v7-menu-row" href="/page/3">კორპორატიული გაყიდვები</a>
    <div class="v7-menu-apps">
      <a href="https://apps.apple.com/us/app/giftoy/id6738738009" target="_blank" rel="noopener"><i class="bi bi-apple"></i> App Store</a>
      <a href="https://play.google.com/store/apps/details?id=com.giftoy.app" target="_blank" rel="noopener"><i class="bi bi-google-play"></i> Google Play</a>
    </div>
  </div>
</div>


<nav class="mobile-bottom-nav d-lg-none">

    <a href="/" class="nav-item">
        <i class="bi bi-house"></i>
        <span>მთავარი</span>
    </a>

    <a href="#" class="nav-item" id="mobileCategoriesBtn">

<i class="bi bi-grid"></i>

<span>კატეგორია</span>

</a>

    <a href="/products?hot_offer=1" class="nav-item center active">

        <div class="center-circle">
        <svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">

<g id="SVGRepo_bgCarrier" stroke-width="0"/>

<g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"/>

<g id="SVGRepo_iconCarrier"> <path d="M8 8H8.01M11.5858 4.58579L19.5858 12.5858C20.3668 13.3668 20.3668 14.6332 19.5858 15.4142L15.4142 19.5858C14.6332 20.3668 13.3668 20.3668 12.5858 19.5858L4.58579 11.5858C4.21071 11.2107 4 10.702 4 10.1716V6C4 4.89543 4.89543 4 6 4H10.1716C10.702 4 11.2107 4.21071 11.5858 4.58579Z" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/> </g>

</svg>
        </div>

        <span>აქციები</span>

    </a>


@guest
<a href="{{ route('login') }}" class="nav-item">
    <i class="bi bi-person"></i>
    <span>პროფილი</span>
</a>
@endguest

@auth
<a href="javascript:void(0)"
   id="mobileAccountBtn"
   class="nav-item">
    <i class="bi bi-person"></i>
    <span>პროფილი</span>
</a>
@endauth

</nav>
  <script src="https://code.jquery.com/jquery-3.7.1.min.js" ></script>
