import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createStore } from './store.mjs';

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'run.mjs');
const blank = () => Array(14).fill(0);
// most tests count one denomination; the three-field rule has its own test below
const directory = { autoActivate: true, minCount: 0, recount: false, depositReason: false, closingCheck: false,
    branches: [{ id: 'stock-1', name: 'ბათუმი 1' }, { id: 'stock-2', name: 'თბილისი' }],
    employees: [
        { id: 'user-10', name: 'ანა ბერიძე', role: 'employee', branchId: 'stock-1', phone: '' },
        { id: 'user-11', name: 'ნიკა გელაშვილი', role: 'employee', branchId: 'stock-1', phone: '' },
        { id: 'user-12', name: 'ლუკა ჯაფარიძე', role: 'employee', branchId: 'stock-1', phone: '' },
        { id: 'user-20', name: 'სხვა ობიექტის თანამშრომელი', role: 'employee', branchId: 'stock-2', phone: '' },
        { id: 'user-1', name: 'მენეჯერი', role: 'manager', branchId: '', phone: '' }] };

function session(dir = directory) {
    const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cash-'));
    const store = createStore(script);
    function call(who, method, route, body, now = dir) {   // `now`: the site's directory at this request, when it has changed
        const actor = { employeeId: who, owner: who === 'user-1' };
        const out = store.handle({ method, path: '/api/' + route, actor, directory: now, dataDir, body: body ? JSON.stringify(body) : '' });
        out.json = out.body ? JSON.parse(out.body) : null;
        return out;
    }
    return { call, dataDir, ledger: () => store.db.ledger, db: store.db };
}

test('employee completes a shift, uploads a photo and the manager sees it', () => {
    const s = session();
    let state = s.call('user-10', 'GET', 'employee/state');
    assert.equal(state.status, 200);
    assert.equal(state.json.registered, true, JSON.stringify(state.json));
    const open = s.call('user-10', 'POST', 'employee/open', { counts: blank(), shift: 'morning', comment: '', requestId: crypto.randomUUID() });
    assert.equal(open.status, 200, open.body);
    let shift = open.json.shift;
    const step = (action, more = {}) => {
        const r = s.call('user-10', 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more });
        assert.equal(r.status, 200, r.body);
        shift = r.json.shift;
    };
    step('count', { counts: blank() });
    for (const category of ['cash', 'tbc', 'bog']) step('amount', { category, value: 0 });
    step('continue');
    step('withdrawal', { withdrawn: blank() });
    step('deposit-complete');
    const closed = s.call('user-10', 'POST', 'employee/close', { id: shift.id, version: shift.version, counts: blank(), withdrawn: blank(), requestId: crypto.randomUUID() });
    assert.equal(closed.status, 200, closed.body);

    const dash = s.call('user-1', 'GET', 'control/dashboard');
    assert.equal(dash.status, 200, dash.body);
    assert.ok(/ანა ბერიძე/.test(dash.body));
});

test('an employee cannot use manager routes and a stranger is rejected', () => {
    const s = session();
    for (const route of ['control/audit', 'control/training-archive', 'control/backup'])
        assert.ok([403, 404].includes(s.call('user-10', 'GET', route).status), route);
    for (const route of ['control/dashboard', 'control/shift', 'control/staff', 'control/branch', 'control/review-status', 'control/edit', 'control/cash-move', 'control/cash-move-cancel', 'control/finish', 'control/decide', 'control/float-policy'])
        assert.equal(s.call('user-10', 'POST', route, { shiftId: 'x', id: 'x' }).status, 403, route);
    const stranger = s.call('user-999', 'GET', 'employee/state');
    assert.equal(stranger.status, 401);
});

test('photo is stored on disk and served back only to its owner or a manager', () => {
    const s = session();
    const open = s.call('user-10', 'POST', 'employee/open', { counts: blank(), shift: 'morning', comment: '', requestId: crypto.randomUUID() });
    const shift = open.json.shift;
    const jpeg = 'data:image/jpeg;base64,/9j/2Q==';
    const up = s.call('user-10', 'POST', 'files', { shiftId: shift.id, phase: 'arrival', name: 'arrival.jpg', data: jpeg });
    assert.equal(up.status, 200, up.body);
    const fileId = up.json.id;
    assert.ok(fs.readdirSync(path.join(s.dataDir, 'photos')).length >= 1);
    const own = s.call('user-10', 'GET', 'files/' + fileId);
    assert.equal(own.status, 200, own.body);
    assert.equal(Buffer.from(own.bodyBase64 || '', 'base64')[0], 0xff);
    assert.equal(s.call('user-1', 'GET', 'files/' + fileId).status, 200);
    // A colleague from the same branch may look at it; another branch may not.
    assert.equal(s.call('user-11', 'GET', 'files/' + fileId).status, 200);
    assert.equal(s.call('user-20', 'GET', 'files/' + fileId).status, 404);
});

test('user removed from Laravel loses access but history stays', () => {
    const dir = { ...directory, employees: [...directory.employees] };
    const s = session(dir);
    s.call('user-11', 'POST', 'employee/open', { counts: blank(), shift: 'morning', comment: '', requestId: crypto.randomUUID() });
    dir.employees = dir.employees.filter(e => e.id !== 'user-11');
    assert.equal(s.call('user-11', 'GET', 'employee/state').status, 401);
    assert.ok(/user-11/.test(s.ledger()));
});

test('manager can finish an in-progress deposit and the employee no longer has it pending', () => {
    const s = session();
    s.call('user-10', 'GET', 'employee/state');
    const c = blank(); c[1] = 3;
    const open = s.call('user-10', 'POST', 'employee/open', { counts: c, shift: 'morning', comment: '', requestId: crypto.randomUUID() });
    assert.equal(open.status, 200, open.body);
    let shift = open.json.shift;
    const step = (action, more = {}) => {
        const r = s.call('user-10', 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more });
        assert.equal(r.status, 200, r.body);
        shift = r.json.shift;
    };
    step('count', { counts: c });
    for (const category of ['cash', 'tbc', 'bog']) step('amount', { category, value: 0 });
    step('continue');
    step('withdrawal', { withdrawn: c });
    const closed = s.call('user-10', 'POST', 'employee/close', { id: shift.id, version: shift.version, counts: c, withdrawn: c, requestId: crypto.randomUUID() });
    assert.equal(closed.status, 200, closed.body);
    shift = closed.json.shift;
    assert.ok(!shift.depositCompletedAt, 'deposit should still be pending');
    const before = s.call('user-10', 'GET', 'employee/state');
    assert.ok(JSON.stringify(before.json).includes(shift.id) && JSON.stringify(before.json.pendingDeposits || []).includes(shift.id), 'pending deposit should be listed first: ' + Object.keys(before.json));
    const denied = s.call('user-11', 'POST', 'control/finish', { shiftId: shift.id, version: shift.version });
    assert.notEqual(denied.status, 200);
    const done = s.call('user-1', 'POST', 'control/finish', { shiftId: shift.id, version: shift.version });
    assert.equal(done.status, 200, done.body);
    assert.ok(done.json.shift.depositCompletedAt);
    const again = s.call('user-1', 'POST', 'control/finish', { shiftId: shift.id, version: shift.version });
    assert.equal(again.status, 200, again.body);
    const st = s.call('user-10', 'GET', 'employee/state');
    assert.ok(!JSON.stringify(st.json.pendingDeposits || []).includes(shift.id), 'employee still sees it pending');
});

test('manager edits counts; the change propagates to the previous and next chained shift', () => {
    const s = session();
    const full = (who, counts, withdrawn = blank()) => {
        s.call(who, 'GET', 'employee/state');
        const open = s.call(who, 'POST', 'employee/open', { counts, shift: 'morning', comment: '', requestId: crypto.randomUUID() });
        assert.equal(open.status, 200, open.body);
        return open.json.shift;
    };
    const finish = (who, shift, c, w = blank()) => {
        const step = (action, more = {}) => { const r = s.call(who, 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more }); assert.equal(r.status, 200, r.body); shift = r.json.shift; };
        step('count', { counts: c });
        for (const category of ['cash', 'tbc', 'bog']) step('amount', { category, value: 0 });
        step('continue'); step('withdrawal', { withdrawn: w }); step('deposit-complete');
        const closed = s.call(who, 'POST', 'employee/close', { id: shift.id, version: shift.version, counts: c, withdrawn: w, requestId: crypto.randomUUID() });
        assert.equal(closed.status, 200, closed.body);
        return closed.json.shift;
    };
    const get = id => s.call('user-1', 'GET', 'control/shift?id=' + id).json;
    const c = blank(); c[1] = 3; c[3] = 2;
    let a = full('user-10', blank());
    a = finish('user-10', a, c);
    const b = full('user-12', c);
    const c2 = [...c]; c2[1] = 2;

    const bad = s.call('user-1', 'POST', 'control/edit', { shiftId: a.id, version: get(a.id).shift.version, patch: { closing: c2 }, comment: '' });
    assert.notEqual(bad.status, 200, 'comment must be required');

    const r1 = s.call('user-1', 'POST', 'control/edit', { shiftId: a.id, version: get(a.id).shift.version, patch: { closing: c2 }, comment: 'ანამ შეცდომით ჩაწერა' });
    assert.equal(r1.status, 200, r1.body);
    assert.deepEqual(r1.json.updatedNeighbors, [b.id]);
    const aNow = get(a.id), bNow = get(b.id);
    assert.deepEqual(aNow.shift.closing, c2);
    assert.deepEqual(aNow.shift.remaining, c2);
    assert.equal(aNow.shift.outgoingMismatch, true);
    assert.deepEqual(bNow.leftCounts, c2);
    assert.ok(bNow.shift.delta.some(n => n !== 0));
    assert.ok(aNow.events.some(e => e.action === 'ველები შესწორდა მენეჯერის მიერ'));

    const r2 = s.call('user-1', 'POST', 'control/edit', { shiftId: b.id, version: bNow.shift.version, patch: { opening: c2 }, comment: 'ნიკამ სხვა ჩაწერა' });
    assert.equal(r2.status, 200, r2.body);
    assert.deepEqual(r2.json.updatedNeighbors, [a.id]);
    assert.equal(get(a.id).shift.outgoingMismatch, false);
    assert.ok(get(b.id).shift.delta.every(n => n === 0));

    const stale = s.call('user-1', 'POST', 'control/edit', { shiftId: a.id, version: 1, patch: { closing: c }, comment: 'ძველი ვერსია' });
    assert.equal(stale.status, 409);
    const denied = s.call('user-12', 'POST', 'control/edit', { shiftId: a.id, version: get(a.id).shift.version, patch: { closing: c }, comment: 'არ შეიძლება' });
    assert.notEqual(denied.status, 200);
});

test('manager adds a cash top-up / take-out to a shift; only managers can, and it is stored with a comment', () => {
    const s = session();
    s.call('user-12', 'GET', 'employee/state');
    const c = blank(); c[1] = 3;
    const open = s.call('user-12', 'POST', 'employee/open', { counts: c, shift: 'morning', comment: '', requestId: crypto.randomUUID() });
    assert.equal(open.status, 200, open.body);
    const shift = open.json.shift;
    const denied = s.call('user-11', 'POST', 'control/cash-move', { shiftId: shift.id, version: shift.version, kind: 'addition', amount: 5000, comment: 'ტესტი' });
    assert.notEqual(denied.status, 200);
    const bad = s.call('user-1', 'POST', 'control/cash-move', { shiftId: shift.id, version: shift.version, kind: 'addition', amount: 0, comment: 'ტესტი' });
    assert.notEqual(bad.status, 200);
    const nocomment = s.call('user-1', 'POST', 'control/cash-move', { shiftId: shift.id, version: shift.version, kind: 'withdrawal', amount: 1000, comment: '' });
    assert.notEqual(nocomment.status, 200);
    const ok = s.call('user-1', 'POST', 'control/cash-move', { shiftId: shift.id, version: shift.version, kind: 'addition', amount: 5000, comment: 'ხურდის შევსება' });
    assert.equal(ok.status, 200, ok.body);
    assert.equal(ok.json.shift.operations.at(-1).kind, 'addition');
    assert.equal(ok.json.shift.operations.at(-1).amount, 5000);
    const stale = s.call('user-1', 'POST', 'control/cash-move', { shiftId: shift.id, version: shift.version, kind: 'withdrawal', amount: 1000, comment: 'ძველი ვერსია' });
    assert.equal(stale.status, 409);
});


// ---- helpers for the scenarios below
function runShift(s, who, opening, counted, withdrawn = blank(), { deposit = true, cash = 0 } = {}) {
    s.call(who, 'GET', 'employee/state');
    const open = s.call(who, 'POST', 'employee/open', { counts: opening, shift: 'morning', comment: '', requestId: crypto.randomUUID() });
    assert.equal(open.status, 200, open.body);
    let shift = open.json.shift;
    const step = (action, more = {}) => { const r = s.call(who, 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more }); assert.equal(r.status, 200, r.body); shift = r.json.shift; };
    step('count', { counts: counted });
    step('amount', { category: 'cash', value: cash });
    step('continue'); step('withdrawal', { withdrawn });
    if (deposit) step('deposit-complete');
    const closed = s.call(who, 'POST', 'employee/close', { id: shift.id, version: shift.version, counts: counted, withdrawn, requestId: crypto.randomUUID() });
    assert.equal(closed.status, 200, closed.body);
    return closed.json.shift;
}

test('employee may look at the own branch only: read-only, last 30 days, no history, other branches hidden', () => {
    const s = session();
    const c = blank(); c[1] = 3;
    const mine = runShift(s, 'user-10', c, c);
    const other = runShift(s, 'user-20', c, c);
    s.call('user-1', 'POST', 'control/cash-move', { shiftId: mine.id, version: s.call('user-1', 'GET', 'control/shift?id=' + mine.id).json.shift.version, kind: 'addition', amount: 500, comment: 'მენეჯერის შენიშვნა' });

    const dash = s.call('user-11', 'GET', 'control/dashboard?scopeBranch=stock-2&from=2020-01-01&to=2030-01-01');
    assert.equal(dash.status, 200, dash.body);
    assert.equal(dash.json.viewer, true);
    assert.equal(dash.json.owner, false);
    assert.deepEqual(dash.json.branches.map(b => b.id), ['stock-1']);
    assert.deepEqual(dash.json.shifts.map(x => x.id), [mine.id], 'only the own branch, whatever scope is asked');
    assert.ok(dash.json.shifts.every(x => x.actions.length === 0 && x.analysis.case === null), 'no manager comments');
    assert.equal(dash.json.records.length, 0);
    const span = (Date.parse(dash.json.range.to) - Date.parse(dash.json.range.from)) / 86400000;
    assert.equal(span, 29, 'range is forced to the last 30 days');

    const rec = s.call('user-11', 'GET', 'control/shift?id=' + mine.id);
    assert.equal(rec.status, 200, rec.body);
    assert.equal(rec.json.events.length, 0, 'history stays with the manager');
    assert.equal(rec.json.viewer, true);
    // The manager's own notes and name never reach an employee: the cash entry keeps only its amount.
    const fullRec = s.call('user-1', 'GET', 'control/shift?id=' + mine.id).json;
    const edited = s.call('user-1', 'POST', 'control/edit', { shiftId: mine.id, version: fullRec.shift.version, patch: { arrivalComment: 'შევასწორე' }, comment: 'მენეჯერის შესწორება' });
    assert.equal(edited.status, 200, edited.body);
    for (const reply of [s.call('user-11', 'GET', 'control/dashboard'), s.call('user-11', 'GET', 'control/shift?id=' + mine.id)]) {
        assert.equal(reply.status, 200, reply.body);
        for (const secret of ['მენეჯერის შენიშვნა', 'მენეჯერის შესწორება', '"user-1"', 'lastCorrection":{', 'reviewBasis', 'adminReview":{', 'recoveryConfirmedBy'])
            assert.ok(!reply.body.includes(secret), secret + ' leaked to an employee');
    }
    // the record opens up to colleagues once the next employee has counted and received the register
    assert.equal(s.call('user-11', 'GET', 'control/shift?id=' + mine.id).json.shift.concealed, true);
    assert.equal(s.call('user-11', 'POST', 'employee/open', { counts: c, shift: 'evening', comment: '', requestId: crypto.randomUUID() }).status, 200);
    const seen = s.call('user-11', 'GET', 'control/shift?id=' + mine.id).json.shift;
    assert.deepEqual(seen.operations.map(o => [o.kind, o.amount, o.manager, o.comment, o.by]), [['addition', 500, true, undefined, undefined]]);
    assert.ok(s.call('user-1', 'GET', 'control/shift?id=' + mine.id).body.includes('მენეჯერის შენიშვნა'), 'the manager still sees the note');
    assert.equal(s.call('user-11', 'GET', 'control/shift?id=' + other.id).status, 404, 'another branch');
    assert.equal(s.call('user-20', 'GET', 'control/shift?id=' + mine.id).status, 404);
    assert.deepEqual(s.call('user-20', 'GET', 'control/dashboard').json.shifts.map(x => x.id), [other.id]);
    // The manager still receives everything.
    const full = s.call('user-1', 'GET', 'control/dashboard?from=2020-01-01&to=2030-01-01');
    assert.equal(full.json.shifts.length, 3);
    assert.ok(!full.json.viewer);
});

