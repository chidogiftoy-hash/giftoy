@extends('website.layouts.app')

@section('content')

<section class="aq-category-hero">

<div class="container">

    <nav class="aq-breadcrumb">

        <a href="/">მთავარი</a>

        <span>/</span>

        <a href="#">ჩემი ანგარიში</a>

        <span>/</span>

        <strong>მოიწვიე მეგობარი</strong>

     

    </nav>


    <h1 class="aq-category-title">

    მოიწვიე მეგობარი

</h1>

   

</div>

</section>


        <section>
            <div class="container">

                <div class="row">

                    <div class="col-12">
                        <div class="d-flex justify-content-between align-items-center d-md-none py-4">

                            <h3 class="fs-5 mb-0">ჩემი შეკვეთები</h3>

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
                    <div class="referral-hero">

<div class="hero-icon">

    <i class="bi bi-people"></i>

</div>

<h2>

    მოიწვიე მეგობარი

</h2>

<p>

    გაუზიარე კოდი მეგობარს
    {{--  და ორივე მიიღეთ
    <strong>10 ₾</strong>
    ფასდაკლება პირველ შეკვეთაზე.
    --}}
</p>


<div class="promo-box">

    <div class="promo-left">

        <span>

            შენი რეფერალური კოდი

        </span>

        <h3 id="promoCode">

            {{ strtoupper(currentUser()->promo_code) }}

        </h3>

    </div>

    <div class="promo-buttons">

        <button
            class="btn btn-copy-code"
            id="btn_reff_url"
            onclick="copy('reff_url')">

            <i class="bi bi-copy"></i>

            კოპირება

        </button>

        <button
            class="btn btn-share-code"
            id="sharePromo">

            <i class="bi bi-share"></i>

            გაზიარება

        </button>

    </div>

</div>

<p
    id="reff_url"
    style="display:none;">

    {{ route('register',['reff_id'=>currentUser()->promo_code]) }}

</p>

</div>



{{-- 
<div class="reward-card">

<div class="reward-icon">

    🎉

</div>

<h4>

    10 ₾ ბონუსი თითოეულ მეგობარზე

</h4>

<p>

    ყოველი წარმატებული რეგისტრაციისა და პირველი შეკვეთის შემდეგ.

</p>

</div>
--}}

<div class="referral-users-card mt-5">

    <div class="card-header-modern">

        <div>

            <h4>

                მოწვეული მომხმარებლები

            </h4>

            <span>

                სულ {{ $users->count() }} მომხმარებელი

            </span>

        </div>

    </div>

    @if($users->count())

    <div class="table-responsive">

        <table class="table referral-table align-middle mb-0">

            <thead>

            <tr>

                <th width="80">

                    #

                </th>

                <th>

                    მომხმარებელი

                </th>

                <th class="text-center">

                    შეკვეთები

                </th>

                <th class="text-end">

                    რეგისტრაცია

                </th>

            </tr>

            </thead>

            <tbody>

            @foreach($users as $key=>$user)

            <tr>

                <td>

                    <div class="user-avatar">

                        {{ mb_substr($user->name,0,1) }}

                    </div>

                </td>

                <td>

                    <div class="user-info">

                        <h6>

                            {{ $user->name }}

                            {{ $user->surname }}

                        </h6>

                        <span>

                            ID #{{ $user->id }}

                        </span>

                    </div>

                </td>

                <td class="text-center">

                    @php

                    $orders=$user->orders()->where('payment_status',2)->count();

                    @endphp

                    <span class="orders-badge">

                        {{ $orders }}

                    </span>

                </td>

                <td class="text-end">

                    <div class="register-date">

                        {{ Carbon\Carbon::parse($user->created_at)->format('d.m.Y') }}

                        <small>

                            {{ Carbon\Carbon::parse($user->created_at)->format('H:i') }}

                        </small>

                    </div>

                </td>

            </tr>

            @endforeach

            </tbody>

        </table>

    </div>

    @else

    <div class="empty-referrals">

        <div class="empty-icon">

            <i class="bi bi-people"></i>

        </div>

        <h4>

            ჯერ არავინ მოგიწვევიათ

        </h4>

        <p>

            გაუზიარეთ მეგობრებს თქვენი რეფერალური კოდი და მიიღეთ ბონუსები.

        </p>

    </div>

    @endif

</div>
                    </div>
                </div>
            </div>
        </section>
  
@endsection
@push('js')
<script>
function copy(id) {
    var copyText = document.getElementById(id);
    var inp = document.createElement('input');
    document.body.appendChild(inp)
    inp.value = copyText.textContent
    inp.select();
    document.execCommand('copy', false);
    inp.remove();
    $(`#btn_${id}`).html('დაკოპირებულია');
    setTimeout(function () {
        $(`#btn_${id}`).html('დააკოპირე');
    }, 500)
    console.log(inp.value)
}
</script>
<script>

    // ===========================================
// COPY REFERRAL LINK
// ===========================================

const copyButton = document.getElementById("btn_reff_url");

if (copyButton) {

    copyButton.addEventListener("click", function () {

        const text = document.getElementById("reff_url").textContent.trim();

        navigator.clipboard.writeText(text).then(() => {

            const original = this.innerHTML;

            this.innerHTML = '<i class="bi bi-check-lg"></i> დაკოპირდა';

            this.classList.add("copied");

            setTimeout(() => {

                this.innerHTML = original;

                this.classList.remove("copied");

            }, 2000);

        });

    });

}


// ===========================================
// SHARE BUTTON
// ===========================================

const shareButton = document.getElementById("sharePromo");

if (shareButton) {

    shareButton.addEventListener("click", async function () {

        const url = document.getElementById("reff_url").textContent.trim();

        const title = "Giftoy";

        const text = "დარეგისტრირდი ჩემი რეფერალური ბმულით და მიიღე ფასდაკლება 🎁";

        if (navigator.share) {

            try {

                await navigator.share({

                    title: title,

                    text: text,

                    url: url

                });

            } catch (e) {

                console.log(e);

            }

        } else {

            navigator.clipboard.writeText(url);

            const original = this.innerHTML;

            this.innerHTML = '<i class="bi bi-check-lg"></i> ბმული დაკოპირდა';

            this.classList.add("shared");

            setTimeout(() => {

                this.innerHTML = original;

                this.classList.remove("shared");

            }, 2000);

        }

    });

}


// ===========================================
// BUTTON ANIMATION
// ===========================================

document.querySelectorAll(".btn-copy-code,.btn-share-code").forEach(btn=>{

    btn.addEventListener("mouseenter",()=>{

        btn.style.transform="translateY(-3px)";

    });

    btn.addEventListener("mouseleave",()=>{

        btn.style.transform="translateY(0px)";

    });

});


// ===========================================
// COPY PROMO CODE
// ===========================================

const promo = document.getElementById("promoCode");

if (promo) {

    promo.style.cursor = "pointer";

    promo.title = "დააკოპირე კოდი";

    promo.addEventListener("click", function () {

        navigator.clipboard.writeText(this.innerText);

        this.classList.add("copied-text");

        const old = this.innerText;

        this.innerText = "✓ დაკოპირდა";

        setTimeout(() => {

            this.innerText = old;

            this.classList.remove("copied-text");

        }, 1500);

    });

}

</script>

@endpush