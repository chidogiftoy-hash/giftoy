@extends('admin.layouts.app')
@section('title','კარიერა · Giftoy')
@section('content')
<div style="padding:14px 0 0"><iframe src="{{ route('admin.career.app') }}#admin-vacancies" title="Giftoy კარიერის მართვა" style="width:100%;min-height:calc(100vh - 130px);border:0;border-radius:14px;background:#fff" loading="eager"></iframe></div>
@endsection
