/* შეკვეთის აგროვების გვერდი (/admin/orders/edit/{id}), 2026-12-10 — სწრაფი მუშაობა:
   1) შენახვის შემდეგ გვერდი თავიდან აღარ იტვირთება: მხოლოდ ნივთების სია ახლდება (gmSoft), ეკრანი ადგილზე რჩება;
   2) რამდენიმე თანამშრომელი ერთად: ყოველ 8 წამში პატარა შემოწმება (/gt/order-sig) — სხვის ცვლილებაზე სია ახლდება და ჩნდება მოკლე შეტყობინება;
   3) სერვერი ხატავს მხოლოდ იმ სიას, რომელიც ამ ეკრანზე ჩანს (ქუქი gm_ov: m — ტელეფონი, d — კომპიუტერი);
   4) განახლებისას (v3) ჯერ იტვირთება მხოლოდ ის ბარათები, სადაც თანამშრომელი დგას (ქუქი gm_pos), დანარჩენი — ფონზე, ეკრანი არ ხტება.
   5) 2026-12-23 (v9): ტელეფონზე სია ახლდება ბარათ-ბარათ. ადრე ყოველ ცვლილებაზე (საკუთარი შენახვა ან კოლეგის შეგროვება) მთელი სია
      თავიდან იხატებოდა — 341-სტრიქონიან შეკვეთაზე სუსტ ტელეფონს ეს ყოველ ჯერზე 1–2 წამით აჩერებდა. ახლა იცვლება მხოლოდ ის ბარათი,
      რომელიც მართლა შეიცვალა; დიდი ცვლილება (პირველი ჩატვირთვა) ნაწილ-ნაწილ ჩაიდგმება, რომ შეხებაზე პასუხი არ გაჩერდეს. */
