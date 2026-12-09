@extends('website.layouts.app')

@section('content')

<style>

.login-page{
    /* background: linear-gradient(135deg,#fff8f2 0%,#ffffff 100%); */
 
    display:flex;
    align-items:center;
}

.login-wrapper{
     padding:30px 0; 
}

.login-card {
   border: 2px solid #f3edf8;
   border-radius: 14px;
}


.login-left h1{
    font-size:34px;
    font-weight:800;
    line-height:1.2;
    margin:25px 0;
    color:#222;
}

.login-left p{
    font-size:14px;
    color:#777;
   }

.login-badge{
    display:inline-block;
    background:#fff;
    color:#FF6D23;
    padding:10px 18px;
    border-radius:30px;
    font-weight:600;
    box-shadow:0 10px 25px rgba(0,0,0,.08);
}

.login-features{
    margin-top:50px;
}

.feature-item{
    display:flex;
    align-items:center;
    gap:18px;
    background:#fff;
    border-radius:18px;
    padding:18px;
    margin-bottom:18px;
    box-shadow:0 15px 35px rgba(0,0,0,.06);
    transition:.3s;
}

.feature-item:hover{
    transform:translateY(-5px);
}

.feature-icon{
    width:65px;
    height:65px;
    border-radius:18px;
    background:#FFF3EC;
    display:flex;
    align-items:center;
    justify-content:center;
    font-size:28px;
}

.feature-item h6{
    margin-bottom:5px;
    font-weight:700;
}

.feature-item p{
    margin:0;
    color:#777;
    font-size:14px;
}

.login-card{
    background:#fff;
    border-radius:28px;
    padding:45px;
    box-shadow:0 25px 60px rgba(0,0,0,.08);
}

.login-card h2{
    font-weight:800;
}

.login-tabs{
    background:#f5f5f5;
    border-radius:16px;
    padding:6px;
}

.login-tabs .nav-link{
    border:none;
    color:#555;
    font-weight:600;
    border-radius:12px;
    padding:14px;
    transition:.3s;
}

.login-tabs .nav-link.active{
    background:#FF6D23;
    color:#fff;
    box-shadow:0 10px 25px rgba(255,109,35,.35);
}

.form-control{
    height:58px;
    border-radius:14px;
    border:1px solid #ececec;
    padding:0 18px;
    font-size:15px;
    transition:.3s;
}

.form-control:focus{
    border-color:#FF6D23;
    box-shadow:0 0 0 .2rem rgba(255,109,35,.15);
}

.main-buttom{
   border-radius: 14px;
    font-size: 15px;
    font-weight: 700;
    background: #FF6D23;
    border: none;
    transition: .3s;
    padding: 15px 30px;
}

.main-buttom:hover{
    background:#e65f1d;
    transform:translateY(-2px);
    box-shadow:0 15px 35px rgba(255,109,35,.35);
}

.phone-verify{
    margin-top:20px;
}

.password-field span{
    position:absolute;
    right:18px;
    top:50%;
    transform:translateY(-50%);
    cursor:pointer;
    color:#888;
}

.form-check-input:checked{
    background:#FF6D23;
    border-color:#FF6D23;
}

@media(max-width:991px){

.login-card{
padding:30px 22px;
}

.login-page{
padding:40px 0;
}

.login-card h2{
font-size:28px;
}

}

.feature-item {
   border: 2px solid #f3edf8;
   border-radius: 14px;
}
.feature-item h6 {
    font-family: FiraGO;
}
.login-tabs .nav-link.active {
    background: #fff;
    color: #000;
}
</style>


         <section class="login-page">

<div class="container">

    <div class="login-wrapper">

        <div class="row align-items-center g-5">

            <!-- Left Side -->

            <div class="col-lg-6 d-none d-lg-block">

                <div class="login-left">


                    <h1>
                    იპოვე იდეალური საჩუქარი ნებისმიერი შემთხვევისთვის
                    </h1>

                    <p>
                    გაიარე ავტორიზაცია, მართე შეკვეთები, შეინახე რჩეულები და აღმოაჩინე უნიკალური საჩუქრები შენთვის და შენი საყვარელი ადამიანებისთვის.

                    </p>

                    <div class="login-features">

                        <div class="feature-item">

                            <div class="feature-icon">
                            <svg width="35px" height="35px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M22 12H2" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"/>
