@extends('admin.layouts.app')
@push('css')

    <link href="{{ asset('/admin/libs/select2/css/select2.min.css') }}" rel="stylesheet" type="text/css" />
@endpush
@section('content')

    <div class="page-content">
        <div class="container-fluid">

            <!-- start page title -->
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18">ფილიალის რედაქტირება</h4>

                    </div>
                </div>
            </div>
            <!-- end page title -->
            <div class="row">
                <div class="col-12">
                    <div class="card">
                        <div class="card-body">

                            <div class="card-body">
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
                                <form action="{{ route('admin.settings.ticket_subjects.update',$ticketSubject->id) }}" method="POST" enctype="multipart/form-data">
                                    @csrf
                                    <div class="mb-3 row">
                                        <label for="example-text-input"
                                               class="col-md-2 col-form-label">დასახელება</label>
                                        <div class="col-md-10">
                                            <input class="form-control" type="text" value="{{ $ticketSubject->title }}"
                                                   required
                                                   name="title" id="example-text-input">
                                        </div>
                                    </div>
<label>თანამშრომლები</label>

<select name="user_ids[]" multiple class="form-control js-example-basic-multiple">
    @foreach($users as $user)
        <option value="{{ $user->id }}"
            {{ $ticketSubject->users->contains($user->id) ? 'selected' : '' }}>
            {{ $user->full_name }}
        </option>
    @endforeach
</select>
                                    

                                    <button type="submit" class="btn btn-outline-primary waves-effect waves-light mt-3">
                                        განახლება
                                    </button>
                                </form>
                            </div>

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