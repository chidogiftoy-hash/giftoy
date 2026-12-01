@extends('website.layouts.app')

@section('content')


<div class="mt-4">
            <div class="container">

               <div class="row mrg-btn">

                  <div class="col-12">

                     <nav aria-label="breadcrumb">
                        <ol class="breadcrumb mb-0">
                           <li class="breadcrumb-item"><a href="#!">მთავარი</a></li>

                           <li class="breadcrumb-item active" aria-current="page">ავტორიზაცია</li>
                        </ol>
                     </nav>
                  </div>
               </div>
            </div>
         </div>


<section class="my-lg-14 my-8">
            <div class="container">

               <div class="row justify-content-center align-items-center">

                  <div class="col-12 col-md-6 offset-lg-1 col-lg-4 order-lg-2 order-1">
                     <div class="mb-lg-9 mb-5 text-center">
                        <h1 class="mb-1 h2 fw-bold" style="    border-bottom: 2px solid #FF6D23;
    padding-bottom: 10px;">ავტორიზაცია</h1>
                        <p style="margin-top:20px;">შეიყვანეთ თქვენი პროფილის მონაცემები</p>
                     </div>



                     <!-- tabs -->
                     <ul class="nav nav-tabs mb-4" id="myTab" role="tablist">
  <li class="nav-item" role="presentation">
    <button class="nav-link active" id="home-tab" data-bs-toggle="tab" data-bs-target="#home" type="button" role="tab" aria-controls="home" aria-selected="true">ნომრით ავტორიზაცია</button>
  </li>
  <li class="nav-item" role="presentation">
    <button class="nav-link" id="profile-tab" data-bs-toggle="tab" data-bs-target="#profile" type="button" role="tab" aria-controls="profile" aria-selected="false">მეილით ავტორიზაცია</button>
  </li>
  
</ul>
<div class="tab-content" id="myTabContent">
  <div class="tab-pane fade show active" id="home" role="tabpanel" aria-labelledby="home-tab">
  
                     @if ($message = Session::get('error'))
                    <br>
                    <div class="alert alert-danger alert-block">
                        <strong>{{ $message }}</strong>
                    </div>
                @endif
                     <form method="POST" class="needs-validation" action="{{ route('login.phone.number.auth') }}">
                     @csrf
                        <div class="row g-3">


                           <div class="col-md-12">

                              <label for="tel" class="form-label visually-hidden">ტელეფონის ნომერი</label>
                              <input id="tel" type="number" class="form-control @error('tel') is-invalid @enderror inp-buttons"  placeholder="ტელეფონის ნომერი" name="tel" value="{{ old('tel') }}" required autocomplete="tel" autofocus />
                              @error('tel')
                                    <span class="invalid-feedback" role="alert">
                                        <strong>{{ $message }}</strong>
                                    </span>
                                @enderror
                           </div>
                           <div class="col-md-12" >

                                <label for="promo_code" class="form-label visually-hidden"></label>

                                   
                                <button  style="width:100%;"
                                   class="btn bg-google mb-2 mb-xxl-0 btn btn-primary main-buttom"
                                   onclick="phoneNumberAuth()">SMS-ის გაგზავნა  </button>


                            </div>
                           {{--
                           <div class="col-12">

                              <div class="password-field position-relative">
                                 <label for="formSigninPassword" class="form-label visually-hidden">პაროლი</label>
                                 <div class="password-field position-relative">
                                    <input type="password" name="password" class="form-control fakePassword @error('password') is-invalid @enderror inp-buttons" id="formSigninPassword" placeholder="პაროლი" required />
                                    <span><i class="bi bi-eye-slash passwordToggler"></i></span>
                                    @error('password')
                                    <span class="invalid-feedback" role="alert">
                                        <strong>{{ $message }}</strong>
                                    </span>
                                @enderror
                                 </div>
                              </div>
                           </div>
                           

                           --}}
                           <input type="hidden" name="stage" id="stage" value="send_otp">
                           <div class="col-12 d-grid phone-verify" style="display:none !important">
                           <input 
    id="otp"
    type="text"
    name="verification_code"
    value="{{ old('verification_code') }}"
    
    class="form-control @error('verification_code') is-invalid @enderror inp-buttons"
    
    placeholder="ვერიფიკაციის კოდი"
    
    inputmode="numeric"
    pattern="[0-9]*"
    autocomplete="one-time-code"
    
    maxlength="6"
    required
    autofocus
