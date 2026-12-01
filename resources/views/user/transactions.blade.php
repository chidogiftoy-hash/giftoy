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

        <section style="padding-bottom:50px;">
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
                        <div class="pe-lg-10">

                            @include('user.general.sidebar')
                        </div>
                    </div>
                    <div class="col-lg-9 col-md-8 col-12">
                        <div class="py-6 p-md-6 ">

                            <h2 class="mb-6">გადახდები</h2>

                            <div class="table-responsive-xxl border-0">

                                <table class="table mb-0 text-nowrap table-centered">

                                    <thead class="bg-light">
                                    <tr>

                                        {{-- <th>პროდუქტი</th> --}}
                                        <th>შეკვეთის ნომერი</th>
                                        <th>თარიღი</th>

                                        <th>სტატუსი</th>
                                        <th>ტრანსპორტირება</th>
                                        <th>თანხა</th>
                                        <th>გადახდა</th>
                                        <th>ნახვა</th>
                                    </tr>
                                    </thead>
                                    <tbody>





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
