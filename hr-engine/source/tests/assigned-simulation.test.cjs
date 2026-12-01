const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {gzipSync} = require('node:zlib');
const vm = require('node:vm');
const base = join(__dirname,'..');
const src = (dir,name) => readFileSync(join(base,dir,name),'utf8');
const packed = (file) => ['text/html',gzipSync(src('dist',file)).toString('base64')];
const assets={'/index.html':packed('index.html'),'/simulation-login.html':packed('simulation-login.html')};
const code=[
  'const ASSETS='+JSON.stringify(assets), src('dist','worktime.js'), src('dist','document-revisions.js'), src('dist','chat-routing.js'),
  ...['assessment-ledger','assessment-hr','assessment-examples','assessment-simulation'].map(name=>src('dist',name+'.js')),
  ...['simulation-data','simulation-access','simulation-api','director-auth','director-practice','confidential-mail','routes'].map(name=>src('worker',name+'.mjs'))
].join(';\n');
const worker = import('data:text/javascript;base64,'+Buffer.from(code).toString('base64')).then(m=>m.default);
const origin='https://trial.example';
const number=i=>'00'+String(700000000+i);
const emp=i=>'person-'+i;
const role=i=>i===0?'admin':i===1?'manager':i===2?'supervisor':'employee';
function setup(){
  const employees=Array.from({length:84},(_,i)=>({id:emp(i),pid:number(i),firstName:'Test',lastName:String(i),
    unitId:i===0?'office':i%2?'west':'east',positionId:'p',managerId:emp(i<=2?0:i%2?1:2),
    status:i===83?'decret':'active',salary:7654321,bank:'private-bank',phone:'private-phone'}));
  const users=employees.map((e,i)=>({id:'u'+i,employeeId:e.id,role:role(i),username:i===0?'01111111111':'account'+i,password:'private-credential'}));
  const training={id:'simulation:saved',employeeId:emp(3),training:true,date:'2026-11-10',group:0,status:2,points:-3,reason:'საცდელი დაგვიანება',time:'10:00'};
  const source={settings:[{id:'main',directorId:emp(0),customRoles:[{id:'supervisor',name:'კოორდინატორი',perms:['inbox','work']}]}],
    employees,users,units:['office','west','east'].map(id=>({id,name:id,type:'branch'})),positions:[{id:'p',name:'Position'}],
    ratingCases:[training,{id:'private-case',employeeId:emp(3),reason:'private-event',status:2,date:'2026-11-03'}],
    attendance:[{id:'production-attendance',employeeId:emp(3),date:'2026-11-02',in:'private-attendance'}]};
  const records=new Map();let n=0;
  const wrap=body=>({body,httpEtag:'"rev-'+(++n)+'"',json:async()=>JSON.parse(body)});
  records.set('director/workspace-v1.json',wrap(JSON.stringify(source)));
  const env={HR_WORKSPACE_KEY:'integration-key',BUCKET:{
    async get(key){return records.get(key)||null},
    async put(key,body,opts={}){
      const old=records.get(key),cond=opts.onlyIf;
      if(cond?.has('If-Match')&&cond.get('If-Match')!==old?.httpEtag||cond?.get('If-None-Match')==='*'&&old)return null;
      const obj=wrap(body);records.set(key,obj);return obj;
    },
    async delete(key){records.delete(key)}
  }};
  async function call(path,method='GET',body,token){
    const headers={Origin:origin};
    if(token)headers.Authorization='Bearer '+token;
    if(body!==undefined)headers['Content-Type']='application/json';
    return (await worker).fetch(new Request(origin+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)}),env);
  }
  const log=(n,p='1234')=>call('/api/simulation/login','POST',{number:n,password:p});
  async function login(n){const res=await log(n);assert.equal(res.status,200);return(await res.json()).token}
  const get=t=>call('/api/simulation/workspace','GET',undefined,t);
  const edit=(t,list)=>call('/api/simulation/workspace','PATCH',list,t);
  return {records,source,training,call,log,login,get,edit,env};
}
test('one login form for shared links, 84 original numbers including leading zeroes, assigned roles and scoped training data',async()=>{
  const s=setup();
  for(const path of ['/','/index.html','/?space=demo','/simulation']){
    const response=await s.call(path),html=await response.text();assert.equal(response.status,200);
    assert.match(html,/მინიჭებული პირადი ნომერი/);assert.doesNotMatch(html,/სატესტო|სიმულაციური|დემო სივრცე|data-sample-role|დირექტორის სივრცე|როლს|name="role"/);
  }
  assert.equal((await s.log(number(3),'0000')).status,401);
  assert.equal((await s.log('no-such-role')).status,401);
  assert.equal((await s.log('01234567890')).status,401);
  assert.equal((await s.get()).status,401);
  const first=await s.login('01111111111');
  for(let i=0;i<84;i++){
    const token=await s.login(number(i)),res=await s.get(token);
    assert.equal(res.status,200);assert.equal(res.headers.get('X-HR-Simulation-User'),'u'+i);
    const data=await res.json(),me=data.users.find(u=>u.id==='u'+i);
    assert.equal(me.employeeId,emp(i));assert.equal(me.role,role(i));
    assert.ok(data.employees.some(e=>e.id===emp(i)));assert.ok(data.shifts.some(r=>r.employeeId===emp(i)));
    assert.ok(data.attendance.some(r=>r.employeeId===emp(i)));
    const group=i<2?role(i):i===2?'manager':'employee';
    assert.ok(data.tests.some(t=>t.id==='practice-test-'+group&&t.emps.includes(emp(i))));
    assert.doesNotMatch(JSON.stringify(data),/private-phone|private-credential|private-event|private-attendance|private-bank|7654321/);
    if(i>2)assert.ok(data.attendance.every(r=>r.employeeId===emp(i)));
    if(i===1)assert.ok(data.attendance.every(r=>r.employeeId===emp(1)||Number(r.employeeId.split('-')[1])%2===1));
  }
  const data=await(await s.get(first)).json();
  assert.equal(data.employees.length,84);assert.equal(data.settings[0].simulationAccountCount,84);
  assert.equal((await s.call('/api/simulation/logout','DELETE',undefined,first)).status,204);
  assert.equal((await s.get(first)).status,401);
  assert.equal(s.records.get('director/workspace-v1.json').body,JSON.stringify(s.source));
});
test('assigned user takes a test, files an appeal and gets their manager’s answer in a new session',async()=>{
  const s=setup(),staff=await s.login(number(3)),mgr=await s.login(number(1)),other=await s.login(number(4)),admin=await s.login(number(0));
  const begin={id:'my-run',testId:'practice-test-employee',employeeId:emp(3),attemptNo:1,status:'in_progress',startedAt:new Date().toISOString(),answers:{},total:2};
  const finish={...begin,status:'done',answers:{q1:0,q2:1},correct:2,wrong:0,blank:0,pct:100,passed:true};
  const save=(t,name,row,before=null)=>s.edit(t,[[name,row.id,before,row]]);
  assert.equal((await save(other,'testruns',begin)).status,403);
  assert.equal((await save(staff,'testruns',begin)).status,204);
  // Older clients may still send their previously calculated total. The server grades the answers.
  assert.equal((await save(staff,'testruns',{...finish,pct:0},begin)).status,204);
  const request={id:'appeal:person-3:simulation%3Asaved',kind:'request',actor:emp(3),employeeId:emp(3),caseId:s.training.id,
    month:'2026-11',training:true,date:s.training.date,title:s.training.reason,at:new Date().toISOString(),note:'გთხოვთ, შეამოწმოთ ცვლის დაწყება.'};
  assert.equal((await save(staff,'ratingAppeals',request)).status,204);
  const inbox=await(await s.get(mgr)).json();assert.ok(inbox.ratingAppeals.some(x=>x.id===request.id));
  assert.ok(inbox.testruns.some(x=>x.id===begin.id));
  const unrelated=await(await s.get(other)).json();assert.ok(!unrelated.ratingAppeals.some(x=>x.id===request.id));
  const decision={...request,id:request.id+':decision',kind:'accept',actor:emp(1),note:'დრო გადამოწმდა'};
  assert.equal((await save(staff,'ratingAppeals',{...decision,actor:emp(3)})).status,403);
  assert.equal((await save(mgr,'ratingAppeals',decision)).status,204);
  const restored=await(await s.get(await s.login(number(3)))).json();
  assert.equal(restored.testruns[0].pct,100);assert.equal(restored.ratingAppeals.find(x=>x.id===decision.id).kind,'accept');
  const permission=(await(await s.get(admin)).json()).users.find(r=>r.id==='u3');
  assert.equal((await save(staff,'users',{...permission,role:'admin'},permission)).status,403);
  assert.equal(s.records.get('director/workspace-v1.json').body,JSON.stringify(s.source));
});
test('an existing session follows reassignment to a custom management role and back to employee',async()=>{
  const s=setup(),director=await s.login(number(0)),token=await s.login(number(1));
  async function view(who){return (await s.get(who)).json()}
  async function assign(role){
    const current=(await view(director)).users.find(u=>u.id==='u1');
    assert.equal((await s.edit(director,[['users',current.id,current,{...current,role}]])).status,204);
  }
  for(const role of ['manager','employee','supervisor','employee']){
    await assign(role);
    const data=await view(token);
    assert.equal(data.users.find(u=>u.id==='u1').role,role);
    assert.equal(data.attendance.some(row=>row.employeeId===emp(3)),role!=='employee');
    assert.ok(data.attendance.some(row=>row.employeeId===emp(1)));
    assert.ok(!data.attendance.some(row=>row.employeeId===emp(4)));
  }
  assert.equal(s.records.get('director/workspace-v1.json').body,JSON.stringify(s.source));
});
test('an approved monthly payslip reaches only its employee, with the original final amounts',async()=>{
  const s=setup();
  const admin=await s.login(number(0)), employee=await s.login(number(3)), manager=await s.login(number(1));
  const month='2026-10';
  const rows={
    [emp(1)]:{net:890,otHours:0},
    [emp(3)]:{net:712.35,otHours:2,otRestHours:1},
    [emp(4)]:{net:413.15,otHours:0}
  };
  const draft={id:month,month,status:'draft',rows};
  const approved={...draft,status:'approved',approvedAt:'2026-11-02T14:00:00Z'};
  const save=(old,row)=>s.edit(admin,[['payroll',month,old,row]]);
  const sheets=async token=>(await(await s.get(token)).json()).payroll;
  assert.equal((await save(null,draft)).status,204);
  assert.equal((await sheets(employee)).length,0);
  assert.equal((await save(draft,approved)).status,204);
  for(const [token,id] of [[employee,emp(3)],[manager,emp(1)]]){
    const sheet=(await sheets(token))[0];
    assert.equal(sheet?.status,'approved');
    assert.deepEqual(sheet.rows,{[id]:rows[id]});
  }
  assert.deepEqual((await sheets(admin))[0].rows,rows);
  assert.equal((await sheets(await s.login(number(7)))).length,0);
});

