/* gt-admin.js: panel helper. The tag is added to panel pages by App\Http\Middleware\GtStaffSession.
   1) heartbeat while the tab is on screen (who is in the panel now)
   2) notice before the computer login ends (2026-12-15: 4 hours without any action), then back to the login page
   3) director's home screen: "in the panel now" / "signed in" tiles with the list of people
   4) home tiles follow the chosen interface (appearance only)
   5) loads gm-chat-pill.js: the internal chat's unread pill and sound on every panel page */
(function () {
  if (window.__gtAdmin) return;
  window.__gtAdmin = 1;

  var acted = false, expAt = 0, director = false, gone = false, data = null, lastOnline = 0, lastPing = 0, warnHidden = false, modal = null;

  function get(url) {
    return fetch(url, { credentials: 'same-origin', cache: 'no-store', headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' } });
  }
  function visible() { return !document.visibilityState || document.visibilityState === 'visible'; }
  function hm(ts) { var d = new Date(ts * 1000); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function css() {
    if (document.getElementById('gt-admin-css')) return;
    var s = document.createElement('style');
    s.id = 'gt-admin-css';
    s.textContent =
      '.gt-onl{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 10px}' +
      '.gt-on{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:16px;border-radius:16px;border:0;background:var(--gbg);cursor:pointer;text-align:left;font-family:inherit;min-width:0}' +
      '.gt-on .gt-oi{position:absolute;top:14px;right:14px;font-size:20px;opacity:.85;color:var(--gc)}' +
      '.gt-on .gt-onn{font-size:30px;font-weight:800;color:var(--gc);line-height:1.1}' +
      '.gt-on .gt-ol{font-size:13px;font-weight:700;color:var(--gc)}' +
      '.gt-on:focus-visible{outline:3px solid var(--gc);outline-offset:-1px}' +
      ':root[data-mono="2"] .gt-on{background:#fff!important;box-shadow:#000 0 0 0 1.5px inset!important}' +
      ':root[data-mono="2"] .gt-on .gt-onn,:root[data-mono="2"] .gt-on .gt-ol,:root[data-mono="2"] .gt-on .gt-oi{color:#000!important}' +
      '.gt-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(20,14,30,.45);display:flex;align-items:flex-start;justify-content:center;padding:6vh 14px 14px;font-family:"Noto Sans Georgian",system-ui,Arial,sans-serif}' +
      '.gt-md{width:min(560px,100%);max-height:86vh;display:flex;flex-direction:column;background:#fff;color:#1f1a2b;border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.28);overflow:hidden}' +
      '.gt-mh{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 18px;border-bottom:1px solid #eee7f1}' +
      '.gt-mh b{font-size:17px}' +
      '.gt-mx{width:40px;height:40px;border:0;border-radius:12px;background:#f3eff8;color:#1f1a2b;font-size:20px;cursor:pointer}' +
      '.gt-mb{overflow:auto;padding:6px 18px 14px}' +
      '.gt-ms{margin:14px 0 6px;font-size:13px;font-weight:800;color:#5b5368}' +
      '.gt-mr{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 0;border-bottom:1px solid #f1ecf4}' +
      '.gt-mr:last-child{border-bottom:0}' +
      '.gt-mn{font-size:15px;font-weight:700;overflow-wrap:anywhere}' +
      '.gt-mt{font-size:12.5px;color:#5b5368;margin-top:2px}' +
      '.gt-mp{flex:0 0 auto;padding:4px 10px;border-radius:999px;font-size:12.5px;font-weight:700;white-space:nowrap}' +
      '.gt-mp.a{background:#dcfce7;color:#166534}.gt-mp.i{background:#f1ecf4;color:#4b4458}' +
      '.gt-mf{padding:12px 18px;border-top:1px solid #eee7f1;font-size:12.5px;color:#5b5368}' +
      '.gt-me{padding:18px 0;font-size:14px;color:#5b5368}' +
      '.gt-wr{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483001;display:flex;align-items:center;gap:12px;max-width:min(560px,calc(100vw - 24px));padding:12px 14px 12px 16px;border-radius:14px;background:#7c2d12;color:#fff;font:600 14px/1.4 "Noto Sans Georgian",system-ui,Arial,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3)}' +
      '.gt-wr button{flex:0 0 auto;width:36px;height:36px;border:0;border-radius:10px;background:rgba(255,255,255,.18);color:#fff;font-size:18px;cursor:pointer}' +
      '.gt-ex{position:fixed;inset:0;z-index:2147483002;background:rgba(20,14,30,.72);display:flex;align-items:center;justify-content:center;padding:20px;font-family:"Noto Sans Georgian",system-ui,Arial,sans-serif}' +
      '.gt-ex div{max-width:420px;padding:24px;border-radius:18px;background:#fff;color:#1f1a2b;text-align:center;font-size:16px;font-weight:700;line-height:1.5}';
    document.head.appendChild(s);
  }

  // ---- 8-hour login ----
  function expired(msg) {
    if (gone) return;
    gone = true;
    css();
    var o = el('div', 'gt-ex');
    o.setAttribute('role', 'alertdialog');
    o.appendChild(el('div', null, msg ? String(msg).replace(/ გთხოვთ, თავიდან შეხვიდეთ\.$/, '') + ' გადადიხარ შესვლის გვერდზე…' : 'სესია დასრულდა. გადადიხარ შესვლის გვერდზე…'));
    document.body.appendChild(o);
    setTimeout(function () { location.href = '/login'; }, 1800);
  }

  function warn(left) {
    var w = document.getElementById('gt-warn');
    if (left > 600000 || left <= 0 || warnHidden) { if (w) w.remove(); return; }
    css();
    var min = Math.max(1, Math.ceil(left / 60000));
    var text = 'დიდი ხანია არაფერი გაგიკეთებია: სესია ' + min + ' წუთში დასრულდება. დააჭირე ნებისმიერ ადგილას, რომ გააგრძელო.';
    if (!w) {
      w = el('div', 'gt-wr'); w.id = 'gt-warn'; w.setAttribute('role', 'status');
      w.appendChild(el('span'));
      var x = el('button', null, '×'); x.type = 'button'; x.setAttribute('aria-label', 'დახურვა');
      x.addEventListener('click', function () { warnHidden = true; w.remove(); });
      w.appendChild(x);
      document.body.appendChild(w);
    }
    w.firstChild.textContent = text;
  }

  function ping(force) {
    if (gone || (!force && !visible())) return;
    lastPing = Date.now();
    var a = acted; acted = false;
    get('/gt/staff/ping' + (a ? '?act=1' : '')).then(function (r) {
      if (r.status === 401) { r.json().then(function (x) { expired(x && x.message); }, function () { expired(); }); return null; }
      return r.ok ? r.json() : null;
    }).then(function (j) {
      if (!j) return;
      expAt = Date.now() + j.expires_in * 1000;
      director = !!j.director;
      if (j.promo) { promoOn = true; promoPlan = j.promo_plan === undefined ? true : !!j.promo_plan; promoConfirm = !!j.promo_confirm; promoWaiting = j.promo_waiting | 0; promoLink(); }
      warn(expAt - Date.now());
      if (director) online(false);
    }).catch(function () {});
  }

  // 2026-12-15: დაჭერა / კლავიატურა / გადახვევა = მოქმედება (კომპიუტერზე 4 საათი უმოქმედობის შემდეგ სესია მთავრდება)
  function act() {
    acted = true;
    if (expAt && expAt - Date.now() < 600000 && Date.now() - lastPing > 5000) ping(true);   // გაფრთხილება ჩანს — მაშინვე განვაახლოთ
  }
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (t) { document.addEventListener(t, act, { passive: true, capture: true }); });

  function tick() {
    if (gone) return;
    if (expAt) {
      var left = expAt - Date.now();
      if (left <= 0) { ping(true); return; } // the server decides; 401 sends the page to the login screen
      warn(left);
    }
    if (visible() && Date.now() - lastPing >= 55000) ping(false);
  }

  // ---- home screen: who is in the panel ----
  function online(force) {
    if (!director || gone) return;
    if (!force && !document.querySelector('.mgh .mgh-h') && !modal) return;
    if (!force && Date.now() - lastOnline < 30000) { render(); return; }
    lastOnline = Date.now();
    get('/gt/staff/online').then(function (r) {
      if (r.status === 403) { director = false; return null; }
      return r.ok ? r.json() : null;
    }).then(function (j) { if (j) { data = j; render(); if (modal) list(); } }).catch(function () {});
  }

  function tile(cls, bg, color, icon, label) {
    var b = el('button', 'gt-on ' + cls);
    b.type = 'button';
    b.style.setProperty('--gbg', bg);
    b.style.setProperty('--gc', color);
    var i = el('span', 'gt-oi', icon); i.setAttribute('aria-hidden', 'true');
    b.appendChild(i);
    b.appendChild(el('span', 'gt-onn', '–'));
    b.appendChild(el('span', 'gt-ol', label));
    b.addEventListener('click', open);
    return b;
  }

  function render() {
    if (!director) return;
    var head = document.querySelector('.mgh .mgh-h');
    if (!head) return;
    css();
    var row = head.parentNode.querySelector('.gt-onl');
    if (!row) {
      row = el('div', 'gt-onl');
      row.appendChild(tile('gt-on-a', '#ede9fe', '#6d28d9', '◉', 'პანელში ახლა'));
      row.appendChild(tile('gt-on-s', '#fce7f3', '#be185d', '⏱', 'შესულია (სესია მოქმედია)'));
      head.parentNode.insertBefore(row, head.nextSibling);
    }
    if (data) {
      row.querySelector('.gt-on-a .gt-onn').textContent = String(data.active);
      row.querySelector('.gt-on-s .gt-onn').textContent = String(data.signed);
    }
  }

  function close() { if (modal) { modal.remove(); modal = null; } }

  function list() {
    if (!modal) return;
    var body = modal.querySelector('.gt-mb');
    body.textContent = '';
    var people = (data && data.people) || [], act = [], idle = [];
    for (var i = 0; i < people.length; i++) (people[i].active ? act : idle).push(people[i]);
    var section = function (title, arr, active) {
      body.appendChild(el('div', 'gt-ms', title + ' · ' + arr.length));
      if (!arr.length) { body.appendChild(el('div', 'gt-me', active ? 'ახლა პანელი არავის აქვს გახსნილი.' : 'სხვა შესული თანამშრომელი არ არის.')); return; }
      for (var k = 0; k < arr.length; k++) {
        var p = arr[k], r = el('div', 'gt-mr'), l = el('div');
        l.appendChild(el('div', 'gt-mn', p.name));
        l.appendChild(el('div', 'gt-mt', 'შევიდა ' + hm(p.login) + (p.expires ? ' · უმოქმედობისას გავა ' + hm(p.expires) : ' · ტელეფონი')));
        r.appendChild(l);
        r.appendChild(el('span', 'gt-mp ' + (active ? 'a' : 'i'), active ? 'აქტიური' : 'ბოლოს ' + hm(p.seen)));
        body.appendChild(r);
      }
    };
    section('ახლა პანელშია', act, true);
    section('შესულია, მაგრამ პანელი დახურული აქვს', idle, false);
  }

  function open() {
    css();
    close();
    modal = el('div', 'gt-ov');
    var m = el('div', 'gt-md');
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'სამართავ პანელში შესული თანამშრომლები');
    var h = el('div', 'gt-mh');
    h.appendChild(el('b', null, 'სამართავ პანელში'));
    var x = el('button', 'gt-mx', '×'); x.type = 'button'; x.setAttribute('aria-label', 'დახურვა'); x.addEventListener('click', close);
    h.appendChild(x);
    m.appendChild(h);
    m.appendChild(el('div', 'gt-mb'));
    m.appendChild(el('div', 'gt-mf', 'კომპიუტერზე 4 საათი უმოქმედობის შემდეგ თანამშრომელი ავტომატურად გადის. ერთდროულად შესვლა შეიძლება 2 ტელეფონზე და 2 კომპიუტერზე. „აქტიური“ — პანელი ბოლო 5 წუთში ეკრანზე ჰქონდა.'));
    modal.appendChild(m);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    document.body.appendChild(modal);
    list();
    x.focus();
    online(true);
  }

  document.addEventListener('keydown', function (e) { if (modal && (e.key === 'Escape' || e.key === 'Esc')) close(); });
  document.addEventListener('visibilitychange', function () { if (visible()) tick(); });

  // the home screen is redrawn by the panel app: put the tiles back when they disappear
  var pend = null;
  try {
    new MutationObserver(function () {
      if (pend || !director) return;
      pend = setTimeout(function () {
        pend = null;
        if (document.querySelector('.mgh .mgh-h') && !document.querySelector('.gt-onl')) { render(); online(false); }
      }, 250);
    }).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}

  // ---- pinned buttons ("გარეთ გამოტანა"): keep only the buttons this account really has in its menu ----
  // Pins are stored per account (localStorage gm_pins + /gm-pins). After a role change, old pins of buttons
  // the account no longer has stayed in the list, so the counter and the home screen showed too many.
  function prunePins() {
    try { if (sessionStorage.getItem('gt_pins_ok')) return; } catch (e) {}
    get('/hr-menu').then(function (r) { return r.ok ? r.text() : ''; }).then(function (html) {
      if (!html) return;
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var links = doc.querySelectorAll('#gm-nav a.gn-i'), keys = {}, n = 0;
      for (var i = 0; i < links.length; i++) {
        var v = links[i].getAttribute('data-v'), k = '';
        if (v) k = 'v:' + v; else { try { k = new URL(links[i].getAttribute('href') || '', location.href).pathname; } catch (e) {} }
        if (k) { keys[k] = 1; n++; }
      }
      if (n < 3) return; // the menu did not load as expected: leave the pins alone
      // the account's saved copy on the server is the source of truth (panel pages keep their own local copies)
      return get('/gm-pins').then(function (r) { return r.ok ? r.json() : null; }).then(function (saved) {
        var list = saved && saved.pins;
        if (!Array.isArray(list)) return;
        // აქციების ღილაკების „გამორთულია“ ჩანაწერი (promo:1 / promo:2) მენიუს ბმული არ არის — არ იშლება, თორემ ღილაკი თავისით ირთვებოდა (2026-12-08)
        var kept = list.filter(function (p) { return p && (keys[p.k] || /^promo:[12]$/.test(p.k)); });
        try { sessionStorage.setItem('gt_pins_ok', '1'); } catch (e) {}
        if (kept.length === list.length) return;
        var t = Date.now();
        try { if (localStorage.getItem('gm_pins') !== null) { localStorage.setItem('gm_pins', JSON.stringify(kept)); localStorage.setItem('gm_pins_t', String(t)); } } catch (e) {}
        try { fetch('/gm-pins', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pins: kept, t: t }) }); } catch (e) {}
        try { if (window.gmPins) window.gmPins(); } catch (e) {}
      });
    }).catch(function () {});
  }
  if (window.top === window) setTimeout(prunePins, 3500);

  /* ინტერფეისის მიხედვით მთავარი გვერდის ღილაკების იერი (მხოლოდ გარეგნობა) */
  function skinCss(){
    var T='html[data-hr-skin]:root:root body .eh-tiles .eh-tile.gm-pin.gm-pin', N=':not([data-st="red"],[data-st="yellow"],[data-st="green"])', c=[];
    function S(k){ return 'html[data-hr-skin="'+k+'"]:root:root body .eh-tiles .eh-tile.gm-pin.gm-pin'; }
    c.push(T+N+'{--gk:var(--accent);--gs:var(--accent-soft);background:color-mix(in srgb,var(--gk) 3%,var(--surface))!important;background-image:none!important;border:1px solid var(--line)!important;border-radius:14px!important;color:var(--fg)!important;box-shadow:0 1px 2px color-mix(in srgb,var(--fg) 8%,transparent)!important;transition:border-color .15s,transform .15s,box-shadow .15s}');
    c.push(T+N+':hover{border-color:var(--gk)!important;transform:translateY(-1px);box-shadow:0 6px 14px color-mix(in srgb,var(--gk) 16%,transparent)!important}');
    c.push(T+N+' .eh-icon{background:var(--gs)!important;background-image:none!important;color:var(--gk)!important;border-radius:12px!important;box-shadow:none!important}');
    c.push(T+N+' .gm-pn{color:var(--muted)!important}');
    c.push(T+'::before{display:none!important}');
    c.push(T+'>span:not(.eh-icon){word-break:normal!important;overflow-wrap:break-word!important;font-size:16px!important;line-height:1.3!important;font-weight:700!important}');
    c.push(T+N+'>span:not(.eh-icon){border-left-color:color-mix(in srgb,var(--gk) 35%,transparent)!important}');
    var V='{grid-template-columns:minmax(0,1fr)!important;justify-items:center!important;text-align:center!important;row-gap:10px!important;padding-top:18px!important}', V2='>span:not(.eh-icon){grid-column:1!important;border-left:0!important;padding-left:0!important;text-align:center!important}', V3=N+' .gm-pn{grid-column:1!important;text-align:center!important}';
    var FLAT='>span:not(.eh-icon){border-left:0!important;padding-left:2px!important}';
    var G=['#5B3FD9','#0E9F97','#EA6A0F','#16A34A','#2563EB','#DB2777','#5B6B82','#B45309','#0891B2'], i;
    for(i=0;i<G.length;i++){ c.push(S('vivid')+'[data-gi="'+i+'"]{--gk:'+G[i]+'}'); c.push(S('colorful')+'[data-gi="'+i+'"]{--gk:'+G[i]+'}'); }
    c.push(S('vivid')+N+'{background:color-mix(in srgb,var(--gk) 7%,var(--surface))!important;border-color:color-mix(in srgb,var(--gk) 30%,var(--surface))!important;border-radius:16px!important}');
    c.push(S('vivid')+N+' .eh-icon{background:var(--gk)!important;color:#fff!important;border-radius:14px!important}');
    c.push(S('vivid')+N+'::before{display:block!important;background:var(--gk)!important}');
    c.push(S('colorful')+N+'{background:var(--surface)!important;border-radius:16px!important}');
    c.push(S('colorful')+N+V); c.push(S('colorful')+N+V2); c.push(S('colorful')+V3);
    c.push(S('colorful')+N+' .eh-icon{background:linear-gradient(135deg,var(--gk),color-mix(in srgb,var(--gk) 55%,#fff))!important;color:#fff!important;border-radius:14px!important;box-shadow:0 6px 12px color-mix(in srgb,var(--gk) 30%,transparent)!important}');
    var R=['#EF4444','#F97316','#CA8A04','#16A34A','#0891B2','#2563EB','#7C3AED'];
    for(i=0;i<R.length;i++) c.push(S('rainbow')+':nth-of-type(7n+'+(i+1)+'){--gk:'+R[i]+'}');
    c.push(S('rainbow')+N+'{background:var(--surface)!important;border-top:4px solid var(--gk)!important;border-radius:14px!important}');
    c.push(S('rainbow')+N+FLAT);
    c.push(S('rainbow')+N+' .eh-icon{background:color-mix(in srgb,var(--gk) 15%,var(--surface))!important;color:var(--gk)!important;border-radius:50%!important}');
    var P=[['#FBE3EC','#B03A6B'],['#E9E1F8','#6347B5'],['#FFF1DC','#A8650B'],['#DFF3E4','#1F7A3D'],['#DDEEFA','#1D5FA6']];
    for(i=0;i<9;i++) c.push(S('pastel-classic')+'[data-gi="'+i+'"]{--gk:'+P[i%5][1]+';--gs:'+P[i%5][0]+'}');
    c.push(S('pastel-classic')+N+'{background:var(--gs)!important;border-color:transparent!important;border-radius:20px!important;box-shadow:none!important}');
    c.push(S('pastel-classic')+N+' .eh-icon{background:#fff!important;color:var(--gk)!important;border-radius:50%!important}');
    c.push(S('pastel-classic')+N+V); c.push(S('pastel-classic')+N+V2); c.push(S('pastel-classic')+V3);
    c.push(S('pastel-classic')+N+'>span:not(.eh-icon){color:color-mix(in srgb,var(--gk) 70%,#1d1a26)!important}');
    c.push(S('business')+N+'{grid-template-columns:30px minmax(0,1fr)!important;column-gap:10px!important;padding:12px 14px!important;min-height:60px!important;background:var(--surface)!important;border-radius:4px!important;box-shadow:none!important;border-left:3px solid var(--accent)!important}');
    c.push(S('business')+N+' .eh-icon{background:transparent!important;color:var(--accent)!important;border-radius:0!important;width:30px!important;height:30px!important}');
    c.push(S('business')+N+'>span:not(.eh-icon){border-left:0!important;padding-left:0!important;font-weight:600!important;font-size:14px!important}');
    c.push(S('business')+N+':hover{transform:none!important;background:var(--surface2)!important;box-shadow:none!important}');
    c.push(S('mono')+N+'{background:#fff!important;border:1px solid #cfcfcf!important;border-radius:6px!important;box-shadow:none!important;color:#1a1a1a!important}');
    c.push(S('mono')+N+' .eh-icon{background:#fff!important;color:#1a1a1a!important;border-radius:50%!important;box-shadow:inset 0 0 0 1.5px #1a1a1a!important}');
    c.push(S('mono')+N+FLAT); c.push(S('mono2')+N+'>span:not(.eh-icon){border-left:2px solid #000!important}');
    c.push(S('mono')+N+':hover{border-color:#1a1a1a!important;box-shadow:none!important}');
    c.push(S('mono2')+N+'{background:#fff!important;border:2px solid #000!important;border-radius:0!important;box-shadow:none!important;color:#000!important;font-weight:700}');
    c.push(S('mono2')+N+' .eh-icon{background:#000!important;color:#fff!important;border-radius:0!important}');
    c.push(S('mono2')+N+':hover{background:#000!important;color:#fff!important;box-shadow:none!important}');
    c.push(S('mono2')+N+':hover .eh-icon{background:#fff!important;color:#000!important}');
    c.push(S('mono2')+N+':hover .gm-pn{color:#fff!important}');
    // წითელი: ყველა ინტერფეისში მხოლოდ ფერი იცვლება
    c.push(T+'[data-st="red"]{background:#fdecea!important;background-image:none!important;border-color:#d92d20!important;color:#8f1d14!important;box-shadow:none!important}');
    c.push(T+'[data-st="red"] .eh-icon{background:#d92d20!important;background-image:none!important;color:#fff!important;box-shadow:none!important}');
    c.push(T+'[data-st="red"] .gm-pn{color:#b42318!important}');
    var D='html[data-hr-skin][data-theme="dark"]:root:root body .eh-tiles .eh-tile.gm-pin.gm-pin';
    c.push(D+'[data-st="red"]{background:#3a1512!important;border-color:#f97066!important;color:#ffd9d4!important}');
    c.push(D+'[data-st="red"] .gm-pn{color:#fda29b!important}');
    return c.join('\n');
  }
  function skins(){
    try{
      if(!document.getElementById('gt-skins')){ var s=document.createElement('style'); s.id='gt-skins'; s.textContent=skinCss(); document.head.appendChild(s); }
      // ახლანდელი ოთხკუთხა ღილაკები სიაში თავისი სახელით ჩანს
      if(typeof THEMES!=='undefined'&&THEMES&&THEMES.find){ var t=THEMES.find(function(x){ return x&&x.id==='pastel'; }); if(t&&t.name==='ახალი'){ t.name='ოთხკუთხა ფილები'; t.desc='მოცულობითი ფერადი ოთხკუთხა ღილაკები — დღევანდელი იერი'; } }
    }catch(e){}
  }
  skins(); setTimeout(skins,1500);
  // მართვის სივრცეში „განაცხადები“ ცარიელი რჩებოდა: გვერდს მხოლოდ პირადი ჩანართი აქვს და ის იქ იმალება.
  // თუ ჩანართი აღარ რჩება, ვაჩვენებთ იმას, რაც პირად სივრცეში ჩანს — „წვდომა არ გაქვთ“-ის ნაცვლად.
  function reqFix(){
    try{
      if(typeof V3SUB==='undefined'||typeof S==='undefined'||!V3SUB||!V3SUB.requests||V3SUB.requests.__gt) return;
      var f=V3SUB.requests, g=function(){ var t=f(); if((t&&t.length)||S.workspace!=='admin') return t; var w=S.workspace; try{ S.workspace='personal'; return f(); } finally { S.workspace=w; } };
      g.__gt=1; V3SUB.requests=g;
      if(S.view==='requests'&&typeof render==='function') render();
    }catch(e){}
  }
  reqFix(); setTimeout(reqFix,1500);

  // „აქციების დამგეგმავი“ მენიუში და მთავარ გვერდზე — მხოლოდ მათთვის, ვისაც გვერდის გახსნა შეუძლია
  var promoOn = false, promoObs = null, promoPlan = true, promoConfirm = false, promoWaiting = 0;
  var CONFIRM_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 8 3v6.3c0 4.5-4.6 8-8 9.8-3.7-1.8-8-5.3-8-9.8V5z"></path><path d="m8 11 2.8 2.8 5.6-5.8"></path></svg>';
  var CONFIRM_URL = '/admin/promotions?as=reviewer';
  function confirmText() { return 'აქციების დადასტურება' + (promoWaiting ? ' (' + promoWaiting + ')' : ''); }
  var PROMO_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h8l10 10-7 7L3 10z"></path><circle cx="7.2" cy="7.5" r="1.1"></circle></svg>';
  function promoLink() {
    if (!promoOn) return;
    try {
      var nav = document.getElementById('gm-nav');
      if (nav && !nav.querySelector('[data-gt-promo]')) {
        nav.appendChild((function () { var t = el('div', 'gn-t', 'ფასდაკლებები'); t.setAttribute('data-gt-promo', 't'); return t; })());
        if (promoPlan) {
          var a = document.createElement('a');
          a.className = 'gn-i'; a.href = '/admin/promotions'; a.setAttribute('data-gt-promo', '1');
          a.innerHTML = PROMO_IC; a.appendChild(el('span', 'gn-l', 'აქციების დამგეგმავი'));
          nav.appendChild(a);
        }
        if (promoConfirm) {
          var a2 = document.createElement('a');
          a2.className = 'gn-i'; a2.href = CONFIRM_URL; a2.setAttribute('data-gt-promo', '2');
          a2.innerHTML = CONFIRM_IC; a2.appendChild(el('span', 'gn-l', confirmText()));
          nav.appendChild(a2);
        }
      }
      var navC = nav && nav.querySelector('a[data-gt-promo="2"] .gn-l');
      if (navC && navC.textContent !== confirmText()) navC.textContent = confirmText();
      // მთავარი გვერდის ღილაკები: პირადი და მართვის მთავარი ერთსა და იმავე .eh-tiles ბლოკს იყენებს.
      // gm-hr.js ხელახლა აწყობს ღილაკებს და სათაურებს, ამიტომ ორივე ცალ-ცალკე მოწმდება.
      var tiles = document.querySelector('.eh-tiles');
      if (tiles) {
        if (promoPlan && !tiles.querySelector('button[data-gt-promo="1"]')) {
          var b = el('button', 'eh-tile gm-pin'); b.type = 'button'; b.setAttribute('data-gt-promo', '1'); b.setAttribute('data-gi', '5'); b.style.order = '-1';
          var ic = el('span', 'eh-icon'); ic.innerHTML = PROMO_IC; b.appendChild(ic); b.appendChild(el('span', null, 'აქციების დამგეგმავი'));
          b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); location.href = '/admin/promotions'; }, true);
          tiles.appendChild(b);
        }
        // დამდასტურებლის ღილაკი: დაგეგმილი აქციები აქ მოდის დასადასტურებლად ან შესაცვლელად
        var cb = tiles.querySelector('button[data-gt-promo="2"]');
        if (promoConfirm && !cb) {
          cb = el('button', 'eh-tile gm-pin'); cb.type = 'button'; cb.setAttribute('data-gt-promo', '2'); cb.setAttribute('data-gi', '5'); cb.style.order = '-1';
          var ic2 = el('span', 'eh-icon'); ic2.innerHTML = CONFIRM_IC; cb.appendChild(ic2); cb.appendChild(el('span', null, confirmText()));
          cb.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); location.href = CONFIRM_URL; }, true);
          tiles.appendChild(cb);
        }
        if (cb && cb.lastChild && cb.lastChild.textContent !== confirmText()) cb.lastChild.textContent = confirmText();
        if (tiles.classList.contains('gm-empty')) tiles.classList.remove('gm-empty');
        var grouped = tiles.classList.contains('gm-mt') || !!tiles.querySelector('.gm-gh:not([data-gt-promo])');
        var h = tiles.querySelector('.gm-gh[data-gt-promo]');
        if (grouped && !h) {
          h = el('div', 'gm-gh'); h.setAttribute('data-gt-promo', '1'); h.style.order = '-2'; h.appendChild(el('b', null, 'ფასდაკლებები')); h.appendChild(el('i', null, String((promoPlan ? 1 : 0) + (promoConfirm ? 1 : 0))));
          tiles.appendChild(h);
        }
      }
      if (!promoObs && window.MutationObserver) {
        var pend = false;
        promoObs = new MutationObserver(function () { if (pend) return; pend = true; setTimeout(function () { pend = false; promoLink(); }, 400); });
        promoObs.observe(document.body, { childList: true, subtree: true });
      }
    } catch (e) {}
  }

  // 2026-12-13: შიდა ჩატის ღილაკი „💬 ჩატი · N“ და ხმა ახალ შეტყობინებაზე — პანელის ყველა გვერდზე (ჩატის გვერდის გარდა)
  try {
    if (!window.__gmChatPill && !document.getElementById('gm-chat-pill-js') && !/^\/chat(\/|$)/.test(location.pathname)) {
      var cp = document.createElement('script'); cp.id = 'gm-chat-pill-js'; cp.src = '/gm-chat-pill.js?v=20261215a'; cp.defer = true;
      (document.head || document.documentElement).appendChild(cp);
    }
  } catch (e) {}

  ping(true);
  setInterval(tick, 20000);
  setInterval(function () { if (visible()) online(false); }, 60000);
})();
