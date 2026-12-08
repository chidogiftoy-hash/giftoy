@extends('admin.layouts.app')


@section('content')

    <div class="page-content">
        <div class="container-fluid">

            <!-- start page title -->
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18">მომხმარებლის რედაქტირება</h4>


                    </div>
                </div>
            </div>
            <!-- end page title -->
            <div class="row">
                <div class="col-12">
                    <div class="card">
                        <div class="card-body">

                            {{--                            <h4 class="card-title">Default Datatable</h4>--}}
                            {{--                            <p class="card-title-desc">DataTables has most features enabled by--}}
                            {{--                                default, so all you need to do to use it with your own tables is to call--}}
                            {{--                                the construction function: <code>$().DataTable();</code>.--}}
                            {{--                            </p>--}}
                            @if (count($errors) > 0)
                                <div class="alert alert-danger">
                                    <strong>Whoops!</strong> There were some problems with your input.<br><br>
                                    <ul>
                                        @foreach ($errors->all() as $error)
                                            <li>{{ $error }}</li>
                                        @endforeach
                                    </ul>
                                </div>
                            @endif
                            {!! Form::model($user, ['method' => 'PATCH','route' => ['admin.users.update',$user->id]]) !!}
                            <div class="row">

                                @if($user->hasRole('საბითუმო'))
                                <div class="form-group col-md-6">
                                    <strong>კომპანიის დასახელება:</strong>
                                    {!! Form::text('company_name', null, array('placeholder' => 'კომპანიის დასახელება','class' => 'form-control')) !!}
                                </div>
                                <div class="form-group col-md-6">
                                    <strong>საიდენტიფიკაციო კოდი:</strong>
                                    {!! Form::text('identification_code', null, array('placeholder' => 'საიდენტიფიკაციო კოდი','class' => 'form-control')) !!}
                                </div>
                                @endif

                                <div class="form-group col-md-6">
                                    <strong>სახელი:</strong>
                                    {!! Form::text('name', null, array('placeholder' => 'სახელი','class' => 'form-control')) !!}
                                </div>
                                <div class="form-group col-md-6">
                                    <strong>გვარი:</strong>
                                    {!! Form::text('surname', null, array('placeholder' => 'გვარი','class' => 'form-control')) !!}
                                </div>
                                <div class="form-group col-md-6">
                                    <strong>მობილური:</strong>
                                    {!! Form::text('tel', null, array('placeholder' => 'მობილური','class' => 'form-control')) !!}
                                </div>
                                <div class="form-group col-md-6">
                                    <strong>ელ. ფოსტა:</strong>
                                    {!! Form::text('email', null, array('placeholder' => 'ელ. ფოსტა','class' => 'form-control')) !!}
                                </div>
                                <div class="form-group col-md-6">
                                    <strong>პირადი ნომერი:</strong>
                                    {!! Form::text('personal_num', null, array('placeholder' => 'პირადი ნომერი','class' => 'form-control')) !!}
                                </div>


                                <div class="form-group col-md-6">
                                    <strong>დაბადების თარიღი:</strong>
                                    <input placeholder="პირადი ნომერი" class="form-control" type="date" name="birthdate" value="{{ $user->birthdate }}">
                                </div>

                                <div class="form-group col-md-6">
                                    <strong>სქესი:</strong>
                                    <select class="form-control" name="gender">
                                        <option selected disabled>აირჩიეთ</option>
                                        <option value="1" @selected($user->gender == 1)>მამრობითი</option>
                                        <option value="2" @selected($user->gender == 2)>მდედრობითი</option>
                                    </select>
                                </div>

                                <div class="form-group col-md-6">
                                    <strong>ქალაქი:</strong>
                                    <select class="form-control" name="city_id">
                                          <option selected disabled>აირჩიეთ</option>
                                          @foreach($cities as $city)
                                          <option value="{{ $city->id }}" @selected($user->city_id == $city->id)>{{ $city->city_ka }}</option>
                                          @endforeach
                                       </select>
                                </div>

                                <div class="form-group col-md-6">
                                    <strong>მისამართი:</strong>
                                    {!! Form::text('address', null, array('placeholder' => 'მისამართი','class' => 'form-control')) !!}
                                </div>

                                <div class="form-group col-md-6">
                                    <strong>პაროლი:</strong>
                                    {!! Form::password('password', array('placeholder' => 'პაროლი','class' => 'form-control')) !!}
                                </div>

                                <div class="form-group col-md-6">
                                    <strong>პაროლის დადასტურება:</strong>
                                    {!! Form::password('confirm-password', array('placeholder' => 'პაროლის დადასტურება','class' => 'form-control')) !!}
                                </div>

                                <div class="col-xs-12 col-sm-12 col-md-6">
                                    <div class="form-group">
                                        <strong>როლი:</strong>
                                        {!! Form::select('roles', $roles,$userRole, array('class' => 'form-control','id' => 'role_id')) !!}
                                        {{--                                        <select name="roles" id="role_id" class="form-control">--}}
                                        {{--                                            @foreach ($roles as $role)--}}
                                        {{--                                                <option value="{{$role->name}}">{{$role->name}}</option>--}}
                                        {{--                                            @endforeach--}}
                                        {{--                                        </select>--}}
                                    </div>
                                </div>

                                {{-- დამატებითი როლები: ანგარიშს შეიძლება ერთზე მეტი როლი ჰქონდეს (მაგ. თანამშრომელი + დირექტორი).
                                     ზედა ველი მთავარ როლს აჩვენებს; აქ მონიშნული როლები მასთან ერთად ინახება. --}}
                                @php
                                    $gmOwn = array_values(array_intersect(array_keys($roles), array_keys($userRole)));
                                    $gmPrimary = $gmOwn ? end($gmOwn) : null;
                                @endphp
                                <div class="col-xs-12 col-sm-12 col-md-12">
                                    <div class="form-group">
                                        <strong>დამატებითი როლები:</strong>
                                        <div style="display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:6px">
                                            @foreach ($roles as $gmRole)
                                                <label style="display:inline-flex;align-items:center;gap:6px;margin:0;font-weight:500;min-height:32px">
                                                    <input type="checkbox" name="extra_roles[]" value="{{ $gmRole }}" @checked(in_array($gmRole, $gmOwn, true) && $gmRole !== $gmPrimary)>
                                                    {{ $gmRole }}
                                                </label>
                                            @endforeach
                                        </div>
                                        <small class="text-muted">მონიშნე მხოლოდ მაშინ, თუ ანგარიშს მთავარ როლთან ერთად სხვა როლიც უნდა ჰქონდეს.</small>
                                    </div>
                                </div>

                                <div class="col-xs-12 col-sm-12 col-md-6">
                                    <div class="form-group">
                                        <strong>საწყობი:</strong>
                                        <select name="stock_id" id="stock_id" class="form-control">
                                            <option value="">აირჩიეთ</option>
                                            @foreach ($stocks as $stock)
                                                <option value="{{$stock->id}}" @selected($stock->id == $user->stock_id)>{{$stock->address}}</option>
                                            @endforeach
                                        </select>
                                    </div>
                                </div>

                                <div class="col-xs-12 col-sm-12 col-md-6 hide-district" style="margin-bottom:15px; @if(!$user->hasRole('ინფლუენსერი')) display:none @endif">
                                    <div class="form-group">
                                        <strong>პრომო კოდი:</strong>
                                        {!! Form::text('promo_code', null, array('placeholder' => 'პრომო კოდი','class' => 'form-control')) !!}
                                    </div>
                                </div>
                                <div class="col-xs-12 col-sm-12 col-md-6 hide-district" style="margin-bottom:15px; @if(!$user->hasRole('ინფლუენსერი')) display:none @endif">
                                    <div class="form-group">
                                        <strong>ინფლუენსერის ფასდაკლება:</strong>
                                        {!! Form::text('incfluencer_discount', null, array('placeholder' => 'ინფლუენსერის ფასდაკლება ','class' => 'form-control')) !!}
                                    </div>
                                </div>
                                <div class="col-xs-12 col-sm-12 col-md-6 hide-district" style="margin-bottom:15px; @if(!$user->hasRole('ინფლუენსერი')) display:none @endif">
                                    <div class="form-group">
                                        <strong>მომხმარებლის ფასდაკლება:</strong>
                                        {!! Form::text('user_discount', null, array('placeholder' => 'მომხმარებლის ფასდაკლება','class' => 'form-control')) !!}
                                    </div>
                                </div>

                                <div class="col-xs-12 col-sm-12 col-md-6 hide-discount" style="margin-bottom:15px; @if(!$user->hasRole('საბითუმო')) display:none @endif">
                                    <div class="form-group">
                                        <strong>საბითუმო ფასდაკლება:</strong>
                                        {!! Form::text('wholesale_discount', null, array('placeholder' => 'საბითუმო ფასდაკლება','class' => 'form-control')) !!}
                                    </div>
                                </div>

                                <div class="col-xs-12 col-sm-12 col-md-12 mt-3">
                                    <button type="submit" class="btn btn-primary mb-2">განახლება</button>
                                </div>

                                {!! Form::close() !!}

                            </div>

                        </div>
                    </div>
                </div> <!-- end col -->
            </div> <!-- end row -->
        </div> <!-- container-fluid -->
    </div>

@endsection
@push('js')
    <script>
        $(document).ready(function(){
            $('#role_id').on('change', function() {
                if ( this.value == 'ინფლუენსერი')
                {
                    $(".hide-discount").hide();
                    $(".hide-district").show();
                }else if(this.value == 'საბითუმო'){
                    $(".hide-discount").show();
                    $(".hide-district").hide();
                }else
                {
                    $(".hide-discount").hide();
                    $(".hide-district").hide();
                }
            });
        });
    </script>
@endpush
