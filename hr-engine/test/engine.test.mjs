// node --test hr-engine/test/engine.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { fileBucket } from '../bucket.mjs';
import { rewriter } from '../paths.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), ORIGIN = 'https://shop.example';
const people = () => [
    { id: 'u1', firstName: 'ნინო', lastName: 'ა', role: 'admin', unitId: '' },
    { id: 'u2', firstName: 'გიორგი', lastName: 'ბ', role: 'manager', unitId: 's1' },
    { id: 'u3', firstName: 'ანა', lastName: 'გ', role: 'employee', unitId: 's1' },
    { id: 'u4', firstName: 'ლუკა', lastName: 'დ', role: 'employee', unitId: 's2' },
];
const directory = (employees = people()) => ({ company: 'ტესტი', directorId: 'u1', branches: [{ id: 's1', name: 'ვაკე' }, { id: 's2', name: 'საბურთალო' }], employees });
function site(extra = {}) {
    const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hr-engine-'));
    const call = (who, method, route, { body, headers = {}, dir = directory(), session = 'sess-' + who, query = '' } = {}) => {
        const input = { method, path: route, query, headers: method === 'GET' ? headers : { origin: ORIGIN, 'content-type': 'application/json', ...headers }, bodyBase64: body ? Buffer.from(JSON.stringify(body)).toString('base64') : '',
            origin: ORIGIN, actor: { employeeId: who }, directory: dir, session, dataDir, exitUrl: '/admin', ...extra };
        const r = spawnSync(process.execPath, [path.join(here, '..', 'run.mjs')], { input: JSON.stringify(input), maxBuffer: 64e6 });
        assert.equal(r.status, 0, r.stderr.toString());
        const out = JSON.parse(r.stdout.toString()), text = Buffer.from(out.bodyBase64, 'base64').toString('utf8');
        return { ...out, text, json: () => JSON.parse(text) };
    };
    return { dataDir, call, view: (who, opt) => { const r = call(who, 'GET', '/api/simulation/workspace', opt); assert.equal(r.status, 200); return { data: r.json(), etag: r.headers.etag }; } };
}

test('starts empty from the Laravel roster; pages and files live under the prefixes', () => {
    const s = site();
    const home = s.call('u1', 'GET', '/');
    assert.equal(home.status, 302); assert.equal(home.headers.location, '/hr/training');
    const page = s.call('u1', 'GET', '/training');
    assert.equal(page.status, 200);
    assert.match(page.text, /src="\/hr-app\/original-01\.js\?v=/);
    assert.doesNotMatch(page.text, /(?:src|href)="\/(?!hr-app\/|hr\/|hr")[a-z]/);
    assert.equal(page.headers['set-cookie'], undefined);
    assert.match(page.headers['content-security-policy'], /frame-ancestors 'self';/);
    const { data } = s.view('u1');
    assert.equal(data.settings[0].company, 'ტესტი'); assert.equal(data.settings[0].directorId, 'u1');
    assert.deepEqual(data.employees.map(e => e.id).sort(), ['u1', 'u2', 'u3', 'u4']);
    assert.deepEqual(Object.fromEntries(data.users.map(u => [u.employeeId, u.role])), { u1: 'admin', u2: 'manager', u3: 'employee', u4: 'employee' });
    assert.equal(data.employees.find(e => e.id === 'u3').managerId, 'u2');
    assert.ok(data.employees.every(e => /^T-\d{3}$/.test(e.tabelNo)));
    assert.ok(data.units.filter(u => u.type === 'branch').every(u => u.geoMode === 'off' && u.lat === undefined));
    for (const table of ['shifts', 'attendance', 'applications', 'tests', 'surveys', 'ratingAppeals']) assert.deepEqual((data[table] || []).filter(r => r.simulation || r.training), [], table);
    assert.equal(fs.statSync(path.join(s.dataDir, 'workspace.key')).mode & 0o077, 0);
});

test('samples can be kept on request', () => {
    const { data } = site({ samples: true }).view('u1');
    assert.ok(data.shifts.some(r => r.simulation));
});

test('the roster follows Laravel: new people, role changes, removals', () => {
    const s = site(); s.view('u1');
    const next = people(); next.push({ id: 'u9', firstName: 'ახალი', lastName: 'ე', role: 'employee', unitId: 's2' });
    next.find(p => p.id === 'u3').role = 'manager'; next.find(p => p.id === 'u2').firstName = 'გია';
    const gone = next.filter(p => p.id !== 'u4');
    const { data } = s.view('u1', { dir: directory(gone) });
    assert.ok(data.employees.some(e => e.id === 'u9' && e.unitId === 's2'));
    assert.equal(data.users.find(u => u.employeeId === 'u3').role, 'manager');
    assert.equal(data.employees.find(e => e.id === 'u2').firstName, 'გია');
    assert.equal(data.users.find(u => u.employeeId === 'u4').active, false);
    assert.ok(data.employees.some(e => e.id === 'u4'), 'history of a removed person stays');
    // the removed person's own session is closed by the engine
    assert.equal(s.call('u4', 'GET', '/api/simulation/workspace', { dir: directory(gone) }).status, 403);
    // …and opens again when Laravel brings them back
    assert.equal(s.call('u4', 'GET', '/api/simulation/workspace', { dir: directory(next) }).status, 200);
    // a role set inside HR is kept while Laravel's role stays the same
    const admin = s.view('u1', { dir: directory(next) }), user = admin.data.users.find(u => u.employeeId === 'u9');
    const edit = s.call('u1', 'PATCH', '/api/simulation/workspace', { dir: directory(next), headers: { 'if-match': admin.etag }, body: [['users', user.id, user, { ...user, role: 'manager' }]] });
    assert.equal(edit.status, 204);
    assert.equal(s.view('u1', { dir: directory(next) }).data.users.find(u => u.employeeId === 'u9').role, 'manager');
});

