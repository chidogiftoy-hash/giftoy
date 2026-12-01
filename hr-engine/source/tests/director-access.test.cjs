const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const {gzipSync} = require('node:zlib');
const {randomBytes,createCipheriv} = require('node:crypto');
const currentTbilisiMonth=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tbilisi',year:'numeric',month:'2-digit'}).format(new Date());

const dir = join(__dirname,'..'), url='https://site.example';
const owner={'oai-authenticated-user-id':'site-user','oai-authenticated-user-email':'owner@example.test'};
const seed={settings:[{id:'main', directorId:'employee'}],users:[{id:'u',employeeId:'employee',role:'admin'}],employees:[{id:'employee',status:'active'}],audit:[{id:'old',action:'preserved'}]};
const key=randomBytes(32), iv=randomBytes(12), cipher=createCipheriv('aes-256-gcm',key,iv);
const encrypted=Buffer.concat([Buffer.from('GHR1'),iv,cipher.update(gzipSync(JSON.stringify(seed))),cipher.final(),cipher.getAuthTag()]);
const assets={'/simulation-login.html':['text/html',gzipSync('simulation login').toString('base64')],'/private-space.bin':['application/octet-stream',encrypted.toString('base64')],'/index.html':['text/html',gzipSync('public shell').toString('base64')]};
assets['/audit-style.css']=['text/css',gzipSync('body{}').toString('base64'),'fixture-digest'];
const routing=['worktime','document-revisions','chat-routing'].map(name=>readFileSync(join(dir,'dist',name+'.js'),'utf8')).join('\n');
const routes=routing+'\n'+['simulation-data','simulation-access','simulation-api','director-auth','director-practice','confidential-mail','routes'].map(name=>readFileSync(join(dir,'worker',name+'.mjs'),'utf8')).join('\n');
const ledger=readFileSync(join(dir,'dist','assessment-ledger.js'),'utf8');
const modulePromise=import('data:text/javascript;base64,'+Buffer.from('const ASSETS='+JSON.stringify(assets)+';\n'+ledger+'\n'+readFileSync(join(dir,'dist','assessment-hr.js'),'utf8')+'\n'+['assessment-examples','assessment-simulation'].map(name=>readFileSync(join(dir,'dist',name+'.js'),'utf8')).join('\n')+'\n'+routes).toString('base64'));
function backend(){
  let version=null, saved=null;
  const bucket={get:async()=>saved&&{json:async()=>JSON.parse(saved),httpEtag:version},put:async(k,v,{onlyIf})=>{
    if(version?onlyIf.get('If-Match')!==version:onlyIf.get('If-None-Match')!=='*')return null;
    saved=v;version='"'+randomBytes(8).toString('hex')+'"';return{httpEtag:version};
  }};
  return {HR_WORKSPACE_KEY:key.toString('base64url'),HR_DIRECTOR_UID:'u',HR_DIRECTOR_EMAIL:'owner@example.test',BUCKET:bucket};
}
async function call(env,path,init={}){return(await modulePromise).default.fetch(new Request(url+path,init),env)}
test('only the authenticated site owner sees the actual director workspace; the normal demo and prior links keep their destinations',async()=>{
  const env=backend();
  for(const [headers,status] of [[{},401],[{...owner,'oai-authenticated-user-email':'other@example.test'},403],[{'oai-authenticated-user-email':'owner@example.test'},401]]){
    const res=await call(env,'/api/director/workspace',{headers});assert.equal(res.status,status);assert.equal(await res.text(),'');
  }
  assert.match(await(await call(env,'/director')).text(),/signin-with-chatgpt/);
  assert.equal((await call(env,'/?space=director',{headers:owner})).headers.get('Location'),'/director#');
  assert.equal(await(await call(env,'/',{headers:owner})).text(),'simulation login');
  assert.match(await(await call(env,'/director/analytics')).text(),/return_to=%2Fdirector%2Fanalytics/);
  assert.equal((await call(env,'/director/analytics',{headers:owner})).headers.get('Location'),'/director#analytics');
  const changes='/director/analytics/changes';
  assert.match(await(await call(env,changes)).text(),/return_to=%2Fdirector%2Fanalytics%2Fchanges/);
  assert.equal((await call(env,changes,{headers:owner})).headers.get('Location'),'/director#analytics-changes');
  const stories='/director/analytics/simulation';
  const legacyGate=await(await call(env,stories)).text();
  assert.match(legacyGate,/return_to=%2Fdirector%2Fanalytics/);assert.doesNotMatch(legacyGate,/%2Fsimulation/);
  for(const path of [stories,stories+'/'])assert.equal((await call(env,path,{headers:owner})).headers.get('Location'),'/director#analytics-demo');
  assert.equal((await call(env,stories,{headers:{...owner,'oai-authenticated-user-email':'other@example.test'}})).status,403);
  assert.equal((await call(env,'/?space=demo',{headers:owner})).status,200);
  const res=await call(env,'/api/director/workspace',{headers:owner});assert.deepEqual(await res.json(),seed);assert.equal(res.headers.get('X-HR-Director'),'u');assert.match(res.headers.get('Cache-Control'),/no-store/);
});
test('authorized writes persist, reject stale edits and cross-site requests, and keep the original archive readable',async()=>{
  const env=backend(),path='/api/director/workspace',read=()=>call(env,path,{headers:owner});
  const etag=(await read()).headers.get('ETag'),row={id:'new',action:'entry'};
  const patch=(headers,edits)=>call(env,path,{method:'PATCH',headers:{...owner,Origin:url,'Content-Type':'application/json','If-Match':etag,...headers},body:JSON.stringify(edits)});
  assert.equal((await patch({Origin:'https://other.example'},[['audit','new',row]])).status,403);
  assert.equal((await patch({},[['users','u',null]])).status,409);
  assert.equal((await patch({},[['audit','new',row]])).status,204);
  assert.equal((await patch({},[['audit','old',null]])).status,409);
  assert.deepEqual((await(await read()).json()).audit,[...seed.audit,row]);
  assert.deepEqual((await(await call(env,'/api/director/baseline',{headers:owner})).json()),seed);
});
test('assessment corrections append once, authenticate their author and retain the original, review and earlier values',async()=>{
  const env=backend(),path='/api/director/workspace';
  const read=()=>call(env,path,{headers:owner});
  const patch=async changes=>call(env,path,{method:'PATCH',headers:{...owner,Origin:url,'Content-Type':'application/json','If-Match':(await read()).headers.get('ETag')},body:JSON.stringify(changes)});
  const now=new Date().toISOString(),person='staff-A',id='case-A',reason='checked against recorded punch';
  const account={id:person,status:'active'};
  assert.equal((await patch([['employees',person,account]])).status,204);
  const base={id,employeeId:person,unit:'shop-1',date:'2026-11-05',group:0,status:2,automaticallyRecorded:true,reason:'observed start',plan:'09:00',fact:'09:15',time:'09:15',points:-4,evidence:'attendance record 12',revision:'change-1',history:[{at:now,authorId:'employee',note:'recorded event',from:2,to:2}]};
  const first={id:base.revision,target:id,table:'ratingCases',kind:'create',version:1,parent:null,baseRevision:null,at:now,month:'2026-11',note:'recorded event',actorId:'employee',actorName:'Director',before:null,after:base};
  const append=e=>patch([['ratingChanges',e.id,e]]);
  assert.equal((await append({...first,actorId:person})).status,409);
  assert.equal((await append(first)).status,204);
  const snapshot=row=>({title:row.reason,plan:row.plan,fact:row.fact,time:row.time,points:row.points,dayOffset:0});
  const next={...base,fact:'09:10',time:'09:10',points:-2,revision:'change-2',pointsSource:'manual'};
  next.history=[...base.history,{at:now,authorId:'employee',note:reason,kind:'correction',from:2,to:2,before:snapshot(base),after:snapshot(next)}];
  const second={...first,id:next.revision,kind:'correct',version:2,parent:first.id,baseRevision:first.id,before:base,after:next,note:reason};
  assert.equal((await append({...second,parent:null})).status,409);
  assert.equal((await append({...second,note:''})).status,409);
  assert.equal((await append({...second,before:{...base,fact:'10:00'}})).status,409);
  assert.equal((await append(second)).status,204);
  assert.equal((await append(second)).status,409);
  for (const row of [null,{...first,note:'overwritten'}])assert.equal((await patch([['ratingChanges',first.id,row]])).status,409);
  for (const table of ['ratingCases','ratingRules'])assert.equal((await patch([[table,id,null]])).status,403);
  assert.equal((await patch([['ratingCases',id,base]])).status,403);
  const saved=await(await read()).json();assert.equal(saved.ratingChanges.length,2);
  assert.equal(saved.ratingChanges[0].after.fact,'09:15');assert.equal(saved.ratingChanges[1].after.fact,'09:10');
  assert.equal(saved.ratingChanges[1].actorId,'employee');assert.ok(Number.isFinite(Date.parse(saved.ratingChanges[1].recordedAt)));
});

