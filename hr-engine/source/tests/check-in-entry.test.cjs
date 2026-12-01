const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const time = require('../dist/worktime.js');
const source = name => fs.readFileSync(path.join(__dirname, '../dist', name), 'utf8');

function section(file, from, until) {
  const text = source(file), start = text.indexOf(from), end = text.indexOf(until, start + from.length);
  assert.ok(start >= 0 && end > start, from);
  return text.slice(start, end);
}

function clockInScreen(startTime) {
  const employee = {id:'employee', managerId:'manager'}, rows = [], notices = [];
  const S = {me:{id:'account'},emp:employee,workspace:'personal'};
  const schedule = {start:'09:00',end:'18:00'};
  const h = {rows,notices,field:null,now:time.instant('2026-11-22T'+startTime),fail:false};
  class Clock extends Date { static now() { return h.now; } }
  const ctx = vm.createContext({
    S,Date:Clock,HRWorktime:time,CI_IC:'',esc:String,lateGrace:()=>5,todayShift:()=>schedule,
    attOpen:()=>rows.find(a=>!a.out),uid:()=>String(rows.length+1),hhmm:t=>new Date(t).toISOString().slice(11,16),
    toast(){},fmt:String,empName:e=>e.id,notifyM:async(...args)=>notices.push(args),audit:async()=>{},
    document:{getElementById:()=>h.field},
    dbSet:async(table,id,row)=>{ assert.equal(table,'attendance'); if(h.fail)throw Error('save');rows.push(row); },
    closeModal(){h.field=null;},
    openModal(html){
      h.html=html;
      const text=html.match(/<textarea id="lrs" data-day="([^"]+)"[^>]*>([^<]*)<\/textarea>/);
      h.field=text?{dataset:{day:text[1]},value:text[2],setCustomValidity(s){this.error=s;},focus(){},reportValidity(){this.reported=true;}}:null;
    }
  });
  ctx.window=ctx;
  vm.runInContext(section('original-01.js','async function checkIn(){','async function checkOut'),ctx);
  vm.runInContext(section('original-02.js','function checkInPlan(','/* manager: lateness decisions'),ctx);
  vm.runInContext(section('original-02.js','{const _ci=checkIn;window._ciReal=_ci;checkIn=function(){if(attOpen())','/* when does an open attendance record end automatically */'),ctx);
  const persist=ctx._ciReal;
  ctx._ciReal=async punch=>{
    // Model time spent acquiring GPS after the user taps confirm.
    h.now+=120000;
    S._checkLocation={employee:employee.id,unitId:'shop',mode:'off',punch};
    await persist();
  };
  return Object.assign(h,{ctx,S});
}

test('late clock-in requires a reason in the confirmation; unsuccessful storage retains the draft and retries only once',async()=>{
  const h=clockInScreen('09:12:00'),{ctx}=h;
  ctx.checkIn();assert.match(h.html,/required minlength="5"/);
  h.field.value='   ';await ctx.confirmShiftPunch();
  assert.equal(h.rows.length,0);assert.ok(h.field.reported);
  h.field.value='  ტრანსპორტი დაგვიანდა  ';ctx.rememberLateReason(h.field);
  h.fail=true;await ctx.confirmShiftPunch();assert.equal(h.rows.length,0);
  assert.equal(h.field.value.trim(),'ტრანსპორტი დაგვიანდა');
  h.fail=false;const confirmed=h.now;
  await ctx.confirmShiftPunch();await ctx.confirmShiftPunch();
  assert.equal(h.rows.length,1);const row=h.rows[0];
  assert.equal(row.comment,'ტრანსპორტი დაგვიანდა');assert.equal(row.lateMin,14);
  assert.equal(row.in,new Date(confirmed).toISOString());assert.equal(row.lateAt,row.in);assert.equal(row.excused,null);
  assert.equal(h.notices.length,1);assert.equal(h.notices[0][0],'manager');assert.equal(h.notices[0][3].lateId,row.id);
  assert.equal(h.S._lateDraft,null);
});

