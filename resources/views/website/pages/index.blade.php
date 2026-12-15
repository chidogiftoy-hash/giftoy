@extends('website.layouts.app')


        
        @section('metatags')

<title>სათამაშოების მაღაზია საქართველოში | Giftoy.ge გიფთ თოი!</title>

<meta name="title"
      content="სათამაშოების მაღაზია საქართველოში | Giftoy.ge - გიფთ თოი!">

<meta name="description"
      content="Giftoy — სათამაშოების ონლაინ მაღაზია საქართველოში. შეიძინეთ საბავშვო სათამაშოები, სამაგიდო თამაშები, თოჯინები, მანქანები, ფაზლები და საჩუქრები ონლაინ.">

<meta name="robots" content="index, follow">

<link rel="canonical" href="{{ url('/') }}">

{{-- Open Graph --}}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Giftoy">
<meta property="og:locale" content="ka_GE">
<meta property="og:url" content="{{ url('/') }}">

<meta property="og:title"
      content="სათამაშოების მაღაზია საქართველოში | Giftoy.ge - გიფთ თოი!">

<meta property="og:description"
      content="საბავშვო სათამაშოები, სამაგიდო თამაშები, თოჯინები, მანქანები, ფაზლები და საჩუქრები ონლაინ — Giftoy.ge">

<meta property="og:image"
      content="{{ asset('/assets/images/slider.webp') }}">

<meta property="og:image:alt"
      content="Giftoy - სათამაშოების მაღაზია">

{{-- Twitter / X --}}
<meta name="twitter:card" content="summary_large_image">

<meta name="twitter:title"
      content="სათამაშოების მაღაზია საქართველოში | Giftoy.ge - გიფთ თოი!">

<meta name="twitter:description"
      content="საბავშვო სათამაშოები და საჩუქრები ონლაინ — Giftoy.ge - გიფთ თოი!">

<meta name="twitter:image"
      content="{{ asset('/assets/images/slider.webp') }}">






