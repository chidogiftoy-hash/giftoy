@extends('website.layouts.app')
@section('metatags')


<title>{{ $product->title }}</title>
<meta name="title" content="{{ $product->title }}" />
<meta name="description" content="{{ $product->category->title ?? '' }}, {{ $product->title }}" />


<meta property="og:type" content="website" />
<meta property="og:url" content="{{url()->current()}}" />
<meta property="og:title" content="{{ $product->title }}" />
<meta property="og:description" content="{{ $product->category->title ?? '' }}, {{ $product->title }}" />
<meta property="og:image" content="https://giftoy.ge{{ $product->get_image }}" />


<meta property="twitter:card" content="summary_large_image" />
<meta property="twitter:url" content="{{url()->current()}}" />
<meta property="twitter:title" content="{{ $product->title }}" />
<meta property="twitter:description" content="{{ $product->category->title ?? '' }}, {{ $product->title }}" />
<meta property="twitter:image" content="https://giftoy.ge{{ $product->get_image }}" />

    <style>
        .star-rating-rev .star {
            font-size: 20px;
            color: gray;
            cursor: pointer;
            transition: color 0.2s;
        }

        .star-rating-rev .star.hover,
        .star-rating-rev .star.selected {
            color: gold;
        }
    </style>

@endsection
@section('content')

<style>
    .product-card {
      margin-bottom: 18px;
    }
    .cart-btn {
      margin-left: 15px;
    }

    .descriptions-short{
    max-height:120px;
    overflow:hidden;
    position:relative;
    transition:max-height .4s ease;
}

.descriptions-short::after{
    content:"";
    position:absolute;
    left:0;
    right:0;
    bottom:0;
    height:80px;
    background:linear-gradient(to bottom, rgba(255,255,255,0), #fff);
    pointer-events:none;
}

.descriptions-short.expanded{
    max-height:5000px;
}

.descriptions-short.expanded::after{
    display:none;
}
.descriptions-short {
    margin-top: 20px;
}
.descriptions-short * {
    font-family: 'FiraGO', sans-serif;
    font-feature-settings: 'case' off;
    letter-spacing: 0;
    font-size: 14px;
    color: #6d667c;
}
.descriptions-short ul li {
    font-family: 'FiraGO', sans-serif;
    font-feature-settings: 'case' off;
    letter-spacing: 0;
    font-size: 14px;
    color: #6d667c;
}
.descriptions-short a {
    font-family: 'FiraGO'!important;
    font-feature-settings: 'case' off!important;
    letter-spacing: 0!important;
    font-size: 14px;
    color: #6d667c!important;
}
.descriptions-short h1,
.descriptions-short h2,
.descriptions-short h3,
.descriptions-short h4,
.descriptions-short h5,
.descriptions-short h6 {
    font-family: 'FiraGO', sans-serif;
    font-feature-settings: 'case' off;
    letter-spacing: 0;
    font-size: 14px;
    color: #6d667c;
}

#productDescription {
    background: #fff;
    border: 0;
    color: #34184e;
    font-size: 14px;
}
#toggleDescription {
    background: #fff;
    border: 0;
    color: #34184e;
    font-size: 14px;
}

#mainImage{

transition:.25s;

width:100%;

height:620px;

object-fit:contain;

}

.gt-thumb{

cursor:pointer;

transition:.25s;

}

.gt-thumb.active{

border:2px solid #ff7300;

}

.gt-thumb:hover{

transform:translateY(-3px);

}

.gt-gallery button{

transition:.25s;

}

.gt-gallery button:hover{

transform:scale(1.08);

}
.gt-gallery-actions {
    z-index: 1000;
}

.gt-gallery-thumbs{

max-height:500px;

overflow-y:auto;

overflow-x:hidden;
scrollbar-width:thin;
scrollbar-color:#ff7300 #f4f4f4;
}
.gt-gallery-thumbs::-webkit-scrollbar-track{

background:#f5f5f5;

border-radius:20px;

}

.gt-gallery-thumbs::-webkit-scrollbar-thumb{

background:linear-gradient(
    180deg,
    #ff9f43,
    #ff7300
);

border-radius:20px;

border:2px solid #f5f5f5;

}

