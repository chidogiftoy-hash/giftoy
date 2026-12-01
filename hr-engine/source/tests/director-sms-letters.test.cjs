const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {gzipSync}=require('node:zlib');
const {randomBytes,createCipheriv}=require('node:crypto');
const source=(dir,file)=>readFileSync(join(__dirname,'..',dir,file),'utf8');
const origin='https://letters.example',owner={'oai-authenticated-user-id':'site-owner','oai-authenticated-user-email':'owner@example.test'};
const liveKey='director/workspace-v1.json',trainingKey='simulation/assigned-workspace-v1.json';
const main={id:'main',directorId:'e0'},people=[{id:'e0',firstName:'Director',status:'active',unitId:'hq',phone:'+995500000001'},{id:'e1',firstName:'Writer',status:'active',unitId:'hq'}];
const base={users:[{id:'u0',employeeId:'e0',role:'admin'},{id:'u1',employeeId:'e1',role:'employee'}],settings:[main],employees:people,units:[{id:'hq',name:'Office'}],dmsgs:[],dpics:[],tests:[],testruns:[],ratingAppealAccess:[],ratingCases:[],shifts:[],attendance:[],schedules:[],applications:[],positions:[]};
const seedKey=randomBytes(32),iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',seedKey,iv);
const seed=Buffer.concat([Buffer.from('GHR1'),iv,cipher.update(gzipSync(JSON.stringify(base))),cipher.final(),cipher.getAuthTag()]);
const assets={'/private-space.bin':['application/octet-stream',seed.toString('base64')]};
for(const name of ['index.html','director-otp.html','simulation-login.html'])assets['/'+name]=['text/html',gzipSync(source('dist',name)).toString('base64')];
const code=['const ASSETS='+JSON.stringify(assets),...['assessment-ledger','assessment-hr','assessment-examples','assessment-simulation','document-revisions','worktime','chat-routing'].map(n=>source('dist',n+'.js')),...['simulation-data','simulation-access','simulation-api','director-auth','director-practice','confidential-mail','routes'].map(n=>source('worker',n+'.mjs'))].join(';\n');
const modulePromise=import('data:text/javascript;base64,'+Buffer.from(code).toString('base64')).then(m=>m.default);
function fixture(t){
  const records=new Map();let revision=0,clock=Date.now(),lastCode,accepted=true,sends=0;
  t.mock.method(Date,'now',()=>clock);
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    assert.equal(url,'https://smsoffice.ge/api/v2/send/');const form=new URLSearchParams(init.body);
    assert.equal(form.get('destination'),'995500000001');assert.equal(form.get('key'),'mock-provider-key');
    lastCode=form.get('content').match(/[0-9]{6}/)[0];sends++;
    return Response.json(accepted?{Success:true,ErrorCode:0}:{Success:false,ErrorCode:99});
  });
  function store(key,value,customMetadata){const text=JSON.stringify(value);const entry={key,httpEtag:'"'+(++revision)+'"',json:async()=>JSON.parse(text),customMetadata};records.set(key,entry);return entry}
  store(liveKey,base);
  store(trainingKey,{data:{...base,settings:[{...main,demoWorkspace:true,assignedSimulation:true,simulationAppealsSeeded:true}]}});
  const staff=crypto.randomUUID(),admin=crypto.randomUUID();
  for(const [token,employeeId] of [[staff,'e1'],[admin,'e0']])store('simulation/sessions/'+token,{employeeId,expires:clock+86400000,viewKey:'sim'});
  const env={HR_DIRECTOR_UID:'u0',HR_DIRECTOR_EMAIL:'owner@example.test',HR_WORKSPACE_KEY:seedKey.toString('base64url'),BUCKET:{
    async get(key){return records.get(key)||null},async delete(key){records.delete(key)},
    async put(key,body,opts={}){const old=records.get(key),c=opts.onlyIf;
      if(c?.get('If-None-Match')==='*'&&old||c?.has('If-Match')&&c.get('If-Match')!==old?.httpEtag)return null;
      return store(key,JSON.parse(body),opts.customMetadata)},
    async list({prefix}){return {objects:[...records.values()].filter(r=>r.key.startsWith(prefix)),truncated:false}}
  }};
  const call=async(path,body,headers={},method=body?'POST':'GET')=>(await modulePromise).fetch(new Request(origin+path,{method,headers:{...(body?{'Content-Type':'application/json',Origin:origin}:{}),...headers},body:body?JSON.stringify(body):undefined}),env);
  const auth=(act,body,headers)=>call('/api/director/auth/'+act,body,headers);
  const cookie=(r,key)=>r.headers.getSetCookie().find(h=>h.startsWith(key+'='))?.split(';')[0];
  async function enroll(){
    const start=await auth('setup',{phone:'500000001',sender:'CHIDO',apiKey:'mock-provider-key'},owner);
    assert.equal(start.status,200);const challenge=cookie(start,'__Host-chido-verify');assert.ok(challenge);
    const confirm=await auth('verify',{code:lastCode},{...owner,Cookie:challenge});assert.equal(confirm.status,200);
    return {Cookie:cookie(confirm,'__Host-chido-director')};
  }
  return {auth,call,store,records,env,staff:{Authorization:'Bearer '+staff},admin:{Authorization:'Bearer '+admin},
    enroll,cookie,wait:n=>clock+=n,delivery:b=>accepted=b,code:()=>lastCode,sends:()=>sends};
}
test('SMS activation is owner verified, delivery failure does not activate and the provider key is sealed',async t=>{
  const f=fixture(t);const input={phone:'500000001',sender:'CHIDO',apiKey:'mock-provider-key'};
  assert.equal((await f.auth('setup',input,f.admin)).status,403);
  assert.equal((await f.auth('setup',input,{...owner,Origin:'https://elsewhere.example'})).status,403);
  assert.equal((await f.auth('setup',null,owner)).status,200);
  assert.equal((await f.auth('request',{})).status,503);
  f.delivery(false);assert.equal((await f.auth('setup',input,owner)).status,502);
  assert.equal((await(await f.auth('status')).json()).configured,false);
  f.delivery(true);f.wait(60000);
  const challenge=await f.auth('setup',input,owner),headers={Cookie:f.cookie(challenge,'__Host-chido-verify')};
  assert.equal((await f.auth('verify',{code:f.code()},headers)).status,403);
  const ok=await f.auth('verify',{code:f.code()},{...owner,...headers});assert.equal(ok.status,200);
  assert.match(ok.headers.getSetCookie()[0],/HttpOnly; Secure; SameSite=Strict/);
  assert.equal((await f.auth('verify',{code:f.code()},{...owner,...headers})).status,401);
  const config=JSON.stringify(await f.records.get('director-auth/v1/config').json());
  assert.ok(!config.includes(input.apiKey)&&!config.includes(input.phone));
  assert.equal((await f.auth('setup',input,owner)).status,409);
});
test('daily sign-in uses only the SMS code; limited, browser-bound and single use',async t=>{
  const f=fixture(t);await f.enroll();
  assert.equal((await f.call('/api/director/workspace',null,owner)).status,401);
  const page=await f.call('/director/analytics/changes',null,owner);assert.match(await page.text(),/director-otp.js/);
  assert.equal((await f.auth('request',{})).status,429);f.wait(60000);
  let r=await f.auth('request',{}),h={Cookie:f.cookie(r,'__Host-chido-verify')};const bad=f.code()==='000000'?'000001':'000000';
  assert.equal((await f.auth('verify',{code:f.code()})).status,401);
  for(let i=0;i<5;i++)assert.equal((await f.auth('verify',{code:bad},h)).status,401);
  assert.equal((await f.auth('verify',{code:f.code()},h)).status,401);
  f.wait(60000);r=await f.auth('request',{});h={Cookie:f.cookie(r,'__Host-chido-verify')};
  const wins=await Promise.all([f.auth('verify',{code:f.code()},h),f.auth('verify',{code:f.code()},h)]);
  assert.deepEqual(wins.map(r=>r.status).sort(),[200,401]);const s={Cookie:f.cookie(wins.find(r=>r.ok),'__Host-chido-director')};
  assert.equal((await f.call('/api/director/workspace',null,s)).headers.get('X-HR-Director-Auth'),'sms');
  assert.equal((await f.call('/director/analytics/changes',null,s)).status,302);
  assert.match(await(await f.call('/appeals',null,s)).text(),/director-session.js/);
  assert.equal((await f.auth('logout',{},s)).status,200);assert.equal((await f.call('/api/director/workspace',null,s)).status,401);
});
test('4-minute server inactivity boundary includes background, baseline, polling, refresh and late activity',async t=>{
  const f=fixture(t),s=await f.enroll();f.wait(239999);
  for(const path of ['/api/director/baseline','/api/director/workspace','/api/letters/work/list'])assert.equal((await f.call(path,null,s)).status,200);
  assert.equal((await f.call('/api/director/workspace',null,s,'HEAD')).status,200);
  assert.equal((await(await f.auth('status',null,s)).json()).remaining,1);
  f.wait(1);assert.equal((await f.auth('activity',{age:0},s)).status,401);
  assert.equal((await f.call('/api/director/workspace',null,s)).status,401);assert.equal((await f.call('/api/letters/work/list',null,s)).status,401);
});
test('continued activity can cross 10 hours, delayed heartbeats preserve actual idle time',async t=>{
  const f=fixture(t),s=await f.enroll();
  for(let i=0;i<202;i++){f.wait(185000);assert.equal((await f.auth('activity',{age:250},s)).status,200)}
  assert.equal((await f.auth('activity',{age:-1},s)).status,422);
  f.wait(239749);assert.equal((await(await f.auth('status',null,s)).json()).remaining,1);f.wait(1);
  assert.equal((await f.auth('activity',{age:0},s)).status,401);
});
const encode=b=>Buffer.from(b).toString('base64');
async function part(aes,text){
  const iv=randomBytes(12);return {ct:encode(await crypto.subtle.encrypt({name:'AES-GCM',iv},aes,Buffer.from(text))),iv:encode(iv)};
}
async function letter(pub,opts={}){
  const aes=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt']);
  const key=await crypto.subtle.importKey('spki',Buffer.from(pub.pub,'base64'),{name:'RSA-OAEP',hash:'SHA-256'},false,['encrypt']);
  const wk=encode(await crypto.subtle.encrypt({name:'RSA-OAEP'},key,await crypto.subtle.exportKey('raw',aes)));
  return {id:crypto.randomUUID(),keyId:pub.id,wk,...await part(aes,JSON.stringify({text:'Confidential message'})),pictures:[await part(aes,'data:image/jpeg;base64,AAAA')],once:false,anon:false,...opts};
}
async function decrypt(row,ct=row){
  const key=await crypto.subtle.importKey('raw',Buffer.from(row.key,'base64'),'AES-GCM',false,['decrypt']);
  return Buffer.from(await crypto.subtle.decrypt({name:'AES-GCM',iv:Buffer.from(ct.iv,'base64')},key,Buffer.from(ct.ct,'base64'))).toString();
}
test('shared training staff can send before activation; only the SMS director can read named letters and photos across folders',async t=>{
  const f=fixture(t),send='/api/letters/training/',pub=await(await f.call(send+'key',null,f.staff)).json();
  const draft=await letter(pub);assert.equal((await f.call(send+'send',draft,f.staff)).status,201);
  assert.equal((await f.call(send+'send',draft,f.staff)).status,201);
  for(const h of [owner,f.staff,f.admin])assert.equal((await f.call(send+'list',null,h)).status,401);
  assert.equal((await f.call(send+'send',draft)).status,401);
  const s=await f.enroll(),unread=await(await f.call(send+'list',null,s)).json();assert.equal(unread.letters.length,1);
  assert.equal((await(await f.call('/api/letters/work/list',null,s)).json()).letters.length,0);
  const args={id:draft.id,openId:crypto.randomUUID()};
  const opened=await(await f.call(send+'open',args,s)).json();assert.equal(opened.author.name,'Writer');assert.equal(JSON.parse(await decrypt(opened)).text,'Confidential message');
  assert.equal(await decrypt(opened,opened.pictures[0]),'data:image/jpeg;base64,AAAA');
  assert.equal((await f.call(send+'seen',args,s)).status,200);
  assert.equal((await(await f.call(send+'list',null,s)).json()).letters[0].status,'read');
  assert.equal((await f.call(send+'open',{...args,openId:crypto.randomUUID()},s)).status,200);
  assert.equal((await f.call(send+'remove',{id:draft.id},s)).status,200);assert.equal((await f.call(send+'open',args,s)).status,404);
});
test('anonymous one-time letter has no author, is reserved once and consumed after acknowledgement',async t=>{
  const f=fixture(t),s=await f.enroll(),url='/api/letters/training/',pub=await(await f.call(url+'key',null,f.staff)).json();
  const draft=await letter(pub,{once:true,anon:true});assert.equal((await f.call(url+'send',draft,f.staff)).status,201);
  const a={id:draft.id,openId:crypto.randomUUID()},b={...a,openId:crypto.randomUUID()};
  const opened=await(await f.call(url+'open',a,s)).json();assert.equal(opened.author,null);
  assert.equal((await f.call(url+'open',b,s)).status,409);assert.equal((await f.call(url+'seen',b,s)).status,409);
  assert.equal((await f.call(url+'open',a,s)).status,200);assert.equal((await f.call(url+'seen',a,s)).status,200);
  assert.equal((await f.call(url+'seen',a,s)).status,200);assert.equal((await f.call(url+'open',a,s)).status,410);
  assert.equal((await(await f.call(url+'list',null,s)).json()).letters.length,0);
  const kept=await f.records.get('confidential-mail/v1/training/messages/'+draft.id).json();
  for(const key of ['ct','wk','author','pictures'])assert.ok(!Object.hasOwn(kept,key));
});
test('legacy archive stays encrypted, its original key is checked once, and whole-workspace edits never erase it',async t=>{
  const f=fixture(t),s=await f.enroll(),url='/api/letters/work/';
  const pair=await crypto.subtle.generateKey({name:'RSA-OAEP',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']);
  const pub=encode(await crypto.subtle.exportKey('spki',pair.publicKey)),privateKey=encode(await crypto.subtle.exportKey('pkcs8',pair.privateKey));
  const draft=await letter({id:'legacy',pub}),legacy={id:'old-id',status:'sent',at:'2026-01-01',np:1,iv:draft.iv,wk:draft.wk,ct:draft.ct};
  const settings={...main,dirKey:{enc:'past-wrapper',iv:'original-iv',salt:'original-salt',pub}};
  const old={...base,settings:[settings],dmsgs:[legacy],dpics:[{id:'old-id_0',mid:legacy.id,...draft.pictures[0]}]};
  f.store(liveKey,old);f.store(trainingKey,{data:{...old,settings:[{...settings,demoWorkspace:true,assignedSimulation:true,simulationAppealsSeeded:true}]}});
  const w=await f.call('/api/director/workspace',null,s);const generic=await w.json();
  assert.deepEqual(generic.dmsgs,[]);assert.ok(!('dirKey' in generic.settings[0]));
  const h={...s,'If-Match':w.headers.get('ETag')};
  assert.equal((await f.call('/api/director/workspace',[['dmsgs','old-id',null]],h,'PATCH')).status,403);
  assert.equal((await f.call('/api/director/workspace',[['settings','main',{...main,note:'edited'}]],h,'PATCH')).status,204);
  assert.equal((await f.records.get(liveKey).json()).settings[0].dirKey.enc,'past-wrapper');
  const sim=await(await f.call('/api/simulation/workspace',null,f.admin)).json();assert.deepEqual(sim.dpics,[]);assert.ok(!('dirKey'in sim.settings[0]));
  assert.equal((await f.call('/api/simulation/workspace',[['dmsgs',legacy.id,null,{...legacy,ct:'changed'}]],f.admin,'PATCH')).status,403);
  const args={id:'old-id',legacy:true,openId:crypto.randomUUID()};
  assert.equal((await f.call(url+'open',args,s)).status,409);assert.equal((await f.call(url+'archive-key',null,f.admin)).status,401);
  assert.equal((await(await f.call(url+'archive-key',null,s)).json()).pub,pub);
  assert.equal((await f.call(url+'import',{privateKey:'wrong',pub},s)).status,422);
  assert.equal((await f.call(url+'import',{privateKey,pub},s)).status,200);
  const opened=await(await f.call(url+'open',args,s)).json();assert.equal(JSON.parse(await decrypt(opened)).text,'Confidential message');
  assert.equal((await f.call(url+'seen',args,s)).status,200);assert.equal((await(await f.call(url+'list',null,s)).json()).needsImport,false);
});
test('hosted mobile views send from the employee form, open both inboxes after one login and recover from a lost acknowledgement',async t=>{
  const f=fixture(t),vm=require('node:vm'),s=await f.enroll();let missed=false;
  function ui(training){
    let html='',success=0;
    const S={me:{id:training?'u1':'u0'},view:'dletter',workspace:training?'personal':'admin',_dlPics:[]};
    const apiFetch=async(path,init)=>{
      const body=init.body&&JSON.parse(init.body);
      const r=await f.call(path,body,{...init.headers,...(training?f.staff:s)},init.method);
      if(!training&&path.endsWith('/seen')&&r.ok&&!missed){missed=true;throw Error('lost reply')}
      return r;
    };
    const document={querySelector:()=>null};
    const context={crypto,TextEncoder,TextDecoder,URLSearchParams,Uint8Array,atob,btoa,fetch:apiFetch,S,document,location:{pathname:training?'/training':'/director',search:''},
      HRTrialSession:{current:()=>null},HRDirectorIdle:{active:!training},queueMicrotask,addEventListener(){},go(){},empOf:()=>people[0],dirId:()=>people[0].id,empName:()=>people[0].firstName,
      isDir:()=>!training,dlReaderCard:()=>'<section>ვინ წაიკითხავს</section>',DL_IC:'✉',LOCK_IC:'',FB_TOPICS:[['work','სამუშაო']],fbTopic:t=>t,dlPicker:()=>'',sxSw:()=>'',esc:x=>String(x||''),
      dlResult:()=>{success++},dletterView(){},render:()=>{html=context.dletterView()},toast:()=>{},askYes:(_q,callback)=>callback()};
    context.window=context;vm.runInNewContext(source('dist','confidential-letters.js'),context);
    return {context,render:context.render,view:()=>html,success:()=>success};
  }
  const employee=ui(true);employee.render();assert.match(employee.view(),/დაშიფრული გაგზავნა/);assert.doesNotMatch(employee.view(),/PIN|ჯერ არ აქვს ჩართული/);
  employee.context.S._dlDraft='private body';employee.context.S._dlOnce=true;employee.context.S._dlPics=['data:image/jpeg;base64,AAAA'];await employee.context.HRLetters.send();
  assert.equal(employee.success(),1);
  const director=ui(false);director.render();
  for(let i=0;i<100&&!director.view().includes('ახალი (1)');i++)await new Promise(r=>setTimeout(r,1));
  assert.match(director.view(),/ყველა წერილი/);assert.match(director.view(),/ახალი \(1\)/);
  await director.context.HRLetters.open(0);assert.doesNotMatch(director.view(),/private body/);
  await director.context.HRLetters.open(0);assert.match(director.view(),/private body/);assert.match(director.view(),/alt="ფოტო 1"/);
  director.context.HRLetters.back();
  for(let i=0;i<100&&!director.view().includes('ახალი (0)');i++)await new Promise(r=>setTimeout(r,1));
  assert.match(director.view(),/ახალი \(0\)/);
});
test('client renewal ignores artificial activity and hidden tabs, and accepts real input in embedded work pages',async()=>{
  const vm=require('node:vm');let now=10000,id=0;const timers=new Map(),requests=[];
  function doc(){return {hidden:false,handlers:new Map(),getElementById:()=>({}),querySelectorAll:()=>[],addEventListener(type,fn){this.handlers.set(type,fn)}}}
  const document=doc(),child=doc(),window={addEventListener(){},dispatchEvent(){}};
  const context={window,document,location:{pathname:'/director',search:'',hash:'',replace(){}},Date:{now:()=>now},setTimeout(fn,delay){timers.set(++id,{fn,delay});return id},clearTimeout(k){timers.delete(k)},fetch:async(path,init)=>{
    requests.push({path,body:init.body&&JSON.parse(init.body)});return Response.json({remaining:240000});
  }};
  vm.runInNewContext(source('dist','director-session.js'),context);
  window.HRDirectorIdle.start(240000);assert.equal(requests.length,0);
  document.handlers.get('pointerdown')({isTrusted:false});assert.equal(requests.length,0);
  document.hidden=true;document.handlers.get('keydown')({isTrusted:true});assert.equal(requests.length,0);
  document.hidden=false;now+=15000;document.handlers.get('load')({target:{tagName:'IFRAME',contentDocument:child}});
  child.handlers.get('input')({isTrusted:true});await new Promise(r=>setImmediate(r));
  assert.deepEqual(requests,[{path:'/api/director/auth/activity',body:{age:0}}]);
  assert.ok([...timers.values()].some(t=>t.delay===240000));
});

const practiceBase='/api/director/practice/',practiceBox='/api/letters/practice/';
const practiceNumber='551766669';
async function enterPractice(f){
  const delivered=await f.call(practiceBase+'request',{phone:practiceNumber});
  assert.deepEqual(await delivered.json(),{simulated:true,code:'1234'});
  const challenge={Cookie:f.cookie(delivered,'__Host-chido-practice-code')};
  const entry=await f.call(practiceBase+'verify',{code:'1234'},challenge);
  assert.equal(entry.status,200);
  return {session:{Cookie:f.cookie(entry,'__Host-chido-practice')},challenge};
}
test('the prefilled director SMS demonstration needs no provider, uses a separate ticket and opens a populated fictional workspace',async t=>{
  const f=fixture(t);
  const html=await(await f.call('/director/demo')).text();
  assert.match(html,/id="practice-phone"[^>]+value="••• ••• 669"[^>]+readonly/);
  assert.equal((await f.call('/director-demo')).headers.get('location'),'/director/demo');
  assert.equal((await f.call(practiceBase+'request',{phone:'500000001'})).status,422);
  assert.equal((await f.call(practiceBase+'verify',{code:'1234'})).status,401);
  const {session,challenge}=await enterPractice(f);
  assert.equal(f.sends(),0);
  assert.equal((await f.call(practiceBase+'verify',{code:'1234'},challenge)).status,401);
  assert.equal((await f.auth('verify',{code:'1234'},challenge)).status,401);
  assert.equal((await f.call('/director-demo',null,session)).status,200);
  const workspace=await f.call(practiceBase+'workspace',null,session);
  assert.equal(workspace.headers.get('X-HR-Director-Remaining'),'240000');
  const data=await workspace.json();assert.equal(data.employees.length,84);
  assert.equal(data.users.find(u=>u.id===workspace.headers.get('X-HR-Simulation-User')).role,'admin');
  assert.ok(data.shifts.length&&data.attendance.length&&data.tests.length);
  assert.ok(data.employees.every(e=>e.id.startsWith('practice-')&&!e.pid));
  assert.equal((await f.call('/api/director/workspace',null,session)).status,401);
  assert.equal((await f.call('/api/simulation/workspace',null,session)).status,401);
  for(const box of ['work','training'])assert.equal((await f.call('/api/letters/'+box+'/list',null,session)).status,401);
  assert.equal((await f.call(practiceBox+'list',null,f.admin)).status,401);
  assert.equal((await f.call(practiceBox+'list',null,await f.enroll())).status,401);
});
test('director demonstration encrypts persistent examples and new letters, preserves read receipts and cannot import a private archive',async t=>{
  const f=fixture(t),{session}=await enterPractice(f);
  const inbox=async()=>{const r=await f.call(practiceBox+'list',null,session);assert.equal(r.status,200);return (await r.json()).letters};
  const [first,second]=await Promise.all([inbox(),inbox()]);
  assert.deepEqual(first,second);assert.equal(first.length,2);assert.ok(first.some(m=>m.anon));
  const sample=first.find(m=>!m.anon),opening={id:sample.id,openId:crypto.randomUUID()};
  const response=await f.call(practiceBox+'open',opening,session);
  assert.equal(response.status,200);
  const example=JSON.parse(await decrypt(await response.json()));
  assert.match(example.text,/ცვლ/);
  const saved=await f.records.get('confidential-mail/v1/practice/messages/'+sample.id).json();
  assert.ok(saved.ct&&saved.wk&&!JSON.stringify(saved).includes(example.text));
  assert.equal((await f.call(practiceBox+'seen',opening,session)).status,200);
  assert.equal((await inbox()).find(m=>m.id===sample.id).status,'read');
  assert.equal((await f.call(practiceBox+'remove',{id:sample.id},session)).status,200);
  assert.ok(!(await inbox()).some(m=>m.id===sample.id));
  assert.equal((await f.call(practiceBox+'open',{...opening,legacy:true},session)).status,404);
  assert.equal((await f.call(practiceBox+'archive-key',null,session)).status,404);
  assert.equal((await f.call(practiceBox+'import',{pub:'old'},session)).status,404);
  const pub=await(await f.call(practiceBox+'key',null,f.staff)).json(),draft=await letter(pub,{once:true,anon:true});
  assert.equal((await f.call(practiceBox+'send',draft,f.staff)).status,201);
  const claim={id:draft.id,openId:crypto.randomUUID()};
  const opened=await(await f.call(practiceBox+'open',claim,session)).json();
  assert.equal(opened.author,null);assert.equal(JSON.parse(await decrypt(opened)).text,'Confidential message');
  assert.equal(await decrypt(opened,opened.pictures[0]),'data:image/jpeg;base64,AAAA');
  assert.equal((await f.call(practiceBox+'seen',claim,session)).status,200);
  assert.ok(!(await inbox()).some(m=>m.id===draft.id));
  const fresh=await enterPractice(f);
  assert.equal((await(await f.call(practiceBox+'list',null,fresh.session)).json()).letters.length,1);
  const assigned=await f.records.get(trainingKey).json();assert.deepEqual(assigned.data.employees,people);
});
test('practice tickets expire and actual input renews a four-minute session without extending it on reads',async t=>{
  const f=fixture(t);
  const delivered=await f.call(practiceBase+'request',{phone:practiceNumber}),ticket={Cookie:f.cookie(delivered,'__Host-chido-practice-code')};
  assert.equal((await f.call(practiceBase+'verify',{code:'9876'},ticket)).status,401);
  f.wait(300000);assert.equal((await f.call(practiceBase+'verify',{code:'1234'},ticket)).status,401);
  const {session}=await enterPractice(f);
  f.wait(180000);assert.equal((await f.call(practiceBase+'activity',{age:0},session)).status,200);
  f.wait(239999);assert.deepEqual(await(await f.call(practiceBase+'status',null,session)).json(),{authenticated:true,remaining:1});
  f.wait(1);
  for(const path of [practiceBase+'workspace',practiceBox+'list'])assert.equal((await f.call(path,null,session)).status,401);
  assert.equal((await f.call(practiceBase+'activity',{age:0},session)).status,401);
  assert.equal((await f.call('/director-demo',null,session)).headers.get('location'),'/director/demo');
  const fresh=await enterPractice(f);assert.equal((await f.call(practiceBase+'logout',{},fresh.session)).status,200);
  assert.equal((await f.call(practiceBox+'list',null,fresh.session)).status,401);
});

test('both the screenshot entry and the direct link show the prefilled form, receive the mock SMS and open letters in two taps',async t=>{
  const f=fixture(t),vm=require('node:vm'),script=source('dist','director-otp.js');
  const tick=()=>new Promise(resolve=>setImmediate(resolve));
  for(const [pathname,search] of [['/director/sign-in',''],['/director/demo',''],['/director/sign-in','?next=%2Fdirector%23dletter']]){
    const elements=new Map(),jar=new Map(),calls=[];let destination;
    function element(id){
      if(!elements.has(id))elements.set(id,{hidden:true,value:id==='practice-phone'?practiceNumber:'',dataset:{},focus(){}});
      return elements.get(id);
    }
    const context={document:{getElementById:element,querySelectorAll:()=>[]},URL,URLSearchParams,
      location:{pathname,search,origin,replace:value=>destination=value},fetch:async(path,init)=>{
        calls.push(path);
        const r=await f.call(path,init.body&&JSON.parse(init.body),{Cookie:[...jar.values()].join('; ')},init.method);
        for(const cookie of r.headers.getSetCookie()){const pair=cookie.split(';')[0];jar.set(pair.split('=')[0],pair)}
        return r;
      }};
    vm.runInNewContext(script,context);
    for(let i=0;i<200&&element('practice-request').hidden;i++)await tick();
    assert.equal(element('practice-request').hidden,false);
    element('practice-request').onsubmit({preventDefault(){}});
    for(let i=0;i<200&&element('practice-verify').hidden;i++)await tick();
    assert.equal(element('practice-verify').hidden,false);
    assert.equal(element('practice-received').textContent,'1234');assert.equal(element('practice-code').value,'1234');
    element('practice-verify').onsubmit({preventDefault(){}});
    for(let i=0;i<200&&!destination;i++)await tick();
    assert.equal(destination,'/director-demo#dletter');
    assert.ok(calls.includes(practiceBase+'verify'));assert.ok(!calls.includes('/api/director/auth/verify'));
  }
  assert.equal(f.sends(),0);
});

test('director login gives Georgian feedback and recovers from interrupted connections and incomplete responses',async()=>{
  const vm=require('node:vm'),elements=new Map(),tick=()=>new Promise(resolve=>setImmediate(resolve));
  function element(id){if(!elements.has(id))elements.set(id,{hidden:true,dataset:{},focus(){}});return elements.get(id)}
  const responses=[
    ()=>Promise.reject(new TypeError('Failed to fetch')),
    ()=>new Response('',{status:503}),
    ()=>Response.json({authenticated:false})
  ];
  vm.runInNewContext(source('dist','director-otp.js'),{URL,URLSearchParams,
    document:{getElementById:element,querySelectorAll:()=>[]},location:{origin,pathname:'/director/demo',search:''},
    fetch:()=>responses.shift()()});
  await tick();assert.match(element('notice').textContent,/შეამოწმე ინტერნეტი/);
  await element('retry').onclick();assert.match(element('notice').textContent,/სერვერის პასუხი/);
  await element('retry').onclick();assert.equal(element('notice').textContent,'');
  assert.equal(element('practice-request').hidden,false);
});

test('an exhausted simulation challenge cannot be reset by resending in the same browser and expires normally',async t=>{
  const f=fixture(t);
  const ticket=await f.call(practiceBase+'request',{});
  const headers={Cookie:f.cookie(ticket,'__Host-chido-practice-code')};
  for(let i=0;i<4;i++)assert.equal((await f.call(practiceBase+'verify',{code:'0000'},headers)).status,401);
  assert.equal((await f.call(practiceBase+'verify',{code:'0000'},headers)).status,429);
  const resent=await f.call(practiceBase+'request',{},headers);
  assert.equal(f.cookie(resent,'__Host-chido-practice-code'),headers.Cookie);
  assert.equal((await f.call(practiceBase+'verify',{code:'1234'},headers)).status,429);
  f.wait(301000);
  assert.equal((await f.call(practiceBase+'verify',{code:'1234'},headers)).status,401);
  assert.equal(f.sends(),0);
});
