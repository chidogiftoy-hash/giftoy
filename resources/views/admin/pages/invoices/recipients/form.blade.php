@extends('admin.layouts.app')
@section('title', $recipient->exists ? 'მიმღების რედაქტირება' : 'ახალი მიმღები')
@section('content')
<div class="page-content">
    <div class="container-fluid">
        @include('admin.pages.invoices.partials.nav', ['title' => $recipient->exists ? 'მიმღები: ' . $recipient->name : 'ახალი მიმღები კომპანია'])

        <div class="card"><div class="card-body">
            <form method="POST" action="{{ $recipient->exists ? route('admin.invoices.recipients.update', $recipient) : route('admin.invoices.recipients.store') }}">
                @csrf
                @if ($recipient->exists) @method('PUT') @endif
                @if (request('return') === 'invoice')<input type="hidden" name="return_to_invoice" value="1">@endif

                <div class="row g-3">
                    <div class="col-md-8"><label class="form-label">დასახელება *</label>
                        <input name="name" class="form-control" required maxlength="255" value="{{ old('name', $recipient->name) }}" placeholder="შპს „კლიენტი“"></div>
                    <div class="col-md-4"><label class="form-label">საიდენტიფიკაციო კოდი</label>
                        <input name="identification_code" class="form-control" maxlength="32" value="{{ old('identification_code', $recipient->identification_code) }}"></div>
                    <div class="col-md-6"><label class="form-label">იურიდიული მისამართი</label>
                        <input name="legal_address" class="form-control" maxlength="255" value="{{ old('legal_address', $recipient->legal_address) }}"></div>
                    <div class="col-md-6"><label class="form-label">ფაქტობრივი მისამართი</label>
                        <input name="actual_address" class="form-control" maxlength="255" value="{{ old('actual_address', $recipient->actual_address) }}"></div>
                    <div class="col-md-4"><label class="form-label">საკონტაქტო პირი</label>
                        <input name="contact_person" class="form-control" maxlength="255" value="{{ old('contact_person', $recipient->contact_person) }}"></div>
                    <div class="col-md-4"><label class="form-label">ტელეფონი</label>
                        <input name="phone" class="form-control" maxlength="64" value="{{ old('phone', $recipient->phone) }}"></div>
                    <div class="col-md-4"><label class="form-label">ელფოსტა</label>
                        <input name="email" type="email" class="form-control" maxlength="255" value="{{ old('email', $recipient->email) }}"></div>
                    <div class="col-12"><label class="form-label">შენიშვნა (შიდა, ინვოისზე არ ჩანს)</label>
                        <textarea name="note" class="form-control" rows="2" maxlength="2000">{{ old('note', $recipient->note) }}</textarea></div>
                </div>

                <div class="mt-4 d-flex gap-2">
                    <button class="btn btn-primary"><i class="bx bx-save me-1"></i>შენახვა</button>
                    <a href="{{ request('return') === 'invoice' ? route('admin.invoices.create') : route('admin.invoices.recipients.index') }}" class="btn btn-light">გაუქმება</a>
                </div>
            </form>
        </div></div>
    </div>
</div>
@endsection
