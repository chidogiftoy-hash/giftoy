// CHIDO HR engine bridge: handle(input) answers one request.
//
// Used two ways with the same code: run.mjs (Laravel starts Node once per request, the old way and the fallback)
// and daemon.mjs (one warm Node process that serves many requests over a unix socket).
// The HR rules are the original CHIDO HR v102 Worker
// (hr-engine/worker.mjs, built unchanged from hr-engine/source) running against a file-system bucket.
//
// input : { method, path, query, headers, bodyBase64, origin, actor, directory, session, dataDir, prefix, assetPrefix, samples }
// reply : { status, headers, bodyBase64 }
// ctx   : memory kept between requests (daemon only); run.mjs passes none, so it behaves exactly as before.
//
// Laravel owns sign-in and decides who the person is (`actor`). This script keeps the HR roster in step
// with Laravel (`directory`), opens the person's HR session and hands the request to the Worker.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import worker from './worker.mjs';
import { fileBucket } from './bucket.mjs';
import { rewriter } from './paths.mjs';

// the Worker logs with console.*; stdout belongs to the reply
for (const level of ['log', 'info', 'warn', 'debug', 'error']) console[level] = () => { };
const here = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = 'director/workspace-v1.json', STATE = 'simulation/assigned-workspace-v1.json', SESSIONS = 'simulation/sessions/', ROSTER = 'laravel/roster-v1.json';
const SESSION_MS = 10 * 3600 * 1000;

const plain = (status, text, headers = {}) => ({ status, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'private, no-store', ...headers }, bodyBase64: Buffer.from(text, 'utf8').toString('base64') });

function secret(dataDir) {
    const file = path.join(dataDir, 'workspace.key');
    try { return fs.readFileSync(file, 'utf8').trim(); }
    catch { fs.mkdirSync(dataDir, { recursive: true }); const key = crypto.randomBytes(32).toString('base64url'); try { fs.writeFileSync(file, key, { flag: 'wx', mode: 0o600 }); return key; } catch { return fs.readFileSync(file, 'utf8').trim(); } }
}

