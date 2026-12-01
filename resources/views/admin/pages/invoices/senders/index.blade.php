@extends('admin.layouts.app')
@section('title', 'ინვოისის გამგზავნები')
@section('content')
<div class="page-content">
    <div class="container-fluid">
        @include('admin.pages.invoices.partials.nav', ['title' => 'ინვოისის გამგზავნები'])

        <div class="card">
            <div class="card-body">
                <div class="d-flex flex-wrap gap-2 justify-content-between mb-3">
                    <form method="GET" class="d-flex gap-2">
                        <input type="search" name="q" value="{{ request('q') }}" class="form-control" placeholder="დასახელება ან ს/კ">
                        <button class="btn btn-outline-secondary"><i class="bx bx-search"></i></button>
                    </form>
                    <a href="{{ route('admin.invoices.senders.create') }}" class="btn btn-primary"><i class="bx bx-plus me-1"></i>ახალი გამგზავნი</a>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0">
                        <thead class="table-light">
                        <tr><th>კომპანია</th><th>ს/კ</th><th>პრეფიქსი</th><th>საბანკო ანგარიში</th><th class="text-center">ინვოისები</th><th class="text-end"></th></tr>
                        </thead>
                        <tbody>
                        @forelse ($senders as $sender)
                            <tr>
                                <td>
                                    <div class="d-flex align-items-center gap-2">
                                        @if ($sender->logoUrl())<img src="{{ $sender->logoUrl() }}" alt="" style="height:32px;max-width:80px;object-fit:contain">@endif
                                        <div>
                                            <strong>{{ $sender->name }}</strong>
                                            @if ($sender->is_default)<span class="badge bg-success ms-1">ნაგულისხმევი</span>@endif
                                            <div class="text-muted small">{{ $sender->legal_address }}</div>
                                        </div>
                                    </div>
                                </td>
                                <td>{{ $sender->identification_code }}</td>
                                <td><code>{{ $sender->invoice_prefix }}</code></td>
                                <td class="small">
                                    @foreach ($sender->bank_accounts ?? [] as $acc)
                                        <div>{{ $acc['bank'] ?? '' }} · <span class="font-monospace">{{ $acc['iban'] ?? '' }}</span></div>
                                    @endforeach
                                </td>
                                <td class="text-center">{{ $sender->invoices_count }}</td>
                                <td class="text-end text-nowrap">
                                    <a href="{{ route('admin.invoices.senders.edit', $sender) }}" class="btn btn-sm btn-outline-primary"><i class="bx bx-edit"></i></a>
                                    <form action="{{ route('admin.invoices.senders.destroy', $sender) }}" method="POST" class="d-inline js-confirm" data-confirm="წაიშალოს გამგზავნი „{{ $sender->name }}“? უკვე გამოწერილი ინვოისები უცვლელი დარჩება.">
                                        @csrf @method('DELETE')
                                        <button class="btn btn-sm btn-outline-danger"><i class="bx bx-trash"></i></button>
                                    </form>
                                </td>
                            </tr>
                        @empty
                            <tr><td colspan="6" class="text-center text-muted py-4">გამგზავნი ჯერ არ არის. დაამატეთ თქვენი კომპანია.</td></tr>
                        @endforelse
                        </tbody>
                    </table>
                </div>
                <div class="mt-3">{{ $senders->links() }}</div>
            </div>
        </div>
    </div>
</div>
@endsection
@include('admin.pages.invoices.partials.confirm')
