@extends('website.layouts.app')

@section('content')
<style>

/* =======================
CONTACT PAGE
======================= */

.contact-page{



padding:20px 0;

}

.contact-info-card{

background:#fff;

padding:40px;

border-radius:28px;

box-shadow:0 20px 60px rgba(0,0,0,.08);

height:100%;
border: 2px solid #f3edf8;
border-radius: 14px;

}

.contact-form-card{

background:#fff;

padding:45px;

border-radius:28px;

box-shadow:0 20px 60px rgba(0,0,0,.08);
border: 2px solid #f3edf8;
border-radius: 14px;

}

.contact-badge{

display:inline-block;

padding:10px 18px;

background:#FFF3EC;

color:#FF6D23;

font-weight:700;

border-radius:30px;

margin-bottom:20px;

}

.contact-info-card h2,
.contact-form-card h2{

font-size:34px;

font-weight:800;

margin-bottom:15px;

}

.contact-info-card p{

color:#777;

line-height:1.8;

}

.contact-item{

display:flex;

align-items:center;

gap:18px;

margin-top:25px;

}

.contact-icon{

width:60px;

height:60px;

background:#FFF3EC;

border-radius:18px;

display:flex;

align-items:center;

justify-content:center;

flex-shrink:0;

}

.contact-item small{

display:block;

font-size:13px;

color:#999;

margin-bottom:4px;

}

.contact-item a{

text-decoration:none;

font-weight:700;

color:#222;

transition:.3s;

}

.contact-item a:hover{

color:#FF6D23;

}

.social-icons{

display:flex;

gap:15px;

}

.social-icons a{

width:52px;

height:52px;

border-radius:50%;

background:#FFF3EC;

display:flex;

align-items:center;

justify-content:center;

transition:.3s;

}

.social-icons img{

width:22px;

height:22px;

}

.social-icons a:hover{

background:#FF6D23;

transform:translateY(-4px);

}

.social-icons a:hover img{

filter:brightness(0) invert(1);

}

.contact-form-card .form-label{

font-weight:700;

margin-bottom:8px;

}

.contact-form-card .form-control{

height:58px;

border-radius:14px;

border:1px solid #e8e8e8;

padding:0 18px;

transition:.3s;

}

.contact-form-card textarea.form-control{

height:auto;

padding:18px;

resize:none;

}

.contact-form-card .form-control:focus{

border-color:#FF6D23;

box-shadow:0 0 0 .2rem rgba(255,109,35,.15);

}

.main-buttom{

height:58px;

background:#FF6D23;

border:none;

border-radius:14px;

font-size:17px;

font-weight:700;

transition:.3s;
color:#fff;

}

.main-buttom:hover{

background:#e85d16;

transform:translateY(-3px);

box-shadow:0 15px 35px rgba(255,109,35,.35);

}

@media(max-width:991px){

.contact-page{

padding:40px 0;

}

.contact-info-card,

.contact-form-card{

padding:25px;

border-radius:20px;

}

.contact-info-card h2,

.contact-form-card h2{

font-size:28px;

}

}
 .social-icons a i{
   color:#000000;
 }

</style>

<section class="aq-category-hero">

  <div class="container">

      <nav class="aq-breadcrumb">

          <a href="/">მთავარი</a>

          <span>/</span>

          <strong>   საკონტაქტო გვერდი</strong>

      </nav>


    


      <h1 class="aq-category-title">
   საკონტაქტო გვერდი
      </h1>


   

  </div>

