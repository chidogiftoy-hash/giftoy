@extends('website.layouts.app')

@section('content')


<style>
.gt-branches{background:#faf8fc;padding:70px 0}.gt-top{margin-bottom:30px}.gt-badge{display:inline-flex;align-items:center;gap:8px;background:#fff;border:1px solid #eee;padding:10px 18px;border-radius:30px;font-size:13px;color:#5b2a74;font-weight:600;box-shadow:0 8px 20px rgba(0,0,0,.05)}.gt-branch-card,.gt-map-card{box-shadow:0 20px 50px rgba(0,0,0,.08)}.gt-top h2{margin-top:20px;font-size:42px;font-weight:800;color:#43204f}.gt-city-tabs{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:35px}.gt-city-tabs button{border:1px solid #ececec;background:#fff;border-radius:14px;padding:12px 20px;transition:.3s;font-weight:600;color:#555}.gt-city-tabs button.active,.gt-city-tabs button:hover{background:#ff7300;color:#fff;border-color:#ff7300}.gt-branch-card{background:#fff;border-radius:24px;overflow:hidden}.gt-city-header{display:flex;justify-content:space-between;align-items:center;padding:22px 25px;border-bottom:1px solid #f2f2f2}.gt-city-header>div{display:flex;gap:15px;align-items:center}.city-letter{width:52px;height:52px;border-radius:16px;background:#4d1c67;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700}.branch-count,.gt-branch-item{align-items:center;display:flex}.gt-city-header h5{margin:0;font-weight:700}.branch-info small,.gt-city-header small{color:#888}.branch-count{width:38px;height:38px;border-radius:10px;background:#f5f2fa;color:#4d1c67;justify-content:center;font-weight:700}.gt-branch-list{max-height:640px;overflow-y:auto}.gt-branch-item{gap:18px;padding:18px 22px;border-bottom:1px solid #f4f4f4;cursor:pointer;transition:.3s}.gt-branch-item:hover{background:#fff8f3}.gt-branch-item.active{background:#fff5ee}.branch-number{width:42px;height:42px;border-radius:12px;background:#f6f1fb;color:#5a2b75;display:flex;align-items:center;justify-content:center;font-weight:700;flex-shrink:0}.branch-info{flex:1}.branch-info h6{margin-bottom:6px;font-weight:700}.branch-actions{display:flex;gap:10px}.branch-actions a,.branch-actions button{width:40px;height:40px;border-radius:12px;border:none;background:#ff7300;color:#fff;display:flex;align-items:center;justify-content:center;transition:.3s}.branch-actions a{background:#f6f1fb;color:#5a2b75}.branch-actions a:hover{background:#5a2b75;color:#fff}.branch-actions button:hover{transform:scale(1.08)}.gt-map-card{background:#fff;border-radius:24px;padding:15px;height:100%}#branchMap{width:100%;height:700px;border-radius:18px;overflow:hidden}.gt-branch-list::-webkit-scrollbar{width:8px}.gt-branch-list::-webkit-scrollbar-thumb{background:#ddd;border-radius:10px}.gt-branch-list::-webkit-scrollbar-thumb:hover{background:#bbb}@media(max-width:991px){.gt-top h2{font-size:30px}.gt-map-card{margin-top:25px}#branchMap{height:420px}.gt-city-tabs{overflow:auto;flex-wrap:nowrap;padding-bottom:10px}.gt-city-tabs button{white-space:nowrap}}
</style>

<section class="gt-branches">

    <div class="container">

        <div class="gt-top">

            <span class="gt-badge">

                🕒 ყოველდღე 09:00 - 23:45

            </span>

           

        </div>

       

        <div class="row">

<!-- LEFT -->

<div class="col-lg-6">

<div class="aq-store-list">

<div class="aq-store-header">

            <div class="aq-store-city">

                <div class="aq-store-icon">

                    გფ

                </div>

                <div>

                    <h4>

                    აირჩიე ფილიალი

                    </h4>

                    <span>

                      ფილიალი საქართველოში

                    </span>

                </div>

            </div>

            <span class="aq-store-count">

            {{ $branches->count() }}

            </span>

        </div>



@foreach($branches as $branch)

  <div
      class="aq-store-item {{ $loop->first ? 'active' : '' }}"
      data-id="{{ $branch->id }}"
      data-lat="{{ $branch->latitude }}"
      data-lng="{{ $branch->longitude }}"
      data-title="{{ $branch->address }}"
      data-address="{{ $branch->address }}"
      data-phone="{{ $branch->phone }}"
      data-hours="{{ $branch->working_hours }}">

      {{--
      <div class="aq-store-number">
          {{ sprintf('%02d', $loop->iteration) }}
      </div>
      --}}
      <div class="aq-store-content">

          <h5>
              {{ $branch->address }}
          </h5>

          <p>
              <span class="aq-open-dot"></span>

              ღია ახლა

              <small>
                  {{ $branch->working_hours }}
              </small>

          </p>

      </div>

      <div class="aq-store-actions">

          <a href="tel:{{ $branch->phone }}">
              <i class="bi bi-telephone"></i>
          </a>

          <a class="orange"
             target="_blank"
             href="https://www.google.com/maps/dir/?api=1&destination={{ $branch->latitude }},{{ $branch->longitude }}">
              <i class="bi bi-sign-turn-right"></i>
          </a>

      </div>

  </div>

@endforeach

</div>

</div>


<!-- RIGHT -->

<div class="col-lg-6">

<div class="aq-map-wrapper">

<div id="giftoyMap"></div>

<div id="mapCard">

  <h5 id="mapTitle"></h5>

  <p id="mapAddress"></p>

  <div class="map-buttons">

      <a
          href=""
          target="_blank"
          id="routeBtn"
          class="btn btn-warning">

          <i class="bi bi-sign-turn-right"></i>

          მარშრუტი

      </a>

      <a
          href=""
          id="callBtn"
          class="btn btn-dark">

          <i class="bi bi-telephone"></i>

          დარეკვა

      </a>

  </div>

</div>

</div>

</div>

</div>



    </div>

</section>

<link
rel="stylesheet"
href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">

<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

<script>
    document.addEventListener("DOMContentLoaded", function () {

//--------------------------------------------------------
// MAP
//--------------------------------------------------------

const map = L.map("giftoyMap", {
    zoomControl: false,
    scrollWheelZoom: true
});

L.control.zoom({
    position: "bottomright"
}).addTo(map);

L.tileLayer(
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
    }
).addTo(map);

//--------------------------------------------------------
// HIDE CARD INIT
//--------------------------------------------------------

const mapCard = document.getElementById("mapCard");
mapCard.classList.remove("show");

//--------------------------------------------------------
// ICONS
//--------------------------------------------------------

const defaultIcon = L.divIcon({
    className: "",
    iconSize: [58,58],
    html: `
        <div class="giftoy-marker">
            <i class="bi bi-shop"></i>
        </div>
    `
});

const activeIcon = L.divIcon({
    className: "",
    iconSize: [68,68],
    html: `
        <div class="giftoy-marker active">
            <i class="bi bi-shop"></i>
        </div>
    `
});

//--------------------------------------------------------
// VARIABLES
//--------------------------------------------------------

let markers = [];
let bounds = L.latLngBounds();

//--------------------------------------------------------
// CREATE MARKERS
//--------------------------------------------------------

document.querySelectorAll(".aq-store-item").forEach(function(item){

    let id = item.dataset.id;
    let lat = parseFloat(item.dataset.lat);
    let lng = parseFloat(item.dataset.lng);

    if(isNaN(lat) || isNaN(lng)) return;

    let marker = L.marker([lat,lng],{
        icon: defaultIcon
    }).addTo(map);

    marker.branchId = id;

    markers.push(marker);

    bounds.extend([lat,lng]);

    marker.on("click",function(){

        activateBranch(item);

    });

});

//--------------------------------------------------------
// SHOW ALL STORES
//--------------------------------------------------------

function showAllStores(){

    if(markers.length){

        map.fitBounds(bounds,{
            padding:[70,70],
            maxZoom:15
        });

    }

}

showAllStores();

//--------------------------------------------------------
// ACTIVATE BRANCH
//--------------------------------------------------------

function activateBranch(item){

    document.querySelectorAll(".aq-store-item").forEach(function(card){

        card.classList.remove("active");

    });

    item.classList.add("active");

    let id = item.dataset.id;
    let lat = parseFloat(item.dataset.lat);
    let lng = parseFloat(item.dataset.lng);

    markers.forEach(function(marker){

        marker.setIcon(defaultIcon);

        if(marker.branchId == id){

            marker.setIcon(activeIcon);

        }

    });

    map.flyTo([lat,lng],17,{
        duration:1.2
    });

    document.getElementById("mapTitle").innerHTML =
        item.dataset.title;

    document.getElementById("mapAddress").innerHTML =
        item.dataset.address;

    document.getElementById("callBtn").href =
        "tel:"+item.dataset.phone;

    document.getElementById("routeBtn").href =
        "https://www.google.com/maps/dir/?api=1&destination="+lat+","+lng;

    mapCard.classList.add("show");

}

//--------------------------------------------------------
// CARD CLICK
//--------------------------------------------------------

document.querySelectorAll(".aq-store-item").forEach(function(item){

    item.addEventListener("click",function(){

        activateBranch(item);

    });

});

//--------------------------------------------------------
// CLICK EMPTY MAP
//--------------------------------------------------------

map.on("click",function(){

    mapCard.classList.remove("show");

    document.querySelectorAll(".aq-store-item").forEach(function(card){

        card.classList.remove("active");

    });

    markers.forEach(function(marker){

        marker.setIcon(defaultIcon);

    });

    showAllStores();

});

//--------------------------------------------------------
// FIX SIZE
//--------------------------------------------------------

setTimeout(function(){

    map.invalidateSize();

    showAllStores();

},300);

});
</script>
@endsection