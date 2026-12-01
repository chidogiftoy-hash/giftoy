const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const app=fs.readFileSync('dist/private-careers/app.js','utf8');
const storeCode=app.slice(app.indexOf('function load(){'),app.indexOf('var LOG='));
const saveVac=app.slice(app.indexOf(' savevac:function('),app.indexOf(' addq:function(')).trim().replace(/,$/,'');
const initial=()=>({nid:3,vacancies:[{id:1,title:'A',branches:['b'],status:'published'},{id:2,title:'B',branches:['b'],status:'published'}],
  cands:[],questions:[],templates:[],log:[]});
function shared(){
  let raw=JSON.stringify(initial()), queue=Promise.resolve();
  return {get:()=>JSON.parse(raw),getItem:()=>raw,setItem:(_,next)=>{raw=next;},
    lock:{request:(_key,action)=>{const next=queue.then(action);queue=next.catch(()=>{});return next;}}};
}
function tab(db){
  const notices=new Map(),toasts=[];
  const host={before(el){notices.set(el.id,el);}};
  const c={navigator:{locks:db.lock},localStorage:db,document:{getElementById:id=>id==='app'?host:notices.get(id),
    createElement(){return {setAttribute(){},remove(){notices.delete(this.id);}};}},
    toast:t=>toasts.push(t),hrGate:()=>true,hrBlocked(){},location:{hash:''},VST:[['published','გამოქვეყნებული']],
    now:()=>'2026-11-21 10:00',validVacDate:()=>true,rsvFor:()=>[],seed:initial, console};
  vm.createContext(c);
  vm.runInContext("var careersKey='ghr_careers_admin_review_v1',careersRaw=null,careerWriting=false;"+storeCode+
    "\nvar S=load(),LOG=S.log,CAREERS_CONFIRMED=JSON.stringify(S),ED=null,RF='';"+
    "function addLog(m){LOG.unshift({t:now(),r:'admin',m});} var ACT={"+saveVac+"};",c);
  return {c,notices,toasts,
    edit(id,title){
      c.ED={k:'edit',v:structuredClone(c.S.vacancies.find(v=>v.id===id))};c.ED.v.title=title;
      return c.careerWrite(()=>c.ACT.savevac());
    }};
}
test('vacancies edited in two tabs both persist, including each log, regardless of lock order',async()=>{
  const db=shared(),a=tab(db),b=tab(db);
  await Promise.all([a.edit(1,'A revised'),b.edit(2,'B revised')]);
  assert.deepEqual(db.get().vacancies.map(v=>v.title),['A revised','B revised']);
  assert.equal(db.get().log.length,2);assert.equal(b.c.ED,null);
  assert.equal(a.toasts.length,1);assert.equal(b.toasts.length,1);
});
test('an overlapping save leaves the other tab’s change durable, keeps the unsaved editor and reports the conflict',async()=>{
  const db=shared(),a=tab(db),b=tab(db);
  await a.edit(1,'First edit');await b.edit(1,'Second edit');
  assert.equal(db.get().vacancies[0].title,'First edit');assert.equal(db.get().log.length,1);
  assert.equal(b.c.ED.v.title,'Second edit');assert.equal(b.toasts.length,0);
  assert.match(b.notices.get('career-save-notice').textContent,/სხვა ჩანართში/);
});
test('a storage failure never reports success or changes the durable version; the same editor can retry',async()=>{
  const db=shared(),a=tab(db),write=db.setItem;
  db.setItem=()=>{throw Error('quota');};
  await a.edit(1,'Retry me');assert.equal(db.get().vacancies[0].title,'A');
  assert.equal(a.toasts.length,0);assert.equal(a.c.ED.v.title,'Retry me');
  db.setItem=write;await a.c.careerWrite(()=>a.c.ACT.savevac());
  assert.equal(db.get().vacancies[0].title,'Retry me');assert.equal(a.toasts.length,1);
  assert.equal(a.notices.size,0);
});
test('concurrent created rows with the same numeric ID are surfaced for review, never overwritten',async()=>{
  const db=shared(),a=tab(db),b=tab(db);
  function add(tab,title){
    tab.c.ED={k:'new',v:{title,branches:['b'],status:'published'}};
    return tab.c.careerWrite(()=>tab.c.ACT.savevac());
  }
  await add(a,'New A');await add(b,'New B');
  assert.equal(db.get().vacancies.at(-1).title,'New A');assert.equal(db.get().vacancies.length,3);
  assert.equal(b.c.ED.v.title,'New B');assert.match(b.notices.get('career-save-notice').textContent,/სხვა ჩანართში/);
});
test('careers UI displays local-save and prepared message states while preserving sample records',()=>{
  const embed=fs.readFileSync('dist/hr-vacancies.js','utf8');
  assert.match(embed,/ამ ბრაუზერში ინახება/);assert.match(embed,/საჯარო გამოქვეყნება ჯერ მიუწვდომელია/);
  assert.doesNotMatch(embed,/სატესტო ინტეგრაცია|ვაკანსიების მართვა — დემო/);
  assert.doesNotMatch(app,/<div class="demo">|კარიერა · სატესტო ვერსია|გაეგზავნა კანდიდატს \(სატესტო\)/);
  assert.match(app,/შეტყობინება მომზადებულია/);
  assert.match(app,/სატესტო სამუშაო ადგილი/);
});
test('career display preserves the original candidate and offers no sample reset in the log',()=>{
  const start=app.indexOf('function candidateDisplay(');
  const display=vm.runInNewContext(app.slice(start,app.indexOf('function pCandidate(',start))+';candidateDisplay');
  const candidate={id:21,about:'სატესტო განაცხადი, გამოგონილი მონაცემებით.'};
  assert.equal(display(candidate,candidate.about),'');
  assert.equal(display(candidate,'კაფე (სატესტო)'),'კაფე');
  assert.equal(display({...candidate,about:'ჩემი გამოცდილება'},'კაფე (სატესტო)'),'კაფე (სატესტო)');
  assert.equal(candidate.about,'სატესტო განაცხადი, გამოგონილი მონაცემებით.');
  assert.doesNotMatch(app,/data-act="(?:reset|asadmin)"|\b(?:reset|asadmin):function/);
});
test('every click action that persists careers records runs under the shared writer lock',()=>{
  const actionsSource=app.slice(app.indexOf('var ACT='),app.indexOf('function requiredEvaluation('));
  const names=app.split('\n').find(line=>line.startsWith('const careerSaveActions='));
  const unlocked=vm.runInNewContext(actionsSource+'\n'+names+
    '\nObject.keys(ACT).filter(key=>/\\bsave\\(\\)/.test(ACT[key].toString())&&!careerSaveActions.has(key))',{listen(){}});
  assert.deepEqual(Array.from(unlocked),[]);
});
test('IndexedDB fallback keeps writes from older WebViews serialized',async()=>{
  const db=shared(),a=tab(db),b=tab(db);a.c.navigator={};b.c.navigator={};
  let tasks=Promise.resolve();
  const idb={
    open(){
      const request={result:{transaction(){
        const tx={objectStore:()=>({get(){
          const ticket={};
          tasks=tasks.then(()=>{ticket.onsuccess();tx.oncomplete();});
          return ticket;
        }})};
        return tx;
      }}};
      queueMicrotask(()=>request.onsuccess());
      return request;
    }
  };
  a.c.indexedDB=idb;b.c.indexedDB=idb;
  await Promise.all([a.edit(1,'A fallback'),b.edit(2,'B fallback')]);
  assert.deepEqual(db.get().vacancies.map(v=>v.title),['A fallback','B fallback']);
});