.gt-gallery-thumbs::-webkit-scrollbar-thumb:hover{

background:linear-gradient(
    180deg,
    #ff7300,
    #ff5e00
);

}

.gt-gallery-thumbs::-webkit-scrollbar{

width:8px;

}
.gt-gallery-thumbs {
    max-height: 732px;
}

@media (max-width: 600px) {

    .gt-gallery-thumbs {
        display: none;
    }
    #mainImage {
        height: 220px;
    }
    .gt-gallery {
        padding: 10px;
    }
    .add-to-cart {
        padding-top: 20px;
        padding-bottom: 20px;
    }

    .gt-gallery-actions button {
    width: 32px;
    height: 32px;
    }
    .gt-gallery-prev, .gt-gallery-next {
    position: absolute;
    bottom: 30px;
    width: 30px;
    height: 30px;
    }
    .gt-gallery-count {
    position: absolute;
    bottom: 10px;
    left: 50%;
    transform: translateX(-50%);
    background: #4d2368;
    color: #fff;
    padding: 5px 15px;
    border-radius: 40px;
    font-weight: 700;
    font-size: 10px;
}
}
  </style>


<section class="aq-category-hero">

<div class="container">

    <nav class="aq-breadcrumb">

        <a href="/">მთავარი</a>

        <span>/</span>

        <a href="/products">{{ $product->category->title ?? '' }}</a>

        <span>/</span>

        <strong>{{ $product->title }}</strong>

    </nav>





</div>

</section>

@php
    $reviews = $product->product_reviews;

    $reviewsCount = $reviews->count();

    $averageRating = $reviewsCount > 0
        ? round($reviews->avg('rating'), 1)
        : 0;

    $ratingStatistics = [];

    for ($rating = 5; $rating >= 1; $rating--) {
        $ratingCount = $reviews
            ->where('rating', $rating)
            ->count();

        $ratingPercent = $reviewsCount > 0
            ? round(($ratingCount / $reviewsCount) * 100)
            : 0;

        $ratingStatistics[$rating] = [
            'count' => $ratingCount,
            'percent' => $ratingPercent,
        ];
    }
@endphp

<style>
  .aq-category-hero {
  padding: 15px 0 10px;
}
</style>


<section class="gt-product-page" style="padding-bottom: 50px;">

  <div class="container">

      <div class="row g-5">



          <div class="col-xl-7">

              <div class="row">



                  <div class="col-auto">

                      <div class="gt-gallery-thumbs">
                      @foreach($product->images as $image)

                        <div class="gt-thumb {{ $loop->first ? 'active' : '' }}">
                            <img src="{{ asset($image->url) }}" alt="">
                        </div>

                        @endforeach


                      </div>

                  </div>



                  <div class="col">

                      <div class="gt-gallery">

                      {{--
                          <div class="gt-badges">

                              <span class="gt-badge-sale">
                                  ბესტსელერი
                              </span>

                              <span class="gt-badge-stock">
                                  ახალი
                              </span>

                          </div>

                          --}}

                          <div class="gt-gallery-actions">

                              <button>
                                  <i class="bi bi-share"></i>
                              </button>

                              <button>
                                  <i class="bi bi-arrows-fullscreen"></i>
                              </button>

                          </div>


                          <a id="mainImageLink"
   href="{{ $product->images->isNotEmpty() ? asset($product->images->first()->url) : $product->get_image }}"
   data-fancybox="product-gallery">

    <img
        id="mainImage"
        src="{{ $product->images->isNotEmpty() ? asset($product->images->first()->url) : $product->get_image }}"
        class="img-fluid"
        alt="">

</a>

                          <button class="gt-gallery-prev">
                              <i class="bi bi-chevron-left"></i>
                          </button>

                          <button class="gt-gallery-next">
                              <i class="bi bi-chevron-right"></i>
                          </button>

                          <div class="gt-gallery-count">

<span id="currentImage">01</span> /
{{ str_pad($product->images->count() ?: 1, 2, '0', STR_PAD_LEFT) }}

