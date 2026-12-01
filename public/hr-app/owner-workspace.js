/* The director route uses the signed-in site owner and server records.
 * Device storage is optional and holds interface preferences, never the roster. */
(() => {
  'use strict';
  if (location.pathname !== '/hr/director') return;
  const endpoint = '/hr/api/director/workspace';
  let raw = null, revision, accountId, queue = Promise.resolve();
  let rowQueue = Promise.resolve();
  let previousDevice, migrationNotice = '';
  const remembered = Object.create(null);
  window.hrPrivateRestore = true;
  function storage(name) {
    let native;
    try { native = window[name]; } catch {}
    if (name === 'localStorage') previousDevice = native;
    const memory = new Map(), prefix = 'ghr-director/';
    return {
      getItem(key) {
        if (name === 'localStorage' && key === 'ghr-mem') return raw;
        if (memory.has(key)) return memory.get(key);
        try { return native?.getItem(prefix + key) ?? null; } catch { return null; }
      },
      setItem(key, value) {
        if (key === 'ghr-mem') throw Error('Server commit required');
        const text = String(value);
        try { if (native) { native.setItem(prefix + key, text); memory.delete(key); return; } } catch {}
        memory.set(key, text);
      },
      removeItem(key) {
        try { native?.removeItem(prefix + key); } catch {}
        memory.set(key, null);
      }
    };
  }
  for (const name of ['localStorage','sessionStorage']) {
    remembered[name] = storage(name);
    Object.defineProperty(window, name, {configurable:true, value:remembered[name]});
  }

  const rowMap = rows => new Map((rows || []).map(row => [row.id,row]));
  const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
  function differences(before, after) {
    const edits = [];
    for (const name of new Set([...Object.keys(before), ...Object.keys(after)])) {
      const old = rowMap(before[name]), now = rowMap(after[name]);
      for (const [id,row] of now) if (!same(old.get(id),row)) edits.push([name,id,row]);
      for (const id of old.keys()) if (!now.has(id)) edits.push([name,id,null]);
    }
    return edits;
  }
  async function sendEdits(edits) {
    if (!edits.length) return;
    const response = await fetch(endpoint, {method:'PATCH',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json','If-Match':revision},body:JSON.stringify(edits)});
    if (!response.ok) throw Error(response.status === 409 ? 'storage conflict' : 'server save failed');
    revision = response.headers.get('ETag');
  }
  async function restoreDevice() {
    let local, marker;
    try { local = previousDevice?.getItem('ghr-restored-v1/ghr-mem'); } catch {}
    if (!local || local === raw) return;
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(local)));
    marker = Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('');
    if (localStorage.getItem('imported-source') === marker) return;
    const old = JSON.parse(local), live = JSON.parse(raw);
    if (!old.users?.some(u => u.id === accountId && u.employeeId === live.settings.find(s=>s.id==='main')?.directorId)) return;
    const result = await fetch('/hr/api/director/baseline',{credentials:'same-origin',cache:'no-store'});
    if (!result.ok) throw Error();
    const base = await result.json(), edits = [], lists = new Map();
    let conflict = false;
    for (const [name,id,value] of differences(base,old)) {
      // Missing rows in an old or partial browser export must not erase server history.
      if (!value || name==='dmsgs' || name==='dpics' || name==='settings'&&Object.hasOwn(value,'dirKey')) continue;
      if (!lists.has(name)) lists.set(name,{before:rowMap(base[name]),now:rowMap(live[name])});
      const {before,now} = lists.get(name);
      if (same(now.get(id),value)) continue;
      if (!same(now.get(id),before.get(id))) { conflict = true; continue; }
      // Keep divergent legacy assessment rows on the device for comparison.
      // Changes to the server assessment must go through the audit journal.
      if (HRAssessmentLedger.targetTable(name) || name==='ratingChanges' || name==='ratingAppeals' || name==='ratingAppealAccess') { conflict=true; continue; }
      edits.push([name,id,value]); now.set(id,value);
    }
    await sendEdits(edits);
    for (const [name,{now}] of lists) live[name] = Array.from(now.values());
    raw = JSON.stringify(live);
    if (conflict) migrationNotice = 'ამ მოწყობილობის წინა ვერსიაში განსხვავებული ჩანაწერებიცაა.';
    else localStorage.setItem('imported-source',marker);
  }
  window.HROwner = {
    get uid() { return accountId; },
    get migrationNotice() { return migrationNotice; },
    runRow(action) {
      const result = rowQueue.then(action);
      rowQueue = result.catch(()=>{});
      return result;
    },
    historicalDay(day, attendance) {
      return !attendance.some(row=>row.date===day && row.in);
    },
    commit(expected,next) {
      const write = async () => {
        if (expected !== raw) throw Error('storage conflict');
        const edits = differences(JSON.parse(expected),JSON.parse(next));
        await sendEdits(edits);
        raw = next;
      };
      const pending = queue.then(write);
      queue = pending.catch(()=>{});
      return pending;
    }
  };
  window.preparePrivateWorkspace = async () => {
    const response = await fetch(endpoint,{credentials:'same-origin',cache:'no-store'});
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) throw Error('ხელახლა შედი დირექტორის სივრცეში.');
      throw Error('სერვერიდან მონაცემები ვერ ჩაიტვირთა.');
    }
    if(response.headers.get('X-HR-Director-Auth')==='sms')window.HRDirectorIdle?.start(Number(response.headers.get('X-HR-Director-Remaining')));
    const content = await response.text(), data = JSON.parse(content);
    accountId = response.headers.get('X-HR-Director');
    revision = response.headers.get('ETag');
    const user = data.users?.find(u=>u.id===accountId);
    if (!revision || !user || user.role !== 'admin' || !data.employees?.some(e=>e.id===user.employeeId && ['active','decret'].includes(e.status)) ||
        !data.settings?.some(s=>s.id==='main' && !s.demoWorkspace && s.directorId===user.employeeId)) throw Error('დირექტორის ჩანაწერი ვერ დადასტურდა.');
    raw = content;
    try { await restoreDevice(); } catch { migrationNotice = 'ამ მოწყობილობის წინა ჩანაწერების შედარება ვერ დასრულდა.'; }
  };
  // Revalidate a restored tab without discarding its screen, scroll position or draft.
  let resumeGeneration=0, pendingCheck;
  function coverWorkspace(){
    let cover=document.getElementById('director-resume');
    if(!cover){
      cover=document.createElement('div');
      cover.id='director-resume';
      cover.innerHTML='<p role="status"></p><button class="btn" type="button" hidden>ხელახლა ცდა</button>';
      cover.querySelector('button').addEventListener('click',verifyResume);
      document.body.append(cover);
    }
    document.documentElement.setAttribute('data-hr-resuming','');
    document.getElementById('app').inert=true;
    cover.querySelector('p').textContent='სამუშაო სივრცე მოწმდება…';
    cover.querySelector('button').hidden=true;
    return cover;
  }
  async function verifyResume(){
    pendingCheck?.abort();
    const attempt=++resumeGeneration, cover=coverWorkspace();
    const controller=new AbortController();
    pendingCheck=controller;
    const timeout=setTimeout(()=>controller.abort(),12000);
    try{
      const response=await fetch(endpoint,{method:'HEAD',credentials:'same-origin',cache:'no-store',signal:controller.signal});
      if(attempt!==resumeGeneration)return;
      if(response.status===401||response.status===403){location.reload();return}
      if(!response.ok)throw Error('resume');
      if(!raw||!accountId||!revision||response.headers.get('X-HR-Director')!==accountId||response.headers.get('ETag')!==revision){
        location.reload();return;
      }
      document.documentElement.removeAttribute('data-hr-resuming');
      document.getElementById('app').inert=false;
      cover.remove();
    }catch{
      if(attempt!==resumeGeneration)return;
      cover.querySelector('p').textContent='სერვერთან დაკავშირება ვერ მოხერხდა.';
      cover.querySelector('button').hidden=false;
    }finally{
      clearTimeout(timeout);
      if(attempt===resumeGeneration)pendingCheck=null;
    }
  }
  window.addEventListener('pagehide',event=>{
    if(!event.persisted)return;
    ++resumeGeneration;
    pendingCheck?.abort();
    coverWorkspace();
  });
  window.addEventListener('pageshow',event=>{if(event.persisted)verifyResume()});
})();
