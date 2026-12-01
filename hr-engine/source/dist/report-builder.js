/* Admin-only local report builder. Reads source records; never mutates HR data.
   Client-side checks are not server authorization. */
(function(){
'use strict';
const groupLabels={personal:'თანამშრომლის მიმდინარე მონაცემები',attendance:'დასწრება',applications:'განაცხადები და შვებულება',career:'კარიერა და პირობები',finance:'ანაზღაურება',documents:'დოკუმენტები',learning:'სწავლება და ტესტები',records:'შენიშვნები და ქონება',offboarding:'გადაბარება',history:'ისტორია და ცვლილებები',shifts:'გრაფიკი და ცვლები'};
const labels={firstName:'სახელი',lastName:'გვარი',pid:'პირადი ნომერი',tabelNo:'ტაბელის ნომერი',phone:'ტელეფონი',email:'ელფოსტა',iban:'საბანკო ანგარიში',unitId:'ობიექტი',positionId:'თანამდებობა',hireDate:'მიღების თარიღი',originalHireDate:'პირველი მიღების თარიღი',terminatedAt:'წასვლის თარიღი',termReason:'წასვლის მიზეზი',status:'სტატუსი',salary:'ხელფასი',workRate:'კვირის დატვირთვა',birthDate:'დაბადების თარიღი',gender:'სქესი',address:'მისამართი',registeredAddress:'რეგისტრაციის მისამართი',actualAddress:'ფაქტობრივი მისამართი',emergencyName:'საგანგებო საკონტაქტო პირი',emergencyPhone:'საგანგებო ტელეფონი',emergencyRelation:'კავშირი',education:'განათლება',qualification:'კვალიფიკაცია',languages:'ენები',experience:'გამოცდილება',date:'თარიღი',from:'დაწყება',to:'დასრულება',in:'მოსვლა',out:'გასვლა',hours:'საათები',days:'დღეები',reason:'მიზეზი',note:'აღწერა',title:'სათაური',type:'ტიპი',createdAt:'შექმნის დრო',effectiveAt:'ფაქტობრივი დრო',byName:'ავტორი',gross:'დარიცხული',net:'ხელზე',bonus:'ბონუსი',deduction:'დაქვითვა',scheduleName:'ცვლის სახელი',scheduleStart:'ცვლის დასაწყისი',scheduleEnd:'ცვლის დასასრული',scheduleHours:'დაგეგმილი საათები',scheduleBreak:'დაგეგმილი შესვენება (წთ)',kind:'მოვლენის კატეგორია',detail:'აღწერა',author:'ავტორი',source:'წყარო',entered:'შეტანის დრო',at:'თარიღი',id:'ID',payrollRow:'სახელფასო მონაცემები'};
Object.assign(labels,{leaveBalance:'შვებულების მიმდინარე წლის ბალანსი',paid:'ანაზღაურებადი',unpaid:'უხელფასო',admin:'ადმინისტრაციული',alt:'ალტერნატიული',used:'გამოყენებული',left:'დარჩენილი'});
const blocked=/password|passwd|secret|token|credential|private.?key|dir.?key|salt|^enc$|^iv$|^pin$|^otp|^username$/i;
const excluded=/^(photos?|avatar|image|picture|filedata|blob|base64|dirKey|surveyAnswers|surveyResponses)$/i;
const skipPersonal=new Set(['dossierAudit','dossierRecords','employmentPeriods','termsHistory','pendingTerms']);
const escText=v=>esc(String(v==null?'':v));
const list=k=>Array.isArray(col[k])?col[k]:[];
const allowed=()=>!!(S.me&&S.emp&&S.workspace==='admin'&&!S.viewAs&&typeof isAdmin==='function'&&isAdmin());
const name=e=>typeof empName==='function'?empName(e):[e.firstName,e.lastName].filter(Boolean).join(' ');
const round=n=>Math.round(n*100)/100;
const shortDate=v=>String(v||'').slice(0,10);
function clean(v,depth=0){
 if(depth>10)return '[დამატებითი სიღრმე]';
 if(Array.isArray(v))return v.filter(x=>!(x&&typeof x==='object'&&blocked.test(String(x.field||'')))).map(x=>clean(x,depth+1));
 if(v&&typeof v==='object'){const o={};for(const [k,x] of Object.entries(v)){if(!blocked.test(k)&&!excluded.test(k)&&k!=='rows')o[k]=clean(x,depth+1)}return o}
 return v;
}
function flatten(v,prefix='',out={},depth=0){
 if(depth>8||v===undefined||v===null)return out;
 if(Array.isArray(v)){if(v.length)out[prefix]=JSON.stringify(clean(v));return out}
 if(typeof v==='object'){for(const [k,x] of Object.entries(v)){if(blocked.test(k)||excluded.test(k)||(!prefix&&skipPersonal.has(k))||k==='rows')continue;flatten(x,prefix?prefix+'.'+k:k,out,depth+1)}return out}
 if(prefix&&typeof v!=='function')out[prefix]=v;
 return out;
}
function label(path){return path.split('.').map(k=>labels[k]||k).join(' › ')}
function employeeValues(e){const values=flatten(e);if(e.unitId)values.unitId=typeof unitName==='function'?unitName(e.unitId):e.unitId;if(e.positionId)values.positionId=typeof posName==='function'?posName(e.positionId):e.positionId;try{if(typeof limits==='function'){const bal=limits(e);for(const k of ['paid','unpaid','admin','alt'])if(bal[k]){values['leaveBalance.'+k+'.used']=bal[k].used;values['leaveBalance.'+k+'.left']=bal[k].left}}}catch(_){}return values}
function employeeEvents(e){
 let ev=[];try{if(window.__dossierTest&&typeof window.__dossierTest.events==='function')ev=window.__dossierTest.events(e)}catch(_){}
 ev=ev.map(x=>{let raw=x.raw||{};if(x.source==='payroll')raw={id:raw.id,month:raw.month,status:raw.status,at:raw.at,employeeId:e.id,payrollRow:raw.rows&&raw.rows[e.id]};
   const values=flatten({at:x.at,entered:x.entered,detail:x.source==='audit'?'ცვლილების ჩანაწერი':x.source==='terms'?'სამუშაო პირობები':x.detail,author:x.author,status:x.status,source:x.source,raw:clean(raw)});
   return {group:groupLabels[x.kind]?x.kind:'history',at:x.at||'',end:raw.to||'',month:raw.month||'',values};
 });
 for(const sh of list('shifts').filter(r=>r.employeeId===e.id)){
  const sc=list('schedules').find(x=>x.id===sh.scheduleId)||{};
  ev.push({group:'shifts',at:sh.date||'',values:flatten({...clean(sh),scheduleName:sc.name,scheduleStart:sc.start,scheduleEnd:sc.end,scheduleHours:sc.hours,scheduleBreak:sc.breakMin})});
 }
 return ev;
}
function dateOK(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s}
function rangesFrom(opts){
 if(opts.mode==='months')return [...new Set(opts.months||[])].sort().map(m=>{if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(m))throw Error('არასწორი თვე');const [y,n]=m.split('-').map(Number);return {from:m+'-01',to:new Date(Date.UTC(y,n,0)).toISOString().slice(0,10)}});
 if(!dateOK(opts.from)||!dateOK(opts.to)||opts.to<opts.from)throw Error('მიუთითეთ სწორი საწყისი და საბოლოო თარიღი');
 return [{from:opts.from,to:opts.to}];
}
const dayIn=(day,ranges)=>ranges.some(r=>day>=r.from&&day<=r.to);
function eventIn(ev,ranges){let start=shortDate(ev.at);if(ev.month&&/^\d{4}-\d{2}$/.test(ev.month))return ranges.some(r=>ev.month>=r.from.slice(0,7)&&ev.month<=r.to.slice(0,7));if(!dateOK(start))return true;let end=shortDate(ev.end);if(!dateOK(end)||end<start)end=start;return ranges.some(r=>start<=r.to&&end>=r.from)}
function monthKeys(ranges){const all=new Set();for(const r of ranges){let y=+r.from.slice(0,4),m=+r.from.slice(5,7),last=r.to.slice(0,7),i=0;while(i++<1200){let k=y+'-'+String(m).padStart(2,'0');if(k>last)break;all.add(k);if(++m===13){m=1;y++}}if(i>1200)throw Error('პერიოდი მეტისმეტად დიდია')}return [...all].sort()}
function time(v){if(!v)return NaN;const s=String(v),iso=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(s)?s+'+04:00':s;return Date.parse(iso)}
function localDay(ms){return new Date(ms+4*3600000).toISOString().slice(0,10)}
function midnight(day){return Date.parse(day+'T00:00:00+04:00')}
function calculate(e,ranges){
 const records=list('attendance').filter(a=>a.employeeId===e.id&&!a.auto&&!a.simulation&&!String(a.id||'').startsWith('simulation:')),days={},intervals=[],workByDay=new Map();
 const dfor=day=>(days[day]||(days[day]={work:0,night:0,records:0,incomplete:false,unverified:false}));
 for(const a of records){
  const begin=time(a.in),end=time(a.out),fallback=shortDate(a.date||a.in),relevant=dateOK(fallback)&&dayIn(fallback,ranges);
  if(!Number.isFinite(begin)||!Number.isFinite(end)||end<begin){if(relevant)dfor(fallback).incomplete=true;continue}
  if(end-begin>7*86400000){if(relevant)dfor(fallback).incomplete=true;continue}
  const breaks=Array.isArray(a.breaks)?a.breaks:[],valid=[];
  let bad=false;
  for(const b of breaks){let x=time(b.from),y=time(b.to);if(!Number.isFinite(x)||!Number.isFinite(y)||y<x){bad=true;continue}x=Math.max(x,begin);y=Math.min(y,end);if(y>x)valid.push([x,y])}
  valid.sort((a,b)=>a[0]-b[0]);for(let i=1;i<valid.length;i++)if(valid[i][0]<valid[i-1][1])bad=true;
  const pieces=HRWorktime.recorded(a);
  let day=localDay(begin),last=localDay(Math.max(begin,end-1)),count=0;
  while(day<=last&&count++<9){
   const t0=midnight(day),lo=Math.max(t0,begin),hi=Math.min(t0+86400000,end);
   if(dayIn(day,ranges)){
    const v=dfor(day);v.records++;if(bad)v.incomplete=true;if(!Array.isArray(a.breaks)||a.autoOut===true)v.unverified=true;
    const parts=workByDay.get(day)||[];
    for(const [x,y] of pieces)if(x<hi&&y>lo)parts.push([Math.max(x,lo),Math.min(y,hi)]);
    workByDay.set(day,parts);intervals.push({day,lo,hi});
   }
   day=localDay(t0+86400000);
  }
 }
 for(const [day,pieces] of workByDay){
  const t=midnight(day),v=dfor(day);
  v.work=HRWorktime.hours(pieces,t,t+86400000);
  v.night=HRWorktime.hours(pieces,t,t+6*3600000)+HRWorktime.hours(pieces,t+22*3600000,t+86400000);
 }
 intervals.sort((a,b)=>a.lo-b.lo);for(let i=1;i<intervals.length;i++)if(intervals[i].lo<intervals[i-1].hi){dfor(intervals[i].day).incomplete=true;dfor(intervals[i-1].day).incomplete=true}
 for(const [day,v] of Object.entries(days))if(v.records&&leaveMark(e,day))v.incomplete=true;
 const today=typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10);
 for(const sh of list('shifts')){if(sh.employeeId!==e.id||!dateOK(sh.date)||!dayIn(sh.date,ranges)||sh.date>today||days[sh.date]||leaveMark(e,sh.date))continue;const sc=list('schedules').find(x=>x.id===sh.scheduleId);if(sc&&sc.start&&sc.end)dfor(sh.date).incomplete=true}
 return days;
}
function leaveMark(e,day){
 const types={paid:'ა/შ',unpaid:'უ/შ',sick:'ს/ფ',decret:'დ/შ-ა',absence:'გ',alt:'დ'};
 const apps=list('applications').filter(a=>a.employeeId===e.id&&a.status==='approved'&&types[a.type]&&a.from&&a.from<=day&&(a.to||a.from)>=day);
 if(apps.length>1)return '?';if(!apps.length)return '';
 if((apps[0].type==='paid'||apps[0].type==='alt')&&typeof isWorkDay==='function'&&!isWorkDay(day))return '?';
 if(apps[0].type==='decret'){const pay=String(apps[0].decretType||apps[0].payType||apps[0].comp||'');if(/unpaid|უანაზღაურებო/.test(pay))return 'დ/შ-უ';if(!/paid|ანაზღაურებადი/.test(pay))return '?'}
 return types[apps[0].type];
}
function summarizes(e,ranges){const days=calculate(e,ranges),months=monthKeys(ranges);return months.map(m=>{const entries=Object.entries(days).filter(([d])=>d.startsWith(m)),uncertain=entries.some(([,x])=>x.incomplete||x.unverified),work=entries.reduce((s,[,x])=>s+x.work,0),night=entries.reduce((s,[,x])=>s+x.night,0);return {month:m,days:uncertain?'გადასამოწმებელი':entries.filter(([,x])=>x.records&&!x.incomplete).length,work:uncertain?'გადასამოწმებელი':round(work),night:uncertain?'გადასამოწმებელი':round(night),review:uncertain?'არასრული, გადაფარული ან გადასამოწმებელი ჩანაწერი':entries.some(([,x])=>x.unverified)?'შესვენება არ არის სრულად დაფიქსირებული':'',entries:entries.length}})}
function monthRange(m){const [y,n]=m.split('-').map(Number);return {from:m+'-01',to:new Date(Date.UTC(y,n,0)).toISOString().slice(0,10)}}
function overtimeForMonth(e,month,selected){
 const full=monthRange(month);
 if(!selected.some(r=>r.from===full.from&&r.to===full.to))return '?';
 const sheets=list('payroll').filter(p=>(p.month||p.id)===month&&p.status==='approved'&&p.rows&&p.rows[e.id]);
 if(sheets.length!==1)return '?';
 const row=sheets[0].rows[e.id],hours=row.otHours,rest=row.otRestHours??0;
 return [hours,rest].every(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0)?round(hours+rest):'?';
}
function inspectionHourGroups(e,days,cells,overtime){
 if(cells.includes('?'))return ['?','?'];
 let rest=0,nightOnRest=0,night=0,total=0;
 for(const [date,record] of Object.entries(days)){
  if(!record.records||record.work<=0)continue;
  total+=record.work;night+=record.night;
  const holiday=typeof isHoliday==='function'&&isHoliday(date);
  if(holiday){rest+=record.work;nightOnRest+=record.night;continue}
  const shifts=list('shifts').filter(sh=>sh.employeeId===e.id&&sh.date===date);
  if(typeof isHoliday!=='function'||!shifts.some(sh=>list('schedules').some(sc=>sc.id===sh.scheduleId&&sc.start&&sc.end)))return ['?','?'];
 }
 const ordinary=Math.max(0,total-rest-night+nightOnRest);
 let other='?';
 if(ordinary<0.00001)other=0;
 else if(overtime===0)other=round(ordinary);
 else if(typeof overtime==='number'&&overtime<=total&&rest===0&&night===0)other=round(total-overtime);
 return [round(rest),other];
}
function buildSheets(employees,fields,ranges,mode,inspection,meta){
 const sheets=[],eventGroups=Object.keys(groupLabels).filter(k=>k!=='personal');
 const pfields=fields.filter(x=>x.startsWith('personal:')).map(x=>x.slice(9));
 if(pfields.length)sheets.push({name:'თანამშრომლები',rows:[['თანამშრომელი',...pfields.map(label)],...employees.map(e=>{const x=employeeValues(e);return [name(e),...pfields.map(k=>x[k]??'')]})]});
 for(const group of eventGroups){const keys=fields.filter(x=>x.startsWith(group+':')).map(x=>x.slice(group.length+1));if(!keys.length)continue;
  const rows=[['თანამშრომელი','მოვლენის თარიღი',...keys.map(label)]];
  for(const e of employees)for(const ev of employeeEvents(e)){if(ev.group===group&&eventIn(ev,ranges))rows.push([name(e),ev.at||'თარიღი უცნობია',...keys.map(k=>ev.values[k]??'')])}
  if(group==='finance')rows.push(['შენიშვნა: სახელფასო ჩანაწერი შეიძლება მთელ თვეს მოიცავდეს; ნაწილობრივი პერიოდისთვის თანხა არ გადანაწილებულა.']);
  sheets.push({name:groupLabels[group],rows});
 }
 if(fields.includes('summary:hours')){
  const monthly=[['თანამშრომელი','თვე','ნამუშევარი დღე','ნამუშევარი სთ','ღამის სთ','შემოწმება']],totals=[['თანამშრომელი','პერიოდი','ნამუშევარი დღე','ნამუშევარი სთ','ღამის სთ','შემოწმება']];
  for(const e of employees){const mm=summarizes(e,ranges);for(const m of mm)monthly.push([name(e),m.month,m.days,m.entries?m.work:'არ არის ჩანაწერი',m.entries?m.night:'არ არის ჩანაწერი',m.review]);const bad=mm.some(m=>!m.entries||typeof m.work!=='number');totals.push([name(e),ranges.map(r=>r.from+' – '+r.to).join('; '),bad?'გადასამოწმებელი':mm.reduce((s,m)=>s+m.days,0),bad?'გადასამოწმებელი':round(mm.reduce((s,m)=>s+m.work,0)),bad?'გადასამოწმებელი':round(mm.reduce((s,m)=>s+m.night,0)),mm.filter(m=>m.review).map(m=>m.month+': '+m.review).join('; ')])}
  if(mode==='monthly'||mode==='both')sheets.push({name:'თვეების მიხედვით',rows:monthly});
  if(mode==='total'||mode==='both')sheets.push({name:'პერიოდის ჯამი',rows:totals});
 }
 if(fields.includes('summary:leave')){
  const names=['paid','unpaid','admin','alt','sick'],heads=['ანაზღაურებადი','უხელფასო','ადმინისტრაციული','ალტერნატიული','ბიულეტენი'];
  const monthly=[['თანამშრომელი','თვე',...heads.map(x=>x+' დღე')]],total=[['თანამშრომელი','პერიოდი',...heads.map(x=>x+' დღე')]];
  for(const e of employees){const buckets={};for(const m of monthKeys(ranges))buckets[m]=Object.fromEntries(names.map(k=>[k,new Set()]));
   for(const a of list('applications')){if(a.employeeId!==e.id||a.status!=='approved'||!names.includes(a.type)||!dateOK(a.from)||!dateOK(a.to||a.from))continue;const end=a.to||a.from;if(end<a.from)continue;for(const r of ranges){let d=a.from>r.from?a.from:r.from,stop=end<r.to?end:r.to,n=0;while(d<=stop&&n++<36600){const def=typeof APP_TYPES!=='undefined'?APP_TYPES[a.type]:null;let include=true;if(def&&def.cal===false&&typeof isWorkDay==='function')include=isWorkDay(d);if(include&&buckets[d.slice(0,7)])buckets[d.slice(0,7)][a.type].add(d);d=new Date(Date.parse(d+'T00:00:00Z')+86400000).toISOString().slice(0,10)}}}
   const sums=Object.fromEntries(names.map(k=>[k,0]));for(const [m,b] of Object.entries(buckets)){const values=names.map(k=>b[k].size);values.forEach((v,i)=>sums[names[i]]+=v);monthly.push([name(e),m,...values])}total.push([name(e),ranges.map(r=>r.from+' – '+r.to).join('; '),...names.map(k=>sums[k])]);
  }
  monthly.push(['შენიშვნა','დადასტურებულ განაცხადებზე დაფუძნებული დღეები; სამუშაო/კალენდარული დღეები პროგრამის ტიპის მიხედვით.']);
  if(mode==='monthly'||mode==='both')sheets.push({name:'შვებულება თვეებით',rows:monthly});
  if(mode==='total'||mode==='both')sheets.push({name:'შვებულება ჯამურად',rows:total});
 }
 if(fields.includes('summary:payroll')){
  const monthly=[['თანამშრომელი','თვე','დარიცხული','ხელზე','ბონუსი','დაქვითვა','შენიშვნა']],total=[['თანამშრომელი','პერიოდი','დარიცხული','ხელზე','ბონუსი','დაქვითვა','შენიშვნა']],keys=['gross','net','bonus','deduction'];
  for(const e of employees){const sums=[0,0,0,0],missing=[false,false,false,false];for(const m of monthKeys(ranges)){const mr=monthRange(m),complete=ranges.some(r=>r.from<=mr.from&&r.to>=mr.to),p=list('payroll').find(x=>x.month===m&&x.rows&&x.rows[e.id]),row=p?.rows?.[e.id];let values=keys.map((k,i)=>{const n=row&&row[k];if(!complete||n===undefined||n===null||n===''||!Number.isFinite(Number(n))){missing[i]=true;return complete?'არ არის ჩანაწერი':'თვე სრულად არ არის არჩეული'}sums[i]+=Number(n);return Number(n)});monthly.push([name(e),m,...values,!complete?'თვის თანხა ნაწილობრივ პერიოდზე არ ნაწილდება':'არსებული სახელფასო ჩანაწერი'])}total.push([name(e),ranges.map(r=>r.from+' – '+r.to).join('; '),...sums.map((v,i)=>missing[i]?'გადასამოწმებელი':round(v)),'სრული თვეების არსებული მონაცემები']);}
  if(mode==='monthly'||mode==='both')sheets.push({name:'ხელფასი თვეებით',rows:monthly});
  if(mode==='total'||mode==='both')sheets.push({name:'ხელფასი ჯამურად',rows:total});
 }
 if(inspection){for(const month of monthKeys(ranges)){
  const full=monthRange(month),daysIn=+full.to.slice(8,10),selected=ranges.filter(r=>r.from<=full.to&&r.to>=full.from).map(r=>({from:r.from>full.from?r.from:full.from,to:r.to<full.to?r.to:full.to}));
  const row=(...cells)=>cells;const head=Array(40).fill('');head[0]='გვარი, სახელი';head[1]='პირადი / ტაბელის ნომერი';head[2]='თანამდებობა';head[3]='სამუშაოზე გამოცხადების / არგამოცხადების აღნიშვნები თვის დღეების მიხედვით';head[34]='სულ ნამუშევარი თვის განმავლობაში';
  const sub=Array(40).fill('');for(let i=0;i<31;i++)sub[3+i]=i+1;sub[34]='დღე';sub[35]='საათი — ჯამი';sub[36]='ზეგანაკვეთური';sub[37]='ღამე';sub[38]='დასვენება / უქმე';sub[39]='სხვა';
  const nums=Array(40).fill('');nums[0]='1';nums[1]='2';nums[2]='3';nums[3]='4';for(let i=34;i<40;i++)nums[i]=String(i-29);
  const rows=[row('დანართი №2 — სამუშაო დროის აღრიცხვის ფორმა • სამუშაო პროექტი'),row('ორგანიზაცია',meta.company||''),row('საიდენტიფიკაციო კოდი',meta.companyId||''),row('სტრუქტურული ერთეული',meta.unit||''),row('შედგენის თარიღი',meta.created||''),row('საანგარიშო პერიოდი',selected.map(r=>r.from+' — '+r.to).join('; ')),head,sub,nums];
  for(const e of employees){const days=calculate(e,selected),sum=summarizes(e,selected).find(x=>x.month===month);const cells=Array.from({length:31},(_,i)=>{if(i>=daysIn)return '—';const day=month+'-'+String(i+1).padStart(2,'0');if(!dayIn(day,selected))return '—';const d=days[day],leave=leaveMark(e,day);if(d&&(d.incomplete||d.unverified))return '?';if(d&&d.records)return round(d.work);
    if(leave)return leave;
    const planned=list('shifts').some(sh=>sh.employeeId===e.id&&sh.date===day);
    const application=list('applications').some(a=>a.employeeId===e.id&&a.status==='approved'&&a.from<=day&&(a.to||a.from)>=day);
    if(!planned&&!application&&typeof todayISO==='function'&&day<=todayISO()&&typeof isHoliday==='function'&&isHoliday(day))return 'დ';
    return '?'});
   const unknownDay=cells.includes('?');
   const reported=value=>unknownDay?(sum?.entries?'გადასამოწმებელი':'?'):(value??0);
   const overtime=overtimeForMonth(e,month,selected);
   const [rest,other]=inspectionHourGroups(e,days,cells,overtime);
   const position=e.positionId&&(typeof posName==='function'?posName(e.positionId):e.positionId);
   rows.push([[(e.lastName||'[გვარი არ არის მითითებული]'),(e.firstName||'[სახელი არ არის მითითებული]')].join(' '),String(e.pid||e.tabelNo||'არ არის მითითებული'),position&&position!=='—'?position:'არ არის მითითებული',...cells,reported(sum?.days),reported(sum?.work),overtime,reported(sum?.night),rest,other]);
  }
  rows.push(Object.assign(row('ხელმძღვანელი',meta.manager||'','ხელმოწერა ______________' ),{16:'თარიღი ______________'}),row('შევსებაზე პასუხისმგებელი პირი',meta.responsible||'','ხელმოწერა: ______________' ),row('პირობითი აღნიშვნები: დ — დასვენება / უქმე; ა/შ — ანაზღაურებადი შვებულება; უ/შ — ანაზღაურების გარეშე; დ/შ-ა / დ/შ-უ — დეკრეტული; ს/ფ — საავადმყოფო ფურცელი; გ — გაცდენა; ? — გადასამოწმებელი.'),row('ნაწილობრივი პერიოდი ან უცნობი / არასრული ჩანაწერი არ ნიშნავს ნულს. ზეგანაკვეთური, დასვენების / უქმე და სხვა საათები გადაამოწმეთ.'));
  sheets.push({name:'ტაბელი '+month,rows,layout:'timesheet'});
 }}
 return sheets;
}
let state={employees:new Set(),fields:new Set(),monthSet:new Set(),mode:'range',summary:'both',inspection:false,year:new Date().getFullYear()};
let reportInstance=0;
const arg=x=>escText(JSON.stringify(String(x)));
function inspectionDefaults(emps){const s=typeof settings==='function'?(settings()||{}):{},ids=[...new Set(emps.map(e=>e.unitId).filter(Boolean))];const single=ids.length===1&&emps.every(e=>e.unitId===ids[0]);const unit=single?list('units').find(u=>u.id===ids[0]):null;
 const director=s.directorId&&list('employees').find(e=>e.id===s.directorId);
 const managerName=s.signerName||(director?name(director):'');
 const directorPos=director?.positionId&&typeof posName==='function'?posName(director.positionId):'';
 return {company:s.legalName||s.company||'',companyId:s.companyId||'',unit:unit?.name||'',manager:[managerName,managerName&&(s.signerPos||(directorPos!=='—'?directorPos:''))].filter(Boolean).join(' — ')};}