</section>
<section class="contact-page">

    <div class="container">

        <div class="row g-5 align-items-start">

            <!-- LEFT SIDE -->

            <div class="col-lg-4">

                <div class="contact-info-card">

                   

                    <h2>
                        ჩვენ ყოველთვის მზად ვართ დაგეხმაროთ
                    </h2>

                    <p class="mb-4">
                        თუ გაქვთ შეკითხვა, გსურთ დამატებითი ინფორმაცია ან დახმარება, დაგვიკავშირდით თქვენთვის სასურველი გზით.
                    </p>

                    <div class="contact-item">

                        <div class="contact-icon">
                        <svg width="25px" height="25px" viewBox="-0.5 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M21.2091 5.41992C15.5991 16.0599 8.39906 16.0499 2.78906 5.41992" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M1.99023 7.39001V17.39C1.99023 18.4509 2.41166 19.4682 3.1618 20.2184C3.91195 20.9685 4.92937 21.39 5.99023 21.39H17.9902C19.0511 21.39 20.0685 20.9685 20.8186 20.2184C21.5688 19.4682 21.9902 18.4509 21.9902 17.39V7.39001C21.9902 6.32915 21.5688 5.31167 20.8186 4.56152C20.0685 3.81138 19.0511 3.39001 17.9902 3.39001H5.99023C4.92937 3.39001 3.91195 3.81138 3.1618 4.56152C2.41166 5.31167 1.99023 6.32915 1.99023 7.39001Z" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                        </div>

                        <div>

                            <small>Email</small>

                            <a href="mailto:info@giftoy.ge">

                                info@giftoy.ge

                            </a>

                        </div>

                    </div>

                    <div class="contact-item">

                        <div class="contact-icon">
                        <svg width="25px" height="25px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M15.1008 15.0272L15.6446 15.5437V15.5437L15.1008 15.0272ZM15.5562 14.5477L15.0124 14.0312V14.0312L15.5562 14.5477ZM17.9729 14.2123L17.5987 14.8623H17.5987L17.9729 14.2123ZM19.8834 15.312L19.5092 15.962L19.8834 15.312ZM20.4217 18.7584L20.9655 19.275L20.9655 19.2749L20.4217 18.7584ZM19.0012 20.254L18.4574 19.7375L19.0012 20.254ZM17.6763 20.9631L17.75 21.7095L17.6763 20.9631ZM7.8154 16.4752L8.3592 15.9587L7.8154 16.4752ZM3.75185 6.92574C3.72965 6.51212 3.37635 6.19481 2.96273 6.21701C2.54911 6.23921 2.23181 6.59252 2.25401 7.00613L3.75185 6.92574ZM9.19075 8.80507L9.73454 9.32159L9.19075 8.80507ZM9.47756 8.50311L10.0214 9.01963L9.47756 8.50311ZM9.63428 5.6931L10.2467 5.26012L9.63428 5.6931ZM8.3733 3.90961L7.7609 4.3426V4.3426L8.3733 3.90961ZM4.7177 3.09213C4.43244 3.39246 4.44465 3.86717 4.74498 4.15244C5.04531 4.4377 5.52002 4.42549 5.80529 4.12516L4.7177 3.09213ZM11.0632 13.0559L11.607 12.5394L11.0632 13.0559ZM10.6641 19.8123C11.0148 20.0327 11.4778 19.9271 11.6982 19.5764C11.9186 19.2257 11.8129 18.7627 11.4622 18.5423L10.6641 19.8123ZM15.113 20.0584C14.7076 19.9735 14.3101 20.2334 14.2252 20.6388C14.1403 21.0442 14.4001 21.4417 14.8056 21.5266L15.113 20.0584ZM15.6446 15.5437L16.1 15.0642L15.0124 14.0312L14.557 14.5107L15.6446 15.5437ZM17.5987 14.8623L19.5092 15.962L20.2575 14.662L18.347 13.5623L17.5987 14.8623ZM19.8779 18.2419L18.4574 19.7375L19.545 20.7705L20.9655 19.275L19.8779 18.2419ZM8.3592 15.9587C4.48307 11.8778 3.83289 8.43556 3.75185 6.92574L2.25401 7.00613C2.35326 8.85536 3.13844 12.6403 7.27161 16.9917L8.3592 15.9587ZM9.73454 9.32159L10.0214 9.01963L8.93377 7.9866L8.64695 8.28856L9.73454 9.32159ZM10.2467 5.26012L8.98569 3.47663L7.7609 4.3426L9.02189 6.12608L10.2467 5.26012ZM9.19075 8.80507C8.64695 8.28856 8.64626 8.28929 8.64556 8.29002C8.64533 8.29028 8.64463 8.29102 8.64415 8.29152C8.6432 8.29254 8.64223 8.29357 8.64125 8.29463C8.63928 8.29675 8.63724 8.29896 8.63515 8.30127C8.63095 8.30588 8.6265 8.31087 8.62182 8.31625C8.61247 8.32701 8.60219 8.33931 8.5912 8.3532C8.56922 8.38098 8.54435 8.41511 8.51826 8.45588C8.46595 8.53764 8.40921 8.64531 8.36117 8.78033C8.26346 9.0549 8.21022 9.4185 8.27675 9.87257C8.40746 10.7647 8.99202 11.9644 10.5194 13.5724L11.607 12.5394C10.1793 11.0363 9.82765 10.1106 9.7609 9.65511C9.72871 9.43536 9.76142 9.31957 9.77436 9.28321C9.78163 9.26277 9.78639 9.25709 9.78174 9.26437C9.77948 9.26789 9.77498 9.27451 9.76742 9.28407C9.76363 9.28885 9.75908 9.29437 9.75364 9.30063C9.75092 9.30375 9.74798 9.30706 9.7448 9.31056C9.74321 9.31231 9.74156 9.3141 9.73985 9.31594C9.739 9.31686 9.73813 9.31779 9.73724 9.31873C9.7368 9.3192 9.73612 9.31992 9.7359 9.32015C9.73522 9.32087 9.73454 9.32159 9.19075 8.80507ZM10.5194 13.5724C12.0422 15.1757 13.1924 15.806 14.0699 15.9485C14.5201 16.0216 14.8846 15.9632 15.1606 15.8544C15.2955 15.8012 15.4023 15.7387 15.4824 15.6819C15.5223 15.6535 15.5556 15.6266 15.5825 15.6031C15.5959 15.5913 15.6078 15.5803 15.6181 15.5703C15.6233 15.5654 15.628 15.5606 15.6324 15.5562C15.6346 15.554 15.6368 15.5518 15.6388 15.5497C15.6398 15.5487 15.6408 15.5477 15.6417 15.5467C15.6422 15.5462 15.6429 15.5454 15.6432 15.5452C15.6439 15.5444 15.6446 15.5437 15.1008 15.0272C14.557 14.5107 14.5577 14.51 14.5583 14.5093C14.5586 14.509 14.5592 14.5083 14.5597 14.5078C14.5606 14.5069 14.5615 14.506 14.5623 14.5051C14.5641 14.5033 14.5658 14.5015 14.5675 14.4998C14.5708 14.4965 14.574 14.4933 14.577 14.4904C14.5831 14.4846 14.5885 14.4796 14.5933 14.4754C14.6029 14.467 14.61 14.4616 14.6146 14.4584C14.6239 14.4517 14.623 14.454 14.6102 14.459C14.5909 14.4666 14.5001 14.4987 14.3103 14.4679C13.9078 14.4025 13.0391 14.0472 11.607 12.5394L10.5194 13.5724ZM8.98569 3.47663C7.9721 2.04305 5.94388 1.80119 4.7177 3.09213L5.80529 4.12516C6.32812 3.57471 7.24855 3.61795 7.7609 4.3426L8.98569 3.47663ZM18.4574 19.7375C18.1783 20.0313 17.8864 20.1887 17.6026 20.2167L17.75 21.7095C18.497 21.6357 19.1016 21.2373 19.545 20.7705L18.4574 19.7375ZM10.0214 9.01963C10.9889 8.00095 11.0574 6.40678 10.2467 5.26012L9.02189 6.12608C9.44404 6.72315 9.3793 7.51753 8.93377 7.9866L10.0214 9.01963ZM19.5092 15.962C20.3301 16.4345 20.4907 17.5968 19.8779 18.2419L20.9655 19.2749C22.2705 17.901 21.8904 15.6019 20.2575 14.662L19.5092 15.962ZM16.1 15.0642C16.4854 14.6584 17.086 14.5672 17.5987 14.8623L18.347 13.5623C17.2485 12.93 15.8862 13.1113 15.0124 14.0312L16.1 15.0642ZM11.4622 18.5423C10.4785 17.9241 9.43149 17.0876 8.3592 15.9587L7.27161 16.9917C8.42564 18.2067 9.56897 19.1241 10.6641 19.8123L11.4622 18.5423ZM17.6026 20.2167C17.0561 20.2707 16.1912 20.2842 15.113 20.0584L14.8056 21.5266C16.0541 21.788 17.0742 21.7762 17.75 21.7095L17.6026 20.2167Z" fill="#1C274C"/>
                        </svg>
                        </div>

                        <div>

                            <small>ტელეფონი</small>

                            <a href="tel:+995706706706">

                                706 706 706

                            </a>

                        </div>

                    </div>

                    <div class="contact-item">

                        <div class="contact-icon">
                        <svg width="25px" height="25px" viewBox="-4 0 32 32" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:sketch="http://www.bohemiancoding.com/sketch/ns">
    
    <title>location</title>
    <desc>Created with Sketch Beta.</desc>
    <defs>

