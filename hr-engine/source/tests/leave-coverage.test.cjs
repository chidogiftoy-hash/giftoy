const test=require('node:test'),assert=require('node:assert/strict');
const {setup,section}=require('./worktime-fixture.cjs');
function roster(){
  const f=setup(),{c,col,day,person}=f;
  col.shifts=[{employeeId:person.id,date:day,scheduleId:'morning'}];const a={id:'app',employeeId:person.id,status:'pending',from:day,to:day,type:'paid'};
  col.applications=[a];
  Object.assign(c,{activeEmps:()=>col.employees.filter(e=>e.status==='active'),empName:e=>e.id,coverPlan:null,onLeave:()=>false,kindOf:()=>'',restIssues:()=>[],daysBetween:()=>0,SH_M:'morning',SH_E:'night'});
  section(c,'original-02.js','function coverState(a){','{const _p=pill;');
  section(c,'original-02.js','coverPlan=function(a){','/* colleagues never see the medical reason */');
  return {...f,a};
}
test('an ordinary leave application can be filed; approving an uncovered branch with no replacement is blocked',async()=>{
  const {a,c,calls}=roster();a.coverage=c.coverPlan(a);
  assert.equal(a.status,'pending');assert.equal(a.coverage.required.length,0);assert.equal(c.coverState(a).ready,false);
  await c.decide(a.id,'approved');assert.equal(a.status,'pending');assert.match(calls.at(-1),/შემცვლელი/);
  await c.decide(a.id,'rejected');assert.equal(a.status,'rejected');
});
test('the assigned replacement must agree and still cover the shift when the manager approves',async()=>{
  const {a,c,col}=roster();col.employees.push({id:'other-person',status:'active',unitId:'branch'});
  a.coverage=c.coverPlan(a);assert.deepEqual([...a.coverage.required],['other-person']);
  await c.decide(a.id,'approved');assert.equal(a.status,'pending');
  a.coverage.answers['other-person']={ok:false};await c.decide(a.id,'approved');assert.equal(a.status,'pending');
  a.coverage.answers['other-person']={ok:true};
  col.applications.push({employeeId:'other-person',type:'sick',status:'approved',from:a.from,to:a.to});
  await c.decide(a.id,'approved');assert.equal(a.status,'pending');
  col.applications.pop();await c.decide(a.id,'approved');assert.equal(a.status,'approved');
});
test('already-covered branches do not reassign colleagues, and sick leave remains recordable',async()=>{
  const {a,c,col,day}=roster();col.employees.push({id:'other-person',status:'active',unitId:'branch'});
  col.shifts.push({employeeId:'other-person',date:day,scheduleId:'morning'});
  a.coverage=c.coverPlan(a);assert.equal(a.coverage.required.length,0);assert.equal(a.coverage.plan.length,1);
  await c.decide(a.id,'approved');assert.equal(a.status,'approved');
  col.shifts.pop();a.type='sick';a.status='pending';a.coverage=c.coverPlan(a);
  await c.decide(a.id,'approved');assert.equal(a.status,'approved');
});
test('accepting dates proposed by a manager cannot bypass required coverage',async()=>{
  const {c,col,a,calls,person}=roster();a.status='proposed';a.proposedBy='manager';a.type='admin';
  Object.assign(c,{S:{emp:person},appOverlap:()=>null,balFor:()=>({left:10}),saveApp:async record=>Object.assign(a,record),
    notifyM:async(who)=>calls.push(who),notify:async()=>{},closeModal:()=>{}});
  section(c,'original-02.js','async function lvAnswer(id,yes){','{const _am=appModal;');
  await c.lvAnswer(a.id,true);assert.equal(a.status,'pending');assert.ok(a.empAgreedAt);assert.equal(c.coverState(a).ready,false);assert.ok(calls.includes('manager'));
  a.status='proposed';col.shifts=[];
  await c.lvAnswer(a.id,true);assert.equal(a.status,'approved');
});
test('changing approved dates reopens the prior plan and verifies the new replacement before approval',async()=>{
  const {c,col,a,person,day}=roster();const proposedDay='2026-11-19';
  a.status='approved';a.coverage={plan:[],required:[],answers:{},applied:true};
  col.shifts.push({employeeId:person.id,date:proposedDay,scheduleId:'morning'});
  Object.assign(c,{S:{emp:{id:'manager'}},appWhen:r=>r.from,appDays:()=>1,appOverlap:()=>null,canEditApp:()=>true,
    restoreApp:async()=>{a.status='pending';a.coverage.applied=false;},val:key=>({ef:proposedDay,et:proposedDay,er:'updated'}[key]),
    saveApp:async record=>Object.assign(a,record),notifyM:async()=>{},notify:async()=>{},audit:async()=>{},appModal:()=>{}});
  section(c,'original-01.js','async function saveEditApp(id,appr){','function appsView()');
  await c.saveEditApp(a.id,false);
  assert.notEqual(a.from,day);assert.equal(a.from,proposedDay);assert.equal(a.status,'pending');assert.match(c.coverState(a).issue,/შემცვლელი/);
});
test('removing a last-day night shift requires coverage the next morning and preserves independent next-day shifts',async()=>{
  const {a,c,col,day,person}=roster(),tomorrow=c.addDays(day,1);
  col.employees.push({id:'other-person',status:'active',unitId:'branch'});
  col.schedules.push({id:'early-night',start:'23:00',end:'10:00',breakMin:0},{id:'late-morning',start:'10:00',end:'12:00',breakMin:0});
  col.shifts=[{employeeId:person.id,date:day,scheduleId:'early-night'},{employeeId:'other-person',date:tomorrow,scheduleId:'late-morning'}];
  assert.equal(c.covered('branch',tomorrow),true);a.coverage=c.coverPlan(a);
  assert.deepEqual([...c.leaveCoverDays(a)].map(x=>x.day),[tomorrow]);await c.decide(a.id,'approved');assert.equal(a.status,'pending');
  // The employee is back from leave: a separate shift the next morning can cover their former overnight hours.
  col.shifts.push({employeeId:person.id,date:tomorrow,scheduleId:'morning'});a.coverage=c.coverPlan(a);
  assert.equal(c.coverState(a).ready,true);await c.decide(a.id,'approved');assert.equal(a.status,'approved');
});
