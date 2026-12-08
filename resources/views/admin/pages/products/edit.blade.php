@extends('admin.layouts.app')

@push('css')
<style>
.uploaded_images li {
    float: left;
    margin-right: 15px;
    margin-bottom: 15px;
}
.uploaded_images li img {
    height: 120px;
    width: 120px;
    object-fit: cover;
}
.uploaded_images {
    list-style:none;
}
</style>
@endpush

@section('content')

    <div class="page-content">
        <div class="container-fluid">

            <!-- start page title -->
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18">პროდუქციის რედაქტირება</h4>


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
                            <form action="{{ route('admin.products.update',$product->id) }}" method="POST" enctype="multipart/form-data">
                                @csrf
                                <fieldset class="mb-3">
                                    <legend>ნაშთები</legend>
                                    <div class="row">
                                        <label class="col-6 col-md-2">მინიმალური ნაშთი
                                            <input class="form-control" type="number" min="0" step="1" name="min_quantity" value="{{ old('min_quantity', $product->min_quantity) }}">
                                        </label>
                                        @foreach(range(1, 5) as $level)
                                            @php($field = 'qty_level_' . $level)
                                            <label class="col-6 col-md-2">მაქს. · დონე {{ $level }}
                                                <input class="form-control" type="number" min="0" step="1" name="{{ $field }}" value="{{ old($field, $product->{$field}) }}">
                                            </label>
                                        @endforeach
                                    </div>
                                </fieldset>
                                <div class="row">
                                    <p style="font-size:21px">დასახელება: {{ $product->title }}</p>
                                    <p style="font-size:21px">კატეგორია: {{ $product->category->title ?? '' }}</p>
                                    {{--- 
                                    <div class="form-group col-md-4">
                                        <strong>დასახელება:</strong>
                                        <input type="text" class="form-control" value="{{ $product->title }}">
                                    </div>
                                    <div class="form-group col-md-4">
                                        <strong>ფასი:</strong>
                                        <input type="text" class="form-control" value="{{ $product->price }}">
                                    </div>
                                    <div class="form-group col-md-4">
                                        <strong>კატეგორია:</strong>
                                        <select class="form-control" name="category_id">
                                            <option value="">აირჩიეთ</option>
                                            @foreach($categories as $category)
                                                <option value="{{ $category->infinati_category_id }}" @selected($category->infinati_category_id == $product->category_id)>{{ $category->title }}</option>
                                            @endforeach
                                        </select>
                                    </div>
                                    <div class="form-group col-md-4">
                                        <strong>ქვეკატეგორია:</strong>
                                        <select class="form-control" name="sub_category_id">
                                            <option value="">აირჩიეთ</option>
                                            @foreach($subCategories as $subCategory)
                                                <option value="{{ $subCategory->infinati_category_id }}" @selected($subCategory->infinati_sub_category_id == $product->sub_category_id)>{{ $subCategory->title }}</option>
                                            @endforeach
                                        </select>
                                    </div>
                                    ---}}
                                    <div class="form-group col-md-12">
                                        <strong>Meta title:</strong>
                                        <input type="text" class="form-control" name="meta_title" value="{{ $product->meta_title }}">
                                    </div>
                                    <div class="form-group col-md-12">
                                        <strong>Meta Description:</strong>
                                        <input type="text" class="form-control" name="meta_description" value="{{ $product->meta_description }}">
                                    </div>
                                    <div class="form-group col-md-12">
                                        <strong>Meta Keywords:</strong>
                                        <input type="text" class="form-control" name="meta_keywords" value="{{ $product->meta_keywords }}">
                                    </div>
                                    <div class="form-group col-md-12">
                                        <strong>აღწერა:</strong>
                                        <textarea name="description" id="text" placeholder="სრული ინფორმაცია" class="form-control" type="text">{!! $product->description !!}</textarea>
                                    </div>
                                    
                                    <div class="form-group col-md-6">
                                        <strong>მთავარი სურათი:</strong>
                                        <input type="file" class="form-control" name="image">
                                    </div>
                                    <div class="form-group col-md-6">
                                        <img src="{{ $product->get_image }}" style="width:200px">
                                    </div>
                                    <div class="form-group col-md-12">
                                        <strong>სურათები:</strong>
                                        <input type="file" class="form-control" name="images[]" multiple>
                                    </div>
                                    <ul class="uploaded_images ui-sortable mt-4" >
                            @foreach($product['images'] as $key => $image)
                                <li file="file{{ $key+1 }}.jpg" item="{{ $key }}" id="imageNo{{ $key+1 }}" data-img-id="{{ $image->id }}" class="listitemClass">
                                    <img class="img-thumb" src="{{ asset($image->url) }}" alt="" width="150">

                                    <a href="javscript:void(0)" onclick="deletePhoto({{ $image['id'] }})"><img style="

                                                height: 20px;

                                                width: 20px;

                                                margin-left: -30px;

                                                margin-top: 10px;position:absolute;" src="{{asset('/admin/images/remove_btn.png')}}"></a>
                                </li>
                            @endforeach
                        </ul>



                                    @if($product->files()->count() > 0)
                                        <style>
                                            .file-table th {
                                                background: #f8f9fa;
                                                font-weight: 600;
                                            }
                                            .file-row {
                                                cursor: grab;
                                            }
                                            .file-row:hover {
                                                background: #f5f5f5;
                                            }
                                            .drag-handle {
                                                color: #999;
                                                cursor: grab;
                                            }
                                            .drag-handle:hover {
                                                color: #333;
                                            }
                                        </style>

                                        <table class="table table-bordered align-middle file-table" id="fileTable">
                                            <thead>
                                            <tr>
                                                <th style="width: 50px;"></th>
                                                <th>📄 ფაილი</th>
                                                <th style="width: 100px;">მოქმედება</th>
                                            </tr>
                                            </thead>
                                            <tbody id="sortableFiles">
                                            @foreach($product->files as $file)
                                                <tr class="file-row" data-id="{{ $file->id }}">
                                                    <td class="text-center drag-handle"><i class="fa fa-bars"></i></td>
                                                    <td>{{ $file->translated_title }}</td>
                                                    <td class="text-center">
                                                        <a href="javascript:void(0)" class="btn btn-sm btn-danger" onclick="deleteFile({{ $file->id }})">
                                                            <i class="fa fa-trash"></i>
                                                        </a>
                                                    </td>
                                                </tr>
                                            @endforeach
                                            </tbody>
                                        </table>

                                        <script src="https://cdn.jsdelivr.net/npm/sortablejs@1.15.0/Sortable.min.js"></script>

                                    @endif

                                    <div id="dFile1" class="m-b-20 mt-3 file-section">
                                        <div class="row">
                                            <div class="col-md-6">
                                                <div class="f15 text-info"><strong>ფაილი <span class="file-number">1</span></strong></div>
                                            </div>
                                            <div class="col-md-6 text-end">
                                                <a href="javascript:void(0)" class="text-success AddFile" id="1">
                                                    <i class="fa fa-plus-square-o fa-lg"></i> დამატება
                                                </a>
                                                &nbsp;
                                                <a href="javascript:void(0)" class="text-danger DelFile" id="1">
                                                    <i class="fa fa-trash-o fa-lg"></i> წაშლა
                                                </a>
                                            </div>
                                        </div>

                                        <div class="card card-outline-info" style="padding:10px;">


                                            <ul class="nav nav-tabs" role="tablist">
                                                @foreach($languages as $language)
                                                    <li class="nav-item">
                                                        <a class="nav-link @if($language->code == 'ka') active @endif" data-bs-toggle="tab" href="#file-title-1-{{ $language->code }}" role="tab">
                                                            {{ strtoupper($language->code) }}
                                                        </a>
                                                    </li>
                                                @endforeach
                                            </ul>

                                            <div class="tab-content p-3 text-muted">
                                                @foreach($languages as $language)
                                                    <div class="tab-pane @if($language->code == 'ka') active @endif" id="file-title-1-{{ $language->code }}" role="tabpanel">
                                                        <div class="form-group">
                                                            <label>დასახელება ({{ strtoupper($language->code) }})</label>
                                                            <input type="text" class="form-control" name="file_titles[{{ $language->code }}][]" placeholder="დასახელება {{ strtoupper($language->code) }}">
                                                        </div>
                                                    </div>
                                                @endforeach
                                            </div>

                                            <div class="row mb-3">
                                                <div class="col-md-12">
                                                    <label for="file_1">ფაილი</label>
                                                    <input type="file" class="form-control" id="file_1" name="files[]">
                                                </div>
                                            </div>
                                        </div>
                                    </div>


                                    <div class="col-xs-12 col-sm-12 col-md-12 mt-3">
                                        <button type="submit" class="btn btn-primary mb-2">განახლება</button>
                                    </div>
                                </div>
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
    <script src="//cdn.ckeditor.com/4.14.0/full/ckeditor.js"></script>
    <script type="text/javascript">
        CKEDITOR.replace('text', {
            language: 'en'
        })
    </script>
    <script>
        $(document).ready(function () {
            $('#real_estate_type').on('change', function () {
                if (this.value == '1') {
                    $(".hide-district").show();
                } else {
                    $(".hide-district").hide();
                }
            });
        });
        function deletePhoto(id) {
            Swal.fire({
                title: 'ნამდვილად გსურთ ფოტოს წაშლა?',
                text: "",
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33',
                confirmButtonText: 'დიახ!',
                cancelButtonText: 'არა!',
                preConfirm: function () {
                    return new Promise(function (resolve) {
                        $('.swal2-confirm').html('<i class="fa fa-spinner fa-spin mr-1"></i>');
                        $.ajax({
                            url: "{{ route('admin.products.delete.image') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: {
                                '_token': '{{ csrf_token() }}',
                                'id': id
                            },
                        })
                            .done(function (response) {
                                if (response.status === 1) {
                                    Swal.fire({
                                        title: 'წარმატებული!',
                                        text: "ფოტო წარმატებით წაიშალა",
                                        icon: 'success',
                                        allowOutsideClick:false,
                                    }).then((result) => {
                                        if (result.value) {
                                            location.reload();
                                        }
                                    })
                                } else {
                                    Swal.fire('Error!', 'Please try again', 'error');
                                }
                            })
                            .fail(function () {
                                Swal.fire('Oops...', 'Please try again!', 'error');
                            });
                    });
                },
                allowOutsideClick: true
            });
        }

        function deleteFile(id) {
            Swal.fire({
                title: 'ნამდვილად გსურთ ფაილის წაშლა?',
                text: "",
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33',
                confirmButtonText: 'დიახ!',
                cancelButtonText: 'არა!',
                preConfirm: function () {
                    return new Promise(function (resolve) {
                        $('.swal2-confirm').html('<i class="fa fa-spinner fa-spin mr-1"></i>');
                        $.ajax({
                            url: "{{ route('admin.products.delete.file') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: {
                                '_token': '{{ csrf_token() }}',
                                'id': id
                            },
                        })
                            .done(function (response) {
                                if (response.status === 1) {
                                    Swal.fire({
                                        title: 'წარმატებული!',
                                        text: "ფაილი წარმატებით წაიშალა",
                                        icon: 'success',
                                        showCancelButton: false
                                    }).then((result) => {
                                        if (result.value) {
                                            location.reload()
                                        }
                                    })
                                } else {
                                    Swal.fire('შეცდომა!', 'სცადეთ მოგვიანებით', 'error');
                                }
                            })
                            .fail(function () {
                                Swal.fire('შეცდომა!', 'სცადეთ მოგვიანებით', 'error');
                            });
                    });
                },
                allowOutsideClick: true
            });
        }
    </script>
@endpush
