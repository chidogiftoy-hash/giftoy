@extends('website.layouts.app')

@section('content')
<style>
/* =========================
   PROFILE BARCODE
========================= */

.barcode-wrapper {
    width: 100%;
    padding: 22px 40px 12px;
    text-align: center;
    overflow: hidden;
}

.barcode {
    width: 100%;
    height: 75px;
    display: flex;
    justify-content: center;
    align-items: stretch;
    gap: 2px;
    overflow: hidden;
}

.barcode span {
    display: block;
    background: #111827;
    flex-shrink: 0;
}

.barcode .b1 { width: 2px; }
.barcode .b2 { width: 3px; }
.barcode .b3 { width: 5px; }
.barcode .b4 { width: 7px; }

.barcode-text {
    margin-top: 8px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 5px;
    color: #64748b;
}


/* =========================
   PROFILE CODE
========================= */

.profile-code-row {
    padding: 10px 40px 25px;
}

.small-title {
    font-size: 12px;
    font-weight: 600;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: .6px;
    margin-bottom: 5px;
}

.profile-code {
    margin: 0;
    font-size: 30px;
    font-weight: 800;
    letter-spacing: 2px;
    color: #111827;
}

.btn-copy {
    border: 1px solid #e2e8f0;
    background: #fff;
    color: #334155;
    border-radius: 12px;
    padding: 11px 18px;
    font-weight: 600;
    transition: all .2s ease;
}

.btn-copy:hover {
    background: #f8fafc;
    border-color: #cbd5e1;
}


/* =========================
   MOBILE
========================= */

@media (max-width: 767.98px) {

    .barcode-wrapper {
        padding: 18px 16px 8px;
    }

    .barcode {
        height: 58px;
        gap: 1px;
        justify-content: space-between;
    }

    .barcode span {
        flex: 1 1 auto;
        min-width: 1px;
        max-width: 4px;
    }

    .barcode .b1,
    .barcode .b2,
    .barcode .b3,
    .barcode .b4 {
        width: auto;
    }

    .barcode-text {
        margin-top: 7px;
        font-size: 9px;
        letter-spacing: 3px;
    }

    .profile-code-row {
        padding: 14px 16px 20px !important;
        text-align: center;
    }

    .profile-code-row .row {
        margin: 0;
    }

    .small-title {
        font-size: 11px;
        margin-bottom: 6px;
    }

    .profile-code {
        font-size: 25px;
        letter-spacing: 1.5px;
        word-break: break-word;
    }

    .btn-copy {
        width: 100%;
        height: 46px;
        margin-top: 4px;
        border-radius: 12px;

        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
    }
}

/* PROFILE PHOTO */

.profile-photo-section {
    display: flex;
    align-items: center;
    gap: 28px;
    padding: 25px;
    margin-bottom: 30px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 18px;
}

.profile-avatar-wrapper {
    position: relative;
    width: 125px;
    height: 125px;
    flex-shrink: 0;
}

.profile-avatar {
    width: 125px;
    height: 125px;
    object-fit: cover;
    border-radius: 50%;
    border: 4px solid #fff;
    box-shadow: 0 4px 18px rgba(0,0,0,.10);
}

.profile-avatar-edit {
    position: absolute;
    bottom: 3px;
    right: 3px;
    width: 35px;
    height: 35px;
    background: #44235f;
    color: #fff;
    border: 3px solid #fff;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: .2s;
}

.profile-avatar-edit:hover {
    background: #63368a;
    transform: scale(1.08);
}

.profile-photo-info h5 {
    font-size: 18px;
    font-weight: 700;
    color: #111827;
    margin-bottom: 7px;
}

.profile-photo-info p {
    font-size: 13px;
    color: #64748b;
    margin-bottom: 15px;
}

.btn-upload-photo {
    background: #44235f;
    color: #fff;
    border-radius: 10px;
    padding: 10px 17px;
    font-weight: 600;
    font-size: 13px;
}

.btn-upload-photo:hover {
    background: #63368a;
    color: #fff;
}

.btn-remove-photo {
    border: 1px solid #e2e8f0;
    background: #fff;
    color: #64748b;
    border-radius: 10px;
    padding: 10px 15px;
    font-weight: 600;
    font-size: 13px;
}

