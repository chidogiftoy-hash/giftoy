@extends('website.layouts.app')

@section('content')

<style>

td {
    padding: 10px 10px 10px 0px!important;
}
div.zoom img {
    height:220px;
    object-fit: contain;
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
                          
                                <li class="breadcrumb-item active" aria-current="page">პარამეტრები</li>
                            </ol>
                        </nav>
                    </div>
                </div>
            </div>
        </div>
         
         <section>
            <div class="container">
      
               <div class="row">
            
                  <div class="col-12">
                     <div class="d-flex justify-content-between align-items-center d-md-none py-4">
                
                        <h3 class="fs-5 mb-0">პარამეტრები</h3>
                     
                        <button
                           class="btn btn-outline-gray-400 text-muted d-md-none btn-icon btn-sm ms-3"
                           type="button"
                           data-bs-toggle="offcanvas"
                           data-bs-target="#offcanvasAccount"
                           aria-controls="offcanvasAccount">
                           <i class="bi bi-text-indent-left fs-3"></i>
                        </button>
                     </div>
                  </div>
            
                  <div class="col-lg-3 col-md-4 col-12 border-end d-none d-md-block">
                     <div class="pe-lg-10">
                      
                     @include('user.general.sidebar')
                     </div>
                  </div>
                  <div class="col-lg-9 col-md-8 col-12">
                     <div class="py-6 p-md-6 ">
                        
                        <h2 class="mb-6">პარამეტრები</h2>
                        @if ($message = Session::get('success'))
                        <div class="alert alert-success alert-block">
                            
                            <strong>{{ $message }}</strong>
                        </div>
                    @endif
                        <div>
                         
                           <h5 class="mb-4">პროფილის დეტალების განახლება</h5>
                           <div class="row">
                              <div class="col-lg-12">
                             
                                 <form class="row" action="{{ route('user.update.profile') }}" method="POST" enctype="multipart/form-data">
                                 @csrf

                                 @if(currentUser()->hasRole('საბითუმო'))
                                 <div class="col-md-6">
                                    <div class="mb-3">
                                       <label class="form-label">კომპანიის დასახელება</label>
                                       <input type="text" class="form-control" id="account-bio"  required name="company_name" placeholder="კომპანიის დასახელება" value="{{ currentUser()->company_name }}" />
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="mb-3">
                                       <label class="form-label">საიდენტიფიკაციო კოდი</label>
                                       <input type="text" class="form-control" id="account-bio" required name="identification_code" placeholder="საიდენტიფიკაციო კოდი" value="{{ currentUser()->identification_code }}" />
                                    </div>
                                </div>
                                @endif
                             
                                <div class="col-md-6">
                                    <div class="mb-3">
                                       <label class="form-label">სახელი</label>
                                       <input type="text" class="form-control" id="name"  required name="name" placeholder="სახელი" value="{{ currentUser()->name }}" />
                                    @if(!preg_match('/[\x{10A0}-\x{10FF}]/u', currentUser()->name))
                                        <span style="color:red">გთხოვთ მიუთითოთ სახელი ქართულად</span>
                                    @endif
                                    </div>
                                    
                                </div>

                                <div class="col-md-6">
                                    <div class="mb-3">
                                       <label class="form-label">გვარი</label>
                                       <input type="text" class="form-control" id="surname" required name="surname" placeholder="სახელი" value="{{ currentUser()->surname }}" />
                                    @if(!preg_match('/[\x{10A0}-\x{10FF}]/u', currentUser()->surname))
                                        <span style="color:red">გთხოვთ მიუთითოთ გვარი ქართულად</span>
                                    @endif
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="mb-3">
                                       <label class="form-label">პირადი ნომერი</label>
                                       <input type="text" class="form-control" id="account-bio" name="personal_num" required placeholder="პირადი ნომერი" value="{{ currentUser()->personal_num }}" />
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="mb-3">
                                       <label class="form-label">მობილური</label>
                                       <input type="text" class="form-control" id="account-bio" name="tel" required placeholder="მობილური" value="{{ currentUser()->tel }}" />
                                    </div>
                                </div>


                                <div class="col-md-6">
                                    <div class="mb-3">
                                       <label class="form-label">სქესი</label>
                                       <select class="form-control" name="gender">
                                          <option selected disabled>აირჩიეთ</option>
                                          <option value="1" @selected(currentUser()->gender == 1)>მამრობითი</option>
                                          <option value="2" @selected(currentUser()->gender == 2)>მდედრობითი</option>
                                       </select>
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="mb-3">
                                       <label class="form-label">დაბადების თარიღი</label>
                                       <input type="date" class="form-control" name="birthdate" required placeholder="დაბ. თარიღი" value="{{ currentUser()->birthdate }}" />
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="mb-3">
                                       <label class="form-label">მობილური</label>
                                       <input type="text" class="form-control" id="account-bio" name="tel" required placeholder="მობილური" value="{{ currentUser()->tel }}" />
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="mb-3">
                                       <label class="form-label">ელ. ფოსტა</label>
                                       <input type="text" class="form-control" id="account-bio" disabled name="email" placeholder="ელ. ფოსტა" value="{{ currentUser()->email }}" />
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="mb-3">
                                       <label class="form-label">საქართველოს ბანკის ანგარიშის ნომერი</label>
                                       <input type="text" class="form-control" id="iban_code" name="iban_code" placeholder="საქართველოს ბანკის ანგარიშის ნომერი" value="{{ currentUser()->iban_code }}" />
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="mb-3">
                                       <label class="form-label">ქალაქი</label>
                                       <select class="form-control" name="city_id">
                                          <option selected disabled>აირჩიეთ</option>
                                          @foreach($cities as $city)
                                          <option value="{{ $city->id }}" @selected(currentUser()->city_id == $city->id)>{{ $city->city_ka }}</option>
                                          @endforeach
                                       </select>
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="mb-3">
                                       <label class="form-label">მისამართი</label>
                                       <input type="text" class="form-control" name="address" placeholder="მისამართი" value="{{ currentUser()->address }}" />
                                    </div>
                                </div>

                                

                                @if(currentUser()->profile_finished == 0)
                                <div class="col-md-6">
                                    <div class="mb-3">
                                       <label class="form-label">პაროლი</label>
                                       <input type="password" class="form-control" id="account-bio" name="password" required placeholder="პაროლი"  />
                                    </div>
                                </div>
                                @endif

                                
                                    <div class="mb-3">
                                       <button class="btn btn-primary" type="submit">შენახვა</button>
                                    </div>


                                 </form>
                              </div>
                           </div>
                        </div>
                        
                     </div>
                  </div>
               </div>
            </div>
         </section>
      </main>

@endsection
@push('js')
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
<script src="{{ asset('assets/js/geokbd.js') }}"></script>
<script>
    $(document).ready(function(){
        $('#name').geokbd();
        $('#surname').geokbd();
    });

$('#iban_code').on("focusout", function(e, countryData) {
   let val = $(this).val();
   if(val != '' && !val.includes('BG')){
      Swal.fire('შეცდომა!','გთხოვთ მიუთითეთ საქართველოს ბანკის ანგარიშის ნომერი','warning');
      $(this).val('')
   }
});
</script>
@endpush