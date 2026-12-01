@extends('website.layouts.app')

@section('metatags')
        <title>Giftoy.ge - გიფთ თოი!</title>
        <meta name="title" content="Giftoy.ge - გიფთ თოი!" />
        <meta name="description" content="Giftoy.ge - გიფთ თოი!" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="{{ url()->full() }}" />
        <meta property="og:title" content="Giftoy.ge - გიფთ თოი!" />
        <meta property="og:description" content="Giftoy.ge - გიფთ თოი!" />
        <meta property="og:image" content="https://giftoy.ge/assets/images/cover_gift.jpg" />
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content="{{ url()->full() }}" />
        <meta property="twitter:title" content="Giftoy.ge - გიფთ თოი!" />
        <meta property="twitter:description" content="Giftoy.ge - გიფთ თოი!" />
        <meta property="twitter:image" content="https://giftoy.ge/assets/images/cover_gift.jpg" />

        @if(Auth::check())
        <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.4/dist/JsBarcode.all.min.js"></script>

        @endif
        
@endsection

@section('content')

    <main>




        <section class="mt-8">
            <div class="container">

                <div class="row">


                    <div class="col-xxl-3 col-xl-3 col-12 d-lg-flex d-xl-block gap-3 gap-xl-0 no-padding mobile-disable">


                    <!-- menu new -->

                    <div id="mega-menu" class="nav-category">

<ul class="menu" id="menu">

@foreach($categories as $category)
<li>
<a href="{{ route('products',['category_id' => $category->infinati_category_id]) }}" title="" class="dropdown">
<span class="menu-img">

<img src="{{asset('/assets/images/menu-icon/')}}{{$category->icon}}" alt="">

</span>
<span class="menu-title">
{{ $category->title }}
</span>
</a>
<div class="drop-menu">



<div class="one-third">
<div class="cat-title">
{{ $category->title }}
</div>
<ul>
@foreach($category->subCategories as $subCategory)
<li>
<a href="{{ route('products',['category_id' => $subCategory->infinati_category_id]) }}" title="">{{ $subCategory->title }}</a>
</li>
@endforeach




</ul>
<div class="show">
<a href="{{ route('products',['category_id' => $category->infinati_category_id]) }}" title="">იხილეთ სრულად</a>
</div>
</div>

</div>
</li>
@endforeach

</ul>

<div class="see-more" id="seeMoreBtn">ყველა კატეგორია</div>

</div>

                    <!-- ... menu last -->

                    </div>



                    <div class="col-xxl-9 col-xl-9">
                    @php
                    $useragent=$_SERVER['HTTP_USER_AGENT'];

                    @endphp
                    @if(Auth::check() && preg_match('/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows (ce|phone)|xda|xiino/i',$useragent)||preg_match('/1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i',substr($useragent,0,4)))
                    <!-- <svg id="barcode" style="width:100% !important" width="100%"></svg> -->
                            <script>
                            JsBarcode("#barcode", '{{ currentUser()->personal_num }}', {
  width: 3,
  displayValue: false,
});
                            </script>

<!-- <h5 style="color:#ff7300;text-align:center;"> ფასდაკლების ბარათი</h5> -->


<div class="hero-slider" style="margin-top:30px;">
                            
                            
                            
                            <div style="background: url({{asset('/assets/images/home_slider_1.png')}}) no-repeat; background-size: contain; border-radius: 0.5rem;" class="home_slider_height">
                                <div class="ps-lg-12 py-lg-12 col-xxl-10 col-lg-9 py-14 px-8 text-xs-center">

{{-- 

                                    <h2 class="text-white display-5 fw-bold mb-3">შეარჩიე სათამაშო</h2>
                                    <p class="fs-5 text-white">თქვენი პატარასთვის</p>

                                    --}}


                                </div>
                            </div>
                            

                            <!-- <div style="background: url(assets/images/slider/1.jpg) no-repeat; background-size: cover; border-radius: 0.5rem">
                                <div class="ps-lg-12 py-lg-12 col-xxl-10 col-lg-9 py-14 px-8 text-xs-center">



                                    <h2 class="text-white display-5 fw-bold mb-3">შეარჩიე სათამაშო</h2>
                                    <p class="fs-5 text-white">თქვენი პატარასთვის</p>




                                </div>
                            </div> -->



                        </div>
                        @if(currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('თანამშრომელი') || currentUser()->hasRole('SEO მენეჯერი')  || currentUser()->hasRole('მენეჯერი'))
                        @if ($message = Session::get('error'))
                            <div class="alert alert-danger alert-dismissible fade show mb-xl-0" role="alert">
                                <strong>{{ $message }}</strong>
                                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                            </div>
                        @endif
                        @if ($message = Session::get('success'))
                            <div class="alert alert-success alert-block">
                                <strong>{{ $message }}</strong>
                                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                            </div>
                        @endif