>
                           <button type="submit" class="btn btn-primary main-buttom">ავტორიზაცია</button>
                           
                           </div>

                           <div>
                              არ გაქვთ პროფილი?
                              <a class="btn btn-primary main-buttom" href="{{ route('register') }}" style="display: block;   margin-top: 10px;
  ">რეგისტრაცია</a>
                           </div>
                        </div>
                     </form>

  </div>
  <div class="tab-pane fade" id="profile" role="tabpanel" aria-labelledby="profile-tab">

  <form method="POST" class="needs-validation" action="{{ route('login') }}">
                     @csrf

                        <div class="row g-3">


                           <div class="col-12">

                              <label for="email" class="form-label visually-hidden">Email - მისამართი</label>
                              <input id="email" type="email" class="form-control @error('tel') is-invalid @enderror inp-buttons"  placeholder="Email - მისამართი" name="email" value="{{ old('email') }}" required autocomplete="email" autofocus />
                              @error('tel')
                                    <span class="invalid-feedback" role="alert">
                                        <strong>{{ $message }}</strong>
                                    </span>
                                @enderror
                           </div>
                           <div class="col-12">

                              <div class="password-field position-relative">
                                 <label for="formSigninPassword" class="form-label visually-hidden">პაროლი</label>
                                 <div class="password-field position-relative">
                                    <input type="password" name="password" class="form-control fakePassword @error('password') is-invalid @enderror inp-buttons" id="formSigninPassword" placeholder="პაროლი" required />
                                    <span><i class="bi bi-eye-slash passwordToggler"></i></span>
                                    @error('password')
                                    <span class="invalid-feedback" role="alert">
                                        <strong>{{ $message }}</strong>
                                    </span>
                                @enderror
                                 </div>
                              </div>
                           </div>
                           <div class="d-flex justify-content-between">

                              <div class="form-check">
                                 <input class="form-check-input" type="checkbox" name="remember" id="remember" {{ old('remember') ? 'checked' : '' }} />

                                 <label class="form-check-label" for="remember">დამახსვორება</label>
                              </div>
                              <div>
                                 დაგავიწყდათ პაროლი?
                                 <a href="{{ route('password.request') }}">აღდგენა</a>
                              </div>
                           </div>

                           <div class="col-12 d-grid"><button type="submit" class="btn btn-primary main-buttom">შესვლა</button></div>

                           <div>
                              არ გაქვთ პროფილი?
                              <a class="btn btn-primary main-buttom" href="{{ route('register') }}" style="display: block;   margin-top: 10px;
  ">რეგისტრაცია</a>
                           </div>
                        </div>
                     </form>
  </div>

</div>

                     <!-- ... tabs -->


                    
                  </div>
               </div>
            </div>
         </section>
@endsection
@push('js')
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>

    <script>
        function phoneNumberAuth() {
            //console.log($('#tel').val())
            let tel = $('#tel').val();
            if(!tel){
               Swal.fire('შეცდომა!', 'გთხოვთ მიუთითოთ ტელეფონის ნომერი!', 'error');
               return;
            }
            $.ajax({
                url: "{{ route('login.phone.number') }}",
                method: "POST",
                data: {
                    '_token': '{{ csrf_token() }}',
                    'tel': $('#tel').val(),
                    'stage': $('#stage').val(),
                },
                dataType: "JSON",
                success: function (msg) {
                    if (msg.status == 1) {
                        $('#promo_code').attr('readonly', true)
                        $('#stage').val('verify');
                        $('.phone-verify').show();
                        $('#send_otp_btn').hide();
                        Swal.fire('წარმატებული', 'ვერიფიკაციის კოდი გამოგზავნილია', 'success');
                    } else {
                        Swal.fire('შეცდომა!', 'მითითებული მობილურის ნომერი ვერ მოიძებნა!', 'error');
                    }
                },
                error: function () {
                    //alert('შეცდომა, გაიმეორეთ მოქმედება.');
                }
            })
        }
    </script>
    <script>
if ('OTPCredential' in window) {
  window.addEventListener('DOMContentLoaded', () => {
    const input = document.querySelector('#otp');

    const ac = new AbortController();

    navigator.credentials.get({
      otp: { transport: ['sms'] },
      signal: ac.signal
    }).then(otp => {
      input.value = otp.code;

   
      input.form.submit();

    }).catch(err => console.log(err));
  });
}
</script>
<script>
document.getElementById('otp').addEventListener('input', function() {
    if (this.value.length === 6) {
        this.form.submit();
    }
});
</script>
@endpush
