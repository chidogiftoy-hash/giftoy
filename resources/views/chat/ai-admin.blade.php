<!doctype html>
<html lang="ka">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>AI მართვა</title>
<style>
body{margin:0;font-family:'Noto Sans Georgian',system-ui,sans-serif;background:#f5f2fc;color:#1d1830}
.w{max-width:860px;margin:0 auto;padding:14px 14px 60px}
h1{font-size:21px;margin:6px 0 4px}h2{font-size:16px;margin:22px 0 8px}
.top{display:flex;align-items:center;gap:10px}.top a{color:#6d4fd1;text-decoration:none;font-weight:700}
.card{background:#fff;border-radius:16px;padding:14px;box-shadow:0 1px 3px rgba(30,20,60,.06);margin-bottom:12px}
.kpi{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.kpi div{background:#fff;border-radius:14px;padding:10px 12px}.kpi b{display:block;font-size:19px}.kpi span{font-size:12px;color:#6b6585}
.row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px dashed #e6e0f5}
.row:last-child{border:0}.row small{display:block;color:#6b6585;font-size:12px}
input[type=number],input[type=text],select{font:inherit;font-size:15px;padding:7px 9px;border:1px solid #d9d1f0;border-radius:10px;width:140px}
.sw{width:22px;height:22px}
.warn{background:#fff4e5;border:1px solid #f3c27a;color:#7a4a00;border-radius:12px;padding:10px 12px;margin:10px 0}
.ok{background:#e5f6ec;border:1px solid #9ad3b0;color:#17693c;border-radius:12px;padding:10px 12px;margin:10px 0}
table{width:100%;border-collapse:collapse;font-size:14px}td,th{padding:6px 4px;border-bottom:1px solid #eee;text-align:left}td.n{text-align:right;white-space:nowrap}
.btn{background:#6d4fd1;color:#fff;border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:800;font-size:16px;width:100%;cursor:pointer;margin-top:10px}
.users{max-height:260px;overflow:auto;display:grid;gap:2px}.users label{display:flex;gap:8px;align-items:center;padding:4px 2px;font-size:14px}.users small{color:#6b6585}
</style>
</head>
<body><div class="w">
<div class="top"><a href="/chat">‹ ჩატი</a></div>
<h1>🤖 AI მართვა</h1>
@if(session('ok'))<div class="ok">{{ session('ok') }}</div>@endif
<h2>🔑 გასაღები</h2>
<div class="card">
  <div class="row"><span>OpenAI გასაღები — ერთი ყველაფრისთვის<small>შიდა ჩატის AI, 📚 ბიბლიოთეკა, 🎤 ხმოვანი, ✨ გამართვა, 🧸 თოი</small></span><b style="color:{{ $hasKey ? '#17693c' : '#b3261e' }}">{{ $hasKey ? 'ჩაწერილია ✓' : 'არ არის' }}</b></div>
  @if($canKey)
  <form id="kf" autocomplete="off" style="margin-top:8px">
    <ol style="margin:4px 0 8px 18px;padding:0;font-size:14px;color:#4c4466"><li><b>platform.openai.com</b> → Settings → API keys → Create new secret key</li><li>Billing → Add credits (მაგ. $10)</li><li>გასაღები (sk-…) ჩასვი აქ და შეინახე</li></ol>
    <div style="display:flex;gap:8px"><input id="kv" type="password" autocomplete="off" spellcheck="false" placeholder="sk-…" style="flex:1;width:auto"><button type="submit" class="btn" style="width:auto;margin:0;padding:8px 16px">შენახვა</button></div>
    <small style="color:#6b6585">გასაღები ინახება მხოლოდ სერვერზე და აქ აღარ გამოჩნდება. შენახვამდე მოწმდება.</small>
    <div id="km" style="margin-top:6px;font-weight:700"></div>
    @if($hasKey)<button type="button" id="kdel" style="margin-top:6px;border:0;background:none;color:#b3261e;font:inherit;cursor:pointer;padding:0">გასაღების წაშლა</button>@endif
  </form>
  @else
  <small style="color:#6b6585">გასაღებს წერს მფლობელი/დირექტორი.</small>
  @endif
</div>
<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px">
  <span>📚 AI ბიბლიოთეკა<small style="display:block;color:#6b6585;font-size:12px">ჩატის წესები და პასუხები, რომლითაც AI პასუხობს{{ $libPending ? ' · ' . $libPending . ' დასადასტურებელი' : '' }}</small></span>
  <a href="/chat/library" style="background:#6d4fd1;color:#fff;border-radius:12px;padding:9px 14px;text-decoration:none;font-weight:800;white-space:nowrap">გახსნა ›</a>
</div>
@if(\App\Services\Ai\GmAi::overBudget())<div class="warn">ლიმიტი ამოიწურა — ფასიანი AI ფუნქციები შეჩერებულია. ჩატი მუშაობს.</div>@endif

<h2>ხარჯი</h2>
<div class="kpi">
  <div><b>${{ number_format($stats['day'], 3) }}</b><span>დღეს · ლიმიტი ${{ number_format($s['day_usd'], 2) }}</span></div>
  <div><b>${{ number_format($stats['month'], 3) }}</b><span>ამ თვეში · ლიმიტი ${{ number_format($s['month_usd'], 2) }} ({{ $s['month_usd'] > 0 ? round($stats['month'] / $s['month_usd'] * 100) : 0 }}%)</span></div>
  <div><b>${{ number_format($stats['forecast'], 2) }}</b><span>თვის სავარაუდო ჯამი</span></div>
  <div><b>{{ $stats['requests'] }}</b><span>მოთხოვნა ამ თვეში{{ $stats['failed'] ? ' · ' . $stats['failed'] . ' ვერ შესრულდა' : '' }}</span></div>
  <div><b>{{ $stats['minutes'] }}</b><span>ხმოვანის წუთი</span></div>
  <div><b>{{ number_format($stats['tokens']) }}</b><span>ტოკენი</span></div>
</div>
@php $FN = ['voice'=>'🎤 ხმოვანი → ტექსტი','voice_fix'=>'🎤 ხმოვანის გამართვა','polish'=>'✨ ტექსტის გამართვა','assistant'=>'🧸 თოი','voice_reply'=>'🔊 ხმოვანი პასუხი','live'=>'📞 პირდაპირი საუბარი']; @endphp
<div class="card">
<table><tr><th>ფუნქცია</th><th class="n">მოთხოვნა</th><th class="n">ღირებულება</th></tr>
@forelse($byFeature as $r)<tr><td>{{ $FN[$r->feature] ?? $r->feature }}</td><td class="n">{{ $r->n }}</td><td class="n">${{ number_format($r->c, 4) }}</td></tr>@empty<tr><td colspan="3">ამ თვეში ჯერ არაფერი</td></tr>@endforelse
</table></div>
<div class="card">
<table><tr><th>თანამშრომელი</th><th>ობიექტი</th><th class="n">მოთხ.</th><th class="n">წუთი</th><th class="n">$</th></tr>
@forelse($byUser as $r)<tr><td>{{ $people[(int) $r->user_id]['name'] ?? ('#' . $r->user_id) }}</td><td>{{ $people[(int) $r->user_id]['unit'] ?? '' }}</td><td class="n">{{ $r->n }}</td><td class="n">{{ round($r->ms / 60000, 1) }}</td><td class="n">{{ number_format($r->c, 4) }}</td></tr>@empty<tr><td colspan="5">—</td></tr>@endforelse
</table></div>
@if($byBranch)<div class="card"><table><tr><th>ობიექტი</th><th class="n">$</th></tr>@foreach($byBranch as $b => $c)<tr><td>{{ $b }}</td><td class="n">{{ number_format($c, 4) }}</td></tr>@endforeach</table></div>@endif

<form method="post" action="/chat/ai-admin">@csrf
<h2>ჩამრთველები</h2>
<div class="card">
@php $SW = ['voice'=>['🎤 ხმოვანი მიმოწერა','ჩაწერა → ტექსტი ველში, რედაქტირება, გაგზავნა'],'polish'=>['✨ ტექსტის გამართვა','გასწორება, შემოკლება, ოფიციალურად…'],'assistant'=>['🧸 თოი — პირადი ასისტენტი','შემდეგი ეტაპი'],'actions'=>['⚙ პროგრამაში მოქმედებები','მხოლოდ დადასტურებით — შემდეგი ეტაპი'],'voice_reply'=>['🔊 ხმოვანი პასუხები','ძვირი — ნაგულისხმევად გამორთული'],'live'=>['📞 პირდაპირი საუბარი','ყველაზე ძვირი — ნაგულისხმევად გამორთული']]; @endphp
<label class="row"><span>💬 შიდა ჩატის AI შემოთავაზებები<small>ბიბლიოთეკით ამზადებს პასუხს — ადმინი აგზავნის</small></span><input class="sw" type="checkbox" name="chat_suggest" value="1" @checked($chatSuggest)></label>
@foreach($SW as $k => [$t, $d])
<label class="row"><span>{{ $t }}<small>{{ $d }}</small></span><input class="sw" type="checkbox" name="{{ $k }}" value="1" @checked($s[$k])></label>
@endforeach
</div>
<h2>ლიმიტები და მოდელები</h2>
<div class="card">
<label class="row"><span>დღიური ლიმიტი ($)</span><input type="number" step="0.5" min="0" name="day_usd" value="{{ $s['day_usd'] }}"></label>
<label class="row"><span>თვიური ლიმიტი ($)<small>50%, 80%, 100%-ზე გაფრთხილება; 100%-ზე ფასიანი AI ჩერდება</small></span><input type="number" step="1" min="0" name="month_usd" value="{{ $s['month_usd'] }}"></label>
<label class="row"><span>ხმოვანის მაქს. ხანგრძლივობა (წამი)</span><input type="number" min="10" max="600" name="voice_max_sec" value="{{ $s['voice_max_sec'] }}"></label>
<label class="row"><span>ჩანაწერების შენახვის ვადა (დღე)<small>ხმოვანის ფაილი სერვერზე არ ინახება — იგზავნება მხოლოდ ტექსტი</small></span><input type="number" min="1" name="keep_days" value="{{ $s['keep_days'] }}"></label>
<label class="row"><span>ტექსტის მოდელი</span><input type="text" name="text_model" value="{{ $s['text_model'] }}"></label>
<label class="row"><span>ხმოვანის მოდელი</span><input type="text" name="stt_model" value="{{ $s['stt_model'] }}"></label>
<label class="row"><span>მომწოდებელი</span><select name="provider"><option value="openai" @selected($s['provider']==='openai')>OpenAI</option><option value="mock" @selected($s['provider']==='mock')>სატესტო (უფასო, ცრუ პასუხები)</option></select></label>
</div>
<h2>ვისთვის არის ჩართული</h2>
<div class="card">
<label class="row"><span>სატესტო რეჟიმი<small>ჩართულია მხოლოდ ადმინებზე და ქვემოთ მონიშნულებზე</small></span><input class="sw" type="checkbox" name="test_mode" value="1" @checked($s['test_mode'])></label>
<div class="users">
@php $sel = array_map('intval', (array) $s['test_users']); $emps = collect($people)->filter(fn ($p) => $p['role'] === 'employee')->sortBy('name'); @endphp
@foreach($emps as $id => $p)<label><input type="checkbox" name="test_users[]" value="{{ $id }}" @checked(in_array((int) $id, $sel, true))> {{ $p['name'] }} <small>{{ $p['unit'] }}</small></label>@endforeach
</div>
</div>
<button class="btn" type="submit">შენახვა</button>
</form>
</div><script>
(function(){var f=document.getElementById('kf');if(!f)return;var m=document.getElementById('km'),tok='{{ csrf_token() }}';
function send(body){return fetch('/chat/api/ai/key',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','Accept':'application/json','X-CSRF-TOKEN':tok,'X-Requested-With':'XMLHttpRequest'},body:JSON.stringify(body)}).then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(!r.ok)throw new Error(j.message||('შეცდომა '+r.status));return j})})}
f.addEventListener('submit',function(e){e.preventDefault();var v=document.getElementById('kv').value.trim();if(!v)return;m.style.color='#4c4466';m.textContent='⏳ ვამოწმებ…';send({key:v}).then(function(){document.getElementById('kv').value='';m.style.color='#17693c';m.textContent='✓ შეინახა და მუშაობს';setTimeout(function(){location.reload()},900)}).catch(function(er){m.style.color='#b3261e';m.textContent=er.message})});
var d=document.getElementById('kdel');if(d)d.addEventListener('click',function(){if(!confirm('წავშალო გასაღები? AI ფუნქციები გამოირთვება (ჩატი იმუშავებს).'))return;send({remove:1}).then(function(){location.reload()})});})();
</script>
</body></html>
