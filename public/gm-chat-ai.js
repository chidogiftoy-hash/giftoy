/* 2026-12-16: ჩატის AI ხელსაწყოები.
   🎤 ხმოვანი: ჩაწერა → პაუზა/გაგრძელება → მოსმენა → ტექსტად → ტექსტი ველში (რედაქტირდება) → თანამშრომელი თვითონ აგზავნის.
   ✨ გამართვა: აკრეფილ ტექსტზე — გასწორება, შემოკლება, გასაგებად, ოფიციალურად, აბზაცებად; „↩ თავდაპირველი“ აბრუნებს.
   არაფერი იგზავნება თანამშრომლის დაჭერის გარეშე. მიკროფონი ირთვება მხოლოდ 🎤-ზე დაჭერით. */
(function () {
  'use strict';
  var B = window.GC_BOOT || {}, AI = B.ai || {};
  if (!AI.voice && !AI.polish) return;
  var API = B.api || '/chat/api';
  function $(id) { return document.getElementById(id); }
  function ready(fn) { if ($('gcText')) fn(); else setTimeout(function () { ready(fn); }, 200); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function note(t, bad) { var n = $('gaiNote'); if (!n) return; n.textContent = t || ''; n.className = 'gai-note' + (bad ? ' bad' : ''); n.hidden = !t; }
  function post(path, body) {
    return fetch(API + path, { method: 'POST', body: body, credentials: 'same-origin', headers: { 'X-CSRF-TOKEN': B.csrf || '', 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json' } })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || j.message || ('შეცდომა (' + r.status + ')')); return j; }); });
  }
  function setText(t) { var ta = $('gcText'); ta.value = t; ta.dispatchEvent(new Event('input', { bubbles: true })); try { ta.focus(); ta.setSelectionRange(t.length, t.length); } catch (e) {} }

  var css = document.createElement('style');
  css.textContent = '.gai-b{flex:none;width:40px;height:40px;border:0;border-radius:50%;background:#efeaf9;color:#6d4fd1;font-size:19px;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0;margin:0 2px}' +
    '.gai-b:disabled{opacity:.45}.gai-b.on{background:#e53935;color:#fff;animation:gaiP 1.2s infinite}@keyframes gaiP{50%{box-shadow:0 0 0 6px rgba(229,57,53,.2)}}' +
    '.gai-p{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px 10px;margin:0 0 6px;border-radius:14px;background:#f5f2fc;font-size:14px}' +
    '.gai-p .t{font-weight:800;font-variant-numeric:tabular-nums;min-width:48px}.gai-p .dot{width:10px;height:10px;border-radius:50%;background:#e53935}.gai-p .dot.ps{background:#999}' +
    '.gai-p button{border:0;border-radius:12px;padding:9px 12px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;background:#fff;color:#3b2f6b}' +
    '.gai-p button.go{background:#6d4fd1;color:#fff}.gai-p button.x{color:#b3261e}.gai-p audio{height:36px;max-width:100%;flex:1 1 180px}' +
    '.gai-note{font-size:13px;color:#4c4466;padding:2px 4px 6px}.gai-note.bad{color:#b3261e}' +
    '.gai-m{position:absolute;bottom:100%;right:6px;margin-bottom:6px;background:#fff;border-radius:14px;box-shadow:0 8px 24px rgba(30,20,60,.18);padding:6px;display:flex;flex-direction:column;min-width:210px;z-index:50}' +
    '.gai-m button{border:0;background:none;text-align:left;padding:10px 12px;border-radius:10px;font:inherit;font-size:15px;cursor:pointer}.gai-m button:hover{background:#f5f2fc}';
  document.head.appendChild(css);

  ready(function () {
    var ta = $('gcText'), row = ta.closest('.gc-crow'), form = $('gcForm'), send = $('gcSend');
    if (!row || !form) return;
    form.style.position = 'relative';
    var panel = document.createElement('div'); panel.id = 'gaiPanel'; panel.className = 'gai-p'; panel.hidden = true;
    var noteEl = document.createElement('div'); noteEl.id = 'gaiNote'; noteEl.className = 'gai-note'; noteEl.hidden = true;
    form.insertBefore(noteEl, row); form.insertBefore(panel, noteEl);
    var undo = null;   // ტექსტი AI-მდე — „↩ თავდაპირველი“

    // ---------- ✨ ----------
    if (AI.polish) {
      var wb = document.createElement('button'); wb.type = 'button'; wb.className = 'gai-b'; wb.textContent = '✨'; wb.title = 'ტექსტის გამართვა'; wb.setAttribute('aria-label', 'ტექსტის გამართვა');
      row.insertBefore(wb, send);
      var menu = null;
      var closeMenu = function () { if (menu) { menu.remove(); menu = null; } };
      wb.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        if (menu) { closeMenu(); return; }
        var t = ta.value.trim();
        if (!t && !undo) { note('ჯერ დაწერე ტექსტი — მერე ✨ გაასწორებს.'); return; }
        menu = document.createElement('div'); menu.className = 'gai-m';
        var items = t ? [['fix', '✔ გასწორება'], ['short', '✂ შემოკლება'], ['clear', '💡 უფრო გასაგებად'], ['formal', '🎩 ოფიციალურად'], ['para', '¶ აბზაცებად']] : [];
        if (undo !== null) items.push(['undo', '↩ თავდაპირველი ტექსტი']);
        menu.innerHTML = items.map(function (x) { return '<button type="button" data-m="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('');
        form.appendChild(menu);
        menu.addEventListener('click', function (ev) {
          var b = ev.target.closest('[data-m]'); if (!b) return;
          var m = b.getAttribute('data-m'); closeMenu();
          if (m === 'undo') { setText(undo); undo = null; note(''); return; }
          var before = ta.value; wb.disabled = true; note('✨ ვასწორებ…');
          var fd = new FormData(); fd.append('text', before); fd.append('mode', m);
          post('/ait/polish', fd).then(function (j) { undo = before; setText(j.text || before); note('✨ გასწორდა — შეამოწმე და გააგზავნე. „↩ თავდაპირველი“ ✨ მენიუშია.' + (/\[\?\]/.test(j.text || '') ? ' [?] — გადასამოწმებელი ადგილი.' : '')); })
            .catch(function (er) { note(er.message, true); }).then(function () { wb.disabled = false; });
        });
      });
      document.addEventListener('click', function (e) { if (menu && !menu.contains(e.target) && e.target !== wb) closeMenu(); });
      form.addEventListener('submit', function () { undo = null; note(''); closeMenu(); });
    }

    // ---------- 🎤 ----------
    if (!AI.voice || !window.MediaRecorder || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    var mb = document.createElement('button'); mb.type = 'button'; mb.className = 'gai-b'; mb.textContent = '🎤'; mb.title = 'ხმოვანი'; mb.setAttribute('aria-label', 'ხმოვანის ჩაწერა');
    row.insertBefore(mb, send);
    var MAX = Math.max(10, +AI.max || 120);
    var R = null, stream = null, chunks = [], blob = null, url = null, sec = 0, tick = null, t0 = 0, acc = 0, paused = false;
    function mime() { var c = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']; for (var i = 0; i < c.length; i++) { try { if (MediaRecorder.isTypeSupported(c[i])) return c[i]; } catch (e) {} } return ''; }
    function fmt(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
    function elapsed() { return acc + (paused || !t0 ? 0 : (Date.now() - t0) / 1000); }
    function stopTracks() { if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; } }
    function reset() { clearInterval(tick); tick = null; if (R && R.state !== 'inactive') { try { R.onstop = null; R.stop(); } catch (e) {} } R = null; stopTracks(); if (url) URL.revokeObjectURL(url); url = null; blob = null; chunks = []; acc = 0; t0 = 0; paused = false; panel.hidden = true; panel.innerHTML = ''; mb.classList.remove('on'); mb.disabled = false; }
    function paintRec() {
      panel.hidden = false;
      panel.innerHTML = '<span class="dot' + (paused ? ' ps' : '') + '"></span><span class="t" id="gaiT">' + fmt(elapsed()) + '</span><span style="flex:1;color:#6b6585">' + (paused ? 'პაუზა' : 'ჩაწერა… (მაქს. ' + fmt(MAX) + ')') + '</span>' +
        '<button type="button" data-a="pause">' + (paused ? '▶ გაგრძელება' : '⏸ პაუზა') + '</button><button type="button" class="go" data-a="stop">■ მზადაა</button><button type="button" class="x" data-a="cancel">✕</button>';
    }
    function paintDone() {
      panel.hidden = false;
      panel.innerHTML = '<audio controls src="' + url + '"></audio><span class="t">' + fmt(sec) + '</span>' +
        '<button type="button" class="go" data-a="text">✍ ტექსტად</button><button type="button" data-a="again">⟲ თავიდან</button><button type="button" class="x" data-a="cancel">✕ გაუქმება</button>';
    }
    function start() {
      reset(); note('');
      mb.disabled = true;
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (s) {
        stream = s; var m = mime();
        try { R = m ? new MediaRecorder(s, { mimeType: m }) : new MediaRecorder(s); } catch (e) { R = new MediaRecorder(s); }
        chunks = [];
        R.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        R.onstop = function () { sec = elapsed(); stopTracks(); clearInterval(tick); blob = new Blob(chunks, { type: (R && R.mimeType) || m || 'audio/webm' }); url = URL.createObjectURL(blob); mb.classList.remove('on'); mb.disabled = false; paintDone(); };
        R.start(1000); t0 = Date.now(); mb.classList.add('on'); mb.disabled = false; paintRec();
        tick = setInterval(function () { var e = elapsed(), el = $('gaiT'); if (el) el.textContent = fmt(e); if (e >= MAX && R && R.state !== 'inactive') { note('მაქსიმალური ხანგრძლივობა — ჩაწერა შეჩერდა.'); R.stop(); } }, 250);
      }).catch(function () { mb.disabled = false; note('მიკროფონზე წვდომა არ არის. ნება დართე ბრაუზერის პარამეტრებში.', true); });
    }
    mb.addEventListener('click', function (e) { e.preventDefault(); if (R && R.state !== 'inactive') { R.stop(); return; } start(); });
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
      if (a === 'cancel') { reset(); note(''); return; }
      if (a === 'pause' && R) {
        if (!paused) { try { R.pause(); } catch (x) {} acc = elapsed(); paused = true; t0 = 0; }
        else { try { R.resume(); } catch (x) {} paused = false; t0 = Date.now(); }
        paintRec(); return;
      }
      if (a === 'stop' && R && R.state !== 'inactive') { if (paused) { acc = elapsed(); } R.stop(); return; }
      if (a === 'again') { start(); return; }
      if (a === 'text' && blob) {
        b.disabled = true; b.textContent = '⏳ ვამუშავებ…';
        var ext = /mp4/.test(blob.type) ? 'm4a' : /ogg/.test(blob.type) ? 'ogg' : 'webm';
        var fd = new FormData(); fd.append('audio', blob, 'voice.' + ext); fd.append('sec', String(Math.max(0.5, Math.round(sec * 10) / 10)));
        post('/ait/transcribe', fd).then(function (j) {
          var cur = ta.value.trim(); undo = ta.value;
          setText((cur ? cur + '\n' : '') + (j.text || ''));
          reset();
          note('✍ ტექსტი მზადაა — შეამოწმე, შეასწორე და გააგზავნე ➤' + (/\[\?\]/.test(j.text || '') ? ' · [?] — გადასამოწმებელი ადგილი.' : ''));
        }).catch(function (er) { b.disabled = false; b.textContent = '✍ ტექსტად'; note(er.message, true); });
      }
    });
  });
})();
