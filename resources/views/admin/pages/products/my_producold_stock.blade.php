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

    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
@endpush
@section('content')
<style>

@media (max-width: 767px) {

    /* =========================
       MOBILE PRODUCT TABLE
       ========================= */

    #users {
        border: 0 !important;
        width: 100% !important;
    }

    /* Hide desktop headings */
    #users thead {
        display: none !important;
    }

    /* Convert table elements to blocks */
    #users tbody,
    #users tr,
    #users td {
        display: block !important;
        width: 100% !important;
    }

    /* Each product becomes a card */
    #users tbody tr {
        background: #ffffff;
        border: 1px solid #e9ecef !important;
        border-radius: 14px;
        margin-bottom: 16px;
        padding: 12px;
        box-shadow: 0 3px 12px rgba(0,0,0,0.06);
    }

    /* Each field */
    #users tbody td {
        border: 0 !important;
        border-bottom: 1px solid #f0f0f0 !important;

        padding: 12px 5px !important;

        white-space: normal !important;
        text-align: left !important;

        overflow: visible !important;
    }

    #users tbody td:last-child {
        border-bottom: 0 !important;
    }


    /* =========================
       LABELS
       ========================= */

    #users tbody td::before {
        display: block;

        font-size: 11px;
        font-weight: 700;

        color: #8b95a5;

        margin-bottom: 6px;

        text-transform: uppercase;
    }
    #users tbody td:nth-child(4) {
        white-space: normal !important;
        overflow-wrap: anywhere !important;
        word-break: break-all !important;
        max-width: 100% !important;
    }

    /* ID */

    #users tbody td:nth-child(1)::before {
        content: "ID";
    }


    /* Image */

    #users tbody td:nth-child(2)::before {
        /* content: "სურათი"; */
    }


    /* Product */

    #users tbody td:nth-child(3)::before {
        content: "პროდუქცია";
    }


    /* Quantity */

    #users tbody td:nth-child(4)::before {
        content: "კოდი";

    }


    /* Barcode */

    #users tbody td:nth-child(5)::before {
        content: "რაოდენობა";
    }


    /* =========================
       IMAGE
       ========================= */

    #users tbody td:nth-child(2) img {
        max-width: 120px !important;
        height: auto !important;
        object-fit: contain;
    }


    /* =========================
       INPUTS / BUTTONS
       ========================= */

    #users input,
    #users select {
        max-width: 100% !important;
    }


    /* =========================
       DATATABLE WRAPPER
       ========================= */

    #users_wrapper {
        width: 100% !important;
    }

}
@media (max-width: 767px) {
    #users tbody td:nth-child(2) img {
        max-width: 100%!important;
        height: 200px !important;
        object-fit: contain;
        width: 100% !important;
    }
}
@media (max-width: 767px) {
#users tbody td {
        border: 0 !important;
        border-bottom: 1px solid #f0f0f0 !important;
        padding: 0px 0px !important;
}
}
@media (max-width: 767px) {
    #users tbody td::before {
        margin-bottom: 0px!important;
    }

}
@media (max-width: 767px) {
    #users input, #users select {
        max-width: 100% !important;
        width: 100% !important;
    }
}
@media (max-width: 767px) {
    #users tbody td:nth-child(2) img {
        max-width: 100% !important;
        height: 200px !important;
        object-fit: contain;
        width: 100% !important;
        margin-top: -10px;
        margin-bottom: -10px;
    }
}
</style>
    <div class="page-content">
        <div class="container-fluid">

            <!-- start page title -->
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18">ჩემი პროდუქციები</h4>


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


                            <a class="btn btn-primary" href="#" onclick="exportExcel()">Excel</a>
                                <a class="btn  btn-primary shadow btn-xs sharp mr-1 edit-order-detail"
                                   href="javascript:void(0)">
                                    პროდუქციის დამატება/შესწორება
                                </a>
                                <br>
                                <div class="form-group col-md-12">
                                    <strong>კოდი:</strong>

                                    <div class="input-group">
{{--                                        <input--}}
{{--                                                type="text"--}}
{{--                                                class="form-control"--}}
{{--                                                id="code"--}}
{{--                                                placeholder="შტრიხკოდი"--}}
{{--                                                autocomplete="off"--}}
{{--                                        >--}}

                                        <button
                                                type="button"
                                                class="btn btn-primary"
                                                id="openBarcodeScanner"
                                        >
                                            <i class="bi bi-camera"></i>
                                            სკანირება
                                        </button>
                                    </div>
                                </div>
                                <table id="users" class="table table-bordered w-100">
                                                                    <thead>
                                <tr>
                                    <th scope="col">#</th>
                                    <th scope="col">სურათი</th>
                                    <th scope="col">პროდუქცია</th>
                                    <th scope="col">კოდი</th>
                                    <th scope="col">რ-ბა</th>
                                    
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

