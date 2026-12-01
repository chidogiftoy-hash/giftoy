@extends('website.layouts.app')


@section('metatags')

@php

    /*
    |--------------------------------------------------------------------------
    | PRODUCTS SEO
    |--------------------------------------------------------------------------
    */

    $hasSearch = request()->filled('title');

    $hasFilters =
        request()->filled('price_min') ||
        request()->filled('price_max') ||
        request()->filled('sort_by') ||
        request()->filled('hot_offer') ||
        request()->filled('popular') ||
        request()->filled('sub_categories');

    /*
    |--------------------------------------------------------------------------
    | TITLE + DESCRIPTION
    |--------------------------------------------------------------------------
    */

    if(isset($category) && $category) {

        $seoTitle = $category->title . ' | სათამაშოების ონლაინ მაღაზია | Giftoy.ge';

        $seoDescription =
            $category->title .
            ' — შეიძინეთ ონლაინ Giftoy.ge-ზე. დიდი არჩევანი, საუკეთესო ფასები და მიწოდება საქართველოს მასშტაბით.';

    } elseif($hasSearch) {

        $seoTitle =
            'ძიება: ' . request('title') . ' | Giftoy.ge';

        $seoDescription =
            'Giftoy.ge-ზე მოძებნეთ სასურველი სათამაშოები და საბავშვო პროდუქცია.';

    } else {

        $seoTitle =
            'სათამაშოები ბავშვებისთვის | ონლაინ კატალოგი | Giftoy.ge';

        $seoDescription =
            'აღმოაჩინეთ საბავშვო სათამაშოების დიდი არჩევანი Giftoy.ge-ზე — თოჯინები, მანქანები, სამაგიდო თამაშები, ფაზლები და სხვა სათამაშოები.';

    }


    /*
    |--------------------------------------------------------------------------
    | ROBOTS
    |--------------------------------------------------------------------------
    |
    | Search/filter URLs არ გვინდა Google-ის ინდექსში.
    |
    */

    $robots = ($hasSearch || $hasFilters)
        ? 'noindex, follow'
        : 'index, follow';


    /*
    |--------------------------------------------------------------------------
    | CANONICAL
    |--------------------------------------------------------------------------
    */

    if(isset($category) && $category && request()->filled('category_id')) {

        $canonical = route('products', [
            'category_id' => request('category_id')
        ]);

    } else {

        $canonical = route('products');

    }

@endphp


<title>{{ $seoTitle }}</title>

<meta name="title" content="{{ $seoTitle }}">
<meta name="description" content="{{ $seoDescription }}">
<meta name="robots" content="{{ $robots }}">

<link rel="canonical" href="{{ $canonical }}">


{{-- Open Graph --}}

<meta property="og:type" content="website">
<meta property="og:site_name" content="Giftoy">
<meta property="og:locale" content="ka_GE">

<meta property="og:url" content="{{ $canonical }}">
<meta property="og:title" content="{{ $seoTitle }}">
<meta property="og:description" content="{{ $seoDescription }}">

<meta property="og:image"
      content="{{ asset('/assets/images/slider.webp') }}">

<meta property="og:image:alt"
      content="{{ isset($category) && $category ? $category->title : 'Giftoy სათამაშოების კატალოგი' }}">


{{-- Twitter / X --}}

<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{{ $seoTitle }}">
<meta name="twitter:description" content="{{ $seoDescription }}">

<meta name="twitter:image"
      content="{{ asset('/assets/images/slider.webp') }}">


{{-- CSRF --}}

<meta name="csrf-token" content="{{ csrf_token() }}">



@php

$breadcrumbItems = [
    [
        '@type' => 'ListItem',
        'position' => 1,
        'name' => 'მთავარი',
        'item' => url('/')
    ],
    [
        '@type' => 'ListItem',
        'position' => 2,
        'name' => 'კატალოგი',
        'item' => route('products')
    ]
];

