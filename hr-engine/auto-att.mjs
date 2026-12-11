// Auto attendance by roster (2026-12-11): for employees with autoAtt, records arrival at the scheduled shift start
// and departure at the scheduled end. Skips days without a shift, approved leave/sick/decret days, and days the
// employee already has a record for (own check-in wins). Rows carry autoSched:true and a note.
// Usage: node auto-att.mjs <bucketRoot> [--dry] [--now=ISO]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileBucket } from './bucket.mjs';
const root = process.argv[2] || '', DRY = process.argv.includes('--dry');
const nowArg = process.argv.find(a => a.startsWith('--now='));
const KEY = 'simulation/assigned-workspace-v1.json', H = 3600000, DAY = 24 * H;
if (!root || !fs.existsSync(root)) process.exit(2);
// write as the owner of the data (the scheduler runs as root; the engine must keep owning its files)
if (process.getuid && process.getuid() === 0) { const st = fs.statSync(root); process.setgid(st.gid); process.setuid(st.uid); }
const NOW = nowArg ? Date.parse(nowArg.slice(6)) : Date.now();
const logFile = path.join(path.dirname(root), 'auto-att.log');
const log = s => { if (DRY) { console.log(s); return; } try { fs.appendFileSync(logFile, new Date().toISOString() + ' ' + s + '\n'); } catch { } };
const dayStart = d => Date.parse(d + 'T00:00:00Z') - 4 * H;
const dayOf = ms => new Date(ms + 4 * H).toISOString().slice(0, 10);
const mins = t => t === '24:00' ? 1440 : (/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t || '') ? +t.slice(0, 2) * 60 + +t.slice(3) : NaN);
function span(day, sc) { const m = dayStart(day), a = mins(sc?.start), b = mins(sc?.end); if (![m, a, b].every(Number.isFinite)) return null; return [m + a * 60000, m + b * 60000 + (b <= a ? DAY : 0)]; }
// whole-day absences only: overtime and hour-based requests do not cancel the shift
const onLeave = (d, e, day) => (d.applications || []).some(a => a.employeeId === e.id && a.status === 'approved' && a.type !== 'overtime' &&
    !a.hours && a.from <= day && (a.to || a.from) >= day) || (e.decretFrom && e.decretFrom <= day && (!e.decretTo || e.decretTo >= day));
const gone = e => !!e.terminatedAt || ['terminated', 'fired', 'inactive', 'archived'].includes(String(e.status || ''));
const uid = () => crypto.randomBytes(9).toString('base64').replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 12);
const iso = ms => new Date(ms).toISOString();

function plan(d) {
    const out = [], sch = new Map((d.schedules || []).map(s => [s.id, s]));
    const flagged = (d.employees || []).filter(e => e.autoAtt && !gone(e));
    // the flag counts from the day it was switched on: no back-filling of earlier days
    for (const e of flagged) if (!seen[e.id]) { seen[e.id] = NOW; seenChanged = true; }
    for (const id of Object.keys(seen)) if (!flagged.some(e => e.id === id)) { delete seen[id]; seenChanged = true; }
    const att = d.attendance || [];
    for (const e of flagged) {
        for (const day of [dayOf(NOW - DAY), dayOf(NOW)]) {
            const sh = (d.shifts || []).find(s => s.employeeId === e.id && s.date === day), sc = sh && sch.get(sh.scheduleId), sp = span(day, sc);
            if (!sp || NOW < sp[0] || NOW - sp[0] > 20 * H || sp[0] < dayStart(dayOf(seen[e.id]))) continue;
            if (onLeave(d, e, day)) continue;
            if (att.some(a => a.employeeId === e.id && a.date === day && (a.kind || 'shift') === 'shift')) continue;
            if (att.some(a => a.employeeId === e.id && a.in && !a.out)) continue; // an open record of their own
            const done = NOW >= sp[1];
            out.push(['add', { id: uid(), employeeId: e.id, unitId: sh.unitId || e.unitId, kind: 'shift', date: day, in: iso(sp[0]), out: done ? iso(sp[1]) : null,
                breaks: [], accuracy: null, inOffice: null, autoSched: true, ...(done ? { autoOut: true } : {}),
                note: 'ავტომატური (გრაფიკით) · ' + sc.start + '–' + sc.end }]);
        }
    }
    for (const a of att) {
        if (!a.autoSched || a.out || a.editedAt) continue;
        const e = (d.employees || []).find(x => x.id === a.employeeId);
        const sh = (d.shifts || []).find(s => s.employeeId === a.employeeId && s.date === a.date), sp = span(a.date, sh && sch.get(sh.scheduleId));
        if (!sp || !e || onLeave(d, e, a.date)) { out.push(['drop', a]); continue; } // shift removed or leave approved later
        if (NOW >= sp[1]) out.push(['close', { ...a, out: iso(sp[1]), autoOut: true }]);
    }
    return out;
}

const seenFile = path.join(path.dirname(root), 'auto-att-seen.json');
let seen = {}, seenChanged = false; try { seen = JSON.parse(fs.readFileSync(seenFile, 'utf8')) || {}; } catch { }
const saveSeen = () => { if (seenChanged && !DRY) try { fs.writeFileSync(seenFile + '.tmp', JSON.stringify(seen)); fs.renameSync(seenFile + '.tmp', seenFile); } catch { } };
process.on('exit', saveSeen);
const b = fileBucket(root);
for (let i = 0; i < 8; i++) {
    const o = await b.get(KEY); if (!o) process.exit(1);
    const s = await o.json(), d = s.data, todo = plan(d);
    if (!todo.length) { if (DRY) console.log('nothing to do'); process.exit(0); }
    d.attendance ??= [];
    for (const [k, r] of todo) {
        if (k === 'add') d.attendance.push(r);
        else if (k === 'close') d.attendance[d.attendance.findIndex(x => x.id === r.id)] = r;
        else d.attendance = d.attendance.filter(x => x.id !== r.id);
    }
    const lines = todo.map(([k, r]) => k + ' ' + r.employeeId + ' ' + r.date + ' in=' + r.in + ' out=' + r.out);
    if (DRY) { lines.forEach(l => console.log(l)); process.exit(0); }
    if (await b.put(KEY, JSON.stringify(s), { onlyIf: new Headers({ 'If-Match': o.httpEtag }) })) { lines.forEach(log); process.exit(0); }
    await new Promise(r => setTimeout(r, 150));
}
log('busy: gave up after 8 tries');
process.exit(1);
