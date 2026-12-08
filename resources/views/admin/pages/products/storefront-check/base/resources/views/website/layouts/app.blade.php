<!DOCTYPE html>
<html lang="ka_GE">

<head>

    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="apple-touch-icon" sizes="180x180" href="{{asset('/assets/favicon/apple-touch-icon.png')}}">
    <link rel="icon" type="image/png" sizes="32x32" href="{{asset('/assets/favicon/favicon-32x32.png')}}">
    <link rel="icon" type="image/png" sizes="16x16" href="{{asset('/assets/favicon/favicon-16x16.png')}}">
    <link rel="manifest" href="{{asset('/assets/favicon/site.webmanifest')}}">
    <meta name="msapplication-TileColor" content="#da532c">
    <meta name="theme-color" content="#ffffff">

    <meta name="apple-itunes-app" content="app-id=6738738009, app-argument=https://apps.apple.com/us/app/giftoy/id6738738009">
    <meta name="google-play-app" content="app-id=com.giftoy.app">


    @yield('metatags')



    <link rel="stylesheet" href="{{ asset('assets/css/app.min.css') }}?v={{ filemtime(public_path('assets/css/app.min.css')) }}" />
      <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">

  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css" />


  @include('website.helpers.css')
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-NMDSY6E7Z2"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-NMDSY6E7Z2');
</script>
</head>

<body>


@include('website.particials.header')
<main>



@yield('content')


<section class="aq-newsletter">

  <div class="container">

      <div class="aq-newsletter-wrapper">



          <div class="aq-newsletter-content">

              <h2 class="aq-newsletter-title">
გამოიწერეთ ჩვენი <span>სიახლეები</span>
              {{--
                  მიიღე <span>-10%</span>

                  შენს პირველ შეკვეთაზე
                  --}}
              </h2>

              <p class="aq-newsletter-text">

              გამოიწერეთ სიახლეები და პირველებმა მიიღეთ ინფორმაცია ახალი კოლექციებისა და სპეციალური შეთავაზებების შესახებ.

              </p>

          </div>



          <div class="aq-newsletter-form">

              <form id="aq-newsletter-form">

                  <div class="aq-newsletter-inner">

                      <input
                          type="email"
                          class="aq-newsletter-input"
                          placeholder="შეიყვანე ელ. ფოსტა..."
                          required>

                      <button
                          type="submit"
                          class="aq-newsletter-btn">

                          გამოწერა

                          <i class="bi bi-arrow-right"></i>

                      </button>

                  </div>

              </form>

              <p class="aq-newsletter-note">

                  <i class="bi bi-lock"></i>

                  შენი მონაცემები დაცულია. ნებისმიერ დროს შეძლებ გაუქმებას.

              </p>

          </div>

      </div>

  </div>

</section>

</main>
@include('website.particials.footer')

<button id="goTopBtn" class="go-top-btn" aria-label="Go to top">
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" viewBox="0 0 16 16">
      <path fill-rule="evenodd" d="M8 3.293l-6.646 6.647.708.707L8 4.707l5.938 5.94.708-.708z" />
    </svg>
  </button>
  <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
  <script src="{{ asset('assets/js/bootstrap.bundle.min.js') }}?v={{ filemtime(public_path('assets/js/bootstrap.bundle.min.js')) }}"></script>
  <script src="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
  <script src="{{ asset('assets/js/apps.min.js') }}?v={{ filemtime(public_path('assets/js/apps.min.js')) }}"></script>

@stack('js')








<link rel="stylesheet" href="{{ asset('assets/css/iziToast.min.css') }}?v={{ filemtime(public_path('assets/css/iziToast.min.css')) }}">
<script src="{{ asset('assets/js/iziToast.min.js') }}?v={{ filemtime(public_path('assets/js/iziToast.min.js')) }}"></script>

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
                    getCartData()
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
                $('.cart-count').html(response.cart_count);
                $('.cart-count1').html(response.cart_count);
                $('.cart-products').html(response.html);
                $('.total_cart_price').html(`${response.total_price}`)
                $('.discounted_price').html(`${response.discounted_price.toFixed(2)}`)
                $('.dsp-free-courier').toggleClass('d-none', parseFloat(response.original_total_price) <= 50);
            }
        });
    }
