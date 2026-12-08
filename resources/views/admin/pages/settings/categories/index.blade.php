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
        .category-list .category-tools { display: flex; align-items: center; gap: .75rem; margin-bottom: 1rem; }
        .category-tools .dataTables_filter { flex: 1; min-width: 0; max-width: 36rem; }
        .category-tools label { display: block; margin: 0; }
        .category-list .category-tools input, .category-list .category-tools select { width: 100%; min-height: 44px; margin: 0; }
        .category-list .category-tools select { width: 5rem; }
        .category-list #users { border-collapse: collapse; margin: 0; }
        .category-list #users th, .category-list #users td { padding: .75rem; vertical-align: middle; }
        .category-list #users td { border-bottom: 1px solid var(--bs-border-color, #dedce2); }
        .category-list #users td:nth-child(2) { font-size: 1.25rem; line-height: 1.4; font-weight: 600; white-space: normal; overflow-wrap: anywhere; }
        .category-list #users th:last-child, .category-list #users td:nth-child(3) { text-align: right; }
        .category-actions { display: inline-flex; flex-wrap: wrap; justify-content: flex-end; gap: .375rem; }
        .category-list .category-actions .btn { display: inline-grid; place-items: center; min-width: 44px; min-height: 44px; margin: 0; padding: .5rem; }
        .category-list .category-actions .btn:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
        @media (max-width: 640px) {
            .category-list .card-body { padding: .75rem; }
            .category-list #users thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
            .category-list #users thead:focus-within { position: static; width: auto; height: auto; clip-path: none; }
            .category-list #users, .category-list #users tbody { display: block; }
            .category-list #users tbody tr { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: .2rem .5rem; align-items: center; padding: .75rem 0; border-bottom: 1px solid var(--bs-border-color, #dedce2); }
            .category-list #users tbody td { padding: 0; border: 0; }
            .category-list #users td:first-child { grid-area: 2 / 1; font-size: .9375rem; line-height: 1.35; opacity: .8; }
            .category-list #users td:first-child:not([colspan])::before { content: '#'; }
            .category-list #users td:nth-child(2) { grid-area: 1 / 1; font-size: 1.3125rem; }
            .category-list #users td:nth-child(3) { grid-area: 1 / 2 / span 2; max-width: 8.8rem; }
            .category-list #users td[colspan] { grid-column: 1 / -1; text-align: center; }
        }
    </style>
