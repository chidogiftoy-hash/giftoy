{{-- 2026-12-15: V7.1 ნივთის ბარათი. ღილაკები იგივე კლასებით (add-to-cart, add-to-wishlist), ძველი სკრიპტები მუშაობს. --}}
@php $v7sale = $p->price > 0 && $p->sale_price < $p->price; @endphp
<div class="product-card v7-pc">
  @if($v7sale)<span class="discount">-{{ number_format(100 - $p->sale_price / $p->price * 100, 0) }}%</span>@endif
  <button class="wishlist {{ $p->is_favorite ? 'remove-from-wishlist' : 'add-to-wishlist' }}" data-id="{{ $p->id }}" aria-label="რჩეულებში"><i class="{{ $p->is_favorite ? 'bi bi-heart-fill' : 'bi bi-heart' }}"></i></button>
  <a class="product-image" href="{{ route('product.detail', ['id' => $p->id, 'slug' => $p->slug]) }}">
    <img src="{{ $p->get_thumb_image }}" alt="{{ $p->title }}" loading="lazy" decoding="async">
  </a>
  <div class="product-body">
    <a href="{{ route('product.detail', ['id' => $p->id, 'slug' => $p->slug]) }}"><h4>{{ $p->title }}</h4></a>
    <div class="v7-pc-row">
      <div class="prices">
        <span>{{ number_format($p->sale_price ?: $p->price, 2) }} ₾</span>
        @if($v7sale)<del>{{ number_format($p->price, 2) }} ₾</del>@endif
      </div>
      <button class="cart-btn add-to-cart-btn add-to-cart" data-id="{{ $p->id }}" aria-label="კალათაში დამატება"><i class="bi bi-bag-plus"></i></button>
    </div>
  </div>
</div>
