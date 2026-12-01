/* ერთიანი გარსი ადმინის გვერდებზე.
   HR-ის გვერდი (gm-hr.js) ინახავს თავის მიმდინარე სახეს — თემის ატრიბუტებს, ფერების ცვლადებს,
   ზედა ზოლს და ქვედა ზოლს (HTML + სტილი) — ბრაუზერის მეხსიერებაში, გასაღებით gm_shell.
   ეს ფაილი მას ადმინის გვერდზე იმავე სახით აღადგენს: იგივე თემა, იგივე ხატულები, იგივე ზოლები
   და იგივე გვერდითი მენიუ (/hr-menu). თუ ჩანაწერი არ არის, გვერდი ძველი სახით რჩება. */
(function () {
  'use strict';
  if (window.top !== window) return;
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
      '#gm-top .tb-mid{display:flex!important;align-items:center;gap:8px}' +
      '#gm-top .tb-act{display:flex!important;align-items:center;gap:8px;margin-left:auto}' +
      '#gm-top .tb-q,#gm-top .tb-loc,#gm-top .tb-sec-ic{display:none!important}' +
      '#gm-drawer{position:fixed;left:0;right:0;bottom:0;z-index:1050}' +
      '#gm-drawer .gm-scrim{position:absolute;left:0;top:0;right:0;bottom:0;background:rgba(15,23,42,.38)}' +
      '#gm-drawer .gm-panel{position:absolute;left:0;top:0;bottom:0;width:min(330px,84vw);background:#0b1a30;box-shadow:6px 0 28px rgba(0,0,0,.3);animation:gmIn .18s ease-out}' +
      '#gm-drawer iframe{display:block;width:100%;height:100%;border:0;background:#0b1a30}' +
      '@keyframes gmIn{from{transform:translateX(-100%)}to{transform:none}}';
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
  function wire(root) {
    [].forEach.call(root.querySelectorAll('[onclick],.gm-dprof'), function (b) {
      var code = b.getAttribute('onclick') || '', fn = null, m, i;
      b.removeAttribute('onclick');
      if (b.classList.contains('gm-dprof')) fn = function () { toHr('gmgo:profile'); };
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

  function build() {
    flat();
    if (topHtml && !d.getElementById('gm-top')) {
      var t = d.createElement('div');
      t.id = 'gm-top';
      t.className = 'shell ws-personal';
      t.innerHTML = '<main class="main">' + topHtml + '</main>';
      [].forEach.call(t.querySelectorAll('*'), function (e) { e.setAttribute('data-gthb', '1'); });
      wire(t);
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
})();