</div>

                      </div>

                  </div>


                  <div class="d-none">

@foreach($product->images->skip(1) as $image)

    <a
        href="{{ asset($image->url) }}"
        data-fancybox="product-gallery">

        <img src="{{ asset($image->url) }}" alt="">

    </a>

@endforeach

</div>


              </div>

          </div>



          <div class="col-xl-5">

              <div class="gt-product-info">

                  <div class="gt-category">

                      <div class="gt-cats">


                   <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <g clip-path="url(#clip0_421_604)">
                          <path d="M1.5 4.5L6 1L10.5 4.5V10C10.5 10.2652 10.3946 10.5196 10.2071 10.7071C10.0196 10.8946 9.76522 11 9.5 11H2.5C2.23478 11 1.98043 10.8946 1.79289 10.7071C1.60536 10.5196 1.5 10.2652 1.5 10V4.5Z" stroke="#451952" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
                          </g>
                          <defs>
                          <clipPath id="clip0_421_604">
                          <rect width="12" height="12" fill="white"/>
                          </clipPath>
                          </defs>
                          </svg>

                          {{ $product->category->title ?? '' }}
                  </div>
                      <span>

                          კოდი: {{ $product->barcode }}

                      </span>

                  </div>

                  <h1>

                  {{ $product->title }}

                  </h1>


                  <div class="descriptions-short" id="productDescription">
    {!! $product->description !!}
</div>


<div class="text-center mt-3">
    <button  id="toggleDescription">
        მეტის ნახვა
    </button>
</div>

                  <div class="gt-prices">

                      <span class="new-price">

                      {{ $product->sale_price }} ₾

                      </span>
                      @if($product->sale_price < $product->price)
                      <span class="old-price">

                      {{ number_format($product->price,2) }}₾

                      </span>

                      <span class="discount">

                      -{{ number_format(100 - $product->sale_price / $product->price * 100,0) }}%

                      </span>

                      @endif

                  </div>

                  <div class="gt-installment">



                      💰 თქვენ ზოგავთ  <strong>

                          {{ $product->price - $product->sale_price }}₾-ს,

                      </strong> აქცია მოქმედებს შეზღუდული დროით.

                  </div>

                  <div class="gt-cart-row">

    <div class="gt-qty">

        <button type="button"
                class="button-minus minus btn-decrement"
                data-field="quantity">

            <i class="bi bi-dash"></i>

        </button>

        <input type="number"
               name="quantity"
               class="quantity-field"
               value="1"
               min="1"
               max="10"
               step="1">

        <button type="button"
                class="button-plus plus btn-increment"
                data-field="quantity">

            <i class="bi bi-plus"></i>

        </button>

    </div>

    <button type="button"
            class="gt-add-cart add-to-cart"
            data-id="{{ $product->id }}">

        <i class="bi bi-cart"></i>

        კალათაში დამატება

    </button>

