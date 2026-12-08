// CHIDO HR engine, warm: serves engine.mjs handle() over a unix socket, so a request no longer pays for
// starting Node, loading the 1.9 MB Worker and re-checking the roster when nothing changed.
//
// Started by app/Services/Hr/HrEngine.php:  node daemon.mjs <dataDir>/engine.sock
// Protocol: the client sends the same JSON as run.mjs reads on stdin and closes its sending side;
// the reply is the same JSON run.mjs prints ({ status, headers, bodyBase64 }) or { engineError } on failure.
// Requests are answered one at a time, in arrival order (file bucket, one CPU).
// It stops by itself when its code changes, after 30 idle minutes, after 20000 requests, when memory grows,
// or when its socket file is gone or replaced; the next request starts a fresh one (HrEngine.php uses run.mjs meanwhile).
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const sock = process.argv[2] || '';
if (!path.isAbsolute(sock)) process.exit(2);
const dir = path.dirname(sock), logFile = path.join(dir, 'engine.log'), pidFile = path.join(dir, 'engine.pid');
const log = line => { try { fs.appendFileSync(logFile, new Date().toISOString() + ' pid=' + process.pid + ' ' + line + '\n'); } catch { } };
try { if (fs.statSync(logFile).size > 1024 * 1024) fs.renameSync(logFile, logFile + '.1'); } catch { }

const CODE = ['daemon.mjs', 'engine.mjs', 'run.mjs', 'worker.mjs', 'bucket.mjs', 'paths.mjs', 'assets.json', 'embed.js'].map(f => path.join(here, f));
const stamp = () => CODE.map(f => { try { const s = fs.statSync(f); return s.size + ':' + s.mtimeMs; } catch { return '-'; } }).join('|');
const born = stamp();
const { handle } = await import('./engine.mjs');

const IDLE_MS = 30 * 60 * 1000, MAX_REQUESTS = 20000, MAX_RSS = 700 * 1024 * 1024, MAX_BUSY_MS = 55 * 1000, MAX_INPUT = 64 * 1024 * 1024;
const ctx = {};
let chain = Promise.resolve(), served = 0, busySince = 0, lastAt = Date.now(), closing = false, ino = null, open = 0;

const ours = () => { try { return ino !== null && fs.statSync(sock).ino === ino; } catch { return false; } };
// stop taking new requests, answer the ones already here, then leave
function finish(reason) {
    if (closing) return;
    closing = true;
    log('stop: ' + reason + ' (served ' + served + ')');
    // Node removes the socket file on close: only close a socket file that is still ours
    if (ours()) server.close(); else server.unref();
    const until = Date.now() + 70 * 1000;
    const leave = () => {
        if ((open > 0 || busySince) && Date.now() < until) return setTimeout(leave, 50);
        try { if (fs.readFileSync(pidFile, 'utf8') === String(process.pid)) fs.unlinkSync(pidFile); } catch { }
        process.exit(0);
    };
    chain.finally(leave);
}

async function serve(conn, raw) {
    if (conn.destroyed) return;
    if (!raw.length) { conn.end(); return; }
    busySince = Date.now();
    let reply;
    try {
        reply = JSON.stringify(await handle(JSON.parse(raw.toString('utf8')), ctx));
    } catch (error) {
        reply = JSON.stringify({ engineError: String(error?.stack || error).slice(0, 2000) });
        log('request failed: ' + String(error?.message || error).slice(0, 300));
    }
    busySince = 0;
    served++;
    lastAt = Date.now();
    await new Promise(resolve => {
        if (conn.destroyed) return resolve();
        conn.once('error', resolve);
        conn.once('close', resolve);
        conn.end(reply, resolve);
    });
    if (stamp() !== born) finish('code changed');
    else if (served >= MAX_REQUESTS) finish('request limit');
    else if (process.memoryUsage().rss > MAX_RSS) finish('memory ' + Math.round(process.memoryUsage().rss / 1048576) + ' MB');
}

const server = net.createServer({ allowHalfOpen: true }, conn => {
    open++;
    conn.once('close', () => { open--; });
    const parts = [];
    let size = 0;
    conn.on('error', () => { });
    conn.on('data', chunk => { size += chunk.length; if (size > MAX_INPUT) conn.destroy(); else parts.push(chunk); });
    conn.on('end', () => { chain = chain.then(() => serve(conn, Buffer.concat(parts))).catch(() => { }); });
});

function listen(again) {
    server.once('error', error => {
        if (error.code !== 'EADDRINUSE' || !again) { log('cannot listen: ' + error.code); process.exit(1); }
        // a socket file is there: another warm engine answers (leave), or it is left over (replace it)
        const probe = net.connect(sock);
        probe.once('connect', () => { probe.end(); process.exit(0); });
        probe.once('error', () => { try { fs.unlinkSync(sock); } catch { } listen(false); });
    });
    server.listen(sock);
}
server.once('listening', () => {
    try { fs.chmodSync(sock, 0o600); ino = fs.statSync(sock).ino; fs.writeFileSync(pidFile, String(process.pid)); } catch { }
    log('ready, node ' + process.version);
});
listen(true);

setInterval(() => {
    if (busySince && Date.now() - busySince > MAX_BUSY_MS) { log('stop: request stuck'); process.exit(1); }
    if (closing || ino === null) return;
    if (!ours()) return finish('socket file gone or replaced');
    if (!busySince && Date.now() - lastAt > IDLE_MS) finish('idle');
}, 5000);
for (const signal of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.on(signal, () => finish(signal));
