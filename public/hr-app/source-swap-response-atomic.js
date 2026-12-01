/* Original simulator: local-only swap request/colleague response staging. */
(()=>{'use strict';
 if(globalThis.__HR_SOURCE_SWAP_RESPONSE_ATOMIC_V1)return;
 const original={sendSwap,mateAnswer,mateNo},showToast=toast,showModal=openModal,closeSource=closeModal,sourceValue=val;
 const liveState=()=>S,liveCollections=()=>col,clone=x=>JSON.parse(JSON.stringify(x));
 const text=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const sameRows=(a,b)=>a.length===b.length&&JSON.stringify(a.map(text).sort())===JSON.stringify(b.map(text).sort());
 const touched=['swaps','notifications','audit'],reads=['employees','users','units','schedules','settings','applications','shifts'],pending=new Map(),sentForms=new WeakSet(),sentDrafts=new WeakSet();
 const context=s=>text({emp:s.emp,me:s.me,viewAs:s.viewAs,modal:s.modal,modalEmp:s.modalEmp,_sw:s._sw,_appCtx:s._appCtx,_swCtx:s._swCtx,_noSms:s._noSms,_smsMute:s._smsMute,_imp:s._imp,_newAppQuiet:s._newAppQuiet});
 async function execute(name,args){
  const live=liveState(),account=live.me,draft=live._sw,reviewedContext=context(live);
  if(!live.emp||live.viewAs)return;
  // Recheck the existing recipient/awaiting predicate at the delayed No callback.
  if(name==='mateNo'){const w=liveCollections().swaps.find(w=>w.id===args[0]);if(!w||w.status!=='awaiting_mate'||w.toId!==live.emp.id){showToast('მოთხოვნა შეიცვალა — გახსენი ხელახლა.');return;}}
  const names=name==='sendSwap'?['sw1','sw2','sw3','sw4']:name==='mateNo'?['mn']:[];
  const inputs=names.map(id=>({id,el:document.getElementById(id),value:sourceValue(id)}));
  const before=Object.fromEntries([...touched,...reads].map(c=>[c,clone(liveCollections()[c])]));
  const col=clone(before),S={...live,emp:clone(live.emp),me:live.me?clone(live.me):live.me,_sw:live._sw?clone(live._sw):live._sw};
  const effects=[],ui=[];
  const byId=(c,id)=>(col[c]||[]).find(r=>r.id===id),empOf=id=>byId('employees',id),val=id=>inputs.find(x=>x.id===id)?.value||'';
  const toast=message=>ui.push(['toast',message]),openModal=html=>ui.push(['modal',html]),closeModal=()=>ui.push(['close']);
  const dbSet=async(c,id,data)=>{
   if(!touched.includes(c))throw Error('swap_response_unexpected_write');
   const old=clone(byId(c,id)||null);if(c==='audit'&&old||c==='swaps'&&name==='sendSwap'&&old)throw Error('swap_response_id_conflict');
   const body=clone(data);delete body.id;const row={id,...body},i=col[c].findIndex(x=>x.id===id);if(i<0)col[c].push(row);else col[c][i]=row;
   effects.push({c,id,old,row,mute:!!S._smsMute,importing:!!S._imp});
  };
  const insertNotice=async(c,id,data)=>{if(c!=='notifications'||byId(c,id))throw Error('swap_response_notice_id_conflict');return dbSet(c,id,data);};
  const sendSms=async(_employee,_message,src)=>{if(src==='auto'||src==='swap')return null;throw Error('swap_response_unexpected_sms');};
  const H=(text)=>({at:new Date().toISOString(),by:S.emp.id,byName:empName(S.emp),text});
async function audit(action,detail){await dbSet('audit',uid(),{at:new Date().toISOString(),by:S.emp?S.emp.id:'',byName:empName(S.emp),action,detail})}
async function notifyM(employeeId,text,type,extra){return notify(employeeId,text,type,{...(extra||{}),space:'manage'})}
async function notify(employeeId,text,type,extra){await insertNotice('notifications',uid(),{employeeId,text,type:type||'info',at:new Date().toISOString(),read:false,...(extra||{})})}
{const _n=notify;notify=async function(employeeId,text,type,extra){await _n(employeeId,text,type,extra);const s=settings();if(s.smsAuto&&employeeId&&!S._noSms)await sendSms(employeeId,text,'auto')}}
{const _n=notify;notify=async function(to,text,type,extra){extra=extra||{};if(S._newAppQuiet&&!extra.appId)return;if(!extra.appId&&!extra.swapId&&S._appCtx)extra={...extra,appId:S._appCtx};return _n(to,text,type,extra)}}
{const _n=notify;notify=async function(to,text,type,extra){extra=extra||{};if(S._swCtx&&!extra.swapId&&!extra.appId)extra={...extra,swapId:S._swCtx};return _n(to,text,type,extra)}}
{const _n=notify;notify=async function(to,text,type,extra){if(extra&&extra.cover&&S._appCtx){const a=byId('applications',S._appCtx);if(a&&['sick','decret'].includes(a.type))text=text.split(APP_TYPES[a.type].l).join(typeForMate(a.type))}return _n(to,text,type,extra)}}
async function ngRead(k){const ids=col.notifications.filter(n=>n.employeeId===S.emp.id&&!n.read&&(k[0]==='a'?n.appId===k.slice(2):k[0]==='w'?n.swapId===k.slice(2):n.id===k.slice(2)));for(const n of ids)await dbSet('notifications',n.id,{...n,read:true})}
let sendSwap=async function(){const d=val('sw1'),to=val('sw2');if(!d||!to){toast('აირჩიე დღე და კოლეგა');return}const dB=val('sw3')||d;const w={id:uid(),fromId:S.emp.id,toId:to,dateA:d,dateB:dB,note:val('sw4'),status:'awaiting_mate',createdAt:new Date().toISOString(),deadline:null,history:[H('მოთხოვნა გაიგზავნა კოლეგას')]};
  const {issues}=swapPreview(w);w.coverageIssue=issues.length>0;await dbSet('swaps',w.id,w);S._noSms=true;await notify(to,`ცვლის გაცვლის მოთხოვნა — ${swapDetails(w)}`,'warn',{swapId:w.id});S._noSms=false;await sendSms(to,`CHIDO HR: ცვლის გაცვლის მოთხოვნა — ${swapDetails(w)}. უპასუხე პროგრამაში.`,'swap');await audit('swap.request',`${empName(S.emp)} ↔ ${empName(empOf(to))} ${d}`);closeModal();toast('გაიგზავნა კოლეგას')};

async function mateAnswer(id,yes){const w=byId('swaps',id);if(!w||w.status!=='awaiting_mate'||w.toId!==S.emp.id)return;
  if(yes){const upd={...w,status:'pending',mateAnswer:'yes',mateAnsweredAt:new Date().toISOString(),deadline:new Date(Date.now()+3600000).toISOString(),history:[...(w.history||[]),H('კოლეგა დათანხმდა')]};await dbSet('swaps',id,upd);
    const mgr=(empOf(w.fromId)||{}).managerId;const tos=mgr?[mgr]:col.users.filter(u=>u.role==='admin').map(u=>u.employeeId);for(const m of tos){S._noSms=true;await notify(m,`ცვლის გაცვლა — კოლეგა დათანხმდა, საჭიროა შენი დადასტურება (1 სთ-ში ავტომატურად დადასტურდება${w.coverageIssue?' — არა: ⚠ დაფარვის წესი':''}) — ${swapDetails(w)}`,'warn',{swapId:w.id});S._noSms=false;await sendSms(m,`CHIDO HR: ცვლის გაცვლა საჭიროებს დადასტურებას (1 სთ) — ${swapDetails(w)}`,'swap')};
    await notify(w.fromId,`${empName(S.emp)} დათანხმდა გაცვლას ${fmt(w.dateA)}; ელოდება მენეჯერს`,'ok');await audit('swap.mate_yes',`${empName(S.emp)} ${w.dateA}`);toast('თანხმობა გაიგზავნა მენეჯერთან')}
  else{openModal(`<h2>უარის მიზეზი</h2><p class="small muted">კომენტარი სავალდებულოა — ის მენეჯერსა და კოლეგას გაეგზავნება.</p><textarea id="mn" required></textarea><div class="row" style="margin-top:12px"><button class="btn danger" onclick="mateNo('${id}')">უარყოფა</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`)}}
async function mateNo(id){const w=byId('swaps',id);const c=(val('mn')||'').trim();if(!c){toast('დაწერე მიზეზი');return}
  await dbSet('swaps',id,{...w,status:'declined',mateAnswer:'no',mateComment:c,mateAnsweredAt:new Date().toISOString(),decidedAt:new Date().toISOString(),history:[...(w.history||[]),H('კოლეგამ უარყო: '+c)]});
  const mgr=(empOf(w.fromId)||{}).managerId;if(mgr)await notifyM(mgr,`ცვლის გაცვლა არ შესრულდა — ${empName(S.emp)}-მ უარყო: „${c}“ — ${swapDetails(w)}`,'bad');await notify(w.fromId,`${empName(S.emp)}-მ უარყო გაცვლა ${fmt(w.dateA)}: „${c}“`,'bad');await audit('swap.mate_no',`${empName(S.emp)} ${w.dateA}: ${c}`);closeModal();toast('უარი გაიგზავნა')}

const window={mateAnswer,mateNo};
['decide','decideSwap','coverAnswer','mateAnswer'].forEach(fn=>{const o=window[fn];if(typeof o!=='function')return;window[fn]=async function(id,...r){const k=(fn==='decideSwap'||fn==='mateAnswer'?'w:':'a:')+id;const res=await o(id,...r);try{await ngRead(k)}catch(e){}return res}});
['mateNo','decideSwap','cancelSwap'].forEach(fn=>{const o=window[fn];if(typeof o!=='function')return;window[fn]=async function(id,...r){const p=S._swCtx;S._swCtx=id;try{return await o(id,...r)}finally{S._swCtx=p}}});
mateAnswer=window.mateAnswer;mateNo=window.mateNo;
{const _m=mateAnswer;mateAnswer=async function(id,yes){const w=byId('swaps',id);if(!w||!w.permanent)return _m(id,yes);if(w.status!=='awaiting_mate'||w.toId!==S.emp.id)return;if(!yes)return _m(id,yes);
  await dbSet('swaps',id,{...w,status:'pending',mateAnswer:'yes',mateAnsweredAt:new Date().toISOString(),deadline:null,history:[...(w.history||[]),H('კოლეგა დათანხმდა')]});
  const mgr=(empOf(w.fromId)||{}).managerId;const tos=mgr?[mgr]:col.users.filter(u=>u.role==='admin').map(u=>u.employeeId);for(const m of tos)await notify(m,`მუდმივი გაცვლა — კოლეგა დათანხმდა, საჭიროა შენი დადასტურება: ${swapDetails(w)}`,'warn',{swapId:id});
  await notify(w.fromId,`${empName(S.emp)} დაგეთანხმა მუდმივ გაცვლაზე; ელოდება მენეჯერს`,'ok',{swapId:id});toast('თანხმობა გაიგზავნა მენეჯერთან')}}

{const _s=sendSwap;sendSwap=async function(){if(!S._sw||!S._sw.pay)return _s();const d=val('sw1'),to=val('sw2');const amt=Math.round((+S._sw.amt||0)*100)/100;if(!d||!to){toast('აირჩიე დღე და კოლეგა');return}if(!(amt>0)){toast('მიუთითე თანხა');return}
  const sh=shiftAt(S.emp.id,d);const w={id:uid(),fromId:S.emp.id,toId:to,dateA:d,dateB:d,note:val('sw4'),status:'awaiting_mate',pay:{amount:amt,hours:sh?swHours(d,sh.scheduleId):0},createdAt:new Date().toISOString(),deadline:null,history:[H(`მოთხოვნა გაიგზავნა კოლეგას — ფულადი ანაზღაურება ${amt} ₾`)]};
  if(shiftAt(to,d)){toast('კოლეგას ამ დღეს უკვე აქვს ცვლა');return}
  const {issues}=swapPreview(w);w.coverageIssue=issues.length>0;await dbSet('swaps',w.id,w);S._noSms=true;await notify(to,`💵 ცვლის აღება ფულადი ანაზღაურებით — ${swapDetails(w)}`,'warn',{swapId:w.id});S._noSms=false;
  try{await sendSms(to,`CHIDO HR: ${empName(S.emp)} გთავაზობს თავის ცვლას ${fmt(d)} — ${amt} ₾. უპასუხე პროგრამაში.`,'swap')}catch(e){}
  await audit('swap.paid.request',`${empName(S.emp)} → ${empName(empOf(to))} ${d} · ${amt} ₾`);closeModal();toast('გაიგზავნა კოლეგას')}}

  try{
   await ({sendSwap,mateAnswer,mateNo}[name])(...args);
   const current=liveState();
   if(DB||globalThis.__HR_STORAGE_BRIDGE||current.me!==account||current._sw!==draft||context(current)!==reviewedContext)throw Error('swap_response_context_changed');
   for(const i of inputs)if(document.getElementById(i.id)!==i.el||sourceValue(i.id)!==i.value)throw Error('swap_response_draft_changed');
   if(!effects.length){for(const[k,v]of ui)k==='close'?closeSource():(k==='modal'?showModal:showToast)(v);return;}
   for(const c of Object.keys(before))if(!sameRows(before[c],liveCollections()[c]))throw Error('swap_response_source_changed');
   const raw=localStorage.getItem('ghr-mem');let snapshot;
   if(raw===null)snapshot=Object.fromEntries(COLS.map(c=>[c,liveCollections()[c]]));
   else{snapshot=JSON.parse(raw);if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))throw Error('swap_response_storage_invalid');for(const c of Object.keys(before))if(!Array.isArray(snapshot[c])||!sameRows(snapshot[c],before[c]))throw Error('swap_response_storage_conflict');}
   for(const c of touched)snapshot[c]=clone(snapshot[c]);
   for(const e of effects){const i=snapshot[e.c].findIndex(x=>x.id===e.id);if(i<0)snapshot[e.c].push(e.row);else snapshot[e.c][i]=e.row;}
   const remoteStore=globalThis.HRSimulation||globalThis.HROwner; if(remoteStore)await remoteStore.commit(raw,JSON.stringify(snapshot));else localStorage.setItem('ghr-mem',JSON.stringify(snapshot));
   for(const c of touched)liveCollections()[c]=snapshot[c];IDX_VER++;
   if(name==='sendSwap'){if(inputs[0]?.el)sentForms.add(inputs[0].el);if(draft&&typeof draft==='object')sentDrafts.add(draft);}
   for(const k of['_noSms','_smsMute','_swCtx'])if(Object.prototype.hasOwnProperty.call(S,k))current[k]=S[k];current._persistErr=false;
  }catch(cause){liveState()._persistErr=true;showToast('გაცვლის პასუხი ვერ შეინახა. მონაცემები უცვლელია; სცადეთ ხელახლა.');throw Object.assign(new Error('swap_response_local_commit_failed'),{code:'swap_response_local_commit_failed',cause});}
  // Retain the source post-save SMS simulation separately from the business commit.
  for(const e of effects)if(e.c==='swaps'&&!e.mute&&!e.importing)smsOnSave(e.c,e.id,e.old,e.row).catch(err=>console.warn('sms',err));
  if(!ui.some(([k])=>k==='close'||k==='modal'))render();for(const[k,v]of ui)k==='close'?closeSource():(k==='modal'?showModal:showToast)(v);
 }
 function wrap(name){return async function(...args){if(DB||globalThis.__HR_STORAGE_BRIDGE)return original[name].apply(this,args);if(name==='sendSwap'&&(sentForms.has(document.getElementById('sw1'))||sentDrafts.has(liveState()._sw)))return;const key=name==='sendSwap'?'send':'mate:'+args[0];if(pending.has(key))return pending.get(key);const p=execute(name,args);pending.set(key,p);p.finally(()=>{if(pending.get(key)===p)pending.delete(key);}).catch(()=>{});return p;};}
 sendSwap=wrap('sendSwap');mateAnswer=wrap('mateAnswer');mateNo=wrap('mateNo');
 globalThis.__HR_SOURCE_SWAP_RESPONSE_ATOMIC_V1=Object.freeze({version:1,mode:'original-local-only'});
})();
