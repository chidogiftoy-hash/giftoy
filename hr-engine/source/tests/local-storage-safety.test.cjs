const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const code = fs.readFileSync('dist/original-01.js', 'utf8');
const overlap = code.slice(code.indexOf('function appOverlap('), code.indexOf('\nfunction hourlyRate(', code.indexOf('function appOverlap(')));
const storage = code.slice(code.indexOf('async function dbSet('), code.indexOf('async function audit(', code.indexOf('async function dbSet(')));
function setup(){
  let mode='ok';const data={};
  const c={console, JSON, Object, Array, Set, String, Number, Error,
    DB:null, IDX_VER:0, S:{}, COLS:['employees','chats','chatmsg'],
    col:{employees:[{id:'a',name:'initial'}],chats:[{id:'c',status:'archived',pics:['photo']}],chatmsg:[{chatId:'c',pic:'photo'}]},
    APP_TYPES:{paid:{},sick:{},overtime:{hours:true},cert:{single:true}},
    localStorage:{setItem(k,v){if(mode==='blocked'||(mode==='quota'&&k==='ghr-mem'))throw Error('storage error');data[k]=v},getItem(k){return data[k]??null},removeItem(k){delete data[k]}},
    render(){},toast(){},addEventListener(){},document:{addEventListener(){}},setTimeout,clearTimeout};
  c.setMode=v=>mode=v;vm.createContext(c);vm.runInContext(overlap+'\n'+storage,c);return c;
}
(async()=>{
 const c=setup();await c.dbSet('employees','a',{name:'saved'});assert.equal(c.col.employees[0].name,'saved');
 const saved=c.localStorage.getItem('ghr-mem');c.setMode('quota');
 await assert.rejects(c.dbSet('employees','a',{name:'lost'}),/persist-failed/);assert.equal(c.col.employees[0].name,'saved');assert.equal(c.localStorage.getItem('ghr-mem'),saved);
 assert.equal(c.col.chats[0].pics[0],'photo');assert.equal(c.col.chatmsg[0].pic,'photo');
 await assert.rejects(c.dbDel('employees','a'),/persist-failed/);assert.equal(c.col.employees.length,1);
 c.setMode('ok');await c.dbSet('employees','b',{name:'retry'});assert.equal(c.col.employees.length,2);
 const blocked=setup();blocked.setMode('blocked');await assert.rejects(blocked.dbSet('employees','a',{name:'lost'}),/persist-failed/);assert.equal(blocked.col.employees[0].name,'initial');
 blocked.setMode('ok');await blocked.dbSet('employees','a',{name:'retry'});assert.equal(blocked.col.employees[0].name,'retry');
 c.col.applications=[{id:'s',employeeId:'a',type:'sick',status:'approved',from:'2026-12-03',to:'2026-12-04'},{id:'p',employeeId:'a',type:'paid',status:'proposed',from:'2026-12-10',to:'2026-12-11'},{id:'x',employeeId:'a',type:'overtime',status:'approved',from:'2026-12-20',to:'2026-12-20'},{id:'z',employeeId:'a',type:'cert',status:'pending',from:'2026-12-21',to:'2026-12-21'}];
 assert.equal(c.appOverlap('a','paid','2026-12-04','2026-12-05',null).id,'s');
 assert.equal(c.appOverlap('a','sick','2026-12-10','2026-12-10',null).id,'p');
 assert.equal(c.appOverlap('a','paid','2026-12-10','2026-12-10','p'),null);
 assert.equal(c.appOverlap('a','paid','2026-12-20','2026-12-21',null),null);
 assert.equal(c.appOverlap('a','overtime','2026-12-03','2026-12-03',null),null);
 assert.equal(c.appOverlap('a','cert','2026-12-03','2026-12-03',null),null);
 console.log('PASS: storage failures roll back writes/deletes without losing archived photos; retry succeeds; conflicting full-day leave is blocked');
})().catch(e=>{console.error(e);process.exitCode=1});