test('cookie login opens the assigned dashboard with device storage disabled or full',async()=>{
  const s=setup();
  for(const blockedGetter of [true,false]){
    const authenticated=await (await worker).fetch(new Request(origin+'/api/simulation/login',{
      method:'POST',headers:{Origin:origin,'Content-Type':'application/x-www-form-urlencoded'},
      body:new URLSearchParams({number:number(1),password:'1234'})
    }),s.env);
    const cookie=authenticated.headers.get('Set-Cookie').split(';')[0];
    const ctx=vm.createContext({location:{pathname:'/training',replace(){}},S:{},col:{},document:{addEventListener(){}},addEventListener(){},setInterval(){},
      byId:(c,id)=>ctx.col[c].find(r=>r.id===id),empOf:id=>ctx.col.employees.find(r=>r.id===id),
      canManage:()=>true,loadWS:()=>'personal',saveWS(){},applyWS(){},sessSet(){},
      fetch:(path,options)=>worker.then(w=>w.fetch(new Request(origin+path,{headers:{...options.headers,Cookie:cookie}}),s.env))
    });
    ctx.window=ctx;
    const blocked=()=>{throw Error('Device storage unavailable')};
    for(const name of ['localStorage','sessionStorage']){
      Object.defineProperty(ctx,name,{configurable:true,get:blockedGetter?blocked:()=>({getItem:blocked,setItem:blocked,removeItem:blocked})});
    }
    for(const file of ['simulation-session.js','simulation-workspace.js'])vm.runInContext(src('dist',file),ctx);
    await ctx.preparePrivateWorkspace();
    ctx.col=JSON.parse(ctx.localStorage.getItem('ghr-mem'));
    ctx.HRSimulation.enter();
    assert.equal(ctx.S.emp.id,emp(1));assert.equal(ctx.S.workspace,'admin');
    ctx.sessionStorage.setItem('pref','personal');assert.equal(ctx.sessionStorage.getItem('pref'),'personal');
  }
});

