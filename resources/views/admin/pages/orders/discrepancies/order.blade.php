@extends('admin.layouts.app')
{{-- 2026-12-13: ერთი შეკვეთის უზუსტობები: ნახვა → ექსელი → დასრულება --}}
@section('title', 'შეკვეთა #' . ($order->order_number ?: $order->id))

@push('css')
@include('admin.pages.orders.discrepancies.partials.dq-css')
@include('admin.pages.orders.discrepancies.partials.dq-detail-css')
@endpush

@section('content')
@php
    $no = $order->order_number ?: $order->id;
    $back = $back && str_starts_with($back, url('/')) ? $back : route('admin.discrepancies.index');
    $isOpen = $open->isNotEmpty();
    $minus = $open->filter(fn ($l) => $l->actual_quantity < $l->expected_quantity);
    $plus = $open->filter(fn ($l) => $l->actual_quantity > $l->expected_quantity);
    $zero = $open->filter(fn ($l) => $l->actual_quantity == $l->expected_quantity);
    $closedLines = $lines->whereNotIn('status', ['pending', 'done']);
    $stage = !$isOpen ? 4 : ($excelOk ? 3 : 2);
    $fmt = fn ($at) => $at ? \Carbon\Carbon::parse($at)->format('d.m · H:i') : '';
@endphp
<div class="dq" id="dqOrder"
     data-excel="{{ route('admin.discrepancies.order.excel', $order->id) }}"
     data-finish="{{ route('admin.discrepancies.order.finish', $order->id) }}"
     data-back="{{ $back }}" data-no="{{ $no }}">
    <div class="dq-top">
        <a class="dq-back" href="{{ $back }}" aria-label="სიაში დაბრუნება">‹</a>
        <div style="flex:1;min-width:0">
            <h1 class="dq-h1" style="font-size:20px">შეკვეთა #{{ $no }}</h1>
            <div class="dq-sub">{{ $stockNames[$first->sender_stock_id] ?? '—' }} → {{ $stockNames[$first->receiver_stock_id] ?? '—' }}</div>
        </div>
    </div>

    @if($isOpen)
        <ol class="dq-steps" aria-label="ეტაპები">
            <li class="ok"><span class="n" aria-hidden="true">✓</span>ნახვა</li>
            <li class="ar" aria-hidden="true">→</li>
            <li class="{{ $stage >= 3 ? 'ok' : 'cur' }}" id="dqStepXl"><span class="n" aria-hidden="true">{{ $stage >= 3 ? '✓' : '2' }}</span>ექსელი</li>
            <li class="ar" aria-hidden="true">→</li>
            <li class="{{ $stage >= 3 ? 'cur' : '' }}" id="dqStepFin"><span class="n" aria-hidden="true">3</span>დასრულება</li>
        </ol>
    @else
        <div class="dq-toast" style="background:#e8f5ec;color:#1f6b2a" role="status"><span aria-hidden="true" style="color:#2e7d32">✓</span>დასრულებულია{{ $finishedLog ? ': ' . $finishedLog['by'] . ' · ' . $fmt($finishedLog['at']) : '' }}</div>
    @endif

    @php
        $groups = [
            ['მინუსი — აკლდა', '#b71c1c', $minus],
            ['პლუსი — მეტი მივიდა', '#1f6b2a', $plus],
            ['სხვაობა აღარ არის', '#4b4366', $zero],
            ['უკვე დასრულებული', '#6f6987', $closedLines],
        ];
    @endphp
    @foreach($groups as [$title, $color, $set])
        @continue($set->isEmpty())
        <h2 class="dq-sec" style="color:{{ $color }};margin:6px 0 0">{{ $title }} · {{ $set->count() }}</h2>
        <div class="dq-list" style="gap:8px">
            @foreach($set as $l)
                @php $d = $l->actual_quantity - $l->expected_quantity; @endphp
                <button type="button" class="dq-ln issue-row {{ in_array($l->status, ['pending', 'done']) ? '' : 'closed' }}"
                        data-url="{{ route('admin.discrepancies.show', $l->id) }}" data-id="{{ $l->id }}"
                        aria-label="{{ $l->product->title ?? 'პროდუქტი' }}: დეტალები">
                    @if($l->product && $l->product->get_image)
                        <img src="{{ $l->product->get_image }}" alt="" loading="lazy">
                    @else
                        <span class="ph" aria-hidden="true"></span>
                    @endif
                    <span>
                        <span class="lt d-block">{{ $l->product->title ?? 'პროდუქტი' }}</span>
                        <span class="lb d-block">{{ $l->product->barcode ?? '' }}</span>
                        <span class="lq d-block">გაიგზავნა {{ $l->expected_quantity }} · მივიდა <span class="issue-actual-qty">{{ $l->actual_quantity }}</span></span>
                        @if($l->photos_count || $l->comments_count || $l->comment)
                            <span class="cam d-block">@if($l->photos_count)ფოტო {{ $l->photos_count }}@endif{{ $l->photos_count && ($l->comments_count || $l->comment) ? ' · ' : '' }}@if($l->comments_count || $l->comment)კომენტარი@endif</span>
                        @endif
                    </span>
                    <span class="df issue-difference {{ $d < 0 ? 'm' : ($d > 0 ? 'p' : 'z') }}">{{ $d > 0 ? '+' : ($d < 0 ? '−' : '') }}{{ abs($d) }}</span>
                    @if(in_array($l->status, ['pending', 'done']))
                        <input type="hidden" class="issue-checkbox" value="{{ $l->id }}" data-barcode="{{ $l->product->barcode ?? '' }}" data-difference="{{ $d }}">
                    @endif
                </button>
            @endforeach
        </div>
    @endforeach
