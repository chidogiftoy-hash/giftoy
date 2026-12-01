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
                        <h4 class="mb-sm-0 font-size-18">პროდუქციები</h4>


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
<div class="row mb-3">
	<div class="form-group col-md-4">
                                    <strong>დასახელება:</strong>
                                    <input type="text" class="form-control" id="title" >
                                </div>
                                <div class="form-group col-md-4">
                                    <strong>კოდი:</strong>
                                    <input type="text" class="form-control" id="code" >
                                </div>
                                <div class="form-group col-md-4">
                                    <strong>ფასი:</strong>
                                    <input type="text" class="form-control" id="price" >
                                </div>
                                <div class="form-group col-md-3">
                                    <strong>სურათი</strong>
                                    <select class="form-control " id="is_photo">
                                        <option value="">აირჩიეთ</option>
                                        <option value="1">კი</option>
                                        <option value="2">არა</option>
                                    </select>
                                </div>

	<div class="form-group col-md-3">
                                    <strong>SEO</strong>
                                    <select class="form-control " id="is_seo">
                                        <option value="">აირჩიეთ</option>
                                        <option value="1">კი</option>
                                        <option value="2">არა</option>
                                    </select>
                                </div>
<div class="form-group col-md-3">
                                    <strong>მინიმალური რ-ბა</strong>
                                    <select class="form-control " id="is_min_qty">
                                        <option value="">აირჩიეთ</option>
                                        <option value="1">კი</option>
                                        <option value="2">არა</option>
                                    </select>
                                </div>
	<div class="form-group col-md-3">
                                    <strong>დონე</strong>
                                    <select class="form-control " id="level_id">
                                        <option value="">აირჩიეთ</option>
                                        <option value="1">დონე 1</option>
                                        <option value="2">დონე 2</option>
										<option value="3">დონე 3</option>
										<option value="4">დონე 4</option>
										<option value="5">დონე 5</option>
                                    </select>
                                </div>

	<div class="form-group col-md-2">
                                    <strong>რაოდენობა - დან:</strong>
                                    <input type="text" class="form-control" id="quantity_from" >
                                </div>

	<div class="form-group col-md-2">
                                    <strong>რაოდენობა - მდე:</strong>
                                    <input type="text" class="form-control" id="quantity_to" >
                                </div>
<div class="form-group col-md-3">
                                    <strong>გამგზავნი საწყობი</strong>
                                    <select class="form-control " id="from_stock_id">
                                        <option value="">აირჩიეთ</option>
										@foreach($stocks as $stock)
                                        <option value="{{ $stock->infinati_stock_id }}">{{ $stock->title }}</option>
										@endforeach
                                    </select>
                                </div>

	<div class="form-group col-md-3">
                                    <strong>მიმღები საწყობი</strong>
                                    <select class="form-control " id="stock_id">
                                        <option value="">აირჩიეთ</option>
										@foreach($stocks as $stock)
                                        <option value="{{ $stock->infinati_stock_id }}">{{ $stock->title }}</option>
										@endforeach
                                    </select>
                                </div>

	<div class="form-group col-md-2">
                                    <strong>კატეგორია</strong>
                                    <select class="form-control js-example-basic-multiple" id="category_id" multiple="multiple">
                                        <option value="">აირჩიეთ</option>
										@foreach($categories as $category)
                                        <option value="{{ $category->infinati_category_id }}">{{ $category->title }}</option>
										@endforeach
                                    </select>
                                </div>
                            </div>


							    <button class="btn btn-primary" id="createOrder">
							        შექმნა საბითუმო შეკვეთა
							    </button>


							<a class="btn btn-primary" href="#" onclick="exportExcel()">Excel</a><br>

                            <table id="users" class="table table-bordered dt-responsive  nowrap w-100">
                                <thead>
                                <tr>
                                    <th scope="col">#</th>
                                    <th scope="col">სურათი</th>
                                    <th scope="col">პროდუქცია</th>
									<th scope="col">მინ. რ-ბა</th>
									<th scope="col">მაქს. რ-ბა</th>
                                    <th scope="col">კოდი</th>
									<th scope="col">ჯამური ნაშთი</th>
                                    <th scope="col">ფასი</th>
                                    <th scope="col">SEO</th>
                                    <th scope="col">მოქმედება</th>
                                </tr>
                                </thead>


                                <tbody>

                                </tbody>
                            </table>

                        </div>
                    </div>
                </div> <!-- end col -->
            </div> <!-- end row -->
        </div> <!-- container-fluid -->
    </div>

    <div id="modal_form" class="modal fade" tabindex="-1" aria-labelledby="myModalLabel" aria-hidden="true" style="display: none;">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="modal_label"></h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <div class="htmlDisplay"></div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary waves-effect" data-bs-dismiss="modal">დახურვა</button>
                </div>
            </div><!-- /.modal-content -->
        </div><!-- /.modal-dialog -->
    </div>
