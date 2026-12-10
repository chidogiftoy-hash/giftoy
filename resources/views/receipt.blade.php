@php
    /* 2026-12-11: სმს-ქვითარი ტელეფონზე — ღირებულება, ფასდაკლება, ფილიალი, თანამშრომელი, ნივთები და შეფასება ერთ გვერდზე.
       ფასდაკლება = (პროდუქტის საიტის ფასი − გადახდილი ფასი) × რაოდენობა, როცა გადახდილი ნაკლებია. */
    $fmt = fn ($v) => number_format((float) $v, 2, '.', '');
    $rows = [];
    $sumOrig = 0.0;
    $sumPaid = 0.0;
    foreach ($order->order_details as $item) {
        $p = $item->product;
        $qty = max(1, (int) $item->quantity);
        $paidUnit = (float) $item->base_price;
        $paid = (float) $item->total_price;
        $origUnit = max((float) ($p->price ?? 0), $paidUnit);
        $orig = round($origUnit * $qty, 2);
        if ($orig < $paid) { $orig = $paid; }
        $save = round($orig - $paid, 2);
        $sumOrig += $orig;
        $sumPaid += $paid;
        $rows[] = ['title' => $p->title ?? '', 'img' => ($p && $p->img) ? $p->get_image : '', 'qty' => $qty,
                   'unit' => $paidUnit, 'origUnit' => $origUnit, 'paid' => $paid, 'save' => $save];
    }
    $total = (float) ($order->total_price ?? $sumPaid);
    if ($total <= 0) { $total = $sumPaid; }
    $disc = round(max(0, $sumOrig - $total), 2);
    $st = $order->stock;
    $stCity = trim((string) ($st->name ?? ''));
    $stAddr = trim((string) ($st->address ?? ''));
    $ini = function ($s) { $s = trim((string) $s); return $s === '' ? '' : mb_substr($s, 0, 1) . '.'; };
    if ($order->admin) {
        $emp = trim($ini($order->admin->name) . ' ' . $ini($order->admin->surname));
    } else {
        $parts = preg_split('/\s+/u', trim((string) $order->employee_name));
        $emp = trim(implode(' ', array_map($ini, array_slice(array_filter($parts), 0, 2))));
    }
    $when = $order->ordered_at ? \Carbon\Carbon::parse($order->ordered_at)->format('d.m.Y · H:i') : ($order->formatted_order_date ?? '');
    $rated = $order->poll()->count() > 0;
    $q = $questions->first();