.photo-help {
    display: block;
    color: #94a3b8;
    margin-top: 12px;
    font-size: 11px;
}

/* MOBILE */

@media (max-width: 767.98px) {

    .profile-photo-section {
        flex-direction: column;
        text-align: center;
        gap: 16px;
        padding: 22px 15px;
    }

    .profile-avatar-wrapper,
    .profile-avatar {
        width: 110px;
        height: 110px;
    }

    .profile-photo-info {
        width: 100%;
    }

    .profile-photo-info .d-flex {
        justify-content: center;
    }

}
</style>
<script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js"></script>
<section class="aq-category-hero">

<div class="container">

    <nav class="aq-breadcrumb">

        <a href="/">მთავარი</a>

        <span>/</span>

        <a href="#">ჩემი ანგარიში</a>

        <span>/</span>

        <strong>პროფილი</strong>

     

    </nav>


    <h1 class="aq-category-title">

    პროფილი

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
                     <div class="pe-lg-10">
                      
                     @include('user.general.sidebar')
                     </div>
                  </div>
              

                  <div class="col-lg-9 col-md-8 col-12">

<div class="profile-page">

@if ($message = Session::get('success'))

<div class="alert alert-success rounded-4 mb-4">

{{ $message }}

</div>

@endif


{{-- PROFILE CARD --}}

<div class="barcode-wrapper">

    <div class="barcode">

        @for($i=0;$i<70;$i++)
            <span class="b{{ rand(1,4) }}"></span>
        @endfor

    </div>

    <div class="barcode-text" style="display: none;">

        {{ strtoupper(substr(currentUser()->name,0,1)) }}
        {{ strtoupper(substr(currentUser()->surname,0,1)) }}
        {{ currentUser()->id }}

    </div>

</div>


<div class="profile-code-row">

    <div class="row align-items-center">

        <div class="col-lg-8">

            <div class="small-title">
                პროფილის კოდი
            </div>

            <h2 class="profile-code" style="font-family: 'FiraGO';">
                {{ strtoupper(substr(currentUser()->name,0,1)) }}{{ currentUser()->id }}{{ strtoupper(substr(currentUser()->surname,0,1)) }}
            </h2>

        </div>

        <div class="col-lg-4 text-lg-end mt-3 mt-lg-0">

            <button
                class="btn btn-copy"
                id="copyCode"
                data-code="{{ strtoupper(substr(currentUser()->name,0,1)) }}{{ currentUser()->id }}{{ strtoupper(substr(currentUser()->surname,0,1)) }}">

                <i class="bi bi-copy"></i>
                <span>კოპირება</span>

            </button>

        </div>

    </div>

</div>


{{-- PERSONAL INFORMATION --}}

<div class="profile-form-card">
    {{-- PROFILE PHOTO --}}

    <div class="profile-photo-section">

        <div class="profile-avatar-wrapper">

            <img
                    id="profilePhotoPreview"
                    src="{{ currentUser()->profile_photo
                ? asset('storage/' . currentUser()->profile_photo)
                : asset('assets/images/default-avatar.png') }}"
                    alt="პროფილის ფოტო"
                    class="profile-avatar"
                    onerror="this.src='https://ui-avatars.com/api/?name={{ urlencode(currentUser()->name . ' ' . currentUser()->surname) }}&background=44235f&color=fff&size=256'"
            >

            <label for="profilePhotoInput" class="profile-avatar-edit">
                <i class="bi bi-camera-fill"></i>
            </label>

        </div>

        <div class="profile-photo-info">

            <h5>პროფილის ფოტო</h5>

            <p>
                ატვირთეთ თქვენი პროფილის ფოტო.
                რეკომენდებულია კვადრატული სურათი.
            </p>

            <div class="d-flex flex-wrap gap-2">

                <button
                        type="button"
                        class="btn btn-upload-photo"
                        onclick="document.getElementById('profilePhotoInput').click()"
                >
                    <i class="bi bi-upload"></i>
                    ფოტოს არჩევა
                </button>

                <button
                        type="button"
                        id="removeSelectedPhoto"
                        class="btn btn-remove-photo"
                        style="display:none;"
                >
                    <i class="bi bi-x-circle"></i>
                    გაუქმება
                </button>

            </div>

            <small class="photo-help">
                JPG, PNG ან WEBP — მაქსიმუმ 5 MB
            </small>

        </div>

    </div>
