/* Local confirmed regression fixes. Original UI markup is source-derived; no new screen or policy. */
(function(){'use strict';
if(window.__HR_ATTENDANCE_FIXES_V1)return;
// The final original timesheet already treats absence as a completed-shift outcome.
// Anchor the end to the shift's start date; an overnight end belongs to the next calendar day.
function shiftEnd(day,schedule){return HRWorktime.span(day,schedule)?.[1]??null;}
PC.detail=function(e,m){const [y,mo]=m.split('-');const dim=new Date(+y,+mo,0).getDate();const td=todayISO();const days=[];let planned=0,workedDays=0;
  const sw=col.swaps.filter(w=>w.status==='approved'&&(w.fromId===e.id||w.toId===e.id));
  for(let i=1;i<=dim;i++){const d=m+'-'+pad(i);if(d>td)break;const sh=shiftAt(e.id,d);const sc=sh?byId('schedules',sh.scheduleId):null;
    const lv=col.applications.find(a=>a.employeeId===e.id&&a.status==='approved'&&APP_TYPES[a.type]&&!APP_TYPES[a.type].hours&&a.from<=d&&(a.to||a.from)>=d);
    const sws=sw.filter(w=>w.dateA===d||w.dateB===d);const swTxt=sws.map(w=>w.fromId===e.id?`ცვლა გადაეცა ${empName(empOf(w.toId))}-ს`:`ცვლა აიღე ${empName(empOf(w.fromId))}-სგან`).join('; ');
    if(lv){days.push({d,k:lv.type==='sick'?'sick':lv.type==='unpaid'?'unpaid':'leave',t:APP_TYPES[lv.type].l});continue}
    const ex=col.attendance.filter(a=>a.employeeId===e.id&&a.date===d&&isExtra(a)&&HRWorktime.isRecorded(a)&&a.out);const exH=HRWorktime.hours(ex.flatMap(a=>HRWorktime.recorded(a)),-Infinity,Infinity);
    if(!sc){if(exH)days.push({d,k:'extra',t:`დამატებით ნამუშევარი ${Math.round(exH*10)/10} სთ`+(swTxt?' · '+swTxt:'')});else if(swTxt)days.push({d,k:'swap',t:swTxt});continue}
    planned++;const att=col.attendance.find(a=>a.employeeId===e.id&&a.date===d&&!isExtra(a)&&HRWorktime.isRecorded(a));const late=att&&att.in?lateMin(att):0;
    if(att&&att.in){workedDays++;const parts=[sc.name];if(late>0)parts.push(`დაგვიანება ${late} წთ`);if(sh.scheduleId==='g_x')parts.push('დამატებითი ცვლა');if(exH)parts.push(`+ ${Math.round(exH*10)/10} სთ დამატებით`);if(swTxt)parts.push(swTxt);
      days.push({d,k:late>0?'late':(sh.scheduleId==='g_x'||exH||swTxt)?'note':'ok',t:parts.join(' · ')})}
    else if(shiftEnd(d,sc)!==null&&Date.now()>shiftEnd(d,sc))days.push({d,k:'missed',t:`გაცდენა — ${sc.name}`+(swTxt?' · '+swTxt:'')})}
  const ts=tsRow(e,m);const sheet=sheetOf(m);const row=sheet&&sheet.rows[e.id]?sheet.rows[e.id]:calcRow(e,m,null);
  const ot=col.applications.filter(a=>a.employeeId===e.id&&a.status==='approved'&&a.type==='overtime'&&a.from.startsWith(m)).map(a=>({d:a.from,h:a.hours||0}));
  return {days,planned,workedDays,ts,row,ot,sheet,final:!!(sheet&&sheet.status==='approved')}};
function vpad(n){return n<10?'0'+n:''+n}
function vioMeasL(m){return {exc:'საპატიო',ded:'დაქვითვა',fine:'დაჯარიმება',reprimand:'საყვედური',remark:'შენიშვნა'}[m]||''}
function vioMLabel(m){try{if(typeof PC!=='undefined'&&PC.label)return PC.label(m)}catch(e){}return m}
function vioId(eid,date,kind){return 'v_'+eid+'_'+date+'_'+kind}
function vioGet(eid,date,kind){var row=byId('violations',vioId(eid,date,kind));return row&&row.reviewStatus==='pending'?null:row}
var _vioC={k:'',v:null};function vioScan(m){var now=new Date(),stamp=now.getTime(),next=Infinity;var _k=m+'|'+(typeof IDX_VER!=='undefined'?IDX_VER:0);if(_vioC.k===_k&&stamp>=_vioC.checkedAt&&stamp<_vioC.next)return _vioC.v;var out=[];var parts=String(m).split('-');var dim=new Date(+parts[0],+parts[1],0).getDate();
  var emps=(typeof activeEmps==='function')?activeEmps():col.employees.filter(function(e){return e.status==='active'});
  var today=todayISO();
  emps.forEach(function(e){for(var i=1;i<=dim;i++){var d=m+'-'+vpad(i);if(d>today)continue;
    var sh=shiftAt(e.id,d);var sc=sh?byId('schedules',sh.scheduleId):null;
    var lv=col.applications.find(function(a){return a.employeeId===e.id&&a.status==='approved'&&APP_TYPES[a.type]&&!APP_TYPES[a.type].hours&&a.from<=d&&(a.to||a.from)>=d});
    if(lv)continue;if(!sc)continue;
    var att=col.attendance.find(function(a){return a.employeeId===e.id&&a.date===d&&!isExtra(a)&&HRWorktime.isRecorded(a)});
    if(att&&att.in){if(lateMin(att)>0)out.push({eid:e.id,date:d,kind:'late',came:hhmm(att.in),sched:sc.start,reason:att.comment||''})}
    else {var end=shiftEnd(d,sc);if(end!==null){if(stamp>end)out.push({eid:e.id,date:d,kind:'absence'});else next=Math.min(next,end+1);}}
  }});
  out.sort(function(a,b){return (b.date||'').localeCompare(a.date||'')});_vioC={k:_k,v:out,checkedAt:stamp,next:Math.min(next,new Date(now.getFullYear(),now.getMonth(),now.getDate()+1).getTime())};return out;
}
window.vioCount=function(kind,m){try{return vioScan(m).filter(function(x){return x.kind===kind&&vioG(vioGet(x.eid,x.date,x.kind))==='pending'}).length}catch(e){return 0}};
function vioG(dec){if(!dec)return 'pending';if(dec.excused)return 'approved';if(dec.measure&&dec.measure!=='exc')return 'rejected';return 'pending'}
window.vioItems=function(kind,m){try{return vioScan(m).filter(function(x){return x.kind===kind}).map(function(x){var dec=vioGet(x.eid,x.date,x.kind);return {t:(x.date||'')+'T00:00',g:vioG(dec),ty:kind,nm:(empName(empOf(x.eid))||''),h:function(){return vioCard(x)}}})}catch(e){return []}};
window.vioScanOwn=function(eid,m){try{return vioScan(m).filter(function(x){return x.eid===eid})}catch(e){return []}};
window.myVioList=function(kind){var m=(S.month||todayISO().slice(0,7));var all=[];try{all=vioScan(m).filter(function(x){return x.kind===kind&&x.eid===(S.emp&&S.emp.id)})}catch(e){}
  if(!all.length)return '<div class="card empty">ამ თვეს '+(kind==='late'?'დაგვიანება':'გაცდენა')+' არ არის ✓</div>';
  return all.map(function(x){var dec=vioGet(x.eid,x.date,x.kind);var st=dec?(dec.excused?'<span class="rq-st ok">საპატიო</span>':'<span class="rq-st bad">არა საპატიო'+(dec.measure&&dec.measure!=='exc'?' · '+vioMeasL(dec.measure):'')+'</span>'):'<span class="rq-st n">განიხილება</span>';
    return '<div class="ai"><span class="sch-ic md" style="background:'+(kind==='late'?'#FEF3C7':'#FEE2E2')+'">'+(kind==='late'?'⏰':'🚫')+'</span><div class="ai-b"><div class="ai-t"><strong>'+(kind==='late'?'დაგვიანება':'გაცდენა')+'</strong>'+st+'</div><div class="ai-s">'+fmt(x.date)+(x.came?' · მოვიდა '+x.came:'')+'</div>'+(x.reason?'<div class="ai-s">მიზეზი · '+esc(x.reason)+'</div>':'')+'</div></div>'}).join('');
};
window.vioOpen=function(kind){S._vioKind=kind;S._vioM=(S.month||todayISO().slice(0,7));S._vioTab='pending';openModal(window.__vioBack())};
function vioClass(x){var d=vioGet(x.eid,x.date,x.kind);if(!d)return 'pending';return d.excused?'exc':'unexc'}
function vioCard(x){var e=empOf(x.eid)||{};var dec=vioGet(x.eid,x.date,x.kind);var k=x.eid+'~'+x.date+'~'+x.kind;
  var isLate=x.kind==='late';var cc=isLate?'#D97706':'#DC2626';var ic=isLate?'⏰':'🚫';var ttl=isLate?'დაგვიანება':'გაცდენა';
  var st=dec?(dec.excused?'<span class="rq-st ok">✓ საპატიო</span>':'<span class="rq-st bad">✕ არა საპატიო</span>'):'<span class="rq-st n">განუხილველი</span>';
  var when=fmt(x.date)+(x.came?' · მოვიდა '+x.came+' (გრაფიკი '+x.sched+')':'');
  var acts='';
  if(!dec){acts='<div class="rq-a"><button class="btn rq-ok" onclick="vioAct(\''+k+'\',\'exc\')">✓ საპატიო</button><button class="btn rq-no" onclick="vioAct(\''+k+'\',\'unexc\')">✕ არა საპატიო</button></div>';}
  else if(dec.excused){acts='<div class="rq-a"><button class="btn sm" onclick="vioAct(\''+k+'\',\'unexc\')">✕ არა საპატიოდ</button><button class="btn sm" onclick="vioAct(\''+k+'\',\'reset\')">↩ განუხილველში</button></div>';}
  else {acts='<div class="vio-sub">სანქცია'+(dec.measure&&dec.measure!=='exc'?': <b>'+vioMeasL(dec.measure)+(dec.amount?' '+money(dec.amount):'')+'</b>':'')+'</div><div class="rq-a wrap">'+
    '<button class="btn sm '+(dec.measure==='ded'?'rq-ok':'')+'" onclick="vioAct(\''+k+'\',\'ded\')">₾ დაქვითვა'+(dec.measure==='ded'&&dec.amount?' '+money(dec.amount):'')+'</button>'+
    '<button class="btn sm '+(dec.measure==='fine'?'rq-ok':'')+'" onclick="vioAct(\''+k+'\',\'fine\')">⚖ დაჯარიმება'+(dec.measure==='fine'&&dec.amount?' '+money(dec.amount):'')+'</button>'+
    '<button class="btn sm '+(dec.measure==='reprimand'?'rq-ok':'')+'" onclick="vioAct(\''+k+'\',\'reprimand\')">⚠ საყვედური</button>'+
    '<button class="btn sm '+(dec.measure==='remark'?'rq-ok':'')+'" onclick="vioAct(\''+k+'\',\'remark\')">📝 შენიშვნა</button></div>'+
    '<div class="rq-a wrap" style="margin-top:6px"><button class="btn sm" onclick="vioAct(\''+k+'\',\'exc\')">✓ გადაიტანე საპატიოში</button><button class="btn sm" onclick="vioAct(\''+k+'\',\'reset\')">↩ განუხილველში</button></div>';}
  return '<article class="rq-c vio-c" data-nm="'+esc(empName(e).toLowerCase())+'"><div class="rq-h"><span class="rq-ic" style="background:'+cc+';color:#fff">'+ic+'</span><strong>'+ttl+'</strong>'+st+'</div>'+
    '<div class="rq-r">'+(typeof RQ_IC!=='undefined'&&RQ_IC.user||'')+'<b>'+esc(empName(e))+'</b></div>'+
    '<div class="rq-r">'+(typeof RQ_IC!=='undefined'&&RQ_IC.bld||'')+'<span>'+esc(unitName(e.unitId))+'</span></div>'+
    '<div class="rq-s"><div>'+(typeof RQ_IC!=='undefined'&&RQ_IC.cal||'')+'<span>'+when+'</span></div></div>'+(x.reason?'<p>მიზეზი · '+esc(x.reason)+'</p>':'')+acts+'</article>';
}
function vioHTML(){var kind=S._vioKind,m=S._vioM;var all=vioScan(m).filter(function(x){return x.kind===kind});
  var tab=S._vioTab||'pending';var buckets={pending:[],exc:[],unexc:[]};all.forEach(function(x){buckets[vioClass(x)].push(x)});
  var title=(kind==='late'?'⏰ დაგვიანებები':'🚫 გაცდენები')+' — '+vioMLabel(m);
  var tabBtn=function(key,label){return '<button class="vio-tab '+(tab===key?'on':'')+'" onclick="S._vioTab=\''+key+'\';openModal(window.__vioBack())">'+label+' <b>'+buckets[key].length+'</b></button>'};
  var items=buckets[tab];var shown=items.slice(0,60);var list=shown.map(vioCard).join('')||'<div class="card empty">ცარიელია ✓</div>';
  var more=(items.length>shown.length)?'<div class="help" style="text-align:center;margin-top:8px">ნაჩვენებია '+shown.length+' / '+items.length+' — დაამუშავე ზედები, სია შემცირდება</div>':'';
  return '<h2>'+title+'</h2><div class="help">მიეცი სტატუსი — საქმე გადავა საპატიო ან არა საპატიო სიაში და განუხილველებს მოაკლდება. ფულადი ზომა ემატება მიმდინარე თვის ხელფასს (თუ გახსნილია).</div>'+
    '<div class="vio-tabs">'+tabBtn('pending','განუხილველი')+tabBtn('exc','საპატიო')+tabBtn('unexc','არა საპატიო')+'</div>'+
    '<div class="vio-list">'+list+'</div>'+more+'<div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">დახურვა</button></div>';
}

window.__vioBack=function(){return vioHTML()};
const priorSwapCard=rqSwapCard;
rqSwapCard=function(w){let html=priorSwapCard(w);if(w&&w.status==='awaiting_mate')html=html.replace(/<div class="rq-a" onclick="event.stopPropagation\(\)">(?:(?!<\/div>)[\s\S])*<\/div>/g,section=>section.includes("decideSwap('"+w.id+"','approved')")?'':section);return html.replace('title="კოლეგის თანხმობა — არასავალდებულო"','title="კოლეგის თანხმობა"');};
const priorDecideSwap=decideSwap;
decideSwap=async function(id,st,auto){const w=byId('swaps',id);if(w&&st==='approved'&&w.status!=='pending'){toast('ჯერ კოლეგის თანხმობაა საჭირო');return;}return priorDecideSwap(id,st,auto);};
// Search the complete current list before pagination, not just the 30 rendered cards.
const priorSearch=rqEmpSearch;
rqEmpSearch=function(v){const input=document.getElementById('rqEmpQ'),focused=document.activeElement===input,start=input&&input.selectionStart,end=input&&input.selectionEnd;S._rqQ=v;render();priorSearch(v);const next=document.getElementById('rqEmpQ');if(focused&&next){next.focus();try{if(start!==null&&start!==undefined)next.setSelectionRange(start,end);}catch(_){}}};
// Reuse the existing restIssues rule unchanged. Check the whole proposed copy before its first write.
function copyIssues(ws,n,previous){const unitId=S.schedUnit||S.emp.unitId,emps=activeEmps().filter(e=>e.unitId===unitId);for(const e of emps){const ov={};const changes=[];for(let w=1;w<=n;w++)for(let i=0;i<7;i++){const src=shiftAt(e.id,addDays(ws,(previous?-7:0)+i));if(!src)continue;const d=addDays(ws,(previous?0:w*7)+i);if(shiftAt(e.id,d))continue;ov[d]=src.scheduleId;changes.push({d,sid:src.scheduleId});}for(const p of changes){const issues=restIssues(e.id,p.d,p.sid,ov);if(issues.length)return issues[0];}}return '';}
for(const name of ['repeatWeeks','copyWeek']){const before=window[name];window[name]=async function(ws,n){const issue=copyIssues(ws,name==='copyWeek'?1:n,name==='copyWeek');if(issue){toast('⚠ შრომის კოდექსი (მუხ. 24): '+issue+'. ცვლა არ ჩაიწერა.');return;}return before.apply(this,arguments);};}
window.__HR_ATTENDANCE_FIXES_V1=Object.freeze({version:1});
})();
