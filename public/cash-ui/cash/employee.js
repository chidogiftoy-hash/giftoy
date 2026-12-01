const D = [200, 100, 50, 20, 10, 5, 2, 1, .5, .2, .1, .05, .02, .01], KEY = 'vanilla-cash-giftoyCashRotationV4';
const employees = { mariam: 'სატესტო თანამშრომელი 1', lela: 'სატესტო თანამშრომელი 2', salome: 'სატესტო თანამშრომელი 3' };
let demoEmployee = 'mariam';
const empty = () => Array(D.length).fill(null), now = () => new Date().toISOString();
const fresh = () => ({ holder: null, lastHandover: null, sessions: [], drafts: {}, reviews: [] });
let s;
try {
    s = JSON.parse(localStorage.getItem(KEY)) || fresh();
}
catch {
    s = fresh();
}
// Preserve the previous completed handover as the first opening balance.
if (!localStorage.getItem(KEY)) {
    try {
        const old = JSON.parse(localStorage.getItem('vanilla-cash-giftoyBlindHandoverV3'));
        if (old?.stage >= 2) {
            s.lastHandover = { id: 'imported-v3', employeeName: old.sender, remaining: old.expected || old.values[0].map((v, i) => (v || 0) - (old.values[1][i] || 0)), closedAt: old.outgoingCompletedAt || now() };
        }
    }
    catch { }
}
function employee() { const e = window.GIFTOY_EMPLOYEE; return e?.id && e?.displayName ? { id: e.id, name: e.displayName } : { id: demoEmployee, name: employees[demoEmployee] }; }
const money = n => (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₾';
const sum = a => (a || []).reduce((n, v, i) => n + (v || 0) * Math.round(D[i] * 100), 0) / 100, esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function persist() { localStorage.setItem(KEY, JSON.stringify(s)); }
function toast(t) { let e = document.getElementById('toast'); e.textContent = t; e.style.display = 'block'; setTimeout(() => e.style.display = 'none', 3000); }
function suggestedShift() { const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tbilisi', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).replace(':', '.')); return hour >= 17.30 || hour < 6 ? 'evening' : 'morning'; }  // after midnight it is still the evening shift
function shiftLabel(k) { return k === 'morning' ? 'დილის სმენა · 09:00–17:30' : 'საღამოს სმენა · 17:30–00:00'; }
function stamp(t) { return window.GiftoyCashDomain.fmtDate(t, { year: false }); }
function current() { return s.sessions.find(x => x.employeeId === employee().id && !x.closedAt); }
function lastClosed() { return s.sessions.filter(x => x.employeeId === employee().id && x.closedAt).sort((a, b) => Date.parse(a.closedAt) - Date.parse(b.closedAt)).at(-1); }
function draft() { const e = employee(); if (!s.drafts[e.id])
    s.drafts[e.id] = { phase: 'arrival', counts: empty(), withdrawn: empty(), shift: suggestedShift(), comments: {}, files: {} }; return s.drafts[e.id]; }
function switchEmployee(id) { if (window.GIFTOY_EMPLOYEE?.id)
    return; demoEmployee = id; render(); }
function activePhase() { return draft().phase; }
function values() { const d = draft(); return d.phase === 'withdraw' ? d.withdrawn : d.counts; }
function preparingHandover() {
    return !!s.simulatedHandoverId && draft().phase === 'arrival' && draft().handoverId === s.simulatedHandoverId;
}
function canEdit() { const d = draft(); if (!['arrival', 'departure', 'withdraw'].includes(d.phase))
    return false; return d.phase === 'arrival' ? (!s.holder || preparingHandover()) : s.holder === employee().id; }
function changeCount(i, e) { if (!canEdit())
    return; const n = e.value === '' ? null : Number(e.value); if (n !== null && (!Number.isSafeInteger(n) || n < 0 || n > 100000)) {
    e.value = '';
    values()[i] = null;
    toast('შეიყვანეთ მთელი დადებითი რაოდენობა ან 0');
}
else
    values()[i] = n; document.getElementById('cash-' + i)?.classList.toggle('filled', values()[i] > 0); persist(); updateSelectedWithdrawal(); }
function adjustCount(i, delta) { if (!canEdit())
    return; const value = Math.max(0, (values()[i] || 0) + delta); if (!Number.isSafeInteger(value) || value > 100000)
    return; values()[i] = value; document.getElementById('count-' + i).value = value; document.getElementById('cash-' + i)?.classList.toggle('filled', value > 0); persist(); updateSelectedWithdrawal(); }
function cashCard(d, i) { const v = values()[i]; return `<div class="cash-card ${v > 0 ? 'filled' : ''}" id="cash-${i}"><button type="button" class="currency-art ${d < 5 ? 'coin' : ''}" onclick="adjustCount(${i},1)" aria-label="${d} ლარის რაოდენობას დაამატე ერთი" title="დაჭერა: +1">${cashArt(d)}<span class="tap-plus">+</span></button><div class="cash-entry"><label class="cash-label" for="count-${i}">${d >= 1 ? d + ' ₾' : Math.round(d * 100) + ' თეთრი'}</label><div class="countbox"><button class="minus" type="button" onclick="adjustCount(${i},-1)" aria-label="რაოდენობას გამოაკელი ერთი">−</button><input id="count-${i}" inputmode="numeric" aria-label="${d} ლარის რაოდენობა" type="number" min="0" step="1" placeholder="0" value="${v === null ? '' : v}" oninput="changeCount(${i},this)"></div></div></div>`; }
function startDeparture() { if (!current() || s.holder !== employee().id)
    return; const d = draft(); d.phase = 'departure'; d.counts = empty(); d.withdrawn = empty(); persist(); render(); }
function newShift() { if (current() || s.holder)
    return; delete s.drafts[employee().id]; draft(); persist(); render(); }
function saveStage() {
    if (!canEdit())
        return;
    const e = employee(), d = draft(), counts = values().map(v => v || 0);
    if (d.phase === 'arrival') {
        const previous = s.lastHandover, expected = previous ? D.map((_, i) => previous.remaining[i] || 0) : null;
        const diff = expected ? D.map((n, i) => counts[i] - expected[i]) : null;
        const session = { id: 'shift-' + Date.now() + '-' + s.sessions.length, employeeId: e.id, employeeName: e.name, shift: d.shift, openedAt: now(), opening: counts, expected, previousHandoverId: previous?.id || null, previousEmployee: previous?.employeeName || null, delta: diff, comments: { arrival: d.comments.arrival || '' }, files: { arrival: d.files.arrival || null } };
        if (diff?.some(n => n !== 0))
            s.reviews.push({ id: 'review-' + session.id, sessionId: session.id, previousHandoverId: previous.id, from: previous.employeeName, to: e.name, delta: diff, status: 'მოკვლევის მოლოდინში', createdAt: now(), delivery: 'demo-only' });
        s.sessions.push(session);
        s.holder = e.id;
        d.phase = 'working';
    }
    else if (d.phase === 'departure') {
        d.counts = counts;
        d.phase = 'withdraw';
    }
    else if (d.phase === 'withdraw') {
        const session = current();
        if (!session)
            return;
        session.depositDue = expectedDue();
        session.rounding = 0.5;
        session.recommended = expectedDue() === null ? null : recommendation(d.counts, d.depositDue, 0.5);
        session.closing = D.map((_, i) => d.counts[i] || 0);
        session.withdrawn = counts;
        session.remaining = d.counts.map((n, i) => Math.max(0, (n || 0) - counts[i]));
        session.closedAt = now();
        session.comments = { ...session.comments, ...d.comments };
        session.files = { ...session.files, ...d.files };
        s.lastHandover = { id: session.id, employeeId: e.id, employeeName: e.name, remaining: [...session.remaining], closedAt: session.closedAt };
        s.holder = null;
        d.phase = 'completed';
    }
    persist();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
function saveDraftComment(v) { const d = draft(); d.comments[d.phase] = v; persist(); }
function attach(e) { if (!canEdit() || !e.files[0])
    return; const f = e.files[0], d = draft(), phase = d.phase; if (f.size > 2 * 1024 * 1024)
    return toast('დემოში ატვირთეთ 2 მბ-მდე ფოტო'); const r = new FileReader(); r.onload = () => { if (d !== draft() || d.phase !== phase)
    return; d.files[phase] = { name: f.name, data: r.result }; try {
    persist();
    render();
}
catch {
    delete d.files[phase];
    toast('ფოტოს შესანახად სივრცე არ არის');
} }; r.readAsDataURL(f); }
function recommendation(available, due) {
    const out = D.map(() => 0), targetCents = Math.max(0, Math.floor((due + 1e-8) * 2) * 50), target = targetCents / 100;
    if (!Number.isFinite(due) || due <= 0)
        return { counts: out, total: 0, target: 0 };
    const units = D.map(n => Math.round(n * 100)), stock = D.map((n, i) => Math.max(0, Math.floor(available[i] || 0)));
    const limit = Math.floor(Math.min(targetCents, stock.reduce((a, n, i) => a + n * units[i], 0)) / 50) * 50;
    if (limit <= 0)
        return { counts: out, total: 0, target };
    // Every denomination divides 200 GEL. Keep one full bundle plus the
    // remainder in each denomination, so any partial bundle is still possible.
    // All other bundles are interchangeable. When the target covers the entire
    // reserve plus k bundles, every maximum solution uses at least k bundles.
    const bundleValue = units[0], bundleSizes = units.map(unit => bundleValue / unit);
    const bundles = stock.map((count, i) => Math.max(0, Math.floor(count / bundleSizes[i]) - 1));
    const reserveValue = stock.reduce((v, count, i) => v + count * units[i] - bundles[i] * bundleValue, 0);
    let needed = Math.max(0, Math.floor((limit - reserveValue) / bundleValue));
    let bulkValue = 0;
    for (let i = 0; i < stock.length && needed > 0; i++) {
        const take = Math.min(bundles[i], needed);
        out[i] = take * bundleSizes[i];
        stock[i] -= out[i];
        bulkValue += take * bundleValue;
        needed -= take;
    }
    const residual = limit - bulkValue;
    const reachable = Array(D.length + 1);
    reachable[D.length] = new Uint8Array(residual + 1);
    reachable[D.length][0] = 1;
    for (let i = D.length - 1; i >= 0; i--) {
        const left = new Int32Array(residual + 1);
        left.fill(-1);
        const row = new Uint8Array(residual + 1);
        for (let j = 0; j <= residual; j++) {
            if (reachable[i + 1][j])
                left[j] = stock[i];
            else if (j >= units[i] && left[j - units[i]] > 0)
                left[j] = left[j - units[i]] - 1;
            if (left[j] >= 0)
                row[j] = 1;
        }
        reachable[i] = row;
    }
    let goal = residual;
    while (goal > 0 && !reachable[0][goal])
        goal -= 50;
    let remaining = goal;
    for (let i = 0; i < D.length; i++) {
        for (let q = Math.min(stock[i], Math.floor(remaining / units[i])); q >= 0; q--) {
            if (reachable[i + 1][remaining - q * units[i]]) {
                out[i] += q;
                remaining -= q * units[i];
                break;
            }
        }
    }
    return { counts: out, total: (bulkValue + goal) / 100, target };
}
function expectedDue() { const c = current(), d = draft(); d.depositDue = c?.receipts?.completedAt ? Math.max(0, c.receipts.amounts.cash + (c.operations || []).reduce((n, o) => n + (o.kind === 'addition' ? o.amount : -o.amount), 0)) / 100 : null; return d.depositDue; }
function recommendationBox() { const due = expectedDue(); return `<section class="deposit-box"><div class="deposit-title"><strong>ჩასარიცხი თანხა</strong></div><div class="deposit-fields"><label>ჩეკებით ჩასარიცხი<output id="depositDue" class="auto-due">${due === null ? '—' : money(due)}</output></label><label>დამრგვალება<output class="auto-due rounding-fixed">50 თეთრზე</output></label></div><p class="deposit-hint">ნაღდი გაყიდვები და სმენის განმავლობაში გაგზავნილი ოპერაციები.</p><div id="recommendationResult"></div><p id="selectedWithdrawal" class="deposit-hint" aria-live="polite"></p></section>`; }
function updateRecommendation() { const target = document.getElementById('recommendationResult'); if (!target || draft().phase !== 'withdraw')
    return; const d = draft(), due = expectedDue(); if (due === null) {
    target.innerHTML = '<p class="deposit-hint">ჯერ გაგზავნეთ ჩეკების მონაცემები.</p>';
    updateSelectedWithdrawal();
    return;
} const r = recommendation(d.counts, due, 0.5); target.innerHTML = `<div class="suggestion-head"><div><small>რეკომენდებულია გასატანად</small><strong>${money(r.total)}</strong></div><button class="secondary" onclick="applyRecommendation()" ${r.total ? '' : 'disabled'}>რეკომენდაციის გამოყენება</button></div><p class="notes-label">აიღეთ შემდეგი კუპიურები და მონეტები</p><div class="suggestion-notes">${r.counts.map((n, i) => n ? `<span><span>${D[i] >= 1 ? D[i] + ' ₾' : Math.round(D[i] * 100) + ' თეთრი'}</span><b>${n} <small>ცალი</small></b></span>` : '').join('') || '<span class="no-notes">არსებული კუპიურებით დამრგვალებული თანხა ვერ შეირჩა.</span>'}</div><p class="deposit-hint">დიდი კუპიურების პრიორიტეტით · სალაროში დათვლილი კუპიურებიდან და მონეტებიდან.${r.total < r.target ? ' ხელმისაწვდომი კუპიურებით სრული დამრგვალებული თანხა ვერ შედგა.' : ''} რეკომენდაცია შეგიძლიათ შეცვალოთ.</p>`; updateSelectedWithdrawal(); }
function updateSelectedWithdrawal() {
    const output = document.getElementById('selectedWithdrawal');
    if (!output || draft().phase !== 'withdraw') return;
    const selected = sum(draft().withdrawn), remaining = sum(draft().counts) - selected;
    // ჩასარიცხზე მეტის აღება მენეჯერთან „თანხის აღების“ ეტაპს აწითლებს — თანამშრომელი ამას აქვე ხედავს.
    const due = expectedDue(), over = due !== null && selected - due >= 0.5 - 1e-9;
    output.textContent = 'არჩეულია ' + money(selected) + ' · სალაროში დარჩება ' + money(remaining) + (over ? ' · ჩასარიცხზე ' + money(selected - due) + '-ით მეტია' : '');
    output.classList.toggle('over', over);
}
function applyRecommendation() { if (draft().phase !== 'withdraw' || !canEdit() || expectedDue() === null)
    return; const d = draft(), r = recommendation(d.counts, d.depositDue, 0.5); d.withdrawn = [...r.counts]; d.recommendationApplied = true; persist(); render(); toast('კუპიურები შევსებულია · შეგიძლიათ ჩაასწოროთ'); }
function receiptResult() {
    const message = window.GIFTOY_CONFIG?.mode === 'demo'
        ? 'მონაცემები შენახულია მხოლოდ ამ ბრაუზერში.'
        : 'მონაცემები გაგზავნილია.';
    return '<div class="receipt-result" role="status">' + message + '</div>';
}
function ledger() { return ''; }
function renderContent() {
    const e = employee(), d = draft(), c = current(), closed = lastClosed();
    document.body.classList.remove('can-open-new-shift');
    document.getElementById('demoEmployee').value = demoEmployee;
    document.querySelector('.demo-tools').style.display = window.GIFTOY_EMPLOYEE?.id ? 'none' : '';
    document.getElementById('metrics').style.display = 'none';
    document.getElementById('steps').innerHTML = ['departure', 'withdraw'].includes(d.phase) ? `<div class="step ${d.phase === 'departure' ? 'active' : ''}"><i>${d.phase === 'withdraw' ? '✓' : '1'}</i>დათვლა</div><div class="step ${d.phase === 'withdraw' ? 'active' : ''}"><i>2</i>გატანა და დასრულება</div>` : '';
    const root = document.getElementById('body');
    if (s.holder && s.holder !== e.id && !preparingHandover()) {
        const holder = s.sessions.find(x => x.employeeId === s.holder && !x.closedAt);
        if (s.simulatedHandoverId) {
            root.innerHTML = '<div class="locked"><h2>სალაროს გახსნა</h2><p>დათვალეთ კუპიურები და მონეტები. ჩაბარების დადასტურებისას წინა სიმულაციური სმენა გადმოგაბარებთ სალაროს.</p><button class="primary" onclick="newShift()">სალაროს გახსნა</button></div>';
            return;
        }
        root.innerHTML = `<div class="locked"><h2>სალაროს გადაბარების მოლოდინში</h2><p>სალარო ახლა ${esc(holder?.employeeName || 'სხვა თანამშრომელს')} აქვს ჩაბარებული. მისი გადაბარების შემდეგ შეძლებთ ჩაბარებას.</p>${window.GIFTOY_EMPLOYEE?.id ? '<button class="primary" onclick="refreshHandover()">გადაბარების შემოწმება</button>' : ''}</div>${ledger()}`;
        return;
    }
    if (d.phase === 'working' && c) {
        root.innerHTML = `<div class="locked"><div class="working-icon">✓</div><h2>სალარო ჩაიბარეთ</h2><p>${esc(shiftLabel(c.shift))}</p><div class="work-meta"><span>დაიწყეთ: ${stamp(c.openedAt)}</span><span>თანამშრომელი: ${esc(e.name)}</span></div>${receiptResult(c)}<p>სამუშაოს დასრულებისას გადააბარეთ სალარო.</p><button class="primary" onclick="startDeparture()">სამუშაოს დასრულება · გადაბარება →</button></div>${ledger()}`;
        return;
    }
    if (d.phase === 'completed' && closed) {
        document.body.classList.add('can-open-new-shift');
        root.innerHTML = '<div class="actions new-shift-start"><button class="primary" onclick="newShift()">ახალი სალაროს გახსნა →</button></div>';
        return;
    }
    const arrival = d.phase === 'arrival';
    root.innerHTML = `<div class="content">${arrival ? '' : '<div class="sectionhead"><h2>' + (d.phase === 'departure' ? 'სალაროს დათვლა' : 'გასატანი ფული') + '</h2></div>'}${d.phase === 'withdraw' ? recommendationBox() : ''}<div class="cash-section"><div class="grouptitle"><h3>კუპიურები</h3></div><div class="cash-grid">${D.map((n, i) => n >= 5 ? cashCard(n, i) : '').join('')}</div></div><div class="cash-section"><div class="grouptitle"><h3>მონეტები</h3></div><div class="cash-grid coins">${D.map((n, i) => n < 5 && (n >= .05 || values()[i] > 0) ? cashCard(n, i) : '').join('')}</div></div><details class="extras" ${d.files[d.phase] ? 'open' : ''}><summary>ფოტო და კომენტარი <span>სურვილისამებრ</span></summary><div id="phasePhoto" class="receipt-sources">${GiftoyCamera.receiptPicker()}</div><div id="phasePreview" class="receipt-photos">${d.files[d.phase]?.data ? GiftoyCamera.thumbnail(d.phase, d.files[d.phase].data, d.files[d.phase].uploaded ? 'ატვირთულია' : 'შენახულია', !d.files[d.phase].uploaded) : ''}</div><textarea rows="2" maxlength="${arrival ? 4000 : 2000}" placeholder="კომენტარი" oninput="saveDraftComment(this.value)">${esc(d.comments[d.phase] || '')}</textarea></details></div><div class="actions"><button class="primary" onclick="saveStage()">${arrival ? 'ჩაბარება და მუშაობის დაწყება' : d.phase === 'departure' ? 'შემდეგი · გასატანი ფული →' : 'გატანა და სმენის დასრულება ✓'}</button></div>${ledger()}`;
    const picker = document.getElementById('phasePhoto');
    picker.onchange = event => capturePhase(event.target.files?.[0]);
    const preview = document.getElementById('phasePreview');
    preview.onclick = event => {
        if (event.target.closest('[data-open]')) GiftoyCamera.preview(d.files[d.phase].data);
        if (event.target.closest('[data-remove]')) {
            delete d.files[d.phase];
            persist();
            preview.replaceChildren();
            picker.querySelector('input').value = '';
        }
    };
}
function render() { renderContent(); if (draft().phase === 'withdraw')
    updateRecommendation(); }
function resetDemo() { if (confirm('წაიშალოს ამ დემოს სმენების ჩანაწერები?')) {
    s = fresh();
    demoEmployee = 'mariam';
    persist();
    render();
} }
function cashArt(d) { if (d >= 5)
    return `<img src="assets/${d}.webp" alt="${d} ლარის ქართული კუპიურა" draggable="false">`; if (d >= .05)
    return `<img src="assets/coin-${d}.webp" alt="${d >= 1 ? d + ' ლარი' : Math.round(d * 100) + ' თეთრი'}" draggable="false">`; const gold = d >= 1 || d === .5; return `<svg viewBox="0 0 88 88" role="img" aria-label="${d >= 1 ? d + ' ლარის' : Math.round(d * 100) + ' თეთრის'} მონეტის სიმბოლო"><circle cx="44" cy="44" r="40" fill="${gold ? '#d8c393' : '#d8dce0'}" stroke="${gold ? '#af935c' : '#a5aeb7'}" stroke-width="2"/><circle cx="44" cy="44" r="34" fill="${d === 2 ? '#d5d9da' : 'none'}" stroke="${gold ? '#b39967' : '#acb4bb'}" stroke-dasharray="1 3"/><text x="44" y="49" text-anchor="middle" font-family="Arial" font-size="29" font-weight="700" fill="${gold ? '#796139' : '#606c76'}">${d >= 1 ? d : Math.round(d * 100)}</text><text x="44" y="64" text-anchor="middle" font-size="10" fill="#62645b">${d >= 1 ? 'ლარი' : 'თეთრი'}</text></svg>`; }
render();
