// Builds the two generated parts from the untouched CHIDO HR v102 source in ./source:
//   hr-engine/worker.mjs   – the original Worker bundle (scripts/build-worker.mjs, unchanged)
//   public/hr-app/*        – the static files, with absolute paths moved under the Laravel prefixes
// Run:  node hr-engine/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { rewriter } from './paths.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), out = path.resolve(here, '..', 'public', 'hr-app');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hr-build-'));
fs.cpSync(path.join(here, 'source'), tmp, { recursive: true });
execFileSync(process.execPath, [path.join(tmp, 'scripts', 'build-worker.mjs')], { stdio: 'inherit' });
fs.copyFileSync(path.join(tmp, 'dist', 'server', 'index.js'), path.join(here, 'worker.mjs'));

const dist = path.join(here, 'source', 'dist'), names = [];
(function walk(dir) { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) walk(p); else names.push('/' + path.relative(dist, p).split(path.sep).join('/')); } })(dist);
fs.writeFileSync(path.join(here, 'assets.json'), JSON.stringify(names.sort()));
const rw = rewriter(names);
// The only edits to the delivered copy besides paths. Each must match exactly once, or the build stops.
const FIXES = {
    // After the answer deadline every signed-in browser tried to auto-confirm last month for all colleagues it can see.
    // The engine lets a person write only their own confirmation (an admin: anyone's), so staff got a save error on opening.
    '/original-03.js': [["col.employees.filter(e=>PC.subject(e,m)&&!PC.get(m,e.id))", "col.employees.filter(e=>PC.subject(e,m)&&!PC.get(m,e.id)&&(e.id===S.emp.id||S.me.role==='admin'))"]],
};
const fixed = (name, text) => { for (const [from, to] of FIXES[name] || []) { if (text.split(from).length !== 2) throw new Error('fix no longer matches in ' + name); text = text.replace(from, to); } return text; };
fs.rmSync(out, { recursive: true, force: true });
let count = 0;
for (const name of names) {
    if (name.endsWith('.html')) continue;                    // pages are answered by the engine (access is checked first)
    const from = path.join(dist, name), to = path.join(out, name);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    if (/\.(js|css|webmanifest)$/.test(name)) fs.writeFileSync(to, rw.text(fixed(name, fs.readFileSync(from, 'utf8'))));
    else fs.copyFileSync(from, to);
    count++;
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log('worker.mjs built;', count, 'static files written to public/hr-app');
