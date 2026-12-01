/* Original v27 DB-null claim/cancel only. Source UI, keys and source effects
 * retained; no server transaction, cross-tab CAS or provider guarantee.
 */
(()=>{'use strict';
 if(globalThis.__HR_SOURCE_OPEN_SHIFT_ATOMIC_V1)return;
 const originalClaim=claimOpenShift,originalCancel=cancelOpenShift,showToast=toast,confirm=askYes;
 const liveState=()=>S,liveCollections=()=>col;
 const recordText=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const sameRows=(a,b)=>a.length===b.length&&JSON.stringify(a.map(recordText).sort())===JSON.stringify(b.map(recordText).sort());
 const clone=x=>JSON.parse(JSON.stringify(x));
 const pending=new Map();
 const touched=['openshift','shifts','audit','notifications'];
 const readCollections=['employees','users','units','schedules','settings'];
 const context=s=>recordText({emp:s.emp,me:s.me,viewAs:s.viewAs,_appCtx:s._appCtx,_swCtx:s._swCtx,_newAppQuiet:s._newAppQuiet,_noSms:s._noSms,_smsMute:s._smsMute,_imp:s._imp});
 const stale=()=>showToast('ჩანაწერი შეიცვალა. გახსენით ხელახლა და გადაამოწმეთ.');
 function prepare(kind,id){
  const live=liveState(),source=liveCollections(),o=byId('openshift',id);
  if(!live.emp||live.viewAs||!o||o.status!=='open')return Promise.resolve();
  const account=live.me,reviewed=recordText(o),reviewedContext=context(live);
  // Private immutable actor/context capture. Never freeze/replace global S.emp.
  const S={...live,emp:clone(live.emp),me:live.me?clone(live.me):live.me};
  const col=Object.fromEntries([...touched,...readCollections].map(c=>[c,clone(source[c])]));
  const messages=[],writes=[];
  const toast=text=>messages.push(text);
  const dbSet=async(c,rowId,data)=>{
   if(!touched.includes(c))throw Error('open_shift_unexpected_write');
   const body=clone(data);delete body.id;
   if(writes.some(w=>w.c===c&&w.id===rowId))throw Error('open_shift_duplicate_write');
   writes.push({c,id:rowId,row:{id:rowId,...body},old:clone((col[c]||[]).find(r=>r.id===rowId)||null)});
  };
  const dbDel=async(c,rowId)=>{if(c!=='openshift')throw Error('open_shift_unexpected_delete');writes.push({c,id:rowId,deleted:true,old:clone(col[c].find(r=>r.id===rowId)||null)});};
  // The final original sendSms wrapper already skips the obsolete auto path.
  // No provider operation may run while business effects are only staged.
  const sendSms=async(_employee,_text,src)=>{if(src==='auto'||src==='swap')return null;throw Error('open_shift_unexpected_sms');};
  async function audit(action,detail){await dbSet('audit',uid(),{at:new Date().toISOString(),by:S.emp?S.emp.id:'',byName:empName(S.emp),action,detail})}
async function notifyM(employeeId,text,type,extra){return notify(employeeId,text,type,{...(extra||{}),space:'manage'})}
async function notify(employeeId,text,type,extra){await dbSet('notifications',uid(),{employeeId,text,type:type||'info',at:new Date().toISOString(),read:false,...(extra||{})})}
{const _n=notify;notify=async function(employeeId,text,type,extra){await _n(employeeId,text,type,extra);const s=settings();if(s.smsAuto&&employeeId&&!S._noSms)await sendSms(employeeId,text,'auto')}}
{const _n=notify;notify=async function(to,text,type,extra){extra=extra||{};if(S._newAppQuiet&&!extra.appId)return;if(!extra.appId&&!extra.swapId&&S._appCtx)extra={...extra,appId:S._appCtx};return _n(to,text,type,extra)}}
{const _n=notify;notify=async function(to,text,type,extra){extra=extra||{};if(S._swCtx&&!extra.swapId&&!extra.appId)extra={...extra,swapId:S._swCtx};return _n(to,text,type,extra)}}
{const _n=notify;notify=async function(to,text,type,extra){if(extra&&extra.cover&&S._appCtx){const a=byId('applications',S._appCtx);if(a&&['sick','decret'].includes(a.type))text=text.split(APP_TYPES[a.type].l).join(typeForMate(a.type))}return _n(to,text,type,extra)}}
  async function commit(callback){
   const state=liveState(),current=byId('openshift',id);
   if(DB||globalThis.__HR_STORAGE_BRIDGE||state.me!==account||context(state)!==reviewedContext||!current||current.status!=='open'||recordText(current)!==reviewed){stale();return;}
   if(kind==='claim'&&shiftAt(S.emp.id,current.date)){showToast('ამ დღეს უკვე გაქვს ცვლა');return;}
   const keys=['open:'+id,...(kind==='claim'?['day:'+S.emp.id+':'+current.date]:[])];
   const same=pending.get(keys[0]);if(same&&same.kind===kind&&same.actor===S.emp.id)return same.promise;
   if(keys.some(k=>pending.has(k))){showToast('მოქმედება ჯერ სრულდება. დაელოდეთ.');return;}
   const before=Object.fromEntries([...touched,...readCollections].map(c=>[c,clone(liveCollections()[c])]));
   // Source notification metadata/lookup arrays are refreshed at confirmation,
   // while the reviewed row and actor remain bound to the original prompt.
   for(const c of Object.keys(before))col[c]=clone(before[c]);
   writes.length=0;messages.length=0;
   const execute=async()=>{
    try{
     await callback();
     const live=liveState();
     if(DB||globalThis.__HR_STORAGE_BRIDGE||live.me!==account||context(live)!==reviewedContext)throw Error('open_shift_context_changed');
     for(const c of Object.keys(before))if(!sameRows(before[c],liveCollections()[c]))throw Error('open_shift_source_changed');
     // Explicitly recheck same-day assignment after every staged async effect.
     if(kind==='claim'&&shiftAt(S.emp.id,current.date))throw Error('open_shift_source_changed');
     const raw=localStorage.getItem('ghr-mem');let snapshot;
     if(raw===null)snapshot=Object.fromEntries(COLS.map(c=>[c,liveCollections()[c]]));
     else{snapshot=JSON.parse(raw);if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))throw Error('open_shift_storage_invalid');for(const c of Object.keys(before))if(!Array.isArray(snapshot[c])||!sameRows(snapshot[c],before[c]))throw Error('open_shift_storage_conflict');}
     for(const c of touched)snapshot[c]=clone(snapshot[c]);
     for(const w of writes){const i=snapshot[w.c].findIndex(r=>r.id===w.id);if(w.deleted){if(i<0)throw Error('open_shift_source_changed');snapshot[w.c].splice(i,1);}else{if(['audit','notifications'].includes(w.c)&&i>=0)throw Error('open_shift_id_conflict');if(i<0)snapshot[w.c].push(w.row);else snapshot[w.c][i]=w.row;}}
     const remoteStore=globalThis.HRSimulation||globalThis.HROwner; if(remoteStore)await remoteStore.commit(raw,JSON.stringify(snapshot));else localStorage.setItem('ghr-mem',JSON.stringify(snapshot));
     // No await between the single durable write and complete cache adoption.
     for(const c of touched)liveCollections()[c]=snapshot[c];IDX_VER++;live._persistErr=false;
    }catch(cause){liveState()._persistErr=true;showToast('ღია ცვლის მოქმედება ვერ შეინახა. ჩანაწერები უცვლელია; სცადეთ ხელახლა.');throw Object.assign(new Error('open_shift_local_commit_failed'),{code:'open_shift_local_commit_failed',cause});}
    // Original shift-message batching remains a separate post-commit follow-up.
    if(!S._smsMute&&!S._imp)for(const w of writes)if(w.c==='shifts'&&!w.deleted)smsOnSave(w.c,w.id,w.old,w.row).catch(e=>console.warn('sms',e));
    render();messages.forEach(showToast);
   };
   const operation={kind,actor:S.emp.id,promise:null};
   const promise=execute();operation.promise=promise;keys.forEach(k=>pending.set(k,operation));
   promise.finally(()=>keys.forEach(k=>{if(pending.get(k)===operation)pending.delete(k);})).catch(()=>{});
   return promise;
  }
  const askYes=(question,callback)=>confirm(question,()=>commit(callback));
  async function claimOpenShift(id){const o=byId('openshift',id);if(!o||o.status!=='open')return;
  if(shiftAt(S.emp.id,o.date)){toast('ამ დღეს უკვე გაქვს ცვლა');return}
  askYes(`${fmt(o.date)} ${(byId('schedules',o.scheduleId)||{}).name} ცვლის აღება? `,async()=>{
    await dbSet('openshift',id,{...o,status:'claimed',claimedBy:S.emp.id,claimedAt:new Date().toISOString()});
    await dbSet('shifts','os5_'+S.emp.id+'_'+o.date,{employeeId:S.emp.id,date:o.date,scheduleId:o.scheduleId,gen:'open'});
    await audit('openshift.claim',`${fmt(o.date)} ${(byId('schedules',o.scheduleId)||{}).name}`);
    const mgr=S.emp.managerId||(col.users.find(u=>u.role==='admin')||{}).employeeId;if(mgr)await notifyM(mgr,`✅ ${empName(S.emp)}-მ აიღო ღია ცვლა — ${unitName(o.unitId)}, ${fmt(o.date)}`,'ok');
    toast('ცვლა აღებულია — იხილე გრაფიკი')})}
async function cancelOpenShift(id){const o=byId('openshift',id);if(!o)return;askYes('ღია ცვლის გაუქმება?',async()=>{await dbDel('openshift',id);await audit('openshift.cancel',fmt(o.date));toast('გაუქმდა')})}

  const result=(kind==='claim'?claimOpenShift:cancelOpenShift)(id);
  // Validation before opening the unchanged original prompt stays immediate.
  messages.splice(0).forEach(showToast);return result;
 }
 claimOpenShift=async function(id){if(DB||globalThis.__HR_STORAGE_BRIDGE)return originalClaim.apply(this,arguments);return prepare('claim',id);};
 cancelOpenShift=async function(id){if(DB||globalThis.__HR_STORAGE_BRIDGE)return originalCancel.apply(this,arguments);return prepare('cancel',id);};
 globalThis.__HR_SOURCE_OPEN_SHIFT_ATOMIC_V1=Object.freeze({version:1,mode:'original-local-only'});
})();