if(isset($category) && $category) {

    $breadcrumbItems[] = [
        '@type' => 'ListItem',
        'position' => 3,
        'name' => $category->title,
        'item' => $canonical
    ];

}

@endphp


<script type="application/ld+json">
{!! json_encode([
    '@context' => 'https://schema.org',
    '@type' => 'BreadcrumbList',
    'itemListElement' => $breadcrumbItems
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) !!}
</script>

<style>
.gt-filter-item,.gt-price-btn,.gt-toggle-sub,.gt-toggle-sub i{transition:.3s}.cart-btn{padding:10px 11px 10px 13px;height:31px}.prices{padding-top:0}.gt-sub-checkbox{opacity:.9;margin-bottom:10px;font-size:14px}.gt-category-group{border-bottom:1px solid #f3f3f3;padding:10px 0}.gt-category-header{display:flex;align-items:center;justify-content:space-between;gap:10px}.gt-toggle-sub{width:34px;height:34px;border:none;background:#f7f7f7;border-radius:10px;display:flex;align-items:center;justify-content:center}.gt-toggle-sub.active,.gt-toggle-sub:hover{background:#ff7300;color:#fff}.gt-filter-item.active .gt-filter-title i,.gt-toggle-sub.active i{transform:rotate(180deg)}.gt-sub-category{margin-left:28px;margin-bottom:10px;border-left:2px solid #f2f2f2;display:none;padding-left:0;margin-top:12px;border-left:2px solid #f2f2f200}.gt-price-box{display:flex;align-items:center;gap:12px;margin-top:18px}.gt-price-input{position:relative;flex:1}.gt-price-input input{width:100%;height:52px;border:1px solid #ececec;border-radius:16px;padding-left:42px;padding-right:15px;font-size:15px;font-weight:600;transition:.3s;background:#fff}.gt-price-input input:focus{border-color:#ff7300;box-shadow:0 0 0 4px rgba(255,115,0,.08);outline:0}.gt-price-symbol{position:absolute;left:16px;top:50%;transform:translateY(-50%);font-weight:700;color:#ff7300;font-size:18px}.gt-price-divider{width:36px;height:36px;display:flex;align-items:center;justify-content:center;background:#f7f7f7;border-radius:50%;color:#888;flex-shrink:0}.gt-price-btn{width:100%;margin-top:18px;height:50px;border:none;border-radius:16px;background:linear-gradient(135deg,#ff8a00,#ff6200);color:#fff;font-weight:700}.gt-price-btn:hover{transform:translateY(-2px);box-shadow:0 15px 30px rgba(255,115,0,.25)}.gt-filter-item{background:#fff;border-radius:18px;overflow:hidden}.gt-filter-title{width:100%;border:none;background:0 0;display:flex;justify-content:space-between;align-items:center;padding:18px 22px;font-size:16px;font-weight:700;cursor:pointer}.gt-filter-title i{transition:.35s}.gt-sidebar{padding:15px;top:84px!important}.gt-filter-item{padding:0;border:1px solid #fff}.gt-filter-content{margin-top:0;display:none;max-height:500px;overflow-y:auto;overflow-x:hidden;padding:18px 10px 18px 0;scrollbar-width:thin;scrollbar-color:#ff7300 #f5f5f5}.gt-filter-content::-webkit-scrollbar{width:8px}.gt-filter-content::-webkit-scrollbar-track{background:#f5f5f5;border-radius:20px}.gt-filter-content::-webkit-scrollbar-thumb{background:linear-gradient(180deg,#ff9f43,#ff7300);border-radius:20px;border:2px solid #f5f5f5}.gt-filter-content::-webkit-scrollbar-thumb:hover{background:linear-gradient(180deg,#ff7300,#ff5e00)}.mob-search-buttons{display:none}@media (max-width:600px){.hides-mobside{display:none}.mob-search-buttons{background:#ff7900;text-align:center;margin-right:50px;margin-left:20px;width:91%;display:block;position:relative;color:#fff;text-decoration:none;border-radius:10px;padding:10px 20px}}.products-loading{width:100%;padding:35px 20px;display:flex;align-items:center;justify-content:center;gap:15px;text-align:left}.products-loading-spinner{width:48px;height:48px;display:flex;align-items:center;justify-content:center;background:#fff5ec;border-radius:50%}.products-loading-spinner .spinner-border{width:24px;height:24px;color:#ff7300;border-width:3px}.products-loading-text{display:flex;flex-direction:column}.products-loading-text strong{font-size:15px;font-weight:700;color:#222}.products-loading-text span{font-size:13px;color:#999;margin-top:2px}
</style>
@endsection



@section('content')

<section class="aq-category-hero">

<div class="container">

<nav class="aq-breadcrumb" aria-label="breadcrumb">

<a href="{{ url('/') }}">
    მთავარი
</a>

<span>/</span>

@if(isset($category) && $category)

    <a href="{{ route('products') }}">
        კატალოგი
    </a>

    <span>/</span>

    <strong>
        {{ $category->title }}
    </strong>

@else

    <strong>
        კატალოგი
    </strong>

@endif

</nav>


{{--    <a href="/categories"--}}
{{--       class="aq-back-btn">--}}

{{--        <i class="bi bi-arrow-left"></i>--}}

{{--        ყველა კატეგორია--}}

{{--    </a>--}}


    <h1 class="aq-category-title">

    @if(isset($category) && $category)

        {{ $category->title }}

    @elseif(request()->filled('title'))

        ძიება: {{ request('title') }}

    @else

        სათამაშოების კატალოგი

    @endif

</h1>


    {{-- 
    <p class="aq-category-description">

        დისტანციური მანქანები,
        მატარებლები და საბავშვო მოდელები.

        <strong>

        {{ $products->total() }} პროდუქტი

        </strong>

    </p>
    --}}

</div>

</section>

<section class="gt-products">

  <div class="container">

      <div class="row g-4">

<!-- -->
      <a href="javascript:void(0)"
   class="nav-item mobile-search-btn mob-search-buttons"
   >

<i class="bi bi-search"></i>

<span>ძიება</span>

</a>
<!-- ... -->

          <aside class="col-xl-3 col-lg-4 hides-mobside">
 <div class="gt-sidebar-header">

                      <h4><svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <g clip-path="url(#clip0_9_5892)">
                        <path d="M2.66666 14V9.33331" stroke="#36154A" stroke-width="1.46667" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M2.66666 6.66667V2" stroke="#36154A" stroke-width="1.46667" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M8 14V8" stroke="#36154A" stroke-width="1.46667" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M8 5.33333V2" stroke="#36154A" stroke-width="1.46667" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M13.3333 14V10.6667" stroke="#36154A" stroke-width="1.46667" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M13.3333 8V2" stroke="#36154A" stroke-width="1.46667" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M0.666656 9.33331H4.66666" stroke="#36154A" stroke-width="1.46667" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M6 5.33331H10" stroke="#36154A" stroke-width="1.46667" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M11.3333 10.6667H15.3333" stroke="#36154A" stroke-width="1.46667" stroke-linecap="round" stroke-linejoin="round"/>
                        </g>
                        <defs>
                        <clipPath id="clip0_9_5892">
                        <rect width="16" height="16" fill="white"/>
                        </clipPath>
                        </defs>
                        </svg>
                         ფილტრი</h4>

                      <button class="gt-clear-btn">
                          გასუფთავება
                      </button>

                  </div>

              <div class="gt-sidebar">

                 
        

                  <div class="gt-filter-item">

                      <button class="gt-filter-title">

                          კატეგორიები

                          <i class="bi bi-chevron-down"></i>

                      </button>

                      <div class="gt-filter-content">

@foreach($categories as $category)

<div class="gt-category-group">

    <div class="gt-category-header">

        <label class="gt-checkbox flex-grow-1 mb-0">

            <input
                type="checkbox"
                class="category_id"
                value="{{ $category->infinati_category_id }}"
                data-id="{{ $category->infinati_category_id }}">

            <span></span>

            {{ $category->title }}

            <small>
                ({{ $category->products()->count() }})
            </small>

        </label>

        @if($category->subCategories->count())

            <button
                type="button"
                class="gt-toggle-sub">

                <i class="bi bi-chevron-down"></i>

            </button>

        @endif

    </div>

    @if($category->subCategories->count())

    <div class="gt-sub-category">

        @foreach($category->subCategories as $subCategory)

        <label class="gt-checkbox gt-sub-checkbox">

            <input
                type="checkbox"
                class="category_id"
                value="{{ $subCategory->infinati_category_id }}"
                data-id="{{ $subCategory->infinati_category_id }}">

            <span></span>

            {{ $subCategory->title }}

            <small>
                ({{ $subCategory->products()->count() }})
            </small>

        </label>

        @endforeach

    </div>

    @endif

</div>

@endforeach

</div>

              

                  </div>

       

                  <div class="gt-filter-item">
           

<button class="gt-filter-title">

    <span>
        <i class="bi bi-cash-stack me-2"></i>
        ფასი
    </span>

    <i class="bi bi-chevron-down"></i>

</button>

<div class="gt-filter-content">

    <div class="gt-price-box">

        <div class="gt-price-input">

            <span class="gt-price-symbol">₾</span>

            <input
                type="number"
                id="price_min"
                name="price_min"
                value="{{ request()->price_min }}"
                placeholder="მინ">

        </div>

        <div class="gt-price-divider">

            <i class="bi bi-dash-lg"></i>

        </div>

        <div class="gt-price-input">

            <span class="gt-price-symbol">₾</span>

            <input
                type="number"
                id="price_max"
                name="price_max"
                value="{{ request()->price_max }}"
                placeholder="მაქს">

        </div>

    </div>

    <button class="gt-price-btn">

        <i class="bi bi-funnel-fill"></i>

        გაფილტვრა

    </button>

</div>

</div>
                     

 


                 

              </div>

          </aside>

      

          <div class="col-xl-9 col-lg-8">

          

              <div class="gt-toolbar">

                  <div class="gt-toolbar-left">

                      <h5>

                        <span>{{ $products->total() }}</span>
                          ნაპოვნია


                          პროდუქტი

                      </h5>

                  </div>

                  <div class="gt-toolbar-right">

                      <select class="form-select" id="sortby" onchange="sortChange()">
                      <option selected value="">სტანდარტული წყობა</option>

                      <option value="price_asc" @if(\request()->sort_by == 'price_asc') selected @endif>ფასი ზრდადი</option>
                                            <option value="price_desc" @if(\request()->sort_by == 'price_desc') selected @endif>ფასი კლებადი</option>
                                            <option value="date_asc" @if(\request()->sort_by == 'date_asc') selected @endif>თარიღი ზრდადი</option>
                                            <option value="date_desc" @if(\request()->sort_by == 'date_desc') selected @endif>თარიღი კლებადი</option>


                      </select>

                  </div>

              </div>

   

              <div class="row">

              
               
               
              <div id="posts-container" class="row mt-8" style="width: 100%;">

</div>

<div id="products-loader" class="products-loading" style="display:none;">

    <div class="products-loading-spinner">
        <div class="spinner-border" role="status"></div>
    </div>

    <div class="products-loading-text">
        <strong>პროდუქტები იტვირთება...</strong>
        <span>გთხოვთ დაელოდოთ</span>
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
                        $('.htmlDisplay').html('<h3 align=center class=text-danger><i class="fa fa-spin fa-spinner"></i> ინფორმაცია ვერ მოიძებნა!</h3>');
                    }
                },
                error: function () {
                    alert('შეცდომა, გაიმეორეთ მოქმედება.');
                }
            })
        })

        function sortChange() {
            let queryString = window.location.search;  // get url parameters
            let params = new URLSearchParams(queryString);  // create url search params object
            params.delete('sort_by');  // delete city parameter if it exists, in case you change the dropdown more then once
            params.append('sort_by', document.getElementById("sortby").value);
            // params.append('show_limit', document.getElementById("show_limit").value);
            document.location.href = "?" + params.toString(); // refresh the page with new url
        }

               var nextPageUrl = '/products_ajax'; // URL to fetch the next page
