@extends('website.layouts.app')
@section('content')
@include('gm.restrict._css')
<style>
.gmr-mine{max-width:1200px;margin:24px auto 48px;padding:0 16px;display:flex;gap:24px;align-items:flex-start}
.gmr-mine .side{width:270px;flex:none}
.gmr-mine .main{flex:1;min-width:0;display:flex;flex-direction:column;gap:12px}
.gmr-mine h1{text-align:left;font-size:26px;margin:0 0 2px}
.gmr-it{background:#fff;border:1px solid #eceef4;border-radius:16px;padding:16px 18px;display:flex;gap:14px}
.gmr-it .ic{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none}
.gmr-pill{font-size:12px;font-weight:700;border-radius:20px;padding:3px 10px;white-space:nowrap}
.gmr-act{display:inline-block;margin:10px 8px 0 0;border-radius:12px;padding:9px 14px;font-size:13.5px;font-weight:700;text-decoration:none;border:0;cursor:pointer}
@media (max-width: 991px){.gmr-mine{display:block}.gmr-mine .side{display:none}}
</style>
<div class="gmr gmr-mine">
  <div class="side">@include('user.general.sidebar')</div>
  <div class="main">
    <h1>ჩემი გაფრთხილებები</h1>
    <div style="font-size:14px;color:#5c5f75;margin-bottom:4px">აქ ჩანს საიტის წესებთან დაკავშირებული გაფრთხილებები და შეზღუდვები. დეტალებისთვის დაგვიკავშირდით.</div>
    @forelse($rows as $r)
      @php
        $w = $r->type === 'warning';
        $active = !$r->lifted_at && (!$r->ends_at || \Carbon\Carbon::parse($r->ends_at)->isFuture());
        $ap = $appeals[$r->id] ?? null;
        if ($r->lifted_at) { $st = ['მოხსნილი', '#5c5f75', '#eef0f5']; }
        elseif (!$active) { $st = ['ვადა გავიდა', '#166534', '#e7f7ec']; }
        elseif (!$r->acknowledged_at) { $st = ['ახალი', '#92400e', '#fff4dc']; }
        elseif ($w) { $st = ['ნანახი', '#5c5f75', '#eef0f5']; }
        else { $st = ['აქტიური', '#9a3412', '#ffe8df']; }
        $scopeT = \App\Services\GmRestrict::scopeText($r->scope);
        $title = $w ? 'გაფრთხილება შესაძლო დარღვევაზე' : (mb_strtoupper(mb_substr($scopeT,0,1)).mb_substr($scopeT,1) . ($active ? ' შეზღუდულია' : ' შეზღუდული იყო'));
        if ($w) { $text = $r->lifted_at ? 'გაფრთხილება მოხსნილია.' : 'დაფიქსირდა ქმედება, რომელიც შესაძლოა ეწინააღმდეგებოდეს საიტის წესებს. ანგარიში არ არის შეზღუდული.'; }
        else { $text = 'საიტის წესების შესაძლო დარღვევის გამო ' . $scopeT . ($active ? ' შეზღუდულია' : ' შეზღუდული იყო') . ($r->ends_at ? ' ' . \Carbon\Carbon::parse($r->ends_at)->format('d.m.Y H:i') . '-მდე' : ($active ? ' ადმინისტრაციის გადაწყვეტილებით' : '')) . '.'; }
        if ($r->lifted_at && $r->lift_reason === 'გასაჩივრება დაკმაყოფილდა') { $text = 'გასაჩივრება დაკმაყოფილდა — ' . ($w ? 'გაფრთხილება' : 'შეზღუდვა') . ' მოხსნილია.'; }
      @endphp
      <div class="gmr-it" id="gmr-r{{ $r->id }}">
        <div class="ic" style="background:{{ $w ? '#fff4dc' : '#fdecec' }}">
          @if($w)<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#b45309" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg>
          @else<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#b91c1c" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>@endif
        </div>
        <div style="flex:1;min-width:0">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><b style="font-size:15px">{{ $title }}</b><span class="gmr-pill" style="background:{{ $st[2] }};color:{{ $st[1] }}">{{ $st[0] }}</span></div>
          <div style="font-size:12.5px;color:#5c5f75;margin:3px 0 6px">{{ $w ? 'გაფრთხილება' : 'შეზღუდვა' }} · {{ \Carbon\Carbon::parse($r->created_at)->format('d.m.Y') }}</div>
          <div style="font-size:14px;color:#33344a;line-height:1.5">{{ $text }}</div>
          @if($ap)
            <div style="font-size:13px;color:#5c5f75;margin-top:6px">გასაჩივრება: {{ $ap->status === 'pending' ? 'განიხილება' : ($ap->status === 'accepted' ? 'დაკმაყოფილდა' : 'უარყოფილია') }}{{ $ap->status === 'rejected' && $ap->decision_note ? ' — ' . $ap->decision_note : '' }}</div>
          @endif
          @if($active && !$r->lifted_at)
            @if(!$r->acknowledged_at)<button type="button" class="gmr-act" style="background:#e14d14;color:#fff" data-gmr-ack="{{ $r->id }}">გავეცანი</button>@endif
            @if(!$ap && $currentId === $r->id)<a class="gmr-act" style="border:1px solid #ddd;color:#1b1b2f;background:#fff" href="{{ url('/account-restricted/appeal') }}">{{ $w ? 'არ ვეთანხმები' : 'გასაჩივრება' }}</a>@endif
          @endif
        </div>
      </div>
    @empty
      <div class="gmr-it" style="color:#5c5f75">გაფრთხილება არ გაქვთ.</div>
    @endforelse
    <div style="font-size:13px;color:#5c5f75;margin-top:4px">ჩანაწერი ისტორიაში 12 თვე ინახება · <a href="{{ url('/page/2') }}" style="color:#5c5f75;text-decoration:underline">საიტის წესები და პირობები</a></div>
  </div>
</div>
<script>
document.addEventListener('click',function(e){var b=e.target.closest('[data-gmr-ack]');if(!b)return;var m=document.querySelector('meta[name="csrf-token"]');
b.disabled=true;fetch('{{ url('/account-restricted/ack') }}/'+b.getAttribute('data-gmr-ack'),{method:'POST',headers:{'X-CSRF-TOKEN':m?m.content:'','X-Requested-With':'XMLHttpRequest'},credentials:'same-origin'}).then(function(){location.reload();}).catch(function(){location.reload();});});
</script>
@endsection