// --- roster ---------------------------------------------------------------------------------------
// Laravel (users, roles, stocks) decides who exists, their name and whether they are staff, manager or admin.
// Everything a manager sets inside HR afterwards (unit, supervisor, position, salary, custom role) stays in HR.
const DAY_SHIFT = { id: 'day', name: 'დღის ცვლა', start: '09:00', end: '18:00', breakMin: 60, hours: 8 };
const POSITIONS = [{ id: 'admin', name: 'ადმინისტრატორი', count: 1 }, { id: 'manager', name: 'მენეჯერი', count: 1 }, { id: 'employee', name: 'თანამშრომელი', count: 1 }];
const unitRow = (b, i) => ({ id: b.id, name: b.name, code: b.code || String(b.id).toUpperCase(), type: 'branch', parentId: 'org' });
function supervisor(people, person, directorId) {
    if (person.role === 'admin') return null;
    const manager = people.find(p => p.role === 'manager' && p.id !== person.id && p.unitId === person.unitId) || people.find(p => p.role === 'manager' && p.id !== person.id);
    return person.role === 'manager' ? directorId : (manager?.id || directorId);
}
function sourceWorkspace(d) {
    const people = d.employees, director = d.directorId;
    return {
        settings: [{ id: 'main', company: d.company || 'HR', directorId: director, paidDays: 24, unpaidDays: 15, adminDays: 5, altDays: 20, workWeek: 40, overtimeRate: 1.25, probationMonths: 6, holidays: [] }],
        units: [{ id: 'org', name: d.company || 'HR', type: 'org', code: 'ORG' }, ...d.branches.map(unitRow)],
        positions: POSITIONS, schedules: [DAY_SHIFT], shifts: [], attendance: [],
        employees: people.map((p, i) => ({ id: p.id, firstName: p.firstName, lastName: p.lastName, tabelNo: 'T-' + (i + 1), pid: p.pid || '', unitId: p.unitId || d.branches[0]?.id || 'org', positionId: p.role, managerId: p.id === director ? null : supervisor(people, p, director),
            hireDate: p.hireDate || '2025-01-01', contractType: 'open', status: 'active', workRate: 40, salary: 0, payType: 'monthly', attrs: [] })),
        users: people.map(p => ({ id: 'a-' + p.id, username: 'a-' + p.id, employeeId: p.id, role: p.role, active: true })),
    };
}
// Brings an existing HR workspace in step with Laravel. Returns true when something changed.
// `memo` is the bridge's own note of what Laravel said last time (kept beside the workspace, never inside its rows):
// a role chosen inside HR stays until the role changes in Laravel, and only people Laravel switched off are switched back on.
// Georgian fixed public holidays (MM-DD); Easter days are computed on the client
const GE_HOLIDAYS = ['01-01','01-02','01-07','01-19','03-03','03-08','04-09','05-09','05-12','05-17','05-26','08-28','10-14','11-23'];
function syncRoster(data, d, memo) {
    let changed = false;
    const set = (row, key, value) => { if (row[key] !== value) { row[key] = value; changed = true; } };
    const main = data.settings.find(r => r.id === 'main');
    if (main && (!Array.isArray(main.holidays) || !main.holidays.length)) { main.holidays = GE_HOLIDAYS.slice(); changed = true; } if (main && d.company && main.company !== d.company) set(main, 'company', d.company);
    const units = new Map(data.units.map(u => [u.id, u]));
    d.branches.forEach((b, i) => { const u = units.get(b.id); if (u) set(u, 'name', b.name); else { data.units.push({ ...unitRow(b, i), geoMode: 'off' }); changed = true; } });
    const employees = new Map(data.employees.map(e => [e.id, e])), users = new Map(data.users.map(u => [u.employeeId, u])), live = new Set();
    for (const p of d.employees) {
        live.add(p.id);
        let e = employees.get(p.id), u = users.get(p.id);
        if (!e) {
            e = { id: p.id, firstName: p.firstName, lastName: p.lastName, unitId: p.unitId || d.branches[0]?.id || 'org', managerId: p.id === main.directorId ? null : supervisor(d.employees, p, main.directorId), positionId: p.role, status: 'active',
                tabelNo: 'T-' + String(data.employees.length + 1).padStart(3, '0'), contractType: 'open', hireDate: p.hireDate || new Date().toISOString().slice(0, 10), workRate: 40, salary: 0, payType: 'monthly', attrs: [], pid: '', phone: '', email: '' };
            data.employees.push(e); changed = true;
        }
        set(e, 'firstName', p.firstName); set(e, 'lastName', p.lastName); if (p.phone && !e.phone) set(e, 'phone', p.phone); if (p.email && !e.email) set(e, 'email', p.email);
        if (!u) { u = { id: 'a-' + p.id, username: 'a-' + p.id, employeeId: p.id, role: p.role, active: true }; data.users.push(u); changed = true; }
        else if (memo.roles[p.id] !== p.role) set(u, 'role', p.role);
        if (memo.off[p.id]) { set(u, 'active', true); }
        if (memo.roles[p.id] !== p.role || memo.off[p.id]) { memo.roles[p.id] = p.role; delete memo.off[p.id]; memo.dirty = true; }
    }
    // people who left Laravel (or lost every HR role) can no longer sign in; their history stays
    for (const u of data.users) if (!live.has(u.employeeId) && u.active !== false) { u.active = false; memo.off[u.employeeId] = true; memo.dirty = true; changed = true; }
    if (!live.has(main.directorId) && d.directorId) { main.directorId = d.directorId; changed = true; }
    return changed;
}
const isSample = row => row && (row.simulation === true || row.training === true);

