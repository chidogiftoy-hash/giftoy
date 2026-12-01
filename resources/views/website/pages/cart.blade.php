@extends('website.layouts.app')

@section('content')



<section class="aq-category-hero">

  <div class="container">



      <a href="/products"
         class="aq-back-btn">

          <i class="bi bi-arrow-left"></i>

          განაგრძე შოპინგი

      </a>


      <h1 class="aq-category-title">

          კალათა

      </h1>




  </div>

</section>

<style>
.gt-free-shipping{

display:flex;
align-items:center;
gap:18px;

background:#fff;

border:2px solid #f3edf8;

border-radius:14px;

padding: 15px 25px;

box-shadow:0 12px 35px rgba(69,25,82,.08);

}

.gt-free-icon{

width:40px;
height:40px;

border-radius:12px;

background:#FFF4E8;

display:flex;
align-items:center;
justify-content:center;

flex-shrink:0;

}

.gt-free-icon i{

font-size:22px;

color:#ff7a00;

}

.gt-free-content{

flex:1;

}

.gt-free-content h4{

margin:0 0 5px;

font-size:13.5px;

font-weight:500;

color:#40384E;

line-height:1.4;
font-family:'FiraGO';

}

.gt-price-left{

color:#ff7a00;

font-weight:800;

}

.gt-free-content strong{

color:#451952;

font-weight:800;

}

.gt-progress{

width:100%;

height:10px;

border-radius:50px;

background:#F6F2FA;

overflow:hidden;
margin-left: 0px;
}

