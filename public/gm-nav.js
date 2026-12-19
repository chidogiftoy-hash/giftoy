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
  // აქციების ღილაკები (data-gt-promo 1/2) ერთ მისამართზეა, ამიტომ საკუთარი გასაღები აქვთ: promo:1 / promo:2.
  // ისინი მთავარზე ნაგულისხმევად ჩანს (gt-admin.js ხატავს) — ვარსკვლავი მათ გამორთავს: სიაში ჩაიწერება {k, off:'1'}.
  function keyOf(a) { var k = a.getAttribute('data-k'); if (k) return k; var g = a.getAttribute('data-gt-promo'); if (g === '1' || g === '2') return 'promo:' + g; var v = a.getAttribute('data-v'); return v ? 'v:' + v : a.pathname; }
  function inv(k) { return /^promo:/.test(k); }
  function label(a) { var l = a.querySelector('.gn-l'); return l ? l.textContent.replace(/\s*\(\d+\)\s*$/, '').trim() : ''; }
  function closeDrawer() { try { if (framed && P.gmClose) P.gmClose(); } catch (e) {} }

  // HR-ის ხედზე გადასვლა: მენიუდან პირდაპირ, ადმინის გვერდიდან /hr-ის გავლით.
  // პირადი გვერდები (2026-12-08): „გრაფიკი და დრო“ მართვის სივრციდანაც შენს პირად გრაფიკს ხსნის — gm-hr.js „p:“-ს პირად სივრცეში ხსნის
  var PERS = { work: 1, requests: 1, payslip: 1, surveys: 1, docs: 1 };
  function openView(v) {
    if (PERS[v]) v = 'p:' + v;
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
  // HR-ის გვერდი gm-hr.js-ს მუდმივი ?v=-ით ტვირთავს და ბრაუზერი მას 7 დღე ინახავს — ახალი ვერსია ვერ ჩანდა.
  // მენიუ ყოველთვის ახალია: 10 წუთში ერთხელ ვამოწმებთ სერვერზე არსებულ gm-hr.js-ს; თუ მისი ნიშანი (__gmHr) გაშვებულზე ახალია,
  // ბრაუზერის მეხსიერებაში ახალი ჩაიწერება და HR-ის გვერდი ერთხელ განახლდება.
  try {
    if (framed && P.eval('typeof S') === 'object') {
      var chk = 0; try { chk = +P.sessionStorage.getItem('gm_hr_chk') || 0; } catch (e) {}
      if (Date.now() - chk > 600000) {
        try { P.sessionStorage.setItem('gm_hr_chk', String(Date.now())); } catch (e) {}
        var hjs = P.document.querySelector('script[src*="/gm-hr.js"]'), hcss = P.document.querySelector('link[href*="/gm-hr.css"]');
        if (hjs) fetch(hjs.src, { cache: 'no-cache', credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
          var m = /__gmHr\s*=\s*(\d+)/.exec(t || ''), fresh = m ? +m[1] : 0, run = +P.__gmHr || 0;
          if (fresh > run) {
            (hcss ? fetch(hcss.href, { cache: 'reload', credentials: 'same-origin' }) : Promise.resolve()).catch(function () {}).then(function () { P.location.reload(); });
          }
        }).catch(function () {});
      }
    }
  } catch (e) {}

  // „პრობლემები“ (2026-12-08, Claude): HR-ის ადმინს (ვისაც „HR ადმინის პანელი“ აქვს) — პრობლემის შეტყობინებების გვერდი
  // (gm-hr.js, ხედი gmbugs). „დასამტკიცებელი განაცხადების“ შემდეგ ჩნდება; ღია პრობლემების რიცხვს gm-hr.js წერს.
  try {
    var hrAdm = nav.querySelector('a.gn-i[data-v="m:admin"]'), near = nav.querySelector('a.gn-i[data-v="m:inbox"]') || hrAdm;
    if (hrAdm && near && !nav.querySelector('a.gn-i[data-v="m:gmbugs"]')) {
      var bug = near.cloneNode(true);
      bug.setAttribute('data-v', 'm:gmbugs'); bug.setAttribute('data-ic', 'bug'); bug.setAttribute('href', '/hr');
      bug.removeAttribute('data-k'); bug.classList.remove('on');
      var bsv = bug.querySelector('svg');
      if (bsv) bsv.innerHTML = '<path d="M8 7V6a4 4 0 0 1 8 0v1"/><rect x="6" y="7" width="12" height="13" rx="6"/><path d="M12 11v9M3 13h3M18 13h3M4 7l2.5 2M20 7l-2.5 2M4 20l2.5-2.5M20 20l-2.5-2.5"/>';
      var bl = bug.querySelector('.gn-l'); if (bl) bl.textContent = 'პრობლემები';
      var bp = bug.querySelector('.gn-p'); if (bp) { bp.classList.remove('on'); bp.textContent = '☆'; }
      near.parentNode.insertBefore(bug, near.nextSibling);
    }
  } catch (e) {}

  // „ჩემი გვერდი“ (2026-12-10): ვისაც თანამშრომელზე მეტი აქვს (ადმინი, მენეჯერი), თანამშრომლის ყველა პუნქტი — HR-ის პირადი,
  // შეკვეთის მიღება/გაგზავნა, პროდუქცია და საწყობი, ფილიალის სალარო, ჩატი — ერთ ჩამოსაშლელ ჯგუფშია, თანამშრომლის რიგით.
  // დანარჩენ ჯგუფებში მხოლოდ მართვა რჩება. თანამშრომლის მენიუ არ იცვლება.
  try {
    var PV = { requests: 1, payslip: 1, work: 1, surveys: 1, docs: 1, workchat: 1 };
    var PL = ['ჩემი შეფასებები', 'ყველა შეკვეთა', 'შეკვეთის მიღება', 'შეკვეთის გაგზავნა', 'პროდუქცია', 'მოთხოვნადი პროდუქცია',
              'პროდუქციის ინვენტარიზაცია', 'უზუსტობები', 'ფილიალის სალარო', 'ჩატი და საკითხები'];
    var TOP = { home: 1 };
    var isMine = function (a) {
      if (a.id === 'gn-edit' || a.getAttribute('data-gt-promo')) return false;
      var v = a.getAttribute('data-v'); if (v && PV[v]) return true;
      return PL.indexOf(label(a)) > -1;
    };
    var all = [].slice.call(nav.querySelectorAll('a.gn-i'));
    var extra = all.some(function (a) {
      if (a.getAttribute('data-gt-promo')) return true;
      var v = a.getAttribute('data-v'); if (v && TOP[v]) return false;
      if (a.getAttribute('data-ext')) return false;   // საიტზე გადასვლა
      return !isMine(a);
    });
    if (extra && !nav.querySelector('.gn-t.gn-mine')) {
      var mine = all.filter(isMine);
      if (mine.length) {
        var mh = d.createElement('div'); mh.className = 'gn-t gn-mine'; mh.textContent = 'ჩემი გვერდი';
        var gh = mine[0].previousElementSibling; while (gh && !gh.classList.contains('gn-t')) gh = gh.previousElementSibling;
        var ref = gh || mine[0]; ref.parentNode.insertBefore(mh, ref);
        var at = mh; mine.forEach(function (a) { at.parentNode.insertBefore(a, at.nextSibling); at = a; });
        // ჯგუფის სათაური, რომელსაც პუნქტი აღარ დარჩა — იმალება
        [].slice.call(nav.querySelectorAll('.gn-t')).forEach(function (h) {
          if (h.classList.contains('gn-mine')) return;
          var x = h.nextElementSibling, any = false;
          while (x && !x.classList.contains('gn-t') && x.id !== 'gn-edit') { if (x.classList.contains('gn-i')) { any = true; break; } x = x.nextElementSibling; }
          if (!any) h.style.display = 'none';
        });
      }
    }
  } catch (e) {}

  var items = [].slice.call(nav.querySelectorAll('a.gn-i'));
  // აქციების ღილაკებს ვარსკვლავი (2026-12-08): ჩართვა/გამორთვა მთავარ გვერდზე, ყველა როლზე, ვისაც ეს ღილაკი აქვს
  items.forEach(function (a) {
    var g = a.getAttribute('data-gt-promo');
    if ((g === '1' || g === '2') && !a.querySelector('.gn-p')) {
      var b = d.createElement('button'); b.type = 'button'; b.className = 'gn-p'; b.setAttribute('aria-label', 'მთავარ გვერდზე ჩვენება'); b.textContent = '★';
      a.appendChild(b);
    }
  });
  items.forEach(function (a) { if (cur && keyOf(a) === cur) a.classList.add('on'); });

  var counter = d.getElementById('gn-n');
  function drawPins() {
    var list = pins(), shown = 0, renamed = false;
    items.forEach(function (a) {
      var k = keyOf(a), b = a.querySelector('.gn-p'), on;
      if (inv(k)) on = !list.some(function (p) { return p.k === k && p.off; });
      else {
        on = false;
        list.forEach(function (p) {
          if (p.k !== k || p.off) return;
          on = true;
          // მენიუში სახელი შეიცვალა — მთავარის ღილაკსაც იგივე სახელი და ხატულა ჰქონდეს
          var l = label(a), sv = a.querySelector('svg');
          if (l && p.l !== l) { p.l = l; if (sv) p.i = sv.innerHTML; renamed = true; }
        });
      }
      if (b) { b.textContent = on ? '★' : '☆'; b.classList.toggle('on', on); }
      if (on && b) shown++;
    });
    if (counter) counter.textContent = shown;
    if (renamed) save(list);
  }
  drawPins();

  // ჩამოსაშლელი ჯგუფი „HR მართვა“: სათაურზე დაჭერით იხსნება/იკეცება.
  var FOLD = 'gm_fold_hrm';
  function foldItems(h) { var out = [], x = h.nextElementSibling; while (x && !x.classList.contains('gn-t') && x.id !== 'gn-edit') { if (x.classList.contains('gn-i')) out.push(x); x = x.nextElementSibling; } return out; }
  function applyFold(h, open) { h.classList.toggle('open', open); foldItems(h).forEach(function (x) { x.style.display = open ? '' : 'none'; }); }
  function fk(h) { return h.classList.contains('gn-mine') ? 'gm_fold_mine' : FOLD; }
  [].slice.call(nav.querySelectorAll('.gn-t')).forEach(function (h) {
    if (h.textContent.trim() !== 'HR მართვა' && !h.classList.contains('gn-mine')) return;
    h.classList.add('gn-fold');
    var open = false; try { open = localStorage.getItem(fk(h)) === '1'; } catch (e) {}
    if (foldItems(h).some(function (x) { return x.classList.contains('on'); })) open = true;
    applyFold(h, open);
  });

  nav.addEventListener('click', function (e) {
    var t = e.target;
    var fh = t.closest('.gn-fold');
    if (fh) { var o = !fh.classList.contains('open'); applyFold(fh, o); try { localStorage.setItem(fk(fh), o ? '1' : '0'); } catch (z) {} return; }
    if (t.closest('#gn-edit')) { nav.classList.toggle('gn-pm'); return; }
    var a = t.closest('a.gn-i');
    if (!a) return;

    var pm = nav.classList.contains('gn-pm');
    if (pm && !a.querySelector('.gn-p')) { e.preventDefault(); return; }   // მონიშვნის რეჟიმში გვერდი არ იხსნება
    if (t.closest('.gn-p') || pm) {      // ვარსკვლავი (ან მონიშვნის რეჟიმში მთელი სტრიქონი): გამოტანა / მოხსნა
      e.preventDefault();
      var list = pins(), k = keyOf(a), i = -1;
      list.forEach(function (p, j) { if (p.k === k) i = j; });
      if (inv(k)) {                      // ნაგულისხმევად ჩართული: ჩანაწერი ნიშნავს „გამორთულია“
        if (i > -1) list.splice(i, 1);
        else list.push({ k: k, off: '1', l: label(a) });
      } else if (i > -1) list.splice(i, 1);
      else {
        var v = a.getAttribute('data-v') || '', sv = a.querySelector('svg');
        list.push({ k: k, v: v, h: v ? '' : a.href, t: a.target || '',
                    l: label(a), i: sv ? sv.innerHTML : '' });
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

;(function () {/* V-order (Claude, 2026-12-19): მენიუს დალაგება ▲▼ — ტელეფონის მენიუშიც (iframe /hr-menu) და ადმინის გვერდითა მენიუშიც.
   V2 (№4105): ჯგუფის კიდეზე ისარი პუნქტს მეზობელ ჯგუფში გადაიტანს — რა რომელ ჯგუფში იყოს, მომხმარებელი წყვეტს; რიგი ინახება ამ მოწყობილობაზე (localStorage gm_nav_order). */
  'use strict';
  var d = document, nav = d.getElementById('gm-nav');
  if (!nav || nav.__gmOrd) return; nav.__gmOrd = 1;
  var KEY = 'gm_nav_order';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function store(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function keyOf(a) {
    if (a.id === 'gn-edit' || a.id === 'gn-sort') return '';
    var k = a.getAttribute('data-k'); if (k) return k;
    var g = a.getAttribute('data-gt-promo'); if (g) return 'promo:' + g;
    var v = a.getAttribute('data-v'); if (v) return 'v:' + v;
    var l = a.querySelector('.gn-l'); var t = l ? l.textContent.replace(/\s*\(\d+\)\s*$/, '').trim() : '';
    return 'h:' + (a.getAttribute('href') || '') + '|' + t;
  }
  function isItem(x) { return x && x.tagName === 'A' && x.classList.contains('gn-i') && x.id !== 'gn-edit'; }
  function isStop(x) { return !x || x.classList.contains('gn-t') || x.id === 'gn-edit' || x.id === 'gn-sort'; }
  // ჯგუფები: [სათაური-ელემენტი ან null, სახელი, პუნქტები]
  function groups() {
    var out = [], cur = { h: null, name: '', items: [] }, x = nav.firstElementChild;
    for (; x; x = x.nextElementSibling) {
      if (x.id === 'gn-edit' || x.id === 'gn-sort') break;
      if (x.classList.contains('gn-t')) { if (cur.items.length || cur.h) out.push(cur); cur = { h: x, name: x.textContent.trim(), items: [] }; continue; }
      if (isItem(x)) cur.items.push(x);
    }
    if (cur.items.length || cur.h) out.push(cur);
    return out.filter(function (g) { if (!g.h) return true; if (g.h.style.display === 'none') return false; try { return getComputedStyle(g.h).display !== 'none'; } catch (e) { return true; } });
  }
  function place(g, list) {   // პუნქტები ჯგუფის სათაურის შემდეგ (სათაურის გარეშე ჯგუფში — პირველი პუნქტის ადგილას), მოცემული რიგით
    if (!list.length) return;
    var at = g.h;
    if (!at) { var first = g.items[0]; if (!first) return; at = d.createComment('o'); first.parentNode.insertBefore(at, first); }
    list.forEach(function (a) { at.parentNode.insertBefore(a, at.nextSibling); at = a; });
    [].slice.call(nav.childNodes).forEach(function (n) { if (n.nodeType === 8 && n.data === 'o') n.parentNode.removeChild(n); });
  }
  function apply() {
    var o = load(), gs = groups(), byK = {}, claimed = {};
    gs.forEach(function (g) { g.items.forEach(function (a) { var k = keyOf(a); if (k && !byK[k]) byK[k] = a; }); });
    gs.forEach(function (g) { (o[g.name] || []).forEach(function (k) { if (byK[k] && !claimed[k]) claimed[k] = '#' + g.name; }); });
    gs.forEach(function (g) {
      var saved = o[g.name], list = [];
      (saved || []).forEach(function (k) { if (claimed[k] === '#' + g.name && list.indexOf(byK[k]) < 0) list.push(byK[k]); });
      // ახალი (შენახულ რიგში არმყოფი) პუნქტები თავის ჯგუფში, ჩვეულ ადგილას რჩება
      g.items.forEach(function (a, i) {
        if (claimed[keyOf(a)]) return;
        var pos = 0;
        for (var j = i - 1; j >= 0; j--) { var p = list.indexOf(g.items[j]); if (p > -1) { pos = p + 1; break; } }
        list.splice(pos, 0, a);
      });
      if (saved && saved.length) place(g, list);
    });
  }
  function saveAll() { var o = load(); groups().forEach(function (g) { o[g.name] = g.items.map(keyOf); }); store(o); }

  var st = d.createElement('style');
  st.textContent = '#gm-nav .gn-mv{display:none}' +
    '#gm-nav.gn-sort a.gn-i:not(#gn-sort) .gn-mv{display:inline-flex;gap:4px;margin-left:auto;flex:0 0 auto}' +
    '#gm-nav.gn-sort a.gn-i:not(#gn-sort) .gn-p{display:none!important}' +
    '#gm-nav .gn-mv button{width:34px;height:30px;border:1px solid rgba(255,255,255,.22);border-radius:9px;background:rgba(255,255,255,.08);color:inherit;font:700 14px/1 system-ui,sans-serif;padding:0;cursor:pointer;display:grid;place-items:center}' +
    '#gm-nav .gn-mv button:active{transform:scale(.92);background:rgba(255,255,255,.2)}' +
    '#gm-nav .gn-mv button[disabled]{opacity:.25}' +
    '#gm-nav.gn-sort #gn-sort{outline:2px solid rgba(255,255,255,.35);outline-offset:-2px}' +
    '#gm-nav .gn-sh{display:none;font-size:12px;opacity:.7;padding:4px 16px 8px;line-height:1.4}#gm-nav.gn-sort .gn-sh{display:block}' +
    '#gm-nav.gn-sort a.gn-i:not(#gn-sort){cursor:default}';
  d.head.appendChild(st);

  function arrows() {
    var gs = groups(), last = gs.length - 1;
    gs.forEach(function (g, gi) {
      g.items.forEach(function (a, i) {
        var m = a.querySelector('.gn-mv');
        if (!m) { m = d.createElement('span'); m.className = 'gn-mv';
          m.innerHTML = '<button type="button" data-mv="-1" aria-label="ზემოთ">▲</button><button type="button" data-mv="1" aria-label="ქვემოთ">▼</button>';
          a.appendChild(m); }
        m.children[0].disabled = i === 0 && gi === 0; m.children[1].disabled = i === g.items.length - 1 && gi === last;
      });
    });
  }

  // ღილაკი „მენიუს დალაგება“ — „გარეთ გამოტანის“ შემდეგ
  var ed = d.getElementById('gn-edit');
  var sb = d.createElement('button'); sb.type = 'button'; sb.id = 'gn-sort'; sb.className = ed ? ed.className.replace(/\bon\b/, '') : 'gn-i gn-e';
  var edSvg = ed && ed.querySelector('svg');
  if (edSvg) { var sv = edSvg.cloneNode(false); sv.innerHTML = '<path d="M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4"/>'; sb.appendChild(sv); }
  var sl = d.createElement('span'); sl.className = 'gn-l'; sl.textContent = 'მენიუს დალაგება'; sb.appendChild(sl);
  var hint = d.createElement('div'); hint.className = 'gn-sh'; hint.textContent = '▲▼ ისრებით გადაადგილე პუნქტები. ჯგუფის თავში ან ბოლოში ისარი პუნქტს მეზობელ ჯგუფში გადაიტანს. დასრულებისას ისევ დააჭირე „მენიუს დალაგებას“. რიგი ამ მოწყობილობაზე ინახება.';
  var rs = d.createElement('button'); rs.type = 'button'; rs.className = 'gn-sh gn-rs'; rs.textContent = 'საწყისი რიგის დაბრუნება';
  rs.style.cssText = 'background:none;border:0;color:inherit;text-decoration:underline;cursor:pointer;text-align:left;width:100%';
  if (ed && ed.parentNode) { ed.parentNode.insertBefore(sb, ed.nextSibling); sb.parentNode.insertBefore(hint, sb.nextSibling); hint.parentNode.insertBefore(rs, hint.nextSibling); }
  else { nav.appendChild(sb); nav.appendChild(hint); nav.appendChild(rs); }

  apply(); arrows();

  nav.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('#gn-sort')) {
      e.preventDefault(); e.stopPropagation();
      var on = !nav.classList.contains('gn-sort');
      nav.classList.toggle('gn-sort', on); if (on) nav.classList.remove('gn-pm');
      // დალაგებისას აკეცილი ჯგუფები იშლება, რომ ყველა პუნქტი ჩანდეს
      if (on) [].forEach.call(nav.querySelectorAll('.gn-fold:not(.open)'), function (h) { h.click(); });
      return;
    }
    if (t.closest('.gn-rs')) {
      e.preventDefault(); e.stopPropagation();
      try { localStorage.removeItem(KEY); } catch (z) {}
      try { location.reload(); } catch (z) {}
      return;
    }
    if (!nav.classList.contains('gn-sort')) return;
    var a = t.closest('a.gn-i');
    if (!a) return;                       // ჯგუფის სათაური (აკეცვა) ჩვეულებრივ მუშაობს
    e.preventDefault(); e.stopPropagation();
    var b = t.closest('.gn-mv button'); if (!b) return;
    var dir = +b.getAttribute('data-mv'), gs = groups(), gi = -1;
    gs.forEach(function (x, n) { if (x.items.indexOf(a) > -1) gi = n; });
    if (gi < 0) return;
    var g = gs[gi], i = g.items.indexOf(a), j = i + dir;
    if (j >= 0 && j < g.items.length) {
      var other = g.items[j];
      if (dir < 0) other.parentNode.insertBefore(a, other); else other.parentNode.insertBefore(other, a);
    } else {
      var ng = gs[gi + dir]; if (!ng) return;
      if (dir < 0) {          // წინა ჯგუფის ბოლოში
        var lastIt = ng.items[ng.items.length - 1] || ng.h;
        if (!lastIt) return; lastIt.parentNode.insertBefore(a, lastIt.nextSibling);
      } else {                // შემდეგი ჯგუფის თავში
        if (ng.h) ng.h.parentNode.insertBefore(a, ng.h.nextSibling); else if (ng.items[0]) ng.items[0].parentNode.insertBefore(a, ng.items[0]); else return;
      }
      if (ng.h && ng.h.classList.contains('gn-fold') && !ng.h.classList.contains('open')) ng.h.click();
      a.style.display = '';
    }
    saveAll(); arrows();
    try { a.scrollIntoView({ block: 'nearest' }); } catch (z) {}
  }, true);
})();

;(function(){/* ღილაკების სტატისტიკა (Claude, 2026-12-19): public/gm-track.js */try{if(window.__gmTrkL)return;window.__gmTrkL=1;var s=document.createElement('script');s.src='/gm-track.js?v=1';s.async=true;(document.head||document.documentElement).appendChild(s)}catch(e){}})();