</div>

                  <div class="row g-3 mt-2">

                      <div class="col-6">

                          <button class="gt-buy-now w-100 add-to-cart" data-id="{{ $product->id }}">
                              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <g clip-path="url(#clip0_421_631)">
                                  <path d="M9.75 1.5L2.25 10.5H9L8.25 16.5L15.75 7.5H9L9.75 1.5Z" stroke="white" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round"/>
                                  </g>
                                  <defs>
                                  <clipPath id="clip0_421_631">
                                  <rect width="18" height="18" fill="white"/>
                                  </clipPath>
                                  </defs>
                                  </svg>

                              ახლავე ყიდვა

                          </button>

                      </div>

                      <div class="col-6">

                          <button class="gt-pickup w-100">
                              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <g clip-path="url(#clip0_421_635)">
                                  <path d="M15.75 7.5C15.75 12.75 9 17.25 9 17.25C9 17.25 2.25 12.75 2.25 7.5C2.25 5.70979 2.96116 3.9929 4.22703 2.72703C5.4929 1.46116 7.20979 0.75 9 0.75C10.7902 0.75 12.5071 1.46116 13.773 2.72703C15.0388 3.9929 15.75 5.70979 15.75 7.5Z" stroke="#36154A" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round"/>
                                  <path d="M9 9.75C10.2426 9.75 11.25 8.74264 11.25 7.5C11.25 6.25736 10.2426 5.25 9 5.25C7.75736 5.25 6.75 6.25736 6.75 7.5C6.75 8.74264 7.75736 9.75 9 9.75Z" stroke="#36154A" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round"/>
                                  </g>
                                  <defs>
                                  <clipPath id="clip0_421_635">
                                  <rect width="18" height="18" fill="white"/>
                                  </clipPath>
                                  </defs>
                                  </svg>

                              სად ვიყიდოთ

                          </button>

                      </div>

                  </div>

                  <div class="gt-bottom">

                      <div class="gt-rating">

                          @for ($i = 1; $i <= 5; $i++)
                              <span class="{{ $i <= round($averageRating) ? 'active' : 'inactive' }}">
                            ★
                        </span>
                          @endfor

                          <strong>

                              {{ number_format($averageRating, 1) }}

                          </strong>

                          <span>

                              ({{ $reviewsCount }} შეფასება)

                          </span>

                      </div>

                      <div class="gt-stock">

                          ●

                          მარაგშია

                      </div>

                  </div>
                  {{-- 
                  <h3>@lang('documentation')</h3>



                  <div class="pdf-box">
                      <ul class="pdf-list">
                          @foreach($product->files()->orderBy('file','desc')->get() as $file)
                              <li>
                                  <a href="{{ route('download.file',$file->id) }}"
                                     class="pdf-link"
                                     target="_blank">

                                      <i class="fas fa-file-pdf"></i>
                                      <span style="color:#555;">
                    {{ $file->translated_title }}
                </span>

                                  </a>
                              </li>
                          @endforeach
                      </ul>
                  </div>

                  --}}
              </div>

          </div>

      </div>

  </div>

</section>