test('history flag and event details: employee steps are tagged, manager actions add the history button', () => {
    const s = session();
    const c = blank(); c[1] = 3;
    const shift = runShift(s, 'user-10', c, c, c, { deposit: false });
    let row = s.call('user-1', 'GET', 'control/dashboard?from=2020-01-01&to=2030-01-01').json.shifts.find(x => x.id === shift.id);
    assert.equal(row.hasHistory, false, 'employee entry alone is not a manager history');
    let rec = s.call('user-1', 'GET', 'control/shift?id=' + shift.id).json;
    assert.ok(rec.events.length >= 5);
    assert.ok(rec.events.every(e => e.source === 'employee'), JSON.stringify(rec.events.map(e => [e.action, e.source])));
    const done = s.call('user-1', 'POST', 'control/finish', { shiftId: shift.id, version: rec.shift.version });
    assert.equal(done.status, 200, done.body);
    row = s.call('user-1', 'GET', 'control/dashboard?from=2020-01-01&to=2030-01-01').json.shifts.find(x => x.id === shift.id);
    assert.equal(row.hasHistory, true, 'finishing by the manager is history');
    rec = s.call('user-1', 'GET', 'control/shift?id=' + shift.id).json;
    const fin = rec.events.find(e => e.action === 'მენეჯერმა ჩარიცხვის ეტაპი დაასრულა');
    assert.equal(fin.source, 'manager');
    // ჩეკებით 0 ₾ იყო ჩასარიცხი, აღებულია 300 ₾ — „თანხის აღება" წითელია, ამიტომ სტატუსი „არასწორი".
    assert.deepEqual(fin.status, { from: 'active', to: 'issue' });
    const wd = rec.analysis.stages.find(x => x.id === 'withdraw');
    assert.equal(wd.status, 'issue', JSON.stringify(wd));
    assert.match(wd.issues.join(' '), /მეტი აიღო/);
});

test('linked shift update records what changed and the status change', () => {
    const s = session();
    const c = blank(); c[1] = 3; c[3] = 2;
    const a = runShift(s, 'user-10', blank(), c);
    const b = runShift(s, 'user-12', c, c);
    const c2 = [...c]; c2[1] = 2;
    const ver = s.call('user-1', 'GET', 'control/shift?id=' + a.id).json.shift.version;
    const r = s.call('user-1', 'POST', 'control/edit', { shiftId: a.id, version: ver, patch: { closing: c2 }, comment: 'დათვლა შესწორდა' });
    assert.equal(r.status, 200, r.body);
    const ev = s.call('user-1', 'GET', 'control/shift?id=' + b.id).json.events.find(e => e.action === 'დაკავშირებული სმენის შედარება განახლდა');
    assert.ok(ev, 'neighbour event exists');
    assert.equal(ev.linked.shiftId, a.id);
    assert.equal(ev.linked.from, 34000); assert.equal(ev.linked.to, 24000);
    assert.deepEqual(ev.status, { from: 'accurate', to: 'issue' });
});

test('take-out cannot exceed the register and a manager entry can be cancelled', () => {
    const s = session();
    s.call('user-12', 'GET', 'employee/state');
    const c = blank(); c[1] = 3;                                  // 300.00
    const open = s.call('user-12', 'POST', 'employee/open', { counts: c, shift: 'morning', comment: '', requestId: crypto.randomUUID() });
    let v = open.json.shift.version; const id = open.json.shift.id;
    const tooMuch = s.call('user-1', 'POST', 'control/cash-move', { shiftId: id, version: v, kind: 'withdrawal', amount: 30001, comment: 'ძალიან დიდი' });
    assert.equal(tooMuch.status, 400, tooMuch.body);
    assert.ok(/მაქსიმუმ 300\.00/.test(tooMuch.json.error), tooMuch.json.error);
    const ok = s.call('user-1', 'POST', 'control/cash-move', { shiftId: id, version: v, kind: 'withdrawal', amount: 30000, comment: 'ზუსტად ყველაფერი' });
    assert.equal(ok.status, 200, ok.body);
    v = ok.json.shift.version; const opId = ok.json.shift.operations.at(-1).id;
    assert.equal(s.call('user-11', 'POST', 'control/cash-move-cancel', { shiftId: id, version: v, operationId: opId, comment: 'არ შეიძლება' }).status, 403);
    assert.notEqual(s.call('user-1', 'POST', 'control/cash-move-cancel', { shiftId: id, version: v, operationId: opId, comment: '' }).status, 200);
    assert.equal(s.call('user-1', 'POST', 'control/cash-move-cancel', { shiftId: id, version: v, operationId: 'nope', comment: 'არ არსებობს' }).status, 404);
    const cancel = s.call('user-1', 'POST', 'control/cash-move-cancel', { shiftId: id, version: v, operationId: opId, comment: 'შეცდომით შევიტანე' });
    assert.equal(cancel.status, 200, cancel.body);
    assert.equal(cancel.json.shift.operations.length, 0);
    const ev = s.call('user-1', 'GET', 'control/shift?id=' + id).json.events.at(-1);
    assert.equal(ev.action, 'სალაროდან გამოტანა გაუქმდა');
    assert.equal(ev.cancelled.amount, 30000);
});

test('editing the taken amount keeps the deposit finished unless the manager reopens it', () => {
    const s = session();
    const c = blank(); c[1] = 6;
    const w = blank(); w[1] = 3;
    const a = runShift(s, 'user-10', blank(), c, w);
    assert.ok(a.id);
    const get = () => s.call('user-1', 'GET', 'control/shift?id=' + a.id).json;
    const w2 = blank(); w2[1] = 4;
    const r1 = s.call('user-1', 'POST', 'control/edit', { shiftId: a.id, version: get().shift.version, patch: { withdrawn: w2 }, comment: 'გატანა 400 იყო' });
    assert.equal(r1.status, 200, r1.body);
    assert.ok(get().shift.depositCompletedAt, 'stays finished by default');
    { const st = get().events.at(-1).status; assert.equal(st.from, st.to, 'status did not change'); }
    const w3 = blank(); w3[1] = 2;
    const r2 = s.call('user-1', 'POST', 'control/edit', { shiftId: a.id, version: get().shift.version, patch: { withdrawn: w3 }, comment: 'ჩარიცხვა თავიდან', keepDeposit: false });
    assert.equal(r2.status, 200, r2.body);
    assert.equal(get().shift.depositCompletedAt, null, 'reopened on request');
    assert.equal(get().events.at(-1).status.to, 'active');
});

test('forced close: a sole manager closes at any time and the next employee opens straight away', () => {
    const s = session();
    s.call('user-10', 'GET', 'employee/state');
    const c = blank(); c[1] = 3;
    const open = s.call('user-10', 'POST', 'employee/open', { counts: c, shift: 'morning', comment: '', requestId: crypto.randomUUID() });
    const id = open.json.shift.id;
    const close = s.call('user-1', 'POST', 'control/propose', { type: 'exception', shiftId: id });
    assert.equal(close.status, 200, close.body);
    assert.equal(close.json.state, 'approved', 'no second manager exists, so it is applied at once');
    const rec = s.call('user-1', 'GET', 'control/shift?id=' + id).json;
    assert.equal(rec.shift.exceptionClosed, true);
    // nothing to restore and nothing blocked: the next person counts and receives; there is no left amount to compare with
    assert.equal(s.call('user-11', 'GET', 'employee/state').json.holder, null);
    const opened = s.call('user-11', 'POST', 'employee/open', { counts: c, shift: 'evening', comment: '', requestId: crypto.randomUUID() });
    assert.equal(opened.status, 200, opened.body);
    const next = s.call('user-1', 'GET', 'control/shift?id=' + opened.json.shift.id).json;
    assert.equal(next.leftCounts, null);
    assert.equal(next.shift.delta, null);
});

test('with two managers: closing an open shift is immediate, other requests still need the second manager', () => {
    const two = { ...directory, employees: [...directory.employees.filter(e => e.id !== 'user-2'), { id: 'user-2', name: 'მეორე მენეჯერი', role: 'manager', branchId: '', phone: '' }] };
    const s = session(two);
    s.call('user-10', 'GET', 'employee/state');
    const c = blank(); c[1] = 3;
    const open = s.call('user-10', 'POST', 'employee/open', { counts: c, shift: 'morning', comment: '', requestId: crypto.randomUUID() });
    const done = s.call('user-1', 'POST', 'control/propose', { type: 'exception', shiftId: open.json.shift.id, comment: 'თანამშრომელი წავიდა' });
    assert.equal(done.status, 200, done.body);
    assert.equal(done.json.state, 'approved');
    assert.ok(s.call('user-1', 'GET', 'control/shift?id=' + open.json.shift.id).json.shift.closedAt);
    assert.equal(s.call('user-11', 'POST', 'employee/open', { counts: c, shift: 'evening', comment: '', requestId: crypto.randomUUID() }).status, 200);
    // an amount adjustment still waits for the other manager
    const req = s.call('user-1', 'POST', 'control/propose', { type: 'adjustment', shiftId: open.json.shift.id, amount: 500, comment: 'შესწორება ტესტისთვის' });
    assert.equal(req.json.state, 'pending', req.body);
    const own = s.call('user-1', 'POST', 'control/decide', { id: req.json.id, version: req.json.version, decision: 'approved', comment: 'ჩემი' });
    assert.equal(own.status, 403);
    assert.ok(!/დემო/.test(own.json.error), 'no demo wording on the real server');
});

test('a receipt amount without a photo turns the receipts stage red', () => {
    const s = session();
    s.call('user-10', 'POST', 'employee/register', { phone: '+995555123456', branch_id: 'stock-1' });
    const c = blank(); c[1] = 3;
    const shift = runShift(s, 'user-10', c, c, c, { cash: 30000 });     // 300 GEL of cash sales: all of it has to be taken out
    const rec = s.call('user-1', 'GET', 'control/shift?id=' + shift.id).json;
    const receipts = rec.analysis.stages.find(x => x.id === 'receipts');
    assert.equal(receipts.status, 'issue', JSON.stringify(receipts));
    assert.match(receipts.issues.join(' '), /ჩეკის ფოტო არ არის ატვირთული/);
});

test('a finished deposit without a receipt photo turns the deposit stage red', () => {
    const s = session();
    s.call('user-10', 'POST', 'employee/register', { phone: '+995555123456', branch_id: 'stock-1' });
    const c = blank(); c[1] = 3; const w = blank(); w[1] = 1;
    const shift = runShift(s, 'user-10', c, c, w);
    const deposit = s.call('user-1', 'GET', 'control/shift?id=' + shift.id).json.analysis.stages.find(x => x.id === 'deposit');
    assert.equal(deposit.status, 'issue', JSON.stringify(deposit));
    assert.match(deposit.issues.join(' '), /ქვითრის ფოტო არ არის ატვირთული/);
});

test('a manager adds receipt photos; employee photos stay and the red stages clear', () => {
    const s = session();
    s.call('user-10', 'POST', 'employee/register', { phone: '+995555123456', branch_id: 'stock-1' });
    s.call('user-11', 'POST', 'employee/register', { phone: '+995555123457', branch_id: 'stock-1' });
    const c = blank(); c[1] = 3; const w = blank(); w[1] = 1;
    const shift = runShift(s, 'user-10', c, c, w, { cash: 10000 });
    const jpeg = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
    const stages = () => Object.fromEntries(s.call('user-1', 'GET', 'control/shift?id=' + shift.id).json.analysis.stages.map(x => [x.id, x.status]));
    assert.equal(stages().receipts, 'issue'); assert.equal(stages().deposit, 'issue');
    assert.equal(s.call('user-11', 'POST', 'control/photo-add', { shiftId: shift.id, version: shift.version, category: 'cash', data: jpeg }).status, 403, 'employees cannot use it');
    let version = shift.version;
    for (const category of ['cash', 'cash', 'deposit']) {
        const r = s.call('user-1', 'POST', 'control/photo-add', { shiftId: shift.id, version, category, data: jpeg });
        assert.equal(r.status, 200, r.body); version = r.json.shift.version;
    }
    assert.equal(s.call('user-1', 'POST', 'control/photo-add', { shiftId: shift.id, version, category: 'cash', data: 'data:image/jpeg;base64,AAAA' }).status, 400);
    assert.equal(stages().receipts, 'saved'); assert.equal(stages().deposit, 'saved');
    const rec = s.call('user-1', 'GET', 'control/shift?id=' + shift.id).json;
    assert.equal(rec.shift.receipts.photos.filter(p => p.manager && !p.deletedAt).length, 3);
    assert.ok(rec.shift.depositCompletedAt, 'the deposit stays finished');
    assert.ok(rec.events.some(e => e.action === 'მენეჯერმა ჩეკის ფოტო დაამატა' && e.source === 'manager'));
    // the photo is readable, and a colleague sees it without the manager's name
    assert.equal(s.call('user-1', 'GET', 'files/' + rec.shift.receipts.photos[0].id).status, 200);
    const seen = s.call('user-11', 'GET', 'control/shift?id=' + shift.id);
    assert.equal(seen.status, 200); assert.ok(!seen.body.includes('"by"'), seen.body.slice(0, 200));
});

