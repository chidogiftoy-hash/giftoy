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
                            <a type="submit" href="{{ route('admin.tickets.create.admin') }}" class="btn btn-outline-primary waves-effect waves-light mb-2">
                                დამატება
                            </a>
                            @php
                            $labels = ['cancel'=>'გაუქმებული','pending'=>'მიმდინარე','preparing'=>'მუშავდება','done'=>'შესრულებული','completed'=>'დასრულებული'];
                            @endphp
                            @php
                                // 2026-12-15: ჩატიდან მოსული ობიექტის ფილტრი
                                $gmChat = preg_match('/^s\d+$/', (string) request('chat')) ? (string) request('chat') : null;
                                $gmChatName = null;
                                if ($gmChat) { try { $gmChatName = \App\Services\Chat\ChatAccess::for(auth()->user())->units()[$gmChat] ?? null; } catch (\Throwable $e) {} }
                                if (!$gmChatName) { $gmChat = null; }
                            @endphp
                            @if($gmChat)
                            <div class="alert alert-info d-flex align-items-center justify-content-between mb-2" style="gap:10px">
                                <span>ჩანს მხოლოდ ობიექტის საკითხები: <b>{{ $gmChatName }}</b></span>
                                <a href="{{ route('admin.tickets.index') }}" class="btn btn-sm btn-light">ყველას ნახვა ✕</a>
                            </div>
                            @endif
                            <div class="mb-3">
                            <div class="form-group col-md-12">
                                <strong>სტატუსი</strong>
                                <select class="form-control js-example-basic-multiple" multiple="multiple" id="status_id">
                                    <option value="">აირჩიეთ</option>
                                    @foreach($labels as $value => $text)
                                    @continue(currentUser()->hasRole('თანამშრომელი') && $value != 'pending' && $value != 'preparing')
                                        <option value="{{ $value }}" @selected($value == 'pending') @selected($value == 'preparing')>{{ $text }}</option>
                                    @endforeach
                                </select>
                            </div>
                            </div>
                            <table id="users" class="table table-bordered dt-responsive  nowrap w-100">
                                <thead>
                                <tr>
                                    <th scope="col">#</th>
                                    <th scope="col">გამგზავნი</th>
                                    <th scope="col">კომენტარი</th>
                                    <th scope="col">დასახელება</th>
                                    <th scope="col">თანამშრომელი</th>
                                    <th scope="col">სტატუსი</th>
                                    <th scope="col">თარიღი</th>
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
@include('admin.partials.ticket-column-filters')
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
    <script src="{{ asset('admin/libs/datatables.net-responsive-bs4/js/responsive.bootstrap4.min.js') }}"></script>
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
            @if(!currentUser()->hasRole('თანამშრომელი'))
            var orderStatuses = ['pending','preparing','show_user'];
            @else
            var orderStatuses = ['pending','preparing','show_user'];
            @endif
            table = $('#users').DataTable({
                initComplete: function () { window.installTicketFunnels(this.api(), {url: @json(route('admin.tickets.ajax')), token: @json(csrf_token())}); },
                processing: true,
                order: [[0, 'desc']],
                iDisplayLength: 50,
                serverSide: true,
                language: {
                    url: "{{ __('table-language') }}"
                },
                ajax: {
                    url: "{{ route('admin.tickets.ajax') }}",
                    type: 'POST',
                    data: function (d) {
                        d._token = '{{ csrf_token() }}'
                        d.status = orderStatuses
                        @if($gmChat) d.chat = @json($gmChat); @endif
                    }
                },
                columns: [
                    {data: 'id', name: 'id'},
                    {data: 'formatted_sender_user', name: 'formatted_sender_user', orderable:false},
                    {data: 'formatted_text', name: 'formatted_text', orderable:false},
                    {data: 'formatted_title', name: 'formatted_title', orderable:false},
                    {data: 'user_full_name', name: 'user_full_name', orderable:false},
                    {data: 'formatted_status', name: 'formatted_status', orderable:false},
                    {data: 'formatted_date', name: 'formatted_date', orderable:false},
                    {data: 'action', name: 'action',searchable:false,orderable:false},
                ],
                createdRow: function (row, data, index) {
                    $(row).find('[data-bs-toggle="tooltip"]').tooltip();
                    if(data.status === 'show_user')
                    {
                        $(row).attr("style", "background: #ff9c9c;cursor: pointer!important;")
                    }
                    if (data.priority == 'hard') {
                        $(row).attr(
                            "style",
                            "background:#FFF2BE; color:#8A6200; cursor:pointer!important; box-shadow: inset 8px 0 0 #FFBE00;"
                        );
                    }
                    else if (data.priority == 'medium') {
                        $(row).attr(
                            "style",
                            "background:#DDF8D8; color:#176B23; cursor:pointer!important; box-shadow: inset 8px 0 0 #00B83F;"
                        );
                    }
                    else if (data.priority == 'critical') {
                        $(row).attr(
                            "style",
                            "background:#FFDDE1; color:#B4232F; cursor:pointer!important; box-shadow: inset 8px 0 0 #F00018;"
                        );
                    }
                }
            });
            // Keep DataTables error reporting enabled.
            $('#status_id').on('change', function () {
                var selectedValues = $(this).val();
                orderStatuses = [];
                console.log(selectedValues)
                selectedValues.forEach(function(value) {
                    if (!orderStatuses.includes(value)) { // Avoid duplicates
                        orderStatuses.push(value);
                    }
                });
                table.draw();
            });
        });
        function reload() {
            table.ajax.reload();
        }
    </script>
@endpush