</div>

@if($isOpen)
<div class="dq-bar">
    <div class="in">
        <div class="msg {{ $excelOk ? 'ok' : '' }}" id="dqMsg" role="status" aria-live="polite">
            @if($excelOk)
                @php $e = collect($excel)->sortByDesc('at')->first(); @endphp
                ✓ ექსელი ჩამოტვირთა: {{ $e['by'] ?? '' }} · {{ $fmt($e['at'] ?? null) }}
            @else
                დასრულება ჩაირთვება ექსელის ჩამოტვირთვის შემდეგ
            @endif
        </div>
        <div class="dq-row" style="margin-top:0">
            @if($minus->isNotEmpty())
                <button type="button" class="dq-btn {{ $excelOk ? 'b2' : 'b1' }}" data-xl="m" data-done="{{ !empty($excel['xlm']) && $excelOk ? 1 : 0 }}">⬇ მინუსები ({{ $minus->count() }})</button>
            @endif
            @if($plus->isNotEmpty())
                <button type="button" class="dq-btn {{ $excelOk ? 'b2' : 'b1' }}" data-xl="p" data-done="{{ !empty($excel['xlp']) && $excelOk ? 1 : 0 }}">⬇ პლუსები ({{ $plus->count() }})</button>
            @endif
        </div>
        <button type="button" class="dq-btn b1" id="dqFinish" @disabled(!$excelOk)>✓ შეკვეთის დასრულება</button>
    </div>
</div>
@endif

{{-- ერთი ხაზი ქვემოდან: ძველი დეტალი (ფოტოები, კომენტარები, რაოდენობის შეცვლა) --}}
<div class="dq-sheet-wrap" id="dqLine" hidden>
    <div class="dq-dim" data-dq-close></div>
    <div class="dq-sheet dq-line-sheet issues-page" role="dialog" aria-modal="true" aria-labelledby="dqLineTitle">
        <div class="hd" aria-hidden="true"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">
            <h2 class="st" id="dqLineTitle" style="font-size:17px">ხაზის დეტალი</h2>
            <button type="button" class="dq-back" data-dq-close aria-label="დახურვა" style="font-size:20px">×</button>
        </div>
        <div id="issueDetailContent"></div>
    </div>
</div>

