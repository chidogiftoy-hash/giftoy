
/* თანამშრომელი: ბალანსის ფილები — სიის ფილტრი; დაგვიანება/გაცდენა — მხოლოდ საკუთარი (ნახვა) */
window.myPick=function(k){S._myType=(S._myType===k?'':k);render()};
{const _ai=appItem;appItem=function(a){try{return _ai(a).replace('class="ai"','class="ai" data-ty="'+((a&&a.type)||'')+'"')}catch(e){return _ai(a)}}}
{const _r=render;render=function(){_r();try{
  if(!S.emp)return;
  var v=(typeof V3ACTIVE==='function')?V3ACTIVE():S.view;
  var sub=(S.tab&&S.tab.requests)||'mine';
  var old=document.getElementById('myVioInj');if(old)old.remove();
  if(v!=='requests'||sub!=='mine')return;
  var q=S._myType||'';
  var items=[].slice.call(document.querySelectorAll('.main .ai[data-ty]'));
  if(q==='late'||q==='absence'){
    items.forEach(function(el){el.style.display='none'});
    var host=(items[0]&&items[0].parentNode)||document.querySelector('.main .list')||document.querySelector('.main');
    if(host){var d=document.createElement('div');d.id='myVioInj';d.innerHTML=(window.myVioList?window.myVioList(q):'');host.appendChild(d)}
  } else {
    items.forEach(function(el){el.style.display=(!q||el.getAttribute('data-ty')===q)?'':'none'});
  }
}catch(e){}}}
try{document.head.insertAdjacentHTML('beforeend','<style>.lv-st.lv-ck{cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}.lv-st.lv-ck:active{transform:scale(.98)}.lv-st.lv-ck.on{border-color:var(--c);box-shadow:0 0 0 2px var(--c) inset}.na-grid{grid-template-columns:1fr 1fr!important}.na-t{flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;text-align:left!important;min-height:62px!important;gap:12px!important;padding:12px 14px!important;border-left:5px solid var(--g,#64748b)!important}.na-ti{font-size:25px;line-height:1;flex:0 0 auto;width:32px;text-align:center;display:grid;place-items:center}.na-ti svg{width:28px!important;height:28px!important}.na-tl{font-weight:700;font-size:14px;line-height:1.25;text-align:left}.na-ok{top:10px!important;right:10px!important}html .topbar{justify-content:space-between!important;gap:6px!important}html .topbar .tb-mid,html .topbar .tb-act{display:contents!important}.lv-stats,.na-grid{width:100%!important;box-sizing:border-box!important;max-width:100%!important}.lv-st,.na-t{min-width:0!important;box-sizing:border-box!important}.lv-st .lv-st-tx{min-width:0!important}.lv-st-l,.na-tl{overflow-wrap:anywhere;word-break:break-word}</style>')}catch(e){}

