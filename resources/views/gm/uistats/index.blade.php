@extends('admin.layouts.app')
@section('title', 'ღილაკების სტატისტიკა')
@section('content')
@include('gm.uistats._css')
@php
  $u = fn ($p = []) => route('admin.ui_stats.index', array_filter(array_merge(['days' => $days, 'role' => $role, 'area' => $area], $p), fn ($v) => $v !== '' && $v !== null));
  $st = ['act' => 'აქტიური', 'low' => 'იშვიათი', 'dead' => 'არ გამოიყენება'];
  $diff = $kpi['prev'] > 0 ? round(($kpi['total'] - $kpi['prev']) / $kpi['prev'] * 100) : null;
@endphp
<div class="gus">
  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:10px">
    <div><h1>ღილაკების სტატისტიკა</h1>
      <div class="sub">რომელ ღილაკს რამდენჯერ აჭერენ, ვინ და როდის · ითვლება მხოლოდ ადმინისტრაცია და თანამშრომლები{{ $since ? ' · დათვლა დაიწყო ' . \Carbon\Carbon::parse($since)->format('d.m.Y') : ' · დათვლა ახლა დაიწყო — ციფრები დაგროვებას სჭირდება' }}</div></div>
  </div>
  <div class="bar">
    @foreach ([7, 30, 90] as $d)<a class="chip {{ $days == $d ? 'on' : '' }}" href="{{ $u(['days' => $d]) }}">{{ $d }} დღე</a>@endforeach
    <span style="width:8px"></span>
    <a class="chip {{ $role === '' ? 'on' : '' }}" href="{{ $u(['role' => '']) }}">ყველა როლი</a>
    @foreach ($roles as $r)<a class="chip {{ $role === $r ? 'on' : '' }}" href="{{ $u(['role' => $r]) }}">{{ $r }}</a>@endforeach
  </div>
  <div class="kpis">
    <div class="kpi"><div class="l">სულ დაჭერა</div><div class="v">{{ number_format($kpi['total'], 0, '.', ' ') }}</div><div class="s">{{ $days }} დღეში{{ $diff !== null ? ' · ' . ($diff >= 0 ? '+' : '') . $diff . '% წინასთან' : '' }}</div></div>
    <div class="kpi"><div class="l">ვინ იყენებს</div><div class="v">{{ $kpi['users'] }}</div><div class="s">ადამიანი</div></div>
    <div class="kpi"><div class="l">აქტიური ღილაკი</div><div class="v" style="color:#166534">{{ $kpi['act'] }}</div><div class="s">დღეში 5-ზე მეტჯერ</div></div>
    <div class="kpi"><div class="l">იშვიათი</div><div class="v" style="color:#92400e">{{ $kpi['low'] }}</div><div class="s">იშვიათად იყენებენ</div></div>
    <div class="kpi"><div class="l">არ გამოიყენება</div><div class="v" style="color:#b91c1c">{{ $kpi['dead'] }}</div><div class="s">{{ $days }} დღეში ≤ 3-ჯერ</div></div>
  </div>
  <div class="bar"><span class="sub">სად:</span>
    <a class="chip {{ $area === '' ? 'on' : '' }}" href="{{ $u(['area' => '']) }}">ყველგან</a>
    @foreach ($areas as $ak => $an)<a class="chip {{ $area === $ak ? 'on' : '' }}" href="{{ $u(['area' => $ak]) }}">{{ $an }}</a>@endforeach
    <a class="chip" style="margin-left:auto;color:#6d4fd1;font-weight:700" href="{{ $u(['csv' => 1]) }}">ჩამოტვირთვა Excel ↓</a>
  </div>
  <div class="box"><table>
    <thead><tr><th>#</th><th>ღილაკი</th><th class="n">დაჭერა</th><th class="n">ვინ</th><th class="hide-m">14 დღე</th><th class="hide-m">ბოლოს</th><th>სტატუსი</th></tr></thead>
    <tbody>
    @forelse ($rows as $i => $r)
      <tr class="{{ $r->status === 'dead' ? 'dead' : '' }}">
        <td style="color:#77708a">{{ $i + 1 }}</td>
        <td><a class="lk" href="{{ $u(['k' => $r->k]) }}">{{ $r->label }}</a><div class="ar">{{ $areas[$r->area] ?? $r->area }}</div></td>
        <td class="n"><b>{{ number_format($r->c, 0, '.', ' ') }}</b></td>
        <td class="n">{{ $r->u }}</td>
        <td class="hide-m">{!! $r->spark !!}</td>
        <td class="hide-m" style="color:#77708a;font-size:12.5px">{{ $r->lastTxt }}</td>
        <td><span class="pill p-{{ $r->status }}">{{ $st[$r->status] }}</span></td>
      </tr>
    @empty
      <tr><td colspan="7" style="padding:24px;color:#77708a">ჯერ ჩანაწერი არ არის. ღილაკების დაჭერები აქ რამდენიმე წუთში გამოჩნდება.</td></tr>
    @endforelse
    </tbody></table></div>
  <div class="note">სტატუსი: აქტიური — დღეში საშუალოდ 5+ დაჭერა · იშვიათი — 4-დან ზემოთ · არ გამოიყენება — 3 ან ნაკლები. „იშვიათი“ ავტომატურად „უსარგებლოს“ არ ნიშნავს (მაგ. ხელფასს თვეში ერთხელ ხსნიან). დაწვრილებითი ჩანაწერები 90 დღე ინახება.</div>
</div>
@endsection