test('distinct accounts retain their assignments, original duplicates never select someone else, missing numbers get unique training-only IDs',async()=>{
  const s=setup(),source=s.source;
  source.employees[3].pid=source.employees[4].pid;
  source.employees[6].pid='';
  await s.env.BUCKET.put('director/workspace-v1.json',JSON.stringify(source));
  assert.equal((await s.log(number(4))).status,401);
  const data=await(await s.get(await s.login(number(0)))).json();
  for(const i of [3,4,6]){
    const assigned=data.employees.find(e=>e.id===emp(i)).pid;
    assert.match(assigned,/^9900\d{7}$/);
    const response=await s.get(await s.login(assigned));assert.equal(response.headers.get('X-HR-Simulation-User'),'u'+i);
  }
});
test('the browser submits only the typed number and password and uses the single training entry',async()=>{
  const nodes=new Map(),values=new Map(),location={pathname:'/',replace(path){this.next=path}};
  const storage=()=>({getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)});
  const form={elements:{number:{value:number(3),addEventListener(){}},password:{value:'1234'}},addEventListener(k,fn){if(k==='submit')this.handle=fn}};
  nodes.set('login',form);for(const id of ['eye','submit','remember','error'])nodes.set(id,{});
  const s=setup();
  const ctx=vm.createContext({localStorage:storage(),sessionStorage:storage(),location,URLSearchParams,matchMedia:()=>({matches:false}),document:{getElementById:id=>nodes.get(id)},
    fetch:(path,options)=>s.call(path,options.method,JSON.parse(options.body))});
  ctx.window=ctx;for(const file of ['simulation-session.js','simulation-login.js'])vm.runInContext(src('dist',file),ctx);
  await form.handle({preventDefault(){}});assert.equal(location.next,'/training');
  const r=await s.get(ctx.HRTrialSession.current().token);assert.equal(r.headers.get('X-HR-Simulation-User'),'u3');
});
test('signing out returns to the login form even if another tab remembered its own account',async()=>{
  const s=setup(),first=await s.login(number(3)),remembered=await s.login(number(4));
  const store=()=>{const map=new Map();return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}};
  const device=store(),tab=store(),location={search:'',replace(path){this.next=path}};
  const form={elements:{number:{addEventListener(){}},password:{}},addEventListener(name,fn){if(name==='submit')this.submit=fn}};
  const ctx=vm.createContext({sessionStorage:tab,localStorage:device,location,URLSearchParams,matchMedia:()=>({matches:false}),
    document:{getElementById:id=>id==='login'?form:{}},
    fetch:(path,options)=>s.call(path,options.method,undefined,first)});
  ctx.window=ctx;
  vm.runInContext(src('dist','simulation-session.js'),ctx);
  ctx.HRTrialSession.save({token:first,expires:Date.now()+60000},false);
  device.setItem('ghr-assigned-simulation/session',JSON.stringify({token:remembered,expires:Date.now()+60000}));
  await ctx.HRTrialSession.signOut(first);
  assert.equal(location.next,'/?signin=out');
  assert.equal((await s.get(first)).status,401);
  assert.equal((await s.get(remembered)).status,200);
  location.search=new URL(location.next,origin).search;location.next=null;
  vm.runInContext(src('dist','simulation-login.js'),ctx);
  assert.equal(location.next,null);
  assert.equal(typeof form.submit,'function');
});
test('the training client boots the assigned workspace, persists its quiz through the adapter, and restores a new tab',async()=>{
  const s=setup();
  const storage=()=>{const map=new Map();return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}};
  async function boot(i){
    const token=await s.login(number(i)),tab=storage(),device=storage(),state={};
    const ctx=vm.createContext({location:{pathname:'/training',replace(){}},localStorage:device,sessionStorage:tab,S:state,
      COLS:['users','employees','tests','testruns','settings'],col:{},IDX_VER:0,
      addEventListener(){},setInterval(){},document:{addEventListener(){}},URLSearchParams,
      byId:(c,id)=>ctx.col[c].find(r=>r.id===id),empOf:id=>ctx.col.employees.find(r=>r.id===id),
      canManage:()=>['admin','manager','supervisor'].includes(ctx.byId('users',state.me.id)?.role),
      applyWS(){},loadWS:()=>device.getItem('pref'),saveWS(){device.setItem('pref',state.workspace)},sessSet(){},
      fetch:(url,options={})=>{
        assert.equal(options.headers.Authorization,'Bearer '+token);
        return s.call(url,options.method||'GET',options.body?JSON.parse(options.body):undefined,token);
      }});
    ctx.window=ctx;
    vm.runInContext(src('dist','simulation-session.js'),ctx);
    ctx.HRTrialSession.save({token,expires:Date.now()+3600000},false);
    vm.runInContext(src('dist','simulation-workspace.js'),ctx);
    await ctx.preparePrivateWorkspace();
    const raw=ctx.localStorage.getItem('ghr-mem'),data=JSON.parse(raw);
    for(const name of ctx.COLS)ctx.col[name]=data[name]||[];
    ctx.HRSimulation.enter();
    assert.equal(state.emp.id,emp(i));assert.equal(state.me.role,role(i));assert.equal(state.workspace,i<3?'admin':'personal');
    assert.equal(device.getItem('ghr-mem'),null);
    return {ctx,raw,data};
  }
  for(const i of [0,1,2])await boot(i);
  const {ctx,raw,data}=await boot(3);
  const run={id:'adapter-run',testId:'practice-test-employee',employeeId:emp(3),attemptNo:1,status:'in_progress',startedAt:new Date().toISOString(),answers:{},total:2};
  data.testruns.push(run);
  const next=JSON.stringify(data);await ctx.HRSimulation.commit(raw,next);
  assert.equal(ctx.localStorage.getItem('ghr-mem'),next);
  const restored=await boot(3);assert.ok(restored.data.testruns.some(r=>r.id===run.id));
  assert.ok(!(await boot(4)).data.testruns.some(r=>r.id===run.id));
  const adapter=restored.ctx.HRSimulation;
  const resume=await adapter.quiz({kind:'start',runId:'fresh-request',testId:run.testId});
  assert.equal(resume.run.id,run.id);
  const ui=restored.ctx,uiErrors=[];
  Object.assign(ui,{uid:()=>'new-request',render(){},toast:text=>uiErrors.push(text),esc:String});
  const quizClient=src('dist','original-07.js');
  vm.runInContext(quizClient.slice(quizClient.indexOf('const T_DUR='),quizClient.indexOf('/* ===================== hooks: surveysView wrapper')),ui);
  const sample=ui.col.tests.find(t=>t.id===run.testId);
  sample.desc='სატესტო დავალება';
  assert.doesNotMatch(ui.tPreStart(sample.id),/სატესტო დავალება/);
  const custom={...sample,id:'own-manual-quiz'};
  ui.col.tests.push(custom);
  assert.match(ui.tPreStart(custom.id),/სატესტო დავალება/);
  await ui.tStart(run.testId);
  assert.equal(ui.S._tMode,'take');assert.equal(ui.S._tRunId,run.id);
  await ui.tPick('q1',0);await ui.tPick('q2',1);
  assert.match(ui.tTakeView(),/პასუხი შენახულია/);
  await ui.tSubmit(false);
  assert.equal(ui.S._tMode,'result');
  assert.match(ui.tResultView(run.id),/100%/);
  await ui.tOpenReview(run.id);
  assert.equal(ui.S._tMode,'review');
  assert.deepEqual(ui.S._tReview.questions.map(q=>q.correct),[0,1]);
  assert.match(ui.tReviewView(run.id),/სწორია/);
  assert.deepEqual(uiErrors,[]);
  assert.equal(ui.col.testruns[0].pct,100);
  for(const question of JSON.parse(restored.ctx.localStorage.getItem('ghr-mem')).tests.find(t=>t.id===run.testId).questions){
    assert.ok(!Object.hasOwn(question,'correct')&&!Object.hasOwn(question,'explain'));
  }
  assert.equal((await boot(3)).data.testruns[0].pct,100);
});
test('phone form POST with an opaque Origin opens the role dashboard, checks the session on writes, and signs out',async()=>{
  const s=setup(),handler=await worker;
  const native=(path,method='GET',body,headers={})=>handler.fetch(new Request(origin+path,{method,headers,body}),s.env);
  const metadata={Origin:'null','Sec-Fetch-Site':'same-origin','Content-Type':'application/x-www-form-urlencoded'};
  const submit=(n,p='1234',h=metadata)=>native('/api/simulation/login','POST',new URLSearchParams({number:n,password:p,remember:'1'}),h);
  assert.equal((await submit(number(0),'1234',{...metadata,'Sec-Fetch-Site':'cross-site'})).status,403);
  const bad=await submit(number(0),'0000');
  assert.equal(bad.status,303);assert.equal(bad.headers.get('Location'),'/?signin=invalid');
  assert.match(await(await native('/?signin=invalid')).text(),/ნომერი ან პაროლი არასწორია/);
  const accepted=await submit(number(1));
  assert.equal(accepted.status,303);assert.equal(accepted.headers.get('Location'),'/training');
  const cookie=accepted.headers.get('Set-Cookie');
  assert.match(cookie,/HttpOnly/);assert.match(cookie,/Secure/);assert.match(cookie,/Max-Age=36000/);
  const h={Cookie:cookie.split(';')[0]};
  assert.equal((await native('/','GET',undefined,h)).headers.get('Location'),'/training');
  const session=await native('/api/simulation/workspace','GET',undefined,h);
  const identity=session.headers.get('X-HR-Simulation-Session');
  assert.equal(session.headers.get('X-HR-Simulation-User'),'u1');assert.ok(identity);
  assert.notEqual(identity,h.Cookie.split('=')[1]);
  assert.ok((await session.json()).tests.some(t=>t.id==='practice-test-manager'));
  const note={id:'cookie-note',by:emp(1),action:'practice'};
  const body=JSON.stringify([['audit',note.id,null,note]]);
  const patch={'Content-Type':'application/json',Origin:'null','Sec-Fetch-Site':'same-origin',...h};
  assert.equal((await native('/api/simulation/workspace','PATCH',body,{...patch,'X-HR-Simulation-Session':'other'})).status,403);
  assert.equal((await native('/api/simulation/workspace','PATCH',body,{...patch,'X-HR-Simulation-Session':identity})).status,204);
  const closed=await native('/api/simulation/logout','DELETE',undefined,{...h,Origin:origin});
  assert.match(closed.headers.get('Set-Cookie'),/Max-Age=0/);
  assert.equal((await native('/api/simulation/workspace','GET',undefined,h)).status,401);
});
test('cross-branch chat notifies an on-duty recipient without revealing another branch directory to the sender',async()=>{
  const s=setup(), sender=await s.login(number(3)), recipient=await s.login(number(4)), admin=await s.login(number(0));
  const names=await (await s.get(sender)).json();
  assert.ok(names.units.some(u=>u.id==='east'));assert.ok(!names.employees.some(e=>e.id===emp(4)));
  const at=new Date().toISOString(),date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tbilisi'}).format(new Date());
  const punch={id:'chat-duty',employeeId:emp(4),unitId:'east',date,in:at,comment:'Shift coverage for a chat routing test'};
  assert.equal((await s.edit(admin,[['attendance',punch.id,null,punch]])).status,204);
  const thread={id:'chat-test',byEmp:emp(3),byUnit:'west',text:'inventory',status:'open',at};
  const conv={id:'chat-east',chatId:thread.id,unit:'east',status:'open',at};
  const batch=[['chats',thread.id,null,thread],['chatconv',conv.id,null,conv]];
  assert.equal((await s.edit(sender,batch)).status,204);
  assert.equal((await s.edit(sender,batch)).status,204);
  let destination=await (await s.get(recipient)).json();
  assert.equal(destination.notifications.filter(n=>n.chatId===thread.id&&n.convId===conv.id).length,1);
  assert.ok(destination.chats.some(c=>c.id===thread.id));
  const reply={id:'text',chatId:thread.id,convId:conv.id,byEmp:emp(4),side:'recipient',unit:'east',text:'yes',pic:'',replyId:'receipt',at};
  assert.equal((await s.edit(recipient,[['chatmsg',reply.id,null,reply]])).status,204);
  const author=await (await s.get(sender)).json();
  assert.equal(author.notifications.filter(n=>n.chatId===thread.id).length,1);
  assert.ok(!author.employees.some(e=>e.id===emp(4)));
});