@if($averageRating > 0)
<section class="gt-reviews-section py-5">

  <div class="container">

      <h2 class="gt-section-title">
          შეფასებები
      </h2>



      <div class="gt-review-summary">

          <div class="row align-items-center">

              <div class="col-xl-2">

                  <div class="gt-review-score">

                      <h1>{{ number_format($averageRating, 1) }}</h1>

                      <div class="gt-stars">

                          @for ($i = 1; $i <= 5; $i++)
                              <span class="{{ $i <= round($averageRating) ? 'active' : 'inactive' }}">
                            ★
                        </span>
                          @endfor

                      </div>

                      <span>

                          {{ $reviewsCount }} შეფასება

                      </span>

                  </div>

              </div>

              <div class="col-xl-10">

                  <div class="gt-rating-bars">

                      @foreach ($ratingStatistics as $rating => $statistic)

                          <div class="gt-rating-row">

                              <span>{{ $rating }}</span>

                              <div class="gt-progress">
                                  <div
                                          class="gt-progress-fill"
                                          style="width: {{ $statistic['percent'] }}%;">
                                  </div>
                              </div>

                              <strong>
                                  {{ $statistic['percent'] }}%
                              </strong>

                          </div>

                      @endforeach

                  </div>

              </div>

          </div>

          {{--
          <div class="gt-success-review">

              <i class="bi bi-check-circle-fill"></i>

              პროდუქტი დაემატა კალათაში

          </div>

          --}}
      </div>
      @if(\request()->order_id && Auth::check())
          <div class="d-flex align-items-center justify-content-between mb-4 pb-2 pb-sm-4">
              <a href="#modal-review" data-bs-toggle="modal" class="btn btn-primary">@lang('add_reviews')</a>

          </div>

          <div class="modal fade" id="modal-review" tabindex="-1">
              <div class="modal-dialog modal-dialog-centered" role="document">
                  <div class="modal-content border-0">
                      <div class="modal-header border-0 pb-0 px-md-5 px-4 d-block position-relative">
                          <h3 class="modal-title mt-4 mb-0 text-center">@lang('leave_reviews')</h3>
                          <button type="button" class="btn-close position-absolute" style="top: 1.5rem; right: 1.5rem;" data-bs-dismiss="modal" aria-label="Close"></button>
                      </div>
                      <div class="modal-body px-md-5 px-4">


                          <form class="needs-validation" method="POST" novalidate action="{{ route('product.review') }}">
                              @csrf
                              <input hidden name="product_id" value="{{ $product->id }}">
                              <input type="hidden" name="rating" class="rating-input" value="0">
                              <div class="container">
                                  <label for="review-rating" class="form-label-lg">@lang('choose_rating')</label>
                                  <div class="star-rating-rev">
                                      <span class="star" data-value="1">&#9733;</span>
                                      <span class="star" data-value="2">&#9733;</span>
                                      <span class="star" data-value="3">&#9733;</span>
                                      <span class="star" data-value="4">&#9733;</span>
                                      <span class="star" data-value="5">&#9733;</span>
                                  </div>

                                  <div  style="    font-size: 13px;">
                                      <strong>თქვენი შეფასება:</strong> <span class="rating-value">0</span>/5
                                  </div>



                              </div>
                              {{---
                                              <div class="mb-4">
                                                <label for="review-rating" class="form-label-lg">@lang('choose_rating')</label>
                                                <select id="review-rating" name="rating" required class="form-control form-select bg-image-0">
                                                  <option value="">@lang('stars')</option>
                                                  @for($i=1; $i<=5; $i++)
                                                  <option value="{{ $i }}">{{ $i }} @lang('stars')</option>
                                                  @endfor
                                                </select>
                                              </div>
                                              ---}}
                              <div class="mb-4">
                                  <label for="review-text" class="form-label-lg">@lang('reviews')</label>
                                  <textarea class="form-control" name="comment" id="review-text" rows="3" placeholder="@lang('reviews_text')" required></textarea>
                                  <div class="invalid-feedback">@lang('please_leave_review').</div>
                              </div>
                              <div class="mb-4 pt-2">
                                  <button type="submit" class="btn d-block w-100 btn-primary">@lang('adss__ads')</button>
                              </div>
                          </form>
                      </div>
                  </div>
              </div>
          </div>

      @endif
      <!-- Reviews -->

      <div class="row g-4 mt-2">

          <!-- Review -->
          @foreach($product->product_reviews as $productReview)
          <div class="col-lg-6">

              <div class="gt-review-card">

                  <div class="gt-review-head">

                      <div class="gt-avatar">

                          {{ mb_substr($productReview->user->name, 0, 1, 'UTF-8') }}

                      </div>

                      <div>

                          <h5>

                              {{ $productReview->user->name ?? 'სახელი გვარი' }}

                          </h5>

                          <small>

                              {{ $productReview->created_at->format('d.m.Y H:i') }}

                          </small>

                      </div>

                  </div>

                  <div class="gt-review-stars">

                      @for ($i = 1; $i <= $productReview->rating; $i++)
                          ★
                      @endfor
                  </div>

                  <p>{{ $productReview->comment ?? '-' }}</p>

{{--                  <div class="gt-review-gallery">--}}

{{--                      <img src="https://placehold.co/90x90">--}}

{{--                      <img src="https://placehold.co/90x90">--}}

{{--                  </div>--}}

                  <div class="gt-review-verified">

                      <i class="bi bi-check-lg"></i>

                      დადასტურებული შეფასება

                  </div>

              </div>

          </div>
          @endforeach
          <!-- Review -->


      </div>

      <div class="text-center mt-5">

      {{--
          <button class="gt-load-more">

              მეტის ჩატვირთვა

          </button>
          --}}
      </div>

  </div>

</section>
@endif

<section class="flash-sale py-5" style="background-color: #fff;">

  <div class="container">


    <div class="d-flex align-items-center justify-content-between mb-5 flex-wrap">

      <div class="d-flex align-items-center flex-wrap">

        <h2 class="flash-title me-5">
          მსგავსი პროდუქცია
        </h2>



      </div>

      <div class="flash-actions d-flex align-items-center">



        <button class="slider-btn flash-prev">

          <i class="bi bi-chevron-left"></i>

        </button>

        <button class="slider-btn flash-next">

          <i class="bi bi-chevron-right"></i>

        </button>

      </div>

    </div>



    <div class="swiper flashSwiper">

      <div class="swiper-wrapper">





      @foreach($relationProducts as $relationProduct)
      <div class="swiper-slide">

