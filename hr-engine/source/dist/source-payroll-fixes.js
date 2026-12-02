/* LOCAL ONLY: source-preserving payroll regression overlay. */

/* ===================== v123: "ჩემი ხელფასი" employee payslip — reference redesign ===================== */
(function(){
if(typeof EXTRA_VIEWS==='undefined'||typeof PC==='undefined')return;
if(typeof COLS!=='undefined'&&!COLS.includes('advances')){COLS.push('advances');if(!col.advances)col.advances=[]}
const MN=(typeof MONTHS!=='undefined')?MONTHS:['იანვარი','თებერვალი','მარტი','აპრილი','მაისი','ივნისი','ივლისი','აგვისტო','სექტემბერი','ოქტომბერი','ნოემბერი','დეკემბერი'];
const cMon=()=>todayISO().slice(0,7);
const R2=n=>Math.round((+n||0)*100)/100;
const psM2=n=>{const v=Math.abs(+n||0).toFixed(2).split('.');return ((+n||0)<0?'−':'')+v[0].replace(/\B(?=(\d{3})+(?!\d))/g,' ')+','+v[1]+' ₾'};
const ICO={
 brief:'<rect x="3" y="6.5" width="14" height="10" rx="2"/><path d="M7 6.5V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 13 5v1.5"/><path d="M3 11h14"/>',
 clock:'<circle cx="10" cy="10" r="7"/><path d="M10 6.2v4l2.6 1.6"/>',
 umbrella:'<path d="M10 3.2c3.6 0 6.6 2.8 6.9 6.3H3.1A6.9 6.9 0 0 1 10 3.2z"/><path d="M10 9.5v4.8a2 2 0 0 0 4 0"/><path d="M10 3.2V2"/>',
 med:'<rect x="3.5" y="5.5" width="13" height="11" rx="2.2"/><path d="M7 5.5V4.3A1.3 1.3 0 0 1 8.3 3h3.4A1.3 1.3 0 0 1 13 4.3v1.2"/><path d="M10 9v4M8 11h4"/>',
 gift:'<rect x="3.2" y="8" width="13.6" height="3.4" rx="1"/><path d="M4.4 11.4h11.2V16a1.4 1.4 0 0 1-1.4 1.4H5.8A1.4 1.4 0 0 1 4.4 16z"/><path d="M10 8v9.4"/><path d="M10 8S8.7 4.3 7 4.3 5.4 8 10 8zM10 8s1.3-3.7 3-3.7S14.6 8 10 8z"/>',
 bank:'<path d="M3 8.2 10 4l7 4.2"/><path d="M4.5 8.5v6M8 8.5v6M12 8.5v6M15.5 8.5v6"/><path d="M3 16.5h14"/>',
 doc:'<path d="M5.5 3h5l4 4v10H5.5z"/><path d="M10.5 3v4h4"/><path d="M7.5 11h5M7.5 14h5"/>',
 shield:'<path d="M10 3 4.5 5v4.2c0 3.5 2.4 6.3 5.5 7.3 3.1-1 5.5-3.8 5.5-7.3V5z"/>',
 wallet:'<rect x="3" y="5.5" width="14" height="11" rx="2.5"/><path d="M13.5 10.2h3.5v2.6h-3.5a1.3 1.3 0 0 1 0-2.6z"/>',
 arrow:'<circle cx="10" cy="10" r="7"/><path d="M10 6.5v7M7.2 10.8 10 13.5l2.8-2.7"/>',
 coins:'<ellipse cx="10" cy="6" rx="5.8" ry="2.4"/><path d="M4.2 6v3.6c0 1.3 2.6 2.4 5.8 2.4s5.8-1.1 5.8-2.4V6"/><path d="M4.2 9.6v3.6c0 1.3 2.6 2.4 5.8 2.4s5.8-1.1 5.8-2.4V9.6"/>',
 cal:'<rect x="3" y="4.2" width="14" height="12.8" rx="2.4"/><path d="M3 8h14"/><path d="M7 3v3M13 3v3"/>',
 list:'<path d="M7 5.5h8M7 10h8M7 14.5h8"/><path d="M3.8 5.5h.01M3.8 10h.01M3.8 14.5h.01"/>',
 calc:'<rect x="4" y="3" width="12" height="14" rx="2.4"/><path d="M6.8 6.5h6.4"/><path d="M7 10h.01M10 10h.01M13 10h.01M7 13h.01M10 13h.01M13 13h.01"/>',
 info:'<circle cx="10" cy="10" r="7"/><path d="M10 9v4.2M10 6.6h.01"/>',
 check:'<circle cx="10" cy="10" r="7"/><path d="M6.7 10.2 9 12.4l4.3-4.4"/>',
 x:'<circle cx="10" cy="10" r="7"/><path d="M7.5 7.5l5 5M12.5 7.5l-5 5"/>',
 chev:'<path d="M8 5.5 13 10l-5 4.5"/>',
 chevup:'<path d="M5.5 12 10 7.5l4.5 4.5"/>'
};
function svg(n,c){return `<svg class="ps-ic" viewBox="0 0 20 20" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICO[n]||''}</svg>`}
function psSeed(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)}
function psSt(e,m){const cm=cMon(),td=todayISO();if(m>cm)return 'future';if(m===cm)return 'current';const c=PC.get(m,e.id);if(c&&['ok','auto','dispute'].includes(c.status))return c.status==='dispute'?'dispute':'done';if(PC.open().includes(m)&&PC.subject(e,m)&&td<=PC.deadline(m))return 'toconfirm';return 'unconfirmed'}
function psMonths(e,y){const out=[];for(let mo=1;mo<=12;mo++){const m=y+'-'+pad(mo);if((e.hireDate||'0000-00')>m+'-31')continue;out.push(m)}return out}
function psAdv(e,m){return R2((col.advances||[]).filter(a=>a.employeeId===e.id&&a.month===m).reduce((n,a)=>n+(+a.amount||0),0))}
/* Actual persisted payroll/timesheet data. No simulated attendance or advances. */
function psSim(e,m){
  const D=PC.detail(e,m),r=D.row||{},ts=D.ts||{},base=+r.base||0,wd=workDaysInMonth(m)||22;
  const hasStoredRow=Boolean(D.sheet?.rows?.[e.id]),legacy=hasStoredRow&&r.hourlyPayRate==null;
  const rate=legacy?null:Number(r.hourlyPayRate??(e.payType==='hourly'?e.hourlyRate||hourlyRate(e):hourlyRate(e)));
  const payType=legacy?null:(r.payType||e.payType||'fixed'),factor=legacy?null:Number(r.overtimeFactor??settings().overtimeRate??1.25);
  const dates=new Set((col.attendance||[]).filter(a=>a.employeeId===e.id&&a.date?.slice(0,7)===m&&HRWorktime.isRecorded(a)&&!(a.out&&a.in&&(new Date(a.out)-new Date(a.in))<300000)).map(a=>a.date));
  const advance=psAdv(e,m),net=R2(r.net);
  return {month:m,base,rate,payType,factor,wd,dayRate:base/wd,workedDays:dates.size,schedH:+ts.worked||0,workedH:r.workedHours??(+ts.worked||0),
    extraH:+r.addHours||0,extraPay:+r.addPay||0,otH:+r.otHours||0,otRestHours:+r.otRestHours||0,splitOvertime:r.otRestHours!=null,otPay:+r.otPay||0,swIn:+r.swIn||0,swOut:+r.swOut||0,
    paidLeaveDays:+ts.leave||0,paidLeavePay:0,sickDays:+r.sickDays||0,sickDed:+r.sickDed||0,unpaidDays:+r.unpaidDays||0,unpaidDed:+r.unpaidDed||0,
    bonus:+r.bonus||0,otherDed:+r.deduction||0,gross:+r.gross||0,pension:+r.pensEmp||0,tax:+r.tax||0,net,advance,remaining:R2(net-advance),cur:m===cMon(),hasStoredRow,final:hasStoredRow&&D.final===true};
}
function dr(ic,c,lbl,sub,val,opt){opt=opt||{};let vc=/^\+/.test(val)?'pos':/^[−-]/.test(val)?'neg':'dark';if(opt.fin)vc='fin';return `<div class="ps-dr2 ${opt.fin?'is-fin':''}"><span class="ps-dic">${svg(ic,c)}</span><span class="ps-dl2">${lbl}${sub?` · <i>${sub}</i>`:''}</span><span class="ps-dv ${vc}">${val}</span></div>`}
function psHdr(m,status){let bcls,bic,blbl,dl;
  if(status==='toconfirm'){bcls='tc';bic=svg('clock','#c2410c');blbl='დასადასტურებელია';dl='ვადა: <b>'+fmt(PC.deadline(m))+'</b>'}
  else if(status==='current'){bcls='cur';bic=svg('clock','#7c3aed');blbl='მიმდინარე';dl='დღეა: <b>'+fmt(todayISO())+'</b>'}
  else {bcls='dn';bic=svg('check','#16a34a');blbl='დადასტურებულია';dl='ვადა: <b>'+fmt(PC.deadline(m))+'</b>'}
  return `<div class="ps-mh2"><span class="ps-mcal">${svg('cal','#2563eb')}</span><div class="ps-mht"><div class="ps-mtitle">${PC.label(m)}</div><div class="ps-mdl">${dl}</div></div><span class="ps-bdg ${bcls}">${bic} ${blbl}</span></div>`}
function psWork(d){const mix=[];if(d.extraH)mix.push('დამატებითი <b>'+d.extraH+' სთ</b>');if(d.otH)mix.push((d.splitOvertime?'ფულადი ზეგანაკვეთური':'ზეგანაკვეთური')+' <b>'+d.otH+' სთ</b>');if(d.otRestHours)mix.push('ზეგანაკვეთური დასვენებით <b>'+d.otRestHours+' სთ</b>');
  return `<div class="ps-work" role="button" tabindex="0" aria-label="ნამუშევარი დღეების ნახვა" onclick="hrWorkedDays('${d.month}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();hrWorkedDays('${d.month}')}"><span class="ps-work-ic">${svg('clock','#4f46e5')}</span><div><div class="ps-work-l">ნამუშევარი:</div><div class="ps-work-v">${d.workedDays} დღე · ${d.workedH} სთ</div></div></div>${mix.length?`<div class="ps-mix">${svg('info','#4f46e5')}<span>მათ შორის: ${mix.join(' · ')}</span></div>`:''}`}
function psWorkLite(d){return `<div class="ps-worklite" role="button" tabindex="0" aria-label="ნამუშევარი დღეების ნახვა" onclick="hrWorkedDays('${d.month}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();hrWorkedDays('${d.month}')}">${svg('clock','#4f46e5')} ნამუშევარი: <b>${d.workedDays} დღე · ${d.workedH} სთ</b></div>`}
function psGrossLines(d){
  let h=dr('brief','#2563eb','ძირითადი ანაზღაურება',d.payType==='hourly'&&R2(d.workedH*d.rate)===R2(d.base)?d.workedH+' სთ × '+psM2(d.rate):d.payType==='fixed'?'ფიქსირებული':'',d.base?psM2(d.base):'მითითებული არ არის');
  if(d.extraPay)h+=dr('clock','#7c3aed','დამატებითი',d.extraH+' სთ','+'+psM2(d.extraPay));
  if(d.otPay)h+=dr('clock','#dc2626','ზეგანაკვეთური',d.otH+' სთ'+(d.factor!==null?' · კოეფიციენტი ×'+d.factor:'')+(d.otH?' · საათში '+psM2(R2(d.otPay/d.otH)):''),'+'+psM2(d.otPay));
  if(d.otRestHours)h+=dr('clock','#7c3aed','ზეგანაკვეთური დასვენებით','',d.otRestHours+' სთ');
  if(d.paidLeavePay)h+=dr('umbrella','#f59e0b','ანაზღაურებადი შვებულება',d.paidLeaveDays+' დღე','+'+psM2(d.paidLeavePay));
  if(d.sickDays||d.sickDed)h+=dr('med','#ef4444','ბიულეტენი',d.sickDays+' დღე',d.sickDed?'−'+psM2(d.sickDed):psM2(0));
  if(d.bonus)h+=dr('gift','#7c3aed','ბონუსი','','+'+psM2(d.bonus));
  if(d.unpaidDed)h+=dr('clock','#dc2626','უხელფასო',d.unpaidDays+' დღე','−'+psM2(d.unpaidDed));
  if(d.swIn)h+=dr('clock','#7c3aed','ცვლის გაცვლა · დამატება','','+'+psM2(d.swIn));
  if(d.swOut)h+=dr('clock','#dc2626','ცვლის გაცვლა · შემცირება','','−'+psM2(d.swOut));
  if(d.otherDed)h+=dr('shield','#dc2626','დაქვითვა (გათვალისწინებულია დარიცხულში)','','−'+psM2(d.otherDed));
  const subtotal=R2(d.base+d.extraPay+d.otPay+d.paidLeavePay+d.bonus+d.swIn-d.swOut-d.sickDed-d.unpaidDed-d.otherDed);
  if(subtotal!==R2(d.gross))h+='<p class="ps-note2" role="status">დარიცხულის ჩაშლა შესადარებელია დამტკიცებულ უწყისთან.</p>';
  return h;
}
function psDetails(d){
  let s=`<div class="ps-sech">${svg('list','#16a34a')} თვის დეტალები</div><div class="ps-card">`;
  s+=psGrossLines(d);
  s+='</div>';
  s+=`<div class="ps-sech">${svg('calc','#16a34a')} ხელფასის გამოთვლა</div><div class="ps-card">`;
  s+=dr('bank','#dc2626','დარიცხული','',psM2(d.gross));
  if(d.pension)s+=dr('doc','#dc2626','საპენსიო','','−'+psM2(d.pension));
  if(d.tax)s+=dr('doc','#dc2626','საშემოსავლო','','−'+psM2(d.tax));
  
  s+=dr('wallet','#16a34a','ხელფასი ჩამოქვითვების შემდეგ','',psM2(d.net));
  if(d.advance)s+=dr('arrow','#2563eb','ავანსად უკვე ჩარიცხული','','−'+psM2(d.advance));
  s+=dr('coins','#16a34a','დარჩა ჩასარიცხი','',psM2(d.remaining),{fin:1});
  s+='</div>';return s}
function psCurDetails(d){
  let s=`<div class="ps-sech">${svg('list','#16a34a')} ამ თვის მონაცემები</div><div class="ps-card">`;
  s+=psGrossLines(d);
  const label=d.final?'დამტკიცებულ უწყისში დარიცხული':d.hasStoredRow?'სამუშაო უწყისში დარიცხული':'სრული თვის სავარაუდო დარიცხვა';
  s+=dr('coins','#16a34a',label,'',psM2(d.gross),{fin:1})+'</div>';
  if(!d.hasStoredRow)s+='<div class="ps-note2">'+svg('info','#8a94a6')+' წინასწარი გათვლა განახლდება სამუშაო და სახელფასო მონაცემების ცვლილებისას.</div>';
  return s}
function psBtns(m){return `<div class="ps-btns"><button class="ps-b no" onclick="psDecline('${m}')">არ ვეთანხმები</button><button class="ps-b ok" onclick="psConfirm('${m}')">${svg('check','#fff')} ვადასტურებ</button></div>`}
function psEmpty(t,s){return `<div class="ps-empty2"><div class="ps-empty-t">${t}</div><div class="ps-empty-s">${s}</div></div>`}
function psFresh(){
  const e=S.emp;const cm=cMon();
  const pend=PC.open().filter(m=>PC.subject(e,m)&&!PC.get(m,e.id)&&todayISO()<=PC.deadline(m)).sort().reverse();
  let tab=S._psTab2;if(tab!=='toconfirm'&&tab!=='current'&&tab!=='done')tab=pend.length?'toconfirm':'current';
  const tb=(k,ic,lbl)=>`<button class="ps-tab ${tab===k?'on':''}" onclick="psTab2('${k}')">${svg(ic,tab===k?'#2563eb':'#9aa5b5')} ${lbl}</button>`;
  let body='';
  if(tab==='toconfirm'){
    body=pend.length?pend.map(m=>{const d=psSim(e,m);return `<div class="ps-mcard">${psHdr(m,'toconfirm')}${psWork(d)}${psDetails(d)}${psBtns(m)}</div>`}).join(''):psEmpty('დასადასტურებელი თვე არ არის','ამჟამად დასადასტურებელი თვე არ არის');
  }else if(tab==='current'){
    const d=psSim(e,cm);body=`<div class="ps-mcard">${psHdr(cm,'current')}${psWork(d)}${psCurDetails(d)}</div>`;
  }else{
    const y=S._psY||+cm.split('-')[0];
    const conf=psMonths(e,y).filter(m=>{if(m>=cm)return false;const st=psSt(e,m);return st==='done'||st==='dispute'||(st==='unconfirmed'&&!!sheetOf(m))}).sort().reverse();
    const hireY=+((e.hireDate||cm).split('-')[0]);const cy=+cm.split('-')[0];const years=[];for(let yy=cy;yy>=Math.min(hireY,cy);yy--)years.push(yy);
    const recent=conf.find(m=>psSt(e,m)==='done');
    const openM=(S._psOpen==='__none__')?null:((S._psOpen&&conf.includes(S._psOpen))?S._psOpen:conf[0]);
    let head=(recent?`<div class="ps-ok2">${svg('check','#16a34a')} ${MN[+recent.split('-')[1]-1]} დადასტურებულია</div>`:'')+
      `<div class="ps-donehd"><span class="ps-dh-l">${svg('cal','#2563eb')} წინა თვეები</span><select class="ps-year" onchange="S._psY=+this.value;S._psOpen='';render()">${years.map(yy=>`<option value="${yy}" ${yy===y?'selected':''}>${yy}</option>`).join('')}</select></div>`;
    let list='';
    conf.forEach(m=>{const d=psSim(e,m);const op=m===openM;const st=psSt(e,m);
      if(op){const bdg=st==='unconfirmed'?`<span class="ps-bdg tc">${svg('clock','#c2410c')} დაუდასტურებელია</span>`:st==='dispute'?`<span class="ps-bdg dis">${svg('x','#dc2626')} უარყოფილია</span>`:`<span class="ps-bdg dn">${svg('check','#16a34a')} დადასტურებულია</span>`;
        list+=`<div class="ps-mcard op"><div class="ps-mh2 click" onclick="psOpen('${m}')"><span class="ps-mcal">${svg('cal','#2563eb')}</span><div class="ps-mht"><div class="ps-mtitle">${PC.label(m)}</div><div class="ps-mdl">ვადა: <b>${fmt(PC.deadline(m))}</b></div></div>${bdg}<span class="ps-chev2">${svg('chevup','#94a3b8')}</span></div>${psWorkLite(d)}${psDetails(d)}</div>`;
      }else{
        list+=`<div class="ps-crow" onclick="psOpen('${m}')"><span class="ps-crow-ic">${svg('cal','#2563eb')}</span><span class="ps-crow-l">${PC.label(m)}</span><span class="ps-crow-v">${psM2(d.net)}</span><span class="ps-crow-ch">${svg('chev','#94a3b8')}</span></div>`;
      }});
    body=conf.length?head+list:psEmpty('დადასტურებული თვე არ არის','ამ წელს ჯერ არცერთი თვე არ დაგიდასტურებია');
  }
  return `<div class="ps-wrap"><div class="page-head"><h1>ჩემი ხელფასი</h1></div><div class="ps-tabs">${tb('toconfirm','clock','დასადასტურებელი')}${tb('current','cal','მიმდინარე')}${tb('done','check','წინა თვეები')}</div>${body}</div>`;
}
window.psTab2=function(k){S._psTab2=k;S._psOpen='';render()};
window.psOpen=function(m){S._psOpen=(S._psOpen===m)?'__none__':m;render()};
window.psConfirm=function(m){const e=S.emp;const d=psSim(e,m);
  openModal(`<div class="ps-cm"><h2>ადასტურებ თვის მონაცემებს?</h2><p class="ps-cm-sub">გადამოწმე მონაცემები და აირჩიე პასუხი</p>
    <div class="ps-cm-card"><div class="ps-cm-m">${svg('cal','#2563eb')} ${PC.label(m)}</div>
      <div class="ps-cm-r"><span>${svg('wallet','#16a34a')} ხელფასი ჩამოქვითვების შემდეგ</span><b>${psM2(d.net)}</b></div>
      ${d.advance?`<div class="ps-cm-r"><span>${svg('arrow','#2563eb')} ავანსად ჩარიცხული</span><b class="neg">−${psM2(d.advance)}</b></div>`:''}
      <div class="ps-cm-r fin"><span>${svg('coins','#16a34a')} დარჩა ჩასარიცხი</span><b>${psM2(d.remaining)}</b></div>
    </div>
    <div class="ps-cm-note">${svg('info','#64748b')} დადასტურება არ ნიშნავს თანხის ჩარიცხვას.</div>
    <div class="ps-btns"><button class="ps-b no" onclick="closeModal()">არა, დავბრუნდები</button><button class="ps-b ok" onclick="psDoConfirm('${m}')">${svg('check','#fff')} კი, ვადასტურებ</button></div></div>`)};
window.psDoConfirm=async function(m){await PC.answer(m,'ok');S._psTab2='done';S._psOpen=m;render()};
window.psDecline=function(m){S._psDtxt='';
  openModal(`<div class="ps-cm"><h2>რას არ ეთანხმები?</h2><p class="ps-cm-sub">მიუთითე დღე და მიზეზი — ადმინისტრაცია გადაამოწმებს.</p>
    <textarea class="ps-ta" rows="4" placeholder="მაგ: 12 ოქტომბერს ზეგანაკვეთური არ ჩაითვალა…" oninput="S._psDtxt=this.value"></textarea>
    <div class="ps-btns"><button class="ps-b no" onclick="closeModal()">გაუქმება</button><button class="ps-b warn" onclick="psDoDecline('${m}')">გაგზავნა</button></div></div>`)};
window.psDoDecline=async function(m){if(!(S._psDtxt||'').trim()){toast('მიუთითე მიზეზი');return}await PC.answer(m,'dispute',S._psDtxt.trim());S._psTab2='done';S._psOpen=m;render()};
{const _p=EXTRA_VIEWS.payslip;EXTRA_VIEWS.payslip=function(){if(S.emp&&S.workspace!=='admin')return psFresh();return _p()}}
})();