async function prepare(input, env, d, samples, ctx) {
    const bucket = env.BUCKET;
    if (!await bucket.head(SOURCE)) await bucket.put(SOURCE, JSON.stringify(sourceWorkspace(d)), { onlyIf: new Headers({ 'If-None-Match': '*' }) });
    if (!await bucket.head(STATE)) {
        // the Worker creates its shared workspace itself when its entrance is opened for the first time
        const pending = [];
        await worker.fetch(new Request(input.origin + '/simulation', { method: 'GET' }), env, { waitUntil: p => pending.push(p) });
        await Promise.all(pending);
        if (!await bucket.head(STATE)) throw new Error('HR workspace could not be created');
        for (let i = 0; i < 4; i++) {
            const object = await bucket.get(STATE), state = await object.json(), data = state.data;
            const main = data.settings.find(r => r.id === 'main');
            main.company = d.company || main.company;
            for (const e of data.employees) { const p = d.employees.find(x => x.id === e.id); if (p) { e.pid = p.pid || ''; e.salary = 0; if (p.hireDate) e.hireDate = p.hireDate; } }
            data.employees.forEach((e, i) => { if (/^SIM-\d+$/.test(e.tabelNo || '')) e.tabelNo = 'T-' + String(i + 1).padStart(3, '0'); });
            // branch coordinates in the fresh workspace are placeholders: location checks start switched off
            for (const u of data.units) { if (u.type === 'branch') { u.geoMode = 'off'; delete u.lat; delete u.lng; delete u.radius; } }
            if (!samples) for (const table of Object.keys(data)) if (Array.isArray(data[table]) && table !== 'settings') data[table] = data[table].filter(r => !isSample(r));
            if (await bucket.put(STATE, JSON.stringify(state), { onlyIf: new Headers({ 'If-Match': object.httpEtag }) })) break;
        }
    }
    // warm process: the roster was already checked against this very workspace version and this very Laravel roster
    const syncKey = ctx ? crypto.createHash('sha256').update(input.dataDir + '\n' + JSON.stringify(d)).digest('hex') : null;
    if (ctx?.sync && ctx.sync.key === syncKey) {
        const head = await bucket.head(STATE);
        if (head && head.etag === ctx.sync.etag) return;
    }
    if (ctx) ctx.sync = null;
    const note = await bucket.get(ROSTER), saved = note ? await note.json() : null;
    for (let i = 0; i < 4; i++) {
        const memo = { roles: { ...(saved?.roles || {}) }, off: { ...(saved?.off || {}) }, dirty: false };
        const object = await bucket.get(STATE), state = await object.json();
        // first run: the workspace was just built from this very roster
        if (!saved) for (const u of state.data.users) { memo.roles[u.employeeId] = u.role; memo.dirty = true; }
        const changed = syncRoster(state.data, d, memo);
        let etag = object.etag;
        if (changed) {
            const written = await bucket.put(STATE, JSON.stringify(state), { onlyIf: new Headers({ 'If-Match': object.httpEtag }) });
            if (!written) continue;
            etag = written.etag;
        }
        if (memo.dirty) await bucket.put(ROSTER, JSON.stringify({ roles: memo.roles, off: memo.off }));
        if (ctx) ctx.sync = { key: syncKey, etag };
        break;
    }
}

async function session(env, actor, seed, key) {
    const hex = crypto.createHmac('sha256', key).update('laravel-session/v1/' + seed).digest('hex');
    const token = [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20, 32)].join('-');
    // the same for every parallel request of one sign-in, so the page and its first save agree
    const viewKey = crypto.createHmac('sha256', key).update('view/v1/' + seed + '/' + actor.employeeId).digest('hex').slice(0, 32);
    const current = await env.BUCKET.get(SESSIONS + token), row = current ? await current.json() : null;
    if (!row || row.employeeId !== actor.employeeId || row.expires - Date.now() < SESSION_MS / 2)
        await env.BUCKET.put(SESSIONS + token, JSON.stringify({ employeeId: actor.employeeId, expires: Date.now() + SESSION_MS, viewKey }));
    // old sign-ins are swept now and then
    if (Math.random() < 0.02) {
        const { objects } = await env.BUCKET.list({ prefix: SESSIONS, limit: 1000 });
        for (const o of objects) { if (o.key === SESSIONS + token) continue; const r = await env.BUCKET.get(o.key), old = r && await r.json().catch(() => null); if (!old || !(old.expires > Date.now())) await env.BUCKET.delete(o.key); }
    }
    return token;
}

