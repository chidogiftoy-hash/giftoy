{{-- City landing page: Giftoy branches in one city (see GtSeoController::city). --}}
@extends('website.layouts.app')

@section('metatags')
<title>{{ $title }}</title>
<meta name="description" content="{{ $description }}">
<link rel="canonical" href="{{ $canonical }}">
<meta name="robots" content="index, follow">
<meta property="og:title" content="{{ $title }}">
<meta property="og:description" content="{{ $description }}">
<meta property="og:url" content="{{ $canonical }}">
<meta property="og:type" content="website">
<script type="application/ld+json">{!! $schema !!}</script>
@endsection

@section('content')
<section class="gt-city">
  <div class="container">
    <nav class="gt-city-crumbs" aria-label="ნავიგაცია">
      <a href="/">მთავარი</a><span>/</span><a href="/branches">ფილიალები</a><span>/</span><b>{{ $city['name'] }}</b>
    </nav>
    <h1>სათამაშოები და კანცელარია {{ $city['in'] }}</h1>
    <p class="gt-city-lead">
      Giftoy-ს {{ count($gtBranches) > 1 ? count($gtBranches) . ' ფილიალი' : 'ფილიალი' }} {{ $city['in'] }}: სათამაშოები, სამაგიდო თამაშები, კანცელარია და სასკოლო ნივთები.
      მაღაზიები ღიაა ყოველდღე 09:00–23:45. შეგიძლიათ შეუკვეთოთ ონლაინ და აიღოთ უახლოეს ფილიალში.
    </p>

    <h2>ფილიალები {{ $city['in'] }}</h2>
    <ul class="gt-city-list">
      @foreach($gtBranches as $branch)
      <li>
        <div>
          <b>{{ $branch['address'] }}</b>
          <span>ყოველდღე 09:00–23:45</span>
        </div>
        @if($branch['map'])
        <a href="{{ $branch['map'] }}" target="_blank" rel="noopener">რუკაზე ნახვა ↗</a>
        @endif
      </li>
      @endforeach
    </ul>

    @if(count($gtCategories))
    <h2>რას იპოვით ჩვენთან</h2>
    <ul class="gt-city-cats">
      @foreach($gtCategories as $category)
      <li><a href="{{ $category['url'] }}">{{ $category['title'] }}</a></li>
      @endforeach
    </ul>
    @endif

    <p class="gt-city-cta"><a href="/products">სრული კატალოგის ნახვა</a></p>

    <h2>Giftoy სხვა ქალაქებში</h2>
    <ul class="gt-city-others">
      @foreach($others as $slug => $other)
      <li><a href="/branches/{{ $slug }}">სათამაშოების მაღაზია {{ $other['in'] }}</a></li>
      @endforeach
      <li><a href="/branches">ყველა ფილიალი საქართველოში</a></li>
    </ul>
  </div>
</section>
@endsection
