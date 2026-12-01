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
</style>


<section class="login-page">

<div class="container">

    <div class="login-wrapper">

        <div class="row align-items-center g-5">

            <!-- Left Side -->

            <div class="col-lg-6 d-none d-lg-block">

                <div class="login-left">

                    <h1>
                        გახდი <span style="font-family: FiraGO;">Giftoy</span>-ს წევრი
                    </h1>

                    <p>
                        დარეგისტრირდი რამდენიმე წამში, მართე შეკვეთები, შეინახე სასურველი პროდუქტები და მიიღე ექსკლუზიური შეთავაზებები.
                    </p>

                    <div class="login-features">

                        <div class="feature-item">

                            <div class="feature-icon">
                            <svg width="35px" height="35px" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" stroke-width="3" stroke="#000000" fill="none"><path d="M9.06,25C7.68,17.3,12.78,10.63,20.73,10c7-.55,10.47,7.93,11.17,9.55a.13.13,0,0,0,.25,0c3.25-8.91,9.17-9.29,11.25-9.5C49,9.45,56.51,13.78,55,23.87c-2.16,14-23.12,29.81-23.12,29.81S11.79,40.05,9.06,25Z"/></svg>
                            </div>

                            <div>

                                <h6>სურვილების სია</h6>

                                <p>შეინახე სასურველი პროდუქტები და დაბრუნდი მათთან ნებისმიერ დროს.</p>

                            </div>

                        </div>

                        <div class="feature-item">

                            <div class="feature-icon">
                            <svg width="35px" height="35px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M7.50626 15.2647C7.61657 15.6639 8.02965 15.8982 8.4289 15.7879C8.82816 15.6776 9.06241 15.2645 8.9521 14.8652L7.50626 15.2647ZM6.07692 7.27442L6.79984 7.0747V7.0747L6.07692 7.27442ZM4.7037 5.91995L4.50319 6.64265L4.7037 5.91995ZM3.20051 4.72457C2.80138 4.61383 2.38804 4.84762 2.2773 5.24675C2.16656 5.64589 2.40035 6.05923 2.79949 6.16997L3.20051 4.72457ZM20.1886 15.7254C20.5895 15.6213 20.8301 15.2118 20.7259 14.8109C20.6217 14.41 20.2123 14.1695 19.8114 14.2737L20.1886 15.7254ZM10.1978 17.5588C10.5074 18.6795 9.82778 19.8618 8.62389 20.1747L9.00118 21.6265C10.9782 21.1127 12.1863 19.1239 11.6436 17.1594L10.1978 17.5588ZM8.62389 20.1747C7.41216 20.4896 6.19622 19.7863 5.88401 18.6562L4.43817 19.0556C4.97829 21.0107 7.03196 22.1383 9.00118 21.6265L8.62389 20.1747ZM5.88401 18.6562C5.57441 17.5355 6.254 16.3532 7.4579 16.0403L7.08061 14.5885C5.10356 15.1023 3.89544 17.0911 4.43817 19.0556L5.88401 18.6562ZM7.4579 16.0403C8.66962 15.7254 9.88556 16.4287 10.1978 17.5588L11.6436 17.1594C11.1035 15.2043 9.04982 14.0768 7.08061 14.5885L7.4579 16.0403ZM8.9521 14.8652L6.79984 7.0747L5.354 7.47414L7.50626 15.2647L8.9521 14.8652ZM4.90421 5.19725L3.20051 4.72457L2.79949 6.16997L4.50319 6.64265L4.90421 5.19725ZM6.79984 7.0747C6.54671 6.15847 5.8211 5.45164 4.90421 5.19725L4.50319 6.64265C4.92878 6.76073 5.24573 7.08223 5.354 7.47414L6.79984 7.0747ZM11.1093 18.085L20.1886 15.7254L19.8114 14.2737L10.732 16.6332L11.1093 18.085Z" fill="#1C274C"></path>
<path d="M9.56541 8.73049C9.0804 6.97492 8.8379 6.09714 9.24954 5.40562C9.66119 4.71409 10.5662 4.47889 12.3763 4.00849L14.2962 3.50955C16.1062 3.03915 17.0113 2.80394 17.7242 3.20319C18.4372 3.60244 18.6797 4.48023 19.1647 6.2358L19.6792 8.09786C20.1642 9.85343 20.4067 10.7312 19.995 11.4227C19.5834 12.1143 18.6784 12.3495 16.8683 12.8199L14.9484 13.3188C13.1384 13.7892 12.2333 14.0244 11.5203 13.6252C10.8073 13.2259 10.5648 12.3481 10.0798 10.5926L9.56541 8.73049Z" stroke="#1C274C" stroke-width="1.5"></path>
</svg>
                            </div>

                            <div>

                                <h6>სწრაფი შეკვეთა</h6>

                                <p>ერთხელ შეავსე მონაცემები და მომავალში კიდევ უფრო მარტივად შეუკვეთე.</p>

                            </div>

                        </div>

                        <div class="feature-item">

                            <div class="feature-icon">
                            <svg width="35px" height="35px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M22 12H2" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"></path>
