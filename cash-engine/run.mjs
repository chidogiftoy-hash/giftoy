// Giftoy Cash engine bridge.
//
// Laravel starts this script once per request. The business rules are the original Cash v44
// browser modules (public/cash-app/cash/{domain,workflow,api}.js), executed unchanged with the
// same ledger-service contract that server/worker.mjs used on Cloudflare.
//
// stdin  : JSON { method, path, body, actor, directory, ledger, dataDir, events?, archived?, loaded?, auditPaged? }
// stdout : JSON { status, headers, body | bodyBase64, dirty, ledger, staged, retired, events?, archivePut?, archiveDelete? }
//          or { need: { ids?, range?, photo?, all? } } when archived rows have to be handed in first
//
// Laravel owns authentication, authorization of the actor, locking and persistence of `ledger`.
// This script owns the cash rules and the attachment files below `dataDir`.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

// Node 18 has no global `crypto` yet (Node 19+ does); the cash modules use it for ids and checksums.
if (!globalThis.crypto) globalThis.crypto = crypto.webcrypto;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'cash-app', 'cash');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const httpError = (message, status, extra = {}) => Object.assign(new Error(message), { status }, extra);

// Same isolation as scripts/build-worker.mjs: every module sees a private `window`.
function load(files, host) {
    const code = files.map(read).join('\n');
    new Function('host', 'const window=host, globalThis=host;\n' + code)(host);
}
const core = { crypto: globalThis.crypto };
load(['domain.js', 'workflow.js'], core);

const photoEntries = shift => [...(shift.files || []), ...(shift.receipts?.photos || []),
    ...(shift.depositHistory || []).flatMap(entry => entry.photos || [])];

function seed(directory) {
    return { version: 1, revision: 0, practice: null,
        main: { branches: [], employees: [], shifts: [], events: [], cases: [], records: [], damaged: [], objects: {},
            createdAt: new Date().toISOString() } };
}

// Laravel (users, roles, stocks) is authoritative for who exists, which role they hold and whether
// they may work at all. The ledger stays authoritative for the cash workflow data: branch assignment
// approved by a manager, SMS phone, registration state and every shift.
function syncDirectory(main, directory) {
    const branches = new Map(main.branches.map(row => [row.id, row]));
    for (const branch of directory.branches || []) {
        const found = branches.get(branch.id);
        if (found) { found.name = branch.name; if (found.archived) delete found.archived; }
        else main.branches.push({ id: branch.id, name: branch.name });
    }
    const people = new Map(main.employees.map(row => [row.id, row]));
    const live = new Set();
    for (const person of directory.employees || []) {
        live.add(person.id);
        let row = people.get(person.id);
        if (!row) {
            row = { id: person.id, name: person.name, email: '', branch_id: '', status: 'pending', role: 'employee', access_version: 1 };
            if (person.branchId && directory.autoActivate) { row.branch_id = person.branchId; row.status = 'active'; }
            if (person.phone) row.phone = person.phone;
            main.employees.push(row);
        }
        row.name = person.name;
        row.role = person.role;                       // 'employee' | 'manager'
        if (person.roleTitle) row.roleTitle = person.roleTitle; else delete row.roleTitle;   // the site's own role name, shown as it is
        if (person.phone) row.phone = person.phone;
        // The warehouse is set in one place only — the user's profile on the site — and the cash follows it:
        // changed there, it changes here; removed there, the person has no cash here. Never in the middle of a shift:
        // a person with an open cash is moved when that shift is closed.
        const site = person.branchId || '';
        if (row.branch_id !== site && !main.shifts.some(shift => shift.employeeId === row.id && !shift.closedAt)) {
            row.branch_id = site;
            row.access_version = (row.access_version || 1) + 1;
        }
        // Access is decided on the site alone (role + warehouse). The cash keeps no permissions of its own:
        // with a warehouse (or as a manager) the person works, without one there is no cash for them.
        if (!directory.manageStaff) {
            const works = !!row.branch_id || person.role === 'manager';
            if (row.status !== (works ? 'active' : 'pending')) { row.status = works ? 'active' : 'pending'; delete row.suspendedBySync; }
        }
        else if (site && directory.autoActivate && row.status === 'pending') row.status = 'active';
        delete row.siteBranch;
        if (row.archived) delete row.archived;
        if (row.status === 'suspended' && row.suspendedBySync) { row.status = 'active'; delete row.suspendedBySync; }
        if (person.role === 'manager' && row.status === 'pending') row.status = 'active';
    }
    // A user who lost cash access in Laravel keeps their history but can no longer sign in.
    for (const row of main.employees) {
        if (!live.has(row.id) && !row.archived && !String(row.id).startsWith('practice-')) row.archived = true;
    }
}

