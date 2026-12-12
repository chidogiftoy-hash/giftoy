/* შეკვეთის აგროვების გვერდი (/admin/orders/edit/{id}), 2026-12-10 — სწრაფი მუშაობა:
   1) შენახვის შემდეგ გვერდი თავიდან აღარ იტვირთება: მხოლოდ ნივთების სია ახლდება (gmSoft), ეკრანი ადგილზე რჩება;
   2) რამდენიმე თანამშრომელი ერთად: ყოველ 8 წამში პატარა შემოწმება (/gt/order-sig) — სხვის ცვლილებაზე სია ახლდება და ჩნდება მოკლე შეტყობინება;
   3) სერვერი ხატავს მხოლოდ იმ სიას, რომელიც ამ ეკრანზე ჩანს (ქუქი gm_ov: m — ტელეფონი, d — კომპიუტერი);
   4) განახლებისას (v3) ჯერ იტვირთება მხოლოდ ის ბარათები, სადაც თანამშრომელი დგას (ქუქი gm_pos), დანარჩენი — ფონზე, ეკრანი არ ხტება. */
(function () {
  'use strict';
  var mm = /^\/admin\/orders\/edit\/(\d+)/.exec(location.pathname);
  if (!mm || window.__gmOrdLive) return;
  window.__gmOrdLive = 1;
  var ID = mm[1], d = document;

  function mode() { var m = d.querySelector('.mobile-orders'); return m && getComputedStyle(m).display !== 'none' ? 'm' : 'd'; }
  function ck() { var r = /(?:^|;\s*)gm_ov=([md])/.exec(d.cookie); return r ? r[1] : ''; }
  function setCk(v) { d.cookie = 'gm_ov=' + v + '; path=/admin/orders; max-age=31536000; SameSite=Lax'; }
  function hasItems(m) { return m === 'm' ? !!d.querySelector('.mobile-orders .order-card-new') : !!d.querySelector('#orderTable tbody tr'); }
  function fixMode() {
    var m = mode(), c = ck();
    if (c === m) return false;
    setCk(m);
    if (c && !hasItems(m)) { location.reload(); return true; }
    return false;
  }

  var st = d.createElement('style');
  st.textContent = '#gm-live-t{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:100000;max-width:92vw;background:#1f1a33;color:#fff;border-radius:14px;padding:10px 16px;font:600 14px/1.4 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);opacity:0;transition:opacity .2s;pointer-events:none}#gm-live-t.on{opacity:.96}';
  d.head.appendChild(st);
  var tt = 0;
  function toast(txt) {
    var t = d.getElementById('gm-live-t');
    if (!t) { t = d.createElement('div'); t.id = 'gm-live-t'; d.body.appendChild(t); }
    t.textContent = txt; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 3500);
  }

  var lastSig = null, since = 0, busy = false, pend = false, touched = 0;
  ['input', 'keydown', 'touchstart', 'mousedown'].forEach(function (e) { d.addEventListener(e, function () { touched = Date.now(); }, true); });

  // პირველი ხილული ბარათი და მისი მდებარეობა ეკრანზე.
  // 2026-12-12: ბარათს ვიცნობთ ხაზის id-ით (data-gm-d) და სიით (data-gm-l). თუ ეს ბარათი გაქრა (სხვამ შეაგროვა),
  // მის ადგილას დგება მომდევნო ნივთი — ეკრანი არ ხტება.
  function anchor() {
    var cs = d.querySelectorAll('.mobile-orders .order-card-new[data-gm-i]');
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i]; if (!c.offsetParent) continue;
      var r = c.getBoundingClientRect(); if (r.bottom <= 60) continue;
      var nx = [], l = c.getAttribute('data-gm-l');
      for (var k = i + 1; k < cs.length && nx.length < 12; k++) if (cs[k].getAttribute('data-gm-l') === l && cs[k].getAttribute('data-gm-d')) nx.push(cs[k].getAttribute('data-gm-d'));
      // 2026-12-12 (3): ეკრანზე მყოფი ყველა ბარათი. განახლებისას ეკრანი ემაგრება პირველს, რომელიც სიაში დარჩა —
      // ასე ზემოთ მყოფი ნივთის შეგროვება (თუნდაც ეკრანის კიდეზე) ეკრანს აღარ ამოძრავებს.
      var vs = [], H = window.innerHeight || 800;
      for (var j = i; j < cs.length && vs.length < 12; j++) { var e = cs[j]; if (!e.offsetParent) continue; var q = e.getBoundingClientRect(); if (q.top >= H) break; if (e.getAttribute('data-gm-d')) vs.push({ d: e.getAttribute('data-gm-d'), l: e.getAttribute('data-gm-l'), top: q.top }); }
      return { i: c.getAttribute('data-gm-i'), d: c.getAttribute('data-gm-d'), l: l, nx: nx, top: r.top, vs: vs };
    }
    return null;
  }
  // 2026-12-12 (2): ახალი სია ჩადგმისთანავე ედება ძიება, კატეგორია და „შესაგროვებელი/შეგროვებული“ —
  // ადრე ფილტრი 60–150 მწ-ში ედებოდა და ამ დროს ეკრანი ხტებოდა (ძიებისას სხვამ რომ ნივთი დაამატა).
  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function refilter() {
    try { if (window.gmCatApply) window.gmCatApply(); } catch (e) {}
    try {
      var i = d.getElementById('filterInput'), w = i ? norm(i.value) : '';
      if (!w) return; w = w.split(' ');
      var c = d.querySelectorAll('.order-card-new'), k, x, t, on;
      for (k = 0; k < c.length; k++) { x = c[k]; t = x.getAttribute('data-search'); if (t == null) continue; t = norm(t); on = w.every(function (q) { return t.indexOf(q) !== -1; }); x.style.display = on ? '' : 'none'; }
      var r = d.querySelectorAll('#orderTable tbody tr');
      for (k = 0; k < r.length; k++) { x = r[k]; t = norm(x.textContent); on = w.every(function (q) { return t.indexOf(q) !== -1; }); x.style.display = on ? '' : 'none'; }
    } catch (e) {}
  }
  function toAnchor(a) {
    if (!a) return;
    if (a.vs && a.vs.length > 1) {
      // პირველი ბარათი, რომელიც ჯერ კიდევ სიაშია და ეკრანზე ჩანდა — ზუსტად იმავე ადგილზე
      for (var v = 0; v < a.vs.length; v++) {
        var x = a.vs[v], e = d.querySelector('.mobile-orders .order-card-new[data-gm-l="' + x.l + '"][data-gm-d="' + x.d + '"]');
        if (e && e.offsetParent) { var dv = e.getBoundingClientRect().top - x.top; if (Math.abs(dv) > 1) window.scrollTo({ top: window.scrollY + dv, behavior: 'instant' }); return; }
      }
    }
    var c = null, ids = a.d ? [a.d].concat(a.nx || []) : [];
    for (var k = 0; k < ids.length && !c; k++) {
      var e = d.querySelector('.mobile-orders .order-card-new[data-gm-l="' + a.l + '"][data-gm-d="' + ids[k] + '"]');
      if (e && e.offsetParent) c = e;
    }
    if (!c) c = d.querySelector('.mobile-orders .order-card-new[data-gm-i="' + a.i + '"]');
    if (!c) return;
    var dy = c.getBoundingClientRect().top - a.top; if (Math.abs(dy) > 1) window.scrollTo({ top: window.scrollY + dy, behavior: 'instant' }); // საიტზე smooth სქროლია — აქ მყისიერად
  }
  function savePos() {
    var a = anchor(), i = a ? a.i : 1;
    d.cookie = 'gm_pos=' + ID + '.' + i + '; path=/admin/orders; max-age=43200; SameSite=Lax';
    try { sessionStorage.setItem('gm_pos_' + ID, JSON.stringify(a ? { i: a.i, top: a.top } : null)); } catch (e) {}
  }
  function swap(sel, doc) {
    var a = d.querySelector(sel), b = doc.querySelector(sel);
    if (a && b && a.innerHTML !== b.innerHTML) { a.innerHTML = b.innerHTML; return true; }
    return false;
  }
  function sig(cb) {
    fetch('/gt/order-sig/' + ID + (since ? '?since=' + since : ''), { credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { cb(j && j.ok ? j : null); }).catch(function () { cb(null); });
  }

  // სიის განახლება ფონურად. true — დამუშავდა (location.reload აღარ სჭირდება).
  // შენახვის შემდეგ ღია ფანჯარა (მაგ. „პროდუქტის რედაქტირება“) იხურება — ადრე ამას გვერდის თავიდან ჩატვირთვა აკეთებდა
  function closeModals() {
    [].forEach.call(d.querySelectorAll('.modal.show'), function (m) {
      try { if (window.bootstrap && bootstrap.Modal) { bootstrap.Modal.getOrCreateInstance(m).hide(); return; } } catch (e) {}
      try { if (window.jQuery && jQuery.fn.modal) { jQuery(m).modal('hide'); return; } } catch (e) {}
      m.classList.remove('show'); m.style.display = 'none';
    });
    setTimeout(function () {
      if (!d.querySelector('.modal.show')) {
        [].forEach.call(d.querySelectorAll('.modal-backdrop'), function (b) { b.remove(); });
        d.body.classList.remove('modal-open'); d.body.style.removeProperty('overflow'); d.body.style.removeProperty('padding-right');
      }
    }, 400);
  }

  window.gmSoft = function () {
    closeModals();
    if (busy) { pend = true; return true; }
    busy = true;
    var y = window.scrollY, an = anchor();
    fetch(location.href, { credentials: 'same-origin', cache: 'no-store', headers: { 'X-Gm-Soft': '1' } })
      .then(function (r) { if (!r.ok || /\/login/.test(r.url)) throw 0; return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        if (!doc.querySelector('.mobile-orders') && !doc.querySelector('#orderTable')) throw 0;
        window.__gmPart = null;
        swap('.mobile-orders', doc); swap('#orderTable tbody', doc); refilter();
        if (an) toAnchor(an); else if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
        try { window.dispatchEvent(new Event('scroll')); } catch (e) {}
        busy = false;
        sig(function (j) { if (j) { lastSig = j.sig; since = j.now; } });
        if (pend) { pend = false; window.gmSoft(); }
      })
      .catch(function () { busy = false; location.reload(); });
    return true;
  };

  function poll() {
    if (d.hidden || busy) return;
    sig(function (j) {
      if (!j) return;
      if (lastSig === null) { lastSig = j.sig; since = j.now; return; }
      if (j.sig === lastSig) { since = j.now; return; }
      // მომხმარებელი ახლა ამ სიაში მუშაობს (წერს რაოდენობას) ან ფანჯარაა ღია — შემდეგ ჯერზე
      var ae = d.activeElement, inList = ae && ae.closest && ae.closest('.mobile-orders,#orderTable');
      if (inList || Date.now() - touched < 4000 || d.querySelector('.modal.show,.swal2-container')) return;
      var ch = j.changed || [];
      lastSig = j.sig; since = j.now;
      // 2026-12-12: სხვისი ცვლილება ჩუმად აისახება (ნივთი სიიდან ქრება, მრიცხველი კლებულობს) — შეტყობინება აღარ ჩნდება
      window.gmSoft();
    });
  }

  // განახლების შემდეგ: ეკრანი იმ ბარათზე, სადაც თანამშრომელი იდგა; შემდეგ ფონზე ჩაიტვირთება სრული სია
  function fill(n) {
    if (!window.__gmPart) return;
    var ae = d.activeElement, inList = ae && ae.closest && ae.closest('.mobile-orders,#orderTable') && /INPUT|TEXTAREA|SELECT/.test(ae.tagName);
    if (busy || inList || d.querySelector('.modal.show,.swal2-container')) { if (n < 60) setTimeout(function () { fill(n + 1); }, 500); return; }
    busy = true;
    fetch(location.href, { credentials: 'same-origin', cache: 'no-store', headers: { 'X-Gm-Soft': '1' } })
      .then(function (r) { if (!r.ok || /\/login/.test(r.url)) throw 0; return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        if (!doc.querySelector('.mobile-orders') && !doc.querySelector('#orderTable')) throw 0;
        busy = false;
        var ae2 = d.activeElement;
        if (d.querySelector('.modal.show,.swal2-container') || (ae2 && ae2.closest && ae2.closest('.mobile-orders,#orderTable') && /INPUT|TEXTAREA|SELECT/.test(ae2.tagName))) { setTimeout(function () { fill(n + 1); }, 500); return; }
        var an = anchor();
        window.__gmPart = null;
        swap('.mobile-orders', doc); swap('#orderTable tbody', doc); refilter();
        toAnchor(an);
        try { window.dispatchEvent(new Event('scroll')); } catch (e) {}
        if (pend) { pend = false; window.gmSoft(); }
      })
      .catch(function () {
        busy = false;
        if (n < 2) setTimeout(function () { fill(n + 1); }, 1500);
        else location.replace(location.pathname + (location.search ? location.search + '&' : '?') + 'gmfull=1');
      });
  }
  function start() {
    try { history.scrollRestoration = 'manual'; } catch (e) {}
    try { var p0 = JSON.parse(sessionStorage.getItem('gm_pos_' + ID) || 'null'); if (p0 && performance.getEntriesByType('navigation')[0].type === 'reload') toAnchor(p0); } catch (e) {}
    // ახალი გახსნისას ადგილი თავიდან იწყება
    d.cookie = 'gm_pos=' + ID + '.1; path=/admin/orders; max-age=43200; SameSite=Lax';
    // ქუქი იწერება სქროლისას: განახლების მოთხოვნა იგზავნება გვერდის დატოვებამდე. სერვერი მას იყენებს მხოლოდ განახლებისას (Cache-Control)
    var pt = 0; window.addEventListener('scroll', function () { clearTimeout(pt); pt = setTimeout(savePos, 250); }, { passive: true });
    window.addEventListener('pagehide', savePos);
    if (window.__gmPart) requestAnimationFrame(function () { setTimeout(function () { fill(0); }, 0); });
    if (fixMode()) return;
    var rt = 0; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(fixMode, 600); });
    sig(function (j) { if (j) { lastSig = j.sig; since = j.now; } });
    setInterval(poll, 8000);
    d.addEventListener('visibilitychange', function () { if (!d.hidden) poll(); });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})();
