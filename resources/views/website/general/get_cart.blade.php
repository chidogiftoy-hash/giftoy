@foreach($carts as $cart)

<div class="gt-cart-item">

<div class="gt-cart-image">
    <img src="{{ $cart->product->get_image }}">
</div>

<div class="gt-cart-content">

    <h4>
    {{ $cart->product->title }}
    </h4>

    <small>
        კოდი: {{$cart->product->barcode}}
    </small>

    <div class="gt-cart-bottom">

      

        <div class="gt-price">
            {{ $cart->quantity }} x
            <strong>
            {{ $cart->product->sale_price }} ₾
            </strong>

             <del>
                 {{ $cart->product->price }} ₾
            </del>

        </div>

    </div>

</div>

<button class="gt-remove remove-cart" data-id="{{ $cart->id }}">
    <i class="bi bi-trash"></i>
</button>

</div>


   
@endforeach