function account(store, id, owner) {
    const employee = store.main.employees.find(row => row.id === id && !row.archived && row.status !== 'suspended');
    if (!employee) throw httpError('საჭიროა ანგარიშში შესვლა.', 401);
    return { employeeId: id, role: ['manager', 'admin'].includes(employee.role) ? 'manager' : 'employee',
        owner: owner === true && ['manager', 'admin'].includes(employee.role), chido: true };
}

// Filesystem replacement for R2: attachments live in dataDir/photos and dataDir/backups.
function attachmentStore(dataDir, main) {
    const refs = main.objectRefs ||= {};
    const staged = [];
    const retired = new Set();
    const safe = key => { if (!/^[A-Za-z0-9._-]+$/.test(key)) throw httpError('ფაილის გასაღები არასწორია.', 400); return key; };
    const file = physical => path.join(dataDir, 'photos', safe(physical));
    return {
        staged, retired,
        async put(key, bytes, options) {
            const physical = crypto.randomUUID();
            fs.mkdirSync(path.join(dataDir, 'photos'), { recursive: true });
            fs.writeFileSync(file(physical), bytes);
            fs.writeFileSync(file(physical) + '.json', JSON.stringify({ contentType: options?.httpMetadata?.contentType || 'application/octet-stream' }));
            staged.push(physical);
            if (refs[key]) retired.add(refs[key]);
            refs[key] = physical;
        },
        async get(key) {
            const physical = refs[key];
            if (!physical || !fs.existsSync(file(physical))) return null;
            const bytes = fs.readFileSync(file(physical));
            let contentType = 'application/octet-stream';
            try { contentType = JSON.parse(fs.readFileSync(file(physical) + '.json', 'utf8')).contentType || contentType; } catch { /* default */ }
            return { body: bytes, httpMetadata: { contentType },
                text: async () => bytes.toString('utf8'), arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) };
        },
        async delete(key) {
            if (refs[key]) retired.add(refs[key]);
            delete refs[key];
        },
        prune() {
            // Only the shifts that are in memory can be judged: archived shifts are not loaded, and their photos must stay.
            const present = new Set(main.shifts.map(shift => shift.id));
            const active = new Set(main.shifts.flatMap(photoEntries).filter(p => !p.deletedAt && p.objectKey).map(p => p.objectKey));
            for (const key of Object.keys(refs)) if (!active.has(key) && present.has(key.split('/')[2])) { retired.add(refs[key]); delete refs[key]; }
        }
    };
}

// Backup archives are written next to the attachments; they are not part of the ledger revision.
function backupArchive(dataDir, staged) {
    const target = key => {
        const name = crypto.createHash('sha256').update(String(key)).digest('hex');
        return path.join(dataDir, 'backups', name);
    };
    return {
        async put(key, raw) {
            fs.mkdirSync(path.join(dataDir, 'backups'), { recursive: true });
            if (String(key).startsWith('photo/') && fs.existsSync(target(key))) return;   // the name is the checksum of the content
            fs.writeFileSync(target(key), typeof raw === 'string' ? raw : Buffer.from(raw));
        },
        async get(key) { try { return fs.readFileSync(target(key), 'utf8'); } catch { return null; } }
    };
}

