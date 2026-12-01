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


@endsection
@section('content')

    <style>

        td {
            padding: 10px 10px 10px 0px !important;
        }

        div.zoom img {
            height: 220px;
            object-fit: contain;
        }
        .boxes-cart {
          
    background-color: #f8f8f8;
    border-radius: 8px;
    padding: 20px;
    position: -webkit-sticky;
    position: sticky;
    top: 150px;

        }
        .table-description tr {
            border-bottom: 1px solid #efefef;
        }
    </style>

    <main>

        <div class="mt-4">
            <div class="container">

                <div class="row mrg-btn">

                    <div class="col-12">

                        <nav aria-label="breadcrumb">
                            <ol class="breadcrumb mb-0">
                                <li class="breadcrumb-item"><a href="#!">მთავარი</a></li>
                                <li class="breadcrumb-item"><a href="#!">{{ $product->category->title ?? '' }}</a></li>
                                <li class="breadcrumb-item active" aria-current="page">{{ $product->title }}</li>
                            </ol>
                        </nav>
                    </div>
                </div>
            </div>
        </div>

        <div class="mt-8 mb-lg-14 mb-8">

            <div class="container">
<style>
.slider-for img {
    display: block;
    height: 300px;
    width: 100%;
    margin: 0 auto;
    object-fit: contain;
}


.slider-for-full img {
    display: block;
    height: 50px;
    width: 100%;
    object-fit: contain;
}

.shows-mobilles {
    display: none;
}

.hides-mobilles {
    display: block;
}
@media only screen and (max-width: 600px) {

    .hides-mobilles {
    display: none;
}


    .shows-mobilles {
    display: block;
}
}
.bgs {
    background-color: #fff;
    border: 8px;
}
    </style>
                <!-- -->
                <script src="//code.jquery.com/jquery-3.3.1.min.js"></script>
                <link rel="stylesheet"
              href="https://cdn.jsdelivr.net/gh/fancyapps/fancybox@3.5.7/dist/jquery.fancybox.min.css"/>
        <script src="https://cdn.jsdelivr.net/gh/fancyapps/fancybox@3.5.7/dist/jquery.fancybox.min.js"></script>
                <section class="mt-8 ">
                    <div class="container">
                        <div class="row">


                        <div class="col-md-8 bgs">

<div class="row">

    <div class="col-md-5 ">


        <div class="slider slider-for">
        @if($product->images()->count() == 0)
            <div><a href="{{ $product->get_image }}" data-fancybox="gallery"><img src="{{ $product->get_image }}" style="width: 100%;" alt=""/></a></div>
        @else

            @foreach($product->images as $image)
            <div> <a href="{{ asset($image->url) }}" data-fancybox="gallery"> <img src="{{ asset($image->url) }}">       </a></div>
            @endforeach

            @endif
        </div>
        <div class="slider slider-for-full slider-nav ">
@if($product->images()->count() == 0)
            <div><img src="{{ $product->get_image }}" style="width: 100%;" alt="" /> </div>
           
@else
            @foreach($product->images as $image)
            <div> <img src="{{ asset($image->url) }}"></div>



            @endforeach

            @endif
        </div>
        @if(!$product->img || $product->img_verified == 0)
        <form method="POST" action="{{ route('admin.products.upload.user.product.img',$product->id) }}" enctype="multipart/form-data">
        @csrf
                              <input type="file" class="form-control" name="image" >
                              <div class="mb-3">
                                       <button class="btn btn-primary" type="submit">ატვირთვა</button>
                                    </div>
                              </form>
                              @endif
    </div>
                              


                                    <div class="col-md-7">

<!-- -->

