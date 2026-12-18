/* 2026-12-14: შიდა ჩატი — სია, ფილიალის ჩატი, ფოტოები, ✅/❌, „ნახა“, ძველი შეტყობინებები ნაწილ-ნაწილ.
   სერვერი: App\Http\Controllers\Chat\ChatController (/chat/api/*). */
(function () {
  'use strict';
  var B = window.GC_BOOT || {}, API = B.api, ME = B.me;
  var $ = function (id) { return document.getElementById(id); };
  var S = { units: [], unit: null, msgs: [], more: false, seen: 0, filter: B.staff ? 'needs' : 'all', q: '', pending: [], polling: null, listPoll: null, loadingOlder: false, atts: [], archived: [], newLine: null };
  var wide = window.matchMedia('(min-width:900px)');
  // „სიგნალის“ მდგომარეობა: tVal/lVal — რა მნიშვნელობაზეა განახლებული გახსნილი ჩატი / სია; off — სერვერი ფაილს ვერ წერს
  var P = { url: (B.pulse || '/chat-pulse.txt'), tVal: null, lVal: null, tAt: 0, lAt: 0, tBusy: false, lBusy: false, fails: 0, off: false, wait: false, tried: 0, n: 0 };
  function synced(k, j) {
    if (j && typeof j.pulse === 'string') {
      var was = P.off; P.off = j.pulse === ''; P[k + 'Val'] = j.pulse;
      if (was && !P.off) { P.fails = 0; P.tried = 0; }     // სიგნალი აღდგა — ფაილს მაშინვე ვცდით
    }
    P[k + 'At'] = Date.now();
  }

  // ---------------- helpers ----------------
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  // ტექსტში ბმული (http/https, www.) დაჭერით იხსნება; დანარჩენი ტექსტი ისევ უსაფრთხოდ ჩაისმება
  function linkify(s) {
    return esc(s).replace(/(\bhttps?:\/\/|\bwww\.)[^\s<]+/gi, function (u) {
      var tail = (u.match(/(?:[.,;:!?)\]'"]|&quot;|&#39;)+$/) || [''])[0];
      u = u.slice(0, u.length - tail.length);
      if (!u) return tail;
      var href = (/^www\./i.test(u) ? 'https://' + u : u).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      return '<span class="gc-url" role="link" tabindex="0" data-url="' + href + '">' + u + '</span>' + tail;
    });
  }
  // 2026-12-15: @მონიშვნა — ამ ჩატის წევრების სახელები (S.ment) და ჩემი სახელი ტექსტში გამოიყოფა
  function reEsc(x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function richText(t) {
    var h = linkify(t);
    if (h.indexOf('@') < 0) return h;
    var names = (S.ment || []).map(function (p) { return p.n; }).concat(S.myName ? [S.myName] : [])
      .filter(Boolean).sort(function (a, b) { return b.length - a.length; });
    if (!names.length) return h;
    var re = new RegExp('@(' + names.map(function (n) { return reEsc(esc(n)); }).join('|') + ')', 'g');
    return h.replace(re, function (all, n) { return '<b class="gc-at' + (n === esc(S.myName || '') ? ' me' : '') + '">@' + n + '</b>'; });
  }
  function toast(t) { var el = $('gcToast'); el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 3200); }
  function req(method, url, body, isForm) {
    var h = { 'Accept': 'application/json', 'X-CSRF-TOKEN': B.csrf, 'X-Requested-With': 'XMLHttpRequest' };
    if (body && !isForm) h['Content-Type'] = 'application/json';
    return fetch(url, { method: method, credentials: 'same-origin', headers: h, body: body ? (isForm ? body : JSON.stringify(body)) : undefined, cache: 'no-store' })
      .then(function (r) {
        if (r.status === 401 || r.status === 419) { try { keepTexts(true); } catch (e) {} location.reload(); throw new Error('auth'); }
        return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(j.message || ('HTTP ' + r.status)); e.status = r.status; throw e; } return j; });
      });
  }
  var TZ = 'Asia/Tbilisi';
  var fDay = new Intl.DateTimeFormat('sv-SE', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
  var fTime = new Intl.DateTimeFormat('ka-GE', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
  function day(t) { return fDay.format(new Date(t)); }
  function hm(t) { return fTime.format(new Date(t)); }
  function dayLabel(d) {
    var today = fDay.format(new Date()), yest = fDay.format(new Date(Date.now() - 864e5));
    if (d === today) return 'დღეს'; if (d === yest) return 'გუშინ';
    var p = d.split('-'); return p[2] + '.' + p[1] + '.' + p[0];
  }
  function when(t) { if (!t) return ''; var d = day(t); return d === fDay.format(new Date()) ? hm(t) : dayLabel(d).replace(/\.\d{4}$/, ''); }
  var PAL = ['#7C3AED', '#2563EB', '#DB2777', '#059669', '#B45309', '#0891B2', '#DC2626', '#4F46E5', '#9333EA', '#0D9488'];
  function color(id, role) { if (role === 'admin' || role === 'manager') return '#8F4B00'; var h = 0, s = String(id || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return PAL[h % PAL.length]; }
  function uuid() { return (Date.now().toString(36) + Math.random().toString(36).slice(2, 10)); }

  // ---------------- მონახაზი: თითო ჩატს თავისი დაუმთავრებელი ტექსტი (2026-12-14) ----------------
  // ადრე ველში დარჩენილი ტექსტი სხვა ჩატში გადაჰყვებოდა და შეიძლებოდა სხვა ობიექტს გაგზავნოდა.
  // ინახება ამ ჩანართში (sessionStorage) — გვერდის თავიდან ჩატვირთვისას ნაწერი არ იკარგება.
  var DR = {};
  try { DR = JSON.parse(sessionStorage.getItem('gm_chat_drafts_' + ME) || '{}') || {}; } catch (e) { DR = {}; }
  function drSave() { try { sessionStorage.setItem('gm_chat_drafts_' + ME, JSON.stringify(DR)); } catch (e) {} }
  function drKeep() { if (!S.unit || (S.ctx && (S.ctx.mode === 'edit' || S.ctx.mode === 'demand'))) return;   // შესწორების ტექსტი მონახაზი არ არის
    var t = $('gcText').value; if (t.trim()) DR[S.unit] = t.slice(0, 2000); else delete DR[S.unit]; drSave(); }
  function drLoad() { $('gcText').value = (S.unit && DR[S.unit]) || ''; autosize(); updateSend(); }
  /** გვერდი იხურება/თავიდან იტვირთება: ვერ გაგზავნილი (all=true: გაგზავნის პროცესში მყოფიც) ტექსტი მონახაზად რჩება */
  function keepTexts(all) {
    drKeep();
    S.pending.forEach(function (x) { if (x.b && (all || x.failed) && !x._kept) { x._kept = 1; DR[x.unit] = (x.b + (DR[x.unit] ? '\n' + DR[x.unit] : '')).slice(0, 2000); } });
    drSave();
  }
  window.addEventListener('pagehide', function () { try { keepTexts(false); } catch (e) {} });

  // ბიბლიოთეკის კითხვები მფლობელისთვის (📚 ღილაკზე რიცხვი)
  function libBadge(n) {
    var el = document.querySelector('#gcLib .gc-libn'); if (!el) return;
    el.hidden = !n; el.textContent = n || '';
    $('gcLib').setAttribute('aria-label', 'AI ბიბლიოთეკა' + (n ? ' — ' + n + ' კითხვა დასადასტურებლად' : ''));
  }
  // ---------------- ხმა / ვიბრაცია / სათაური ახალ შეტყობინებაზე ----------------
  // ბრაუზერი ხმას მხოლოდ ეკრანზე პირველი შეხების შემდეგ უშვებს — ამიტომ პირველ შეხებაზე ვამზადებთ.
  var AC = null;
  function muted() { try { return localStorage.getItem('gm_sound') === '0'; } catch (e) { return false; } }
  function unlock() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); chimeLoad(); } catch (e) {} chimeElInit(); }
  // 2026-12-14: ახალი შეტყობინების მელოდია (/gm-chime.mp3). თუ ფაილი ვერ ჩაიტვირთა — ძველი სამი ტონი.
  var chimeBuf = null, chimeTry = 0;
  function chimeLoad() {
    if (chimeBuf || chimeTry > 2 || !AC || !window.fetch) return; chimeTry++;
    fetch('/gm-chime.mp3?v=1').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(function (b) { return new Promise(function (ok, no) { try { var p = AC.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); } catch (e) { no(e); } }); })
      .then(function (buf) { chimeBuf = buf; chimeTry = 9; }).catch(function () {});
  }
  // iPhone-ის ჩუმი რეჟიმი WebAudio-ს ახშობს, ჩვეულებრივ <audio>-ს — არა. ამიტომ ჯერ <audio>-ით ვუკრავთ (პირველ შეხებაზე „იხსნება“).
  var chimeEl = null, chimeElOk = false;
  function chimeElInit() {
    if (chimeEl) return;
    try {
      var el = new Audio('/gm-chime.mp3?v=1'); el.preload = 'auto'; el.muted = true; chimeEl = el;
      var p = el.play();
      if (p && p.then) p.then(function () { el.pause(); el.currentTime = 0; el.muted = false; chimeElOk = true; }).catch(function () { chimeEl = null; });
      else { el.pause(); el.muted = false; chimeElOk = true; }
    } catch (e) { chimeEl = null; }
  }
  function chime() {
    if (chimeElOk && chimeEl) {
      try { chimeEl.muted = false; chimeEl.currentTime = 0; var p = chimeEl.play(); if (p && p.catch) p.catch(function () { chimeElOk = false; chimeEl = null; }); window.__gmChime = (window.__gmChime || 0) + 1; window.__gmChimeEl = (window.__gmChimeEl || 0) + 1; return true; } catch (e) { chimeElOk = false; }
    }
    if (!AC || AC.state !== 'running') return false;
    if (!chimeBuf) { chimeLoad(); return false; }
    try { var s = AC.createBufferSource(), g = AC.createGain(); s.buffer = chimeBuf; g.gain.value = 0.9; s.connect(g); g.connect(AC.destination); s.start(AC.currentTime + 0.02); window.__gmChime = (window.__gmChime || 0) + 1; return true; } catch (e) { return false; }
  }

  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, unlock, { passive: true }); });
  function tone(f, t, len) { var o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + len + 0.02); }
  function ding() {
    if (muted()) return;
    window.__gcDings = (window.__gcDings || 0) + 1;
    // „ტუნ ტუნ ტუნ“ — სამი მკაფიო, გრძელი ტონი + სამმაგი ვიბრაცია
    try { if (!chime() && AC && AC.state === 'running') { var t = AC.currentTime + 0.02; tone(988, t, 0.3); tone(988, t + 0.42, 0.3); tone(1175, t + 0.84, 0.42); } } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([220, 140, 220, 140, 320]); } catch (e) {}
  }
  // 2026-12-14: iPhone-ზე კლავიატურის გახსნისას Safari გვერდს ზემოთ სწევს და სათაური („უკან“ ღილაკით) ეკრანს სცდება.
  // სათაურს ხილული ეკრანის თავზე ვამაგრებთ; შეტყობინების ველის ადგილი არ იცვლება.
  (function () {
    var vv = window.visualViewport; if (!vv) return;
    var raf = 0;
    function pin() {
      raf = 0;
      var y = Math.max(0, Math.round(vv.offsetTop || 0));
      ['.gc-thead', '.gc-lhead'].forEach(function (q) {
        var h = document.querySelector(q); if (!h) return;
        if (y > 0) { h.style.transform = 'translateY(' + y + 'px)'; h.style.position = 'relative'; h.style.zIndex = '30'; }
        else if (h.style.transform) { h.style.transform = ''; h.style.zIndex = ''; h.style.position = ''; }
      });
    }
    function ask() { if (!raf) raf = requestAnimationFrame(pin); }
    vv.addEventListener('scroll', ask); vv.addEventListener('resize', ask);
    window.addEventListener('scroll', ask, { passive: true });
  })();
  // 2026-12-14: Web Push — შეტყობინება დახურულ საიტზე და ჩაკეტილ ტელეფონზე (ჯერ საცდელად, სერვერი წყვეტს ვის უჩანს)
  (function () {
    var bar = $('gcPushBar'); if (!bar) return;
    var sup = ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window);
    var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var alone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    var KEY = null, busy = false;
    function u8(b) { var s = atob((b + '==='.slice((b.length + 3) % 4)).replace(/-/g, '+').replace(/_/g, '/')), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
    function show(html) { bar.innerHTML = html; bar.hidden = !html; }
    function reg() { return navigator.serviceWorker.register('/gm-sw.js', { scope: '/' }).then(function () { return navigator.serviceWorker.ready; }); }
    function save(sub) { var j = sub.toJSON(); return req('POST', API + '/push/sub', { endpoint: j.endpoint, keys: j.keys }); }
    function paint() {
      if (!KEY) { show(''); return; }
      if (ios && !alone) { show('<span>📲 ჩაკეტილ ტელეფონზე შეტყობინებისთვის: Safari-ში „გაზიარება“ → „მთავარ ეკრანზე დამატება“, შემდეგ ჩატი იქიდან გახსენი.</span>'); return; }
      if (!sup) { show(''); return; }
      if (Notification.permission === 'denied') { show('<span>🔕 შეტყობინებები დაბლოკილია ამ მოწყობილობის პარამეტრებში.</span>'); return; }
      navigator.serviceWorker.getRegistration('/').then(function (r) { return r ? r.pushManager.getSubscription() : null; }).then(function (sub) {
        if (sub && Notification.permission === 'granted') { save(sub).catch(function () {}); show('<span>🔔 შეტყობინებები ჩართულია</span><button type="button" data-p="test">ტესტი</button><button type="button" data-p="off">გამორთვა</button>'); }
        else show('<button type="button" class="main" data-p="on">🔔 შეტყობინებების ჩართვა</button>');
      }).catch(function () { show('<button type="button" class="main" data-p="on">🔔 შეტყობინებების ჩართვა</button>'); });
    }
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-p]'); if (!b || busy) return; var act = b.getAttribute('data-p'); busy = true;
      var done = function () { busy = false; paint(); };
      if (act === 'on') {
        reg().then(function (r) { return Notification.requestPermission().then(function (p) { if (p !== 'granted') throw new Error('denied'); return r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(KEY) }); }); })
          .then(save).then(function () { toast('შეტყობინებები ჩაირთო. დააჭირე „ტესტს“ შესამოწმებლად.'); })
          .catch(function (x) { toast(x && x.message === 'denied' ? 'ნებართვა არ მიეცა.' : 'ვერ ჩაირთო ამ მოწყობილობაზე.'); }).then(done);
      } else if (act === 'test') {
        req('POST', API + '/push/test', {}).then(function (j) { toast(j.sent ? 'გაიგზავნა ' + j.sent + ' მოწყობილობაზე. რამდენიმე წამში უნდა მოვიდეს.' : 'ვერ გაიგზავნა. გამორთე და თავიდან ჩართე.'); }).catch(function () { toast('ვერ გაიგზავნა.'); }).then(done);
      } else if (act === 'off') {
        navigator.serviceWorker.getRegistration('/').then(function (r) { return r ? r.pushManager.getSubscription() : null; })
          .then(function (sub) { if (!sub) return; var ep = sub.endpoint; return sub.unsubscribe().then(function () { return req('POST', API + '/push/off', { endpoint: ep }); }); })
          .catch(function () {}).then(done);
      } else busy = false;
    });
    req('GET', API + '/push').then(function (j) { if (j && j.on && j.key) { KEY = j.key; paint(); } }).catch(function () {});
  })();
  var baseTitle = document.title;
  function setTitle(n) { document.title = n ? '(' + n + ') ' + baseTitle : baseTitle; }
  function paintMute() { var b = $('gcMute'); if (!b) return; var m = muted(); b.textContent = m ? '🔕' : '🔔'; b.setAttribute('aria-pressed', String(!m)); b.setAttribute('aria-label', m ? 'ხმა გამორთულია — ჩართვა' : 'ხმა ჩართულია — გამორთვა'); }
  if ($('gcMute')) $('gcMute').addEventListener('click', function () { unlock(); try { localStorage.setItem('gm_sound', muted() ? '1' : '0'); } catch (e) {} paintMute(); if (!muted()) ding(); toast(muted() ? 'ხმა გამოირთო' : 'ხმა ჩაირთო'); });
  paintMute();
  // ერთი შეტყობინება — ერთი ხმა, რამდენი ჩანართიც არ უნდა იყოს გახსნილი (ჩატი + პანელი + HR):
  // ბოლო „გახმოვანებული“ შეტყობინების ნომერი საერთოა ამ ბრაუზერის ყველა ჩანართისთვის.
  var dingMem = 0;
  function dingId() { try { return Math.max(dingMem, +localStorage.getItem('gm_ding_id') || 0); } catch (e) { return dingMem; } }
  function news(id, quiet) {
    id = +id || 0; if (!id || id <= dingId()) return false;
    dingMem = id; try { localStorage.setItem('gm_ding_id', String(id)); } catch (e) {}
    return !quiet;
  }
  var lastTotal = null, noted = 0;
  /** სიის განახლებისას: სხვა ჩატში ახალი შეტყობინება → ხმა + შეტყობინება ზემოთ (u.top — ბოლო წაუკითხავის ნომერი) */
  function noticeUnits(units) {
    var total = 0, top = null;
    units.forEach(function (u) { total += u.unread || 0; if (u.unread && (u.id !== S.unit || document.hidden) && (!top || (u.top || 0) > (top.top || 0))) top = u; });
    var id = top ? (top.top || 0) : 0;
    if (lastTotal === null) news(id, true);                 // გვერდი ახლა გაიხსნა — რაც უკვე ელოდა, ხმას არ იღებს
    else if (id > noted) {
      if (news(id)) ding();
      if (S.unit && top.id !== S.unit && !document.hidden) toast('💬 ' + (top.title || top.name) + ': ' + (top.last || 'ახალი შეტყობინება'));
    }
    if (id > noted) noted = id;
    lastTotal = total; setTitle(total);
  }

  // ---------------- list ----------------
  function loadUnits() {
    return req('GET', API + '/units').then(function (j) {
      S.units = j.units || []; S.archived = j.archived || []; synced('l', j);
      libBadge(j.libPending); noticeUnits(S.units);
      // თანამშრომელი პირველად პირდაპირ თავისი ფილიალის ჩატში შედის (უკან — სია: საერთო არხი, ჯგუფები)
      if (!B.staff && !S.unit && !B.open && !S._autoOpened) { S._autoOpened = 1; var own = S.units.find(function (x) { return x.kind === 'branch'; }); if (own) openUnit(own.id, true); }
      paintSeg(); paintList();
      if (B.open && !S.unit && S.units.some(function (u) { return u.id === B.open; })) { var o = B.open; B.open = ''; S._autoOpened = 1; openUnit(o, true); }
      if (wide.matches && !S.unit && S.units.length) { $('gcThread').classList.add('none'); $('gcThread').hidden = false; }
    }).catch(function (e) { if (e.message !== 'auth') $('gcRows').innerHTML = '<div class="gc-empty">სია ვერ ჩაიტვირთა. შეამოწმე ინტერნეტი.</div>'; });
  }
  function paintSeg() {
    // 2026-12-13: ფილტრის ღილაკები აღარ არის — ერთი სია: წაუკითხავი → პასუხი სჭირდება → დანარჩენი
    var seg = $('gcSeg'); seg.innerHTML = ''; seg.hidden = true; S.filter = 'all'; return;
    var needs = S.units.filter(function (u) { return u.needs; }).length;
    if (!needs && S.filter === 'needs') S.filter = 'all';
    var opts = [['needs', 'პასუხი სჭირდება · ' + needs], ['all', 'ყველა'], ['unread', 'წაუკითხავი']];
    seg.innerHTML = opts.map(function (o) { return '<button type="button" role="tab" data-f="' + o[0] + '" aria-selected="' + (S.filter === o[0]) + '">' + esc(o[1]) + '</button>'; }).join('');
  }
  function paintList() {
    var q = S.q.toLowerCase();
    // 2026-12-17 (cg241): შიდა მიმოწერა (ჯგუფები) → ყველა ობიექტზე → თოი ყოველთვის თავშია, სათაურის გარეშე
    var pin = function (u) { return u.kind === 'group' ? 1 : u.kind === 'all' ? 2 : (u.kind === 'person' && u.code === '🧸') ? 3 : 0; };
    var grp = function (u) { return pin(u) ? -1 : u.unread > 0 ? 0 : (u.needs || u.sg > 0) ? 1 : 2; };
    var rows = S.units.filter(function (u) { return !q || (u.name + ' ' + u.code).toLowerCase().indexOf(q) >= 0; })
      .sort(function (a, b) { return grp(a) - grp(b) || pin(a) - pin(b) || (b.lastId || 0) - (a.lastId || 0); });
    var LBL = ['წაუკითხავი', 'პასუხი სჭირდება', 'დანარჩენი'], prevG = -1;
    $('gcRows').innerHTML = rows.length ? rows.map(function (u) {
      var g = grp(u), head = '';
      if (B.staff && g !== prevG) { head = '<div class="gc-sec">' + LBL[g] + '</div>'; prevG = g; }
      return head + rowHtml(u);
    }).join('') : '<div class="gc-empty">ჩატი ვერ მოიძებნა</div>';
    // 2026-12-14: დახურული ჯგუფები — მფლობელს სიის ბოლოში, „აღდგენა“ ღილაკით
    if (B.owner && !q && S.archived && S.archived.length) {
      $('gcRows').insertAdjacentHTML('beforeend', '<div class="gc-sec">დახურული ჯგუფები</div>' + S.archived.map(function (g) {
        return '<div class="gc-arch"><span class="gc-code">🗄</span><span class="nm">' + esc(g.name) + '</span><button type="button" data-restore="' + g.id + '">აღდგენა</button></div>';
      }).join(''));
    }
  }
  function rowHtml(u) {
    {
      var cnt = (u.sg ? '<span class="gc-flag ai">🤖 ' + u.sg + '</span>' : '') + (u.unread ? '<span class="gc-cnt' + (u.needs ? ' q' : '') + '">' + u.unread + '</span>' : (u.needs && !u.sg ? '<span class="gc-flag">პასუხი</span>' : ''));
      return '<button type="button" class="gc-row' + (u.unread ? ' un' : '') + '" data-u="' + esc(u.id) + '"' + (S.unit === u.id ? ' aria-current="true"' : '') + '>' +
        '<span class="gc-code"' + ubg(u) + '>' + esc(u.code || (u.title || u.name || '—').slice(0, 2)) + '</span><span style="min-width:0"><span class="nm" style="display:block">' + esc(u.title || u.name) + (u.on ? '<span class="gc-onb">🟢 ' + u.on + '</span>' : '') + '</span><span class="lm" style="display:block">' + esc(u.last || 'შეტყობინება ჯერ არ არის') + '</span></span>' +
        '<span class="rt">' + esc(when(u.at)) + cnt + '</span></button>';
    }
  }

  // ---------------- thread ----------------
  function openUnit(id, replace) {
    var u = S.units.find(function (x) { return x.id === id; }); if (!u) return;
    drKeep();
    paintIss(null);
    S.unit = id; S.loaded = null; S.msgs = []; S.more = false; S.seen = 0; S.atts = []; S.newLine = null; paintAtt(); S.canWrite = false; clearCtx(); drLoad();
    $('gcCode').textContent = u.code || (u.title || u.name || '—').slice(0, 2); $('gcCode').style.background = (typeof u.ci === 'number') ? UCOL[u.ci % UCOL.length] : ''; $('gcTitle').textContent = u.title || u.name; $('gcSub').textContent = '';
    $('gcMsgs').innerHTML = '<div class="gc-empty">იტვირთება…</div>';
    $('gcThread').classList.remove('none'); $('gcThread').hidden = false;
    if (!wide.matches) $('gcList').hidden = true;
    $('gcBack').hidden = false;
    try { history[replace ? 'replaceState' : 'pushState']({ u: id, p: replace ? 0 : 1 }, '', '?u=' + encodeURIComponent(id)); } catch (e) {}
    S.kind = u.kind || 'branch'; $('gcEdit').hidden = true;
    paintList(); paintChips();
    S.ment = []; atHide();
    req('GET', API + '/u/' + encodeURIComponent(id) + '/mentionable').then(function (j) { if (S.unit !== id) return; S.ment = j.people || []; S.myName = j.me || ''; if (S.msgs.length) paintMsgs(null); }).catch(function () {});
    req('GET', API + '/u/' + encodeURIComponent(id)).then(function (j) {
      if (S.unit !== id) return false;
      synced('t', j);
      S.msgs = j.messages || []; S.more = !!j.more; S.seen = j.seen || 0; S.kind = j.kind || 'branch'; setPres(j.pres); paintIss(j.iss);
      // 2026-12-14: ხაზი „ახალი შეტყობინებები“ — პირველი წაუკითხავის წინ (თუ ამ ჩატში ადრე უკვე ვყოფილვარ)
      S.newLine = typeof j.myRead === 'number' && S.msgs.length ? { from: j.myRead, to: S.msgs[S.msgs.length - 1].id } : null;
      $('gcSub').textContent = j.kind === 'person' ? (id === 'p' + B.me ? (B.staff ? '🔒 მხოლოდ შენ ხედავ · პირადი დამხმარე' : '🔒 ხედავს მხოლოდ ადმინისტრაცია') : B.staff ? '👤 პირადი ჩატი · ხედავს მხოლოდ ის და ადმინისტრაცია' : '🔒 ხედავს მხოლოდ ადმინისტრაცია')
        : j.kind === 'group' ? '🔒 ' + ((j.names || []).length ? 'შენ, ' + j.names.join(', ') : 'მხოლოდ შენ')
        : j.kind === 'all' ? 'აქ დაწერილი ყველა ობიექტის ჩატში მიდის შენი სახელით'
        : (j.members ? j.members + ' თანამშრომელი · ' : '') + 'ადმინისტრაცია';
      $('gcEdit').hidden = !(j.kind === 'group' && j.canEdit);
      var cw = j.canWrite !== false; $('gcForm').hidden = !cw; $('gcNote').hidden = cw; S.canWrite = cw;
      paintChips();
      return fillUnread(id, 0);
    }).then(function (go) {
      if (S.unit !== id || go === false) return;
      S.loaded = id;
      paintMsgs(true);
      // ბევრი წაუკითხავისას ჩატი პირველ ახალზე იხსნება და არა ბოლოში — შუაში არაფერი გამოგრჩება; წაკითხულად ბოლომდე ჩასვლისას ინიშნება
      var nl = $('gcNewLine'), sc = $('gcScroll');
      if (nl) { sc.scrollTop += nl.getBoundingClientRect().top - sc.getBoundingClientRect().top - 10; S.stick = nearBottom(); $('gcDown').hidden = S.stick; if (!S.stick) $('gcDown').querySelector('span').textContent = ''; }
      markRead(); startPoll();
    }).catch(function (e) {
      if (e.message === 'auth') return;
      if (e.status === 404 || e.status === 403) return lostUnit(id);
      $('gcMsgs').innerHTML = '<div class="gc-empty">ჩატი ვერ ჩაიტვირთა.</div>';
    });
  }
  /** ბევრი წაუკითხავი: ვტვირთავთ უკან, სანამ პირველი წაუკითხავი არ გამოჩნდება (მაქს. 6 ნაწილი = 180 შეტყობინება) */
  function fillUnread(id, n) {
    if (S.unit !== id || !S.newLine || !S.more || !S.msgs.length || S.msgs[0].id <= S.newLine.from || n >= 6) return Promise.resolve();
    return req('GET', API + '/u/' + encodeURIComponent(id) + '?before=' + S.msgs[0].id).then(function (j) {
      if (S.unit !== id) return;
      S.msgs = (j.messages || []).concat(S.msgs); S.more = !!j.more;
      return fillUnread(id, n + 1);
    }).catch(function () {});
  }
  /** ჩატი აღარ არის ჩემთვის (ჯგუფიდან ამომიღეს, სხვა ფილიალში გადამიყვანეს, ჯგუფი დაიხურა) */
  function lostUnit(id) { if (S.unit !== id) return; toast('ეს ჩატი შენთვის აღარ არის ხელმისაწვდომი.'); closeUnit(); }
  function closeUnit() {
    drKeep(); stopPoll(); S.unit = null; $('gcText').value = ''; autosize(); updateSend();
    $('gcList').hidden = false;
    if (wide.matches) $('gcThread').classList.add('none'); else $('gcThread').hidden = true;
    try { history.replaceState({}, '', location.pathname); } catch (e) {}
    loadUnits();
  }
  function paintChips() {
    if (S.kind && S.kind !== 'branch') { $('gcChips').innerHTML = ''; return; }   // ანგარიში/საკითხი — მხოლოდ ფილიალის ჩატში
    var c = '<button type="button" data-chip="report">📷 ანგარიში</button>';
    if (S.canWrite) c += '<button type="button" class="dm" data-chip="demand">📦 მოთხოვნადი</button>';   // რა მოითხოვა მყიდველმა და არ გვაქვს
    if (B.issue) c += '<a class="hot" href="' + esc(B.issue) + '">⚠ საკითხი</a>';
    $('gcChips').innerHTML = c;
  }
  function sgHtml(m) {
    var ed = S.editing === m.id, ai = m.ai || {};
    var src = (ai.src || []).map(function (x) { return esc(x.t); }).join(' · ');
    return '<div class="gc-m me sg" data-id="' + m.id + '"><div class="gc-sg" data-sid="' + m.id + '">' +
      '<div class="gc-sg-h">🤖 შემოთავაზება <span>· ხედავს მხოლოდ ადმინისტრაცია</span></div>' +
      (ai.norule ? '<div class="gc-sg-warn">წესი ბიბლიოთეკაში არ არის — სავარაუდო პასუხია, შეამოწმე გაგზავნამდე</div>' : '') +
      (ai.q ? '<div class="gc-sg-q">კითხვა: „' + esc(ai.q) + '“</div>' : '') +
      (ed ? '<textarea class="gc-sg-t" maxlength="2000" aria-label="პასუხის შესწორება">' + esc(S.editText != null ? S.editText : m.b) + '</textarea>'
          : '<div class="gc-sg-b">' + esc(m.b) + '</div>') +
      (src ? '<div class="gc-sg-src">📚 ' + src + '</div>' : '') +
      (!ai.norule && ai.same != null ? '<div class="gc-sg-cnt">უცვლელად გაგზავნილია ' + ai.same + '-ჯერ' + (ai.same < 3 ? ' · კიდევ ' + (3 - ai.same) + ' და ჩატი თვითონ უპასუხებს' : '') + '</div>' : '') +
      '<div class="gc-sg-a">' + (ed
        ? '<button type="button" class="pri" data-sa="send">✓ გაგზავნა</button><button type="button" data-sa="cancel">გაუქმება</button>'
        : '<button type="button" class="pri" data-sa="send">✓ გაგზავნა</button><button type="button" data-sa="edit">✎ შესწორება</button><button type="button" class="no" data-sa="dismiss">✕ არ გამოდგება</button>') +
      '</div></div></div>';
  }
  function msgHtml(m, prev) {
    var html = '', d = day(m.t);
    if (m.st === 'suggested') {
      if (!prev || day(prev.t) !== d) html += '<div class="gc-day">' + esc(dayLabel(d)) + '</div>';
      return html + sgHtml(m);
    }
    if (!prev || day(prev.t) !== d) html += '<div class="gc-day">' + esc(dayLabel(d)) + '</div>';
    var ai = m.k === 'ai', mine = m.mine || (ai && B.staff);
    if (m.st === 'deleted') {
      // წაშლილი: ტექსტის/ფოტოს ადგილას მხოლოდ ნიშანი
      if (!mine && (!prev || prev.a !== m.a || prev.k !== m.k || day(prev.t) !== d)) html += '<div class="gc-who" style="color:' + color(m.a, m.r) + '">' + (m.r === 'admin' || m.r === 'manager' ? '👑 ' : '') + esc(m.n || '') + '</div>';
      return html + '<div class="gc-m ' + (mine ? 'me' : 'them') + ' del" data-id="' + m.id + '"><div class="gc-del">🚫 ' + (m.del === 'admin' ? 'წაშალა ადმინისტრაციამ' : 'შეტყობინება წაიშალა') + '</div><div class="gc-meta">' + esc(m.t ? hm(m.t) : '') + '</div></div>';
    }
    if (ai && B.staff) html += '<div class="gc-who" style="color:#1f6b2a;align-self:flex-end;margin-right:6px">🤖 ' + esc(m.n || '') + (m.ai && m.ai.auto ? ' · ჩატმა თვითონ გააგზავნა' : '') + (m.ai && m.ai.by ? ' · გააგზავნა ' + esc(m.ai.by) : '') + (m.ai && m.ai.edited ? ' · შესწორებით' : '') + '</div>';
    var showWho = !mine && (!prev || prev.a !== m.a || prev.k !== m.k || day(prev.t) !== d || (Date.parse(m.t) - Date.parse(prev.t)) > 10 * 60000);
    if (showWho) html += '<div class="gc-who" style="color:' + color(m.a, m.r) + '">' + (m.r === 'admin' || m.r === 'manager' ? '👑 ' : '') + esc(m.n || '') + presHtml(m) + '</div>';
    var pics = '';
    if (m.pics && m.pics.length) {
      pics = '<div class="gc-pics n' + Math.min(m.pics.length, 4) + '">' + m.pics.map(function (p, i) {
        var ar = m.pics.length === 1 && p.w && p.h ? ' style="aspect-ratio:' + p.w + '/' + p.h + '"' : '';
        return '<button type="button" class="gc-pic" data-pic="' + m.id + ':' + i + '" aria-label="ფოტო ' + (i + 1) + ' — გადიდება"' + ar + '><img loading="lazy" src="' + esc(p.local || p.s) + '" alt=""></button>';
      }).join('') + '</div>';
    }
    var body = m.b ? '<div role="button" tabindex="0" class="gc-b' + (m.dm ? ' dm' : '') + (m.pr ? ' pr' : '') + '" data-mid="' + m.id + '">' + (m.dm ? '<span class="gc-dmt">📦 მოთხოვნადი პროდუქტი</span>' : '') + richText(m.b) + (ai ? '<span class="gc-tag" style="display:block;width:max-content">🤖 ავტომატური პასუხი</span>' : '') + '</div>' : '';
    var rx = '';
    if (m.rx && (m.rx.ok || m.rx.no)) {
      rx = '<div class="gc-rx">' + (m.rx.ok ? '<span class="' + (m.rx.me === 'ok' ? 'mine' : '') + '">✅ ' + m.rx.ok + '</span>' : '') + (m.rx.no ? '<span class="' + (m.rx.me === 'no' ? 'mine' : '') + '">❌ ' + m.rx.no + '</span>' : '') + '</div>';
    }
    var tick = mine && !ai ? (m.pending ? ' · იგზავნება…' : m.failed ? ' · ვერ გაიგზავნა — <button type="button" data-retry="' + m.id + '" style="border:0;background:none;color:#b71c1c;font-weight:800;text-decoration:underline;cursor:pointer;padding:0">თავიდან</button>' : (S.seen >= m.id ? ' ✓✓' : ' ✓')) : '';
    if (m.bc) rx = '<span class="gc-bc">📣 ყველა ობიექტზე</span>' + rx;
    if (m.fw) q = '<div class="gc-fw">↪ გაზიარებულია' + (m.fw.u ? ' · ' + esc(m.fw.u) : '') + (m.fw.n ? ' · ' + esc(m.fw.n) : '') + '</div>';
    // ციტატა: რომელ შეტყობინებაზეა პასუხი (დაჭერით იქ გადადის)
    var q = m.fw ? q : '';
    if (m.q) q = '<button type="button" class="gc-q" data-goto="' + m.q.id + '"><b>' + esc(m.q.n || '') + '</b><span>' + (m.q.gone ? 'შეტყობინება წაიშალა' : esc((m.q.pic ? '📷 ' : '') + (m.q.b || (m.q.pic ? 'ფოტო' : '')))) + '</span></button>';
    var real = !m.pending && !m.failed && !String(m.id).startsWith('p');
    html += '<div class="gc-m ' + (mine ? 'me' : 'them') + (ai ? ' ai' : '') + (m.mt ? ' mt' : '') + (m.pending ? ' pending' : '') + (m.failed ? ' failed' : '') + '" data-id="' + m.id + '">' + q + pics + body + rx +
      '<div class="gc-meta"' + (real ? ' data-mm="' + m.id + '"' : '') + '>' + esc(m.t ? hm(m.t) : '') + (m.ed ? ' · შესწორებული' : '') + tick + '</div></div>';
    return html;
  }
  // 2026-12-16: კომენტარები — პასუხი cm=1-ით, ხატავს მშობელი შეტყობინების ქვეშ (მშობელი თუ ჩატვირთულია და წაშლილი არ არის)
  function cmGroup(list) {
    var ids = {}, by = {}, under = {};
    list.forEach(function (x) { if (x.st !== 'deleted' && x.st !== 'suggested') ids[x.id] = 1; });
    list.forEach(function (x) { if (x.cm && x.rt && ids[x.rt] && x.st !== 'deleted') { (by[x.rt] = by[x.rt] || []).push(x); under[x.id] = 1; } });
    return { by: by, under: under };
  }
  function cmTone(b) { b = String(b || ''); return b.indexOf('✅') === 0 ? 'ok' : b.indexOf('❌') === 0 ? 'no' : (b.indexOf('🛠') === 0 || b.indexOf('⏳') === 0) ? 'wait' : b.indexOf('🚚') === 0 ? 'info' : ''; }
  function cmHtml(parent, arr) {
    var mine = parent.mine || (parent.k === 'ai' && B.staff);
    return '<div class="gc-cmts ' + (mine ? 'me' : 'them') + '">' + arr.map(function (c) {
      var real = !c.pending && !c.failed && !String(c.id).startsWith('p');
      return '<div class="gc-cm ' + cmTone(c.b) + (c.pending ? ' pending' : '') + (c.failed ? ' failed' : '') + '"><div class="gc-cmh">↳ ' + esc(c.mine ? 'შენ' : (c.n || '')) + ' · ' + esc(c.t ? hm(c.t) : '') + (c.ed ? ' · შესწორებული' : '') +
        (c.pending ? ' · იგზავნება…' : '') + (c.failed ? ' · ვერ გაიგზავნა — <button type="button" data-retry="' + c.id + '" class="gc-cmr">თავიდან</button>' : '') + '</div>' +
        '<div role="button" tabindex="0" class="gc-cb"' + (real ? ' data-mid="' + c.id + '"' : '') + '>' + richText(c.b || '') + '</div></div>';
    }).join('') + '</div>';
  }
  var CM_FAST = [['✅ შესრულებულია', 'ok'], ['❌ უარყოფილია', 'no'], ['🛠 ჩავასწორე', 'wait'], ['🚚 გამოგზავნილია', 'info'], ['მარაგში არ გვაქვს', ''], ['ზედნადები ავტვირთე', ''], ['დამირეკე', '']];
  function cmtOpen(m) {
    if (!S.unit || !S.canWrite) return;
    var box = document.getElementById('gcCmt'); if (box) box.remove();
    box = document.createElement('div'); box.id = 'gcCmt'; box.className = 'gc-psheet';
    var q = (m.pics && m.pics.length ? '📷 ' : '') + (snip(m.b) || (m.pics && m.pics.length ? 'ფოტო' : ''));
    box.innerHTML = '<div class="gc-pp"><div class="gc-ph"><b>💬 კომენტარი</b><button type="button" class="gc-ib" data-px="1" aria-label="დახურვა">✕</button></div>' +
      '<div class="gc-cmq"><b>' + esc(m.n || '') + '</b> ' + esc(q) + '</div>' +
      '<div class="gc-cmhint">სწრაფი პასუხი — დააჭირე და ჩაიწერება</div>' +
      '<div class="gc-cmf">' + CM_FAST.map(function (f, i) { return '<button type="button" class="' + f[1] + '" data-cf="' + i + '">' + esc(f[0]) + '</button>'; }).join('') + '</div>' +
      '<textarea class="gc-cmt" maxlength="2000" rows="3" placeholder="დაწერე კომენტარი…"></textarea>' +
      '<div class="gc-cma"><button type="button" data-px="1">გაუქმება</button><button type="button" class="pri" data-cs="1">დაწერა</button></div></div>';
    document.body.appendChild(box);
    var ta = box.querySelector('.gc-cmt');
    var status = /^(✅ შესრულებულია|❌ უარყოფილია|🛠 ჩავასწორე|⏳ მუშავდება|🚚 გამოგზავნილია)( — )?/;
    box.addEventListener('click', function (e) {
      if (e.target === box || (e.target.closest && e.target.closest('[data-px]'))) { box.remove(); return; }
      var f = e.target.closest && e.target.closest('[data-cf]');
      if (f) {
        var it = CM_FAST[+f.getAttribute('data-cf')], v = ta.value.trim();
        if (it[1]) { var rest = v.replace(status, '').trim(); ta.value = it[0] + (rest ? ' — ' + rest : ' — '); }
        else ta.value = v ? (v + (/[—\s]$/.test(v) ? ' ' : ', ') + it[0]) : it[0];
        ta.focus(); try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (x) {}
        return;
      }
      if (e.target.closest && e.target.closest('[data-cs]')) {
        var b = ta.value.replace(/\s+—\s*$/, '').trim();
        if (!b) { ta.focus(); toast('დაწერე კომენტარი ან აირჩიე სწრაფი პასუხი.'); return; }
        var di = { id: 'p' + uuid(), key: uuid(), unit: S.unit, b: b.slice(0, 2000), mine: true, a: ME, n: '', k: 'human', t: new Date().toISOString(), pics: [], blobs: [],
          rt: m.id, cm: true, q: { id: m.id, n: m.n, b: snip(m.b) || null, pic: !!(m.pics && m.pics.length) } };
        box.remove(); closePick(); S.pending.push(di); send(di);
      }
    });
    setTimeout(function () { ta.focus(); }, 50);
  }
  function allMsgs() { return S.msgs.concat(S.pending.filter(function (x) { return x.unit === S.unit; })); }   // ვერ გაგზავნილი მხოლოდ თავის ჩატში ჩანს
  function paintMsgs(toBottom) {
    var sc = $('gcScroll'), wasBottom = nearBottom(), oldH = sc.scrollHeight, oldTop = sc.scrollTop;
    var list = allMsgs(), html = '';
    // ხაზი პირველი წაუკითხავის წინ (რაც ჩატის გახსნისას ელოდა; ძველების ჩატვირთვისას ზემოთ ინაცვლებს)
    var nl = S.newLine, nlDone = !nl;
    var cms = cmGroup(list); list = list.filter(function (x) { return !cms.under[x.id]; });
    for (var i = 0; i < list.length; i++) {
      var x = list[i];
      if (!nlDone && typeof x.id === 'number' && x.id > nl.from && x.id <= nl.to && !x.mine && x.a !== ME && x.st !== 'suggested') { html += '<div class="gc-new" id="gcNewLine">ახალი შეტყობინებები</div>'; nlDone = true; }
      html += msgHtml(x, list[i - 1]);
      if (cms.by[x.id]) html += cmHtml(x, cms.by[x.id]);
    }
    $('gcMsgs').innerHTML = html || '<div class="gc-empty">ჯერ შეტყობინება არ არის — დაიწყე საუბარი 👋</div>';
    $('gcOlder').hidden = !S.more;
    if (S.editing) { var ta = document.querySelector('.gc-sg-t'); if (ta && document.activeElement !== ta) { ta.focus(); try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {} } }
    if (toBottom || wasBottom) { sc.scrollTop = sc.scrollHeight; $('gcDown').hidden = true; S.stick = true; }
    else if (toBottom === false) { sc.scrollTop = oldTop + (sc.scrollHeight - oldH); }
  }
  function nearBottom() { var sc = $('gcScroll'); return sc.scrollHeight - sc.scrollTop - sc.clientHeight < 80; }
  function loadOlder() {
    if (!S.more || S.loadingOlder || !S.msgs.length) return;
    S.loadingOlder = true;
    var id = S.unit;
    req('GET', API + '/u/' + encodeURIComponent(id) + '?before=' + S.msgs[0].id).then(function (j) {
      if (S.unit !== id) return;
      S.msgs = (j.messages || []).concat(S.msgs); S.more = !!j.more; paintMsgs(false);
    }).catch(function () { toast('ძველი შეტყობინებები ვერ ჩაიტვირთა.'); }).then(function () { S.loadingOlder = false; });
  }
  function lastId() { return S.msgs.length ? S.msgs[S.msgs.length - 1].id : 0; }
  function markRead() {
    if (!S.unit || document.hidden || !nearBottom()) return;
    var id = lastId(); if (!id || S._readSent === S.unit + ':' + id) return;
    S._readSent = S.unit + ':' + id;
    req('POST', API + '/u/' + encodeURIComponent(S.unit) + '/read', { last: id }).catch(function () { S._readSent = null; });
    var u = S.units.find(function (x) { return x.id === S.unit; }); if (u) { u.unread = 0; paintList(); }
  }
  function poll() {
    if (!S.unit || S.loaded !== S.unit || document.hidden || P.tBusy) return;   // ჩატი ჯერ იტვირთება → ველოდებით
    var id = S.unit, again = false; P.tBusy = true;
    req('GET', API + '/u/' + encodeURIComponent(id) + '/poll?after=' + lastId()).then(function (j) {
      if (S.unit !== id) return;
      synced('t', j);
      var known = {}; S.msgs.forEach(function (m) { known[m.id] = 1; });
      var fresh = (j.messages || []).filter(function (m) { return !known[m.id]; });
      var changed = fresh.length > 0 || (j.seen || 0) !== S.seen;
      S.seen = j.seen || 0;
      if (j.gone && j.gone.length) {
        var g = {}; j.gone.forEach(function (x) { g[x] = 1; });
        var before = S.msgs.length;
        S.msgs = S.msgs.filter(function (m) { return !(m.st === 'suggested' && g[m.id] && S.editing !== m.id); });
        if (S.msgs.length !== before) changed = true;
      }
      if (j.mod && j.mod.length) j.mod.forEach(function (x) { if (applyMod(x)) changed = true; });
      if ('pres' in j && setPres(j.pres)) changed = true;
      if (j.rx) S.msgs.forEach(function (m) { if (m.st === 'deleted') return; var r = j.rx[m.id] || null; if (JSON.stringify(r) !== JSON.stringify(m.rx || null)) { m.rx = r; changed = true; } });
      var top = 0; fresh.forEach(function (m) { if (!m.mine && m.id > top) top = m.id; });
      if (top) { if (news(top)) ding(); if (top > noted) noted = top; }
      if (fresh.length) {
        var bottom = nearBottom();
        S.msgs = S.msgs.concat(fresh).sort(function (x, y) { return x.id - y.id; });   // გვიან ჩაწერილი პატარა ნომერი თავის ადგილზე ჯდება
        paintMsgs(bottom ? true : null);
        if (!bottom) { var d = $('gcDown'); d.hidden = false; d.querySelector('span').textContent = fresh.length; }
      } else if (changed) paintMsgs(null);
      markRead();
      if (j.more) again = true;   // 100-ზე მეტი ახალი — დანარჩენს მაშინვე ვითხოვთ
    }).catch(function (e) { if (e && (e.status === 404 || e.status === 403)) lostUnit(id); })
      .then(function () { P.tBusy = false; P.tAt = Date.now(); if (again && S.unit === id) setTimeout(poll, 150); });
  }
  function startPoll() { P.tAt = Date.now(); }   // გახსნილ ჩატს „სიგნალი“ უვლის (იხ. ბოლოში: tick)
  function stopPoll() { P.tBusy = false; }

  // ---------------- send ----------------
  function shrink(file) {
    // ტელეფონის დიდი ფოტო (და iPhone-ის HEIC) ბრაუზერშივე მცირდება 1600px JPEG-მდე — ატვირთვა სწრაფია
    return new Promise(function (res) {
      if (!/^image\//.test(file.type) && !/\.(heic|heif)$/i.test(file.name)) return res(null);
      if (file.type === 'image/gif' && file.size <= 15 * 1024 * 1024) return res({ blob: file, url: URL.createObjectURL(file) });   // მოძრავი GIF არ იკუმშება
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
        var c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) { URL.revokeObjectURL(url); res(b ? { blob: b, url: URL.createObjectURL(b) } : { blob: file, url: url }); }, 'image/jpeg', 0.82);
      };
      img.onerror = function () { res(/^image\/(jpeg|png|webp|gif)$/.test(file.type) ? { blob: file, url: url } : null); };
      img.src = url;
    });
  }
  function addFiles(files) {
    var list = Array.prototype.slice.call(files || []);
    if (S.atts.length + list.length > 6) { toast('ერთად მაქსიმუმ 6 ფოტო.'); list = list.slice(0, 6 - S.atts.length); }
    Promise.all(list.map(shrink)).then(function (rs) {
      var bad = 0; rs.forEach(function (r) { if (r) S.atts.push(r); else bad++; });
      if (bad) toast('ზოგი ფაილი ფოტო არ არის.');
      paintAtt(); updateSend();
    });
  }
  function paintAtt() {
    var box = $('gcAtt');
    box.hidden = !S.atts.length;
    box.innerHTML = S.atts.map(function (a, i) { return '<div><img src="' + a.url + '" alt=""><button type="button" data-rm="' + i + '" aria-label="ფოტოს მოშორება">×</button></div>'; }).join('');
  }
  function updateSend() { $('gcSend').disabled = !$('gcText').value.trim() && (!S.atts.length || !!(S.ctx && (S.ctx.mode === 'edit' || S.ctx.mode === 'demand'))); }
  function autosize() { var t = $('gcText'); t.style.height = 'auto'; t.style.height = Math.min(140, t.scrollHeight) + 'px'; }
  function send(item) {
    var unit = item.unit, fd = new FormData();
    if (item.b) fd.append('body', item.b);
    fd.append('key', item.key);
    if (item.rt) fd.append('reply_to', item.rt);
    if (item.cm) fd.append('cm', '1');
    (item.blobs || []).forEach(function (b, i) { fd.append('photos[]', b, 'photo' + i + (b.type === 'image/gif' ? '.gif' : '.jpg')); });
    item.pending = true; item.failed = false; paintMsgs(true);
    req('POST', API + '/u/' + encodeURIComponent(unit), fd, true).then(function (j) {
      S.pending = S.pending.filter(function (x) { return x !== item; });
      if (S.unit === unit && j.message && !S.msgs.some(function (m) { return m.id === j.message.id; })) S.msgs.push(j.message);
      if (S.unit === unit) paintMsgs(true);
    }).catch(function (e) {
      if (e.message === 'auth') return;
      item.pending = false; item.failed = true; if (S.unit === unit) paintMsgs(null);
      toast(e.status === 422 && e.message ? e.message
        : e.status === 403 || e.status === 404 ? 'ვერ გაიგზავნა: ამ ჩატში ვეღარ წერ.'
        : e.status === 429 ? 'ძალიან ხშირად აგზავნი. დაელოდე ნახევარი წუთი და დააჭირე „თავიდან“.'
        : e.status === 413 ? 'ვერ გაიგზავნა: ფოტოები ძალიან დიდია.'
        : e.status >= 500 ? 'ვერ გაიგზავნა: სერვერის შეცდომა. დააჭირე „თავიდან“.'
        : 'ვერ გაიგზავნა. შეამოწმე ინტერნეტი და დააჭირე „თავიდან“.');
    });
  }

  // ---------------- შეტყობინების მენიუ: უპასუხე, შესწორება, კოპირება, წაშლა ----------------
  var pickFor = null;
  function openPick(mid, el) {
    var m = S.msgs.find(function (x) { return x.id === mid; }); if (!m || m.st === 'deleted' || m.st === 'suggested') return;
    var p = $('gcPick'), r = el.getBoundingClientRect(), me = m.rx && m.rx.me, can = m.can || {};
    var acts = '';
    // 2026-12-15: მოკლე მენიუ — შესრულებულია, უარყოფილია, (შესწორება), წაშლა, შიდა ჯგუფში
    // 2026-12-16: ✅/❌ ღილაკების ნაცვლად „კომენტარი“ — იწერება შეტყობინების ქვეშ (სწრაფი პასუხებით)
    if (S.canWrite && !m.mine && !m.cm) acts += '<button type="button" class="act ok" data-act="cmt"><i aria-hidden="true">💬</i>კომენტარი</button>';
    if (m.b) acts += '<button type="button" class="act" data-act="copy"><i aria-hidden="true">📋</i>დაკოპირება</button>';   // 2026-12-16
    if (m.b) acts += '<button type="button" class="act" data-act="psearch"><i aria-hidden="true">🔎</i>პროდუქტის ძებნა</button>';
    if (can.e) acts += '<button type="button" class="act" data-act="edit"><i aria-hidden="true">✏</i>შესწორება</button>';
    if (can.d) acts += '<button type="button" class="act del" data-act="del"><i aria-hidden="true">🗑</i>წაშლა</button>';
    if (fwdTargets().length) acts += '<button type="button" class="act" data-act="fwd"><i aria-hidden="true">↪</i>შიდა ჯგუფში</button>';
    if (typeof m.id === 'number') acts += '<button type="button" class="act" data-act="seen"><i aria-hidden="true">👁</i>ვინ ნახა</button>';
    // 2026-12-15: ✅/❌ ამოღებულია; ზემოთ მათ ადგილას დიდი „უპასუხე“
    var top = (S.canWrite ? '<button type="button" class="rp" data-act="reply"><i aria-hidden="true">↩</i>უპასუხე</button>' : '') +
      (B.teach && B.lib && m.b ? '<button type="button" data-lib="' + m.id + '" aria-label="ბიბლიოთეკაში დამატება" title="ბიბლიოთეკაში დამატება">📚</button>' : '');
    if (!top && !acts) return;                                 // არაფერია ასარჩევი — მენიუ არ იხსნება
    p.innerHTML = (top ? '<div class="rxrow">' + top + '</div>' : '') +
      (acts ? '<div class="acts' + (top ? '' : ' solo') + '">' + acts + '</div>' : '');
    p.classList.add('on'); p.setAttribute('aria-hidden', 'false');
    var h = p.offsetHeight, w = p.offsetWidth, top = r.top - h - 8;
    if (top < 70) top = Math.min(r.bottom + 8, window.innerHeight - h - 8);
    if (top < 8) top = 8;
    var left = el.closest('.gc-m.me, .gc-cmts.me') ? r.right - w : r.left;
    p.style.top = top + 'px'; p.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, left)) + 'px';
    pickFor = mid; p.querySelector('button').focus({ preventScroll: true });
  }
  function closePick() { var p = $('gcPick'); p.classList.remove('on'); p.setAttribute('aria-hidden', 'true'); pickFor = null; }

  // ---------------- პასუხი ციტატით / შესწორება: ზოლი ტექსტის ველის ზემოთ ----------------
  function snip(t) { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > 140 ? t.slice(0, 140) : t; }
  function setCtx(c) {
    S.ctx = c || null;
    var el = $('gcCtx'); if (!el) return;
    var sc = $('gcScroll'), atBottom = nearBottom();
    el.hidden = !c;
    if (atBottom) sc.scrollTop = sc.scrollHeight;            // ზოლმა ჩატი აწია — ბოლო შეტყობინება ისევ ჩანდეს
    var solo = !!(c && (c.mode === 'edit' || c.mode === 'demand'));   // ამ რეჟიმებში ფოტო არ ემატება
    var plus = document.querySelector('.gc-plus'); if (plus) plus.hidden = solo;
    $('gcForm').classList.toggle('editing', !!(c && c.mode === 'edit'));
    $('gcForm').classList.toggle('demand', !!(c && c.mode === 'demand'));
    $('gcText').setAttribute('placeholder', c && c.mode === 'demand' ? 'ნივთის სახელი ან კოდი…' : 'შეტყობინება…');
    $('gcText').setAttribute('maxlength', c && c.mode === 'demand' ? '200' : '2000');
    dmHide();
    if (!c) return;
    if (c.mode === 'demand') {
      el.querySelector('.ci').textContent = '📦';
      el.querySelector('.ct b').textContent = 'მოთხოვნადი პროდუქტი';
      el.querySelector('.ct span').textContent = c.pt ? '✓ ' + c.pt + (c.pc ? ' · ' + c.pc : '') : 'ჩაიწერება სიაში ამ ობიექტით';
      $('gcSend').setAttribute('aria-label', 'მოთხოვნადში ჩაწერა');
      return;
    }
    el.querySelector('.ci').textContent = c.mode === 'edit' ? '✏' : '↩';
    el.querySelector('.ct b').textContent = c.mode === 'edit' ? 'შესწორება' : 'პასუხი: ' + (c.n || '');
    el.querySelector('.ct span').textContent = (c.pic ? '📷 ' : '') + (snip(c.b) || (c.pic ? 'ფოტო' : ''));
    $('gcSend').setAttribute('aria-label', c.mode === 'edit' ? 'შესწორების შენახვა' : 'გაგზავნა');
  }
  function clearCtx(keepText) {
    var was = S.ctx; setCtx(null);
    if (was && (was.mode === 'edit' || was.mode === 'demand') && !keepText) { $('gcText').value = (S.unit && DR[S.unit]) || ''; autosize(); }   // შესწორების დასრულებისას მონახაზი ბრუნდება
    updateSend();
  }
  /** სერვერიდან მოსული შესწორებული/წაშლილი შეტყობინება → ეკრანზე ჩანაცვლება; true თუ რამე შეიცვალა */
  // 2026-12-14: სახელის გვერდით — „აქტიურია“ (დასწრებიდან) და „დარეკვა“
  function presHtml(m) {
    var p = S.pres; if (!p || m.k !== 'human') return '';
    if (m.r === 'employee') {
      var on = p.on && p.on[m.a], tel = p.tel && p.tel[m.a];
      return '<span class="gc-on' + (on ? '' : ' off') + '"' + (on ? ' title="მოვიდა ' + esc(on) + '"' : '') + '><i></i>' + (on ? 'აქტიურია' : 'არ არის აქტიური') + '</span>'
        + (tel ? '<a class="gc-call" href="tel:' + esc(tel) + '">📞 დარეკვა</a>' : '');
    }
    return p.hot ? '<a class="gc-call" href="tel:' + esc(p.hot) + '">📞 ცხელი ხაზი</a>' : '';
  }
  // 2026-12-14: ობიექტის მიმდინარე საკითხები — ზოლი ჩატის თავში
  function paintIss(i) {
    var el = $('gcIss'); if (!el) return;
    if (!i || !i.n) { el.hidden = true; el.innerHTML = ''; return; }
    var parts = []; if (i.wait) parts.push('მოლოდინში ' + i.wait); if (i.work) parts.push('მუშავდება ' + i.work);
    el.innerHTML = '<b>' + i.n + '</b><span class="t">მიმდინარე საკითხი' + '</span><span class="d">' + esc(parts.join(' · ')) + '</span><i aria-hidden="true">›</i>';
    if (i.url) el.setAttribute('href', i.url); else el.removeAttribute('href');
    el.setAttribute('aria-label', 'მიმდინარე საკითხები: ' + i.n);
    el.hidden = false;
  }
  // 2026-12-15: ობიექტების ფერები (30 განსხვავებული, თეთრ ასოებთან წასაკითხი)
  var UCOL = ['#c0392b', '#1f6fd0', '#1e8e4a', '#8e44ad', '#d35400', '#0f8f8a', '#b83280', '#5b6c0a', '#3b3fb5', '#a8530b',
    '#0e7490', '#9b1c4d', '#2f855a', '#6b46c1', '#b7791f', '#2c5282', '#c53030', '#276749', '#805ad5', '#975a16',
    '#0987a0', '#97266d', '#4c7a0f', '#434190', '#9c4221', '#086f83', '#702459', '#22543d', '#553c9a', '#744210'];
  function ubg(u) { return (u && typeof u.ci === 'number') ? ' style="background:' + UCOL[u.ci % UCOL.length] + '"' : ''; }
  function setPres(p) { var a = JSON.stringify(p || null); if (a === S._presJ) return false; S._presJ = a; S.pres = p || null; return true; }
  function applyMod(x) {
    var i = -1; S.msgs.some(function (m, k) { if (m.id === x.id) { i = k; return true; } return false; });
    if (i < 0) return false;
    var o = S.msgs[i];
    if (o.st === x.st && o.b === x.b && !!o.ed === !!x.ed && !!o.dm === !!x.dm) return false;
    S.msgs[i] = x;
    // ციტატები, რომლებიც ამ შეტყობინებას იმეორებს
    S.msgs.forEach(function (m) { if (m.q && m.q.id === x.id) { if (x.st === 'deleted') { m.q.gone = true; m.q.b = null; m.q.pic = false; } else m.q.b = snip(x.b) || null; } });
    if (S.ctx && S.ctx.id === x.id && x.st === 'deleted') clearCtx();
    return true;
  }
  function gotoMsg(id, tries) {
    var el = document.querySelector('.gc-m[data-id="' + id + '"]');
    if (el) {
      S.stick = false; el.scrollIntoView({ block: 'center' });
      el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); setTimeout(function () { el.classList.remove('flash'); }, 1800);
      return;
    }
    if (!S.more || !S.msgs.length || (tries || 0) >= 8) { toast('ეს შეტყობინება ძალიან ძველია — ზემოთ აღარ ჩანს.'); return; }
    var unit = S.unit;
    req('GET', API + '/u/' + encodeURIComponent(unit) + '?before=' + S.msgs[0].id).then(function (j) {
      if (S.unit !== unit) return;
      S.msgs = (j.messages || []).concat(S.msgs); S.more = !!j.more; paintMsgs(false); gotoMsg(id, (tries || 0) + 1);
    }).catch(function () { toast('ძველი შეტყობინებები ვერ ჩაიტვირთა.'); });
  }
  // 2026-12-15: შიდა ჯგუფში გაზიარება — ჯგუფები, სადაც წერა შემიძლია (ამ ჩატის გარდა)
  function fwdTargets() { return (S.units || []).filter(function (u) { return u.kind === 'group' && u.id !== S.unit; }); }
  function fwdClose() { var f = $('gcFwd'); if (f) f.remove(); }
  function fwdOpen(m) {
    fwdClose();
    var f = document.createElement('div'); f.className = 'gc-sheet'; f.id = 'gcFwd'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'true'); f.setAttribute('aria-label', 'შიდა ჯგუფში გაზიარება');
    f.innerHTML = '<div class="gc-fwd"><div class="gc-gh"><h2>შიდა ჯგუფში გაზიარება</h2><button type="button" class="gc-ib" data-fx aria-label="დახურვა">×</button></div>' +
      '<div class="gc-fwq">' + esc((m.pics && m.pics.length ? '📷 ' : '') + (snip(m.b) || 'ფოტო')) + '</div>' +
      fwdTargets().map(function (u) { return '<button type="button" class="gc-fwg" data-to="' + esc(u.id) + '"><span>👥</span>' + esc(u.name) + '</button>'; }).join('') + '</div>';
    document.body.appendChild(f);
    f.addEventListener('click', function (e) {
      if (e.target === f || e.target.closest('[data-fx]')) { fwdClose(); return; }
      var g = e.target.closest('[data-to]'); if (!g || g.disabled) return;
      g.disabled = true;
      req('POST', API + '/m/' + m.id + '/forward', { to: g.getAttribute('data-to') }).then(function (j) { fwdClose(); toast('გაზიარდა: ' + (j.name || 'ჯგუფში')); loadUnits(); })
        .catch(function (e) { g.disabled = false; if (e.message !== 'auth') toast(e.status ? e.message : 'ვერ გაზიარდა. შეამოწმე ინტერნეტი.'); });
    });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { fwdClose(); seenClose(); atHide(); } });

  // 2026-12-15: „ვინ ნახა“ — ვინ გახსნა ჩატი ამ შეტყობინების შემდეგ და ვის ჯერ არ უნახავს
  function seenClose() { var f = $('gcSeen'); if (f) f.remove(); }
  function seenOpen(m) {
    seenClose();
    var f = document.createElement('div'); f.className = 'gc-sheet'; f.id = 'gcSeen'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'true'); f.setAttribute('aria-label', 'ვინ ნახა');
    f.innerHTML = '<div class="gc-fwd"><div class="gc-gh"><h2>👁 ვინ ნახა</h2><button type="button" class="gc-ib" data-sx aria-label="დახურვა">×</button></div>' +
      '<div class="gc-fwq">' + esc((m.pics && m.pics.length ? '📷 ' : '') + (snip(m.b) || 'ფოტო')) + '</div><div class="gc-seen-b">იტვირთება…</div></div>';
    document.body.appendChild(f);
    f.addEventListener('click', function (e) { if (e.target === f || e.target.closest('[data-sx]')) seenClose(); });
    req('GET', API + '/m/' + m.id + '/seen').then(function (j) {
      var b = f.querySelector('.gc-seen-b'); if (!b) return;
      var s = j.seen || [], n = j.not || [];
      b.innerHTML = '<h3>✓✓ ნახა · ' + s.length + '</h3>' + (s.length ? s.map(function (x) { return '<div class="gc-seen-r"><span>' + esc(x.n) + '</span><time>' + esc(x.t ? hm(x.t) : '') + '</time></div>'; }).join('') : '<p class="gc-seen-0">ჯერ არავის უნახავს</p>') +
        (n.length ? '<h3>ჯერ არ უნახავს · ' + n.length + '</h3>' + n.map(function (x) { return '<div class="gc-seen-r no"><span>' + esc(x.n) + '</span></div>'; }).join('') : '');
    }).catch(function (e) { var b = f.querySelector('.gc-seen-b'); if (b && e.message !== 'auth') b.textContent = 'ვერ ჩაიტვირთა. სცადე თავიდან.'; });
  }

  // 2026-12-15: @მონიშვნა — „@“ აკრეფისას ჩატის წევრების სია ტექსტის ველის ზემოთ
  function atHide() { var b = $('gcAt'); if (b) b.hidden = true; }
  function atState() {
    var t = $('gcText'), v = t.value, c = t.selectionStart || 0, before = v.slice(0, c), mm = before.match(/(^|\s)@([^\s@]{0,24})$/);
    return mm ? { from: c - mm[2].length - 1, to: c, q: mm[2].toLowerCase() } : null;
  }
  function atShow() {
    var st = atState(), list = S.ment || [];
    if (!st || !list.length) { atHide(); return; }
    var hits = list.filter(function (p) { return !st.q || p.n.toLowerCase().split(/\s+/).some(function (w) { return w.indexOf(st.q) === 0; }) || p.n.toLowerCase().indexOf(st.q) === 0; }).slice(0, 6);
    var b = $('gcAt');
    if (!b) { b = document.createElement('div'); b.id = 'gcAt'; b.className = 'gc-atlist'; b.setAttribute('role', 'listbox'); $('gcForm').insertBefore(b, $('gcForm').firstChild); }
    if (!hits.length) { b.hidden = true; return; }
    b.innerHTML = hits.map(function (p) { return '<button type="button" role="option" data-at="' + esc(p.n) + '"><i aria-hidden="true">@</i>' + esc(p.n) + '</button>'; }).join('');
    b.hidden = false;
  }
  function atPick(name) {
    var t = $('gcText'), st = atState(); if (!st) { atHide(); return; }
    var ins = '@' + name + ' ';
    t.value = t.value.slice(0, st.from) + ins + t.value.slice(st.to);
    var pos = st.from + ins.length; t.focus(); try { t.setSelectionRange(pos, pos); } catch (e) {}
    atHide(); autosize(); updateSend(); clearTimeout(drT); drT = setTimeout(drKeep, 400);
  }
  $('gcForm').addEventListener('mousedown', function (e) { if (e.target.closest('[data-at]')) e.preventDefault(); });   // ველი ფოკუსს არ კარგავს
  $('gcForm').addEventListener('click', function (e) { var a = e.target.closest('[data-at]'); if (a) atPick(a.getAttribute('data-at')); });
  $('gcText').addEventListener('input', atShow);
  $('gcText').addEventListener('click', atShow);
  $('gcText').addEventListener('blur', function () { setTimeout(atHide, 150); });

  function doAct(act, id) {
    var m = S.msgs.find(function (x) { return x.id === id; }); if (!m) return;
    if (act === 'reply') { if (S.ctx && S.ctx.mode === 'edit') { $('gcText').value = (S.unit && DR[S.unit]) || ''; autosize(); } setCtx({ mode: 'reply', id: id, n: m.n, b: m.b, pic: !!(m.pics && m.pics.length) }); updateSend(); $('gcText').focus(); return; }
    if (act === 'edit') { clearTimeout(drT); drKeep(); setCtx({ mode: 'edit', id: id, b: m.b }); S.atts = []; paintAtt(); var t = $('gcText'); t.value = m.b || ''; autosize(); updateSend(); t.focus(); try { t.setSelectionRange(t.value.length, t.value.length); } catch (e) {} return; }
    if (act === 'demand') {
      req('POST', API + '/m/' + id + '/demand', {}).then(function (j) { if (j.message) applyMod(j.message); paintMsgs(null); toast('ჩაიწერა მოთხოვნად პროდუქტებში.'); })
        .catch(function (e) { if (e.message !== 'auth') toast(e.status ? e.message : 'ვერ ჩაიწერა. შეამოწმე ინტერნეტი.'); });
      return;
    }
    if (act === 'fwd') { fwdOpen(m); return; }
    if (act === 'seen') { seenOpen(m); return; }
    if (act === 'cmt') { cmtOpen(m); return; }
    if (act === 'done' || act === 'nope') {                     // „✅ შესრულებულია“ / „❌ უარყოფილია“ — პასუხად ამ შეტყობინებაზე, მაშინვე იგზავნება
      if (!S.unit) return;
      var di = { id: 'p' + uuid(), key: uuid(), unit: S.unit, b: act === 'done' ? '✅ შესრულებულია' : '❌ უარყოფილია', mine: true, a: ME, k: 'human', t: new Date().toISOString(), pics: [], blobs: [],
        rt: id, q: { id: id, n: m.n, b: snip(m.b) || null, pic: !!(m.pics && m.pics.length) } };
      S.pending.push(di); send(di); return;
    }
    if (act === 'psearch') { prodSearch(String(m.b || '').replace(/@\S+/g, ' ').trim()); return; }
    if (act === 'copy') {   // 2026-12-16: ძველ iPhone-ზე/ბრაუზერში clipboard API თუ არ მუშაობს — სათადარიგო გზა
      var txt = m.b || '', fb = function () { try { var ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'; document.body.appendChild(ta); ta.focus(); ta.select(); try { ta.setSelectionRange(0, txt.length); } catch (x) {} var ok = document.execCommand('copy'); ta.remove(); toast(ok ? '📋 დაკოპირდა.' : 'ვერ დაკოპირდა.'); } catch (x) { toast('ვერ დაკოპირდა.'); } };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(function () { toast('📋 დაკოპირდა.'); }).catch(fb); else fb();
      return;
    }
    if (act === 'del') {
      if (!confirm(S.kind === 'all' ? 'წავშალო? შეტყობინება წაიშლება ყველა ობიექტის ჩატიდან.' : 'წავშალო ეს შეტყობინება?')) return;
      req('POST', API + '/m/' + id + '/delete', {}).then(function (j) { if (j.message) applyMod(j.message); paintMsgs(null); toast('წაიშალა.'); })
        .catch(function (e) { if (e.message !== 'auth') toast(e.status ? e.message : 'ვერ წაიშალა. შეამოწმე ინტერნეტი.'); });
    }
  }

  // ---------------- viewer ----------------
  var V = { list: [], i: 0, back: null };
  function vShow() { var v = $('gcViewer'); v.querySelector('img').src = V.list[V.i]; v.querySelector('.vc').textContent = V.list.length > 1 ? (V.i + 1) + ' / ' + V.list.length : ''; v.querySelector('.vp').hidden = v.querySelector('.vn').hidden = V.list.length < 2; }
  function vHide() { var v = $('gcViewer'); if (v.hidden) return; v.hidden = true; v.querySelector('img').removeAttribute('src'); if (V.back) try { V.back.focus(); } catch (e) {} }
  // 2026-12-14: ტელეფონის „უკან“ ღილაკი გახსნილ ფოტოს/ფანჯარას ხურავს და ჩატიდან აღარ აგდებს.
  // ფანჯრის გახსნისას ისტორიაში ერთი ჩანაწერი ემატება; დახურვა = ერთი ნაბიჯი უკან.
  function modalPush(tag) { try { var st = {}, cur = history.state || {}; for (var k in cur) st[k] = cur[k]; st.m = tag; history.pushState(st, '', location.href); } catch (e) {} }
  function modalPop(tag, hide) {
    return new Promise(function (res) {
      if (history.state && history.state.m === tag) {
        S._popWait = res; try { history.back(); } catch (e) {}
        setTimeout(function () { if (S._popWait === res) { S._popWait = null; hide(); res(); } }, 500);
      } else { hide(); res(); }
    });
  }
  function vClose() { return modalPop('v', vHide); }

  // ---------------- events ----------------
  $('gcRows').addEventListener('click', function (e) {
    var rs = e.target.closest('[data-restore]');
    if (rs) {
      if (rs.disabled) return; rs.disabled = true;
      req('POST', API + '/groups/' + rs.getAttribute('data-restore') + '/restore', {}).then(function (j) {
        toast('ჯგუფი აღდგა.');
        return req('GET', API + '/units').then(function (r) { S.units = r.units || []; S.archived = r.archived || []; paintList(); openUnit(j.unit); });
      }).catch(function (er) { rs.disabled = false; toast(er.message || 'ვერ აღდგა.'); });
      return;
    }
    var b = e.target.closest('[data-u]'); if (b) openUnit(b.getAttribute('data-u'));
  });
  $('gcSeg').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (!b) return; S.filter = b.getAttribute('data-f'); paintSeg(); paintList(); });
  $('gcQ').addEventListener('input', function () { S.q = this.value.trim(); paintList(); });
  // „‹“: თუ ჩატი სიიდან გავხსენით — ბრაუზერის უკან; თუ პირდაპირ ბმულით (?u=…) — სიაზე, გვერდიდან გაუსვლელად
  $('gcBack').addEventListener('click', function () { if (history.state && history.state.u && history.state.p && !wide.matches) history.back(); else closeUnit(); });
  window.addEventListener('popstate', function (e) {
    var modal = false;
    if (!$('gcViewer').hidden) { vHide(); modal = true; }
    if (!$('gcGroup').hidden) { gHide(); modal = true; }
    if (S._popWait) { var r = S._popWait; S._popWait = null; r(); modal = true; }
    if (e.state && e.state.m) return;                       // „წინ“ ღილაკით დახურულ ფანჯარაზე — არაფერი
    if (e.state && e.state.u) { if (e.state.u !== S.unit) openUnit(e.state.u, true); } else if (S.unit && !modal) closeUnit();
  });
  $('gcOlder').addEventListener('click', loadOlder);
  // ფოტო ჩატვირთვისას სიმაღლე იცვლება — თუ ბოლოში ვიყავით, ბოლოში ვრჩებით
  $('gcMsgs').addEventListener('load', function () { if (S.stick) { var sc = $('gcScroll'); sc.scrollTop = sc.scrollHeight; } }, true);
  $('gcScroll').addEventListener('scroll', function () { S.stick = nearBottom(); }, { passive: true });
  $('gcScroll').addEventListener('scroll', function () { if (this.scrollTop < 120) loadOlder(); if (nearBottom()) { $('gcDown').hidden = true; markRead(); } closePick(); }, { passive: true });
  $('gcDown').addEventListener('click', function () { var sc = $('gcScroll'); sc.scrollTop = sc.scrollHeight; this.hidden = true; markRead(); });
  var drT = null;
  $('gcText').addEventListener('input', function () { autosize(); updateSend(); clearTimeout(drT); drT = setTimeout(drKeep, 400); dmType(); });
  // ---------------- მოთხოვნადი პროდუქტი: ნივთის მოძებნა სახელით/კოდით (არასავალდებულო) ----------------
  var dmT = null, dmSeq = 0;
  function dmHide() { var el = $('gcDm'); if (el) { el.hidden = true; el.innerHTML = ''; } }
  function dmType() {
    if (!(S.ctx && S.ctx.mode === 'demand')) return;
    var q = $('gcText').value.trim();
    if (S.ctx.pid && S.ctx.pt !== q) { S.ctx.pid = null; S.ctx.pt = null; S.ctx.pc = null; $('gcCtx').querySelector('.ct span').textContent = 'ჩაიწერება სიაში ამ ობიექტით'; }
    clearTimeout(dmT);
    if (q.length < 2 || S.ctx.pid) { dmHide(); return; }
    dmT = setTimeout(function () {
      var my = ++dmSeq;
      req('GET', API + '/demand/products?q=' + encodeURIComponent(q)).then(function (j) {
        if (my !== dmSeq || !(S.ctx && S.ctx.mode === 'demand')) return;
        var items = j.items || [], el = $('gcDm'); if (!el) return;
        if (!items.length) { dmHide(); return; }
        el.innerHTML = '<div class="gc-dm-h">გვაქვს კატალოგში? აირჩიე, ან გააგზავნე როგორც წერია</div>' + items.map(function (p) {
          return '<button type="button" data-pid="' + p.id + '" data-pt="' + esc(p.t) + '" data-pc="' + esc(p.c || '') + '"><b>' + esc(p.t) + '</b>' + (p.c ? '<span>' + esc(p.c) + '</span>' : '') + '</button>';
        }).join('');
        el.hidden = false;
      }).catch(function () {});
    }, 300);
  }
  if ($('gcDm')) $('gcDm').addEventListener('click', function (e) {
    var b = e.target.closest('[data-pid]'); if (!b || !(S.ctx && S.ctx.mode === 'demand')) return;
    S.ctx.pid = +b.getAttribute('data-pid'); S.ctx.pt = b.getAttribute('data-pt'); S.ctx.pc = b.getAttribute('data-pc');
    $('gcText').value = S.ctx.pt; autosize(); updateSend(); dmHide();
    $('gcCtx').querySelector('.ct span').textContent = '✓ ' + S.ctx.pt + (S.ctx.pc ? ' · ' + S.ctx.pc : '');
    $('gcText').focus();
  });
  $('gcText').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && (wide.matches || e.ctrlKey || e.metaKey)) { e.preventDefault(); $('gcForm').requestSubmit(); } });
  $('gcFile').addEventListener('change', function () { addFiles(this.files); this.value = ''; });
  $('gcAtt').addEventListener('click', function (e) { var b = e.target.closest('[data-rm]'); if (!b) return; var a = S.atts.splice(+b.getAttribute('data-rm'), 1)[0]; try { URL.revokeObjectURL(a.url); } catch (x) {} paintAtt(); updateSend(); });
  $('gcChips').addEventListener('click', function (e) {
    if (e.target.closest('[data-chip=report]')) $('gcFile').click();
    if (e.target.closest('[data-chip=demand]')) {
      if (S.ctx && S.ctx.mode === 'demand') { clearCtx(); return; }
      if (!(S.ctx && S.ctx.mode === 'edit')) { clearTimeout(drT); drKeep(); }
      setCtx({ mode: 'demand' }); S.atts = []; paintAtt(); $('gcText').value = ''; autosize(); updateSend(); $('gcText').focus();
    }
  });
  $('gcForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!S.unit) return;
    var t = $('gcText').value.trim(), c = S.ctx;
    if (c && c.mode === 'edit') {
      if (!t) { toast('ტექსტი ცარიელია. წასაშლელად აირჩიე „წაშლა“.'); return; }
      var eid = c.id; clearCtx();
      if (t === (c.b || '')) return;
      req('POST', API + '/m/' + eid + '/edit', { body: t }).then(function (j) { if (j.message) applyMod(j.message); paintMsgs(null); toast('შესწორდა.'); })
        .catch(function (e) { if (e.message !== 'auth') toast(e.status ? e.message : 'ვერ შესწორდა. შეამოწმე ინტერნეტი.'); });
      return;
    }
    if (c && c.mode === 'demand') {
      if (!t) { toast('ჩაწერე ნივთის სახელი ან კოდი.'); return; }
      if (S._dmBusy) return; S._dmBusy = true; $('gcSend').disabled = true;
      var unit = S.unit, pid = c.pid && c.pt === t ? c.pid : null;   // ნივთი მიბმულია მხოლოდ მაშინ, თუ ტექსტი არჩევის მერე არ შეცვლილა
      req('POST', API + '/u/' + encodeURIComponent(unit) + '/demand', { body: t, product_id: pid, key: uuid() }).then(function (j) {
        clearCtx();
        if (S.unit === unit) {
          [j.message, j.reply].forEach(function (x) { if (x && !S.msgs.some(function (y) { return y.id === x.id; })) S.msgs.push(x); });
          paintMsgs(true);
        }
        toast(j.reply ? 'ჩაიწერა. ნაშთი ნახე პასუხში.' : 'ჩაიწერა მოთხოვნად პროდუქტებში.');
      }).catch(function (e) { if (e.message !== 'auth') toast(e.status ? e.message : 'ვერ ჩაიწერა. შეამოწმე ინტერნეტი.'); })
        .then(function () { S._dmBusy = false; updateSend(); });
      return;
    }
    if (!t && !S.atts.length) return;
    var item = { id: 'p' + uuid(), key: uuid(), unit: S.unit, b: t || null, mine: true, a: ME, k: 'human', t: new Date().toISOString(),
      pics: S.atts.map(function (a, i) { return { local: a.url, s: a.url, f: a.url, i: i }; }), blobs: S.atts.map(function (a) { return a.blob; }) };
    if (c && c.mode === 'reply') { item.rt = c.id; item.q = { id: c.id, n: c.n, b: snip(c.b) || null, pic: !!c.pic }; }
    S.pending.push(item); S.atts = []; paintAtt(); setCtx(null);
    $('gcText').value = ''; autosize(); updateSend(); clearTimeout(drT); drKeep();
    send(item);
  });
  $('gcMsgs').addEventListener('input', function (e) { if (e.target.classList.contains('gc-sg-t')) S.editText = e.target.value; });
  $('gcMsgs').addEventListener('click', function (e) {
    // გრძელი დაჭერის დასასრული: მენიუ უკვე ღიაა — ეს დაჭერა არც ფოტოს ხსნის და არც მენიუს ხურავს
    if (S._lp) { S._lp = 0; e.stopPropagation(); e.preventDefault(); return; }
    var sa = e.target.closest('[data-sa]');
    if (sa) {
      var sid = +sa.closest('[data-sid]').getAttribute('data-sid'), act = sa.getAttribute('data-sa');
      var sm = S.msgs.find(function (x) { return x.id === sid; });
      if (act === 'edit') { S.editing = sid; S.editText = sm ? sm.b : ''; paintMsgs(null); return; }
      if (act === 'cancel') { S.editing = null; S.editText = null; paintMsgs(null); return; }
      if (sa.disabled) return;
      var body = S.editing === sid ? (S.editText || '').trim() : null;
      if (act === 'send' && body === '') { toast('პასუხი ცარიელია.'); return; }
      sa.disabled = true;
      req('POST', API + '/m/' + sid + '/suggestion', { action: act, body: body }).then(function (j) {
        S.msgs = S.msgs.filter(function (x) { return x.id !== sid; });
        if (j.message && !S.msgs.some(function (x) { return x.id === j.message.id; })) S.msgs.push(j.message);
        S.editing = null; S.editText = null; paintMsgs(act === 'send');
        toast(act === 'send' ? (body && sm && body !== sm.b ? 'გაიგზავნა. შესწორება ბიბლიოთეკაში დასადასტურებლად ჩაჯდა.' : 'გაიგზავნა.') : 'შემოთავაზება მოიხსნა.');
      }).catch(function (er) {
        sa.disabled = false;
        if (er.status === 409) { S.msgs = S.msgs.filter(function (x) { return x.id !== sid; }); S.editing = null; paintMsgs(null); }
        toast(er.message && er.status ? er.message : 'ვერ მოხერხდა. სცადე თავიდან.');
      });
      return;
    }
    var r = e.target.closest('[data-retry]');
    if (r) { var it = S.pending.find(function (x) { return x.id === r.getAttribute('data-retry'); }); if (it) send(it); return; }
    var p = e.target.closest('[data-pic]');
    if (p) {
      var k = p.getAttribute('data-pic').split(':'), m = allMsgs().find(function (x) { return String(x.id) === k[0]; });
      if (m) { V.list = m.pics.map(function (x) { return x.local || x.f; }); V.i = +k[1]; V.back = p; $('gcViewer').hidden = false; modalPush('v'); vShow(); $('gcViewer').querySelector('.vx').focus(); }
      return;
    }
    var g = e.target.closest('[data-goto]');
    if (g) { closePick(); gotoMsg(+g.getAttribute('data-goto'), 0); return; }
    var lk = e.target.closest('.gc-url');
    if (lk) { var to = lk.getAttribute('data-url') || ''; if (/^https?:\/\//i.test(to)) window.open(to, '_blank', 'noopener'); return; }
    // 2026-12-16: მაუსით ტექსტის მონიშვნისას მენიუ არ იხსნება — მონიშნული რჩება და Ctrl+C-ით კოპირდება
    try { var sel = window.getSelection && window.getSelection(); if (sel && !sel.isCollapsed && String(sel).trim() && $('gcMsgs').contains(sel.anchorNode)) return; } catch (x) {}
    var b = e.target.closest('[data-mid]');
    if (b && !String(b.getAttribute('data-mid')).startsWith('p')) { var id = +b.getAttribute('data-mid'); if (pickFor === id) closePick(); else openPick(id, b); return; }
    var mm = e.target.closest('[data-mm]');
    if (mm) { var mid = +mm.getAttribute('data-mm'); if (pickFor === mid) closePick(); else openPick(mid, mm.closest('.gc-m')); }
  });
  // გრძელი დაჭერა (ტელეფონი) ან მარჯვენა ღილაკი (კომპიუტერი) შეტყობინებაზე — მენიუ; ფოტოზეც, სადაც ჩვეულებრივი დაჭერა ფოტოს ხსნის
  function pickAt(target) {
    var el = target.closest && target.closest('.gc-m[data-id]'); if (!el || el.classList.contains('sg') || el.classList.contains('del')) return false;
    var id = el.getAttribute('data-id'); if (!id || id.charAt(0) === 'p') return false;
    openPick(+id, el.querySelector('.gc-b') || el.querySelector('.gc-pics') || el); return pickFor === +id;
  }
  // 2026-12-16: ბუშტი აღარ არის <button> (მაუსით ტექსტი არ მოინიშნებოდა) — Enter/Space კლავიატურით მენიუს ხსნის
  $('gcMsgs').addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.gc-b[data-mid]')) { e.preventDefault(); e.target.click(); } });
  $('gcMsgs').addEventListener('contextmenu', function (e) { if (e.target.closest('.gc-sg')) return; if (pickAt(e.target)) { e.preventDefault(); S._lp = 0; } });
  var lpT = null, lpXY = null;
  $('gcMsgs').addEventListener('touchstart', function (e) {
    clearTimeout(lpT); if (e.touches.length !== 1 || e.target.closest('.gc-sg')) return;
    var tg = e.target; lpXY = [e.touches[0].clientX, e.touches[0].clientY];
    lpT = setTimeout(function () { lpT = null; if (pickAt(tg)) { S._lp = 1; setTimeout(function () { S._lp = 0; }, 900); try { if (navigator.vibrate) navigator.vibrate(12); } catch (x) {} } }, 480);
  }, { passive: true });
  $('gcMsgs').addEventListener('touchmove', function (e) { if (lpT && lpXY && (Math.abs(e.touches[0].clientX - lpXY[0]) > 10 || Math.abs(e.touches[0].clientY - lpXY[1]) > 10)) { clearTimeout(lpT); lpT = null; } }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (ev) { $('gcMsgs').addEventListener(ev, function () { clearTimeout(lpT); lpT = null; }, { passive: true }); });
  if ($('gcCtxX')) $('gcCtxX').addEventListener('click', function () { clearCtx(); $('gcText').focus(); });
  $('gcPick').addEventListener('click', function (e) {
    var lb = e.target.closest('[data-lib]');
    if (lb) { location.href = B.lib + '?from=' + lb.getAttribute('data-lib'); return; }
    var ab = e.target.closest('[data-act]');
    if (ab && pickFor) { var aid = pickFor, act = ab.getAttribute('data-act'); closePick(); doAct(act, aid); return; }
    var b = e.target.closest('[data-rx]'); if (!b || !pickFor) return;
    var id = pickFor, v = b.getAttribute('data-rx'); closePick();
    req('POST', API + '/m/' + id + '/react', { value: v }).then(function (j) {
      var m = S.msgs.find(function (x) { return x.id === id; }); if (m) { m.rx = j.rx; paintMsgs(null); }
    }).catch(function () { toast('ვერ შეინახა. სცადე თავიდან.'); });
  });
  document.addEventListener('click', function (e) { if (pickFor && !S._lp && !e.target.closest('#gcPick') && !e.target.closest('[data-mid]') && !e.target.closest('[data-mm]')) closePick(); });
  $('gcViewer').addEventListener('click', function (e) {
    var b = e.target.closest('[data-v]'); if (!b) { if (e.target === this) vClose(); return; }
    var a = b.getAttribute('data-v'); if (a === 'x') return vClose();
    V.i = (V.i + Number(a) + V.list.length) % V.list.length; vShow();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!$('gcViewer').hidden) vClose(); else if (pickFor) closePick(); else if (S.ctx) clearCtx(); }
    if (!$('gcViewer').hidden && V.list.length > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { V.i = (V.i + (e.key === 'ArrowRight' ? 1 : -1) + V.list.length) % V.list.length; vShow(); }
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { if (S.unit) poll(); refreshList(); } });
  // ფოტოს ჩასმა (კომპიუტერზე Ctrl+V)
  $('gcText').addEventListener('paste', function (e) { var f = Array.prototype.filter.call((e.clipboardData || {}).files || [], function (x) { return /^image\//.test(x.type); }); if (f.length) { e.preventDefault(); addFiles(f); } });

  // ---------------- დახურული ჯგუფები ----------------
  var G = { people: null, sel: {}, id: null, q: '' };
  function gPaint() {
    var q = G.q.toLowerCase(), me = G.me;
    var rows = (G.people || []).filter(function (p) { return p.id !== me && (!q || (p.name + ' ' + p.unit + ' ' + (p.tel || '')).toLowerCase().indexOf(q) >= 0); });
    $('gcGList').innerHTML = rows.length ? rows.map(function (p) {
      return '<label class="gc-gp"><input type="checkbox" value="' + p.id + '"' + (G.sel[p.id] ? ' checked' : '') + '><span><b>' + (p.role !== 'employee' ? '👑 ' : '') + esc(p.name) + '</b><small>' + esc(p.unit || (p.role === 'admin' ? 'ადმინისტრაცია' : p.role === 'manager' ? 'მენეჯერი' : '')) + '</small></span></label>';
    }).join('') : '<div class="gc-empty">ვერ მოიძებნა</div>';
    var n = Object.keys(G.sel).filter(function (k) { return G.sel[k]; }).length;
    $('gcGCnt').textContent = n ? '· არჩეულია ' + n : '';
  }
  function gOpen(groupId) {
    G.id = groupId || null; G.sel = {}; G.q = ''; $('gcGQ').value = '';
    $('gcGroupT').textContent = G.id ? 'ჯგუფის შეცვლა' : 'ახალი დახურული ჯგუფი';
    $('gcGArch').hidden = !G.id; $('gcGName').value = G.id ? $('gcTitle').textContent : '';
    $('gcGList').innerHTML = '<div class="gc-empty">იტვირთება…</div>'; $('gcGroup').hidden = false; modalPush('g');
    var pp = G.people ? Promise.resolve() : req('GET', API + '/people').then(function (j) { G.people = j.people; G.me = j.me; });
    var gg = G.id ? req('GET', API + '/groups/' + G.id).then(function (j) { $('gcGName').value = j.name; j.members.forEach(function (m) { G.sel[m] = true; }); }) : Promise.resolve();
    Promise.all([pp, gg]).then(gPaint).catch(function (e) { toast(e.message); gClose(); });
    setTimeout(function () { $('gcGName').focus(); }, 30);
  }
  function gHide() { $('gcGroup').hidden = true; }
  function gClose() { return modalPop('g', gHide); }
  function gSave(archive) {
    var members = Object.keys(G.sel).filter(function (k) { return G.sel[k]; }).map(Number);
    return req('POST', API + '/groups', { id: G.id, name: $('gcGName').value.trim(), members: members, archive: archive ? 1 : 0 }).then(function (j) {
      toast(archive ? 'ჯგუფი დაიხურა.' : G.id ? 'ჯგუფი განახლდა.' : 'ჯგუფი შეიქმნა.');
      return gClose().then(function () { return req('GET', API + '/units'); }).then(function (r) {
        S.units = r.units || []; S.archived = r.archived || []; S.filter = 'all'; paintSeg(); paintList();
        if (archive) closeUnit(); else openUnit(j.unit, true);
      });
    }).catch(function (e) { toast(e.message); });
  }
  if ($('gcNew')) $('gcNew').addEventListener('click', function () { gOpen(null); });
  // 2026-12-16: „🔎 პროდუქტის ძებნა“ — მესიჯის ტექსტით ვეძებთ ნივთს და ვაჩვენებთ ნაშთს (შენთან / სულ / ობიექტებით)
  function prodSearch(text) {
    var box = document.getElementById('gcProd'); if (box) box.remove();
    box = document.createElement('div'); box.id = 'gcProd'; box.className = 'gc-psheet';
    box.innerHTML = '<div class="gc-pp"><div class="gc-ph"><b>🔎 პროდუქტის ძებნა</b><button type="button" class="gc-ib" data-px="1" aria-label="დახურვა">✕</button></div>' +
      '<form class="gc-pf"><input type="search" class="gc-pq" enterkeyhint="search" autocomplete="off" placeholder="სახელი, კოდი ან შტრიხკოდი"><button type="submit" class="gc-pgo">ძებნა</button></form><div class="gc-pinfo"></div><div class="gc-pl"></div></div>';
    document.body.appendChild(box);
    var inp = box.querySelector('.gc-pq'), list = box.querySelector('.gc-pl'), info = box.querySelector('.gc-pinfo');
    inp.value = text.slice(0, 120);
    var run = function () {
      var q = inp.value.trim(); if (q.length < 2) { info.textContent = 'ჩაწერე მინიმუმ 2 ასო.'; list.innerHTML = ''; return; }
      info.textContent = 'ვეძებ…'; list.innerHTML = '';
      req('GET', API + '/products?q=' + encodeURIComponent(q)).then(function (j) {
        var it = j.items || [];
        info.textContent = it.length ? ('ნაპოვნია ' + it.length + (j.used && j.used !== j.q ? ' · ძებნა სიტყვით: „' + j.used + '“' : '')) : 'ვერ მოიძებნა — შეამოკლე ან შეცვალე სიტყვები.';
        list.innerHTML = it.map(function (p) {
          var by = (p.by || []).map(function (b) { return '<span class="' + (b.me ? 'me' : '') + '">' + esc(b.n) + ' — <b>' + b.q + '</b></span>'; }).join('');
          return '<div class="gc-prod"><div class="gc-prow">' + (p.thumb ? '<img src="' + esc(p.thumb) + '" alt="" loading="lazy">' : '<span class="gc-pimg">📦</span>') +
            '<div class="gc-pt"><a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.title) + '</a><small>' + esc(p.barcode || '') + (p.price ? ' · ' + p.price.toFixed(2) + ' ₾' : '') + '</small>' +
            '<div class="gc-pst">' + (j.hasMine ? '<span class="' + (p.mine > 0 ? 'ok' : 'no') + '">შენთან: ' + p.mine + '</span>' : '') + '<span class="' + (p.total > 0 ? 'ok' : 'no') + '">სულ: ' + p.total + '</span></div></div></div>' +
            (by ? '<details><summary>ობიექტებით</summary><div class="gc-pby">' + by + '</div></details>' : '') + '</div>';
        }).join('');
      }).catch(function (e) { info.textContent = e.message || 'ვერ მოიძებნა.'; });
    };
    box.querySelector('.gc-pf').addEventListener('submit', function (e) { e.preventDefault(); run(); });
    box.addEventListener('click', function (e) { if (e.target === box || (e.target.closest && e.target.closest('[data-px]'))) box.remove(); });
    run();
  }
  // 2026-12-16: ადმინი — თანამშრომელთან პირადი ჩატის დაწყება (სიიდან არჩევა)
  if ($('gcPNew')) $('gcPNew').addEventListener('click', function () {
    var box = document.getElementById('gcPSheet'); if (box) box.remove();
    box = document.createElement('div'); box.id = 'gcPSheet'; box.className = 'gc-psheet';
    box.innerHTML = '<div class="gc-pp"><div class="gc-ph"><b>თანამშრომელთან პირადი ჩატი</b><button type="button" class="gc-ib" data-px="1" aria-label="დახურვა">✕</button></div><input type="search" class="gc-pq" placeholder="სახელი, ობიექტი ან ნომერი" autocomplete="off"><div class="gc-pl"><div class="gc-empty">იტვირთება…</div></div></div>';
    document.body.appendChild(box);
    // 2026-12-18 (gc-pfit): ტელეფონზე კლავიატურა შედეგებს აღარ ფარავს — ფანჯარა ხილულ ეკრანზე ეტევა
    (function () { var vv = window.visualViewport, pp = box.querySelector('.gc-pp'); if (!vv) return;
      var fit = function () { if (!box.isConnected) { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); return; }
        box.style.top = Math.round(vv.offsetTop) + 'px'; box.style.height = Math.round(vv.height) + 'px'; box.style.bottom = 'auto';
        if (pp) pp.style.maxHeight = Math.max(220, Math.round(vv.height) - 12) + 'px'; };
      vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit(); })();
    var list = [], paint = function () { var q = box.querySelector('.gc-pq').value.toLowerCase(); box.querySelector('.gc-pl').innerHTML = list.filter(function (p) { if (!q) return true; var hay = (p.name + ' ' + p.unit + ' ' + (p.tel || '')).toLowerCase(), qd = q.replace(/\D/g, ''); return q.split(/\s+/).filter(Boolean).every(function (w) { return hay.indexOf(w) >= 0; }) || (qd.length >= 3 && String(p.tel || '').indexOf(qd) >= 0); }).slice(0, 200).map(function (p) { return '<div class="gc-pr"><button type="button" class="gc-pi" data-pu="' + esc(p.id) + '"><b>' + esc(p.name) + '</b><small>' + esc(p.unit) + (p.tel ? ' · ' + esc(p.tel) : '') + '</small></button>' + (p.tel ? '<a class="gc-pc" href="tel:' + esc(p.tel) + '" aria-label="დარეკვა: ' + esc(p.name) + '">📞</a>' : '') + '</div>'; }).join('') || '<div class="gc-empty">ვერ მოიძებნა</div>'; };
    var load = function () { box.querySelector('.gc-pl').innerHTML = '<div class="gc-empty">იტვირთება…</div>'; req('GET', API + '/persons').then(function (j) { list = j.people || []; paint(); }).catch(function (e) { if (e && e.message === 'auth') return; var el = box.querySelector('.gc-pl'); if (el) el.innerHTML = '<div class="gc-empty">სია ვერ ჩაიტვირთა. <button type="button" class="gc-ib" data-pre="1">თავიდან</button></div>'; }); };
    load(); box.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-pre]')) { e.stopPropagation(); load(); } }, true);
    box.querySelector('.gc-pq').addEventListener('input', paint);
    box.addEventListener('click', function (e) {
      if (e.target === box || (e.target.closest && e.target.closest('[data-px]'))) { box.remove(); return; }
      var b = e.target.closest && e.target.closest('[data-pu]'); if (!b) return;
      var id = b.getAttribute('data-pu'), p = list.find(function (x) { return x.id === id; });
      if (!S.units.some(function (u) { return u.id === id; })) S.units.push({ id: id, kind: 'person', code: '👤', name: p ? p.name : id, title: p ? p.name : id, last: '', unread: 0, lastId: 0 });
      box.remove(); openUnit(id);
    });
    setTimeout(function () { var q = box.querySelector('.gc-pq'); if (q) q.focus(); }, 30);
  });
  $('gcEdit').addEventListener('click', function () { if (S.unit && S.unit[0] === 'g') gOpen(+S.unit.slice(1)); });
  $('gcGList').addEventListener('change', function (e) { if (e.target.type === 'checkbox') { G.sel[e.target.value] = e.target.checked; gPaint(); } });
  $('gcGQ').addEventListener('input', function () { G.q = this.value.trim(); gPaint(); });
  $('gcGroup').addEventListener('click', function (e) { if (e.target === this || e.target.closest('[data-gclose]')) gClose(); });
  $('gcGForm').addEventListener('submit', function (e) { e.preventDefault(); gSave(false); });
  $('gcGArch').addEventListener('click', function () { if (confirm('დავხურო ჯგუფი? ჩატი სიიდან გაქრება ყველა წევრთან.')) gSave(true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('gcGroup').hidden) gClose(); });

  // ---------------- „სიგნალი“: სერვერს მხოლოდ მაშინ ვეკითხებით, როცა რამე შეიცვალა ----------------
  // სერვერი ყოველ ცვლილებაზე (შეტყობინება, ✅/❌, „ნახა“, AI) პატარა ფაილს /chat-pulse.txt ცვლის. მას ვკითხულობთ
  // (ჩვეულებრივი ფაილია — PHP-ს და ბაზას არ ეხება): გახსნილ ჩატში 3 წამში ერთხელ, სიაში 5 წამში, დამალულ ჩანართში 15 წამში —
  // და ჩატს/სიას მხოლოდ ცვლილებისას ვითხოვთ. დაზღვევა: წუთში ერთხელ მაინც.
  // თუ ფაილი მიუწვდომელია ან სერვერი მას ვერ წერს — ძველი რიტმი: გახსნილი ჩატი 3 წამში, სია 15 წამში ერთხელ.
  function refreshList() {
    if (P.lBusy) return; P.lBusy = true;
    req('GET', API + '/units').then(function (j) {
      synced('l', j);
      var mine = S.unit; S.units = j.units || []; S.archived = j.archived || [];
      // გახსნილ ჩატს თავისი განახლება უვლის; თუ ზემოთ ვარ აწეული და ახალი არ მინახავს — რიცხვი რჩება
      if (!document.hidden && nearBottom()) S.units.forEach(function (u) { if (u.id === mine) u.unread = 0; });
      libBadge(j.libPending); noticeUnits(S.units); paintSeg(); paintList();
    }).catch(function () {}).then(function () { P.lBusy = false; P.lAt = Date.now(); });
  }
  function decide(v) {
    var now = Date.now(), blind = P.off || P.fails >= 2, hid = document.hidden;
    if (S.unit && !hid && !P.tBusy) {
      var ta = now - P.tAt;
      if (blind ? ta >= 2500 : ((v !== null && v !== P.tVal) || ta >= 60000)) poll();
    }
    if (!P.lBusy) {
      var la = now - P.lAt;
      // ჩანართი არ ჩანს (სხვა ჩანართზე ან პროგრამაში ხარ): მხოლოდ სია — ხმისთვის და სათაურის რიცხვისთვის, უფრო იშვიათად
      if (hid ? (blind ? la >= 60000 : (v !== null && v !== P.lVal && la >= 5000) || la >= 300000)
              : (blind ? la >= 15000 : (v !== null && v !== P.lVal) || la >= 60000)) {
        // 2026-12-14: გახსნილ ჩატში სია მეორეხარისხოვანია — ყველა ეკრანი ერთ წამში რომ არ მივარდეს სერვერს, 0.2–1.7 წმ-ით ვფანტავთ
        if (S.unit && !hid && !blind) { if (!P.lJit) P.lJit = setTimeout(function () { P.lJit = null; refreshList(); }, 200 + Math.random() * 1500); }
        else refreshList();
      }
    }
  }
  function tick() {
    if (P.wait) return;
    // ფაილი არ მუშაობს (სერვერმა თქვა ან ორჯერ ვერ წავიკითხეთ) → მას წუთში ერთხელ ვამოწმებთ, ჩატი კი ძველი რიტმით მიდის
    if ((P.off || P.fails >= 2) && Date.now() - P.tried < 60000) { decide(null); return; }
    P.wait = true; P.tried = Date.now();
    fetch(P.url + '?' + Date.now().toString(36) + (++P.n), { cache: 'no-store', credentials: 'omit' })   // უნიკალური მისამართი: შუალედური ქეში ძველს ვერ დააბრუნებს
      .then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (t) { t = t.trim(); if (!t || t.length > 40) throw 0; P.fails = 0; P.wait = false; decide(t); })
      .catch(function () { P.fails++; P.wait = false; decide(null); });
  }
  function loop() { tick(); S.listPoll = setTimeout(loop, document.hidden ? 15000 : (S.unit ? 3000 : 5000)); }
  S.listPoll = setTimeout(loop, 3000);
  // 2026-12-15: კომპიუტერზე 4 საათი უმოქმედობა = გამოსვლა. ჩატის გვერდზე დაჭერა/წერა მოქმედებაა — სერვერს მაქსიმუმ 3 წუთში ერთხელ ვატყობინებთ.
  (function () {
    var last = 0;
    function act() { var n = Date.now(); if (n - last < 180000) return; last = n; try { fetch('/gt/staff/ping?act=1', { credentials: 'same-origin', cache: 'no-store', headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' } }).catch(function () {}); } catch (e) {} }
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (t) { document.addEventListener(t, act, { passive: true, capture: true }); });
  })();
  updateSend(); paintChips(); loadUnits();
})();