</defs>
    <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" sketch:type="MSPage">
        <g id="Icon-Set" sketch:type="MSLayerGroup" transform="translate(-104.000000, -411.000000)" fill="#000000">
            <path d="M116,426 C114.343,426 113,424.657 113,423 C113,421.343 114.343,420 116,420 C117.657,420 119,421.343 119,423 C119,424.657 117.657,426 116,426 L116,426 Z M116,418 C113.239,418 111,420.238 111,423 C111,425.762 113.239,428 116,428 C118.761,428 121,425.762 121,423 C121,420.238 118.761,418 116,418 L116,418 Z M116,440 C114.337,440.009 106,427.181 106,423 C106,417.478 110.477,413 116,413 C121.523,413 126,417.478 126,423 C126,427.125 117.637,440.009 116,440 L116,440 Z M116,411 C109.373,411 104,416.373 104,423 C104,428.018 114.005,443.011 116,443 C117.964,443.011 128,427.95 128,423 C128,416.373 122.627,411 116,411 L116,411 Z" id="location" sketch:type="MSShapeGroup">

</path>
        </g>
    </g>
</svg>
                        </div>

                        <div>

                            <small>ფილიალები</small>

                            <a href="/branches">

                                ყველა ფილიალი

                            </a>

                        </div>

                    </div>

                    <hr class="my-4">

                    <h6 class="mb-3">

                        სოციალური ქსელები

                    </h6>

                    <div class="social-icons">

                        <a href="https://www.facebook.com/Giftoy.ge" target="_blank">

                        <i class="bi bi-facebook"></i>

                        </a>

                        <a href="https://www.instagram.com/Gif_toy" target="_blank">

                        <i class="bi bi-instagram"></i>

                        </a>

                        <a href="https://www.tiktok.com/@gif_toy" target="_blank">

                        <i class="bi bi-tiktok"></i>

                        </a>

                        <a href="https://www.youtube.com/channel/UCzM1FibHxsl3sR0xA6BG-9w" target="_blank">

                        <i class="bi bi-youtube"></i>

                           </a>

                    </div>

                </div>

            </div>

            <!-- RIGHT SIDE -->

            <div class="col-lg-8">

                <div class="contact-form-card">

                    <div class="mb-4">

                        

                        <h2 class="fw-bold">

                            საკონტაქტო ფორმა

                        </h2>

                        <p class="text-muted">

                            შეავსეთ ფორმა და ჩვენი გუნდი უმოკლეს დროში დაგიკავშირდებათ.

                        </p>

                    </div>

                    <form class="row g-4 needs-validation" novalidate>