<div class="product-card">

  <span class="discount">-{{ number_format(100 - $relationProduct->sale_price / $relationProduct->price * 100,0) }}%</span>

  <button class="wishlist {{ $relationProduct->is_favorite ? 'remove-from-wishlist' : 'add-to-wishlist' }}" data-id="{{ $relationProduct->id }}">

                  <i class="{{ $relationProduct->is_favorite ? 'bi bi-heart-fill' : 'bi bi-heart' }}"></i>

                </button>

  <div class="product-image">

  <a href="{{ route('product.detail',['id' => $relationProduct->id,'slug' => $relationProduct->slug]) }}" >


    <img src="{{ $relationProduct->get_thumb_image }}" class="img-fluid">
    </a>
  </div>

  <div class="product-body">

    <small>

      კოდი: {{ $relationProduct->barcode }}

    </small>

    <a href="{{ route('product.detail',['id' => $relationProduct->id,'slug' => $relationProduct->slug]) }}">


    <h4>

    {{ $relationProduct->title }}

    </h4>
    </a>
    <div class="d-flex justify-content-between align-items-center">




    <div class="prices">

    <span >

{{ number_format($relationProduct->sale_price,2) }}₾

</span>


    @if($relationProduct->sale_price < $relationProduct->price)
      <del>

      {{ $relationProduct->price }}₾

      </del>
      @endif



    </div>

    <button class="cart-btn add-to-cart-btn add-to-cart" data-id="{{ $relationProduct->id }}">

      <i class="bi bi-cart"></i>



    </button>
  </div>

  </div>

</div>

</div>

        @endforeach

        <!-- უბრალოდ დააკოპირე იმდენჯერ რამდენიც გინდა -->

      </div>

    </div>

  </div>

</section>


@endsection
@push('js')
    <script>
        function saveProductFavorite() {
            let savedStatus = $('#savedStatus').html();
            let action;
            if (savedStatus == 'ამოშლა') {
                action = 1;
            } else {
                action = 0;
            }
            $.ajax({
                url: '{{ route('save.product.favorite') }}',
                type: "POST",
                data: {
                    '_token': '{{ csrf_token() }}',
                    'car_id': {{ $product->id }},
                    'action': action
                },
                dataType: "JSON",
                success: function (data) {
                    if (data.status == 1) {
                        if (data.action == 1) {
                            $('#savedStatus').html('შენახვა');
                        } else {
                            $('#savedStatus').html('ამოშლა');
                        }
                        $('#count_favorites').html(`(${data.favorites})`)
                    }

                }
            });

        }

        $(document.body).on('click', '.add-to-cart', function () {
            let id = $(this).data('id');

            $.ajax({
                url: "{{ route('add-to-cart') }}",
                method: "POST",
                data: {
                    _token: '{{ csrf_token() }}',
                    'product_id': id,
                    'quantity': $('.quantity-field').val()
                },
                success: function (response) {
                    if (response.status == 0) {
                        $('#cart_count').html(response.cart_count);
                        $('#cart_count_mobile').html(response.cart_count);
                        notify('success', response.message);
                        getCartData()
                    }else if (response.status == 1){
                        notify('error', response.message);
                    } else {
                        $('.htmlDisplay').html('<h3 align=center class=text-danger><i class="fa fa-spin fa-spinner"></i> ამანათზე ინფორმაცია ვერ მოიძებნა!</h3>');
                    }
                },
                error: function () {
                    alert('შეცდომა, გაიმეორეთ მოქმედება.');
                }
            })
        })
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
<script>
const btn = document.getElementById('toggleDescription');
const description = document.getElementById('productDescription');

if(description.scrollHeight <= 200){
    btn.style.display = 'none';
}