<div class="boxes-cart shows-mobilles">


                                    <div class="fs-4">
                                        <!-- price -->
                                        <span class="fw-bold " style="font-size:26px;color:#FF7300!important;">{{ $product->sale_price }} ₾</span>
                                        @if($product->sale_price < $product->price)
                                        <span class="text-decoration-line-through text-muted"
                                              style="text-align:right;margin-left:20%;">{{ number_format($product->price,2) }}₾</span>
                                        @endif

                                    </div>
                                    <hr class="my-6"/>

                                    <div>
                                        <!-- input -->
                                        <div class="input-group input-spinner">
                                            <input type="button" value="-"
                                                   class="button-minus btn btn-sm btn-back-white"
                                                   data-field="quantity"/>
                                            <input type="number" step="1" max="10" value="1" name="quantity"
                                                   class="quantity-field form-control-sm form-input btn-back-white"/>
                                            <input type="button" value="+" class="button-plus btn btn-sm btn-back-white"
                                                   data-field="quantity"/>

                                            <button type="button" class="btn btn-primary add-to-cart"
                                                    data-id="{{ $product->id }}">
                                                <img src="/assets/images/svg-icons/cart.svg">
                                                დამატება
                                            </button>
                                        </div>

                                    </div>


                                    <div class="mb-5">


                                    </div>

                                    <div class="mt-3 row justify-content-start g-2 align-items-center">
                                    {{--- 
                                        <div class="col-md-12 col-12">

                                            <a class="btn btn-light" href="#" style="width: 49%;
    background: #fff;
    color: #FF7300;" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Compare"><i class="bi bi-arrow-left-right"
                                                                                          style="margin-right:10px;"></i>
                                                შედარება</a>
                                            <a class="btn btn-light" href="#" style="width: 49%;
    background: #451952;
    color: #fff;" id="savedStatus" onclick="saveProductFavorite({{ $product->id }})" data-bs-toggle="tooltip"
                                               data-bs-html="true" aria-label="Wishlist">
                                                @php
                                                    $savedProperty = 0;
                                                    if (key_exists('car_ids', $_COOKIE)){
                                                        $cookieCarIds = json_decode($_COOKIE['car_ids'],true);
                                                        if (isset($cookieCarIds) && in_array($product->id,$cookieCarIds)){
                                                            $savedProperty = 1;
                                                        }
                                                    }
                                                @endphp
                                                @if($savedProperty)
                                                    <i class="feather-icon icon-heart-filled"
                                                       style="margin-right:10px;"></i>
                                                @else
                                                    <i class="feather-icon icon-heart" style="margin-right:10px;"></i>
                                                @endif
                                                რჩეულებში</a>
                                        </div>
---}}
                                        <a href="javascript:0;" class="btn btn-primary " style="margin-left: 5px; width: 96%; margin-top: 20px;" data-bs-toggle="modal" data-bs-target="#where_to_buy">სად ვიყიდოთ</a>
                                    </div>


                                </div>