<path d="M12 2V22" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"/>
<path d="M13 12C13 14.2091 14.7909 16 17 16" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"/>
<path d="M11 12C11 14.2091 9.20914 16 7 16" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"/>
<path d="M12 10.0352C12 8.54529 13.014 7.24659 14.4594 6.88524C16.0631 6.48431 17.5158 7.93697 17.1148 9.5407C16.7535 10.9861 15.4548 12.0001 13.9649 12.0001H12V10.0352Z" stroke="#1C274C" stroke-width="1.5"/>
<path d="M12.0001 10.0352C12.0001 8.54529 10.9861 7.24659 9.5407 6.88524C7.93698 6.48431 6.48431 7.93697 6.88524 9.5407C7.24659 10.9861 8.54529 12.0001 10.0352 12.0001H12.0001V10.0352Z" stroke="#1C274C" stroke-width="1.5"/>
<path d="M2 12C2 7.28595 2 4.92893 3.46447 3.46447C4.92893 2 7.28595 2 12 2C16.714 2 19.0711 2 20.5355 3.46447C22 4.92893 22 7.28595 22 12C22 16.714 22 19.0711 20.5355 20.5355C19.0711 22 16.714 22 12 22C7.28595 22 4.92893 22 3.46447 20.5355C2 19.0711 2 16.714 2 12Z" stroke="#1C274C" stroke-width="1.5"/>
</svg>
                            </div>

                            <div>

                            <h6> ათასობით საჩუქარი</h6>

<p>უნიკალური საჩუქრები ნებისმიერი გემოვნებისა და შემთხვევისთვის.</p>

                            </div>

                        </div>

                        <div class="feature-item">

                            <div class="feature-icon">
                            <svg width="35px" height="35px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M7.50626 15.2647C7.61657 15.6639 8.02965 15.8982 8.4289 15.7879C8.82816 15.6776 9.06241 15.2645 8.9521 14.8652L7.50626 15.2647ZM6.07692 7.27442L6.79984 7.0747V7.0747L6.07692 7.27442ZM4.7037 5.91995L4.50319 6.64265L4.7037 5.91995ZM3.20051 4.72457C2.80138 4.61383 2.38804 4.84762 2.2773 5.24675C2.16656 5.64589 2.40035 6.05923 2.79949 6.16997L3.20051 4.72457ZM20.1886 15.7254C20.5895 15.6213 20.8301 15.2118 20.7259 14.8109C20.6217 14.41 20.2123 14.1695 19.8114 14.2737L20.1886 15.7254ZM10.1978 17.5588C10.5074 18.6795 9.82778 19.8618 8.62389 20.1747L9.00118 21.6265C10.9782 21.1127 12.1863 19.1239 11.6436 17.1594L10.1978 17.5588ZM8.62389 20.1747C7.41216 20.4896 6.19622 19.7863 5.88401 18.6562L4.43817 19.0556C4.97829 21.0107 7.03196 22.1383 9.00118 21.6265L8.62389 20.1747ZM5.88401 18.6562C5.57441 17.5355 6.254 16.3532 7.4579 16.0403L7.08061 14.5885C5.10356 15.1023 3.89544 17.0911 4.43817 19.0556L5.88401 18.6562ZM7.4579 16.0403C8.66962 15.7254 9.88556 16.4287 10.1978 17.5588L11.6436 17.1594C11.1035 15.2043 9.04982 14.0768 7.08061 14.5885L7.4579 16.0403ZM8.9521 14.8652L6.79984 7.0747L5.354 7.47414L7.50626 15.2647L8.9521 14.8652ZM4.90421 5.19725L3.20051 4.72457L2.79949 6.16997L4.50319 6.64265L4.90421 5.19725ZM6.79984 7.0747C6.54671 6.15847 5.8211 5.45164 4.90421 5.19725L4.50319 6.64265C4.92878 6.76073 5.24573 7.08223 5.354 7.47414L6.79984 7.0747ZM11.1093 18.085L20.1886 15.7254L19.8114 14.2737L10.732 16.6332L11.1093 18.085Z" fill="#1C274C"/>
<path d="M9.56541 8.73049C9.0804 6.97492 8.8379 6.09714 9.24954 5.40562C9.66119 4.71409 10.5662 4.47889 12.3763 4.00849L14.2962 3.50955C16.1062 3.03915 17.0113 2.80394 17.7242 3.20319C18.4372 3.60244 18.6797 4.48023 19.1647 6.2358L19.6792 8.09786C20.1642 9.85343 20.4067 10.7312 19.995 11.4227C19.5834 12.1143 18.6784 12.3495 16.8683 12.8199L14.9484 13.3188C13.1384 13.7892 12.2333 14.0244 11.5203 13.6252C10.8073 13.2259 10.5648 12.3481 10.0798 10.5926L9.56541 8.73049Z" stroke="#1C274C" stroke-width="1.5"/>
</svg>
                            </div>

                            <div>

                            <h6> სწრაფი მიწოდება</h6>

