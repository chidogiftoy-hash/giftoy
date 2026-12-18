@extends('admin.layouts.app')
@section('title', 'მომხმარებლების შეზღუდვები')
@section('content')
<style>
.gma{--o:#e14d14;--mut:#5c5f75;--line:#e2e4ee}
.gma .tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
.gma .tabs a{border:1px solid var(--line);background:#fff;border-radius:20px;padding:7px 14px;font-size:14px;color:#1b1b2f;text-decoration:none}
.gma .tabs a.on{background:#1b1b2f;color:#fff;border-color:#1b1b2f}
.gma .tabs a.new{border-color:var(--o);color:var(--o);font-weight:700}.gma .tabs a.new.on{background:var(--o);color:#fff}
.gma .cardx{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin-bottom:12px}
.gma .cardx.hl{border:2px solid var(--o)}
.gma .pill{display:inline-block;font-size:12px;font-weight:700;border-radius:20px;padding:3px 10px}
.gma .p-new{background:#fff4dc;color:#92400e}.gma .p-w{background:#fff4dc;color:#92400e}.gma .p-t{background:#ffe8df;color:#9a3412}.gma .p-f{background:#fdecec;color:#991b1b}
.gma .p-ok{background:#e7f7ec;color:#166534}.gma .p-off{background:#eef0f5;color:#5c5f75}
.gma .muted{color:var(--mut);font-size:13px}
.gma .quote{background:#f5f6fa;border-radius:10px;padding:9px 11px;font-size:14px;margin:8px 0;white-space:pre-wrap}
.gma .chips{display:flex;flex-wrap:wrap;gap:6px}
.gma .chips label{margin:0;cursor:pointer}.gma .chips input{display:none}
.gma .chips span{display:inline-block;border:1px solid #ddd;border-radius:20px;padding:7px 13px;font-size:14px;background:#fff}
.gma .chips input:checked+span{background:var(--o);border-color:var(--o);color:#fff}
.gma .seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.gma .seg label{margin:0;cursor:pointer}.gma .seg input{display:none}
.gma .seg span{display:block;text-align:center;border:1px solid #ddd;border-radius:12px;padding:11px 6px;font-weight:700;font-size:14px;background:#fff}
.gma .seg input:checked+span{border:2px solid var(--o);background:#fff4ef;color:#9a3412}
.gma .lbl{font-size:13px;font-weight:700;color:#4a4a63;margin:14px 0 6px;display:block}
.gma .ures{border:1px solid var(--line);border-radius:12px;margin-top:6px;max-height:260px;overflow:auto;background:#fff}
.gma .ures div{padding:9px 12px;border-bottom:1px solid #f0f1f5;cursor:pointer;font-size:14px}.gma .ures div:hover{background:#f7f7fb}
.gma .picked{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:14px;padding:10px 12px}
.gma .av{width:42px;height:42px;border-radius:50%;background:#fdebe4;color:var(--o);display:flex;align-items:center;justify-content:center;font-weight:800}
.gma .info{background:#eef4ff;border-radius:12px;padding:9px 12px;font-size:13.5px;color:#1e3a8a}
.gma .btn-o{background:var(--o);color:#fff;border:0;border-radius:12px;padding:12px 18px;font-weight:700}.gma .btn-o:hover{background:#c9410f;color:#fff}
.gma table td,.gma table th{vertical-align:middle;font-size:14px}
</style>
<div class="page-content gma"><div class="container-fluid">
  <div class="page-title-box d-sm-flex align-items-center justify-content-between">
    <h4 class="mb-sm-0 font-size-18">მომხმარებლების შეზღუდვები და გასაჩივრებები</h4>
  </div>
  @if(session('success'))<div class="alert alert-success">{{ session('success') }}</div>@endif
  @if($errors->any())<div class="alert alert-danger">{{ $errors->first() }}</div>@endif

  <div class="tabs">
    <a href="?tab=appeals" class="{{ $tab==='appeals'?'on':'' }}">გასაჩივრებები {{ $appeals->count() }}</a>
    <a href="?tab=active" class="{{ $tab==='active'?'on':'' }}">აქტიური {{ $active->count() }}</a>
    <a href="?tab=history" class="{{ $tab==='history'?'on':'' }}">ისტორია</a>
    <a href="?tab=new" class="new {{ $tab==='new'?'on':'' }}">+ შეზღუდვა ან გაფრთხილება</a>
  </div>

  @if($tab==='appeals')
    @forelse($appeals as $a)
      <div class="cardx hl" style="max-width:760px">
        <div class="d-flex justify-content-between align-items-center"><b style="font-size:15px">{{ trim($a->u_name.' '.$a->u_surname) ?: '#'.$a->user_id }} <span class="muted">· {{ $a->u_tel }}</span></b><span class="pill p-new">ახალი</span></div>
        <div class="muted mt-1">{{ $types[$a->type] ?? $a->type }}{{ $a->scope ? ' · '.($scopes[$a->scope] ?? $a->scope) : '' }}{{ $a->ends_at ? ' · '.\Carbon\Carbon::parse($a->ends_at)->format('d.m.Y').'-მდე' : '' }} · {{ $a->reason_code }} {{ $reasons[$a->reason_code] ?? '' }} · დადო: {{ trim($a->c_name.' '.$a->c_surname) }}</div>
        <div class="muted mt-1">რა მოხდა (შიდა): {{ $a->internal_note }}</div>
        <div class="quote">„{{ $a->text }}“</div>
        <div class="muted mb-2">მომხმარებლის ნომერი: {{ $a->phone ?: $a->u_tel }} · ამ მომხმარებელზე სულ {{ $a->prior }} შემთხვევა · გაიგზავნა {{ \Carbon\Carbon::parse($a->created_at)->format('d.m.Y H:i') }}</div>
        <form method="POST" action="{{ route('admin.customer_restrictions.decide', $a->id) }}" class="d-flex flex-wrap gap-2 align-items-start">
          @csrf
          <input type="text" name="note" class="form-control" placeholder="პასუხი / უარის მიზეზი (უარისთვის სავალდებულო)" style="flex:1 1 260px">
          <button name="action" value="accept" class="btn btn-success" style="font-weight:700">მოხსნა</button>
          <button name="action" value="reject" class="btn btn-outline-danger" style="font-weight:700">უარი</button>
        </form>
      </div>
    @empty
      <div class="cardx muted" style="max-width:760px">ახალი გასაჩივრება არ არის.</div>
    @endforelse
  @endif

  @if($tab==='active' || $tab==='history')
    @php $list = $tab==='active' ? $active : $history; @endphp
    <div class="cardx" style="overflow:auto">
      <table class="table mb-0">
        <thead><tr><th>#</th><th>მომხმარებელი</th><th>სახე</th><th>პუნქტი</th><th>რა მოხდა (შიდა)</th><th>ვადა</th><th>დადო</th><th>სტატუსი</th><th></th></tr></thead>
        <tbody>
        @forelse($list as $r)
          @php
            $isActive = !$r->lifted_at && (!$r->ends_at || \Carbon\Carbon::parse($r->ends_at)->isFuture());
            $pc = $r->type==='warning' ? 'p-w' : ($r->type==='full' ? 'p-f' : 'p-t');
          @endphp
          <tr>
            <td class="muted">{{ $r->id }}</td>
            <td><b>{{ trim($r->u_name.' '.$r->u_surname) ?: '#'.$r->user_id }}</b><div class="muted">{{ $r->u_tel }}</div></td>
            <td><span class="pill {{ $pc }}">{{ $types[$r->type] ?? $r->type }}</span>@if($r->scope)<div class="muted">{{ $scopes[$r->scope] ?? $r->scope }}</div>@endif</td>
            <td>{{ $r->reason_code }}<div class="muted">{{ $reasons[$r->reason_code] ?? '' }}</div></td>
            <td style="max-width:320px;white-space:normal">{{ \Illuminate\Support\Str::limit($r->internal_note, 160) }}</td>
            <td class="muted">{{ \Carbon\Carbon::parse($r->created_at)->format('d.m.Y') }}<br>{{ $r->ends_at ? '→ '.\Carbon\Carbon::parse($r->ends_at)->format('d.m.Y H:i') : ($r->type==='full' ? '→ უვადო' : '') }}</td>
            <td class="muted">{{ trim($r->c_name.' '.$r->c_surname) }}</td>
            <td>@if($r->lifted_at)<span class="pill p-off">მოხსნილი</span><div class="muted">{{ \Carbon\Carbon::parse($r->lifted_at)->format('d.m.Y') }}</div>@elseif($r->type==='warning')<span class="pill p-w">{{ $r->acknowledged_at ? 'ნანახი' : 'არ უნახავს' }}</span>@elseif($isActive)<span class="pill p-t">აქტიური</span>@else<span class="pill p-ok">ვადა გავიდა</span>@endif</td>
            <td>@if(!$r->lifted_at && ($isActive || $r->type==='warning'))
              <form method="POST" action="{{ route('admin.customer_restrictions.lift', $r->id) }}" onsubmit="return confirm('მოვხსნა?')">@csrf<button class="btn btn-sm btn-outline-secondary">მოხსნა</button></form>
            @endif</td>
          </tr>
        @empty
          <tr><td colspan="9" class="muted">ჩანაწერი არ არის.</td></tr>
        @endforelse
        </tbody>
      </table>
    </div>
  @endif

  @if($tab==='new')
    <form method="POST" action="{{ route('admin.customer_restrictions.store') }}" class="cardx" style="max-width:560px" id="gma-form">
      @csrf
      <span class="lbl" style="margin-top:0">მომხმარებელი</span>
      <input type="hidden" name="user_id" id="gma-uid" value="{{ old('user_id', $prefill->id ?? '') }}">
      <div id="gma-picked" class="picked" style="{{ old('user_id', $prefill->id ?? '') ? '' : 'display:none' }}">
        <div class="av" id="gma-av">{{ $prefill ? mb_substr($prefill->name,0,1).mb_substr($prefill->surname,0,1) : '' }}</div>
        <div style="flex:1"><b id="gma-uname">{{ $prefill ? trim($prefill->name.' '.$prefill->surname) : '' }}</b><div class="muted" id="gma-umeta">{{ $prefill->tel ?? '' }}</div></div>
        <button type="button" class="btn btn-sm btn-light" id="gma-change">შეცვლა</button>
      </div>
      <div id="gma-search" style="{{ old('user_id', $prefill->id ?? '') ? 'display:none' : '' }}">
        <input type="text" class="form-control" id="gma-q" placeholder="ტელეფონი ან სახელი (მინ. 3 სიმბოლო)" autocomplete="off">
        <div class="ures" id="gma-res" style="display:none"></div>
      </div>
      <div class="info mt-2" id="gma-prior" style="display:none"></div>
      <div class="info mt-2" id="gma-staff" style="display:none;background:#fff8ea;color:#7a4b06">თანამშრომელია: იზღუდება ფასდაკლების ბარათი (შეკვეთა/შეფასება — სურვილისამებრ). სამუშაო პროგრამაში შესვლა არ იზღუდება — მუშაობას აგრძელებს.</div>

      <span class="lbl">სახე</span>
      <div class="seg">
        @foreach($types as $k=>$v)<label><input type="radio" name="type" value="{{ $k }}" {{ old('type','warning')===$k?'checked':'' }}><span>{{ $v }}</span></label>@endforeach
      </div>

      <div id="gma-tmp">
        <span class="lbl">რას ზღუდავს</span>
        <div class="chips">
          @foreach(['order'=>'შეკვეთას','review'=>'შეფასებას','card'=>'ფასდაკლების ბარათს','login'=>'შესვლას მთლიანად'] as $k=>$v)<label><input type="radio" name="scope" value="{{ $k }}" {{ old('scope','order')===$k?'checked':'' }}><span>{{ $v }}</span></label>@endforeach
        </div>
        <span class="lbl">ვადა</span>
        <div class="chips">
          @foreach(['1'=>'1 დღე','3'=>'3 დღე','7'=>'7 დღე','30'=>'30 დღე','date'=>'თარიღამდე'] as $k=>$v)<label><input type="radio" name="days" value="{{ $k }}" {{ old('days','7')===(string)$k?'checked':'' }}><span>{{ $v }}</span></label>@endforeach
        </div>
        <input type="date" name="until" id="gma-until" class="form-control mt-2" value="{{ old('until') }}" style="display:none;max-width:220px">
      </div>

      <span class="lbl">დარღვევა (საიტის წესები, მუხლი 3)</span>
      <select name="reason_code" class="form-control" required>
        <option value="">აირჩიეთ პუნქტი</option>
        @foreach($reasons as $k=>$v)<option value="{{ $k }}" {{ old('reason_code')===$k?'selected':'' }}>{{ $k }} — {{ $v }}</option>@endforeach
      </select>

      <span class="lbl">რა მოხდა — სრულად (მხოლოდ ადმინისტრაციისთვის)</span>
      <textarea name="internal_note" class="form-control" rows="4" required placeholder="თარიღი, მაღაზია ან შეკვეთა, რა მოხდა, მოწმე, ჩეკი / კამერა">{{ old('internal_note') }}</textarea>

      <div class="info mt-3">მომხმარებელი ნახავს მხოლოდ ზოგად ტექსტს: „საიტის წესების შესაძლო დარღვევა“. პუნქტი და აღწერა მას არ უჩანს.</div>
      <label class="d-flex align-items-center gap-2 mt-3" style="font-size:14px"><input type="checkbox" name="sms" value="1" {{ old('sms', '1') ? 'checked' : '' }}> SMS-ით შეტყობინება</label>
      <button type="submit" class="btn-o mt-3 w-100" id="gma-submit">გაფრთხილების მიცემა</button>
    </form>
    <script>
    (function(){
      var f=document.getElementById('gma-form'); if(!f) return;
      var q=document.getElementById('gma-q'), res=document.getElementById('gma-res'), uid=document.getElementById('gma-uid'),
          picked=document.getElementById('gma-picked'), search=document.getElementById('gma-search'), prior=document.getElementById('gma-prior'),
          tmp=document.getElementById('gma-tmp'), until=document.getElementById('gma-until'), sub=document.getElementById('gma-submit'), t=null;
      function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
      function sync(){
        var ty=(f.querySelector('input[name=type]:checked')||{}).value, d=(f.querySelector('input[name=days]:checked')||{}).value;
        tmp.style.display = ty==='temporary' ? '' : 'none';
        until.style.display = (ty==='temporary' && d==='date') ? '' : 'none';
        var dl={'1':'1 დღით','3':'3 დღით','7':'7 დღით','30':'30 დღით','date':'თარიღამდე'}[d]||'';
        sub.textContent = ty==='warning' ? 'გაფრთხილების მიცემა' : (ty==='full' ? (window.gmaStaff ? 'ბარათის სრული შეზღუდვა' : 'სრული შეზღუდვა') : 'შეზღუდვა '+dl);
      }
      f.addEventListener('change', sync); sync();
      if(q){ q.addEventListener('input', function(){ clearTimeout(t); var v=q.value.trim(); if(v.length<3){res.style.display='none';return;}
        t=setTimeout(function(){ fetch('{{ route('admin.customer_restrictions.users') }}?q='+encodeURIComponent(v),{credentials:'same-origin',headers:{'X-Requested-With':'XMLHttpRequest'}})
          .then(function(r){return r.json();}).then(function(rows){
            res.innerHTML = rows.length ? rows.map(function(u){return '<div data-u=\''+esc(JSON.stringify(u)).replace(/'/g,'&#39;')+'\'><b>'+esc((u.name||'')+' '+(u.surname||''))+'</b> <span class="muted">'+esc(u.tel)+' · '+u.orders+' შეკვეთა'+(u.prior?' · ადრე: '+u.prior:'')+'</span></div>';}).join('') : '<div class="muted">ვერ მოიძებნა</div>';
            res.style.display='';
          }).catch(function(){ res.innerHTML='<div class="muted">ძებნა ვერ მოხერხდა</div>'; res.style.display=''; }); }, 250); }); }
      if(res){ res.addEventListener('click', function(e){ var d=e.target.closest('[data-u]'); if(!d) return; var u=JSON.parse(d.getAttribute('data-u'));
        uid.value=u.id; document.getElementById('gma-uname').textContent=((u.name||'')+' '+(u.surname||'')).trim()||('#'+u.id);
        document.getElementById('gma-umeta').textContent=(u.tel||'')+' · '+u.orders+' შეკვეთა';
        document.getElementById('gma-av').textContent=((u.name||'').charAt(0)+(u.surname||'').charAt(0));
        picked.style.display=''; search.style.display='none';
        window.gmaStaff = !!u.staff; document.getElementById('gma-staff').style.display = u.staff ? '' : 'none';
        var lg=f.querySelector('input[name=scope][value=login]'); if(lg){ lg.disabled=!!u.staff; lg.parentNode.style.display=u.staff?'none':''; }
        if(u.staff){ var cd=f.querySelector('input[name=scope][value=card]'); if(cd) cd.checked=true; } sync();
        if(u.prior||u.active){ prior.style.display=''; prior.textContent='ამ მომხმარებელზე ადრე: '+u.prior+' შემთხვევა'+(u.active?' · ახლა აქტიური შეზღუდვა: '+u.active:''); } else { prior.style.display='none'; }
      }); }
      var ch=document.getElementById('gma-change'); if(ch){ ch.addEventListener('click', function(){ window.gmaStaff=false; document.getElementById('gma-staff').style.display='none'; var lg=f.querySelector('input[name=scope][value=login]'); if(lg){lg.disabled=false; lg.parentNode.style.display='';} uid.value=''; picked.style.display='none'; search.style.display=''; prior.style.display='none'; if(q){q.value='';q.focus();} res.style.display='none'; }); }
    })();
    </script>
  @endif
</div></div>
@endsection