</script>


@include('website.helpers.javascript')

<script src="{{ asset('custom/wishlist.js') }}?v={{ filemtime(public_path('custom/wishlist.js')) }}"></script>


<div class="mobile-category-menu">

    <div class="mobile-category-header">

        <h4>

            კატეგორიები

        </h4>

        <button class="mobile-category-close">

            <i class="bi bi-x-lg"></i>

        </button>

    </div>

    <div class="mobile-category-body">

    @foreach($categories as $category)

<div class="mobile-category-item">

    @if($category->subCategories->count())

        <button class="mobile-category-toggle">

            <span>

                {{ $category->title }}

            </span>

            <i class="bi bi-chevron-down"></i>

        </button>

        <div class="mobile-subcategories">

            @foreach($category->subCategories as $sub)

                <a href="{{ route('products',[
                    'category_id'=>$sub->infinati_category_id
                ]) }}">

                    {{ $sub->title }}

                </a>

            @endforeach

            <a class="view-all"
               href="{{ route('products',[
                    'category_id'=>$category->infinati_category_id
               ]) }}">

                ყველა პროდუქტი →

            </a>

        </div>

    @else

        <a class="mobile-category-link"
           href="{{ route('products',[
                'category_id'=>$category->infinati_category_id
           ]) }}">

            <span>

                {{ $category->title }}

            </span>

        </a>

    @endif

</div>

@endforeach

    </div>

</div>

<div class="mobile-category-overlay"></div>

<script>

const mobileMenu=document.querySelector(".mobile-category-menu");

const overlay=document.querySelector(".mobile-category-overlay");

document.getElementById("mobileCategoriesBtn").onclick=function(e){

    e.preventDefault();

    mobileMenu.classList.add("active");

    overlay.classList.add("active");

};

function closeMobileCategories(){

    mobileMenu.classList.remove("active");

    overlay.classList.remove("active");

}

document.querySelector(".mobile-category-close").onclick=closeMobileCategories;

overlay.onclick=closeMobileCategories;

document.querySelectorAll(".mobile-category-toggle").forEach(function(btn){

    btn.onclick=function(){

        let parent=this.parentElement;

        let body=parent.querySelector(".mobile-subcategories");

        document.querySelectorAll(".mobile-category-item").forEach(function(item){

            if(item!==parent){

                item.classList.remove("active");

                $(item).find(".mobile-subcategories").slideUp(200);

            }

        });

        parent.classList.toggle("active");

        $(body).stop().slideToggle(200);

    };

});

</script>

<div class="giftoy-search-overlay"></div>

