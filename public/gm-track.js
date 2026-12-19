/* gm-track.js (Claude, 2026-12-19): ღილაკების სტატისტიკა — ადმინისტრაციისა და თანამშრომლების მხარეს ითვლის,
   რომელ ღილაკს აჭერენ (HR მთავრის ფილები, გვერდითა მენიუ, ზედა ზოლი, გვერდის ღილაკები, ძიება).
   ჩანაწერები ტელეფონში/ბრაუზერში გროვდება და 25 წამში ერთხელ ერთად იგზავნება — გვერდს არ ანელებს.
   „გამოიყენა“ — გახსნის შემდეგ რამე გააკეთა; „შესაძლო შეცდომით“ — 3 წამში სხვაგან გადავიდა ან უკან დაბრუნდა.
   სერვერი მხოლოდ თანამშრომლების ჩანაწერებს იღებს (GmUiStatsController::track). */
(function () {
  'use strict';
  if (window.__gmTrk) return; window.__gmTrk = 1;
  var d = document, LS; try { LS = window.localStorage; LS.getItem('x'); } catch (e) { return; }
  var QK = 'gm_trk_q', PK = 'gm_trk_p', IK = 'gm_trk_i', framed = window.top !== window;
  function now() { return Date.now(); }
  function get(k, def) { try { var v = JSON.parse(LS.getItem(k) || 'null'); return v == null ? def : v; } catch (e) { return def; } }
  function set(k, v) { try { if (v == null) LS.removeItem(k); else LS.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function clean(t) { return String(t || '').replace(/[\u00ad\u200b]/g, '').replace(/\(\s*\d+\s*\)/g, ' ').replace(/(^|\s)\d+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80); }
  function textOf(el) {                       // ტექსტი ნაწილებად — ციფრიანი ნიშნები (მაგ. „5“ ბეჯი) ცალკე რჩება და იშლება
    var out = [], w = d.createTreeWalker(el, 4, null), n;
    while ((n = w.nextNode())) { var x = n.nodeValue.trim(); if (x && !/^[\d\s+·•()]+$/.test(x)) out.push(x); }
    return out[0] || '';
  }
  function labelOf(el) {
    var l = el.querySelector && el.querySelector('.gn-l,.cc-tx,.tb-l');
    var t = l ? textOf(l) : (el.getAttribute('aria-label') || el.getAttribute('title') || textOf(el));
    return clean(t);
  }
  function topWin() { try { return framed ? window.parent : window; } catch (e) { return window; } }
  function viewOf() { try { var w = topWin(); if (w.S && w.S.view) return 'hr:' + String(w.S.view).slice(0, 40); return String(w.location.pathname || '').slice(0, 60); } catch (e) { return ''; } }
  function areaOf(el) {
    if (framed || el.closest('#gm-nav,#side-menu,.vertical-menu,#gm-drawer')) return 'menu';
    if (el.closest('#gm-top,.topbar,.dtop,#page-topbar,#gm-bk')) return 'top';
    if (el.closest('[role=search],[role=listbox],.gm-sr,.gs-res,.gm-search,#gm-search')) return 'search';
    if (viewOf() === 'hr:home') return 'home';
    return 'page';
  }
  function push(ev) { var q = get(QK, []); if (!Array.isArray(q)) q = []; q.push(ev); if (q.length > 300) q = q.slice(-300); set(QK, q); }
  function settle(p, r) { if (!p) return; if (r != null && !(p.r === 1 && r === 0)) p.r = r; delete p.ts; push(p); set(PK, null); }

  d.addEventListener('click', function (e) {
    try {
      var el = e.target && e.target.closest && e.target.closest('a,button,[onclick],[role=button],[role=tab],.gn-i');
      if (!el || el.closest('[data-gm-notrack]')) return;
      if (/^(INPUT|SELECT|TEXTAREA|OPTION)$/.test(el.tagName)) return;
      if (el.closest('.gn-mv,#gn-sort,#gn-edit')) return;        // მენიუს დალაგება / გამოტანა — არ ითვლება
      var a = areaOf(el), l = labelOf(el);
      if (!l || l.length < 2) return;
      var p = get(PK, null), t = now();
      if (p) {
        if (a === 'page' || a === 'search') { p.r = 1; set(PK, p); }          // გახსნის შემდეგ რამე გააკეთა
        else settle(p, (t - p.ts) < 3000 ? 2 : null);                        // სხვაგან წავიდა: 3 წამში — შესაძლო შეცდომით
      }
      var ev = { k: (a + ':' + l).slice(0, 150), a: a, l: l, v: viewOf(), t: t, ts: t, r: 0 };
      if (a === 'page') { ev.r = 1; delete ev.ts; push(ev); }
      else set(PK, ev);
    } catch (x) {}
  }, true);
  function acted() { try { var p = get(PK, null); if (p && p.r !== 1 && now() - p.ts > 300) { p.r = 1; set(PK, p); } } catch (x) {} }
  d.addEventListener('input', acted, true); d.addEventListener('change', acted, true); d.addEventListener('submit', acted, true);

  // ღილაკების სია (რომ „არ გამოიყენება“-ც ჩანდეს): დღეში ერთხელ თითო ადგილისთვის
  function inventory() {
    try {
      var a = framed ? 'menu' : (viewOf() === 'hr:home' ? 'home' : ''), list = [], seen = {};
      var sel = a === 'menu' ? 'a.gn-i' : (a === 'home' ? 'a,button,[onclick],[role=button]' : '');
      if (!a && d.getElementById('gm-nav')) { a = 'menu'; sel = '#gm-nav a.gn-i'; }
      if (!a) return;
      var day = new Date().toISOString().slice(0, 10), done = get(IK, {});
      if (done[a] === day) return;
      [].forEach.call(d.querySelectorAll(sel), function (el) {
        if (el.closest('#gm-top,.topbar,.dtop,#page-topbar,.gn-mv') || el.id === 'gn-edit' || el.id === 'gn-sort') return;
        if (a === 'home' && el.closest('#gm-nav,#gm-drawer')) return;
        if (!(el.offsetWidth || el.offsetHeight) && a === 'home') return;
        var l = labelOf(el); if (!l || l.length < 2 || l.length > 60) return;
        var k = (a + ':' + l).slice(0, 150); if (seen[k]) return; seen[k] = 1;
        list.push({ k: k, a: a, l: l });
      });
      if (!list.length) return;
      var inv = get(IK + '_q', []); if (!Array.isArray(inv)) inv = [];
      set(IK + '_q', inv.concat(list).slice(-300));
      done[a] = day; set(IK, done);
    } catch (x) {}
  }
  setTimeout(inventory, 3000); setInterval(inventory, 15000);

  function flush(beacon) {
    if (framed) return;                                   // იგზავნება მთავარი ფანჯრიდან (მენიუს ჩანაწერებიც იქ გროვდება)
    try {
      var p = get(PK, null);
      if (p && now() - p.ts > 60000) settle(p, null);
      var q = get(QK, []), inv = get(IK + '_q', []);
      if ((!q || !q.length) && (!inv || !inv.length)) return;
      set(QK, []); set(IK + '_q', []);
      var body = JSON.stringify({ e: q || [], i: inv || [] });
      if (beacon && navigator.sendBeacon) { if (navigator.sendBeacon('/gm-ui-track', new Blob([body], { type: 'text/plain' }))) return; }
      fetch('/gm-ui-track', { method: 'POST', credentials: 'same-origin', keepalive: body.length < 60000, headers: { 'Content-Type': 'text/plain' }, body: body })
        .then(function (r) { if (!r.ok && r.status >= 500) throw 0; })
        .catch(function () { var back = get(QK, []); set(QK, (q || []).concat(back || []).slice(-300)); });
    } catch (x) {}
  }
  setInterval(function () { flush(false); }, 25000);
  addEventListener('pagehide', function () { flush(true); });
  d.addEventListener('visibilitychange', function () { if (d.visibilityState === 'hidden') flush(true); });
})();
