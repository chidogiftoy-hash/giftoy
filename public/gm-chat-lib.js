/* 2026-12-14: AI ბიბლიოთეკა — სია, შემოწმება, AI-ის ჩართვა/მოდელი, ჩანაწერის დამატება/შეცვლა (მხოლოდ მფლობელი).
   სერვერი: App\Http\Controllers\Chat\ChatAiController (/chat/api/lib*, /chat/api/ai/settings). */
(function () {
  'use strict';
  var B = window.GL_BOOT || {}, API = B.api;
  var $ = function (id) { return document.getElementById(id); };
  var S = { items: [], ai: null, tab: 'active', q: '', edit: null, src: null };
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function toast(t) { var el = $('gcToast'); el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 3200); }
  function req(method, url, body) {
    return fetch(url, { method: method, credentials: 'same-origin', cache: 'no-store',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json', 'X-CSRF-TOKEN': B.csrf, 'X-Requested-With': 'XMLHttpRequest' },
      body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) { var m = j.message || 'შეცდომა (' + r.status + ')'; if (j.errors) m = Object.values(j.errors)[0][0]; var e = new Error(m); e.status = r.status; throw e; } return j; }); });
  }
  function money(x) { return '$' + (x < 0.01 && x > 0 ? x.toFixed(4) : x.toFixed(2)); }
  function load() {
    return req('GET', API + '/lib').then(function (j) {
      S.items = j.items || []; S.autoAfter = j.autoAfter || 3; S.ai = j.ai; S.polishing = j.polishing || 0; paintAi(); paintSeg(); paintList();
      // AI ასწორებს ფონურად — რამდენიმე წამში ვაახლებთ
      // გასწორების მოლოდინში გვერდი თვითონ ახლდება — მაქს. 10-ჯერ (2 წუთი), უსასრულოდ არა
      if (S.polishing && !S._pt && (S._ptN = (S._ptN || 0) + 1) <= 10) { S._pt = setTimeout(function () { S._pt = null; load(); }, 12000); }
    })
      .catch(function (e) { $('glList').innerHTML = '<div class="gc-empty">' + esc(e.message) + '</div>'; });
  }
  function paintAi() {
    var a = S.ai; if (!a) return;
    var mode = !a.enabled ? 'AI გამორთულია<small>შემოთავაზებები არ მზადდება</small>'
      : a.key ? '🤖 ' + (a.provider === 'anthropic' ? 'Claude' : 'OpenAI') + ' · ' + esc(a.model) + '<small>პასუხს წერს ბიბლიოთეკის და ჩატის მიხედვით; ჩატიდან ნასწავლ პასუხებს ასწორებს (ორთოგრაფია, გრამატიკა)' + (S.polishing ? ' · ახლა სწორდება ' + S.polishing : '') + '</small>'
      : '📚 მხოლოდ ბიბლიოთეკა<small>AI-ის გასაღები ჯერ არ არის — ძალიან მსგავს კითხვაზე სთავაზობს ბიბლიოთეკის პასუხს. გასაღების შემდეგ ჩატიდან ნასწავლ პასუხებს გაასწორებს.</small>';
    var h = '<div class="gl-ai"><div class="gl-ai-top"><div class="gl-mode">' + mode + '</div>';
    if (B.aiAdmin) h += '<a class="gl-learn" href="' + esc(B.aiAdmin) + '" style="text-decoration:none">🤖 AI მართვა · ხარჯი, ლიმიტები, 🎤 ✨</a>';
    if (B.teach) {
      h += '<button type="button" class="gl-learn" id="glLearn">💬 ჩატიდან სწავლა</button>';
      h += '<label class="gl-sw"><input type="checkbox" id="glOn"' + (a.enabled ? ' checked' : '') + '> ჩართულია</label>';
      if (a.key) h += '<label class="gc-sr" for="glModel">მოდელი</label><select id="glModel">' + a.models.map(function (m) { return '<option' + (m === a.model ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('') + '</select>';
    }
    var st = a.stats || {};
    h += '</div><div class="gl-kpis">' +
      '<div class="gl-kpi"><b>' + (st.suggested || 0) + '</b><span>შემოთავაზება (30 დღე)</span></div>' +
      '<div class="gl-kpi"><b>' + (st.used || 0) + '</b><span>გაიგზავნა</span></div>' +
      '<div class="gl-kpi"><b>' + (st.dismissed || 0) + '</b><span>არ გამოდგა</span></div>' +
      '<div class="gl-kpi"><b>' + money(a.month || 0) + '</b><span>ხარჯი ამ თვეში · ' + (a.calls || 0) + ' მიმართვა</span></div></div>';
    // 2026-12-13: AI ვერ პასუხობს (გასაღები, ბალანსი, კავშირი) — რომ ჩუმად არ გაჩერდეს
    if (a.error) {
      var et = ''; try { et = new Intl.DateTimeFormat('ka-GE', { timeZone: 'Asia/Tbilisi', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(a.error.at)); } catch (e) {}
      h += '<div class="gl-err" role="alert">⚠ AI-მ ბოლო მიმართვაზე ვერ უპასუხა' + (et ? ' (' + et + ')' : '') + ': <b>' + esc(a.error.why) + '</b>.' +
        (a.error.paused ? ' 10 წუთით შეჩერებულია, მერე თვითონ სცდის თავიდან.' : '') + ' ჩატი ჩვეულებრივად მუშაობს.</div>';
    }
    if (B.teach) {
      h += '<div class="gl-key"><div class="gl-key-h">🔑 Claude-ის გასაღები: ' + (a.key ? '<b class="on">ჩაწერილია ✓</b>' : '<b>არ არის</b>') + '</div>' +
        (S.keyOpen ? '<form id="glKeyF" autocomplete="off"><ol class="gl-steps"><li>შედი <b>platform.openai.com</b>-ზე</li><li>Settings → <b>API keys</b> → Create new secret key</li><li>Billing → <b>Add credits</b> (მაგ. $10)</li><li>გასაღები (sk-…) ჩააკოპირე და აქ ჩასვი</li></ol>' +
          '<label class="gc-sr" for="glKey">გასაღები</label><div class="gl-row"><input id="glKey" type="password" autocomplete="off" spellcheck="false" placeholder="sk-…"><button type="submit">შენახვა</button></div>' +
          '<div class="gl-hint">გასაღები ინახება მხოლოდ სერვერზე და აქ აღარ გამოჩნდება. შენახვამდე მოწმდება.</div></form>'
          : '<div class="gl-acts"><button type="button" data-k="open">' + (a.key ? 'შეცვლა' : '＋ გასაღების ჩაწერა') + '</button>' + (a.key ? '<button type="button" class="del" data-k="remove">წაშლა</button>' : '') + '</div>') + '</div>';
    }
    h += '</div>';
    $('glAi').innerHTML = h;
  }
  var KN = B.kinds || {};
  function counts() { var c = { pending: 0, active: 0, off: 0 }; S.items.forEach(function (x) { c[x.status]++; }); return c; }
  function paintSeg() {
    var c = counts();
    if (S.tab === 'active' && c.pending && !S._autoTab) { S.tab = 'pending'; S._autoTab = 1; }
    $('glSeg').innerHTML = [['pending', 'დასადასტურებელი · ' + c.pending], ['active', 'მოქმედი · ' + c.active], ['off', 'გამორთული · ' + c.off]]
      .map(function (o) { return '<button type="button" role="tab" data-t="' + o[0] + '" aria-selected="' + (S.tab === o[0]) + '">' + esc(o[1]) + '</button>'; }).join('');
  }
  function paintList() {
    var q = S.q.toLowerCase();
    var rows = S.items.filter(function (x) { return x.status === S.tab && (!q || (x.title + ' ' + x.question + ' ' + x.answer + ' ' + x.tags).toLowerCase().indexOf(q) >= 0); });
    var empty = S.tab === 'pending' ? 'ახალი კითხვა არ არის. ბიბლიოთეკა ჩატის მიმოწერიდან თავად ივსება — ახალ წესს აქ გკითხავს.' : S.tab === 'active' ? (B.teach ? 'ჯერ ცარიელია. დაამატე პირველი წესი — „＋ ახალი“, ან ჩატში ადმინის პასუხზე დააჭირე და აირჩიე 📚.' : 'ჯერ ცარიელია.') : 'გამორთული ჩანაწერი არ არის.';
    $('glList').innerHTML = rows.length ? rows.map(function (x) {
      var from = x.origin === 'chat' ? '💬 ჩატიდან' + (x.unit ? ' · ' + esc(x.unit) : '') + (x.qby ? ' · იკითხა ' + esc(x.qby) : '') + (x.by ? ' · უპასუხა ' + esc(x.by) : '')
        : x.origin === 'edit' ? '✎ ჩატში შესწორებული პასუხი' + (x.by ? ' · ' + esc(x.by) : '') : '';
      var head = '<div class="gl-it-h"><h3>' + esc(x.title) + '</h3><span class="gl-kind ' + esc(x.kind) + '">' + esc(KN[x.kind] || x.kind) + '</span></div>';
      if (x.status === 'pending') {
        var body, acts = '';
        if (x.conflict) {
          body = '<div class="gl-ask">ბიბლიოთეკაში სხვანაირად წერია. რომელია სწორი?</div>' +
            '<div class="gl-cmp"><div class="gl-old"><b>ახლა წერია</b>' + esc(x.conflict.answer) + '</div><div class="gl-new"><b>' + (x.raw ? 'ჩატში უპასუხეს (✨ გასწორებული)' : 'ჩატში უპასუხეს') + '</b>' + esc(x.answer) + '</div></div>' +
            (x.question ? '<div class="gl-q">კითხვა: ' + esc(x.question.split('\n')[0]) + '</div>' : '');
          if (B.teach) acts = '<div class="gl-acts"><button type="button" class="ok" data-r="replace" data-id="' + x.id + '">ახალი სწორია</button><button type="button" data-r="keep" data-id="' + x.id + '">ძველი სწორია</button><button type="button" data-r="both" data-id="' + x.id + '">ორივე სწორია</button><button type="button" data-a="edit" data-id="' + x.id + '">✎</button></div>';
        } else {
          body = '<div class="gl-ask">ეს ასეა?</div>' + (x.question ? '<div class="gl-q">❓ ' + esc(x.question) + '</div>' : '') +
            (x.raw ? '<div class="gl-fix"><b>✨ AI-მ გაასწორა</b>' + esc(x.answer) + '</div><details class="gl-raw"><summary>ჩატში ასე ეწერა</summary>' + esc(x.raw) + '</details>'
                   : '<div class="gl-a">💬 ' + esc(x.answer) + '</div>') +
            (x.note ? '<div class="gl-note">🤖 ' + esc(x.note) + '</div>' : '');
          if (B.teach) acts = '<div class="gl-acts"><button type="button" class="ok" data-r="approve" data-id="' + x.id + '">✓ ' + (x.raw ? 'კი, ასე დავამტკიცოთ' : 'კი, ასეა') + '</button>' +
            (x.raw ? '<button type="button" data-r="raw" data-id="' + x.id + '">ორიგინალი დარჩეს</button>' : '') +
            '<button type="button" data-a="edit" data-id="' + x.id + '">✎ შევასწორებ</button><button type="button" class="del" data-r="reject" data-id="' + x.id + '">✕ არა</button></div>';
        }
        return '<article class="gl-it pending">' + head + cntHtml(x) + (from ? '<div class="gl-from">' + from + (x.seen > 1 ? ' · ' + x.seen + '-ჯერ შეხვდა' : '') + '</div>' : '') + body + acts + '</article>';
      }
      var acts2 = '';
      if (B.teach) {
        acts2 = '<div class="gl-acts"><button type="button" data-a="edit" data-id="' + x.id + '">✎ შეცვლა</button>' +
          (x.status === 'active' ? '<button type="button" data-a="off" data-id="' + x.id + '">გამორთვა</button>' : '<button type="button" data-a="on" data-id="' + x.id + '">ჩართვა</button>') + '</div>';
      }
      return '<article class="gl-it ' + x.status + '">' + head +
        (x.question ? '<div class="gl-q">' + esc(x.question) + '</div>' : '') + '<div class="gl-a">' + esc(x.answer) + '</div>' +
        cntHtml(x) + '<div class="gl-meta"><span>გამოყენდა ' + x.uses + '-ჯერ</span>' + (x.seen > 1 ? '<span>ჩატში დადასტურდა ' + x.seen + '-ჯერ</span>' : '') + (x.by ? '<span>' + esc(x.by) + '</span>' : '') + (x.tags ? '<span>🏷 ' + esc(x.tags) + '</span>' : '') + '</div>' + acts2 + '</article>';
    }).join('') : '<div class="gc-empty">' + esc(empty) + '</div>';
  }
  // ---- გაგზავნების მთვლელი (2026-12-14): უცვლელად 3-ჯერ გაგზავნილ პასუხს ჩატი მე-4-ჯერ თვითონ აგზავნის
  function cntHtml(x) {
    if (!x.same && !x.autoN) return '';
    var need = (S.autoAfter || 3), t = 'გაგზავნილია უცვლელად: <b>' + x.same + '</b>' + (x.autoN ? ' · ჩატმა თვითონ გააგზავნა: <b>' + x.autoN + '</b>' : '');
    var st = x.auto ? '<span class="gl-auto on">თვითონ აგზავნის</span>'
      : x.autoOff && x.same >= need ? '<span class="gl-auto off">თვითონ გაგზავნა გამორთულია</span>'
      : x.same < need ? '<span class="gl-auto">კიდევ ' + (need - x.same) + ' და თვითონ გააგზავნის</span>' : '';
    var btn = B.teach && x.same >= need && (x.status === 'active' || x.status === 'pending')
      ? '<button type="button" data-a="auto" data-on="' + (x.autoOff ? 1 : 0) + '" data-id="' + x.id + '">' + (x.autoOff ? 'თვითონ გაგზავნოს' : 'აღარ გაგზავნოს თვითონ') + '</button>' : '';
    return '<div class="gl-cnt">' + st + '<span>' + t + '</span>' + btn + '</div>';
  }
  // ---- editor
  var sheet = $('glSheet'), form = $('glForm'), lastFocus = null;
  $('glKind').innerHTML = Object.keys(KN).map(function (k) { return '<option value="' + k + '">' + esc(KN[k]) + '</option>'; }).join('');
  function openEdit(x, pre) {
    S.edit = x ? x.id : null; S.src = pre && pre.src || null; lastFocus = document.activeElement;
    $('glSheetT').textContent = x ? 'ჩანაწერის შეცვლა' : 'ახალი ჩანაწერი';
    var v = x || pre || {};
    form.kind.value = v.kind || 'rule'; form.title.value = v.title || ''; form.question.value = v.question || ''; form.answer.value = v.answer || ''; form.tags.value = v.tags || '';
    var st = x ? x.status : 'active'; Array.prototype.forEach.call(form.status, function (r) { r.checked = r.value === st; });
    $('glDel').hidden = !x; sheet.hidden = false; setTimeout(function () { (form.title.value ? form.answer : form.title).focus(); }, 30);
  }
  function closeEdit() { sheet.hidden = true; S.edit = null; try { lastFocus && lastFocus.focus(); } catch (e) {} }
  sheet.addEventListener('click', function (e) { if (e.target === sheet || e.target.closest('[data-close]')) closeEdit(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) closeEdit(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var st = 'active'; Array.prototype.forEach.call(form.status, function (r) { if (r.checked) st = r.value; });
    var b = form.querySelector('.pri'); b.disabled = true;
    req('POST', API + '/lib', { id: S.edit, kind: form.kind.value, title: form.title.value, question: form.question.value, answer: form.answer.value, tags: form.tags.value, status: st, src: S.src })
      .then(function () { closeEdit(); toast('შენახულია.'); S.tab = st; return load(); })
      .catch(function (er) { toast(er.message); }).then(function () { b.disabled = false; });
  });
  $('glDel').addEventListener('click', function () {
    if (!S.edit || !confirm('წავშალო ეს ჩანაწერი?')) return;
    req('POST', API + '/lib/' + S.edit + '/delete').then(function () { closeEdit(); toast('წაიშალა.'); load(); }).catch(function (er) { toast(er.message); });
  });
  function setStatus(x, st) {
    return req('POST', API + '/lib', { id: x.id, kind: x.kind, title: x.title, question: x.question, answer: x.answer, tags: x.tags, status: st }).then(load).catch(function (er) { toast(er.message); });
  }
  $('glList').addEventListener('click', function (e) {
    var rb = e.target.closest('[data-r]');
    if (rb) {
      rb.disabled = true; var act = rb.getAttribute('data-r');
      req('POST', API + '/lib/' + rb.getAttribute('data-id') + '/resolve', { action: act }).then(function () {
        toast({ approve: 'დადასტურდა — ბიბლიოთეკაში ჩაემატა.', raw: 'დადასტურდა ორიგინალი ტექსტით.', reject: 'მოიხსნა.', replace: 'წესი განახლდა.', keep: 'ძველი წესი დარჩა.', both: 'ორივე ჩაემატა.' }[act]); load();
      }).catch(function (er) { rb.disabled = false; toast(er.message); });
      return;
    }
    var b = e.target.closest('[data-a]'); if (!b) return;
    var x = S.items.find(function (i) { return i.id === +b.getAttribute('data-id'); }); if (!x) return;
    var a = b.getAttribute('data-a');
    if (a === 'edit') openEdit(x);
    else if (a === 'approve') { openEdit(Object.assign({}, x, { status: 'active' })); Array.prototype.forEach.call(form.status, function (r) { r.checked = r.value === 'active'; }); }
    else if (a === 'auto') {
      var on = b.getAttribute('data-on') === '1'; b.disabled = true;
      req('POST', API + '/lib/' + x.id + '/auto', { on: on }).then(function () { toast(on ? 'ჩაირთო: ამ პასუხს ჩატი თვითონ გააგზავნის.' : 'გამოირთო: ამ პასუხს ჩატი მხოლოდ შემოგთავაზებს.'); return load(); }).catch(function (er) { b.disabled = false; toast(er.message); });
    }
    else if (a === 'off') setStatus(x, 'off').then(function () { toast('გამოირთო.'); });
    else if (a === 'on') setStatus(x, 'active').then(function () { toast('ჩაირთო.'); });
    else if (a === 'del') { if (confirm('წავშალო ეს ვარიანტი?')) req('POST', API + '/lib/' + x.id + '/delete').then(load).catch(function (er) { toast(er.message); }); }
  });
  $('glSeg').addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (!b) return; S.tab = b.getAttribute('data-t'); paintSeg(); paintList(); });
  $('glQ').addEventListener('input', function () { S.q = this.value.trim(); paintList(); });
  if ($('glAdd')) $('glAdd').addEventListener('click', function () { openEdit(null); });
  $('glAi').addEventListener('submit', function (e) {
    if (e.target.id !== 'glKeyF') return; e.preventDefault();
    var inp = $('glKey'), v = inp.value.trim(), btn = e.target.querySelector('button'); if (!v) return;
    btn.disabled = true; btn.textContent = 'მოწმდება…';
    req('POST', API + '/ai/key', { key: v }).then(function () { inp.value = ''; S.keyOpen = false; toast('გასაღები შეინახა და მუშაობს ✓'); load(); })
      .catch(function (er) { btn.disabled = false; btn.textContent = 'შენახვა'; toast(er.message); });
  });
  $('glAi').addEventListener('click', function (e) {
    var k = e.target.closest('[data-k]');
    if (k) {
      if (k.getAttribute('data-k') === 'open') { S.keyOpen = true; paintAi(); setTimeout(function () { var i = $('glKey'); if (i) i.focus(); }, 30); }
      else if (confirm('წავშალო გასაღები? AI გამოირთვება (ბიბლიოთეკა დარჩება).')) req('POST', API + '/ai/key', { remove: 1 }).then(function () { toast('გასაღები წაიშალა.'); load(); }).catch(function (er) { toast(er.message); });
      return;
    }
    var b = e.target.closest('#glLearn'); if (!b || b.disabled) return;
    b.disabled = true; b.textContent = 'ვკითხულობ ჩატს…';
    req('POST', API + '/lib/learn', { days: 30 }).then(function (j) {
      toast('ახალი კითხვა: ' + j.new + ' · წინააღმდეგობა: ' + j.conflict + ' · დადასტურდა: ' + j.confirm + (j.more ? ' · ჯერ ყველა არ წაკითხულა — დააჭირე კიდევ ერთხელ' : '')); S.tab = 'pending'; S._autoTab = 1; return load();
    }).catch(function (er) { toast(er.message); }).then(function () { var x = $('glLearn'); if (x) { x.disabled = false; x.textContent = '💬 ჩატიდან სწავლა'; } });
  });
  $('glAi').addEventListener('change', function (e) {
    var body = e.target.id === 'glOn' ? { enabled: e.target.checked ? 1 : 0 } : e.target.id === 'glModel' ? { model: e.target.value } : null;
    if (!body) return;
    req('POST', API + '/ai/settings', body).then(function () { toast('შენახულია.'); load(); }).catch(function (er) { toast(er.message); });
  });
  $('glTry').addEventListener('submit', function (e) {
    e.preventDefault();
    var q = $('glTryQ').value.trim(); if (!q) return;
    var out = $('glTryOut'); out.innerHTML = '<div class="gl-hit">მოწმდება…</div>';
    req('POST', API + '/lib/test', { q: q }).then(function (j) {
      var h = j.answer ? '<div class="gl-ans">🤖 ' + esc(j.answer) + '</div>' : '<div class="gl-none">' + (j.error ? 'AI-მ ვერ უპასუხა (კავშირის ან გასაღების შეცდომა).' : 'შემოთავაზება არ იქნებოდა — ამ კითხვაზე ადამიანი პასუხობს.') + '</div>';
      if (j.hits && j.hits.length) h += '<div class="gl-hit">მსგავსი ჩანაწერები: ' + j.hits.map(function (x) { return '<b>' + esc(x.title) + '</b> ' + Math.round(x.score * 100) + '%'; }).join(' · ') + '</div>';
      if (j.cost != null) h += '<div class="gl-hit">ხარჯი: ' + money(j.cost) + '</div>';
      out.innerHTML = h;
    }).catch(function (er) { out.innerHTML = '<div class="gl-none">' + esc(er.message) + '</div>'; });
  });
  load().then(function () {
    if (B.from && B.teach) req('GET', API + '/lib/from/' + B.from).then(function (p) { openEdit(null, p); try { history.replaceState({}, '', location.pathname); } catch (e) {} }).catch(function () {});
  });
})();