test('an employee cannot see the last count of the branch until the next employee has counted and received', () => {
    const s = session();
    s.call('user-10', 'POST', 'employee/register', { phone: '+995555123456', branch_id: 'stock-1' });
    s.call('user-11', 'POST', 'employee/register', { phone: '+995555123457', branch_id: 'stock-1' });
    const c = blank(); c[1] = 3; const closing = blank(); closing[1] = 2; closing[2] = 7; const w = blank(); w[1] = 1;
    const first = runShift(s, 'user-10', c, closing, w, { cash: 10000 });
    for (const who of ['user-11', 'user-10']) {
        const list = s.call(who, 'GET', 'control/dashboard'), rec = s.call(who, 'GET', 'control/shift?id=' + first.id);
        assert.equal(list.status, 200); assert.equal(rec.status, 200, rec.body);
        const row = list.json.shifts.find(x => x.id === first.id);
        for (const v of [row, rec.json.shift]) { assert.equal(v.concealed, true); assert.deepEqual(v.opening, c); for (const k of ['closing', 'counted', 'withdrawn', 'withdrawnSelection', 'remaining', 'closedAt']) assert.ok(v[k] == null, k + ' is hidden'); assert.equal(v.receipts.amounts.cash, null); }
        assert.equal(rec.json.leftCounts, null); assert.equal(rec.json.outgoing, null);
        assert.ok(!rec.body.includes(JSON.stringify(closing)) && !list.body.includes(JSON.stringify(closing)), 'the closing denominations are not sent');
    }
    // the manager still sees everything
    assert.deepEqual(s.call('user-1', 'GET', 'control/shift?id=' + first.id).json.shift.closing, closing);
    // the next employee counts and receives -> the earlier shift opens up, the new last one is hidden
    const left = closing.map((n, i) => n - w[i]);
    const open = s.call('user-11', 'POST', 'employee/open', { counts: left, shift: 'evening', comment: '', requestId: crypto.randomUUID() });
    assert.equal(open.status, 200, open.body);
    const after = s.call('user-11', 'GET', 'control/shift?id=' + first.id).json;
    assert.ok(!after.shift.concealed); assert.deepEqual(after.shift.closing, closing);
    assert.equal(s.call('user-10', 'GET', 'control/shift?id=' + open.json.shift.id).json.shift.concealed, true);
});

test('an employee opens the cash of another object: it joins that object\'s chain and the own object stays free', () => {
    const s = session();
    const full = (who, at, counts = blank()) => {
        const open = s.call(who, 'POST', 'employee/open', { counts, shift: 'morning', comment: '', requestId: crypto.randomUUID(), ...(at ? { at } : {}) });
        assert.equal(open.status, 200, open.body);
        let shift = open.json.shift;
        // from here on no "at" is sent: the open shift decides the object
        const step = (action, more = {}) => { const r = s.call(who, 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more }); assert.equal(r.status, 200, r.body); shift = r.json.shift; };
        step('count', { counts }); for (const category of ['cash', 'tbc', 'bog']) step('amount', { category, value: 0 });
        step('continue'); step('withdrawal', { withdrawn: blank() }); step('deposit-complete');
        const closed = s.call(who, 'POST', 'employee/close', { id: shift.id, version: shift.version, counts, withdrawn: blank(), requestId: crypto.randomUUID() });
        assert.equal(closed.status, 200, closed.body);
        return open.json.shift;
    };
    // the list of objects comes with the state; the own object is the default
    let state = s.call('user-10', 'GET', 'employee/state');
    assert.deepEqual(state.json.branches.map(b => b.id).sort(), ['stock-1', 'stock-2']);
    assert.equal(state.json.branch.id, 'stock-1');
    // the home employee of object 2 works a shift and leaves 5 coins of the first denomination
    const left = blank(); left[0] = 5;
    const first = full('user-20', '', left);
    // ანა (object 1) looks at object 2 and opens its cash
    state = s.call('user-10', 'GET', 'employee/state?at=stock-2');
    assert.equal(state.json.branch.id, 'stock-2');
    assert.equal(state.json.holder, null);
    assert.equal(s.call('user-10', 'POST', 'employee/open', { counts: left, shift: 'morning', comment: '', requestId: crypto.randomUUID(), at: 'no-such-object' }).json.shift.branchId, 'stock-1', 'an unknown object falls back to the own one');
    // …that opened her own object by mistake: she is busy there now and cannot open a second cash elsewhere
    assert.equal(s.call('user-10', 'POST', 'employee/open', { counts: left, shift: 'morning', comment: '', requestId: crypto.randomUUID(), at: 'stock-2' }).status, 409);
    const s2 = session();
    const firstB = (() => { const o = s2.call('user-20', 'POST', 'employee/open', { counts: left, shift: 'morning', comment: '', requestId: crypto.randomUUID() }); return o.json.shift; })();
    // object 2 is held by its own employee: the guest has to wait
    assert.equal(s2.call('user-10', 'GET', 'employee/state?at=stock-2').json.holder.id, 'user-20');
    assert.equal(s2.call('user-10', 'POST', 'employee/open', { counts: left, shift: 'morning', comment: '', requestId: crypto.randomUUID(), at: 'stock-2' }).status, 409);
    assert.ok(firstB);

    const s3 = session();
    const base = (() => { const o = s3.call('user-20', 'POST', 'employee/open', { counts: left, shift: 'morning', comment: '', requestId: crypto.randomUUID() }); let shift = o.json.shift;
        const step = (action, more = {}) => { const r = s3.call('user-20', 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more }); assert.equal(r.status, 200, r.body); shift = r.json.shift; };
        step('count', { counts: left }); for (const category of ['cash', 'tbc', 'bog']) step('amount', { category, value: 0 });
        step('continue'); step('withdrawal', { withdrawn: blank() }); step('deposit-complete');
        assert.equal(s3.call('user-20', 'POST', 'employee/close', { id: shift.id, version: shift.version, counts: left, withdrawn: blank(), requestId: crypto.randomUUID() }).status, 200);
        return shift; })();
    const guest = s3.call('user-10', 'POST', 'employee/open', { counts: left, shift: 'evening', comment: '', requestId: crypto.randomUUID(), at: 'stock-2' });
    assert.equal(guest.status, 200, guest.body);
    assert.equal(guest.json.shift.branchId, 'stock-2');
    const raw = id => JSON.parse(s3.ledger()).main.shifts.find(r => r.id === id);
    assert.equal(raw(guest.json.shift.id).homeBranchId, 'stock-1');
    assert.equal(raw(guest.json.shift.id).previousHandoverId, base.id, 'it continues the chain of the object it was opened at');
    assert.deepEqual(raw(guest.json.shift.id).expected, left);
    // while it is open every call lands at object 2 without saying so, and object 1 stays free for her colleagues
    state = s3.call('user-10', 'GET', 'employee/state');
    assert.equal(state.json.branch.id, 'stock-2');
    assert.equal(state.json.holder.id, 'user-10');
    assert.equal(s3.call('user-11', 'GET', 'employee/state').json.holder, null);
    assert.equal(s3.call('user-11', 'POST', 'employee/open', { counts: blank(), shift: 'evening', comment: '', requestId: crypto.randomUUID() }).status, 200);
    // the home employee of object 2 waits for the guest
    assert.equal(s3.call('user-20', 'GET', 'employee/state').json.holder.id, 'user-10');
    let shift = guest.json.shift;
    const step = (action, more = {}) => { const r = s3.call('user-10', 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more }); assert.equal(r.status, 200, r.body); shift = r.json.shift; };
    const out = blank(); out[0] = 2; const keep = blank(); keep[0] = 3;
    step('count', { counts: left }); for (const category of ['cash', 'tbc', 'bog']) step('amount', { category, value: 0 });
    step('continue'); step('withdrawal', { withdrawn: out });
    const closed = s3.call('user-10', 'POST', 'employee/close', { id: shift.id, version: shift.version, counts: left, withdrawn: out, requestId: crypto.randomUUID() });
    assert.equal(closed.status, 200, closed.body);
    // back at the own object; the deposit of the guest shift is still hers to finish, with its photo
    state = s3.call('user-10', 'GET', 'employee/state');
    assert.equal(state.json.branch.id, 'stock-1');
    assert.equal(state.json.pendingDeposits.length, 1);
    assert.equal(state.json.pendingDeposits[0].branchId, 'stock-2');
    // …and she finishes it from her own object, without naming the other one
    const pending = state.json.pendingDeposits[0];
    const finished = s3.call('user-10', 'POST', 'employee/deposit', { id: pending.id, version: pending.version, action: 'complete', comment: 'ჩავრიცხე' });
    assert.equal(finished.status, 200, finished.body);
    assert.equal(s3.call('user-10', 'GET', 'employee/state').json.pendingDeposits.length, 0);
    // the next employee of object 2 receives what the guest left
    const next = s3.call('user-20', 'POST', 'employee/open', { counts: keep, shift: 'morning', comment: '', requestId: crypto.randomUUID() });
    assert.equal(next.status, 200, next.body);
    assert.equal(raw(next.json.shift.id).previousHandoverId, shift.id);
    assert.deepEqual(raw(next.json.shift.id).expected, keep);
    // the manager sees the guest shift under object 2
    const dash = s3.call('user-1', 'GET', 'control/dashboard');
    const row = dash.json.shifts.find(r => r.id === shift.id);
    assert.equal(row.branchId, 'stock-2'); assert.equal(row.employeeId, 'user-10');
    void first; void full;
});

test('the closing count must reach what was received at the opening', () => {
    const s = session();
    const start = blank(); start[3] = 5;                       // 5 x 20 = 100
    let shift = s.call('user-10', 'POST', 'employee/open', { counts: start, shift: 'morning', comment: '', requestId: crypto.randomUUID() }).json.shift;
    const count = counts => s.call('user-10', 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action: 'count', counts });
    assert.equal(count(blank()).status, 422, 'an empty count does not pass');
    const less = blank(); less[3] = 4;
    const refused = count(less);
    assert.equal(refused.status, 422); assert.match(refused.json.error, /გადათვალეთ/);
    // a manager take-out during the shift lowers the bar by exactly that amount
    assert.equal(s.call('user-1', 'POST', 'control/cash-move', { shiftId: shift.id, version: shift.version, kind: 'withdrawal', amount: 2000, comment: 'ინკასაცია', requestId: crypto.randomUUID() }).status, 200);
    shift = s.call('user-10', 'GET', 'employee/state').json.sessions[0];
    assert.equal(count(less).status, 200);
});

test('the take-out step cannot be passed without taking what is due, nor with notes that were not counted', () => {
    const s = session();
    const start = blank(); start[3] = 5;                                    // opening: 5 x 20 = 100
    let shift = s.call('user-10', 'POST', 'employee/open', { counts: start, shift: 'morning', comment: '', requestId: crypto.randomUUID() }).json.shift;
    const step = (action, more = {}) => { const r = s.call('user-10', 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more }); if (r.status === 200) shift = r.json.shift; return r; };
    const counted = blank(); counted[3] = 6; counted[5] = 1;               // closing: 6 x 20 + 1 x 5 = 125
    assert.equal(step('count', { counts: counted }).status, 200);
    assert.equal(step('amount', { category: 'cash', value: 2530 }).status, 200);      // 25.30 GEL of cash sales
    for (const category of ['tbc', 'bog']) assert.equal(step('amount', { category, value: 0 }).status, 200);
    assert.equal(step('continue').status, 200);
    // due 25.30 -> rounded down to 25.00 -> one 20 and one 5
    const nothing = step('withdrawal', { withdrawn: blank() });
    assert.equal(nothing.status, 422); assert.match(nothing.json.error, /მინიმუმ 25\.00/);
    const part = blank(); part[3] = 1;
    assert.equal(step('withdrawal', { withdrawn: part }).status, 422, '20 of 25 is not enough');
    const fake = blank(); fake[4] = 3;                                      // three 10s were never counted
    const refused = step('withdrawal', { withdrawn: fake });
    assert.equal(refused.status, 422); assert.match(refused.json.error, /ვიდრე სალაროში დათვალეთ/);
    const right = blank(); right[3] = 1; right[5] = 1;
    assert.equal(step('withdrawal', { withdrawn: right }).status, 200);
});

test('when the exact amount cannot be made from the counted notes, the nearest lower amount is enough; nothing due means nothing to take', () => {
    const s = session();
    const start = blank(); start[2] = 2;                                    // 2 x 50
    let shift = s.call('user-10', 'POST', 'employee/open', { counts: start, shift: 'morning', comment: '', requestId: crypto.randomUUID() }).json.shift;
    const step = (action, more = {}) => { const r = s.call('user-10', 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more }); if (r.status === 200) shift = r.json.shift; return r; };
    const counted = blank(); counted[2] = 3;                                // only 50s in the register: 150
    step('count', { counts: counted }); step('amount', { category: 'cash', value: 7000 });      // 70 GEL due
    for (const category of ['tbc', 'bog']) step('amount', { category, value: 0 });
    step('continue');
    assert.equal(step('withdrawal', { withdrawn: blank() }).status, 422);
    const one = blank(); one[2] = 1;                                        // 50 is the most that fits into 70
    assert.equal(step('withdrawal', { withdrawn: one }).status, 200);

    const t = session();
    let other = t.call('user-10', 'POST', 'employee/open', { counts: start, shift: 'morning', comment: '', requestId: crypto.randomUUID() }).json.shift;
    const go = (action, more = {}) => { const r = t.call('user-10', 'POST', 'employee/receipts', { id: other.id, version: other.version, action, ...more }); if (r.status === 200) other = r.json.shift; return r; };
    go('count', { counts: start }); for (const category of ['cash', 'tbc', 'bog']) go('amount', { category, value: 0 }); go('continue');
    assert.equal(go('withdrawal', { withdrawn: blank() }).status, 200, 'no cash sales: nothing has to be taken');
});

test('an employee with an open cash is told so when trying to open a second one', () => {
    const s = session();
    const c = blank(); c[1] = 1;
    assert.equal(s.call('user-10', 'POST', 'employee/open', { counts: c, shift: 'morning', comment: '', requestId: crypto.randomUUID() }).status, 200);
    const again = s.call('user-10', 'POST', 'employee/open', { counts: c, shift: 'morning', comment: '', requestId: crypto.randomUUID(), at: 'stock-2' });
    assert.equal(again.status, 409); assert.match(again.json.error, /უკვე გაქვთ ღია სალარო \(ბათუმი 1\)/);
    const busy = s.call('user-11', 'POST', 'employee/open', { counts: c, shift: 'morning', comment: '', requestId: crypto.randomUUID() });
    assert.equal(busy.status, 409); assert.match(busy.json.error, /ჯერ არ არის გადაბარებული/);
});

test('opening needs a real count: three fields, or as many as the previous person left', () => {
    const s = session({ ...directory, minCount: undefined });
    const open = (who, counts) => s.call(who, 'POST', 'employee/open', { counts, shift: 'morning', requestId: crypto.randomUUID() });
    const two = blank(); two[1] = 3; two[3] = 2;
    assert.equal(open('user-10', two).status, 422);                       // nothing known about the register: three fields
    const three = blank(); three[1] = 3; three[3] = 2; three[5] = 1;
    const first = open('user-10', three); assert.equal(first.status, 200);
});

