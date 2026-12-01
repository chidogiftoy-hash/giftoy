@extends('website.layouts.app')

@section('content')
<link rel='stylesheet' href='https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.0.3/css/font-awesome.css'>
<style>
    .required-add-field {
     border:1px solid red !important;
    }

</style>
<style>
#heading {
    text-transform: uppercase;
    color: #451952;
    font-weight: normal
}

#msform {
    text-align: center;
    position: relative;
    margin-top: 20px
}

#msform fieldset {
    background: white;
    border: 0 none;
    border-radius: 0.5rem;
    box-sizing: border-box;
    width: 100%;
    margin: 0;
    padding-bottom: 20px;
    position: relative
}

.form-card {
    text-align: left
}

#msform fieldset:not(:first-of-type) {
    display: none
}

.fs-title {
    font-size: 18px;
    color: #451952;
    margin-bottom: 15px;
    font-weight: normal;
    text-align: left
}

.purple-text {
    color: #451952;
    font-weight: normal
}

.steps {
    font-size: 25px;
    color: gray;
    margin-bottom: 10px;
    font-weight: normal;
    text-align: right
}

.fieldlabels {
    color: gray;
    text-align: left
}

#progressbar {
    margin-bottom: 30px;
    overflow: hidden;
    color: lightgrey
}

#progressbar .active {
    color: #451952
}

#progressbar li {
    list-style-type: none;
    font-size: 15px;
    width: 50%;
    float: left;
    position: relative;
    font-weight: 400
}

#progressbar #account:before {
    font-family: FontAwesome;
    content: "\f13e"
}

#progressbar #personal:before {
    font-family: FontAwesome;
    content: "\f007"
}

#progressbar #payment:before {
    font-family: FontAwesome;
    content: "\f00c"
}

#progressbar #confirm:before {
    font-family: FontAwesome;
    content: "\f00c"
}

#progressbar li:before {
    width: 50px;
    height: 50px;
    line-height: 45px;
    display: block;
    font-size: 20px;
    color: #ffffff;
    background: lightgray;
    border-radius: 50%;
    margin: 0 auto 10px auto;
    padding: 2px
}

#progressbar li:after {
    content: '';
    width: 100%;
    height: 2px;
    background: lightgray;
    position: absolute;
    left: 0;
    top: 25px;
    z-index: -1
}

#progressbar li.active:before,
#progressbar li.active:after {
    background: #451952
}

.progress {
    height: 20px
}

.progress-bar {
    background-color: #451952
}

.fit-image {
    width: 100%;
    object-fit: cover
}




.payment-radio {
        position: relative;
        width: 100%;
        height: 64px;
        display: block;
        margin: 0;
        cursor: pointer;
        border-radius: 6px;
        overflow: hidden;
        margin-top: 10px;
    }

    .payment-radio .bg {
        position: absolute;
        left: 0;
        right: 0;
        top: 0;
        bottom: 0;
        border-radius: 6px;
        border: 2px solid #4d4d4d26;
        background-color: #f7f6f5;
        transition: background-color .3s, border-color .3s;
    }

    .tbc-color input:checked ~ .bg {

        background-color: #fef2e9;
        border-color: #01A3DF !important;
    }

    .tbc-color input:checked ~ span {
        color: #01A3DF !important;
    }

    .tbc-color input:checked ~ .checkmark-icon {
        background-color: #01A3DF !important;
    }



    .couriers input:checked ~ .bg {

background-color: #fef2e9;
border-color: #451952 !important;
}

.couriers input:checked ~ span {
color: #451952 !important;
}

.couriers input:checked ~ .checkmark-icon {
background-color: #451952 !important;
}

    .payment-radio input:checked ~ .bg {
        background-color: #fef2e9;
        border-color: #f68424;
    }

    .payment-radio input {
        position: absolute;
        left: -9999px;
        opacity: 0;
        visibility: hidden;
    }

    .payment-radio .icon {
        position: absolute;
        left: 8px;
        top: 50%;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: solid 1px #ebe8e6;
        background-color: #ffffff;
        transform: translateY(-50%);
    }

    .payment-radio .icon img {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        max-width: 62%;
        max-height: 46%;
    }

    .payment-radio span {
        position: absolute;
        left: 52px;
        top: 50%;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        font-size: 12px;
        color: #3b414d;
        line-height: 1.43;
        transform: translateY(-50%);

        transition: color .3s;
    }

    .payment-radio input:checked ~ span {
        color: #f68424;
    }

    .payment-radio .checkmark-icon {
        position: absolute;
        top: 50%;
        right: 8px;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        transform: translateY(-50%);
        background-color: #ebe8e6;
        transition: background-color .3s;
    }

    .payment-radio input:checked ~ .checkmark-icon {
        background-color: #f68424;
    }

    .payment-radio .checkmark-icon img {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 10px;
        transform: translate(-50%, -50%) scale(0);
        opacity: 0;
        visibility: hidden;
        transition: transform .3s, opacity .3s, visibility .3s;
    }

    .payment-radio input:checked ~ .checkmark-icon img {
        transform: translate(-50%, -50%) scale(1);
        opacity: 1;
        visibility: visible;
    }
