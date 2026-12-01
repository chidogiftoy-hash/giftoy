// In-memory stand-in for what Laravel does around the engine (app/Services/Cash/CashEngine.php):
// keeps the ledger row, the history table and the shift archive, and answers the engine's `need` requests.
import { spawnSync } from 'node:child_process';

export function createStore(script, node = 'node') {
    const db = { ledger: null, events: [], archive: new Map() };
    function once(input) {
        const run = spawnSync(node, [script], { input: JSON.stringify(input), maxBuffer: 1 << 30 });
        if (run.status !== 0) throw new Error('engine crashed: ' + run.stderr.toString());
        return JSON.parse(run.stdout.toString());
    }
    function handle(base) {
        const url = new URL(base.path, 'https://cash.invalid');
        let body = {}; try { body = base.body ? JSON.parse(base.body) : {}; } catch { }
        // like CashEngine::historyFor: one shift's history only for the manager's record view and for finishing a deposit
        const ref = base.method === 'GET' && url.pathname === '/api/control/shift' ? url.searchParams.get('id') : base.method === 'POST' && url.pathname === '/api/employee/deposit' ? body.id : null;
        let events = typeof ref === 'string' ? db.events.filter(row => row.shift === ref).map(row => row.payload) : [], auditPaged = false;
        if (url.pathname === '/api/control/audit') {
            const month = url.searchParams.get('month') || new Date(Date.now() + 14400000).toISOString().slice(0, 7), page = Number(url.searchParams.get('page') || 0) || 0;
            events = db.events.filter(row => row.day.startsWith(month)).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(page * 50, page * 50 + 51).map(row => row.payload);
            auditPaged = true;
        }
        const loaded = { ids: [], ranges: [], photos: [], all: false }, archived = new Map();
        let out;
        for (let round = 0; round < 6; round++) {
            out = once({ ...base, ledger: db.ledger, events, archived: [...archived.values()], loaded, auditPaged });
            if (!out.need) break;
            const need = out.need, take = row => archived.set(row.id, row.payload);
            if (need.all) { loaded.all = true; db.archive.forEach(take); events = db.events.map(row => row.payload); auditPaged = false; }
            for (const id of need.ids || []) { loaded.ids.push(id); if (db.archive.has(id)) take(db.archive.get(id)); }
            if (need.range) { loaded.ranges.push(need.range); db.archive.forEach(row => { if (row.day >= need.range[0] && row.day <= need.range[1]) take(row); }); }
            if (need.photo) { loaded.photos.push(need.photo); db.archive.forEach(row => { if (row.photos.split(' ').includes(need.photo)) take(row); }); }
        }
        if (out.need) throw new Error('engine kept asking for rows: ' + JSON.stringify(out.need));
        if (out.dirty) {
            db.ledger = out.ledger;
            for (const row of out.events || []) if (!db.events.some(e => e.id === row.id)) db.events.push(row);
            for (const row of out.archivePut || []) db.archive.set(row.id, row);
            for (const id of out.archiveDelete || []) db.archive.delete(id);
        }
        return out;
    }
    return { db, handle };
}