test('within ten minutes of the previous count the next employee may take the cash over without counting', () => {
    const s = session();
    const c = blank(); c[1] = 3; c[3] = 2;
    const open = s.call('user-10', 'POST', 'employee/open', { counts: c, shift: 'morning', requestId: crypto.randomUUID() });
    let shift = open.json.shift;
    assert.equal(s.call('user-11', 'GET', 'employee/state').json.quickAccept, null);       // still occupied
    const step = (action, more = {}) => { const r = s.call('user-10', 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more }); assert.equal(r.status, 200, r.body); shift = r.json.shift; };
    step('count', { counts: c }); step('amount', { category: 'cash', value: 0 }); step('continue'); step('withdrawal', { withdrawn: blank() });
    assert.equal(s.call('user-10', 'POST', 'employee/close', { id: shift.id, version: shift.version, counts: c, withdrawn: blank(), requestId: crypto.randomUUID() }).status, 200);
    const offer = s.call('user-11', 'GET', 'employee/state').json.quickAccept;
    assert.equal(offer.from, 'ანა ბერიძე');
    const taken = s.call('user-11', 'POST', 'employee/open', { counts: blank(), accept: true, shift: 'morning', requestId: crypto.randomUUID() });
    assert.equal(taken.status, 200, taken.body);
    const stored = JSON.parse(s.ledger()).main.shifts.find(x => x.id === taken.json.shift.id);
    assert.deepEqual(stored.opening, c); assert.equal(stored.acceptedWithoutCount, true); assert.ok(stored.delta.every(n => n === 0));
});

// ---- storage layout: history rows and the shift archive ------------------------------------------------
function oneShift(s, who, c, cash = 0, withdrawn = blank()) {
    const open = s.call(who, 'POST', 'employee/open', { counts: c, shift: 'morning', requestId: crypto.randomUUID() });
    assert.equal(open.status, 200, open.body);
    let shift = open.json.shift;
    const step = (action, more = {}) => { const r = s.call(who, 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more }); assert.equal(r.status, 200, r.body); shift = r.json.shift; };
    step('count', { counts: c }); step('amount', { category: 'cash', value: cash }); step('continue'); step('withdrawal', { withdrawn });
    assert.equal(s.call(who, 'POST', 'employee/close', { id: shift.id, version: shift.version, counts: c, withdrawn, requestId: crypto.randomUUID() }).status, 200);
    return shift.id;
}
const today = () => new Date(Date.now() + 14400000).toISOString().slice(0, 10);

test('history is stored as separate rows; the ledger row carries no events', () => {
    const s = session();
    const c = blank(); c[1] = 3;
    const id = oneShift(s, 'user-10', c);
    assert.equal(JSON.parse(s.ledger()).main.events.length, 0);
    assert.ok(s.db.events.length >= 6);
    assert.ok(s.db.events.every(row => row.id && row.day === today() && JSON.parse(row.payload).action));
    // the record still shows its whole history, and the audit page still works
    assert.ok(s.call('user-1', 'GET', 'control/shift?id=' + id).json.events.some(e => e.action === 'სალარო გადააბარა'));
    const audit = s.call('user-1', 'GET', 'control/audit').json;
    assert.equal(audit.events.length, s.db.events.length); assert.equal(audit.hasMore, false);
    // a manager action marks the row in the list without loading the history
    s.call('user-1', 'POST', 'control/review-status', { shiftId: id, shiftVersion: s.call('user-1', 'GET', 'control/shift?id=' + id).json.shift.version, caseVersion: 0, status: 'issue', comment: 'შემოწმება' });
    assert.equal(s.call('user-1', 'GET', 'control/dashboard?latest=1').json.shifts.find(x => x.id === id).hasHistory, true);
});

test('settled old shifts move to the archive and come back when a manager asks for them', () => {
    const s = session({ ...directory, archiveDays: 0 });
    const c = blank(); c[1] = 3;
    const a = oneShift(s, 'user-10', c), b = oneShift(s, 'user-11', c);
    oneShift(s, 'user-12', c);                                   // the third opening makes "b" settled as well
    const core = () => JSON.parse(s.ledger()).main;
    assert.ok(s.db.archive.has(a) && s.db.archive.has(b));
    assert.ok(!core().shifts.some(x => x.id === a) && core().shifts.length === 1);
    assert.equal(core().archivedThrough, today());
    // list for the period, one record, its neighbours
    assert.equal(s.call('user-1', 'GET', `control/dashboard?from=${today()}&to=${today()}`).json.shifts.length, 3);
    const rec = s.call('user-1', 'GET', 'control/shift?id=' + a);
    assert.equal(rec.status, 200, rec.body); assert.equal(rec.json.successor.id, b);
    assert.ok(rec.json.events.length >= 6);
    // an edit of an archived record is stored and reaches the next shift
    const next = blank(); next[1] = 4;
    const edit = s.call('user-1', 'POST', 'control/edit', { shiftId: a, version: rec.json.shift.version, patch: { closing: next }, comment: 'გადათვლა' });
    assert.equal(edit.status, 200, edit.body);
    assert.deepEqual(JSON.parse(s.db.archive.get(a).payload).shift.closing, next);
    assert.deepEqual(JSON.parse(s.db.archive.get(b).payload).shift.expected, next);
    assert.ok(!core().shifts.some(x => x.id === a), 'still archived');
    // employees are not slowed down by it and still open the cash
    assert.equal(s.call('user-10', 'GET', 'employee/state').status, 200);
});

test('an archived shift whose deposit is reopened returns to the ledger and to the employee', () => {
    const s = session({ ...directory, archiveDays: 0 });
    const c = blank(); c[1] = 3; const w = blank(); w[1] = 1;
    const a = oneShift(s, 'user-10', c, 10000, w);
    let ver = s.call('user-1', 'GET', 'control/shift?id=' + a).json.shift.version;
    assert.equal(s.call('user-1', 'POST', 'control/finish', { shiftId: a, version: ver }).status, 200);
    oneShift(s, 'user-11', blank().map((_, i) => i === 1 ? 2 : 0));
    assert.ok(s.db.archive.has(a));
    assert.equal(s.call('user-10', 'GET', 'employee/state').json.pendingDeposits.length, 0);
    ver = s.call('user-1', 'GET', 'control/shift?id=' + a).json.shift.version;
    const w2 = blank(); w2[1] = 2;
    const edit = s.call('user-1', 'POST', 'control/edit', { shiftId: a, version: ver, patch: { withdrawn: w2 }, comment: 'მეტი აიღო', keepDeposit: false });
    assert.equal(edit.status, 200, edit.body);
    assert.ok(!s.db.archive.has(a));
    assert.equal(s.call('user-10', 'GET', 'employee/state').json.pendingDeposits.length, 1);
});

test('photos of archived shifts are kept on disk and still served', () => {
    const s = session({ ...directory, archiveDays: 0 });
    const c = blank(); c[1] = 3;
    const open = s.call('user-10', 'POST', 'employee/open', { counts: c, shift: 'morning', requestId: crypto.randomUUID() });
    const up = s.call('user-10', 'POST', 'files', { shiftId: open.json.shift.id, phase: 'arrival', name: 'a.jpg', data: 'data:image/jpeg;base64,/9j/2Q==' });
    assert.equal(up.status, 200, up.body);
    let shift = open.json.shift; shift.version = JSON.parse(s.ledger()).main.shifts[0].version;
    const step = (action, more = {}) => { const r = s.call('user-10', 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more }); assert.equal(r.status, 200, r.body); shift = r.json.shift; };
    step('count', { counts: c }); step('amount', { category: 'cash', value: 0 }); step('continue'); step('withdrawal', { withdrawn: blank() });
    s.call('user-10', 'POST', 'employee/close', { id: shift.id, version: shift.version, counts: c, withdrawn: blank(), requestId: crypto.randomUUID() });
    oneShift(s, 'user-11', c); oneShift(s, 'user-12', c);
    assert.ok(s.db.archive.has(shift.id));
    const files = () => fs.readdirSync(path.join(s.dataDir, 'photos')).filter(n => !n.endsWith('.json')).length;
    assert.equal(files(), 1);
    // where the photo is stored went to the archive together with the shift: the ledger row does not grow with every photo
    assert.deepEqual(JSON.parse(s.ledger()).main.objectRefs, {});
    assert.equal(Object.keys(JSON.parse(s.db.archive.get(shift.id).payload).refs).length, 1);
    const photo = s.call('user-1', 'GET', 'files/' + up.json.id);
    assert.equal(photo.status, 200); assert.equal(photo.contentType, 'image/jpeg');
    // a later write that touches the archived shift keeps the photo
    const rec = s.call('user-1', 'GET', 'control/shift?id=' + shift.id).json;
    assert.equal(s.call('user-1', 'POST', 'control/review-status', { shiftId: shift.id, shiftVersion: rec.shift.version, caseVersion: rec.case?.version || 0, status: 'issue', comment: 'შემოწმება' }).status, 200);
    assert.equal(files(), 1);
    assert.equal(s.call('user-1', 'GET', 'files/' + up.json.id).status, 200);
});

test('a ledger written before the split is converted by the first write', () => {
    const s = session();
    const c = blank(); c[1] = 3;
    const id = oneShift(s, 'user-10', c);
    // put the history back inside the row, as the previous version stored it
    const old = JSON.parse(s.ledger()); old.main.events = s.db.events.map(row => JSON.parse(row.payload)); old.main.shifts.forEach(x => delete x._log);
    s.db.ledger = JSON.stringify(old); const count = s.db.events.length; s.db.events.length = 0;
    assert.ok(s.call('user-1', 'GET', 'control/shift?id=' + id).json.events.length >= 6, 'readable before conversion');
    oneShift(s, 'user-11', c);
    assert.equal(JSON.parse(s.ledger()).main.events.length, 0);
    assert.ok(s.db.events.length > count);
    assert.equal(new Set(s.db.events.map(row => row.id)).size, s.db.events.length);
});

test('the backup still contains every shift and every history row', () => {
    const s = session({ ...directory, archiveDays: 0 });
    const c = blank(); c[1] = 3;
    oneShift(s, 'user-10', c); oneShift(s, 'user-11', c); oneShift(s, 'user-12', c);
    const made = s.call('user-1', 'POST', 'control/backup', {});
    assert.equal(made.status, 200, made.body);
    assert.equal(made.json.rowCounts.shifts, 3);
    assert.ok(made.json.rowCounts.audit >= s.db.events.length - 2);
    assert.equal(JSON.parse(s.ledger()).main.shifts.length, 1, 'the archive stays out of the ledger row');
});

test('the managers\' summary kept for the list never reaches an employee who looks at the own branch', () => {
    const s = session();
    const c = blank(); c[1] = 3;
    const a = oneShift(s, 'user-10', c); oneShift(s, 'user-11', c);       // "a" is not the last shift any more, so colleagues may open it
    const rec = s.call('user-1', 'GET', 'control/shift?id=' + a).json;
    assert.equal(s.call('user-1', 'POST', 'control/review-status', { shiftId: a, shiftVersion: rec.shift.version, caseVersion: 0, status: 'issue', comment: 'შიდა-შენიშვნა-777' }).status, 200);
    assert.equal(s.call('user-1', 'GET', 'control/dashboard?latest=1').json.shifts.find(x => x.id === a).hasHistory, true);
    for (const route of ['control/dashboard', 'control/shift?id=' + a]) {
        const seen = s.call('user-12', 'GET', route);
        assert.equal(seen.status, 200, seen.body);
        assert.ok(!seen.body.includes('შიდა-შენიშვნა-777') && !seen.body.includes('"მენეჯერი"'), route);
    }
    assert.ok(!s.ledger().includes('_log'));
});

test('a manager\'s close request is archived with its shift and shown again with the record', () => {
    const s = session({ ...directory, archiveDays: 0 });
    const c = blank(); c[1] = 3;
    const open = s.call('user-10', 'POST', 'employee/open', { counts: c, shift: 'morning', requestId: crypto.randomUUID() });
    assert.equal(s.call('user-1', 'POST', 'control/propose', { type: 'exception', shiftId: open.json.shift.id, comment: '' }).status, 200);
    oneShift(s, 'user-11', c); oneShift(s, 'user-12', c);
    const core = JSON.parse(s.ledger()).main;
    assert.ok(s.db.archive.has(open.json.shift.id));
    assert.equal(core.records.filter(row => row.kind === 'approval').length, 0, 'decided requests leave the ledger row with their shift');
    assert.equal(JSON.parse(s.db.archive.get(open.json.shift.id).payload).approvals.length, 1);
    const rec = s.call('user-1', 'GET', 'control/shift?id=' + open.json.shift.id);
    assert.equal(rec.status, 200, rec.body); assert.equal(rec.json.shift.exceptionClosed, true);
});

test('a count that differs from the previous shift is counted again, only where it differs', () => {
    const s = session({ ...directory, recount: undefined });
    const left = blank(); left[1] = 3; left[3] = 2; left[5] = 4;                 // what the previous person left
    oneShift(s, 'user-10', left);
    const open = (counts, recount) => s.call('user-11', 'POST', 'employee/open', { counts, recount, shift: 'morning', requestId: crypto.randomUUID() });
    const first = blank(); first[1] = 2; first[3] = 5; first[5] = 9;             // three differ
    const asked = open(first);
    assert.equal(asked.status, 422); assert.equal(asked.json.code, 'recount:1,3,5');
    // second count: 1 now equals the previous person (a slip), 3 repeats the first count (stands), 5 differs from both
    const second = blank(); second[1] = 3; second[3] = 5; second[5] = 7;
    const once = open(second, first);
    assert.equal(once.status, 422); assert.equal(once.json.code, 'recount:5');
    const third = [...second]; third[5] = 7;                                    // the same again: stands
    const done = open(third, second);
    assert.equal(done.status, 200, done.body);
    const stored = JSON.parse(s.ledger()).main.shifts.find(x => x.id === done.json.shift.id);
    assert.deepEqual(stored.recountConfirmed, [3, 5]);
    assert.equal(stored.delta[1], 0); assert.equal(stored.delta[3], 3); assert.equal(stored.delta[5], 3);
});

test('a count equal to the previous shift opens at once; taking over without a count is not asked to recount', () => {
    const s = session({ ...directory, recount: undefined });
    const left = blank(); left[1] = 3; left[3] = 2; left[5] = 4;
    oneShift(s, 'user-10', left);
    const same = s.call('user-11', 'POST', 'employee/open', { counts: left, shift: 'morning', requestId: crypto.randomUUID() });
    assert.equal(same.status, 200, same.body); assert.equal(same.json.shift.recountConfirmed, undefined);
});

test('a deposit without the receipt photo is finished only with a reason', () => {
    const s = session({ ...directory, depositReason: undefined });
    const c = blank(); c[3] = 6; c[5] = 4;
    const w = blank(); w[3] = 1;
    const shift = oneShift(s, 'user-10', c, 2000, w);
    const id = shift?.id || JSON.parse(s.ledger()).main.shifts.at(-1).id, version = () => JSON.parse(s.ledger()).main.shifts.find(x => x.id === id).version;
    const bare = s.call('user-10', 'POST', 'employee/deposit', { id, version: version(), action: 'complete', comment: '' });
    assert.equal(bare.status, 422); assert.equal(bare.json.code, 'deposit-photo');
    const done = s.call('user-10', 'POST', 'employee/deposit', { id, version: version(), action: 'complete', comment: 'ხვალ', noPhotoReason: 'ბანკომატმა ქვითარი არ მომცა' });
    assert.equal(done.status, 200, done.body);
    const stored = JSON.parse(s.ledger()).main.shifts.find(x => x.id === id);
    assert.ok(stored.depositCompletedAt); assert.equal(stored.receipts.depositNoPhotoReason, 'ბანკომატმა ქვითარი არ მომცა');
    assert.match(stored.receipts.depositComment, /^ფოტოს გარეშე: ბანკომატმა ქვითარი არ მომცა · ხვალ$/);
});

