/* One authenticated profile per person; real data never falls back silently to a demo. */
let live = false, syncBusy = false, liveEmployee = null, liveBranch = null, livePendingDeposits = [], demoAdmin = false, accountInfo = null, bootReady = false;
const originalSaveStage = saveStage, originalPersist = persist, originalRender = render, originalNewShift = newShift;
const explicitPractice = window.GIFTOY_CONFIG?.mode === 'demo' && !window.GIFTOY_CONFIG?.serverAuth && !window.ChidoCashDemo && new URLSearchParams(location.search).get('practice') === '1', practiceEmployeeId = new URLSearchParams(location.search).get('employee'), practiceBranchId = new URLSearchParams(location.search).get('branch');
// Working at another object: the choice is kept on this device until the next opening.
const awayKey = 'vanilla-cash-giftoy-away-object';
let liveBranches = [], pickingObject = false, liveQuick = null, liveRounding = 0;
const MIN_COUNTED = 3;
let COUNT_NEED = MIN_COUNTED;
// the red marks go away as soon as the requirement is met
for (const type of ['input', 'click']) document.addEventListener(type, () => setTimeout(() => {
    try {
        const body = document.getElementById('body'), line = document.getElementById('selectedWithdrawal');
        if (body?.classList.contains('count-required') && (draft().phase !== 'arrival' || values().filter(v => v > 0).length >= COUNT_NEED)) body.classList.remove('count-required');
        if (line?.classList.contains('required') && draft().phase === 'withdraw') {
            const due = expectedDue(), enough = due === null || sum(draft().withdrawn) + 1e-9 >= recommendation(draft().counts, due, 0.5).total;
            if (enough && !D.some((_, i) => (draft().withdrawn[i] || 0) > (draft().counts[i] || 0))) line.classList.remove('required');
        }
    } catch { /* the page is not ready yet */ }
}, 0), true);
// The choice belongs to one account: on a shared phone the next person must never inherit it.
function awayOwner() { return liveEmployee?.id || accountInfo?.employee?.id || ''; }
function awayBranch() {
    if (explicitPractice) return '';
    try { const saved = JSON.parse(localStorage.getItem(awayKey) || 'null'); return saved && saved.employee && saved.employee === awayOwner() ? String(saved.object || '') : ''; } catch { return ''; }
}
function setAwayBranch(id) { try { id && awayOwner() ? localStorage.setItem(awayKey, JSON.stringify({ employee: awayOwner(), object: id })) : localStorage.removeItem(awayKey); } catch { } }
const employeeDraftKey = id => (explicitPractice ? 'vanilla-cash-giftoy-practice-draft-' : 'vanilla-cash-giftoy-live-draft-') + id;
function employeeFileUrl(id) { return explicitPractice ? '/api/control/practice/file?training=1&id=' + encodeURIComponent(id) : '/api/files/' + encodeURIComponent(id); }
// Longer messages stay on screen longer (the original always hid them after 3 seconds).
let toastTimer = 0, toastShownAt = 0;
toast = function (message) {
    const box = document.getElementById('toast');
    box.textContent = message; box.style.display = 'block';
    toastShownAt = Date.now();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { box.style.display = 'none'; }, Math.min(9000, Math.max(3000, String(message).length * 75)));
};
// …and leave with the next tap, so an old message never hangs over the next step
document.addEventListener('pointerdown', () => { if (Date.now() - toastShownAt > 1500) { clearTimeout(toastTimer); const box = document.getElementById('toast'); if (box) box.style.display = 'none'; } }, true);
const accountError = document.createElement('div');
accountError.className = 'account-error';
accountError.setAttribute('role', 'alert');
const originalCard = document.querySelector('.card');
originalCard.hidden = true;
async function liveApi(path, body) { if (explicitPractice) {
    const split = path.split('?'), mapped = { 'employee/state': 'state', 'employee/open': 'open', 'employee/close': 'close', 'employee/deposit': 'deposit', 'employee/receipts': 'receipts', 'files': 'upload', 'control/operation': 'operation' }[split[0]];
    if (mapped) {
        const q = new URLSearchParams(split[1] || '');
        q.set('training', '1');
        q.set('employeeId', practiceEmployeeId || '');
        q.set('branchId', practiceBranchId || '');
        path = 'control/practice/' + mapped + '?' + q;
        if (body)
            body = { ...body, training: true, employeeId: practiceEmployeeId, branchId: practiceBranchId };
    }
} else if (awayBranch() && /^(employee\/|files$|control\/operation)/.test(path.split('?')[0])) {
    // the object picked before opening; the server ignores it once a shift is open
    if (body) body = { ...body, at: awayBranch() };
    else path += (path.includes('?') ? '&' : '?') + 'at=' + encodeURIComponent(awayBranch());
} const res = await fetch('/api/' + path, { method: body ? 'POST' : 'GET', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined }); let data; try {
    data = await res.json();
}
catch {
    throw Error(window.GIFTOY_CONFIG?.serverAuth ? 'სერვერის პასუხი ვერ ჩაიტვირთა. მოქმედების გამეორებამდე განაახლეთ გვერდი და შეამოწმეთ ჩანაწერი.' : 'კავშირი ვერ დამყარდა. მონაცემები ამ მოწყობილობაზე შენარჩუნებულია.');
} if (!res.ok) {
    if (!explicitPractice && [403, 404, 409].includes(res.status) && /^(employee\/(receipts|close)|files$|control\/operation)/.test(path.split('?')[0])) noticeClosedShift();
    if (res.status === 422) globalThis.GiftoyCashFresh?.();   // a refusal this page may not understand: is there a newer page?
    throw Object.assign(Error(data.error || 'შენახვა ვერ მოხერხდა'), { status: res.status, code: data.code, float: data.float });
} return data; }
// The manager may close a shift at any time. The page then leaves the dead form instead of repeating an error.
let closedCheck = 0;
async function noticeClosedShift() {
    const mine = typeof current === 'function' && live ? current() : null;
    if (!mine || Date.now() - closedCheck < 3000) return;
    closedCheck = Date.now();
    try {
        const state = await liveApi('employee/state');
        if (!state.registered || state.sessions.some(row => row.id === mine.id && !row.closedAt)) return;
        await syncLive(state);
        window.GiftoyCloseCheck?.();
        toast(state.sessions.some(row => row.id === mine.id) ? 'ეს სმენა მენეჯერმა დახურა. მონაცემები აღარ იგზავნება.' : 'ეს სმენა მენეჯერმა გააუქმა. მონაცემები აღარ იგზავნება.');
    } catch { /* the next action will try again */ }
}
persist = function () { if (!live)
    return originalPersist(); localStorage.setItem(employeeDraftKey(liveEmployee.id), JSON.stringify(s.drafts[liveEmployee.id] || {})); };
