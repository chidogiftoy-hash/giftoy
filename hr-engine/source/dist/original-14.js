
/* ===================== VIOLATIONS: late / absence review with actions ===================== */
(function(){
if(typeof COLS!=='undefined'&&!COLS.includes('violations')){COLS.push('violations');if(!col.violations)col.violations=[]}
function vpad(n){return n<10?'0'+n:''+n}
function vioMeasL(m){return {exc:'საპატიო',ded:'დაქვითვა',fine:'დაჯარიმება',reprimand:'საყვედური',remark:'შენიშვნა'}[m]||''}
function vioMLabel(m){try{if(typeof PC!=='undefined'&&PC.label)return PC.label(m)}catch(e){}return m}
function vioId(eid,date,kind){return 'v_'+eid+'_'+date+'_'+kind}
function vioGet(eid,date,kind){return byId('violations',vioId(eid,date,kind))}
var _vioC={k:'',v:null};function vioScan(m){var _k=m+'|'+(typeof IDX_VER!=='undefined'?IDX_VER:0);if(_vioC.k===_k)return _vioC.v;var out=[];var parts=String(m).split('-');var dim=new Date(+parts[0],+parts[1],0).getDate();
  var emps=(typeof activeEmps==='function')?activeEmps():col.employees.filter(function(e){return e.status==='active'});
  var today=todayISO();
  emps.forEach(function(e){for(var i=1;i<=dim;i++){var d=m+'-'+vpad(i);if(d>today)continue;
    var sh=shiftAt(e.id,d);var sc=sh?byId('schedules',sh.scheduleId):null;
    var lv=col.applications.find(function(a){return a.employeeId===e.id&&a.status==='approved'&&APP_TYPES[a.type]&&!APP_TYPES[a.type].hours&&a.from<=d&&a.to>=d});
    if(lv)continue;if(!sc)continue;
    var att=col.attendance.find(function(a){return a.employeeId===e.id&&a.date===d});
    if(att&&att.in){if(typeof hhmm==='function'&&hhmm(att.in)>sc.start)out.push({eid:e.id,date:d,kind:'late',came:hhmm(att.in),sched:sc.start})}
    else out.push({eid:e.id,date:d,kind:'absence'});
  }});
  out.sort(function(a,b){return (b.date||'').localeCompare(a.date||'')});_vioC={k:_k,v:out};return out;
}
window.vioCount=function(kind,m){try{return vioScan(m).filter(function(x){return x.kind===kind&&vioG(vioGet(x.eid,x.date,x.kind))==='pending'}).length}catch(e){return 0}};
function vioG(dec){if(!dec)return 'pending';if(dec.excused)return 'approved';if(dec.measure&&dec.measure!=='exc')return 'rejected';return 'pending'}
window.vioItems=function(kind,m){try{return vioScan(m).filter(function(x){return x.kind===kind}).map(function(x){var dec=vioGet(x.eid,x.date,x.kind);return {t:(x.date||'')+'T00:00',g:vioG(dec),ty:kind,nm:(empName(empOf(x.eid))||''),h:function(){return vioCard(x)}}})}catch(e){return []}};
window.vioScanOwn=function(eid,m){try{return vioScan(m).filter(function(x){return x.eid===eid})}catch(e){return []}};
window.myVioList=function(kind){var m=(S.month||todayISO().slice(0,7));var all=[];try{all=vioScan(m).filter(function(x){return x.kind===kind&&x.eid===(S.emp&&S.emp.id)})}catch(e){}
  if(!all.length)return '<div class="card empty">ამ თვეს '+(kind==='late'?'დაგვიანება':'გაცდენა')+' არ არის ✓</div>';
  return all.map(function(x){var dec=vioGet(x.eid,x.date,x.kind);var st=dec?(dec.excused?'<span class="rq-st ok">საპატიო</span>':'<span class="rq-st bad">არა საპატიო'+(dec.measure&&dec.measure!=='exc'?' · '+vioMeasL(dec.measure):'')+'</span>'):'<span class="rq-st n">განიხილება</span>';
    return '<div class="ai"><span class="sch-ic md" style="background:'+(kind==='late'?'#FEF3C7':'#FEE2E2')+'">'+(kind==='late'?'⏰':'🚫')+'</span><div class="ai-b"><div class="ai-t"><strong>'+(kind==='late'?'დაგვიანება':'გაცდენა')+'</strong>'+st+'</div><div class="ai-s">'+fmt(x.date)+(x.came?' · მოვიდა '+x.came:'')+'</div></div></div>'}).join('');
};
window.vioOpen=function(kind){S._vioKind=kind;S._vioM=(S.month||todayISO().slice(0,7));S._vioTab='pending';openModal(vioHTML())};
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
  return '<article class="rq-c vio-c"><div class="rq-h"><span class="rq-ic" style="background:'+cc+';color:#fff">'+ic+'</span><strong>'+ttl+'</strong>'+st+'</div>'+
    '<div class="rq-r">'+(typeof RQ_IC!=='undefined'&&RQ_IC.user||'')+'<b>'+esc(empName(e))+'</b></div>'+
    '<div class="rq-r">'+(typeof RQ_IC!=='undefined'&&RQ_IC.bld||'')+'<span>'+esc(unitName(e.unitId))+'</span></div>'+
    '<div class="rq-s"><div>'+(typeof RQ_IC!=='undefined'&&RQ_IC.cal||'')+'<span>'+when+'</span></div></div>'+acts+'</article>';
}
function vioHTML(){var kind=S._vioKind,m=S._vioM;var all=vioScan(m).filter(function(x){return x.kind===kind});
  var tab=S._vioTab||'pending';var buckets={pending:[],exc:[],unexc:[]};all.forEach(function(x){buckets[vioClass(x)].push(x)});
  var title=(kind==='late'?'⏰ დაგვიანებები':'🚫 გაცდენები')+' — '+vioMLabel(m);
  var tabBtn=function(key,label){return '<button class="vio-tab '+(tab===key?'on':'')+'" onclick="S._vioTab=\''+key+'\';openModal(vioHTML())">'+label+' <b>'+buckets[key].length+'</b></button>'};
  var items=buckets[tab];var shown=items.slice(0,60);var list=shown.map(vioCard).join('')||'<div class="card empty">ცარიელია ✓</div>';
  var more=(items.length>shown.length)?'<div class="help" style="text-align:center;margin-top:8px">ნაჩვენებია '+shown.length+' / '+items.length+' — დაამუშავე ზედები, სია შემცირდება</div>':'';
  return '<h2>'+title+'</h2><div class="help">მიეცი სტატუსი — საქმე გადავა საპატიო ან არა საპატიო სიაში და განუხილველებს მოაკლდება. ფულადი ზომა ემატება მიმდინარე თვის ხელფასს (თუ გახსნილია).</div>'+
    '<div class="vio-tabs">'+tabBtn('pending','განუხილველი')+tabBtn('exc','საპატიო')+tabBtn('unexc','არა საპატიო')+'</div>'+
    '<div class="vio-list">'+list+'</div>'+more+'<div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">დახურვა</button></div>';
}
async function vioWrite(eid,date,kind,patch){var cur=vioGet(eid,date,kind)||{};var rec=Object.assign({id:vioId(eid,date,kind),eid:eid,employeeId:eid,date:date,kind:kind},cur,patch,{by:S.emp&&S.emp.id,at:new Date().toISOString()});await dbSet('violations',rec.id,rec);
  try{await audit('violation.'+(patch.measure||(patch.excused?'excused':'set')),empName(empOf(eid))+' · '+fmt(date)+' · '+(kind==='late'?'დაგვიანება':'გაცდენა')+(patch.amount?' · '+money(patch.amount):''))}catch(e){}
}
async function vioMaybeDeduct(eid,m,label,amount){try{var sh=(typeof sheetOf==='function')?sheetOf(m):null;if(!sh||sh.status==='approved')return false;var r=Object.assign({},sh.rows&&sh.rows[eid]);if(!r||r.base==null)return false;
  var items=(r.dedItems||[]).slice();items.push({name:label,amount:r2(amount),rec:false});r.dedItems=items;r.deduction=r2(items.reduce(function(n,d){return n+(+d.amount||0)},0));if(typeof finRow==='function')finRow(r);
  var rows=Object.assign({},sh.rows);rows[eid]=r;await dbSet('payroll',m,Object.assign({},sh,{rows:rows}));return true;}catch(e){return false}}
window.vioAct=function(k,action){var p=k.split('~');var eid=p[0],date=p[1],kind=p[2];var m=S._vioM;
  if(action==='exc'){vioWrite(eid,date,kind,{excused:true,measure:'exc',amount:0}).then(function(){render();toast('✓ საპატიოდ მონიშნულია')});return}
  if(action==='unexc'){vioWrite(eid,date,kind,{excused:false,measure:null,amount:0}).then(function(){render();toast('✕ არა საპატიო — აირჩიე სანქცია')});return}
  if(action==='reset'){dbDel('violations',vioId(eid,date,kind)).then(function(){render();toast('↩ დაბრუნდა განუხილველში')});return}
  if(action==='reprimand'||action==='remark'){vioWrite(eid,date,kind,{excused:false,measure:action,amount:0}).then(function(){render();toast(vioMeasL(action)+' დაფიქსირდა')});return}
  if(action==='ded'||action==='fine'){S._vioAmt={eid:eid,date:date,kind:kind,measure:action};openModal(vioAmtHTML());return}
};
function vioAmtHTML(){var a=S._vioAmt;var e=empOf(a.eid)||{};return '<h2>'+vioMeasL(a.measure)+' — '+esc(empName(e))+'</h2><div class="small muted" style="margin-bottom:8px">'+(a.kind==='late'?'დაგვიანება':'გაცდენა')+' · '+fmt(a.date)+'</div><div class="form">'+field('თანხა (₾)',inp('vio_amt','','number','step="0.01" min="0" inputmode="decimal"'))+'</div><div class="row" style="margin-top:12px"><button class="btn primary" onclick="vioAmtSave()">✓ დაფიქსირება</button></div>';}
window.__vioBack=function(){return vioHTML()};
window.vioAmtSave=function(){var a=S._vioAmt;var amt=+val('vio_amt')||0;if(amt<=0){toast('მიუთითე თანხა');return}
  vioWrite(a.eid,a.date,a.kind,{excused:false,measure:a.measure,amount:r2(amt)}).then(async function(){var applied=await vioMaybeDeduct(a.eid,S._vioM,vioMeasL(a.measure)+' ('+(a.kind==='late'?'დაგვიანება':'გაცდენა')+' '+fmt(a.date)+')',amt);S._vioAmt=null;closeModal();render();toast(vioMeasL(a.measure)+' '+money(amt)+(applied?' — ხელფასს დაემატა':' დაფიქსირდა'))});
};
})();