test('candidate quizzes grade saved choices once and release explanations under each author review setting',async()=>{
  const s=setup(),author=await s.login(number(1)),admin=await s.login(number(0)),candidate=await s.login(number(3));
  const quiz=(action,token=candidate)=>s.call('/api/simulation/quiz','POST',action,token);
  const list=async token=>(await(await s.get(token)).json()).tests;
  const template=(await list(admin)).find(t=>t.id==='practice-test-employee');
  const questions=[
    {id:'one',text:'Choose A',options:['A','B'],correct:0,explain:'Explanation A'},
    {id:'two',text:'Choose B',options:['A','B'],correct:1,explain:'Explanation B'}
  ];
  for(const reveal of ['never','after','deadline']){
    const id='test-'+reveal,runId='run-'+reveal;
    const authored={...template,id,title:id,by:emp(1),emps:[emp(3)],questions,reveal,attempts:2,passPct:75,
      endAt:new Date(Date.now()+3600000).toISOString()};
    assert.equal((await s.edit(author,[['tests',id,null,authored]])).status,204);
    for(const reviewer of [author,admin]){
      assert.deepEqual((await list(reviewer)).find(t=>t.id===id).questions,questions);
    }
    const shown=(await list(candidate)).find(t=>t.id===id);
    assert.deepEqual(shown.questions,questions.map(({id,text,options})=>({id,text,options})));
    const start={kind:'start',testId:id,runId};
    const entered=await(await quiz(start)).json();
    assert.equal(entered.run.attemptNo,1);
    assert.ok(Date.now()-Date.parse(entered.run.startedAt)<60000);
    assert.equal((await(await quiz({...start,runId:runId+'-resume'})).json()).run.id,runId);
    const review=()=>quiz({kind:'review',runId});
    assert.equal((await review()).status,403);
    assert.equal((await quiz({kind:'answer',runId,questionId:'one',option:0})).status,200);
    const result=await(await quiz({kind:'finish',runId})).json();
    assert.deepEqual([result.run.correct,result.run.wrong,result.run.blank,result.run.pct,result.run.passed],[1,0,1,50,false]);
    assert.deepEqual((await(await quiz({kind:'finish',runId})).json()).run,result.run);
    if(reveal==='after')assert.deepEqual((await(await review()).json()).questions,questions);
    else assert.equal((await review()).status,403);
    const retry=await(await quiz({...start,runId:runId+'-retry'})).json();
    assert.equal(retry.run.attemptNo,2);
    assert.deepEqual(retry.run.answers,{});
    await quiz({kind:'answer',runId:retry.run.id,questionId:'two',option:0});
    const missed=await(await quiz({kind:'finish',runId:retry.run.id})).json();
    assert.deepEqual([missed.run.correct,missed.run.wrong,missed.run.blank],[0,1,1]);
    assert.equal((await quiz({...start,runId:runId+'-third'})).status,409);
    if(reveal==='deadline'){
      const closed={...authored,endAt:new Date(Date.now()-1000).toISOString()};
      assert.equal((await s.edit(author,[['tests',id,authored,closed]])).status,204);
      assert.deepEqual((await(await review()).json()).questions,questions);
    }
    assert.deepEqual((await list(candidate)).find(t=>t.id===id).questions,shown.questions);
  }
});
test('official channel applies employee, unit and management audiences and stores the reader’s own receipt',async()=>{
  const s=setup(), admin=await s.login(number(0)), west=await s.login(number(3)), east=await s.login(number(4)),manager=await s.login(number(1));
  const articles=[
    {id:'one',aud:{t:'emps',emps:[emp(3)],units:[]}},
    {id:'branch',aud:{t:'units',emps:[],units:['east']}},
    {id:'leaders',aud:{t:'mgr',emps:[],units:[]}},
    {id:'all',aud:{t:'all',emps:[],units:[]}},
    {id:'draft',status:'draft',aud:{t:'all'}},
    {id:'prior',emps:[emp(4)]}
  ].map(n=>({...n,by:emp(0),title:'Official',body:'Record',ack:true}));
  assert.equal((await s.edit(admin,articles.map(n=>['news',n.id,null,n]))).status,204);
  const view=async role=>(await (await s.get(role)).json());
  const ids=async role=>(await view(role)).news.map(n=>n.id).sort();
  assert.deepEqual(await ids(west),['all','one']);assert.deepEqual(await ids(east),['all','branch','prior']);
  assert.deepEqual(await ids(manager),['all','leaders']);
  const now=new Date().toISOString(), receipt={id:'one_'+emp(3),eid:emp(3),nid:'one',readAt:now};
  assert.equal((await s.edit(west,[['newsr',receipt.id,null,receipt]])).status,204);
  const ack={...receipt,ackAt:now};
  assert.equal((await s.edit(west,[['newsr',receipt.id,receipt,ack]])).status,204);
  assert.ok((await view(admin)).newsr.some(r=>r.id===receipt.id&&r.ackAt===now));
  assert.ok(!(await view(east)).newsr.some(r=>r.id===receipt.id));
  assert.ok(!(await view(manager)).newsr.some(r=>r.id===receipt.id));
  assert.equal((await s.edit(admin,[['news','one',articles[0],null]])).status,204);
  assert.ok(!(await view(admin)).newsr.some(r=>r.id===receipt.id));
});
test('submitted SOS returns a count from the complete roster without exposing administrator details',async()=>{
  const s=setup(),admin=await s.login(number(0)),staff=await s.login(number(3));
  const roster=(await (await s.get(admin)).json()),u=roster.users.find(x=>x.id==='u4');
  assert.equal((await s.edit(admin,[['users',u.id,u,{...u,role:'admin'}]])).status,204);
  const visible=await (await s.get(staff)).json();assert.ok(!visible.employees.some(e=>e.id===emp(4)));
  const record={id:'urgent',byEmp:emp(3),byUnit:'west',cat:'other',text:'attention',at:new Date().toISOString(),status:'open'};
  const send=await s.edit(staff,[['sos',record.id,null,record]]);
  assert.equal(send.status,204);assert.equal(send.headers.get('X-HR-SOS-Recipients'),'3');
  const retry=await s.edit(staff,[['sos',record.id,record,{...record,noticeRetry:1}]]);
  assert.equal(retry.status,204);assert.equal(retry.headers.get('X-HR-SOS-Recipients'),'3');
  const workspace=await(await s.get(admin)).json();
  assert.deepEqual(workspace.notifications.filter(n=>n.sosId===record.id).map(n=>n.employeeId).sort(),[emp(0),emp(1),emp(4)]);
});