<div class="d-flex justify-content-between align-items-center">
    {{-- Left side: Show worked hours --}}
    <div>
        @isset($todayMovement)
            @php
                // Assuming $todayMovement->created_at is the start time
                $diffHours = \Carbon\Carbon::parse($todayMovement)
    ->addHours(9) // add 9 hours first
    ->diffInHours(now());
            @endphp
            <span class="badge bg-info" style="font-size: 1.0rem; padding: 10px 20px;">დრო: {{ $diffHours }} საათი</span>
        @endisset
    </div>

    {{-- Right side: Button --}}
    <div>
        @isset($todayMovement)
        @if($todayMovement && \Carbon\Carbon::parse($todayMovement)->diffInMinutes(\Carbon\Carbon::now()) > 5)
            <a class="btn btn-outline-danger waves-effect waves-light btn_action"
               href="javascript:void(0)" onclick="movementAction(2)">
                სამუშაოს დასრულება <i class="ri-arrow-right-line"></i>
            </a>
            @endif
        @else
            <a class="btn btn-outline-success waves-effect waves-light btn_action"
               href="javascript:void(0)" onclick="movementAction(1)">
                სამუშაოს დაწყება <i class="ri-arrow-right-line"></i>
            </a>
        @endisset
    </div>
</div>
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>

						<script>
							function movementAction(type) {
								let lbl = '';
								if(type == 1){
									lbl = 'ნამდვილად გსურთ სამუშაოს დაწყება?';
								}else{
									lbl = 'ნამდვილად გსურთ სამუშაოს დასრულება?'
								}
            Swal.fire({
                title: lbl,
                text: "",
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33',
                confirmButtonText: 'დიახ!',
                cancelButtonText: 'არა!',
                preConfirm: function () {
                    return new Promise(function (resolve) {
                        $('.swal2-confirm').html('<i class="fa fa-spinner fa-spin mr-1"></i>');
                        $.ajax({
                            url: "{{ route('admin.movement.action') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: {
                                '_token': '{{ csrf_token() }}',
                            },
                        })
                            .done(function (response) {
                                if (response.status == 1) {
                                    Swal.fire('წარმატებული','მონაცემები წარმატებით შეინახა','success');
									$('.btn_action').hide();
                                }else if(response.status == 0){
                                    Swal.fire('შეცდომა',response.msg,'warning');
                                    
                                } 
                                else {
                                    Swal.fire('შეცდომა!', response.msg, 'error');
                                }
                            })
                            .fail(function (xhr, status, error) {
    let message = 'Unknown error';

    if (xhr.responseJSON && xhr.responseJSON.message) {
        message = xhr.responseJSON.message;
    } else if (xhr.responseText) {
        message = xhr.responseText;
    } else {
        message = error;
    }

    console.log(xhr); // 🔥 VERY IMPORTANT for debugging

    Swal.fire('შეცდომა!', message, 'error');
});
                    });
                },
                allowOutsideClick: true
            });
        }
						</script>
@endif
                    @else
                        <div class="hero-slider">
                            
                            
                            
                            <div style="background: url({{asset('/assets/images/home_slider_1.png')}}) no-repeat; background-size: contain; border-radius: 0.5rem;" class="home_slider_height">
                                <div class="ps-lg-12 py-lg-12 col-xxl-10 col-lg-9 py-14 px-8 text-xs-center">

