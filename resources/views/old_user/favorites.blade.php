@extends('website.layouts.app')

@section('content')

  
<style>

td {
    padding: 10px 10px 10px 0px!important;
}
div.zoom img {
    height:220px;
    object-fit: contain;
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
                          
                                <li class="breadcrumb-item active" aria-current="page">რჩეულები</li>
                            </ol>
                        </nav>
                    </div>
                </div>
            </div>
        </div>
         
         <section>
            <div class="container">
      
               <div class="row">
            
                  <div class="col-12">
                     <div class="d-flex justify-content-between align-items-center d-md-none py-4">
                
                        <h3 class="fs-5 mb-0">პარამეტრები</h3>
                     
                        <button
                           class="btn btn-outline-gray-400 text-muted d-md-none btn-icon btn-sm ms-3"
                           type="button"
                           data-bs-toggle="offcanvas"
                           data-bs-target="#offcanvasAccount"
                           aria-controls="offcanvasAccount">
                           <i class="bi bi-text-indent-left fs-3"></i>
                        </button>
                     </div>
                  </div>
            
                  <div class="col-lg-3 col-md-4 col-12 border-end d-none d-md-block">
                     <div class="pe-lg-10">
                      
                     @include('user.general.sidebar')
                     </div>
                  </div>
                  <div class="col-lg-9 col-md-8 col-12">
                     <div class="py-6 p-md-6 ">
                        
                        <h2 class="mb-6">რჩეულები</h2>
                     

                        <!-- -->
                        <div class="row g-4 row-cols-xl-4 row-cols-lg-3 row-cols-2 row-cols-md-2 mt-2">

@foreach($products as $product)
<div class="item">

<div class=" card-product">
<div class="card-body">

<div class="text-center position-relative">
<div class="position-absolute top-0 end-0">
<span class="badge bg-danger sale_badge">ფასდაკლება</span>
</div>


<a href="#!"><img src="{{ $product->get_image }}" style="height: 150px;" alt="" class="mb-3 img-fluid" /></a>



</div>



<h2 class="fs-6 title_top_solid" ><a href="#!" class="text-inherit text-decoration-none">{{ $product->title }}</a></h2>
<div>


<div>
<span class="text-dark main-price">150 ₾</span>

</div>
</div>

<div class="d-flex justify-content-between align-items-center mt-3">


<div>


<a href="javascript:void(0)" onclick="saveProductFavorite({{ $product->id }})" class="btn btn-primary btn-sm  add-to-cart-btn add-to-cart">
<img src="assets/images/svg-icons/cart.svg">
წაშლა
</a>
</div>
</div>
</div>
</div>
</div>
@endforeach

                       
                        
                        <!-- ... -->
                     </div>
                  </div>
               </div>
            </div>
         </section>
      </main>

@endsection
@push('js')
    <script>
        function saveProductFavorite(id) {
            let action;
            action = 1;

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
                    // location.reload()
                    console.log(data)
                    if (data.status == 1) {
                        window.location.reload()
                    }
                }
            });
        }
    </script>
@endpush
