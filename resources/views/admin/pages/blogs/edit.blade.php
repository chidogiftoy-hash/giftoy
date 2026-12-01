@extends('admin.layouts.app')
@section('content')
@include('admin.pages.blogs.partials.form', ['blog' => $blog])
@endsection
