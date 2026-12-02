/* ერთიანი გვერდითი მენიუს ქცევა — admin/partials/nav.blade.php
   მუშაობს ორ ადგილას: HR-ის გამოსაწევ მენიუში (iframe /hr-menu) და ადმინის გვერდებზე. */
(function () {
  'use strict';
  var d = document, nav = d.getElementById('gm-nav');
  if (!nav) return;
  var framed = window.top !== window, P = framed ? window.parent : window;
  var KEY = 'gm_pins';

  function pins() { try { return JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { return []; } }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
    try { var t = Date.now(); localStorage.setItem(KEY + '_t', String(t)); fetch('/gm-pins', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pins: list, t: t }) }); } catch (e) {}
    try { if (P.gmPins) P.gmPins(); } catch (e) {}
  }
  function keyOf(a) { var v = a.getAttribute('data-v'); return v ? 'v:' + v : a.pathname; }
  function closeDrawer() { try { if (framed && P.gmClose) P.gmClose(); } catch (e) {} }

  // HR-ის ხედზე გადასვლა: მენიუდან პირდაპირ, ადმინის გვერდიდან /hr-ის გავლით.
  function openView(v) {
    var inHr = false;
    try { inHr = framed && !P.__gmShell && P.eval('typeof S') === 'object'; } catch (e) {}
    if (inHr) { try { P.go(v); closeDrawer(); return; } catch (e) {} }
    try { P.name = 'gmgo:' + v; } catch (e) {}
    P.location.href = '/hr';
  }

  // მიმდინარე გვერდის მონიშვნა.
  var cur = null;
  try { if (framed) { var pv = P.eval('S.view'); if (pv) cur = 'v:' + pv; } } catch (e) {}
  if (!cur) { try { cur = P.location.pathname; } catch (e) {} }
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

  // ჩამოსაშლელი ჯგუფი „HR მართვა“: სათაურზე დაჭერით იხსნება/იკეცება.
  var FOLD = 'gm_fold_hrm';
  function foldItems(h) { var out = [], x = h.nextElementSibling; while (x && !x.classList.contains('gn-t') && x.id !== 'gn-edit') { if (x.classList.contains('gn-i')) out.push(x); x = x.nextElementSibling; } return out; }
  function applyFold(h, open) { h.classList.toggle('open', open); foldItems(h).forEach(function (x) { x.style.display = open ? '' : 'none'; }); }
  [].slice.call(nav.querySelectorAll('.gn-t')).forEach(function (h) {
    if (h.textContent.trim() !== 'HR მართვა') return;
    h.classList.add('gn-fold');
    var open = false; try { open = localStorage.getItem(FOLD) === '1'; } catch (e) {}
    if (foldItems(h).some(function (x) { return x.classList.contains('on'); })) open = true;
    applyFold(h, open);
  });

  nav.addEventListener('click', function (e) {
    var t = e.target;
    var fh = t.closest('.gn-fold');
    if (fh) { var o = !fh.classList.contains('open'); applyFold(fh, o); try { localStorage.setItem(FOLD, o ? '1' : '0'); } catch (z) {} return; }
    if (t.closest('#gn-edit')) { nav.classList.toggle('gn-pm'); return; }
    var a = t.closest('a.gn-i');
    if (!a) return;

    var pm = nav.classList.contains('gn-pm');
    if (pm && !a.querySelector('.gn-p')) { e.preventDefault(); return; }   // მონიშვნის რეჟიმში გვერდი არ იხსნება
    if (t.closest('.gn-p') || pm) {      // ვარსკვლავი (ან მონიშვნის რეჟიმში მთელი სტრიქონი): გამოტანა / მოხსნა
      e.preventDefault();
      var list = pins(), k = keyOf(a), i = -1;
      list.forEach(function (p, j) { if (p.k === k) i = j; });
      if (i > -1) list.splice(i, 1);
      else {
        var v = a.getAttribute('data-v') || '', sv = a.querySelector('svg');
        list.push({ k: k, v: v, h: v ? '' : a.href, t: a.target || '',
                    l: a.querySelector('.gn-l').textContent.trim(), i: sv ? sv.innerHTML : '' });
      }
      save(list); drawPins();
      return;
    }

    var view = a.getAttribute('data-v');
    if (view) { e.preventDefault(); openView(view); return; }
    if (framed && a.target !== '_blank') {   // ჩვეულებრივი ბმული მენიუდან: მთელ ფანჯარაში
      e.preventDefault(); P.location.href = a.href;
    }
  });
})();
