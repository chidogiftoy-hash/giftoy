@extends('website.layouts.app')

@section('content')

<section class="aq-category-hero">

<div class="container">

    <nav class="aq-breadcrumb">

        <a href="/">მთავარი</a>

        <span>/</span>

        <a href="#">ჩემი ანგარიში</a>

        <span>/</span>

        <strong>პაროლის შეცვლა</strong>

     

    </nav>


    <h1 class="aq-category-title">

    პაროლის შეცვლა

</h1>

   

</div>

</section>

      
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
            
                  <div class="col-lg-3 col-md-4 col-12  d-none d-md-block">
                     <div class=" pe-lg-10">
                      
                    @include('user.general.sidebar')

                     </div>
                  </div>
                  <div class="col-lg-9 col-md-8 col-12">
                  @if ($message = Session::get('success'))
                    <div class="alert alert-success alert-dismissible fade show" role="alert">
                        {{ $message }}
                        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                    </div>
                @endif

<div class="password-card">

   

    <div class="card-header-custom">

        <div class="header-icon">

            <i class="bi bi-lock"></i>

        </div>

        <h3>პაროლის შეცვლა</h3>

    </div>

    <form class="row" action="{{ route('user.update.password') }}"  method="POST" enctype="multipart/form-data">
    @csrf

        <!-- Current -->

        <div class="mb-3">

            <label class="form-label">

                მიმდინარე პაროლი <span>*</span>

            </label>

            <div class="password-group">

                <input
                    type="password"
                    id="current_password"
                    name="current_password"
                    class="form-control modern-input"
                    placeholder="••••••••">

                    @error('current_password')
                                <span class="" style="color: red" role="alert">
                                                        <strong>{{ $message }}</strong>
                                                    </span>
                                @enderror

                <button
                    type="button"
                    class="toggle-password"
                    data-target="currentPassword">

                    <i class="bi bi-eye"></i>

                </button>

            </div>

        </div>


     

        <div class="mb-3">

            <label class="form-label">

                ახალი პაროლი <span>*</span>

            </label>

            <div class="password-group">

                <input
                    type="password"
                    id="password"
                    name="password"
                    class="form-control modern-input"
                    placeholder="••••••••">
                    @error('password')
                                <span class="" style="color: red" role="alert">
                                                        <strong>{{ $message }}</strong>
                                                    </span>
                                @enderror
                <button
                    type="button"
                    class="toggle-password"
                    data-target="newPassword">

                    <i class="bi bi-eye"></i>

                </button>

            </div>

        </div>


        <!-- Confirm -->

        <div class="mb-3">

            <label class="form-label">

                ახალი პაროლის გამეორება <span>*</span>

            </label>

            <div class="password-group">

                <input
                    type="password"
                    id="password"
                    name="password_confirmation"
                    class="form-control modern-input"
                    placeholder="••••••••">

                    @error('password')
                                <span class="" style="color: red" role="alert">
                                                        <strong>{{ $message }}</strong>
                                                    </span>
                                @enderror

                <button
                    type="button"
                    class="toggle-password"
                    data-target="confirmPassword">

                    <i class="bi bi-eye"></i>

                </button>

            </div>

        </div>

        <!-- Match Message -->

        <div id="passwordMessage" class="password-message"></div>

        <!-- Buttons -->

        <div class="button-area">

            <button class="btn btn-save" type="submit">

                <i class="bi bi-check-lg"></i>

                პაროლის შენახვა

            </button>

            <button
                type="reset" 
                class="btn btn-cancel">

                გაუქმება

            </button>

        </div>

    </form>



</div>
                  </div>
               </div>
            </div>
         </section>


      <script>


document.querySelectorAll('.toggle-password').forEach(button => {

button.addEventListener('click', function () {

    const input = document.getElementById(this.dataset.target);

    const icon = this.querySelector('i');

    if (input.type === 'password') {

        input.type = 'text';

        icon.classList.remove('bi-eye');

        icon.classList.add('bi-eye-slash');

    } else {

        input.type = 'password';

        icon.classList.remove('bi-eye-slash');

        icon.classList.add('bi-eye');

    }

});

});

// ==========================================
// PASSWORD CONFIRMATION
// ==========================================

const password = document.getElementById('current_password');

const confirmPassword = document.getElementById('confirmPassword');

const message = document.getElementById('passwordMessage');

function checkPasswords() {

if (confirmPassword.value === '') {

    message.innerHTML = '';

    message.className = 'password-message';

    return;

}

if (password.value === confirmPassword.value) {

    message.innerHTML = '<i class="bi bi-check-circle-fill me-2"></i>პაროლები ემთხვევა';

    message.className = 'password-message success';

} else {

    message.innerHTML = '<i class="bi bi-x-circle-fill me-2"></i>პაროლები არ ემთხვევა';

    message.className = 'password-message error';

}

}

password.addEventListener('keyup', checkPasswords);

confirmPassword.addEventListener('keyup', checkPasswords);

// ==========================================
// RESET FORM
// ==========================================

document.querySelector('form').addEventListener('reset', function () {

setTimeout(() => {

    message.innerHTML = '';

    message.className = 'password-message';

    document.querySelectorAll('.modern-input').forEach(input => {

        input.type = 'password';

    });

    document.querySelectorAll('.toggle-password i').forEach(icon => {

        icon.className = 'bi bi-eye';

    });

}, 10);

});
        </script>
@endsection