<!-- ... -->



                                        <div class="ps-lg-10 mt-6 mt-md-0">


                                            <h1 class="mb-1"
                                                style="  margin-bottom:40px;  font-feature-settings: 'case' on;font-size:18px;padding-top:50px">{{ $product->title }}</h1>


                                            <br/>


                                            <div>
                                                <!-- table -->
                                                <table class="table table-borderless mb-0 table-description">
                                                    <tbody>
                                                    <tr>
                                                        <td>კატეგორია:</td>
                                                        <td>{{ $product->category->title ?? '' }}</td>
                                                    </tr>
                                                    <tr>
                                                        <td>კოდი:</td>
                                                        <td>{{ $product->barcode }}</td>
                                                    </tr>
                                                   

                                                    </tbody>
                                                </table>
                                            </div>


                                        </div>
                                    </div>

                                    <hr style="margin-top:30px;" />
                                    <div class="col-md-12" >


                                        <div style="  display: flex;
    justify-content: space-between;">

                                            <h3 style="font-size:16px;">აღწერა</h3>


                                        </div>

                                        <div class="">


                                            <!-- -->

                                            {!! $product->description !!}


                                        </div>


                                    </div>


                                    <!-- ----------------------->


                                    {{-- 
                                    <div class="col-md-12" style="margin-top:50px;">


                                        <div style="  display: flex;
    justify-content: space-between;">

                                            <a ><h3 style="font-size:16px;">ფილიალები</h3></a>
                                           
                                           
                                            <!-- <a href="" style="color:#22092C;" style="text-align:right;"><img style="margin-right:10px;" src="{{asset('/assets/images/svg-icons/add-icon.svg')}}">დაამატე ნივთი</a> -->
                                        </div>

                                      


                                    </div>
                                        --}}

                                </div>


                            </div>


                            <style>

                                .btn-back-white {
                                    background-color: #fff !important;
                                    height: 45px !important;
                                }

                                .input-spinner .form-input {
                                    width: 4rem !important;
                                }

                                .add-to-cart img {
                                    filter: brightness(0) saturate(100%) invert(100%) sepia(1%) saturate(7496%) hue-rotate(133deg) brightness(105%) contrast(101%);
                                    padding-right: 10px;
                                }
                            </style>

                            <!-- add crts -->

                            <div class="col-md-4  ">

                                <div class="boxes-cart hides-mobilles">


                                    <div class="fs-4">
                                        <!-- price -->
                                        <span class="fw-bold " style="font-size:26px;color:#FF7300!important;">{{ $product->sale_price }} ₾</span>
                                        @if($product->sale_price < $product->price)
                                        <span class="text-decoration-line-through text-muted"
                                              style="text-align:right;margin-left:20%;">{{ number_format($product->price,2) }}₾</span>
                                        @endif

                                    </div>
                                    <hr class="my-6"/>

                                    <div>
                                        <!-- input -->
                                        <div class="input-group input-spinner">
                                            <input type="button" value="-"
                                                   class="button-minus btn btn-sm btn-back-white"
                                                   data-field="quantity"/>
                                            <input type="number" step="1" max="10" value="1" name="quantity"
                                                   class="quantity-field form-control-sm form-input btn-back-white"/>
                                            <input type="button" value="+" class="button-plus btn btn-sm btn-back-white"
                                                   data-field="quantity"/>

                                            <button type="button" class="btn btn-primary add-to-cart"
                                                    data-id="{{ $product->id }}">
                                                <img src="/assets/images/svg-icons/cart.svg">
                                                დამატება
                                            </button>
                                        </div>

                                    </div>


                                    <div class="mb-5">


                                    </div>

                                    <div class="mt-3 row justify-content-start g-2 align-items-center">
{{---
                                        <div class="col-md-12 col-12">

                                            <a class="btn btn-light" href="#" style="width: 49%;
    background: #fff;
    color: #FF7300;" data-bs-toggle="tooltip" data-bs-html="true" aria-label="Compare"><i class="bi bi-arrow-left-right"
                                                                                          style="margin-right:10px;"></i>
                                                შედარება</a>
                                            <a class="btn btn-light" href="#" style="width: 49%;
    background: #451952;
    color: #fff;" id="savedStatus" onclick="saveProductFavorite({{ $product->id }})" data-bs-toggle="tooltip"
                                               data-bs-html="true" aria-label="Wishlist">
                                                @php
                                                    $savedProperty = 0;
                                                    if (key_exists('car_ids', $_COOKIE)){
                                                        $cookieCarIds = json_decode($_COOKIE['car_ids'],true);
                                                        if (isset($cookieCarIds) && in_array($product->id,$cookieCarIds)){
                                                            $savedProperty = 1;
                                                        }
                                                    }
                                                @endphp
                                                @if($savedProperty)
                                                    <i class="feather-icon icon-heart-filled"
                                                       style="margin-right:10px;"></i>
                                                @else
                                                    <i class="feather-icon icon-heart" style="margin-right:10px;"></i>
                                                @endif
                                                რჩეულებში</a>
                                        </div>
---}}
                                        <a href="javascript:0;" class="btn btn-primary " style="margin-left: 5px; width: 96%; margin-top: 20px;" data-bs-toggle="modal" data-bs-target="#where_to_buy">სად ვიყიდოთ</a>
                                    </div>


                                </div>


                                <!-- ... add crts -->
                            </div>
                        </div>
                    </div>
                </section>

                <!-- ... -->
                <section style="margin-top:50px;">
                    <div class="container ">

                        <div class="row mrg-btn">
                            <div class="col-md-8">

                                <h3 class="mb-1 sub-titles" style="padding-bottom: 10px;">მსგავსი პროდუქცია</h3>

                            </div>
                            {{-- 
                            <div class="col-md-4 texts-right">
                                <div id="countdown">
                                    <ul>
                                        <li><span id="days"></span>დღე :</li>
                                        <li><span id="hours"></span>საათი :</li>
                                        <li><span id="minutes"></span>წუთი</li>

                                    </ul>
                                </div>
                            </div>
                            --}}
                        </div>


                        <div class="product-slider">


                            @foreach($relationProducts as $relationProduct)

                                <div class="item">

                                    <div class=" card-product">
                                        <div class="card-body">

                                            <div class="text-center position-relative">
                                            {{-- 
                                            <div class="position-absolute top-0 end-0">
                                                    <span class="badge bg-danger sale_badge">ფასდაკლება</span>
                                                </div>--}}  


                                                <a href="{{ route('product.detail',['id' => $relationProduct->id,'slug' => $relationProduct->slug]) }}"><img
                                                data-src="{{ $relationProduct->get_image }}" style="height: 150px; width: 100%; object-fit: contain;"
                                                        alt="" class="lazy mb-3 img-fluid"/></a>

