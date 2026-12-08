/* ერთიანი გარსი ადმინის გვერდებზე.
   HR-ის გვერდი (gm-hr.js) ინახავს თავის მიმდინარე სახეს — თემის ატრიბუტებს, ფერების ცვლადებს,
   ზედა ზოლს და ქვედა ზოლს (HTML + სტილი) — ბრაუზერის მეხსიერებაში, გასაღებით gm_shell.
   ეს ფაილი მას ადმინის გვერდზე იმავე სახით აღადგენს: იგივე თემა, იგივე ხატულები, იგივე ზოლები
   და იგივე გვერდითი მენიუ (/hr-menu). თუ ჩანაწერი არ არის, გვერდი ძველი სახით რჩება. */
/* ---- მართვის გვერდების საერთო შესწორებები (მუშაობს HR-ის შენახული სახის გარეშეც) ---- */
(function () {
  'use strict';
  if (window.top !== window) return;
  var d = document, path = location.pathname;
  // გვერდები, რომლებსაც საკუთარი სათაური არ აქვთ
  var NAMES = { '/admin/requested-products': 'მოთხოვნადი პროდუქციები', '/admin/settings/ticket_subjects': 'საკითხის სათაურები', '/admin/users/verify': 'მომხმარებლები — დადასტურება' };
  try {
    var st = d.createElement('style');
    st.textContent =
      '@media(max-width:767px){' +
      (/^\/admin\/(settings\/stocks|requested-products)\/?$/.test(path) ? '.page-content .card-body,.page-content .card{overflow-x:auto;-webkit-overflow-scrolling:touch}.page-content .d-flex>*{min-width:0}.page-content span,.page-content .fw-semibold{overflow-wrap:anywhere}' : '') +
      '.page-content .btn,.page-content .form-control,.page-content .form-select,.page-content select.form-control{min-height:40px}' +
      '.page-content .btn.btn-sm,.page-content .btn.btn-xs{min-height:38px;min-width:38px}' +
      '}' +
      '#gm-h{margin:0 0 14px;font-size:20px;font-weight:800}';
    (d.head || d.documentElement).appendChild(st);
  } catch (e) {}
  var DT = [
    [/^Showing (\d[\d,]*) to (\d[\d,]*) of (\d[\d,]*) entries$/, 'ნაჩვენებია $1–$2, სულ $3'],
    [/^Showing 0 to 0 of 0 entries$/, 'ჩანაწერი არ არის'],
    [/\(filtered from (\d[\d,]*) total entries\)/, '(გაფილტრულია $1-დან)'],
    [/^No data available in table$/, 'ჩანაწერი არ არის'], [/^No matching records found$/, 'ვერაფერი მოიძებნა'],
    [/^Previous$/, 'წინა'], [/^Next$/, 'შემდეგი'], [/^Search:$/, 'ძებნა:'], [/^Processing\.\.\.$/, 'მუშავდება…'], [/^Loading\.\.\.$/, 'იტვირთება…']
  ];
  function tr(root) {
    try {
      var w = d.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
      while ((n = w.nextNode())) list.push(n);
      list.forEach(function (n) {
        var t = n.nodeValue, k = t.trim(); if (!k || k.length > 90) return;
        var p = n.parentNode && n.parentNode.closest ? n.parentNode : null;
        if (!p || !p.closest('.dataTables_wrapper,.dataTables_info,.dataTables_paginate,.dataTables_filter,.dataTables_length,.dataTables_empty,.page-content')) return;
        if (k === 'Show' || k === 'entries') { if (p.closest('.dataTables_length')) n.nodeValue = t.replace(k, k === 'Show' ? 'აჩვენე' : 'ჩანაწერი'); return; }
        if (k === 'Edit' && p.closest('a,button')) { n.nodeValue = t.replace('Edit', 'რედაქტირება'); return; }
        for (var i = 0; i < DT.length; i++) if (DT[i][0].test(k)) { n.nodeValue = t.replace(k, k.replace(DT[i][0], DT[i][1])); return; }
      });
    } catch (e) {}
  }
  function fields() {
    try {
      [].forEach.call(d.querySelectorAll('.page-content input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]),.page-content select,.page-content textarea'), function (el) {
        if (el.getAttribute('aria-label') || (el.id && d.querySelector('label[for="' + el.id + '"]')) || el.closest('label')) return;
        var th = el.closest('th'), name = '';
        if (th) name = (th.textContent || '').replace(/\s+/g, ' ').trim();
        if (!name) { var g = el.closest('.form-group,.mb-3,.col,[class*=col-]'); var l = g && g.querySelector('label'); if (l) name = (l.textContent || '').replace(/\s+/g, ' ').trim(); }
        if (!name) name = el.getAttribute('placeholder') || '';
        if (!name && el.closest('.dataTables_filter')) name = 'ძებნა';
        if (name) el.setAttribute('aria-label', name.slice(0, 60));
        if (th && el.tagName === 'INPUT' && !el.getAttribute('placeholder')) el.setAttribute('placeholder', 'ძებნა…');
      });
    } catch (e) {}
  }
  function ready() {
    try {
      var h = d.querySelector('.page-title-box h4, .page-content h4, .page-content h1, .page-content h2');
      var name = NAMES[path] || (h && (h.textContent || '').replace(/\s+/g, ' ').trim()) || '';
      if (NAMES[path] && !d.querySelector('.page-title-box h4') && !d.getElementById('gm-h')) {
        var host = d.querySelector('.page-content .container-fluid') || d.querySelector('.page-content');
        if (host) { var x = d.createElement('h4'); x.id = 'gm-h'; x.textContent = NAMES[path]; host.insertBefore(x, host.firstChild); }
      }
      if (name && /^(CHIDO|GIFTSTORE)?$/.test((d.title || '').trim())) d.title = name.slice(0, 60) + ' · CHIDO';
    } catch (e) {}
    if (path === '/admin/documents') {
      setTimeout(function () { try { [].forEach.call(d.querySelectorAll('.page-content *'), function (e) { if (e.children.length === 0 && e.offsetWidth && parseFloat(getComputedStyle(e).fontSize) < 12) e.style.fontSize = '12px'; }); } catch (e) {} }, 1200);
    }
    var pc = d.querySelector('.page-content') || d.body, t = 0;
    tr(pc); fields();
    try { new MutationObserver(function () { if (t) return; t = setTimeout(function () { t = 0; tr(pc); fields(); }, 150); }).observe(pc, { childList: true, subtree: true, characterData: true }); } catch (e) {}
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', ready); else ready();
})();
(function () {
  'use strict';
  if (window.top !== window) return;
  // საკითხის რეგისტრაცია ყველგან ერთი ფორმით ხდება — HR-ის ფორმით (სამსახურებრივი ჩატი → საკითხის რეგისტრაცია)
  if (/^\/admin\/tickets\/create(_admin)?\/?$/.test(location.pathname)) { try { window.name = 'gmdo:issue-new'; } catch (e) {} location.replace('/hr'); return; }
  var st;
  try { st = JSON.parse(localStorage.getItem('gm_shell') || 'null'); } catch (e) { st = null; }
  if (!st || !st.v) return;
  var d = document, h = d.documentElement, k;
  var wide = window.innerWidth > 860;
  var topHtml = st.tops ? (st.tops[wide ? 'w' : 'n'] || st.tops.n || st.tops.w || '') : '';

  try {
    for (k in st.attrs) h.setAttribute(k, st.attrs[k]);
    for (k in st.vars) h.style.setProperty(k, st.vars[k]);
    h.classList.add('gth', 'employee-persistent-nav', 'gm-shell');
    if (topHtml) h.classList.add('gm-shell-top');
    var s = d.createElement('style');
    s.id = 'gm-shell-css';
    s.textContent = (st.css || '') + '\n#gm-bnav{display:none!important}' +
      'html.gm-shell body{background:var(--bg)!important}' +
      'html.gm-shell #layout-wrapper,html.gm-shell .main-content,html.gm-shell .page-content,html.gm-shell .footer{background:transparent!important}' +
      /* ძველი ზედა ზოლი და ძველი გვერდითი მენიუ ქრება მხოლოდ მაშინ, როცა ახალი ზოლი გვაქვს */
      'html.gm-shell-top #page-topbar,html.gm-shell-top .vertical-menu{display:none!important}' +
      'html.gm-shell-top .main-content{margin-left:0!important}' +
      'html.gm-shell-top .page-content{padding-top:18px!important}' +
      '#gm-top{display:contents}#gm-top>main{display:contents}' +
      '#gm-top .topbar,#gm-top .dtop{position:sticky!important;top:0!important;z-index:1040!important;margin-left:0!important;margin-right:0!important;background:var(--bg,#fbf7f2)}' +
      '#gm-top .topbar{display:flex!important;align-items:center;padding:8px 16px!important;border-bottom:1px solid var(--line,#eae2ec)}' +
      '#gm-top .dtop{padding:16px 24px!important}' +
      'html:root body .tb-mid>.tb-off{opacity:.45!important;box-shadow:none!important;border-style:dashed!important}html:root body .tb-mid>button:focus-visible,html:root body .tb-mid>a:focus-visible,.tb-nb:focus-visible{outline:3px solid color-mix(in srgb,var(--accent,#6d4fd1) 45%,transparent)!important;outline-offset:2px}html:root body .tb-mid>button:active,html:root body .tb-mid>a:active,.tb-nb:active{transform:scale(.96)}@media(min-width:1280px){html:root body .dtop .tb-mid>.tb-call[data-l],html:root body .dtop .tb-mid>.tb-wa[data-l],html:root body .dtop .tb-mid>.tb-chat[data-l]{width:auto!important;display:inline-flex!important;align-items:center;gap:8px;padding:0 14px 0 12px!important;text-decoration:none;font-weight:600;font-size:14px}html:root body .dtop .tb-mid>.tb-call[data-l]::after,html:root body .dtop .tb-mid>.tb-wa[data-l]::after,html:root body .dtop .tb-mid>.tb-chat[data-l]::after{content:attr(data-l);color:var(--fg,#1f1b2d)}}' +
      'html:root body .tb-mid>.tb-menu,html:root body .tb-mid>.tb-call,html:root body .tb-mid>.tb-wa,html:root body .tb-mid>.tb-chat{width:44px!important;height:44px!important;min-width:44px!important;border-radius:14px!important;border:1px solid var(--line,#e6e1ec)!important;background:var(--surface,#fff)!important;box-shadow:0 1px 2px rgba(30,20,60,.05)!important;display:grid!important;place-items:center;padding:0!important;transform:none}html:root body .tb-mid>.tb-menu{color:var(--fg,#1f1b2d)!important}html:root body .tb-mid>.tb-call{color:var(--accent,#6d4fd1)!important}html:root body .tb-mid>.tb-wa{color:#1faa59!important}html:root body .tb-mid>.tb-chat{color:var(--accent,#6d4fd1)!important;position:relative}html:root body .tb-mid>.tb-menu svg,html:root body .tb-mid>.tb-call svg,html:root body .tb-mid>.tb-wa svg,html:root body .tb-mid>.tb-chat svg{width:22px!important;height:22px!important}html:root body .tb-mid>.tb-menu:hover,html:root body .tb-mid>.tb-call:hover,html:root body .tb-mid>.tb-wa:hover,html:root body .tb-mid>.tb-chat:hover{background:var(--accent-soft,#efeaf9)!important}html:root body .tb-mid>.tb-home{width:44px!important;height:44px!important;border-radius:14px!important;box-shadow:none!important}html:root body .tb-mid>.tb-sos{height:44px!important;min-width:58px!important;width:auto!important;padding:0 14px!important;border-radius:14px!important;border:0!important;background:#e5484d!important;color:#fff!important;font-weight:800!important;font-size:14px!important;letter-spacing:.04em;box-shadow:0 4px 12px rgba(229,72,77,.3)!important;margin-left:6px}html:root body .tb-mid>.tb-chat .tb-badge{position:absolute;top:-6px;right:-6px}@media(min-width:1000px){.tb-nb .tb-ni{background:none!important;width:22px!important;height:22px!important;color:inherit!important}.tb-nb{padding:0 14px!important;height:44px;border-radius:14px!important;color:var(--muted,#5f5a72)!important;gap:8px!important}.tb-nb:hover{color:var(--fg,#1f1b2d)!important}.tb-nb.on{background:var(--accent-soft,#efeaf9)!important;color:var(--accent,#6d4fd1)!important}.tb-nb.on::after{display:none!important}.dtop .tb-nav{gap:2px!important;margin-left:10px!important;padding-left:14px!important}html:root body .dtop>.tb-mid{gap:8px!important}}@media(min-width:1000px) and (max-width:1180px){.tb-nb .tb-ni{display:grid!important}.tb-nb{padding:0 10px!important}}@media(max-width:380px){html:root body .tb-mid>.tb-menu,html:root body .tb-mid>.tb-call,html:root body .tb-mid>.tb-wa,html:root body .tb-mid>.tb-chat,html:root body .tb-mid>.tb-home{width:40px!important;height:40px!important;min-width:40px!important}html:root body .tb-mid>.tb-sos{height:40px!important;min-width:50px!important;padding:0 10px!important;margin-left:2px}}' +
      '@media(max-width:999px){html:root body .topbar>.tb-mid{flex:1 1 auto!important;justify-content:flex-start!important;margin:0!important;gap:8px!important;min-width:0}html:root body .topbar .tb-mid>.tb-menu{order:0}html:root body .topbar .tb-mid>.tb-home{display:grid!important;order:1}html:root body .topbar .tb-mid>.tb-sp{display:block!important;order:2;flex:1 1 auto}html:root body .topbar .tb-mid>.tb-call,html:root body .topbar .tb-mid>.tb-wa{order:3}html:root body .topbar .tb-mid>.tb-chat{order:4}html:root body .topbar .tb-mid>.tb-sos{order:5}html:root body .topbar .tb-act{display:none!important}html:root body .topbar:has(.tb-back) .tb-mid>.tb-home{display:none!important}}@media(max-width:380px){html:root body .topbar>.tb-mid{gap:6px!important}}' +
      '@media(max-width:999px){#gm-top .tb-act{display:none!important}}' +
      '.topbar .tb-nav,.topbar .tb-sp{display:none!important}@media(max-width:999px){.tb-nav,.tb-sp{display:none!important}}@media(min-width:1000px){html:root body .dtop>.tb-mid{justify-content:flex-start!important;gap:10px!important;flex:1 1 auto}html:root body .dtop .dtop-r{display:none!important}.dtop .tb-mid>.tb-home{order:-1}.dtop .tb-mid>.tb-menu{order:0}.dtop .tb-nav{order:1;display:flex;align-items:center;gap:4px;margin-left:14px;padding-left:16px;border-left:1px solid var(--line,#e6e1ec);min-width:0}.dtop .tb-sp{order:2;flex:1 1 auto}.dtop .tb-mid>.tb-call,.dtop .tb-mid>.tb-wa{order:3}.dtop .tb-mid>.tb-chat{order:4}.dtop .tb-mid>.tb-sos{order:5}.tb-nb{position:relative;display:flex;align-items:center;gap:9px;border:0;background:none;font:inherit;font-size:15px;font-weight:600;color:var(--fg,#1f1b2d);padding:6px 12px 6px 6px;border-radius:13px;cursor:pointer;white-space:nowrap;min-height:44px}.tb-nb span{max-width:none!important}.tb-nb .tb-ni{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:var(--accent-soft,#efeaf9);color:var(--accent,#6d4fd1);flex:0 0 auto}.tb-nb .tb-ni svg{width:20px;height:20px}.tb-nb:hover{background:var(--accent-soft,#efeaf9)}.tb-nb.on{color:var(--accent,#6d4fd1);font-weight:800}.tb-nb.on::after{content:"";position:absolute;left:8px;right:8px;bottom:-11px;height:3px;border-radius:3px;background:var(--accent,#6d4fd1)}}@media(min-width:1000px) and (max-width:1180px){.tb-nb .tb-ni{display:none}.tb-nb{padding:6px 10px}}' +
      '@media(min-width:1000px){html:root body #gm-top .dtop>.tb-mid{justify-content:flex-start!important}}' +
      '@media(min-width:1000px){html:root body .main>.dtop:not(.topbar):not(.employee-home){max-width:none!important;margin-left:0!important;margin-right:0!important}html:root body:has(#gm-drawer) .main>.dtop:not(.topbar):not(.employee-home),html:root body:has(#gm-drawer) #gm-top .dtop:not(.topbar):not(.employee-home){margin-left:-280px!important}}' +
      '@media(min-width:1000px){html:root body #gm-drawer{right:auto!important;width:280px!important}html:root body #gm-drawer .gm-scrim{display:none!important}html:root body #gm-drawer .gm-panel{width:100%!important;box-shadow:none!important}html:root body:has(#gm-drawer){padding-left:280px!important;box-sizing:border-box}}' +
      '.dtop .tb-mid>.tb-home{order:-1}' +
      '.tb-home{width:42px!important;height:42px!important;border:0!important;background:none!important;border-radius:11px!important;overflow:hidden;box-shadow:0 2px 8px rgba(17,24,39,.18)}.tb-home img{display:block;width:100%;height:100%;object-fit:cover}.dtop .dtop-co{display:none!important}.gm-dprof{width:auto!important;flex:0 0 auto!important;padding:0 14px!important;white-space:nowrap;max-width:260px;overflow:hidden;text-overflow:ellipsis;display:block!important;line-height:42px}' +
      '.tb-home{display:grid;place-items:center;border:1px solid var(--line,#eae2ec);cursor:pointer;flex:0 0 auto;width:38px;height:38px;border-radius:12px;background:var(--surface,#fff);color:var(--accent,#6d4fd1);padding:0}.tb-home svg{width:21px;height:21px}.tb-home:active{transform:scale(.92)}.topbar .tb-home{display:none!important}' +
      '#gm-top .dtop{max-width:none!important;width:auto!important;display:flex!important;align-items:center;gap:16px}' +
      '#gm-top .dtop>.tb-mid{flex:1 1 auto;justify-content:space-evenly!important}' +
      '#gm-top .tb-mid{display:flex!important;align-items:center;gap:8px}' +
      '#gm-top .tb-act{display:flex!important;align-items:center;gap:8px;margin-left:auto}' +
      '#gm-top .tb-q,#gm-top .tb-loc,#gm-top .tb-sec-ic{display:none!important}' +
      '#gm-drawer{position:fixed;left:0;right:0;bottom:0;z-index:1050}' +
      '#gm-drawer .gm-scrim{position:absolute;left:0;top:0;right:0;bottom:0;background:rgba(15,23,42,.38)}' +
      '#gm-drawer .gm-panel{position:absolute;left:0;top:0;bottom:0;width:min(330px,84vw);background:#0b1a30;box-shadow:6px 0 28px rgba(0,0,0,.3);animation:gmIn .18s ease-out}' +
      '#gm-drawer iframe{display:block;width:100%;height:100%;border:0;background:#0b1a30}' +
      '@keyframes gmIn{from{transform:translateX(-100%)}to{transform:none}}' +
      /* გვერდის შიგთავსი თემის ფერებით: ბარათები, ცხრილები, ველები, ღილაკები, ბმულები, გვერდების ნომრები */
      'html.gm-shell .page-content,html.gm-shell .page-content p,html.gm-shell .page-content td,html.gm-shell .page-content th,html.gm-shell .page-content label{color:var(--fg)}' +
      'html.gm-shell .page-title-box h4,html.gm-shell .card-title{color:var(--fg)!important}' +
      'html.gm-shell .card,html.gm-shell .modal-content,html.gm-shell .dropdown-menu{background:var(--surface)!important;border:1px solid var(--line)!important;color:var(--fg)!important}' +
      'html.gm-shell .table{color:var(--fg)!important;border-color:var(--line)!important}' +
      'html.gm-shell .table>:not(caption)>*>*{border-color:var(--line)!important;color:inherit}' +
      'html.gm-shell .table thead th{background:var(--surface2)!important;color:var(--fg)!important}' +
      'html.gm-shell .form-control,html.gm-shell .form-select,html.gm-shell .page-content select,html.gm-shell .page-content textarea,html.gm-shell .page-content input:not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]),html.gm-shell .select2-container .select2-selection{background:var(--surface2)!important;color:var(--fg)!important;border-color:var(--line)!important}' +
      'html.gm-shell .form-control:focus,html.gm-shell .form-select:focus{border-color:var(--accent)!important;box-shadow:0 0 0 3px var(--accent-soft)!important}' +
      'html.gm-shell .btn-primary,html.gm-shell .btn-info,html.gm-shell .bg-primary,html.gm-shell .page-item.active .page-link,html.gm-shell .paginate_button.current,html.gm-shell .dt-button{background:var(--accent)!important;border-color:var(--accent)!important;color:var(--accent-fg)!important}' +
      'html.gm-shell .btn-secondary,html.gm-shell .btn-light,html.gm-shell .btn-outline-primary,html.gm-shell .btn-outline-secondary{background:var(--accent-soft)!important;border-color:var(--line)!important;color:var(--accent)!important}' +
      'html.gm-shell .btn-success,html.gm-shell .bg-success{background:var(--ok)!important;border-color:var(--ok)!important;color:#fff!important}' +
      'html.gm-shell .btn-danger,html.gm-shell .bg-danger{background:var(--bad)!important;border-color:var(--bad)!important;color:#fff!important}' +
      'html.gm-shell .btn-warning,html.gm-shell .bg-warning{background:var(--warn-soft)!important;border-color:var(--warn-soft)!important;color:var(--warn)!important}' +
      'html.gm-shell .page-link{background:var(--surface)!important;border-color:var(--line)!important;color:var(--fg)!important}' +
      'html.gm-shell .page-content a:not(.btn):not(.page-link):not(.dropdown-item),html.gm-shell .text-primary{color:var(--accent)!important}' +
      'html.gm-shell .text-muted,html.gm-shell .dataTables_info,html.gm-shell .dataTables_length,html.gm-shell .dataTables_filter{color:var(--muted)!important}' +
      'html.gm-shell .page-content input[type=checkbox],html.gm-shell .page-content input[type=radio]{accent-color:var(--accent)}' +
      'html.gm-shell .footer{color:var(--muted)!important;border-color:var(--line)!important}' +
      '.tb-mid>.tb-prof{display:none}@media(min-width:1000px){html:root body .dtop .tb-mid>.tb-prof{display:flex!important;order:6;margin-left:6px;border:1px solid var(--line,#e6e1ec)!important;background:var(--surface,#fff)!important;color:var(--fg,#1f1b2d)!important;padding:0 14px 0 10px!important;box-shadow:0 1px 2px rgba(30,20,60,.05)}html:root body .dtop .tb-mid>.tb-prof .tb-ni{color:var(--accent,#6d4fd1)!important}html:root body .dtop .tb-mid>.tb-prof .tb-pn{max-width:190px!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}html:root body .dtop .tb-mid>.tb-prof.on{background:var(--accent-soft,#efeaf9)!important;color:var(--accent,#6d4fd1)!important;border-color:transparent!important}html:root body .dtop .tb-mid>.tb-sos{margin-left:2px!important}}@media(min-width:1000px) and (max-width:1180px){html:root body .dtop .tb-mid>.tb-prof .tb-pn{display:none}html:root body .dtop .tb-mid>.tb-prof{padding:0!important;width:44px;justify-content:center}}@media(max-width:999px){html:root body .tb-mid>.tb-prof{display:none!important}}@media(max-width:999px){html:root body .topbar .tb-mid>.tb-home{order:0!important}html:root body .topbar .tb-mid>.tb-menu{order:1!important}}.tb-sh{display:none}@media(min-width:1000px){html:root body .dtop .tb-nav{flex:1 1 auto!important;margin-right:10px;min-width:0}html:root body .dtop .tb-sp{display:none!important}html:root body .dtop .tb-nav>.tb-nb{flex:1 1 auto;justify-content:flex-start;min-width:0;border:1px solid var(--line,#e6e1ec)!important;background:var(--surface,#fff)!important;color:var(--fg,#1f1b2d)!important;cursor:text;box-shadow:0 1px 2px rgba(30,20,60,.05)}html:root body .dtop .tb-nav>.tb-nb:hover{border-color:var(--accent,#6d4fd1)!important}html:root body .dtop .tb-nav>.tb-nb.on{background:var(--surface,#fff)!important;border-color:var(--accent,#6d4fd1)!important;color:var(--fg,#1f1b2d)!important}html:root body .dtop .tb-nav>.tb-nb .tb-ni{color:var(--muted,#7a7386)!important}html:root body .dtop .tb-nav>.tb-nb .tb-sl{font-weight:700}html:root body .dtop .tb-nav>.tb-nb .tb-sh{display:inline;max-width:none!important;color:var(--muted,#8b86a0);font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1 1 auto;text-align:left}}@media(min-width:1000px) and (max-width:1180px){html:root body .dtop .tb-nav>.tb-nb .tb-sh{display:none}}html:root body #gm-top#gm-top .tb-act,html:root body #gm-top#gm-top .tb-act>*,html:root body .main#main .topbar .tb-act,html:root body .topbar.topbar.topbar .tb-act,html:root body .topbar.topbar.topbar .tb-act>*{display:none!important}html:root body nav.bottombar[data-gthb]{display:none!important}html:root body:has(>nav.bottombar[data-gthb]){padding-bottom:0!important}';
    d.head.appendChild(s);
  } catch (e) {}
  window.__gmShell = 1;

  function toHr(name) { try { window.name = name; } catch (e) {} location.href = '/hr'; }

  // გვერდითი მენიუ: იგივე, რაც HR-ში (iframe /hr-menu)
  window.gmClose = function () { var w = d.getElementById('gm-drawer'); if (w) w.remove(); };
  window.gmToggle = function () {
    if (d.getElementById('gm-drawer')) { window.gmClose(); return; }
    var tb = d.querySelector('#gm-top .topbar,#gm-top .dtop');
    var top = tb ? Math.round(tb.getBoundingClientRect().bottom) : 0;
    [].forEach.call(d.querySelectorAll('#gm-top .topbar,#gm-top .dtop'), function (x) { if (x.offsetHeight) top = Math.round(Math.max(x.getBoundingClientRect().bottom, 0)); });
    var nav = d.querySelector('nav.bottombar'), bottom = 0;
    if (nav && getComputedStyle(nav).display !== 'none') bottom = nav.offsetHeight;
    var w = d.createElement('div');
    w.id = 'gm-drawer';
    w.style.top = top + 'px';
    w.style.bottom = bottom + 'px';
    w.innerHTML = '<div class="gm-scrim"></div><div class="gm-panel"><iframe src="/hr-menu" title="მენიუ"></iframe></div>';
    d.body.appendChild(w);
    w.querySelector('.gm-scrim').addEventListener('click', window.gmClose);
  };

  // HR-ის ღილაკების მოქმედებები ადმინის გვერდზე
  var ACT = [
    [/gmToggle\(/, function () { window.gmToggle(); }],
    [/sosOpen\(/, function () { toHr('gmdo:sos'); }],
    [/tbChatGo\(/, function () { toHr('gmdo:chat'); }],
    [/openFn\(/, function () { toHr('gmdo:fn'); }],
    [/tbTestNotice\(/, function () { toHr('gmdo:notice'); }]
  ];
  // უკან: საკითხის გვერდიდან — საკითხების სიაში; სხვაგან — წინა გვერდზე (თუ არ არის — HR-ის მთავარზე)
  var TK = /^\/admin\/tickets\/(show|create|create_admin)(\/|$)/;
  function goBack() {
    if (TK.test(location.pathname)) { location.href = '/admin/tickets'; return; }
    if (location.pathname === '/admin/tickets') { try { window.name = 'gmgo:workchat'; } catch (e) {} location.href = '/hr'; return; }
    if (history.length > 1 && d.referrer && d.referrer.indexOf(location.origin) === 0) history.back(); else location.href = '/hr';
  }
  function backLink() {
    if (d.getElementById('gm-backlink')) return;
    var onT = TK.test(location.pathname), onList = location.pathname === '/admin/tickets';
    if (!onT && !onList) return;
    var host = d.querySelector('.page-content .container-fluid') || d.querySelector('.page-content');
    if (!host) return;
    var b = d.createElement('button');
    b.id = 'gm-backlink'; b.type = 'button';
    b.textContent = onT ? '‹ საკითხების სია' : '‹ სამსახურებრივი ჩატი';
    b.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin:0 0 12px;padding:9px 14px;border:0;border-radius:12px;background:var(--accent-soft,#efeaf9);color:var(--accent,#6d4fd1);font:inherit;font-weight:700;font-size:14px;cursor:pointer';
    b.addEventListener('click', goBack);
    host.insertBefore(b, host.firstChild);
  }
  function wire(root) {
    [].forEach.call(root.querySelectorAll('[onclick],.gm-dprof'), function (b) {
      var code = b.getAttribute('onclick') || '', fn = null, m, i;
      b.removeAttribute('onclick');
      if (b.classList.contains('gm-dprof')) fn = function () { toHr('gmgo:profile'); };
      if (b.classList.contains('tb-back')) fn = goBack;
      for (i = 0; !fn && i < ACT.length; i++) if (ACT[i][0].test(code)) fn = ACT[i][1];
      if (!fn && (m = /go\('([a-zA-Z]+)'\)/.exec(code))) fn = (function (v) { return function () { toHr('gmgo:' + v); }; })(m[1]);
      if (!fn) fn = function () { location.href = '/hr'; };
      if (b.tagName === 'BUTTON') b.type = 'button';
      b.addEventListener('click', function (e) { e.preventDefault(); fn(); });
    });
  }

  // ფონის ერთიანი ფერი: ეს ბლოკები თემის გადამღებავმა სკრიპტმა არ უნდა შეღებოს.
  function flat() {
    [].forEach.call(d.querySelectorAll('#layout-wrapper,.main-content,.page-content,.footer'), function (e) { e.setAttribute('data-gthb', '1'); });
  }

  // „პრობლემა“ ღილაკი მართვის გვერდებზე (2026-12-08): HR-იდან გადმოღებულ ზოლში ის სტილისა და მოქმედების გარეშე ჩნდებოდა.
  // აქ საკუთარი ზომა აქვს და პატარა ფორმას ხსნის — შეტყობინება იგივე გზით მიდის ადმინთან, რაც HR-ში („საკითხები“).
  function bugCss() {
    if (d.getElementById('gm-bug-css')) return;
    var s = d.createElement('style'); s.id = 'gm-bug-css';
    s.textContent =
      'html:root body #gm-top .gm-bug{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;flex:0 0 auto!important;width:auto!important;height:42px!important;min-width:42px!important;padding:0 12px!important;margin:0 4px!important;border:1px solid #e2d9fb!important;border-radius:12px!important;background:#f4f0ff!important;background-image:none!important;color:#5b3fd9!important;font:inherit!important;font-size:13px!important;font-weight:600!important;line-height:1!important;box-shadow:0 2px 8px rgba(90,70,160,.12)!important;cursor:pointer}' +
      'html:root body #gm-top .gm-bug svg{width:18px!important;height:18px!important;flex:0 0 auto}' +
      'html:root body #gm-top .gm-bug span{display:inline!important;font-size:13px!important;color:inherit!important}' +
      '@media(max-width:600px){html:root body #gm-top .gm-bug{width:42px!important;padding:0!important;gap:0!important}html:root body #gm-top .gm-bug span{display:none!important}}' +
      '#gm-bugf{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;background:rgba(20,16,40,.45)}' +
      '#gm-bugf .p{width:100%;max-width:520px;max-height:90vh;overflow:auto;box-sizing:border-box;padding:18px 18px calc(18px + env(safe-area-inset-bottom));border-radius:22px 22px 0 0;background:#fff;color:#1f1b2d;font-family:inherit}' +
      '@media(min-width:700px){#gm-bugf{align-items:center}#gm-bugf .p{border-radius:20px}}' +
      '#gm-bugf h2{margin:0 0 12px;font-size:19px;font-weight:700}#gm-bugf textarea{width:100%;box-sizing:border-box;min-height:110px;border:1px solid #ddd8ea;border-radius:12px;padding:10px 12px;font:inherit;font-size:16px;resize:vertical}' +
      '#gm-bugf .h{font-size:12.5px;color:#7a7590;margin:6px 2px 12px}#gm-bugf .h.bad{color:#dc2626}' +
      '#gm-bugf .s{width:100%;height:50px;border:0;border-radius:14px;background:#6d4ae0;color:#fff;font:inherit;font-size:15.5px;font-weight:700;cursor:pointer}#gm-bugf .s:disabled{opacity:.6}' +
      '#gm-bugf .c{display:block;margin:10px auto 0;border:0;background:none;color:#7a7590;font:inherit;font-size:14px;cursor:pointer;padding:6px 14px}';
    d.head.appendChild(s);
  }
  function bugOpen() {
    var old = d.getElementById('gm-bugf'); if (old) old.remove();
    var o = d.createElement('div'); o.id = 'gm-bugf'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = '<div class="p"><h2>პრობლემის დაფიქსირება</h2><textarea maxlength="3000" aria-label="აღწერე პრობლემა" placeholder="რას აკეთებდით და რა მოხდა?"></textarea>' +
      '<div class="h">გვერდის მისამართი და მოწყობილობა თავისით დაერთვება.</div><button type="button" class="s">ადმინთან გაგზავნა</button><button type="button" class="c">გაუქმება</button></div>';
    function close() { o.remove(); }
    o.addEventListener('click', function (e) { if (e.target === o) close(); });
    o.querySelector('.c').addEventListener('click', close);
    var ta = o.querySelector('textarea'), h = o.querySelector('.h'), btn = o.querySelector('.s');
    btn.addEventListener('click', function () {
      var t = ta.value.trim();
      if (t.length < 3) { h.className = 'h bad'; h.textContent = 'აღწერა აუცილებელია: რას აკეთებდით და რა მოხდა?'; ta.focus(); return; }
      btn.disabled = true; btn.textContent = 'იგზავნება…';
      var p = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; };
      var msg = (t + '\n\n— დამატებული ინფორმაცია —\nგვერდი: ' + (d.title || '') + '\nმისამართი: ' + location.href + '\nდრო: ' + z(p.getDate()) + '.' + z(p.getMonth() + 1) + '.' + p.getFullYear() + ', ' + z(p.getHours()) + ':' + z(p.getMinutes()) +
        '\nმოწყობილობა: ' + navigator.userAgent + '\nეკრანი: ' + innerWidth + '×' + innerHeight).slice(0, 4900);
      var hd = { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' };
      var x = (d.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/) || [])[1]; if (x) hd['X-XSRF-TOKEN'] = decodeURIComponent(x);
      var mt = d.querySelector('meta[name="csrf-token"]'); if (mt) hd['X-CSRF-TOKEN'] = mt.getAttribute('content');
      fetch('/gm-tickets/create', { method: 'POST', credentials: 'same-origin', headers: hd, body: JSON.stringify({ message: msg, type: 'პრობლემის დაფიქსირება', urgent: false, image: null }) })
        .then(function (r) { if (!r.ok) throw r.status; return r.json(); })
        .then(function (j) { o.querySelector('.p').innerHTML = '<h2>გაიგზავნა' + (j && j.id ? ' · №' + j.id : '') + '</h2><p style="margin:0 0 14px;color:#5f5a73">ადმინი მიიღებს შეტყობინებას. პასუხს „საკითხებში“ ნახავთ.</p><button type="button" class="s">დახურვა</button>'; o.querySelector('.s').addEventListener('click', close); })
        .catch(function () { btn.disabled = false; btn.textContent = 'ადმინთან გაგზავნა'; h.className = 'h bad'; h.textContent = 'ვერ გაიგზავნა — სცადეთ ხელახლა.'; });
    });
    d.body.appendChild(o);
    try { ta.focus(); } catch (e) {}
  }
  function bugWire(root) {
    var bs = root.querySelectorAll('.gm-bug'); if (!bs.length) return;
    bugCss();
    [].forEach.call(bs, function (b) {
      var c = b.cloneNode(true); b.parentNode.replaceChild(c, b);
      c.type = 'button'; c.removeAttribute('style');
      c.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); bugOpen(); });
    });
  }
  function build() {
    flat();
    backLink();
    if (topHtml && !d.getElementById('gm-top')) {
      var t = d.createElement('div');
      t.id = 'gm-top';
      t.className = 'shell ws-personal';
      t.innerHTML = '<main class="main">' + topHtml + '</main>';
      [].forEach.call(t.querySelectorAll('*'), function (e) { e.setAttribute('data-gthb', '1'); });
      [].forEach.call(t.querySelectorAll('.tb-nb.on'), function (e) { e.classList.remove('on'); });   // მართვის გვერდზე HR-ის პუნქტი მონიშნული არ უნდა იყოს
      // „უკან“ ღილაკი ყველა მართვის გვერდზე: HR-იდან გადმოღებულ ზოლში ის ან არ იყო, ან დაჭერაზე არაფერს აკეთებდა.
      [].forEach.call(t.querySelectorAll('.tb-back,#gm-bk'), function (e) { e.remove(); });
      [].forEach.call(t.querySelectorAll('[data-gm-hid]'), function (e) { e.style.display = ''; e.removeAttribute('data-gm-hid'); });
      var gbar = t.querySelector('.topbar') || t.querySelector('.dtop');
      if (gbar) {
        var gbk = d.createElement('button');
        gbk.type = 'button'; gbk.id = 'gm-bk'; gbk.setAttribute('aria-label', 'უკან'); gbk.setAttribute('data-gthb', '1');
        gbk.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg><span>უკან</span>';
        gbk.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;gap:3px;flex:0 0 auto;min-width:42px;height:42px;padding:0 10px 0 8px;margin:0 4px;border:0;border-radius:12px;background:var(--accent-soft,#efeaf9);color:var(--accent,#6d4fd1);font:inherit;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap';
        gbk.firstChild.style.cssText = 'width:18px;height:18px';
        if (window.innerWidth <= 430) gbk.lastChild.style.display = 'none';
        gbk.addEventListener('click', function (e) { e.preventDefault(); goBack(); });
        // ვიწრო ეკრანზე ლოგოს ადგილს იკავებს (მთავარი ქვედა ზოლშიც არის), თორემ ზოლი ეკრანში არ ეტევა
        var ghm = gbar.querySelector('.tb-home');
        if (ghm && window.innerWidth <= 430) ghm.style.setProperty('display', 'none', 'important');
        var gbg = gbar.querySelector('.burger');
        gbar.insertBefore(gbk, gbg ? gbg.nextSibling : gbar.firstChild);
      }
      wire(t);
      bugWire(t);
      d.body.insertBefore(t, d.body.firstChild);
    }
    if (st.bar && !d.querySelector('nav.bottombar')) {
      var w = d.createElement('div');
      w.innerHTML = st.bar;
      var n = w.firstElementChild;
      if (n) {
        [].forEach.call(n.querySelectorAll('button'), function (b) {
          b.classList.remove('active');
          b.setAttribute('aria-current', 'false');
        });
        wire(n);
        n.setAttribute('data-gthb', '1');
        d.body.appendChild(n);
      }
    }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', build); else build();

  // HR-ში ინტერფეისის შეცვლისას ღია ადმინის გვერდიც მაშინვე იღებს ახალ სახეს.
  window.addEventListener('storage', function (e) {
    if (e.key !== 'gm_shell' || !e.newValue) return;
    try {
      var nv = JSON.parse(e.newValue);
      if (JSON.stringify(nv.attrs) !== JSON.stringify(st.attrs) || JSON.stringify(nv.vars) !== JSON.stringify(st.vars)) location.reload();
    } catch (x) {}
  });
})();

;(function(){try{if(!document.querySelector('script[data-gm-search]')){var s=document.createElement('script');s.src='/gm-search.js?v=5';s.async=true;s.setAttribute('data-gm-search','1');document.head.appendChild(s)}}catch(e){}})();
