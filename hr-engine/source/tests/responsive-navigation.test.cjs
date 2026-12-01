const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = name => fs.readFileSync(`dist/${name}`, 'utf8');
function line(text, start) {
  const value = text.split('\n').find(row => row.startsWith(start));
  assert.ok(value, `missing source: ${start}`);
  return value;
}

test('remembered login, tab-only login, expiry and failed login', async () => {
  const auth=source('original-02.js');
  const storage=()=>{const map=new Map();return {setItem:(k,v)=>map.set(k,v),getItem:k=>map.get(k)??null,removeItem:k=>map.delete(k)}};
  const localStorage=storage(),sessionStorage=storage(),S={remember:false,me:null};
  let success=true;
  const ctx=vm.createContext({localStorage,sessionStorage,S,Date,render(){},async doLogin(){if(success)S.me={id:'sample'}}});
  vm.runInContext(auth.slice(auth.indexOf('const SESS_H='),auth.indexOf('{const _r=render;render=function(){if(S.ready&&!S.me&&!S._sessTried')),ctx);
  localStorage.setItem('ghr-u','legacy');
  await ctx.doLogin();assert.equal(localStorage.getItem('ghr-sess'),null);
  assert.equal(ctx.sessGet().uid,'sample');assert.equal(localStorage.getItem('ghr-u'),null);
  S.me=null;S.remember=true;await ctx.doLogin();
  assert.equal(sessionStorage.getItem('ghr-sess'),null);assert.ok(JSON.parse(localStorage.getItem('ghr-sess')).exp>Date.now());
  localStorage.setItem('ghr-sess',JSON.stringify({uid:'sample',exp:Date.now()-1}));assert.equal(ctx.sessGet(),null);
  S.me=null;success=false;await ctx.doLogin();assert.equal(ctx.sessGet(),null);
  const other={uid:'other-account',exp:Date.now()+360000};
  localStorage.setItem('ghr-sess',JSON.stringify(other));
  S.remember=false;ctx.sessSet({id:'temporary'});assert.equal(ctx.sessGet().uid,'temporary');
  assert.equal(JSON.parse(localStorage.getItem('ghr-sess')).uid,'other-account');
  sessionStorage.setItem('ghr-sess',JSON.stringify({uid:'temporary',exp:0}));
  assert.equal(ctx.sessGet(),null);assert.equal(ctx.sessGet(),null);
  ctx.sessSet({id:'temporary'});assert.equal(ctx.sessGet().uid,'temporary');
});
test('page and workspace changes reset both browser scroll roots', () => {
  const ui = source('original-01.js');
  const spaces = source('original-03.js');
  const context = vm.createContext({
    S: { view: 'home', workspace: 'personal' },
    document: { documentElement: { scrollTop: 250 }, body: { scrollTop: 250 } },
    window: { scrollTo() {} },
    render() {}, canManage() { return true; }, saveWS() {}, applyWS() {}, wsResetView() {}, toast() {},
  });
  vm.runInContext([
    line(ui, 'function resetPageScroll('), line(ui, 'function go('),
    line(spaces, 'function setMgUnit('), line(spaces, 'function selectWorkspace('),
    line(spaces, 'function enterAdmin('), line(spaces, 'function exitAdmin('),
  ].join('\n'), context);
  const check = () => {
    assert.equal(context.document.body.scrollTop, 0);
    assert.equal(context.document.documentElement.scrollTop, 0);
    context.document.body.scrollTop = context.document.documentElement.scrollTop = 250;
  };
  context.go('requests'); check();
  context.enterAdmin(); assert.equal(context.S.workspace, 'admin'); check();
  context.exitAdmin(); assert.equal(context.S.workspace, 'personal'); check();
  context.enterAdmin();context.S.mgUnit='branch';context.S.calUnit='branch';
  vm.runInContext(line(spaces,'{const _go=go;go=function(v,p){if(v==='),context);
  context.go('profile');assert.equal(context.S.view,'profile');assert.equal(context.S.workspace,'personal');
  assert.equal(context.S.mgUnit,'');assert.equal(context.S.calUnit,'');check();
});

test('password visibility control exposes the current action', () => {
  const ui = source('original-01.js');
  const input = { type: 'password' };
  const button = { textContent: '', setAttribute(name, value) { this[name] = value; } };
  const context = vm.createContext({ document: { getElementById(id) { return id === 'lp' ? input : button; } } });
  vm.runInContext(line(ui, 'function togglePw('), context);
  context.togglePw(); assert.equal(input.type, 'text'); assert.equal(button['aria-label'], 'პაროლის დამალვა');
  context.togglePw(); assert.equal(input.type, 'password'); assert.equal(button['aria-label'], 'პაროლის ჩვენება');
});

test('personal search opens the selected shift week or attendance month and rechecks record visibility',()=>{
  const shift={id:'shift-a',employeeId:'a',date:'2026-10-22',scheduleId:'day'};
  const attendance={id:'att-a',employeeId:'a',date:'2026-08-07'};
  const ctx={S:{me:{id:'ua'},emp:{id:'a',unitId:'own'},workspace:'personal',tab:{work:'calendar',sch:'types'}},
    col:{shifts:[shift],attendance:[attendance],schedules:[{id:'day',start:'09:00',end:'18:00'}]},V3NAV:()=>[],
    EXTRA_VIEWS:{},V3MAP:{},V3TITLE:{},ICONS:{search:''},render(){},esc:String,
    document:{createElement:()=>({}),head:{appendChild(){}}}};
  ctx.window=ctx;ctx.byId=(table,id)=>ctx.col[table].find(row=>row.id===id);
  vm.createContext(ctx);
  const core=source('original-01.js'),routes=source('original-02.js');
  vm.runInContext([
    line(core,'const pad='),line(core,'const iso='),line(core,'function weekStart('),line(core,'function go('),
    line(routes,'const V3ALIAS='),line(routes,'{const _go=go;go=function(view,param){const al='),
    'function resetPageScroll(){}'
  ].join('\n'),ctx);
  vm.runInContext(source('employee-search.js'),ctx);ctx.EXTRA_VIEWS.selfsearch();
  const pick=id=>ctx.S._personalResults.findIndex(row=>row.param===id);
  const shiftIndex=pick(shift.id),attIndex=pick(attendance.id);
  assert.ok(shiftIndex>=0&&attIndex>=0);
  ctx.hrSearchOpen(shiftIndex);
  assert.equal(ctx.S.view,'work');assert.equal(ctx.S.tab.work,'schedules');assert.equal(ctx.S.tab.sch,'');
  assert.equal(ctx.S.week,'2026-10-19');assert.equal(ctx.S.schedUnit,'own');
  ctx.hrSearchOpen(attIndex);assert.equal(ctx.S.tab.work,'timesheet');assert.equal(ctx.S.month,'2026-08');
  ctx.S.view='selfsearch';shift.employeeId='different';ctx.hrSearchOpen(shiftIndex);assert.equal(ctx.S.view,'selfsearch');
});