<p>სწრაფი და უსაფრთხო მიწოდება საქართველოს მასშტაბით.</p>

                            </div>

                        </div>

                        <div class="feature-item">

                            <div class="feature-icon">
                            <svg width="35px" height="35px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path opacity="0.4" d="M11.74 17.7499H17.66C17.57 17.8299 17.48 17.8999 17.39 17.9799L13.12 21.1799C11.71 22.2299 9.41001 22.2299 7.99001 21.1799L3.71001 17.9799C2.77001 17.2799 2 15.7299 2 14.5599V7.14986C2 5.92986 2.93001 4.57986 4.07001 4.14986L9.05 2.27986C9.87 1.96986 11.23 1.96986 12.05 2.27986L17.02 4.14986C17.97 4.50986 18.78 5.50986 19.03 6.52986H11.73C11.51 6.52986 11.31 6.53987 11.12 6.53987C9.27 6.64987 8.78999 7.31986 8.78999 9.42986V14.8598C8.79999 17.1598 9.39001 17.7499 11.74 17.7499Z" stroke="#292D32" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M8.80078 11.2202H22.0008" stroke="#292D32" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M22.0008 9.41977V14.9698C21.9808 17.1898 21.3708 17.7397 19.0608 17.7397H11.7408C9.39078 17.7397 8.80078 17.1498 8.80078 14.8398V9.40976C8.80078 7.30976 9.28078 6.63974 11.1308 6.51974C11.3208 6.51974 11.5208 6.50977 11.7408 6.50977H19.0608C21.4108 6.51977 22.0008 7.09977 22.0008 9.41977Z" stroke="#292D32" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M11.3203 15.2598H12.6503" stroke="#292D32" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M14.75 15.2598H18.02" stroke="#292D32" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
                            </div>

                            <div>

                            <h6> უსაფრთხო გადახდა</h6>

<p>თქვენი პერსონალური ინფორმაცია და გადახდები სრულად დაცულია.</p>

                            </div>

                        </div>

                    </div>

                </div>

            </div>

            <!-- Right Side -->

            <div class="col-lg-6">

                <div class="login-card">

                  <div class="col-12 col-md-7 text-center mx-auto mb-4">
             
                        <h1 class="mb-1 h2 fw-bold" style="    border-bottom: 2px solid #FF6D23;
    padding-bottom: 10px;">ავტორიზაცია</h1>
                        <p style="margin-top:20px;">შეიყვანეთ თქვენი პროფილის მონაცემები</p>
                     </div>



                     <!-- tabs -->
                     <ul class="nav nav-pills login-tabs mb-4" id="myTab" role="tablist">

<li class="nav-item flex-fill">

    <button class="nav-link active w-100"
            id="home-tab"
            data-bs-toggle="tab"
            data-bs-target="#home">

            <svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M4.00655 7.93309C3.93421 9.84122 4.41713 13.0817 7.6677 16.3323C8.45191 17.1165 9.23553 17.7396 10 18.2327M5.53781 4.93723C6.93076 3.54428 9.15317 3.73144 10.0376 5.31617L10.6866 6.4791C11.2723 7.52858 11.0372 8.90532 10.1147 9.8278C10.1147 9.8278 10.1147 9.8278 10.1147 9.8278C10.1146 9.82792 8.99588 10.9468 11.0245 12.9755C13.0525 15.0035 14.1714 13.8861 14.1722 13.8853C14.1722 13.8853 14.1722 13.8853 14.1722 13.8853C15.0947 12.9628 16.4714 12.7277 17.5209 13.3134L18.6838 13.9624C20.2686 14.8468 20.4557 17.0692 19.0628 18.4622C18.2258 19.2992 17.2004 19.9505 16.0669 19.9934C15.2529 20.0243 14.1963 19.9541 13 19.6111" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"/>
</svg> ნომრით

    </button>

</li>

<li class="nav-item flex-fill">

    <button class="nav-link w-100"
            id="profile-tab"
            data-bs-toggle="tab"
            data-bs-target="#profile">

            <svg width="20px" height="20px" viewBox="-0.5 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M21.2091 5.41992C15.5991 16.0599 8.39906 16.0499 2.78906 5.41992" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M1.99023 7.39001V17.39C1.99023 18.4509 2.41166 19.4682 3.1618 20.2184C3.91195 20.9685 4.92937 21.39 5.99023 21.39H17.9902C19.0511 21.39 20.0685 20.9685 20.8186 20.2184C21.5688 19.4682 21.9902 18.4509 21.9902 17.39V7.39001C21.9902 6.32915 21.5688 5.31167 20.8186 4.56152C20.0685 3.81138 19.0511 3.39001 17.9902 3.39001H5.99023C4.92937 3.39001 3.91195 3.81138 3.1618 4.56152C2.41166 5.31167 1.99023 6.32915 1.99023 7.39001Z" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg> Email

    </button>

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
    autofocus style="    margin-bottom: 16px;"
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
                              <a class="btn btn-primary main-buttom" href="{{ route('register') }}" style="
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
                        Swal.fire('წარმატებული', 'ვერიფიკაციის კოდი გამოგზავნილია', 'success').then(function () { var o = document.getElementById('otp'); if (o) { o.focus(); } });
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
    /* 2026-12-10: კოდი 4-ნიშნაა — ჩაწერისთანავე (ხელით, ჩასმით ან ტელეფონის შეთავაზებით) ფორმა თვითონ იგზავნება; ციფრების გარდა ყველაფერი იშლება */
    var gmDigits = this.value.replace(/\D+/g, '');
    if (gmDigits !== this.value) { this.value = gmDigits; }
    if (/^\d{4}$/.test(this.value) && !this.form.dataset.gmSent) {
        this.form.dataset.gmSent = '1';
        this.form.submit();
    }
});
</script>
@endpush
