const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {execFile} = require('node:child_process');
const {promisify} = require('node:util');
const {pathToFileURL} = require('node:url');
const run = promisify(execFile);
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const page = read('home.html');
const catalog = [...page.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
  .map(match => match[1]).find(script => script.includes("row.classList.add('catalog-search-row')"));
if (!catalog) throw Error('Catalog initialization missing');
const styles = [...page.matchAll(/<style\b[^>]*>[\s\S]*?<\/style>/gi)].map(match => match[0]).join('\n');
const header = page.slice(page.indexOf('<div class="main-header"'), page.indexOf('<main>')).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
const dialog = page.match(/<(dialog|section)\b[^>]*id="catalogDialog"[\s\S]*?<\/\1>/)?.[0];
if (!dialog) throw Error('Catalog form missing');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'giftoy-storefront-'));
const sample = `<!DOCTYPE html><html lang="ka"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="csrf-token" content="fixture">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline' file:; img-src data:;font-src data:">
<style>${read('bootstrap.min.css')}${read('normalize.css')}${read('theme.css').replace(/@import.*?;/g,'').replaceAll('../fonts/FiraGO-Regular.ttf','data:font/ttf;base64,'+fs.readFileSync(path.join(__dirname,'FiraGO-Regular.ttf')).toString('base64'))}</style>${styles}<style>${read('header.css')}</style></head>
<body>${header.replaceAll('https://giftoy.chido.ge/assets/images/logo.svg','data:image/svg+xml;base64,'+fs.readFileSync(path.join(__dirname,'logo.svg')).toString('base64'))}<main></main>${dialog}
<button class="wishlist add-to-wishlist" data-id="10782"><i class="bi bi-heart"></i></button><output></output>
<script src="${pathToFileURL(path.join(__dirname,'jquery.js'))}"></script><script>${catalog}</script>
<script src="${pathToFileURL(path.join(__dirname,'wishlist.before.js'))}"></script>
<script>document.addEventListener('DOMContentLoaded', () => {
  const out = document.querySelector('output');
  try {
    const actions = [];
    window.notify = () => {};
    $.ajax = req => {
        if(req.data._token !== 'fixture' || req.data.product_id !== 10782) throw Error('Invalid wishlist payload');
        actions.push(req.url.split('/').pop());
        req.success({status:'success',wishlist_count:1});
    };
    const heart = document.querySelector('button[data-id="10782"].wishlist');
    heart.click(); heart.click();
    if(actions.join() !== 'add,remove' || !heart.classList.contains('add-to-wishlist')) throw Error('Wishlist toggle');
    const buttons = [...document.querySelectorAll('#siteHeader a, #siteHeader button, #siteHeader input')]
        .map(e => [e, e.getBoundingClientRect()]).filter(([,r]) => r.width && r.height)
        .sort((a,b) => a[1].left - b[1].left);
    for(let i=1;i<buttons.length;i++) {
        const [before,a]=buttons[i-1], [after,b]=buttons[i];
        if(Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top) && a.right>b.left+1)
            throw Error('Overlap '+(before.id||before.className)+' / '+(after.id||after.className));
    }
    out.textContent = 'PASS '+innerWidth+' '+actions.join('/');
  } catch(e) {out.textContent='FAIL '+innerWidth+' '+e.message;}
});</script></body></html>`;
const file = path.join(temp, 'check.html');
fs.writeFileSync(file, sample);
async function verify(width) {
  const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
  const host = path.join(temp,'frame-'+width+'.html');
  fs.writeFileSync(host,`<!doctype html><iframe style="width:${width}px;height:850px;border:0" src="check.html"></iframe><output></output>
    <script>document.querySelector('iframe').addEventListener('load',function(){
      document.querySelector('output').textContent=this.contentDocument.querySelector('output').textContent;
    })</script>`);
  const {stdout} = await run(edge, ['--headless','--disable-gpu','--no-first-run','--disable-background-networking',
    '--allow-file-access-from-files','--user-data-dir='+path.join(temp,'profile-'+width),'--window-size=1520,940',
    '--virtual-time-budget=1500','--dump-dom',pathToFileURL(host).href], {timeout:35000,maxBuffer:8e6,windowsHide:true});
  const result = stdout.match(/<output>([^<]+)<\/output>/)?.[1];
  if (!result?.startsWith('PASS')) throw Error(result || 'No browser result');
  console.log(result);
}
Promise.all([320,390,768,992,1024,1280,1440].map(verify)).catch(err=>{console.error(err.message);process.exitCode=1});
