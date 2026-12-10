/* ძიება პირდაპირ ზედა ველიდან: გვერდები, თანამშრომლები, საკითხები — სხვა გვერდზე გადასვლის გარეშე.
   v7 (2026-12-10): მონაცემებიც იძებნება — შეკვეთები, მომხმარებლები, ფილიალები, კატეგორიები, დოკუმენტები, კომპანიები,
   ინვოისები, სიახლეები, გვერდები, მოთხოვნადი პროდუქცია, აქციები (/gm-find; თითო ჯგუფი მხოლოდ მას, ვისაც იმ გვერდის უფლება აქვს).
   v6 (2026-12-10): იძებნება გვერდების შიდა სათაურები და ფუნქციებიც (ჩანართები, ბლოკები, ღილაკები) — ჯგუფი „ფუნქციები“.
   გახსნილი გვერდი ძიების დროს პირდაპირ იკითხება; სხვა გვერდების სათაურები გროვდება, როცა გვერდს ვინმე ხსნის, და
   ერთ სიაში ინახება ყველა თანამშრომლისთვის (/gm-fn-index). ჩანს მხოლოდ იმ გვერდებისა, რომლებიც მომხმარებლის მენიუშია.
   არჩევისას გვერდი იხსნება და ნაპოვნი ადგილი მოინიშნება; თვითონ ღილაკს ძიება არ აჭერს. */
