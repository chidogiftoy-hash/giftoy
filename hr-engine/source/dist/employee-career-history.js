/* Own employment dossier, read-only projection of existing source records.
 * UI scoping is not server authorization. No writes, downloads or network requests. */
(function(){
'use strict';
const previousProfile=profileView;
const categories={personal:'პირადი / მიმდინარე ინფორმაცია',career:'კარიერა და პირობები',attendance:'დასწრება და ცვლები',applications:'განაცხადები / შეთანხმება',finance:'ანაზღაურება',documents:'დოკუმენტები / გაცნობა',learning:'სწავლება / ტესტები',records:'შენიშვნები / ქონება',offboarding:'გადაბარება',history:'სრული ქრონოლოგია'};
const labels={id:'ჩანაწერის ID',employeeId:'თანამშრომლის ID',firstName:'სახელი',lastName:'გვარი',name:'სახელი',pid:'პირადი ნომერი',phone:'ტელეფონი',email:'ელფოსტა',iban:'ანგარიში',unitId:'ერთეული',positionId:'თანამდებობა',managerId:'ხელმძღვანელი',hireDate:'მიღების თარიღი',terminatedAt:'გათავისუფლების თარიღი',termReason:'გათავისუფლების მიზეზი',status:'სტატუსი',salary:'ანაზღაურება',workRate:'სამუშაო განაკვეთი',tabelNo:'ტაბელის ნომერი',reason:'მიზეზი',note:'აღწერა / საფუძველი',by:'ავტორის ID',byName:'ავტორი',responsibleId:'პასუხისმგებლის ID',responsibleName:'პასუხისმგებელი',at:'შეტანის დრო',effectiveAt:'ფაქტობრივი დრო',createdAt:'შექმნის დრო',from:'დაწყება',to:'დასრულება',in:'მოსვლა',out:'გასვლა',date:'თარიღი',gross:'დარიცხული',net:'ხელზე',bonus:'ბონუსი',deduction:'დაქვითვა',text:'ტექსტი',title:'სათაური',history:'შეთანხმების ისტორია',changes:'ცვლილებები',old:'წინა მნიშვნელობა',new:'ახალი მნიშვნელობა',field:'ველი',snapshot:'მომენტის მონაცემები',fields:'პირობები',lines:'პირობების აღწერა',acceptedAt:'დათანხმების დრო',decidedAt:'გადაწყვეტილების დრო',decidedBy:'გადაწყვეტილების ავტორი',startedAt:'დაწყების დრო',endedAt:'დასრულების დრო',pct:'შედეგი (%)',referenceId:'დაკავშირებული ჩანაწერი',quantity:'რაოდენობა',condition:'მდგომარეობა',accessories:'აქსესუარები',assetName:'ნივთი',assetCode:'ნივთის კოდი',serial:'სერიული / IMEI',vehicleId:'ნომერი / VIN',model:'მოდელი',expectedReturn:'მოსალოდნელი დაბრუნება',recordType:'ჩანაწერის ტიპი',month:'თვე',legacy:'ძველი ჩანაწერიდან',payrollRow:'თქვენი ანაზღაურების ჩანაწერი',birthDate:'დაბადების თარიღი',dob:'დაბადების თარიღი',gender:'სქესი',address:'მისამართი',registeredAddress:'რეგისტრაციის მისამართი',actualAddress:'ფაქტობრივი მისამართი',originalHireDate:'პირველი მიღების თარიღი'};
const denied=/password|passwd|secret|token|credential|privatekey|dirkey|salt|^enc$|^iv$|^pin$/i;
const t=v=>esc(v===undefined||v===null||v===''?'—':String(v));
const list=c=>Array.isArray(col[c])?col[c]:[];
let state={owner:null,category:'history',page:0};
function allowed(){return !!(S.me&&S.emp&&S.workspace!=='admin'&&!S.viewAs&&S.me.employeeId===S.emp.id&&settings().dossierEnabled!==false);}
function owner(){return allowed()?empOf(S.emp.id):null;}
function clean(value,depth=0){
 if(depth>12)return '[მონაცემების სიღრმე შეზღუდულია]';
 if(Array.isArray(value))return value.filter(x=>!(x&&typeof x==='object'&&denied.test(String(x.field||'')))).map(x=>clean(x,depth+1));
 if(value&&typeof value==='object'){const out={};Object.entries(value).forEach(([k,v])=>{if(!denied.test(k)&&!['photos','photo','avatar','rows','surveyAnswers','surveyResponses'].includes(k))out[k]=clean(v,depth+1)});return out;}
 return value;
}
function safePhoto(v){return typeof v==='string'&&v.length<=300000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v);}
function displayValue(k,v){if(typeof v==='boolean')return v?'დიახ':'არა'; if(typeof v!=='string')return v; const collection=k==='unitId'?'units':k==='positionId'?'positions':k==='managerId'?'employees':null; if(collection){const r=list(collection).find(x=>x.id===v);if(r)return (collection==='employees'?empName(r):r.name||r.title||v)+' ('+v+')';} return v;}
function valueHtml(v,depth=0){if(v===null||typeof v!=='object')return '<span style="white-space:pre-wrap;overflow-wrap:anywhere">'+t(v)+'</span>';if(depth>12)return t('ღრმა მონაცემები');return '<dl class="kv" style="overflow-wrap:anywhere">'+Object.entries(v).map(([k,x])=>'<dt>'+t(Array.isArray(v)?Number(k)+1:labels[k]||k)+'</dt><dd>'+valueHtml(displayValue(k,x),depth+1)+'</dd>').join('')+'</dl>';}
function date(v){if(!v)return 'არ არის დაფიქსირებული';if(/^\d{4}-\d{2}-\d{2}$/.test(v))return t(v);let s=String(v);if(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(s))s+='+04:00';const d=new Date(s);return Number.isFinite(+d)?t(d.toLocaleString('ka-GE',{timeZone:'Asia/Tbilisi',hour12:false})):t(v);}
function ownEvents(e){
 const normalized=window.__dossierTest&&window.__dossierTest.events?window.__dossierTest.events(e):[];
 const result=normalized.map(ev=>{
  let raw=ev.raw||{};
  // Payroll source is a batch. Never project the batch or another employee's row.
  if(ev.source==='payroll')raw={id:raw.id,month:raw.month,status:raw.status,at:raw.at,by:raw.by,byName:raw.byName,employeeId:e.id,payrollRow:raw.rows&&raw.rows[e.id]};
  if(ev.source==='ack'){
   const doc=list('documents').find(x=>x.id===raw.docId);
   const evidence=HRDocumentRevisions.evidence(raw,doc);
   if(evidence){
    const {documentSnapshot,...receipt}=raw;
    const reference={...evidence};
    if(raw.legacyEvidence||!documentSnapshot)reference.notice='ძველ გაცნობის ჩანაწერს ვერსია არ ახლდა. ნაჩვენებია დოკუმენტის ბოლო ცნობილი ტექსტი ამ რედაქციისთვის.';
    raw={...receipt,referencedDocument:reference};
   }
  }
  const sanitized=clean(raw);
  let detail=ev.detail;
  if(ev.source==='audit')detail=sanitized.reason||sanitized.action||'მონაცემების ცვლილება';
  if(ev.source==='terms')detail='სამუშაო პირობები';
  return {...ev,detail,raw:sanitized,photos:Array.isArray(raw.photos)?raw.photos.filter(p=>p&&safePhoto(p.data)).slice(0,3):[]};
 });
 // Planned shifts are facts distinct from attendance. No inferred absences/hours.
 list('shifts').filter(r=>r.employeeId===e.id).forEach(r=>{const schedule=list('schedules').find(x=>x.id===r.scheduleId);result.push({kind:'attendance',source:'shift',id:r.id,at:r.date||'',entered:r.createdAt||r.at||'',author:r.byName||'',status:r.status||'',detail:'დაგეგმილი ცვლა',raw:clean({...r,schedule:schedule?{name:schedule.name,start:schedule.start,end:schedule.end,hours:schedule.hours,breakMin:schedule.breakMin}:null}),photos:[]})});
 return result.sort((a,b)=>String(b.at||'').localeCompare(String(a.at||''))||String(b.entered||'').localeCompare(String(a.entered||'')));
}
function button(label,action){return '<button type="button" class="btn" onclick="'+action+'">'+label+'</button>';}
function personal(e){const fields=['id','firstName','lastName','name','birthDate','dob','gender','address','registeredAddress','actualAddress','pid','phone','email','iban','tabelNo','unitId','positionId','managerId','hireDate','originalHireDate','status','terminatedAt','termReason','salary','workRate','dossierPersonal'];const data={};fields.forEach(k=>{if(e[k]!==undefined)data[k]=e[k]});return '<h3>მიმდინარე მონაცემები</h3><p class="small muted">მიმდინარე მდგომარეობა; ისტორიული ცვლილებები ქრონოლოგიაშია. არჩაწერილი წინა მნიშვნელობები არ აღდგება ვარაუდით.</p>'+valueHtml(clean(data));}
function renderHistory(){const e=owner();if(!e)return;if(state.owner!==e.id)state={owner:e.id,category:'overview',page:0};
 const all=ownEvents(e);
 const count=k=>k==='history'?all.length:all.filter(x=>x.kind===k).length;
 const intro='<section class="employee-career-history"><h2>ჩემი სრული სამსახურებრივი ისტორია</h2><p>'+t(empName(e))+'</p><p class="small muted">მხოლოდ თქვენი ჩანაწერები, იმავე წყაროებიდან, რასაც ადმინისტრაცია იყენებს. მხოლოდ ნახვა. დრო: თბილისი. ძველი აუდიტი თანამშრომლის ID-ის გარეშე არ შედის; უცნობი ავტორი, დრო და საფუძველი არ გამოიგონება. ანონიმური გამოკითხვის პასუხები არ შედის.</p>';
 if(state.category==='overview'){
  const cards=Object.entries(categories).map(([k,v])=>{const c=count(k);const sub=k==='personal'?'მიმდინარე მონაცემები':c+' ჩანაწერი';return '<button type="button" class="card ech-card" onclick="employeeCareerTab(\''+k+'\')"><strong>'+t(v)+'</strong><span>'+t(sub)+'</span></button>';}).join('');
  openModal(intro+'<div class="ech-cards">'+cards+'</div><div style="margin-top:16px">'+button('დახურვა','closeModal()')+'</div></section>');
  return;
 }
 const filtered=all.filter(x=>state.category==='history'||x.kind===state.category);
 state.page=Math.max(0,Math.min(state.page,Math.max(0,Math.ceil(filtered.length/20)-1)));
 const rows=filtered.slice(state.page*20,(state.page+1)*20).map(ev=>{const index=all.indexOf(ev);return '<article class="card" style="margin:10px 0"><h3>'+t(ev.detail)+'</h3><p>'+t(categories[ev.kind]||ev.kind)+' · '+t(ev.status)+'</p><p>ფაქტობრივი: '+date(ev.at)+'<br>შეტანილი: '+date(ev.entered)+'<br>ვინ: '+t(ev.author||'წყაროში არ არის დაფიქსირებული')+'</p>'+button('ყველა დეტალი / საფუძველი','employeeCareerDetail('+index+')')+'</article>'}).join('');
 openModal(intro+'<div class="actions" style="margin:4px 0 10px">'+button('← მიმოხილვა','employeeCareerTab(\'overview\')')+'</div><h3>'+categories[state.category]+'</h3>'+(state.category==='personal'?personal(e):'<p>'+filtered.length+' ჩანაწერი · გვერდი '+(state.page+1)+' / '+Math.max(1,Math.ceil(filtered.length/20))+'</p>'+(rows||'<p>ამ კატეგორიაში დაკავშირებული ჩანაწერი არ არის.</p>')+(state.page?button('← წინა','employeeCareerPage(-1)'):'')+((state.page+1)*20<filtered.length?button('შემდეგი →','employeeCareerPage(1)'):''))+'<div style="margin-top:16px">'+button('დახურვა','closeModal()')+'</div></section>');
}

window.employeeCareerHistory=function(){const e=owner();if(!e)return;state={owner:e.id,category:'overview',page:0};renderHistory()};
window.employeeCareerTab=function(k){if(!owner()||!(k==='overview'||categories[k]))return;state.category=k;state.page=0;renderHistory()};
window.employeeCareerPage=function(delta){if(!owner()||![-1,1].includes(delta))return;state.page+=delta;renderHistory()};
window.employeeCareerBack=function(){if(owner())renderHistory()};
window.employeeCareerDetail=function(index){const e=owner();if(!e||state.owner!==e.id||!Number.isInteger(index)||index<0)return;const ev=ownEvents(e)[index];if(!ev)return;
 openModal('<section style="overflow-wrap:anywhere"><h2>'+t(categories[ev.kind]||ev.kind)+'</h2><p>'+t(ev.detail)+'</p><dl class="kv"><dt>ფაქტობრივი დრო</dt><dd>'+date(ev.at)+'</dd><dt>შეტანის დრო</dt><dd>'+date(ev.entered)+'</dd><dt>ავტორი</dt><dd>'+t(ev.author||'არ არის დაფიქსირებული')+'</dd><dt>სტატუსი</dt><dd>'+t(ev.status)+'</dd><dt>წყარო / ID</dt><dd>'+t(ev.source)+' / '+t(ev.id)+'</dd></dl><h3>წყაროში შენახული დეტალები და საფუძველი</h3>'+valueHtml(ev.raw)+ev.photos.map(p=>'<img alt="ამ ჩანაწერის ნივთის ფოტო" src="'+esc(p.data)+'" style="max-width:100%;max-height:240px;object-fit:contain">').join('')+'<p class="small muted">ეს არის არსებული ჩანაწერის ასლი. სტატუსი თავისთავად არ ნიშნავს ხელმოწერას ან თანამშრომლის თანხმობას.</p>'+button('← ისტორიაში დაბრუნება','employeeCareerBack()')+' '+button('დახურვა','closeModal()')+'</section>');
};
profileView=function(){const html=previousProfile.apply(this,arguments);if(!owner())return html;return html+'<section class="card" style="margin-top:14px"><h2>ჩემი სრული სამსახურებრივი ისტორია</h2><p>კარიერა, პირობები, დასწრება, განაცხადები, ანაზღაურება, დოკუმენტები, სწავლება, შენიშვნები და გადაბარება. ვინ, რა, როდის და რატომ: წყაროში შენახული დეტალებით.</p>'+button('ჩემი სრული სამსახურებრივი ისტორია','employeeCareerHistory()')+'</section>';};
window.__employeeCareerHistoryTest={allowed,ownEvents,clean,safePhoto};
})();
;(function(){if(typeof document==='undefined')return;var st=document.createElement('style');st.textContent='.ech-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;margin:6px 0}.ech-card{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--surface);cursor:pointer;font:inherit}.ech-card strong{font-size:14px}.ech-card span{font-size:12.5px;color:var(--muted)}.ech-card:hover{border-color:var(--accent)}';document.head.appendChild(st);})();