test('writes obey the HR rules; foreign origins and closed addresses are refused', () => {
    const s = site(); s.view('u1');
    const ana = s.view('u3'), settings = ana.data.settings[0];
    assert.equal(ana.data.employees.find(e => e.id === 'u2').salary, undefined);
    assert.equal(ana.data.employees.find(e => e.id === 'u3').salary, 0);
    assert.equal(s.call('u3', 'PATCH', '/api/simulation/workspace', { headers: { 'if-match': ana.etag }, body: [['settings', 'main', settings, { ...settings, paidDays: 99 }]] }).status, 403);
    const note = { id: 'n1', employeeId: 'u1', text: 'გამარჯობა', type: 'info', at: new Date().toISOString(), read: false };
    // Laravel refuses a foreign origin first (403); the engine on its own does not accept it either
    assert.equal(s.call('u3', 'PATCH', '/api/simulation/workspace', { headers: { origin: 'https://evil.example' }, body: [['notifications', 'n1', null, note]] }).status, 422);
    assert.ok(!s.view('u1').data.notifications?.some(n => n.id === 'n1'));
    assert.equal(s.call('u3', 'PATCH', '/api/simulation/workspace', { body: [['notifications', 'n1', null, note]] }).status, 204);
    assert.ok(s.view('u1').data.notifications.some(n => n.id === 'n1'));
    for (const route of ['/director', '/director/sign-in', '/director-demo', '/api/director/auth/status', '/api/letters/training/key', '/api/simulation/login', '/simulation'])
        assert.equal(s.call('u1', 'GET', route).status, 404, route);
    const out = s.call('u1', 'GET', '/', { query: 'signin=out' });
    assert.equal(out.status, 302); assert.equal(out.headers.location, '/admin');
});

test('one sign-in keeps one view key across parallel requests; another person gets another session', () => {
    const s = site();
    const a = s.call('u3', 'GET', '/api/simulation/workspace'), b = s.call('u3', 'GET', '/api/simulation/workspace');
    assert.equal(a.headers['x-hr-simulation-session'], b.headers['x-hr-simulation-session']);
    const other = s.call('u2', 'GET', '/api/simulation/workspace', { session: 'sess-u3' });   // same browser, account switched in Laravel
    assert.notEqual(other.headers['x-hr-simulation-session'], a.headers['x-hr-simulation-session']);
    assert.equal(other.headers['x-hr-simulation-user'], 'a-u2');
});

test('file bucket: conditional writes', async () => {
    const bucket = fileBucket(fs.mkdtempSync(path.join(os.tmpdir(), 'hr-bucket-')));
    assert.equal(await bucket.get('a/b.json'), null);
    const first = await bucket.put('a/b.json', '{"n":1}', { onlyIf: new Headers({ 'If-None-Match': '*' }) });
    assert.ok(first.httpEtag);
    assert.equal(await bucket.put('a/b.json', '{"n":2}', { onlyIf: new Headers({ 'If-None-Match': '*' }) }), null);
    assert.equal(await bucket.put('a/b.json', '{"n":2}', { onlyIf: new Headers({ 'If-Match': '"stale"' }) }), null);
    assert.ok(await bucket.put('a/b.json', '{"n":3}', { onlyIf: new Headers({ 'If-Match': first.httpEtag }) }));
    assert.deepEqual(await (await bucket.get('a/b.json')).json(), { n: 3 });
    await bucket.put('a/c', 'x'); await bucket.put('z', 'y');
    assert.deepEqual((await bucket.list({ prefix: 'a/' })).objects.map(o => o.key), ['a/b.json', 'a/c']);
    await bucket.delete('a/c');
    assert.equal(await bucket.head('a/c'), null);
});

test('path rewriting', () => {
    const rw = rewriter(['/original-01.js', '/index.html', '/app-icons/x.png']);
    assert.equal(rw.text(`fetch('/api/simulation/workspace');location.href='/training';a="/original-01.js?v=1";b='/unknown';c="//cdn.example/x.js"`),
        `fetch('/hr/api/simulation/workspace');location.href='/hr/training';a="/hr-app/original-01.js?v=1";b='/unknown';c="//cdn.example/x.js"`);
    assert.equal(rw.location('/training'), '/hr/training'); assert.equal(rw.location('/?signin=out'), '/hr?signin=out'); assert.equal(rw.location('https://x.example/'), 'https://x.example/');
});
