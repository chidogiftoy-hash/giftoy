/* Read-only personal attendance details. Salary simulation totals are not dates. */
(function(){
  window.hrWorkedDayRows=function(month){
    if(!S.emp||S.workspace==='admin'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))return [];
    return (col.attendance||[]).filter(function(a){return a.employeeId===S.emp.id&&typeof a.date==='string'&&a.date.slice(0,7)===month&&HRWorktime.isRecorded(a);}).slice().sort(function(a,b){return a.date.localeCompare(b.date)||Date.parse(a.in)-Date.parse(b.in);});
  };
  window.hrWorkedDays=function(month){
    if(!S.emp||S.workspace==='admin'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))return;
    var rows=hrWorkedDayRows(month),groups={};
    rows.forEach(function(a){(groups[a.date]||(groups[a.date]=[])).push(a);});
    var days=Object.keys(groups);
    var clock=function(value){var date=new Date(value);return Number.isFinite(+date)?date.toLocaleTimeString('ka-GE',{timeZone:'Asia/Tbilisi',hour:'2-digit',minute:'2-digit',hour12:false}):'—';};
    var body=days.map(function(day){return '<section class="hr-worked-day"><h3>'+esc(fmt(day))+'</h3>'+groups[day].map(function(a){return '<p>'+clock(a.in)+' – '+(a.out?clock(a.out):'დასრულება არ არის დაფიქსირებული')+(typeof isExtra==='function'&&isExtra(a)?' · დამატებითი':'')+(a.auto?' · ავტომატური ჩანაწერი':'')+'</p>';}).join('')+'</section>';}).join('');
    openModal('<div class="hr-worked-days"><h2>ნამუშევარი დღეები</h2><p>'+esc(PC.label(month))+' · '+days.length+' დღე</p><p class="small muted">სია ეფუძნება შენს შენახულ დასწრების ჩანაწერებს. დრო: თბილისი.</p>'+(body||'<p>ამ თვეში დასწრების ჩანაწერები არ არის.</p>')+'<button class="btn" onclick="closeModal()">დახურვა</button></div>');
  };
  var style=document.createElement('style');style.textContent='.ps-work[role=button],.ps-worklite[role=button]{cursor:pointer}.ps-work[role=button]:focus-visible,.ps-worklite[role=button]:focus-visible{outline:3px solid var(--accent,#7868ad);outline-offset:3px}.hr-worked-day{padding:12px 0;border-bottom:1px solid var(--line,#ddd)}.hr-worked-day h3,.hr-worked-day p{margin:4px 0}.hr-worked-days>.btn{margin-top:16px}';document.head.appendChild(style);
})();
