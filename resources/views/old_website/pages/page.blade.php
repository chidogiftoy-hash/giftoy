@extends('website.layouts.app')

@section('content')

<div class="mt-4">
            <div class="container">

                <div class="row mrg-btn">

                    <div class="col-12">

                        <nav aria-label="breadcrumb">
                            <ol class="breadcrumb mb-0">
                                <li class="breadcrumb-item"><a href="#!">მთავარი</a></li>

                                <li class="breadcrumb-item active" aria-current="page">{{ $page->title }}</li>
                            </ol>
                        </nav>
                    </div>
                </div>
            </div>
        </div>


        <section style="padding-bottom:50px;">
            <div class="container">

                <div class="row">

                    <div class="col-12" style="min-height:30vh;">
                        

                            <h3 class="fs-5 mb-0" style="margin-bottom:20px!important;">{{ $page->title }}</h3>

                            {!! $page->description !!}

                        
                    </div>
                </div>
            </div>
        </section>
        





@endsection