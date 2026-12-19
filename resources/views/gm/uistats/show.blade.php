@extends('admin.layouts.app')
@section('title', 'ღილაკის სტატისტიკა')
@section('content')
@include('gm.uistats._css')
@php
  $u = fn ($p = []) => route('admin.ui_stats.index', array_filter(array_merge(['days' => $days, 'role' => $role, 'area' => $areaF, 'k' => $k], $p), fn ($v) => $v !== '' && $v !== null));
  $st = ['act' => 'აქტიური', 'low' => 'იშვიათი', 'dead' => 'არ გამოიყენება'];
  $rs = array_sum($res) ?: 1; $mr = max(1, (int) ($byRole->max('c') ?? 1));
@endphp
<div class="gus">
  <a class="sub" style="color:#6d4fd1;font-weight:700;text-decoration:none" href="{{ $u(['k' => '']) }}">‹ ღილაკების სტატისტიკა</a>
  <div style="display:flex;align-items:center;gap:14px;margin-top:10px;flex-wrap:wrap">
    <div><h1>{{ $label }}</h1><div class="sub">{{ $areaName }} · {{ $days }} დღე · {{ number_format($tot, 0, '.', ' ') }} დაჭერა · {{ $users }} ადამიანი</div></div>
    <span class="pill p-{{ $status }}" style="margin-left:auto">{{ $st[$status] }}</span>
  </div>
  <div class="bar">@foreach ([7, 30, 90] as $d)<a class="chip {{ $days == $d ? 'on' : '' }}" href="{{ $u(['days' => $d]) }}">{{ $d }} დღე</a>@endforeach</div>
  <div class="grid2">
    <div class="card"><b>დღეების მიხედვით</b><div class="chartx" style="margin-top:10px">{!! $chart !!}</div>
      <div style="display:flex;justify-content:space-between;font-size:11.5px;color:#77708a;margin-top:4px"><span>{{ \Carbon\Carbon::parse($firstDay)->format('d.m') }}</span><span>{{ \Carbon\Carbon::parse($lastDay)->format('d.m') }}</span></div></div>
    <div class="card"><b>როლების მიხედვით</b>
      @forelse ($byRole as $r)<div class="hb"><span style="width:130px">{{ $r->r }}</span><div class="t"><div class="f" style="width:{{ round($r->c / $mr * 100) }}%"></div></div><b style="width:44px;text-align:right">{{ $r->c }}</b></div>@empty<div class="sub" style="margin-top:8px">ჩანაწერი არ არის</div>@endforelse
      @if (count($hours))<div class="sub" style="margin-top:8px">ყველაზე ხშირად: @foreach ($hours as $h){{ sprintf('%02d:00', $h) }}{{ !$loop->last ? ', ' : '' }}@endforeach</div>@endif
    </div>
  </div>
  <div class="grid2b">
    <div class="card"><b>რამდენად სწორად იყენებენ</b>
      <div class="q">
        <div style="background:#e7f7ec"><b style="color:#166534">{{ round($res[1] / $rs * 100) }}%</b><span style="font-weight:700;font-size:13px">გამოიყენეს</span><div class="sub">გახსნის შემდეგ რამე გააკეთეს</div></div>
        <div style="background:#eef0f5"><b style="color:#5c5f75">{{ round($res[0] / $rs * 100) }}%</b><span style="font-weight:700;font-size:13px">მხოლოდ ნახეს</span><div class="sub">მოქმედება არ ყოფილა</div></div>
        <div style="background:#fdecec"><b style="color:#b91c1c">{{ round($res[2] / $rs * 100) }}%</b><span style="font-weight:700;font-size:13px">შესაძლო შეცდომით</span><div class="sub">3 წამში უკან დაბრუნდნენ</div></div>
      </div>
      <div class="note">„მხოლოდ ნახეს“ ყოველთვის ცუდი არ არის — ზოგი გვერდი მხოლოდ სანახავადაა (მაგ. ხელფასი).</div></div>
    <div class="card"><b>ვინ იყენებს ყველაზე ხშირად</b>
      @forelse ($people as $p)<div style="display:flex;justify-content:space-between;padding:8px 0;border-top:1px solid #f1edf4;font-size:13px"><span><b>{{ trim(($p->n ?? '') . ' ' . mb_substr((string) ($p->s ?? ''), 0, 1) . ($p->s ? '.' : '')) ?: ('#' . $p->user_id) }}</b> <span class="sub">· {{ $p->r }}</span></span><b>{{ $p->c }}</b></div>@empty<div class="sub" style="margin-top:8px">ჩანაწერი არ არის</div>@endforelse
    </div>
  </div>
</div>
@endsection
