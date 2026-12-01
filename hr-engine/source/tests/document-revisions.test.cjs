const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = name => fs.readFileSync('dist/' + name + '.js','utf8');
function between(code,start,end) { return code.slice(code.indexOf(start),code.indexOf(end)); }
function fixture() {
  const people = ['admin','one','two','outside'].map((id,i) => ({id,firstName:id,status:'active',unitId:i===0||i===3?'north':'south',managerId:'admin'}));
  const initial = {documents:[{id:'policy',title:'Opening',body:'Arrive 09:00.',summary:[{t:'Arrive 09:00.'}],category:'policy',
    unitId:'south',requiresAck:true,publishedAt:'2026-10-01T08:00:00Z'}],
    acks:[{id:'legacy',docId:'policy',employeeId:'one',at:'2026-10-12T08:00:00Z'}],employees:people,
    users:people.map(e=>({id:'u-'+e.id,employeeId:e.id,role:e.id==='admin'?'admin':'employee'})),audit:[],notifications:[]};
  const col = structuredClone(initial), state = {workspace:'personal',ready:true,docs:{tab:'todo',q:'',sel:'policy',view:'full'}};
  let encoded = JSON.stringify(initial), n = 0, closed = 0, fail = false;
  const messages = [], fields={d1:'Opening',d2:'policy',d3:'south',d4:'Arrive 09:00.',d5:'',d6:true};
  const c={col,S:state,COLS:Object.keys(col),DB:null,IDX_VER:0,uid:()=>String(++n),val:id=>fields[id],
    isAdmin:()=>state.me.role==='admin',realRole:()=>state.me.role,activeEmps:()=>col.employees.filter(e=>e.status==='active'),
    byId:(name,id)=>(col[name]||[]).find(r=>r.id===id),empOf:id=>col.employees.find(e=>e.id===id),empName:e=>e.firstName,
    toast:message=>messages.push(message),closeModal:()=>closed++,localStorage:{getItem:()=>encoded,setItem(key,v){if(fail)throw Error('quota');encoded=v;}},
    ICU:{},ICONS:{documents:'',search:''},esc:s=>String(s??''),fmt:s=>s,iso:s=>s?.slice(0,10),
    settings:()=>({}),profileView:()=>'',__dossierTest:{events:e=>col.acks.filter(a=>a.employeeId===e.id).map(raw=>({id:raw.id,source:'ack',kind:'documents',raw,at:raw.at}))}};
  c.window=c;vm.createContext(c);
  for(const code of [source('document-revisions'),source('workspace-transaction'),between(source('original-01'),'function documentsView()','/* ===================== NOTIFICATIONS'),source('original-06'),between(source('original-07'),'function docScopeEmps','async function remindDoc'),source('employee-career-history')])vm.runInContext(code,c);
  const role=id=>{state.emp=col.employees.find(e=>e.id===id);state.me=col.users.find(u=>u.employeeId===id);state.workspace=id==='admin'?'admin':'personal';};
  role('admin');
  return {c,col,initial,role,fields,messages,doc:()=>col.documents[0],durable:()=>JSON.parse(encoded),closed:()=>closed,fail:()=>{fail=true;}};
}
test('editing a read policy moves the employee back to pending and keeps the previous version as evidence',async()=>{
  const f=fixture(),{c,col,role,fields}=f;
  assert.equal(c.docAckStats(f.doc()).done.length,1);
  role('one');assert.match(c.docPanel(f.doc(),true),/გაცნობილია/);
  role('admin');fields.d4='Arrive 07:00.';await c.saveDoc('policy',1);
  assert.equal(f.doc().version,'1.1');assert.equal(f.doc().ackRevision,2);assert.notEqual(f.doc().publishedAt,f.initial.documents[0].publishedAt);
  assert.equal(f.doc().summary,undefined);assert.equal(c.docAckStats(f.doc()).done.length,0);assert.equal(c.docAckStats(f.doc()).todo.length,2);
  assert.deepEqual(Array.from(col.notifications,n=>n.employeeId),['one','two']);
  assert.equal(col.acks[0].id,'legacy');assert.equal(col.acks[0].at,f.initial.acks[0].at);assert.equal(col.acks[0].legacyEvidence,true);
  assert.equal(col.acks[0].documentSnapshot.text,'Arrive 09:00.');
  role('one');assert.match(c.documentsView(),/გასაცნობი · 1/);assert.match(c.docPanel(f.doc(),true),/ackDoc\('policy',2\)/);
  await c.ackDoc('policy',1);assert.equal(col.acks.length,1);
  await c.ackDoc('policy',2);await c.ackDoc('policy',2);
  assert.equal(col.acks.length,2);assert.equal(col.audit.length,1);assert.match(c.docPanel(f.doc(),true),/გაცნობილია/);
  const history=c.__employeeCareerHistoryTest.ownEvents(c.S.emp);
  const earlier=history.find(r=>r.id==='legacy').raw.referencedDocument;
  assert.equal(earlier.text,'Arrive 09:00.');assert.match(earlier.notice,/ძველ გაცნობის/);
  const newer=history.find(r=>r.id!=='legacy').raw.referencedDocument;
  assert.equal(newer.text,'Arrive 07:00.');assert.equal(newer.version,'1.1');assert.equal(newer.notice,undefined);
  role('admin');assert.equal(c.docAckStats(f.doc()).done.length,1);assert.equal(c.docAckStats(f.doc()).todo.length,1);
  await c.deleteDoc('policy',2);role('one');assert.equal(col.documents.length,0);
  assert.equal(c.__employeeCareerHistoryTest.ownEvents(c.S.emp).find(r=>r.id==='legacy').raw.referencedDocument.text,'Arrive 09:00.');
});
test('no-op, stale editors, out-of-scope staff, and failed durable storage leave receipts and notices consistent',async()=>{
  const f=fixture(),{c,col,fields,messages}=f;
  await c.saveDoc('policy',1);assert.deepEqual(f.durable(),f.initial);assert.equal(f.closed(),1);
  fields.d5='https://example.test/updated';await c.saveDoc('policy',1);const saved=f.durable();
  fields.d1='Stale title';await c.saveDoc('policy',1);assert.match(messages.at(-1),/შეიცვალა/);assert.deepEqual(f.durable(),saved);assert.equal(f.closed(),2);
  f.role('outside');await c.ackDoc('policy',2);assert.deepEqual(f.durable(),saved);
  f.role('one');f.fail();await c.ackDoc('policy',2);assert.match(messages.at(-1),/ვერ დაფიქსირდა/);assert.deepEqual(f.durable(),saved);assert.equal(col.audit.length,0);
  await c.saveDoc('policy',2);assert.equal(f.doc().title,'Opening');
});
test('deleting the original document preserves a dated unversioned receipt and never attributes a newer text to it',async()=>{
  const f=fixture(),{c}=f;await c.deleteDoc('policy',1);assert.equal(f.col.documents.length,0);
  assert.equal(f.col.acks[0].documentSnapshot.text,'Arrive 09:00.');assert.equal(f.col.acks[0].legacyEvidence,true);
  assert.equal(c.HRDocumentRevisions.evidence(f.initial.acks[0],{...f.initial.documents[0],ackRevision:2,body:'newer'}),null);
});
