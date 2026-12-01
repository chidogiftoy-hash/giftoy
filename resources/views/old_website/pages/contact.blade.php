@extends('website.layouts.app')

@section('content')

<div class="mt-4">
            <div class="container">

                <div class="row mrg-btn">

                    <div class="col-12">

                        <nav aria-label="breadcrumb">
                            <ol class="breadcrumb mb-0">
                                <li class="breadcrumb-item"><a href="#!">მთავარი</a></li>

                                <li class="breadcrumb-item active" aria-current="page">კონტაქტი</li>
                            </ol>
                        </nav>
                    </div>
                </div>
            </div>
        </div>

        <section class="my-lg-14 my-8">
   
            <div class="container">


            <div class="row">

            <div class="col-md-6 ">
                


                <ul class="nav flex-column">
                    <li class="nav-item mb-2"><a href="mailto:info@giftoy.ge" class="nav-link"><img src="/assets/images/svg-icons/email.svg"> info@giftoy.ge</a></li>
                    <li class="nav-item mb-2"><a href="tel:+995706706706" class="nav-link"><img src="/assets/images/svg-icons/phone.svg"> 706 706 706</a></li>
                    <li class="nav-item mb-2"><a href="/branches" class="nav-link"><img src="/assets/images/svg-icons/location.svg"> ფილიალები</a></li>


                </ul>

            </div>

            <div class="col-md-6 ">
      


                <ul class="nav flex-column">
                    <li class="nav-item mb-2"><a href="https://www.facebook.com/Giftoy.ge" target="_blank" class="nav-link"><img src="/assets/images/svg-icons/facebook-logo.svg"> giftoy</a></li>

                    <li class="nav-item mb-2"><a href="https://www.instagram.com/Gif_toy" target="_blank" class="nav-link"><img src="/assets/images/svg-icons/instagram.svg"> @giftoy</a></li>

                </ul>

            </div>


            </div>



               <div class="row">



               
                  <div class="offset-lg-2 col-lg-8 col-12">
                     <div class="mb-8">
               
                        <h1 class="h3">საკონტაქტო ფორმა</h1>
                       
                     </div>
                    
                     <form class="row needs-validation" novalidate>
                      
                        <div class="col-md-6 mb-3">
                           <label class="form-label" for="contactFName">
                              სახელი
                              <span class="text-danger">*</span>
                           </label>
                           <input type="text" id="contactFName" class="form-control" name="contactFName" placeholder="შეიყვანეთ სახელი" required />
                           <div class="invalid-feedback">Please enter firstname.</div>
                        </div>
                        <div class="col-md-6 mb-3">
                    
                           <label class="form-label" for="contactLName">
                              გვარი
                              <span class="text-danger">*</span>
                           </label>
                           <input type="text" id="contactLName" class="form-control" name="contactLName" placeholder="შეიყვანეთ გვარი" required />
                           <div class="invalid-feedback">Please enter lastname.</div>
                        </div>
                     
                        <div class="col-md-6 mb-3">
                           <label class="form-label" for="contactEmail">
                              Email
                              <span class="text-danger">*</span>
                           </label>
                           <input type="email" id="contactEmail" name="contactEmail" class="form-control" placeholder="შეიყვანეთ Email" required />
                           <div class="invalid-feedback">Please enter email.</div>
                        </div>
                        <div class="col-md-6 mb-3">
                    
                           <label class="form-label" for="contactPhone">მობილური</label>
                           <input type="text" id="contactPhone" name="contactPhone" class="form-control" placeholder="შეიყვანეთ მობილური" required />
                           <div class="invalid-feedback">Please enter phone.</div>
                        </div>
                        <div class="col-md-12 mb-3">
                    
                           <label class="form-label" for="contactTearea">შეტყობინება</label>
                           <textarea rows="3" id="contactTearea" class="form-control" placeholder="შეიყვანეთ შეტყობინება" required></textarea>
                           <div class="invalid-feedback">Please enter a message in the textarea.</div>
                        </div>
                        <div class="col-md-12">
                       
                           <button type="submit" class="btn btn-primary">გაგზავნა</button>
                        </div>
                     </form>
                  </div>
               </div>
            </div>
         </section>




@endsection