export async function handle(input, ctx = null) {
    const prefix = input.prefix || '/hr', assetPrefix = input.assetPrefix || '/hr-app';
    const names = JSON.parse(fs.readFileSync(path.join(here, 'assets.json'), 'utf8')), rw = rewriter(names, prefix, assetPrefix);
    const key = secret(input.dataDir);
    const env = { BUCKET: fileBucket(path.join(input.dataDir, 'bucket')), HR_WORKSPACE_KEY: key, HR_DIRECTOR_UID: 'a-' + input.directory.directorId };
    let route = input.path || '/';
    // Laravel is the only way in: the Worker's own number + PIN form, the director's SMS space and its practice copy stay closed.
    if (/^\/(?:director|director-demo|api\/director|api\/letters|api\/simulation\/login|simulation)(?:\/|$)/.test(route)) { return plain(404, 'გვერდი ვერ მოიძებნა.'); }
    await prepare(input, env, input.directory, !!input.samples, ctx);
    const token = await session(env, input.actor, input.session, key);
    if (route === '/' || route === '/index.html') {
        return { status: 302, headers: { location: /(?:^|&)signin=out(?:&|$)/.test(input.query || '') ? (input.exitUrl || '/') : prefix + '/training', 'cache-control': 'private, no-store' }, bodyBase64: '' };
    }
    const headers = new Headers();
    for (const [name, value] of Object.entries(input.headers || {})) if (value != null && !['cookie', 'authorization', 'host', 'content-length'].includes(name.toLowerCase())) headers.set(name, String(value));
    headers.set('Cookie', '__Host-ghr-trial=' + token);
    const body = input.bodyBase64 ? Buffer.from(input.bodyBase64, 'base64') : null, bodyless = ['GET', 'HEAD'].includes(input.method);
    const request = new Request(input.origin + route + (input.query ? '?' + input.query : ''), { method: input.method, headers, ...(bodyless || !body ? {} : { body, duplex: 'half' }) });
    const pending = [];
    const response = await worker.fetch(request, env, { waitUntil: p => pending.push(Promise.resolve(p).catch(() => { })) });
    let bytes = Buffer.from(await response.arrayBuffer());
    await Promise.all(pending);
    const reply = {};
    response.headers.forEach((value, name) => { if (!['set-cookie', 'strict-transport-security', 'content-length', 'content-encoding'].includes(name)) reply[name] = value; });
    if (reply.location) reply.location = rw.location(reply.location);
    if (reply['content-security-policy']) reply['content-security-policy'] = reply['content-security-policy'].replace(/frame-ancestors[^;]*/, "frame-ancestors 'self'");
    const type = reply['content-type'] || '';
    if (bytes.length && /^text\/html/.test(type) && response.status === 200) {
        const embed = fs.readFileSync(path.join(here, 'embed.js'), 'utf8'), page = bytes.toString('utf8'), at = page.lastIndexOf('</body>');
        if (at > 0) bytes = Buffer.from(page.slice(0, at) + '<script>' + embed.replace(/<\/script/gi, '<\\/script') + '</script>' + page.slice(at), 'utf8');
    }
    if (bytes.length && /^(?:text\/html|text\/javascript|text\/css|application\/manifest\+json)/.test(type)) bytes = Buffer.from(rw.text(bytes.toString('utf8')), 'utf8');
    return { status: response.status, headers: reply, bodyBase64: bytes.toString('base64') };
}
