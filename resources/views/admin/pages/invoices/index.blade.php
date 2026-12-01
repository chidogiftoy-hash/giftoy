@extends('admin.layouts.app')
@section('title', 'ინვოისები')
@section('content')
<div class="page-content">
    <div class="container-fluid">
        @include('admin.pages.invoices.partials.nav', ['title' => 'ინვოისები'])

        @if ($totals->count())
            <div class="row">
                @foreach ($totals as $t)
                    @php($sym = config('invoices.currencies.' . $t->currency . '.symbol', $t->currency))
                    <div class="col-md-4 col-xl-3">
                        <div class="card mini-stats-wid"><div class="card-body">
                            <p class="text-muted fw-medium mb-1">სულ ({{ $t->currency }})</p>
                            <h4 class="mb-1">{{ number_format($t->total, 2, '.', ' ') }} {{ $sym }}</h4>
                            <div class="small"><span class="text-success">გადახდილი {{ number_format($t->paid, 2, '.', ' ') }}</span> · <span class="text-warning">დარჩენილი {{ number_format($t->total - $t->paid, 2, '.', ' ') }}</span></div>
                        </div></div>
                    </div>
                @endforeach
            </div>
        @endif

        <div class="card">
            <div class="card-body">
                <form method="GET" class="row g-2 align-items-end mb-3">
                    <div class="col-md-3"><label class="form-label small mb-1">ძიება</label>
                        <input type="search" name="q" value="{{ request('q') }}" class="form-control" placeholder="ნომერი, მიმღები, ს/კ"></div>
                    <div class="col-md-2"><label class="form-label small mb-1">სტატუსი</label>
                        <select name="status" class="form-select"><option value="">ყველა</option>
                            @foreach (\App\Models\Invoice::STATUSES as $k => $v)<option value="{{ $k }}" @selected(request('status') === $k)>{{ $v }}</option>@endforeach
                            <option value="overdue" @selected(request('status') === 'overdue')>ვადაგადაცილებული</option>
                        </select></div>
                    <div class="col-md-2"><label class="form-label small mb-1">გამგზავნი</label>
                        <select name="sender_id" class="form-select"><option value="">ყველა</option>
                            @foreach ($senders as $s)<option value="{{ $s->id }}" @selected((string) request('sender_id') === (string) $s->id)>{{ $s->name }}</option>@endforeach
                        </select></div>
                    <div class="col-md-2"><label class="form-label small mb-1">დან</label><input type="date" name="from" value="{{ request('from') }}" class="form-control"></div>
                    <div class="col-md-2"><label class="form-label small mb-1">მდე</label><input type="date" name="to" value="{{ request('to') }}" class="form-control"></div>
                    <div class="col-md-1 d-grid"><button class="btn btn-outline-secondary"><i class="bx bx-filter-alt"></i></button></div>
                    @if (request('recipient_id'))<input type="hidden" name="recipient_id" value="{{ request('recipient_id') }}">@endif
                </form>

                <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="text-muted small">ნაპოვნია: {{ $invoices->total() }}</span>
                    <a href="{{ route('admin.invoices.create') }}" class="btn btn-primary"><i class="bx bx-plus me-1"></i>ახალი ინვოისი</a>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0">
                        <thead class="table-light">
                        <tr><th>ნომერი</th><th>თარიღი</th><th>მიმღები</th><th>გამგზავნი</th><th class="text-end">თანხა</th><th>ვადა</th><th>სტატუსი</th><th class="text-end"></th></tr>
                        </thead>
                        <tbody>
                        @forelse ($invoices as $invoice)
                            <tr>
                                <td><a href="{{ route('admin.invoices.show', $invoice) }}" class="fw-semibold">{{ $invoice->number }}</a></td>
                                <td>{{ $invoice->issue_date?->format('d.m.Y') }}</td>
                                <td>{{ $invoice->recipient_snapshot['name'] ?? $invoice->recipient?->name }}<div class="text-muted small">{{ $invoice->recipient_snapshot['identification_code'] ?? '' }}</div></td>
                                <td class="small">{{ $invoice->sender_snapshot['name'] ?? $invoice->sender?->name }}</td>
                                <td class="text-end text-nowrap fw-semibold">{{ number_format($invoice->total, 2, '.', ' ') }} {{ $invoice->currencySymbol() }}</td>
                                <td class="{{ $invoice->isOverdue() ? 'text-danger fw-semibold' : '' }}">{{ $invoice->due_date?->format('d.m.Y') }}</td>
                                <td><span class="badge bg-{{ $invoice->statusBadge() }}">{{ $invoice->statusLabel() }}</span>@if ($invoice->isOverdue()) <span class="badge bg-danger">ვადაგადაცილებული</span>@endif</td>
                                <td class="text-end text-nowrap">
                                    <a href="{{ route('admin.invoices.pdf', $invoice) }}" target="_blank" class="btn btn-sm btn-outline-secondary" title="PDF"><i class="bx bxs-file-pdf"></i></a>
                                    @if ($invoice->isEditable())<a href="{{ route('admin.invoices.edit', $invoice) }}" class="btn btn-sm btn-outline-primary" title="რედაქტირება"><i class="bx bx-edit"></i></a>@endif
                                    <a href="{{ route('admin.invoices.create', ['duplicate' => $invoice->id]) }}" class="btn btn-sm btn-outline-info" title="დუბლირება"><i class="bx bx-copy"></i></a>
                                </td>
                            </tr>
                        @empty
                            <tr><td colspan="8" class="text-center text-muted py-4">ინვოისი ჯერ არ არის.</td></tr>
                        @endforelse
                        </tbody>
                    </table>
                </div>
                <div class="mt-3">{{ $invoices->links() }}</div>
            </div>
        </div>
    </div>
</div>
@endsection
