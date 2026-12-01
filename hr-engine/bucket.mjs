// File-system stand-in for the R2 bucket the Worker was written against.
// One file per object plus a small sidecar with its ETag; conditional writes are serialised with a lock.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export function fileBucket(root) {
    fs.mkdirSync(root, { recursive: true });
    const file = key => { if (typeof key !== 'string' || !key || key.includes('\0')) throw new Error('bad key'); return path.join(root, encodeURIComponent(key).replace(/%2F/gi, path.sep).replace(/\*/g, '%2A')) + '.obj'; };
    const keyOf = full => decodeURIComponent(path.relative(root, full).slice(0, -4).split(path.sep).join('%2F'));
    const meta = full => { try { return JSON.parse(fs.readFileSync(full + '.meta', 'utf8')); } catch { return null; } };
    const view = (key, full, withBody) => {
        const m = meta(full); if (!m || !fs.existsSync(full)) return null;
        const o = { key, size: m.size, etag: m.etag, httpEtag: '"' + m.etag + '"', customMetadata: m.customMetadata || {}, httpMetadata: m.httpMetadata || {}, uploaded: new Date(m.at) };
        if (withBody) { const body = fs.readFileSync(full); o.text = async () => body.toString('utf8'); o.json = async () => JSON.parse(body.toString('utf8')); o.arrayBuffer = async () => body.buffer.slice(body.byteOffset, body.byteOffset + body.length); Object.defineProperty(o, 'body', { get: () => new Blob([body]).stream() }); }
        return o;
    };
    const strip = v => String(v).trim().replace(/^W\//, '').replace(/^"|"$/g, '');
    const allowed = (onlyIf, cur) => {
        if (!onlyIf) return true;
        const im = onlyIf instanceof Headers ? onlyIf.get('If-Match') : onlyIf.etagMatches, inm = onlyIf instanceof Headers ? onlyIf.get('If-None-Match') : onlyIf.etagDoesNotMatch;
        if (im != null && !(cur && (im === '*' || strip(im) === cur.etag))) return false;
        if (inm != null && cur && (inm === '*' || strip(inm) === cur.etag)) return false;
        return true;
    };
    const lockPath = path.join(root, '.lock');
    function locked(work) {
        const until = Date.now() + 15000;
        for (;;) {
            try { fs.mkdirSync(lockPath); break; }
            catch (e) {
                if (e.code !== 'EEXIST') throw e;
                try { if (Date.now() - fs.statSync(lockPath).mtimeMs > 30000) fs.rmdirSync(lockPath); } catch { }
                if (Date.now() > until) throw new Error('HR storage is busy');
                Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 15);
            }
        }
        try { return work(); } finally { try { fs.rmdirSync(lockPath); } catch { } }
    }
    return {
        async get(key) { return view(key, file(key), true); },
        async head(key) { return view(key, file(key), false); },
        async put(key, value, opt = {}) {
            const full = file(key);
            const body = typeof value === 'string' ? Buffer.from(value, 'utf8') : Buffer.from(value instanceof ArrayBuffer ? new Uint8Array(value) : value);
            return locked(() => {
                if (!allowed(opt.onlyIf, view(key, full, false))) return null;
                fs.mkdirSync(path.dirname(full), { recursive: true });
                const tmp = full + '.' + crypto.randomUUID() + '.tmp';
                fs.writeFileSync(tmp, body); fs.renameSync(tmp, full);
                fs.writeFileSync(full + '.meta', JSON.stringify({ etag: crypto.randomUUID().replace(/-/g, ''), size: body.length, at: Date.now(), customMetadata: opt.customMetadata, httpMetadata: opt.httpMetadata }));
                return view(key, full, false);
            });
        },
        async delete(keys) { for (const key of [].concat(keys)) { const full = file(key); locked(() => { for (const f of [full, full + '.meta']) try { fs.unlinkSync(f); } catch { } }); } },
        async list({ prefix = '', limit = 1000, cursor } = {}) {
            const found = [];
            (function walk(dir) { let entries; try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; } for (const e of entries) { const p = path.join(dir, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.obj')) { const k = keyOf(p); if (k.startsWith(prefix)) found.push([k, p]); } } })(root);
            found.sort((a, b) => a[0] < b[0] ? -1 : 1);
            const start = cursor ? found.findIndex(([k]) => k > cursor) : 0, from = start < 0 ? found.length : start, page = found.slice(from, from + limit);
            return { objects: page.map(([k, p]) => view(k, p, false)).filter(Boolean), truncated: from + limit < found.length, cursor: page.at(-1)?.[0] };
        },
    };
}
