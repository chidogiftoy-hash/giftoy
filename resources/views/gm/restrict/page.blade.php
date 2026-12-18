@extends('website.layouts.app')
@section('content')
@include('gm.restrict._css')
@php
  $isWarn = $r->type === 'warning';
  $until = \App\Services\GmRestrict::untilText($r);
  $scopeT = \App\Services\GmRestrict::scopeText($r->scope);
@endphp
<div class="gmr"><div class="gmr-wrap"><div class="gmr-card">
@if(session('gmr_ok'))<div class="gmr-ok">{{ session('gmr_ok') }}</div>@endif
@if($errors->any())<div class="gmr-err">{{ $errors->first() }}</div>@endif

@if($mode === 'appeal')
  <h1>გასაჩივრება</h1>
  <div class="gmr-box">
    <div class="gmr-row"><span>{{ $isWarn ? 'გაფრთხილება' : 'შეზღუდულია' }}</span><b>{{ $isWarn ? \Carbon\Carbon::parse($r->created_at)->format('d.m.Y') : $scopeT }}</b></div>
    @if(!$isWarn)<div class="gmr-row"><span>მოიხსნება</span><b>{{ $until ?: 'ადმინისტრაციის გადაწყვეტილებით' }}</b></div>@endif
  </div>
  <form method="POST" action="{{ url('/account-restricted/appeal') }}">
    @csrf
    <label for="gmr-text">რატომ არ ეთანხმებით?</label>
    <textarea id="gmr-text" name="text" maxlength="1000" required placeholder="მოკლედ აღწერეთ, რა მოხდა">{{ old('text') }}</textarea>
    <label for="gmr-phone">საკონტაქტო ნომერი</label>
    <input id="gmr-phone" type="text" name="phone" value="{{ old('phone', $tel ?? '') }}" inputmode="tel">
    <div class="gmr-note" style="margin-top:14px;background:#eef4ff;border-color:#c9dbff;color:#1e3a8a">ერთ გადაწყვეტილებაზე ერთი გასაჩივრებაა. პასუხს 2 სამუშაო დღეში მიიღებთ SMS-ით.</div>
    <button type="submit" class="gmr-btn pri">გაგზავნა</button>
    <a href="{{ url('/account-restricted') }}" class="gmr-btn sec">უკან</a>
  </form>
@else
  @if($isWarn)
    <div class="gmr-ic amb"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#b45309" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg></div>
    <h1>გაფრთხილება შესაძლო დარღვევაზე</h1>
    <p class="lead">თქვენს ანგარიშზე დაფიქსირდა ქმედება, რომელიც შესაძლოა ეწინააღმდეგებოდეს საიტის წესებს. ანგარიში <b>არ არის შეზღუდული</b>.</p>
    <div class="gmr-note">განმეორების შემთხვევაში ანგარიში შეიძლება დროებით შეიზღუდოს.</div>
  @else
    <div class="gmr-ic red"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#b91c1c" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></div>
    <h1>თქვენი ანგარიში დროებით შეზღუდულია</h1>
    <p class="lead">საიტის წესების შესაძლო დარღვევის გამო {{ $scopeT }} დროებით შეზღუდულია.</p>
    <div class="gmr-box">
      <div class="gmr-row"><span>მიზეზი</span><b>წესების შესაძლო დარღვევა</b></div>
      <div class="gmr-row"><span>შეზღუდულია</span><b>{{ $scopeT }}</b></div>
      <div class="gmr-row"><span>მოიხსნება</span><b style="color:#b45309">{{ $until ?: 'ადმინისტრაციის გადაწყვეტილებით' }}</b></div>
    </div>
    @if($r->scope !== 'login')<p class="lead" style="font-size:13.5px;margin-bottom:6px">დათვალიერება და გადახდილი შეკვეთები ხელმისაწვდომია.</p>@endif
  @endif

  @if($appeal)
    @php $st = $appeal->status; @endphp
    <div class="gmr-tl">
      <div><i style="background:#16a34a"></i><span><b>გასაჩივრება გაგზავნილია</b><small>{{ \Carbon\Carbon::parse($appeal->created_at)->format('d.m.Y H:i') }}</small></span></div>
      <div><i style="background:{{ $st==='pending' ? '#f59e0b' : '#16a34a' }}"></i><span><b>განიხილება</b><small>ადმინისტრაცია · 2 სამუშაო დღე</small></span></div>
      <div><i style="{{ $st==='pending' ? 'border:2px solid #c9ccd9' : ($st==='accepted' ? 'background:#16a34a' : 'background:#dc2626') }}"></i>
        <span><b>{{ $st==='pending' ? 'გადაწყვეტილება' : ($st==='accepted' ? 'დაკმაყოფილდა' : 'უარყოფილია') }}</b>
        @if($st==='rejected' && $appeal->decision_note)<small>{{ $appeal->decision_note }}</small>@elseif($st==='pending')<small>პასუხს SMS-ით მიიღებთ</small>@endif</span></div>
    </div>
  @else
    <a href="{{ url('/account-restricted/appeal') }}" class="gmr-btn {{ $isWarn ? 'sec' : 'pri' }}">{{ $isWarn ? 'არ ვეთანხმები' : 'გასაჩივრება' }}</a>
  @endif
  @if($isWarn)<a href="{{ url('/') }}" class="gmr-btn pri">გავეცანი</a>@endif
  <a href="https://wa.me/{{ \App\Services\GmRestrict::WHATSAPP }}" target="_blank" rel="noopener" class="gmr-btn sec">დაგვიკავშირდით · WhatsApp</a>
  <a href="{{ url('/page/2') }}" class="gmr-link">საიტის წესები და პირობები</a>
@endif
</div></div></div>
@endsection