@endsection

@push('js')
    <!-- Required datatable js -->
    <script src="{{ asset('admin/libs/datatables.net/js/jquery.dataTables.min.js') }}"></script>
    <script src="{{ asset('admin/libs/datatables.net-bs4/js/dataTables.bootstrap4.min.js') }}"></script>
    <!-- Buttons examples -->
    <script src="{{ asset('admin/libs/datatables.net-buttons/js/dataTables.buttons.min.js') }}"></script>
    <script src="{{ asset('admin/libs/datatables.net-buttons-bs4/js/buttons.bootstrap4.min.js') }}"></script>
    <script src="{{ asset('admin/libs/jszip/jszip.min.js') }}"></script>
    <script src="{{ asset('admin/libs/pdfmake/build/pdfmake.min.js') }}"></script>
    <script src="{{ asset('admin/libs/pdfmake/build/vfs_fonts.js') }}"></script>
    <script src="{{ asset('admin/libs/datatables.net-buttons/js/buttons.html5.min.js') }}"></script>
    <script src="{{ asset('admin/libs/datatables.net-buttons/js/buttons.print.min.js') }}"></script>
    <script src="{{ asset('admin/libs/datatables.net-buttons/js/buttons.colVis.min.js') }}"></script>

    <!-- Responsive examples -->
    <script src="{{ asset('admin/libs/datatables.net-responsive/js/dataTables.responsive.min.js') }}"></script>
    <script
        src="{{ asset('admin/libs/datatables.net-responsive-bs4/js/responsive.bootstrap4.min.js') }}"></script>

    <!-- Datatable init js -->
    <script src="{{ asset('admin/js/pages/datatables.init.js') }}"></script>
<link rel="stylesheet" href="{{asset('/assets/css/iziToast.min.css')}}">
    <script src="{{asset('/assets/js/iziToast.min.js')}}"></script>
