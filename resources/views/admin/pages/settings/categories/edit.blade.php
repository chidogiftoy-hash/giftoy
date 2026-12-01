@extends('admin.layouts.app')

@section('content')

    <div class="page-content">
        <div class="container-fluid">

            <!-- start page title -->
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18">კატეგორიის რედაქტირება</h4>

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

                                <form action="{{ route('admin.settings.categories.update',$category->id) }}" method="POST" enctype="multipart/form-data">
                                    @csrf

                                    <div class="mb-3 row">
                                        <label for="example-email-input" class="col-md-2 col-form-label">სურათი</label>
                                        <div class="col-md-10">
                                            <input class="form-control" type="file" name="image" value="bootstrap@example.com"
                                                   id="example-email-input">
                                        </div>

                                        @isset($category->img)
                                            <img src="{{ asset('/category_images/'.$category->img) }}" style="width:400px">
                                        @endisset
                                    </div>

                                    <div class="mb-3">
                                        <label for="color" class="form-label">ფერი</label>

                                        <div class="col-md-10">
                                            <input class="form-control" type="text" name="color" value="{{ $category->color }}"
                                                   id="example-email-input">
                                        </div>
                                    </div>


                                    <button type="submit" class="btn btn-outline-primary waves-effect waves-light">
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
    <script src="{{ asset('custom/ckeditor/ckeditor.js') }}"></script>


@endpush
