@extends('website.layouts.app')
@section('metatags')
        <title>APP | Giftoy.ge - გიფთ თოი!</title>
        <meta name="title" content="Giftoy.ge - გიფთ თოი!" />
        <meta name="description" content="Giftoy.ge - გიფთ თოი!" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="{{ url()->full() }}" />
        <meta property="og:title" content="Giftoy.ge - გიფთ თოი!" />
        <meta property="og:description" content="Giftoy.ge - გიფთ თოი!" />
        <meta property="og:image" content="https://giftoy.ge/assets/images/cover_gift.jpg" />
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content="{{ url()->full() }}" />
        <meta property="twitter:title" content="Giftoy.ge - გიფთ თოი!" />
        <meta property="twitter:description" content="Giftoy.ge - გიფთ თოი!" />
        <meta property="twitter:image" content="https://giftoy.ge/assets/images/cover_gift.jpg" />
@endsection
@section('content')

<div class="mt-4">
            <div class="container">

                <div class="row mrg-btn">

                    <div class="col-12">

                        <nav aria-label="breadcrumb">
                            <ol class="breadcrumb mb-0">
                                <li class="breadcrumb-item"><a href="#!">მთავარი</a></li>

                                <li class="breadcrumb-item active" aria-current="page">APP</li>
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
                        

                            <h3 class="fs-5 mb-0" style="margin-bottom:20px!important;">APP</h3>

                            <div style="display: flex;">
                    <a href="https://apps.apple.com/us/app/giftoy/id6738738009" target="_blank" class="nav-link"><img style="    height: 30px;" src="https://giftoy.ge/public/assets/images/apple.svg"></a>
                    <a href="https://play.google.com/store/apps/details?id=com.giftoy.app&amp;hl=en" target="_blank" class="nav-link"><img style="    height: 30px;" src="https://giftoy.ge/public/assets/images/android.svg"></a></div>

                        
                    </div>
                </div>
            </div>
        </section>
        





@endsection