render = function () {
    if (!bootReady)
        return;
    if (!live && !demoAdmin) {
        renderRegistration();
        return;
    }
    originalRender();
    document.querySelector('.demo-tools').hidden = live;
    // Waiting for a busy cash register: a clear warning instead of a plain line of text.
    if (live && !explicitPractice && s.holder && s.holder !== employee().id && !s.simulatedHandoverId) {
        const holder = s.sessions.find(x => x.employeeId === s.holder && !x.closedAt);
        document.getElementById('body').innerHTML = '<div class="locked busy-cash">'
            + '<svg class="warning-triangle" viewBox="0 0 64 58" width="84" height="76" aria-hidden="true"><path d="M32 4 61 54H3z" fill="#fde68a" stroke="#dc2626" stroke-width="5" stroke-linejoin="round"/><path d="M32 22v16" stroke="#b91c1c" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="46" r="3.6" fill="#b91c1c"/></svg>'
            + '<h2>' + esc((liveEmployee?.name || '').split(' ')[0]) + ', სალარო თავისუფალი არ არის</h2>'
            + '<p>სალარო ახლა <b>' + esc(holder?.employeeName || 'სხვა თანამშრომელს') + '</b> აქვს ჩაბარებული.</p>'
            + '<p>გათავისუფლდება მას შემდეგ, რაც ის სალაროს დათვლის და თანხას გაიტანს. დაელოდეთ — გვერდი თავისით განახლდება.</p>'
            + '<button class="primary" onclick="refreshHandover()">შემოწმება ↻</button></div>';
    }
    if (draft().phase !== 'arrival') document.getElementById('body').classList.remove('count-required');
    // Nothing is opened by itself: the person first chooses "own" or "another object", then counts.
    if (live && !explicitPractice && !current() && draft().phase === 'arrival' && !draft().started && !(s.holder && s.holder !== employee().id)) {
        document.body.classList.add('can-open-new-shift');
        document.getElementById('steps').innerHTML = '';
        document.getElementById('body').innerHTML = '<div class="actions new-shift-start"><button class="primary" onclick="newShift()">ახალი სალაროს გახსნა →</button></div>';
    }
    if (live) {
        renderPendingDeposits();
        renderObjectNote();
        decorateStartPage();
        // "another object" lives below the card: on the start page and while the own object is busy
        const waitingHome = s.holder && s.holder !== employee().id && !awayBranch();
        let bar = document.getElementById('otherObjectBar');
        if (canPickObject() && (document.querySelector('#body .new-shift-start') || waitingHome)) {
            if (!bar) { bar = document.createElement('div'); bar.id = 'otherObjectBar'; bar.className = 'other-object-bar'; originalCard.after(bar); }
            bar.innerHTML = '<button type="button" class="other-object" onclick="' + 'confirmNewShiftWithPending(true)' + '">' + START_ART.shop + '<span>სხვა ობიექტის<br>სალარო <b aria-hidden="true">→</b></span></button>';
            bar.hidden = false;
        } else if (bar) bar.hidden = true;
        document.body.classList.toggle('has-other-object-bar', !!bar && !bar.hidden);
    }
    if (live && !explicitPractice && !current() && draft().phase === 'arrival' && draft().started && canEdit() && liveQuick && Date.now() < Date.parse(liveQuick.until)) {
        const box = document.createElement('section');
        box.className = 'quick-accept';
        const mins = Math.max(0, Math.round((Date.now() - Date.parse(liveQuick.closedAt)) / 60000));
        box.innerHTML = '<strong>' + esc(liveQuick.from) + '-მ სალარო ' + (mins ? mins + ' წუთის წინ' : 'ახლახან') + ' დათვალა</strong><p>თუ დათვლას თავად ადევნებდით თვალს და დარწმუნებული ხართ, რომ ყველაფერი სწორია, შეგიძლიათ სალარო დათვლის გარეშე ჩაიბაროთ.</p><button type="button" class="quick-accept-btn" onclick="confirmQuickAccept()">დათვლის გარეშე ჩაბარება →</button>';
        (document.querySelector('#body .object-note') || document.getElementById('body').firstChild)?.after(box);
    }
    if (live && current()?.incomingFloatNotice && !current().closedAt) {
        const note = document.createElement('section');
        note.className = 'float-notice';
        note.setAttribute('role', 'status');
        note.innerHTML = '<strong>ინფორმაცია წინა სმენიდან</strong><p>სალაროში ხურდისა და წვრილი კუპიურების დეფიციტია. გაითვალისწინეთ მუშაობისას.</p>';
        document.getElementById('body').prepend(note);
    }
};
function renderRegistration() {
    originalCard.hidden = false;
    document.querySelector('.demo-tools').hidden = true;
    document.getElementById('metrics').innerHTML = '';
    document.getElementById('steps').innerHTML = '';
    const e = accountInfo?.employee;
    const originalUnit = window.ChidoCashDemo?.unitById.get(e?.unitId);
    if (originalUnit && (e.status === 'decret' || (!e.branch_id && ['dept', 'org'].includes(originalUnit.type)))) {
        const message = e.status === 'decret' ? 'დეკრეტის პერიოდში სალაროს ცვლის გახსნა შეჩერებულია.' : 'ამ თანამშრომელს სალაროს ობიექტი არ აქვს მინიჭებული.';
        document.getElementById('body').innerHTML = '<section class="registration"><h2>' + esc(e.name) + '</h2><p>' + esc(e.position || '') + '</p><p>' + message + '</p><button type="button" class="link" data-cash-logout>სხვა ანგარიშით შესვლა</button></section>';
        return;
    }
    const message = e?.status === 'suspended' ? 'სალაროზე წვდომა შეჩერებულია.' : 'ამ ანგარიშზე სალარო ჯერ არ არის მინიჭებული.';
    document.getElementById('body').innerHTML = '<p role="status">' + message + '</p>';

}
async function syncLive(state) { const data = state || await liveApi('employee/state'); if (!data.registered)
    return data; live = true; liveQuick = data.quickAccept || null; liveRounding = Number.isFinite(data.roundingBalance) ? data.roundingBalance : 0; liveEmployee = data.employee; liveBranch = data.branch; liveBranches = data.branches || []; livePendingDeposits = data.pendingDeposits || []; window.GIFTOY_EMPLOYEE = { id: data.employee.id, displayName: data.employee.name, branchId: data.employee.branch_id || data.employee.branchId || data.branch?.id, branchName: data.branch?.name, pendingShiftIds: livePendingDeposits.map(item => item.id) }; let draftData; try {
    draftData = JSON.parse(localStorage.getItem(employeeDraftKey(data.employee.id)) || 'null');
}
catch { } const active = data.sessions.find(x => !x.closedAt), closed = data.sessions.find(x => x.closedAt); if (!draftData || draftData.serverSessionId !== (active?.id || closed?.id || null)) {
    draftData = { phase: active ? 'working' : explicitPractice ? 'arrival' : closed ? 'completed' : 'arrival', counts: empty(), withdrawn: empty(), shift: active?.shift || suggestedShift(), comments: {}, files: {}, serverSessionId: active?.id || closed?.id || null };
} if (active && ['arrival', 'completed'].includes(draftData.phase))
    draftData.phase = 'working'; if (!active && ['working', 'departure', 'withdraw', 'receipts', 'deposit'].includes(draftData.phase))
    draftData.phase = closed ? 'completed' : 'arrival'; s = { sessions: data.sessions, holder: data.holder?.id || null, simulatedHandoverId: data.holder?.simulatedHandoverId || null, lastHandover: data.lastHandover ? { ...data.lastHandover, remaining: D.map(() => 0) } : null, drafts: { [data.employee.id]: draftData }, reviews: [] }; if (data.holder && data.holder.id !== data.employee.id)
    s.sessions.push({ employeeId: data.holder.id, employeeName: data.holder.name, closedAt: null }); if (active?.flowPhase === 'working' && draftData.phase === 'working')
    draftData.counts = empty(); if (!active && draftData.phase === 'completed') {
    draftData.counts = empty();
    draftData.withdrawn = empty();
    draftData.files = {};
    draftData.comments = {};
} if (active?.flowPhase && ['receipts', 'withdraw', 'deposit'].includes(active.flowPhase)) {
    draftData.phase = active.flowPhase;
    draftData.counts = active.counted || draftData.counts;
    draftData.withdrawn = active.withdrawnSelection || draftData.withdrawn;
} persist(); render();
    // a finished shift at another object, or a choice that was never used: the page goes back to the own object
    const waitingThere = data.holder && data.holder.id !== data.employee.id;
    if (awayBranch() && !pickingObject && !active && !state && (draftData.phase === 'completed' || (draftData.phase === 'arrival' && !draftData.started && !waitingThere))) { setAwayBranch(''); return syncLive(); }
    return data; }
