@extends('website.layouts.app')

@section('content')

    <style>

        td {
            padding: 10px 10px 10px 0px !important;
        }

        div.zoom img {
            height: 220px;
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

                                <li class="breadcrumb-item active" aria-current="page">პირადი ინფორმაცია</li>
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

                    <div class="col-lg-3 col-md-4 col-12 border-end d-none d-md-block">
                        <div class=" pe-lg-10">

                            @include('user.general.sidebar')
                        </div>
                    </div>
                    <div class="col-lg-9 col-md-8 col-12">
                        <div class="py-6 p-md-6 ">

                            <h2 class="mb-6">მოწვეული მომხმარებლები</h2>
                            
                            <div class="row">
                                <div class="col-md-10">
                                    <div class="mb-3">
                                        <label class="form-label">მოწვევის ბმული</label>
                                        <p style="display:none" id="reff_url">{{ route('register',['reff_id' => currentUser()->promo_code]) }}</p>
                                        <input type="text" class="form-control" disabled placeholder="მოწვევის ბმული" value="{{ route('register',['reff_id' => currentUser()->promo_code]) }}">
                                    </div>
                                </div>
                                <div class="col-md-2">
                                    <div class="mb-3 mt-7">
                                        <button class="btn btn-primary" id="btn_reff_url" onclick="copy('reff_url')">დააკოპირე</button>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="table-responsive-xxl border-0">

                                <table class="table mb-0 text-nowrap table-centered">

                                    <thead class="bg-light">
                                    <tr>
                                        <th>მომხმარებელი</th>
                                        <th>შეკვეთების რაოდენობა</th>
                                        <th>რეგისტრაციის თარიღი</th>
                                    </tr>
                                    </thead>
                                    <tbody>


                                    @foreach($users as $user)

                                        <tr>

                                            <td class="align-middle border-top-0">
                                                {{ mb_substr($user->name,0,1) }}. {{ mb_substr($user->surname,0,1) }}.
                                            </td>
                                            <td class="align-middle border-top-0">
                                                {{ $user->orders()->where('payment_status',2)->count() }}
                                            </td>
                                            <td class="align-middle border-top-0">
                                                {{ Carbon\Carbon::parse($user->created_at)->format('d.m.Y H:i') }}
                                            </td>
                                        </tr>

                                    @endforeach


                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </main>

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
@endpush