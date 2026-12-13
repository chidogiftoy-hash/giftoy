/* 2026-12-14: შიდა ჩატი — სია, ფილიალის ჩატი, ფოტოები, ✅/❌, „ნახა“, ძველი შეტყობინებები ნაწილ-ნაწილ.
   სერვერი: App\Http\Controllers\Chat\ChatController (/chat/api/*). */
(function () {
  'use strict';
  var B = window.GC_BOOT || {}, API = B.api, ME = B.me;
  var $ = function (id) { return document.getElementById(id); };
  var S = { units: [], unit: null, msgs: [], more: false, seen: 0, filter: B.staff ? 'needs' : 'all', q: '', pending: [], polling: null, listPoll: null, loadingOlder: false, atts: [], archived: [], newLine: null };
  var wide = window.matchMedia('(min-width:900px)');
  // „სიგნალის“ მდგომარეობა: tVal/lVal — რა მნიშვნელობაზეა განახლებული გახსნილი ჩატი / სია; off — სერვერი ფაილს ვერ წერს
  var P = { url: (B.pulse || '/chat-pulse.txt'), tVal: null, lVal: null, tAt: 0, lAt: 0, tBusy: false, lBusy: false, fails: 0, off: false, wait: false, tried: 0, n: 0 };
  function synced(k, j) {
    if (j && typeof j.pulse === 'string') {
      var was = P.off; P.off = j.pulse === ''; P[k + 'Val'] = j.pulse;
      if (was && !P.off) { P.fails = 0; P.tried = 0; }     // სიგნალი აღდგა — ფაილს მაშინვე ვცდით
    }
    P[k + 'At'] = Date.now();
  }

  // ---------------- helpers ----------------
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function toast(t) { var el = $('gcToast'); el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 3200); }
  function req(method, url, body, isForm) {
    var h = { 'Accept': 'application/json', 'X-CSRF-TOKEN': B.csrf, 'X-Requested-With': 'XMLHttpRequest' };
    if (body && !isForm) h['Content-Type'] = 'application/json';
    return fetch(url, { method: method, credentials: 'same-origin', headers: h, body: body ? (isForm ? body : JSON.stringify(body)) : undefined, cache: 'no-store' })
      .then(function (r) {
        if (r.status === 401 || r.status === 419) { try { keepTexts(true); } catch (e) {} location.reload(); throw new Error('auth'); }
        return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(j.message || ('HTTP ' + r.status)); e.status = r.status; throw e; } return j; });
      });
  }
  var TZ = 'Asia/Tbilisi';
  var fDay = new Intl.DateTimeFormat('sv-SE', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
  var fTime = new Intl.DateTimeFormat('ka-GE', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
  function day(t) { return fDay.format(new Date(t)); }
  function hm(t) { return fTime.format(new Date(t)); }
  function dayLabel(d) {
    var today = fDay.format(new Date()), yest = fDay.format(new Date(Date.now() - 864e5));
    if (d === today) return 'დღეს'; if (d === yest) return 'გუშინ';
    var p = d.split('-'); return p[2] + '.' + p[1] + '.' + p[0];
  }
  function when(t) { if (!t) return ''; var d = day(t); return d === fDay.format(new Date()) ? hm(t) : dayLabel(d).replace(/\.\d{4}$/, ''); }
  var PAL = ['#7C3AED', '#2563EB', '#DB2777', '#059669', '#B45309', '#0891B2', '#DC2626', '#4F46E5', '#9333EA', '#0D9488'];
  function color(id, role) { if (role === 'admin' || role === 'manager') return '#8F4B00'; var h = 0, s = String(id || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return PAL[h % PAL.length]; }
  function uuid() { return (Date.now().toString(36) + Math.random().toString(36).slice(2, 10)); }

  // ---------------- მონახაზი: თითო ჩატს თავისი დაუმთავრებელი ტექსტი (2026-12-14) ----------------
  // ადრე ველში დარჩენილი ტექსტი სხვა ჩატში გადაჰყვებოდა და შეიძლებოდა სხვა ობიექტს გაგზავნოდა.
  // ინახება ამ ჩანართში (sessionStorage) — გვერდის თავიდან ჩატვირთვისას ნაწერი არ იკარგება.
  var DR = {};
  try { DR = JSON.parse(sessionStorage.getItem('gm_chat_drafts_' + ME) || '{}') || {}; } catch (e) { DR = {}; }
  function drSave() { try { sessionStorage.setItem('gm_chat_drafts_' + ME, JSON.stringify(DR)); } catch (e) {} }
  function drKeep() { if (!S.unit) return; var t = $('gcText').value; if (t.trim()) DR[S.unit] = t.slice(0, 2000); else delete DR[S.unit]; drSave(); }
  function drLoad() { $('gcText').value = (S.unit && DR[S.unit]) || ''; autosize(); updateSend(); }
  /** გვერდი იხურება/თავიდან იტვირთება: ვერ გაგზავნილი (all=true: გაგზავნის პროცესში მყოფიც) ტექსტი მონახაზად რჩება */
  function keepTexts(all) {
    drKeep();
    S.pending.forEach(function (x) { if (x.b && (all || x.failed) && !x._kept) { x._kept = 1; DR[x.unit] = (x.b + (DR[x.unit] ? '\n' + DR[x.unit] : '')).slice(0, 2000); } });
    drSave();
  }
  window.addEventListener('pagehide', function () { try { keepTexts(false); } catch (e) {} });

  // ბიბლიოთეკის კითხვები მფლობელისთვის (📚 ღილაკზე რიცხვი)
  function libBadge(n) {
    var el = document.querySelector('#gcLib .gc-libn'); if (!el) return;
    el.hidden = !n; el.textContent = n || '';
    $('gcLib').setAttribute('aria-label', 'AI ბიბლიოთეკა' + (n ? ' — ' + n + ' კითხვა დასადასტურებლად' : ''));
  }
  // ---------------- ხმა / ვიბრაცია / სათაური ახალ შეტყობინებაზე ----------------
  // ბრაუზერი ხმას მხოლოდ ეკრანზე პირველი შეხების შემდეგ უშვებს — ამიტომ პირველ შეხებაზე ვამზადებთ.
  var AC = null;
  function muted() { try { return localStorage.getItem('gm_sound') === '0'; } catch (e) { return false; } }
  function unlock() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, unlock, { passive: true }); });
  function tone(f, t, len) { var o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + len + 0.02); }
  function ding() {
    if (muted()) return;
    window.__gcDings = (window.__gcDings || 0) + 1;
    // „ტუნ ტუნ ტუნ“ — სამი მკაფიო, გრძელი ტონი + სამმაგი ვიბრაცია
    try { if (AC && AC.state === 'running') { var t = AC.currentTime + 0.02; tone(988, t, 0.3); tone(988, t + 0.42, 0.3); tone(1175, t + 0.84, 0.42); } } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([220, 140, 220, 140, 320]); } catch (e) {}
  }
  var baseTitle = document.title;
  function setTitle(n) { document.title = n ? '(' + n + ') ' + baseTitle : baseTitle; }
  function paintMute() { var b = $('gcMute'); if (!b) return; var m = muted(); b.textContent = m ? '🔕' : '🔔'; b.setAttribute('aria-pressed', String(!m)); b.setAttribute('aria-label', m ? 'ხმა გამორთულია — ჩართვა' : 'ხმა ჩართულია — გამორთვა'); }
  if ($('gcMute')) $('gcMute').addEventListener('click', function () { unlock(); try { localStorage.setItem('gm_sound', muted() ? '1' : '0'); } catch (e) {} paintMute(); if (!muted()) ding(); toast(muted() ? 'ხმა გამოირთო' : 'ხმა ჩაირთო'); });
  paintMute();
  // ერთი შეტყობინება — ერთი ხმა, რამდენი ჩანართიც არ უნდა იყოს გახსნილი (ჩატი + პანელი + HR):
  // ბოლო „გახმოვანებული“ შეტყობინების ნომერი საერთოა ამ ბრაუზერის ყველა ჩანართისთვის.
  var dingMem = 0;
  function dingId() { try { return Math.max(dingMem, +localStorage.getItem('gm_ding_id') || 0); } catch (e) { return dingMem; } }
  function news(id, quiet) {
    id = +id || 0; if (!id || id <= dingId()) return false;
    dingMem = id; try { localStorage.setItem('gm_ding_id', String(id)); } catch (e) {}
    return !quiet;
  }
  var lastTotal = null, noted = 0;
  /** სიის განახლებისას: სხვა ჩატში ახალი შეტყობინება → ხმა + შეტყობინება ზემოთ (u.top — ბოლო წაუკითხავის ნომერი) */
  function noticeUnits(units) {
    var total = 0, top = null;
    units.forEach(function (u) { total += u.unread || 0; if (u.unread && (u.id !== S.unit || document.hidden) && (!top || (u.top || 0) > (top.top || 0))) top = u; });
    var id = top ? (top.top || 0) : 0;
    if (lastTotal === null) news(id, true);                 // გვერდი ახლა გაიხსნა — რაც უკვე ელოდა, ხმას არ იღებს
    else if (id > noted) {
      if (news(id)) ding();
      if (S.unit && top.id !== S.unit && !document.hidden) toast('💬 ' + (top.title || top.name) + ': ' + (top.last || 'ახალი შეტყობინება'));
    }
    if (id > noted) noted = id;
    lastTotal = total; setTitle(total);
  }

  // ---------------- list ----------------
  function loadUnits() {
    return req('GET', API + '/units').then(function (j) {
      S.units = j.units || []; S.archived = j.archived || []; synced('l', j);
      libBadge(j.libPending); noticeUnits(S.units);
      // თანამშრომელი პირველად პირდაპირ თავისი ფილიალის ჩატში შედის (უკან — სია: საერთო არხი, ჯგუფები)
      if (!B.staff && !S.unit && !B.open && !S._autoOpened) { S._autoOpened = 1; var own = S.units.find(function (x) { return x.kind === 'branch'; }); if (own) openUnit(own.id, true); }
      paintSeg(); paintList();
      if (B.open && !S.unit && S.units.some(function (u) { return u.id === B.open; })) { var o = B.open; B.open = ''; S._autoOpened = 1; openUnit(o, true); }
      if (wide.matches && !S.unit && S.units.length) { $('gcThread').classList.add('none'); $('gcThread').hidden = false; }
    }).catch(function (e) { if (e.message !== 'auth') $('gcRows').innerHTML = '<div class="gc-empty">სია ვერ ჩაიტვირთა. შეამოწმე ინტერნეტი.</div>'; });
  }
  function paintSeg() {
    // 2026-12-13: ფილტრის ღილაკები აღარ არის — ერთი სია: წაუკითხავი → პასუხი სჭირდება → დანარჩენი
    var seg = $('gcSeg'); seg.innerHTML = ''; seg.hidden = true; S.filter = 'all'; return;
    var needs = S.units.filter(function (u) { return u.needs; }).length;
    if (!needs && S.filter === 'needs') S.filter = 'all';
    var opts = [['needs', 'პასუხი სჭირდება · ' + needs], ['all', 'ყველა'], ['unread', 'წაუკითხავი']];
    seg.innerHTML = opts.map(function (o) { return '<button type="button" role="tab" data-f="' + o[0] + '" aria-selected="' + (S.filter === o[0]) + '">' + esc(o[1]) + '</button>'; }).join('');
  }
  function paintList() {
    var q = S.q.toLowerCase();
    var grp = function (u) { return u.unread > 0 ? 0 : (u.needs || u.sg > 0) ? 1 : 2; };
    var rows = S.units.filter(function (u) { return !q || (u.name + ' ' + u.code).toLowerCase().indexOf(q) >= 0; })
      .sort(function (a, b) { return grp(a) - grp(b) || (b.lastId || 0) - (a.lastId || 0); });
    var LBL = ['წაუკითხავი', 'პასუხი სჭირდება', 'დანარჩენი'], prevG = -1;
    $('gcRows').innerHTML = rows.length ? rows.map(function (u) {
      var g = grp(u), head = '';
      if (B.staff && g !== prevG) { head = '<div class="gc-sec">' + LBL[g] + '</div>'; prevG = g; }
      return head + rowHtml(u);
    }).join('') : '<div class="gc-empty">ჩატი ვერ მოიძებნა</div>';
    // 2026-12-14: დახურული ჯგუფები — მფლობელს სიის ბოლოში, „აღდგენა“ ღილაკით
    if (B.owner && !q && S.archived && S.archived.length) {
      $('gcRows').insertAdjacentHTML('beforeend', '<div class="gc-sec">დახურული ჯგუფები</div>' + S.archived.map(function (g) {
        return '<div class="gc-arch"><span class="gc-code">🗄</span><span class="nm">' + esc(g.name) + '</span><button type="button" data-restore="' + g.id + '">აღდგენა</button></div>';
      }).join(''));
    }
  }
  function rowHtml(u) {
    {
      var cnt = (u.sg ? '<span class="gc-flag ai">🤖 ' + u.sg + '</span>' : '') + (u.unread ? '<span class="gc-cnt' + (u.needs ? ' q' : '') + '">' + u.unread + '</span>' : (u.needs && !u.sg ? '<span class="gc-flag">პასუხი</span>' : ''));
      return '<button type="button" class="gc-row' + (u.unread ? ' un' : '') + '" data-u="' + esc(u.id) + '"' + (S.unit === u.id ? ' aria-current="true"' : '') + '>' +
        '<span class="gc-code">' + esc(u.code || (u.title || u.name || '—').slice(0, 2)) + '</span><span style="min-width:0"><span class="nm" style="display:block">' + esc(u.title || u.name) + '</span><span class="lm" style="display:block">' + esc(u.last || 'შეტყობინება ჯერ არ არის') + '</span></span>' +
        '<span class="rt">' + esc(when(u.at)) + cnt + '</span></button>';
    }
  }

  // ---------------- thread ----------------
  function openUnit(id, replace) {
    var u = S.units.find(function (x) { return x.id === id; }); if (!u) return;
    drKeep();
    S.unit = id; S.loaded = null; S.msgs = []; S.more = false; S.seen = 0; S.atts = []; S.newLine = null; paintAtt(); drLoad();
    $('gcCode').textContent = u.code || (u.title || u.name || '—').slice(0, 2); $('gcTitle').textContent = u.title || u.name; $('gcSub').textContent = '';
    $('gcMsgs').innerHTML = '<div class="gc-empty">იტვირთება…</div>';
    $('gcThread').classList.remove('none'); $('gcThread').hidden = false;
    if (!wide.matches) $('gcList').hidden = true;
    $('gcBack').hidden = false;
    try { history[replace ? 'replaceState' : 'pushState']({ u: id, p: replace ? 0 : 1 }, '', '?u=' + encodeURIComponent(id)); } catch (e) {}
    S.kind = u.kind || 'branch'; $('gcEdit').hidden = true;
    paintList(); paintChips();
    req('GET', API + '/u/' + encodeURIComponent(id)).then(function (j) {
      if (S.unit !== id) return false;
      synced('t', j);
      S.msgs = j.messages || []; S.more = !!j.more; S.seen = j.seen || 0; S.kind = j.kind || 'branch';
      // 2026-12-14: ხაზი „ახალი შეტყობინებები“ — პირველი წაუკითხავის წინ (თუ ამ ჩატში ადრე უკვე ვყოფილვარ)
      S.newLine = typeof j.myRead === 'number' && S.msgs.length ? { from: j.myRead, to: S.msgs[S.msgs.length - 1].id } : null;
      $('gcSub').textContent = j.kind === 'group' ? '🔒 ' + ((j.names || []).length ? 'შენ, ' + j.names.join(', ') : 'მხოლოდ შენ')
        : j.kind === 'all' ? 'აქ დაწერილი ყველა ობიექტის ჩატში მიდის შენი სახელით'
        : (j.members ? j.members + ' თანამშრომელი · ' : '') + 'ადმინისტრაცია';
      $('gcEdit').hidden = !(j.kind === 'group' && j.canEdit);
      var cw = j.canWrite !== false; $('gcForm').hidden = !cw; $('gcNote').hidden = cw;
      paintChips();
      return fillUnread(id, 0);
    }).then(function (go) {
      if (S.unit !== id || go === false) return;
      S.loaded = id;
      paintMsgs(true);
      // ბევრი წაუკითხავისას ჩატი პირველ ახალზე იხსნება და არა ბოლოში — შუაში არაფერი გამოგრჩება; წაკითხულად ბოლომდე ჩასვლისას ინიშნება
      var nl = $('gcNewLine'), sc = $('gcScroll');
      if (nl) { sc.scrollTop += nl.getBoundingClientRect().top - sc.getBoundingClientRect().top - 10; S.stick = nearBottom(); $('gcDown').hidden = S.stick; if (!S.stick) $('gcDown').querySelector('span').textContent = ''; }
      markRead(); startPoll();
    }).catch(function (e) {
      if (e.message === 'auth') return;
      if (e.status === 404 || e.status === 403) return lostUnit(id);
      $('gcMsgs').innerHTML = '<div class="gc-empty">ჩატი ვერ ჩაიტვირთა.</div>';
    });
  }
  /** ბევრი წაუკითხავი: ვტვირთავთ უკან, სანამ პირველი წაუკითხავი არ გამოჩნდება (მაქს. 6 ნაწილი = 180 შეტყობინება) */
  function fillUnread(id, n) {
    if (S.unit !== id || !S.newLine || !S.more || !S.msgs.length || S.msgs[0].id <= S.newLine.from || n >= 6) return Promise.resolve();
    return req('GET', API + '/u/' + encodeURIComponent(id) + '?before=' + S.msgs[0].id).then(function (j) {
      if (S.unit !== id) return;
      S.msgs = (j.messages || []).concat(S.msgs); S.more = !!j.more;
      return fillUnread(id, n + 1);
    }).catch(function () {});
  }
  /** ჩატი აღარ არის ჩემთვის (ჯგუფიდან ამომიღეს, სხვა ფილიალში გადამიყვანეს, ჯგუფი დაიხურა) */
  function lostUnit(id) { if (S.unit !== id) return; toast('ეს ჩატი შენთვის აღარ არის ხელმისაწვდომი.'); closeUnit(); }
  function closeUnit() {
    drKeep(); stopPoll(); S.unit = null; $('gcText').value = ''; autosize(); updateSend();
    $('gcList').hidden = false;
    if (wide.matches) $('gcThread').classList.add('none'); else $('gcThread').hidden = true;
    try { history.replaceState({}, '', location.pathname); } catch (e) {}
    loadUnits();
  }
  function paintChips() {
    if (S.kind && S.kind !== 'branch') { $('gcChips').innerHTML = ''; return; }   // ანგარიში/საკითხი — მხოლოდ ფილიალის ჩატში
    var c = '<button type="button" data-chip="report">📷 ანგარიში</button>';
    if (B.issue) c += '<a class="hot" href="' + esc(B.issue) + '">⚠ საკითხი</a>';
    $('gcChips').innerHTML = c;
  }
  function sgHtml(m) {
    var ed = S.editing === m.id, ai = m.ai || {};
    var src = (ai.src || []).map(function (x) { return esc(x.t); }).join(' · ');
    return '<div class="gc-m me sg" data-id="' + m.id + '"><div class="gc-sg" data-sid="' + m.id + '">' +
      '<div class="gc-sg-h">🤖 შემოთავაზება <span>· ხედავს მხოლოდ ადმინისტრაცია</span></div>' +
      (ai.q ? '<div class="gc-sg-q">კითხვა: „' + esc(ai.q) + '“</div>' : '') +
      (ed ? '<textarea class="gc-sg-t" maxlength="2000" aria-label="პასუხის შესწორება">' + esc(S.editText != null ? S.editText : m.b) + '</textarea>'
          : '<div class="gc-sg-b">' + esc(m.b) + '</div>') +
      (src ? '<div class="gc-sg-src">📚 ' + src + '</div>' : '') +
      '<div class="gc-sg-a">' + (ed
        ? '<button type="button" class="pri" data-sa="send">✓ გაგზავნა</button><button type="button" data-sa="cancel">გაუქმება</button>'
        : '<button type="button" class="pri" data-sa="send">✓ გაგზავნა</button><button type="button" data-sa="edit">✎ შესწორება</button><button type="button" class="no" data-sa="dismiss">✕ არ გამოდგება</button>') +
      '</div></div></div>';
  }
  function msgHtml(m, prev) {
    var html = '', d = day(m.t);
    if (m.st === 'suggested') {
      if (!prev || day(prev.t) !== d) html += '<div class="gc-day">' + esc(dayLabel(d)) + '</div>';
      return html + sgHtml(m);
    }
    if (!prev || day(prev.t) !== d) html += '<div class="gc-day">' + esc(dayLabel(d)) + '</div>';
    var ai = m.k === 'ai', mine = m.mine || (ai && B.staff);
    if (ai && B.staff) html += '<div class="gc-who" style="color:#1f6b2a;align-self:flex-end;margin-right:6px">🤖 ' + esc(m.n || '') + (m.ai && m.ai.by ? ' · გააგზავნა ' + esc(m.ai.by) : '') + (m.ai && m.ai.edited ? ' · შესწორებით' : '') + '</div>';
    var showWho = !mine && (!prev || prev.a !== m.a || prev.k !== m.k || day(prev.t) !== d || (Date.parse(m.t) - Date.parse(prev.t)) > 10 * 60000);
    if (showWho) html += '<div class="gc-who" style="color:' + color(m.a, m.r) + '">' + (m.r === 'admin' || m.r === 'manager' ? '👑 ' : '') + esc(m.n || '') + '</div>';
    var pics = '';
    if (m.pics && m.pics.length) {
      pics = '<div class="gc-pics n' + Math.min(m.pics.length, 4) + '">' + m.pics.map(function (p, i) {
        var ar = m.pics.length === 1 && p.w && p.h ? ' style="aspect-ratio:' + p.w + '/' + p.h + '"' : '';
        return '<button type="button" class="gc-pic" data-pic="' + m.id + ':' + i + '" aria-label="ფოტო ' + (i + 1) + ' — გადიდება"' + ar + '><img loading="lazy" src="' + esc(p.local || p.s) + '" alt=""></button>';
      }).join('') + '</div>';
    }
    var body = m.b ? '<button type="button" class="gc-b" data-mid="' + m.id + '">' + esc(m.b) + (ai ? '<span class="gc-tag" style="display:block;width:max-content">🤖 ავტომატური პასუხი</span>' : '') + '</button>' : '';
    var rx = '';
    if (m.rx && (m.rx.ok || m.rx.no)) {
      rx = '<div class="gc-rx">' + (m.rx.ok ? '<span class="' + (m.rx.me === 'ok' ? 'mine' : '') + '">✅ ' + m.rx.ok + '</span>' : '') + (m.rx.no ? '<span class="' + (m.rx.me === 'no' ? 'mine' : '') + '">❌ ' + m.rx.no + '</span>' : '') + '</div>';
    }
    var tick = mine && !ai ? (m.pending ? ' · იგზავნება…' : m.failed ? ' · ვერ გაიგზავნა — <button type="button" data-retry="' + m.id + '" style="border:0;background:none;color:#b71c1c;font-weight:800;text-decoration:underline;cursor:pointer;padding:0">თავიდან</button>' : (S.seen >= m.id ? ' ✓✓' : ' ✓')) : '';
    if (m.bc) rx = '<span class="gc-bc">📣 ყველა ობიექტზე</span>' + rx;
    html += '<div class="gc-m ' + (mine ? 'me' : 'them') + (ai ? ' ai' : '') + (m.pending ? ' pending' : '') + (m.failed ? ' failed' : '') + '" data-id="' + m.id + '">' + pics + body + rx + '<div class="gc-meta">' + esc(m.t ? hm(m.t) : '') + tick + '</div></div>';
    return html;
  }
  function allMsgs() { return S.msgs.concat(S.pending.filter(function (x) { return x.unit === S.unit; })); }   // ვერ გაგზავნილი მხოლოდ თავის ჩატში ჩანს
  function paintMsgs(toBottom) {
    var sc = $('gcScroll'), wasBottom = nearBottom(), oldH = sc.scrollHeight, oldTop = sc.scrollTop;
    var list = allMsgs(), html = '';
    // ხაზი პირველი წაუკითხავის წინ (რაც ჩატის გახსნისას ელოდა; ძველების ჩატვირთვისას ზემოთ ინაცვლებს)
    var nl = S.newLine, nlDone = !nl;
    for (var i = 0; i < list.length; i++) {
      var x = list[i];
      if (!nlDone && typeof x.id === 'number' && x.id > nl.from && x.id <= nl.to && !x.mine && x.a !== ME && x.st !== 'suggested') { html += '<div class="gc-new" id="gcNewLine">ახალი შეტყობინებები</div>'; nlDone = true; }
      html += msgHtml(x, list[i - 1]);
    }
    $('gcMsgs').innerHTML = html || '<div class="gc-empty">ჯერ შეტყობინება არ არის — დაიწყე საუბარი 👋</div>';
    $('gcOlder').hidden = !S.more;
    if (S.editing) { var ta = document.querySelector('.gc-sg-t'); if (ta && document.activeElement !== ta) { ta.focus(); try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {} } }
    if (toBottom || wasBottom) { sc.scrollTop = sc.scrollHeight; $('gcDown').hidden = true; S.stick = true; }
    else if (toBottom === false) { sc.scrollTop = oldTop + (sc.scrollHeight - oldH); }
  }
  function nearBottom() { var sc = $('gcScroll'); return sc.scrollHeight - sc.scrollTop - sc.clientHeight < 80; }
  function loadOlder() {
    if (!S.more || S.loadingOlder || !S.msgs.length) return;
    S.loadingOlder = true;
    var id = S.unit;
    req('GET', API + '/u/' + encodeURIComponent(id) + '?before=' + S.msgs[0].id).then(function (j) {
      if (S.unit !== id) return;
      S.msgs = (j.messages || []).concat(S.msgs); S.more = !!j.more; paintMsgs(false);
    }).catch(function () { toast('ძველი შეტყობინებები ვერ ჩაიტვირთა.'); }).then(function () { S.loadingOlder = false; });
  }
  function lastId() { return S.msgs.length ? S.msgs[S.msgs.length - 1].id : 0; }
  function markRead() {
    if (!S.unit || document.hidden || !nearBottom()) return;
    var id = lastId(); if (!id || S._readSent === S.unit + ':' + id) return;
    S._readSent = S.unit + ':' + id;
    req('POST', API + '/u/' + encodeURIComponent(S.unit) + '/read', { last: id }).catch(function () { S._readSent = null; });
    var u = S.units.find(function (x) { return x.id === S.unit; }); if (u) { u.unread = 0; paintList(); }
  }
  function poll() {
    if (!S.unit || S.loaded !== S.unit || document.hidden || P.tBusy) return;   // ჩატი ჯერ იტვირთება → ველოდებით
    var id = S.unit, again = false; P.tBusy = true;
    req('GET', API + '/u/' + encodeURIComponent(id) + '/poll?after=' + lastId()).then(function (j) {
      if (S.unit !== id) return;
      synced('t', j);
      var known = {}; S.msgs.forEach(function (m) { known[m.id] = 1; });
      var fresh = (j.messages || []).filter(function (m) { return !known[m.id]; });
      var changed = fresh.length > 0 || (j.seen || 0) !== S.seen;
      S.seen = j.seen || 0;
      if (j.gone && j.gone.length) {
        var g = {}; j.gone.forEach(function (x) { g[x] = 1; });
        var before = S.msgs.length;
        S.msgs = S.msgs.filter(function (m) { return !(m.st === 'suggested' && g[m.id] && S.editing !== m.id); });
        if (S.msgs.length !== before) changed = true;
      }
      if (j.rx) S.msgs.forEach(function (m) { var r = j.rx[m.id] || null; if (JSON.stringify(r) !== JSON.stringify(m.rx || null)) { m.rx = r; changed = true; } });
      var top = 0; fresh.forEach(function (m) { if (!m.mine && m.id > top) top = m.id; });
      if (top) { if (news(top)) ding(); if (top > noted) noted = top; }
      if (fresh.length) {
        var bottom = nearBottom();
        S.msgs = S.msgs.concat(fresh).sort(function (x, y) { return x.id - y.id; });   // გვიან ჩაწერილი პატარა ნომერი თავის ადგილზე ჯდება
        paintMsgs(bottom ? true : null);
        if (!bottom) { var d = $('gcDown'); d.hidden = false; d.querySelector('span').textContent = fresh.length; }
      } else if (changed) paintMsgs(null);
      markRead();
      if (j.more) again = true;   // 100-ზე მეტი ახალი — დანარჩენს მაშინვე ვითხოვთ
    }).catch(function (e) { if (e && (e.status === 404 || e.status === 403)) lostUnit(id); })
      .then(function () { P.tBusy = false; P.tAt = Date.now(); if (again && S.unit === id) setTimeout(poll, 150); });
  }
  function startPoll() { P.tAt = Date.now(); }   // გახსნილ ჩატს „სიგნალი“ უვლის (იხ. ბოლოში: tick)
  function stopPoll() { P.tBusy = false; }

  // ---------------- send ----------------
  function shrink(file) {
    // ტელეფონის დიდი ფოტო (და iPhone-ის HEIC) ბრაუზერშივე მცირდება 1600px JPEG-მდე — ატვირთვა სწრაფია
    return new Promise(function (res) {
      if (!/^image\//.test(file.type) && !/\.(heic|heif)$/i.test(file.name)) return res(null);
      if (file.type === 'image/gif' && file.size <= 15 * 1024 * 1024) return res({ blob: file, url: URL.createObjectURL(file) });   // მოძრავი GIF არ იკუმშება
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
        var c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) { URL.revokeObjectURL(url); res(b ? { blob: b, url: URL.createObjectURL(b) } : { blob: file, url: url }); }, 'image/jpeg', 0.82);
      };
      img.onerror = function () { res(/^image\/(jpeg|png|webp|gif)$/.test(file.type) ? { blob: file, url: url } : null); };
      img.src = url;
    });
  }
  function addFiles(files) {
    var list = Array.prototype.slice.call(files || []);
    if (S.atts.length + list.length > 6) { toast('ერთად მაქსიმუმ 6 ფოტო.'); list = list.slice(0, 6 - S.atts.length); }
    Promise.all(list.map(shrink)).then(function (rs) {
      var bad = 0; rs.forEach(function (r) { if (r) S.atts.push(r); else bad++; });
      if (bad) toast('ზოგი ფაილი ფოტო არ არის.');
      paintAtt(); updateSend();
    });
  }
  function paintAtt() {
    var box = $('gcAtt');
    box.hidden = !S.atts.length;
    box.innerHTML = S.atts.map(function (a, i) { return '<div><img src="' + a.url + '" alt=""><button type="button" data-rm="' + i + '" aria-label="ფოტოს მოშორება">×</button></div>'; }).join('');
  }
  function updateSend() { $('gcSend').disabled = !$('gcText').value.trim() && !S.atts.length; }
  function autosize() { var t = $('gcText'); t.style.height = 'auto'; t.style.height = Math.min(140, t.scrollHeight) + 'px'; }
  function send(item) {
    var unit = item.unit, fd = new FormData();
    if (item.b) fd.append('body', item.b);
    fd.append('key', item.key);
    (item.blobs || []).forEach(function (b, i) { fd.append('photos[]', b, 'photo' + i + (b.type === 'image/gif' ? '.gif' : '.jpg')); });
    item.pending = true; item.failed = false; paintMsgs(true);
    req('POST', API + '/u/' + encodeURIComponent(unit), fd, true).then(function (j) {
      S.pending = S.pending.filter(function (x) { return x !== item; });
      if (S.unit === unit && j.message && !S.msgs.some(function (m) { return m.id === j.message.id; })) S.msgs.push(j.message);
      if (S.unit === unit) paintMsgs(true);
    }).catch(function (e) {
      if (e.message === 'auth') return;
      item.pending = false; item.failed = true; if (S.unit === unit) paintMsgs(null);
      toast(e.status === 422 && e.message ? e.message
        : e.status === 403 || e.status === 404 ? 'ვერ გაიგზავნა: ამ ჩატში ვეღარ წერ.'
        : e.status === 429 ? 'ძალიან ხშირად აგზავნი. დაელოდე ნახევარი წუთი და დააჭირე „თავიდან“.'
        : e.status === 413 ? 'ვერ გაიგზავნა: ფოტოები ძალიან დიდია.'
        : e.status >= 500 ? 'ვერ გაიგზავნა: სერვერის შეცდომა. დააჭირე „თავიდან“.'
        : 'ვერ გაიგზავნა. შეამოწმე ინტერნეტი და დააჭირე „თავიდან“.');
    });
  }

  // ---------------- reactions ----------------
  var pickFor = null;
  function openPick(mid, el) {
    var m = S.msgs.find(function (x) { return x.id === mid; }); if (!m) return;
    var p = $('gcPick'), r = el.getBoundingClientRect(), me = m.rx && m.rx.me;
    p.innerHTML = '<button type="button" data-rx="ok" aria-pressed="' + (me === 'ok') + '" aria-label="✅ თანხმობა">✅</button><button type="button" data-rx="no" aria-pressed="' + (me === 'no') + '" aria-label="❌ არა">❌</button>' +
      (B.teach && B.lib && m.b ? '<button type="button" data-lib="' + m.id + '" aria-label="ბიბლიოთეკაში დამატება" title="ბიბლიოთეკაში დამატება">📚</button>' : '');
    p.classList.add('on'); p.setAttribute('aria-hidden', 'false');
    var top = r.top - 60; if (top < 70) top = r.bottom + 8;
    p.style.top = top + 'px'; p.style.left = Math.max(8, Math.min(window.innerWidth - 120, r.left)) + 'px';
    pickFor = mid; p.querySelector('button').focus();
  }
  function closePick() { var p = $('gcPick'); p.classList.remove('on'); p.setAttribute('aria-hidden', 'true'); pickFor = null; }

  // ---------------- viewer ----------------
  var V = { list: [], i: 0, back: null };
  function vShow() { var v = $('gcViewer'); v.querySelector('img').src = V.list[V.i]; v.querySelector('.vc').textContent = V.list.length > 1 ? (V.i + 1) + ' / ' + V.list.length : ''; v.querySelector('.vp').hidden = v.querySelector('.vn').hidden = V.list.length < 2; }
  function vHide() { var v = $('gcViewer'); if (v.hidden) return; v.hidden = true; v.querySelector('img').removeAttribute('src'); if (V.back) try { V.back.focus(); } catch (e) {} }
  // 2026-12-14: ტელეფონის „უკან“ ღილაკი გახსნილ ფოტოს/ფანჯარას ხურავს და ჩატიდან აღარ აგდებს.
  // ფანჯრის გახსნისას ისტორიაში ერთი ჩანაწერი ემატება; დახურვა = ერთი ნაბიჯი უკან.
  function modalPush(tag) { try { var st = {}, cur = history.state || {}; for (var k in cur) st[k] = cur[k]; st.m = tag; history.pushState(st, '', location.href); } catch (e) {} }
  function modalPop(tag, hide) {
    return new Promise(function (res) {
      if (history.state && history.state.m === tag) {
        S._popWait = res; try { history.back(); } catch (e) {}
        setTimeout(function () { if (S._popWait === res) { S._popWait = null; hide(); res(); } }, 500);
      } else { hide(); res(); }
    });
  }
  function vClose() { return modalPop('v', vHide); }

  // ---------------- events ----------------
  $('gcRows').addEventListener('click', function (e) {
    var rs = e.target.closest('[data-restore]');
    if (rs) {
      if (rs.disabled) return; rs.disabled = true;
      req('POST', API + '/groups/' + rs.getAttribute('data-restore') + '/restore', {}).then(function (j) {
        toast('ჯგუფი აღდგა.');
        return req('GET', API + '/units').then(function (r) { S.units = r.units || []; S.archived = r.archived || []; paintList(); openUnit(j.unit); });
      }).catch(function (er) { rs.disabled = false; toast(er.message || 'ვერ აღდგა.'); });
      return;
    }
    var b = e.target.closest('[data-u]'); if (b) openUnit(b.getAttribute('data-u'));
  });
  $('gcSeg').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (!b) return; S.filter = b.getAttribute('data-f'); paintSeg(); paintList(); });
  $('gcQ').addEventListener('input', function () { S.q = this.value.trim(); paintList(); });
  // „‹“: თუ ჩატი სიიდან გავხსენით — ბრაუზერის უკან; თუ პირდაპირ ბმულით (?u=…) — სიაზე, გვერდიდან გაუსვლელად
  $('gcBack').addEventListener('click', function () { if (history.state && history.state.u && history.state.p && !wide.matches) history.back(); else closeUnit(); });
  window.addEventListener('popstate', function (e) {
    var modal = false;
    if (!$('gcViewer').hidden) { vHide(); modal = true; }
    if (!$('gcGroup').hidden) { gHide(); modal = true; }
    if (S._popWait) { var r = S._popWait; S._popWait = null; r(); modal = true; }
    if (e.state && e.state.m) return;                       // „წინ“ ღილაკით დახურულ ფანჯარაზე — არაფერი
    if (e.state && e.state.u) { if (e.state.u !== S.unit) openUnit(e.state.u, true); } else if (S.unit && !modal) closeUnit();
  });
  $('gcOlder').addEventListener('click', loadOlder);
  // ფოტო ჩატვირთვისას სიმაღლე იცვლება — თუ ბოლოში ვიყავით, ბოლოში ვრჩებით
  $('gcMsgs').addEventListener('load', function () { if (S.stick) { var sc = $('gcScroll'); sc.scrollTop = sc.scrollHeight; } }, true);
  $('gcScroll').addEventListener('scroll', function () { S.stick = nearBottom(); }, { passive: true });
  $('gcScroll').addEventListener('scroll', function () { if (this.scrollTop < 120) loadOlder(); if (nearBottom()) { $('gcDown').hidden = true; markRead(); } closePick(); }, { passive: true });
  $('gcDown').addEventListener('click', function () { var sc = $('gcScroll'); sc.scrollTop = sc.scrollHeight; this.hidden = true; markRead(); });
  var drT = null;
  $('gcText').addEventListener('input', function () { autosize(); updateSend(); clearTimeout(drT); drT = setTimeout(drKeep, 400); });
  $('gcText').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && (wide.matches || e.ctrlKey || e.metaKey)) { e.preventDefault(); $('gcForm').requestSubmit(); } });
  $('gcFile').addEventListener('change', function () { addFiles(this.files); this.value = ''; });
  $('gcAtt').addEventListener('click', function (e) { var b = e.target.closest('[data-rm]'); if (!b) return; var a = S.atts.splice(+b.getAttribute('data-rm'), 1)[0]; try { URL.revokeObjectURL(a.url); } catch (x) {} paintAtt(); updateSend(); });
  $('gcChips').addEventListener('click', function (e) { if (e.target.closest('[data-chip=report]')) $('gcFile').click(); });
  $('gcForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!S.unit) return;
    var t = $('gcText').value.trim();
    if (!t && !S.atts.length) return;
    var item = { id: 'p' + uuid(), key: uuid(), unit: S.unit, b: t || null, mine: true, a: ME, k: 'human', t: new Date().toISOString(),
      pics: S.atts.map(function (a, i) { return { local: a.url, s: a.url, f: a.url, i: i }; }), blobs: S.atts.map(function (a) { return a.blob; }) };
    S.pending.push(item); S.atts = []; paintAtt();
    $('gcText').value = ''; autosize(); updateSend(); clearTimeout(drT); drKeep();
    send(item);
  });
  $('gcMsgs').addEventListener('input', function (e) { if (e.target.classList.contains('gc-sg-t')) S.editText = e.target.value; });
  $('gcMsgs').addEventListener('click', function (e) {
    var sa = e.target.closest('[data-sa]');
    if (sa) {
      var sid = +sa.closest('[data-sid]').getAttribute('data-sid'), act = sa.getAttribute('data-sa');
      var sm = S.msgs.find(function (x) { return x.id === sid; });
      if (act === 'edit') { S.editing = sid; S.editText = sm ? sm.b : ''; paintMsgs(null); return; }
      if (act === 'cancel') { S.editing = null; S.editText = null; paintMsgs(null); return; }
      if (sa.disabled) return;
      var body = S.editing === sid ? (S.editText || '').trim() : null;
      if (act === 'send' && body === '') { toast('პასუხი ცარიელია.'); return; }
      sa.disabled = true;
      req('POST', API + '/m/' + sid + '/suggestion', { action: act, body: body }).then(function (j) {
        S.msgs = S.msgs.filter(function (x) { return x.id !== sid; });
        if (j.message && !S.msgs.some(function (x) { return x.id === j.message.id; })) S.msgs.push(j.message);
        S.editing = null; S.editText = null; paintMsgs(act === 'send');
        toast(act === 'send' ? (body && sm && body !== sm.b ? 'გაიგზავნა. შესწორება ბიბლიოთეკაში დასადასტურებლად ჩაჯდა.' : 'გაიგზავნა.') : 'შემოთავაზება მოიხსნა.');
      }).catch(function (er) {
        sa.disabled = false;
        if (er.status === 409) { S.msgs = S.msgs.filter(function (x) { return x.id !== sid; }); S.editing = null; paintMsgs(null); }
        toast(er.message && er.status ? er.message : 'ვერ მოხერხდა. სცადე თავიდან.');
      });
      return;
    }
    var r = e.target.closest('[data-retry]');
    if (r) { var it = S.pending.find(function (x) { return x.id === r.getAttribute('data-retry'); }); if (it) send(it); return; }
    var p = e.target.closest('[data-pic]');
    if (p) {
      var k = p.getAttribute('data-pic').split(':'), m = allMsgs().find(function (x) { return String(x.id) === k[0]; });
      if (m) { V.list = m.pics.map(function (x) { return x.local || x.f; }); V.i = +k[1]; V.back = p; $('gcViewer').hidden = false; modalPush('v'); vShow(); $('gcViewer').querySelector('.vx').focus(); }
      return;
    }
    var b = e.target.closest('[data-mid]');
    if (b && !String(b.getAttribute('data-mid')).startsWith('p')) { var id = +b.getAttribute('data-mid'); if (pickFor === id) closePick(); else openPick(id, b); }
  });
  $('gcPick').addEventListener('click', function (e) {
    var lb = e.target.closest('[data-lib]');
    if (lb) { location.href = B.lib + '?from=' + lb.getAttribute('data-lib'); return; }
    var b = e.target.closest('[data-rx]'); if (!b || !pickFor) return;
    var id = pickFor, v = b.getAttribute('data-rx'); closePick();
    req('POST', API + '/m/' + id + '/react', { value: v }).then(function (j) {
      var m = S.msgs.find(function (x) { return x.id === id; }); if (m) { m.rx = j.rx; paintMsgs(null); }
    }).catch(function () { toast('ვერ შეინახა. სცადე თავიდან.'); });
  });
  document.addEventListener('click', function (e) { if (pickFor && !e.target.closest('#gcPick') && !e.target.closest('[data-mid]')) closePick(); });
  $('gcViewer').addEventListener('click', function (e) {
    var b = e.target.closest('[data-v]'); if (!b) { if (e.target === this) vClose(); return; }
    var a = b.getAttribute('data-v'); if (a === 'x') return vClose();
    V.i = (V.i + Number(a) + V.list.length) % V.list.length; vShow();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!$('gcViewer').hidden) vClose(); else if (pickFor) closePick(); }
    if (!$('gcViewer').hidden && V.list.length > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { V.i = (V.i + (e.key === 'ArrowRight' ? 1 : -1) + V.list.length) % V.list.length; vShow(); }
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { if (S.unit) poll(); refreshList(); } });
  // ფოტოს ჩასმა (კომპიუტერზე Ctrl+V)
  $('gcText').addEventListener('paste', function (e) { var f = Array.prototype.filter.call((e.clipboardData || {}).files || [], function (x) { return /^image\//.test(x.type); }); if (f.length) { e.preventDefault(); addFiles(f); } });

  // ---------------- დახურული ჯგუფები ----------------
  var G = { people: null, sel: {}, id: null, q: '' };
  function gPaint() {
    var q = G.q.toLowerCase(), me = G.me;
    var rows = (G.people || []).filter(function (p) { return p.id !== me && (!q || (p.name + ' ' + p.unit).toLowerCase().indexOf(q) >= 0); });
    $('gcGList').innerHTML = rows.length ? rows.map(function (p) {
      return '<label class="gc-gp"><input type="checkbox" value="' + p.id + '"' + (G.sel[p.id] ? ' checked' : '') + '><span><b>' + (p.role !== 'employee' ? '👑 ' : '') + esc(p.name) + '</b><small>' + esc(p.unit || (p.role === 'admin' ? 'ადმინისტრაცია' : p.role === 'manager' ? 'მენეჯერი' : '')) + '</small></span></label>';
    }).join('') : '<div class="gc-empty">ვერ მოიძებნა</div>';
    var n = Object.keys(G.sel).filter(function (k) { return G.sel[k]; }).length;
    $('gcGCnt').textContent = n ? '· არჩეულია ' + n : '';
  }
  function gOpen(groupId) {
    G.id = groupId || null; G.sel = {}; G.q = ''; $('gcGQ').value = '';
    $('gcGroupT').textContent = G.id ? 'ჯგუფის შეცვლა' : 'ახალი დახურული ჯგუფი';
    $('gcGArch').hidden = !G.id; $('gcGName').value = G.id ? $('gcTitle').textContent : '';
    $('gcGList').innerHTML = '<div class="gc-empty">იტვირთება…</div>'; $('gcGroup').hidden = false; modalPush('g');
    var pp = G.people ? Promise.resolve() : req('GET', API + '/people').then(function (j) { G.people = j.people; G.me = j.me; });
    var gg = G.id ? req('GET', API + '/groups/' + G.id).then(function (j) { $('gcGName').value = j.name; j.members.forEach(function (m) { G.sel[m] = true; }); }) : Promise.resolve();
    Promise.all([pp, gg]).then(gPaint).catch(function (e) { toast(e.message); gClose(); });
    setTimeout(function () { $('gcGName').focus(); }, 30);
  }
  function gHide() { $('gcGroup').hidden = true; }
  function gClose() { return modalPop('g', gHide); }
  function gSave(archive) {
    var members = Object.keys(G.sel).filter(function (k) { return G.sel[k]; }).map(Number);
    return req('POST', API + '/groups', { id: G.id, name: $('gcGName').value.trim(), members: members, archive: archive ? 1 : 0 }).then(function (j) {
      toast(archive ? 'ჯგუფი დაიხურა.' : G.id ? 'ჯგუფი განახლდა.' : 'ჯგუფი შეიქმნა.');
      return gClose().then(function () { return req('GET', API + '/units'); }).then(function (r) {
        S.units = r.units || []; S.archived = r.archived || []; S.filter = 'all'; paintSeg(); paintList();
        if (archive) closeUnit(); else openUnit(j.unit, true);
      });
    }).catch(function (e) { toast(e.message); });
  }
  if ($('gcNew')) $('gcNew').addEventListener('click', function () { gOpen(null); });
  $('gcEdit').addEventListener('click', function () { if (S.unit && S.unit[0] === 'g') gOpen(+S.unit.slice(1)); });
  $('gcGList').addEventListener('change', function (e) { if (e.target.type === 'checkbox') { G.sel[e.target.value] = e.target.checked; gPaint(); } });
  $('gcGQ').addEventListener('input', function () { G.q = this.value.trim(); gPaint(); });
  $('gcGroup').addEventListener('click', function (e) { if (e.target === this || e.target.closest('[data-gclose]')) gClose(); });
  $('gcGForm').addEventListener('submit', function (e) { e.preventDefault(); gSave(false); });
  $('gcGArch').addEventListener('click', function () { if (confirm('დავხურო ჯგუფი? ჩატი სიიდან გაქრება ყველა წევრთან.')) gSave(true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('gcGroup').hidden) gClose(); });

  // ---------------- „სიგნალი“: სერვერს მხოლოდ მაშინ ვეკითხებით, როცა რამე შეიცვალა ----------------
  // სერვერი ყოველ ცვლილებაზე (შეტყობინება, ✅/❌, „ნახა“, AI) პატარა ფაილს /chat-pulse.txt ცვლის. მას ვკითხულობთ
  // (ჩვეულებრივი ფაილია — PHP-ს და ბაზას არ ეხება): გახსნილ ჩატში 3 წამში ერთხელ, სიაში 5 წამში, დამალულ ჩანართში 15 წამში —
  // და ჩატს/სიას მხოლოდ ცვლილებისას ვითხოვთ. დაზღვევა: წუთში ერთხელ მაინც.
  // თუ ფაილი მიუწვდომელია ან სერვერი მას ვერ წერს — ძველი რიტმი: გახსნილი ჩატი 3 წამში, სია 15 წამში ერთხელ.
  function refreshList() {
    if (P.lBusy) return; P.lBusy = true;
    req('GET', API + '/units').then(function (j) {
      synced('l', j);
      var mine = S.unit; S.units = j.units || []; S.archived = j.archived || [];
      // გახსნილ ჩატს თავისი განახლება უვლის; თუ ზემოთ ვარ აწეული და ახალი არ მინახავს — რიცხვი რჩება
      if (!document.hidden && nearBottom()) S.units.forEach(function (u) { if (u.id === mine) u.unread = 0; });
      libBadge(j.libPending); noticeUnits(S.units); paintSeg(); paintList();
    }).catch(function () {}).then(function () { P.lBusy = false; P.lAt = Date.now(); });
  }
  function decide(v) {
    var now = Date.now(), blind = P.off || P.fails >= 2, hid = document.hidden;
    if (S.unit && !hid && !P.tBusy) {
      var ta = now - P.tAt;
      if (blind ? ta >= 2500 : ((v !== null && v !== P.tVal) || ta >= 60000)) poll();
    }
    if (!P.lBusy) {
      var la = now - P.lAt;
      // ჩანართი არ ჩანს (სხვა ჩანართზე ან პროგრამაში ხარ): მხოლოდ სია — ხმისთვის და სათაურის რიცხვისთვის, უფრო იშვიათად
      if (hid ? (blind ? la >= 60000 : (v !== null && v !== P.lVal && la >= 5000) || la >= 300000)
              : (blind ? la >= 15000 : (v !== null && v !== P.lVal) || la >= 60000)) {
        // 2026-12-14: გახსნილ ჩატში სია მეორეხარისხოვანია — ყველა ეკრანი ერთ წამში რომ არ მივარდეს სერვერს, 0.2–1.7 წმ-ით ვფანტავთ
        if (S.unit && !hid && !blind) { if (!P.lJit) P.lJit = setTimeout(function () { P.lJit = null; refreshList(); }, 200 + Math.random() * 1500); }
        else refreshList();
      }
    }
  }
  function tick() {
    if (P.wait) return;
    // ფაილი არ მუშაობს (სერვერმა თქვა ან ორჯერ ვერ წავიკითხეთ) → მას წუთში ერთხელ ვამოწმებთ, ჩატი კი ძველი რიტმით მიდის
    if ((P.off || P.fails >= 2) && Date.now() - P.tried < 60000) { decide(null); return; }
    P.wait = true; P.tried = Date.now();
    fetch(P.url + '?' + Date.now().toString(36) + (++P.n), { cache: 'no-store', credentials: 'omit' })   // უნიკალური მისამართი: შუალედური ქეში ძველს ვერ დააბრუნებს
      .then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (t) { t = t.trim(); if (!t || t.length > 40) throw 0; P.fails = 0; P.wait = false; decide(t); })
      .catch(function () { P.fails++; P.wait = false; decide(null); });
  }
  function loop() { tick(); S.listPoll = setTimeout(loop, document.hidden ? 15000 : (S.unit ? 3000 : 5000)); }
  S.listPoll = setTimeout(loop, 3000);
  updateSend(); paintChips(); loadUnits();
})();
