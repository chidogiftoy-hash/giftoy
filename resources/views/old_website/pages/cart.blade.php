@extends('website.layouts.app')

@section('content')


<main>

<div class="mt-4">
    <div class="container">

        <div class="row mrg-btn">

            <div class="col-12">

                <nav aria-label="breadcrumb">
                    <ol class="breadcrumb mb-0">
                        <li class="breadcrumb-item"><a href="#!">მთავარი</a></li>

                        <li class="breadcrumb-item active" aria-current="page">კალათა</li>
                    </ol>
                </nav>
            </div>
        </div>
    </div>
</div>

<style>

.list-group-item {
    background-color: #fff0;

}

.color-primary {
color:#FF7300!important;
}
.text-success {
    color:#FF7300!important;
}
.btn-back-white {
    background-color: #fff!important;
    height: 45px!important;
}
</style>
@php
$sub_total = 0
@endphp
<section class="mb-lg-14 mb-8 mt-8">
            <div class="container">

               <div class="row">
                  <div class="col-12">

                     <div class="card py-1 border-0 mb-8">
                        <div>
                           <h1 class="fw-bold">კალათა</h1>

                        </div>
                     </div>
                  </div>
               </div>

               <div class="row">
                  <div class="col-lg-8 col-md-7">
                     <div class="py-3">
                     <div class="buy-together">
                        <ul class="list-group list-group-flush">

                        @if($data->count()>0)

                        @php
                        $sub_total          = 0;
                        $product_categories = [];

                    @endphp
                    @foreach ($data as $item)


                           <li class="list-group-item py-3 ps-0 border-top cart-row">

                              <div class="row align-items-center">
                                 <div class="col-6 col-md-6 col-lg-7">
                                    <div class="d-flex">
                                       <img src="{{ $item->product->get_image }}" alt="Ecommerce" class="icon-shape icon-xxl" />
                                       <div class="ms-3">

                                          <a href="{{ route('product.detail',['id' => $item->product->id,'slug' => $item->product->slug]) }}" class="text-inherit">
                                             <h6 class="mb-0">{{$item->product->title}}</h6>
                                          </a>


                                          <div class="mt-2 small lh-1">
                                             <a href="javascript:void(0)" class="text-decoration-none text-inherit remove-cart" data-id="{{$item->id}}">
                                                <span class="me-1 align-text-bottom" >
                                                   <svg
                                                      xmlns="http://www.w3.org/2000/svg"
                                                      width="14"
                                                      height="14"
                                                      viewBox="0 0 24 24"
                                                      fill="none"
                                                      stroke="currentColor"
                                                      stroke-width="2"
                                                      stroke-linecap="round"
                                                      stroke-linejoin="round"
                                                      class="feather feather-trash-2 text-success">
                                                      <polyline points="3 6 5 6 21 6"></polyline>
                                                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                      <line x1="10" y1="11" x2="10" y2="17"></line>
                                                      <line x1="14" y1="11" x2="14" y2="17"></line>
                                                   </svg>
                                                </span>
                                                <span class="text-muted color-primary">წაშლა</span>
                                             </a>
                                          </div>

                                          @if(currentUser()->hasRole('თანამშრომელი') && currentUser()->stock_id)
                                          მარაგში: {{ $item->product->product_stocks()->where('stock_id',currentUser()->stock->infinati_stock_id)->first()->quantity ?? '' }}
                                          @endif
                                       </div>
                                    </div>
                                 </div>

                                 <div class="col-4 col-md-3 col-lg-3">

                                    <div class="input-group input-spinner">
                                       <input type="button" value="-" class="button-minus btn btn-sm btn-back-white qtybutton" data-field="quantity" />
                                       <input data-id="{{$item->id}}" data-price="{{$item->product->price}}" data-sale-price="{{$item->product->sale_price}}" class="quantity-field form-control-sm form-input btn-back-white quantity" type="number" min="1" step="1" value="{{$item['quantity']}}"  />
                                       <input type="button" value="+" class="button-plus btn btn-sm btn-back-white qtybutton inc" data-field="quantity" />
                                    </div>
                                 </div>

                                 <div class="col-2 text-lg-end text-start text-md-end col-md-2">
                                    <span class="fw-bold color-primary total_price_sale"> {{ $item->product->sale_price * $item['quantity'] }} ₾</span>
                                    @if($item->product->sale_price < $item->product->price)
                                    <br><span class="fw-bold color-primary total_price"> <del>{{ $item->product->price * $item['quantity'] }} ₾</del></span>
                                    @endif
                                    {{-----
                                    @if(Auth::check())
                                       @if($item->product->is_hot_offer == 0)
                                       
                                       <br><span class="fw-bold color-primary total_price_sale"> {{ $item->product->sale_price * $item['quantity'] }} ₾</span>
                                       @endif
                                    @endif
                                    ------}}
                                 </div>
                              </div>
                           </li>
                           @php $sub_total += $item->product->sale_price*$item['quantity'] @endphp
                    @endforeach

