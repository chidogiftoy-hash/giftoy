/* Cash transport and local reference-data demo.
 * API mode: forwards the original /api routes to your backend.
 * Demo mode: one browser's editable localStorage. NOT secure authentication,
 * immutable audit, reliable backup, cross-user storage, bank/SMS integration.
 */
(function (root) {
    'use strict';
    const config = root.GIFTOY_CONFIG || { mode: 'demo', apiBase: '' };
    const nativeFetch = root.fetch.bind(root);
    const D = root.GiftoyCashDomain;
    const W = root.GiftoyCashWorkflow;
    const KEY = 'giftoy-vanilla-cash-v1';
    const now = () => new Date().toISOString();
    const uuid = () => crypto.randomUUID();
    const copy = value => JSON.parse(JSON.stringify(value));
    const fail = (message, status = 400) => { throw Object.assign(new Error(message), { status }); };
    const text = (value, min = 3, max = 4000) => {
        const result = String(value || '').trim();
        if (result.length < min || result.length > max)
            fail(`განმარტება უნდა შეიცავდეს ${min}–${max} სიმბოლოს`);
        return result;
    };
    const json = (value, status = 200) => new Response(JSON.stringify(value), {
        status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
    });
    const context = () => root.GiftoyShared?.getContext() || {
        employeeId: new URLSearchParams(location.search).get('employee') || 'employee',
        role: new URLSearchParams(location.search).get('role') || 'employee'
    };
    function directory() {
        if (root.GiftoyShared)
            return root.GiftoyShared.getDirectory();
        return { branches: [{ id: 'tbilisi', name: 'თბილისი' }, { id: 'batumi', name: 'ბათუმი' }, { id: 'warehouse', name: 'საწყობი' }],
            employees: [1, 2, 3].map((n, i) => ({ id: i ? 'employee' + n : 'employee', name: ['ანა', 'ნიკა', 'მარიამი'][i] + ' · დემო', branchId: 'tbilisi', role: 'employee', status: 'active' })) };
    }
    function cashDirectory(value) {
        if (root.ChidoCashDemo) {
            const allowed = new Set(root.ChidoCashDemo.employees.map(person => person.id));
            const knownBranches = new Set(root.ChidoCashDemo.branches.map(branch => branch.id));
            value = { branches: value.branches.filter(branch => knownBranches.has(branch.id) || branch.id.startsWith('chido-local-')), employees: value.employees.filter(person => allowed.has(person.id)) };
        }
        return { branches: value.branches.map(b => ({ ...b })), employees: value.employees.map(e => ({
                ...e, branch_id: e.branchId || e.branch_id || '', role: e.role || 'employee', status: e.status || 'active',
                email: e.email || '', access_version: e.access_version || e.version || 1
            })) };
    }
    function fresh() {
        const dir = cashDirectory(directory());
        return { version: 1, main: { ...dir, shifts: [], cases: [], records: [], events: [], damaged: [], objects: {}, createdAt: now() }, practice: null };
    }
    function read() {
        const raw = localStorage.getItem(KEY);
        if (!raw && !root.populateChidoHistory) return fresh();
        let value;
        try {
            value = raw ? JSON.parse(raw) : fresh();
        }
        catch {
            fail('სალაროს დემოს მონაცემები დაზიანებულია. ორიგინალი არ გადაიწერება; შეინახეთ ასლი და მიმართეთ პროგრამისტს.', 409);
        }
        if (value.version !== 1 || !Array.isArray(value.main?.shifts) || !Array.isArray(value.main?.employees))
            fail('სალაროს დემოს ფორმატი არასწორია. მონაცემები არ გადაიწერება.', 409);
        if (root.ChidoCashDemo && root.populateChidoHistory && (value.main.chidoHistory || 0) < 2) {
            root.populateChidoHistory(value.main, cashDirectory(directory()));
            write(value, value.revision || 0);
        }
        return value;
    }
    function serializedWrite(store, baseRevision) {
        const current = localStorage.getItem(KEY);
        let revision = 0;
        try {
            revision = current ? JSON.parse(current).revision || 0 : 0;
        }
        catch {
            fail('დემოს მონაცემები დაზიანებულია', 409);
        }
        if (revision !== baseRevision)
            fail('ჩანაწერი სხვა ფანჯარაში შეიცვალა. განაახლეთ გვერდი.', 409);
        purgeLocalPhotos(store.main);
        purgeLocalPhotos(store.practice);
        store.revision = revision + 1;
        return JSON.stringify(store);
    }
    function write(store, baseRevision) {
        const serialized = serializedWrite(store, baseRevision);
        try {
            localStorage.setItem(KEY, serialized);
        }
        catch {
            fail('ბრაუზერის საცავი სავსეა ან დაბლოკილია. ცვლილება არ შენახულა; შეამცირეთ ფოტოები ან მიაერთეთ backend.', 507);
        }
    }
    function stateActor(state) {
        const c = context();
        const selected = state.employees.find(e => e.id === c.employeeId);
        if (c.chido) return { selected, user: { userId: c.employeeId, displayName: selected?.name || 'თანამშრომელი', owner: c.owner } };
        // A separate demo reviewer lets developers exercise two-person UI; it proves no identity.
        const reviewer = sessionStorage.getItem('giftoy-vanilla-cash-reviewer') === 'second';
        const management = /admin\.html$/.test(location.pathname) || ['owner', 'admin', 'manager', 'reviewer'].includes(c.role);
        return { selected, user: management ? { userId: reviewer ? 'demo-reviewer' : 'demo-manager', displayName: reviewer ? 'მეორე განმხილველი · დემო' : 'ადმინისტრატორი · დემო' } : { userId: selected?.id || 'employee', displayName: selected?.name || 'თანამშრომელი · დემო' } };
    }
    function putRecord(state, record) {
        const list = record.kind === 'case' ? state.cases : (state.records ||= []);
        const old = list.find(r => r.id === record.id);
        Object.assign(record, { version: (old?.version || 0) + 1, updatedAt: now() });
        const index = list.findIndex(r => r.id === record.id);
        if (index >= 0)
            list[index] = record;
        else
            list.push(record);
        return record;
    }
    const allRecords = state => [...state.cases, ...(state.records || [])];
    const record = (state, id) => allRecords(state).find(r => r.id === id);
    function unlocked(state, s) {
        const p = record(state, 'period:' + s.branchId + ':' + D.localDate(s.openedAt).slice(0, 7));
        if (p?.closed)
            fail('ეს თვე დახურულია. საჭიროა ხელახლა გახსნის დადასტურება.', 409);
    }
    function audit(state, user, shiftId, action, before, after, comment = '', extra = {}) {
        state.events.push({ id: uuid(), shift_id: shiftId || null, at: now(), actor_id: user.userId,
            actor_name: user.displayName, action, before: before == null ? null : copy(before), after: after == null ? null : copy(after), comment, ...extra });
    }
    // With a single manager account there is nobody to give the second confirmation.
    // The local demo has exactly one manager (its reviewer switch was removed), so it follows the same rule.
    function soleManager(state, user) {
        const c = context();
        if (!c.chido) return true;
        return c.role === 'manager' && !state.employees.some(e => e.id !== user.userId && ['manager', 'admin', 'reviewer'].includes(e.role) && e.status === 'active' && !e.archived);
    }
    function correctionsFor(state, id) {
        return state.events.filter(e => e.shift_id === id && ['ველები შესწორდა ორი დასტურით', 'ველები შესწორდა მენეჯერის მიერ', 'დაკავშირებული სმენის შედარება განახლდა'].includes(e.action)).map(e => ({
            id: e.id, at: e.at, actor: e.actor_name, requestedBy: e.after?.lastCorrection?.requestedBy || e.actor_name,
            comment: e.comment, before: e.before, after: e.after,
            beforeIssues: D.inspectStages(e.before).flatMap(p => p.issues), afterIssues: D.inspectStages(e.after).flatMap(p => p.issues),
            beforeCash: D.analyze(e.before).cashDelta, afterCash: D.analyze(e.after).cashDelta,
            beforeHandover: D.total(D.handoverDelta(e.before)), afterHandover: D.total(D.handoverDelta(e.after))
        }));
    }
    function correctionContext(state, s, patch) {
        const next = D.correctedShift(s, patch), neighbors = [];
        unlocked(state, s);
        unlocked(state, next);
        unlocked(state, { ...next, openedAt: next.closedAt });
        for (const [key, kind] of [['previousHandoverId', 'previous'], ['nextShiftId', 'next']]) {
            if (!s[key])
                continue;
            const neighbor = state.shifts.find(x => x.id === s[key] && x.branchId === s.branchId);
            if (!neighbor)
                fail('სმენების კავშირი არასწორია');
            unlocked(state, neighbor);
            if (kind === 'previous' && Date.parse(neighbor.closedAt) > Date.parse(next.openedAt) || kind === 'next' && Date.parse(next.closedAt) > Date.parse(neighbor.openedAt))
                fail('თარიღი მეზობელ სმენას გადაფარავს');
            neighbors.push({ kind, shift: neighbor });
        }
        return { next, neighbors };
    }
    function replaceShift(state, old, next, user, action, comment) {
        next.version = old.version + 1;
        state.shifts[state.shifts.findIndex(s => s.id === old.id)] = next;
        const c = state.cases.find(x => x.shiftId === old.id) || null, from = D.shiftStatus(old, c), to = D.shiftStatus(next, c);
        audit(state, user, old.id, action, old, next, comment, from !== to ? { status: { from, to } } : {});
    }
    async function management(ctx, state, save) {
        const { path, b, req, url, user } = ctx;
        const getShift = id => { const s = state.shifts.find(x => x.id === id); if (!s)
            fail('სმენა ვერ მოიძებნა', 404); return s; };
        if (path === 'control/profile') {
            const active = context(), employee = stateActor(state).selected;
            return json({ employee, owner: !active.chido || active.owner, manager: !active.chido || active.role === 'manager', branches: state.branches });
        }
        if (path === 'control/register') {
            const e = stateActor(state).selected;
            if (!e)
                fail('თანამშრომელი ვერ მოიძებნა');
            if (!state.branches.some(x => x.id === b.branchId))
                fail('აირჩიეთ ობიექტი');
            if (e.status === 'active' && e.branch_id && e.branch_id !== b.branchId)
                fail('ობიექტის შეცვლა ადმინმა უნდა დაადასტუროს');
            const before = copy(e);
            Object.assign(e, { name: text(b.name, 2, 100), requested_branch_id: b.branchId, access_version: e.access_version + 1 });
            audit(state, user, null, 'რეგისტრაციის მონაცემები შეივსო', before, e);
            await save();
            return json({ ok: true });
        }
        // The original employee history endpoints are deliberately disabled, not silently invented.
        if (['control/history', 'control/my-shift', 'control/explanation'].includes(path))
            fail('თანამშრომლის გვერდზე ხელმისაწვდომია მხოლოდ მონაცემების გაგზავნა; ისტორია ადმინისტრატორის პანელშია.', 403);
        if (path === 'control/propose' && req.method === 'POST') {
            const type = b.type, comment = type === 'exception' && !String(b.comment || '').trim() ? 'მენეჯერმა დახურა სმენა' : text(b.comment);
            if (!['resolve', 'adjustment', 'exception', 'recovery', 'reopen', 'correction'].includes(type))
                fail('ცვლილების ტიპი არასწორია');
            let branchId = b.branchId, target, s = null, correction = null;
            if (type === 'reopen') {
                if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(b.month))
                    fail('აირჩიეთ სწორი თვე');
                target = record(state, 'period:' + branchId + ':' + b.month);
                if (!target?.closed)
                    fail('თვე არ არის დახურული');
            }
            else {
                s = getShift(b.shiftId);
                branchId = s.branchId;
                unlocked(state, s);
                target = record(state, 'case:' + s.id);
                if (type === 'exception' && s.closedAt)
                    fail('სმენა უკვე დასრულებულია');
                if (type === 'adjustment' && !s.closedAt)
                    fail('შესწორება გამოიყენეთ დასრულებულ სმენაზე');
            }
            if (!['counting', 'technical', 'documents', 'unexplained', 'other'].includes(b.outcome || 'other'))
                fail('აირჩიეთ განხილვის შედეგი');
            if (type === 'adjustment' && (!Number.isSafeInteger(b.amount) || !b.amount || Math.abs(b.amount) > 100000000))
                fail('შესწორების თანხა არასწორია');
            if (type === 'recovery' && (!s.exceptionClosed || !Array.isArray(b.counts) || b.counts.length !== 14 || b.counts.some(n => !Number.isSafeInteger(n) || n < 0 || n > 100000)))
                fail('ნაშთის აღდგენას სჭირდება გამონაკლისით დახურული სმენა და 14 ნომინალი');
            if (type === 'correction') {
                if (s.version !== b.shiftVersion)
                    fail('სმენა შეიცვალა', 409);
                const result = correctionContext(state, s, b.patch);
                correction = { patch: b.patch, before: copy(s), after: result.next, neighbors: result.neighbors.map(n => ({ id: n.shift.id, version: n.shift.version })) };
            }
            const approval = putRecord(state, { id: 'approval:' + uuid(), kind: 'approval', branchId, type, correction,
                counts: type === 'recovery' ? b.counts : null, shiftId: s?.id || null, month: type === 'reopen' ? b.month : null,
                amount: type === 'adjustment' ? b.amount : 0, outcome: b.outcome || 'other', comment, state: 'pending',
                requestedBy: user.userId, requestedName: user.displayName, targetVersion: target?.version || 0,
                shiftVersion: s?.version || null, requestedAt: now() });
            audit(state, user, s?.id, 'მეორე დასტურის მოთხოვნა', null, approval, comment);
            // A sole manager cannot wait for a second confirmation that nobody can give.
            // Closing an open shift is the manager's own call at any time: it is applied at once, with the manager's name in the history.
            if (type === 'exception')
                return management({ ...ctx, direct: true, path: 'control/decide', b: { id: approval.id, version: approval.version, decision: 'approved', comment: 'მენეჯერმა დახურა სმენა' } }, state, save);
            if (type !== 'correction' && soleManager(state, user) && s?.employeeId !== user.userId)
                return management({ ...ctx, path: 'control/decide', b: { id: approval.id, version: approval.version, decision: 'approved', comment: 'ერთადერთი მენეჯერი — მეორე დასტური არ მოითხოვება' } }, state, save);
            await save();
            return json(approval);
        }
        if (path === 'control/decide' && req.method === 'POST') {
            const a = record(state, b.id);
            if (!a || a.kind !== 'approval')
                fail('მოთხოვნა ვერ მოიძებნა');
            if (a.state !== 'pending' || a.version !== b.version)
                fail('მოთხოვნა უკვე განხილულია ან შეიცვალა', 409);
            if (a.requestedBy === user.userId && !ctx.direct && !soleManager(state, user))
                fail('საკუთარ მოთხოვნას ვერ დაადასტურებთ — საჭიროა მეორე მენეჯერის დასტური.', 403);
            if (!['approved', 'rejected'].includes(b.decision))
                fail('აირჩიეთ გადაწყვეტილება');
            const comment = text(b.comment || (b.decision === 'approved' ? 'გადამოწმებულია და დადასტურებულია' : 'მოთხოვნა უარყოფილია'));
            if (b.decision === 'approved') {
                if (a.type === 'reopen') {
                    const p = record(state, 'period:' + a.branchId + ':' + a.month);
                    if (!p?.closed || p.version !== a.targetVersion)
                        fail('თვის სტატუსი შეიცვალა', 409);
                    const next = putRecord(state, { ...p, closed: false, reopenedBy: user.userId, reopenedAt: now() });
                    audit(state, user, null, 'თვე ხელახლა გაიხსნა', p, next, comment);
                }
                else {
                    const s = getShift(a.shiftId), c = record(state, 'case:' + s.id);
                    // closing an open shift is allowed for one's own shift too; money decisions about one's own shift are not
                    if (s.employeeId === user.userId && a.type !== 'exception')
                        fail('საკუთარი სმენის ფინანსურ გადაწყვეტილებას ვერ დაადასტურებთ', 403);
                    unlocked(state, s);
                    if ((c?.version || 0) !== a.targetVersion || s.version !== a.shiftVersion)
                        fail('სმენა ან განხილვა შეიცვალა. შექმენით ახალი მოთხოვნა.', 409);
                    if (a.type === 'correction') {
                        const result = correctionContext(state, s, a.correction.patch);
                        if (result.neighbors.some(n => !a.correction.neighbors.some(old => old.id === n.shift.id && old.version === n.shift.version)))
                            fail('მეზობელი სმენა შეიცვალა. შექმენით ახალი მოთხოვნა.', 409);
                        const attribution = { requestedBy: a.requestedName, approvedBy: user.displayName, at: now() };
                        result.next.lastCorrection = attribution;
                        for (const { kind, shift: neighbor } of result.neighbors) {
                            let changed = null;
                            if (kind === 'next' && JSON.stringify(s.recoveryRemaining || s.remaining) !== JSON.stringify(result.next.recoveryRemaining || result.next.remaining)) {
                                changed = { ...neighbor, expected: result.next.recoveryRemaining || result.next.remaining, adminReview: null };
                                changed.delta = D.handoverDelta(changed);
                                result.next.outgoingMismatch = changed.delta?.some(n => n !== 0) || false;
                            }
                            if (kind === 'previous' && JSON.stringify(s.opening) !== JSON.stringify(result.next.opening))
                                changed = { ...neighbor, outgoingMismatch: result.next.delta?.some(n => n !== 0) || false, adminReview: null };
                            if (changed) {
                                changed.lastCorrection = attribution;
                                replaceShift(state, neighbor, changed, user, 'დაკავშირებული სმენის შედარება განახლდა', a.comment);
                            }
                        }
                        result.next.correctionApprovalId = a.id;
                        replaceShift(state, s, result.next, user, 'ველები შესწორდა ორი დასტურით', a.comment + ' · ' + comment);
                        if (c?.state === 'investigating' && !D.inspectStages(result.next).some(p => p.issues.length))
                            putRecord(state, { ...c, state: 'corrected', dueAt: null, lastComment: a.comment, correctedAt: now(), correctedBy: user.displayName });
                    }
                    else if (a.type === 'exception' || a.type === 'recovery') {
                        if (a.type === 'exception' && s.closedAt)
                            fail('სმენა უკვე დასრულებულია');
                        const next = a.type === 'exception' ? { ...s, closedAt: now(), closing: null, withdrawn: null, remaining: null, exceptionClosed: true, comments: { ...s.comments, exception: a.comment } } : { ...s, recoveryRemaining: a.counts, recoveryConfirmedBy: user.userId, recoveryConfirmedAt: now() };
                        replaceShift(state, s, next, user, a.type === 'recovery' ? 'ნაშთი აღდგენილია ორი დასტურით' : 'გამონაკლისით დასრულება', comment);
                    }
                    else {
                        const next = putRecord(state, { ...c, id: 'case:' + s.id, kind: 'case', branchId: s.branchId, shiftId: s.id,
                            state: a.type === 'resolve' ? 'resolved' : c?.state || 'needs', reviewedShiftVersion: s.version, reviewedSignature: D.reviewSignature(s),
                            outcome: a.outcome, resolution: a.comment, adjustment: (c?.adjustment || 0) + (a.type === 'adjustment' ? a.amount : 0), approvedBy: user.userId, approvedAt: now() });
                        audit(state, user, s.id, a.type === 'resolve' ? 'განხილვა დასრულდა' : 'შესწორება დადასტურდა', c, next, comment);
                    }
                }
            }
            const next = putRecord(state, { ...a, state: b.decision, decidedBy: user.userId, decidedName: user.displayName, decidedAt: now(), decisionComment: comment });
            audit(state, user, a.shiftId, 'მოთხოვნის გადაწყვეტილება', a, next, comment);
            await save();
            return json(next);
        }
        if (path === 'control/bank' && req.method === 'POST') {
            const s = getShift(b.shiftId);
            unlocked(state, s);
            if (!s.closedAt || !s.withdrawn)
                fail('ჯერ დაასრულეთ სმენა');
            if (s.employeeId === user.userId)
                fail('საკუთარ ჩარიცხვას დამოუკიდებლად ვერ დაადასტურებთ', 403);
            if (s.version !== b.version)
                fail('სმენა შეიცვალა', 409);
            if (s.bankConfirmation)
                fail('ჩარიცხვა უკვე დადასტურებულია');
            if (b.amount !== D.total(s.withdrawn))
                fail('თანხა არ ემთხვევა გატანილ თანხას');
            const before = copy(s);
            D.preserveReview(s);
            s.bankConfirmation = { amount: b.amount, reference: text(b.reference, 3, 150), at: now(), actorId: user.userId, actorName: user.displayName, method: config.mode === 'demo' ? 'local-demo-manual' : 'manual' };
            s.version++;
            const action = config.mode === 'demo' ? 'ბანკში მიღების ადგილობრივი დემო-ჩანაწერი' : 'მენეჯერმა ჩარიცხვა ხელით დაადასტურა';
            const defaultComment = config.mode === 'demo' ? 'საბანკო ოპერაციის დემო-დადასტურება; ბანკთან კავშირი არ არის' : action;
            audit(state, user, s.id, action, before, s, text(b.comment || defaultComment));
            await save();
            return json({ shift: s });
        }
        if (path === 'control/period' && req.method === 'POST') {
            const month = String(b.month || ''), branchId = b.branchId;
            if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month))
                fail('აირჩიეთ სწორი თვე');
            if (month >= D.localDate(now()).slice(0, 7))
                fail('მიმდინარე ან მომავალი თვე ჯერ ვერ დაიხურება');
            const p = record(state, 'period:' + branchId + ':' + month);
            if (p?.closed)
                fail('თვე უკვე დახურულია');
            const rows = state.shifts.filter(s => s.branchId === branchId && D.localDate(s.openedAt).slice(0, 7) === month);
            if (!rows.length)
                fail('ამ თვეში სმენები არ არის');
            const blocked = rows.filter(s => { const a = D.analyze(s, record(state, 'case:' + s.id)); return !s.closedAt || (D.total(s.withdrawn) > 0 && !s.depositCompletedAt) || a.reasons.some(r => r.code === 'bank') || (!a.clarified && a.status !== 'resolved' && (a.hasIssue || a.reasons.some(r => r.code !== 'handover-pending'))); });
            if (blocked.length)
                fail(`${blocked.length} სმენას დასრულება, შემოწმება ან ბანკის დასტური სჭირდება`);
            if (allRecords(state).some(a => a.kind === 'approval' && a.branchId === branchId && a.state === 'pending' && rows.some(s => s.id === a.shiftId)))
                fail('ჯერ განიხილეთ მოლოდინში მყოფი მოთხოვნები');
            const next = putRecord(state, { id: 'period:' + branchId + ':' + month, kind: 'period', branchId, month, closed: true, closedBy: user.userId, closedAt: now(), shiftCount: rows.length });
            audit(state, user, null, 'თვე დაიხურა', p, next, text(b.comment || 'ადმინისტრატორმა დახურა შემოწმებული თვე'));
            await save();
            return json(next);
        }
        if (['control/backup', 'control/backup-check', 'control/restore-plan', 'control/restore'].includes(path))
            return backup(ctx, state, save);
        return null;
    }
    const backupFormat = 'giftoy-cash-backup-v2';
    const legacyBackupFormat = 'giftoy-browser-cash-demo-v1';
    const backupTables = ['branches', 'employees', 'shifts', 'audit', 'cases', 'records', 'damaged', 'floatPolicies', 'floatAlerts'];
    function tableRows(state, name) {
        const rows = state[name === 'audit' ? 'events' : name] || [];
        return name === 'records' ? rows.filter(row => row.kind !== 'backup') : rows;
    }
    function photoIndex(shifts) {
        const live = new Map(), deleted = new Set();
        for (const shift of shifts) {
            for (const photo of [...(shift.files || []), ...(shift.receipts?.photos || []), ...(shift.depositHistory || []).flatMap(entry => entry.photos || [])]) {
                if (!photo.objectKey) continue;
                if (photo.deletedAt) deleted.add(photo.objectKey);
                else live.set(photo.objectKey, photo);
            }
        }
        return { live, deleted };
    }
    function purgeLocalPhotos(state) {
        if (!state?.objects || !Object.keys(state.objects).length) return;
        const { live, deleted } = photoIndex(state.shifts);
        for (const key of deleted) {
            if (!live.has(key)) delete state.objects[key];
        }
    }
    async function checksum(raw, legacy = false) {
        if (crypto.subtle && !legacy)
            return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw)))).map(n => n.toString(16).padStart(2, '0')).join('');
        let value = 2166136261;
        for (let i = 0; i < raw.length; i++)
            value = Math.imul(value ^ raw.charCodeAt(i), 16777619);
        return 'local-check-' + (value >>> 0).toString(16);
    }
    let archiveDb;
    async function archiveIo(method, key, value) {
        try {
            if (root.GiftoyBackupArchive) return await root.GiftoyBackupArchive[method](key, value);
            if (!archiveDb) archiveDb = new Promise((resolve, reject) => {
                const req = root.indexedDB.open('giftoy-cash-backups-v2', 1);
                req.onupgradeneeded = () => req.result.createObjectStore('archives');
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error);
            }).catch(error => { archiveDb = null; throw error; });
            const db = await archiveDb;
            return await new Promise((resolve, reject) => {
                const tx = db.transaction('archives', method === 'get' ? 'readonly' : 'readwrite');
                const store = tx.objectStore('archives');
                const req = method === 'get' ? store.get(key) : store.put(value, key);
                tx.oncomplete = () => resolve(method === 'get' ? req.result ?? null : undefined);
                tx.onerror = tx.onabort = () => reject(tx.error);
            });
        } catch {
            fail('სარეზერვო ასლების საცავი მიუწვდომელია ან სავსეა. სცადეთ ხელახლა.', 507);
        }
    }
    async function archiveLegacySnapshots(state) {
        for (const r of state.records || []) {
            if (r.kind !== 'backup' || !r.snapshot) continue;
            const raw = JSON.stringify(r.snapshot);
            const key = 'backup/' + r.id + '/' + r.digest;
            await archiveIo('put', key, raw);
            r.archiveKey = key;
            delete r.snapshot;
        }
    }
    function photoData(bytes, mime) {
        let binary = '';
        for (let pos = 0; pos < bytes.length; pos += 8192)
            binary += String.fromCharCode(...bytes.subarray(pos, pos + 8192));
        return 'data:' + mime + ';base64,' + btoa(binary);
    }
    async function readPhotoData(ctx, state, key, mime) {
        if (state.objects?.[key]) return state.objects[key];
        const object = await ctx.env.BUCKET.get(key);
        if (!object) return null;
        return photoData(new Uint8Array(await new Response(object.body).arrayBuffer()), object.httpMetadata?.contentType || mime || 'image/jpeg');
    }
    async function createBackup(ctx, state) {
        const tables = Object.fromEntries(backupTables.map(name => [name, tableRows(state, name)]));
        const {live, deleted} = photoIndex(state.shifts);
        const keys = new Set([...live.keys(), ...Object.keys(state.objects || {}).filter(key => !deleted.has(key))]);
        tables.objects = [];
        for (const id of keys) {
            const data = await readPhotoData(ctx, state, id, live.get(id)?.mime);
            if (!data) fail('ასლი არ შეიქმნა. სმენაზე მიბმული ფოტო ვერ მოიძებნა.', 409);
            const digest = await checksum(data);
            // Fallback checksums are not collision resistant; keep separate storage keys.
            const blobKey = 'photo/' + (digest.startsWith('local-check-') ? uuid() + '/' : '') + digest;
            await archiveIo('put', blobKey, data);
            tables.objects.push({id, blobKey, digest, mime: data.slice(5, data.indexOf(';'))});
        }
        return {format: backupFormat, createdAt: now(), tables};
    }
    async function storedPhoto(row) {
        if (row.data) return row.data; // v1 archive
        const data = await archiveIo('get', row.blobKey);
        if (!data || await checksum(data, row.digest.startsWith('local-check-')) !== row.digest)
            fail('ასლში ფოტოს მთლიანობის შემოწმება ვერ შესრულდა.', 409);
        return data;
    }
    function downloadBackup(manifest) {
        const headers = {'Content-Type': 'application/json', 'Content-Disposition': 'attachment; filename="giftoy-cash-backup.json"', 'Cache-Control':'private, no-store'};
        if (manifest.format === legacyBackupFormat) return new Response(JSON.stringify(manifest), {headers});
        const {objects, ...otherTables} = manifest.tables;
        async function* chunks() {
            // Emit a self-contained export one image at a time.
            const prefix = JSON.stringify({...manifest, tables:otherTables}).slice(0, -2);
            yield prefix + ',"objects":[';
            for (let i = 0; i < objects.length; i++) {
                const row = objects[i];
                yield (i ? ',' : '') + JSON.stringify({id: row.id, digest: row.digest, data: await storedPhoto(row)});
            }
            yield ']}}';
        }
        const iterator = chunks(), encoder = new TextEncoder();
        return new Response(new ReadableStream({
            async pull(controller) {
                const {value, done} = await iterator.next();
                if (done) controller.close();
                else controller.enqueue(encoder.encode(value));
            },
            cancel() { return iterator.return(); }
        }), {headers});
    }
    async function backup(ctx, state, save) {
        const { path, b, req, url, user } = ctx;
        if (user.owner === false) fail('სარეზერვო ასლებისთვის საჭიროა მფლობელის ანგარიში.', 403);
        if (path === 'control/backup' && req.method === 'POST') {
            const id = b.automatic ? 'backup:auto-' + D.localDate(now()) : 'backup:' + uuid();
            const existing = record(state, id);
            if (existing) return json({...existing, snapshot: undefined});
            const data = await createBackup(ctx, state), raw = JSON.stringify(data), digest = await checksum(raw);
            const archiveKey = 'backup/new/' + uuid() + '/' + digest;
            await archiveIo('put', archiveKey, raw);
            const next = putRecord(state, {id, kind:'backup', branchId:null, createdAt:data.createdAt, digest, format:backupFormat, archiveKey,
                rowCounts:Object.fromEntries(Object.entries(data.tables).map(([k,v]) => [k,v.length])), photoCount:data.tables.objects.length});
            audit(state, user, null, 'სარეზერვო ასლი შეიქმნა', null, {id, digest});
            await save();
            return json(next);
        }
        const r = record(state, req.method === 'GET' ? url.searchParams.get('id') : b.id);
        if (r?.kind !== 'backup') fail('ასლი ვერ მოიძებნა', 404);
        const raw = r.snapshot ? JSON.stringify(r.snapshot) : await archiveIo('get', r.archiveKey);
        if (!raw || await checksum(raw, r.digest.startsWith('local-check-')) !== r.digest)
            fail('ასლის მთლიანობის შემოწმება ვერ შესრულდა.', 409);
        const manifest = JSON.parse(raw), tables = manifest.tables;
        const omittedTables = [...backupTables, 'objects'].filter(name => !Array.isArray(tables[name]));
        if (![backupFormat, legacyBackupFormat].includes(manifest.format) || (manifest.format === backupFormat && omittedTables.length))
            fail('სარეზერვო ასლის ფორმატი ან ცხრილები არასწორია.', 409);
        if (path === 'control/backup') return downloadBackup(manifest);
        if (path === 'control/backup-check') {
            for (const row of tables.objects || []) await storedPhoto(row);
            return json({ok:true, format:manifest.format, complete:!omittedTables.length, omittedTables,
                rowCounts:Object.fromEntries(Object.entries(tables).map(([k,v]) => [k,v.length])), photos:tables.objects?.length || 0, checkedAt:now()});
        }
        const missing = [];
        let differences = 0;
        for (const table of backupTables) {
            const live = new Map(tableRows(state, table).map(row => [row.id, row]));
            for (const row of tables[table] || []) {
                const current = live.get(row.id);
                if (!current) missing.push({table,row});
                else if (JSON.stringify(current) !== JSON.stringify(row)) differences++;
            }
        }
        // Respect later removals from existing shifts, even when an older backup contains their bytes.
        const liveShiftIds = new Set(state.shifts.map(row => row.id));
        const prospective = [...state.shifts, ...(tables.shifts || []).filter(row => !liveShiftIds.has(row.id))];
        const {live, deleted} = photoIndex(prospective);
        for (const row of tables.objects || []) {
            if (deleted.has(row.id) && !live.has(row.id)) continue;
            const current = await readPhotoData(ctx, state, row.id, row.mime);
            if (!current) missing.push({table:'objects',row});
            else if (row.data ? current !== row.data : await checksum(current, row.digest.startsWith('local-check-')) !== row.digest) differences++;
        }
        if (path === 'control/restore-plan')
            return json({digest:r.digest, missing:missing.map(x => ({table:x.table,id:x.row.id})), differences, policy:'missing-only'});
        if (b.digest !== r.digest) fail('ასლის საკონტროლო მნიშვნელობა არ ემთხვევა');
        const comment = text(b.comment);
        for (const {table,row} of missing) {
            if (table === 'objects') {
                const data = await storedPhoto(row);
                const [,mime,base64] = /^data:([^;]+);base64,([\s\S]+)$/.exec(data) || [];
                if (!base64) fail('ასლში ფოტო დაზიანებულია.', 409);
                await ctx.env.BUCKET.put(row.id, Uint8Array.from(atob(base64), c => c.charCodeAt(0)), {httpMetadata:{contentType:mime}});
            } else (state[table === 'audit' ? 'events' : table] ||= []).push(copy(row));
        }
        audit(state, user, null, 'დაკარგული ჩანაწერები აღდგა', null, {restored:missing.length,existingPreserved:differences}, comment);
        await save();
        return json({ok:true,restored:missing.length,existingPreserved:differences});
    }
    function bucket(state) {
        return { async put(key, bytes, options) {
                let binary = '';
                for (const byte of bytes)
                    binary += String.fromCharCode(byte);
                (state.objects ||= {})[key] = 'data:' + (options?.httpMetadata?.contentType || 'application/octet-stream') + ';base64,' + btoa(binary);
            }, async get(key) {
                const data = state.objects?.[key];
                if (!data)
                    return null;
                const response = await nativeFetch(data);
                return { body: await response.blob() };
            } };
    }
    async function route(path, options = {}) {
        const url = new URL(path, 'https://giftoy-demo.invalid');
        const req = { method: (options.method || 'GET').toUpperCase() };
        const b = options.body ? JSON.parse(options.body) : {};
        const active = context();
        if (active.role === 'visitor') fail('შედით პირადი ნომრით და პაროლით.', 401);
        let viewing = false;
        if (active.chido && active.role !== 'manager' && url.pathname.startsWith('/api/control/')) {
            const allowed = ['profile', 'register', 'operation', 'history', 'my-shift', 'explanation'];
            const ownCorrection = url.pathname === '/api/control/propose' && b.type === 'correction';
            // Read-only look at the employee's own branch: the list and one record, nothing else.
            viewing = req.method === 'GET' && ['dashboard', 'shift'].includes(url.pathname.slice('/api/control/'.length));
            if (!allowed.includes(url.pathname.slice('/api/control/'.length)) && !ownCorrection && !viewing) fail('ამ მოქმედებისთვის საჭიროა მმართველის ანგარიში.', 403);
        }
        const service = root.GiftoyLedgerService;
        const store = service ? service.store : read(), baseRevision = store.revision || 0;
        const training = url.searchParams.get('training') === '1' || b.training === true || url.pathname.includes('/practice/');
        if (active.chido && (training || url.pathname.startsWith('/api/control/training-'))) fail('საცდელი რეჟიმი საიტზე გამორთულია.', 403);
        if (active.chido && url.pathname === '/api/control/staff' && b.role && !['employee','manager'].includes(b.role)) fail('აირჩიეთ თანამშრომელი ან მენეჯერი.');
        if (active.chido && !active.owner && (training || ['/api/control/staff', '/api/control/branch', '/api/control/training-start', '/api/control/training-catalog', '/api/control/training-staff'].includes(url.pathname))) fail('ამ მოქმედებისთვის საჭიროა ადმინისტრატორის ანგარიში.', 403);
        if (training && store.practice && (store.practice.seedVersion || 0) < 3) {
            W.topUpTraining(store.practice, new Date(Date.now() - 86400000).toISOString());
            if (service) service.dirty = true;
        }
        if (training && !store.practice) {
            store.practice = W.trainingSeed({ userId: 'demo-manager' }, new Date(Date.now() - 86400000).toISOString());
            Object.assign(store.practice, { records: [], damaged: [], objects: {} });
        }
        const state = training ? store.practice : store.main;
        const directoryBefore = training ? null : directory();
        if (!training && !service)
            Object.assign(state, cashDirectory(directoryBefore));
        state.records ||= [];
        state.objects ||= {};
        state.damaged ||= [];
        const actor = stateActor(state), user = actor.user;
        let viewer = null;
        // დემოში „თვალით“ გახსნილი გვერდი იმავე წესებით მუშაობს, რითაც თანამშრომლის ნამდვილი ანგარიში სერვერზე.
        if (!active.chido && typeof location !== 'undefined' && /admin\.html$/.test(location.pathname) && req.method === 'GET' && ['/api/control/dashboard', '/api/control/shift'].includes(url.pathname)) {
            const q = new URLSearchParams(location.search), me = q.get('viewOnly') === '1' ? state.employees.find(e => e.id === q.get('employee')) : null;
            if (me?.branch_id) viewer = { branchId: me.branch_id, employeeId: me.id };
        }
        if (viewing) {
            const me = actor.selected;
            if (!me || me.status !== 'active' || !me.branch_id) fail('ობიექტი ჯერ არ არის მინიჭებული.', 403);
            viewer = { branchId: me.branch_id, employeeId: me.id };
        }
        if (active.chido && active.role !== 'manager' && url.pathname === '/api/control/propose' &&
            !state.shifts.some(shift => shift.id === b.shiftId && shift.employeeId === user.userId)) fail('სმენა ვერ მოიძებნა.', 404);
        const save = async () => {
            D.attributeHandover(state.shifts, state.cases);   // a hand-over difference stands on the shift that made the mistake
            if ((state.records || []).some(row => row.kind === 'backup' && row.snapshot)) {
                // Never discard inline snapshots before their external copies are durable.
                // A blocked archive must not prevent an employee from saving a shift.
                try { await archiveLegacySnapshots(state); } catch (error) {
                    if (service || ctx.path === 'control/backup') throw error;
                }
            }
            if (service) { service.dirty = true; return; }
            if (!training && ['control/staff', 'control/branch', 'control/register', 'control/restore'].includes(ctx.path) && root.GiftoyShared) {
                const changes = [];
                for (const collection of ['branches', 'employees']) {
                    for (const item of state[collection]) {
                        const before = directoryBefore[collection].find(row => row.id === item.id) || null;
                        const after = collection === 'employees' ? { ...item, branchId: item.branch_id } : item;
                        if (JSON.stringify(before) !== JSON.stringify(after))
                            changes.push({ collection, id: item.id, before, after });
                    }
                }
                // Revision check precedes the shared helper's rollback-capable two-key commit.
                const value = serializedWrite(store, baseRevision);
                try {
                    root.GiftoyShared.updateDirectory(changes, [{ key: KEY, value }]);
                }
                catch (error) {
                    fail(error.message, 507);
                }
            }
            else
                write(store, baseRevision);
        };
        const ctx = { path: url.pathname.replace('/api/', ''), url, req, b, user, json, training, viewer, env: { BUCKET: service ? service.bucket : bucket(state) },
            unlocked: s => unlocked(state, s), correctionsFor: id => correctionsFor(state, id) };
        if (ctx.path === 'me')
            return json({ name: user.displayName, email: active.chido ? '' : 'demo@example.invalid', admin: !active.chido || active.role === 'manager' });
        if (ctx.path.startsWith('files/') || ctx.path === 'control/practice/file') {
            if (service) return service.photo(url, user);
            const data = fileUrl(url.pathname + url.search, store);
            if (!data || data.startsWith('/api/'))
                fail('ფოტო ვერ მოიძებნა', 404);
            return nativeFetch(data);
        }
        const employeeMap = { 'employee/state': 'state', 'employee/open': 'open', 'employee/close': 'close', 'employee/deposit': 'deposit', 'employee/receipts': 'receipts', 'files': 'upload', 'control/operation': 'operation' };
        if (employeeMap[ctx.path]) {
            const selected = actor.selected;
            if (!selected)
                fail('არჩეული თანამშრომელი ვერ მოიძებნა. თავიდან აირჩიეთ თანამშრომელი მთავარ გვერდზე.', 403);
            if (selected.status !== 'active' || !selected.branch_id) {
                if (ctx.path === 'employee/state')
                    return json({ registered: false });
                fail('ობიექტზე მუშაობა ჯერ ადმინისტრატორმა უნდა დაგიდასტუროთ', 403);
            }
            ctx.path = 'control/practice/' + employeeMap[ctx.path];
            ctx.b.employeeId = selected.id;
            // Where the person works right now: the object of the shift the call names, else of their open shift,
            // else the object they picked before opening ("at"), else their own object.
            const ref = b.id || b.shiftId || url.searchParams.get('id');
            const named = ref ? state.shifts.find(row => row.id === ref && row.employeeId === selected.id) : null;
            const mine = state.shifts.find(row => row.employeeId === selected.id && !row.closedAt);
            const asked = String((req.method === 'GET' ? url.searchParams.get('at') : b.at) || '');
            const at = named?.branchId || mine?.branchId || (state.branches.some(row => row.id === asked && !row.archived) ? asked : selected.branch_id);
            ctx.away = at !== selected.branch_id;
            ctx.b.branchId = at;
            url.searchParams.set('employeeId', selected.id);
            url.searchParams.set('branchId', at);
        }
        if (ctx.path.startsWith('control/practice/'))
            return W.practiceEmployee(ctx, state, save);
        const result = await management(ctx, state, save);
        if (result)
            return result;
        if (['control/review-status', 'control/case', 'control/verify', 'control/finish', 'control/edit', 'control/cash-move', 'control/cash-move-cancel', 'control/photo-add'].includes(ctx.path) && req.method === 'POST') {
            const s = state.shifts.find(s => s.id === b.shiftId);
            if (s)
                unlocked(state, s);
        }
        if (ctx.path === 'control/training-start') {
            await save();
            return json({ ok: true, createdAt: state.createdAt });
        }
        return W.controls(ctx, state, save);
    }
    function fileUrl(path, passedStore) {
        if (config.mode !== 'demo')
            return (config.apiBase || '').replace(/\/$/, '') + path;
        const u = new URL(path, 'https://giftoy-demo.invalid');
        const store = passedStore || read(), states = [store.main, store.practice].filter(Boolean);
        const id = u.pathname.startsWith('/api/files/') ? decodeURIComponent(u.pathname.slice('/api/files/'.length)) : u.searchParams.get('id');
        for (const s of states) {
            const photo = s.shifts.flatMap(x => [...(x.files || []), ...(x.receipts?.photos || []), ...(x.depositHistory || []).flatMap(entry => entry.photos || [])]).find(p => p.id === id && !p.deletedAt);
            if (photo?.objectKey && s.objects?.[photo.objectKey])
                return s.objects[photo.objectKey];
            if (photo && !photo.objectKey)
                return 'assets/practice-receipt.svg';
        }
        return '';
    }
    // A response the surrounding site page asked for in advance: used once, only for the same account and only while fresh.
    function early(path, options, actor) {
        if ((options.method || 'GET').toUpperCase() !== 'GET') return null;
        try {
            const box = root.parent !== root ? root.parent.GiftoyCashEarly : null;
            if (!box?.requests || box.who !== actor || Date.now() - box.at > 20000) return null;
            const hit = box.requests[path];
            delete box.requests[path];
            return hit || null;
        } catch { return null; }   // the page above belongs to another site: nothing was prepared
    }
    // Every request has a time limit and a plain message: no endless "saving…", no browser jargon on the screen.
    async function limited(address, options, path) {
        const big = typeof options.body === 'string' && options.body.length > 50000;          // a photo
        const ms = /\/control\/(backup|backup-check|restore-plan|restore)$/.test(path) ? 180000 : big ? 90000 : (config.requestTimeoutMs || 25000);
        const stop = new AbortController(), timer = setTimeout(() => stop.abort(), ms);
        try {
            return await nativeFetch(address, { ...options, signal: stop.signal });
        } catch (error) {
            if (error?.name === 'AbortError') throw new Error('სერვერი დიდხანს არ პასუხობს. გაგზავნის გამეორებამდე განაახლეთ გვერდი და შეამოწმეთ, შეინახა თუ არა.');
            throw new Error('ინტერნეტთან კავშირი არ არის. შეამოწმეთ კავშირი და სცადეთ ხელახლა.');
        } finally { clearTimeout(timer); }
    }
    // The time of day comes from the server, not from the device clock (photo stamp, "today", morning or evening).
    let ahead = 0;
    function clock(response) { const at = Date.parse(response?.headers?.get('Date') || ''); if (Number.isFinite(at) && Math.abs(at - Date.now()) > 90000) ahead = at - Date.now(); else if (Number.isFinite(at)) ahead = 0; }
    root.GiftoyNow = () => Date.now() + ahead;
    let serial = Promise.resolve();
    async function fetchCash(input, options = {}) {
        const raw = typeof input === 'string' || input instanceof URL ? String(input) : input.url;
        const u = new URL(raw, location.href);
        if (!u.pathname.startsWith('/api/'))
            return nativeFetch(input, options);
        if (config.mode !== 'demo') {
            const headers = root.GiftoyShared?.headersFor(options) || new Headers(options.headers);
            const business = config.serverAuth === true && !u.pathname.startsWith('/api/auth/');
            if (business) {
                // Compare the authenticated cookie with the account that owns this screen.
                const session = await root.GiftoySession.check();
                headers.set('X-Cash-Actor', session.employeeId);
            }
            // The site page (/cash) starts the first requests of this page itself, while the page files are still loading.
            const prepared = business ? early(u.pathname + u.search, options, headers.get('X-Cash-Actor')) : null;
            let response = prepared ? await prepared.catch(() => null) : null;
            if (!response || response.status >= 500) response = await limited((config.apiBase || '').replace(/\/$/, '') + u.pathname + u.search, {
                ...options, headers, credentials: config.credentials || 'include', cache: 'no-store'
            }, u.pathname);
            clock(response);
            if (business && response.status === 401) location.replace(root.GiftoyShared.loginUrl);
            // The account in the cookie is not the one this page was opened for: ask the server who is signed in
            // (that check reopens the page for the right account).
            if (business && response.status === 409 && response.headers.get('X-Cash-Actor-Mismatch') === '1') root.GiftoySession.check(true).catch(() => { });
            return response;
        }
        const work = () => route(u.pathname + u.search, options).catch(e => json({ error: e.message, code: e.code, float: e.float }, e.status || 500));
        const result = serial.then(work, work);
        serial = result.then(() => undefined, () => undefined);
        return result;
    }
    root.fetch = fetchCash;
    root.GiftoyCashAPI = { request: fetchCash, fileUrl, route, read, storageKey: KEY };
    if (root.GiftoyLedgerService) return;
    // Original UI creates image/link URLs directly. Resolve them for file:// demo and API base.
    function fixMedia(node) {
        if (node.nodeType !== 1)
            return;
        for (const el of [node, ...node.querySelectorAll('[src],[href]')]) {
            for (const attribute of ['src', 'href']) {
                const value = el.getAttribute(attribute);
                if (!value?.startsWith('/api/'))
                    continue;
                if (attribute === 'href' && value.startsWith('/api/control/backup')) {
                    if (config.mode === 'demo') {
                        el.onclick = async (event) => { event.preventDefault(); const response = await fetchCash(value); if (!response.ok)
                            return alert((await response.json()).error); const a = document.createElement('a'); a.href = URL.createObjectURL(await response.blob()); a.download = 'giftoy-browser-demo-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
                    }
                    else {
                        const target = (config.apiBase || '').replace(/\/$/, '') + value;
                        if (target !== value)
                            el.setAttribute(attribute, target);
                    }
                    continue;
                }
                const resolved = fileUrl(value);
                if (resolved && resolved !== value)
                    el.setAttribute(attribute, resolved);
            }
        }
    }
    function initializeUI() {
        fixMedia(document.documentElement);
        new MutationObserver(records => records.forEach(r => { if (r.type === 'attributes')
            fixMedia(r.target);
        else
            r.addedNodes.forEach(fixMedia); })).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'href'] });
        if (root.ChidoCashDemo || config.mode !== 'demo' || !/\/admin\.html$/.test(location.pathname))
            return;
        const notice = document.createElement('div');
        notice.className = 'cash-demo-banner';
        notice.innerHTML = '<strong>ლოკალური დემო</strong><span>მონაცემები მხოლოდ ამ ბრაუზერშია. რეალური ავტორიზაცია, ბანკი და SMS არ არის ჩართული.</span><a href="../index.html" target="_top">როლის არჩევა</a><a href="employee.html">სალარო</a><a href="admin.html">მართვა</a>';
        const select = document.createElement('select');
        select.setAttribute('aria-label', 'დემოს განმხილველი');
        select.innerHTML = '<option value="first">პირველი ადმინისტრატორი · დემო</option><option value="second">მეორე განმხილველი · დემო</option>';
        select.value = sessionStorage.getItem('giftoy-vanilla-cash-reviewer') || 'first';
        select.onchange = () => { sessionStorage.setItem('giftoy-vanilla-cash-reviewer', select.value); location.reload(); };
        notice.append(select);
        document.body.prepend(notice);
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', initializeUI, { once: true });
    else
        initializeUI();
})(globalThis);

