
/* ===================== V4.04: month-end confirmation — every employee confirms (or disputes) worked days and salary; silence = automatic confirmation after the deadline ===================== */
if(!COLS.includes('payconf')){COLS.push('payconf');col.payconf=[]}
const PC={};
PC.days=()=>+(settings().payconfDays??3);                       // days after month end to answer (3 by default)
PC.label=m=>{const [y,mo]=m.split('-');return MONTHS[+mo-1]+' '+y};
PC.id=(m,eid)=>'pc_'+m+'_'+eid;
PC.get=(m,eid)=>byId('payconf',PC.id(m,eid));
PC.deadline=m=>addDays(addMonths(m+'-01',1),PC.days()-1);        // last day to answer (inclusive)
PC.prev=()=>addMonths(todayISO().slice(0,7)+'-01',-1).slice(0,7);
PC.START='2026-10';
PC.open=()=>{const L=[PC.prev()].filter(m=>m>=PC.START);const s=settings();if(s.payconfEarly&&s.payconfEarly===todayISO().slice(0,7))L.push(s.payconfEarly);return L};
PC.subject=(e,m)=>e&&['active','decret'].includes(e.status)&&(e.hireDate||'0000')<=m+'-31';
PC.detail=function(e,m){const [y,mo]=m.split('-');const dim=new Date(+y,+mo,0).getDate();const td=todayISO();const days=[];let planned=0,workedDays=0;
  const sw=col.swaps.filter(w=>w.status==='approved'&&(w.fromId===e.id||w.toId===e.id));
  for(let i=1;i<=dim;i++){const d=m+'-'+pad(i);if(d>td)break;const sh=shiftAt(e.id,d);const sc=sh?byId('schedules',sh.scheduleId):null;
    const lv=col.applications.find(a=>a.employeeId===e.id&&a.status==='approved'&&APP_TYPES[a.type]&&!APP_TYPES[a.type].hours&&a.from<=d&&(a.to||a.from)>=d);
    const sws=sw.filter(w=>w.dateA===d||w.dateB===d);const swTxt=sws.map(w=>w.fromId===e.id?`ცვლა გადაეცა ${empName(empOf(w.toId))}-ს`:`ცვლა აიღე ${empName(empOf(w.fromId))}-სგან`).join('; ');
    if(lv){days.push({d,k:lv.type==='sick'?'sick':lv.type==='unpaid'?'unpaid':'leave',t:APP_TYPES[lv.type].l});continue}
    const ex=col.attendance.filter(a=>a.employeeId===e.id&&a.date===d&&isExtra(a)&&a.in&&a.out);const exH=ex.reduce((n,a)=>n+(new Date(a.out)-new Date(a.in))/3600000,0);
    if(!sc){if(exH)days.push({d,k:'extra',t:`დამატებით ნამუშევარი ${Math.round(exH*10)/10} სთ`+(swTxt?' · '+swTxt:'')});else if(swTxt)days.push({d,k:'swap',t:swTxt});continue}
    planned++;const att=attDay(e.id,d);const late=att&&att.in?lateMin(att):0;
    if(att&&att.in){workedDays++;const parts=[sc.name];if(late>0)parts.push(`დაგვიანება ${late} წთ`);if(sh.scheduleId==='g_x')parts.push('დამატებითი ცვლა');if(exH)parts.push(`+ ${Math.round(exH*10)/10} სთ დამატებით`);if(swTxt)parts.push(swTxt);
      days.push({d,k:late>0?'late':(sh.scheduleId==='g_x'||exH||swTxt)?'note':'ok',t:parts.join(' · ')})}
    else if(d<td||new Date().toTimeString().slice(0,5)>(sc.end||'00:00'))days.push({d,k:'missed',t:`გაცდენა — ${sc.name}`+(swTxt?' · '+swTxt:'')})}
  const ts=tsRow(e,m);const sheet=sheetOf(m);const row=sheet&&sheet.rows[e.id]?sheet.rows[e.id]:calcRow(e,m,null);
  const ot=col.applications.filter(a=>a.employeeId===e.id&&a.status==='approved'&&a.type==='overtime'&&a.from.startsWith(m)).map(a=>({d:a.from,h:a.hours||0}));
  return {days,planned,workedDays,ts,row,ot,sheet,final:!!(sheet&&sheet.status==='approved')}};
PC.snap=D=>({planned:D.planned,worked:D.workedDays,hours:D.ts.worked,late:D.ts.late,missed:D.ts.missed,ot:D.ts.ot,gross:D.row.gross,net:D.row.net});
PC.KN={ok:['ok','✓'],late:['warn','⏰'],missed:['bad','✕'],leave:['info','🏖'],sick:['bad','🤒'],unpaid:['warn','○'],extra:['info','＋'],swap:['info','⇄'],note:['info','•']};
PC.card=function(e,m){const D=PC.detail(e,m);const r=D.row;const line=(l,v,b)=>`<div class="row spread" style="padding:5px 0;border-bottom:1px solid var(--line)"><span>${l}</span><span class="num" ${b?'style="font-weight:700"':''}>${v}</span></div>`;
  const notable=D.days.filter(x=>x.k!=='ok');const okN=D.days.length-notable.length;
  return `<div class="pc-sum"><div><b>${D.workedDays}</b><span>ნამუშევარი დღე<br>გეგმით ${D.planned}</span></div><div><b>${D.ts.worked}</b><span>ნამუშევარი სთ<br>გეგმით ${D.ts.sched}</span></div><div><b class="${D.ts.late?'w':''}">${D.ts.late}</b><span>დაგვიანება</span></div><div><b class="${D.ts.missed?'b':''}">${D.ts.missed}</b><span>გაცდენა</span></div><div><b>${D.ts.ot}</b><span>ზეგანაკვ. სთ</span></div></div>
  <div class="pc-days">${notable.map(x=>`<div class="pc-d ${PC.KN[x.k][0]}"><span class="pc-dd">${fmt(x.d).slice(0,5)}</span><span class="pc-di">${PC.KN[x.k][1]}</span><span>${esc(x.t)}</span></div>`).join('')}${okN?`<div class="pc-d ok"><span class="pc-dd">${okN} დღე</span><span class="pc-di">✓</span><span>გრაფიკით, შენიშვნის გარეშე</span></div>`:''}${!D.days.length?'<div class="small muted">ამ თვეში ჩანაწერი არ არის</div>':''}</div>
  <div class="pc-pay"><div class="small muted" style="margin-bottom:6px">${D.final?'დამტკიცებული უწყისი':'წინასწარი გათვლა ტაბელის მიხედვით'}</div>${line('საბაზო ანაზღაურება',money(r.base))}${r.unpaidDed?line(`უხელფასო (${r.unpaidDays} დღე)`,'−'+money(r.unpaidDed)):''}${r.sickDed?line(`ბიულეტენი (${r.sickDays} დღე)`,'−'+money(r.sickDed)):''}${r.otPay?line(`ზეგანაკვეთური (${r.otHours} სთ)`,'+'+money(r.otPay)):''}${r.bonus?line('დანამატი','+'+money(r.bonus)):''}${r.deduction?line('დაქვითვა','−'+money(r.deduction)):''}${line('დარიცხული',money(r.gross),1)}${r.pension?line(`საპენსიო ${pensRate()}%`,'−'+money(r.pensEmp)):''}${r.taxFree?'':line(`საშემოსავლო ${taxRate()}%`,'−'+money(r.tax))}${line('ხელზე ასაღები',money(r.net),1)}</div>`};
