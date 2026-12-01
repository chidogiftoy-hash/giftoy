/* LOCAL CANDIDATE ONLY. Original rules content/version and login stay unchanged.
 * Fix only a NEW rules acknowledgement in the original DB-null browser store.
 * One existing-key snapshot write commits acknowledgement + source audit before
 * either becomes visible in memory. No storage clear, fallback store or expiry.
 * Existing historical acknowledgements and provider/shared modes retain their
 * original handlers; this is not a global persistence or multi-tab transaction.
 */
(()=>{'use strict';
 if(globalThis.__HR_LOCAL_RULES_ACK_FIX_V1)return;
 const original=rulesAck;
 // Only the top-level collection order is presentation-dependent (the source
 // reportsView sorts col.audit in place). Keep every duplicate and every value
 // in each JSON-shaped record; nested arrays remain order-sensitive.
 const recordText=value=>JSON.stringify(value,(_key,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const sameRows=(a,b)=>a.length===b.length&&JSON.stringify(a.map(recordText).sort())===JSON.stringify(b.map(recordText).sort());
 rulesAck=async function(){
  // Never bypass an installed shared transport. Its canonical command owns the
  // atomic transaction; the original handler must run through its interception.
  if(DB||globalThis.__HR_STORAGE_BRIDGE)return original.apply(this,arguments);
  if(S.viewAs){toast('👁 მხოლოდ ნახვის რეჟიმი — ცვლილება არ შეინახა');return;}
  const employee=S.emp,docId='app_rules_'+RULES_VER;
  if(!employee||!employee.id)throw Object.assign(new Error('rules_ack_employee_unavailable'),{code:'rules_ack_employee_unavailable'});
  // Preserve the original treatment of existing history. Do not backdate,
  // upgrade versions, fabricate an audit, or silently rewrite historical rows.
  if(col.acks.some(a=>a.docId===docId&&a.employeeId===employee.id)){closeModal();return;}
  let acks,audits;
  try{
   const raw=localStorage.getItem('ghr-mem');let snapshot;
   if(raw===null){snapshot={};COLS.forEach(c=>snapshot[c]=col[c]);}
   else{
    snapshot=JSON.parse(raw);
    if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))throw new Error('rules_ack_storage_invalid');
    // Do not overwrite a newer tab's history or unrelated durable business
    // rows with this tab's cache. A stale history needs a fresh normal load,
    // not guessing/merging conflicting records. This is not cross-tab CAS.
    if(!Array.isArray(snapshot.acks)||!Array.isArray(snapshot.audit)||
       !sameRows(snapshot.acks,col.acks)||!sameRows(snapshot.audit,col.audit))throw new Error('rules_ack_storage_conflict');
   }
   const ack={id:uid(),docId,employeeId:employee.id,at:new Date().toISOString()};
   const auditRow={id:uid(),at:new Date().toISOString(),by:employee.id,byName:empName(employee),action:'rules.ack',detail:'მოხმარების წესი '+RULES_VER};
   if(col.acks.some(a=>a.id===ack.id)||col.audit.some(a=>a.id===auditRow.id))throw new Error('rules_ack_id_conflict');
   // Append to durable ordering, not the source renderer's sorted live array.
   acks=[...snapshot.acks,ack];audits=[...snapshot.audit,auditRow];
   snapshot.acks=acks;snapshot.audit=audits;
   const remoteStore=globalThis.HRSimulation||globalThis.HROwner; if(remoteStore)await remoteStore.commit(raw,JSON.stringify(snapshot));else localStorage.setItem('ghr-mem',JSON.stringify(snapshot));
  }catch(cause){
   S._persistErr=true;
   toast(cause.message==='rules_ack_storage_conflict'
    ?'გაცნობა არ დადასტურდა: შენახული ისტორია ამ გვერდისგან განსხვავდება. არსებული ჩანაწერები უცვლელია.'
    :'გაცნობა ვერ შეინახა ბრაუზერმა. ჩანაწერი არ დადასტურებულა; არსებული მონაცემები უცვლელია.');
   throw Object.assign(new Error('rules_ack_persist_failed'),{code:'rules_ack_persist_failed',cause});
  }
  // No await between the browser's synchronous commit and cache adoption.
  col.acks=acks;col.audit=audits;IDX_VER++;S._persistErr=false;
  S._ruAsked=true;closeModal();toast('დაფიქსირდა — გმადლობთ');
 };
 globalThis.__HR_LOCAL_RULES_ACK_FIX_V1=Object.freeze({version:1,mode:'original-local-only'});
})();