test('an employee disputes one recorded shift; only the assigned manager or director can decide once, across sessions',async()=>{
  const env=backend(),portal='/appeals?month=2026-11';
  const staff=(id,managerId)=>({id,status:'active',firstName:id,managerId});
  const rows=[
    ['employees','a',staff('a','m')],['employees','m',staff('m','employee')],['employees','b',staff('b','employee')],
    ['users','manager',{id:'manager',role:'manager',employeeId:'m'}],
    ['schedules','sc',{id:'sc',start:'09:00',end:'18:00'}],
    ['shifts','sh',{id:'sh',employeeId:'a',date:'2026-11-02',scheduleId:'sc'}],
    ['attendance','p',{id:'p',employeeId:'a',date:'2026-11-02',in:'2026-11-02T09:08'}]
  ];
  let rev=(await call(env,'/api/director/workspace',{headers:owner})).headers.get('etag');
  assert.equal((await call(env,'/api/director/workspace',{method:'PATCH',headers:{...owner,Origin:url,'Content-Type':'application/json','If-Match':rev},body:JSON.stringify(rows)})).status,204);
  const identity=id=>({'oai-authenticated-user-id':'user-'+id,'oai-authenticated-user-email':id+'@example.test'});
  const post=(headers,fields)=>call(env,portal,{method:'POST',headers:{...headers,Origin:url,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(fields)});
  for(const id of ['a','m','b'])assert.equal((await post(owner,{kind:'link',id,email:id+'@example.test'})).status,303);
  assert.match(await(await call(env,portal,{headers:identity('a')})).text(),/დაგვიანება · 8 წუთი/);
  const caseId='shift:a:2026-11-02:sc',fields={kind:'request',id:caseId,note:'შესვლის დრო გადაამოწმეთ'};
  assert.equal((await post(identity('b'),fields)).status,403);
  assert.equal((await post(identity('a'),fields)).status,303);
  assert.equal((await post(identity('a'),fields)).status,409);
  const key='appeal:a:'+encodeURIComponent(caseId);
  const review={id:key,kind:'accept'};
  assert.equal((await post(identity('a'),review)).status,403);
  assert.equal((await post(identity('b'),review)).status,403);
  assert.match(await(await call(env,'/appeals?month='+currentTbilisiMonth(),{headers:identity('m')})).text(),/შესვლის დრო გადაამოწმეთ/);
  assert.equal((await post(identity('m'),review)).status,303);
  assert.equal((await post(identity('m'),{id:key,kind:'deny'})).status,409);
  assert.match(await(await call(env,portal,{headers:identity('a')})).text(),/საჩივარი დაკმაყოფილდა/);
  assert.doesNotMatch(await(await call(env,portal,{headers:identity('b')})).text(),/შესვლის დრო გადაამოწმეთ/);
});

test('director appeals a personal training fact and a separate manager decides it once',async()=>{
  const env=backend(),actual='/appeals?month=2026-11',portal=actual+'&practice=1';
  const rev=(await call(env,'/api/director/workspace',{headers:owner})).headers.get('etag');
  const rows=[['employees','m',{id:'m',status:'active'}],['users','manager',{id:'manager',employeeId:'m',role:'manager'}]];
  assert.equal((await call(env,'/api/director/workspace',{method:'PATCH',headers:{...owner,Origin:url,'Content-Type':'application/json','If-Match':rev},body:JSON.stringify(rows)})).status,204);
  const post=(headers,fields)=>call(env,portal,{method:'POST',headers:{...headers,Origin:url,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(fields)});
  const manager={'oai-authenticated-user-id':'manager-user','oai-authenticated-user-email':'m@example.test'};
  const id='simulation:employee:2026-11:0', request={kind:'request',id,note:'ჩემი სატესტო ფაქტი'};
  assert.doesNotMatch(await(await call(env,actual,{headers:owner})).text(),/simulation:employee/);
  assert.match(await(await call(env,portal,{headers:owner})).text(),/simulation:employee/);
  const writeActual=(headers,fields)=>call(env,actual,{method:'POST',headers:{...headers,Origin:url,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(fields)});
  const link={kind:'link',id:'m',email:'m@example.test'};
  assert.equal((await post(owner,link)).status,403);
  assert.equal((await writeActual(owner,link)).status,303);
  assert.equal((await writeActual(owner,request)).status,403);
  assert.equal((await post(owner,request)).status,303);
  assert.equal((await post(owner,request)).status,409);
  const decision={kind:'deny',id:'appeal:employee:'+encodeURIComponent(id)};
  assert.equal((await post(owner,decision)).status,403);
  assert.match(await(await call(env,'/appeals?practice=1&month='+currentTbilisiMonth(),{headers:manager})).text(),/ჩემი სატესტო ფაქტი/);
  assert.doesNotMatch(await(await call(env,actual,{headers:manager})).text(),/ჩემი სატესტო ფაქტი/);
  assert.equal((await writeActual(manager,decision)).status,403);
  assert.equal((await post(manager,decision)).status,303);
  assert.match(await(await call(env,portal,{headers:owner})).text(),/საჩივარი უარყოფილია/);
});

test('portal lists old facts in the filing month, preserves original fact status, and looks up decisions across periods',async()=>{
  const env=backend(),caseId='record-oct',id='appeal:a:record-oct';
  const staff={id:'a',status:'active',managerId:'m'},manager={id:'m',status:'active'};
  const old={id,kind:'request',caseId,employeeId:'a',actor:'a',date:'2026-10-09',title:'ოქტომბრის ფაქტი',note:'ნოემბრის საჩივარი',at:'2026-10-31T20:05:00Z'};
  const data={...seed,employees:[...seed.employees,staff,manager],users:[...seed.users,{id:'manager',employeeId:'m',role:'manager'}],
    ratingAppealAccess:[{id:'a',email:'a@example.test'},{id:'m',email:'m@example.test'}],
    ratingCases:[{id:caseId,employeeId:'a',reason:old.title,date:old.date,status:2,points:-2,group:0}],
    ratingAppeals:[old,{...old,id:'appeal:a:future',caseId:'future',note:'მომდევნო თვე',date:'2026-11-01',at:'2026-11-30T20:00:00Z'}]};
  await env.BUCKET.put('workspace',JSON.stringify(data),{onlyIf:new Headers({'If-None-Match':'*'})});
  const identity=name=>({'oai-authenticated-user-id':'user-'+name,'oai-authenticated-user-email':name+'@example.test'});
  const nov='/appeals?month=2026-11',oct='/appeals?month=2026-10';
  const view=async(path,name)=>(await call(env,path,{headers:identity(name)})).text();
  const pending=await view(nov,'m');
  assert.match(pending,/გასაჩივრება · 2026-11-01 · ფაქტი · 2026-10-09/);
  assert.match(pending,/ნოემბრის საჩივარი/);assert.doesNotMatch(pending,/მომდევნო თვე/);
  assert.doesNotMatch(await view(oct,'m'),/ნოემბრის საჩივარი/);
  assert.match(await view(nov,'a'),/მენეჯერის განხილვაშია/);
  assert.match(await view(oct,'a'),/მენეჯერის განხილვაშია/);
  const response=await call(env,nov,{method:'POST',headers:{...identity('m'),Origin:url,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({id,kind:'deny'})});
  assert.equal(response.status,303);
  assert.doesNotMatch(await view(nov,'m'),/ნოემბრის საჩივარი/);
  assert.match(await view(nov+'&reviewed=1','m'),/საჩივარი უარყოფილია/);
  assert.match(await view(nov,'a'),/საჩივარი უარყოფილია/);
  assert.match(await view(oct,'a'),/საჩივარი უარყოფილია/);
  const saved=await(await call(env,'/api/director/workspace',{headers:owner})).json();
  assert.deepEqual(saved.ratingAppeals[0],old);
  assert.equal(saved.ratingAppeals.at(-1).month,'2026-10');
});

test('linked personal portal keeps monthly chat appeals independent and offers the same working shift as the rating page',async()=>{
  const env=backend(),person={id:'a',status:'active',managerId:'employee'};
  const convId='case-thread',table='ობიექტების სამსახურებრივი ჩატი';
  const legacy='source:'+JSON.stringify(['coordination',table,convId]),november='source:'+JSON.stringify(['coordination',table,convId,'2026-11']);
  const previous={id:'appeal:a:'+encodeURIComponent(legacy),caseId:legacy,employeeId:'a',actor:'a',kind:'request',date:'2026-10-26',
    month:'2026-10',title:'სამსახურებრივ მიმოწერაში პასუხი',note:'OCT-APPEAL',at:'2026-10-30T10:00:00+04:00'};
  const data={...seed,employees:[...seed.employees,person],ratingAppealAccess:[{id:'a',email:'a@example.test'}],
    ratingAppeals:[previous,{...previous,id:previous.id+':decision',kind:'deny',actor:'employee'}],
    chatconv:[{id:convId,chatId:'chat-a'}],chatmsg:['2026-10-26','2026-11-02'].map((date,i)=>({id:'m'+i,convId,chatId:'chat-a',byEmp:'a',side:'recipient',at:date+'T09:15:00+04:00'})),
    shifts:[{id:'s',employeeId:'a',date:'2026-11-03',scheduleId:'day'}],schedules:[{id:'day',start:'09:00',end:'18:00'}],
    attendance:[{id:'p',employeeId:'a',date:'2026-11-03',in:'2026-11-03T09:08:00+04:00',shiftId:'s'}],
    applications:[{id:'old-practice-leave',simulation:true,employeeId:'a',from:'2026-11-03',type:'paid',status:'approved'}]};
  await env.BUCKET.put('workspace',JSON.stringify(data),{onlyIf:new Headers({'If-None-Match':'*'})});
  const headers={'oai-authenticated-user-id':'user-a','oai-authenticated-user-email':'a@example.test'},nov='/appeals?month=2026-11';
  const view=async path=>(await call(env,path,{headers})).text();
  const page=await view(nov);
  assert.match(page,/დაგვიანება · 8 წუთი/);
  assert.doesNotMatch(page,/OCT-APPEAL|მონაცემების არჩევა|სატესტო საჩივრები|სიმულაციური მონაცემები/);
  assert.match(await view('/appeals?month=2026-10'),/OCT-APPEAL/);
  const response=await call(env,nov,{method:'POST',headers:{...headers,Origin:url,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({id:november,kind:'request',note:'NOV-APPEAL'})});
  assert.equal(response.status,303);
  assert.match(await view(nov),/NOV-APPEAL/);
  const saved=await(await call(env,'/api/director/workspace',{headers:owner})).json();
  assert.equal(saved.ratingAppeals.length,3);assert.deepEqual(saved.ratingAppeals[0],previous);
  assert.equal(saved.ratingAppeals.at(-1).caseId,november);
});

test('a restored director tab can validate its revision without downloading records',async()=>{
  const env=backend(),path='/api/director/workspace';
  const probe=(headers=owner)=>call(env,path,{method:'HEAD',headers});
  for(const [headers,status] of [[{},401],[{...owner,'oai-authenticated-user-email':'other@example.test'},403]]){
    const blocked=await probe(headers);
    assert.equal(blocked.status,status);assert.equal(blocked.headers.get('X-HR-Director'),null);
    assert.equal(await blocked.text(),'');
  }
  const original=await call(env,path,{headers:owner}),first=await probe();
  assert.equal(first.status,200);assert.equal(await first.text(),'');
  assert.equal(first.headers.get('X-HR-Director'),'u');assert.match(first.headers.get('Cache-Control'),/no-store/);
  assert.equal(first.headers.get('ETag'),original.headers.get('ETag'));
  const change=await call(env,path,{method:'PATCH',headers:{...owner,Origin:url,'Content-Type':'application/json','If-Match':first.headers.get('ETag')},body:JSON.stringify([['audit','new',{id:'new'}]])});
  assert.equal(change.status,204);assert.equal((await probe()).headers.get('ETag'),change.headers.get('ETag'));
  assert.notEqual(change.headers.get('ETag'),first.headers.get('ETag'));
  env.HR_DIRECTOR_UID='other';assert.equal((await probe()).status,403);
});

test('a private tab keeps its screen after a matching check and stays covered on failure, stale identity or data',async()=>{
  const events={},attrs=new Set(),app={inert:false},store={getItem:()=>null};
  let cover,reloads=0,respond,pending;
  const document={
    documentElement:{setAttribute:key=>attrs.add(key),removeAttribute:key=>attrs.delete(key)},
    body:{append:node=>{cover=node}},
    getElementById:id=>id==='app'?app:cover,
    createElement(){
      const msg={},retry={addEventListener(_,fn){this.click=fn}};
      return {querySelector:key=>key==='p'?msg:retry,remove:()=>{cover=null}};
    }
  };
  const headers={'ETag':'"one"','X-HR-Director':'u'};
  const ctx=vm.createContext({document,localStorage:store,sessionStorage:store,location:{pathname:'/director',reload:()=>reloads++},
    setTimeout,clearTimeout,AbortController,addEventListener:(type,fn)=>{events[type]=fn},
    fetch:async(_,opts)=>{if(opts.method==='HEAD')return respond();return new Response(JSON.stringify(seed),{headers})}});
  ctx.window=ctx;
  vm.runInContext(readFileSync(join(dir,'dist','owner-workspace.js'),'utf8'),ctx);
  await ctx.preparePrivateWorkspace();
  const hide=()=>events.pagehide({persisted:true});
  const show=async()=>{events.pageshow({persisted:true});await new Promise(setImmediate)};
  respond=()=>new Response(null,{headers});
  hide();assert.ok(app.inert&&attrs.has('data-hr-resuming'));await show();
  assert.equal(app.inert,false);assert.equal(cover,null);assert.equal(reloads,0);
  respond=()=>Promise.reject(Error('offline'));hide();await show();
  assert.ok(app.inert);assert.equal(cover.querySelector('button').hidden,false);
  respond=()=>new Response(null,{headers});await cover.querySelector('button').click();assert.equal(app.inert,false);
  respond=()=>new Promise(resolve=>{pending=resolve});hide();await show();hide();
  pending(new Response(null,{headers}));await new Promise(setImmediate);assert.ok(app.inert);
  for(const response of [new Response(null,{status:403}),new Response(null,{headers:{...headers,ETag:'"two"'}}),new Response(null,{headers:{...headers,'X-HR-Director':'other'}})]){
    respond=()=>response;await show();assert.ok(app.inert);
  }
  assert.equal(reloads,3);
});

test('trailing slash entry links retain their query, and missing pages provide an accessible return path',async()=>{
  const env=backend();
  for(const path of ['/director/sign-in','/director/demo','/director/setup','/install','/training','/appeals']){
    const response=await call(env,path+'/?next=%2Fdirector%23dletter');
    assert.equal(response.status,302);assert.equal(response.headers.get('location'),path+'?next=%2Fdirector%23dletter');
  }
  const missing=await call(env,'/missing-example');
  assert.equal(missing.status,404);assert.match(await missing.text(),/<h1>გვერდი ვერ მოიძებნა<\/h1>.*href="\/"/s);
  assert.match(missing.headers.get('Content-Security-Policy'),/frame-ancestors/);
  assert.equal(missing.headers.get('X-Frame-Options'),'SAMEORIGIN');
  assert.equal(missing.headers.get('Strict-Transport-Security'),'max-age=31536000');
  for(const path of ['/','/robots.txt','/missing-example']){
    const response=await call(env,path,{method:'HEAD'});
    assert.equal(await response.text(),'');assert.match(response.headers.get('X-Robots-Tag'),/noindex/);
  }
  assert.deepEqual(await (await call(env,'/api/missing-example')).json(),{code:'not_found'});
  assert.match(await (await call(env,'/robots.txt')).text(),/Disallow: \/api\//);
});

test('versioned assets reuse one cached body, stable names revalidate, and private data stays out of the shared cache',async()=>{
  const env=backend();
  const first=await call(env,'/audit-style.css?v=fixture-digest');
  assert.match(first.headers.get('Cache-Control'),/immutable/);assert.equal(first.headers.get('Vary'),null);
  const tag=first.headers.get('ETag');assert.equal(await first.text(),'body{}');
  const same=await call(env,'/audit-style.css',{headers:{'If-None-Match':'W/'+tag}});
  assert.equal(same.status,304);assert.equal(await same.text(),'');assert.match(same.headers.get('Cache-Control'),/no-cache/);
  const stale=await call(env,'/audit-style.css?v=old');assert.doesNotMatch(stale.headers.get('Cache-Control'),/immutable/);
  for(const path of ['/training','/private-space.bin','/api/director/workspace']){
    const r=await call(env,path,{headers:{'If-None-Match':tag}});
    assert.match(r.headers.get('Cache-Control'),/private, no-store/);
  }
});
