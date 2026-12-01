@extends('website.layouts.app')

@section('content')


<style>

.page-section{

padding:40px 0;



min-height:60vh;

}

.page-card{

background:#fff;

border-radius:28px;

padding:50px;

box-shadow:0 20px 60px rgba(0,0,0,.07);

}

.page-header{

text-align:center;

margin-bottom:45px;

padding-bottom:30px;

border-bottom:1px solid #f1f1f1;

}

.page-badge{

display:inline-block;

padding:10px 18px;

border-radius:30px;

background:#FFF3EC;

color:#FF6D23;

font-weight:700;

margin-bottom:18px;

}

.page-header h1{

font-size:42px;

font-weight:800;

color:#222;

margin-bottom:0;

}

.page-content{

color:#555;

font-size:17px;

line-height:1.9;

}

.page-content h2,
.page-content h3,
.page-content h4{

color:#222;

margin-top:45px;

margin-bottom:18px;

font-weight:700;

}

.page-content p{

margin-bottom:22px;

}

.page-content ul{

padding-left:20px;

margin-bottom:25px;

}

.page-content li{

margin-bottom:12px;

}

.page-content img{

max-width:100%;

height:auto;

border-radius:18px;

margin:30px 0;

}

.page-content table{

width:100%;

border-collapse:collapse;

margin:30px 0;

}

.page-content table th{

background:#FF6D23;

color:#fff;

padding:14px;

}

.page-content table td{

border:1px solid #eee;

padding:14px;

}

.page-content a{

color:#FF6D23;

font-weight:600;

text-decoration:none;

}

.page-content a:hover{

text-decoration:underline;

}

.page-content blockquote{

border-left:5px solid #FF6D23;

background:#FFF8F2;

padding:20px 25px;

border-radius:12px;

margin:30px 0;

font-style:italic;

}

@media(max-width:991px){

.page-section{

padding:40px 0;

}

.page-card{

padding:25px;

border-radius:20px;

}

.page-header h1{

font-size:30px;

}

.page-content{

font-size:16px;

}

}

.page-content a {
    color:#ff7b00!important;
}

</style>

<section class="aq-category-hero">

  <div class="container">

      <nav class="aq-breadcrumb">

          <a href="/">მთავარი</a>

          <span>/</span>

          <strong> {{ $page->title }}</strong>

      </nav>


    


      <h1 class="aq-category-title">
      {{ $page->title }}
      </h1>


   

  </div>

</section>



<section class="page-section">

    <div class="container">

        <div class="page-card">

            

            <div class="page-content">

                {!! $page->description !!}

            </div>

        </div>

    </div>

</section>
        





@endsection