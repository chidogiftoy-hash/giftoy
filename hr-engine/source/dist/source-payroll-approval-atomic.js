/* Existing simulator DB-null approval/advance save only. No calculation,
 * payout, provider transaction, cross-tab lock or new role/pay policy. */
(()=>{'use strict';
 if(globalThis.__HR_SOURCE_PAYROLL_APPROVAL_ATOMIC_V1)return;
 const originalApprove=approveSheet,originalAdvance=advSave,confirm=(...a)=>askYes(...a),showToast=(...a)=>toast(...a);
 const clone=x=>JSON.parse(JSON.stringify(x));
 const text=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const sameRows=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&JSON.stringify(a.map(text).sort())===JSON.stringify(b.map(text).sort());
 const fail=code=>{throw Object.assign(new Error(code),{code});};
 const touched=['payroll','advances','audit','notifications'],reads=['employees','users','units','schedules','settings'];
 const fields=['av_a','av_p','av_e','av_u','av_d','av_n'],stateFields=['_advAll','_advMode','_advUnit','_advA','_advP','_advN','_advD','_advE'];
 const form=()=>({values:Object.fromEntries(fields.map(id=>[id,val(id)])),state:Object.fromEntries(stateFields.map(k=>[k,S[k]]))});
 const context=()=>text({emp:S.emp,me:S.me,viewAs:S.viewAs,workspace:S.workspace,_appCtx:S._appCtx,_swCtx:S._swCtx,_newAppQuiet:S._newAppQuiet,_noSms:S._noSms,_smsMute:S._smsMute,_imp:S._imp});
 const inflight=new Map();let advanceJob=null;
 function create(kind,month){return{kind,month,key:kind==='approve'?'payroll:'+month:'advance',employee:S.emp,account:S.me,context:context(),modal:S.modal,form:form(),formText:text(form()),elements:Object.fromEntries(fields.map(id=>[id,document.getElementById(id)])),before:Object.fromEntries([...touched,...reads].map(c=>[c,clone(col[c])])),state:{...S,emp:clone(S.emp),me:clone(S.me)},writes:[],effects:[]};}
 function current(j){
  if(DB||globalThis.__HR_STORAGE_BRIDGE||S.emp!==j.employee||S.me!==j.account||context()!==j.context)fail('payroll_action_context_changed');
  if(j.kind==='advance'&&(S.modal!==j.modal||text(form())!==j.formText||fields.some(id=>document.getElementById(id)!==j.elements[id])))fail('payroll_action_form_changed');
  for(const c of [...touched,...reads])if(!sameRows(j.before[c],col[c]))fail('payroll_action_source_changed');
 }
 function scope(j){
  const S=j.state,col=j.before,val=id=>j.form.values[id],$=selector=>j.elements[selector.slice(1)]||null;
  const byId=(c,id)=>{const arr=col[c]||[];for(let i=arr.length-1;i>=0;i--)if(arr[i].id===id)return arr[i];};
  const settings=()=>col.settings.find(s=>s.id==='main')||{paidDays:24,unpaidDays:15,adminDays:5,altDays:20,workWeek:40,overtimeRate:1.25,probationMonths:6,holidays:[],company:'CHIDO HR'};
const coName=()=>'CHIDO';
const empName=e=>e?e.firstName+' '+e.lastName:'—';
const empOf=id=>byId('employees',id);
const unitName=id=>{const u=byId('units',id);return u?(u.type==='org'?coName():u.name||'—'):'—'};
const activeEmps=()=>col.employees.filter(e=>e.status==='active').sort((a,b)=>unitName(a.unitId).localeCompare(unitName(b.unitId),'ka')||(a.lastName||'').localeCompare(b.lastName||'','ka')||(a.firstName||'').localeCompare(b.firstName||'','ka'));
function objSalary(uid){const u=byId('units',uid);return u&&+u.salary?+u.salary:0}
function empSalary(e){if(!e)return 0;return (+e.salary||0)||objSalary(e.unitId)||0}
function sheetOf(m){return byId('payroll',m)}
  const dbSet=async(c,id,value)=>{try{if(!touched.includes(c)||j.writes.some(w=>w.c===c&&w.id===id))fail('payroll_action_unexpected_write');const body=clone(value);delete body.id;j.writes.push({c,id,row:{id,...body},old:clone(byId(c,id)||null)});}catch(e){j.failure=e;throw e;}};
  const closeModal=()=>j.effects.push({kind:'close'}),toast=value=>j.effects.push({kind:'toast',value}),render=()=>j.effects.push({kind:'render'});
  const sendSms=async(_employee,_message,src)=>{if(src==='auto'||src==='swap')return null;fail('payroll_action_unexpected_sms');};
  const askYes=(question,callback)=>confirm(question,()=>launch(j,callback));
  async function approveSheet(m){const sh=sheetOf(m);if(!sh)return;askYes('დავამტკიცო '+m+' უწყისი? შემდეგ ცვლილება ვეღარ მოხდება.',async()=>{await dbSet('payroll',m,{...sh,status:'approved',approvedAt:new Date().toISOString(),approvedBy:S.emp.id});await audit('payroll.approve',m);for(const id of Object.keys(sh.rows))await notify(id,'ხელფასის უწყისი '+m+' დამტკიცდა — იხილე „ჩემი ხელფასი“','ok');toast('დამტკიცდა')})}
async function advSave(m){const all=!!S._advAll;const mode=S._advMode||'fix';const date=($('#av_d')?val('av_d'):S._advD)||todayISO();const note=($('#av_n')?val('av_n'):S._advN)||'';
  let targets=[];
  if(all){const unit=($('#av_u')?val('av_u'):S._advUnit)||'';targets=activeEmps().filter(e=>!unit||e.unitId===unit)}
  else {const e=empOf($('#av_e')?val('av_e'):S._advE);if(e)targets=[e]}
  if(!targets.length){toast('აირჩიე თანამშრომელი');return}
  const pct=+($('#av_p')?val('av_p'):S._advP)||0;const fix=+($('#av_a')?val('av_a'):S._advA)||0;
  if(mode==='pct'?pct<=0:fix<=0){toast(mode==='pct'?'მიუთითე პროცენტი':'მიუთითე თანხა');return}
  let n=0;const stamp=Date.now().toString(36);
  for(const e of targets){const amt=mode==='pct'?r2((empSalary(e)||0)*pct/100):fix;if(amt<=0)continue;
    const id='adv_'+m+'_'+e.id+'_'+stamp+'_'+n;
    await dbSet('advances',id,{id,employeeId:e.id,month:m,amount:r2(amt),date,note:note||(mode==='pct'?('ავანსი '+pct+'%'):''),pct:mode==='pct'?pct:null,by:S.emp.id,at:new Date().toISOString()});
    try{await notify(e.id,'ავანსი ჩაგერიცხა: '+money(amt)+' ('+PC.label(m)+') — გამოაკლდება თვის ხელფასს','info',{payslip:1})}catch(x){}
    n++}
  await audit('advance.give',(all?('ყველა · '+n+' თანამშრ.'):empName(targets[0]))+' · '+PC.label(m)+' · '+(mode==='pct'?pct+'%':money(fix)));
  S._advA=S._advP=S._advN=S._advD='';closeModal();toast(all?(n+' თანამშრომელს გაეცა ავანსი'):'ავანსი გაიცა');render()};

async function audit(action,detail){await dbSet('audit',uid(),{at:new Date().toISOString(),by:S.emp?S.emp.id:'',byName:empName(S.emp),action,detail})}
async function notify(employeeId,text,type,extra){await dbSet('notifications',uid(),{employeeId,text,type:type||'info',at:new Date().toISOString(),read:false,...(extra||{})})}
{const _n=notify;notify=async function(employeeId,text,type,extra){await _n(employeeId,text,type,extra);const s=settings();if(s.smsAuto&&employeeId&&!S._noSms)await sendSms(employeeId,text,'auto')}}
{const _n=notify;notify=async function(to,text,type,extra){extra=extra||{};if(S._newAppQuiet&&!extra.appId)return;if(!extra.appId&&!extra.swapId&&S._appCtx)extra={...extra,appId:S._appCtx};return _n(to,text,type,extra)}}
{const _n=notify;notify=async function(to,text,type,extra){extra=extra||{};if(S._swCtx&&!extra.swapId&&!extra.appId)extra={...extra,swapId:S._swCtx};return _n(to,text,type,extra)}}
{const _n=notify;notify=async function(to,text,type,extra){if(extra&&extra.cover&&S._appCtx){const a=byId('applications',S._appCtx);if(a&&['sick','decret'].includes(a.type))text=text.split(APP_TYPES[a.type].l).join(typeForMate(a.type))}return _n(to,text,type,extra)}}
  const sourceNotify=notify;notify=async function(...args){try{return await sourceNotify(...args);}catch(e){j.failure=e;throw e;}};
  return{approve:()=>approveSheet(j.month),advance:()=>advSave(j.month)};
 }
 async function persist(j){
  current(j);if(j.failure)throw j.failure;
  if(j.writes.filter(w=>w.c==='audit').length!==1||j.kind==='approve'&&j.writes.filter(w=>w.c==='payroll').length!==1)fail('payroll_action_incomplete_stage');
  const raw=localStorage.getItem('ghr-mem');let snapshot;
  if(raw===null)snapshot=Object.fromEntries(COLS.map(c=>[c,col[c]]));else{snapshot=JSON.parse(raw);if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))fail('payroll_action_storage_invalid');}
  for(const c of [...touched,...reads]){if(!(c in snapshot)&&j.before[c].length===0)snapshot[c]=[];if(!sameRows(snapshot[c],j.before[c]))fail('payroll_action_storage_conflict');}
  for(const c of touched)snapshot[c]=clone(snapshot[c]);
  for(const w of j.writes){const found=snapshot[w.c].filter(r=>r.id===w.id);if(w.c==='payroll'){if(found.length!==1||text(found[0])!==text(w.old))fail('payroll_action_source_changed');snapshot[w.c][snapshot[w.c].findIndex(r=>r.id===w.id)]=w.row;}else{if(found.length)fail('payroll_action_id_conflict');snapshot[w.c].push(w.row);}}
  const remoteStore=globalThis.HRSimulation||globalThis.HROwner; if(remoteStore)await remoteStore.commit(raw,JSON.stringify(snapshot));else localStorage.setItem('ghr-mem',JSON.stringify(snapshot));
  for(const c of touched)col[c]=snapshot[c];IDX_VER++;S._persistErr=false;j.committed=true;
 }
 async function execute(j,callback){
  try{current(j);if(!j.staged){await callback();j.staged=true;}if(!j.writes.length){j.effects.filter(e=>e.kind==='toast').forEach(e=>showToast(e.value));j.discard=true;return;}await persist(j);}
  catch(cause){if((typeof cause.code==='string'&&cause.code.startsWith('payroll_action_'))||!j.staged)j.discard=true;S._persistErr=true;showToast(cause.code&&/context|form|source|conflict/.test(cause.code)?'უწყისის / ავანსის მონაცემები შეიცვალა. ცვლილება არ შეინახა; გადაამოწმეთ ხელახლა.':'უწყისი / ავანსი ვერ შეინახა ბრაუზერმა. ჩანაწერები უცვლელია; სცადეთ ხელახლა.');throw cause;}
  // Retain the existing payroll SMS hook as a separate post-commit follow-up.
  // It is not part of the business commit or proof of external delivery.
  if(!j.state._smsMute&&!j.state._imp)for(const w of j.writes)if(w.c==='payroll')smsOnSave(w.c,w.id,w.old,w.row).catch(e=>console.warn('sms',e));
  if(j.kind==='advance')S._advA=S._advP=S._advN=S._advD='';
  if(j.kind==='approve')render();for(const e of j.effects){if(e.kind==='close')closeModal();else if(e.kind==='toast')showToast(e.value);else render();}
  return{saved:true};
 }
 function launch(j,callback){
  if(j.committed)return Promise.resolve({saved:true});
  if(inflight.has(j.key))return inflight.get(j.key);
  const work=execute(j,callback);inflight.set(j.key,work);
  work.finally(()=>{if(inflight.get(j.key)===work)inflight.delete(j.key);if(j===advanceJob&&(j.committed||j.discard))advanceJob=null;}).catch(()=>{});return work;
 }
 approveSheet=function(m){if(DB||globalThis.__HR_STORAGE_BRIDGE)return originalApprove.apply(this,arguments);if(!S.emp||!S.me)return Promise.resolve();if(S.viewAs){showToast('👁 მხოლოდ ნახვის რეჟიმი — ცვლილება არ შეინახა');return Promise.resolve();}const sh=sheetOf(m);if(!sh||sh.status==='approved')return Promise.resolve();const j=create('approve',m);return scope(j).approve();};
 advSave=function(m){if(DB||globalThis.__HR_STORAGE_BRIDGE)return originalAdvance.apply(this,arguments);if(!S.emp||!S.me||!S.modal)return Promise.resolve();if(S.viewAs){showToast('👁 მხოლოდ ნახვის რეჟიმი — ცვლილება არ შეინახა');return Promise.resolve();}if(inflight.has('advance'))return inflight.get('advance');
  let j=advanceJob;if(!j||j.committed||j.discard||j.month!==m||j.context!==context()||j.modal!==S.modal||j.formText!==text(form())||j.employee!==S.emp||j.account!==S.me||fields.some(id=>j.elements[id]!==document.getElementById(id)))j=create('advance',m);advanceJob=j;return launch(j,scope(j).advance);};
 globalThis.__HR_SOURCE_PAYROLL_APPROVAL_ATOMIC_V1=Object.freeze({version:1,mode:'original-db-null-only',providerAtomic:false,crossTabCAS:false,realPayout:false});
})();
