@auth
@php
  try { $gmrN = request()->is('account-restricted*') ? null : \App\Services\GmRestrict::unseen((int) auth()->id()); } catch (\Throwable $e) { $gmrN = null; }
@endphp
@if($gmrN)
@php $gmrW = $gmrN->type === 'warning'; @endphp
@include('gm.restrict._css')
<div class="gmr" id="gmr-pop" style="position:fixed;inset:0;z-index:99999;background:rgba(18,26,51,.5);display:flex;align-items:flex-end;justify-content:center">
  <div style="background:#fff;border-radius:22px 22px 0 0;padding:24px 20px 26px;width:100%;max-width:520px;box-shadow:0 -10px 40px rgba(0,0,0,.2)" role="dialog" aria-modal="true" aria-labelledby="gmr-pop-t">
    @if($gmrW)
      <div class="gmr-ic amb" style="width:64px;height:64px"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#b45309" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg></div>
      <h1 id="gmr-pop-t">გაფრთხილება შესაძლო დარღვევაზე</h1>
      <p class="lead">თქვენს ანგარიშზე დაფიქსირდა ქმედება, რომელიც შესაძლოა ეწინააღმდეგებოდეს საიტის წესებს. ანგარიში <b>არ არის შეზღუდული</b>.</p>
      <div class="gmr-note">განმეორების შემთხვევაში ანგარიში შეიძლება დროებით შეიზღუდოს.</div>
      <button type="button" class="gmr-btn pri" id="gmr-pop-ok">გავეცანი</button>
      <div style="display:flex;justify-content:center;gap:20px;margin-top:12px;font-size:13.5px">
        <a href="{{ url('/account-restricted/appeal') }}" style="color:#4a4a63;text-decoration:underline">არ ვეთანხმები</a>
        <a href="{{ url('/page/2') }}" style="color:#4a4a63;text-decoration:underline">საიტის წესები</a>
      </div>
    @else
      <div class="gmr-ic red" style="width:64px;height:64px"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#b91c1c" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></div>
      <h1 id="gmr-pop-t">თქვენი ანგარიში დროებით შეზღუდულია</h1>
      <p class="lead">საიტის წესების შესაძლო დარღვევის გამო {{ \App\Services\GmRestrict::scopeText($gmrN->scope) }} შეზღუდულია{{ $gmrN->ends_at ? ' '.\App\Services\GmRestrict::untilText($gmrN).'-მდე' : '' }}.</p>
      <a href="{{ url('/account-restricted') }}" class="gmr-btn pri">დეტალები და გასაჩივრება</a>
      <button type="button" class="gmr-btn sec" id="gmr-pop-ok">გავეცანი</button>
    @endif
  </div>
</div>
<script>
(function(){var b=document.getElementById('gmr-pop-ok'),p=document.getElementById('gmr-pop');if(!b||!p)return;
b.addEventListener('click',function(){p.remove();try{var m=document.querySelector('meta[name="csrf-token"]');
fetch('{{ url('/account-restricted/ack/'.$gmrN->id) }}',{method:'POST',headers:{'X-CSRF-TOKEN':m?m.content:'','X-Requested-With':'XMLHttpRequest'},credentials:'same-origin'});}catch(e){}});})();
</script>
@endif
@endauth