(function () {
  'use strict';
  var mm = /^\/admin\/orders\/edit\/(\d+)/.exec(location.pathname);
  if (!mm || window.__gmOrdLive) return;
  window.__gmOrdLive = 1;
  var ID = mm[1], d = document;

  // 2026-12-25 (Claude): ტელეფონზე „პარამეტრების“ გახსნისას სია დამალულია; მაშინ რეჟიმს არ ვცვლით, თორემ ეკრანის მოძრაობაზე (resize) გვერდი თავიდან იტვირთებოდა და „პარამეტრები“ იხურებოდა
  function mode() { if (d.documentElement.classList.contains('oe-pop')) return ck() || 'm'; var m = d.querySelector('.mobile-orders'); return m && getComputedStyle(m).display !== 'none' ? 'm' : 'd'; }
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
  st.textContent = '#gm-live-t{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:100000;max-width:92vw;background:#1f1a33;color:#fff;border-radius:14px;padding:10px 16px;font:600 14px/1.4 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);opacity:0;transition:opacity .2s;pointer-events:none}#gm-live-t.on{opacity:.96}'
    /* 2026-12-23 (v9): ეკრანს გარეთ მყოფი ბარათები არ იხატება, სანამ ახლოს არ მოვა — გრძელ სიაზე ტელეფონი ნაკლებს მუშაობს. 260px — ბარათის საშუალო სიმაღლე */
    + '.mobile-orders>.order-card-new{content-visibility:auto;contain-intrinsic-size:auto 260px}';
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
  // ---- 2026-12-23 (v9): ტელეფონის სია ბარათ-ბარათ ----
  // სერვერის პასუხიდან ბარათები ამოიჭრება ტექსტად (გვერდის თავიდან აწყობის გარეშე) და ედრება წინა პასუხს.
  // თუ რამე ისე არ არის, როგორც მოსალოდნელია — მუშაობს ძველი გზა (მთელი სიის ჩანაცვლება).
  var RE_CARD = /<div data-cat="[^"]*" data-gm-i="(\d+)" data-gm-d="(\d+)" data-gm-l="(todo|done)"/g;
  var SRC = {}, TT = {}, DIRTY = {}, tpl = d.createElement('template');
  function nrm(h) { return h.replace(/ data-gm-i="\d+"/, ''); }
  function cardEnd(html, a) {
    var re = /<(\/?)div\b/g, m, depth = 0; re.lastIndex = a;
    while ((m = re.exec(html))) { depth += m[1] ? -1 : 1; if (depth === 0) { var e = html.indexOf('>', m.index); return e < 0 ? -1 : e + 1; } }
    return -1;
  }
  function cut(html) {
    var st = [], m, k, c, e, n = 0, p = -1, seen = {}, sawDone = false, out = { todo: [], done: [], tp: null, ts: null };
    RE_CARD.lastIndex = 0;
    while ((m = RE_CARD.exec(html))) st.push({ a: m.index, i: m[1], d: m[2], l: m[3] });
    while ((p = html.indexOf('data-gm-l="', p + 1)) !== -1) n++;
    if (!st.length || n !== st.length) return null;
    for (k = 0; k < st.length; k++) {
      c = st[k];
      if (c.l === 'done') sawDone = true; else if (sawDone) return null;
      if (k + 1 < st.length && st[k + 1].l === c.l) e = st[k + 1].a; else { e = cardEnd(html, c.a); if (e < 0) return null; }
      c.key = c.l + ':' + c.d; if (seen[c.key]) return null; seen[c.key] = 1;
      c.h = html.slice(c.a, e).replace(/\s+$/, ''); c.e = e;
      out[c.l].push(c);
    }
    if (!out.todo.length || !out.done.length) return null;
    var pre = html.slice(Math.max(0, st[0].a - 3000), st[0].a), lt = out.todo[out.todo.length - 1];
    var m1 = /<div class="section-title pending"[^>]*>([\s\S]*?)<\/div>\s*$/.exec(pre);
    var m2 = /^\s*(?:<!--[\s\S]*?-->\s*)?<div class="section-title success"[^>]*>([\s\S]*?)<\/div>/.exec(html.slice(lt.e, out.done[0].a));
    if (!m1 || !m2 || /<div\b/.test(m1[1]) || /<div\b/.test(m2[1])) return null;
    // სათაურის შემდეგ, პირველ ბარათამდე — მხოლოდ <style> (ერთხელ იხატება შეგროვებულების სიასთან); სხვა რამე მოულოდნელია
    var rest = html.slice(lt.e, out.done[0].a).slice(m2[0].length), g = rest.match(/<style[^>]*>[\s\S]*?<\/style>/g) || [];
    if (rest.replace(/<style[^>]*>[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, '') !== '') return null;
    out.tp = m1[1]; out.ts = m2[1]; out.g = g.join('');
    return out;
  }
  function remember(html) {
    SRC = {}; TT = {}; DIRTY = {};
    try { var nw = cut(html); if (!nw) return; nw.todo.concat(nw.done).forEach(function (c) { SRC[c.key] = nrm(c.h); }); TT.p = nw.tp; TT.s = nw.ts; TT.g = nw.g; } catch (e) { SRC = {}; TT = {}; }
  }
  function mk(c) {
    tpl.innerHTML = c.h;
    var el = tpl.content.firstElementChild;
    if (!el || tpl.content.childElementCount !== 1 || !el.classList.contains('order-card-new') || el.getAttribute('data-gm-d') !== c.d || el.getAttribute('data-gm-l') !== c.l) return null;
    return el;
  }
  function txt(e) { return (e.textContent || '').replace(/\s+/g, ' ').trim(); }
  // ბარათი, რომელსაც თანამშრომელი შეეხო, მომდევნო განახლებაზე ყოველთვის თავიდან იხატება (როგორც ადრე)
  ['click', 'input', 'change'].forEach(function (ev) {
    d.addEventListener(ev, function (e) {
      var c = e.target && e.target.closest && e.target.closest('.mobile-orders .order-card-new[data-gm-d]');
      if (c) DIRTY[c.getAttribute('data-gm-l') + ':' + c.getAttribute('data-gm-d')] = 1;
    }, true);
  });
  // false — ასე ვერ ხერხდება (არაფერი შეცვლილა, იმუშაოს ძველმა გზამ). true — დაიწყო; ბოლოს იძახებს cb(true) ან cb(false).
  function keyed(html, an, cb) {
    var a = d.querySelector('.mobile-orders');
    if (!a || mode() !== 'm' || !tpl.content) return false;
    var nw = cut(html); if (!nw) return false;
    var tp = null, ts = null, old = {}, k, x, key, cs = a.children, nc = 0;
    for (k = 0; k < cs.length; k++) {
      x = cs[k];
      if (x.classList.contains('order-card-new')) { key = x.getAttribute('data-gm-l') + ':' + x.getAttribute('data-gm-d'); if (old[key]) return false; old[key] = x; nc++; }
      else if (x.classList.contains('section-title')) {
        if (x.classList.contains('pending')) { if (tp) return false; tp = x; } else if (x.classList.contains('success')) { if (ts) return false; ts = x; }
      }
    }
    if (!tp || !ts || !(tp.compareDocumentPosition(ts) & 4) || a.querySelectorAll('.order-card-new').length !== nc) return false;
    var all = nw.todo.concat(nw.done), want = {};
    for (k = 0; k < all.length; k++) want[all[k].key] = 1;
    // აქედან სია იცვლება
    for (key in old) if (!want[key]) { old[key].remove(); delete old[key]; delete SRC[key]; }
    if (TT.p !== nw.tp) { tp.innerHTML = nw.tp; TT.p = nw.tp; }
    if (TT.s !== nw.ts) { ts.innerHTML = nw.ts; TT.s = nw.ts; }
    if (TT.g !== nw.g) {
      var sr = ts.nextElementSibling, sx; while (sr && sr.tagName === 'STYLE') { sx = sr.nextElementSibling; sr.remove(); sr = sx; }
      if (nw.g) { tpl.innerHTML = nw.g; a.insertBefore(tpl.content, ts.nextSibling); }
      TT.g = nw.g;
    }
    function first(l) { for (var q = a.firstElementChild; q; q = q.nextElementSibling) if (q.classList.contains('order-card-new') && q.getAttribute('data-gm-l') === l) return q; return null; }
    function end(l) { if (l === 'todo') return ts; var r = ts.nextElementSibling; while (r && (r.tagName === 'STYLE' || r.tagName === 'SCRIPT')) r = r.nextElementSibling; return r; }
    var li = 0, ci = 0, ref = null, open = false;
    function step() {
      var budget = 24, L, l, c, o, n, el, node;
      try {
        while (li < 2) {
          L = li ? nw.done : nw.todo; l = li ? 'done' : 'todo';
          if (!open) { ref = first(l) || end(l); open = true; ci = 0; }
          while (ci < L.length) {
            c = L[ci]; o = old[c.key]; n = nrm(c.h); node = null;
            if (o && SRC[c.key] === n && !DIRTY[c.key]) node = o;
            else {
              el = mk(c); if (!el) { cb(false); return; }
              if (o && SRC[c.key] === undefined && !DIRTY[c.key] && txt(o) === txt(el)) node = o;
              else { node = el; if (o) { if (ref === o) ref = o.nextElementSibling; o.remove(); } budget--; }
              SRC[c.key] = n; delete DIRTY[c.key];
            }
            if (node.getAttribute('data-gm-i') !== c.i) node.setAttribute('data-gm-i', c.i);
            if (node === ref) ref = ref.nextElementSibling; else a.insertBefore(node, ref);
            old[c.key] = node; ci++;
            if (budget <= 0 && !(li === 1 && ci >= L.length)) { refilter(); if (an) toAnchor(an); setTimeout(step, 0); return; }
          }
          li++; open = false;
        }
      } catch (e) { cb(false); return; }
      cb(true);
    }
    step();
    return true;
  }
  // სიის ჩასმა: ჯერ ბარათ-ბარათ, თუ ვერ — მთლიანად. done(ok): ok=false ნიშნავს, რომ პასუხი გვერდი არ არის.
  function put(html, an, y, done) {
    function fin() {
      refilter();
      if (an) toAnchor(an); else if (y != null && Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
      try { window.dispatchEvent(new Event('scroll')); } catch (e) {}
      done(true);
    }
    function full() {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      if (!doc.querySelector('.mobile-orders') && !doc.querySelector('#orderTable')) { done(false); return; }
      window.__gmPart = null;
      swap('.mobile-orders', doc); swap('#orderTable tbody', doc);
      remember(html);
      fin();
    }
    var ok = false;
    try { ok = keyed(html, an, function (good) { if (good) { window.__gmPart = null; fin(); } else full(); }); } catch (e) { ok = false; }
    if (!ok) full();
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
        put(html, an, y, function (ok) {
          busy = false;
          if (!ok) { location.reload(); return; }
          sig(function (j) { if (j) { lastSig = j.sig; since = j.now; } });
          if (pend) { pend = false; window.gmSoft(); }
        });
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
        if (html.indexOf('mobile-orders') === -1 && html.indexOf('orderTable') === -1) throw 0;
        var ae2 = d.activeElement;
        if (d.querySelector('.modal.show,.swal2-container') || (ae2 && ae2.closest && ae2.closest('.mobile-orders,#orderTable') && /INPUT|TEXTAREA|SELECT/.test(ae2.tagName))) { busy = false; setTimeout(function () { fill(n + 1); }, 500); return; }
        put(html, anchor(), null, function (ok) {
          busy = false;
          if (!ok) { if (n < 2) setTimeout(function () { fill(n + 1); }, 1500); else location.replace(location.pathname + (location.search ? location.search + '&' : '?') + 'gmfull=1'); return; }
          if (pend) { pend = false; window.gmSoft(); }
        });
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