</style>
    <main>

        <div class="mt-4">
            <div class="container">

                <div class="row mrg-btn">

                    <div class="col-12">

                        <nav aria-label="breadcrumb">
                            <ol class="breadcrumb mb-0">
                                <li class="breadcrumb-item"><a href="#!">მთავარი</a></li>

                                <li class="breadcrumb-item active" aria-current="page">გადახდა</li>
                            </ol>
                        </nav>
                    </div>
                </div>
            </div>
        </div>


        <section class="mb-lg-14 mb-8 mt-8">
            <div class="container">

                <div class="row">

                    <div class="col-12">
                        <div>
                            <div class="mb-8">

                                <h1 class="fw-bold mb-0">გადახდის გვერდი</h1>

                            </div>
                        </div>
                    </div>
                </div>
                <div>

                    <div class="row">
                        <div class="col-lg-7 col-md-12">

                        <!-- ... -->

                        <div class="row ">
        <div class="col-md-12 text-center">
            <div class=" px-0 pt-4 pb-0 mt-3 mb-3">
        
                <p>გთხოვთ შეავსოთ ყველა ინფორმაცია სრულად</p>
                 <form action="{{route('user.confirm.order')}}" method="post" id="msform">
                                @csrf
                    <!-- progressbar -->
                    <ul id="progressbar">
                        <li class="active" id="account"><strong>მიწოდება</strong></li>
                        <li id="personal"><strong>პირადი ინფორმაცია</strong></li>
                        <!-- <li id="payment"><strong>გადახდის დეტალები</strong></li> -->
                        
                    </ul>
                    {{-- 
                    <div class="progress">
                        <div class="progress-bar progress-bar-striped progress-bar-animated" role="progressbar" aria-valuemin="0" aria-valuemax="100"></div>
                    </div>
                    --}} <br>
                    <fieldset>
                        <div class="form-card">
                            <div class="row">
                                <div class="col-12">
                                    <h2 class="fs-title">აირჩიეთ მიწოდების ინფორმაცია</h2>
                                </div>
                               
                            </div> 
                            <div class="mt-5">

                            <div class="plans">

                                    <div class="row">

                                    

<style>


.plans .plan input[type="radio"] {
  position: absolute;
  opacity: 0;
}

.plans .plan {
  cursor: pointer;
  width: 100%;
}

.plans .plan .plan-content {
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  padding: 30px;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  border: 2px solid #e1e2e7;
  border-radius: 10px;
  -webkit-transition: -webkit-box-shadow 0.4s;
  transition: -webkit-box-shadow 0.4s;
  -o-transition: box-shadow 0.4s;
  transition: box-shadow 0.4s;
  transition: box-shadow 0.4s, -webkit-box-shadow 0.4s;
  position: relative;
}

.plans .plan .plan-content img {
  margin-right: 30px;
  height: 72px;
}

.plans .plan .plan-details span {
  margin-bottom: 10px;
  display: block;
  font-size: 20px;
  line-height: 24px;
  color: #252f42;
}

.container .title {
  font-size: 20px;
  font-weight: 500;
  -ms-flex-preferred-size: 100%;
  flex-basis: 100%;
  color: #252f42;
  margin-bottom: 20px;
}

.plans .plan .plan-details p {
  color: #646a79;
  font-size: 14px;
  line-height: 18px;
}

.plans .plan .plan-content:hover {
  -webkit-box-shadow: 0px 3px 5px 0px #e8e8e8;
  box-shadow: 0px 3px 5px 0px #e8e8e8;
}

