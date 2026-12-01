// The existing HTML app is also the source of the public demo. Pack its assets
// into the same Worker that authorizes the director route on every request.
import {readFile, writeFile, readdir, mkdir, copyFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {resolve, relative, extname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const front = resolve(root, 'dist');
const types = {'.js':'text/javascript', '.css':'text/css', '.html':'text/html', '.bin':'application/octet-stream', '.png':'image/png', '.ico':'image/x-icon', '.webmanifest':'application/manifest+json'};
const assets = {};
const documents = new Map();
async function collect(dir) {
  for (const entry of await readdir(dir, {withFileTypes:true})) {
    if (entry.name.startsWith('.') || entry.name === 'server') continue;
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) { await collect(path); continue; }
    const ext = extname(path);
    if (!types[ext]) throw Error('Unsupported asset ' + entry.name);
    const bytes = await readFile(path);
    const name = '/' + relative(front, path);
    if (ext === '.html') {
      documents.set(name, bytes.toString('utf8'));
    } else {
      const digest = createHash('sha256').update(bytes).digest('hex').slice(0, 24);
      assets[name] = [types[ext], (ext === '.bin' ? bytes : gzipSync(bytes)).toString('base64'), digest];
    }
  }
}
await collect(front);
// Pin local scripts and styles to their content. Resolve relative links against
// the document so nested portals keep their existing navigation and asset paths.
for (const [name, html] of documents) {
  const content = html.replace(/(<(?:script|link)\b[^>]*?\s(?:src|href)\s*=\s*)(["'])([^"']+)\2/gi, (tag, prefix, quote, ref) => {
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(ref)) return tag;
    const url = new URL(ref, 'https://app.invalid' + name);
    const record = assets[url.pathname];
    if (!record || !['text/javascript', 'text/css'].includes(record[0])) return tag;
    url.searchParams.set('v', record[2]);
    return prefix + quote + url.pathname + url.search + url.hash + quote;
  });
  assets[name] = ['text/html', gzipSync(content).toString('base64')];
}

const workerFiles = ['simulation-data.mjs', 'simulation-access.mjs', 'simulation-api.mjs', 'director-auth.mjs', 'director-practice.mjs', 'confidential-mail.mjs', 'routes.mjs'];
const routing = (await Promise.all(['worktime.js','document-revisions.js','chat-routing.js'].map(name=>readFile(resolve(front,name),'utf8')))).join('\n');
const routes = [routing, ...await Promise.all(workerFiles.map(name => readFile(resolve(root, 'worker', name), 'utf8')))].join('\n');
const hr = await readFile(resolve(front, 'assessment-hr.js'), 'utf8');
const samples = (await Promise.all(['assessment-examples.js','assessment-simulation.js'].map(name=>readFile(resolve(front,name),'utf8')))).join('\n');
const ledger = await readFile(resolve(front, 'assessment-ledger.js'), 'utf8');
await mkdir(resolve(front, 'server'), {recursive:true});
await mkdir(resolve(front, '.openai'), {recursive:true});
await copyFile(resolve(root, '.openai/hosting.json'), resolve(front, '.openai/hosting.json'));
await writeFile(resolve(front, 'server/index.js'), 'const ASSETS = ' + JSON.stringify(assets) + ';\n' + ledger + '\n' + hr + '\n' + samples + '\n' + routes);
console.log('Packed', Object.keys(assets).length, 'application assets');
