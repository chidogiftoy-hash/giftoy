@extends('admin.layouts.app')

@section('content')
    @include('admin.documents.companies._styles')
    <div class="page-content"><div class="dc-wrap">
        <div class="dc-head"><div><h1>ფაილის რედაქტირება</h1><div class="dc-sub">{{ $company->name }}</div></div>
            <a class="dc-btn" href="{{ route('admin.documents.companies.show', $company) }}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6M9 12h12"/></svg> დაბრუნება</a>
        </div>
        @if($errors->any())<div class="dc-error">{{ $errors->first() }}</div>@endif
        <form class="dc-card" method="POST" action="{{ route('admin.documents.companies.documents.update', [$company, $document]) }}">
            @csrf @method('PUT')
            <div class="dc-field" style="margin-bottom:18px"><label>დოკუმენტის დასახელება</label><input required class="dc-input" name="title" value="{{ old('title', $document->title) }}"></div>
            <div class="dc-field" style="margin-bottom:18px"><label>აღწერა</label><textarea class="dc-input" name="description">{{ old('description', $document->description) }}</textarea></div>
            <div class="dc-field" style="margin-bottom:18px"><label>მოქმედების ვადა</label><input type="date" class="dc-input" name="expires_at" value="{{ old('expires_at', $document->expires_at?->format('Y-m-d')) }}"></div>
            <button type="submit" class="dc-btn primary"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h12l4 4v14H3V3h2Zm2 0v7h10V3M7 21v-8h10v8"/></svg> შენახვა</button>
        </form>
    </div></div>
@endsection
