@extends('admin.layouts.app')
{{-- 2026-12-13: ერთი შეკვეთის უზუსტობები — ყველაფერი ერთ გვერდზე (ტელეფონი: ბარათები, კომპიუტერი: ზოლები + მარჯვენა პანელი) --}}
@section('title', 'შეკვეთა #' . ($order->order_number ?: $order->id))

@push('css')
@include('admin.pages.orders.discrepancies.partials.dq-css')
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
    $t = fn ($at) => $at ? \Carbon\Carbon::parse($at)->format('d.m H:i') : '—';
    $hm = fn ($at) => $at ? \Carbon\Carbon::parse($at)->format('H:i') : '';
    $me = currentUser()->id;
    $groups = [
        ['მინუსი — აკლდა', 'mi', $minus],
        ['პლუსი — მეტი მივიდა', 'pl', $plus],
        ['სხვაობა აღარ არის', 'zr', $zero],
        ['უკვე დასრულებული', 'cl', $closedLines],
    ];
@endphp
<div class="dq dq-wide" id="dqOrder"
     data-excel="{{ route('admin.discrepancies.order.excel', $order->id) }}"
     data-finish="{{ route('admin.discrepancies.order.finish', $order->id) }}"
     data-back="{{ $back }}" data-no="{{ $no }}">
    <div class="dq-top dq-ohead">
        <a class="dq-back" href="{{ $back }}" aria-label="სიაში დაბრუნება">‹</a>
        <div style="flex:1;min-width:0">
            <h1 class="dq-h1" style="font-size:22px">შეკვეთა #{{ $no }}</h1>
            <div class="dq-sub">{{ $stockNames[$first->sender_stock_id] ?? '—' }} → {{ $stockNames[$first->receiver_stock_id] ?? '—' }}</div>
        </div>
        @if($isOpen)
            <ol class="dq-steps" aria-label="ეტაპები">
                <li class="ok"><span class="n" aria-hidden="true">✓</span>ნახვა</li>
                <li class="ar" aria-hidden="true">→</li>
                <li class="{{ $stage >= 3 ? 'ok' : 'cur' }}" id="dqStepXl"><span class="n" aria-hidden="true">{{ $stage >= 3 ? '✓' : '2' }}</span>ექსელი</li>
                <li class="ar" aria-hidden="true">→</li>
                <li class="{{ $stage >= 3 ? 'cur' : '' }}" id="dqStepFin"><span class="n" aria-hidden="true">3</span>დასრულება</li>
            </ol>
        @endif
    </div>

    @unless($isOpen)
        <div class="dq-toast" style="background:#e8f5ec;color:#1f6b2a" role="status"><span aria-hidden="true" style="color:#2e7d32">✓</span>დასრულებულია{{ $finishedLog ? ': ' . $finishedLog['by'] . ' · ' . $t($finishedLog['at']) : '' }}</div>
    @endunless

    <div class="dq-layout">
        <div class="dq-main">
            <div class="dq-colh" aria-hidden="true"><span>პროდუქტი</span><span>რაოდენობა</span><span>ვინ → ვინ</span><span>ფოტოები</span><span>კომენტარები</span></div>
            @foreach($groups as [$gtitle, $gcls, $set])
                @continue($set->isEmpty())
                <h2 class="dq-sec g-{{ $gcls }}">{{ $gtitle }} · {{ $set->count() }}</h2>
                @foreach($set as $l)
                    @php
                        $d = $l->actual_quantity - $l->expected_quantity;
                        $isOpenLine = in_array($l->status, ['pending', 'done']);
                        $od = $l->orderDetail;
                        $att = ($attempts[$l->order_detail_id] ?? collect());
                        $created = $l->created_at;
                        $tries = $att->filter(fn ($a) => (int) $a->user_id === (int) $l->reported_by && (!$created || $a->created_at <= $created->copy()->addMinute()));
                        $edits = $att->filter(fn ($a) => $created && $a->created_at > $created->copy()->addMinute());
                        $photos = $l->photos;
                        $title = $l->product->title ?? 'პროდუქტი';
                    @endphp
                    <article class="dq-line {{ $isOpenLine ? '' : 'closed' }}" id="line-{{ $l->id }}" aria-label="{{ $title }}"
                             data-qty-url="{{ route('admin.discrepancies.quantity', $l->id) }}"
                             data-cm-url="{{ route('admin.discrepancies.comments.store', $l->id) }}"
                             data-actual="{{ $l->actual_quantity }}" data-expected="{{ $l->expected_quantity }}">
                        <div class="c-prod">
                            @if($l->product && $l->product->get_image)
                                <img class="pimg" src="{{ $l->product->get_image }}" alt="" loading="lazy">
                            @else
                                <span class="pimg" aria-hidden="true"></span>
                            @endif
                            <div style="min-width:0">
                                <div class="nm">{{ $title }}</div>
                                <div class="bc">{{ $l->product->barcode ?? '' }}</div>
                            </div>
                            <span class="dd {{ $d < 0 ? 'm' : ($d > 0 ? 'p' : 'z') }} only-m">{{ $d > 0 ? '+' : ($d < 0 ? '−' : '') }}{{ abs($d) }}</span>
                        </div>
                        <div class="c-qty">
                            <span class="dd {{ $d < 0 ? 'm' : ($d > 0 ? 'p' : 'z') }} only-d">{{ $d > 0 ? '+' : ($d < 0 ? '−' : '') }}{{ abs($d) }}</span>
                            <span class="qq">შეკვ. <b>{{ $l->expected_quantity }}</b> · მივიდა <b>{{ $l->actual_quantity }}</b></span>
                            @if($isOpenLine)
                                <button type="button" class="ed" data-qty-open aria-expanded="false">✎ შეცვლა</button>
                            @endif
                        </div>
                        @if($isOpenLine)
                            <form class="qbox" hidden>
                                <label class="ql" for="q-{{ $l->id }}">რამდენი მივიდა სინამდვილეში?</label>
                                <div class="stp">
                                    <button type="button" data-step="-1" aria-label="შემცირება">−</button>
                                    <input id="q-{{ $l->id }}" type="number" inputmode="numeric" min="0" step="1" value="{{ $l->actual_quantity }}">
                                    <button type="button" data-step="1" aria-label="გაზრდა">+</button>
                                </div>
                                <div class="dq-row" style="margin-top:8px">
                                    <button type="button" class="dq-btn b2" data-qty-cancel>გაუქმება</button>
                                    <button type="submit" class="dq-btn b1" data-qty-save>შენახვა</button>
                                </div>
                                <div class="qn">შენახვის შემდეგ ექსელი თავიდან უნდა ჩამოიტვირთოს.</div>
                            </form>
                        @endif
                        <div class="c-who">
                            <div><b>{{ $l->senderUser->full_name ?? '—' }}</b>აღწერა {{ $t($od->finished_at ?? null) }}</div>
                            <div class="ar" aria-hidden="true">→</div>
                            <div>
                                <b>{{ $l->receiverUser->full_name ?? ($l->reporter->full_name ?? '—') }}</b>დაფიქსირდა {{ $t($od->user_finished_at ?? $l->created_at) }}
                                @if($l->reporter && (int) $l->reported_by !== (int) $l->receiver_user_id)
                                    <div class="sm">დააფიქსირა: {{ $l->reporter->full_name }}</div>
                                @endif
                                @if($tries->isNotEmpty())
                                    <div class="tt" aria-label="თვლის ცდები">@foreach($tries as $a)<span class="{{ (int) $a->entered_quantity === (int) $a->expected_quantity ? 'ok' : '' }}">{{ $a->entered_quantity }} · {{ $hm($a->created_at) }}</span>@endforeach</div>
                                @endif
                                @foreach($edits as $a)
                                    <div class="sm">შესწორდა → {{ $a->entered_quantity }} · {{ $a->user->full_name ?? '' }} · {{ $t($a->created_at) }}</div>
                                @endforeach
                            </div>
                        </div>
                        <div class="c-pics">
                            @forelse($photos as $ph)
                                <button type="button" class="pic" data-pics="{{ $l->id }}" data-src="{{ $ph->url }}" aria-label="ფოტო {{ $loop->iteration }} — გადიდება"><img src="{{ $ph->url }}" alt="" loading="lazy"></button>
                            @empty
                                <span class="np">ფოტო არ არის</span>
                            @endforelse
                        </div>
                        <div class="c-cm">
                            <div class="cms">
                                @if($l->comment)
                                    <div class="bub"><small>{{ $l->reporter->full_name ?? '' }} · {{ $t($l->created_at) }}</small>{{ $l->comment }}</div>
                                @endif
                                @foreach($l->comments->sortBy('id') as $c)
                                    <div class="bub {{ (int) $c->user_id === (int) $me ? 'me' : '' }}"><small>{{ (int) $c->user_id === (int) $me ? 'შენ' : ($c->user->full_name ?? '') }} · {{ $t($c->created_at) }}</small>{{ $c->body }}</div>
                                @endforeach
                            </div>
                            <form class="ci">
                                <label class="visually-hidden" for="c-{{ $l->id }}">კომენტარი: {{ $title }}</label>
                                <input id="c-{{ $l->id }}" type="text" maxlength="2000" placeholder="კომენტარი…" autocomplete="off">
                                <button type="submit" aria-label="კომენტარის გაგზავნა">➤</button>
                            </form>
                        </div>
                    </article>
                @endforeach
            @endforeach
        </div>

        @if($isOpen)
            <aside class="dq-side" aria-label="შეკვეთის დამუშავება">
                <div class="st only-d">შეკვეთის დამუშავება</div>
                <div class="kv only-d"><span>მინუსი</span><b style="color:#b71c1c">{{ $minus->count() }} ხაზი</b></div>
                <div class="kv only-d"><span>პლუსი</span><b style="color:#1f6b2a">{{ $plus->count() }} ხაზი</b></div>
                <div class="msg {{ $excelOk ? 'ok' : '' }}" id="dqMsg" role="status" aria-live="polite">
                    @if($excelOk)
                        @php $e = collect($excel)->sortByDesc('at')->first(); @endphp
                        ✓ ექსელი ჩამოტვირთა: {{ $e['by'] ?? '' }} · {{ $t($e['at'] ?? null) }}
                    @else
                        დასრულება ჩაირთვება ექსელის ჩამოტვირთვის შემდეგ
                    @endif
                </div>
                <div class="xl">
                    @if($minus->isNotEmpty())
                        <button type="button" class="dq-btn {{ $excelOk ? 'b2' : 'b1' }}" data-xl="m">⬇ მინუსები ({{ $minus->count() }})</button>
                    @endif
                    @if($plus->isNotEmpty())
                        <button type="button" class="dq-btn {{ $excelOk ? 'b2' : 'b1' }}" data-xl="p">⬇ პლუსები ({{ $plus->count() }})</button>
                    @endif
                </div>
                <button type="button" class="dq-btn b1" id="dqFinish" @disabled(!$excelOk)>✓ შეკვეთის დასრულება</button>
            </aside>
        @endif
    </div>

    {{-- ექსელისთვის: ღია ხაზები --}}
    @foreach($open as $l)
        <input type="hidden" class="dq-xrow" data-barcode="{{ $l->product->barcode ?? '' }}" data-difference="{{ $l->actual_quantity - $l->expected_quantity }}">
    @endforeach