.gt-progress-fill{

height:100%;

width:70%;

background:linear-gradient(90deg,#ff7a00,#ff8c1a);

border-radius:50px;

transition:width .5s ease;

}
@media(max-width:991px){

.gt-free-shipping{

    padding:25px;

    gap:18px;

}

.gt-free-content h4{

    font-size:24px;

}

.gt-free-icon{

    width:70px;
    height:70px;

}

.gt-free-icon i{

    font-size:34px;

}

}

@media(max-width:767px){

.gt-free-shipping{

    flex-direction:column;

    text-align:center;

}

.gt-free-content h4{

    font-size:20px;

}

}

/* ===================================
   CART PAGE
=================================== */

.gt-cart-page{

background:#fff;

border:2px solid #f3edf8;

border-radius:32px;

overflow:hidden;

box-shadow:0 10px 40px rgba(69,25,82,.08);

}

/* ===================================
HEADER
=================================== */

.gt-cart-header{

display:flex;

justify-content:space-between;

align-items:center;

padding:35px 40px;

border-bottom:1px solid #f1edf7;
background:  #FAF8FB;

}

.gt-cart-title h2{

margin:0;

font-size:23px;

font-weight:800;

color:#32163f;

}

.gt-cart-title span{

display:inline-flex;

align-items:center;

justify-content:center;

width:46px;

height:46px;

margin-left:12px;

border-radius:50%;

background:#4b1d61;

color:#fff;

font-size:20px;

}

.gt-clear-cart{

border:none;

background:none;

color:#8f8097;

font-size:18px;

font-weight:600;

cursor:pointer;

transition:.25s;

}

.gt-clear-cart:hover{

color:#ff7a00;

}

/* ===================================
PRODUCT
=================================== */

.gt-cart-product{

display:flex;

gap:35px;

padding:34px 40px;

border-bottom:1px solid #f3edf8;

align-items:flex-start;

transition:.3s;

}

.gt-cart-product:hover{

background:#fcfbfd;

}

/* ===================================
IMAGE
=================================== */

.gt-product-image{

position:relative;

width:115px;

height:115px;

flex-shrink:0;

border-radius:22px;

overflow:hidden;

background:#fafafa;

}

.gt-product-image img{

width:100%;

height:100%;

object-fit:cover;

transition:.35s;

}

.gt-cart-product:hover img{

transform:scale(1.05);

}

/* ===================================
BADGES
=================================== */

.gt-badge-sale{

position:absolute;

top:12px;

left:12px;

background:#ff6b00;

color:#fff;

padding:8px 14px;

border-radius:12px;

font-size:14px;

font-weight:700;

z-index:2;

}

.gt-badge-new{

position:absolute;

top:12px;

left:12px;

background:#b8ef2e;

color:#fff;

padding:8px 14px;

border-radius:12px;

font-size:14px;

font-weight:700;

}

/* ===================================
INFO
=================================== */

.gt-product-info{

flex:1;

}

.gt-product-info h3{

margin:0 0 18px;

font-size:17px;

line-height:1.3;

color:#2f183d;

font-family: 'FiraGO';
font-weight:800;

}

.gt-stock{

display:flex;

align-items:center;

gap:10px;

color:#1ea64a;

font-size:20px;

font-weight:700;

}

.gt-stock.warning{

color:#ff7a00;

}

.gt-dot{

width:12px;

height:12px;

border-radius:50%;

}

.gt-dot.green{

background:#1ea64a;

}

.gt-dot.orange{

background:#ff7a00;

}

/* ===================================
RIGHT
=================================== */

.gt-product-price{

width:210px;

text-align:right;

}

/* ===================================
ACTIONS
=================================== */

.gt-actions{

display:flex;

justify-content:flex-end;

gap:10px;

margin-bottom:10px;

}

.gt-actions button{

width:34px;

height:34px;

border:none;

border-radius:12px;

background:#faf6fb;

color:#4b1d61;

cursor:pointer;

transition:.25s;

font-size:18px;

}

.gt-actions button:hover{

background:#4b1d61;

color:#fff;

}

/* ===================================
PRICE
=================================== */

.gt-product-price del{

display:block;

color:#9d95a6;

font-size:14px;

margin-bottom:2px;

}

.gt-product-price strong{

display:block;

font-size:30px;

color:#341944;

font-weight:900;

line-height:1;

}

.gt-product-price small{

display:block;

margin-top:10px;

color:#8d8295;

font-size:20px;

}

/* ===================================
QTY
=================================== */

.gt-qty{

display:flex;

margin-top:22px;

border:2px solid #eadff3;

border-radius:18px;

overflow:hidden;

}

.gt-qty button{

width:54px;

height:54px;

border:none;

background:#fff;

cursor:pointer;

font-size:24px;

color:#4b1d61;

transition:.25s;

}

.gt-qty button:hover{

background:#4b1d61;

color:#fff;

}

.gt-qty span{

width:60px;

display:flex;

align-items:center;

justify-content:center;

font-size:24px;

font-weight:800;

}

/* ===================================
FOOTER
=================================== */

.gt-cart-footer{

padding:35px;

display:flex;

gap:18px;

background:#fbf9fc;

}

.gt-promo{

flex:1;

display:flex;

align-items:center;

border:2px solid #eadff3;

border-radius:20px;

overflow:hidden;

background:#fff;

}

.gt-promo i{

width:70px;

text-align:center;

color:#7b4c97;

font-size:22px;

}

.gt-promo input{

flex:1;

height:60px;

border:none;

outline:none;

font-size:18px;

}

.gt-cart-btn{

width:220px;

border:none;

border-radius:20px;

background:#4b1d61;

color:#fff;

font-size:20px;

font-weight:700;

transition:.3s;

}

.gt-cart-btn:hover{

background:#ff7a00;

}

/* ===================================
MOBILE
=================================== */

@media(max-width:991px){

.gt-cart-product{

flex-direction:column;

}

.gt-product-price{

width:100%;

text-align:left;

}

.gt-actions{

justify-content:flex-start;

}

.gt-cart-footer{

flex-direction:column;

}

.gt-cart-btn{

width:100%;

}

.gt-product-info h3{

font-size:28px;

}

.gt-product-price strong{

font-size:38px;

}

}
.gt-cart-header {

background:  #FAF8FB;
padding: 15px 30px;
}
.gt-cart-title span {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    margin-left: 12px;
    border-radius: 50%;
    background: #4b1d61;
    color: #fff;
    font-size: 12px;
    margin-top: -3px;
}

.gt-cart-page {
   border-radius: 14px;
}
.gt-cart-page {
   margin-top: 20px;
}
.gt-clear-cart {
   font-size: 12px;
}
.gt-qty {
   display: flex;
    margin-top: 12px;
    border: 2px solid #eadff3;
    border-radius: 18px;
    overflow: hidden;
    margin-right: 0px;
    height: 40px;
    width: 100px;
}
.gt-qty input {
   font-size: 15px;
}
.gt-promo input {
   font-size: 13px!important;
   height: 40px;
}
.gt-cart-btn {
   font-size: 13px;
}
</style>
<style>
.gt-summary-card{

background:#fff;

border:2px solid #f3edf8;

border-radius:14px;

overflow:hidden;

box-shadow:0 10px 35px rgba(69,25,82,.08);

}

.gt-summary-title{

padding:38px;

margin:0;

font-size:23px;

font-weight:800;

color:#33173f;

border-bottom:1px solid #f1edf6;

}

.gt-summary-body{

padding:20px 20px;

}

.gt-summary-row{

display:flex;

justify-content:space-between;

align-items:center;

margin-bottom:15px;

font-size:22px;

}

.gt-summary-row span{

color:#8a7f92;

}

.gt-summary-row strong{

color:#341944;

font-size:14px;

}

.gt-discount-badge{

margin-left:10px;

padding:6px 12px;

background:#dff4e7;

color:#17944d;

border-radius:10px;

font-size:12px;

font-weight:700;

}

.gt-summary-total{

display:flex;

justify-content:space-between;

align-items:flex-end;

padding: 0px 0;
margin-bottom: 20px;

}

.gt-summary-total h4{

font-size:24px;

color:#32163f;

margin:0;

}

.gt-summary-total h2{

font-size:34px;

font-weight:900;

color:#341944;

margin:0;

}

.gt-summary-total small{

color:#9d93a5;

font-size:14px;

}

.gt-checkout-btn{

width:100%;

height:72px;

border:none;

border-radius:22px;

background:#ff7900;

color:#fff;

font-size:24px;

font-weight:700;

transition:.3s;

margin-bottom:45px;

}

.gt-checkout-btn:hover{

background:#ff8f20;

transform:translateY(-3px);

box-shadow:0 20px 35px rgba(255,121,0,.3);

}

.gt-payment-title{

text-align:center;

font-size:14px;

color:#7d7388;

margin-bottom:15px;

font-weight:600;

}

.gt-payment-methods{

/* display:flex;

justify-content:center;

gap:14px;

flex-wrap:wrap; */

}

.gt-payment-methods img{

width:100%;


}

.gt-payment-methods img:hover{

transform:translateY(-4px);

border-color:#ff7900;

}

.gt-summary-title {
   padding: 20px 24px;
}
.gt-summary-row {
   font-size: 14px;
}
.gt-checkout-btn {
   box-shadow: 0px 10px 24px 0px #FF730052;

}
.gt-checkout-btn {
    width: 100%;
    height: 52px;
    border: none;
    border-radius: 22px;
    background: #ff7900;
    color: #fff;
    font-size: 14px;
    font-weight: 700;
    transition: .3s;
    margin-bottom: 25px;
}



@media (max-width: 600px) {

    .gt-product-info h3 {
        font-size: 15px;
    }

    .gt-cart-product {
        flex-direction: row;
    }
    .gt-product-price strong {
        font-size: 28px;
}

.gt-cart-product {
    display: flex;
    gap: 15px;
    padding: 14px 10px;
}


}
.gt-cart-page {
    margin-bottom: 20px;
    margin-top: 0px;
}

}


