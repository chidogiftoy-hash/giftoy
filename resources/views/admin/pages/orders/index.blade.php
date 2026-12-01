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
<style>
    table.dataTable td {
    white-space: normal !important;
    word-break: break-word;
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
                        <h4 class="mb-sm-0 font-size-18">შეკვეთები</h4>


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
							@if(currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('საწყობის თანამშრომელი') && \request()->type != 3)
                            <div class="row mb-3">
                                <div class="form-group col-md-4">
                                    <strong>პირადი ნომერი:</strong>
                                    <input type="text" class="form-control" id="personal_num" >
                                </div>
                                <div class="form-group col-md-4">
                                    <strong>შეკვეთის ნომერი:</strong>
                                    <input type="text" class="form-control" id="order_number" >
                                </div>
                                <div class="form-group col-md-4">
                                    <strong>შეკვეთის ტიპი</strong>
                                    <select class="form-control js-example-basic-multiple" multiple="multiple" id="order_type">
                                        <option value="">აირჩიეთ</option>
                                        <option value="2" selected>ადგილზე გატანა</option>
                                        <option value="1" selected>მიწოდების სერვისი</option>
                                        <option value="4">მაღაზიის შეკვეთა</option>
                                    </select>
                                </div>
                                <div class="form-group col-md-4">
                                    <strong>მომხმარებელი:</strong>
                                    <input type="text" class="form-control" id="user_full_name" >
                                </div>
                                <div class="form-group col-md-4">
                                    <strong>სტატუსი</strong>
                                    <select class="form-control js-example-basic-multiple" multiple="multiple" id="status_id">
                                        <option value="">აირჩიეთ</option>
                                        @foreach($orderStatuses as $key => $orderStatus)
                                            @if($key < 3 || currentUser()->hasRole('ადმინისტრატორი'))
                                                <option value="{{ $orderStatus['key'] }}" @selected($orderStatus['key'] == 2) @if($orderStatus['key'] == 3) selected @endif>{{ $orderStatus['title'] }}</option>
                                            @endif
                                        @endforeach
                                    </select>
                                </div>
                                <div class="form-group col-md-4">
                                    <strong>გადახდის სტატუსი</strong>
                                    <select class="form-control js-example-basic-multiple" multiple="multiple" id="payment_status">
                                        <option value="" @selected(\request()->order_type && \request()->order_type == 3)>აირჩიეთ</option>
                                        <option value="2" @selected(\request()->order_type != 3)>გადახდილი</option>
                                        <option value="1" selected>გადაუხდელი</option>
                                        <option value="3" selected>კურიერთან გადახდა</option>
                                    </select>
                                </div>
                                @if(currentUser()->hasRole('ადმინისტრატორი'))
                                <div class="form-group col-md-6">
                                    <strong>თარიღი - დან</strong>
                                    <input type="date" class="form-control" id="date_from" >
                                </div>
                                <div class="form-group col-md-6">
                                    <strong>თარიღი - მდე</strong>
                                    <input type="date" class="form-control" id="date_to" >
                                </div>
                                @endif
								@if(\request()->order_type == 3)
                                <div class="form-group col-md-6">
                                    <strong>გამგზავნი საწყობი</strong>
                                    <select class="form-control " id="from_stock_id">
                                        <option value="">აირჩიეთ</option>
										@foreach($stocks as $stock)
                                        <option value="{{ $stock->id }}">{{ $stock->title }}</option>
										@endforeach
                                    </select>
                                </div>

	<div class="form-group col-md-6">
                                    <strong>მიმღები საწყობი</strong>
                                    <select class="form-control " id="stock_id">
                                        <option value="">აირჩიეთ</option>
										@foreach($stocks as $stock)
                                        <option value="{{ $stock->id }}">{{ $stock->title }}</option>
										@endforeach
                                    </select>
                                </div>
                                @if(\request()->type == 2)
                                    <div class="form-group col-md-6">
                                        <strong>გაწერილი</strong>
                                        <select class="form-control " id="is_completed">
                                            <option value="1">კი</option>
                                            <option value="2">არა</option>

                                        </select>
                                    </div>
                                    @endif
                                @endif
                            </div>
												@endif
                            <table id="blogs" class="table table-bordered dt-responsive  nowrap w-100">
                                <thead>
                                <tr>
                                    <th scope="col">#</th>
                                    <th scope="col">შეკვეთის #</th>
                                    <th scope="col">საწყობი</th>
                                    <th scope="col">მომხმარებელი</th>
                                    <th scope="col">სტატუსი</th>
                                    <th scope="col">გადახდილი</th>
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
<div class="modal fade" id="modal_form_detail" tabindex="-1" role="dialog"
     aria-labelledby="exampleStandardModalLabel"
     data-bs-backdrop="static"
     aria-hidden="true">
    <div class="modal-dialog modal-lg" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="modal_title">შეკვეთის დეტალები</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
                <div class="htmlDisplay"></div>
            </div>
            <div class="modal-footer">

                <button type="button" class="btn btn-danger" data-bs-dismiss="modal"><i
                            class="fa fa-times mr-2"
                            aria-hidden="true"></i> დახურვა
                </button>
            </div>

        </div>
    </div>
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
    <script src="{{ asset('admin/libs/select2/js/select2.min.js') }}"></script>
    <script>
        $(document).ready(function () {
            $('.js-example-basic-multiple').select2();
        });
    </script>
    <script>
        let table;
        let save_method;
        $(document).ready(function () {
            var orderTypes = [1,2];
            var orderStatuses = [2,3];
            var paymentStatuses = [1,2,3];

            table = $('#blogs').DataTable({
                processing: true,
                order: [[0, 'desc']],
                serverSide: true,

                ajax: {
                    url: "{{ route('admin.orders.ajax',['order_type' => \request()->order_type,'type' => \request()->type]) }}",
                    type: 'POST',
                    data: function (d) {
                        d._token = '{{ csrf_token() }}'
                        d.personal_num = $('#personal_num').val()
                        d.order_number = $('#order_number').val()
                        d.order_type = orderTypes
                        d.status = orderStatuses
                        d.user_full_name = $('#user_full_name').val()
                        d.payment_status = paymentStatuses
                        d.date_from = $('#date_from').val()
                        d.date_to = $('#date_to').val()
                        d.is_completed = $('#is_completed').val()

						d.stock_id = $('#stock_id').val()
						d.from_stock_id = $('#from_stock_id').val()
                    }
                },
                columns: [
                    {data: 'id', name: 'id'},
                    {data: 'formatted_order_number', name: 'order_number'},
                    {data: 'formatted_stock_title', name: 'stock_id'},
                    {data: 'formatted_user', name: 'user_id'},
                    {data: 'order_status',searchable:false},
                    {data: 'formatted_pay_status'},
                    {data: 'action', name: 'action'},
                    { data: 'tracking_code', name: 'tracking_code', visible: false}
                ],
                createdRow: function (row, data, index) {
                    $(row).find('[data-bs-toggle="tooltip"]').tooltip();

                    if(data.is_completed == 1)
                    {
                        $(row).attr("style", "background: #9dff92;cursor: pointer!important;")
                    }
                    else
                    {
                        $(row).attr("style", "cursor: pointer!important;")
                    }
                }
            });

            $('#personal_num').on('input', function () {
                table.draw();
            });
            $('#user_full_name').on('input', function () {
                table.draw();
            });
            $('#order_number').on('input', function () {
                table.draw();
            });
			$('#from_stock_id').on('change', function () {

                table.draw();
            });
			$('#stock_id').on('change', function () {

                table.draw();
            });
            $('#is_completed').on('change', function () {

                table.draw();
            });
            $('#order_type').on('change', function () {
                var selectedValues = $(this).val();
                orderTypes = [];
                selectedValues.forEach(function(value) {
                    if (!orderTypes.includes(value)) { // Avoid duplicates
                        orderTypes.push(value);
                    }
                });
                table.draw();
            });
            $('#status_id').on('change', function () {
                var selectedValues = $(this).val();
                orderStatuses = [];
                selectedValues.forEach(function(value) {
                    if (!orderStatuses.includes(value)) { // Avoid duplicates
                        orderStatuses.push(value);
                    }
                });
                table.draw();
            });
            $('#payment_status').on('change', function () {
                var selectedValues = $(this).val();
                paymentStatuses = [];
                selectedValues.forEach(function(value) {
                    if (!paymentStatuses.includes(value)) { // Avoid duplicates
                        paymentStatuses.push(value);
                    }
                });
                table.draw();
            });

            $('#date_from').on('change', function () {
                table.draw();
            });
            $('#date_to').on('change', function () {
                table.draw();
            });
        });

        $(document.body).on('click', '.order-show', function () {
            $('#modal_form_detail').modal('show'); // show bootstrap modal when complete loaded
            $(".htmlDisplay").html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');
            let id = $(this).data('id');
            $.ajax({
                url: "{{ route('admin.orders.detail') }}",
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

        $(document.body).on('click', '.edit-order-detail', function () {
            $('#modal_form_detail').modal('show'); // show bootstrap modal when complete loaded
            $(".htmlDisplay").html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');
            let id = $(this).data('id');
            $.ajax({
                url: "{{ route('admin.orders.edit.order.detail') }}",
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

        $(document.body).on('click', '.save-detail-data', function(){
            var form = $('#form')[0];
            var formData = new FormData(form);
            $.ajax({
                url: '{{ route('admin.orders.save.detail.data') }}',
                type: 'POST',
                data: formData,
                success: function (data)
                {
                    if (data.status == 1){
                        Swal.fire('@lang('successful')!','@lang('file_uploaded_successfully')','success');
                        reload()
                        $('#modal_form_detail').modal('hide');
                    }
                },
                cache: false,
                contentType: false,
                processData: false
            });
        });

        $(document.body).on('click', '.delivery_detail', function () {
            var tracking = $(this).data('id');
            $('#modal_form_detail').modal('show'); // show bootstrap modal when complete loaded
            $(".htmlDisplay").html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');
            $("#ModalTaskLabel").html('');
            $('#SaveProfile').hide();
            $.ajax({
                url: "{{ route('admin.orders.delivery.detail') }}",
                method: "POST",
                data: {
                    '_token': '{{ csrf_token() }}',
                    'tracking': tracking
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

        function reload() {
            table.ajax.reload();
        }

        function confirmDeliveryOrder(id) {
            Swal.fire({
                title: 'ნამდვილად გსურთ საკურიერო შეკვეთის აღება?',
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
                            url: "{{ route('admin.orders.confirm.delivery') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: {
                                '_token': '{{ csrf_token() }}',
                                'id': id
                            },
                        })
                            .done(function (response) {
                                if (response.status === 1) {
                                    Swal.fire('წარმატებული','საკურიერო შეკვეთა აღებულია','success');
                                    reload();
                                }else if(response.status == 2){
                                    Swal.fire('შეცდომა',response.msg,'warning');
                                    reload();
                                }
                                else {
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

        function orderCompleted(id) {
            Swal.fire({
                title: 'ნამდვილად გსურთ შეკვეთის გაწერილად მონიშვნა?',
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
                            url: "{{ route('admin.orders.order.completed') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: {
                                '_token': '{{ csrf_token() }}',
                                'id': id
                            },
                        })
                            .done(function (response) {
                                if (response.status === 1) {
                                    Swal.fire('წარმატებული','შეკვეთა გაწერილია','success');
                                    reload();
                                }else if(response.status == 2){
                                    Swal.fire('შეცდომა',response.msg,'warning');
                                    reload();
                                }
                                else {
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

        function orderCancel(id) {
            Swal.fire({
                title: 'ნამდვილად გსურთ აღებული საკურიერო შეკვეთის გაუქმება?',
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
                            url: "{{ route('admin.orders.order.cancel') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: {
                                '_token': '{{ csrf_token() }}',
                                'id': id
                            },
                        })
                            .done(function (response) {
                                if (response.status === 1) {
                                    Swal.fire('წარმატებული','საკურიერო შეკვეთა გაუქმებულია','success');
                                    reload();
                                }else if(response.status == 2){
                                    Swal.fire('შეცდომა',response.msg,'warning');
                                    reload();
                                }
                                else {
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

        function deleteOrder(id) {
            Swal.fire({
                title: 'ნამდვილად გსურთ შეკვეთის წაშლა?',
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
                            url: "{{ route('admin.orders.delete.order') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: {
                                '_token': '{{ csrf_token() }}',
                                'id': id
                            },
                        })
                            .done(function (response) {
                                if (response.status === 1) {
                                    Swal.fire('წარმატებული','შეკვეთა წარმატებით წაიშალა!','success');
                                    reload();
                                }else if(response.status == 2){
                                    Swal.fire('შეცდომა',response.msg,'warning');
                                    reload();
                                }
                                else {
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