function ownPhoto(service, actor, url) {
    const id = decodeURIComponent(url.pathname.slice('/api/files/'.length));
    // Employees may also look (read-only) at their own branch's records of the last 30 days.
    const me = service.store.main.employees.find(e => e.id === actor.employeeId);
    const recent = Date.now() - 30 * 86400000;
    const shifts = service.store.main.shifts.filter(s => actor.role === 'manager' || s.employeeId === actor.employeeId ||
        (me?.status === 'active' && me.branch_id && s.branchId === me.branch_id && Date.parse(s.openedAt) >= recent));
    const photo = shifts.flatMap(photoEntries).find(p => p.id === id && !p.deletedAt);
    if (!photo) throw httpError('ფოტო ვერ მოიძებნა.', 404);
    if (!photo.objectKey) throw httpError('ფოტო ვერ მოიძებნა.', 404);
    return service.bucket.get(photo.objectKey).then(obj => {
        if (!obj) throw httpError('ფოტო ვერ მოიძებნა.', 404);
        return new Response(obj.body, { headers: { 'Content-Type': obj.httpMetadata?.contentType || 'application/octet-stream' } });
    });
}

// What a request needs from the archive before it can be answered. Null: go ahead.
function wanted(url, method, body, main, loaded, actor, D) {
    const path = url.pathname.replace('/api/', ''), need = {}, has = id => main.shifts.some(shift => shift.id === id);
    if (loaded.all) return null;
    if (/^control\/(backup|backup-check|restore-plan|restore)$/.test(path)) return { all: true };   // a copy needs every row
    if (!main.archivedThrough) return null;
    if (path.startsWith('files/')) {
        const id = decodeURIComponent(path.slice('files/'.length));
        if (!loaded.photos.includes(id) && !main.shifts.flatMap(photoEntries).some(p => p.id === id)) need.photo = id;
    }
    if (actor.role === 'manager' && path.startsWith('control/')) {
        const refs = [method === 'GET' ? url.searchParams.get('id') : null, body.shiftId, body.id].filter(v => typeof v === 'string' && v.length <= 120);
        for (const ref of [...refs]) { const record = (main.records || []).find(row => row.id === ref && row.shiftId); if (record) refs.push(record.shiftId); }
        const ids = new Set();
        for (const ref of refs) {
            if (ref.includes(':')) continue;                                   // a record id, not a shift
            const shift = main.shifts.find(row => row.id === ref);
            // a cancelled shift goes back between the shift it followed and whatever follows that one now
            const gone = (main.voided || []).find(row => row.shift.id === ref);
            if (gone) {
                const prev = gone.prev && main.shifts.find(row => row.id === gone.prev);
                for (const id of [gone.prev, prev?.nextShiftId, gone.prev ? null : gone.next]) if (id && !has(id) && !loaded.ids.includes(id)) ids.add(id);
                continue;
            }
            if (!shift) { if (!loaded.ids.includes(ref)) ids.add(ref); continue; }
            for (const next of [shift.previousHandoverId, shift.nextShiftId]) if (next && !has(next) && !loaded.ids.includes(next)) ids.add(next);
        }
        if (ids.size) need.ids = [...ids];
        let range = null;
        try {
            if (path === 'control/dashboard' && !(url.searchParams.get('latest') === '1' && !url.searchParams.get('from') && !url.searchParams.get('to')))
                range = D.dashboardRange(url.searchParams.get('month') || D.localDate(new Date().toISOString()).slice(0, 7), url.searchParams.get('from'), url.searchParams.get('to'));
            if (path === 'control/period' && /^20\d{2}-\d{2}$/.test(String(body.month || ''))) range = { from: body.month + '-01', to: body.month + '-31' };
        } catch { range = null; }                                               // the route itself reports a bad range
        if (range && range.from <= main.archivedThrough && !loaded.ranges.some(([from, to]) => from <= range.from && to >= range.to)) need.range = [range.from, range.to];
    }
    return Object.keys(need).length ? need : null;
}