<div class="col-md-6">

    <label class="form-label fw-semibold">

    <i class="bi bi-person-fill"></i> სახელი

    </label>

    <input type="text"
           id="contactFName"
           class="form-control"
           placeholder="შეიყვანეთ სახელი"
           required>

</div>

<div class="col-md-6">

    <label class="form-label fw-semibold">

    <i class="bi bi-person-fill"></i> გვარი

    </label>

    <input type="text"
           id="contactLName"
           class="form-control"
           placeholder="შეიყვანეთ გვარი"
           required>

</div>

<div class="col-md-6">

    <label class="form-label fw-semibold">

    <i class="bi bi-envelope"></i> Email

    </label>

    <input type="email"
           id="contactEmail"
           class="form-control"
           placeholder="example@gmail.com"
           required>

</div>

<div class="col-md-6">

    <label class="form-label fw-semibold">

    <i class="bi bi-telephone"></i> მობილური

    </label>

    <input type="text"
           id="contactPhone"
           class="form-control"
           placeholder="5XXXXXXXX"
           required>

</div>

<div class="col-12">

    <label class="form-label fw-semibold">

    <i class="bi bi-chat-dots"></i> შეტყობინება

    </label>

    <textarea rows="6"
              id="contactTearea"
              class="form-control"
              placeholder="მოგვწერეთ თქვენი შეტყობინება..."
              required></textarea>

</div>

<div class="col-12">

    <button class="btn main-buttom w-100">

        გაგზავნა

    </button>

</div>

</form>

</div>

</div>

</div>

</div>

</section>

@endsection