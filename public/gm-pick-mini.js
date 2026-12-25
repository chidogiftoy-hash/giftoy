/* 2026-12-25 (Claude): აგროვების სტატისტიკის პატარა ნაწილი ორ გვერდზე.
   1) სია „შეკვეთის აგროვება“ (/admin/orders/3/2): სათაურის ქვეშ ერთი ზოლი.
   2) შეკვეთის აგროვება (/admin/orders/edit/<id>/2): ტელეფონზე „პარამეტრების“ შიგნით ბარათი, კომპიუტერზე ზედა ბარათის მარჯვენა მხარეს.
   მონაცემი ცალკე მოდის (/admin/pick-stats/mini), გვერდის გახსნის შემდეგ, რომ გვერდი არ შენელდეს. შეცდომაზე არაფერი ჩანს. */
(function () {
  if (window.__gmPickMini) return; window.__gmPickMini = 1;
  var p = location.pathname, isList = /^\/admin\/orders\/3\/2\/?$/.test(p), ed = /^\/admin\/orders\/edit\/(\d+)\/2\/?$/.exec(p);
  if (!isList && !ed) return;
  var d = document;
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function pct(v) { return v == null ? '–' : v + '%'; }
  function css() {
    if (d.getElementById('gm-pm-css')) return;
    var s = d.createElement('style'); s.id = 'gm-pm-css';
    s.textContent = '.gm-pm{font-variant-numeric:tabular-nums;color:#1f1b2d}' +
      '.gm-pm-row{margin:2px 0 14px}.gm-pm-row a{display:inline-flex;align-items:center;gap:22px;max-width:100%;background:#fff;border:1px solid #e3dcf3;border-radius:14px;padding:10px 16px;text-decoration:none;color:#1f1b2d}' +
      '.gm-pm-t{font-size:13px;color:#77708a;line-height:1.25}.gm-pm-f{display:flex;gap:22px}.gm-pm-f div{line-height:1.15}.gm-pm-f b{display:block;font-size:18px;font-weight:700;color:#1f1b2d}.gm-pm-f span{font-size:11.5px;color:#77708a}' +
      '.gm-pm-go{color:#6d4fd1;font-size:13px;font-weight:600;white-space:nowrap}' +
      '@media(max-width:767px){.gm-pm-row{margin:8px 0 12px}.gm-pm-row a{display:flex;justify-content:space-between;gap:10px;padding:9px 12px}.gm-pm-f{gap:14px}.gm-pm-f b{font-size:16px}.gm-pm-go span{display:none}}' +
      '.gm-pm-box{position:absolute;right:28px;top:18px;width:min(520px,44%)}.gm-pm-h{display:flex;justify-content:space-between;align-items:center;font-size:14px;font-weight:600;margin-bottom:6px}.gm-pm-h span{color:#77708a;font-weight:400;font-size:12.5px}' +
      '.gm-pm table{width:100%;border-collapse:collapse;font-size:13px}.gm-pm th{font-weight:400;color:#77708a;font-size:11.5px;text-align:right;padding:0 0 5px 12px}.gm-pm th:first-child,.gm-pm td:first-child{text-align:left;padding-left:0}.gm-pm td{padding:6px 0 6px 12px;border-top:1px solid #eee8f5;text-align:right;white-space:nowrap}.gm-pm td.x{font-weight:600}' +
      '.gm-pm-more{display:inline-block;margin-top:8px;font-size:13px;color:#6d4fd1;font-weight:600;text-decoration:none}' +
      '.gm-pm-pr{display:flex;justify-content:space-between;align-items:center;gap:10px}.gm-pm-pr .gm-pm-t{font-size:15px}.gm-pm-pr .gm-pm-f{gap:16px}.gm-pm-pr .gm-pm-f div{text-align:right}.gm-pm-pr .gm-pm-f b{font-size:17px}' +
      '.gm-pm-pt{display:flex;justify-content:space-between;align-items:center}.gm-pm-pt a{font-size:14px;font-weight:600;color:#6d4fd1;text-decoration:none}';
    d.head.appendChild(s);
  }
  function load(q, cb) {
    try {
      fetch('/admin/pick-stats/mini' + q, { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json' } })
        .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j && j.ok) cb(j); }).catch(function () {});
    } catch (e) {}
  }
  function figs(a) { return '<span class="gm-pm-f">' + a.map(function (x) { return '<div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</span>'; }
  function dayFigs(j) {
    var a = [[num(j.day.lines), 'სტრიქონი']];
    if (j.all) a.push([num(j.day.people), 'ადამიანი']);
    a.push([pct(j.day.speed), 'სიჩქარე'], [pct(j.day.cont), 'უწყვეტობა']);
    return a;
  }

  /* 1) სია: ზოლი სათაურის ქვეშ */
  function list(j) {
    if (!j.day || d.getElementById('gm-pm-row')) return;
    var hs = d.querySelectorAll('h4'), h = null, i;
    for (i = 0; i < hs.length; i++) { if ((hs[i].textContent || '').trim() === 'შეკვეთის აგროვება') { h = hs[i]; break; } }
    if (!h) return;
    css();
    var row = h.closest('.row') || h.parentNode, el = d.createElement('div');
    el.className = 'gm-pm gm-pm-row'; el.id = 'gm-pm-row';
    el.innerHTML = '<a href="' + esc(j.url) + '"><span class="gm-pm-t">' + (j.all ? 'აგროვება' : 'ჩემი აგროვება') + '<br>' + esc(j.day.label) + '</span>' + figs(dayFigs(j)) + '<span class="gm-pm-go"><span>სრულად </span>›</span></a>';
    row.parentNode.insertBefore(el, row.nextSibling);
  }

  /* 2) შეკვეთა */
  function orderRows(j) {
    return '<table><tr><th>ვინ</th><th>სტრიქონი</th><th>ცალი</th><th>სიჩქარე</th></tr>' + j.order.rows.map(function (r) {
      return '<tr><td>' + esc(r.name) + '</td><td>' + num(r.lines) + '</td><td>' + num(r.qty) + '</td><td class="x">' + pct(r.speed) + '</td></tr>';
    }).join('') + '</table>';
  }
  function mine(j) {   // თანამშრომელი: თავისი ამ შეკვეთაში და დღეს
    var h = '';
    if (j.order && j.order.rows[0]) { var r = j.order.rows[0]; h += '<div class="CLS gm-pm-pr"><span class="gm-pm-t">ამ შეკვეთაში</span>' + figs([[num(r.lines), 'სტრიქონი'], [num(r.qty), 'ცალი'], [pct(r.speed), 'სიჩქარე']]) + '</div>'; }
    if (j.day) { h += '<div class="CLS gm-pm-pr"><span class="gm-pm-t">' + esc(j.day.label) + ' სულ</span>' + figs([[num(j.day.lines), 'სტრიქონი'], [pct(j.day.speed), 'სიჩქარე'], [pct(j.day.cont), 'უწყვეტობა']]) + '</div>'; }
    return h;
  }
  function phone(j, panel) {
    var old = d.getElementById('gm-pm-card');
    if (!j.order && !j.day) return;
    css();
    var el = d.createElement('div'); el.className = 'oe-pc gm-pm'; el.id = 'gm-pm-card';
    var body = j.all ? (j.order ? '<div class="oe-pr">' + orderRows(j) + '</div>' : mine(j).replace(/CLS/g, 'oe-pr')) : mine(j).replace(/CLS/g, 'oe-pr');
    if (!body) return;
    el.innerHTML = '<div class="oe-pt gm-pm-pt">' + (j.all ? 'აგროვება' : 'ჩემი აგროვება') + '<a href="' + esc(j.url) + '">სრულად ›</a></div>' + body;
    var cs = panel.querySelectorAll(':scope>.oe-pc'), last = null, i;
    for (i = 0; i < cs.length; i++) { if (cs[i].offsetParent !== null && !cs[i].classList.contains('oe-cour')) last = cs[i]; }
    if (old) { old.parentNode.replaceChild(el, old); return; }   // 2026-12-25: ხელახლა გახსნისას ბარათი ახლდება
    if (last) last.parentNode.insertBefore(el, last.nextSibling); else panel.appendChild(el);
  }
  function desk(j) {
    if (d.getElementById('gm-pm-box') || (!j.order && !j.day)) return;
    var info = d.querySelector('form>.card.border-0') || d.querySelector('.card.border-0'); if (!info) return;
    var body = info.querySelector('.card-body') || info;
    css();
    var el = d.createElement('div'); el.className = 'gm-pm gm-pm-box'; el.id = 'gm-pm-box';
    var h;
    if (j.all && j.order) { h = '<div class="gm-pm-h">ამ შეკვეთის აგროვება<span>' + num(j.order.people) + ' ადამიანი, ' + num(j.order.lines) + ' სტრიქონი</span></div>' + orderRows(j); }
    else { h = '<div class="gm-pm-h">' + (j.all ? 'აგროვება' : 'ჩემი აგროვება') + '</div>' + mine(j).replace(/CLS/g, 'gm-pm-dr'); }
    el.innerHTML = h + '<a class="gm-pm-more" href="' + esc(j.url) + '">სრული სტატისტიკა ›</a>';
    if (getComputedStyle(body).position === 'static') body.style.position = 'relative';
    body.appendChild(el);
    try { if (getComputedStyle(el).position === 'absolute') body.style.minHeight = (el.offsetHeight + 36) + 'px'; } catch (e) {}
    var s = d.createElement('style'); s.textContent = '.gm-pm-dr{padding:7px 0;border-top:1px solid #eee8f5}.gm-pm-dr .gm-pm-t{font-size:13px}.gm-pm-dr .gm-pm-f b{font-size:15px}@media(max-width:1100px){.gm-pm-box{position:static;width:auto;margin-top:12px}}'; d.head.appendChild(s);
  }
  function start() {
    if (isList) { load('', list); return; }
    var q = '?order=' + ed[1], isPhone = window.matchMedia && window.matchMedia('(max-width: 767px)').matches;
    if (!isPhone) { load(q, desk); return; }
    // ტელეფონი: მონაცემი მოდის მაშინ, როცა „პარამეტრებს“ პირველად ხსნიან
    // 2026-12-25: ყოველ გახსნაზე, თუ ბოლო მონაცემი 30 წამზე ძველია, ბარათი ახლდება (ადრე მხოლოდ ერთხელ იტვირთებოდა)
    var at = 0;
    d.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.oe-set') : null;
      if (!b || Date.now() - at < 30000) return; at = Date.now();
      load(q, function (j) { var n = 0; (function put() { var pn = d.querySelector('.oe-panel'); if (pn) { phone(j, pn); } else if (n++ < 40) { setTimeout(put, 100); } })(); });
    }, true);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { setTimeout(start, 300); }); else setTimeout(start, 300);
})();
