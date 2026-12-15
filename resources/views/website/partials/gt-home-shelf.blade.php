{{-- 2026-12-15: მთავარი გვერდის თარო (საახალწლო / სათამაშოები). ბარათი იგივეა, რაც „საათობრივ აქციებში“. --}}
@if(isset($items) && count($items))
<section class="gt-shelf gt-shelf-{{ $key }}">
  <div class="container">
    <div class="d-flex align-items-center justify-content-between mb-4 gap-3">
      <h2 class="flash-title mb-0">{{ $title }}</h2>
      <div class="d-flex align-items-center">
        <a href="{{ $link }}" class="btn btn-light all-btn me-2">ყველას ნახვა</a>
        <button class="slider-btn gt-shelf-prev-{{ $key }} me-2 d-none d-md-inline-flex" aria-label="წინა"><i class="bi bi-chevron-left"></i></button>
        <button class="slider-btn gt-shelf-next-{{ $key }} d-none d-md-inline-flex" aria-label="შემდეგი"><i class="bi bi-chevron-right"></i></button>
      </div>
    </div>
    <div class="swiper gt-shelf-swiper" data-key="{{ $key }}">
      <div class="swiper-wrapper">
        @foreach($items as $p)
        <div class="swiper-slide">
          <div class="product-card">
            @if($p->price > 0 && $p->sale_price < $p->price)
              <span class="discount">-{{ number_format(100 - $p->sale_price / $p->price * 100, 0) }}%</span>
            @endif
            <button class="wishlist {{ $p->is_favorite ? 'remove-from-wishlist' : 'add-to-wishlist' }}" data-id="{{ $p->id }}" aria-label="რჩეულებში">
              <i class="{{ $p->is_favorite ? 'bi bi-heart-fill' : 'bi bi-heart' }}"></i>
            </button>
            <div class="product-image">
              <a href="{{ route('product.detail', ['id' => $p->id, 'slug' => $p->slug]) }}">
                <img src="{{ $p->get_thumb_image }}" alt="{{ $p->title }}" loading="lazy" decoding="async" class="img-fluid">
              </a>
            </div>
            <div class="product-body">
              <small>კოდი: {{ $p->barcode }}</small>
              <a href="{{ route('product.detail', ['id' => $p->id, 'slug' => $p->slug]) }}"><h4>{{ $p->title }}</h4></a>
              <div class="d-flex justify-content-between align-items-center">
                <div class="prices">
                  <span>{{ number_format($p->sale_price ?: $p->price, 2) }}₾</span>
                  @if($p->sale_price && $p->sale_price < $p->price)<del>{{ $p->price }}₾</del>@endif
                </div>
                <button class="cart-btn add-to-cart-btn add-to-cart" data-id="{{ $p->id }}">
                  <i class="bi bi-cart"></i><span class="d-none d-md-inline-block">დამატება</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        @endforeach
      </div>
    </div>
  </div>
</section>
@endif