(function () {
  if (window.__gmSearch) return; window.__gmSearch = 1;
  var d = document, box = null, inp = null, list = null, menu = null, timer = null, seq = 0, sel = -1, rows = [];
  var css = '#gm-sb{position:fixed;z-index:2147483000;background:#fff;border:1px solid #d9d3e6;border-radius:16px;box-shadow:0 18px 50px rgba(30,20,70,.22);overflow:hidden;font-family:inherit}' +
    '#gm-sb .gs-top{display:flex;align-items:center;gap:10px;padding:0 14px;height:48px;border-bottom:1px solid #eeeaf3}' +
    '#gm-sb .gs-top svg{flex:0 0 auto;width:19px;height:19px;color:#6f6880}' +
    '#gm-sb input{flex:1 1 auto;min-width:0;height:44px;border:0!important;outline:0!important;background:transparent!important;font-size:16px;color:#1f1b2d;box-shadow:none!important;padding:0!important}' +
    '#gm-sb .gs-x{flex:0 0 auto;border:0;background:#f1eef6;color:#4a4560;border-radius:8px;height:28px;padding:0 9px;font-size:12px;font-weight:700;cursor:pointer}' +
    '#gm-sb .gs-list{max-height:min(62vh,520px);overflow:auto;padding:6px}' +
    '#gm-sb .gs-h{padding:10px 10px 4px;font-size:11.5px;font-weight:800;color:#8b86a0;letter-spacing:.03em}' +
    '#gm-sb .gs-r{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:8px 10px;border:0;border-radius:10px;background:transparent;text-align:left;cursor:pointer;color:#1f1b2d;font-size:14.5px;font-weight:600}' +
    '#gm-sb .gs-r small{display:block;font-size:12px;font-weight:500;color:#7a7386;margin-top:1px}' +
    '#gm-sb .gs-r.on,#gm-sb .gs-r:hover{background:#f1eefb}' +
    '#gm-sb .gs-r i{flex:0 0 auto;width:30px;height:30px;border-radius:9px;background:#efeafc;color:#5b45c9;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:13px;font-weight:800}' +
    '#gm-sb .gs-e{padding:18px 12px;color:#7a7386;font-size:14px}' +
    '#gm-sv{position:fixed;inset:0;z-index:2147482999;background:rgba(20,15,40,.18)}';
  function norm(t) { return String(t || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  var LG = {sh:'შ',ch:'ჩ',zh:'ჟ',dz:'ძ',ts:'ც',kh:'ხ',gh:'ღ',a:'ა',b:'ბ',g:'გ',d:'დ',e:'ე',v:'ვ',z:'ზ',t:'თ',i:'ი',k:'კ',l:'ლ',m:'მ',n:'ნ',o:'ო',p:'პ',r:'რ',s:'ს',u:'უ',f:'ფ',q:'ქ',y:'ყ',c:'ც',x:'ხ',j:'ჯ',h:'ჰ',w:'წ'};
  function geo(q) { if (!/[a-z]/.test(q) || /[ა-ჰ]/.test(q)) return null; return q.replace(/sh|ch|zh|dz|ts|kh|gh|[a-z]/g, function (m) { return LG[m] || m; }); }
  function hit(text, q, g) { text = norm(text); var ws = q.split(' '); var ok = ws.every(function (w) { return text.indexOf(w) >= 0; }); if (ok || !g) return ok; return g.split(' ').every(function (w) { return text.indexOf(w) >= 0; }); }
  function loadMenu() {
    if (menu) return Promise.resolve(menu);
    return fetch('/hr-menu', {credentials: 'same-origin'}).then(function (r) { return r.ok ? r.text() : ''; }).then(function (h) {
      var doc = new DOMParser().parseFromString(h, 'text/html'), out = [], grp = '';
      [].forEach.call(doc.querySelectorAll('#gm-nav > *'), function (el) {
        if (el.classList.contains('gn-t')) { grp = el.textContent.trim(); return; }
        if (el.tagName !== 'A') return;
        var l = el.querySelector('.gn-l'); if (!l) return;
        out.push({l: l.textContent.trim(), g: grp, h: el.getAttribute('href'), v: el.getAttribute('data-v') || '', ext: el.getAttribute('data-ext') === '1'});
      });
      menu = out; return out;
    }).catch(function () { menu = []; return menu; });
  }
  function inHr() { try { return typeof window.go === 'function' && typeof S === 'object' && !window.__gmShell; } catch (e) { return false; } }
  function openPage(m) {
    close();
    if (m.v) { if (inHr()) { try { window.go(m.v); return; } catch (e) {} } try { window.name = 'gmgo:' + m.v; } catch (e) {} location.href = '/hr'; return; }
    if (m.ext) { window.open(m.h, '_blank'); return; }
    location.href = m.h;
  }
  function people(q, g) {
    try {
      if (!inHr() || typeof canManage !== 'function' || !canManage() || typeof col === 'undefined' || !col || !col.employees) return [];
      var un = {}; try { (col.units || []).forEach(function (u) { un[u.id] = u.name || u.title || ''; }); } catch (x) {}
      return col.employees.filter(function (e) { return hit((typeof empName === 'function' ? empName(e) : '') + ' ' + (e.phone || '') + ' ' + (e.position || '') + ' ' + (e.pid || '') + ' ' + (e.email || '') + ' ' + (un[e.unitId] || ''), q, g); }).slice(0, 6);
    } catch (e) { return []; }
  }

  /* ---------- გვერდების შიდა სათაურები და ფუნქციები ---------- */
  var FX = null, fxAt = 0, fxBusy = null, fxSent = {}, fxLast = {}, GOK = 'gm_fx_go', CK = 'gm_fx_c2';
  var STOP = {'დახურვა':1,'შენახვა':1,'გაუქმება':1,'კი':1,'არა':1,'უკან':1,'წაშლა':1,'რედაქტირება':1,'დეტალები':1,'ნახვა':1,'სრულად':1,'კარგი':1,'გაგზავნა':1,'დამატება':1,'ძებნა':1,'ძიება':1,'ყველა':1,'შეცვლა':1,'დადასტურება':1,'უარყოფა':1,'გასუფთავება':1,'გახსნა':1,'მეტი':1,'სხვა':1,'დიახ':1,'ok':1,'esc':1,'მენიუ':1,'გასვლა':1,'ფილტრი':1,'აირჩიე':1,'აირჩიეთ':1};
  /* pages made of people's own text (chats, letters, notifications) are never read */
  var NOFX = {workchat:1, chat:1, notifications:1, profile:1, dletter:1, search:1, selfsearch:1};
  var SKIP = 'table,.modal,.modal-backdrop,#gm-sb,#gm-nav,nav,header,footer,.rail,.bnav,.tb-nav,.dtop,.topbar,#side-menu,.vertical-menu,#page-topbar,.toast,.dropdown-menu,[aria-hidden="true"],select,.gs-list,.thread,.msg';
  function pathOf(h) { try { var u = new URL(h, location.href); if (u.origin !== location.origin) return ''; return (u.pathname.replace(/\/+$/, '') || '/') + u.search; } catch (e) { return ''; } }
  function keyOf(m) { if (m.v) return 'v:' + m.v; var p = m.ext ? '' : pathOf(m.h); return p && p !== '/hr' ? 'h:' + p : ''; }
  function curKey(mn) {
    try {
      var i, k;
      if (inHr()) {
        if (!S.emp || S.view === 'employee' || S.modal) return '';
        var v = typeof V3ACTIVE === 'function' ? V3ACTIVE() : S.view; if (!v || NOFX[v]) return '';
        var want = [(S.workspace === 'admin' ? 'm:' : '') + v, v];
        for (k = 0; k < (S.workspace === 'admin' ? 1 : 2); k++) for (i = 0; i < mn.length; i++) if (mn[i].v === want[k]) return 'v:' + mn[i].v;
        return '';
      }
      var full = pathOf(location.href), bare = location.pathname.replace(/\/+$/, '') || '/';
      for (i = 0; i < mn.length; i++) if (keyOf(mn[i]) === 'h:' + full) return 'h:' + full;
      for (i = 0; i < mn.length; i++) if (keyOf(mn[i]) === 'h:' + bare) return 'h:' + bare;
    } catch (e) {}
    return '';
  }
  function rootEl() { return d.querySelector(inHr() ? '.main' : '.page-content') || d.querySelector('main') || (inHr() ? null : d.body); }
  function names() {
    var n = {}; try { if (inHr() && typeof col !== 'undefined' && col && col.employees) col.employees.forEach(function (e) { [e.firstName, e.lastName].forEach(function (x) { x = norm(x); if (x.length > 1) n[x] = 1; }); }); } catch (e) {}
    return n;
  }
  function clean(t) {
    t = String(t || '').replace(/[^ა-ჿa-zA-Z0-9 \-\/().,%+]/g, ' ').replace(/\s+/g, ' ').trim();
    t = t.split(' ').filter(function (w) { return !/^[\d.,:%()+\-\/]*$/.test(w); }).join(' ');
    return t.replace(/^[\s\-.,()\/]+|[\s\-.,(\/]+$/g, '').trim();
  }
  /* the element's text with its child elements' texts kept apart ("2" + "პანელში ახლა", not "2პანელში ახლა") */
  function parts(el, out) { for (var c = el.firstChild; c && out.length < 12; c = c.nextSibling) { if (c.nodeType === 3) { if (c.nodeValue.trim()) out.push(c.nodeValue); } else if (c.nodeType === 1) parts(c, out); } return out; }
  /* returns [{l: label, el: element}] — headings, tabs, tiles and buttons of the open page; no table rows, no people */
  function scan(live) {
    var out = [], seen = {}, root = rootEl(); if (!root) return out;
    var hr = inHr(), nm = hr ? names() : {};
    var els = root.querySelectorAll(hr ? 'h1,h2,h3,h4,button,[role="tab"],summary,.lv-st-l' : 'h1,h2,h3,h4,h5,button,a.btn,[role="tab"],.nav-tabs a,.nav-pills a,summary');
    for (var i = 0, n = Math.min(els.length, 4000); i < n && out.length < 160; i++) {
      var el = els[i], raw = el.textContent; if (!raw || raw.length > 90) continue;
      if (el.firstElementChild) raw = parts(el, []).join(' ');
      if ((raw.match(/\d/g) || []).length > 4) continue;
      var t = clean(raw); if (t.length < 3 || t.length > 44 || /\d/.test(t)) continue;
      if ((t.match(/[ა-ჿ]/g) || []).length < 3) continue;
      var key = t.toLowerCase(); if (seen[key] || STOP[key]) continue;
      var ws = key.split(' '); if (ws.length > 6) continue;
      var hits = 0; for (var w = 0; w < ws.length; w++) if (nm[ws[w]]) hits++;
      if (hits && (ws.length <= 2 || hits >= 2)) continue;
      if (el.closest(SKIP)) continue;
      if (!el.getClientRects().length) continue;
      seen[key] = 1; out.push({l: t, el: live ? el : null});
    }
    return out;
  }
  function fxLoad(force) {
    if (FX && !force && Date.now() - fxAt < 300000) return Promise.resolve(FX);
    if (!FX) { try { var c = JSON.parse(sessionStorage.getItem(CK) || 'null'); if (c && c.p && Date.now() - c.t < 300000) { FX = c.p; fxAt = c.t; return Promise.resolve(FX); } } catch (e) {} }
    if (fxBusy) return fxBusy;
    fxBusy = fetch('/gm-fn-index', {credentials: 'same-origin', headers: {Accept: 'application/json'}}).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      FX = (j && j.pages && typeof j.pages === 'object' && !Array.isArray(j.pages)) ? j.pages : (FX || {}); fxAt = Date.now(); fxBusy = null;
      try { sessionStorage.setItem(CK, JSON.stringify({t: fxAt, p: FX})); } catch (e) {}
      return FX;
    }).catch(function () { fxBusy = null; FX = FX || {}; return FX; });
    return fxBusy;
  }
  function tok() { var t = (d.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/) || [])[1]; return t ? decodeURIComponent(t) : ''; }
  /* the open page teaches the shared list: only labels it does not hold yet are sent */
  function learn() {
    if (d.hidden || box) return;
    loadMenu().then(function (mn) {
      var key = curKey(mn); if (!key) return;
      if (fxLast[key] && Date.now() < fxLast[key]) return; fxLast[key] = Date.now() + 4000;
      return fxLoad().then(function (fx) {
        var have = {}; (fx[key] || []).forEach(function (l) { have[String(l).toLowerCase()] = 1; });
        var sent = fxSent[key] = fxSent[key] || {};
        var fresh = scan(false).map(function (x) { return x.l; }).filter(function (l) { var k = l.toLowerCase(); return !have[k] && !sent[k]; });
        if (!fresh.length) { fxLast[key] = Date.now() + 20000; return; }   /* nothing new here: look again later, not on every repaint */
        fresh = fresh.slice(0, 80); fresh.forEach(function (l) { sent[l.toLowerCase()] = 1; });
        fx[key] = (fx[key] || []).concat(fresh);
        try { sessionStorage.setItem(CK, JSON.stringify({t: fxAt, p: fx})); } catch (e) {}
        fetch('/gm-fn-index', {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json', Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest', 'X-XSRF-TOKEN': tok()}, body: JSON.stringify({key: key, labels: fresh})}).catch(function () {});
      });
    }).catch(function () {});
  }
  function fxFind(q, g, mn, fx) {
    var by = {}, cur = curKey(mn), res = [], live = {};
    mn.forEach(function (m) { var k = keyOf(m); if (k && !by[k]) by[k] = m; });
    if (cur && by[cur]) scan(true).forEach(function (x) { live[x.l.toLowerCase()] = x; });
    function rank(l) { var t = l.toLowerCase(); return t === q || t === g ? 0 : (t.indexOf(q) === 0 || (g && t.indexOf(g) === 0)) ? 1 : 2; }
    Object.keys(by).forEach(function (k) {
      var m = by[k], own = norm(m.l), seen = {}, list = (fx && fx[k]) || [];
      if (k === cur) list = Object.keys(live).map(function (x) { return live[x].l; }).concat(list);
      list.forEach(function (l) {
        var t = String(l).toLowerCase(); if (seen[t] || t === own || !hit(l, q, g)) return; seen[t] = 1;
        res.push({l: String(l), m: m, k: k, here: k === cur, el: k === cur && live[t] ? live[t].el : null, r: rank(String(l)) - (k === cur ? 0.5 : 0)});
      });
    });
    res.sort(function (a, b) { return a.r - b.r || a.l.length - b.l.length; });
    return res.slice(0, 8);
  }
  function flash(el) {
    try {
      if (!d.getElementById('gm-fx-css')) { var st = d.createElement('style'); st.id = 'gm-fx-css'; st.textContent = '@keyframes gmfx{0%,60%{box-shadow:0 0 0 3px #f59e0b,0 0 0 9px rgba(245,158,11,.28)}100%{box-shadow:0 0 0 3px rgba(245,158,11,0),0 0 0 9px rgba(245,158,11,0)}}.gm-fx-hit{animation:gmfx 2.6s ease-out 1;border-radius:10px;position:relative;z-index:1}'; d.head.appendChild(st); }
      el.scrollIntoView({block: 'center', behavior: 'smooth'});
      el.classList.remove('gm-fx-hit'); void el.offsetWidth; el.classList.add('gm-fx-hit');
      setTimeout(function () { try { el.classList.remove('gm-fx-hit'); } catch (e) {} }, 2800);
    } catch (e) {}
  }
  function findEl(label) { var t = String(label).toLowerCase(), all = scan(true); for (var i = 0; i < all.length; i++) if (all[i].l.toLowerCase() === t) return all[i].el; return null; }
  /* after the page opens: the found place is brought into view and marked */
  function pending() {
    var p = null; try { p = JSON.parse(sessionStorage.getItem(GOK) || 'null'); } catch (e) {}
    if (!p || !p.k || !p.l) return;
    if (Date.now() - p.t > 25000) { try { sessionStorage.removeItem(GOK); } catch (e) {} return; }
    var tries = 0;
    (function tick() {
      if (++tries > 60) { try { sessionStorage.removeItem(GOK); } catch (e) {} return; }
      loadMenu().then(function (mn) {
        var el = curKey(mn) === p.k ? findEl(p.l) : null;
        if (el) { try { sessionStorage.removeItem(GOK); } catch (e) {} flash(el); return; }
        setTimeout(tick, 400);
      });
    })();
  }
  function openFx(f) {
    if (f.here) { var el = (f.el && f.el.isConnected) ? f.el : null; close(); el = el || findEl(f.l); if (el) flash(el); return; }
    try { sessionStorage.setItem(GOK, JSON.stringify({k: f.k, l: f.l, t: Date.now()})); } catch (e) {}
    var hr = inHr() && !!f.m.v;
    openPage(f.m);
    if (hr) setTimeout(pending, 350);
  }
  var curFx = [], curFd = [];
  function render(q) {
    var my = ++seq, g = geo(q);
    if (!q) curFx = [];
    curFd = q.length >= 2 ? null : [];
    if (!q) { list.innerHTML = '<div class="gs-e">აკრიფე სახელი, ნომერი ან ტელეფონი: გვერდი, ფუნქცია, თანამშრომელი, მომხმარებელი, შეკვეთა, პროდუქტი, საკითხი, დოკუმენტი, ინვოისი, ფილიალი. ლათინური ასოებითაც შეიძლება.</div>'; rows = []; sel = -1; return; }
    loadMenu().then(function (mn) {
      if (my !== seq) return;
      var pg = mn.filter(function (m) { return hit(m.l + ' ' + m.g, q, g); }).slice(0, 8), pp = people(q, g);
      try { curFx = fxFind(q, g, mn, FX); } catch (e) { curFx = []; }
      fxLoad().then(function (fx) { if (my !== seq) return; var n; try { n = fxFind(q, g, mn, fx); } catch (e) { return; } if (JSON.stringify(n.map(function (x) { return x.k + x.l; })) !== JSON.stringify(curFx.map(function (x) { return x.k + x.l; }))) { curFx = n; draw(pg, pp, lastTk, pr); } }).catch(function () {});
      draw(pg, pp, null);
      var pr = null;
      if (q.length >= 2) {
        var tok = (d.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/) || [])[1];
        fetch('/admin/orders/search_product', {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/x-www-form-urlencoded', 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/json', 'X-XSRF-TOKEN': tok ? decodeURIComponent(tok) : ''}, body: 'list=1&barcode=' + encodeURIComponent(q)})
          .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (my !== seq) return; pr = (j && j.items) || []; draw(pg, pp, lastTk, pr); }).catch(function () {});
      }
      var lastTk = null;
      if (q.length >= 2) setTimeout(function () {
        if (my !== seq) return; /* typed on: this word is not sent to the database at all */
        var xs = (d.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/) || [])[1];
        /* POST: the typed words (names, phone numbers) stay out of addresses and server logs */
        fetch('/gm-find', {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json', Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest', 'X-XSRF-TOKEN': xs ? decodeURIComponent(xs) : ''}, body: JSON.stringify({q: q, g: g || ''})})
          .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (my !== seq) return; curFd = fdClean(j); draw(pg, pp, lastTk, pr); })
          .catch(function () { if (my === seq) { curFd = []; draw(pg, pp, lastTk, pr); } });
      }, 220);
      fetch('/gm-tickets?q=' + encodeURIComponent(q), {credentials: 'same-origin', headers: {Accept: 'application/json'}}).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (my !== seq) return;
        var tk = j && (j.tickets || j.rows || j.items || (Array.isArray(j) ? j : [])) || [];
        lastTk = tk.slice(0, 6); draw(pg, pp, lastTk, pr);
      }).catch(function () { if (my === seq) { lastTk = []; draw(pg, pp, lastTk, pr); } });
    });
  }
  /* server answer -> [{t, items:[{l,s,h}]}]; only same-site addresses are kept */
  function fdClean(j) {
    var out = [];
    try {
      ((j && j.groups) || []).forEach(function (gr) {
        var it = (gr.items || []).filter(function (x) { return x && typeof x.l === 'string' && typeof x.h === 'string' && x.h.charAt(0) === '/' && x.h.charAt(1) !== '/'; }).slice(0, 8);
        if (gr.t && it.length) out.push({t: String(gr.t), items: it});
      });
    } catch (e) {}
    return out.slice(0, 14);
  }
  function add(html, fn) { var b = d.createElement('button'); b.type = 'button'; b.className = 'gs-r'; b.innerHTML = html; b.onclick = fn; list.appendChild(b); rows.push(b); }
  function esc(t) { var s = d.createElement('span'); s.textContent = t == null ? '' : String(t); return s.innerHTML; }
  function head(t) { var h = d.createElement('div'); h.className = 'gs-h'; h.textContent = t; list.appendChild(h); }
  function draw(pg, pp, tk, pr) {
    list.innerHTML = ''; rows = []; sel = -1;
    if (pg.length) { head('გვერდები'); pg.forEach(function (m) { add('<i>→</i><span>' + esc(m.l) + '<small>' + esc(m.g || 'მენიუ') + '</small></span>', function () { openPage(m); }); }); }
    if (curFx.length) { head('ფუნქციები'); curFx.forEach(function (f) { add('<i>ƒ</i><span>' + esc(f.l) + '<small>' + (f.here ? 'ამ გვერდზე · ' : '') + esc(f.m.l) + (f.m.g ? ' · ' + esc(f.m.g) : '') + '</small></span>', function () { openFx(f); }); }); }
    if (pp.length) { head('თანამშრომლები'); pp.forEach(function (e) { var n = typeof empName === 'function' ? empName(e) : ''; add('<i>' + esc(n.slice(0, 1)) + '</i><span>' + esc(n) + '<small>' + esc(e.position || '') + '</small></span>', function () { close(); try { window.go('m:employee', e.id); } catch (x) {} }); }); }
    if (tk && tk.length) { head('საკითხები'); tk.forEach(function (t) { var id = t.id, ttl = t.title || t.subject || t.text || ('საკითხი #' + id); add('<i>#</i><span>' + esc(String(ttl).slice(0, 80)) + '<small>#' + esc(id) + (t.statusLabel ? ' · ' + esc(t.statusLabel) : '') + (t.sender ? ' · ' + esc(t.sender) : '') + '</small></span>', function () { close(); if (inHr() && typeof GWC !== 'undefined' && GWC && GWC.issue) { try { window.go('workchat'); setTimeout(function () { try { GWC.issue('issue=t' + id); } catch (x) {} }, 400); return; } catch (x) {} } location.href = '/admin/tickets/' + id; }); }); }
    if (pr && pr.length) { head('პროდუქცია'); pr.slice(0, 6).forEach(function (p) { add('<i>▣</i><span>' + esc(p.title) + '<small>' + esc(p.barcode || '') + '</small></span>', function () { close(); location.href = '/admin/products/my_product_stocks#q=' + encodeURIComponent(p.barcode || p.title || ''); }); }); }
    (curFd || []).forEach(function (gr) { head(gr.t); gr.items.forEach(function (x) { add('<i>' + esc(gr.t.slice(0, 1)) + '</i><span>' + esc(x.l) + (x.s ? '<small>' + esc(x.s) + '</small>' : '') + '</span>', function () { close(); location.href = x.h; }); }); });
    if (tk === null || curFd === null) { var w = d.createElement('div'); w.className = 'gs-e'; w.textContent = 'ვეძებ…'; list.appendChild(w); }
    else if (!rows.length) { list.innerHTML = '<div class="gs-e">ვერაფერი მოიძებნა. სცადე სხვა სიტყვა.</div>'; }
    if (rows.length) { sel = 0; rows[0].classList.add('on'); }
  }
  function move(n) { if (!rows.length) return; if (rows[sel]) rows[sel].classList.remove('on'); sel = (sel + n + rows.length) % rows.length; rows[sel].classList.add('on'); rows[sel].scrollIntoView({block: 'nearest'}); }
  function close() { seq++; var v = d.getElementById('gm-sv'); if (v) v.remove(); if (box) { box.remove(); box = null; } }
  function open(btn) {
    if (box) { inp.focus(); return; }
    if (!d.getElementById('gm-sb-css')) { var st = d.createElement('style'); st.id = 'gm-sb-css'; st.textContent = css; d.head.appendChild(st); }
    var r = btn.getBoundingClientRect(), vw = window.innerWidth, wide = r.width > 260;
    var left = wide ? r.left : 10, width = wide ? r.width : vw - 20, top = wide ? r.top : Math.max(8, r.bottom + 8);
    var v = d.createElement('div'); v.id = 'gm-sv'; v.onclick = close; d.body.appendChild(v);
    box = d.createElement('div'); box.id = 'gm-sb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'ძიება');
    box.style.left = left + 'px'; box.style.top = top + 'px'; box.style.width = width + 'px';
    box.innerHTML = '<div class="gs-top"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/></svg><input type="search" placeholder="ძიება — გვერდი, ფუნქცია, შეკვეთა, ადამიანი, პროდუქტი, დოკუმენტი…" autocomplete="off" aria-label="ძიება"><button type="button" class="gs-x">Esc</button></div><div class="gs-list"></div>';
    d.body.appendChild(box);
    inp = box.querySelector('input'); list = box.querySelector('.gs-list');
    box.querySelector('.gs-x').onclick = close;
    inp.addEventListener('input', function () { clearTimeout(timer); var q = norm(inp.value); timer = setTimeout(function () { render(q); }, 180); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); if (rows[sel]) rows[sel].click(); }
    });
    render(''); loadMenu(); setTimeout(function () { try { inp.focus(); } catch (e) {} }, 30);
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.tb-nav > .tb-nb');
    if (!b) return;
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    open(b);
  }, true);
  d.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { var b = d.querySelector('.dtop .tb-nav > .tb-nb, .topbar .tb-nav > .tb-nb'); if (b && b.offsetWidth) { e.preventDefault(); open(b); } } });
  window.addEventListener('resize', close);
  /* learning runs quietly: shortly after the page settles, and again when its content changes */
  var lt = null; function soon(ms) { if (lt) return; lt = setTimeout(function () { lt = null; learn(); }, ms); }
  try { new MutationObserver(function () { soon(2500); }).observe(d.body || d.documentElement, {childList: true, subtree: true}); } catch (e) {}
  soon(2500); setTimeout(pending, 600);
})();
