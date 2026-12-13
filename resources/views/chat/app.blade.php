<!doctype html>
<html lang="ka">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta name="csrf-token" content="{{ $boot['csrf'] }}">
<meta name="theme-color" content="#ffffff">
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
      @if(!empty($boot['lib']))<a class="gc-ib" id="gcLib" href="{{ $boot['lib'] }}" title="AI ბიბლიოთეკა" aria-label="AI ბიბლიოთეკა">📚<span class="gc-libn" hidden></span></a>@endif
    </header>
    <div class="gc-search"><label class="gc-sr" for="gcQ">ძებნა</label><span aria-hidden="true">⌕</span><input id="gcQ" type="search" placeholder="ფილიალის ძებნა" autocomplete="off"></div>
    <div class="gc-seg" id="gcSeg" role="tablist" aria-label="ფილტრი"></div>
    <div class="gc-rows" id="gcRows"><div class="gc-empty">იტვირთება…</div></div>
  </section>
  <section class="gc-thread" id="gcThread" aria-label="ჩატი" hidden>
    <header class="gc-thead">
      <button type="button" class="gc-ib" id="gcBack" aria-label="ჩატების სიაში დაბრუნება">‹</button>
      <span class="gc-code" id="gcCode"></span>
      <div class="gc-tt"><h2 id="gcTitle"></h2><div class="gc-sub" id="gcSub"></div></div>
    </header>
    <div class="gc-scroll" id="gcScroll" tabindex="-1">
      <div class="gc-older" id="gcOlder" hidden><button type="button">ძველი შეტყობინებები</button></div>
      <div class="gc-msgs" id="gcMsgs" role="log" aria-live="polite" aria-relevant="additions"></div>
    </div>
    <button type="button" class="gc-down" id="gcDown" hidden aria-label="ბოლო შეტყობინებებზე ჩასვლა">↓ <span></span></button>
    <form class="gc-compose" id="gcForm" autocomplete="off">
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
</body>
</html>
