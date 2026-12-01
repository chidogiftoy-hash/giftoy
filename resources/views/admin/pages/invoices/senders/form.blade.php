@extends('admin.layouts.app')
@section('title', $sender->exists ? 'გამგზავნის რედაქტირება' : 'ახალი გამგზავნი')
@section('content')
@php($accounts = old('bank_accounts', $sender->bank_accounts ?: [['bank' => '', 'swift' => '', 'iban' => '', 'currency' => 'GEL']]))
<div class="page-content">
    <div class="container-fluid">
        @include('admin.pages.invoices.partials.nav', ['title' => $sender->exists ? 'გამგზავნი: ' . $sender->name : 'ახალი გამგზავნი'])

        <form method="POST" enctype="multipart/form-data"
              action="{{ $sender->exists ? route('admin.invoices.senders.update', $sender) : route('admin.invoices.senders.store') }}">
            @csrf
            @if ($sender->exists) @method('PUT') @endif

            <div class="row">
                <div class="col-lg-8">
                    <div class="card"><div class="card-body">
                        <h5 class="card-title mb-3">კომპანიის მონაცემები</h5>
                        <div class="row g-3">
                            <div class="col-md-8"><label class="form-label">დასახელება *</label>
                                <input name="name" class="form-control" required maxlength="255" value="{{ old('name', $sender->name) }}" placeholder="შპს „გიფთოი“"></div>
                            <div class="col-md-4"><label class="form-label">საიდენტიფიკაციო კოდი</label>
                                <input name="identification_code" class="form-control" maxlength="32" value="{{ old('identification_code', $sender->identification_code) }}"></div>
                            <div class="col-md-6"><label class="form-label">იურიდიული მისამართი</label>
                                <input name="legal_address" class="form-control" maxlength="255" value="{{ old('legal_address', $sender->legal_address) }}"></div>
                            <div class="col-md-6"><label class="form-label">ფაქტობრივი მისამართი</label>
                                <input name="actual_address" class="form-control" maxlength="255" value="{{ old('actual_address', $sender->actual_address) }}"></div>
                            <div class="col-md-4"><label class="form-label">ტელეფონი</label>
                                <input name="phone" class="form-control" maxlength="64" value="{{ old('phone', $sender->phone) }}"></div>
                            <div class="col-md-4"><label class="form-label">ელფოსტა</label>
                                <input name="email" type="email" class="form-control" maxlength="255" value="{{ old('email', $sender->email) }}"></div>
                            <div class="col-md-4"><label class="form-label">ვებგვერდი</label>
                                <input name="website" class="form-control" maxlength="255" value="{{ old('website', $sender->website) }}"></div>
                            <div class="col-md-6"><label class="form-label">ხელმომწერი (დირექტორი)</label>
                                <input name="director" class="form-control" maxlength="255" value="{{ old('director', $sender->director) }}"></div>
                            <div class="col-md-3"><label class="form-label">ნომრის პრეფიქსი *</label>
                                <input name="invoice_prefix" class="form-control text-uppercase" required maxlength="16" pattern="[A-Za-z0-9\-]+" value="{{ old('invoice_prefix', $sender->invoice_prefix) }}">
                                <div class="form-text">მაგ. GT → GT-{{ now()->year }}-0001</div></div>
                            <div class="col-md-3 d-flex flex-column justify-content-center gap-2 pt-3">
                                <div class="form-check"><input class="form-check-input" type="checkbox" name="vat_payer" value="1" id="vat_payer" @checked(old('vat_payer', $sender->vat_payer))><label class="form-check-label" for="vat_payer">დღგ-ს გადამხდელი</label></div>
                                <div class="form-check"><input class="form-check-input" type="checkbox" name="is_default" value="1" id="is_default" @checked(old('is_default', $sender->is_default))><label class="form-check-label" for="is_default">ნაგულისხმევი</label></div>
                            </div>
                        </div>
                    </div></div>

                    <div class="card"><div class="card-body">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <h5 class="card-title mb-0">საბანკო ანგარიშები</h5>
                            <button type="button" class="btn btn-sm btn-outline-primary" id="addAccount"><i class="bx bx-plus"></i> ანგარიში</button>
                        </div>
                        <div id="accounts">
                            @foreach ($accounts as $i => $acc)
                                <div class="row g-2 mb-2 account-row">
                                    <div class="col-md-3"><input class="form-control" name="bank_accounts[{{ $i }}][bank]" placeholder="ბანკი" value="{{ $acc['bank'] ?? '' }}"></div>
                                    <div class="col-md-2"><input class="form-control" name="bank_accounts[{{ $i }}][swift]" placeholder="SWIFT / კოდი" value="{{ $acc['swift'] ?? '' }}"></div>
                                    <div class="col-md-4"><input class="form-control font-monospace" name="bank_accounts[{{ $i }}][iban]" placeholder="GE00TB0000000000000000" value="{{ $acc['iban'] ?? '' }}"></div>
                                    <div class="col-md-2"><select class="form-select" name="bank_accounts[{{ $i }}][currency]">
                                        @foreach (array_keys(config('invoices.currencies')) as $cur)<option value="{{ $cur }}" @selected(($acc['currency'] ?? 'GEL') === $cur)>{{ $cur }}</option>@endforeach
                                    </select></div>
                                    <div class="col-md-1"><button type="button" class="btn btn-outline-danger w-100 remove-account"><i class="bx bx-x"></i></button></div>
                                </div>
                            @endforeach
                        </div>
                    </div></div>

                    <div class="card"><div class="card-body">
                        <label class="form-label">ინვოისის ქვედა ტექსტი</label>
                        <textarea name="footer_note" class="form-control" rows="3" maxlength="2000" placeholder="მაგ. გთხოვთ, დანიშნულებაში მიუთითოთ ინვოისის ნომერი.">{{ old('footer_note', $sender->footer_note) }}</textarea>
                    </div></div>
                </div>

                <div class="col-lg-4">
                    @foreach (['logo' => ['ლოგო', $sender->logoUrl()], 'stamp' => ['ბეჭედი / ხელმოწერა', $sender->stampUrl()]] as $field => [$label, $url])
                        <div class="card"><div class="card-body">
                            <h5 class="card-title mb-3">{{ $label }}</h5>
                            @if ($url)
                                <div class="border rounded p-2 mb-2 text-center bg-light"><img src="{{ $url }}" alt="" style="max-height:110px;max-width:100%"></div>
                                <div class="form-check mb-2"><input class="form-check-input" type="checkbox" name="remove_{{ $field }}" value="1" id="remove_{{ $field }}"><label class="form-check-label" for="remove_{{ $field }}">წაშლა</label></div>
                            @endif
                            <input type="file" name="{{ $field }}" class="form-control" accept="image/png,image/jpeg,image/webp">
                            <div class="form-text">PNG/JPG/WebP, მაქს. 2 მბ{{ $field === 'stamp' ? '. სასურველია გამჭვირვალე ფონით PNG.' : '' }}</div>
                        </div></div>
                    @endforeach

                    <div class="d-grid gap-2">
                        <button class="btn btn-primary"><i class="bx bx-save me-1"></i>შენახვა</button>
                        <a href="{{ route('admin.invoices.senders.index') }}" class="btn btn-light">გაუქმება</a>
                    </div>
                </div>
            </div>
        </form>
    </div>