function syncUnitField(){const el=document.getElementById('rb-company-unit');if(el&&!el.dataset.edited)el.value=inspectionDefaults(selectedEmployees()).unit;}
function selectedEmployees(){return list('employees').filter(e=>state.employees.has(String(e.id)))}
// Keep the field catalogue stable while people are selected and deselected.
// Only field names are collected; each export still reads the selected people.
function catalogs(){const data={personal:new Set(['firstName','lastName','pid','tabelNo','unitId','positionId'])};for(const k of Object.keys(groupLabels))if(k!=='personal')data[k]=new Set();for(const e of list('employees')){Object.keys(employeeValues(e)).forEach(k=>data.personal.add(k));for(const ev of employeeEvents(e))Object.keys(ev.values).forEach(k=>data[ev.group]?.add(k))}return data}
function setSearch(){const q=(document.getElementById('rb-search')?.value||'').trim().toLocaleLowerCase(),unit=document.getElementById('rb-unit')?.value||'';document.querySelectorAll('.rb-employee').forEach(el=>{const name=(el.dataset.name||'').toLocaleLowerCase();el.hidden=!(name.includes(q)&&(!unit||el.dataset.unit===unit))});updateCount()}
const officialGroups=['გვარი და სახელი','პირადი ან ტაბელის ნომერი','თანამდებობა','თვის დღეები','ნამუშევარი დღეები','ნამუშევარი საათები','ზეგანაკვეთური საათები','ღამის საათები','დასვენების ან უქმე საათები','სხვა საათები'];
let releaseDownload=null;
function clearDownload(){if(releaseDownload){releaseDownload();releaseDownload=null}}
function updateCount(){syncUnitField();const official=document.querySelector('input[name="rb-kind"]:checked')?.value==='inspection';const ps=document.getElementById('rb-people-summary');if(ps)ps.textContent=state.employees.size?'არჩეულია '+state.employees.size:'არ არის არჩეული';const fs=document.getElementById('rb-fields-summary');if(fs)fs.textContent=state.fields.size?state.fields.size+' ველი':'აირჩიე ველები';const node=document.getElementById('rb-count');if(node)node.textContent='არჩეულია '+state.employees.size+' თანამშრომელი · '+(official?'ტაბელის 10 გრაფა':state.fields.size+' ველი');const preview=document.getElementById('rb-preview-content');if(preview){const names=selectedEmployees().map(name);const fields=official?officialGroups:[...state.fields].map(k=>{const i=k.indexOf(':'),group=k.slice(0,i),field=k.slice(i+1);return group==='summary'?({'hours':'ნამუშევარი დრო','leave':'შვებულება და ბიულეტენი','payroll':'ხელფასის ჯამი'}[field]||field):(groupLabels[group]||group)+' — '+label(field)});preview.textContent='თანამშრომლები: '+(names.join(', ')||'არ არის მონიშნული')+'\n\nინფორმაცია: '+(fields.join(', ')||'არ არის მონიშნული')}}
function renderFields(){const target=document.getElementById('rb-fields');if(!target)return;const cat=catalogs();target.innerHTML='<label class="rb-check"><input type="checkbox" data-field="summary:hours" '+(state.fields.has('summary:hours')?'checked':'')+'><span>ნამუშევარი დრო — თვეები / პერიოდის ჯამი</span></label><label class="rb-check"><input type="checkbox" data-field="summary:leave" '+(state.fields.has('summary:leave')?'checked':'')+'><span>შვებულებისა და ბიულეტენის დღეების ჯამი</span></label><label class="rb-check"><input type="checkbox" data-field="summary:payroll" '+(state.fields.has('summary:payroll')?'checked':'')+'><span>ხელფასის თვიური მონაცემები და ჯამი</span></label>'+Object.entries(cat).map(([g,keys])=>{const listKeys=[...keys].sort((a,b)=>label(a).localeCompare(label(b),'ka'));if(!listKeys.length)return '';return '<details'+(g==='personal'?' open':'')+'><summary>'+escText(groupLabels[g])+' ('+listKeys.length+')</summary><button type="button" class="rb-link" data-group="'+escText(g)+'">ამ ჯგუფის მონიშვნა</button><div class="rb-field-grid">'+listKeys.map(k=>{const key=g+':'+k;return '<label class="rb-check"><input type="checkbox" data-field="'+escText(key)+'" '+(state.fields.has(key)?'checked':'')+'><span>'+escText(label(k))+'</span></label>'}).join('')+'</div></details>'}).join('');target.querySelectorAll('[data-field]').forEach(el=>el.addEventListener('change',()=>{if(el.checked)state.fields.add(el.dataset.field);else state.fields.delete(el.dataset.field);updateCount()}));target.querySelectorAll('[data-group]').forEach(btn=>btn.addEventListener('click',()=>{target.querySelectorAll('[data-field]').forEach(el=>{if(el.dataset.field.startsWith(btn.dataset.group+':')){el.checked=true;state.fields.add(el.dataset.field)}});updateCount()}));updateCount()}
function monthsHtml(year){return Array.from({length:12},(_,i)=>{const key=year+'-'+String(i+1).padStart(2,'0');return '<label class="rb-check"><input type="checkbox" data-month="'+key+'" '+(state.monthSet.has(key)?'checked':'')+'><span>'+escText(typeof MONTHS!=='undefined'?MONTHS[i]:key)+'</span></label>'}).join('')}
function bindMonths(){const root=document.getElementById('rb-months');if(!root)return;root.innerHTML=monthsHtml(state.year);root.querySelectorAll('[data-month]').forEach(el=>el.addEventListener('change',()=>{if(el.checked)state.monthSet.add(el.dataset.month);else state.monthSet.delete(el.dataset.month);document.querySelector('input[name="rb-period"][value="months"]').checked=true;updateMonthCount()}));updateMonthCount()}
function updateMonthCount(){const c=document.getElementById('rb-month-count');if(c)c.textContent='მონიშნულია '+state.monthSet.size+' თვე'+(state.monthSet.size?' · '+[...state.monthSet].sort().join(', '):'')}
function validYear(value){const text=String(value||'').trim(),year=Number(text);return /^\d{4}$/.test(text)&&year>=1900&&year<=2200}
function syncYear(){const field=document.getElementById('rb-year'),valid=validYear(field.value),year=Number(field.value),hint=document.getElementById('rb-year-error');field.setAttribute('aria-invalid',String(!valid));if(hint)hint.textContent=valid?'':'მიუთითე წელი 1900-დან 2200-მდე';document.getElementById('rb-all-months').disabled=!valid;if(valid&&state.year!==year){state.year=year;bindMonths()}document.querySelectorAll('#rb-months [data-month]').forEach(el=>el.disabled=!valid)}
function selectedOpts(){const mode=document.querySelector('input[name="rb-period"]:checked')?.value||'range';return {mode,from:document.getElementById('rb-from').value,to:document.getElementById('rb-to').value,months:[...state.monthSet]}}
function formHtml(){
 const emps=list('employees').slice().sort((a,b)=>name(a).localeCompare(name(b),'ka'));
 const units=list('units').slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'ka'));
 const now=(typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10)),first=now.slice(0,7)+'-01';
 const defaults=inspectionDefaults([]);
 const ic=k=>typeof ICONS!=='undefined'&&ICONS[k]?'<span class="rb-icon">'+ICONS[k]+'</span>':'';
 return `<section class="rb" data-report-instance="${state.instance}">
 <header class="rb-head"><h2>Excel რეპორტი</h2><p>აირჩიე თანამშრომლები, პერიოდი და ინფორმაცია.</p></header>
 <fieldset class="rb-type"><legend>რისი ჩამოტვირთვა გინდა?</legend>
   <label class="rb-type-option"><input type="radio" name="rb-kind" value="custom" checked><span><strong>ჩემი რეპორტი</strong><small>თავად აირჩიე ინფორმაცია</small></span></label>
   <label class="rb-type-option"><input type="radio" name="rb-kind" value="inspection"><span><strong>შრომის ინსპექციის ტაბელი</strong><small>საჭირო ველები წინასწარ შერჩეულია</small></span></label>
 </fieldset>
 <details class="rb-section" id="rb-people-section" open><summary>${ic('team')}<strong>თანამშრომლები</strong><span class="rb-value" id="rb-people-summary">არ არის არჩეული</span></summary>
  <div class="rb-panel"><div class="rb-line"><input id="rb-search" type="search" placeholder="სახელი ან გვარი" aria-label="თანამშრომლის ძიება"><select id="rb-unit" aria-label="ობიექტი"><option value="">ყველა ობიექტი</option>${units.map(u=>'<option value="'+escText(u.id)+'">'+escText(u.name)+'</option>').join('')}</select></div>
  <div class="rb-actions"><button type="button" class="rb-link" id="rb-select-visible">ნაჩვენების მონიშვნა</button><button type="button" class="rb-link" id="rb-clear-employees">მონიშვნის მოხსნა</button></div>
  <div class="rb-list">${emps.map(e=>'<label class="rb-check rb-employee" data-name="'+escText(name(e))+'" data-unit="'+escText(e.unitId||'')+'"><input type="checkbox" data-employee="'+escText(e.id)+'" '+(state.employees.has(String(e.id))?'checked':'')+'><span>'+escText(name(e))+'<small>'+escText(typeof unitName==='function'?unitName(e.unitId):e.unitId||'')+'</small></span></label>').join('')}</div></div>
 </details>
 <details class="rb-section" id="rb-period-section"><summary>${ic('schedules')}<strong>პერიოდი</strong><span class="rb-value" id="rb-period-summary">აირჩიე პერიოდი</span></summary>
  <div class="rb-panel"><label class="rb-check"><input type="radio" name="rb-period" value="range" checked><span>ნებისმიერი თარიღი</span></label>
   <div id="rb-range-options"><div class="rb-date-grid"><label>დან<input type="date" id="rb-from" value="${first}"></label><label>მდე (ჩათვლით)<input type="date" id="rb-to" value="${now}"></label></div>
   <button type="button" class="rb-link" id="rb-all-period">ყველა ხელმისაწვდომი პერიოდი</button></div>
   <label class="rb-check"><input type="radio" name="rb-period" value="months"><span>თვეების მონიშვნა</span></label>
   <div id="rb-month-options" hidden><div class="rb-month-toolbar"><label>წელი <input type="number" id="rb-year" min="1900" max="2200" value="${state.year}" aria-describedby="rb-year-error"></label><p class="rb-error" id="rb-year-error" aria-live="polite"></p><div class="rb-month-actions"><button type="button" class="rb-link" id="rb-all-months">ყველა თვე</button><button type="button" class="rb-link" id="rb-clear-months">ყველას მოხსნა</button></div></div>
   <div class="rb-month-grid" id="rb-months"></div><p class="rb-hint" id="rb-month-count"></p></div></div>
 </details>
 <details class="rb-section" id="rb-info-section"><summary>${ic('reports')}<strong>ინფორმაცია</strong><span class="rb-value" id="rb-fields-summary">აირჩიე ველები</span></summary>
  <div class="rb-panel"><div class="rb-actions"><button type="button" class="rb-link" id="rb-all-fields">ყველას მონიშვნა</button><button type="button" class="rb-link" id="rb-clear-fields">მონიშვნის მოხსნა</button></div>
   <p class="rb-hint">აირჩიე სასურველი ველები. მონაცემები შეივსება მონიშნული თანამშრომლების ჩანაწერებიდან.</p><div id="rb-fields"></div></div>
 </details>
 <details class="rb-section" id="rb-format-section"><summary>${ic('documents')}<strong>ანგარიშის ფორმა</strong><span class="rb-value" id="rb-format-summary">თვეები და ჯამი</span></summary>
  <div class="rb-panel"><label class="rb-check"><input type="radio" name="rb-summary" value="monthly"><span>თვეების მიხედვით</span></label><label class="rb-check"><input type="radio" name="rb-summary" value="total"><span>პერიოდის ჯამი</span></label><label class="rb-check"><input type="radio" name="rb-summary" value="both" checked><span>ორივე — ერთ ფაილში</span></label></div>
 </details>
 <div class="rb-inspection" id="rb-inspection-section" hidden>
   <label class="rb-check" id="rb-inspection-label"><input type="checkbox" id="rb-inspection"><span>შრომის ინსპექციის ტაბელის დამატება</span></label>
   <div id="rb-inspect-fields" hidden><p class="rb-hint">ტაბელის სავალდებულო ველები ჩაირთვება. უცნობი საათები და დღეები გადასამოწმებლად დარჩება.</p>
   <div class="rb-meta"><label>ორგანიზაცია<input id="rb-company" value="${escText(defaults.company)}"></label><label>საიდენტიფიკაციო კოდი<input id="rb-company-id" value="${escText(defaults.companyId)}"></label><label>სტრუქტურული ერთეული<input id="rb-company-unit"></label><label>პასუხისმგებელი პირი და თანამდებობა<input id="rb-responsible"></label><label>ხელმძღვანელი და თანამდებობა<input id="rb-manager" value="${escText(defaults.manager)}"></label></div></div>
 </div>
 <div class="rb-footer"><p id="rb-count" aria-live="polite"></p><details class="rb-preview"><summary>არჩეული მონაცემების ნახვა</summary><p id="rb-preview-content"></p></details><p id="rb-error" class="rb-error" role="alert"></p><button type="button" class="rb-download" id="rb-download">Excel-ის ჩამოტვირთვა</button><a id="rb-ready" class="rb-ready" hidden></a></div>
 </section>`;
}
// The host re-renders #app during background updates, which would otherwise
// replace the report DOM with its initial, unbound HTML and erase selections.
// Retain the live dialog only while the same authorised report is still open.
function preserveOpenReport(next,context,args){
 const old=document.querySelector('.modal.rb-modal'),form=old?.querySelector('.rb');
 const instance=form?.getAttribute('data-report-instance');
 if(!instance||typeof S.modal!=='string'||!S.modal.includes('data-report-instance="'+instance+'"')){clearDownload();return next.apply(context,args)}
 if(!allowed()){S.modal=null;clearDownload();return next.apply(context,args)}
 const active=document.activeElement,focused=active&&old.contains(active)?active:null;
 let selection=null;try{if(focused&&typeof focused.selectionStart==='number')selection=[focused.selectionStart,focused.selectionEnd]}catch(_){}
 const modalScroll=old.scrollTop,list=old.querySelector('.rb-list'),listScroll=list?.scrollTop;
 const result=next.apply(context,args);
 if(allowed()&&typeof S.modal==='string'&&S.modal.includes('data-report-instance="'+instance+'"')){
  const newForm=document.querySelector('.modal .rb'),replacement=newForm?.closest('.modal');
  if(replacement&&newForm.getAttribute('data-report-instance')===instance){
   replacement.replaceWith(old);old.scrollTop=modalScroll;if(list&&listScroll!=null)list.scrollTop=listScroll;
   if(focused&&focused.isConnected){try{focused.focus({preventScroll:true});if(selection)focused.setSelectionRange(...selection)}catch(_){}}
  }
 }
 return result;
}
if(typeof render==='function'){const renderBeforeReport=render;render=function(){return preserveOpenReport(renderBeforeReport,this,arguments)}}
window.reportBuilderOpen=function(){if(!allowed())return;clearDownload();state={employees:new Set(),fields:new Set(['summary:hours']),monthSet:new Set(),year:new Date().getFullYear(),instance:String(++reportInstance)};openModal(formHtml());const modal=document.querySelector('.modal');if(modal)modal.classList.add('rb-modal');bindMonths();renderFields();
 const form=document.querySelector('.rb');
 form.addEventListener('input',clearDownload);
 form.addEventListener('change',clearDownload);
 form.addEventListener('click',e=>{if(e.target.closest('button')?.id!=='rb-download'&&e.target.closest('button'))clearDownload()});
 document.getElementById('rb-company-unit').addEventListener('input',e=>{e.target.dataset.edited='1'});
 document.getElementById('rb-search').addEventListener('input',setSearch);document.getElementById('rb-unit').addEventListener('change',setSearch);
 document.querySelectorAll('[data-employee]').forEach(el=>el.addEventListener('change',()=>{if(el.checked)state.employees.add(el.dataset.employee);else state.employees.delete(el.dataset.employee);updateCount()}));
 document.getElementById('rb-select-visible').onclick=()=>{document.querySelectorAll('.rb-employee:not([hidden]) input').forEach(el=>{el.checked=true;state.employees.add(el.dataset.employee)});updateCount()};
 document.getElementById('rb-clear-employees').onclick=()=>{state.employees.clear();document.querySelectorAll('[data-employee]').forEach(el=>el.checked=false);updateCount()};
 document.getElementById('rb-all-period').onclick=()=>{const emps=selectedEmployees().length?selectedEmployees():list('employees'),dates=[];for(const e of emps){for(const d of [e.hireDate,e.originalHireDate,e.terminatedAt])if(dateOK(shortDate(d)))dates.push(shortDate(d));for(const ev of employeeEvents(e)){for(const d of [ev.at,ev.end])if(dateOK(shortDate(d)))dates.push(shortDate(d));if(/^\d{4}-\d{2}$/.test(ev.month||'')){const mr=monthRange(ev.month);dates.push(mr.from,mr.to)}}for(const a of list('attendance').filter(x=>x.employeeId===e.id))for(const d of [a.date,Number.isFinite(time(a.in))?localDay(time(a.in)):'',Number.isFinite(time(a.out))?localDay(time(a.out)):''])if(dateOK(shortDate(d)))dates.push(shortDate(d))}if(dates.length)dates.push(typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10));dates.sort();if(dates.length){document.getElementById('rb-from').value=dates[0];document.getElementById('rb-to').value=dates[dates.length-1];document.querySelector('input[name="rb-period"][value="range"]').checked=true}else document.getElementById('rb-error').textContent='თარიღიანი მონაცემები ვერ მოიძებნა'};
 document.getElementById('rb-year').addEventListener('input',syncYear);document.getElementById('rb-year').addEventListener('change',syncYear);
 document.getElementById('rb-all-months').onclick=()=>{syncYear();if(!validYear(document.getElementById('rb-year').value))return;for(let i=1;i<=12;i++)state.monthSet.add(state.year+'-'+String(i).padStart(2,'0'));bindMonths();document.querySelector('input[name="rb-period"][value="months"]').checked=true};
 document.getElementById('rb-clear-months').onclick=()=>{state.monthSet.clear();bindMonths();syncYear()};
 document.getElementById('rb-all-fields').onclick=()=>{document.querySelectorAll('[data-field]').forEach(el=>{el.checked=true;state.fields.add(el.dataset.field)});updateCount()};
 document.getElementById('rb-clear-fields').onclick=()=>{state.fields.clear();document.querySelectorAll('[data-field]').forEach(el=>el.checked=false);updateCount()};
 const setKind=()=>{const official=document.querySelector('input[name="rb-kind"]:checked')?.value==='inspection';document.getElementById('rb-inspection').checked=official;document.getElementById('rb-inspection-section').hidden=!official;document.getElementById('rb-inspect-fields').hidden=!official;document.getElementById('rb-inspection-label').hidden=official;document.getElementById('rb-info-section').hidden=official;document.getElementById('rb-format-section').hidden=official;document.getElementById('rb-download').textContent=official?'ტაბელის ჩამოტვირთვა':'Excel-ის ჩამოტვირთვა';updateCount()};
 document.querySelectorAll('input[name="rb-kind"]').forEach(el=>el.addEventListener('change',setKind));setKind();
 const updatePeriodSummary=()=>{const val=selectedOpts(), el=document.getElementById('rb-period-summary');if(!el)return;
 document.getElementById('rb-month-options').hidden=val.mode!=='months';document.getElementById('rb-range-options').hidden=val.mode==='months';el.textContent=val.mode==='months'?(state.monthSet.size?state.monthSet.size+' თვე':'მონიშნე თვეები'):(val.from&&val.to?val.from+' – '+val.to:'აირჩიე პერიოდი')};
 document.querySelectorAll('input[name="rb-period"]').forEach(el=>el.addEventListener('change',updatePeriodSummary));
 document.querySelectorAll('#rb-from,#rb-to').forEach(el=>el.addEventListener('change',()=>{document.querySelector('input[name="rb-period"][value="range"]').checked=true;updatePeriodSummary()}));
 document.getElementById('rb-months').addEventListener('change',updatePeriodSummary);
 ['rb-all-period','rb-all-months','rb-clear-months'].forEach(id=>document.getElementById(id).addEventListener('click',updatePeriodSummary));updatePeriodSummary();
 document.querySelectorAll('input[name="rb-summary"]').forEach(el=>el.addEventListener('change',()=>{const labels={monthly:'თვეების მიხედვით',total:'პერიოდის ჯამი',both:'თვეები და ჯამი'};document.getElementById('rb-format-summary').textContent=labels[el.value]||'თვეები და ჯამი'}));
 document.getElementById('rb-inspection').onchange=e=>{document.getElementById('rb-inspect-fields').hidden=!e.target.checked};
 document.getElementById('rb-download').onclick=()=>{
  if(!allowed())return;clearDownload();const err=document.getElementById('rb-error');err.textContent='';
  try{const emps=selectedEmployees();if(!emps.length)throw Error('მონიშნეთ მინიმუმ ერთი თანამშრომელი');const opts=selectedOpts();if(opts.mode==='months'&&!validYear(document.getElementById('rb-year').value))throw Error('მიუთითეთ სწორი წელი 1900-დან 2200-მდე');const ranges=rangesFrom(opts);if(!ranges.length)throw Error('მონიშნეთ მინიმუმ ერთი თვე');
   const inspect=document.getElementById('rb-inspection').checked;if(!state.fields.size&&!inspect)throw Error('მონიშნეთ მინიმუმ ერთი ინფორმაცია');
   const meta={company:document.getElementById('rb-company').value,companyId:document.getElementById('rb-company-id').value,unit:document.getElementById('rb-company-unit').value,responsible:document.getElementById('rb-responsible').value,manager:document.getElementById('rb-manager').value,created:typeof todayISO==='function'?todayISO():''};
   const mode=document.querySelector('input[name="rb-summary"]:checked')?.value||'both';const onlyInspection=document.querySelector('input[name="rb-kind"]:checked')?.value==='inspection';const sheets=buildSheets(emps,onlyInspection?[]:[...state.fields],ranges,mode,inspect,meta);if(!sheets.length)throw Error('მონიშნული ველებისთვის მონაცემი ვერ მოიძებნა');if(typeof dossierDownloadWorkbook!=='function')throw Error('Excel-ის შექმნა მიუწვდომელია');const filename=(onlyInspection?'CHIDO-ტაბელი-':'CHIDO-რეპორტი-')+ranges[0].from+'_'+ranges[ranges.length-1].to+'.xlsx';releaseDownload=dossierDownloadWorkbook(sheets,filename,document.getElementById('rb-ready'));
  }catch(e){err.textContent=e.message||'ექსპორტი ვერ შესრულდა'}
 };
};
const prev=reportsView;
reportsView=function(){const html=prev.apply(this,arguments);if(!allowed())return html;return '<div class="rb-entry"><button class="btn primary" type="button" onclick="reportBuilderOpen()">📊 Excel რეპორტის შექმნა</button></div>'+html};
window.__reportBuilderTest={allowed,clean,flatten,rangesFrom,eventIn,calculate,summarizes,buildSheets,employeeEvents,inspectionDefaults,leaveMark,catalogs,preserveOpenReport,validYear};
const style=document.createElement('style');style.textContent='.rb-entry{margin:0 0 14px}.rb-entry .btn{min-height:46px}.rb h2{margin:0 38px 8px 0}.rb h3{margin:0 0 8px}.rb-block{border:1px solid var(--line,#ddd);border-radius:12px;padding:12px;margin:12px 0}.rb-line{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0;align-items:center}.rb-line input,.rb-line select,.rb-field-grid input:not([type=checkbox]){max-width:100%;min-width:0;padding:8px;border:1px solid var(--line,#ccc);border-radius:8px;font:inherit}.rb-list{max-height:190px;overflow:auto;border:1px solid var(--line,#ddd);border-radius:9px}.rb-check{display:flex;align-items:flex-start;gap:7px;padding:6px;overflow-wrap:anywhere}.rb-check input{flex:0 0 auto;margin-top:3px}.rb-check[hidden]{display:none}.rb-month-grid,.rb-field-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:4px}.rb details{border-top:1px solid var(--line,#ddd);padding:8px 0}.rb summary{cursor:pointer;font-weight:700}.rb-error{color:#b91c1c;font-weight:700}.rb .btn{cursor:pointer}@media(max-width:430px){.rb-month-grid,.rb-field-grid{grid-template-columns:1fr}.rb-line>*{max-width:100%}}';document.head.appendChild(style);
})();
