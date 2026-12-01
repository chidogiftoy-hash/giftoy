@extends('website.layouts.blog')

@php
    $pageTitle = $blog->meta_title ?: $blog->title;
    $pageDescription = $blog->meta_description ?: \Illuminate\Support\Str::limit(trim(strip_tags((string) $blog->description)), 155, '');
    $url = route('blog.show', ['slug' => $blog->slug ?: $blog->id]);
@endphp
@section('seo_title', $pageTitle)
@section('seo_description', $pageDescription)
@section('canonical', $url)
@section('og_type', 'article')
@if($blog->img)
    @section('og_image', asset('blogs_img/'.$blog->img))
@endif

@section('content')
<div class="container">
    <div class="breadcrumbs"><a href="{{ url('/') }}">მთავარი</a> / <a href="{{ route('blog.index') }}">ბლოგი</a> / {{ \Illuminate\Support\Str::limit($blog->title, 65) }}</div>
    <div class="article-shell" style="padding-bottom:80px">
        <main class="article">
            <span class="eyebrow">GIFTOY JOURNAL</span>
            <h1>{{ $blog->title }}</h1>
            <div class="meta">{{ optional($blog->created_at)->format('d.m.Y') }} · Giftoy.ge</div>
            @if($blog->img)<img class="article-cover" src="{{ asset('blogs_img/'.$blog->img) }}" alt="{{ $blog->title }}">@endif
            {{-- HTML comes from trusted admin rich-text editor. Sanitize on write if admins are untrusted. --}}
            <div class="article-content">{!! $blog->description !!}</div>
            <div style="margin-top:36px;padding-top:25px;border-top:1px solid var(--stroke)"><a class="btn" href="{{ route('blog.index') }}">← ყველა სტატია</a></div>
        </main>
        <aside class="aside"><h3>სხვა სიახლეები</h3>
            @forelse($related as $item)
                <a class="related-item" href="{{ route('blog.show', ['slug' => $item->slug ?: $item->id]) }}">
                    @if($item->img)<img class="related-thumb" loading="lazy" src="{{ asset('blogs_img/'.$item->img) }}" alt="">@else<div class="related-thumb"></div>@endif
                    <span><span class="meta">{{ optional($item->created_at)->format('d.m.Y') }}</span><br><span class="related-title">{{ \Illuminate\Support\Str::limit($item->title, 62) }}</span></span>
                </a>
            @empty
                <p style="color:var(--muted)">სხვა სიახლეები ჯერ არ არის დამატებული.</p>
            @endforelse
        </aside>
    </div>
</div>
@endsection