<div class="modal fade" id="modal_form_detail" tabindex="-1" role="dialog"
     aria-labelledby="exampleStandardModalLabel"
     data-bs-backdrop="static"
     aria-hidden="true">
    <div class="modal-dialog modal-lg" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="modal_title">პროდუქტის რედაქტირება</h5>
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

    <div class="modal fade" id="barcodeScannerModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">

                <div class="modal-header">
                    <h5 class="modal-title">
                        <i class="bi bi-upc-scan"></i>
                        შტრიხკოდის სკანირება
                    </h5>

                    <button
                            type="button"
                            class="btn-close"
                            data-bs-dismiss="modal"
                    ></button>
                </div>

                <div class="modal-body">

                    <div id="barcode-reader" style="width:100%;"></div>

                    <div
                            id="barcode-result"
                            class="alert alert-success mt-3 d-none"
                    ></div>

                </div>

                <div class="modal-footer">
                    <button
                            type="button"
                            class="btn btn-secondary"
                            data-bs-dismiss="modal"
                    >
                        დახურვა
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
    <script src="https://unpkg.com/html5-qrcode"></script>
    <script>
        let html5QrCode = null;
        let barcodeScannerRunning = false;
        let barcodeDetected = false;
$(document.body).on('click', '.edit-order-detail', function () {
        $('#modal_form_detail').modal('show');
        $(".htmlDisplay").html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');
        let id = $(this).data('id');
        $.ajax({
            url: "{{ route('admin.orders.edit.order.product.render') }}",
            method: "POST",
            data: {
                _token: '{{ csrf_token() }}',
                'id': id,
                'order_id': ''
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



        $('#openBarcodeScanner').on('click', function () {

            barcodeDetected = false;

            $('#barcode-result')
                .addClass('d-none')
                .html('');

            $('#barcodeScannerModal').modal('show');
        });


        $('#barcodeScannerModal').on('shown.bs.modal', function () {

            startBarcodeScanner();

        });


        $('#barcodeScannerModal').on('hidden.bs.modal', function () {

            stopBarcodeScanner();

        });


        async function startBarcodeScanner() {

            if (barcodeScannerRunning) {
                return;
            }

            html5QrCode = new Html5Qrcode("barcode-reader");

            try {

                const cameras = await Html5Qrcode.getCameras();

                if (!cameras || cameras.length === 0) {

                    notify('error', 'კამერა ვერ მოიძებნა!');
                    return;
                }


                // ძირითადად უკანა კამერის გამოყენება
                let cameraId = cameras[0].id;

                cameras.forEach(function (camera) {

                    let label = (camera.label || '').toLowerCase();

                    if (
                        label.includes('back') ||
                        label.includes('rear') ||
                        label.includes('environment')
                    ) {
                        cameraId = camera.id;
                    }

                });


                await html5QrCode.start(
                    cameraId,
                    {
                        fps: 15,

                        qrbox: function (viewfinderWidth, viewfinderHeight) {

                            let width = Math.floor(viewfinderWidth * 0.85);

                            return {
                                width: width,
                                height: Math.min(180, Math.floor(viewfinderHeight * 0.35))
                            };
                        },

                        aspectRatio: 1.777778
                    },

                    function (decodedText, decodedResult) {

                        barcodeScanSuccess(decodedText);

                    },

                    function (errorMessage) {
                        // აქ არაფერს ვაკეთებთ,
                        // რადგან სკანირებისას მუდმივად მოდის decode error-ები.
                    }
                );

                barcodeScannerRunning = true;

            } catch (error) {

                console.error(error);

                notify(
                    'error',
                    'კამერის ჩართვა ვერ მოხერხდა. შეამოწმეთ კამერის ნებართვა.'
                );

            }
        }


        async function stopBarcodeScanner() {

            if (!html5QrCode || !barcodeScannerRunning) {
                return;
            }

            try {

                await html5QrCode.stop();

            } catch (error) {

                console.error(error);

            }

            try {

                await html5QrCode.clear();

            } catch (error) {

                console.error(error);

            }

            barcodeScannerRunning = false;
        }


        async function barcodeScanSuccess(barcode) {

            if (barcodeDetected) {
                return;
            }

            barcodeDetected = true;


            barcode = barcode.trim();

            console.log('BARCODE:', barcode);


            $('#barcode-result')
                .removeClass('d-none')
                .html(
                    '<strong>ნაპოვნია:</strong> ' + barcode
                );


            // ჩავწეროთ არსებულ code input-ში
            // $('#code').val(barcode);
            $('#users_filter input[type="search"]').val(barcode);

            // DataTable ფილტრი
            table.search(barcode).draw();


            notify(
                'success',
                'შტრიხკოდი: ' + barcode
            );


            await stopBarcodeScanner();


            setTimeout(function () {

                $('#barcodeScannerModal').modal('hide');

            }, 500);
        }
    </script>
    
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
        $(document).ready(function () {
            var categoryIds = [];
            table = $('#users').DataTable({
                processing: true,
                responsive: false,
                order: [[0, 'desc']],
                serverSide: true,
                language: {
                    url: "{{ __('table-language') }}"
                },
                ajax: {
                    url: "{{ route('admin.products.my.products.ajax') }}",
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
                   

                    {data: 'formatted_barcodes', name: 'barcode'},
                    {data: 'min_qty_input', name: 'title'},
                    {data: 'barcodes',visible:false, name: 'barcodes'},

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

        $(document.body).on('click', '.save-order-product', function(e) {
            e.preventDefault();

            const form = $(this).closest('form')[0];
            const formData = new FormData(form);

            // DEBUG - ნახე რეალურად რას აგზავნი
            for (let [key, value] of formData.entries()) {
                console.log(key, value);
            }

            $.ajax({
                url: '{{ route('admin.products.update.inventory.quantity.with.log') }}',
                type: 'POST',
                data: formData,

                success: function(data) {
                    console.log(data);

                    if (data.status == 1) {
                        Swal.fire({
                            title: 'წარმატებული!',
                            text: 'შეკვეთის პროდუქტი წარმატებით განახლდა!',
                            icon: 'success',
                            showCancelButton: false
                        }).then((result) => {
                            if (result.isConfirmed) {
                                location.reload();
                            }
                        });
                    } else {
                        Swal.fire(
                            'შეცდომა',
                            data.message ?? 'მონაცემების შენახვა ვერ მოხერხდა',
                            'warning'
                        );
                    }
                },

                error: function(xhr) {
                    console.log(xhr.responseText);

                    Swal.fire(
                        'შეცდომა',
                        'შენახვის დროს დაფიქსირდა შეცდომა',
                        'error'
                    );
                },

                cache: false,
                contentType: false,
                processData: false
            });
        });

        $(document).on('click', '.btn-save-qty', function (e) {
            e.preventDefault();

            let btn = $(this);
            let id = btn.data('id');

            // იმავე ბლოკში არსებული input
            let qty = btn.closest('.qty-wrapper').find('.qty-input').val();

            if (!qty) {
                notify('error', 'გთხოვთ მიუთითოთ რაოდენობა!');
                return;
            }

            Swal.fire({
                title: 'დადასტურება',
                html: 'ნამდვილად გსურთ რაოდენობის (<b>' + qty + '</b>) შენახვა?',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'დიახ, შენახვა',
                cancelButtonText: 'გაუქმება',
                reverseButtons: true
            }).then((result) => {

                if (!result.isConfirmed) {
                    return;
                }

                // ღილაკის დროებით გათიშვა
                btn.prop('disabled', true);

                $.ajax({
                    url: '{{ route("admin.products.update.inventory.quantity") }}',
                    type: 'POST',
                    data: {
                        _token: '{{ csrf_token() }}',
                        id: id,
                        qty: qty
                    },
                    success: function (response) {

                        if (response.status) {

                            notify(
                                'success',
                                '(' + response.barcode + ') წარმატებით შეინახა!'
                            );

                            reload();

                        } else {

                            notify('error', 'შეცდომა დაფიქსირდა!');
                        }
                    },
                    error: function () {

                        notify('error', 'სერვერთან კავშირის შეცდომა!');
                    },
                    complete: function () {

                        btn.prop('disabled', false);
                    }
                });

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