btn.addEventListener('click', function () {

    description.classList.toggle('expanded');

    btn.textContent = description.classList.contains('expanded')
        ? 'ნაკლების ნახვა'
        : 'მეტის ნახვა';

});
</script>


<div class="gt-stock-modal">

    <div class="gt-stock-overlay"></div>

    <div class="gt-stock-box">

        <div class="gt-stock-header">

            <div>

                <h3>აირჩიე ფილიალი</h3>

                <small>23 მაღაზია საქართველოს მასშტაბით</small>

            </div>

            <button class="gt-stock-close">

                <i class="bi bi-x-lg"></i>

            </button>

        </div>

        <div class="gt-stock-body">

            <div class="row g-3">

                <!-- Card -->
                @foreach($product['product_stocks'] as $stock)
                <div class="col-lg-6">

                    <div class="gt-branch" style="cursor:pointer;" onclick="window.location.href='https://www.google.com/maps?q={{$stock->stock->latitude}},{{$stock->stock->longitude}}'" target="_blank">

                        <div class="gt-branch-icon">

                            <i class="bi bi-geo-alt-fill"></i>

                        </div>

                        <div class="gt-branch-info">

                            <!-- <small>თბილისი</small> -->

                            <h5 style="font-family: FiraGO;">{{ $stock->stock->address }}</h5>
                            @if($stock->quantity > 0)
                            <span class="gt-available">

                                ● მარაგში

                            </span>
                            @else

                            <span class="gt-available">

                            ● არაა მარაგში

                            </span>
                            @endif
                            <p>

                                <i class="bi bi-telephone"></i>

                                0 706 706 706

                            </p>

                            <p>

                                <i class="bi bi-clock"></i>

                                ორშ-შაბ: 09:00 - 23:45

                            </p>

                            <p>

                                <i class="bi bi-clock"></i>

                                კვირა: 09:00 - 23:45

                            </p>

                        </div>

                    </div>

                </div>

                @endforeach

            </div>

        </div>

    </div>

</div>

<script>
    document.addEventListener("DOMContentLoaded", function () {

/*
======================================
    STOCK MODAL
======================================
*/

const stockBtn = document.querySelector(".gt-pickup");
const stockModal = document.querySelector(".gt-stock-modal");
const stockOverlay = document.querySelector(".gt-stock-overlay");
const stockClose = document.querySelector(".gt-stock-close");

if(stockBtn){

    stockBtn.addEventListener("click", function (){

        stockModal.classList.add("active");

        document.body.style.overflow = "hidden";

    });

}

function closeStockModal(){

    stockModal.classList.remove("active");

    document.body.style.overflow = "";

}

if(stockOverlay){

    stockOverlay.addEventListener("click", closeStockModal);

}

if(stockClose){

    stockClose.addEventListener("click", closeStockModal);

}

document.addEventListener("keydown", function(e){

    if(e.key === "Escape"){

        closeStockModal();

    }

});




/*
======================================
    BRANCH CARD HOVER
======================================
*/

document.querySelectorAll(".gt-branch").forEach(card=>{

    card.addEventListener("mouseenter",function(){

        this.style.transform="translateY(-5px)";

    });

    card.addEventListener("mouseleave",function(){

        this.style.transform="translateY(0px)";

    });

});




/*
======================================
    OPTIONAL CLICK
======================================
*/

document.querySelectorAll(".gt-branch").forEach(branch=>{

    branch.addEventListener("click",function(){

        document.querySelectorAll(".gt-branch").forEach(item=>{

            item.classList.remove("active");

        });

        this.classList.add("active");

    });

});

});
</script>

    <script>

        document.querySelectorAll('.star-rating-rev').forEach((starContainer) => {
            console.log(starContainer)
            const stars = starContainer.querySelectorAll('.star');
            const ratingDisplay = starContainer.nextElementSibling.querySelector('.rating-value');
            const questionId = starContainer.dataset.questionId;
            const hiddenInput = document.querySelector(`input[name="rating"]`);
            let selectedRating = 0;

            stars.forEach(star => {
                star.addEventListener('mouseover', () => {
                    const val = parseInt(star.dataset.value);
                    updateStars(val);
                });

                star.addEventListener('mouseout', () => {
                    updateStars(selectedRating);
                });

                star.addEventListener('click', () => {
                    selectedRating = parseInt(star.dataset.value);
                    hiddenInput.value = selectedRating;
                    ratingDisplay.textContent = selectedRating;
                    updateStars(selectedRating);
                });
            });

            function updateStars(rating) {
                stars.forEach(star => {
                    const val = parseInt(star.dataset.value);
                    star.classList.toggle('selected', val <= rating);
                });
            }
        });

    </script>

