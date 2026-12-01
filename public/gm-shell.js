/* ერთიანი გარსი ადმინის გვერდებზე.
   HR-ის გვერდი (gm-hr.js) ინახავს თავის მიმდინარე სახეს — თემის ატრიბუტებს, ფერების ცვლადებს და
   ქვედა ზოლს (HTML + სტილი) — ბრაუზერის მეხსიერებაში, გასაღებით gm_shell.
   ეს ფაილი მას ადმინის გვერდზე იმავე სახით აღადგენს, ამიტომ თემა და ხატულები ყველგან ერთნაირია. */
(function () {
  'use strict';
  if (window.top !== window) return;
  var st;
  try { st = JSON.parse(localStorage.getItem('gm_shell') || 'null'); } catch (e) { st = null; }
  if (!st || !st.v) return;
  var h = document.documentElement, k;
  try {
    for (k in st.attrs) h.setAttribute(k, st.attrs[k]);
    for (k in st.vars) h.style.setProperty(k, st.vars[k]);
    h.classList.add('gth', 'employee-persistent-nav', 'gm-shell');
    if (st.css) {
      var s = document.createElement('style');
      s.id = 'gm-shell-css';
      s.textContent = st.css + '\n#gm-bnav{display:none!important}' +
        'html.gm-shell body{background:var(--bg)!important}' +
        'html.gm-shell #layout-wrapper,html.gm-shell .main-content,html.gm-shell .page-content,html.gm-shell .footer{background:transparent!important}';
      document.head.appendChild(s);
    }
  } catch (e) {}
  window.__gmShell = 1;

  // ფონის ერთიანი ფერი: ეს ბლოკები თემის გადამღებავმა სკრიპტმა არ უნდა შეღებოს.
  function flat() {
    [].forEach.call(document.querySelectorAll('#layout-wrapper,.main-content,.page-content,.footer'), function (e) { e.setAttribute('data-gthb', '1'); });
  }

  function bar() {
    flat();
    if (!st.bar || document.querySelector('nav.bottombar')) return;
    var w = document.createElement('div');
    w.innerHTML = st.bar;
    var n = w.firstElementChild;
    if (!n) return;
    [].forEach.call(n.querySelectorAll('button'), function (b) {
      var m = /go\('([a-z]+)'\)/.exec(b.getAttribute('onclick') || '');
      b.removeAttribute('onclick');
      b.classList.remove('active');
      b.setAttribute('aria-current', 'false');
      b.type = 'button';
      if (m) b.addEventListener('click', function () {
        try { window.name = 'gmgo:' + m[1]; } catch (e) {}
        location.href = '/hr';
      });
    });
    n.setAttribute('data-gthb', '1');
    document.body.appendChild(n);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bar); else bar();
})();