@endpush
@section('content')

    <div class="page-content category-list">
        <div class="container-fluid">

            <!-- start page title -->
            <div class="row">
                <div class="col-12">
                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 class="mb-sm-0 font-size-18">კატეგორიები</h4>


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
                            <table id="users" class="table w-100">
                                <thead>
                                <tr>
                                    <th scope="col">#</th>
                                    <th scope="col">კატეგორია</th>
                                    {{--                                    <th scope="col">კოდი</th>--}}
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

    <div class="modal fade" id="setter_flight" tabindex="-1" role="dialog" aria-labelledby="checkerModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered" role="document">
            <div class="modal-content">
                <div class="modal-body">
                    <div class="col-xl-12 col-sm-12 col-md-12">
                        <div class="form-group">
                            <label class="form-label text-dark">აირჩიეთ თარიღი</label>
                            <input type="datetime-local" class="form-control" name="order_time" id="order_time">
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-primary" data-dismiss="modal">ჩახურვა</button>
                    <button type="button" class="btn btn-secondary" id="save_time">არჩევა</button>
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
        let table;
        let save_method;
        $(document).ready(function () {

            table = $('#users').DataTable({
                processing: true,
                responsive: false,
                autoWidth: false,
                dom: '<"category-tools"fl>rtip',
                initComplete: function () {
                    const wrapper = this.api().table().container();
                    $(wrapper).find('input[type="search"]').attr({'aria-label': 'კატეგორიის ძიება', placeholder: 'ძიება…'});
                    $(wrapper).find('.dataTables_length select').attr('aria-label', 'ჩანაწერები გვერდზე');
                },
                order: [[0, 'desc']],
                serverSide: true,
                iDisplayLength: 100,
                language: {
                    url: "{{ __('table-language') }}",
                    search: '_INPUT_',
                    lengthMenu: '_MENU_'
                },
                ajax: {
                    url: "{{ route('admin.settings.categories.ajax') }}",
                    type: 'POST',
                    data: function (d) {
                        d._token = '{{ csrf_token() }}'
                        d.status = $('#status1').val(),
                            d.category_id = $('#category_id').val(),
                            d.sub_category_id = $('#sub_category_id').val()
                    }
                },
                columns: [
                    {data: 'formatted_id', name: 'id'},
                    {data: 'title', name: 'title'},
                    // {data: 'barcode', name: 'barcode'},
                    // {data: 'real_estate_title', name: 'real_estate_type',searchable:false},
                    // {data: 'name', name: 'name',searchable:false},
                    {data: 'action', name: 'action', searchable: false, orderable: false},

                ],createdRow: function (row, data, index) {
                    const actions = row.cells[2];
                    $(actions).wrapInner('<span class="category-actions"></span>');
                    $(actions).find('a').each(function () {
                        this.setAttribute('aria-label', this.title || 'კატეგორიის რედაქტირება');
                    });
                    $(row).find('[data-bs-toggle="tooltip"]').tooltip();
                }
            });
            $.fn.dataTable.ext.errMode = 'none';

            $('#category_id').on('change', function () {
                table.draw();
            });
            $('#sub_category_id').on('change', function () {
                table.draw();
            });

            $(document.body).on('click', '.sub-categories', function () {
                let id = $(this).data('id');
                $('#modal_form').modal('show'); // show bootstrap modal when complete loaded
                $(".htmlDisplay").html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');

                $.ajax({
                    url: "{{ route('admin.settings.categories.sub.ajax') }}",
                    method: "POST",
                    data: {
                        _token: '{{ csrf_token() }}',
                        'id': id,
                    },
                    success: function (msg) {
                        if (msg.status == 0) {
                            $('#modal_label').text(msg.title)
                            $('.htmlDisplay').html(msg.html);
                            $('#vacation-days-form')[0].reset(); // reset form on modals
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
            })

            $(document.body).on('click', '.category_sale', function () {
                var id = $(this).data('id');
                $('#modal_form').modal('show'); // show bootstrap modal when complete loaded
                $(".htmlDisplay").html('<h3 align=center class=text-warning><i class="fa fa-spinner fa-spin" style="font-size:24px"></i> დაელოდეთ...</h3>');
                $("#ModalTaskLabel").html('');
                $('#SaveProfile').hide();
                $.ajax({
                    url: "{{ route('admin.settings.categories.category.sale.render') }}",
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

            $(document.body).on('click', '.save-btn', function () {
                let form = $('#category_sale_form').serialize();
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

            $(document.body).on('click', '#save-sub-category', function(){
                var form = $('#sub-category-form')[0];
                var formData = new FormData(form);
                userId = $(this).data('id');
                let route = "{{ route('admin.settings.categories.sub_category.save') }}"
                $.ajax({
                    url: route,
                    type: 'POST',
                    data: formData,
                    success: function (data)
                    {
                        $(this).html('შენახვა');
                        $(this).prop('disabled', false);
                        if (data.status == 1){
                            Swal.fire('@lang('successful')!','ქვეკატეგორია წარმატებით დაემატა','success');
                            $('#modal_form').modal('hide');
                            reload()
                        }
                        // console.log($(this).html())
                        $('.htmlVacationDays').html(data.html)
                    },
                    cache: false,
                    contentType: false,
                    processData: false
                });
            });

        });

        function showMainCategory(id) {
            Swal.fire({
                title: 'ნამდვილად გსურთ კატეგორიის მთავარზე გამოჩენის შეცვლა?',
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
                            url: "{{ route('admin.settings.categories.show.main') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: {
                                '_token': '{{ csrf_token() }}',
                                'id': id
                            },
                        })
                            .done(function (response) {
                                if (response.status === 1) {
                                    Swal.fire('წარმატებული','კატეგორია წარმატებით წაიშალა','success');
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

        function reload() {
            table.ajax.reload();
        }


        function deleteCategory(id) {
            Swal.fire({
                title: 'ნამდვილად გსურთ კატეგორიის წაშლა?',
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
                            url: "{{ route('admin.settings.categories.delete') }}",
                            type: "POST",
                            dataType: "JSON",
                            data: {
                                '_token': '{{ csrf_token() }}',
                                'id': id
                            },
                        })
                            .done(function (response) {
                                if (response.status === 1) {
                                    Swal.fire('წარმატებული','კატეგორია წარმატებით წაიშალა','success');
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

    <script>
        $(document).ready(function () {
            $('.js-example-basic-multiple').select2();

        });
    </script>
@endpush