.plans .plan input[type="radio"]:checked + .plan-content:after {
  content: "";
  position: absolute;
  height: 8px;
  width: 8px;
  background: #FF7300;
  right: 20px;
  top: 20px;
  border-radius: 100%;
  border: 3px solid #fff;
  -webkit-box-shadow: 0px 0px 0px 2px #FF7300;
  box-shadow: 0px 0px 0px 2px #FF7300;
}

.plans .plan input[type="radio"]:checked + .plan-content {
  border: 2px solid #FF7300;
  background: #f8f8f8;
  -webkit-transition: ease-in 0.3s;
  -o-transition: ease-in 0.3s;
  transition: ease-in 0.3s;
}

@media screen and (max-width: 991px) {
  .plans {
    margin: 0 20px;
    -webkit-box-orient: vertical;
    -webkit-box-direction: normal;
    -ms-flex-direction: column;
    flex-direction: column;
    -webkit-box-align: start;
    -ms-flex-align: start;
    align-items: flex-start;
    padding: 40px;
  }

  .plans .plan {
    width: 100%;
  }

  .plan.complete-plan {
    margin-top: 20px;
  }

  .plans .plan .plan-content .plan-details {
    width: 70%;
    display: inline-block;
  }

  .plans .plan input[type="radio"]:checked + .plan-content:after {
    top: 45%;
    -webkit-transform: translate(-50%);
    -ms-transform: translate(-50%);
    transform: translate(-50%);
  }
}

@media screen and (max-width: 767px) {
  .plans .plan .plan-content .plan-details {
    width: 60%;
    display: inline-block;
  }
}

@media screen and (max-width: 540px) {
  .plans .plan .plan-content img {
    margin-bottom: 20px;
    height: 56px;
    -webkit-transition: height 0.4s;
    -o-transition: height 0.4s;
    transition: height 0.4s;
  }

  .plans .plan input[type="radio"]:checked + .plan-content:after {
    top: 20px;
    right: 10px;
  }

  .plans .plan .plan-content .plan-details {
    width: 100%;
  }

  .plans .plan .plan-content {
    padding: 20px;
    -webkit-box-orient: vertical;
    -webkit-box-direction: normal;
    -ms-flex-direction: column;
    flex-direction: column;
    -webkit-box-align: baseline;
    -ms-flex-align: baseline;
    align-items: baseline;
  }
}

/* inspiration */
.inspiration {
  font-size: 12px;
  margin-top: 50px;
  position: absolute;
  bottom: 10px;
  font-weight: 300;
}

.inspiration a {
  color: #666;
}
@media screen and (max-width: 767px) {
  /* inspiration */
  .inspiration {
    display: none;
  }
}