// ---- One warehouse's records: taking them out and putting them back ---------------------------------------
// Only the server command `php artisan cash:delete-warehouse` (CashEngine::warehouse) gets here. A page cannot:
// CashController builds the engine input itself and never passes `maintenance`.
// What belongs to the warehouse's shifts leaves the ledger row together: the shifts, their review cases, their
// requests, the closed months of that warehouse, the managers' action summaries and the photo references.
// Laravel removes the matching history / archive rows and moves the photo files into the copy it keeps.
// The warehouse itself, its people and its settings (the minimum left in the register) stay.
function maintain(input) {
    const task = input.maintenance, store = input.ledger ? JSON.parse(input.ledger) : seed(), main = store.main, D = core.GiftoyCashDomain;
    const inLedger = id => main.shifts.filter(shift => shift.branchId === id);
    if (task.op === 'list') return { branches: main.branches.map(row => ({ id: row.id, name: row.name, shifts: inLedger(row.id).length })) };
    const branch = main.branches.find(row => row.id === task.branchId);
    if (!branch) return { error: 'საწყობი ვერ მოიძებნა.' };
    main.cases ||= []; main.records ||= []; main.logs ||= {}; main.objectRefs ||= {};
    if (task.op === 'restore') {
        const part = JSON.parse(task.part), present = new Set(main.shifts.map(shift => shift.id));
        if (part.shifts.some(shift => present.has(shift.id))) return { error: 'ეს ჩანაწერები უკვე სალაროშია. არაფერი დაბრუნებულა.' };
        if (inLedger(branch.id).length) return { error: 'ამ საწყობში წაშლის შემდეგ უკვე გაიხსნა ახალი სალარო. ძველი ჩანაწერები მათ ვეღარ შეერწყმება, ამიტომ არაფერი დაბრუნებულა.' };
        main.shifts.push(...part.shifts);
        for (const [list, rows] of [[main.cases, part.cases], [main.records, part.records]])
            for (const row of rows) if (!list.some(old => old.id === row.id)) list.push(row);
        Object.assign(main.logs, part.logs);
        Object.assign(main.objectRefs, part.refs);
        if (part.floatAlerts.length) (main.floatAlerts ||= []).push(...part.floatAlerts);
        if (part.voided?.length) (main.voided ||= []).push(...part.voided);
        if (part.events.length) main.events = [...(Array.isArray(main.events) ? main.events : []), ...part.events];
        return { branch: { id: branch.id, name: branch.name }, shifts: part.shifts.length, ledger: JSON.stringify(store) };
    }
    const own = inLedger(branch.id), mine = new Set(own.map(shift => shift.id));
    const old = (input.archived || []).map(row => typeof row === 'string' ? JSON.parse(row) : row)
        .filter(row => row?.shift?.id && row.shift.branchId === branch.id && !mine.has(row.shift.id));
    const voided = (main.voided || []).filter(row => row.shift.branchId === branch.id);
    const all = [...own, ...old.map(row => row.shift), ...voided.map(row => row.shift)].sort((a, b) => Date.parse(a.openedAt) - Date.parse(b.openedAt)), ids = new Set(all.map(shift => shift.id));
    // A shift is linked only to shifts of its own register. If that ever were not so, nothing is guessed.
    const linked = main.shifts.filter(shift => !ids.has(shift.id) && [shift.previousHandoverId, shift.nextShiftId, shift.carryForwardedTo].some(id => id && ids.has(id)));
    if (linked.length) return { error: 'სხვა საწყობის ' + linked.length + ' სმენა ამ საწყობის სმენას უკავშირდება. არაფერი წაშლილა.' };
    const belongs = row => ids.has(row.shiftId) || (row.branchId === branch.id && ['approval', 'period'].includes(row.kind));
    const refs = Object.fromEntries(Object.entries(main.objectRefs).filter(([key]) => ids.has(key.split('/')[2])));   // <kind>/<user>/<shift id>/<file id>
    const part = { branch: { id: branch.id, name: branch.name }, shifts: own, cases: main.cases.filter(belongs), records: main.records.filter(belongs),
        logs: Object.fromEntries(Object.entries(main.logs).filter(([id]) => ids.has(id))), refs,
        floatAlerts: (main.floatAlerts || []).filter(row => ids.has(row.shiftId)), voided,
        events: (Array.isArray(main.events) ? main.events : []).filter(event => ids.has(event.shift_id)) };
    main.shifts = main.shifts.filter(shift => !ids.has(shift.id));
    main.cases = main.cases.filter(row => !belongs(row));
    main.records = main.records.filter(row => !belongs(row));
    for (const id of Object.keys(part.logs)) delete main.logs[id];
    for (const key of Object.keys(refs)) delete main.objectRefs[key];
    if (main.floatAlerts) main.floatAlerts = main.floatAlerts.filter(row => !ids.has(row.shiftId));
    if (main.voided) main.voided = main.voided.filter(row => !ids.has(row.shift.id));
    if (Array.isArray(main.events)) main.events = main.events.filter(event => !ids.has(event.shift_id));
    const stays = new Set(Object.values(main.objectRefs));
    const files = [...new Set([...Object.values(refs), ...old.flatMap(row => Object.values(row.refs || {}))])].filter(file => !stays.has(file));
    const days = all.map(shift => D.localDate(shift.openedAt)).sort();
    // `part` goes back as text, like the ledger: Laravel stores it as it is (PHP would turn an empty {} into []).
    return { branch: part.branch, shiftIds: [...ids], files, part: JSON.stringify(part), ledger: JSON.stringify(store),
        summary: { shifts: all.length, archived: old.length, open: all.filter(shift => !shift.closedAt).length,
            deposits: all.filter(shift => shift.closedAt && D.total(shift.withdrawn) > 0 && !shift.depositCompletedAt).length,
            cases: part.cases.length + old.filter(row => row.case).length,
            requests: part.records.filter(row => row.kind === 'approval').length + old.reduce((n, row) => n + (row.approvals || []).length, 0),
            months: part.records.filter(row => row.kind === 'period').length, photos: files.length,
            from: days[0] || null, to: days.at(-1) || null, people: [...new Set(all.map(shift => shift.employeeName).filter(Boolean))] } };
}

