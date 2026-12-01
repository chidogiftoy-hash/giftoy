/* Original DB-null simulator only. Stage the exact certificate/audit bodies
 * using lexical helpers; no global writer interception. One existing ghr-mem
 * commit precedes cache/adoption and success UI. Print/download invocation is
 * not delivery proof; provider/shared handlers are preserved, not made atomic. */
(()=>{'use strict';
 if(globalThis.__HR_SOURCE_CERTIFICATE_ATOMIC_V1)return;
 const oldIssue=certIssue,oldLog=certLog,showToast=(...args)=>toast(...args);
 const clone=x=>JSON.parse(JSON.stringify(x));
 const text=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const sameRows=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&JSON.stringify(a.map(text).sort())===JSON.stringify(b.map(text).sort());
 const fail=code=>{throw Object.assign(new Error(code),{code});};
 let pendingIssue=null;let logTail=Promise.resolve();
 function context(kind,id,action){return{kind,id,action,employee:S.emp,actor:text(S.emp),account:S.me,accountText:text(S.me),form:S._cx,formText:text(S._cx),modal:S.modal,before:{certs:clone(col.certs),audit:clone(col.audit)},sourceState:{...S,emp:clone(S.emp),_cx:S._cx?clone(S._cx):null},writes:[],effects:[]};}
 function current(j){if(!S.emp||S.viewAs||S.emp!==j.employee||text(S.emp)!==j.actor||S.me!==j.account||text(S.me)!==j.accountText)fail('certificate_context_changed');
  if(j.kind==='issue'){if(S._cx!==j.form||text(S._cx)!==j.formText||S.modal!==j.modal)fail('certificate_form_changed');if(j.id!==S.emp.id&&!isAdmin())fail('certificate_context_changed');}
  else if(!certCan(byId('certs',j.id)))fail('certificate_context_changed');
  for(const c of ['certs','audit'])if(!sameRows(j.before[c],col[c]))fail('certificate_source_changed');
 }
 async function stage(j){
  const S=j.sourceState;
  const dbSet=async(c,id,value)=>{if(!['certs','audit'].includes(c)||j.writes.some(w=>w.c===c))fail('certificate_unexpected_write');const data=clone(value);delete data.id;j.writes.push({c,id,row:{id,...data}});};
  const closeModal=()=>j.effects.push({kind:'close'}),toast=value=>j.effects.push({kind:'toast',value}),certView=id=>j.effects.push({kind:'view',id});
  async function certIssue(eid){const e=empOf(eid);const x=S._cx;if(!e||!x)return;if(eid!==S.emp.id&&!isAdmin()){toast('სხვის ცნობას გასცემს მხოლოდ ადმინი / HR');return}if(x.pay&&x.pf>x.pt){toast('პერიოდი არასწორია');return}
  const opts={unit:!!x.unit,pay:!!x.pay,pf:x.pf,pt:x.pt,lang:x.lang};const c={id:uid(),no:certNo(),empId:eid,at:new Date().toISOString(),by:S.emp.id,byName:empName(S.emp),opts,ver:1,data:certData(e,opts),log:[{at:new Date().toISOString(),by:S.emp.id,a:'გაცემა'}]};
  await dbSet('certs',c.id,c);await audit('cert.issue',`${empName(e)} · № ${c.no}${eid!==S.emp.id?' · გასცა '+empName(S.emp):''}`);S._cx=null;closeModal();toast('ცნობა გაიცა № '+c.no);certView(c.id)}

async function certLog(id,a){const c=byId('certs',id);if(!c)return;await dbSet('certs',id,{...c,log:[...(c.log||[]),{at:new Date().toISOString(),by:S.emp.id,a}]});await audit('cert.'+(a==='ბეჭდვა'?'print':'download'),`№ ${c.no}`)}
async function audit(action,detail){await dbSet('audit',uid(),{at:new Date().toISOString(),by:S.emp?S.emp.id:'',byName:empName(S.emp),action,detail})}
  await(j.kind==='issue'?certIssue(j.id):certLog(j.id,j.action));
 }
 async function persist(j){current(j);if(j.writes.length!==2||j.writes[0].c!=='certs'||j.writes[1].c!=='audit')fail('certificate_incomplete_stage');
  const cert=j.writes[0].row;
  if(j.kind==='issue'){const employee=empOf(j.id);if(!employee||text(cert.data)!==text(certData(employee,cert.opts)))fail('certificate_source_changed');}
  const raw=localStorage.getItem('ghr-mem');let snapshot;
  if(raw===null)snapshot=Object.fromEntries(COLS.map(c=>[c,col[c]]));
  else{snapshot=JSON.parse(raw);if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))fail('certificate_storage_invalid');}
  for(const c of ['certs','audit']){if(!(c in snapshot))snapshot[c]=[];if(!sameRows(snapshot[c],j.before[c]))fail('certificate_storage_conflict');snapshot[c]=clone(snapshot[c]);}
  for(const w of j.writes){const found=snapshot[w.c].filter(r=>r.id===w.id);if(found.length>1||w.c==='audit'&&found.length||j.kind==='issue'&&w.c==='certs'&&found.length)fail('certificate_id_conflict');const at=snapshot[w.c].findIndex(r=>r.id===w.id);if(j.kind==='log'&&w.c==='certs'&&at<0)fail('certificate_source_changed');if(at<0)snapshot[w.c].push(w.row);else snapshot[w.c][at]=w.row;}
  const remoteStore=globalThis.HRSimulation||globalThis.HROwner; if(remoteStore)await remoteStore.commit(raw,JSON.stringify(snapshot));else localStorage.setItem('ghr-mem',JSON.stringify(snapshot));
  col.certs=snapshot.certs;col.audit=snapshot.audit;IDX_VER++;S._persistErr=false;j.committed=true;
 }
 async function execute(j){try{
   if(!j.staged){await stage(j);j.staged=true;}
   if(!j.writes.length){j.effects.filter(x=>x.kind==='toast').forEach(x=>showToast(x.value));return;}
   await persist(j);
  }catch(cause){if(cause.code||!j.staged)j.discard=true;S._persistErr=true;showToast(cause.code&&/context|form|source|storage_conflict/.test(cause.code)?'ცნობის მონაცემები შეიცვალა. ცვლილება არ შეინახა; გახსენით ხელახლა.':'ცნობა / ისტორია ვერ შეინახა ბრაუზერმა. არსებული ჩანაწერები უცვლელია; სცადეთ ხელახლა.');throw cause;}
  if(j.kind==='issue')S._cx=null;
  for(const effect of j.effects){if(effect.kind==='close')closeModal();else if(effect.kind==='toast')showToast(effect.value);else if(effect.kind==='view')certView(effect.id);}
  return{saved:true,id:j.writes[0].id};
 }
 function runIssue(self,args){if(DB||globalThis.__HR_STORAGE_BRIDGE)return oldIssue.apply(self,args);const eid=args[0];
  if(S.viewAs){showToast('👁 მხოლოდ ნახვის რეჟიმი — ცვლილება არ შეინახა');return Promise.resolve();}
  if(!S.emp||!S.emp.id||!S._cx||!empOf(eid))return Promise.resolve();
  if(eid!==S.emp.id&&!isAdmin()){showToast('სხვის ცნობას გასცემს მხოლოდ ადმინი / HR');return Promise.resolve();}
  if(S._cx.e&&S._cx.e!==eid){showToast('ცნობის ფორმა შეიცვალა. გახსენით ხელახლა.');return Promise.resolve();}
  if(pendingIssue&&pendingIssue.inFlight)return pendingIssue.inFlight;
  let j=pendingIssue;
  if(!j||j.committed||j.id!==eid||j.form!==S._cx||j.formText!==text(S._cx)||j.modal!==S.modal||j.employee!==S.emp||j.actor!==text(S.emp)||j.account!==S.me||j.accountText!==text(S.me))j=context('issue',eid);
  pendingIssue=j;const work=execute(j);j.inFlight=work;work.finally(()=>{j.inFlight=null;if(j.committed||j.discard||!j.writes.length)if(pendingIssue===j)pendingIssue=null;}).catch(()=>{});return work;
 }
 certIssue=function(){return runIssue(this,arguments);};
 certLog=function(id,action){if(DB||globalThis.__HR_STORAGE_BRIDGE)return oldLog.apply(this,arguments);const c=byId('certs',id);if(!S.emp||S.viewAs||!c||!certCan(c))return Promise.resolve();
  const employee=S.emp,actor=text(S.emp),account=S.me,accountText=text(S.me);
  // Each print/download invocation is its own history event. Serialize appends
  // rather than coalescing distinct external actions or overwriting a prior log.
  const work=logTail.catch(()=>{}).then(()=>{if(S.emp!==employee||text(S.emp)!==actor||S.me!==account||text(S.me)!==accountText||S.viewAs||!certCan(byId('certs',id))){showToast('ცნობის კონტექსტი შეიცვალა. ისტორია არ შენახულა.');fail('certificate_context_changed');}return execute(context('log',id,action));});
  logTail=work;work.catch(()=>{});return work;
 };
 globalThis.__HR_SOURCE_CERTIFICATE_ATOMIC_V1=Object.freeze({version:1,mode:'original-db-null-only',providerAtomic:false,crossTabCAS:false,externalDeliveryProof:false});
})();