<path d="M12 2V22" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"></path>
<path d="M13 12C13 14.2091 14.7909 16 17 16" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"></path>
<path d="M11 12C11 14.2091 9.20914 16 7 16" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"></path>
<path d="M12 10.0352C12 8.54529 13.014 7.24659 14.4594 6.88524C16.0631 6.48431 17.5158 7.93697 17.1148 9.5407C16.7535 10.9861 15.4548 12.0001 13.9649 12.0001H12V10.0352Z" stroke="#1C274C" stroke-width="1.5"></path>
<path d="M12.0001 10.0352C12.0001 8.54529 10.9861 7.24659 9.5407 6.88524C7.93698 6.48431 6.48431 7.93697 6.88524 9.5407C7.24659 10.9861 8.54529 12.0001 10.0352 12.0001H12.0001V10.0352Z" stroke="#1C274C" stroke-width="1.5"></path>
<path d="M2 12C2 7.28595 2 4.92893 3.46447 3.46447C4.92893 2 7.28595 2 12 2C16.714 2 19.0711 2 20.5355 3.46447C22 4.92893 22 7.28595 22 12C22 16.714 22 19.0711 20.5355 20.5355C19.0711 22 16.714 22 12 22C7.28595 22 4.92893 22 3.46447 20.5355C2 19.0711 2 16.714 2 12Z" stroke="#1C274C" stroke-width="1.5"></path>
</svg>
                            </div>

                            <div>

                                <h6>სპეციალური შეთავაზებები</h6>

                                <p>მიიღე ინფორმაცია ფასდაკლებებისა და ახალი კოლექციების შესახებ პირველმა.</p>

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
    padding-bottom: 10px;">რეგისტრაცია</h1>
                        <p style="margin-top:20px;">შეიყვანეთ თქვენი პროფილის მონაცემები</p>
                     </div>


                   
                    @if (count($errors) > 0)
                    <div class="alert alert-danger rounded-4">

<strong>შეცდომა!</strong>

გთხოვთ გადაამოწმოთ შეყვანილი ინფორმაცია.

<ul class="mb-0 mt-2">

@foreach ($errors->all() as $error)

<li>{{ $error }}</li>

@endforeach

</ul>

</div>
                    @endif
                    <form method="POST" class="needs-validation" action="{{ route('register') }}">
                        @csrf


                    


                      




                        <div class="row g-3">

                            


                        <div class="col-md-6">

<input id="name"
       type="text"
       class="form-control @error('name') is-invalid @enderror"
       name="name"
       value="{{ old('name') }}"
       placeholder="სახელი"
       required>

@error('name')
<span class="invalid-feedback d-block">
    {{ $message }}
</span>
@enderror

</div>


<div class="col-md-6">



<input id="surname"
       type="text"
       class="form-control @error('surname') is-invalid @enderror"
       name="surname"
       value="{{ old('surname') }}"
       placeholder="გვარი"
       required>

@error('surname')
<span class="invalid-feedback d-block">
    {{ $message }}
</span>
@enderror

</div>


<div class="col-12">

<input id="personal_num"
       type="number"
       class="form-control @error('personal_num') is-invalid @enderror"
       name="personal_num"
       value="{{ old('personal_num') }}"
       placeholder="პირადი ნომერი"
       required>

@error('personal_num')
<span class="invalid-feedback d-block">
    {{ $message }}
</span>
@enderror

</div>
                            

<div class="col-12">


<input id="tel"
       type="number"
       class="form-control @error('tel') is-invalid @enderror"
       name="tel"
       value="{{ old('tel') }}"
       placeholder="ტელეფონი"
       required>

@error('tel')
<span class="invalid-feedback d-block">
    {{ $message }}
</span>
@enderror

</div>

<div class="col-12">



<input id="email"
       type="email"
       class="form-control @error('email') is-invalid @enderror"
       name="email"
       value="{{ old('email') }}"
       placeholder="შეიყვანეთ ელ-ფოსტა"
       required>

@error('email')
<span class="invalid-feedback d-block">
    {{ $message }}
</span>
@enderror

</div>



                          


                        </div>

                        <div class="row g-3">


                        <div class="col-12" style="margin-top: 30px;">


<div class="position-relative">

    <input id="password"
           type="password"
           class="form-control @error('password') is-invalid @enderror"
           name="password"
           placeholder="პაროლი (მინიმუმ 8 სიმბოლო)"
           required>

    <button type="button"
            class="btn btn-sm position-absolute top-50 end-0 translate-middle-y me-2 border-0 bg-transparent toggle-password">

        <i class="bi bi-eye"></i>

    </button>

</div>

@error('password')
<span class="invalid-feedback d-block">
    {{ $message }}
</span>
@enderror

</div>


                            

                        

                            <div class="d-flex justify-content-between">

                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" id="remember"/>

                                    <label class="form-check-label" for="remember">წავიკითხე და ვეთანხმები <a href="/page/2" target="_blank"
                                                                                                              style="color:#FF7300;">წესებს
                                            და პირობებს</a></label>
                                </div>

                            </div>

                            

                            <div class="col-12 d-grid">
                                <button type="submit" class="btn btn-primary main-buttom" disasbled>რეგისტრაცია</button>
                            </div>

                         
                          

                        </div>
                    </form>

                    </div>
                </div>
            </div>
        </div>
    </section>
@endsection
@push('js')
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    <script src="{{ asset('assets/js/geokbd.js') }}"></script>
    <script>
        $(document).ready(function(){
            $('#name').geokbd();
            $('#surname').geokbd();
        });
        function checkPromoCode() {
            console.log($('#tel').val())
            $.ajax({
                url: "{{ route('register.user') }}",
                method: "POST",
                data: {
                    '_token': '{{ csrf_token() }}',
                    'tel': $('#tel').val(),
                },
                dataType: "JSON",
                success: function (msg) {
                    if (msg.status == 1) {
                        $('#promo_code').attr('readonly', true)
                        $('#prcl_service').show();
                        $('.main-buttom').prop('disabled',false)
                        Swal.fire('წარმატებული', 'ვერიფიკაციის კოდი გამოგზავნილია', 'success');
                    } else {
                        Swal.fire('შეცდომა!', 'სცადეთ მოგვიანებით!', 'error');
                    }
                },
                error: function () {
                    alert('შეცდომა, გაიმეორეთ მოქმედება.');
                }
            })
        }
    </script>
@endpush