async function handle(input) {
    if (input.maintenance) return maintain(input);
    const { method, dataDir } = input;
    const url = new URL(input.path, 'https://cash.invalid');
    const store = input.ledger ? JSON.parse(input.ledger) : seed();
    const main = store.main, D = core.GiftoyCashDomain, W = core.GiftoyCashWorkflow;
    // ---- Storage layout -------------------------------------------------------------------------------
    // The ledger row holds only what every request needs: settings, people and the recent / unfinished shifts.
    // History events live in their own table (one row each) and finished old shifts in an archive table;
    // Laravel hands in just the rows a request asks for (see `wanted` below) and stores what comes back.
    const loaded = { ids: [], ranges: [], photos: [], all: false, ...(input.loaded || {}) };
    const legacy = Array.isArray(main.events) ? main.events : [];          // a ledger written before the split
    const given = (input.events || []).map(row => typeof row === 'string' ? JSON.parse(row) : row);   // rows arrive as stored (JSON text)
    const known = new Set(given.map(event => event.id));
    main.events = [...legacy, ...given];
    main.cases ||= [];
    const brought = new Map();
    for (const row of input.archived || []) {
        const value = typeof row === 'string' ? JSON.parse(row) : row;
        if (!value?.shift?.id || main.shifts.some(shift => shift.id === value.shift.id)) continue;
        main.shifts.push(value.shift);
        if (value.case) main.cases.push(value.case);
        if (value.log?.length) (main.logs ||= {})[value.shift.id] = value.log;
        // everything that belongs to one shift travels with it: where its photos are stored, and its decided requests
        if (value.refs) Object.assign(main.objectRefs ||= {}, value.refs);
        for (const record of value.approvals || []) if (!(main.records ||= []).some(row => row.id === record.id)) main.records.push(record);
        brought.set(value.shift.id, JSON.stringify(value));
    }
    // The managers' action summary is kept beside the shifts, never inside a shift object:
    // shift objects are also shown to employees (read-only view of their own branch).
    main.logs ||= {};
    const foldLogs = () => { for (const shift of main.shifts) if (shift._log) { main.logs[shift.id] = [...(main.logs[shift.id] || []), ...shift._log]; delete shift._log; } };
    foldLogs();
    syncDirectory(store.main, input.directory || {});
    const actor = account(store, input.actor.employeeId, input.actor.owner);
    const bucket = attachmentStore(dataDir, store.main);
    const service = { store, bucket, dirty: false, photo: target => ownPhoto(service, actor, target) };
    // Directory synchronisation is itself a change that has to be saved.
    const before = JSON.stringify({ b: store.main.branches, e: store.main.employees });
    const archive = backupArchive(dataDir);
    const runtime = { ...core, fetch: globalThis.fetch.bind(globalThis), GIFTOY_CONFIG: { mode: 'api' },
        GiftoyLedgerService: service, GiftoyShared: { getContext: () => actor, getDirectory: () => store.main },
        GiftoyBackupArchive: archive };
    core.GIFTOY_CONFIG = { minCount: input.directory?.minCount, recount: input.directory?.recount, depositReason: input.directory?.depositReason, closingCheck: input.directory?.closingCheck };   // tests only: the three-field opening rule
    const body = (() => { try { return input.body ? JSON.parse(input.body) : {}; } catch { return {}; } })();
    // People, their roles and warehouses are edited on the site (the user's form) and nowhere else.
    if (!input.directory?.manageStaff && (['/api/control/register', '/api/me'].includes(url.pathname) || url.pathname.startsWith('/api/auth/')))
        return { status: 404, contentType: 'application/json', dirty: false, ledger: null, staged: [], retired: [], body: JSON.stringify({ error: 'მოქმედება ვერ მოიძებნა.' }) };
    if (method === 'POST' && !input.directory?.manageStaff && ['/api/control/staff', '/api/control/branch'].includes(url.pathname))
        return { status: 403, contentType: 'application/json', dirty: false, ledger: null, staged: [], retired: [],
            body: JSON.stringify({ error: 'თანამშრომლის როლი და საწყობი იცვლება საიტზე — მომხმარებლის ფორმაში. სალაროდან არ იცვლება.' }) };
    const need = wanted(url, method, body, main, loaded, actor, D);
    if (need) return { status: 200, contentType: 'application/json', dirty: false, ledger: null, staged: [], retired: [], need };
    if (url.pathname === '/api/control/audit' && input.auditPaged && !legacy.length) url.searchParams.set('page', '0');   // Laravel already cut the page
    // The list shows whether a manager touched a record: that summary travels with the shift itself.
    if (url.pathname === '/api/control/dashboard')
        for (const shift of main.shifts) for (const [n, entry] of (main.logs[shift.id] || []).entries())
            main.events.push({ id: 'log:' + shift.id + ':' + n, _log: true, shift_id: shift.id, action: entry.action, actor_name: entry.actor, comment: entry.comment, at: entry.at, source: 'manager' });
    load(['api.js'], runtime);
    const response = await runtime.GiftoyCashAPI.route(url.pathname + url.search, { method, body: input.body || '' });
    const type = response.headers.get('Content-Type') || 'application/json';
    const raw = Buffer.from(await response.arrayBuffer());
    const directoryChanged = before !== JSON.stringify({ b: store.main.branches, e: store.main.employees });
    const write = response.ok && method !== 'GET';
    // a refusal normally writes nothing; one that must leave a trace (a refused count of an opening) says so itself
    const kept = service.dirty && (response.ok || response.headers.get('x-cash-keep') === '1');
    const dirty = kept || directoryChanged;
    if (kept) bucket.prune();
    const out = { status: response.status, contentType: type, dirty, writes: write, ledger: null, staged: bucket.staged, retired: [...bucket.retired] };
    if (dirty) {
        // 0. a cancelled shift keeps its managers' action summary with itself; one that came back has it beside the shifts again.
        //    If it was read from the archive, its row there goes: it now lives in the ledger row, apart from the shifts.
        foldLogs();
        for (const gone of main.voided || []) if (main.logs[gone.shift.id]) gone.log = main.logs[gone.shift.id];
        // 1. new history rows
        const fresh = [], seen = new Set();
        for (const event of main.events) {
            if (event._log || known.has(event.id) || seen.has(event.id)) continue;
            if (!event.id) event.id = crypto.randomUUID();
            seen.add(event.id); fresh.push(event);
            if (event.shift_id && !W.employeeEvent(event) && main.shifts.some(row => row.id === event.shift_id))
                (main.logs[event.shift_id] ||= []).push({ action: event.action, actor: event.actor_name || '', comment: String(event.comment || '').slice(0, 300), at: event.at });
        }
        out.events = fresh.map(event => ({ id: event.id, shift: event.shift_id || null, day: Number.isFinite(Date.parse(event.at)) ? D.localDate(event.at) : '', at: event.at || '', payload: JSON.stringify(event) }));
        // 2. finished shifts older than the window leave the ledger row
        const days = Number.isFinite(input.directory?.archiveDays) ? input.directory.archiveDays : 35, floor = Date.now() - days * 86400000;
        const waiting = new Set((main.records || []).filter(row => row.kind === 'approval' && row.state === 'pending' && row.shiftId).map(row => row.shiftId));
        const settled = shift => !!shift.closedAt && !!shift.nextShiftId && !(D.total(shift.withdrawn) > 0 && !shift.depositCompletedAt) && Date.parse(shift.openedAt) < floor && !waiting.has(shift.id)
        // money a person still has to take out on their next shift keeps the shift in the ledger until it is handed on
        && !(!shift.carryForwardedTo && (shift.carryOut > 0 || (shift.carryOut === undefined && shift.carryIn > 0)));
        const leaving = new Set(); out.archivePut = []; out.archiveDelete = [];
        const refsOf = new Map();                                   // photo keys are <kind>/<user>/<shift id>/<file id>
        for (const [key, file] of Object.entries(main.objectRefs || {})) { const id = key.split('/')[2]; if (!refsOf.has(id)) refsOf.set(id, {}); refsOf.get(id)[key] = file; }
        for (const shift of main.shifts) {
            if (!settled(shift)) { if (brought.has(shift.id)) out.archiveDelete.push(shift.id); continue; }
            leaving.add(shift.id);
            const payload = JSON.stringify({ shift, case: main.cases.find(row => row.shiftId === shift.id) || null, log: main.logs[shift.id] || [],
                refs: refsOf.get(shift.id) || {}, approvals: (main.records || []).filter(row => row.kind === 'approval' && row.shiftId === shift.id) }), day = D.localDate(shift.openedAt);
            if (!main.archivedThrough || day > main.archivedThrough) main.archivedThrough = day;
            if (brought.get(shift.id) !== payload)
                out.archivePut.push({ id: shift.id, branch: shift.branchId || '', employee: shift.employeeId || '', day, photos: photoEntries(shift).map(p => p.id).join(' '), payload });
        }
        for (const id of brought.keys()) if (!main.shifts.some(shift => shift.id === id)) out.archiveDelete.push(id);
        main.shifts = main.shifts.filter(shift => !leaving.has(shift.id));
        main.cases = main.cases.filter(row => !leaving.has(row.shiftId));
        const kept = new Set(main.shifts.map(shift => shift.id));
        for (const id of Object.keys(main.logs)) if (!kept.has(id) || !main.logs[id].length) delete main.logs[id];
        for (const key of Object.keys(main.objectRefs || {})) if (leaving.has(key.split('/')[2])) delete main.objectRefs[key];
        if (main.records) main.records = main.records.filter(row => !(row.kind === 'approval' && leaving.has(row.shiftId)));
        main.events = [];
        out.ledger = JSON.stringify(store);
    }
    if (/^(application\/json|text\/)/.test(type)) out.body = raw.toString('utf8'); else out.bodyBase64 = raw.toString('base64');
    return out;
}

const chunks = [];
for await (const chunk of process.stdin) chunks.push(chunk);
let result;
try {
    result = await handle(JSON.parse(Buffer.concat(chunks).toString('utf8')));
} catch (error) {
    const status = error.status || (error instanceof SyntaxError ? 400 : 500);
    if (status === 500) console.error('Cash engine failed:', error.stack || error);
    result = { status, contentType: 'application/json', dirty: false, ledger: null, staged: [], retired: [],
        body: JSON.stringify({ error: status === 500 ? 'მონაცემების შენახვა ან ჩატვირთვა ვერ მოხერხდა. სცადეთ ხელახლა.' : error.message,
            code: error.code, float: error.float }) };
}
process.stdout.write(JSON.stringify(result));