test('a confirmation left open across grace newly asks for the reason; early arrivals keep the real and planned times',async()=>{
  const h=clockInScreen('09:05:59');h.ctx.checkIn();assert.equal(h.field,null);
  h.now+=1000;await h.ctx.confirmShiftPunch();
  assert.ok(h.field);assert.equal(h.rows.length,0);assert.equal(h.notices.length,0);
  const early=clockInScreen('08:58:00');early.ctx.checkIn();assert.equal(early.field,null);
  const booked=early.now;await early.ctx.confirmShiftPunch();
  assert.equal(early.rows[0].in,new Date(time.instant('2026-11-22T09:00:00')).toISOString());
  assert.equal(early.rows[0].inReal,new Date(booked).toISOString());
  assert.equal(early.rows[0].comment,undefined);assert.equal(early.notices.length,0);
});

test('a night shift records lateness against its start day, including legacy review and overtime boundaries',()=>{
  const schedule = {id:'night',start:'22:00',end:'06:00'};
  const today = {id:'day',start:'09:00',end:'18:00'};
  const at = '2026-11-22T02:00:00+04:00';
  const plan = time.shiftForPunch(time.instant(at), day=>day==='2026-11-21'?schedule:today);
  assert.equal(plan.day,'2026-11-21');assert.equal(plan.minutesLate,240);
  const shifts=[{employeeId:'me',date:plan.day,scheduleId:'night'}];
  const data={shifts,schedules:[schedule],attendance:[],settings:[]};
  const row={id:'p',employeeId:'me',date:plan.day,in:at,out:null};
  assert.equal(time.startIssue(data,null,row),'reason');
  assert.equal(time.startIssue(data,null,{...row,comment:'მიზეზი'}),'');
  assert.equal(time.startIssue(data,null,{...row,date:'2026-11-22'}),'day');
  assert.equal(time.startIssue(data,null,{...row,kind:'extra',date:'2026-11-22'}),'');
  assert.equal(time.startIssue(data,row,{...row,out:'2026-11-22T06:00:00+04:00'}),'');
  const fn=section('original-02.js','function lateMin(att)','\n}');
  const ctx=vm.createContext({HRWorktime:time,todayShift:()=>schedule});
  vm.runInContext(fn+'\n}',ctx);assert.equal(ctx.lateMin(row),240);
});