// A page left open across an update would talk to the new server with old rules. It looks for a newer version of itself
// (when it comes back to the screen, every few minutes, and after a refusal) and reloads as soon as nothing is being typed.
(function () {
    if (typeof document === 'undefined' || typeof location === 'undefined' || !/^https?:$/.test(location.protocol)) return;
    const own = Number((document.currentScript?.src || '').match(/[?&]v=(\d+)/)?.[1] || 0);
    if (!own) return;
    let newer = 0, checking = false;
    const saving = () => { try { return (typeof syncBusy !== 'undefined' && syncBusy) || (typeof pendingDepositBusy !== 'undefined' && pendingDepositBusy.size > 0) || (typeof handoverBusy !== 'undefined' && handoverBusy); } catch { return false; } };
    const busy = () => saving() || document.querySelector('#warnDialog, dialog[open], .confirm-overlay') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
    const reload = () => {
        if (!newer) return;
        if (busy()) return void setTimeout(reload, 15000);
        try { if (sessionStorage.getItem('giftoy-cash-reloaded') === String(newer)) return; sessionStorage.setItem('giftoy-cash-reloaded', String(newer)); } catch { }
        location.reload();
    };
    const check = async () => {
        if (checking || newer || document.hidden) return;
        checking = true;
        try {
            const page = await (await fetch(location.pathname + '?fresh=' + Date.now(), { cache: 'no-store' })).text();
            const seen = Number(page.match(/api\.js\?v=(\d+)/)?.[1] || 0);
            if (seen > own) { newer = seen; reload(); }
        } catch { }
        checking = false;
    };
    document.addEventListener('visibilitychange', check);
    setInterval(check, 180000);
    setTimeout(check, 20000);
    globalThis.GiftoyCashFresh = check;
})();