<script>
document.addEventListener("DOMContentLoaded", function () {

    const mainImage = document.getElementById("mainImage");

    const mainImageLink = document.getElementById("mainImageLink");

    const thumbs = document.querySelectorAll(".gt-thumb");

    const prev = document.querySelector(".gt-gallery-prev");

    const next = document.querySelector(".gt-gallery-next");

    const counter = document.getElementById("currentImage");

    const shareBtn = document.querySelector(".gt-gallery-actions button:first-child");

    const fullBtn = document.querySelector(".gt-gallery-actions button:last-child");

    if(!mainImage || thumbs.length===0) return;

    let current = 0;

    function showImage(index){

        if(index<0) index=thumbs.length-1;

        if(index>=thumbs.length) index=0;

        current=index;

        thumbs.forEach(t=>t.classList.remove("active"));

        thumbs[current].classList.add("active");

        const img=thumbs[current].querySelector("img");

        mainImage.style.opacity="0";

        setTimeout(function(){

mainImage.src = img.src;

if(mainImageLink){
    mainImageLink.href = img.src;
}

mainImage.onload = function(){
    mainImage.style.opacity = "1";
}

},150);

        counter.innerHTML=String(current+1).padStart(2,'0');

    }

    thumbs.forEach(function(item,index){

        item.addEventListener("click",function(){

            showImage(index);

        });

    });

    next.addEventListener("click",function(){

        showImage(current+1);

    });

    prev.addEventListener("click",function(){

        showImage(current-1);

    });

    document.addEventListener("keydown",function(e){

        if(e.key==="ArrowRight"){

            showImage(current+1);

        }

        if(e.key==="ArrowLeft"){

            showImage(current-1);

        }

    });

    shareBtn.addEventListener("click",async function(){

        if(navigator.share){

            try{

                await navigator.share({

                    title:document.title,

                    text:document.title,

                    url:window.location.href

                });

            }catch(e){}

        }else{

            navigator.clipboard.writeText(window.location.href);

            alert("ლინკი დაკოპირდა.");

        }

    });

    fullBtn.addEventListener("click",function(){

        if(mainImage.requestFullscreen){

            mainImage.requestFullscreen();

        }else if(mainImage.webkitRequestFullscreen){

            mainImage.webkitRequestFullscreen();

        }

    });

    showImage(0);

});
</script>
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<link rel="stylesheet"
href="https://cdn.jsdelivr.net/npm/@fancyapps/ui@5/dist/fancybox/fancybox.css"/>
<script src="https://cdn.jsdelivr.net/npm/@fancyapps/ui@5/dist/fancybox/fancybox.umd.js"></script>

<script>
Fancybox.bind("[data-fancybox='product-gallery']",{

Toolbar:{

    display:{
        left:[],
        middle:["zoomIn","zoomOut","toggle1to1"],
        right:["slideshow","fullscreen","thumbs","close"]
    }

},

Thumbs:{
    autoStart:true
},

Images:{
    zoom:true
},

animated:true,

dragToClose:false

});



$(document).on('click', '.btn-increment', function () {
    let input = $(`.quantity-field`);
    let currentQuantity = parseInt(input.val());
    let newQuantity = currentQuantity + 1;
    input.val(newQuantity);
});

// Decrement quantity
$(document).on('click', '.btn-decrement', function () {
    let input = $(`.quantity-field`);
    let currentQuantity = parseInt(input.val());
    let newQuantity = currentQuantity > 1 ? currentQuantity - 1 : 1;
    input.val(newQuantity);
});
</script>
@endpush
