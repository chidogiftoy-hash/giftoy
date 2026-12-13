@extends('admin.layouts.app')
{{-- 2026-12-13: უზუსტობები შეკვეთებად — სია → შეკვეთა (ნახვა → ექსელი → დასრულება). ძველი ვერსია: git-ში. --}}
@section('title', 'უზუსტობები')

@push('css')
@include('admin.pages.orders.discrepancies.partials.dq-css')
@endpush

@section('content')
@php
    $stageName = ['new' => ['ახალი', 'nw'], 'view' => ['ნანახი', 'dn'], 'excel' => ['ექსელი ✓', 'pl']];
    $q = request()->except(['page', 'tab']);
    $tabUrl = fn ($t) => route('admin.discrepancies.index', array_merge($q, $t ? ['tab' => $t] : []));
    $here = request()->fullUrl();
@endphp
<div class="dq dq-listw">
    <div class="dq-top">
        <h1 class="dq-h1">უზუსტობები</h1>
        <button type="button" class="dq-fbtn" id="dqFilterOpen" aria-haspopup="dialog">ფილტრი @if($filters)<i>{{ $filters }}</i>@endif</button>
    </div>

    <form method="GET" action="{{ route('admin.discrepancies.index') }}" class="dq-search" role="search">
        @foreach(request()->except(['search', 'page']) as $k => $v)
            @if(!is_array($v))<input type="hidden" name="{{ $k }}" value="{{ $v }}">@endif
        @endforeach
        <label class="visually-hidden" for="dqSearch">ძებნა</label>
        <span aria-hidden="true">⌕</span>
        <input id="dqSearch" type="search" name="search" value="{{ request('search') }}" placeholder="შეკვეთა, დასახელება ან შტრიხკოდი" autocomplete="off">
    </form>

    <nav class="dq-seg" aria-label="სია">
        <a href="{{ $tabUrl(null) }}" class="dq-chip {{ $closed ? '' : 'on' }}" @if(!$closed) aria-current="page" @endif>დასამუშავებელი <b>{{ $openCount }}</b></a>
        @unless($worker)
            <a href="{{ $tabUrl('closed') }}" class="dq-chip {{ $closed ? 'on' : '' }}" @if($closed) aria-current="page" @endif>დასრულებული</a>
        @endunless
    </nav>

    @if(session('dq_done'))
        <div class="dq-toast" role="status"><span aria-hidden="true">✓</span>{{ session('dq_done') }}</div>
    @endif

    {{-- კომპიუტერზე: ფილტრი ერთ ზოლზე --}}
    <form method="GET" action="{{ route('admin.discrepancies.index') }}" class="dq-fbar" aria-label="ფილტრი">
        @if($closed)<input type="hidden" name="tab" value="closed">@endif
        <div class="dq-search"><span aria-hidden="true">⌕</span><label class="visually-hidden" for="dqSearchD">ძებნა</label><input id="dqSearchD" type="search" name="search" value="{{ request('search') }}" placeholder="შეკვეთა, დასახელება ან შტრიხკოდი" autocomplete="off"></div>
        <label class="visually-hidden" for="dqSenderD">გამგზავნი საწყობი</label>
        <select id="dqSenderD" name="sender_stock_id" onchange="this.form.submit()"><option value="">გამგზავნი: ყველა</option>@foreach($stocks as $s)<option value="{{ $s->id }}" @selected((string) request('sender_stock_id') === (string) $s->id)>{{ $s->title ?: $s->address }}</option>@endforeach</select>
        <label class="visually-hidden" for="dqReceiverD">მიმღები საწყობი</label>
        <select id="dqReceiverD" name="receiver_stock_id" onchange="this.form.submit()"><option value="">მიმღები: ყველა</option>@foreach($stocks as $s)<option value="{{ $s->id }}" @selected((string) request('receiver_stock_id') === (string) $s->id)>{{ $s->title ?: $s->address }}</option>@endforeach</select>
        <div class="dq-seg" role="radiogroup" aria-label="თარიღი">
            @foreach(['' => 'ყველა', '1' => 'დღეს', '7' => '7 დღე', '30' => '30 დღე'] as $v => $tt)
                <label class="dq-chip {{ (string) request('days') === (string) $v ? 'on' : '' }}"><input type="radio" name="days" value="{{ $v }}" @checked((string) request('days') === (string) $v) onchange="this.form.submit()">{{ $tt }}</label>
            @endforeach
        </div>
        @if($filters || request('search'))<a class="dq-btn b2" href="{{ route('admin.discrepancies.index', $closed ? ['tab' => 'closed'] : []) }}">გასუფთავება</a>@endif
    </form>

    <div class="dq-list">
        <div class="dq-thead" aria-hidden="true"><span>შეკვეთა</span><span>საიდან → სად</span><span>მინუსი</span><span>პლუსი</span><span>ეტაპი</span><span>თარიღი</span><span></span></div>
        @forelse($orders as $row)
            @php
                $oid = (int) $row->order_id;
                $om = $orderModels[$oid] ?? null;
                $st = $stageName[$stages[$oid] ?? 'new'];
                $when = \Carbon\Carbon::parse($closed ? ($row->resolved_at ?: $row->last_at) : $row->last_at);
            @endphp
            <a class="dq-oc" href="{{ route('admin.discrepancies.order', ['order' => $oid, 'back' => $here]) }}">
                <div class="r1"><span class="no">შეკვეთა #{{ $om->order_number ?? $oid }}</span><span class="tm">{{ $when->format('d.m · H:i') }}</span></div>
                <div class="route"><span>{{ $stockNames[$row->sender_stock_id] ?? '—' }}</span><span aria-hidden="true">→</span><span>{{ $stockNames[$row->receiver_stock_id] ?? '—' }}</span></div>
                <div class="nums">
                    <span class="c-mi">@if($row->minus_n)<span class="pill mi">− {{ $row->minus_n }}</span>@else<span class="dash" aria-hidden="true">—</span>@endif</span>
                    <span class="c-pl">@if($row->plus_n)<span class="pill pl">+ {{ $row->plus_n }}</span>@else<span class="dash" aria-hidden="true">—</span>@endif</span>
                    <span class="grow"></span>
                    <span class="c-st">
                    @if($closed)
                        <span class="pill rs">დასრულებული</span>
                    @else
                        <span class="pill {{ $st[1] }}">{{ $st[0] }}</span>
                    @endif
                    </span>
                    <span class="arrow" aria-hidden="true">›</span>
                </div>
            </a>
        @empty
            <div class="dq-empty">{{ $closed ? 'დასრულებული შეკვეთა ვერ მოიძებნა' : 'დასამუშავებელი უზუსტობა არ არის' }}</div>
        @endforelse
    </div>

    @if($orders->hasPages())
        <div class="dq-pages">{{ $orders->onEachSide(1)->links('pagination::bootstrap-5') }}</div>
    @endif
