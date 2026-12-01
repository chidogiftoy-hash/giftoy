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
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css">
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
                        <h4 class="mb-sm-0 font-size-18">ტრანზაქციები</h4>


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
                            <div class="row">
                                <div class="col-xl-1 col-sm-1 col-md-1" style="padding-left: 30px;">
                                    <input class="form-check-input bank" type="radio" checked="" value="bog" id="bog" name="bank" data-bs-original-title="" title="">
                                    <label class="form-check-label" for="bog">
                                        BOG
                                    </label>
                                </div>
                                <div class="col-xl-2 col-sm-2 col-md-2" style="padding-left: 30px;">
                                    <input class="form-check-input bank" type="radio" value="tbc" id="tbc" name="bank" data-bs-original-title="" title="">
                                    <label class="form-check-label" for="tbc">
                                        TBC
                                    </label>
                                </div>
                            </div>
                            <form action="{{ route('admin.transactions.index') }}" method="GET">
                                <div class="row mb-3">
                                    <div class="form-group col-md-6">
                                        <strong>თარიღი - დან:</strong>
                                        <input type="text" class="form-control" name="start_date" placeholder="" id="fltpcks2">
                                    </div>
                                    <div class="form-group col-md-6">
                                        <strong>თარიღი - მდე:</strong>
                                        <input type="text" class="form-control" name="end_date" placeholder="" id="fltpcks3">
                                    </div>
                                </div>
                            </form>
                            <table id="users" class="table table-bordered dt-responsive  nowrap w-100">
                                <thead>
                                <tr>
                                    <th scope="col">#</th>
                                    <th scope="col">შეკვეთის #</th>
                                    <th scope="col">კოდი</th>
                                    <th scope="col">სტატუსი</th>
                                    <th scope="col">თანხა</th>
                                    <th scope="col">თარიღი</th>
                                    <th scope="col"></th>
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

    <div class="modal fade" id="modal_form" tabindex="-1" role="dialog"
                aria-labelledby="exampleStandardModalLabel"
                aria-hidden="true">
        <div class="modal-dialog" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="modal_title"></h5>
                    
                </div>
                <div class="modal-body">
                    <form action="javascript:void(0)" id="refund_form" enctype="multipart/form-data">
                        @csrf
                        <input type="hidden" id="transaction_id" name="transaction_id">	
                        <input type="hidden" id="bank" name="bank">
                        <div class="form-row">
                            <div class="form-group col-md-12">
                                <label>დასაბრუნებელი თანხა</label>
                                <input type="text" class="form-control" id="amount" name="amount"
                                        placeholder="დასაბრუნებელი თანხა" required>
                            </div>
                            <div class="form-group col-md-12">
                                <div id="htmlDisplay"></div>
                            </div>

                        </div>

                        <div class="form-row">
                            <div class="form-group col-md-12">
                                <label>კომენტარი</label>
                                <input type="text" class="form-control" id="refund_reason" name="refund_reason"
                                        placeholder="კომენტარი" required>
                            </div>
                            <div class="form-group col-md-12">
                                <div id="htmlDisplay"></div>
                            </div>

                        </div>

                        <div class="form-row" id="otp_block" style="display:none;">
    <div class="form-group col-md-12">
        <label>ერთჯერადი კოდი</label>
        <input
            type="text"
            class="form-control"
            id="otp_code"
            name="otp_code"
            placeholder="••••••"
            inputmode="numeric"
            autocomplete="one-time-code"
            pattern="[0-9]{5}"
            maxlength="5"
        >
    </div>