const pendingDepositBusy = new Set();
let pendingRefresh = 0;
function depositNoteKey(id) { return employeeDraftKey(liveEmployee.id) + '-deposit-' + id; }
async function refreshPendingDeposits() {
    const revision = ++pendingRefresh;
    const state = await liveApi('employee/state');
    if (revision !== pendingRefresh) return;
    if (!state.registered || state.employee.id !== liveEmployee.id) return bootstrap();
    livePendingDeposits = state.pendingDeposits || [];
    window.GIFTOY_EMPLOYEE.pendingShiftIds = livePendingDeposits.map(p => p.id);
    renderPendingDeposits();
}
// The list of deposits still to finish always lives behind the "დასასრულებელი საქმეები" button.
function placePending(box, root, count) {
    window.setupTopLinks?.();
    const panel = document.getElementById('pendingPanel'), links = document.getElementById('branchView'), badge = document.getElementById('finishedBadge');
    if (badge) { badge.textContent = count || ''; badge.hidden = !count; }
    if (!panel || !links || links.hidden) { root.before(box); return; }
    if (box.tagName === 'DETAILS') box.open = true;
    panel.querySelector('[data-pending-slot]').replaceChildren(box);
    // After the register is handed over nothing else is on the page: show what is left instead of an empty screen.
    const idle = !document.getElementById('body')?.innerText.trim();
    if (count && idle && panel.hidden) { panel.hidden = false; panel.dataset.auto = '1'; }
    // It was opened only because the page was empty; step aside once there is work on the page again.
    else if ((!count || !idle) && panel.dataset.auto === '1') { panel.hidden = true; delete panel.dataset.auto; }
}
function renderPendingDeposits() {
    const previous = document.getElementById('pendingDeposits');
    const expanded = previous?.open === true;
    previous?.remove();
    const root = document.querySelector('.layout');
    if (!root) return;
    const count = livePendingDeposits.length;
    // „ახალი სალაროს გახსნა“ პატარაა, თუ დაუსრულებელი ჩარიცხვა არსებობს, და ცენტრშია, თუ არ არსებობს.
    document.body.classList.toggle('has-pending-deposits', count > 0);
    const box = document.createElement(count ? 'details' : 'div');
    box.id = 'pendingDeposits';
    box.className = count ? 'pending-shifts has-pending' : 'pending-shifts all-clear';
    box.setAttribute('aria-label', 'დასახური სალაროები');
    if (!count) {
        box.textContent = '✓ დასასრულებელი საქმე არ გაქვთ';
        placePending(box, root, count);
        return;
    }
    box.open = expanded;
    box.innerHTML = `<summary><strong>დასასრულებელი საქმეები</strong><span>${count}</span></summary><div class="pending-shifts-list"></div>`;
    const list = box.querySelector('.pending-shifts-list');
    for (const [index, p] of [...livePendingDeposits].sort((a, b) => Date.parse(a.closedAt) - Date.parse(b.closedAt)).entries()) {
        const item = document.createElement('article');
        item.className = 'pending-shift';
        item.id = 'pending-deposit-' + p.id;
        const when = window.GiftoyCashDomain.fmtDate(p.closedAt);
        const savedPhoto = p.hasReceipt && p.receiptId;
        item.innerHTML = `<div class="pending-shift-top"><strong>სმენა ${index + 1}</strong><span class="pending-shift-actions">${index === 0 ? '<button type="button" class="pending-new-shift" onclick="confirmNewShiftWithPending()">ახალი სალაროს გახსნა →</button>' : ''}<span class="pending-shift-status">${savedPhoto ? 'დასრულებას ელოდება' : 'ჩარიცხვა დასასრულებელია'}</span></span></div><div class="pending-shift-info"><span>${esc(p.branchName || liveBranch.name)}<small>გადაბარება: ${esc(when)}</small></span><strong>${money(p.amount)}</strong></div>${savedPhoto ? '<div class="pending-ask ready"><span aria-hidden="true">✓</span><strong>ქვითარი ატვირთულია — დაასრულეთ საქმე</strong></div>' : `<label class="pending-ask pending-ask-button" data-pending-id="${esc(p.id)}"><span aria-hidden="true">📷</span><strong>გთხოვთ, ჩარიცხოთ თანხა, ატვირთოთ ქვითრის ფოტო და დაასრულოთ საქმე<small>დააჭირეთ აქ — ფოტოს გადაღება ან ატვირთვა</small></strong><input type="file" accept="image/*" data-receipt-source="picker" style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none"></label>`}<div class="pending-shift-action">${savedPhoto ? `<div class="receipt-photos">${GiftoyCamera.thumbnail(p.receiptId, employeeFileUrl(p.receiptId), 'ატვირთულია')}</div>` : ''}<small role="status"></small><label class="deposit-note"><span>კომენტარი <small>(არასავალდებულო)</small></span><textarea rows="2" data-deposit-note maxlength="4000"></textarea></label><button class="primary" data-finish-deposit="${esc(p.id)}">ჩარიცხვის დასრულება</button></div>`;
        list.append(item);
        const note = item.querySelector('[data-deposit-note]'), key = depositNoteKey(p.id);
        note.value = localStorage.getItem(key) ?? p.comment ?? '';
        note.oninput = () => localStorage.setItem(key, note.value);
        const setBusy = busy => (document.getElementById(item.id) || item).querySelectorAll('button, input, textarea').forEach(control => control.disabled = busy);
        setBusy(pendingDepositBusy.has(p.id));
        const status = message => {
            const target = document.getElementById(item.id)?.querySelector('[role="status"]');
            if (target) target.textContent = message;
        };
        const save = async (message, write) => {
            if (pendingDepositBusy.has(p.id)) return;
            pendingDepositBusy.add(p.id);
            setBusy(true);
            status(message);
            let failure = '';
            try { await write(); }
            catch (error) { failure = error.message; }
            try { await refreshPendingDeposits(); }
            catch (error) { failure ||= error.message; }
            finally {
                pendingDepositBusy.delete(p.id);
                setBusy(false);
            }
            if (failure) { status(failure); toast(failure); }
        };
        item.querySelector('[data-finish-deposit]').onclick = async () => {
            // no receipt photo: the person agrees to finish without it and says why
            let noPhotoReason;
            if (!savedPhoto) {
                noPhotoReason = await reasonDialog('ქვითრის ფოტო არ არის ატვირთული',
                    '<p>ჩარიცხვას ფოტოს გარეშე ასრულებთ. მენეჯერი ამას დაინახავს.</p><p><b>რატომ ვერ ტვირთავთ ფოტოს?</b></p>',
                    'მაგ.: ბანკომატმა ქვითარი არ ამობეჭდა', 'ფოტოს ავტვირთავ', 'ვადასტურებ, ფოტოს გარეშე ვასრულებ');
                if (!noPhotoReason) return;
            }
            save('ინახება…', async () => {
            await liveApi('employee/deposit', { id: p.id, version: p.version, action: 'complete', comment: note.value, noPhotoReason });
            localStorage.removeItem(key);
            toast('საქმე დასრულებულია');
        }); };
        if (savedPhoto) {
            item.querySelector('[data-open]').onclick = () => GiftoyCamera.preview(employeeFileUrl(p.receiptId));
            item.querySelector('[data-remove]').onclick = () => save('ფოტო იშლება…', () => liveApi('employee/deposit', { id: p.id, version: p.version, action: 'remove', fileId: p.receiptId }));
        } else {
            const input = item.querySelector('input[type=file]');
            input.onchange = () => {
                const file = input.files?.[0];
                if (!file) return;
                return save('ქვითარი ინახება…', async () => {
                    const image = await GiftoyCamera.prepareReceipt(file, input.dataset.receiptSource, { branchName: p.branchName || liveBranch.name, employeeName: liveEmployee.name });
                    await liveApi('employee/deposit', { id: p.id, version: p.version, uploadId: crypto.randomUUID(), ...image });
                });
            };
        }
    }
    placePending(box, root, count);
}