{const _worked=openModal;window.__HR_PAYROLL_DETAILS_ACTUAL=true;const _days=window.hrWorkedDays;if(typeof _days==='function')window.hrWorkedDays=function(...args){const prior=openModal;openModal=function(html){return prior(typeof html==='string'?html.replace('ხელფასის ბარათის სიმულაციური ჯამი შეიძლება ამ სიას არ ემთხვეოდეს.','ბარათის დღეები ამავე შენახულ დასწრებას ეფუძნება. საათები არსებული ტაბელის წესით ითვლება.'):html);};try{return _days(...args);}finally{openModal=prior;}};}

rowSync=function(){const E=S._rowEdit;if(!E)return;if($('#pr1'))E.bonus=+val('pr1')||0;if($('#pr6'))E.addHours=+val('pr6')||0;if($('#pr3'))E.otHours=+val('pr3')||0;if($('#pr4'))E.base=+val('pr4')||0;if($('#pr5'))E.note=val('pr5')||'';E.ded=E.ded.map((d,i)=>$('#de_a'+i)?{...d,name:val('de_n'+i),amount:+val('de_a'+i)||0,rec:d.rec}:d)}
;
/* Restore paid-swap inputs lost by the final original finRow overwrite. No stored-sheet write. */
finRow=function(r){r.addPay=r.addPay||0;r.gross=r2(r.base-r.unpaidDed-r.sickDed+r.addPay+r.otPay+r.bonus-r.deduction+(r.swIn||0)-(r.swOut||0));const g=Math.max(0,r.gross);r.pensEmp=r.pension?r2(g*pensRate()/100):0;r.pensEmpl=r.pensEmp;r.tax=r.taxFree?0:r2((g-r.pensEmp)*taxRate()/100);r.net=r2(r.gross-r.pensEmp-r.tax);return r};
