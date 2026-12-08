@extends('admin.layouts.app')

@section('content')
    <div class="page-content">
        <div class="container-fluid">

            <div class="row justify-content-center">
                <div class="col-md-5">

                    <div class="card">
                        <div class="card-body">

                            <h4 class="mb-3">
                                ვერიფიკაცია
                            </h4>

                            <p class="text-muted">
                                შეიყვანეთ SMS-ით გამოგზავნილი 3-ნიშნა კოდი. კოდი 5 წუთს მოქმედებს.
                            </p>

                            <form method="POST"
                                  action="{{ route('admin.users.verify.code') }}">

                                @csrf

                                <div class="mb-3">
                                    <label class="form-label">
                                        ვერიფიკაციის კოდი
                                    </label>

                                    <input
                                            type="text"
                                            name="code"
                                            maxlength="3"
                                            inputmode="numeric"
                                            autocomplete="one-time-code"
                                            class="form-control form-control-lg text-center
                                        @error('code') is-invalid @enderror"
                                            autofocus
                                    >

                                    @error('code')
                                    <div class="invalid-feedback">
                                        {{ $message }}
                                    </div>
                                    @enderror
                                </div>

                                <button
                                        type="submit"
                                        class="btn btn-primary w-100"
                                >
                                    დადასტურება
                                </button>

                            </form>

                        </div>
                    </div>

                </div>
            </div>

        </div>
    </div>
@endsection