<script src="{{ asset('admin/libs/select2/js/select2.min.js') }}"></script>
    <script>
        $(document).ready(function () {
            $('.js-example-basic-multiple').select2();
        });
    </script>
    <script>
		function notify(status, message) {
            if(typeof message == 'string'){
                iziToast[status]({
                    message: message,
                    position: "topRight"
                });
            }else{


                $.each(message, function(i, val) {
                    iziToast[status]({
                        message: val,
                        position: "topRight"
                    });
                });
            }
        }
        let table;
        let save_method;
        var categoryIds = [];
        $(document).ready(function () {

            table = $('#users').DataTable({
                processing: true,
                order: [[0, 'desc']],
                serverSide: true,
                language: {
                    url: "{{ __('table-language') }}"
                },
                ajax: {
                    url: "{{ route('admin.products.ajax') }}",
                    type: 'POST',
                    data: function (d) {
                        d._token = '{{ csrf_token() }}'
                        d.price = $('#price').val()
						d.is_photo = $('#is_photo').val()
						d.is_min_qty = $('#is_min_qty').val()
						d.code = $('#code').val()
						d.is_seo = $('#is_seo').val()
						d.quantity_from = $('#quantity_from').val()
						d.quantity_to = $('#quantity_to').val()
						d.stock_id = $('#stock_id').val()
						d.from_stock_id = $('#from_stock_id').val()
						d.title = $('#title').val()
						d.level_id = $('#level_id').val()
						d.category_id = categoryIds
                    }
                },
                columns: [
                    {data: 'id', name: 'id'},
                    {data: 'formatted_img', name: 'img'},
                    {data: 'title', name: 'title'},
					{data: 'min_qty_input', name: 'title'},
					{data: 'levels', name: 'title'},
                    {data: 'formatted_barcodes', name: 'barcode'},
					{data: 'product_counts', name: 'barcode'},
                    // {data: 'real_estate_title', name: 'real_estate_type',searchable:false},
                    // {data: 'name', name: 'name',searchable:false},
                    {data: 'price', name: 'price',searchable:false},
                    {data: 'seo_status', name: 'seo_status',searchable:false},
                    {data: 'action', name: 'action',searchable:false},

                ],
                createdRow: function (row, data, index) {
                    $(row).find('[data-bs-toggle="tooltip"]').tooltip();
                }
            });
            $.fn.dataTable.ext.errMode = 'none';

            $('#status1').on('change', function () {
                    table.draw();
                });

			$('#code').on('input', function () {
                table.draw();
            });
            $('#price').on('input', function () {
                table.draw();
            });
			$('#title').on('input', function () {
                table.draw();
            });
			$('#quantity_from').on('input', function () {
                table.draw();
            });
			$('#quantity_to').on('input', function () {
                table.draw();
            });
           $('#is_seo').on('change', function () {
                table.draw();
            });
            $('#is_photo').on('change', function () {
                table.draw();
            });
			$('#is_min_qty').on('change', function () {
                table.draw();
            });
			$('#level_id').on('change', function () {
                table.draw();
            });
			$('#category_id').on('change', function () {
                var selectedValues = $(this).val();
                categoryIds = [];
                selectedValues.forEach(function(value) {
                    if (!categoryIds.includes(value)) { // Avoid duplicates
                        categoryIds.push(value);
                    }
                });
                table.draw();
            });
			$('#from_stock_id').on('change', function () {

                table.draw();
            });
			$('#stock_id').on('change', function () {

                table.draw();
            });
        });

		$(document).on('change', '.qty-input', function () {
		    let id = $(this).data('id');
		    let qty = $(this).val();

		    $.ajax({
		        url: '{{ route("admin.products.update.min.quantity") }}', // შენი route
		        type: "POST",
		        data: {
		            _token: '{{ csrf_token() }}',
		            id: id,
		            qty: qty
		        },
		        success: function (response) {
		            if(response.status){
		                console.log('Updated');
						notify('success', '('+response.barcode+') მინიმალური რაოდენობა წარმატებით განახლდა!');
		            } else {
		                alert('Error');
		            }
		        }
		    });
		});

		$(document).on('input', '.level-input', function () {

		    let el = $(this);

		    clearTimeout(el.data('timer'));

		    let timer = setTimeout(() => {

		        $.ajax({
		            url: '{{ route("admin.products.update.level.quantity") }}',
		            type: "POST",
		            data: {
		                _token: '{{ csrf_token() }}',
		                id: el.data('id'),
		                level: el.data('level'),
		                value: el.val()
		            }
		        });

		    }, 500);

		    el.data('timer', timer);
		});

		$('#createOrder').on('click', function () {

    let data = {
        _token: '{{ csrf_token() }}',
        title: $('#title').val(),
        code: $('#code').val(),
        price: $('#price').val(),
        is_photo: $('#is_photo').val(),
        is_seo: $('#is_seo').val(),
        level_id: $('#level_id').val(),
        category_id: categoryIds,
        quantity_from: $('#quantity_from').val(),
        quantity_to: $('#quantity_to').val(),
        stock_id: $('#stock_id').val(),
		from_stock_id: $('#from_stock_id').val()
    };

    $.ajax({
        url: '{{ route("admin.products.create.wholesale.order") }}',
        type: "POST",
        data: data,
        success: function (res) {
            if(res.status){
                alert('შეკვეთა შექმნილია');
            }
        }
    });
});

        function reload() {
            table.ajax.reload();
        }

		function exportExcel(){
            let stock_id = $('#stock_id').val()
            let isPhoto = $('#is_photo').val()
			let price = $('#price').val()
			let quantityFrom = $('#quantity_from').val()
			let quantityTo = $('#quantity_to').val()
			let code = $('#code').val()
			let isSeo = $('#is_seo').val()
			let title = $('#title').val()
			let categoryId = $('#category_id').val()
			let isMinQty = $('#is_min_qty').val();
			let level_id = $('#level_id').val();
			let from_stock_id = $('#from_stock_id').val();

            return window.location.href = '{{ route("admin.products.export.excel") }}?stock_id='+stock_id+'&is_photo='+isPhoto+'&price='+price+'&quantity_from='+quantityFrom+'&quantity_to='+quantityTo+'&code='+code+'&is_seo='+isSeo+'&title='+title+'&category_id='+categoryId+'&is_min_qty='+isMinQty+'&level_id='+level_id+'&from_stock_id='+from_stock_id
        }

        $(document.body).on('click', '.hot_offer', function () {
            var id = $(this).data('id');
            $('#modal_form').modal('show'); // show bootstrap modal when complete loaded
            $(".htmlDisplay").html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');
            $("#ModalTaskLabel").html('');
            $('#SaveProfile').hide();
            $.ajax({
                url: "{{ route('admin.products.hot.offer.render') }}",
                method: "POST",
                data: {
                    '_token': '{{ csrf_token() }}',
                    'id': id
                },
                success: function (msg) {
                    if (msg.status == 0) {
                        $('.htmlDisplay').html(msg.html);
                    }else if(msg.status == 2){
                        $('.htmlDisplay').html(`<h3 align=center class=text-danger>${msg.error}</h3>`);
                    }
                    else {
                        $('.htmlDisplay').html('<h3 align=center class=text-danger><i class="fa fa-spin fa-spinner"></i> ამანათზე ინფორმაცია ვერ მოიძებნა!</h3>');
                    }
                },
                error: function () {
                    alert('შეცდომა, გაიმეორეთ მოქმედება.');
                }
            })
            $('#ModalTask').modal({backdrop: 'static'});
        })

        $(document.body).on('click', '.product-show', function () {
            $('#modal_form').modal('show'); // show bootstrap modal when complete loaded
            $(".htmlDisplay").html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');
            let id = $(this).data('id');
            $.ajax({
                url: "{{ route('admin.products.detail') }}",
                method: "POST",
                data: {
                    _token: '{{ csrf_token() }}',
                    'id': id,
                },
                success: function (msg) {
                    if (msg.status == 0) {
                        $('.htmlDisplay').html(msg.html);
                    }else if(msg.status == 2){
                        $('.htmlDisplay').html(`<h3 align=center class=text-danger>${msg.error}</h3>`);
                    }
                    else {
                        $('.htmlDisplay').html('<h3 align=center class=text-danger><i class="fa fa-spin fa-spinner"></i> შეკვეთაზე ინფორმაცია ვერ მოიძებნა!</h3>');
                    }
                },
                error: function () {
                    alert('შეცდომა, გაიმეორეთ მოქმედება.');
                }
            })
        })

        $(document.body).on('click', '.quantity_update', function () {
            let id = $(this).data('id');
            $.ajax({
                url: "{{ route('admin.products.update.quantity') }}",
                method: "POST",
                data: {
                    _token: '{{ csrf_token() }}',
                    'id': id,
                },
                success: function (msg) {
                    if (msg.status == 0) {
                        $('.htmlDisplay').html(msg.html);
                        Swal.fire('წარმატებული!','რაოდენობა წარმატებით განახლდა!','success');
                    }else if(msg.status == 2){
                        $('.htmlDisplay').html(`<h3 align=center class=text-danger>${msg.error}</h3>`);
                    }
                    else {
                        $('.htmlDisplay').html('<h3 align=center class=text-danger><i class="fa fa-spin fa-spinner"></i> შეკვეთაზე ინფორმაცია ვერ მოიძებნა!</h3>');
                    }
                },
                error: function () {
                    alert('შეცდომა, გაიმეორეთ მოქმედება.');
                }
            })
        })

        $(document.body).on('click', '.save-btn', function () {
            let form = $('#hot_offer_form').serialize();
            let $this = $(this)
            console.log($this)
            $this.html('<i class="fa fa-spin fa-spinner"></i> დაელოდეთ...');
            $this.prop('disabled', true);
            $.ajax({
                url: $this.data('link'),
                method: "POST",
                data: form,
                success: function (response) {
                    if (response.status == 0) {
                        Swal.fire('წარმატებული!','ცხელი შეთავაზება წარმატებით განახლდა','success')
                        $this.html('შენახვა');
                        reload()
                        $this.prop('disabled', false);
                        $('#modal_form').modal('hide')
                    }else if(response.status == 1){
                        Swal.fire('შეცდომა!',response.msg,'warning');
                        $this.html('შენახვა');
                        reload()
                        $this.prop('disabled', false);
                        $('#modal_form').modal('hide')
                    }
                },
                error: function (xhr, ajaxOptions, thrownError) {
                    if (xhr.status == 422) { // when status code is 422, it's a validation issue
                        $('.errors').html('');
                        $.each(xhr.responseJSON.errors, function (i, error) {
                            $('.'+i+'_err').html(error);
                        });
                    }
                    $this.html('შენახვა');
                    $this.prop('disabled', false);
                }
            })
        })

        function imgVerify(id) {
            Swal.fire({
                title: 'ნამდვილად გსურთ პროდუქციაზე ფოტოს დადასტურება?',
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
                            url: "{{ route('admin.products.img.verify') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: {
                                '_token': '{{ csrf_token() }}',
                                'id': id
                            },
                        })
                            .done(function (response) {
                                if (response.status === 1) {
                                    Swal.fire('წარმატებული','პროდუქციაზე ფოტო წარმატებით დადასტურდა','success');
                                    reload();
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