</div>

<template id="accountTemplate">
    <div class="row g-2 mb-2 account-row">
        <div class="col-md-3"><input class="form-control" name="bank_accounts[__i__][bank]" placeholder="ბანკი"></div>
        <div class="col-md-2"><input class="form-control" name="bank_accounts[__i__][swift]" placeholder="SWIFT / კოდი"></div>
        <div class="col-md-4"><input class="form-control font-monospace" name="bank_accounts[__i__][iban]" placeholder="GE00TB0000000000000000"></div>
        <div class="col-md-2"><select class="form-select" name="bank_accounts[__i__][currency]">
            @foreach (array_keys(config('invoices.currencies')) as $cur)<option value="{{ $cur }}">{{ $cur }}</option>@endforeach
        </select></div>
        <div class="col-md-1"><button type="button" class="btn btn-outline-danger w-100 remove-account"><i class="bx bx-x"></i></button></div>
    </div>
</template>
@endsection
@push('js')
<script>
(function () {
    var box = document.getElementById('accounts'), tpl = document.getElementById('accountTemplate').innerHTML, n = 1000;
    document.getElementById('addAccount').addEventListener('click', function () {
        if (box.querySelectorAll('.account-row').length >= 5) return;
        box.insertAdjacentHTML('beforeend', tpl.replace(/__i__/g, n++));
    });
    box.addEventListener('click', function (e) {
        var b = e.target.closest('.remove-account');
        if (b) b.closest('.account-row').remove();
    });
})();
</script>
@endpush
