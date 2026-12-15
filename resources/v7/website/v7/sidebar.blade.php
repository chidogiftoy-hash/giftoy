{{-- 2026-12-15: V7.1 მარცხენა მენიუ (კომპიუტერზე, ყველა გვერდზე) --}}
@php
  $v7p = request()->path();
  $v7on = fn ($p) => $p === '/' ? $v7p === '/' : str_starts_with('/' . $v7p, $p);
  $v7fav = (int) ($favoritesCount ?? 0);
@endphp
<aside class="v7-side" aria-label="მენიუ">
  <nav class="v7-card v7-nav">
    <a href="/" class="{{ $v7on('/') ? 'on' : '' }}"><i class="bi bi-house"></i>მთავარი</a>
    <a href="#" data-v7-cats><i class="bi bi-grid"></i>კატეგორიები</a>
    <a href="/products?hot_offer=1" class="v7-sale {{ request('hot_offer') ? 'on' : '' }}"><i class="bi bi-percent"></i>ფასდაკლებები</a>
    <a href="/products" class="{{ $v7on('/products') && !request('hot_offer') ? 'on' : '' }}"><i class="bi bi-box-seam"></i>ყველა ნივთი</a>
    <hr>
    @auth
    <a href="{{ route('user.dashboard') }}" class="{{ $v7on('/user') ? 'on' : '' }}"><i class="bi bi-receipt"></i>ჩემი შეკვეთები</a>
    @endauth
    <a href="{{ route('favorites') }}" class="{{ $v7on('/favorites') ? 'on' : '' }}"><i class="bi bi-heart"></i>რჩეულები @if($v7fav)<b class="v7-badge">{{ $v7fav }}</b>@endif</a>
    <a href="{{ route('search.image.page') }}"><i class="bi bi-camera"></i>ფოტოთი ძიება</a>
    <a href="/branches" class="{{ $v7on('/branches') ? 'on' : '' }}"><i class="bi bi-geo-alt"></i>ფილიალები</a>
    <hr>
    <a href="/contact" class="{{ $v7on('/contact') ? 'on' : '' }}"><i class="bi bi-question-circle"></i>დახმარება</a>
    <a href="{{ route('page',1) }}"><i class="bi bi-shop"></i>მაღაზია და წესები</a>
  </nav>
  <a class="v7-card v7-app" href="/app">
    <span>გიფთოი<br><b>აპლიკაციაში</b></span><i class="bi bi-arrow-up-right"></i>
  </a>
  @auth
  <nav class="v7-card v7-nav v7-nav-s">
    <a href="{{ route('user.invited.users') }}"><i class="bi bi-person-plus"></i>მოიწვიე მეგობარი</a>
  </nav>
  @endauth
</aside>
