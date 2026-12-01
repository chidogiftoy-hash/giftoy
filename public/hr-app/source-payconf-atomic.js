/* Original simulator PC.answer/reask: DB-null atomic records/history/notices.
 * Existing automatic/manual semantics retained; no signing/payment policy. */
(()=>{'use strict';
 if(globalThis.__HR_SOURCE_PAYCONF_ATOMIC_V1)return;
 const originalAnswer=PC.answer,originalReask=PC.reask,sourcePC=PC,showToast=(...a)=>toast(...a);
 const clone=x=>JSON.parse(JSON.stringify(x));
 const text=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const sameRows=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&JSON.stringify(a.map(text).sort())===JSON.stringify(b.map(text).sort());
 const fail=code=>{throw Object.assign(new Error(code),{code});};
 const touched=['payconf','audit','notifications'],reads=['employees','users','units','positions','schedules','settings','payroll','shifts','attendance','applications','swaps','advances'];
 const context=()=>text({emp:S.emp,me:S.me,viewAs:S.viewAs,workspace:S.workspace,_appCtx:S._appCtx,_swCtx:S._swCtx,_newAppQuiet:S._newAppQuiet,_noSms:S._noSms,_smsMute:S._smsMute,_imp:S._imp});
 const jobs=new Map();
 function create(kind,m,status,comment,eid){const target=eid||S.emp.id;return{kind,m,status,comment,eid,target,key:sourcePC.id(m,target),employee:S.emp,account:S.me,context:context(),modal:S.modal,pcText:S._pcTxt,psText:S._psDtxt,state:{...S,emp:clone(S.emp),me:clone(S.me)},before:Object.fromEntries([...touched,...reads].map(c=>[c,clone(col[c])])),writes:[],effects:[],old:clone(sourcePC.get(m,target)||null)};}
 function current(j){if(DB||globalThis.__HR_STORAGE_BRIDGE||S.emp!==j.employee||S.me!==j.account||context()!==j.context)fail('payconf_context_changed');
  if(j.kind==='answer'&&j.status!=='auto'&&(S.modal!==j.modal||S._pcTxt!==j.pcText||S._psDtxt!==j.psText))fail('payconf_form_changed');
  for(const c of [...touched,...reads])if(!sameRows(j.before[c],col[c]))fail('payconf_source_changed');}
 async function stage(j){
  const S=j.state,col=j.before,byId=(c,id)=>{const arr=col[c]||[];for(let i=arr.length-1;i>=0;i--)if(arr[i].id===id)return arr[i];};
  const settings=()=>col.settings.find(s=>s.id==='main')||{paidDays:24,unpaidDays:15,adminDays:5,altDays:20,workWeek:40,overtimeRate:1.25,probationMonths:6,holidays:[],company:'CHIDO HR'};
const empName=e=>e?e.firstName+' '+e.lastName:'—';
const empOf=id=>byId('employees',id);
  const PC={...sourcePC,get:(m,eid)=>byId('payconf',sourcePC.id(m,eid))};
  const dbSet=async(c,id,value)=>{if(!touched.includes(c)||j.writes.some(w=>w.c===c&&w.id===id))fail('payconf_unexpected_write');const body=clone(value);delete body.id;
   if(j.kind==='reask'&&c==='audit'){if(body.action!=='payconf.reask'||!j.old)fail('payconf_invalid_reask');body.employeeId=j.target;body.month=j.m;body.payconfId=j.key;body.previousResponse=clone(j.old);}
   j.writes.push({c,id,row:{id,...body}});};
  const dbDel=async(c,id)=>{if(c!=='payconf'||id!==j.key||j.kind!=='reask')fail('payconf_unexpected_delete');j.writes.push({c,id,deleted:true});};
  const closeModal=()=>j.effects.push({kind:'close'}),toast=value=>j.effects.push({kind:'toast',value});
  const sendSms=async(_employee,_text,src)=>{if(src==='auto'||src==='swap')return null;fail('payconf_unexpected_sms');};
  PC.answer=async function(m,status,comment,eid){const e=eid?empOf(eid):S.emp;if(!e||PC.get(m,e.id))return;const D=PC.detail(e,m);
  await dbSet('payconf',PC.id(m,e.id),{month:m,employeeId:e.id,status,comment:comment||'',at:new Date().toISOString(),snap:PC.snap(D),final:D.final});
  if(status!=='auto'){await audit(status==='ok'?'payconf.ok':'payconf.dispute',PC.label(m)+(comment?' — '+comment:''));S._pcTxt='';closeModal();toast(status==='ok'?'დადასტურდა — გმადლობთ':'უარყოფა გაიგზავნა ადმინისტრაციას')}
  if(status==='dispute')for(const u of col.users.filter(u=>u.role==='admin'||(u.role==='manager'&&u.employeeId===e.managerId)))await notifyM(u.employeeId,`${empName(e)} არ ეთანხმება ${PC.label(m)}-ის შედეგებს: ${comment}`,'warn',{payconfAdmin:m})};

PC.reask=async function(m,eid){const c=PC.get(m,eid);if(!c)return;await dbDel('payconf',c.id);await audit('payconf.reask',PC.label(m)+' — '+empName(empOf(eid)));await notify(eid,`${PC.label(m)}-ის შედეგები განახლდა — გთხოვთ, ხელახლა დაადასტურო`,'warn');toast('ხელახლა ეკითხება')};
async function audit(action,detail){await dbSet('audit',uid(),{at:new Date().toISOString(),by:S.emp?S.emp.id:'',byName:empName(S.emp),action,detail})}
async function notify(employeeId,text,type,extra){await dbSet('notifications',uid(),{employeeId,text,type:type||'info',at:new Date().toISOString(),read:false,...(extra||{})})}
async function notifyM(employeeId,text,type,extra){return notify(employeeId,text,type,{...(extra||{}),space:'manage'})}
{const _n=notify;notify=async function(employeeId,text,type,extra){await _n(employeeId,text,type,extra);const s=settings();if(s.smsAuto&&employeeId&&!S._noSms)await sendSms(employeeId,text,'auto')}}
{const _n=notify;notify=async function(to,text,type,extra){extra=extra||{};if(S._newAppQuiet&&!extra.appId)return;if(!extra.appId&&!extra.swapId&&S._appCtx)extra={...extra,appId:S._appCtx};return _n(to,text,type,extra)}}
{const _n=notify;notify=async function(to,text,type,extra){extra=extra||{};if(S._swCtx&&!extra.swapId&&!extra.appId)extra={...extra,swapId:S._swCtx};return _n(to,text,type,extra)}}
{const _n=notify;notify=async function(to,text,type,extra){if(extra&&extra.cover&&S._appCtx){const a=byId('applications',S._appCtx);if(a&&['sick','decret'].includes(a.type))text=text.split(APP_TYPES[a.type].l).join(typeForMate(a.type))}return _n(to,text,type,extra)}}
  await(j.kind==='answer'?PC.answer(j.m,j.status,j.comment,j.eid):PC.reask(j.m,j.target));
 }
 async function persist(j){current(j);const pc=j.writes.filter(w=>w.c==='payconf');if(pc.length!==1||pc[0].id!==j.key||j.kind==='reask'&&!pc[0].deleted||j.kind==='answer'&&pc[0].deleted)fail('payconf_incomplete_stage');
  const audits=j.writes.filter(w=>w.c==='audit');if(audits.length!==(j.kind==='answer'&&j.status==='auto'?0:1))fail('payconf_incomplete_stage');
  const raw=localStorage.getItem('ghr-mem');let snapshot;if(raw===null)snapshot=Object.fromEntries(COLS.map(c=>[c,col[c]]));else{snapshot=JSON.parse(raw);if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))fail('payconf_storage_invalid');}
  for(const c of [...touched,...reads]){if(!(c in snapshot)&&j.before[c].length===0)snapshot[c]=[];if(!sameRows(snapshot[c],j.before[c]))fail('payconf_storage_conflict');}for(const c of touched)snapshot[c]=clone(snapshot[c]);
  for(const w of j.writes){const list=snapshot[w.c],found=list.filter(r=>r.id===w.id);if(w.deleted){if(found.length!==1||text(found[0])!==text(j.old))fail('payconf_source_changed');list.splice(list.findIndex(r=>r.id===w.id),1);}else{if(found.length)fail('payconf_id_conflict');list.push(w.row);}}
  const remoteStore=globalThis.HRSimulation||globalThis.HROwner; if(remoteStore)await remoteStore.commit(raw,JSON.stringify(snapshot));else localStorage.setItem('ghr-mem',JSON.stringify(snapshot));for(const c of touched)col[c]=snapshot[c];IDX_VER++;S._persistErr=false;j.committed=true;
 }
 async function execute(j){try{current(j);if(!j.staged){await stage(j);j.staged=true;}if(!j.writes.length){j.discard=true;return;}await persist(j);}
  catch(cause){if((typeof cause.code==='string'&&cause.code.startsWith('payconf_'))||!j.staged)j.discard=true;S._persistErr=true;showToast(cause.code&&/context|form|source|conflict/.test(cause.code)?'დადასტურების მონაცემები შეიცვალა. ცვლილება არ შეინახა; გადაამოწმეთ ხელახლა.':'პასუხი / ისტორია ვერ შეინახა ბრაუზერმა. ჩანაწერები უცვლელია; სცადეთ ხელახლა.');throw cause;}
  if(j.kind==='answer'&&j.status!=='auto')S._pcTxt='';
  // Manual source closes its form before rendering. A postcommit renderer
  // failure must not turn an already-recorded response into a new submission.
  for(const e of j.effects){if(e.kind==='close')closeModal();else showToast(e.value);}if(j.kind==='reask')render();return{saved:true};
 }
 function run(kind,m,status,comment,eid){if(DB||globalThis.__HR_STORAGE_BRIDGE)return(kind==='answer'?originalAnswer:originalReask).apply(sourcePC,kind==='answer'?[m,status,comment,eid]:[m,eid]);
  if(!S.emp||!S.me)fail('payconf_context_changed');if(S.viewAs){showToast('👁 მხოლოდ ნახვის რეჟიმი — ცვლილება არ შეინახა');fail('payconf_context_changed');}
  const target=eid||S.emp.id,key=sourcePC.id(m,target),old=sourcePC.get(m,target),existing=jobs.get(key);
  if(existing?.inFlight){if(existing.kind===kind&&existing.status===status&&existing.comment===comment&&existing.eid===eid&&existing.context===context())return existing.inFlight;showToast('მოქმედება ჯერ სრულდება. დაელოდეთ.');fail('payconf_action_in_flight');}
  if(kind==='answer'&&(!empOf(target)||old)||kind==='reask'&&!old)return Promise.resolve();
  if(kind==='reask'&&(old.id!==key||old.employeeId!==target||old.month!==m))fail('payconf_invalid_reask');
  let j=existing;if(!j||j.kind!==kind||j.m!==m||j.status!==status||j.comment!==comment||j.eid!==eid||j.context!==context()||j.employee!==S.emp||j.account!==S.me||j.modal!==S.modal||j.pcText!==S._pcTxt||j.psText!==S._psDtxt||j.committed||j.discard)j=create(kind,m,status,comment,eid);
  jobs.set(key,j);const work=execute(j);j.inFlight=work;work.finally(()=>{j.inFlight=null;if(j.committed||j.discard)if(jobs.get(key)===j)jobs.delete(key);}).catch(()=>{});return work;
 }
 PC.answer=function(m,status,comment,eid){try{return run('answer',m,status,comment,eid);}catch(e){return Promise.reject(e);}};
 PC.reask=function(m,eid){try{return run('reask',m,undefined,undefined,eid);}catch(e){return Promise.reject(e);}};
 globalThis.__HR_SOURCE_PAYCONF_ATOMIC_V1=Object.freeze({version:1,mode:'original-db-null-only',providerAtomic:false,crossTabCAS:false,retainedReaskField:'audit.previousResponse',automaticSemanticsUnchanged:true});
})();
