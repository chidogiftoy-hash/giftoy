const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, '../dist', name), 'utf8');
const core = read('original-07.js'), sms = read('original-02.js');
function section(code, start, end) {
  const i=code.indexOf(start), j=code.indexOf(end, i+start.length);
  assert.ok(i>=0 && j>i, start);
  return code.slice(i,j);
}
const actions = [
  read('workspace-transaction.js'), read('chat-routing.js'),
  section(core, 'function hrCommunicationGuard()', '/* ---- admin: list'),
  section(core, 'async function svSave(send)', 'function svResults('),
  section(core, 'function chatOnShift(', 'const chatConvsOf='),
  section(core, 'function chatConfirmSend()', '/* ---- conversation screen'),
  section(core, 'async function chatBroadcast(', 'function chatAddObject('),
  section(core, 'async function igSend(', '{const _o=openNotif;'),
  section(core, 'async function chatReply(', '/* ---- sender: end'),
  section(core, 'async function chatAddObjectDo(', '/* ---- registration ----'),
  section(core, 'function sosAdmins(', 'function sosButton('),
  section(core, 'async function sosSend()', 'function sosOpenList('),
  section(core, 'function tbTelHref(', 'function tbChatGo(){'),
  section(sms, 'async function hrSend(){', '/* notifications board: HR messages */'),
  section(sms, 'function hrSimulatedWorkspace()', '{const _n=notify;notify='),
  section(sms, 'function smsCfg(){', 'function smsRule('),
  section(sms, 'async function smsDeliver(', '/* ---------- hooks:'),
  'globalThis.smsStatus = sxStatus;'
].join('\n');
const data = () => ({
  employees:[{id:'a',unitId:'A',status:'active',managerId:'b'},
    {id:'b',unitId:'B',status:'active'},{id:'c',unitId:'C',status:'active'}],
  users:[{id:'admin',employeeId:'b',role:'admin'}],
  units:['A','B','C'].map(id=>({id,type:'branch'})), settings:[{id:'main'}],
  surveys:[{id:'s',status:'active',anon:true,mandatory:true,questions:[{id:'q',type:'text'}]}],
  shifts:[],schedules:[],attendance:[],applications:[],survdone:[],survresp:[],sos:[],
  hrmsgs:[],notifications:[],chats:[],igmsg:[],chatmsg:[],chatconv:[],chatread:[],audit:[]
});
function storage(seed=data()){
  return {raw:JSON.stringify(seed),writes:0,fail:false, getItem(){return this.raw},
    setItem(k, raw){assert.equal(k,'ghr-mem');if(this.fail)throw Error('disk full');this.raw=raw;this.writes++;}};
}
function runtime(store=storage(),prefix='x'){
  const col=JSON.parse(store.getItem()), logs=[], modals=[], phones=[], fields=new Map();
  let serial=0;
  const byId=(table,id)=>col[table]?.find(row=>row.id===id);
  const S={emp:col.employees[0],me:{id:'actor-'+prefix},workspace:'personal',ready:true,
    _svA:{q:'answer',unexpected:'omit'},_chPics:[]};
  const env={S,col,byId,logs,modals,phones,fields,localStorage:store,DB:null,COLS:Object.keys(col),
    IDX_VER:0,uid:()=>prefix+'-'+(++serial),svFor:()=>true,svDone:(id,e)=>col.survdone.find(row=>row.surveyId===id&&row.employeeId===e),
    sha:async s=>crypto.createHash('sha256').update(s).digest('base64'),
    igAdminActor:()=>false,chatIgUnit:()=>S.emp.unitId,chatAddObjectModal:()=>{},chatShort:s=>s,
    chatMyUnits:()=>[S.emp.unitId],chatIsSender:ch=>ch.byEmp===S.emp.id,chatAdminActor:()=>false,
    chatUnitName:id=>id,chatSenderName:ch=>ch.byUnit,chatConvsOf:id=>col.chatconv.filter(c=>c.chatId===id),
    empName:e=>e.id,dirId:()=>null,sosCatL:c=>c,tbDateFormat:new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tbilisi'}),
    APP_TYPES:{leave:{hours:false}},document:{getElementById:id=>fields.get(id)},
    settings:()=>byId('settings','main'),empOf:id=>byId('employees',id),
    TB_CALL_SVG:'phone',TB_WA_SVG:'whatsapp',
    location:{},window:{open:url=>{phones.push(url);return {}}},navigator:{},SX_LINK:'',SMSX_LOAD:'',
    sxDigits:p=>String(p||'').replace(/\D/g,''),fetch:async (...args)=>{phones.push(args);return {ok:true,text:async()=>'ok'}},
    dbSet:async (name,id,row)=>{env.smsLog={name,id,row}},
    render(){},closeModal(){},openModal:m=>modals.push(m),toast:m=>logs.push(m)};
  vm.runInNewContext(actions,env);
  return env;
}
test('anonymous submission is atomic on failure and retry and deduplicates an independently loaded tab',async()=>{
  const disk=storage(), a=runtime(disk,'one'), b=runtime(disk,'two');
  disk.fail=true;
  await a.svSubmit('s');
  assert.equal(a.col.survdone.length,0);assert.equal(a.col.survresp.length,0);
  assert.equal(disk.writes,0);assert.equal(a.S._svA.q,'answer');assert.match(a.logs.at(-1),/ვერ შეინახა/);
  disk.fail=false;
  await Promise.all([a.svSubmit('s'),b.svSubmit('s')]);
  const db=JSON.parse(disk.raw);
  assert.equal(db.survdone.length,1);assert.equal(db.survresp.length,1);
  const answer=db.survresp[0];
  assert.equal(answer.employeeId,undefined);assert.equal(answer.at.length,10);
  assert.deepEqual(answer.answers,{q:'answer'});assert.notEqual(answer.id,db.survdone[0].id);
});
test('surveys check the current audience, schema, active status and write permission at commit',async()=>{
  for(const kind of ['audience','questions','closed','preview']){
    const disk=storage(), c=runtime(disk);
    const changed=JSON.parse(disk.raw);
    if(kind==='audience')changed.surveys[0].unit='other';
    if(kind==='questions')changed.surveys[0].questions.push({id:'q2'});
    if(kind==='closed')changed.surveys[0].status='draft';
    if(kind==='preview')c.S.viewAs='other';
    disk.raw=JSON.stringify(changed);await c.svSubmit('s');
    assert.equal(disk.writes,0,kind);assert.equal(c.S._svA.q,'answer');
  }
});
test('normal chat selects the current Tbilisi shift across midnight and only applies its fallback off hours',()=>{
  const c=runtime(), db=c.col, now=Date.parse('2026-11-19T01:00:00+04:00');
  db.employees[2].unitId='B';
  db.schedules.push({id:'night',start:'20:00',end:'02:00'},{id:'day',start:'09:00',end:'18:00'});
  db.shifts.push({employeeId:'b',scheduleId:'night',date:'2026-11-18'},{employeeId:'c',scheduleId:'day',date:'2026-11-19'});
  assert.deepEqual(Array.from(c.chatNotifyTargets('B','a',now)),['b']);
  assert.equal(c.chatOnShift('b',Date.parse('2026-11-19T02:00:00+04:00')),false);
  assert.deepEqual(Array.from(c.chatNotifyTargets('B','a',Date.parse('2026-11-19T10:00:00+04:00'))),['c']);
  db.attendance.push({employeeId:'b',date:'2026-11-18',in:'2026-11-18T20:00:00+04:00',out:'2026-11-19T00:45:00+04:00'});
  assert.equal(c.chatOnShift('b',now),false);
  assert.deepEqual(Array.from(c.chatNotifyTargets('B','a',now)),['b','c']);
});
test('chat form confirmation groups the original thread, two conversations, both notices and audit',async()=>{
  const disk=storage(), c=runtime(disk);
  assert.match(read('new-workchat.js'),/onclick="chatConfirmSend\(\)"/);
  c.S._chNew={from:'A',to:['B','C','B'],text:'original'};
  disk.fail=true;await c.chatConfirmSend();
  assert.equal(disk.writes,0);assert.equal(c.col.chats.length,0);assert.equal(c.S._chNew.text,'original');
  disk.fail=false;await c.chatConfirmSend();
  const db=JSON.parse(disk.raw);
  assert.equal(disk.writes,1);assert.equal(db.chats.length,1);assert.equal(db.chatconv.length,2);
  assert.equal(db.audit.length,1);assert.equal(c.S._chId,db.chats[0].id);
  assert.deepEqual(db.notifications.map(n=>n.employeeId).sort(),['b','c']);
  assert.ok(db.notifications.every(n=>db.chatconv.some(cv=>cv.id===n.convId&&cv.chatId===n.chatId)));
});
test('sender broadcast commits two photos, text, read marks and notices for all open recipients once',async()=>{
  const d=data();
  d.chats.push({id:'thread',byEmp:'a',byUnit:'A',status:'open'});
  for(const unit of ['B','C','D'])d.chatconv.push({id:'cv'+unit,chatId:'thread',unit,status:unit==='D'?'closed':'open'});
  const disk=storage(d), c=runtime(disk);
  c.fields.set('chb_thread',{value:'message'});c.S._chPics=['p1','p2'];
  disk.fail=true;await c.chatBroadcast('thread');
  assert.equal(disk.writes,0);assert.equal(c.col.chatmsg.length,0);assert.equal(c.fields.get('chb_thread').value,'message');assert.equal(c.S._chPics.length,2);
  disk.fail=false;await c.chatBroadcast('thread');const db=JSON.parse(disk.raw);
  assert.equal(disk.writes,1);assert.equal(db.chatmsg.length,6);assert.equal(db.chatread.length,2);assert.equal(db.notifications.length,2);
  for(const id of ['cvB','cvC'])assert.deepEqual(db.chatmsg.filter(m=>m.convId===id).map(m=>m.pic||m.text),['p1','p2','message']);
  assert.equal(c.fields.get('chb_thread').value,'');
});
test('SOS never claims delivery after failure; retry saves one request with deduplicated in-app notices',async()=>{
  const disk=storage(), c=runtime(disk);
  c.S._sos={cat:'other',text:'example'};
  disk.fail=true;await c.sosSend();
  assert.equal(disk.writes,0);assert.equal(c.modals.length,0);assert.match(c.logs.at(-1),/ვერ დადასტურდა/);
  disk.fail=false;await c.sosSend();
  const db=JSON.parse(disk.raw);
  assert.equal(db.sos.length,1);assert.equal(db.notifications.length,1);assert.equal(db.audit.length,1);
  assert.equal(db.notifications[0].employeeId,'b');assert.match(c.modals.at(-1),/1 მიმღებისთვის/);
  assert.doesNotMatch(c.modals.at(-1),/მალე დაგიკავშირდებიან/);assert.equal(c.phones.length,0);
});
test('SOS records a request with no recipients truthfully; retry after an administrator is assigned uses the same request',async()=>{
  const seed=data();seed.users=[];delete seed.employees[0].managerId;
  const disk=storage(seed), c=runtime(disk);c.S._sos={cat:'other',text:'example'};
  await c.sosSend();
  assert.match(c.modals.at(-1),/მიმღები ვერ მოიძებნა/);assert.ok(c.S._sos);
  const current=JSON.parse(disk.raw);current.users.push({id:'new',role:'admin',employeeId:'c'});
  disk.raw=JSON.stringify(current);await c.sosSend();const db=JSON.parse(disk.raw);
  assert.equal(db.sos.length,1);assert.equal(db.notifications.length,1);assert.equal(db.audit.length,1);
  assert.equal(db.notifications[0].employeeId,'c');assert.equal(c.S._sos,null);
});
test('demo communications and explicit SMS test preferences cannot reach a configured fake transport',async()=>{
  const c=runtime(), s=c.settings(), row={phone:'000000000',text:'example'};
  s.smsUrl='https://provider.invalid';s.demoWorkspace=true;s.smsx={test:false};
  assert.equal((await c.smsDeliver('one',row)).status,'simulated');
  c.S.emp.phone=row.phone;assert.equal((await c.sendSms('a','demo','mass')).status,'simulated');
  c.tbCall();c.tbWa();assert.equal(c.location.href,undefined);assert.equal(c.phones.length,0);
  assert.doesNotMatch(c.tbContactButtons(),/href=/);
  s.demoWorkspace=false;s.smsx.test=true;
  assert.equal((await c.smsDeliver('two',row)).status,'simulated');assert.equal(c.phones.length,0);
  s.smsx.test=false;
  assert.equal((await c.smsDeliver('retry',{...row,mode:'test',simulated:true})).status,'simulated');
  assert.equal(c.phones.length,0);assert.equal(c.smsStatus({status:'sent',mode:'test'}),'simulated');
  assert.equal((await c.smsDeliver('real',row)).status,'sent');assert.equal(c.phones.length,1);
  delete s.smsx;
  assert.equal((await c.smsDeliver('legacy',row)).status,'sent');assert.equal(c.phones.length,2);
  s.companyPhone='555000001';s.companyWhatsApp='555000002';
  c.tbCall();c.tbWa();assert.equal(c.location.href,'tel:+995555000001');assert.equal(c.phones.at(-1),'https://wa.me/995555000002');assert.equal(c.phones.length,3);
  assert.match(c.tbContactButtons(),/href="tel:/);
  c.fetch=async()=>({ok:false,status:503,text:async()=>''});
  assert.equal((await c.smsDeliver('bad',row)).status,'failed');
});

test('normal survey submission uses one owner revision or provider transaction and retries a rejected commit',async()=>{
  for(const mode of ['owner','provider']){
    const disk=storage(), c=runtime(disk,mode);
    let fail=true, commits=0;
    if(mode==='owner'){
      c.HROwner={runRow:action=>action(),commit(expected,next){
        assert.equal(expected,disk.raw);if(fail)throw Error('server unavailable');
        disk.raw=next;commits++;
      }};
    }else{
      c.DB={
        collection:table=>({doc:id=>({table,id})}),
        async runTransaction(fn){
          const db=JSON.parse(disk.raw);
          await fn({
            async get({table,id}){const row=db[table].find(r=>r.id===id);return {data:()=>row};},
            set({table,id},row){db[table]=db[table].filter(r=>r.id!==id);db[table].push({...row,id});}
          });
          if(fail)throw Error('transaction aborted');
          disk.raw=JSON.stringify(db);commits++;
        }
      };
    }
    await c.svSubmit('s');assert.equal(commits,0,mode);assert.equal(c.col.survdone.length,0);
    assert.equal(c.S._svA.q,'answer');fail=false;await c.svSubmit('s');
    const db=JSON.parse(disk.raw);
    assert.equal(commits,1,mode);assert.equal(db.survresp.length,1);assert.equal(db.survdone.length,1);
  }
});
test('named survey retains employee attribution and a same-tab double click only publishes once',async()=>{
  const seed=data();seed.surveys[0].anon=false;const disk=storage(seed), c=runtime(disk);
  await Promise.all([c.svSubmit('s'),c.svSubmit('s')]);
  const db=JSON.parse(disk.raw);assert.equal(db.survresp.length,1);
  assert.equal(db.survresp[0].employeeId,'a');assert.ok(db.survresp[0].at.includes('T'));
});
test('a group reply saves its photos, text and recipient notices together and keeps the draft on failure',async()=>{
  const d=data();d.employees.forEach(e=>e.unitId='A');
  const disk=storage(d), c=runtime(disk);
  c.fields.set('igta',{value:'note'});c.S._chPics=['image'];
  disk.fail=true;await c.igSend('A');
  assert.equal(disk.writes,0);assert.equal(c.col.igmsg.length,0);assert.equal(c.S._chPics.length,1);
  assert.equal(c.fields.get('igta').value,'note');
  disk.fail=false;await c.igSend('A');const db=JSON.parse(disk.raw);
  assert.equal(disk.writes,1);assert.deepEqual(db.igmsg.map(row=>row.pic||row.text),['image','note']);
  assert.deepEqual(db.notifications.map(n=>[n.employeeId,n.igUnit]),[['b','A'],['c','A']]);
});
test('a recipient reply checks unit membership on the stored thread and includes the sender notification and read mark',async()=>{
  const d=data();d.chats=[{id:'thread',byEmp:'b',byUnit:'B',status:'open'}];
  d.chatconv=[{id:'cv',chatId:'thread',unit:'A',status:'open'},{id:'other',chatId:'thread',unit:'C',status:'open'}];
  const disk=storage(d), c=runtime(disk);
  c.fields.set('chr_cv',{value:'received'});c.fields.set('chr_other',{value:'unrelated'});
  await c.chatReply('other');assert.equal(disk.writes,0);
  c.S._chPics=['image'];disk.fail=true;await c.chatReply('cv');
  assert.equal(disk.writes,0);assert.equal(c.S._chPics.length,1);assert.equal(c.fields.get('chr_cv').value,'received');
  disk.fail=false;await c.chatReply('cv');const db=JSON.parse(disk.raw);
  assert.equal(disk.writes,1);assert.deepEqual(db.chatmsg.map(m=>[m.side,m.pic||m.text]),[['recipient','image'],['recipient','received']]);
  assert.equal(db.chatread.length,1);assert.deepEqual(db.notifications.map(n=>n.employeeId),['b']);
});
test('adding a recipient to an existing thread saves its conversation and notices together and does not duplicate an add',async()=>{
  const d=data();d.chats=[{id:'thread',byEmp:'a',byUnit:'A',text:'question',status:'open'}];
  const disk=storage(d),c=runtime(disk);
  disk.fail=true;await c.chatAddObjectDo('thread','B');assert.equal(disk.writes,0);assert.equal(c.col.chatconv.length,0);
  disk.fail=false;await c.chatAddObjectDo('thread','B');await c.chatAddObjectDo('thread','B');
  const db=JSON.parse(disk.raw);assert.equal(db.chatconv.length,1);assert.equal(db.notifications.length,1);
  assert.equal(db.notifications[0].employeeId,'b');assert.equal(db.notifications[0].convId,db.chatconv[0].id);
});
test('publishing a survey commits the actual audience and its notifications together, rejects an empty questionnaire, and preserves the draft on failure',async()=>{
  const disk=storage(), c=runtime(disk);c.S.workspace='admin';c.svAdm=()=>true;
  const draft={title:'Review',unit:'all',anon:true,mandatory:true,questions:[]};c.S._svD=draft;c.S._svAsk=true;
  await c.svSave(true);assert.equal(disk.writes,0);assert.match(c.logs.at(-1),/კითხვა/);
  draft.questions=[{id:'q1',type:'text',text:'Comment'}];disk.fail=true;
  await c.svSave(true);assert.equal(disk.writes,0);assert.equal(c.S._svD,draft);
  disk.fail=false;c.S._svAsk=true;await c.svSave(true);
  const db=JSON.parse(disk.raw),article=db.surveys.find(s=>s.title==='Review');
  assert.ok(article);assert.equal(disk.writes,1);assert.equal(db.notifications.filter(n=>n.surveyId===article.id).length,3);
});
test('workchat loads live replies when idle and preserves compose, photos, modal and newly-typed drafts',async()=>{
  const code=section(read('simulation-workspace.js'),'  function canRefreshView(){',"  window.addEventListener('storage'");
  const state={S:{view:'workchat'},actor:'e',raw:'first',revision:'r',uid:'u',identity:'i',ticket:null,
    document:{hidden:false,activeElement:null,querySelectorAll:()=>state.fields,getElementById:()=>null},
    fields:[],calls:0,display:0,COLS:['users','employees','chatmsg'],col:{},IDX_VER:0,refreshing:false,
    HRSimulation:{runRow:async action=>action()},applyWS(){},byId:()=>({id:'u'}),empOf:()=>({id:'e'}),
    async readFresh(){state.calls++;if(state.typedDuringRead)state.fields=[{value:'in progress'}];
      return {uid:'u',identity:'i',data:{chatmsg:[{id:'new'}]}}},
    update(){},render(){state.display++;}};
  state.window=state;vm.runInNewContext(code,state);
  for(const temporarily of [{_chNew:{}},{_chPics:['photo']},{modal:true}]){
    Object.assign(state.S,temporarily);await state.refresh();for(const k of Object.keys(temporarily))delete state.S[k];
  }
  state.fields=[{value:'unfinished'}];await state.refresh();assert.equal(state.calls,0);
  state.fields=[];state.typedDuringRead=true;await state.refresh();assert.equal(state.calls,1);assert.equal(state.display,0);
  state.fields=[];state.typedDuringRead=false;await state.refresh();assert.equal(state.display,1);assert.equal(state.col.chatmsg[0].id,'new');
});
test('shift reminder and absence checks use Tbilisi wall time even on a UTC device',async()=>{
  const tick=section(sms,'async function smsTick(){','setInterval(()=>smsTick()');
  let now=Date.parse('2026-11-20T20:10:00+04:00'), event='shift.remind';
  class DeviceUtc extends Date{
    constructor(value){super(arguments.length===0?now:typeof value==='string'&&/T\d\d:\d\d:\d\d$/.test(value)?value+'Z':value);}
    toTimeString(){return this.toISOString().slice(11,19)+' GMT+0000';}
  }
  const events=[], emp={id:'e',status:'active'},schedules=[{date:'2026-11-21',employeeId:'e',scheduleId:'s'}];
  const ctx={Date:DeviceUtc,S:{emp},isMgr:()=>true,empOf:()=>emp,
    todayISO:()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tbilisi'}).format(now),
    tbTimeFormat:new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tbilisi',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),
    smsCfg:()=>({on:true,remindAt:'20:00',absentAfter:30,since:'2026-01-01'}),smsRule:e=>({on:e===event}),
    addDays:()=>'2026-11-21',byId:()=>({start:'09:00',end:'18:00'}),col:{shifts:schedules,attendance:[]},
    fmt:d=>d,smsEmit:async type=>events.push(type)};
  vm.runInNewContext(tick,ctx);await ctx.smsTick();
  now=Date.parse('2026-11-21T09:40:00+04:00');event='att.absent';await ctx.smsTick();
  assert.deepEqual(events,['shift.remind','att.absent']);
});

test('ordinary HR sending and acknowledgement roll back the message, alert and audit together and keep SMS hooks after commit',async()=>{
  const disk=storage(), c=runtime(disk), hooks=[];
  c.S.workspace='admin';c.S._hrKind='task';c.S.tab={};
  const fields={hr1:'all',hr3:'synthetic task',hr4:'2026-12-01'};
  Object.assign(c,{val:id=>fields[id],isAdmin:()=>true,fmt:day=>day,
    HR_KIND:{task:'დავალება'},HR_ST:{done:'შესრულდა'},smsOnSave:async(...args)=>hooks.push(args)});
  disk.fail=true;await c.hrSend();
  let saved=JSON.parse(disk.raw);
  assert.deepEqual([saved.hrmsgs.length,saved.notifications.length,saved.audit.length,hooks.length],[0,0,0,0]);
  disk.fail=false;await c.hrSend();saved=JSON.parse(disk.raw);
  assert.deepEqual(saved.hrmsgs.map(row=>row.employeeId).sort(),['a','b','c']);
  assert.deepEqual([saved.notifications.length,saved.audit.length,hooks.length],[3,1,3]);
  const target=saved.hrmsgs.find(row=>row.employeeId==='b');
  c.S.workspace='personal';await c.hrSetStatus(target.id,'done');
  assert.equal(JSON.parse(disk.raw).hrmsgs.find(row=>row.id===target.id).status,'sent');
  c.S.emp=c.col.employees[1];c.S.me={id:'other'};
  disk.fail=true;await c.hrSetStatus(target.id,'done');
  assert.equal(hooks.length,3);assert.equal(JSON.parse(disk.raw).notifications.length,3);
  disk.fail=false;await c.hrSetStatus(target.id,'done');await c.hrSetStatus(target.id,'done');saved=JSON.parse(disk.raw);
  assert.equal(saved.hrmsgs.find(row=>row.id===target.id).status,'done');
  assert.equal(saved.notifications.length,4);assert.equal(saved.notifications.at(-1).employeeId,'a');assert.equal(hooks.length,4);
});

test('failed offline SMS simulation logging can be retried without losing events',async()=>{
  const c={S:{emp:{id:'a'},_sxKeys:new Set()},col:{sms:[]},
    smsCfg:()=>({on:true,test:true}),smsRule:()=>({on:true,text:'synthetic'}),SX_DEF:{event:{l:'event'}},
    sxBase:()=>({}),sxFill:text=>text,sxRecipients:()=>[{id:'a',phone:'000000000',role:'emp'}],sxDigits:s=>s,
    hrSimulatedWorkspace:()=>true,uid:()=> 'id',settings:()=>({})};
  let calls=0;c.smsDeliver=async()=>{if(++calls===1)throw Error('disk failure');c.col.sms.push({key:'event|key|000000000'});};
  vm.runInNewContext(section(sms,'async function smsEmit(','async function smsDeliver('),c);
  await assert.rejects(c.smsEmit('event','key',{},{emp:{id:'a'}}));
  await c.smsEmit('event','key',{},{emp:{id:'a'}});await c.smsEmit('event','key',{},{emp:{id:'a'}});
  assert.equal(calls,2);assert.equal(c.col.sms.length,1);
});

test('the shared issue registry survives revisits and preserves each account’s original legacy rows separately',()=>{
  const map=new Map(),native={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
  const S={me:{id:'ua'},emp:{id:'a'}},oldKey='ghr-new-workchat-issues-v1';
  const original=JSON.stringify({issues:[{id:'one',registrant:{id:'a'},number:2},{id:'two',registrant:{id:'b'},number:9}]});
  map.set(oldKey,original);
  const c={S,window:{localStorage:native},HRSimulation:{},settings:()=>({})};
  vm.runInNewContext(read('issue-device-store.js'),c);
  c.window.localStorage={getItem:()=>null};
  const viewA=c.window.__gwcIssueStore(),before=viewA.read(),db=JSON.parse(before);
  assert.deepEqual(db.issues.map(x=>x.id),['one']);
  db.issues.push({id:'new',registrant:{id:'a'}});viewA.write(before,JSON.stringify(db));
  assert.throws(()=>viewA.write(before,JSON.stringify(db)));
  assert.equal(c.window.__gwcIssueStore().read(),JSON.stringify(db));
  S.me={id:'ub'};S.emp={id:'b'};
  assert.throws(()=>viewA.read());const viewB=c.window.__gwcIssueStore();
  assert.deepEqual(JSON.parse(viewB.read()).issues.map(x=>x.id),['two']);
  assert.equal(map.get(oldKey),original);
  S.viewAs='a';assert.throws(()=>viewB.read());
});

test('new issue form, detail Back and the workchat list use the same signed-in account storage',()=>{
  const rows=new Map(),frames=new Map(),listeners={},historyStates=[null];
  const native={getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,v)};
  const GWC={},S={me:{id:'ua'},emp:{id:'a',unitId:'branch'},view:'workchat'},directory={units:[{id:'branch',type:'branch'}],
    employees:[{id:'a',unitId:'branch',name:'Synthetic A'},{id:'b',unitId:'branch',name:'Synthetic B'}],users:[]};
  function element(){return {value:'',classList:{add(){},remove(){}},addEventListener(){},setAttribute(){},append(...els){this.children=els;},remove(){frames.delete(this.id);}};}
  const document={getElementById:k=>frames.get(k),createElement:element,body:{appendChild:el=>frames.set(el.id,el)}};
  const history={get state(){return historyStates.at(-1);},pushState(s){historyStates.push(s);},replaceState(s){historyStates[historyStates.length-1]=s;},back(){historyStates.pop();listeners.popstate({state:this.state});}};
  let list='';
  const parent={S,GWC,document,history,HRSimulation:{},localStorage:native,col:directory,
    hrSimulatedWorkspace:()=>true,chatAdminActor:()=>false,empName:e=>e.name,chatWhen:()=>'',esc:String,
    addEventListener:(k,fn)=>listeners[k]=fn,render:()=>{list=GWC.issueRows(false,'','');}};
  parent.window=parent;
  vm.runInNewContext(read('issue-device-store.js'),parent);
  parent.localStorage={getItem:()=>null};
  vm.runInNewContext(section(read('new-workchat.js'),'  var closed=function(x){','  // Remove only the two highlighted'),parent);
  const html=read('workchat-issues.html'),editor=section(html,'/* == issues/app.js == */','</script>');
  function open(route){
    GWC.issue(route);
    const overlay=document.getElementById('ghr-workchat-issue-frame');assert.ok(overlay);
    const fields=new Map(),events={};
    const querySelector=k=>{if(!fields.has(k))fields.set(k,element());return fields.get(k);};
    const context={document:{querySelector,addEventListener:(key,fn)=>events[key]=fn},URLSearchParams,
      location:{search:'?'+route},setTimeout(){},clearTimeout(){},alert:assert.fail,
      window:{parent,DEMOShared:{getDirectory:parent.__gwcDirectory,getContext:parent.__gwcContext}}};
    vm.runInNewContext(editor,context);
    function click(key){const target={closest:()=>target,hasAttribute:a=>a===key};events.click({target});}
    return {fields,click,overlay};
  }
  let frame=open('new=1');
  assert.match(frame.fields.get('#app').innerHTML,/data-submit/);
  const input=frame.fields.get('#descBox');input.value='Synthetic issue detail';input.oninput();frame.click('data-submit');
  assert.match(frame.fields.get('#app').innerHTML,/Synthetic issue detail/);
  assert.match(frame.fields.get('#app').innerHTML,/data-back/);
  frame.click('data-back');assert.equal(frames.size,0);assert.match(list,/Synthetic issue detail/);
  const id=JSON.parse(parent.__gwcIssueStore().read()).issues[0].id;
  frame=open('issue='+id);assert.match(frame.fields.get('#app').innerHTML,/Synthetic issue detail/);
  history.back();assert.equal(frames.size,0);assert.match(list,/Synthetic issue detail/);
  frame=open('issue='+id);frame.overlay.children[0].onclick();assert.equal(frames.size,0);
  S.me={id:'ub'};S.emp=directory.employees[1];parent.render();assert.doesNotMatch(list,/Synthetic issue detail/);
});
