@extends('admin.layouts.app')
@push('css')
    <link href="{{ asset('admin/libs/datatables.net-bs4/css/dataTables.bootstrap4.min.css') }}" rel="stylesheet"
          type="text/css"/>
    <link href="{{ asset('admin/libs/datatables.net-buttons-bs4/css/buttons.bootstrap4.min.css') }}"
          rel="stylesheet" type="text/css"/>

    <!-- Responsive datatable examples -->
    <link href="{{ asset('admin/libs/datatables.net-responsive-bs4/css/responsive.bootstrap4.min.css') }}"
          rel="stylesheet" type="text/css"/>

    <link href="{{ asset('/admin/libs/select2/css/select2.min.css') }}" rel="stylesheet" type="text/css" />
@endpush
@section('content')

    <div class="page-content">
        <div class="container-fluid">

            <!-- start page title -->
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18">საკითხები</h4>


                    </div>
                </div>
            </div>
            <!-- end page title -->
            <div class="row">
                <div class="col-12">
                    <div class="card">
                        <div class="card-body">
                            @if ($message = Session::get('success'))
                                <div class="alert alert-success alert-dismissible fade show" role="alert">
                                    <strong>{{ $message }}</strong>
                                    <button type="button" class="btn-close" data-bs-dismiss="alert"
                                            aria-label="Close"></button>
                                </div>
                            @endif
                            {{--                            <h4 class="card-title">Default Datatable</h4>--}}
                            {{--                            <p class="card-title-desc">DataTables has most features enabled by--}}
                            {{--                                default, so all you need to do to use it with your own tables is to call--}}
                            {{--                                the construction function: <code>$().DataTable();</code>.--}}
                            {{--                            </p>--}}
                            

                                <form method="POST" action="{{ route('admin.tickets.store') }}" enctype="multipart/form-data">
                                    @csrf
                                    
                                    {{--- 
                                    <div class="mb-3">
                                        <label class="form-label">თანამშრომელი</label>
                                        <select class="form-control" id="user_id" name="user_id">
                                            <option value="">აირჩიეთ</option>
                                            @foreach($users as $user)
                                            <option value="{{ $user->id }}">{{ $user->full_name }}</option>
                                            @endforeach
                                        </select>
                                    </div>
                                    
                                  
                                    <div class="mb-3">
                                        <label class="form-label">თანამშრომლები</label>
                                        <select name="user_ids[]" class="form-select js-example-basic-multiple" multiple required>
                                            <option value="all">ყველა</option>
                                            @foreach($users as $user)
                                                <option value="{{ $user->id }}">{{ $user->full_name }}</option>
                                            @endforeach
                                        </select>
                                    </div>
                                    ---}}
                                  <div class="mb-3">
                                        <label class="form-label">სათაური</label>
                                        <select class="form-control" id="subject_id" name="subject_id" required>
                                            <option value="">აირჩიეთ</option>
                                            @foreach($ticketSubjects as $subject)
                                            <option value="{{ $subject->id }}">{{ $subject->title }}</option>
                                            @endforeach
                                        </select>
                                    </div>
                                  {{---- 
                                    <div class="mb-3">
                                        <label class="form-label">სათაური</label>
                                        <input name="title" class="form-control" required value="{{ old('title') }}">
                                    </div>
----}}
                                    <div class="mb-3">
                                        <label class="form-label">შეტყობინება</label>
                                        <textarea name="message" rows="6" class="form-control" required>{{ old('message') }}</textarea>
                                    </div>

                                    <div class=" mb-3">
                                        <label class="form-label">სურათი</label>
                                        <input type="file" name="image" class="form-control" accept="image/*">
                                    </div>

                                    <button class="btn btn-primary">გაგზავნა</button>
                                </form>
                            

                        </div>
                    </div>
                </div> <!-- end col -->
            </div> <!-- end row -->
        </div> <!-- container-fluid -->
    </div>

@endsection

@push('js')

<script src="{{ asset('admin/libs/select2/js/select2.min.js') }}"></script>
    <script>
        $(document).ready(function () {
            $('.js-example-basic-multiple').select2({
                placeholder: "აირჩიეთ თანამშრომლები"
            });

            $('.js-example-basic-multiple').on('select2:select', function(e) {
                var selectedValue = e.params.data.id;

                if(selectedValue === 'all') {
                    // Select all options except "all"
                    $(this).val($(this).find('option:not([value="all"])').map(function() {
                        return $(this).val();
                    }).get()).trigger('change');
                }
            });

            // Optional: Deselect "all" if any other option is deselected
            $('.js-example-basic-multiple').on('select2:unselect', function(e) {
                if(e.params.data.id === 'all') return; // ignore if "all" itself is deselected
                $(this).find('option[value="all"]').prop('selected', false);
            });
        });
    </script>

    @endpush