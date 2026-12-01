/* Credential handling for the browser-local workspace. */
(() => {
  'use strict';
  const iterations = 210000;
  const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  async function derive(text, salt) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(text), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({name:'PBKDF2', hash:'SHA-256', iterations, salt}, key, 256);
    return hex(new Uint8Array(bits));
  }
  async function protect(record) {
    if (typeof record.password !== 'string') throw Error('Missing credential');
    const salt = crypto.getRandomValues(new Uint8Array(16));
    record.passwordHash = 'v1$' + hex(salt) + '$' + await derive(record.password, salt);
    delete record.password;
  }
  async function matches(record, input) {
    const match = /^v1\$([a-f0-9]{32})\$([a-f0-9]{64})$/.exec(record.passwordHash || '');
    if (!match) return typeof DB !== 'undefined' && !!DB && typeof record.password==='string' && record.password===input;
    const salt = Uint8Array.from(match[1].match(/../g), pair => parseInt(pair,16));
    return await derive(input,salt) === match[2];
  }
  async function prepareWorkspace(data) {
    const pending = [...(data.users||[]), ...(data.registrations||[])].filter(row => typeof row.password === 'string');
    for (let i=0;i<pending.length;i+=4) await Promise.all(pending.slice(i,i+4).map(protect));
    return pending.length>0;
  }
  function temporary() { return hex(crypto.getRandomValues(new Uint8Array(10))); }
  globalThis.HRLocalCredentials = Object.freeze({protect, matches, prepareWorkspace, temporary});
})();
