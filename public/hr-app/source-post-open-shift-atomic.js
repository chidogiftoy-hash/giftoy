/* Existing postOpenShift, DB-null only: one local opening/audit/announcement
 * commit. No provider atomicity, cross-tab CAS, external delivery, or new policy. */
(()=>{'use strict';
 if(globalThis.__HR_SOURCE_POST_OPEN_SHIFT_ATOMIC_V1)return;
 const original=postOpenShift,showToast=(...a)=>toast(...a);
 const clone=x=>JSON.parse(JSON.stringify(x));
 const text=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const sameRows=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&JSON.stringify(a.map(text).sort())===JSON.stringify(b.map(text).sort());
 const fail=code=>{throw Object.assign(new Error(code),{code});};
 const touched=['openshift','audit','notifications'],reads=['employees','users','units','schedules','settings'];
 const fields=['os_u','os_d','os_s','os_n'];
 const form=()=>Object.fromEntries(fields.map(id=>[id,val(id)]));
 const context=()=>text({emp:S.emp,me:S.me,viewAs:S.viewAs,workspace:S.workspace,_appCtx:S._appCtx,_swCtx:S._swCtx,_newAppQuiet:S._newAppQuiet,_noSms:S._noSms,_smsMute:S._smsMute,_imp:S._imp});
 let pending=null;
 function current(j){
  if(DB||globalThis.__HR_STORAGE_BRIDGE||S.emp!==j.employee||S.me!==j.account||context()!==j.context)fail('open_shift_post_context_changed');
  if(S.modal!==j.modal||text(form())!==j.formText||fields.some(id=>document.getElementById(id)!==j.elements[id]))fail('open_shift_post_form_changed');
  for(const c of [...touched,...reads])if(!sameRows(j.before[c],col[c]))fail('open_shift_post_source_changed');
 }
 function create(){const values=form();return{employee:S.emp,account:S.me,context:context(),modal:S.modal,values,formText:text(values),elements:Object.fromEntries(fields.map(id=>[id,document.getElementById(id)])),before:Object.fromEntries([...touched,...reads].map(c=>[c,clone(col[c])])),state:{...S,emp:clone(S.emp),me:clone(S.me)},writes:[],effects:[]};}
 async function stage(j){
  const S=j.state,col=j.before,values=j.values,val=id=>values[id];
  const byId=(c,id)=>{const arr=col[c]||[];for(let i=arr.length-1;i>=0;i--)if(arr[i].id===id)return arr[i];};
  const settings=()=>col.settings.find(s=>s.id==='main')||{paidDays:24,unpaidDays:15,adminDays:5,altDays:20,workWeek:40,overtimeRate:1.25,probationMonths:6,holidays:[],company:'CHIDO HR'};
const coName=()=>'CHIDO';
const empName=e=>e?e.firstName+' '+e.lastName:'—';
const unitName=id=>{const u=byId('units',id);return u?(u.type==='org'?coName():u.name||'—'):'—'};
const activeEmps=()=>col.employees.filter(e=>e.status==='active').sort((a,b)=>unitName(a.unitId).localeCompare(unitName(b.unitId),'ka')||(a.lastName||'').localeCompare(b.lastName||'','ka')||(a.firstName||'').localeCompare(b.firstName||'','ka'));
  const dbSet=async(c,id,value)=>{if(!touched.includes(c)||j.writes.some(w=>w.c===c&&w.id===id))fail('open_shift_post_unexpected_write');const body=clone(value);delete body.id;j.writes.push({c,id,row:{id,...body}});};
  const closeModal=()=>j.effects.push({kind:'close'}),toast=value=>j.effects.push({kind:'toast',value});
  // Final original sendSms skips this obsolete automatic path. Nothing external
  // is called while the business operation is still staged.
  const sendSms=async(_employee,_message,src)=>{if(src==='auto'||src==='swap')return null;fail('open_shift_post_unexpected_sms');};
  async function postOpenShift(){const u=val('os_u'),d=val('os_d'),s=val('os_s');if(!u||!d||!s){toast('შეავსე ველები');return}
  const id='os_'+u+'_'+d+'_'+Date.now().toString(36);await dbSet('openshift',id,{unitId:u,date:d,scheduleId:s,note:val('os_n').trim(),status:'open',by:S.emp.id,at:new Date().toISOString()});
  await audit('openshift.post',`${unitName(u)} ${fmt(d)} ${(byId('schedules',s)||{}).name}`);
  for(const e of activeEmps().filter(e=>e.unitId===u&&e.id!==S.emp.id))await notify(e.id,`📣 ღია ცვლა: ${unitName(u)}, ${fmt(d)} ${(byId('schedules',s)||{}).name} — აიღე „ღია ცვლები“-დან`,'info');
  closeModal();toast('ღია ცვლა გამოცხადდა')}
async function audit(action,detail){await dbSet('audit',uid(),{at:new Date().toISOString(),by:S.emp?S.emp.id:'',byName:empName(S.emp),action,detail})}
async function notify(employeeId,text,type,extra){await dbSet('notifications',uid(),{employeeId,text,type:type||'info',at:new Date().toISOString(),read:false,...(extra||{})})}
{const _n=notify;notify=async function(employeeId,text,type,extra){await _n(employeeId,text,type,extra);const s=settings();if(s.smsAuto&&employeeId&&!S._noSms)await sendSms(employeeId,text,'auto')}}
{const _n=notify;notify=async function(to,text,type,extra){extra=extra||{};if(S._newAppQuiet&&!extra.appId)return;if(!extra.appId&&!extra.swapId&&S._appCtx)extra={...extra,appId:S._appCtx};return _n(to,text,type,extra)}}
{const _n=notify;notify=async function(to,text,type,extra){extra=extra||{};if(S._swCtx&&!extra.swapId&&!extra.appId)extra={...extra,swapId:S._swCtx};return _n(to,text,type,extra)}}
{const _n=notify;notify=async function(to,text,type,extra){if(extra&&extra.cover&&S._appCtx){const a=byId('applications',S._appCtx);if(a&&['sick','decret'].includes(a.type))text=text.split(APP_TYPES[a.type].l).join(typeForMate(a.type))}return _n(to,text,type,extra)}}
  await postOpenShift();
 }
 async function persist(j){
  current(j);
  if(j.writes.filter(w=>w.c==='openshift').length!==1||j.writes.filter(w=>w.c==='audit').length!==1)fail('open_shift_post_incomplete_stage');
  const raw=localStorage.getItem('ghr-mem');let snapshot;
  if(raw===null)snapshot=Object.fromEntries(COLS.map(c=>[c,col[c]]));
  else{snapshot=JSON.parse(raw);if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))fail('open_shift_post_storage_invalid');}
  for(const c of [...touched,...reads]){if(!(c in snapshot)&&j.before[c].length===0)snapshot[c]=[];if(!sameRows(snapshot[c],j.before[c]))fail('open_shift_post_storage_conflict');}
  for(const c of touched)snapshot[c]=clone(snapshot[c]);
  for(const w of j.writes){if(snapshot[w.c].some(r=>r.id===w.id))fail('open_shift_post_id_conflict');snapshot[w.c].push(w.row);}
  const remoteStore=globalThis.HRSimulation||globalThis.HROwner; if(remoteStore)await remoteStore.commit(raw,JSON.stringify(snapshot));else localStorage.setItem('ghr-mem',JSON.stringify(snapshot));
  // No await between durable commit and complete affected-cache adoption.
  for(const c of touched)col[c]=snapshot[c];IDX_VER++;S._persistErr=false;j.committed=true;
 }
 async function execute(j){
  try{current(j);if(!j.staged){await stage(j);j.staged=true;}await persist(j);}
  catch(cause){if((typeof cause.code==='string'&&cause.code.startsWith('open_shift_post_'))||!j.staged)j.discard=true;S._persistErr=true;showToast(cause.code&&/context|form|source|conflict/.test(cause.code)?'ღია ცვლის მონაცემები შეიცვალა. ცვლილება არ შეინახა; გადაამოწმეთ ფორმა.':'ღია ცვლა ვერ შეინახა ბრაუზერმა. ჩანაწერები უცვლელია; სცადეთ ხელახლა.');throw cause;}
  // Original success UI runs only after commit; a renderer failure is not a
  // failed business save and must never cause an automatic second submission.
  for(const effect of j.effects){if(effect.kind==='close')closeModal();else showToast(effect.value);}
  return{saved:true,id:j.writes[0].id};
 }
 postOpenShift=function(){
  if(DB||globalThis.__HR_STORAGE_BRIDGE)return original.apply(this,arguments);
  if(!S.emp||!S.me||!S.modal)return Promise.resolve();
  if(S.viewAs){showToast('👁 მხოლოდ ნახვის რეჟიმი — ცვლილება არ შეინახა');return Promise.resolve();}
  const values=form();if(!values.os_u||!values.os_d||!values.os_s){showToast('შეავსე ველები');return Promise.resolve();}
  if(pending?.inFlight)return pending.inFlight;
  let j=pending;if(!j||j.committed||j.discard||j.context!==context()||j.modal!==S.modal||j.formText!==text(values)||j.employee!==S.emp||j.account!==S.me||fields.some(id=>j.elements[id]!==document.getElementById(id)))j=create();
  pending=j;const work=execute(j);j.inFlight=work;
  work.finally(()=>{j.inFlight=null;if(j.committed||j.discard)if(pending===j)pending=null;}).catch(()=>{});return work;
 };
 globalThis.__HR_SOURCE_POST_OPEN_SHIFT_ATOMIC_V1=Object.freeze({version:1,mode:'original-db-null-only',providerAtomic:false,crossTabCAS:false,externalDeliveryProof:false});
})();
