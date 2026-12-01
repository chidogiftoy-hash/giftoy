@extends('website.layouts.app')

@section('content')
    <main>

        <div class="mt-4">
            <div class="container">

                <div class="row mrg-btn">

                    <div class="col-12">

                        <nav aria-label="breadcrumb">
                            <!-- <ol class="breadcrumb mb-0">
                                <li class="breadcrumb-item"><a href="#!">მთავარი</a></li>

                                <li class="breadcrumb-item active" aria-current="page">პროდუქციის გვერდი</li>
                            </ol> -->

                            <div class="d-flex align-items-center justify-content-between" style="margin-bottom:20px;">

                                    <div class="ms-2 d-lg-none">
                                        <a class="btn btn-outline-gray-400 text-muted" data-bs-toggle="offcanvas" href="#offcanvasCategory" role="button" aria-controls="offcanvasCategory">
                                            <img src="/assets/images/icons/magnifying-glass.png" style="    height: 20px;">
                                            დააჭირეთ დეტალური ძიებისთვის
                                        </a>
                                    </div>
                                </div>
                        </nav>
                    </div>
                </div>
            </div>
        </div>

        <div class="mt-8 mb-lg-14 mb-8">

            <div class="container">

                <div class="row gx-10">

                    <aside class="col-lg-3 col-md-4 mb-6 mb-md-0">
                        <div class="offcanvas offcanvas-start offcanvas-collapse w-md-50" tabindex="-1" id="offcanvasCategory" aria-labelledby="offcanvasCategoryLabel">
                            <div class="offcanvas-header d-lg-none">
                                <h5 class="offcanvas-title" id="offcanvasCategoryLabel">Filter</h5>
                                <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
                            </div>
                            <div class="offcanvas-body ps-lg-2 pt-lg-0">
                            <form action="{{ route('products') }}">
                                <input hidden name="category_id" value="{{ \request()->category_id }}">
                                <div class="mb-8">
                                    <h5 class="mb-3">აირჩიეთ კატეგორია</h5>
                                    {{---
                                    <div class="my-4">

                                        <input type="search" class="form-control" placeholder="ძიება" />
                                    </div>
                                    ----}}
                                    @foreach($subCategories as $subCategory)
                                    <div class="form-check mb-2">
                                        <input class="form-check-input" type="checkbox" name="sub_categories[]" value="{{ $subCategory->infinati_sub_category_id }}" id="sub_cat_{{ $subCategory->id }}" @if(isset(\request()->sub_categories) && in_array($subCategory->infinati_sub_category_id,\request()->sub_categories)) checked @endif @checked($subCategory->infinati_sub_category_id == \request()->sub_category_id)/>
                                        <label class="form-check-label" for="sub_cat_{{ $subCategory->id }}">{{ $subCategory->title }}</label>
                                    </div>
                                    @endforeach
                                    {{-----
                                    <div class="form-check mb-2">

                                        <input class="form-check-input" type="checkbox" value="" id="eGrocery"  />
                                        <label class="form-check-label" for="ეზოს სათამაშოები">საბავშვო წიგნები</label>
                                    </div>
                                    <div class="form-check mb-2">

                                        <input class="form-check-input" type="checkbox" value="" id="eGrocery"  />
                                        <label class="form-check-label" for="ეზოს სათამაშოები">სასკოლო ნივთები
                                        </label>
                                    </div>
                                    <div class="form-check mb-2">

                                        <input class="form-check-input" type="checkbox" value="" id="eGrocery"  />
                                        <label class="form-check-label" for="ეზოს სათამაშოები">ველოსიპედები</label>
                                    </div>
                                    <div class="form-check mb-2">

                                        <input class="form-check-input" type="checkbox" value="" id="eGrocery"  />
                                        <label class="form-check-label" for="ეზოს სათამაშოები">გარე თამაშები
                                        </label>
                                    </div>
                                    <div class="form-check mb-2">

                                        <input class="form-check-input" type="checkbox" value="" id="eGrocery"  />
                                        <label class="form-check-label" for="ეზოს სათამაშოები">ხელოვნება და ხელნაკეთობა
                                        </label>
                                    </div>
                                    <div class="form-check mb-2">

                                        <input class="form-check-input" type="checkbox" value="" id="eGrocery"  />
                                        <label class="form-check-label" for="ეზოს სათამაშოები">წვეულების მარაგი
                                        </label>
                                    </div>
                                    <div class="form-check mb-2">

                                        <input class="form-check-input" type="checkbox" value="" id="eGrocery" checked />
                                        <label class="form-check-label" for="ეზოს სათამაშოები">ეზოს სათამაშოები</label>
                                    </div>
                                    <div class="form-check mb-2">

                                        <input class="form-check-input" type="checkbox" value="" id="eGrocery"  />
                                        <label class="form-check-label" for="ეზოს სათამაშოები">საბავშვო წიგნები</label>
                                    </div>
                                    <div class="form-check mb-2">

                                        <input class="form-check-input" type="checkbox" value="" id="eGrocery"  />
                                        <label class="form-check-label" for="ეზოს სათამაშოები">სასკოლო ნივთები
                                        </label>
                                    </div>
                                    <div class="form-check mb-2">

                                        <input class="form-check-input" type="checkbox" value="" id="eGrocery"  />
                                        <label class="form-check-label" for="ეზოს სათამაშოები">ველოსიპედები</label>
                                    </div>
                                    <div class="form-check mb-2">

                                        <input class="form-check-input" type="checkbox" value="" id="eGrocery"  />
                                        <label class="form-check-label" for="ეზოს სათამაშოები">გარე თამაშები
                                        </label>
                                    </div>
                                    <div class="form-check mb-2">

                                        <input class="form-check-input" type="checkbox" value="" id="eGrocery"  />
                                        <label class="form-check-label" for="ეზოს სათამაშოები">ხელოვნება და ხელნაკეთობა
                                        </label>
                                    </div>
                                    <div class="form-check mb-2">

                                        <input class="form-check-input" type="checkbox" value="" id="eGrocery"  />
                                        <label class="form-check-label" for="ეზოს სათამაშოები">წვეულების მარაგი
                                        </label>
                                    </div>
                                    -----}}

                                </div>
                                <div class="my-4">
                                <input type="text" name="title" class="form-control" placeholder="ჩაწერეთ სიტყვა და კოდი">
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
                                
                                {{----
                                <div class="mb-8 " >
                                    <h5 class="mb-3">რეიტინგი</h5>
                                    <div>

                                        <div class="form-check mb-2">

                                            <input class="form-check-input" type="checkbox" value="" id="ratingFive" />
                                            <label class="form-check-label" for="ratingFive">
                                                <i class="bi bi-star-fill text-warning"></i>
                                                <i class="bi bi-star-fill text-warning"></i>
                                                <i class="bi bi-star-fill text-warning"></i>
                                                <i class="bi bi-star-fill text-warning"></i>
                                                <i class="bi bi-star-fill text-warning"></i>
                                            </label>
                                        </div>

                                        <div class="form-check mb-2">

                                            <input class="form-check-input" type="checkbox" value="" id="ratingFour" checked />
                                            <label class="form-check-label" for="ratingFour">
                                                <i class="bi bi-star-fill text-warning"></i>
                                                <i class="bi bi-star-fill text-warning"></i>
                                                <i class="bi bi-star-fill text-warning"></i>
                                                <i class="bi bi-star-fill text-warning"></i>
                                                <i class="bi bi-star text-warning"></i>
                                            </label>
                                        </div>

                                        <div class="form-check mb-2">

                                            <input class="form-check-input" type="checkbox" value="" id="ratingThree" />
                                            <label class="form-check-label" for="ratingThree">
                                                <i class="bi bi-star-fill text-warning"></i>
                                                <i class="bi bi-star-fill text-warning"></i>
                                                <i class="bi bi-star-fill text-warning"></i>
                                                <i class="bi bi-star text-warning"></i>
                                                <i class="bi bi-star text-warning"></i>
                                            </label>
                                        </div>

                                        <div class="form-check mb-2">

                                            <input class="form-check-input" type="checkbox" value="" id="ratingTwo" />
                                            <label class="form-check-label" for="ratingTwo">
                                                <i class="bi bi-star-fill text-warning"></i>
                                                <i class="bi bi-star-fill text-warning"></i>
                                                <i class="bi bi-star text-warning"></i>
                                                <i class="bi bi-star text-warning"></i>
                                                <i class="bi bi-star text-warning"></i>
                                            </label>
                                        </div>

                                        <div class="form-check mb-2">

                                            <input class="form-check-input" type="checkbox" value="" id="ratingOne" />
                                            <label class="form-check-label" for="ratingOne">
                                                <i class="bi bi-star-fill text-warning"></i>
                                                <i class="bi bi-star text-warning"></i>
                                                <i class="bi bi-star text-warning"></i>
                                                <i class="bi bi-star text-warning"></i>
                                                <i class="bi bi-star text-warning"></i>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                                ----}}
                                <div class="mb-8 position-relative mt-4">

                                    <div class="position-absolute p-5 py-8">
                                        <!-- <h3 class="mb-0 text-white">საახალწლო ფასდაკება</h3> -->

                                    </div>

                                    <img src="assets/images/slider/1.jpg" style="height:200px;object-fit: cover;" alt="" class="img-fluid rounded" />

                                </div>
                                
                            </div>
                        </div>
                    </aside>

                    <style>
                        .card-product {
                            margin-bottom:40px;
                        }
                    </style>
                    <section class="col-lg-9 col-md-12">

                        <div class="d-lg-flex justify-content-between align-items-center">
                            <div class="mb-3 mb-lg-0">
                                <p class="mb-0">

                                    ნაპოვნია <span class="text-dark">{{ $products->total() }}</span> პროდუქტი
                                </p>
                            </div>


                            <div class="d-md-flex justify-content-between align-items-center">
                                

                                <div class="d-flex mt-2 mt-lg-0">
                                    <div class="me-2 flex-grow-1">

                                        <select class="form-select" id="show_limit" onchange="sortChange()">
                                            <option selected value="50">ჩვენება: 50</option>
                                            <option value="10">10</option>
                                            <option value="20">20</option>
                                            <option value="30">30</option>
                                        </select>
                                    </div>
                                    <div>

                                        <select class="form-select" id="sortby" onchange="sortChange()">
                                            <option selected value="">სტანდარტული წყობა</option>
                                            <option value="price_asc" @if(\request()->sort_by == 'price_asc') selected @endif>ფასი ზრდადი</option>
                                            <option value="price_desc" @if(\request()->sort_by == 'price_desc') selected @endif>ფასი კლებადი</option>
                                            <option value="date_asc" @if(\request()->sort_by == 'date_asc') selected @endif>თარიღი ზრდადი</option>
                                            <option value="date_desc" @if(\request()->sort_by == 'date_desc') selected @endif>თარიღი კლებადი</option>

                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>


                        <div class="row g-4 row-cols-xl-4 row-cols-lg-3 row-cols-2 row-cols-md-2 mt-2">
                        {{----
                            @foreach($products as $product)
                            <div class="item">

                                <div class=" card-product">
                                    <div class="card-body">

                                        <div class="text-center position-relative">
                                            
                                            <div class="position-absolute top-0 end-0">
                                                <span class="badge bg-danger sale_badge">ფასდაკლება</span>
                                            </div>
                                        

                                            <a href="{{ route('product.detail',$product->id) }}"><img src="{{ $product->get_thumb_image }}" style="height: 150px;" alt="" class="mb-3 img-fluid" /></a>


                                            <div class="card-product-action">

                                                <a href="!#" class="btn-action" data-bs-toggle="tooltip" data-bs-html="true" title="რჩეულებში"><i class="bi bi-heart"></i></a>
                                                <a href="#!" class="btn-action" data-bs-toggle="tooltip" data-bs-html="true" title="შედარება"><i class="bi bi-arrow-left-right"></i></a>
                                            </div>
                                        </div>



                                        <h2 class="fs-6 title_top_solid" ><a href="{{ route('product.detail',$product->id) }}" class="text-inherit text-decoration-none">{{ $product->title }}</a></h2>
                                        <div>


                                            <div>
                                                <span class="text-dark main-price">{{ number_format($product->price,2) }} ₾</span>
                                            </div>
                                        </div>

                                        <div class="d-flex justify-content-between align-items-center mt-3">


                                            <div>

                                                <a href="#!" class="btn-action compare-home-button" data-bs-toggle="tooltip" data-bs-html="true" aria-label="შედარების სიაში დამატება" data-bs-original-title="Compare"><i class="bi bi-arrow-left-right"></i></a>


                                                <a href="javascript:void(0)" data-id="{{ $product->id }}" class="btn btn-primary btn-sm add-to-cart-btn add-to-cart">
                                                    <img src="assets/images/svg-icons/cart.svg">
                                                    დამატება
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            @endforeach
                            -----}}