// Older drafts allowed unlimited text. Let the employee edit it before retrying,
// including after a previous version already submitted the denomination selection.
function reviewHandoverComments(d) {
    if (['departure', 'withdraw'].every(phase => (d.comments[phase] || '').length <= 2000)) return true;
    return new Promise(resolve => {
        const dialog = document.createElement('dialog');
        dialog.className = 'operation-dialog';
        dialog.innerHTML = '<h2>გადაბარების კომენტარები</h2><p>თითოეულ ველში შეგიძლიათ შეინახოთ 2 000 სიმბოლომდე.</p><form><label>დათვლა<textarea name="departure" maxlength="2000"></textarea></label><label>გატანა<textarea name="withdraw" maxlength="2000"></textarea></label><p role="status"></p><button type="button" class="link">დაბრუნება</button><button class="primary">შენახვა და გაგრძელება</button></form>';
        const form = dialog.querySelector('form');
        for (const phase of ['departure', 'withdraw']) form.elements[phase].value = d.comments[phase] || '';
        const finish = accepted => { dialog.close(); dialog.remove(); resolve(accepted); };
        dialog.oncancel = event => { event.preventDefault(); finish(false); };
        form.querySelector('[type=button]').onclick = () => finish(false);
        form.onsubmit = event => {
            event.preventDefault();
            if (['departure', 'withdraw'].some(phase => form.elements[phase].value.length > 2000)) {
                form.querySelector('[role=status]').textContent = 'შეამოკლეთ კომენტარი 2 000 სიმბოლომდე.';
                return;
            }
            for (const phase of ['departure', 'withdraw']) d.comments[phase] = form.elements[phase].value;
            persist();
            finish(true);
        };
        document.body.append(dialog);
        dialog.showModal();
    });
}
async function uploadPhase(sessionId, phase) { const f = draft().files[phase]; if (!f || f.uploaded)
    return; const result = await liveApi('files', { shiftId: sessionId, phase, name: f.name, data: f.data, capturedAt: f.capturedAt, captureMethod: f.captureMethod, watermark: f.watermark }); f.uploaded = result.id; if (result.shift && current())
    Object.assign(current(), result.shift); persist(); }