</style>
@php
$sub_total = 0
@endphp


<section>

<div class="container">

<div class="row">
<div class="col-md-9">


{{--
<div class="gt-free-shipping">

    <div class="gt-free-icon">
        <i class="bi bi-truck"></i>
    </div>

    <div class="gt-free-content">

        <h4>

            დაგრჩა მხოლოდ

            <span class="gt-price-left">
                14 ₾
            </span>

            და მიიღებ

            <strong>
                უფასო მიწოდებას
            </strong>

            საქართველოს მასშტაბით 🎉

        </h4>

        <div class="gt-progress">

            <div class="gt-progress-fill" style="width:72%"></div>

        </div>

    </div>

</div>
--}}

<!-- cart -->

<div class="gt-cart-page">

    <div class="gt-cart-header">

        <div class="gt-cart-title">

            <h2>

                პროდუქტები

                <span>{{ $carts->count() }}</span>

            </h2>

        </div>

        <button class="gt-clear-cart">

            <i class="bi bi-trash"></i>

            კალათის გასუფთავება

        </button>

    </div>



    @if($data->count()>0)

@php
$sub_total          = 0;
$original_sub_total          = 0;
$product_categories = [];

@endphp
@foreach ($data as $item)


    <div class="gt-cart-product cart-row">

        <!-- Image -->

        <div class="gt-product-image">

            <span class="gt-badge-sale">
                -20%
            </span>

            <img src="{{ $item->product->get_image }}">

        </div>



        <!-- Info -->

        <div class="gt-product-info">

            <h3>

            {{$item->product->title}}

            </h3>


            {{--
            <div class="gt-stock">

                <span class="gt-dot green"></span>

                @if(currentUser()->hasRole('თანამშრომელი') && currentUser()->stock_id)
                მარაგში {{ $item->product->product_stocks()->where('stock_id',currentUser()->stock->infinati_stock_id)->first()->quantity ?? '' }}
                                          @endif




            </div>

            --}}
        </div>



        <!-- Price -->

        <div class="gt-product-price">

            <div class="gt-actions">

                <button>

                    <i class="bi bi-heart"></i>

                </button>

                <button class="remove-cart" data-id="{{$item->id}}">

                    <i class="bi bi-trash"></i>

                </button>

            </div>
            @if($item->product->sale_price < $item->product->price)
            <del>

            {{ $item->product->price * $item['quantity'] }} ₾

            </del>
            @endif
            <strong>

            {{ $item->product->sale_price * $item['quantity'] }} ₾

            </strong>





            <div class="gt-qty">

            <input type="button" value="-" class="button-minus btn btn-sm btn-back-white qtybutton" data-field="quantity" />


                <input data-id="{{$item->id}}" data-price="{{$item->product->price}}" data-sale-price="{{$item->product->sale_price}}" class="quantity-field form-control-sm form-input btn-back-white quantity" type="number" min="1" step="1" value="{{$item['quantity']}}"  />


                <input type="button" value="+" class="button-plus btn btn-sm btn-back-white qtybutton inc" data-field="quantity" />

            </div>

        </div>

    </div>




    @php
        $sub_total += $item->product->sale_price*$item['quantity'];
        $original_sub_total += $item->product->price*$item['quantity'];

    @endphp
                    @endforeach

