@extends('admin.layouts.app')
@section('title', $invoice->exists ? 'ინვოისი ' . $invoice->number : 'ახალი ინვოისი')
@push('css')
<style>
    .inv-items td { vertical-align: top; }
    .inv-items .col-num { width: 36px; color: #74788d; padding-top: 14px; }
    .inv-items .col-unit { width: 140px; }
    .inv-items .col-qty { width: 110px; }
    .inv-items .col-price { width: 140px; }
    .inv-items .col-total { width: 140px; padding-top: 14px; font-weight: 600; text-align: right; white-space: nowrap; }
    .inv-items .col-del { width: 46px; }
    .inv-totals td { padding: 6px 0; }
    .inv-totals .grand { font-size: 18px; font-weight: 700; }
</style>
@endpush
@section('content')
@php
    $currencies = $currencies ?? config('invoices.currencies');
    $fmtDate = fn ($d) => $d ? \Illuminate\Support\Carbon::parse($d)->format('Y-m-d') : '';
@endphp
<div class="page-content">
    <div class="container-fluid">
        @include('admin.pages.invoices.partials.nav', ['title' => $invoice->exists ? 'ინვოისი ' . $invoice->number . ' · რედაქტირება' : 'ახალი ინვოისი'])

        @if ($senders->isEmpty())
            <div class="alert alert-warning">ჯერ დაამატეთ გამგზავნი კომპანია: <a href="{{ route('admin.invoices.senders.create') }}">ახალი გამგზავნი</a></div>
        @endif

        <form method="POST" id="invoiceForm" action="{{ $invoice->exists ? route('admin.invoices.update', $invoice) : route('admin.invoices.store') }}">
            @csrf
            @if ($invoice->exists) @method('PUT') @endif

            <div class="row">
                <div class="col-xl-9">
                    <div class="card"><div class="card-body">
                        <div class="row g-3">
                            <div class="col-md-6">
                                <label class="form-label d-flex justify-content-between">გამგზავნი *
                                    <a href="{{ route('admin.invoices.senders.create') }}" target="_blank" class="small">+ ახალი</a></label>
                                <select name="sender_id" class="form-select" required>
                                    <option value="">— აირჩიეთ —</option>
                                    @foreach ($senders as $s)
                                        <option value="{{ $s->id }}" data-vat="{{ $s->vat_payer ? 1 : 0 }}" @selected((string) old('sender_id', $invoice->sender_id) === (string) $s->id)>{{ $s->name }}{{ $s->identification_code ? ' (' . $s->identification_code . ')' : '' }}</option>
                                    @endforeach
                                </select>
                            </div>
                            <div class="col-md-6">
                                <label class="form-label d-flex justify-content-between">მიმღები *
                                    <a href="{{ route('admin.invoices.recipients.create', ['return' => 'invoice']) }}" class="small">+ ახალი მიმღები</a></label>
                                <input type="search" class="form-control form-control-sm mb-1" id="recipientFilter" placeholder="ძიება სიაში…">
                                <select name="recipient_id" id="recipientSelect" class="form-select" required>
                                    <option value="">— აირჩიეთ —</option>
                                    @foreach ($recipients as $r)
                                        <option value="{{ $r->id }}" @selected((string) old('recipient_id', $invoice->recipient_id) === (string) $r->id)>{{ $r->name }}{{ $r->identification_code ? ' (' . $r->identification_code . ')' : '' }}</option>
                                    @endforeach
                                </select>
                            </div>
                            <div class="col-md-3"><label class="form-label">გამოწერის თარიღი *</label>
                                <input type="date" name="issue_date" class="form-control" required value="{{ old('issue_date', $fmtDate($invoice->issue_date)) }}"></div>
                            <div class="col-md-3"><label class="form-label">გადახდის ვადა</label>
                                <input type="date" name="due_date" class="form-control" value="{{ old('due_date', $fmtDate($invoice->due_date)) }}"></div>
                            <div class="col-md-2"><label class="form-label">ვალუტა</label>
                                <select name="currency" id="currency" class="form-select">
                                    @foreach ($currencies as $code => $c)<option value="{{ $code }}" data-symbol="{{ $c['symbol'] }}" @selected(old('currency', $invoice->currency) === $code)>{{ $code }} {{ $c['symbol'] }}</option>@endforeach
                                </select></div>
                            <div class="col-md-2"><label class="form-label">დღგ %</label>
                                <input type="number" name="vat_rate" id="vatRate" class="form-control" min="0" max="100" step="0.01" value="{{ old('vat_rate', rtrim(rtrim((string) $invoice->vat_rate, '0'), '.') ?: '0') }}"></div>
                            <div class="col-md-2 d-flex align-items-end">
                                <div class="form-check mb-2">
                                    <input type="hidden" name="prices_include_vat" value="0">
                                    <input class="form-check-input" type="checkbox" name="prices_include_vat" value="1" id="includeVat" @checked(old('prices_include_vat', $invoice->prices_include_vat))>
                                    <label class="form-check-label" for="includeVat">ფასი დღგ-ს ჩათვლით</label>
                                </div>
                            </div>
                        </div>
                    </div></div>

                    <div class="card"><div class="card-body">
                        <h5 class="card-title mb-3">პროდუქცია / მომსახურება</h5>
                        <div class="table-responsive">
                            <table class="table inv-items mb-2">
                                <thead class="table-light"><tr><th class="col-num">#</th><th>დასახელება</th><th class="col-unit">ერთეული</th><th class="col-qty">რაოდენობა</th><th class="col-price">ფასი</th><th class="col-total">ჯამი</th><th class="col-del"></th></tr></thead>
                                <tbody id="items">
                                @foreach ($items as $i => $item)
                                    <tr class="item-row">
                                        <td class="col-num"><span class="row-num">{{ $loop->iteration }}</span></td>
                                        <td><textarea class="form-control" rows="1" name="items[{{ $i }}][description]" maxlength="500" required>{{ $item['description'] ?? '' }}</textarea></td>
                                        <td class="col-unit"><input class="form-control" name="items[{{ $i }}][unit]" list="unitList" maxlength="32" value="{{ $item['unit'] ?? '' }}"></td>
                                        <td class="col-qty"><input class="form-control text-end js-qty" name="items[{{ $i }}][quantity]" inputmode="decimal" required value="{{ isset($item['quantity']) ? rtrim(rtrim((string) $item['quantity'], '0'), '.') : 1 }}"></td>
                                        <td class="col-price"><input class="form-control text-end js-price" name="items[{{ $i }}][unit_price]" inputmode="decimal" required value="{{ $item['unit_price'] ?? '' }}"></td>
                                        <td class="col-total js-line">0.00</td>
                                        <td class="col-del"><button type="button" class="btn btn-outline-danger btn-sm js-remove"><i class="bx bx-x"></i></button></td>
                                    </tr>
                                @endforeach
                                </tbody>
                            </table>
                        </div>
                        <button type="button" class="btn btn-outline-primary btn-sm" id="addItem"><i class="bx bx-plus"></i> პოზიციის დამატება</button>
                        <datalist id="unitList">@foreach ($units as $u)<option value="{{ $u }}">@endforeach</datalist>
                    </div></div>

                    <div class="card"><div class="card-body">
                        <label class="form-label">შენიშვნა ინვოისზე</label>
                        <textarea name="notes" class="form-control" rows="3" maxlength="4000" placeholder="მაგ. გადახდის პირობები, ხელშეკრულების ნომერი">{{ old('notes', $invoice->notes) }}</textarea>
                    </div></div>
                </div>

                <div class="col-xl-3">
                    <div class="card position-sticky" style="top: 90px"><div class="card-body">
                        <h5 class="card-title mb-3">ჯამი</h5>
                        <table class="w-100 inv-totals">
                            <tr><td class="text-muted">დღგ-ს გარეშე</td><td class="text-end" id="tSub">0.00</td></tr>
                            <tr><td class="text-muted">დღგ <span id="tRate"></span></td><td class="text-end" id="tVat">0.00</td></tr>
                            <tr class="border-top"><td class="grand">სულ</td><td class="text-end grand" id="tTotal">0.00</td></tr>
                        </table>
                        <hr>
                        <label class="form-label">სტატუსი</label>
                        <select name="status" class="form-select mb-3">
                            <option value="draft" @selected(old('status', $invoice->status) === 'draft')>მონახაზი</option>
                            <option value="issued" @selected(old('status', $invoice->status) === 'issued')>გაგზავნილი</option>
                        </select>
                        <div class="d-grid gap-2">
                            <button class="btn btn-primary" @disabled($senders->isEmpty())><i class="bx bx-save me-1"></i>შენახვა</button>
                            <a href="{{ $invoice->exists ? route('admin.invoices.show', $invoice) : route('admin.invoices.index') }}" class="btn btn-light">გაუქმება</a>
                        </div>
                        @if ($invoice->exists)
                            <div class="form-text mt-2">ნომერი: <strong>{{ $invoice->number }}</strong>. გამგზავნის ან წლის შეცვლისას ახალი ნომერი მიენიჭება.</div>
                        @else
                            <div class="form-text mt-2">ნომერი შენახვისას ავტომატურად მიენიჭება.</div>
                        @endif
                    </div></div>
                </div>
            </div>
        </form>
    </div>
</div>

<template id="itemTemplate">
    <tr class="item-row">
        <td class="col-num"><span class="row-num"></span></td>
        <td><textarea class="form-control" rows="1" name="items[__i__][description]" maxlength="500" required></textarea></td>
        <td class="col-unit"><input class="form-control" name="items[__i__][unit]" list="unitList" maxlength="32" value="ცალი"></td>
        <td class="col-qty"><input class="form-control text-end js-qty" name="items[__i__][quantity]" inputmode="decimal" required value="1"></td>
        <td class="col-price"><input class="form-control text-end js-price" name="items[__i__][unit_price]" inputmode="decimal" required></td>
        <td class="col-total js-line">0.00</td>
        <td class="col-del"><button type="button" class="btn btn-outline-danger btn-sm js-remove"><i class="bx bx-x"></i></button></td>
    </tr>
</template>
@endsection
@push('js')
<script>
(function () {
    var body = document.getElementById('items'), tpl = document.getElementById('itemTemplate').innerHTML, next = 1000;
    var num = function (v) { var n = parseFloat(String(v || '').replace(/\s/g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
    var money = function (cents) { return (cents / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };

    // იგივე ფორმულა, რაც სერვერზე (App\Services\Invoices\InvoiceCalculator)
    function recalc() {
        var sum = 0, rate = num(document.getElementById('vatRate').value), incl = document.getElementById('includeVat').checked;
        var sym = document.getElementById('currency').selectedOptions[0].dataset.symbol || '';
        body.querySelectorAll('.item-row').forEach(function (row, i) {
            row.querySelector('.row-num').textContent = i + 1;
            var line = Math.round(num(row.querySelector('.js-qty').value) * Math.round(num(row.querySelector('.js-price').value) * 100));
            row.querySelector('.js-line').textContent = money(line) + ' ' + sym;
            sum += line;
        });
        var sub = sum, vat = 0, total = sum;
        if (rate > 0 && incl) { vat = Math.round(sum * rate / (100 + rate)); sub = sum - vat; }
        else if (rate > 0) { vat = Math.round(sum * rate / 100); total = sum + vat; }
        document.getElementById('tSub').textContent = money(sub) + ' ' + sym;
        document.getElementById('tVat').textContent = money(vat) + ' ' + sym;
        document.getElementById('tTotal').textContent = money(total) + ' ' + sym;
        document.getElementById('tRate').textContent = rate > 0 ? '(' + rate + '%)' : '';
    }

    document.getElementById('addItem').addEventListener('click', function () {
        body.insertAdjacentHTML('beforeend', tpl.replace(/__i__/g, next++));
        body.lastElementChild.querySelector('textarea').focus();
        recalc();
    });
    body.addEventListener('click', function (e) {
        var b = e.target.closest('.js-remove');
        if (!b) return;
        if (body.querySelectorAll('.item-row').length > 1) b.closest('.item-row').remove();
        else b.closest('.item-row').querySelectorAll('textarea,.js-price').forEach(function (x) { x.value = ''; });
        recalc();
    });
    document.getElementById('invoiceForm').addEventListener('input', recalc);
    document.getElementById('invoiceForm').addEventListener('change', recalc);

    // დღგ-ს არგადამხდელი გამგზავნი → დღგ 0
    document.querySelector('[name=sender_id]').addEventListener('change', function () {
        var opt = this.selectedOptions[0];
        if (opt && opt.dataset.vat === '0') { document.getElementById('vatRate').value = 0; recalc(); }
    });

    // მიმღებების სწრაფი ძიება
    var sel = document.getElementById('recipientSelect');
    document.getElementById('recipientFilter').addEventListener('input', function () {
        var q = this.value.toLowerCase(), first = null;
        Array.prototype.forEach.call(sel.options, function (o, i) {
            if (!i) return;
            var show = o.text.toLowerCase().indexOf(q) !== -1;
            o.hidden = !show;
            if (show && !first) first = o;
        });
        if (q && first && (sel.selectedIndex <= 0 || sel.selectedOptions[0].hidden)) sel.value = first.value;
    });
    recalc();
})();
</script>
@endpush
