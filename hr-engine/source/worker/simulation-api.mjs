// The simulation has a dedicated R2 object and opaque, expiring sessions.
// No write path in this module addresses the director's workspace.
const simJson=(value,status=200,extra={})=>reply(JSON.stringify(value),status,{'Content-Type':'application/json; charset=utf-8',...extra});
const simCookie='__Host-ghr-trial';
const simRedirect=(location,headers={})=>reply(null,303,{Location:location,...headers});
function sameSimulationOrigin(request){
  const origin=request.headers.get('Origin');
  return origin===new URL(request.url).origin||
    (!origin||origin==='null')&&request.headers.get('Sec-Fetch-Site')==='same-origin';
}
const simCookieValue=(value,age)=>simCookie+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax'+(age===undefined?'':'; Max-Age='+age);
async function simInput(request,limit){
  if(!sameSimulationOrigin(request)||request.headers.get('Content-Type')?.split(';')[0]!=='application/json')return null;
  const body=await request.text();
  if(!body||body.length>limit)return null;
  try{return JSON.parse(body)}catch{return null}
}
// Warm the shared training roster when the entrance opens. Conditional creation
// preserves every existing simulation and resolves simultaneous first visits.
let warmingSimulation=null,simulationReady=false;
async function createSimulationState(env,key,number){
  const current=await env.BUCKET.get(latestKey);
  const source=current?await current.json():await seed(env);
  const roster=simulationRoster(source);
  if(number&&!roster.entries.some(({e})=>e.id===roster.logins.get(number)))return null;
  const state=await initialSimulation(source,roster,key,simulationDay());
  const written=await env.BUCKET.put(simulationKey,JSON.stringify(state),{onlyIf:new Headers({'If-None-Match':'*'})});
  if(!written)return (await env.BUCKET.get(simulationKey)).json();
  const assigned=new Set(Object.values(state.directory));
  const totals={employees:roster.entries.length,mapped:0,testsAssigned:0,newNumbers:0,admins:0,managers:0,staff:0};
  for(const {e,user,assignedNumber} of roster.entries){
    if(assigned.has(e.id)&&simScope(state.data,e.id))totals.mapped++;
    if(state.data.tests.some(t=>t.status==='active'&&intendedTest(t,e,state.data)))totals.testsAssigned++;
    if(assignedNumber)totals.newNumbers++;
    if(user.role==='admin')totals.admins++;else if(user.role==='employee')totals.staff++;else totals.managers++;
  }
  console.info('Assigned training roster ready '+JSON.stringify(totals));
  simulationReady=true;
  return state;
}
function warmSimulation(env,ctx){
  if(!ctx?.waitUntil||simulationReady)return;
  if(!warmingSimulation)warmingSimulation=(async()=>{
    if(!await env.BUCKET.head(simulationKey))await createSimulationState(env,await simulationIndexKey(env),null);
    simulationReady=true;
  })().catch(()=>{console.warn('Assigned training roster could not be prepared')}).finally(()=>{warmingSimulation=null});
  ctx.waitUntil(warmingSimulation);
}
// Only pseudonymous counters are retained. Fixed shards bound storage even for unknown logins.
const simAttemptWindow=10*60_000;
async function simAttemptBuckets(request,key,number){
  const account=await simulationLookup(key,'attempt/account/'+number);
  const entries=[{digest:account,limit:5,group:'account'}];
  const network=request.headers.get('CF-Connecting-IP');
  if(network)entries.push({digest:await simulationLookup(key,'attempt/network/'+network),limit:25,group:'network'});
  return entries;
}
async function simAttemptDelay(env,entry,failed){
  const path='simulation/login-limits/v1/'+entry.group+'/'+entry.digest.slice(0,3);
  for(let i=0;i<5;i++){
    const now=Date.now(),previous=await env.BUCKET.get(path);
    const rows=previous?await previous.json():{};
    const row=rows[entry.digest];
    if(row?.until>now && row.count>=entry.limit)return Math.ceil((row.until-now)/1000);
    if(!failed)return 0;
    for(const [id,item] of Object.entries(rows))if(item.until<=now)delete rows[id];
    if(!rows[entry.digest] && Object.keys(rows).length>=256)return Math.ceil(simAttemptWindow/1000);
    const next=rows[entry.digest]||{count:0,until:now+simAttemptWindow};
    next.count++;rows[entry.digest]=next;
    if(await env.BUCKET.put(path,JSON.stringify(rows),conditional(previous)))
      return next.count>=entry.limit?Math.ceil((next.until-now)/1000):0;
  }
  return 1;
}
async function simLogin(request,env){
  if(request.method!=='POST')return reply(null,405);
  const native=request.headers.get('Content-Type')?.split(';')[0]==='application/x-www-form-urlencoded';
  if(!sameSimulationOrigin(request))return reply(null,403);
  let form;
  if(native){
    const body=await request.text();
    if(body.length>1024)return reply(null,400);
    form=Object.fromEntries(new URLSearchParams(body));
  }else form=await simInput(request,1024);
  if(!form)return reply(null,400);
  const number=String(form.number??'').trim(),key=await simulationIndexKey(env);
  const buckets=await simAttemptBuckets(request,key,simNumber(number)?number:'invalid-format');
  const limited=async seconds=>{
    const headers={'Retry-After':String(seconds)};
    if(!native)return simJson({code:'rate'},429,headers);
    const url=new URL(request.url);url.searchParams.set('signin','limited');
    return simulationForm(request,url,429,headers);
  };
  const delay=async failed=>Math.max(...await Promise.all(buckets.map(bucket=>simAttemptDelay(env,bucket,failed))));
  const wait=await delay(false);
  if(wait)return limited(wait);
  const invalidSimLogin=async()=>{
    const seconds=await delay(true);
    if(seconds)return limited(seconds);
    return native?simRedirect('/?signin=invalid'):simJson({code:'invalid_login'},401);
  };
  if(!simNumber(number)||form.password!=='1234')return invalidSimLogin();
  const lookup=await simulationLookup(key,number);
  if(warmingSimulation)await warmingSimulation;
  const stored=await env.BUCKET.get(simulationKey);
  const state=stored?await stored.json():await createSimulationState(env,key,number);
  if(!state)return invalidSimLogin();
  const employeeId=state.directory[lookup];
  const scope=employeeId&&simScope(state.data,employeeId);
  if(!scope)return invalidSimLogin();
  const token=crypto.randomUUID(),expires=Date.now()+10*3600000;
  await env.BUCKET.put(simulationSessionPrefix+token,JSON.stringify({employeeId,expires,viewKey:crypto.randomUUID()}));
  if(native)return simRedirect('/training',{'Set-Cookie':simCookieValue(token,form.remember==='1'?36000:undefined)});
  return simJson({token,expires});
}
function simSessionToken(request){
  const bearer=request.headers.get('Authorization');
  const cookie=(request.headers.get('Cookie')||'').split(';').map(c=>c.trim()).find(c=>c.startsWith(simCookie+'='));
  const token=bearer?bearer.startsWith('Bearer ')?bearer.slice(7):'':cookie?.slice(simCookie.length+1);
  return /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(token||'')?token:null;
}
async function simSession(request,env){
  const token=simSessionToken(request);
  if(!token)return null;
  const key=simulationSessionPrefix+token;
  const record=await env.BUCKET.get(key);
  if(!record)return null;
  const session=await record.json();
  if(session.expires>Date.now())return session;
  await env.BUCKET.delete(key);
  return null;
}
async function simLogout(request,env){
  if(request.method!=='DELETE')return reply(null,405);
  if(!sameSimulationOrigin(request))return reply(null,403);
  const token=simSessionToken(request);
  if(token)await env.BUCKET.delete(simulationSessionPrefix+token);
  return reply(null,204,request.headers.has('Authorization')?{}:{'Set-Cookie':simCookieValue('',0)});
}
async function simulationForm(request,url,status=200,extra={}){
  const issue=url.searchParams.get('signin');
  const page=asset('/simulation-login.html',request.method==='HEAD');
  if(request.method==='HEAD'||!['invalid','unavailable','limited'].includes(issue))return page;
  const message=issue==='limited'?'შესვლის მცდელობები ამოიწურა. სცადე რამდენიმე წუთში.':issue==='invalid'?'ნომერი ან პაროლი არასწორია.':'სამუშაო სივრცე ვერ ჩაიტვირთა. სცადე ხელახლა.';
  return reply((await page.text()).replace('<p id="error" role="alert"></p>','<p id="error" role="alert">'+message+'</p>'),status,{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':entryPolicy,...extra});
}
function validSimEdits(edits){
  if(!Array.isArray(edits)||!edits.length||edits.length>1500)return false;
  const keys=new Set();
  for(const edit of edits){
    if(!Array.isArray(edit)||edit.length!==4)return false;
    const [name,id,before,after]=edit;
    const key=JSON.stringify([name,id]);
    if(!simTables.has(name)||keys.has(key)||!validEdit([name,id,after])||!validEdit([name,id,before])||!before&&!after)return false;
    keys.add(key);
  }
  return true;
}
async function simQuiz(request,env,practice=false){
  if(request.method!=='POST')return reply(null,405);
  const stateKey=practice?practiceWorkspace:simulationKey;
  const session=practice?(await practiceSession(request,env))?.row:await simSession(request,env);
  if(!session)return reply(null,401);
  const key=request.headers.get('X-HR-Simulation-Session');
  if(key&&key!==session.viewKey)return reply(null,403,{'X-Simulation-Session':'closed'});
  const action=await simInput(request,8192);
  if(!action||!['start','answer','finish','expire','review'].includes(action.kind)||
    typeof action.runId!=='string'||!action.runId.length||action.runId.length>512)return reply(null,422);
  for(let retry=0;retry<3;retry++){
    const object=practice?await practiceState(env):await env.BUCKET.get(stateKey);
    if(!object)return reply(null,503);
    const state=await object.json(),scope=simScope(state.data,session.employeeId);
    if(!scope)return reply(null,403,{'X-Simulation-Session':'closed'});
    const result=applyTrialQuiz(state.data,scope,action,Date.now());
    if(result.status)return reply(null,result.status);
    if(result.body.run)result.body.run=publicTrialRun(result.body.run);
    if(result.body.previous)result.body.previous=result.body.previous.map(publicTrialRun);
    if(!result.changed)return simJson(result.body);
    const saved=await env.BUCKET.put(stateKey,JSON.stringify(state),{onlyIf:new Headers({'If-Match':object.httpEtag})});
    if(saved)return simJson(result.body);
  }
  return reply(null,409);
}
async function simWorkspace(request,env,practice=false){
  if(!['GET','HEAD','PATCH'].includes(request.method))return reply(null,405);
  const stateKey=practice?practiceWorkspace:simulationKey;
  const session=practice?(await practiceSession(request,env))?.row:await simSession(request,env);
  if(!session)return reply(null,401);
  const editing=request.method==='PATCH';
  const providedKey=request.headers.get('X-HR-Simulation-Session');
  if(editing&&providedKey&&providedKey!==session.viewKey)return reply(null,403,{'X-Simulation-Session':'closed'});
  const edits=editing?await simInput(request,8000000):null;
  if(editing&&!validSimEdits(edits))return reply(null,422);
  for(let attempt=0;attempt<3;attempt++){
    const object=practice?await practiceState(env):await env.BUCKET.get(stateKey);
    if(!object)return reply(null,503);
    const state=await object.json(),data=state.data,scope=simScope(data,session.employeeId);
    if(!scope)return reply(null,403,{'X-Simulation-Session':'closed'});
    const now=Date.now();
    let tag=object.httpEtag;
    if(!editing){
      const tests=new Map(data.tests?.map(t=>[t.id,t]));
      const expired=(data.testruns||[]).filter(run=>run.status==='in_progress'&&scope.about(run.employeeId,'surveys')&&
        tests.has(run.testId)&&now>=trialDeadline(tests.get(run.testId),run)).length;
      if(expired)tag=tag.slice(0,-1)+'-quiz-'+expired+'"';
    }
    const headers={'ETag':tag,'X-HR-Simulation-User':scope.user.id,'X-HR-Simulation-Session':session.viewKey||''};
    if(practice){
      headers['X-HR-Director-Remaining']=String(Math.max(0,session.until-Date.now()));
      if(session.until<=Date.now())return reply(null,401);
    }
    if(request.method==='HEAD')return reply(null,200,headers);
    if(!editing&&request.headers.get('If-None-Match')===tag)return reply(null,304,headers);
    const view=simulationView(data,scope,now);
    if(!editing)return simJson(view,200,headers);
    if(edits.some(([table])=>table==='documents'||table==='acks')&&
       !globalThis.HRDocumentRevisions.accepts(data,edits.map(([table,id,,after])=>[table,id,after]),scope.emp.id))return reply(null,409);
    let mutated=false;
    const created=[];
    for(const [table,id,before,after] of edits){
      const rows=data[table]??=([]),index=rows.findIndex(r=>r.id===id),actual=rows[index]||null;
      const visible=(view[table]||[]).find(r=>r.id===id)||null;
      if(actual&&!visible)return reply(null,403);
      if(simSame(visible,after))continue;
      if(table==='testruns'&&actual?.status==='done'&&actual.employeeId===scope.emp.id&&after?.status==='done'&&
        before?.status==='in_progress'&&after.testId===actual.testId&&simSame(after.answers,actual.answers))continue;
      if(!simSame(before,visible))return reply(null,409);
      if(practice&&((table==='users'&&id===scope.user.id&&(!after||after.role!=='admin'||after.active===false||after.employeeId!==practiceEmployee))||
         (table==='employees'&&id===practiceEmployee&&!activeSimulationEmployee(after))||
         (table==='settings'&&id==='main'&&(!after||after.directorId!==practiceEmployee||!after.demoWorkspace||!after.assignedSimulation))))return reply(null,403);
      if(!simulationCanEdit(table,actual,after,scope,data,edits))return reply(null,403);
      if(table==='attendance'){
        const issue=globalThis.HRWorktime.startIssue(data,actual,after,after&&after.employeeId===scope.emp.id?Date.now():undefined);
        if(issue)return simJson({code:'attendance_'+issue},issue==='open'?409:422);
      }
      if(table==='testruns'&&after){
        const test=data.tests.find(t=>t.id===after.testId),time=Date.now();
        if(!actual)rows.push({...after,total:test.questions.length,receivedAt:new Date(time).toISOString()});
        else if(after.status==='done'){
          const answers=time>=trialDeadline(test,actual)?actual.answers||{}:after.answers;
          rows[index]=gradeTrial(test,actual,answers,time);
        }else rows[index]={...actual,answers:after.answers};
      }else if(table==='settings'&&id==='main'&&after&&actual&&Object.hasOwn(actual,'dirKey')){rows[index]={...after,dirKey:actual.dirKey};}
      else if(index<0){if(table==='survresp'&&after?.anon===true)rows.splice(Math.floor(Math.random()*(rows.length+1)),0,after);else rows.push(after);created.push([table,after]);}else if(after===null)rows.splice(index,1);else rows[index]=after;
      if(table==='news'&&after===null)data.newsr=(data.newsr||[]).filter(receipt=>(receipt.nid||receipt.newsId)!==id);
      mutated=true;
    }
    const priorNoticeCount=data.notifications?.length||0;
    const sosCount=routeSimulationSos(data,scope,edits);
    const receipt=sosCount===null?{}:{'X-HR-SOS-Recipients':String(sosCount)};
    if(!mutated&&(data.notifications?.length||0)===priorNoticeCount)return reply(null,204,{...headers,...receipt});
    routeSimulationChat(data,scope,created);
    const written=await env.BUCKET.put(stateKey,JSON.stringify(state),{onlyIf:new Headers({'If-Match':object.httpEtag})});
    if(written)return reply(null,204,{'ETag':written.httpEtag,...receipt});
  }
  return reply(null,409);
}