@endif



    <!-- Footer -->

    {{--
    <div class="gt-cart-footer">

        <div class="gt-promo">

            <i class="bi bi-ticket-perforated"></i>

            <input
                type="text"
                placeholder="გაქვს პრომოკოდი? შეიყვანე აქ...">

        </div>

        <button class="gt-cart-btn">

            გაგრძელება

        </button>

    </div>
    --}}

</div>

<!-- ... cart end -->

</div>

<div class="col-md-3">
<div class="gt-summary-card">

    <h3 class="gt-summary-title">

        შეკვეთის ჯამი

    </h3>

    <div class="gt-summary-body">

        <div class="gt-summary-row">

            <span>
                შუალედური ჯამი ({{ $data->count() }} ნივთი)
            </span>

            <strong class="total_price_sale">
                {{number_format($sub_total, 2)}} ₾
            </strong>

        </div>
        @if($sub_total > 0)
        <div class="gt-summary-row">

            <span>

                ფასდაკლება

                <span class="gt-discount-badge">
                    {{ number_format(100 - $original_sub_total / $sub_total * 100,0) }}%
                </span>

            </span>

            <strong class="text-success">
                -{{ number_format($original_sub_total - $sub_total,2) }} ₾
            </strong>

        </div>
        @endif

        <div class="gt-summary-row">

            <span>
                პრომოკოდი
            </span>

            <strong class="text-muted">
                გამოყენებული არ არის
            </strong>

        </div>

        <hr>

        <div class="gt-summary-total">

            <div>

                <h4>
                    ჯამი
                </h4>

            </div>

            <div class="text-end">

                <h2 class="total_price_sale">
                    {{number_format($sub_total, 2)}} ₾
                </h2>

                <small>
                    დღგ-ის ჩათვლით
                </small>

            </div>

        </div>

        <button class="gt-checkout-btn" onclick="window.location.href='{{ route('user.checkout') }}'">

            გაგრძელება გადახდაზე

            <i class="bi bi-arrow-right"></i>

        </button>

        <div class="gt-payment-title">

            ვიღებთ გადახდას

        </div>

        <div class="gt-payment-methods">

            <img src="{{asset('/assets/images/payment_icon.svg')}}">

        </div>

    </div>

</div>
</div>
</div>
</div>
</section>





@endsection

@push('js')
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    <script>

        $(document).on('click', '.gt-clear-cart', function (e) {
            e.preventDefault();

            let button = $(this);

            Swal.fire({
                title: 'კალათის გასუფთავება',
                text: 'ნამდვილად გსურთ კალათიდან ყველა პროდუქტის წაშლა?',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'დიახ, გასუფთავება',
                cancelButtonText: 'გაუქმება',
                reverseButtons: true
            }).then((result) => {

                if (result.isConfirmed) {

                    $.ajax({
                        headers: {
                            "X-CSRF-TOKEN": "{{ csrf_token() }}"
                        },
                        url: "{{ route('cart.clear') }}",
                        method: "POST",

                        beforeSend: function () {
                            button.prop('disabled', true);
                        },

                        success: function (response) {

                            if (response.status) {


                                location.reload()

                            } else {

                                Swal.fire({
                                    title: 'შეცდომა!',
                                    text: response.message ?? 'კალათის გასუფთავება ვერ მოხერხდა.',
                                    icon: 'error'
                                });
                            }
                        },

                        error: function () {

                            Swal.fire({
                                title: 'შეცდომა!',
                                text: 'დაფიქსირდა შეცდომა. სცადეთ თავიდან.',
                                icon: 'error'
                            });
                        },

                        complete: function () {
                            button.prop('disabled', false);
                        }
                    });
                }
            });
        });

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
                        location.reload()
                    }else{
                        notify('error', response.error);
                    }
                }
            });
        });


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
                        $('.total_price').text(parseFloat(total.toFixed(2)) + ' ₾');
                        $('.total_price_sale').text(parseFloat(totalSalePrice.toFixed(2)) + ' ₾');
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