{{--- 
                                                <div class="card-product-action">

                                                    <a href="javascript:void(0)" class="btn-action savedStatus_1"
                                                       data-bs-toggle="tooltip" data-bs-html="true"
                                                       onclick="saveProductFavorite(1)" title="რჩეულებში"><i
                                                        class="bi bi-heart"></i></a>
                                                    <a href="#!" class="btn-action" data-bs-toggle="tooltip"
                                                       data-bs-html="true" title="შედარება"><i
                                                            class="bi bi-arrow-left-right"></i></a>
                                                </div>
---}}
                                            </div>


                                            <h2 class="fs-6 "><a
                                                    href="{{ route('product.detail',['id' => $relationProduct->id,'slug' => $relationProduct->slug]) }}"
                                                    class="text-inherit text-decoration-none">    {{ $relationProduct->title }}</a>
                                            </h2>
                                            <div>


                                                <div>
                                                    <span class="text-dark main-price">{{ number_format($relationProduct->price,2) }} ₾</span>

                                                </div>
                                            </div>

                                            <div class="d-flex justify-content-between align-items-center mt-3">


                                                <div>
{{--- 
                                                    <a href="#!" class="btn-action compare-home-button"
                                                       data-bs-toggle="tooltip" data-bs-html="true"
                                                       aria-label="შედარების სიაში დამატება"
                                                       data-bs-original-title="Compare"><i
                                                            class="bi bi-arrow-left-right"></i></a>
---}}

                                                    <a href="javascript:void(0)" data-id="1"
                                                       class="btn btn-primary btn-sm  add-to-cart-btn add-to-cart">
                                                        <img src="/assets/images/svg-icons/cart.svg">
                                                        დამატება
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                            @endforeach


                        </div>
                    </div>
                </section>


            </div>
        </div>
{{----
        <!-- Modal -->
<div class="modal fade" id="exampleModal111111" tabindex="-1" role="dialog" aria-labelledby="exampleModalLabel" aria-hidden="true">
  <div class="modal-dialog" role="document">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title" id="exampleModalLabel">Modal title</h5>
        <button type="button" class="close" data-dismiss="modal" aria-label="Close">
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <div class="modal-body">
        ...
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-dismiss="modal">Close</button>
        <button type="button" class="btn btn-primary">Save changes</button>
      </div>
    </div>
  </div>
</div>
----}}
    </main>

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

<div class="modal fade" id="where_to_buy" tabindex="-1" aria-labelledby="where_to_buyLabel" aria-hidden="true">
  <div class="modal-dialog modal-xl modal-dialog-centered">
    <div class="modal-content">
      <div class="modal-header" style="border-bottom:0px;">
        <h1 class="modal-title fs-5" id="where_to_buyLabel">სად ვიყიდოთ</h1>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body">
      <div class="buy-together stock-branches">


