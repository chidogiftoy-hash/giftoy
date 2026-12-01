const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {webcrypto} = require('node:crypto');
const read = name => fs.readFileSync('dist/' + name, 'utf8');
const section = (file, start, end) => {
  const source=read(file),a=source.indexOf(start),b=source.indexOf(end,a+start.length);
  assert.ok(a>=0&&b>a,'required source section');
  return source.slice(a,b);
};

test('credential migration preserves account IDs, history and valid passwords, with different salts for identical passwords',async()=>{
  const ctx=vm.createContext({crypto:webcrypto,TextEncoder,Uint8Array});
  vm.runInContext(read('local-credentials.js'),ctx);
  const auth=ctx.HRLocalCredentials,doc={users:[{id:'A',password:'synthetic-test'},{id:'B',password:'synthetic-test'}],registrations:[{password:'sample-pending'}],archive:[{id:1}]};
  assert.ok(await auth.prepareWorkspace(doc));assert.ok(await auth.matches(doc.users[0],'synthetic-test'));
  assert.equal(await auth.matches(doc.users[0],'incorrect-sample'),false);
  assert.notEqual(doc.users[0].passwordHash,doc.users[1].passwordHash);
  assert.equal(JSON.stringify(doc).includes('synthetic-test'),false);assert.equal('password' in doc.registrations[0],false);
  assert.equal(await auth.prepareWorkspace(doc),false);assert.deepEqual(doc.archive,[{id:1}]);
});
test('local updates preserve other tabs and unknown collections, and reject a stale edit of the same row',async()=>{
  const source=section('original-01.js','async function writeLocalRow(', 'async function audit(');
  const initial={employees:[{id:'a',v:1},{id:'b',v:2}],archive:['preserve']};
  let stored=JSON.stringify(initial);
  const c=vm.createContext({S:{ready:true,_lastLocal:stored},COLS:['employees'],col:structuredClone(initial),IDX_VER:0,localStorage:{getItem:()=>stored,setItem:(key,v)=>stored=v},render(){},toast(){}});
  vm.runInContext(source,c);
  const changed=JSON.parse(stored);changed.employees[1].v=8;stored=JSON.stringify(changed);
  await c.writeLocalRow('employees','a',{id:'a',v:3});
  assert.deepEqual(JSON.parse(stored),{employees:[{id:'a',v:3},{id:'b',v:8}],archive:['preserve']});
  await assert.rejects(c.writeLocalRow('employees','b',{id:'b',v:6}),/persist-failed/);
  assert.equal(JSON.parse(stored).employees[1].v,8);
});
test('a manager has the profile management entry, an employee and a read-only preview do not',()=>{
  const c=vm.createContext({S:{me:{},emp:{},workspace:'personal'},canManage:()=>true,render(){},profileView:()=>'<section/>',I:()=>'',document:{createElement:()=>({}),head:{appendChild(){}}}});
  c.window=c;vm.runInContext(read('management-entry.js'),c);assert.match(c.profileView(),/hrEnterManagement/);
  c.S.viewAs='e';assert.doesNotMatch(c.profileView(),/hrEnterManagement/);
  c.S.viewAs=null;c.canManage=()=>false;assert.doesNotMatch(c.profileView(),/hrEnterManagement/);
});
test('logout from a read-only employee view ends the real account and removes temporary screen state',()=>{
  const keyStore=()=>{const m=new Map();return {setItem:(k,v)=>m.set(k,v),getItem:k=>m.get(k)||null,removeItem:k=>m.delete(k)}};
  const local=keyStore(),session=keyStore(),listeners={},c=vm.createContext({S:{me:{id:'shown'},viewAs:'employee',_vaBack:{me:{id:'admin'}},workspace:'personal',_geo:{},_dlKey:'sample',modal:'open'},localStorage:local,sessionStorage:session,location:{href:'/',replace(){}},document:{querySelector:()=>null,addEventListener(){}},logout(){c.S.me=null},setInterval(){},addEventListener:(k,f)=>listeners[k]=f});
  c.window=c;local.setItem('ghr-sess',JSON.stringify({uid:'admin'}));session.setItem('ghr-sess','old');
  vm.runInContext(read('session-lifecycle.js'),c);c.logout();assert.equal(JSON.parse(local.getItem('ghr-logout-event')).uid,'admin');
  assert.equal(local.getItem('ghr-sess'),null);assert.equal(session.getItem('ghr-sess'),null);assert.equal(c.S.modal,null);assert.equal(c.S._dlKey,null);
});