</div>

{{-- ფილტრი ქვემოდან --}}
<div class="dq-sheet-wrap" id="dqFilter" hidden>
    <div class="dq-dim" data-dq-close></div>
    <form method="GET" action="{{ route('admin.discrepancies.index') }}" class="dq-sheet" role="dialog" aria-modal="true" aria-labelledby="dqFilterTitle">
        <div class="hd" aria-hidden="true"></div>
        <h2 class="st" id="dqFilterTitle">ფილტრი</h2>
        @if($closed)<input type="hidden" name="tab" value="closed">@endif
        @if(request('search'))<input type="hidden" name="search" value="{{ request('search') }}">@endif
        <label class="lab" for="dqSender">გამგზავნი საწყობი</label>
        <select class="dq-field" id="dqSender" name="sender_stock_id">
            <option value="">ყველა</option>
            @foreach($stocks as $s)<option value="{{ $s->id }}" @selected((string) request('sender_stock_id') === (string) $s->id)>{{ $s->title ?: $s->address }}</option>@endforeach
        </select>
        <label class="lab" for="dqReceiver">მიმღები საწყობი</label>
        <select class="dq-field" id="dqReceiver" name="receiver_stock_id">
            <option value="">ყველა</option>
            @foreach($stocks as $s)<option value="{{ $s->id }}" @selected((string) request('receiver_stock_id') === (string) $s->id)>{{ $s->title ?: $s->address }}</option>@endforeach
        </select>
        <div class="lab" id="dqDaysLab">თარიღი</div>
        <div class="dq-seg" style="padding:0;flex-wrap:wrap" role="radiogroup" aria-labelledby="dqDaysLab">
            @foreach(['' => 'ყველა', '1' => 'დღეს', '7' => '7 დღე', '30' => '30 დღე'] as $v => $t)
                <label class="dq-chip {{ (string) request('days') === (string) $v ? 'on' : '' }}"><input type="radio" name="days" value="{{ $v }}" @checked((string) request('days') === (string) $v)>{{ $t }}</label>
            @endforeach
        </div>
        <div class="dq-dates">
            <label>დან<input type="date" class="dq-field" name="date_from" value="{{ request('date_from') }}"></label>
            <label>მდე<input type="date" class="dq-field" name="date_to" value="{{ request('date_to') }}"></label>
        </div>
        <div class="dq-row">
            <a class="dq-btn b2" href="{{ route('admin.discrepancies.index', $closed ? ['tab' => 'closed'] : []) }}">გასუფთავება</a>
            <button type="submit" class="dq-btn b1">ჩვენება</button>
        </div>
    </form>
</div>
@endsection

@push('js')
<script>
(function () {
    'use strict';
    var wrap = document.getElementById('dqFilter'), opener = document.getElementById('dqFilterOpen');
    function close() { wrap.hidden = true; document.removeEventListener('keydown', key, true); try { opener.focus(); } catch (e) {} }
    function key(e) { if (e.key === 'Escape') close(); }
    opener.addEventListener('click', function () { wrap.hidden = false; document.addEventListener('keydown', key, true); var f = wrap.querySelector('select'); if (f) f.focus(); });
    wrap.addEventListener('click', function (e) { if (e.target.hasAttribute('data-dq-close')) close(); });
    wrap.querySelectorAll('input[name=days]').forEach(function (r) {
        r.addEventListener('change', function () { wrap.querySelectorAll('input[name=days]').forEach(function (x) { x.parentNode.classList.toggle('on', x.checked); }); });
    });
})();
</script>
@endpush
