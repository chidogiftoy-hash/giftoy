@extends('admin.layouts.app')
@section('title', 'ინვოისი ' . $invoice->number)
@section('content')
    @php
        $sym = $invoice->currencySymbol();
        $r = $invoice->recipient_snapshot ?? [];
        $s = $invoice->sender_snapshot ?? [];
    @endphp
    <div class="page-content">
        <div class="container-fluid">
            @include('admin.pages.invoices.partials.nav', ['title' => 'ინვოისი ' . $invoice->number])

            <div class="row">
                <div class="col-xl-4">
                    <div class="card"><div class="card-body">
                            <div class="d-flex justify-content-between align-items-start mb-3">
                                <div>
                                    <h4 class="mb-1">{{ $invoice->number }}</h4>
                                    <span class="badge bg-{{ $invoice->statusBadge() }} font-size-12">{{ $invoice->statusLabel() }}</span>
                                    @if ($invoice->isOverdue())<span class="badge bg-danger font-size-12">ვადაგადაცილებული</span>@endif
                                </div>
                                <div class="text-end">
                                    <div class="text-muted small">სულ გადასახდელი</div>
                                    <h4 class="mb-0">{{ number_format($invoice->total, 2, '.', ' ') }} {{ $sym }}</h4>
                                </div>
                            </div>

                            <table class="table table-sm mb-3">
                                <tr><td class="text-muted">გამგზავნი</td><td>{{ $s['name'] ?? '' }}</td></tr>
                                <tr><td class="text-muted">მიმღები</td><td>{{ $r['name'] ?? '' }}<div class="small text-muted">{{ $r['identification_code'] ?? '' }}</div></td></tr>
                                <tr><td class="text-muted">გამოწერა</td><td>{{ $invoice->issue_date?->format('d.m.Y') }}</td></tr>
                                <tr><td class="text-muted">გადახდის ვადა</td><td>{{ $invoice->due_date?->format('d.m.Y') ?: '—' }}</td></tr>
                                <tr><td class="text-muted">დღგ-ს გარეშე</td><td>{{ number_format($invoice->subtotal, 2, '.', ' ') }} {{ $sym }}</td></tr>
                                <tr><td class="text-muted">დღგ {{ (float) $invoice->vat_rate > 0 ? rtrim(rtrim((string) $invoice->vat_rate, '0'), '.') . '%' : '' }}</td><td>{{ number_format($invoice->vat_amount, 2, '.', ' ') }} {{ $sym }}</td></tr>
                                @if ($invoice->paid_at)<tr><td class="text-muted">გადახდილია</td><td>{{ $invoice->paid_at->format('d.m.Y H:i') }}</td></tr>@endif
                                <tr><td class="text-muted">შექმნა</td><td class="small">{{ $invoice->created_at?->format('d.m.Y H:i') }} · {{ $invoice->creator?->name }}</td></tr>
                            </table>
                            <p class="small text-muted mb-3"><em>{{ $words }}</em></p>

                            <div class="d-grid gap-2">
                                <a href="{{ route('admin.invoices.pdf', ['invoice' => $invoice, 'download' => 1]) }}" class="btn btn-primary"><i class="bx bx-download me-1"></i>PDF ჩამოტვირთვა</a>
                                <a href="{{ route('admin.invoices.pdf', $invoice) }}" target="_blank" class="btn btn-outline-primary"><i class="bx bx-printer me-1"></i>გახსნა / ბეჭდვა</a>
                                @if ($invoice->isEditable())
                                    <a href="{{ route('admin.invoices.edit', $invoice) }}" class="btn btn-outline-secondary"><i class="bx bx-edit me-1"></i>რედაქტირება</a>
                                @endif
                                <a href="{{ route('admin.invoices.create', ['duplicate' => $invoice->id]) }}" class="btn btn-outline-info"><i class="bx bx-copy me-1"></i>დუბლირება</a>
                            </div>

                            <hr>
                            <div class="d-flex flex-wrap gap-2">
                                @php
                                    $moves = [
                                        'draft' => ['issued' => ['გაგზავნილად მონიშვნა', 'primary'], 'cancelled' => ['გაუქმება', 'danger']],
                                        'issued' => ['paid' => ['გადახდილად მონიშვნა', 'success'], 'draft' => ['მონახაზში დაბრუნება', 'secondary'], 'cancelled' => ['გაუქმება', 'danger']],
                                        'paid' => ['issued' => ['გადახდის გაუქმება', 'warning']],
                                        'cancelled' => ['draft' => ['აღდგენა მონახაზად', 'secondary']],
                                    ][$invoice->status] ?? [];
                                @endphp
                                @foreach ($moves as $to => [$label, $color])
                                    <form method="POST" action="{{ route('admin.invoices.status', $invoice) }}" class="js-confirm" data-confirm="{{ $label }}?">
                                        @csrf
                                        <input type="hidden" name="status" value="{{ $to }}">
                                        <button class="btn btn-sm btn-outline-{{ $color }}">{{ $label }}</button>
                                    </form>
                                @endforeach
                                @if ($invoice->status === 'draft')
                                    <form method="POST" action="{{ route('admin.invoices.destroy', $invoice) }}" class="js-confirm ms-auto" data-confirm="წაიშალოს მონახაზი {{ $invoice->number }}?">
                                        @csrf @method('DELETE')
                                        <button class="btn btn-sm btn-danger"><i class="bx bx-trash"></i></button>
                                    </form>
                                @endif
                            </div>
                        </div></div>
                </div>

                <div class="col-xl-8">
                    <div class="card"><div class="card-body p-2">
                            <iframe src="{{ route('admin.invoices.pdf', $invoice) }}#view=FitH" title="ინვოისი" style="width:100%;height:calc(100vh - 210px);min-height:600px;border:0;border-radius:8px"></iframe>
                        </div></div>
                </div>
            </div>
        </div>
    </div>
@endsection
@include('admin.pages.invoices.partials.confirm')