var loading = false; // Flag to prevent multiple simultaneous requests

$(document).ready(function() {
    loadPosts();

    $(window).scroll(function() {
        if(($(window).scrollTop() + $(window).height()) >= ($(document).height() - 2500) && !loading) {
            loadPosts();
        }
    });
});

function loadPosts() {

if (nextPageUrl && !loading) {

    loading = true;

    // SHOW LOADER
    $('#products-loader').stop(true, true).fadeIn(150);

    var categoryId = '{{ request()->category_id }}';
    var subCategories = {!! json_encode(request()->sub_categories) !!};

    $.ajax({

        url: nextPageUrl,

        method: 'GET',

        data:{

            'category_id': '{{ \request()->category_id }}',
            'sub_category_id': '{{ \request()->sub_category_id }}',
            'sub_categories': JSON.stringify(subCategories),
            'sort_by': '{{ \request()->sort_by }}',
            'price_min': '{{ \request()->price_min }}',
            'price_max': '{{ \request()->price_max }}',
            'title': '{{ \request()->title }}',
            'hot_offer': '{{ \request()->hot_offer }}'

        },

        success: function(response) {

            nextPageUrl = response.next_page_url;

            displayPosts(response.data);

            loading = false;

            // HIDE LOADER
            $('#products-loader').stop(true, true).fadeOut(150);

        },

        error: function(xhr, status, error) {

            console.error('Error loading posts:', error);

            loading = false;

            // HIDE LOADER
            $('#products-loader').stop(true, true).fadeOut(150);

        }

    });

}

}
function displayPosts(posts) {
    var postsContainer = $('#posts-container');

    posts.forEach(function(post) {
        let route = "{{ route('product.detail', [':id',':slug']) }}"
        route = route.replace(':id', post.id);
        route = route.replace(':slug', post.slug);
        var postHtml = `
           <div class="col-xl-3 col-md-6 col-6" style="margin-bottom:25px;">

     

        <div class="product-card">


          <button class="wishlist">

            <i class="bi bi-heart"></i>

          </button>

          <div class="product-image">

          <a href="${route}" >

         
            <img src="${post.get_thumb_image}" class="img-fluid">
            </a>
          </div>

          <div class="product-body">

            <small>

              კოდი: ${post.barcode}

            </small>

            <a href="${route}">

          
            <h4>

              ${post.title}

            </h4>
            </a>
            <div class="d-flex justify-content-between align-items-center">



          
            <div class="prices">

            <span >

              ${ post.sale_price }₾

</span>


${post.sale_price < post.price ? `
              <del>

                ${post.price.toFixed(2)}₾

              </del>
              ` : ''}

             

            </div>

            <button class="cart-btn add-to-cart-btn add-to-cart" data-id="${post.id}">

              <i class="bi bi-cart"></i>

              

            </button>
          </div>

          </div>

        </div>

      </div>
       
        `;

        postsContainer.append(postHtml);
    });
}


        $('.category_id').on("click", function(e, countryData) {
            let queryString = window.location.search;  // get url parameters
            let params = new URLSearchParams(queryString);
            params.delete('category_id');
            params.append('category_id', $(this).data('id'));
            console.log($(this).data('id'))
            let newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname + '?' + params.toString();

            // Update the URL without refreshing the page
            history.replaceState(null, '', newUrl);
            $('#posts-container').html('');
            $.ajax({
                url: '/products_ajax',
                method: 'GET',
                data:{
                    'category_id': $(this).data('id'),
                    'title': '{{ \request()->title }}',
                    'popular': '{{ \request()->popular }}',
                    'sort_by': '{{ \request()->sort_by }}',
                    'hot_offer': '{{ \request()->hot_offer }}',
                    'price_min': '{{ \request()->price_min }}',
                    'price_max': '{{ \request()->price_max }}'
                },
                success: function(response) {
                    nextPageUrl = response.next_page_url; // Update the next page URL
                    displayPosts(response.data,response.sub_category);
                    loading = false; // Reset loading flag after successful response
                    $('#total_products').html(response.products.total)
                },
                error: function(xhr, status, error) {
                    console.error('Error loading posts:', error);
                    loading = false; // Reset loading flag on error
                }
            });
        });

        $('#price_min').on("focusout", function(e, countryData) {
            let queryString = window.location.search;  // get url parameters
            let params = new URLSearchParams(queryString);
            params.delete('price_min');
            params.append('price_min', $(this).val());
            let newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname + '?' + params.toString();

            // Update the URL without refreshing the page
            history.replaceState(null, '', newUrl);
            $('#posts-container').html('');
            $.ajax({
                url: '/products_ajax',
                method: 'GET',
                data:{
                    'category_id': '{{ \request()->category_id }}',
                    'title': '{{ \request()->title }}',
                    'popular': '{{ \request()->popular }}',
                    'sort_by': '{{ \request()->sort_by }}',
                    'hot_offer': '{{ \request()->hot_offer }}',
                    'price_min': $('#price_min').val(),
                    'price_max': $('#price_max').val(),
                },
                success: function(response) {
                    nextPageUrl = response.next_page_url; // Update the next page URL
                    displayPosts(response.data,response.sub_category);
                    loading = false; // Reset loading flag after successful response
                    $('#total_products').html(response.products.total)
                },
                error: function(xhr, status, error) {
                    console.error('Error loading posts:', error);
                    loading = false; // Reset loading flag on error
                }
            });
        });

        $('#price_max').on("focusout", function(e, countryData) {
            let queryString = window.location.search;  // get url parameters
            let params = new URLSearchParams(queryString);
            params.delete('price_max');
            params.append('price_max', $(this).val());
            let newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname + '?' + params.toString();

            // Update the URL without refreshing the page
            history.replaceState(null, '', newUrl);
            $('#posts-container').html('');
            $.ajax({
                url: '/products_ajax',
                method: 'GET',
                data:{
                    'category_id': '{{ \request()->category_id }}',
                    'title': '{{ \request()->title }}',
                    'popular': '{{ \request()->popular }}',
                    'sort_by': '{{ \request()->sort_by }}',
                    'hot_offer': '{{ \request()->hot_offer }}',
                    'price_min': $('#price_min').val(),
                    'price_max': $('#price_max').val(),
                },
                success: function(response) {
                    nextPageUrl = response.next_page_url; // Update the next page URL
                    displayPosts(response.data,response.sub_category);
                    loading = false; // Reset loading flag after successful response
                    $('#total_products').html(response.products.total)
                },
                error: function(xhr, status, error) {
                    console.error('Error loading posts:', error);
                    loading = false; // Reset loading flag on error
                }
            });
        });
    </script>

<script>

$(function(){

// Collapse everything
$('.gt-filter-content').hide();

$('.gt-filter-title').click(function(){

    let parent=$(this).closest('.gt-filter-item');

    let content=parent.find('.gt-filter-content');

    if(parent.hasClass('active')){

        parent.removeClass('active');

        content.stop().slideUp(250);

    }else{

        $('.gt-filter-item').removeClass('active');

        $('.gt-filter-content').stop().slideUp(250);

        parent.addClass('active');

        content.stop().slideDown(250);

    }

});

});

</script>

@endpush
