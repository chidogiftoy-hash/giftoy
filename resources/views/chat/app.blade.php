<!doctype html>
<html lang="ka">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta name="csrf-token" content="{{ $boot['csrf'] }}">
<meta name="theme-color" content="#ffffff">
<link rel="manifest" href="/gm-app.webmanifest">
<link rel="apple-touch-icon" href="/gm-app-180.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Giftoy">
<title>ჩატები</title>
{{-- 2026-12-14: შიდა ჩატი ცალკე სერვისად. სტილი და კოდი: public/gm-chat.css, public/gm-chat.js --}}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Georgian:wght@400;600;700;800&display=swap">
<link rel="stylesheet" href="{{ asset('gm-chat.css') }}?v={{ @filemtime(public_path('gm-chat.css')) }}">
</head>
<body>
<div id="gc" class="gc" aria-live="off">
  <section class="gc-list" id="gcList" aria-label="ჩატების სია">
    <header class="gc-lhead">
      <a class="gc-ib" href="{{ $boot['back'] }}" aria-label="უკან, HR-ში">‹</a>
      <h1>ჩატები</h1>
      <button type="button" class="gc-ib" id="gcMute" aria-pressed="true" aria-label="ხმა">🔔</button>
      @if(!empty($boot['admin']))<button type="button" class="gc-ib" id="gcPNew" title="თანამშრომელთან პირადი ჩატი" aria-label="თანამშრომელთან პირადი ჩატი">👤</button>@endif
      @if($boot['owner'])<button type="button" class="gc-ib" id="gcNew" title="ახალი ჯგუფი" aria-label="ახალი დახურული ჯგუფი">＋</button>@endif
      {{-- 2026-12-16: AI მართვა და ბიბლიოთეკა — ერთი ღილაკი (ადმინს 🤖 „AI მართვა“, იქიდან ბიბლიოთეკაც) --}}
      @if(!empty($boot['aiAdmin']))<a class="gc-ib" id="gcLib" href="{{ $boot['aiAdmin'] }}" title="AI მართვა და ბიბლიოთეკა" aria-label="AI მართვა">🤖<span class="gc-libn" hidden></span></a>
      @elseif(!empty($boot['lib']))<a class="gc-ib" id="gcLib" href="{{ $boot['lib'] }}" title="AI ბიბლიოთეკა" aria-label="AI ბიბლიოთეკა">📚<span class="gc-libn" hidden></span></a>@endif
    </header>
    <div class="gc-search"><label class="gc-sr" for="gcQ">ძებნა</label><span aria-hidden="true">⌕</span><input id="gcQ" type="search" placeholder="ფილიალის ძებნა" autocomplete="off"></div>
    <div class="gc-pushbar" id="gcPushBar" hidden></div>
    <div class="gc-seg" id="gcSeg" role="tablist" aria-label="ფილტრი"></div>
    <div class="gc-rows" id="gcRows"><div class="gc-empty">იტვირთება…</div></div>
  </section>
  <section class="gc-thread" id="gcThread" aria-label="ჩატი" hidden>
    <header class="gc-thead">
      <button type="button" class="gc-ib" id="gcBack" aria-label="ჩატების სიაში დაბრუნება">‹</button>
      <span class="gc-code" id="gcCode"></span>
      <div class="gc-tt"><h2 id="gcTitle"></h2><div class="gc-sub" id="gcSub"></div></div>
      <button type="button" class="gc-ib" id="gcEdit" hidden aria-label="ჯგუფის წევრები და სახელი">⚙</button>
    </header>
    <a class="gc-iss" id="gcIss" hidden></a>
    <div class="gc-scroll" id="gcScroll" tabindex="-1">
      <div class="gc-older" id="gcOlder" hidden><button type="button">ძველი შეტყობინებები</button></div>
      <div class="gc-msgs" id="gcMsgs" role="log" aria-live="polite" aria-relevant="additions"></div>
    </div>
    <button type="button" class="gc-down" id="gcDown" hidden aria-label="ბოლო შეტყობინებებზე ჩასვლა">↓ <span></span></button>
    <div class="gc-note" id="gcNote" hidden>📣 აქ წერს მხოლოდ მფლობელი — დაწერილი ყველა ობიექტის ჩატში მიდის</div>
    <form class="gc-compose" id="gcForm" autocomplete="off">
      <div class="gc-ctx" id="gcCtx" hidden><span class="ci" aria-hidden="true"></span><div class="ct"><b></b><span></span></div><button type="button" class="gc-ib" id="gcCtxX" aria-label="გაუქმება">×</button></div>
      <div class="gc-dm" id="gcDm" hidden></div>
      <div class="gc-chips" id="gcChips"></div>
      <div class="gc-att" id="gcAtt" hidden></div>
      <div class="gc-crow">
        <label class="gc-ib gc-plus" title="ფოტო"><input type="file" id="gcFile" accept="image/*" multiple hidden><span aria-hidden="true">＋</span><span class="gc-sr">ფოტოს დამატება</span></label>
        <label class="gc-sr" for="gcText">შეტყობინება</label>
        <textarea id="gcText" rows="1" maxlength="2000" placeholder="შეტყობინება…"></textarea>
        <button type="submit" class="gc-send" id="gcSend" aria-label="გაგზავნა">➤</button>
      </div>
    </form>
  </section>
  <div class="gc-pick" id="gcPick" aria-hidden="true"></div>
</div>
<div class="gc-sheet" id="gcGroup" hidden role="dialog" aria-modal="true" aria-labelledby="gcGroupT">
  <form class="gc-gform" id="gcGForm" autocomplete="off">
    <div class="gc-gh"><h2 id="gcGroupT">ახალი ჯგუფი</h2><button type="button" class="gc-ib" data-gclose aria-label="დახურვა">×</button></div>
    <label class="gc-glbl" for="gcGName">ჯგუფის სახელი</label>
    <input id="gcGName" maxlength="80" required placeholder="მაგ.: ქობულეთის მენეჯერები">
    <label class="gc-glbl" for="gcGQ">წევრები <span id="gcGCnt"></span></label>
    <input id="gcGQ" type="search" placeholder="სახელით ან ფილიალით ძებნა">
    <div class="gc-glist" id="gcGList" role="group" aria-label="წევრები"></div>
    <div class="gc-ga"><button type="submit" class="pri">შენახვა</button><button type="button" data-gclose>გაუქმება</button><button type="button" class="del" id="gcGArch" hidden>ჯგუფის დახურვა</button></div>
  </form>
</div>
<div class="gc-viewer" id="gcViewer" hidden role="dialog" aria-modal="true" aria-label="ფოტო">
  <img alt="">
  <button type="button" class="vx" data-v="x" aria-label="დახურვა">×</button>
  <button type="button" class="vp" data-v="-1" aria-label="წინა">‹</button>
  <button type="button" class="vn" data-v="1" aria-label="შემდეგი">›</button>
  <span class="vc"></span>
</div>
<div class="gc-toast" id="gcToast" role="status" aria-live="polite"></div>
<script>window.GC_BOOT = @json($boot);</script>
<script src="{{ asset('gm-chat.js') }}?v={{ @filemtime(public_path('gm-chat.js')) }}" defer></script>
@if(!empty($boot['ai']['voice']) || !empty($boot['ai']['polish']))<script src="{{ asset('gm-chat-ai.js') }}?v={{ @filemtime(public_path('gm-chat-ai.js')) }}" defer></script>@endif
</body>
</html>