{{-- 

                                    <h2 class="text-white display-5 fw-bold mb-3">შეარჩიე სათამაშო</h2>
                                    <p class="fs-5 text-white">თქვენი პატარასთვის</p>

                                    --}}


                                </div>
                                
                            </div>
                            

                            <!-- <div style="background: url(assets/images/slider/1.jpg) no-repeat; background-size: cover; border-radius: 0.5rem">
                                <div class="ps-lg-12 py-lg-12 col-xxl-10 col-lg-9 py-14 px-8 text-xs-center">



                                    <h2 class="text-white display-5 fw-bold mb-3">შეარჩიე სათამაშო</h2>
                                    <p class="fs-5 text-white">თქვენი პატარასთვის</p>




                                </div>
                            </div> -->



                        </div>
                        
                        @endif
                    </div>

                </div>
            </div>
        </section>




        <div class=" mb-lg-14 mb-8" style="margin-top:50px;">

        @if(count($productsHotOffers) > 0)
            <section>
                <div class="container ">

                    <div class="row mrg-btn">
                        <div class="col-md-8">

                            <h3 class="mb-1 sub-titles"><a style="color:red" href="{{ route('products',['hot_offer' => 1]) }}">ფასდაკლებული პროდუქცია</a></h3>

                        </div>
                        <!-- <div class="col-md-4 texts-right">
                            <div id="countdown">
                                <ul>
                                    <li><span id="days"></span>დღე :</li>
                                    <li><span id="hours"></span>საათი :</li>
                                    <li><span id="minutes"></span>წუთი</li>

                                </ul>
                            </div>
                        </div> -->
                    </div>



                    <div class="product-slider">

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
                        <div class="item">

                            <div class=" card-product">
                                <div class="card-body">

                                    <div class="text-center position-relative">
                                        <div class="position-absolute top-0 end-0">
                                            <span class="badge bg-danger sale_badge">ფასდაკლება</span>
                                        </div>


                                        <a href="{{ route('product.detail',['id' => $productHotOffer->id,'slug' => $productHotOffer->slug]) }}"><img data-src="{{ $productHotOffer->get_thumb_image }}" style="height: 150px; width: 100%; object-fit: contain;" alt="" class="lazy mb-3 img-fluid" /></a>

                                        {{--- 
                                        <div class="card-product-action">

                                            <a href="javascript:void(0)" class="btn-action savedStatus_{{ $productHotOffer->id }}" data-bs-toggle="tooltip" data-bs-html="true" onclick="saveProductFavorite({{ $productHotOffer->id }})" title="რჩეულებში"><i class="@if($savedProperty) bi bi-heart-filled @else bi bi-heart @endif "></i></a>

                                        </div>
                                        ---}}
                                    </div>



                                    <h2 class="fs-6 " ><a href="{{ route('product.detail',['id' => $productHotOffer->id,'slug' => $productHotOffer->slug]) }}" class="text-inherit text-decoration-none">{{ $productHotOffer->title }}</a></h2>
                                    <div>


                                        <div>
                                            <span class="text-dark main-price">{{ number_format($productHotOffer->sale_price,2) }} ₾</span>
                                            @if($productHotOffer->sale_price < $productHotOffer->price)
                                                <span class="text-decoration-line-through text-muted"
                                                style="text-align:right;margin-left:20%;">{{ $productHotOffer->price }}₾</span>
                                            @endif
{{--                                            <span class="text-decoration-line-through text-muted old_price">24₾</span>--}}
                                        </div>
                                    </div>

                                    <div class="d-flex justify-content-between align-items-center mt-3">


                                        <div>
{{--- 
                                            <a href="#!" class="btn-action compare-home-button" data-bs-toggle="tooltip" data-bs-html="true" aria-label="შედარების სიაში დამატება" data-bs-original-title="შედარება"><i class="bi bi-arrow-left-right"></i></a>
---}}

                                            <a href="javascript:void(0)" data-id="{{ $productHotOffer->id }}" class="btn btn-primary btn-sm  add-to-cart-btn add-to-cart">
                                                <img src="{{asset('/assets/images/svg-icons/cart.svg')}}">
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
            @endif

            <section class="mb-5 mt-5">
                <div class="container">

                    <div class="row mrg-btn">
                        <div class="col-12 mb-3">

                            <h3 class="mb-1 sub-titles">ახალი კოლექცია</h3>

                        </div>
                    </div>

                    


                    <div class="product-slider">


        



                    @foreach($products as $product)
                        <div class="item">

                            <div class=" card-product">
                                <div class="card-body">

                                    <div class="text-center position-relative">
                                    {{--  
                                    <div class="position-absolute top-0 end-0">
                                            <span class="badge bg-danger sale_badge">ფასდაკლება</span>
                                        </div>
                                        --}}   

                                        <a href="{{ route('product.detail',['id' => $product->id,'slug' => $product->slug]) }}"><img data-src="{{ $product->get_thumb_image }}" style="height: 150px; width: 100%; object-fit: contain;" alt="" class="lazy mb-3 img-fluid" /></a>