<div class="card-title-area">

<div class="title-icon">

<i class="bi bi-person"></i>

</div>

<h4>

პერსონალური ინფორმაცია

</h4>

</div>


<form
action="{{ route('user.update.profile') }}"
method="POST"
enctype="multipart/form-data"
class="row g-4">

@csrf

    <input
            type="file"
            name="profile_photo"
            id="profilePhotoInput"
            accept="image/jpeg,image/png,image/webp"
            class="d-none"
    >

@if(currentUser()->hasRole('საბითუმო'))

<div class="col-md-6">

<label class="modern-label">

კომპანიის დასახელება <span>*</span>

</label>

<input
type="text"
name="company_name"
class="modern-input form-control"
value="{{ currentUser()->company_name }}"
required>

</div>


<div class="col-md-6">

<label class="modern-label">

საიდენტიფიკაციო კოდი <span>*</span>

</label>

<input
type="text"
name="identification_code"
class="modern-input form-control"
value="{{ currentUser()->identification_code }}"
required>

</div>

@endif



<div class="col-md-6">

<label class="modern-label">

სახელი <span>*</span>

</label>

<input
type="text"
name="name"
class="modern-input form-control"
required
value="{{ currentUser()->name }}">

@if(!preg_match('/[\x{10A0}-\x{10FF}]/u', currentUser()->name))

<small class="text-danger">

გთხოვთ მიუთითოთ სახელი ქართულად

</small>

@endif

</div>



<div class="col-md-6">

<label class="modern-label">

გვარი <span>*</span>

</label>

<input
type="text"
name="surname"
class="modern-input form-control"
required
value="{{ currentUser()->surname }}">

@if(!preg_match('/[\x{10A0}-\x{10FF}]/u', currentUser()->surname))

<small class="text-danger">

გთხოვთ მიუთითოთ გვარი ქართულად

</small>

@endif

</div>

{{-- EMAIL --}}

<div class="col-md-6">

    <label class="modern-label">

        ელ. ფოსტა <span>*</span>

    </label>

    <input
        type="email"
        class="modern-input form-control"
        value="{{ currentUser()->email }}"
        disabled>

</div>


{{-- MOBILE --}}

<div class="col-md-6">

    <label class="modern-label">

        მობილური <span>*</span>

    </label>

    <input
        type="text"
        name="tel"
        class="modern-input form-control"
        value="{{ currentUser()->tel }}"
        required>

</div>


{{-- BIRTHDATE --}}

<div class="col-md-6">

    <label class="modern-label">

        დაბადების თარიღი

    </label>

    <input
        type="date"
        name="birthdate"
        class="modern-input form-control"
        value="{{ currentUser()->birthdate }}">

</div>


{{-- GENDER --}}

<div class="col-md-6">

    <label class="modern-label">

        სქესი <span>*</span>

    </label>

    <select
        name="gender"
        class="modern-input form-select">

        <option value="1"
            @selected(currentUser()->gender==1)>
            კაცი
        </option>

        <option value="2"
            @selected(currentUser()->gender==2)>
            ქალი
        </option>

    </select>

</div>


{{-- PERSONAL NUMBER --}}

<div class="col-md-6">

    <label class="modern-label">

        პირადი ნომერი

    </label>

    <input
        type="text"
        name="personal_num"
        class="modern-input form-control"
        value="{{ currentUser()->personal_num }}">

</div>


{{-- CITY --}}

<div class="col-md-6">

    <label class="modern-label">

        ქალაქი

    </label>

    <select
        name="city_id"
        class="modern-input form-select">

        @foreach($cities as $city)

        <option
            value="{{ $city->id }}"
            @selected(currentUser()->city_id==$city->id)>

            {{ $city->city_ka }}

        </option>

        @endforeach

    </select>

</div>


{{-- ADDRESS --}}

<div class="col-md-6">

    <label class="modern-label">

        მისამართი

    </label>

    <input
        type="text"
        name="address"
        class="modern-input form-control"
        value="{{ currentUser()->address }}">

