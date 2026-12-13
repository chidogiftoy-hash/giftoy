<!doctype html>
<html lang="ka">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#ffffff">
<title>AI ბიბლიოთეკა</title>
{{-- 2026-12-14: შიდა ჩატის AI ბიბლიოთეკა. კოდი: public/gm-chat-lib.js, სტილი: gm-chat.css + gm-chat-lib.css --}}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Georgian:wght@400;600;700;800&display=swap">
<link rel="stylesheet" href="{{ asset('gm-chat.css') }}?v={{ @filemtime(public_path('gm-chat.css')) }}">
<link rel="stylesheet" href="{{ asset('gm-chat-lib.css') }}?v={{ @filemtime(public_path('gm-chat-lib.css')) }}">
</head>
<body class="gl-body">
<main class="gl">
  <header class="gl-head">
    <a class="gc-ib" href="{{ $boot['chat'] }}" aria-label="უკან, ჩატში">‹</a>
    <h1>AI ბიბლიოთეკა</h1>
    @if($boot['teach'])<button type="button" class="gl-add" id="glAdd">＋ ახალი</button>@endif
  </header>
  <section class="gl-card" id="glAi" aria-label="AI-ის მდგომარეობა"></section>
  <section class="gl-card" aria-label="შემოწმება">
    <form id="glTry" class="gl-try" autocomplete="off">
      <label for="glTryQ" class="gl-lbl">შეამოწმე: რას უპასუხებდა?</label>
      <div class="gl-row"><input id="glTryQ" type="text" maxlength="500" placeholder="მაგ.: შეიძლება გაცვლა ჩეკის გარეშე?"><button type="submit">შემოწმება</button></div>
      <div id="glTryOut" class="gl-try-out" aria-live="polite"></div>
    </form>
  </section>
  <div class="gc-seg gl-seg" id="glSeg" role="tablist" aria-label="სტატუსი"></div>
  <div class="gc-search gl-search"><label class="gc-sr" for="glQ">ძებნა</label><span aria-hidden="true">⌕</span><input id="glQ" type="search" placeholder="ძებნა ბიბლიოთეკაში" autocomplete="off"></div>
  <div id="glList" class="gl-list"><div class="gc-empty">იტვირთება…</div></div>
</main>
<div class="gl-sheet" id="glSheet" hidden role="dialog" aria-modal="true" aria-labelledby="glSheetT">
  <form class="gl-form" id="glForm" autocomplete="off">
    <div class="gl-form-h"><h2 id="glSheetT">ახალი ჩანაწერი</h2><button type="button" class="gc-ib" data-close aria-label="დახურვა">×</button></div>
    <label class="gl-lbl" for="glKind">თემა</label>
    <select id="glKind" name="kind"></select>
    <label class="gl-lbl" for="glTitle">სათაური</label>
    <input id="glTitle" name="title" maxlength="190" required placeholder="მაგ.: გაცვლა ჩეკის გარეშე">
    <label class="gl-lbl" for="glQuestion">როგორ კითხულობენ <small>(ყოველი ხაზი — ცალკე ფორმულირება)</small></label>
    <textarea id="glQuestion" name="question" rows="3" maxlength="3000" placeholder="ჩეკი არ აქვს, გავუცვალო?&#10;ჩეკის გარეშე გაცვლა შეიძლება?"></textarea>
    <label class="gl-lbl" for="glAnswer">პასუხი</label>
    <textarea id="glAnswer" name="answer" rows="5" maxlength="3000" required placeholder="როგორც ჩატში დაწერდი"></textarea>
    <label class="gl-lbl" for="glTags">საკვანძო სიტყვები <small>(არასავალდებულო)</small></label>
    <input id="glTags" name="tags" maxlength="500" placeholder="ჩეკი, გაცვლა, დაბრუნება">
    <fieldset class="gl-st"><legend class="gl-lbl">სტატუსი</legend>
      <label><input type="radio" name="status" value="active" checked> მოქმედებს</label>
      <label><input type="radio" name="status" value="pending"> დასადასტურებელი</label>
      <label><input type="radio" name="status" value="off"> გამორთული</label>
    </fieldset>
    <div class="gl-form-a"><button type="submit" class="pri">შენახვა</button><button type="button" data-close>გაუქმება</button><button type="button" class="del" id="glDel" hidden>წაშლა</button></div>
  </form>
</div>
<div class="gc-toast" id="gcToast" role="status" aria-live="polite"></div>
<script>window.GL_BOOT = @json($boot);</script>
<script src="{{ asset('gm-chat-lib.js') }}?v={{ @filemtime(public_path('gm-chat-lib.js')) }}" defer></script>
</body>
</html>