test('every refused count of an opening is kept: on the shift and in its history', () => {
    const s = session({ ...directory, recount: undefined });
    const left = blank(); left[1] = 3; left[3] = 2; left[5] = 4;
    oneShift(s, 'user-10', left);
    const open = (counts, recount) => s.call('user-11', 'POST', 'employee/open', { counts, recount, shift: 'morning', requestId: crypto.randomUUID() });
    const first = blank(); first[1] = 2; first[3] = 5; first[5] = 9;
    assert.equal(open(first).status, 422);
    const second = blank(); second[1] = 3; second[3] = 5; second[5] = 7;
    assert.equal(open(second, first).status, 422);
    const done = open(second, second);
    assert.equal(done.status, 200, done.body);
    const main = JSON.parse(s.ledger()).main, stored = main.shifts.find(x => x.id === done.json.shift.id);
    assert.equal(stored.recountAttempts.length, 2);
    assert.deepEqual(stored.recountAttempts[0].differs, [1, 3, 5]); assert.deepEqual(stored.recountAttempts[1].differs, [5]);
    assert.ok(main.shifts.every(x => x.id === stored.id || !x.recountAttempts));          // nothing left on the previous shift
    const lines = s.db.events.map(e => JSON.parse(e.payload)).filter(e => e.action === 'ჩაბარებისას გადათვლა');
    assert.equal(lines.length, 2); assert.match(lines[0].comment, /^ცდა 1: არ დაემთხვა 100 ₾, 20 ₾, 5 ₾ · შეიყვანა 100 ₾ × 2, 20 ₾ × 5, 5 ₾ × 9$/);
});

test('rounding follows the person\'s running total: up after nothing, down after a plus', () => {
    const s = session();
    const c = blank(); c[3] = 6; c[5] = 10; c[8] = 4;                              // 20 GEL x6, 5 GEL x10, 50 tetri x4
    const take = (lari5, half) => { const w = blank(); w[3] = 1; w[5] = lari5; w[8] = half; return w; };   // 20 + 5n + 0.5h
    // shift 1: receipts 25.30, total so far 0 -> 25.50 (+0.20); 25.00 is not enough
    let open = s.call('user-10', 'POST', 'employee/open', { counts: c, shift: 'morning', requestId: crypto.randomUUID() }); assert.equal(open.status, 200, open.body);
    let shift = open.json.shift;
    const step = (action, more = {}) => s.call('user-10', 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more });
    const ok = r => { assert.equal(r.status, 200, r.body); shift = r.json.shift; };
    ok(step('count', { counts: c })); ok(step('amount', { category: 'cash', value: 2530 })); ok(step('continue'));
    assert.equal(step('withdrawal', { withdrawn: take(1, 0) }).status, 422);
    ok(step('withdrawal', { withdrawn: take(1, 1) }));
    assert.equal(s.call('user-10', 'POST', 'employee/close', { id: shift.id, version: shift.version, counts: c, withdrawn: take(1, 1), requestId: crypto.randomUUID() }).status, 200);
    assert.equal(s.call('user-10', 'GET', 'employee/state').json.roundingBalance, 20);
    const first = JSON.parse(s.ledger()).main.shifts.at(-1);
    assert.equal(first.recommendedWithdrawal, 2550); assert.equal(first.roundingBase, 0);
    // shift 2: the same 25.30, total so far +0.20 -> 25.00 (-0.30), total becomes -0.10
    const left = c.map((n, i) => n - take(1, 1)[i]);
    open = s.call('user-10', 'POST', 'employee/open', { counts: left, shift: 'morning', requestId: crypto.randomUUID() }); assert.equal(open.status, 200, open.body);
    shift = open.json.shift;
    ok(step('count', { counts: left })); ok(step('amount', { category: 'cash', value: 2530 })); ok(step('continue'));
    ok(step('withdrawal', { withdrawn: take(1, 0) }));
    assert.equal(s.call('user-10', 'POST', 'employee/close', { id: shift.id, version: shift.version, counts: left, withdrawn: take(1, 0), requestId: crypto.randomUUID() }).status, 200);
    assert.equal(s.call('user-10', 'GET', 'employee/state').json.roundingBalance, -10);
    assert.equal(s.call('user-11', 'GET', 'employee/state').json.roundingBalance, 0);     // another person's total is their own
    const second = JSON.parse(s.ledger()).main.shifts.at(-1);
    assert.equal(second.recommendedWithdrawal, 2500); assert.equal(second.roundingBase, 20);
    const seen = s.call('user-1', 'GET', 'control/shift?id=' + second.id);
    assert.equal(seen.status, 200, seen.body);
    assert.match(seen.body, /რეკომენდაციით აიღო — სწორია\. დამრგვალება −0\.30 ₾ · თანამშრომლის დამრგვალებების ჯამი −0\.10 ₾\./);
    assert.ok(!/მეტი აიღო/.test(seen.body));
});

test('what a person could not take for lack of notes is asked of that person on their next shift, not of the next person', () => {
    const s = session();
    const big = blank(); big[0] = 3;                                               // only 200-GEL notes
    const flow = (who, counts, cash, withdrawn, refusedFirst) => {
        const open = s.call(who, 'POST', 'employee/open', { counts, shift: 'morning', requestId: crypto.randomUUID() }); assert.equal(open.status, 200, open.body);
        let shift = open.json.shift;
        const step = (action, more = {}) => { const r = s.call(who, 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more }); if (r.status === 200) shift = r.json.shift; return r; };
        assert.equal(step('count', { counts }).status, 200); assert.equal(step('amount', { category: 'cash', value: cash }).status, 200); assert.equal(step('continue').status, 200);
        if (refusedFirst) assert.equal(step('withdrawal', { withdrawn: refusedFirst }).status, 422);
        assert.equal(step('withdrawal', { withdrawn }).status, 200);
        assert.equal(s.call(who, 'POST', 'employee/close', { id: shift.id, version: shift.version, counts, withdrawn, requestId: crypto.randomUUID() }).status, 200);
        return JSON.parse(s.ledger()).main.shifts.find(x => x.id === shift.id);
    };
    const first = flow('user-10', big, 2530, blank());                             // 25.30 due, nothing can be taken
    assert.equal(first.recommendedWithdrawal, 0); assert.equal(first.carryOut, 2530);
    assert.equal(s.call('user-10', 'GET', 'employee/state').json.roundingBalance, 0);   // a carried amount is not a rounding
    const mixed = blank(); mixed[0] = 3; mixed[3] = 5; mixed[5] = 10; mixed[8] = 4;
    const ten = blank(); ten[5] = 2;
    const other = flow('user-11', mixed, 1000, ten);                               // the next person takes only their own 10.00
    assert.equal(other.carryIn, undefined); assert.equal(other.recommendedWithdrawal, 1000);
    const take = blank(); take[3] = 1; take[5] = 3; take[8] = 1;                   // 35.50
    const again = flow('user-10', mixed, 1000, take, ten);                         // back on shift: 10.00 + own 25.30 = 35.30 -> 35.50
    assert.equal(again.carryIn, 2530); assert.equal(again.recommendedWithdrawal, 3550); assert.equal(again.carryOut, 0);
    assert.equal(JSON.parse(s.ledger()).main.shifts.find(x => x.id === first.id).carryForwardedTo, again.id);
    assert.equal(s.call('user-10', 'GET', 'employee/state').json.roundingBalance, 20);
    const seen = s.call('user-1', 'GET', 'control/shift?id=' + again.id).body;
    assert.match(seen, /წინა სმენიდან დარჩენილი ჩასარიცხი: 25\.30 ₾/); assert.match(seen, /რეკომენდაციით აიღო — სწორია/);
    assert.match(s.call('user-1', 'GET', 'control/shift?id=' + first.id).body, /25\.30 ₾ სალაროში დარჩა, შესაფერისი კუპიურა არ იყო — შეცდომა არ არის/);
    // the shift that left the money is not marked wrong for it
    const stages = s.call('user-1', 'GET', 'control/shift?id=' + first.id).json.analysis.stages;
    const taking = stages.find(x => x.notes.some(n => /სალაროში დარჩა/.test(n)));
    assert.deepEqual(taking.issues, []); assert.ok(taking.notes.includes('რეკომენდაციით აიღო — სწორია.'));
});

test('the running total of roundings follows a manager\'s later correction', () => {
    const s = session();
    const c = blank(); c[3] = 6; c[5] = 10; c[8] = 4;
    const w = blank(); w[3] = 1; w[5] = 1; w[8] = 1;                               // 25.50 for 25.30: +0.20
    const id = oneShift(s, 'user-10', c, 2530, w);
    assert.equal(s.call('user-10', 'GET', 'employee/state').json.roundingBalance, 20);
    const version = s.call('user-1', 'GET', 'control/shift?id=' + id).json.shift.version;
    const moved = s.call('user-1', 'POST', 'control/cash-move', { shiftId: id, version, kind: 'addition', amount: 10, comment: 'მენეჯერის შესწორება' });
    assert.equal(moved.status, 200, moved.body);
    assert.equal(s.call('user-10', 'GET', 'employee/state').json.roundingBalance, 10);   // 25.50 for 25.40 now
});

test('money left for lack of notes is not asked at another register, waits at its own, and survives a manager-closed shift', () => {
    const s = session();
    const big = blank(); big[0] = 3;
    const mixed = blank(); mixed[0] = 3; mixed[3] = 5; mixed[5] = 10; mixed[8] = 4;
    const ten = blank(); ten[5] = 2;
    const take = blank(); take[3] = 1; take[5] = 3; take[8] = 1;                   // 35.50
    const flow = (who, counts, cash, withdrawn, at, more = {}) => {
        const open = s.call(who, 'POST', 'employee/open', { counts, shift: 'morning', requestId: crypto.randomUUID(), at }); assert.equal(open.status, 200, open.body);
        let shift = open.json.shift;
        const step = (action, extra = {}) => { const r = s.call(who, 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...extra }); assert.equal(r.status, 200, r.body); shift = r.json.shift; };
        step('count', { counts }); step('amount', { category: 'cash', value: cash }); step('continue'); step('withdrawal', { withdrawn, ...more });
        assert.equal(s.call(who, 'POST', 'employee/close', { id: shift.id, version: shift.version, counts, withdrawn, requestId: crypto.randomUUID() }).status, 200);
        return JSON.parse(s.ledger()).main.shifts.find(x => x.id === shift.id);
    };
    const home = flow('user-10', big, 2530, blank());
    assert.equal(home.branchId, 'stock-1'); assert.equal(home.carryOut, 2530);
    const away = flow('user-10', mixed, 1000, ten, 'stock-2');                     // one day at another register: only its own 10.00
    assert.equal(away.branchId, 'stock-2'); assert.equal(away.carryIn, undefined); assert.equal(away.recommendedWithdrawal, 1000);
    // back home the shift is closed by the manager before anything is taken: the amount goes on to the shift after
    const opened = s.call('user-10', 'POST', 'employee/open', { counts: mixed, shift: 'morning', requestId: crypto.randomUUID() }).json.shift;
    assert.equal(JSON.parse(s.ledger()).main.shifts.find(x => x.id === opened.id).carryIn, 2530);
    const v = s.call('user-1', 'GET', 'control/shift?id=' + opened.id).json.shift.version;
    const closed = s.call('user-1', 'POST', 'control/propose', { type: 'exception', shiftId: opened.id, shiftVersion: v, version: v, comment: 'დახურვა' });
    assert.equal(closed.status, 200, closed.body);
    const shut = JSON.parse(s.ledger()).main.shifts.find(x => x.id === opened.id);
    assert.ok(shut.closedAt && shut.exceptionClosed);
    const back = flow('user-10', mixed, 1000, take);
    assert.equal(back.carryIn, 2530); assert.equal(back.recommendedWithdrawal, 3550); assert.equal(back.carryOut, 0);
});
test('a manager who has an object in the site profile can use the employee page for that object', () => {
    const people = directory.employees.map(e => e.id === 'user-1' ? { ...e, branchId: 'stock-1' } : e);
    const s = session({ ...directory, employees: people });
    const st = s.call('user-1', 'GET', 'employee/state');
    assert.equal(st.status, 200); assert.equal(st.json.registered, true); assert.equal(st.json.branch.id, 'stock-1');
    const c = blank(); c[3] = 5; c[5] = 4; c[8] = 2;
    const open = s.call('user-1', 'POST', 'employee/open', { counts: c, shift: 'morning', requestId: crypto.randomUUID() });
    assert.equal(open.status, 200, open.body);
    assert.equal(s.call('user-1', 'GET', 'control/dashboard?latest=1').status, 200);   // and stays a manager
});

test('the object follows the site: a changed warehouse moves the person, never mid-shift, and nothing is deleted', () => {
    const at = stock => directory.employees.map(e => e.id === 'user-10' ? { ...e, branchId: stock, roleTitle: 'საწყობის თანამშრომელი' } : e);
    const s = session({ ...directory, employees: at('stock-1') });
    const c = blank(); c[3] = 5; c[5] = 4; c[8] = 2;
    const first = oneShift(s, 'user-10', c);
    assert.equal(s.call('user-10', 'GET', 'employee/state').json.branch.id, 'stock-1');
    // the site now says stock-2
    const moved = { ...directory, employees: at('stock-2') };
    const state = s.call('user-10', 'GET', 'employee/state', undefined, moved);
    assert.equal(state.json.branch.id, 'stock-2');
    const main = () => JSON.parse(s.ledger()).main;
    const kept = main().shifts.find(x => x.id === first);
    assert.equal(kept.branchId, 'stock-1'); assert.ok(kept.closedAt);                 // the old shift stays where it was worked
    assert.equal(main().employees.find(e => e.id === 'user-10').roleTitle, 'საწყობის თანამშრომელი');
    const count = main().shifts.length, events = s.db.events.length;
    // in the middle of a shift a change waits until the shift is closed
    const open = s.call('user-10', 'POST', 'employee/open', { counts: c, shift: 'morning', requestId: crypto.randomUUID() }, moved);
    assert.equal(open.status, 200, open.body); assert.equal(open.json.shift.branchId ?? main().shifts.at(-1).branchId, 'stock-2');
    const back = { ...directory, employees: at('stock-1') };
    assert.equal(s.call('user-10', 'GET', 'employee/state', undefined, back).json.branch.id, 'stock-2');
    assert.equal(main().shifts.length, count + 1); assert.ok(s.db.events.length >= events);
    // the shift is closed: now the site's value applies
    const open2 = main().shifts.at(-1);
    const step = (action, more = {}) => { const cur = main().shifts.find(x => x.id === open2.id); const r = s.call('user-10', 'POST', 'employee/receipts', { id: cur.id, version: cur.version, action, ...more }, back); assert.equal(r.status, 200, r.body); };
    step('count', { counts: c }); step('amount', { category: 'cash', value: 0 }); step('continue'); step('withdrawal', { withdrawn: blank() });
    const cur = main().shifts.find(x => x.id === open2.id);
    assert.equal(s.call('user-10', 'POST', 'employee/close', { id: cur.id, version: cur.version, counts: c, withdrawn: blank(), requestId: crypto.randomUUID() }, back).status, 200);
    assert.equal(s.call('user-10', 'GET', 'employee/state', undefined, back).json.branch.id, 'stock-1');
    // the warehouse is removed on the site: no cash for this person any more; the shifts stay
    const none = { ...directory, employees: at('') };
    assert.equal(s.call('user-10', 'GET', 'employee/state', undefined, none).json.registered, false);
    assert.equal(s.call('user-10', 'POST', 'employee/open', { counts: c, shift: 'morning', requestId: crypto.randomUUID() }, none).status, 403);
    assert.equal(main().shifts.length, count + 1);
    // set again: back at work without anything else
    assert.equal(s.call('user-10', 'GET', 'employee/state', undefined, moved).json.branch.id, 'stock-2');
});