</div>

{{-- ფოტოს გადიდება --}}
<div class="dq-viewer" id="dqViewer" hidden role="dialog" aria-modal="true" aria-label="ფოტო">
    <img alt="">
    <button type="button" class="vx" data-v="close" aria-label="დახურვა">×</button>
    <button type="button" class="vp" data-v="-1" aria-label="წინა">‹</button>
    <button type="button" class="vn" data-v="1" aria-label="შემდეგი">›</button>
    <span class="vc" aria-live="polite"></span>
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
    var root = document.getElementById('dqOrder'), TOKEN = '{{ csrf_token() }}', NO = root.getAttribute('data-no'), lastFocus = null;
    function post(url, body, method) {
        return fetch(url, {method: method || 'POST', credentials: 'same-origin',
            headers: {'X-CSRF-TOKEN': TOKEN, 'Accept': 'application/json', 'Content-Type': 'application/json'},
            body: body ? JSON.stringify(body) : null})
            .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return {ok: r.ok, j: j}; }); });
    }
    function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

    // რაოდენობის შეცვლა (იგივე მისამართი, რაც ადრე)
    root.addEventListener('click', function (e) {
        var line = e.target.closest('.dq-line'); if (!line) return;
        var box = line.querySelector('.qbox');
        if (e.target.closest('[data-qty-open]')) {
            var b = e.target.closest('[data-qty-open]'); box.hidden = !box.hidden; b.setAttribute('aria-expanded', String(!box.hidden));
            if (!box.hidden) { var i = box.querySelector('input'); i.focus(); i.select(); }
        } else if (e.target.closest('[data-qty-cancel]')) {
            box.hidden = true; box.querySelector('input').value = line.getAttribute('data-actual');
            var ob = line.querySelector('[data-qty-open]'); ob.setAttribute('aria-expanded', 'false'); ob.focus();
        } else if (e.target.closest('[data-step]')) {
            var inp = box.querySelector('input'); inp.value = Math.max(0, (parseInt(inp.value, 10) || 0) + Number(e.target.closest('[data-step]').getAttribute('data-step')));
        }
    });
    root.addEventListener('submit', function (e) {
        var f = e.target, line = f.closest('.dq-line'); if (!line) return;
        e.preventDefault();
        if (f.classList.contains('qbox')) {
            var v = parseInt(f.querySelector('input').value, 10), btn = f.querySelector('[data-qty-save]');
            if (isNaN(v) || v < 0) { alert('ჩაწერე 0 ან მეტი.'); return; }
            if (String(v) === line.getAttribute('data-actual')) { f.hidden = true; return; }
            btn.disabled = true; btn.textContent = 'ინახება…';
            post(line.getAttribute('data-qty-url'), {actual_quantity: v, expected_current_quantity: Number(line.getAttribute('data-actual'))}, 'PATCH').then(function (x) {
                if (x.ok && x.j.success) { location.reload(); return; }
                btn.disabled = false; btn.textContent = 'შენახვა';
                var m = x.j && (x.j.message || (x.j.errors && Object.values(x.j.errors)[0]));
                alert((Array.isArray(m) ? m[0] : m) || 'ვერ შეინახა. სცადე თავიდან.');
            }).catch(function () { btn.disabled = false; btn.textContent = 'შენახვა'; alert('კავშირი ვერ დამყარდა.'); });
        } else if (f.classList.contains('ci')) {
            var input = f.querySelector('input'), text = input.value.trim(), sb = f.querySelector('button');
            if (!text) return;
            sb.disabled = true;
            post(line.getAttribute('data-cm-url'), {body: text}).then(function (x) {
                sb.disabled = false;
                if (x.ok && x.j.success) {
                    var now = new Date(), p2 = function (n) { return (n < 10 ? '0' : '') + n; };
                    var div = document.createElement('div'); div.className = 'bub me';
                    div.innerHTML = '<small>შენ · ' + p2(now.getDate()) + '.' + p2(now.getMonth() + 1) + ' ' + p2(now.getHours()) + ':' + p2(now.getMinutes()) + '</small>' + esc(text);
                    line.querySelector('.cms').appendChild(div); input.value = '';
                } else {
                    var m = x.j && (x.j.message || (x.j.errors && x.j.errors.body && x.j.errors.body[0]));
                    alert(m || 'კომენტარი ვერ დაემატა.');
                }
            }).catch(function () { sb.disabled = false; alert('კავშირი ვერ დამყარდა.'); });
        }
    });

    // ფოტოს გადიდება
    var V = document.getElementById('dqViewer'), vImg = V.querySelector('img'), vList = [], vI = 0;
    function vShow() { vImg.src = vList[vI]; V.querySelector('.vc').textContent = vList.length > 1 ? (vI + 1) + ' / ' + vList.length : ''; V.querySelector('.vp').hidden = V.querySelector('.vn').hidden = vList.length < 2; }
    function vClose() { V.hidden = true; vImg.removeAttribute('src'); if (lastFocus) try { lastFocus.focus(); } catch (e) {} }
    root.addEventListener('click', function (e) {
        var p = e.target.closest('.pic'); if (!p) return;
        vList = [].map.call(root.querySelectorAll('.pic[data-pics="' + p.getAttribute('data-pics') + '"]'), function (x) { return x.getAttribute('data-src'); });
        vI = Math.max(0, vList.indexOf(p.getAttribute('data-src'))); lastFocus = p; V.hidden = false; vShow(); V.querySelector('.vx').focus();
    });
    V.addEventListener('click', function (e) {
        var b = e.target.closest('[data-v]');
        if (!b) { if (e.target === V) vClose(); return; }
        var a = b.getAttribute('data-v'); if (a === 'close') return vClose();
        vI = (vI + Number(a) + vList.length) % vList.length; vShow();
    });

    // ფანჯრები
    function sheet(id, open) {
        var w = document.getElementById(id); if (!w) return;
        if (open) { lastFocus = document.activeElement; w.hidden = false; var f = w.querySelector('.dq-btn'); if (f) try { f.focus(); } catch (e) {} }
        else { w.hidden = true; if (lastFocus) try { lastFocus.focus(); } catch (e) {} }
    }
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { if (!V.hidden) vClose(); sheet('dqFin', false); }
        if (!V.hidden && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && vList.length > 1) { vI = (vI + (e.key === 'ArrowRight' ? 1 : -1) + vList.length) % vList.length; vShow(); }
    });
    var finW = document.getElementById('dqFin');
    finW.addEventListener('click', function (e) { if (e.target.closest('[data-dq-close]')) sheet('dqFin', false); });

    // ექსელი: იგივე ფორმატი, რაც ადრე (შტრიხკოდი · რაოდენობა), მინუსები და პლუსები ცალ-ცალკე
    function download(kind) {
        var rows = [];
        document.querySelectorAll('.dq-xrow').forEach(function (c) {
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
            btn.className = 'dq-btn b2';
            post(root.getAttribute('data-excel'), {kind: kind}).then(function (x) {
                var j = x.j; if (!x.ok || !j || !j.ok) return;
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
        post(root.getAttribute('data-finish')).then(function (x) {
            if (x.ok && x.j.ok) { location.href = root.getAttribute('data-back'); return; }
            yes.disabled = false; yes.textContent = 'კი, დასრულება'; sheet('dqFin', false);
            alert((x.j && x.j.message) || 'ვერ დასრულდა. სცადე თავიდან.');
            if (x.j && x.j.message) location.reload();
        }).catch(function () { yes.disabled = false; yes.textContent = 'კი, დასრულება'; alert('კავშირი ვერ დამყარდა. სცადე თავიდან.'); });
    });
})();
</script>
@endpush