test('Tbilisi quiz windows and an interrupted attempt use the server clock and its last saved answers',async context=>{
  const s=setup(),author=await s.login(number(1));
  const stored=await(await s.get(author)).json();
  const template=stored.tests.find(t=>t.id==='practice-test-employee');
  const test={...template,id:'deadline-demo',by:emp(1),emps:[emp(3)],attempts:2,durationMin:10,reveal:'deadline',
    startAt:'2026-11-21T12:00',endAt:'2026-11-21T12:20',questions:[{id:'q',text:'First option',options:['A','B'],correct:0,explain:'A'}]};
  let now=Date.parse('2026-11-21T08:00:00Z');
  context.mock.method(Date,'now',()=>now);
  // Fixture sessions remain valid at this fixed instant irrespective of the machine clock.
  const fixedCandidate=await s.login(number(3)),fixedAuthor=await s.login(number(1));
  const invoke=action=>s.call('/api/simulation/quiz','POST',{runId:'timed',...action},fixedCandidate);
  assert.equal((await s.edit(fixedAuthor,[['tests',test.id,null,test]])).status,204);
  const start=await(await invoke({kind:'start',testId:test.id})).json();
  assert.equal(start.run.startedAt,'2026-11-21T08:00:00.000Z');
  now+=120000;
  await invoke({kind:'answer',questionId:'q',option:0});
  now+=480000;
  const restored=await(await s.get(fixedCandidate)).json();
  const expired=restored.testruns.find(row=>row.id==='timed');
  assert.deepEqual([expired.status,expired.pct,expired.autoSubmit,expired.timeSpentSec],['done',100,true,600]);
  assert.equal((await invoke({kind:'review'})).status,403);
  const retry=await(await invoke({kind:'start',runId:'retry',testId:test.id})).json();
  assert.equal(retry.run.attemptNo,2);assert.equal(retry.previous[0].endedAt,expired.endedAt);
  now+=600000;
  assert.equal((await invoke({kind:'expire',runId:'retry'})).status,200);
  assert.equal((await invoke({kind:'review'})).status,200);
  assert.equal((await invoke({kind:'start',runId:'past-window',testId:test.id})).status,409);
});