function gate(mode,point){
  const unit={id:'target',lat:41,lng:42,radius:100,geoMode:mode},person={id:'employee',unitId:'home',managerId:'manager'};
  const calls=[],S={me:{id:'user'},emp:person,_ciUnit:'target'};
  let opened;
  const c=vm.createContext({S,HRWorktime:require('../dist/worktime.js'),GEO_MODES:{off:{},warn:{},strict:{}},byId:()=>unit,dist:()=>80,attOpen:()=>opened,empOf:()=>({id:'manager'}),empName:()=>'Sample',unitName:()=>'Sample branch',esc:v=>v,toast(){},geoFail:m=>calls.push('denied'),notifyM:async()=>calls.push('notified'),_ciReal:async()=>{calls.push(S._checkLocation);opened={employeeId:person.id,unitId:'target'}}});
  c.window=c;
  vm.runInContext(section('original-02.js','function validGeoPoint(','getPos=function(force=false)'),c);
  c.getPos=async()=>{calls.push('gps');return point};
  vm.runInContext(section('original-02.js','{\n  const start=window._ciReal;let pending=false;', 'function geoFail('),c);
  return {c,calls};
}
test('strict geofencing refuses denied and inconclusive GPS and accepts a precise point once',async()=>{
  for(const p of [null,{acc:35}]){const {c,calls}=gate('strict',p);await c._ciReal();assert.deepEqual(calls,['gps','denied'])}
  const {c,calls}=gate('strict',{acc:5});await Promise.all([c._ciReal(),c._ciReal()]);assert.equal(calls.length,2);
  assert.equal(calls[1].inOffice,true);assert.equal(calls[1].unitId,'target');
});
test('warning mode records missing GPS and alerts the manager, disabled mode never prompts',async()=>{
  const warn=gate('warn',null);await warn.c._ciReal();assert.equal(warn.calls[1].inOffice,null);assert.equal(warn.calls.at(-1),'notified');
  const off=gate('off',null);await off.c._ciReal();assert.equal(off.calls.length,1);assert.equal(off.calls[0].mode,'off');
});
test('control board uses the recorded branch and keeps a night shift active across midnight',()=>{
  const col={attendance:[{employeeId:'e',date:'2026-11-17',in:'2026-11-17T21:00:00+04:00',unitId:'other'}],applications:[]};
  const c=vm.createContext({col,todayISO:()=>'2026-11-18',addDays:()=>'2026-11-17',shiftAt:(id,d)=>d==='2026-11-17'?{unitId:'other',scheduleId:'night'}:null,byId:()=>({start:'21:00',end:'04:00'}),brUsed:()=>0,brOpen:()=>false,lateMin:()=>0,lateGrace:()=>5,hhmm:()=>'',fmt:v=>v,APP_TYPES:{absence:{l:'absence'},alt:{l:'rest'}}});
  vm.runInContext(section('original-02.js','function bdPresence(', '/* Control board navigation'),c);
  const e={id:'e',unitId:'home'};assert.equal(c.bdPresence(e,'2026-11-18').unit,'other');assert.equal(c.bdStatus(e,'2026-11-18').g,'work');
  col.attendance=[];col.applications=[{employeeId:'e',type:'absence',status:'approved',from:'2026-11-18'}];assert.equal(c.bdStatus(e,'2026-11-18').g,'absent');
  col.applications[0].type='alt';assert.equal(c.bdStatus(e,'2026-11-18').g,'rest');
});
test('direction links prefer destination, OpenStreetMap pins are parsed and only supported short-link hosts are offered',()=>{
  const c=vm.createContext({URL,S:{},parseGeo(){},geoEdit(){},geoClear(){},geoSave(){}});c.window=c;vm.runInContext(read('geo-coordinate-fixes.js'),c);
  const {parseCoordinates,shortMapLink}=c.__HR_GEO_COORD_FIXES;
  for(const v of ['https://maps.apple.com/?saddr=0,0&daddr=41,42','https://www.openstreetmap.org/?mlon=42&mlat=41','https://www.openstreetmap.org/#map=16/41/42','geo:0,0?q=41,42'])assert.deepEqual({...parseCoordinates(v)},{lat:41,lng:42});
  assert.equal(shortMapLink('https://maps.app.goo.gl/Sample'), 'https://maps.app.goo.gl/Sample');
  assert.equal(shortMapLink('https://example.org/Sample'),'');
});
test('regular Excel columns keep long text readable and official sign-off has a date area',()=>{
 const c=vm.createContext({TextEncoder,Uint8Array,Uint32Array,DataView});c.window=c;vm.runInContext(read('dossier-xlsx.js'),c);
 const rows=[['X','სათაური'],['A','this is a fairly long sample field that needs a wider column']];const xml=Buffer.from(c.dossierWorkbookBytes([{name:'Sample',rows}])).toString('utf8');
 assert.match(xml,/min="2" max="2" width="52"/);assert.match(xml,/fitToPage="1"/);
});

