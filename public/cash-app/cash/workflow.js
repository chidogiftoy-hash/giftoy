/* Object-state demonstration adapter, adapted from the original cash practice workflow.
 * Pure financial/stage rules and append-only submission checks are retained.
 * Persistence and real authorization are deliberately injected, not simulated as secure.
 */
(function (root) {
    'use strict';
    const { bestWithdrawal, total, localDate, dashboardRange, selectionScope, analyze, inspectStages, reviewSignature, preserveReview, employeeView, employeeSessions, employeeStageGuard, floatPolicy, assessFloat, normalizePhone, resetWithdrawal, shiftStatus } = root.GiftoyCashDomain;
    const DENOMS = [20000, 10000, 5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];
    const now = () => new Date().toISOString(), uuid = () => crypto.randomUUID();
    const error = (message, status = 400) => { throw Object.assign(new Error(message), { status }); };
    const text = (v, min = 3, max = 4000) => { const s = String(v || '').trim(); if (s.length < min || s.length > max)
        error(`განმარტება უნდა შეიცავდეს ${min}–${max} სიმბოლოს`); return s; };
    const monthValue = v => { if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(String(v)))
        error('აირჩიეთ სწორი თვე'); return String(v); };
    const EMPLOYEE_ACTIONS = new Set(['სალარო ჩაიბარა', 'ჩაბარებისას გადათვლა', 'დახურვისას გადამოწმება', 'შემდეგმა თანამშრომელმა ჩაიბარა', 'სიმულაციური სმენის გადაბარება', 'სალარო გადააბარა', 'ფოტო დაემატა', 'სალაროს ოპერაცია დაემატა', 'საცდელი სმენის მონაცემები შენახულია', 'სალაროს დათვლა შენახულია', 'ჩეკის თანხა შეიცვალა', 'ჩეკის კომენტარი შეიცვალა', 'ჩარიცხვის კომენტარი შეიცვალა', 'ფოტოს არქონის სტატუსი შეიცვალა', 'ჩეკის ფოტო დაემატა', 'ჩეკის ფოტო წაიშალა', 'ჩეკების დაფიქსირება დასრულდა', 'გასატანი ნომინალების ჩასწორება', 'გასატანი კუპიურები შენახულია', 'ჩარიცხვის ეტაპი დასრულდა', 'ჩარიცხვის ეტაპი დასრულდა ფოტოს გარეშე', 'ჩარიცხვის ქვითრის ფოტო მოიხსნა', 'ჩარიცხვის დასრულება', 'დასრულებული სმენის ჩარიცხვის ქვითარი აიტვირთა', 'რეგისტრაციის მონაცემები შეივსო']);
    // What a shift has to take out: cash sales, the manager's cash operations, and what the previous shift could not take (carryIn).
    const dueOf = x => Math.max(0, (x.receipts?.amounts?.cash || 0) + (x.operations || []).reduce((n, o) => n + (o.kind === 'addition' ? o.amount : -o.amount), 0) + (x.carryIn || 0));
    // The person's running total of roundings: what was taken minus what the receipts said, for finished shifts, differences under 50 tetri only.
    const roundingBalance = (state, employeeId, exceptId) => state.shifts.reduce((sum, x) => {
        if (x.employeeId !== employeeId || x.id === exceptId || !x.closedAt || !Number.isSafeInteger(x.roundingDue) || !Array.isArray(x.withdrawn) || !Number.isSafeInteger(x.receipts?.amounts?.cash)) return sum;
        // counted from the shift as it stands now, so a manager's correction of the receipts or of the notes taken is followed
        const diff = total(x.withdrawn) - dueOf(x);
        return Math.abs(diff) < 50 ? sum + diff : sum;
    }, 0);
    // The employee's own data entry is the record itself; everything else is a manager check or change.
    const employeeEvent = (e) => e.source ? e.source === 'employee' : EMPLOYEE_ACTIONS.has(e.action);
    const QUICK_ACCEPT_MS = 10 * 60000;
    const VIEWER_DAYS = 30;
    const viewerFrom = () => localDate(new Date(Date.now() - (VIEWER_DAYS - 1) * 86400000).toISOString());
    // What a non-manager may see of a record: the money and the employees' own notes — never the managers' notes, names or review data.
    const viewerShift = (s) => {
        const { lastCorrection, adminReview, recoveryConfirmedBy, reviewBasis, ...rest } = s;
        const comments = { ...(s.comments || {}) }; delete comments.exception;
        return { ...rest, comments, operations: (s.operations || []).map(o => o.manager ? { id: o.id, kind: o.kind, amount: o.amount, at: o.at, manager: true } : o),
            ...(s.receipts ? { receipts: { ...s.receipts, photos: (s.receipts.photos || []).map(({ by, actorId, ...p }) => p) } } : {}) };
    };
    // თანამშრომელი ვერ ხედავს ობიექტის ბოლო სმენის დათვლას, სანამ შემდეგი თანამშრომელი სალაროს თავად არ დათვლის და ჩაიბარებს —
    // თორემ კუპიურებს წინა ჩანაწერიდან გადაწერდა. ასეთი სმენიდან ჩანს მხოლოდ ჩაბარება.
    const concealedShift = (s) => ({ id: s.id, employeeId: s.employeeId, employeeName: s.employeeName, branchId: s.branchId, openedAt: s.openedAt, closedAt: null, opening: s.opening, expected: s.expected ?? null, delta: s.delta ?? null,
        shift: s.shift, previousHandoverId: s.previousHandoverId || null, previousEmployee: s.previousEmployee || null, version: s.version, flowPhase: 'working', receiptsRequired: true,
        receipts: { amounts: { cash: null, tbc: null, bog: null }, photos: [], comment: '', completedAt: null }, operations: [], files: (s.files || []).filter(f => f.phase === 'arrival'), comments: { arrival: s.comments?.arrival || '' }, concealed: true });
    const PRACTICE_BRANCHES = 30;
    function trainingSeed(user, at = now(), branchNames = []) {
        const today = localDate(at), baseNames = ['ანა', 'ნიკა', 'მარიამი', 'ლუკა', 'სალომე', 'გიორგი'];
        // 30 საცდელი ობიექტი; თითოზე 3 თანამშრომელი. პირველი ორის ID და სახელები უცვლელია (ძველ საცდელ მონაცემებს ემთხვევა).
        const branches = Array.from({ length: PRACTICE_BRANCHES }, (_, i) => ({ id: 'practice-v2-branch-' + i, name: (branchNames.length === PRACTICE_BRANCHES ? branchNames[i] : 'ობიექტი ' + (i + 1)) + ' · საცდელი' }));
        const employees = Array.from({ length: PRACTICE_BRANCHES * 3 }, (_, i) => ({ id: 'practice-v2-person-' + i, name: baseNames[i % 6] + (i < 6 ? '' : ' ' + (Math.floor(i / 3) + 1)) + ' · საცდელი', email: 'practice' + i + '@example.invalid', branch_id: branches[Math.floor(i / 3)].id, status: 'active', role: 'employee', access_version: 1 }));
        const counts = (v) => {
            const a = DENOMS.map(() => 0);
            for (let i = 0; i < DENOMS.length; i++) {
                a[i] = Math.floor(v / DENOMS[i]);
                v %= DENOMS[i];
            }
            return a;
        };
        const shifts = [], cases = [];
        for (let b = 0; b < PRACTICE_BRANCHES; b++)
            for (let d = 0; d < 3; d++)
                for (let turn = 0; turn < 3; turn++) {
                    const date = new Date(Date.parse(today + 'T00:00:00Z') - (2 - d) * 86400000).toISOString().slice(0, 10), employee = employees[b * 3 + turn], index = shifts.length, delta = [-100, 0, 900, 901, 500, 500, -99, 0, 500][index % 9];
                    const opening = shifts.filter(s => s.branchId === branches[b].id).at(-1)?.remaining || counts(30000), cash = 30000;
                    // Use matching denomination selections for withdrawal and retain a valid cash remainder.
                    const keep = counts(total(opening) + delta), out = counts(cash), end = keep.map((n, i) => n + out[i]);
                    const openedAt = date + 'T' + String(9 + turn * 3).padStart(2, '0') + ':00:00+04:00', closedAt = date + 'T' + String(12 + turn * 3).padStart(2, '0') + ':00:00+04:00';
                    const previous = shifts.filter(s => s.branchId === branches[b].id).at(-1), s = { id: 'practice-v2-shift-' + index, employeeId: employee.id, employeeName: employee.name, branchId: branches[b].id, shift: turn === 2 ? 'evening' : 'morning', openedAt: new Date(openedAt).toISOString(), closedAt: new Date(closedAt).toISOString(), opening, expected: previous?.remaining || null, closing: end, counted: end, withdrawn: out, remaining: keep, version: 1, depositCompletedAt: closedAt, operations: [], files: ['arrival', 'departure', 'withdraw'].map(phase => ({ id: 'practice-v2-' + phase + '-' + index, phase, at: closedAt })), comments: {}, previousHandoverId: previous?.id || null, previousEmployee: previous?.employeeName || null, receipts: { amounts: { cash, tbc: 0, bog: 0 }, completedAt: closedAt, comment: 'საცდელი ჩანაწერი', photos: [{ id: 'practice-v2-cash-' + index, category: 'cash', at: closedAt }, { id: 'practice-v2-deposit-' + index, category: 'deposit', at: closedAt }] } };
                    if (index % 6 === 4)
                        s.receipts.photos = s.receipts.photos.filter((p) => p.category !== 'cash');
                    if (index % 6 === 3) {
                        s.receipts.completedAt = null;
                        s.depositCompletedAt = null;
                    }
                    if (previous) {
                        previous.nextShiftId = s.id;
                        previous.outgoingVerified = true;
                    }
                    if (index % 6 === 5)
                        cases.push({ id: 'case:' + s.id, kind: 'case', shiftId: s.id, state: 'clarified', reviewedShiftVersion: 1, version: 1, lastComment: 'საცდელი საკითხი განხილულია', statusReview: { from: 'issue', to: 'clarified', actor: 'საცდელი ადმინისტრატორი', at: closedAt, comment: 'საცდელი საკითხი განხილულია' } });
                    shifts.push(s);
                }
        return { seedVersion: 3, branches, employees, shifts, cases, events: cases.map(c => ({ id: uuid(), shift_id: c.shiftId, at: c.statusReview.at, actor_name: c.statusReview.actor, action: 'შემოწმების სტატუსი შეიცვალა', comment: c.lastComment, after: c })), createdAt: at };
    }
    // ძველი (2 ობიექტიანი) საცდელი სივრცე ივსება დანარჩენი ობიექტებით; არსებული ჩანაწერები არ იცვლება.
    function topUpTraining(practice, at) {
        if (!practice || (practice.seedVersion || 0) >= 3) return practice;
        const fresh = trainingSeed({ userId: 'demo-manager' }, at);
        for (const key of ['branches', 'employees', 'shifts', 'cases', 'events']) {
            const have = new Set((practice[key] || []).map(row => row.id));
            practice[key] = [...(practice[key] || []), ...fresh[key].filter(row => !have.has(row.id))];
        }
        practice.seedVersion = 3;
        return practice;
    }
    function auditedActor(event, state) {
        if (event.action !== 'შემდეგმა თანამშრომელმა ჩაიბარა' || !event.after?.nextShiftId) return event;
        const successor = state.shifts.find(s => s.id === event.after.nextShiftId && s.previousHandoverId === event.shift_id);
        if (!successor || successor.employeeId !== event.actor_id || successor.employeeName === event.actor_name) return event;
        return { ...event, actor_name: successor.employeeName };
    }
    async function controls(ctx, state, save) {
        const { user, url, path, b, req, json } = ctx;
        let month = monthValue(url.searchParams.get('month') || localDate(now()).slice(0, 7));
        if (path === 'control/training-start' && req.method === 'POST')
            return json({ ok: true, createdAt: state.createdAt });
        if (path === 'control/training-catalog' && req.method === 'GET')
            return json({ branches: state.branches, employees: state.employees, holders: state.shifts.filter((s) => !s.closedAt).map((s) => ({ branchId: s.branchId, employeeId: s.employeeId, employeeName: s.employeeName })) });
        if (path === 'control/training-staff' && req.method === 'POST') {
            const name = text(b.name, 2, 100), branchId = String(b.branchId || '');
            if (!state.branches.some((r) => r.id === branchId))
                error('აირჩიეთ სალარო');
            if (b.requestId && state.employees.some((e) => e.requestId === b.requestId))
                return json(state.employees.find((e) => e.requestId === b.requestId));
            const employee = { id: 'practice-person-' + uuid(), name, email: '', branch_id: branchId, status: 'active', role: 'employee', access_version: 1, requestId: b.requestId || null };
            state.employees.push(employee);
            state.events.push({ id: uuid(), shift_id: null, at: now(), actor_name: user.displayName, action: 'საცდელი თანამშრომელი დაემატა', after: employee, comment: '' });
            await save();
            return json(employee);
        }
        if (path.startsWith('control/practice/'))
            return practiceEmployee(ctx, state, save);
        if (path === 'control/dashboard' && req.method === 'GET') {
            let from = url.searchParams.get('from'), to = url.searchParams.get('to');
            // An employee sees only their own branch and only the last 30 days, whatever the page asks for.
            const viewer = ctx.viewer || null;
            if (viewer) {
                to = localDate(now());
                from = viewerFrom();
                month = to.slice(0, 7);
            }
            else if (url.searchParams.get('latest') === '1' && !from && !to) {
                const scope = selectionScope(url), dates = [...state.shifts, ...(state.voided || []).map(row => row.shift)].filter((s) => (!scope.employees.length || scope.employees.includes(s.employeeId)) && (!scope.branches.length || scope.branches.includes(s.branchId))).map((s) => localDate(s.openedAt)).sort();
                from = to = dates.at(-1) || localDate(now());
                month = from.slice(0, 7);
            }
            const range = dashboardRange(month, from, to);
            const byId = new Map(state.shifts.map(s => [s.id, s]));
            const includeEarlier = !viewer && url.searchParams.get('includeOngoing') === '1';   // unfinished work is shown whatever its date
            const actions = new Map();
            for (const event of state.events || []) {
                if (!event.shift_id) continue;
                if (!actions.has(event.shift_id)) actions.set(event.shift_id, []);
                actions.get(event.shift_id).push({action: event.action, actor: event.actor_name, comment: event.comment, at: event.at, employee: employeeEvent(event)});
            }
            const shifts = state.shifts.filter(s => {
                if (viewer && s.branchId !== viewer.branchId) return false;
                const opened = localDate(s.openedAt);
                if (opened >= range.from && opened <= range.to) return true;
                return includeEarlier && opened < range.from && (!s.closedAt || (total(s.withdrawn) > 0 && !s.depositCompletedAt));
            }).map((s) => ({ ...s, actions: actions.get(s.id) || [], hasHistory: (actions.get(s.id) || []).some(a => !a.employee), handoverCheck: root.GiftoyCashDomain.compareHandover(byId.get(s.previousHandoverId), s), analysis: analyze(s, state.cases.find((c) => c.shiftId === s.id)) }));
            if (viewer)
                return json({ viewer: true, training: !!ctx.training, month, range, owner: false, manager: false, me: { id: user.userId, userId: user.userId, name: user.displayName },
                    branches: state.branches.filter(r => r.id === viewer.branchId),
                    employees: state.employees.filter(e => e.branch_id === viewer.branchId).map(e => ({ id: e.id, name: e.name, branch_id: e.branch_id, status: e.status, role: 'employee' })),
                    shifts: shifts.map(s => { const hide = !state.shifts.some(n => n.branchId === s.branchId && n.id !== s.id && n.openedAt > s.openedAt), v = hide ? concealedShift(s) : viewerShift(s); return { ...v, handoverCheck: s.handoverCheck, actions: [], hasHistory: false, lastCorrection: null, analysis: { ...(hide ? analyze(v, null) : s.analysis), case: null } }; }), records: [], globalAlerts: [], notifications: [] });
            const voided = (state.voided || []).filter(row => { const opened = localDate(row.shift.openedAt); return opened >= range.from && opened <= range.to; })
                .map(row => ({ ...row.shift, voided: { at: row.at, by: row.by }, analysis: analyze(row.shift, row.case || undefined) }));
            return json({ voided, smsConfigured: false, training: !!ctx.training, trainingCounts: { branches: state.branches.length, employees: state.employees.length, shifts: state.shifts.length }, archivedCount: state.archivedWorkspaces?.length || 0, month, range, owner: user.owner ?? true, manager: true, me: { id: user.userId, userId: user.userId, name: user.displayName }, branches: state.branches, employees: state.employees, shifts, records: [...state.cases, ...(state.floatPolicies || []), ...(state.floatAlerts || []), ...(state.records || []).map(record => { if (record.kind !== 'backup') return record; const { snapshot, ...summary } = record; return summary; })], globalAlerts: [], notifications: [] });
        }
        if (path === 'control/float-policy' && req.method === 'POST') {
            if (!state.branches.some((x) => x.id === b.branchId))
                error('ობიექტი ვერ მოიძებნა');
            const policy = floatPolicy(b.policy), old = (state.floatPolicies || []).find((r) => r.branchId === b.branchId);
            if ((old?.version || 0) !== (b.version || 0))
                error('განაახლეთ ჩანაწერი', 409);
            const next = { id: 'float:' + b.branchId, kind: 'float-policy', branchId: b.branchId, policy, version: (old?.version || 0) + 1 };
            state.floatPolicies = [...(state.floatPolicies || []).filter((r) => r.branchId !== b.branchId), next];
            state.events.push({ id: uuid(), at: now(), actor_name: user.displayName, action: 'ხურდის მინიმუმი შეიცვალა', before: old, after: next, comment: b.comment || '' });
            await save();
            return json(next);
        }
        if (path === 'control/training-archive' && req.method === 'GET')
            return json({ workspaces: (state.archivedWorkspaces || []).map((w) => ({ ...w, shifts: w.shifts.map((s) => ({ ...s, analysis: analyze(s, w.cases.find((c) => c.shiftId === s.id)) })) })) });
        if (path === 'control/audit' && req.method === 'GET') {
            const index = url.searchParams.get('page') || '0', page = Number(index), size = 50;
            if (!/^\d+$/.test(index) || !Number.isSafeInteger(page) || !Number.isSafeInteger(page * size))
                error('გვერდის ნომერი არასწორია');
            const events = state.events.filter(e => Number.isFinite(Date.parse(e.at)) && localDate(e.at).slice(0, 7) === month)
                .reverse().sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
            const start = page * size;
            return json({ events: events.slice(start, start + size).map(e => ({ ...auditedActor(e, state), source: employeeEvent(e) ? 'employee' : 'manager' })), hasMore: start + size < events.length });
        }
        if (path === 'control/branch' && req.method === 'POST') {
            if (b.requestId && state.branches.some((r) => r.requestId === b.requestId))
                return json(state.branches.find((r) => r.requestId === b.requestId));
            const branch = { id: (user.owner !== undefined ? 'chido-local-' : 'practice-branch-') + uuid(), name: text(b.name, 2, 160), requestId: b.requestId || null };
            state.branches.push(branch);
            state.events.push({ id: uuid(), shift_id: null, at: now(), actor_name: user.displayName, action: 'საცდელი სალარო დაემატა', after: branch, comment: '' });
            await save();
            return json(branch);
        }
        if (path === 'control/staff' && req.method === 'POST') {
            const target = state.employees.find((e) => e.id === b.id);
            if (!target)
                error('თანამშრომელი ვერ მოიძებნა', 404);
            if (target.access_version !== b.version)
                error('განაახლეთ ჩანაწერი', 409);
            b.branchId = b.branchId || target.branch_id || target.requested_branch_id;
            b.status = b.status || target.status;
            b.role = b.role || target.role;
            if (b.branchId !== target.branch_id && state.shifts.some(s => s.employeeId === target.id && !s.closedAt))
                error('ობიექტის შეცვლამდე დაასრულეთ მიმდინარე სმენა', 409);
            if (!state.branches.some((x) => x.id === b.branchId) || !['active', 'suspended', 'pending'].includes(b.status) || !['employee', 'manager', 'reviewer'].includes(b.role))
                error('მონაცემები არასწორია');
            Object.assign(target, { branch_id: b.branchId, status: b.status, role: b.role, phone: normalizePhone(b.phone ?? target.phone), access_version: target.access_version + 1 });
            await save();
            return json({ ok: true });
        }
        // ---- Cancelled shifts ---------------------------------------------------------------------------
        // A cancelled shift stays in the manager's list but is outside everything else: it is kept apart from
        // state.shifts, so no rule, sum, hand-over or deposit request ever sees it. Its neighbours are joined to each
        // other, as if it had not been there. Cancelling can be taken back.
        if ((path === 'control/void' || path === 'control/unvoid') && req.method === 'POST') {
            if (ctx.viewer)
                error('სმენა ვერ მოიძებნა', 404);
            const gone = state.voided ||= [], of = id => row => row.shiftId === id;
            const differs = (a, c) => { const left = a.recoveryRemaining || a.remaining; return Array.isArray(left) && Array.isArray(c.opening) && left.some((n, i) => n !== c.opening[i]); };
            const join = (prev, next) => {
                if (prev) {
                    ctx.unlocked?.(prev);
                    if (next) Object.assign(prev, { nextShiftId: next.id, outgoingVerified: true, outgoingMismatch: differs(prev, next) });
                    else { delete prev.nextShiftId; delete prev.outgoingVerified; delete prev.outgoingMismatch; }
                    prev.version++;
                }
                if (next) {
                    // what it received is now compared with what the shift before left
                    const left = prev ? prev.recoveryRemaining || prev.remaining : null, expected = Array.isArray(left) ? [...left] : null;
                    ctx.unlocked?.(next);
                    Object.assign(next, { previousHandoverId: prev ? prev.id : null, previousEmployee: prev ? prev.employeeName : null, expected, delta: expected && Array.isArray(next.opening) ? next.opening.map((n, i) => n - (expected[i] || 0)) : null });
                    next.version++;
                }
            };
            const take = (list, test) => { const out = []; for (let i = (list || []).length - 1; i >= 0; i--) if (test(list[i])) out.unshift(...list.splice(i, 1)); return out; };
            const note = (shift, action) => state.events.push({ id: uuid(), shift_id: shift.id, at: now(), actor_name: user.displayName, actor_id: user.userId, source: 'manager', action, comment: '' });
            if (path === 'control/void') {
                const s = state.shifts.find(x => x.id === b.shiftId);
                if (!s)
                    error('სმენა ვერ მოიძებნა', 404);
                if (s.version !== b.version)
                    error('ჩანაწერი შეიცვალა', 409);
                ctx.unlocked?.(s);
                const prev = state.shifts.find(x => x.id === s.previousHandoverId && x.branchId === s.branchId && x.nextShiftId === s.id) || null;
                const next = state.shifts.find(x => x.id === s.nextShiftId && x.branchId === s.branchId && x.previousHandoverId === s.id) || null;
                join(prev, next);
                take(state.shifts, x => x === s);
                // a shift cancelled earlier that stood right after this one now stands after the one before it
                for (const row of gone) if (row.prev === s.id) row.prev = prev ? prev.id : null;
                gone.push({ shift: s, at: now(), by: user.displayName, prev: prev ? prev.id : null, next: next ? next.id : null, case: take(state.cases, of(s.id))[0] || null,
                    records: take(state.records, row => row.kind === 'approval' && row.shiftId === s.id), alerts: take(state.floatAlerts, of(s.id)) });
                note(s, 'სმენა გაუქმდა');
                await save();
                return json({ ok: true });
            }
            const at = gone.findIndex(row => row.shift.id === b.shiftId);
            if (at < 0)
                error('სმენა ვერ მოიძებნა', 404);
            const entry = gone[at], s = entry.shift, same = state.shifts.filter(x => x.branchId === s.branchId);
            ctx.unlocked?.(s);
            if (!s.closedAt && same.some(x => !x.closedAt || x.openedAt > s.openedAt))
                error('ეს სმენა ღია იყო, ამ სალაროში კი მის შემდეგ უკვე სხვა სმენა გაიხსნა. გაუქმება ვეღარ მოიხსნება.', 409);
            if (!s.closedAt && state.shifts.some(x => !x.closedAt && x.employeeId === s.employeeId))
                error('ამ თანამშრომელს უკვე სხვა სალარო აქვს ღია. გაუქმება ვერ მოიხსნება, სანამ ის არ დაიხურება.', 409);
            // back to its place in the chain: after the shift it followed, before whatever follows that one now
            const prev = same.find(x => x.id === entry.prev) || null;
            const first = x => !x.previousHandoverId && x.openedAt > s.openedAt;
            const next = prev ? same.find(x => x.id === prev.nextShiftId) || null
                : same.find(x => x.id === entry.next && first(x)) || same.filter(first).sort((x, y) => x.openedAt < y.openedAt ? -1 : 1)[0] || null;
            join(prev, s);
            join(s, next);
            // ...and a later cancelled shift of this register that stood after the same one now stands after this
            for (const row of gone) if (row !== entry && row.shift.branchId === s.branchId && row.prev === entry.prev && row.shift.openedAt > s.openedAt) row.prev = s.id;
            const later = state.shifts.findIndex(x => x.openedAt > s.openedAt);
            state.shifts.splice(later < 0 ? state.shifts.length : later, 0, s);
            if (entry.case) state.cases.push(entry.case);
            if (entry.records?.length) (state.records ||= []).push(...entry.records);
            if (entry.alerts?.length) (state.floatAlerts ||= []).push(...entry.alerts);
            if (entry.log?.length) s._log = entry.log;      // the engine puts the managers' action summary back beside the shift
            gone.splice(at, 1);
            note(s, 'გაუქმება მოიხსნა');
            await save();
            return json({ ok: true });
        }
        const asked = req.method === 'GET' ? url.searchParams.get('id') : b.shiftId;
        const s = state.shifts.find((x) => x.id === asked);
        // a record that is no longer there (its warehouse's records were deleted on the server) says so plainly
        if (!s && asked)
            error('სმენა ვერ მოიძებნა', 404);
        if (!s)
            error('საცდელ რეჟიმში ხელმისაწვდომია სმენები, სტატუსები, კომენტარები და თანამშრომლების მართვა', 400);
        if (ctx.viewer && (req.method !== 'GET' || path !== 'control/shift' || s.branchId !== ctx.viewer.branchId || localDate(s.openedAt) < viewerFrom()))
            error('სმენა ვერ მოიძებნა', 404);
        const stLabel = (sh) => shiftStatus(sh, state.cases.find((x) => x.shiftId === sh.id) || null);
        const managerEvent = (shift, action, before, after, comment, extra = {}) => state.events.push({ id: uuid(), shift_id: shift.id, at: now(), actor_name: user.displayName, actor_id: user.userId, source: 'manager', action, before, after, comment, ...extra });
        if (path === 'control/edit' && req.method === 'POST') {
            const D = root.GiftoyCashDomain;
            if (s.version !== b.version)
                error('ჩანაწერი შეიცვალა', 409);
            const why = String(b.comment || '').trim();
            if (why.length < 3 || why.length > 4000)
                error('მიუთითეთ შეცვლის მიზეზი');
            ctx.unlocked?.(s);
            const stFrom = stLabel(s);
            const changed = s.closedAt ? D.correctedShift(s, b.patch, { keepDeposit: b.keepDeposit !== false }) : D.editedOpenShift(s, b.patch);
            ctx.unlocked?.(changed);
            const neighbors = [];
            for (const [key, kind] of [['previousHandoverId', 'previous'], ['nextShiftId', 'next']]) {
                if (!s[key]) continue;
                const n = state.shifts.find(x => x.id === s[key] && x.branchId === s.branchId);
                if (!n) continue;
                ctx.unlocked?.(n);
                neighbors.push({ kind, shift: n });
            }
            const attribution = { requestedBy: user.displayName, approvedBy: null, direct: true, at: now() };
            changed.lastCorrection = attribution;
            const touched = [];
            for (const { kind, shift: n } of neighbors) {
                let upd = null;
                if (kind === 'next' && JSON.stringify(s.recoveryRemaining || s.remaining) !== JSON.stringify(changed.recoveryRemaining || changed.remaining)) {
                    upd = { ...n, expected: changed.recoveryRemaining || changed.remaining, adminReview: null };
                    upd.delta = D.handoverDelta(upd);
                    changed.outgoingMismatch = upd.delta?.some(v => v !== 0) || false;
                }
                if (kind === 'previous' && JSON.stringify(s.opening) !== JSON.stringify(changed.opening))
                    upd = { ...n, outgoingMismatch: changed.delta?.some(v => v !== 0) || false, adminReview: null };
                if (upd) {
                    upd.lastCorrection = attribution;
                    upd.version = n.version + 1;
                    state.shifts[state.shifts.findIndex(x => x.id === n.id)] = upd;
                    touched.push(upd);
                    managerEvent(n, 'დაკავშირებული სმენის შედარება განახლდა', structuredClone(n), structuredClone(upd), why, {
                        status: { from: stLabel(n), to: stLabel(upd) },
                        linked: kind === 'next'
                            ? { shiftId: s.id, employeeName: s.employeeName, openedAt: s.openedAt, label: 'წინა სმენის დატოვებული თანხა', from: total(s.recoveryRemaining || s.remaining), to: total(changed.recoveryRemaining || changed.remaining) }
                            : { shiftId: s.id, employeeName: s.employeeName, openedAt: s.openedAt, label: 'შემდეგი სმენის ჩაბარებული თანხა', from: total(s.opening), to: total(changed.opening) } });
                }
            }
            changed.version = s.version + 1;
            state.shifts[state.shifts.findIndex(x => x.id === s.id)] = changed;
            managerEvent(s, 'ველები შესწორდა მენეჯერის მიერ', structuredClone(s), structuredClone(changed), why, { status: { from: stFrom, to: stLabel(changed) } });
            await save();
            return json({ ok: true, shift: changed, updatedNeighbors: touched.map(x => x.id) });
        }
        if (path === 'control/cash-move' && req.method === 'POST') {
            // the same request sent again (lost answer, second tap after a refresh) is one entry, not two
            if (typeof b.requestId === 'string' && (s.operations || []).some(o => o.id === b.requestId && o.manager)) return json({ ok: true, shift: s, replayed: true });
            if (s.version !== b.version)
                error('ჩანაწერი შეიცვალა', 409);
            if (!['addition', 'withdrawal'].includes(b.kind) || !Number.isSafeInteger(b.amount) || b.amount <= 0 || b.amount > 100000000)
                error('თანხა ან მოქმედება არასწორია');
            const why = String(b.comment || '').trim();
            if (why.length < 3)
                error('მიუთითეთ მიზეზი', 400);
            const net = (s.operations || []).reduce((n, o) => n + (o.kind === 'addition' ? o.amount : -o.amount), 0);
            // A take-out cannot exceed what the register could hold during this shift.
            const available = Math.max((total(s.opening) || 0) + (Number.isSafeInteger(s.receipts?.amounts?.cash) ? s.receipts.amounts.cash : 0) + net, total(s.closedAt ? s.closing : s.counted) || 0);
            if (b.kind === 'withdrawal' && b.amount > available)
                error(`გამოსატანი თანხა სალაროში არსებულზე მეტია. მაქსიმუმ ${(available / 100).toFixed(2)} ₾.`);
            const stFrom = stLabel(s);
            const before = { operations: structuredClone(s.operations || []), depositDue: s.depositDue ?? null };
            (s.operations ||= []).push({ id: typeof b.requestId === 'string' && b.requestId.length <= 100 ? b.requestId : uuid(), kind: b.kind, amount: b.amount, comment: text(why), at: now(), by: user.displayName, byId: user.userId, manager: true });
            if (s.receipts?.completedAt && Number.isSafeInteger(s.receipts.amounts?.cash))
                s.depositDue = Math.max(0, s.receipts.amounts.cash + s.operations.reduce((n, o) => n + (o.kind === 'addition' ? o.amount : -o.amount), 0)) / 100;
            s.adminReview = null;
            s.lastCorrection = { requestedBy: user.userId, approvedBy: null, direct: true };
            s.version++;
            managerEvent(s, b.kind === 'addition' ? 'სალაროს შევსება მენეჯერის მიერ' : 'სალაროდან გამოტანა მენეჯერის მიერ', before, { operations: structuredClone(s.operations), depositDue: s.depositDue ?? null }, why, { status: { from: stFrom, to: stLabel(s) } });
            await save();
            return json({ ok: true, shift: s });
        }
        if (path === 'control/cash-move-cancel' && req.method === 'POST') {
            if (s.version !== b.version)
                error('ჩანაწერი შეიცვალა', 409);
            const op = (s.operations || []).find(o => o.id === b.operationId);
            if (!op || !op.manager)
                error('გასაუქმებელი ჩანაწერი ვერ მოიძებნა', 404);
            const why = String(b.comment || '').trim();
            if (why.length < 3)
                error('მიუთითეთ გაუქმების მიზეზი', 400);
            const stFrom = stLabel(s);
            const before = { operations: structuredClone(s.operations), depositDue: s.depositDue ?? null };
            s.operations = s.operations.filter(o => o.id !== op.id);
            if (s.receipts?.completedAt && Number.isSafeInteger(s.receipts.amounts?.cash))
                s.depositDue = Math.max(0, s.receipts.amounts.cash + s.operations.reduce((n, o) => n + (o.kind === 'addition' ? o.amount : -o.amount), 0)) / 100;
            s.adminReview = null;
            s.lastCorrection = { requestedBy: user.userId, approvedBy: null, direct: true };
            s.version++;
            managerEvent(s, op.kind === 'addition' ? 'სალაროს შევსება გაუქმდა' : 'სალაროდან გამოტანა გაუქმდა', before, { operations: structuredClone(s.operations), depositDue: s.depositDue ?? null }, text(why), { status: { from: stFrom, to: stLabel(s) }, cancelled: structuredClone(op) });
            await save();
            return json({ ok: true, shift: s });
        }
        // მენეჯერი ჩეკის ან ჩარიცხვის ქვითრის ფოტოს ამატებს. თანამშრომლის ატვირთული ფოტოები უცვლელი რჩება — მენეჯერს მათი წაშლა არ შეუძლია.
        if (path === 'control/photo-add' && req.method === 'POST') {
            if (s.version !== b.version)
                error('ჩანაწერი შეიცვალა', 409);
            const category = String(b.category || '');
            if (!['cash', 'tbc', 'bog', 'deposit'].includes(category))
                error('ფოტოს კატეგორია არასწორია');
            const r = (s.receipts ||= { amounts: { cash: null, tbc: null, bog: null }, comment: '', photos: [], completedAt: null });
            r.photos ||= [];
            if (r.photos.filter(p => p.category === category && !p.deletedAt).length >= 12)
                error('ერთ კატეგორიაში მაქსიმუმ 12 ფოტო');
            const match = String(b.data || '').match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
            if (!match)
                error('ფოტოს ფორმატი არასწორია');
            const binary = atob(match[2]);
            if (binary.length < 4 || binary.length > 2097152)
                error('ფოტო უნდა იყოს 2 მბ-მდე');
            const jpeg = binary.charCodeAt(0) === 255 && binary.charCodeAt(1) === 216, png = binary.slice(0, 8) === '\x89PNG\r\n\x1a\n', webp = binary.slice(0, 4) === 'RIFF' && binary.slice(8, 12) === 'WEBP';
            if (!(match[1] === 'image/jpeg' ? jpeg : match[1] === 'image/png' ? png : webp))
                error('ფოტოს ბაიტები მითითებულ ფორმატს არ ემთხვევა');
            if (!ctx.env?.BUCKET)
                error('ფოტოების საცავი მიუწვდომელია', 503);
            const stFrom = stLabel(s), fid = uuid(), objectKey = 'manager/' + user.userId + '/' + s.id + '/' + fid;
            await ctx.env.BUCKET.put(objectKey, Uint8Array.from(binary, c => c.charCodeAt(0)), { httpMetadata: { contentType: match[1] } });
            const photo = { id: fid, category, phase: 'receipt-' + category, objectKey, mime: match[1], name: category === 'deposit' ? 'ჩარიცხვის ქვითარი' : 'ჩეკის ფოტო', at: now(), actorId: user.userId, manager: true, by: user.displayName };
            r.photos.push(photo);
            s.adminReview = null;
            s.version++;
            managerEvent(s, category === 'deposit' ? 'მენეჯერმა ჩარიცხვის ქვითრის ფოტო დაამატა' : 'მენეჯერმა ჩეკის ფოტო დაამატა', null, { category, mime: photo.mime }, String(b.comment || '').trim().slice(0, 4000), { status: { from: stFrom, to: stLabel(s) } });
            await save();
            return json({ ok: true, shift: s, fileId: fid });
        }
        if (path === 'control/finish' && req.method === 'POST') {
            if (!s.closedAt)
                error('სმენა ჯერ დახურული არ არის', 409);
            if (!(total(s.withdrawn) > 0))
                error('ჩასარიცხი თანხა არ არის', 409);
            if (s.depositCompletedAt)
                return json({ ok: true, shift: s });
            if (s.version !== b.version)
                error('ჩანაწერი შეიცვალა', 409);
            const before = { depositCompletedAt: null }, stFrom = stLabel(s);
            s.depositCompletedAt = now();
            s.depositCompletedBy = { id: user.userId, name: user.displayName, role: 'manager' };
            s.version++;
            managerEvent(s, 'მენეჯერმა ჩარიცხვის ეტაპი დაასრულა', before, { depositCompletedAt: s.depositCompletedAt }, text(b.comment || 'მიმდინარე საქმე დასრულდა მენეჯერის მიერ'), { status: { from: stFrom, to: stLabel(s) } });
            await save();
            return json({ ok: true, shift: s });
        }
        const c = state.cases.find((x) => x.shiftId === s.id) || null;
        if (path === 'control/shift' && req.method === 'GET') {
            const next = state.shifts.find(x => x.id === s.nextShiftId && x.branchId === s.branchId && x.previousHandoverId === s.id);
            const successor = next ? {id: next.id, name: next.employeeName, opening: total(next.opening)} : null;
            const previous = state.shifts.find(x => x.id === s.previousHandoverId);
            const leftCounts = previous?.branchId === s.branchId ? previous.recoveryRemaining || previous.remaining : null;
            if (ctx.viewer && !state.shifts.some(n => n.branchId === s.branchId && n.id !== s.id && n.openedAt > s.openedAt)) {
                const v = concealedShift(s);
                return json({ leftCounts: null, incoming: root.GiftoyCashDomain.compareHandover(previous, s), outgoing: null, successor: null, floatAlert: null, shift: v, analysis: { ...analyze(v, null), case: null }, case: null,
                    files: v.files.map(({ by, actorId, ...p }) => ({ ...p, name: p.name || 'ფოტო', phase: p.phase || 'arrival', training: !p.objectKey, practiceFile: !!p.objectKey })), events: [], corrections: [], correctionRequests: [], statusHistory: [], pendingRequests: [], viewer: true });
            }
            return json({ leftCounts, incoming: root.GiftoyCashDomain.compareHandover(previous, s), outgoing: root.GiftoyCashDomain.compareHandover(s, next), successor, floatAlert: ctx.viewer ? null : (state.floatAlerts || []).find((r) => r.shiftId === s.id), shift: ctx.viewer ? viewerShift(s) : s, analysis: ctx.viewer ? { ...analyze(s, c), case: null } : analyze(s, c), case: ctx.viewer ? null : c, files: [...(s.receipts?.photos || []), ...(s.files || [])].filter((p) => !p.deletedAt).map(({ by, actorId, ...p }) => ({ ...(ctx.viewer ? {} : { by, actorId }), ...p, name: p.name || 'საცდელი ქვითარი', phase: p.phase || 'receipt-' + p.category, training: !p.objectKey, practiceFile: !!p.objectKey })), events: ctx.viewer ? [] : state.events.filter((e) => e.shift_id === s.id).map(e => ({ ...auditedActor(e, state), source: employeeEvent(e) ? 'employee' : 'manager' })), corrections: ctx.viewer ? [] : ctx.correctionsFor ? ctx.correctionsFor(s.id) : [], correctionRequests: ctx.viewer ? [] : (state.records || []).filter(a => a.kind === 'approval' && a.type === 'correction' && a.shiftId === s.id), statusHistory: ctx.viewer ? [] : state.events.filter((e) => e.shift_id === s.id && e.after?.statusReview).map((e) => e.after.statusReview), pendingRequests: ctx.viewer ? [] : (state.records || []).filter(a => a.kind === 'approval' && a.state === 'pending' && a.shiftId === s.id).map(a => ({ id: a.id, type: a.type, requestedName: a.requestedName, requestedAt: a.requestedAt })), viewer: !!ctx.viewer });
        }
        if (req.method !== 'POST' || !['control/review-status', 'control/case', 'control/verify'].includes(path))
            error('ეს მოქმედება საცდელ რეჟიმში არ არის ჩართული', 400);
        const comment = text(b.comment || 'საცდელი შემოწმება');
        let next = { ...c, shiftId: s.id, id: 'case:' + s.id, kind: 'case', version: (c?.version || 0) + 1, lastComment: comment };
        if (path === 'control/review-status') {
            if (s.version !== b.shiftVersion || (c?.version || 0) !== b.caseVersion)
                error('ჩანაწერი შეიცვალა', 409);
            if (!['accurate', 'issue', 'clarified'].includes(b.status))
                error('სტატუსი არასწორია');
            if (['clarified', 'accurate'].includes(b.status) && !s.closedAt)
                error('ჯერ დაასრულეთ სმენა');
            const priorStatus = analyze(s, c).reviewStatus;
            if (b.status === 'clarified' && priorStatus === 'accurate')
                error('გასწორება შესაძლებელია არასწორი ჩანაწერისთვის');
            if (b.status === 'accurate' && (priorStatus === 'issue' || priorStatus === 'clarified' || inspectStages(s).some(p => p.issues.length)))
                error('აირჩიეთ „გასწორებული“');
            next = { ...next, state: b.status === 'issue' ? 'investigating' : b.status === 'clarified' ? 'clarified' : 'verified', reviewedShiftVersion: s.version, reviewedSignature: reviewSignature(s), statusReview: { from: analyze(s, c).reviewStatus, to: b.status, actor: user.displayName, at: now(), comment } };
        }
        else if (path === 'control/case') {
            if ((c?.version || 0) !== b.version)
                error('ჩანაწერი შეიცვალა', 409);
            if (!['comment', 'investigating'].includes(b.action))
                error('მოქმედება არასწორია');
            next.state = b.action === 'comment' ? (c?.state || 'needs') : 'investigating';
            delete next.statusReview;
        }
        else {
            if (s.version !== b.version)
                error('ჩანაწერი შეიცვალა', 409);
            if (!s.closedAt || inspectStages(s).some(p => p.issues.length))
                error('ჯერ დაასრულეთ სმენა და დააზუსტეთ უზუსტობა');
            s.adminReview = { signature: reviewSignature(s), shiftVersion: s.version, at: now(), actorName: user.displayName };
            next.state = 'verified';
            delete next.statusReview;
        }
        const stBefore = stLabel(s);
        state.cases = state.cases.filter((x) => x.shiftId !== s.id);
        state.cases.push(next);
        managerEvent(s, path === 'control/review-status' ? 'შემოწმების სტატუსი შეიცვალა' : path === 'control/verify' ? 'ჩანაწერი გადამოწმდა' : 'კომენტარი დაემატა', c, next, comment, { status: { from: stBefore, to: stLabel(s) } });
        await save();
        return json(next);
    }
    async function practiceEmployee(ctx, state, save) {
        const { user, url, path, b, req, env } = ctx;
        const json = (value) => ctx.json(value.shift ? { ...value, shift: employeeView(value.shift) } : value);
        const count = (v) => {
            if (!Array.isArray(v) || v.length !== DENOMS.length || v.some(n => !Number.isSafeInteger(n) || n < 0 || n > 100000))
                error('კუპიურების რაოდენობა არასწორია');
            return [...v];
        };
        const memo = (v, limit = 4000) => {
            if (typeof v !== 'string' || v.length > limit)
                error(`კომენტარი მაქსიმუმ ${limit} სიმბოლოა`);
            return v;
        };
        const stOf = (sh) => sh && sh.id && sh.openedAt ? shiftStatus(sh, state.cases.find((x) => x.shiftId === sh.id) || null) : null;
        const log = (s, action, before, after, comment = '', statusFrom = null) => {
            const from = statusFrom || (before && typeof before === 'object' && before.openedAt ? stOf(before) : null), to = stOf(s);
            state.events.push({ id: uuid(), shift_id: s?.id || null, at: now(), actor_name: user.displayName, actor_id: user.userId, source: 'employee', action, before, after: structuredClone(after), comment, ...(from && to && from !== to ? { status: { from, to } } : {}) });
        };
        if (path === 'control/practice/file' && req.method === 'GET') {
            const fid = url.searchParams.get('id'), p = state.shifts.flatMap((s) => [...(s.receipts?.photos || []), ...(s.files || []), ...(s.depositHistory || []).flatMap(entry => entry.photos || [])]).find((p) => p.id === fid);
            if (!p?.objectKey)
                error('ფოტო ვერ მოიძებნა', 404);
            const object = await env.BUCKET?.get(p.objectKey);
            if (!object)
                error('ფოტო ვერ მოიძებნა', 404);
            return new Response(object.body, { headers: { 'Content-Type': p.mime || 'image/jpeg', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } });
        }
        const employeeId = req.method === 'GET' ? url.searchParams.get('employeeId') : b.employeeId, branchId = req.method === 'GET' ? url.searchParams.get('branchId') : b.branchId;
        const employee = state.employees.find((e) => e.id === employeeId && e.status === 'active'), branch = state.branches.find((r) => r.id === branchId);
        if (!employee || !branch || (employee.branch_id !== branch.id && !ctx.away))
            error('აირჩიეთ ამ სალაროს აქტიური თანამშრომელი', 403);
        const all = state.shifts.filter((s) => s.branchId === branch.id).slice().reverse().sort((a, b) => b.openedAt.localeCompare(a.openedAt));
        const occupied = all.find(row => !row.closedAt);
        const simulatedHandover = occupied?.simulation === true && occupied.version === 1 &&
            occupied.flowPhase === 'working' && !occupied.counted && !occupied.operations?.length &&
            !occupied.files?.length && occupied.employeeId !== employee.id ? occupied : null;
        if (path === 'control/practice/state' && req.method === 'GET') {
            const holder = all.find((s) => !s.closedAt), closed = all.find((s) => s.closedAt), pendingDeposits = state.shifts.filter((s) => s.employeeId === employee.id && s.closedAt && total(s.withdrawn) > 0 && !s.depositCompletedAt).map((s) => ({ id: s.id, branchId: s.branchId, branchName: state.branches.find((b) => b.id === s.branchId)?.name || 'სალარო', closedAt: s.closedAt, comment: s.receipts?.depositComment || '', amount: total(s.withdrawn) / 100, version: s.version, receiptId: s.receipts?.photos?.find(p => p.category === 'deposit' && !p.deletedAt)?.id, hasReceipt: !!s.receipts?.photos?.some((p) => p.category === 'deposit' && !p.deletedAt) }));
            // Hand-over witnessed: for ten minutes after the previous person counted and left, the next one may take the cash over without a count.
            const left = holder ? null : all.find((s) => s.closedAt && !s.nextShiftId);
            const quickAccept = left && left === closed && !left.exceptionClosed && Array.isArray(left.recoveryRemaining || left.remaining) && Date.now() - Date.parse(left.closedAt) <= QUICK_ACCEPT_MS
                ? { from: left.employeeName, closedAt: left.closedAt, until: new Date(Date.parse(left.closedAt) + QUICK_ACCEPT_MS).toISOString() } : null;
            return json({ registered: true, training: true, quickAccept, roundingBalance: roundingBalance(state, employee.id), employee, branch, branches: state.branches.filter(row => !row.archived).map(row => ({ id: row.id, name: row.name })), holder: holder ? { id: holder.employeeId, name: holder.employeeName, simulatedHandoverId: simulatedHandover?.id || null } : null, sessions: employeeSessions(all, employee.id), pendingDeposits, lastHandover: null });
        }
        if (path === 'control/practice/open' && req.method === 'POST') {
            if (typeof b.requestId !== 'string' || b.requestId.length > 100 || b.requestId.length < 8)
                error('მოთხოვნის ნომერი არასწორია');
            const replay = state.shifts.find((s) => s.employeeId === employee.id && s.openRequestId === b.requestId);
            if (replay)
                return json({ shift: replay, replayed: true });
            const outgoing = simulatedHandover && simulatedHandover.id === b.simulatedHandoverId ? simulatedHandover : null;
            const ownOpen = state.shifts.find((s) => s !== outgoing && !s.closedAt && s.employeeId === employee.id);
            if (ownOpen)
                error('თქვენ უკვე გაქვთ ღია სალარო (' + (state.branches.find((row) => row.id === ownOpen.branchId)?.name || 'სხვა ობიექტი') + '). ახალს მხოლოდ მისი დასრულების შემდეგ გახსნით.', 409);
            if (state.shifts.some((s) => s !== outgoing && !s.closedAt && s.branchId === branch.id))
                error('სალარო ჯერ არ არის გადაბარებული', 409);
            const openedAt = now();
            const previous = outgoing || all.reduce((latest, row) => {
                if (!row.closedAt || row.nextShiftId || row.closedAt > openedAt) return latest;
                return !latest || row.closedAt > latest.closedAt ? row : latest;
            }, null);
            // a shift closed by the manager leaves no count: the next person simply counts and receives (nothing to compare with)
            if (ctx.unlocked)
                ctx.unlocked({ branchId: branch.id, openedAt });
            let opening = count(b.counts);
            if (outgoing) {
                ctx.unlocked?.(outgoing);
                const balance = count(outgoing.opening);
                Object.assign(outgoing, { closedAt: openedAt, closing: balance, counted: balance, remaining: balance,
                    withdrawn: balance.map(() => 0), flowPhase: 'completed' });
                log(outgoing, 'სიმულაციური სმენის გადაბარება', null, { remaining: balance, incomingEmployeeId: employee.id });
            }
            const expected = previous?.recoveryRemaining || previous?.remaining || null;
            const accepted = b.accept === true;
            if (accepted) {
                if (!previous || previous.exceptionClosed || !expected || Date.parse(openedAt) - Date.parse(previous.closedAt) > QUICK_ACCEPT_MS)
                    error('დათვლის გარეშე ჩაბარების დრო (10 წუთი) გავიდა. დათვალეთ სალარო.', 422);
                opening = [...expected];
            }
            const delta = expected ? opening.map((n, i) => n - expected[i]) : null;
            // A real count is required: at least three denominations, or as many as the previous person left when the register holds fewer.
            const least = Number.isInteger(root.GIFTOY_CONFIG?.minCount) ? root.GIFTOY_CONFIG.minCount : 3;
            const need = Math.min(least, expected ? expected.filter(n => n > 0).length : least);
            const few = !accepted && opening.filter(n => n > 0).length < need;
            const fewConfirmed = few && b.confirmFew === true && opening.some(n => n > 0);
            if (few && !fewConfirmed)
                error('თქვენ სალაროში ხურდა არ დაგითვლიათ. დათვალეთ კუპიურები და მონეტები და შეიყვანეთ რაოდენობები.', 422);
            // A count that differs from what the previous person left is counted once more, only the notes and coins that differ.
            // A second count that matches the previous person was a slip; one that repeats the first stands as counted;
            // one that differs from both is asked again, until two counts in a row agree.
            const prior = Array.isArray(b.recount) && b.recount.length === opening.length ? count(b.recount) : null;
            const differs = expected && !accepted && root.GIFTOY_CONFIG?.recount !== false ? opening.map((n, i) => n !== expected[i]) : [];
            const doubt = differs.flatMap((d, i) => d && !(prior && prior[i] === opening[i]) ? [i] : []);
            if (doubt.length) {
                // every count that did not pass is kept: the manager sees how many times and what was entered
                const tries = previous.recountAttempts ||= [];
                tries.push({ at: openedAt, employeeId: employee.id, counts: opening, differs: doubt });
                if (tries.length > 30) tries.shift();
                await save();
                const refusal = ctx.json({ error: 'დათვლა არ ემთხვევა წინა სმენის დათვლას. გადათვალეთ მონიშნული კუპიურები და მონეტები.', code: 'recount:' + doubt.join(',') }, 422);
                refusal.headers.set('x-cash-keep', '1');
                return refusal;
            }
            const attempts = (previous?.recountAttempts || []).filter(a => a.employeeId === employee.id);
            if (previous?.recountAttempts) delete previous.recountAttempts;
            const recounted = differs.flatMap((d, i) => d ? [i] : []);
            // What a person could not take out for lack of notes stays their own: it is asked of them on their next shift at this
            // register, not of whoever comes next. Counted from that shift as it stands now, so a manager's correction is followed.
            const mine = state.shifts.filter(x => x.employeeId === employee.id && x.branchId === branch.id && x.closedAt).at(-1);
            const left = mine && mine.carryOut > 0 ? dueOf(mine) - total(mine.withdrawn || []) : mine && mine.carryOut === undefined ? (mine.carryIn || 0) : 0;
            const owed = left >= 50 ? left : 0;
            const shift = { id: 'practice-' + uuid(), employeeId: employee.id, employeeName: employee.name, branchId: branch.id, ...(branch.id !== employee.branch_id ? { homeBranchId: employee.branch_id } : {}), openRequestId: b.requestId, openedAt, closedAt: null, opening, expected, delta, ...(accepted ? { acceptedWithoutCount: true } : {}), ...(fewConfirmed ? { fewCountConfirmed: true } : {}), ...(recounted.length ? { recountConfirmed: recounted } : {}), ...(attempts.length ? { recountAttempts: attempts } : {}), ...(owed > 0 ? { carryIn: owed } : {}), shift: b.shift === 'morning' ? 'morning' : 'evening', incomingFloatNotice: previous?.floatAssessment?.deficit ? { critical: !!previous.floatAssessment.critical } : null, previousHandoverId: previous?.id || null, previousEmployee: previous?.employeeName || null, version: 1, flowPhase: 'working', receiptsRequired: true, receipts: { amounts: { cash: null, tbc: null, bog: null }, photos: [], comment: '', completedAt: null }, operations: [], files: [], comments: { arrival: memo(b.comment || '') } };
            if (previous) {
                const before = structuredClone(previous);
                preserveReview(previous);
                previous.nextShiftId = shift.id;
                previous.outgoingVerified = true;
                previous.outgoingMismatch = delta?.some((n) => n !== 0);
                previous.versionBeforeHandover = previous.version;
                previous.version++;
                log(previous, 'შემდეგმა თანამშრომელმა ჩაიბარა', before, previous);
            }
            if (owed > 0) mine.carryForwardedTo = shift.id;
            state.shifts.push(shift);
            log(shift, 'სალარო ჩაიბარა', null, shift, accepted ? ('დათვლის გარეშე ჩაიბარა — პასუხისმგებლობა აიღო' + (shift.comments.arrival ? ' · ' + shift.comments.arrival : '')) : shift.comments.arrival);
            const unit = i => DENOMS[i] >= 100 ? DENOMS[i] / 100 + ' ₾' : DENOMS[i] + ' თეთრი';
            attempts.forEach((a, n) => log(shift, 'ჩაბარებისას გადათვლა', null, a.counts, `ცდა ${n + 1}: არ დაემთხვა ${a.differs.map(unit).join(', ')} · შეიყვანა ${a.differs.map(i => unit(i) + ' × ' + a.counts[i]).join(', ')}`));
            await save();
            return json({ shift });
        }
        const sid = req.method === 'GET' ? url.searchParams.get('id') : b.id || b.shiftId, s = state.shifts.find((s) => s.id === sid && s.employeeId === employee.id && (path === 'control/practice/deposit' || s.branchId === branch.id));
        if (!s)
            error('სმენა ვერ მოიძებნა', 404);
        if (!s.closedAt && !s.receipts && s.simulation) {
            s.receipts = { amounts: { cash: null, tbc: null, bog: null }, photos: [], comment: '', completedAt: null };
        }
        if (path === 'control/practice/receipts' && req.method === 'GET') {
            if (s.closedAt)
                error('სმენა დასრულებულია', 403);
            return json({ shift: s });
        }
        if (req.method !== 'POST')
            error('მოქმედება ვერ მოიძებნა', 404);
        if (path === 'control/practice/close' && s.closedAt && b.requestId && s.closeRequestId === b.requestId)
            return json({ shift: s, replayed: true });
        if (s.closedAt && path !== 'control/practice/deposit')
            error('დასრულებული სმენა არ იცვლება', 409);
        if (b.action === 'photo' && s.receipts.photos.some((p) => p.id === b.uploadId))
            return json({ shift: s, replayed: true });
        if (path === 'control/practice/operation') {
            const old = s.operations?.find((o) => o.id === b.requestId);
            if (old) {
                if (old.kind !== b.kind || old.amount !== b.amount || old.comment !== text(b.comment))
                    error('ამ ნომრით სხვა ოპერაცია უკვე არსებობს', 409);
                return json({ shift: s, replayed: true });
            }
        }
        if (path === 'control/practice/receipts' && employeeStageGuard(s, b))
            return json({ shift: s, replayed: true });
        if (path === 'control/practice/operation' && s.counted)
            error('დათვლა უკვე გაგზავნილია. მიმართეთ ადმინისტრატორს.', 409);
        if (path === 'control/practice/deposit' && s.closedAt && (b.action === 'complete' ? s.depositCompletedAt : s.receipts?.photos?.some((p) => p.id === b.uploadId && p.category === 'deposit' && !p.deletedAt)))
            return json({ ok: true, shift: s, replayed: true });
        // Linking a successor changes the shift version but cannot change the prior employee's deposit.
        const successorOnly = path === 'control/practice/deposit' && s.nextShiftId && s.version === b.version + 1 &&
            (b.version === s.versionBeforeHandover || (s.versionBeforeHandover == null && state.events.some(event =>
                event.shift_id === s.id && event.action === 'შემდეგმა თანამშრომელმა ჩაიბარა' &&
                event.before?.version === b.version && event.after?.version === s.version && event.after?.nextShiftId === s.nextShiftId)));
        if (path !== 'control/practice/upload' && s.version !== b.version && !successorOnly)
            error('ჩანაწერი ამასობაში შეიცვალა და მონაცემები განახლდა. გთხოვთ, დააჭიროთ ხელახლა.', 409);
        if (ctx.unlocked)
            ctx.unlocked(s);
        const before = structuredClone(s), r = s.receipts, keys = ['cash', 'tbc', 'bog'], photo = (k) => r.photos.some((p) => p.category === k && !p.deletedAt);
        const receiptsReady = () => keys.every(k => (k !== 'cash' && r.amounts[k] == null) ||
            (Number.isSafeInteger(r.amounts[k]) && r.amounts[k] >= 0));
        let action = '', fileId = null;
        const upload = async (category, phase) => {
            const receipt = phase.startsWith('receipt-'), fid = receipt ? b.uploadId : uuid();
            if (!/^[a-zA-Z0-9-]{12,80}$/.test(fid))
                error('ფოტოს ნომერი არასწორია');
            const match = String(b.data || '').match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
            if (!match || receipt && match[1] !== 'image/jpeg')
                error('ფოტოს ფორმატი არასწორია');
            const binary = atob(match[2]);
            if (binary.length < 4 || binary.length > 2097152)
                error('ფოტო უნდა იყოს 2 მბ-მდე');
            const jpeg = binary.charCodeAt(0) === 255 && binary.charCodeAt(1) === 216;
            const png = binary.slice(0, 8) === '\x89PNG\r\n\x1a\n';
            const webp = binary.slice(0, 4) === 'RIFF' && binary.slice(8, 12) === 'WEBP';
            if (!(match[1] === 'image/jpeg' ? jpeg : match[1] === 'image/png' ? png : webp))
                error('ფოტოს ბაიტები მითითებულ ფორმატს არ ემთხვევა');
            if (!env.BUCKET)
                error('ფოტოების საცავი მიუწვდომელია', 503);
            const objectKey = 'practice/' + user.userId + '/' + s.id + '/' + fid;
            await env.BUCKET.put(objectKey, Uint8Array.from(binary, c => c.charCodeAt(0)), { httpMetadata: { contentType: match[1] } });
            return { id: fid, category, phase, objectKey, mime: match[1], name: receipt ? 'ჩეკის ფოტო' : String(b.name || 'ფოტო').slice(0, 150), at: now(), actorId: user.userId };
        };
        if (path === 'control/practice/deposit' && req.method === 'POST') {
            if (!s.closedAt || total(s.withdrawn) <= 0)
                error('ჩარიცხვის ქვითარი ვერ მოიძებნა');
            if (b.action === 'remove') {
                const receipt = s.receipts?.photos?.find(p => p.id === b.fileId && p.category === 'deposit' && !p.deletedAt);
                if (!receipt || s.depositCompletedAt) error('ქვითრის შეცვლა შეუძლებელია', 409);
                receipt.deletedAt = now();
                s.version++;
                log(s, 'ჩარიცხვის ქვითრის ფოტო მოიხსნა', null, receipt.id);
                await save();
                return json({ok:true, shift:s});
            }
            if (b.action === 'complete') {
                if (s.depositCompletedAt)
                    return json({ ok: true, shift: s });
                const stFrom = stOf(s);
                // Without the receipt photo the deposit is finished only knowingly: the person says why there is no photo.
                const hasPhoto = s.receipts?.photos?.some((p) => p.category === 'deposit' && !p.deletedAt);
                const reason = typeof b.noPhotoReason === 'string' ? memo(b.noPhotoReason).trim() : '';
                if (!hasPhoto && reason.length < 3 && root.GIFTOY_CONFIG?.depositReason !== false)
                    throw Object.assign(new Error('ქვითრის ფოტო არ არის ატვირთული. ატვირთეთ ფოტო ან მიუთითეთ, რატომ ვერ ტვირთავთ.'), { status: 422, code: 'deposit-photo' });
                if (typeof b.comment === 'string') s.receipts.depositComment = memo(b.comment);
                if (!hasPhoto && reason) {
                    s.receipts.depositNoPhotoReason = reason;
                    s.receipts.depositComment = memo('ფოტოს გარეშე: ' + reason + (s.receipts.depositComment ? ' · ' + s.receipts.depositComment : ''));
                }
                s.depositCompletedAt = now();
                s.version++;
                log(s, 'ჩარიცხვის დასრულება', null, s.depositCompletedAt, s.receipts.depositComment || '', stFrom);
                await save();
                return json({ ok: true, shift: s });
            }
            if (s.receipts?.photos?.some((p) => p.category === 'deposit' && !p.deletedAt))
                error('ქვითარი უკვე ატვირთულია');
            if (!/^[a-zA-Z0-9-]{12,80}$/.test(b.uploadId))
                error('ფოტოს ნომერი არასწორია');
            if (s.depositHistory?.some(entry => entry.photos?.some(p => p.id === b.uploadId)))
                error('ეს ქვითარი წინა თანხას ეკუთვნის. თავიდან აირჩიეთ ფოტო.', 409);
            const p = await upload('deposit', 'receipt-deposit');
            (s.receipts.photos ||= []).push(p);
            s.version++;
            log(s, 'დასრულებული სმენის ჩარიცხვის ქვითარი აიტვირთა', null, p);
            await save();
            return json({ ok: true, shift: s });
        }
        if (path === 'control/practice/close') {
            if (!receiptsReady() || !r.completedAt)
                error('ჯერ დაასრულეთ ჩეკების დაფიქსირება');
            const closing = count(b.counts), withdrawn = count(b.withdrawn);
            if (JSON.stringify(closing) !== JSON.stringify(s.counted) || JSON.stringify(withdrawn) !== JSON.stringify(s.withdrawnSelection))
                error('დათვლა ან გასატანი თანხა შეიცვალა — გაიარეთ ეტაპები ხელახლა');
            const remaining = closing.map((n, i) => Math.max(0, n - withdrawn[i]));
            const assessment = assessFloat(remaining, (state.floatPolicies || []).find((r) => r.branchId === s.branchId)?.policy);
            s.floatAssessment = assessment;
            Object.assign(s, { closing, withdrawn, remaining, closedAt: now(), flowPhase: 'completed', closeRequestId: b.requestId });
            s.comments ||= {};
            s.comments.departure = b.departureComment === undefined ? memo(b.comment || '') : memo(b.departureComment, 2000);
            if (b.withdrawalComment !== undefined) s.comments.withdraw = memo(b.withdrawalComment, 2000);
            action = 'სალარო გადააბარა';
        }
        else if (path === 'control/practice/upload') {
            if (!['arrival', 'departure', 'withdraw'].includes(b.phase))
                error('ეტაპი არასწორია');
            const p = await upload('', b.phase);
            (s.files ||= []).push(p);
            fileId = p.id;
            action = 'ფოტო დაემატა';
        }
        else if (path === 'control/practice/operation') {
            if (!['addition', 'refund', 'expense', 'withdrawal'].includes(b.kind) || !Number.isSafeInteger(b.amount) || b.amount <= 0 || b.amount > 100000000 || typeof b.requestId !== 'string' || b.requestId.length > 100)
                error('ოპერაცია არასწორია');
            let p = null;
            if (b.photo) {
                b.data = b.photo.data;
                b.uploadId = uuid();
                p = await upload('expense', 'receipt-expense');
                p.phase = 'operation-' + b.kind;
                (s.files ||= []).push(p);
            }
            (s.operations ||= []).push({ id: b.requestId, kind: b.kind, amount: b.amount, comment: text(b.comment), at: now(), ...(p ? { photoId: p.id } : {}) });
            action = 'სალაროს ოპერაცია დაემატა';
        }
        else if (path === 'control/practice/receipts') {
            const category = String(b.category || '');
            action = 'საცდელი სმენის მონაცემები შენახულია';
            switch (b.action) {
                case 'count': {
                    // The closing count cannot be skipped: it has to reach at least what this person received at the opening
                    // (less what was officially taken out, returned or spent during the shift).
                    const least = total(s.opening) - (s.operations || []).reduce((n, o) => n + (o.kind === 'addition' ? 0 : o.amount), 0);
                    if (!s.simulation && total(count(b.counts)) < least && b.confirmShort === true) s.shortCountConfirmed = true;
                    else if (!s.simulation && total(count(b.counts)) < least)
                        error('დათვლილი თანხა ნაკლებია იმაზე, რაც სმენის დაწყებისას ჩაიბარეთ. გადათვალეთ სალარო და შეიყვანეთ სრული თანხა.', 422);
                }
                    s.counted = count(b.counts);
                    s.depositRequired = true;
                    s.depositCompletedAt = null;
                    r.completedAt = null;
                    s.flowPhase = 'receipts';
                    action = 'სალაროს დათვლა შენახულია';
                    break;
                case 'amount':
                    if (!keys.includes(category) || !(b.value === null || Number.isSafeInteger(b.value) && b.value >= 0 && b.value <= 100000000))
                        error('შეიყვანეთ სწორი თანხა');
                    if (!s.counted)
                        error('ჯერ შეინახეთ დათვლა');
                    r.amounts[category] = b.value;
                    r.completedAt = null;
                    s.flowPhase = 'receipts';
                    action = 'ჩეკის თანხა შეიცვალა';
                    break;
                case 'comment':
                    r.comment = memo(b.comment);
                    action = 'ჩეკის კომენტარი შეიცვალა';
                    break;
                case 'deposit-comment':
                    r.depositComment = memo(b.comment);
                    action = 'ჩარიცხვის კომენტარი შეიცვალა';
                    break;
                case 'no-photo':
                    if (![...keys, 'deposit'].includes(category) || typeof b.active !== 'boolean')
                        error('ფოტოს სტატუსი არასწორია');
                    if (category === 'deposit' && !s.withdrawnSelection)
                        error('ჯერ შეარჩიეთ გასატანი თანხა');
                    (r.noPhoto ||= {})[category] = { active: b.active, at: now() };
                    if (category === 'deposit') {
                        s.depositCompletedAt = null;
                        s.flowPhase = 'deposit';
                    }
                    else {
                        r.completedAt = null;
                        s.flowPhase = 'receipts';
                    }
                    action = 'ფოტოს არქონის სტატუსი შეიცვალა';
                    break;
                case 'photo': {
                    if (![...keys, 'deposit'].includes(category) || !s.counted || category === 'deposit' && !s.withdrawnSelection)
                        error('ფოტოს ეტაპი არასწორია');
                    if (r.photos.filter((p) => p.category === category && !p.deletedAt).length >= 12 && !b.replaceId)
                        error('ერთ კატეგორიაში მაქსიმუმ 12 ფოტო');
                    const old = b.replaceId ? r.photos.find((p) => p.id === b.replaceId && p.category === category && !p.deletedAt && !p.manager) : null;
                    if (b.replaceId && !old)
                        error('შესაცვლელი ფოტო ვერ მოიძებნა');
                    const p = await upload(category, 'receipt-' + category);
                    if (old) {
                        old.deletedAt = now();
                        old.replacedBy = p.id;
                    }
                    r.photos.push(p);
                    if (r.noPhoto?.[category])
                        r.noPhoto[category].active = false;
                    if (category === 'deposit')
                        s.depositCompletedAt = null;
                    else
                        r.completedAt = null;
                    action = 'ჩეკის ფოტო დაემატა';
                    break;
                }
                case 'delete': {
                    const p = r.photos.find((p) => p.id === b.fileId && !p.deletedAt);
                    if (!p)
                        error('ფოტო ვერ მოიძებნა');
                    if (p.manager)
                        error('მენეჯერის დამატებული ფოტო თანამშრომელს ვერ წაშლის', 403);
                    p.deletedAt = now();
                    if (p.category === 'deposit')
                        s.depositCompletedAt = null;
                    else
                        r.completedAt = null;
                    action = 'ჩეკის ფოტო წაიშალა';
                    break;
                }
                case 'continue': {
                    if (!s.counted || !receiptsReady())
                        error('შეავსეთ ნაღდი გაყიდვების თანხა.');
                    // The count and the cash sales must explain each other: what was received at the opening, plus the cash sales,
                    // plus or minus the register operations, is what should be in the register. A difference that the shift would be
                    // marked for (the same rule the manager's page uses: 1 ₾ or more short, or more than 9 ₾ over) is put before
                    // the person: they check what they wrote and correct it, or confirm that it is written right. A smaller one passes.
                    // Every state that did not pass is kept for the manager; the amount of the difference is not told to the person.
                    if (!s.simulation && root.GIFTOY_CONFIG?.closingCheck !== false && total(s.opening) !== null) {
                        const moved = (s.operations || []).reduce((n, o) => n + (o.kind === 'addition' ? o.amount : -o.amount), 0);
                        const off = total(s.counted) - (total(s.opening) + r.amounts.cash + moved);
                        const tries = s.closingChecks || [], last = tries[tries.length - 1];
                        const same = !!last && last.cash === r.amounts.cash && last.counts.length === s.counted.length && last.counts.every((n, i) => n === s.counted[i]);
                        const unit = i => DENOMS[i] >= 100 ? DENOMS[i] / 100 + ' ₾' : DENOMS[i] + ' თეთრი';
                        // what was changed since the state that was shown last
                        const fixed = () => !last || same ? '' : [...s.counted.flatMap((n, i) => n !== last.counts[i] ? [`${unit(i)}: ${last.counts[i]} → ${n} ცალი`] : []),
                            ...(last.cash !== r.amounts.cash ? [`ნაღდი გაყიდვები: ${(last.cash / 100).toFixed(2)} → ${(r.amounts.cash / 100).toFixed(2)} ₾`] : [])].join(', ');
                        const wrong = root.GiftoyCashDomain.salesDifferenceIssue(off), tail = off === 0 ? 'დაემთხვა' : 'სხვაობა დასაშვებ ზღვარშია';
                        if (wrong && !(same && b.verified === true)) {
                            if (!same) {
                                const note = fixed();
                                delete s.closingSettled;
                                tries.push({ at: now(), counts: [...s.counted], cash: r.amounts.cash, off });   // off: the difference as it stood then, for the manager only
                                if (tries.length > 30) tries.shift();
                                s.closingChecks = tries;
                                log(s, 'დახურვისას გადამოწმება', null, { counts: s.counted, cash: r.amounts.cash }, `ცდა ${tries.length}: ${note ? 'შეასწორა ' + note + ' · ' : ''}დათვლილი ${(total(s.counted) / 100).toFixed(2)} ₾ · ნაღდი გაყიდვები ${(r.amounts.cash / 100).toFixed(2)} ₾ — არ დაემთხვა`);
                                await save();
                            }
                            const refusal = ctx.json({ error: 'დათვლილი ფული და ნაღდი გაყიდვების თანხა ერთმანეთს არ ემთხვევა. გადაამოწმეთ ჩაწერილი.', code: 'closing-check' }, 422);
                            refusal.headers.set('x-cash-keep', '1');
                            return refusal;
                        }
                        if (wrong) s.closingConfirmed = true; else delete s.closingConfirmed;
                        if (tries.length && !s.closingSettled) {
                            // what finally passed; "unchanged" with no difference left: a register operation recorded meanwhile explained it
                            s.closingSettled = { at: now(), counts: [...s.counted], cash: r.amounts.cash, off, ...(same ? { unchanged: true } : {}) };
                            log(s, 'დახურვისას გადამოწმება', null, { counts: s.counted, cash: r.amounts.cash }, wrong ? 'უცვლელად დაადასტურა, რომ სწორად წერია — სხვაობა რჩება' : same ? `ჩაწერილი უცვლელია — სალაროს ოპერაციის დაფიქსირების შემდეგ ${tail}` : `შეასწორა ${fixed()} — ${tail}`);
                        }
                    }
                    r.completedAt = now();
                    s.flowPhase = 'withdraw';
                    s.depositDue = Math.max(0, r.amounts.cash + (s.operations || []).reduce((n, o) => n + (o.kind === 'addition' ? o.amount : -o.amount), 0)) / 100;
                    action = 'ჩეკების დაფიქსირება დასრულდა';
                    break;
                }
                case 'revise-withdrawal':
                    resetWithdrawal(s);
                    action = 'გასატანი ნომინალების ჩასწორება';
                    break;
                case 'withdrawal': {
                    if (!s.counted || !r.completedAt)
                        error('ჯერ დაასრულეთ ჩეკების ეტაპი');
                    const withdrawn = count(b.withdrawn);
                    if (!s.simulation) {
                        // Nothing can be taken that was not counted, and the step cannot be passed without taking what is due.
                        if (withdrawn.some((n, i) => n > (s.counted[i] || 0)))
                            error('ასაღებად მითითებულია იმაზე მეტი კუპიურა ან მონეტა, ვიდრე სალაროში დათვალეთ. შეასწორეთ რაოდენობა.', 422);
                        const due = dueOf(s);
                        // the rounding follows the person's own running total (see roundTarget); what was named is kept with the shift
                        const balance = roundingBalance(state, s.employeeId, s.id), least = bestWithdrawal(s.counted, due, balance);
                        Object.assign(s, { roundingDue: due, roundingBase: balance, recommendedWithdrawal: least });
                        // The register did not hold the notes for the whole amount and the person took what was named:
                        // the rest stays in the register and the next shift is asked to take it out.
                        const short = due - total(withdrawn);
                        s.carryOut = total(withdrawn) === least && short >= 50 ? short : 0;
                        if (total(withdrawn) < least && b.confirmLess === true) s.lessWithdrawalConfirmed = true;
                        else if (total(withdrawn) < least)
                            error('ასაღები თანხა სრულად არ არის შეყვანილი. ჩასარიცხად უნდა აიღოთ მინიმუმ ' + (least / 100).toFixed(2) + ' ₾.', 422);
                    }
                    s.withdrawnSelection = withdrawn;
                    s.depositRequired = true;
                    s.depositCompletedAt = null;
                    s.flowPhase = 'deposit';
                    action = 'გასატანი კუპიურები შენახულია';
                    break;
                }
                case 'deposit-complete':
                    if (!Array.isArray(s.withdrawnSelection))
                        error('ჯერ შეარჩიეთ გასატანი თანხა');
                    s.depositCompletedAt = now();
                    action = photo('deposit') ? 'ჩარიცხვის ეტაპი დასრულდა' : 'ჩარიცხვის ეტაპი დასრულდა ფოტოს გარეშე';
                    break;
                default: error('უცნობი მოქმედება');
            }
        }
        else
            error('უცნობი მოქმედება', 404);
        s.version++;
        log(s, action, before, s);
        await save();
        return json({ shift: s, ...(fileId ? { id: fileId } : {}) });
    }
    root.GiftoyCashWorkflow = { trainingSeed, topUpTraining, controls, practiceEmployee, employeeEvent };
})(globalThis);
