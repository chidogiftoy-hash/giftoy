/* Local working-copy fixes for the owner's 2026-11-16 test journal.
 * Load after original-15.js. No storage writes, policy replacement or source edits.
 */
(()=>{'use strict';
 if(globalThis.__HR_LEAVE_FIXES_V1)return;
 const overlapDays=(a,from,to)=>{
  if(!a.from||a.from>to||(a.to||a.from)<from)return 0;
  // Preserve recorded days when wholly inside this service year. Only the
  // previously misallocated cross-boundary interval is recomputed/split.
  if(a.from>=from&&(a.to||a.from)<=to)return a.days||0;
  return appDays('paid',a.from>from?a.from:from,(a.to||a.from)<to?(a.to||a.from):to);
 };
 const originalPaidBal=paidBal;
 paidBal=function(e,d){
  const r=originalPaidBal(e,d),rows=col.applications.filter(a=>a.employeeId===e.id&&a.type==='paid');
  const sum=predicate=>rows.filter(predicate).reduce((n,a)=>n+overlapDays(a,r.wy.start,r.wy.end),0);
  r.used=sum(a=>a.status==='approved');
  r.pend=sum(a=>a.status==='pending'||a.status==='proposed');
  r.carry=sum(a=>a.carry&&['approved','pending','proposed'].includes(a.status));
  r.avail=r.accrued+r.carry;r.left=Math.max(0,r.avail-r.used);return r;
 };
 const originalCalcRow=calcRow;
 calcRow=function(e,m,prev){
  const r=originalCalcRow(e,m,prev),s=settings(),[y,mo]=m.split('-'),dim=new Date(+y,+mo,0).getDate();
  let unpaid=0;
  for(let i=1;i<=dim;i++){
   const d=m+'-'+pad(i);if(d>todayISO())continue;
   // Same first-matching approved, non-hourly application as source tsRow.
   // Calendar-vs-scheduled-day policy is deliberately unchanged.
   const a=col.applications.find(a=>a.employeeId===e.id&&a.status==='approved'&&APP_TYPES[a.type]&&!APP_TYPES[a.type].hours&&a.from<=d&&(a.to||a.from)>=d);
   if(a&&a.type==='sick'&&(a.sickPay==='unpaid'||(a.sickPay!=='paid'&&!s.sickPaid)))unpaid++;
  }
  const dayRate=e.payType==='hourly'?0:empSalary(e)/(workDaysInMonth(m)||22);
  const deduction=r2(dayRate*unpaid);
  if(r.sickDed===deduction)return r;
  r.sickDed=deduction;return finRow(r);
 };
 const originalAppTypeChanged=appTypeChanged;
 appTypeChanged=function(){
  const result=originalAppTypeChanged.apply(this,arguments);
  if(val('at')==='sick'&&!document.getElementById('sk-doc')){
   const box=document.getElementById('app-fields');
   const target=box&&(box.querySelector('.form')||box);
   if(target)target.insertAdjacentHTML('beforeend',field('ბიულეტენის დოკუმენტი (ფოტო/PDF, მაქს. 1.5 მბ) <b class="req">*</b>','<input type="file" id="sk-doc" accept="image/*,application/pdf" onchange="skDocPick(this)">','full'));
  }
  return result;
 };
 globalThis.__HR_LEAVE_FIXES_V1=Object.freeze({version:1});
})();

/* Apply the same whole-day overlap check to fallback submission paths. */
(function(){
  if(typeof submitApp!=='function')return;
  var previous=submitApp;
  window.submitApp=submitApp=async function(f){
    var t=val('at'),T=APP_TYPES[t]||{},e=f?empOf(f):S.emp;
    var from=val('af'),to=val('at2')||from;
    if(e&&from&&to&&!T.hours&&!T.single){
      var clash=appOverlap(e.id,t,from,to,null);
      if(clash){var kind=APP_TYPES[clash.type]||{};toast('ეს პერიოდი ემთხვევა არსებულ განაცხადს: '+(kind.l||clash.type)+' '+fmt(clash.from)+'–'+fmt(clash.to||clash.from));return;}
    }
    return previous(f);
  };
})();
