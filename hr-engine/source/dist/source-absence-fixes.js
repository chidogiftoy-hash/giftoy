/* Original simulator only: one existing ghr-mem write commits review/payroll/audit.
 * Provider/shared writers are preserved, not claimed atomic. No salary cap/rate,
 * historical payroll backfill, storage clear, new store or guessed legacy link. */
(()=>{'use strict';
 if(globalThis.__HR_SOURCE_ABSENCE_FIX_V1)return;
 const originalAct=window.vioAct,originalAmount=window.vioAmtSave;
 const clone=x=>JSON.parse(JSON.stringify(x));
 const canonical=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const sameRows=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&JSON.stringify(a.map(canonical).sort())===JSON.stringify(b.map(canonical).sort());
 const fail=code=>{throw Object.assign(new Error(code),{code});};
 const measure=m=>({exc:'საპატიო',ded:'დაქვითვა',fine:'დაჯარიმება',reprimand:'საყვედური',remark:'შენიშვნა'}[m]||'');
 const label=(m,kind,date)=>measure(m)+' ('+(kind==='late'?'დაგვიანება':'გაცდენა')+' '+fmt(date)+')';
 function one(rows,id){const found=rows.filter(x=>x.id===id);if(found.length>1)fail('absence_record_ambiguous');return found[0]||null;}
 function upsert(rows,id,data){const i=rows.findIndex(x=>x.id===id),out=rows.slice();if(i<0)out.push(data);else out[i]=data;return out;}
 async function commit(eid,date,kind,action,value){
  if(S.viewAs){toast('👁 მხოლოდ ნახვის რეჟიმი — ცვლილება არ შეინახა');return{changed:false,viewOnly:true};}
  if(!S.emp||!S.emp.id||!empOf(eid)||!['late','absence'].includes(kind)||!['exc','unexc','reset','reprimand','remark','ded','fine'].includes(action)||!/^\d{4}-\d{2}-\d{2}$/.test(date))fail('absence_review_invalid');
  const financial=action==='ded'||action==='fine',amount=financial?r2(Number(value)):0;
  if(financial&&(!Number.isFinite(amount)||amount<=0))fail('absence_amount_invalid');
  const id='v_'+eid+'_'+date+'_'+kind,month=date.slice(0,7),written=['violations','payroll','audit'];
  let snapshot;const raw=localStorage.getItem('ghr-mem');
  if(raw===null){snapshot={};COLS.forEach(c=>snapshot[c]=col[c]);}
  else{snapshot=JSON.parse(raw);if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))fail('absence_storage_invalid');}
  for(const c of written){if(!(c in snapshot))snapshot[c]=[];if(!sameRows(snapshot[c],col[c]||[]))fail('absence_storage_conflict');}
  const old=one(snapshot.violations,id),sheet=one(snapshot.payroll,month),row=sheet&&sheet.rows&&sheet.rows[eid];
  if(old&&((old.employeeId||old.eid)!==eid||old.date!==date||old.kind!==kind||old.history!==undefined&&!Array.isArray(old.history)))fail('absence_review_link_invalid');
  if(row&&row.dedItems!==undefined&&!Array.isArray(row.dedItems))fail('absence_payroll_invalid');
  // Old source lines carried no business ID. Matching prose/amount is not proof;
  // never guess which manual/old line to remove or add another possible copy.
  for(const sh of snapshot.payroll){const rr=sh.rows&&sh.rows[eid],items=rr&&rr.dedItems||[];if(!Array.isArray(items))fail('absence_payroll_invalid');
   if(sh.id!==month&&items.some(x=>x.source==='violation'&&x.sourceId===id))fail('absence_payroll_link_conflict');
   if(items.some(x=>!x.sourceId&&!x.rec&&['ded','fine'].some(m=>x.name===label(m,kind,date))))fail('absence_legacy_deduction_unlinked');
  }
  const linked=(row&&row.dedItems||[]).filter(x=>x.source==='violation'&&x.sourceId===id);
  const next={...(old||{}),id,eid,employeeId:eid,date,kind,reviewStatus:action==='reset'?'pending':'reviewed',excused:action==='reset'?null:action==='exc',measure:action==='reset'||action==='unexc'?null:action,amount};
  const canApply=!!(sheet&&sheet.status!=='approved'&&row&&row.base!=null);
  const same=old&&['reviewStatus','excused','measure','amount'].every(k=>old[k]===next[k]);
  if((!old&&action==='reset'&&linked.length===0)||(same&&(!financial?linked.length===0:linked.length===1&&+linked[0].amount===amount||!canApply&&linked.length===0)))return{changed:false,payrollApplied:financial&&linked.length===1};
  if(sheet&&sheet.status==='approved'&&linked.length)fail('absence_approved_payroll_reconciliation');
  let payroll=snapshot.payroll,payrollApplied=false;
  if(canApply&&(financial||linked.length)){const r=clone(row);r.dedItems=(r.dedItems||[]).filter(x=>!(x.source==='violation'&&x.sourceId===id));if(financial){r.dedItems.push({name:label(action,kind,date),amount,rec:false,source:'violation',sourceId:id});payrollApplied=true;}r.deduction=r2(r.dedItems.reduce((n,x)=>n+(+x.amount||0),0));finRow(r);payroll=upsert(payroll,month,{...clone(sheet),rows:{...clone(sheet.rows),[eid]:r}});}
  const at=new Date().toISOString(),by=S.emp.id,byName=empName(S.emp);
  next.by=by;next.byName=byName;next.at=at;next.payrollMonth=month;next.payrollApplied=payrollApplied;
  const state=r=>({...Object.fromEntries(['by','byName','at','payrollMonth','payrollApplied'].filter(k=>Object.prototype.hasOwnProperty.call(r,k)).map(k=>[k,r[k]])),excused:r.excused??null,measure:r.measure??null,amount:+r.amount||0,reviewStatus:r.reviewStatus??null});
  next.history=[...(old&&old.history||[]),{at,by,byName,action,previous:state(old||{}),next:state(next),payrollMonth:month,payrollApplied}];
  const auditRow={id:uid(),at,by,byName,employeeId:eid,violationId:id,action:'violation.'+(action==='reset'?'reset':next.measure||(next.excused?'excused':'set')),detail:empName(empOf(eid))+' · '+fmt(date)+' · '+(kind==='late'?'დაგვიანება':'გაცდენა')+(amount?' · '+money(amount):'')};
  if(snapshot.audit.some(x=>x.id===auditRow.id))fail('absence_audit_id_conflict');
  const violations=upsert(snapshot.violations,id,next),audits=[...snapshot.audit,auditRow];
  const durable={...snapshot,violations,payroll,audit:audits};
  const remoteStore=globalThis.HRSimulation||globalThis.HROwner; if(remoteStore)await remoteStore.commit(raw,JSON.stringify(durable));else localStorage.setItem('ghr-mem',JSON.stringify(durable));
  // Synchronous durable commit first; no optimistic cache, timer or await gap.
  col.violations=violations;col.payroll=payroll;col.audit=audits;IDX_VER++;S._persistErr=false;
  return{changed:true,payrollApplied};
 }
 async function review(...args){try{return await commit(...args);}catch(e){S._persistErr=true;
  const texts={absence_legacy_deduction_unlinked:'ძველ დაქვითვას ჩანაწერთან ზუსტი კავშირი არ აქვს. მონაცემები უცვლელია; საჭიროა გადამოწმება.',absence_approved_payroll_reconciliation:'დადასტურებულ ხელფასში არსებული დაქვითვა ავტომატურად არ შეცვლილა. მონაცემები უცვლელია; საჭიროა გადამოწმება.',absence_storage_conflict:'შენახული მონაცემები ამ გვერდისგან განსხვავდება. ცვლილება არ შენახულა; განაახლეთ გვერდი.'};
  toast(texts[e.code]||'ცვლილება ვერ შეინახა ბრაუზერმა. მონაცემები უცვლელია; სცადეთ ხელახლა.');throw e;}}
 window.vioAct=async function(k,action){if(DB||globalThis.__HR_STORAGE_BRIDGE)return originalAct.apply(this,arguments);if(action==='ded'||action==='fine')return originalAct.apply(this,arguments);const p=String(k).split('~');const r=await review(p[0],p[1],p[2],action,0);if(r.viewOnly)return r;render();toast(action==='reset'?'↩ დაბრუნდა განუხილველში':action==='exc'?'✓ საპატიოდ მონიშნულია':action==='unexc'?'✕ არა საპატიო — აირჩიე სანქცია':measure(action)+' დაფიქსირდა');return r;};
 window.vioAmtSave=async function(){if(DB||globalThis.__HR_STORAGE_BRIDGE)return originalAmount.apply(this,arguments);const a=S._vioAmt,amount=r2(+val('vio_amt')||0);if(!a||!Number.isFinite(amount)||amount<=0){toast('მიუთითე თანხა');return;}const r=await review(a.eid,a.date,a.kind,a.measure,amount);if(r.viewOnly)return r;S._vioAmt=null;closeModal();render();toast(measure(a.measure)+' '+money(amount)+(r.payrollApplied?' — ხელფასს დაემატა':' დაფიქსირდა'));return r;};
 globalThis.__HR_SOURCE_ABSENCE_FIX_V1=Object.freeze({version:1,mode:'original-db-null-only',providerAtomic:false,crossTabCAS:false});
})();