<style>
.giftoy-search-sheet .giftoy-search-header small { display:none; }
.giftoy-search-sheet .lookup-tools { display:flex; align-items:center; gap:.5rem; }
.lookup-tools .giftoy-search-box { flex:1; min-width:0; margin:0; }
.lookup-tools button { width:44px; height:44px; background:white; border:1px solid #dadada; border-radius:12px; }
.giftoy-search-sheet .lookup-filters { display:none; }
.giftoy-search-sheet .lookup-filters.open { display:block; }
.giftoy-search-sheet .giftoy-product { display:flex; align-items:center; gap:12px; padding:12px 0; margin:0; border:0; border-bottom:1px solid #eee; box-shadow:none; border-radius:0; }
.giftoy-search-sheet .giftoy-product-image img { width:72px; height:72px; object-fit:contain; }
.giftoy-search-sheet .giftoy-product-info { min-width:0; flex:1; }
.giftoy-search-sheet .giftoy-product-info h5 { font-weight:600; font-family:inherit; font-size:1.1rem; line-height:1.45; }
.giftoy-search-sheet #mobileSearchResults:empty { display:none; }
@media(min-width:768px) {
 .giftoy-search-sheet.active { display:block; position:fixed; left:50%; top:50%; right:auto; bottom:auto; transform:translate(-50%,-50%); width:min(94vw,1050px); height:auto; max-height:85vh; overflow:auto; border-radius:20px; }
 .giftoy-search-sheet .giftoy-search-body { display:grid; grid-template-columns:minmax(160px,22%) minmax(0,1fr); gap:20px; }
 .lookup-tools { grid-column:1/-1; }
 .lookup-tools button,.giftoy-search-sheet .giftoy-sheet-handle { display:none; }
 .giftoy-search-sheet .lookup-filters { display:block; }
 .giftoy-search-sheet #mobileSearchResults { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); align-content:start; gap:14px; }
 #mobileSearchResults .mobile-show-all,#mobileSearchResults .giftoy-empty { grid-column:1/-1; }
 .giftoy-search-sheet .giftoy-product { display:block; }
 .giftoy-search-sheet .giftoy-product-image { width:100%; height:auto; }
 .giftoy-search-sheet .giftoy-product-image img { width:100%; height:auto; aspect-ratio:1; }
}
</style>
<div class="giftoy-search-sheet" role="dialog" aria-modal="true" aria-labelledby="giftoySearchHeading">

    <div class="giftoy-sheet-handle"></div>

    <div class="giftoy-search-header">

        <div>

            <h4 id="giftoySearchHeading">

                პროდუქტის ძიება

            </h4>

            <small>

                მოძებნეთ სასურველი პროდუქტი

            </small>

        </div>

        <button
            id="closeGiftoySearch" aria-label="ძიების დახურვა">

            <i class="bi bi-x-lg"></i>

        </button>

    </div>

    <div class="giftoy-search-body">

        <!-- search input -->

        <div class="lookup-tools"><div class="giftoy-search-box">

            <i class="bi bi-search"></i>

            <input
                id="mobileSearchInput" aria-label="პროდუქტის ძიება"
                type="text"
                placeholder="პროდუქტის სახელი...">

        </div>

        <button type="button" id="lookupToggle" aria-controls="lookupFilters" aria-expanded="false" aria-label="ფილტრები"><i class="bi bi-sliders"></i></button></div>
<div id="lookupFilters" class="lookup-filters">

        <div class="giftoy-field">

            <label for="mobileCategory">

                კატეგორია

            </label>

            <select
                id="mobileCategory"
                class="form-select">

                <option value="">

                    ყველა კატეგორია

                </option>

                @foreach($categories as $category)

                    <option
                        value="{{ $category->infinati_category_id }}">

                        {{ $category->title }}

                    </option>

                    @foreach($category->subCategories as $sub)

                        <option
                            value="{{ $sub->infinati_category_id }}">

                            └ {{ $sub->title }}

                        </option>

                    @endforeach

                @endforeach

            </select>

        </div>

        <!-- price -->

        <div class="giftoy-field">

            <label>

                ფასი

            </label>

            <div class="giftoy-price">

                <input
                    id="mobilePriceMin" aria-label="მინიმალური ფასი" min="0"
                    class="form-control"
                    type="number"
                    placeholder="მინ">

                <span>

                    —

                </span>

                <input
                    id="mobilePriceMax" aria-label="მაქსიმალური ფასი" min="0"
                    class="form-control"
                    type="number"
                    placeholder="მაქს">

            </div>

        </div>

        <!-- buttons -->

        <div class="giftoy-buttons">

            

            <button
                id="mobileSearchReset"
                class="btn btn-light">

                გასუფთავება

            </button>

        </div>

        </div><div id="mobileSearchResults" aria-live="polite"></div>

    </div>

</div>

<script>

$(function(){

const sheet = $(".giftoy-search-sheet");

const overlay = $(".giftoy-search-overlay");

$(document).on("click",".mobile-search-btn, .search-wrapper .search-btn, .search-wrapper .product_name",function(e){


    e.preventDefault();

    if ($(this).closest(".search-wrapper").length) {
        $("#mobileSearchInput").val($(".search-wrapper .product_name").val());
        scheduleLookup(0);
    }
    sheet.addClass("active");

    overlay.addClass("active");

    $("body").css({

        overflow:"hidden"

    });

    setTimeout(function(){

        $("#mobileSearchInput").focus();

    },350);

});

function closeSearch(){

    sheet.removeClass("active");

    overlay.removeClass("active");

    $("body").css({

        overflow:""

    });

}

$("#closeGiftoySearch").click(closeSearch);

overlay.click(closeSearch);
$(document).on("keydown", e => { if (e.key === "Escape" && sheet.hasClass("active")) closeSearch(); });

});
$("#mobileSearchReset").click(function(){

$("#mobileSearchInput").val("");

$("#mobileCategory").val("");

$("#mobilePriceMin").val("");

$("#mobilePriceMax").val("");

cancelLookup();
$("#mobileSearchResults").empty();

});
function mobileLoading(){

$("#mobileSearchResults").html(`

    <div class="text-center py-5">

        <div class="spinner-border text-warning"></div>

        <h6 class="mt-3">

            მიმდინარეობს ძიება...

        </h6>

    </div>

`);

}
let lookupTimer, lookupRequest, lookupVersion = 0;
function cancelLookup() {
    clearTimeout(lookupTimer);
    lookupVersion++;
    if (lookupRequest) lookupRequest.abort();
}
function scheduleLookup(delay = 240) {
    cancelLookup();
    const version = lookupVersion;
    const data = {title: $('#mobileSearchInput').val().trim(), category_id: $('#mobileCategory').val(), price_min: $('#mobilePriceMin').val(), price_max: $('#mobilePriceMax').val()};
    if (!Object.values(data).some(Boolean)) { $('#mobileSearchResults').empty(); return; }
    lookupTimer = setTimeout(function () {
        mobileLoading();
        lookupRequest = $.get("{{ url('products_ajax') }}", data).done(function (response) {
            if (version === lookupVersion) renderMobileProducts(response.data);
        }).fail(function (_, reason) {
            if (reason !== 'abort' && version === lookupVersion) $('#mobileSearchResults').text('ძიება ვერ შესრულდა. სცადეთ ხელახლა.');
        });
    }, delay);
}
$('#mobileSearchInput,#mobilePriceMin,#mobilePriceMax').on('input', () => scheduleLookup());
$('#mobileCategory').on('change', () => scheduleLookup(0));
$('#mobileSearchInput').on('keydown', e => { if (e.key === 'Enter') scheduleLookup(0); });
$('#lookupToggle').on('click', function () {
    const open = $('#lookupFilters').toggleClass('open').hasClass('open');
    $(this).attr('aria-expanded', String(open));
});

function searchHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[ch]);
}
function renderMobileProducts(products){

let html = "";

// CURRENT SEARCH VALUES
let title = $("#mobileSearchInput").val().trim();
let category = $("#mobileCategory").val();
let priceMin = $("#mobilePriceMin").val();
let priceMax = $("#mobilePriceMax").val();


// FULL PRODUCTS PAGE URL
let params = new URLSearchParams();

if(title){
    params.append("title", title);
}

if(category){
    params.append("category_id", category);
}

if(priceMin){
    params.append("price_min", priceMin);
}

if(priceMax){
    params.append("price_max", priceMax);
}

let showAllUrl = "{{ route('products') }}";

if(params.toString()){
    showAllUrl += "?" + params.toString();
}


// SHOW ALL BUTTON
if(products.length > 0){

    html += `

        <div class="mobile-show-all">

            <a href="${showAllUrl}"
               class="mobile-show-all-btn">

                <span>
                    ყველა შედეგის ნახვა
                </span>

                <i class="bi bi-arrow-right"></i>

            </a>

        </div>

    `;

}


// PRODUCTS
products.forEach(function(product){

    let route = "{{ route('product.detail',[':id',':slug']) }}";

    route = route.replace(":id", encodeURIComponent(product.id));
    route = route.replace(":slug", encodeURIComponent(product.slug));

    html += `

        <div class="giftoy-product">

            <div class="giftoy-product-image">

                <a href="${route}">

                    <img alt="${searchHtml(product.title)}" src="${searchHtml(product.get_thumb_image)}">

                </a>

            </div>


            <div class="giftoy-product-info">

                <small>
                    კოდი ${searchHtml(product.barcode)}
                </small>

                <h5>
                    ${searchHtml(product.title)}
                </h5>


                <div class="giftoy-product-bottom">

                    <div>

                        <div class="price">
                            ${searchHtml(product.sale_price)}₾
                        </div>

                        ${
                            product.sale_price < product.price
                            ?
                            `<del>${Number(product.price).toFixed(2)}₾</del>`
                            :
                            ""
                        }

                    </div>


                    <button
                        aria-label="კალათაში დამატება" class="giftoy-cart add-to-cart"
                        data-id="${searchHtml(product.id)}">

                        <i class="bi bi-cart"></i>

                    </button>

                </div>

            </div>

        </div>

    `;

});


// EMPTY
if(products.length === 0){

    html = `

        <div class="giftoy-empty">

            <i class="bi bi-search"></i>

            <h5>
                პროდუქტი ვერ მოიძებნა
            </h5>

        </div>

    `;

}


$("#mobileSearchResults").html(html);

}

