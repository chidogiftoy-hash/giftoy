// Chat split (2026-12-10): after the engine has validated and stored a chat message (and routed its notices),
// and Laravel has saved it in hr_chat_messages, the message is taken out of the HR workspace file.
// Usage: node chat-sweep.mjs <bucketRoot> <base64 JSON array of message ids>
import { fileBucket } from './bucket.mjs';
const root = process.argv[2] || '', KEY = 'simulation/assigned-workspace-v1.json';
let ids; try { ids = new Set(JSON.parse(Buffer.from(process.argv[3] || '', 'base64').toString('utf8'))); } catch { process.exit(2); }
if (!root || !ids.size) process.exit(2);
const b = fileBucket(root);
for (let i = 0; i < 8; i++) {
    const o = await b.get(KEY); if (!o) process.exit(1);
    const s = await o.json(), d = s.data; let n = 0;
    for (const t of ['igmsg', 'chatmsg']) { const rows = d[t] || [], keep = rows.filter(r => !ids.has(r.id)); n += rows.length - keep.length; d[t] = keep; }
    if (!n) process.exit(0);
    if (await b.put(KEY, JSON.stringify(s), { onlyIf: new Headers({ 'If-Match': o.httpEtag }) })) process.exit(0);
    await new Promise(r => setTimeout(r, 120));
}
process.exit(1);