test('a manager cash entry sent twice with the same request number is recorded once', () => {
    const s = session();
    const open = s.call('user-10', 'POST', 'employee/open', { counts: blank(), shift: 'morning', comment: '', requestId: crypto.randomUUID() });
    const body = { shiftId: open.json.shift.id, version: open.json.shift.version, kind: 'addition', amount: 5000, comment: 'ხურდა', requestId: 'entry-1' };
    assert.equal(s.call('user-1', 'POST', 'control/cash-move', body).status, 200);
    const again = s.call('user-1', 'POST', 'control/cash-move', body);                     // the answer was lost, the same form is sent again
    assert.equal(again.status, 200, again.body);
    const fresh = s.call('user-1', 'GET', 'control/shift?id=' + open.json.shift.id).json.shift;
    assert.equal(s.call('user-1', 'POST', 'control/cash-move', { ...body, version: fresh.version }).status, 200);
    assert.equal(s.call('user-1', 'GET', 'control/shift?id=' + open.json.shift.id).json.shift.operations.length, 1);
});

test('addresses of the own-accounts mode are closed on the site', () => {
    const s = session();
    assert.equal(s.call('user-10', 'POST', 'control/register', { branchId: 'stock-2' }).status, 404);
    assert.equal(s.call('user-10', 'GET', 'me').status, 404);
    assert.equal(s.call('user-10', 'POST', 'auth/login', { username: 'a', password: 'b' }).status, 404);
});

test('at closing the count and the cash sales must explain each other: a difference is checked, corrected or confirmed', () => {
    const s = session({ ...directory, closingCheck: undefined });
    const stored = id => JSON.parse(s.ledger()).main.shifts.find(x => x.id === id);
    const plain = oneShift(s, 'user-20', blank());
    assert.deepEqual(s.call('user-1', 'GET', 'control/shift?id=' + plain).json.analysis.stages.map(p => p.id), ['arrival', 'count', 'receipts', 'withdraw', 'deposit'], 'a shift without a check has no such page');
    const start = who => {
        const opening = blank(); opening[3] = 5;                                   // 100 ₾ received in the morning
        const open = s.call(who, 'POST', 'employee/open', { counts: opening, shift: 'morning', requestId: crypto.randomUUID() });
        assert.equal(open.status, 200, open.body);
        let shift = open.json.shift;
        const send = (action, more = {}) => {
            const r = s.call(who, 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more });
            if (r.status === 200) shift = r.json.shift;
            return r;
        };
        return { send, id: shift.id, shift: () => shift };
    };
    const finish = (who, a, counted, withdrawn) => {
        const taken = a.send('withdrawal', { withdrawn });
        assert.equal(taken.status, 200, taken.body);
        const closed = s.call(who, 'POST', 'employee/close', { id: a.id, version: a.shift().version, counts: counted, withdrawn, requestId: crypto.randomUUID() });
        assert.equal(closed.status, 200, closed.body);
    };
    const take = (...at) => { const w = blank(); for (const i of at) w[i] = 1; return w; };

    // 1. a slip in the count: asked, corrected, passes
    const a = start('user-10');
    const wrong = blank(); wrong[3] = 6; wrong[4] = 1;                             // 130 ₾ counted, 15 ₾ sold: 15 ₾ too much
    const right = blank(); right[3] = 5; right[4] = 1; right[5] = 1;               // 115 ₾
    assert.equal(a.send('count', { counts: wrong }).status, 200);
    assert.equal(a.send('amount', { category: 'cash', value: 1500 }).status, 200);
    const version = a.shift().version;
    assert.ok(a.send('withdrawal', { withdrawn: blank() }).status >= 400, 'the money step cannot be reached around the check');
    assert.ok(s.call('user-10', 'POST', 'employee/close', { id: a.id, version: a.shift().version, counts: wrong, withdrawn: blank(), requestId: crypto.randomUUID() }).status >= 400, 'nor can the shift be closed around it');
    const asked = a.send('continue', { verified: true });                          // nothing was shown yet: a confirmation alone does not pass
    assert.equal(asked.status, 422, asked.body); assert.equal(asked.json.code, 'closing-check');
    assert.ok(!/5[.,]00|130|125/.test(asked.json.error), 'the difference is not told to the person');
    assert.equal(stored(a.id).version, version, 'a refusal does not move the version');
    assert.equal(stored(a.id).closingChecks.length, 1);
    assert.equal(stored(a.id).flowPhase, 'receipts');
    assert.equal(a.send('continue').status, 422);                                  // the same again without confirming: still asked, not counted twice
    assert.equal(stored(a.id).closingChecks.length, 1);
    assert.equal(a.send('count', { counts: right }).status, 409, 'a saved count is still locked outside the check');
    assert.equal(a.send('count', { counts: right, recheck: true }).status, 200);
    const passed = a.send('continue');
    assert.equal(passed.status, 200, passed.body);
    assert.equal(passed.json.shift.flowPhase, 'withdraw');
    assert.equal(passed.json.shift.closingChecks, undefined, 'the attempts are not sent to the employee');
    assert.equal(stored(a.id).closingChecks.length, 1);
    assert.deepEqual(stored(a.id).closingChecks[0].counts, wrong);
    assert.equal(stored(a.id).closingConfirmed, undefined);
    assert.equal(a.send('count', { counts: wrong, recheck: true }).status, 409, 'after the check has passed the count is locked again');
    finish('user-10', a, right, take(4, 5));
    const record = s.call('user-1', 'GET', 'control/shift?id=' + a.id).json;
    const lines = record.events.filter(e => e.action === 'დახურვისას გადამოწმება').map(e => e.comment);
    assert.equal(lines.length, 2);
    assert.ok(lines.some(x => /ცდა 1: დათვლილი 130\.00 ₾ · ნაღდი გაყიდვები 15\.00 ₾ — არ დაემთხვა/.test(x)), lines.join(' | '));
    assert.ok(lines.some(x => /შეასწორა 20 ₾: 6 → 5 ცალი, 5 ₾: 0 → 1 ცალი — დაემთხვა/.test(x)), lines.join(' | '));
    assert.equal(record.shift.closingChecks.length, 1, 'the manager sees what was written before the correction');
    // the check is a page of its own in the record, to be looked over; it is not an error and it goes quiet once the manager has reviewed the shift
    assert.deepEqual(record.analysis.stages.map(p => p.id), ['arrival', 'count', 'receipts', 'check', 'withdraw', 'deposit']);
    const page = record.analysis.stages.find(p => p.id === 'check');
    assert.equal(page.status, 'review'); assert.equal(page.issues.length, 0); assert.ok(/შეასწორა და დაემთხვა/.test(page.notes[0]));
    assert.equal(record.analysis.rawHasIssue, true, 'this shift has a receipt without a photo: it is settled by clarifying it');
    const cleared = s.call('user-1', 'POST', 'control/review-status', { shiftId: a.id, shiftVersion: record.shift.version, caseVersion: record.case?.version || 0, status: 'clarified', comment: 'გადახედილია' });
    assert.equal(cleared.status, 200, cleared.body);
    assert.equal(s.call('user-1', 'GET', 'control/shift?id=' + a.id).json.analysis.stages.find(p => p.id === 'check').status, 'saved');
    const listed = s.call('user-1', 'GET', 'control/dashboard').json.shifts.find(x => x.id === a.id);
    assert.ok(listed.analysis.stages.some(p => p.id === 'check'), 'the list knows the page too');

    // 1b. a shift with nothing sold and no error: the page is marked as looked over directly
    const z = start('user-12');
    const five = blank(); five[3] = 5; const six = blank(); six[3] = 6;
    assert.equal(z.send('count', { counts: six }).status, 200);
    assert.equal(z.send('amount', { category: 'cash', value: 0 }).status, 200);
    assert.equal(z.send('continue').status, 422);
    assert.equal(z.send('count', { counts: five, recheck: true }).status, 200);
    assert.equal(z.send('continue').status, 200);
    finish('user-12', z, five, blank());
    let clean = s.call('user-1', 'GET', 'control/shift?id=' + z.id).json;
    assert.equal(clean.analysis.rawHasIssue, false, JSON.stringify(clean.analysis.stages.map(p => p.issues)));
    assert.equal(clean.analysis.reviewStatus, 'accurate', 'a corrected slip does not make the shift incorrect');
    assert.equal(clean.analysis.stages.find(p => p.id === 'check').status, 'review');
    assert.equal(s.call('user-1', 'POST', 'control/verify', { shiftId: z.id, version: clean.shift.version, comment: 'გადახედილია' }).status, 200);
    clean = s.call('user-1', 'GET', 'control/shift?id=' + z.id).json;
    assert.equal(clean.analysis.stages.find(p => p.id === 'check').status, 'saved');

    // 2. written right: confirmed unchanged, passes and stays marked for the manager
    const b = start('user-11');
    assert.equal(b.send('count', { counts: wrong }).status, 200);
    assert.equal(b.send('amount', { category: 'cash', value: 1500 }).status, 200);
    assert.equal(b.send('continue').status, 422);
    const confirmed = b.send('continue', { verified: true });
    assert.equal(confirmed.status, 200, confirmed.body);
    assert.equal(stored(b.id).closingConfirmed, true);
    assert.equal(stored(b.id).closingChecks.length, 1);
    assert.equal(b.send('continue', { verified: true }).status, 200, 'a repeat changes nothing');
    finish('user-11', b, wrong, take(4));
    assert.ok(s.call('user-1', 'GET', 'control/shift?id=' + b.id).json.events.filter(e => e.action === 'დახურვისას გადამოწმება').some(e => /უცვლელად დაადასტურა/.test(e.comment)));

    // 3. the slip was in the sales amount; a correction that still differs is asked again and both are kept
    const c = start('user-12');
    assert.equal(c.send('count', { counts: wrong }).status, 200);
    assert.equal(c.send('amount', { category: 'cash', value: 1500 }).status, 200);
    assert.equal(c.send('continue').status, 422);
    assert.equal(c.send('amount', { category: 'cash', value: 1700 }).status, 200);
    const again = c.send('continue', { verified: true });                          // changed since it was shown: shown again
    assert.equal(again.status, 422); assert.equal(stored(c.id).closingChecks.length, 2);
    assert.equal(stored(c.id).closingChecks[1].cash, 1700);
    assert.equal(c.send('amount', { category: 'cash', value: 3000 }).status, 200);
    const fine = c.send('continue');
    assert.equal(fine.status, 200, fine.body);
    assert.equal(stored(c.id).closingConfirmed, undefined);
});

test('a closing that matches is not asked anything; register operations are part of what is expected', () => {
    const s = session({ ...directory, closingCheck: undefined });
    const opening = blank(); opening[3] = 5;
    const open = s.call('user-10', 'POST', 'employee/open', { counts: opening, shift: 'morning', requestId: crypto.randomUUID() });
    let shift = open.json.shift;
    const send = (action, more = {}) => { const r = s.call('user-10', 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more }); if (r.status === 200) shift = r.json.shift; return r; };
    const op = s.call('user-10', 'POST', 'control/operation', { id: shift.id, version: shift.version, kind: 'expense', amount: 1000, comment: 'წყალი', requestId: crypto.randomUUID() });
    if (op.status === 200) {
        shift = op.json.shift || shift;
        const state = s.call('user-10', 'GET', 'employee/receipts?id=' + shift.id); shift = state.json.shift;
        const counted = blank(); counted[3] = 5; counted[4] = 1; counted[5] = 1;      // 100 + 25 sold − 10 spent = 115
        assert.equal(send('count', { counts: counted }).status, 200);
        assert.equal(send('amount', { category: 'cash', value: 2500 }).status, 200);
        const r = send('continue');
        assert.equal(r.status, 200, r.body);
    } else {
        const counted = blank(); counted[3] = 6; counted[5] = 1;
        assert.equal(send('count', { counts: counted }).status, 200);
        assert.equal(send('amount', { category: 'cash', value: 2500 }).status, 200);
        assert.equal(send('continue').status, 200);
    }
    assert.equal(JSON.parse(s.ledger()).main.shifts.find(x => x.id === shift.id).closingChecks, undefined);
    assert.equal(op.status, 200, op.body);
});

test('a difference that a register operation explains: nothing is corrected, the check passes and says so', () => {
    const s = session({ ...directory, closingCheck: undefined });
    const opening = blank(); opening[3] = 5;
    let shift = s.call('user-10', 'POST', 'employee/open', { counts: opening, shift: 'morning', requestId: crypto.randomUUID() }).json.shift;
    const send = (action, more = {}) => { const r = s.call('user-10', 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more }); if (r.status === 200) shift = r.json.shift; return r; };
    const counted = blank(); counted[3] = 6; counted[4] = 1;                       // 130 counted, 20 sold: 10 too much
    assert.equal(send('count', { counts: counted }).status, 200);
    assert.equal(send('amount', { category: 'cash', value: 2000 }).status, 200);
    assert.equal(send('continue').status, 422);
    // the manager had put 10 ₾ of change into the register and records it now
    const record = s.call('user-1', 'GET', 'control/shift?id=' + shift.id).json;
    const move = s.call('user-1', 'POST', 'control/cash-move', { shiftId: shift.id, version: record.shift.version, kind: 'addition', amount: 1000, comment: 'ხურდის დამატება', requestId: crypto.randomUUID() });
    assert.equal(move.status, 200, move.body);
    assert.equal(send('continue', { verified: true }).status, 409, 'the page was stale: the person is asked to press again');
    shift = s.call('user-10', 'GET', 'employee/receipts?id=' + shift.id).json.shift;
    const passed = send('continue', { verified: true });
    assert.equal(passed.status, 200, passed.body);
    const stored = JSON.parse(s.ledger()).main.shifts.find(x => x.id === shift.id);
    assert.equal(stored.closingConfirmed, undefined, 'no difference is left');
    assert.equal(stored.closingSettled.unchanged, true);
    assert.equal(stored.closingChecks[0].off, 1000, 'the attempt keeps the difference as it stood then');
    assert.equal(JSON.stringify(s.call('user-10', 'GET', 'employee/state').json).includes('"off"'), false, 'and the employee is not sent it');
    const page = s.call('user-1', 'GET', 'control/shift?id=' + shift.id).json;
    assert.ok(/სალაროს ოპერაციის დაფიქსირების შემდეგ დაემთხვა/.test(page.analysis.stages.find(p => p.id === 'check').notes[0]));
    assert.ok(page.events.some(e => e.action === 'დახურვისას გადამოწმება' && /სალაროს ოპერაციის/.test(e.comment)));
});

test('there is no teaching register: the request is refused and nothing is marked', () => {
    const s = session();
    const r = s.call('user-1', 'POST', 'control/teaching', { branchId: 'stock-1', on: true });
    assert.ok(r.status >= 400, r.body);
    assert.equal(s.call('user-1', 'GET', 'control/dashboard').json.branches.find(b => b.id === 'stock-1').teaching, undefined);
});

