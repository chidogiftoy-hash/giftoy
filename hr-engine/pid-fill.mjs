// Personal numbers (2026-12-11): fills an employee's empty personal number (pid) from the site's user profile.
// Input on stdin: JSON {"u<users.id>": "<11 digits>"}. An existing pid is never changed; a number already used by
// another employee is skipped. Usage: node pid-fill.mjs <bucketRoot>
import fs from 'node:fs';
import { fileBucket } from './bucket.mjs';
const root = process.argv[2] || '';
if (!root || !fs.existsSync(root)) process.exit(2);
if (process.getuid && process.getuid() === 0) { const st = fs.statSync(root); process.setgid(st.gid); process.setuid(st.uid); }
const KEY = 'simulation/assigned-workspace-v1.json';
let raw = ''; for await (const c of process.stdin) raw += c;
let map = {}; try { map = JSON.parse(raw) || {}; } catch { process.exit(3); }
const b = fileBucket(root);
for (let i = 0; i < 8; i++) {
    const o = await b.get(KEY); if (!o) process.exit(1);
    const s = await o.json(), d = s.data;
    const used = new Set((d.employees || []).map(e => String(e.pid || '').trim()).filter(Boolean));
    let n = 0;
    for (const e of d.employees || []) {
        if (String(e.pid || '').trim()) continue;
        const p = String(map[e.id] || '');
        if (!/^\d{11}$/.test(p) || used.has(p)) continue;
        e.pid = p; used.add(p); n++;
    }
    if (!n) { console.log('filled=0'); process.exit(0); }
    if (await b.put(KEY, JSON.stringify(s), { onlyIf: new Headers({ 'If-Match': o.httpEtag }) })) { console.log('filled=' + n); process.exit(0); }
    await new Promise(r => setTimeout(r, 150));
}
console.log('busy'); process.exit(1);