test('shared document receipts are tied to the employee, the exact revision, and the text they read',async()=>{
  const s=setup(),admin=await s.login(number(0)),staff=await s.login(number(3)),other=await s.login(number(4));
  const fresh={id:'opening-policy',title:'Opening',category:'Policy',unitId:'west',body:'Start at 09:00.',requiresAck:true,ackRevision:1,version:'1.0',publishedAt:'2026-11-10T05:00:00Z'};
  const edit=(actor,table,row,before=null)=>s.edit(actor,[[table,row.id,before,row]]);
  assert.equal((await edit(admin,'documents',fresh)).status,204);
  const shared=vm.createContext({});vm.runInContext(src('dist','document-revisions.js'),shared);
  const rule=shared.HRDocumentRevisions;
  const receipt=(doc,who)=>({id:rule.receiptId(doc,who),employeeId:who,docId:doc.id,ackRevision:rule.revision(doc),at:'2026-11-10T06:00:00Z',documentSnapshot:rule.snapshot(doc)});
  const original=receipt(fresh,emp(3));
  assert.equal((await edit(other,'acks',receipt(fresh,emp(4)))).status,409);
  assert.equal((await edit(staff,'acks',original)).status,204);
  assert.equal((await edit(staff,'acks',{...original,at:'2026-11-01T00:00:00Z'},original)).status,409);
  assert.equal((await s.edit(staff,[['acks',original.id,original,null]])).status,409);
  assert.equal((await edit(admin,'documents',{...fresh,body:'Start at 07:00.'},fresh)).status,409);
  const amended={...fresh,body:'Start at 07:00.',ackRevision:2,version:'1.1',publishedAt:'2026-11-13T05:00:00Z'};
  assert.equal((await edit(admin,'documents',amended,fresh)).status,204);
  const second=receipt(amended,emp(3));
  assert.equal((await edit(staff,'acks',{...second,documentSnapshot:original.documentSnapshot})).status,409);
  assert.equal((await edit(staff,'acks',second)).status,204);
  const saved=await(await s.get(await s.login(number(3)))).json();
  assert.equal(saved.acks.find(a=>a.id===original.id).documentSnapshot.text,'Start at 09:00.');
  assert.equal(saved.acks.find(a=>a.id===second.id).documentSnapshot.text,'Start at 07:00.');
  assert.equal(s.records.get('director/workspace-v1.json').body,JSON.stringify(s.source));
});

