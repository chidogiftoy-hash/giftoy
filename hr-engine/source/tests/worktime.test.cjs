const test=require('node:test'),assert=require('node:assert/strict');
const {work,setup,section}=require('./worktime-fixture.cjs');
const stamp=(day,clock)=>day+'T'+clock+':00+04:00';
test('an empty roster, a timed break and an unspecified break are distinct from continuous coverage',()=>{
  const {c,col,day}=setup();
  assert.equal(c.covered('branch',day),false);
  col.shifts=[{employeeId:'employee',unitId:'other',date:day,scheduleId:'morning'}];
  assert.equal(c.covered('branch',day),false);assert.equal(c.covered('other',day),true);
  const sc=col.schedules[0];sc.breakMin=30;sc.breakStart='10:00';
  assert.equal(c.plannedCoverage('other',day),'gap');
  delete sc.breakStart;assert.equal(c.plannedCoverage('other',day),'uncertain');
  sc.breakNote='შესვენება 10:00–10:30';assert.equal(c.plannedCoverage('other',day),'gap');
  col.employees.push({id:'second',unitId:'other',status:'active'});
  col.schedules.push({id:'relief',start:'10:00',end:'10:30',breakMin:0});
  col.shifts.push({employeeId:'second',date:day,scheduleId:'relief'});assert.equal(c.covered('other',day),true);
  col.applications.push({employeeId:'second',from:day,status:'approved',type:'paid'});assert.equal(c.covered('other',day),false);
});
test('yesterday’s overnight assignment contributes to today’s coverage and its proposed deletion is checked',()=>{
  const {c,col,day}=setup();col.schedules.push({id:'overnight',start:'22:00',end:'12:00',breakMin:0});
  col.shifts=[{employeeId:'employee',date:'2026-11-17',scheduleId:'overnight'}];
  assert.equal(c.covered('branch',day),true);
  assert.equal(c.covered('branch',day,[{employeeId:'employee',date:'2026-11-17',scheduleId:null}]),false);
});
test('device timezone changes neither the Tbilisi shift end nor an early extra session',()=>{
  const {c,col,day}=setup(),prior=process.env.TZ;
  col.shifts=[{employeeId:'employee',date:day,scheduleId:'night'}];
  try{for(const zone of ['UTC','America/New_York','Asia/Tbilisi']){
    process.env.TZ=zone;
    assert.equal(c.attAutoEnd({employeeId:'employee',date:day,in:day+'T16:31'}).toISOString(),'2026-11-18T21:30:00.000Z');
    assert.equal(c.attAutoEnd({employeeId:'employee',date:day,in:day+'T15:00',kind:'extra',plannedH:4}).toISOString(),'2026-11-18T12:30:00.000Z');
  }}finally{if(prior===undefined)delete process.env.TZ;else process.env.TZ=prior;}
});
test('diagnostics and clock-in classify the accuracy envelope using unrounded distance',async()=>{
  assert.equal(work.geofence(70,10,100),'inside');assert.equal(work.geofence(113,5,100),'outside');
  assert.equal(work.geofence(98,10,100),'uncertain');assert.equal(work.geofence(105,10,100),'uncertain');
  assert.equal(work.geofence(95.2,5,100),'uncertain');assert.equal(work.geofence(95,5,100),'inside');
  assert.equal(work.geofence(10,NaN,100),'unknown');
  const {c,col}=setup(),el={};col.units=[{id:'branch',name:'ობიექტი',lat:41,lng:42,radius:100}];
  Object.assign(c,{document:{getElementById:()=>el},getPos:async()=>({lat:41,lng:42,acc:10}),dist:()=>98,gmap:()=>'map',geoRadius:u=>u.radius,geoFenceState:work.geofence,esc:s=>s,hasPoint:()=>true});
  section(c,'original-02.js','async function geoTest(){','function geoEdit(');
  await c.geoTest();assert.match(el.innerHTML,/სიზუსტე საკმარისი არ არის/);assert.doesNotMatch(el.innerHTML,/რადიუსშია ✓/);
});
test('actual working time uses merged punches and breaks, accepts legacy punches, and excludes schedule-generated attendance',()=>{
  const {c,col,day,person}=setup();col.shifts=[{employeeId:person.id,date:day,scheduleId:'morning'}];
  const row={employeeId:person.id,date:day,in:stamp(day,'09:00'),out:stamp(day,'18:00'),breaks:[
    {from:stamp(day,'12:00'),to:stamp(day,'12:20')},{from:stamp(day,'12:10'),to:stamp(day,'12:30')}]};
  col.attendance=[row,{...row,in:stamp(day,'13:00'),breaks:[]},{...row,auto:'schedule',in:stamp(day,'07:00')},{...row,simulation:true,in:stamp(day,'06:00')}];
  assert.equal(c.tsRow(person,'2026-11').worked,8.5);
  col.attendance=[{...row,breaks:undefined}];assert.equal(c.tsRow(person,'2026-11').worked,9);
  col.attendance=[{...row,auto:'schedule'}];const ts=c.tsRow(person,'2026-11');assert.equal(ts.worked,0);assert.equal(ts.missed,1);
});
test('a legacy overnight punch is split at the Tbilisi month boundary',()=>{
  const {c,col,person}=setup();
  col.attendance=[{employeeId:person.id,date:'2026-10-31',in:'2026-10-31T23:00',out:'2026-11-01T02:00'}];
  assert.equal(c.tsRow(person,'2026-10').worked,1);assert.equal(c.tsRow(person,'2026-11').worked,2);
});
test('hourly payroll stores the factor used and presents matching gross components; old signed statements use stored amounts',()=>{
  const {c,col,person}=setup();Object.assign(person,{payType:'hourly',hourlyRate:12,benefits:[{type:'bonus',amount:5}]});
  Object.assign(c,{tsRow:()=>({worked:8.5,ot:2,unpaid:0,sick:0}),settings:()=>({overtimeRate:2}),workDaysInMonth:()=>22,empSalary:()=>0,hourlyRate:()=>0,finRow:r=>({...r,gross:r.base+r.bonus+r.otPay,net:r.base+r.bonus+r.otPay})});
  section(c,'original-02.js','function calcRow(e,m,prev){','function finRow(');
  const row=c.calcRow(person,'2026-11');assert.equal(row.base,102);assert.equal(row.otPay,48);assert.equal(row.overtimeFactor,2);assert.equal(row.gross,155);
  const ts=c.tsRow(),sheet={rows:{employee:row}},D={row,ts,sheet,final:true};Object.assign(c,{PC:{detail:()=>D},R2:c.r2,psAdv:()=>0,cMon:()=> '2026-11',psM2:String,dr:(ic,color,label,sub,val)=>[label,sub,val].join(' '),svg:()=>''});
  section(c,'source-payroll-fixes.js','function psSim(e,m){','function dr(');
  section(c,'source-payroll-fixes.js','function psGrossLines(d){','function psDetails(');
  c.settings=()=>({overtimeRate:3});
  let html=c.psGrossLines(c.psSim(person,'2026-11'));assert.match(html,/×2/);assert.doesNotMatch(html,/×3/);
  delete row.overtimeFactor;delete row.hourlyPayRate;html=c.psGrossLines(c.psSim(person,'2026-11'));assert.doesNotMatch(html,/კოეფიციენტი/);assert.match(html,/საათში 24/);assert.match(html,/48/);
});
