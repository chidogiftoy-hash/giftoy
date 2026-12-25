/* 2026-12-25 (Claude): მძღოლის გასვლის დასრულება სიაზე „შეკვეთის აგროვება“ (/admin/orders/3/2).
   თუ ამ მომხმარებელს ღია გასვლა აქვს („გასვლა“ დაჭერილია, „დავბრუნდი“ არა), სათაურის ქვეშ ჩნდება ზოლი ღილაკით
   „დავბრუნდი, მანქანა ჩავაბარე“. მანქანის ფოტო არასავალდებულოა. მონაცემი ცალკე მოდის, გვერდის გახსნის შემდეგ. შეცდომაზე არაფერს აჩვენებს. */
(function () {
  if (window.__gmTrip) return; window.__gmTrip = 1;
  if (!/^\/admin\/orders\/3\/2\/?$/.test(location.pathname)) return;
  var d = document, BASE = '/admin/delivery-trip/';
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function csrf() { var m = d.querySelector('meta[name="csrf-token"]'); return (m && m.getAttribute('content')) || (window.gmDlv && window.gmDlv.csrf) || ''; }
  function hdr() { var h = { 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json' }, t = csrf(); if (t) h['X-CSRF-TOKEN'] = t; return h; }
  function css() {
    if (d.getElementById('gm-trip-css')) return;
    var s = d.createElement('style'); s.id = 'gm-trip-css';
    s.textContent = '.gm-trip{margin:8px 0 12px;border-radius:14px;background:#e3ecff;padding:12px;color:#1d2b55;max-width:560px;font-variant-numeric:tabular-nums}' +
      '.gm-trip-a{display:flex;align-items:center;gap:8px;font-size:14.5px;font-weight:700}.gm-trip-a i{width:9px;height:9px;border-radius:50%;background:#1d4ed8;flex:none}' +
      '.gm-trip-b{font-size:12.5px;margin-top:3px;color:#3a4a7a}' +
      '.gm-trip button.gm-trip-go{margin-top:10px;width:100%;border:0;border-radius:12px;background:#1d4ed8;color:#fff;font-size:15px;font-weight:700;padding:12px;cursor:pointer}' +
      '.gm-trip.done{background:#f1faef;color:#1b5e20}.gm-trip.done .gm-trip-b{color:#2f6b34}' +
      '#gm-trip-ov{position:fixed;inset:0;background:rgba(20,16,40,.45);z-index:10050;display:flex;align-items:flex-end;justify-content:center}' +
      '#gm-trip-ov .sh{background:#fff;width:100%;max-width:520px;border-radius:18px 18px 0 0;padding:18px 16px 18px;color:#1f1b2d;max-height:92vh;overflow:auto}' +
      '@media(min-width:768px){#gm-trip-ov{align-items:center}#gm-trip-ov .sh{border-radius:18px}}' +
      '#gm-trip-ov .t{font-size:17px;font-weight:700}#gm-trip-ov .s{font-size:13px;color:#77708a;margin-top:4px;line-height:1.45}' +
      '#gm-trip-ov .li{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;padding:9px 0;border-top:1px solid #eae2ec}#gm-trip-ov .li.f{margin-top:12px}#gm-trip-ov .li b{font-weight:700;text-align:right}' +
      '#gm-trip-ov .w{background:#f8e6d5;color:#8a4406;border-radius:10px;padding:9px 11px;font-size:12.5px;margin-top:10px;font-weight:600}' +
      '#gm-trip-ov .ph{margin-top:12px;font-size:13px}#gm-trip-ov .ph label{display:block;border:1px dashed #cfc7dd;border-radius:12px;padding:11px;text-align:center;font-weight:600;color:#1d4ed8;cursor:pointer}#gm-trip-ov .ph input{position:absolute;left:-9999px}#gm-trip-ov .ph small{display:block;color:#77708a;margin-top:5px;text-align:center}' +
      '#gm-trip-ov .r{display:flex;gap:8px;margin-top:14px}#gm-trip-ov .r button{flex:1;border-radius:12px;border:1px solid #eae2ec;background:#fff;font-size:15px;font-weight:700;padding:12px;color:#1f1b2d;cursor:pointer}#gm-trip-ov .r button.go{background:#1d4ed8;border-color:#1d4ed8;color:#fff;flex:2}#gm-trip-ov .r button:disabled{opacity:.6}' +
      '#gm-trip-ov .e{color:#b3261e;font-size:13px;font-weight:600;margin-top:10px}';
    d.head.appendChild(s);
  }
  function anchor() {
    var hs = d.querySelectorAll('h4'), i;
    for (i = 0; i < hs.length; i++) { if ((hs[i].textContent || '').trim() === 'შეკვეთის აგროვება') { return hs[i].closest('.row') || hs[i].parentNode; } }
    return null;
  }
  function place(el) {
    var old = d.getElementById('gm-trip'); if (old) old.remove();
    var row = anchor(); if (!row) return false;
    row.parentNode.insertBefore(el, row.nextSibling); return true;
  }
  function bar(o, older) {
    css();
    var el = d.createElement('div'); el.className = 'gm-trip'; el.id = 'gm-trip';
    el.innerHTML = '<div class="gm-trip-a"><i></i><span>გზაში ხარ ' + (o.today ? '' : esc(o.day) + ' ') + esc(o.from) + '-დან · ' + esc(o.dur) + '</span></div>' +
      '<div class="gm-trip-b">' + o.orders + ' შეკვეთა წაიღე · მიტანილია ' + o.delivered + (older ? ' · კიდევ ' + older + ' ძველი გასვლა დაუხურავია' : '') + '</div>' +
      '<button type="button" class="gm-trip-go">დავბრუნდი, მანქანა ჩავაბარე</button>';
    if (!place(el)) return;
    el.querySelector('button').addEventListener('click', function (e) { e.preventDefault(); sheet(o); });
  }
  function done(j) {
    css();
    var el = d.createElement('div'); el.className = 'gm-trip done'; el.id = 'gm-trip';
    el.innerHTML = '<div class="gm-trip-a"><span>გასვლა დასრულებულია · ' + esc(j.from) + '–' + esc(j.to) + '</span></div><div class="gm-trip-b">გზაში ' + esc(j.dur) + ' ჩაგეთვალა სამუშაო დროდ</div>';
    place(el);
  }
  /* ფოტოს შემცირება ატვირთვამდე (გრძელი გვერდი 1600px, JPEG); თუ ვერ შემცირდა, ორიგინალი მიდის */
  function shrink(f) {
    return new Promise(function (res) {
      try {
        if (!/^image\//.test(f.type) || f.size < 600000) return res(f);
        var u = URL.createObjectURL(f), im = new Image();
        im.onload = function () {
          try {
            var k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = d.createElement('canvas');
            c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
            c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
            c.toBlob(function (b) { res(b && b.size < f.size ? new File([b], (f.name || 'photo').replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : f); }, 'image/jpeg', 0.82);
          } catch (e) { res(f); }
        };
        im.onerror = function () { res(f); }; im.src = u;
      } catch (e) { res(f); }
    });
  }
  function sheet(o) {
    var old = d.getElementById('gm-trip-ov'); if (old) old.remove();
    var ov = d.createElement('div'); ov.id = 'gm-trip-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div class="sh"><div class="t">დაბრუნდი საწყობში?</div><div class="s">ჩაიწერება დაბრუნების დრო და ეს გასვლა დასრულდება. გზაში გატარებული დრო ჩაგეთვლება სამუშაო დროდ.</div>' +
      '<div class="li f"><span>გასვლა</span><b>' + (o.today ? '' : esc(o.day) + ' ') + esc(o.from) + '</b></div><div class="li"><span>დაბრუნება</span><b>' + esc(o.now) + ' (ახლა)</b></div>' +
      '<div class="li"><span>სულ გზაში</span><b>' + esc(o.dur) + '</b></div><div class="li"><span>შეკვეთები</span><b>' + o.orders + ' წაღებული · ' + o.delivered + ' მიტანილი</b></div>' +
      (o.left && o.left.length ? '<div class="w">' + o.left.length + ' შეკვეთა ჯერ არ არის მიტანილად მონიშნული: ' + o.left.map(function (x) { return '#' + esc(x); }).join(', ') + '. გასვლა მაინც დასრულდება; „მიტანა“ ცალკე უნდა დაჭირო.</div>' : '') +
      '<div class="ph"><label><input type="file" accept="image/*" multiple>მანქანის ფოტოს დამატება</label><small>არასავალდებულოა · მაქსიმუმ 6 ფოტო</small></div>' +
      '<div class="e" role="alert"></div><div class="r"><button type="button" class="no">არა</button><button type="button" class="go">კი, დავბრუნდი</button></div></div>';
    d.body.appendChild(ov);
    var inp = ov.querySelector('input'), sm = ov.querySelector('.ph small'), er = ov.querySelector('.e'), go = ov.querySelector('.go'), no = ov.querySelector('.no');
    function close() { ov.remove(); }
    no.addEventListener('click', function (e) { e.preventDefault(); close(); });
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    inp.addEventListener('change', function () { var n = inp.files ? inp.files.length : 0; er.textContent = n > 6 ? 'მაქსიმუმ 6 ფოტო.' : ''; sm.textContent = n ? 'არჩეულია ' + n + ' ფოტო' : 'არასავალდებულოა · მაქსიმუმ 6 ფოტო'; });
    go.addEventListener('click', function (e) {
      e.preventDefault();
      var files = [].slice.call(inp.files || []);
      if (files.length > 6) { er.textContent = 'მაქსიმუმ 6 ფოტო.'; return; }
      go.disabled = true; no.disabled = true; go.textContent = 'ინახება…'; er.textContent = '';
      Promise.all(files.map(shrink)).then(function (list) {
        var fd = new FormData(); list.forEach(function (f) { fd.append('photos[]', f, f.name || 'photo.jpg'); });
        return fetch(BASE + 'back', { method: 'POST', credentials: 'same-origin', headers: hdr(), body: fd });
      }).then(function (x) { return x.json().catch(function () { return {}; }).then(function (j) { if (!x.ok || !j.ok) throw (j && (j.msg || j.message)) || 'ვერ შეინახა — სცადეთ ხელახლა.'; return j; }); })
        .then(function (j) { close(); done(j); })
        .catch(function (m) { er.textContent = typeof m === 'string' ? m : 'ვერ შეინახა — სცადეთ ხელახლა.'; go.disabled = false; no.disabled = false; go.textContent = 'კი, დავბრუნდი'; });
    });
  }
  function load() {
    try {
      fetch(BASE + 'mine', { credentials: 'same-origin', headers: hdr(), cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { if (!j || !j.ok) return; if (j.open) bar(j.open, j.older || 0); else if (j.last) done(j.last); else { var o = d.getElementById('gm-trip'); if (o && !o.classList.contains('done')) o.remove(); } }).catch(function () {});
    } catch (e) {}
  }
  window.gmTripReload = load;
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', load); else load();
  /* „გასვლის“ დაჭერის შემდეგ სია თავიდან იტვირთება; ზოლიც მაშინვე უნდა გამოჩნდეს */
  d.addEventListener('click', function (e) { var b = e.target && e.target.closest ? e.target.closest('#gm-sheet button.go') : null; if (b) { setTimeout(load, 2500); setTimeout(load, 6000); } }, true);
})();