</div>


{{-- IBAN --}}

<div class="col-md-6">

    <label class="modern-label">

        საქართველოს ბანკის ანგარიშის ნომერი

    </label>

    <input
        type="text"
        name="iban_code"
        class="modern-input form-control"
        placeholder="GE00TB0000000000000000"
        value="{{ currentUser()->iban_code }}">

</div>


{{-- PASSWORD ONLY FIRST TIME --}}

@if(currentUser()->profile_finished==0)

<div class="col-12">

    <label class="modern-label">

        პაროლი <span>*</span>

    </label>

    <div class="position-relative">

        <input
            type="password"
            name="password"
            id="password"
            class="modern-input form-control pe-5"
            required>

        <button
            type="button"
            class="password-toggle"
            data-target="password">

            <i class="bi bi-eye"></i>

        </button>

    </div>

</div>

@endif


{{-- COMMENT --}}

<div class="col-12">

    <label class="modern-label">

        ჩემ შესახებ

    </label>

    <textarea style="    padding-top: 10px;
    height: 100px;"
        rows="5"
        class="modern-input form-control"
        name="about"
        placeholder="რამდენიმე სიტყვა თქვენს შესახებ...">{{ currentUser()->about ?? '' }}</textarea>

</div>


{{-- BUTTONS --}}

<div class="col-12 mt-2" style="margin-top: 50px!important;">

    <div class="d-flex flex-wrap gap-3">

        <button
            class=" btn btn-save"
            type="submit">

            <i class="bi bi-check-lg"></i>

            ცვლილებების შენახვა

        </button>

        <button
            type="reset"
            class="btn btn-cancel">

            გაუქმება

        </button>

    </div>

</div>

</form>

</div>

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

$('#iban_code').on("focusout", function(e, countryData) {
   let val = $(this).val();
   if(val != '' && !val.includes('BG')){
      Swal.fire('შეცდომა!','გთხოვთ მიუთითეთ საქართველოს ბანკის ანგარიშის ნომერი','warning');
      $(this).val('')
   }
});
</script>
<script>
JsBarcode("#profileBarcode",
"{{ strtoupper(substr(currentUser()->name,0,1)) }}{{ currentUser()->id }}{{ strtoupper(substr(currentUser()->surname,0,1)) }}",
{
    format:"CODE128",
    lineColor:"#44235f",
    background:"transparent",
    width:2,
    height:95,
    displayValue:true,
    font:"Inter",
    fontSize:18,
    margin:0
});
document.addEventListener('DOMContentLoaded', function () {

    const input = document.getElementById('profilePhotoInput');
    const preview = document.getElementById('profilePhotoPreview');
    const removeBtn = document.getElementById('removeSelectedPhoto');

    const originalPhoto = preview.src;

    input.addEventListener('change', function (event) {

        const file = event.target.files[0];

        if (!file) return;

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (!allowedTypes.includes(file.type)) {

            Swal.fire(
                'შეცდომა!',
                'დაშვებულია მხოლოდ JPG, PNG და WEBP ფორმატები.',
                'warning'
            );

            input.value = '';
            preview.src = originalPhoto;
            removeBtn.style.display = 'none';
            return;
        }

        if (file.size > 5 * 1024 * 1024) {

            Swal.fire(
                'შეცდომა!',
                'ფოტოს ზომა არ უნდა აღემატებოდეს 5 MB-ს.',
                'warning'
            );

            input.value = '';
            preview.src = originalPhoto;
            removeBtn.style.display = 'none';
            return;
        }

        const reader = new FileReader();

        reader.onload = function (e) {
            preview.src = e.target.result;
            removeBtn.style.display = 'inline-flex';
        };

        reader.readAsDataURL(file);

    });

    removeBtn.addEventListener('click', function () {

        input.value = '';
        preview.src = originalPhoto;
        removeBtn.style.display = 'none';

    });

    const form = input.closest('form');

    form?.addEventListener('reset', function () {
        setTimeout(function () {
            preview.src = originalPhoto;
            removeBtn.style.display = 'none';
        }, 0);
    });

});
</script>
@endpush