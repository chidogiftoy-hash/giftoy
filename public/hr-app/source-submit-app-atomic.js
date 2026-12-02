/* Original simulator: selected application submissions and reviewed withdrawal, local only. */
(()=>{'use strict';
 if(globalThis.__HR_SOURCE_SUBMIT_ATOMIC_V1)return;
 const priorSubmit=submitApp,priorCancel=cancelApp,priorDoCancel=doCancel,priorPick=skDocPick,sourceValue=val,showToast=toast,showModal=openModal,closeSource=closeModal;
 const liveState=()=>S,liveCollections=()=>col,clone=x=>JSON.parse(JSON.stringify(x));
 const text=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const sameRows=(a,b)=>a.length===b.length&&JSON.stringify(a.map(text).sort())===JSON.stringify(b.map(text).sort());
 const families=new Set(['paid','unpaid','admin','alt','sick']),pending=new Map(),reviews=new Map(),sentForms=new WeakSet(),sentDrafts=new WeakSet();
 const touched=['applications','swaps','shifts','notifications','audit'],reads=['employees','users','units','schedules','settings'];
 const context=s=>text({emp:s.emp,me:s.me,viewAs:s.viewAs,modal:s.modal,modalEmp:s.modalEmp,_na:s._na,_skDoc:s._skDoc,_lvAgree:s._lvAgree,_appCtx:s._appCtx,_swCtx:s._swCtx,_noSms:s._noSms,_smsMute:s._smsMute,_imp:s._imp,_newAppQuiet:s._newAppQuiet});
 let pickVersion=0;
 const supported=()=>families.has(sourceValue('at'))||sourceValue('at')==='permswap';
 const sourceApp=id=>liveCollections().applications.find(a=>a.id===id);
 async function execute(name,args,review){
  const live=liveState(),account=live.me,draft=live._na,doc=live._skDoc,reviewed=context(live);
  if(!live.emp||live.viewAs)return;
  if(name==='doCancel'&&(!review||account!==review.account||live.emp.id!==review.actor||text({emp:live.emp,me:live.me,viewAs:live.viewAs})!==review.identity||text(sourceApp(args[0]))!==review.row||live.modal!==review.modal)){showToast('განაცხადი შეიცვალა — გახსენი ხელახლა.');return;}
  const names=name==='submitApp'?['at','af','at2','ar','ah','ac','pm1']:[],inputs=names.map(id=>({id,el:document.getElementById(id),value:sourceValue(id)}));
  const before=Object.fromEntries([...touched,...reads].map(c=>[c,clone(liveCollections()[c])]));
  const col=clone(before),S={...live,emp:clone(live.emp),me:live.me?clone(live.me):live.me,_na:draft?clone(draft):draft,_skDoc:doc?clone(doc):doc};
  const effects=[],ui=[],created=new Set(),_idx={};let IDX_VER=0;
  const byId=(c,id)=>(col[c]||[]).find(r=>r.id===id),empOf=id=>byId('employees',id),val=id=>inputs.find(i=>i.id===id)?.value||'';
  const toast=message=>ui.push(['toast',message]),openModal=html=>ui.push(['modal',html]),closeModal=()=>ui.push(['close']);
  let dbSet=async(c,id,data)=>{if(!touched.includes(c))throw Error('submit_unexpected_write');const old=clone(byId(c,id)||null);if(c==='audit'&&old||name==='submitApp'&&['applications','swaps'].includes(c)&&old&&!created.has(c+'|'+id))throw Error('submit_id_conflict');const body=clone(data);delete body.id;const row={id,...body},i=col[c].findIndex(x=>x.id===id);if(i<0){col[c].push(row);created.add(c+'|'+id);}else col[c][i]=row;IDX_VER++;effects.push({c,id,old,row,mute:!!S._smsMute,importing:!!S._imp});};
  const dbDel=async(c,id)=>{if(c!=='shifts')throw Error('submit_unexpected_delete');const old=clone(byId(c,id)||null);col[c]=col[c].filter(x=>x.id!==id);IDX_VER++;effects.push({c,id,old,deleted:true,mute:!!S._smsMute,importing:!!S._imp});};
  const insertNotice=async(c,id,data)=>{if(c!=='notifications'||byId(c,id))throw Error('submit_notice_id_conflict');return dbSet(c,id,data);};
  const sendSms=async(_employee,_message,src)=>{if(src==='auto'||src==='swap')return null;throw Error('submit_unexpected_sms');};
  const H=(text)=>({at:new Date().toISOString(),by:S.emp.id,byName:empName(S.emp),text});
const shiftAt=(e,d)=>{const arr=col.shifts;let x=_idx._sh;if(!x||x.arr!==arr||x.v!==IDX_VER||x.n!==arr.length){const m=new Map();for(const o of arr){const k=o.employeeId+'|'+o.date;if(!m.has(k))m.set(k,o)}x=_idx._sh={arr,v:IDX_VER,n:arr.length,m}}return x.m.get(e+'|'+d)};
async function audit(action,detail){await dbSet('audit',uid(),{at:new Date().toISOString(),by:S.emp?S.emp.id:'',byName:empName(S.emp),action,detail})}
async function notifyM(employeeId,text,type,extra){return notify(employeeId,text,type,{...(extra||{}),space:'manage'})}
async function notify(employeeId,text,type,extra){await insertNotice('notifications',uid(),{employeeId,text,type:type||'info',at:new Date().toISOString(),read:false,...(extra||{})})}
{const _n=notify;notify=async function(employeeId,text,type,extra){await _n(employeeId,text,type,extra);const s=settings();if(s.smsAuto&&employeeId&&!S._noSms)await sendSms(employeeId,text,'auto')}}
{const _n=notify;notify=async function(to,text,type,extra){extra=extra||{};if(S._newAppQuiet&&!extra.appId)return;if(!extra.appId&&!extra.swapId&&S._appCtx)extra={...extra,appId:S._appCtx};return _n(to,text,type,extra)}}
{const _n=notify;notify=async function(to,text,type,extra){extra=extra||{};if(S._swCtx&&!extra.swapId&&!extra.appId)extra={...extra,swapId:S._swCtx};return _n(to,text,type,extra)}}
{const _n=notify;notify=async function(to,text,type,extra){if(extra&&extra.cover&&S._appCtx){const a=byId('applications',S._appCtx);if(a&&['sick','decret'].includes(a.type))text=text.split(APP_TYPES[a.type].l).join(typeForMate(a.type))}return _n(to,text,type,extra)}}
function appApprovers(a){const e=empOf(a.employeeId)||{};let ids=[];if((a.stage||1)===2){const sa=settings().secondApprover;ids=sa?[sa]:col.users.filter(u=>u.role==='admin').map(u=>u.employeeId)}
  else ids=[a.approverId||e.managerId].filter(Boolean);if(!ids.length)ids=col.users.filter(u=>u.role==='admin').map(u=>u.employeeId);return [...new Set(ids)].filter(id=>id&&id!==a.employeeId)}

{const _ds=dbSet;dbSet=async function(c,id,data){const isNew=c==='applications'&&!byId('applications',id);const r=await _ds(c,id,data);
  if(isNew&&data&&data.status==='pending'&&APP_TYPES[data.type]){const a={...data,id};const e=empOf(a.employeeId);const T=APP_TYPES[a.type];S._appCtx=id;
    try{for(const to of appApprovers(a))await notifyM(to,`ახალი განაცხადი: ${empName(e)} — ${T.l}, ${appWhen(a)}${a.reason?' · '+a.reason:''}${a.coverage&&a.coverage.required&&a.coverage.required.length?' · ჯერ ობიექტის თანამშრომლებმა უნდა დაადასტურონ, შემდეგ შენ':''}`,'warn',{appId:id})}finally{S._appCtx=null}
    if(a.byId&&a.byId!==a.employeeId)await notify(a.employeeId,`თქვენთვის დარეგისტრირდა განაცხადი: ${T.l}, ${appWhen(a)}`,'info',{appId:id})}
  return r}}

async function applyCover(a,undo){const c=a.coverage;if(!c||!c.plan)return;if(!undo&&c.applied)return;if(undo&&!c.applied)return;if(!undo)await ensurePatternTypes();
  for(const p of c.plan){const target=undo?p.prev:p.s;const ex=shiftAt(p.e,p.d);
    // A later manual roster change belongs to the manager, including removal of a shift.
    if(undo&&(ex?.scheduleId||null)!==(p.s||null))continue;
    if(!target){if(ex)await dbDel('shifts',ex.id)}else if(ex){if(ex.scheduleId!==target)await dbSet('shifts',ex.id,{...ex,scheduleId:target,coverFor:undo?null:a.id})}else await dbSet('shifts',uid(),{employeeId:p.e,date:p.d,scheduleId:target,...(undo&&p.prevUnitId?{unitId:p.prevUnitId}:{}),coverFor:undo?null:a.id})}
  const fresh=byId('applications',a.id)||a;await dbSet('applications',a.id,{...fresh,coverage:{...c,applied:!undo},history:[...(fresh.history||[]),H(undo?'ჩანაცვლების გრაფიკი გაუქმდა':'ჩანაცვლების გრაფიკი ავტომატურად ჩაიწერა')]});
  if(!undo)for(const id of c.required){const l=coverLines(a,id);if(l.length){S._appCtx=a.id;try{await notify(id,`გრაფიკი შეიცვალა (${empName(empOf(a.employeeId))} — ${APP_TYPES[a.type].l}): ${l.join('; ')}`,'warn',{appId:a.id})}finally{S._appCtx=null}}}}

{const _ds=dbSet;dbSet=async function(c,id,data){const isNew=c==='applications'&&!byId('applications',id);let cv=null;
  if(isNew&&data&&COVER_TYPES.has(data.type)&&['pending','approved'].includes(data.status)&&!data.coverage){cv=coverPlan({...data,id});if(cv)data={...data,coverage:cv}}
  const r=await _ds(c,id,data);
  if(cv){const a={...data,id};{
      const who=empName(empOf(a.employeeId)),T=APP_TYPES[a.type];S._appCtx=id;
      try{for(const m of cv.required){const l=coverLines(a,m);const body=cv.hourly?`${who} ითხოვს: ${T.l}, ${appWhen(a)}. ამ დროს ობიექტზე დაფარვა შენზეა — გრაფიკი არ იცვლება. დაადასტურე.`:`${who} ითხოვს: ${T.l}, ${appWhen(a)}. ობიექტზე დარჩებით ორნი — დილა/საღამო, დასვენების გარეშე. შენი გრაფიკი: ${l.length?l.join('; '):'არ იცვლება'}. დაადასტურე.`;await notify(m,body,'warn',{cover:true,appId:id})}}finally{S._appCtx=null}
      if(data.status==='approved')await applyCover(byId('applications',id)||a)}}
  return r}}

{const _d=dbSet;dbSet=async function(c,id,d){if(c==='applications'&&S._lvAgree&&d&&d.type==='paid'&&d.status==='pending'&&!d.agree)d={...d,agree:true};return _d(c,id,d)}}
async function submitApp(forEmp){
  const e=forEmp?empOf(forEmp):S.emp;const t=val('at'),T=APP_TYPES[t];const L=limits(e);
  const a={type:t,employeeId:e.id,from:val('af'),to:T.hours?val('af'):val('at2'),reason:val('ar'),status:'pending',createdAt:new Date().toISOString(),approverId:e.managerId||null,byId:S.emp.id,comments:[],history:[H('შეიქმნა')]};
  if(T.hours){a.hours=+val('ah')||0;a.days=0;if(t==='overtime')a.comp=val('ac');if(!(a.hours>0)){toast('მიუთითეთ ნულზე მეტი საათი');return}}
  else{a.days=appDays(t,a.from,a.to);if(a.days<=0){toast('თარიღები არასწორია');return}if(T.limit&&a.days>L[t].left){toast('ლიმიტს აჭარბებს');return}}
  if(t==='paid'&&!T.hours&&daysBetween(todayISO(),a.from)<1)a.history.push(H('⚠ მოთხოვნილია 1 დღეზე ნაკლებით ადრე (წესი: მინიმუმ 1 დღით ადრე)'));
  if(!T.hours){const dup=appOverlap(e.id,t,a.from,a.to,null);if(dup){toast('ამ პერიოდზე უკვე გაქვს განაცხადი: '+fmt(dup.from)+'–'+fmt(dup.to)+' ('+(STATUS[dup.status]?STATUS[dup.status][0]:dup.status)+')');return}}
  if(!a.approverId&&!isAdmin()){const adm=col.users.find(u=>u.role==='admin');a.approverId=adm?adm.employeeId:null}
  const id=uid();await dbSet('applications',id,a);
  if(a.approverId&&a.approverId!==S.emp.id)await notifyM(a.approverId,`${empName(e)}: ${T.l} ${fmt(a.from)}${a.to!==a.from?'–'+fmt(a.to):''}`,'info');
  await audit('app.create',`${T.l} ${empName(e)} ${a.from}`);closeModal();toast('განაცხადი გაიგზავნა');
}

{const _s=submitApp;submitApp=async function(f){S._newAppQuiet=true;try{return await _s(f)}finally{S._newAppQuiet=false}}}
{const _s=submitApp;submitApp=async function(f){const t=val('at');const e=leaveBlockErr(t,val('af'),val('at2'));if(e){toast(e);return}return _s(f)}}
{const _s=submitApp;submitApp=async function(f){const t=val('at');if(!SINGLE.has(t))return _s(f);const e=f?empOf(f):S.emp;const reason=(val('ar')||'').trim();const now=new Date().toISOString();const td=todayISO();
  const base={type:t,employeeId:e.id,from:td,to:'',days:0,reason,status:'pending',createdAt:now,approverId:e.managerId||null,byId:S.emp.id,comments:[],history:[H('შეიქმნა')]};
  if(!base.approverId){const adm=col.users.find(u=>u.role==='admin'&&u.employeeId!==e.id);base.approverId=adm?adm.employeeId:null}
  let rec;
  if(t==='resign'){const d=val('af');if(!d||d<td){toast('მიუთითე ბოლო სამუშაო დღე');return}rec={...base,from:d,noticeDays:daysBetween(td,d)}}
  if(t==='cert')rec={...base,purpose:val('cp')||'სხვა'};
  if(t==='other'){if(reason.length<3){toast('აღწერე მოთხოვნა (სავალდებულოა)');return}rec=base}
  if(t==='remark'){if(!isMgr())return;const who=val('rm1');if(!who){toast('აირჩიე თანამშრომელი');return}if(reason.length<3){toast('აღწერე რა მოხდა (სავალდებულოა)');return}const k=(S._na&&S._na.v.rm2)||'note';
    rec={...base,employeeId:who,from:val('af')||td,kind:k,status:'approved',approverId:S.emp.id,decidedBy:S.emp.id,decidedAt:now,history:[H(`${REMARK_KINDS[k]} გაიცა`)]}}
  const id=uid();await dbSet('applications',id,rec);
  if(t==='remark'){S._appCtx=id;try{await notify(rec.employeeId,`${REMARK_KINDS[rec.kind]} — ${empName(S.emp)}: ${reason}. გაეცანი და, თუ გსურს, დაწერე ახსნა.`,'warn',{appId:id})}finally{S._appCtx=null}}
  await audit('app.'+t,`${empName(empOf(rec.employeeId))}: ${APP_TYPES[t].l}`);closeModal();toast(t==='remark'?'გაიცა — თანამშრომელს ეცნობა':'გაიგზავნა მენეჯერთან')}}

{const _s=submitApp;submitApp=async function(f){if(val('at')!=='permswap')return _s(f);const to=val('pm1'),from=val('af');if(!to){toast('აირჩიე კოლეგა');return}if(!from||from<=todayISO()){toast('აირჩიე ხვალინდელი ან შემდგომი თარიღი');return}
  const w={id:uid(),permanent:true,fromId:S.emp.id,toId:to,dateA:from,dateB:from,note:(val('ar')||'').trim(),status:'awaiting_mate',createdAt:new Date().toISOString(),deadline:null,history:[H('მუდმივი გაცვლის მოთხოვნა გაიგზავნა კოლეგას')]};
  await dbSet('swaps',w.id,w);await notify(to,`🔄 ${empName(S.emp)} გთავაზობს მუდმივ გაცვლას — ${fmt(from)}-დან შენ მიიღებ მის გრაფიკს, ის — შენსას.${w.note?' „'+w.note+'“':''} დაეთანხმე?`,'warn',{swapId:w.id});
  await audit('swap.permanent.request',`${empName(S.emp)} ↔ ${empName(empOf(to))} ${from}`);closeModal();toast('გაიგზავნა კოლეგას')}}

{const _s=submitApp;submitApp=async function(f){if(f&&f!==S.emp.id){toast('სხვის სახელით განაცხადი არ შეიძლება');return}if(S.modalEmp&&S.modalEmp.id!==S.emp.id&&val('at')!=='remark'){toast('სხვის სახელით განაცხადი არ შეიძლება');return}return _s('')}}
{const _s=submitApp;submitApp=async function(f){if(val('at')==='paid'){const b=balFor(S.emp,val('af'));const d=appDays('paid',val('af'),val('at2'));if(d>b.left){toast(`ბალანსი არ გყოფნის: დარჩა ${b.left} დღე`);return}S._lvAgree=!b.eligible}const r=await _s(f);S._lvAgree=false;return r}}
{const _s=submitApp;submitApp=async function(f){if(val('at')==='overtime'&&+val('ah')>12){toast('ზეგანაკვეთური ერთ დღეში მაქსიმუმ 12 საათი');return}return _s(f)}}
{const _s=submitApp;submitApp=async function(f){if(val('at')!=='sick')return _s(f);
  if(!S._skDoc){toast('ატვირთეთ ბიულეტენის დოკუმენტი');return}
  const doc=S._skDoc,owner=f?f:S.emp.id,n0=col.applications.length;await _s(f);
  if(col.applications.length>n0){const a=col.applications.filter(x=>x.type==='sick'&&x.employeeId===owner&&!x.doc).sort((x,y)=>(y.createdAt||'').localeCompare(x.createdAt||''))[0];if(a){await dbSet('applications',a.id,{...a,doc,sickPay:a.sickPay||'tbd'});S._skDoc=null}}}}

async function saveApp(a,histText){a.history=[...(a.history||[]),H(histText)];await dbSet('applications',a.id,a)}
async function doCancel(id){const a=byId('applications',id);await saveApp({...a,status:'cancelled'},'წაშლა თანამშრომლის მიერ');closeModal();toast('წაიშალა')}
const window={doCancel};
['decide','addComment','restoreApp','saveEditApp','sendChange','doCancel'].forEach(fn=>{const o=window[fn];if(typeof o!=='function')return;window[fn]=async function(id,...r){const prev=S._appCtx;S._appCtx=id;try{return await o(id,...r)}finally{S._appCtx=prev}}});
['restoreApp','doCancel'].forEach(fn=>{const o=window[fn];window[fn]=async function(id,...r){const before=byId('applications',id);await o(id,...r);const a=byId('applications',id);if(a&&a.coverage&&a.coverage.applied&&a.status!=='approved')await applyCover(a,true)}});
doCancel=window.doCancel;
{const _c=doCancel;doCancel=async function(id){const a=byId('applications',id);if(a&&a.employeeId!==S.emp.id&&!canApprove(a)){toast('უფლება არ გაქვთ');return}return _c(id)}}
  try{
   await ({submitApp,doCancel}[name])(...args);
   const current=liveState();
   if(DB||globalThis.__HR_STORAGE_BRIDGE||current.me!==account||current._na!==draft||current._skDoc!==doc||context(current)!==reviewed)throw Error('submit_context_changed');
   for(const i of inputs)if(document.getElementById(i.id)!==i.el||sourceValue(i.id)!==i.value)throw Error('submit_draft_changed');
   if(!effects.length){for(const[k,v]of ui)k==='close'?closeSource():(k==='modal'?showModal:showToast)(v);return;}
   for(const c of Object.keys(before))if(!sameRows(before[c],liveCollections()[c]))throw Error('submit_source_changed');
   const raw=localStorage.getItem('ghr-mem');let snapshot;
   if(raw===null)snapshot=Object.fromEntries(COLS.map(c=>[c,liveCollections()[c]]));
   else{snapshot=JSON.parse(raw);if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))throw Error('submit_storage_invalid');for(const c of Object.keys(before)){if(!(c in snapshot)&&before[c].length===0)snapshot[c]=[];if(!Array.isArray(snapshot[c])||!sameRows(snapshot[c],before[c]))throw Error('submit_storage_conflict');}}
   for(const c of touched)snapshot[c]=clone(snapshot[c]);
   for(const e of effects){const i=snapshot[e.c].findIndex(x=>x.id===e.id);if(e.deleted){if(i>=0)snapshot[e.c].splice(i,1);}else if(i<0)snapshot[e.c].push(e.row);else snapshot[e.c][i]=e.row;}
   const remoteStore=globalThis.HRSimulation||globalThis.HROwner; if(remoteStore)await remoteStore.commit(raw,JSON.stringify(snapshot));else localStorage.setItem('ghr-mem',JSON.stringify(snapshot));
   for(const c of touched)liveCollections()[c]=snapshot[c];
   if(name==='submitApp'){if(inputs[0]?.el)sentForms.add(inputs[0].el);if(draft&&typeof draft==='object')sentDrafts.add(draft);}else reviews.delete(args[0]);
   for(const k of['_skDoc','_lvAgree','_noSms','_smsMute','_appCtx','_newAppQuiet'])if(Object.prototype.hasOwnProperty.call(S,k))current[k]=S[k];current._persistErr=false;
  }catch(cause){liveState()._persistErr=true;showToast('განაცხადი ვერ შეინახა. მონაცემები უცვლელია; სცადეთ ხელახლა.');throw Object.assign(new Error('submit_local_commit_failed'),{code:'submit_local_commit_failed',cause});}
  bumpIndex();
  for(const e of effects)if(!e.mute&&!e.importing){if(e.deleted&&e.old)sxShift(e.old.employeeId,e.old.date,e.old.scheduleId,null);else if(['applications','swaps','shifts'].includes(e.c))smsOnSave(e.c,e.id,e.old,e.row).catch(err=>console.warn('sms',err));}
  if(!ui.some(([k])=>k==='close'||k==='modal'))render();for(const[k,v]of ui)k==='close'?closeSource():(k==='modal'?showModal:showToast)(v);
 }
 const bumpIndex=()=>{IDX_VER++;};
 function run(name,args,review){const key=name==='submitApp'?'submit':'cancel:'+args[0];if(pending.has(key))return pending.get(key);const p=execute(name,args,review);pending.set(key,p);p.finally(()=>{if(pending.get(key)===p)pending.delete(key);}).catch(()=>{});return p;}
 submitApp=function(...args){if(DB||globalThis.__HR_STORAGE_BRIDGE||!supported())return priorSubmit.apply(this,args);if(sentForms.has(document.getElementById('at'))||sentDrafts.has(liveState()._na))return Promise.resolve();return run('submitApp',args);};
 cancelApp=async function(id){const a=sourceApp(id);if(DB||globalThis.__HR_STORAGE_BRIDGE||!a||!families.has(a.type)){reviews.delete(id);return priorCancel.apply(this,arguments);}if(!S.emp||S.viewAs||a.status!=='pending'||a.employeeId!==S.emp.id&&!canApprove(a)){showToast('განაცხადი შეიცვალა — გახსენი ხელახლა.');return;}const account=S.me,actor=S.emp.id,row=text(a),identity=text({emp:S.emp,me:S.me,viewAs:S.viewAs});await priorCancel.apply(this,arguments);if(S.me===account&&S.emp?.id===actor&&text(sourceApp(id))===row)reviews.set(id,{account,actor,row,identity,modal:S.modal});};
 doCancel=function(id){const a=sourceApp(id);if(reviews.has(id))return run('doCancel',[id],reviews.get(id));if(DB||globalThis.__HR_STORAGE_BRIDGE||!a||!families.has(a.type))return priorDoCancel.apply(this,arguments);return run('doCancel',[id],reviews.get(id));};
 skDocPick=function(inp){
  if(DB||globalThis.__HR_STORAGE_BRIDGE)return priorPick.apply(this,arguments);
  const live=liveState(),account=live.me,actor=live.emp&&live.emp.id,draft=live._na,modal=live.modal,version=++pickVersion,file=inp&&inp.files&&inp.files[0];
  const S={_skDoc:live._skDoc},toast=showToast,NativeReader=globalThis.FileReader;
  const current=()=>!DB&&!globalThis.__HR_STORAGE_BRIDGE&&pickVersion===version&&liveState().me===account&&liveState().emp?.id===actor&&liveState()._na===draft&&liveState().modal===modal&&sourceValue('at')==='sick'&&inp.files&&inp.files[0]===file;
  function FileReader(){const raw=new NativeReader(),self=this;self.result=null;self.onload=null;self.readAsDataURL=function(f){raw.onload=()=>{if(!current())return;self.result=raw.result;self.onload();liveState()._skDoc=S._skDoc;};raw.onerror=raw.onabort=()=>{if(current())showToast('დოკუმენტი ვერ წაიკითხა. აირჩიეთ ხელახლა.');};raw.readAsDataURL(f);};}
  const sourceSkDocPick=function(inp){const f=inp.files[0];S._skDoc=null;if(!f)return;
  if(!/^(image\/|application\/pdf)/.test(f.type)||f.size>1.5*1024*1024){toast('დაშვებულია ფოტო ან PDF, მაქს. 1.5 მბ');inp.value='';return}
  const r=new FileReader();r.onload=()=>{S._skDoc={name:f.name.slice(0,80),type:f.type,data:r.result}};r.readAsDataURL(f)};

  try{sourceSkDocPick(inp);}catch(e){showToast('დოკუმენტი ვერ წაიკითხა. აირჩიეთ ხელახლა.');throw e;}finally{liveState()._skDoc=S._skDoc;}
 };
 globalThis.__HR_SOURCE_SUBMIT_ATOMIC_V1=Object.freeze({version:1,mode:'original-local-only'});
})();