@endif

                        </ul>
                        </div>
                        <div class="d-flex justify-content-between mt-4">
                        <a href="{{route('products')}}" class="btn btn-dark" style="opacity: 0;">ყიდვის გაგრძელება</a>
                           <a href="{{route('user.checkout')}}" class="btn btn-primary" style="opacity: 0;">გადახდის გვერდზე გადასვლა</a>
       
                        </div>
                     </div>
                  </div>


                  <div class="col-12 col-lg-4 col-md-5">

                     <div class="mb-5 card mt-6">
                        <div class="card-body p-6">

                           <h2 class="h5 mb-4">გადახდის დეტალები</h2>
                           <div class="card mb-2">

                              <ul class="list-group list-group-flush">

                                 <li class="list-group-item d-flex justify-content-between align-items-start">
                                    <div class="me-auto">
                                       <div>სულ თანხა</div>
                                    </div>
                                    <span class="cartSubtotal">{{number_format($sub_total, 2)}}</span> ₾
                                 </li>

                              {{--
                                 <li class="list-group-item d-flex justify-content-between align-items-start">
                                    <div class="me-auto">
                                       <div>მიწოდება</div>
                                    </div>
                                    <span>0 ₾</span>
                                 </li>
                                
                                 <li class="list-group-item d-flex justify-content-between align-items-start">
                                    <div class="me-auto">
                                       <div class="fw-bold">სულ თანხა</div>
                                    </div>
                                    <span class="fw-bold cartSubtotal" id="cartSubtotal">{{ number_format($sub_total,2) }}</span> ₾
                                 </li>
                                 --}}
                              </ul>
                           </div>
                           
                           <div class="d-grid mb-1 mt-4">
                           <p style="text-align:center; color:red; font-size:21px">მაღალი მოთხოვნიდან გამომდინარე საახალწლო პერიოდში ონლაინ შეკვეთა დროებით მიუწვდომელია, ბოდიშს გიხდით შექმნილი უსიამოვნებისთვის!</p>
                           {{----
                              <a href="{{route('user.checkout')}}" class="btn btn-primary btn-lg d-flex justify-content-between align-items-center" type="submit">
                                 გადახდის გვერდზე გადასვლა
                              </a>
                              -----}}
                           </div>
                           @if(currentUser()->hasRole('საბითუმო') || currentUser()->hasRole('თანამშრომელი') || currentUser()->hasRole('ადმინისტრატორი'))
                           <div class="d-grid mb-1 mt-4">

                              <a href="{{route('user.checkout.invoice')}}" class="btn btn-primary btn-lg d-flex justify-content-between align-items-center" type="submit">
                                 ინვოისით გადახდა
                              </a>
                              
                           </div>
                           @endif
                           <p>
                              <small>
                                 ვეთანხმები
                                 <a href="#!">წესებს</a>
                                 და
                                 <a href="#!">პირობებს.</a>
                              </small>
                           </p>



                        </div>
                     </div>
                  </div>
               </div>
            </div>
         </section>


</main>


@endsection

@push('js')
    <script>
    $(document).ready(function() {
      var cartSubtotal = parseFloat('{{$sub_total??0}}');
        sessionStorage.setItem('subtotal', cartSubtotal);
      //   console.log(cartSubtotal)
   });

    
      
        $('.quantity input[type=number]').on('keyup',function(){
            // console.log(this.value)
            updateCart($(this), this.value)
        });

        $('.qtybutton').on('click',function(){
            var couponAmount = parseFloat($('#couponAmount').text()).toFixed(2);
            if(couponAmount > 0) {
                notify('error', 'You have applied a coupon on your cart. If you want to update your cart, at first remove the coupon.');
                return false;
            }

            var oldValue = $(this).parents('.cart-row').find('input[type=number]').val();
            console.log(oldValue)
            if ($(this).hasClass('inc')) {
                var qty = parseFloat(oldValue) + 1;
                $(this).parents('.cart-row').find('input[type=number]').val(parseFloat(oldValue) + 1)
            } else {
                if (oldValue > 1) {
                    var qty = parseFloat(oldValue) - 1;
                    $(this).parents('.cart-row').find('input[type=number]').val(parseFloat(oldValue) - 1)
                } else {
                    qty = 1;
                }
            }
            // console.log(qty)
            updateCart($(this), qty)
        });

        function updateCart(obj, qty) {
            var parent      = obj.parents('.cart-row');
            var sub_total   = formatNumber($('.cartSubtotal').text());
            // console.log(sub_total,"gs")
            var prev_total  = formatNumber(parent.find('.total_price').text());
            console.log(prev_total)
            var price       = formatNumber(parent.find('input[type=number]').data('price'));
            var salePrice       = formatNumber(parent.find('input[type=number]').data('sale-price'));
            var total       = qty*price;
            var totalSalePrice       = qty*salePrice;
            console.log(totalSalePrice)
            if(parent.find('.total_price').text()){
                var dif         = total - parseFloat(prev_total);    
            }else{
                var dif         = total - 0;
            }
            
            // console.log(parent.find('.total_price').text(),'ssss')
            var subtotal    = (parseFloat(sub_total) + parseFloat(dif));
            var id          = $(parent).find('input[type=number]').data('id');
            // console.log(qty)
            var data        = {quantity:qty};

            $.ajax({
                headers: {"X-CSRF-TOKEN": "{{ csrf_token() }}"},
                url: "{{route('update-cart-item', '')}}"+"/"+id,
                method:"post",
                data: data,
                success: function(response){
                    // console.log(response)
                    if(response.error){
                        $('.quantity input[type=number]').val(response.qty)
                        notify('error', response.error);
                    }else{
                        $('#cartSubtotal').text(parseFloat(subtotal).toFixed(2));
                        $('.cartSubtotal').text(response.total_price.toFixed(2));
                        // console.log(parseFloat(subtotal))
                        sessionStorage.setItem('subtotal', subtotal.toFixed(2));
                        parent.find('.total_price').text(parseFloat(total.toFixed(2)) + ' ₾');
                        parent.find('.total_price_sale').text(parseFloat(totalSalePrice.toFixed(2)) + ' ₾');
                        // getCartTotal();
                        getCartData();
                        $('#finalTotal').text(parseFloat((subtotal - parseFloat($('#couponAmount').text())).toFixed(2)));
                    }
                }
            });
        }

        function formatNumber(number){
            return parseFloat(number);
        }
    </script>
@endpush