<div id="posts-container" class="row mt-8" style="width: 100%;">
   
      <!-- Posts will be displayed here -->

  
    </div>
                        </div>
{{--
                        {{ $products->withQueryString()->links() }}
                        
                        <div class="row mt-8">
                            <div class="col">

                                <nav>
                                    <ul class="pagination">
                                        <li class="page-item disabled">
                                            <a class="page-link mx-1" href="#" aria-label="Previous">
                                                <i class="feather-icon icon-chevron-left"></i>
                                            </a>
                                        </li>
                                        <li class="page-item"><a class="page-link mx-1 active" href="#">1</a></li>
                                        <li class="page-item"><a class="page-link mx-1" href="#">2</a></li>

                                        <li class="page-item"><a class="page-link mx-1" href="#">...</a></li>
                                        <li class="page-item"><a class="page-link mx-1" href="#">12</a></li>
                                        <li class="page-item">
                                            <a class="page-link mx-1" href="#" aria-label="Next">
                                                <i class="feather-icon icon-chevron-right"></i>
                                            </a>
                                        </li>
                                    </ul>
                                </nav>
                            </div>
                        </div>
                      --}}
                    </section>
                </div>
            </div>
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
        if(($(window).scrollTop() + $(window).height()) >= ($(document).height() - 1000) && !loading) {
            loadPosts();
        }
    });
});