PC.modal=function(m){const e=S.emp;const c=PC.get(m,e.id);S._pcM=m;
  openModal(`<div class="pc-m"><h2>${PC.label(m)} — შედეგების დადასტურება</h2><p class="small muted">შეამოწმე ნამუშევარი დღეები და ხელფასი. ${c?'':`პასუხის ვადა: <b>${fmt(PC.deadline(m))}</b>.`}</p>${PC.card(e,m)}
  ${c?`<div class="pc-st ${c.status==='dispute'?'bad':'ok'}">${c.status==='ok'?'✓ დაადასტურე '+fmt(tbDay(c.at)):c.status==='auto'?'✓ ავტომატურად დადასტურდა '+fmt(tbDay(c.at))+' — ვადაში პასუხი არ იყო':'✕ უარყოფილია '+fmt(tbDay(c.at))+(c.comment?': '+esc(c.comment):'')}</div><div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">დახურვა</button></div>`
  :`<div class="pc-warn">⚠ თუ ${fmt(PC.deadline(m))}-მდე არ დაადასტურებ და არც უარყოფ, პროგრამა ავტომატურად დაადასტურებს და ხელფასი დაგერიცხება ამ გათვლით. ავტომატური დადასტურების შემდეგ გასაჩივრება აღარ ხდება.</div>
  <div id="pc-dis" style="display:none"><textarea class="xt-ta" rows="3" placeholder="რა არის არასწორი? მიუთითე დღე და მიზეზი…" oninput="S._pcTxt=this.value">${esc(S._pcTxt||'')}</textarea></div>
  <div class="ci-b"><button class="btn" id="pc-no" onclick="PC.dispute('${m}')">არ ვეთანხმები</button><button class="btn primary" onclick="PC.answer('${m}','ok')">✓ ვადასტურებ — ყველაფერი სწორია</button></div>`}</div>`)};
PC.dispute=function(m){const d=$('#pc-dis');if(d&&d.style.display==='none'){d.style.display='';$('#pc-no').textContent='უარყოფის გაგზავნა';d.querySelector('textarea').focus();return}
  if(!(S._pcTxt||'').trim()){toast('მიუთითე მიზეზი');return}PC.answer(m,'dispute',S._pcTxt.trim())};
PC.answer=async function(m,status,comment,eid){const e=eid?empOf(eid):S.emp;if(!e||PC.get(m,e.id))return;const D=PC.detail(e,m);
  await dbSet('payconf',PC.id(m,e.id),{month:m,employeeId:e.id,status,comment:comment||'',at:new Date().toISOString(),snap:PC.snap(D),final:D.final});
  if(status!=='auto'){await audit(status==='ok'?'payconf.ok':'payconf.dispute',PC.label(m)+(comment?' — '+comment:''));S._pcTxt='';closeModal();toast(status==='ok'?'დადასტურდა — გმადლობთ':'უარყოფა გაიგზავნა ადმინისტრაციას')}
  if(status==='dispute')for(const u of col.users.filter(u=>u.role==='admin'||(u.role==='manager'&&u.employeeId===e.managerId)))await notifyM(u.employeeId,`${empName(e)} არ ეთანხმება ${PC.label(m)}-ის შედეგებს: ${comment}`,'warn',{payconfAdmin:m})};
/* silence after the deadline = automatic confirmation (runs on whoever opens the app) */
PC.autoRun=async function(){if(S._pcAuto||!S.ready||!S.emp)return;S._pcAuto=true;try{const td=todayISO();for(const m of PC.open()){if(td<=PC.deadline(m))continue;
  for(const e of col.employees.filter(e=>PC.subject(e,m)&&!PC.get(m,e.id)&&(e.id===S.emp.id||S.me.role==='admin'))){await PC.answer(m,'auto','',e.id);await notify(e.id,`${PC.label(m)}-ის შედეგები ავტომატურად დადასტურდა — ვადაში (${fmt(PC.deadline(m))}) პასუხი არ იყო. ხელფასი დაგერიცხება ამ გათვლით.`,'info',{payslip:1})}}}finally{S._pcAuto=false}};
/* ask on login, after the usage rules are accepted */
{const _r=render;render=function(){_r();if(!S.ready||!S.emp)return;if(!S._pcAutoDone){S._pcAutoDone=true;setTimeout(()=>{if(!globalThis.HROwner?.historicalDay(todayISO(),col.attendance))PC.autoRun()},800)}
  if(S.modal||S._pcAsked||isAdmin())return;if(!col.acks.some(a=>a.docId==='app_rules_'+RULES_VER&&a.employeeId===S.emp.id))return;
  const m=PC.open().find(m=>PC.subject(S.emp,m)&&!PC.get(m,S.emp.id)&&todayISO()<=PC.deadline(m));if(!m)return;S._pcAsked=true;try{const ck='pcA_'+encodeURIComponent(S.emp.id+'_'+m)+'='+todayISO();if(document.cookie.indexOf(ck)>-1)return;document.cookie=ck+';path=/;max-age=93600;samesite=lax'}catch(e){}setTimeout(()=>!S.modal&&!PC.get(m,(S.emp||{}).id)&&PC.modal(m),500)}}
/* employee: home reminder + payslip status */
{const _h=homeView;homeView=function(){const h=_h();if(true)return h;/* home card removed for every role */const m=PC.open().find(m=>PC.subject(S.emp,m)&&!PC.get(m,S.emp.id)&&todayISO()<=PC.deadline(m));if(!m)return h;
  const card=`<div class="card pc-home" role="button" tabindex="0" onclick="PC.modal('${m}')"><div class="bd-hh"><b>🧾 დაადასტურე ${PC.label(m)}-ის ნამუშევარი დღეები და ხელფასი</b><span class="small muted">ვადა ${fmt(PC.deadline(m))} ›</span></div><p class="small muted" style="margin:4px 0 0">ვადის გასვლის შემდეგ ავტომატურად დადასტურდება და გასაჩივრება აღარ იქნება.</p></div>`;
  const i=h.indexOf('</div>',h.indexOf('page-head'));return i>0?h.slice(0,i+6)+card+h.slice(i+6):card+h}}
{const _p=EXTRA_VIEWS.payslip;EXTRA_VIEWS.payslip=function(){let h=_p();const my=col.payconf.filter(c=>c.employeeId===S.emp.id).sort((a,b)=>b.month.localeCompare(a.month));const open=PC.open().filter(m=>PC.subject(S.emp,m)&&!PC.get(m,S.emp.id)&&todayISO()<=PC.deadline(m));
  if(!my.length&&!open.length)return h;const st=c=>c.status==='dispute'?`<span class="pill bad">✕ უარყოფილი</span>`:`<span class="pill ok">✓ ${c.status==='auto'?'ავტომატურად':'დადასტურებული'}</span>`;
  return h+`<div class="card" style="max-width:520px;margin-top:14px"><h2>თვის შედეგების დადასტურება</h2>${open.map(m=>`<div class="row spread" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>${PC.label(m)}</span><button class="btn sm primary" onclick="PC.modal('${m}')">დადასტურება</button></div>`).join('')}${my.map(c=>`<div class="row spread click" style="padding:6px 0;border-bottom:1px solid var(--line)" onclick="PC.modal('${c.month}')"><span>${PC.label(c.month)}<div class="small muted">${fmt(tbDay(c.at))}${c.comment?' · '+esc(c.comment):''}</div></span>${st(c)}</div>`).join('')}</div>`}}
/* admin: payroll tab "5 · დადასტურებები", counter in the sheet header, home card */
PC.stat=function(m){const E=col.employees.filter(e=>PC.subject(e,m));const C=E.map(e=>[e,PC.get(m,e.id)]);return {E,C,ok:C.filter(x=>x[1]&&x[1].status!=='dispute').length,dis:C.filter(x=>x[1]&&x[1].status==='dispute').length,wait:C.filter(x=>!x[1]).length}};
PC.reask=async function(m,eid){const c=PC.get(m,eid);if(!c)return;await dbDel('payconf',c.id);await audit('payconf.reask',PC.label(m)+' — '+empName(empOf(eid)));await notify(eid,`${PC.label(m)}-ის შედეგები განახლდა — გთხოვთ, ხელახლა დაადასტურო`,'warn');toast('ხელახლა ეკითხება')};
PC.early=async function(){const m=todayISO().slice(0,7);await dbSet('settings','main',{...settings(),payconfEarly:m});await audit('payconf.early',PC.label(m));for(const e of col.employees.filter(e=>PC.subject(e,m)))await notify(e.id,`დაადასტურე ${PC.label(m)}-ის ნამუშევარი დღეები და ხელფასი — იხილე „ჩემი ხელფასი“`,'info');toast('მოთხოვნა გაიგზავნა')};
PC.adminTab=function(m){const st=PC.stat(m);const td=todayISO();const dl=PC.deadline(m);const phase=m>td.slice(0,7)?'თვე ჯერ არ დაწყებულა':m===td.slice(0,7)?(settings().payconfEarly===m?'მოთხოვნა გაგზავნილია ვადამდე':'თვე მიმდინარეობს — მოთხოვნა ავტომატურად წავა '+fmt(addMonths(m+'-01',1)))+'':td<=dl?'პასუხის ვადა '+fmt(dl)+'-მდე, შემდეგ ავტომატურად დადასტურდება':'ვადა გავიდა '+fmt(dl)+' — უპასუხო ავტომატურად დადასტურებულია';
  const pill=c=>!c?'<span class="pill n">○ ელოდება</span>':c.status==='dispute'?'<span class="pill bad">✕ არ ეთანხმება</span>':c.status==='auto'?'<span class="pill ok">✓ ავტომატურად</span>':'<span class="pill ok">✓ დაადასტურა</span>';
  const rows=st.C.sort((a,b)=>{const o=x=>!x[1]?1:x[1].status==='dispute'?0:2;return o(a)-o(b)||empName(a[0]).localeCompare(empName(b[0]))}).map(([e,c])=>{const s=c&&c.snap||{};return `<tr><td><strong>${esc(empName(e))}</strong><div class="small muted">${esc(unitName(e.unitId))}</div></td><td>${pill(c)}${c?`<div class="small muted">${fmt(tbDay(c.at))} ${hhmm(c.at)}</div>`:''}</td><td class="small">${c&&c.comment?esc(c.comment):''}</td><td class="r num">${c?`${s.worked}/${s.planned}`:''}</td><td class="r num">${c?s.hours:''}</td><td class="r num">${c?(s.late||0)+' / '+(s.missed||0):''}</td><td class="r num">${c?money(s.net||0):''}</td><td>${c?`<button class="btn sm" onclick="PC.reask('${m}','${e.id}')">ხელახლა</button>`:''}<button class="btn sm" onclick="S.modalEmp='${e.id}';PC.preview('${m}','${e.id}')">ნახვა</button></td></tr>`});
  return `<div class="help">${phase} · დადასტურებულია <b>${st.ok}</b> · უარყოფილი <b>${st.dis}</b> · ელოდება <b>${st.wait}</b> / ${st.E.length}${m===td.slice(0,7)&&settings().payconfEarly!==m?` <button class="btn sm" style="margin-left:10px" onclick="PC.early()">მოთხოვნა ახლავე</button>`:''}</div>`+table(['თანამშრომელი','სტატუსი','კომენტარი','#დღე ფაქტი/გეგმა','#სთ','#დაგვ. / გაცდ.','#ხელზე',''],rows)};
PC.preview=function(m,eid){const e=empOf(eid);const c=PC.get(m,eid);openModal(`<div class="pc-m"><h2>${esc(empName(e))} — ${PC.label(m)}</h2>${PC.card(e,m)}${c?`<div class="pc-st ${c.status==='dispute'?'bad':'ok'}">${c.status==='dispute'?'✕ არ ეთანხმება: '+esc(c.comment):'✓ '+(c.status==='auto'?'ავტომატურად დადასტურდა':'დაადასტურა')+' '+fmt(tbDay(c.at))}</div>`:'<div class="pc-st">○ პასუხი ჯერ არ არის</div>'}<div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">დახურვა</button></div></div>`)};
{const _v=EXTRA_VIEWS.payroll;EXTRA_VIEWS.payroll=function(){const m=S.month;const t=S.tab.pay||'sheet';const st=PC.stat(m);const tab5=on=>`<button class="${on?'active':''}" onclick="S.tab.pay='conf';render()">5 · დადასტურებები${st.dis?` <span class="pill bad">${st.dis}</span>`:''}</button>`;
  const addTab=(h,on)=>{const k=h.indexOf('<div class="tabs">');if(k<0)return h;const i=h.indexOf('</div>',k);return h.slice(0,i)+tab5(on)+h.slice(i)};
  if(t==='conf'){S.tab.pay='sheet';let h=_v();S.tab.pay='conf';const k=h.indexOf('<div class="tabs">');h=h.slice(0,h.indexOf('</div>',k)+6).replace('<button class="active" onclick="S.tab.pay=\'sheet\';render()">','<button class="" onclick="S.tab.pay=\'sheet\';render()">');h=addTab(h,true);
    h=h.replace(/<button class="btn"[^>]*onclick="buildSheet[^<]*<\/button>|<button class="btn primary" onclick="approveSheet[^<]*<\/button>|<button class="btn" onclick="unapproveSheet[^<]*<\/button>/g,'').replace("exportCsv('payroll_conf')","exportCsv('payroll_conf')");return h+PC.adminTab(m)}
  let h=addTab(_v(),false);
  return h.replace('<h1>ხელფასები</h1>',`<h1>ხელფასები</h1><span class="pill ${st.wait?'warn':'ok'}" title="თანამშრომლების დადასტურება" onclick="S.tab.pay='conf';render()" style="cursor:pointer">დადასტურებული ${st.ok}/${st.E.length}${st.dis?' · უარყო '+st.dis:''}</span>`)}}
{const _h=homeView;homeView=function(){const h=_h();/* მთავარზე ბარათი აღარ ჩანს: იგივე ჩანს გვერდზე „ხელფასები" */if(true)return h;const m=PC.prev();const st=PC.stat(m);const td=todayISO();if(td>addDays(PC.deadline(m),10)&&!st.dis)return h;
  const card=`<div class="card pc-home" role="button" tabindex="0" onclick="S.month='${m}';S.tab.pay='conf';go('payroll')"><div class="bd-hh"><b>🧾 ${PC.label(m)} — თანამშრომლების დადასტურება</b><span class="small muted">გახსნა ›</span></div><div class="pc-sum" style="margin-top:8px"><div><b>${st.ok}</b><span>დადასტურდა</span></div><div><b class="${st.dis?'b':''}">${st.dis}</b><span>უარყო</span></div><div><b class="${st.wait?'w':''}">${st.wait}</b><span>ელოდება</span></div></div></div>`;
  const i=h.indexOf('</div>',h.indexOf('page-head'));return i>0?h.slice(0,i+6)+card+h.slice(i+6):card+h}}
{const _sv=V3MAP.general;V3MAP.general=function(){const s=settings();let h=_sv();return h.replace('</div></div>',`${field('თვის დადასტურების ვადა (დღე თვის დასრულებიდან)',inp('cx9',s.payconfDays??3,'number','min="1" max="28"'))}</div></div>`)};
 const _ss=saveSettings;saveSettings=async function(){const v=$('#cx9');S._pcx=v?{payconfDays:Math.min(28,Math.max(1,+v.value||3))}:null;await _ss()};
 const _ds=dbSet;dbSet=async function(c,id,d){if(c==='settings'&&id==='main'&&S._pcx){d={...d,...S._pcx};S._pcx=null}return _ds(c,id,d)}}

/* ===================== V4.05: salary flows from the position (role); only admin may edit a salary ===================== */
/* the standard salary lives on the position ("საშტატო ხელფასი"). Picking a role in the employee card fills the salary from it. */
function posSalary(pid){return 0}
function objSalary(uid){const u=byId('units',uid);return u&&+u.salary?+u.salary:0}
function empSalary(e){if(!e)return 0;return (+e.salary||0)||objSalary(e.unitId)||0}
/* consent model: changes to terms (salary, object, position, rate, contract type, end date) are PROPOSED first (pendingTerms) and apply only after the employee accepts */
const TERM_FIELDS=['firstName','lastName','pid','birthDate','hireDate','unitId','positionId','workRate','salary','contractType','contractEnd','iban','phone','email'];
const TERM_LBL={firstName:'სახელი',lastName:'გვარი',pid:'პირადი ნომერი',birthDate:'დაბადების თარიღი',hireDate:'დანიშვნის თარიღი',unitId:'ობიექტი',positionId:'თანამდებობა',workRate:'განაკვეთი',salary:'ხელფასი',contractType:'ხელშეკრულების ტიპი',contractEnd:'ვადა',iban:'ანგარიშის ნომერი (IBAN)',phone:'ტელეფონი',email:'ელ.ფოსტა'};
function termVal(k,v){if(['birthDate','hireDate','contractEnd'].includes(k))return v?fmt(v):'—';if(k==='unitId')return unitName(v);if(k==='positionId')return posName(v);if(k==='salary')return money(+v||0);if(k==='workRate')return v+' სთ';if(k==='contractType')return v==='fixed'?'ვადიანი':'უვადო';return v||'—'}
function termsText(e){const h=(e.termsHistory||[]).filter(x=>x.status==='accepted');return h.length?h.map(x=>fmt(String(x.at).slice(0,10))+': '+x.lines.join('; ')+' (დასაქმებული დათანხმდა)').join('\n'):'არ არის'}
async function regenContract(e){const d=col.gendocs.find(x=>x.templateId==='contract_full'&&x.employeeId===e.id);if(!d)return;const text=fillForm(fillTpl(FULL_CONTRACT_BODY,e,{}),e);await dbSet('gendocs',d.id,{...d,text})}
/* one-time: seed each position's standard salary from the most common salary of its current staff (never touches any employee's own salary) */
async function seedPosSalaries(){if(!isAdmin()||settings().posSalSeeded)return;const byp={};
  activeEmps().forEach(e=>{if(e.salary&&e.positionId)(byp[e.positionId]=byp[e.positionId]||[]).push(+e.salary)});
  for(const p of col.positions){if(+p.salary)continue;const s=byp[p.id];if(!s||!s.length)continue;const c={};let best=s[0],bn=0;s.forEach(v=>{c[v]=(c[v]||0)+1;if(c[v]>bn){bn=c[v];best=v}});await dbSet('positions',p.id,{...p,salary:best})}
  await dbSet('settings','main',{...settings(),posSalSeeded:true})}
/* apply the salary rules to the open employee card; runs after every render so a redraw can't drop the lock */
function salaryUI(){const f8=$('.modal #f8'),f14=$('.modal #f14');if(!f8||!f14)return;const adm=isAdmin();const isNew=!!$('.modal #u2');
  if(isNew&&!f8._blanked){f8._blanked=1;if(![...f8.options].some(o=>o.value==='')){const o=document.createElement('option');o.value='';o.textContent='— აირჩიე შტატი —';f8.insertBefore(o,f8.firstChild)}f8.value='';f14.value=''}
  if(!f8._salBound){f8._salBound=1;f8.addEventListener('change',()=>{const s=posSalary(f8.value);if(!s)return;if(f14.value&&+f14.value!==s&&+f14.value!==0){if(!adm||!confirm('ამ შტატის საშტატო ხელფასია '+money(s)+'. ჩავსვა ეს თანხა?'))return}f14.value=s})}
  if((!f14.value||+f14.value===0)&&f8.value){const s=posSalary(f8.value);if(s)f14.value=s}
  {const f7=$('.modal #f7');if(f7&&f14&&!f7._objB){f7._objB=1;f7.addEventListener('change',()=>{const os=objSalary(f7.value);if(os)f14.value=os})}}
  if(adm){f14.readOnly=false;f14.tabIndex=0;f14.classList.remove('locked-in');const fd0=f14.closest('.field');const ln0=fd0&&fd0.querySelector('.lock-note');if(ln0)ln0.remove()}
  if(!adm){const x10=$('.modal #x10');[f14,x10].forEach(el=>{if(!el)return;el.readOnly=true;el.tabIndex=-1;el.classList.add('locked-in');el.title='ხელფასს მხოლოდ ადმინისტრატორი ცვლის';if(!el._locked){el._locked=1;el.addEventListener('keydown',ev=>ev.preventDefault());el.addEventListener('paste',ev=>ev.preventDefault())}});
    const fd=f14.closest('.field');if(fd&&!fd.querySelector('.lock-note')){const n=document.createElement('div');n.className='small muted lock-note';n.textContent='🔒 ხელფასი ივსება შტატის მიხედვით — ცვლილება მხოლოდ ადმინისტრატორს შეუძლია';fd.appendChild(n)}}}
{const _r=render;render=function(){_r();if(S.ready&&S.emp&&isAdmin()&&!S._posSeed){S._posSeed=1;setTimeout(()=>seedPosSalaries(),1000)}salaryUI()}}
{const _em=empModal;empModal=function(id){_em(id);salaryUI()}}  /* run once the card is fully built (outer fields added) */
/* non-admin save must never change a salary or hourly rate, whatever is in the (locked) fields */
{const _se=saveEmp;saveEmp=async function(id){if(!isAdmin()){const old=id?empOf(id):null;const keep=old&&old.salary!=null&&old.salary!==''?+old.salary:posSalary(val('f8'));const f14=$('#f14');if(f14){f14.readOnly=false;f14.value=keep}const x10=$('#x10');if(x10){x10.readOnly=false;x10.value=old&&old.hourlyRate!=null?old.hourlyRate:0}}await _se(id)}}
/* position card: when admin raises/lowers a role's standard salary, offer to apply it to that role's staff */
{const _se2=saveEmp;saveEmp=async function(id){const old=id?empOf(id):null;await _se2(id);if(!old)return;const nw=empOf(id);if(!nw)return;const ch=TERM_FIELDS.filter(k=>String(old[k]??'')!==String(nw[k]??''));if(!ch.length)return;const pend={...((old.pendingTerms&&old.pendingTerms.fields)||{})};ch.forEach(k=>pend[k]=nw[k]);const keep={...nw};ch.forEach(k=>keep[k]=old[k]);await dbSet('employees',id,{...keep,pendingTerms:{fields:pend,at:new Date().toISOString(),by:S.emp?S.emp.id:'',status:'pending'}});await notify(id,'📝 შემოთავაზებულია ცვლილება თქვენს პირობებში ('+ch.map(k=>TERM_LBL[k]).join(', ')+'). დაადასტურეთ ან უარყავით პროფილში.','warn');await audit('terms.proposed',empName(nw)+': '+ch.map(k=>TERM_LBL[k]).join(', '));toast('ცვლილება გაიგზავნა თანამშრომლის დასადასტურებლად')}}
/* object salary change → proposal to every employee of that object whose agreed salary differs */
{const _su=saveUnit;saveUnit=async function(id){const old=id?byId('units',id):null;const oldS=old?(+old.salary||0):0;await _su(id);const nu=id?byId('units',id):null;if(!nu)return;const ns=+nu.salary||0;if(ns===oldS||!ns)return;const emps=activeEmps().filter(e=>e.unitId===nu.id&&(+e.salary||0)!==ns);for(const e of emps){const pend={...((e.pendingTerms&&e.pendingTerms.fields)||{}),salary:ns};await dbSet('employees',e.id,{...e,pendingTerms:{fields:pend,at:new Date().toISOString(),by:S.emp?S.emp.id:'',status:'pending'}});await notify(e.id,'📝 ობიექტის ხელფასი შეიცვალა: '+money(ns)+'. დაადასტურეთ ან უარყავით პროფილში (ცვლილება თქვენი თანხმობით).','warn')}await audit('object.salary',nu.name+': '+money(oldS)+' → '+money(ns)+' ('+emps.length+' თანამშრომელი)');if(emps.length)toast(emps.length+' თანამშრომელს გაეგზავნა შეთავაზება')}}
/* employee accepts or declines the proposal in the profile */
function pendingCard(e){if(!e||!e.pendingTerms||!e.pendingTerms.fields)return '';const f=e.pendingTerms.fields;const rows=Object.keys(f).map(k=>`<div class="row spread" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>${TERM_LBL[k]}</span><span class="num">${esc(termVal(k,e[k]))} → <b>${esc(termVal(k,f[k]))}</b></span></div>`).join('');return `<div class="card" style="margin-top:16px;border:2px solid #d97706"><h2>შემოთავაზებული ცვლილება პირობებში</h2><div class="small muted">ცვლილება ძალაში შევა მხოლოდ თქვენი თანხმობით (შრომის კოდექსის მე-20 მუხლი).</div>${rows}<div class="row" style="margin-top:12px;gap:8px"><button class="btn primary" onclick="acceptTerms()">ვეთანხმები</button><button class="btn" onclick="declineTerms()">არ ვეთანხმები</button></div></div>`}
async function acceptTerms(){const e=empOf(S.emp.id);const pt=e&&e.pendingTerms;if(!pt||!pt.fields){toast('ცვლილება არ არის');return}const before={};Object.keys(pt.fields).forEach(k=>before[k]=e[k]);const hist={at:new Date().toISOString(),status:'accepted',lines:Object.keys(pt.fields).map(k=>TERM_LBL[k]+': '+termVal(k,before[k])+' → '+termVal(k,pt.fields[k]))};const nw={...e,...pt.fields,pendingTerms:null,termsHistory:[...(e.termsHistory||[]),hist]};await dbSet('employees',e.id,nw);await regenContract(nw);await audit('terms.accepted',empName(nw)+': '+hist.lines.join('; '));toast('დადასტურდა — ხელშეკრულება განახლდა')}
async function declineTerms(){const e=empOf(S.emp.id);if(!e||!e.pendingTerms)return;const hist={at:new Date().toISOString(),status:'declined',lines:Object.keys(e.pendingTerms.fields||{}).map(k=>TERM_LBL[k]+': '+termVal(k,e.pendingTerms.fields[k]))};await dbSet('employees',e.id,{...e,pendingTerms:null,termsHistory:[...(e.termsHistory||[]),hist]});await audit('terms.declined',empName(e)+': '+hist.lines.join('; '));toast('უარყოფილია — პირობები უცვლელია')}
{const _sp=savePos;savePos=async function(id){const before=id?byId('positions',id):null;const ns=0;await _sp(id);if(!id||!isAdmin()||!ns||(before&&+before.salary===ns))return;const p=byId('positions',id);if(!p)return;
  const diff=activeEmps().filter(e=>e.positionId===p.id&&+e.salary!==ns);if(!diff.length)return;
  setTimeout(()=>askYes(`ამ შტატზე ${diff.length} თანამშრომელია სხვა ხელფასით. ${money(ns)} ჩავუყენო ყველას? (ინდივიდუალური თანხაც შეიცვლება)`,async()=>{for(const e of diff)await dbSet('employees',e.id,{...e,salary:ns});await audit('salary.bulk',`${posName(p.id)} → ${money(ns)} (${diff.length})`);toast('ხელფასები განახლდა')}),300)}}

/* ===================== V4.06: separate personal (employee) space from the management space ===================== */
/* real role lives in the users collection and is never demoted; personal mode treats a manager/admin as an ordinary employee. */
function realRole(){if(S.viewAs)return 'employee';return S.me?((byId('users',S.me.id)||S.me||{}).role||''):''}
function canManage(){return !S.viewAs&&['admin','manager'].includes(realRole())}
const WSKEY=()=>'ghr-ws-'+(S.me?S.me.id:'');
function loadWS(){try{return localStorage.getItem(WSKEY())==='admin'?'admin':'personal'}catch(e){return 'personal'}}
function saveWS(){try{localStorage.setItem(WSKEY(),S.workspace)}catch(e){}}
function applyWS(){
  if(!S.me)return;
  const want=S.workspace==='admin'&&canManage()?realRole():'employee';
  if(S.me===byId('users',S.me.id)||S.me.role!==want)S.me={...S.me,role:want};
}
/* views that belong only to the management space */
const MGMT_VIEWS=new Set(['employees','employee','team','directory','orgtree','structure','inbox','board','payroll','reports','settings','general','sms','import','geo','certs','insp','monthgrid','wtpl','people']);
function manageUnits(){const all=col.units.filter(u=>u.type!=='org');if(realRole()==='admin')return all;const ids=new Set(col.employees.filter(e=>e.managerId===S.emp.id).map(e=>e.unitId));return all.filter(u=>ids.has(u.id))}
function wsResetView(){S.modal=null;S._tMode=null;S._tDraft=null;S._svMode=null;S._svD=null;S._chCtrl=false;S._chNew=false;S._chId=null;S._igUnit=null;}
function selectWorkspace(space){S.workspace=space;if(space==='personal'){setMgUnit('',false);if(S.tab)S.tab.sch=''}saveWS();applyWS();wsResetView();S.param=null;S.railOpen=false}
function enterAdmin(){if(!canManage()){toast('მართვის უფლება არ გაქვთ');return}selectWorkspace('admin');S.view='home';render();resetPageScroll()}
function exitAdmin(target='home'){selectWorkspace('personal');S.view=target==='profile'?'profile':'home';render();resetPageScroll()}
function setMgUnit(u,refresh=true){S.mgUnit=u||'';S.schedUnit=S.mgUnit;S.calUnit=S.mgUnit;S._bdU=S.mgUnit;S.teamF={...(S.teamF||{}),unit:S.mgUnit};if(refresh)render()}
/* intercept the two pseudo nav targets */
{const _go=go;go=function(v,p){if(v==='__enteradmin')return enterAdmin();if(v==='__exitadmin')return exitAdmin();if(v==='profile'&&S.workspace==='admin')return exitAdmin('profile');return _go(v,p)}}
/* initialise workspace on login and on restore, and keep role demotion/guards in force every render */
{const _dl=doLogin;doLogin=async function(){await _dl();if(S.me){S.me={...S.me};S._wsFor=S.me.id;S.workspace=loadWS();applyWS()}}}
{const _r=render;render=function(){
  if(S.me){if(S._wsFor!==S.me.id){S._wsFor=S.me.id;S.me={...S.me};S.workspace=loadWS()}if(S.workspace==='admin'&&!canManage()){S.workspace='personal';saveWS()}applyWS();
    if(S.workspace!=='admin'&&(MGMT_VIEWS.has(S.view)||MGMT_VIEWS.has(typeof V3ACTIVE==='function'?V3ACTIVE():S.view)))S.view='home'}
  _r();
  if(!S.me||S.me.mustChangePassword)return;
  const shell=document.querySelector('.shell');const main=document.querySelector('.main');if(!shell||!main)return;
  shell.classList.toggle('ws-admin',S.workspace==='admin');shell.classList.toggle('ws-personal',S.workspace!=='admin');
  if(S.workspace==='admin'){const units=manageUnits();const cur=S.mgUnit&&units.some(u=>u.id===S.mgUnit)?S.mgUnit:'';if(cur!==S.mgUnit)S.mgUnit=cur;
    const dir=cur?unitName(cur):'ყველა ობიექტი';
    const sel=units.length>1?`<select class="ws-sel" aria-label="მართვის ობიექტი" onchange="setMgUnit(this.value)"><option value="">ყველა ობიექტი</option>${units.map(u=>`<option value="${u.id}" ${cur===u.id?'selected':''}>${esc(u.name)}</option>`).join('')}</select>`:`<span class="ws-dir">${esc(dir)}</span>`;
    if(S.view!=='payroll'&&S.view!=='staffRatings'){const bar=document.createElement('div');bar.className='ws-bar';bar.innerHTML=`<span class="ws-badge">მართვის სივრცე</span><span class="ws-obj">ობიექტი: ${sel}</span>`;
    const tb=main.querySelector('.topbar');if(tb)tb.after(bar);else main.insertBefore(bar,main.firstChild);}
    if(S.view==='home')main.querySelectorAll('button[onclick*="newAppModal"]').forEach(b=>b.remove())}
}}
/* nav: add the switch control (base nav is already employee-only in personal mode because the role is demoted) */
{const _n=V3NAV;V3NAV=function(p,u){const n=_n(p,u);if(S.workspace==='admin'){n.unshift(['__exitadmin','← პირადი სივრცე']);}else if(canManage()){n.push(['__enteradmin','მართვის სივრცე']);}return n}}
/* home: in personal mode a manager/admin gets a clear button into the management space */
/* personal-home management-switch card removed — switch via the menu (მართვის სივრცე) */
/* keep the user's real role in the database when they change their own password or profile (S.me is demoted in personal mode) */
{const _c=changePw;changePw=async function(){const r=realRole();if(S.me)S.me={...S.me,role:r};await _c();applyWS();render()}}
{const _s=saveProfile;saveProfile=async function(){const r=realRole();const had=S.me;if(S.me)S.me={...S.me,role:r};await _s();applyWS()}}

/* ===================== V4.07: keep what is typed on the login screen across background re-renders (first-time data seeding fires many renders) ===================== */
{const _r=render;render=function(){
  let fid=null;
  try{if(!S.me){const lu=document.getElementById('lu'),lp=document.getElementById('lp');if(lu||lp){S._login=S._login||{};if(lu)S._login.u=lu.value;if(lp)S._login.p=lp.value;const ae=document.activeElement;fid=ae&&(ae.id==='lu'||ae.id==='lp')?ae.id:null;S._login.caret=fid?(document.getElementById(fid).selectionStart):null}}}catch(e){}
  _r();
  try{if(!S.me){const L=S._login||{};const lu=document.getElementById('lu'),lp=document.getElementById('lp');
    if(lu&&L.u!=null&&lu.value!==L.u)lu.value=L.u;
    if(lp&&L.p!=null&&lp.value!==L.p)lp.value=L.p;
    if(fid){const f=document.getElementById(fid);if(f&&document.activeElement!==f){f.focus();try{const c=L.caret!=null?L.caret:f.value.length;f.setSelectionRange(c,c)}catch(e){}}}}}catch(e){}
}}

/* ===================== V4.08: management-space home keeps every management card; only the personal block (clock / my work day / week / leave balance) is removed ===================== */

/* v47: management-home dashboard (today's staff status, stat tiles, call-in) */
function openTodayBoard(group=''){
  S._bdD=todayISO();S._bdG=group;S._bdQ='';S._bdU=S.mgUnit||'';
  go('board');
}
function managementCounts(day){
  const scope=isAdmin()?col.employees.filter(e=>['active','decret'].includes(e.status)):myTeam();
  const rows=bdRows(scope,day).filter(r=>!S.mgUnit||r.unit===S.mgUnit);
  const counts={},byUnit=new Map();
  for(const row of rows){
    counts[row.g]=(counts[row.g]||0)+1;
    if(countsForDay(row))byUnit.set(row.unit,(byUnit.get(row.unit)||0)+1);
  }
  return {counts,staffedUnits:[...byUnit.values()].filter(n=>n>=3).length};
}
function refreshManagementHome(){
  const panel=document.querySelector('.main .mgh[data-day]');
  if(!panel)return;
  const day=todayISO();
  if(panel.dataset.day!==day){render();return}
  const {counts,staffedUnits}=managementCounts(day);
  const update=(el,value)=>{if(el&&el.textContent!==value)el.textContent=value};
  for(const tile of panel.querySelectorAll('[data-home-group]')){
    const count=counts[tile.dataset.homeGroup]||0;
    update(tile.querySelector('.num'),String(count));
    if(tile.classList.contains('mgh-t'))tile.classList.toggle('has',count>0);
  }
  update(panel.querySelector('.mgh-3 .num'),staffedUnits+' ობიექტი');
}
function mgHomeDash(){
  const d=todayISO(),{counts:cnt,staffedUnits:n3}=managementCounts(d);
  const go3=k=>`openTodayBoard('${k}')`;
  const bigCard=k=>{const g=BGM[k];return `<button class="mgh-big" data-home-group="${k}" style="--mc:${g[2]};--mbg:${g[3]}" onclick="${go3(k)}"><span class="mgh-bi">${g[4]}</span><span class="mgh-bn num">${cnt[k]||0}</span><span class="mgh-bl">${g[1]}</span></button>`};
  const tile=k=>{const g=BGM[k];return `<button class="mgh-t ${cnt[k]?'has':''}" data-home-group="${k}" style="--mc:${g[2]}" onclick="${go3(k)}"><span class="mgh-ti">${g[4]}</span><span class="mgh-tl">${g[1]}</span><b class="num mgh-tn">${cnt[k]||0}</b></button>`};
  return `<div class="mgh" data-day="${d}">
    ${globalThis.staffRatings?.homeTile()||''}
    <div class="mgh-h"><span>დღეს — თანამშრომლები</span><button class="mgh-see" onclick="openTodayBoard()">ნახვა ›</button></div>
    <div class="mgh-bigs">${['work','brk','wait','rest'].map(bigCard).join('')}</div>
    <div class="mgh-tiles">${['late','absent','done','extra','leave','sick','trip','decret'].map(tile).join('')}</div>
    <div class="mgh-foot"><button class="mgh-3" onclick="openTodayBoard('u3')"><span class="mgh-3i">🏢</span><span class="mgh-3l">3+ კადრი დღეში</span><b class="num">${n3} ობიექტი</b><span class="mgh-3a">›</span></button><button class="mgh-call" onclick="callInModal()"><span>📣</span> თანამშრომლის გამოძახება</button></div>
  </div>`;
}

{const _h=homeView;homeView=function(){const h=_h();if(S.workspace!=='admin'||!canManage())return h;
  let i=h.indexOf('<div class="home-g"');            // mobile home personal block (clock + overview + balance + week)
  if(i<0)i=h.indexOf('<div class="g-grid"');          // desktop green home personal block
  return (i>0?h.slice(0,i):h)+mgHomeDash()}}

/* ===================== V4.09: keep personal tabs/sections out of the management space ===================== */
/* sub-tabs inside the combined views that belong to the employee's own (personal) space */
{const PERSONAL_SUB={requests:['mine','dletter','swaps']};
 Object.keys(PERSONAL_SUB).forEach(name=>{const _s=V3SUB[name];if(!_s)return;V3SUB[name]=function(){const t=_s();return S.workspace==='admin'?t.filter(x=>!PERSONAL_SUB[name].includes(x[0])):t}})}
/* management nav: drop the personal "პროფილი" entry (it stays on the personal page) */
{const _n=V3NAV;V3NAV=function(p,u){const n=_n(p,u);return S.workspace==='admin'?n.filter(x=>x[0]!=='profile'&&x[0]!=='requests'):n}}
/* if a personal view is somehow open in the management space, send it home */
{const PERSONAL_VIEWS=new Set(['profile','payslip','mine']);const _r=render;render=function(){if(S.me&&S.workspace==='admin'&&PERSONAL_VIEWS.has(S.view))S.view='home';_r()}}

/* ===================== V4.13: schedule cost forecast (before publishing the roster) ===================== */
function schedForecast(){if(!isMgr())return '';const ws=S.week||weekStart(todayISO());const days=[0,1,2,3,4,5,6].map(i=>addDays(ws,i));
  const unitId=S.schedUnit||S.emp.unitId||(col.units.find(u=>u.type==='branch')||{}).id;
  const emps=activeEmps().filter(e=>!unitId||e.unitId===unitId);
  let hrs=0,cost=0,shifts=0;
  emps.forEach(e=>{const hr=hourlyRate(e)||0;days.forEach(d=>{const sh=shiftAt(e.id,d);if(!sh)return;const sc=byId('schedules',sh.scheduleId);if(!sc)return;hrs+=sc.hours||0;cost+=(sc.hours||0)*hr;shifts++})});
  const otR=settings().overtimeRate||1.25;
  const monthEst=cost*4.345;
  return `<div class="card fc-card"><div class="fc-h"><span class="fc-ic">📊</span><b>გრაფიკის პროგნოზი — ${unitId?esc(unitName(unitId)):'ყველა ობიექტი'}</b><span class="small muted">${fmt(ws)} – ${fmt(addDays(ws,6))}</span></div>
  <div class="fc-g"><div><b class="num">${shifts}</b><span>ცვლა</span></div><div><b class="num">${Math.round(hrs*10)/10}</b><span>საათი</span></div><div><b class="num">${money(cost)}</b><span>კვირის ღირებ.</span></div><div><b class="num">${money(monthEst)}</b><span>≈ თვეში</span></div></div>
  <div class="help" style="margin-top:4px">სავარაუდო პირდაპირი ხარჯი დაგეგმილი საათებით (ზეგანაკვეთური ×${otR} ცალკე ემატება ფაქტზე). რეალური ხელფასი ტაბელით დაითვლება.</div></div>`}
{const _s=V3MAP.schedules;if(_s)V3MAP.schedules=()=>{const h=_s();return S.tab.sch==='types'?h:schedForecast()+h}}

/* ===================== V4.14: pre-shift reminder + no-show alert (fire when the app is open; no server cron) ===================== */
if(!COLS.includes('shiftev')){COLS.push('shiftev');col.shiftev=[]}
function shEvDone(kind,emp,d){return col.shiftev.some(x=>x.kind===kind&&x.employeeId===emp&&x.date===d)}
async function shEvMark(kind,emp,d){if(shEvDone(kind,emp,d))return false;await dbSet('shiftev','se_'+kind+'_'+emp+'_'+d,{kind,employeeId:emp,date:d,at:new Date().toISOString()});return true}
const REM_MIN=90;   /* remind up to 90 min before the shift */
const NOSHOW_MIN=20; /* flag a no-show 20 min after shift start */
async function shiftReminders(){if(globalThis.HROwner?.historicalDay(todayISO(),col.attendance))return;if(!S.emp||S._shRem)return;S._shRem=true;try{
  const td=todayISO();const now=new Date();const nowM=now.getHours()*60+now.getMinutes();
  // 1) my own upcoming shift reminder
  const sh=shiftAt(S.emp.id,td);const sc=sh&&byId('schedules',sh.scheduleId);
  if(sc&&sc.start){const [h,m]=sc.start.split(':').map(Number);const startM=h*60+m;const att=col.attendance.find(a=>a.employeeId===S.emp.id&&a.date===td&&a.in);
    const lv=col.applications.find(a=>a.employeeId===S.emp.id&&a.status==='approved'&&!APP_TYPES[a.type].hours&&a.from<=td&&a.to>=td);
    if(!att&&!lv&&nowM<startM&&startM-nowM<=REM_MIN){if(await shEvMark('rem',S.emp.id,td)){await notify(S.emp.id,`⏰ დღეს ${sc.start}-ზე ცვლა გაქვს — ${unitName(S.emp.unitId)}`,'info');try{sendSms(S.emp.id,`CHIDO HR: დღეს ${sc.start} ცვლა — ${unitName(S.emp.unitId)}`,'reminder')}catch(e){}}}}
}finally{S._shRem=false}}
async function noShowScan(){if(globalThis.HROwner?.historicalDay(todayISO(),col.attendance))return;if(!canManage()||S._nsScan)return;S._nsScan=true;try{
  const td=todayISO();const now=new Date();const nowM=now.getHours()*60+now.getMinutes();
  const scope=realRole()==='admin'?activeEmps():activeEmps().filter(e=>e.managerId===S.emp.id);
  for(const e of scope){const sh=shiftAt(e.id,td);const sc=sh&&byId('schedules',sh.scheduleId);if(!sc||!sc.start)continue;
    const [h,m]=sc.start.split(':').map(Number);const startM=h*60+m;if(nowM-startM<NOSHOW_MIN)continue;
    const att=col.attendance.find(a=>a.employeeId===e.id&&a.date===td&&a.in);if(att)continue;
    const lv=col.applications.find(a=>a.employeeId===e.id&&a.status==='approved'&&!APP_TYPES[a.type].hours&&a.from<=td&&a.to>=td);if(lv)continue;
    if(await shEvMark('noshow',e.id,td)){const mgr=realRole()==='admin'?(col.users.find(u=>u.role==='admin')||{}).employeeId:S.emp.id;const tos=new Set([e.managerId,mgr].filter(Boolean));
      for(const to of tos)await notifyM(to,`🚨 ${empName(e)} არ გამოცხადდა — ${sc.start} ცვლა, ${unitName(e.unitId)} (${Math.round(nowM-startM)} წთ აცდენა)`,'bad',{subjId:e.id});
      await audit('shift.noshow',`${empName(e)} — ${sc.name}`)}}
}finally{S._nsScan=false}}
{const _r=render;render=function(){_r();if(S.ready&&S.emp){if(!S._shRemDone){S._shRemDone=1;setTimeout(()=>shiftReminders(),1500)}if(canManage()&&!S._nsDone){S._nsDone=1;setTimeout(()=>noShowScan(),2200)}}}}

/* ===================== V4.15: open shifts — manager posts an uncovered shift, staff claim it themselves ===================== */
if(!COLS.includes('openshift')){COLS.push('openshift');col.openshift=[]}
function osUnits(){return realRole()==='admin'?col.units.filter(u=>u.type==='branch'):[...new Set(col.employees.filter(e=>e.managerId===S.emp.id).map(e=>e.unitId))].map(u=>byId('units',u)).filter(u=>u&&u.type==='branch')}
function osOpen(e){return col.openshift.filter(o=>o.status==='open'&&o.date>=todayISO()&&o.unitId===e.unitId).sort((a,b)=>a.date.localeCompare(b.date))}
function osModal(){const units=osUnits();if(!units.length){toast('ობიექტი არ არის');return}const scheds=col.schedules.filter(x=>!/^s_/.test(x.id));
  openModal(`<h2>ღია ცვლის გამოცხადება</h2><div class="form">
  ${field('ობიექტი',sel('os_u',units.map(u=>[u.id,u.name]),S.schedUnit||units[0].id))}
  ${field('თარიღი',inp('os_d',addDays(todayISO(),1),'date'))}
  ${field('ცვლა',sel('os_s',scheds.map(x=>[x.id,x.name]),(scheds[0]||{}).id))}
  ${field('შენიშვნა (არასავალდებ.)',inp('os_n',''),'full')}</div>
  <div class="row" style="margin-top:12px"><button class="btn primary" onclick="postOpenShift()">გამოცხადება</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`)}
async function postOpenShift(){const u=val('os_u'),d=val('os_d'),s=val('os_s');if(!u||!d||!s){toast('შეავსე ველები');return}
  const id='os_'+u+'_'+d+'_'+Date.now().toString(36);await dbSet('openshift',id,{unitId:u,date:d,scheduleId:s,note:val('os_n').trim(),status:'open',by:S.emp.id,at:new Date().toISOString()});
  await audit('openshift.post',`${unitName(u)} ${fmt(d)} ${(byId('schedules',s)||{}).name}`);
  for(const e of activeEmps().filter(e=>e.unitId===u&&e.id!==S.emp.id))await notify(e.id,`📣 ღია ცვლა: ${unitName(u)}, ${fmt(d)} ${(byId('schedules',s)||{}).name} — აიღე „ღია ცვლები“-დან`,'info');
  closeModal();toast('ღია ცვლა გამოცხადდა')}
async function claimOpenShift(id){const o=byId('openshift',id);if(!o||o.status!=='open')return;
  if(shiftAt(S.emp.id,o.date)){toast('ამ დღეს უკვე გაქვს ცვლა');return}
  askYes(`${fmt(o.date)} ${(byId('schedules',o.scheduleId)||{}).name} ცვლის აღება? `,async()=>{
    await dbSet('openshift',id,{...o,status:'claimed',claimedBy:S.emp.id,claimedAt:new Date().toISOString()});
    await dbSet('shifts','os5_'+S.emp.id+'_'+o.date,{employeeId:S.emp.id,date:o.date,scheduleId:o.scheduleId,gen:'open'});
    await audit('openshift.claim',`${fmt(o.date)} ${(byId('schedules',o.scheduleId)||{}).name}`);
    const mgr=S.emp.managerId||(col.users.find(u=>u.role==='admin')||{}).employeeId;if(mgr)await notifyM(mgr,`✅ ${empName(S.emp)}-მ აიღო ღია ცვლა — ${unitName(o.unitId)}, ${fmt(o.date)}`,'ok');
    toast('ცვლა აღებულია — იხილე გრაფიკი')})}
async function cancelOpenShift(id){const o=byId('openshift',id);if(!o)return;askYes('ღია ცვლის გაუქმება?',async()=>{await dbDel('openshift',id);await audit('openshift.cancel',fmt(o.date));toast('გაუქმდა')})}
function openShiftsView(){const mgr=isMgr();const sch=id=>(byId('schedules',id)||{}).name||'ცვლა';
  if(mgr){const list=col.openshift.filter(o=>realRole()==='admin'||osUnits().some(u=>u.id===o.unitId)).sort((a,b)=>(a.status>b.status?1:-1)||a.date.localeCompare(b.date));
    return `<div class="page-head"><h1>ღია ცვლები</h1><div class="actions"><button class="btn primary" onclick="osModal()">+ ღია ცვლა</button></div></div>
    <div class="help">გამოაცხადე დაუფარავი ცვლა — თანამშრომელი თვითონ აიღებს. აღებისას ცვლა ავტომატურად ჩაეწერება გრაფიკში.</div>
    ${table(['თარიღი','ობიექტი','ცვლა','სტატუსი','შენიშვნა',''],list.map(o=>`<tr><td>${fmt(o.date)}</td><td>${esc(unitName(o.unitId))}</td><td>${esc(sch(o.scheduleId))}</td><td>${o.status==='claimed'?`<span class="pill ok">✓ ${esc(empName(empOf(o.claimedBy)))}</span>`:'<span class="pill warn">ღია</span>'}</td><td class="small">${esc(o.note||'')}</td><td>${o.status==='open'?`<button class="btn sm danger" onclick="cancelOpenShift('${o.id}')">გაუქმება</button>`:''}</td></tr>`))}`}
  // employee
  const mine=osOpen(S.emp);
  return `<div class="page-head"><h1>ღია ცვლები</h1></div><div class="help">შენი ობიექტის დაუფარავი ცვლები — აიღე, თუ შეგიძლია.</div>
  ${mine.length?`<div class="os-list">${mine.map(o=>`<div class="card os-c"><div><b>${fmt(o.date)} · ${esc(sch(o.scheduleId))}</b><div class="small muted">${esc(unitName(o.unitId))}${o.note?' · '+esc(o.note):''}</div></div><button class="btn primary sm" onclick="claimOpenShift('${o.id}')">აღება</button></div>`).join('')}</div>`:'<div class="card empty">ღია ცვლა ამჟამად არ არის</div>'}`}
V3MAP.openshifts=()=>openShiftsView();
{const _s=V3SUB.work;V3SUB.work=()=>{const t=_s();const i=t.findIndex(x=>x[0]==='schedules');t.splice(i<0?0:i+1,0,['openshifts','ღია ცვლები',()=>true]);return t}}

/* ===================== V4.16: availability preferences — staff mark days they cannot work; the generator skips them ===================== */
if(!COLS.includes('avail')){COLS.push('avail');col.avail=[]}
const avId=(e,d)=>'av_'+e+'_'+d;
function availOff(e,d){return col.avail.some(a=>a.employeeId===e&&a.date===d)}
async function toggleAvail(d){const e=S.emp.id;const id=avId(e,d);if(availOff(e,d)){await dbDel('avail',id)}else{await dbSet('avail',id,{employeeId:e,date:d,at:new Date().toISOString()});const sh=shiftAt(e,d);if(sh)toast('ამ დღეს უკვე გაქვს ცვლა — ხელმძღვანელი დაინახავს')}}
function availView(){const start=weekStart(todayISO());const days=[...Array(28)].map((_,i)=>addDays(start,i));const td=todayISO();
  if(isMgr()){const team=(realRole()==='admin'?activeEmps():activeEmps().filter(e=>e.managerId===S.emp.id));
    const rows=team.map(e=>{const off=col.avail.filter(a=>a.employeeId===e.id&&a.date>=td).sort((a,b)=>a.date.localeCompare(b.date));return off.length?`<tr><td><strong>${esc(empName(e))}</strong><div class="small muted">${esc(unitName(e.unitId))}</div></td><td>${off.map(a=>fmt(a.date).slice(0,5)).join(', ')}</td></tr>`:''}).filter(Boolean);
    return `<div class="page-head"><h1>ხელმისაწვდომობა</h1></div><div class="help">თანამშრომლების მონიშნული „არ შემიძლია“ დღეები. გრაფიკის ავტოგენერაცია ამ დღეებს გამოტოვებს.</div>${rows.length?table(['თანამშრომელი','არ შეუძლია'],rows):'<div class="card empty">მონიშვნები არ არის</div>'}`}
  return `<div class="page-head"><h1>ჩემი ხელმისაწვდომობა</h1></div><div class="help">მონიშნე დღეები, როცა ვერ იმუშავებ. ხელმძღვანელი დაინახავს და გრაფიკის გენერაცია გამოტოვებს. (უკვე დანიშნული ცვლა ავტომატურად არ იშლება.)</div>
  <div class="av-weeks">${[0,1,2,3].map(wi=>{const wd=days.slice(wi*7,wi*7+7);return `<div class="av-wk"><div class="small muted">${fmt(wd[0]).slice(0,5)} – ${fmt(wd[6]).slice(0,5)}</div><div class="av-row">${wd.map(d=>{const off=availOff(S.emp.id,d);const past=d<td;const sh=shiftAt(S.emp.id,d);return `<button class="av-d ${off?'off':''} ${past?'past':''} ${sh?'hassh':''} ${d===td?'today':''}" ${past?'disabled':''} onclick="toggleAvail('${d}').then(render)"><span class="av-dw">${DOWS[dow(d)]}</span><span class="av-dn">${+d.slice(8)}</span>${sh?'<span class="av-sh">●</span>':''}</button>`}).join('')}</div></div>`}).join('')}</div>
  <div class="help">● = დანიშნული ცვლა. წითელი = ვერ ვიმუშავებ.</div>`}
V3MAP.avail=()=>availView();
{const _s=V3SUB.work;V3SUB.work=()=>{const t=_s();t.push(['avail','ხელმისაწვდომობა',()=>true]);return t}}
/* generator: drop planned shifts on days the employee marked unavailable */
{const _g=g5Plan;g5Plan=function(start,weeks,x){const r=_g(start,weeks,x);if(r&&r.plan&&r.plan.length){const b=r.plan.length;r.plan=r.plan.filter(p=>!availOff(p.e.id,p.d));const rm=b-r.plan.length;if(rm)r.warn=[...(r.warn||[]),`${rm} ცვლა მოიხსნა — თანამშრომელმა მონიშნა „არ შემიძლია“`]}return r}}

/* ===================== V4.17: shift checklist — opening / closing tasks the on-shift employee ticks off ===================== */
['chktpl','chkdone'].forEach(c=>{if(!COLS.includes(c)){COLS.push(c);col[c]=[]}});
async function seedChecklist(){if(!isAdmin()||settings().chkSeeded||col.chktpl.length)return;
  const open=['სალაროს გახსნა და ნაშთის შემოწმება','სავაჭრო დარბაზის მომზადება','განათების/ტექნიკის ჩართვა'];
  const close=['სალაროს დახურვა და ინკასაცია','ტექნიკის/განათების გამორთვა','სიგნალიზაცია და კარის დაკეტვა'];
  let o=0;for(const t of open)await dbSet('chktpl','ct_o_'+(o++),{phase:'open',text:t,unitId:'',order:o});
  o=0;for(const t of close)await dbSet('chktpl','ct_c_'+(o++),{phase:'close',text:t,unitId:'',order:o});
  await dbSet('settings','main',{...settings(),chkSeeded:true})}
{const _r=render;render=function(){_r();if(S.ready&&S.emp&&isAdmin()&&!S._chkSeed){S._chkSeed=1;setTimeout(()=>seedChecklist(),1400)}}}
function chkTpls(phase,unitId){return col.chktpl.filter(t=>t.phase===phase&&(!t.unitId||t.unitId===unitId)).sort((a,b)=>(a.order||0)-(b.order||0))}
const cdId=(e,d,t)=>'cd_'+e+'_'+d+'_'+t;
function chkDone(e,d,t){return col.chkdone.some(x=>x.id===cdId(e,d,t))}
async function toggleChk(tid){const e=S.emp.id,d=todayISO(),id=cdId(e,d,tid);if(chkDone(e,d,tid))await dbDel('chkdone',id);else await dbSet('chkdone',id,{employeeId:e,date:d,tplId:tid,at:new Date().toISOString()})}
async function addChkTpl(){const ph=val('ck_p'),t=val('ck_t').trim(),u=val('ck_u');if(!t){toast('დაწერე დავალება');return}await dbSet('chktpl','ct_'+Date.now().toString(36),{phase:ph,text:t,unitId:u,order:col.chktpl.length+1});closeModal();toast('დაემატა')}
function chkTplModal(){const units=[['','ყველა ობიექტი'],...col.units.filter(u=>u.type==='branch').map(u=>[u.id,u.name])];
  openModal(`<h2>ახალი დავალება</h2><div class="form">${field('ეტაპი',sel('ck_p',[['open','გახსნა'],['close','დახურვა']],'open'))}${field('ობიექტი',sel('ck_u',units,''))}${field('დავალება',inp('ck_t',''),'full')}</div><div class="row" style="margin-top:12px"><button class="btn primary" onclick="addChkTpl()">დამატება</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`)}
async function delChkTpl(id){askYes('დავალების წაშლა?',async()=>{await dbDel('chktpl',id);toast('წაშლილია')})}
function checklistView(){const mgr=isMgr();const unit=S.emp.unitId;const td=todayISO();
  const block=(phase,title,ic)=>{const ts=chkTpls(phase,unit);if(!ts.length&&!mgr)return '';
    return `<div class="card"><div class="row spread"><h2>${ic} ${title}</h2>${mgr?`<button class="btn sm" onclick="chkTplModal()">+ დავალება</button>`:''}</div>
    <div class="chk-list">${ts.map(t=>{const done=chkDone(S.emp.id,td,t.id);return `<label class="chk-i ${done?'done':''}"><input type="checkbox" ${done?'checked':''} onchange="toggleChk('${t.id}').then(render)"><span>${esc(t.text)}</span>${t.unitId?`<span class="pill n small">${esc(unitName(t.unitId))}</span>`:''}${mgr?`<button class="btn sm danger chk-x" onclick="event.preventDefault();delChkTpl('${t.id}')">✕</button>`:''}</label>`}).join('')||'<div class="small muted">დავალება არ არის</div>'}</div></div>`};
  return `<div class="page-head"><h1>გახსნა / დახურვა</h1></div><div class="help">ცვლის დასაწყისში და ბოლოს შესასრულებელი დავალებები. მონიშვნა ინახება დღის მიხედვით.</div>
  ${block('open','გახსნის დავალებები','🔓')}${block('close','დახურვის დავალებები','🔒')}`}
V3MAP.checklist=()=>checklistView();
{const _s=V3SUB.work;V3SUB.work=()=>{const t=_s();t.push(['checklist','გახსნა/დახურვა',()=>true]);return t}}

window.addEventListener('DOMContentLoaded',async()=>{
  try{S.lastUser=localStorage.getItem('ghr-name')||''}catch(_){}
  try{
    if(window.preparePrivateWorkspace)await window.preparePrivateWorkspace();
    await initDb();
  }catch(error){
    const panel=document.querySelector('#app');
    panel.textContent=error.name==='QuotaExceededError'?'პირადი სივრცე მოწყობილობაზე ვერ შეინახა.':'პირადი სივრცე ვერ ჩაიტვირთა. შეამოწმე კავშირი და ხელახლა გახსენი გვერდი.';
    const retry=document.createElement('a');retry.className='btn primary';retry.style.margin='12px';
    if(location.pathname==='/hr/training'){
      panel.textContent='სამუშაო სივრცე ვერ ჩაიტვირთა. შეამოწმე კავშირი და სცადე ხელახლა.';
      retry.href='/hr/training';retry.textContent='ხელახლა ცდა';
      const back=document.createElement('button');back.className='btn';back.textContent='შესვლაზე დაბრუნება';
      back.onclick=()=>{window.HRTrialSession.signOut(window.HRTrialSession.current()?.token)};panel.append(retry,back);
    }else{retry.href=location.pathname==='/hr/director-demo'?'/hr/director-demo'+location.hash:'/hr/director';retry.target='_top';retry.textContent='დირექტორის სივრცის გახსნა';panel.appendChild(retry)}
  }
},{once:true});