test('the shared workspace rejects a late open punch without a reason, shows the saved reason to the manager and rejects a duplicate open punch',async()=>{
  const s=setup(),staff=await s.login(number(3)),manager=await s.login(number(1));
  const view=await (await s.get(staff)).json();
  const day=view.shifts.find(r=>r.employeeId===emp(3)&&view.schedules.find(sc=>sc.id===r.scheduleId)?.start==='09:00').date;
  const punch={id:'new-late-punch',employeeId:emp(3),unitId:'west',kind:'shift',date:day,in:day+'T09:12:00+04:00',out:null,breaks:[]};
  const save=(record,before=null)=>s.edit(staff,[['attendance',record.id,before,record]]);
  assert.equal((await save(punch)).status,422);
  assert.equal((await save({...punch,comment:'    '})).status,422);
  assert.equal((await (await s.get(staff)).json()).attendance.some(r=>r.id===punch.id),false);
  const explained={...punch,comment:'ტრანსპორტი დაგვიანდა',lateMin:12,lateAt:punch.in,excused:null};
  assert.equal((await save(explained)).status,204);
  const saved=(await (await s.get(manager)).json()).attendance.find(r=>r.id===punch.id);
  assert.equal(saved.comment,explained.comment);
  assert.equal((await save({...explained,id:'duplicate'})).status,409);
  assert.equal((await save({...explained,out:day+'T18:00:00+04:00'},explained)).status,204);
});

