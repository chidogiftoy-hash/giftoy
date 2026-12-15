@extends('website.layouts.app')
{{-- 2026-12-15: V7.1 მთავარი გვერდი. მონაცემები: CoreController@index (უცვლელი) + V7Data (პოპულარული, ბარათი). --}}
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
@php
  $v7pop = \App\Http\Controllers\V7\V7Data::popular();
  $v7card = \App\Http\Controllers\V7\V7Data::card();
  $v7ny = $productsNewYear ?? collect();
  $v7toys = $productsToys ?? collect();
  $v7hot = $productsHotOffers ?? collect();
  $v7cats = ($categories ?? collect())->where('show_main', 1);
@endphp
<div class="v7-home">
 <div class="v7-home-c">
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
  <nav class="v7-circles" aria-label="კატეგორიები">
    @foreach($v7cats as $category)
      @php
        $gtReady = public_path('gt-cat/'.$category->infinati_category_id.'.jpg');
        $gtOwn = $category->img ? public_path('category_images/'.$category->img) : null;
        $pic = @is_file($gtReady) ? '/gt-cat/'.$category->infinati_category_id.'.jpg?v='.(int) @filemtime($gtReady) : (($gtOwn && @is_file($gtOwn)) ? '/category_images/'.rawurlencode($category->img) : null);
      @endphp
      <a href="{{ route('products',['category_id' => $category->infinati_category_id]) }}" class="v7-circle">
        <i style="background:{{ $category->color ?: '#F1EAF6' }}">@if($pic)<img src="{{ $pic }}" alt="" loading="lazy">@else<b>{{ mb_substr($category->title,0,1) }}</b>@endif</i>
        <span>{{ $category->title }}</span>
      </a>
    @endforeach
    <a href="/products" class="v7-circle v7-circle-all"><i><b class="bi bi-grid"></b></i><span>ყველა</span></a>
  </nav>

  <div class="v7-tabs" role="tablist">
    <button type="button" role="tab" class="on" data-v7-tab="for">შენთვის</button>
    @if(count($v7pop))<button type="button" role="tab" data-v7-tab="pop">პოპულარული</button>@endif
    <button type="button" role="tab" class="v7-tab-sale" data-v7-tab="sale"><i class="bi bi-percent"></i> ფასდაკლებები</button>
  </div>

  <section class="v7-tab-p" data-v7-panel="for">
    @if(count($v7ny))
    <div class="v7-sec-h v7-sec-ny"><h2>🎄 საახალწლო სათამაშოები</h2><a href="{{ $newYearLink ?? '/products' }}">ყველას ნახვა <i class="bi bi-arrow-right"></i></a></div>
    <div class="v7-grid">@foreach($v7ny->take(8) as $p)@include('website.v7.card', ['p' => $p])@endforeach</div>
    @endif
    @if(count($v7toys))
    <div class="v7-sec-h"><h2>🧸 სათამაშოები</h2><a href="{{ $toysLink ?? '/products' }}">ყველას ნახვა <i class="bi bi-arrow-right"></i></a></div>
    <div class="v7-grid">@foreach($v7toys->take(8) as $p)@include('website.v7.card', ['p' => $p])@endforeach</div>
    @endif
  </section>
  @if(count($v7pop))
  <section class="v7-tab-p" data-v7-panel="pop" hidden>
    <div class="v7-sec-h"><h2>პოპულარული ნივთები</h2><span class="v7-mut">ბოლო 3 თვის გაყიდვებით</span></div>
    <div class="v7-grid">@foreach($v7pop as $p)@include('website.v7.card', ['p' => $p])@endforeach</div>
  </section>
  @endif
  <section class="v7-tab-p" data-v7-panel="sale" hidden>
    <div class="v7-sec-h"><h2>ფასდაკლებები</h2><a href="/products?hot_offer=1">ყველას ნახვა <i class="bi bi-arrow-right"></i></a></div>
    <div class="v7-grid">@foreach($v7hot as $p)@include('website.v7.card', ['p' => $p])@endforeach</div>
  </section>
 </div>

 <aside class="v7-home-r">
  @if($v7card)
  <div class="v7-card v7-lc" data-v7-card="{{ $v7card['num'] }}">
    <div class="v7-lc-h"><i class="bi bi-upc-scan"></i> ფასდაკლების ბარათი <button type="button" class="v7-lc-share" data-v7-share hidden><i class="bi bi-box-arrow-up"></i></button></div>
    @if($v7card['num'])
    <div class="v7-lc-bc"><svg data-v7-bc role="img" aria-label="ბარათის შტრიხკოდი"></svg></div>
    @else
    <div class="v7-lc-no">ბარათისთვის პროფილში შეავსე პირადი ნომერი. <a href="/user/profile">შევსება</a></div>
    @endif
    <div class="v7-lc-st">
      <div><small>დახარჯე</small><b data-v7-spent>…</b></div>
      <div><small>დაზოგე</small><b data-v7-saved>…</b></div>
      <div><small>დააგროვე</small><b>{{ rtrim(rtrim(number_format($v7card['bonus'], 2, '.', ''), '0'), '.') }} ქულა</b></div>
    </div>
  </div>
  @else
  <a class="v7-card v7-lc v7-lc-guest" href="{{ route('login') }}">
    <div class="v7-lc-h"><i class="bi bi-upc-scan"></i> ფასდაკლების ბარათი</div>
    <p>შედი ნომრით და ბარათი სალაროსთვის აქვე გამოჩნდება. დაზოგილსაც დაგითვლით.</p>
    <span class="v7-btn-w">შესვლა <i class="bi bi-arrow-right"></i></span>
  </a>
  @endif

  @if(isset($branches) && count($branches))
  <div class="v7-card v7-near" data-v7-branches='@json($branches->map(fn($b)=>[$b->address,(float)$b->latitude,(float)$b->longitude])->values())'>
    <div class="v7-near-r"><i class="bi bi-geo-alt"></i><span data-v7-near-t>{{ count($branches) }} ფილიალი</span>
      <button type="button" data-v7-near aria-label="უახლოესი ფილიალის პოვნა"><i class="bi bi-cursor-fill"></i></button></div>
    <a href="/branches" class="v7-near-a">ყველა ფილიალი რუკაზე <i class="bi bi-arrow-up-right"></i></a>
  </div>
  @endif

  @if(count($v7hot))
  <div class="v7-card v7-side-list">
    <div class="v7-sec-h"><h3>საათობრივი აქციები</h3><a href="/products?hot_offer=1">ყველა <i class="bi bi-arrow-right"></i></a></div>
    @foreach($v7hot->take(4) as $p)
    <a class="v7-mini" href="{{ route('product.detail', ['id' => $p->id, 'slug' => $p->slug]) }}">
      <img src="{{ $p->get_thumb_image }}" alt="" loading="lazy">
      <span><b>{{ $p->title }}</b><em>{{ number_format($p->sale_price, 2) }} ₾ @if($p->sale_price < $p->price)<del>{{ number_format($p->price, 2) }} ₾</del>@endif</em></span>
    </a>
    @endforeach
  </div>
  @endif
 </aside>
</div>
@endsection
@push('js')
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
