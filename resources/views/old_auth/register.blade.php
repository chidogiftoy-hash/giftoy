@extends('website.layouts.app')

@section('content')

    <div class="mt-4">
        <div class="container">

            <div class="row mrg-btn">

                <div class="col-12">

                    <nav aria-label="breadcrumb">
                        <ol class="breadcrumb mb-0">
                            <li class="breadcrumb-item"><a href="#!">მთავარი</a></li>

                            <li class="breadcrumb-item active" aria-current="page">რეგისტრაცია</li>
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
    padding-bottom: 10px;">რეგისტრაცია</h1>
                        <p style="margin-top:20px;    margin-bottom: -20px;">შეიყვანეთ თქვენი პროფილის მონაცემები</p>
                    </div>
                    @if (count($errors) > 0)
                        <div class="alert alert-danger">
                            <strong>ყურადღება!</strong> გთხოვთ შეავსოთ ყველა ველი.<br><br>
                            <ul>
                                @foreach ($errors->all() as $error)
                                    <li>{{ $error }}</li>
                                @endforeach
                            </ul>
                        </div>
                    @endif
                    <form method="POST" class="needs-validation" action="{{ route('register') }}">
                        @csrf


                    


                        {{--
                        <div class="row g-3">

                            <div class="col-md-8">

                                <label for="promo_code" class="form-label visually-hidden">ტელეფონის ნომერი</label>


                                <input style="border: 1px solid #FF6D23;" id="promo_code" type="text"
                                       class="form-control @error('promo_code') is-invalid @enderror inp-buttons"
                                       name="promo_code" value="{{ old('promo_code') }}"
                                       placeholder="პრომო კოდი" autocomplete="name" autofocus>


                            </div>
                            <div class="col-md-8">

                                <label for="tel" class="form-label visually-hidden">ტელეფონის ნომერი</label>


                                <input style="border: 1px solid #FF6D23;" id="tel" type="number"
                                       class="form-control @error('tel') is-invalid @enderror inp-buttons"
                                       name="tel" value="{{ old('tel') }}"
                                       placeholder="ტელეფონის ნომერი" autocomplete="name" autofocus>


                            </div>


                            <div class="col-md-4">

                                <label for="promo_code" class="form-label visually-hidden"></label>


                                <a href="javascript:void(0)" style="width:100%;" type="submit"
                                   class="btn bg-google mb-2 mb-xxl-0 btn btn-primary main-buttom"
                                   onclick="checkPromoCode()">შემოწმება</a>


                            </div>


                        </div>
                        --}}

                        <hr/>


                        <div class="row g-3">

                            


                           <div class="col-6">

                               <label for="name" class="form-label visually-hidden">სახელი</label>


                             <input id="name" type="text"
                                     class="form-control @error('name') is-invalid @enderror inp-buttons" name="name"
                                     value="{{ old('name') }}" placeholder="სახელი" required autocomplete="name"
                                     autofocus>


                             @error('name')
                               <span class="invalid-feedback" role="alert">
                                       <strong>{{ $message }}</strong>
                                  </span>
                              @enderror
                          </div>


                          <div class="col-6">

                              <label for="surname" class="form-label visually-hidden">გვარი</label>


                               <input id="surname" type="text"
                                       class="form-control @error('name') is-invalid @enderror inp-buttons"
                                      name="surname" value="{{ old('surname') }}" placeholder="გვარი" required
                                      autocomplete="surname" autofocus>


                              @error('surname')
                                <span class="invalid-feedback" role="alert">
                                   <strong>{{ $message }}</strong>
                             </span>
                             @enderror
                           </div>


                            <div class="col-12">

                               <label for="personal_num" class="form-label visually-hidden">პირადი ნომერი</label>


                               <input id="personal_num" type="number"
                                     class="form-control @error('name') is-invalid @enderror inp-buttons"
                                      name="personal_num" value="{{ old('personal_num') }}" minlength="11" maxlength="11" placeholder="პირადი ნომერი"
                                      required autocomplete="personal_num" autofocus>


                               @error('personal_num')
                                <span class="invalid-feedback" role="alert">
                                    <strong>{{ $message }}</strong>
                              </span>
                              @enderror
                            </div>

                            

                            <div class="col-md-12">

                                <label for="tel" class="form-label visually-hidden">ტელეფონის ნომერი</label>


                                <input id="tel" type="number"
                                    class="form-control @error('tel') is-invalid @enderror inp-buttons"
                                    name="tel" value="{{ old('tel') }}" required
                                    placeholder="ტელეფონის ნომერი" autocomplete="name" autofocus>


                            </div>

                            <div class="col-12">

                               <label for="email" class="form-label visually-hidden">Email - მისამართი</label>


                               <input id="email" type="email"
                                     class="form-control @error('name') is-invalid @enderror inp-buttons" required name="email"
                                     value="{{ old('email') }}" placeholder="Email - მისამართი" 
                                     autocomplete="email" autofocus>


                               @error('email')
                               <span class="invalid-feedback" role="alert">
                                   <strong>{{ $message }}</strong>
                               </span>
                             @enderror
                          </div>

                            {{--- 
                            <div class="col-md-4">

                                <label for="promo_code" class="form-label visually-hidden"></label>


                                <a href="javascript:void(0)" style="width:100%;" type="submit"
                                class="btn bg-google mb-2 mb-xxl-0 btn btn-primary main-buttom"
                                onclick="checkPromoCode()">შემოწმება</a>


                            </div>-


                            <div class="col-md-12">

                                <label for="tel" class="form-label visually-hidden">ვერიფიკაციის კოდი</label>


                                <input id="tel" type="number"
                                       class="form-control @error('verification_code') is-invalid @enderror inp-buttons" name="verification_code"
                                       value="" placeholder="ვერიფიკაციის კოდი" required autocomplete="tel"
                                       autofocus>


                                @error('tel')
                                <span class="invalid-feedback" role="alert">
                                    <strong>{{ $message }}</strong>
                                </span>
                                @enderror
                            </div>--}}


                          


                        </div>

                        <div class="row g-3">


                           <div class="col-12">

                               <div class="password-field position-relative">
                                 <label for="password" class="form-label visually-hidden">პაროლი</label>
                                   <div class="password-field position-relative">

                                      <input id="password" type="password"
                                            class="form-control fakePassword @error('password') is-invalid @enderror inp-buttons"
                                             name="password" placeholder="პაროლი" required
                                              autocomplete="new-password">


                                      @error('password')
                                     <span class="invalid-feedback" role="alert">
                                      <strong>{{ $message }}</strong>
                                 </span>
                                   @enderror
                                 </div>
                             </div>
                          </div>

