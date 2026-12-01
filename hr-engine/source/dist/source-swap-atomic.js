/* Original v27 DB-null decideSwap correction. No new approval/pay/rest policy.
 * Source-derived callbacks stage privately; one existing ghr-mem commit.
 */
(()=>{'use strict';
 if(globalThis.__HR_SOURCE_SWAP_ATOMIC_V1)return;
 const original=decideSwap,showToast=toast,showModal=openModal;
 const liveState=()=>S,liveCollections=()=>col;
 const clone=x=>JSON.parse(JSON.stringify(x));
 const recordText=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const sameRows=(a,b)=>a.length===b.length&&JSON.stringify(a.map(recordText).sort())===JSON.stringify(b.map(recordText).sort());
 const pending=new Map(),touched=['swaps','shifts','employees','audit','notifications'],reads=['users','units','schedules','settings','applications'];
 const context=s=>recordText({emp:s.emp,me:s.me,viewAs:s.viewAs,_appCtx:s._appCtx,_swCtx:s._swCtx,_newAppQuiet:s._newAppQuiet,_noSms:s._noSms,_smsMute:s._smsMute,_imp:s._imp,_extra:s._extra,_dossierReason:s._dossierReason});
 async function execute(id,st,auto){
  const live=liveState(),account=live.me,reviewedContext=context(live);
  if(!live.emp||live.viewAs)return;
  const before=Object.fromEntries([...touched,...reads].map(c=>[c,clone(liveCollections()[c])]));
  const col=clone(before),S={...live,emp:clone(live.emp),me:live.me?clone(live.me):live.me,_extra:live._extra?clone(live._extra):live._extra};
  const effects=[],ui=[];
  const byId=(c,key)=>(col[c]||[]).find(r=>r.id===key),empOf=key=>byId('employees',key);
  const toast=text=>ui.push(['toast',text]),openModal=text=>ui.push(['modal',text]);
  const periods=e=>e.employmentPeriods||[{from:e.hireDate,to:e.status==='terminated'?e.terminatedAt:null,unitId:e.unitId,positionId:e.positionId,reason:e.termReason||'',legacy:true}];
function shapeEmployee(id,data){const old=empOf(id);let next={...data,...(S._extra||{})};const reason=next._dossierReason||S._dossierReason||'არსებული მოდულის ცვლილება';delete next._dossierReason;if(old){const pp=periods(old).map(x=>({...x}));if(old.status==='terminated'&&next.status==='active'){if(pp.length&&!pp[pp.length-1].to)pp[pp.length-1].to=old.terminatedAt;pp.push({from:next.hireDate||todayISO(),to:null,unitId:next.unitId,positionId:next.positionId});next.employmentPeriods=pp;next.originalHireDate=old.originalHireDate||pp[0].from}else if(old.status!=='terminated'&&next.status==='terminated'){if(pp.length){pp[pp.length-1].to=next.terminatedAt;pp[pp.length-1].reason=next.termReason}next.employmentPeriods=pp}
 const changes=Object.keys(next).filter(k=>!['dossierAudit','dossierRecords','id'].includes(k)&&JSON.stringify(old[k])!==JSON.stringify(next[k])).map(k=>({field:k,old:old[k]??null,new:next[k]??null}));if(changes.length)next.dossierAudit=[...(old.dossierAudit||[]),{id:uid(),at:new Date().toISOString(),by:S.emp&&S.emp.id,byName:empName(S.emp),reason,changes}];}
return next;}
  const dbSet=async(c,key,data)=>{
   if(!touched.includes(c))throw Error('swap_unexpected_write');
   const old=clone(byId(c,key)||null),body=clone(c==='employees'?shapeEmployee(key,data):data);delete body.id;
   const i=col[c].findIndex(r=>r.id===key);if(c==='audit'&&i>=0)throw Error('swap_audit_id_conflict');
   const row={id:key,...body};if(i<0)col[c].push(row);else col[c][i]=row;
   effects.push({c,id:key,row,old,mute:!!S._smsMute,importing:!!S._imp});if(c==='employees'&&S._extra)S._extra=null;
  };
  const insertNotice=async(c,key,data)=>{if(c!=='notifications'||byId(c,key))throw Error('swap_notice_id_conflict');return dbSet(c,key,data);};
  const dbDel=async(c,key)=>{if(c!=='shifts')throw Error('swap_unexpected_delete');const old=clone(byId(c,key)||null);col[c]=col[c].filter(r=>r.id!==key);effects.push({c,id:key,old,deleted:true,mute:!!S._smsMute,importing:!!S._imp});};
  const sendSms=async(_employee,_text,src)=>{if(src==='auto'||src==='swap')return null;throw Error('swap_unexpected_sms');};
  const H=(text)=>({at:new Date().toISOString(),by:S.emp.id,byName:empName(S.emp),text});
async function audit(action,detail){await dbSet('audit',uid(),{at:new Date().toISOString(),by:S.emp?S.emp.id:'',byName:empName(S.emp),action,detail})}
async function notifyM(employeeId,text,type,extra){return notify(employeeId,text,type,{...(extra||{}),space:'manage'})}
async function notify(employeeId,text,type,extra){await insertNotice('notifications',uid(),{employeeId,text,type:type||'info',at:new Date().toISOString(),read:false,...(extra||{})})}
{const _n=notify;notify=async function(employeeId,text,type,extra){await _n(employeeId,text,type,extra);const s=settings();if(s.smsAuto&&employeeId&&!S._noSms)await sendSms(employeeId,text,'auto')}}
{const _n=notify;notify=async function(to,text,type,extra){extra=extra||{};if(S._newAppQuiet&&!extra.appId)return;if(!extra.appId&&!extra.swapId&&S._appCtx)extra={...extra,appId:S._appCtx};return _n(to,text,type,extra)}}
{const _n=notify;notify=async function(to,text,type,extra){extra=extra||{};if(S._swCtx&&!extra.swapId&&!extra.appId)extra={...extra,swapId:S._swCtx};return _n(to,text,type,extra)}}
{const _n=notify;notify=async function(to,text,type,extra){if(extra&&extra.cover&&S._appCtx){const a=byId('applications',S._appCtx);if(a&&['sick','decret'].includes(a.type))text=text.split(APP_TYPES[a.type].l).join(typeForMate(a.type))}return _n(to,text,type,extra)}}
async function ngRead(k){const ids=col.notifications.filter(n=>n.employeeId===S.emp.id&&!n.read&&(k[0]==='a'?n.appId===k.slice(2):k[0]==='w'?n.swapId===k.slice(2):n.id===k.slice(2)));for(const n of ids)await dbSet('notifications',n.id,{...n,read:true})}
async function applySwap(w){const a=shiftAt(w.fromId,w.dateA),b=shiftAt(w.toId,w.dateB);const as=a?a.scheduleId:null,bs=b?b.scheduleId:null;
  if(a)await dbDel('shifts',a.id);if(b)await dbDel('shifts',b.id);
  if(bs)await dbSet('shifts',uid(),{employeeId:w.fromId,date:w.dateB,scheduleId:bs,swapId:w.id});if(as)await dbSet('shifts',uid(),{employeeId:w.toId,date:w.dateA,scheduleId:as,swapId:w.id})}
async function decideSwap(id,st,auto){const w=byId('swaps',id);if(!w||!['pending','awaiting_mate'].includes(w.status))return;if(st==='approved'&&w.status!=='pending'&&auto){toast('ჯერ კოლეგის თანხმობაა საჭირო');return}const by=auto?'auto':S.emp.id;
  if(st==='approved')await applySwap(w);
  await dbSet('swaps',id,{...w,status:st,decidedBy:by,decidedAt:new Date().toISOString(),history:[...(w.history||[]),auto?{at:new Date().toISOString(),by:'auto',byName:'სისტემა',text:'ავტომატურად დადასტურდა (1 სთ გავიდა)'}:H(SWAP_ST[st][0])]});
  const txt=`ცვლის გაცვლა ${fmt(w.dateA)} ↔ ${fmt(w.dateB)}: ${SWAP_ST[st][0]}${auto?' (ავტომატურად)':''}`;S._noSms=true;await notify(w.fromId,txt,st==='approved'?'ok':'bad');await notify(w.toId,txt,st==='approved'?'ok':'bad');S._noSms=false;
  await audit('swap.'+st,`${empName(empOf(w.fromId))} ↔ ${empName(empOf(w.toId))}${auto?' auto':''}`);if(!auto)toast(SWAP_ST[st][0])}

const window={decideSwap};
['decide','decideSwap','coverAnswer','mateAnswer'].forEach(fn=>{const o=window[fn];if(typeof o!=='function')return;window[fn]=async function(id,...r){const k=(fn==='decideSwap'||fn==='mateAnswer'?'w:':'a:')+id;const res=await o(id,...r);try{await ngRead(k)}catch(e){}return res}});
['mateNo','decideSwap','cancelSwap'].forEach(fn=>{const o=window[fn];if(typeof o!=='function')return;window[fn]=async function(id,...r){const p=S._swCtx;S._swCtx=id;try{return await o(id,...r)}finally{S._swCtx=p}}});
decideSwap=window.decideSwap;
{const _d=decideSwap;decideSwap=async function(id,st,auto){const w=byId('swaps',id);if(w&&st==='approved'){const iss=swapRestIssues(w);if(iss.length){if(!auto)toast('⚠ გაცვლა არღვევს დასვენებას (შრ. კოდ. მუხ. 24): '+iss[0]);return}}return _d(id,st,auto)}}
{const _ap=applySwap;applySwap=async function(w){if(!w.permanent)return _ap(w);const {ch}=permPlan(w);
  for(const c of ch){if(c.sa&&c.vb)await dbSet('shifts',c.sa.id,{...c.sa,scheduleId:c.vb,permSwap:w.id});else if(c.sa)await dbDel('shifts',c.sa.id);
    if(c.sb&&c.va)await dbSet('shifts',c.sb.id,{...c.sb,scheduleId:c.va,permSwap:w.id});else if(c.sb)await dbDel('shifts',c.sb.id);
    if(!c.sa&&c.vb)await dbSet('shifts',uid(),{employeeId:w.fromId,date:c.d,scheduleId:c.vb,auto:!!(c.sb&&c.sb.auto),permSwap:w.id});
    if(!c.sb&&c.va)await dbSet('shifts',uid(),{employeeId:w.toId,date:c.d,scheduleId:c.va,auto:!!(c.sa&&c.sa.auto),permSwap:w.id})}
  /* automatic schedules follow the people: each gets the other's cycle */
  const ea=empOf(w.fromId),eb=empOf(w.toId);if(ea&&eb&&(ea.autoPat||eb.autoPat)){S._smsMute=true;try{const pa=ea.autoPat,pb=eb.autoPat;const x={...ea},y={...eb};delete x.autoPat;delete y.autoPat;if(pb)x.autoPat={...pb,att:pa?pa.att:false};if(pa)y.autoPat={...pa,att:pb?pb.att:false};await dbSet('employees',ea.id,x);await dbSet('employees',eb.id,y)}finally{S._smsMute=false}}
  await audit('swap.permanent',`${empName(ea)} ↔ ${empName(eb)} ${fmt(w.dateA)}-დან · ${ch.length} დღე`)}}

{const _d=decideSwap;decideSwap=async function(id,st,auto){const w=byId('swaps',id);if(w&&w.permanent){if(auto)return;if(st==='approved'){const {iss}=permPlan(w);if(iss.length){openModal(`<div class="ci-m"><span class="ci-ic geo-bad">${SCH.permswap[1]}</span><h2>გაცვლა ვერ დადასტურდება</h2><p>ერთმანეთის გრაფიკზე გადასვლისას დასვენების წესი ირღვევა (შრ. კოდ. მუხ. 24):</p><div class="lv-rule bad" style="text-align:left">${iss.slice(0,6).map(esc).join('<br>')}</div><p class="small muted">შეცვალე გაცვლის დაწყების თარიღი ან გრაფიკი გარდამავალ დღეებში.</p><div class="ci-b"><button class="btn primary" onclick="closeModal()">კარგი</button></div></div>`);return}}}return _d(id,st,auto)}}
const priorDecideSwap=decideSwap;
decideSwap=async function(id,st,auto){const w=byId('swaps',id);if(w&&st==='approved'&&w.status!=='pending'){toast('ჯერ კოლეგის თანხმობაა საჭირო');return;}return priorDecideSwap(id,st,auto);};
  try{
   await decideSwap(id,st,auto);
   if(!effects.length){for(const [kind,text]of ui)(kind==='modal'?showModal:showToast)(text);return;}
   const current=liveState();
   if(DB||globalThis.__HR_STORAGE_BRIDGE||current.me!==account||context(current)!==reviewedContext)throw Error('swap_context_changed');
   for(const c of Object.keys(before))if(!sameRows(before[c],liveCollections()[c]))throw Error('swap_source_changed');
   const raw=localStorage.getItem('ghr-mem');let snapshot;
   if(raw===null)snapshot=Object.fromEntries(COLS.map(c=>[c,liveCollections()[c]]));
   else{snapshot=JSON.parse(raw);if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))throw Error('swap_storage_invalid');for(const c of Object.keys(before))if(!Array.isArray(snapshot[c])||!sameRows(snapshot[c],before[c]))throw Error('swap_storage_conflict');}
   for(const c of touched)snapshot[c]=clone(snapshot[c]);
   for(const e of effects){const i=snapshot[e.c].findIndex(r=>r.id===e.id);if(e.deleted){if(i>=0)snapshot[e.c].splice(i,1);}else if(i<0)snapshot[e.c].push(e.row);else snapshot[e.c][i]=e.row;}
   const remoteStore=globalThis.HRSimulation||globalThis.HROwner; if(remoteStore)await remoteStore.commit(raw,JSON.stringify(snapshot));else localStorage.setItem('ghr-mem',JSON.stringify(snapshot));
   for(const c of touched)liveCollections()[c]=snapshot[c];IDX_VER++;
   // Source private flags are adopted only after success, never global identity.
   for(const k of['_noSms','_smsMute','_swCtx','_extra'])if(Object.prototype.hasOwnProperty.call(S,k))current[k]=S[k];
   current._persistErr=false;
  }catch(cause){liveState()._persistErr=true;showToast('გაცვლის გადაწყვეტილება ვერ შეინახა. ჩანაწერები უცვლელია; სცადეთ ხელახლა.');throw Object.assign(new Error('swap_local_commit_failed'),{code:'swap_local_commit_failed',cause});}
  // Preserve source post-save simulation/batching, outside the business commit.
  for(const e of effects)if(!e.mute&&!e.importing){if(e.deleted&&e.old)sxShift(e.old.employeeId,e.old.date,e.old.scheduleId,null);else if(['shifts','employees','swaps'].includes(e.c))smsOnSave(e.c,e.id,e.old,e.row).catch(err=>console.warn('sms',err));}
  render();for(const [kind,text]of ui)(kind==='modal'?showModal:showToast)(text);
 }
 decideSwap=async function(id,st,auto){
  if(DB||globalThis.__HR_STORAGE_BRIDGE)return original.apply(this,arguments);
  if(pending.has(id))return pending.get(id);
  const work=execute(id,st,auto);pending.set(id,work);work.finally(()=>{if(pending.get(id)===work)pending.delete(id);}).catch(()=>{});return work;
 };
 globalThis.__HR_SOURCE_SWAP_ATOMIC_V1=Object.freeze({version:1,mode:'original-local-only'});
})();