{{--- 
                                        <div class="card-product-action">

                                            <a href="!#" class="btn-action" data-bs-toggle="tooltip" data-bs-html="true" title="რჩეულებში"><i class="bi bi-heart"></i></a>

                                        </div>
                                        ---}}
                                    </div>



                                    <h2 class="fs-6 " ><a href="{{ route('product.detail',['id' => $product->id,'slug' => $product->slug]) }}" class="text-inherit text-decoration-none">{{ $product->title }}</a></h2>
                                    <div>


                                        <div>
                                            <span class="text-dark main-price">{{ $product->sale_price }} ₾</span>
                                            @if($product->sale_price < $product->price)
                                            <span class="text-decoration-line-through text-muted"
                                              style="text-align:right;margin-left:20%;">{{ $product->price }}₾</span>
                                              @endif
                                        </div>
                                    </div>

                                    <div class="d-flex justify-content-between align-items-center mt-3">


                                        <div class="width-100-mobile">
{{--- 
                                            <a href="#!" class="btn-action compare-home-button" data-bs-toggle="tooltip" data-bs-html="true" aria-label="შედარების სიაში დამატება" data-bs-original-title="შედარება"><i class="bi bi-arrow-left-right"></i></a>
---}}

                                            <a href="javascript:void(0)" data-id="{{ $product->id }}" class="btn btn-primary btn-sm  add-to-cart-btn add-to-cart">
                                                <img src="{{asset('/assets/images/svg-icons/cart.svg')}}">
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

<!-- 
            <section style="margin-bottom: 20px;">
                <div class="container">
                    <img src="assets/images/home/1.png" style="width:100%;">
                </div>
            </section> -->



            {{-- 
            <section class="mb-lg-10 mt-lg-10 my-8">
                <div class="container">
                    <div class="row mrg-btn">
                        <div class="col-12 mb-3">
                            <h3 class="mb-0 sub-titles">ბრენდები</h3>
                        </div>
                    </div>
                    <div class="category-slider">



                        <div class="item">
                            <a href="#" class="text-decoration-none text-inherit">
                                <div class=" mb-lg-4">
                                    <div class="card-body text-center">
                                        <img src="assets/images/home/partners.svg" alt="" class="mb-3 img-fluid" />

                                    </div>
                                </div>
                            </a>
                        </div>

                        <div class="item">
                            <a href="#" class="text-decoration-none text-inherit">
                                <div class=" mb-lg-4">
                                    <div class="card-body text-center">
                                        <img src="assets/images/home/partners.svg" alt="" class="mb-3 img-fluid" />

                                    </div>
                                </div>
                            </a>
                        </div>
                        <div class="item">
                            <a href="#" class="text-decoration-none text-inherit">
                                <div class=" mb-lg-4">
                                    <div class="card-body text-center">
                                        <img src="assets/images/home/partners.svg" alt="" class="mb-3 img-fluid" />

                                    </div>
                                </div>
                            </a>
                        </div>
                        <div class="item">
                            <a href="#" class="text-decoration-none text-inherit">
                                <div class=" mb-lg-4">
                                    <div class="card-body text-center">
                                        <img src="assets/images/home/partners.svg" alt="" class="mb-3 img-fluid" />

                                    </div>
                                </div>
                            </a>
                        </div>
                        <div class="item">
                            <a href="#" class="text-decoration-none text-inherit">
                                <div class=" mb-lg-4">
                                    <div class="card-body text-center">
                                        <img src="assets/images/home/partners.svg" alt="" class="mb-3 img-fluid" />

                                    </div>
                                </div>
                            </a>
                        </div>
                        <div class="item">
                            <a href="#" class="text-decoration-none text-inherit">
                                <div class=" mb-lg-4">
                                    <div class="card-body text-center">
                                        <img src="assets/images/home/partners.svg" alt="" class="mb-3 img-fluid" />

                                    </div>
                                </div>
                            </a>
                        </div>
                        <div class="item">
                            <a href="#" class="text-decoration-none text-inherit">
                                <div class=" mb-lg-4">
                                    <div class="card-body text-center">
                                        <img src="assets/images/home/partners.svg" alt="" class="mb-3 img-fluid" />

                                    </div>
                                </div>
                            </a>
                        </div>






                    </div>
                </div>
            </section>

            --}}
            @foreach($categories as $category)
            @if(count($category['products']) > 0)
            <section class="mb-13">
                <div class="container">

                    <div class="row mrg-btn">
                        <div class="col-12 mb-3">

                            <h3 class="mb-1 sub-titles"><a style="color:black" href="{{ route('products',['category_id' => $category->infinati_category_id]) }}">{{ $category->title }}</a></h3>

                        </div>
                    </div>



                    <div class="product-slider">


                    @foreach($category->products()->limit(12)->get() as $product)
                        <div class="item">

                            <div class=" card-product">
                                <div class="card-body">

                                    <div class="text-center position-relative">
                                     {{--   <div class="position-absolute top-0 end-0">
                                            <span class="badge bg-danger sale_badge">ფასდაკლება</span>
                                        </div>--}}   


                                        <a href="{{ route('product.detail',['id' => $product->id,'slug' => $product->slug]) }}"><img data-src="{{ $product->get_thumb_image }}" style="height: 150px; width: 100%; object-fit: contain;" alt="" class="lazy mb-3 img-fluid" /></a>

