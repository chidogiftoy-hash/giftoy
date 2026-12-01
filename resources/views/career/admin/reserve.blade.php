@extends('career.partials.admin-start')
@section('career-title','კანდიდატების რეზერვი')
@section('career-body')<div class="gc-grid">@forelse($candidates as $c)<article class="gc-job"><span class="gc-chip">რეზერვი</span><h2>{{ $c['first']??'' }} {{ $c['last']??'' }}</h2><p class="gc-muted">{{ $vacancies[$c['vid']]['title']??'ვაკანსია' }}</p><p>{{ $c['phone']??'' }}</p><a class="gc-button gc-sm" href="{{ route('admin.career.candidate',$c['id']) }}">კანდიდატის ბარათი</a></article>@empty<div class="gc-empty gc-wide">რეზერვში კანდიდატები ჯერ არ არიან.</div>@endforelse</div>@endsection
