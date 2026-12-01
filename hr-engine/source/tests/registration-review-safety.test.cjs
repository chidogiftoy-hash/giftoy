const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function setup(){
 let fail=false, serial=0;const vals={'ra-unit':'u','ra-pos':'p','ra-mgr':'','ra-rate':'40','ra-hire':'2026-11-17','ra-ctype':'open','ra-cend':'','ra-sal':'1000','ra-prob':false,'rr-note':'declined for test'};
 const registration={id:'r1',firstName:'Test',lastName:'Applicant',pid:'11111111111',birthDate:'1999-01-01',password:'test-only',status:'pending'};
 const col={employees:[],users:[],registrations:[registration],audit:[],units:[{id:'u'}],positions:[{id:'p',unitId:'u'}]};const data={'ghr-mem':JSON.stringify(col)};const errorBox={textContent:'',scrollIntoView(){}};
 const c={console,Date,JSON,Object,Array,Set,String,Number,Error,DB:null,COLS:Object.keys(col),col,IDX_VER:0,S:{me:{id:'admin',role:'admin'},emp:{id:'admin'},workspace:'admin'},
  localStorage:{getItem:k=>data[k]??null,setItem(k,v){if(fail)throw Error('quota');data[k]=v}},
  loginView:()=>'',field:()=>'',brand:()=>'',esc:v=>String(v??''),settings:()=>({probationMonths:3}),val:id=>vals[id]??'',
  ICONS:{},I:()=>'',EXTRA_VIEWS:{},V3NAV:()=>[],isAdmin:()=>true,empOf:id=>col.employees.find(x=>x.id===id),byId:(k,id)=>col[k].find(x=>x.id===id),
  empName:()=> 'Admin',uid:()=>`generated-${++serial}`,addMonths:d=>d,toast:()=>{},render:()=>{},closeModal:()=>{},openModal:()=>{},audit:async()=>{throw Error('unexpected separate audit')},
  document:{getElementById:id=>id==='rg-err'?errorBox:null},globalThis:null};c.window=c;c.globalThis=c;c.fail=v=>fail=v;c.data=data;c.vals=vals;c.errorBox=errorBox;c.dbSet=async(k,id,d)=>{if(fail)throw Error('quota');col[k].push({id,...d})};vm.createContext(c);vm.runInContext(fs.readFileSync('dist/registration.js','utf8'),c);return c;
}
(async()=>{
 const c=setup(),before=c.data['ghr-mem'];c.fail(true);await c.regApprove('r1');
 assert.equal(c.col.employees.length,0);assert.equal(c.col.users.length,0);assert.equal(c.col.registrations[0].status,'pending');assert.equal(c.col.audit.length,0);assert.equal(c.data['ghr-mem'],before);
 c.fail(false);await c.regApprove('r1');assert.equal(c.col.employees.length,1);assert.equal(c.col.users.length,1);assert.equal(c.col.registrations[0].status,'approved');assert.equal(c.col.audit.length,1);assert.equal(c.col.users[0].employeeId,c.col.employees[0].id);assert(!('password' in c.col.registrations[0]));
 const reject=setup();reject.fail(true);await reject.regReject('r1');assert.equal(reject.col.registrations[0].status,'pending');assert.equal(reject.col.audit.length,0);reject.fail(false);await reject.regReject('r1');assert.equal(reject.col.registrations[0].status,'rejected');assert.equal(reject.col.audit.length,1);assert(!('password' in reject.col.registrations[0]));
 const stale=setup();const changed=JSON.parse(stale.data['ghr-mem']);changed.registrations[0].status='rejected';stale.data['ghr-mem']=JSON.stringify(changed);await stale.regApprove('r1');assert.equal(stale.col.employees.length,0);assert.equal(stale.col.registrations[0].status,'pending');
 const form=setup();form.S._reg={firstName:'Test',lastName:'Person',pid:'22222222222',birthDate:'1999-01-01',gender:'m',citizenship:'GE',phone:'---------',email:'demo@example.test',registeredAddress:'test',actualAddress:'test',emergencyName:'Test',emergencyRelation:'friend',emergencyPhone:'555123456',education:'test',iban:'GE00XX0000000000000000',pw:'test-only',pw2:'test-only',consent:true};await form.regSubmit();assert(form.errorBox.textContent.includes('ტელეფონის'));assert.equal(form.col.registrations.length,1);form.S._reg.phone='555123456';form.fail(true);await form.regSubmit();assert.equal(form.S.regMode,undefined);assert.equal(form.col.registrations.length,1);form.fail(false);await form.regSubmit();assert.equal(form.S.regMode,'done');assert.equal(form.col.registrations.length,2);
 console.log('PASS: registration approval and rejection commit together, storage failure and stale data leave no partial employee or account');
})().catch(e=>{console.error(e);process.exitCode=1});