{{--- 
                                        <div class="card-product-action">

                                            <a href="!#" class="btn-action" data-bs-toggle="tooltip" data-bs-html="true" title="რჩეულებში"><i class="bi bi-heart"></i></a>

                                        </div>
                                        ---}}
                                    </div>



                                    <h2 class="fs-6 " ><a href="{{ route('product.detail',['id' => $product->id,'slug' => $product->slug]) }}" class="text-inherit text-decoration-none">{{ $product->title }}</a></h2>
                                    <div>


                                        <div>
                                            <span class="text-dark main-price">{{ $product->sale_price }} ₾</span>
                                            @if($product->sale_price < $product->price)
                                            <span class="text-decoration-line-through text-muted"
                                              style="text-align:right;margin-left:20%;">{{ $product->price }}₾</span>
                                              @endif
                                        </div>
                                    </div>

                                    <div class="d-flex justify-content-between align-items-center mt-3">


                                        <div>
                                        {{--- 
                                            <a href="#!" class="btn-action compare-home-button" data-bs-toggle="tooltip" data-bs-html="true" aria-label="შედარების სიაში დამატება" data-bs-original-title="შედარება"><i class="bi bi-arrow-left-right"></i></a>
                                            ---}}

                                            <a href="javascript:void(0)" data-id="{{ $product->id }}" class="btn btn-primary btn-sm  add-to-cart-btn add-to-cart">
                                                <img src="{{asset('/assets/images/svg-icons/cart.svg')}}">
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
            @endif
            @endforeach
            <!-----
            <section>
                <div class="container">

                    <div class="row mrg-btn">
                        <div class="col-12 mb-3">

                            <h3 class="mb-1 sub-titles">ველოსიპედები</h3>

                        </div>
                    </div>



                    <div class="product-slider">


                    @foreach($products as $product)
                        <div class="item">

                            <div class=" card-product">
                                <div class="card-body">

                                    <div class="text-center position-relative">
                                      {{--  <div class="position-absolute top-0 end-0">
                                            <span class="badge bg-danger sale_badge">ფასდაკლება</span>
                                        </div>
                                        --}}   

                                        <a href="{{ route('product.detail',$product->id) }}"><img data-src="{{ $product->get_thumb_image }}" style="height: 150px;" alt="" class="lazy mb-3 img-fluid" /></a>


                                        <div class="card-product-action">

                                            <a href="!#" class="btn-action" data-bs-toggle="tooltip" data-bs-html="true" title="რჩეულებში"><i class="bi bi-heart"></i></a>

                                        </div>
                                    </div>



                                    <h2 class="fs-6 " ><a href="{{ route('product.detail',$product->id) }}" class="text-inherit text-decoration-none">{{ $product->title }}</a></h2>
                                    <div>


                                        <div>
                                            <span class="text-dark main-price">{{ number_format($product->price,2) }} ₾</span>
{{--                                            <span class="text-decoration-line-through text-muted old_price">24₾</span>--}}
                                        </div>
                                    </div>

                                    <div class="d-flex justify-content-between align-items-center mt-3">


                                        <div>

                                            <a href="#!" class="btn-action compare-home-button" data-bs-toggle="tooltip" data-bs-html="true" aria-label="შედარების სიაში დამატება" data-bs-original-title="შედარება"><i class="bi bi-arrow-left-right"></i></a>


                                            <a href="javascript:void(0)" data-id="{{ $product->id }}" class="btn btn-primary btn-sm  add-to-cart-btn add-to-cart">
                                                <img src="{{asset('/assets/images/svg-icons/cart.svg')}}">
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
            <!----->

            <section>
                <div class="container">
                    <img src="assets/images/home/1.png" style="width:100%;">
                </div>
            </section>

            <section style="margin-top:30px;">
                <div class="container">

                <div class="row mrg-btn">
                        <div class="col-12 mb-3">

                            <h3 class="mb-1 sub-titles">ჩვენი ფილიალები საქართველოს მასშტაბით</h3>

                        </div>
                    </div>



                <div class="row">
<div class=" col-md-3 " >

  <table class="table table-bordered">
    <thead>
      <tr>
        <th>აირჩიეთ ფილიალი</th>
      </tr>
    </thead>
    <tbody id="t_points"></tbody>
  </table>
</div>
<div class=" col-md-9 ">
<div id="map" ></div>
</div></div>
                </div>
            </section>


        </div>
    </main>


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