function loadPosts() {
    if (nextPageUrl && !loading) {
        loading = true; // Set loading to true to prevent multiple requests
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
                nextPageUrl = response.next_page_url; // Update the next page URL
                displayPosts(response.data);
                loading = false; // Reset loading flag after successful response
            },
            error: function(xhr, status, error) {
                console.error('Error loading posts:', error);
                loading = false; // Reset loading flag on error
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
        <div class="col-6 col-md-4">
        <div class="item">

                                <div class=" card-product">
                                    <div class="card-body">

                                        <div class="text-center position-relative">



                                            <a href="${route}"><img src="${post.get_thumb_image}" style="height: 150px; width: 100%; object-fit: contain;" alt="" class=" mb-3 img-fluid" /></a>


                                            
                                        </div>



                                        <h2 class="fs-6 " ><a href="${route}" class="text-inherit text-decoration-none">${post.title}</a></h2>
                                        <div>


                                            <div>

                                                <span class="text-dark main-price">${ post.sale_price } ₾</span>
                                                ${post.sale_price < post.price ? `
                                                <span class="text-decoration-line-through text-muted" style="text-align:right;margin-left:20%;">${post.price.toFixed(2)} ₾</span>
                                                ` : ''}
                                            </div>
                                            
                                        </div>

                                        <div class="d-flex justify-content-between align-items-center mt-3">


                                            <div>


                                                <a href="javascript:void(0)" data-id="${post.id}" class="btn btn-primary btn-sm add-to-cart-btn add-to-cart">
                                                    <img src="assets/images/svg-icons/cart.svg">
                                                    დამატება
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                </div> </div>
                            </div>`;

        postsContainer.append(postHtml);
    });
}
    </script>



@endpush