{{-- ============================================
     STRUCTURED DATA - WEBSITE
============================================ --}}
<script type="application/ld+json">
{!! json_encode([
    '@context' => 'https://schema.org',
    '@type' => 'WebSite',
    '@id' => url('/') . '/#website',
    'url' => url('/'),
    'name' => 'Giftoy',
    'alternateName' => 'Giftoy.ge',
    'inLanguage' => 'ka-GE',
    'publisher' => [
        '@id' => url('/') . '/#organization'
    ]
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) !!}
</script>


{{-- ============================================
     STRUCTURED DATA - ORGANIZATION
============================================ --}}
<script type="application/ld+json">
{!! json_encode([
    '@context' => 'https://schema.org',
    '@type' => 'Organization',
    '@id' => url('/') . '/#organization',
    'name' => 'Giftoy',
    'alternateName' => 'გიფთ თოი',
    'url' => url('/'),
    'logo' => [
        '@type' => 'ImageObject',
        'url' => asset('/assets/images/logo.svg')
    ]
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) !!}
</script>

@if(isset($branches) && $branches->count())

<script type="application/ld+json">
{!! json_encode([
    '@context' => 'https://schema.org',
    '@graph' => $branches->map(function ($branch) {

        return [
            '@type' => 'Store',
            '@id' => url('/') . '/#store-' . $branch->id,

            'name' => 'Giftoy - ' . $branch->address,

            'url' => url('/') . '/#store-' . $branch->id,

            'telephone' => $branch->phone,

            'address' => [
                '@type' => 'PostalAddress',
                'streetAddress' => $branch->address,
                'addressCountry' => 'GE',
            ],

            'geo' => [
                '@type' => 'GeoCoordinates',
                'latitude' => (float) $branch->latitude,
                'longitude' => (float) $branch->longitude,
            ],

            'parentOrganization' => [
                '@id' => url('/') . '/#organization'
            ],
        ];

    })->values()->all()
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT) !!}
</script>

@endif
@endsection



@section('content')
<section class="home-sliders">

    <h1 class="visually-hidden">
        სათამაშოების ონლაინ მაღაზია საქართველოში — Giftoy
    </h1>

    <div class="container">

        <div class="swiper giftoy-home-slider">

            <div class="swiper-wrapper">

                <div class="swiper-slide">
                    <a href="/products?hot_offer=1">
                        <img
                            src="/gt-banners/b1.jpg"
                            srcset="/gt-banners/b1-m.jpg 1100w, /gt-banners/b1.jpg 1971w"
                            sizes="(max-width: 1320px) 100vw, 1320px"
                            width="1971" height="798"
                            alt="ჩუ... სიურპრიზია! დიდი ფასდაკლება წინ არის"
                            fetchpriority="high"
                            class="img-fluid">
                    </a>
                </div>

                <div class="swiper-slide">
                    <a href="/products?hot_offer=1">
                        <img
                            src="/gt-banners/b2.jpg"
                            srcset="/gt-banners/b2-m.jpg 1100w, /gt-banners/b2.jpg 1971w"
                            sizes="(max-width: 1320px) 100vw, 1320px"
                            width="1971" height="798"
                            alt="ფასები ჩამოსრიალდა! ნახე აქციები"
                            loading="lazy"
                            class="img-fluid">
                    </a>
                </div>

                <div class="swiper-slide">
                    <a href="/products">
                        <img
                            src="/gt-banners/b3.jpg"
                            srcset="/gt-banners/b3-m.jpg 1100w, /gt-banners/b3.jpg 1971w"
                            sizes="(max-width: 1320px) 100vw, 1320px"
                            width="1971" height="798"
                            alt="შენ რა ჩაიფიქრე? საჩუქრის იდეები"
                            loading="lazy"
                            class="img-fluid">
                    </a>
                </div>

            
                <div class="swiper-slide">
                    <a href="/products?hot_offer=1">
                        <img
                            src="/gt-banners/b4.jpg"
                            srcset="/gt-banners/b4-m.jpg 1100w, /gt-banners/b4.jpg 1971w"
                            sizes="(max-width: 1320px) 100vw, 1320px"
                            width="1971" height="798"
                            alt="ჩიტმა ამბავი მოიტანა — საახალწლო ფასდაკლება წინ არის"
                            loading="lazy"
                            class="img-fluid">
                    </a>
                </div>

                <div class="swiper-slide">
                    <a href="/products?hot_offer=1">
                        <img
                            src="/gt-banners/b5.jpg"
                            srcset="/gt-banners/b5-m.jpg 1100w, /gt-banners/b5.jpg 1971w"
                            sizes="(max-width: 1320px) 100vw, 1320px"
                            width="1971" height="798"
                            alt="მხოლოდ შენ გეტყვი... დიდი ფასდაკლება მზადდება"
                            loading="lazy"
                            class="img-fluid">
                    </a>
                </div>

                <div class="swiper-slide">
                    <a href="/products?hot_offer=1">
                        <img
                            src="/gt-banners/b6.jpg"
                            srcset="/gt-banners/b6-m.jpg 1100w, /gt-banners/b6.jpg 1971w"
                            sizes="(max-width: 1320px) 100vw, 1320px"
                            width="1971" height="798"
                            alt="აბა, რა ჩანს? წინ დიდი ფასდაკლებაა"
                            loading="lazy"
                            class="img-fluid">
                    </a>
                </div>

            </div>

            <!-- Arrows -->

            <div class="swiper-button-prev giftoy-slider-prev">
                <i class="bi bi-chevron-left"></i>
            </div>

            <div class="swiper-button-next giftoy-slider-next">
                <i class="bi bi-chevron-right"></i>
            </div>


            <!-- Pagination -->

            <div class="swiper-pagination giftoy-slider-pagination"></div>

        </div>

    </div>

</section>

{{-- 2026-12-15: საახალწლო ნივთები და სათამაშოები — სლაიდერის ქვემოთ, ყველაფრის წინ --}}
@include('website.partials.gt-home-shelf', ['key' => 'ny', 'title' => '🎄 საახალწლო სათამაშოები', 'items' => $productsNewYear ?? collect(), 'link' => $newYearLink ?? '/products'])
@include('website.partials.gt-home-shelf', ['key' => 'toys', 'title' => '🧸 სათამაშოები', 'items' => $productsToys ?? collect(), 'link' => $toysLink ?? '/products'])

    {{--
    <section class="gift-section py-5">
      <div class="container">

        <div class="row g-4">

          <!-- LEFT -->

          <div class="col-lg-6 col-6">

            <a href="#" class="gift-card gift-left">

              <div class="gift-content">

                <h2>
                  დააგროვე ქულები
                  <span>მიიღე ფასდაკლებები</span>
                </h2>

              </div>

            </a>

          </div>

          <!-- RIGHT -->

          <div class="col-lg-6 col-6">

            <a href="#" class="gift-card gift-right">

              <div class="gift-content">

                <h2>
                  დააგროვე ქულები
                  <span>მიიღე ფასდაკლებები</span>
                </h2>

                <div class="promo-code">

                  <small>პრომოკოდი:</small>

                  <strong>W84B</strong>

                </div>

                <div class="barcode"></div>

              </div>

              <img src="assets/images/business.png" class="gift-image">

            </a>

          </div>

        </div>

      </div>
    </section>
    --}}



    <section class="flash-sale py-5">

      <div class="container">

        <!-- HEADER -->

        <div class="d-flex align-items-center justify-content-between mb-5">

<!-- Left -->
<h2 class="flash-title mb-0">
    საათობრივი აქციები
</h2>


<div class="flash-actions d-none d-md-flex align-items-center">

{{--
    <div class="countdown  d-md-flex me-4">

        <div class="time-box">
            <span id="days">01</span>
        </div>

        <span class="dots">:</span>

        <div class="time-box">
            <span id="hours">12</span>
        </div>

        <span class="dots">:</span>

        <div class="time-box">
            <span id="minutes">55</span>
        </div>

    </div>
    --}}

    <a href="/products?hot_offer=1" class="btn btn-light all-btn me-3">
        ყველას ნახვა
    </a>

    <button class="slider-btn flash-prev me-2">
        <i class="bi bi-chevron-left"></i>
    </button>

    <button class="slider-btn flash-next">
        <i class="bi bi-chevron-right"></i>
    </button>

</div>

</div>

        <!-- SLIDER -->

        <div class="swiper flashSwiper">

          <div class="swiper-wrapper">




          @foreach($productsHotOffers as $productHotOffer)
                        @php
                            $savedProperty = 0;
                            if (key_exists('car_ids', $_COOKIE)){
                                $cookieCarIds = json_decode($_COOKIE['car_ids'],true);
                                if (isset($cookieCarIds) && in_array($productHotOffer->id,$cookieCarIds)){
                                    $savedProperty = 1;
                                }
                            }
                        @endphp

            <div class="swiper-slide">

              <div class="product-card">

                <span class="discount">-{{ number_format(100 - $productHotOffer->sale_price / $productHotOffer->price * 100,0) }}%</span>

                <button class="wishlist {{ $productHotOffer->is_favorite ? 'remove-from-wishlist' : 'add-to-wishlist' }}" data-id="{{ $productHotOffer->id }}">

                  <i class="{{ $productHotOffer->is_favorite ? 'bi bi-heart-fill' : 'bi bi-heart' }}"></i>

                </button>

                <div class="product-image">

                <a href="{{ route('product.detail',['id' => $productHotOffer->id,'slug' => $productHotOffer->slug]) }}" >


                  <img src="{{ $productHotOffer->get_thumb_image }}"  alt="{{ $productHotOffer->title }}"
    loading="lazy"
    decoding="async" class="img-fluid">
                  </a>
                </div>

                <div class="product-body">

                  <small>

                    კოდი: {{ $productHotOffer->barcode }}

                  </small>

                  <a href="{{ route('product.detail',['id' => $productHotOffer->id,'slug' => $productHotOffer->slug]) }}">


                  <h4>

                  {{ $productHotOffer->title }}

                  </h4>
                  </a>
                  <div class="d-flex justify-content-between align-items-center">




                  <div class="prices">

                  <span >

{{ number_format($productHotOffer->sale_price,2) }}₾

</span>


                  @if($productHotOffer->sale_price < $productHotOffer->price)
                    <del>

                    {{ $productHotOffer->price }}₾

                    </del>
                    @endif



                  </div>

                  <button class="cart-btn add-to-cart-btn add-to-cart" data-id="{{ $productHotOffer->id }}">

                    <i class="bi bi-cart "></i>

                    <span class="d-none d-md-inline-block">
                    დამატება
                    </span>


                  </button>
                </div>

                </div>

              </div>

            </div>


            @endforeach





          </div>


          <div class="flash-actions d-flex d-lg-none align-items-center">
    <a href="/products?hot_offer=1" class="btn btn-light all-btn me-3">
        ყველას ნახვა
    </a>

    <button class="slider-btn flash-prev me-2">
        <i class="bi bi-chevron-left"></i>
    </button>

    <button class="slider-btn flash-next">
        <i class="bi bi-chevron-right"></i>
    </button>
</div>

        </div>

      </div>

    </section>

    <section class="aq-featured-products py-5">

      <div class="container">

      <div class="d-flex align-items-center justify-content-between mb-5 flex-wrap">

<div class="d-flex align-items-center flex-wrap">

  <h2 class="flash-title me-5">
    ახალი პროდუქცია
  </h2>



</div>

<div class=" d-flex align-items-center">

  <a href="/products?hot_offer=1" class="btn btn-light all-btn">

    ყველას ნახვა

  </a>


</div>

</div>

          <div class="row g-4">

          @foreach($products as $product)

              <div class="col-xl-6 col-6">

                  <div class="aq-feature-card mobile-card">

                      <div class="aq-feature-image">

                      <a href="{{ route('product.detail',['id' => $product->id,'slug' => $product->slug]) }}" >


                          <img src="{{ $product->get_thumb_image }}"  alt="{{ $product->title }}"
    loading="lazy"
    decoding="async" class="img-fluid">
                          </a>
                      </div>

                      <div class="aq-feature-content">

                          <span class="aq-feature-category">
                          {{ $product->category->title ?? '' }}
                          </span>

                          <h3 class="aq-feature-title">
                            <a href="{{ route('product.detail',['id' => $product->id,'slug' => $product->slug]) }}">


                          {{ $product->title }}
                          </a>
                          </h3>

                          <div class="aq-feature-code">
                              კოდი: {{ $product->barcode }}
                          </div>

                          <div class="aq-feature-footer">

                              <div class="aq-feature-pricing">

                                  <span class="aq-feature-price">
                                  {{ $product->sale_price }} ₾
                                  </span>
                                  @if($product->sale_price < $product->price)
                                  <del class="aq-feature-old-price">
                                  {{ $product->price }}₾
                                  </del>


                                  <span class="aq-feature-discount">
                                      -{{ number_format(100 - $product->sale_price / $product->price * 100,0) }}%
                                  </span>
                                  @endif

                              </div>

                              <button class="aq-feature-cart add-to-cart-btn add-to-cart" data-id="{{ $product->id }}">

                                  <i class="bi bi-cart"></i>

                                  დამატება

                              </button>

                          </div>

                      </div>

                      <button class="aq-feature-favorite {{ $product->is_favorite ? 'remove-from-wishlist' : 'add-to-wishlist' }}" data-id="{{ $product->id }}">

                          <i class="{{ $product->is_favorite ? 'bi bi-heart-fill' : 'bi bi-heart' }}"></i>

                      </button>

                  </div>

              </div>




              @endforeach

          </div>

      </div>

  </section>





{{-- კატეგორიები ტელეფონზე და პლანშეტზე: ოთხკუთხა ბარათები ორ სვეტად (როგორც კომპიუტერზე) --}}
<style>
@media (max-width: 991.98px){
  html body .aqcat-section a.aqcat-card.gt-catpic .gt-pcr .gt-pcr-b{top:6px!important;left:6px!important;font-size:14px!important}
  html body .aqcat-section a.aqcat-card.gt-catpic .gt-pcr .gt-pcr-b small{font-size:9px!important}
}

/* კატეგორიების ფოტოები თავისი ფონებით (ყველა ეკრანზე); ადმინიდან ჩასმული ახალი ფოტო თავისით ჩანს */
html body .aqcat-section a.aqcat-card.gt-catpic::before{background:#f3ecf7 var(--gt-catpic) center/cover no-repeat!important}
html body .aqcat-section a.aqcat-card.gt-catpic.gt-catcut::before{background-size:72% auto!important}
html body .aqcat-section a.aqcat-card.gt-catpic .aqcat-image{display:none!important}
/* კატეგორიაზე ფასდაკლება: ფოტო რჩება, ზემოდან ჩანს მხოლოდ ფასდაკლების ნიშანი */
html body .aqcat-section a.aqcat-card.gt-catpic .gt-pcr .gt-pcr-s,html body .aqcat-section a.aqcat-card.gt-catpic .gt-pcr .gt-pcr-p{display:none!important}
html body .aqcat-section a.aqcat-card.gt-catpic .gt-pcr .gt-pcr-b{top:-2%!important;left:-4%!important;background:#fff!important;padding:3px 9px!important;border-radius:999px!important;box-shadow:0 3px 10px rgba(69,25,82,.22)!important;text-shadow:none!important;z-index:4}
</style>
<section class="aqcat-section py-5">

    <div class="container">

        <div class="row mb-5">

            <div class="col-12">

                <h2 class="aqcat-title">
                    კატეგორიები
                </h2>

            </div>

        </div>

        <div class="row g-4">


            <div class="col-xl-3 col-lg-4 col-md-6 col-6">

                <a href="/products" class="aqcat-card aqcat-orange">

                    <div class="aqcat-info">

                        <h3 style="color:#fff;">ყველა პროდუქტი</h3>

                        <span style="color:#fff;">{{ $productsCount }} პროდუქტი</span>

                    </div>

                    <div class="aqcat-arrow">
                        <i class="bi bi-arrow-up-right"></i>
                    </div>

                </a>

            </div>

            @foreach($categories->where('show_main',1) as $category)
            <div class="col-xl-3 col-lg-4 col-md-6 col-6">

                @php
                    // წრის ფოტო: მზა ფერადფონიანი ფოტო; თუ კატეგორიას ასეთი არ აქვს — ადმინიდან ჩასმული ფოტო
                    $gtReady = public_path('gt-cat/'.$category->infinati_category_id.'.jpg');
                    $gtOwn = $category->img ? public_path('category_images/'.$category->img) : null;
                    $gtReadyT = @is_file($gtReady) ? (int) @filemtime($gtReady) : 0;
                    $gtOwnT = ($gtOwn && @is_file($gtOwn)) ? (int) @filemtime($gtOwn) : 0;
                    if ($gtReadyT) { $gtPic = '/gt-cat/'.$category->infinati_category_id.'.jpg?v='.$gtReadyT; }
                    elseif ($gtOwnT) { $gtPic = '/category_images/'.rawurlencode($category->img).'?v='.$gtOwnT; }
                    else { $gtPic = null; }
                    $gtCut = $gtPic && ! $gtReadyT && preg_match('/\.(png|webp|svg)$/i', (string) $category->img);
                @endphp
                <a href="{{ route('products',['category_id' => $category->infinati_category_id]) }}" class="aqcat-card aqcat-pink{{ $gtPic ? ' gt-catpic' : '' }}{{ $gtCut ? ' gt-catcut' : '' }}" data-cat="{{ $category->infinati_category_id }}" style="    background: {{$category->color}};@if($gtPic) --gt-catpic:url('{{ $gtPic }}');@endif">

                    <div class="aqcat-info">

                        <h3>{{ $category->title }}</h3>
                        @php
                            $productsCount = \Illuminate\Support\Facades\Cache::remember('gt.home.catcount.v1.'.$category->id, 600, function () use ($category) {
                                $categoryIds = $category->subcategories()
                                    ->pluck('infinati_category_id')
                                    ->toArray();
                                $categoryIds[] = $category->infinati_category_id;
                                return \App\Models\Product::query()
                                    ->whereIn('category_id', $categoryIds)
                                    ->whereHas('product_stocks', function ($query) {
                                        $query->where('quantity', '>', 0);
                                    })
                                    ->where('img_verified', 1)
                                    ->whereNotNull('img')
                                    ->count();
                            });
                        @endphp
                        <span>{{ $productsCount }} პროდუქტი</span>

                    </div>

                    <img src="{{ asset('/category_images/'.$category->img) }}"  alt="{{ $category->title }}"
    loading="lazy"
    decoding="async" class="aqcat-image">

                    <div class="aqcat-arrow">
                        <i class="bi bi-arrow-up-right"></i>
                    </div>

                </a>

            </div>

            @endforeach






















        </div>

    </div>

</section>




<section class="aq-store-section py-5">

  <div class="container">

  {{--

      <div class="row mb-4">

          <div class="col-12">

              <h2 class="aq-store-title">

                  აირჩიე ფილიალი

              </h2>

          </div>

      </div>




      <div class="row mb-4">

          <div class="col-lg-12">

              <div class="aq-store-filter">

                  <button class="aq-filter-btn active">

                      <i class="bi bi-geo-alt"></i>

                      <strong>16</strong>

                      ქალაქი

                  </button>

                  <button class="aq-filter-btn">

                      <i class="bi bi-box"></i>

                      <strong>2</strong>

                      სართული

                  </button>

                  <button class="aq-filter-btn">

                      <i class="bi bi-globe"></i>

                      <strong>12</strong>

                      ქვეყანა

                  </button>

                  <button class="aq-filter-btn">

                      <i class="bi bi-clock"></i>

                      24/7 ონლაინ

                  </button>

              </div>

          </div>

      </div>
      --}}


      <div class="row">

          <!-- LEFT -->

          <div class="col-lg-6">

    <div class="aq-store-list">

    <div class="aq-store-header">

                      <div class="aq-store-city">

                          <div class="aq-store-icon">

                              გფ

                          </div>

                          <div>

                              <h4>

                              აირჩიე ფილიალი

                              </h4>

                              <span>

                                ფილიალი საქართველოში

                              </span>

                          </div>

                      </div>

                      <span class="aq-store-count">

                      {{ $branches->count() }}

                      </span>

                  </div>



        @foreach($branches as $branch)

            <div
                class="aq-store-item {{ $loop->first ? 'active' : '' }}"
                data-id="{{ $branch->id }}"
                data-lat="{{ $branch->latitude }}"
                data-lng="{{ $branch->longitude }}"
                data-title="{{ $branch->address }}"
                data-address="{{ $branch->address }}"
                data-phone="{{ $branch->phone }}"
                data-hours="{{ $branch->working_hours }}">

                {{--
                <div class="aq-store-number">
                    {{ sprintf('%02d', $loop->iteration) }}
                </div>
                --}}
                <div class="aq-store-content">

                    <h5>
                        {{ $branch->address }}
                    </h5>

                    <p>
                        <span class="aq-open-dot"></span>

                        სამუშაო საათები: 09:00-23:45

                        <small>
                            {{ $branch->working_hours }}
                        </small>

                    </p>

                </div>

                <div class="aq-store-actions">

                    <a href="tel:{{ $branch->phone }}">
                        <i class="bi bi-telephone"></i>
                    </a>

                    <a class="orange"
                       target="_blank"
                       href="https://www.google.com/maps/dir/?api=1&destination={{ $branch->latitude }},{{ $branch->longitude }}">
                        <i class="bi bi-geo-alt"></i>
                    </a>

                </div>

            </div>

        @endforeach

    </div>

</div>


          <!-- RIGHT -->

          <div class="col-lg-6">

    <div class="aq-map-wrapper">

        <div id="giftoyMap"></div>

        <div id="mapCard">

            <h5 id="mapTitle"></h5>

            <p id="mapAddress"></p>

            <div class="map-buttons">

                <a
                    href=""
                    target="_blank"
                    id="routeBtn"
                    class="btn btn-warning">

                    <i class="bi bi-sign-turn-right"></i>

                    მარშრუტი

                </a>

                <a
                    href=""
                    id="callBtn"
                    class="btn btn-dark">

                    <i class="bi bi-telephone"></i>

                    დარეკვა

                </a>

            </div>

        </div>

    </div>

</div>

      </div>

  </div>

</section>


@endsection

@push('js')
<script>
// 2026-12-15: საახალწლო / სათამაშოების თაროები
document.querySelectorAll('.gt-shelf-swiper').forEach(function (el) {
    var k = el.getAttribute('data-key');
    new Swiper(el, {
        slidesPerView: 4, spaceBetween: 20,
        navigation: { nextEl: '.gt-shelf-next-' + k, prevEl: '.gt-shelf-prev-' + k },
        breakpoints: { 0: { slidesPerView: 1.9 }, 768: { slidesPerView: 3 }, 992: { slidesPerView: 4 }, 1200: { slidesPerView: 5 } }
    });
});
</script>
<style>
.gt-shelf{padding:22px 0 10px}
.gt-shelf-ny{background:linear-gradient(180deg,#fff4f0 0%,#f1faf3 100%);margin-top:8px}
.gt-shelf .flash-title{font-size:clamp(20px,3vw,28px)!important}
.gt-shelf .swiper{overflow:hidden}
</style>
    <script>
        $(document.body).on('click', '.add-to-cart', function () {
            let id = $(this).data('id');
            $.ajax({
                url: "{{ route('add-to-cart') }}",
                method: "POST",
                data: {
                    _token: '{{ csrf_token() }}',
                    'product_id': id,
                    'quantity': 1
                },
                success: function (response) {
                    if (response.status == 0) {
                        $('#cart_count').html(response.cart_count);
                        $('#cart_count_mobile').html(response.cart_count);
                        getCartData()
                        notify('success', response.message);
                    }else if (response.status == 1){
                        notify('error', response.message);
                    }
                    else {
                        $('.htmlDisplay').html('<h3 align=center class=text-danger><i class="fa fa-spin fa-spinner"></i> პროდუქტზე ინფორმაცია ვერ მოიძებნა!</h3>');
                    }
                },
                error: function () {
                    alert('შეცდომა, გაიმეორეთ მოქმედება.');
                }
            })
        })

        function saveProductFavorite(id) {
            let savedStatus = $('.savedStatus_'+id+' i').hasClass('fi-heart-filled');
            console.log(savedStatus)
            let action;
            if (!savedStatus){
                action = 0;
            }else{
                action = 1;
            }
            $.ajax({
                url: '{{ route('save.product.favorite') }}',
                type: "POST",
                data: {
                    '_token': '{{ csrf_token() }}',
                    'car_id': id,
                    'action': action
                },
                dataType: "JSON",
                success: function (data) {
                    if (data.status == 1) {
                        if(data.action == 0){
                            $('.savedStatus_'+id+' i').addClass('bi bi-heart-filled');
                            $('.savedStatus_'+id+' i').removeClass('bi bi-heart');
                        }else{
                            $('.savedStatus_'+id+' i').addClass('bi bi-heart');
                            $('.savedStatus_'+id+' i').removeClass('bi bi-heart-filled');
                        }
                        $('#count_favorites').html(`(${data.favorites})`)
                    }
                }
            });

        }
    </script>

<script>

document.addEventListener("DOMContentLoaded", function() {
  var lazyloadImages = document.querySelectorAll("img.lazy");
  var lazyloadThrottleTimeout;

  function lazyload () {
    if(lazyloadThrottleTimeout) {
      clearTimeout(lazyloadThrottleTimeout);
    }

    lazyloadThrottleTimeout = setTimeout(function() {
        var scrollTop = window.pageYOffset;
        lazyloadImages.forEach(function(img) {
            if(img.offsetTop < (window.innerHeight + scrollTop)) {
              img.src = img.dataset.src;
              img.classList.remove('lazy');
            }
        });
        if(lazyloadImages.length == 0) {
          document.removeEventListener("scroll", lazyload);
          window.removeEventListener("resize", lazyload);
          window.removeEventListener("orientationChange", lazyload);
        }
    }, 20);
  }

  document.addEventListener("scroll", lazyload);
  window.addEventListener("resize", lazyload);
  window.addEventListener("orientationChange", lazyload);
});



</script>
<link
rel="stylesheet"
href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">

<script defer src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

<script>
    document.addEventListener("DOMContentLoaded", function () {

//--------------------------------------------------------
// MAP
//--------------------------------------------------------

const map = L.map("giftoyMap", {
    zoomControl: false,
    scrollWheelZoom: true
});

L.control.zoom({
    position: "bottomright"
}).addTo(map);

const tiles = L.tileLayer(
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
    }
);
if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
            observer.disconnect();
            tiles.addTo(map);
        }
    }, { rootMargin: '400px' });
    observer.observe(map.getContainer());
} else {
    tiles.addTo(map);
}

//--------------------------------------------------------
// HIDE CARD INIT
//--------------------------------------------------------

const mapCard = document.getElementById("mapCard");
mapCard.classList.remove("show");

//--------------------------------------------------------
// ICONS
//--------------------------------------------------------

const defaultIcon = L.divIcon({
    className: "",
    iconSize: [58,58],
    html: `
        <div class="giftoy-marker">
            <i class="bi bi-shop"></i>
        </div>
    `
});

const activeIcon = L.divIcon({
    className: "",
    iconSize: [68,68],
    html: `
        <div class="giftoy-marker active">
            <i class="bi bi-shop"></i>
        </div>
    `
});

//--------------------------------------------------------
// VARIABLES
//--------------------------------------------------------

let markers = [];
let bounds = L.latLngBounds();

//--------------------------------------------------------
// CREATE MARKERS
//--------------------------------------------------------

document.querySelectorAll(".aq-store-item").forEach(function(item){

    let id = item.dataset.id;
    let lat = parseFloat(item.dataset.lat);
    let lng = parseFloat(item.dataset.lng);

    if(isNaN(lat) || isNaN(lng)) return;

    let marker = L.marker([lat,lng],{
        icon: defaultIcon
    }).addTo(map);

    marker.branchId = id;

    markers.push(marker);

    bounds.extend([lat,lng]);

    marker.on("click",function(){

        activateBranch(item);

    });

});

//--------------------------------------------------------
// SHOW ALL STORES
//--------------------------------------------------------

function showAllStores(){

    if(markers.length){

        map.fitBounds(bounds,{
            padding:[70,70],
            maxZoom:15
        });

    }

}

showAllStores();

//--------------------------------------------------------
// ACTIVATE BRANCH
//--------------------------------------------------------

function activateBranch(item){

    document.querySelectorAll(".aq-store-item").forEach(function(card){

        card.classList.remove("active");

    });

    item.classList.add("active");

    let id = item.dataset.id;
    let lat = parseFloat(item.dataset.lat);
    let lng = parseFloat(item.dataset.lng);

    markers.forEach(function(marker){

        marker.setIcon(defaultIcon);

        if(marker.branchId == id){

            marker.setIcon(activeIcon);

        }

    });

    map.flyTo([lat,lng],17,{
        duration:1.2
    });

    document.getElementById("mapTitle").innerHTML =
        item.dataset.title;

    document.getElementById("mapAddress").innerHTML =
        item.dataset.address;

    document.getElementById("callBtn").href =
        "tel:"+item.dataset.phone;

    document.getElementById("routeBtn").href =
        "https://www.google.com/maps/dir/?api=1&destination="+lat+","+lng;

    mapCard.classList.add("show");

}

//--------------------------------------------------------
// CARD CLICK
//--------------------------------------------------------

document.querySelectorAll(".aq-store-item").forEach(function(item){

    item.addEventListener("click",function(){

        activateBranch(item);

    });

});

//--------------------------------------------------------
// CLICK EMPTY MAP
//--------------------------------------------------------

map.on("click",function(){

    mapCard.classList.remove("show");

    document.querySelectorAll(".aq-store-item").forEach(function(card){

        card.classList.remove("active");

    });

    markers.forEach(function(marker){

        marker.setIcon(defaultIcon);

    });

    showAllStores();

});

//--------------------------------------------------------
// FIX SIZE
//--------------------------------------------------------

setTimeout(function(){

    map.invalidateSize();

    showAllStores();

},300);

});
</script>

<script>
document.addEventListener('DOMContentLoaded', function () {

    new Swiper('.giftoy-home-slider', {

        loop: true,

        speed: 700,

        autoplay: {
            delay: 4500,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
        },

        navigation: {
            nextEl: '.giftoy-slider-next',
            prevEl: '.giftoy-slider-prev',
        },

        pagination: {
            el: '.giftoy-slider-pagination',
            clickable: true,
        },

        keyboard: {
            enabled: true,
        },

        grabCursor: true,

    });

});
</script>
@endpush
