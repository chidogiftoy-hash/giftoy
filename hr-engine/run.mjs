// CHIDO HR engine bridge, one request per Node process.
//
// The logic lives in engine.mjs (handle). daemon.mjs serves the same handle() from one warm process;
// Laravel (app/Services/Hr/HrEngine.php) uses this script when the warm process is not answering.
//
// stdin  : JSON { method, path, query, headers, bodyBase64, origin, actor, directory, session, dataDir, prefix, assetPrefix, samples }
// stdout : JSON { status, headers, bodyBase64 }
import fs from 'node:fs';
import { handle } from './engine.mjs';

const input = JSON.parse(fs.readFileSync(0, 'utf8'));
try {
    process.stdout.write(JSON.stringify(await handle(input)));
} catch (error) {
    process.stderr.write(String(error?.stack || error));
    process.exit(1);
}
