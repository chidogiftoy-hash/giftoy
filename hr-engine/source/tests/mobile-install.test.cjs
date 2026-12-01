const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');

const file = name => readFileSync(join(__dirname, '..', 'dist', name));
const origin = 'https://g-hr-service-chat-review.giftoy-com.chatgpt.site';
const installPage = file('install.html').toString();
const publicUrl = installPage.match(/<link rel="canonical" href="([^"]+)"/)[1];

function page(navigator = {}, standalone = false) {
  function element() {
    const handlers = new Map();
    return {
      addEventListener(name, handler) { handlers.set(name, handler); },
      fire(name, event) { return handlers.get(name)?.(event); },
      focus() { this.focused = true; },
      select() { this.selected = true; }
    };
  }
  const elements = new Map(Array.from(installPage.matchAll(/\bid="([^"]+)"/g), m => [m[1], element()]));
  const window = element();
  window.matchMedia = () => ({matches: standalone});
  const document = {getElementById: id => elements.get(id), querySelector: () => ({href: publicUrl})};
  vm.runInNewContext(file('app-install.js').toString(), {document, window, navigator: {userAgent: '', ...navigator}});
  return {window, get: id => elements.get(id)};
}

test('a shared link starts at the public install page and the home icon uses the normal login', () => {
  assert.equal(publicUrl, origin + '/install');
  const manifest = JSON.parse(file('manifest.webmanifest'));
  assert.equal(manifest.id, '/');
  assert.equal(manifest.name, 'CHIDO HR');
  assert.equal(manifest.short_name, 'CHIDO HR');
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.scope, '/');
  assert.equal(manifest.display, 'standalone');
  for (const name of ['install.html','simulation-login.html','index.html']) {
    const html = file(name).toString();
    assert.match(html, /rel="manifest" href="\/manifest.webmanifest"/);
    assert.match(html, /apple-mobile-web-app-title" content="CHIDO HR"/);
    assert.match(html, /rel="apple-touch-icon" sizes="180x180" href="\/app-icons\/chido-hr-180.png"/);
    assert.match(html, /property="og:title" content="CHIDO HR"/);
    assert.match(html, /<img [^>]*src="\/app-icons\/chido-hr-192.png"/);
  }
  for (const icon of manifest.icons) {
    assert.match(icon.src, /^\/app-icons\/chido-hr-/);
    const png = file(icon.src.slice(1));
    assert.equal(png.toString('ascii',1,4), 'PNG');
    assert.equal(png.readUInt32BE(16) + 'x' + png.readUInt32BE(20), icon.sizes);
  }
  assert.match(installPage, /<a href="\/">CHIDO HR-ში შესვლა/);
});

test('iPhone shows Safari instructions and an installed app still offers the public share link', async () => {
  let shared;
  const navigator = {userAgent: 'iPhone', share: async payload => { shared = payload; }};
  const phone = page(navigator);
  assert.equal(phone.get('install-guide').hidden, false);
  assert.equal(phone.get('iphone-guide').hidden, false);
  assert.equal(phone.get('android-guide').hidden, true);
  const installed = page(navigator, true);
  assert.equal(installed.get('install-guide').hidden, true);
  assert.equal(installed.get('share-app').hidden, false);
  await installed.get('share-app').fire('click');
  assert.equal(shared.url, publicUrl);
  assert.equal(shared.title, 'CHIDO HR');
});

test('Android uses the real install prompt and waits for install confirmation', async () => {
  const phone = page({userAgent:'Android'});
  let prompted = 0;
  const event = {preventDefault() {}, prompt: async () => { prompted++; }, userChoice: Promise.resolve({outcome:'dismissed'})};
  phone.window.fire('beforeinstallprompt', event);
  assert.equal(phone.get('native-install').hidden, false);
  await phone.get('native-install').fire('click');
  assert.equal(prompted, 1);
  assert.equal(phone.get('install-state').hidden, true);
  assert.equal(phone.get('install-guide').hidden, false);
  assert.equal(phone.get('android-guide').hidden, false);
  phone.window.fire('appinstalled');
  assert.equal(phone.get('install-state').hidden, false);
  assert.equal(phone.get('install-guide').hidden, true);
});

test('sharing falls back to copying or selecting the clean URL, and cancelling keeps it private', async () => {
  let copied = '';
  const clipboard = {writeText: async url => { copied = url; }};
  const cancel = page({clipboard, share: async () => { throw Object.assign(new Error(), {name:'AbortError'}); }});
  await cancel.get('share-app').fire('click');
  assert.equal(copied, '');
  const copy = page({clipboard});
  await copy.get('share-app').fire('click');
  assert.equal(copied, publicUrl);
  const manual = page({});
  await manual.get('share-app').fire('click');
  assert.equal(manual.get('manual-share').hidden, false);
  assert.equal(manual.get('share-url').value, publicUrl);
  assert.ok(manual.get('share-url').selected);
});

test('the service worker fetches live HR pages and only falls back for failed page navigation', async () => {
  const listeners = {};
  const self = {location: {origin}, addEventListener: (type, callback) => { listeners[type] = callback; }};
  let online = true;
  const fetch = async () => {
    if (!online) throw Error('offline');
    return new Response('latest release');
  };
  vm.runInNewContext(file('app-worker.js').toString(), {self, URL, Response, fetch});
  const visit = (path, mode = 'navigate', method = 'GET') => {
    let result;
    listeners.fetch({request:{url:new URL(path,origin).href, mode, method}, respondWith: response => { result = response; }});
    return result;
  };
  assert.equal(await (await visit('/training')).text(), 'latest release');
  online = false;
  const offline = await visit('/training');
  assert.equal(offline.status, 503);
  assert.equal(offline.headers.get('Cache-Control'), 'no-store');
  assert.match(await offline.text(), /ხელახლა ცდა/);
  assert.equal(visit('/api/simulation/workspace','cors'), undefined);
  assert.equal(visit('/api/simulation/login','navigate','POST'), undefined);
  assert.equal(visit('/api/director/workspace'), undefined);
  assert.equal(visit('https://other.example/training'), undefined);
});