</script>

@auth

<div class="giftoy-account-overlay"></div>

<div class="giftoy-account-sheet">

    <div class="giftoy-sheet-handle"></div>

    <div class="giftoy-account-header">

        <div class="giftoy-avatar">

            {{ strtoupper(substr(currentUser()->full_name,0,1)) }}

        </div>

        <div>

            <h4>

                {{ currentUser()->full_name }}

            </h4>

            <small>

                {{ currentUser()->email }}

            </small>

        </div>

        <button id="closeAccountSheet">

            <i class="bi bi-x-lg"></i>

        </button>

    </div>

    <div class="giftoy-account-menu">


    @if(!currentUser()->hasRole('მომხმარებელი') && !currentUser()->hasRole('საბითუმო'))




  <a href="{{ route('admin.dashboard') }}">

<i class="bi bi-bag"></i>

<span>

სამართავი პანელი

</span>


</a>




@endif




        <a href="{{ route('user.dashboard') }}">

            <i class="bi bi-bag"></i>

            <span>

                შეკვეთები

            </span>

            <strong>

                {{ currentUser()->orders()->count() }}

            </strong>

        </a>

        <a href="{{ route('user.profile') }}">

            <i class="bi bi-person"></i>

            <span>

                პროფილი

            </span>

        </a>

        <a href="{{ route('user.change.password') }}">

            <i class="bi bi-lock"></i>

            <span>

                პაროლის შეცვლა

            </span>

        </a>

        <a href="{{ route('user.invited.users') }}">

            <i class="bi bi-gift"></i>

            <span>

                მოიწვიე მეგობარი

            </span>

        </a>

        <a href="/branches">

            <i class="bi bi-geo-alt"></i>

            <span>

                ფილიალები

            </span>

        </a>

        <a href="/contact">

            <i class="bi bi-headset"></i>

            <span>

                დახმარება

            </span>

        </a>

        <a href="#"

           onclick="event.preventDefault();document.getElementById('logout-form').submit();">

            <i class="bi bi-box-arrow-right text-danger"></i>

            <span class="text-danger">

                გასვლა

            </span>

        </a>

    </div>

    <form
        id="logout-form"
        action="{{ route('logout') }}"
        method="POST"
        class="d-none">

        @csrf

    </form>

</div>

@endauth

<script>

$(function(){

$("#mobileAccountBtn").click(function(e){

    e.preventDefault();

    $(".giftoy-account-sheet").addClass("active");

    $(".giftoy-account-overlay").addClass("active");

    $("body").css("overflow","hidden");

});

function closeAccount(){

    $(".giftoy-account-sheet").removeClass("active");

    $(".giftoy-account-overlay").removeClass("active");

    $("body").css("overflow","");

}

$("#closeAccountSheet").click(closeAccount);

$(".giftoy-account-overlay").click(closeAccount);

});
</script>


<script>window.GIFTOY_CHAT_API = "https://giftoy-admin.nebulahub.ai";</script>
<script src="https://giftoy-admin.nebulahub.ai/widget.js"></script>
<style>
    #giftoy-chat-bubble {
        bottom:100px!important;
    }
    @media (max-width: 600px) {
    #giftoy-chat-bubble {
        bottom: 100px!important;
        right: 20px;
    } }
    #giftoy-chat-bubble {
        z-index: 999;
    }
    #giftoy-attention {
        bottom: 100px;
        z-index: 999;
    }
</style>


@include('website.layouts.catalog-hints')
</body>

</html>