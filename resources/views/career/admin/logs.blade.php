@extends('career.partials.admin-start')
@section('career-title','ქმედებების ისტორია')
@section('career-body')<div class="gc-panel gc-table-panel"><div class="gc-table-wrap"><table class="gc-table"><thead><tr><th>დრო</th><th>მოქმედება</th><th>დეტალები</th><th>თანამშრომლის ID</th></tr></thead><tbody>@forelse($rows as $r)<tr><td>{{ $r->created_at }}</td><td><strong>{{ $r->action }}</strong></td><td>{{ $r->detail }}</td><td>{{ $r->user_id??'საჯარო განაცხადი' }}</td></tr>@empty<tr><td colspan="4">ისტორია ცარიელია</td></tr>@endforelse</tbody></table></div></div>@endsection