test('login failure budgets expire, respect individual accounts and show the same limit on the native form',async t=>{
  const s=setup(),start=Date.now();
  t.mock.method(Date,'now',()=>start);
  for(let i=0;i<4;i++)assert.equal((await s.log(number(3),'wrong')).status,401);
  const limit=await s.log(number(3),'wrong');assert.equal(limit.status,429);assert.equal(limit.headers.get('Retry-After'),'600');
  assert.equal((await s.log(number(4))).status,200);
  const native=await (await worker).fetch(new Request(origin+'/api/simulation/login',{method:'POST',
    headers:{Origin:origin,'Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({number:number(3),password:'1234'})}),s.env);
  assert.equal(native.status,429);assert.match(await native.text(),/მცდელობები ამოიწურა/);
  assert.ok([...s.records.keys()].filter(k=>k.includes('login-limits')).every(k=>!k.includes(number(3))));
  Date.now.mock.mockImplementation(()=>start+600001);
  assert.equal((await s.log(number(3))).status,200);
});
test('the employee response contains business rules and only authorized request and profile details',async()=>{
  const s=setup(),staff=await s.login(number(3)),manager=await s.login(number(2)),admin=await s.login(number(0));
  const key='simulation/assigned-workspace-v1.json',stored=await s.env.BUCKET.get(key),state=await stored.json();
  const main=state.data.settings.find(r=>r.id==='main');
  main.smsKey='fixture-only';main.smsUrl='https://provider.invalid';main.smsBody='fixture-body';main.smsSender='fixture-sender';
  main.customRoles.find(r=>r.id==='supervisor').perms=['work'];
  state.data.applications.push(...[
    ['mine',emp(2),emp(1)],['assigned',emp(3),emp(2)],['elsewhere',emp(4),emp(1)]
  ].map(([id,employeeId,approverId])=>({id,employeeId,approverId,status:'pending'})));
  await s.env.BUCKET.put(key,JSON.stringify(state));
  for(const token of [staff,manager]){
    const view=await (await s.get(token)).json();
    assert.doesNotMatch(JSON.stringify(view.settings),/fixture-only|provider.invalid|fixture-body|fixture-sender/);
    assert.equal(view.settings[0].overtimeRate,main.overtimeRate);
  }
  const team=await(await s.get(manager)).json();
  assert.ok(team.applications.some(r=>r.id==='mine'));assert.ok(team.applications.some(r=>r.id==='assigned'));
  assert.ok(!team.applications.some(r=>r.id==='elsewhere'));assert.equal(team.employees.find(r=>r.id===emp(4)).salary,undefined);
  const owner=await(await s.get(admin)).json();
  assert.equal(owner.settings[0].smsKey,'fixture-only');assert.ok(owner.applications.some(r=>r.id==='elsewhere'));
});

test('a custom role receives direct reports’ attendance and training results only for the granted sections',async()=>{
  const s=setup(),manager=await s.login(number(2)),key='simulation/assigned-workspace-v1.json';
  const saved=await s.env.BUCKET.get(key),state=await saved.json(),data=state.data;
  const role=data.settings.find(r=>r.id==='main').customRoles.find(r=>r.id==='supervisor');
  const report=emp(4),managerId=emp(2);
  const targeted={id:'fixture-team-quiz',by:emp(0),rmode:'emps',emps:[report],status:'active',questions:[]};
  data.tests.push(targeted);
  data.testruns.push({id:'fixture-team-run',testId:targeted.id,employeeId:report,status:'done',answers:{}});
  data.surveys.push({id:'fixture-survey',status:'active',by:managerId,anon:false});
  data.survresp.push({id:'fixture-team-response',surveyId:'fixture-survey',employeeId:report});
  data.advances.push({id:'fixture-advance',employeeId:report});
  const persist=()=>s.env.BUCKET.put(key,JSON.stringify(state));
  role.perms=['inbox'];await persist();
  const limited=await(await s.get(manager)).json();
  assert.ok(limited.attendance.some(r=>r.employeeId===managerId));
  assert.ok(!limited.attendance.some(r=>r.employeeId===report));
  assert.ok(!limited.testruns.some(r=>r.id==='fixture-team-run'));
  assert.ok(!limited.tests.some(r=>r.id===targeted.id));
  assert.ok(!limited.survresp.some(r=>r.id==='fixture-team-response'));
  assert.ok(!limited.advances.some(r=>r.id==='fixture-advance'));
  role.perms=['work','surveys'];await persist();
  const granted=await(await s.get(manager)).json();
  assert.ok(granted.attendance.some(r=>r.employeeId===report));
  assert.ok(granted.testruns.some(r=>r.id==='fixture-team-run'));
  assert.ok(granted.tests.some(r=>r.id===targeted.id));
  assert.ok(granted.survresp.some(r=>r.id==='fixture-team-response'));
  assert.ok(!granted.advances.some(r=>r.id==='fixture-advance'));
  const confirmation={id:'fixture-confirmation',employeeId:report,status:'ok'};
  assert.equal((await s.edit(manager,[['payconf',confirmation.id,null,confirmation]])).status,403);
  const self=await s.login(number(4));
  assert.equal((await s.edit(self,[['payconf',confirmation.id,null,confirmation]])).status,204);

});