test('the check asks by the same rule the manager page marks a shift by: 1 ₾ or more short, or more than 9 ₾ over', () => {
    const cases = [['9.00 ₾ over passes', { 3: 6, 4: 1, 7: 5 }, false], ['9.05 ₾ over is asked', { 3: 6, 4: 1, 7: 5, 11: 1 }, true],
        ['0.95 ₾ short passes', { 3: 6, 7: 5, 11: 1 }, false], ['1.00 ₾ short is asked', { 3: 6, 7: 5 }, true], ['0.05 ₾ over passes', { 3: 6, 7: 6, 11: 1 }, false]];
    for (const [label, put, asked] of cases) {
        const s = session({ ...directory, closingCheck: undefined });
        const opening = blank(); opening[3] = 5; opening[7] = 5; opening[11] = 20;       // 106.00 ₾ received; 20.00 ₾ sold: 126.00 ₾ expected
        let shift = s.call('user-10', 'POST', 'employee/open', { counts: opening, shift: 'morning', requestId: crypto.randomUUID() }).json.shift;
        const send = (action, more = {}) => { const r = s.call('user-10', 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more }); if (r.status === 200) shift = r.json.shift; return r; };
        const counted = blank(); for (const [i, n] of Object.entries(put)) counted[i] = n;
        assert.equal(send('count', { counts: counted }).status, 200, label);
        assert.equal(send('amount', { category: 'cash', value: 2000 }).status, 200, label);
        const r = send('continue');
        assert.equal(r.status, asked ? 422 : 200, label + ': ' + r.body);
        const stored = JSON.parse(s.ledger()).main.shifts.find(x => x.id === shift.id);
        assert.equal((stored.closingChecks || []).length, asked ? 1 : 0, label);
        assert.equal(stored.closingConfirmed, undefined, label);
        // the two rules agree: what is asked about is exactly what the record would be marked for
        const page = s.call('user-1', 'GET', 'control/shift?id=' + shift.id).json;
        if (!asked) assert.equal(page.analysis.stages.find(p => p.id === 'count').issues.length, 0, label + ': ' + JSON.stringify(page.analysis.stages.find(p => p.id === 'count').issues));
    }
});

test('a shift the manager closed is finished business: nothing is left to complete and the person can open a new cash', () => {
    const s = session();
    const c = blank(); c[3] = 6; c[5] = 10; c[8] = 4;
    const opened = s.call('user-10', 'POST', 'employee/open', { counts: c, shift: 'morning', requestId: crypto.randomUUID() });
    assert.equal(opened.status, 200, opened.body);
    let shift = opened.json.shift;
    const step = (action, more = {}) => { const r = s.call('user-10', 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more }); assert.equal(r.status, 200, r.body); shift = r.json.shift; };
    const counted = blank(); counted[3] = 6; counted[5] = 14; counted[8] = 4;          // 20 ₾ sold
    const take = blank(); take[5] = 4;
    step('count', { counts: counted }); step('amount', { category: 'cash', value: 2000 }); step('continue'); step('withdrawal', { withdrawn: take });
    // the money is already set aside for the bank when the manager closes the shift
    const record = s.call('user-1', 'GET', 'control/shift?id=' + shift.id).json;
    const closed = s.call('user-1', 'POST', 'control/propose', { type: 'exception', shiftId: shift.id, version: record.shift.version, amount: 0, comment: 'მენეჯერმა დახურა' });
    assert.equal(closed.status, 200, closed.body);
    const after = s.call('user-1', 'GET', 'control/shift?id=' + shift.id).json.shift;
    assert.ok(after.closedAt, 'the shift is closed at once');
    const state = s.call('user-10', 'GET', 'employee/state').json;
    assert.deepEqual(state.pendingDeposits, [], 'no deposit is left for the person to finish');
    assert.ok(!state.sessions.some(x => !x.closedAt), 'and no open shift');
    assert.ok(s.call('user-10', 'POST', 'employee/receipts', { id: shift.id, version: after.version, action: 'continue' }).status >= 400, 'the closed shift takes nothing more');
    const again = s.call('user-10', 'POST', 'employee/open', { counts: c, shift: 'evening', requestId: crypto.randomUUID() });
    assert.equal(again.status, 200, again.body);
});

test('the records of one warehouse are taken out whole and can be put back; the other warehouse is not touched', () => {
    const more = [{ id: 'user-21', name: 'თბილისის მეორე', role: 'employee', branchId: 'stock-2', phone: '' }, { id: 'user-22', name: 'თბილისის მესამე', role: 'employee', branchId: 'stock-2', phone: '' }];
    const s = session({ ...directory, archiveDays: 0, employees: [...directory.employees, ...more] });
    const c = blank(); c[1] = 3;
    const jpeg = 'data:image/jpeg;base64,/9j/2Q==', photos = {};
    // each warehouse: three shifts (the first two end up in the archive), a photo on the first, a manager's review on the last.
    // A photo can only be uploaded while the shift is open, so the first shift is walked through by hand.
    const withPhoto = who => {
        const open = s.call(who, 'POST', 'employee/open', { counts: c, shift: 'morning', requestId: crypto.randomUUID() });
        const up = s.call(who, 'POST', 'files', { shiftId: open.json.shift.id, phase: 'arrival', name: 'a.jpg', data: jpeg });
        assert.equal(up.status, 200, up.body);
        let shift = up.json.shift;
        const step = (action, extra = {}) => { const r = s.call(who, 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...extra }); assert.equal(r.status, 200, r.body); shift = r.json.shift; };
        step('count', { counts: c }); step('amount', { category: 'cash', value: 0 }); step('continue'); step('withdrawal', { withdrawn: blank() });
        assert.equal(s.call(who, 'POST', 'employee/close', { id: shift.id, version: shift.version, counts: c, withdrawn: blank(), requestId: crypto.randomUUID() }).status, 200);
        photos[shift.id] = up.json.id;
        return shift.id;
    };
    const rest = people => people.map(who => oneShift(s, who, c));
    const one = [withPhoto('user-10'), ...rest(['user-11', 'user-12'])], two = [withPhoto('user-20'), ...rest(['user-21', 'user-22'])];
    for (const id of [one[2], two[2]]) {
        const rec = s.call('user-1', 'GET', 'control/shift?id=' + id).json;
        assert.equal(s.call('user-1', 'POST', 'control/review-status', { shiftId: id, shiftVersion: rec.shift.version, caseVersion: 0, status: 'issue', comment: 'შემოწმება' }).status, 200);
    }
    assert.ok(s.db.archive.has(one[0]) && s.db.archive.has(one[1]) && s.db.archive.has(two[0]) && s.db.archive.has(two[1]));

    // what Laravel does around the engine (CashEngine::removeWarehouse / restoreWarehouse)
    const engine = task => JSON.parse(spawnSync(process.execPath, [script], { input: JSON.stringify({ maintenance: task, ledger: s.db.ledger,
        archived: [...s.db.archive.values()].filter(row => row.branch === task.branchId).map(row => row.payload) }), maxBuffer: 1 << 28 }).stdout.toString());
    const core = () => JSON.parse(s.ledger()).main;
    const picture = () => ({ ledger: core(), events: s.db.events.map(row => row.id).sort(), archive: [...s.db.archive.keys()].sort() });
    const before = picture(), kept = { events: [], archive: [] };
    const otherBefore = { shifts: before.ledger.shifts.filter(x => x.branchId === 'stock-2'), archive: two.slice(0, 2).map(id => s.db.archive.get(id).payload),
        events: s.db.events.filter(row => two.includes(row.shift)).map(row => row.payload) };

    assert.deepEqual(engine({ op: 'list' }).branches, [{ id: 'stock-1', name: 'ბათუმი 1', shifts: 1 }, { id: 'stock-2', name: 'თბილისი', shifts: 1 }]);
    assert.ok(engine({ op: 'remove', branchId: 'stock-9' }).error, 'an unknown warehouse is refused');
    const out = engine({ op: 'remove', branchId: 'stock-1' });
    assert.deepEqual([...out.shiftIds].sort(), [...one].sort());
    assert.deepEqual({ shifts: out.summary.shifts, archived: out.summary.archived, open: out.summary.open, deposits: out.summary.deposits, cases: out.summary.cases, photos: out.summary.photos, from: out.summary.from, to: out.summary.to },
        { shifts: 3, archived: 2, open: 0, deposits: 0, cases: 1, photos: 1, from: today(), to: today() });
    assert.deepEqual(out.summary.people, ['ანა ბერიძე', 'ნიკა გელაშვილი', 'ლუკა ჯაფარიძე']);
    assert.equal(typeof out.part, 'string'); assert.equal(typeof out.ledger, 'string');
    const apply = () => {
        s.db.ledger = out.ledger;
        for (const id of out.shiftIds) if (s.db.archive.has(id)) { kept.archive.push(s.db.archive.get(id)); s.db.archive.delete(id); }
        kept.events = s.db.events.filter(row => out.shiftIds.includes(row.shift));
        s.db.events = s.db.events.filter(row => !out.shiftIds.includes(row.shift));
    };
    apply();

    // nothing of warehouse 1 is left anywhere
    const after = core(), text = JSON.stringify(after) + JSON.stringify([...s.db.archive.values()]) + JSON.stringify(s.db.events);
    for (const id of one) assert.ok(!text.includes(id), 'shift ' + id + ' is gone from the ledger, the archive and the history');
    // warehouse 2, the people and the warehouses themselves are exactly as they were
    assert.deepEqual(after.shifts, otherBefore.shifts);
    assert.deepEqual(two.slice(0, 2).map(id => s.db.archive.get(id).payload), otherBefore.archive);
    assert.deepEqual(s.db.events.filter(row => two.includes(row.shift)).map(row => row.payload), otherBefore.events);
    assert.deepEqual(after.branches, before.ledger.branches); assert.deepEqual(after.employees, before.ledger.employees);
    assert.deepEqual(after.cases.map(x => x.shiftId), [two[2]]);
    // the cash keeps working: the manager sees warehouse 2 with its photo, warehouse 1 is empty
    const list = s.call('user-1', 'GET', `control/dashboard?from=${today()}&to=${today()}`).json.shifts;
    assert.deepEqual(list.map(x => x.id).sort(), [...two].sort());
    assert.equal(s.call('user-1', 'GET', 'files/' + photos[two[0]]).status, 200);
    assert.equal(s.call('user-1', 'GET', 'files/' + photos[one[0]]).status, 404);
    const gone = s.call('user-1', 'GET', 'control/shift?id=' + one[0]);
    assert.equal(gone.status, 404); assert.equal(gone.json.error, 'სმენა ვერ მოიძებნა');
    assert.equal(s.call('user-10', 'GET', 'employee/state').status, 200);

    // put back from the copy: everything is where it was
    const back = JSON.parse(spawnSync(process.execPath, [script], { input: JSON.stringify({ maintenance: { op: 'restore', branchId: 'stock-1', part: out.part }, ledger: s.db.ledger }) }).stdout.toString());
    assert.equal(back.shifts, 1);
    const restore = () => { s.db.ledger = back.ledger; for (const row of kept.archive) s.db.archive.set(row.id, row); s.db.events.push(...kept.events); };
    restore();
    const now = picture(), byId = (a, b) => a.id < b.id ? -1 : 1;
    assert.deepEqual(now.events, before.events); assert.deepEqual(now.archive, before.archive);
    assert.deepEqual([...now.ledger.shifts].sort(byId), [...before.ledger.shifts].sort(byId));
    assert.deepEqual([...now.ledger.cases].sort(byId), [...before.ledger.cases].sort(byId));
    assert.deepEqual(now.ledger.objectRefs, before.ledger.objectRefs); assert.deepEqual(now.ledger.logs, before.ledger.logs);
    assert.equal(s.call('user-1', 'GET', `control/dashboard?from=${today()}&to=${today()}`).json.shifts.length, 6);
    assert.equal(s.call('user-1', 'GET', 'files/' + photos[one[0]]).status, 200);
    const rec = s.call('user-1', 'GET', 'control/shift?id=' + one[0]).json;
    assert.equal(rec.successor.id, one[1]); assert.ok(rec.events.length >= 6);
    // the same copy is not put back twice
    assert.ok(JSON.parse(spawnSync(process.execPath, [script], { input: JSON.stringify({ maintenance: { op: 'restore', branchId: 'stock-1', part: out.part }, ledger: s.db.ledger }) }).stdout.toString()).error);

    // after a removal the next person opens the first cash of the warehouse; then the old records can no longer be merged in
    const again = engine({ op: 'remove', branchId: 'stock-1' });
    s.db.ledger = again.ledger;
    for (const id of again.shiftIds) s.db.archive.delete(id);
    s.db.events = s.db.events.filter(row => !again.shiftIds.includes(row.shift));
    const first = s.call('user-10', 'POST', 'employee/open', { counts: c, shift: 'morning', requestId: crypto.randomUUID() });
    assert.equal(first.status, 200, first.body);
    assert.equal(first.json.shift.previousHandoverId || null, null); assert.equal(first.json.shift.expected || null, null);
    const refused = JSON.parse(spawnSync(process.execPath, [script], { input: JSON.stringify({ maintenance: { op: 'restore', branchId: 'stock-1', part: again.part }, ledger: s.db.ledger }) }).stdout.toString());
    assert.ok(/ახალი სალარო/.test(refused.error || ''), JSON.stringify(refused).slice(0, 200));
    // a page cannot ask for it: the request body is only ever the body
    const sly = s.call('user-1', 'POST', 'control/review-status', { maintenance: { op: 'remove', branchId: 'stock-2' }, shiftId: two[2] });
    assert.ok(!sly.shiftIds && core().shifts.some(x => x.branchId === 'stock-2'));
});