test('both homes omit old reason and test cards; all accessible tests open from the existing section',()=>{
  const shell=source('index.html'), main=source('original-02.js');
  assert.doesNotMatch(shell,/simulation-tasks\.js/);assert.doesNotMatch(main,/function lateNeeds\(|id="late-home-reason"|class="late-card"/);
  const tests=Array.from({length:18},(_,i)=>({id:'q'+i,title:'quiz-'+i,status:'active',questions:[{}],at:i?'2026-11-10':undefined,
    rmode:'emps',emps:i===17?['other']:['me']}));
  const ctx=vm.createContext({col:{tests},S:{emp:{id:'me'}},byId:()=>({id:'me'}),tAdm:()=>false,
    tEmpStatus:()=>({c:'ok',l:'assigned'}),tAttemptsLeft:()=>1,tStats:()=>({sent:1,done:0}),tCanManageQuiz:()=>true,
    sxHero:()=>'',sxSec:String,esc:String,tFmtDate:()=>'',render(){}});
  for(const [from,until] of [['function tFor(t,eid)','function tRecipients'],['function tSecTabs(','/* ---- small format helpers'],
    ['function tEmpList()','function tOpen(tid)'],['function tAdminList()','function tGoResults']])
    vm.runInContext(section('original-07.js',from,until),ctx);
  ctx.tGoSec('tests');assert.equal(ctx.S._svSection,'tests');
  assert.match(ctx.testsSection(),/ჩემი ტესტები · 17/);
  assert.equal((ctx.testsSection().match(/onclick="tOpen\(/g)||[]).length,17);
  assert.doesNotMatch(ctx.testsSection(),/quiz-17/);
  ctx.tAdm=()=>true;
  assert.match(ctx.testsSection(),/ტესტები · 18/);assert.equal((ctx.testsSection().match(/onclick="tGoResults\(/g)||[]).length,18);
  assert.ok(tests.every(t=>t.questions.length===1));
});

test('mobile sign-in moves the active field above the keyboard and clears feedback when credentials change',async()=>{
  const listeners={}, viewportEvents={}, notices={}, scrolls=[];
  const error={textContent:''},submit={disabled:false},eye={setAttribute(k,v){this[k]=v;}};
  const viewport={height:310,offsetTop:50,addEventListener(k,fn){viewportEvents[k]=fn;}};
  const doc={activeElement:null,documentElement:{classList:{toggle(k,v){notices[k]=v;}},style:{setProperty(k,v){notices[k]=v;}}}};
  function field(){
    return {value:'',type:'text',validity:{valid:true},rect:{top:350,bottom:396,height:46},
      getBoundingClientRect(){return this.rect;},addEventListener(k,fn){this[k]=fn;},
      reportValidity(){return this.validity.valid;},focus(){doc.activeElement=this;},blur(){doc.activeElement=null;},
      setAttribute(k,v){this[k]=v;},removeAttribute(k){delete this[k];}};
  }
  const number=field(),password=field();password.type='password';
  const form={elements:{password,number},addEventListener(k,fn){listeners[k]=fn;}};
  doc.getElementById=id=>({login:form,error,eye,submit,remember:{checked:false}}[id]);
  const ctx=vm.createContext({document:doc,location:{search:''},URLSearchParams,HRTrialSession:{current:()=>null},
    matchMedia:()=>({matches:true}),visualViewport:viewport,window:null,
    requestAnimationFrame:fn=>{fn();return 1;},cancelAnimationFrame(){},scrollBy:(x,y)=>scrolls.push([x,y]),
    fetch:async()=>({ok:false,status:401})});
  ctx.window=ctx;
  vm.runInContext(source('simulation-login.js'),ctx);
  number.focus();number.keydown({key:'Enter',preventDefault(){}});
  assert.equal(doc.activeElement,password);
  viewportEvents.resize();
  assert.equal(scrolls.length,1);assert.ok(scrolls[0][1]>0);assert.equal(notices['--login-visible-height'],'310px');
  password.rect={top:105,bottom:151,height:46};viewportEvents.scroll();
  assert.equal(scrolls.length,1);
  eye.onclick();assert.equal(password.type,'text');eye.onclick();assert.equal(password.type,'password');
  number.value='00000000001';password.value='9876';
  await listeners.submit({preventDefault(){}});assert.match(error.textContent,/არასწორია/);
  listeners.input();assert.equal(error.textContent,'');
  password.validity.valid=false;listeners.invalid({preventDefault(){}});
  assert.equal(doc.activeElement,password);assert.match(error.textContent,/4-ციფრიანი/);
  password.blur();listeners.focusout();assert.equal(notices['login-editing'],false);
  password.value='';password.selectionStart=password.selectionEnd=0;let rejected=false;
  listeners.paste({target:password,clipboardData:{getData:()=>'12345'},preventDefault(){rejected=true}});
  assert.equal(rejected,true);assert.equal(password.value,'');assert.match(error.textContent,/4-ციფრიანი/);
  const html=source('simulation-login.html');
  assert.match(html,/name="password"[^>]+maxlength="4"/);
  assert.match(html,/name="number"[^>]+inputmode="numeric"[^>]+enterkeyhint="next"[^>]+autocomplete="username"/);
  assert.match(html,/name="password"[^>]+inputmode="numeric"[^>]+enterkeyhint="go"[^>]+autocomplete="current-password"/);
});
