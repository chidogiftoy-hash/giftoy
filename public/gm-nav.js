/* ერთიანი გვერდითი მენიუს ქცევა — admin/partials/nav.blade.php
   მუშაობს ორ ადგილას: HR-ის გამოსაწევ მენიუში (iframe /hr-menu) და ადმინის გვერდებზე. */
(function () {
  'use strict';
  var d = document, nav = d.getElementById('gm-nav');
  if (!nav) return;
  var framed = window.top !== window, P = framed ? window.parent : window;
  var KEY = 'gm_pins', MAX = 6;

  function pins() { try { return JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { return []; } }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
    try { if (P.gmPins) P.gmPins(); } catch (e) {}
  }
  function keyOf(a) { var v = a.getAttribute('data-v'); return v ? 'v:' + v : a.pathname; }
  function closeDrawer() { try { if (framed && P.gmClose) P.gmClose(); } catch (e) {} }

  // HR-ის ხედზე გადასვლა: მენიუდან პირდაპირ, ადმინის გვერდიდან /hr-ის გავლით.
  function openView(v) {
    if (framed) { try { P.go(v); closeDrawer(); return; } catch (e) {} }
    try { window.name = 'gmgo:' + v; } catch (e) {}
    P.location.href = '/hr';
  }

  // მიმდინარე გვერდის მონიშვნა.
  var cur = null;
  try { if (framed) { var pv = P.eval('S.view'); if (pv) cur = 'v:' + pv; } } catch (e) {}
  if (!cur && !framed) cur = location.pathname;
  var items = [].slice.call(nav.querySelectorAll('a.gn-i'));
  items.forEach(function (a) { if (cur && keyOf(a) === cur) a.classList.add('on'); });

  var counter = d.getElementById('gn-n');
  function drawPins() {
    var list = pins();
    items.forEach(function (a) {
      var b = a.querySelector('.gn-p'), on = list.some(function (p) { return p.k === keyOf(a); });
      if (b) { b.textContent = on ? '★' : '☆'; b.classList.toggle('on', on); }
    });
    if (counter) counter.textContent = list.length;
  }
  drawPins();

  nav.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('#gn-edit')) { nav.classList.toggle('gn-pm'); return; }
    var a = t.closest('a.gn-i');
    if (!a) return;

    if (t.closest('.gn-p')) {            // ვარსკვლავი: მთავარ გვერდზე გამოტანა / მოხსნა
      e.preventDefault();
      var list = pins(), k = keyOf(a), i = -1;
      list.forEach(function (p, j) { if (p.k === k) i = j; });
      if (i > -1) list.splice(i, 1);
      else if (list.length < MAX) {
        var v = a.getAttribute('data-v') || '', sv = a.querySelector('svg');
        list.push({ k: k, v: v, h: v ? '' : a.href, t: a.target || '',
                    l: a.querySelector('.gn-l').textContent.trim(), i: sv ? sv.innerHTML : '' });
      } else return;
      save(list); drawPins();
      return;
    }

    var view = a.getAttribute('data-v');
    if (view) { e.preventDefault(); openView(view); return; }
    if (framed && a.target !== '_blank') {   // ჩვეულებრივი ბმული მენიუდან: მთელ ფანჯარაში
      e.preventDefault(); P.location.href = a.href;
    }
  });

  // HR-ში არჩეული ფერთა თემის გადაცემა ადმინის გვერდებისთვის (cookie ghr_tid).
  if (framed) {
    var setTheme = function (id) {
      d.cookie = 'ghr_tid=' + encodeURIComponent(id || '') + ';path=/;max-age=31536000;SameSite=Lax';
    };
    try {
      setTheme(P.curTheme());
      if (!P.__gmw) {
        var orig = P.applyTheme;
        P.applyTheme = function (id) { try { setTheme(id); } catch (e) {} return orig.apply(this, arguments); };
        P.__gmw = 1;
      }
    } catch (e) {}
  }
})();