{{-- დასრულების კითხვა --}}
<div class="dq-sheet-wrap" id="dqFin" hidden>
    <div class="dq-dim" data-dq-close></div>
    <div class="dq-sheet" role="dialog" aria-modal="true" aria-labelledby="dqFinTitle">
        <div class="hd" aria-hidden="true"></div>
        <h2 class="st" id="dqFinTitle">დავასრულო შეკვეთა #{{ $no }}?</h2>
        <div class="sub">{{ $open->count() }} ხაზი@if($minus->count()): მინუსი {{ $minus->count() }}@endif @if($plus->count())· პლუსი {{ $plus->count() }}@endif. შეკვეთა სიიდან გაქრება და „დასრულებულში“ გადავა.</div>
        <div class="dq-row">
            <button type="button" class="dq-btn b2" data-dq-close>არა</button>
            <button type="button" class="dq-btn b1" id="dqFinYes">კი, დასრულება</button>
        </div>
    </div>
</div>
@endsection

@push('js')
<script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script>
<script>
(function () {
    'use strict';
    var root = document.getElementById('dqOrder'), TOKEN = '{{ csrf_token() }}', lastFocus = null;
    var NO = root.getAttribute('data-no');
    function sheet(id, open) {
        var w = document.getElementById(id); if (!w) return;
        if (open) { lastFocus = document.activeElement; w.hidden = false; var f = w.querySelector('[data-dq-close].dq-back, .dq-btn'); if (f) try { f.focus(); } catch (e) {} }
        else { w.hidden = true; if (lastFocus) try { lastFocus.focus(); } catch (e) {} }
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { sheet('dqLine', false); sheet('dqFin', false); } });
    ['dqLine', 'dqFin'].forEach(function (id) {
        var w = document.getElementById(id); if (!w) return;
        w.addEventListener('click', function (e) { if (e.target.closest('[data-dq-close]')) sheet(id, false); });
    });

    // ხაზი: ძველი დეტალი ქვემოდან
    var req = null;
    root.addEventListener('click', function (e) {
        var b = e.target.closest('.issue-row'); if (!b) return;
        var box = window.jQuery ? jQuery('#issueDetailContent') : null; if (!box) return;
        box.html('<div class="text-center py-5 text-muted">იტვირთება…</div>');
        sheet('dqLine', true);
        if (req) req.abort();
        req = jQuery.ajax({url: b.getAttribute('data-url'), type: 'GET'})
            .done(function (html) { box.html(html); })
            .fail(function (x) { if (x.statusText !== 'abort') box.html('<div class="alert alert-danger">დეტალი ვერ ჩაიტვირთა.</div>'); });
    });

    // რაოდენობა შეიცვალა → ექსელი თავიდან
    function stale() {
        var fin = document.getElementById('dqFinish'); if (fin) fin.disabled = true;
        document.querySelectorAll('[data-xl]').forEach(function (x) { x.setAttribute('data-done', '0'); x.className = 'dq-btn b1'; });
        var m = document.getElementById('dqMsg'); if (m) { m.className = 'msg warn'; m.textContent = 'რაოდენობა შეიცვალა: ექსელი თავიდან ჩამოტვირთე'; }
        var s = document.getElementById('dqStepXl'); if (s) { s.className = 'cur'; s.querySelector('.n').textContent = '2'; }
        var f = document.getElementById('dqStepFin'); if (f) f.className = '';
    }
    if (window.jQuery) jQuery(document).on('change', '.issue-checkbox', function () {
        var d = Number(this.getAttribute('data-difference')), row = this.closest('.issue-row'), df = row && row.querySelector('.df');
        if (df) { df.classList.remove('m', 'p', 'z', 'issue-diff-plus', 'issue-diff-minus', 'issue-diff-zero'); df.classList.add(d < 0 ? 'm' : (d > 0 ? 'p' : 'z')); df.textContent = (d > 0 ? '+' : (d < 0 ? '−' : '')) + Math.abs(d); }
        stale();
    });

    // ექსელი: იგივე ფორმატი, რაც ადრე (შტრიხკოდი · რაოდენობა), მინუსები და პლუსები ცალ-ცალკე
    function download(kind) {
        var rows = [];
        document.querySelectorAll('.issue-checkbox').forEach(function (c) {
            var d = Number(c.getAttribute('data-difference'));
            if ((kind === 'm' && d < 0) || (kind === 'p' && d > 0)) rows.push([String(c.getAttribute('data-barcode') || ''), Math.abs(d)]);
        });
        if (!rows.length) { alert('ამ შეკვეთაში ' + (kind === 'm' ? 'მინუსი' : 'პლუსი') + ' აღარაა.'); return false; }
        if (typeof XLSX === 'undefined') { alert('Excel ბიბლიოთეკა ვერ ჩაიტვირთა. შეამოწმე ინტერნეტი.'); return false; }
        var data = [['შტრიხ-კოდი', 'რაოდენობა']].concat(rows), ws = XLSX.utils.aoa_to_sheet(data);
        ws['!cols'] = [{wch: 24}, {wch: 15}];
        for (var r = 1; r < data.length; r++) { var cell = ws[XLSX.utils.encode_cell({r: r, c: 0})]; if (cell) { cell.t = 's'; cell.v = data[r][0]; cell.z = '@'; } }
        var wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, kind === 'm' ? 'მინუსები' : 'პლუსები');
        XLSX.writeFile(wb, 'order_' + NO + '_' + (kind === 'm' ? 'minus' : 'plus') + '.xlsx');
        return true;
    }
    document.querySelectorAll('[data-xl]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var kind = btn.getAttribute('data-xl');
            if (!download(kind)) return;
            btn.setAttribute('data-done', '1'); btn.className = 'dq-btn b2';
            fetch(root.getAttribute('data-excel'), {method: 'POST', credentials: 'same-origin', headers: {'X-CSRF-TOKEN': TOKEN, 'Accept': 'application/json', 'Content-Type': 'application/json'}, body: JSON.stringify({kind: kind})})
                .then(function (r) { return r.json(); })
                .then(function (j) {
                    if (!j || !j.ok) return;
                    var m = document.getElementById('dqMsg');
                    if (j.ready) {
                        document.getElementById('dqFinish').disabled = false;
                        if (m) { m.className = 'msg ok'; m.textContent = '✓ ექსელი ჩამოტვირთა: ' + j.by + ' · ' + j.at; }
                        var s = document.getElementById('dqStepXl'); if (s) { s.className = 'ok'; s.querySelector('.n').textContent = '✓'; }
                        var f = document.getElementById('dqStepFin'); if (f) f.className = 'cur';
                    } else if (m) { m.className = 'msg'; m.textContent = 'ჩამოტვირთე მეორე ფაილიც'; }
                }).catch(function () {});
        });
    });

    // დასრულება
    var fin = document.getElementById('dqFinish');
    if (fin) fin.addEventListener('click', function () { if (!fin.disabled) sheet('dqFin', true); });
    var yes = document.getElementById('dqFinYes');
    if (yes) yes.addEventListener('click', function () {
        yes.disabled = true; yes.textContent = 'ინახება…';
        fetch(root.getAttribute('data-finish'), {method: 'POST', credentials: 'same-origin', headers: {'X-CSRF-TOKEN': TOKEN, 'Accept': 'application/json'}})
            .then(function (r) { return r.json().then(function (j) { return {ok: r.ok, j: j}; }); })
            .then(function (x) {
                if (x.ok && x.j.ok) { location.href = root.getAttribute('data-back'); return; }
                yes.disabled = false; yes.textContent = 'კი, დასრულება'; sheet('dqFin', false);
                alert((x.j && x.j.message) || 'ვერ დასრულდა. სცადე თავიდან.');
                if (x.j && x.j.message) stale();
            })
            .catch(function () { yes.disabled = false; yes.textContent = 'კი, დასრულება'; alert('კავშირი ვერ დამყარდა. სცადე თავიდან.'); });
    });
})();
</script>
@endpush