saveStage = async function () { if (!bootReady || (!live && !demoAdmin))
    return toast('ჯერ დაასრულეთ რეგისტრაცია და მიიღეთ სამუშაო დაშვება'); if (!live)
    return toast('ჯერ დაელოდეთ თანამშრომლის პროფილის ჩატვირთვას'); if (syncBusy || !canEdit())
    return;
    // The cash is received only after a real count: at least three denominations must be filled in (own or another object alike).
    document.getElementById('body').classList.remove('count-required');
    syncBusy = true; document.querySelectorAll('.actions button').forEach(b => b.disabled = true); try {
    const d = draft();
    if (d.phase === 'departure') {
        originalSaveStage();
        return;
    }
    if (d.phase === 'arrival') {
        d.openRequestId = d.openRequestId || crypto.randomUUID();
        persist();
        const openBody = { counts: values().map(v => v || 0), shift: d.shift, comment: d.comments.arrival || '', requestId: d.openRequestId, simulatedHandoverId: d.handoverId || undefined, recount: recountPrior || undefined };
        const refused = async (error, body) => {
            // the count differs from the previous shift: only the differing notes and coins are counted again
            if (error.status === 422 && /^recount:/.test(error.code || '')) {
                const again = !!recountPrior, list = error.code.slice(8).split(',').map(Number);
                recountPrior = [...body.counts];
                error.shown = true;
                askRecount(list, again);
                throw error;
            }
            // something was counted, but less than a full count: the person counts on, or confirms that this is all there is
            if (error.status === 422 && /არ დაგითვლიათ/.test(error.message) && body.counts.some(n => n > 0)) {
                const agreed = await warnDialog('სალაროში ხურდა სრულად არ დაგითვლიათ',
                    '<p>შეყვანილია მხოლოდ:</p><p class="take-total"><small>თანხა</small>' + money(sum(body.counts)) + '<em>' + body.counts.filter(n => n > 0).length + ' სახის ფული</em></p><p>შეიძლება კუპიურა ან მონეტა გამოგრჩათ — დათვალეთ ბოლომდე.</p><p>თუ სალაროში ნამდვილად მხოლოდ ესაა, დაადასტურეთ: სალაროს ამ თანხით ჩაიბარებთ და მენეჯერი ამას დაინახავს.</p>',
                    'დავთვლი', 'ვადასტურებ, მხოლოდ ესაა');
                if (!agreed) { error.shown = true; throw error; }
                // agreed once for this opening: the recount that may follow is not asked this again
                fewAgreed = true;
                const next = { ...body, confirmFew: true };
                return liveApi('employee/open', next).catch(later => refused(later, next));
            }
            if (error.status === 409 && /გადაბარებული/.test(error.message)) error.message = 'ეს სალარო უკვე სხვა თანამშრომელმა ჩაიბარა.';
            // the server decides how many fields are needed: it knows what the previous person left in the register
            if (error.status === 422 && /არ დაგითვლიათ/.test(error.message)) { COUNT_NEED = MIN_COUNTED; document.getElementById('body').classList.add('count-required'); error.shown = true; notCountedWarning(); }
            throw error;
        };
        if (fewAgreed) openBody.confirmFew = true;
        const result = await liveApi('employee/open', openBody).catch(error => refused(error, openBody));
        fewAgreed = false;
        recountPrior = null;
        d.serverSessionId = result.shift.id;
        d.phase = 'working';
        d.counts = empty();
        persist();
        try {
            await uploadPhase(result.shift.id, 'arrival');
        }
        catch (e) {
            toast('სმენა შენახულია, ფოტო ვერ აიტვირთა: ' + e.message);
        }
        await syncLive();
    }
    else if (d.phase === 'withdraw') {
        if (operationQueue().some(o => o.shiftId === current()?.id))
            await syncBeforeHandover();
        const c = current();
        await uploadPhase(c.id, 'arrival');
        await uploadPhase(c.id, 'departure');
        await uploadPhase(c.id, 'withdraw');
        d.closeRequestId = d.closeRequestId || crypto.randomUUID();
        persist();
        if (!await reviewHandoverComments(d)) return;
        const payload = { id: c.id, version: c.version, counts: d.counts.map(v => v || 0), withdrawn: d.withdrawn.map(v => v || 0), departureComment: d.comments.departure || '', withdrawalComment: d.comments.withdraw || '', requestId: d.closeRequestId };
        await liveApi('employee/close', payload);
        d.phase = 'completed';
        d.counts = empty();
        d.withdrawn = empty();
        d.files = {};
        d.comments = {};
        persist();
        await syncLive();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
catch (e) {
    if (!e.shown) toast(e.message);
    if (e.status === 409 || !e.status) {
        try { await syncLive(); } catch { /* Retain the draft when the network is unavailable. */ }
    }
}
finally {
    syncBusy = false;
    document.querySelectorAll('.actions button').forEach(b => b.disabled = false);
} };
let checkingHandover = false;
function waitingForHandover() {
    return live && bootReady && s.holder && s.holder !== liveEmployee.id && !preparingHandover();
}
async function refreshHandover(manual = true) {
    if (checkingHandover || document.hidden || !waitingForHandover()) return;
    checkingHandover = true;
    const holder = s.holder;
    try {
        const state = await liveApi('employee/state');
        if (!waitingForHandover() || holder !== s.holder) return;
        if (!state.registered || state.employee.id !== liveEmployee.id) return bootstrap();
        if (state.holder?.id === holder && (state.holder.simulatedHandoverId || null) === s.simulatedHandoverId) {
            if (manual) toast('სალარო ჯერ კიდევ დაკავებულია.');
            return;
        }
        await syncLive(state);
        if (!s.holder && !current() && draft().phase !== 'arrival') newShift(true);
        // the cash the person was waiting for at another object is free: go straight to its count, not back to the own object
        else if (!s.holder && !current() && awayBranch()) newShift(true);
    } catch (error) { if (manual) toast(error.message); }
    finally { checkingHandover = false; }
}
window.addEventListener('storage', event => {
    if (event.key === window.GiftoyCashAPI?.storageKey) refreshHandover(false);
});
window.addEventListener('focus', () => refreshHandover(false));
window.addEventListener('focus', () => noticeClosedShift());
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshHandover(false); });
window.setInterval(() => refreshHandover(false), 4000);
// The start page (nothing open, nothing being counted): heading, picture and the two ways to open a cash register.
const START_ART = {
    hero: '<svg viewBox="0 0 96 96" width="84" height="84" aria-hidden="true"><defs><linearGradient id="sh1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a98bf0"/><stop offset="1" stop-color="#6b46c1"/></linearGradient></defs><rect x="34" y="6" width="28" height="26" rx="3" fill="#fff" stroke="#d9cdf5" stroke-width="2"/><path d="M40 14h16M40 20h16M40 26h10" stroke="#c9bbec" stroke-width="2.4" stroke-linecap="round"/><path d="M22 34h52l8 34H14z" fill="url(#sh1)"/><rect x="28" y="40" width="22" height="9" rx="2" fill="#efe9ff"/><g fill="#efe9ff"><rect x="56" y="40" width="6" height="5" rx="1.5"/><rect x="65" y="40" width="6" height="5" rx="1.5"/><rect x="56" y="48" width="6" height="5" rx="1.5"/><rect x="65" y="48" width="6" height="5" rx="1.5"/><rect x="29" y="54" width="42" height="6" rx="2"/></g><rect x="10" y="68" width="76" height="18" rx="5" fill="#5a38ad"/><rect x="40" y="75" width="16" height="4" rx="2" fill="#3f2685"/></svg>',
    card: '<svg viewBox="0 0 240 200" width="240" height="200" aria-hidden="true"><defs><radialGradient id="sc1" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#f1eaff"/><stop offset="1" stop-color="#e2d6fb"/></radialGradient><linearGradient id="sc2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c5590"/><stop offset="1" stop-color="#3d3768"/></linearGradient></defs><circle cx="118" cy="100" r="92" fill="url(#sc1)"/><g stroke="#7c4ddb" stroke-width="5" stroke-linecap="round"><path d="M204 30l4-12M214 44l11-7M219 60l12 2"/></g><path d="M74 44l98-10a6 6 0 0 1 7 5l9 66a6 6 0 0 1-5 7l-98 10a6 6 0 0 1-7-5l-9-66a6 6 0 0 1 5-7z" fill="url(#sc2)"/><path d="M83 53l85-9 8 58-85 9z" fill="#f4f1fb"/><circle cx="128" cy="78" r="15" fill="#22c3a6"/><path d="M121 78l5 5 9-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M118 118h28l4 22h-36z" fill="#4a4480"/><rect x="48" y="138" width="42" height="20" rx="4" fill="#fff" stroke="#d9cdf5" stroke-width="2"/><path d="M56 146h22M56 152h14" stroke="#c9bbec" stroke-width="2.4" stroke-linecap="round"/><rect x="40" y="150" width="166" height="38" rx="7" fill="url(#sc2)"/><rect x="50" y="160" width="146" height="18" rx="4" fill="none" stroke="#6f68a6" stroke-width="2"/><path d="M96 169h44" stroke="#2c274f" stroke-width="3" stroke-linecap="round"/><circle cx="182" cy="169" r="3" fill="#2c274f"/><path d="M52 188h14v4H52zM180 188h14v4h-14z" fill="#2c274f"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="#fff" stroke-width="2"/><path d="M10 8.2v7.6l6-3.8z" fill="#fff"/></svg>',
    shop: '<svg viewBox="0 0 32 28" width="38" height="33" aria-hidden="true"><path d="M4 2h24l3 8a4 4 0 0 1-7.5 1.6 4 4 0 0 1-7.5 0 4 4 0 0 1-7.5 0A4 4 0 0 1 1 10z" fill="#fff"/><path d="M4 15.5V26h24V15.5a6.5 6.5 0 0 1-4.5-.4 6.6 6.6 0 0 1-7.5 0 6.6 6.6 0 0 1-7.5 0 6.500 6.500 0 0 1-4.5.4zM9 18h6v6H9z" fill="#fff" fill-rule="evenodd"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3 4v4h4"/><path d="M12 7.5V12l3 2"/></svg>',
};
function decorateStartPage() {
    const start = document.querySelector('#body .new-shift-start'), on = !!start && !explicitPractice;
    document.body.classList.toggle('start-page', on);
    let hero = document.getElementById('startHero');
    if (!on) { if (hero) hero.hidden = true; return; }
    if (!hero) {
        hero = document.createElement('div'); hero.id = 'startHero'; hero.className = 'start-hero';
        hero.innerHTML = START_ART.hero + '<div><h1>სალაროს გახსნა</h1><p>აირჩიეთ მოქმედება</p></div>';
        (document.getElementById('branchView') || originalCard).before(hero);
    }
    hero.hidden = false;
    if (!start.querySelector('.start-art'))
        start.innerHTML = '<div class="start-art">' + START_ART.card + '</div><h2>ახალი სალაროს გახსნა</h2><p>დაიწყეთ სამუშაო ცვლა და დაარეგისტრირეთ სალაროს გახსნა</p>'
            + '<button class="primary" onclick="newShift()">' + START_ART.play + '<span>ახალი სალაროს გახსნა</span><b aria-hidden="true">→</b></button>';
}
function canPickObject() { return live && !explicitPractice && liveBranches.length > 1 && !current(); }
// Shows which object's cash is being opened; before the opening it can still be changed.
function renderObjectNote() {
    if (!liveBranch || explicitPractice) return;
    const phase = draft().phase, waiting = s.holder && s.holder !== employee().id;
    if (!(current() || phase === 'arrival' || waiting)) return;
    if (document.querySelector('#body .new-shift-start')) return;
    // back to the two buttons: while counting (nothing is taken yet) or while waiting at another object
    const back = !current() && (awayBranch() || (phase === 'arrival' && draft().started && !waiting));
    const note = document.createElement('section');
    note.className = 'object-note';
    note.innerHTML = (back ? '<button type="button" class="object-back" onclick="backToStart()">← უკან</button>' : '')
        + '<span>ობიექტი: <strong>' + esc(liveBranch.name) + '</strong></span>'
;
    document.getElementById('body').prepend(note);
}
// Counting does not occupy the cash: leaving the count gives nothing up and blocks nobody.
async function backToStart() {
    const d = draft(); d.started = false; d.phase = 'arrival'; d.counts = empty(); d.comments = {}; d.files = {}; d.openRequestId = null; persist();
    document.getElementById('body').classList.remove('count-required');
    if (awayBranch()) { setAwayBranch(''); try { await syncLive(); const n = draft(); n.started = false; persist(); } catch (error) { toast(error.message); } }
    render();
}
async function useObject(id) {
    setAwayBranch(id === liveEmployee.branch_id ? '' : id);
    pickingObject = true;
    try { await syncLive(); } catch (error) { toast(error.message); return; } finally { pickingObject = false; }
    if (s.holder && !s.simulatedHandoverId) return;   // busy: the waiting screen is shown, with the object still changeable
    newShift(true);
}
function pickObject() {
    document.getElementById('objectPicker')?.remove();
    const overlay = document.createElement('div');
    overlay.id = 'objectPicker';
    overlay.className = 'confirm-overlay';
    const home = liveEmployee.branch_id, rows = liveBranches.filter(row => row.id !== home || liveBranch.id !== home).sort((a, b) => (b.id === home) - (a.id === home) || a.name.localeCompare(b.name, 'ka'));
    overlay.innerHTML = '<div class="confirm-box object-box" role="dialog" aria-modal="true" aria-labelledby="objectPickerTitle">'
        + '<h3 id="objectPickerTitle">რომელი ობიექტის სალაროს ხსნით?</h3><p>ჩაბარებული თანხა ამ ობიექტის სალაროში აისახება.</p>'
        + '<div class="object-list">' + rows.map(row => '<button type="button" class="object-option' + (row.id === liveBranch.id ? ' selected' : '') + '" data-object="' + esc(row.id) + '">' + esc(row.name) + (row.id === home ? '<small>ჩემი ობიექტი</small>' : '') + '</button>').join('') + '</div>'
        + '<div class="confirm-actions"><button type="button" class="confirm-cancel">გაუქმება</button></div></div>';
    const close = () => { overlay.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = event => { if (event.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    overlay.querySelector('.confirm-cancel').onclick = close;
    overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
    overlay.querySelectorAll('[data-object]').forEach(button => button.onclick = () => { close(); useObject(button.dataset.object); });
    document.body.append(overlay);
}
newShift = function (chosen) { recountPrior = null; fewAgreed = false;   // a new opening starts with no earlier count or agreement
    if (!live)
    return originalNewShift(); if (chosen !== true && awayBranch() && !current()) return useObject(liveEmployee.branch_id);   // the main button always opens the own object
    if (current() || (s.holder && !s.simulatedHandoverId))
    return; const d = draft(); d.started = true; d.handoverId = s.simulatedHandoverId; d.phase = 'arrival'; d.counts = empty(); d.withdrawn = empty(); d.comments = {}; d.files = {}; d.openRequestId = null; d.closeRequestId = null; d.shift = suggestedShift(); persist(); render(); liveApi('employee/state').then(state => { if (state.holder && state.holder.id !== liveEmployee.id && !state.holder.simulatedHandoverId) return syncLive(state); liveQuick = state.quickAccept || null; render(); }).catch(() => { }); };   // someone took the cash meanwhile: show the busy warning at once
// A phone or a tablet: a mobile browser, or a touch screen as the main way of pointing (an iPad that calls itself a Mac).
function onPhone() {
    return /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 0 && window.matchMedia('(pointer: coarse)').matches);
}
async function bootstrap() {
    bootReady = false;
    accountError.remove();
    try {
        // ორი მოთხოვნა ერთდროულად მიდის (ადრე ერთმანეთს ელოდებოდა): პროფილი და სალაროს მდგომარეობა.
        const early = explicitPractice ? null : liveApi('employee/state').then(state => ({ state }), error => ({ error }));
        accountInfo = await liveApi('control/profile');
        // On the site an employee's cash is worked only on a phone (counting at the register, photos of receipts). On a computer
        // it does not open for an employee; managers keep it, and the manager's pages are not touched.
        if (window.GIFTOY_CONFIG?.serverAuth && !explicitPractice && !accountInfo.manager && !onPhone()) {
            originalCard.hidden = false;
            document.getElementById('body').innerHTML = '<section class="phone-only" role="alert"><div class="phone-only-art" aria-hidden="true">📱</div><h2>სალარო მხოლოდ ტელეფონში იხსნება</h2>'
                + '<p>კომპიუტერში სალარო არ იხსნება. გახსენით საიტი თქვენს ტელეფონში და სალაროში იქიდან შედით.</p></section>';
            return;
        }
        if (explicitPractice && !accountInfo.owner)
            throw Error('საცდელი რეჟიმი მხოლოდ საიტის მფლობელისთვისაა');
        if (accountInfo.owner && explicitPractice)
            await renderPracticeLauncher();
        if (explicitPractice && (!practiceEmployeeId || !practiceBranchId)) {
            originalCard.hidden = true;
            document.querySelector('.demo-tools').hidden = true;
            return;
        }
        bootReady = true;
        originalCard.hidden = false;
        const first = early ? await early : null;
        if (first?.error) throw first.error;
        const data = await syncLive(first?.state);
        if (data.registered) {
            try {
                await syncOperations();
            }
            catch (error) {
                toast(error.message);
            }
        }
        else {
            live = false;
            renderRegistration();
        }
        window.dispatchEvent(new Event('giftoy-ready'));
    }
    catch (error) {
        bootReady = false;
        originalCard.hidden = true;
        accountError.innerHTML = '<span>' + esc(error.message) + '</span><button id="bootRetry" class="link">ხელახლა ცდა ↻</button>';
        if (window.GIFTOY_CONFIG?.mode !== 'demo') {
            const login = document.createElement('a');
            login.href = window.GIFTOY_CONFIG?.loginUrl || '/login';
            login.target = '_top';
            login.textContent = 'ანგარიშში შესვლა';
            accountError.append(login);
        }
        document.querySelector('main').prepend(accountError);
        document.getElementById('bootRetry').onclick = bootstrap;
    }
}
const originalResetDemo = resetDemo;
resetDemo = function () { const previous = s; originalResetDemo(); if (s !== previous)
    localStorage.removeItem('vanilla-cash-giftoy-demo-client'); };
function operationKey() { return 'vanilla-cash-giftoy-operation-queue-' + liveEmployee?.id; }
function operationQueue() { try {
    const q = JSON.parse(localStorage.getItem(operationKey()) || '[]');
    return Array.isArray(q) ? q : [];
}
catch {
    return [];
} }
const validOperationComment = value => typeof value === 'string' && value.trim().length >= 3 && value.trim().length <= 4000;
function operationValidation(item) { if (!['addition', 'refund', 'expense', 'withdrawal'].includes(item.kind) || !Number.isSafeInteger(item.amount) || item.amount <= 0 || item.amount > 100000000)
    return 'მიუთითეთ ოპერაციის ტიპი და სწორი თანხა.'; if (!validOperationComment(item.comment))
    return 'მიზეზი უნდა შეიცავდეს მინიმუმ 3 სიმბოლოს; მხოლოდ გამოტოვებები საკმარისი არ არის.'; return ''; }
let operationSyncing = null;
function syncOperations() {
    if (!live)
        return Promise.resolve();
    if (operationSyncing)
        return operationSyncing;
    operationSyncing = Promise.resolve().then(async () => {
        while (operationQueue().length) {
            const item = operationQueue()[0], c = current();
            if (!c || c.id !== item.shiftId)
                throw Error('დარჩენილი ოპერაცია სხვა სმენას ეკუთვნის. მიმართეთ ადმინისტრატორს.');
            const invalid = operationValidation(item);
            if (invalid)
                throw Error(invalid);
            try {
                const result = await liveApi('control/operation', { ...item, comment: item.comment.trim(), version: c.version });
                Object.assign(c, result.shift);
            }
            catch (e) {
                if (e.status === 409)
                    await syncLive();
                throw e;
            }
            // Re-read after the request: another operation may have been queued while waiting.
            localStorage.setItem(operationKey(), JSON.stringify(operationQueue().filter(x => x.requestId !== item.requestId)));
        }
    }).finally(() => { operationSyncing = null; });
    return operationSyncing;
}
// Older employee sessions can still have unsent entries when they reach handover.
async function syncBeforeHandover() {
    try {
        await syncOperations();
    } catch (error) {
        const first = operationQueue()[0];
        if (first && first.shiftId === current()?.id && !validOperationComment(first.comment)) {
            repairQueuedComment(first);
        }
        throw error;
    }
}

function repairQueuedComment(original) {
    if (document.getElementById('queuedCommentDialog')) return;
    const modal = document.createElement('dialog');
    modal.id = 'queuedCommentDialog';
    modal.className = 'operation-dialog';
    modal.setAttribute('aria-labelledby', 'queuedCommentTitle');
    modal.innerHTML = `<form method="dialog"><button class="link" aria-label="დახურვა">×</button></form>
        <h2 id="queuedCommentTitle">გაუგზავნელი ოპერაციის მიზეზი</h2>
        <p class="muted" id="queuedAmount"></p>
        <form id="queuedCommentForm">
            <label>მიზეზი<textarea name="comment" minlength="3" maxlength="4000" required></textarea></label>
            <button class="primary">შენახვა</button>
            <p role="status"></p>
        </form>`;
    const labels = { addition: 'თანხის დამატება', refund: 'დაბრუნება', expense: 'ხარჯი', withdrawal: 'შუალედური გატანა' };
    modal.querySelector('#queuedAmount').textContent = labels[original.kind] + ' · ' + money(original.amount / 100);
    const form = modal.querySelector('#queuedCommentForm');
    form.elements.comment.value = original.comment || '';
    form.onsubmit = async event => {
        event.preventDefault();
        try {
            const pending = operationQueue();
            const entry = pending.find(item => item.requestId === original.requestId && item.shiftId === original.shiftId);
            if (!entry || validOperationComment(entry.comment)) throw Error('ოპერაცია უკვე შეიცვალა. განაახლეთ გვერდი.');
            entry.comment = form.elements.comment.value.trim();
            const invalid = operationValidation(entry);
            if (invalid) throw Error(invalid);
            localStorage.setItem(operationKey(), JSON.stringify(pending));
        } catch (error) {
            form.querySelector('[role="status"]').textContent = error.message;
            return;
        }
        modal.close();
        try {
            await syncOperations();
            toast('ოპერაცია შენახულია');
        } catch (error) {
            toast(error.message);
        }
    };
    modal.addEventListener('close', () => modal.remove(), { once: true });
    document.body.append(modal);
    modal.showModal();
}
window.addEventListener('online', async () => { if (live && bootReady) {
    try {
        await syncLive();
        window.dispatchEvent(new Event('giftoy-ready'));
        await syncOperations();
    }
    catch (e) {
        toast(e.message);
    }
}
else
    bootstrap(); });
window.addEventListener('offline', () => {
    if (live && window.GIFTOY_CONFIG?.mode !== 'demo') toast('ინტერნეტი გათიშულია · მონახაზი ინახება ამ მოწყობილობაზე');
});
bootstrap();
async function capturePhase(file) { if (!file || syncBusy) return;
    const submit = document.querySelector('.actions .primary');
    if (submit) submit.disabled = true;
    const input = document.querySelector('#phasePhoto input');
    if (input) input.disabled = true; const d = draft(), phase = d.phase; try {
    const capture = await GiftoyCamera.prepareReceipt(file, 'picker', { title: 'სალაროს ფოტო', branchName: liveBranch?.name, employeeName: employee().name });
    if (!capture || draft() !== d || d.phase !== phase)
        return;
    d.files[phase] = { name: 'სალაროს ფოტო.jpg', ...capture };
    persist();
    render();
}
catch (e) {
    toast(e.message);
} finally { if (submit) submit.disabled = false; if (input) input.disabled = false; } }


// დაუსრულებელი ჩარიცხვის დროს ახალი სალაროს გახსნა მხოლოდ დადასტურების შემდეგ.
function confirmNewShiftWithPending(other) {
    if (document.getElementById('newShiftConfirm')) return;
    const overlay = document.createElement('div');
    overlay.id = 'newShiftConfirm';
    overlay.className = 'confirm-overlay';
    const pendingNote = livePendingDeposits.length ? '<p>წინა სალაროს ჩარიცხვა ჯერ დასრულებული არ გაქვთ.</p>' : '';
    overlay.innerHTML = other === true
        ? '<div class="confirm-box other-warning" role="alertdialog" aria-modal="true" aria-labelledby="newShiftConfirmTitle">'
            + '<div class="warning-mark" aria-hidden="true">!</div>'
            + '<h3 id="newShiftConfirmTitle">ყურადღება! თქვენ ხსნით სხვა ობიექტის სალაროს</h3>'
            + '<p class="warning-ask">ნამდვილად სხვა ობიექტზე იმყოფებით?</p>' + pendingNote
            + '<div class="confirm-actions"><button type="button" class="confirm-cancel">გაუქმება</button>'
            + '<button type="button" class="confirm-ok">დიახ, სხვა ობიექტზე ვარ</button></div></div>'
        : '<div class="confirm-box" role="alertdialog" aria-modal="true" aria-labelledby="newShiftConfirmTitle">'
            + '<h3 id="newShiftConfirmTitle">ნამდვილად გსურთ ახალი სალაროს გახსნა?</h3>'
            + pendingNote
            + '<div class="confirm-actions"><button type="button" class="confirm-cancel">გაუქმება</button>'
            + '<button type="button" class="confirm-ok">დიახ, გავხსნა</button></div></div>';
    const close = () => { overlay.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = event => { if (event.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    overlay.querySelector('.confirm-cancel').onclick = close;
    overlay.querySelector('.confirm-ok').onclick = () => { close(); other === true ? pickObject() : newShift(); };
    overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
    document.body.append(overlay);
    overlay.querySelector('.confirm-cancel').focus();
}

// The count was not done: a warning the person has to close, not a passing message.
function notCountedWarning() {
    document.getElementById('notCounted')?.remove();
    const overlay = document.createElement('div');
    overlay.id = 'notCounted';
    overlay.className = 'confirm-overlay';
    overlay.innerHTML = '<div class="confirm-box not-counted" role="alertdialog" aria-modal="true" aria-labelledby="notCountedTitle">'
        + '<svg class="warning-triangle" viewBox="0 0 64 58" width="72" height="65" aria-hidden="true"><path d="M32 4 61 54H3z" fill="#fde68a" stroke="#dc2626" stroke-width="5" stroke-linejoin="round"/><path d="M32 22v16" stroke="#b91c1c" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="46" r="3.6" fill="#b91c1c"/></svg>'
        + '<h3 id="notCountedTitle">თქვენ სალაროში ხურდა არ დაგითვლიათ</h3>'
        + '<p>დათვალეთ კუპიურები და მონეტები და შეიყვანეთ რაოდენობები. დათვლის გარეშე სალარო არ ჩაგბარდებათ.</p>'
        + '<div class="confirm-actions"><button type="button" class="confirm-ok">გასაგებია, დავთვლი</button></div></div>';
    const close = () => { overlay.remove(); document.querySelector('.cash-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    overlay.querySelector('.confirm-ok').onclick = close;
    document.body.append(overlay);
    overlay.querySelector('.confirm-ok').focus();
}

// Taking the cash over without a count: allowed for ten minutes after the previous person's count, on the receiver's own responsibility.
function confirmQuickAccept() {
    if (document.getElementById('quickAcceptConfirm')) return;
    const overlay = document.createElement('div');
    overlay.id = 'quickAcceptConfirm';
    overlay.className = 'confirm-overlay';
    overlay.innerHTML = '<div class="confirm-box other-warning" role="alertdialog" aria-modal="true" aria-labelledby="quickAcceptTitle">'
        + '<div class="warning-mark" aria-hidden="true">!</div>'
        + '<h3 id="quickAcceptTitle">სალაროს იბარებთ დათვლის გარეშე</h3>'
        + '<p class="warning-ask">პასუხისმგებლობას საკუთარ თავზე იღებთ?</p>'
        + '<p>სალაროში ჩაითვლება ის თანხა, რაც ' + esc(liveQuick?.from || 'წინა თანამშრომელმა') + '-მ დატოვა. თუ მოგვიანებით დანაკლისი აღმოჩნდა, ის თქვენზე დაიწერება.</p>'
        + '<div class="confirm-actions"><button type="button" class="confirm-cancel">არა, დავთვლი</button>'
        + '<button type="button" class="confirm-ok">დიახ, ვიბარებ</button></div></div>';
    const close = () => overlay.remove();
    overlay.querySelector('.confirm-cancel').onclick = close;
    overlay.querySelector('.confirm-ok').onclick = async () => {
        const ok = overlay.querySelector('.confirm-ok'); ok.disabled = true;
        const d = draft();
        try {
            d.openRequestId = d.openRequestId || crypto.randomUUID(); persist();
            const result = await liveApi('employee/open', { counts: empty().map(() => 0), accept: true, shift: d.shift, comment: d.comments.arrival || '', requestId: d.openRequestId });
            d.serverSessionId = result.shift.id; d.phase = 'working'; d.counts = empty(); persist();
            close(); await syncLive(); window.scrollTo({ top: 0, behavior: 'smooth' });
            toast('სალარო ჩაიბარეთ დათვლის გარეშე');
        } catch (error) {
            close(); toast(error.message);
            try { await syncLive(); } catch { }
        }
    };
    document.body.append(overlay);
    overlay.querySelector('.confirm-cancel').focus();
}

// A red warning the person has to answer: go back and fix it, or confirm on their own responsibility.
// The previous count of this opening, kept only while the page is open: after a reload the person simply counts again.
let recountPrior = null, fewAgreed = false;
function askRecount(list, again) {
    document.querySelectorAll('.cash-card.recount').forEach(card => card.classList.remove('recount'));
    const names = list.map(i => document.querySelector('label[for="count-' + i + '"]')?.textContent.trim()).filter(Boolean);
    for (const i of list) {
        values()[i] = 0;
        const field = document.getElementById('count-' + i), card = document.getElementById('cash-' + i);
        if (field) field.value = 0;
        card?.classList.remove('filled');
        card?.classList.add('recount');
    }
    persist();
    warnDialog(again ? 'დათვლა ისევ არ ემთხვევა' : 'დათვლა არ ემთხვევა წინა სმენას',
        '<p>' + (again ? 'ეს რაოდენობა არც წინა სმენის დათვლას ემთხვევა და არც თქვენს წინა დათვლას:' : 'ამ ფულის რაოდენობა წინა სმენის დათვლას არ ემთხვევა:') + '</p>'
        + '<p class="recount-list">' + names.map(esc).join(' · ') + '</p>'
        + '<p>გადათვალეთ <b>მხოლოდ წითლად მონიშნული</b> და შეიყვანეთ თავიდან. დანარჩენი სწორია.</p>', 'გადავთვლი')
        .then(() => document.getElementById('cash-' + list[0])?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
}
// A warning that is agreed to only with a written reason. Resolves with the reason, or '' when the person goes back.
function reasonDialog(title, text, placeholder, cancelLabel, okLabel) {
    return new Promise(resolve => {
        document.getElementById('warnDialog')?.remove();
        const overlay = document.createElement('div');
        overlay.id = 'warnDialog';
        overlay.className = 'confirm-overlay';
        overlay.innerHTML = '<div class="confirm-box not-counted" role="alertdialog" aria-modal="true" aria-labelledby="warnDialogTitle">'
            + '<svg class="warning-triangle" viewBox="0 0 64 58" width="72" height="65" aria-hidden="true"><path d="M32 4 61 54H3z" fill="#fde68a" stroke="#dc2626" stroke-width="5" stroke-linejoin="round"/><path d="M32 22v16" stroke="#b91c1c" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="46" r="3.6" fill="#b91c1c"/></svg>'
            + '<h3 id="warnDialogTitle">' + esc(title) + '</h3>' + text
            + '<textarea class="reason-field" rows="3" maxlength="300" placeholder="' + esc(placeholder) + '" aria-label="მიზეზი"></textarea><p class="reason-need" hidden>მიზეზი დაწერეთ — მის გარეშე ვერ დასრულდება.</p>'
            + '<div class="confirm-actions"><button type="button" class="confirm-cancel">' + esc(cancelLabel) + '</button><button type="button" class="confirm-ok">' + esc(okLabel) + '</button></div></div>';
        const field = overlay.querySelector('.reason-field'), need = overlay.querySelector('.reason-need');
        const done = value => { overlay.remove(); resolve(value); };
        overlay.querySelector('.confirm-cancel').onclick = () => done('');
        overlay.querySelector('.confirm-ok').onclick = () => { const value = field.value.trim(); if (value.length < 3) { need.hidden = false; field.classList.add('missing'); field.focus(); return; } done(value); };
        document.body.append(overlay);
        field.focus();
    });
}
function warnDialog(title, text, cancelLabel, okLabel) {
    return new Promise(resolve => {
        document.getElementById('warnDialog')?.remove();
        const overlay = document.createElement('div');
        overlay.id = 'warnDialog';
        overlay.className = 'confirm-overlay';
        overlay.innerHTML = '<div class="confirm-box not-counted" role="alertdialog" aria-modal="true" aria-labelledby="warnDialogTitle">'
            + '<svg class="warning-triangle" viewBox="0 0 64 58" width="72" height="65" aria-hidden="true"><path d="M32 4 61 54H3z" fill="#fde68a" stroke="#dc2626" stroke-width="5" stroke-linejoin="round"/><path d="M32 22v16" stroke="#b91c1c" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="46" r="3.6" fill="#b91c1c"/></svg>'
            + '<h3 id="warnDialogTitle">' + esc(title) + '</h3>' + text
            + '<div class="confirm-actions"><button type="button" class="confirm-cancel">' + esc(cancelLabel) + '</button>'
            + (okLabel ? '<button type="button" class="confirm-ok">' + esc(okLabel) + '</button>' : '') + '</div></div>';
        const done = value => { overlay.remove(); resolve(value); };
        overlay.querySelector('.confirm-cancel').onclick = () => done(false);
        if (okLabel) overlay.querySelector('.confirm-ok').onclick = () => done(true);
        document.body.append(overlay);
        overlay.querySelector('.confirm-cancel').focus();
    });
}