@endphp
<!DOCTYPE html>
<html lang="ka">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#faf6f1">
<title>სმს-ქვითარი №{{ $order->order_number }} · Giftoy</title>
<style>
@font-face{font-family:HelveticaNeueLTGEO;font-style:normal;font-weight:400;font-display:swap;src:url('https://giftoy.ge/assets/fonts/Linotype-HelveticaNeueLTGEO55Roman.ttf') format('truetype')}
:root{--ink:#3a1247;--ink2:#5d2a6e;--muted:#7d6f86;--line:#ece4ef;--bg:#faf6f1;--card:#fff;--or:#ff7a00;--gr:#1f9d55;--grbg:#dff7e6}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.4 HelveticaNeueLTGEO,system-ui,-apple-system,sans-serif;-webkit-text-size-adjust:100%;overflow-x:hidden}
.w{max-width:480px;margin:0 auto;padding:12px 16px calc(24px + env(safe-area-inset-bottom,0px))}
.top{display:flex;align-items:center;justify-content:space-between;padding:6px 2px 12px;border-bottom:1px solid var(--line);margin-bottom:16px}
.top img{height:38px;width:auto;display:block}
.top .r{display:flex;align-items:center;gap:8px;color:var(--ink);font-weight:700;font-size:15px}
.top .r svg{width:26px;height:26px}
.tk{position:relative;background:linear-gradient(160deg,#5a1a5c 0%,#4a1450 100%);color:#fff;border-radius:22px;padding:20px 20px 16px;box-shadow:0 10px 24px rgba(74,20,80,.22)}
.tk:before,.tk:after{content:"";position:absolute;top:calc(50% - 4px);width:22px;height:22px;border-radius:50%;background:var(--bg)}
.tk:before{left:-11px}.tk:after{right:-11px}
.tk h1{margin:0 0 12px;font-size:23px;font-weight:900;letter-spacing:.2px;display:flex;justify-content:space-between;align-items:center}
.tk h1 svg{width:34px;height:34px;color:#ff9a3c;flex:0 0 auto}
.row{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-size:15.5px;margin:4px 0}
.row b{font-size:18px;font-weight:800;white-space:nowrap}
.row .d{color:#7ee2a8}
.cut{border-top:2px dashed rgba(255,255,255,.35);margin:12px 0 10px}
.sum{display:flex;justify-content:space-between;align-items:center;gap:10px}
.sum span{font-size:16px;font-weight:700}
.sum b{font-size:38px;font-weight:900;line-height:1;white-space:nowrap;letter-spacing:-.5px}
.meta{display:flex;justify-content:space-between;margin-top:10px;font-size:14px;opacity:.9}
.card{display:flex;align-items:center;gap:14px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:13px 16px;margin-top:10px;text-decoration:none;color:inherit}
.card .ic{flex:0 0 auto;width:30px;height:30px;color:var(--or);display:grid;place-items:center;padding-right:14px;border-right:1px solid var(--line);box-sizing:content-box}
.card .ic svg{width:26px;height:26px}
.card .tx{flex:1 1 auto;min-width:0}
.card .tx b{display:block;font-size:16.5px;font-weight:800}
.card .tx small{display:block;color:var(--muted);font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.card .v{font-weight:800;font-size:17px;white-space:nowrap}
.card .ch{color:var(--ink2);font-size:22px}
h2{font-size:19px;font-weight:900;margin:22px 2px 10px}
.items{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:4px 14px}
.it{display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}
.it:last-child{border-bottom:0}
.it .ph{flex:0 0 64px;width:64px;height:64px;border-radius:12px;background:#f4eef6;overflow:hidden;display:grid;place-items:center;font-size:26px}
.it .ph img{width:100%;height:100%;object-fit:contain}
.it .nm{flex:1 1 auto;min-width:0}
.it .nm b{display:block;font-size:15px;font-weight:800;line-height:1.3;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.it .nm small{display:block;margin-top:4px;font-size:14px;color:var(--ink2);white-space:nowrap}
.it .nm s{color:var(--muted);margin-right:6px}
.it .pr{flex:0 0 auto;text-align:right}
.it .pr b{display:block;font-size:17px;font-weight:900;white-space:nowrap}
.it .pr i{display:inline-block;margin-top:4px;font-style:normal;font-size:13px;font-weight:800;color:var(--gr);background:var(--grbg);border-radius:8px;padding:2px 8px;white-space:nowrap}
.it.more{display:none}.items.open .it.more{display:flex}
.btn2{display:flex;justify-content:center;align-items:center;gap:8px;width:100%;margin-top:10px;padding:13px;border:1.5px solid var(--ink2);border-radius:14px;background:#fff;color:var(--ink2);font:inherit;font-weight:800;font-size:15.5px;cursor:pointer}
.ok{display:flex;align-items:center;gap:14px;margin-top:16px;background:var(--grbg);color:#14673a;border-radius:16px;padding:15px 18px;font-weight:800;font-size:16.5px}
.ok span{font-size:22px;padding-right:14px;border-right:1px solid rgba(20,103,58,.25)}
.note{text-align:center;color:var(--muted);font-size:13.5px;margin:16px 0 0}
.rv{margin-top:22px}
.hero{display:flex;align-items:center;justify-content:space-between;gap:8px;background:linear-gradient(120deg,#ffe8d2,#fff1e3);border-radius:22px;padding:14px 14px 0 20px;overflow:hidden;min-height:132px}
.hero h3{margin:0 0 14px;font-size:24px;line-height:1.25;font-weight:900;color:var(--ink)}
.hero img{width:128px;height:auto;align-self:flex-end;display:block}
.sm{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}
.sm button{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 4px 12px;border-radius:16px;border:2px solid transparent;font:inherit;font-weight:800;font-size:14.5px;color:var(--ink);cursor:pointer}
.sm .s1{background:#fde3e6}.sm .s2{background:#fde6e0}.sm .s3{background:#e3f8ea}
.sm .f{font-size:46px;line-height:1}
.sm button.on{border-color:#1f7a45;box-shadow:0 4px 12px rgba(31,122,69,.18)}
.sm .s1.on,.sm .s2.on{border-color:#c62f3b;box-shadow:0 4px 12px rgba(198,47,59,.18)}
.sm button.on:after{content:"✓";position:absolute;top:6px;right:6px;width:24px;height:24px;border-radius:50%;background:#1f7a45;color:#fff;font-size:14px;display:grid;place-items:center}
.sm .s1.on:after,.sm .s2.on:after{background:#c62f3b}
.lh{display:flex;justify-content:space-between;align-items:baseline;margin:20px 2px 10px}
.lh b{font-size:18px;font-weight:900}.lh small{color:var(--muted);font-size:13px}
.rs{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.rs button{display:flex;align-items:center;gap:10px;padding:12px 12px;border:1.5px solid #cdbfd3;border-radius:14px;background:#fff;font:inherit;font-weight:700;font-size:14.5px;color:var(--ink);cursor:pointer;text-align:left}
.rs button span{font-size:20px}
.rs button.on{background:var(--ink);border-color:var(--ink);color:#fff}
textarea{width:100%;min-height:110px;border:1.5px solid #d9ccdf;border-radius:14px;padding:12px 14px;font:inherit;font-size:16px;color:var(--ink);resize:vertical;background:#fff}
.cnt{text-align:right;color:var(--muted);font-size:13px;margin-top:4px}
.lock{display:flex;align-items:center;gap:8px;color:var(--muted);font-size:13.5px;margin:12px 2px 0}
.go{width:100%;margin-top:14px;padding:16px;border:0;border-radius:16px;background:var(--ink);color:#fff;font:inherit;font-size:18px;font-weight:800;cursor:pointer;box-shadow:0 8px 18px rgba(58,18,71,.25)}
.go:disabled{opacity:.45}
.err{margin-top:12px;background:#fde3e6;color:#9b1c2c;border-radius:12px;padding:12px 14px;font-weight:700}
</style>
</head>
<body>
<div class="w">
    <div class="top">
        <a href="{{ route('index') }}" aria-label="Giftoy"><img src="{{ asset('/assets/images/logo.svg') }}" alt="Giftoy"></a>
        <div class="r"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2.5h12v19l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>ქვითარი</div>
    </div>

    <div class="tk">
        <h1>სმს-ქვითარი <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg></h1>
        @if($disc > 0.004)
            <div class="row"><span>საწყისი ღირებულება</span><b>{{ $fmt($sumOrig) }} ₾</b></div>
            <div class="row"><span>ფასდაკლება</span><b class="d">−{{ $fmt($disc) }} ₾</b></div>
        @endif
        <div class="cut"></div>
        <div class="sum"><span>სულ გადახდილია</span><b>{{ $fmt($total) }} ₾</b></div>
        <div class="meta"><span>№{{ $order->order_number }}</span><span>{{ $when }}</span></div>
    </div>

    @if($st)
        <a class="card" @if($st->latitude && $st->longitude) href="https://www.google.com/maps?q={{ $st->latitude }},{{ $st->longitude }}" target="_blank" rel="noopener" @endif>
            <span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg></span>
            <span class="tx"><b>{{ $stCity !== '' ? $stCity : 'ფილიალი' }}</b>@if($stAddr !== '')<small>{{ $stAddr }}</small>@endif</span>
            <span class="ch">›</span>
        </a>
    @endif
    @if($emp !== '')
        <div class="card">
            <span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></span>
            <span class="tx"><b>თანამშრომელი</b></span>
            <span class="v">{{ $emp }}</span>
        </div>
    @endif

    <h2>შეძენილი ნივთები</h2>
    <div class="items" id="items">
        @foreach($rows as $i => $r)
            <div class="it {{ $i >= 3 ? 'more' : '' }}">
                <div class="ph">@if($r['img'])<img src="{{ $r['img'] }}" alt="" loading="lazy">@else 🎁 @endif</div>
                <div class="nm">
                    <b>{{ $r['title'] }}</b>
                    <small>@if($r['save'] > 0.004)<s>{{ $fmt($r['origUnit']) }} ₾</s>@endif{{ $fmt($r['unit']) }} ₾ × {{ $r['qty'] }}</small>
                </div>
                <div class="pr"><b>{{ $fmt($r['paid']) }} ₾</b>@if($r['save'] > 0.004)<i>−{{ $fmt($r['save']) }} ₾</i>@endif</div>
            </div>
        @endforeach
    </div>
    @if(count($rows) > 3)
        <button type="button" class="btn2" id="more" onclick="var b=document.getElementById('items');b.classList.toggle('open');this.firstChild.textContent=b.classList.contains('open')?'ნაკლების ნახვა ':'ყველა ნივთის ნახვა ({{ count($rows) }}) ';this.lastChild.textContent=b.classList.contains('open')?'⌃':'⌄'">ყველა ნივთის ნახვა ({{ count($rows) }}) <span>⌄</span></button>
    @endif

    @if($rated || \Session::has('Success'))
        <div class="ok"><span>✓</span>შეფასება მიღებულია — მადლობა! 💜</div>
    @elseif($q)
        <form class="rv" id="rv" action="{{ route('receipt.rate.store') }}" method="POST">
            @csrf
            <input type="hidden" name="order_id" value="{{ $order->id }}">
            <input type="hidden" name="question_id[]" value="{{ $q->id }}">
            <input type="hidden" name="rating-{{ $q->id }}" id="rate" value="">
            <div class="hero"><h3>როგორი იყო<br>მომსახურება?</h3><img src="{{ asset('/assets/images/bear.webp') }}" alt=""></div>
            <div class="sm" id="sm">
                <button type="button" class="s1" data-v="5"><span class="f">😠</span>ძალიან ცუდი</button>
                <button type="button" class="s2" data-v="10"><span class="f">🙁</span>ცუდი</button>
                <button type="button" class="s3" data-v="{{ $q->max_rating }}"><span class="f">😊</span>კარგი</button>
            </div>
            <div class="lh"><b>რა იყო მიზეზი?</b><small>სურვილისამებრ</small></div>
            <div class="rs" id="rs">
                <button type="button" data-t="თანამშრომელი"><span>👤</span>თანამშრომელი</button>
                <button type="button" data-t="სისუფთავე"><span>✨</span>სისუფთავე</button>
                <button type="button" data-t="არჩევანი"><span>🛍️</span>არჩევანი</button>
                <button type="button" data-t="სისწრაფე"><span>⚡</span>სისწრაფე</button>
            </div>
            <div class="lh"><b>კომენტარი</b><small>სურვილისამებრ</small></div>
            <textarea id="cm" maxlength="300" placeholder="გაგვიზიარეთ შთაბეჭდილება..."></textarea>
            <div class="cnt"><span id="cn">0</span>/300</div>
            <input type="hidden" name="comment" id="cmh" value="">
            <div class="lock"><span>🔒</span>შეფასება კონფიდენციალურია</div>
            @if(\Session::has('Error'))<div class="err">{!! \Session::get('Error') !!}</div>@endif
            <button type="submit" class="go" id="go" disabled>შეფასების გაგზავნა →</button>
        </form>
    @endif

    <p class="note">გაყიდული საქონელი უკან არ ბრუნდება · მადლობა შენაძენისთვის! 💜</p>
</div>
<script>
(function(){
  var f=document.getElementById('rv');if(!f)return;
  var rate=document.getElementById('rate'),go=document.getElementById('go'),cm=document.getElementById('cm'),cn=document.getElementById('cn'),cmh=document.getElementById('cmh');
  [].forEach.call(document.querySelectorAll('#sm button'),function(b,_,all){b.addEventListener('click',function(){[].forEach.call(document.querySelectorAll('#sm button'),function(x){x.classList.remove('on')});b.classList.add('on');rate.value=b.getAttribute('data-v');go.disabled=false})});
  [].forEach.call(document.querySelectorAll('#rs button'),function(b){b.addEventListener('click',function(){b.classList.toggle('on')})});
  cm.addEventListener('input',function(){cn.textContent=String(cm.value.length)});
  f.addEventListener('submit',function(e){if(!rate.value){e.preventDefault();return}
    var r=[].map.call(document.querySelectorAll('#rs button.on'),function(b){return b.getAttribute('data-t')});
    var t=cm.value.trim();cmh.value=(r.length?'მიზეზი: '+r.join(', ')+(t?'. ':''):'')+t;go.disabled=true;go.textContent='იგზავნება...'});
})();
</script>
</body>
</html>
