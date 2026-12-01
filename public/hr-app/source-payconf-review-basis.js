/* Manual displayed-data consistency for the existing local confirmation UI.
 * Private ephemeral proofs only; no calculation, policy, autoRun or storage change. */
(()=>{'use strict';
 if(globalThis.__HR_SOURCE_PAYCONF_REVIEW_BASIS_V1)return;
 const oldModal=PC.modal,oldConfirm=psConfirm,oldDecline=psDecline,oldAnswer=PC.answer,oldView=EXTRA_VIEWS.payslip;
 const text=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const local=()=>!DB&&!globalThis.__HR_STORAGE_BRIDGE;
 const account=()=>({emp:S.emp,me:S.me,context:text({emp:S.emp,me:S.me,viewAs:S.viewAs,workspace:S.workspace})});
 const matches=a=>S.emp===a.emp&&S.me===a.me&&a.context===account().context;
 let modalReview=null;const cards=new Map();
 function basis(m,kind){const e=S.emp,D=PC.detail(e,m),own={days:D.days,planned:D.planned,workedDays:D.workedDays,ts:D.ts,row:D.row,ot:D.ot,final:D.final};
  if(kind==='payslip')return text({employeeId:e.id,detail:own,rate:hourlyRate(e),workDays:workDaysInMonth(m),advances:(col.advances||[]).filter(a=>a.employeeId===e.id&&a.month===m),attendance:col.attendance.filter(a=>a.employeeId===e.id&&typeof a.date==='string'&&a.date.slice(0,7)===m)});
  return text({employeeId:e.id,detail:own});
 }
 function reviewed(m,kind){return{m,kind,actor:account(),basis:basis(m,kind)};}
 function explain(){toast('მონაცემები შეიცვალა. დახურეთ და ხელახლა გახსენით დადასტურება, შემდეგ გადაამოწმეთ.');}
 function reject(){explain();return Promise.reject(Object.assign(new Error('payconf_review_changed'),{code:'payconf_review_changed'}));}
 function open(original,self,args,kind){if(!local()||!S.emp)return original.apply(self,args);const r=reviewed(args[0],kind);const result=original.apply(self,args);if(matches(r.actor)&&S.modal)modalReview={...r,modal:S.modal};else modalReview=null;return result;}
 PC.modal=function(){return open(oldModal,this,arguments,'detail');};
 psConfirm=function(){return open(oldConfirm,this,arguments,'payslip');};
 EXTRA_VIEWS.payslip=function(){if(!local()||!S.emp||S.workspace==='admin')return oldView.apply(this,arguments);
  // Same pending-month selection as the unchanged source psFresh branch.
  const pend=PC.open().filter(m=>PC.subject(S.emp,m)&&!PC.get(m,S.emp.id)&&todayISO()<=PC.deadline(m)).sort().reverse();
  let tab=S._psTab2;if(tab!=='toconfirm'&&tab!=='current'&&tab!=='done')tab=pend.length?'toconfirm':'current';
  const proofs=tab==='toconfirm'?pend.map(m=>reviewed(m,'payslip')):[];
  const result=oldView.apply(this,arguments);cards.clear();for(const r of proofs)if(matches(r.actor))cards.set(r.m,r);return result;
 };
 psDecline=function(m){if(!local()||!S.emp)return oldDecline.apply(this,arguments);const card=cards.get(m);
  if(card&&(!matches(card.actor)||card.basis!==basis(m,'payslip'))){explain();return;}
  // When invoked from the actual payslip card, bind the data it displayed. A
  // direct console invocation is not treated as proof of UI authorization.
  const r=card||reviewed(m,'payslip'),result=oldDecline.apply(this,arguments);modalReview={...r,modal:S.modal};return result;
 };
 PC.answer=function(m,status,comment,eid){try{if(!local()||status==='auto'||!S.emp||(eid&&eid!==S.emp.id)||PC.get(m,eid||S.emp.id))return oldAnswer.apply(this,arguments);
  const r=modalReview;if(r&&(r.m!==m||!matches(r.actor)||S.modal!==r.modal||r.basis!==basis(m,r.kind)))return reject();
  const work=oldAnswer.apply(this,arguments);return Promise.resolve(work).then(result=>{if(modalReview===r)modalReview=null;return result;});}catch(e){return Promise.reject(e);}
 };
 globalThis.__HR_SOURCE_PAYCONF_REVIEW_BASIS_V1=Object.freeze({version:1,mode:'original-db-null-only',ephemeral:true,automaticSemanticsUnchanged:true});
})();