test('management home shows the same three-person branch count as the board and its tile opens that filter',()=>{
 const c=vm.createContext({S:{mgUnit:'branch-B',_bdQ:'old'},todayISO:()=>'2026-11-18',go:v=>c.page=v,
   isAdmin:()=>true,col:{employees:[1,2,3].map(id=>({id,status:'active',unitId:'branch-A'}))},
   bdPresence:()=>({unit:'branch-B',last:{}}),bdStatus:()=>({g:'work'}),
   BG:['work','brk','wait','rest','late','absent','done','extra','leave','sick','trip','decret'].map(g=>[g,g,'','',''])});
 c.BGM=Object.fromEntries(c.BG.map(row=>[row[0],row]));
 vm.runInContext(section('original-02.js','const bdAway=', 'function boardView()'),c);
 vm.runInContext(section('original-03.js','function openTodayBoard(', '{const _h=homeView;homeView=function()'),c);
 assert.match(c.mgHomeDash(),/3\+ კადრი დღეში<\/span><b class="num">1 ობიექტი/);
 c.openTodayBoard('u3');assert.equal(c.S._bdU,'branch-B');assert.equal(c.S._bdG,'u3');assert.equal(c.S._bdQ,'');assert.equal(c.page,'board');
});

test('management clock updates only changed counters in the displayed branch and keeps the page mounted',()=>{
  const stats={work:0,late:0},counter=(initial)=>({value:initial,writes:0,get textContent(){return this.value},set textContent(v){this.writes++;this.value=v}});
  const counts={work:counter('3'),late:counter('0')},units=counter('1 ობიექტი');
  const tiles=Object.keys(stats).map(key=>({dataset:{homeGroup:key},querySelector:()=>counts[key],classList:{
    contains:c=>key==='late'&&c==='mgh-t',toggle:(_,active)=>{stats[key]=active}
  }}));
  const day='2026-11-19',screen={dataset:{day},querySelectorAll:()=>tiles,querySelector:()=>units};
  let renders=0,shifts=['work','work','work'];
  const c=vm.createContext({document:{querySelector:()=>screen},S:{mgUnit:'B'},todayISO:()=>day,
    isAdmin:()=>true,col:{employees:[{id:'e',status:'active'}]},render:()=>renders++,
    bdRows:()=>[...shifts.map(g=>({unit:'B',g,counted:true})),{unit:'A',g:'work',counted:true}],
    countsForDay:row=>row.counted&&row.g!=='rest'});
  vm.runInContext(section('original-03.js','function managementCounts(', 'function mgHomeDash()'),c);
  c.refreshManagementHome();assert.equal(counts.work.writes+counts.late.writes+units.writes,0);
  shifts=['work','late','rest'];c.refreshManagementHome();
  assert.equal(counts.work.value,'1');assert.equal(counts.late.value,'1');assert.equal(stats.late,true);
  assert.equal(units.value,'0 ობიექტი');assert.equal(renders,0);
  screen.dataset.day='2026-11-18';c.refreshManagementHome();assert.equal(renders,1);
});