test('a cancelled shift stays in the list but takes part in nothing; cancelling can be taken back', () => {
    const s = session();
    const c = blank(); c[1] = 3;
    const take = blank(); take[1] = 1;
    const core = () => JSON.parse(s.ledger()).main;
    const board = () => s.call('user-1', 'GET', `control/dashboard?from=${today()}&to=${today()}`).json;
    const rec = id => s.call('user-1', 'GET', 'control/shift?id=' + id).json.shift;
    const cancel = id => s.call('user-1', 'POST', 'control/void', { shiftId: id, version: rec(id).version });
    const a = oneShift(s, 'user-10', c);
    const left = blank(); left[1] = 2;
    // the middle shift takes money out and has not deposited it: an unfinished deposit
    const open = s.call('user-11', 'POST', 'employee/open', { counts: c, shift: 'morning', requestId: crypto.randomUUID() });
    let shift = open.json.shift;
    const step = (action, more = {}) => { const r = s.call('user-11', 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more }); assert.equal(r.status, 200, r.body); shift = r.json.shift; };
    step('count', { counts: c }); step('amount', { category: 'cash', value: 0 }); step('continue'); step('withdrawal', { withdrawn: take });
    assert.equal(s.call('user-11', 'POST', 'employee/close', { id: shift.id, version: shift.version, counts: c, withdrawn: take, requestId: crypto.randomUUID() }).status, 200);
    const b = shift.id;
    assert.equal(s.call('user-11', 'GET', 'employee/state').json.pendingDeposits.length, 1);
    const third = s.call('user-12', 'POST', 'employee/open', { counts: left, shift: 'evening', requestId: crypto.randomUUID() });
    assert.equal(third.status, 200, third.body);
    const cc = third.json.shift.id;
    const before = core();

    // only a manager may cancel
    assert.ok(s.call('user-10', 'POST', 'control/void', { shiftId: b, version: rec(b).version }).status >= 400);
    assert.equal(s.call('user-1', 'POST', 'control/void', { shiftId: b, version: 0 }).status, 409);
    assert.equal(cancel(b).status, 200);
    let now = core();
    assert.deepEqual(now.shifts.map(x => x.id), [a, cc]);
    assert.deepEqual(now.voided.map(x => x.shift.id), [b]);
    // its neighbours are joined to each other, as if it had not been there
    assert.equal(now.shifts[0].nextShiftId, cc); assert.equal(now.shifts[1].previousHandoverId, a); assert.equal(now.shifts[1].previousEmployee, 'ანა ბერიძე');
    assert.equal(now.shifts[0].outgoingMismatch, true);   // the first left 3 notes, the third received 2
    // the list: not among the real shifts, shown apart; nothing is asked of its owner any more
    let d = board();
    assert.deepEqual(d.shifts.map(x => x.id).sort(), [a, cc].sort());
    assert.deepEqual(d.voided.map(x => [x.id, x.voided.by]), [[b, 'მენეჯერი']]);
    assert.equal(s.call('user-11', 'GET', 'employee/state').json.pendingDeposits.length, 0);
    assert.equal(s.call('user-1', 'GET', 'control/shift?id=' + b).status, 404);
    assert.equal(s.call('user-1', 'POST', 'control/void', { shiftId: b, version: 1 }).status, 404);
    assert.ok(!('voided' in s.call('user-10', 'GET', `control/dashboard?from=${today()}&to=${today()}`).json) || !s.call('user-10', 'GET', `control/dashboard?from=${today()}&to=${today()}`).json.voided);
    assert.ok(s.db.events.some(row => row.shift === b && JSON.parse(row.payload).action === 'სმენა გაუქმდა'));

    // taking it back: the chain and the unfinished deposit are as before
    assert.ok(s.call('user-10', 'POST', 'control/unvoid', { shiftId: b }).status >= 400);
    assert.equal(s.call('user-1', 'POST', 'control/unvoid', { shiftId: b }).status, 200);
    now = core();
    const links = m => m.shifts.map(x => [x.id, x.previousHandoverId || null, x.nextShiftId || null, x.outgoingMismatch || false]);
    assert.deepEqual(links(now), links(before));
    assert.deepEqual(now.voided, []);
    assert.equal(s.call('user-11', 'GET', 'employee/state').json.pendingDeposits.length, 1);
    assert.equal(board().shifts.length, 3); assert.equal(board().voided.length, 0);
    assert.equal(s.call('user-1', 'GET', 'control/shift?id=' + b).status, 200);
    assert.equal(s.call('user-1', 'POST', 'control/unvoid', { shiftId: b }).status, 404);

    // an open shift is cancelled: the register is free, the person opens a new cash against the last real shift
    assert.equal(cancel(cc).status, 200);
    const st = s.call('user-12', 'GET', 'employee/state').json;
    assert.ok(!st.sessions?.some(x => !x.closedAt) && !st.holder);
    assert.equal(core().shifts.find(x => x.id === b).nextShiftId || null, null);
    const again = s.call('user-12', 'POST', 'employee/open', { counts: left, shift: 'evening', requestId: crypto.randomUUID() });
    assert.equal(again.status, 200, again.body);
    assert.equal(core().shifts.find(x => x.id === again.json.shift.id).previousHandoverId, b);
    // ...and the cancelled open shift can no longer come back into a register that has moved on
    assert.equal(s.call('user-1', 'POST', 'control/unvoid', { shiftId: cc }).status, 409);
    assert.deepEqual(core().voided.map(x => x.shift.id), [cc]);
    assert.equal(board().voided.length, 1);
});

test('a cancelled shift that was already in the archive leaves it and comes back whole', () => {
    const s = session({ ...directory, archiveDays: 0 });
    const c = blank(); c[1] = 3;
    const ids = ['user-10', 'user-11', 'user-12', 'user-10'].map(who => oneShift(s, who, c));
    assert.deepEqual([...s.db.archive.keys()].sort(), ids.slice(0, 3).sort());
    const rec = s.call('user-1', 'GET', 'control/shift?id=' + ids[1]).json.shift;
    assert.equal(s.call('user-1', 'POST', 'control/void', { shiftId: ids[1], version: rec.version }).status, 200);
    assert.ok(!s.db.archive.has(ids[1]), 'its archive row is gone');
    const main = () => JSON.parse(s.ledger()).main;
    assert.deepEqual(main().voided.map(x => x.shift.id), [ids[1]]);
    assert.equal(JSON.parse(s.db.archive.get(ids[0]).payload).shift.nextShiftId, ids[2]);
    assert.equal(JSON.parse(s.db.archive.get(ids[2]).payload).shift.previousHandoverId, ids[0]);
    const d = s.call('user-1', 'GET', `control/dashboard?from=${today()}&to=${today()}`).json;
    assert.deepEqual(d.shifts.map(x => x.id).sort(), [ids[0], ids[2], ids[3]].sort());
    assert.deepEqual(d.voided.map(x => x.id), [ids[1]]);
    assert.equal(s.call('user-1', 'POST', 'control/unvoid', { shiftId: ids[1] }).status, 200);
    assert.deepEqual(main().voided, []);
    assert.equal(s.call('user-1', 'GET', `control/dashboard?from=${today()}&to=${today()}`).json.shifts.length, 4);
    const back = s.call('user-1', 'GET', 'control/shift?id=' + ids[1]).json;
    assert.equal(back.shift.previousHandoverId, ids[0]); assert.equal(back.successor.id, ids[2]);
    assert.equal(s.call('user-1', 'GET', 'control/shift?id=' + ids[2]).json.shift.previousHandoverId, ids[1]);
});

test('a hand-over difference is written to the shift that made the mistake', () => {
    const c = blank(); c[1] = 3;
    const less = blank(); less[1] = 2;
    const row = (s, id) => s.call('user-1', 'GET', `control/dashboard?from=${today()}&to=${today()}`).json.shifts.find(x => x.id === id);
    const arrival = x => x.analysis.stages.find(p => p.id === 'arrival'), count = x => x.analysis.stages.find(p => p.id === 'count');
    // 1. the first leaves 3 notes on paper, the second finds 2, works and ends exactly on its own count: the first miscounted
    let s = session();
    let a = oneShift(s, 'user-10', c);
    const open = s.call('user-11', 'POST', 'employee/open', { counts: less, shift: 'evening', requestId: crypto.randomUUID() });
    assert.equal(open.status, 200, open.body);
    let b = open.json.shift.id;
    // while the second is still working the difference stands on it
    assert.equal(arrival(row(s, b)).issues.length, 1); assert.ok(row(s, b).analysis.handoverDelta < 0);
    assert.ok(!row(s, a).analysis.hasIssue);
    let shift = open.json.shift;
    const step = (who, action, more = {}) => { const r = s.call(who, 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action, ...more }); assert.equal(r.status, 200, r.body); shift = r.json.shift; };
    step('user-11', 'count', { counts: less }); step('user-11', 'amount', { category: 'cash', value: 0 }); step('user-11', 'continue'); step('user-11', 'withdrawal', { withdrawn: blank() });
    assert.equal(s.call('user-11', 'POST', 'employee/close', { id: shift.id, version: shift.version, counts: less, withdrawn: blank(), requestId: crypto.randomUUID() }).status, 200);
    let first = row(s, a), second = row(s, b);
    assert.equal(arrival(second).issues.length, 0); assert.match(arrival(second).notes.join(' '), /წინა სმენას დაეწერა/);
    assert.equal(second.analysis.handoverDelta, 0); assert.ok(!second.analysis.hasIssue); assert.equal(second.handoverOnPrevious, true);
    assert.equal(first.analysis.hasIssue, true); assert.ok(first.analysis.outgoingDelta < 0);
    assert.match(count(first).issues.join(' '), /დატოვებული თანხა არასწორად იყო დათვლილი/);
    assert.equal(first.analysis.outgoingDelta, row(s, b).analysis.opening - first.analysis.remaining);
    // the manager's record of each shift says the same
    assert.equal(s.call('user-1', 'GET', 'control/shift?id=' + a).json.analysis.hasIssue, true);
    assert.ok(!s.call('user-1', 'GET', 'control/shift?id=' + b).json.analysis.hasIssue);

    // if that second shift is cancelled, the first has nobody after it and the mistake is no longer written to it
    assert.equal(s.call('user-1', 'POST', 'control/void', { shiftId: b, version: s.call('user-1', 'GET', 'control/shift?id=' + b).json.shift.version }).status, 200);
    assert.ok(!row(s, a).analysis.hasIssue); assert.equal(row(s, a).analysis.outgoingDelta, 0);
    assert.equal(s.call('user-1', 'POST', 'control/unvoid', { shiftId: b }).status, 200);
    assert.equal(row(s, a).analysis.hasIssue, true); assert.equal(row(s, b).handoverOnPrevious, true);
    // 2. the second counted one note too few at opening and finds it at the end: its own mistake, it stays on it
    s = session(); a = oneShift(s, 'user-10', c);
    const o2 = s.call('user-11', 'POST', 'employee/open', { counts: less, shift: 'evening', requestId: crypto.randomUUID() });
    shift = o2.json.shift; b = shift.id;
    step('user-11', 'count', { counts: c }); step('user-11', 'amount', { category: 'cash', value: 0 });
    let go = s.call('user-11', 'POST', 'employee/receipts', { id: shift.id, version: shift.version, action: 'continue' }); assert.equal(go.status, 200, go.body); shift = go.json.shift;
    step('user-11', 'withdrawal', { withdrawn: blank() });
    assert.equal(s.call('user-11', 'POST', 'employee/close', { id: shift.id, version: shift.version, counts: c, withdrawn: blank(), requestId: crypto.randomUUID() }).status, 200);
    first = row(s, a); second = row(s, b);
    assert.equal(arrival(second).issues.length, 1); assert.ok(second.analysis.handoverDelta < 0); assert.ok(!second.handoverOnPrevious);
    assert.ok(!first.analysis.hasIssue); assert.equal(first.analysis.outgoingDelta, 0);

    // 3. a receiving shift the manager had already judged (records made before this rule) is left as judged
    s = session(); a = oneShift(s, 'user-10', c);
    b = oneShift(s, 'user-11', less);
    assert.equal(row(s, b).handoverOnPrevious, true);
    const old = JSON.parse(s.db.ledger);
    for (const x of old.main.shifts) { delete x.handoverOnPrevious; delete x.outgoingError; }
    s.db.ledger = JSON.stringify(old);
    const rec = s.call('user-1', 'GET', 'control/shift?id=' + b).json;
    assert.equal(arrival(rec).issues.length, 1, 'as it was recorded before the rule');
    assert.equal(s.call('user-1', 'POST', 'control/review-status', { shiftId: b, shiftVersion: rec.shift.version, caseVersion: 0, status: 'clarified', comment: 'გარკვეულია' }).status, 200);
    assert.ok(!row(s, b).handoverOnPrevious); assert.ok(!row(s, a).analysis.hasIssue); assert.equal(row(s, b).analysis.clarified, true);
    oneShift(s, 'user-12', less);   // the cash is saved again: still as the manager left it
    assert.ok(!row(s, b).handoverOnPrevious); assert.ok(!row(s, a).analysis.hasIssue);
    // ...while a record nobody has judged moves to the shift that made the mistake at the next save
    s = session(); a = oneShift(s, 'user-10', c); b = oneShift(s, 'user-11', less);
    const raw = JSON.parse(s.db.ledger);
    for (const x of raw.main.shifts) { delete x.handoverOnPrevious; delete x.outgoingError; }
    s.db.ledger = JSON.stringify(raw);
    assert.ok(row(s, b).analysis.hasIssue && !row(s, a).analysis.hasIssue);
    oneShift(s, 'user-12', less);
    assert.ok(!row(s, b).analysis.hasIssue); assert.equal(row(s, a).analysis.hasIssue, true);
});

test('several neighbouring shifts are cancelled and brought back in any order: the chain ends as it began', () => {
    const s = session();
    const c = blank(); c[1] = 3;
    const ids = ['user-10', 'user-11', 'user-12', 'user-10'].map(who => oneShift(s, who, c));
    const [a, b, cc, d] = ids;
    const main = () => JSON.parse(s.ledger()).main;
    const links = () => Object.fromEntries(main().shifts.map(x => [ids.indexOf(x.id), [ids.indexOf(x.previousHandoverId), ids.indexOf(x.nextShiftId)]]));
    const began = links();
    assert.deepEqual(began, { 0: [-1, 1], 1: [0, 2], 2: [1, 3], 3: [2, -1] });
    const cancel = id => assert.equal(s.call('user-1', 'POST', 'control/void', { shiftId: id, version: main().shifts.find(x => x.id === id).version }).status, 200);
    const back = id => assert.equal(s.call('user-1', 'POST', 'control/unvoid', { shiftId: id }).status, 200);
    cancel(b); cancel(cc);
    assert.deepEqual(links(), { 0: [-1, 3], 3: [0, -1] });
    cancel(a);
    assert.deepEqual(links(), { 3: [-1, -1] });
    assert.equal(main().shifts[0].expected, null, 'the only shift left has nothing before it to compare with');
    back(cc);
    assert.deepEqual(links(), { 2: [-1, 3], 3: [2, -1] });
    back(a);
    assert.deepEqual(links(), { 0: [-1, 2], 2: [0, 3], 3: [2, -1] });
    back(b);
    assert.deepEqual(links(), began);
    assert.deepEqual(main().shifts.map(x => x.id), ids, 'and in the order they were opened');
    assert.deepEqual(main().voided, []);
    // the other order
    cancel(a); cancel(b); cancel(cc);
    back(a); back(cc); back(b);
    assert.deepEqual(links(), began);
    cancel(cc); cancel(b); back(b); back(cc);
    assert.deepEqual(links(), began);
    // the list of the day still shows a day on which every shift was cancelled
    for (const id of ids) cancel(id);
    const latest = s.call('user-1', 'GET', 'control/dashboard?latest=1&includeOngoing=1').json;
    assert.equal(latest.shifts.length, 0); assert.equal(latest.voided.length, 4); assert.equal(latest.range.from, today());
});

test('deleting a warehouse takes its cancelled shifts too, and the copy brings them back', () => {
    const s = session();
    const c = blank(); c[1] = 3;
    const a = oneShift(s, 'user-10', c), b = oneShift(s, 'user-11', c), other = oneShift(s, 'user-20', c);
    assert.equal(s.call('user-1', 'POST', 'control/void', { shiftId: b, version: JSON.parse(s.ledger()).main.shifts.find(x => x.id === b).version }).status, 200);
    const run = task => JSON.parse(spawnSync(process.execPath, [script], { input: JSON.stringify({ maintenance: task, ledger: s.db.ledger, archived: [] }) }).stdout.toString());
    const out = run({ op: 'remove', branchId: 'stock-1' });
    assert.deepEqual([...out.shiftIds].sort(), [a, b].sort());
    assert.equal(out.summary.shifts, 2);
    const left = JSON.parse(out.ledger).main;
    assert.deepEqual(left.shifts.map(x => x.id), [other]); assert.deepEqual(left.voided, []);
    assert.ok(!out.ledger.includes(b));
    s.db.ledger = out.ledger;
    const back = JSON.parse(run({ op: 'restore', branchId: 'stock-1', part: out.part }).ledger).main;
    assert.deepEqual(back.shifts.map(x => x.id).sort(), [a, other].sort()); assert.deepEqual(back.voided.map(x => x.shift.id), [b]);
});
