/* Original v23 browser-local correction. No server authority or transaction claim.
 * Keep original dialogs, callbacks, writes, audit and notifications unchanged.
 */
(()=>{'use strict';
 if(globalThis.__HR_SOURCE_ACTION_GUARDS_V1)return;
 const log=certLog,claim=claimOpenShift,cancel=cancelOpenShift;
 const rowText=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const busy=new Set();
 const stale=()=>toast('ჩანაწერი შეიცვალა. გახსენით ხელახლა და გადაამოწმეთ.');
 certLog=async function(id,a){
  const c=byId('certs',id);
  if(!S.emp||S.viewAs||!c||!certCan(c))return;
  return log.apply(this,arguments);
 };
 function guarded(original,kind,self,args){
  const id=args[0],o=byId('openshift',id),employee=S.emp,account=S.me;
  if(!employee||S.viewAs||!o||o.status!=='open')return Promise.resolve();
  const reviewed=rowText(o),actor=rowText({id:employee.id,unitId:employee.unitId,managerId:employee.managerId});
  const accountData=rowText(account),oldAsk=askYes;
  // Both pinned source functions register their confirmation synchronously,
  // before their first await. Never retain a global interception across awaits.
  askYes=function(question,callback){
   return oldAsk(question,async function(){
    const current=byId('openshift',id);
    if(!S.emp||S.viewAs||S.me!==account||rowText(S.me)!==accountData||
       rowText({id:S.emp.id,unitId:S.emp.unitId,managerId:S.emp.managerId})!==actor||
       !current||current.status!=='open'||rowText(current)!==reviewed){stale();return;}
    if(kind==='claim'&&shiftAt(S.emp.id,current.date)){toast('ამ დღეს უკვე გაქვს ცვლა');return;}
    const keys=['open:'+id,...(kind==='claim'?['day:'+S.emp.id+':'+current.date]:[])];
    if(keys.some(k=>busy.has(k)))return;
    keys.forEach(k=>busy.add(k));
    try{return await callback.apply(this,arguments);}finally{keys.forEach(k=>busy.delete(k));}
   });
  };
  try{return original.apply(self,args);}finally{askYes=oldAsk;}
 }
 claimOpenShift=async function(){return guarded(claim,'claim',this,arguments);};
 cancelOpenShift=async function(){return guarded(cancel,'cancel',this,arguments);};
 globalThis.__HR_SOURCE_ACTION_GUARDS_V1=Object.freeze({version:1,mode:'source-browser-guards-only'});
})();
