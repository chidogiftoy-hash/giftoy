@extends('admin.layouts.app')
@push('css')
<link href="{{ asset('admin/libs/select2/css/select2.min.css') }}" rel="stylesheet">
<link href="{{ asset('admin/libs/datatables.net-bs4/css/dataTables.bootstrap4.min.css') }}" rel="stylesheet">
@endpush
@section('content')
<div class="page-content"><div class="container-fluid">
<h4 class="mb-4">საკითხის ტიპები</h4>
@if($message = Session::get('success'))<div class="alert alert-success">{{ $message }}</div>@endif
<div class="card"><div class="card-body"><div class="table-responsive">
<table id="ticket-subjects" class="table table-bordered w-100">
<thead><tr><th>#</th><th>დასახელება</th><th>პასუხისმგებელი თანამშრომლები</th><th>მოქმედება</th></tr></thead><tbody></tbody>
</table>
</div></div></div></div></div>
@endsection
@push('js')
<script src="{{ asset('admin/libs/datatables.net/js/jquery.dataTables.min.js') }}"></script>
<script src="{{ asset('admin/libs/datatables.net-bs4/js/dataTables.bootstrap4.min.js') }}"></script>
<script src="{{ asset('admin/libs/select2/js/select2.min.js') }}"></script>
@include('admin.partials.ticket-column-filters')
<script>
$(function(){
    $('#ticket-subjects').DataTable({
        processing:true,serverSide:true,pageLength:50,order:[[0,'desc']],
        language:{url:@json(__('table-language'))},
        ajax:{url:@json(route('admin.settings.ticket_subjects.index')),data:function(d){d.filters_data=1;}},
        columns:[{data:'id',name:'id'},{data:'title',name:'title'},{data:'assigned_users',name:'assigned_users',orderable:false},{data:'action',searchable:false,orderable:false}],
        initComplete:function(){window.installTicketFunnels(this.api(), {url:@json(route('admin.settings.ticket_subjects.index')),method:'GET',token:@json(csrf_token())});}
    });
});
</script>
@endpush