</style>
                                      
                                        <div class="col-lg-6 col-12 mb-4">

                                        <label class="plan basic-plan" for="homeRadio">
                                        <input  type="radio" value="from_office" name="shipping_method" class="shipping_method" id="homeRadio" />
                                        <div class="plan-content">
                                            <!-- <img loading="lazy" src="https://raw.githubusercontent.com/ismailvtl/ismailvtl.github.io/master/images/life-saver-img.svg" alt="" /> -->
                                            <div class="plan-details">
                                            <span>ადგილზე
                                                        გატანა</span>
                                            <p>გაიტანეთ ნივთი ჩვენი ფილიალიდან</p>
                                            </div>
                                        </div>
                                        </label>


                                        {{-- 

                                        <label class="form-check-label text-dark" for="homeRadio">
                                            <div class="card card-body p-6">
                                        
                                                <div class="form-check mb-4">
                                                    <input class="form-check-input shipping_method" value="from_office" type="radio"
                                                           name="shipping_method" id="homeRadio" checked/>
                                                   ადგილზე გატანა
                                                </div>
                                               
                                                <address>
                                                    <strong>გაიტანეთ ნივთი ჩვენი ფილიალიდან</strong>

                                            </div>
                                            </label>
                                            --}}
                                        </div>
                               
                                        <div class="col-lg-6 col-12 mb-4">

                                        <label class="plan complete-plan" for="officeRadio">
                                        <input type="radio" checked id="officeRadio" class="shipping_method" value="courier" name="shipping_method" />
                                        <div class="plan-content">
                                            <!-- <img loading="lazy" src="https://raw.githubusercontent.com/ismailvtl/ismailvtl.github.io/master/images/potted-plant-img.svg" alt="" /> -->
                                            <div class="plan-details">
                                            <span>მიწოდების სერვისი</span>
                                            <p>ჩვენი კურიერი მოგიტანთ სახლში</p>
                                            </div>
                                        </div>
                                        </label>


                                        {{-- 
                                        <label class="form-check-label text-dark" for="officeRadio">
                                            <div class="card card-body p-6">
                                                <div class="form-check mb-4">
                                                    <input class="form-check-input shipping_method" value="courier" type="radio"
                                                           name="shipping_method" id="officeRadio"/>
                                                    მიწოდების სერვისი
                                                </div>
                                                <address>
                                                    <strong>ჩვენი კურიერი მოგიტანთ სახლში</strong>

                                                </address>
                                            </div>
                                            </label>

                                            --}}
                                        </div>         
                                    </div>

                                    </div>
                                </div>
                                <!-- -->
                                <div class="accordion-item py-4 courier_information">
                                        <div class="d-flex justify-content-between align-items-center">

                                            <a
                                                href="#"
                                                class="fs-5 text-inherit collapsed h4"
                                                data-bs-toggle="collapse"
                                                data-bs-target="#flush-collapseOne"
                                                aria-expanded="true"
                                                aria-controls="flush-collapseOne">
                                                <i class="feather-icon icon-map-pin me-2 text-muted"></i>
                                                მიტანის მისამართი
                                            </a>

                                        </div>
                                        <div id="flush-collapseOne" class="accordion-collapse collapse show"
                                             data-bs-parent="#accordionFlushExample">
                                            <div class="mt-5">
                                                <div class="row">


                                                    <div class="col-6">

                                                        <select class="form-select" name="city" id="city_id" required>
                                                            <option selected value="">აირჩიეთ ქალაქი</option>
                                                            @foreach($cities as $city)
                                                                <option value="{{ $city->id }}" @selected($city->id == currentUser()->city_id)>{{ $city->city_ka }}</option>
                                                            @endforeach
                                                        </select>
                                                    </div>


                                                    <div class="col-6">
                                                        <input type="text" class="form-control" id="courier_address" required name="address"
                                                               placeholder="მისამართი" value="{{ currentUser()->address }}" aria-label="First name"
                                                               />
                                                    </div>
                                                    {{---
                                                    <div class="col-6" style="margin-top:15px;">
                                                        <input type="text" class="form-control" name="additional_information"
                                                               placeholder="დამატებითი ინფორმაცია"
                                                               aria-label="Last name" required=""/>
                                                    </div>
                                                    ---}}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="col-md-12 office_information"  style="display: none;">

                                                        <select class="form-select" name="stock_id" id="stock_id">
                                                            <option selected value="">აირჩიეთ ფილიალი</option>
                                                            @foreach($stocks as $stock)
                                                                <option value="{{ $stock->id }}">{{ $stock->title }}</option>
                                                            @endforeach
                                                        </select>
                                                    </div>

                                <!-- ... -->



                        </div>   <input type="button" name="next" class="next action-button btn btn-primary ms-2 mt-7 next-btn-shipping"  value="შემდეგი ეტაპი" />
                      
                    </fieldset>
                    <fieldset>
                    <div class="row" style="display:none">
                                <div class="col-12">
                                    <h2 class="fs-title">შიყვანეთ პირადი ინფორმაცია</h2>
                                </div>
                               
                            </div> 
                    <div >


                                            <div class="row " style="margin-top:15px; display:none">


                                                <div class="col-6">
                                                    <input type="text" name="name"
                                                           value="{{auth()->user()->name?? old('firstname')}}"
                                                           class="form-control" placeholder="სახელი"
                                                           aria-label="First name" required=""/>
                                                </div>

                                                <div class="col-6">
                                                    <input name="surname" type="text"
                                                           value="{{auth()->user()->surname?? old('lastname')}}"
                                                           class="form-control" placeholder="გვარი"
                                                           aria-label="Last name" required=""/>
                                                </div>


                                                <div class="col-6" style="margin-top:15px;">
                                                    <input id="phone" name="mobile" type="text"
                                                           value="{{auth()->user()->tel?? old('mobile')}}"
                                                           class="form-control" placeholder="მობილური"
                                                           aria-label="Last name" required=""/>
                                                </div>

                                                <div class="col-6" style="margin-top:15px;">
                                                    <input id="email" name="email" type="text"
                                                           value="{{auth()->user()->email?? old('email')}}"
                                                           class="form-control" placeholder="Email"
                                                           aria-label="Last name"/>
                                                </div>

                                                <div class="col-6" style="margin-top:15px;">
                                                    <input id="personal_num" name="personal_num" type="text"
                                                           value="{{auth()->user()->personal_num?? old('personal_num')}}"
                                                           class="form-control" placeholder="პირადი ნომერი"
                                                           aria-label="Last name" required=""/>
                                                </div>


                                            </div>


                                            <div class="mt-5">
                                                <label for="DeliveryInstructions" class="form-label sr-only">დამატებითი
                                                    ინფორმაცია</label>
                                                <textarea class="form-control" id="DeliveryInstructions" rows="3"
                                                            name="additional_information"
                                                          placeholder="შეიყვანეთ თქვენი სურვილები "></textarea>


                                            </div>
                                        </div>

                                        <div class="form-group row">

                        <div class="col-md-6">
                            <label class="payment-radio" for="payment-radio-1">
                                <input type="radio" value="bog_pay" name="card_payment_method" id="payment-radio-1"
                                       class="save-card-disp" checked="">
                                <div class="bg"></div>
                                <div class="icon"><img src="{{asset('/assets/images/ipay-logo.svg')}}" alt=""></div>
                                <span>საქართველოს ბანკი</span>
                                <div class="checkmark-icon">
                                    <img src="{{asset('/back/checkmark-icon-white.svg')}}" alt="">
                                </div>
                            </label>
                        </div>
                        <div class="col-md-6">
                            <label class="payment-radio tbc-color" for="payment-radio-2">
                                <input type="radio" value="tbc_pay" name="card_payment_method" id="payment-radio-2"
                                       class="save-card-disp">
                                <div class="bg"></div>
                                <div class="icon"><img src="{{asset('/assets/images/tbc-logo.svg')}}" alt=""></div>
                                <span>თიბისი ბანკი</span>
                                <div class="checkmark-icon">
                                    <img src="{{asset('/back/checkmark-icon-white.svg')}}" alt="">
                                </div>
                            </label>
                        </div>

                        <div class="col-md-12" id="paid_cod">
                            <label class="payment-radio couriers" for="amount_paid_cod">
                                <input type="radio" value="paid_cod" name="card_payment_method" id="amount_paid_cod"
                                       class="save-card-disp">
                                <div class="bg"></div>
                                <div class="icon"><img src="{{asset('/assets/images/boxes.svg')}}" alt=""></div>
                                
                                <span>გადახდა კურიერთან</span>
                                <div class="checkmark-icon">
                                    <img src="{{asset('/back/checkmark-icon-white.svg')}}" alt="">
                                </div>
                            </label>
                        </div>
                    </div>

                                        <input class="form-check-input" type="hidden"
                                                                            value="2"
                                                                           name="payment_method" id="payoneer" checked />
                                        <input type="button" name="previous" class="previous action-button-previous btn btn-dark ms-2 mt-7" value="უკან დაბრუნება" /> 
                                        
                                        {{-- 
                                        <input type="button" name="next" class="next action-button btn btn-primary ms-2 mt-7" value="შემდეგი ეტაპი" />+
                                        --}}
                                        <input type="submit"  class=" action-button btn btn-primary ms-2  mt-7" value="შეკვეთის გაფორმება" /> 
                                        
                                    </fieldset>
                                    
                                    {{--   <fieldset>
                        <div>
                      
                                                    <div class="card card-bordered shadow-none mb-2">

                                                        <div class="card-body p-6">
                                                        <label class="form-check-label ms-2"
                                                                           for="paypal" style="cursor:pointer;">
                                                            <div class="d-flex">
                                                                <div class="form-check">

                                                                    <input class="form-check-input" type="radio"
                                                                            value="1"
                                                                           name="payment_method" id="paypal"/>
                                                                 
                                                                </div>
                                                                <div>

                                                                    <h5 class="mb-1 h6">ადგილზე გადახდა</h5>
                                                                    <p class="mb-0 small">გადაიხადეთ ადგილზე ჩვენ
                                                                        ფილიალში.</p>
                                                                </div>
                                                            </div>
                                                            </label>
                                                        </div>
                                                    </div>
                                                  

                                                    <div class="card card-bordered shadow-none mb-2">

                                                        <div class="card-body p-6">
                                                        <label class="form-check-label ms-2"
                                                                           for="payoneer" style="cursor:pointer;">
                                                            <div class="d-flex">
                                                                <div class="form-check">
                                                                    <input class="form-check-input" type="radio"
                                                                            value="2"
                                                                           name="payment_method" id="payoneer" checked/>
                                                                   
                                                                </div>
                                                                <div>

                                                                    <h5 class="mb-1 h6">ბარათით გადახდა</h5>
                                                                    <p class="mb-0 small">გადაიხადეთ ნებისმიერი ბარათით
                                                                        ონლაინ.</p>
                                                                </div>
                                                            </div>
                                                            </label>
                                                        </div>
                                                    </div>

                                                  
                                                        <!-- <a
                                                           href="#"
                                                           class="btn btn-outline-gray-400 text-muted"
                                                           data-bs-toggle="collapse"
                                                           data-bs-target="#flush-collapseThree"
                                                           aria-expanded="false"
                                                           aria-controls="flush-collapseThree">
                                                           Prev
                                                        </a> -->
                                                        <input type="button" name="previous" class="previous action-button-previous btn btn-dark  ms-2 mt-7" value="უკან დაბრუნება" />
                                                        <input type="submit"  class=" action-button btn btn-primary ms-2  mt-7" value="შეკვეთის გაფორმება" /> 
                                                       
                                                        </button>
                                                   
                                                </div>
                       
                       
                    </fieldset>  --}}
                    
               
            </div>
        </div>
    </div>

                        <!-- .... -->

                           
                               


                              
                        </div>

                        <div class="col-12 col-md-12 offset-lg-1 col-lg-4">

                            <div class="mb-5 card mt-6">
                                <div class="card-body p-6">

                                    <h2 class="h5 mb-4">გადახდის დეტალები</h2>
                                    <div class="card mb-2">

                                        <ul class="list-group list-group-flush">

                                            <li class="list-group-item d-flex justify-content-between align-items-start">
                                                <div class="me-auto">
                                                    <div>სულ თანხა</div>
                                                </div>
                                                <span class="cartTotal">{{ number_format($totalPrice,2) }} ₾</span>
                                            </li>


                                            <li class="list-group-item d-flex justify-content-between align-items-start">
                                                <div class="me-auto">
                                                    <div>მიწოდება</div>
                                                </div>
                                                <span id="shippingCharge"> 0 ₾</span>
                                            </li>

                                            <li class="list-group-item d-flex justify-content-between align-items-start">
                                                <div class="me-auto">
                                                    <div class="fw-bold">სულ თანხა</div>
                                                </div>
                                                <span class="fw-bold" id="cartTotal">{{ number_format($totalPrice,2) }} ₾</span>
                                            </li>
                                        </ul>
                                    </div>
                                    <!-- <div class="d-grid mb-1 mt-4">

                                       <a href="https://gift.fitsoft.ge/user/checkout" class="btn btn-primary btn-lg d-flex justify-content-between align-items-center" type="submit">
                                          გადახდა
                                          <span class="fw-bold">260 ₾</span>
          </a>
                                    </div> -->

                                    <p>
                                        <small>
                                            ვეთანხმები
                                            <a href="#!">წესებს</a>
                                            და
                                            <a href="#!">პირობებს.</a>
                                        </small>
                                    </p>


                                </div>
                            </div>
                        </div>
                        </form>
                    </div>
                </div>
            </div>
        </section>


    </main>
