@extends('career.partials.admin-start')
@section('career-title','ვაკანსიები')
@section('career-subtitle','მართე ვაკანსიები, ფილიალები და კანდიდატების ნაკადი ერთ სივრცეში')
@section('career-body')
@php
  $vs=$state['vacancies']??[]; $cs=$state['cands']??[];
  $activeCount=count(array_filter($vs,fn($v)=>($v['status']??'')==='published'&&empty($v['hidden'])));
  $cities=[];
  foreach($vs as $v){foreach($v['branches']??[] as $bid){if(isset($branches[$bid])){$city=trim($branches[$bid]['city']??'');if($city!=='')$cities[$city]=$city;}}}
  natcasesort($cities);
  $st=['new'=>['ახალი','gc-s-new'],'interview'=>['გასაუბრება','gc-s-interview'],'hired'=>['დასაქმდა','gc-s-hired'],'rejected'=>['უარი','gc-s-rejected'],'reserve'=>['რეზერვი','gc-s-reserve']];
@endphp
<div class="stack"><div class="row archive-vac-heading"><div><h1>ვაკანსიები</h1><p class="muted">მართე ვაკანსიები ქალაქებისა და სტატუსების მიხედვით</p></div>@if($editor)<a class="btn" href="{{ route('admin.career.vacancies.create') }}">@include('career.partials.icon',['name'=>'plus']) ახალი ვაკანსია</a>@endif</div>
<nav class="tabs fbar vfil archive-tabs" aria-label="სტატუსის ფილტრი"><button type="button" class="is-on" data-gc-status="active"><span class="pill">{{ $activeCount }}</span> გამოქვეყნებული</button><button type="button" data-gc-status="all"><span class="pill">{{ count($vs) }}</span> ყველა</button><button type="button" data-gc-status="inactive"><span class="pill">{{ count($vs)-$activeCount }}</span> დასრულებული / გამორთული</button></nav>
<div class="card archive-filters"><label class="f">ძებნა<input type="search" id="gc-v6-search" placeholder="ვაკანსიის ან ფილიალის ძებნა..."></label><label class="f">ქალაქი<select id="gc-v6-city"><option value="">ყველა ქალაქი</option>@foreach($cities as $city)<option value="{{ $city }}">{{ $city }}</option>@endforeach</select></label><span id="gc-v6-result-count" class="muted small">{{ count($vs) }} ვაკანსია</span></div>
<div id="gc-v6-list" class="grid archive-vcards">
@forelse($vs as $v)
@php
$isActive=($v['status']??'')==='published' && empty($v['hidden']);
$bids=array_values(array_filter($v['branches']??[],fn($b)=>isset($branches[$b])));
$first=$bids ? $branches[$bids[0]] : null;
$cityNames=array_values(array_unique(array_filter(array_map(fn($bid)=>$branches[$bid]['city']??'', $bids))));
$branchLabels=array_values(array_map(fn($bid)=>$branches[$bid]['name']??'', $bids));
$stats=['new'=>0,'interview'=>0,'hired'=>0,'rejected'=>0,'reserve'=>0];
foreach($cs as $c){if((string)($c['vid']??'')===(string)$v['id']){$key=$c['status']??'new';if(isset($stats[$key]))$stats[$key]++;}}
$total=array_sum($stats);$hasActiveBranch=count($bids)>0;
@endphp
<div class="card vcard" data-gc-card data-gc-state="{{ $isActive?'active':'inactive' }}" data-gc-cities="{{ implode('|',$cityNames) }}" data-gc-search="{{ mb_strtolower(($v['title']??'').' '.implode(' ',$branchLabels).' '.implode(' ',$cityNames),'UTF-8') }}">
<a class="archive-vcard-link" href="{{ route('admin.career.vacancies.show',$v['id']) }}"><div class="vh"><span class="vico">@include('career.partials.icon',['name'=>'briefcase'])</span><div class="vtw"><b class="vt">{{ $v['title'] }}</b><span class="vs"><span class="pill {{ $isActive?'ok':'warn' }}">{{ $isActive?'გამოქვეყნებული':'არააქტიური' }}</span></span></div><span class="vch">@include('career.partials.icon',['name'=>'chevron-right'])</span></div>
<div class="vinfo"><div class="vr">@include('career.partials.icon',['name'=>'pin'])<span>{{ implode(', ',$cityNames) ?: 'ქალაქი არ არის მითითებული' }}@if(count($bids)===1) · {{ $first['name']??'' }}@endif</span></div><div class="vr muted">@include('career.partials.icon',['name'=>'map'])<span>{{ $first['address']??'მისამართი არ არის მითითებული' }}</span></div></div><hr class="vhr"/><div class="vmeta"><div class="vr">@include('career.partials.icon',['name'=>'calendar'])<span>გამოცხადდა: <b>{{ !empty($v['pub']) ? date('d.m.Y',strtotime($v['pub'])) : '—' }}</b></span></div><div class="vr">@include('career.partials.icon',['name'=>'users'])<span>განაცხადები სულ: <b>{{ $total }}</b></span></div></div>
@if($total)<div class="vbar" role="img" aria-label="კანდიდატების სტატუსები">@foreach($stats as $key=>$n)@if($n>0)<i class="s-{{ $key }}" style="flex:{{ $n }}"></i>@endif @endforeach</div>@endif
<div class="vchips">@foreach($stats as $key=>$n)@if($n>0)<span class="pill vp {{ $st[$key][1] }}">{{ $st[$key][0] }}: {{ $n }}</span>@endif @endforeach</div></a>
<div class="archive-vcard-actions"><a class="btn sm sec" href="{{ route('admin.career.vacancies.show',$v['id']) }}">განაცხადები</a>@if($editor)<a class="btn sm sec" href="{{ route('admin.career.vacancies.edit',$v['id']) }}">რედაქტირება</a><form method="post" action="{{ route('admin.career.vacancies.toggle',$v['id']) }}" onsubmit="return confirm('{{ $isActive?'გამორთო ვაკანსია?':'გააქტიურო ვაკანსია?' }}')">@csrf<input type="hidden" name="active" value="{{ $isActive?'0':'1' }}"><button type="submit" class="btn sm {{ $isActive?'sec':'warm' }}" @disabled(!$isActive&&!$hasActiveBranch)>{{ $isActive?'გამორთვა':'გააქტიურება' }}</button></form>@endif</div>
</div>
@empty<div class="card empty">ვაკანსია ჯერ არ არის შექმნილი.</div>@endforelse
</div><p class="card empty" id="gc-v6-no-results" hidden>ამ ფილტრებით ვაკანსია ვერ მოიძებნა.</p></div>
<script>
document.addEventListener('DOMContentLoaded',function(){const root=document.querySelector('.archive-vac-heading')?.parentElement;if(!root)return;const cards=[...document.querySelectorAll('[data-gc-card]')],tabs=[...root.querySelectorAll('[data-gc-status]')],search=document.getElementById('gc-v6-search'),city=document.getElementById('gc-v6-city'),counter=document.getElementById('gc-v6-result-count'),empty=document.getElementById('gc-v6-no-results');let status='active';function update(){let n=0;const q=search.value.trim().toLocaleLowerCase();cards.forEach(el=>{let ok=(status==='all'||el.dataset.gcState===status)&&(!city.value||(el.dataset.gcCities||'').split('|').includes(city.value))&&(!q||(el.dataset.gcSearch||'').includes(q));el.hidden=!ok;if(ok)n++});counter.textContent=n+' შედეგი';empty.hidden=n!==0;}tabs.forEach(el=>el.addEventListener('click',()=>{status=el.dataset.gcStatus;tabs.forEach(t=>{t.classList.toggle('is-on',t===el);t.setAttribute('aria-pressed',String(t===el));});update()}));search.addEventListener('input',update);city.addEventListener('change',update);update();});
</script>
@endsection