/* ===================== QA FIXES (v193) ===================== */
try{
/* F1: managers keep access to the moved reports (late / absence / leave plan / decret) — scoped, no company-wide tabs */
const MGR_REP=['late','absreg','lvplan','decret'];
{const _n=V3NAV;V3NAV=function(p,u){const n=_n(p,u);if(isMgr()&&!isAdmin()&&S.workspace==='admin'&&!n.some(x=>x[0]==='reports')){const i=n.findIndex(x=>x[0]==='docs');n.splice(i>=0?i+1:n.length,0,['reports','რეპორტები'])}return n}}
{const _rv=reportsView;reportsView=function(){if(!isAdmin()&&!MGR_REP.includes((S.tab||{}).rep)){S.tab=S.tab||{};S.tab.rep='late'}
  const h=_rv();return isAdmin()?h:h.replace(/<button class="pxt[^"]*" onclick="S\.tab\.rep='(att|tabel|limits|head|exempt|checklist|audit)';render\(\)">[\s\S]*?<\/button>/g,'')}}
/* F2: minimum coverage 09:00–12:00 — block a change that would leave a staffed branch uncovered */
{const _ss=setShift;setShift=async function(empId,d,schedId){
  if(!isMgr()){toast('გრაფიკის შეცვლის უფლება არ გაქვთ');render();return}
  const e=byId('employees',empId);
  const unit=shiftAt(empId,d)?.unitId||e?.unitId;
  const changes=[{employeeId:empId,date:d,scheduleId:schedId||null}];
  if(unit&&[d,addDays(d,1)].some(day=>covered(unit,day)&&!covered(unit,day,changes))){
    toast(`დაფარვის წესი: ${COV_FROM}–${COV_TO} · გრაფიკის ცვლილება დაფარვას არღვევს`);render();return}
  return _ss(empId,d,schedId)}}
/* F3: no overlapping leave of different kinds */
appOverlap=function(empId,type,from,to,excludeId){const T=APP_TYPES[type]||{};if(T.hours||!from||!to)return null;const G=['paid','unpaid','admin','alt','sick','trip','decret'];const grp=G.includes(type);
  return col.applications.find(x=>x.id!==excludeId&&x.employeeId===empId&&(x.status==='pending'||x.status==='approved')&&!(APP_TYPES[x.type]||{}).hours&&(x.type===type||(grp&&G.includes(x.type)))&&x.from<=to&&(x.to||x.from)>=from)||null};
/* F4: overtime sanity */
{const _s=submitApp;submitApp=async function(f){if(val('at')==='overtime'&&+val('ah')>12){toast('ზეგანაკვეთური ერთ დღეში მაქსიმუმ 12 საათი');return}return _s(f)}}
/* F5: import validation */
{const _pi=parseImport;parseImport=function(){const rows=_pi();const seen=new Set();
  rows.forEach(r=>{if(r.phone&&!/^\+?[\d\s()\-]{9,16}$/.test(r.phone))r.errs.push('ტელეფონი');
    if(r.rate!=null&&(!(+r.rate>0)||+r.rate>48))r.errs.push('განაკვეთი (1–48)');
    if(r.sal!=null&&(isNaN(+r.sal)||+r.sal<0))r.errs.push('ხელფასი');
    if(r.pid){if(seen.has(r.pid))r.errs.push('პ/ნ დუბლირებულია');else seen.add(r.pid)}});return rows}}
{const _rf=readImportFile;readImportFile=function(inp){const f=inp.files[0];if(f&&(f.size>2*1024*1024||!/\.(csv|txt|tsv)$/i.test(f.name))){toast('ფაილი უნდა იყოს .csv/.txt და მაქს. 2 მბ');inp.value='';return}return _rf(inp)}}
/* F8: payroll — never compute pension/tax on negative gross */
finRow=function(r){r.addPay=r.addPay||0;r.gross=r2(r.base-r.unpaidDed-r.sickDed+r.addPay+r.otPay+r.bonus-r.deduction);const g=Math.max(0,r.gross);r.pensEmp=r.pension?r2(g*pensRate()/100):0;r.pensEmpl=r.pensEmp;r.tax=r.taxFree?0:r2((g-r.pensEmp)*taxRate()/100);r.net=r2(r.gross-r.pensEmp-r.tax);return r};
/* F10: function-level permission guards */
{const _d=decide;decide=async function(id,st,c){const a=byId('applications',id);if(a&&!canApprove(a)){toast('ამ განაცხადის გადაწყვეტის უფლება არ გაქვთ');return}return _d(id,st,c)}}
{const _c=doCancel;doCancel=async function(id){const a=byId('applications',id);if(a&&a.employeeId!==S.emp.id&&!canApprove(a)){toast('უფლება არ გაქვთ');return}return _c(id)}}
{const _r=setRole;setRole=async function(id,r){if(!isAdmin()){toast('მხოლოდ ადმინისტრატორს შეუძლია');return}return _r(id,r)}}
{const _p=resetPw;resetPw=async function(id){if(!isAdmin()){toast('მხოლოდ ადმინისტრატორს შეუძლია');return}return _p(id)}}
{const _t=doTerm;doTerm=async function(id){if(!isMgr()){toast('უფლება არ გაქვთ');return}return _t(id)}}
{const _ss2=saveSettings;saveSettings=async function(){if(!isAdmin()){toast('მხოლოდ ადმინისტრატორს შეუძლია');return}return _ss2()}}
}catch(e){console.error('QA fixes',e)}

/* offline / online notice (v194) */
try{window.addEventListener('offline',()=>{try{toast('ინტერნეტი გაითიშა — ცვლილებები შეიძლება არ შეინახოს. კავშირის აღდგენის შემდეგ განაახლეთ გვერდი.')}catch(e){}});window.addEventListener('online',()=>{try{toast('კავშირი აღდგა')}catch(e){}})}catch(e){}

/* ===================== v195: O3 sick-leave document, O6 accrual mode, O7 bulk-schedule coverage guard ===================== */
try{
/* O7: atomic coverage guard around bulk schedule tools (rolls back when a covered day becomes uncovered) */
function covGuard(fn){return async function(...a){
  const snap=new Map(col.shifts.map(x=>[x.id,{...x}]));const r=await fn.apply(this,a);
  const cur=new Map(col.shifts.map(x=>[x.id,x]));const touched=new Map();
  const mark=x=>{const e=empOf(x.employeeId);const u=x.unitId||e?.unitId;if(u)for(const d of [x.date,addDays(x.date,1)])touched.set(u+'|'+d,[u,d])};
  cur.forEach((x,id)=>{const o=snap.get(id);if(!o||o.scheduleId!==x.scheduleId||o.date!==x.date||o.employeeId!==x.employeeId)mark(x)});
  snap.forEach((o,id)=>{if(!cur.has(id))mark(o)});
  const bad=[];touched.forEach(([u,d])=>{if(covered(u,d))return;const live=col.shifts;col.shifts=[...snap.values()];try{IDX_VER++}catch(e){}let was;try{was=covered(u,d)}finally{col.shifts=live;try{IDX_VER++}catch(e){}}
    if(was)bad.push([u,d])});
  if(bad.length){S._smsMute=true;try{for(const [id,x] of cur){if(!snap.has(id))await dbDel('shifts',id)}for(const [id,o] of snap){const x=cur.get(id);if(!x||x.scheduleId!==o.scheduleId||x.date!==o.date||x.employeeId!==o.employeeId)await dbSet('shifts',id,o)}}finally{S._smsMute=false}
    toast(`დაფარვის წესი (${COV_FROM}–${COV_TO}) ირღვეოდა: ${bad.slice(0,3).map(([u,d])=>unitName(u).slice(0,18)+' '+fmt(d).slice(0,5)).join(', ')}${bad.length>3?' …':''} — ცვლილება გაუქმდა`)}
  return r}}
window.covGuard=covGuard;
repeatWeeks=covGuard(repeatWeeks);applyPattern=covGuard(applyPattern);wtApply=covGuard(wtApply);
/* O6: accrual mode setting: 'hire' = monthly from hire date (default); 'year1' = nothing accrues before 12 months of service */
{const _pb=paidBal;paidBal=function(e,d){const r=_pb(e,d);if(settings().accrualMode==='year1'&&r.months<12){r.accrued=0;r.avail=r.carry;r.left=Math.max(0,r.avail-r.used)}return r}}
{const _sv=settingsView;settingsView=function(){const h=_sv();const m=settings().accrualMode||'hire';
  const f=`<div class="field full"><label>შვებულების დარიცხვა</label><select id="c11"><option value="hire" ${m==='hire'?'selected':''}>დასაქმების დღიდან (ყოველთვიურად)</option><option value="year1" ${m==='year1'?'selected':''}>ერთი წლის მუშაობის შემდეგ</option></select></div>`;
  return h.replace(/<div class="field [^"]*"><label>უქმე დღეები/,x=>f+x)}}
{const _ss=saveSettings;saveSettings=async function(){const m=val('c11');await _ss();if(m&&isAdmin())await dbSet('settings','main',{...settings(),accrualMode:m==='year1'?'year1':'hire'})}}
/* O3: sick-leave document (required) + paid/unpaid mark by the approver */
window.skDocPick=function(inp){const f=inp.files[0];S._skDoc=null;if(!f)return;
  if(!/^(image\/|application\/pdf)/.test(f.type)||f.size>1.5*1024*1024){toast('დაშვებულია ფოტო ან PDF, მაქს. 1.5 მბ');inp.value='';return}
  const r=new FileReader();r.onload=()=>{S._skDoc={name:f.name.slice(0,80),type:f.type,data:r.result}};r.readAsDataURL(f)};
{const _atc=appTypeChanged;appTypeChanged=function(){_atc();if(val('at')==='sick'){const fm=document.querySelector('#app-fields .form');if(fm&&!document.getElementById('sk-doc'))fm.insertAdjacentHTML('beforeend',field('ბიულეტენის დოკუმენტი (ფოტო/PDF, მაქს. 1.5 მბ) <b class="req">*</b>','<input type="file" id="sk-doc" accept="image/*,application/pdf" onchange="skDocPick(this)">','full'))}else S._skDoc=null}}
{const _s=submitApp;submitApp=async function(f){if(val('at')!=='sick')return _s(f);
  if(!S._skDoc){toast('ატვირთეთ ბიულეტენის დოკუმენტი');return}
  const doc=S._skDoc,owner=f?f:S.emp.id,n0=col.applications.length;await _s(f);
  if(col.applications.length>n0){const a=col.applications.filter(x=>x.type==='sick'&&x.employeeId===owner&&!x.doc).sort((x,y)=>(y.createdAt||'').localeCompare(x.createdAt||''))[0];if(a){await dbSet('applications',a.id,{...a,doc,sickPay:a.sickPay||'tbd'});S._skDoc=null}}}}
window.setSickPay=async function(id,v){const a=byId('applications',id);if(!a||!canApprove(a))return;await saveApp({...a,sickPay:v},'ბიულეტენი: '+(v==='paid'?'ანაზღაურებადი':'არაანაზღაურებადი'));appModal(id)};
{const _am=appModal;appModal=function(id){const a=byId('applications',id);if(!a||a.type!=='sick')return _am(id);
  const _om=openModal;openModal=function(m){openModal=_om;
    const pay={paid:'ანაზღაურებადი',unpaid:'არაანაზღაურებადი',tbd:'ჯერ არ არის განსაზღვრული'}[a.sickPay||'tbd'];
    const docH=a.doc?(a.doc.type==='application/pdf'?`<a class="btn sm" download="${esc(a.doc.name)}" href="${a.doc.data}">📎 ${esc(a.doc.name)}</a>`:`<a href="${a.doc.data}" download="${esc(a.doc.name)}"><img src="${a.doc.data}" alt="ბიულეტენი" style="max-width:100%;max-height:220px;border-radius:8px"></a>`):'<span class="muted small">დოკუმენტი არ არის</span>';
    const btns=canApprove(a)?`<div class="row" style="margin-top:8px;gap:8px"><button class="btn sm" onclick="setSickPay('${id}','paid')">ანაზღაურებადი</button><button class="btn sm" onclick="setSickPay('${id}','unpaid')">არაანაზღაურებადი</button></div>`:'';
    const extra=`<div class="card" style="margin-top:12px"><div class="small muted">ბიულეტენის დოკუმენტი</div>${docH}<div class="small" style="margin-top:6px">ანაზღაურება: <strong>${pay}</strong></div>${btns}</div>`;
    return _om(m.replace('<div class="actions" style="margin-top:12px">',extra+'<div class="actions" style="margin-top:12px">'))};
  return _am(id)}}
}catch(e){console.error('v195',e)}
