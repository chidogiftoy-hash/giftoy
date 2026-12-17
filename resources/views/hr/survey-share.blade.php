{{-- 2026-12-17 (cg243): ანონიმური გამოკითხვის გაზიარებული შედეგები — მხოლოდ სანახავად --}}
<!doctype html>
<html lang="ka"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>{{ $s['title'] }} — შედეგები</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#F6F5FA;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#1F1E2A}
.w{max-width:1280px;margin:0 auto;padding:14px}.card{background:#fff;border:1px solid #E4E2EE;border-radius:14px;padding:12px 14px;margin-bottom:10px}
h1{font-size:18px;margin:0 0 6px;line-height:1.3}.chips{display:flex;gap:6px;flex-wrap:wrap}.chip{font-size:12px;padding:2px 9px;border-radius:7px;background:#EEEDFE;color:#3C3489}.chip.ro{background:#F1F0F5;color:#5B5A68}
.top{display:grid;gap:10px}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.stats div{background:#F6F5FA;border-radius:10px;padding:6px 10px}.stats b{display:block;font-size:19px}.stats small{font-size:12px;color:#6B6A78}
.bar{height:6px;background:#ECEAF3;border-radius:3px;overflow:hidden}.bar i{display:block;height:100%;background:#639922}
.grid{display:grid;gap:10px}.sc{overflow-x:auto}table{width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed}
.h td{font-size:11px;color:#8A8996;text-align:center}.h td:first-child{text-align:left;width:28%}.q{font-size:12.5px;line-height:1.3;padding-right:6px}.q span{color:#534AB7;font-weight:700}.q small{display:block;color:#8A8996;font-size:11px;margin-top:2px}
.c{position:relative;border-radius:8px;padding:7px 4px;text-align:center;font-size:11.5px;line-height:1.25;background:#F1F0F5;overflow:hidden;cursor:pointer;word-break:break-word}
.c>i{position:absolute;left:0;top:0;bottom:0}.c>span{position:relative}.c b{display:block;font-size:13px;margin-top:2px}.c em{display:none;font-style:normal;font-size:11px;font-weight:700;margin-top:3px}.c.on em{display:block}.c.on{outline:2px solid #534AB7;outline-offset:-2px}
.g>i{background:#97C459}.y>i{background:#FAC775}.o>i{background:#F0997B}.r>i{background:#F09595}.z{color:#8A8996}
.leg{display:flex;gap:12px;flex-wrap:wrap;font-size:11.5px;color:#6B6A78;margin:6px 4px 0}.leg i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:4px}
.th{font-weight:700;font-size:14px;margin-bottom:8px;line-height:1.35}.th span{color:#8A8996;font-weight:400}.qt{border-left:2px solid #AFA9EC;padding:4px 10px;margin-bottom:8px;font-size:13px;line-height:1.45;color:#3D3C48}.mut{color:#8A8996;font-size:13px}
.foot{text-align:center;color:#8A8996;font-size:12px;margin:14px 0}
@media(min-width:900px){.top{grid-template-columns:minmax(0,1fr) auto;align-items:center}.stats{grid-template-columns:repeat(3,96px)}.bar{grid-column:1/-1}.grid{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}.grid.one{grid-template-columns:1fr}.q{font-size:13.5px}.c{font-size:12.5px;padding:9px 6px}.c b{font-size:15px}}
</style></head><body><div class="w">
<div class="card top"><div><h1>{{ $s['title'] }}</h1><div class="chips"><span class="chip">🛡 ანონიმური</span><span class="chip ro">👁 მხოლოდ სანახავად</span></div></div>
<div class="stats"><div><b>{{ $total }}</b><small>მიმღები</small></div><div><b>{{ $n }}</b><small>შეავსო · {{ $total ? round(min($n,$total)/$total*100) : 0 }}%</small></div><div><b>{{ max(0,$total-$n) }}</b><small>დარჩა</small></div></div>
<div class="bar"><i style="width:{{ $total ? round(min($n,$total)/$total*100) : 0 }}%"></i></div></div>
@if($few)
<div class="card mut">🛡 ანონიმურობისთვის შედეგები გამოჩნდება მინიმუმ 3 პასუხის შემდეგ · ახლა: {{ $n }}</div>
@else
<div class="grid {{ ($choice && $texts) ? '' : 'one' }}">
@if($choice)<div><div class="card"><div class="sc"><table style="min-width:{{ 110 + $maxc * 74 }}px">
<tr class="h"><td>კითხვა</td>@for($i=0;$i<$maxc;$i++)<td>{{ $i ? $i+1 : '🥇 ტოპი' }}</td>@endfor</tr>
@foreach($choice as $q)<tr><td class="q"><span>{{ $q['no'] }}.</span> {{ $q['text'] }}<small>{{ $q['n'] }} პასუხი</small></td>
@foreach($q['list'] as $x)<td class="c {{ $x['col'] }}" onclick="this.classList.toggle('on')"><i style="width:{{ $x['p'] }}%"></i><span>{{ $x['t'] }}<b>{{ $x['p'] }}%</b><em>{{ $x['c'] }} ადამიანი</em></span></td>@endforeach
@for($j=count($q['list']);$j<$maxc;$j++)<td></td>@endfor</tr>@endforeach
</table></div><div class="leg"><span><i style="background:#639922"></i>ყველაზე მეტი</span><span><i style="background:#EF9F27"></i>საშუალო</span><span><i style="background:#E24B4A"></i>ყველაზე ნაკლები</span><span>დააჭირე უჯრას — ნახავ რამდენმა აირჩია</span></div></div></div>@endif
@if($texts)<div>@foreach($texts as $t)<div class="card"><div class="th">💬 {{ $t['no'] }}. {{ $t['text'] }} <span>· {{ count($t['list']) }}</span></div>
@forelse($t['list'] as $x)<div class="qt">„{{ $x }}“</div>@empty<div class="mut">ტექსტური პასუხი ჯერ არ არის</div>@endforelse</div>@endforeach</div>@endif
</div>
@endif
<div class="foot">giftoy.ge · ანონიმური გამოკითხვის შედეგები · ვინაობა, ობიექტი და დრო არ ჩანს</div>
</div></body></html>