<!-- -->
<ul class=" ">
    @foreach($product['product_stocks'] as $stock)
    <li class="list-group-item py-3 ps-0 ">

        <div class="row align-items-center">
            <div class="col-6 col-md-6 col-lg-6">
                <div class="d-flex">

                    <div class="ms-3">

                        <a href="https://www.google.com/maps?q={{$stock->stock->latitude}},{{$stock->stock->longitude}}" class="text-inherit">
                            <h6 class="mb-0" style="color: #3685ec !important">{{ $stock->stock->address }}</h6>
                        </a>
                        

                        <div
                            style="font-feature-settings: 'case' on;color:#F97000;margin-top:8px;">
                            @if($stock->quantity > 0)
                            მარაგშია
                            @else
                            არაა მარაგში
                            @endif
                        </div>


                    </div>
                </div>
            </div>


            <div class="col-6 text-lg-end text-start text-md-end col-md-6">
                <div>0 706 706 706</div>
                <div>ორშ-შაბ: 09:00 - 23:55</div>
                <div>კვირა: 09:00 - 23:55</div>
            </div>
        </div>
    </li>
    @endforeach
    {{-----
    <li class="list-group-item py-3 ps-0 ">

        <div class="row align-items-center">
            <div class="col-6 col-md-6 col-lg-6">
                <div class="d-flex">

                    <div class="ms-3">

                        <a href="#" class="text-inherit">
                            <h6 class="mb-0">ბათუმის ფილიალი</h6>
                        </a>
                        <div
                            style="margin-top:8px;color:#444;font-size:14px;">
                            გორგილაძის ქ. 22
                        </div>

                        <div
                            style="font-feature-settings: 'case' on;color:#F97000;margin-top:8px;">
                            მარაგშია
                        </div>


                    </div>
                </div>
            </div>


            <div class="col-6 text-lg-end text-start text-md-end col-md-6">
                <div>+995 579 85 32 54</div>
                <div>ორშ-შაბ: 10:00 - 20:00</div>
                <div>კვირა: 10:00 - 20:00</div>
            </div>
        </div>
    </li>

    <li class="list-group-item py-3 ps-0 ">

        <div class="row align-items-center">
            <div class="col-6 col-md-6 col-lg-6">
                <div class="d-flex">

                    <div class="ms-3">

                        <a href="#" class="text-inherit">
                            <h6 class="mb-0">ბათუმის ფილიალი</h6>
                        </a>
                        <div
                            style="margin-top:8px;color:#444;font-size:14px;">
                            გორგილაძის ქ. 22
                        </div>

                        <div
                            style="font-feature-settings: 'case' on;color:#F97000;margin-top:8px;">
                            მარაგშია
                        </div>


                    </div>
                </div>
            </div>


            <div class="col-6 text-lg-end text-start text-md-end col-md-6">
                <div>+995 579 85 32 54</div>
                <div>ორშ-შაბ: 10:00 - 20:00</div>
                <div>კვირა: 10:00 - 20:00</div>
            </div>
        </div>
    </li>
    -----}}

</ul>


<!-- -->


<!-- ... -->
</div>
      </div>
      <div class="modal-footer" style="border-top:0px;">
        <button type="button" class="btn btn-primary" data-bs-dismiss="modal">დახურვა</button>
      
      </div>
    </div>
  </div>
</div>


<link rel='stylesheet' href='https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.5.9/slick.min.css'>
<link rel='stylesheet' href='https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.5.9/slick-theme.min.css'>

<script src='https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.8.1/slick.min.js'></script>



<script>

$('.slider-for').slick({
   slidesToShow: 1,
   slidesToScroll: 1,
   arrows: false,
   fade: true,
   asNavFor: '.slider-nav'
 });
 $('.slider-nav').slick({
   slidesToShow: 3,
   slidesToScroll: 1,
   asNavFor: '.slider-for',
   dots: true,
   focusOnSelect: true
 });

 $('a[data-slide]').click(function(e) {
   e.preventDefault();
   var slideno = $(this).data('slide');
   $('.slider-nav').slick('slickGoTo', slideno - 1);
 });

 </script>

 <style>
.slider-for-full .slick-next {
    margin-top: -1.6vh!important;
}
.slider-for-full .slick-prev {
    margin-top: -1.6vh!important;
}

</style>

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
@endpush
