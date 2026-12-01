@extends('website.layouts.app')

@section('content')

<div class="mt-4">
            <div class="container">

                <div class="row mrg-btn">

                    <div class="col-12">

                        <nav aria-label="breadcrumb">
                            <ol class="breadcrumb mb-0">
                                <li class="breadcrumb-item"><a href="#!">მთავარი</a></li>

                                <li class="breadcrumb-item active" aria-current="page">ფილიალები</li>
                            </ol>
                        </nav>
                    </div>
                </div>
            </div>
        </div>


        <section style="padding-bottom:50px;">
            <div class="container">

            <div class="row">
<div class=" col-md-3 " >
  
  <table class="table table-bordered">
    <thead>
      <tr>
        <th>აირჩიეთ ფილიალი</th>
      </tr>
    </thead>
    <tbody id="t_points"></tbody>
  </table>
</div>
<div class=" col-md-9 ">
<div id="map" ></div>
</div></div>
            </div>
        </section>
        





@endsection