</div>

                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-primary" id="btnSave">
                        <i class="fa fa-floppy-o mr-2"></i>შენახვა
                    </button>
                    <button type="button" class="btn btn-danger" data-bs-dismiss="modal"><i
                                class="fa fa-times mr-2"
                                aria-hidden="true"></i> დახურვა
                    </button>
                </div>
                </form>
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
        let table;
        let save_method;
        let otpSent = false;
        $('#refund_form').on('submit', function (e) {
            e.preventDefault();

            if (!otpSent) {
                sendOtp();
            } else {
                confirmRefund();
            }
        });

        function sendOtp() {
            $('#btnSave').prop('disabled', true).text('იგზავნება...');

            $.ajax({
                url: "{{ route('admin.transactions.refund.sendOtp') }}",
                method: "POST",
                data: $('#refund_form').serialize(),
                success: function (res) {
                    if (res.status === 1) {
                        otpSent = true;
                        $('#otp_block').slideDown();
                        Swal.fire('კოდი გაგზავნილია', 'შეიყვანეთ SMS კოდი', 'info');
                        $('#btnSave').prop('disabled', false).text('დადასტურება');
                    } else {
                        Swal.fire('შეცდომა', res.msg, 'error');
                        $('#btnSave').prop('disabled', false).text('შენახვა');
                    }
                }
            });
        }

        function confirmRefund() {
            $('#btnSave').prop('disabled', true).text('მიმდინარეობს...');

            $.ajax({
                url: "{{ route('admin.transactions.refund') }}",
                method: "POST",
                data: $('#refund_form').serialize(),
                success: function (data) {
                    if (data.status === 1) {
                        Swal.fire('წარმატებული!', 'თანხა დაბრუნდა', 'success');
                        $('#modal_form').modal('hide');
                        reload();
                    } else {
                        Swal.fire('შეცდომა', data.msg, 'error');
                    }

                    $('#btnSave').prop('disabled', false).text('შენახვა');
                    otpSent = false;
                    $('#otp_block').hide();
                }
            });
        }



        $(document).ready(function () {
            let bankType = 'bog';

            $('.form-check-input.bank').on('change', function () {
                bankType = $('input[name="bank"]:checked').val(); // Get the selected radio button value
                //console.log(bankType);
                table.ajax.reload(); // Reload the data table with the new data
            });

            table = $('#users').DataTable({
                processing: true,
                order: [[0, 'desc']],
                serverSide: true,
                iDisplayLength: 100,
                language: {
                    url: "{{ __('table-language') }}"
                },
                ajax: {
                    url: "{{ route('admin.transactions.ajax') }}",
                    type: 'POST',
                    data: function (d) {
                        d._token = '{{ csrf_token() }}'
                        d.bank = bankType;
                        d.start_date = $('#fltpcks2').val()
                        d.end_date = $('#fltpcks3').val()
                    }
                },
                columns: [
                    {data: 'id', name: 'id'},
                    {data: 'formatted_order_number',name: 'model.order_number'},
                    {data: 'transaction_id', name: 'transaction_id'},
                    {data: 'formatted_status', name: 'status'},
                    {data: 'transaction_amount', name: 'amount'},
                    
                    {data: 'formatted_date'},
                    {data: 'action'},

                ]
            });
            $.fn.dataTable.ext.errMode = 'none';
        });
        

        function reload() {
            table.ajax.reload();
        }
        

        function refundTransaction(userId,bank) {
            save_method = 'add';
            $('#refund_form')[0].reset(); // reset form on modals
            $('#htmlDisplay').hide()
            $('.form-group').removeClass('has-error'); // clear error class
            $('.help-block').empty(); // clear error string
            $('#transaction_id').val(userId)
          	$('#bank').val(bank)
          	console.log(bank)
            $('#modal_form').modal('show'); // show bootstrap modal when complete loaded
            $('#modal_title').text(`თანხის დაბრუნება`);
        }

        function refund() {
            $('#btnSave').html('დაელოდეთ...');
            $('#btnSave').attr('disabled', true);
            let url;
            var data_save = $('#refund_form').serialize()
            url = "{{ route('admin.transactions.refund') }}";
            $.ajax({
                url: url,
                method: "POST",
                // dataType: "json",
                data: data_save,
                success: function (data) {
                    if (data.status == 1) {
                        Swal.fire('წარმატებული!', 'თანხა წარმატებით დაბრუნდა', 'success');
                        $('#modal_form').modal('hide');
                        reload();
                    } else if(data.status == 0) {
                        Swal.fire('შეცდომა', data.msg, 'error');
                    }else{
                        Swal.fire('შეცდომა', 'სცადეთ მოგვიანებით', 'error');
                    }


                    $('#btnSave').html('შენახვა');
                    $('#btnSave').attr('disabled', false); //set button enable
                }
            });
        }

    </script>

    <script src="https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/flatpickr/dist/plugins/monthSelect/index.js"></script>
    <script src="https://npmcdn.com/flatpickr/dist/l10n/ka.js"></script>

    <script>
        flatpickr("#fltpcks2", {
            "locale": "ka",
            altInput: true,
            altFormat: "d.m.Y",
            dateFormat: "Y-m-d",
            maxDate: "today"
        });
        flatpickr("#fltpcks3", {
            "locale": "ka",
            altInput: true,
            altFormat: "d.m.Y",
            dateFormat: "Y-m-d",
            maxDate: "today"
        });

        $('#fltpcks2').on('change', function () {
            reload()
        });

        $('#fltpcks3').on('change', function () {
            reload()
        });
    </script>
@endpush
