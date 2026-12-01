const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {setup,section}=require('./worktime-fixture.cjs');

function payroll(){
  const f=setup(),{c,col,person,calls}=f,fields={};
  Object.assign(person,{salary:1680,payType:'hourly',hourlyRate:10,pensionPayer:false,taxType:'none'});
  Object.assign(col,{settings:[{id:'main',overtimeRate:1.5,incomeTax:20,pensionRate:2}],payroll:[],audit:[],swaps:[]});
  let stored;
  const state={me:{id:'admin-account'},emp:{id:'admin'},workspace:'admin',ready:true};
  Object.assign(c,{S:state,DB:null,COLS:Object.keys(col),IDX_VER:0,window:c,localStorage:{getItem:()=>stored,setItem:(_,next)=>{stored=next;}},
    settings:()=>col.settings[0],isAdmin:()=>true,empSalary:e=>e.salary||0,hourlyRate:e=>e.hourlyRate||0,workDaysInMonth:()=>20,
    pensRate:()=>2,taxRate:()=>20,uid:()=>String(col.audit.length+1),empName:e=>e.id,esc:String,field:()=>'',inp:()=>'',money:String,
    val:id=>fields[id],$:s=>Object.hasOwn(fields,s.slice(1)),openModal:h=>{state.modal=h;},closeModal:()=>{state.modal=null;},render(){}});
  vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../dist/workspace-transaction.js'),'utf8'),c);
  section(c,'original-02.js','function calcRow(e,m,prev){','async function approveSheet(');
  section(c,'original-02.js','function rowModal(m,eid){','EXTRA_VIEWS.payroll=');
  section(c,'source-payroll-fixes.js','rowSync=function(){','/* Restore paid-swap inputs');
  return {...f,fields,setStore:rows=>{stored=JSON.stringify(rows);},stored:()=>JSON.parse(stored)};
}
test('attendance carries all approved overtime, the payroll rate applies only to cash, and exports keep all hours',()=>{
  const {c,col,person}=payroll();
  for(const [id,hours,comp] of [['replacement',8,'rest'],['paid',2,'money'],['legacy',1,undefined]]){
    col.applications.push({id,employeeId:person.id,type:'overtime',from:'2026-11-12',hours,comp,status:'approved'});
  }
  const t=c.tsRow(person,'2026-11'),row=c.calcRow(person,'2026-11',null);
  assert.deepEqual([t.ot,t.otCash,t.otRest,row.otHours,row.otRestHours,row.otPay],[11,3,8,3,8,45]);
  col.applications=col.applications.filter(a=>a.comp==='rest');assert.equal(c.calcRow(person,'2026-11',null).otPay,0);
  col.payroll=[{id:'2026-11',status:'approved',rows:{[person.id]:row}}];
  Object.assign(c,{list:k=>col[k],round:c.r2});section(c,'report-builder.js','function monthRange(m){','function inspectionHourGroups(');
  const month=[{from:'2026-11-01',to:'2026-11-30'}];
  assert.equal(c.overtimeForMonth(person,'2026-11',month),11);
  col.payroll[0].rows[person.id]={otHours:9,otPay:135};
  assert.equal(c.overtimeForMonth(person,'2026-11',month),9);
});
test('a draft editor checks the actual stored approval, reviewed revision and employee row, and merges unrelated edits',async()=>{
  const {c,col,person,fields,setStore,stored}=payroll(),month='2026-11';
  const sh={id:month,month,status:'draft',builtAt:'original',rows:{employee:{base:100,otHours:1,otPay:15,otRestHours:8,dedItems:[],pension:false,taxFree:true},other:{base:90}}};
  col.payroll=[sh];setStore(col);c.rowModal(month,person.id);fields.pr4='140';
  const changed=JSON.parse(JSON.stringify(col));changed.payroll[0].status='approved';setStore(changed);
  await c.saveRow();assert.equal(stored().payroll[0].rows.employee.base,100);assert.ok(c.S._rowEdit);
  changed.payroll[0].status='draft';changed.payroll[0].rows.employee.editRevision=1;setStore(changed);
  await c.saveRow();assert.equal(stored().payroll[0].rows.employee.base,100);
  delete changed.payroll[0].rows.employee.editRevision;changed.payroll[0].builtAt='rebuilt';setStore(changed);
  await c.saveRow();assert.equal(stored().payroll[0].rows.employee.base,100);
  changed.payroll[0].builtAt='original';changed.payroll[0].rows.other.base=250;setStore(changed);
  await c.saveRow();const result=stored().payroll[0];
  assert.equal(result.rows.other.base,250);assert.equal(result.rows.employee.base,140);assert.equal(result.rows.employee.otRestHours,8);
  assert.equal(result.rows.employee.editRevision,1);assert.equal(c.S._rowEdit,null);
});
test('approved rows and read-only previews cannot open editing and a changed account cannot write from an old form',async()=>{
  const {c,col,fields,setStore,stored}=payroll(),m='2026-11';col.payroll=[{id:m,status:'approved',rows:{employee:{base:80,dedItems:[]}}}];
  setStore(col);c.rowModal(m,'employee');assert.equal(c.S._rowEdit,undefined);
  col.payroll[0].status='draft';setStore(col);c.S.viewAs='employee';c.rowModal(m,'employee');assert.equal(c.S._rowEdit,undefined);
  c.S.viewAs=null;c.rowModal(m,'employee');fields.pr4='500';c.S.me={id:'someone-else'};
  await c.saveRow();assert.equal(stored().payroll[0].rows.employee.base,80);
});
test('a historical draft follows employment intervals, excludes rehire gaps, and preserves a stored approved sheet',async()=>{
  const {c,col,setStore,stored}=payroll();
  const emp=(id,status,hireDate,extra={})=>({id,status,hireDate,salary:1000,payType:'fixed',pensionPayer:false,taxType:'none',...extra});
  col.employees=[emp('november','active','2026-11-01'),emp('former','terminated','2026-01-01',{terminatedAt:'2026-11-15'}),
    emp('rehired','active','2026-12-01',{employmentPeriods:[{from:'2026-02-01',to:'2026-10-31'},{from:'2026-12-01',to:null}]}),
    emp('gap','active','2026-12-01',{employmentPeriods:[{from:'2026-02-01',to:'2026-09-30'},{from:'2026-12-01',to:null}]})];
  setStore(col);await c.buildSheet('2026-10');const built=stored();
  assert.deepEqual(Object.keys(built.payroll[0].rows).sort(),['former','rehired']);assert.equal(built.audit.length,1);
  built.payroll[0].status='approved';built.payroll[0].rows.former.base=1234;setStore(built);
  await c.buildSheet('2026-10');assert.equal(stored().payroll[0].rows.former.base,1234);assert.equal(stored().audit.length,1);
});
test('the connected provider checks the saved document inside its transaction before accepting a row edit',async()=>{
  const {c,col,fields}=payroll(),month='2026-11';
  col.payroll=[{id:month,status:'draft',builtAt:'first',rows:{employee:{base:80,otHours:0,dedItems:[]}}}];
  const remote=JSON.parse(JSON.stringify(col)),writes=[];
  c.DB={collection:name=>({doc:id=>({name,id})}),runTransaction:async fn=>fn({
    get:async({name,id})=>({data:()=>{const row=remote[name].find(e=>e.id===id);if(!row)return undefined;const {id:unused,...body}=row;return body;}}),
    set:(ref,body)=>{writes.push(ref);Object.assign(remote[ref.name].find(r=>r.id===ref.id),body);}
  })};
  c.rowModal(month,'employee');fields.pr4='90';remote.payroll[0].status='approved';
  await c.saveRow();assert.equal(writes.length,0);assert.equal(remote.payroll[0].rows.employee.base,80);
  remote.payroll[0].status='draft';await c.saveRow();assert.equal(writes.length,1);assert.equal(remote.payroll[0].rows.employee.base,90);
});
test('the current payslip identifies a full-month estimate, a working sheet and an approved sheet',()=>{
  const {c,person}=payroll(),m='2026-11',D={ts:{worked:8},row:{base:2200,gross:2200},sheet:null,final:false};
  Object.assign(c,{PC:{detail:()=>D},R2:c.r2,psAdv:()=>0,cMon:()=>m,psM2:String,dr:(_,color,label,sub,val)=>label+' '+val,svg:()=>'',psGrossLines:()=>''});
  section(c,'source-payroll-fixes.js','function psSim(e,m){','function dr(');
  section(c,'source-payroll-fixes.js','function psCurDetails(d){','function psBtns(');
  function card(){return c.psCurDetails(c.psSim(person,m));}
  assert.match(card(),/სრული თვის სავარაუდო დარიცხვა 2200/);
  D.sheet={status:'draft',rows:{employee:D.row}};assert.match(card(),/სამუშაო უწყისში დარიცხული 2200/);
  D.sheet.status='approved';D.final=true;assert.match(card(),/დამტკიცებულ უწყისში დარიცხული 2200/);
  delete D.sheet.rows.employee;assert.match(card(),/სრული თვის სავარაუდო დარიცხვა 2200/);
});
test('a timesheet surfaces actual work during an approved absence once per Tbilisi day while preserving the calculated hours',()=>{
  const {c,col,person,day}=payroll(), m='2026-11';
  const attendance=(from,to,extra={})=>({employeeId:person.id,date:from.slice(0,10),in:from+'+04:00',out:to+'+04:00',breaks:[],...extra});
  col.applications.push({employeeId:person.id,from:day,to:day,status:'approved',type:'paid'});
  col.attendance.push(attendance(day+'T09:00',day+'T12:00'),attendance(day+'T09:05',day+'T11:00',{kind:'extra'}));
  const row=c.tsRow(person,m);assert.equal(row.worked,0);assert.equal(row.leave,1);assert.deepEqual([...row.leaveConflictDates],[day]);
  Object.assign(c,{isMgr:()=>true,myTeam:()=>[person],table:(_,rows)=>rows.join(''),sheetOf:()=>({rows:{employee:{gross:123}}})});
  c.S.month=m;section(c,'original-01.js','function timesheetView(){','async function approveTs(');
  assert.match(c.timesheetView(),/შესამოწმებელია · დასწრება ემთხვევა დამტკიცებულ არყოფნას · 2026-11-18/);
  col.applications[0].status='pending';assert.doesNotMatch(c.timesheetView(),/დასწრება ემთხვევა/);assert.equal(c.tsRow(person,m).worked,3);
  col.applications[0].status='approved';
  col.attendance=[attendance(day+'T09:00',day+'T12:00',{simulation:true}),
    attendance(day+'T09:00',day+'T12:00',{breaks:[{from:day+'T09:00+04:00',to:day+'T12:00+04:00'}]})];
  assert.doesNotMatch(c.timesheetView(),/დასწრება ემთხვევა/);
  col.attendance=[attendance('2026-11-17T23:00',day+'T01:00')];const night=c.tsRow(person,m);
  assert.deepEqual([...night.leaveConflictDates],[day]);assert.equal(night.worked,2);
  col.attendance=[attendance('2026-11-17T23:00',day+'T00:00')];assert.doesNotMatch(c.timesheetView(),/დასწრება ემთხვევა/);
});
