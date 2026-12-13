/* gm-chat-pill.js (2026-12-13): შიდა ჩატის ღილაკი „💬 ჩატი · N“ და ხმა ახალ შეტყობინებაზე — HR-ში და პანელის ყველა გვერდზე.
   ტვირთავს: public/gm-hr.js (HR) და public/gt-admin.js (ადმინ-პანელი, სალარო, ინვოისები). თავად ჩატის გვერდზე არ მუშაობს —
   იქ gm-chat.js-ს თავისი სია და ხმა აქვს.
   სერვერს მხოლოდ მაშინ ეკითხება, როცა /chat-pulse.txt („სიგნალი“) შეიცვალა; ფაილი ჩვეულებრივია და PHP-ს არ ტვირთავს.
   ხმა: „ტუნ ტუნ ტუნ“ + სამმაგი ვიბრაცია. ჩაჩუმება — ჩატის გვერდზე 🔔 ღილაკით (localStorage gm_sound = '0'). */
(function () {
  'use strict';
  if (window.__gmChatPill) return;
  if (/^\/chat(\/|$)/.test(location.pathname)) return;
  window.__gmChatPill = 1;

  var P = { val: null, at: 0, fails: 0, off: false, busy: false, wait: false, dead: false, tried: 0, n: 0 };
  var last = null, pill = null, AC = null, dingMem = 0;

  // ---- ხმა ----
  function muted() { try { return localStorage.getItem('gm_sound') === '0'; } catch (e) { return false; } }
  // ბრაუზერი ხმას მხოლოდ გვერდზე პირველი შეხების შემდეგ უშვებს
  function unlock() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, unlock, { passive: true, capture: true }); });
  function tone(f, t, len) {
    var o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + len + 0.03);
  }
  function ding() {
    if (muted()) return;
    window.__gmPillDings = (window.__gmPillDings || 0) + 1;
    try { if (AC && AC.state === 'running') { var t = AC.currentTime + 0.02; tone(988, t, 0.3); tone(988, t + 0.42, 0.3); tone(1175, t + 0.84, 0.42); } } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([220, 140, 220, 140, 320]); } catch (e) {}
  }
  // ერთი შეტყობინება — ერთი ხმა ყველა გახსნილ ჩანართზე (ნომერი საერთოა: localStorage gm_ding_id)
  function dingId() { try { return Math.max(dingMem, +localStorage.getItem('gm_ding_id') || 0); } catch (e) { return dingMem; } }
  function news(id, quiet) {
    id = +id || 0; if (!id || id <= dingId()) return false;
    dingMem = id; try { localStorage.setItem('gm_ding_id', String(id)); } catch (e) {}
    return !quiet;
  }

  // ---- ღილაკი ----
  function paint(n) {
    if (!document.body) return;
    if (!pill) {
      if (!n) return;
      pill = document.getElementById('gm-chat-pill') || document.createElement('a');
      pill.id = 'gm-chat-pill'; pill.href = '/chat';
      pill.setAttribute('style', 'position:fixed;right:14px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:9000;display:none;align-items:center;gap:6px;min-height:46px;padding:0 16px;border-radius:23px;background:#6d4fd1;color:#fff;font-weight:800;font-size:15px;line-height:1;text-decoration:none;box-shadow:0 8px 22px rgba(60,30,140,.35);font-family:inherit');
      if (!pill.parentNode) document.body.appendChild(pill);
    }
    pill.textContent = '💬 ჩატი · ' + n;
    pill.setAttribute('aria-label', 'შიდა ჩატი — ' + n + ' წაუკითხავი');
    pill.style.display = n > 0 ? 'inline-flex' : 'none';
  }

  // ---- მონაცემი ----
  function load() {
    if (P.busy || P.dead) return; P.busy = true;
    fetch('/chat/api/unread', { credentials: 'same-origin', cache: 'no-store', headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' } })
      .then(function (r) { if (r.status === 401 || r.status === 403 || r.status === 419) { P.dead = true; return null; } return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || typeof j.unread !== 'number') return;
        if (j.off) { P.dead = true; return; }               // ამ ანგარიშს ჩატი არ აქვს
        if (typeof j.pulse === 'string') { var was = P.off; P.off = j.pulse === ''; P.val = j.pulse; if (was && !P.off) { P.fails = 0; P.tried = 0; } }
        var n = j.unread, first = last === null;
        if (first) news(j.top, true);                       // გვერდი ახლა გაიხსნა — რაც უკვე ელოდა, ხმას არ იღებს
        else if (news(j.top)) ding();                       // ახალი წაუკითხავი (ნომრით — სხვა ჩანართმა თუ უკვე გაახმოვანა, აქ ჩუმადაა)
        last = n; paint(n);
      })
      .catch(function () {})
      .then(function () { P.busy = false; P.at = Date.now(); });
  }
  function decide(v) {
    var age = Date.now() - P.at, blind = P.off || P.fails >= 2, hid = document.hidden;
    // სიგნალი მუშაობს → მხოლოდ ცვლილებისას (და დაზღვევით იშვიათად); არ მუშაობს → ძველი რიტმი, 20 წამში ერთხელ
    if (blind ? age >= (hid ? 60000 : 20000) : ((v !== null && v !== P.val && age >= (hid ? 5000 : 0)) || age >= (hid ? 300000 : 90000))) load();
  }
  function tick() {
    if (P.dead || P.wait) return;
    // ფაილი არ მუშაობს → მას წუთში ერთხელ ვამოწმებთ, რიცხვს კი ძველი რიტმით (20 წამში ერთხელ) ვითხოვთ
    if ((P.off || P.fails >= 2) && Date.now() - P.tried < 60000) { decide(null); return; }
    P.wait = true; P.tried = Date.now();
    fetch('/chat-pulse.txt?' + Date.now().toString(36) + (++P.n), { cache: 'no-store', credentials: 'omit' })
      .then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (t) { t = t.trim(); if (!t || t.length > 40) throw 0; P.fails = 0; P.wait = false; decide(t); })
      .catch(function () { P.fails++; P.wait = false; decide(null); });
  }
  setTimeout(load, 1200);
  // სიგნალის ფაილი: 6 წამში ერთხელ; დამალულ ჩანართში — 18 წამში ერთხელ
  (function loop() { setTimeout(function () { tick(); loop(); }, document.hidden ? 18000 : 6000); })();
  document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
})();
