/* DB-null browser-only terms response correction. No provider transaction claim.
 * Source-derived accept/decline/contract/audit and dossier shaping are staged
 * with lexical helpers, never a global dbSet interception. A single existing
 * ghr-mem write precedes cache adoption and original success UI.
 */
(()=>{'use strict';
 if(globalThis.__HR_SOURCE_TERMS_ATOMIC_V1)return;
 const originalAccept=acceptTerms,originalDecline=declineTerms,showToast=toast;
 const recordText=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const sameRows=(a,b)=>a.length===b.length&&JSON.stringify(a.map(recordText).sort())===JSON.stringify(b.map(recordText).sort());
 const clone=x=>JSON.parse(JSON.stringify(x));
 let pending=null;
 const periods=e=>e.employmentPeriods||[{from:e.hireDate,to:e.status==='terminated'?e.terminatedAt:null,unitId:e.unitId,positionId:e.positionId,reason:e.termReason||'',legacy:true}];
function shapeEmployee(id,data){const old=empOf(id);let next={...data,...(S._extra||{})};const reason=next._dossierReason||S._dossierReason||'არსებული მოდულის ცვლილება';delete next._dossierReason;if(old){const pp=periods(old).map(x=>({...x}));if(old.status==='terminated'&&next.status==='active'){if(pp.length&&!pp[pp.length-1].to)pp[pp.length-1].to=old.terminatedAt;pp.push({from:next.hireDate||todayISO(),to:null,unitId:next.unitId,positionId:next.positionId});next.employmentPeriods=pp;next.originalHireDate=old.originalHireDate||pp[0].from}else if(old.status!=='terminated'&&next.status==='terminated'){if(pp.length){pp[pp.length-1].to=next.terminatedAt;pp[pp.length-1].reason=next.termReason}next.employmentPeriods=pp}
 const changes=Object.keys(next).filter(k=>!['dossierAudit','dossierRecords','id'].includes(k)&&JSON.stringify(old[k])!==JSON.stringify(next[k])).map(k=>({field:k,old:old[k]??null,new:next[k]??null}));if(changes.length)next.dossierAudit=[...(old.dossierAudit||[]),{id:uid(),at:new Date().toISOString(),by:S.emp&&S.emp.id,byName:empName(S.emp),reason,changes}];}
return next;}
 async function execute(kind){
  if(S.viewAs){showToast('👁 მხოლოდ ნახვის რეჟიმი — ცვლილება არ შეინახა');return;}
  if(!S.emp||!S.emp.id)throw Object.assign(new Error('terms_employee_unavailable'),{code:'terms_employee_unavailable'});
  const account=S.me,employeeId=S.emp.id,accountText=recordText(S.me),extra=recordText(S._extra),reason=recordText(S._dossierReason);
  const before=Object.fromEntries(['employees','gendocs','audit'].map(c=>[c,clone(col[c])]));
  const writes=[],messages=[];
  const toast=text=>messages.push(text);
  const dbSet=async(c,id,data)=>{
   if(!['employees','gendocs','audit'].includes(c))throw Error('terms_unexpected_write');
   const next=c==='employees'?shapeEmployee(id,data):data,body=clone(next);delete body.id;
   if(writes.some(w=>w.c===c&&w.id===id))throw Error('terms_duplicate_write');
   writes.push({c,id,row:{id,...body},old:clone(byId(c,id)||null)});
  };
  async function acceptTerms(){const e=empOf(S.emp.id);const pt=e&&e.pendingTerms;if(!pt||!pt.fields){toast('ცვლილება არ არის');return}const before={};Object.keys(pt.fields).forEach(k=>before[k]=e[k]);const hist={at:new Date().toISOString(),status:'accepted',lines:Object.keys(pt.fields).map(k=>TERM_LBL[k]+': '+termVal(k,before[k])+' → '+termVal(k,pt.fields[k]))};const nw={...e,...pt.fields,pendingTerms:null,termsHistory:[...(e.termsHistory||[]),hist]};await dbSet('employees',e.id,nw);await regenContract(nw);await audit('terms.accepted',empName(nw)+': '+hist.lines.join('; '));toast('დადასტურდა — ხელშეკრულება განახლდა')}
async function declineTerms(){const e=empOf(S.emp.id);if(!e||!e.pendingTerms)return;const hist={at:new Date().toISOString(),status:'declined',lines:Object.keys(e.pendingTerms.fields||{}).map(k=>TERM_LBL[k]+': '+termVal(k,e.pendingTerms.fields[k]))};await dbSet('employees',e.id,{...e,pendingTerms:null,termsHistory:[...(e.termsHistory||[]),hist]});await audit('terms.declined',empName(e)+': '+hist.lines.join('; '));toast('უარყოფილია — პირობები უცვლელია')}
async function regenContract(e){const d=col.gendocs.find(x=>x.templateId==='contract_full'&&x.employeeId===e.id);if(!d)return;const text=fillForm(fillTpl(FULL_CONTRACT_BODY,e,{}),e);await dbSet('gendocs',d.id,{...d,text})}
async function audit(action,detail){await dbSet('audit',uid(),{at:new Date().toISOString(),by:S.emp?S.emp.id:'',byName:empName(S.emp),action,detail})}
  try{
   await(kind==='accept'?acceptTerms():declineTerms());
   if(!writes.length){messages.forEach(showToast);return;}
   if(!S.emp||S.emp.id!==employeeId||S.me!==account||recordText(S.me)!==accountText||S.viewAs||recordText(S._extra)!==extra||recordText(S._dossierReason)!==reason)throw Error('terms_context_changed');
   for(const c of Object.keys(before))if(!sameRows(before[c],col[c]))throw Error('terms_source_changed');
   const raw=localStorage.getItem('ghr-mem');let snapshot;
   if(raw===null)snapshot=Object.fromEntries(COLS.map(c=>[c,col[c]]));
   else{snapshot=JSON.parse(raw);if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))throw Error('terms_storage_invalid');for(const c of Object.keys(before))if(!Array.isArray(snapshot[c])||!sameRows(snapshot[c],before[c]))throw Error('terms_storage_conflict');}
   // All snapshots are detached until storage accepts the whole operation.
   for(const c of Object.keys(before))snapshot[c]=clone(snapshot[c]);
   for(const w of writes){const i=snapshot[w.c].findIndex(r=>r.id===w.id);if(w.c==='audit'&&i>=0)throw Error('terms_audit_id_conflict');if(i<0)snapshot[w.c].push(w.row);else snapshot[w.c][i]=w.row;}
   const remoteStore=globalThis.HRSimulation||globalThis.HROwner; if(remoteStore)await remoteStore.commit(raw,JSON.stringify(snapshot));else localStorage.setItem('ghr-mem',JSON.stringify(snapshot));
   // Synchronous commit/adoption, without a global optimistic-write interval.
   for(const c of Object.keys(before))col[c]=snapshot[c];
   if(S._extra)S._extra=null;IDX_VER++;S._persistErr=false;
  }catch(cause){S._persistErr=true;showToast('ცვლილება ვერ შეინახა. პირობები და ისტორია უცვლელია; სცადეთ ხელახლა.');throw Object.assign(new Error('terms_local_commit_failed'),{code:'terms_local_commit_failed',cause});}
  // Original automatic SMS is a separate simulated follow-up after successful
  // business persistence, exactly as the source dbSet wrapper. Not atomic or
  // a delivery receipt; a failed simulation never fabricates or undoes consent.
  if(!S._smsMute&&!S._imp)for(const w of writes)if(w.c==='employees'||w.c==='gendocs')smsOnSave(w.c,w.id,w.old,w.row).catch(e=>console.warn('sms',e));
  render();messages.forEach(showToast);
 }
 function run(kind,self,args){
  if(DB||globalThis.__HR_STORAGE_BRIDGE)return(kind==='accept'?originalAccept:originalDecline).apply(self,args);
  if(pending)return pending;
  const work=execute(kind);pending=work;work.finally(()=>{if(pending===work)pending=null;}).catch(()=>{});return work;
 }
 acceptTerms=async function(){return run('accept',this,arguments);};
 declineTerms=async function(){return run('decline',this,arguments);};
 globalThis.__HR_SOURCE_TERMS_ATOMIC_V1=Object.freeze({version:1,mode:'original-local-only'});
})();