@endsection

@push('js')
    <script>
    $(document).ready(function() {
        $('.shipping_method').change(function() {
            $('.next-btn-shipping').show()
            //console.log(this.value)
            if(this.value == 'from_office'){
                $('.courier_information').hide();
                $('.office_information').show()
                $('#city_id').prop('required',false)
                $('#courier_address').prop('required',false)
                $('#stock_id').prop('required',true)
                $('#paid_cod').hide();
            }else{
                $('.courier_information').show();
                $('.office_information').hide()
                $('#city_id').prop('required',true)
                $('#courier_address').prop('required',true)
                $('#stock_id').prop('required',false)
                $('#paid_cod').show();
            }
            
        });
    });
    </script>
    <script>
        'use strict';
        (function ($) {
            var sub_total = Number('{{ $totalPrice }}');
            //console.log(sub_total)
            //$('#cartSubtotal').text(parseFloat(sub_total).toFixed(2) + ' ₾');
            //$('.cartTotal').text(parseFloat(sub_total).toFixed(2) + ' ₾');
            var couponAmount = @if(session()->has('coupon')) {{session('coupon')['amount']}} @else 0 @endif ;

            var afterCouponAmount = (sub_total - couponAmount).toFixed(2);

            $('#afterCouponAmount').text(afterCouponAmount)

            //$('#cartTotal').text(`₾ ` + parseFloat(sub_total - couponAmount).toFixed(2));

            $('select[name=country]').val("{{isset(auth()->user()->address->country)?auth()->user()->address->country:''}}");
            //console.log($('#officeRadio').attr(':checked'))
            $('input[type=radio][name=shipping_method]').change(function () {
                if (this.value == 'courier') {
                    let cityId = $('#city_id').val();
                    
                    let charge = 10;
                    if(sub_total >= 40){
                        charge = 0;
                    }
                    $('#shippingCharge').text(parseFloat(charge).toFixed(2) + ` ₾`);
                    //console.log(sub_total)
                    $('#cartTotal').text(`₾ ` + parseFloat(sub_total + charge).toFixed(2));
                } else {
                    let charge = 0;
                    $('#shippingCharge').text(parseFloat(charge).toFixed(2) + ` ₾`);
                    $('#cartTotal').text(`₾ ` + parseFloat(sub_total - charge).toFixed(2));
                }

            });

            $('input[type=radio][name=card_payment_method]').change(function () {
            var sub_total1 = Number('{{ $totalPrice }}');
            //console.log(sub_total1)
            //console.log(this.value)
                if (this.value == 'paid_cod') {
                    let charge = 10;
                    
                    $('#shippingCharge').text(parseFloat(charge).toFixed(2) + ` ₾`);
                    //console.log(sub_total)
                    $('#cartTotal').text(`₾ ` + parseFloat(sub_total1 + charge).toFixed(2));
                } else {
                    let charge = 0;
                    let va = $('input[type=radio][name=shipping_method]').val();
                    //console.log(va)
                    if(sub_total1 < 40 && (this.value == 'bog_pay' || this.value == 'tbc_pay')){
                    //console.log(va)
                    charge = 10;
                    }
                    if(va == 'courier'){
                    //console.log(va)
                    charge = 10;
                    }
                    $('#shippingCharge').text(parseFloat(charge).toFixed(2) + ` ₾`);
                    $('#cartTotal').text(`₾ ` + parseFloat(sub_total1 + charge).toFixed(2));
                }

            });


        })(jQuery)
    </script>

    <script>
    $(document).ready(function(){

var current_fs, next_fs, previous_fs; //fieldsets
var opacity;
var current = 1;
var steps = $("fieldset").length;

setProgressBar(current);

$(".next").click(function(){
    var form = document.getElementById('msform').querySelectorAll("[required]")
    for(var i=0; i < form.length; i++){
        // console.log(form[i].value);
      //console.log(form[i].value);
      // return
        form[i].classList.remove("required-add-field");
      if(form[i].value == '' && form[i].hasAttribute('required')){
        form[i].classList.add("required-add-field");
        // alert(form[i]+'There are some required fields!');
        return false;
      }else{
          // document.myForm.submit();
      }
    }
    // return true;
current_fs = $(this).parent();
next_fs = $(this).parent().next();

//Add Class Active
$("#progressbar li").eq($("fieldset").index(next_fs)).addClass("active");

//show the next fieldset
next_fs.show();
//hide the current fieldset with style
current_fs.animate({opacity: 0}, {
step: function(now) {
// for making fielset appear animation
opacity = 1 - now;

current_fs.css({
'display': 'none',
'position': 'relative'
});
next_fs.css({'opacity': opacity});
},
duration: 500
});
setProgressBar(++current);
});

$(".previous").click(function(){

current_fs = $(this).parent();
previous_fs = $(this).parent().prev();

//Remove class active
$("#progressbar li").eq($("fieldset").index(current_fs)).removeClass("active");

//show the previous fieldset
previous_fs.show();

//hide the current fieldset with style
current_fs.animate({opacity: 0}, {
step: function(now) {
// for making fielset appear animation
opacity = 1 - now;

current_fs.css({
'display': 'none',
'position': 'relative'
});
previous_fs.css({'opacity': opacity});
},
duration: 500
});
setProgressBar(--current);
});

function setProgressBar(curStep){
var percent = parseFloat(100 / steps) * curStep;
percent = percent.toFixed();
$(".progress-bar")
.css("width",percent+"%")
}

$(".submit").click(function(){
return false;
})

});

</script>
@endpush
