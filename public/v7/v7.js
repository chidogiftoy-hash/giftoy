/* 2026-12-15: V7.1 — მცირე დამხმარე. ძველი ფუნქციებს არ ცვლის, მხოლოდ ახალ ღილაკებს აბამს ძველებზე. */
(function () {
  'use strict';
  function cats(e) {
    e.preventDefault();
    var menu = document.getElementById('mobileMenu');
    if (menu && menu.classList.contains('show') && window.bootstrap) { try { bootstrap.Offcanvas.getOrCreateInstance(menu).hide(); } catch (x) {} }
    var wide = window.matchMedia('(min-width: 992px)').matches;
    var b = document.getElementById(wide ? 'aqMegaOpen' : 'mobileCategoriesBtn');
    if (b) setTimeout(function () { b.click(); }, menu && menu.classList.contains('show') ? 250 : 0);
  }
  document.addEventListener('click', function (e) { var a = e.target.closest('[data-v7-cats]'); if (a) cats(e); });
})();

/* მთავარი: ჩანართები, ბარათი, უახლოესი ფილიალი */
(function () {
  'use strict';
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-v7-tab]'); if (!b) return;
    var k = b.getAttribute('data-v7-tab');
    document.querySelectorAll('[data-v7-tab]').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
    document.querySelectorAll('[data-v7-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-v7-panel') !== k; });
  });
  function money(v) { return (Math.round((+v || 0) * 100) / 100).toFixed(2) + ' ₾'; }
  var card = document.querySelector('[data-v7-card]');
  if (card) {
    var num = card.getAttribute('data-v7-card'), svg = card.querySelector('[data-v7-bc]');
    var draw = function () { try { window.JsBarcode(svg, num, { format: 'CODE128', displayValue: false, height: 60, width: 2, margin: 0 }); var W = parseFloat(svg.getAttribute('width')) || 0, H = parseFloat(svg.getAttribute('height')) || 0; if (W && H) { svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('preserveAspectRatio', 'none'); svg.removeAttribute('width'); svg.removeAttribute('height'); } } catch (x) {} };
    if (svg && num) { if (window.JsBarcode) draw(); else { var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/jsbarcode@3.11.4/dist/JsBarcode.all.min.js'; s.onload = draw; document.head.appendChild(s); } }
    fetch('/gt/card', { credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (t) {
      if (!t || !t.auth) return;
      var sp = card.querySelector('[data-v7-spent]'), sv = card.querySelector('[data-v7-saved]');
      if (sp) sp.textContent = money(t.spent); if (sv) sv.textContent = money(t.saved);
      var sh = card.querySelector('[data-v7-share]');
      if (sh && t.share) { sh.hidden = false; sh.addEventListener('click', function () { if (navigator.share) navigator.share({ title: 'Giftoy ფასდაკლების ბარათი', url: t.share }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(t.share); }); }
    }).catch(function () {});
  }
  var near = document.querySelector('[data-v7-branches]');
  if (near) {
    var btn = near.querySelector('[data-v7-near]'), out = near.querySelector('[data-v7-near-t]');
    var list = []; try { list = JSON.parse(near.getAttribute('data-v7-branches')) || []; } catch (x) {}
    var km = function (a, b, c, d) { var R = 6371, r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2); return 2 * R * Math.asin(Math.sqrt(x * x + Math.cos(a * r) * Math.cos(c * r) * y * y)); };
    if (btn) btn.addEventListener('click', function () {
      if (!navigator.geolocation || !list.length) return;
      out.textContent = 'ვეძებ…';
      navigator.geolocation.getCurrentPosition(function (pos) {
        var best = null; list.forEach(function (b) { var k = km(pos.coords.latitude, pos.coords.longitude, b[1], b[2]); if (!best || k < best[1]) best = [b[0], k]; });
        if (!best) return; out.textContent = '';
        var d = best[1] < 1 ? Math.round(best[1] * 1000) + ' მ' : best[1].toFixed(1) + ' კმ';
        out.appendChild(document.createTextNode(d + ' · უახლოესი')); var em = document.createElement('em'); em.textContent = best[0]; out.appendChild(em);
      }, function () { out.textContent = 'მდებარეობა ვერ განისაზღვრა'; }, { timeout: 10000, maximumAge: 300000 });
    });
  }
})();
/* stage 5: "✓ ნაყიდია" on reviews whose author bought this item (paid order) */
(function () {
  function run() {
    var b = window.V7_BOUGHT; if (!b || !b.length) return;
    var cards = document.querySelectorAll('.gt-review-card');
    for (var i = 0; i < cards.length && i < b.length; i++) {
      if (!b[i] || cards[i].querySelector('.v7-bought')) continue;
      var h = cards[i].querySelector('.gt-review-head h5'); if (!h) continue;
      var s = document.createElement('span'); s.className = 'v7-bought'; s.textContent = '✓ ნაყიდია'; h.appendChild(s);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
