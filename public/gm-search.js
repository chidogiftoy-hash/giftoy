/* ძიება პირდაპირ ზედა ველიდან: გვერდები, თანამშრომლები, საკითხები — სხვა გვერდზე გადასვლის გარეშე */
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
      return col.employees.filter(function (e) { return hit((typeof empName === 'function' ? empName(e) : '') + ' ' + (e.phone || '') + ' ' + (e.position || ''), q, g); }).slice(0, 6);
    } catch (e) { return []; }
  }
  function render(q) {
    var my = ++seq, g = geo(q);
    if (!q) { list.innerHTML = '<div class="gs-e">აკრიფე გვერდის, თანამშრომლის ან საკითხის სახელი. ლათინური ასოებითაც შეიძლება.</div>'; rows = []; sel = -1; return; }
    loadMenu().then(function (mn) {
      if (my !== seq) return;
      var pg = mn.filter(function (m) { return hit(m.l + ' ' + m.g, q, g); }).slice(0, 8), pp = people(q, g);
      draw(pg, pp, null);
      var pr = null;
      if (q.length >= 2) {
        var tok = (d.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/) || [])[1];
        fetch('/admin/orders/search_product', {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/x-www-form-urlencoded', 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/json', 'X-XSRF-TOKEN': tok ? decodeURIComponent(tok) : ''}, body: 'list=1&barcode=' + encodeURIComponent(q)})
          .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (my !== seq) return; pr = (j && j.items) || []; draw(pg, pp, lastTk, pr); }).catch(function () {});
      }
      var lastTk = null;
      fetch('/gm-tickets?q=' + encodeURIComponent(q), {credentials: 'same-origin', headers: {Accept: 'application/json'}}).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (my !== seq) return;
        var tk = j && (j.tickets || j.rows || j.items || (Array.isArray(j) ? j : [])) || [];
        lastTk = tk.slice(0, 6); draw(pg, pp, lastTk, pr);
      }).catch(function () { if (my === seq) { lastTk = []; draw(pg, pp, lastTk, pr); } });
    });
  }
  function add(html, fn) { var b = d.createElement('button'); b.type = 'button'; b.className = 'gs-r'; b.innerHTML = html; b.onclick = fn; list.appendChild(b); rows.push(b); }
  function esc(t) { var s = d.createElement('span'); s.textContent = t == null ? '' : String(t); return s.innerHTML; }
  function head(t) { var h = d.createElement('div'); h.className = 'gs-h'; h.textContent = t; list.appendChild(h); }
  function draw(pg, pp, tk, pr) {
    list.innerHTML = ''; rows = []; sel = -1;
    if (pg.length) { head('გვერდები'); pg.forEach(function (m) { add('<i>→</i><span>' + esc(m.l) + '<small>' + esc(m.g || 'მენიუ') + '</small></span>', function () { openPage(m); }); }); }
    if (pp.length) { head('თანამშრომლები'); pp.forEach(function (e) { var n = typeof empName === 'function' ? empName(e) : ''; add('<i>' + esc(n.slice(0, 1)) + '</i><span>' + esc(n) + '<small>' + esc(e.position || '') + '</small></span>', function () { close(); try { window.go('m:employee', e.id); } catch (x) {} }); }); }
    if (tk && tk.length) { head('საკითხები'); tk.forEach(function (t) { var id = t.id, ttl = t.title || t.subject || t.text || ('საკითხი #' + id); add('<i>#</i><span>' + esc(String(ttl).slice(0, 80)) + '<small>#' + esc(id) + (t.statusLabel ? ' · ' + esc(t.statusLabel) : '') + (t.sender ? ' · ' + esc(t.sender) : '') + '</small></span>', function () { close(); if (inHr() && typeof GWC !== 'undefined' && GWC && GWC.issue) { try { window.go('workchat'); setTimeout(function () { try { GWC.issue('issue=t' + id); } catch (x) {} }, 400); return; } catch (x) {} } location.href = '/admin/tickets/' + id; }); }); }
    if (pr && pr.length) { head('პროდუქცია'); pr.slice(0, 6).forEach(function (p) { add('<i>▣</i><span>' + esc(p.title) + '<small>' + esc(p.barcode || '') + '</small></span>', function () { close(); location.href = '/admin/products/my_product_stocks#q=' + encodeURIComponent(p.barcode || p.title || ''); }); }); }
    if (tk === null) { var w = d.createElement('div'); w.className = 'gs-e'; w.textContent = 'საკითხებში ვეძებ…'; list.appendChild(w); }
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
    box.innerHTML = '<div class="gs-top"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/></svg><input type="search" placeholder="ძიება — თანამშრომელი, საკითხი, გვერდი, ფუნქცია…" autocomplete="off" aria-label="ძიება"><button type="button" class="gs-x">Esc</button></div><div class="gs-list"></div>';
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
})();