{{--- 
                           <div class="col-6">

                              <div class="password-field position-relative">
                                   <label for="password-confirm" class="form-label visually-hidden">გაიმეორეთ
                                      პაროლი</label>
                                   <div class="password-field position-relative">

                                     <input id="password-confirm" type="password"
                                             class="form-control fakePassword @error('password') is-invalid @enderror inp-buttons"
                                             name="password_confirmation" placeholder="გაიმეორეთ პაროლი" required
                                             autocomplete="new-password">


                                       
                                       @error('password-confirm')
                                      <span class="invalid-feedback" role="alert">
                                    <strong>{{ $message }}</strong>
                              </span>
                                      @enderror
                                  </div>
                             </div>
                            </div>
---}}
                            

                            

                            
{{-- 

                            <div class="col-12">

                               <label for="address" class="form-label visually-hidden">ქალაქი (არა სავალდებულო)</label>

                               <select class="form-control" name="city_id">
                               <option value="">აირჩიეთ ქალაქი (არა სავალდებულო)</option>
                               @foreach($cities as $city)
                               <option value="{{ $city->id }}">{{ $city->city_ka }}</option>
                               @endforeach
                               </select>
                            

                               @error('personal_num')
                                <span class="invalid-feedback" role="alert">
                                    <strong>{{ $message }}</strong>
                              </span>
                              @enderror
                            </div>


                            --}}
                            {{-- 
                            <div class="col-12">

                               <label for="address" class="form-label visually-hidden">მისამართი (არა სავალდებულო)</label>


                               <input id="address" type="text"
                                     class="form-control @error('address') is-invalid @enderror inp-buttons"
                                      name="address" value="{{ old('address') }}" placeholder="მისამართი (არა სავალდებულო)"
                                       autocomplete="address" autofocus>


                               @error('address')
                                <span class="invalid-feedback" role="alert">
                                    <strong>{{ $message }}</strong>
                              </span>
                              @enderror
                            </div>

                            --}}

                            {{--

                            <div class="col-md-12">

                                <label for="promo_code" class="form-label visually-hidden">პრომო კოდი (არა სავალდებულო)</label>


                                <input id="promo_code" type="text"
                                       class="form-control @error('promo_code') is-invalid @enderror inp-buttons"
                                       name="promo_code" value="@if(\request()->reff_id){{ \request()->reff_id }}@else{{ old('promo_code') }}@endif"
                                       @if(\request()->reff_id) readonly @endif
                                       placeholder="პრომო კოდი (არა სავალდებულო)" autocomplete="name">


                            </div>

                            --}}

                            <div class="d-flex justify-content-between">

                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" id="remember"/>

                                    <label class="form-check-label" for="remember">წავიკითხე და ვეთანხმები <a href="/page/2" target="_blank"
                                                                                                              style="color:#FF7300;">წესებს
                                            და პირობებს</a></label>
                                </div>

                            </div>

                            {{-- 

                            <div class="d-flex justify-content-between">

                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" id="allows"/>

                                    <label class="form-check-label" for="allows">თანხმობა  <a href=""
                                                                                                              style="color:#FF7300;">პერსონალური მონაცემების პირდაპირი მარკეტინგული მიზნებით დამუშავებაზე</a></label>
                                </div>

                            </div>

                            <div class="d-flex justify-content-between">

<div class="form-check">
    <input class="form-check-input" type="checkbox" id="politics"/>

    <label class="form-check-label" for="politics">ვეთანხმები   <a href=""
                                                                              style="color:#FF7300;">პერსონალურ მონაცემთა დაცვის პოლიტიკას</a></label>
</div>

</div>

--}}

                            <div class="col-12 d-grid">
                                <button type="submit" class="btn btn-primary main-buttom" disasbled>რეგისტრაცია</button>
                            </div>

                         
                            {{-- 
                            <div>
                            გაქვთ პროფილი?
                              <a class="btn btn-primary main-buttom" href="{{ route('login') }}" style="display: block;   margin-top: 10px;
  ">გაიარეთ ავტორიზაცია</a>
                           </div>
                           --}}

                        </div>
                    </form>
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
