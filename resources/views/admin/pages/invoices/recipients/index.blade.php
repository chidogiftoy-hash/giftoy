@extends('admin.layouts.app')
@section('title', 'ინვოისის მიმღებები')
@section('content')
<div class="page-content">
    <div class="container-fluid">
        @include('admin.pages.invoices.partials.nav', ['title' => 'მიმღები კომპანიები'])

        <div class="card">
            <div class="card-body">
                <div class="d-flex flex-wrap gap-2 justify-content-between mb-3">
                    <form method="GET" class="d-flex gap-2">
                        <input type="search" name="q" value="{{ request('q') }}" class="form-control" placeholder="დასახელება, ს/კ ან საკონტაქტო პირი">
                        <button class="btn btn-outline-secondary"><i class="bx bx-search"></i></button>
                    </form>
                    <a href="{{ route('admin.invoices.recipients.create') }}" class="btn btn-primary"><i class="bx bx-plus me-1"></i>ახალი მიმღები</a>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0">
                        <thead class="table-light">
                        <tr><th>კომპანია</th><th>ს/კ</th><th>საკონტაქტო</th><th class="text-center">ინვოისები</th><th class="text-end"></th></tr>
                        </thead>
                        <tbody>
                        @forelse ($recipients as $recipient)
                            <tr>
                                <td><strong>{{ $recipient->name }}</strong><div class="text-muted small">{{ $recipient->legal_address }}</div></td>
                                <td>{{ $recipient->identification_code }}</td>
                                <td class="small">{{ $recipient->contact_person }}<div class="text-muted">{{ $recipient->phone }} {{ $recipient->email }}</div></td>
                                <td class="text-center"><a href="{{ route('admin.invoices.index', ['recipient_id' => $recipient->id]) }}">{{ $recipient->invoices_count }}</a></td>
                                <td class="text-end text-nowrap">
                                    <a href="{{ route('admin.invoices.create', ['recipient_id' => $recipient->id]) }}" class="btn btn-sm btn-outline-success" title="ინვოისის გამოწერა"><i class="bx bx-receipt"></i></a>
                                    <a href="{{ route('admin.invoices.recipients.edit', $recipient) }}" class="btn btn-sm btn-outline-primary"><i class="bx bx-edit"></i></a>
                                    <form action="{{ route('admin.invoices.recipients.destroy', $recipient) }}" method="POST" class="d-inline js-confirm" data-confirm="წაიშალოს მიმღები „{{ $recipient->name }}“? უკვე გამოწერილი ინვოისები უცვლელი დარჩება.">
                                        @csrf @method('DELETE')
                                        <button class="btn btn-sm btn-outline-danger"><i class="bx bx-trash"></i></button>
                                    </form>
                                </td>
                            </tr>
                        @empty
                            <tr><td colspan="5" class="text-center text-muted py-4">მიმღები კომპანია ჯერ არ არის.</td></tr>
                        @endforelse
                        </tbody>
                    </table>
                </div>
                <div class="mt-3">{{ $recipients->links() }}</div>
            </div>
        </div>
    </div>
</div>
@endsection
@include('admin.pages.invoices.partials.confirm')
