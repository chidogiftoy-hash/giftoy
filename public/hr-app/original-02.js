
/* ===================== MODULE A: extended employee card, import, calendar, directory, decret/trip/absence, lateness, org tree, reports, SMS ===================== */
['sms','templates','gendocs','payroll','rs'].forEach(c=>{if(!COLS.includes(c)){COLS.push(c);col[c]=[]}});
Object.assign(APP_TYPES,{decret:{l:'დეკრეტული შვებულება',cal:true},absence:{l:'გაცდენა',cal:true}});
const GENDERS={m:'მამრობითი',f:'მდედრობითი'};
const TAX={standard:'სტანდარტული (20%)',none:'გადასახადისგან გათავისუფლებული'};
Object.assign(ICONS,{directory:I('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/><path d="M19 3h2v4"/>'),calendar:ICONS.schedules,decret:I('<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/>'),trips:I('<path d="M3 11l19-9-9 19-2-8z"/>'),absence:I('<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/>'),lateness:I('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>'),orgtree:I('<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="15" width="6" height="5" rx="1"/><rect x="16" y="15" width="6" height="5" rx="1"/><path d="M12 7v4M5 15v-4h14v4"/>'),sms:I('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),import:I('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>')});
EXTRA_NAV.people.push(['directory','ცნობარი'],['calendar','კალენდარი'],['orgtree','ორგანიზაციული ხე',0,isAdmin]);
EXTRA_NAV.time.push(['decret','დეკრეტი',0,isMgr],['trips','მივლინება'],['absence','გაცდენა',0,isMgr],['lateness','დაგვიანებები']);
EXTRA_NAV.admin.push(['sms','SMS მართვა',0,()=>canManage()],['import','მონაცემების იმპორტი',0,isAdmin]);

/* --- extended employee card --- */
const _empModal=empModal;
empModal=function(id){_empModal(id);const e=id?empOf(id):{};const f=document.querySelector('.modal .form');if(!f)return;
  const extra=document.createElement('div');extra.className='full';extra.innerHTML=`<h3 style="margin:6px 0">დამატებითი მონაცემები</h3><div class="form">
  ${field('სქესი',sel('x1',[['',''],['m','მამრობითი'],['f','მდედრობითი']],e.gender||''))}${field('მოქალაქეობა',inp('x2',e.citizenship||'საქართველო'))}
  ${field('მისამართი',inp('x3',e.address||''),'full')}${field('ტაბელის ნომერი',inp('x4',e.tabelNo||''))}${field('ბარათის ნომერი (აღრიცხვა)',inp('x5',e.cardNo||''))}
  ${field('დამატებითი ხელმძღვანელი',sel('x6',[['','—'],...activeEmps().filter(x=>x.id!==id).map(x=>[x.id,empName(x)])],e.manager2||''))}${field('საგადასახადო ტიპი',sel('x7',Object.entries(TAX),e.taxType||'standard'))}
  <label class="row" style="font-weight:400"><input type="checkbox" id="x8" class="check" ${e.pensionPayer!==false?'checked':''}> საპენსიო სქემის მონაწილე (2%+2%)</label>
  ${field('ანაზღაურების ტიპი',sel('x9',[['fixed','ფიქსირებული'],['hourly','საათობრივი']],e.payType||'fixed'))}${field('საათობრივი ტარიფი (₾)',inp('x10',e.hourlyRate||'','number','step="0.01"'))}</div>`;
  const anchor=[...f.children].find(c=>c.querySelector&&c.querySelector('#f15'));(anchor||f.lastElementChild).after(extra)};
const _saveEmp=saveEmp;
saveEmp=async function(id){const extra={gender:val('x1'),citizenship:val('x2'),address:val('x3'),tabelNo:val('x4'),cardNo:val('x5'),manager2:val('x6')||null,taxType:val('x7'),pensionPayer:!!val('x8'),payType:val('x9'),hourlyRate:+val('x10')||0};S._extra=extra;await _saveEmp(id)};
const _dbSet=dbSet;
dbSet=async function(c,id,data){if(c==='employees'&&S._extra){data={...data,...S._extra};S._extra=null}return _dbSet(c,id,data)};
const _employeeView=employeeView;
employeeView=function(){let h=_employeeView();const e=empOf(S.param);if(!e)return h;
  const extra=`<dt>სქესი</dt><dd>${GENDERS[e.gender]||'—'}</dd><dt>მოქალაქეობა</dt><dd>${esc(e.citizenship||'—')}</dd><dt>მისამართი</dt><dd>${esc(e.address||'—')}</dd><dt>ტაბელის №</dt><dd class="num">${esc(e.tabelNo||'—')}</dd><dt>ბარათის №</dt><dd class="num">${esc(e.cardNo||'—')}</dd><dt>დამატ. ხელმძღვანელი</dt><dd>${esc(empName(empOf(e.manager2)))}</dd><dt>გადასახადი</dt><dd>${TAX[e.taxType]||TAX.standard}${e.pensionPayer===false?' · საპენსიოს გარეშე':' · საპენსიო 2%'}</dd>`;
  return h.replace('<dt>ატრიბუტები</dt>',extra+'<dt>ატრიბუტები</dt>')};

/* --- directory --- */
const initials=e=>((e.firstName||'')[0]||'')+((e.lastName||'')[0]||'');
const avatar=(e,sz=40)=>`<div style="width:${sz}px;height:${sz}px;border-radius:50%;background:var(--accent-soft);color:var(--accent);display:grid;place-items:center;font-weight:600;flex:0 0 ${sz}px">${esc(initials(e))}</div>`;
EXTRA_VIEWS.directory=function(){const q=(S.dq||'').toLowerCase();const u=S.dirUnit||'';
  const list=col.employees.filter(e=>['active','decret'].includes(e.status)).filter(e=>(!u||e.unitId===u)&&(!q||(empName(e)+posName(e.positionId)+unitName(e.unitId)+(e.phone||'')).toLowerCase().includes(q))).sort((a,b)=>empName(a).localeCompare(empName(b)));
  return `<div class="page-head"><h1>ცნობარი <span class="muted">${list.length}</span></h1></div><div class="row" style="margin-bottom:12px"><input id="dq" placeholder="ძიება" value="${esc(S.dq||'')}" oninput="S.dq=this.value;renderKeep('dq')" style="max-width:280px">${sel('du',[['','ყველა ობიექტი'],...col.units.filter(x=>x.type!=='org').map(x=>[x.id,x.name])],u,'onchange="S.dirUnit=this.value;render()" style="max-width:260px"')}</div>
  <div class="grid c3">${list.map(e=>`<div class="card ${e.status==='decret'?'pale':''}" style="display:flex;gap:12px;align-items:center;padding:12px;cursor:pointer" onclick="${e.status==='decret'?`decretInfo('${e.id}')`:isMgr()?`go('employee','${e.id}')`:''}">${avatar(e)}<div style="min-width:0"><strong>${esc(empName(e))}</strong>${e.status==='decret'?' <span class="pill bad">დეკრეტი</span>':''}<div class="small muted">${esc(posName(e.positionId))}</div><div class="small muted">${esc(unitName(e.unitId))}</div>${e.phone?`<div class="small num">📞 ${esc(e.phone)}</div>`:''}${e.email?`<div class="small">${esc(e.email)}</div>`:''}</div></div>`).join('')||'<div class="card empty">ვერ მოიძებნა</div>'}</div>`};

/* --- calendar --- */
EXTRA_VIEWS.calendar=function(){const m=S.month;const [y,mo]=m.split('-');const dim=new Date(+y,+mo,0).getDate();const first=dow(m+'-01');const off=(first+6)%7;
  const scope=isAdmin()?activeEmps():isMgr()?myTeam():activeEmps().filter(e=>e.unitId===S.emp.unitId);const u=S.calUnit||'';const tf=S.calType||'';
  const emps=scope.filter(e=>!u||e.unitId===u);const ids=new Set(emps.map(e=>e.id));
  const apps=col.applications.filter(a=>a.status==='approved'&&!APP_TYPES[a.type].hours&&ids.has(a.employeeId)&&(!tf||a.type===tf)&&a.from<=m+'-'+pad(dim)&&a.to>=m+'-01');
  const colors={paid:'var(--info)',unpaid:'var(--warn)',sick:'var(--bad)',decret:'#a05fb5',trip:'var(--ok)',admin:'var(--info)',alt:'var(--info)',absence:'var(--bad)'};
  let cells='';for(let i=0;i<off;i++)cells+='<div class="cal-cell muted"></div>';
  for(let d=1;d<=dim;d++){const ds=m+'-'+pad(d);const day=apps.filter(a=>a.from<=ds&&a.to>=ds);cells+=`<div class="cal-cell ${isWorkDay(ds)?'':'off'} ${ds===todayISO()?'today':''}"><div class="cal-d">${d}${isHoliday(ds)?' ★':''}</div>${day.slice(0,4).map(a=>`<div class="cal-ev" style="border-left:3px solid ${colors[a.type]||'var(--muted)'}" title="${esc(APP_TYPES[a.type].l)}" onclick="appModal('${a.id}')">${esc(empName(empOf(a.employeeId)))}</div>`).join('')}${day.length>4?`<div class="small muted">+${day.length-4}</div>`:''}</div>`}
  return `<style>.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.cal-h{font-size:11px;color:var(--muted);text-align:center;padding:4px}.cal-cell{min-height:72px;background:var(--surface);border:1px solid var(--line);border-radius:6px;padding:4px;min-width:0}.cal-cell.off{background:var(--surface2)}.cal-cell.today{border-color:var(--accent)}.cal-d{font-size:12px;font-weight:600;margin-bottom:2px}.cal-ev{font-size:11px;padding:1px 4px;margin:1px 0;background:var(--surface2);border-radius:3px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}@media(max-width:700px){.cal{grid-template-columns:repeat(7,1fr);gap:2px}.cal-cell{min-height:48px;padding:2px}.cal-ev{font-size:9px;padding:0 2px}}</style>
  <div class="page-head"><h1>კალენდარი</h1></div><div class="row" style="margin-bottom:12px"><button class="btn sm" onclick="S.month='${addMonths(m+'-01',-1).slice(0,7)}';render()">‹</button><strong>${MONTHS[+mo-1]} ${y}</strong><button class="btn sm" onclick="S.month='${addMonths(m+'-01',1).slice(0,7)}';render()">›</button>
  ${sel('cu',[['','ყველა ობიექტი'],...col.units.filter(x=>x.type!=='org').map(x=>[x.id,x.name])],u,'onchange="S.calUnit=this.value;render()" style="max-width:220px"')}${sel('ct',[['','ყველა ტიპი'],...Object.entries(APP_TYPES).filter(([k,v])=>!v.hours).map(([k,v])=>[k,v.l])],tf,'onchange="S.calType=this.value;render()" style="max-width:220px"')}</div>
  <div class="cal">${['ორშ','სამ','ოთხ','ხუთ','პარ','შაბ','კვი'].map(d=>`<div class="cal-h">${d}</div>`).join('')}${cells}</div>
  <div class="help">ფერი: ლურჯი შვებულება · ყვითელი უხელფასო · წითელი ბიულეტენი/გაცდენა · იისფერი დეკრეტი · მწვანე მივლინება</div>`};

/* --- separate application registers: decret, trips, absence --- */
function appRegister(type,title,canAdd){const T=APP_TYPES[type];const scope=isAdmin()?null:isMgr()?new Set(myTeam().map(e=>e.id).concat(S.emp.id)):new Set([S.emp.id]);
  const list=col.applications.filter(a=>a.type===type&&(!scope||scope.has(a.employeeId))).sort((a,b)=>b.from.localeCompare(a.from));
  return `<div class="page-head"><h1>${title}</h1><div class="actions">${canAdd?`<button class="btn primary" onclick="regModal('${type}')">+ რეგისტრაცია</button>`:''}<button class="btn" onclick="exportCsv('${type}')">Excel</button></div></div>
  ${type==='decret'?'<div class="alert info">კოდექსი: სულ 730 კალენდარული დღე, აქედან ანაზღაურებადი 183 (გართულებული მშობიარობა/ტყუპი — 200), ანაზღაურება სახელმწიფო ბიუჯეტიდან.</div>':''}
  ${table(['თანამშრომელი','ობიექტი','დასაწყისი','დასასრული','#დღე','სტატუსი','კომენტარი'],list.map(a=>{const e=empOf(a.employeeId);return `<tr class="click" onclick="appModal('${a.id}')"><td><strong>${esc(empName(e))}</strong></td><td>${esc(unitName(e&&e.unitId))}</td><td class="num">${fmt(a.from)}</td><td class="num">${fmt(a.to)}</td><td class="r num">${a.days}${type==='decret'&&a.days>183?' <span class="pill warn">>183</span>':''}</td><td>${pill(a.status,a)}</td><td class="small">${esc(a.reason||'')}</td></tr>`}))}`}
EXTRA_VIEWS.decret=()=>appRegister('decret','დეკრეტული შვებულებები',isMgr());
EXTRA_VIEWS.trips=()=>appRegister('trip','მივლინებები',true);
EXTRA_VIEWS.absence=()=>appRegister('absence','გაცდენები',isMgr());
function regModal(type){const T=APP_TYPES[type];if(!T)return;const who=isMgr()?myTeam():[S.emp];
  openModal(`<h2>${T.l} — რეგისტრაცია</h2><div class="form">${isMgr()?field('თანამშრომელი',sel('rg0',who.map(e=>[e.id,empName(e)]),who[0]&&who[0].id),'full'):''}${field('დასაწყისი',inp('rg1',todayISO(),'date'))}${field('დასასრული (ჩათვლით)',inp('rg2',type==='decret'?addDays(todayISO(),182):todayISO(),'date'))}${type==='decret'?field('ტიპი',sel('rg4',[['paid','ანაზღაურებადი (183/200 დღე)'],['unpaid','უხელფასო']],'paid')):''}${field('კომენტარი','<textarea id="rg3"></textarea>','full')}</div><div class="row" style="margin-top:12px"><button class="btn primary" onclick="regSave('${type}')">შენახვა</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`)}
async function regSave(type){const T=APP_TYPES[type];const eid=isMgr()?val('rg0'):S.emp.id;const e=empOf(eid);const from=val('rg1'),to=val('rg2');const days=appDays(type,from,to);if(days<=0){toast('თარიღები');return}
  const a={id:uid(),type,employeeId:eid,from,to,days,reason:(type==='decret'?(val('rg4')==='paid'?'ანაზღაურებადი. ':'უხელფასო. '):'')+val('rg3'),status:isMgr()?'approved':'pending',createdAt:new Date().toISOString(),approverId:e.managerId||null,byId:S.emp.id,comments:[],history:[H(isMgr()?'რეგისტრაცია და დადასტურება':'შეიქმნა')],decidedAt:isMgr()?new Date().toISOString():null,decidedBy:isMgr()?S.emp.id:null,decretType:type==='decret'?val('rg4'):undefined};
  if(type==='decret'&&a.decretType==='paid'&&days>200)a.reason+=' (ყურადღება: ანაზღაურებადი მაქს. 183/200 დღე)';
  await dbSet('applications',a.id,a);if(eid!==S.emp.id)await notify(eid,`${T.l} ${fmt(from)}–${fmt(to)} დარეგისტრირდა`,'info');await audit('app.register',`${T.l} ${empName(e)} ${from}`);closeModal();toast('დარეგისტრირდა')}

/* --- lateness comments --- */
function lateMin(att){
  if(!att?.in)return 0;
  if(Number.isFinite(att.lateMin))return Math.max(0,att.lateMin);
  const interval=HRWorktime.span(att.date,todayShift(att.employeeId,att.date));
  const arrived=HRWorktime.instant(att.inReal||att.in);
  return interval&&Number.isFinite(arrived)?Math.max(0,Math.floor((arrived-interval[0])/60000)):0;
}
EXTRA_VIEWS.lateness=function(){const scope=isAdmin()?null:isMgr()?new Set(myTeam().map(e=>e.id).concat(S.emp.id)):new Set([S.emp.id]);const m=S.month;
  const list=col.attendance.filter(a=>a.date.startsWith(m)&&(!scope||scope.has(a.employeeId))).map(a=>({a,late:lateMin(a)})).filter(x=>x.late>0).sort((x,y)=>y.a.date.localeCompare(x.a.date));
  return `<div class="page-head"><h1>დაგვიანებები</h1><div class="actions"><input type="month" value="${m}" onchange="S.month=this.value;render()" style="width:auto"><button class="btn" onclick="exportCsv('lateness')">Excel</button></div></div>
  ${table(['თარიღი','თანამშრომელი','#წუთი','მიზეზი (თანამშრომელი)','გადაწყვეტილება'],list.map(({a,late})=>{const mine=a.employeeId===S.emp.id;return `<tr><td class="num">${fmt(a.date)} ${hhmm(a.in)}</td><td>${esc(empName(empOf(a.employeeId)))}</td><td class="r num">${late}</td><td>${a.comment?esc(a.comment):mine?`<div class="row"><input id="lc_${a.id}" placeholder="ახსნა…" style="max-width:220px"><button class="btn sm" onclick="lateComment('${a.id}')">გაგზავნა</button></div>`:'<span class="muted">—</span>'}</td><td>${a.excused===true?'<span class="pill ok">საპატიო</span>':a.excused===false?'<span class="pill bad">არასაპატიო</span>':isMgr()&&!mine?`<div class="actions"><button class="btn sm" onclick="lateDecide('${a.id}',true)">საპატიო</button><button class="btn sm" onclick="lateDecide('${a.id}',false)">არასაპატიო</button></div>`:'<span class="pill warn">განსახილველი</span>'}</td></tr>`}))}`};
async function lateComment(id){const a=byId('attendance',id);const t=(val('lc_'+id)||'').trim();if(!t)return;await dbSet('attendance',id,{...a,comment:t});if(S.emp.managerId)await notifyM(S.emp.managerId,`${empName(S.emp)} დაგვიანების ახსნა ${fmt(a.date)}: ${t}`,'info');toast('გაიგზავნა')}
async function lateDecide(id,ok){const a=byId('attendance',id);await dbSet('attendance',id,{...a,excused:ok,excusedBy:S.emp.id});await notify(a.employeeId,`დაგვიანება ${fmt(a.date)}: ${ok?'საპატიო':'არასაპატიო'}`,ok?'ok':'bad');await audit('late.'+(ok?'excused':'unexcused'),`${empName(empOf(a.employeeId))} ${a.date}`)}

/* --- org tree --- */
EXTRA_VIEWS.orgtree=function(){const units=col.units;const kids=u=>units.filter(x=>x.parentId===u.id);const roots=units.filter(u=>u.type==='org'||!u.parentId&&u.type!=='org');
  const node=u=>{const ps=col.positions.filter(p=>p.unitId===u.id);return `<li><div class="ot-u">${esc(u.name)} <span class="muted small">${activeEmps().filter(e=>e.unitId===u.id).length}</span></div><ul>${ps.map(p=>`<li><div class="ot-p">${esc(p.name)} <span class="muted small">${activeEmps().filter(e=>e.positionId===p.id).length}/${p.count}</span></div><ul>${activeEmps().filter(e=>e.positionId===p.id).map(e=>`<li class="ot-e" onclick="go('employee','${e.id}')">${avatar(e,24)} ${esc(empName(e))}</li>`).join('')}</ul></li>`).join('')}${kids(u).map(node).join('')}</ul></li>`};
  const org=units.find(u=>u.type==='org');const others=units.filter(u=>u.type!=='org');
  return `<style>.ot ul{list-style:none;margin:0;padding-left:18px;border-left:1px dashed var(--line)}.ot>ul{padding-left:0;border:0}.ot li{margin:4px 0}.ot-u{font-weight:600;padding:4px 8px;background:var(--accent-soft);color:var(--accent);border-radius:6px;display:inline-block}.ot-p{font-weight:500;padding:2px 6px;display:inline-block}.ot-e{display:flex;gap:6px;align-items:center;cursor:pointer;padding:2px 6px;border-radius:6px}.ot-e:hover{background:var(--surface2)}</style>
  <div class="page-head"><h1>ორგანიზაციული ხე</h1></div><div class="card ot"><ul><li><div class="ot-u">${esc(coName())}</div><ul>${others.map(node).join('')}</ul></li></ul></div>`};

/* --- extra reports --- */
const _reportsView=reportsView;
reportsView=function(){const t=S.tab.rep||'att';const base=['att','limits','head','audit'];if(base.includes(t))return _reportsView();
  if(t==='late'||t==='absreg'||t==='decret'){const inner=(t==='late'?EXTRA_VIEWS.lateness():t==='absreg'?EXTRA_VIEWS.absence():EXTRA_VIEWS.decret());const body=inner.replace(/^[\s\S]*?<\/div>\s*<\/div>/,'');return `<div class="page-head"><h1>რეპორტები</h1></div>${repTabs(t)}${body}`;}
  if(t==='lvplan')return `<div class="page-head"><h1>რეპორტები</h1></div>${repTabs(t)}${lvcalView()}`;
  const m=S.month;let body='';const emps=activeEmps();
  const monthAtt=col.attendance.filter(a=>a.date.startsWith(m));
  if(t==='late')body=table(['თარიღი','თანამშრომელი','ობიექტი','#წუთი','მიზეზი','სტატუსი'],monthAtt.map(a=>({a,l:lateMin(a)})).filter(x=>x.l>0).sort((x,y)=>y.l-x.l).map(({a,l})=>`<tr><td class="num">${fmt(a.date)}</td><td>${esc(empName(empOf(a.employeeId)))}</td><td>${esc(unitName(a.unitId))}</td><td class="r num">${l}</td><td>${esc(a.comment||'')}</td><td>${a.excused===true?'საპატიო':a.excused===false?'არასაპატიო':'—'}</td></tr>`));
  if(t==='outs')body=table(['თანამშრომელი','ბოლო შესვლა','ბოლო გასვლა','დღე'],emps.map(e=>{const last=col.attendance.filter(a=>a.employeeId===e.id).sort((a,b)=>b.date.localeCompare(a.date))[0];return `<tr><td>${esc(empName(e))}</td><td class="num">${last?fmt(last.date)+' '+hhmm(last.in):'—'}</td><td class="num">${last&&last.out?hhmm(last.out):'—'}</td><td class="num">${last?daysBetween(last.date,todayISO())+' დღის წინ':''}</td></tr>`}));
  if(t==='after')body=table(['თარიღი','თანამშრომელი','ცვლის დასასრული','ფაქტ. გასვლა','#წუთი ზევით'],monthAtt.filter(a=>a.out).map(a=>{const sc=todayShift(a.employeeId,a.date);if(!sc)return null;const o=hhmm(a.out);const mm=(new Date('1970-01-01T'+o+':00')-new Date('1970-01-01T'+sc.end+':00'))/60000;return mm>0?`<tr><td class="num">${fmt(a.date)}</td><td>${esc(empName(empOf(a.employeeId)))}</td><td class="num">${sc.end}</td><td class="num">${o}</td><td class="r num">${Math.round(mm)}</td></tr>`:null}).filter(Boolean));
  if(t==='login')body=table(['როდის','ვინ'],col.audit.filter(x=>x.action==='login').sort((a,b)=>b.at.localeCompare(a.at)).slice(0,200).map(h=>`<tr><td class="num">${(fmt(tbDay(h.at))+' · '+hhmm(h.at))}</td><td>${esc(h.byName)}</td></tr>`));
  if(t==='notif')body=table(['როდის','ადრესატი','ტიპი','ტექსტი','წაკითხული'],col.notifications.sort((a,b)=>b.at.localeCompare(a.at)).slice(0,300).map(n=>`<tr><td class="num">${(fmt(tbDay(n.at))+' · '+hhmm(n.at))}</td><td>${esc(empName(empOf(n.employeeId)))}</td><td>${n.type}</td><td>${esc(n.text)}</td><td>${n.read?'კი':'არა'}</td></tr>`));
  if(t==='sms')body=table(['როდის','ადრესატი','ნომერი','ტექსტი','სტატუსი'],col.sms.sort((a,b)=>b.at.localeCompare(a.at)).map(s=>`<tr><td class="num">${(fmt(tbDay(s.at))+' · '+hhmm(s.at))}</td><td>${esc(empName(empOf(s.employeeId)))}</td><td class="num">${esc(s.phone)}</td><td>${esc(s.text)}</td><td>${esc(s.status)}</td></tr>`));
  if(t==='checklist')body=table(['თანამშრომელი','მომხმარებელი','ხელმძღვანელი','გრაფიკი ამ კვირას','ტელეფონი','ობიექტი GPS','ხელფასი'],emps.map(e=>{const u=col.users.find(x=>x.employeeId===e.id);const ws=weekStart(todayISO());const sh=col.shifts.some(s=>s.employeeId===e.id&&s.date>=ws&&s.date<=addDays(ws,6));const un=byId('units',e.unitId);const ok=v=>v?'<span class="pill ok">✓</span>':'<span class="pill bad">✕</span>';return `<tr><td>${esc(empName(e))}</td><td>${ok(u)}</td><td>${ok(e.managerId)}</td><td>${ok(sh)}</td><td>${ok(e.phone)}</td><td>${ok(un&&un.lat)}</td><td>${ok(empSalary(e))}</td></tr>`}));
  if(t==='ops')body=table(['როდის','ვინ','ოპერაცია','დეტალი'],col.audit.filter(x=>/^emp\./.test(x.action)).sort((a,b)=>b.at.localeCompare(a.at)).map(h=>`<tr><td class="num">${(fmt(tbDay(h.at))+' · '+hhmm(h.at))}</td><td>${esc(h.byName)}</td><td>${{'emp.hire':'დანიშვნა','emp.update':'ცვლილება','emp.terminate':'გათავისუფლება','emp.rehire':'აღდგენა'}[h.action]||h.action}</td><td>${esc(h.detail)}</td></tr>`));
  if(t==='apps'){const tf=S.repType||'';body=`<div class="row" style="margin-bottom:10px">${sel('rt',[['','ყველა ტიპი'],...Object.entries(APP_TYPES).map(([k,v])=>[k,v.l])],tf,'onchange="S.repType=this.value;render()" style="max-width:240px"')}</div>`+table(['თანამშრომელი','ტიპი','პერიოდი','#დღე/სთ','სტატუსი','დამამტკიცებელი','შექმნა'],col.applications.filter(a=>!tf||a.type===tf).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map(a=>`<tr class="click" onclick="appModal('${a.id}')"><td>${esc(empName(empOf(a.employeeId)))}</td><td>${APP_TYPES[a.type].l}</td><td class="num">${fmt(a.from)}${a.to!==a.from?'–'+fmt(a.to):''}</td><td class="r num">${APP_TYPES[a.type].hours?a.hours+' სთ':a.days}</td><td>${pill(a.status,a)}</td><td>${esc(empName(empOf(a.decidedBy)))}</td><td class="num">${a.createdAt.slice(0,10)}</td></tr>`))}
  if(t==='tabel')body=`<div class="row" style="margin-bottom:10px"><input type="month" value="${m}" onchange="S.month=this.value;render()" style="width:auto"></div>`+table(['თანამშრომელი','ობიექტი','#გეგმა','#ფაქტი','#შვებ.','#ბიულ.','#უხელფ.','#ზეგან.'],emps.map(e=>{const r=tsRow(e,m);return `<tr><td>${esc(empName(e))}${timesheetConflictNote(r)}</td><td>${esc(unitName(e.unitId))}</td><td class="r num">${r.sched}</td><td class="r num">${r.worked}</td><td class="r num">${r.leave}</td><td class="r num">${r.sick}</td><td class="r num">${r.unpaid}</td><td class="r num">${r.ot}</td></tr>`}));
  if(t==='bul')body=table(['თანამშრომელი','დასაწყისი','დასასრული','#დღე','სტატუსი'],col.applications.filter(a=>a.type==='sick').sort((a,b)=>b.from.localeCompare(a.from)).map(a=>`<tr><td>${esc(empName(empOf(a.employeeId)))}</td><td class="num">${fmt(a.from)}</td><td class="num">${fmt(a.to)}</td><td class="r num">${a.days}</td><td>${pill(a.status,a)}</td></tr>`));
  if(t==='exempt')body=table(['თანამშრომელი','ობიექტი','შტატი','დანიშვნა','გათავისუფლება','საფუძველი','კომენტარი'],col.employees.filter(e=>e.status==='terminated').map(e=>`<tr class="click" onclick="go('employee','${e.id}')"><td>${esc(empName(e))}</td><td>${esc(unitName(e.unitId))}</td><td>${esc(posName(e.positionId))}</td><td class="num">${fmt(e.hireDate)}</td><td class="num">${fmt(e.terminatedAt)}</td><td>${esc(e.termReason||'')}</td><td class="small">${esc(e.termNote||'')}</td></tr>`));
  return `<div class="page-head"><h1>რეპორტები</h1><button class="btn" onclick="exportCsv('report_${t}')">Excel ექსპორტი</button></div>${repTabs(t)}${body}`};
const REP_TABS=[['att','დასწრება'],['late','დაგვიანებები'],['absreg','გაცდენა'],['lvplan','შვებულების გეგმა'],['decret','დეკრეტი'],['tabel','ნამუშევარი დრო'],['limits','შვებულების ბალანსი'],['head','შტატი ობიექტებით'],['exempt','გათავისუფლებულები'],['checklist','Checklist'],['audit','ლოგი']];
{const _go=go;go=function(v,p){const REPMAP={decret:'decret',lvcal:'lvplan',lvplan:'lvplan',absence:'absreg',absreg:'absreg',lateness:'late'};if(REPMAP[v]){S.tab=S.tab||{};S.tab.rep=REPMAP[v];return _go('reports',p)}return _go(v,p)}}
const repTabs=t=>`<div class="tabs">${REP_TABS.map(x=>`<button class="${t===x[0]?'active':''}" onclick="S.tab.rep='${x[0]}';render()">${x[1]}</button>`).join('')}</div>`;
{const _r=reportsView;reportsView=function(){const t=S.tab.rep||'att';if(['att','limits','head','audit'].includes(t)){let h=_reportsView();return h.replace(/<div class="tabs">[\s\S]*?<\/div>/,repTabs(t))}return _r()}}

/* --- SMS templates & mass messaging --- */
const SMS_EVENTS=[['app.created','ახალი განაცხადი ხელმძღვანელს'],['app.approved','დადასტურება თანამშრომელს'],['app.rejected','უარყოფა თანამშრომელს'],['late','დაგვიანება ხელმძღვანელს'],['doc.new','ახალი დოკუმენტი'],['birthday','დაბადების დღე'],['password','პაროლის გაგზავნა']];
EXTRA_VIEWS.sms=function(){const s=settings();const tpl=s.smsTemplates||{};const t=S.tab.sms||'send';
  return `<div class="page-head"><h1>SMS და შეტყობინებები</h1></div><div class="tabs">${[['send','მასობრივი გაგზავნა'],['tpl','შაბლონები'],['log','გაგზავნილი']].map(x=>`<button class="${t===x[0]?'active':''}" onclick="S.tab.sms='${x[0]}';render()">${x[1]}</button>`).join('')}</div>
  ${t==='send'?`<div class="card"><div class="form">${field('ვის',sel('ms1',[['all','ყველა თანამშრომელს'],...col.units.filter(u=>u.type!=='org').map(u=>['u:'+u.id,u.name]),...activeEmps().map(e=>['e:'+e.id,empName(e)])],'all'))}${field('არხი',sel('ms2',[['both','SMS + შიდა შეტყობინება'],['internal','მხოლოდ შიდა'],['sms','მხოლოდ SMS']],'both'))}${field('ტექსტი','<textarea id="ms3" maxlength="300"></textarea>','full')}</div><div class="help">SMS გასაგზავნად საჭიროა SMS პროვაიდერი (Magti/Geocell/smsoffice.ge). ამ ვერსიაში SMS ლოგში ინახება სტატუსით „რიგში“, შიდა შეტყობინება რეალურად მიდის.</div><button class="btn primary" style="margin-top:12px" onclick="sendMass()">გაგზავნა</button></div>`:''}
  ${t==='tpl'?`<div class="card"><p class="small muted">ცვლადები: {სახელი} {გვარი} {ტიპი} {თარიღი} {კომპანია}</p>${SMS_EVENTS.map(([k,l])=>{const v=tpl[k]||{};return `<div class="form" style="margin-top:10px;border-top:1px solid var(--line);padding-top:10px"><div class="full"><strong>${l}</strong></div>${field('ტექსტი',`<textarea id="t_${k}" style="min-height:56px">${esc(v.text||'')}</textarea>`,'full')}<label class="row small"><input type="checkbox" class="check" id="i_${k}" ${v.internal!==false?'checked':''}> შიდა</label><label class="row small"><input type="checkbox" class="check" id="s_${k}" ${v.sms?'checked':''}> SMS</label><label class="row small"><input type="checkbox" class="check" id="e_${k}" ${v.email?'checked':''}> ელ.ფოსტა</label></div>`}).join('')}<button class="btn primary" style="margin-top:12px" onclick="saveTpl()">შენახვა</button></div>`:''}
  ${t==='log'?table(['როდის','ადრესატი','ნომერი','ტექსტი','სტატუსი'],col.sms.sort((a,b)=>b.at.localeCompare(a.at)).map(x=>`<tr><td class="num">${(fmt(tbDay(x.at))+' · '+hhmm(x.at))}</td><td>${esc(empName(empOf(x.employeeId)))}</td><td class="num">${esc(x.phone)}</td><td>${esc(x.text)}</td><td>${esc(x.status)}</td></tr>`)):''}`};
async function saveTpl(){const s={...settings()};s.smsTemplates={};SMS_EVENTS.forEach(([k])=>{s.smsTemplates[k]={text:val('t_'+k),internal:!!val('i_'+k),sms:!!val('s_'+k),email:!!val('e_'+k)}});await dbSet('settings','main',s);toast('შენახულია')}
async function sendMass(){const to=val('ms1'),ch=val('ms2'),text=(val('ms3')||'').trim();if(!text){toast('ტექსტი');return}let list=activeEmps();if(to.startsWith('u:'))list=list.filter(e=>e.unitId===to.slice(2));if(to.startsWith('e:'))list=list.filter(e=>e.id===to.slice(2));toast('ვაგზავნი…');
  for(const e of list){if(ch!=='sms')await notify(e.id,text,'info');if(ch!=='internal')await dbSet('sms',uid(),{employeeId:e.id,phone:e.phone||'',text,at:new Date().toISOString(),status:e.phone?'რიგში (პროვაიდერი არ არის)':'ნომერი არ არის',by:S.emp.id})}
  await audit('sms.mass',`${list.length} ადრესატი: ${text.slice(0,60)}`);toast(`გაიგზავნა ${list.length} ადრესატს`)}

/* --- import --- */
EXTRA_VIEWS.import=function(){return `<div class="page-head"><h1>მონაცემების იმპორტი</h1></div><div class="card"><h2>თანამშრომლების იმპორტი Excel-იდან</h2><p class="small muted">Excel-ში მონიშნე ცხრილი (სათაურით) და ჩასვი ქვემოთ, ან ატვირთე CSV. სვეტები: <code>სახელი; გვარი; პირადი ნომერი; ტელეფონი; ობიექტის კოდი; თანამდებობა; დანიშვნის თარიღი (YYYY-MM-DD); ხელფასი; განაკვეთი</code></p>
  <div class="row" style="margin:8px 0"><button class="btn sm" onclick="copyImportHeader()">სათაურის კოპირება</button><input type="file" id="impf" accept=".csv,.txt,.tsv" onchange="readImportFile(this)" oncancel="cancelImportFile(this)" style="width:auto"></div>
  <textarea id="imp" oninput="importTextChanged(this)" style="min-height:160px;font-family:monospace" placeholder="სახელი	გვარი	პირადი ნომერი	ტელეფონი	ობიექტის კოდი	თანამდებობა	დანიშვნა	ხელფასი	განაკვეთი"></textarea>
  <div class="row" style="margin-top:10px"><button class="btn" onclick="previewImport()">შემოწმება</button><button class="btn primary" onclick="doImport()" id="impgo" disabled>იმპორტი</button></div><div id="imp-out" role="status" aria-live="polite" style="margin-top:12px"></div></div>`};
async function copyImportHeader(){try{await navigator.clipboard.writeText('სახელი\tგვარი\tპირადი ნომერი\tტელეფონი\tობიექტის კოდი\tთანამდებობა\tდანიშვნა\tხელფასი\tგანაკვეთი');toast('დაკოპირდა')}catch(e){toast('ვერ დაკოპირდა')}}
function readImportFile(inp){const f=inp.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{document.getElementById('imp').value=r.result;previewImport()};r.readAsText(f)}
function parseImport(){const raw=(val('imp')||'').trim();if(!raw)return[];const sep=raw.includes('\t')?'\t':raw.includes(';')?';':',';const lines=raw.split(/\r?\n/).filter(l=>l.trim());const rows=lines.map(l=>l.split(sep).map(c=>c.trim().replace(/^"|"$/g,'')));if(rows[0]&&/სახელი|name/i.test(rows[0][0]))rows.shift();
  return rows.map((c,i)=>{const [fn,ln,pid,phone,code,pos,hire,sal,rate]=c;const u=col.units.find(x=>x.code&&x.code.toLowerCase()===(code||'').toLowerCase())||col.units.find(x=>x.name.toLowerCase().includes((code||'').toLowerCase())&&code);let p=u?col.positions.find(x=>x.unitId===u.id&&x.name.toLowerCase()===(pos||'').toLowerCase()):null;const errs=[];if(!fn||!ln)errs.push('სახელი/გვარი');if(pid&&!/^\d{11}$/.test(pid))errs.push('პ/ნ 11 ციფრი');if(!u)errs.push('ობიექტი ვერ მოიძებნა');if(u&&!p&&!pos)errs.push('თანამდებობა');if(hire&&!/^\d{4}-\d\d-\d\d$/.test(hire))errs.push('თარიღი YYYY-MM-DD');if(col.employees.some(e=>pid&&e.pid===pid))errs.push('პ/ნ უკვე არსებობს');return {i:i+1,fn,ln,pid,phone,u,p,pos,hire:hire||todayISO(),sal:+sal||0,rate:+rate||40,errs}})}
function previewImport(){const rows=parseImport();const out=document.getElementById('imp-out');const bad=rows.filter(r=>r.errs.length).length;out.innerHTML=table(['#','სახელი','ობიექტი','თანამდებობა','დანიშვნა','ხელფასი','შეცდომა'],rows.map(r=>`<tr><td class="num">${r.i}</td><td>${esc(r.fn+' '+r.ln)}<div class="small muted num">${esc(r.pid||'')}</div></td><td>${r.u?esc(r.u.name):'<span class="pill bad">?</span>'}</td><td>${r.p?esc(r.p.name):esc(r.pos||'')+' <span class="pill warn">ახალი შტატი</span>'}</td><td class="num">${fmt(r.hire)}</td><td class="r num">${r.sal}</td><td>${r.errs.length?`<span class="pill bad">${r.errs.join(', ')}</span>`:'<span class="pill ok">OK</span>'}</td></tr>`))+`<div class="help">${rows.length} ჩანაწერი, ${bad} შეცდომით. შეცდომიანი გამოტოვდება.</div>`;document.getElementById('impgo').disabled=!rows.some(r=>!r.errs.length)}
async function doImport(){const rows=parseImport().filter(r=>!r.errs.length);let n=0;toast('ვტვირთავ…');for(const r of rows){let p=r.p;if(!p){p={id:uid(),name:r.pos,unitId:r.u.id,count:1,salary:r.sal};await dbSet('positions',p.id,p)}const mgr=activeEmps().find(e=>e.unitId===r.u.id&&col.users.some(u=>u.employeeId===e.id&&u.role!=='employee'));
  await dbSet('employees',uid(),{firstName:r.fn,lastName:r.ln,pid:r.pid||'',phone:r.phone||'',email:'',unitId:r.u.id,positionId:p.id,managerId:mgr?mgr.id:(col.users.find(u=>u.role==='admin')||{}).employeeId||null,hireDate:r.hire,contractType:'open',contractEnd:'',workRate:r.rate,salary:r.sal,iban:'',attrs:[],status:'active',birthDate:'',probationEnd:addMonths(r.hire,settings().probationMonths)});n++}
  await audit('emp.import',n+' თანამშრომელი');toast(n+' თანამშრომელი დაემატა');go('employees')}


/* ===================== MODULE B: document templates & generation ===================== */
Object.assign(ICONS,{templates:I('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>'),gendocs:I('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 15l2 2 4-4"/>')});
EXTRA_NAV.docs.push(['templates','შაბლონები',0,isAdmin],['gendocs','გენერირებული',0,()=>true]);
const DOC_VARS=[['სახელი','სახელი'],['გვარი','გვარი'],['პირადი_ნომერი','პირადი ნომერი'],['მისამართი','მისამართი'],['დაბადების_თარიღი','დაბადების თარიღი'],['თანამდებობა','თანამდებობა'],['ობიექტი','ობიექტი/განყოფილება'],['ხელფასი','ხელფასი (₾)'],['განაკვეთი','სამუშაო განაკვეთი (სთ/კვირა)'],['დანიშვნის_თარიღი','დანიშვნის თარიღი'],['ხელშეკრულების_ტიპი','ხელშეკრულების ტიპი'],['გამოსაცდელი_ვადა','გამოსაცდელი ვადა (თვე)'],['ხელმძღვანელი','უშუალო ხელმძღვანელი'],['კომპანია','კომპანია'],['დირექტორი','დირექტორი'],['დღევანდელი_თარიღი','დღევანდელი თარიღი'],['ნომერი','დოკუმენტის ნომერი (შეყვანით)'],['თარიღი_დან','პერიოდის დასაწყისი (შეყვანით)'],['თარიღი_მდე','პერიოდის დასასრული (შეყვანით)'],['დღეები','დღეების რაოდენობა (შეყვანით)'],['ტექსტი','დამატებითი ტექსტი (შეყვანით)']];
const FULL_CONTRACT_BODY="{კომპანია} — შრომითი ხელშეკრულება\nდასაქმებული: {სახელი} {გვარი}, პირადი ნომერი: {პირადი_ნომერი}, მისამართი: {მისამართი}\nთანამდებობა: {თანამდებობა}, ობიექტი: {ობიექტი}, დანიშვნის თარიღი: {დანიშვნის_თარიღი}, ხელფასი: {ხელფასი} ლარი\n\nმოლარე კონსულტანტის შრომითი ხელშეკრულება\n\n{კომპანია}\nფორმა განკუთვნილია სრულწლოვანი მოლარე-კონსულტანტის დასაქმებისთვის.\nხელშეკრულება № __________     გაფორმების ადგილი __________     თარიღი __________\nდამსაქმებელი {კომპანია}, საიდენტიფიკაციო კოდი {კომპანიის_კოდი}, მისამართი {კომპანიის_მისამართი}, წარმომადგენელი {დირექტორი}.\nდასაქმებული: სახელი და გვარი ______________________________________________\nპირადი ნომერი _______________________ დაბადების თარიღი ____________________\nსაცხოვრებელი და შეტყობინების მისამართი ______________________________________\nტელეფონი _______________________ ელფოსტა _________________________________\nსაბანკო ანგარიშის ნომერი _________________________________________________\nინდივიდუალური პირობები\nთანამდებობა: მოლარე-კონსულტანტი. უშუალო ხელმძღვანელი/პოზიცია: __________________\nმუშაობის ფაქტობრივი დაწყების თარიღი: ________________________________________\nძირითადი ფილიალი და მისამართი: ____________________________________________\nსხვა შეთანხმებული სამუშაო ადგილები, თუ გამოიყენება: ____________________________\nთვიური დარიცხული ხელფასი: {ხელფასი} ლარი. კანონით დასაკავებელი თანხები: საპენსიო შენატანი 2% — {საპენსიო} ლარი; საშემოსავლო გადასახადი 20% (საპენსიო შენატანის გამოკლებით) — {საშემოსავლო} ლარი. ხელზე მისაღები თანხა: {ხელზე} ლარი.\nხელფასისა და სხვა პირობების ცვლილებები (დასაქმებულის წერილობითი თანხმობით): {ცვლილებები}.\nსამუშაოს დაწყება/დასრულება ან პირველი ცვლების განრიგის ნომერი და თარიღი: __________\nყოველკვირეული დასვენების დღეები ან მათი განსაზღვრის გრაფიკი: _____________________\nდასაქმების რეჟიმი — მონიშნეთ მხოლოდ ერთი და შეავსეთ შესაბამისი თარიღები\n□ ა. ჩვეულებრივი უვადო დასაქმება.\n□ ბ. ჩვეულებრივი ვადიანი დასაქმება 12 თვით: __________-დან __________-ის ჩათვლით. ვადა თარიღებით უნდა შეესაბამებოდეს სრულ 12 თვეს; შევსებისას ერთ წელზე ნაკლები ვადა ამ ვარიანტით არ განისაზღვრება.\n□ გ. წერილობითი გამოსაცდელი დასაქმება 6 თვით: __________-დან __________-ის ჩათვლით. ამ არჩევანისას „ა“ და „ბ“ რეჟიმები არ მოქმედებს; გამოიყენება 2.3–2.5 პუნქტები.\nგამოსაცდელი რეჟიმის არჩევისას: დასაქმებულს ამ დამსაქმებელთან მანამდე გამოსაცდელი შრომითი ხელშეკრულება არ ჰქონია: □ დიახ. დამსაქმებლის მიერ ისტორიის შემოწმება: __________.\nკოლექტიური ხელშეკრულება: □ არ ვრცელდება; □ ვრცელდება — დასახელება/თარიღი __________.\nინდივიდუალური, უფრო ხელსაყრელი ან სხვა შეთანხმებული პირობები: __________________\n________________________________________________________________________\nხელმოწერამდე ყველა არსებითი ველი ივსება, რეჟიმი ერთმნიშვნელოვნად ირჩევა და სამუშაო განრიგი თანამშრომელს გადაეცემა. ცარიელი არასავალდებულო ველი გადაიხაზება. დანართები №1–№5 ხელშეკრულების განუყოფელი ნაწილია. ადმინისტრატორის საბოლოო ინსტრუქცია ხელშეკრულების ნაწილი არ არის.\nდასაქმების საგანი ვადა და სამუშაო დრო\n\nმუხლი 1  საგანი და დოკუმენტების მოქმედება\n1.1. დასაქმებული პირადად, კეთილსინდისიერად და ანაზღაურების სანაცვლოდ ასრულებს მოლარე-კონსულტანტის სამუშაოს ამ ხელშეკრულებითა და დანართი №1-ით განსაზღვრულ ფარგლებში; დამსაქმებელი უზრუნველყოფს სამუშაოს ორგანიზებას და შესაბამის პირობებს.\n1.2. მხარეებზე ვრცელდება საქართველოს კანონმდებლობა. სავალდებულო კანონსა და ხელშეკრულებას შორის წინააღმდეგობისას გამოიყენება კანონი, ხოლო კანონით დაშვებული უფრო ხელსაყრელი პირობა ინარჩუნებს ძალას. ბათილი პირობა არ აუქმებს დანარჩენ დამოუკიდებლად მოქმედ პირობებს.\n1.3. არსებითი პირობები იცვლება მხარეთა წერილობითი შეთანხმებით, გარდა კანონით დაშვებული შემთხვევისა. ხელმძღვანელის ბრძანებით შეიძლება დაზუსტდეს სამუშაოს შესრულების ცალკეული გარემოებები, არსებითი პირობების შეცვლის გარეშე.\n1.4. დამატებითი შინაგანაწესი მოქმედებს მხოლოდ კანონთან და ამ ხელშეკრულებასთან შესაბამის ნაწილში, დასაქმებულის სათანადო გაცნობის შემდეგ. მისი ხელშეკრულების ნაწილად ქცევა საჭიროებს წერილობით შეთანხმებას კონკრეტულ ვერსიაზე. ცვლილებები ეცნობება კანონით განსაზღვრულ ვადაში; მხოლოდ შინაგანაწესით ხელფასი ან სხვა არსებითი პირობა არ იცვლება.\nმუხლი 2  დაწყება და დასაქმების რეჟიმი\n2.1. ხელშეკრულება ხელმოწერით იდება; სამუშაო იწყება პირველ გვერდზე მითითებულ დღეს. მანამდე ფაქტობრივად დაწყებული ურთიერთობა არ იკარგება მოგვიანებით ხელმოწერის გამო.\n2.2. „ა“ რეჟიმი უვადოა. „ბ“ რეჟიმი მთავრდება მითითებულ დღეს, თუ კანონით ან შემდგომი შეთანხმებით სხვა შედეგი არ დგება. განახლებებზე და უვადოდ გარდაქმნაზე მოქმედებს შრომის კოდექსის მე-12 მუხლი; ფაქტობრივი ურთიერთობის უწყვეტობა ხელოვნურად არ წყდება.\n2.3. მხოლოდ „გ“ რეჟიმში ეს დოკუმენტი წარმოადგენს გამოსაცდელი ვადით დადებულ შრომით ხელშეკრულებას. მიზანია სამუშაოსთან შესაბამისობის შეფასება: სალაროს სიზუსტე, უსაფრთხოების წესები, მომსახურება და დისციპლინა. შესრულებული სამუშაო ანაზღაურდება სრულად, ხელშეკრულების წესით.\n2.4. გამოსაცდელ პერიოდში დამსაქმებელს შეუძლია ნებისმიერ დროს დადოს ჩვეულებრივი ვადიანი/უვადო ხელშეკრულება ან შეწყვიტოს გამოსაცდელი ხელშეკრულება შრომის კოდექსის მე-17 მუხლის საფუძველზე. შეწყვეტას არ ვრცელდება 48-ე მუხლის მოთხოვნები, თუ კანონით სხვა რამ არ დგინდება. გადაწყვეტილება დასაქმებულს წერილობით ეცნობება; ანაზღაურდება ნამუშევარი დრო და სხვა კანონით კუთვნილი თანხები.\n2.5. გამოსაცდელი პერიოდი ხელახლა არ წესდება. მისი გასვლის შემდეგ თანამშრომლის დაშვებამდე მხარეები წერილობით აწესრიგებენ შემდგომ ურთიერთობას. ფორმალური დოკუმენტის არქონა ფაქტობრივ მუშაობას არ აქცევს უფასო სამუშაოდ და არ ახანგრძლივებს გამოსაცდელ რეჟიმს. გამოსაცდელ ურთიერთობაზე 11.2–11.3 პუნქტების დასაქმებულის 30-დღიანი გაფრთხილება და პირგასამტეხლო არ ვრცელდება.\nმუხლი 3  ადგილი და გრაფიკი\n3.1. სამუშაო სრულდება პირველ გვერდზე მითითებულ ადგილებში. სხვა ფილიალში გადაყვანა ხდება კანონით დასაშვები წესით ან წერილობითი შეთანხმებით. დროებითი მივლინებისას მოქმედებს კანონით გათვალისწინებული პირობები და ხარჯების ანაზღაურება.\n3.2. ნორმირებული სამუშაო კვირაა 40 საათი, ჩვეულებრივ ხუთი სამუშაო დღით და ორი დასვენების დღით. ყოველდღიური სამუშაო დროა 8 საათი; განსხვავებული განაწილება შესაძლებელია წერილობით შეთანხმებულ გრაფიკში კვირის ნორმისა და დასვენების გარანტიების დაცვით.\n3.3. ყოველდღიური შესვენებაა 60 წუთი და სამუშაო დროში არ შედის მხოლოდ ფაქტობრივი გათავისუფლებისას. ორგანიზდება თანამშრომელთა მონაცვლეობა. მომხმარებლის ლოდინი ან მომსახურების მზადყოფნა თავისუფალ შესვენებად არ ითვლება.\n3.4. ცვლებს შორის დასვენება არანაკლებ 12 საათია. ყოველკვირეული დასვენება უზრუნველყოფილია კანონით და შეთანხმებული გრაფიკით. ცვლების განრიგის ცვლილება ეცნობება არანაკლებ 10 დღით ადრე, კანონით დაშვებული უკიდურესი საწარმოო აუცილებლობის გამონაკლისით. აკრძალულია მიმდევრობით ორ ცვლაში მუშაობა.\n3.5. ღამის სამუშაოს დაგეგმვისას სრულდება კანონით განსაზღვრული შეზღუდვები, საჭირო თანხმობები და სამედიცინო შემოწმების გარანტიები. კანონით დაცული კატეგორიის თანამშრომლისთვის ზოგადი ხელმოწერა სპეციალურ თანხმობას არ ცვლის.\nანაზღაურება ზეგანაკვეთური და შვებულება\n\nმუხლი 4  შრომის ანაზღაურება\n4.1. პირველ გვერდზე მითითებული დარიცხული ხელფასი გადაირიცხება თანამშრომლის ანგარიშზე არანაკლებ თვეში ერთხელ, საანგარიშო თვის მომდევნო თვის 10 რიცხვამდე. არასაბანკო დღეს დამთხვეული საბოლოო თარიღისას გადახდა შესრულდება წინამორბედ საბანკო დღეს.\n4.2. არასრული თვის ან არასაპატიოდ გაცდენილი დროის ანაზღაურება იანგარიშება შესაბამისი თვის ნორმირებულ საათებთან პროპორციულად. ეს არ ზღუდავს ანაზღაურებად შვებულებას, შრომისუუნარობის დახმარებას ან კანონით ანაზღაურებად სხვა პერიოდს. დამსაქმებლის ბრალით მოცდენა ანაზღაურდება კანონით დადგენილი წესით.\n4.3. ხელფასი არ შეიცავს ზეგანაკვეთურის ანაზღაურებას. დამსაქმებელი გასცემს გაანგარიშების ინფორმაციას, მათ შორის ნამუშევარ საათებს, დანამატებსა და დაქვითვებს. დაყოვნებაზე მოქმედებს კანონით განსაზღვრული პასუხისმგებლობა.\n4.4. ერთჯერადი პრემია გაიცემა უფლებამოსილი პირის გადაწყვეტილებით და არ ქმნის მომავალში ავტომატურ უფლებას. რეგულარული შედეგობრივი ბონუსი მოქმედებს მხოლოდ ცალკე წერილობით შეთანხმებული წესით, სადაც მითითებულია მიზნები, დათვლა და გადახდა. უკვე გამომუშავებული თანხა უკუქცევითი ცვლილებით არ უქმდება.\n4.5. დამსაქმებელი უფლებამოსილია კანონიერ ფარგლებში დაქვითოს ზედმეტად გაცემული ან შრომითი ურთიერთობიდან გამომდინარე გადასახდელი დასაბუთებული თანხა. თანამშრომელს ეცნობება საფუძველი და გაანგარიშება. ერთჯერადად დასაქვითი თანხის საერთო ოდენობა არ აღემატება შრომის ანაზღაურების 50%-ს. დარჩენილი მოთხოვნა არ იწვევს მთელი ხელფასის დაკავებას; სადავო საკითხი გადაწყდება შეთანხმებით ან კანონით დადგენილი გზით.\nმუხლი 5  ზეგანაკვეთური და აღრიცხვა\n5.1. ნორმირებულ დროზე მეტი და კანონით განსაზღვრულ უქმე დღეებში სამუშაო აღირიცხება და ანაზღაურდება შესაბამისი წესით. სალაროს გახსნა, დათვლა, გადაბარება, სავალდებულო სწავლება და ანგარიშგება სამუშაო დროში შედის.\n5.2. ზეგანაკვეთური სამუშაო წინასწარ შეთანხმდება და თანამშრომელს წერილობით ეცნობება ერთი კვირით ადრე, ობიექტური შეუძლებლობის კანონით დაშვებული გამონაკლისით. სავალდებულო ზეგანაკვეთურისა და დაცული კატეგორიების შემთხვევებში უშუალოდ მოქმედებს კანონი.\n5.3. საათობრივი ბაზაა თვის დარიცხული ფიქსირებული ხელფასი გაყოფილი იმ თვის შეთანხმებულ ნორმირებულ სამუშაო საათებზე. თითოეული ზეგანაკვეთური საათის კოეფიციენტია 1,25. თანხა გაიცემა შემდეგ გადასახდელ ყოველთვიურ ხელფასთან ერთად. მხარეთა შეთანხმებით დასაშვებია პროპორციული დასვენებით ჩანაცვლება, არაუგვიანეს ოთხი კვირისა, თუ სხვა კანონიერ ვადაზე წერილობით არ შეთანხმდნენ.\n5.4. წინასწარი ავტორიზაციის გარეშე თვითნებური დარჩენა დაუშვებელია; თუმცა დავალებით ან დამსაქმებლის ცოდნით ფაქტობრივად შესრულებული სამუშაოს ანაზღაურებას მხოლოდ ფორმალური ბრძანების არქონა არ გამორიცხავს. დრო ყოველდღიურად აღირიცხება; შესწორებებს აქვს მიზეზი და ისტორია. თანამშრომელს ყოველთვიურად მიეწოდება მისი აღრიცხვა. კანონით აუცილებელი ჩანაწერები ინახება არანაკლებ ერთი წლისა.\nმუხლი 6  შვებულება\n6.1. ანაზღაურებადი შვებულება შეადგენს სამუშაო წელიწადში 24 სამუშაო დღეს; ანაზღაურებისგარეშე შვებულება — 15 კალენდარულ დღეს. კანონით გათვალისწინებული დამატებითი უფლებები შენარჩუნებულია. სამუშაო წელი აითვლება დასაქმების დაწყებიდან.\n6.2. პირველ წელს მოთხოვნის უფლება წარმოიშობა 11 თვის მუშაობის შემდეგ, კანონით დასათვლელი პერიოდების გათვალისწინებით. ადრე გამოყენება შესაძლებელია შეთანხმებით. მეორე წლიდან სარგებლობა შეთანხმდება სამუშაო წლის განმავლობაში. ნაწილებად გამოყენება მოითხოვს შეთანხმებას; წინასწარ გამოყენებული დღეები იმავე სამუშაო წლის ბალანსში აისახება.\n6.3. ჩვეულებრივი ანაზღაურებადი შვებულება მოითხოვება 20 კალენდარული დღით ადრე, თუ მოკლე ვადაზე არ შეთანხმდნენ. დამსაქმებელი ადგენს რიგითობას, ითვალისწინებს ფილიალის დატვირთვას და მოთხოვნას პასუხობს ხუთ სამუშაო დღეში. კონკრეტულ თარიღზე უარს ახლავს მიზეზი და ალტერნატიული პერიოდი. აგვისტოს, სექტემბრისა და დეკემბრის დატვირთვა არ აუქმებს წლიური შვებულების უფლებას.\nშვებულების გაგრძელება და მხარეთა მოვალეობები\n\n6.4. ანაზღაურებისგარეშე შვებულებაზე შეტყობინება კეთდება ორი კვირით ადრე; გადაუდებელი სამედიცინო ან ოჯახური გარემოებისას მოქმედებს კანონით განსაზღვრული გამონაკლისი. ტექნიკური შეფერხებისას განცხადება მიიღება შეთანხმებული ელფოსტით ან წერილობით.\n6.5. შვებულების მომდევნო წელს გადატანა დასაშვებია კანონით გათვალისწინებულ შემთხვევაში თანამშრომლის თანხმობით; აკრძალულია ზედიზედ ორი წლის განმავლობაში გადატანა. გამოუყენებელი ბალანსი წლის ბოლოს ავტომატურად არ ნულდება. შვებულებიდან გამოძახება დასაშვებია თანამშრომლის თანხმობით; დარჩენილი დღეების გამოყენება ხელახლა შეთანხმდება.\n6.6. შრომისუუნარობისა და კანონით გამოყოფილი სხვა შვებულების პერიოდები წლიურ ანაზღაურებად შვებულებაში არ ითვლება. საშვებულებო ანაზღაურება გამოითვლება შრომის კოდექსის 36-ე მუხლით. გამოუყენებელი შვებულება კომპენსირდება კანონით სავალდებულო შემთხვევაში და მოქმედი უფრო ხელსაყრელი შეთანხმების შესაბამისად.\nმუხლი 7  დროებითი შრომისუუნარობა და სხვა დაცული პერიოდები\n7.1. ავადმყოფობისას დასაქმებული აცნობებს ხელმძღვანელს დაუყოვნებლივ, შესაძლებლობის შემთხვევაში 24 საათში; ობიექტური შეუძლებლობისას — დაბრკოლების აღმოფხვრისთანავე. წარადგენს სათანადოდ გაცემულ საავადმყოფო ფურცელს კანონით განსაზღვრულ ვადაში. მხოლოდ შიდა შეტყობინების დაგვიანება დახმარების უფლებას ავტომატურად არ აუქმებს.\n7.2. დახმარება ინიშნება, გამოითვლება და გაიცემა მოქმედი კანონმდებლობითა და 2009 წლის 20 თებერვლის №87/ნ ბრძანებით. დოკუმენტის წარდგენიდან 10 სამუშაო დღეში დამსაქმებელი ახდენს ანაზღაურებას ან აგზავნის კანონიერ საფუძველზე წერილობით დასაბუთებულ უარს. კანონით გაუთვალისწინებელი დამატებითი დახმარება ამ ხელშეკრულებით დაპირებული არ არის.\n7.3. დამსაქმებელი უფლებამოსილია კანონიერად გადაამოწმოს დოკუმენტის ნამდვილობა და მოითხოვოს საჭირო ხარვეზის გასწორება; ჯანმრთელობის მონაცემები მუშავდება აუცილებელი მოცულობით. ყალბი დოკუმენტის განზრახ წარდგენა ფასდება მტკიცებულებებითა და დისციპლინური წესით.\n7.4. ხანგრძლივი შრომისუუნარობა არ იწვევს ავტომატურ გათავისუფლებას. შესაბამის საფუძველზე შეწყვეტა დასაშვებია მხოლოდ შრომის კოდექსის 47(1)(ი) მუხლის ყველა წინაპირობისა და 48-ე მუხლის პროცედურის დაცვით.\n7.5. ორსულობის, მშობიარობის, ბავშვის მოვლის, შვილად აყვანისა და სხვა კანონით დაცულ შემთხვევებში შვებულება, დახმარება და სამუშაოს შენარჩუნება რეგულირდება მოქმედი კანონმდებლობით. ამ ხელშეკრულებით კომპანია არ კისრულობს სახელმწიფოს მიერ გასაცემი დახმარების დამატებით შევსებას, თუ ცალკე წერილობით არ შეთანხმდა. დაცული ანაზღაურებადი შესვენებები და კანონით გათვალისწინებული გათავისუფლება სრულდება შესაბამისი წესით.\nმუხლი 8  მხარეთა ძირითადი მოვალეობები\n8.1. დამსაქმებელი უზრუნველყოფს უსაფრთხო სამუშაო გარემოს, საჭირო საშუალებებს, ინსტრუქტაჟს, ანაზღაურებას, დისკრიმინაციისა და შევიწროებისგან დაცვას და კანონით საჭირო გონივრულ მისადაგებას. მოთხოვნისას გასცემს დასაქმების ცნობას კანონით გათვალისწინებული მონაცემებით.\n8.2. დასაქმებული იცავს სამუშაო გრაფიკს, სალაროსა და უსაფრთხოების წესებს, ასრულებს პოზიციასთან დაკავშირებულ კანონიერ დავალებებს, დროულად ატყობინებს ხელმძღვანელს შეცდომას/ინციდენტს, ზუსტად აწარმოებს ჩანაწერებს და პროფესიონალურად ექცევა მომხმარებელსა და თანამშრომლებს. ჯანმრთელობისთვის დაუშვებელი მოთხოვნა არ გამომდინარეობს მომსახურების სტანდარტიდან.\n8.3. აკრძალულია სხვისი ანგარიშის გამოყენება, პაროლის გაზიარება, უნებართვო ფასდაკლება/დაბრუნება, თანხის პირად ანგარიშზე მიღება, დაუფიქსირებელი გატანა და მტკიცებულების დამალვა. უფლებამოსილებების კონკრეტული მატრიცა თანამშრომელს ეცნობება; შეცვლა არ აფართოებს მის არსებით მოვალეობებს შეთანხმების გარეშე.\n8.4. კომპანიის დავალებით ჩვეულებრივი ინსტრუქტაჟის ხარჯი თანამშრომელს არ ეკისრება. განსაკუთრებულ გარე სწავლებაზე ხარჯის შესაძლო დაბრუნება დაიშვება მხოლოდ წინასწარი ცალკე, კანონიერი წერილობითი შეთანხმებით.\nქონების დაცვა დისციპლინა და კონფიდენციალობა\n\nმუხლი 9  მატერიალური პასუხისმგებლობა\n9.1. დასაქმებული იცავს დოკუმენტურად გადაცემულ ფასეულობებს და პასუხს აგებს თავისი ბრალეული დარღვევით გამოწვეულ დადასტურებულ ზიანზე კანონით დადგენილი წესით. სრულწლოვან თანამშრომელთან სრული მატერიალური პასუხისმგებლობა წესრიგდება ხელმოწერილი დანართი №2-ით.\n9.2. დანაკლისზე მოთხოვნა ემყარება მიღება-ჩაბარებას, საწყის ნაშთს, მოძრაობებს, წვდომის ისტორიას, ინვენტარიზაციას და სხვა კანონიერ მტკიცებულებებს. ფილიალში მუშაობა არ არის ყველა დანაკლისზე პასუხისმგებლობის საკმარისი საფუძველი; საერთო დანაკლისი თანამშრომლებს ავტომატურად თანაბრად არ უნაწილდებათ.\n9.3. დასაქმებულს ეძლევა მასალების გაცნობისა და განმარტების წარდგენის შესაძლებლობა მესამე პირთა უფლებების დაცვით. უარი ან გამოუცხადებლობა ფიქსირდება და მოკვლევას არ აჩერებს; იგი ვალის ავტომატური აღიარება არ არის.\nმუხლი 10  დისციპლინური რეაგირება\n10.1. დარღვევისას შეიძლება გამოყენებულ იქნეს წერილობითი გაფრთხილება, საყვედური ან კანონიერ საფუძველზე გათავისუფლება. ხელფასის თვითნებური შემცირება დისციპლინური ღონისძიება არ არის. პასუხისმგებლობა განისაზღვრება დარღვევის სიმძიმით, ბრალით, შედეგით, განმეორებით და საპატიო გარემოებებით.\n10.2. დგება ინციდენტის ჩანაწერი; თანამშრომელს ეცნობება კონკრეტული პრეტენზია და, ჩვეულებრივ, ეძლევა ორი სამუშაო დღე პასუხისთვის. ობიექტური დაბრკოლება ფასდება და საჭიროებისას ვადა გონივრულად იცვლება. უსაფრთხოების გადაუდებელი ღონისძიება შეიძლება დაუყოვნებლივ განხორციელდეს; მოკვლევა თავისთავად არ ნიშნავს უხელფასო ჩამოშორებას.\n10.3. გადაწყვეტილება არის წერილობითი, დასაბუთებული და ჩაბარებული. უხეში დარღვევა და ბოლო ერთი წლის განმავლობაში უკვე გამოყენებული დისციპლინური ზომის შემდეგ ახალი დარღვევა დამოუკიდებლად ფასდება შრომის კოდექსის 47-ე მუხლის მიხედვით. გაფრთხილებების სავალდებულო რაოდენობა არ დგინდება; მსუბუქი გადაცდომა ავტომატურად უხეშად არ იქცევა.\n10.4. ქონების მითვისება, სალაროს ჩანაწერის განზრახ გაყალბება, არსებითი უნებართვო გატანა, განზრახ მძიმე საიდუმლოების გამჟღავნება, ძალადობა ან სამუშაოს უსაფრთხოების არსებითი ხელყოფა შეიძლება შეფასდეს უხეშ დარღვევად კონკრეტული გარემოებებისა და მტკიცებულებების მიხედვით. მხოლოდ ბრალდება საკმარისი არ არის. კანონიერად დანიშნული მედიკამენტის მიღება თავისთავად დარღვევა არ არის.\nმუხლი 11  შეტყობინების ვალდებულება და კომერციული დაცვა\n11.1. კონფიდენციალურია არასაჯარო ფასდადება, შესყიდვის პირობები, ფინანსური ანგარიშები, სისტემების წვდომა, ბიზნესგეგმები და დაცული პერსონალური მონაცემები. მათი გამოყენება დასაშვებია მხოლოდ უფლებამოსილების ფარგლებში. დაცვა გრძელდება ურთიერთობის შემდეგაც, ინფორმაციის დაცული ხასიათის შენარჩუნებამდე. საჯარო ინფორმაცია და სასამართლოსთვის, უფლებამოსილი ორგანოსთვის ან იურიდიული დახმარების მისაღებად აუცილებელი კანონიერი გამჟღავნება გამორიცხულია.\n11.2. ჩვეულებრივი დასაქმებისას საკუთარი ნებით წასვლის შესახებ თანამშრომელი წერილობით ატყობინებს კომპანიას არანაკლებ 30 კალენდარული დღით ადრე. მოკლე ვადა შესაძლებელია მხარეთა წერილობითი შეთანხმებით ან კანონიერ გამონაკლისში. შემცვლელის პოვნა არ არის 30 დღის შემდეგ წასვლის დამატებითი პირობა.\n11.3. 11.2-ის ვადის ბრალეული დარღვევისას პირგასამტეხლო შეადგენს ბოლო ფიქსირებული თვიური დარიცხული ხელფასის 1/30-ს თითოეულ დაუცველ შეტყობინების კალენდარულ დღეზე, ჯამში არაუმეტეს ამ ხელფასის ერთი თვის ოდენობისა. იგი არ მოქმედებს შეთანხმებით შემცირებულ ვადაზე, გამოსაცდელ რეჟიმზე ან კანონიერ გამონაკლისზე.\n11.4. კონფიდენციალობის განზრახ და არსებითი დარღვევის ერთ დადასტურებულ ინციდენტზე პირგასამტეხლო შეადგენს ერთი თვის ბოლო ფიქსირებულ დარიცხულ ხელფასს. სხვა დარღვევით ზიანის ანაზღაურება მოითხოვება საერთო წესით. პირგასამტეხლო არ გულისხმობს ავტომატურ გათავისუფლებას ან სრული ხელფასის დაკავებას. სასამართლოს შემცირების უფლებამოსილება შენარჩუნებულია; ზიანისა და სანქციის მოთხოვნა არ იწვევს ერთი და იმავე ზიანის ორმაგ ანაზღაურებას.\nშეწყვეტა კომუნიკაცია და ხელმოწერები\n\n11.5. ურთიერთობის პერიოდში შეზღუდულია უშუალო კონკურენტთან შეთავსებითი მუშაობა, რომელიც კონკურენტულ ინტერესს ემსახურება. პირდაპირ კონკურენტად მიიჩნევა კომპანია, რომელიც დასაქმებულის სამუშაო არეალში იმავე ძირითადი ასორტიმენტის საცალო რეალიზაციით უშუალოდ კონკურირებს გიფთოის. სხვა შეთავსება ზოგადად არ იკრძალება. ინტერესთა რეალური კონფლიქტი თანამშრომელმა წინასწარ უნდა აცნობოს კომპანიას. შეწყვეტის შემდეგ კონკურენტთან მუშაობის აკრძალვა ამ ხელშეკრულებით არ წესდება.\n11.6. სამსახურებრივი დავალებით ან მოვალეობით შექმნილ ნაწარმოებზე ქონებრივი უფლებები ეკუთვნის კომპანიას კანონით დადგენილ ფარგლებში. ეს არ ვრცელდება თანამშრომლის დამოუკიდებელ პირად შემოქმედებაზე და არ აუქმებს კანონით დაცულ პირად არაქონებრივ უფლებებს.\nმუხლი 12  შეჩერება და შეწყვეტა\n12.1. ურთიერთობა ჩერდება ან წყდება მხოლოდ მოქმედი კანონმდებლობით დასაშვები საფუძვლით. ჩვეულებრივი რეჟიმის შეწყვეტა რეგულირდება შრომის კოდექსის 47–48-ე მუხლებით; გამოსაცდელი რეჟიმი — მე-17 მუხლითა და ამ ხელშეკრულების 2.3–2.5 პუნქტებით. ნებისმიერი დარღვევა ავტომატური შეწყვეტის საფუძველი არ არის.\n12.2. 47(1)(ა), (ვ), (ი) ან (ო) საფუძვლით შეწყვეტისას დამსაქმებელი უზრუნველყოფს არანაკლებ 30 კალენდარული დღით ადრე წერილობით გაფრთხილებას და სულ მცირე ერთი თვის ანაზღაურების კომპენსაციას, ან არანაკლებ სამი კალენდარული დღით ადრე გაფრთხილებას და სულ მცირე ორი თვის კომპენსაციას. სხვა საფუძვლებზე მოქმედებს შესაბამისი კანონიერი წესი და დაცული პერიოდების შეზღუდვები.\n12.3. დასაქმებულის მიერ შეწყვეტის დასაბუთების კანონით დადგენილ ვადაში მოთხოვნისას დამსაქმებელი პასუხობს წერილობით შვიდ კალენდარულ დღეში. გასაჩივრების უფლება და ვადები არ იზღუდება ამ ხელშეკრულებით ან შიდა საჩივრით.\n12.4. საბოლოო ანგარიშსწორება სრულდება შეწყვეტიდან არაუგვიანეს შვიდი კალენდარული დღისა, კანონით კუთვნილი ხელფასის, ზეგანაკვეთურის, შვებულების კომპენსაციისა და სხვა გადასახდელების ჩათვლით. დისციპლინური საფუძველი უკვე კუთვნილ თანხებს არ აუქმებს.\n12.5. შეწყვეტისას დასაქმებული აბრუნებს თანხებს, გასაღებებს, მოწყობილობებსა და სამსახურებრივ დოკუმენტებს აქტით. კომპანია აუქმებს წვდომებს. ქონების დაბრუნების დავა არ აჩერებს მთელ ანგარიშსწორებას. საგანგებო გარემოება განიხილება კონკრეტულ ვალდებულებასთან მიმართებით და არ აუქმებს ავტომატურად უკვე გამომუშავებულ თანხებს ან კანონით დაცულ უფლებებს.\nმუხლი 13  კომუნიკაცია მონაცემები და დავა\n13.1. სამუშაო კომუნიკაცია წარმოებს მითითებული ელფოსტით, ინდივიდუალური HR ანგარიშით ან წერილობით. SMS დამატებითი შეტყობინების არხია. მხოლოდ გაგზავნა, ანგარიშში განთავსება ან დუმილი არ ითვლება ხელმოწერად, თანხმობად ან ყველა შემთხვევაში ჩაბარების უტყუარ მტკიცებულებად. არსებითი ცვლილება ფორმდება მხარეთა ხელმოწერით ან კანონიერად შეთანხმებული სანდო ელექტრონული ხელმოწერით.\n13.2. მხარე აცნობებს მეორეს საკონტაქტო მონაცემის ცვლილებას შესაძლებლობისთანავე, ჩვეულებრივ სამი სამუშაო დღის განმავლობაში. შეტყობინების ჩაბარება დასტურდება მიღების პასუხით, ხელმოწერით, სანდო ელექტრონული ჩანაწერით ან სხვა დასაშვები მტკიცებულებით; გაუმართაობისას გამოიყენება ალტერნატიული არხი.\n13.3. მონაცემები მუშავდება დანართი №3-ისა და კანონის მიხედვით. ხელმოწერა ადასტურებს ინფორმაციის მიღებას და არა შეუზღუდავ თანხმობას ყველა დამუშავებაზე. კამერების გამოყენება საჭიროებს ცალკე განსაზღვრულ კანონიერ პირობებს; აუდიოჩაწერა, ბიომეტრია და უწყვეტი გეოლოკაცია ამ ხელშეკრულებით არ არის ნებადართული.\n13.4. დავა განიხილება კანონით დადგენილი შემათანხმებელი პროცედურით და საჭიროებისას სასამართლოში. განცხადებაზე დამსაქმებელი რეაგირებს კანონით განსაზღვრულ ვადებში. სასამართლოსა და უფლებამოსილი ორგანოსთვის მიმართვა არ იწვევს სანქციას.\n13.5. ხელშეკრულება და ხუთი დანართი შედგება ორ თანაბარი ძალის ეგზემპლარად ან შესაბამისი კანონიერი ელექტრონული ფორმით. დასაქმებულს გადაეცემა სრული ასლი. ხელმოწერით მხარეები ადასტურებენ შევსებული პირობებისა და დანართების გაცნობას და შეთანხმებას.\nდამსაქმებელი: {კომპანია} / {დირექტორი}     ხელმოწერა __________ თარიღი __________\nდასაქმებული: __________________________  ხელმოწერა __________ თარიღი __________\nდანართი 1  თანამდებობრივი ინსტრუქცია და სამუშაო წესები\n\nშრომით ხელშეკრულებას № __________, თარიღი __________. ვერსია __________.\n1  მოვალეობები\n1.1. თანამშრომელი სამუშაოს დაწყებისას ამოწმებს სალაროსა და მისთვის გადაცემულ მოწყობილობებს, საკუთარ ანგარიშზე შედის ინდივიდუალური მონაცემებით და ადასტურებს საწყის თანხას. სხვაობას მიღებამდე აფიქსირებს; ხელმძღვანელის რეაგირების გარეშე შეცდომას არ მალავს.\n1.2. თითოეული რეალიზაცია, გადახდის სახე, ფასდაკლება, დაბრუნება, გაუქმება და თანხის მოძრაობა აისახება შესაბამის სისტემაში რეალური საფუძვლით. თანამშრომელი არ იყენებს მომხმარებლის ან კომპანიის თანხას პირადი მიზნისთვის.\n1.3. ფასდაკლება, დაბრუნება, ჩამოწერა, თანხის გატანა და ხელით კორექცია სრულდება მხოლოდ თანამშრომლისთვის მინიჭებული უფლებამოსილებით და საჭირო დამტკიცებით. უფლებამოსილების არქონისას თანამშრომელი მიმართავს ხელმძღვანელს; სხვისი ანგარიშის გამოყენება აკრძალულია.\n1.4. თანამშრომელი მომხმარებელს აწვდის სანდო ინფორმაციას პროდუქტის, ფასისა და კომპანიის დამტკიცებული პირობების შესახებ. საჩივარს აფიქსირებს და თავის უფლებამოსილებაზე მეტ დაპირებას არ გასცემს. იცავს თავაზიან მომსახურებას, დისკრიმინაციისა და შევიწროების აკრძალვას.\n1.5. თანამშრომელი სწავლობს ძირითად ასორტიმენტს, აწესრიგებს თაროებსა და სამუშაო სივრცეს, ამოწმებს მარკირებას, მონაწილეობს საქონლის მიღებაში, გადაადგილებასა და ინვენტარიზაციაში მისთვის დაკისრებული ფუნქციის ფარგლებში.\n1.6. ცვლის დასრულებამდე გამოყოფილ სამუშაო დროში თანამშრომელი ითვლის თანხას, ადარებს სისტემას, აფიქსირებს ყველა სხვაობას და აბარებს სალაროს/ფასეულობებს უფლებამოსილ მიმღებს. თუ პროცესი ცვლის ფარგლებს სცდება, ხელმძღვანელს ატყობინებს და რეალური დრო აღირიცხება.\n1.7. ინკასაცია/ბანკში შეტანა სრულდება მხოლოდ სპეციალური დავალებით, უსაფრთხო წესითა და საჭირო საშუალებებით. თანამშრომელი არ იღებს დაუდასტურებელ დავალებას თანხის მესამე პირზე ან პირად ანგარიშზე გადაცემაზე. დავალებით საჭირო დრო აღირიცხება სამუშაო დროდ.\n2  მუშაობის ორგანიზაცია\n2.1. გრაფიკს ადგენს უფლებამოსილი ხელმძღვანელი. თანამშრომელი ცვლილებას ან ცვლის გაცვლას თვითნებურად არ ახორციელებს; წარადგენს მოთხოვნას და ელოდება დასტურს, გარდა კანონით დაცული გადაუდებელი შემთხვევისა. სამუშაოს გაუმართლებელი გაცდენა და განმეორებითი დაგვიანება ფასდება ხელშეკრულების მე-10 მუხლით.\n2.2. უსაფრთხოების საფრთხისას თანამშრომელი იცავს ინსტრუქტაჟს და აცნობებს ხელმძღვანელს; კანონით დაცული უარი აშკარად საშიშ ან უკანონო დავალებაზე დარღვევად არ ჩაითვლება. ნებადართული სამუშაოს შესრულებისთვის საჭირო დამცავ საშუალებებს უზრუნველყოფს კომპანია.\n2.3. სამუშაო სისტემის შეფერხებისას გამოიყენება დამტკიცებული სარეზერვო აღრიცხვა. თანამშრომელი არ იგონებს ოპერაციებს, არ შლის შეცდომის ისტორიას და არ გადასცემს პერსონალურ მონაცემებს დაუცველი არხით.\n2.4. ქონების დაკარგვის, სისტემური შეცდომის, უნებართვო წვდომის ან მონაცემთა შესაძლო გაჟონვის შესახებ ინფორმაცია ხელმძღვანელს გადაეცემა დაუყოვნებლივ. ჩანაწერები ინახება და მოკვლევაში თანამშრომლობა ხდება კანონიერი უფლებების დაცვით.\n3  უფლებამოსილი პირები და გაცნობა\nსალაროს გადაბარების მიმღები/პოზიცია ________________________________________\nფასდაკლებისა და დაბრუნების დამმტკიცებელი/პოზიცია _____________________________\nინციდენტების მიმღები საკონტაქტო პირი/არხი ___________________________________\nგაცნობილი ინსტრუქტაჟი და უფლებების მატრიცა, ნომერი/თარიღი _____________________\nეს ინსტრუქცია არ ავალდებულებს თანამშრომელს ნებისმიერ შეუზღუდავ სხვა სამუშაოს. ფუნქციის არსებითი გაფართოება ან თანამდებობის შეცვლა მოითხოვს შესაბამის შეთანხმებას.\nდამსაქმებელი __________________   დასაქმებული __________________   თარიღი ______\nდანართი 2  სრული მატერიალური პასუხისმგებლობის შეთანხმება\n\nშრომით ხელშეკრულებას № __________, თარიღი __________.\nდამსაქმებელი: {კომპანია}, ს/კ {კომპანიის_კოდი}. დასაქმებული: __________________________.\n1. შეთანხმება იდება მხოლოდ სრულწლოვან დასაქმებულთან, რომელიც ფაქტობრივად ახორციელებს მისთვის გადაცემული ფასეულობების შენახვას, დამუშავებას, გაყიდვას/გადაცემას ან კანონით გათვალისწინებულ სხვა შესაბამის ოპერაციებს. მხარეები ადასტურებენ დასაქმებულის სრულწლოვანებას და შესაბამის ფუნქციას.\n2. დასაქმებულს ეკისრება სრული მატერიალური პასუხისმგებლობა მისთვის დოკუმენტურად გადაცემული ფასეულობების მიმართ თავისი ბრალეული დარღვევით გამოწვეული დადასტურებული ზიანისთვის, შრომის კოდექსის 58–59-ე მუხლებითა და სხვა მოქმედი კანონმდებლობით დადგენილ ფარგლებში. შეთანხმება არ ადგენს ბრალისა და მიზეზობრივი კავშირის გარეშე პასუხისმგებლობას.\n3. გადაცემას ადასტურებს აქტი/ელექტრონული ჩანაწერი: სახეობა, რაოდენობა, თანხა, მდგომარეობა, დრო, გამცემი და მიმღები. საწყისი ნაშთი და ცვლის მოძრაობები ხელმისაწვდომია თანამშრომლისთვის. შემოწმების რეალური შესაძლებლობის გარეშე ზოგადი ხელმოწერა კონკრეტული ოდენობის მიღების მტკიცებულებას არ ანაცვლებს.\n4. დასაქმებული იცავს შეთანხმებულ წესებს, არ გადასცემს ფასეულობებს არაუფლებამოსილ პირს, არ აზიარებს წვდომას და დროულად აფიქსირებს სხვაობას. კომპანიის ყველა დანაკლისი მის პირად ვალად არ ითვლება. თანამშრომელი არ პასუხობს მისთვის მიუკუთვნებელ მესამე პირის ქმედებაზე მხოლოდ იმ მიზეზით, რომ იმავე ფილიალში მუშაობს.\n5. დამსაქმებელი უზრუნველყოფს დაცულ შენახვას, ინდივიდუალურ ანგარიშებს, წვდომის გამიჯვნას, სწორ აღრიცხვას, ინვენტარიზაციას და სხვა პირთა მიერ განხორციელებული ოპერაციების კვალს. წვდომის ან ტექნიკური პრობლემის შესახებ შეტყობინებაზე კომპანია იღებს შესაბამის ზომებს.\n6. ინვენტარიზაციისას თანამშრომელს ეძლევა მონაწილეობისა და შენიშვნის დაფიქსირების შესაძლებლობა. დგინდება საწყისი ნაშთი, მიღება, გაყიდვა, დაბრუნება, გადაადგილება, ნებადართული ჩამოწერა და საბოლოო ფაქტობრივი ნაშთი. უარი/გამოუცხადებლობა აღირიცხება; სხვა მტკიცებულებების შეფასება გრძელდება.\n7. ზიანის თანხა გამოითვლება ფაქტობრივი დანაკარგისა და კანონით დასაშვები სხვა ზიანის მიხედვით. გასაყიდი ფასი, ორმაგი ფასი ან სავარაუდო მოგება ავტომატურად არ ითვლება დასაკისრებელ ოდენობად. გათვალისწინებული იქნება აღდგენილი ქონება, მიღებული ანაზღაურება, კომპანიის საკუთარი ხელშემწყობი ქმედება და ზიანის შემცირების შესაძლებლობა.\n8. თანამშრომელს წარედგინება მოთხოვნის საფუძველი და გაანგარიშება; მიეცემა პოზიციის წარდგენის შესაძლებლობა. ვალის აღიარება ან განვადება ფორმდება კონკრეტული შემთხვევისთვის ცალკე წერილობით. აღიარების არქონა არ აუქმებს დამსაქმებლის მოთხოვნის უფლებას სასამართლოში და არც ავტომატურ დავალიანებას ქმნის.\n9. დაქვითვა ხდება ხელშეკრულების 4.5 პუნქტისა და კანონის ფარგლებში. თანამშრომლის უარი მოთხოვნაზე ან ხელშეკრულების შეწყვეტა თავისთავად არ წარმოადგენს ვალის აღიარებას. დასაქმების შეწყვეტა კანონიერად წარმოშობილ პასუხისმგებლობას არ აქარწყლებს.\n10. წინამდებარე შეთანხმების ძალით სხვა თანამშრომლების ვალზე თავდებობა, საერთო დანაკლისის ავტომატური განაწილება ან თანამშრომლის ახლობლების პასუხისმგებლობა არ წარმოიშობა.\nპირველი მიღება-ჩაბარების აქტის ნომერი და თარიღი _________________________________\nფასეულობების კატეგორია და პასუხისმგებლობის კონკრეტული არეალი ___________________\n________________________________________________________________________\nდამსაქმებლის წარმომადგენელი __________________ ხელმოწერა ________ თარიღი _______\nდასაქმებული ________________________________ ხელმოწერა ________ თარიღი _______\nდანართი 3  პერსონალური მონაცემების დამუშავების შეტყობინება\n\nშრომით ხელშეკრულებას № __________. დამუშავებისთვის პასუხისმგებელია {კომპანია}, ს/კ {კომპანიის_კოდი}, მისამართი: {კომპანიის_მისამართი}. უფლებებთან დაკავშირებული საკონტაქტო არხებია {კომპანიის_ელფოსტა} და {კომპანიის_ტელეფონი}.\n1. მონაცემები მუშავდება შრომითი ურთიერთობის დასამყარებლად და სამართავად, ანაზღაურებისა და კანონით სავალდებულო ანგარიშგებისთვის, სამუშაო დროის/შვებულების აღრიცხვისთვის, უსაფრთხოებისთვის, კომპანიის ქონების დასაცავად და კანონიერი მოთხოვნების დასასაბუთებლად.\n2. საჭირო კატეგორიებია საიდენტიფიკაციო და საკონტაქტო მონაცემები, საბანკო რეკვიზიტები, კვალიფიკაციის შესაბამისი ინფორმაცია, დასაქმების/ანაზღაურების ისტორია, დროის აღრიცხვა, მოთხოვნები, ოპერაციების ჩანაწერები და დასაბუთებული დისციპლინური მასალები. ჯანმრთელობის ან სხვა განსაკუთრებული კატეგორიის მონაცემები მუშავდება მხოლოდ კონკრეტული კანონიერი საფუძვლით და აუცილებელი მოცულობით. არასაჭირო დიაგნოზი ან სრული სამედიცინო ისტორია არ მოითხოვება.\n3. ძირითადი საფუძვლებია ხელშეკრულების შესრულება, დამსაქმებლის კანონიერი ვალდებულება და კანონით დასაშვებ შემთხვევაში შეფასებული ლეგიტიმური ინტერესი. თანხმობა გამოიყენება მხოლოდ იქ, სადაც სათანადო საფუძველია, ცალკე და კონკრეტული მიზნით; მისი არგაცემა კანონით დაუშვებელ უარყოფით მოპყრობას არ გამოიწვევს.\n4. ინფორმაციას იღებენ მხოლოდ საჭირო უფლებამოსილების მქონე ხელმძღვანელი, HR და ბუღალტერია; საჭირო ფარგლებში — ბანკი, უფლებამოსილი სახელმწიფო ორგანო და ხელშეკრულებით შებოჭილი მომსახურე პირი. HR/POS-ის ტექნიკური მიმწოდებელი მონაცემებს ამუშავებს მხოლოდ დოკუმენტირებული დავალებით, კონფიდენციალობისა და უსაფრთხოების პირობებით.\nმოქმედი ტექნიკური მიმწოდებლები/კატეგორიები და ფუნქცია: ___________________________\nგარე შენახვის ქვეყანა/გადაცემა, თუ გამოიყენება: __________________________________\nეს ველები ივსება რეალური სერვისის გამოყენებამდე. უცხოეთში გადაცემა ხორციელდება მხოლოდ კანონით საჭირო საფუძვლისა და გარანტიების არსებობისას; თანამშრომელს მიეწოდება შესაბამისი ინფორმაცია. მონაცემთა გაყიდვა ან არათავსებადი მიზნებისთვის გამოყენება ამ დოკუმენტით ნებადართული არ არის.\n5. ხელშეკრულებები და ანგარიშსწორების დოკუმენტები ინახება ურთიერთობის განმავლობაში და შემდეგ შესაბამისი სავალდებულო შენახვის ვადის ან მოთხოვნის დაცვისთვის საჭირო ხანდაზმულობის ვადის დასრულებამდე. სამუშაო დროის ჩანაწერები ინახება არანაკლებ ერთი წლისა და უფრო დიდხანს მხოლოდ დასაბუთებული სამართლებრივი საჭიროებით. სადავო ინციდენტის შესაბამისი მასალა ინახება დავის დასრულებისა და აღსრულებისთვის საჭირო ვადით. საჭიროების ამოწურვისას მონაცემები იშლება ან კანონიერად არქივდება შეზღუდული წვდომით. კონკრეტული ვადა/კრიტერიუმი მოთხოვნისას მიეწოდება თანამშრომელს.\n6. თანამშრომელს კანონით აქვს ინფორმაციის, მონაცემებზე წვდომის/ასლის, გასწორების, შევსების, დაბლოკვის, წაშლისა და დამუშავების შეწყვეტის მოთხოვნის უფლებები შესაბამისი წინაპირობებით; ასევე თანხმობის გამოხმობისა და გადაწყვეტილების გასაჩივრების უფლება. სავალდებულო შენახვისას წაშლა შეიძლება კანონიერად შეიზღუდოს, დასაბუთებული პასუხით. კომპანია პასუხობს კანონით განსაზღვრულ ვადაში. თანამშრომელს შეუძლია მიმართოს უფლებამოსილ ზედამხედველ ორგანოს ან სასამართლოს.\n7. გათავისუფლების ან ფინანსური პასუხისმგებლობის გადაწყვეტილებას კომპანია არ იღებს მხოლოდ ავტომატური ალგორითმის საფუძველზე ადამიანის მიერ ფაქტების განხილვის გარეშე. საერთო პაროლები დაუშვებელია; წვდომა და კორექციები აღირიცხება. სამედიცინო დოკუმენტებს აქვს ცალკე შეზღუდული წვდომა.\n8. ხელმოწერით დასაქმებული ადასტურებს შეტყობინების მიღებას. ეს არ არის ჯანმრთელობის, ბიომეტრიის, რეკლამის ან ნებისმიერი მესამე პირისთვის გადაცემის შეუზღუდავი თანხმობა.\nდამსაქმებელი __________________ დასაქმებული __________________ თარიღი __________\nდანართი 4  ვიდეომონიტორინგის პირობები\n\nივსება და თანამშრომელს ეცნობება მონიტორინგის დაწყებამდე\nფილიალი/მისამართი _________________________________________________________\nკონკრეტული მიზანი: კომპანიისა და პირთა ქონების/უსაფრთხოების დაცვა, შესაძლო ინციდენტის გამოვლენა და შემოწმება შემდეგ ზონებში ________________________________________.\nკამერების ზონები და სქემის ნომერი __________________________________________________\nსამუშაო სივრცის მონიტორინგის აუცილებლობის დასაბუთება და ნაკლებად შემზღუდავი საშუალებების შეფასება _________________________________________________________________\n________________________________________________________________________\nმონიტორინგის საათები ______________________________________________________\nჩანაწერის შენახვის ვადა ______ დღე. ამ ვადის აუცილებლობის დასაბუთება _______________\nშენახვის ადგილი/სისტემა და პასუხისმგებელი პირი __________________________________\nწვდომის მქონე თანამდებობები __________________________________________________\nტექნიკური მომსახურე პირი/ფუნქცია ______________________________________________\nავტომატური წაშლის ან უსაფრთხო განადგურების მექანიზმი ____________________________\n1. მონიტორინგის მოცულობა უნდა იყოს მიზნის ადეკვატური და პროპორციული. სამუშაო პროცესის/სივრცის მონიტორინგი დაიშვება მხოლოდ კანონით განსაზღვრულ გამონაკლის შემთხვევაში, სხვა საშუალების შეუძლებლობის ან არაპროპორციული ძალისხმევის დასაბუთებით. ამ ფორმის შევსება თავისთავად ვერ ამართლებს გადაჭარბებულ მონიტორინგს.\n2. აკრძალულია კამერა ჰიგიენურ, გამოსაცვლელ და სხვა სივრცეში, სადაც პირადი ცხოვრების დაცულობის გონივრული მოლოდინია. ზონები უნდა გამორიცხავდეს არასაჭირო დაკვირვებას. ხმის ჩაწერა, სახის ბიომეტრიული იდენტიფიკაცია და სხვა დამატებითი ფუნქცია ამ წესით არ გამოიყენება.\n3. მონიტორინგის შესახებ თვალსაჩინოდ თავსდება გამაფრთხილებელი ნიშანი კომპანიის სახელითა და საკონტაქტო მონაცემებით. თანამშრომელი წინასწარ წერილობით იღებს კონკრეტულ მიზნებს, ზონებსა და შენახვის წესს. მნიშვნელოვანი ცვლილებისას ხდება ხელახალი ინფორმირება.\n4. ვიდეოჩანაწერი ხელმისაწვდომია მხოლოდ დასახელებული უფლებამოსილი პირებისთვის. თითოეული წვდომა აღირიცხება პირის ვინაობით, დროითა და შესაბამისი ოპერაციით. გამოიყენება ინდივიდუალური ანგარიშები, წვდომის კონტროლი და დაცვის ტექნიკური ზომები; უნებართვო გადმოწერა/გაზიარება აკრძალულია.\n5. ჩვეულებრივი ჩანაწერი იშლება მითითებული ვადის გასვლისას. კონკრეტულ ინციდენტთან დაკავშირებული მონაკვეთი შეიძლება გამოიყოს და დაცულად შეინახოს შესაბამისი მოკვლევის, სამართლებრივი მოთხოვნისა და დავის დასრულებისთვის აუცილებელი პერიოდით; საფუძველი და გადახედვის თარიღი აღირიცხება. ეს არ გულისხმობს მთელი არქივის განუსაზღვრელ შენახვას.\n6. სახელმწიფო ორგანოსთვის ან სხვა მიმღებისთვის გადაცემა ხდება კონკრეტული კანონიერი საფუძვლით და აღირიცხება. თანამშრომლის წვდომის მოთხოვნა განიხილება მესამე პირთა უფლებების დაცვით. საჩივარი მიიღება დანართი №3-ის საკონტაქტო არხით; ზედამხედველ ორგანოსა და სასამართლოსთვის მიმართვა თავისუფალია.\n7. სანამ აუცილებელი მონაცემები შევსებული, ღონისძიებები დანერგილი და თანამშრომელი ინფორმირებული არ არის, ეს შაბლონი მონიტორინგის დაწყების ნებართვა არ არის. თუ ფილიალში ვიდეო არ გამოიყენება, ჩაიწეროს „არ გამოიყენება“ და დარჩენილი ველები გადაიხაზოს.\nწესი დაამტკიცა __________________________ ხელმოწერა __________ თარიღი __________\nშეტყობინება მიიღო _______________________ ხელმოწერა __________ თარიღი __________\nდანართი 5  ფასეულობებისა და სალაროს მიღება ჩაბარების აქტი\n\nაქტი № __________  თარიღი __________  დრო __________  ფილიალი __________________\nშრომითი ხელშეკრულება № __________  ცვლა/სალარო _______________________________\nგამცემი __________________________ მიმღები _________________________________\nაქტის სახე: □ საწყისი მიღება  □ ცვლის გადაბარება  □ საბოლოო დაბრუნება  □ ინვენტარიზაცია\nფულადი ნაშთის შემოწმება\nსაწყისი მიღებული თანხა __________ ლარი. სისტემური საწყისი ნაშთი __________ ლარი.\nცვლის ნაღდი შემოსავალი __________ ლარი. სხვა დადასტურებული მიღება __________ ლარი.\nდადასტურებული დაბრუნება/გასავალი/ინკასაცია __________ ლარი.\nმოსალოდნელი საბოლოო ნაშთი __________ ლარი. დათვლილი ნაშთი __________ ლარი.\nსხვაობა __________ ლარი. გამოთვლის/ანგარიშის თანდართული ნომერი __________________\nსხვაობის მიზეზი და თანამშრომლის განმარტება _____________________________________\n________________________________________________________________________\nსხვა ფასეულობები\nსახეობა/კოდი __________________ რაოდენობა ______ მდგომარეობა _________________\nსახეობა/კოდი __________________ რაოდენობა ______ მდგომარეობა _________________\nსახეობა/კოდი __________________ რაოდენობა ______ მდგომარეობა _________________\nსახეობა/კოდი __________________ რაოდენობა ______ მდგომარეობა _________________\nთანდართული დეტალური სია: ნომერი __________ გვერდები ______ ჩანაწერები __________\nგადაცემული გასაღები/მოწყობილობა/ბარათი ________________________________________\nგადაცემამდე შემოწმების საშუალება და შედეგი ______________________________________\nსალაროზე/მარაგზე სხვა წვდომის მქონე პირები და შესაბამისი პერიოდი ___________________\n________________________________________________________________________\nმიმღების შენიშვნები/დაუთვლელი ნაწილი __________________________________________\n________________________________________________________________________\nინციდენტი და მტკიცებულებები\nაღმოჩენილი პრობლემა ______________________________________________________\nინფორმირებული ხელმძღვანელი და დრო _________________________________________\nთანდართული მტკიცებულებები/ოპერაციების ნომრები _________________________________\nსისტემის გაუმართაობა, საერთო წვდომა ან სხვა გარემოება ______________________________\nშემდგომი მოქმედება და პასუხისმგებელი პირი ______________________________________\nხელმოწერა ადასტურებს აქტში ასახულ ფაქტობრივ მოქმედებასა და შენიშვნებს; თავისთავად არ ნიშნავს ზიანში ბრალის, საბოლოო ვალის ან ხელფასიდან ნებისმიერი დაქვითვის აღიარებას. დადასტურებული პასუხისმგებლობა განისაზღვრება ხელშეკრულებითა და კანონით.\nგამცემი _____________________ ხელმოწერა __________ თარიღი/დრო ________________\nმიმღები _____________________ ხელმოწერა __________ თარიღი/დრო ________________\nდამსწრე/შემმოწმებელი __________ ხელმოწერა __________ თარიღი/დრო ________________\nხელმოწერაზე უარი/გამოუცხადებლობა და დაფიქსირების გარემოებები _____________________\n________________________________________________________________________\nადმინისტრატორის ინსტრუქცია\n\nეს გვერდი ხელშეკრულების ნაწილი არ არის და თანამშრომლისთვის ხელმოსაწერ ეგზემპლარს გამოეყოფა\nშაბლონი მომზადებულია 2026 წლის 29 ოქტომბერს მოლარე-კონსულტანტისთვის, კომპანიის ინტერესების დასაცავად კანონის ფარგლებში. იგი არ არის შევსებული ინდივიდუალური ხელშეკრულება ან საბოლოო იურიდიული დასკვნა.\nგამოყენებამდე\n1. გადაამოწმეთ შპს გიფთოის რეკვიზიტები და ხელმომწერის უფლებამოსილება. კომპანიის მონაცემები გადმოტანილია მოწოდებული ხელშეკრულებიდან და საჯარო რეესტრში დამოუკიდებლად არ შემოწმებულა.\n2. შეავსეთ თანამშრომელი, ხელფასი, ფილიალი, დაწყების თარიღი და სამუშაო გრაფიკი. აირჩიეთ მხოლოდ ერთი რეჟიმი. გამოსაცდელი ვარიანტი გამოიყენეთ მხოლოდ პირველად, წინასწარი წერილობითი შეთანხმებით. თუ ჩვეულებრივი ვადიანი ვარიანტი აირჩიეთ, განსაზღვრეთ სრული 12 თვე და გადაამოწმეთ თანამშრომლის წინა ხელშეკრულებების ისტორია.\n3. ამ ახალ შაბლონში შემოთავაზებულია კვირაში 40 სამუშაო საათი, დღეში 60-წუთიანი რეალური შესვენება და ხელფასის თვეში ერთხელ, მომდევნო თვის 10 რიცხვამდე გადახდა. ძველ შაბლონში იყო 37,5 საათი, 90-წუთიანი შესვენება და თვეში ორი გადახდა. უკვე დასაქმებულთან ცვლილებები ცალკე წერილობით უნდა შეთანხმდეს; ხელმოწერის გადაფორმებამ არ უნდა დაფაროს წარსული ვალდებულებები ან უწყვეტი სტაჟი.\n4. „დარიცხული ხელფასი“ არ უდრის „ხელზე მისაღებს“. უკვე შეთანხმებული ხელზე მისაღები თანხის შენარჩუნებისას ბუღალტერმა გამოთვალოს შესაბამისი დარიცხული ოდენობა. ძველი 15 სამუშაო დღე აუნაზღაურებელი შვებულების ჩანაცვლება ახალი 15 კალენდარულითაც არ განახორციელოთ ცალმხრივად.\n5. სრულ მატერიალურ პასუხისმგებლობაზე შეამოწმეთ სრულწლოვანება და რეალური ფუნქცია. ფასეულობები გადაეცით დანართი №5-ით ან ეკვივალენტური დეტალური ელექტრონული აქტით. აქტის გარეშე მთელი მაღაზიის მარაგი თანამშრომელს მიღებულად არ ჩაუთვალოთ.\n6. შეავსეთ მონაცემთა დამუშავების რეალური მიმწოდებლები და ვიდეომონიტორინგის ფაქტობრივი პირობები. ცარიელი ვიდეოფორმა კამერების სამართლებრივ საფუძველს ვერ ჩაანაცვლებს. თუ ვიდეო არ გამოიყენება, ფორმაზე აღნიშნეთ ეს.\n7. შემოთავაზებული პირგასამტეხლოები სახელშეკრულებო მოდელია, არა კანონით დადგენილი ფიქსირებული ტარიფი. გამოყენებისას შეაფასეთ გარემოებები; სასამართლოს შემცირების უფლება რჩება. არც ერთი სანქცია არ გამოიყენოთ საჩივრის, კანონით დაცული შვებულების ან სხვა კანონიერი უფლების გამოყენებისთვის.\n8. საბოლოო შევსებული ტექსტი და დანართები გადაამოწმებინეთ შრომით სამართალზე მომუშავე იურისტს. ორივე მხარემ მიიღოს სრული ასლი. თუ სხვა თანამდებობაზე გჭირდებათ, მოვალეობები და მატერიალური პასუხისმგებლობის წინაპირობები თავიდან მოარგეთ.\nსამართლებრივი საფუძვლები და შეზღუდვა\nსაქართველოს შრომის კოდექსი — https://matsne.gov.ge/ka/document/view/1155567\nსაქართველოს სამოქალაქო კოდექსი — https://matsne.gov.ge/ka/document/view/31702\nპერსონალურ მონაცემთა დაცვის შესახებ კანონი — https://matsne.gov.ge/ka/document/view/5827307\nდროებითი შრომისუუნარობის დახმარების წესი — https://matsne.gov.ge/ka/document/view/82384\nსაავტორო და მომიჯნავე უფლებების შესახებ კანონი — https://matsne.gov.ge/ka/document/view/16198\n№87/ნ ბრძანების სრული კონსოლიდაცია საჯაროდ ხელმისაწვდომი არ იყო. დახმარების ვალდებულება და გადახდის ვადა შეჯერებულია ბრძანების საჯარო ტექსტთან და შრომის ინსპექციის 2026 წლის განმარტებასთან. ინდივიდუალური ბიულეტენის გაანგარიშებამდე ბუღალტერმა გადაამოწმოს სრული მოქმედი წესი; ხელშეკრულება განზრახ არ აწესებს მისგან განსხვავებულ ფორმულას.\nდამსაქმებელი __________   დასაქმებული __________   |\n\nდამსაქმებელი: ____________ {დირექტორი}\nდასაქმებული: ____________ {სახელი} {გვარი}";
const DEFAULT_TPLS=[
 {id:'t_hire',name:'ბრძანება სამუშაოზე მიღების შესახებ',cat:'ბრძანება',body:'{კომპანია}\nბრძანება № {ნომერი}\nქ. თბილისი, {დღევანდელი_თარიღი}\n\nსამუშაოზე მიღების შესახებ\n\nსაქართველოს შრომის კოდექსის შესაბამისად,\n\nვბრძანებ:\n\n1. {სახელი} {გვარი} (პ/ნ {პირადი_ნომერი}) მიღებულ იქნას სამუშაოზე {ობიექტი}-ში {თანამდებობა}-ის პოზიციაზე {დანიშვნის_თარიღი}-დან.\n2. განესაზღვროს თვიური ხელფასი {ხელფასი} ლარი (დარიცხული), სამუშაო განაკვეთი — კვირაში {განაკვეთი} საათი.\n3. ხელშეკრულების ტიპი: {ხელშეკრულების_ტიპი}. გამოსაცდელი ვადა: {გამოსაცდელი_ვადა} თვე.\n4. უშუალო ხელმძღვანელი: {ხელმძღვანელი}.\n\n{ტექსტი}\n\nდირექტორი ____________ {დირექტორი}\n\nბრძანებას გავეცანი: ____________ {სახელი} {გვარი}'},
 {id:'t_contract',name:'შრომითი ხელშეკრულება',cat:'ხელშეკრულება',body:FULL_CONTRACT_BODY},
 {id:'t_cert',name:'ცნობა დასაქმების შესახებ',cat:'ცნობა',body:'{კომპანია}\n\nცნობა № {ნომერი}\n{დღევანდელი_თარიღი}\n\nგაეცემა {სახელი} {გვარი}-ს (პ/ნ {პირადი_ნომერი}) იმის დასადასტურებლად, რომ იგი {დანიშვნის_თარიღი}-დან დღემდე მუშაობს {კომპანია}-ში {თანამდებობა}-ის პოზიციაზე ({ობიექტი}). თვიური ანაზღაურება შეადგენს {ხელფასი} ლარს (დარიცხული).\n\nცნობა გაიცემა მოთხოვნის ადგილას წარსადგენად.\n\n{ტექსტი}\n\nდირექტორი ____________ {დირექტორი}'},
 {id:'t_leave',name:'ბრძანება შვებულების შესახებ',cat:'ბრძანება',body:'{კომპანია}\nბრძანება № {ნომერი}\n{დღევანდელი_თარიღი}\n\nშვებულების მიცემის შესახებ\n\nვბრძანებ:\n\n1. {სახელი} {გვარი}-ს ({თანამდებობა}, {ობიექტი}) მიეცეს შვებულება {თარიღი_დან}-დან {თარიღი_მდე}-ის ჩათვლით, {დღეები} დღე.\n2. {ტექსტი}\n\nდირექტორი ____________ {დირექტორი}\nგავეცანი: ____________ {სახელი} {გვარი}'},
 {id:'t_term',name:'ბრძანება შრომითი ურთიერთობის შეწყვეტის შესახებ',cat:'ბრძანება',body:'{კომპანია}\nბრძანება № {ნომერი}\n{დღევანდელი_თარიღი}\n\nშრომითი ურთიერთობის შეწყვეტის შესახებ\n\nშრომის კოდექსის 47-ე მუხლის საფუძველზე,\n\nვბრძანებ:\n\n1. შეწყდეს შრომითი ურთიერთობა {სახელი} {გვარი}-სთან (პ/ნ {პირადი_ნომერი}, {თანამდებობა}, {ობიექტი}) {თარიღი_დან}-დან.\n2. საფუძველი: {ტექსტი}\n3. ბუღალტერიამ უზრუნველყოს საბოლოო ანგარიშსწორება არაუგვიანეს 7 კალენდარული დღისა (მუხლი [დასადასტურებელია]).\n\nდირექტორი ____________ {დირექტორი}\nგავეცანი: ____________ {სახელი} {გვარი}'},
 {id:'t_warn',name:'წერილობითი გაფრთხილება',cat:'გაფრთხილება',body:'{კომპანია}\n{დღევანდელი_თარიღი}\n\n{სახელი} {გვარი}-ს ({თანამდებობა}, {ობიექტი})\n\nწერილობითი გაფრთხილება\n\nთქვენ დაარღვიეთ შრომის შინაგანაწესი: {ტექსტი}\n\nგაფრთხილებთ, რომ განმეორებითი დარღვევა გახდება დისციპლინური პასუხისმგებლობის, მათ შორის შრომითი ხელშეკრულების შეწყვეტის საფუძველი (შრომის კოდექსი, მუხლი 47.1.ზ).\n\nხელმძღვანელი ____________ {ხელმძღვანელი}\nგავეცანი: ____________ {სახელი} {გვარი}'}];
const allTpls=()=>col.templates.length?col.templates:DEFAULT_TPLS;
function fillTpl(body,e,extra){const s=settings(),director=s.directorId&&empOf(s.directorId);const dir=s.signerName||(director?empName(director):'________');
  const v={კომპანიის_ელფოსტა:s.companyEmail||'________',კომპანიის_ტელეფონი:s.companyPhone||'________',კომპანიის_კოდი:s.companyId||'________',კომპანიის_მისამართი:s.companyAddr||'________',სახელი:e.firstName,გვარი:e.lastName,პირადი_ნომერი:e.pid,მისამართი:e.address||'________',დაბადების_თარიღი:fmt(e.birthDate),თანამდებობა:posName(e.positionId),ობიექტი:unitName(e.unitId),ხელფასი:empSalary(e)||'____',ცვლილებები:termsText(e),საპენსიო:(r2(empSalary(e)*pensRate()/100)).toFixed(2),საშემოსავლო:(r2((empSalary(e)-r2(empSalary(e)*pensRate()/100))*taxRate()/100)).toFixed(2),ხელზე:(empSalary(e)-r2(empSalary(e)*pensRate()/100)-r2((empSalary(e)-r2(empSalary(e)*pensRate()/100))*taxRate()/100)).toFixed(2),განაკვეთი:e.workRate||40,დანიშვნის_თარიღი:fmt(e.hireDate),ხელშეკრულების_ტიპი:e.contractType==='fixed'?'ვადიანი, '+fmt(e.contractEnd)+'-მდე':'უვადო',გამოსაცდელი_ვადა:s.probationMonths,ხელმძღვანელი:empName(empOf(e.managerId)),კომპანია:s.company,დირექტორი:dir,დღევანდელი_თარიღი:fmt(todayISO()),...extra};
  return body.replace(/\{([^}]+)\}/g,(m,k)=>{const x=v[k];if(x!==undefined&&x!==null&&x!=='')return String(x);return ['სახელი','გვარი','პირადი_ნომერი','მისამართი','დაბადების_თარიღი','თანამდებობა','ობიექტი','ხელფასი','განაკვეთი','დანიშვნის_თარიღი','ხელშეკრულების_ტიპი','გამოსაცდელი_ვადა','ხელმძღვანელი','კომპანია','დირექტორი','დღევანდელი_თარიღი','ნომერი','თარიღი_დან','თარიღი_მდე','დღეები','ტექსტი'].includes(k)?'________':m})}
EXTRA_VIEWS.templates=function(){const list=allTpls();
  return `<div class="page-head"><h1>დოკუმენტების შაბლონები</h1><div class="actions"><button class="btn primary" onclick="tplModal()">+ შაბლონი</button><button class="btn" onclick="genModal()">დოკუმენტის გენერაცია</button></div></div>
  ${!col.templates.length?'<div class="alert info">ნაჩვენებია სტანდარტული შაბლონები. რედაქტირებისას ისინი შეინახება თქვენს ბაზაში.</div>':''}
  <div class="list">${list.map(t=>`<div class="item"><div style="flex:1;min-width:0"><strong>${esc(t.name)}</strong> <span class="pill n">${esc(t.cat)}</span><div class="small muted">${(t.body.match(/\{[^}]+\}/g)||[]).filter((x,i,a)=>a.indexOf(x)===i).length} ცვლადი · ${t.body.length} სიმბოლო</div></div><div class="actions"><button class="btn sm primary" onclick="genModal('${t.id}')">გენერაცია</button><button class="btn sm" onclick="tplModal('${t.id}')">რედ.</button>${col.templates.length?`<button class="btn sm danger" onclick="delTpl('${t.id}')">წაშლა</button>`:''}</div></div>`).join('')}</div>
  <div class="card" style="margin-top:14px"><h2>ცვლადები</h2><div class="small" style="columns:2;column-gap:20px">${DOC_VARS.map(([k,l])=>`<div><code>{${k}}</code> — ${l}</div>`).join('')}</div></div>`};
function tplModal(id){const t=id?allTpls().find(x=>x.id===id):{name:'',cat:'ბრძანება',body:''};
  openModal(`<h2>შაბლონი</h2><div class="form">${field('დასახელება',inp('tp1',t.name),'full')}${field('კატეგორია',sel('tp2',['ბრძანება','ხელშეკრულება','ცნობა','გაფრთხილება','შეთანხმება','სხვა'].map(x=>[x,x]),t.cat))}${field('ტექსტი (ცვლადები ფიგურულ ფრჩხილებში)',`<textarea id="tp3" style="min-height:300px;font-family:monospace;font-size:13px">${esc(t.body)}</textarea>`,'full')}</div><div class="row" style="margin-top:12px"><button class="btn primary" onclick="saveTpl2('${id||''}')">შენახვა</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`)}
async function saveTpl2(id){const t={name:val('tp1').trim(),cat:val('tp2'),body:val('tp3')};if(!t.name||!t.body){toast('შეავსე');return}
  if(!col.templates.length){for(const d of DEFAULT_TPLS)if(d.id!==id)await dbSet('templates',d.id,{name:d.name,cat:d.cat,body:d.body})}
  await dbSet('templates',id||uid(),t);await audit('tpl.save',t.name);closeModal();toast('შენახულია')}
function askYes(q,fn){S._yes=typeof fn==='function'?fn:new Function('return ('+fn+')')();openModal(`<h2>${esc(q)}</h2><div class="row" style="margin-top:12px"><button class="btn danger" onclick="closeModal();S._yes()">კი</button><button class="btn" onclick="closeModal()">არა</button></div>`)}
function delTpl(id){askYes('წავშალო შაბლონი?',async()=>{await dbDel('templates',id);toast('წაიშალა')})}
function genModal(tid,eid){const tpls=allTpls();tid=tid||tpls[0].id;const t=tpls.find(x=>x.id===tid);const emps=(isAdmin()?col.employees:myTeam()).slice().sort((a,b)=>empName(a).localeCompare(empName(b)));eid=eid||emps[0].id;
  const need=k=>t.body.includes('{'+k+'}');const n=col.gendocs.length+1;
  openModal(`<h2>დოკუმენტის გენერაცია</h2><div class="form">${field('შაბლონი',sel('g1',tpls.map(x=>[x.id,x.name]),tid,`onchange="genModal(this.value,val('g2'))"`),'full')}${field('თანამშრომელი',sel('g2',emps.map(e=>[e.id,empName(e)+(e.status!=='active'?' (გათავ.)':'')]),eid,`onchange="genModal(val('g1'),this.value)"`),'full')}
  ${need('ნომერი')?field('დოკუმენტის №',inp('g3',String(n).padStart(3,'0')+'/'+todayISO().slice(0,4))):''}${need('თარიღი_დან')?field('თარიღი დან',inp('g4',todayISO(),'date')):''}${need('თარიღი_მდე')?field('თარიღი მდე',inp('g5',todayISO(),'date')):''}${need('დღეები')?field('დღეები',inp('g6','','number')):''}${need('ტექსტი')?field('დამატებითი ტექსტი','<textarea id="g7"></textarea>','full'):''}</div>
  <div class="row" style="margin-top:12px"><button class="btn" onclick="genPreview()">წინასწარი ნახვა</button><button class="btn primary" onclick="genSave()">შექმნა და შენახვა</button><button class="btn" onclick="closeModal()">დახურვა</button></div><pre id="gprev" style="white-space:pre-wrap;font-family:inherit;background:var(--surface2);padding:12px;border-radius:8px;margin-top:12px;display:none;max-height:50vh;overflow:auto"></pre>`)}
function genExtra(){const x={};const g=(id,k)=>{const el=document.getElementById(id);if(el&&el.value)x[k]=el.type==='date'?fmt(el.value):el.value};g('g3','ნომერი');g('g4','თარიღი_დან');g('g5','თარიღი_მდე');g('g6','დღეები');g('g7','ტექსტი');return x}
function genText(){const t=allTpls().find(x=>x.id===val('g1'));const e=empOf(val('g2'));return {t,e,text:fillTpl(t.body,e,genExtra())}}
function genPreview(){const {text}=genText();const p=document.getElementById('gprev');p.style.display='block';p.textContent=text}
async function genSave(){const {t,e,text}=genText();const ex=genExtra();const d={templateId:t.id,title:t.name+(ex['ნომერი']?' № '+ex['ნომერი']:''),cat:t.cat,employeeId:e.id,text,at:new Date().toISOString(),by:S.emp.id,status:'draft'};const id=uid();await dbSet('gendocs',id,d);await audit('doc.generate',`${d.title} — ${empName(e)}`);closeModal();toast('დოკუმენტი შეიქმნა');go('gendocs')}
EXTRA_VIEWS.gendocs=function(){const mine=!isMgr();const scope=isAdmin()?null:mine?new Set([S.emp.id]):new Set(myTeam().map(e=>e.id).concat(S.emp.id));const q=S.gq||'';
  const list=col.gendocs.filter(d=>(!scope||scope.has(d.employeeId))&&(!q||d.employeeId===q)).sort((a,b)=>b.at.localeCompare(a.at));
  return `<div class="page-head"><h1>გენერირებული დოკუმენტები <span class="muted">${list.length}</span></h1><div class="actions">${isMgr()?`<button class="btn primary" onclick="genModal()">+ გენერაცია</button>`:''}</div></div>
  ${isMgr()?`<div class="row" style="margin-bottom:12px">${sel('gq',[['','ყველა თანამშრომელი'],...col.employees.map(e=>[e.id,empName(e)])],q,'onchange="S.gq=this.value;render()" style="max-width:280px"')}</div>`:''}
  ${table(['დოკუმენტი','თანამშრომელი','~კატეგორია','თარიღი','სტატუსი',''],list.map(d=>`<tr><td><strong>${esc(d.title)}</strong></td><td>${esc(empName(empOf(d.employeeId)))}</td><td>${esc(d.cat)}</td><td class="num">${fmt(tbDay(d.at))}</td><td>${d.status==='signed'?'<span class="pill ok">ხელმოწერილი</span>':d.status==='sent'?'<span class="pill info">გაგზავნილი</span>':'<span class="pill n">პროექტი</span>'}</td><td><div class="actions"><button class="btn sm" onclick="viewGen('${d.id}')">ნახვა</button></div></td></tr>`))}`};
function viewGen(id){const d=byId('gendocs',id);const mine=d.employeeId===S.emp.id;
  openModal(`<div class="row spread"><h2>${esc(d.title)}</h2><span class="small muted">${fmt(tbDay(d.at))}</span></div><pre style="white-space:pre-wrap;font-family:inherit;background:var(--surface2);padding:14px;border-radius:8px;max-height:55vh;overflow:auto">${esc(d.text)}</pre>
  <div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="btn" onclick="genDownload('${d.id}')">გადმოწერა (.doc)</button><button class="btn" onclick="genPrint('${d.id}')">ბეჭდვა</button><button class="btn" onclick="genCopy('${d.id}')">კოპირება</button>
  ${isMgr()&&d.status==='draft'?`<button class="btn primary" onclick="genStatus('${d.id}','sent')">გაგზავნა თანამშრომელს</button>`:''}${mine&&d.status==='sent'?`<button class="btn primary" onclick="genStatus('${d.id}','signed')">გავეცანი და ვადასტურებ</button>`:''}${isAdmin()?`<button class="btn danger" onclick="genDel('${d.id}')">წაშლა</button>`:''}<button class="btn" onclick="closeModal()">დახურვა</button></div>`)}
const genHtml=d=>`<!doctype html><html><head><meta charset="utf-8"><title>${esc(d.title)}</title><style>body{font-family:'Sylfaen','Noto Sans Georgian',Arial,sans-serif;font-size:12pt;line-height:1.5;max-width:700px;margin:40px auto;white-space:pre-wrap}</style></head><body>${esc(d.text)}</body></html>`;
async function genDownload(id){const d=byId('gendocs',id);let dl=null;try{dl=await claude.use('downloads')}catch(e){}if(dl){try{await dl.save({filename:d.title.replace(/[\/\\:*?"<>|]/g,'-')+'.doc',data:genHtml(d),type:'application/msword'});toast('შენახულია')}catch(e){toast('გაუქმდა')}}else genCopy(id)}
function genPrint(id){const d=byId('gendocs',id);const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';document.body.appendChild(f);f.contentDocument.write(genHtml(d));f.contentDocument.close();setTimeout(()=>{try{f.contentWindow.print()}catch(e){toast('ბეჭდვა ამ გარემოში მიუწვდომელია')}setTimeout(()=>f.remove(),2000)},300)}
async function genCopy(id){const d=byId('gendocs',id);try{await navigator.clipboard.writeText(d.text);toast('დაკოპირდა')}catch(e){toast('ვერ დაკოპირდა')}}
async function genStatus(id,st){const d=byId('gendocs',id);await dbSet('gendocs',id,{...d,status:st,[st+'At']:new Date().toISOString()});if(st==='sent')await notify(d.employeeId,`დოკუმენტი გასაცნობად: ${d.title}`,'info');if(st==='signed'&&d.by)await notifyM(d.by,`${empName(S.emp)} დაადასტურა: ${d.title}`,'ok');await audit('doc.'+st,d.title);closeModal();toast('შესრულდა')}
function genDel(id){askYes('წავშალო დოკუმენტი?',async()=>{await dbDel('gendocs',id)})}
/* ===================== MODULE C: payroll ===================== */
Object.assign(ICONS,{payroll:I('<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>'),payslip:I('<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/>')});
EXTRA_NAV.reports.push(['payroll','ხელფასები',0,isAdmin],['payslip','ჩემი ხელფასი',0,()=>!isAdmin()]);
const taxRate=()=>settings().incomeTax??20,pensRate=()=>settings().pensionRate??2;
const r2=n=>Math.round((n||0)*100)/100;
function workDaysInMonth(m){const [y,mo]=m.split('-');const dim=new Date(+y,+mo,0).getDate();let n=0;for(let i=1;i<=dim;i++)if(isWorkDay(m+'-'+pad(i)))n++;return n}
function calcRow(e,m,prev){const s=settings();const ts=tsRow(e,m);const wd=workDaysInMonth(m)||22;const items=e.benefits||[];
  const bonus=items.filter(x=>x.type==='bonus').reduce((n,x)=>n+(+x.amount||0),0);
  const dedRec=items.filter(x=>x.type==='deduction').map(x=>({name:x.name||'დაქვითვა',amount:r2(+x.amount||0),rec:true}));
  const dedOne=(prev&&Array.isArray(prev.dedItems))?prev.dedItems.filter(d=>!d.rec):[];
  const dedItems=[...dedRec,...dedOne];const ded=r2(dedItems.reduce((n,d)=>n+(+d.amount||0),0));
  const base=e.payType==='hourly'?r2((e.hourlyRate||hourlyRate(e))*ts.worked):empSalary(e);
  const dayRate=e.payType==='hourly'?0:empSalary(e)/wd;const unpaidDed=r2(dayRate*ts.unpaid);const sickDed=s.sickPaid?0:r2(dayRate*ts.sick);
  const otRate=e.payType==='hourly'?(e.hourlyRate||hourlyRate(e)):hourlyRate(e);
  const cashHours=ts.otCash??ts.ot,otPay=r2(cashHours*otRate*(s.overtimeRate||1.25));
  const addHours=prev&&prev.addHours!=null?prev.addHours:0;const addPay=r2(addHours*otRate);
  const r={base,payType:e.payType==='hourly'?'hourly':'fixed',hourlyPayRate:otRate,overtimeFactor:s.overtimeRate||1.25,workedHours:ts.worked,unpaidDays:ts.unpaid,unpaidDed,sickDays:ts.sick,sickDed,addHours,addPay,otHours:cashHours,otRestHours:ts.otRest||0,otPay,bonus:prev&&prev.bonusManual!=null?prev.bonusManual:bonus,deduction:ded,dedItems,note:prev?prev.note||'':'',pension:e.pensionPayer!==false,taxFree:e.taxType==='none',bonusManual:prev?prev.bonusManual:null};
  return finRow(r)}
function finRow(r){r.addPay=r.addPay||0;r.gross=r2(r.base-r.unpaidDed-r.sickDed+r.addPay+r.otPay+r.bonus-r.deduction);r.pensEmp=r.pension?r2(r.gross*pensRate()/100):0;r.pensEmpl=r.pensEmp;r.tax=r.taxFree?0:r2((r.gross-r.pensEmp)*taxRate()/100);r.net=r2(r.gross-r.pensEmp-r.tax);return r}
function sheetOf(m){return byId('payroll',m)}
function mayEditPayroll(){
  return Boolean(S.me&&S.emp&&S.workspace==='admin'&&!S.viewAs&&!S.readOnly&&isAdmin());
}
function payrollKey(value){
  return JSON.stringify(value,(_key,item)=>item&&typeof item==='object'&&!Array.isArray(item)
    ? Object.fromEntries(Object.keys(item).sort().map(key=>[key,item[key]])) : item);
}
function payrollRowBasis(sheet,eid){
  return payrollKey([sheet.builtAt??null,sheet.approvedAt??null,sheet.revision??null,sheet.rows?.[eid]]);
}
function payrollEditTerms(employee,config,units){
  if(!employee)return null;
  const unit=units.find(row=>row.id===employee.unitId);
  return payrollKey([employee.payType,employee.hourlyRate,employee.salary,employee.workRate,employee.unitId,unit?.salary,
    employee.benefits,config?.overtimeRate??1.25,config?.incomeTax??20,config?.pensionRate??2]);
}
function payrollEmployedInMonth(e,from,to,alreadyListed){
  if(!['active','terminated','decret'].includes(e.status))return false;
  // The current maternity interval has its own workflow. A prior month can still contain employment.
  if(e.status==='decret'&&(!e.decretFrom||e.decretFrom<=to&&(!e.decretTo||e.decretTo>=from)))return false;
  const periods=Array.isArray(e.employmentPeriods)&&e.employmentPeriods.length?e.employmentPeriods:
    [{from:e.hireDate,to:e.status==='terminated'?e.terminatedAt:null}];
  return periods.some(p=>{
    if(!p)return false;
    const end=p.to||(e.status==='terminated'?e.terminatedAt:null);
    if(end&&end<from||e.status==='terminated'&&!end)return false;
    if(p.from)return p.from<=to;
    // Undated legacy employment retains an existing draft row or the current active month.
    return alreadyListed||(e.status==='active'&&todayISO().slice(0,7)===from.slice(0,7))||
      col.attendance.some(a=>a.employeeId===e.id&&a.date>=from&&a.date<=to&&HRWorktime.isRecorded(a));
  });
}
async function buildSheet(m){
  if(!mayEditPayroll())return;
  const from=m+'-01',start=HRWorktime.dayStart(from);if(!Number.isFinite(start))return;
  const next=HRWorktime.dayOf(start+32*86400000).slice(0,7)+'-01',to=HRWorktime.dayOf(HRWorktime.dayStart(next)-86400000);
  const old=sheetOf(m);
  if(old?.status==='approved'){toast('დამტკიცებული უწყისი არ იცვლება');return;}
  const before=payrollKey(old||null),rows={};
  for(const e of col.employees)if(payrollEmployedInMonth(e,from,to,Boolean(old?.rows?.[e.id])))rows[e.id]=calcRow(e,m,old?.rows?.[e.id]);
  const at=new Date().toISOString(),actor=S.emp.id;
  try{
    await commitHRWorkspace(['payroll','audit'],draft=>{
      const index=draft.payroll.findIndex(sh=>sh.id===m);
      const current=draft.payroll[index];
      if(current?.status==='approved'||payrollKey(current||null)!==before)throw Error('payroll-changed');
      const sheet={id:m,month:m,status:'draft',rows,builtAt:at,by:actor};
      if(index<0)draft.payroll.push(sheet);else draft.payroll[index]=sheet;
      draft.audit.push({id:uid(),at,by:actor,byName:empName(S.emp),action:'payroll.build',detail:m});
    },mayEditPayroll);
  }catch(error){toast(error.message==='payroll-changed'?'უწყისი სხვა მომხმარებელმა შეცვალა. ხელახლა გახსენი.':'უწყისი ვერ შეინახა. ხელახლა გახსენი და სცადე.');return;}
  toast('უწყისი დათვლილია');render();
}
async function approveSheet(m){const sh=sheetOf(m);if(!sh)return;askYes('დავამტკიცო '+m+' უწყისი? შემდეგ ცვლილება ვეღარ მოხდება.',async()=>{await dbSet('payroll',m,{...sh,status:'approved',approvedAt:new Date().toISOString(),approvedBy:S.emp.id});await audit('payroll.approve',m);for(const id of Object.keys(sh.rows))await notify(id,'ხელფასის უწყისი '+m+' დამტკიცდა — იხილე „ჩემი ხელფასი“','ok');toast('დამტკიცდა')})}
async function unapproveSheet(m){const sh=sheetOf(m);await dbSet('payroll',m,{...sh,status:'draft'});await audit('payroll.unapprove',m)}
function rowModal(m,eid){
  const sheet=sheetOf(m),r=sheet?.rows?.[eid];
  if(!mayEditPayroll()||sheet?.status!=='draft'||!r){toast('რედაქტირებისთვის გახსენი მიმდინარე სამუშაო უწყისი');return;}
  S._rowEdit={m,eid,account:S.me.id,actor:S.emp.id,basis:payrollRowBasis(sheet,eid),terms:payrollEditTerms(empOf(eid),settings(),col.units),bonus:r.bonus,addHours:r.addHours||0,
    otHours:r.otHours,base:r.base,note:r.note||'',ded:(r.dedItems||[]).map(d=>({...d}))};
  openModal(rowModalHTML());
}
function rowModalHTML(){const E=S._rowEdit;const e=empOf(E.eid);
  const dedRows=E.ded.map((d,i)=>`<div class="row" style="margin-top:6px;gap:6px;align-items:center"><input id="de_n${i}" value="${esc(d.name||'')}" placeholder="მიზეზი (დაგვიანება, დაზიანება…)" style="flex:1" ${d.rec?'disabled':''}><input id="de_a${i}" type="number" step="0.01" value="${d.amount}" style="max-width:110px" ${d.rec?'disabled':''}>${d.rec?'<span class="pill" title="მუდმივი — ტაბი „დანამატები“" style="font-size:11px">ავტო</span>':`<button class="btn sm danger" onclick="rowDedDel(${i})">✕</button>`}</div>`).join('');
  const dedTot=r2(E.ded.reduce((n,d)=>n+(+d.amount||0),0));
  return `<h2>${esc(empName(e))} — ${E.m}</h2><div class="form">${field('ბონუსი / დანამატი (₾)',inp('pr1',E.bonus,'number','step="0.01"'))}${field('დამატებითი სთ (ტარიფით ×1)',inp('pr6',E.addHours,'number','step="0.5"'))}${field('ფულადი ზეგანაკვეთური სთ (×'+(settings().overtimeRate||1.25)+')',inp('pr3',E.otHours,'number','step="0.5"'))}${field('საბაზო (₾)',inp('pr4',E.base,'number','step="0.01"'))}${field('შენიშვნა',inp('pr5',E.note),'full')}</div>
  <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--line)"><div class="row spread" style="margin-bottom:2px"><b class="small">დაქვითვები (სახელით)</b><span class="small muted">სულ ${money(dedTot)}</span></div><div id="dedbox">${dedRows||'<p class="muted small" style="margin:4px 0">არ არის — დაამატე დასახელებით</p>'}</div><button class="btn sm" style="margin-top:8px" onclick="rowDedAdd()">+ დაქვითვის დამატება</button></div>
  <div class="row" style="margin-top:14px"><button class="btn primary" onclick="saveRow()">შენახვა</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`}
function rowSync(){const E=S._rowEdit;if(!E)return;if($('#pr1'))E.bonus=+val('pr1')||0;if($('#pr6'))E.addHours=+val('pr6')||0;if($('#pr3'))E.otHours=+val('pr3')||0;if($('#pr4'))E.base=+val('pr4')||0;if($('#pr5'))E.note=val('pr5')||'';E.ded=E.ded.map((d,i)=>$('#de_a'+i)?{name:val('de_n'+i),amount:+val('de_a'+i)||0,rec:d.rec}:d)}
window.rowDedAdd=function(){rowSync();S._rowEdit.ded.push({name:'',amount:0});openModal(rowModalHTML())}
window.rowDedDel=function(i){rowSync();S._rowEdit.ded.splice(i,1);openModal(rowModalHTML())}
async function saveRow(){
  rowSync();
  const E=S._rowEdit;
  if(!E||!mayEditPayroll()||E.account!==S.me.id||E.actor!==S.emp.id)return;
  const guard=()=>mayEditPayroll()&&S._rowEdit===E&&S.me.id===E.account&&S.emp.id===E.actor;
  const e=empOf(E.eid);
  if(!e)return;
  const edit={bonus:+E.bonus||0,otHours:+E.otHours||0,addHours:+E.addHours||0,base:+E.base||0,note:E.note||'',
    dedItems:E.ded.filter(d=>d.name?.trim()||d.amount).map(d=>({...d,name:(d.name||'დაქვითვა').trim(),amount:r2(+d.amount||0),rec:!!d.rec}))};
  try{
    await commitHRWorkspace(['payroll'],draft=>{
      const sheet=draft.payroll.find(sh=>sh.id===E.m);
      if(sheet?.status!=='draft'||!sheet.rows?.[E.eid]||payrollRowBasis(sheet,E.eid)!==E.basis)throw Error('payroll-changed');
      const employee=draft.employees?.find(x=>x.id===E.eid);
      const config=draft.settings?.find(x=>x.id==='main')||{};
      // The displayed rates come from these same records. Reject a concurrent change to the pay inputs.
      if(!employee||payrollEditTerms(employee,config,draft.units)!==E.terms||payrollEditTerms(e,settings(),col.units)!==E.terms)throw Error('payroll-changed');
      const row={...sheet.rows[E.eid],...edit},rate=e.payType==='hourly'&&Number(e.hourlyRate)>0?Number(e.hourlyRate):hourlyRate(e);
      const automatic=(e.benefits||[]).filter(x=>x.type==='bonus').reduce((sum,x)=>sum+(+x.amount||0),0);
      row.bonusManual=row.bonus===automatic?null:row.bonus;
      row.hourlyPayRate=rate;row.payType=e.payType==='hourly'?'hourly':'fixed';row.overtimeFactor=config.overtimeRate||1.25;
      row.otPay=r2(row.otHours*rate*row.overtimeFactor);row.addPay=r2(row.addHours*rate);
      row.deduction=r2(row.dedItems.reduce((sum,d)=>sum+d.amount,0));row.editRevision=(Number(row.editRevision)||0)+1;
      sheet.rows[E.eid]=finRow(row);
    },guard,[['employees',E.eid],['settings','main'],...(e.unitId?[['units',e.unitId]]:[])]);
  }catch(error){if(guard())toast(error.message==='payroll-changed'?'უწყისი ან ანაზღაურების მონაცემები შეიცვალა. ხელახლა გახსენი ჩანაწერი.':'ჩანაწერი ვერ შეინახა. გახსენი უწყისი და სცადე ხელახლა.');return;}
  if(guard()){S._rowEdit=null;closeModal();toast('შენახულია');}
}
EXTRA_VIEWS.payroll=function(){const m=S.month;const t=S.tab.pay||'sheet';const sh=sheetOf(m);const s=settings();
  const tabs=`<div class="tabs">${[['sheet','1 · უწყისი'],['items','2 · დანამატები'],['bank','3 · ბანკის ფაილი'],['acc','4 · ბუღალტერია']].map(x=>`<button class="${t===x[0]?'active':''}" onclick="S.tab.pay='${x[0]}';render()">${x[1]}</button>`).join('')}</div>`;
  const head=`<div class="page-head"><h1>ხელფასები</h1><div class="actions"><input type="month" value="${m}" onchange="S.month=this.value;render()" style="width:auto">${sh?`<span class="pill ${sh.status==='approved'?'ok':'warn'}">${sh.status==='approved'?'დამტკიცებული '+fmt(sh.approvedAt.slice(0,10)):'პროექტი'}</span>`:''}${t==='sheet'?(sh&&sh.status==='approved'?`<button class="btn" onclick="unapproveSheet('${m}')">დამტკიცების გაუქმება</button>`:`<button class="btn" onclick="buildSheet('${m}')">${sh?'გადათვლა':'უწყისის დათვლა'}</button>${sh?`<button class="btn primary" onclick="approveSheet('${m}')">დამტკიცება</button>`:''}`):''}<button class="btn" onclick="exportCsv('payroll_${t}')">${t==='bank'?'CSV (ბანკისთვის)':'Excel'}</button></div></div>${tabs}`;
  if(t==='sheet'){if(!sh)return head+`<div class="card empty">ამ თვის უწყისი არ არის. დააჭირე „უწყისის დათვლა“ — სისტემა ტაბელიდან აიღებს ნამუშევარ დროს, უხელფასო დღეებს, ბიულეტენს, დადასტურებულ ზეგანაკვეთურს და თანამშრომლის დანამატებს.</div>`;
    const rows=Object.entries(sh.rows).map(([id,r])=>({e:empOf(id)||{id,firstName:'?',lastName:''},r})).sort((a,b)=>empName(a.e).localeCompare(empName(b.e)));const T=k=>r2(rows.reduce((n,x)=>n+(x.r[k]||0),0));
    return head+`<div class="help">საშემოსავლო ${taxRate()}% · საპენსიო ${pensRate()}% დასაქმებული + ${pensRate()}% დამსაქმებელი · ზეგანაკვეთური ×${s.overtimeRate} · ბიულეტენი: ${s.sickPaid?'ანაზღაურებადი':'არაანაზღაურებადი (დაქვითვა)'} · სამუშაო დღე თვეში: ${workDaysInMonth(m)}</div>`+
    table(['თანამშრომელი','#საბაზო','#უხელფ. დღე','#ბიულ. დღე','#დამატ. სთ','#დამატ. ₾','#ზეგან. სთ','#ზეგან. ₾','#ბონუსი','#დაქვითვა','#დარიცხული','#საპენსიო','#საშემოს.','#ხელზე',''],rows.map(({e,r})=>`<tr><td><strong>${esc(empName(e))}</strong>${e.status==='terminated'?' <span class="pill bad">გათავ.</span>':''}<div class="small muted">${esc(unitName(e.unitId))}</div></td><td class="r num">${money(r.base)}</td><td class="r num">${r.unpaidDays?r.unpaidDays+' (−'+money(r.unpaidDed)+')':'—'}</td><td class="r num">${r.sickDays?r.sickDays+(r.sickDed?' (−'+money(r.sickDed)+')':''):'—'}</td><td class="r num">${r.addHours||'—'}</td><td class="r num">${r.addPay?money(r.addPay):'—'}</td><td class="r num">${r.otHours||'—'}${r.otRestHours?' ფულადი<br>'+r.otRestHours+' დასვენებით':''}</td><td class="r num">${r.otPay?money(r.otPay):'—'}</td><td class="r num">${r.bonus?money(r.bonus):'—'}</td><td class="r num">${r.deduction?money(r.deduction)+((r.dedItems&&r.dedItems.length)?'<div class="small muted">'+r.dedItems.map(d=>esc(d.name||'—')).join(', ')+'</div>':''):'—'}</td><td class="r num">${money(r.gross)}</td><td class="r num">${r.pension?money(r.pensEmp):'—'}</td><td class="r num">${r.taxFree?'—':money(r.tax)}</td><td class="r num"><strong>${money(r.net)}</strong></td><td>${sh.status!=='approved'?`<button class="btn sm" onclick="rowModal('${m}','${e.id}')">რედ.</button>`:''}</td></tr>`).concat([`<tr style="font-weight:600;background:var(--surface2)"><td>სულ ${rows.length}</td><td class="r num">${money(T('base'))}</td><td></td><td></td><td class="r num">${T('addHours')||''}</td><td class="r num">${money(T('addPay'))}</td><td class="r num">${T('otHours')}</td><td class="r num">${money(T('otPay'))}</td><td class="r num">${money(T('bonus'))}</td><td class="r num">${money(T('deduction'))}</td><td class="r num">${money(T('gross'))}</td><td class="r num">${money(T('pensEmp'))}</td><td class="r num">${money(T('tax'))}</td><td class="r num">${money(T('net'))}</td><td></td></tr>`]))}
  if(t==='items'){const emps=activeEmps().sort((a,b)=>empName(a).localeCompare(empName(b)));return head+`<div class="help">მუდმივი დანამატები და დაქვითვები, რომლებიც ყოველ თვე ავტომატურად შედის უწყისში (მაგ. ტრანსპორტის ხარჯი, კვება, ავანსის დაფარვა, ალიმენტი).</div>`+table(['თანამშრომელი','ანაზღაურება','დანამატები','დაქვითვები',''],emps.map(e=>{const it=e.benefits||[];const f=t=>it.filter(x=>x.type===t).map(x=>`${esc(x.name)} ${money(+x.amount)}`).join('<br>')||'—';return `<tr><td><strong>${esc(empName(e))}</strong><div class="small muted">${esc(unitName(e.unitId))}</div></td><td class="num">${e.payType==='hourly'?'საათობრივი '+money(e.hourlyRate||hourlyRate(e))+'/სთ':'ფიქს. '+money(empSalary(e))}</td><td class="small">${f('bonus')}</td><td class="small">${f('deduction')}</td><td><button class="btn sm" onclick="itemsModal('${e.id}')">რედ.</button></td></tr>`}))}
  if(t==='bank'){if(!sh)return head+'<div class="card empty">ჯერ დათვალე უწყისი</div>';const bank=S.bank||'tbc';const rows=Object.entries(sh.rows).map(([id,r])=>({e:empOf(id),r})).filter(x=>x.e&&x.r.net>0);
    return head+`<div class="row" style="margin-bottom:10px">${sel('bk',[['tbc','თიბისი ბანკი (მასობრივი გადარიცხვა)'],['bog','საქართველოს ბანკი (Excel იმპორტი)']],bank,'onchange="S.bank=this.value;render()" style="max-width:360px"')}<span class="small muted">${sh.status==='approved'?'':'⚠ უწყისი ჯერ არ არის დამტკიცებული'}</span></div>`+
    (bank==='tbc'?table(['ანგარიშის ნომერი (IBAN)','მიმღების სახელი','#ავანსი','#ჩასარიცხი','ვალუტა','დანიშნულება'],rows.map(({e,r})=>`<tr><td class="num">${e.iban?esc(e.iban):'<span class="pill bad">IBAN არ არის</span>'}</td><td>${esc(empName(e))}</td><td class="r num">${advTotal(e,m)?('−'+advTotal(e,m).toFixed(2)):'—'}</td><td class="r num">${Math.max(0,r2(r.net-advTotal(e,m))).toFixed(2)}</td><td>GEL</td><td>ხელფასი ${m}</td></tr>`)):table(['IBAN','სახელი','გვარი','#ჩასარიცხი','დანიშნულება','პ/ნ'],rows.map(({e,r})=>`<tr><td class="num">${e.iban?esc(e.iban):'<span class="pill bad">IBAN არ არის</span>'}</td><td>${esc(e.firstName)}</td><td>${esc(e.lastName)}</td><td class="r num">${Math.max(0,r2(r.net-advTotal(e,m))).toFixed(2)}</td><td>ხელფასი ${m}</td><td class="num">${esc(e.pid||'')}</td></tr>`)))+`<div class="help">სულ ${rows.length} გადარიცხვა, ${money(rows.reduce((n,x)=>n+Math.max(0,r2(x.r.net-advTotal(x.e,m))),0))}${advList(m).length?' · ავანსი გამოკლებული '+money(advList(m).reduce((n,a)=>n+(+a.amount||0),0)):''}. ჩამოტვირთე ბანკის CSV ფაილი და ატვირთე ინტერნეტბანკში.</div>`}
  if(t==='acc'){const months=col.payroll.slice().sort((a,b)=>b.month.localeCompare(a.month));return head+table(['თვე','სტატუსი','#თანამშრ.','#დარიცხული','#საპენსიო (დასაქმ.)','#საპენსიო (დამსაქმ.)','#საშემოსავლო','#ხელზე','#სულ ხარჯი'],months.map(sh=>{const R=Object.values(sh.rows);const T=k=>r2(R.reduce((n,r)=>n+(r[k]||0),0));return `<tr><td class="num"><strong>${sh.month}</strong></td><td>${sh.status==='approved'?'<span class="pill ok">დამტკიცებული</span>':'<span class="pill warn">პროექტი</span>'}</td><td class="r num">${R.length}</td><td class="r num">${money(T('gross'))}</td><td class="r num">${money(T('pensEmp'))}</td><td class="r num">${money(T('pensEmpl'))}</td><td class="r num">${money(T('tax'))}</td><td class="r num">${money(T('net'))}</td><td class="r num"><strong>${money(T('gross')+T('pensEmpl'))}</strong></td></tr>`}))+(sh?`<div class="card" style="margin-top:14px"><h2>${m} — ობიექტების მიხედვით</h2>${table(['ობიექტი','#თანამშრ.','#დარიცხული','#საშემოს.','#საპენსიო 2+2','#ხელზე'],col.units.filter(u=>u.type!=='org').map(u=>{const R=Object.entries(sh.rows).filter(([id])=>(empOf(id)||{}).unitId===u.id).map(x=>x[1]);if(!R.length)return null;const T=k=>r2(R.reduce((n,r)=>n+(r[k]||0),0));return `<tr><td>${esc(u.name)}</td><td class="r num">${R.length}</td><td class="r num">${money(T('gross'))}</td><td class="r num">${money(T('tax'))}</td><td class="r num">${money(T('pensEmp')*2)}</td><td class="r num">${money(T('net'))}</td></tr>`}).filter(Boolean))}<div class="help">დეკლარაციისთვის: საშემოსავლო გადასახადი და საპენსიო შენატანი გადაიხდება მომდევნო თვის 15 რიცხვამდე (rs.ge-ზე ყოველთვიური დეკლარაცია). საპენსიო: 2% დასაქმებული + 2% დამსაქმებელი + 2% სახელმწიფო.</div></div>`:'')}
  return head};
function itemsModal(eid){const e=empOf(eid);const it=(e.benefits||[]).slice();S._items=it;
  const rowsH=it.map((x,i)=>`<div class="row" style="margin-top:6px"><select id="bi_t${i}" style="max-width:150px"><option value="bonus" ${x.type==='bonus'?'selected':''}>დანამატი</option><option value="deduction" ${x.type==='deduction'?'selected':''}>დაქვითვა</option></select><input id="bi_n${i}" value="${esc(x.name)}" placeholder="დასახელება"><input id="bi_a${i}" type="number" step="0.01" value="${x.amount}" style="max-width:110px"><button class="btn sm danger" onclick="S._items.splice(${i},1);itemsModal2('${eid}')">✕</button></div>`).join('');
  openModal(`<h2>${esc(empName(e))} — დანამატები/დაქვითვები</h2><div id="bi">${rowsH||'<p class="muted small">არ არის</p>'}</div><div class="row" style="margin-top:10px"><button class="btn sm" onclick="itemsCollect();S._items.push({type:'bonus',name:'',amount:0});itemsModal2('${eid}')">+ დამატება</button></div><div class="row" style="margin-top:12px"><button class="btn primary" onclick="saveItems('${eid}')">შენახვა</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`)}
function itemsCollect(){S._items=S._items.map((x,i)=>document.getElementById('bi_a'+i)?{type:val('bi_t'+i),name:val('bi_n'+i),amount:+val('bi_a'+i)||0}:x)}
function itemsModal2(eid){const keep=S._items;const e=empOf(eid);e.benefits=keep;itemsModal(eid)}
async function saveItems(eid){itemsCollect();const e=empOf(eid);await dbSet('employees',eid,{...e,benefits:S._items.filter(x=>x.name)});await audit('emp.update',`${empName(e)}: დანამატები`);closeModal();toast('შენახულია')}
EXTRA_VIEWS.payslip=function(){const sheets=col.payroll.filter(sh=>sh.status==='approved'&&sh.rows[S.emp.id]).sort((a,b)=>b.month.localeCompare(a.month));const m=S.payM||(sheets[0]&&sheets[0].month);const sh=sheets.find(x=>x.month===m);
  if(!sh)return `<div class="page-head"><h1>ჩემი ხელფასი</h1></div><div class="card empty">დამტკიცებული უწყისი ჯერ არ არის</div>`;const r=sh.rows[S.emp.id];const line=(l,v,b)=>`<div class="row spread" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>${l}</span><span class="num" ${b?'style="font-weight:700"':''}>${v}</span></div>`;
  return `<div class="page-head"><h1>ჩემი ხელფასი</h1>${sel('pm',sheets.map(x=>[x.month,x.month]),m,'onchange="S.payM=this.value;render()" style="width:auto"')}</div><div class="card" style="max-width:520px"><h2>საანგარიშო ფურცელი — ${m}</h2><div class="small muted" style="margin-bottom:10px">${esc(empName(S.emp))} · ${esc(posName(S.emp.positionId))} · ${esc(unitName(S.emp.unitId))}</div>
  ${line('საბაზო ანაზღაურება',money(r.base))}${r.unpaidDed?line(`უხელფასო შვებულება (${r.unpaidDays} დღე)`,'−'+money(r.unpaidDed)):''}${r.sickDed?line(`ბიულეტენი (${r.sickDays} დღე)`,'−'+money(r.sickDed)):''}${r.otPay?line(`ზეგანაკვეთური (${r.otHours} სთ)`,'+'+money(r.otPay)):''}${r.bonus?line('დანამატი','+'+money(r.bonus)):''}${r.deduction?line('დაქვითვა','−'+money(r.deduction)):''}${line('დარიცხული',money(r.gross),1)}${r.pension?line(`საპენსიო შენატანი ${pensRate()}%`,'−'+money(r.pensEmp)):''}${line(`საშემოსავლო გადასახადი ${taxRate()}%`,'−'+money(r.tax))}${line('ხელზე ასაღები',money(r.net),1)}
  ${r.note?`<div class="small muted" style="margin-top:8px">შენიშვნა: ${esc(r.note)}</div>`:''}<div class="small muted" style="margin-top:8px">დამტკიცებულია ${fmt(sh.approvedAt.slice(0,10))}</div></div>`};
/* settings: tax fields */
{const _sv=settingsView;settingsView=function(){const s=settings();let h=_sv();return h.replace('</div></div>',`${field('საშემოსავლო გადასახადი (%)',inp('cx1',s.incomeTax??20,'number'))}${field('საპენსიო შენატანი (%)',inp('cx2',s.pensionRate??2,'number'))}${field('ბიულეტენი ანაზღაურდება დამსაქმებლის მიერ',sel('cx3',[['0','არა (კოდექსის მინიმუმი)'],['1','კი']],s.sickPaid?'1':'0'))}</div></div>`)};
 const _ss=saveSettings;saveSettings=async function(){S._sx={incomeTax:+val('cx1')||20,pensionRate:+val('cx2')||2,sickPaid:val('cx3')==='1'};await _ss()};
 const _ds=dbSet;dbSet=async function(c,id,d){if(c==='settings'&&S._sx){d={...d,...S._sx};S._sx=null}return _ds(c,id,d)}}
/* ===================== SMS gateway hook ===================== */
function hrSimulatedWorkspace(){return !!globalThis.HRSimulation||!!globalThis.GHRDemoStorageKey||settings().demoWorkspace===true;}
async function sendSms(employeeId,text,src){const s=settings();const e=empOf(employeeId);const phone=e&&e.phone||'';const rec={employeeId,phone,text,at:new Date().toISOString(),status:'რიგში',src:src||'',by:S.emp?S.emp.id:null};
  if(hrSimulatedWorkspace()||smsCfg().test)return smsDeliver(uid(),rec);
  if(!phone)rec.status='ნომერი არ არის';
  else if(s.smsUrl){try{const body=(s.smsBody||'{"to":"{ნომერი}","text":"{ტექსტი}","from":"{გამგზავნი}"}').replace('{ნომერი}',phone.replace(/\D/g,'')).replace('{ტექსტი}',text.replace(/"/g,'\\"')).replace('{გამგზავნი}',s.smsSender||'');
      const r=await fetch(s.smsUrl,{method:'POST',headers:{'Content-Type':'application/json',...(s.smsKey?{'Authorization':'Bearer '+s.smsKey}:{})},body});rec.status=r.ok?'გაგზავნილი':'შეცდომა '+r.status;rec.resp=(await r.text()).slice(0,200)}catch(err){rec.status='შეცდომა: '+(err.message||'ქსელი')}}
  else rec.status='რიგში (API არ არის)';
  await dbSet('sms',uid(),rec);return rec}
{const _n=notify;notify=async function(employeeId,text,type,extra){await _n(employeeId,text,type,extra);const s=settings();if(s.smsAuto&&employeeId&&!S._noSms)await sendSms(employeeId,text,'auto')}}
sendMass=async function(){const to=val('ms1'),ch=val('ms2'),text=(val('ms3')||'').trim();if(!text){toast('ტექსტი');return}let list=activeEmps();if(to.startsWith('u:'))list=list.filter(e=>e.unitId===to.slice(2));if(to.startsWith('e:'))list=list.filter(e=>e.id===to.slice(2));toast('ვაგზავნი…');S._noSms=true;
  for(const e of list){if(ch!=='sms')await notify(e.id,text,'info');if(ch!=='internal')await sendSms(e.id,text,'mass')}S._noSms=false;
  await audit('sms.mass',`${list.length} ადრესატი: ${text.slice(0,60)}`);toast(`გაიგზავნა ${list.length} ადრესატს`);S.tab.sms='log';render()};
async function testSms(){const s={...settings(),smsUrl:val('sm1').trim(),smsKey:val('sm2').trim(),smsSender:val('sm3').trim(),smsBody:val('sm4').trim()};await dbSet('settings','main',s);const r=await sendSms(S.emp.id,'CHIDO HR ტესტი '+new Date().toTimeString().slice(0,5),'test');toast('სტატუსი: '+r.status)}
{const _sv=EXTRA_VIEWS.sms;EXTRA_VIEWS.sms=function(){const s=settings();const t=S.tab.sms||'send';let h=_sv();
  const tabs=`<div class="tabs">${[['send','მასობრივი გაგზავნა'],['log','გაგზავნილი'],['api','SMS API']].map(x=>`<button class="${t===x[0]?'active':''}" onclick="S.tab.sms='${x[0]}';render()">${x[1]}</button>`).join('')}</div>`;
  h=h.replace(/<div class="tabs">[\s\S]*?<\/div>/,tabs);
  if(t==='log'){const n=col.sms.length,ok=col.sms.filter(x=>x.status==='გაგზავნილი').length;h=h.replace('<div class="table-wrap">',`<div class="row" style="margin-bottom:10px"><span class="pill n">სულ ${n}</span><span class="pill ok">გაგზავნილი ${ok}</span><span class="pill warn">რიგში ${col.sms.filter(x=>x.status.startsWith('რიგში')).length}</span><span class="pill bad">შეცდომა ${col.sms.filter(x=>x.status.startsWith('შეცდომა')||x.status==='ნომერი არ არის').length}</span><button class="btn sm" onclick="exportCsv('sms')">Excel</button></div><div class="table-wrap">`)}
  if(t==='api')h+=`<div class="card"><h2>SMS პროვაიდერის მიბმა</h2><p class="small muted">ნებისმიერი HTTP API (smsoffice.ge, Magti, Geocell, Twilio…). სისტემა აგზავნის POST JSON-ს; სხეულში ცვლადები: <code>{ნომერი}</code> <code>{ტექსტი}</code> <code>{გამგზავნი}</code>. გასაღები მიდის Authorization: Bearer ჰედერით.</p><div class="form" style="margin-top:10px">${field('API URL',inp('sm1',s.smsUrl||'','url','placeholder="https://api.provider.ge/send"'),'full')}${field('API გასაღები',inp('sm2',s.smsKey||'','password'))}${field('გამგზავნის სახელი',inp('sm3',s.smsSender||'GIFTOY'))}${field('მოთხოვნის სხეული (JSON)',`<textarea id="sm4" style="font-family:monospace;min-height:70px">${esc(s.smsBody||'{"to":"{ნომერი}","text":"{ტექსტი}","from":"{გამგზავნი}"}')}</textarea>`,'full')}
  <label class="row" style="font-weight:400"><input type="checkbox" class="check" id="sm5" ${s.smsAuto?'checked':''}> ყველა შიდა შეტყობინება SMS-ადაც გაიგზავნოს (დადასტურება, უარყოფა, დოკუმენტი, უწყისი…)</label></div>
  <div class="row" style="margin-top:12px"><button class="btn primary" onclick="saveSmsApi()">შენახვა</button><button class="btn" onclick="testSms()">ტესტი ჩემს ნომერზე (${esc(S.emp.phone||'ნომერი არ არის')})</button></div><div class="help">სანამ API არ არის მითითებული, ყველა SMS ლოგში ინახება სტატუსით „რიგში“. ⚠ გასაღები ამ პროტოტიპში ბაზაში ღიად ინახება.</div></div>`;
  return h}}
async function saveSmsApi(){const s={...settings(),smsUrl:val('sm1').trim(),smsKey:val('sm2').trim(),smsSender:val('sm3').trim(),smsBody:val('sm4').trim(),smsAuto:!!val('sm5')};await dbSet('settings','main',s);await audit('settings.sms','SMS API');toast('შენახულია')}
/* employee card: quick-generate button */
{const _ev=employeeView;employeeView=function(){let h=_ev();if(isMgr()&&S.param)h=h.replace('<div class="actions">','<div class="actions"><button class="btn" onclick="genModal(null,\''+S.param+'\')">დოკუმენტი</button>');return h}}

/* ===================== V3: simplified navigation ===================== */
S.groupUnit=true;
const V3ALIAS={apps:['requests','mine'],team:['people','team'],trips:['requests','trips'],employees:['people','list'],employee:['people','list'],directory:['people','directory'],structure:['people','structure'],orgtree:['people','orgtree'],schedules:['work','schedules'],timesheet:['work','timesheet'],calendar:['work','calendar'],documents:['docs','documents'],templates:['docs','templates'],gendocs:['docs','gendocs'],sms:['settings','sms'],import:['settings','import']};
Object.assign(ICONS,{requests:ICONS.apps,people:ICONS.employees,work:ICONS.schedules,docs:ICONS.documents});
function V3NAV(pend,unread){const n=[['home','მთავარი']];n.push(['requests','განაცხადები']);if(isMgr())n.push(['people','თანამშრომლები']);n.push(['work','გრაფიკი და დრო'],['docs','დოკუმენტები']);if(!isAdmin())n.push(['payslip','ჩემი ხელფასი']);if(isAdmin())n.push(['reports','რეპორტები']);n.push(['profile','პროფილი']);return n}
const V3ADMIN={reports:1,payroll:1,settings:1};{const _r=render;render=function(){if(S.emp&&V3ADMIN[S.view]&&!isAdmin()&&!(S.view==='reports'&&isMgr()))S.view='home';_r()}}
function V3ACTIVE(){return V3ALIAS[S.view]?V3ALIAS[S.view][0]:S.view}

/* ===================== LAW CHECK (warn only, never blocks) ===================== */
const LAWC={dayMax:12,restMin:720,weekMax:40,breakDayH:6,breakMin:60,consec:7};
const _lmin=t=>{if(!t)return 0;const p=String(t).split(':');return (+p[0])*60+(+p[1]||0)};
function lawSpan(d,sc){const base=new Date(d+'T00:00:00Z').getTime()/60000;const s=_lmin(sc.start);let e=sc.end==='24:00'?1440:_lmin(sc.end);if(e<=s)e+=1440;const br=+sc.breakMin||0;return {a:base+s,b:base+e,h:Math.round(((e-s-br)/60)*100)/100,br,sc}}
function lawNight(sp){for(let x=sp.a;x<sp.b;x+=15){const m=((x%1440)+1440)%1440;if(m>=1320||m<360)return true}return false}
function lawShiftAt(empId,day){const x=shiftAt(empId,day);if(!x)return null;const sc=byId('schedules',x.scheduleId);return sc?lawSpan(day,sc):null}
function lawCheck(empId,d,schedId){
  const sc=byId('schedules',schedId);if(!sc)return {warn:[],info:[]};
  const me=lawSpan(d,sc),warn=[],info=[];
  if(me.h>LAWC.dayMax)warn.push(`დღიური ${me.h} სთ — მაქს. ${LAWC.dayMax} სთ`);
  if(me.h>LAWC.breakDayH&&me.br<LAWC.breakMin)warn.push(`შესვენება ${me.br} წთ — მუხ. 24: მინ. ${LAWC.breakMin} წთ, როცა დღე >6 სთ`);
  for(const k of [-1,1]){const dd=addDays(d,k);const o=lawShiftAt(empId,dd);if(!o)continue;const gap=k<0?(me.a-o.b):(o.a-me.b);
    if(gap<0)warn.push(`ემთხვევა ${dd}-ის ცვლას`);else if(gap<LAWC.restMin)warn.push(`${dd}-ის ცვლასთან დასვენება ${(gap/60).toFixed(1)} სთ — მინ. 12 სთ (მუხ. 24)`)}
  let wk=0;const ws=weekStart(d);for(let i=0;i<7;i++){const dd=addDays(ws,i);const sp=dd===d?me:lawShiftAt(empId,dd);if(sp)wk+=sp.h}
  wk=Math.round(wk*100)/100;if(wk>LAWC.weekMax)warn.push(`კვირაში ${wk} სთ — 40 სთ-ზე მეტი (მუხ. 24; შეჯამებული აღრიცხვა — მუხ. 26)`);
  let run=1;for(let k=1;k<=6;k++){if(lawShiftAt(empId,addDays(d,-k)))run++;else break}
  for(let k=1;k<=6;k++){if(lawShiftAt(empId,addDays(d,k)))run++;else break}
  if(run>=LAWC.consec)warn.push(`${run} დღე ზედიზედ — მუხ. 24: ყოველ 7 დღეში 24 სთ უწყვეტი დასვენება`);
  if(lawNight(me))info.push('ღამის სამუშაო (22:00–06:00) — მუხ. 28');
  return {warn,info};
}
function lawName(id){const e=empOf(id);return e?empName(e):''}
function lawToast(list){S.toast='⚠ '+list.join(' · ');render();clearTimeout(toast.t);toast.t=setTimeout(()=>{S.toast=null;render()},9000)}
{const _ss=setShift;setShift=async function(empId,d,schedId){if(schedId){const r=lawCheck(empId,d,schedId);if(r.warn.length)lawToast([`${lawName(empId)} ${d}: ${r.warn.join('; ')}`])}return _ss(empId,d,schedId)}}

/* ===================== ADMIN PANEL ===================== */
async function sendFullContracts(){const emps=activeEmps();const has=(eid)=>col.gendocs.some(d=>d.templateId==='contract_full'&&d.employeeId===eid);const todo=emps.filter(e=>!has(e.id));
  if(!todo.length){toast('ყველას უკვე აქვს ხელშეკრულება');return}
  askYes(`გაიგზავნოს სრული ხელშეკრულება ${todo.length} თანამშრომელთან?`,async()=>{let n=0;for(const e of todo){const id=uid();await dbSet('gendocs',id,{templateId:'contract_full',title:'შრომითი ხელშეკრულება',cat:'ხელშეკრულება',employeeId:e.id,text:fillForm(fillTpl(FULL_CONTRACT_BODY,e,{}),e),at:new Date().toISOString(),by:S.emp.id,status:'sent'});n++}await audit('contract.send',`სრული ხელშეკრულება გაიგზავნა: ${n}`);toast(n+' თანამშრომელს გაიგზავნა')})}

ICONS.admin=I('<path d="M4 7h7.5"/><path d="M15.5 7H20"/><circle class="gf" cx="13.5" cy="7" r="2.1"/><path d="M4 12h2.5"/><path d="M10.5 12H20"/><circle class="gf" cx="8.5" cy="12" r="2.1"/><path d="M4 17h8.5"/><path d="M16.5 17H20"/><circle class="gf" cx="14.5" cy="17" r="2.1"/>');V3ADMIN.admin=1;
ICONS['__enteradmin']=I('<rect x="3.3" y="3.3" width="7.2" height="7.2" rx="1.7"/><rect x="13.5" y="3.3" width="7.2" height="7.2" rx="1.7"/><rect x="3.3" y="13.5" width="7.2" height="7.2" rx="1.7"/><circle cx="17.1" cy="17.1" r="2.1"/><path d="M17.1 13.4v1.1M17.1 19.7v1.1M13.4 17.1h1.1M19.7 17.1h1.1M14.7 14.7l.8.8M18.7 18.7l.8.8M19.5 14.7l-.8.8M15.5 18.7l-.8.8"/>');
{const _n=V3NAV;V3NAV=function(p,u){const n=_n(p,u);if(isAdmin())n.splice(1,0,['admin','ადმინის პანელი']);return n}}
EXTRA_VIEWS.admin=function(){
  const emps=activeEmps();const wk=weekStart(todayISO());const days=[...Array(7)].map((_,i)=>addDays(wk,i));
  const bad=[];for(const x of col.shifts){if(!days.includes(x.date))continue;const r=lawCheck(x.employeeId,x.date,x.scheduleId);if(r.warn.length)bad.push({x,w:r.warn})}
  const pend=col.applications.filter(a=>a.status==='pending').length;
  const stat=(v,l)=>`<div class="stat"><div class="v num">${v}</div><div class="l">${l}</div></div>`;
  const btn=(fn,l,cls='btn')=>`<button class="${cls}" onclick="${fn}">${l}</button>`;
  return `<div class="page-head"><h1>ადმინისტრატორის პანელი</h1></div>
  <div class="grid c3">${stat(emps.length,'აქტიური თანამშრომელი')}${stat(pend,'მოლოდინში განაცხადი')}${stat(bad.length,'კანონის გაფრთხილება (ამ კვირა)')}</div>
  <div class="card" style="margin-top:12px"><h2>სწრაფი ქმედებები</h2><div class="row" style="flex-wrap:wrap;gap:8px">
    ${btn('empModal()','+ თანამშრომელი','btn primary')}${btn('newAppModal()','+ განაცხადი','btn primary')}${btn('schedModal()','+ ცვლის ტიპი')}${btn("go('work')",'გრაფიკი')}${btn("go('inbox')",'დასადასტურებელი')}${btn("go('payroll')",'ხელფასები')}${btn("go('reports')",'რეპორტები')}${btn("go('docs')",'დოკუმენტები')}${btn("go('settings')",'პარამეტრები')}${btn("go('sms')",'SMS')}${btn("go('import')",'იმპორტი')}${btn('sendFullContracts()','ხელშეკრულების გაგზავნა ყველასთან','btn primary')}
  </div></div>
  <div class="card" style="margin-top:12px"><h2>ამ კვირის კანონის გაფრთხილებები (${bad.length})</h2>${table(['თანამშრომელი','თარიღი','რა ირღვევა'],bad.slice(0,50).map(b=>`<tr><td>${esc(lawName(b.x.employeeId))}</td><td class="num">${b.x.date}</td><td>${esc(b.w.join('; '))}</td></tr>`))}</div>`;
};
{const _go=go;go=function(view,param){const al=V3ALIAS[view];if(al&&view!=='employee'){S.tab[al[0]]=al[1];view=al[0]}_go(view,param)}}
const V3SUB={
 requests:()=>[['mine','ჩემი',()=>true],['team','გუნდი',isMgr],['decret','დეკრეტი',isMgr],['trips','მივლინება',()=>true],['absence','გაცდენა',isMgr],['lateness','დაგვიანებები',()=>true]],
 people:()=>[['team','გუნდი',isMgr],['list','სია',isMgr],['directory','ცნობარი',()=>true],['structure','სტრუქტურა',isMgr],['orgtree','ორგ. ხე',isMgr]],
 work:()=>[['schedules','კვირის გრაფიკი',()=>true],['timesheet','ტაბელი',()=>true],['calendar','კალენდარი',()=>true]],
 docs:()=>[['documents','დოკუმენტები',()=>true],['templates','შაბლონები',isAdmin],['gendocs','გენერირებული',()=>true]],
 settings:()=>[['general','ზოგადი',isAdmin],['sms','SMS მართვა',isAdmin],['import','იმპორტი',isAdmin]]};
const V3MAP={mine:()=>appsView(),team:()=>teamView(),decret:EXTRA_VIEWS.decret,trips:EXTRA_VIEWS.trips,absence:EXTRA_VIEWS.absence,lateness:EXTRA_VIEWS.lateness,list:()=>employeesView(),directory:EXTRA_VIEWS.directory,structure:()=>structureView(),orgtree:EXTRA_VIEWS.orgtree,schedules:()=>schedulesView(),timesheet:()=>timesheetView(),calendar:EXTRA_VIEWS.calendar,documents:()=>documentsView(),templates:EXTRA_VIEWS.templates,gendocs:EXTRA_VIEWS.gendocs,general:()=>settingsView(),sms:EXTRA_VIEWS.sms,import:EXTRA_VIEWS.import};
const V3TITLE={requests:'განაცხადები',people:'თანამშრომლები',work:'გრაფიკი და დრო',docs:'დოკუმენტები',settings:'პარამეტრები'};
function v3Combined(name){const tabs=V3SUB[name]().filter(t=>t[2]());if(!tabs.length)return '<div class="card empty">ამ გვერდზე წვდომა არ გაქვთ</div>';let cur=S.tab[name];if(!tabs.some(t=>t[0]===cur))cur=tabs[0][0];S.tab[name]=cur;
  return `<div class="page-head"><h1>${V3TITLE[name]}</h1></div><div class="tabs v3tabs">${tabs.map(t=>`<button class="${cur===t[0]?'active':''}" onclick="S.tab.${name}='${t[0]}';render()">${t[1]}</button>`).join('')}</div><div class="sub">${V3MAP[cur]()}</div>`}
['requests','people','work','docs'].forEach(n=>EXTRA_VIEWS[n]=()=>v3Combined(n));
{const _sv=settingsView;settingsView=function(){return v3Combined('settings')};V3MAP.general=()=>_sv()}
/* ===================== V3: coverage rule 09:00–12:00 & shift swaps ===================== */
if(!COLS.includes('swaps')){COLS.push('swaps');col.swaps=[]}
const COV_FROM='09:00',COV_TO='12:00';
function wholeDayAway(employeeId,day) {
  return col.applications.some(a=>isApprovedFullDayAbsence(a,employeeId)&&a.from<=day&&(a.to||a.from)>=day);
}
function isApprovedFullDayAbsence(a,employeeId){
  return a.employeeId===employeeId&&a.status==='approved'&&COVER_TYPES.has(a.type)&&APP_TYPES[a.type]&&!APP_TYPES[a.type].hours;
}
function scheduleWithBreak(id) {
  const pattern=PATTERN_TYPES.find(row=>row.key===id);
  const saved=byId('schedules',id);
  if(!saved)return pattern;
  // Existing built-in schedules were saved without their break note. Use their template only while the times still match.
  if(pattern && saved.breakStart==null && !saved.breakNote && saved.start===pattern.start &&
     saved.end===pattern.end && Number(saved.breakMin)===pattern.breakMin)return {...saved,breakNote:pattern.breakNote};
  return saved;
}
function plannedCoverage(unitId,day,changes=[],absence) {
  if(byId('units',unitId)?.type!=='branch')return 'covered';
  const start=HRWorktime.dayStart(day);
  if(!Number.isFinite(start))return 'gap';
  const previous=HRWorktime.dayOf(start-86400000), known=[], possible=[];
  const edits=new Map(changes.map(c=>[(c.date||day)+'|'+c.employeeId,c]));
  const rows=col.shifts.filter(s=>s.date===day||s.date===previous).map(s=>{
    const key=s.date+'|'+s.employeeId,edit=edits.get(key);
    if(!edit)return s;
    edits.delete(key);return {...s,...edit};
  });
  for(const c of edits.values())rows.push({...c,date:c.date||day});
  for(const row of rows){
    if(!row.scheduleId)continue;
    if(absence?.employeeId===row.employeeId&&((row.date>=absence.from&&row.date<=absence.to)||(day>=absence.from&&day<=absence.to)))continue;
    const e=empOf(row.employeeId);
    if(e?.status!=='active'||(row.unitId||e.unitId)!==unitId||wholeDayAway(e.id,row.date)||wholeDayAway(e.id,day))continue;
    const pieces=HRWorktime.planned(row.date,scheduleWithBreak(row.scheduleId));
    known.push(...pieces.known);possible.push(...pieces.possible);
  }
  const from=start+HRWorktime.minutes(COV_FROM)*60000,to=start+HRWorktime.minutes(COV_TO)*60000;
  const full=parts=>HRWorktime.union(parts).some(([a,b])=>a<=from&&b>=to);
  return full(known)?'covered':full(possible)?'uncertain':'gap';
}
function covered(unitId,day,changes){return plannedCoverage(unitId,day,changes)==='covered'}
function coverageCard(unitId,days) {
  const groups={gap:[],uncertain:[]};
  for(const d of days){const group=groups[plannedCoverage(unitId,d)];if(group)group.push(DOWS[dow(d)]+' '+fmt(d).slice(0,5));}
  const lines=[];
  if(groups.gap.length)lines.push('დაუფარავი მონაკვეთი · '+groups.gap.join(', '));
  if(groups.uncertain.length)lines.push('შესვენების დრო დასაზუსტებელია · '+groups.uncertain.join(', '));
  return '<div class="sg-cov '+(lines.length?'bad':'')+'"><span class="sg-ci">'+(lines.length?EV_IC.warn:EV_IC.check)+'</span><span>დაგეგმილი დაფარვა '+COV_FROM+'–'+COV_TO+' · '+(lines.join(' / ')||'კვირა სრულად დაფარულია')+'</span></div>';
}
function recordedStaffing(unitId,now=Date.now()){
  const active=new Set(),onBreak=new Set(),unverified=new Set();
  for(const a of col.attendance){
    if(!HRWorktime.isRecorded(a)||a.out||a.unitId!==unitId||HRWorktime.instant(a.in)>now||!(+attAutoEnd(a)>now))continue;
    if(Array.isArray(a.breaks)&&a.breaks.some(b=>b&&!b.to))onBreak.add(a.employeeId);
    else if(a.inOffice===true)active.add(a.employeeId);
    else unverified.add(a.employeeId);
  }
  return 'აქტიური დასწრება · დაწყება ობიექტზე დაფიქსირდა '+active.size+' · მდებარეობა დაუდასტურებელია '+unverified.size+' · შესვენებაზე '+onBreak.size;
}
const SWAP_ST={awaiting_mate:['ელოდება კოლეგას','info'],declined:['კოლეგამ უარყო','bad'],pending:['მენეჯერთან','warn'],approved:['დადასტურებული','ok'],rejected:['უარყოფილი','bad'],cancelled:['გაუქმებული','n']};
const pendingSwaps=()=>isMgr()?col.swaps.filter(w=>w.status==='pending'&&(isAdmin()||[w.fromId,w.toId].some(id=>subordinateOf(empOf(id)||{})))):[];
function swapPreview(w){const a=shiftAt(w.fromId,w.dateA),b=shiftAt(w.toId,w.dateB);
  // after swap: from gets b's shift on dateB, to gets a's shift on dateA
  const ov={[w.dateA]:[{employeeId:w.fromId,scheduleId:null},{employeeId:w.toId,scheduleId:a?a.scheduleId:null}],[w.dateB]:[{employeeId:w.toId,scheduleId:null},{employeeId:w.fromId,scheduleId:b?b.scheduleId:null}]};
  if(w.dateA===w.dateB)ov[w.dateA]=[{employeeId:w.fromId,scheduleId:b?b.scheduleId:null},{employeeId:w.toId,scheduleId:a?a.scheduleId:null}];
  const unit=(empOf(w.fromId)||{}).unitId;const issues=Object.keys(ov).filter(d=>!covered(unit,d,ov[d]));return {a,b,issues}}
const schedName=sh=>sh?(byId('schedules',sh.scheduleId)||{}).name||'?':'დასვენება';
EXTRA_VIEWS.swaps=function(){const mine=col.swaps.filter(w=>w.fromId===S.emp.id||w.toId===S.emp.id);const list=(isMgr()?col.swaps.filter(w=>isAdmin()||[w.fromId,w.toId].some(id=>subordinateOf(empOf(id)||{}))||mine.includes(w)):mine).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  const left=w=>{const ms=new Date(w.deadline)-Date.now();if(ms<=0)return 'ვადა გავიდა';const m=Math.ceil(ms/60000);return m+' წთ დარჩა'};
  return `<div class="page-head"><h1>ცვლების გაცვლა</h1><div class="actions"><button class="btn primary" onclick="swapModal()">+ გაცვლის მოთხოვნა</button></div></div>
  <div class="help">ნაბიჯები: 1) მოთხოვნა მიდის კოლეგას → 2) კოლეგა პასუხობს „კი/არა“ → 3) თანხმობისას მენეჯერი ადასტურებს. თუ მენეჯერი კოლეგის თანხმობიდან <strong>1 საათში</strong> არ უპასუხებს, გაცვლა ავტომატურად დასტურდება — გარდა იმ შემთხვევისა, როცა ობიექტი ${COV_FROM}–${COV_TO} თანამშრომლის გარეშე რჩება (მაშინ მხოლოდ მენეჯერი წყვეტს).</div>
  ${table(['ვინ','ვისთან','#ცვლა A','#ცვლა B','სტატუსი','დაფარვა',''],list.map(w=>{const {a,b,issues}=swapPreview(w);const st=SWAP_ST[w.status]||[w.status,'n'];return `<tr><td><strong>${esc(empName(empOf(w.fromId)))}</strong><div class="small muted">${(fmt(tbDay(w.createdAt))+' · '+hhmm(w.createdAt))}</div></td><td>${esc(empName(empOf(w.toId)))}<div class="small">${w.mateAnswer==='yes'?'<span class="pill ok">✓ თანახმაა</span>':w.mateAnswer==='no'?'<span class="pill bad">✕ უარი</span>':w.status==='awaiting_mate'?'<span class="pill info">⏳ პასუხს ელოდება</span>':''}</div></td><td class="num small">${fmt(w.dateA)} · ${schedName(a)}</td><td class="num small">${fmt(w.dateB)} · ${schedName(b)}</td><td><span class="pill ${st[1]}">${st[0]}</span>${w.status==='pending'?`<div class="small muted">${left(w)}</div>`:w.decidedBy==='auto'?'<div class="small muted">ავტომატურად</div>':''}</td><td>${w.status==='pending'&&issues.length?`<span class="pill bad">⚠ ${issues.map(d=>fmt(d).slice(0,5)).join(', ')}</span>`:'<span class="pill ok">✓</span>'}</td><td><div class="actions"><button class="btn sm" onclick="viewSwap('${w.id}')">დეტალები</button>${w.status==='awaiting_mate'&&w.toId===S.emp.id?`<button class="btn sm primary" onclick="mateAnswer('${w.id}',true)">კი</button><button class="btn sm danger" onclick="mateAnswer('${w.id}',false)">არა</button>`:''}${w.status==='pending'&&isMgr()&&w.fromId!==S.emp.id&&w.toId!==S.emp.id?`<button class="btn sm primary" onclick="decideSwap('${w.id}','approved')">დადასტურება</button><button class="btn sm" onclick="decideSwap('${w.id}','rejected')">უარყოფა</button>`:''}${['pending','awaiting_mate'].includes(w.status)&&w.fromId===S.emp.id?`<button class="btn sm danger" onclick="decideSwap('${w.id}','cancelled')">გაუქმება</button>`:''}</div></td></tr>`}))}`};
function swapModal(){const me=S.emp;const mates=activeEmps().filter(e=>e.unitId===me.unitId&&e.id!==me.id);if(!mates.length){toast('ამ ობიექტზე სხვა თანამშრომელი არ არის');return}
  const myDates=[...new Set(col.shifts.filter(x=>x.employeeId===me.id&&x.date>=todayISO()).map(x=>x.date))].sort().slice(0,21);
  openModal(`<h2>ცვლის გაცვლის მოთხოვნა</h2><div class="form">${field('ჩემი ცვლა (თარიღი)',sel('sw1',myDates.map(d=>[d,fmt(d)+' · '+schedName(shiftAt(me.id,d))]),myDates[0],'onchange="swapCheck()"'),'full')}${field('კოლეგა',sel('sw2',mates.map(e=>[e.id,empName(e)]),mates[0].id,'onchange="swapCheck()"'))}${field('კოლეგის ცვლა (თარიღი)',inp('sw3',myDates[0]||todayISO(),'date','onchange="swapCheck()"'))}${field('კომენტარი',inp('sw4',''),'full')}</div><div id="sw-prev" style="margin-top:10px"></div><div class="row" style="margin-top:12px"><button class="btn primary" onclick="sendSwap()">გაგზავნა</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`);swapCheck()}
function swapCheck(){const w={fromId:S.emp.id,toId:val('sw2'),dateA:val('sw1'),dateB:val('sw3')};const {a,b,issues}=swapPreview(w);const el=document.getElementById('sw-prev');if(!el)return;
  el.innerHTML=`<div class="small">გაცვლის შემდეგ: <strong>მე</strong> ${fmt(w.dateB)} — ${schedName(b)}; <strong>${esc(empName(empOf(w.toId)))}</strong> ${fmt(w.dateA)} — ${schedName(a)}</div>${issues.length?`<div class="alert bad" style="margin-top:6px">⚠ ობიექტი ${COV_FROM}–${COV_TO} თანამშრომლის გარეშე რჩება: ${issues.map(fmt).join(', ')}. ავტომატურად არ დადასტურდება.</div>`:'<div class="alert ok" style="margin-top:6px">✓ დაფარვის წესი დაცულია</div>'}`}
async function sendSwap(){const w={id:uid(),fromId:S.emp.id,toId:val('sw2'),dateA:val('sw1'),dateB:val('sw3'),note:val('sw4'),status:'awaiting_mate',createdAt:new Date().toISOString(),history:[H('მოთხოვნა გაიგზავნა კოლეგას')]};
  if(!w.dateA||!w.dateB||!w.toId){toast('შეავსე ველები');return}if(w.fromId===w.toId){toast('საკუთარ თავთან ვერ გაცვლი');return}
  const {issues}=swapPreview(w);w.coverageIssue=issues.length>0;await dbSet('swaps',w.id,w);
  await notify(w.toId,`${empName(S.emp)} ითხოვს ცვლის გაცვლას ${fmt(w.dateA)} ↔ ${fmt(w.dateB)} — დაადასტურე ან უარყავი`,'info',{swapId:w.id});await audit('swap.request',`${empName(S.emp)} ↔ ${empName(empOf(w.toId))}`);closeModal();toast('მოთხოვნა გაეგზავნა კოლეგას')}
async function applySwap(w){const a=shiftAt(w.fromId,w.dateA),b=shiftAt(w.toId,w.dateB);const as=a?a.scheduleId:null,bs=b?b.scheduleId:null;
  if(a)await dbDel('shifts',a.id);if(b)await dbDel('shifts',b.id);
  if(bs)await dbSet('shifts',uid(),{employeeId:w.fromId,date:w.dateB,scheduleId:bs,swapId:w.id});if(as)await dbSet('shifts',uid(),{employeeId:w.toId,date:w.dateA,scheduleId:as,swapId:w.id})}
async function decideSwap(id,st,auto){const w=byId('swaps',id);if(!w||!['pending','awaiting_mate'].includes(w.status))return;if(st==='approved'&&w.status!=='pending'&&auto){toast('ჯერ კოლეგის თანხმობაა საჭირო');return}const by=auto?'auto':S.emp.id;
  if(st==='approved')await applySwap(w);
  await dbSet('swaps',id,{...w,status:st,decidedBy:by,decidedAt:new Date().toISOString(),history:[...(w.history||[]),auto?{at:new Date().toISOString(),by:'auto',byName:'სისტემა',text:'ავტომატურად დადასტურდა (1 სთ გავიდა)'}:H(SWAP_ST[st][0])]});
  const txt=`ცვლის გაცვლა ${fmt(w.dateA)} ↔ ${fmt(w.dateB)}: ${SWAP_ST[st][0]}${auto?' (ავტომატურად)':''}`;S._noSms=true;await notify(w.fromId,txt,st==='approved'?'ok':'bad');await notify(w.toId,txt,st==='approved'?'ok':'bad');S._noSms=false;
  await audit('swap.'+st,`${empName(empOf(w.fromId))} ↔ ${empName(empOf(w.toId))}${auto?' auto':''}`);if(!auto)toast(SWAP_ST[st][0])}
async function processSwaps(){if(globalThis.HROwner?.historicalDay(todayISO(),col.attendance))return;if(!S.emp||S._swapBusy)return;S._swapBusy=true;try{for(const w of col.swaps.filter(w=>w.status==='pending'&&w.deadline<=new Date().toISOString())){const {issues}=swapPreview(w);if(issues.length)continue;await decideSwap(w.id,'approved',true)}}finally{S._swapBusy=false}}
setInterval(processSwaps,60000);{const _r=render;render=function(){_r();if(S.emp&&!S._swapChecked){S._swapChecked=true;setTimeout(processSwaps,1500)}}}
V3SUB.requests=()=>[['mine','ჩემი',()=>true],['swaps','ცვლების გაცვლა',()=>true],['team','გუნდი',isMgr],['decret','დეკრეტი',isMgr],['trips','მივლინება',()=>true],['absence','გაცდენა',isMgr],['lateness','დაგვიანებები',()=>true]];
V3MAP.swaps=EXTRA_VIEWS.swaps;V3ALIAS.swaps=['requests','swaps'];
/* inbox: show pending swaps too */
{const _ib=inboxView;inboxView=function(){let h=_ib();const ps=pendingSwaps();if(!ps.length)return h;return h.replace('<div class="tabs">',`<div class="card" style="margin-bottom:12px"><div class="row spread"><h2>ცვლების გაცვლა <span class="pill warn">${ps.length}</span></h2><button class="btn sm" onclick="go('swaps')">ნახვა</button></div><div class="small muted">კოლეგა უკვე დათანხმდა; 1 საათში პასუხის გარეშე ავტომატურად დადასტურდება (დაფარვის წესის დაცვით)</div></div><div class="tabs">`)}}
/* ===================== V3.2: rotation pattern & same-day swap ===================== */
const PATTERN_TYPES=[{key:'s_m',name:'დილის 09:00–18:00',start:'09:00',end:'18:00',breakMin:90,hours:7.5,breakNote:'შესვენება 16:30–18:00'},{key:'s_e',name:'საღამოს 16:30–01:30',start:'16:30',end:'01:30',breakMin:90,hours:7.5,breakNote:'შესვენება 00:00–01:30'},{key:'s_x',name:'დამატებითი 12:00–20:00',start:'12:00',end:'20:00',breakMin:0,hours:8,breakNote:'შესვენება მიუთითე'}];
// day rows: [morning, evening, extra] as position index 1..3 (0 = none)
const PATTERN=[[1,2,3],[3,1,0],[2,3,0],[1,2,0],[3,1,0],[2,3,0],[1,2,0]];
async function ensurePatternTypes(){for(const t of PATTERN_TYPES){if(!byId('schedules',t.key))await dbSet('schedules',t.key,{name:t.name,start:t.start,end:t.end,breakMin:t.breakMin,hours:t.hours,breakNote:t.breakNote})}}
function patternModal(ws){const unitId=S.schedUnit||S.emp.unitId;const emps=activeEmps().filter(e=>e.unitId===unitId);if(emps.length<3){toast('შაბლონს 3 თანამშრომელი სჭირდება, ობიექტზე '+emps.length+'-ია');return}
  const opt=i=>sel('pt'+i,emps.map(e=>[e.id,empName(e)]),emps[i]&&emps[i].id);
  openModal(`<h2>კვირის შაბლონი (3 თანამშრომელი, როტაციით)</h2><p class="small muted">დილის 09:00–18:00 · საღამოს 16:30–01:30 · დამატებითი 12:00–20:00 (ორშაბათს). თითოეული კვირაში 5 დღეს მუშაობს, 2 ისვენებს; მომდევნო კვირაში როლები გადაინაცვლებს.</p>
  <div class="form">${field('თანამშრომელი 1',opt(0))}${field('თანამშრომელი 2',opt(1))}${field('თანამშრომელი 3',opt(2))}${field('რამდენ კვირაზე',sel('pt3',[[1,'1 კვირა'],[2,'2 კვირა'],[4,'4 კვირა'],[8,'8 კვირა'],[12,'12 კვირა']],4))}${field('როტაციის საწყისი',sel('pt4',[[0,'როგორც ცხრილშია'],[1,'+1 (მეორე კვირის განლაგება)'],[2,'+2']],0))}</div>
  <div class="table-wrap" style="margin-top:10px">${table(['დღე','დილის','საღამოს','დამატ.','ისვენებს'],PATTERN.map((r,i)=>`<tr><td>${['ორშ','სამ','ოთხ','ხუთ','პარ','შაბ','კვი'][i]}</td><td>${r[0]?'თ'+r[0]:'—'}</td><td>${r[1]?'თ'+r[1]:'—'}</td><td>${r[2]?'თ'+r[2]:'—'}</td><td>${[1,2,3].filter(x=>!r.includes(x)).map(x=>'თ'+x).join(', ')||'—'}</td></tr>`))}</div>
  <div class="row" style="margin-top:12px"><button class="btn primary" onclick="applyPattern('${ws}')">გამოყენება</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`)}
async function applyPattern(ws){const ids=[val('pt0'),val('pt1'),val('pt2')];if(new Set(ids).size<3){toast('სამი სხვადასხვა თანამშრომელი აირჩიე');return}const weeks=+val('pt3')||1,off0=+val('pt4')||0;toast('ვაწყობ…');await ensurePatternTypes();let n=0;
  for(let w=0;w<weeks;w++){const off=(off0+w)%3;for(let d=0;d<7;d++){const date=addDays(ws,7*w+d);const row=PATTERN[d];const assign={};row.forEach((pos,k)=>{if(pos){const emp=ids[(pos-1+off)%3];assign[emp]=PATTERN_TYPES[k].key}});
    for(const emp of ids){const ex=shiftAt(emp,date);const want=assign[emp]||null;if(want){if(!ex||ex.scheduleId!==want){await dbSet('shifts',ex?ex.id:uid(),{employeeId:emp,date,scheduleId:want});n++}}else if(ex){await dbDel('shifts',ex.id);n++}}}}
  await audit('schedule.pattern',`${weeks} კვირა, ${ids.map(i=>empName(empOf(i))).join(', ')}`);closeModal();toast(`გრაფიკი აეწყო (${n} ცვლილება)`)}
{const _sv=schedulesView;schedulesView=function(){let h=_sv();if(isMgr()&&S.tab.sch!=='types')h=h.replace('<button class="btn" onclick="copyWeek(',`<button class="btn" onclick="patternModal('${S.week||weekStart(todayISO())}')">შაბლონი 3 თანამშრომელზე</button><button class="btn" onclick="copyWeek(`);return h}}
/* same-day swap: pick a day, see only colleagues working that day */
swapModal=function(){const me=S.emp;const myDates=[...new Set(col.shifts.filter(x=>x.employeeId===me.id&&x.date>=todayISO()).map(x=>x.date))].sort().slice(0,28);if(!myDates.length){toast('მომავალი ცვლები არ გაქვს');return}
  openModal(`<h2>ცვლის გაცვლის მოთხოვნა</h2><div class="form">${field('ჩემი ცვლა',sel('sw1',myDates.map(d=>[d,DOWS[dow(d)]+' '+fmt(d)+' · '+schedName(shiftAt(me.id,d))]),myDates[0],'onchange="swapDay()"'),'full')}<div class="full" id="sw-mates"></div>${field('კომენტარი',inp('sw4',''),'full')}</div><div id="sw-prev" style="margin-top:10px"></div><div class="row" style="margin-top:12px"><button class="btn primary" onclick="sendSwap()">გაგზავნა</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`);swapDay()};
function swapDay(){const me=S.emp;const d=val('sw1');const mates=activeEmps().filter(e=>e.unitId===me.unitId&&e.id!==me.id).sort((a,b)=>empName(a).localeCompare(empName(b)));const box=document.getElementById('sw-mates');
  const lab=e=>{const sh=shiftAt(e.id,d);return empName(e)+' · '+(sh?schedName(sh):'ისვენებს')};
  box.innerHTML=mates.length?field('ვისთან (ობიექტის ყველა თანამშრომელი იმ დღეს)',sel('sw2',mates.map(e=>[e.id,lab(e)]),mates[0].id,'onchange="swapMate()"'),'full')+'<div class="full" id="sw-back"></div>':'<div class="alert warn">ამ ობიექტზე სხვა თანამშრომელი არ არის</div>';
  swapMate()}
function swapMate(){const me=S.emp;const d=val('sw1'),to=val('sw2');const back=document.getElementById('sw-back');if(!back)return;const mateWorks=col.shifts.some(x=>x.employeeId===to&&x.date===d);
  if(mateWorks){back.innerHTML='';swapCheck();return}
  const opts=[];for(let i=-14;i<=21;i++){const dd=addDays(d,i);if(dd<todayISO()||dd===d)continue;const ms=shiftAt(to,dd),mine=shiftAt(me.id,dd);if(ms&&!mine)opts.push([dd,DOWS[dow(dd)]+' '+fmt(dd)+' · '+schedName(ms)])}
  back.innerHTML=field('სანაცვლოდ მე ვიმუშავებ მის ცვლაში',sel('sw3',[['','— მხოლოდ ამ დღეს ვისვენებ (ცალმხრივი)'],...opts],opts[0]?opts[0][0]:'','onchange="swapCheck()"'),'full')+'<div class="small muted">კოლეგა ამ დღეს ისვენებს — ის აიღებს ჩემს ცვლას, მე ვისვენებ; სურვილისამებრ მისი სამუშაო დღე ავიღო.</div>';swapCheck()}
swapCheck=function(){const el=document.getElementById('sw-prev');if(!el)return;const d=val('sw1'),to=val('sw2');if(!to){el.innerHTML='';return}const dB=val('sw3')||d;const w={fromId:S.emp.id,toId:to,dateA:d,dateB:dB};const {a,b,issues}=swapPreview(w);
  const mine=d===dB?`<strong>მე</strong> ${fmt(d)} — ${schedName(b)}`:`<strong>მე</strong> ${fmt(d)} — დასვენება, ${fmt(dB)} — ${schedName(b)}`;const theirs=d===dB?`<strong>${esc(empName(empOf(to)))}</strong> ${fmt(d)} — ${schedName(a)}`:`<strong>${esc(empName(empOf(to)))}</strong> ${fmt(d)} — ${schedName(a)}, ${fmt(dB)} — დასვენება`;
  el.innerHTML=`<div class="small">გაცვლის შემდეგ: ${mine}; ${theirs}</div>${issues.length?`<div class="alert bad" style="margin-top:6px">⚠ ობიექტი ${COV_FROM}–${COV_TO} თანამშრომლის გარეშე რჩება: ${issues.map(fmt).join(', ')}. ავტომატურად არ დადასტურდება.</div>`:'<div class="alert ok" style="margin-top:6px">✓ დაფარვის წესი დაცულია</div>'}`};
sendSwap=async function(){const d=val('sw1'),to=val('sw2');if(!d||!to){toast('აირჩიე დღე და კოლეგა');return}const dB=val('sw3')||d;const w={id:uid(),fromId:S.emp.id,toId:to,dateA:d,dateB:dB,note:val('sw4'),status:'awaiting_mate',createdAt:new Date().toISOString(),deadline:null,history:[H('მოთხოვნა გაიგზავნა კოლეგას')]};
  const {issues}=swapPreview(w);w.coverageIssue=issues.length>0;await dbSet('swaps',w.id,w);S._noSms=true;await notify(to,`ცვლის გაცვლის მოთხოვნა — ${swapDetails(w)}`,'warn',{swapId:w.id});S._noSms=false;await sendSms(to,`CHIDO HR: ცვლის გაცვლის მოთხოვნა — ${swapDetails(w)}. უპასუხე პროგრამაში.`,'swap');await audit('swap.request',`${empName(S.emp)} ↔ ${empName(empOf(to))} ${d}`);closeModal();toast('გაიგზავნა კოლეგას')};
function swapDetails(w){const {a,b}=swapPreview(w);const f=empName(empOf(w.fromId)),t=empName(empOf(w.toId));const u=unitName((empOf(w.fromId)||{}).unitId);const same=w.dateA===w.dateB;
  return `${u} · ${fmt(w.dateA)}${same?'':' / '+fmt(w.dateB)} · ახლა: ${f} — ${schedName(a)}${same?'':' ('+fmt(w.dateA)+')'}, ${t} — ${schedName(b)}${same?'':' ('+fmt(w.dateB)+')'} · შეთავაზება: ${f} — ${schedName(b)}${same?'':' ('+fmt(w.dateB)+')'}, ${t} — ${schedName(a)}${same?'':' ('+fmt(w.dateA)+')'}`}
async function mateAnswer(id,yes){const w=byId('swaps',id);if(!w||w.status!=='awaiting_mate'||w.toId!==S.emp.id)return;
  if(yes){const upd={...w,status:'pending',mateAnswer:'yes',mateAnsweredAt:new Date().toISOString(),deadline:new Date(Date.now()+3600000).toISOString(),history:[...(w.history||[]),H('კოლეგა დათანხმდა')]};await dbSet('swaps',id,upd);
    const mgr=(empOf(w.fromId)||{}).managerId;const tos=mgr?[mgr]:col.users.filter(u=>u.role==='admin').map(u=>u.employeeId);for(const m of tos){S._noSms=true;await notify(m,`ცვლის გაცვლა — კოლეგა დათანხმდა, საჭიროა შენი დადასტურება (1 სთ-ში ავტომატურად დადასტურდება${w.coverageIssue?' — არა: ⚠ დაფარვის წესი':''}) — ${swapDetails(w)}`,'warn',{swapId:w.id});S._noSms=false;await sendSms(m,`CHIDO HR: ცვლის გაცვლა საჭიროებს დადასტურებას (1 სთ) — ${swapDetails(w)}`,'swap')};
    await notify(w.fromId,`${empName(S.emp)} დათანხმდა გაცვლას ${fmt(w.dateA)}; ელოდება მენეჯერს`,'ok');await audit('swap.mate_yes',`${empName(S.emp)} ${w.dateA}`);toast('თანხმობა გაიგზავნა მენეჯერთან')}
  else{openModal(`<h2>უარის მიზეზი</h2><p class="small muted">კომენტარი სავალდებულოა — ის მენეჯერსა და კოლეგას გაეგზავნება.</p><textarea id="mn" required></textarea><div class="row" style="margin-top:12px"><button class="btn danger" onclick="mateNo('${id}')">უარყოფა</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`)}}
async function mateNo(id){const w=byId('swaps',id);const c=(val('mn')||'').trim();if(!c){toast('დაწერე მიზეზი');return}
  await dbSet('swaps',id,{...w,status:'declined',mateAnswer:'no',mateComment:c,mateAnsweredAt:new Date().toISOString(),decidedAt:new Date().toISOString(),history:[...(w.history||[]),H('კოლეგამ უარყო: '+c)]});
  const mgr=(empOf(w.fromId)||{}).managerId;if(mgr)await notifyM(mgr,`ცვლის გაცვლა არ შესრულდა — ${empName(S.emp)}-მ უარყო: „${c}“ — ${swapDetails(w)}`,'bad');await notify(w.fromId,`${empName(S.emp)}-მ უარყო გაცვლა ${fmt(w.dateA)}: „${c}“`,'bad');await audit('swap.mate_no',`${empName(S.emp)} ${w.dateA}: ${c}`);closeModal();toast('უარი გაიგზავნა')}
function swapInlineActions(id){const w=byId('swaps',id);if(!w)return '';const st=SWAP_ST[w.status]||[w.status,'n'];let b='';
  if(w.status==='awaiting_mate'&&w.toId===S.emp.id)b=`<button class="btn sm primary" onclick="mateAnswer('${id}',true)">კი, ვეთანხმები</button><button class="btn sm danger" onclick="mateAnswer('${id}',false)">არა</button>`;
  else if(w.status==='pending'&&isMgr()&&w.fromId!==S.emp.id&&w.toId!==S.emp.id)b=`<button class="btn sm primary" onclick="decideSwap('${id}','approved')">დადასტურება</button><button class="btn sm" onclick="decideSwap('${id}','rejected')">უარყოფა</button>`;
  return `<div class="actions" style="margin-top:6px;flex-wrap:wrap"><span class="pill ${st[1]}">${st[0]}</span>${b}<button class="btn sm" onclick="viewSwap('${id}')">დეტალები</button></div>`}
function viewSwap(id){const w=byId('swaps',id);const st=SWAP_ST[w.status]||[w.status,'n'];openModal(`<h2>ცვლის გაცვლა <span class="pill ${st[1]}">${st[0]}</span></h2><p>${esc(swapDetails(w))}</p>${w.note?`<p class="small">კომენტარი: ${esc(w.note)}</p>`:''}${w.mateAnswer?`<p class="small"><strong>კოლეგის პასუხი:</strong> ${w.mateAnswer==='yes'?'კი':'არა — '+esc(w.mateComment||'')}</p>`:''}${w.coverageIssue?`<div class="alert bad">⚠ დაფარვის წესი (${COV_FROM}–${COV_TO}) ირღვევა — ავტომატურად არ დადასტურდება</div>`:''}
  <h3 style="margin-top:12px">ისტორია</h3><div class="list">${(w.history||[]).map(h=>`<div class="item"><div><div class="small">${esc(h.text)}</div><div class="small muted">${esc(h.byName||'')} · ${(fmt(tbDay(h.at))+' · '+hhmm(h.at))}</div></div></div>`).join('')}</div><div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">დახურვა</button></div>`)}

const KA2LAT={'ა':'a','ბ':'b','გ':'g','დ':'d','ე':'e','ვ':'v','ზ':'z','თ':'t','ი':'i','კ':'k','ლ':'l','მ':'m','ნ':'n','ო':'o','პ':'p','ჟ':'zh','რ':'r','ს':'s','ტ':'t','უ':'u','ფ':'f','ქ':'q','ღ':'gh','ყ':'y','შ':'sh','ჩ':'ch','ც':'ts','ძ':'dz','წ':'ts','ჭ':'ch','ხ':'kh','ჯ':'j','ჰ':'h'};
const translit=s=>[...s].map(c=>KA2LAT[c]||(/[a-z0-9]/i.test(c)?c.toLowerCase():'')).join('');
/* ===================== V3.9: org chart by reporting lines ===================== */
EXTRA_VIEWS.orgtree=function(){const emps=col.employees.filter(e=>['active','decret'].includes(e.status));const byMgr={};emps.forEach(e=>{(byMgr[e.managerId||'_root']=byMgr[e.managerId||'_root']||[]).push(e)});
  const box=(e,cls)=>`<div class="oc-box ${cls||''} ${e.status==='decret'?'pale':''}" onclick="${e.status==='decret'?`decretInfo('${e.id}')`:isMgr()?`go('employee','${e.id}')`:''}">${avatar(e,44)}<div class="oc-name">${esc(empName(e))}</div><div class="oc-pos">${esc(posName(e.positionId))}</div><div class="oc-unit">${esc(unitName(e.unitId))}</div></div>`;
  const ubox=(u,n)=>`<div class="oc-box oc-u">${esc(u.name)}<div class="oc-pos">${n} თანამშრომელი</div></div>`;
  const node=(e,depth)=>{const reps=(byMgr[e.id]||[]).sort((a,b)=>empName(a).localeCompare(empName(b)));let kids='';
    if(reps.length){const units=[...new Set(reps.map(r=>r.unitId))];
      if(units.length>1&&reps.length>6){const ucard=u=>{const es=reps.filter(r=>r.unitId===u.id);return `<div class="oc-card"><div class="oc-card-h">${esc(u.name)} <span class="muted">${es.length}</span></div>${es.map(r=>`<div class="oc-row ${r.status==='decret'?'pale':''}" onclick="${r.status==='decret'?`decretInfo('${r.id}')`:isMgr()?`go('employee','${r.id}')`:''}">${avatar(r,28)}<div><div class="oc-name">${esc(empName(r))}${r.status==='decret'?' <span class="pill bad" style="font-size:9px">დეკრეტი</span>':''}</div><div class="oc-pos">${esc(posName(r.positionId))}</div></div></div>`).join('')}</div>`};
        const us=units.map(uid=>byId('units',uid)).filter(Boolean);const depts=col.units.filter(u=>u.type==='dept').sort((a,b)=>a.name.localeCompare(b.name));const sortU=(a,b)=>(a.code||'').localeCompare(b.code||'')||a.name.localeCompare(b.name);
        const groups=depts.map(d=>({d,list:us.filter(u=>u.id===d.id||u.parentId===d.id).sort(sortU)})).filter(g=>g.list.length);const rest=us.filter(u=>!groups.some(g=>g.list.includes(u))).sort(sortU);
        const grid=groups.map(g=>`<div class="oc-dept"><div class="oc-dept-h">${esc(g.d.name)} <span class="muted">${g.list.reduce((n,u)=>n+reps.filter(r=>r.unitId===u.id).length,0)}</span></div><div class="oc-grid">${g.list.map(ucard).join('')}</div></div>`).join('')+(rest.length?`<div class="oc-dept"><div class="oc-grid">${rest.map(ucard).join('')}</div></div>`:'');
        return `<li>${box(e,depth===0?'oc-root':'oc-mgr')}<ul><li class="oc-gridli"><div class="oc-depts">${grid}</div></li></ul></li>`}
      else kids=reps.map(r=>node(r,depth+1)).join('')}
    return `<li>${box(e,depth===0?'oc-root':reps.length?'oc-mgr':'')}${kids?`<ul>${kids}</ul>`:''}</li>`};
  const roots=(byMgr._root||[]).filter(e=>!e.managerId);
  return `<style>
  .oc-wrap{overflow:auto;padding:10px 0 20px;-webkit-overflow-scrolling:touch}
  .oc{display:inline-block;min-width:100%}
  .oc ul{padding-top:22px;position:relative;display:flex;justify-content:center;margin:0;list-style:none;padding-left:0}
  .oc li{text-align:center;list-style:none;position:relative;padding:22px 6px 0;display:flex;flex-direction:column;align-items:center}
  .oc li::before,.oc li::after{content:'';position:absolute;top:0;right:50%;border-top:1px solid var(--line);width:50%;height:22px}
  .oc li::after{right:auto;left:50%;border-left:1px solid var(--line)}
  .oc li:only-child::after,.oc li:only-child::before{display:none}
  .oc li:only-child{padding-top:0}
  .oc li:first-child::before,.oc li:last-child::after{border:0 none}
  .oc li:last-child::before{border-right:1px solid var(--line);border-radius:0 6px 0 0}
  .oc li:first-child::after{border-radius:6px 0 0 0}
  .oc ul ul::before{content:'';position:absolute;top:0;left:50%;border-left:1px solid var(--line);width:0;height:22px}
  .oc>ul{padding-top:0}
  .oc-box{width:150px;min-height:110px;background:#dbe9ff;border:1px solid #b9d1f5;border-radius:10px;padding:10px 8px;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;color:#17324d}
  .oc-box .oc-name{font-weight:600;font-size:12.5px;line-height:1.2}.oc-box .oc-pos{font-size:11px;opacity:.75;line-height:1.2}.oc-box .oc-unit{font-size:10px;opacity:.6;line-height:1.2}
  .oc-box.oc-mgr,.oc-box.oc-root{background:#2b6fd6;border-color:#1f5bb5;color:#fff}.oc-box.oc-root{width:170px}
  .oc-box.oc-mgr .oc-pos,.oc-box.oc-root .oc-pos,.oc-box.oc-mgr .oc-unit,.oc-box.oc-root .oc-unit{opacity:.85}
  .oc-box.oc-u{background:var(--surface);border:1px dashed var(--line);color:var(--fg);min-height:auto;font-weight:600;font-size:12px;cursor:default;width:140px}
  .oc-box>div:first-child{background:#fff;color:#2b6fd6}
  .oc-gridli{padding-left:0;padding-right:0;width:100%}.oc-depts{display:flex;flex-direction:column;gap:14px;width:100%;max-width:1100px}.oc-dept{border:1px dashed var(--line);border-radius:12px;padding:10px}.oc-dept-h{font-weight:700;font-size:13px;color:#2b6fd6;margin-bottom:8px;text-align:left}.oc-grid{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;max-width:1100px}
  .oc-card{width:200px;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:8px;text-align:left}.oc-card-h{font-weight:600;font-size:12px;border-bottom:1px solid var(--line);padding-bottom:6px;margin-bottom:6px;color:#2b6fd6}
  .oc-row{display:flex;gap:8px;align-items:center;padding:4px 2px;border-radius:6px;cursor:pointer}.oc-row:hover{background:var(--surface2)}.oc-row .oc-name{font-size:12px;font-weight:600}.oc-row .oc-pos{font-size:10.5px;color:var(--muted)}
  @media(max-width:700px){.oc-card{width:100%}.oc-grid{max-width:100%}}
  @media(prefers-color-scheme:dark){:root:not([data-theme=light]) .oc-box{background:#1f3a5c;border-color:#2b4f7d;color:#dbe9ff}}
  :root[data-theme=dark] .oc-box{background:#1f3a5c;border-color:#2b4f7d;color:#dbe9ff}
  </style><div class="page-head"><h1>ორგანიზაციული ხე</h1><div class="actions"><span class="small muted">დაქვემდებარება ხელმძღვანელის მიხედვით · ${emps.length} თანამშრომელი</span></div></div>
  <div class="help">ლურჯი — ხელმძღვანელი, ცისფერი — თანამშრომელი, წყვეტილი — ობიექტი. ხელმძღვანელი იცვლება თანამშრომლის ბარათში („რედაქტირება → უშუალო ხელმძღვანელი“).</div>
  <div class="card oc-wrap"><div class="oc"><ul>${roots.map(r=>node(r,0)).join('')||'<li><div class="oc-box">ხელმძღვანელები არ არის</div></li>'}</ul></div></div>`};
V3MAP.orgtree=EXTRA_VIEWS.orgtree;

/* ===================== V3.10: maternity leave status ===================== */
const isDecret=e=>e&&e.status==='decret';
function decretApp(e){return col.applications.filter(a=>a.type==='decret'&&a.employeeId===e.id&&a.status==='approved').sort((a,b)=>b.to.localeCompare(a.to))[0]}
function decretInfo(id){const e=empOf(id);if(!e)return;const a=decretApp(e);const from=e.decretFrom||(a&&a.from),to=e.decretTo||(a&&a.to);const left=to?daysBetween(todayISO(),to):null;
  openModal(`<h2>${esc(empName(e))} <span class="pill bad">დეკრეტში</span></h2><p>${esc(posName(e.positionId))} · ${esc(unitName(e.unitId))}</p>
  <div class="alert warn"><strong>რატომ არის პასიური:</strong> თანამშრომელი დეკრეტულ შვებულებაშია ${from?fmt(from):'—'} – ${to?fmt(to):'—'}${left!=null?` (დარჩა ${left>0?left:0} დღე)`:''}${a&&a.reason?' · '+esc(a.reason):''}. ამ დროს ის გრაფიკში არ ჩანს, ცვლები არ ენიშნება და ცვლის გაცვლის უფლება არ აქვს; განაცხადები, ხელფასი და ტაბელი არ ითვლება.</div>
  <p class="small muted">კოდექსი: დეკრეტული სულ 730 კალენდარული დღე, ანაზღაურებადი 183 (200). ვადის გასვლისას თანამშრომელი უნდა გააქტიურდეს ან განთავისუფლდეს.</p>
  <div class="row" style="margin-top:12px;flex-wrap:wrap">${isMgr()?`<button class="btn primary" onclick="reactivateEmp('${e.id}')">გააქტიურება (დაბრუნდა)</button><button class="btn danger" onclick="closeModal();termModal('${e.id}')">განთავისუფლება</button><button class="btn" onclick="closeModal();go('employee','${e.id}')">ბარათი</button><button class="btn" onclick="closeModal();go('decret')">დეკრეტის რეესტრი</button>`:''}<button class="btn" onclick="closeModal()">დახურვა</button></div>`)}
async function setDecret(id,from,to,appId){const e=empOf(id);await dbSet('employees',id,{...e,status:'decret',decretFrom:from,decretTo:to,decretAppId:appId||null});for(const sh of col.shifts.filter(x=>x.employeeId===id&&x.date>=from&&x.date<=to))await dbDel('shifts',sh.id);await audit('emp.decret',`${empName(e)} ${from}–${to}`)}
async function reactivateEmp(id){const e=empOf(id);askYes(`გავააქტიურო ${empName(e)}? დეკრეტი დაიხურება და თანამშრომელი გრაფიკში დაბრუნდება.`,async()=>{const a=decretApp(e);if(a&&a.to>todayISO())await saveApp({...a,to:todayISO(),days:appDays('decret',a.from,todayISO())},'დაბრუნდა ვადაზე ადრე');await dbSet('employees',id,{...e,status:'active',decretFrom:null,decretTo:null,decretAppId:null});await notify(id,'თქვენ გააქტიურდით — კეთილი იყოს დაბრუნება!','ok');await audit('emp.reactivate',empName(e));closeModal();toast('გააქტიურდა')})}
/* decret application approval → status */
{const _rs=regSave;regSave=async function(type){await _rs(type);if(type==='decret'){const a=col.applications.filter(x=>x.type==='decret'&&x.status==='approved').sort((x,y)=>y.createdAt.localeCompare(x.createdAt))[0];if(a&&a.from<=todayISO()&&a.to>=todayISO())await setDecret(a.employeeId,a.from,a.to,a.id)}}}
{const _d=decide;decide=async function(id,st,c){await _d(id,st,c);const a=byId('applications',id);if(a&&a.type==='decret'&&a.status==='approved'&&a.from<=todayISO()&&a.to>=todayISO())await setDecret(a.employeeId,a.from,a.to,a.id)}}
/* daily check: decret ended → remind admin */
async function processDecrets(){if(!S.emp||!isAdmin())return;for(const e of col.employees.filter(e=>e.status==='decret'&&e.decretTo&&e.decretTo<todayISO())){const k='decret_end_'+e.id+'_'+todayISO();if(col.notifications.some(n=>n.key===k))continue;await notify(S.emp.id,`${empName(e)} — დეკრეტის ვადა ამოიწურა ${fmt(e.decretTo)}. გააქტიურე ან გაათავისუფლე (თანამშრომლები → დეკრეტში).`,'warn',{key:k})}}
setTimeout(processDecrets,3000);
/* employee card banner */
{const _ev=employeeView;employeeView=function(){let h=_ev();const e=empOf(S.param);if(e&&e.status==='decret')h=h.replace('<div class="page-head">',`<div class="alert warn" style="margin-bottom:10px"><strong>დეკრეტში</strong> ${fmt(e.decretFrom)} – ${fmt(e.decretTo)} · <a href="#" onclick="event.preventDefault();decretInfo('${e.id}')">დეტალები და მოქმედებები</a></div><div class="page-head">`);return h}}
/* home: list for managers */
{const _h=homeView;homeView=function(){let h=_h();if(isMgr()){const d=col.employees.filter(e=>e.status==='decret');if(d.length)h=h.replace('</h1></div></div>','</h1></div></div>'+`<div class="alert info" style="margin-top:10px">დეკრეტში: ${d.map(e=>`<a href="#" onclick="event.preventDefault();decretInfo('${e.id}')">${esc(empName(e))}</a>`).join(', ')} — გრაფიკიდან ამოღებული</div>`)}return h}}
/* home: manager inbox inline, employee shortcut */
{const _h=homeView;homeView=function(){let h=_h();if(isMgr()){const pend=col.applications.filter(a=>a.status==='pending'&&canApprove(a)).sort((a,b)=>a.from.localeCompare(b.from));
  const block=`<div class="card" style="margin-top:14px"><div class="row spread"><h2>დასადასტურებელი <span class="muted">${pend.length}</span></h2>${pend.length>5?`<button class="btn sm" onclick="go('inbox')">ყველა</button>`:''}</div>${pend.length?`<div class="list" style="margin-top:8px">${pend.slice(0,5).map(appItem).join('')}</div>`:'<p class="muted small" style="margin:6px 0 0">ყველაფერი დამუშავებულია ✓</p>'}</div>`;
  h=h.replace('</h1></div></div>','</h1></div></div>'+block)}return h}}
/* employee form: essentials first, the rest collapsed */
{const _em=empModal;empModal=function(id){_em(id);const f=document.querySelector('.modal .form');if(!f)return;['x4','x5','x6','x7'].forEach(x=>{const el=document.getElementById(x);if(el){const fd=el.closest('.field');if(fd)fd.remove()}});
  const det=document.createElement('details');det.className='full';det.innerHTML='<summary style="cursor:pointer;font-weight:600;padding:6px 0">დამატებითი მონაცემები (არასავალდებულო)</summary><div class="form" id="emp-more"></div>';
  const more=det.querySelector('#emp-more');const ids=['f4','f6','f10','f12','f13','f15'];[...f.children].forEach(c=>{if(ids.some(i=>c.querySelector&&c.querySelector('#'+i))||c.querySelector&&c.querySelector('.chip-row')||c.querySelector&&c.querySelector('#x1'))more.appendChild(c)});
  const ex=more.querySelector('#x1')&&more.querySelector('#x1').closest('.full');if(ex){const h3=ex.querySelector('h3');if(h3)h3.remove()}f.appendChild(det)}}

/* ===================== V3.11: background imports (roster from Self.HR) ===================== */
if(!COLS.includes('imports')){COLS.push('imports');col.imports=[]}
async function processImports(){if(!S.emp||!isMgr()||S._imp||!DB)return;const job=col.imports.find(i=>i.status==='pending'||(i.status==='running'&&i.runAt&&Date.now()-new Date(i.runAt).getTime()>120000));if(!job)return;S._imp=true;
  try{const rows=job.rows||[];await dbSet('imports',job.id,{...job,status:'running',runAt:new Date().toISOString(),runBy:S.emp.id});
    const have=new Set(col[job.collection||'shifts'].map(s=>s.id));let done=0,i=0;S.importProg={name:job.name,done:0,total:rows.length};
    const todo=rows.filter(r=>!have.has('sh_'+r[0]+'_'+r[1]));done=rows.length-todo.length;
    while(i<todo.length){const chunk=todo.slice(i,i+12);i+=12;await Promise.all(chunk.map(r=>DB.collection('shifts').doc('sh_'+r[0]+'_'+r[1]).set({employeeId:r[0],date:r[1],scheduleId:r[2]})));done+=chunk.length;S.importProg.done=done;
      if(done%120<12){await dbSet('imports',job.id,{...job,status:'running',runAt:new Date().toISOString(),runBy:S.emp.id,done})}}
    await dbSet('imports',job.id,{...job,status:'done',done,finishedAt:new Date().toISOString(),rows:[]});await audit('import.shifts',`${job.name}: ${done} ცვლა`);S.importProg=null;toast(`გრაფიკი ჩაიტვირთა: ${done} ცვლა`);render()}
  catch(e){S.importProg=null;toast('იმპორტი შეჩერდა: '+(e.message||e))}finally{S._imp=false}}
setTimeout(processImports,3000);setInterval(processImports,15000);{const _dl=doLogin;doLogin=function(){const result=_dl();setTimeout(processImports,800);return result}}
{const _r=render;render=function(){_r();if(S.importProg){const m=document.querySelector('.main .topbar');if(m&&!document.getElementById('imp-bar')){const d=document.createElement('div');d.id='imp-bar';d.className='alert info';d.style.margin='8px 0';m.insertAdjacentElement('afterend',d)}const b=document.getElementById('imp-bar');if(b)b.innerHTML=`⏳ იტვირთება: ${esc(S.importProg.name)} — ${S.importProg.done} / ${S.importProg.total}. გვერდი ღია დატოვე.`}}}

/* ===================== V3.11: global search ===================== */
Object.assign(ICONS,{search:I('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>')});
{const _n=V3NAV;V3NAV=function(p,u){const n=_n(p,u);n.splice(1,0,['search','ძიება']);return n}}
const SEARCH_CATS={employees:'თანამშრომლები',units:'ობიექტები / განყოფილებები',positions:'თანამდებობები',shifts:'ცვლები (გრაფიკი)',swaps:'ცვლის გაცვლა',applications:'განაცხადები',attendance:'აღრიცხვა (მოსვლა/წასვლა)',documents:'დოკუმენტები',gendocs:'გენერირებული დოკუმენტები',templates:'შაბლონები',notifications:'შეტყობინებები',sms:'SMS',audit:'ქმედებების ისტორია',schedules:'ცვლის ტიპები'};
function canSeeEmp(id){if(isAdmin())return true;if(!id)return isMgr();if(id===S.emp.id)return true;const e=empOf(id);return isMgr()&&!!e&&subordinateOf(e)}
function searchItems(){const out=[];const push=(cat,id,title,sub,date,open,hay)=>out.push({cat,id,title,sub,date:date||'',open,hay:(title+' '+sub+' '+(hay||'')).toLowerCase()});
  const raw=x=>Object.keys(x).filter(k=>k!=='id'&&typeof x[k]==='string').map(k=>x[k]).join(' ');
  col.employees.forEach(e=>{if(!canSeeEmp(e.id))return;const u=col.users.find(x=>x.employeeId===e.id);push('employees',e.id,empName(e),`${posName(e.positionId)} · ${unitName(e.unitId)} · ${e.status==='decret'?'დეკრეტში':e.status==='terminated'?'გათავისუფლებული':'აქტიური'}`,e.hireDate,e.status==='decret'?`decretInfo('${e.id}')`:`go('employee','${e.id}')`,raw(e)+' '+(u?u.username:'')+' '+(e.attrs||[]).join(' '))});
  if(isMgr()){col.units.forEach(u=>push('units',u.id,u.name,`${u.code||''} ${({branch:'ფილიალი',dept:'განყოფილება',wh:'საწყობი',org:'ორგანიზაცია'})[u.type]||u.type} · ${col.employees.filter(e=>e.unitId===u.id&&e.status!=='terminated').length} თანამშრომელი`,'',`go('structure')`,raw(u)));
    col.positions.forEach(p=>push('positions',p.id,p.name,`${unitName(p.unitId)} · ${p.count||1} შტატი`,'',`go('structure')`,raw(p)));
    col.schedules.forEach(s=>push('schedules',s.id,s.name,`${s.start}–${s.end} · ${s.hours} სთ`,'',`go('schedules')`,raw(s)))}
  col.shifts.forEach(s=>{if(!canSeeEmp(s.employeeId))return;const e=empOf(s.employeeId);if(!e)return;push('shifts',s.id,`${empName(e)} — ${fmt(s.date)}`,`${((byId('schedules',s.scheduleId)||{}).name||s.scheduleId)} · ${unitName(e.unitId)}`,s.date,`S.schedUnit='${e.unitId}';S.week='${weekStart(s.date)}';go('schedules')`,raw(s)+' '+DOW_KA(s.date))});
  (col.swaps||[]).forEach(w=>{if(!canSeeEmp(w.fromId)&&!canSeeEmp(w.toId))return;const st=(SWAP_ST[w.status]||[w.status])[0];push('swaps',w.id,`${empName(empOf(w.fromId))} ⇄ ${empName(empOf(w.toId))}`,`${fmt(w.dateA)}${w.dateB&&w.dateB!==w.dateA?' / '+fmt(w.dateB):''} · ${st}`,w.dateA,`viewSwap('${w.id}')`,raw(w)+' '+st)});
  col.applications.forEach(a=>{if(!canSeeEmp(a.employeeId))return;const t=(APP_TYPES[a.type]||{l:a.type}).l;const st=(STATUS[a.status]||[a.status])[0];push('applications',a.id,`${empName(empOf(a.employeeId))} — ${t}`,`${fmt(a.from)}${a.to&&a.to!==a.from?' – '+fmt(a.to):''} · ${st}${a.reason?' · '+a.reason:''}`,a.from,`appModal('${a.id}')`,raw(a)+' '+t+' '+st)});
  col.attendance.forEach(a=>{if(!canSeeEmp(a.employeeId))return;push('attendance',a.id,`${empName(empOf(a.employeeId))} — ${fmt(a.date||(a.at?iso(a.at):''))}`,`${a.type==='out'?'წასვლა':'მოსვლა'} ${a.at?hhmm(a.at):''}${a.late?' · დაგვიანება':''}`,a.date||tbDay(a.at),`S.month='${(a.date||a.at||'').slice(0,7)}';go('timesheet')`,raw(a))});
  col.documents.forEach(d=>{if(d.unitId&&!isAdmin()&&d.unitId!==S.emp.unitId)return;push('documents',d.id,d.title,`${d.category||''} · ${d.publishedAt?fmt(iso(d.publishedAt)):''}`,(d.publishedAt||'').slice(0,10),`go('documents')`,raw(d))});
  (col.gendocs||[]).forEach(g=>{if(!canSeeEmp(g.employeeId))return;push('gendocs',g.id,g.title||'',`${empName(empOf(g.employeeId))} · ${g.cat||''}`,(g.createdAt||g.at||'').slice(0,10),`go('gendocs')`,raw(g))});
  if(isAdmin())(col.templates||[]).forEach(t=>push('templates',t.id,t.name,t.cat||'','',`go('templates')`,raw(t)));
  col.notifications.forEach(n=>{if(n.employeeId!==S.emp.id&&!isAdmin())return;push('notifications',n.id,n.text,`${fmt(tbDay(n.at))} ${hhmm(n.at)} · ${n.read?'წაკითხული':'წაუკითხავი'}${isAdmin()&&n.employeeId!==S.emp.id?' · '+empName(empOf(n.employeeId)):''}`,tbDay(n.at),n.swapId?`viewSwap('${n.swapId}')`:`S.tab.notif='${n.read?'read':'unread'}';go('notifications')`,raw(n))});
  if(isAdmin()){(col.sms||[]).forEach(s=>push('sms',s.id,s.text||'',`${s.to||s.phone||''} · ${fmt(tbDay(s.at))} · ${s.status||''}`,tbDay(s.at),`S.tab.sms='log';go('sms')`,raw(s)));
    col.audit.forEach(a=>push('audit',a.id,`${a.byName||''}: ${a.action}`,`${a.detail||''} · ${fmt(tbDay(a.at))} ${hhmm(a.at)}`,tbDay(a.at),`S.tab.rep='audit';go('reports')`,raw(a)))}
  return out}
function DOW_KA(d){return ['კვირა','ორშაბათი','სამშაბათი','ოთხშაბათი','ხუთშაბათი','პარასკევი','შაბათი'][new Date(d+'T00:00:00').getDay()]||''}
function runSearch(){S.q=val('gq').trim();S.sf={cat:val('gq_c'),from:val('gq_f'),to:val('gq_t')};render();const el=document.getElementById('gq');if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length)}}
EXTRA_VIEWS.search=function(){const q=(S.q||'').toLowerCase();const f=S.sf||{};const words=q.split(/\s+/).filter(Boolean);let items=[],groups={};
  if(words.length||f.cat||f.from||f.to){items=searchItems().filter(x=>(!f.cat||x.cat===f.cat)&&(!f.from||(x.date&&x.date>=f.from))&&(!f.to||(x.date&&x.date<=f.to))&&words.every(w=>x.hay.includes(w)));items.forEach(x=>(groups[x.cat]=groups[x.cat]||[]).push(x))}
  const cats=Object.keys(SEARCH_CATS).filter(c=>groups[c]);
  return `<div class="page-head"><h1>ძიება</h1></div>
  <div class="card" style="margin-bottom:12px"><div class="form"><div class="full"><input id="gq" value="${esc(S.q||'')}" placeholder="ჩაწერე რამე: სახელი, ობიექტი, თარიღი (2026-11-05), ცვლა, გაცვლა, განაცხადი, დოკუმენტი, SMS…" onkeydown="if(event.key==='Enter')runSearch()" autofocus></div>
  ${field('კატეგორია',sel('gq_c',[['','ყველა'],...Object.entries(SEARCH_CATS).filter(([k])=>isAdmin()||!['sms','audit','templates'].includes(k)).map(([k,v])=>[k,v])],f.cat||'','onchange="runSearch()"'))}${field('თარიღიდან',inp('gq_f',f.from||'','date','onchange="runSearch()"'))}${field('თარიღამდე',inp('gq_t',f.to||'','date','onchange="runSearch()"'))}
  <div class="row" style="align-items:flex-end"><button class="btn primary" onclick="runSearch()">ძიება</button><button class="btn" onclick="S.q='';S.sf={};render()">გასუფთავება</button></div></div></div>
  ${!words.length&&!f.cat&&!f.from&&!f.to?'<div class="card empty">ჩაწერე საძიებო სიტყვა ან აირჩიე კატეგორია/თარიღი. ყველა სიტყვა უნდა ემთხვეოდეს — მაგ. „ნინო N014 ნოემბერი“ ან „გაცვლა 2026-11-07“.</div>':!items.length?'<div class="card empty">ვერაფერი მოიძებნა</div>':`<p class="small muted">ნაპოვნია: <strong>${items.length}</strong></p>`+cats.map(c=>{const g=groups[c].sort((a,b)=>(b.date||'').localeCompare(a.date||''));const lim=S.sx===c?g.length:30;return `<div class="card" style="margin-bottom:12px"><h2 style="display:flex;justify-content:space-between;align-items:center">${SEARCH_CATS[c]}<span class="badge">${g.length}</span></h2><div class="list">${g.slice(0,lim).map(x=>`<div class="item click" onclick="${x.open}"><div><div><strong>${esc(x.title)}</strong></div><div class="small muted">${esc(x.sub)}</div></div>${x.date?`<span class="small muted">${fmt(x.date)}</span>`:''}</div>`).join('')}</div>${g.length>lim?`<button class="btn sm" style="margin-top:8px" onclick="S.sx='${c}';render()">ყველას ჩვენება (${g.length})</button>`:''}</div>`}).join('')}`};
/* topbar quick search box */
{const _r=render;render=function(){_r();const tb=document.querySelector('.main .topbar');if(tb&&S.emp&&!tb.querySelector('.tb-q')){const i=document.createElement('input');i.className='tb-q';i.placeholder='🔍 ძიება…';i.setAttribute('aria-label','ძიება');i.onkeydown=ev=>{if(ev.key==='Enter'){S.q=i.value.trim();S.sf={};go('search')}};tb.appendChild(i)}}}
/* ===================== V3.12: live search + detailed filters (checkboxes) ===================== */
S.sOff=S.sOff||{cat:new Set(),st:new Set(),unit:new Set(),atype:new Set()};S.sm=S.sm||{mode:'all',phrase:false,lat:true};
const ST_LABELS={employees:{active:'აქტიური',decret:'დეკრეტში',terminated:'გათავისუფლებული'},applications:Object.fromEntries(Object.entries(STATUS).map(([k,v])=>[k,v[0]])),swaps:Object.fromEntries(Object.entries(SWAP_ST).map(([k,v])=>[k,v[0]])),notifications:{unread:'წაუკითხავი',read:'წაკითხული'},gendocs:{draft:'პროექტი',sent:'გაგზავნილი',signed:'ხელმოწერილი'}};
let _srCache=null;
function srSig(){return (S.emp?S.emp.id:'')+'|'+Object.keys(SEARCH_CATS).map(c=>(col[c]||[]).length).join(',')+'|'+col.employees.length}
function srItems(){const sig=srSig();if(_srCache&&_srCache.sig===sig&&Date.now()-_srCache.t<4000)return _srCache.items;
  const maps={};const rec=(c,id)=>{if(!maps[c]){maps[c]=new Map();(col[c]||[]).forEach(r=>maps[c].set(r.id,r))}return maps[c].get(id)};
  const items=searchItems().map(x=>{const r=rec(x.cat,x.id)||{};let unit='',st='',atype='';const eu=id=>(empOf(id)||{}).unitId||'';
    switch(x.cat){case 'employees':unit=r.unitId||'';st=r.status||'active';break;case 'units':unit=x.id;break;case 'positions':unit=r.unitId||'';break;
      case 'swaps':unit=eu(r.fromId);st=r.status;break;case 'applications':unit=eu(r.employeeId);st=r.status;atype=r.type;break;
      case 'notifications':unit=eu(r.employeeId);st=r.read?'read':'unread';break;case 'gendocs':unit=eu(r.employeeId);st=r.status||'draft';break;
      case 'documents':unit=r.unitId||'';break;case 'shifts':case 'attendance':case 'sms':unit=r.unitId||eu(r.employeeId);break}
    const lat=translit(x.hay);return {...x,unit,st:st?x.cat+':'+st:'',atype,hayLat:lat}});
  _srCache={sig,t:Date.now(),items};return items}
function srTerms(){const q=(S.q||'').trim().toLowerCase();if(!q)return[];return S.sm.phrase?[q]:q.split(/\s+/).filter(Boolean)}
function srMatch(x,terms){if(!terms.length)return true;const hit=w=>x.hay.includes(w)||(S.sm.lat&&/^[a-z0-9]+$/.test(w)&&x.hayLat.includes(w));return S.sm.mode==='any'?terms.some(hit):terms.every(hit)}
function srFiltered(skip){const f=S.sf||{};const O=S.sOff;const terms=srTerms();
  return srItems().filter(x=>(skip==='cat'||!O.cat.has(x.cat))&&(skip==='st'||!x.st||!O.st.has(x.st))&&(skip==='unit'||!O.unit.has(x.unit||'_none'))&&(skip==='atype'||!x.atype||!O.atype.has(x.atype))&&(!f.from||(x.date&&x.date>=f.from))&&(!f.to||(x.date&&x.date<=f.to))&&srMatch(x,terms))}
function srActive(){const O=S.sOff;return !!(srTerms().length||O.cat.size||O.st.size||O.unit.size||O.atype.size||(S.sf||{}).from||(S.sf||{}).to)}
function srHl(text){const terms=srTerms().filter(w=>w.length>0);if(!terms.length)return esc(text);const re=new RegExp('('+terms.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','gi');return String(text??'').split(re).map((p,i)=>i%2?`<mark>${esc(p)}</mark>`:esc(p)).join('')}
let _srT=null;function srType(el){S.q=el.value;S.sx=null;clearTimeout(_srT);_srT=setTimeout(()=>{if(S.view==='search')renderKeep('gq')},140)}
function sfToggle(g,k,on){on?S.sOff[g].delete(k):S.sOff[g].add(k);S.sx=null;render()}
function sfAll(g,on){const keys=(S._sfKeys||{})[g]||[];keys.forEach(k=>on?S.sOff[g].delete(k):S.sOff[g].add(k));render()}
function sfOnly(g,k){const keys=(S._sfKeys||{})[g]||[];keys.forEach(x=>x===k?S.sOff[g].delete(x):S.sOff[g].add(x));render()}
function sfReset(){S.q='';S.sf={};S.sOff={cat:new Set(),st:new Set(),unit:new Set(),atype:new Set()};S.sm={mode:'all',phrase:false,lat:true};S.sx=null;render()}
function runSearch(){const el=document.getElementById('gq');if(el)S.q=el.value.trim();S.sf={...(S.sf||{}),from:val('gq_f'),to:val('gq_t')};render()}
EXTRA_VIEWS.search=function(){const O=S.sOff;S._sfKeys={};
  const cats=Object.keys(SEARCH_CATS).filter(k=>isAdmin()||!['sms','audit','templates'].includes(k)).filter(k=>isMgr()||!['units','positions','schedules'].includes(k));S._sfKeys.cat=cats;
  const active=srActive();const items=active?srFiltered():[];const groups={};items.forEach(x=>(groups[x.cat]=groups[x.cat]||[]).push(x));
  const cnt=(skip,key,fn)=>{if(!active)return '';const n=srFiltered(skip).filter(fn).length;return `<span class="sf-n">${n}</span>`};
  const cb=(g,k,l,count)=>`<label class="sf-cb ${O[g].has(k)?'off':''}"><input type="checkbox" class="check" value="${esc(k)}" ${O[g].has(k)?'':'checked'} onchange="sfToggle('${g}',this.value,this.checked)"><span>${esc(l)}</span>${count||''}<button type="button" class="sf-only" title="მხოლოდ ეს" onclick="event.preventDefault();sfOnly('${g}','${esc(k)}')">მხოლოდ</button></label>`;
  const allBtns=g=>`<span class="sf-all"><button class="btn sm" onclick="sfAll('${g}',true)">ყველა ✓</button><button class="btn sm" onclick="sfAll('${g}',false)">არცერთი</button></span>`;
  const stKeys=[];Object.entries(ST_LABELS).forEach(([c,m])=>{if(!cats.includes(c))return;Object.entries(m).forEach(([s,l])=>stKeys.push([c+':'+s,SEARCH_CATS[c].split(' ')[0]+': '+l]))});S._sfKeys.st=stKeys.map(x=>x[0]);
  const atKeys=Object.entries(APP_TYPES).map(([k,v])=>[k,v.l]);S._sfKeys.atype=atKeys.map(x=>x[0]);
  const units=[...col.units.filter(u=>u.type!=='org').sort((a,b)=>(a.code||'').localeCompare(b.code||'')||a.name.localeCompare(b.name)).map(u=>[u.id,u.name]),['_none','ობიექტის გარეშე']];S._sfKeys.unit=units.map(x=>x[0]);
  const offN=(O.cat.size?1:0)+(O.st.size?1:0)+(O.unit.size?1:0)+(O.atype.size?1:0)+((S.sf||{}).from?1:0)+((S.sf||{}).to?1:0)+(S.sm.mode!=='all'?1:0)+(S.sm.phrase?1:0);
  const grp=(g,label,keys,name)=>{const off=keys.filter(k=>O[g].has(k));if(!off.length)return[];if(off.length>keys.length/2){const on=keys.filter(k=>!O[g].has(k));return [[g,'*',label+': '+(on.length?on.slice(0,4).map(name).join(', ')+(on.length>4?' +'+(on.length-4):''):'არცერთი')+'  ✕']]}return off.map(k=>[g,k,'✕ '+name(k)])};
  const chips=[...grp('cat','კატეგორია',cats,k=>SEARCH_CATS[k]||k),...grp('st','სტატუსი',S._sfKeys.st,k=>(stKeys.find(x=>x[0]===k)||[,k])[1]),...grp('atype','ტიპი',S._sfKeys.atype,k=>(APP_TYPES[k]||{}).l||k),...grp('unit','ობიექტი',S._sfKeys.unit,k=>(units.find(x=>x[0]===k)||[,k])[1])];
  const sec=(title,g,body,open)=>`<details class="sf-sec" ${open?'open':''}><summary><strong>${title}</strong>${O[g]&&O[g].size?` <span class="pill warn">${O[g].size} გამორთული</span>`:''}</summary><div class="sf-head">${allBtns(g)}</div><div class="sf-list">${body}</div></details>`;
  return `<style>.sf-box{display:flex;flex-direction:column;gap:8px}.sf-sec{border:1px solid var(--line);border-radius:var(--radius);padding:8px 10px;background:var(--surface)}.sf-sec summary{cursor:pointer;padding:2px 0}.sf-head{margin:8px 0 6px}.sf-all{display:inline-flex;gap:6px}.sf-list{display:flex;flex-wrap:wrap;gap:6px;max-height:260px;overflow:auto}.sf-cb{display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border:1px solid var(--line);border-radius:999px;font-size:12.5px;font-weight:500;color:var(--fg);cursor:pointer;margin:0;background:var(--surface)}.sf-cb:has(input:checked){background:var(--accent-soft);border-color:var(--accent)}.sf-cb.off{opacity:.6}.sf-n{font-size:11px;color:var(--muted);font-variant-numeric:tabular-nums}.sf-only{border:0;background:none;color:var(--accent);font-size:11px;cursor:pointer;padding:0 0 0 4px;display:none}.sf-cb:hover .sf-only{display:inline}.sr-in{font-size:16px;padding:12px 14px}.sr-mark mark{background:var(--warn-soft);color:inherit;border-radius:3px;padding:0 1px}.sf-chip{display:inline-flex;border:1px solid var(--line);border-radius:999px;padding:3px 9px;font-size:12px;background:var(--surface2);cursor:pointer}</style>
  <div class="page-head"><h1>ძიება</h1></div>
  <div class="card" style="margin-bottom:12px"><input id="gq" class="sr-in" value="${esc(S.q||'')}" placeholder="🔍 ჩაწერე — შედეგები გამოჩნდება წერისთანავე: სახელი, ობიექტი, თარიღი, ცვლა, განაცხადი…" oninput="srType(this)" onkeydown="if(event.key==='Escape'){this.value='';srType(this)}" autofocus autocomplete="off">
  <div class="row" style="margin-top:10px;gap:14px">
    <label class="row small" style="font-weight:400;margin:0"><input type="radio" name="sm" class="check" ${S.sm.mode==='all'?'checked':''} onchange="S.sm.mode='all';render()"> ყველა სიტყვა</label>
    <label class="row small" style="font-weight:400;margin:0"><input type="radio" name="sm" class="check" ${S.sm.mode==='any'?'checked':''} onchange="S.sm.mode='any';render()"> ნებისმიერი სიტყვა</label>
    <label class="row small" style="font-weight:400;margin:0"><input type="checkbox" class="check" ${S.sm.phrase?'checked':''} onchange="S.sm.phrase=this.checked;render()"> ზუსტი ფრაზა</label>
    <label class="row small" style="font-weight:400;margin:0"><input type="checkbox" class="check" ${S.sm.lat?'checked':''} onchange="S.sm.lat=this.checked;_srCache=null;render()"> ლათინურით ძიება (nino → ნინო)</label>
    <button class="btn sm" style="margin-left:auto" onclick="S.sfOpen=!S.sfOpen;render()">${S.sfOpen?'▲ დეტალური ძიების დამალვა':'▼ დეტალური ძიება'}${offN?` <span class="badge">${offN}</span>`:''}</button>
    ${active?'<button class="btn sm" onclick="sfReset()">გასუფთავება</button>':''}</div>
  ${S.sfOpen?`<div class="sf-box" style="margin-top:12px">
    ${sec('კატეგორიები (სად ვეძებო)','cat',cats.map(k=>cb('cat',k,SEARCH_CATS[k],cnt('cat',k,x=>x.cat===k))).join(''),true)}
    ${sec('სტატუსი','st',stKeys.map(([k,l])=>cb('st',k,l,cnt('st',k,x=>x.st===k))).join(''),false)}
    ${cats.includes('applications')?sec('განაცხადის ტიპი','atype',atKeys.map(([k,l])=>cb('atype',k,l,cnt('atype',k,x=>x.atype===k))).join(''),false):''}
    ${isMgr()?sec('ობიექტები','unit',units.map(([k,l])=>cb('unit',k,l,cnt('unit',k,x=>(x.unit||'_none')===k))).join(''),false):''}
    <div class="form">${field('თარიღიდან',inp('gq_f',(S.sf||{}).from||'','date','onchange="runSearch()"'))}${field('თარიღამდე',inp('gq_t',(S.sf||{}).to||'','date','onchange="runSearch()"'))}</div>
  </div>`:''}
  ${chips.length?`<div class="row" style="margin-top:10px;gap:6px">${chips.map(([g,k,l])=>`<span class="sf-chip" onclick="${k==='*'?`sfAll('${g}',true)`:`sfToggle('${g}','${esc(k)}',true)`}" title="ფილტრის მოხსნა">${esc(l)}</span>`).join('')}</div>`:''}
  </div>
  ${!active?`<div class="card empty">დაიწყე წერა — შედეგები მაშინვე გამოჩნდება. ყველა სიტყვა უნდა ემთხვეოდეს (ან აირჩიე „ნებისმიერი სიტყვა“). მაგ. „ნინო N014“, „გაცვლა 2026-11-07“, „ბიულეტენი მოლოდინში“.<br><span class="small">„დეტალური ძიება“ — მონიშნე/მოხსენი კატეგორიები, სტატუსები, განაცხადის ტიპები და ობიექტები.</span></div>`:!items.length?'<div class="card empty">ვერაფერი მოიძებნა — სცადე „ნებისმიერი სიტყვა“ ან ჩართე გამორთული ფილტრები</div>':`<p class="small muted">ნაპოვნია: <strong>${items.length}</strong>${Object.keys(groups).length>1?' · '+cats.filter(c=>groups[c]).map(c=>`<a href="#sr_${c}" onclick="event.preventDefault();document.getElementById('sr_${c}').scrollIntoView({behavior:'smooth'})">${SEARCH_CATS[c]} ${groups[c].length}</a>`).join(' · '):''}</p>`+cats.filter(c=>groups[c]).map(c=>{const g=groups[c].sort((a,b)=>(b.date||'').localeCompare(a.date||''));const lim=S.sx===c?g.length:30;return `<div class="card sr-mark" id="sr_${c}" style="margin-bottom:12px"><h2 style="display:flex;justify-content:space-between;align-items:center">${SEARCH_CATS[c]}<span class="badge">${g.length}</span></h2><div class="list" style="margin-top:8px">${g.slice(0,lim).map(x=>{const sl=x.st?((ST_LABELS[x.cat]||{})[x.st.split(':')[1]]):'';return `<div class="item click" onclick="${x.open}"><div style="min-width:0"><div><strong>${srHl(x.title)}</strong>${sl?` <span class="pill n">${esc(sl)}</span>`:''}</div><div class="small muted">${srHl(x.sub)}</div></div>${x.date?`<span class="small muted num">${fmt(x.date)}</span>`:''}</div>`}).join('')}</div>${g.length>lim?`<button class="btn sm" style="margin-top:8px" onclick="S.sx='${c}';render()">ყველას ჩვენება (${g.length})</button>`:''}</div>`}).join('')}`};
/* topbar box: live — typing opens search page and continues there */
{const _r=render;render=function(){_r();const i=document.querySelector('.main .topbar .tb-q');if(!i)return;if(S.view==='search'){i.style.display='none';return}
  i.oninput=()=>{S.q=i.value;S.sx=null;go('search');const g=document.getElementById('gq');if(g){g.focus();g.setSelectionRange(g.value.length,g.value.length)}}}}
/* "/" or Ctrl+K opens search from anywhere */
document.addEventListener('keydown',ev=>{if(!S.emp)return;const t=ev.target;const typing=t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable);
  if((ev.key==='/'&&!typing)||((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k')){ev.preventDefault();if(S.view==='search'){const g=document.getElementById('gq');if(g){g.focus();g.select()}}else if(!S.modal)openFn()}});
/* ===================== V3.13: home — object, next shift, notifications, common actions ===================== */
Object.assign(ICONS,{pin:I('<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),sun:I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),moon:I('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),rest:I('<path d="M17 8h1a4 4 0 0 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/>'),plus:I('<path d="M12 5v14M5 12h14"/>'),swap:I('<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>')});
function nextShiftOf(empId){const td=todayISO();const now=new Date().toTimeString().slice(0,5);
  return col.shifts.filter(s=>s.employeeId===empId&&s.date>=td).sort((a,b)=>a.date.localeCompare(b.date)).find(s=>{if(s.date>td)return true;const sc=byId('schedules',s.scheduleId);if(!sc)return true;return sc.end<sc.start||sc.end>now})}
function shiftKind(sc){if(!sc)return ['rest','დასვენება'];if(sc.start>='15:00')return ['moon','საღამოს ცვლა'];if(sc.start==='12:00'||/დამატ/.test(sc.name||''))return ['plus','დამატებითი ცვლა'];if(sc.start<'11:00')return ['sun','დილის ცვლა'];return ['sun','ცვლა']}
{const _h=homeView;homeView=function(){let h=_h();const e=S.emp;if(!e)return h;const td=todayISO();
  const ns=nextShiftOf(e.id);const sc=ns?byId('schedules',ns.scheduleId):null;const k=shiftKind(sc);
  const dayL=ns?(ns.date===td?'დღეს':ns.date===addDays(td,1)?'ხვალ':DOWS[dow(ns.date)]+' '+fmt(ns.date).slice(0,5)):'';
  const todayRest=!col.shifts.some(s=>s.employeeId===e.id&&s.date===td);
  const unread=col.notifications.filter(n=>n.employeeId===e.id&&!n.read&&(nSpaceOf(n)===((canManageSpace()&&S.workspace==='admin')?'manage':'personal'))).length;
  const hero=`<div class="hero">
    <div class="tile"><span class="ico">${ICONS.pin}</span><div style="min-width:0"><div class="lbl">ჩემი ობიექტი</div><div class="val">${esc(unitName(e.unitId))}</div></div></div>
    <div class="tile"><span class="ico">${ICONS[k[0]]}</span><div style="min-width:0"><div class="lbl">შემდეგი ცვლა</div><div class="val">${ns&&sc?`${dayL} · ${k[1]}`:'დაგეგმილი არ არის'}</div><div class="small muted">${ns&&sc?`${sc.start}–${sc.end}`:''}${todayRest?' · დღეს ისვენებ':''}</div></div></div>
    <button class="tile" style="text-align:left;cursor:pointer;font:inherit;color:inherit" onclick="go('notifications')"><span class="ico">${ICONS.notifications}</span><div style="min-width:0"><div class="lbl">შეტყობინებები</div><div class="val">${unread?`${unread} წაუკითხავი`:'ახალი არ არის'}</div><div class="small muted">გახსნა →</div></div></button>
  </div>
  <div class="qa"><button class="btn primary" onclick="go('schedules')"><span class="ico">${ICONS.schedules}</span>კვირის გრაფიკი</button><button class="btn" onclick="go('swaps')"><span class="ico">${ICONS.swap}</span>ცვლის გაცვლა</button><button class="btn" onclick="newAppModal()"><span class="ico">${ICONS.plus}</span>ახალი განაცხადი</button></div>`;
  return h.replace('</h1></div></div>','</h1></div></div>'+hero)}}
/* ===================== V3.14: interface (theme) picker ===================== */
const TH_LIGHT={fg:'#1F1D2B',muted:'#5E5A6E',surface:'#FFFFFF',ok:'#1E7B45','ok-soft':'#E3F4EA',warn:'#7A4F00','warn-soft':'#FFF4D1',bad:'#B42318','bad-soft':'#FDE8E6','accent-fg':'#FFFFFF'};
const TH_DARK={fg:'#EEEDF2',muted:'#A9A7B4',ok:'#6FD39A','ok-soft':'#183626',warn:'#F2C65A','warn-soft':'#3A2F12',bad:'#F28B7E','bad-soft':'#3F1D19'};
const THEMES=[
 {id:'',name:'G იასამნისფერი',desc:'სტანდარტული · ნათელი ან მუქი სისტემის მიხედვით',dark:false,bg:'#F7F6FB',s2:'#F1EEF8',line:'#E4E1EE',accent:'#6D4AE0',soft:'#EFEAFD'},
 {id:'g_light',name:'G ნათელი',dark:false,bg:'#F5F6FA',s2:'#EDEFF6',line:'#DFE2EC',accent:'#3B4BDB',soft:'#E6E9FC'},
 {id:'g_dark',name:'G მუქი',dark:true,bg:'#121318',surface:'#1B1D24',s2:'#24262F',line:'#33363F',accent:'#A3A8FF',soft:'#2A2D4A'},
 {id:'mint',name:'გაზაფხულის პიტნა',dark:false,bg:'#F3F8F4',s2:'#E8F1EA',line:'#D8E6DB',accent:'#1F5A2E',soft:'#E0EFE3'},
 {id:'cherry',name:'ალუბლის ყვავილი',dark:false,bg:'#FBF5F7',s2:'#F5EAEE',line:'#EBD9E0',accent:'#9B2257',soft:'#F7E3EB'},
 {id:'citrus',name:'ზაფხულის ციტრუსი',dark:false,bg:'#FBF8EC',s2:'#F4EED8',line:'#E8DFC2',accent:'#7A4A0E',soft:'#F5EBCF'},
 {id:'sea',name:'ზღვის ნაპირი',dark:false,bg:'#F2F7FA',s2:'#E6EFF5',line:'#D5E3EC',accent:'#1D5F8A',soft:'#DFEDF6'},
 {id:'lagoon',name:'ლაგუნა',dark:true,bg:'#0F1A1A',surface:'#162424',s2:'#1D2E2E',line:'#2A3E3D',accent:'#7FD8B8',soft:'#1E3A34'},
 {id:'coral',name:'მარჯანი',dark:false,bg:'#FCF7F4',s2:'#F6ECE6',line:'#ECDCD3',accent:'#B13A26',soft:'#F8E4DE'},
 {id:'dune',name:'ქვიშის დიუნა',dark:false,bg:'#F8F4EC',s2:'#F0E9DC',line:'#E3D9C6',accent:'#6E4A12',soft:'#EFE5D2'},
 {id:'autumn',name:'შემოდგომა',dark:false,bg:'#FBF6EE',s2:'#F4EADC',line:'#E8D9C4',accent:'#9A4512',soft:'#F5E3D2'},
 {id:'terracotta',name:'ტერაკოტა',dark:true,bg:'#1C1212',surface:'#261A19',s2:'#302220',line:'#43302D',accent:'#F0A58C',soft:'#3F2620'},
 {id:'forest',name:'ტყე',dark:true,bg:'#0F1510',surface:'#182019',s2:'#202A21',line:'#2F3B30',accent:'#A8D88A',soft:'#26381F'},
 {id:'mono',name:'შავ-თეთრი',desc:'მონოქრომული — მთელი აპი შავ-თეთრში',dark:false,bg:'#FFFFFF',s2:'#F2F2F2',line:'#DEDEDE',accent:'#1A1A1A',soft:'#ECECEC',vivid:true,mono:true},
 {id:'mono2',name:'მკაფიო შავ-თეთრი',desc:'მაღალი კონტრასტი — სუფთა შავი და თეთრი, ნაცრისფერის გარეშე',dark:false,bg:'#FFFFFF',s2:'#F0F0F0',line:'#000000',accent:'#000000',soft:'#E6E6E6',vivid:true,mono:true,hard:true},
 {id:'colorful',name:'ფერადი იკონები',desc:'მენიუს ფერადი, გრადიენტული იკონები (მხოლოდ ამ ინტერფეისში)',dark:false,bg:'#FBFBFD',s2:'#EFF0F6',line:'#E2E4EC',accent:'#6366F1',soft:'#E8E9FD'}];
THEMES.forEach(t=>{if(!t.desc)t.desc=t.dark?'მუქი ზედაპირები და მკაფიო აქცენტები':'ნათელი ზედაპირები და მკაფიო აქცენტები'});
const TH_KEYS=['bg','surface','surface2','fg','muted','line','accent','accent-fg','accent-soft','ok','ok-soft','warn','warn-soft','bad','bad-soft','info','info-soft'];
function curTheme(){try{return localStorage.getItem('ghr-theme')||''}catch(e){return ''}}
function applyTheme(id){const r=document.documentElement;TH_KEYS.forEach(k=>r.style.removeProperty('--'+k));const t=THEMES.find(x=>x.id===id);
  if(!t||!t.id){r.removeAttribute('data-theme');return}
  const base=t.dark?TH_DARK:TH_LIGHT;const v={...base,bg:t.bg,surface:t.surface||base.surface,surface2:t.s2,line:t.line,accent:t.accent,'accent-soft':t.soft,'accent-fg':t.dark?t.bg:'#FFFFFF',info:t.accent,'info-soft':t.soft};
  r.setAttribute('data-theme',t.dark?'dark':'light');Object.entries(v).forEach(([k,x])=>r.style.setProperty('--'+k,x))}
function setTheme(id){try{id?localStorage.setItem('ghr-theme',id):localStorage.removeItem('ghr-theme')}catch(e){}applyTheme(id);themeModal()}
function themeModal(){const cur=curTheme();const ct=THEMES.find(t=>t.id===cur)||THEMES[0];
  openModal(`<div class="row spread"><h2 style="margin:0">ინტერფეისის არჩევა</h2><button class="btn sm" onclick="closeModal()" aria-label="დახურვა">✕</button></div>
  <p class="small muted" style="margin:6px 0 14px">არჩეულია: <strong>${esc(ct.name)}</strong> · არჩევანი ინახება ამ მოწყობილობაზე</p>
  <div class="th-grid">${THEMES.map(t=>{const on=t.id===cur;const sf=t.surface||'#FFFFFF';return `<button class="th-card ${on?'on':''}" onclick="setTheme('${t.id}')" aria-pressed="${on}">
    <span class="th-prev" style="background:${t.bg};border-color:${t.line}"><span class="th-bar" style="background:${sf};border-color:${t.line}"></span><span class="th-dot" style="background:${t.mono?'linear-gradient(135deg,#111 50%,#fff 50%)':t.pastel?'linear-gradient(135deg,#F3B6CF,#C9B8F0,#FFE8C6,#B5E3C4,#A9D6F2)':t.rainbow?'linear-gradient(135deg,#EF4444,#EAB308,#22C55E,#3B82F6,#8B5CF6)':t.vivid?'linear-gradient(135deg,#0EA5A0,#8B5CF6,#F97316)':t.accent}"></span></span>
    <span class="th-name">${esc(t.name)}</span><span class="th-desc">${esc(t.desc)}</span>${on?'<span class="th-on">✓ არჩეულია</span>':''}</button>`}).join('')}</div>`)}
applyTheme(curTheme());
/* entry points: side menu (above logout) and profile */
{const _r=render;render=function(){_r();const f=document.querySelector('.rail-foot');if(f&&!f.querySelector('.th-open')){const b=document.createElement('button');b.className='btn sm th-open';b.style.marginTop='8px';b.innerHTML=`<span class="ico" style="width:16px;height:16px">${ICONS.palette}</span>ინტერფეისი`;b.onclick=themeModal;const lo=[...f.querySelectorAll('button')].find(x=>x.textContent.trim()==='გასვლა');lo?f.insertBefore(b,lo):f.appendChild(b)}}}
{const _pv=profileView;profileView=function(){return _pv().replace('<div class="page-head"><h1>პროფილი</h1></div>',`<div class="page-head"><h1>პროფილი</h1><button class="btn" onclick="themeModal()"><span class="ico">${ICONS.palette}</span>ინტერფეისის არჩევა</button></div>`)}}
Object.assign(ICONS,{palette:I('<circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><circle cx="6.5" cy="12.5" r="1.5"/><path d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A5.6 5.6 0 0 0 22 9.8C22 5.5 17.5 2 12 2z"/>')});
/* ===================== V3.14: function search (command list) ===================== */
const FUNCS=()=>{const all=()=>true;return [
 ['მთავარი','home',[['მთავარი გვერდი','ობიექტი, შემდეგი ცვლა, სამუშაოს დაწყება/დასრულება',"go('home')",all]]],
 ['განაცხადები','apps',[['ახალი განაცხადი','შვებულება, ბიულეტენი, ზეგანაკვეთური და სხვა — გაგზავნის ფანჯარა','newAppModal()',all],['ჩემი განაცხადები','გაგზავნილი განაცხადები და მათი სტატუსი',"go('apps')",all],['დასადასტურებელი','მოლოდინში მყოფი განაცხადები და გაცვლები',"go('inbox')",isMgr],['გუნდის განაცხადები','ჩემი გუნდის ნამუშევარი დრო და განაცხადები',"go('team')",isMgr],['დეკრეტი','დეკრეტული შვებულებების რეესტრი',"go('decret')",isMgr],['მივლინება','მივლინებების რეესტრი',"go('trips')",all],['გაცდენა','გაცდენების რეესტრი',"go('absence')",isMgr],['დაგვიანებები','დაგვიანებები და ახსნა-განმარტება',"go('lateness')",all]]],
 ['გრაფიკი და დრო','schedules',[['კვირის გრაფიკი','ობიექტის ცვლები და დასვენების დღეები',"go('schedules')",all],['ცვლის გაცვლა','გაცვლის მოთხოვნები და პასუხები',"go('swaps')",all],['ცვლის გაცვლის მოთხოვნა','დღისა და კოლეგის არჩევა — გაგზავნის ფანჯარა','openSwap()',all],['ტაბელი','ნამუშევარი საათები თვის მიხედვით',"go('timesheet')",all],['კალენდარი','შვებულებები და ბიულეტენები კალენდარზე',"go('calendar')",all],['ცვლის ტიპები','დილის, საღამოს, დამატებითი ცვლის საათები',"S.tab.sch='types';go('schedules')",isMgr]]],
 ['თანამშრომლები','employees',[['თანამშრომლების სია','ობიექტების მიხედვით დაჯგუფებული',"go('employees')",isMgr],['ახალი თანამშრომლის დანიშვნა','დანიშვნის ფანჯარა',"go('employees');empModal()",isAdmin],['ცნობარი','კოლეგების კონტაქტები',"go('directory')",all],['სტრუქტურა და შტატები','ობიექტები და თანამდებობები',"go('structure')",isMgr],['ორგანიზაციული ხე','დაქვემდებარების სქემა',"go('orgtree')",isMgr]]],
 ['დოკუმენტები','documents',[['დოკუმენტები','შინაგანაწესი, ინსტრუქციები, გაცნობა',"go('documents')",all],['გენერირებული დოკუმენტები','ბრძანებები, ცნობები, ხელშეკრულებები',"go('gendocs')",all],['დოკუმენტის გენერაცია','შაბლონიდან ახალი დოკუმენტი — ფანჯარა',"go('gendocs');genModal()",isMgr],['შაბლონები','დოკუმენტების შაბლონები',"go('templates')",isAdmin]]],
 ['ხელფასი','payroll',[['ხელფასები','უწყისი, დანამატები, ბანკის ფაილი',"go('payroll')",isAdmin],['ჩემი ხელფასი','საანგარიშო ფურცელი',"go('payslip')",()=>!isAdmin()]]],
 ['რეპორტები','reports',[['დასწრება','გეგმა და ფაქტი თანამშრომლებით',"S.tab.rep='att';go('reports')",isAdmin],['დაგვიანებების რეპორტი','თვის დაგვიანებები',"S.tab.rep='late';go('reports')",isAdmin],['ნამუშევარი დრო','საათები, შვებულება, ბიულეტენი',"S.tab.rep='tabel';go('reports')",isAdmin],['შვებულების ბალანსი','გამოყენებული და დარჩენილი დღეები',"S.tab.rep='limits';go('reports')",isAdmin],['გათავისუფლებულები','გათავისუფლების საფუძვლები',"S.tab.rep='exempt';go('reports')",isAdmin],['ქმედებების ლოგი','ვინ, როდის, რა შეცვალა',"S.tab.rep='audit';go('reports')",isAdmin]]],
 ['შეტყობინებები','notifications',[['შეტყობინებები','წაუკითხავი და წაკითხული',"go('notifications')",all],['ყველას წაკითხულად მონიშვნა','წაუკითხავი შეტყობინებების გასუფთავება','readAll()',all]]],
 ['პროფილი','profile',[['პროფილი','ტელეფონი, ელ.ფოსტა',"go('profile')",all],['პაროლის შეცვლა','ახალი პაროლის დაყენება',"go('profile')",all],['ინტერფეისის არჩევა','ფერები და თემა','themeModal()',all],['გასვლა','სისტემიდან გასვლა','logout()',all]]],
 ['პარამეტრები','settings',[['ზოგადი პარამეტრები','კომპანია, კანონის ნორმები, მომხმარებლები',"go('settings')",isAdmin],['SMS','მასობრივი გაგზავნა და API',"go('sms')",isAdmin],['მონაცემების იმპორტი','Excel / Self.HR',"go('import')",isAdmin]]]
].map(([g,ic,list])=>[g,ic,list.filter(f=>f[3]())]).filter(x=>x[2].length)};
function funcBlock(q){const t=(q||'').trim().toLowerCase();const words=t.split(/\s+/).filter(Boolean);
  const groups=FUNCS().map(([g,ic,list])=>[g,ic,list.filter(f=>{if(!words.length)return true;const hay=(g+' '+f[0]+' '+f[1]).toLowerCase();const lat=translit(hay);return words.every(w=>hay.includes(w)||(/^[a-z0-9]+$/.test(w)&&lat.includes(w)))})]).filter(x=>x[2].length);
  if(!groups.length)return '';const n=groups.reduce((a,x)=>a+x[2].length,0);
  return `<div class="card fn-box" style="margin-bottom:12px"><div class="row" style="gap:8px;align-items:baseline;margin-bottom:6px"><h2 style="margin:0">${words.length?'ფუნქციები':'აირჩიეთ ფუნქცია'}</h2><span class="small muted">${words.length?n+' ნაპოვნია':'ან მოძებნეთ სახელით ზემოთ'}</span></div>${groups.map(([g,ic,list])=>`<div class="fn-g"><div class="fn-gh"><span class="ico">${ICONS[ic]||''}</span>${esc(g)}</div>${list.map(f=>`<button class="fn-i" onclick="${f[2]}"><span class="fn-ic">${ICONS[ic]||''}</span><span style="min-width:0"><span class="fn-t">${srHl(f[0])}</span><span class="fn-d">${srHl(f[1])}</span></span><span class="fn-go" aria-hidden="true">›</span></button>`).join('')}</div>`).join('')}</div>`}
{const _sv=EXTRA_VIEWS.search;EXTRA_VIEWS.search=function(){let h=_sv();h=h.replace(/placeholder="🔍 ჩაწერე[^"]*"/,'placeholder="🔍 ფუნქციის ან ინფორმაციის ძიება…"');
  const fb=funcBlock(S.q);const i1=h.indexOf('<div class="card empty">დაიწყე წერა');
  if(i1>=0)return h.slice(0,i1)+fb;
  const i2=h.indexOf('<div class="card empty">ვერაფერი');if(i2>=0)return fb?h.slice(0,i2)+fb:h;
  const i3=h.indexOf('<p class="small muted">ნაპოვნია');if(i3>=0&&fb)return h.slice(0,i3)+fb+h.slice(i3);return h}}
/* ===================== V3.15: G shift theme (orange, navy menu; day/night by shift) + new home ===================== */
THEMES[0]={id:'',name:'G ცვლის მიხედვით',desc:'ნარინჯისფერი · დილის ცვლაზე ნათელი, საღამოს ცვლაზე მუქი',dark:false,bg:'#F6F2EC',s2:'#F1EBE3',line:'#E6DED3',accent:'#D9480F',soft:'#FDE9DC',navy:true};
THEMES.splice(1,0,{id:'violet',name:'G იასამნისფერი',desc:'ნათელი ზედაპირები და იასამნისფერი აქცენტები',dark:false,bg:'#F7F6FB',s2:'#F1EEF8',line:'#E4E1EE',accent:'#6D4AE0',soft:'#EFEAFD'});
THEMES.push({id:'_sday',hidden:true,dark:false,bg:'#F6F2EC',s2:'#F1EBE3',line:'#E6DED3',accent:'#D9480F',soft:'#FDE9DC'},{id:'_snight',hidden:true,dark:true,bg:'#111A23',surface:'#1A2632',s2:'#223140',line:'#2E3F50',accent:'#FF8A4C',soft:'#3A2618'});
function shiftNight(){const now=new Date().toTimeString().slice(0,5);const td=todayISO();
  if(S.emp){const y=todayShift(S.emp.id,addDays(td,-1));if(y&&y.end<y.start&&now<y.end)return true;const sh=todayShift(S.emp.id,td);
    if(sh)return sh.start>='15:00'?(now>='15:30'||now<'06:00'):false}
  return now>='20:00'||now<'06:00'}
{const _ap=applyTheme;applyTheme=function(id){const r=document.documentElement;if(id){r.removeAttribute('data-rail');S._shVar=null;return _ap(id)}
  const night=shiftNight();S._shVar=night?'night':'day';_ap(night?'_snight':'_sday');r.setAttribute('data-rail','navy')}}
applyTheme(curTheme());
/* hide internal variants in the picker */
{const _tm=themeModal;themeModal=function(){const keep=THEMES.slice();for(let i=THEMES.length-1;i>=0;i--)if(THEMES[i].hidden)THEMES.splice(i,1);try{_tm()}finally{THEMES.length=0;keep.forEach(t=>THEMES.push(t))}}}
setInterval(()=>{if(curTheme()==='')applyTheme('')},60000);

/* ---------- home ---------- */
const mm2=t=>{const [h,m]=t.split(':').map(Number);return h*60+m};
const hm2=min=>pad(Math.floor(min/60))+':'+pad(Math.floor(min%60));
function workCtx(e){const td=todayISO();const now=new Date();const nowM=now.getHours()*60+now.getMinutes();
  const yd=addDays(td,-1);const ysh=todayShift(e.id,yd);
  if(ysh&&ysh.end<ysh.start&&nowM<mm2(ysh.end))return {date:yd,sc:ysh,nowM:nowM+1440};
  return {date:td,sc:todayShift(e.id,td),nowM}}
Object.assign(ICONS,{med:I('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>')});
const LV_T={paid:['შვებულება','palm'],unpaid:['უხელფასო','calx'],admin:['ადმინისტრ.','apps'],alt:['ალტ. დასვ.','rest'],sick:['ბიულეტენი','med'],trip:['მივლინება','trips'],decret:['დეკრეტი','decret'],absence:['გაცდენა','absence']};
/* ===================== V3.25: schedule icon set ===================== */
const SV=(p)=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const SCH={
 sun:['#FFF4E0',SV('<circle cx="12" cy="12" r="4.6" fill="#F59E0B"/><g stroke="#F59E0B" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g>'),'დილა'],
 moon:['#E3EAFA',SV('<path d="M20.6 14.6A8.8 8.8 0 1 1 9.4 3.4a7 7 0 0 0 11.2 11.2z" fill="#1E2A5A"/><path d="M17 3.2l.8 1.8 1.9.2-1.4 1.3.4 1.9-1.7-1-1.7 1 .4-1.9-1.4-1.3 1.9-.2z" fill="#1E2A5A"/>'),'საღამო'],
 plus:['#F0EAFF',SV('<circle cx="11" cy="11" r="7.5" fill="none" stroke="#6D3FE0" stroke-width="2"/><path d="M11 7v4.2l2.6 1.6" fill="none" stroke="#6D3FE0" stroke-width="2" stroke-linecap="round"/><circle cx="17.8" cy="17.8" r="4.2" fill="#6D3FE0"/><path d="M17.8 15.8v4M15.8 17.8h4" stroke="#FFFFFF" stroke-width="1.7" stroke-linecap="round"/>'),'დამატებითი'],
 off:['#E6F6EA',SV('<path d="M5 10h11v4.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z" fill="none" stroke="#16A34A" stroke-width="2"/><path d="M16 11.5h1.5a2.3 2.3 0 0 1 0 4.6H16M4 21h13M10 3.5c-1 1 .8 1.8 0 3" fill="none" stroke="#16A34A" stroke-width="1.9" stroke-linecap="round"/>'),'ისვენებ'],
 paid:['#E3F0FD',SV('<path d="M3.5 11.5A8.5 8.5 0 0 1 20.5 11.5c-1.4-1-2.9-1-4.2 0-1.4-1-2.9-1-4.3 0-1.4-1-2.9-1-4.3 0-1.3-1-2.8-1-4.2 0z" fill="#1E7BE6"/><path d="M12 3v1.2M12 11.5l-2.5 8.5M6 20.5h9" stroke="#1E7BE6" stroke-width="2" stroke-linecap="round" fill="none"/>'),'შვებულება'],
 sick:['#FDE8E8',SV('<rect x="3" y="7" width="18" height="13" rx="2.5" fill="none" stroke="#DC2626" stroke-width="2"/><path d="M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2" fill="none" stroke="#DC2626" stroke-width="2"/><path d="M12 10.5v6M9 13.5h6" stroke="#DC2626" stroke-width="2.6" stroke-linecap="round"/>'),'ბიულეტენი'],
 unpaid:['#F7EBDD',SV('<path d="M3 8a2 2 0 0 1 2-2h11.5a1.5 1.5 0 0 1 1.5 1.5V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#8B4A1C"/><path d="M5 9h11" stroke="#F7EBDD" stroke-width="1.3"/><circle cx="17.5" cy="16.5" r="4.3" fill="#DC2626" stroke="#F7EBDD" stroke-width="1.2"/><path d="M15.4 16.5h4.2" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>'),'უხელფასო'],
 admin:['#E0F4F0',SV('<path d="M6 3h8l4 4v6" fill="none" stroke="#0F8A75" stroke-width="2" stroke-linejoin="round"/><path d="M6 3v17h6" fill="none" stroke="#0F8A75" stroke-width="2" stroke-linejoin="round"/><path d="M9 8.5h5M9 12h4" stroke="#0F8A75" stroke-width="1.9" stroke-linecap="round"/><circle cx="17" cy="15.5" r="3.4" fill="none" stroke="#0F8A75" stroke-width="2"/><path d="M15.4 18.6l-.9 3.4 2.5-1.1 2.5 1.1-.9-3.4" fill="#0F8A75"/>'),'ადმინისტრაციული'],
 trip:['#E5ECFB',SV('<path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" fill="none" stroke="#1D4FC4" stroke-width="2"/><rect x="3" y="7" width="18" height="13" rx="2.5" fill="#1D4FC4"/><path d="M12 10.3l1.1 2.2 2.4.3-1.8 1.7.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.7 2.4-.3z" fill="#FFFFFF"/>'),'მივლინება'],
 decret:['#FCE7F0',SV('<path d="M4 6h2l1.5 7h11a6.5 6.5 0 0 0-6.5-6.5V13" fill="none" stroke="#C0246B" stroke-width="2" stroke-linejoin="round"/><path d="M12 6.5a6.5 6.5 0 0 1 6.5 6.5H12z" fill="#C0246B"/><circle cx="9" cy="18.5" r="2" fill="none" stroke="#C0246B" stroke-width="2"/><circle cx="16.5" cy="18.5" r="2" fill="none" stroke="#C0246B" stroke-width="2"/>'),'დეკრეტი'],
 absence:['#FDE7E9',SV('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="none" stroke="#C8102E" stroke-width="2"/><path d="M3.5 9.5h17" stroke="#C8102E" stroke-width="2"/><path d="M8 3v4M16 3v4" stroke="#C8102E" stroke-width="2" stroke-linecap="round"/><path d="M9.5 12.5l5 5M14.5 12.5l-5 5" stroke="#C8102E" stroke-width="2.2" stroke-linecap="round"/>'),'გაცდენა'],
 alt:['#E4F3E2',SV('<path d="M5 10h11v4.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z" fill="none" stroke="#3E8E35" stroke-width="2"/><path d="M16 11.5h1.5a2.3 2.3 0 0 1 0 4.6H16M4 21h13" fill="none" stroke="#3E8E35" stroke-width="1.9" stroke-linecap="round"/>'),'ალტ. დასვ.'],
 pend:['#EEF0F3',SV('<path d="M6.5 3h11M6.5 21h11" stroke="#4B5563" stroke-width="2.2" stroke-linecap="round"/><path d="M8 3v3.5a4 4 0 0 0 4 4 4 4 0 0 1 4 4V21M16 3v3.5a4 4 0 0 1-4 4 4 4 0 0 0-4 4V21" fill="none" stroke="#4B5563" stroke-width="2"/><path d="M9.5 19.5c.5-2 4.5-2 5 0z" fill="#B8862E"/>'),'მოლოდინში'],
 swap:['#FDE9E6',SV('<path d="M5 8.5h13l-3.5-3.5M19 15.5H6l3.5 3.5" fill="none" stroke="#D14A3A" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>'),'ცვლის გაცვლა'],
 full:['#FDE9E6',SV('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="none" stroke="#D14A3A" stroke-width="2"/><path d="M8 3v4M16 3v4" stroke="#D14A3A" stroke-width="2" stroke-linecap="round"/><g fill="#D14A3A"><rect x="7" y="11" width="2.6" height="2.6" rx=".5"/><rect x="10.7" y="11" width="2.6" height="2.6" rx=".5"/><rect x="14.4" y="11" width="2.6" height="2.6" rx=".5"/><rect x="7" y="15" width="2.6" height="2.6" rx=".5"/><rect x="10.7" y="15" width="2.6" height="2.6" rx=".5"/><rect x="14.4" y="15" width="2.6" height="2.6" rx=".5"/></g>'),'სრული გრაფიკი']};
const schIc=(k,cls)=>{const t=SCH[k]||SCH.off;return `<span class="sch-ic ${cls||''}" style="background:${t[0]}">${t[1]}</span>`};
function homeV315(){const e=S.emp;const td=todayISO();const L=limits(e);const ctx=workCtx(e);const sc=ctx.sc;const k=shiftKind(sc);
  const att=col.attendance.filter(a=>a.employeeId===e.id&&!a.out).sort((a,b)=>(b.in||'').localeCompare(a.in||''))[0]||col.attendance.find(a=>a.employeeId===e.id&&a.date===ctx.date);
  const leave=col.applications.find(a=>a.employeeId===e.id&&a.status==='approved'&&!APP_TYPES[a.type].hours&&a.from<=td&&a.to>=td);
  const variant=leave?'rest':!sc?'rest':k[0]==='moon'?'eve':k[0]==='plus'?'extra':'morn';
  const worked=att&&att.in?Math.max(0,((att.out?new Date(att.out):new Date())-new Date(att.in))/60000):0;
  let pct=0;if(sc){const s=mm2(sc.start);let en=mm2(sc.end);if(en<=s)en+=1440;pct=Math.max(0,Math.min(100,(ctx.nowM-s)/(en-s)*100))}
  const status=att&&!att.out?'<span class="wd-pill ok">● აქტიური</span>':att&&att.out?'<span class="wd-pill done">✓ დასრულდა</span>':sc&&!leave?'<span class="wd-pill wait">⏳ არ დაწყებულა</span>':'<span class="wd-pill rest">დასვენება</span>';
  const gpsD=x=>x==null?'':' · '+x+' მ',gIn=att?(att.inDist!=null?att.inDist:((String(att.note||'').match(/ობიექტამდე (\d+) მ/)||[])[1]||null)):null;const gps=(!att?'':att.inOffice===true?'<span class="wd-gps"><i style="background:#2FB36B"></i>ფილიალში</span>':att.inOffice===false?'<span class="wd-gps"><i style="background:#E5383B"></i>მოსვლა ფილიალს გარეთ'+gpsD(gIn)+'</span>':'<span class="wd-gps"><i style="background:#F2B93B"></i>GPS მიუწვდომელია</span>')+(att&&att.inLat!=null&&att.inOffice!==true?'<a class="wd-gps" target="_blank" rel="noopener" onclick="event.stopPropagation()" href="'+gmap(att.inLat,att.inLng)+'">📍 რუკა</a>':'')+(att&&att.out&&att.outNote?(att.outNote==='ობიექტის რადიუსში'?'<span class="wd-gps"><i style="background:#2FB36B"></i>წასვლა ფილიალში</span>':'<span class="wd-gps"><i style="background:#E5383B"></i>წასვლა: '+esc(att.outNote)+'</span>'+(att.outLat!=null?'<a class="wd-gps" target="_blank" rel="noopener" onclick="event.stopPropagation()" href="'+gmap(att.outLat,att.outLng)+'">📍 რუკა</a>':'')):'');
  const ns=nextShiftOf(e.id);const nsc=ns?byId('schedules',ns.scheduleId):null;
  const [y,m,d]=td.split('-');const longDate=`${+d} ${MONTHS[+m-1]}, ${y}`;
  const btn=att&&!att.out?`<button class="btn big wd-btn" onclick="checkOut()">სამუშაოს დასრულება</button>`:att&&att.out?'':(sc&&!leave?`<button class="btn big wd-btn" onclick="checkIn()">სამუშაოს დაწყება</button>`:'');
  const title={morn:'დილის ცვლა',eve:'საღამოს ცვლა',extra:'დამატებითი ცვლა',rest:leave?APP_TYPES[leave.type].l:'დღეს ისვენებ'}[variant];
  const nowT=new Date().toTimeString().slice(0,5);
  const clockPill=`<span class="wd-now"><svg viewBox="0 0 24 24" class="wd-now-ic" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><b class="num" id="clock">${nowT}</b><em>ახლა</em></span>`;
  const card=`<div class="wd wd-${variant} wd-cmp"><div class="wd-r1"><div class="wd-h"><span class="ico">${ICONS[variant==='rest'?'rest':k[0]]}</span>ჩემი სამუშაო დღე</div>${status}</div>
    <div class="wd-r2"><div class="wd-sub">${esc(title)}${sc&&!leave?` · ${sc.start}–${sc.end}`:''} · ${esc(unitName(e.unitId))}</div>${sc&&!leave?clockPill:''}</div>
    ${sc&&!leave?`<div class="wd-bar" role="img" aria-label="ცვლის მიმდინარეობა ${Math.round(pct)}%"><div class="wd-fill" style="width:${pct}%"></div><div class="wd-dot" style="left:${pct}%"></div></div><div class="wd-ends num"><span>${sc.start}</span><span>${sc.end}</span></div>`:`<div class="wd-restmsg">${nsc?`შემდეგი ცვლა: <strong>${ns.date===addDays(td,1)?'ხვალ':DOWS[dow(ns.date)]+' '+fmt(ns.date).slice(0,5)}</strong> · ${nsc.start}–${nsc.end}`:'მომავალი ცვლა დაგეგმილი არ არის'}</div>`}
    ${(att||btn)?`<div class="wd-foot">${att?`<div class="wd-wk"><span class="wd-lbl">ნამუშევარი</span> <b class="num">${hm2(worked)}</b>${att.in?` · დაწყება <b class="num">${hhmm(att.in)}</b>`:''} ${gps}</div>`:'<div></div>'}${btn}</div>`:''}</div>`;
  const myPend=col.applications.filter(a=>a.employeeId===e.id&&a.status==='pending').length;const toApprove=isMgr()?col.applications.filter(a=>a.status==='pending'&&canApprove(a)).length+pendingSwaps().length:0;
  const swapAsk=(col.swaps||[]).filter(w=>w.status==='awaiting_mate'&&w.toId===e.id).length;const unread=col.notifications.filter(n=>n.employeeId===e.id&&!n.read&&(nSpaceOf(n)===((canManageSpace()&&S.workspace==='admin')?'manage':'personal'))).length;
  const ov=[];if(isMgr())ov.push(['notifications','apps',`${toApprove} განაცხადი`,'ელოდება დასტურს',toApprove]);ov.push(['apps','apps',`${myPend} ჩემი განაცხადი`,'მოლოდინში',myPend]);if(swapAsk)ov.push(['swaps','swap',`${swapAsk} გაცვლის მოთხოვნა`,'ელოდება შენს პასუხს',swapAsk]);ov.push(['notifications','notifications',`${unread} შეტყობინება`,unread?'ახალი ამბავი':'ახალი არ არის',unread]);
  const overview=`<div class="card ov"><h2>დღის მიმოხილვა</h2>${ov.map(([v,ic,t,s,n])=>`<button class="ov-i" onclick="go('${v}')"><span class="ov-ic ${n?'on':''}">${ICONS[ic]}</span><span style="min-width:0;flex:1"><strong>${t}</strong><span class="small muted" style="display:block">${s}</span></span><span class="ov-go" aria-hidden="true">›</span></button>`).join('')}</div>`;
  const bal=`<div class="card bal"><h2>შვებულების ბალანსი</h2><div class="bal-g">${[['paid','ანაზღაურებადი'],['unpaid','უხელფასო'],['admin','ადმინისტრაციული']].map(([k2,l])=>`<div><div class="bal-v num">${L[k2].left}</div><div class="small">${l}</div></div>`).join('')}</div></div>`;
  const ws=weekStart(td);const days=[0,1,2,3,4,5,6].map(i=>addDays(ws,i));
  const week=`<div class="card wk"><div class="row spread wk-head"><h2>ჩემი კვირა</h2><span class="wk-range"><span class="ico">${GICONS.calendar}</span>${+ws.slice(8)} ${MONTHS[+ws.slice(5,7)-1]} — ${+addDays(ws,6).slice(8)} ${MONTHS[+addDays(ws,6).slice(5,7)-1]}</span></div><div class="wk-g">${days.map(dd=>{const s=todayShift(e.id,dd);const lv=col.applications.find(a=>a.employeeId===e.id&&a.status==='approved'&&!APP_TYPES[a.type].hours&&a.from<=dd&&a.to>=dd);const kk=shiftKind(s);
    const lvp=lv||col.applications.find(a=>a.employeeId===e.id&&a.status==='pending'&&!APP_TYPES[a.type].hours&&a.from<=dd&&a.to>=dd);const LT=LV_T[lvp?lvp.type:'']||LV_T.paid;
    const ty=lvp?'lv':s?kk[0]:'off';const lab=lvp?LT[0]+(lvp.status==='pending'?' ⏳':''):{sun:'დილა',moon:'საღამო',plus:'დამატებითი',off:'ისვენებ'}[ty];const ic=ty==='off'?'rest':ty==='lv'?LT[1]:ty;
    return `<div class="wk-d wt-${ty} ${lvp?'lt-'+lvp.type+(lvp.status==='pending'?' pend':''):''} ${dd===td?'today':''}" title="${lvp?esc(APP_TYPES[lvp.type].l)+(lvp.status==='pending'?' — მოლოდინში':''):''}">${dd===td?'<span class="wk-today">დღეს</span>':''}<div class="wk-dn">${DOWS[dow(dd)]}</div><div class="wk-num"><span>${+dd.slice(8)}</span></div>${schIc(lvp?(lvp.status==='pending'?'pend':lvp.type):ty,'big')}<div class="wk-lab">${lab}</div>${s&&!lvp?`<div class="wk-tm num">${s.start}–${s.end}</div>`:''}</div>`}).join('')}</div><div class="wk-acts"><button class="wk-act out" onclick="openSwap()"><span class="ico">${ICONS.swap}</span>ცვლის გაცვლა</button><button class="wk-act pri" onclick="go('schedules')"><span class="ico">${GICONS.calendar}</span>სრული გრაფიკი</button></div></div>`;
  const decs=isMgr()?col.employees.filter(x=>x.status==='decret'):[];
  const prob=isAdmin()?activeEmps().filter(x=>x.probationEnd&&x.probationEnd>=td&&daysBetween(td,x.probationEnd)<=14):[];const contr=isAdmin()?activeEmps().filter(x=>x.contractEnd&&x.contractEnd>=td&&daysBetween(td,x.contractEnd)<=30):[];
  const att2=prob.length||contr.length||decs.length?`<div class="card" style="margin-top:14px"><h2>ყურადღება</h2><div class="list" style="margin-top:8px">${prob.map(x=>`<div class="item"><span class="pill warn">⏳ გამოსაცდელი</span><div>${esc(empName(x))} — მთავრდება ${fmt(x.probationEnd)}</div></div>`).join('')}${contr.map(x=>`<div class="item"><span class="pill bad">! კონტრაქტი</span><div>${esc(empName(x))} — ვადა იწურება ${fmt(x.contractEnd)}</div></div>`).join('')}${decs.map(x=>`<div class="item click" onclick="decretInfo('${x.id}')"><span class="pill info">დეკრეტი</span><div>${esc(empName(x))} — გრაფიკიდან ამოღებული</div></div>`).join('')}</div></div>`:'';
  return `<div class="page-head"><div><h1 class="hello">გამარჯობა, ${esc(e.firstName)}</h1><div class="muted">${longDate}</div></div><button class="btn primary big-o" onclick="newAppModal()"><span class="ico">${ICONS.plus}</span>ახალი განაცხადი</button></div>
  <div class="home-g"><div class="home-l">${card}</div><div class="home-r">${overview}${bal}</div></div>${week}`}
homeView=homeV315;
/* refresh home every minute (clock, progress, worked time) */
/* top bars: desktop header (company, search, bell) + mobile bell/avatar */
{const _r=render;render=function(){_r();if(!S.emp)return;const main=document.querySelector('.main');if(!main)return;const unread=col.notifications.filter(n=>n.employeeId===S.emp.id&&!n.read&&(nSpaceOf(n)===((canManageSpace()&&S.workspace==='admin')?'manage':'personal'))).length;
  const bell='';/* ზედა ზარი ამოღებულია — შეტყობინებები მხოლოდ ქვედა ზოლშია */
  if(!main.querySelector('.dtop')){const d=document.createElement('div');d.className='dtop';d.innerHTML=`<div class="dtop-co"><span class="ico">${ICONS.building}</span>${esc(coName())}</div><div class="dtop-r"><button class="tb-ic" onclick="openFn()" aria-label="ფუნქციის ძიება">${ICONS.search}</button>${bell}</div>`;main.insertBefore(d,main.firstChild)}
  const tb=main.querySelector('.topbar');if(tb&&!tb.querySelector('.tb-act')){const a=document.createElement('div');a.className='tb-act';a.innerHTML=`${S.view!=='search'?`<button class="tb-ic" onclick="openFn()" aria-label="ფუნქციის ძიება">${ICONS.search}</button>`:''}${bell}<button class="tb-av" onclick="go('profile')" aria-label="პროფილი">${esc(initials(S.emp))}</button>`;tb.appendChild(a)}
  if(curTheme()===''){const v=shiftNight()?'night':'day';if(v!==S._shVar)applyTheme('')}}}
Object.assign(ICONS,{building:I('<rect x="4" y="2" width="16" height="20" rx="1"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>')});
/* ===================== V3.16: function search popup (command palette) ===================== */
function fnList(q){const keep=S.q;S.q=q;let h='';try{h=funcBlock(q)}finally{S.q=keep}
  h=h.replace(/class="card fn-box"[^>]*>/,'class="fn-box">').replace(/onclick="(?!closeModal)/g,'onclick="closeModal();');
  return h||`<div class="empty">ფუნქცია ვერ მოიძებნა.<br><button class="btn sm" style="margin-top:10px" onclick="S.q=val('fq');closeModal();go('search')">მონაცემებში ძიება: „${esc(q)}“</button></div>`}
function fnType(el){const box=document.getElementById('fn-list');if(box)box.innerHTML=fnList(el.value)}
function fnKey(ev,el){if(ev.key==='Enter'){const b=document.querySelector('#fn-list .fn-i');if(b)b.click();else{S.q=el.value;closeModal();go('search')}}}
function openFn(){openModal(`<div class="fn-pal"><div class="fn-in"><span class="ico">${ICONS.search}</span><input id="fq" placeholder="ფუნქციის ძიება" autocomplete="off" oninput="fnType(this)" onkeydown="fnKey(event,this)" aria-label="ფუნქციის ძიება"><button class="tb-ic" onclick="closeModal()" aria-label="დახურვა">${I('<path d="M18 6L6 18M6 6l12 12"/>')}</button></div>
  <div id="fn-list">${fnList('')}</div>
  <button class="btn" style="width:100%;margin-top:10px;justify-content:center" onclick="S.q=val('fq');closeModal();go('search')"><span class="ico">${ICONS.search}</span>ძიება ყველა მონაცემში (თანამშრომლები, განაცხადები, ცვლები…)</button></div>`);
  setTimeout(()=>{const i=document.getElementById('fq');if(i)i.focus()},30)}
/* home: visible search bar under the greeting */
{const _h=homeView;homeView=function(){return _h().replace('<div class="home-g">',`<button class="fsb" onclick="openFn()"><span class="ico">${ICONS.search}</span><span>ფუნქციის ძიება — მაგ. „შვებულება“, „გრაფიკი“, „ცვლის გაცვლა“</span><kbd>Ctrl K</kbd></button><div class="home-g">`)}}
/* ===================== V3.17: search inside the side panel (type in place, results right there) ===================== */
{const _n=V3NAV;V3NAV=function(p,u){return _n(p,u).filter(n=>n[0]!=='search')}}
S.rq=S.rq||'';
function rqHl(t,words){t=String(t??'');if(!words.length)return esc(t);const re=new RegExp('('+words.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','gi');return t.split(re).map((p,i)=>i%2?`<mark>${esc(p)}</mark>`:esc(p)).join('')}
function rqResults(q){const words=q.trim().toLowerCase().split(/\s+/).filter(Boolean);S._rqActs=[];if(!words.length)return '';
  const hit=(hay,lat)=>words.every(w=>hay.includes(w)||(/^[a-z0-9]+$/.test(w)&&lat.includes(w)));
  const fn=[];FUNCS().forEach(([g,ic,list])=>list.forEach(f=>{const h=(g+' '+f[0]+' '+f[1]).toLowerCase();if(hit(h,translit(h)))fn.push({ic,t:f[0],s:g,a:f[2]})}));
  const data=srItems().filter(x=>hit(x.hay,x.hayLat));const groups={};data.forEach(x=>(groups[x.cat]=groups[x.cat]||[]).push(x));
  const item=(ic,t,s,a)=>{const i=S._rqActs.push(a)-1;return `<button class="rq-i" onclick="rqGo(${i})"><span class="rq-ic">${ICONS[ic]||ICONS.search}</span><span class="rq-tx"><span class="rq-t">${rqHl(t,words)}</span><span class="rq-s">${rqHl(s,words)}</span></span></button>`};
  const CAT_IC={employees:'employees',units:'pin',positions:'structure',shifts:'schedules',swaps:'swap',applications:'apps',attendance:'timesheet',documents:'documents',gendocs:'documents',templates:'documents',notifications:'notifications',sms:'notifications',audit:'reports',schedules:'schedules'};
  let h='';if(fn.length)h+=`<div class="rq-gh">ფუნქციები <span>${fn.length}</span></div>`+fn.slice(0,8).map(f=>item(f.ic,f.t,f.s,f.a)).join('');
  Object.keys(SEARCH_CATS).filter(c=>groups[c]).forEach(c=>{const g=groups[c].sort((a,b)=>(b.date||'').localeCompare(a.date||''));h+=`<div class="rq-gh">${SEARCH_CATS[c]} <span>${g.length}</span></div>`+g.slice(0,5).map(x=>item(CAT_IC[c],x.title,x.sub,x.open)).join('')+(g.length>5?`<div class="rq-more">+${g.length-5} — დააზუსტე სიტყვით</div>`:'')});
  return h||'<div class="rq-none">ვერაფერი მოიძებნა</div>'}
function rqGo(i){const a=(S._rqActs||[])[i];if(!a)return;S.railOpen=false;try{new Function(a)()}catch(e){}render()}
function rqUpdate(){const res=document.getElementById('rq-res'),nav=document.querySelector('.rail .nav'),x=document.getElementById('rq-x');if(!res)return;const on=!!S.rq.trim();res.innerHTML=on?rqResults(S.rq):'';res.style.display=on?'':'none';if(nav)nav.style.display=on?'none':'';if(x)x.style.visibility=S.rq?'visible':'hidden'}
function rqInput(el){S.rq=el.value;rqUpdate()}
function rqKey(ev,el){if(ev.key==='Escape'){el.value='';S.rq='';rqUpdate()}if(ev.key==='Enter'){const b=document.querySelector('#rq-res .rq-i');if(b)b.click()}}
function rqClear(){S.rq='';const i=document.getElementById('rq');if(i){i.value='';i.focus()}rqUpdate()}
openFn=function(){if(window.innerWidth<=860&&!S.railOpen){(window.gmToggle?gmToggle():(S.railOpen=true,render()))}setTimeout(()=>{const i=document.getElementById('rq');if(i){i.focus();i.select()}},60)};
{const _r=render;render=function(){const ae=document.activeElement;const had=ae&&ae.id==='rq';const pos=had?ae.selectionStart:0;_r();if(!S.emp)return;const rail=document.querySelector('.rail');if(!rail)return;
  if(!rail.querySelector('.rq')){const d=document.createElement('div');d.className='rq';d.innerHTML=`<div class="rq-in"><span class="ico">${ICONS.search}</span><input id="rq" placeholder="ძიება…" autocomplete="off" aria-label="ძიება" oninput="rqInput(this)" onkeydown="rqKey(event,this)"><button id="rq-x" class="rq-x" onclick="rqClear()" aria-label="გასუფთავება">${I('<path d="M18 6L6 18M6 6l12 12"/>')}</button></div><div id="rq-res" class="rq-res"></div>`;const br=rail.querySelector('.brand');br?br.after(d):rail.prepend(d);d.querySelector('#rq').value=S.rq}
  rqUpdate();if(had){const i=document.getElementById('rq');if(i){i.focus();try{i.setSelectionRange(pos,pos)}catch(e){}}}}}
/* ===================== V3.18: "G მწვანე" interface — top menu, tiles, time ring, week list ===================== */
THEMES.splice(2,0,{id:'green',name:'G მწვანე',desc:'მწვანე ღილაკები და ოქროსფერი აქცენტები',dark:false,bg:'#EEF5F1',s2:'#E3EFE8',line:'#D3E4DA',accent:'#0F6B4F',soft:'#DDEFE6'});
{const _ap=applyTheme;applyTheme=function(id){_ap(id);const t=THEMES.find(x=>x.id===id);const r=document.documentElement;if(t&&t.layout==='top')r.setAttribute('data-layout','top');else r.removeAttribute('data-layout')}}
applyTheme(curTheme());
const isTop=()=>document.documentElement.getAttribute('data-layout')==='top';
openFn=function(){if((window.innerWidth<=860||isTop())&&!S.railOpen){(window.gmToggle?gmToggle():(S.railOpen=true,render()))}setTimeout(()=>{const i=document.getElementById('rq');if(i){i.focus();i.select()}},60)};
Object.assign(ICONS,{palm:I('<path d="M12 22V11M12 11C10 7 6 6 3 7c3 0 6 1 9 4zM12 11c2-4 6-5 9-4-3 0-6 1-9 4zM12 11c-1-4-4-7-7-8 2 2 5 5 7 8zM12 11c1-4 4-7 7-8-2 2-5 5-7 8z"/><path d="M8 22h8"/>'),calx:I('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M10 14l4 4M14 14l-4 4"/>'),wallet:I('<path d="M20 7H5a2 2 0 0 1 0-4h13v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15V7"/><circle cx="16" cy="14" r="1.5"/>'),chev:I('<path d="M9 18l6-6-6-6"/>'),chevl:I('<path d="M15 18l-6-6 6-6"/>')});
const MON3=['იან','თებ','მარ','აპრ','მაი','ივნ','ივლ','აგვ','სექ','ოქტ','ნოე','დეკ'];
function homeGreen(){const e=S.emp;const td=todayISO();const L=limits(e);const ctx=workCtx(e);const sc=ctx.sc;
  const att=col.attendance.filter(a=>a.employeeId===e.id&&!a.out).sort((a,b)=>(b.in||'').localeCompare(a.in||''))[0]||col.attendance.find(a=>a.employeeId===e.id&&a.date===ctx.date);
  const leave=col.applications.find(a=>a.employeeId===e.id&&a.status==='approved'&&!APP_TYPES[a.type].hours&&a.from<=td&&a.to>=td);
  const worked=att&&att.in?Math.max(0,((att.out?new Date(att.out):new Date())-new Date(att.in))/60000):0;
  let pct=0;if(sc&&!leave){const s=mm2(sc.start);let en=mm2(sc.end);if(en<=s)en+=1440;pct=Math.max(0,Math.min(100,(ctx.nowM-s)/(en-s)*100))}
  const [y,m,d]=td.split('-');const longDate=`${DOW_KA(td)}, ${+d} ${MONTHS[+m-1]} ${y}`;
  const pend=isMgr()?col.applications.filter(a=>a.status==='pending'&&canApprove(a)).length+pendingSwaps().length:col.applications.filter(a=>a.employeeId===e.id&&a.status==='pending').length;
  const unread=col.notifications.filter(n=>n.employeeId===e.id&&!n.read&&(nSpaceOf(n)===((canManageSpace()&&S.workspace==='admin')?'manage':'personal'))).length;
  const tiles=(isMgr()?[['people','employees','თანამშრომლები',0],['requests','apps','განაცხადები',pend],['work','schedules','გრაფიკი',0],[isAdmin()?'payroll':'payslip','wallet',isAdmin()?'ხელფასები':'ჩემი ხელფასი',0],['docs','documents','დოკუმენტები',0],...(isAdmin()?[['reports','reports','რეპორტები',0]]:[['notifications','notifications','შეტყობინებები',unread]])]
    :[['requests','apps','განაცხადები',pend],['work','schedules','გრაფიკი',0],['swaps','swap','ცვლის გაცვლა',(col.swaps||[]).filter(w=>w.status==='awaiting_mate'&&w.toId===e.id).length],['docs','documents','დოკუმენტები',0],['payslip','wallet','ჩემი ხელფასი',0],['notifications','notifications','შეტყობინებები',unread]]);
  const C=2*Math.PI*88;const status=att&&!att.out?'<span class="g-pill ok">● აქტიური</span>':att&&att.out?'<span class="g-pill">✓ დასრულდა</span>':sc&&!leave?'<span class="g-pill wait">⏳ არ დაწყებულა</span>':'<span class="g-pill">დასვენება</span>';
  const btn=att&&!att.out?`<button class="btn g-big" onclick="checkOut()"><span class="g-stop"></span>სამუშაოს დასრულება</button>`:att&&att.out?'':(sc&&!leave?`<button class="btn g-big" onclick="checkIn()"><span class="ico">${ICONS.sun}</span>სამუშაოს დაწყება</button>`:'');
  const gps=!att?'':att.inOffice===true?'ფილიალში':att.inOffice===false?'ფილიალს გარეთ':'GPS მიუწვდომელია';
  const timeCard=`<div class="card g-time"><div class="row spread"><h2>სამუშაო დრო</h2>${status}</div>
    <div class="g-ring"><svg viewBox="0 0 200 200" role="img" aria-label="ცვლის მიმდინარეობა ${Math.round(pct)}%"><circle cx="100" cy="100" r="88" class="g-rb"/><circle cx="100" cy="100" r="88" class="g-rf" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct/100)}" transform="rotate(-90 100 100)"/></svg><div class="g-rc"><div class="g-rv num">${att?hm2(worked):(sc&&!leave?sc.start:'—')}</div><div class="g-rl">${att?'ნამუშევარი დრო':sc&&!leave?'ცვლის დაწყება':leave?esc(APP_TYPES[leave.type].l):'დღეს ისვენებ'}</div></div></div>
    <div class="g-kv"><div><span>დაწყება</span><strong class="num">${att?hhmm(att.in):sc&&!leave?sc.start:'—'}</strong></div><div><span>მიმდინარე დრო</span><strong class="num" id="clock">${new Date().toTimeString().slice(0,5)}</strong></div></div>
    ${btn}${gps?`<div class="g-gps"><span class="ico">${ICONS.pin}</span>${gps}</div>`:''}</div>`;
  const off=S.hw||0;const ws=addDays(weekStart(td),off*7);const days=[0,1,2,3,4,5,6].map(i=>addDays(ws,i));const sel=S.hd&&days.includes(S.hd)?S.hd:(days.includes(td)?td:ws);
  const fmtR=x=>`${+x.slice(8)} ${MON3[+x.slice(5,7)-1]}`;
  const up=col.shifts.filter(s=>s.employeeId===e.id&&s.date>=sel).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
  const dayLbl=x=>x===td?'დღეს':x===addDays(td,1)?'ხვალ':DOW_KA(x);
  const nowHM=new Date().toTimeString().slice(0,5);
  const list=up.map(s=>{const c=byId('schedules',s.scheduleId)||{};const k=shiftKind(c);const cur=s.date===td&&att&&!att.out;return `<button class="g-sh" onclick="go('schedules')"><span class="g-shic">${ICONS[k[0]]}</span><span style="flex:1;min-width:0"><span class="g-sht"><strong>${dayLbl(s.date)},</strong> ${+s.date.slice(8)} ${MONTHS[+s.date.slice(5,7)-1]}</span><span class="g-shs num">${c.start||''} – ${c.end||''} · ${k[1]}</span></span>${cur?'<span class="g-pill ok">მიმდინარე</span>':`<span class="ico g-go">${ICONS.chev}</span>`}</button>`}).join('')||'<div class="empty" style="padding:18px">მომავალი ცვლა დაგეგმილი არ არის</div>';
  const week=`<div class="card g-week"><div class="row spread"><h2>კვირის გრაფიკი</h2><div class="row" style="gap:4px"><span class="small muted">${fmtR(ws)} — ${fmtR(addDays(ws,6))}</span><button class="tb-ic" onclick="S.hw=(S.hw||0)-1;S.hd=null;render()" aria-label="წინა კვირა">${ICONS.chevl}</button><button class="tb-ic" onclick="S.hw=(S.hw||0)+1;S.hd=null;render()" aria-label="შემდეგი კვირა">${ICONS.chev}</button></div></div>
    <div class="g-days">${days.map(x=>{const has=col.shifts.some(s=>s.employeeId===e.id&&s.date===x);return `<button class="g-day ${x===sel?'on':''} ${x===td?'today':''}" onclick="S.hd='${x}';render()" aria-pressed="${x===sel}"><span class="num">${+x.slice(8)}</span><span>${DOWS[dow(x)]}</span><i class="${has?'w':'r'}" title="${has?'სამუშაო დღე':'დასვენება'}"></i></button>`}).join('')}</div>
    <div class="g-list">${list}</div><a href="#" class="g-link" onclick="event.preventDefault();go('schedules')">სრული გრაფიკი →</a></div>`;
  const bal=`<div class="g-bal"><h3>შვებულების ბალანსი</h3><div class="g-balg">${[['palm','paid','ანაზღაურებადი'],['calx','unpaid','უხელფასო'],['apps','admin','ადმინისტრაციული']].map(([ic,k2,l])=>`<div><span class="ico">${ICONS[ic]}</span><div><strong class="num">${L[k2].left} დღე</strong><div class="small">${l}</div></div></div>`).join('')}</div></div>`;
  const banner=pend?`<button class="g-ban" onclick="go('${isMgr()?'inbox':'apps'}')"><span class="ico">${ICONS.apps}</span><span style="flex:1"><strong>${pend} ${isMgr()?'განაცხადი':'ჩემი განაცხადი'}</strong> ${isMgr()?'ელოდება დასტურს':'მოლოდინშია'}</span><strong>ნახვა →</strong></button>`:'';
  return `<div class="page-head"><div><h1 class="hello">გამარჯობა, ${esc(e.firstName)}</h1><div class="muted">${longDate}</div></div><button class="btn g-out" onclick="newAppModal()"><span class="ico">${ICONS.plus}</span>ახალი განაცხადი</button></div>
  <div class="g-tiles">${tiles.map(([v,ic,l,n])=>`<button class="g-tile" onclick="go('${v}')"><span class="g-tic">${ICONS[ic]}${n?`<span class="g-badge">${n}</span>`:''}</span><span class="g-tl" data-s="${({'თანამშრომლები':'გუნდი','ჩემი ხელფასი':'ხელფასი','ცვლის გაცვლა':'გაცვლა','შეტყობინებები':'შეტყობ.'})[l]||l}"><span>${l}</span></span></button>`).join('')}</div>
  <div class="g-grid"><div>${timeCard}</div><div class="g-right">${week}${bal}${banner}</div></div>`}
{const _hv=homeView;homeView=function(){return isTop()?homeGreen():_hv()}}
/* top menu bar (desktop, green layout) */
{const _r=render;render=function(){_r();if(!S.emp||!isTop())return;const main=document.querySelector('.main');if(!main||main.querySelector('.tnav'))return;
  const unread=col.notifications.filter(n=>n.employeeId===S.emp.id&&!n.read&&(nSpaceOf(n)===((canManageSpace()&&S.workspace==='admin')?'manage':'personal'))).length;const act=V3ACTIVE();
  const tabs=[['home','მთავარი'],...(isMgr()?[['people','გუნდი']]:[]),['requests','განაცხადები'],['work','გრაფიკი'],...(isMgr()?[['inbox','დასადასტურებელი']]:[])];
  const t=document.createElement('div');t.className='tnav';t.innerHTML=`<div class="tn-brand"><img class="brand-mark" src="/hr-app/app-icons/chido-hr-192.png" width="36" height="36" alt=""><strong>CHIDO HR</strong><span class="muted">${esc(settings().company||'')}</span></div>
  <nav class="tn-tabs">${tabs.map(([v,l])=>`<button class="${act===v?'on':''}" onclick="go('${v}')">${l}</button>`).join('')}<button onclick="(window.gmToggle?gmToggle():(S.railOpen=true,render()))">მეტი</button></nav>
  <div class="tn-r"><button class="tb-ic" onclick="openFn()" aria-label="ძიება">${ICONS.search}</button><button class="tb-ic" onclick="go('notifications')" aria-label="შეტყობინებები">${ICONS.notifications}${unread?`<span class="badge">${unread}</span>`:''}</button><button class="tn-av" onclick="go('profile')" aria-label="პროფილი"><span>${esc(initials(S.emp))}</span>${I('<path d="M6 9l6 6 6-6"/>')}</button></div>`;main.insertBefore(t,main.firstChild)}}
/* ===================== V3.19: 3D icon set + bigger menu (hamburger) lines ===================== */
const IC3={"home": "k:home", "people": "k:people", "apps": "k:apps", "inbox": "k:inbox", "schedules": "k:schedules", "timesheet": "k:timesheet", "swap": "k:swap", "palm": "k:palm", "trips": "k:trips", "lateness": "k:lateness", "documents": "k:documents", "payroll": "k:payroll", "reports": "k:reports", "notifications": "k:notifications", "profile": "k:profile", "settings": "k:settings"};

const IC3MAP={home:'home',inbox:'inbox',requests:'apps',apps:'apps',mine:'apps',people:'people',employees:'people',team:'people',directory:'people',work:'schedules',schedules:'schedules',calendar:'schedules',timesheet:'timesheet',swaps:'swap',trips:'trips',lateness:'lateness',docs:'documents',documents:'documents',gendocs:'documents',templates:'documents',payroll:'payroll',payslip:'payroll',reports:'reports',notifications:'notifications',profile:'profile',settings:'settings'};
const img3=k=>IC3[k]?`<img class="i3" data-k="${k}" alt="" aria-hidden="true">`:'';
const BURGER=I('<path d="M4 6h16M4 12h16M4 18h16"/>');
{const _r=render;render=function(){_r();if(!S.emp)return;
  document.querySelectorAll('.rail .nav button, .bottombar button, .g-tile').forEach(b=>{const m=(b.getAttribute('onclick')||'').match(/go\('([a-z]+)'\)/);if(!m)return;const k=IC3MAP[m[1]];if(!k)return;const slot=b.querySelector('.g-tic')||b.querySelector('.ico');if(!slot||slot.dataset.i3)return;const badge=slot.querySelector('.g-badge');slot.innerHTML=img3(k);if(badge)slot.appendChild(badge);slot.dataset.i3='1';slot.classList.add('has3')});
  document.querySelectorAll('.g-balg .ico').forEach((s,i)=>{if(i===0&&!s.dataset.i3){s.innerHTML=img3('palm');s.dataset.i3='1';s.classList.add('has3')}});
  const hb=document.querySelector('.topbar>.btn.sm');if(hb&&!hb.dataset.bg){hb.innerHTML=BURGER;hb.dataset.bg='1';hb.classList.add('burger')}
  const bm=[...document.querySelectorAll('.bottombar button')].pop();if(bm&&!bm.getAttribute('onclick').includes('go(')){const s=bm.querySelector('.ico');if(s)s.classList.add('burger-ico')}}}
/* ===================== V3.21: select all (employees list) ===================== */
function selIds(ids,on){S.selEmp=S.selEmp||new Set();ids.forEach(id=>on?S.selEmp.add(id):S.selEmp.delete(id));render()}
{const _r=render;render=function(){_r();const q=document.getElementById('eq');if(!q||!S.selEmp)return;const idOf=inp=>((inp.getAttribute('onchange')||'').match(/toggleSel\('([^']+)'/)||[])[1];
  const all=[];document.querySelectorAll('.main table').forEach(t=>{const ids=[...t.querySelectorAll('tbody input.check')].map(idOf).filter(Boolean);if(!ids.length)return;all.push(...ids);const th=t.querySelector('thead th');if(th&&!th.querySelector('input')){const on=ids.every(i=>S.selEmp.has(i));th.innerHTML=`<input type="checkbox" class="check" ${on?'checked':''} aria-label="ამ ჯგუფის ყველას მონიშვნა" title="ამ ჯგუფის ყველას მონიშვნა">`;th.firstChild.onchange=e=>selIds(ids,e.target.checked)}});
  if(!all.length||q.parentElement.querySelector('.selall'))return;const on=all.every(i=>S.selEmp.has(i));const l=document.createElement('label');l.className='row small selall';l.style.cssText='font-weight:600;margin:0;gap:8px;min-height:44px';l.innerHTML=`<input type="checkbox" class="check" ${on?'checked':''}> ყველას მონიშვნა (${all.length})`;l.querySelector('input').onchange=e=>selIds(all,e.target.checked);q.after(l)}}
/* ===================== V3.23: GIFTOY line icons (cream + gold), G logo everywhere ===================== */
const GI=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const GICONS={
 home:GI('<path d="M4 11.4 12 4.6l8 6.8"/><path d="M5.8 10v8.4A1.6 1.6 0 0 0 7.4 20h9.2a1.6 1.6 0 0 0 1.6-1.6V10"/><path class="gf" d="M9.8 20.2v-4a2.2 2.2 0 0 1 4.4 0v4z"/>'),
 shifts:GI('<path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1"/><path d="M20.6 4.4V9h-4.6"/><path class="g" d="M12 7.6v4.6l3.1 1.9"/>'),
 reports:GI('<path d="M7.5 3.5h6.2l4.3 4.3V19a1.6 1.6 0 0 1-1.6 1.6H7.5A1.6 1.6 0 0 1 5.9 19V5.1A1.6 1.6 0 0 1 7.5 3.5z"/><path d="M13.5 3.6v3.6a1 1 0 0 0 1 1h3.4"/><path class="g" d="M9.4 17v-2.4M12 17v-4.4M14.6 17v-3.2"/>'),
 people:GI('<circle cx="9.2" cy="8" r="3.4"/><path d="M3.4 19.6a5.8 5.8 0 0 1 11.6 0"/><circle class="g" cx="16.9" cy="8.6" r="2.6"/><path class="g" d="M16 19.6h4.6a4.3 4.3 0 0 0-4.7-4.1"/>'),
 store:GI('<path d="M4.3 9 6 4.4h12L19.7 9"/><path d="M4.3 9a2.4 2.4 0 0 0 4.6 0 2.4 2.4 0 0 0 4.6 0 2.4 2.4 0 0 0 4.6 0"/><path d="M5.8 11.2v7.2A1.6 1.6 0 0 0 7.4 20h9.2a1.6 1.6 0 0 0 1.6-1.6v-7.2"/><path class="gf" d="M9.5 20v-3.8a1.1 1.1 0 0 1 1.1-1.1h2.8a1.1 1.1 0 0 1 1.1 1.1V20z"/>'),
 more:GI('<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8" cy="12" r="1.2" class="gf w"/><circle cx="12" cy="12" r="1.2" class="gf"/><circle cx="16" cy="12" r="1.2" class="gf w"/>'),
 apps:GI('<rect x="5" y="4.6" width="14" height="16" rx="3.6"/><rect class="gf" x="8.8" y="2.8" width="6.4" height="3.9" rx="1.95"/><path d="M8.6 11.2h6.8M8.6 14.6h4.6"/>'),
 inbox:GI('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path class="g" d="M9.5 14l2 2 3.5-4"/>'),
 swap:GI('<path d="M4 8h13l-3-3"/><path class="g" d="M20 16H7l3 3"/>'),
 documents:GI('<path d="M3 8.6A2.6 2.6 0 0 1 5.6 6h2.7a2 2 0 0 1 1.6.8l.8 1.1h8.7A2.6 2.6 0 0 1 22 10.5v6.9A2.6 2.6 0 0 1 19.4 20H5.6A2.6 2.6 0 0 1 3 17.4z"/><path class="g" d="M7 13.6h10"/>'),
 payroll:GI('<rect x="3" y="6" width="18" height="12.6" rx="3.6"/><path d="M3 10.4h18"/><rect class="gf" x="14.2" y="13.4" width="4.3" height="2.6" rx="1.3"/>'),
 notifications:GI('<path d="M18 9a6 6 0 0 0-12 0c0 6-2.5 8-2.5 8h17S18 15 18 9"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/><circle class="gf" cx="18" cy="5" r="2.3"/>'),
 profile:GI('<circle cx="12" cy="12" r="9"/><circle class="g" cx="12" cy="10" r="3"/><path d="M6.5 18.5a6.5 6.5 0 0 1 11 0"/>'),
 settings:GI('<circle class="g" cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="6.5"/>'),
 calendar:GI('<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M8 3v4M16 3v4M3.5 10h17"/><rect class="gf" x="13.5" y="13.5" width="3" height="3" rx=".6"/>'),
 timesheet:GI('<circle cx="12" cy="13" r="8"/><path d="M10 2.5h4M12 2.5v2.5"/><path class="g" d="M12 9v4l2.5 1.5"/>'),
 trips:GI('<rect x="4.5" y="7" width="15" height="13" rx="2.5"/><path class="g" d="M9 7V4.5h6V7"/><path d="M9 20v1.5M15 20v1.5"/>'),
 lateness:GI('<circle cx="12" cy="13" r="7.5"/><path d="M5 4L2.5 6.5M19 4l2.5 2.5"/><path class="g" d="M12 9.5v4"/><circle class="gf" cx="12" cy="16.3" r=".9"/>'),
 palm:GI('<path d="M12 21V11"/><path class="g" d="M12 11C10 7 6 6 3 7c3 0 6 1 9 4zM12 11c2-4 6-5 9-4-3 0-6 1-9 4z"/><path d="M7 21h10"/>'),
 search:GI('<circle cx="11" cy="11" r="7"/><path class="g" d="M20 20l-3.5-3.5"/>')};
const GMAP={home:'home',inbox:'inbox',requests:'apps',apps:'apps',mine:'apps',people:'people',employees:'people',team:'people',directory:'people',work:'shifts',schedules:'shifts',calendar:'calendar',timesheet:'timesheet',swaps:'swap',swap:'swap',trips:'trips',lateness:'lateness',docs:'documents',documents:'documents',gendocs:'documents',templates:'documents',payroll:'payroll',payslip:'payroll',reports:'reports',notifications:'notifications',profile:'profile',settings:'settings',structure:'store',units:'store',more:'more',palm:'palm'};
/* line icons everywhere: update ICONS so every place that uses them gets the new style */
Object.assign(ICONS,{home:GICONS.home,inbox:GICONS.inbox,apps:GICONS.apps,requests:GICONS.apps,team:GICONS.people,employees:GICONS.people,people:GICONS.people,structure:GICONS.store,schedules:GICONS.shifts,work:GICONS.shifts,timesheet:GICONS.timesheet,documents:GICONS.documents,docs:GICONS.documents,reports:GICONS.reports,notifications:GICONS.notifications,profile:GICONS.profile,settings:GICONS.settings,calendar:GICONS.calendar,swap:GICONS.swap,swaps:GICONS.swap,trips:GICONS.trips,lateness:GICONS.lateness,payroll:GICONS.payroll,payslip:GICONS.payroll,wallet:GICONS.payroll,directory:GICONS.people,palm:GICONS.palm,pin:GICONS.store});
{const _r=render;render=function(){_r();
  document.querySelectorAll('img.i3').forEach(im=>{const k=im.dataset.k||(im.getAttribute('src')||'').replace(/^k:/,'');const g=GICONS[GMAP[k]||k];if(!g)return;const sp=document.createElement('span');sp.className='gi';sp.innerHTML=g;im.replaceWith(sp)});
  const bm=document.querySelector('.bottombar .burger-ico');if(bm&&!bm.dataset.gm){bm.innerHTML=`<span class="gi">${GICONS.more}</span>`;bm.dataset.gm='1'}
  }}
render();
/* ===================== V3.24: icon colours follow the chosen interface ===================== */
function hexMix(a,b,t){const p=h=>{h=h.trim().replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};const A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function iconColors(){const r=document.documentElement;const cs=getComputedStyle(r);const acc=(cs.getPropertyValue('--accent')||'#6D4AE0').trim();const bg=(cs.getPropertyValue('--bg')||'#FFFFFF').trim();const dark=r.getAttribute('data-theme')==='dark'||(!r.getAttribute('data-theme')&&matchMedia('(prefers-color-scheme: dark)').matches);const id=curTheme();
  let icBg,icFg,icAcc,gold;
  if(id==='green'){icBg='#1F3B2D';icFg='#F5EFE0';icAcc='#E8B94A';gold='#B8860B'}
  else if(dark){icBg=hexMix(acc,bg,.72);icFg='#F4F1EA';icAcc=acc;gold=acc}
  else{icBg=hexMix(acc,'#000000',.45);icFg='#FBF8F2';icAcc=hexMix(acc,'#FFFFFF',.5);gold=acc}
  r.style.setProperty('--ic-bg',icBg);r.style.setProperty('--ic-fg',icFg);r.style.setProperty('--ic-acc',icAcc);r.style.setProperty('--gold',gold)}
{const _ap=applyTheme;applyTheme=function(id){_ap(id);try{iconColors()}catch(e){}}}
try{iconColors()}catch(e){}
/* ===================== V3.27: calendar with day-type icons (like "my week") ===================== */
function dayInfo(empId,dd){const s=todayShift(empId,dd);const kk=shiftKind(s);const lv=col.applications.find(a=>a.employeeId===empId&&a.status==='approved'&&!APP_TYPES[a.type].hours&&a.from<=dd&&a.to>=dd)||col.applications.find(a=>a.employeeId===empId&&a.status==='pending'&&!APP_TYPES[a.type].hours&&a.from<=dd&&a.to>=dd);
  const ty=lv?'lv':s?kk[0]:'off';const key=lv?(lv.status==='pending'?'pend':lv.type):ty;const LT=LV_T[lv?lv.type:'']||LV_T.paid;
  const lab=lv?LT[0]:{sun:'დილა',moon:'საღამო',plus:'დამატებითი',off:'ისვენებ'}[ty];return {s,lv,ty,key,lab,cls:`wt-${ty} ${lv?'lt-'+lv.type+(lv.status==='pending'?' pend':''):''}`}}
EXTRA_VIEWS.calendar=function(){const m=S.month;const [y,mo]=m.split('-');const dim=new Date(+y,+mo,0).getDate();const off=(dow(m+'-01')+6)%7;const td=todayISO();
  const scope=isAdmin()?activeEmps():isMgr()?myTeam():activeEmps().filter(e=>e.unitId===S.emp.unitId);const u=S.calUnit||'';const tf=S.calType||'';
  const ids=new Set(scope.filter(e=>!u||e.unitId===u).map(e=>e.id));ids.delete(S.emp.id);
  const apps=col.applications.filter(a=>a.status==='approved'&&!APP_TYPES[a.type].hours&&ids.has(a.employeeId)&&(!tf||a.type===tf)&&a.from<=m+'-'+pad(dim)&&a.to>=m+'-01');
  let cells='';for(let i=0;i<off;i++)cells+='<div class="cal-cell blank" aria-hidden="true"></div>';
  for(let d=1;d<=dim;d++){const ds=m+'-'+pad(d);const di=dayInfo(S.emp.id,ds);const ev=apps.filter(a=>a.from<=ds&&a.to>=ds);
    cells+=`<div class="cal-cell wk-d ${di.cls} ${ds===td?'today':''} ${isWorkDay(ds)?'':'off'}" title="${esc(di.lab)}${di.s&&!di.lv?' '+di.s.start+'–'+di.s.end:''}">
      <div class="cal-top"><div class="wk-num"><span>${d}</span></div>${isHoliday(ds)?'<span class="cal-hol" title="უქმე დღე">★</span>':''}${schIc(di.key,'sm')}</div>
      <div class="cal-lab">${di.lab}${di.lv&&di.lv.status==='pending'?' ⏳':''}</div>${di.s&&!di.lv?`<div class="cal-tm num">${di.s.start}–${di.s.end}</div>`:''}
      ${ev.slice(0,3).map(a=>`<div class="cal-ev" onclick="appModal('${a.id}')" title="${esc(APP_TYPES[a.type].l)}">${schIc(a.type,'xs')}${esc(empName(empOf(a.employeeId)))}</div>`).join('')}${ev.length>3?`<div class="small muted">+${ev.length-3}</div>`:''}</div>`}
  return `<style>.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}.cal-h{font-size:12px;color:var(--muted);text-align:center;padding:4px;font-weight:600}
  .cal-cell{min-height:104px;border-radius:14px;padding:8px;display:flex;flex-direction:column;align-items:stretch;gap:4px;min-width:0}
  .cal-cell.blank{background:transparent;border:0}
  .cal-top{display:flex;align-items:center;justify-content:space-between;gap:4px}
  .cal-cell .wk-num span{width:32px!important;height:32px!important;font-size:15px!important;display:inline-grid;place-items:center;border-radius:50%;font-weight:700}
  .cal-lab{font-weight:700;font-size:13px;overflow-wrap:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cal-tm{font-size:11.5px;color:var(--muted)}
  .cal-hol{color:#C98A12;font-size:13px}
  .cal-ev{display:flex;align-items:center;gap:4px;font-size:11px;padding:2px 4px;border-radius:6px;background:var(--surface2);cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .sch-ic.xs{width:16px;height:16px;border-radius:5px}.sch-ic.xs svg{width:11px;height:11px}
  @media(max-width:700px){.cal{gap:3px}.cal-cell{min-height:70px;padding:4px;border-radius:10px;align-items:center}.cal-top{flex-direction:column;gap:2px}.cal-cell .wk-num span{width:26px!important;height:26px!important;font-size:12.5px!important}.cal-lab{font-size:9.5px;max-width:100%}.cal-tm,.cal-ev,.cal-hol{display:none}.cal-cell .sch-ic.sm{width:22px;height:22px}.cal-cell .sch-ic.sm svg{width:14px;height:14px}}</style>
  <div class="page-head"><h1>კალენდარი</h1></div><div class="row" style="margin-bottom:12px"><button class="btn sm" onclick="S.month='${addMonths(m+'-01',-1).slice(0,7)}';render()" aria-label="წინა თვე">‹</button><strong>${MONTHS[+mo-1]} ${y}</strong><button class="btn sm" onclick="S.month='${addMonths(m+'-01',1).slice(0,7)}';render()" aria-label="შემდეგი თვე">›</button>
  ${isMgr()?sel('cu',[['','ყველა ობიექტი'],...col.units.filter(x=>x.type!=='org').map(x=>[x.id,x.name])],u,'onchange="S.calUnit=this.value;render()" style="max-width:220px"'):''}${sel('ct',[['','კოლეგების ყველა გაცდენა'],...Object.entries(APP_TYPES).filter(([k,v])=>!v.hours).map(([k,v])=>[k,v.l])],tf,'onchange="S.calType=this.value;render()" style="max-width:240px"')}</div>
  <div class="cal">${['ორშ','სამ','ოთხ','ხუთ','პარ','შაბ','კვი'].map(x=>`<div class="cal-h">${x}</div>`).join('')}${cells}</div>
`};
V3MAP.calendar=EXTRA_VIEWS.calendar;
/* ===================== V3.30: shift-swap dialog (reference design) ===================== */
const SW_X=I('<path d="M18 6L6 18M6 6l12 12"/>'),SW_CHEV=I('<path d="M6 9l6 6 6-6"/>'),SW_SEND=I('<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>'),SW_USER=I('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),SW_OK=I('<path d="M20 6L9 17l-5-5"/>'),SW_BAD=I('<path d="M12 8v5M12 16.5h.01"/><circle cx="12" cy="12" r="9.5"/>');
function swInfoSh(sh){const sc=sh?byId('schedules',sh.scheduleId):null;const k=shiftKind(sc);const key=sc?k[0]:'off';return {sc,key,lab:sc?({sun:'დილა',moon:'საღამო',plus:'დამატებითი'}[k[0]]||'ცვლა'):'ისვენებს',tm:sc?sc.start+'–'+sc.end:''}}
const swShift=(id,d)=>shiftAt(id,d);
const swIc=k=>`<span class="sw-i">${(SCH[k]||SCH.off)[1]}</span>`;
const swLong=d=>`${DOW_KA(d)}, ${+d.slice(8)} ${MONTHS[+d.slice(5,7)-1]} ${d.slice(0,4)}`;
const swShort=d=>`${+d.slice(8)} ${MONTHS[+d.slice(5,7)-1]} ${d.slice(0,4)}`;
swapModal=function(){const me=S.emp;const myDates=[...new Set(col.shifts.filter(x=>x.employeeId===me.id&&x.date>=todayISO()).map(x=>x.date))].sort().slice(0,28);if(!myDates.length){toast('მომავალი ცვლები არ გაქვს');return}
  S._sw={d:myDates[0],to:null};
  openModal(`<div class="sw"><div class="sw-hd"><span class="sw-hic">${ICONS.swap}</span><div style="flex:1;min-width:0"><h2>ცვლის გაცვლა</h2><p>აირჩიე თანამშრომელი და გადაამოწმე გაცვლა.</p></div><button class="sw-x" onclick="closeModal()" aria-label="დახურვა">${SW_X}</button></div>
  <label class="sw-l" for="sw1">ჩემი ცვლა</label>
  <div class="sw-sel"><span class="sw-cal">${GICONS.calendar}</span><div id="sw1v" class="sw-selv"></div><span class="sw-chev">${SW_CHEV}</span><select id="sw1" onchange="S._sw.d=this.value;S._sw.to=null;swapDay()" aria-label="ჩემი ცვლა">${myDates.map(d=>{const f=swInfoSh(swShift(me.id,d));return `<option value="${d}">${swLong(d)} — ${f.lab} ${f.tm}</option>`}).join('')}</select></div>
  <div class="sw-l" style="margin-top:18px">ვისთან ვცვლი</div><div class="sw-sub">ამ დღის თანამშრომლები</div>
  <div id="sw-mates" class="sw-mates" role="radiogroup" aria-label="ვისთან ვცვლი"></div><input type="hidden" id="sw2">
  <div id="sw-back"></div><div id="sw-prev"></div>
  <label class="sw-l" for="sw4" style="margin-top:18px">კომენტარი <span class="sw-opt">(არასავალდებულო)</span></label><textarea id="sw4" class="sw-ta" placeholder="სურვილის შემთხვევაში დაწერე მიზეზი…"></textarea>
  <div class="sw-btns"><button class="btn sw-cancel" onclick="closeModal()">გაუქმება</button><button class="btn sw-send" onclick="sendSwap()"><span class="ico">${SW_SEND}</span>მოთხოვნის გაგზავნა</button></div></div>`);swapDay()};
swapDay=function(){const me=S.emp;const el=document.getElementById('sw1');if(!el||!S._sw)return;if(el.value!==S._sw.d)el.value=S._sw.d;const d=S._sw.d;const f=swInfoSh(swShift(me.id,d));
  document.getElementById('sw1v').innerHTML=`<div class="sw-selt">${swLong(d)}</div><div class="sw-sels">${swIc(f.key)}<span>${f.lab}</span>${f.tm?` · <strong class="num">${f.tm}</strong>`:''}</div>`;
  const mates=activeEmps().filter(e=>e.unitId===me.unitId&&e.id!==me.id).map(e=>({e,f:swInfoSh(swShift(e.id,d))})).sort((a,b)=>(a.f.sc?0:1)-(b.f.sc?0:1)||empName(a.e).localeCompare(empName(b.e)));
  const box=document.getElementById('sw-mates');if(!mates.length){box.innerHTML='<div class="alert warn">ამ ობიექტზე სხვა თანამშრომელი არ არის</div>';document.getElementById('sw-prev').innerHTML='';return}
  if(!S._sw.to||!mates.some(m=>m.e.id===S._sw.to))S._sw.to=mates[0].e.id;document.getElementById('sw2').value=S._sw.to;
  box.innerHTML=mates.map(({e,f})=>{const on=e.id===S._sw.to;return `<button type="button" class="sw-m ${on?'on':''}" role="radio" aria-checked="${on}" onclick="S._sw.to='${e.id}';S._sw.back=null;swapDay()"><span class="sw-av">${SW_USER}</span><span class="sw-mt"><strong>${esc(empName(e))}</strong><span class="sw-ms">${swIc(f.key)}<span>${f.lab}</span>${f.tm?` · <strong class="num">${f.tm}</strong>`:''}</span></span><span class="sw-rad" aria-hidden="true"></span></button>`}).join('');
  swapMate()};
swapMate=function(){const me=S.emp;const d=S._sw.d,to=S._sw.to;const back=document.getElementById('sw-back');if(!back)return;
  if(swShift(to,d)){back.innerHTML='';swapCheck();return}
  const opts=[];for(let i=-14;i<=21;i++){const dd=addDays(d,i);if(dd<todayISO()||dd===d)continue;const ms=swShift(to,dd),mine=swShift(me.id,dd);if(ms&&!mine){const f=swInfoSh(ms);opts.push([dd,`${swLong(dd)} — ${f.lab} ${f.tm}`])}}
  if(S._sw.back===null||S._sw.back===undefined)S._sw.back=opts[0]?opts[0][0]:'';
  back.innerHTML=`<label class="sw-l" for="sw3" style="margin-top:16px">სანაცვლოდ მე ვიმუშავებ მის ცვლაში</label><div class="sw-sub">კოლეგა ამ დღეს ისვენებს — ის აიღებს ჩემს ცვლას</div><div class="sw-sel sw-sel2"><span class="sw-cal">${GICONS.calendar}</span><select id="sw3" class="sw-native" onchange="S._sw.back=this.value;swapCheck()">${[['','— არა, მხოლოდ ამ დღეს ვისვენებ'],...opts].map(o=>`<option value="${o[0]}" ${o[0]===S._sw.back?'selected':''}>${esc(o[1])}</option>`).join('')}</select><span class="sw-chev">${SW_CHEV}</span></div>`;swapCheck()};
swapCheck=function(){const el=document.getElementById('sw-prev');if(!el||!S._sw)return;const d=S._sw.d,to=S._sw.to;if(!to){el.innerHTML='';return}const s3=document.getElementById('sw3');const dB=(s3&&s3.value)||d;
  const w={fromId:S.emp.id,toId:to,dateA:d,dateB:dB};const {a,b,issues}=swapPreview(w);const fa=swInfoSh(a),fb=swInfoSh(b),rest=swInfoSh(null);const mate=esc(empName(empOf(to)));
  const card=(who,f,cls,date)=>`<div class="sw-c sw-c-${f.key}"><div class="sw-cw">${who}${date?` <span class="sw-cd">${date}</span>`:''}</div><div class="sw-cb">${swIc(f.key)}<div><div class="sw-cl">${f.lab==='ისვენებს'?'დასვენება':f.lab}</div>${f.tm?`<div class="sw-ct num">${f.tm}</div>`:''}</div></div></div>`;
  const same=d===dB;
  const meCards=same?card('მე',fb):card('მე',rest,'',swShort(d).slice(0,-5))+(dB!==d&&b?card('მე',fb,'',swShort(dB).slice(0,-5)):'');
  const mateCards=same?card(mate,fa):card(mate,fa,'',swShort(d).slice(0,-5))+(b?card(mate,rest,'',swShort(dB).slice(0,-5)):'');
  el.innerHTML=`<div class="sw-after"><div class="sw-ah">გაცვლის შემდეგ</div><div class="sw-sub">${same?swShort(d):swShort(d)+' / '+swShort(dB)}</div>
  <div class="sw-cards"><div class="sw-col">${meCards}</div><span class="sw-arr" aria-hidden="true">${ICONS.swap}</span><div class="sw-col">${mateCards}</div></div>
  ${issues.length?`<div class="sw-cov bad"><span class="sw-ci">${SW_BAD}</span>ობიექტი ${COV_FROM}–${COV_TO} თანამშრომლის გარეშე რჩება: ${issues.map(x=>fmt(x)).join(', ')} — ავტომატურად არ დადასტურდება</div>`:`<div class="sw-cov ok"><span class="sw-ci">${SW_OK}</span>დაფარვის წესი დაცულია</div>`}</div>`};
/* keep dialog state if a data refresh re-renders the modal */
{const _r=render;render=function(){_r();if(S._sw&&document.querySelector('.modal .sw')&&!document.querySelector('#sw-mates .sw-m'))swapDay()}}
{const _c=closeModal;closeModal=function(){S._sw=null;_c()}}
/* ===================== V3.32: new application dialog (reference design) ===================== */
SCH.leave=['#FFF1E3',SV('<path d="M5 3.5h8a1 1 0 0 1 1 1V20a.5.5 0 0 1-.5.5H5a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1z" fill="none" stroke="#E07B12" stroke-width="2"/><circle cx="10.5" cy="12" r="1.1" fill="#E07B12"/><path d="M15.5 12h6M19 9l3 3-3 3" fill="none" stroke="#E07B12" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),'სამსახურებრივი გასვლა'];
const NA_IC={paid:'paid',unpaid:'unpaid',admin:'admin',alt:'off',sick:'sick',overtime:'plus',leave:'leave',trip:'trip',decret:'decret'};
const NA_MOJI={paid:['🌴','#16A34A'],unpaid:['📋','#F97316'],admin:['🏛','#6366F1'],alt:['🔄','#0EA5A0'],sick:['🩺','#DC2626'],overtime:['⏱','#8B5CF6'],leave:['🚶','#DB2777'],trip:['✈️','#0891B2'],decret:['👶','#DB2777'],resign:['🚪','#DC2626'],swap:['🔁','#2F7DF6'],permswap:['♾️','#6D28D9'],dletter:['✉️','#0F8A75'],remark:['📝','#64748B']};
const NA_DOC=I('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h6"/><path d="M14 2v6h6v5"/><path d="M8 9h3M8 13h6M8 17h3"/><circle cx="18" cy="18" r="4"/><path d="M18 16v4M16 18h4"/>');
const NA_CALC=I('<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><rect x="8" y="5.5" width="8" height="4" rx="1"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/>');
const NA_CLOCK=I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>');
const NA_CHK=I('<path d="M20 6L9 17l-5-5"/>');
function naSave(el){if(S._na&&el&&el.id){S._na.v[el.id]=el.value}}
newAppModal=function(forEmp){const e=forEmp?empOf(forEmp):S.emp;S.modalEmp=e;const keys=Object.keys(NA_IC).filter(k=>APP_TYPES[k]);
  S._na={t:'paid',comp:'money',v:{},forEmp:forEmp||''};
  openModal(`<div class="na sw"><div class="sw-hd"><span class="sw-hic">${NA_DOC}</span><div style="flex:1;min-width:0"><h2>ახალი განაცხადი${forEmp?' — '+esc(empName(e)):''}</h2><p>აირჩიე ტიპი და შეავსე დეტალები</p></div></div>
  <div class="na-box"><div class="sw-l">განაცხადის ტიპი</div><input type="hidden" id="at" value="paid">
  <input id="na-q" class="na-q" placeholder="🔍 ტიპის ძებნა…" oninput="naFilter(this.value)"><div class="na-grid" role="radiogroup" aria-label="განაცხადის ტიპი">${keys.map(k=>`<button type="button" class="na-t${naEligible(e,k)?'':' na-hide'}" style="--g:${(NA_MOJI[k]||['','#64748B'])[1]}" data-k="${k}" data-elig="${naEligible(e,k)?1:0}" data-label="${esc((APP_TYPES[k].l||'').toLowerCase())}" role="radio" aria-checked="false" onclick="naPick('${k}')"><span class="na-ti">${NA_MOJI[k]?NA_MOJI[k][0]:(SCH[NA_IC[k]]||SCH.off)[1]}</span><span class="na-tl">${esc(APP_TYPES[k].l)}</span><span class="na-ok" aria-hidden="true">${NA_CHK}</span></button>`).join('')}${forEmp?'':`<button type="button" class="na-t" data-k="swap" data-elig="1" data-label="ცვლის გაცვლა" role="radio" aria-checked="false" onclick="naPick('swap')"><span class="na-ti">${SCH.swap[1]}</span><span class="na-tl">ცვლის გაცვლა</span><span class="na-ok" aria-hidden="true">${NA_CHK}</span></button>`}</div>
  <div class="na-sep"></div><div class="sw-l" id="na-dh"></div><div id="app-fields"></div>
  <label class="sw-l" for="ar" style="margin-top:16px">კომენტარი</label><textarea id="ar" class="sw-ta" placeholder="მიუთითე მიზეზი…" oninput="naSave(this)"></textarea>
  <div id="app-check"></div>
  <div class="sw-btns"><button class="btn sw-cancel" onclick="closeModal()">გაუქმება</button><button class="btn sw-send" id="na-send" onclick="naSubmit('${forEmp||''}')"><span class="ico">${SW_SEND}</span><span id="na-sendl">განაცხადის გაგზავნა</span></button></div></div></div>`);
  naPick(naEligible(e,'paid')?'paid':(keys.find(k=>naEligible(e,k))||keys[0]||'paid'))};
function naEligible(e,k){if(!e)return true;if(k==='swap')return true;if(col.applications.some(a=>a.employeeId===e.id&&a.type===k))return true;if(['unpaid','sick','overtime','leave','trip','cert','resign','other','alt'].includes(k))return true;let L={};try{L=limits(e)}catch(_){}if(k==='paid')return !!(L.paid&&L.paid.total>0);if(k==='admin')return !!(L.admin&&L.admin.total>0);if(k==='alt')return !!(L.alt&&L.alt.left>0);if(k==='decret')return false;return true}
function naFilter(q){q=(q||'').trim().toLowerCase();let vis=0;document.querySelectorAll('.na-grid .na-t').forEach(b=>{const show=q?((b.dataset.label||'').includes(q)):(b.dataset.elig==='1');b.classList.toggle('na-hide',!show);if(show)vis++});const g=document.querySelector('.na-grid');if(g){let h=g.parentNode.querySelector('.na-noq');if(!vis){if(!h){h=document.createElement('div');h.className='na-noq small muted';h.textContent='ტიპი ვერ მოიძებნა';g.after(h)}}else if(h)h.remove()}}
document.head.insertAdjacentHTML('beforeend',`<style>.na-hide{display:none!important}.na-q{width:100%;padding:11px 12px;border:1.5px solid var(--line,#dcdce3);border-radius:11px;font:inherit;box-sizing:border-box;margin:0 0 12px;background:var(--surface,#fff)}.na-noq{padding:16px;text-align:center}</style>`);
function naPick(k){if(!S._na)return;if(S._na.t!==k)S._na.v={ar:S._na.v.ar};S._na.t=k;const h=document.getElementById('at');if(!h)return;h.value=k;
  document.querySelectorAll('.na-t').forEach(b=>{const on=b.dataset.k===k;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)});
  const lab=k==='swap'?'ცვლის გაცვლა':APP_TYPES[k].l;document.getElementById('na-dh').textContent=(k==='overtime'?'ზეგანაკვეთურის დეტალები':lab+' — დეტალები');appTypeChanged()}
appTypeChanged=function(){const t=val('at'),T=APP_TYPES[t];const td=todayISO();const f=document.getElementById('app-fields');if(!f||!T)return;const v=(S._na&&S._na.v)||{};
  const dateF=(id,lab,val0)=>`<div class="field"><label for="${id}" class="na-fl">${lab}</label><div class="na-in"><span class="na-ii">${GICONS.calendar}</span><input id="${id}" type="date" value="${esc(v[id]||val0)}" onchange="naSave(this);appCheck()"></div></div>`;
  let h='';
  if(T.hours){h=`<div class="na-row">${dateF('af','თარიღი',td)}<div class="field"><label for="ah" class="na-fl">საათები</label><div class="na-in"><span class="na-ii">${NA_CLOCK}</span><input id="ah" type="number" min="0.5" step="0.5" value="${esc(v.ah||'2')}" oninput="naSave(this);appCheck()"><button type="button" class="na-st" onclick="naStep(-0.5)" aria-label="ნაკლები">−</button><button type="button" class="na-st" onclick="naStep(0.5)" aria-label="მეტი">+</button></div></div></div>`;
    if(t==='overtime'){const c=(S._na&&S._na.comp)||'money';h+=`<div class="sw-l" style="margin-top:16px">ანაზღაურების ფორმა</div><input type="hidden" id="ac" value="${c}"><div class="na-row na-comp" role="radiogroup" aria-label="ანაზღაურების ფორმა">${[['money','ფულადი','გაზრდილი ტარიფი','payroll'],['rest','დამატებითი დასვენება','ალტერნატიული დღე','off']].map(([k,l,s,ic])=>`<button type="button" class="sw-m na-c ${c===k?'on':''}" role="radio" aria-checked="${c===k}" onclick="naComp('${k}')"><span class="na-ci">${ic==='off'?SCH.off[1]:GICONS.payroll}</span><span class="sw-mt"><strong>${l}</strong><span class="sw-ms">${s}</span></span><span class="sw-rad" aria-hidden="true"></span></button>`).join('')}</div>`}}
  else h=`<div class="na-row">${dateF('af','დასაწყისი',td)}${dateF('at2','დასასრული (ჩათვლით)',td)}</div>`;
  f.innerHTML=h;const ar=document.getElementById('ar');if(ar&&v.ar!==undefined&&ar.value!==v.ar)ar.value=v.ar;appCheck()};
function naStep(d){const i=document.getElementById('ah');if(!i)return;i.value=Math.max(0.5,Math.round(((+i.value||0)+d)*2)/2);naSave(i);appCheck()}
function naComp(k){if(S._na)S._na.comp=k;const h=document.getElementById('ac');if(h)h.value=k;document.querySelectorAll('.na-c').forEach((b,i)=>{const on=(i===0?'money':'rest')===k;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)});appCheck()}
appCheck=function(){const t=val('at'),T=APP_TYPES[t];const box=document.getElementById('app-check');if(!box||!T)return;const e=S.modalEmp||S.emp;const L=limits(e);
  const calc=(title,big,sub,bad)=>`<div class="na-calc ${bad?'bad':''}"><span class="na-cic">${NA_CALC}</span><div><div class="na-ct">${title}</div><div class="na-cb num">${big}</div><div class="na-cs">${sub}</div></div></div>`;
  if(T.hours){const h=+val('ah')||0;if(t==='overtime'){const comp=val('ac')||'money';if(comp==='rest'){box.innerHTML=calc('დამატებითი დასვენება',`${Math.round(h/8*100)/100} დღე`,`${h} სთ ⇒ ალტერნატიული დასვენების დღე`);return}
      const rate=hourlyRate(e)*settings().overtimeRate;box.innerHTML=calc('სავარაუდო ანაზღაურება',money(rate*h),`${h} სთ · ტარიფი ×${settings().overtimeRate}`)}else box.innerHTML=calc('ხანგრძლივობა',`${h} სთ`,fmt(val('af')));return}
  const d=appDays(t,val('af'),val('at2'));let sub=`${T.cal?'კალენდარული':'სამუშაო'} დღეები`;let bad=d<=0;
  if(T.limit){sub+=` · დარჩენილი ლიმიტი: ${L[t].left}`;if(d>L[t].left){bad=true;sub+=' — ლიმიტს აჭარბებს'}}
  if(t==='paid'&&d>0&&daysBetween(todayISO(),val('af'))<1){}
  box.innerHTML=calc(d<=0?'შეამოწმე თარიღები':'დღეების რაოდენობა',`${Math.max(d,0)} დღე`,sub,bad);if(t==='paid'&&d>0&&daysBetween(todayISO(),val('af'))<1)box.insertAdjacentHTML('beforeend','<div class="lv-rule bad">⚠ წესით ანაზღაურებადი შვებულება მინიმუმ 1 დღით ადრე უნდა მოგეთხოვა. განაცხადი გაიგზავნება, მაგრამ შეიძლება სწორედ ამის გამო არ დაგიდასტურონ.</div>')};
/* restore dialog state after data refresh re-renders the modal */
{const _r=render;render=function(){_r();if(S._na&&document.querySelector('.modal .na')&&!document.querySelector('.na-t.on'))naPick(S._na.t)}}
{const _c=closeModal;closeModal=function(){S._na=null;_c()}}
/* ===================== V3.34: shift swap inside the new-application dialog ===================== */
{const _tc=appTypeChanged;appTypeChanged=function(){const sl=document.getElementById('na-sendl');if(val('at')!=='swap'){if(sl)sl.textContent='განაცხადის გაგზავნა';return _tc()}
  if(sl)sl.textContent='მოთხოვნის გაგზავნა';const f=document.getElementById('app-fields');if(!f)return;const me=S.emp;
  const myDates=[...new Set(col.shifts.filter(x=>x.employeeId===me.id&&x.date>=todayISO()).map(x=>x.date))].sort().slice(0,28);
  if(!myDates.length){f.innerHTML='<div class="alert warn">მომავალი ცვლები არ გაქვს — გასაცვლელი არაფერია.</div>';document.getElementById('app-check').innerHTML='';return}
  if(!S._sw||!myDates.includes(S._sw.d))S._sw={d:myDates[0],to:null};
  f.innerHTML=`<label class="na-fl" for="sw1">ჩემი ცვლა</label><div class="sw-sel"><span class="sw-cal">${GICONS.calendar}</span><div id="sw1v" class="sw-selv"></div><span class="sw-chev">${SW_CHEV}</span><select id="sw1" onchange="S._sw.d=this.value;S._sw.to=null;swapDay()" aria-label="ჩემი ცვლა">${myDates.map(d=>{const fi=swInfoSh(swShift(me.id,d));return `<option value="${d}">${swLong(d)} — ${fi.lab} ${fi.tm}</option>`}).join('')}</select></div>
  <div class="na-fl" style="margin-top:14px">ვისთან ვცვლი</div><div class="sw-sub">ამ დღის თანამშრომლები</div><div id="sw-mates" class="sw-mates" role="radiogroup" aria-label="ვისთან ვცვლი"></div><input type="hidden" id="sw2"><input type="hidden" id="sw4"><div id="sw-back"></div><div id="sw-prev"></div>`;
  document.getElementById('app-check').innerHTML='';swapDay()}}
{const _ac=appCheck;appCheck=function(){if(val('at')==='swap'){const b=document.getElementById('app-check');if(b)b.innerHTML='';return}return _ac()}}
function naSubmit(forEmp){if(val('at')==='swap'){const h=document.getElementById('sw4');if(h)h.value=val('ar');return sendSwap()}return submitApp(forEmp)}
{const _c=closeModal;closeModal=function(){S._sw=null;_c()}}
/* ===================== V3.35: no separate swap tab — swaps live in "ჩემი" + new-application dialog ===================== */
V3SUB.requests=()=>[['mine','ჩემი',()=>true],['trips','მივლინება',()=>true]];
function openSwap(){newAppModal();naPick('swap')}
{const _go=go;go=function(v,p){if(v==='swaps'){S.tab.requests='mine';return _go('requests',p)}return _go(v,p)}}
{const _av=appsView;appsView=function(){let h=_av();const me=S.emp.id;const list=(col.swaps||[]).filter(w=>w.fromId===me||w.toId===me).sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||''));
  h=h.replace('onclick="newAppModal()">+ ახალი განაცხადი</button>','onclick="newAppModal()">+ ახალი განაცხადი</button>');
  if(!list.length)return h;
  return h+`<h2 style="margin:22px 0 10px">ცვლის გაცვლები <span class="muted">${list.length}</span></h2><div class="list">${list.map(w=>{const out=w.fromId===me;const other=empName(empOf(out?w.toId:w.fromId));
    return `<div class="item"><span class="sch-ic sm" style="background:${SCH.swap[0]}">${SCH.swap[1]}</span><div style="flex:1;min-width:0"><strong>${out?'ჩემი მოთხოვნა → ':'მოთხოვნა ჩემთან ← '}${esc(other)}</strong><div class="small muted">${fmt(w.dateA)}${w.dateB&&w.dateB!==w.dateA?' / '+fmt(w.dateB):''}${w.note?' · '+esc(w.note):''}</div>${swapInlineActions(w.id)}${out&&['pending','awaiting_mate'].includes(w.status)?`<div class="actions" style="margin-top:6px"><button class="btn sm danger" onclick="decideSwap('${w.id}','cancelled')">გაუქმება</button></div>`:''}</div></div>`}).join('')}</div>`}}
/* ===================== V3.36: "G ბიზნესი" — serious, simple, corporate (default) ===================== */
THEMES.splice(0,0,{id:'business',name:'G ბიზნესი',desc:'მკაცრი და მარტივი — ნეიტრალური ფონი, მუქი ლურჯი აქცენტი',dark:false,bg:'#F4F5F7',s2:'#EEF0F3',line:'#DDE1E6',accent:'#1F3A5F',soft:'#E7EDF5',biz:true});
curTheme=function(){let v=null;try{v=localStorage.getItem('ghr-theme')}catch(e){}if(v==='shift')return '';return v===null?'business':v};
setTheme=function(id){try{localStorage.setItem('ghr-theme',id||'shift')}catch(e){}applyTheme(id);themeModal()};
{const _ap=applyTheme;applyTheme=function(id){_ap(id);const t=THEMES.find(x=>x.id===id);const r=document.documentElement;if(t&&t.biz){r.setAttribute('data-style','biz');r.style.setProperty('--fg','#1A1F2B');r.style.setProperty('--muted','#5B6472');r.style.setProperty('--ic-bg','transparent');r.style.setProperty('--ic-fg','#1F3A5F');r.style.setProperty('--ic-acc','#6B7A90');r.style.setProperty('--gold','#6B7A90')}else r.removeAttribute('data-style')}}
applyTheme(curTheme());
/* ===================== V3.38: every application arrives as a notification and is handled from there ===================== */
function appApprovers(a){const e=empOf(a.employeeId)||{};let ids=[];if((a.stage||1)===2){const sa=settings().secondApprover;ids=sa?[sa]:col.users.filter(u=>u.role==='admin').map(u=>u.employeeId)}
  else ids=[a.approverId||e.managerId].filter(Boolean);if(!ids.length)ids=col.users.filter(u=>u.role==='admin').map(u=>u.employeeId);return [...new Set(ids)].filter(id=>id&&id!==a.employeeId)}
/* new pending application -> notification (with link) to whoever must decide */
{const _ds=dbSet;dbSet=async function(c,id,data){const isNew=c==='applications'&&!byId('applications',id);const r=await _ds(c,id,data);
  if(isNew&&data&&data.status==='pending'&&APP_TYPES[data.type]){const a={...data,id};const e=empOf(a.employeeId);const T=APP_TYPES[a.type];S._appCtx=id;
    try{for(const to of appApprovers(a))await notifyM(to,`ახალი განაცხადი: ${empName(e)} — ${T.l}, ${appWhen(a)}${a.reason?' · '+a.reason:''}${a.coverage&&a.coverage.required&&a.coverage.required.length?' · ჯერ ობიექტის თანამშრომლებმა უნდა დაადასტურონ, შემდეგ შენ':''}`,'warn',{appId:id})}finally{S._appCtx=null}
    if(a.byId&&a.byId!==a.employeeId)await notify(a.employeeId,`თქვენთვის დარეგისტრირდა განაცხადი: ${T.l}, ${appWhen(a)}`,'info',{appId:id})}
  return r}}
/* any notification sent while working on an application carries its id; the old plain "new application" note is replaced by the one above */
{const _n=notify;notify=async function(to,text,type,extra){extra=extra||{};if(S._newAppQuiet&&!extra.appId)return;if(!extra.appId&&!extra.swapId&&S._appCtx)extra={...extra,appId:S._appCtx};return _n(to,text,type,extra)}}
{const _s=submitApp;submitApp=async function(f){S._newAppQuiet=true;try{return await _s(f)}finally{S._newAppQuiet=false}}}
['decide','addComment','restoreApp','saveEditApp','sendChange','doCancel'].forEach(fn=>{const o=window[fn];if(typeof o!=='function')return;window[fn]=async function(id,...r){const prev=S._appCtx;S._appCtx=id;try{return await o(id,...r)}finally{S._appCtx=prev}}});
/* inline card in the notification list */
function appInline(id){const a=byId('applications',id);if(!a)return '<div class="small muted">განაცხადი წაშლილია</div>';const T=APP_TYPES[a.type]||{l:a.type};const k=NA_IC[a.type]||'paid';
  const acts=a.status==='pending'&&canApprove(a)?`<button class="btn sm primary" onclick="event.stopPropagation();decide('${id}','approved')">✓ დადასტურება</button><button class="btn sm" onclick="event.stopPropagation();rejectModal('${id}')">✕ უარყოფა</button>`:'';
  return `<div class="ntf-app"><span class="sch-ic sm" style="background:${(SCH[k]||SCH.paid)[0]}">${(SCH[k]||SCH.paid)[1]}</span><div style="flex:1;min-width:0"><strong>${esc(empName(empOf(a.employeeId)))}</strong> · ${esc(T.l)}<div class="small muted">${appWhen(a)}</div></div>${pill(a.status,a)}</div><div class="actions" style="margin-top:8px">${acts}<button class="btn sm" onclick="event.stopPropagation();appModal('${id}')">დეტალები</button></div>`}
notificationsView=function(){const all=col.notifications.filter(n=>n.employeeId===S.emp.id&&!n.dl&&(nSpaceOf(n)===((canManageSpace()&&S.workspace==='admin')?'manage':'personal'))).sort((a,b)=>b.at.localeCompare(a.at));const t=S.tab.notif||'unread';const list=all.filter(n=>t==='unread'?!n.read:n.read);const un=all.filter(n=>!n.read).length;
  const pend=all.filter(n=>n.appId&&(byId('applications',n.appId)||{}).status==='pending'&&canApprove(byId('applications',n.appId))).length;
  return `<div class="page-head"><h1>შეტყობინებები</h1>${un?'<button class="btn" onclick="readAll()">ყველას წაკითხულად მონიშვნა</button>':''}</div>
  ${pend?`<div class="alert warn" style="display:flex;align-items:center;gap:10px">⏳ <span style="flex:1"><strong>${pend}</strong> განაცხადი ელოდება შენს გადაწყვეტილებას — დაადასტურე ან უარყავი პირდაპირ აქედან.</span></div>`:''}
  <div class="tabs">${[['unread','წაუკითხავი'+(un?' ('+un+')':'')],['read','წაკითხული']].map(x=>`<button class="${t===x[0]?'active':''}" onclick="S.tab.notif='${x[0]}';render()">${x[1]}</button>`).join('')}</div>
  <div class="list">${list.map(n=>`<div class="item ${n.read?'':'unread'}" onclick="openNotif('${n.id}')" style="cursor:pointer"><span class="pill ${n.type}">${{ok:'✓',bad:'✕',warn:'!',info:'i'}[n.type]||'i'}</span><div style="flex:1;min-width:0">${esc(n.text)}<div class="small muted num">${(fmt(tbDay(n.at))+' · '+hhmm(n.at))}</div>${n.appId?appInline(n.appId):n.swapId?swapInlineActions(n.swapId):''}</div></div>`).join('')||`<div class="card empty">${t==='unread'?'წაუკითხავი შეტყობინება არ არის':'წაკითხული შეტყობინება არ არის'}</div>`}</div>`};
{const _o=openNotif;openNotif=async function(id){const n=byId('notifications',id);const onBtn=typeof event!=='undefined'&&event&&event.target&&event.target.closest&&event.target.closest('button');await _o(id);if(n&&n.appId&&!onBtn)appModal(n.appId)}}
/* ===================== V3.39: leave cover — colleagues confirm and are auto-scheduled morning/evening, no days off ===================== */
const COVER_TYPES=new Set(['paid','unpaid','admin','alt','sick','trip','decret','absence','leave']);
const SH_M='s_m',SH_E='s_e';
function dayRange(a,b){const out=[];for(let d=a;d<=b;d=addDays(d,1))out.push(d);return out}
const onLeave=(id,d)=>col.applications.some(x=>x.employeeId===id&&x.status==='approved'&&!APP_TYPES[x.type].hours&&x.from<=d&&x.to>=d);
const kindOf=sh=>{const sc=sh?byId('schedules',sh.scheduleId):null;if(!sc)return '';return sc.start>='15:00'?'e':sc.start<'12:00'?'m':'x'};
function coverPlan(a){const e=empOf(a.employeeId);if(!e)return null;const mates=activeEmps().filter(x=>x.unitId===e.unitId&&x.id!==e.id).sort((x,y)=>empName(x).localeCompare(empName(y)));
  if(APP_TYPES[a.type]&&APP_TYPES[a.type].hours){const d=a.from;const av=mates.filter(m=>!onLeave(m.id,d)).slice(0,2);return {required:av.map(m=>m.id),answers:{},plan:[],applied:false,hourly:true,note:av.length?'საათობრივი გასვლა — კოლეგა ადასტურებს, რომ დაფარავს ამ დროს; გრაფიკი არ იცვლება':'ობიექტზე სხვა თანამშრომელი არ არის'}}
  const plan=[];const days=dayRange(a.from,a.to);
  days.forEach((d,i)=>{const own=shiftAt(e.id,d);if(own)plan.push({e:e.id,d,s:null,prev:own.scheduleId,prevUnitId:own.unitId||null});
    const av=mates.filter(m=>!onLeave(m.id,d)).slice(0,2);if(!av.length)return;
    let want={};if(av.length===1)want[av[0].id]=SH_M;else{const [m1,m2]=av;const k1=kindOf(shiftAt(m1.id,d)),k2=kindOf(shiftAt(m2.id,d));
      let m1m=k1==='m'?true:k1==='e'?false:k2==='m'?false:k2==='e'?true:i%2===0;want[m1.id]=m1m?SH_M:SH_E;want[m2.id]=m1m?SH_E:SH_M}
    Object.entries(want).forEach(([id,s])=>{const cur=shiftAt(id,d);const prev=cur?cur.scheduleId:null;if(prev!==s)plan.push({e:id,d,s,prev})})});
  const req=[...new Set(plan.filter(p=>p.e!==e.id).map(p=>p.e))];const used=[...new Set(days.flatMap(d=>mates.filter(m=>!onLeave(m.id,d)).slice(0,2).map(m=>m.id)))];
  return {required:used.length?used:req,answers:{},plan,applied:false,note:mates.length<2?(mates.length?'ობიექტზე მხოლოდ ერთი კოლეგაა — ის დილას მუშაობს, საღამო ცარიელი რჩება':'ობიექტზე სხვა თანამშრომელი არ არის'):''}}
const shLab=s=>s===SH_M?'დილა 09:00–18:00':s===SH_E?'საღამო 16:30–01:30':s?((byId('schedules',s)||{}).name||s):'დასვენება';
function coverLines(a,empId){return (a.coverage&&a.coverage.plan||[]).filter(p=>p.e===empId&&p.s).map(p=>`${fmt(p.d).slice(0,5)} ${DOWS[dow(p.d)]} — ${shLab(p.s)}${p.prev?'':' (დასვენების ნაცვლად)'}`)}
async function applyCover(a,undo){const c=a.coverage;if(!c||!c.plan)return;if(!undo&&c.applied)return;if(undo&&!c.applied)return;if(!undo)await ensurePatternTypes();
  for(const p of c.plan){const target=undo?p.prev:p.s;const ex=shiftAt(p.e,p.d);
    // A later manual roster change belongs to the manager, including removal of a shift.
    if(undo&&(ex?.scheduleId||null)!==(p.s||null))continue;
    if(!target){if(ex)await dbDel('shifts',ex.id)}else if(ex){if(ex.scheduleId!==target)await dbSet('shifts',ex.id,{...ex,scheduleId:target,coverFor:undo?null:a.id})}else await dbSet('shifts',uid(),{employeeId:p.e,date:p.d,scheduleId:target,...(undo&&p.prevUnitId?{unitId:p.prevUnitId}:{}),coverFor:undo?null:a.id})}
  const fresh=byId('applications',a.id)||a;await dbSet('applications',a.id,{...fresh,coverage:{...c,applied:!undo},history:[...(fresh.history||[]),H(undo?'ჩანაცვლების გრაფიკი გაუქმდა':'ჩანაცვლების გრაფიკი ავტომატურად ჩაიწერა')]});
  if(!undo)for(const id of c.required){const l=coverLines(a,id);if(l.length){S._appCtx=a.id;try{await notify(id,`გრაფიკი შეიცვალა (${empName(empOf(a.employeeId))} — ${APP_TYPES[a.type].l}): ${l.join('; ')}`,'warn',{appId:a.id})}finally{S._appCtx=null}}}}
/* create cover on new leave application and ask colleagues */
{const _ds=dbSet;dbSet=async function(c,id,data){const isNew=c==='applications'&&!byId('applications',id);let cv=null;
  if(isNew&&data&&COVER_TYPES.has(data.type)&&['pending','approved'].includes(data.status)&&!data.coverage){cv=coverPlan({...data,id});if(cv)data={...data,coverage:cv}}
  const r=await _ds(c,id,data);
  if(cv){const a={...data,id};{
      const who=empName(empOf(a.employeeId)),T=APP_TYPES[a.type];S._appCtx=id;
      try{for(const m of cv.required){const l=coverLines(a,m);const body=cv.hourly?`${who} ითხოვს: ${T.l}, ${appWhen(a)}. ამ დროს ობიექტზე დაფარვა შენზეა — გრაფიკი არ იცვლება. დაადასტურე.`:`${who} ითხოვს: ${T.l}, ${appWhen(a)}. ობიექტზე დარჩებით ორნი — დილა/საღამო, დასვენების გარეშე. შენი გრაფიკი: ${l.length?l.join('; '):'არ იცვლება'}. დაადასტურე.`;await notify(m,body,'warn',{cover:true,appId:id})}}finally{S._appCtx=null}
      if(data.status==='approved')await applyCover(byId('applications',id)||a)}}
  return r}}
/* colleague answers */
async function coverAnswer(id,ok,comment){const a=byId('applications',id);if(!a||!a.coverage)return;const ans={...(a.coverage.answers||{}),[S.emp.id]:{ok,at:new Date().toISOString(),comment:comment||''}};
  const upd={...a,coverage:{...a.coverage,answers:ans},history:[...(a.history||[]),H(ok?'კოლეგამ დაადასტურა ჩანაცვლება':'კოლეგამ უარი თქვა ჩანაცვლებაზე'+(comment?': '+comment:''))]};await dbSet('applications',id,upd);
  const all=upd.coverage.required.every(m=>ans[m]&&ans[m].ok);S._appCtx=id;
  try{for(const to of appApprovers(a))await notifyM(to,`${empName(S.emp)} ${ok?'✓ დაადასტურა':'✕ ვერ შეძლებს'} ჩანაცვლებას — ${empName(empOf(a.employeeId))}, ${APP_TYPES[a.type].l} ${fmt(a.from)}${comment?' · '+comment:''}${all?' · ყველა კოლეგამ დაადასტურა — ახლა შენი ჯერია':''}`,ok?'ok':'bad');
    await notify(a.employeeId,`${empName(S.emp)} ${ok?'დაგეთანხმა':'ვერ შეძლებს'} ჩანაცვლებას (${APP_TYPES[a.type].l} ${fmt(a.from)})${comment?': '+comment:''}`,ok?'ok':'bad')}finally{S._appCtx=null}
  toast(ok?'დადასტურდა':'უარი გაიგზავნა');closeModal()}
function coverNo(id){openModal(`<h2>რატომ ვერ შეძლებ?</h2><p class="small muted">მიზეზი მენეჯერს და კოლეგას გაეგზავნება.</p><textarea id="cvn"></textarea><div class="row" style="margin-top:12px"><button class="btn danger" onclick="const t=(val('cvn')||'').trim();if(!t){toast('დაწერე მიზეზი');return}coverAnswer('${id}',false,t)">გაგზავნა</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`)}
/* approval applies the plan; undo when it stops being approved */
{const _d=decide;decide=async function(id,st,c){const before=byId('applications',id);await _d(id,st,c);const a=byId('applications',id);if(a&&a.coverage){if(a.status==='approved')await applyCover(a);else if(before&&before.status==='approved'&&a.coverage.applied)await applyCover(a,true)}}}
['restoreApp','doCancel'].forEach(fn=>{const o=window[fn];window[fn]=async function(id,...r){const before=byId('applications',id);await o(id,...r);const a=byId('applications',id);if(a&&a.coverage&&a.coverage.applied&&a.status!=='approved')await applyCover(a,true)}});
/* UI: cover block */
function coverBlock(a){const c=a.coverage;if(!c)return '';const ans=c.answers||{};const me=S.emp.id;
  const rows=c.required.map(m=>{const x=ans[m];const st=x?(x.ok?'<span class="pill ok">✓ დაადასტურა</span>':`<span class="pill bad">✕ უარი${x.comment?' — '+esc(x.comment):''}</span>`):'<span class="pill warn">⏳ ელოდება</span>';const l=coverLines(a,m);
    return `<div class="cv-r"><div style="flex:1;min-width:0"><strong>${esc(empName(empOf(m)))}</strong><div class="small muted">${l.length?l.map(esc).join(' · '):'გრაფიკი არ იცვლება'}</div></div>${st}</div>`}).join('');
  const mine=c.required.includes(me)&&!ans[me]&&a.status!=='rejected'&&a.status!=='cancelled'?`<div class="actions" style="margin-top:8px"><button class="btn sm primary" onclick="event.stopPropagation();coverAnswer('${a.id}',true)">✓ ვადასტურებ, ვიმუშავებ</button><button class="btn sm" onclick="event.stopPropagation();coverNo('${a.id}')">✕ ვერ შევძლებ</button></div>`:'';
  const hd=c.hourly?'ობიექტის დაფარვა':`ობიექტის დაფარვა — ${c.applied?'<span class="pill ok">გრაფიკი ჩაწერილია</span>':'<span class="pill n">ჩაიწერება დადასტურებისას</span>'}`;
  const desc=c.hourly?esc(c.note||'საათობრივი გასვლა — კოლეგა ადასტურებს დაფარვას'):'დარჩენილი ორი თანამშრომელი მუშაობს დილას და საღამოს, დასვენების გარეშე.'+(c.note?' '+esc(c.note):'');
  return `<div class="cv"><div class="cv-h">${hd}</div><div class="small muted" style="margin-bottom:6px">${desc}</div>${rows}${mine}</div>`}
{const _am=appModal;appModal=function(id){_am(id);const a=byId('applications',id);if(a&&a.coverage&&S.modal){S.modal=S.modal.replace('<h3 style="margin-top:14px">კომენტარები</h3>',coverBlock(a)+'<h3 style="margin-top:14px">კომენტარები</h3>');render()}}}
{const _ai=appInline;appInline=function(id){const a=byId('applications',id);let h=_ai(id);if(a&&a.coverage){const c=a.coverage;if(c.required.includes(S.emp.id)&&a.employeeId!==S.emp.id)h=h.replace(/<div class="actions" style="margin-top:8px">[\s\S]*$/,'')+coverBlock(a)+`<div class="actions" style="margin-top:6px"><button class="btn sm" onclick="event.stopPropagation();appModal('${id}')">დეტალები</button></div>`;
    else{const ok=c.required.filter(m=>(c.answers||{})[m]&&c.answers[m].ok).length;h=h.replace('<div class="actions" style="margin-top:8px">',`<div class="small" style="margin-top:6px">კოლეგების თანხმობა: <strong>${ok}/${c.required.length}</strong>${Object.values(c.answers||{}).some(x=>!x.ok)?' · <span style="color:var(--bad)">არის უარი</span>':''}</div><div class="actions" style="margin-top:8px">`)}}return h}}
{const _it=appItem;appItem=function(a){let h=_it(a);if(a.coverage&&a.coverage.required.length){const c=a.coverage;const ok=c.required.filter(m=>(c.answers||{})[m]&&c.answers[m].ok).length;h=h.replace('</div>\n  ',`<div class="small">👥 კოლეგების თანხმობა ${ok}/${c.required.length}${c.applied?' · გრაფიკი ჩაწერილია':''}</div></div>\n  `)}return h}}
/* ===================== V3.40: leave needs both colleagues' confirmation BEFORE the manager can approve ===================== */
function coverState(a){
  const cover=a?.coverage||{},required=cover.required||[],answers=cover.answers||{};
  const ok=required.filter(id=>answers[id]?.ok===true).length,refused=required.some(id=>answers[id]?.ok===false);
  let issue='';
  if(a?.status==='pending'&&coverHard(a)){
    const changes=(cover.plan||[]).map(p=>({employeeId:p.e,date:p.d,scheduleId:p.s}));
    const changed=(cover.plan||[]).some(p=>p.d<a.from||p.d>(a.to||a.from)||(shiftAt(p.e,p.d)?.scheduleId||null)!==(p.prev||null));
    if(changed)issue='გრაფიკი შეიცვალა. განაცხადში განაახლე ჩანაცვლების გეგმა.';
    for(const {day,unit} of leaveCoverDays(a)){
      if(!issue&&plannedCoverage(unit,day,changes,{employeeId:a.employeeId,from:a.from,to:a.to||a.from})!=='covered')issue=fmt(day)+' · '+unitName(unit)+' · 09:00–12:00 დაფარვისთვის დანიშნე შემცვლელი და მიუთითე შესვენების დრო.';
    }
    if(!issue&&ok<required.length)issue=refused?'შემცვლელმა უარი თქვა. განაახლე ჩანაცვლების გეგმა.':'შემცვლელის თანხმობა მოსალოდნელია ('+ok+'/'+required.length+').';
  }
  return {ready:ok===required.length&&!issue,ok,n:required.length,refused,issue};
}
function plannedLeave(a){return ['paid','unpaid','admin','alt'].includes(a?.type);}
function leaveCoverDays(a) {
  if(!plannedLeave(a)||!a.from)return [];
  const last=a.to||a.from,days=dayRange(a.from,addDays(last,1)),result=[];
  for(const day of days){
    const start=HRWorktime.dayStart(day);
    if(!Number.isFinite(start))continue;
    const from=start+HRWorktime.minutes(COV_FROM)*60000,to=start+HRWorktime.minutes(COV_TO)*60000;
    const previous=HRWorktime.dayOf(start-86400000);
    const shifts=col.shifts.filter(row=>row.employeeId===a.employeeId&&(row.date===day&&day<=last||row.date===previous));
    for(const row of shifts){
      const unit=row.unitId||empOf(a.employeeId)?.unitId;
      if(byId('units',unit)?.type!=='branch')continue;
      if(HRWorktime.planned(row.date,scheduleWithBreak(row.scheduleId)).possible.some(([x,y])=>x<to&&y>from) &&
        !result.some(r=>r.day===day&&r.unit===unit))result.push({day,unit});
    }
  }
  return result;
}
function coverHard(a){
  return plannedLeave(a) && (leaveCoverDays(a).length>0 || (a.coverage?.plan||[]).some(p=>p.e!==a.employeeId));
}

{const _d=decide;decide=async function(id,st,c){const a=byId('applications',id);if(st==='approved'&&a&&a.status==='pending'){const cs=coverState(a);if(coverHard(a)&&!cs.ready){toast(cs.issue||(cs.refused?'კოლეგამ უარი თქვა — შვებულების დადასტურება შეუძლებელია, შეგიძლია მხოლოდ უარყო':`ჯერ ობიექტის თანამშრომლებმა უნდა დაადასტურონ (${cs.ok}/${cs.n})`));return}}return _d(id,st,c)}}
{const _p=pill;pill=function(st,a){if(a&&st==='pending'&&a.coverage){const cs=coverState(a);if(!cs.ready&&cs.issue)return '<span class="pill warn">ჩანაცვლება მოსაგვარებელია</span>';if(!cs.ready)return cs.refused?'<span class="pill bad">✕ კოლეგამ უარი თქვა</span>':`<span class="pill warn">⏳ კოლეგებთან ${cs.ok}/${cs.n}</span>`;return '<span class="pill warn">⏳ მენეჯერთან</span>'}return _p(st,a)}}
function lockApprove(h,a){if(!a||a.status!=='pending')return h;const cs=coverState(a);if(cs.ready||!coverHard(a))return h;
  const re=new RegExp(`<button class="btn(?: sm)? primary" onclick="(?:event\\.stopPropagation\\(\\);)?decide\\('${a.id}','approved'\\)">[^<]*</button>`,'g');
  return h.replace(re,`<button class="btn sm" disabled title="ჯერ კოლეგებმა უნდა დაადასტურონ">${cs.refused?'✕ კოლეგამ უარი თქვა':`⏳ ელოდება კოლეგებს ${cs.ok}/${cs.n}`}</button>`)}
{const _ai=appInline;appInline=function(id){return lockApprove(_ai(id),byId('applications',id))}}
{const _it=appItem;appItem=function(a){return lockApprove(_it(a),a)}}
{const _am=appModal;appModal=function(id){_am(id);const a=byId('applications',id);if(S.modal&&a){const m=lockApprove(S.modal,a);if(m!==S.modal){S.modal=m;render()}}}}
/* ===================== V3.41: "ობიექტის დაფარვა" dialog for colleagues (reference design) ===================== */
const CV_STORE=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 18l3-9h28l3 9" fill="none" stroke="#1E5B3A" stroke-width="2.6" stroke-linejoin="round"/><path d="M7 18a4.3 4.3 0 0 0 8.5 0 4.3 4.3 0 0 0 8.5 0 4.3 4.3 0 0 0 8.5 0" fill="none" stroke="#1E5B3A" stroke-width="2.6"/><path d="M16.5 9l-1.5 9M24 9v9M31.5 9l1 9" stroke="#1E5B3A" stroke-width="2.2"/><path d="M10 22v18h14" fill="none" stroke="#1E5B3A" stroke-width="2.6" stroke-linecap="round"/><path d="M15 40V29h6v11" fill="none" stroke="#1E5B3A" stroke-width="2.4"/><path d="M34 25l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10v-6z" fill="#D9EEDF" stroke="#1E5B3A" stroke-width="2.4" stroke-linejoin="round"/><path d="M30.5 34l2.6 2.6 5-5" fill="none" stroke="#1E5B3A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const CV_BACK=I('<path d="M15 18l-6-6 6-6"/>'),CV_INFO=I('<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5h.01"/>'),CV_CLOCK=I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>');
function mateRole(a,m){const c=a.coverage;const ks=new Set();dayRange(a.from,a.to).forEach(d=>{const p=(c.plan||[]).find(x=>x.e===m&&x.d===d);const sid=p?p.s:((shiftAt(m,d)||{}).scheduleId||null);if(!sid)return;const sc=byId('schedules',sid);if(!sc)return;ks.add(sc.start>='15:00'?'e':sc.start<'12:00'?'m':'x')});return ks.size===1?[...ks][0]:ks.size?'mix':''}
const roleChip=r=>r==='m'?`<span class="cvm-rc sun">${SCH.sun[1]}დილა</span>`:r==='e'?`<span class="cvm-rc moon">${SCH.moon[1]}საღამო</span>`:r==='mix'?`<span class="cvm-rc">${SCH.sun[1]}${SCH.moon[1]}დილა / საღამო</span>`:r==='x'?`<span class="cvm-rc">${SCH.plus[1]}დამატებითი</span>`:'';
async function refreshLeaveCover(id){
  const a=byId('applications',id);
  if(!a||a.status!=='pending'||!canApprove(a)||!plannedLeave(a))return;
  const coverage=coverPlan(a);if(!coverage)return;
  await saveApp({...a,coverage},'ჩანაცვლების გეგმა განახლდა');
  for(const employeeId of coverage.required)await notify(employeeId,'შვებულების ჩანაცვლების გეგმა განახლდა. ნახე გრაფიკი და დაადასტურე პასუხი.','warn',{cover:true,appId:id});
  coverModal(id);
}
function coverModal(id){const a=byId('applications',id);if(!a||!a.coverage)return appModal(id);S._cvOpen=id;const c=a.coverage;const ans=c.answers||{};const cs=coverState(a);const me=S.emp.id;const T=APP_TYPES[a.type]||{l:a.type};
  const st=a.status==='approved'?['ok','✓ დადასტურებულია']:a.status==='rejected'||a.status==='cancelled'?['bad','✕ '+(STATUS[a.status]||[a.status])[0]]:cs.refused?['bad','✕ კოლეგამ უარი თქვა']:cs.ready?['wait','⏳ ელოდება მენეჯერს']:['wait','ელოდება დადასტურებას'];
  const ansPill=x=>x?(x.ok?`<span class="cv-st ok">${NA_CHK}დაადასტურა</span>`:`<span class="cv-st bad">${SW_X}უარი</span>`):`<span class="cv-st wait">${CV_CLOCK}ელოდება</span>`;
  const rows=c.required.map(m=>{const l=coverLines(a,m);const x=ans[m];return `<div class="cv-p"><span class="sw-av">${SW_USER}</span><div style="flex:1;min-width:0"><strong>${esc(empName(empOf(m)))}${m===me?' <span class="cv-me">შენ</span>':''}</strong> ${roleChip(mateRole(a,m))}<div class="cv-pl">${l.length?l.map(esc).join('<br>'):'გრაფიკი არ შეიცვლება'}</div>${x&&x.comment?`<div class="cv-pl" style="color:var(--bad)">„${esc(x.comment)}“</div>`:''}</div>${ansPill(x)}</div>`}).join('');
  const canAns=c.required.includes(me)&&!ans[me]&&a.status==='pending';
  const coms=(a.comments||[]);const hist=(a.history||[]).slice().reverse();
  openModal(`<div class="cvm sw"><div class="cvm-top"><button class="sw-x" onclick="S._cvOpen=null;closeModal();go('notifications')" aria-label="უკან">${CV_BACK}</button><span class="cvm-tt">შეტყობინება</span><button class="sw-x" onclick="S._cvOpen=null;closeModal()" aria-label="დახურვა">${SW_X}</button></div>
  <div class="cvm-hd"><span class="cvm-ic">${CV_STORE}</span><div><h2>ობიექტის დაფარვა</h2><span class="cv-badge ${st[0]}">${st[0]==='wait'?CV_CLOCK:''}${st[1]}</span></div></div>
  <div class="cvm-who"><strong>${esc(empName(empOf(a.employeeId)))}</strong> · ${esc(T.l)} · ${appWhen(a)}${a.reason?`<div class="small muted">${esc(a.reason)}</div>`:''}</div>
  <p class="cvm-p">დარჩენილი ორი თანამშრომელი მუშაობს დილას და საღამოს, დასვენების გარეშე.${c.note?' '+esc(c.note):''}</p>
  <div class="cvm-chips">${(()=>{const ms=c.required.filter(m=>['m','mix'].includes(mateRole(a,m))).map(m=>esc(empName(empOf(m))));const es=c.required.filter(m=>['e','mix'].includes(mateRole(a,m))).map(m=>esc(empName(empOf(m))));return `<span class="cvm-chip sun">${SCH.sun[1]}<span>დილა${ms.length?' — <strong>'+ms.join(', ')+'</strong>':''}</span></span><span class="cvm-chip moon">${SCH.moon[1]}<span>საღამო${es.length?' — <strong>'+es.join(', ')+'</strong>':''}</span></span>`})()}</div>
  <div class="cvm-info">${CV_INFO}<span>${c.applied?'გრაფიკი უკვე განახლებულია.':'გრაფიკი განახლდება დადასტურების შემდეგ.'}</span></div>
  ${cs.issue?'<p class="alert warn">'+esc(cs.issue)+'</p>':''}
  ${a.status==='pending'&&canApprove(a)&&plannedLeave(a)?`<button class="btn sm" onclick="refreshLeaveCover('${id}')">ჩანაცვლების გეგმის განახლება</button>`:''}
  <div class="cvm-sec"><h3>თანამშრომლების პასუხები</h3><span class="cvm-cnt">${cs.ok} / ${cs.n}</span></div><div class="cvm-list">${rows||'<div class="small muted">კოლეგები არ არიან</div>'}</div>
  ${canAns?`<div class="cvm-ans"><h3>შენი პასუხი</h3><button class="btn cvm-yes" onclick="coverAnswer('${id}',true)">${NA_CHK}ვადასტურებ, ვიმუშავებ</button><button class="btn cvm-no" onclick="coverNo('${id}')">${SW_X}ვერ შევძლებ</button></div>`:''}
  <div class="cvm-sec cvm-line"><h3>კომენტარები</h3><span class="cvm-cnt">${coms.length}</span></div>
  <div class="cvm-cin"><input id="cvc" placeholder="დაწერე კომენტარი…" onkeydown="if(event.key==='Enter')coverComment('${id}')"><button class="cvm-send" onclick="coverComment('${id}')" aria-label="გაგზავნა">${SW_SEND}</button></div>
  ${coms.length?`<div class="thread">${coms.map(x=>`<div class="msg"><div class="who">${esc(x.byName)} <span class="muted num" style="font-weight:400">${(fmt(tbDay(x.at))+' · '+hhmm(x.at))}</span></div>${esc(x.text)}</div>`).join('')}</div>`:'<div class="cvm-empty">კომენტარი ჯერ არ არის</div>'}
  <div class="cvm-sec cvm-line"><h3>ისტორია</h3></div><div class="cvm-tl">${hist.map(h=>`<div class="cvm-ti"><span class="cvm-dot"></span><div><strong>${esc(h.text)}</strong><div class="small muted">${esc(h.byName||'')}</div><div class="small muted num">${fmt(tbDay(h.at))} · ${hhmm(h.at)}</div></div></div>`).join('')||'<div class="small muted">—</div>'}</div></div>`)}
async function coverComment(id){const a=byId('applications',id);const t=(val('cvc')||'').trim();if(!t)return;const upd={...a,comments:[...(a.comments||[]),H(t)],history:[...(a.history||[]),H('კომენტარი: '+t)]};await dbSet('applications',id,upd);
  const appr=new Set(appApprovers(a));const pers=new Set([a.employeeId,...(a.coverage?a.coverage.required:[])]);appr.delete(S.emp.id);pers.delete(S.emp.id);const _txt=`${empName(S.emp)} — კომენტარი (ობიექტის დაფარვა, ${APP_TYPES[a.type].l} ${fmt(a.from)}): ${t}`;S._appCtx=id;try{for(const to of appr)await notifyM(to,_txt,'info',{appId:id});for(const to of pers)if(!appr.has(to))await notify(to,_txt,'info',{appId:id})}finally{S._appCtx=null}coverModal(id)}
/* answers reopen the dialog so the person sees the new state */
{const _ca=coverAnswer;coverAnswer=async function(id,ok,cm){const back=S._cvOpen===id;await _ca(id,ok,cm);if(back)coverModal(id)}}
/* colleagues open this dialog from notifications / "დეტალები" */
const isCoverMate=a=>a&&a.coverage&&a.coverage.required.includes(S.emp.id)&&a.employeeId!==S.emp.id;
{const _o=openNotif;openNotif=async function(id){const n=byId('notifications',id);const a=n&&n.appId?byId('applications',n.appId):null;const onBtn=typeof event!=='undefined'&&event&&event.target&&event.target.closest&&event.target.closest('button');
  if(isCoverMate(a)){if(!n.read)await dbSet('notifications',id,{...n,read:true});if(!onBtn)coverModal(a.id);return}return _o(id)}}
{const _am=appModal;appModal=function(id){const a=byId('applications',id);if(isCoverMate(a))return coverModal(id);return _am(id)}}
{const _c=closeModal;closeModal=function(){if(!S._cvKeep)S._cvOpen=null;_c()}}
/* manager / applicant: link to the same view from the details window */
{const _cb=coverBlock;coverBlock=function(a){return _cb(a).replace('<div class="cv-h">',`<div class="cv-h"><button class="btn sm" style="margin-left:auto;order:9" onclick="coverModal('${a.id}')">სრულად</button>`)}}
/* ===================== V3.43: one simple design language everywhere (headers, lists, detail window, notifications) ===================== */
const PH={requests:['apps','შვებულება, ბიულეტენი, ზეგანაკვეთური, ცვლის გაცვლა'],inbox:['inbox','რაც შენს გადაწყვეტილებას ელოდება'],people:['people','თანამშრომლები ობიექტების მიხედვით'],work:['schedules','გრაფიკი, ტაბელი და კალენდარი'],docs:['documents','შინაგანაწესი, ბრძანებები, ცნობები'],payroll:['payroll','უწყისი, დანამატები, ბანკი'],payslip:['payroll','შენი საანგარიშო ფურცელი'],reports:['reports','დასწრება, დაგვიანება, ბალანსი, ექსპორტი'],notifications:['notifications','ყველა განაცხადი და პასუხი აქ შემოდის'],profile:['profile','შენი მონაცემები და პაროლი'],settings:['settings','კომპანია, ნორმები, მომხმარებლები'],employee:['people','თანამშრომლის ბარათი']};
{const _r=render;render=function(){_r();if(!S.emp)return;const v=S.view==='employee'?'employee':V3ACTIVE();const m=PH[v];if(!m)return;const h=document.querySelector('.main .page-head h1');if(!h||h.closest('.ph'))return;
  const w=document.createElement('div');w.className='ph';w.innerHTML=`<span class="ph-ic">${ICONS[m[0]]||''}</span><div class="ph-t"></div>`;h.parentNode.insertBefore(w,h);w.querySelector('.ph-t').appendChild(h);const p=document.createElement('p');p.className='ph-s';p.textContent=m[1];w.querySelector('.ph-t').appendChild(p)}}
/* list item for an application */
appItem=function(a){const e=empOf(a.employeeId),T=APP_TYPES[a.type]||{l:a.type};const k=NA_IC[a.type]||'paid';const ic=SCH[k]||SCH.paid;const c=a.coverage;
  const acts=a.status==='pending'&&canApprove(a)?`<div class="ai-a" onclick="event.stopPropagation()"><button class="btn sm primary" onclick="approveEditModal('${a.id}')">✎ ჩასწორებით დადასტურება</button><button class="btn sm apm-no" onclick="rejectLegal('${a.id}')">✕ უარყოფა</button></div>`:'';
  const extra=[c&&c.required&&c.required.length?`👥 კოლეგები ${coverState(a).ok}/${coverState(a).n}${c.applied?' · გრაფიკი ჩაწერილია':''}`:'',a.changeRequested?'✎ ცვლილება მოთხოვნილია':'',(a.comments||[]).length?`💬 ${a.comments.length}`:''].filter(Boolean).join(' · ');
  return lockApprove(`<div class="ai" onclick="appModal('${a.id}')"><span class="sch-ic md" style="background:${ic[0]}">${ic[1]}</span><div class="ai-b"><div class="ai-t"><strong>${esc(T.l)}</strong>${pill(a.status,a)}</div><div class="ai-s">${esc(empName(e))} · ${esc(unitName(e&&e.unitId))}</div><div class="ai-s">${appWhen(a)}${a.reason?' · '+esc(a.reason):''}</div>${extra?`<div class="ai-x">${extra}</div>`:''}</div>${acts}</div>`,a)};
/* detail window for an application */
appModal=function(id){const a=byId('applications',id);if(!a)return;if(isCoverMate(a))return coverModal(id);const e=empOf(a.employeeId),T=APP_TYPES[a.type]||{l:a.type};const mine=a.employeeId===S.emp.id;const k=NA_IC[a.type]||'paid';const ic=SCH[k]||SCH.paid;
  const kv=[['თანამშრომელი',`${esc(empName(e))}<div class="small muted">${esc(unitName(e&&e.unitId))}</div>`],['პერიოდი',appWhen(a)],['მიზეზი',esc(a.reason||'—')],['გაგზავნა',`${(fmt(tbDay(a.createdAt))+' · '+hhmm(a.createdAt))}<div class="small muted">${esc(empName(empOf(a.byId||a.employeeId)))}</div>`]];
  if(a.decidedAt)kv.push(['გადაწყვეტილება',`${(fmt(tbDay(a.decidedAt))+' · '+hhmm(a.decidedAt))}<div class="small muted">${esc(empName(empOf(a.decidedBy)))}${a.comment?' · '+esc(a.comment):''}</div>`]);
  if(a.type==='overtime'&&a.comp==='money')kv.push(['ანაზღაურება',money(hourlyRate(e)*settings().overtimeRate*a.hours)]);
  const acts=[];if(a.status==='pending'&&canApprove(a))acts.push(`<button class="btn primary" onclick="approveEditModal('${id}')">✎ ჩასწორებით დადასტურება</button>`,`<button class="btn apm-no" onclick="rejectLegal('${id}')">✕ უარყოფა</button>`);
  if(canEditApp(a)&&!(a.status==='pending'&&canApprove(a)))acts.push(`<button class="btn" onclick="editAppModal('${id}')">✎ შეცვლა</button>`);
  if(a.status==='pending'&&mine)acts.push(`<button class="btn apm-no" onclick="cancelApp('${id}')">წაშლა</button>`);
  if(a.status==='approved'&&mine&&!a.changeRequested)acts.push(`<button class="btn" onclick="requestChange('${id}')">ცვლილების მოთხოვნა</button>`);
  if(['approved','rejected','cancelled'].includes(a.status)&&canApprove(a))acts.push(`<button class="btn" onclick="restoreApp('${id}')">↺ აღდგენა</button>`);
  const coms=a.comments||[];const hist=(a.history||[{at:a.createdAt,byName:empName(empOf(a.byId||a.employeeId)),text:'შეიქმნა'}]).slice().reverse();
  openModal(lockApprove(`<div class="cvm sw apm"><div class="cvm-top"><span class="cvm-tt">განაცხადი</span><button class="sw-x" onclick="closeModal()" aria-label="დახურვა">${SW_X}</button></div>
  <div class="cvm-hd"><span class="cvm-ic" style="background:${ic[0]}">${ic[1]}</span><div><h2>${esc(T.l)}</h2>${pill(a.status,a)}</div></div>
  <div class="apm-kv">${kv.map(([l,v])=>`<div><span>${l}</span><div>${v}</div></div>`).join('')}</div>
  ${a.coverage?coverBlock(a):''}
  ${acts.length?`<div class="apm-acts">${acts.join('')}</div>`:''}
  <div class="cvm-sec cvm-line"><h3>კომენტარები</h3><span class="cvm-cnt">${coms.length}</span></div>
  <div class="cvm-cin"><input id="cm" placeholder="დაწერე კომენტარი…" onkeydown="if(event.key==='Enter')addComment('${id}')"><button class="cvm-send" onclick="addComment('${id}')" aria-label="გაგზავნა">${SW_SEND}</button></div>
  ${coms.length?`<div class="thread">${coms.map(x=>`<div class="msg"><div class="who">${esc(x.byName)} <span class="muted num" style="font-weight:400">${(fmt(tbDay(x.at))+' · '+hhmm(x.at))}</span></div>${esc(x.text)}</div>`).join('')}</div>`:'<div class="cvm-empty">კომენტარი ჯერ არ არის</div>'}
  <div class="cvm-sec cvm-line"><h3>ისტორია</h3></div><div class="cvm-tl">${hist.map(h=>`<div class="cvm-ti"><span class="cvm-dot"></span><div><strong>${esc(h.text)}</strong><div class="small muted">${esc(h.byName||'')}</div><div class="small muted num">${fmt(tbDay(h.at))} · ${hhmm(h.at)}</div></div></div>`).join('')}</div></div>`,a))};
/* notifications: icon tile per kind */
{const _nv=notificationsView;notificationsView=function(){let h=_nv();return h.replace(/<span class="pill (ok|bad|warn|info)">([^<]*)<\/span><div style="flex:1;min-width:0">/g,(m,t)=>`<span class="nt-ic ${t}">${t==='ok'?NA_CHK:t==='bad'?SW_X:t==='warn'?CV_CLOCK:ICONS.notifications}</span><div style="flex:1;min-width:0">`)}}
/* ===================== V3.44: notifications board — one card per matter, side-by-side status columns, read on open ===================== */
const NG_COLS=[['pending','ელოდება','warn',CV_CLOCK],['approved','დადასტურებული','ok',NA_CHK],['rejected','უარყოფილი / გაუქმებული','bad',SW_X],['alert','⚠ გაცდენა / პრობლემა','bad',SW_X]];
const NG_INFO=['info','ინფორმაცია','info',ICONS.notifications];
function ngStatus(n){if(n.appId){const a=byId('applications',n.appId);if(a)return a.status==='pending'?'pending':a.status==='approved'?'approved':'rejected'}
  if(n.swapId){const w=byId('swaps',n.swapId);if(w)return ['awaiting_mate','pending'].includes(w.status)?'pending':w.status==='approved'?'approved':'rejected'}
  return n.type==='ok'?'approved':n.type==='bad'?'alert':'info'}
function ngNeed(g){const n=g.last;if(n.appId){const a=byId('applications',n.appId);if(!a||a.status!=='pending')return false;if(isCoverMate(a))return !(a.coverage.answers||{})[S.emp.id];return canApprove(a)}
  if(n.swapId){const w=byId('swaps',n.swapId);if(!w)return false;return (w.status==='awaiting_mate'&&w.toId===S.emp.id)||(w.status==='pending'&&isMgr()&&w.fromId!==S.emp.id&&w.toId!==S.emp.id)}return false}

/* v44: filters (object/employee/month) + categories for the requests hub */
const GEMONTHS=['იანვარი','თებერვალი','მარტი','აპრილი','მაისი','ივნისი','ივლისი','აგვისტო','სექტემბერი','ოქტომბერი','ნოემბერი','დეკემბერი'];
function ngMonthLabel(m){const a=(m||'').split('-');return a.length===2?((GEMONTHS[+a[1]-1]||a[1])+' '+a[0]):m}
const NG_CATS=[['req','განაცხადები'],['shift','ცვლები / გრაფიკი'],['attend','დასწრება'],['pay','ხელფასი'],['terms','პირობის ცვლილება'],['sys','სისტემური']];
const NG_CAT_IC={all:ICONS.apps,req:ICONS.apps,shift:ICONS.schedules,attend:ICONS.timesheet,pay:ICONS.payslip,terms:ICONS.people,sys:ICONS.settings};const NG_FILTER_IC=I('<path d="M3 5h18M6 12h12M10 19h4"/>');const NG_OBJ_IC=I('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/>');
function notifSubjId(n){if(!n)return null;if(n.appId){const a=byId('applications',n.appId);return a?a.employeeId:null}if(n.swapId){const w=byId('swaps',n.swapId);return w?w.fromId:null}if(n.callinId){const c=byId('callins',n.callinId);return c?c.employeeId:null}return n.subjId||null}
function notifCat(n){if(n.appId){const a=byId('applications',n.appId);if(a)return a.type==='swap'?'shift':'req'}if(n.swapId||n.callinId)return 'shift';const t=n.text||'';if(/არ გამოცხადდა|დააგვიან|დაგვიანება|ადრე წავიდ|ადრე წასვლა|შესვენებას აჭარბებ|ობიექტიდან|გაცდენა/.test(t))return 'attend';if(/ხელფას|ანგარიშსწორ|უწყის|გაანგარიშ/.test(t))return 'pay';if(/ხელშეკრულებ|პირობის ცვლილ|პროფილის ცვლილ|პირობა/.test(t))return 'terms';if(/ცვლის გაცვლა|ღია ცვლა|გამოძახება|გრაფიკი შეიცვალ|ცვლა/.test(t))return 'shift';return 'sys'}
function ngPass(n){if(S._ngCat&&notifCat(n)!==S._ngCat)return false;const _ngt=ngMonthActive();if(_ngt){if(_ngt.period){const _d=tbDay(n.at);if(_ngt.from&&_d<_ngt.from)return false;if(_ngt.to&&_d>_ngt.to)return false;}else if((n.at||'').slice(0,7)!==_ngt.month)return false;}const sid=notifSubjId(n);if(S._ngEmp&&sid!==S._ngEmp)return false;if(S.workspace==='admin'&&S.mgUnit){const e=sid&&byId('employees',sid);if(!e||e.unitId!==S.mgUnit)return false}return true}
function ngMonthActive(){const adminWs=S.workspace==='admin'&&canManageSpace();const scoped=!adminWs||!!S._ngEmp;if(!scoped)return null;if(S._ngPeriod&&(S._ngFrom||S._ngTo))return{period:true,from:S._ngFrom,to:S._ngTo};const m=(S._ngMonth===undefined)?todayISO().slice(0,7):S._ngMonth;if(!m||m==='all')return null;return{month:m}}
function ngSetMonth(v){S._ngMonth=v;S._ngPeriod=false;S._ngFrom=null;S._ngTo=null;render()}
function ngTimeFilter(){const cur=todayISO().slice(0,7);const mine=col.notifications.filter(n=>n.employeeId===S.emp.id&&!n.dl);let ms=[...new Set(mine.map(n=>(n.at||'').slice(0,7)).filter(Boolean))];if(!ms.includes(cur))ms.push(cur);ms=ms.sort().reverse();const curSel=(S._ngMonth===undefined)?cur:S._ngMonth;const perOpen=S._ngPeriod&&(S._ngFrom||S._ngTo);return `<div class="ngf-h">პერიოდი</div><div class="ngf-time"><select class="ng-fsel" onchange="ngSetMonth(this.value)"><option value="all" ${curSel==='all'?'selected':''}>ყველა თვე</option>${ms.map(m=>`<option value="${m}" ${curSel===m?'selected':''}>${ngMonthLabel(m)}${m===cur?' (მიმდინარე)':''}</option>`).join('')}</select><details class="ngf-period" ${perOpen?'open':''}><summary>კონკრეტული პერიოდი</summary><div class="ngf-prow"><input type="date" class="ng-fsel" value="${S._ngFrom||''}" onchange="S._ngPeriod=true;S._ngFrom=this.value;render()"><span>—</span><input type="date" class="ng-fsel" value="${S._ngTo||''}" onchange="S._ngPeriod=true;S._ngTo=this.value;render()"></div>${perOpen?`<button class="ng-clear" onclick="S._ngPeriod=false;S._ngFrom=null;S._ngTo=null;render()">✕ პერიოდის მოხსნა</button>`:''}</details></div>`}
function ngFilterBar(){
  const CATS=[['','ყველა'],...NG_CATS];const grid=`<div class="ngf-h">კატეგორიები</div><div class="ngf-cats">${CATS.map(([k,l])=>`<button class="ngf-cat ${(S._ngCat||'')===(k||'')?'on':''}" onclick="S._ngCat=${k?("'"+k+"'"):'null'};render()"><span class="ngf-ci">${NG_CAT_IC[k||'all']||''}</span><span>${l}</span></button>`).join('')}</div>`;
  if(!(S.workspace==='admin'&&canManageSpace()))return grid+ngTimeFilter();
  const mine=col.notifications.filter(n=>n.employeeId===S.emp.id&&!n.dl&&(nSpaceOf(n)===((canManageSpace()&&S.workspace==='admin')?'manage':'personal')));
  const months=[...new Set(mine.map(n=>(n.at||'').slice(0,7)).filter(Boolean))].sort().reverse();
  const emps=activeEmps().slice().sort((a,b)=>empName(a).localeCompare(empName(b)));
  const units=((typeof manageUnits==='function'?manageUnits():col.units)||[]);
  const sel=(cur,opts,ph,on)=>`<select class="ng-fsel" onchange="${on}"><option value="">${ph}</option>${opts.map(([v,l])=>`<option value="${esc(v)}" ${cur===v?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
  const objSel=(units.length>1)?`<div class="ngf-obj"><span class="ngf-oi">${NG_OBJ_IC}</span>${sel(S.mgUnit||'',units.map(u=>[u.id,unitName(u.id)]),'ყველა ობიექტი',"setMgUnit(this.value)")}</div>`:'';
  const active=S._ngEmp||S._ngMonth;
  const filtBtn=`<button class="ngf-fbtn ${(S._ngFilterOpen||active)?'on':''}" onclick="S._ngFilterOpen=!S._ngFilterOpen;render()"><span class="ngf-fi">${NG_FILTER_IC}</span>ფილტრი${active?' •':''}</button>`;
  const panel=S._ngFilterOpen?`<div class="ngf-panel">${sel(S._ngEmp||'',emps.map(e=>[e.id,empName(e)]),'ყველა თანამშრომელი',"S._ngEmp=this.value||null;S._ngMonth=undefined;S._ngPeriod=false;S._ngFrom=null;S._ngTo=null;render()")}${active?`<button class="ng-clear" onclick="S._ngEmp=null;S._ngMonth=undefined;S._ngPeriod=false;S._ngFrom=null;S._ngTo=null;render()">✕ გასუფთავება</button>`:''}</div>${S._ngEmp?ngTimeFilter():''}`:'';
  return `<div class="ngf-top">${objSel}${filtBtn}</div>${panel}${grid}`;
}

function ngGroups(){const all=col.notifications.filter(n=>n.employeeId===S.emp.id&&!n.dl&&ngPass(n)&&(nSpaceOf(n)===((canManageSpace()&&S.workspace==='admin')?'manage':'personal'))).sort((a,b)=>b.at.localeCompare(a.at));const m=new Map();
  for(const n of all){const k=n.appId?'a:'+n.appId:n.swapId?'w:'+n.swapId:'n:'+n.id;if(!m.has(k))m.set(k,{k,ns:[]});m.get(k).ns.push(n)}
  return [...m.values()].map(g=>{g.last=g.ns[0];g.un=g.ns.filter(n=>!n.read).length;g.st=ngStatus(g.last);g.need=ngNeed(g);return g})}
function ngTime(at){const d=tbDay(at),t=hhmm(at);return d===todayISO()?'დღეს '+t:d===addDays(todayISO(),-1)?'გუშინ '+t:fmt(d)+' '+t}
async function ngRead(k){const ids=col.notifications.filter(n=>n.employeeId===S.emp.id&&!n.read&&(k[0]==='a'?n.appId===k.slice(2):k[0]==='w'?n.swapId===k.slice(2):n.id===k.slice(2)));for(const n of ids)await dbSet('notifications',n.id,{...n,read:true})}
async function ngOpen(k){ngRead(k);if(k[0]==='a')appModal(k.slice(2));else if(k[0]==='w')viewSwap(k.slice(2));else render()}
function ngCard(g){const n=g.last;const k=g.k;const R=`event.stopPropagation();ngRead('${k}');`;let ic,title,sub='',acts='';
  if(n.appId&&byId('applications',n.appId)){const a=byId('applications',n.appId);const T=APP_TYPES[a.type]||{l:a.type};const s=SCH[NA_IC[a.type]||'paid']||SCH.paid;ic=`<span class="sch-ic md" style="background:${s[0]}">${s[1]}</span>`;
    title=esc(T.l);sub=`${esc(empName(empOf(a.employeeId)))} · ${appWhen(a)}`;
    if(a.status==='pending'){if(isCoverMate(a)&&!(a.coverage.answers||{})[S.emp.id])acts=`<button class="btn sm primary" onclick="${R}coverAnswer('${a.id}',true)">✓ ვიმუშავებ</button><button class="btn sm" onclick="${R}coverNo('${a.id}')">✕ ვერ შევძლებ</button>`;
      else if(canApprove(a)){const cs=coverState(a);acts=(cs.ready?`<button class="btn sm primary" onclick="${R}decide('${a.id}','approved')">✓ დადასტურება</button>`:`<button class="btn sm" disabled>${cs.refused?'✕ კოლეგამ უარი თქვა':`⏳ კოლეგები ${cs.ok}/${cs.n}`}</button>`)+`<button class="btn sm" onclick="${R}rejectModal('${a.id}')">✕ უარყოფა</button>`}}}
  else if(n.swapId&&byId('swaps',n.swapId)){const w=byId('swaps',n.swapId);ic=`<span class="sch-ic md" style="background:${SCH.swap[0]}">${SCH.swap[1]}</span>`;title='ცვლის გაცვლა';sub=`${esc(empName(empOf(w.fromId)))} ↔ ${esc(empName(empOf(w.toId)))} · ${fmt(w.dateA)}${w.dateB!==w.dateA?' / '+fmt(w.dateB):''}`;
    if(w.status==='awaiting_mate'&&w.toId===S.emp.id)acts=`<button class="btn sm primary" onclick="${R}mateAnswer('${w.id}',true)">✓ ვეთანხმები</button><button class="btn sm" onclick="${R}mateAnswer('${w.id}',false)">✕ არა</button>`;
    else if(w.status==='pending'&&isMgr()&&w.fromId!==S.emp.id&&w.toId!==S.emp.id)acts=`<button class="btn sm primary" onclick="${R}decideSwap('${w.id}','approved')">✓ დადასტურება</button><button class="btn sm" onclick="${R}decideSwap('${w.id}','rejected')">✕ უარყოფა</button>`}
  else{const t=n.type||'info';ic=`<span class="nt-ic ${t}">${t==='ok'?NA_CHK:t==='bad'?SW_X:t==='warn'?CV_CLOCK:ICONS.notifications}</span>`;title=t==='warn'?'ყურადღება':t==='ok'?'დადასტურება':t==='bad'?'⚠ პრობლემა':'ინფორმაცია'}
  const more=g.ns.length>1?`<span>💬 ${g.ns.length}</span>`:'';
  return `<div class="ng ${g.un?'un':''} ${g.need?'need':''}" onclick="ngOpen('${k}')" role="button" tabindex="0">
    <div class="ng-top">${ic}<div class="ng-b"><div class="ng-t"><strong>${title}</strong>${g.un?`<span class="ng-new">ახალი${g.un>1?' '+g.un:''}</span>`:''}</div>${sub?`<div class="ng-s">${sub}</div>`:''}</div></div>
    ${(n.appId||n.swapId)&&/^(ახალი განაცხადი|ცვლის გაცვლის მოთხოვნა)/.test(n.text)?'':`<div class="ng-msg">${esc(n.text)}</div>`}
    <div class="ng-f"><span class="num">${ngTime(n.at)}</span>${more}<span class="ng-rd ${g.un?'':'on'}">${g.un?'● წაუკითხავი':'✓ წაკითხული'}</span></div>
    ${acts?`<div class="ng-a">${acts}</div>`:''}</div>`}
notificationsView=function(){const rf=S.tab.notif==='unread'?'unread':'all';const gs=ngGroups();const vis=gs.filter(g=>rf==='all'||g.un);const un=gs.reduce((s,g)=>s+g.un,0);
  const cur=S.tab.nst||'pending';const by=k=>vis.filter(g=>g.st===k).sort((a,b)=>(b.need-a.need)||b.last.at.localeCompare(a.last.at));
  const cnt=k=>gs.filter(g=>g.st===k).length,ucnt=k=>gs.filter(g=>g.st===k&&g.un).length;const info=by('info');const need=gs.filter(g=>g.need).length;
  const tile=([k,l,t,ic])=>`<button class="ng-tile ${t} ${cur===k?'on':''}" onclick="S.tab.nst='${k}';render()" aria-pressed="${cur===k}"><span class="ng-ti">${ic}</span><span class="ng-tl">${l}</span><span class="ng-tn num">${cnt(k)}</span>${ucnt(k)?`<span class="ng-tu">${ucnt(k)} ახალი</span>`:''}</button>`;
  return `<div class="page-head"><h1>შეტყობინებები</h1>${un?'<button class="btn" onclick="readAll()">✓ ყველას წაკითხულად მონიშვნა</button>':''}</div>
  <div class="ng-bar"><div class="tabs">${[['all','ყველა'],['unread','წაუკითხავი'+(un?' ('+un+')':'')]].map(x=>`<button class="${rf===x[0]?'active':''}" onclick="S.tab.notif='${x[0]}';render()">${x[1]}</button>`).join('')}</div>${need?`<span class="ng-need">⏳ <strong>${need}</strong> ელოდება შენს პასუხს</span>`:''}</div>
  <div class="ng-tiles">${NG_COLS.map(tile).join('')}</div>
  <div class="ng-board">${NG_COLS.map(c=>{const [k,l,t,ic]=c;const L=by(k);return `<section class="ng-col ${cur===k?'on':''}"><div class="ng-ch ${t}"><span class="ng-ti">${ic}</span><span>${l}</span><span class="ng-cc num">${L.length}</span></div><div class="ng-list">${L.map(ngCard).join('')||`<div class="ng-empty">${rf==='unread'?'წაუკითხავი არ არის':'ცარიელია'}</div>`}</div></section>`}).join('')}</div>
  ${info.length?`<h3 class="ng-oh">სხვა შეტყობინებები</h3><div class="ng-other">${info.map(ngCard).join('')}</div>`:''}`};
/* deciding from anywhere marks that matter's notifications as read */
['decide','decideSwap','coverAnswer','mateAnswer'].forEach(fn=>{const o=window[fn];if(typeof o!=='function')return;window[fn]=async function(id,...r){const k=(fn==='decideSwap'||fn==='mateAnswer'?'w:':'a:')+id;const res=await o(id,...r);try{await ngRead(k)}catch(e){}return res}});
/* swap notes carry the swap id so they group with it */
{const _n=notify;notify=async function(to,text,type,extra){extra=extra||{};if(S._swCtx&&!extra.swapId&&!extra.appId)extra={...extra,swapId:S._swCtx};return _n(to,text,type,extra)}}
['mateNo','decideSwap','cancelSwap'].forEach(fn=>{const o=window[fn];if(typeof o!=='function')return;window[fn]=async function(id,...r){const p=S._swCtx;S._swCtx=id;try{return await o(id,...r)}finally{S._swCtx=p}}});
/* ===================== V3.45: SMS მართვა — HR events → rules → recipients → templates → log / retry ===================== */
if(!COLS.includes('hrmsgs')){COLS.push('hrmsgs');col.hrmsgs=[]}
const SMSX_LOAD=new Date().toISOString();
const SX_LINK=new URL('./',location.href).href;
const SX_ROLES={emp:'თანამშრომელი',mgr:'მენეჯერი',col:'კოლეგა',hr:'HR',admin:'ადმინისტრატორი'};
const SX_GROUPS=[['emp','თანამშრომელი','people'],['sched','გრაფიკი და ცვლა','schedules'],['att','დასწრება','timesheet'],['req','მოთხოვნები','apps'],['doc','დოკუმენტები','documents'],['pay','ხელფასი','payroll'],['hr','HR გზავნილები','notifications']];
/* [key, group, label, on by default, default recipients, allowed recipients, default text] */
const SX_EV=[
 ['emp.created','emp','თანამშრომლის დამატება',true,['emp','mgr'],['emp','mgr','hr','admin'],'{კომპანია}: {თანამშრომელი} დაემატა CHIDO HR-ში — {ობიექტი}, {თანამდებობა}, {თარიღი}. შესვლა: {ბმული}'],
 ['emp.updated','emp','მონაცემების შეცვლა',true,['emp'],['emp','mgr','hr','admin'],'{კომპანია}: {თანამშრომელი} — შეიცვალა: {დეტალები}. {ბმული}'],
 ['emp.terminated','emp','თანამშრომლობის დასრულება',true,['mgr','hr'],['emp','mgr','hr','admin'],'{კომპანია}: {თანამშრომელი} — თანამშრომლობა დასრულდა {თარიღი}. {ბმული}'],
 ['sched.created','sched','გრაფიკის შექმნა',true,['emp'],['emp','mgr','hr'],'{კომპანია}: {სახელი}, თქვენი სამუშაო გრაფიკი შეიქმნა ({პერიოდი}). ნახვა: {ბმული}'],
 ['sched.changed','sched','გრაფიკის შეცვლა',true,['emp'],['emp','mgr','hr'],'{კომპანია}: {სახელი}, გრაფიკი შეიცვალა: {დეტალები}. {ბმული}'],
 ['shift.remind','sched','ცვლის შეხსენება (წინა დღეს)',false,['emp'],['emp'],'{კომპანია}: შეხსენება — {თარიღი} თქვენი ცვლაა {დრო}, {ობიექტი}.'],
 ['att.in','att','სამუშაოზე გამოცხადება',false,['mgr'],['emp','mgr','hr'],'{თანამშრომელი} გამოცხადდა სამუშაოზე {დრო}-ზე ({ობიექტი}).'],
 ['att.out','att','სამუშაოდან გასვლა',false,['mgr'],['emp','mgr','hr'],'{თანამშრომელი} გავიდა სამუშაოდან {დრო}-ზე ({ობიექტი}).'],
 ['att.late','att','დაგვიანება',true,['mgr'],['emp','mgr','hr','admin'],'{თანამშრომელი} დააგვიანა {დეტალები} — {ობიექტი}, {თარიღი}.'],
 ['att.absent','att','გამოუცხადებლობა',true,['mgr'],['emp','mgr','hr','admin'],'{თანამშრომელი} არ გამოცხადებულა სამუშაოზე: {თარიღი}, ცვლა {დრო}, {ობიექტი}.'],
 ['app.created','req','მოთხოვნის გაგზავნა',true,['mgr','col'],['emp','mgr','col','hr','admin'],'{კომპანია}: ახალი მოთხოვნა — {თანამშრომელი}, {ტიპი}, {პერიოდი}. სტატუსი: {სტატუსი}. {ბმული}'],
 ['app.approved','req','მოთხოვნის დამტკიცება',true,['emp'],['emp','mgr','col','hr','admin'],'{სახელი}, თქვენი მოთხოვნა ({ტიპი}, {პერიოდი}) დადასტურდა. დაადასტურა: {პასუხისმგებელი}.'],
 ['app.rejected','req','მოთხოვნის უარყოფა',true,['emp'],['emp','mgr','col','hr','admin'],'{სახელი}, თქვენი მოთხოვნა ({ტიპი}, {პერიოდი}) უარყოფილია. მიზეზი: {მიზეზი}. პასუხისმგებელი: {პასუხისმგებელი}.'],
 ['swap.request','req','ცვლის გაცვლის მოთხოვნა',true,['col'],['emp','mgr','col','hr'],'{კომპანია}: {თანამშრომელი} გთხოვთ ცვლის გაცვლას ({პერიოდი}). უპასუხეთ: {ბმული}'],
 ['swap.decided','req','ცვლის გაცვლის სტატუსი',true,['emp','col'],['emp','mgr','col','hr'],'{კომპანია}: ცვლის გაცვლა ({პერიოდი}) — {სტატუსი}.'],
 ['doc.request','doc','დოკუმენტის მოთხოვნა (გასაცნობად)',true,['emp'],['emp','mgr','hr'],'{კომპანია}: {სახელი}, გთხოვთ გაეცნოთ და დაადასტუროთ დოკუმენტი „{დოკუმენტი}“: {ბმული}'],
 ['doc.signed','doc','დოკუმენტის დადასტურება',false,['hr'],['mgr','hr','admin'],'{თანამშრომელი} დაადასტურა დოკუმენტი „{დოკუმენტი}“.'],
 ['doc.upload','doc','ახალი დოკუმენტის ატვირთვა',false,['emp'],['emp','mgr','hr'],'{კომპანია}: ატვირთულია ახალი დოკუმენტი „{დოკუმენტი}“. გაეცანით: {ბმული}'],
 ['doc.expiry','doc','ხელშეკრულების ვადის მოახლოება',true,['mgr','hr'],['emp','mgr','hr','admin'],'{კომპანია}: {თანამშრომელი} — ხელშეკრულების ვადა იწურება {ვადა}.'],
 ['pay.calc','pay','ხელფასის დარიცხვა',true,['emp'],['emp'],'{კომპანია}: {სახელი}, {თვე} თვის ხელფასი დარიცხულია. დეტალები დაცულ ბმულზე: {ბმული}'],
 ['hr.announce','hr','HR განცხადება',true,['emp'],['emp','mgr'],'{კომპანია}: {ტექსტი}'],
 ['hr.task','hr','დავალება',true,['emp'],['emp','mgr'],'{კომპანია}: დავალება — {ტექსტი}. ვადა: {ვადა}. {ბმული}'],
 ['hr.warning','hr','გაფრთხილება',true,['emp','mgr'],['emp','mgr','hr'],'{კომპანია}: გაფრთხილება — {ტექსტი}. დეტალები: {ბმული}'],
 ['hr.status','hr','დავალების / გაფრთხილების სტატუსი',true,['mgr'],['emp','mgr','hr','admin'],'{თანამშრომელი}: „{ტექსტი}“ — {სტატუსი}.']];
const SX_DEF=Object.fromEntries(SX_EV.map(r=>[r[0],{k:r[0],g:r[1],l:r[2],on:r[3],to:r[4],roles:r[5],text:r[6]}]));
const SX_VARS=[['თანამშრომელი','სახელი და გვარი'],['სახელი','მხოლოდ სახელი'],['თარიღი','მოვლენის თარიღი'],['დრო','დრო'],['სტატუსი','სტატუსი'],['პასუხისმგებელი','ვინ შეასრულა / დაადასტურა'],['ტიპი','მოთხოვნის ტიპი'],['პერიოდი','პერიოდი'],['დეტალები','რა შეიცვალა (ძველი → ახალი)'],['ძველი','ძველი მნიშვნელობა'],['ახალი','ახალი მნიშვნელობა'],['ველი','შეცვლილი ველი'],['მიზეზი','მიზეზი / კომენტარი'],['ვადა','ვადა'],['ობიექტი','ობიექტი'],['თანამდებობა','თანამდებობა'],['დოკუმენტი','დოკუმენტის სახელი'],['თვე','თვე'],['ტექსტი','გზავნილის ტექსტი'],['მოვლენა','მოვლენის დასახელება'],['კომპანია','კომპანია'],['ბმული','დაცული ბმული პროგრამაში']];
const SX_SECRET=new Set(['salary','iban','pid','birthDate','benefits','attrs']);
const SX_EMPF={firstName:'სახელი',lastName:'გვარი',unitId:'ობიექტი',positionId:'თანამდებობა',managerId:'ხელმძღვანელი',phone:'ტელეფონი',email:'ელფოსტა',workRate:'სამუშაო საათები',contractType:'ხელშეკრულების ტიპი',contractEnd:'ხელშეკრულების ვადა',hireDate:'დაწყების თარიღი',salary:'ხელფასი',iban:'საბანკო ანგარიში',pid:'პირადი ნომერი',birthDate:'დაბადების თარიღი'};
const SX_ST={simulated:['მხოლოდ ჟურნალში','mut'],sent:['გაგზავნილი','ok'],failed:['წარუმატებელი','bad'],retry:['ხელახლა გასაგზავნი','warn']};
const HR_KIND={announce:'HR განცხადება',task:'დავალება',warning:'გაფრთხილება'};
const HR_ST={sent:'გაგზავნილია',seen:'გაეცნო',done:'შესრულებულია'};
function smsCfg(){const s=settings();const x=s.smsx||{};return {on:x.on!==false,test:x.test===true||(x.test!==false&&!s.smsUrl),link:x.link||SX_LINK,hr:x.hr||[],remindAt:x.remindAt||'20:00',absentAfter:x.absentAfter!=null?+x.absentAfter:30,lateMin:x.lateMin!=null?+x.lateMin:5,expiryDays:x.expiryDays!=null?+x.expiryDays:14,since:x.since||SMSX_LOAD,rules:x.rules||{}}}
function smsRule(k){const d=SX_DEF[k];const r=smsCfg().rules[k]||{};return {on:r.on!=null?r.on:d.on,to:r.to||d.to,nums:r.nums||'',text:r.text||d.text}}
async function smsSaveCfg(patch){const s={...settings()};s.smsx={...(s.smsx||{}),...patch};await dbSet('settings','main',s)}
const sxDigits=p=>{let d=String(p||'').replace(/\D/g,'');if(d.length===9&&d[0]==='5')d='995'+d;return d};
const sxPhoneFmt=p=>{const d=sxDigits(p);return d.length===12&&d.startsWith('995')?`+995 ${d.slice(3,6)} ${d.slice(6,8)} ${d.slice(8,10)} ${d.slice(10)}`:(p||'')};
function sxFill(t,ctx){return String(t||'').replace(/\{([^{}]+)\}/g,(m,k)=>ctx[k]!=null?String(ctx[k]):'').replace(/[ \t]{2,}/g,' ').replace(/\s+([.,;:])/g,'$1').trim()}
const sxSeg=t=>{const n=[...t].length;const uni=/[^\x00-\x7F]/.test(t);const one=uni?70:160,many=uni?67:153;return {n,parts:n<=one?1:Math.ceil(n/many)}};
const sxHash=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))|0;return (h>>>0).toString(36)};
const sxMonth=m=>{const [y,mm]=String(m||'').split('-');return mm?`${MONTHS[+mm-1]} ${y}`:m};
function sxBase(e){const c=smsCfg();return {კომპანია:coName(),თანამშრომელი:e?empName(e):'',სახელი:e?e.firstName||empName(e):'',ობიექტი:e?unitName(e.unitId):'',თანამდებობა:e?((byId('positions',e.positionId)||{}).name||''):'',თარიღი:fmt(todayISO()),დრო:new Date().toTimeString().slice(0,5),ბმული:c.link,პასუხისმგებელი:S.emp?empName(S.emp):''}}
function sxRecipients(rule,subj){const out=[];const e=subj.emp;const add=(id,role)=>{const p=empOf(id);if(p)out.push({id,name:empName(p),phone:p.phone||'',role})};
  for(const r of rule.to){if(r==='emp'&&e)add(e.id,'emp');
    if(r==='mgr'){const ids=subj.mgrs&&subj.mgrs.length?subj.mgrs:(e&&e.managerId?[e.managerId]:col.users.filter(u=>u.role==='admin').map(u=>u.employeeId));ids.forEach(id=>add(id,'mgr'))}
    if(r==='col')(subj.cols||[]).forEach(id=>add(id,'col'));
    if(r==='hr')smsCfg().hr.forEach(id=>add(id,'hr'));
    if(r==='admin')col.users.filter(u=>u.role==='admin').forEach(u=>add(u.employeeId,'admin'))}
  String(rule.nums||'').split(/[,;\n]+/).map(x=>x.trim()).filter(x=>sxDigits(x).length>=9).forEach(p=>out.push({id:null,name:'მითითებული ნომერი',phone:p,role:'num'}));
  const seen=new Set();return out.filter(x=>{const k=x.phone?sxDigits(x.phone):'id:'+x.id;if(seen.has(k))return false;seen.add(k);return true})}
S._sxKeys=S._sxKeys||new Set();
/* emit an event: fill text, resolve recipients, deduplicate, deliver, log */
async function smsEmit(ev,key,ctx,subj,gk){if(S._smsMute||S._imp)return;const c=smsCfg();if(!c.on)return;const rule=smsRule(ev);if(!rule.on)return;const d=SX_DEF[ev];
  const full={...sxBase(subj.emp),მოვლენა:d.l,...ctx};const text=sxFill(rule.text,full);
  for(const rc of sxRecipients(rule,subj)){const k=`${ev}|${rc.role==='emp'?key:(gk||key)}|${rc.phone?sxDigits(rc.phone):rc.id}`;
    if(S._sxKeys.has(k)||col.sms.some(x=>x.key===k))continue;S._sxKeys.add(k);
    const rec={key:k,ev,evL:d.l,employeeId:rc.id,name:rc.name,role:rc.role,phone:rc.phone,text,at:new Date().toISOString(),status:'retry',tries:0,subjId:subj.emp?subj.emp.id:null,by:S.emp?S.emp.id:null};
    try{await smsDeliver(uid(),rec);}
    catch(error){
      // No external delivery was attempted in these modes. A retry can safely reconstruct the missing log.
      if(hrSimulatedWorkspace()||c.test||!settings().smsUrl)S._sxKeys.delete(k);
      throw error;
    }
  }
}
async function smsDeliver(id,rec){const s=settings(),c=smsCfg();
  const simulated=hrSimulatedWorkspace()||c.test||rec.simulated===true||rec.mode==='test';rec={...rec,tries:(rec.tries||0)+1,lastAt:new Date().toISOString(),err:''};const d=sxDigits(rec.phone);
  if(simulated){rec.mode='test';rec.simulated=true;delete rec.sentAt;delete rec.resp;}
  if(!rec.phone){rec.status='failed';rec.err='მიმღების პროფილში ტელეფონის ნომერი არ არის'}
  else if(d.length<9){rec.status='failed';rec.err='ტელეფონის ნომერი არასწორია: '+rec.phone}
  else if(simulated){rec.status='simulated'}
  else if(s.smsUrl){try{const body=(s.smsBody||'{"to":"{ნომერი}","text":"{ტექსტი}","from":"{გამგზავნი}"}').replace('{ნომერი}',d).replace('{ტექსტი}',rec.text.replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\n/g,'\\n')).replace('{გამგზავნი}',s.smsSender||'');
      const r=await fetch(s.smsUrl,{method:'POST',headers:{'Content-Type':'application/json',...(s.smsKey?{'Authorization':'Bearer '+s.smsKey}:{})},body});rec.resp=(await r.text()).slice(0,200);
      if(r.ok){rec.status='sent';rec.mode='api'}else{rec.status='failed';rec.err='პროვაიდერმა დააბრუნა შეცდომა '+r.status}}
    catch(err){rec.status='failed';rec.err='პროვაიდერთან კავშირი ვერ დამყარდა: '+(err.message||'ქსელი')}}
  else{rec.status='failed';rec.err='SMS პროვაიდერი არ არის მიბმული (SMS მართვა → პარამეტრები)'}
  if(rec.status==='sent')rec.sentAt=new Date().toISOString();
  await dbSet('sms',id,rec);return rec}
const sxStatus=x=>x.status==='simulated'||(x.mode==='test'&&x.status==='sent')?'simulated':
  ['sent','failed','retry'].includes(x.status)?x.status:x.status==='გაგზავნილი'?'sent':'failed';
const smsNeedsRetry=x=>['failed','retry'].includes(sxStatus(x));
function smsOutcome(rec){
  const status=sxStatus(rec);
  if(status==='simulated')return 'SMS შენახულია მხოლოდ ჟურნალში. ნომერზე არ გაგზავნილა.';
  return status==='sent'?'გაიგზავნა':'ვერ გაიგზავნა: '+(rec.err||rec.status);
}
async function smsResend(id){
  const row=byId('sms',id);if(!row||!smsNeedsRetry(row))return;
  const phone=empOf(row.employeeId)?.phone||row.phone;
  const result=await smsDeliver(id,{...row,phone});
  await audit('sms.resend',(row.name||'')+' '+(phone||''));toast(smsOutcome(result));
}
async function smsResendAll(){
  const rows=col.sms.filter(smsNeedsRetry);if(!rows.length)return;
  let sent=0,simulated=0;
  for(const row of rows){
    const result=await smsDeliver(row.id,{...row,phone:empOf(row.employeeId)?.phone||row.phone});
    if(sxStatus(result)==='sent')sent++;else if(sxStatus(result)==='simulated')simulated++;
  }
  toast('გაიგზავნა '+sent+' / '+rows.length+(simulated?' · მხოლოდ ჟურნალში '+simulated:''));
}
/* ---------- hooks: after a successful save ---------- */
const SX_COLS=new Set(['employees','shifts','attendance','applications','swaps','gendocs','documents','payroll','hrmsgs']);
{const _ds=dbSet;dbSet=async function(c,id,data){const old=SX_COLS.has(c)?(x=>x?JSON.parse(JSON.stringify(x)):null)(byId(c,id)):null;const r=await _ds(c,id,data);
  if(SX_COLS.has(c)&&!S._smsMute&&!S._imp){const now=byId(c,id)||{...data,id};smsOnSave(c,id,old,now).catch(e=>console.warn('sms',e))}return r}}
{const _dd=dbDel;dbDel=async function(c,id){const old=c==='shifts'?byId(c,id):null;const r=await _dd(c,id);if(old&&!S._smsMute&&!S._imp)sxShift(old.employeeId,old.date,old.scheduleId,null);return r}}
/* the old "send every notification as SMS" path is replaced by the rules above */
{const _ss=sendSms;sendSms=async function(eid,text,src){if(src==='auto'||src==='swap')return null;return _ss(eid,text,src)}}
const sxSch=sid=>{if(!sid)return 'დასვენება';const sc=byId('schedules',sid);return sc?(/\d:\d/.test(sc.name||'')?sc.name:`${sc.name||'ცვლა'}${sc.start?' '+sc.start+'–'+(sc.end||''):''}`):'ცვლა'};
function sxEmpVal(f,v){if(v==null||v==='')return '—';if(f==='unitId')return unitName(v);if(f==='positionId')return (byId('positions',v)||{}).name||v;if(f==='managerId')return empName(empOf(v));if(/Date|contractEnd/.test(f))return fmt(v);if(f==='contractType')return v==='open'?'უვადო':v==='fixed'?'ვადიანი':v;return String(v)}
async function smsOnSave(c,id,o,n){
  if(c==='employees'){if(!o)return smsEmit('emp.created','new|'+id,{},{emp:n});
    if(n.status==='terminated'&&o.status!=='terminated')return smsEmit('emp.terminated','term|'+id,{თარიღი:fmt(n.terminatedAt||todayISO()),მიზეზი:n.termReason||''},{emp:n});
    const ch=Object.keys(SX_EMPF).filter(f=>JSON.stringify(o[f]??'')!==JSON.stringify(n[f]??''));if(!ch.length)return;
    const sec=ch.some(f=>SX_SECRET.has(f));const show=f=>SX_SECRET.has(f)?['***','***']:[sxEmpVal(f,o[f]),sxEmpVal(f,n[f])];
    const det=ch.map(f=>{const [a,b]=show(f);return SX_SECRET.has(f)?`${SX_EMPF[f]} (დეტალები პროგრამაში)`:`${SX_EMPF[f]}: ${a} → ${b}`}).join('; ');
    return smsEmit('emp.updated','upd|'+id+'|'+sxHash(JSON.stringify(ch.map(f=>[f,n[f]]))),{ველი:ch.map(f=>SX_EMPF[f]).join(', '),ძველი:ch.map(f=>show(f)[0]).join(', '),ახალი:ch.map(f=>show(f)[1]).join(', '),დეტალები:det},{emp:n})}
  if(c==='shifts'){if((o&&o.scheduleId)!==(n&&n.scheduleId)||!o)sxShift(n.employeeId,n.date,o?o.scheduleId:null,n.scheduleId);return}
  if(c==='attendance'){const e=empOf(n.employeeId);if(!e)return;
    if((!o||!o.in)&&n.in){await smsEmit('att.in','in|'+id,{დრო:hhmm(n.in),თარიღი:fmt(n.date)},{emp:e});const lm=lateMin(n);const sc=todayShift(n.employeeId,n.date);if(sc&&lm>smsCfg().lateMin)await smsEmit('att.late','late|'+id,{დრო:hhmm(n.in),თარიღი:fmt(n.date),დეტალები:`${lm} წუთით (მოვიდა ${hhmm(n.in)}, ცვლა ${sc.start})`},{emp:e})}
    if(o&&!o.out&&n.out)await smsEmit('att.out','out|'+id,{დრო:hhmm(n.out),თარიღი:fmt(n.date)},{emp:e});return}
  if(c==='applications'){const e=empOf(n.employeeId);if(!e||!APP_TYPES[n.type])return;const ctx={ტიპი:APP_TYPES[n.type].l,პერიოდი:appWhen(n),სტატუსი:(STATUS[n.status]||[n.status])[0],თარიღი:fmt(n.from),მიზეზი:n.reason||'—'};const subj={emp:e,mgrs:appApprovers(n),cols:n.coverage?n.coverage.required:[]};
    if(!o&&n.status==='pending')return smsEmit('app.created','new|'+id,ctx,subj);
    if(o&&o.status!==n.status&&(n.status==='approved'||n.status==='rejected'))return smsEmit('app.'+n.status,n.status+'|'+id+'|'+(n.decidedAt||''),{...ctx,პასუხისმგებელი:empName(empOf(n.decidedBy)||S.emp),მიზეზი:n.comment||'—'},subj);return}
  if(c==='swaps'){const e=empOf(n.fromId);if(!e)return;const ctx={ტიპი:'ცვლის გაცვლა',პერიოდი:fmt(n.dateA)+(n.dateB&&n.dateB!==n.dateA?' / '+fmt(n.dateB):''),სტატუსი:(SWAP_ST[n.status]||[n.status])[0],თარიღი:fmt(n.dateA)};const subj={emp:e,cols:[n.toId]};
    if(!o)return smsEmit('swap.request','new|'+id,ctx,subj);
    if(o.status!==n.status&&['approved','rejected','declined','cancelled'].includes(n.status))return smsEmit('swap.decided',n.status+'|'+id,ctx,subj);return}
  if(c==='gendocs'){const e=empOf(n.employeeId);if(!e||!o||o.status===n.status)return;const ctx={დოკუმენტი:n.title};
    if(n.status==='sent')return smsEmit('doc.request','req|'+id,ctx,{emp:e});if(n.status==='signed')return smsEmit('doc.signed','sig|'+id,ctx,{emp:e});return}
  if(c==='documents'){if(o)return;for(const e of activeEmps().filter(e=>!n.unitId||e.unitId===n.unitId))await smsEmit('doc.upload','up|'+id,{დოკუმენტი:n.title},{emp:e},'up|'+id);return}
  if(c==='payroll'){if(n.status!=='approved'||(o&&o.status==='approved'))return;for(const eid of Object.keys(n.rows||{})){const e=empOf(eid);if(e)await smsEmit('pay.calc','pay|'+n.month+'|'+eid+'|'+(n.approvedAt||''),{თვე:sxMonth(n.month)},{emp:e},'pay|'+n.month)}return}
  if(c==='hrmsgs'){const e=empOf(n.employeeId);if(!e)return;const ctx={ტექსტი:n.text,ვადა:n.due?fmt(n.due):'—',ტიპი:HR_KIND[n.kind]||n.kind,სტატუსი:HR_ST[n.status]||n.status};
    if(!o)return smsEmit('hr.'+n.kind,'new|'+id,ctx,{emp:e},'b|'+(n.batch||id));
    if(o.status!==n.status)return smsEmit('hr.status',n.status+'|'+id,ctx,{emp:e,mgrs:[n.by].filter(Boolean)})}}
/* schedule changes are collected and sent as one message per employee */
S._sxSh=S._sxSh||new Map();
function sxShift(emp,d,from,to){if(S._smsMute||S._imp||!emp||!d||d<todayISO())return;const L=S._sxSh.get(emp)||[];const x=L.find(y=>y.d===d);if(x)x.to=to;else L.push({d,from,to});S._sxSh.set(emp,L);clearTimeout(S._sxShT);S._sxShT=setTimeout(sxShiftFlush,1500)}
async function sxShiftFlush(){const all=[...S._sxSh.entries()];S._sxSh.clear();
  for(const [emp,L0] of all){const L=L0.filter(x=>(x.from||null)!==(x.to||null)).sort((a,b)=>a.d.localeCompare(b.d));const e=empOf(emp);if(!L.length||!e)continue;const created=L.every(x=>!x.from);
    const det=L.slice(0,4).map(x=>`${fmt(x.d).slice(0,5)} ${created?sxSch(x.to):sxSch(x.from)+' → '+sxSch(x.to)}`).join('; ')+(L.length>4?` და კიდევ ${L.length-4} დღე`:'');
    await smsEmit(created?'sched.created':'sched.changed','sch|'+emp+'|'+sxHash(JSON.stringify(L)),{პერიოდი:`${fmt(L[0].d)} – ${fmt(L[L.length-1].d)}`,დეტალები:det,ძველი:L.map(x=>sxSch(x.from)).join(', '),ახალი:L.map(x=>sxSch(x.to)).join(', '),თარიღი:fmt(L[0].d)},{emp:e})}}
/* timed checks: reminders, absences, contract expiry (run in admin / manager sessions, deduplicated through the shared log) */
async function smsTick(){if(!S.emp||!isMgr()||S._sxBusy)return;const c=smsCfg();if(!c.on)return;S._sxBusy=true;try{const td=todayISO(),now=new Date(),hm=tbTimeFormat.format(now);
  if(smsRule('shift.remind').on&&hm>=c.remindAt){const tm=addDays(td,1);for(const sh of col.shifts.filter(s=>s.date===tm)){const e=empOf(sh.employeeId),sc=byId('schedules',sh.scheduleId);if(e&&sc&&e.status==='active')await smsEmit('shift.remind','rem|'+e.id+'|'+tm,{თარიღი:`ხვალ, ${fmt(tm)}`,დრო:`${sc.start}–${sc.end||''}`},{emp:e})}}
  if(smsRule('att.absent').on){for(const sh of col.shifts.filter(s=>s.date===td)){const e=empOf(sh.employeeId),sc=byId('schedules',sh.scheduleId);if(!e||!sc||!sc.start||e.status!=='active')continue;const st=new Date(td+'T'+sc.start+':00+04:00');
      if(now-st<c.absentAfter*60000||st.toISOString()<c.since)continue;if(col.attendance.some(a=>a.employeeId===e.id&&a.date===td))continue;if(typeof onLeave==='function'&&onLeave(e.id,td))continue;
      await smsEmit('att.absent','abs|'+e.id+'|'+td,{თარიღი:fmt(td),დრო:sc.start},{emp:e})}}
  if(smsRule('doc.expiry').on){const lim=addDays(td,c.expiryDays);for(const e of activeEmps().filter(e=>e.contractEnd&&e.contractEnd>=td&&e.contractEnd<=lim))await smsEmit('doc.expiry','exp|'+e.id+'|'+e.contractEnd,{ვადა:fmt(e.contractEnd)},{emp:e})}
}finally{S._sxBusy=false}}
setInterval(()=>smsTick().catch(()=>{}),60000);setTimeout(()=>smsTick().catch(()=>{}),8000);

/* ---------- HR messages: announcement / task / warning ---------- */
async function hrSend(){
  const actor=S.emp?.id,account=S.me?.id,kind=S._hrKind||'announce',to=val('hr1');
  const text=(val('hr3')||'').trim(),due=kind==='task'?(val('hr4')||''):'';
  const guard=()=>!!actor&&S.emp?.id===actor&&S.me?.id===account&&S.workspace==='admin'&&isAdmin()&&!S.readOnly&&!S.viewAs;
  if(!guard()||S._hrSending)return;
  if(!text){toast('დაწერე ტექსტი');return;}
  if(!['announce','task','warning'].includes(kind)||!(to==='all'||to.startsWith('u:')||to.startsWith('e:')))return;
  const key=JSON.stringify([actor,kind,to,text,due]);
  if(S._hrSendReceipt?.key!==key)S._hrSendReceipt={key,id:uid()};
  const batch=S._hrSendReceipt.id,at=new Date().toISOString();
  S._hrSending=true;
  try{
    const outcome=await commitHRWorkspace(['hrmsgs','notifications','audit'],db=>{
      const previous=db.hrmsgs.filter(m=>m.by===actor&&m.batch===batch);
      if(previous.length)return {count:previous.length,added:[]};
      const recipients=db.employees.filter(e=>e.status==='active'&&(to==='all'||
        to==='u:'+e.unitId||to==='e:'+e.id));
      const added=[];
      if(!recipients.length)return {count:0,added};
      for(const employee of recipients){
        const message={id:uid(),kind,employeeId:employee.id,text,due,status:'sent',by:actor,at,batch};
        db.hrmsgs.push(message);added.push(message);
        db.notifications.push({id:uid(),employeeId:employee.id,at,read:false,hrId:message.id,
          type:kind==='warning'?'bad':kind==='task'?'warn':'info',text:HR_KIND[kind]+': '+text+(due?' · ვადა '+fmt(due):'')});
      }
      db.audit.push({id:uid(),by:actor,byName:empName(S.emp),at,action:'hr.'+kind,detail:recipients.length+' ადრესატი: '+text.slice(0,60)});
      return {count:recipients.length,added};
    },guard);
    if(!guard())return;
    if(!outcome.count){toast('მიმღები არ არის');return;}
    S._hrSendReceipt=null;S.tab.smsx='log';render();
    toast('შიდა შეტყობინება შეინახა '+outcome.count+' მიმღებისთვის');
    // Preserve per-event SMS settings after the in-app commit, matching the dbSet hook.
    if(!S._smsMute&&!S._imp)for(const message of outcome.added)
      smsOnSave('hrmsgs',message.id,null,message).catch(err=>console.warn('sms',err));
  }catch{if(guard())toast('შიდა შეტყობინება ვერ შეინახა. ხელახლა სცადეთ.');}
  finally{S._hrSending=false;}
}
async function hrSetStatus(id,st){
  const actor=S.emp?.id,account=S.me?.id,workspace=S.workspace;
  const guard=()=>!!actor&&S.me?.id===account&&S.emp?.id===actor&&S.workspace===workspace&&!S.readOnly&&!S.viewAs;
  if(!guard())return;
  try{
    const change=await commitHRWorkspace(['hrmsgs','notifications'],db=>{
      const message=db.hrmsgs.find(m=>m.id===id);
      if(!message||message.employeeId!==actor||message.status===st||
         !(message.kind==='task'&&st==='done'||message.kind==='warning'&&st==='seen'))return null;
      const old={...message},at=new Date().toISOString();
      message.status=st;message[st+'At']=at;
      if(message.by)db.notifications.push({id:uid(),employeeId:message.by,
        text:empName(S.emp)+': „'+message.text.slice(0,60)+'“ — '+HR_ST[st],type:'ok',at,read:false,space:'manage'});
      return {old,message};
    },guard,[['hrmsgs',id]]);
    if(!change||!guard())return;
    toast(HR_ST[st]);
    if(!S._smsMute&&!S._imp)smsOnSave('hrmsgs',id,change.old,change.message).catch(err=>console.warn('sms',err));
  }catch{if(guard())toast('სტატუსი ვერ შეინახა. ხელახლა სცადეთ.');}
}
/* notifications board: HR messages */
{const _st=ngStatus;ngStatus=function(n){if(n.hrId){const m=byId('hrmsgs',n.hrId);if(m&&m.kind!=='announce')return (m.kind==='task'?m.status==='done':m.status!=='sent')?'approved':'pending'}return _st(n)}}
{const _nd=ngNeed;ngNeed=function(g){const n=g.last;if(n.hrId){const m=byId('hrmsgs',n.hrId);return !!m&&m.employeeId===S.emp.id&&m.kind!=='announce'&&(m.kind==='task'?m.status!=='done':m.status==='sent')}return _nd(g)}}
{const _c=ngCard;ngCard=function(g){const n=g.last;const m=n.hrId?byId('hrmsgs',n.hrId):null;let h=_c(g);if(!m)return h;
  const t=m.kind==='warning'?'bad':m.kind==='task'?'warn':'info';h=h.replace(/<strong>(ყურადღება|დადასტურება|უარი|ინფორმაცია)<\/strong>/,`<strong>${HR_KIND[m.kind]}</strong>`).replace(/<span class="nt-ic (ok|bad|warn|info)">/,`<span class="nt-ic ${t}">`);
  const R=`event.stopPropagation();ngRead('${g.k}');`;const mine=m.employeeId===S.emp.id;
  const b=mine&&m.kind==='task'&&m.status!=='done'?`<button class="btn sm primary" onclick="${R}hrSetStatus('${m.id}','done')">✓ შესრულებულია</button>`:mine&&m.kind==='warning'&&m.status==='sent'?`<button class="btn sm primary" onclick="${R}hrSetStatus('${m.id}','seen')">✓ გავეცანი</button>`:'';
  const chip=m.kind!=='announce'?`<span class="sx-hst ${m.status}">${HR_ST[m.status]}</span>`:'';
  return h.replace('<div class="ng-f">',`<div class="ng-f">${chip}`).replace(/<\/div>\s*$/,b?`<div class="ng-a">${b}</div></div>`:'</div>')}}

/* ---------- admin UI ---------- */
const SX_IC={on:I('<path d="M5 12l5 5L20 7"/>'),msg:I('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),bad:I('<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5h.01"/>'),phone:I('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>'),retry:I('<path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 21v-5h5"/>'),edit:I('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>'),test:I('<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>')};
const sxSw=(on,click,lab)=>`<button type="button" class="sx-sw ${on?'on':''}" role="switch" aria-checked="${on}" aria-label="${esc(lab||'')}" onclick="event.stopPropagation();${click}"><span></span></button>`;
function smsView(){if(!isAdmin())return '<div class="card empty">წვდომა მხოლოდ ადმინისტრატორს აქვს</div>';const c=smsCfg(),s=settings();const t=S.tab.smsx||'events';
  const td=todayISO();const L=col.sms;const sent=L.filter(x=>sxStatus(x)==='sent'&&x.at&&new Date(x.at).toDateString()===new Date().toDateString()).length,bad=L.filter(smsNeedsRetry).length,nop=activeEmps().filter(e=>sxDigits(e.phone).length<9).length;const onN=SX_EV.filter(r=>smsRule(r[0]).on).length;
  const head=`<div class="sx-head card"><div class="sx-main"><span class="sx-big ${c.on?'on':''}">${SX_IC.msg}</span><div style="flex:1;min-width:0"><strong>SMS მოდული ${c.on?'ჩართულია':'გამორთულია'}</strong><div class="small muted">${hrSimulatedWorkspace()||c.test?'SMS ინახება მხოლოდ ჟურნალში':s.smsUrl?'პროვაიდერი: '+esc((s.smsUrl.match(/\/\/([^/]+)/)||[,s.smsUrl])[1]):'პროვაიდერი არ არის მიბმული'}</div></div>${sxSw(c.on,`smsSaveCfg({on:${!c.on},since:new Date().toISOString()})`,'SMS მოდული')}</div>
    <div class="sx-stats"><button class="sx-st" onclick="S.tab.smsx='events';render()"><b class="num">${onN}/${SX_EV.length}</b><span>ჩართული მოვლენა</span></button><button class="sx-st ok" onclick="S.tab.smsx='log';S._sxF='sent';render()"><b class="num">${sent}</b><span>დღეს გაგზავნილი</span></button><button class="sx-st bad" onclick="S.tab.smsx='log';S._sxF='failed';render()"><b class="num">${bad}</b><span>წარუმატებელი</span></button><button class="sx-st warn" onclick="S.tab.smsx='phones';S._sxPf='missing';render()"><b class="num">${nop}</b><span>ნომრის გარეშე</span></button></div></div>`;
  const tabs=`<div class="tabs sx-tabs">${[['events','მოვლენები და ტექსტები'],['log','ჟურნალი'],['send','HR გზავნილი'],['phones','მიმღებები და ნომრები'],['cfg','პარამეტრები']].map(x=>`<button class="${t===x[0]?'active':''}" onclick="S.tab.smsx='${x[0]}';render()">${x[1]}</button>`).join('')}</div>`;
  let body='';
  if(t==='events')body=SX_GROUPS.map(([g,gl,ic])=>`<div class="sx-grp"><div class="sx-gh"><span class="sx-gi">${ICONS[ic]||''}</span>${gl}</div>${SX_EV.filter(r=>r[1]===g).map(r=>{const k=r[0],R=smsRule(k);return `<div class="sx-ev ${R.on?'':'off'}" onclick="sxEdit('${k}')"><div class="sx-eb"><div class="sx-et"><strong>${esc(SX_DEF[k].l)}</strong></div><div class="sx-rc">${R.to.map(x=>`<span class="sx-chip">${SX_ROLES[x]}</span>`).join('')}${R.nums?`<span class="sx-chip">+ ნომრები</span>`:''}</div><div class="sx-tx">${esc(R.text)}</div></div><button class="btn sm sx-ed" onclick="event.stopPropagation();sxEdit('${k}')">${SX_IC.edit}<span>შეცვლა</span></button>${sxSw(R.on,`sxToggle('${k}')`,SX_DEF[k].l)}</div>`}).join('')}</div>`).join('');
  if(t==='log'){const f=S._sxF||'all',fe=S._sxE||'';const q=(S._sxQ||'').toLowerCase();let list=L.slice().sort((a,b)=>(b.at||'').localeCompare(a.at||''));const cnt=k=>L.filter(x=>k==='all'||sxStatus(x)===k).length;
    list=list.filter(x=>(f==='all'||sxStatus(x)===f)&&(!fe||x.ev===fe)&&(!q||((x.name||'')+' '+(x.phone||'')+' '+(x.text||'')).toLowerCase().includes(q)));const nb=L.filter(smsNeedsRetry).length;
    body=`<div class="sx-lbar"><div class="tabs">${[['all','ყველა'],['sent','გაგზავნილი'],['simulated','მხოლოდ ჟურნალში'],['failed','წარუმატებელი'],['retry','ხელახლა გასაგზავნი']].map(([k,l])=>`<button class="${f===k?'active':''}" onclick="S._sxF='${k}';render()">${l} (${cnt(k)})</button>`).join('')}</div>
      <div class="sx-lf">${sel('sxe',[['','ყველა მოვლენა'],...SX_EV.map(r=>[r[0],r[2]])],fe,'onchange="S._sxE=this.value;render()"')}<input id="sxq" placeholder="ძიება: სახელი, ნომერი, ტექსტი" value="${esc(S._sxQ||'')}" onchange="S._sxQ=this.value;render()">${nb?`<button class="btn primary" onclick="smsResendAll()">${SX_IC.retry}<span>ყველა წარუმატებლის ხელახლა გაგზავნა (${nb})</span></button>`:''}</div></div>
      <div class="sx-log">${list.slice(0,200).map(x=>{const st=sxStatus(x);const [sl,sc]=SX_ST[st];return `<div class="sx-li ${sc}" onclick="sxLog('${x.id}')"><span class="sx-lic ${sc}">${st==='sent'?SX_IC.on:st==='simulated'?SX_IC.test:st==='retry'?SX_IC.retry:SX_IC.bad}</span><div class="sx-lb"><div class="sx-lt"><strong>${esc(x.evL||x.src||'SMS')}</strong><span class="num muted">${(x.at?fmt(tbDay(x.at))+' · '+hhmm(x.at):'')}</span></div><div class="sx-lw">${esc(x.name||empName(empOf(x.employeeId))||'—')} · <span class="num">${esc(sxPhoneFmt(x.phone)||'ნომერი არ არის')}</span></div><div class="sx-lx">${esc(x.text||'')}</div>${smsNeedsRetry(x)?`<div class="sx-le">⚠ ${esc(x.err||x.status||'')}</div>`:x.mode==='test'?'<div class="sx-lm">ნომერზე არ გაგზავნილა</div>':''}</div><div class="sx-la"><span class="pill ${sc}">${sl}</span>${smsNeedsRetry(x)?`<button class="btn sm" onclick="event.stopPropagation();smsResend('${x.id}')">${SX_IC.retry}<span>ხელახლა</span></button>`:''}</div></div>`}).join('')||'<div class="card empty">ჩანაწერი არ არის</div>'}</div>${list.length>200?`<p class="small muted">ნაჩვენებია 200 / ${list.length}</p>`:''}`}
  if(t==='send'){const k=S._hrKind||'announce';body=`<div class="card sx-send"><div class="sw-l">გზავნილის ტიპი</div><div class="sx-kinds">${Object.entries(HR_KIND).map(([x,l])=>`<button type="button" class="sx-kind ${k===x?'on':''} ${x}" onclick="S._hrKind='${x}';render()">${l}</button>`).join('')}</div>
    <div class="form" style="margin-top:14px">${field('ვის',sel('hr1',[['all','ყველა თანამშრომელს'],...col.units.filter(u=>u.type!=='org').map(u=>['u:'+u.id,u.name]),...activeEmps().map(e=>['e:'+e.id,empName(e)])]),'full')}${field('ტექსტი',`<textarea id="hr3" rows="3" placeholder="მაგ.: ხვალ 10:00-ზე საერთო შეხვედრაა"></textarea>`,'full')}${k==='task'?field('ვადა',inp('hr4',addDays(todayISO(),3),'date')):''}</div>
    <p class="small muted">გზავნილი შეტყობინებებში მივა; SMS გაიგზავნება წესით „${SX_DEF['hr.'+k].l}“ (${smsRule('hr.'+k).on?'ჩართულია':'გამორთულია'}). ${k!=='announce'?'თანამშრომელი მონიშნავს „'+(k==='task'?'შესრულებულია':'გავეცანი')+'“ — სტატუსის ცვლილებაზე SMS მიდის წესით „სტატუსი“.':''}</p>
    <div class="row" style="margin-top:12px"><button class="btn primary" onclick="hrSend()">${SX_IC.test}<span>გაგზავნა</span></button></div></div>
    ${col.hrmsgs.length?`<h3 style="margin:18px 0 8px">ბოლო გზავნილები</h3>`+table(['თარიღი','ტიპი','თანამშრომელი','ტექსტი','სტატუსი'],col.hrmsgs.slice().sort((a,b)=>b.at.localeCompare(a.at)).slice(0,50).map(m=>`<tr><td class="num">${(fmt(tbDay(m.at))+' · '+hhmm(m.at))}</td><td>${HR_KIND[m.kind]}</td><td>${esc(empName(empOf(m.employeeId)))}</td><td>${esc(m.text)}</td><td><span class="sx-hst ${m.status}">${m.kind==='announce'?'გაგზავნილია':HR_ST[m.status]}</span></td></tr>`)):''}`}
  if(t==='phones'){const pf=S._sxPf||'missing';const q=(S._sxPq||'').toLowerCase();const list=activeEmps().filter(e=>(pf==='all'||sxDigits(e.phone).length<9)&&(!q||empName(e).toLowerCase().includes(q)||unitName(e.unitId).toLowerCase().includes(q))).sort((a,b)=>unitName(a.unitId).localeCompare(unitName(b.unitId))||empName(a).localeCompare(empName(b)));
    body=`<div class="card sx-roles"><h3>როლები</h3><div class="sx-rl"><div><strong>თანამშრომელი</strong><span>ვისაც ეხება მოვლენა — მისი პროფილის ნომერი</span></div><div><strong>მენეჯერი</strong><span>თანამშრომლის ხელმძღვანელი (პროფილში მითითებული) ან განაცხადის დამდასტურებელი</span></div><div><strong>კოლეგა</strong><span>ობიექტის კოლეგები ჩანაცვლებისას / ცვლის გაცვლის მეორე მხარე</span></div><div><strong>HR</strong><span>${c.hr.length?c.hr.map(id=>esc(empName(empOf(id)))).join(', '):'ჯერ არ არის არჩეული — იხ. პარამეტრები'}</span></div><div><strong>ადმინისტრატორი</strong><span>${col.users.filter(u=>u.role==='admin').map(u=>esc(empName(empOf(u.employeeId)))).join(', ')}</span></div><div><strong>მითითებული ნომერი</strong><span>თითოეულ მოვლენაზე ცალკე ჩაწერილი ნომრები</span></div></div></div>
      <div class="sx-lbar"><div class="tabs">${[['missing','ნომრის გარეშე ('+activeEmps().filter(e=>sxDigits(e.phone).length<9).length+')'],['all','ყველა']].map(([k,l])=>`<button class="${pf===k?'active':''}" onclick="S._sxPf='${k}';render()">${l}</button>`).join('')}</div><div class="sx-lf"><input placeholder="ძიება: სახელი, ობიექტი" value="${esc(S._sxPq||'')}" onchange="S._sxPq=this.value;render()"></div></div>
      <div class="sx-ph">${list.map(e=>`<div class="sx-pr"><span class="sx-lic ${sxDigits(e.phone).length<9?'bad':'ok'}">${SX_IC.phone}</span><div class="sx-lb"><strong>${esc(empName(e))}</strong><div class="small muted">${esc(unitName(e.unitId))}</div></div><input type="tel" inputmode="tel" placeholder="5XX XX XX XX" value="${esc(e.phone||'')}" onchange="sxPhone('${e.id}',this.value)"></div>`).join('')||'<div class="card empty">ყველა თანამშრომელს აქვს ნომერი</div>'}</div>`}
  if(t==='cfg'){body=`<div class="grid c2"><div class="card"><h3>მუშაობის რეჟიმი</h3>
      <div class="sx-opt"><div><strong>მხოლოდ ჟურნალში შენახვა</strong><div class="small muted">ნომერზე გაგზავნა გამორთულია.</div></div>${sxSw(c.test,`smsSaveCfg({test:${!c.test}})`,'მხოლოდ ჟურნალში შენახვა')}</div>
      <div class="form" style="margin-top:12px">${field('დაცული ბმული (SMS-ში)',inp('sx1',c.link),'full')}${field('ცვლის შეხსენების დრო (წინა დღეს)',inp('sx2',c.remindAt,'time'))}${field('გამოუცხადებლობა — ცვლის დაწყებიდან (წთ)',inp('sx3',c.absentAfter,'number','min="5"'))}${field('დაგვიანება — ზღვარი (წთ)',inp('sx4',c.lateMin,'number','min="0"'))}${field('ხელშეკრულების ვადა — დღით ადრე',inp('sx5',c.expiryDays,'number','min="1"'))}</div>
      <h3 style="margin-top:16px">HR პასუხისმგებლები</h3><div class="sx-rc" style="margin:6px 0 10px">${c.hr.map(id=>`<span class="sx-chip">${esc(empName(empOf(id)))} <button class="sx-cx" onclick="sxHr('${id}',false)" aria-label="მოშორება">×</button></span>`).join('')||'<span class="small muted">არ არის არჩეული</span>'}</div>
      <div class="row">${sel('sx6',[['','+ დაამატე HR'],...activeEmps().filter(e=>!c.hr.includes(e.id)).map(e=>[e.id,empName(e)+' · '+unitName(e.unitId)])],'','onchange="if(this.value)sxHr(this.value,true)"')}</div>
      <div class="row" style="margin-top:14px"><button class="btn primary" onclick="sxSaveCfg()">შენახვა</button></div></div>
    <div class="card"><h3>SMS პროვაიდერი</h3><p class="small muted">ნებისმიერი HTTP API (smsoffice.ge, Magti, Silknet, Twilio…). სისტემა აგზავნის POST-ს JSON ტანით; {ნომერი} {ტექსტი} {გამგზავნი} ავტომატურად ჩაისმება.</p><div class="form">${field('API მისამართი (URL)',inp('sm1',s.smsUrl||'','url','placeholder="https://…"'),'full')}${field('API გასაღები',inp('sm2',s.smsKey||'','password'))}${field('გამგზავნის სახელი',inp('sm3',s.smsSender||'GIFTOY'))}${field('მოთხოვნის ტანი (JSON)',`<textarea id="sm4" rows="3">${esc(s.smsBody||'{"to":"{ნომერი}","text":"{ტექსტი}","from":"{გამგზავნი}"}')}</textarea>`,'full')}</div>
      <div class="row" style="margin-top:12px"><button class="btn primary" onclick="sxSaveApi()">შენახვა</button></div></div></div>`}
  return `${head}${tabs}<div class="sx-body">${body}</div>`}
EXTRA_VIEWS.sms=smsView;V3MAP.sms=()=>smsView();
async function sxToggle(k){const r=smsRule(k);const rules={...smsCfg().rules,[k]:{...(smsCfg().rules[k]||{}),on:!r.on}};await smsSaveCfg({rules});toast(SX_DEF[k].l+': '+(!r.on?'ჩართულია':'გამორთულია'))}
async function sxHr(id,add){const c=smsCfg();await smsSaveCfg({hr:add?[...new Set([...c.hr,id])]:c.hr.filter(x=>x!==id)})}
async function sxSaveCfg(){await smsSaveCfg({link:val('sx1').trim()||SX_LINK,remindAt:val('sx2')||'20:00',absentAfter:+val('sx3')||30,lateMin:+val('sx4')||0,expiryDays:+val('sx5')||14});await audit('settings.sms','SMS პარამეტრები');toast('შენახულია')}
async function sxSaveApi(){const s={...settings(),smsUrl:val('sm1').trim(),smsKey:val('sm2').trim(),smsSender:val('sm3').trim(),smsBody:val('sm4').trim()};await dbSet('settings','main',s);await audit('settings.sms','SMS API');toast('შენახულია')}
async function sxPhone(id,v){const e=empOf(id);if(!e)return;const p=v.trim();if(p&&sxDigits(p).length<9){toast('ნომერი არასწორია');return}S._smsMute=true;try{await dbSet('employees',id,{...e,phone:p})}finally{S._smsMute=false}toast('ნომერი შენახულია')}
function sxLog(id){const x=byId('sms',id);if(!x)return;const st=sxStatus(x);const [sl,sc]=SX_ST[st];
  openModal(`<div class="cvm sw"><div class="cvm-top"><span class="cvm-tt">SMS</span><button class="sw-x" onclick="closeModal()" aria-label="დახურვა">${SW_X}</button></div><div class="cvm-hd"><span class="sx-lic ${sc} lg">${st==='sent'?SX_IC.on:SX_IC.bad}</span><div><h2>${esc(x.evL||'SMS')}</h2><span class="pill ${sc}">${sl}</span></div></div>
  <div class="apm-kv"><div><span>მიმღები</span><div>${esc(x.name||'—')}${x.role&&SX_ROLES[x.role]?` <span class="small muted">(${SX_ROLES[x.role]})</span>`:''}</div></div><div><span>ნომერი</span><div class="num">${esc(sxPhoneFmt(x.phone)||'—')}</div></div><div><span>შეიქმნა</span><div class="num">${(x.at||'').slice(0,19).replace('T',' ')}</div></div><div><span>${st==='sent'?'გაიგზავნა':'ბოლო მცდელობა'}</span><div class="num">${(x.sentAt||x.lastAt||x.at||'').slice(0,19).replace('T',' ')} · ცდა ${x.tries||1}</div></div></div>
  <div class="sx-msg">${esc(x.text||'')}</div>${smsNeedsRetry(x)?`<div class="alert bad" style="margin-top:10px">⚠ ${esc(x.err||x.status)}</div>`:x.mode==='test'?'<div class="alert info" style="margin-top:10px">ნომერზე არ გაგზავნილა</div>':''}
  <div class="apm-acts">${smsNeedsRetry(x)?`<button class="btn primary" onclick="closeModal();smsResend('${id}')">↻ ხელახლა გაგზავნა</button>`:''}<button class="btn" onclick="closeModal()">დახურვა</button></div></div>`)}
/* rule editor */
function sxEdit(k){const d=SX_DEF[k],R=smsRule(k);S._sxEd={k,to:[...R.to],nums:R.nums,text:R.text,on:R.on,tp:S.emp.phone||''};sxEditOpen()}
function sxEditOpen(){const x=S._sxEd;if(!x)return;const d=SX_DEF[x.k];
  openModal(`<div class="cvm sw sx-edm"><div class="cvm-top"><span class="cvm-tt">${SX_GROUPS.find(g=>g[0]===d.g)[1]}</span><button class="sw-x" onclick="S._sxEd=null;closeModal()" aria-label="დახურვა">${SW_X}</button></div>
  <div class="sx-eh"><h2>${esc(d.l)}</h2>${sxSw(x.on,'sxE_on()',d.l)}</div>
  <div class="sw-l">ვინ მიიღებს</div><div class="sx-roles-p">${d.roles.map(r=>`<button type="button" class="sx-rp ${x.to.includes(r)?'on':''}" onclick="sxE_role('${r}')" aria-pressed="${x.to.includes(r)}">${x.to.includes(r)?'✓ ':''}${SX_ROLES[r]}</button>`).join('')}</div>
  <label class="sw-l" for="sxn">დამატებითი ნომრები <span class="muted" style="font-weight:400">(მძიმით)</span></label><input id="sxn" class="sx-in" placeholder="+995 5XX XX XX XX" value="${esc(x.nums)}" oninput="S._sxEd.nums=this.value">
  <label class="sw-l" for="sxt">შეტყობინების ტექსტი</label><textarea id="sxt" class="sw-ta" rows="4" oninput="S._sxEd.text=this.value;sxPrev()">${esc(x.text)}</textarea>
  <div class="sx-vars">${SX_VARS.map(([v,h])=>`<button type="button" class="sx-var" title="${esc(h)}" onclick="sxIns('{${v}}')">{${v}}</button>`).join('')}</div>
  ${x.k==='emp.updated'||x.k==='pay.calc'?'<div class="cvm-info">'+CV_INFO+'<span>კონფიდენციალური მონაცემები (ხელფასი, ანგარიში, პირადი ნომერი, დაბადების თარიღი) SMS-ში არ იგზავნება — მიდის მხოლოდ შეტყობინება და დაცული ბმული.</span></div>':''}
  <div class="sw-l" style="margin-top:14px">წინასწარ ნახვა</div><div class="sx-prev" id="sxp"></div>
  <div class="sx-test"><input id="sxtp" type="tel" class="sx-in" placeholder="ტელეფონის ნომერი" value="${esc(x.tp)}" oninput="S._sxEd.tp=this.value"><button class="btn" onclick="sxTest()">${SX_IC.test}<span>SMS-ის შემოწმება</span></button></div>
  <div class="sw-btns"><button class="btn sw-cancel" onclick="sxE_reset()">ნაგულისხმევი</button><button class="btn sw-send" onclick="sxE_save()">შენახვა</button></div></div>`);sxPrev()}
function sxSample(){const e=S.emp;return {...sxBase(e),მოვლენა:SX_DEF[S._sxEd.k].l,სტატუსი:'დადასტურებული',ტიპი:'ხელფასიანი შვებულება',პერიოდი:`${fmt(addDays(todayISO(),7))} – ${fmt(addDays(todayISO(),11))} · 5 დღე`,დეტალები:'ობიექტი: N001 ქობულეთი → N004 ბათუმი',ველი:'ობიექტი',ძველი:'N001 ქობულეთი',ახალი:'N004 ბათუმი',მიზეზი:'ოჯახური მიზეზი',ვადა:fmt(addDays(todayISO(),14)),დოკუმენტი:'შინაგანაწესი',თვე:sxMonth(todayISO().slice(0,7)),ტექსტი:'ხვალ 10:00-ზე საერთო შეხვედრაა',დრო:'09:00'}}
function sxPrev(){const p=document.getElementById('sxp');if(!p||!S._sxEd)return;const t=sxFill(S._sxEd.text,sxSample());const g=sxSeg(t);const unk=[...S._sxEd.text.matchAll(/\{([^{}]+)\}/g)].map(m=>m[1]).filter(v=>!SX_VARS.some(x=>x[0]===v));
  p.innerHTML=`<div class="sx-bub">${esc(t)||'<span class="muted">ტექსტი ცარიელია</span>'}</div><div class="sx-cnt"><span class="num">${g.n} სიმბოლო</span><span class="num">${g.parts} SMS</span>${unk.length?`<span style="color:var(--bad)">უცნობი ველი: ${unk.map(u=>'{'+esc(u)+'}').join(' ')}</span>`:''}</div>`}
function sxIns(v){const ta=document.getElementById('sxt');if(!ta)return;const a=ta.selectionStart??ta.value.length,b=ta.selectionEnd??a;ta.value=ta.value.slice(0,a)+v+ta.value.slice(b);ta.focus();ta.selectionStart=ta.selectionEnd=a+v.length;S._sxEd.text=ta.value;sxPrev()}
function sxE_role(r){const x=S._sxEd;x.to=x.to.includes(r)?x.to.filter(y=>y!==r):[...x.to,r];sxEditOpen()}
function sxE_on(){S._sxEd.on=!S._sxEd.on;sxEditOpen()}
function sxE_reset(){const d=SX_DEF[S._sxEd.k];Object.assign(S._sxEd,{to:[...d.to],text:d.text,nums:'',on:d.on});sxEditOpen()}
async function sxE_save(){const x=S._sxEd;if(!x.text.trim()){toast('ტექსტი ცარიელია');return}if(!x.to.length&&!x.nums.trim()){toast('აირჩიე ერთი მიმღები მაინც');return}
  const rules={...smsCfg().rules,[x.k]:{on:x.on,to:x.to,nums:x.nums.trim(),text:x.text.trim()}};await smsSaveCfg({rules});await audit('sms.rule',SX_DEF[x.k].l);S._sxEd=null;closeModal();toast('შენახულია')}
async function sxTest(){const x=S._sxEd;const p=(x.tp||'').trim();if(sxDigits(p).length<9){toast('ჩაწერე სწორი ნომერი');return}const text='[ტესტი] '+sxFill(x.text,sxSample());
  const r=await smsDeliver(uid(),{key:'test|'+uid(),ev:x.k,evL:SX_DEF[x.k].l+' (შემოწმება)',employeeId:null,name:'SMS-ის შემოწმება',role:'num',phone:p,text,at:new Date().toISOString(),tries:0,by:S.emp.id});toast(smsOutcome(r))}
/* keep the editor open while shared data re-renders the page */
{const _r=render;render=function(){_r();if(S._sxEd&&document.getElementById('sxt')){const ta=document.getElementById('sxt');if(ta.value!==S._sxEd.text)ta.value=S._sxEd.text;const n=document.getElementById('sxn');if(n&&n.value!==S._sxEd.nums)n.value=S._sxEd.nums;sxPrev()}}}
{const _c=closeModal;closeModal=function(){if(document.getElementById('sxt'))S._sxEd=null;_c()}}
/* ===================== V3.46: profile (reference design) + notifications layout (tiles, filter card, search, empty state) ===================== */
const PF_IC={phone:I('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>'),mail:I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),lock:I('<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/><path d="M12 14.5v2.5"/>'),eye:I('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),eyeoff:I('<path d="M3 3l18 18"/><path d="M10.6 5.1A10.5 10.5 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),cal:I('<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),clock:I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),user:I('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),bld:I('<path d="M4 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17"/><path d="M15 9h4a1 1 0 0 1 1 1v11"/><path d="M3 21h18"/><path d="M8 7h3M8 11h3M8 15h3"/>'),pin:I('<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),save:I('<path d="M5 3h11l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 3v5h7V3"/><rect x="7" y="13" width="10" height="8" rx="1"/>'),info:I('<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5h.01"/>'),key:I('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>')};
const pfInit=e=>((e.firstName||'')[0]||'')+((e.lastName||'')[0]||'');
profileView=function(){const e=S.emp;const u=S.me||{};const v=S._pf||{};const row=(ic,l,val)=>`<div class="pf-r"><span class="pf-ri">${ic}</span><span class="pf-rl">${l}</span><span class="pf-rv">${val}</span></div>`;
  const inF=(id,ic,type,value,ph,extra='')=>`<div class="pf-in"><span class="pf-ii">${ic}</span><input id="${id}" type="${type}" value="${esc(value)}" placeholder="${ph}" oninput="S._pf=S._pf||{};S._pf['${id}']=this.value" ${extra}>${id==='pf3'?`<button type="button" class="pf-eye" onclick="pfEye()" aria-label="პაროლის ჩვენება">${S._pfEye?PF_IC.eyeoff:PF_IC.eye}</button>`:''}</div>`;
  return `<div class="page-head pf-head"><div><h1>ჩემი პროფილი</h1><p class="ph-s">მართე შენი მონაცემები</p></div><button class="btn pf-th" onclick="themeModal()"><span class="ico">${ICONS.palette}</span>ინტერფეისის არჩევა</button></div>
  ${globalThis.staffRatings?.personalCard()||''}<div class="pf">
    <div class="pf-l"><div class="pf-hero"><span class="pf-av">${esc(pfInit(e))}</span><h2>${esc(empName(e))}</h2><span class="pf-role">${esc(posName(e.positionId))}</span><div class="pf-co">${PF_IC.bld}<span>${esc(coName())}</span></div></div>
      <div class="pf-work"><h3>სამუშაო ინფორმაცია</h3>${row(PF_IC.cal,'დანიშვნის თარიღი',e.hireDate?fmt(e.hireDate):'—')}${row(PF_IC.clock,'კვირის დატვირთვა',(e.workRate||'—')+' სთ / კვირა')}${row(PF_IC.user,'ხელმძღვანელი',e.managerId?esc(empName(empOf(e.managerId))):'—')}${row(PF_IC.pin,'ობიექტი',esc(unitName(e.unitId)))}${row(PF_IC.key,'მომხმარებელი',`<span class="num">${esc(u.username||'—')}</span>`)}</div></div>
    <div class="pf-rgt card"><div class="pf-sh"><span class="pf-si">${PF_IC.phone}</span><div><h2>საკონტაქტო ინფორმაცია</h2><p>განაახლე ტელეფონი და ელ.ფოსტა</p></div></div>
      <label class="pf-lb" for="pf1">ტელეფონი</label>${inF('pf1',PF_IC.phone,'tel',v.pf1!=null?v.pf1:e.phone||'','5XX XX XX XX','inputmode="tel" autocomplete="tel"')}
      <label class="pf-lb" for="pf2">ელ.ფოსტა</label>${inF('pf2',PF_IC.mail,'email',v.pf2!=null?v.pf2:e.email||'','შეიყვანე ელ.ფოსტა','autocomplete="email"')}
      <div class="pf-sep"></div>
      <div class="pf-sh"><span class="pf-si">${PF_IC.lock}</span><div><h2>პაროლის შეცვლა</h2></div></div>
      <input type="hidden" id="pf3" value=""><a class="btn" href="/admin/change_password" style="display:block;text-align:center;margin:8px 0;text-decoration:none">პაროლის შეცვლა</a>
      <p class="pf-hint">${PF_IC.info}<span>პაროლი იცვლება საიტის ანგარიშის გვერდზე.</span></p>
      <div class="pf-btns"><button class="btn" onclick="S._pf=null;S._pfEye=false;render()">გაუქმება</button><button class="btn primary pf-save" onclick="saveProfile()">${PF_IC.save}<span>ცვლილებების შენახვა</span></button></div></div>
  </div>`};
function pfEye(){S._pfEye=!S._pfEye;render();const i=document.getElementById('pf3');if(i){i.focus();i.selectionStart=i.selectionEnd=i.value.length}}
{const _sp=saveProfile;saveProfile=async function(){const p=val('pf3');if(p&&p.length<4){toast('პაროლი მინიმუმ 4 სიმბოლო');return}const ph=val('pf1').trim();if(ph&&sxDigits(ph).length<9){toast('ტელეფონის ნომერი არასწორია');return}await _sp();S._pf=null;S._pfEye=false;render()}}
delete PH.profile;

/* notifications: tiles on top, one filter card with search, friendly empty state */
const NG_EMPTY=`<svg viewBox="0 0 200 160" class="ng-art" aria-hidden="true"><path d="M92 18l-4-8M100 15V6M108 18l4-8" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/><path d="M28 92l14-34h116l14 34v42a8 8 0 0 1-8 8H36a8 8 0 0 1-8-8z" fill="var(--accent-soft)" stroke="var(--line)" stroke-width="2"/><rect x="58" y="28" width="84" height="80" rx="9" fill="var(--surface)" stroke="var(--line)" stroke-width="2.5" transform="rotate(-3 100 68)"/><path d="M100 50a12 12 0 0 1 12 12v8l4 6H84l4-6v-8a12 12 0 0 1 12-12zM96 80a4 4 0 0 0 8 0" fill="none" stroke="var(--fg)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 92h40l6 12h52l6-12h40v42a8 8 0 0 1-8 8H36a8 8 0 0 1-8-8z" fill="var(--surface2)" stroke="var(--line)" stroke-width="2"/></svg>`;

notificationsView=function(){const rf=S.tab.notif==='unread'?'unread':'all';const q=(S._ngQ||'').trim().toLowerCase();const gs=ngGroups();
  const match=g=>!q||g.ns.some(n=>(n.text||'').toLowerCase().includes(q))||(g.last.appId&&((x=>x&&empName(empOf(x.employeeId)).toLowerCase().includes(q))(byId('applications',g.last.appId))));
  const cur=S.tab.nst&&S.tab.nst!=='all'?S.tab.nst:'';const base=gs.filter(match);const vis=base.filter(g=>rf==='all'||g.un);
  const un=gs.filter(g=>g.un).length;const need=gs.filter(g=>g.need).length;
  const by=k=>vis.filter(g=>g.st===k).sort((a,b)=>(b.need-a.need)||b.last.at.localeCompare(a.last.at));
  const tile=([k,l,t,ic])=>{const n=gs.filter(g=>g.st===k).length,u=gs.filter(g=>g.st===k&&g.un).length;return `<button class="ng-tile2 ${t} ${cur===k?'on':''}" onclick="S.tab.nst=S.tab.nst==='${k}'?'all':'${k}';render()" aria-pressed="${cur===k}"><span class="ng-tc">${ic}</span><span class="ng-tl2">${l}${u?`<em>${u} ახალი</em>`:''}</span><b class="num">${n}</b></button>`};
  const cols=cur?NG_COLS.filter(c=>c[0]===cur):NG_COLS;const info=cur?[]:by('info');const total=cols.reduce((s,c)=>s+by(c[0]).length,0)+info.length;
  const empty=`<div class="ng-emp">${NG_EMPTY}<h3>${q?'ვერაფერი მოიძებნა':rf==='unread'?'წაუკითხავი შეტყობინება არ არის':'შეტყობინებები ჯერ არ არის'}</h3><p>${q?'სცადე სხვა სიტყვა.':'ახალი განაცხადები და პასუხები აქ გამოჩნდება.'}</p><button class="btn" onclick="go('requests')"><span class="ico">${ICONS.apps}</span>განაცხადების ნახვა</button></div>`;
  return `<div class="page-head"><h1>შეტყობინებები</h1>${un?'<button class="btn" onclick="readAll()">✓ ყველას წაკითხულად მონიშვნა</button>':''}</div>
  ${ngFilterBar()}
  <div class="ngf-h">სტატუსი</div><div class="ng-tiles2 ng-stat4">${[NG_COLS[0],NG_COLS[1],NG_COLS[2]].map(tile).join('')}</div>
  <div class="ngf-h">⚠ ყურადღება</div><div class="ng-tiles2 ng-stat4">${[NG_COLS[3],NG_INFO].map(tile).join('')}</div>
  <div class="card ng-card"><div class="ng-fbar"><div class="ng-seg">${[['all','ყველა',gs.length],['unread','წაუკითხავი',un]].map(([k,l,n])=>`<button class="${rf===k?'on':''}" onclick="S.tab.notif='${k}';render()">${l}<span class="num">${n}</span></button>`).join('')}</div>${need?`<span class="ng-need">⏳ <strong>${need}</strong> ელოდება შენს პასუხს</span>`:''}<div class="ng-q"><span>${ICONS.search}</span><input id="ngq" type="search" placeholder="შეტყობინების ძიება" value="${esc(S._ngQ||'')}" oninput="S._ngQ=this.value;S._ngFocus=1;render()"></div></div>
  ${(()=>{const L=(cur?vis.filter(g=>g.st===cur):vis).sort((a,b)=>(b.need-a.need)||b.last.at.localeCompare(a.last.at));return !L.length?empty:`<div class="ng-flat">${L.map(ngCard).join('')}</div>`})()}</div>`};
{const _r=render;render=function(){const ae=document.activeElement;const keep=ae&&ae.id==='ngq'||S._ngFocus;_r();S._ngFocus=0;if(keep){const i=document.getElementById('ngq');if(i&&document.activeElement!==i){i.focus();const n=i.value.length;try{i.setSelectionRange(n,n)}catch(e){}}}}}
PH.notifications=['notifications','განაცხადები და პასუხები ერთ სივრცეში'];
/* ===================== V3.47: employees list + weekly schedule (reference designs) ===================== */
const EV_IC={list:I('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>'),book:I('<path d="M2 5.5c3-1.5 6.5-1.5 10 1 3.5-2.5 7-2.5 10-1V19c-3-1.5-6.5-1.5-10 1-3.5-2.5-7-2.5-10-1z"/><path d="M12 6.5V20"/>'),tree:I('<rect x="9" y="2.5" width="6" height="5" rx="1"/><rect x="2.5" y="16.5" width="6" height="5" rx="1"/><rect x="9" y="16.5" width="6" height="5" rx="1"/><rect x="15.5" y="16.5" width="6" height="5" rx="1"/><path d="M12 7.5v9M5.5 16.5V12h13v4.5"/>'),org:I('<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5v4M12 11.5L6.5 17M12 11.5l5.5 5.5"/>'),dl:I('<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>'),plus:I('<path d="M12 5v14M5 12h14"/>'),bld:PF_IC.bld,pin:PF_IC.pin,down:I('<path d="M6 9l6 6 6-6"/>'),up:I('<path d="M6 15l6-6 6 6"/>'),users:I('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16 14.2a5 5 0 0 1 6 4.8"/>'),baby:I('<circle cx="7" cy="20" r="1.6"/><circle cx="16" cy="20" r="1.6"/><path d="M3 4h2l1.5 9h11A4.5 4.5 0 0 0 13 8.5V4"/><path d="M6.5 13l1 3.5h9"/>'),filterx:I('<path d="M3 4h18l-7 8.5V19l-4 2v-8.5z"/><path d="M17 15l4 4M21 15l-4 4"/>'),sliders:I('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),copy:I('<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>'),repeat:I('<path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 21v-5h5"/>'),chev:I('<path d="M9 6l6 6-6 6"/>'),chl:I('<path d="M15 6l-6 6 6 6"/>'),cal:PF_IC.cal,info:PF_IC.info,check:I('<path d="M5 12l5 5L20 7"/>'),warn:I('<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>')};
const AV_COL=[['#E3F1EA','#1E5B3A'],['#FBEADF','#9A4A17'],['#E3EAF8','#24479A'],['#F3E6F6','#7A2E8C'],['#FFF2D6','#8A5A00'],['#E2F2F4','#17656F']];
const avCol=id=>AV_COL[[...String(id)].reduce((s,c)=>s+c.charCodeAt(0),0)%AV_COL.length];
const evAvatar=(e,cls='')=>{const [b,f]=avCol(e.id);return `<span class="ev-av ${cls}" style="background:${b};color:${f}">${esc(pfInit(e))}</span>`};
/* sub-tab icons */
const V3TAB_IC={list:EV_IC.list,directory:EV_IC.book,structure:EV_IC.tree,orgtree:EV_IC.org,schedules:EV_IC.cal,timesheet:ICONS.timesheet,calendar:ICONS.calendar||EV_IC.cal};
{const _r=render;render=function(){_r();document.querySelectorAll('.v3tabs button').forEach(b=>{if(b.querySelector('.vt-i'))return;const m=(b.getAttribute('onclick')||'').match(/='(\w+)'/);const ic=m&&V3TAB_IC[m[1]];if(ic)b.insertAdjacentHTML('afterbegin',`<span class="vt-i">${ic}</span>`)})}}

/* ---------- employees ---------- */
function employeeListScope(e){return canSeeEmp(e.id)&&(!S.mgUnit||e.unitId===S.mgUnit)}
function employeeListMatches(e){
 const q=(S.q||'').toLowerCase();
 return (!S.empUnit||e.unitId===S.empUnit)&&(!q||(empName(e)+' '+(e.pid||'')+' '+unitName(e.unitId)+' '+posName(e.positionId)).toLowerCase().includes(q));
}
employeesView=function(){const q=(S.q||'').toLowerCase();const st=S.tab.emp&&S.tab.emp!=='all'?S.tab.emp:'active';const u=S.empUnit||'';S.selEmp=S.selEmp||new Set();if(S.groupUnit==null)S.groupUnit=true;
 const pool=col.employees.filter(e=>employeeListScope(e)&&employeeListMatches(e));
 const cnt=k=>pool.filter(e=>e.status===k).length;const list=pool.filter(e=>e.status===st).sort((a,b)=>unitName(a.unitId).localeCompare(unitName(b.unitId))||empName(a).localeCompare(empName(b)));
  const allOn=list.length&&list.every(e=>S.selEmp.has(e.id));
  const stc=e=>e.status==='decret'?`<span class="ev-st bad">${EV_IC.baby}დეკრეტში</span>`:e.status==='terminated'?`<span class="ev-st n">გათავისუფლებული</span>`:e.probationEnd&&e.probationEnd>=todayISO()?`<span class="ev-st warn"><i></i>გამოსაცდელი</span>`:`<span class="ev-st ok"><i></i>აქტიური</span>`;
  const card=e=>`<div class="ev-c ${e.status}" onclick="${e.status==='decret'?`decretInfo('${e.id}')`:`go('employee','${e.id}')`}">${evAvatar(e)}<div class="ev-b"><strong>${esc(empName(e))}</strong><div class="ev-p">${esc(posName(e.positionId))}</div><div class="ev-m">${stc(e)}${!S.groupUnit||u?`<span class="ev-u">${EV_IC.pin}${esc(unitName(e.unitId))}</span>`:''}</div></div><input type="checkbox" class="check ev-ck" aria-label="მონიშვნა: ${esc(empName(e))}" ${S.selEmp.has(e.id)?'checked':''} onclick="event.stopPropagation()" onchange="toggleSel('${e.id}',this.checked)"></div>`;
  S._evOpen=S._evOpen||{};S._evMore=S._evMore||{};
  const grp=(key,title,es)=>{const shut=S._evOpen[key]===false;const lim=S._evMore[key]?es.length:5;return `<section class="ev-g"><button class="ev-gh" onclick="S._evOpen['${key}']=${shut};render()" aria-expanded="${!shut}"><span class="ev-gc">${shut?EV_IC.chev:EV_IC.down}</span><strong>${esc(title)}</strong><span class="ev-gn">${es.length}</span></button>${shut?'':`<div class="ev-list">${es.slice(0,lim).map(card).join('')}${es.length>lim?`<button class="ev-more" onclick="S._evMore['${key}']=1;render()">${EV_IC.users}<span>კიდევ ${es.length-lim} თანამშრომელი</span>${EV_IC.chev}</button>`:''}</div>`}</section>`};
  let body;if(!list.length)body=`<div class="ev-empty"><svg viewBox="0 0 220 150" aria-hidden="true"><circle cx="110" cy="70" r="62" fill="var(--accent-soft)"/><path d="M100 26l-5-8M110 22v-10M120 26l5-8" stroke="var(--g,var(--accent))" stroke-width="3" stroke-linecap="round"/><path d="M68 112V52a6 6 0 0 1 6-6h24l8 9h40a6 6 0 0 1 6 6v51z" fill="var(--surface2)" stroke="var(--g,var(--accent))" stroke-width="3" stroke-linejoin="round"/><path d="M64 112l8-40a6 6 0 0 1 6-5h76a5 5 0 0 1 5 6l-9 39z" fill="var(--accent-soft)" stroke="var(--g,var(--accent))" stroke-width="3" stroke-linejoin="round"/><path d="M40 113h140" stroke="var(--line)" stroke-width="3" stroke-linecap="round"/><path d="M52 112c-2-12 2-20 10-24-1 10-3 17-10 24zM168 112c2-12-2-20-10-24 1 10 3 17 10 24z" fill="var(--accent-soft)" stroke="var(--g,var(--accent))" stroke-width="2"/></svg><h3>თანამშრომლები ვერ მოიძებნა</h3><p>ამ ფილტრით სია ცარიელია.</p>${q||u||st!=='active'?`<button class="btn" onclick="S.q='';S.empUnit='';S.tab.emp='active';render()">${EV_IC.filterx}<span>ფილტრების გასუფთავება</span></button>`:''}</div>`;
  else if(S.groupUnit&&!u){const g={};list.forEach(e=>(g[e.unitId]=g[e.unitId]||[]).push(e));body=Object.entries(g).sort((a,b)=>unitName(a[0]).localeCompare(unitName(b[0]))).map(([id,es])=>grp(id,unitName(id),es)).join('')}
  else body=`<div class="ev-list">${list.map(card).join('')}</div>`;
  return `<div class="ev">
  <div class="ev-acts"><button class="btn" onclick="exportCsv('employees')">${EV_IC.dl}<span>${S.selEmp.size?`ექსპორტი (${S.selEmp.size})`:'Excel ექსპორტი'}</span></button><button class="btn primary" onclick="empModal()">${EV_IC.plus}<span>დანიშვნა</span></button></div>
  <div class="ev-q">${ICONS.search}<input id="eq" type="search" placeholder="სახელი, პ/ნ ან თანამდებობა" value="${esc(S.q||'')}" oninput="S.q=this.value;renderKeep('eq')"></div>
  <div class="ev-f"><div class="ev-sel">${EV_IC.bld}${sel('eu',[['','ყველა ობიექტი'],...col.units.filter(x=>x.type!=='org').map(x=>[x.id,x.name])],u,'onchange="S.empUnit=this.value;render()" aria-label="ობიექტი"')}<span class="ev-sc">${EV_IC.down}</span></div>
    <label class="ev-tg">${sxSw(!!S.groupUnit,'S.groupUnit=!S.groupUnit;render()','ობიექტებად დაჯგუფება')}<span>ობიექტებად დაჯგუფება</span></label></div>
  <div class="ev-st3">${[['active','აქტიური'],['decret','დეკრეტში'],['terminated','გათავისუფლებული']].map(([k,l])=>`<button class="${st===k?'on':''}" onclick="S.tab.emp='${k}';render()">${l}${cnt(k)?` <b class="num">${cnt(k)}</b>`:''}</button>`).join('')}</div>
  ${list.length?`<label class="ev-all"><input type="checkbox" class="check" ${allOn?'checked':''} onchange="list_selAll(this.checked)"> ყველას მონიშვნა (${list.length})${S.selEmp.size?` · მონიშნულია ${S.selEmp.size}`:''}</label>`:''}
  ${body}</div>`};
function list_selAll(on){const st=S.tab.emp&&S.tab.emp!=='all'?S.tab.emp:'active';col.employees.filter(e=>e.status===st&&employeeListScope(e)&&employeeListMatches(e)).forEach(e=>on?S.selEmp.add(e.id):S.selEmp.delete(e.id));render()}

/* ---------- weekly schedule ---------- */
const sgKind=sc=>!sc?'none':sc.start>='15:00'?'e':sc.start<'11:00'?'m':'x';
const SG_K={m:['დილა','sun'],e:['საღამო','moon'],x:['დამატებითი','plus']};
schedulesView=function(){if(isMgr()&&S.tab.sch==='types')return `<button class="btn sg-back" onclick="S.tab.sch='';render()">${EV_IC.chl}<span>კვირის გრაფიკი</span></button>${schedTypes()}`;
  const ws=S.week||weekStart(todayISO());const days=[0,1,2,3,4,5,6].map(i=>addDays(ws,i));const td=todayISO();
  const unitId=S.schedUnit||S.emp.unitId||(col.units.find(u=>u.type==='branch')||{}).id;
  const emps=activeEmps().filter(e=>e.unitId===unitId).sort((a,b)=>(a.id===S.emp.id?-1:b.id===S.emp.id?1:0)||empName(a).localeCompare(empName(b)));
  const opts=col.schedules.slice().sort((a,b)=>(a.start||'').localeCompare(b.start||''));
  const row=(e,d)=>{const sh=shiftAt(e.id,d);const sc=sh?byId('schedules',sh.scheduleId):null;const lv=col.applications.find(a=>a.employeeId===e.id&&a.status==='approved'&&!APP_TYPES[a.type].hours&&a.from<=d&&a.to>=d);
    const can=isMgr()&&(subordinateOf(e)||isAdmin());const hol=isHoliday(d);
    let k,ic,t,s='';if(lv){const key=NA_IC[lv.type]||'paid';k=lv.type==='sick'?'sick':'leave';ic=`<span class="sg-ic" style="background:${(SCH[key]||SCH.paid)[0]}">${(SCH[key]||SCH.paid)[1]}</span>`;t=APP_TYPES[lv.type].l}
    else if(sc){k=sgKind(sc);const m=SG_K[k];ic=`<span class="sg-ic" style="background:${SCH[m[1]][0]}">${SCH[m[1]][1]}</span>`;t=(sc.name||'').replace(/\s*\d{1,2}:\d{2}.*$/,'').trim()||m[0];s=`${sc.start}–${sc.end}`}
    else{k='none';ic=`<span class="sg-ic n">${EV_IC.cal}</span>`;t=can?'არ არის არჩეული':'დასვენება'}
    const edit=can&&!lv;
    return `<div class="sg-r ${d===td?'today':''}"><div class="sg-d"><span>${DOWS[dow(d)]}${hol?' ★':''}</span><b class="num">${fmt(d).slice(0,5)}</b></div><span class="sg-dot ${sc&&!lv?'on':''}"></span>
      <div class="sg-s ${k} ${d===td?'today':''} ${edit?'ed':''}">${ic}<div class="sg-t"><strong>${esc(t)}</strong>${s?`<span class="num">${s}</span>`:''}</div>${edit?`<span class="sg-cv">${EV_IC.down}</span><select class="sg-sel" aria-label="${esc(empName(e))} — ${DOWS[dow(d)]} ${fmt(d)}" onchange="setShift('${e.id}','${d}',this.value)"><option value="">— დასვენება / არ არის არჩეული</option>${opts.map(o=>`<option value="${o.id}" ${sc&&sc.id===o.id?'selected':''}>${esc(o.name)}${/\d:\d/.test(o.name)?'':' · '+o.start+'–'+o.end}</option>`).join('')}</select>`:''}</div></div>`};
  const hours=e=>days.reduce((n,d)=>{const sh=shiftAt(e.id,d);return n+(sh?(byId('schedules',sh.scheduleId)||{}).hours||0:0)},0);
  const card=e=>{const h=Math.round(hours(e)*10)/10;const over=h>e.workRate;return `<section class="sg-card card"><div class="sg-h">${evAvatar(e,'lg')}<div class="sg-hn"><strong>${esc(empName(e))}</strong><span>${esc(posName(e.positionId))}</span></div><div class="sg-k"><div class="sg-kb ${over?'over':''}"><span>დაგეგმილი</span><b class="num">${h} სთ</b></div><div class="sg-kb n"><span>კვირის ნორმა</span><b class="num">${e.workRate||'—'} სთ</b></div></div></div><div class="sg-tl">${days.map(d=>row(e,d)).join('')}</div>${over?`<div class="sg-warn">${EV_IC.warn}<span>კვირის ნორმაზე მეტია (${h} / ${e.workRate} სთ)</span></div>`:''}</section>`};
  const presence=S.workspace==='admin'&&!S.viewAs&&isMgr()?'<p class="small muted">'+recordedStaffing(unitId)+'</p>':'';
  const cov=byId('units',unitId)?.type==='branch'?coverageCard(unitId,days)+presence:'';
  const tile=(ic,l,fn)=>`<button class="sg-a" onclick="${fn}"><span class="sg-ai">${ic}</span><span class="sg-al">${l}</span>${EV_IC.chev}</button>`;
  return `<div class="sg">
  <div class="sg-top"><div class="sg-wk"><button class="sg-nav" onclick="S.week='${addDays(ws,-7)}';render()" aria-label="წინა კვირა">${EV_IC.chl}</button><label class="sg-range">${EV_IC.cal}<span class="num">${fmt(ws)} — ${fmt(addDays(ws,6))}</span><input type="date" value="${ws}" onchange="if(this.value){S.week=weekStart(this.value);render()}" aria-label="კვირის არჩევა"></label><button class="sg-nav" onclick="S.week='${addDays(ws,7)}';render()" aria-label="შემდეგი კვირა">${EV_IC.chev}</button></div>
    ${isMgr()?`<div class="ev-sel sg-u">${EV_IC.users}${sel('su',col.units.filter(u=>u.type!=='org'||u.id===unitId).sort((a,b)=>(a.type==='org'?0:a.type==='branch'?1:2)-(b.type==='org'?0:b.type==='branch'?1:2)||(a.name||'').localeCompare(b.name||'','ka')).map(u=>[u.id,unitName(u.id)]),unitId,'onchange="S.schedUnit=this.value;render()" aria-label="ობიექტი"')}<span class="ev-sc">${EV_IC.down}</span></div>`:''}</div>
  ${ws!==weekStart(td)?`<button class="sg-today" onclick="S.week=null;render()">ამ კვირაზე დაბრუნება</button>`:''}
  <div class="sg-cards">${emps.map(card).join('')||'<div class="card empty">ამ ობიექტზე თანამშრომლები არ არიან</div>'}</div>
  ${cov}
  ${isMgr()?`<div class="sg-acts">${tile(EV_IC.sliders,'ცვლების ტიპები',"S.tab.sch='types';render()")}${tile(EV_IC.users,'შაბლონი 3 თანამშრომელზე',`patternModal('${ws}')`)}${tile(EV_IC.copy,'წინა კვირის კოპირება',`copyWeek('${ws}')`)}${tile(EV_IC.repeat,'ამ კვირის გამეორება',`repeatModal('${ws}')`)}</div>`:''}
  <p class="sg-note">${EV_IC.info}<span>შვებულების დღეები ავტომატურად ჩანს. ★ — უქმე დღე.</span></p></div>`};
/* ===================== V3.48: "G ფერადი" — every section its own colour ===================== */
const SEC_COL={home:['#0EA5A0','#22C55E'],inbox:['#F97316','#F59E0B'],requests:['#8B5CF6','#6366F1'],people:['#EF5B6B','#F97316'],employee:['#EF5B6B','#F97316'],work:['#2F7DF6','#06B6D4'],docs:['#E0A100','#F97316'],payroll:['#16A34A','#0EA5A0'],payslip:['#16A34A','#0EA5A0'],reports:['#DB2777','#8B5CF6'],notifications:['#E11D48','#F97316'],profile:['#6366F1','#8B5CF6'],settings:['#475569','#6366F1'],more:['#5B3FD9','#DB2777']};
/* v52: give the management menu items (channel, control, admin, survey, letters) the same coloured rounded tiles + new icons */
Object.assign(GICONS,{news:GI('<path d="M4 10.2v3.6a1.3 1.3 0 0 0 1.3 1.3h1.5l5.4 3.7a.8 .8 0 0 0 1.3-.66V5.86a.8 .8 0 0 0-1.3-.66L6.8 8.9H5.3A1.3 1.3 0 0 0 4 10.2z"/><path class="g" d="M17 9.6a4 4 0 0 1 0 4.8M19.4 7.4a7.5 7.5 0 0 1 0 9.2"/>'),board:GI('<path d="M12 3.2 5.2 5.9v5.4c0 4.3 2.9 7.3 6.8 8.3 3.9-1 6.8-4 6.8-8.3V5.9z"/><path class="g" d="M9 12l2 2 4-4.2"/>'),admin:GI('<path d="M4 7h7.5"/><path d="M15.5 7H20"/><circle class="gf" cx="13.5" cy="7" r="2.1"/><path d="M4 12h2.5"/><path d="M10.5 12H20"/><circle class="gf" cx="8.5" cy="12" r="2.1"/><path d="M4 17h8.5"/><path d="M16.5 17H20"/><circle class="gf" cx="14.5" cy="17" r="2.1"/>'),surveys:GI('<path d="M20 11.4a7 7 0 0 1-10 6.3L5 19l1.2-4A7 7 0 1 1 20 11.4z"/><path class="g" d="M9 11.2l2 2 4-4"/>'),dletter:GI('<rect x="3" y="5.5" width="18" height="13" rx="3.4"/><path d="M3.8 7.9 12 13.2l8.2-5.3"/><circle class="gf" cx="18" cy="17" r="3.3"/>')});
Object.assign(IC3,{news:'k:news',newsr:'k:news',board:'k:board',admin:'k:admin',surveys:'k:surveys',dletter:'k:dletter'});
Object.assign(IC3MAP,{news:'news',newsr:'news',board:'board',admin:'admin',surveys:'surveys',dletter:'dletter'});
Object.assign(GMAP,{news:'news',newsr:'news',board:'board',admin:'admin',surveys:'surveys',dletter:'dletter'});
Object.assign(SEC_COL,{news:['#F97316','#FB923C'],newsr:['#F97316','#FB923C'],board:['#0EA5A0','#14B8A6'],admin:['#2F7DF6','#6366F1'],surveys:['#8B5CF6','#6366F1'],dletter:['#EF5B6B','#F97316']});
THEMES.splice(0,0,{id:'vivid',name:'G ფერადი',desc:'ყოველ განყოფილებას თავისი ფერი — ცოცხალი, მხიარული ინტერფეისი',dark:false,bg:'#F7F5FC',s2:'#F1EEF8',line:'#E6E2F0',accent:'#5B3FD9',soft:'#ECE7FD',vivid:true});
{const _ct=curTheme;curTheme=function(){let v=null,f=null;try{v=localStorage.getItem('ghr-theme');f=localStorage.getItem('ghr-vivid1')}catch(e){}
  if(!f&&(v===null||v==='business')){try{localStorage.setItem('ghr-theme','vivid');localStorage.setItem('ghr-vivid1','1')}catch(e){}return 'vivid'}return v===null?'vivid':_ct()}}
{const _ap=applyTheme;applyTheme=function(id){_ap(id);const t=THEMES.find(x=>x.id===id);const r=document.documentElement;if(t&&t.vivid){r.setAttribute('data-vivid','1');r.style.setProperty('--fg','#1E1B2E');r.style.setProperty('--muted','#6B6880');r.style.setProperty('--g','#5B3FD9')}else{r.removeAttribute('data-vivid');if(!(t&&t.biz))r.style.removeProperty('--g')}}}
const secKeyOf=b=>{const m=(b.getAttribute('onclick')||'').match(/go\('(\w+)'/);return m?m[1]:(/more|menu|Menu/.test(b.getAttribute('onclick')||'')?'more':'')};
{const _r=render;render=function(){_r();const r=document.documentElement;
  document.querySelectorAll('.nav button,.bottombar button,.topnav button').forEach(b=>{const k=b.dataset.navColor||secKeyOf(b);const c=SEC_COL[k];if(c&&b.dataset.sec!==k){b.dataset.sec=k;b.style.setProperty('--c',c[0]);b.style.setProperty('--c2',c[1])}});
  let v=S.view==='employee'?'employee':(typeof V3ACTIVE==='function'?V3ACTIVE():S.view);const c=SEC_COL[v]||SEC_COL.home;r.style.setProperty('--sec',c[0]);r.style.setProperty('--sec2',c[1])}}
{const _ap=applyTheme;applyTheme=function(id){_ap(id);const t=THEMES.find(x=>x.id===id);const r=document.documentElement;if(t&&t.mono){r.setAttribute('data-mono',t.hard?'2':'1');if(t.hard){['fg','accent','g','line'].forEach(k=>r.style.setProperty('--'+k,'#000000'));r.style.setProperty('--muted','#333333');r.style.setProperty('--accent-soft','#E6E6E6')}}else r.removeAttribute('data-mono')}}
applyTheme(curTheme());
applyTheme(curTheme());
/* ===================== V3.49: confirm "start work"; auto-finish when the shift ends ===================== */
const CI_IC=I('<circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z"/>');
{const _ci=checkIn;window._ciReal=_ci;checkIn=function(){if(attOpen()){toast('სამუშაო უკვე დაწყებულია');return}
  const plan=checkInPlan(),sc=plan.schedule,now=hhmm(Date.now());
  openModal(`<div class="ci-m"><span class="ci-ic">${CI_IC}</span><h2>დავიწყო სამუშაო?</h2><p>${sc?`დღევანდელი ცვლა: <strong class="num">${sc.start}–${sc.end}</strong>`:'დღეს გრაფიკში ცვლა არ გაქვს'} · ახლა <strong class="num">${now}</strong></p><p class="small muted">${sc?`ცვლის დასრულებისას (${sc.end}) სამუშაო ავტომატურად დასრულდება.`:'სამუშაო ავტომატურად დასრულდება 9 საათში, თუ თავად არ დაასრულებ.'}</p>
  ${lateReasonField(plan)}<div class="ci-b"><button class="btn" onclick="S._lateDraft=null;closeModal()">✕ არა</button><button class="btn primary" onclick="confirmShiftPunch()">✓ კი, დავიწყოთ</button></div></div>`)}}
/* when does an open attendance record end automatically */
function attAutoEnd(a){const st=new Date(a.in);const sc=todayShift(a.employeeId,a.date);
  if(sc&&sc.end){let end=new Date(a.date+'T'+sc.end+':00+04:00');if(sc.start&&sc.end<=sc.start)end=new Date(end.getTime()+86400000);if(end<st)end=new Date(st.getTime()+60000);return end}
  return new Date(st.getTime()+9*3600000)}
async function attAutoClose(){if(globalThis.HROwner?.historicalDay(todayISO(),col.attendance))return;if(!S.emp||!DB&&!col.attendance.length)return;const now=Date.now();
  for(const a of col.attendance.filter(a=>a.in&&!a.out)){if(!isMgr()&&a.employeeId!==S.emp.id)continue;const end=attAutoEnd(a);if(!Number.isFinite(+end)||+end>now)continue;
    const fresh=byId('attendance',a.id);if(!fresh||fresh.out)continue;await dbSet('attendance',a.id,{...fresh,out:end.toISOString(),autoOut:true,note:((fresh.note||'')+' · ავტომატურად დასრულდა ცვლის ბოლოს').replace(/^ · /,'')});
    if(a.employeeId===S.emp.id)toast('სამუშაო ავტომატურად დასრულდა '+hhmm(end)+'-ზე')}}
let closingAttendance=false;
async function reconcileAttendance(){
  if(closingAttendance||!S.me||!S.emp||S.viewAs)return;
  closingAttendance=true;
  try{await attAutoClose();}catch(err){console.warn('attendance reconciliation',err);}finally{closingAttendance=false;}
}
setInterval(reconcileAttendance,60000);setTimeout(reconcileAttendance,5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)reconcileAttendance();});
{const _dl=doLogin;doLogin=function(...r){const x=_dl(...r);setTimeout(reconcileAttendance,1500);return x}}
/* ===================== V3.50: "ცისარტყელა" theme ===================== */
THEMES.splice(1,0,{id:'rainbow',name:'ცისარტყელა',desc:'შვიდივე ფერი — ცისარტყელას ზოლები, ფერადი სათაურები და ღილაკები',dark:false,bg:'#FBFAFF',s2:'#F3F1FA',line:'#E8E4F2',accent:'#7C3AED',soft:'#F1EAFE',vivid:true,rainbow:true});
{const _ap=applyTheme;applyTheme=function(id){_ap(id);const t=THEMES.find(x=>x.id===id);const r=document.documentElement;if(t&&t.rainbow)r.setAttribute('data-rainbow','1');else r.removeAttribute('data-rainbow')}}
applyTheme(curTheme());
/* ===================== V3.51: work-day controls — break, early finish (with confirm), resume ===================== */
const WD_IC={pause:I('<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>'),play:I('<path d="M7 5l12 7-12 7z"/>'),stop:I('<rect x="6" y="6" width="12" height="12" rx="2"/>'),cup:I('<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3"/>'),redo:I('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>')};
const attMine=()=>col.attendance.filter(a=>a.employeeId===S.emp.id&&a.date===todayISO()).sort((a,b)=>(b.in||'').localeCompare(a.in||''))[0];
const attOpen=()=>col.attendance.find(a=>a.employeeId===S.emp.id&&a.in&&!a.out);
const brOpen=a=>a&&!a.out&&(a.breaks||[]).some(b=>!b.to);
const brMin=a=>Math.round((a&&a.breaks||[]).reduce((s,b)=>s+Math.max(0,(new Date(b.to||a.out||Date.now())-new Date(b.from))/60000),0));
const hm=m=>`${Math.floor(m/60)} სთ ${Math.round(m%60)} წთ`;
function wdLock(){if(S._wdLock&&Date.now()-S._wdLock<1500)return true;S._wdLock=Date.now();return false}
async function brStart(){if(wdLock())return;const a=attOpen();if(!a)return;await dbSet('attendance',a.id,{...a,breaks:[...(a.breaks||[]),{from:new Date().toISOString()}]});await audit('att.break',empName(S.emp));toast('☕ შესვენება დაიწყო')}
async function brEnd(){if(wdLock())return;const a=attOpen();if(!a)return;const now=new Date().toISOString();const br=(a.breaks||[]).map(b=>b.to?b:{...b,to:now});await dbSet('attendance',a.id,{...a,breaks:br});toast('▶ სამუშაოს დაბრუნდი')}
{const _co=checkOut;window._coReal=_co;checkOut=function(){const a=attOpen();if(!a){toast('სამუშაო არ არის დაწყებული');return}const sc=todayShift(S.emp.id,a.date);const now=new Date();const nm=hhmm(now);
  const worked=Math.max(0,(now-new Date(a.in))/60000-brMin(a));let left='';if(sc&&sc.end){let end=new Date(a.date+'T'+sc.end+':00+04:00');if(sc.end<=sc.start)end=new Date(end.getTime()+86400000);const lm=Math.round((end-now)/60000);if(lm>0)left=`ცვლის დასრულებამდე დარჩა <strong>${hm(lm)}</strong> — ეს იქნება ადრე დასრულება.`}
  openModal(`<div class="ci-m"><span class="ci-ic stop">${WD_IC.stop}</span><h2>დავასრულო სამუშაო?</h2><p>დაწყება <strong class="num">${hhmm(a.in)}</strong> · ახლა <strong class="num">${nm}</strong> · ნამუშევარი <strong>${hm(worked)}</strong>${brMin(a)?` · შესვენება ${brMin(a)} წთ`:''}</p>${left?`<p class="small" style="color:var(--warn)">${left}</p>`:''}
  <div class="ci-b"><button class="btn" onclick="closeModal()">✕ არა</button><button class="btn primary" onclick="closeModal();wdFinish()">✓ კი, დავასრულოთ</button></div></div>`)}}
async function wdFinish(){if(wdLock())return;const a=attOpen();if(!a)return;const now=new Date().toISOString();const br=(a.breaks||[]).map(b=>b.to?b:{...b,to:now});/* 2026-12-11: წასვლისას მდებარეობა და მანძილი ობიექტამდე იწერება; ობიექტს გარეთ — მენეჯერს და ადმინებს ეცნობება. წასვლა არასდროს იბლოკება. */let gp=null,gd=null,gn='',gs='';const me=S.emp,gu=(window.gmEmpUnit?gmEmpUnit(byId('units',a.unitId),me):byId('units',a.unitId)),gm=geoMode(gu);if(gm!=='off'&&hasPoint(gu)){toast('ვამოწმებ ლოკაციას…');try{gp=await Promise.race([getPos(true),new Promise(r=>setTimeout(()=>r(null),8000))])}catch(_){gp=null}if(gp){gd=Math.round(dist(gp.lat,gp.lng,gu.lat,gu.lng));gs=geoFenceState(gd,gp.acc,geoRadius(gu));gn=gs==='inside'?'ობიექტის რადიუსში':gs==='outside'?'ობიექტამდე '+gd+' მ · დაშვებული რადიუსი '+geoRadius(gu)+' მ':'GPS-ის სიზუსტე ±'+gp.acc+' მ · ობიექტამდე '+gd+' მ'}else gn=S._posErr||'ადგილმდებარეობა ვერ დადგინდა'}await dbSet('attendance',a.id,{...a,out:now,breaks:br,autoOut:false,outLat:gp?gp.lat:null,outLng:gp?gp.lng:null,outAcc:gp?gp.acc:null,outDist:gd,outNote:gn});await audit('att.out',empName(me));toast('სამუშაო დასრულდა');if(gn&&gn!=='ობიექტის რადიუსში'){try{const mg=empOf(me.managerId),to=new Set();if(mg)to.add(mg.id);(col.users||[]).forEach(x=>{if(x&&x.role==='admin'&&x.employeeId&&x.employeeId!==me.id)to.add(x.employeeId)});const tx=empName(me)+' · '+unitName(a.unitId)+' · '+(gs==='outside'?'სხვა ლოკაციიდან დააფიქსირა წასვლა — ':'წასვლა — ')+gn+(gp?' · რუკა: '+gmap(gp.lat,gp.lng):'');for(const id of to)await notifyM(id,tx,'warn')}catch(_){}}}
async function wdResume(){if(wdLock()||attOpen())return;const a=shiftRecToday()||attMine();if(!a||!a.out)return;const now=new Date().toISOString();await dbSet('attendance',a.id,{...a,breaks:[...(a.breaks||[]),{from:a.out,to:now,resumed:true}],out:null,autoOut:false});toast('▶ სამუშაო გაგრძელდა')}
function wdCanResume(a){if(!a||!a.out)return false;const sc=todayShift(S.emp.id,a.date);if(!sc||!sc.end)return false;let end=new Date(a.date+'T'+sc.end+':00+04:00');if(sc.end<=sc.start)end=new Date(end.getTime()+86400000);return Date.now()<end.getTime()}
function wdControls(){const a=attOpen();if(a){const br=brOpen(a);const brBtn=br?`<button class="btn wd-c-res" onclick="brEnd()">${WD_IC.play}<span>დაბრუნება</span></button>`:`<button class="btn wd-c-br" onclick="brStart()">${WD_IC.cup}<span>შესვენება</span></button>`;const endBtn=`<button class="btn wd-c-end" onclick="checkOut()">${WD_IC.stop}<span>დასრულება</span></button>`;return `<div class="wd-ctl wd-open ${br?'on-break':''}">${br?brBtn+endBtn:endBtn+brBtn}</div>`}
  const t=attMine();if(wdCanResume(t))return `<div class="wd-ctl one"><button class="btn wd-c-res" onclick="wdResume()">${WD_IC.redo}<span>სამუშაოს გაგრძელება</span></button></div>`;return ''}
{const _r=render;render=function(){_r();if(!S.emp||S.view!=='home')return;const b=document.querySelector('.main button[onclick="checkOut()"]');const a=attOpen(),t=attMine();
  if(b&&!b.closest('.wd-ctl')){b.outerHTML=wdControls()}
  else if(!b&&t&&t.out&&wdCanResume(t)){const host=document.querySelector('.main .wd');if(host&&!host.querySelector('.wd-ctl'))host.insertAdjacentHTML('beforeend',wdControls())}
  if(a&&brOpen(a)){const p=document.querySelector('.main .wd-pill.ok');if(p){p.className='wd-pill brk';p.textContent='☕ შესვენებაზე'}}
  const kv=document.querySelector('.main .wd-mid');const bm=brMin(a||t);if(kv&&bm&&!kv.querySelector('.wd-brk'))kv.insertAdjacentHTML('beforeend',`<div class="wd-kv wd-brk"><span>შესვენება</span><strong class="num">${bm} წთ</strong></div>`)}}
/* auto-finish also closes an open break */
{const _ac=attAutoClose;attAutoClose=async function(){await _ac();for(const a of col.attendance.filter(a=>a.out&&a.autoOut&&(a.breaks||[]).some(b=>!b.to))){if(!isMgr()&&a.employeeId!==S.emp.id)continue;await dbSet('attendance',a.id,{...a,breaks:a.breaks.map(b=>b.to?b:{...b,to:a.out})})}}}
/* start: guard against a double tap turning into an instant finish */
{const _cr=window._ciReal;window._ciReal=async function(){if(wdLock())return;S._wdLock=Date.now()+2000;return _cr()}}
/* ===================== V3.52: automatic overtime + confirmation for every work-day button ===================== */
const OT_MIN=30; /* minutes outside the shift that count as overtime */
const otRound=m=>Math.max(0.25,Math.round(m/60*4)/4);
function otApprover(e){if(e.managerId&&e.managerId!==e.id)return e.managerId;const adm=col.users.find(u=>u.role==='admin'&&u.employeeId!==e.id)||col.users.find(u=>u.role==='admin');return adm?adm.employeeId:null}
async function otCreate(a,hours,why){const e=empOf(a.employeeId);if(!e)return null;const id=uid();
  await dbSet('applications',id,{type:'overtime',employeeId:e.id,from:a.date,to:a.date,hours,days:0,comp:'money',reason:why,status:'pending',createdAt:new Date().toISOString(),approverId:otApprover(e),byId:e.id,comments:[],auto:true,attId:a.id,history:[H('ავტომატურად დაფიქსირდა: '+why)]});return id}
async function otUpdate(id,hours,why){const x=byId('applications',id);if(!x)return;if(x.hours===hours&&x.reason===why)return;await dbSet('applications',id,{...x,hours,reason:why,history:[...(x.history||[]),H(`საათები განახლდა: ${hours} სთ`)]})}
/* start without a shift = overtime from the first minute */
async function otOnStart(a){if(!a||a.otAppId)return;const sc=todayShift(a.employeeId,a.date);if(sc)return;
  const id=await otCreate(a,0.25,`ცვლის გარეშე მუშაობა · დაწყება ${hhmm(a.in)} (მიმდინარე)`);if(id){const f=byId('attendance',a.id)||a;await dbSet('attendance',a.id,{...f,otAppId:id,ot:true})}}
/* finish: count the real overtime */
async function otOnFinish(a){const sc=todayShift(a.employeeId,a.date);const inT=new Date(a.in),outT=new Date(a.out);const br=brMin(a);
  if(a.otAppId||!sc){const m=Math.max(0,(outT-inT)/60000-br);const why=`ცვლის გარეშე მუშაობა · ${hhmm(a.in)}–${hhmm(a.out)}${br?` · შესვენება ${br} წთ`:''}`;
    if(a.otAppId)await otUpdate(a.otAppId,otRound(m),why);else{const id=await otCreate(a,otRound(m),why);if(id)await dbSet('attendance',a.id,{...byId('attendance',a.id),otAppId:id,ot:true})}return}
  let st=new Date(a.date+'T'+sc.start+':00+04:00'),en=new Date(a.date+'T'+sc.end+':00+04:00');if(sc.end<=sc.start)en=new Date(en.getTime()+86400000);
  const before=Math.max(0,(Math.min(st,outT)-inT)/60000),after=Math.max(0,(outT-Math.max(en,inT))/60000);const m=(before>=OT_MIN?before:0)+(after>=OT_MIN?after:0);
  const parts=[before>=OT_MIN?`ცვლამდე ${hhmm(a.in)}–${outT<st?hhmm(a.out):sc.start}`:'',after>=OT_MIN?`ცვლის შემდეგ ${inT>en?hhmm(a.in):sc.end}–${hhmm(a.out)}`:''].filter(Boolean).join(', ');
  if(a.otExtraId){if(m)await otUpdate(a.otExtraId,otRound(m),'ცვლის გარეთ მუშაობა · '+parts);return}
  if(m){const id=await otCreate(a,otRound(m),'ცვლის გარეთ მუშაობა · '+parts);if(id)await dbSet('attendance',a.id,{...byId('attendance',a.id),otExtraId:id,ot:true})}}
{const _ds=dbSet;dbSet=async function(c,id,data){const old=c==='attendance'?byId(c,id):null;const r=await _ds(c,id,data);
  if(c==='attendance'&&data&&data.in&&data.out&&(!old||!old.out)){const a=byId('attendance',id)||{...data,id};otOnFinish(a).catch(e=>console.warn('ot',e))}return r}}
/* start: after the real check-in, register overtime when there is no shift */
{const _cr=window._ciReal;window._ciReal=async function(){const r=await _cr();const a=attOpen();if(a)await otOnStart(a);return r}}
/* confirmation for every button */
function wdAsk(kind,title,text,fn,yes){const ic={br:WD_IC.cup,res:WD_IC.play,redo:WD_IC.redo}[kind]||WD_IC.play;
  openModal(`<div class="ci-m"><span class="ci-ic ${kind}">${ic}</span><h2>${title}</h2><p>${text}</p><div class="ci-b"><button class="btn" onclick="closeModal()">✕ არა</button><button class="btn primary" onclick="closeModal();${fn}">✓ ${yes}</button></div></div>`)}
{const _bs=brStart,_be=brEnd,_rs=wdResume;window._brStart=_bs;window._brEnd=_be;window._wdResume=_rs;
  brStart=function(){const now=hhmm(Date.now());wdAsk('br','გავიდე შესვენებაზე?',`შესვენება დაიწყება ახლა, <strong class="num">${now}</strong>-ზე. დაბრუნებისას დააჭირე „დაბრუნებას“.`,'_brStart()','კი, შესვენებაზე')};
  brEnd=function(){const a=attOpen();const b=a&&(a.breaks||[]).find(x=>!x.to);const m=b?Math.round((Date.now()-new Date(b.from))/60000):0;wdAsk('res','დავბრუნდე სამუშაოზე?',`შესვენება გრძელდება <strong>${m} წთ</strong> (${b?hhmm(b.from):''}-დან).`,'_brEnd()','კი, ვბრუნდები')};
  wdResume=function(){const a=shiftRecToday()||attMine();wdAsk('redo','გავაგრძელო სამუშაო?',`სამუშაო დასრულდა <strong class="num">${a&&a.out?hhmm(a.out):''}</strong>-ზე. შუალედი შესვენებად ჩაიწერება.`,'_wdResume()','კი, ვაგრძელებ')}}
/* start-work modal: say when it will be overtime */
{const _ci=checkIn;checkIn=function(){_ci();const plan=checkInPlan(),sc=plan.schedule;if(!sc&&S.modal&&S.modal.includes('ci-m')){S.modal=S.modal.replace('სამუშაო ავტომატურად დასრულდება 9 საათში, თუ თავად არ დაასრულებ.','<strong style="color:var(--warn)">ეს ჩაიწერება ზეგანაკვეთურად</strong> — დაწყებისა და დასრულების დრო ავტომატურად დაფიქსირდება და მენეჯერთან გაიგზავნება.').replace('დავიწყო სამუშაო?','დავიწყო ზეგანაკვეთური სამუშაო?');render()}
  else if(sc&&S.modal&&S.modal.includes('ci-m')){if(Date.now()<plan.start){S.modal=S.modal.replace('</p><p class="small muted">',`</p><p class="small" style="color:var(--warn)">ცვლამდე დაწყებული დრო (${OT_MIN} წთ-ზე მეტი) ზეგანაკვეთურად ჩაიწერება.</p><p class="small muted">`);render()}}}}
/* home card: start button on a day without a shift, and an "overtime" badge */
{const _r=render;render=function(){_r();if(!S.emp||S.view!=='home')return;const host=document.querySelector('.main .wd');if(!host)return;const t=attMine();const td=todayISO();
  const leave=col.applications.find(a=>a.employeeId===S.emp.id&&a.status==='approved'&&!APP_TYPES[a.type].hours&&a.from<=td&&a.to>=td);
  if(!t&&!todayShift(S.emp.id,td)&&!host.querySelector('.wd-otb'))host.insertAdjacentHTML('beforeend',`<div class="wd-ctl one wd-otb"><button class="btn wd-c-ot" onclick="checkIn()">${WD_IC.play}<span>ზეგანაკვეთურის დაწყება</span></button></div>`);
  const a=attOpen()||t;if(a&&a.ot&&!host.querySelector('.wd-otp')){const top=host.querySelector('.wd-top>div:last-child, .wd-pill');if(top)top.insertAdjacentHTML('afterend','<span class="wd-pill wd-otp">⏱ ზეგანაკვეთური</span>')}}}
/* ===================== V3.53: finishing early — suggest using the unused break first ===================== */
{const _co=checkOut;checkOut=function(){_co();const a=attOpen();if(!a||!S.modal||!S.modal.includes('დავასრულო სამუშაო?'))return;const sc=todayShift(a.employeeId,a.date);if(!sc||brOpen(a))return;
  let end=new Date(a.date+'T'+sc.end+':00+04:00');if(sc.end<=sc.start)end=new Date(end.getTime()+86400000);const leftM=Math.round((end-Date.now())/60000);if(leftM<=0)return;
  const allow=sc.breakMin!=null?+sc.breakMin:60;const used=brMin(a);const rem=Math.max(0,allow-used);if(rem<5)return;const use=Math.min(rem,leftM);
  const box=`<div class="ci-tip"><span>☕</span><div><strong>შესვენება ჯერ არ გამოგიყენებია — ${rem} წთ დაგრჩა.</strong><br>თუ ახლა წახვალ, ადრე წასვლა შეიძლება ნაკლებ საათად ჩაგეთვალოს. შეგიძლია ჯერ შესვენება გამოიყენო${use<rem?` (${use} წთ)`:''} და შემდეგ დაასრულო.</div></div>`;
  S.modal=S.modal.replace('<div class="ci-b">',box+`<button class="btn ci-brk" onclick="closeModal();_brStart()">☕ ჯერ შესვენება გამოვიყენებ</button><div class="ci-b">`);render()}}
/* overtime badge under the subtitle, not squeezed into the title row */
{const _r=render;render=function(){_r();const p=document.querySelector('.main .wd .wd-otp');const sub=document.querySelector('.main .wd .wd-sub');if(p&&sub&&p.previousElementSibling!==sub){p.remove();sub.insertAdjacentElement('afterend',p)}}}
/* ===================== V3.54: leave block ≤ 5 working days, legal-safe cover plan, rest checks, GPS minimisation, app rules page ===================== */
const LEAVE_BLOCK_TYPES=new Set(['paid','unpaid']);
const leaveMax=()=>{const v=settings().leaveMaxBlock;return v!=null?+v:5};
const leaveSpanMax=()=>leaveMax()+4; /* 5 working days = up to 9 calendar days with both weekends */
function leaveBlockErr(t,from,to){if(!LEAVE_BLOCK_TYPES.has(t)||!from||!to||to<from)return '';const w=workDays(from,to),c=daysBetween(from,to)+1;
  if(w>leaveMax())return `ერთ ჯერზე შვებულება მაქსიმუმ ${leaveMax()} სამუშაო დღეა (არჩეულია ${w}).`;
  if(c>leaveSpanMax())return `ერთი შვებულება ${leaveSpanMax()} კალენდარულ დღეზე მეტი ვერ იქნება (არჩეულია ${c}).`;return ''}
{const _s=submitApp;submitApp=async function(f){const t=val('at');const e=leaveBlockErr(t,val('af'),val('at2'));if(e){toast(e);return}return _s(f)}}
{const _c=appCheck;appCheck=function(){_c();const t=val('at');const e=leaveBlockErr(t,val('af'),val('at2'));const box=document.getElementById('app-check');if(!box)return;
  if(LEAVE_BLOCK_TYPES.has(t))box.insertAdjacentHTML('beforeend',`<div class="lv-rule ${e?'bad':''}">${e?'⚠ '+esc(e):`ერთ ჯერზე — მაქს. ${leaveMax()} სამუშაო დღე (${leaveSpanMax()} კალენდარული დღე შაბათ-კვირების ჩათვლით).`}</div>`)}}

/* ---------- rest rules (Labour Code art. 24) ---------- */
const shSpan=(d,sid)=>{const sc=byId('schedules',sid)||(sid===SH_M?{start:'09:00',end:'18:00'}:sid===SH_E?{start:'16:30',end:'01:30'}:null);if(!sc||!sc.start)return null;const st=new Date(d+'T'+sc.start+':00+04:00');let en=new Date(d+'T'+(sc.end||sc.start)+':00+04:00');if(en<=st)en=new Date(en.getTime()+86400000);return [st,en]};
function restIssues(empId,d,sid,override){const get=x=>{if(override&&x in override)return override[x];const s=shiftAt(empId,x);return s?s.scheduleId:null};
  const out=[];if(!sid)return out;const me=shSpan(d,sid);if(!me)return out;
  const pv=get(addDays(d,-1)),nx=get(addDays(d,1));const p=pv&&shSpan(addDays(d,-1),pv),n=nx&&shSpan(addDays(d,1),nx);
  if(p&&(me[0]-p[1])/3600000<12)out.push(`წინა ცვლიდან დასვენება ${Math.round((me[0]-p[1])/360000)/10} სთ (< 12)`);
  if(n&&(n[0]-me[1])/3600000<12)out.push(`შემდეგ ცვლამდე დასვენება ${Math.round((n[0]-me[1])/360000)/10} სთ (< 12)`);
  let run=1;for(let i=1;i<7&&get(addDays(d,-i));i++)run++;for(let i=1;i<7&&get(addDays(d,i));i++)run++;if(run>=7)out.push(`${run} დღე ზედიზედ დასვენების გარეშე (კვირაში ≥ 24 სთ დასვენება სავალდებულოა)`);
  return out}
{const _ss=setShift;setShift=async function(empId,d,sid){const iss=restIssues(empId,d,sid);if(iss.length){toast('⚠ შრომის კოდექსი (მუხ. 24): '+iss[0]+'. ცვლა არ ჩაიწერა.');render();return}return _ss(empId,d,sid)}}
/* ---------- cover plan that keeps 12 h / 24 h rest ---------- */
coverPlan=function(a){const e=empOf(a.employeeId);if(!e)return null;const mates=activeEmps().filter(x=>x.unitId===e.unitId&&x.id!==e.id).sort((x,y)=>empName(x).localeCompare(empName(y)));
  if(APP_TYPES[a.type]&&APP_TYPES[a.type].hours){const d=a.from;const av=mates.filter(m=>!onLeave(m.id,d)).slice(0,2);return {required:av.map(m=>m.id),answers:{},plan:[],applied:false,hourly:true,note:av.length?'საათობრივი გასვლა — კოლეგა ადასტურებს, რომ დაფარავს ამ დროს; გრაფიკი არ იცვლება':'ობიექტზე სხვა თანამშრომელი არ არის'}}
  const days=dayRange(a.from,a.to);const plan=[];const ov={};mates.forEach(m=>ov[m.id]={});const notes=[];
  days.forEach(d=>{const own=shiftAt(e.id,d);if(own)plan.push({e:e.id,d,s:null,prev:own.scheduleId,prevUnitId:own.unitId||null})});
  if(plannedLeave(a)&&leaveCoverDays(a).every(({unit,day})=>plannedCoverage(unit,day,[],{employeeId:a.employeeId,from:a.from,to:a.to||a.from})==='covered'))
    return {required:[],answers:{},plan,applied:false,note:''};
  const av=mates.filter(m=>days.every(d=>!onLeave(m.id,d))).slice(0,2);
  if(!av.length)return {required:[],answers:{},plan,applied:false,note:'ობიექტზე სხვა თანამშრომელი არ არის'};
  /* fixed roles for the whole period (no evening→morning switch); choose the order with fewer rest problems at the edges */
  const prevKind=m=>kindOf(col.shifts.find(s=>s.employeeId===m.id&&s.date===addDays(a.from,-1)));
  let roles=av.length===1?[[av[0],SH_M]]:[[av[0],SH_M],[av[1],SH_E]];if(av.length===2&&prevKind(av[0])==='e'&&prevKind(av[1])!=='e')roles=[[av[1],SH_M],[av[0],SH_E]];
  roles.forEach(([m,s])=>days.forEach(d=>ov[m.id][d]=s));
  /* weekly rest: give each colleague a free day when a 7-day run would appear; never both on the same day */
  const taken=new Set();
  roles.forEach(([m,s])=>{for(let guard=0;guard<4;guard++){const bad=days.find(d=>restIssues(m.id,d,ov[m.id][d],ov[m.id]).some(x=>x.includes('ზედიზედ')));if(!bad)break;
      const cand=days.filter(d=>ov[m.id][d]&&!taken.has(d)).sort((x,y)=>Math.abs(daysBetween(bad,x))-Math.abs(daysBetween(bad,y)));const pick=cand.find(d=>{const t={...ov[m.id],[d]:null};return !days.some(x=>t[x]&&restIssues(m.id,x,t[x],t).some(y=>y.includes('ზედიზედ')))})||cand[0];if(!pick)break;
      ov[m.id][pick]=null;taken.add(pick);notes.push(`${empName(m)} ისვენებს ${fmt(pick).slice(0,5)}-ს — ამ დღეს ${s===SH_M?'დილა':'საღამო'} დაუფარავია`)}});
  /* 12 h between shifts at the edges */
  roles.forEach(([m])=>days.forEach(d=>{if(ov[m.id][d]&&restIssues(m.id,d,ov[m.id][d],ov[m.id]).some(x=>x.includes('< 12'))){ov[m.id][d]=null;notes.push(`${empName(m)} — ${fmt(d).slice(0,5)} ცვლა არ ჩაიწერა (12-საათიანი დასვენება)`)}}));
  roles.forEach(([m])=>days.forEach(d=>{const cur=shiftAt(m.id,d);const prev=cur?cur.scheduleId:null;const s=ov[m.id][d]||null;if(prev!==s&&(s||prev))plan.push({e:m.id,d,s,prev,prevUnitId:cur?.unitId||null})}));
  const req=roles.map(r=>r[0].id).filter(id=>!plannedLeave(a)||plan.some(p=>p.e===id));
  return {required:req,answers:{},plan,applied:false,note:[mates.length<2?'ობიექტზე მხოლოდ ერთი კოლეგაა — საღამო ცარიელი რჩება.':'',notes.length?'დასვენების დაცვა (შრ. კოდ. მუხ. 24): '+notes.join('; ')+'.':''].filter(Boolean).join(' ')}};
/* colleagues never see the medical reason */
const typeForMate=t=>['sick','decret'].includes(t)?'არასამუშაო დღეები':(APP_TYPES[t]||{l:t}).l;
{const _n=notify;notify=async function(to,text,type,extra){if(extra&&extra.cover&&S._appCtx){const a=byId('applications',S._appCtx);if(a&&['sick','decret'].includes(a.type))text=text.split(APP_TYPES[a.type].l).join(typeForMate(a.type))}return _n(to,text,type,extra)}}
{const _cm=coverModal;coverModal=function(id){_cm(id);const a=byId('applications',id);if(a&&isCoverMate(a)&&['sick','decret'].includes(a.type)&&S.modal){S.modal=S.modal.split(esc(APP_TYPES[a.type].l)).join(typeForMate(a.type));render()}}}
{const _se=smsEmit;smsEmit=async function(ev,key,ctx,subj,gk){if(ctx&&ctx.ტიპი&&/^(ბიულეტენი|დეკრეტი)/.test(ctx.ტიპი))ctx={...ctx,ტიპი:'არასამუშაო დღეები'};return _se(ev,key,ctx,subj,gk)}}
/* ---------- GPS: keep only "at the object or not" and the distance ---------- */
{const _ds=dbSet;dbSet=async function(c,id,data){if(c==='attendance'&&data&&('lat' in data||'lng' in data)){data={...data};delete data.lat;delete data.lng}return _ds(c,id,data)}}

/* ---------- app usage rules ---------- */
const RULES_VER='2026-11-02';
function rulesView(){const s=settings();const L=leaveMax(),LS=leaveSpanMax();const ack=col.acks.find(a=>a.docId==='app_rules_'+RULES_VER&&a.employeeId===S.emp.id);
  const sec=(ic,t,body)=>`<section class="ru-s"><h2><span class="ru-i">${ic}</span>${t}</h2>${body}</section>`;
  const acks=isAdmin()?activeEmps().map(e=>[e,col.acks.find(a=>a.docId==='app_rules_'+RULES_VER&&a.employeeId===e.id)]):[];
  return `<div class="ru">
  <div class="ru-hero"><div><h1>CHIDO HR — მოხმარების წესი</h1><p>რედაქცია ${fmt(RULES_VER)} · ვრცელდება ${esc(coName())}-ის ყველა თანამშრომელზე, მენეჯერსა და ადმინისტრატორზე</p></div>${ack?`<span class="ru-ok">✓ გაეცანი ${fmt(tbDay(ack.at))}</span>`:`<button class="btn primary" onclick="rulesAck()">გავეცანი და ვეთანხმები</button>`}</div>
  <nav class="ru-toc">${['1 ზოგადი','2 სამუშაო დრო','3 დაწყება, შესვენება, დასრულება','4 ზეგანაკვეთური','5 შვებულება','6 ბიულეტენი და დეკრეტი','7 ცვლის გაცვლა და ჩანაცვლება','8 განაცხადები და შეტყობინებები','9 SMS','10 პერსონალური მონაცემები','11 შენი უფლებები','12 ანგარიში და უსაფრთხოება','13 ადმინისტრატორი და მენეჯერი','14 დარღვევა და კონტაქტი'].map((x,i)=>`<a href="#ru${i+1}" onclick="event.preventDefault();document.getElementById('ru${i+1}').scrollIntoView({behavior:'smooth'})">${x}</a>`).join('')}</nav>
  <div id="ru1">${sec('📘','1. ზოგადი',`<p>CHIDO HR არის ${esc(coName())}-ის შიდა სისტემა სამუშაო გრაფიკის, დასწრების, შვებულებების, განაცხადების, ხელფასის ფურცლისა და შეტყობინებების სამართავად. სისტემა მუშაობს საქართველოს <a href="https://matsne.gov.ge/ka/document/view/1155567" target="_blank" rel="noopener">შრომის კოდექსისა</a> და <a href="https://matsne.gov.ge/ka/document/view/5827307" target="_blank" rel="noopener">„პერსონალურ მონაცემთა დაცვის შესახებ“ კანონის</a> ფარგლებში. თუ ეს წესი და კანონი ერთმანეთს ეწინააღმდეგება, მოქმედებს კანონი და შრომითი ხელშეკრულება.</p><p>სისტემაში შესვლით ადასტურებ, რომ გაეცანი ამ წესს. წესის ცვლილებისას სისტემა ხელახლა გთხოვს გაცნობას.</p><p class="ru-hl"><b>სტუმრის ვიზიტი:</b> სამუშაო ადგილზე ნებისმიერი გარეშე პირის — თუნდაც ოჯახის წევრის — ვიზიტი წინასწარ უნდა შეთანხმდეს მენეჯერთან ან ადმინისტრაციასთან. შეუთანხმებელი ვიზიტი დაუშვებელია.</p><p class="ru-hl"><b>გარე პირის ინტერესი ან შემოთავაზება:</b> თუ რომელიმე მომხმარებელი ან სხვა გარე პირი დაინტერესდება რომელიმე თანამშრომლით, აქვს შემოთავაზება ან ბარტერი, ან სჭირდება დახმარება — ასეთი საკითხი პირადად არ წყდება. თანამშრომელი პირად მონაცემს არ გასცემს და პირად შეთანხმებას არ დებს; ის პირს გადაამისამართებს კომპანიის <b>ოფიციალურ არხებზე</b> (კომპანიის ტელეფონი, Facebook და სხვა ოფიციალური გვერდი) ან მისცემს საკონტაქტო ნომერს <b>ხელმძღვანელთან დასაკავშირებლად</b>. სამსახურებრივ ან კომპანიასთან დაკავშირებულ ნებისმიერ საკითხზე კომუნიკაცია მხოლოდ ოფიციალური არხებით მიმდინარეობს.</p>`)}</div>
  <div id="ru2">${sec('⏱','2. სამუშაო დრო და დასვენება',`<ul><li>კვირის ნორმა — <b>${s.workWeek||40} საათი</b> (შრ. კოდ. მუხ. 24(2)).</li><li>ცვლები: <b>დილა 09:00–18:00</b>, <b>საღამო 16:30–01:30</b>; ობიექტზე 09:00–12:00 ერთი თანამშრომელი მაინც უნდა იყოს.</li><li>6 საათზე გრძელ ცვლაში — <b>შესვენება 60 წუთი</b>; შესვენება სამუშაო დროში არ ითვლება (მუხ. 24(1), 24(5)).</li><li>ორ ცვლას შორის — <b>მინიმუმ 12 საათი დასვენება</b> (მუხ. 24(4)). მაგ.: საღამოს ცვლის შემდეგ (01:30) მეორე დღეს დილის ცვლა არ ინიშნება.</li><li>ყოველ 7 დღეში — <b>მინიმუმ 24 საათი უწყვეტი დასვენება</b> (მუხ. 24(7)).</li><li>22:00–06:00 ღამის დროა. ორსულ, ახლად მშობიარე და მეძუძურ თანამშრომელს ღამის სამუშაო არ ენიშნება (მუხ. 28) — შეატყობინე HR-ს, რომ მენეჯერმა გრაფიკში გაითვალისწინოს.</li><li>სისტემა არ გაძლევს უფლებას, ჩაწერო ცვლა, რომელიც 12-საათიან ან კვირეულ დასვენებას არღვევს.</li><li>ნამუშევარი დრო ყოველდღიურად აღირიცხება; ყოველთვიურ ტაბელს ხედავ „გრაფიკი და დრო → ტაბელში“ (მუხ. 24(11)).</li></ul>`)}</div>
  <div id="ru3">${sec('▶','3. სამუშაოს დაწყება, შესვენება, დასრულება',`<ul><li class="ru-hl"><b>შესვენება (კომპანიის კეთილი ნება):</b> 9-საათიან ცვლაში 1 სთ 30 წთ დასვენება გეკუთვნის ორიდან ერთი გზით: <b>ა)</b> შუადღეს გადი შესვენებაზე <b>მაქსიმუმ 1 საათით</b> და ცვლას ჩვეულებრივ დაასრულებ; <b>ბ)</b> თუ შესვენებას არ გამოიყენებ და <b>გადაბმულად იმუშავებ 7 სთ 30 წთ</b>, შეგიძლია <b>1 სთ 30 წთ-ით ადრე წახვიდე</b> — ეს ადრე წასვლად არ ჩაითვლება. დაწესებულ დროზე მეტი შესვენების უფლება არ გაქვს: გადაჭარბება ფიქსირდება და მენეჯერს ეცნობება.</li><li class="ru-hl"><b>დაგვიანება:</b> თუ ცვლის დაწყებიდან 5 წუთზე მეტით აგვიანებ, „სამუშაოს დაწყებისას“ მიზეზის მითითება სავალდებულოა. მენეჯერი აფასებს — <b>საპატიო</b> ან <b>არასაპატიო</b>; გადაწყვეტილება შეტყობინებით მოგივა და ჩანს „დაგვიანებების“ ჩანართში.</li><li>ბარათზე ორი ღილაკია: <b>„ცვლის დაწყება“</b> — გრაფიკით დანიშნული ცვლისთვის და <b>„დამატებითი“</b> — ცვლის გარეთ სამუშაოსთვის (მიზეზით, მენეჯერის დადასტურებით).</li><li><b>თუ ცვლას ადრე იწყებ, სამუშაო დრო აითვლება ცვლის დაწყების დროიდან</b> (მაგ.: მოხვედი 08:40-ზე, ცვლა 09:00-ზე — დრო აითვლება 09:00-დან). ფაქტობრივი მოსვლის დრო მაინც ინახება.</li><li>სამუშაოს დაწყება, შესვენებაზე გასვლა, დაბრუნება, დასრულება და გაგრძელება <b>ყოველთვის დადასტურებას ითხოვს</b> („კი / არა“) — შემთხვევით დაჭერა არ ჩაითვლება. გამონაკლისი: „დამატებითი“ სამუშაო „დასრულებით“ პირდაპირ სრულდება.</li><li>ადრე დასრულებისას, თუ შესვენება ჯერ არ გამოგიყენებია, სისტემა გირჩევს ჯერ შესვენების გამოყენებას — ადრე წასვლა შეიძლება ნაკლებ საათად ჩაგეთვალოს.</li><li><b>დასრულებაზე დაჭერა სავალდებულო არ არის.</b> ცვლა ავტომატურად სრულდება ცვლის დასრულების დროს; „დამატებითი“ — არჩეულ დროს; „როცა მოვრჩები“ არჩევისას თავად აჭერ „დასრულებას“, თუ დაგავიწყდა — 8 საათში. „დასრულება“ საჭიროა მხოლოდ ადრე წასვლისას. თუ რეალურად მეტხანს მუშაობდი, შეატყობინე მენეჯერს — ჩანაწერი გასწორდება.</li><li>დასრულების შემდეგ, ცვლის ბოლომდე, შეგიძლია „სამუშაოს გაგრძელება“; შუალედი შესვენებად ჩაიწერება.</li><li>დაწყებისას სისტემა ამოწმებს, ობიექტზე ხარ თუ არა. <b>ზუსტი კოორდინატები არ ინახება</b> — მხოლოდ „ობიექტზე / ობიექტს გარეთ“ და მანძილი მეტრებში. თუ ობიექტზე ლოკაცია მითითებულია, <b>სამუშაოს დაწყება შეიძლება მხოლოდ ობიექტის რადიუსში</b> (რადიუსს მეტრებში ადმინისტრატორი ადგენს). ამისთვის ტელეფონზე ჩართე ლოკაცია (Android-ზე — „Google ლოკაციის სიზუსტე“) და მიეცი აპს ნებართვა.</li><li>დაგვიანება (ცვლის დაწყებიდან ${smsCfg().lateMin} წუთზე მეტი) და გამოუცხადებლობა მენეჯერს ეცნობება.</li></ul>`)}</div>
  <div id="ru4">${sec('⏰','4. ზეგანაკვეთური',`<ul><li>ზეგანაკვეთური არის კვირის ნორმაზე მეტი, მხარეთა შეთანხმებით შესრულებული სამუშაო და ანაზღაურდება გაზრდილი განაკვეთით (×${s.overtimeRate||1.25}) ან დამატებითი დასვენებით (მუხ. 27).</li><li>ცვლის გარეთ მუშაობისთვის არის ღილაკი <b>„დამატებითი“</b>. მისი დაწყებისას <b>მიზეზის მითითება სავალდებულოა</b>; დაწყებისა და დასრულების დრო ავტომატურად იწერება.</li><li>ცვლის დასრულების შემდეგ 30 წუთზე მეტი დარჩენაც ზეგანაკვეთურად ჩაიწერება.</li><li>ასეთი განაცხადი მენეჯერთან მიდის დასადასტურებლად; ანაზღაურდება დადასტურების შემდეგ.</li><li>ორსულ, ახლად მშობიარე, მეძუძურ, შეზღუდული შესაძლებლობის მქონე პირს და 3 წლამდე ბავშვის მშობელს ზეგანაკვეთური მხოლოდ მათი თანხმობით შეიძლება (მუხ. 27(6)).</li></ul>`)}</div>
  <div id="ru5">${sec('🌴','5. შვებულება',`<ul><li>ანაზღაურებადი შვებულება — <b>${s.paidDays||24} სამუშაო დღე</b> წელიწადში, უხელფასო — <b>${s.unpaidDays||15} დღე</b> (მუხ. [დასადასტურებელია]). შვებულების მოთხოვნის უფლება ჩნდება 11 თვის მუშაობის შემდეგ (მუხ. [დასადასტურებელია]); მანამდე — მხოლოდ მხარეთა შეთანხმებით.</li><li class="ru-hl"><b>დაგროვება დასაქმების დღიდან:</b> სამუშაო წელი იწყება მიღების თარიღიდან; ყოველ სრულ თვეზე ემატება ${Math.round((s.paidDays||24)/12*10)/10} დღე. „განაცხადები → ჩემი“-ში ჩანს: დაგროვდა, გამოყენებული, დარჩა და როდის სრულდება სამუშაო წელი. სამუშაო წლის ბოლოს გამოუყენებელი დღეები მომდევნო წელზე გადადის მხოლოდ მენეჯერის გადადებით და თანამშრომლის თანხმობით.</li><li><b>მენეჯერის დაგეგმვა:</b> მენეჯერს აქვს ყველა თანამშრომლის შვებულების კალენდარი და შეუძლია პერიოდის შეთავაზება — შვებულება დადასტურდება მხოლოდ თანამშრომლის თანხმობით. უარის ან გადადებისას მენეჯერი ვალდებულია მიუთითოს კონკრეტული მიზეზი; გადადებისას — ახალი თარიღიც. გადატანა საჭიროებს თანამშრომლის თანხმობას; ზედიზედ ორი წლით გადატანა დაუშვებელია (მუხ. [დასადასტურებელია]).</li><li>ანაზღაურებადი (მინ. 24 სამუშაო დღე) და უხელფასო (მინ. 15 კალენდარული დღე) შვებულება ცალ-ცალკე აღირიცხება.</li><li class="ru-hl"><b>ერთ ჯერზე შვებულება შეიძლება მაქსიმუმ ${L} სამუშაო დღით</b> — ეს შაბათ-კვირების ჩათვლით არაუმეტეს <b>${LS} კალენდარული დღეა</b> (მაგ.: შაბათიდან მომდევნო კვირის კვირამდე). წლიური ${s.paidDays||24} დღე ამით არ მცირდება — შვებულება რამდენიმე ნაწილად გამოიყენება. სისტემა უფრო გრძელ განაცხადს არ მიიღებს.</li><li>ანაზღაურებადი შვებულება ითხოვება მინიმუმ 1 დღით ადრე, უხელფასო — სასურველია 2 კვირით ადრე [დასადასტურებელია: მუხ. 32–33].</li><li>შვებულების დროს ობიექტზე დარჩენილი 2 კოლეგა ჯერ ადასტურებს ჩანაცვლებას, შემდეგ — მენეჯერი. სისტემა ჩანაცვლების გრაფიკს ისე ადგენს, რომ 12-საათიანი და კვირეული დასვენება დაცული იყოს; თუ ეს შეუძლებელია, შესაბამისი ცვლა დაუფარავად რჩება და მენეჯერი ეძებს სხვა გამოსავალს.</li><li>დადასტურებული შვებულების დღეები გრაფიკში ავტომატურად ჩანს და იქ ცვლა არ ინიშნება.</li></ul>`)}</div>
  <div id="ru6">${sec('🩺','6. ბიულეტენი და დეკრეტი',`<ul><li>ბიულეტენი ჯანმრთელობის მონაცემია — მის ტიპს ხედავენ მხოლოდ შენი მენეჯერი, HR და ადმინისტრატორი. კოლეგები ხედავენ მხოლოდ „არასამუშაო დღეებს“, მიზეზის გარეშე.</li><li>დეკრეტული შვებულება — 126 კალენდარული დღე (გართულებისას 143) და სულ 730 დღემდე [დასადასტურებელია: მუხ. 37, 39; ანაზღაურებადი დღეების რაოდენობა — 126 თუ 183]. დაბრუნებისას გიბრუნდება იგივე სამუშაო იგივე პირობებით (მუხ. 20(8)).</li><li>სამედიცინო დოკუმენტი სისტემაში არ იტვირთება — წარუდგინე HR-ს.</li></ul>`)}</div>
  <div id="ru7">${sec('🔄','7. ცვლის გაცვლა და ჩანაცვლება',`<ul><li><b>ფულადი ანაზღაურებით:</b> თუ კოლეგა იმ დღეს ისვენებს, შეგიძლია ცვლა გადასცე ფულით — კოლეგა მუშაობს შენს ცვლაში, შეთანხმებული თანხა თვის უწყისში მას ემატება, შენ გაკლდება. საჭიროა კოლეგის თანხმობა და მენეჯერის დადასტურება; დასვენების წესები იგივეა.</li><li>გაცვლის მოთხოვნა ჯერ კოლეგასთან მიდის, შემდეგ — მენეჯერთან. ისტორიაში ჩანს ვინ ითხოვა, ვინ დაეთანხმა, ვინ დაადასტურა და როდის.</li><li><b>მუდმივი გაცვლა:</b> „ახალი განაცხადი → მუდმივი გაცვლა“ — კოლეგასთან შეთანხმებით არჩეული დღიდან ერთმანეთის გრაფიკზე გადადიხართ სამუდამოდ (მაგ. შენ ყოველთვის საღამოს ხარ, ის — დილას), ავტომატური გრაფიკის ჩათვლით. ჯერ კოლეგა ეთანხმება, შემდეგ მენეჯერი ადასტურებს; ავტომატურად არ დასტურდება.</li><li>გაცვლა არ დადასტურდება, თუ არღვევს 09:00–12:00 დაფარვას ან 12-საათიან / კვირეულ დასვენებას.</li><li>შედეგი ორივე მხარეს ეცნობება შეტყობინებით (და SMS-ით, თუ ჩართულია).</li></ul>`)}</div>
  <div id="ru8">${sec('🔔','8. განაცხადები და შეტყობინებები',`<ul><li>ყველა განაცხადი, პასუხი, კომენტარი და გაცვლა „შეტყობინებებში“ შემოდის; იქიდანვე დასტურდება ან უარიყოფა.</li><li>შეტყობინება წაკითხულად ინიშნება, როცა გახსნი ან მასზე გადაწყვეტილებას მიიღებ.</li><li>„წაკითხული“ შიდა სტატუსია და SMS-ის გაგზავნის სტატუსისგან დამოუკიდებელია.</li><li><b>სამსახურიდან განთავისუფლება</b> ითხოვება „ახალი განაცხადიდან“, ბოლო სამუშაო დღის მითითებით — მინიმუმ <b>30 კალენდარული დღით ადრე</b> (შრ. კოდ. მუხ. 48(3) [დასადასტურებელია]), თუ მენეჯერთან სხვა ვადაზე არ შეთანხმდი. ასევე იქიდან ითხოვ <b>ცნობას</b> და ნებისმიერ <b>სხვა სამსახურებრივ მოთხოვნას</b>.</li><li><b>გამოძახება:</b> მენეჯერს შეუძლია გრაფიკის გარეთ გამოგიძახოს ობიექტზე (მიზეზით). გამოძახება შენი თანხმობით ხდება — პასუხობ „მოვდივარ“ / „ვერ მოვალ“; თანხმობის შემთხვევაში „გამოძახებით დაწყება“ დროს დადასტურებულ ზეგანაკვეთურად ჩაწერს (შრ. კოდ. მუხ. 27). 12-საათიანი დასვენება მაინც უნდა იყოს დაცული.</li><li>განაცხადს (შვებულება, ზეგანაკვეთური, განთავისუფლება და სხვა) <b>მხოლოდ თანამშრომელი აგზავნის საკუთარი ანგარიშიდან</b> — მენეჯერი ან ადმინი მის სახელით განაცხადს ვერ შეიტანს.</li><li><b>წერილი დირექტორს</b> („განაცხადები → წერილი დირექტორს“): კონფიდენციალურია, ახსნა-განმარტების გარეშე. წერილი იშიფრება შენს მოწყობილობაზე და მას ვერ ხედავს ვერც ადმინი, ვერც მენეჯერი; დირექტორი ხსნის თავისი ტელეფონის ნომრით და PIN-ით. სურვილისამებრ შეგიძლია აირჩიო <b>ანონიმური</b> (სახელი არ ჩანს, მხოლოდ თარიღი და დრო) და / ან <b>ერთჯერადი</b> (ერთხელ ნახვის შემდეგ იშლება); არაფრის არჩევისას დირექტორი ხედავს შენს სახელს და წერილი ინახება. შენ ხედავ სტატუსს („გაგზავნილია“ / „წაიკითხა“ დროით) და წაკითხვამდე შეგიძლია გააუქმო.</li><li class="ru-hl"><b>სამსახურებრივი კომუნიკაცია:</b> ნებისმიერ სამსახურებრივ საკითხზე შეთანხმება ხდება <b>მხოლოდ ოფიციალური არხებით</b> (სამსახურებრივი ჩატი, განაცხადები, შეტყობინებები). სამსახურებრივ საკითხებზე პირადი მიმოწერა დასაშვებია <b>მხოლოდ დირექტორებთან</b> („წერილი დირექტორს“); სხვა პირებთან პირადში სამსახურებრივი კომუნიკაცია <b>კატეგორიულად იკრძალება</b> — მოქმედი შინაგანაწესისა და კანონმდებლობის შესაბამისად.</li><li><b>შენიშვნას / საყვედურს / წერილობით გაფრთხილებას</b> გასცემს მენეჯერი; შენ მაშინვე გეცნობება, ადასტურებ „გავეცანი“ და შეგიძლია კომენტარში დაწერო ახსნა. დისციპლინური ზომა გამოიყენება მხოლოდ შრომითი ხელშეკრულებისა და შინაგანაწესის შესაბამისად (მუხ. 23(2)(ზ)).</li><li>დავალებასა და გაფრთხილებაზე პასუხობ ღილაკით „შესრულებულია“ / „გავეცანი“ — ეს ავტორს ეცნობება.</li></ul>`)}</div>
  <div id="ru9">${sec('💬','9. SMS შეტყობინებები',`<ul><li>SMS იგზავნება შენს პროფილში მითითებულ ნომერზე, მხოლოდ სამუშაო მოვლენებზე: განაცხადი, დადასტურება / უარი, გრაფიკის ცვლილება, ცვლის შეხსენება, დაგვიანება, დოკუმენტი, ხელფასის დარიცხვა, HR გზავნილი. რეკლამა არ იგზავნება.</li><li>SMS-ში <b>არ იწერება</b>: ხელფასის თანხა, საბანკო ანგარიში, პირადი ნომერი, დაბადების თარიღი, ბიულეტენის მიზეზი. ასეთ შემთხვევაში მოდის მხოლოდ შეტყობინება და ბმული — დეტალები ჩანს სისტემაში შესვლის შემდეგ.</li><li>რომელ მოვლენაზე ვის ეგზავნება SMS და რა ტექსტით — ადგენს ადმინისტრატორი; ყოველი SMS ჟურნალში იწერება (მიმღები, ნომერი, ტექსტი, დრო, სტატუსი, შეცდომა).</li><li>ნომერი შეცვალე პროფილში. თუ SMS შემთხვევით სხვა ნომერზე მოგივიდა — წაშალე და შეატყობინე HR-ს.</li></ul>`)}</div>
  <div id="ru10">${sec('🛡','10. პერსონალური მონაცემები',`<p><b>დამმუშავებელი:</b> ${esc(coName())}. <b>მიზანი:</b> შრომითი ურთიერთობის მართვა — გრაფიკი, დასწრება, შვებულება, ანაზღაურება, კანონით დადგენილი აღრიცხვა. <b>საფუძველი:</b> შრომითი ხელშეკრულება და კანონისმიერი ვალდებულება (პმდკ მუხ. 5); ჯანმრთელობის მონაცემი — შრომითი ვალდებულებების ბუნება (მუხ. 6).</p>
    <table class="ru-t"><thead><tr><th>მონაცემი</th><th>რისთვის</th><th>ვისთვის არის განკუთვნილი</th></tr></thead><tbody>
    <tr><td>სახელი, გვარი, თანამდებობა, ობიექტი</td><td>გრაფიკი, ცნობარი</td><td>კოლეგები, მენეჯერი, HR</td></tr>
    <tr><td>ტელეფონი, ელ.ფოსტა</td><td>შეტყობინება, SMS</td><td>მენეჯერი, HR, ადმინი</td></tr>
    <tr><td>პირადი ნომერი, დაბადების თარიღი</td><td>ხელშეკრულება, საგადასახადო ანგარიშგება</td><td>HR, ადმინი</td></tr>
    <tr><td>ხელფასი, საბანკო ანგარიში, შეღავათები</td><td>ანაზღაურება</td><td>შენ, HR / ბუღალტერია, ადმინი</td></tr>
    <tr><td>დასწრება, შესვენება, დაგვიანება, „ობიექტზე/გარეთ“</td><td>სამუშაო დროის აღრიცხვა (მუხ. 24(11))</td><td>შენ, მენეჯერი, HR</td></tr>
    <tr><td>შვებულება, ბიულეტენი, დეკრეტი</td><td>შვებულების აღრიცხვა, ჩანაცვლება</td><td>შენ, მენეჯერი, HR (კოლეგები — მხოლოდ „არასამუშაო დღეები“)</td></tr>
    <tr><td>შეტყობინებები, SMS ჟურნალი, აუდიტის ჩანაწერი</td><td>კომუნიკაცია, უსაფრთხოება</td><td>ადმინი</td></tr></tbody></table>
    <ul><li><b>შენახვის ვადა:</b> დასწრების ჩანაწერები — მინიმუმ 1 წელი (მუხ. 24(11)); დანარჩენი — შრომითი ურთიერთობის განმავლობაში და შემდეგ იმ ვადით, რასაც კანონი მოითხოვს; ვადის გასვლისას მონაცემები იშლება ან დეპერსონალიზდება კომპანიის მიერ დადგენილი წესით.</li><li>მონაცემები გადაეცემა მხოლოდ: სისტემის ჰოსტინგის მომწოდებელს, SMS პროვაიდერს (მხოლოდ ნომერი და ტექსტი), ბანკს (ხელფასი) და სახელმწიფო ორგანოებს — კანონით გათვალისწინებულ შემთხვევაში. სრული სია და საზღვარგარეთ გადაცემის ინფორმაცია მოითხოვე HR-ში.</li><li>ძველი HR სისტემიდან (self.hr) გადმოტანილი მონაცემები გადაამოწმე პროფილში; შეცდომა შეატყობინე HR-ს.</li></ul>`)}</div>
  <div id="ru11">${sec('⚖','11. შენი უფლებები',`<ul><li>მიიღო ინფორმაცია და ასლი შენ შესახებ დამუშავებულ მონაცემებზე; მოითხოვო შესწორება, განახლება, წაშლა ან დაბლოკვა; მონაცემების გადატანა (პმდკ მუხ. 13–18).</li><li>მოთხოვნას HR პასუხობს არაუგვიანეს <b>10 სამუშაო დღისა</b>.</li><li>ტელეფონს და ელ.ფოსტას თავად ცვლი პროფილში; სხვა მონაცემის შესწორებას ითხოვ HR-ში.</li><li>უფლების დარღვევისას შეგიძლია მიმართო სახელმწიფო აუდიტის სამსახურს (პერსონალურ მონაცემთა დაცვა).</li></ul>`)}</div>
  <div id="ru12">${sec('🔐','12. ანგარიში და უსაფრთხოება',`<ul><li>ლოგინი — სახელი.გვარი ლათინურად; საწყისი პაროლი პირველივე შესვლისას უნდა შეიცვალოს. ყოველ შესვლაზე საჭიროა ტელეფონზე მოსული SMS კოდიც (დამახსოვრებულ მოწყობილობაზეც); კოდს არავის უზიარებ. პაროლს არავის უზიარებ — კომპანიის თანამშრომელი პაროლს არასოდეს გკითხავს.</li><li>„დამიმახსოვრე“ ჩართე მხოლოდ საკუთარ მოწყობილობაზე; საერთო კომპიუტერზე ყოველთვის დააჭირე „გასვლას“.</li><li>პაროლის დავიწყებისას ადმინისტრატორი აღადგენს; შემდეგ შესვლაზე ახალს დააყენებ.</li><li>თანამშრომლობის დასრულებისთანავე ანგარიში აღარ მუშაობს.</li><li>მნიშვნელოვანი მოქმედებები (შესვლა, ცვლილებები, დადასტურება, ექსპორტი, SMS წესები) აუდიტის ჟურნალში იწერება.</li><li>მონაცემების გაჟონვის ან უცნაური აქტივობის შემთხვევაში მაშინვე შეატყობინე HR-ს — კომპანია ინციდენტს აღრიცხავს და, საჭიროების შემთხვევაში, 72 საათში აცნობებს სახელმწიფო აუდიტის სამსახურს (პმდკ მუხ. 29).</li></ul>`)}</div>
  <div id="ru13">${sec('👔','13. ადმინისტრატორი და მენეჯერი',`<ul><li><b>თანამშრომელი:</b> საკუთარი გრაფიკი, დასწრება, განაცხადები, ხელფასის ფურცელი, დოკუმენტები, ცნობარი.</li><li><b>მენეჯერი:</b> + დაქვემდებარებულების გრაფიკი, დასწრება, განაცხადების დადასტურება, გაცვლები.</li><li><b>HR / ადმინისტრატორი:</b> + თანამშრომლების ბარათები, ხელფასი, რეპორტები, SMS მართვა, პარამეტრები, იმპორტი.</li><li>წვდომა გამოიყენება მხოლოდ სამსახურებრივი მიზნით; სხვისი მონაცემის გაზიარება სისტემის გარეთ აკრძალულია.</li><li>„გრაფიკი და დრო → თვის ცხრილში“ მენეჯერი გრაფიკს მთელი თვით ავსებს; ცალკეულ თანამშრომელზე შეიძლება <b>ავტომატური გრაფიკი</b> (ციკლი, მაგ. 2 დილა · 2 საღამო · 2 დასვენება) და <b>ავტომატური დასწრება</b> — გრაფიკის მიხედვით, ღილაკის გარეშე. ავტომატური დასწრების ჩართვისას თანამშრომელს უნდა ეცნობოს.</li><li>ცვლის დანიშვნისას სისტემა ამოწმებს 12-საათიან და კვირეულ დასვენებას; დანიშვნა, რომელიც ამას არღვევს, არ ჩაიწერება.</li><li>მენეჯერი პასუხისმგებელია ავტომატურად დასრულებული და ზეგანაკვეთური ჩანაწერების გადამოწმებაზე.</li></ul>`)}</div>
  <div id="ru14">${sec('📞','14. დარღვევა, საჩივარი, კონტაქტი',`<ul><li>შეკითხვა, საჩივარი ან მონაცემთან დაკავშირებული მოთხოვნა — HR-ს, სისტემის „შეტყობინებებით“ ან პირადად.</li><li>დისკრიმინაცია და შევიწროება აკრძალულია; დისკრიმინაციის შესახებ შეტყობინებისთვის თანამშრომელი ვერ დაისჯება (მუხ. 4(7)).</li><li>წესის განახლებისას სისტემა გაცნობას ხელახლა მოგთხოვს.</li></ul>`)}</div>
  ${isAdmin()?`<section class="ru-s"><h2><span class="ru-i">✅</span>გაცნობის სტატუსი (ადმინი)</h2><p class="small muted">გაეცნო ${acks.filter(x=>x[1]).length} / ${acks.length}</p><div class="ru-acks">${acks.sort((a,b)=>(!!a[1])-(!!b[1])).map(([e,a])=>`<span class="${a?'ok':''}">${a?'✓':'○'} ${esc(empName(e))}${a?` <i>${fmt(tbDay(a.at))}</i>`:''}</span>`).join('')}</div></section>`:''}
  ${!ack?`<div class="ru-foot"><button class="btn primary" onclick="rulesAck()">გავეცანი და ვეთანხმები</button></div>`:''}</div>`}
async function rulesAck(){if(col.acks.some(a=>a.docId==='app_rules_'+RULES_VER&&a.employeeId===S.emp.id)){closeModal();return}await dbSet('acks',uid(),{docId:'app_rules_'+RULES_VER,employeeId:S.emp.id,at:new Date().toISOString()});await audit('rules.ack','მოხმარების წესი '+RULES_VER);S._ruAsked=true;closeModal();toast('დაფიქსირდა — გმადლობთ')}
{const _sub=V3SUB.docs;V3SUB.docs=()=>[['rules','მოხმარების წესი',()=>true],..._sub()]}
V3MAP.rules=()=>rulesView();
V3TAB_IC.rules=I('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>');
/* first login after a new version: ask to read and accept */
{const _r=render;render=function(){_r();if(!S.emp||S.modal||S._ruAsked||!S.ready||globalThis.HROwner&&S.workspace==='admin')return;if(col.acks.some(a=>a.docId==='app_rules_'+RULES_VER&&a.employeeId===S.emp.id))return;S._ruAsked=true;
  setTimeout(()=>!S.modal&&!col.acks.some(a=>a.docId==='app_rules_'+RULES_VER&&a.employeeId===(S.emp||{}).id)&&openModal(`<div class="ci-m"><span class="ci-ic">${V3TAB_IC.rules}</span><h2>მოხმარების წესი</h2><p>სანამ დაიწყებ, გაეცანი CHIDO HR-ის მოხმარების წესს: სამუშაო დრო და დასვენება, შვებულება (ერთ ჯერზე მაქს. ${leaveMax()} სამუშაო დღე), ზეგანაკვეთური, SMS, პერსონალური მონაცემები და შენი უფლებები.</p><div class="ci-b"><button class="btn" onclick="closeModal();S.tab.docs='rules';go('docs')">წაკითხვა</button><button class="btn primary" onclick="rulesAck()">✓ გავეცანი</button></div></div>`),400)}}
/* swaps: refuse approval that would break the 12 h / weekly rest */
function swapRestIssues(w){if(w&&w.permanent)return [];const a=shiftAt(w.fromId,w.dateA),b=shiftAt(w.toId,w.dateB);const aS=a&&a.scheduleId,bS=b&&b.scheduleId;
  const fo={},mo={};if(w.dateA===w.dateB){fo[w.dateA]=bS||null;mo[w.dateA]=aS||null}else{fo[w.dateA]=null;fo[w.dateB]=bS||null;mo[w.dateB]=null;mo[w.dateA]=aS||null}
  const out=[];Object.entries(fo).forEach(([d,s])=>restIssues(w.fromId,d,s,fo).forEach(x=>out.push(empName(empOf(w.fromId))+': '+x)));Object.entries(mo).forEach(([d,s])=>restIssues(w.toId,d,s,mo).forEach(x=>out.push(empName(empOf(w.toId))+': '+x)));return out}
{const _d=decideSwap;decideSwap=async function(id,st,auto){const w=byId('swaps',id);if(w&&st==='approved'){const iss=swapRestIssues(w);if(iss.length){if(!auto)toast('⚠ გაცვლა არღვევს დასვენებას (შრ. კოდ. მუხ. 24): '+iss[0]);return}}return _d(id,st,auto)}}
/* on a leave day, starting work is overtime too — say so */
{const _ci=checkIn;checkIn=function(){_ci();const td=checkInPlan().day;const lv=col.applications.find(a=>a.employeeId===S.emp.id&&a.status==='approved'&&!APP_TYPES[a.type].hours&&a.from<=td&&a.to>=td);if(lv&&S.modal&&S.modal.includes('ci-m')){S.modal=S.modal.replace('<div class="ci-b">',`<p class="small" style="color:var(--warn);margin-top:6px">დღეს გაქვს „${esc(APP_TYPES[lv.type].l)}“. თუ მაინც მუშაობ, დრო ზეგანაკვეთურად ჩაიწერება და მენეჯერს ეცნობება.</p><div class="ci-b">`);render()}}}
/* ===================== V3.55: no separate "trips" tab — trips are filed in the new application dialog ===================== */
{const _s=V3SUB.requests;V3SUB.requests=()=>_s().filter(t=>t[0]!=='trips')}
/* ===================== V3.57: two start buttons — shift (counted from shift start) and extra (reason + manager approval) ===================== */
const isExtra=a=>a&&(a.kind==='extra'||(a.ot&&a.otAppId&&a.kind!=='shift'));
const shiftRecToday=()=>{const day=checkInPlan().day;return col.attendance.find(a=>a.employeeId===S.emp.id&&a.date===day&&!isExtra(a));};
/* overtime record on start only for the "extra" path, with the employee's reason */
otOnStart=async function(a){if(!a||a.otAppId||S._startKind!=='extra')return;const note=(S._extraNote||'').trim();
  const ph=+S._extraH||0;S._extraH=null;const id=await otCreate(a,ph||0.25,`დამატებითი სამუშაო — ${note} · დაწყება ${hhmm(a.in)}${ph?`, დაგეგმილი ${ph} სთ`:''} (მიმდინარე)`);const f=byId('attendance',a.id)||a;await dbSet('attendance',a.id,{...f,otAppId:id,ot:true,kind:'extra',otNote:note,plannedH:ph||null})};
{const _of=otOnFinish;otOnFinish=async function(a){if(isExtra(a)&&a.otAppId){const br=brMin(a);const m=Math.max(0,(new Date(a.out)-new Date(a.in))/60000-br);
    return otUpdate(a.otAppId,otRound(m),`დამატებითი სამუშაო — ${a.otNote||''} · ${hhmm(a.in)}–${hhmm(a.out)}${br?` · შესვენება ${br} წთ`:''}`)}return _of(a)}}
/* Clear temporary overtime settings after the confirmed punch. */
{const start=window._ciReal;window._ciReal=async function(){
  try{return await start()}finally{S._startKind=null;S._extraNote=null}
}}
function shiftStart(){const open=attOpen();if(open&&isExtra(open)){openModal(`<div class="ci-m"><span class="ci-ic">${WD_IC.play}</span><h2>დავიწყო ცვლა?</h2><p>მიმდინარე დამატებითი სამუშაო დასრულდება ახლა და ცვლა დაიწყება.</p>${lateReasonField(checkInPlan())}<div class="ci-b"><button class="btn" onclick="S._lateDraft=null;closeModal()">✕ არა</button><button class="btn primary" onclick="confirmShiftPunch(true)">✓ კი</button></div></div>`);return}
  checkIn();const plan=checkInPlan(),sc=plan.schedule;if(sc&&Date.now()<plan.start&&S.modal&&S.modal.includes('ci-m')){S.modal=S.modal.replace(/<p class="small" style="color:var\(--warn\)">ცვლამდე[^<]*<\/p>/,'').replace('<div class="ci-b">',`<p class="small" style="color:var(--info,#2a5aa8);margin-top:6px">ცვლა იწყება ${sc.start}-ზე — სამუშაო დრო აითვლება ${sc.start}-დან. ცვლამდე მუშაობისთვის გამოიყენე „დამატებითი“.</p><div class="ci-b">`);render()}}
async function shiftAfterExtra(){await wdFinish();if(!attOpen())S._wdLock=0}
function extraStart(){if(attOpen()){toast('ჯერ დაასრულე მიმდინარე სამუშაო');return}S._xtH='done';const td=todayISO();const sc=todayShift(S.emp.id,td);const now=hhmm(Date.now());
  openModal(`<div class="ci-m xt"><span class="ci-ic xt">${WD_IC.play}</span><h2>დამატებითი სამუშაოს დაწყება</h2>${(()=>{const ot=col.applications.find(a=>a.employeeId===S.emp.id&&a.type==='overtime'&&a.status==='approved'&&a.from<=todayISO()&&a.to>=todayISO());return ot?`<p class="dl-oknote">✓ შეთანხმებული ზეგანაკვეთური — ანაზღაურდება შეთანხმებისამებრ.</p>`:''})()}${sc?`<p>ეს არის ზეგანაკვეთური — ცვლის (${sc.start}–${sc.end}) გარეთ. ახლა <strong class="num">${now}</strong>.</p>`:`<p>ახლა <strong class="num">${now}</strong></p>`}
  <label class="xt-l" for="xtn">რატომ? <b style="color:var(--bad)">*</b></label><textarea id="xtn" class="xt-ta" rows="3" placeholder="მაგ.: ინვენტარიზაცია, კოლეგის ჩანაცვლება, მარაგის მიღება…" oninput="S._xtDraft=this.value">${esc(S._xtDraft||'')}</textarea>
  <label class="xt-l">რამდენი ხნით? <b style="color:var(--bad)">*</b></label><div class="xt-hs"><button type="button" class="xt-h xt-done ${S._xtH==='done'?'on':''}" data-h="done" onclick="xtH('done')">✓ როცა მოვრჩები</button>${[1,2,3,4,6,8].map(h=>`<button type="button" class="xt-h ${+S._xtH===h?'on':''}" data-h="${h}" onclick="xtH(${h})">${h} სთ</button>`).join('')}<input id="xth" type="number" min="0.5" max="12" step="0.5" inputmode="decimal" placeholder="სხვა" value="${S._xtH&&![1,2,3,4,6,8].includes(+S._xtH)?S._xtH:''}" oninput="S._xtH=this.value;xtH(null)"></div><div class="xt-end" id="xtend">${xtEndTxt()}</div>
  <p class="small muted">მიზეზი მენეჯერს გაეგზავნება. დრო ჩაიწერება ზეგანაკვეთურად და ანაზღაურდება მენეჯერის დადასტურების შემდეგ.</p>
  <div class="ci-b"><button class="btn" onclick="S._xtDraft='';closeModal()">✕ არა</button><button class="btn primary" onclick="extraGo()">✓ დაწყება</button></div></div>`)}
function xtEndTxt(){if(S._xtH==='done'){const e=new Date(Date.now()+XT_AUTO_H()*3600000);return `დაასრულე „დასრულებით“, როცა მორჩები. თუ დაგავიწყდა — ავტომატურად დასრულდება <b class="num">${e.toTimeString().slice(0,5)}</b>-ზე`}const h=+S._xtH;if(!(h>0))return 'აირჩიე ხანგრძლივობა — ამ დროს სამუშაო ავტომატურად დასრულდება';const st=new Date();let e=new Date(st.getTime()+h*3600000);const sc=todayShift(S.emp.id,todayISO());let cut='';if(sc&&sc.start){const s0=new Date(todayISO()+'T'+sc.start+':00+04:00');if(st<s0&&s0<e){e=s0;cut=' (ცვლის დაწყებისას)'}}return `დასრულდება ავტომატურად <b class="num">${e.toTimeString().slice(0,5)}</b>-ზე${cut}`}
function xtH(h){if(h!=null){S._xtH=h;const i=document.getElementById('xth');if(i)i.value=''}document.querySelectorAll('.xt-h').forEach(b=>b.classList.toggle('on',b.dataset.h===String(S._xtH)));const e=document.getElementById('xtend');if(e)e.innerHTML=xtEndTxt()}
function extraGo(){const t=(val('xtn')||'').trim();if(t.length<3){toast('მიუთითე მიზეზი (სავალდებულოა)');const el=document.getElementById('xtn');if(el){el.classList.add('err');el.focus()}return}const hh=S._xtH==='done'?0:+S._xtH;if(S._xtH!=='done'&&!(hh>0&&hh<=12)){toast('აირჩიე რამდენი ხნით');return}S._extraH=hh||null;S._xtH=null;S._extraNote=t;S._startKind='extra';S._xtDraft='';closeModal();window._ciReal()}
/* the old single start button now means "shift" when there is a shift, "extra" otherwise */
{const _ci=checkIn;checkIn=function(){const sc=checkInPlan().schedule;if(!S._startKind&&!sc){extraStart();return}return _ci()}}
/* home card: one control block for every state */
{const _r=render;render=function(){_r();if(!S.emp||S.view!=='home')return;const host=document.querySelector('.main .wd');if(!host)return;
  const open=attOpen();const plan=checkInPlan(),{day:td,schedule:sc}=plan;const leave=col.applications.find(a=>a.employeeId===S.emp.id&&a.status==='approved'&&!APP_TYPES[a.type].hours&&a.from<=td&&a.to>=td);
  host.querySelectorAll('button[onclick="checkIn()"]').forEach(b=>{if(!b.closest('.wd-ctl'))b.remove()});host.querySelectorAll('.wd-otb').forEach(x=>x.remove());
  if(open){if(!host.querySelector('.wd-ctl'))host.insertAdjacentHTML('beforeend',wdControls());if(isExtra(open)){const p=host.querySelector('.wd-pill');if(p&&!host.querySelector('.wd-xtp'))p.insertAdjacentHTML('afterend','<span class="wd-pill wd-xtp">⏱ დამატებითი</span>')}return}
  host.querySelectorAll('.wd-ctl.one').forEach(x=>x.remove());
  const sh=shiftRecToday();const canShift=sc&&!leave&&!sh;const end=plan.end;
  const canResume=sh&&sh.out&&Date.now()<end;
  const cell=(btn,cap)=>`<div class="wd-cell">${btn}<div class="wd-cap">${cap}</div></div>`;let first;
  const soon=!!sc&&!leave&&!sh&&Date.now()<new Date(td+'T'+sc.start+':00+04:00').getTime()-3600000;const h1=sc?`${String(Math.max(0,+sc.start.split(':')[0]-1)).padStart(2,'0')}:${sc.start.split(':')[1]}`:'';
  if(canShift&&!soon)first=cell(`<button class="btn wd-c-res" onclick="shiftStart()">${WD_IC.play}<span>სამუშაოს დაწყება</span></button>`,`ცვლა ${sc.start}–${sc.end}${Date.now()<plan.start?` · დრო აითვლება ${sc.start}-დან`:''}`);
  else if(canResume)first=cell(`<button class="btn wd-c-res" onclick="wdResume()">${WD_IC.redo}<span>სამუშაოს გაგრძელება</span></button>`,`ცვლა მთავრდება ${sc.end}-ზე`);
  else if(canShift&&soon)first=cell(`<button class="btn wd-c-res wd-soon" onclick="soonInfo()">${WD_IC.play}<span>სამუშაოს დაწყება</span></button>`,`ხელმისაწვდომი იქნება ${h1}-დან · დააჭირე ინფორმაციისთვის`);
  else first=cell(`<button class="btn wd-c-res wd-soon" onclick="soonInfo()">${WD_IC.play}<span>სამუშაოს დაწყება</span></button>`,leave?`დღეს გაქვს „${esc(APP_TYPES[leave.type].l)}“`:(sh&&sh.out)?'დღევანდელი ცვლა დასრულებულია':'დღეს გაწერილი ცვლა არ გაქვს · დააჭირე ინფორმაციისთვის');
  const second=cell(`<button class="btn wd-c-ot" onclick="extraStart()">${I('<path d="M12 5v14M5 12h14"/>')}<span>დამატებითი</span></button>`,'ცვლის გარეთ · მიზეზით · მენეჯერის დასტურით');
  host.insertAdjacentHTML('beforeend',`<div class="wd-ctl wd-start wd-v2">${first}${second}</div>`)}}
/* keep the reason while the page refreshes */
{const _r=render;render=function(){_r();const t=document.getElementById('xtn');if(t&&S._xtDraft!=null&&t.value!==S._xtDraft)t.value=S._xtDraft;
  const late=document.getElementById('lrs');if(late&&S.emp){const draft=lateDraftText(late.dataset.day);if(late.value!==draft)late.value=draft;}
}}
/* ===================== V3.58: finishing is optional — every open record closes itself ===================== */
const XT_AUTO_H=()=>{const v=settings().extraAutoHours;return v!=null?+v:8};
attAutoEnd=function(a){const st=new Date(HRWorktime.instant(a.in));const sc=todayShift(a.employeeId,a.date);let s0=null,e0=null;
  const bounds=HRWorktime.span(a.date,sc);if(bounds){s0=new Date(bounds[0]);e0=new Date(bounds[1]);}
  if(isExtra(a)){const pe=new Date(st.getTime()+(a.plannedH?+a.plannedH:XT_AUTO_H())*3600000);if(s0&&st<s0&&s0<pe)return s0;return pe}
  if(e0&&e0>st)return e0;return new Date(st.getTime()+9*3600000)};
/* card: show when it will close by itself */
{const _r=render;render=function(){_r();if(!S.emp||S.view!=='home')return;const host=document.querySelector('.main .wd');const a=attOpen();if(!host||!a||host.querySelector('.wd-auto'))return;const end=attAutoEnd(a);
  const ctl=host.querySelector('.wd-ctl');if(ctl)ctl.insertAdjacentHTML('afterend',`<div class="wd-auto">⏱ ${isExtra(a)?'დამატებითი':'ცვლა'} ავტომატურად დასრულდება <b class="num">${hhmm(end)}</b>-ზე${tbDateFormat.format(end)!==todayISO()?' (ხვალ)':''} — „დასრულება“ მხოლოდ ადრე წასვლისთვისაა.</div>`)}}
/* ===================== V3.61: object locations (Google Maps link / coordinates), radius, location check on start ===================== */
const GEO_IC=I('<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>');
const GEO_MODES={strict:['მკაცრი','ობიექტის რადიუსის გარეთ ან ლოკაციის გარეშე სამუშაოს ვერ დაიწყებს'],warn:['გაფრთხილებით','დაიწყებს, მაგრამ ჩანაწერში აღინიშნება და მენეჯერს ეცნობება'],off:['გამორთული','ლოკაცია არ მოწმდება']};
function validGeoPoint(lat,lng){
  return [lat,lng].every(v=>(typeof v==='number'||typeof v==='string'&&v.trim()!=='')&&Number.isFinite(Number(v)))&&Math.abs(Number(lat))<=90&&Math.abs(Number(lng))<=180;
}
const geoFenceState=(distance,accuracy,radius)=>HRWorktime.geofence(distance,accuracy,radius);
const hasPoint=u=>!!u&&validGeoPoint(u.lat,u.lng);
const geoMode=u=>!u?'off':Object.hasOwn(GEO_MODES,u.geoMode)?u.geoMode:hasPoint(u)?'warn':'off';
const geoRadius=u=>Number.isFinite(Number(u?.radius))&&Number(u.radius)>=20&&Number(u.radius)<=2000?Number(u.radius):150;
getPos=function(force=false){return new Promise(resolve=>{
  const actor=S.emp?.id;
  if(!force&&S._pos?.actor===actor&&Date.now()-S._pos.t<30000){resolve(S._pos);return}
  S._pos=null;
  let complete=false,timer;
  function finish(value,message){
    if(complete)return;complete=true;clearTimeout(timer);
    if(S.emp?.id!==actor){resolve(null);return}
    S._posErr=message;S._pos=value;resolve(value);
  }
  if(globalThis.HRSimulation){
    const u=byId('units',S._ciUnit||S.emp?.unitId);
    finish({lat:hasPoint(u)?Number(u.lat):41.7151,lng:hasPoint(u)?Number(u.lng):44.8271,acc:5,t:Date.now(),actor},'');return
  }
  if(!navigator.geolocation){finish(null,'ამ მოწყობილობაზე ლოკაცია მიუწვდომელია');return}
  timer=setTimeout(()=>finish(null,'ლოკაციის მიღებას დიდი დრო დასჭირდა'),12000);
  try{navigator.geolocation.getCurrentPosition(p=>{
    const {latitude,longitude,accuracy}=p.coords;
    if(!validGeoPoint(latitude,longitude)||!Number.isFinite(accuracy)||accuracy<0||p.timestamp&&Date.now()-p.timestamp>60000){finish(null,'ზუსტი მდებარეობა ვერ დადგინდა. სცადე ხელახლა.');return}
    finish({lat:latitude,lng:longitude,acc:Math.ceil(accuracy),t:Date.now(),actor},'');
  },err=>finish(null,err.code===1?'ლოკაციის ნებართვა გამორთულია. ჩართე ტელეფონის ან ბრაუზერის პარამეტრებში.':err.code===2?'მდებარეობა ვერ დადგინდა. შეამოწმე GPS.':'ლოკაციის მიღებას დიდი დრო დასჭირდა'),{enableHighAccuracy:true,timeout:11000,maximumAge:force?0:30000})}
  catch(_){finish(null,'ბრაუზერმა მდებარეობაზე წვდომა ვერ გახსნა')}
})};
function parseGeo(value){return window.__HR_GEO_COORD_FIXES?.parseCoordinates(value)||null}
const gmap=(lat,lng)=>validGeoPoint(lat,lng)?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(Number(lat)+','+Number(lng)):'';
const routeMap=u=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(Number(u.lat)+','+Number(u.lng));
{
  const start=window._ciReal;let pending=false;
  window._ciReal=async function(punch={}){
    if(pending||!S.me||!S.emp||S.viewAs||S.readOnly||attOpen())return;
    const actor=S.me.id,workspace=S.workspace,employee=S.emp.id,unitId=S._ciUnit||S.emp.unitId,u=(window.gmEmpUnit?gmEmpUnit(byId('units',unitId),S.emp):byId('units',unitId)),mode=geoMode(u);
    if(!u){toast('სამუშაო ობიექტი ვერ მოიძებნა');return}
    pending=true;
    try{
      let point=null,inOffice=null,issue='';
      if(mode!=='off'){
        if(hasPoint(u)){toast('ვამოწმებ ლოკაციას…');point=await getPos(true)}
        if(S.me?.id!==actor||S.workspace!==workspace||S.emp?.id!==employee||S.viewAs||S.readOnly||(S._ciUnit||S.emp.unitId)!==unitId||attOpen())return;
        if(!hasPoint(u))issue='ობიექტის კოორდინატები შესამოწმებელია';
        else if(!point)issue=S._posErr||'ადგილმდებარეობა ვერ დადგინდა';
        else{
          const distance=dist(point.lat,point.lng,u.lat,u.lng),radius=geoRadius(u);
          const state=geoFenceState(distance,point.acc,radius);
          if(state==='inside')inOffice=true;
          else if(state==='outside'){inOffice=false;issue='ობიექტამდე '+Math.round(distance)+' მ · დაშვებული რადიუსი '+radius+' მ'}
          else issue='GPS-ის სიზუსტე ±'+point.acc+' მ · რადიუსში ყოფნა ვერ დადასტურდა.';
        }
        if(issue&&mode==='strict'){S._geoRetryExtra=S._startKind==='extra'?employee:null;geoFail(esc(issue)+(point?'':'<span class="small" style="display:block;margin-top:10px;text-align:left;line-height:1.55"><b>როგორ ჩავრთო მდებარეობა (ერთხელ საკმარისია):</b><br>📱 <b>iPhone:</b> პარამეტრები → კონფიდენციალურობა → მდებარეობის სერვისები → ჩართე; იქვე Safari → „გამოყენებისას“.<br>🤖 <b>Android:</b> ზედა მენიუ → „მდებარეობა“ ჩართე; ბრაუზერში მისამართის 🔒 ნიშანი → „მდებარეობა“ → „ნებართვა“.<br>შემდეგ დააჭირე „ხელახლა ცდა“ და საიტის კითხვაზე აირჩიე „Allow / ნებართვა“.</span>'),u);return} S._geoRetryExtra=false;
      }
      S._checkLocation={unitId,employee,point,issue,mode,inOffice,punch};
      const result=await start(),opened=attOpen();
      if(issue&&mode==='warn'&&opened&&opened.unitId===unitId&&opened.employeeId===employee){
        const manager=empOf(S.emp.managerId);const gtx=empName(S.emp)+' · '+unitName(unitId)+' · '+(inOffice===false?'სხვა ლოკაციიდან დააფიქსირა მოსვლა — ':'')+issue+(point?' · რუკა: '+gmap(point.lat,point.lng):''),gto=new Set();if(manager)gto.add(manager.id);try{(col.users||[]).forEach(x=>{if(x&&x.role==='admin'&&x.employeeId&&x.employeeId!==employee)gto.add(x.employeeId)})}catch(_){}for(const gid of gto)await notifyM(gid,gtx,'warn');
      }
      return result;
    }finally{delete S._checkLocation;pending=false}
  };
}
function hrRetryGeolocation(){
  if(document.getElementById('geo-test'))return geoTest();
  if(!S.me||!S.emp||S.viewAs)return;
  S._wdLock=0;
  const call=S._ciActive&&byId('callins',S._ciActive);
  if(call&&call.employeeId===S.emp.id&&call.status==='accepted')return ciStart(call.id);
  S._ciActive=null;S._ciUnit=null;
  if(S._geoRetryExtra===S.emp.id){S._geoRetryExtra=null;return extraStart();}
  return checkIn();
}
function geoFail(msg,u){openModal(`<div class="ci-m"><span class="ci-ic geo-bad">${GEO_IC}</span><h2>სამუშაოს დაწყება ვერ ხერხდება</h2><p>${msg}</p><p class="small muted">ობიექტი: ${esc(unitName(u.id))}${u.address?' · '+esc(u.address):''} ${hasPoint(u)?' · <a target="_blank" rel="noopener" href="'+routeMap(u)+'">მარშრუტი ობიექტამდე</a>':''}</p>
  <div class="ci-b"><button class="btn" onclick="closeModal()">დახურვა</button><button class="btn primary" onclick="closeModal();hrRetryGeolocation()">↻ ხელახლა ცდა</button></div></div>`)}
/* ---------- admin: object locations ---------- */
function geoView(){if(!isAdmin())return '<div class="card empty">წვდომა მხოლოდ ადმინისტრატორს აქვს</div>';const us=col.units.filter(u=>u.type!=='org').sort((a,b)=>(a.name||'').localeCompare(b.name||''));
  const set=us.filter(u=>hasPoint(u)).length;
  return `<div class="geo"><div class="card geo-top"><span class="geo-ti">${GEO_IC}</span><div style="flex:1;min-width:0"><strong>ობიექტების ლოკაცია</strong><div class="small muted">მიუთითე, საიდან შეუძლია თანამშრომელს სამუშაოზე მოსვლის დაფიქსირება და რამდენ მეტრში. ლოკაცია მითითებულია ${set} / ${us.length} ობიექტზე.</div></div><button class="btn" onclick="geoTest()">📍 ლოკაციის შემოწმება</button></div>
  <div id="geo-test"></div>
  <div class="geo-list">${us.map(u=>{const m=geoMode(u);return `<div class="geo-r" onclick="geoEdit('${u.id}')"><span class="geo-pin ${hasPoint(u)?'on':''}">${GEO_IC}</span><div class="geo-b"><strong>${esc(u.name)}</strong><div class="small muted">${hasPoint(u)?`<span class="num">${Number(u.lat)}, ${Number(u.lng)}</span> · რადიუსი ${geoRadius(u)} მ · ${GEO_MODES[m][0]}`:'ლოკაცია მითითებული არ არის — თანამშრომლები ლოკაციის შემოწმების გარეშე იწყებენ'}</div></div>${hasPoint(u)?`<a class="btn sm" href="${gmap(u.lat,u.lng)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">რუკა</a><a class="btn sm" href="${routeMap(u)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">მარშრუტი</a>`:''}<button class="btn sm primary" onclick="event.stopPropagation();geoEdit('${u.id}')">${hasPoint(u)?'შეცვლა':'მითითება'}</button></div>`}).join('')}</div>
  <p class="small muted" style="margin-top:12px">როგორ მივიღო კოორდინატები Google Maps-იდან: გახსენი ობიექტი Google Maps-ში → დიდხანს დააჭირე რუკაზე შენობას → ზედა ველში გამოჩნდება კოორდინატები (მაგ. 41.6416, 41.6339) — დააკოპირე და ჩასვი. ასევე შეგიძლია ჩასვა სრული ბმული (google.com/maps/…@41.64,41.63…) ან ობიექტზე მყოფმა დააჭირო „ჩემი ახლანდელი ადგილი“.</p></div>`}
async function geoTest(){const box=document.getElementById('geo-test');if(box)box.innerHTML='<div class="card small">📍 ვიღებ ლოკაციას…</div>';const p=await getPos(true);const el=document.getElementById('geo-test');if(!el)return;
  if(!p){el.innerHTML=`<div class="card geo-res bad">✕ ლოკაცია ვერ მივიღე: ${esc(S._posErr||'')}<div class="small muted" style="margin-top:6px">შეამოწმე: ტელეფონის პარამეტრები → ლოკაცია ჩართულია; აპს ან ბრაუზერს აქვს ლოკაციის ნებართვა; Android-ზე „Google ლოკაციის სიზუსტე“ ჩართულია.</div></div>`;return}
  const near=col.units.filter(u=>hasPoint(u)).map(u=>[u,dist(p.lat,p.lng,u.lat,u.lng)]).sort((a,b)=>a[1]-b[1])[0];
  el.innerHTML=`<div class="card geo-res ok">✓ ლოკაცია მიღებულია: <span class="num">${p.lat.toFixed(6)}, ${p.lng.toFixed(6)}</span> · სიზუსტე ±${p.acc} მ · <a href="${gmap(p.lat,p.lng)}" target="_blank" rel="noopener">რუკაზე</a>${near?`<div class="small" style="margin-top:6px">უახლოესი ობიექტი: <b>${esc(near[0].name)}</b> — ${Math.round(near[1])} მ (${({inside:'რადიუსშია ✓',outside:'რადიუსის გარეთ',uncertain:'სიზუსტე საკმარისი არ არის',unknown:'მდებარეობა დასაზუსტებელია'})[geoFenceState(near[1],p.acc,geoRadius(near[0]))]})</div>`:''}</div>`}
function geoEdit(id){const u=byId('units',id);S._geo={id,txt:u.lat!=null?`${u.lat}, ${u.lng}`:'',r:u.radius||150,mode:u.geoMode||'strict',addr:u.address||''};geoOpen()}
function geoOpen(){const g=S._geo;if(!g)return;const u=byId('units',g.id);const p=parseGeo(g.txt);
  openModal(`<div class="cvm sw geo-m"><div class="cvm-top"><span class="cvm-tt">ობიექტის ლოკაცია</span><button class="sw-x" onclick="S._geo=null;closeModal()" aria-label="დახურვა">${SW_X}</button></div>
  <h2 style="margin:4px 0 14px">${esc(u.name)}</h2>
  <label class="sw-l" for="geot">Google Maps ბმული ან კოორდინატები</label><input id="geot" class="sx-in" placeholder="41.6416, 41.6339  ან  https://www.google.com/maps/…" value="${esc(g.txt)}" oninput="S._geo.txt=this.value;geoPrev()">
  <div class="geo-pv" id="geopv">${p?`✓ <span class="num">${p.lat}, ${p.lng}</span> · <a href="${gmap(p.lat,p.lng)}" target="_blank" rel="noopener">შეამოწმე Google Maps-ზე</a>`:g.txt?geoInputHint(g.txt):'ჩასვი კოორდინატები ან ბმული'}</div>
  <button class="btn geo-here" onclick="geoHere()">📍 ჩემი ახლანდელი ადგილი (ობიექტზე ყოფნისას)</button>
  <label class="sw-l" for="geoa" style="margin-top:14px">მისამართი (არასავალდებულო)</label><input id="geoa" class="sx-in" value="${esc(g.addr)}" oninput="S._geo.addr=this.value" placeholder="მაგ.: ქობულეთი, თავისუფლების 18">
  <div class="sw-l">რადიუსი — რამდენ მეტრში შეუძლია დაფიქსირება</div><div class="xt-hs">${[50,100,150,200,300,500].map(r=>`<button type="button" class="xt-h ${+g.r===r?'on':''}" onclick="S._geo.r=${r};geoOpen()">${r} მ</button>`).join('')}<input type="number" min="20" max="2000" step="10" value="${[50,100,150,200,300,500].includes(+g.r)?'':g.r}" placeholder="სხვა" oninput="S._geo.r=+this.value||150"></div>
  <div class="sw-l" style="margin-top:14px">შემოწმების რეჟიმი</div><div class="geo-modes">${Object.entries(GEO_MODES).map(([k,[l,d]])=>`<button type="button" class="geo-md ${g.mode===k?'on':''}" onclick="S._geo.mode='${k}';geoOpen()"><strong>${l}</strong><span>${d}</span></button>`).join('')}</div>
  <div class="sw-btns">${u.lat!=null?`<button class="btn sw-cancel" onclick="geoClear()">ლოკაციის მოხსნა</button>`:'<button class="btn sw-cancel" onclick="S._geo=null;closeModal()">გაუქმება</button>'}<button class="btn sw-send" onclick="geoSave()">შენახვა</button></div></div>`)}
function geoPrev(){if(!S._geo)return;const p=parseGeo(S._geo.txt);const el=document.getElementById('geopv');if(el)el.innerHTML=p?`✓ <span class="num">${p.lat}, ${p.lng}</span> · <a href="${gmap(p.lat,p.lng)}" target="_blank" rel="noopener">შეამოწმე Google Maps-ზე</a>`:S._geo.txt?geoInputHint(S._geo.txt):'ჩასვი კოორდინატები ან ბმული'}
async function geoHere(){
  const draft=S._geo;if(!draft)return;
  toast('ვიღებ ლოკაციას…');const point=await getPos(true);
  if(S._geo!==draft||!document.getElementById('geot')||S.viewAs||!isAdmin())return;
  if(!point){toast(S._posErr||'ლოკაცია ვერ მივიღე');return}
  draft.txt=point.lat.toFixed(6)+', '+point.lng.toFixed(6);geoOpen();toast('სიზუსტე ±'+point.acc+' მ');
}
async function geoSave(){const g=S._geo;const p=parseGeo(g.txt);if(!p){toast('მიუთითე სწორი კოორდინატები');return}const r=Math.max(20,Math.min(2000,+g.r||150));const u=byId('units',g.id);
  await dbSet('units',g.id,{...u,lat:p.lat,lng:p.lng,radius:r,geoMode:g.mode,address:(g.addr||'').trim()});await audit('unit.geo',`${u.name}: ${p.lat},${p.lng} · ${r} მ · ${g.mode}`);S._geo=null;closeModal();toast('ლოკაცია შენახულია')}
async function geoClear(){const g=S._geo;const u=byId('units',g.id);const x={...u};delete x.lat;delete x.lng;delete x.geoMode;await dbSet('units',g.id,x);await audit('unit.geo',`${u.name}: ლოკაცია მოიხსნა`);S._geo=null;closeModal();toast('ლოკაცია მოიხსნა')}
{const _s=V3SUB.settings;V3SUB.settings=()=>[..._s(),['geo','ობიექტების ლოკაცია',isAdmin]]}
V3MAP.geo=()=>geoView();
V3TAB_IC.geo=GEO_IC;
{const _r=render;render=function(){_r();const t=document.getElementById('geot');if(t&&S._geo&&t.value!==S._geo.txt)t.value=S._geo.txt}}
/* ===================== V3.62: one place per function — applications live in "განაცხადები", schedule & swaps in "გრაფიკი" ===================== */
{const _r=render;render=function(){_r();if(!S.emp||S.view!=='home')return;document.querySelectorAll('.main .wk-acts').forEach(x=>x.remove())}}
/* ===================== V3.63: "მშვიდი პასტელი" — warm calm background ===================== */
THEMES.splice(0,0,{id:'pastel',name:'მშვიდი პასტელი',desc:'თბილი, მშვიდი ფონი — ღია ვარდისფერი, იასამნისფერი, კრემისფერი, მწვანე და ცისფერი',dark:false,bg:'#FBF7F2',s2:'#F4EEF5',line:'#EAE2EC',accent:'#7C6BC4',soft:'#EFEAF9',vivid:true,pastel:true});
{const _ct=curTheme;curTheme=function(){let v=null,f=null;try{v=localStorage.getItem('ghr-theme');f=localStorage.getItem('ghr-pastel1')}catch(e){}
  if(!f&&(v===null||v==='vivid'||v==='business')){try{localStorage.setItem('ghr-theme','pastel');localStorage.setItem('ghr-pastel1','1')}catch(e){}return 'pastel'}return v===null?'pastel':_ct()}}
{const _ap=applyTheme;applyTheme=function(id){_ap(id);const t=THEMES.find(x=>x.id===id);const r=document.documentElement;if(t&&t.pastel){r.setAttribute('data-pastel','1');r.style.setProperty('--fg','#2E2A3A');r.style.setProperty('--muted','#77708A');r.style.setProperty('--g','#7C6BC4')}else r.removeAttribute('data-pastel')}}
// The current appearance and the original pastel palette are separately selectable.
const currentAppearance = THEMES.find(theme => theme.id === 'pastel');
THEMES.splice(THEMES.indexOf(currentAppearance) + 1, 0, {...currentAppearance, id:'pastel-classic'});
currentAppearance.name = 'ახალი';
currentAppearance.desc = 'დღევანდელი ფერები, ხატულები და ღილაკები';

{
  const applyPalette = applyTheme;
  applyTheme = function(id) {
    applyPalette(id);
    const root = document.documentElement;
    if (id === 'pastel') root.removeAttribute('data-hr-skin');
    else root.setAttribute('data-hr-skin', id || 'shift');
  };
  const style = document.createElement('style');
  style.id = 'hr-button-appearance';
  style.textContent = `
    html[data-hr-skin] {
      --hr-button-radius: 12px;
      --hr-icon-bg: var(--ic-bg);
      --hr-icon-ink: var(--ic-fg);
    }
    html[data-hr-skin][data-style="biz"], html[data-hr-skin][data-mono] {
      --hr-button-radius: 5px;
      --hr-icon-bg: var(--surface2);
      --hr-icon-ink: var(--accent);
    }
    html[data-hr-skin]:is([data-vivid]:not([data-mono]),[data-hr-skin="colorful"]) :is(.g-ic,.tb-ni,.eh-icon,.g-btn) {
      --hr-button-radius: 16px;
      --hr-icon-bg: color-mix(in srgb, var(--hr-category, var(--accent)) 15%, var(--surface));
      --hr-icon-ink: color-mix(in srgb, var(--hr-category, var(--accent)) 76%, #171322);
    }
    html[data-hr-skin] :is(.c-green,.c-teal) { --hr-category: #138765 }
    html[data-hr-skin] .c-orange { --hr-category: #be6512 }
    html[data-hr-skin] .c-blue { --hr-category: #2f6fe0 }
    html[data-hr-skin] .c-violet { --hr-category: #7650bd }
    html[data-hr-skin] .c-gray { --hr-category: #636572 }
    html[data-hr-skin] #gm-pf2 .g-btn {
      background: var(--accent); color: var(--accent-fg);
      border-radius: var(--hr-button-radius); box-shadow: inset 0 0 0 1px var(--line);
    }
    html[data-hr-skin] #gm-pf2 .g-row .g-ic,
    html[data-hr-skin] .tb-nb .tb-ni {
      background: var(--hr-icon-bg)!important; color: var(--hr-icon-ink)!important;
      border-radius: var(--hr-button-radius)!important; box-shadow: inset 0 0 0 1px var(--line)!important;
    }
    html[data-hr-skin]:root body :is(.main>.gm-mt,.employee-home .eh-tiles.gm-t4) .eh-tile.gm-pin:not([data-st="red"],[data-st="yellow"],[data-st="green"]) {
      --hr-category: var(--c, var(--accent));
      border-color: var(--line)!important; border-radius: var(--hr-button-radius)!important;
      background: var(--surface)!important; color: var(--fg)!important; box-shadow: 0 2px 4px color-mix(in srgb,var(--fg) 10%,transparent)!important;
    }
    html[data-hr-skin]:root body :is(.main>.gm-mt,.employee-home .eh-tiles.gm-t4) .eh-tile.gm-pin:not([data-st="red"],[data-st="yellow"],[data-st="green"]) .eh-icon {
      background: var(--hr-icon-bg)!important; color: var(--hr-icon-ink)!important;
      border-radius: var(--hr-button-radius)!important; box-shadow: none!important;
    }
  `;
  document.head.appendChild(style);
}
applyTheme(curTheme());
/* ===================== V3.64: countdown to the next shift on the work-day card ===================== */
function nextShiftStart(empId){const now=Date.now();const td=todayISO();
  return col.shifts.filter(s=>s.employeeId===empId&&s.date>=td).map(s=>{const sc=byId('schedules',s.scheduleId);if(!sc||!sc.start)return null;return {s,sc,at:new Date(s.date+'T'+sc.start+':00+04:00')}}).filter(x=>x&&x.at.getTime()>now&&!(typeof onLeave==='function'&&onLeave(empId,x.s.date))).sort((a,b)=>a.at-b.at)[0]||null}
function cdText(ms){const m=Math.max(0,Math.round(ms/60000));const d=Math.floor(m/1440),h=Math.floor(m%1440/60),mi=m%60;return [d?d+' დღე':'',h?h+' სთ':'',(!d&&mi)||(!d&&!h)?mi+' წთ':''].filter(Boolean).join(' ')}
function cdHtml(){if(!S.emp||attOpen())return '';const {day:td,schedule:sc}=checkInPlan();
  if(sc&&sc.start&&!(typeof onLeave==='function'&&onLeave(S.emp.id,td))&&!shiftRecToday()){const st=new Date(td+'T'+sc.start+':00+04:00');let en=new Date(td+'T'+(sc.end||sc.start)+':00+04:00');if(en<=st)en=new Date(en.getTime()+86400000);const now=Date.now();
    if(now>=st&&now<en)return `<div class="wd-cd late"><span class="wd-cdi">⏰</span><div><div class="wd-cdl">ცვლა უკვე დაიწყო</div><div class="wd-cdv num">${cdText(now-st)}-ის წინ</div><div class="wd-cds">${td===todayISO()?'დღეს':fmt(td)} · ${sc.start}–${sc.end||''} · დააჭირე „სამუშაოს დაწყებას“</div></div></div>`}
  const n=nextShiftStart(S.emp.id);if(!n)return '';const ms=n.at-Date.now();const k=SG_K[sgKind(n.sc)]||['ცვლა','sun'];
  const when=n.s.date===todayISO()?'დღეს':n.s.date===addDays(todayISO(),1)?'ხვალ':DOWS[dow(n.s.date)]+' '+fmt(n.s.date).slice(0,5);
  return `<div class="wd-cd ${ms<3600000?'soon':''}"><span class="wd-cdi">${SCH[k[1]]?SCH[k[1]][1]:''}</span><div><div class="wd-cdl">სამსახურში მისვლამდე დარჩა</div><div class="wd-cdv num">${cdText(ms)}</div><div class="wd-cds">${when} · ${esc(k[0])} ${n.sc.start}–${n.sc.end||''}</div></div></div>`}
{const _r=render;render=function(){_r();if(!S.emp||S.view!=='home')return;const host=document.querySelector('.main .wd');if(!host||host.querySelector('.wd-cd'))return;const h=cdHtml();if(!h)return;
  const anchor=host.querySelector('.wd-ctl');if(anchor)anchor.insertAdjacentHTML('beforebegin',h);else host.insertAdjacentHTML('beforeend',h)}}
setInterval(()=>{const el=document.querySelector('.main .wd .wd-cd');if(!el)return;el.outerHTML=cdHtml()||''},30000);
/* ===================== V3.65: keep the scroll position of open windows and lists when data refreshes ===================== */
{const _r=render;render=function(){const keep=[...document.querySelectorAll('.modal,.modal-bg,.modal *,.main .table-wrap,.rail .nav')].filter(e=>e.scrollTop>0||e.scrollLeft>0).map(e=>{const p=[];let n=e;while(n&&n!==document.body){p.unshift((n.className||n.tagName)+':'+[...(n.parentNode?n.parentNode.children:[])].indexOf(n));n=n.parentNode}return [p.join('>'),e.scrollTop,e.scrollLeft]});
  const ae=document.activeElement;const aid=ae&&ae.id;const sel=aid&&ae.selectionStart!=null?[ae.selectionStart,ae.selectionEnd]:null;
  _r();
  if(keep.length){const find=path=>{let n=document.body;for(const seg of path.split('>')){const i=+seg.slice(seg.lastIndexOf(':')+1);n=n&&n.children[i];if(!n)return null}return n};keep.forEach(([p,t,l])=>{const e=find(p);if(e){e.scrollTop=t;e.scrollLeft=l}})}
  if(aid){const n=document.getElementById(aid);if(n&&document.activeElement!==n&&/^(INPUT|TEXTAREA)$/.test(n.tagName)){try{n.focus({preventScroll:true});if(sel)n.setSelectionRange(sel[0],sel[1])}catch(e){}}}}}
/* ===================== V3.66: work-related applications — resignation, certificate, other request; manager remark / reprimand ===================== */
Object.assign(APP_TYPES,{resign:{l:'სამსახურიდან განთავისუფლება',single:true},cert:{l:'ცნობის მოთხოვნა',single:true},other:{l:'სხვა მოთხოვნა',single:true},remark:{l:'შენიშვნა / საყვედური',single:true,mgrOnly:true}});
SCH.resign=['#FDECEC',SV('<path d="M14 4H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h8" fill="none" stroke="#C0392B" stroke-width="2" stroke-linecap="round"/><path d="M11 12h10M18 9l3 3-3 3" fill="none" stroke="#C0392B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="12" r="1" fill="#C0392B"/>'),'განთავისუფლება'];
SCH.cert=['#E8F3EE',SV('<path d="M6 3h9l4 4v14H6z" fill="none" stroke="#1E7A55" stroke-width="2" stroke-linejoin="round"/><path d="M9 9h6M9 12h6" stroke="#1E7A55" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="2.2" fill="#1E7A55"/>'),'ცნობა'];
SCH.other=['#EEF1FA',SV('<path d="M4 5h16v11H9l-5 4z" fill="none" stroke="#3F5BA9" stroke-width="2" stroke-linejoin="round"/><path d="M8 9h8M8 12h5" stroke="#3F5BA9" stroke-width="2" stroke-linecap="round"/>'),'სხვა'];
SCH.remark=['#FFF3E0',SV('<path d="M12 3l9.5 17h-19z" fill="none" stroke="#C26A00" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v4" stroke="#C26A00" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.2" fill="#C26A00"/>'),'შენიშვნა'];
Object.assign(NA_IC,{resign:'resign',cert:'cert',other:'other',remark:'remark'});
const SINGLE=new Set(['resign','cert','other','remark']);
const REMARK_KINDS={note:'შენიშვნა',reprimand:'საყვედური',warning:'წერილობითი გაფრთხილება'};
const CERT_PURPOSE=['ბანკისთვის','საელჩოსთვის / ვიზისთვის','სახელმწიფო უწყებისთვის','სხვა'];
{const _w=appWhen;appWhen=function(a){if(!a||!SINGLE.has(a.type))return _w(a);
  if(a.type==='resign')return `ბოლო სამუშაო დღე ${fmt(a.from)}`;if(a.type==='cert')return `${esc(a.purpose||'ცნობა')} · ${fmt((a.createdAt||'').slice(0,10))}`;
  if(a.type==='remark')return `${REMARK_KINDS[a.kind]||'შენიშვნა'} · ${fmt(a.from)}`;return fmt((a.createdAt||'').slice(0,10))}}
{const _p=pill;pill=function(st,a){if(a&&a.type==='remark')return a.ackAt?'<span class="pill ok">✓ გაეცნო</span>':'<span class="pill warn">⏳ გასაცნობი</span>';return _p(st,a)}}
/* dialog: hide manager-only tiles, custom fields */
{const _n=newAppModal;newAppModal=function(f){_n(f);if(!isMgr()&&S.modal){S.modal=S.modal.replace(/<button type="button"[^>]*data-k="remark"[\s\S]*?<\/button>/,'');render()}}}
{const _t=appTypeChanged;appTypeChanged=function(){const t=val('at');if(!SINGLE.has(t))return _t();const f=document.getElementById('app-fields');if(!f)return;const v=(S._na&&S._na.v)||{};const td=todayISO();
  const dateF=(id,lab,v0,extra='')=>`<div class="field"><label for="${id}" class="na-fl">${lab}</label><div class="na-in"><span class="na-ii">${GICONS.calendar}</span><input id="${id}" type="date" value="${esc(v[id]||v0)}" ${extra} onchange="naSave(this);appCheck()"></div></div>`;
  let h='';
  if(t==='resign')h=dateF('af','ბოლო სამუშაო დღე',addDays(td,30),`min="${td}"`);
  if(t==='cert')h=`<div class="field"><label for="cp" class="na-fl">რისთვის გჭირდება</label><select id="cp" class="sx-in" onchange="naSave(this)">${CERT_PURPOSE.map(x=>`<option ${v.cp===x?'selected':''}>${x}</option>`).join('')}</select></div>`;
  if(t==='other')h='<p class="small muted" style="margin:0">აღწერე მოთხოვნა კომენტარში — ის მენეჯერს გაეგზავნება.</p>';
  if(t==='remark'){const team=(isAdmin()?activeEmps():activeEmps().filter(e=>subordinateOf(e))).filter(e=>e.id!==S.emp.id).sort((a,b)=>empName(a).localeCompare(empName(b)));
    h=`<div class="field"><label for="rm1" class="na-fl">თანამშრომელი</label><select id="rm1" class="sx-in" onchange="naSave(this)"><option value="">— აირჩიე —</option>${team.map(e=>`<option value="${e.id}" ${v.rm1===e.id?'selected':''}>${esc(empName(e))} · ${esc(unitName(e.unitId))}</option>`).join('')}</select></div>
    <div class="sw-l">სახე</div><div class="xt-hs">${Object.entries(REMARK_KINDS).map(([k,l])=>`<button type="button" class="xt-h ${(v.rm2||'note')===k?'on':''}" onclick="S._na.v.rm2='${k}';appTypeChanged()">${l}</button>`).join('')}</div>${dateF('af','შემთხვევის თარიღი',td,`max="${td}"`)}`}
  f.innerHTML=h;const ar=document.getElementById('ar');if(ar){ar.placeholder=t==='resign'?'მიზეზი (არასავალდებულო)':t==='remark'?'რა მოხდა — აუცილებელია':t==='other'?'რას ითხოვ — აუცილებელია':'დამატებითი ინფორმაცია (ენა, ასლების რაოდენობა…)';if(v.ar!==undefined&&ar.value!==v.ar)ar.value=v.ar}appCheck()}}
{const _c=appCheck;appCheck=function(){const t=val('at');if(!SINGLE.has(t))return _c();const box=document.getElementById('app-check');if(!box)return;let html='';
  if(t==='resign'){const d=val('af');const n=d?daysBetween(todayISO(),d):0;html=`<div class="lv-rule ${n<30?'bad':''}">${n<30?`⚠ შეტყობინება ${n} დღით ადრე — კანონით სავალდებულოა მინიმუმ 30 კალენდარული დღე (შრ. კოდ. მუხ. 48(3) [დასადასტურებელია]), თუ მხარეები სხვაგვარად არ შეთანხმდებიან.`:`შეტყობინება ${n} დღით ადრე ✓ (მინ. 30 დღე, შრ. კოდ. მუხ. 48(3) [დასადასტურებელია])`}</div>`}
  if(t==='cert')html='<div class="lv-rule">HR მოამზადებს ცნობას და შეგატყობინებს, როცა მზად იქნება.</div>';
  if(t==='remark')html='<div class="lv-rule">თანამშრომელს მაშინვე ეცნობება; მას შეუძლია წერილობითი ახსნის დაწერა. დისციპლინური ზომა გამოიყენება შრომითი ხელშეკრულების / შინაგანაწესის შესაბამისად (შრ. კოდ. მუხ. 23(2)(ზ)).</div>';
  box.innerHTML=html}}
{const _s=submitApp;submitApp=async function(f){const t=val('at');if(!SINGLE.has(t))return _s(f);const e=f?empOf(f):S.emp;const reason=(val('ar')||'').trim();const now=new Date().toISOString();const td=todayISO();
  const base={type:t,employeeId:e.id,from:td,to:'',days:0,reason,status:'pending',createdAt:now,approverId:e.managerId||null,byId:S.emp.id,comments:[],history:[H('შეიქმნა')]};
  if(!base.approverId){const adm=col.users.find(u=>u.role==='admin'&&u.employeeId!==e.id);base.approverId=adm?adm.employeeId:null}
  let rec;
  if(t==='resign'){const d=val('af');if(!d||d<td){toast('მიუთითე ბოლო სამუშაო დღე');return}rec={...base,from:d,noticeDays:daysBetween(td,d)}}
  if(t==='cert')rec={...base,purpose:val('cp')||'სხვა'};
  if(t==='other'){if(reason.length<3){toast('აღწერე მოთხოვნა (სავალდებულოა)');return}rec=base}
  if(t==='remark'){if(!isMgr())return;const who=val('rm1');if(!who){toast('აირჩიე თანამშრომელი');return}if(reason.length<3){toast('აღწერე რა მოხდა (სავალდებულოა)');return}const k=(S._na&&S._na.v.rm2)||'note';
    rec={...base,employeeId:who,from:val('af')||td,kind:k,status:'approved',approverId:S.emp.id,decidedBy:S.emp.id,decidedAt:now,history:[H(`${REMARK_KINDS[k]} გაიცა`)]}}
  const id=uid();await dbSet('applications',id,rec);
  if(t==='remark'){S._appCtx=id;try{await notify(rec.employeeId,`${REMARK_KINDS[rec.kind]} — ${empName(S.emp)}: ${reason}. გაეცანი და, თუ გსურს, დაწერე ახსნა.`,'warn',{appId:id})}finally{S._appCtx=null}}
  await audit('app.'+t,`${empName(empOf(rec.employeeId))}: ${APP_TYPES[t].l}`);closeModal();toast(t==='remark'?'გაიცა — თანამშრომელს ეცნობა':'გაიგზავნა მენეჯერთან')}}
/* remark: employee acknowledges; resignation approved → HR gets a task */
async function remarkAck(id){const a=byId('applications',id);if(!a||a.ackAt)return;await dbSet('applications',id,{...a,ackAt:new Date().toISOString(),history:[...(a.history||[]),H('თანამშრომელი გაეცნო')]});if(a.decidedBy)await notifyM(a.decidedBy,`${empName(S.emp)} გაეცნო: ${REMARK_KINDS[a.kind]||'შენიშვნა'} (${fmt(a.from)})`,'ok',{appId:id});closeModal();toast('დაფიქსირდა')}
{const _am=appModal;appModal=function(id){_am(id);const a=byId('applications',id);if(!a||!S.modal)return;
  if(a.type==='remark'&&a.employeeId===S.emp.id&&!a.ackAt){S.modal=S.modal.replace('<div class="cvm-sec cvm-line"><h3>კომენტარები',`<div class="apm-acts"><button class="btn primary" onclick="remarkAck('${id}')">✓ გავეცანი</button></div><p class="small muted" style="margin-top:8px">თუ არ ეთანხმები ან გინდა ახსნა, დაწერე კომენტარში — ის მენეჯერს გაეგზავნება.</p><div class="cvm-sec cvm-line"><h3>კომენტარები`);render()}
  if(SINGLE.has(a.type)){S.modal=S.modal.replace(/<button class="btn"[^>]*onclick="editAppModal\([^)]*\)">[^<]*<\/button>/,'');render()}}}
{const _d=decide;decide=async function(id,st,c){await _d(id,st,c);const a=byId('applications',id);if(a&&a.type==='resign'&&a.status==='approved'){const hr=(smsCfg().hr||[]).concat(col.users.filter(u=>u.role==='admin').map(u=>u.employeeId));for(const to of [...new Set(hr)].filter(x=>x!==S.emp.id))await notify(to,`განთავისუფლება დამტკიცდა: ${empName(empOf(a.employeeId))}, ბოლო დღე ${fmt(a.from)} — გააფორმე თანამშრომლის ბარათში („განთავისუფლება“).`,'warn',{appId:id})}}}
/* new application cards on the notifications board: remark acknowledgement button */
{const _c=ngCard;ngCard=function(g){let h=_c(g);const a=g.last.appId&&byId('applications',g.last.appId);if(a&&a.type==='remark'&&a.employeeId===S.emp.id&&!a.ackAt&&!h.includes('remarkAck'))h=h.replace(/<\/div>\s*$/,`<div class="ng-a"><button class="btn sm primary" onclick="event.stopPropagation();ngRead('${g.k}');remarkAck('${a.id}')">✓ გავეცანი</button></div></div>`);return h}}
{const _nd=ngNeed;ngNeed=function(g){const a=g.last.appId&&byId('applications',g.last.appId);if(a&&a.type==='remark')return a.employeeId===S.emp.id&&!a.ackAt;return _nd(g)}}
/* ===================== V3.67: "extra" work finishes directly — no confirm, no shift / break hints ===================== */
{const _co=checkOut;checkOut=function(){const a=attOpen();if(!a||!isExtra(a))return _co();const _m=Math.max(0,(Date.now()-new Date(a.in))/60000-brMin(a));if(!confirm('დავასრულო დამატებითი სამუშაო? ნამუშევარი: '+hm(_m)))return;wdFinish().then(async()=>{if(_m<5&&a.otAppId){try{const ap=byId('applications',a.otAppId);if(ap&&ap.status==='pending'){await dbSet('applications',ap.id,{...ap,status:'cancelled'});toast('5 წუთზე ნაკლებია — ზეგანაკვეთურის განაცხადი გაუქმდა');render();return}}catch(e){}}toast('დამატებითი სამუშაო დასრულდა · '+hm(_m))})}}
/* ===================== V3.68: when nothing is running, the card shows only what's next (no finished times / worked time / overtime badge) ===================== */
{const _r=render;render=function(){_r();if(!S.emp||S.view!=='home')return;const host=document.querySelector('.main .wd');if(!host||attOpen())return;
  host.querySelectorAll('.wd-kv,.wd-otp,.wd-xtp,.wd-gps').forEach(x=>x.remove());const f=host.querySelector('.wd-foot');if(f){const w=f.querySelector('.wd-worked');if(w&&w.parentElement)w.parentElement.remove()}
  const p=host.querySelector('.wd-pill.done');if(p){const td=todayISO();const sc=todayShift(S.emp.id,td);const sh=shiftRecToday();const lv=typeof onLeave==='function'&&onLeave(S.emp.id,td);
    if(sh&&sh.out&&!isExtra(sh)){/* real shift finished today — keep "დასრულდა" */}else if(sc&&!lv){p.className='wd-pill wait';p.textContent='⏳ არ დაწყებულა'}else{p.className='wd-pill rest';p.textContent='დასვენება'}}}}
/* ===================== V3.69: call an employee in outside the schedule ===================== */
if(!COLS.includes('callins')){COLS.push('callins');col.callins=[]}
const CI_ST={sent:['ელოდება პასუხს','warn'],accepted:['მოდის','ok'],declined:['ვერ მოვა','bad'],started:['მუშაობს','ok'],done:['დასრულდა','n'],cancelled:['გაუქმდა','n']};
const CALL_IC=I('<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>');
SX_EV.push(['callin.sent','hr','თანამშრომლის გამოძახება',true,['emp'],['emp','mgr'],'{კომპანია}: {სახელი}, გთხოვთ გამოცხადდეთ — {ობიექტი}, {თარიღი} {დრო}. მიზეზი: {ტექსტი}. უპასუხეთ: {ბმული}'],['callin.answer','hr','გამოძახებაზე პასუხი',true,['mgr'],['mgr','hr','admin'],'{თანამშრომელი} — გამოძახებაზე: {სტატუსი}. {მიზეზი}']);
SX_EV.slice(-2).forEach(r=>SX_DEF[r[0]]={k:r[0],g:r[1],l:r[2],on:r[3],to:r[4],roles:r[5],text:r[6]});
SX_COLS.add('callins');
{const _o=smsOnSave;smsOnSave=async function(c,id,o,n){if(c!=='callins')return _o(c,id,o,n);const e=empOf(n.employeeId);if(!e)return;const at=new Date(n.at);const ctx={ობიექტი:unitName(n.unitId),თარიღი:fmt(tbDay(n.at)),დრო:at.toTimeString().slice(0,5),ტექსტი:n.reason};
  if(!o)return smsEmit('callin.sent','ci|'+id,ctx,{emp:e});if(o.status!==n.status&&['accepted','declined'].includes(n.status))return smsEmit('callin.answer',n.status+'|'+id,{...ctx,სტატუსი:CI_ST[n.status][0],მიზეზი:n.comment||''},{emp:e,mgrs:[n.by]})}}
const myCallin=()=>col.callins.filter(c=>c.employeeId===S.emp.id&&['sent','accepted'].includes(c.status)&&new Date(c.at).getTime()+((+c.hours||8)*3600000)>Date.now()).sort((a,b)=>a.at.localeCompare(b.at))[0];
/* ---------- manager: create ---------- */
function callInModal(empId){if(!isMgr())return;const team=(isAdmin()?activeEmps():activeEmps().filter(e=>subordinateOf(e))).filter(e=>e.id!==S.emp.id).sort((a,b)=>empName(a).localeCompare(empName(b)));const e=empId?empOf(empId):null;
  S._ci={emp:empId||'',unit:e?e.unitId:'',when:'now',date:todayISO(),time:new Date(Date.now()+3600000).toTimeString().slice(0,5),h:'done',reason:''};ciOpen(team)}
function ciOpen(team){const c=S._ci;team=team||(isAdmin()?activeEmps():activeEmps().filter(e=>subordinateOf(e))).filter(e=>e.id!==S.emp.id).sort((a,b)=>empName(a).localeCompare(empName(b)));
  const at=c.when==='now'?new Date():new Date(c.date+'T'+c.time+':00');const d=iso(at);const warn=[];
  if(c.emp){const sh=todayShift(c.emp,todayISO()===d?d:d);if(sh)warn.push(`ამ დღეს უკვე აქვს ცვლა ${sh.start}–${sh.end}`);if(typeof onLeave==='function'&&onLeave(c.emp,d))warn.push('ამ დღეს შვებულებაშია / არასამუშაო დღე აქვს — წასვლა მხოლოდ მისი თანხმობით');
    const sid=null;const prev=col.shifts.find(x=>x.employeeId===c.emp&&x.date===addDays(d,-1));const ps=prev&&shSpan(addDays(d,-1),prev.scheduleId);if(ps&&(at-ps[1])/3600000<12&&(at-ps[1])>0)warn.push(`წინა ცვლიდან ${Math.round((at-ps[1])/360000)/10} სთ გავიდა — 12-საათიანი დასვენება ირღვევა (შრ. კოდ. მუხ. 24(4))`)}
  openModal(`<div class="cvm sw ci-mm"><div class="cvm-top"><span class="cvm-tt">გამოძახება</span><button class="sw-x" onclick="S._ci=null;closeModal()" aria-label="დახურვა">${SW_X}</button></div>
  <div class="cvm-hd"><span class="cvm-ic ci-big">${CALL_IC}</span><div><h2>თანამშრომლის გამოძახება</h2><p class="small muted" style="margin:2px 0 0">გრაფიკის გარეთ — ზეგანაკვეთური, თანამშრომლის თანხმობით</p></div></div>
  <label class="sw-l" for="ci1">თანამშრომელი</label><select id="ci1" class="sx-in" onchange="S._ci.emp=this.value;S._ci.unit=(empOf(this.value)||{}).unitId||'';ciOpen()"><option value="">— აირჩიე —</option>${team.map(e=>`<option value="${e.id}" ${c.emp===e.id?'selected':''}>${esc(empName(e))} · ${esc(unitName(e.unitId))}${e.phone?'':' (ნომრის გარეშე)'}</option>`).join('')}</select>
  <label class="sw-l" for="ci2">რომელ ობიექტზე</label><select id="ci2" class="sx-in" onchange="S._ci.unit=this.value">${col.units.filter(u=>u.type!=='org').sort((a,b)=>(a.name||'').localeCompare(b.name||'')).map(u=>`<option value="${u.id}" ${c.unit===u.id?'selected':''}>${esc(u.name)}</option>`).join('')}</select>
  <div class="sw-l">როდის</div><div class="xt-hs"><button type="button" class="xt-h ${c.when==='now'?'on':''}" onclick="S._ci.when='now';ciOpen()">ახლავე</button><button type="button" class="xt-h ${c.when==='at'?'on':''}" onclick="S._ci.when='at';ciOpen()">თარიღი და დრო</button></div>
  ${c.when==='at'?`<div class="na-row" style="margin-top:8px"><input type="date" class="sx-in" value="${c.date}" min="${todayISO()}" onchange="S._ci.date=this.value;ciOpen()"><input type="time" class="sx-in" value="${c.time}" onchange="S._ci.time=this.value;ciOpen()"></div>`:''}
  <div class="sw-l" style="margin-top:12px">რამდენი ხნით</div><div class="xt-hs"><button type="button" class="xt-h xt-done ${c.h==='done'?'on':''}" onclick="S._ci.h='done';ciOpen()">✓ როცა მორჩება</button>${[2,3,4,6,8].map(h=>`<button type="button" class="xt-h ${+c.h===h?'on':''}" onclick="S._ci.h=${h};ciOpen()">${h} სთ</button>`).join('')}</div>
  <label class="sw-l" for="ci3" style="margin-top:12px">მიზეზი <b style="color:var(--bad)">*</b></label><textarea id="ci3" class="xt-ta" rows="3" placeholder="მაგ.: კოლეგა ავად გახდა, საჭიროა ჩანაცვლება" oninput="S._ci.reason=this.value">${esc(c.reason)}</textarea>
  ${warn.length?`<div class="lv-rule bad">${warn.map(esc).join('<br>')}</div>`:''}
  <p class="small muted">თანამშრომელს მიუვა შეტყობინება (და SMS, თუ ჩართულია). თანხმობის შემთხვევაში ის ღილაკით დაიწყებს სამუშაოს — დრო ავტომატურად ჩაიწერება დადასტურებულ ზეგანაკვეთურად.</p>
  <div class="sw-btns"><button class="btn sw-cancel" onclick="S._ci=null;closeModal()">გაუქმება</button><button class="btn sw-send" onclick="ciSend()">${CALL_IC}<span>გამოძახება</span></button></div></div>`)}
async function ciSend(){const c=S._ci;if(!c.emp){toast('აირჩიე თანამშრომელი');return}if((c.reason||'').trim().length<3){toast('მიუთითე მიზეზი');return}
  const at=c.when==='now'?new Date():new Date(c.date+'T'+c.time+':00');const id=uid();const rec={employeeId:c.emp,unitId:c.unit||(empOf(c.emp)||{}).unitId,at:at.toISOString(),hours:c.h==='done'?0:(+c.h||0),reason:c.reason.trim(),by:S.emp.id,status:'sent',createdAt:new Date().toISOString()};
  await dbSet('callins',id,rec);S._noSms=true;try{await notify(c.emp,`📣 გამოძახება: ${unitName(rec.unitId)}, ${c.when==='now'?'ახლავე':fmt(tbDay(rec.at))+' '+at.toTimeString().slice(0,5)} · ${rec.reason} — ${empName(S.emp)}`,'warn',{callinId:id})}finally{S._noSms=false}
  await audit('callin',`${empName(empOf(c.emp))} → ${unitName(rec.unitId)}: ${rec.reason}`);S._ci=null;closeModal();toast('გამოძახება გაიგზავნა')}
/* ---------- employee: answer & start ---------- */
async function ciAnswer(id,ok){const c=byId('callins',id);if(!c||c.status!=='sent')return;if(!ok){openModal(`<div class="ci-m"><span class="ci-ic geo-bad">${CALL_IC}</span><h2>ვერ მოხვალ?</h2><textarea id="cin" class="xt-ta" rows="3" placeholder="მიზეზი (არასავალდებულო)"></textarea><div class="ci-b"><button class="btn primary" onclick="ciDecline('${id}')">გაგზავნა</button></div></div>`);return}
  await dbSet('callins',id,{...c,status:'accepted',answeredAt:new Date().toISOString()});await notifyM(c.by,`${empName(S.emp)} მოდის გამოძახებაზე — ${unitName(c.unitId)}`,'ok',{callinId:id});toast('დადასტურდა — მოსვლისას დააჭირე „გამოძახებით დაწყებას“')}
async function ciDecline(id){const c=byId('callins',id);const t=(val('cin')||'').trim();await dbSet('callins',id,{...c,status:'declined',comment:t,answeredAt:new Date().toISOString()});await notifyM(c.by,`${empName(S.emp)} ვერ მოვა გამოძახებაზე${t?': '+t:''}`,'bad',{callinId:id});closeModal();toast('პასუხი გაიგზავნა')}
function ciStart(id){const c=byId('callins',id);if(!c)return;if(attOpen()){toast('ჯერ დაასრულე მიმდინარე სამუშაო');return}
  S._extraNote='გამოძახება: '+c.reason;S._extraH=+c.hours||null;S._startKind='extra';S._ciActive=id;S._ciUnit=c.unitId;window._ciReal()}
{const _os=otOnStart;otOnStart=async function(a){const cid=S._ciActive;await _os(a);if(!cid)return;S._ciActive=null;S._ciUnit=null;const c=byId('callins',cid);const f=byId('attendance',a.id)||a;
  if(c){if(f.unitId!==c.unitId)await dbSet('attendance',a.id,{...f,unitId:c.unitId,callinId:cid});const ap=f.otAppId&&byId('applications',f.otAppId);
    if(ap)await dbSet('applications',ap.id,{...ap,status:'approved',decidedBy:c.by,decidedAt:new Date().toISOString(),callinId:cid,history:[...(ap.history||[]),H('დადასტურებულია — გამოძახება '+empName(empOf(c.by))+'-ის მიერ')]});
    await dbSet('callins',cid,{...c,status:'started',attId:a.id,startedAt:new Date().toISOString()});await notifyM(c.by,`${empName(S.emp)} დაიწყო სამუშაო გამოძახებით — ${unitName(c.unitId)}`,'ok',{callinId:cid})}}}
/* location check uses the called-in object */
/* home card: banner */
{const _r=render;render=function(){_r();if(!S.emp||S.view!=='home')return;const host=document.querySelector('.main .wd');const c=myCallin();if(!host||!c||host.querySelector('.ci-ban')||attOpen())return;
  const at=new Date(c.at);const when=at.getTime()<=Date.now()+60000?'ახლავე':(iso(at)===todayISO()?'დღეს ':fmt(iso(c.at))+' ')+at.toTimeString().slice(0,5);
  const b=c.status==='sent'?`<div class="ci-bb"><button class="btn" onclick="ciAnswer('${c.id}',false)">✕ ვერ მოვალ</button><button class="btn primary" onclick="ciAnswer('${c.id}',true)">✓ მოვდივარ</button></div>`:`<div class="ci-bb one"><button class="btn primary" onclick="ciStart('${c.id}')">▶ გამოძახებით დაწყება</button></div>`;
  host.insertAdjacentHTML('afterbegin',`<div class="ci-ban"><div class="ci-bh"><span class="ci-bi">${CALL_IC}</span><div><strong>გამოგიძახეს${c.status==='accepted'?' — დაადასტურე ✓':''}</strong><div class="small">${esc(unitName(c.unitId))} · ${when} · ${+c.hours?'~'+c.hours+' სთ':'სანამ მორჩები'}</div><div class="small muted">${esc(c.reason)} — ${esc(empName(empOf(c.by)))}</div></div></div>${b}</div>`)}}
/* notifications board: answer from the card */
{const _st=ngStatus;ngStatus=function(n){if(n.callinId){const c=byId('callins',n.callinId);if(c)return c.status==='sent'?'pending':['declined','cancelled'].includes(c.status)?'rejected':'approved'}return _st(n)}}
{const _nd=ngNeed;ngNeed=function(g){const n=g.last;if(n.callinId){const c=byId('callins',n.callinId);return !!c&&c.employeeId===S.emp.id&&c.status==='sent'}return _nd(g)}}
{const _c=ngCard;ngCard=function(g){let h=_c(g);const n=g.last;const c=n.callinId&&byId('callins',n.callinId);if(!c)return h;h=h.replace(/<strong>(ყურადღება|დადასტურება|უარი|ინფორმაცია)<\/strong>/,'<strong>📣 გამოძახება</strong>');
  const R=`event.stopPropagation();ngRead('${g.k}');`;const st=CI_ST[c.status]||['',''];h=h.replace('<div class="ng-f">',`<div class="ng-f"><span class="pill ${st[1]}">${st[0]}</span>`);
  if(c.employeeId===S.emp.id&&c.status==='sent')h=h.replace(/<\/div>\s*$/,`<div class="ng-a"><button class="btn sm" onclick="${R}ciAnswer('${c.id}',false)">✕ ვერ მოვალ</button><button class="btn sm primary" onclick="${R}ciAnswer('${c.id}',true)">✓ მოვდივარ</button></div></div>`);
  if(c.by===S.emp.id&&c.status==='sent')h=h.replace(/<\/div>\s*$/,`<div class="ng-a"><button class="btn sm" onclick="${R}ciCancel('${c.id}')">გაუქმება</button></div></div>`);return h}}
async function ciCancel(id){const c=byId('callins',id);if(!c||c.status!=='sent')return;await dbSet('callins',id,{...c,status:'cancelled'});await notify(c.employeeId,`გამოძახება გაუქმდა — ${unitName(c.unitId)}`,'info',{callinId:id});toast('გაუქმდა')}
/* ---------- buttons for managers ---------- */
{const _r=render;render=function(){_r();if(!S.emp||!isMgr())return;
  const ev=document.querySelector('.main .ev-acts');if(ev&&!ev.querySelector('.ci-btn'))ev.insertAdjacentHTML('beforeend',`<button class="btn ci-btn" onclick="callInModal()">${CALL_IC}<span>გამოძახება</span></button>`);
  const sg=document.querySelector('.main .sg-acts');if(sg&&!sg.querySelector('.ci-tile'))sg.insertAdjacentHTML('afterbegin',`<button class="sg-a ci-tile" onclick="callInModal()"><span class="sg-ai">${CALL_IC}</span><span class="sg-al">თანამშრომლის გამოძახება</span>${EV_IC.chev}</button>`);
  if(S.view==='employee'&&S.param){const h=document.querySelector('.main .page-head');if(h&&!h.querySelector('.ci-emp')){const e=empOf(S.param);if(e&&e.status==='active'&&e.id!==S.emp.id)h.insertAdjacentHTML('beforeend',`<button class="btn ci-emp" onclick="callInModal('${e.id}')">${CALL_IC}<span>გამოძახება</span></button>`)}}}}
/* render state of the call-in form while data refreshes */
{const _r=render;render=function(){_r();const t=document.getElementById('ci3');if(t&&S._ci&&t.value!==S._ci.reason)t.value=S._ci.reason}}
/* ===================== V3.72: location help — open settings, step-by-step, policy detection ===================== */
const geoPolicy=()=>{try{const p=document.permissionsPolicy||document.featurePolicy;if(p&&p.allowsFeature)return p.allowsFeature('geolocation')}catch(e){}return null};
const isIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function geoOpenSettings(){geoHelp(true)}
function geoHelp(after){const pol=geoPolicy();const ios=isIOS();
  const steps=ios?['გახსენი iPhone-ის <b>პარამეტრები (Settings)</b>','<b>კონფიდენციალურობა და უსაფრთხოება → მდებარეობის სერვისები</b> — ჩართე','სიაში აირჩიე <b>ბრაუზერი ან აპი, რომელშიც CHIDO HR გახსენი</b> → აირჩიე <b>„აპის გამოყენებისას“</b> და ჩართე <b>„ზუსტი მდებარეობა“</b>','დაბრუნდი აქ და დააჭირე <b>„ხელახლა ცდა“</b>']
    :['გახსენი ტელეფონის <b>პარამეტრები</b> → <b>მდებარეობა</b> — ჩართე','<b>Google ლოკაციის სიზუსტე</b> — ჩართე','<b>აპები → ბრაუზერი ან აპი, რომელშიც CHIDO HR გახსენი → ნებართვები → მდებარეობა</b> → „აპის გამოყენებისას“ + „ზუსტი“','დაბრუნდი აქ და დააჭირე <b>„ხელახლა ცდა“</b>'];
  openModal(`<div class="ci-m"><span class="ci-ic geo-bad">${GEO_IC}</span><h2>ლოკაციის ჩართვა</h2>
  ${pol===false?'<div class="lv-rule bad">⚠ ამ გვერდს ლოკაციის წვდომა ამ აპის შიდა ფანჯარაში აქვს დაბლოკილი — ტელეფონის პარამეტრებით ეს ვერ ჩაირთვება. გახსენი CHIDO HR პირდაპირ Safari-ში ან Chrome-ში და სცადე ხელახლა.</div>':''}
  <ol class="geo-steps">${steps.map(s=>`<li>${s}</li>`).join('')}</ol>
  ${after?'<p class="small muted">გახსენი პარამეტრები ხელით ზემოთ მითითებული გზით და დაბრუნდი CHIDO HR-ში.</p>':''}
  <div class="ci-b"><button class="btn" onclick="geoOpenSettings()">⚙ პარამეტრები</button><button class="btn primary" onclick="closeModal();hrRetryGeolocation()">↻ ხელახლა ცდა</button></div></div>`)}
/* test result: add the buttons */
{const _t=geoTest;geoTest=async function(){await _t();const el=document.getElementById('geo-test');if(el&&el.querySelector('.geo-res.bad')&&!el.querySelector('.geo-fix'))el.querySelector('.geo-res').insertAdjacentHTML('beforeend',`<div class="geo-fix"><button class="btn primary" onclick="geoOpenSettings()">⚙ ლოკაციის პარამეტრების ინსტრუქცია</button><button class="btn" onclick="geoHelp()">როგორ ჩავრთო?</button></div>`)}}
/* start refused for location → same help */
{const _f=geoFail;geoFail=function(msg,u){_f(msg,u);if(S.modal&&!S._pos){S.modal=S.modal.replace('<div class="ci-b">','<div class="ci-b"><button class="btn" onclick="closeModal();geoHelp()">⚙ ლოკაციის ჩართვა</button>');render()}}}
/* ===================== V3.73: month table editor + automatic schedule (rotation) + automatic attendance per employee ===================== */
const AUTO_IC=I('<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/><path d="M12 8v4l3 2"/>');
const schShort=sc=>{if(!sc)return '';const k=sgKind(sc);return k==='m'?'დ':k==='e'?'ს':k==='x'?'+':(sc.name||'?').slice(0,2)};
const AUTO_PRESETS=[
 ['5/2 დილა (ორშ–პარ)',['s_m','s_m','s_m','s_m','s_m','',''],true],
 ['5/2 საღამო (ორშ–პარ)',['s_e','s_e','s_e','s_e','s_e','',''],true],
 ['2 დილა · 2 საღამო · 2 დასვენება',['s_m','s_m','s_e','s_e','','']],
 ['3 დილა · 3 საღამო · 1 დასვენება',['s_m','s_m','s_m','s_e','s_e','s_e','']],
 ['2 დღე მუშაობა · 2 დასვენება (დილა)',['s_m','s_m','','']],
 ['დღე-ღამე: დილა · საღამო · 2 დასვენება',['s_m','s_e','','']]];
/* ---------- generator ---------- */
async function autoFill(empId,from,to,opt={}){const e=empOf(empId);const ap=e&&e.autoPat;if(!ap||!ap.seq||!ap.seq.length)return {n:0,skip:[]};await ensurePatternTypes();
  const out={n:0,skip:[]};const st=ap.start||from;const plan=[];const ov={};
  for(let d=from<st?st:from;d<=to;d=addDays(d,1)){const i=((daysBetween(st,d)%ap.seq.length)+ap.seq.length)%ap.seq.length;const want=ap.seq[i]||null;const ex=shiftAt(empId,d);const cur=ex?ex.scheduleId:null;
    if((typeof onLeave==='function'&&onLeave(empId,d))||(ex&&!ex.auto&&!opt.overwrite)||cur===want){ov[d]=cur;continue}ov[d]=want;plan.push({d,want,ex,cur})}
  for(const p of plan){if(p.want){const iss=restIssues(empId,p.d,p.want,ov);if(iss.length){ov[p.d]=null;p.skip=1;out.skip.push(`${fmt(p.d).slice(0,5)}: ${iss[0]}`)}}}
  if(opt.quiet)S._smsMute=true;
  try{for(const p of plan){const v=p.skip?null:p.want;if(v===p.cur)continue;if(!v){if(p.ex)await dbDel('shifts',p.ex.id)}else await dbSet('shifts',p.ex?p.ex.id:uid(),{employeeId:empId,date:p.d,scheduleId:v,auto:true});out.n++}}
  finally{if(opt.quiet)S._smsMute=false}return out}
/* automatic attendance: past shifts are recorded as worked (came at start, left at end) */
async function autoAttend(empId,upTo){const e=empOf(empId);if(!e||!e.autoPat||!e.autoPat.att)return 0;const since=e.autoPat.attSince||todayISO();let n=0;S._smsMute=true;
  try{for(const sh of col.shifts.filter(s=>s.employeeId===empId&&s.date>=since&&s.date<=upTo)){const span=shSpan(sh.date,sh.scheduleId);if(!span||span[1].getTime()>Date.now())continue;
    if(col.attendance.some(a=>a.employeeId===empId&&a.date===sh.date&&!isExtra(a)))continue;if(typeof onLeave==='function'&&onLeave(empId,sh.date))continue;
    await dbSet('attendance',uid(),{employeeId:empId,date:sh.date,in:span[0].toISOString(),out:span[1].toISOString(),unitId:e.unitId,kind:'shift',auto:'schedule',note:'ავტომატურად — გრაფიკის მიხედვით'});n++}}finally{S._smsMute=false}return n}
/* daily upkeep (manager/admin session): keep 35 days ahead filled, record attendance */
async function autoTick(){if(globalThis.HROwner?.historicalDay(todayISO(),col.attendance))return;if(!S.emp||!isMgr()||S._autoBusy)return;const key=todayISO()+new Date().getHours();if(S._autoKey===key)return;S._autoKey=key;S._autoBusy=true;
  try{for(const e of activeEmps().filter(e=>e.autoPat&&e.autoPat.on)){await autoFill(e.id,todayISO(),addDays(todayISO(),35),{quiet:true});await autoAttend(e.id,todayISO())}}finally{S._autoBusy=false}}
setTimeout(()=>autoTick().catch(()=>{}),9000);setInterval(()=>autoTick().catch(()=>{}),600000);
/* ---------- auto-schedule editor ---------- */
function autoModal(empId){const e=empOf(empId);if(!e)return;const ap=e.autoPat||{};S._ap={id:empId,seq:(ap.seq||['s_m','s_m','s_e','s_e','','']).slice(),start:ap.start||weekStart(todayISO()),on:ap.on!==false,att:!!ap.att,over:false,months:2};apOpen()}
const apItem=s=>{if(!s)return ['დასვენება','off'];const sc=byId('schedules',s)||PATTERN_TYPES.find(t=>t.key===s);const k=sgKind(sc);return [k==='m'?'დილა':k==='e'?'საღამო':k==='x'?'დამატებითი':(sc&&sc.name)||'ცვლა',k==='m'?'sun':k==='e'?'moon':'plus']};
function apOpen(){const a=S._ap;const e=empOf(a.id);const opts=[...new Map([...PATTERN_TYPES.map(t=>[t.key,t]),...col.schedules.map(s=>[s.id,s])]).values()];
  const prev=[...Array(14)].map((_,i)=>{const d=addDays(todayISO(),i);const j=((daysBetween(a.start,d)%a.seq.length)+a.seq.length)%a.seq.length;const it=apItem(a.seq[j]);return `<div class="ap-pd"><span>${DOWS[dow(d)]}</span><span class="ap-pi ${it[1]}">${SCH[it[1]]?SCH[it[1]][1]:''}</span><b class="num">${d.slice(8)}</b></div>`}).join('');
  openModal(`<div class="cvm sw ap-m"><div class="cvm-top"><span class="cvm-tt">ავტომატური გრაფიკი</span><button class="sw-x" onclick="S._ap=null;closeModal()" aria-label="დახურვა">${SW_X}</button></div>
  <div class="cvm-hd"><span class="cvm-ic ap-big">${AUTO_IC}</span><div><h2>${esc(empName(e))}</h2><p class="small muted" style="margin:2px 0 0">${esc(unitName(e.unitId))} · ციკლი მეორდება ავტომატურად</p></div></div>
  <div class="sw-l">მზა შაბლონი</div><div class="ap-pre">${AUTO_PRESETS.map((p,i)=>`<button type="button" class="xt-h" onclick="apPreset(${i})">${p[0]}</button>`).join('')}</div>
  <div class="sw-l" style="margin-top:12px">ციკლი (${a.seq.length} დღე) — დააჭირე დღეს ცვლილებისთვის</div>
  <div class="ap-seq">${a.seq.map((s,i)=>{const it=apItem(s);return `<button type="button" class="ap-d ${it[1]}" onclick="apCycle(${i})"><small>${i+1}</small><span class="ap-pi ${it[1]}">${SCH[it[1]]?SCH[it[1]][1]:''}</span><b>${it[0]}</b>${a.seq.length>1?`<i onclick="event.stopPropagation();apDel(${i})" aria-label="წაშლა">×</i>`:''}</button>`}).join('')}<button type="button" class="ap-d add" onclick="apAdd()">＋<b>დღის დამატება</b></button></div>
  <p class="small muted">დაჭერით იცვლება: დილა → საღამო → დამატებითი → დასვენება.</p>
  <div class="na-row"><div class="field"><label class="na-fl">ციკლი იწყება (1-ლი დღე)</label><input type="date" class="sx-in" value="${a.start}" onchange="S._ap.start=this.value;apOpen()"></div><div class="field"><label class="na-fl">შევსება წინასწარ</label><select class="sx-in" onchange="S._ap.months=+this.value">${[1,2,3,6].map(m=>`<option value="${m}" ${a.months===m?'selected':''}>${m} თვე</option>`).join('')}</select></div></div>
  <div class="sw-l">პირველი 14 დღე</div><div class="ap-prev">${prev}</div>
  <div class="sx-opt" style="margin-top:12px"><div><strong>ავტომატურად გაგრძელება</strong><div class="small muted">ყოველდღე ავსებს მომდევნო 35 დღეს</div></div>${sxSw(a.on,'S._ap.on=!S._ap.on;apOpen()','ავტომატურად გაგრძელება')}</div>
  <div class="sx-opt" style="margin-top:8px"><div><strong>დასწრება ავტომატურად</strong><div class="small muted">მოვიდა / წავიდა / დაისვენა — გრაფიკის მიხედვით ჩაიწერება, ღილაკის გარეშე (თანამშრომლებისთვის, ვინც აპს არ იყენებს)</div></div>${sxSw(a.att,'S._ap.att=!S._ap.att;apOpen()','დასწრება ავტომატურად')}</div>
  <div class="sx-opt" style="margin-top:8px"><div><strong>ხელით ჩაწერილი ცვლების გადაწერა</strong><div class="small muted">გამორთულისას ხელით დანიშნულ ცვლებს არ ეხება</div></div>${sxSw(a.over,'S._ap.over=!S._ap.over;apOpen()','გადაწერა')}</div>
  <div class="sw-btns">${e.autoPat?`<button class="btn sw-cancel" onclick="apOff()">გამორთვა</button>`:'<button class="btn sw-cancel" onclick="S._ap=null;closeModal()">გაუქმება</button>'}<button class="btn sw-send" onclick="apSave()">${AUTO_IC}<span>შენახვა და შევსება</span></button></div></div>`)}
function apPreset(i){const p=AUTO_PRESETS[i];S._ap.seq=p[1].slice();if(p[2])S._ap.start=weekStart(todayISO());apOpen()}
function apCycle(i){const order=['s_m','s_e','s_x',''];const c=S._ap.seq[i]||'';S._ap.seq[i]=order[(order.indexOf(c)+1)%order.length];apOpen()}
function apAdd(){S._ap.seq.push('');apOpen()}function apDel(i){S._ap.seq.splice(i,1);apOpen()}
async function apSave(){const a=S._ap;if(!a.seq.some(Boolean)){toast('ციკლში ერთი სამუშაო დღე მაინც უნდა იყოს');return}const e=empOf(a.id);
  const pat={seq:a.seq,start:a.start,on:a.on,att:a.att,attSince:a.att?((e.autoPat&&e.autoPat.attSince)||todayISO()):null,by:S.emp.id,at:new Date().toISOString()};
  S._smsMute=true;try{await dbSet('employees',a.id,{...e,autoPat:pat})}finally{S._smsMute=false}
  toast('ვავსებ გრაფიკს…');const r=await autoFill(a.id,todayISO()>a.start?todayISO():a.start,addDays(todayISO(),30*a.months),{overwrite:a.over});if(a.att)await autoAttend(a.id,todayISO());
  await audit('schedule.auto',`${empName(e)}: ${a.seq.map(s=>apItem(s)[0]).join('-')} · ${r.n} დღე`);S._ap=null;closeModal();
  if(r.skip.length)openModal(`<div class="ci-m"><span class="ci-ic ap-big">${AUTO_IC}</span><h2>გრაფიკი შეივსო — ${r.n} დღე</h2><p>${r.skip.length} დღე გამოტოვდა დასვენების წესის გამო (შრ. კოდ. მუხ. 24):</p><div class="lv-rule bad" style="text-align:left">${r.skip.slice(0,8).map(esc).join('<br>')}${r.skip.length>8?'<br>…':''}</div><div class="ci-b"><button class="btn primary" onclick="closeModal()">კარგი</button></div></div>`);else toast(`გრაფიკი შეივსო — ${r.n} დღე`)}
async function apOff(){const e=empOf(S._ap.id);const x={...e};delete x.autoPat;S._smsMute=true;try{await dbSet('employees',e.id,x)}finally{S._smsMute=false}
  const fut=col.shifts.filter(s=>s.employeeId===e.id&&s.auto&&s.date>todayISO());if(fut.length&&confirmAuto(fut.length)){S._smsMute=true;try{for(const s of fut)await dbDel('shifts',s.id)}finally{S._smsMute=false}}S._ap=null;closeModal();toast('ავტომატური გრაფიკი გამოირთო')}
const confirmAuto=n=>{try{return window.confirm(`წავშალო მომავალი ${n} ავტომატური ცვლა?`)}catch(e){return false}};
/* ---------- month table ---------- */
function monthGridView(){if(!isMgr())return schedulesView();const m=S.mgMonth||todayISO().slice(0,7);const [y,mo]=m.split('-');const dim=new Date(+y,+mo,0).getDate();const days=[...Array(dim)].map((_,i)=>`${m}-${String(i+1).padStart(2,'0')}`);
  const unitId=S.schedUnit||S.emp.unitId||(col.units.find(u=>u.type==='branch')||{}).id;const emps=activeEmps().filter(e=>e.unitId===unitId&&(isAdmin()||subordinateOf(e)||e.id===S.emp.id)).sort((a,b)=>empName(a).localeCompare(empName(b)));
  const opts=[...new Map([...PATTERN_TYPES.map(t=>[t.key,t]),...col.schedules.map(s=>[s.id,s])]).values()].sort((a,b)=>(a.start||'').localeCompare(b.start||''));const td=todayISO();
  const cell=(e,d)=>{const lv=col.applications.find(a=>a.employeeId===e.id&&a.status==='approved'&&APP_TYPES[a.type]&&!APP_TYPES[a.type].hours&&!SINGLE.has(a.type)&&a.from<=d&&a.to>=d);
    if(lv){const k=NA_IC[lv.type]||'paid';return `<td class="mg-c lv" title="${esc(APP_TYPES[lv.type].l)}"><span class="mg-lv" style="background:${(SCH[k]||SCH.paid)[0]}">${esc(APP_TYPES[lv.type].l.slice(0,3))}</span></td>`}
    const sh=shiftAt(e.id,d);const sc=sh&&byId('schedules',sh.scheduleId);const k=sc?sgKind(sc):'none';
    return `<td class="mg-c ${k} ${sh&&sh.auto?'auto':''} ${d===td?'today':''}"><select aria-label="${esc(empName(e))} ${fmt(d)}" onchange="setShift('${e.id}','${d}',this.value)"><option value="">·</option>${opts.map(o=>`<option value="${o.id||o.key}" ${sh&&sh.scheduleId===(o.id||o.key)?'selected':''}>${schShort(o)} ${esc(o.start||'')}</option>`).join('')}</select><span class="mg-t">${sc?schShort(sc):''}</span></td>`};
  const hrs=e=>Math.round(days.reduce((n,d)=>{const sh=shiftAt(e.id,d);return n+(sh?((byId('schedules',sh.scheduleId)||{}).hours||0):0)},0)*10)/10;
  const nm=addMonths(m+'-01',-1).slice(0,7),nx=addMonths(m+'-01',1).slice(0,7);
  return `<div class="mg"><div class="sg-top"><div class="sg-wk"><button class="sg-nav" onclick="S.mgMonth='${nm}';render()" aria-label="წინა თვე">${EV_IC.chl}</button><div class="sg-range">${EV_IC.cal}<span>${MONTHS[+mo-1]} ${y}</span></div><button class="sg-nav" onclick="S.mgMonth='${nx}';render()" aria-label="შემდეგი თვე">${EV_IC.chev}</button></div>
    <div class="ev-sel sg-u">${EV_IC.users}${sel('mgu',col.units.filter(u=>u.type!=='org').map(u=>[u.id,u.name]),unitId,'onchange="S.schedUnit=this.value;render()" aria-label="ობიექტი"')}<span class="ev-sc">${EV_IC.down}</span></div></div>
  <div class="mg-leg"><span class="mg-k m">დ — დილა</span><span class="mg-k e">ს — საღამო</span><span class="mg-k x">+ — დამატებითი</span><span class="mg-k a">${AUTO_IC} ავტომატური</span></div>
  <div class="mg-wrap"><table class="mg-t"><thead><tr><th class="mg-n">თანამშრომელი</th>${days.map(d=>`<th class="${isWorkDay(d)?'':'we'} ${d===td?'today':''}"><small>${DOWS[dow(d)].slice(0,2)}</small>${+d.slice(8)}</th>`).join('')}<th>სთ</th></tr></thead>
  <tbody>${emps.map(e=>`<tr><th class="mg-n"><div class="mg-nm"><span>${esc(empName(e))}</span><button class="mg-ab ${e.autoPat&&e.autoPat.on?'on':''}" onclick="autoModal('${e.id}')" title="ავტომატური გრაფიკი">${AUTO_IC}${e.autoPat&&e.autoPat.on?'<i>ავტო</i>':''}</button></div></th>${days.map(d=>cell(e,d)).join('')}<td class="mg-h num">${hrs(e)}</td></tr>`).join('')||`<tr><td colspan="${dim+2}" class="empty">თანამშრომლები არ არიან</td></tr>`}</tbody></table></div>
  <p class="sg-note">${EV_IC.info}<span>უჯრაზე დაჭერით ირჩევ ცვლას. ${AUTO_IC} — ავტომატური გრაფიკი (ციკლი: მაგ. 2 დილა · 2 საღამო · 2 დასვენება; ან დასწრება ავტომატურად). დასვენების წესის (12 სთ / კვირეული 24 სთ) დამრღვევი ცვლა არ ჩაიწერება.</span></p></div>`}
{const _s=V3SUB.work;V3SUB.work=()=>{const t=_s();const i=t.findIndex(x=>x[0]==='schedules');t.splice(i+1,0,['monthgrid','თვის ცხრილი',isMgr]);return t}}
V3MAP.monthgrid=()=>monthGridView();V3TAB_IC.monthgrid=I('<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 4v17M13 9v12M18 9v12M3 15h18"/>');
/* auto button also on the weekly cards */
{const _r=render;render=function(){_r();if(!isMgr()||S.view!=='work')return;document.querySelectorAll('.main .sg-card').forEach(c=>{if(c.querySelector('.mg-ab'))return;const n=c.querySelector('.sg-hn strong');const e=n&&activeEmps().find(x=>empName(x)===n.textContent);if(!e)return;
  c.querySelector('.sg-h').insertAdjacentHTML('beforeend',`<button class="mg-ab big ${e.autoPat&&e.autoPat.on?'on':''}" onclick="autoModal('${e.id}')">${AUTO_IC}<span>${e.autoPat&&e.autoPat.on?'ავტო ჩართულია':'ავტომატური გრაფიკი'}</span></button>`)})}}
/* manual edit of an auto shift becomes manual */
{const _ss=setShift;setShift=async function(empId,d,sid){if(sid&&!byId('schedules',sid)&&PATTERN_TYPES.some(t=>t.key===sid))await ensurePatternTypes();return _ss(empId,d,sid)}}
{const _r=render;render=function(){const w0=document.querySelector('.main .mg-wrap');const had=w0&&w0.dataset.k;_r();const w=document.querySelector('.main .mg-wrap');if(!w)return;const k=(S.mgMonth||'')+S.schedUnit;if(w.dataset.k===k||had===k&&w.scrollLeft)return;w.dataset.k=k;const t=w.querySelector('th.today');if(t&&!w.scrollLeft)w.scrollLeft=Math.max(0,t.offsetLeft-170-34*2)}}
/* ===================== V3.74: permanent shift swap (two colleagues trade their whole future schedule) ===================== */
APP_TYPES.permswap={l:'მუდმივი გაცვლა',single:true};
SCH.permswap=['#E8F1FB',SV('<path d="M4 8h13l-3-3M20 16H7l3 3" fill="none" stroke="#2563EB" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="8" r="2" fill="#2563EB"/><circle cx="4" cy="16" r="2" fill="#2563EB"/>'),'მუდმივი გაცვლა'];
NA_IC.permswap='permswap';
const permEnd=(a,b,from)=>col.shifts.filter(s=>(s.employeeId===a||s.employeeId===b)&&s.date>=from).reduce((m,s)=>s.date>m?s.date:m,from);
function permPlan(w){const A=w.fromId,B=w.toId,from=w.dateA,to=permEnd(A,B,from);const oa={},ob={},ch=[];
  for(let d=from;d<=to;d=addDays(d,1)){if(onLeave(A,d)||onLeave(B,d))continue;const sa=shiftAt(A,d),sb=shiftAt(B,d);const va=sa?sa.scheduleId:null,vb=sb?sb.scheduleId:null;if(va===vb)continue;oa[d]=vb;ob[d]=va;ch.push({d,sa,sb,va,vb})}
  const iss=[];ch.forEach(c=>{if(c.vb)restIssues(A,c.d,c.vb,oa).forEach(x=>iss.push(`${empName(empOf(A))} ${fmt(c.d).slice(0,5)}: ${x}`));if(c.va)restIssues(B,c.d,c.va,ob).forEach(x=>iss.push(`${empName(empOf(B))} ${fmt(c.d).slice(0,5)}: ${x}`))});
  return {ch,iss:[...new Set(iss)],to}}
{const _ap=applySwap;applySwap=async function(w){if(!w.permanent)return _ap(w);const {ch}=permPlan(w);
  for(const c of ch){if(c.sa&&c.vb)await dbSet('shifts',c.sa.id,{...c.sa,scheduleId:c.vb,permSwap:w.id});else if(c.sa)await dbDel('shifts',c.sa.id);
    if(c.sb&&c.va)await dbSet('shifts',c.sb.id,{...c.sb,scheduleId:c.va,permSwap:w.id});else if(c.sb)await dbDel('shifts',c.sb.id);
    if(!c.sa&&c.vb)await dbSet('shifts',uid(),{employeeId:w.fromId,date:c.d,scheduleId:c.vb,auto:!!(c.sb&&c.sb.auto),permSwap:w.id});
    if(!c.sb&&c.va)await dbSet('shifts',uid(),{employeeId:w.toId,date:c.d,scheduleId:c.va,auto:!!(c.sa&&c.sa.auto),permSwap:w.id})}
  /* automatic schedules follow the people: each gets the other's cycle */
  const ea=empOf(w.fromId),eb=empOf(w.toId);if(ea&&eb&&(ea.autoPat||eb.autoPat)){S._smsMute=true;try{const pa=ea.autoPat,pb=eb.autoPat;const x={...ea},y={...eb};delete x.autoPat;delete y.autoPat;if(pb)x.autoPat={...pb,att:pa?pa.att:false};if(pa)y.autoPat={...pa,att:pb?pb.att:false};await dbSet('employees',ea.id,x);await dbSet('employees',eb.id,y)}finally{S._smsMute=false}}
  await audit('swap.permanent',`${empName(ea)} ↔ ${empName(eb)} ${fmt(w.dateA)}-დან · ${ch.length} დღე`)}}
{const _p=swapPreview;swapPreview=function(w){if(w&&w.permanent)return {a:null,b:null,issues:[]};return _p(w)}}
{const _d=swapDetails;swapDetails=function(w){if(w&&w.permanent)return `მუდმივი გაცვლა: ${empName(empOf(w.fromId))} ↔ ${empName(empOf(w.toId))} · ${fmt(w.dateA)}-დან ერთმანეთის გრაფიკით · ${unitName((empOf(w.fromId)||{}).unitId)}`;return _d(w)}}
{const _m=mateAnswer;mateAnswer=async function(id,yes){const w=byId('swaps',id);if(!w||!w.permanent)return _m(id,yes);if(w.status!=='awaiting_mate'||w.toId!==S.emp.id)return;if(!yes)return _m(id,yes);
  await dbSet('swaps',id,{...w,status:'pending',mateAnswer:'yes',mateAnsweredAt:new Date().toISOString(),deadline:null,history:[...(w.history||[]),H('კოლეგა დათანხმდა')]});
  const mgr=(empOf(w.fromId)||{}).managerId;const tos=mgr?[mgr]:col.users.filter(u=>u.role==='admin').map(u=>u.employeeId);for(const m of tos)await notify(m,`მუდმივი გაცვლა — კოლეგა დათანხმდა, საჭიროა შენი დადასტურება: ${swapDetails(w)}`,'warn',{swapId:id});
  await notify(w.fromId,`${empName(S.emp)} დაგეთანხმა მუდმივ გაცვლაზე; ელოდება მენეჯერს`,'ok',{swapId:id});toast('თანხმობა გაიგზავნა მენეჯერთან')}}
{const _d=decideSwap;decideSwap=async function(id,st,auto){const w=byId('swaps',id);if(w&&w.permanent){if(auto)return;if(st==='approved'){const {iss}=permPlan(w);if(iss.length){openModal(`<div class="ci-m"><span class="ci-ic geo-bad">${SCH.permswap[1]}</span><h2>გაცვლა ვერ დადასტურდება</h2><p>ერთმანეთის გრაფიკზე გადასვლისას დასვენების წესი ირღვევა (შრ. კოდ. მუხ. 24):</p><div class="lv-rule bad" style="text-align:left">${iss.slice(0,6).map(esc).join('<br>')}</div><p class="small muted">შეცვალე გაცვლის დაწყების თარიღი ან გრაფიკი გარდამავალ დღეებში.</p><div class="ci-b"><button class="btn primary" onclick="closeModal()">კარგი</button></div></div>`);return}}}return _d(id,st,auto)}}
/* new application dialog */
{const _t=appTypeChanged;appTypeChanged=function(){if(val('at')!=='permswap')return _t();const f=document.getElementById('app-fields');if(!f)return;const v=(S._na&&S._na.v)||{};const me=S.emp;
  const mates=activeEmps().filter(e=>e.unitId===me.unitId&&e.id!==me.id).sort((a,b)=>empName(a).localeCompare(empName(b)));const def=addDays(todayISO(),1);
  f.innerHTML=`<div class="field"><label for="pm1" class="na-fl">ვისთან ცვლი</label><select id="pm1" class="sx-in" onchange="naSave(this);appCheck()"><option value="">— აირჩიე კოლეგა —</option>${mates.map(e=>`<option value="${e.id}" ${v.pm1===e.id?'selected':''}>${esc(empName(e))} · ${esc(posName(e.positionId))}</option>`).join('')}</select></div>
  <div class="field"><label for="af" class="na-fl">რომელი დღიდან</label><div class="na-in"><span class="na-ii">${GICONS.calendar}</span><input id="af" type="date" min="${def}" value="${esc(v.af||def)}" onchange="naSave(this);appCheck()"></div></div>`;
  const ar=document.getElementById('ar');if(ar)ar.placeholder='კომენტარი კოლეგას და მენეჯერს (არასავალდებულო)';appCheck()}}
const pmLab=s=>{if(!s)return '<span class="pm-r">დასვ.</span>';const sc=byId('schedules',s)||PATTERN_TYPES.find(t=>t.key===s);const k=sc?sgKind(sc):'';return `<span class="pm-${k}">${k==='m'?'დილა':k==='e'?'საღამო':k==='x'?'დამატ.':esc((sc&&sc.name)||'')}</span>`};
{const _c=appCheck;appCheck=function(){if(val('at')!=='permswap')return _c();const box=document.getElementById('app-check');if(!box)return;const to=val('pm1'),from=val('af');if(!to||!from){box.innerHTML='<div class="lv-rule">აირჩიე კოლეგა — ქვემოთ გამოჩნდება, როგორ შეიცვლება ორივეს გრაფიკი.</div>';return}
  const days=[...Array(7)].map((_,i)=>addDays(from,i));const g=(e,d)=>{const s=shiftAt(e,d);return s?s.scheduleId:null};const me=S.emp.id;const {iss,ch,to:end}=permPlan({fromId:me,toId:to,dateA:from});
  box.innerHTML=`<div class="pm-t"><table><thead><tr><th></th>${days.map(d=>`<th>${DOWS[dow(d)].slice(0,2)}<br><b>${d.slice(8)}</b></th>`).join('')}</tr></thead><tbody>
  <tr><th>შენ · ახლა</th>${days.map(d=>`<td>${pmLab(g(me,d))}</td>`).join('')}</tr><tr class="pm-new"><th>შენ · შემდეგ</th>${days.map(d=>`<td>${pmLab(onLeave(me,d)||onLeave(to,d)?g(me,d):g(to,d))}</td>`).join('')}</tr>
  <tr><th>${esc(empName(empOf(to)).split(' ')[0])} · ახლა</th>${days.map(d=>`<td>${pmLab(g(to,d))}</td>`).join('')}</tr><tr class="pm-new"><th>${esc(empName(empOf(to)).split(' ')[0])} · შემდეგ</th>${days.map(d=>`<td>${pmLab(onLeave(me,d)||onLeave(to,d)?g(to,d):g(me,d))}</td>`).join('')}</tr></tbody></table></div>
  <div class="lv-rule ${iss.length?'bad':''}">${iss.length?'⚠ დასვენების წესი ირღვევა: '+esc(iss[0])+' — აირჩიე სხვა თარიღი':`✓ ${fmt(from)}-დან ${fmt(end)}-მდე გრაფიკი (${ch.length} დღე) და ავტომატური გრაფიკი სამუდამოდ გადაიცვლება. ჯერ კოლეგა დაეთანხმება, შემდეგ — მენეჯერი.`}</div>`}}
{const _s=submitApp;submitApp=async function(f){if(val('at')!=='permswap')return _s(f);const to=val('pm1'),from=val('af');if(!to){toast('აირჩიე კოლეგა');return}if(!from||from<=todayISO()){toast('აირჩიე ხვალინდელი ან შემდგომი თარიღი');return}
  const w={id:uid(),permanent:true,fromId:S.emp.id,toId:to,dateA:from,dateB:from,note:(val('ar')||'').trim(),status:'awaiting_mate',createdAt:new Date().toISOString(),deadline:null,history:[H('მუდმივი გაცვლის მოთხოვნა გაიგზავნა კოლეგას')]};
  await dbSet('swaps',w.id,w);await notify(to,`🔄 ${empName(S.emp)} გთავაზობს მუდმივ გაცვლას — ${fmt(from)}-დან შენ მიიღებ მის გრაფიკს, ის — შენსას.${w.note?' „'+w.note+'“':''} დაეთანხმე?`,'warn',{swapId:w.id});
  await audit('swap.permanent.request',`${empName(S.emp)} ↔ ${empName(empOf(to))} ${from}`);closeModal();toast('გაიგზავნა კოლეგას')}}
/* ===================== V3.75: named weekly schedule templates (own times) → attach to employees, filled automatically ===================== */
const WT_IC=I('<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/><path d="M7 13h3M7 17h3M14 13h3"/>');
const wtList=()=>settings().weekTpls||[];
const hmMin=t=>{const [h,m]=String(t||'0:0').split(':');return (+h)*60+(+m)};
const spanH=(s,e,br)=>{let m=hmMin(e)-hmMin(s);if(m<=0)m+=1440;return Math.round((m-(br||0))/60*100)/100};
async function wtEnsureSched(s,e,br){const id=`tm_${s.replace(':','')}_${e.replace(':','')}_${br||0}`;if(!byId('schedules',id))await dbSet('schedules',id,{name:`${s}–${e}`,start:s,end:e,breakMin:br||0,hours:spanH(s,e,br)});return id}
async function wtSaveAll(list){const st={...settings(),weekTpls:list};await dbSet('settings','main',st)}
/* ---------- page ---------- */
function wtView(){if(!isMgr())return '<div class="card empty">წვდომა მხოლოდ მენეჯერს აქვს</div>';const L=wtList();
  const cnt=id=>activeEmps().filter(e=>e.autoPat&&e.autoPat.tplId===id).length;
  return `<div class="wt"><div class="wt-top"><div><strong>კვირის შაბლონები</strong><div class="small muted">შექმენი გრაფიკი შენი დროებით, დაარქვი სახელი და მიაბი თანამშრომლებს — გრაფიკი ყოველ კვირას ავტომატურად შეივსება.</div></div><button class="btn primary" onclick="wtEdit()">${EV_IC.plus}<span>ახალი შაბლონი</span></button></div>
  <div class="wt-list">${L.map(t=>{const h=t.days.reduce((n,d)=>n+(d?spanH(d.s,d.e,t.br):0),0);return `<div class="card wt-c"><div class="wt-h"><span class="wt-i">${WT_IC}</span><div style="flex:1;min-width:0"><strong>${esc(t.name)}</strong><div class="small muted">${Math.round(h*10)/10} სთ / კვირა · მიბმულია ${cnt(t.id)} თანამშრომელზე</div></div></div>
    <div class="wt-week">${[0,1,2,3,4,5,6].map(i=>{const d=t.days[i];return `<div class="wt-d ${d?'on':''}"><span>${['ორშ','სამ','ოთხ','ხუთ','პარ','შაბ','კვი'][i]}</span><b class="num">${d?d.s:'—'}</b><b class="num">${d?d.e+(hmMin(d.e)<=hmMin(d.s)?'⁺¹':''):''}</b></div>`}).join('')}</div>
    ${h>(settings().workWeek||40)?`<div class="lv-rule bad">⚠ ${Math.round(h*10)/10} სთ — კვირის ნორმაზე (${settings().workWeek||40} სთ) მეტია</div>`:''}
    <div class="wt-a"><button class="btn" onclick="wtEdit('${t.id}')">✎ შეცვლა</button><button class="btn primary" onclick="wtAssign('${t.id}')">👥 მიბმა თანამშრომლებზე</button></div></div>`}).join('')||`<div class="card empty">შაბლონი ჯერ არ გაქვს — დააჭირე „ახალ შაბლონს“</div>`}</div></div>`}
{const _s=V3SUB.work;V3SUB.work=()=>{const t=_s();const i=t.findIndex(x=>x[0]==='monthgrid');t.splice(i+1,0,['wtpl','კვირის შაბლონები',isMgr]);return t}}
V3MAP.wtpl=()=>wtView();V3TAB_IC.wtpl=WT_IC;
/* ---------- editor ---------- */
function wtEdit(id){const t=id?wtList().find(x=>x.id===id):null;S._wt=t?JSON.parse(JSON.stringify(t)):{id:uid(),name:'',br:60,days:[0,1,2,3,4].map(()=>({s:'09:00',e:'18:00'})).concat([null,null])};wtOpen()}
function wtOpen(){const t=S._wt;const DN=['ორშაბათი','სამშაბათი','ოთხშაბათი','ხუთშაბათი','პარასკევი','შაბათი','კვირა'];const h=t.days.reduce((n,d)=>n+(d?spanH(d.s,d.e,t.br):0),0);
  openModal(`<div class="cvm sw wt-m"><div class="cvm-top"><span class="cvm-tt">კვირის შაბლონი</span><button class="sw-x" onclick="S._wt=null;closeModal()" aria-label="დახურვა">${SW_X}</button></div>
  <label class="sw-l" for="wtn">სახელი</label><input id="wtn" class="sx-in" placeholder="მაგ.: ბათუმი — დილის გრაფიკი" value="${esc(t.name)}" oninput="S._wt.name=this.value">
  <div class="sw-l">დღეები და დროები</div>
  <div class="wt-rows">${t.days.map((d,i)=>`<div class="wt-r ${d?'':'off'}"><span class="wt-dn">${DN[i]}</span>${sxSw(!!d,`wtTog(${i})`,DN[i])}${d?`<span class="wt-tm"><input type="time" value="${d.s}" onchange="S._wt.days[${i}].s=this.value;wtOpen()"><span>–</span><input type="time" value="${d.e}" onchange="S._wt.days[${i}].e=this.value;wtOpen()"><small class="num">${spanH(d.s,d.e,t.br)} სთ</small></span>${hmMin(d.e)<=hmMin(d.s)?`<span class="wt-nx">🌙 მთავრდება მეორე დღეს, ${d.e}-ზე</span>`:''}`:'<span class="wt-rest">დასვენება</span>'}</div>`).join('')}</div>
  ${wtRest(t).length?`<div class="lv-rule bad">${wtRest(t).map(esc).join('<br>')}</div>`:''}<button type="button" class="btn wt-copy" onclick="wtCopy()">ორშაბათის დრო ყველა სამუშაო დღეზე</button>
  <div class="na-row"><div class="field"><label class="na-fl">შესვენება (წთ)</label><input type="number" class="sx-in" min="0" max="180" step="15" value="${t.br}" onchange="S._wt.br=+this.value||0;wtOpen()"></div><div class="field"><label class="na-fl">კვირაში</label><div class="wt-tot num ${h>(settings().workWeek||40)?'bad':''}">${Math.round(h*10)/10} სთ</div></div></div>
  <p class="small muted">6 საათზე გრძელ ცვლაში შესვენება მინიმუმ 60 წთ (შრ. კოდ. მუხ. 24(5)); კვირის ნორმა ${settings().workWeek||40} სთ.</p>
  <div class="sw-btns">${wtList().some(x=>x.id===t.id)?`<button class="btn sw-cancel" onclick="wtDel()">წაშლა</button>`:'<button class="btn sw-cancel" onclick="S._wt=null;closeModal()">გაუქმება</button>'}<button class="btn sw-send" onclick="wtSave()">შენახვა</button></div></div>`)}
function wtRest(t){const DN=['ორშ','სამ','ოთხ','ხუთ','პარ','შაბ','კვი'];const out=[];const iv=t.days.map((d,i)=>{if(!d)return null;const st=i*1440+hmMin(d.s);let en=i*1440+hmMin(d.e);if(en<=st)en+=1440;return [st,en]});
  for(let i=0;i<7;i++){const a=iv[i],b=iv[(i+1)%7];if(!a||!b)continue;const gap=(b[0]+(i===6?7*1440:0))-a[1];if(gap<12*60)out.push(`${DN[i]} → ${DN[(i+1)%7]}: ცვლებს შორის მხოლოდ ${Math.max(0,Math.round(gap/6)/10)} სთ (მინ. 12 სთ, შრ. კოდ. მუხ. 24(4))`)}
  if(iv.every(Boolean))out.push('კვირაში ერთი დასვენების დღე მაინც უნდა იყოს (მინ. 24 სთ, მუხ. 24(7))');return out}
function wtTog(i){S._wt.days[i]=S._wt.days[i]?null:{s:'09:00',e:'18:00'};wtOpen()}
function wtCopy(){const m=S._wt.days[0];if(!m){toast('ორშაბათს დრო არ აქვს');return}S._wt.days=S._wt.days.map(d=>d?{...m}:d);wtOpen()}
async function wtSave(){const t=S._wt;if(wtRest(t).length){toast('⚠ '+wtRest(t)[0]);return}if(!t.name.trim()){toast('დაარქვი სახელი');return}if(!t.days.some(Boolean)){toast('ერთი სამუშაო დღე მაინც');return}
  if(t.days.some(d=>d&&spanH(d.s,d.e,0)>6&&t.br<60)){toast('6 სთ-ზე გრძელ ცვლაში შესვენება მინ. 60 წთ');return}
  const L=wtList().filter(x=>x.id!==t.id);L.push({...t,name:t.name.trim()});L.sort((a,b)=>a.name.localeCompare(b.name));await wtSaveAll(L);
  const linked=activeEmps().filter(e=>e.autoPat&&e.autoPat.tplId===t.id);S._wt=null;closeModal();
  if(linked.length){toast(`განახლდება ${linked.length} თანამშრომლის გრაფიკი…`);for(const e of linked)await wtApply(t.id,e.id,e.autoPat.start,false,true)}toast('შაბლონი შენახულია')}
async function wtDel(){const t=S._wt;const L=wtList().filter(x=>x.id!==t.id);await wtSaveAll(L);S._wt=null;closeModal();toast('წაიშალა — მიბმულ თანამშრომლებს გრაფიკი შენარჩუნდება')}
/* ---------- attach ---------- */
async function wtSeq(t){const seq=[];for(const d of t.days)seq.push(d?await wtEnsureSched(d.s,d.e,t.br):'');return seq}
async function wtApply(tid,empId,start,over,quiet){const t=wtList().find(x=>x.id===tid);const e=empOf(empId);if(!t||!e)return {n:0,skip:[]};const seq=await wtSeq(t);
  const prev=e.autoPat||{};S._smsMute=true;try{await dbSet('employees',empId,{...e,autoPat:{seq,start,on:true,att:!!prev.att,attSince:prev.attSince||null,tplId:tid,tplName:t.name,by:S.emp.id,at:new Date().toISOString()}})}finally{S._smsMute=false}
  return autoFill(empId,start>todayISO()?start:todayISO(),addDays(todayISO(),60),{overwrite:over,quiet})}
function wtAssign(id){const t=wtList().find(x=>x.id===id);S._wa={id,unit:S.schedUnit||'',sel:new Set(activeEmps().filter(e=>e.autoPat&&e.autoPat.tplId===id).map(e=>e.id)),start:weekStart(addDays(todayISO(),7)),over:false};waOpen()}
function waOpen(){const a=S._wa;const t=wtList().find(x=>x.id===a.id);const emps=(isAdmin()?activeEmps():activeEmps().filter(e=>subordinateOf(e))).filter(e=>!a.unit||e.unitId===a.unit).sort((x,y)=>unitName(x.unitId).localeCompare(unitName(y.unitId))||empName(x).localeCompare(empName(y)));
  openModal(`<div class="cvm sw wt-m"><div class="cvm-top"><span class="cvm-tt">მიბმა</span><button class="sw-x" onclick="S._wa=null;closeModal()" aria-label="დახურვა">${SW_X}</button></div><h2 style="margin:4px 0 12px">${esc(t.name)}</h2>
  <div class="ev-sel">${EV_IC.bld}${sel('wau',[['','ყველა ობიექტი'],...col.units.filter(u=>u.type!=='org').map(u=>[u.id,u.name])],a.unit,'onchange="S._wa.unit=this.value;waOpen()"')}<span class="ev-sc">${EV_IC.down}</span></div>
  <div class="wa-list">${emps.map(e=>`<label class="wa-r"><input type="checkbox" class="check" ${a.sel.has(e.id)?'checked':''} onchange="this.checked?S._wa.sel.add('${e.id}'):S._wa.sel.delete('${e.id}')"><span><b>${esc(empName(e))}</b><small>${esc(unitName(e.unitId))}${e.autoPat&&e.autoPat.tplName&&e.autoPat.tplId!==a.id?' · ახლა: '+esc(e.autoPat.tplName):''}</small></span></label>`).join('')||'<div class="small muted">თანამშრომლები არ არიან</div>'}</div>
  <div class="na-row"><div class="field"><label class="na-fl">დაწყება (ორშაბათიდან)</label><input type="date" class="sx-in" value="${a.start}" onchange="S._wa.start=weekStart(this.value);waOpen()"></div><div class="field"><label class="na-fl">ხელით ჩაწერილი ცვლები</label><select class="sx-in" onchange="S._wa.over=this.value==='1'"><option value="0" ${!a.over?'selected':''}>არ შეეხოს</option><option value="1" ${a.over?'selected':''}>გადაიწეროს</option></select></div></div>
  <p class="small muted">მონიშნულებს გრაფიკი შეევსებათ 60 დღით და შემდეგ ყოველდღე ავტომატურად გაგრძელდება. შაბლონის შეცვლისას მათი გრაფიკიც განახლდება.</p>
  <div class="sw-btns"><button class="btn sw-cancel" onclick="S._wa=null;closeModal()">გაუქმება</button><button class="btn sw-send" onclick="waGo()">მიბმა (${a.sel.size})</button></div></div>`)}
async function waGo(){const a=S._wa;if(!a.sel.size){toast('მონიშნე თანამშრომელი');return}const ids=[...a.sel];S._wa=null;closeModal();toast('ვავსებ გრაფიკს…');let n=0,skip=[];
  for(const id of ids){const r=await wtApply(a.id,id,a.start,a.over,false);n+=r.n;skip=skip.concat(r.skip.map(x=>empName(empOf(id))+' '+x))}
  await audit('schedule.template',`${(wtList().find(x=>x.id===a.id)||{}).name}: ${ids.length} თანამშრომელი`);
  if(skip.length)openModal(`<div class="ci-m"><span class="ci-ic ap-big">${WT_IC}</span><h2>მიბმა — ${ids.length} თანამშრომელი</h2><p>ჩაიწერა ${n} დღე. ${skip.length} დღე გამოტოვდა დასვენების წესის გამო:</p><div class="lv-rule bad" style="text-align:left">${skip.slice(0,8).map(esc).join('<br>')}</div><div class="ci-b"><button class="btn primary" onclick="closeModal()">კარგი</button></div></div>`);else toast(`მიბმა ${ids.length} თანამშრომელს · ${n} დღე`)}
/* auto editor: show template name / quick pick */
{const _o=apOpen;apOpen=function(){_o();const a=S._ap;const L=wtList();if(!L.length||!S.modal)return;S.modal=S.modal.replace('<div class="sw-l">მზა შაბლონი</div>',`<div class="sw-l">ჩემი კვირის შაბლონები</div><div class="ap-pre">${L.map(t=>`<button type="button" class="xt-h" onclick="closeModal();S._wa={id:'${t.id}',unit:'',sel:new Set(['${a.id}']),start:weekStart(todayISO()),over:false};waOpen()">${esc(t.name)}</button>`).join('')}</div><div class="sw-l">მზა შაბლონი</div>`);render()}}
/* ===================== V3.76: "მოთხოვნები" — manager requests page (reference design) + speed ===================== */
const RQ_IC={clock:I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),ok:I('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9.5"/>'),no:I('<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>'),all:I('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'),user:I('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),bld:I('<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M11 21v-3h2v3"/>'),cal:I('<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),sand:I('<path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9"/>'),doc:I('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h4"/>'),chk:I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),x:I('<path d="M6 6l12 12M18 6L6 18"/>'),swap:I('<path d="M4 8h13l-3-3M20 16H7l3 3"/>')};
const GM=['იან','თებ','მარ','აპრ','მაი','ივნ','ივლ','აგვ','სექ','ოქტ','ნოე','დეკ'];const GMF=['იანვარი','თებერვალი','მარტი','აპრილი','მაისი','ივნისი','ივლისი','აგვისტო','სექტემბერი','ოქტომბერი','ნოემბერი','დეკემბერი'];
function rqDate(a,b){if(!a)return '';const [ya,ma,da]=a.split('-').map(Number);if(!b||b===a)return `${da} ${GM[ma-1]}.`;const [yb,mb,db]=b.split('-').map(Number);return ma===mb?`${da}–${db} ${GMF[ma-1]}`:`${da} ${GM[ma-1]}. – ${db} ${GM[mb-1]}.`}
const rqDur=a=>{const T=APP_TYPES[a.type]||{};if(T.hours){const h=+a.hours||0;return h<1?`${Math.round(h*60)} წთ`:`${Math.round(h*10)/10} სთ`}if(a.days)return `${a.days} დღე`;return ''};
function rqTime(a){if(a.type!=='overtime')return '';const at=col.attendance.find(x=>x.otAppId===a.id||x.otExtraId===a.id);if(at&&at.in)return `${hhmm(at.in)}–${at.out?hhmm(at.out):'…'}`;return ''}
function rqScope(){return col.applications.filter(a=>APP_TYPES[a.type]&&a.status!=='cancelled'&&a.type!=='remark'&&(isAdmin()||a.approverId===S.emp.id||(typeof stageOf==='function'&&stageOf(a)===2&&settings().secondApprover===S.emp.id)||subordinateOf(empOf(a.employeeId)||{})))}
function rqCard(a){const T=APP_TYPES[a.type]||{l:a.type};const k=NA_IC[a.type]||'paid';const ic=SCH[k]||SCH.paid;const e=empOf(a.employeeId)||{};const st=STATUS[a.status]||[a.status,'n'];
  const time=rqTime(a),dur=rqDur(a);const strip=[`${RQ_IC.cal}<span>${rqDate(a.from,a.to)}</span>`,time?`${RQ_IC.clock}<span class="num">${time}</span>`:'',dur?`${RQ_IC.sand}<span>${dur}</span>`:''].filter(Boolean);
  const reason=(a.reason||'').replace(/ · დაწყება.*$/,'').replace(/ · \d\d:\d\d–.*$/,'');
  let acts='';if(a.status==='pending'&&canApprove(a)){const cs=coverState(a);acts=`<div class="rq-a" onclick="event.stopPropagation()"><button class="btn rq-ok" onclick="approveEditModal('${a.id}')">${RQ_IC.chk}<span>ჩასწორებით დადასტურება</span></button>${cs.issue?`<button class="btn" onclick="coverModal('${a.id}')">ჩანაცვლების გეგმა</button>`:''}${(a.coverage&&cs.n)?`<button class="btn rq-wait" disabled title="${coverHard(a)?'შემცვლელის თანხმობა':'კოლეგების პასუხები'}">👥 ${cs.ok}/${cs.n}</button>`:''}<button class="btn rq-no" onclick="rejectLegal('${a.id}')">${RQ_IC.x}<span>უარყოფა</span></button></div>`}
  return `<article class="rq-c" onclick="appModal('${a.id}')"><div class="rq-h"><span class="rq-ic" style="background:${ic[0]}">${ic[1]}</span><strong>${esc(T.l)}</strong><span class="rq-st ${st[1]}">${st[0]}</span></div>
  <div class="rq-r">${RQ_IC.user}<b>${esc(empName(e))}</b></div><div class="rq-r">${RQ_IC.bld}<span>${esc(unitName(e.unitId))}</span></div>
  ${strip.length?`<div class="rq-s">${strip.map(x=>`<div>${x}</div>`).join('')}</div>`:''}
  ${reason?`<div class="rq-r rq-why">${RQ_IC.doc}<span>${esc(reason)}</span></div>`:''}${acts}</article>`}
function rqSwapCard(w){const st=SWAP_ST[w.status]||[w.status,'n'];const canAct=(w.status==='pending'||w.status==='awaiting_mate')&&isMgr()&&w.fromId!==S.emp.id&&w.toId!==S.emp.id;const mate=w.status==='pending';
  return `<article class="rq-c" onclick="viewSwap('${w.id}')"><div class="rq-h"><span class="rq-ic" style="background:${(w.permanent?SCH.permswap:SCH.swap)[0]}">${(w.permanent?SCH.permswap:SCH.swap)[1]}</span><strong>${w.permanent?'მუდმივი გაცვლა':'ცვლის გაცვლა'}</strong><span class="rq-st ${st[1]}">${st[0]}</span></div>
  <div class="rq-r">${RQ_IC.user}<b>${esc(empName(empOf(w.fromId)))} ↔ ${esc(empName(empOf(w.toId)))}</b></div><div class="rq-r">${RQ_IC.bld}<span>${esc(unitName((empOf(w.fromId)||{}).unitId))}</span></div>
  <div class="rq-s"><div>${RQ_IC.cal}<span>${w.permanent?fmt(w.dateA)+'-დან':rqDate(w.dateA,w.dateB)}</span></div></div>${w.note?`<div class="rq-r rq-why">${RQ_IC.doc}<span>${esc(w.note)}</span></div>`:''}
  ${canAct?`<div class="rq-a" onclick="event.stopPropagation()"><button class="btn rq-ok" onclick="decideSwap('${w.id}','approved')">${RQ_IC.chk}<span>დადასტურება</span></button><button class="btn rq-wait" disabled title="კოლეგის თანხმობა — არასავალდებულო">👥 ${mate?'1/1':'0/1'}</button><button class="btn rq-no" onclick="decideSwap('${w.id}','rejected')">${RQ_IC.x}<span>უარყოფა</span></button></div>`:''}</article>`}
function rqTrCard(t){const e=empOf(t.byEmp)||{};
  return `<article class="rq-c"><div class="rq-h"><span class="rq-ic" style="background:#EEF0FF">${trCatIc(t.cat)}</span><strong>${esc(t.title)}</strong><span class="rq-st warn">მოლოდინში</span></div>
  <div class="rq-r">${RQ_IC.user}<b>${esc(empName(e))}</b></div><div class="rq-r">${RQ_IC.bld}<span>${esc(trCatL(t.cat))}${t.empId?' · '+esc(empName(empOf(t.empId))):''}</span></div>
  <div class="rq-s"><div>${RQ_IC.cal}<span>${fmt(t.date)}${t.time?' · '+t.time:''}</span></div></div>
  ${t.note?`<div class="rq-r rq-why">${RQ_IC.doc}<span>${esc(t.note)}</span></div>`:''}
  <div class="rq-a" onclick="event.stopPropagation()"><button class="btn rq-ok" onclick="trResolve('${t.id}','approved')">${RQ_IC.chk}<span>დადასტურება</span></button><button class="btn rq-wait" onclick="trApproveTime('${t.id}')">🕐 დროით</button><button class="btn rq-no" onclick="trResolve('${t.id}','rejected')">${RQ_IC.x}<span>უარი</span></button></div></article>`}
function rqTypeBar(f){var M={paid:{ic:'🌴',c:'#16A34A',l:'ხელფასიანი'},unpaid:{ic:'📋',c:'#F97316',l:'უხელფასო'},admin:{ic:'🏛',c:'#6366F1',l:'ადმინისტრაციული'},alt:{ic:'🔄',c:'#0EA5A0',l:'ალტერნატიული'},sick:{ic:'🩺',c:'#DC2626',l:'ბიულეტენი'},overtime:{ic:'⏱',c:'#8B5CF6',l:'ზეგანაკვეთური'},leave:{ic:'🚶',c:'#DB2777',l:'სამსახ. გასვლა'},trip:{ic:'✈️',c:'#0891B2',l:'მივლინება'},swap:{ic:'🔁',c:'#2F7DF6',l:'ცვლის გაცვლა'},permswap:{ic:'♾️',c:'#6D28D9',l:'მუდმივი გაცვლა'},training:{ic:'📅',c:'#4F46E5',l:'ტრენინგი/შეხვედრა'},resign:{ic:'🚪',c:'#DC2626',l:'გათავისუფლება'}};
  var apps=rqScope();var sw=(col.swaps||[]).filter(function(w){return isAdmin()||[w.fromId,w.toId].some(function(id){return subordinateOf(empOf(id)||{})})});
  var grp=function(x){return (x.status==='pending'||x.status==='awaiting_mate')?'pending':x.status==='approved'?'approved':(x.status==='rejected'||x.status==='declined')?'rejected':'other'};
  var cnt={};apps.forEach(function(a){if(f==='all'||grp(a)===f){cnt[a.type]=(cnt[a.type]||0)+1}});
  sw.forEach(function(w){if(f==='all'||grp(w)===f){var kk=w.permanent?'permswap':'swap';cnt[kk]=(cnt[kk]||0)+1}});
  var trs=(col.trainings||[]).filter(function(t){return t.status==='pending'&&(isAdmin()||subordinateOf(empOf(t.byEmp)||{}))});trs.forEach(function(t){if(f==='all'||f==='pending')cnt['training']=(cnt['training']||0)+1});
  var order=['paid','unpaid','admin','alt','sick','overtime','swap','permswap','training','leave','trip','resign'];
  var total=order.reduce(function(s,k){return s+(cnt[k]||0)},0);
  var sel=S._rqType||'';
  var tiles=order.map(function(k){var m=M[k];var n=cnt[k]||0;var on=(sel===k);return '<div class="lv-st rq-ty'+(on?' on':'')+'" style="--c:'+m.c+'" onclick="rqPickType(\''+k+'\')"><span class="lv-st-ic">'+m.ic+'</span><div class="lv-st-tx"><span class="lv-st-l">'+esc(m.l)+'</span><span class="lv-st-v"><b>'+n+'</b> განაცხადი</span></div></div>'}).join('');
  var att='';try{var am=(S.month||todayISO().slice(0,7));var lateN=0,missN=0;if(typeof vioCount==='function'){lateN=vioCount('late',am);missN=vioCount('absence',am)}else{activeEmps().forEach(function(e){try{var rr=tsRow(e,am);lateN+=(+rr.late||0);missN+=(+rr.missed||0)}catch(_){}})}att=[{ic:'⏰',c:'#D97706',l:'დაგვიანება',n:lateN,k:'late'},{ic:'🚫',c:'#DC2626',l:'გაცდენა',n:missN,k:'absence'}].map(function(x){return '<div class="lv-st rq-att rq-ty'+(S._rqType===x.k?' on':'')+'" style="--c:'+x.c+'" onclick="rqPickType(\''+x.k+'\')"><span class="lv-st-ic">'+x.ic+'</span><div class="lv-st-tx"><span class="lv-st-l">'+x.l+'</span><span class="lv-st-v"><b>'+x.n+'</b> ამ თვეს · განსახილველი</span></div></div>'}).join('');}catch(_){}
  var right=sel?'<span class="rq-tb-tot rq-tb-clr" onclick="rqPickType(\''+sel+'\')">✕ ფილტრი</span>':'<span class="rq-tb-tot">სულ '+total+'</span>';
  return '<div class="rq-tb-h"><span class="rq-tb-ht">📋 რა ტიპები შემოვიდა</span>'+right+'</div><div class="lv-stats">'+tiles+att+'</div>';}
window.rqPickType=function(k){S._rqType=(S._rqType===k?'':k);S._rqMore=0;render()};
window.rqGoAtt=function(){S._rqType='';S.view='reports';S.tab=S.tab||{};S.tab.rep='att';S._rqMore=0;render()};
window.rqEmpSearch=function(v){S._rqQ=v;var q=(v||'').trim().toLowerCase();try{var main=document.querySelector('.main')||document;['.rq-tb-h','.lv-stats','.rq-tiles'].forEach(function(sel){var el=main.querySelector(sel);if(el)el.style.display=q?'none':''});var list=main.querySelector('.rq-list');if(list){var any=false;[].slice.call(list.querySelectorAll('.rq-c')).forEach(function(c){var nm=(c.getAttribute('data-nm')||'').toLowerCase();var show=!q||nm.indexOf(q)>=0;c.style.display=show?'':'none';if(show)any=true});var em=list.querySelector('.rq-empq');if(q&&!any){if(!em){em=document.createElement('div');em.className='card empty rq-empq';list.appendChild(em)}em.textContent='„'+v+'" — თანამშრომელი ვერ მოიძებნა';em.style.display=''}else if(em){em.style.display='none'}}var x=document.getElementById('rqEmpClear');if(x)x.style.display=q?'':'none'}catch(e){}};
window.rqEmpClearNow=function(){var el=document.getElementById('rqEmpQ');if(el){el.value='';el.focus()}rqEmpSearch('');};
try{if(!document.getElementById('rq-tb-css'))document.head.insertAdjacentHTML('beforeend','<style id="rq-tb-css">.rq-tb-card{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:12px 13px;margin:2px 0 14px}.rq-tb-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}.rq-tb-ht{font-size:13px;font-weight:700;color:var(--muted)}.rq-tb-tot{font-size:12px;font-weight:700;color:var(--accent);background:var(--accent-soft,rgba(124,107,196,.16));padding:2px 10px;border-radius:999px;white-space:nowrap}.rq-tb-wrap{display:flex;flex-wrap:wrap;gap:8px}.rq-tb{display:inline-flex;align-items:center;gap:7px;background:transparent;border:1px solid var(--line);border-radius:999px;padding:5px 12px 5px 6px;font-size:13px;font-weight:600;color:var(--fg)}.rq-tb-i{width:25px;height:25px;border-radius:50%;display:grid;place-items:center;flex:0 0 auto;overflow:hidden}.rq-tb-i svg{width:15px;height:15px}.rq-tb-l{white-space:nowrap}.rq-tb-n{background:var(--accent-soft,rgba(124,107,196,.16));color:var(--accent);border-radius:999px;min-width:20px;text-align:center;padding:1px 7px;font-size:12px}.lv-st.rq-ty{cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}.lv-st.rq-ty:active{transform:scale(.97)}.lv-st.rq-ty.on{border-color:var(--c);box-shadow:0 0 0 2px var(--c) inset;border-left-width:6px}.rq-tb-clr{cursor:pointer;background:var(--bad-soft,#fdecec)!important;color:var(--bad,#dc2626)!important}.lv-st.rq-att{cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent;border-style:dashed}.lv-st.rq-att:active{transform:scale(.97)}.rq-emp-wrap{position:relative;margin:2px 0 12px}.rq-emp-q{width:100%;box-sizing:border-box;padding:11px 40px 11px 14px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--fg);font-size:15px;font-family:inherit}.rq-emp-q::placeholder{color:var(--muted)}.rq-emp-q:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft,rgba(124,107,196,.18))}.rq-emp-x{position:absolute;right:8px;top:50%;transform:translateY(-50%);border:0;background:var(--accent-soft,#eee);color:var(--fg);width:27px;height:27px;border-radius:50%;cursor:pointer;font-size:13px}</style>')}catch(e){}
inboxView=function(){const apps=rqScope();const sw=col.swaps.filter(w=>isAdmin()||[w.fromId,w.toId].some(id=>subordinateOf(empOf(id)||{})));const f=S.tab.rq||'pending';
  const grp=x=>x.status==='pending'||x.status==='awaiting_mate'?'pending':x.status==='approved'?'approved':['rejected','declined'].includes(x.status)?'rejected':'other';
  const trReq=(col.trainings||[]).filter(t=>t.status==='pending'&&(isAdmin()||subordinateOf(empOf(t.byEmp)||{})));
  let items=[...apps.map(a=>({t:a.createdAt||'',g:grp(a),ty:a.type,nm:(empName(empOf(a.employeeId))||''),h:()=>rqCard(a)})),...sw.map(w=>({t:w.createdAt||'',g:grp(w),ty:w.permanent?'permswap':'swap',nm:((empName(empOf(w.fromId))||'')+' '+(empName(empOf(w.toId))||'')),h:()=>rqSwapCard(w)})),...trReq.map(t=>({t:t.at||'',g:'pending',ty:'training',nm:(empName(empOf(t.byEmp))||''),h:()=>rqTrCard(t)}))];
   if(S._rqType==='late'||S._rqType==='absence'){try{items=items.concat(window.vioItems(S._rqType,S.month||todayISO().slice(0,7)))}catch(e){}}
  const Q=(S._rqQ||'').trim().toLowerCase();const qok=x=>!Q||(x.nm||'').toLowerCase().indexOf(Q)>=0;const n=k=>items.filter(x=>(k==='all'||x.g===k)&&(!S._rqType||x.ty===S._rqType)&&qok(x)).length;const list=items.filter(x=>(f==='all'||x.g===f)&&(!S._rqType||x.ty===S._rqType)&&qok(x)).sort((a,b)=>b.t.localeCompare(a.t));const lim=(S._rqMore||(list.length<=120&&S._rqType!=='late'&&S._rqType!=='absence'))?list.length:30;
  const tile=(k,l,ic,c)=>`<button class="rq-t ${c} ${f===k?'on':''}" onclick="S.tab.rq='${k}';S._rqMore=0;render()" aria-pressed="${f===k}"><span class="rq-ti">${ic}</span><span><b class="num">${n(k)}</b><small>${l}</small></span></button>`;
  return `<div class="page-head"><h1>დასამტკიცებელი განაცხადები</h1></div><div class="rq-emp-wrap"><input id="rqEmpQ" class="rq-emp-q" type="search" placeholder="🔍 თანამშრომლის ძებნა…" value="${esc(S._rqQ||'')}" oninput="rqEmpSearch(this.value)" autocomplete="off"><button id="rqEmpClear" class="rq-emp-x" style="display:${S._rqQ?'':'none'}" onclick="rqEmpClearNow()" aria-label="გასუფთავება">✕</button></div>${rqTypeBar(f)}<div class="rq-tiles">${tile('pending','მოლოდინში',RQ_IC.clock,'warn')}${tile('approved','დადასტურებული',RQ_IC.ok,'ok')}${tile('rejected','უარყოფილი',RQ_IC.no,'bad')}${tile('all','ყველა',RQ_IC.all,'info')}</div>
  <div class="rq-list">${list.slice(0,lim).map(x=>x.h().replace('class="rq-c"',`class="rq-c" data-nm="${esc((x.nm||'').toLowerCase())}"`)).join('')||`<div class="card empty">${f==='pending'?'მოლოდინში განაცხადი არ არის ✓':'ჩანაწერი არ არის'}</div>`}</div>${list.length>lim?`<button class="btn rq-more" onclick="S._rqMore=1;render()">კიდევ ${list.length-lim}</button>`:''}`};
PH.inbox=['inbox','რაც შენს გადაწყვეტილებას ელოდება — დაადასტურე ან უარყავი'];
/* ---------- speed: month table opens the picker only on tap (no hundreds of selects) ---------- */
{const _m=monthGridView;monthGridView=function(){return _m().replace(/<select aria-label="([^"]*)" onchange="setShift\('([^']+)','([^']+)',this\.value\)">[\s\S]*?<\/select>/g,(m,l,e,d)=>`<button class="mg-b" aria-label="${l}" onclick="mgPick('${e}','${d}')"></button>`)}}
function mgPick(e,d){const opts=[...new Map([...PATTERN_TYPES.map(t=>[t.key,t]),...col.schedules.map(s=>[s.id,s])]).values()].sort((a,b)=>(a.start||'').localeCompare(b.start||''));const cur=(shiftAt(e,d)||{}).scheduleId||'';
  openModal(`<div class="mg-pk"><h2>${esc(empName(empOf(e)))}</h2><p class="small muted">${DOWS[dow(d)]} ${fmt(d)}</p><div class="mg-po">${opts.map(o=>{const id=o.id||o.key;return `<button class="xt-h ${cur===id?'on':''}" onclick="closeModal();setShift('${e}','${d}','${id}')">${schShort(o)} · ${esc(o.start||'')}–${esc(o.end||'')}</button>`}).join('')}<button class="xt-h ${!cur?'on':''}" onclick="closeModal();setShift('${e}','${d}','')">დასვენება</button></div></div>`)}
/* ===================== V3.78: nobody files an application in someone else's name ===================== */
{const _n=newAppModal;newAppModal=function(f){if(f&&f!==S.emp.id){toast('განაცხადს თანამშრომელი თავად აგზავნის — სხვის სახელით შეტანა არ შეიძლება');return}return _n()}}
{const _s=submitApp;submitApp=async function(f){if(f&&f!==S.emp.id){toast('სხვის სახელით განაცხადი არ შეიძლება');return}if(S.modalEmp&&S.modalEmp.id!==S.emp.id&&val('at')!=='remark'){toast('სხვის სახელით განაცხადი არ შეიძლება');return}return _s('')}}
{const _r=render;render=function(){_r();document.querySelectorAll('.main button[onclick^="newAppModal(\'"]').forEach(b=>b.remove())}}
/* ===================== V3.79: confidential letter to the director — end-to-end encrypted, read once, then gone ===================== */
if(!COLS.includes('dmsgs')){COLS.push('dmsgs');col.dmsgs=[]}
const DL_IC=I('<rect x="3" y="5.5" width="18" height="13" rx="3.4"/><path d="M3.8 7.9 12 13.2l8.2-5.3"/><circle cx="18" cy="17" r="3.3" fill="currentColor" stroke="none"/><path d="M18 15.6v2.8" stroke="#fff"/>');
const LOCK_IC=I('<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>');
const b64=buf=>btoa(String.fromCharCode(...new Uint8Array(buf)));const ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const te=new TextEncoder(),td=new TextDecoder();
const dirId=()=>{const s=settings();if(s.directorId&&empOf(s.directorId))return s.directorId;const d=activeEmps().find(e=>/დირექტორ/.test(posName(e.positionId)||''));return d?d.id:((col.users.find(u=>u.role==='admin')||{}).employeeId||null)};
const dirKey=()=>settings().dirKey||null;
const isDir=()=>S.emp&&S.emp.id===dirId();
async function sha(s){return b64(await crypto.subtle.digest('SHA-256',te.encode(s)))}
async function dlKek(phone,pin,salt){const base=await crypto.subtle.importKey('raw',te.encode(sxDigits(phone)+':'+pin),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:250000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
/* ---------- director setup ---------- */
async function dlSetup(){const ph=(val('dl1')||'').trim(),p1=val('dl2'),p2=val('dl3');const me=S.emp;
  if(sxDigits(ph)!==sxDigits(me.phone||'')||sxDigits(ph).length<9){toast('ჩაწერე შენი პროფილის ტელეფონის ნომერი');return}if(!/^\d{6,}$/.test(p1)){toast('PIN — მინიმუმ 6 ციფრი');return}if(p1!==p2){toast('PIN-ები არ ემთხვევა');return}
  toast('🔐 ვქმნი დაცვის გასაღებს…');const kp=await crypto.subtle.generateKey({name:'RSA-OAEP',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']);
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const kek=await dlKek(ph,p1,salt);
  const pk=await crypto.subtle.exportKey('pkcs8',kp.privateKey),pub=await crypto.subtle.exportKey('spki',kp.publicKey);const enc=await crypto.subtle.encrypt({name:'AES-GCM',iv},kek,pk);
  await dbSet('settings','main',{...settings(),directorId:me.id,dirKey:{pub:b64(pub),enc:b64(enc),iv:b64(iv),salt:b64(salt),dir:me.id,at:new Date().toISOString()}});
  if(col.dmsgs.some(m=>m.status==='sent'))toast('⚠ ძველი გასაღებით გაგზავნილი წერილები ვეღარ გაიხსნება');else toast('დაცვა ჩაირთო');render()}
/* ---------- unlock (in memory only, locks itself) ---------- */
S._dlTry=S._dlTry||0;
async function dlUnlock(){const k=dirKey();if(!k)return;if(S._dlWait&&Date.now()<S._dlWait){toast('ძალიან ბევრი ცდა — დაელოდე '+Math.ceil((S._dlWait-Date.now())/1000)+' წმ');return}
  const ph=(val('du1')||'').trim(),pin=val('du2')||'';try{const kek=await dlKek(ph,pin,ub64(k.salt));const pk=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(k.iv)},kek,ub64(k.enc));
    S._dlKey=await crypto.subtle.importKey('pkcs8',pk,{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);S._dlTry=0;dlArm();render()}
  catch(e){S._dlTry++;if(S._dlTry>=5){S._dlWait=Date.now()+5*60000;S._dlTry=0}toast('ნომერი ან PIN არასწორია')}}
function dlLock(){S._dlKey=null;S._dlOpen=null;clearTimeout(S._dlT);if(S.view==='requests')render()}
function dlArm(){clearTimeout(S._dlT);S._dlT=setTimeout(dlLock,3*60000)}
{const _g=go;go=function(v,p){if(S._dlKey&&v!=='dletter')dlLock();return _g(v,p)}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S._dlKey)dlLock()});
/* ---------- send ---------- */
async function dlSend(){const k=dirKey();if(!k){toast('დირექტორს დაცული ყუთი ჯერ არ აქვს ჩართული');return}const text=(val('dlt')||'').trim();if(!text&&!(S._dlPics||[]).length){toast('დაწერე წერილი ან დაამატე ფოტო');return}
  const btn=document.querySelector('.dl-send');if(btn)btn.disabled=true;
  try{
    const pub=await crypto.subtle.importKey('spki',ub64(k.pub),{name:'RSA-OAEP',hash:'SHA-256'},false,['encrypt']);const aes=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt','decrypt']);
    const iv=crypto.getRandomValues(new Uint8Array(12));const id=uid();const at=new Date().toISOString();
    const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},aes,te.encode(JSON.stringify(S._dlAnon?{anon:true,text,at,topic:S._dlTopic||''}:{from:S.emp.id,name:empName(S.emp),unit:unitName(S.emp.unitId),text,at,topic:S._dlTopic||''})));
    const pics=[];for(const d of (S._dlPics||[])){const piv=crypto.getRandomValues(new Uint8Array(12));pics.push({ct:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv:piv},aes,te.encode(d))),iv:b64(piv)})}
    const wk=await crypto.subtle.encrypt({name:'RSA-OAEP'},pub,await crypto.subtle.exportKey('raw',aes));
    await dbSet('dmsgs',id,{ct:b64(ct),iv:b64(iv),wk:b64(wk),own:'',at,status:'sent',kAt:k.at,anon:!!S._dlAnon,once:!!S._dlOnce,np:pics.length});for(let i=0;i<pics.length;i++)await dbSet('dpics',id+'_'+i,{mid:id,...pics[i]});
    /* no general-feed notification for confidential letters — the dedicated inbox shows the unread count */
    S._dlPics=[];S._dlAnon=false;S._dlOnce=false;S._dlDraft='';S._dlTopic='';
    dlResult(true);
  }catch(e){if(btn)btn.disabled=false;dlResult(false)}}
function dlResult(ok){openModal(`<div class="ci-m"><span class="ci-ic ${ok?'dl-ok':'stop'}">${ok?'✓':'✕'}</span><h2>${ok?'წარმატებით გაიგზავნა':'ვერ გაიგზავნა'}</h2><p>${ok?'წერილი დაშიფრულად გაიგზავნა — წაიკითხავს მხოლოდ დირექტორი.':'რაღაც ვერ შესრულდა. შეამოწმე კავშირი და სცადე ხელახლა — ტექსტი შენახულია.'}</p><div class="ci-b"><button class="btn primary" onclick="closeModal()">კარგი</button></div></div>`)}
async function dlWithdraw(id){const m=byId('dmsgs',id);if(!m||m.status!=='sent')return;await dbDel('dmsgs',id);try{const L=JSON.parse(localStorage.getItem('ghr-dl')||'{}');delete L[id];localStorage.setItem('ghr-dl',JSON.stringify(L))}catch(e){}toast('წერილი გაუქმდა')}
/* ---------- director reads once ---------- */
async function dlRead(id){const m=byId('dmsgs',id);if(!m||!S._dlKey||!m.ct)return;dlArm();try{const raw=await crypto.subtle.decrypt({name:'RSA-OAEP'},S._dlKey,ub64(m.wk));const aes=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
    const p=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(m.iv)},aes,ub64(m.ct))));
    if(m.once)await dbSet('dmsgs',id,{own:m.own,at:m.at,status:'read',readAt:new Date().toISOString(),once:true,anon:!!m.anon});else if(m.status!=='read')await dbSet('dmsgs',id,{...m,status:'read',readAt:new Date().toISOString()});S._dlOpen={...p,once:!!m.once};render()}
  catch(e){toast('ამ წერილის გახსნა ვერ მოხერხდა (სხვა გასაღებით არის დაშიფრული)')}}
/* ---------- page ---------- */
S._dlOwn=S._dlOwn||{};
const dlTags=m=>`${m.np?` <span class="dl-tag">📷 ${m.np}</span>`:''}${m.anon?' <span class="dl-tag">🕶 ანონიმური</span>':''}${m.once?' <span class="dl-tag">👁 ერთჯერადი</span>':''}`;
async function dlScanOwn(){if(!S.emp)return;const out={};for(const m of col.dmsgs){if(await sha(S.emp.id+'|'+m.id+'|'+(S.me&&S.me.id))===m.own)out[m.id]=1}const k=Object.keys(out).sort().join();if(k!==Object.keys(S._dlOwn).sort().join()){S._dlOwn=out;render()}}
/* ვინ წაიკითხავს — დირექტორის სახელი/გვარი + ფოტოს ველი */
function empFace(e,sz){sz=sz||48;if(e&&e.photo&&/^data:/.test(e.photo))return `<img src="${e.photo}" alt="" style="width:${sz}px;height:${sz}px;border-radius:50%;object-fit:cover;flex:0 0 ${sz}px;display:block">`;return avatar(e||{},sz)}
function dlReaderCard(audience){const d=empOf(dirId());if(!d)return "";const canPh=isDir()&&!S.readOnly;
  return `<div class="card dl-reader"><div class="dl-rd-lbl">👁 ვინ წაიკითხავს</div><div class="dl-rd-row">${empFace(d,52)}<div class="dl-rd-n"><b>${esc(empName(d))}</b><span class="small muted">${esc(posName(d.positionId)||"დირექტორი")}</span></div>${canPh?`<label class="dl-rd-ph" title="ფოტოს დამატება/შეცვლა">📷<input type="file" accept="image/*" hidden onchange="dlSetPhoto(this)"></label>`:""}</div><p class="small muted" style="margin:10px 0 0">${audience?esc(audience):"წერილს დაშიფრული სახით კითხულობს მხოლოდ ეს ადამიანი."}</p></div>`;}
async function dlSetPhoto(inp){const f=(inp.files||[])[0];inp.value="";if(!f||!/^image\//.test(f.type))return;const d=empOf(dirId());if(!d||!isDir())return;try{const url=await dlImg(f);await dbSet("employees",d.id,{...d,photo:url});toast("ფოტო განახლდა ✓");render()}catch(e){toast("ფოტო ვერ აიტვირთა")}}
document.head.insertAdjacentHTML("beforeend",`<style>.dl-reader{margin:0 0 14px}.dl-rd-lbl{font-size:12.5px;font-weight:800;color:var(--muted);margin-bottom:10px}.dl-rd-row{display:flex;align-items:center;gap:12px}.dl-rd-n{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.dl-rd-n b{font-size:16px}.dl-rd-ph{width:40px;height:40px;border-radius:12px;border:1.5px dashed var(--line);display:grid;place-items:center;cursor:pointer;font-size:18px;flex:0 0 40px;color:var(--muted)}.dl-rd-ph:hover{border-color:var(--accent);background:var(--accent-soft);color:var(--accent)}.dl-mrow{display:flex;gap:8px;align-items:stretch;margin-bottom:8px}.dl-mrow .dl-m{flex:1;margin:0}.dl-del{flex:0 0 auto;border:1.5px solid #FCA5A5;background:#FEF2F2;color:#DC2626;border-radius:12px;padding:0 15px;font-size:17px;cursor:pointer}.dl-del:hover{background:#FEE2E2}</style>`);
function dletterView(){const k=dirKey();const d=empOf(dirId());let L={};try{L=JSON.parse(localStorage.getItem('ghr-dl')||'{}')}catch(e){}dlScanOwn();
  const mine=col.dmsgs.filter(m=>S._dlOwn[m.id]).sort((a,b)=>b.at.localeCompare(a.at));
  let h=`<div class="dl"><div class="dl-hero"><span class="dl-hi">${DL_IC}</span><div><h2>კონფიდენციალური წერილები</h2><p>${d?esc(empName(d)):'დირექტორი'} · კონფიდენციალურად. წერილი იშიფრება შენს ტელეფონზე — მას ვერ წაიკითხავს ვერც ადმინი, ვერც მენეჯერი, მხოლოდ დირექტორი. შეგიძლია აირჩიო ანონიმური და / ან ერთჯერადი.</p></div></div>${dlReaderCard()}`;
  const _dlInbox=isDir()&&S.workspace==='admin';
  if(!_dlInbox){h+=k?`<div class="card dl-w"><label class="dl-tl">თემა</label><select id="dltop" class="dl-top" onchange="S._dlTopic=this.value">${FB_TOPICS.map(([k,l])=>`<option value="${k}" ${(S._dlTopic||FB_TOPICS[0][0])===k?'selected':''}>${esc(l)}</option>`).join('')}</select><textarea id="dlt" class="xt-ta" rows="6" placeholder="დაწერე, რაც გინდა რომ მხოლოდ დირექტორმა იცოდეს…" oninput="S._dlDraft=this.value">${esc(S._dlDraft||'')}</textarea><div class="dl-opts"><div class="sx-opt"><div><strong>🕶 ანონიმურად</strong><div class="small muted">დირექტორი ვერ გაიგებს, ვინ გაგზავნა — ჩანს მხოლოდ თარიღი და დრო</div></div>${sxSw(!!S._dlAnon,'S._dlAnon=!S._dlAnon;render()','ანონიმურად')}</div><div class="sx-opt"><div><strong>👁 ერთჯერადი</strong><div class="small muted">დირექტორი ერთხელ ნახავს და წერილი სამუდამოდ წაიშლება</div></div>${sxSw(!!S._dlOnce,'S._dlOnce=!S._dlOnce;render()','ერთჯერადი')}</div><p class="small muted" style="margin:0">არაფრის არჩევის შემთხვევაში დირექტორი დაინახავს შენს სახელს და წერილი შეინახება.</p></div><button class="btn primary dl-send" onclick="dlSend()">${LOCK_IC}<span>დაშიფრული გაგზავნა</span></button><p class="small muted">ახსნა-განმარტება და დასაბუთება საჭირო არ არის.</p></div>`:'<div class="card empty">დირექტორს დაცული ყუთი ჯერ არ აქვს ჩართული — სცადე მოგვიანებით.</div>';
}
  else{const inbox=col.dmsgs.filter(m=>m.status==='sent'&&m.ct).sort((a,b)=>a.at.localeCompare(b.at));
    if(!k)h+=`<div class="card dl-w"><h3>დაცული ყუთის ჩართვა</h3><p class="small muted">გასაღები იქმნება შენს მოწყობილობაზე და იხსნება მხოლოდ შენი ტელეფონის ნომრით და PIN-ით. PIN დაიმახსოვრე — მის გარეშე წერილებს ვერავინ გახსნის.</p><input id="dl1" class="sx-in" type="tel" inputmode="tel" value="${esc(S._dl1||'')}" oninput="S._dl1=this.value" placeholder="შენი ტელეფონის ნომერი"><input id="dl2" class="sx-in" type="password" inputmode="numeric" placeholder="PIN (მინ. 6 ციფრი)"><input id="dl3" class="sx-in" type="password" inputmode="numeric" placeholder="გაიმეორე PIN"><button class="btn primary dl-send" onclick="dlSetup()">${LOCK_IC}<span>ჩართვა</span></button></div>`;
    else if(!S._dlKey)h+=`<div class="card dl-w"><h3>${inbox.length?`📩 ${inbox.length} წაუკითხავი წერილი`:'ახალი წერილი არ არის'}</h3>${col.dmsgs.some(m=>m.status==='read'&&m.ct)?'<p class="small muted" style="margin:0">შენახული წაკითხული წერილებიც გახსნის შემდეგ ჩანს.</p>':''}<p class="small muted">გასახსნელად — შენი ტელეფონის ნომერი და PIN.</p><input id="du1" class="sx-in" type="tel" inputmode="tel" value="${esc(S._du1||'')}" oninput="S._du1=this.value" placeholder="ტელეფონის ნომერი" autocomplete="off"><input id="du2" class="sx-in" type="password" inputmode="numeric" placeholder="PIN" autocomplete="off" onkeydown="if(event.key==='Enter')dlUnlock()"><button class="btn primary dl-send" onclick="dlUnlock()">${LOCK_IC}<span>გახსნა</span></button></div>`;
    else if(S._dlOpen){const p=S._dlOpen;h+=`<div class="card dl-open">${p.topic?`<span class="pill n dl-tpill">${esc(fbTopic(p.topic))}</span>`:''}<div class="dl-mt"><b>${p.anon?'🕶 ანონიმური':esc(p.name)}</b><span class="num">${fmt(tbDay(p.at))} ${hhmm(p.at)}</span></div><div class="small muted">${esc(p.unit||'')}</div><div class="dl-tx big">${esc(p.text)}</div>${p.once?'<div class="lv-rule bad">👁 ერთჯერადი — წერილი უკვე წაშლილია, დახურვის შემდეგ ვეღარ ნახავ.</div>':'<div class="lv-rule">წერილი შენახულია შენს დაცულ ყუთში.</div>'}<button class="btn primary dl-send" onclick="S._dlOpen=null;dlArm();render()">დახურვა</button></div>`}
    else h+=`<div class="card dl-w"><div class="dl-mt"><b>🔓 გახსნილია</b><button class="btn sm" onclick="dlLock()">${LOCK_IC} ჩაკეტვა</button></div><div class="dl-list">${inbox.map((m,i)=>`<div class="dl-mrow"><button class="dl-m btnlike" onclick="dlOpenMsg('${m.id}')"><b>✉ ახალი წერილი${dlTags(m)}</b><span class="num">${fmt(tbDay(m.at))} ${hhmm(m.at)}</span><small>${m.once?'გახსნა — მხოლოდ ერთხელ':'გახსნა'}</small></button><button class="dl-del" onclick="dlDelMsg('${m.id}')" title="წაშლა">🗑</button></div>`).join('')||'<div class="small muted">წაუკითხავი წერილი არ არის</div>'}</div>${(()=>{const ar=col.dmsgs.filter(m=>m.status==='read'&&m.ct).sort((a,b)=>b.at.localeCompare(a.at));return ar.length?`<h3 class="dl-h3">წაკითხული (${ar.length})</h3><div class="dl-list">${ar.map(m=>`<div class="dl-mrow"><button class="dl-m btnlike read" onclick="dlOpenMsg('${m.id}')"><b>✓ წერილი${dlTags(m)}</b><span class="num">${fmt(tbDay(m.at))} ${hhmm(m.at)} · წაკითხულია ${fmt(m.readAt.slice(0,10))}</span></button><button class="dl-del" onclick="dlDelMsg('${m.id}')" title="წაშლა">🗑</button></div>`).join('')}</div>`:''})()}<p class="small muted">ავტომატურად ჩაიკეტება 3 წუთში ან გვერდის დატოვებისას.</p></div>`;
    if(isDir())h+=`<details class="dl-set"><summary>პარამეტრები</summary><div class="small muted" style="margin:8px 0">მმართველი დირექტორი (მხოლოდ თქვენ ცვლით): ${sel('dlsel',activeEmps().map(e=>[e.id,empName(e)+' · '+posName(e.positionId)]),dirId(),'onchange="dlSetDir(this.value)"')}</div></details>`}
  return h+'</div>'}
async function dlSetDir(id){if(!isDir()){toast('მმართველ დირექტორს მხოლოდ თვითონ დირექტორი ცვლის');render();return}if(id===dirId())return;const nm=empName(empOf(id))||'—';askYes('მმართველი დირექტორი გახდეს '+nm+'? სრული უფლებით. ამის შემდეგ ამ სტატუსს მხოლოდ ის შეცვლის.',async()=>{const nu=col.users.find(u=>u.employeeId===id);if(nu&&nu.role!=='admin')await dbSet('users',nu.id,{...nu,role:'admin'});await dbSet('settings','main',{...settings(),directorId:id,dirKey:null});toast('მმართველი დირექტორი შეიცვალა — ახალმა დირექტორმა ახლიდან უნდა ჩართოს დაცული ყუთი');render()})}

V3MAP.dletter=()=>dletterView();EXTRA_VIEWS.dletter=()=>dletterView();V3TAB_IC.dletter=DL_IC;ICONS.dletter=DL_IC;V3TITLE.dletter='კონფიდენციალური წერილები';
{const _n=V3NAV;V3NAV=function(p,u){return _n(p,u).filter(x=>x[0]!=='dletter')}}
/* tile in the new-application dialog opens the letter page */
APP_TYPES.dletter={l:'კონფიდენციალური წერილები',single:true};SCH.dletter=['#F3E8FF',SV('<rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="#7C3AED" stroke-width="2"/><path d="M3 7l9 6 9-6" fill="none" stroke="#7C3AED" stroke-width="2"/><circle cx="18" cy="17" r="3.5" fill="#7C3AED"/>'),'წერილი'];NA_IC.dletter='dletter';
{const _p=naPick;naPick=function(k){if(k==='dletter'){closeModal();go('dletter');return}return _p(k)}}
{const _n=newAppModal;newAppModal=function(f){_n(f);if(isDir()&&S.modal){S.modal=S.modal.replace(/<button type="button"[^>]*data-k="dletter"[\s\S]*?<\/button>/,'');render()}}}
/* ცნობის მოთხოვნა და სხვა მოთხოვნა — ამოღებულია ახალი განაცხადის ამრჩევიდან */
{const _n=newAppModal;newAppModal=function(f){_n(f);if(S.modal){const b=S.modal;S.modal=S.modal.replace(/<button type="button"[^>]*data-k="cert"[\s\S]*?<\/button>/,'').replace(/<button type="button"[^>]*data-k="other"[\s\S]*?<\/button>/,'');if(S.modal!==b)render()}}}
/* notification opens the page */
{const _o=openNotif;openNotif=async function(id){const n=byId('notifications',id);if(n&&n.dl){if(!n.read)await dbSet('notifications',id,{...n,read:true});go('dletter');return}return _o(id)}}
{const _ng=ngOpen;ngOpen=async function(k){const n=k[0]==='n'&&byId('notifications',k.slice(2));if(n&&n.dl){ngRead(k);go('dletter');return}return _ng(k)}}
{const _r=render;render=function(){_r();const t=document.getElementById('dlt');if(t&&S._dlDraft!=null&&t.value!==S._dlDraft)t.value=S._dlDraft}}
/* ===================== V3.80: mandatory SMS code on every login (test mode: code 1234) ===================== */
const OTP_TEST='1234';                 /* სატესტო რეჟიმი — რეალურ SMS პროვაიდერზე მიბმისას კოდი იქნება შემთხვევითი */
const OTP_TTL=5*60e3,OTP_TRIES=5,OTP_WAIT=60;
const otpMask=p=>{const d=String(p||'').replace(/\D/g,'').slice(-9);return d.length>=6?`${d.slice(0,3)} ••• ${d.slice(-3)}`:''};
async function otpSend(u){const e=empOf(u.employeeId)||{};
  /* LIVE: const code=String(crypto.getRandomValues(new Uint32Array(1))[0]%10000).padStart(4,'0'); await smsDeliver(e.phone,`CHIDO HR — შესვლის კოდი: ${code}. არავის გაუზიარო.`); S._otp.h=await sha(code) */
  S._otp={...S._otp,uid:u.id,at:Date.now(),sent:Date.now(),n:0,phone:e.phone||''};S._otpCode='';}
{const _dl=doLogin;doLogin=async function(...r){if(S._otpPass){S._otpPass=false;return _dl(...r)}
  const u=val('lu').trim().toLowerCase(),p=val('lp');const user=col.users.find(x=>x.username.toLowerCase()===u);
  if(!user||!(await HRLocalCredentials.matches(user,p))){S.loginErr='მომხმარებელი ან პაროლი არასწორია';render();return}
  const e=empOf(user.employeeId);if(!e||!['active','decret'].includes(e.status)){S.loginErr='ანგარიში არააქტიურია';render();return}
  S.loginErr='';S._otp={uid:user.id,u:val('lu'),p,rem:!!val('lr')};otpSend(user);render();setTimeout(()=>{const i=document.getElementById('otp');if(i)i.focus()},50)}}
function otpVerify(){const o=S._otp;if(!o)return;const c=(S._otpCode||'').replace(/\D/g,'');
  if(Date.now()-o.at>OTP_TTL){S.loginErr='კოდის ვადა ამოიწურა — მოითხოვე ახალი კოდი';render();return}
  if(c!==OTP_TEST){o.n=(o.n||0)+1;S._otpCode='';if(o.n>=OTP_TRIES){S._otp=null;S.loginErr='კოდი 5-ჯერ არასწორად შეიყვანე — შედი თავიდან';audit&&0;render();return}S.loginErr=`კოდი არასწორია (დარჩა ${OTP_TRIES-o.n} ცდა)`;render();return}
  S.loginErr='';const u=byId('users',o.uid);S._otp=null;S._otpCode='';if(!u){render();return}
  if(o.restore){const e=empOf(u.employeeId);if(!e||!['active','decret'].includes(e.status)){render();return}S.me=u;S.emp=e;S.view='home';audit('login','სისტემაში შესვლა (SMS კოდით, დამახსოვრებული მოწყობილობა)');render();return}
  S._otpPass=true;S._otpHold=o;render();S._otpHold=null;doLogin()}
function otpResend(){const o=S._otp;if(!o)return;if(Date.now()-o.sent<OTP_WAIT*1e3)return;const u=byId('users',o.uid);if(u){otpSend(u);toast('ახალი კოდი გაიგზავნა')}}
function otpBack(){S._otp=null;S._otpCode='';S.loginErr='';try{if(S._otpRestore)localStorage.removeItem('ghr-u')}catch(x){}render()}
{const _lv=loginView;loginView=function(){const h=S._otpHold;if(h)return `<input id="lu" value="${esc(h.u)}"><input id="lp" value="${esc(h.p)}"><input type="checkbox" id="lr" ${h.rem?'checked':''}>`;
  const o=S._otp;if(!o)return _lv();const u=byId('users',o.uid)||{};const e=empOf(u.employeeId)||{};const m=otpMask(o.phone);const left=Math.max(0,OTP_WAIT-Math.floor((Date.now()-o.sent)/1e3));
  return `<div class="login"><div class="login-card otp-card">${brand()}<span class="otp-ic">${I('<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/><path d="M9.5 9.5l2 2 3.5-3.5"/>')}</span><h1>SMS კოდი</h1>
  <p class="muted small" style="margin:6px 0 4px">${o.restore?`გამარჯობა, ${esc(e.firstName||'')}! `:''}${m?`კოდი გაიგზავნა ნომერზე <b class="num">${m}</b>`:'კოდი გაიგზავნება შენს ტელეფონის ნომერზე'}</p>
  <div class="otp-test">აპში ნაჩვენები კოდი <b class="num">${OTP_TEST}</b></div>
  <input id="otp" class="otp-in num" inputmode="numeric" autocomplete="one-time-code" maxlength="4" placeholder="••••" value="${esc(S._otpCode||'')}" aria-label="SMS კოდი" oninput="S._otpCode=this.value.replace(/\\D/g,'').slice(0,4);this.value=S._otpCode;if(S._otpCode.length===4)otpVerify()" onkeydown="if(event.key==='Enter')otpVerify()">
  ${S.loginErr?`<div class="alert bad" style="margin-top:12px">${esc(S.loginErr)}</div>`:''}
  <button class="btn primary otp-go" onclick="otpVerify()">დადასტურება და შესვლა</button>
  <div class="otp-ft"><button class="btn sm ghost" onclick="otpBack()">← ${o.restore?'სხვა ანგარიშით შესვლა':'უკან'}</button><button class="btn sm ghost" id="otp-rs" ${left?'disabled':''} onclick="otpResend()">${left?`ახალი კოდი ${left} წმ-ში`:'კოდის ხელახლა გაგზავნა'}</button></div>
  </div></div>${S.toast?`<div class="toast">${esc(S.toast)}</div>`:''}`}}
setInterval(()=>{const b=document.getElementById('otp-rs');if(!b||!S._otp)return;const left=Math.max(0,OTP_WAIT-Math.floor((Date.now()-S._otp.sent)/1e3));b.disabled=!!left;b.textContent=left?`ახალი კოდი ${left} წმ-ში`:'კოდის ხელახლა გაგზავნა'},1000);
/* remembered device: no password, but SMS code is still required */
function otpRestoreGate(){if(!S.me||S._otpGated)return;S._otpGated=true;const u=S.me;S.me=null;S.emp=null;S._otpRestore=true;S._otp={uid:u.id,restore:true};otpSend(u)}
{const _lo=logout;logout=function(){S._otp=null;S._dlc=null;S._dlcAuto=false;S._dlKey=null;return _lo()}}

/* ===================== V3.81: director box auto-enabled in test mode (test PIN 123456) + PIN change ===================== */
const DL_TEST_PIN='123456';
async function dlAutoTest(){if(!settings().demoWorkspace||dirKey()||S._dlAuto||S.readOnly)return;const d=empOf(dirId());if(!d||sxDigits(d.phone||'').length<9)return;S._dlAuto=true;
  try{const kp=await crypto.subtle.generateKey({name:'RSA-OAEP',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']);
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const kek=await dlKek(d.phone,DL_TEST_PIN,salt);
  const pk=await crypto.subtle.exportKey('pkcs8',kp.privateKey),pub=await crypto.subtle.exportKey('spki',kp.publicKey);const enc=await crypto.subtle.encrypt({name:'AES-GCM',iv},kek,pk);
  if(dirKey())return;await dbSet('settings','main',{...settings(),directorId:d.id,dirKey:{pub:b64(pub),enc:b64(enc),iv:b64(iv),salt:b64(salt),dir:d.id,at:new Date().toISOString(),test:true}});render()}catch(e){S._dlAuto=false}}
async function dlChangePin(){const k=dirKey();if(!k)return;const ph=(S.emp.phone||''),o=val('dp1'),n1=val('dp2'),n2=val('dp3');
  if(!/^\d{6,}$/.test(n1)){toast('ახალი PIN — მინიმუმ 6 ციფრი');return}if(n1!==n2){toast('PIN-ები არ ემთხვევა');return}
  try{const pk=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(k.iv)},await dlKek(ph,o,ub64(k.salt)),ub64(k.enc));const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
    let npk=pk,npub=k.pub;
    if(k.test){/* test key was created on someone else's device — make a brand-new key and re-wrap every letter */
      const old=await crypto.subtle.importKey('pkcs8',pk,{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);const kp=await crypto.subtle.generateKey({name:'RSA-OAEP',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']);
      npk=await crypto.subtle.exportKey('pkcs8',kp.privateKey);npub=b64(await crypto.subtle.exportKey('spki',kp.publicKey));
      for(const m of col.dmsgs.filter(x=>x.ct&&x.wk)){const raw=await crypto.subtle.decrypt({name:'RSA-OAEP'},old,ub64(m.wk));await dbSet('dmsgs',m.id,{...m,wk:b64(await crypto.subtle.encrypt({name:'RSA-OAEP'},kp.publicKey,raw)),kAt:'re'})}
      S._dlKey=await crypto.subtle.importKey('pkcs8',npk,{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt'])}
    const enc=await crypto.subtle.encrypt({name:'AES-GCM',iv},await dlKek(ph,n1,salt),npk);await dbSet('settings','main',{...settings(),dirKey:{...k,pub:npub,enc:b64(enc),iv:b64(iv),salt:b64(salt),test:false,pinAt:new Date().toISOString()}});
    ['dp1','dp2','dp3'].forEach(i=>{const x=document.getElementById(i);if(x)x.value=''});toast('PIN შეიცვალა ✓ — წერილები შენარჩუნებულია');render()}catch(e){toast('ძველი PIN არასწორია')}}
{const _v=dletterView;dletterView=function(){const k=dirKey();if(!k)dlAutoTest();let h=_v();
  if(!k&&!isDir()&&!S._dlAuto&&!empOf(dirId()))h=h.replace('დირექტორს დაცული ყუთი ჯერ არ აქვს ჩართული — სცადე მოგვიანებით.','დირექტორი ჯერ არ არის მითითებული — ადმინმა უნდა აირჩიოს პარამეტრებში.');
  else if(!k&&!isDir())h=h.replace('დირექტორს დაცული ყუთი ჯერ არ აქვს ჩართული — სცადე მოგვიანებით.',S._dlAuto?'⏳ ირთვება დაცული ყუთი…':'დირექტორის პროფილში ტელეფონის ნომერი არ არის — ადმინმა უნდა ჩაწეროს ნომერი.');
  if(k&&k.test&&isDir())h=h.replace('<p class="small muted">გასახსნელად — შენი ტელეფონის ნომერი და PIN.</p>',`<p class="small muted">გასახსნელად — შენი ტელეფონის ნომერი და PIN.</p><div class="otp-test">საწყისი PIN: <b class="num">${DL_TEST_PIN}</b> — გახსნის შემდეგ შეცვალე</div>`);
  if(k&&isDir()&&S._dlKey)h+=`<details class="dl-set" ${k.test?'open':''}><summary>🔑 PIN-ის შეცვლა${k.test?' — საწყისი PIN ჯერ არ შეგიცვლია':''}</summary><div class="dl-w" style="margin-top:8px"><input id="dp1" class="sx-in" type="password" inputmode="numeric" placeholder="ახლანდელი PIN${k.test?' ('+DL_TEST_PIN+')':''}"><input id="dp2" class="sx-in" type="password" inputmode="numeric" placeholder="ახალი PIN (მინ. 6 ციფრი)"><input id="dp3" class="sx-in" type="password" inputmode="numeric" placeholder="გაიმეორე ახალი PIN"><button class="btn primary dl-send" onclick="dlChangePin()">PIN-ის შეცვლა</button></div></details>`;
  return h}}

/* ===================== V3.82: photos in the director letter (encrypted, max 4) ===================== */
if(!COLS.includes('dpics')){COLS.push('dpics');col.dpics=[]}
const DL_MAXP=4;
function dlImg(file){return new Promise((res,rej)=>{const r=new FileReader();r.onerror=rej;r.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{const M=1280,s=Math.min(1,M/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.72))};im.src=r.result};r.readAsDataURL(file)})}
async function dlAddPics(inp){const fs=[...(inp.files||[])].filter(f=>/^image\//.test(f.type));inp.value='';S._dlPics=S._dlPics||[];
  if(S._dlPics.length+fs.length>DL_MAXP)toast(`მაქსიმუმ ${DL_MAXP} ფოტო`);for(const f of fs.slice(0,DL_MAXP-S._dlPics.length)){try{S._dlPics.push(await dlImg(f))}catch(e){toast('ფოტო ვერ წაიკითხა')}}const t=document.getElementById('dlt');if(t)S._dlDraft=t.value;render()}
function dlDelPic(i){const t=document.getElementById('dlt');if(t)S._dlDraft=t.value;(S._dlPics||[]).splice(i,1);render()}
function dlPicker(){const P=S._dlPics||[];return `<div class="dl-ph">${P.map((d,i)=>`<div class="dl-pt"><img src="${d}" alt="ფოტო ${i+1}"><button type="button" aria-label="ფოტოს წაშლა" onclick="dlDelPic(${i})">✕</button></div>`).join('')}${P.length<DL_MAXP?`<label class="dl-pa"><input type="file" accept="image/*" multiple onchange="dlAddPics(this)"><span>📷</span><small>${P.length?'კიდევ ფოტო':'ფოტოს დამატება'}</small></label>`:''}</div><p class="small muted" style="margin:0">ფოტოც იშიფრება — ${DL_MAXP} ფოტომდე.</p>`}
{const _v=dletterView;dletterView=function(){let h=_v();if(!isDir())h=h.replace('<div class="dl-opts">',dlPicker()+'<div class="dl-opts">');
  if(isDir()&&S._dlOpen&&S._dlOpen.imgs&&S._dlOpen.imgs.length)h=h.replace(/(<div class="dl-tx big">[\s\S]*?<\/div>)/,`$1<div class="dl-pv">${S._dlOpen.imgs.map((d,i)=>`<a href="${d}" target="_blank" rel="noopener"><img src="${d}" alt="ფოტო ${i+1}"></a>`).join('')}</div>`);return h}}
{const _r=dlRead;dlRead=async function(id){const m=byId('dmsgs',id);const ps=col.dpics.filter(p=>p.mid===id).sort((a,b)=>a.id.localeCompare(b.id));let imgs=[];
  if(m&&m.ct&&S._dlKey&&ps.length){try{const raw=await crypto.subtle.decrypt({name:'RSA-OAEP'},S._dlKey,ub64(m.wk));const aes=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);for(const p of ps)imgs.push(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(p.iv)},aes,ub64(p.ct))))}catch(e){imgs=[]}}
  await _r(id);if(m&&m.once)for(const p of ps)await dbDel('dpics',p.id);if(S._dlOpen&&imgs.length){S._dlOpen.imgs=imgs;render()}}}
{const _w=dlWithdraw;dlWithdraw=async function(id){const ps=col.dpics.filter(p=>p.mid===id);await _w(id);if(!byId('dmsgs',id))for(const p of ps)await dbDel('dpics',p.id)}}

/* ===================== V3.83: login remembers used accounts — pick from a list ===================== */
const accGet=()=>{try{return JSON.parse(localStorage.getItem('ghr-accts')||'[]')}catch(e){return []}};
const accPut=a=>{try{localStorage.setItem('ghr-accts',JSON.stringify(a.slice(0,8)))}catch(e){}};
function accRemember(u){const e=empOf(u.employeeId)||{};const a=accGet().filter(x=>x.u.toLowerCase()!==u.username.toLowerCase());a.unshift({u:u.username,n:empName(e),f:(e.firstName||u.username).slice(0,1)});accPut(a)}
function accPick(u){S.lastUser=u;S.loginErr='';render();const i=document.getElementById('lu');if(i)i.value=u;const p=document.getElementById('lp');if(p)p.focus()}
function accDel(u){accPut(accGet().filter(x=>x.u!==u));render()}
{const _o=otpVerify;otpVerify=function(...r){const o=S._otp;const c=(S._otpCode||'').replace(/\D/g,'');const ok=o&&c===OTP_TEST&&Date.now()-o.at<=OTP_TTL;const u=ok&&byId('users',o.uid);const x=_o(...r);if(u)accRemember(u);return x}}
{const _lv=loginView;loginView=function(){let h=_lv();if(S._otp||S._otpHold)return h;const A=accGet().filter(a=>col.users.some(u=>u.username.toLowerCase()===a.u.toLowerCase()));if(!A.length)return h;
  const cur=(S.lastUser||'').toLowerCase();
  const box=`<div class="acc-l"><div class="acc-h">აირჩიე ანგარიში</div>${A.map(a=>`<div class="acc-i ${a.u.toLowerCase()===cur?'on':''}"><button type="button" class="acc-b" onclick="accPick('${esc(a.u)}')"><span class="acc-av">${esc(a.f)}</span><span class="acc-t"><b>${esc(a.n||a.u)}</b><small>${esc(a.u)}</small></span></button><button type="button" class="acc-x" aria-label="სიიდან წაშლა" onclick="accDel('${esc(a.u)}')">✕</button></div>`).join('')}</div>`;
  return h.replace('<div class="form">',box+'<div class="form">')}}

/* ===================== V3.84: leave policy — accrual from hire date (work year), 11-month right, manager plan/proposals, postponement with reason ===================== */
STATUS.proposed=['შეთავაზებული','info'];
const LV_TYPES=new Set(['paid','unpaid','admin']);
function wyOf(e,d){d=d||todayISO();const h=e.hireDate||d;if(d<h)return {start:h,end:addDays(addMonths(h,12),-1),n:0};const n=Math.floor(monthsBetween(h,d)/12);return {start:addMonths(h,12*n),end:addDays(addMonths(h,12*(n+1)),-1),n}}
function paidBal(e,d){d=d||todayISO();const s=settings();const total=(s.paidDays||24)+((e.attrs||[]).includes('harmful')?10:0);const wy=wyOf(e,d);
  const months=Math.min(12,monthsBetween(wy.start,d));const accrued=Math.min(total,Math.floor(months*total/12));
  const inR=(a,f,t)=>a.employeeId===e.id&&a.type==='paid'&&a.from>=f&&a.from<=t;
  const used=col.applications.filter(a=>inR(a,wy.start,wy.end)&&a.status==='approved').reduce((x,a)=>x+(a.days||0),0);
  const pend=col.applications.filter(a=>inR(a,wy.start,wy.end)&&(a.status==='pending'||a.status==='proposed')).reduce((x,a)=>x+(a.days||0),0);
  /* carried-over days: only leave postponed by the manager into this work year (with the employee's consent) */
  const carry=col.applications.filter(a=>inR(a,wy.start,wy.end)&&a.carry&&['approved','pending','proposed'].includes(a.status)).reduce((x,a)=>x+(a.days||0),0);
  const eligibleAt=addMonths(e.hireDate||d,11);const avail=accrued+carry;
  return {total,accrued,carry,used,pend,avail,left:Math.max(0,avail-used),wy,months,monthly:Math.round(total/12*10)/10,eligibleAt,eligible:d>=eligibleAt}}
{const _l=limits;limits=function(e,year){const o=_l(e,year);if(!year||year===todayISO().slice(0,4)){const b=paidBal(e);o.paid={total:b.avail,used:b.used,left:b.left,bal:b}}return o}}
function lvBalCard(e,compact){const b=paidBal(e);const pct=b.avail?Math.round(b.used/b.avail*100):0;
  return `<div class="card lb-c"><div class="lb-h"><h3>🌴 ანაზღაურებადი შვებულება</h3><span class="small muted">სამუშაო წელი ${fmt(b.wy.start)} – ${fmt(b.wy.end)}</span></div>
  <div class="lb-g"><div><b class="num">${b.accrued}${b.carry?`<small>+${b.carry}</small>`:''}</b><small>დაგროვდა${b.carry?' (+გადმოტანილი)':''}</small></div><div><b class="num">${b.used}</b><small>გამოყენებული</small></div><div class="ok"><b class="num">${b.left}</b><small>დარჩა</small></div>${b.pend?`<div class="warn"><b class="num">${b.pend}</b><small>მოლოდინში</small></div>`:''}</div>
  <div class="lb-bar"><i style="width:${Math.min(100,pct)}%"></i></div>
  <div class="small muted">ყოველ სრულ თვეზე ემატება ${b.monthly} დღე · წელიწადში ${b.total} სამუშაო დღე · პერიოდი ეწურება <b>${fmt(b.wy.end)}</b> (${Math.max(0,daysBetween(todayISO(),b.wy.end))} დღე)</div>
  ${b.eligible?'':`<div class="lv-rule">ℹ შვებულების მოთხოვნის უფლება ჩნდება <b>${fmt(b.eligibleAt)}</b>-დან (11 თვე, შრ. კოდ. მუხ. [დასადასტურებელია]). მანამდე — მხოლოდ მხარეთა შეთანხმებით.</div>`}</div>`}
/* employee: balance on "ჩემი" */
function lvStatTiles(e){const L=(()=>{try{return limits(e)}catch(_){return {}}})();const b=(()=>{try{return paidBal(e)}catch(_){return {accrued:0,used:0}}})();const y=todayISO().slice(0,4);
  const pLeft=(b.left!=null?b.left:Math.max(0,(b.accrued||0)-(b.used||0)));
  const otH=col.applications.filter(a=>a.employeeId===e.id&&a.type==='overtime'&&a.status==='approved'&&(a.from||'').startsWith(y)).reduce((s,a)=>s+(+a.hours||0),0);
  const swN=(col.swaps||[]).filter(w=>(w.fromId===e.id||w.toId===e.id)&&w.status==='approved'&&!w.permanent).length;
  const pswN=(col.swaps||[]).filter(w=>(w.fromId===e.id||w.toId===e.id)&&w.status==='approved'&&w.permanent).length;
  const leaveN=col.applications.filter(a=>a.employeeId===e.id&&a.type==='leave'&&a.status==='approved'&&(a.from||'').startsWith(y)).length;
  const tripN=col.applications.filter(a=>a.employeeId===e.id&&a.type==='trip'&&a.status==='approved'&&(a.from||'').startsWith(y)).length;
  const resignN=col.applications.filter(a=>a.employeeId===e.id&&a.type==='resign').length;
  const rows=[
    {ic:'🌴',lab:'ხელფასიანი',c:'#16A34A',dual:true,used:(b.used||0),left:(b.left!=null?b.left:pLeft)},
    {ic:'📋',lab:'უხელფასო',c:'#F97316',dual:true,used:(L.unpaid&&L.unpaid.used)||0,left:(L.unpaid&&L.unpaid.left)||0},
    {ic:'🏛',lab:'ადმინისტრაციული',c:'#6366F1',dual:true,used:(L.admin&&L.admin.used)||0,left:(L.admin&&L.admin.left)||0,show:!!(L.admin&&L.admin.total>0)},
    {ic:'🔄',lab:'ალტერნატიული',c:'#0EA5A0',dual:true,used:(L.alt&&L.alt.used)||0,left:(L.alt&&L.alt.left)||0},
    {ic:'🩺',lab:'ბიულეტენი',sub:'წელს',n:(L.sick&&L.sick.used)||0,u:'დღე',c:'#DC2626'},
    {ic:'⏱',lab:'ზეგანაკვეთური',sub:'წელს',n:Math.round(otH*10)/10,u:'სთ',c:'#8B5CF6'},
    {ic:'🔁',lab:'ცვლის გაცვლა',sub:'სულ',n:swN,u:'ჯერ',c:'#2F7DF6'},
    {ic:'♾️',lab:'მუდმივი გაცვლა',sub:'სულ',n:pswN,u:'ჯერ',c:'#6D28D9'},
    {ic:'🚶',lab:'სამსახ. გასვლა',sub:'წელს',n:leaveN,u:'ჯერ',c:'#DB2777'},
    {ic:'✈️',lab:'მივლინება',sub:'წელს',n:tripN,u:'ჯერ',c:'#0891B2'},
    {ic:'🚪',lab:'გათავისუფლება',sub:'სულ',n:resignN,u:'ჯერ',c:'#DC2626'},
  ].filter(r=>r.show!==false);
  const LK={'ხელფასიანი':'paid','უხელფასო':'unpaid','ადმინისტრაციული':'admin','ალტერნატიული':'alt','ბიულეტენი':'sick','ზეგანაკვეთური':'overtime','ცვლის გაცვლა':'swap','მუდმივი გაცვლა':'permswap','სამსახ. გასვლა':'leave','მივლინება':'trip','გათავისუფლება':'resign'};
  const _q=S._myType||'';let _vt='';
  try{var _am=todayISO().slice(0,7);var _lk=0,_ms=0;if(window.vioScanOwn)window.vioScanOwn(e.id,_am).forEach(function(x){if(x.kind==='late')_lk++;else _ms++});
    _vt=[['⏰','#D97706','დაგვიანება',_lk,'late'],['🚫','#DC2626','გაცდენა',_ms,'absence']].map(function(x){return `<div class="lv-st lv-ck lv-att${_q===x[4]?' on':''}" style="--c:${x[1]}" onclick="myPick('${x[4]}')"><span class="lv-st-ic">${x[0]}</span><div class="lv-st-tx"><span class="lv-st-l">${x[2]}</span><span class="lv-st-v"><b>${x[3]}</b> ამ თვეს</span></div></div>`}).join('');
  }catch(_e){}
  return `<div class="lv-stats">${rows.map(r=>{var _k=LK[r.lab]||'';return `<div class="lv-st lv-ck${_k&&_q===_k?' on':''}" ${_k?`onclick="myPick('${_k}')"`:''} style="--c:${r.c}"><span class="lv-st-ic">${r.ic}</span><div class="lv-st-tx"><span class="lv-st-l">${esc(r.lab)}</span>${r.dual?`<span class="lv-st-v"><b>${r.used}</b> გამოყ. <i>·</i> <b>${r.left}</b> დარჩა</span>`:`<span class="lv-st-v"><b>${r.n}</b> ${r.u}${r.sub?` <i>·</i> ${esc(r.sub)}`:''}</span>`}</div></div>`}).join('')}${_vt}</div>`;
}
document.head.insertAdjacentHTML('beforeend',`<style>.lv-stats{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 14px}.lv-st{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:13px;border:1.5px solid var(--line,#e6e6ee);background:var(--surface,#fff);border-left:4px solid var(--c)}.lv-st-ic{font-size:20px;flex:0 0 auto}.lv-st-tx{min-width:0;display:flex;flex-direction:column;gap:2px}.lv-st-l{font-size:12.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lv-st-v{font-size:11.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lv-st-v b{color:var(--c);font-size:15px;font-weight:800}.lv-st-v i{opacity:.45;font-style:normal;margin:0 3px}.lv-st-v small{font-size:10px}</style>`);
function lvInfoNote(e){const b=(()=>{try{return paidBal(e)}catch(_){return null}})();if(!b)return '';
  return `<div class="card lv-info"><div class="lb-h"><h3>🌴 ანაზღაურებადი შვებულება</h3><span class="small muted">სამუშაო წელი ${fmt(b.wy.start)} – ${fmt(b.wy.end)}</span></div>
  <div class="small muted" style="margin-top:8px">ყოველ სრულ თვეზე ემატება ${b.monthly} დღე · წელიწადში ${b.total} სამუშაო დღე · პერიოდი ეწურება <b>${fmt(b.wy.end)}</b> (${Math.max(0,daysBetween(todayISO(),b.wy.end))} დღე)</div>
  ${b.eligible?'':`<div class="lv-rule">ℹ შვებულების მოთხოვნის უფლება ჩნდება <b>${fmt(b.eligibleAt)}</b>-დან (11 თვე, შრ. კოდ. მუხ. [დასადასტურებელია]). მანამდე — მხოლოდ მხარეთა შეთანხმებით.</div>`}</div>`}
{const _m=V3MAP.mine;V3MAP.mine=()=>lvStatTiles(S.emp)+lvPropBanner()+_m()+lvInfoNote(S.emp)}
function lvPropBanner(){const P=col.applications.filter(a=>a.employeeId===S.emp.id&&a.status==='proposed');if(!P.length)return '';
  return `<div class="card lp-b"><h3>📅 მენეჯერი გთავაზობს შვებულებას</h3>${P.map(a=>`<div class="lp-r"><div><b>${fmt(a.from)} – ${fmt(a.to)}</b> · ${a.days} დღე<div class="small muted">${esc(a.reason||'')}</div></div><div class="lp-bt"><button class="btn primary sm" onclick="lvAnswer('${a.id}',true)">ვეთანხმები</button><button class="btn sm" onclick="lvAnswer('${a.id}',false)">არ მაწყობს</button></div></div>`).join('')}</div>`}
{const _h=homeView;homeView=function(){const b=lvPropBanner();const h=_h();if(!b)return h;const i=h.indexOf('</div>',h.indexOf('page-head'));return i>0?h.slice(0,i+6)+b+h.slice(i+6):b+h}}
/* new application: balance + 11-month notice + limit */
const balFor=(e,f)=>f&&f>wyOf(e).end?paidBal(e,f):paidBal(e);
{const _c=appCheck;appCheck=function(){_c();if(val('at')!=='paid')return;const box=document.getElementById('app-check');if(!box)return;const b=balFor(S.emp,val('af'));const d=appDays('paid',val('af'),val('at2'));
  box.insertAdjacentHTML('afterbegin',`<div class="lv-rule ${d>b.left?'bad':''}">${val('af')>wyOf(S.emp).end?'ბალანსი იმ დროისთვის':'ბალანსი'}: <b>${b.left}</b> დღე (დაგროვდა ${b.accrued}${b.carry?' + '+b.carry+' გადმოტანილი':''}, გამოყენებული ${b.used})${d?` · ითხოვ <b>${d}</b>`:''}${d>b.left?' — ბალანსი არ გყოფნის':''}</div>${b.eligible?'':`<div class="lv-rule">ℹ 11 თვე ჯერ არ შესრულებულა (${fmt(b.eligibleAt)}) — განაცხადი გაიგზავნება როგორც <b>მხარეთა შეთანხმება</b>.</div>`}`)}}
{const _s=submitApp;submitApp=async function(f){if(val('at')==='paid'){const b=balFor(S.emp,val('af'));const d=appDays('paid',val('af'),val('at2'));if(d>b.left){toast(`ბალანსი არ გყოფნის: დარჩა ${b.left} დღე`);return}S._lvAgree=!b.eligible}const r=await _s(f);S._lvAgree=false;return r}}
{const _d=dbSet;dbSet=async function(c,id,d){if(c==='applications'&&S._lvAgree&&d&&d.type==='paid'&&d.status==='pending'&&!d.agree)d={...d,agree:true};return _d(c,id,d)}}
/* manager: refuse / postpone with mandatory reason + proposed date */
{const _r=rejectModal;rejectModal=function(id){return rejectLegal(id);const a=byId('applications',id);if(!a||!LV_TYPES.has(a.type))return _r(id);const e=empOf(a.employeeId);const ini=S._rj||{};S._rj={id,mode:ini.id===id?ini.mode:'post',why:ini.id===id?ini.why:'',f:ini.id===id?ini.f:'',t:ini.id===id?ini.t:''};const x=S._rj;
  openModal(`<div class="rj-m"><h2>შვებულების მოთხოვნა — ${esc(empName(e))}</h2><p class="small muted">${fmt(a.from)} – ${fmt(a.to)} · ${a.days} დღე</p>
  <div class="rj-mo"><button class="xt-h ${x.mode==='post'?'on':''}" onclick="S._rj.mode='post';rejectModal('${id}')">📅 გადადება — სხვა თარიღს ვთავაზობ</button><button class="xt-h ${x.mode==='no'?'on':''}" onclick="S._rj.mode='no';rejectModal('${id}')">✕ უარი</button></div>
  <label class="na-fl" for="rjw">მიზეზი <b class="req">*</b></label><textarea id="rjw" class="xt-ta" rows="3" placeholder="მაგ.: ამ დღეებში ობიექტზე ორი თანამშრომელი უკვე შვებულებაშია" oninput="S._rj.why=this.value">${esc(x.why)}</textarea>
  ${x.mode==='post'?`<label class="na-fl">შემოთავაზებული ახალი პერიოდი <b class="req">*</b></label><div class="rj-d"><input type="date" id="rjf" value="${esc(x.f)}" min="${addDays(todayISO(),1)}" onchange="S._rj.f=this.value;rjChk()"><input type="date" id="rjt" value="${esc(x.t)}" min="${addDays(todayISO(),1)}" onchange="S._rj.t=this.value;rjChk()"></div><div id="rjc"></div><p class="small muted">გადადება სამუშაო პროცესის გამო საჭიროებს თანამშრომლის თანხმობას — ახალი თარიღი დადასტურდება, როცა ის დაეთანხმება.</p>`:''}
  <div class="ci-b"><button class="btn ${x.mode==='post'?'primary':'danger'}" onclick="rjGo()">${x.mode==='post'?'გადადება და შეთავაზება':'უარის გაგზავნა'}</button><button class="btn" onclick="S._rj=null;appModal('${id}')">გაუქმება</button></div></div>`);if(x.mode==='post')setTimeout(rjChk,0)}}
function lvPlanErr(e,f,t,origWy){if(!f||!t||t<f)return 'აირჩიე პერიოდი';const err=leaveBlockErr('paid',f,t);if(err)return err;const d=appDays('paid',f,t);
  const wy=origWy||wyOf(e);if(f>wy.end){/* moved into the next work year */const prev=col.applications.some(a=>a.employeeId===e.id&&a.type==='paid'&&a.carry&&a.from>=addMonths(wy.start,-12)&&a.from<wy.start);if(prev)return 'შვებულების ზედიზედ ორი წლით გადატანა დაუშვებელია — გასულ წელსაც გადაიტანე. აირჩიე თარიღი '+fmt(wy.end)+'-მდე.'}
  const b=balFor(e,f);if(!(f>wy.end&&origWy)&&d>b.left)return `ბალანსი არ ყოფნის: დარჩა ${b.left} დღე`;return ''}
function rjChk(){const x=S._rj;const box=document.getElementById('rjc');if(!x||!box)return;const a=byId('applications',x.id);const e=empOf(a.employeeId);if(!x.f||!x.t){box.innerHTML='';return}
  const err=lvPlanErr(e,x.f,x.t,wyOf(e,a.from));box.innerHTML=`<div class="lv-rule ${err?'bad':''}">${err?'⚠ '+esc(err):`✓ ${appDays('paid',x.f,x.t)} სამუშაო დღე · ${fmt(x.f)} – ${fmt(x.t)}`}</div>`}
async function rjGo(){const x=S._rj;if(!x)return;const a=byId('applications',x.id);if(!a)return;const e=empOf(a.employeeId);const why=(x.why||'').trim();if(why.length<5){toast('მიუთითე კონკრეტული მიზეზი');return}
  let prop=null;if(x.mode==='post'){const err=lvPlanErr(e,x.f,x.t,wyOf(e,a.from));if(err){toast(err);return}if(appOverlap(e.id,a.type,x.f,x.t,a.id)){toast('შემოთავაზებული პერიოდი ემთხვევა სხვა განაცხადს');return}prop={from:x.f,to:x.t}}
  const _n=notify;notify=async function(to,...r){if(to===a.employeeId)return;return _n(to,...r)};try{await decide(x.id,'rejected',why)}finally{notify=_n}
  const cur=byId('applications',x.id);if(!cur||cur.status!=='rejected')return;const carry=!!(prop&&prop.from>wyOf(e,a.from).end);
  let pid=null;if(prop){pid=uid();await dbSet('applications',pid,{id:pid,type:a.type,employeeId:a.employeeId,from:prop.from,to:prop.to,days:appDays(a.type,prop.from,prop.to),reason:'შემოთავაზებული ახალი პერიოდი — '+why,status:'proposed',proposedBy:S.emp.id,byId:S.emp.id,origId:a.id,carry,approverId:a.approverId||S.emp.id,createdAt:new Date().toISOString(),history:[H('მენეჯერმა შესთავაზა ახალი პერიოდი')]})}
  await saveApp({...cur,postponed:!!prop,propFrom:prop&&prop.from,propTo:prop&&prop.to,propId:pid,carry},prop?`გადაიდო — შემოთავაზებულია ${fmt(prop.from)}–${fmt(prop.to)}`:'უარი: '+why);
  await notify(a.employeeId,`თქვენი შვებულების მოთხოვნა ${fmt(a.from)}–${fmt(a.to)} ვერ დაკმაყოფილდა, რადგან ${why}. ${prop?`გთხოვთ, დაეთანხმოთ შემოთავაზებულ პერიოდს: ${fmt(prop.from)}–${fmt(prop.to)} ან აირჩიოთ სხვა თარიღი.`:'გთხოვთ, აირჩიოთ სხვა თარიღი.'}`,'bad',{appId:pid||a.id});
  await audit('leave.'+(prop?'postpone':'reject'),`${empName(e)} ${a.from} — ${why}`);S._rj=null;closeModal();toast(prop?'გადაიდო, შეთავაზება გაიგზავნა':'უარი გაიგზავნა')}
/* manager proposes / plans a leave */
function lvPropose(empId,date){const team=myTeam().filter(e=>e.id!==S.emp.id||isAdmin());const x=S._lp=S._lp&&S._lp.open?S._lp:{open:1,e:empId||'',f:date||'',t:date||'',why:''};if(empId)x.e=empId;if(date){x.f=date;x.t=x.t&&x.t>=date?x.t:date}
  openModal(`<div class="rj-m"><h2>📅 შვებულების შეთავაზება</h2><p class="small muted">თანამშრომელი მიიღებს შეტყობინებას და დაეთანხმება ან უარს იტყვის.</p>
  <label class="na-fl" for="lpe">თანამშრომელი</label><select id="lpe" class="sx-in" onchange="S._lp.e=this.value;lpChk()"><option value="">— აირჩიე —</option>${team.map(e=>`<option value="${e.id}" ${x.e===e.id?'selected':''}>${esc(empName(e))} · დარჩა ${paidBal(e).left} დღე</option>`).join('')}</select>
  <label class="na-fl">პერიოდი</label><div class="rj-d"><input type="date" id="lpf" value="${esc(x.f)}" min="${addDays(todayISO(),1)}" onchange="S._lp.f=this.value;lpChk()"><input type="date" id="lpt" value="${esc(x.t)}" min="${addDays(todayISO(),1)}" onchange="S._lp.t=this.value;lpChk()"></div><div id="lpc"></div>
  <label class="na-fl" for="lpw">კომენტარი</label><textarea id="lpw" class="xt-ta" rows="2" placeholder="მაგ.: ამ პერიოდში დატვირთვა დაბალია" oninput="S._lp.why=this.value">${esc(x.why)}</textarea>
  <div class="ci-b"><button class="btn primary" onclick="lpGo()">შეთავაზების გაგზავნა</button><button class="btn" onclick="S._lp=null;closeModal()">გაუქმება</button></div></div>`);setTimeout(lpChk,0)}
function lpChk(){const x=S._lp,box=document.getElementById('lpc');if(!x||!box)return;const e=empOf(x.e);if(!e||!x.f||!x.t){box.innerHTML='';return}const err=lvPlanErr(e,x.f,x.t);
  const clash=appOverlap(e.id,'paid',x.f,x.t,null);
  box.innerHTML=`<div class="lv-rule ${err||clash?'bad':''}">${err?'⚠ '+esc(err):clash?'⚠ ამ პერიოდში უკვე აქვს '+esc((STATUS[clash.status]||[''])[0].toLowerCase())+' განაცხადი':`✓ ${appDays('paid',x.f,x.t)} სამუშაო დღე · ბალანსი ${paidBal(e).left}`}</div>`}
async function lpGo(){const x=S._lp;if(!x)return;const e=empOf(x.e);if(!e){toast('აირჩიე თანამშრომელი');return}const err=lvPlanErr(e,x.f,x.t);if(err){toast(err);return}
  if(appOverlap(e.id,'paid',x.f,x.t,null)){toast('ამ პერიოდში უკვე აქვს განაცხადი');return}
  const id=uid();await dbSet('applications',id,{id,type:'paid',employeeId:e.id,from:x.f,to:x.t,days:appDays('paid',x.f,x.t),reason:(x.why||'').trim()||'მენეჯერის მიერ დაგეგმილი',status:'proposed',proposedBy:S.emp.id,byId:S.emp.id,approverId:S.emp.id,createdAt:new Date().toISOString(),history:[H('მენეჯერმა შესთავაზა შვებულება')]});
  await notify(e.id,`📅 ${empName(S.emp)} გთავაზობთ ანაზღაურებად შვებულებას: ${fmt(x.f)}–${fmt(x.t)} (${appDays('paid',x.f,x.t)} დღე). დაეთანხმეთ ან უარი თქვით „განაცხადები → ჩემი“-ში.`,'warn',{appId:id});
  await audit('leave.propose',`${empName(e)} ${x.f}–${x.t}`);S._lp=null;closeModal();toast('შეთავაზება გაიგზავნა')}
async function lvAnswer(id,yes){const a=byId('applications',id);if(!a||a.status!=='proposed'||a.employeeId!==S.emp.id)return;
  if(yes){if(appOverlap(a.employeeId,a.type,a.from,a.to||a.from,a.id)){toast('ეს პერიოდი ემთხვევა სხვა განაცხადს');return}const b=balFor(S.emp,a.from);if(!a.carry&&a.days>b.left){toast('ბალანსი არ გყოფნის: '+b.left);return}
    const agreed={...a,status:'pending',empAgreedAt:new Date().toISOString(),comment:'თანამშრომელი დაეთანხმა'};
    if(plannedLeave(agreed))agreed.coverage=coverPlan(agreed);
    const needsCover=coverHard(agreed)&&!coverState(agreed).ready;
    if(needsCover){
      await saveApp(agreed,'თანამშრომელი თარიღებს დაეთანხმა · ჩანაცვლება მოსაგვარებელია');
      for(const who of agreed.coverage?.required||[])await notify(who,'მენეჯერის მიერ შეთავაზებულ შვებულებაზე შეამოწმე გრაფიკი და დაადასტურე ჩანაცვლება.','warn',{cover:true,appId:id});
      await notifyM(a.proposedBy,empName(S.emp)+' დაეთანხმა შვებულების თარიღებს. ჩანაცვლება მოსაგვარებელია.','warn',{appId:id});
      toast('თანხმობა ჩაიწერა. მენეჯერს ჩანაცვლების გეგმა გაეგზავნა.');
    }else{
      const approved={...agreed,status:'approved',decidedAt:agreed.empAgreedAt,decidedBy:a.proposedBy};
      await saveApp(approved,'თანამშრომელი დაეთანხმა — დადასტურდა');
      if(approved.coverage?.plan?.length)await applyCover(approved);
      await notifyM(a.proposedBy,`✓ ${empName(S.emp)} დაეთანხმა შვებულებას ${fmt(a.from)}–${fmt(a.to)}`,'ok',{appId:id});
      toast('შვებულება დადასტურდა');
    }}
  else{await saveApp({...a,status:'cancelled',empDeclinedAt:new Date().toISOString(),comment:'თანამშრომელს არ აწყობს'},'თანამშრომელმა უარი თქვა შეთავაზებაზე');
    await notifyM(a.proposedBy,`${empName(S.emp)}-ს არ აწყობს შეთავაზებული შვებულება ${fmt(a.from)}–${fmt(a.to)} — შეუთანხმდით სხვა თარიღზე`,'warn',{appId:id});toast('პასუხი გაეგზავნა მენეჯერს')}
  closeModal()}
{const _am=appModal;appModal=function(id){_am(id);const a=byId('applications',id);if(!a||!S.modal)return;let add='';
  if(a.status==='proposed'&&a.employeeId===S.emp.id)add=`<div class="lv-rule">📅 მენეჯერი გთავაზობს ამ პერიოდს. თარიღებზე თანხმობის შემდეგ მენეჯერი მიიღებს განსახილველ ჩანაცვლებას, თუ ის საჭიროა.</div><div class="ci-b"><button class="btn primary" onclick="lvAnswer('${id}',true)">ვეთანხმები</button><button class="btn" onclick="lvAnswer('${id}',false)">არ მაწყობს</button></div>`;
  else if(a.status==='proposed')add=`<div class="lv-rule">⏳ ელოდება თანამშრომლის თანხმობას</div>`;
  if(a.postponed)add+=`<div class="lv-rule">გადაიდო · შემოთავაზებულია ${fmt(a.propFrom)} – ${fmt(a.propTo)}</div>`;
  if(a.agree&&a.status==='pending')add+=`<div class="lv-rule">ℹ 11 თვემდე — მხარეთა შეთანხმებით</div>`;
  if(add){S.modal=S.modal.replace(/(<\/div>\s*)$/,add+'$1');render()}}}
/* manager leave plan: calendar of all employees */
function lvcalView(){const m=S._lcM||todayISO().slice(0,7);const [y,mo]=m.split('-').map(Number);const dim=new Date(y,mo,0).getDate();const days=[...Array(dim)].map((_,i)=>m+'-'+pad(i+1));const td=todayISO();
  const team=(isAdmin()?activeEmps():myTeam()).filter(e=>!S._lcU||e.unitId===S._lcU).sort((a,b)=>empName(a).localeCompare(empName(b)));
  const apps=col.applications.filter(a=>(a.type in {paid:1,unpaid:1,admin:1,sick:1,decret:1})&&['approved','pending','proposed'].includes(a.status)&&a.from<=days[dim-1]&&a.to>=days[0]);
  const cell=(e,d)=>{const a=apps.find(x=>x.employeeId===e.id&&x.from<=d&&x.to>=d);const we=[0,6].includes(new Date(d+'T00:00:00').getDay());
    if(a)return `<td class="lc-x ${a.status} t-${a.type}" title="${esc((APP_TYPES[a.type]||{}).l||'')} · ${esc(STATUS[a.status][0])}" onclick="appModal('${a.id}')"></td>`;
    return `<td class="${we?'we':''} ${d===td?'td':''}" ${d>td?`onclick="S._lp=null;lvPropose('${e.id}','${d}')"`:''}></td>`};
  const units=[...new Set((isAdmin()?activeEmps():myTeam()).map(e=>e.unitId))];
  const soon=team.map(e=>({e,b:paidBal(e)})).filter(o=>o.b.left>0&&daysBetween(td,o.b.wy.end)<=60);
  return `<div class="card lc-top"><div class="lc-nav"><button class="btn sm" onclick="S._lcM=addMonths('${m}-01',-1).slice(0,7);render()" aria-label="წინა თვე">‹</button><b>${GMF[mo-1]} ${y}</b><button class="btn sm" onclick="S._lcM=addMonths('${m}-01',1).slice(0,7);render()" aria-label="შემდეგი თვე">›</button></div>
  ${units.length>1?`<select class="sx-in lc-u" onchange="S._lcU=this.value;render()"><option value="">ყველა ობიექტი</option>${units.map(u=>`<option value="${u}" ${S._lcU===u?'selected':''}>${esc(unitName(u))}</option>`).join('')}</select>`:''}
  <button class="btn primary" onclick="S._lp=null;lvPropose()">+ შვებულების შეთავაზება</button></div>
  ${soon.length?`<div class="card lc-soon"><b>⏰ სამუშაო წელი მალე სრულდება, შვებულება გამოუყენებელია:</b> ${soon.map(o=>`<button class="lc-chip" onclick="S._lp=null;lvPropose('${o.e.id}')">${esc(empName(o.e))} · ${o.b.left} დღე · ${fmt(o.b.wy.end)}-მდე</button>`).join('')}</div>`:''}
  <div class="card lc-w"><div class="lc-sc"><table class="lc-t"><thead><tr><th class="lc-n">თანამშრომელი</th><th class="lc-b">დარჩა</th>${days.map(d=>`<th class="${[0,6].includes(new Date(d+'T00:00:00').getDay())?'we':''} ${d===td?'td':''}">${+d.slice(8)}</th>`).join('')}</tr></thead>
  <tbody>${team.map(e=>{const b=paidBal(e);return `<tr><th class="lc-n">${esc(empName(e))}${b.eligible?'':'<small> · 11 თვემდე</small>'}</th><td class="lc-b num">${b.left}</td>${days.map(d=>cell(e,d)).join('')}</tr>`}).join('')||`<tr><td colspan="${dim+2}" class="muted">თანამშრომელი არ არის</td></tr>`}</tbody></table></div>
  <div class="lc-lg"><span><i class="approved t-paid"></i>დადასტურებული</span><span><i class="pending"></i>მოლოდინში</span><span><i class="proposed"></i>შეთავაზებული</span><span><i class="approved t-sick"></i>ბიულეტენი</span><span class="muted">ცარიელ დღეზე დაჭერით — შეთავაზება</span></div></div>`}
V3MAP.lvcal=()=>lvcalView();V3TAB_IC.lvcal=(typeof RQ_IC!=='undefined'?RQ_IC.cal:'');
/* v185: შვებულების გეგმა გადატანილია რეპორტებში (lvplan) */

/* ===================== V3.85: search in reports ===================== */
function repNorm(s){return String(s||'').toLowerCase().replace(/\s+/g,' ').trim()}
function repFilter(){const q=repNorm(S._repQ);const root=document.querySelector('.main');if(!root)return;let n=0,t=0;
  root.querySelectorAll('.table-wrap table tbody tr, .rep-body table tbody tr').forEach(tr=>{if(tr.querySelector('td[colspan]')&&tr.children.length===1)return;t++;const ok=!q||q.split(' ').every(w=>repNorm(tr.textContent).includes(w));tr.style.display=ok?'':'none';if(ok)n++});
  const c=document.getElementById('rep-qc');if(c)c.textContent=q?`ნაპოვნია ${n} / ${t}`:t?`სულ ${t} ჩანაწერი`:'';const x=document.getElementById('rep-qx');if(x)x.hidden=!q}
{const _r=render;render=function(){const ae=document.activeElement,foc=ae&&ae.id==='rep-q',sp=foc?ae.selectionStart:0;_r();if(!S.me||S.view!=='reports')return;setTimeout(()=>{if(foc){const i=document.getElementById('rep-q');if(i&&document.activeElement!==i){i.focus();try{i.setSelectionRange(sp,sp)}catch(e){}}}},0);const main=document.querySelector('.main');if(!main||main.querySelector('.rep-q'))return repFilter();
  const tw=main.querySelector('.table-wrap')||main.querySelector('table');if(!tw)return;const box=document.createElement('div');box.className='rep-q';
  box.innerHTML=`<label class="rep-qi"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="rep-q" type="search" placeholder="ძიება რეპორტში — სახელი, თარიღი, მოქმედება…" aria-label="ძიება რეპორტში" autocomplete="off"><button type="button" id="rep-qx" aria-label="გასუფთავება" hidden>✕</button></label><span id="rep-qc" class="small muted"></span>`;
  tw.parentNode.insertBefore(box,tw);const i=box.querySelector('input');i.value=S._repQ||'';i.oninput=()=>{S._repQ=i.value;repFilter()};box.querySelector('#rep-qx').onclick=()=>{S._repQ='';i.value='';repFilter();i.focus()};repFilter()}}
{const _g=go;go=function(v,p){if(v!=='reports')S._repQ='';return _g(v,p)}}


function fillForm(text,e){const dash=v=>v?v:'(არ არის მითითებული)';const td=fmt(todayISO());const nm=empName(e);const mgr=empName(empOf(e.managerId));
  const rep=[
   [/ხელშეკრულება № _{3,}/g,'ხელშეკრულება № GH-'+(e.tabNo||'000')+'/'+todayISO().slice(0,4)],
   [/გაფორმების ადგილი _{3,}/g,'გაფორმების ადგილი ბათუმი'],
   [/დასაქმებული: სახელი და გვარი _{3,}/g,'დასაქმებული: '+nm],
   [/დასაქმებული: _{3,}(\s+ხელმოწერა)/g,'დასაქმებული: '+nm+'$1'],
   [/პირადი ნომერი _{3,}/g,'პირადი ნომერი '+dash(e.pid)],
   [/დაბადების თარიღი _{3,}/g,'დაბადების თარიღი '+dash(e.birthDate?fmt(e.birthDate):'')],
   [/საცხოვრებელი და შეტყობინების მისამართი _{3,}/g,'საცხოვრებელი და შეტყობინების მისამართი '+dash(e.address)],
   [/ტელეფონი _{3,}/g,'ტელეფონი '+dash(e.phone)],
   [/ელფოსტა _{3,}/g,'ელფოსტა '+dash(e.email)],
   [/საბანკო ანგარიშის ნომერი _{3,}/g,'საბანკო ანგარიშის ნომერი '+dash(e.iban)],
   [/უშუალო ხელმძღვანელი\/პოზიცია: _{3,}/g,'უშუალო ხელმძღვანელი/პოზიცია: '+dash(mgr)],
   [/მუშაობის ფაქტობრივი დაწყების თარიღი: _{3,}/g,'მუშაობის ფაქტობრივი დაწყების თარიღი: '+fmt(e.hireDate)],
   [/ძირითადი ფილიალი და მისამართი: _{3,}/g,'ძირითადი ფილიალი და მისამართი: '+unitName(e.unitId)],
   ...(e.contractType==='fixed'?[[/☑ ა\. ჩვეულებრივი უვადო|□ ა\. ჩვეულებრივი უვადო/g,'□ ა. ჩვეულებრივი უვადო'],[/□ ბ\. ჩვეულებრივი ვადიანი დასაქმება 12 თვით: _{3,}-დან _{3,}-ის ჩათვლით/g,'☑ ბ. ჩვეულებრივი ვადიანი დასაქმება 12 თვით: '+dash(fmt(e.hireDate))+'-დან '+dash(fmt(e.contractEnd))+'-ის ჩათვლით']]:[[/□ ა\. ჩვეულებრივი უვადო/g,'☑ ა. ჩვეულებრივი უვადო']]),
   [/ვერსია _{3,}/g,'ვერსია 1.0'],
   [/მისამართი: _{3,}/g,'მისამართი: '+dash(e.address)],
   [/თარიღი _{3,}/g,'თარიღი '+td],
  ];
  let out=text;for(const [re,v] of rep)out=out.replace(re,v);return out}

function accruedRow(e){const m=todayISO().slice(0,7);const wd=workDaysInMonth(m)||22;let el=0;const td=+todayISO().slice(8,10);for(let i=1;i<=td;i++)if(isWorkDay(m+'-'+pad(i)))el++;const r=calcRow(e,m,null);if(e.payType!=='hourly'){r.base=r2(empSalary(e)*el/wd);return finRow(r)}return r}
function accruedCard(e){if(!e)return '';const r=accruedRow(e);const line=(l,v,b)=>`<div class="row spread" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>${l}</span><span class="num" ${b?'style="font-weight:700"':''}>${v}</span></div>`;
  return `<div class="card" style="margin-top:16px"><h2>ხელზე ასაღები დღემდე — ${fmt(todayISO())}</h2>${line('დღემდე დარიცხული ხელფასი',money(r.base))}${r.unpaidDed?line(`უხელფასო გაცდენა (${r.unpaidDays} დღე)`,'−'+money(r.unpaidDed)):''}${r.sickDed?line(`ბიულეტენი, არანაზღაურებადი (${r.sickDays} დღე)`,'−'+money(r.sickDed)):''}${r.otPay?line(`ზეგანაკვეთური (${r.otHours} სთ)`,'+'+money(r.otPay)):''}${r.bonus?line('ბონუსი / დანამატი','+'+money(r.bonus)):''}${r.deduction?line('დაქვითვა','−'+money(r.deduction)):''}${line('დარიცხული',money(r.gross),1)}${r.pension?line(`საპენსიო ${pensRate()}%`,'−'+money(r.pensEmp)):''}${line(`საშემოსავლო ${taxRate()}%`,'−'+money(r.tax))}${line('ხელზე ასაღები',money(r.net),1)}<div class="small muted" style="margin-top:8px">გათვლა დღემდეა; საბოლოო თანხა დამტკიცებული უწყისით.</div></div>`}
function contractCard(e){const d=col.gendocs.find(x=>x.templateId==='contract_full'&&x.employeeId===e.id);if(!d)return '';return `<div class="card" style="margin-top:16px"><h2>ჩემი შრომითი ხელშეკრულება</h2><button class="btn primary" onclick="viewGen('${d.id}')">ხელშეკრულების ნახვა</button></div>`}
{const _pv=profileView;profileView=function(){return _pv()+contractCard(S.emp)}}
{const _pv2=profileView;profileView=function(){return pendingCard(empOf(S.emp.id)||S.emp)+_pv2()}}
{const _ps=EXTRA_VIEWS.payslip;EXTRA_VIEWS.payslip=function(){return accruedCard(S.emp)+_ps()}}

/* ===================== V3.87: shift hand-over with money compensation ===================== */
const swHours=(d,sid)=>{const sp=shSpan(d,sid);if(!sp)return 0;const sc=byId('schedules',sid)||{};const br=(+sc.breakMin||+sc.br||0)/60;return Math.max(0,Math.round(((sp[1]-sp[0])/36e5-br)*100)/100)};
function swSuggest(d){const sh=shiftAt(S.emp.id,d);if(!sh)return 0;const h=swHours(d,sh.scheduleId);const rate=S.emp.payType==='hourly'?(S.emp.hourlyRate||hourlyRate(S.emp)):hourlyRate(S.emp);return Math.round(h*rate)}
{const _m=swapMate;swapMate=function(){_m();const back=document.getElementById('sw-back');if(!back||!S._sw||!document.getElementById('sw3'))return;const d=S._sw.d;const pay=!!S._sw.pay;
  if(S._sw.amt==null)S._sw.amt=swSuggest(d)||'';const sh=shiftAt(S.emp.id,d);const h=sh?swHours(d,sh.scheduleId):0;
  const tg=`<div class="sw-l" style="margin-top:16px">ანაზღაურება</div><div class="swp-tg" role="radiogroup" aria-label="ანაზღაურება"><button type="button" role="radio" aria-checked="${!pay}" class="swp-o ${pay?'':'on'}" onclick="S._sw.pay=false;swapMate()">🔄 ცვლით</button><button type="button" role="radio" aria-checked="${pay}" class="swp-o ${pay?'on':''}" onclick="S._sw.pay=true;swapMate()">💵 ფულით</button></div>`;
  if(!pay){back.insertAdjacentHTML('afterbegin',tg);return}
  back.innerHTML=tg+`<div class="sw-sub" style="margin-top:8px">კოლეგა იმუშავებს ჩემს ცვლაში (${h} სთ), მე ამ დღეს ვისვენებ. თანხა ხელფასიდან გადაუხდება კოლეგას: მე დამაკლდება, მას დაემატება.</div>
  <label class="sw-l" for="swamt" style="margin-top:10px">თანხა (₾)</label><div class="na-in swp-in"><span class="na-ii">₾</span><input id="swamt" type="number" min="1" step="1" inputmode="decimal" value="${esc(S._sw.amt)}" oninput="S._sw.amt=this.value;swapCheck()"></div>
  <select id="sw3" hidden><option value="" selected></option></select>${swSuggest(d)?`<div class="small muted" style="margin-top:4px">შეთავაზებული: ${swSuggest(d)} ₾ (${h} სთ × შენი საათობრივი განაკვეთი) — შეგიძლია შეცვალო შეთანხმებით</div>`:''}`;swapCheck()}}
{const _c=swapCheck;swapCheck=function(){_c();if(!S._sw||!S._sw.pay)return;const el=document.querySelector('#sw-prev .sw-after');if(!el)return;const a=+S._sw.amt||0;
  const m=esc(empName(empOf(S._sw.to)));el.insertAdjacentHTML('beforeend',`<div class="sw-cov ${a>0?'ok':'bad'} swp-cov"><span class="sw-ci">💵</span>${a>0?`${m} მიიღებს <b>+${a} ₾</b>, შენ ხელფასიდან დაგაკლდება <b>−${a} ₾</b> (${fmt(S._sw.d)}-ის თვის უწყისში)`:'მიუთითე თანხა'}</div>`)}}
{const _s=sendSwap;sendSwap=async function(){if(!S._sw||!S._sw.pay)return _s();const d=val('sw1'),to=val('sw2');const amt=Math.round((+S._sw.amt||0)*100)/100;if(!d||!to){toast('აირჩიე დღე და კოლეგა');return}if(!(amt>0)){toast('მიუთითე თანხა');return}
  const sh=shiftAt(S.emp.id,d);const w={id:uid(),fromId:S.emp.id,toId:to,dateA:d,dateB:d,note:val('sw4'),status:'awaiting_mate',pay:{amount:amt,hours:sh?swHours(d,sh.scheduleId):0},createdAt:new Date().toISOString(),deadline:null,history:[H(`მოთხოვნა გაიგზავნა კოლეგას — ფულადი ანაზღაურება ${amt} ₾`)]};
  if(shiftAt(to,d)){toast('კოლეგას ამ დღეს უკვე აქვს ცვლა');return}
  const {issues}=swapPreview(w);w.coverageIssue=issues.length>0;await dbSet('swaps',w.id,w);S._noSms=true;await notify(to,`💵 ცვლის აღება ფულადი ანაზღაურებით — ${swapDetails(w)}`,'warn',{swapId:w.id});S._noSms=false;
  try{await sendSms(to,`CHIDO HR: ${empName(S.emp)} გთავაზობს თავის ცვლას ${fmt(d)} — ${amt} ₾. უპასუხე პროგრამაში.`,'swap')}catch(e){}
  await audit('swap.paid.request',`${empName(S.emp)} → ${empName(empOf(to))} ${d} · ${amt} ₾`);closeModal();toast('გაიგზავნა კოლეგას')}}
{const _d=swapDetails;swapDetails=function(w){if(!w||!w.pay)return _d(w);const sh=shiftAt(w.fromId,w.dateA);const sc=sh&&byId('schedules',sh.scheduleId);
  return `${unitName((empOf(w.fromId)||{}).unitId)} · ${fmt(w.dateA)}${sc?` ${sc.start}–${sc.end}`:''} · ცვლის გადაცემა: ${empName(empOf(w.fromId))} → ${empName(empOf(w.toId))} · ფულადი ანაზღაურება: ${w.pay.amount} ₾`}}
/* payroll: +amount to the one who works, −amount to the one who handed over the shift */
function swPayFor(e,m){let i=0,o=0;col.swaps.filter(w=>w.pay&&w.status==='approved'&&(w.dateA||'').startsWith(m)).forEach(w=>{if(w.toId===e.id)i+=+w.pay.amount||0;if(w.fromId===e.id)o+=+w.pay.amount||0});return {i:r2(i),o:r2(o)}}
{const _f=finRow;finRow=function(r){const x=_f(r);if(r.swIn||r.swOut){x.gross=r2(x.gross+(r.swIn||0)-(r.swOut||0));x.pensEmp=x.pension?r2(x.gross*pensRate()/100):0;x.pensEmpl=x.pensEmp;x.tax=x.taxFree?0:r2((x.gross-x.pensEmp)*taxRate()/100);x.net=r2(x.gross-x.pensEmp-x.tax)}return x}}
{const _c=calcRow;calcRow=function(e,m,prev){const r=_c(e,m,prev);const p=swPayFor(e,m);if(p.i||p.o){r.swIn=p.i;r.swOut=p.o;return finRow(r)}return r}}
{const _p=EXTRA_VIEWS.payslip;EXTRA_VIEWS.payslip=function(){let h=_p();const sheets=col.payroll.filter(sh=>sh.status==='approved'&&sh.rows[S.emp.id]).sort((a,b)=>b.month.localeCompare(a.month));const m=S.payM||(sheets[0]&&sheets[0].month);const sh=sheets.find(x=>x.month===m);const r=sh&&sh.rows[S.emp.id];
  if(r&&(r.swIn||r.swOut)){const line=(l,v)=>`<div class="row spread" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>${l}</span><span class="num">${v}</span></div>`;h=h.replace(/(<\/h2><div class="small muted" style="margin-bottom:10px">[^]*?<\/div>)/,`$1${r.swIn?line('აღებული ცვლა (ფულადი გაცვლა)','+'+money(r.swIn)):''}${r.swOut?line('გადაცემული ცვლა (ფულადი გაცვლა)','−'+money(r.swOut)):''}`)}return h}}
/* swap lists: show the money badge */
{const _sc=rqSwapCard;rqSwapCard=function(w){let h=_sc(w);if(w.pay)h=h.replace('<strong>ცვლის გაცვლა</strong>',`<strong>ცვლის აღება · 💵 ${esc(String(w.pay.amount))} ₾</strong>`);return h}}

/* ===================== V3.88: simulated SMS on the phone + director box opens with SMS code (test 1234) ===================== */
const SIM_SMS=true;   /* სატესტო რეჟიმი: SMS ეკრანზე „მოდის“; რეალურ SMS-ზე გადასვლისას false */
function simSms(text,to){if(!SIM_SMS)return;let box=document.getElementById('sim-sms');if(!box){box=document.createElement('div');box.id='sim-sms';document.body.appendChild(box)}
  const n=document.createElement('div');n.className='ss-n';n.setAttribute('role','status');n.innerHTML=`<div class="ss-h"><span class="ss-ic">💬</span><b>შეტყობინებები</b><span class="ss-t">ახლა</span></div><div class="ss-f">CHIDO HR${to?` → ${esc(otpMask(to)||to)}`:''}</div><div class="ss-b">${esc(text)}</div><div class="ss-s">შეტყობინება მხოლოდ აპშია</div>`;
  n.onclick=()=>n.remove();box.innerHTML='';box.prepend(n);requestAnimationFrame(()=>n.classList.add('in'));setTimeout(()=>{n.classList.remove('in');setTimeout(()=>n.remove(),400)},12000)}
/* login code */
{const _s=otpSend;otpSend=async function(u){const r=await _s(u);const e=empOf(u.employeeId)||{};simSms(`CHIDO HR — შესვლის კოდი: ${OTP_TEST}. არავის გაუზიარო.`,e.phone);return r}}
if(typeof srvCall==='function'){const _sc=srvCall;srvCall=async function(b){const j=await _sc(b);if(b&&['login','resume','resend'].includes(b.action)&&j&&j.test)simSms(`CHIDO HR — შესვლის კოდი: ${OTP_TEST}. არავის გაუზიარო.`,j.mask);return j}}
/* director box: SMS code instead of phone + PIN */
const DL_SMS_SECRET='';
function dlSendCode(){if(!settings().demoWorkspace){toast('SMS სერვისი ამ სივრცესთან დაკავშირებული არ არის');return}const d=empOf(dirId())||S.emp;S._dlc={sent:Date.now(),n:0};S._dlCode='';render();simSms(`CHIDO HR — „წერილი დირექტორს“ ყუთის კოდი: ${OTP_TEST}`,d.phone);setTimeout(()=>{const i=document.getElementById('dlcode');if(i)i.focus()},60)}
async function dlUnlockSms(){const k=dirKey();if(!k||!S._dlc)return;const c=(S._dlCode||'').replace(/\D/g,'');if(c.length<4)return;
  if(Date.now()-S._dlc.sent>5*60e3){S._dlc=null;toast('კოდის ვადა ამოიწურა — მოითხოვე ახალი');render();return}
  if(c!==OTP_TEST){S._dlc.n++;S._dlCode='';if(S._dlc.n>=5){S._dlc=null;toast('კოდი 5-ჯერ არასწორად — მოითხოვე ახალი')}else toast(`კოდი არასწორია (დარჩა ${5-S._dlc.n})`);render();return}
  const ph=(empOf(dirId())||S.emp).phone||'';let pk=null;
  try{if(k.sms)pk=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(k.sms.iv)},await dlKek(ph,DL_SMS_SECRET,ub64(k.sms.salt)),ub64(k.sms.enc));
    else pk=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(k.iv)},await dlKek(ph,DL_TEST_PIN,ub64(k.salt)),ub64(k.enc))}catch(e){pk=null}
  if(!pk){toast('ყუთი ვერ გაიხსნა — ჩართე PIN-ით (ქვემოთ „PIN-ით გახსნა“)');S._dlPinMode=true;render();return}
  S._dlKey=await crypto.subtle.importKey('pkcs8',pk,{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);S._dlc=null;S._dlCode='';dlArm();
  if(!k.sms){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const enc=await crypto.subtle.encrypt({name:'AES-GCM',iv},await dlKek(ph,DL_SMS_SECRET,salt),pk);await dbSet('settings','main',{...settings(),dirKey:{...k,sms:{enc:b64(enc),iv:b64(iv),salt:b64(salt)}}})}
  render()}
/* after an old-style PIN unlock, add the SMS wrap too */
{const _u=dlUnlock;dlUnlock=async function(){await _u();const k=dirKey();if(S._dlKey&&k&&!k.sms){try{const ph=(val('du1')||'').trim(),pin=val('du2')||'';const pk=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(k.iv)},await dlKek(ph,pin,ub64(k.salt)),ub64(k.enc));const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const enc=await crypto.subtle.encrypt({name:'AES-GCM',iv},await dlKek((empOf(dirId())||S.emp).phone||'',DL_SMS_SECRET,salt),pk);await dbSet('settings','main',{...settings(),dirKey:{...k,sms:{enc:b64(enc),iv:b64(iv),salt:b64(salt)}}})}catch(e){}}S._dlPinMode=false}}
{const _v=dletterView;dletterView=function(){let h=_v();if(!isDir()||S._dlKey||!dirKey())return h.replace(/<details class="dl-set"[^>]*><summary>🔑 PIN-ის შეცვლა[\s\S]*?<\/details>/,'');
  const d=empOf(dirId())||S.emp;const m=otpMask(d.phone);const c=S._dlc;const left=c?Math.max(0,60-Math.floor((Date.now()-c.sent)/1e3)):0;
  if(isDir()&&S.workspace==='admin'&&!S._dlKey&&dirKey()&&!S._dlc&&!S._dlcAuto){S._dlcAuto=true;setTimeout(()=>{if(!S._dlKey&&!S._dlc)dlSendCode()},300)}
  const card=c?`<p class="small muted">კოდი გაიგზავნა ნომერზე <b class="num">${esc(m)}</b></p><input id="dlcode" class="otp-in num" inputmode="numeric" autocomplete="one-time-code" maxlength="4" placeholder="••••" value="${esc(S._dlCode||'')}" aria-label="SMS კოდი" oninput="S._dlCode=this.value.replace(/\\D/g,'').slice(0,4);this.value=S._dlCode;if(S._dlCode.length===4)dlUnlockSms()" onkeydown="if(event.key==='Enter')dlUnlockSms()"><button class="btn primary dl-send" onclick="dlUnlockSms()">${LOCK_IC}<span>გახსნა</span></button><button class="btn sm ghost" ${left?'disabled':''} onclick="dlSendCode()">${left?`ახალი კოდი ${left} წმ-ში`:'კოდის ხელახლა გაგზავნა'}</button><div class="otp-test">აპში ნაჩვენები კოდი <b class="num">${OTP_TEST}</b></div>`
    :`<p class="small muted">${m?`გასახსნელად SMS კოდი მოვა ნომერზე <b class="num">${esc(m)}</b>`:'დირექტორის პროფილში ტელეფონის ნომერი არ არის'}</p><button class="btn primary dl-send" ${m?'':'disabled'} onclick="dlSendCode()">💬<span>SMS კოდის მიღება</span></button><div class="otp-test">აპში ნაჩვენები კოდი <b class="num">${OTP_TEST}</b></div>`;
  const rec=`<button class="btn sm ghost dl-recreate" onclick="dlRecreate()" style="margin-top:10px;font-size:12.5px;color:var(--muted)">ყუთი ვერ იხსნება? ხელახლა შექმენი</button>`;h=h.replace(/<p class="small muted">გასახსნელად — შენი ტელეფონის ნომერი და PIN\.<\/p>[\s\S]*?onclick="dlUnlock\(\)">[\s\S]*?<\/button>/,`${card}${rec}`);
  return h.replace(/<div class="otp-test">საწყისი PIN[\s\S]*?<\/div>/,'')}}
function dlRecreate(){if(!isDir()&&!isAdmin())return;askYes('ყუთი ხელახლა შეიქმნას? ძველი წერილები, რომლებიც ამ გასაღებით დაიშიფრა, ვეღარ გაიხსნება — ეს ქმედება შეუქცევადია.',async()=>{S._dlKey=null;S._dlc=null;S._dlCode='';S._dlPinMode=false;await dbSet('settings','main',{...settings(),dirKey:null});toast('ყუთი გასუფთავდა — ჩართე ხელახლა ქვემოთ');render()})}
setInterval(()=>{if(S._dlc&&S.view==='requests'&&!S._dlKey){const b=[...document.querySelectorAll('.dl-w .btn.ghost')].find(x=>/კოდი/.test(x.textContent));if(b){const left=Math.max(0,60-Math.floor((Date.now()-S._dlc.sent)/1e3));b.disabled=!!left;b.textContent=left?`ახალი კოდი ${left} წმ-ში`:'კოდის ხელახლა გაგზავნა'}}},1000);
{const _l=dlLock;dlLock=function(){S._dlPinMode=false;S._dlc=null;S._dlMsgC=null;S._dlcAuto=false;return _l()}}
/* v39: admin/director can open any employee's interface, read-only (view-as) */
function viewAsEmp(id){const e=empOf(id);if(!e||!canManage())return;const u=col.users.find(x=>x.employeeId===id);
  S._vaBack={emp:S.emp,me:S.me,ws:S.workspace,ro:S.readOnly,param:id};
  S.viewAs=id;S.emp=e;S.me={...(u||S.me),id:(u?u.id:(S.me&&S.me.id)),role:'employee'};
  S._wsFor=S.me.id;S.workspace='personal';S.readOnly=true;S.view='home';S.railOpen=false;S.modal=null;render()}
function exitViewAs(){const b=S._vaBack;S.viewAs=null;S._vaBack=null;
  if(b){S.emp=b.emp;S.me=b.me;S.workspace=b.ws;S.readOnly=b.ro;S._wsFor=S.me?S.me.id:null}
  S.modal=null;if(b&&b.param){S.param=b.param;S.view='employee';render()}else{S.view='home';render()}}
{const _r=render;render=function(){_r();if(!S.viewAs||!S.emp)return;const main=document.querySelector('.main');if(!main||main.querySelector('.va-bar'))return;
  const bar=document.createElement('div');bar.className='va-bar';
  bar.innerHTML=`<span class="va-dot">👁</span><span class="va-tx">ათვალიერებ <b>${esc(empName(S.emp))}</b>-ის ინტერფეისს · <b>მხოლოდ ნახვა</b></span><button class="btn sm va-x" onclick="exitViewAs()">✕ გამოსვლა</button>`;
  const tb=main.querySelector('.topbar');if(tb)tb.after(bar);else main.insertBefore(bar,main.firstChild)}}

/* v30: each individual letter opens with its own SMS code */
async function dlOpenMsg(id){const m=byId('dmsgs',id);if(!m||!S._dlKey)return;dlArm();await dlRead(id)}
async function dlDelMsg(id){if(!isDir())return;askYes('წავშალო ეს წერილი სამუდამოდ? მოქმედება შეუქცევადია.',async()=>{try{for(const p of col.dpics.filter(p=>p.mid===id))await dbDel('dpics',p.id)}catch(e){}await dbDel('dmsgs',id);S._dlOpen=null;dlArm();toast('წერილი წაიშალა');render()})}
function dlMsgModal(){const c=S._dlMsgC;if(!c)return;const ph=otpMask((empOf(dirId())||S.emp).phone);openModal(`<div class="ci-m"><span class="ci-ic">${LOCK_IC}</span><h2>წერილის გახსნა</h2><p class="small muted">კოდი გაიგზავნა ${ph}-ზე. შეიყვანე ამ წერილის გასახსნელად.</p><input id="dlmc" class="dlc-in" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••" value="${esc(c.code||'')}" oninput="S._dlMsgC.code=this.value" onkeydown="if(event.key==='Enter')dlMsgVerify()"><div class="ci-b"><button class="btn" onclick="S._dlMsgC=null;closeModal()">გაუქმება</button><button class="btn primary" onclick="dlMsgVerify()">გახსნა</button></div></div>`);setTimeout(()=>{const el=document.getElementById('dlmc');if(el)el.focus()},60)}
async function dlMsgVerify(){const c=S._dlMsgC;if(!c)return;const code=(c.code||'').replace(/\D/g,'');if(code.length<4){toast('შეიყვანე კოდი');return}if(Date.now()-c.sent>5*60e3){S._dlMsgC=null;closeModal();toast('კოდის ვადა ამოიწურა — გახსენი ხელახლა');return}if(code!==OTP_TEST){c.n++;c.code='';if(c.n>=5){S._dlMsgC=null;closeModal();toast('კოდი 5-ჯერ არასწორად — სცადე ხელახლა');return}toast('არასწორი კოდი');dlMsgModal();return}const id=c.id;S._dlMsgC=null;closeModal();dlArm();await dlRead(id)}

/* ===================== V3.89: employment certificates (Labour Code art. 14(2)) + Labour Inspection document package ===================== */
if(!COLS.includes('certs')){COLS.push('certs');col.certs=[]}
const CO=()=>{const s=settings();return {name:s.legalName||s.company||'',id:s.companyId||'',addr:s.companyAddr||'',signer:s.signerName||'',signerPos:s.signerPos||'დირექტორი',stamp:!!s.useStamp}};
const DOC_IC=I('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h6M9 16h6"/>');
const TRL={'ა':'a','ბ':'b','გ':'g','დ':'d','ე':'e','ვ':'v','ზ':'z','თ':'t','ი':'i','კ':'k','ლ':'l','მ':'m','ნ':'n','ო':'o','პ':'p','ჟ':'zh','რ':'r','ს':'s','ტ':'t','უ':'u','ფ':'p','ქ':'k','ღ':'gh','ყ':'q','შ':'sh','ჩ':'ch','ც':'ts','ძ':'dz','წ':'ts','ჭ':'ch','ხ':'kh','ჯ':'j','ჰ':'h'};
const latin=s=>String(s||'').split(/(\s+)/).map(w=>{const t=[...w].map(c=>TRL[c]!=null?TRL[c]:c).join('');return t.charAt(0).toUpperCase()+t.slice(1)}).join('');
const MISS='<span class="cx-miss">სისტემაში არ არის მითითებული</span>';
/* ---------- print / download helpers ---------- */
const PRINT_CSS=`body{font-family:'Noto Sans Georgian','Segoe UI',Arial,sans-serif;color:#111;margin:0;padding:28px 34px;font-size:13.5px;line-height:1.55}h1{font-size:20px;margin:0 0 4px}h2{font-size:15px;margin:22px 0 8px;border-bottom:2px solid #333;padding-bottom:4px}h3{font-size:13.5px;margin:14px 0 6px}
table{border-collapse:collapse;width:100%;margin:6px 0 12px;font-size:12px}th,td{border:1px solid #999;padding:4px 6px;text-align:left;vertical-align:top}th{background:#eee}.muted{color:#666}.small{font-size:11.5px}.st{display:inline-block;padding:1px 7px;border-radius:9px;font-size:11px;font-weight:700}
.st-ready{background:#DCFCE7;color:#166534}.st-miss{background:#FEE2E2;color:#991B1B}.st-prep{background:#FEF3C7;color:#92400E}.st-na{background:#E5E7EB;color:#374151}.cx-miss{color:#B91C1C;font-style:italic}
.cert{max-width:720px;margin:0 auto}.cert .hd{display:flex;justify-content:space-between;gap:20px;border-bottom:2px solid #111;padding-bottom:10px;margin-bottom:18px}.cert dl{display:grid;grid-template-columns:230px 1fr;gap:6px 14px;margin:14px 0}.cert dt{color:#444}.cert dd{margin:0;font-weight:600}
.sig{display:flex;justify-content:space-between;align-items:flex-end;margin-top:48px;gap:30px}.sig .ln{border-top:1px solid #111;min-width:220px;padding-top:4px;text-align:center}.stamp{width:110px;height:110px;border:1.5px dashed #999;border-radius:50%;display:grid;place-items:center;color:#999;font-size:11px}
.pb{page-break-before:always}@page{size:A4;margin:14mm}@media print{body{padding:0}}`;
function docHtml(title,body){return `<!doctype html><html lang="ka"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${PRINT_CSS}</style></head><body>${body}</body></html>`}
function printHtml(title,body){const html=docHtml(title,body);let f=document.getElementById('prn-frame');if(f)f.remove();f=document.createElement('iframe');f.id='prn-frame';f.setAttribute('aria-hidden','true');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
  const d=f.contentDocument;d.open();d.write(html);d.close();setTimeout(()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){toast('ბეჭდვა ამ გარემოში მიუწვდომელია — გამოიყენე „ჩამოტვირთვა“')}},250)}
async function saveFile(name,data,type){let dl=null;try{dl=typeof claude!=='undefined'?await claude.use('downloads'):null}catch(e){}
  if(dl){try{await dl.save({filename:name,data,type});toast('ფაილი შენახულია');return true}catch(e){toast('გადმოწერა გაუქმდა');return false}}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);toast('ფაილი ჩამოიტვირთა');return true}catch(e){toast('გადმოწერა მიუწვდომელია');return false}}
/* ---------- certificate ---------- */
function payPeriod(e,from,to){const out=[];for(let m=from;m<=to;m=addMonths(m+'-01',1).slice(0,7)){const sh=col.payroll.find(x=>x.month===m&&x.status==='approved');const r=sh&&sh.rows&&sh.rows[e.id];out.push({m,gross:r?r.gross:null,net:r?r.net:null})}return out}
function certData(e,opts){const co=CO();const pos=col.positions.find(p=>p.id===e.positionId)||{};const lastTerm=e.status==='terminated';
  return {co,name:empName(e),nameLat:latin(empName(e)),pid:e.pid||'',pos:posName(e.positionId),duties:pos.duties||'',unit:unitName(e.unitId),hire:e.hireDate||'',
    contract:e.contractType==='fixed'?(e.contractEnd?`ვადიანი — ${fmt(e.contractEnd)}-მდე`:'ვადიანი (ვადა არ არის მითითებული)'):'უვადო',contractEn:e.contractType==='fixed'?(e.contractEnd?`Fixed-term, until ${fmt(e.contractEnd)}`:'Fixed-term'):'Open-ended',
    salary:+e.salary||0,payType:e.payType||'monthly',hourly:+e.hourlyRate||0,status:lastTerm?`შრომითი ურთიერთობა შეწყდა ${fmt(e.terminatedAt)}`:'მუშაობს დღემდე',statusEn:lastTerm?`Employment ended on ${fmt(e.terminatedAt)}`:'Currently employed',
    pay:opts.pay?payPeriod(e,opts.pf,opts.pt):null}}
function certBody(c){const d=c.data,o=c.opts,co=d.co,en=o.lang==='en';const L=(ka,eng)=>en?`${eng}<div class="small muted">${ka}</div>`:ka;const v=x=>x?esc(x):MISS;
  const sal=d.salary?(d.payType==='hourly'?`${money(d.hourly||0)} / სთ`:`${money(d.salary)} (თვეში, დაბეგვრამდე)`):MISS;
  return `<div class="cert"><div class="hd"><div><b>${v(co.name)}</b><div class="small">${co.id?`ს/კ ${esc(co.id)}`:'ს/კ: '+MISS}</div><div class="small">${co.addr?esc(co.addr):'მისამართი: '+MISS}</div></div><div class="small" style="text-align:right">№ <b>${esc(c.no)}</b><br>${fmt(tbDay(c.at))}<br>ვერსია ${c.ver||1}</div></div>
  <h1 style="text-align:center">${en?'CERTIFICATE OF EMPLOYMENT<div class="small muted" style="font-weight:400">სამსახურებრივი ცნობა</div>':'სამსახურებრივი ცნობა'}</h1>
  <p>${en?`This is to certify that <b>${esc(d.nameLat)}</b> (${esc(d.name)}) is/was employed by ${esc(co.name||'the employer')}:`:`ცნობა გაიცა იმის შესახებ, რომ <b>${esc(d.name)}</b> დასაქმებულია / იყო დასაქმებული ${esc(co.name||'დამსაქმებელთან')}:`}</p>
  <dl><dt>${L('სახელი, გვარი','Full name')}</dt><dd>${esc(d.name)}${en?` / ${esc(d.nameLat)}`:''}</dd><dt>${L('პირადი ნომერი','Personal ID')}</dt><dd>${v(d.pid)}</dd>
  <dt>${L('თანამდებობა','Position')}</dt><dd>${v(d.pos)}</dd><dt>${L('შესრულებული სამუშაო','Work performed')}</dt><dd>${d.duties?esc(d.duties):(d.pos?esc(d.pos)+' — თანამდებობრივი მოვალეობები':MISS)}</dd>
  ${o.unit?`<dt>${L('სამუშაო ადგილი','Workplace')}</dt><dd>${v(d.unit)}</dd>`:''}<dt>${L('დასაქმების დაწყება','Start date')}</dt><dd>${d.hire?fmt(d.hire):MISS}</dd>
  <dt>${L('შრომითი ხელშეკრულების ვადა','Contract term')}</dt><dd>${en?esc(d.contractEn)+' / ':''}${esc(d.contract)}</dd><dt>${L('სტატუსი','Status')}</dt><dd>${esc(en?d.statusEn:d.status)}</dd>
  <dt>${L('შრომის ანაზღაურება','Remuneration')}</dt><dd>${sal}</dd></dl>
  ${d.pay?`<h3>${en?'Remuneration by month / ':''}ანაზღაურება პერიოდის მიხედვით (${esc(o.pf)} – ${esc(o.pt)})</h3><table><tr><th>${en?'Month / ':''}თვე</th><th>${en?'Gross / ':''}დარიცხული</th><th>${en?'Net / ':''}ხელზე</th></tr>${d.pay.map(r=>`<tr><td>${r.m}</td><td>${r.gross!=null?money(r.gross):'<span class="cx-miss">დამტკიცებული უწყისი არ არის</span>'}</td><td>${r.net!=null?money(r.net):'—'}</td></tr>`).join('')}</table>`:''}
  <p class="small">${en?'The certificate is issued at the request of the employee for submission to the relevant institution.':'ცნობა გაიცა დასაქმებულის მოთხოვნით, შესაბამის დაწესებულებაში წარსადგენად (საქართველოს შრომის კოდექსი, მუხ. 14, ნაწ. 2).'}</p>
  <div class="sig"><div><div class="ln">${co.signer?esc(co.signer):'&nbsp;'}<div class="small muted">${esc(co.signerPos)} — ${en?'signature / ':''}ხელმოწერა</div></div></div>${co.stamp?'<div class="stamp">ბ.ა.</div>':''}</div>
  <p class="small muted" style="margin-top:28px">გაცემულია CHIDO HR სისტემით · ${(fmt(tbDay(c.at))+' · '+hhmm(c.at))} · № ${esc(c.no)}</p></div>`}
function certNo(){const y=todayISO().slice(0,4);const n=col.certs.filter(c=>(c.no||'').startsWith('C-'+y)).length+1;return `C-${y}-${String(n).padStart(4,'0')}-${uid().slice(0,3).toUpperCase()}`}
function certModal(forEmp){const e=forEmp?empOf(forEmp):S.emp;if(!e)return;const m=todayISO().slice(0,7);const x=S._cx&&S._cx.e===e.id?S._cx:(S._cx={e:e.id,pay:false,pf:addMonths(m+'-01',-6).slice(0,7),pt:addMonths(m+'-01',-1).slice(0,7),unit:true,lang:'ka'});
  const d=certData(e,{});const miss=[!d.co.name&&'დამსაქმებლის დასახელება',!d.co.id&&'საიდენტიფიკაციო კოდი',!d.pid&&'პირადი ნომერი',!d.hire&&'დასაქმების თარიღი',!d.salary&&'ანაზღაურება',!d.co.signer&&'ხელმომწერი პირი'].filter(Boolean);
  openModal(`<div class="cx-m"><h2>📄 სამსახურებრივი ცნობა${forEmp?' — '+esc(empName(e)):''}</h2><p class="small muted">მონაცემები ივსება HR ბაზიდან. ცნობა გაიცემა მაშინვე — დამატებითი დადასტურება არ სჭირდება (შრ. კოდ. მუხ. 14).</p>
  <div class="cx-pv"><b>${esc(d.name)}</b> · ${esc(d.pos||'—')}<br><span class="small muted">დასაქმება: ${d.hire?fmt(d.hire):'—'} · ხელშეკრულება: ${esc(d.contract)}</span></div>
  ${miss.length?`<div class="lv-rule bad">⚠ სისტემაში არ არის: ${miss.join(', ')} — ცნობაში ეს ველი მოინიშნება „არ არის მითითებული“. შეავსებს ადმინი${isAdmin()?' (პარამეტრები → ცნობები და ინსპექცია)':''}.</div>`:''}
  <div class="sw-l">დამატებით</div>
  <label class="cx-o"><input type="checkbox" class="check" ${x.unit?'checked':''} onchange="S._cx.unit=this.checked"> სამუშაო ადგილი (ობიექტი)</label>
  <label class="cx-o"><input type="checkbox" class="check" ${x.pay?'checked':''} onchange="S._cx.pay=this.checked;certModal(${forEmp?`'${forEmp}'`:''})"> ანაზღაურება კონკრეტული პერიოდის მიხედვით</label>
  ${x.pay?`<div class="rj-d"><input type="month" value="${x.pf}" onchange="S._cx.pf=this.value" aria-label="დან"><input type="month" value="${x.pt}" onchange="S._cx.pt=this.value" aria-label="მდე"></div>`:''}
  <label class="cx-o"><span>ენა</span><select class="sx-in" onchange="S._cx.lang=this.value" style="max-width:220px"><option value="ka" ${x.lang==='ka'?'selected':''}>ქართული</option><option value="en" ${x.lang==='en'?'selected':''}>ინგლისური (ორენოვანი)</option></select></label>
  <div class="ci-b"><button class="btn primary" onclick="certIssue('${e.id}')">ცნობის გაცემა</button><button class="btn" onclick="S._cx=null;closeModal()">გაუქმება</button></div></div>`)}
async function certIssue(eid){const e=empOf(eid);const x=S._cx;if(!e||!x)return;if(eid!==S.emp.id&&!isAdmin()){toast('სხვის ცნობას გასცემს მხოლოდ ადმინი / HR');return}if(x.pay&&x.pf>x.pt){toast('პერიოდი არასწორია');return}
  const opts={unit:!!x.unit,pay:!!x.pay,pf:x.pf,pt:x.pt,lang:x.lang};const c={id:uid(),no:certNo(),empId:eid,at:new Date().toISOString(),by:S.emp.id,byName:empName(S.emp),opts,ver:1,data:certData(e,opts),log:[{at:new Date().toISOString(),by:S.emp.id,a:'გაცემა'}]};
  await dbSet('certs',c.id,c);await audit('cert.issue',`${empName(e)} · № ${c.no}${eid!==S.emp.id?' · გასცა '+empName(S.emp):''}`);S._cx=null;closeModal();toast('ცნობა გაიცა № '+c.no);certView(c.id)}
function certCan(c){return c&&(c.empId===S.emp.id||isAdmin())}
function certView(id){const c=byId('certs',id);if(!certCan(c))return;openModal(`<div class="cx-v"><div class="cx-paper">${certBody(c)}</div><div class="ci-b"><button class="btn primary" onclick="certPrint('${id}')">🖨 ამობეჭდვა / PDF</button><button class="btn" onclick="certDl('${id}')">⬇ ჩამოტვირთვა</button><button class="btn" onclick="closeModal()">დახურვა</button></div><p class="small muted">PDF-ად შესანახად ბეჭდვის ფანჯარაში აირჩიე „Save as PDF / PDF-ად შენახვა“.</p></div>`)}
async function certLog(id,a){const c=byId('certs',id);if(!c)return;await dbSet('certs',id,{...c,log:[...(c.log||[]),{at:new Date().toISOString(),by:S.emp.id,a}]});await audit('cert.'+(a==='ბეჭდვა'?'print':'download'),`№ ${c.no}`)}
function certPrint(id){const c=byId('certs',id);if(!certCan(c))return;printHtml('ცნობა '+c.no,certBody(c));certLog(id,'ბეჭდვა')}
async function certDl(id){const c=byId('certs',id);if(!certCan(c))return;if(await saveFile(`ცნობა_${c.no}.html`,docHtml('ცნობა '+c.no,certBody(c)),'text/html'))certLog(id,'ჩამოტვირთვა')}
function certsCard(e){const L=col.certs.filter(c=>c.empId===e.id).sort((a,b)=>b.at.localeCompare(a.at));
  return `<div class="card cx-card"><div class="pf-sh"><span class="pf-si">${DOC_IC}</span><div><h2>ცნობები და დოკუმენტები</h2><p>სამსახურებრივი ცნობა — მაშინვე, ჩამოსატვირთად და დასაბეჭდად</p></div></div>
  <button class="btn primary" onclick="S._cx=null;certModal(${e.id!==S.emp.id?`'${e.id}'`:''})">📄 სამსახურებრივი ცნობის მოთხოვნა</button>
  <div class="cx-list">${L.map(c=>`<button class="cx-i" onclick="certView('${c.id}')"><b>№ ${esc(c.no)}</b><span class="small muted">${fmt(tbDay(c.at))} ${hhmm(c.at)}${c.opts.pay?' · ანაზღაურება '+esc(c.opts.pf)+'–'+esc(c.opts.pt):''}${c.opts.lang==='en'?' · EN':''}</span></button>`).join('')||'<div class="small muted">ჯერ არ გაგიცია</div>'}</div></div>`}
{const _p=profileView;profileView=function(){const h=_p();const i=h.lastIndexOf('</div>');return h.slice(0,i)+certsCard(S.emp)+h.slice(i)}}
{const _p=naPick;naPick=function(k){if(k==='cert'){closeModal();S._cx=null;certModal();return}return _p(k)}}
/* ---------- Labour Inspection package ---------- */
const canInsp=()=>isAdmin()||(settings().inspAccess||[]).includes(S.emp&&S.emp.id);
const INSP=[['contracts','შრომითი ხელშეკრულებები და ცვლილებები'],['jobs','თანამდებობისა და სამუშაოს აღწერილობები'],['time','სამუშაო გრაფიკები და სამუშაო დროის აღრიცხვა'],['ot','ზეგანაკვეთური სამუშაოს აღრიცხვა'],['leave','შვებულებები და სხვა არყოფნა'],['pay','ანაზღაურების მონაცემები'],['rules','შინაგანაწესი და გაცნობის დადასტურებები'],['term','შრომითი ურთიერთობის შეწყვეტა'],['ohs','შრომის უსაფრთხოება: რისკების შეფასება, ინსტრუქტაჟი, სწავლება, უბედური შემთხვევები']];
const IST={ready:['მზადაა','ready'],miss:['აკლია','miss'],prep:['მოსამზადებელია','prep'],na:['არ ეხება ამ მოთხოვნას','na']};
function inspScope(){const x=S._ins||(S._ins={u:'',e:'',from:addMonths(todayISO().slice(0,7)+'-01',-1),to:addDays(todayISO().slice(0,7)+'-01',-1),sel:Object.fromEntries(INSP.map(i=>[i[0],true]))});
  const emps=col.employees.filter(e=>(!x.u||e.unitId===x.u)&&(!x.e||e.id===x.e)&&(e.hireDate||'')<=x.to&&(e.status!=='terminated'||(e.terminatedAt||'')>=x.from));return {x,emps}}
const docsOf=re=>col.documents.filter(d=>re.test((d.category||'')+' '+(d.title||'')));
function inspEval(k,x,emps){const ids=new Set(emps.map(e=>e.id));const man=(settings().inspMan||{})[k]||{};let st,info,resp=man.resp||'',rows=[];
  if(k==='contracts'){const cd=docsOf(/ხელშეკრ/i);const has=emps.filter(e=>cd.some(d=>d.employeeId===e.id));st=has.length===emps.length&&emps.length?'ready':'miss';info=`ხელშეკრულების რეესტრი სისტემიდან: ${emps.length}; ხელმოწერილი ასლი ატვირთულია: ${has.length}/${emps.length}`;resp=resp||'HR / ადმინისტრაცია'}
  if(k==='jobs'){const ps=[...new Set(emps.map(e=>e.positionId))].map(id=>col.positions.find(p=>p.id===id)).filter(Boolean);const w=ps.filter(p=>p.duties);st=ps.length&&w.length===ps.length?'ready':w.length?'prep':'miss';info=`აღწერილობა აქვს ${w.length}/${ps.length} თანამდებობას`;resp=resp||'HR'}
  if(k==='time'){const sh=col.shifts.filter(s=>ids.has(s.employeeId)&&s.date>=x.from&&s.date<=x.to).length,at=col.attendance.filter(a=>ids.has(a.employeeId)&&a.date>=x.from&&a.date<=x.to).length;st=sh||at?'ready':'miss';info=`გრაფიკის ჩანაწერი: ${sh}, დასწრების (ფაქტი) ჩანაწერი: ${at}`;resp=resp||'ობიექტის მენეჯერი'}
  if(k==='ot'){const o=col.applications.filter(a=>ids.has(a.employeeId)&&a.type==='overtime'&&a.from>=x.from&&a.from<=x.to);st=o.length?'ready':'na';info=`ზეგანაკვეთური: ${o.length} ჩანაწერი`}
  if(k==='leave'){const o=col.applications.filter(a=>ids.has(a.employeeId)&&['paid','unpaid','admin','sick','decret','alt','leave'].includes(a.type)&&a.status==='approved'&&a.from<=x.to&&(a.to||a.from)>=x.from);st=o.length?'ready':'na';info=`დადასტურებული არყოფნა: ${o.length}`}
  if(k==='pay'){const ms=[];for(let m=x.from.slice(0,7);m<=x.to.slice(0,7);m=addMonths(m+'-01',1).slice(0,7))ms.push(m);const ok=ms.filter(m=>col.payroll.some(p=>p.month===m&&p.status==='approved'));st=ok.length===ms.length?'ready':ok.length?'prep':'miss';info=`დამტკიცებული უწყისი: ${ok.length}/${ms.length} თვე`;resp=resp||'ბუღალტერია'}
  if(k==='rules'){const rd=col.documents.filter(d=>d.requiresAck);const audience=d=>emps.filter(e=>e.status!=='terminated'&&(!d.unitId||d.unitId===e.unitId));const need=rd.reduce((n,d)=>n+audience(d).length,0);const got=rd.reduce((n,d)=>n+audience(d).filter(e=>documentAck(d,e.id)).length,0);st=!rd.length?'miss':got>=need?'ready':'prep';info=rd.length?`დოკუმენტი: ${rd.length}; გაცნობა ${got}/${need}`:'შინაგანაწესი ატვირთული არ არის';resp=resp||'HR'}
  if(k==='term'){const t=emps.filter(e=>e.status==='terminated'&&(e.terminatedAt||'')>=x.from&&(e.terminatedAt||'')<=x.to);st=t.length?'ready':'na';info=`შეწყვეტა პერიოდში: ${t.length}`}
  if(k==='ohs'){const d=docsOf(/უსაფრთხ|რისკ|ინსტრუქტ|სწავლ|უბედურ/i);st=d.length?'prep':'miss';info=d.length?`ატვირთულია ${d.length} დოკუმენტი — გადაამოწმე სისრულე`:'ატვირთული არ არის (დამოკიდებულია საქმიანობის რისკებზე)';resp=resp||'შრომის უსაფრთხოების სპეციალისტი'}
  if(man.st)st=man.st;return {st,info,resp,note:man.note||''}}
async function inspMan(k,f,v){const s=settings();const m={...(s.inspMan||{})};m[k]={...(m[k]||{}),[f]:v};await dbSet('settings','main',{...s,inspMan:m})}
function inspView(){if(!canInsp())return '<div class="card empty">წვდომა არ გაქვს — შრომის ინსპექციის პაკეტზე წვდომა აქვს მხოლოდ უფლებამოსილ პირს</div>';const {x,emps}=inspScope();const units=col.units.filter(u=>u.type!=='org');
  const em=col.employees.filter(e=>!x.u||e.unitId===x.u).sort((a,b)=>empName(a).localeCompare(empName(b)));
  return `<div class="card ins-f"><div class="ins-g"><label>ობიექტი<select class="sx-in" onchange="S._ins.u=this.value;S._ins.e='';render()"><option value="">ყველა</option>${units.map(u=>`<option value="${u.id}" ${x.u===u.id?'selected':''}>${esc(u.name)}</option>`).join('')}</select></label>
  <label>თანამშრომელი<select class="sx-in" onchange="S._ins.e=this.value;render()"><option value="">ყველა (${em.length})</option>${em.map(e=>`<option value="${e.id}" ${x.e===e.id?'selected':''}>${esc(empName(e))}</option>`).join('')}</select></label>
  <label>დან<input type="date" class="sx-in" value="${x.from}" onchange="S._ins.from=this.value;render()"></label><label>მდე<input type="date" class="sx-in" value="${x.to}" onchange="S._ins.to=this.value;render()"></label></div>
  <p class="small muted" style="margin:8px 0 0">შრომის ინსპექცია ითხოვს კონკრეტული ინსპექტირებისთვის საჭირო დოკუმენტებს — მონიშნე მხოლოდ მოთხოვნილი. სისტემა არ ქმნის დაკარგულ დოკუმენტს: აჩვენებს, რა აკლია და ვინ ამზადებს. ${emps.length} თანამშრომელი პერიოდში.</p></div>
  <div class="ins-l">${INSP.map(([k,l])=>{const r=inspEval(k,x,emps);const on=!!x.sel[k];return `<div class="card ins-i ${on?'':'off'}"><label class="ins-h"><input type="checkbox" class="check" ${on?'checked':''} onchange="S._ins.sel['${k}']=this.checked;render()"><b>${esc(l)}</b><span class="ins-st ${IST[r.st][1]}">${IST[r.st][0]}</span></label>
    <div class="small muted">${esc(r.info)}${r.resp?` · პასუხისმგებელი: <b>${esc(r.resp)}</b>`:''}</div>
    ${isAdmin()?`<div class="ins-m"><select class="sx-in" onchange="inspMan('${k}','st',this.value)" aria-label="სტატუსი ხელით"><option value="">სტატუსი ავტომატურად</option>${Object.entries(IST).map(([s,v])=>`<option value="${s}" ${((settings().inspMan||{})[k]||{}).st===s?'selected':''}>${v[0]}</option>`).join('')}</select><input class="sx-in" placeholder="პასუხისმგებელი" value="${esc(((settings().inspMan||{})[k]||{}).resp||'')}" onchange="inspMan('${k}','resp',this.value)"><input class="sx-in" placeholder="შენიშვნა" value="${esc(r.note)}" onchange="inspMan('${k}','note',this.value)"></div>`:''}</div>`}).join('')}</div>
  <div class="ci-b ins-b"><button class="btn primary" onclick="inspExport('pdf')">🖨 პაკეტი — ამობეჭდვა / PDF</button><button class="btn" onclick="inspExport('html')">⬇ პაკეტი (HTML)</button><button class="btn" onclick="inspExport('xls')">⬇ Excel (CSV)</button></div>
  ${isAdmin()?`<details class="dl-set"><summary>წვდომა პაკეტზე</summary><p class="small muted">ადმინს ყოველთვის აქვს. დამატებით უფლებამოსილი პირები:</p><div class="ins-acc">${activeEmps().filter(e=>e.id!==S.emp.id).sort((a,b)=>empName(a).localeCompare(empName(b))).map(e=>`<label class="cx-o"><input type="checkbox" class="check" ${(settings().inspAccess||[]).includes(e.id)?'checked':''} onchange="inspAcc('${e.id}',this.checked)"> ${esc(empName(e))}</label>`).join('')}</div></details>`:''}`}
async function inspAcc(id,on){const s=settings();const a=new Set(s.inspAccess||[]);on?a.add(id):a.delete(id);await dbSet('settings','main',{...s,inspAccess:[...a]});await audit('insp.access',`${empName(empOf(id))}: ${on?'მიენიჭა':'მოეხსნა'}`)}
function inspTables(k,x,emps){const ids=new Set(emps.map(e=>e.id));const T=(h,rows)=>({h,rows});
  if(k==='contracts')return T(['თანამშრომელი','პ/ნ','თანამდებობა','ობიექტი','დაწყება','ხელშეკრულება','ვადა','ასლი'],emps.map(e=>[empName(e),e.pid||'—',posName(e.positionId),unitName(e.unitId),e.hireDate?fmt(e.hireDate):'—',e.contractType==='fixed'?'ვადიანი':'უვადო',e.contractEnd?fmt(e.contractEnd):'—',docsOf(/ხელშეკრ/i).some(d=>d.employeeId===e.id)?'ატვირთულია':'აკლია']));
  if(k==='jobs')return T(['თანამდებობა','ობიექტი','სამუშაოს აღწერა'],[...new Set(emps.map(e=>e.positionId))].map(id=>col.positions.find(p=>p.id===id)).filter(Boolean).map(p=>[p.name,unitName(p.unitId),p.duties||'აკლია']));
  if(k==='time'){const rows=[];emps.forEach(e=>{for(let d=x.from;d<=x.to;d=addDays(d,1)){const s=shiftAt(e.id,d),a=attDay(e.id,d);if(!s&&!a)continue;const sc=s&&byId('schedules',s.scheduleId);rows.push([empName(e),fmt(d),sc?`${sc.start}–${sc.end}`:(s?'ცვლა':'—'),a&&a.in?hhmm(a.in):'—',a&&a.out?hhmm(a.out):'—'])}});return T(['თანამშრომელი','თარიღი','გეგმა','მოსვლა','წასვლა'],rows)}
  if(k==='ot')return T(['თანამშრომელი','თარიღი','საათი','სტატუსი','მიზეზი'],col.applications.filter(a=>ids.has(a.employeeId)&&a.type==='overtime'&&a.from>=x.from&&a.from<=x.to).map(a=>[empName(empOf(a.employeeId)),fmt(a.from),String(a.hours||''),(STATUS[a.status]||[a.status])[0],a.reason||'']));
  if(k==='leave')return T(['თანამშრომელი','ტიპი','დან','მდე','დღე'],col.applications.filter(a=>ids.has(a.employeeId)&&['paid','unpaid','admin','sick','decret','alt','leave'].includes(a.type)&&a.status==='approved'&&a.from<=x.to&&(a.to||a.from)>=x.from).map(a=>[empName(empOf(a.employeeId)),(APP_TYPES[a.type]||{l:a.type}).l,fmt(a.from),fmt(a.to||a.from),String(a.days||a.hours||'')]));
  if(k==='pay'){const rows=[];col.payroll.filter(p=>p.status==='approved'&&p.month>=x.from.slice(0,7)&&p.month<=x.to.slice(0,7)).forEach(p=>emps.forEach(e=>{const r=p.rows&&p.rows[e.id];if(r)rows.push([p.month,empName(e),money(r.gross),money(r.tax||0),money(r.net)])}));return T(['თვე','თანამშრომელი','დარიცხული','გადასახადი','ხელზე'],rows)}
  if(k==='rules'){const rd=col.documents.filter(d=>d.requiresAck);return T(['დოკუმენტი','თანამშრომელი','გაეცნო'],rd.flatMap(d=>emps.filter(e=>e.status!=='terminated'&&(!d.unitId||d.unitId===e.unitId)).map(e=>{const a=documentAck(d,e.id);return [d.title,empName(e),a?(fmt(tbDay(a.at))+' · '+hhmm(a.at)):'არ გაცნობია']})))}
  if(k==='term')return T(['თანამშრომელი','თარიღი','საფუძველი'],emps.filter(e=>e.status==='terminated'&&(e.terminatedAt||'')>=x.from&&(e.terminatedAt||'')<=x.to).map(e=>[empName(e),fmt(e.terminatedAt),e.termReason||'']));
  if(k==='ohs')return T(['დოკუმენტი','კატეგორია','გამოქვეყნდა'],docsOf(/უსაფრთხ|რისკ|ინსტრუქტ|სწავლ|უბედურ/i).map(d=>[d.title,d.category||'',d.publishedAt?fmt(iso(d.publishedAt)):'']));
  return T([],[])}
function inspPackage(){const {x,emps}=inspScope();const at=new Date().toISOString();const sel=INSP.filter(i=>x.sel[i[0]]);const ev=Object.fromEntries(sel.map(([k])=>[k,inspEval(k,x,emps)]));
  const head=`<h1>შრომის ინსპექციისთვის წარსადგენი დოკუმენტები</h1><table><tr><th>დამსაქმებელი</th><td>${esc(CO().name||'—')}${CO().id?' · ს/კ '+esc(CO().id):''}</td></tr><tr><th>ობიექტი</th><td>${esc(x.u?unitName(x.u):'ყველა')}</td></tr><tr><th>თანამშრომელი</th><td>${esc(x.e?empName(empOf(x.e)):`ყველა (${emps.length})`)}</td></tr><tr><th>პერიოდი</th><td>${fmt(x.from)} – ${fmt(x.to)}</td></tr><tr><th>გენერირდა</th><td>${(fmt(tbDay(at))+' · '+hhmm(at))} · ${esc(empName(S.emp))}</td></tr></table>
  <h2>შერჩეული დოკუმენტების სია</h2><table><tr><th>#</th><th>დოკუმენტი</th><th>სტატუსი</th><th>დეტალი</th><th>პასუხისმგებელი</th></tr>${sel.map(([k,l],i)=>`<tr><td>${i+1}</td><td>${esc(l)}</td><td><span class="st st-${IST[ev[k].st][1]}">${IST[ev[k].st][0]}</span></td><td>${esc(ev[k].info)}${ev[k].note?'<br><i>'+esc(ev[k].note)+'</i>':''}</td><td>${esc(ev[k].resp||'')}</td></tr>`).join('')}</table>
  <p class="small muted">შენიშვნა: პაკეტი მომზადებულია კონკრეტული მოთხოვნისა და პერიოდისთვის და არ ნიშნავს, რომ ყველა ინსპექტირებისთვის სრულია. „აკლია“ / „მოსამზადებელია“ დოკუმენტები სისტემას არ შეუქმნია.</p>`;
  const secs=sel.filter(([k])=>ev[k].st!=='na').map(([k,l],i)=>{const t=inspTables(k,x,emps);return `<div class="pb"><h2>${i+1}. ${esc(l)} <span class="st st-${IST[ev[k].st][1]}">${IST[ev[k].st][0]}</span></h2>${t.rows.length?`<table><tr>${t.h.map(h=>`<th>${esc(h)}</th>`).join('')}</tr>${t.rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`:`<p class="cx-miss">სისტემაში მონაცემი არ არის — მოსამზადებელია (${esc(ev[k].resp||'პასუხისმგებელი პირი')})</p>`}</div>`}).join('');
  return {x,emps,sel,ev,at,html:head+secs}}
async function inspExport(kind){if(!canInsp())return;const p=inspPackage();if(!p.sel.length){toast('მონიშნე მინიმუმ ერთი დოკუმენტი');return}const nm=`ინსპექცია_${p.x.from}_${p.x.to}`;
  if(kind==='pdf')printHtml(nm,p.html);
  else if(kind==='html')await saveFile(nm+'.html',docHtml(nm,p.html),'text/html');
  else{const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';const lines=[[ 'შრომის ინსპექციის პაკეტი'],['დამსაქმებელი',CO().name],['ობიექტი',p.x.u?unitName(p.x.u):'ყველა'],['პერიოდი',p.x.from+' – '+p.x.to],['გენერირდა',(fmt(tbDay(p.at))+' · '+hhmm(p.at)),empName(S.emp)],[],['დოკუმენტი','სტატუსი','დეტალი','პასუხისმგებელი'],...p.sel.map(([k,l])=>[l,IST[p.ev[k].st][0],p.ev[k].info,p.ev[k].resp])];
    p.sel.filter(([k])=>p.ev[k].st!=='na').forEach(([k,l])=>{const t=inspTables(k,p.x,p.emps);lines.push([],[l],t.h,...t.rows)});await saveFile(nm+'.csv','﻿'+lines.map(r=>r.map(q).join(';')).join('\r\n'),'text/csv')}
  await audit('insp.export',`${kind.toUpperCase()} · ${p.x.u?unitName(p.x.u):'ყველა ობიექტი'} · ${p.x.from}–${p.x.to} · ${p.sel.map(s=>s[0]).join(',')}`)}
/* ---------- settings: employer requisites, job descriptions, issued certificates ---------- */
function certAdminView(){if(!isAdmin())return '<div class="card empty">მხოლოდ ადმინისთვის</div>';const s=settings();const co=CO();
  const ps=col.positions.slice().sort((a,b)=>(a.name||'').localeCompare(b.name||''));const L=col.certs.slice().sort((a,b)=>b.at.localeCompare(a.at));
  return `<div class="card"><h2>დამსაქმებლის რეკვიზიტები (ცნობაში)</h2><div class="form">${field('იურიდიული დასახელება',inp('co1',s.legalName||s.company||''))}${field('საიდენტიფიკაციო კოდი',inp('co2',s.companyId||''))}${field('იურიდიული მისამართი',inp('co3',s.companyAddr||''))}${field('კომპანიის ელფოსტა',inp('coEmail',s.companyEmail||'','email'))}${field('კომპანიის ტელეფონი',inp('coPhone',s.companyPhone||'','tel'))}${field('კომპანიის WhatsApp',inp('coWhatsApp',s.companyWhatsApp||'','tel'))}${field('ხელმომწერი პირი',inp('co4',s.signerName||''))}${field('ხელმომწერის თანამდებობა',inp('co5',s.signerPos||'დირექტორი'))}${field('ბეჭდის ადგილი',sel('co6',[['0','არა'],['1','კი']],s.useStamp?'1':'0'))}</div><div class="row" style="margin-top:10px"><button class="btn primary" onclick="coSave()">შენახვა</button></div></div>
  <div class="card"><h2>თანამდებობის / სამუშაოს აღწერილობები</h2><p class="small muted">გამოიყენება ცნობის „შესრულებული სამუშაო“ ველში და ინსპექციის პაკეტში.</p>${ps.map(p=>`<div class="ins-pd"><b>${esc(p.name)}</b><span class="small muted"> · ${esc(unitName(p.unitId))}</span><textarea class="xt-ta" rows="2" placeholder="ძირითადი მოვალეობები…" onchange="posDuty('${p.id}',this.value)">${esc(p.duties||'')}</textarea></div>`).join('')}</div>
  <div class="card"><h2>გაცემული ცნობები (${L.length})</h2><div class="row" style="margin-bottom:10px">${sel('cxe',[['','— თანამშრომელი —'],...activeEmps().sort((a,b)=>empName(a).localeCompare(empName(b))).map(e=>[e.id,empName(e)])],'')}<button class="btn" onclick="const v=val('cxe');if(v){S._cx=null;certModal(v)}">ცნობის გაცემა</button></div>
  ${table(['№','თანამშრომელი','გაიცა','ვინ','ისტორია',''],L.map(c=>`<tr><td class="num">${esc(c.no)}</td><td>${esc(empName(empOf(c.empId))||c.data.name)}</td><td class="num small">${(fmt(tbDay(c.at))+' · '+hhmm(c.at))}</td><td>${esc(c.byName||'')}</td><td class="small">${(c.log||[]).map(l=>`${esc(l.a)} ${l.at.slice(5,16).replace('T',' ')}`).join(' · ')}</td><td><button class="btn sm" onclick="certView('${c.id}')">ნახვა</button></td></tr>`))}</div>`}
async function coSave(){const s=settings();await dbSet('settings','main',{...s,legalName:val('co1').trim(),companyId:val('co2').trim(),companyAddr:val('co3').trim(),companyEmail:val('coEmail').trim(),companyPhone:val('coPhone').trim(),companyWhatsApp:val('coWhatsApp').trim(),signerName:val('co4').trim(),signerPos:val('co5').trim(),useStamp:val('co6')==='1'});await audit('settings.company','დამსაქმებლის რეკვიზიტები');toast('შენახულია')}
async function posDuty(id,v){const p=col.positions.find(x=>x.id===id);if(!p)return;await dbSet('positions',id,{...p,duties:v.trim()});await audit('position.duties',p.name)}
V3MAP.certs=()=>certAdminView();V3MAP.insp=()=>inspView();V3TAB_IC.certs=DOC_IC;V3TAB_IC.insp=I('<path d="M12 3l8 4v5c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V7z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>');
{const _s=V3SUB.settings;V3SUB.settings=()=>[..._s(),['certs','ცნობები',isAdmin],['insp','შრომის ინსპექცია',canInsp]]}

/* ===================== V3.90: lateness — mandatory reason at start, manager decides excused / unexcused ===================== */
const lateGrace=()=>{const v=settings().lateGrace;return v!=null?+v:5};
function checkInPlan(at=Date.now()){
  return HRWorktime.shiftForPunch(at,day=>todayShift(S.emp.id,day));
}
function lateDraftText(day){
  const draft=S._lateDraft;
  return draft&&draft.employee===S.emp.id&&draft.day===day?draft.text:'';
}
function rememberLateReason(input){
  S._lateDraft={employee:S.emp.id,day:input.dataset.day,text:input.value};
  input.setCustomValidity('');
}
function lateReasonField(plan){
  if(!HRWorktime.needsLateReason(plan,lateGrace()))return '';
  return `<div class="late-box"><label class="sw-l" for="lrs">დაგვიანების მიზეზი <b class="req">*</b></label><p class="small muted">დაგვიანება · ${plan.minutesLate} წთ. მიზეზს მენეჯერი ნახავს.</p><textarea id="lrs" data-day="${plan.day}" class="xt-ta" rows="2" required minlength="5" oninput="rememberLateReason(this)">${esc(lateDraftText(plan.day))}</textarea></div>`;
}
async function confirmShiftPunch(afterExtra=false){
  if(!S.me||!S.emp||S.viewAs||S.readOnly)return;
  const actor=S.me.id,employee=S.emp.id,workspace=S.workspace;
  const at=Date.now(),plan=checkInPlan(at);
  const input=document.getElementById('lrs');
  const reason=input?.dataset.day===plan.day?input.value.trim():'';
  if(HRWorktime.needsLateReason(plan,lateGrace())&&!HRWorktime.validLateReason(reason)){
    if(!input||input.dataset.day!==plan.day){if(afterExtra)shiftStart();else checkIn();return;}
    input.setCustomValidity('მიუთითე დაგვიანების მიზეზი, მინიმუმ 5 სიმბოლო.');
    input.focus();input.reportValidity();return;
  }
  closeModal();
  try{
    if(afterExtra)await shiftAfterExtra();
    if(S.me?.id!==actor||S.emp?.id!==employee||S.workspace!==workspace||S.viewAs||S.readOnly||attOpen())return;
    S._startKind='shift';
    await window._ciReal({at,reason});
  }catch{
    if(S.me?.id!==actor||S.emp?.id!==employee||S.workspace!==workspace||S.viewAs||S.readOnly)return;
    S._wdLock=0;
    if(afterExtra&&attOpen()&&isExtra(attOpen()))shiftStart();else if(!attOpen())checkIn();
    toast('სამუშაოს დაწყება ვერ შეინახა. სცადე ხელახლა.');
  }
}
async function notifyLateStart(employee,row){
  const recipients=employee.managerId?[employee.managerId]:[settings().directorId,...col.users.filter(u=>u.role==='admin'&&u.active!==false).map(u=>u.employeeId)];
  const text=`${empName(employee)} · დაგვიანება ${row.lateMin} წთ (${fmt(row.date)}, ${hhmm(row.in)}). მიზეზი: ${row.comment}`;
  for(const id of new Set(recipients.filter(Boolean)))await notifyM(id,text,'warn',{lateId:row.id});
  await audit('late.reason',`${empName(employee)} ${row.date} · ${row.lateMin} წთ`);
}
/* manager: lateness decisions in "მოთხოვნები" */
function lateQueue(){return col.attendance.filter(a=>a.employeeId!==S.emp.id&&(a.comment||'').trim()&&a.excused!==true&&a.excused!==false&&lateMin(a)>lateGrace()&&(isAdmin()||subordinateOf(empOf(a.employeeId)||{}))).sort((x,y)=>y.date.localeCompare(x.date))}
{const _iv=inboxView;inboxView=function(){const h=_iv();if(!isMgr())return h;const Q=lateQueue();if(!Q.length)return h;
  const box=`<div class="late-q"><h3>⏰ დაგვიანებები — შეაფასე (${Q.length})</h3>${Q.map(a=>{const e=empOf(a.employeeId)||{};return `<article class="rq-c late-c"><div class="rq-h"><span class="rq-ic" style="background:#FFF4E5">⏰</span><strong>დაგვიანება · ${lateMin(a)} წთ</strong><span class="rq-st warn">განსახილველი</span></div><div class="rq-r">${RQ_IC.user}<b>${esc(empName(e))}</b></div><div class="rq-r">${RQ_IC.bld}<span>${esc(unitName(e.unitId))}</span></div><div class="rq-s"><div>${RQ_IC.cal}<span>${fmt(a.date)}</span></div><div>${RQ_IC.clock}<span class="num">მოვიდა ${hhmm(a.in)}</span></div></div><div class="rq-r rq-why">${RQ_IC.doc}<span>${esc(a.comment)}</span></div><div class="rq-a"><button class="btn rq-ok" onclick="lateDecide('${a.id}',true)">${RQ_IC.chk}<span>საპატიო</span></button><button class="btn rq-no" onclick="lateDecide('${a.id}',false)">${RQ_IC.x}<span>არასაპატიო</span></button></div></article>`}).join('')}</div>`;
  return h.replace('<div class="rq-list">',box+'<div class="rq-list">')}}
{const _ld=lateDecide;lateDecide=async function(id,ok){const a=byId('attendance',id);if(!a||!isMgr()||a.employeeId===S.emp.id)return;await _ld(id,ok);const b=byId('attendance',id);await dbSet('attendance',id,{...b,excusedAt:new Date().toISOString()});toast(ok?'საპატიო ✓':'არასაპატიო')}}
{const _o=openNotif;openNotif=async function(id){const n=byId('notifications',id);if(n&&n.lateId){if(!n.read)await dbSet('notifications',id,{...n,read:true});go(isMgr()?'inbox':'home');return}return _o(id)}}
if(typeof ngOpen==='function'){const _ng=ngOpen;ngOpen=async function(k){const n=k[0]==='n'&&byId('notifications',k.slice(2));if(n&&n.lateId){ngRead(k);go(isMgr()?'inbox':'home');return}return _ng(k)}}
/* badge: pending lateness counts for managers */
{const _n=V3NAV;V3NAV=function(p,u){return _n(isMgr()?p+lateQueue().length:p,u)}}

/* ===================== V3.91: break allowance reminder (company goodwill) + overrun control ===================== */
const fmtMin=m=>{m=Math.max(0,Math.round(m));const h=Math.floor(m/60),r=m%60;return h?`${h} სთ${r?' '+r+' წთ':''}`:`${r} წთ`};
function brAllow(a){const sc=a&&todayShift(a.employeeId,a.date);return sc?(+sc.breakMin||0):0}
function brUsed(a){return (a&&a.breaks||[]).reduce((n,b)=>n+((b.to?new Date(b.to):new Date())-new Date(b.from))/60000,0)}
function brSpan(a){const sc=a&&todayShift(a.employeeId,a.date);if(!sc||!sc.start)return 0;const sp=shSpan(a.date,a.scheduleId||shiftAt(a.employeeId,a.date).scheduleId);return sp?(sp[1]-sp[0])/60000:0}
let BR_NOTE=(allow,span)=>`<div class="br-note">🤝 შენი ${span?fmtMin(span)+'-იანი ':''}ცვლის შესვენება — <b>${fmtMin(allow)}</b>. ეს კომპანიის <b>კეთილი ნებაა</b>: გრაფიკი ამ შესვენებაზეა მორგებული, ამიტომ ნამუშევარი დრო ნაკლებია, დასვენება — მეტი. დაწესებულ დროზე მეტი შესვენების უფლება არ გაქვს — გადაჭარბება ფიქსირდება და მენეჯერს ეცნობება.</div>`;
{const _bs=brStart;brStart=function(){_bs();const a=attOpen();const allow=brAllow(a);if(!allow||!S.modal)return;const used=brUsed(a);const left=allow-used;
  S.modal=S.modal.replace('<div class="ci-b">',`${BR_NOTE(allow,brSpan(a))}<div class="br-left ${left<=0?'bad':''}">${left>0?`დარჩენილი შესვენება: <b>${fmtMin(left)}</b>${used>1?` (გამოყენებულია ${fmtMin(used)})`:''}`:`შესვენების დრო უკვე ამოწურულია (${fmtMin(used)} / ${fmtMin(allow)})`}</div><div class="ci-b">`);render()}}
/* live status on the work card */
{const _w=wdControls;wdControls=function(){const h=_w();const a=attOpen();const allow=brAllow(a);if(!a||!allow)return h;const used=brUsed(a),left=allow-used,on=brOpen(a);
  return `<div class="br-st ${left<=-1?'bad':on?'on':''}">${on?'☕ შესვენებაზე · ':''}${left>-1?`შესვენება: დარჩა <b class="num">${fmtMin(left)}</b> / ${fmtMin(allow)}`:`⚠ შესვენებას გადააჭარბე <b class="num">${fmtMin(-left)}</b>-ით — დაბრუნდი სამუშაოზე`}</div>`+h}}
/* overrun: tell the employee (once) and the manager (once per shift) */
async function brCheck(){if(globalThis.HROwner?.historicalDay(todayISO(),col.attendance))return;const a=attOpen();if(!a||!brOpen(a))return;const allow=brAllow(a);if(!allow)return;const over=brUsed(a)-allow;
  if(allow>60&&brUsed(a)>=60&&over<0&&!a.br60){const msg=`☕ უკვე დაისვენე 1 საათი. დარჩენილი ${fmtMin(allow-60)} — კომპანიის კეთილი ნებით დამატებული დასვენებაა (სულ ${fmtMin(allow)}). დაწესებულ დროზე მეტი შესვენება არ შეიძლება.`;
    await dbSet('attendance',a.id,{...a,br60:new Date().toISOString()});await notify(S.emp.id,msg,'info');toast('☕ 1 საათი უკვე დაისვენე — დარჩა '+fmtMin(allow-60));try{simSms('CHIDO HR — '+msg,S.emp.phone)}catch(e){};return}
  if(over>=1&&!a.brWarned){await dbSet('attendance',a.id,{...a,brWarned:new Date().toISOString()});toast('⚠ შესვენების დრო ამოიწურა — დაბრუნდი სამუშაოზე');try{simSms(`CHIDO HR — შესვენების დრო (${fmtMin(allow)}) ამოიწურა. დაბრუნდი სამუშაოზე.`,S.emp.phone)}catch(e){}}
  if(over>=5&&!a.brMgr){const f=byId('attendance',a.id)||a;await dbSet('attendance',a.id,{...f,brMgr:new Date().toISOString()});const mg=S.emp.managerId;const tos=mg?[mg]:col.users.filter(u=>u.role==='admin').map(u=>u.employeeId);
    for(const to of tos)await notifyM(to,`☕ ${empName(S.emp)} შესვენებას აჭარბებს: ${fmtMin(brUsed(f))} / ${fmtMin(allow)} (${fmt(f.date)})`,'warn');await audit('att.break.over',`${empName(S.emp)} ${f.date} +${Math.round(over)} წთ`)}}
setInterval(()=>{if(S.me&&S.emp)brCheck().catch(()=>{});if(S.me&&S.view==='home'&&attOpen()&&brOpen(attOpen())){const el=document.querySelector('.br-st');if(el){const a=attOpen(),allow=brAllow(a),left=allow-brUsed(a);el.className='br-st '+(left<=-1?'bad':'on');el.innerHTML=`☕ შესვენებაზე · ${left>-1?`შესვენება: დარჩა <b class="num">${fmtMin(left)}</b> / ${fmtMin(allow)}`:`⚠ შესვენებას გადააჭარბე <b class="num">${fmtMin(-left)}</b>-ით — დაბრუნდი სამუშაოზე`}`}}},30000);
/* on return: record the overrun */
{const _be=window._brEnd;window._brEnd=async function(){const a0=attOpen();await _be();const a=a0&&byId('attendance',a0.id);if(!a)return;const allow=brAllow(a);if(!allow)return;const over=Math.round(brUsed(a)-allow);if(over>0){await dbSet('attendance',a.id,{...a,brOverMin:over});toast(`შესვენებას გადააჭარბე ${fmtMin(over)}-ით — ჩაიწერა`)}}}

/* ===================== V3.93: break policy — midday break max 1 h, or work straight through and leave the whole break earlier ===================== */
const BR_MID=60;
const brFull=a=>{const sc=a&&todayShift(a.employeeId,a.date);return sc?(+sc.breakMin||0):0};
brAllow=function(a){const f=brFull(a);return f?Math.min(f,BR_MID):0};
function shEnd(a){const sc=todayShift(a.employeeId,a.date);if(!sc||!sc.end)return null;let e=new Date(a.date+'T'+sc.end+':00+04:00');if(sc.end<=sc.start)e=new Date(e.getTime()+864e5);return e}
const hmD=d=>d.toTimeString().slice(0,5);
function contEnd(a){const e=shEnd(a),f=brFull(a);return e&&f?new Date(e.getTime()-f*6e4):null}
const noBreak=a=>brUsed(a)<1;
BR_NOTE=function(allow,span){const a=attOpen();const f=brFull(a);const ce=a&&contEnd(a);return `<div class="br-note">🤝 შუადღის შესვენება — <b>${fmtMin(allow)}</b>.${f>allow&&ce?` თუ შესვენებას <b>არ გამოიყენებ</b> და გადაბმულად იმუშავებ, შეგიძლია წახვიდე <b>${fmtMin(f)}-ით ადრე — ${hmD(ce)}-ზე</b>.`:''} ეს კომპანიის <b>კეთილი ნებაა</b>: გრაფიკი ამაზეა მორგებული, ამიტომ ნამუშევარი დრო ნაკლებია, დასვენება — მეტი. დაწესებულ დროზე მეტი შესვენების უფლება არ გაქვს — გადაჭარბება ფიქსირდება და მენეჯერს ეცნობება.</div>`};
{const _w=wdControls;wdControls=function(){let h=_w();const a=attOpen();if(!a||brOpen(a))return h;const f=brFull(a),ce=contEnd(a);if(!ce||!noBreak(a)||f<=0)return h;
  const ok=Date.now()>=ce.getTime();return h.replace(/<div class="br-st[^"]*">[\s\S]*?<\/div>/,`<div class="br-st ${ok?'ok':''}">${ok?`✓ გადაბმულად იმუშავე — შეგიძლია წახვიდე (კეთილი ნება)`:`გადაბმულად მუშაობ — შეგიძლია წახვიდე <b class="num">${hmD(ce)}</b>-ზე · ან შუადღეს ${fmtMin(brAllow(a))} შესვენება`}</div>`)}}
{const _co=checkOut;checkOut=function(){_co();const a=attOpen();if(!a||!S.modal||!S.modal.includes('დავასრულო სამუშაო?'))return;const f=brFull(a),ce=contEnd(a),e=shEnd(a);if(!ce||!e||Date.now()>=e.getTime())return;
  let m=S.modal.replace(/<p class="small" style="color:var\(--warn\)">[\s\S]*?<\/p>/,'').replace(/<div class="ci-tip">[\s\S]*?<\/div><\/div>/,'').replace(/<button class="btn ci-brk"[^>]*>[\s\S]*?<\/button>/,'');
  if(noBreak(a)&&Date.now()>=ce.getTime()){S._contOk=true;m=m.replace('<div class="ci-b">',`<div class="ci-tip ok"><span>✓</span><div><strong>გადაბმულად იმუშავე — შეგიძლია წახვიდე.</strong><br>შესვენება (${fmtMin(f)}) არ გამოგიყენებია, ამიტომ ${hmD(ce)}-დან წასვლა ადრე წასვლად არ ჩაითვლება — ეს კომპანიის კეთილი ნებაა.</div></div><div class="ci-b">`)}
  else{S._contOk=false;const lm=Math.round(((noBreak(a)?ce:e)-Date.now())/6e4);m=m.replace('<div class="ci-b">',`<div class="ci-tip"><span>⚠</span><div><strong>ეს ადრე წასვლაა — ${fmtMin(lm)}.</strong><br>${noBreak(a)?`გადაბმულად მუშაობისას წასვლა შეგიძლია ${hmD(ce)}-ზე.`:`შესვენება უკვე გამოიყენე, ამიტომ ცვლა მთავრდება ${hmD(e)}-ზე.`} ადრე წასვლა ნაკლებ საათად ჩაითვლება.</div></div><div class="ci-b">`)}
  S.modal=m;render()}}
{const _f=wdFinish;wdFinish=async function(){const a=attOpen();const ok=S._contOk&&a&&noBreak(a)&&contEnd(a)&&Date.now()>=contEnd(a).getTime();S._contOk=false;await _f();if(ok){const b=byId('attendance',a.id);if(b)await dbSet('attendance',a.id,{...b,contOk:true,note:((b.note||'')+` · გადაბმულად იმუშავა, შესვენების (${fmtMin(brFull(a))}) ნაცვლად ადრე წავიდა — კომპანიის კეთილი ნება`).replace(/^ · /,'')})}}}

/* ===================== V3.94: SMS login code temporarily OFF (OTP_ON=false → sign in with ID number + password only) ===================== */
const OTP_ON=false;
{const _d=doLogin;doLogin=function(...r){if(!OTP_ON&&!(typeof srvOn==='function'&&srvOn())){S._otpPass=true;const x=_d(...r);S._otpPass=false;return Promise.resolve(x).then(()=>{if(S.me&&S.remember)accRemember(S.me)})}return _d(...r)}}
{const _g=otpRestoreGate;otpRestoreGate=function(){if(!OTP_ON)return;return _g()}}

/* ===================== V3.95: "კონტროლი" — who works / rests / is absent / on leave, at a glance ===================== */
ICONS.board=I('<path d="M12 3.2 5.2 5.9v5.4c0 4.3 2.9 7.3 6.8 8.3 3.9-1 6.8-4 6.8-8.3V5.9z"/><path class="g" d="M9 12l2 2 4-4.2"/>');
PH.board=['board','ვინ მუშაობს, ისვენებს, აცდენს ან შვებულებაშია'];SEC_COL.board=['#0EA5A0','#2F7DF6'];
const BG=[['work','მუშაობს','#16A34A','#DCFCE7','▶'],['brk','შესვენებაზე','#D97706','#FEF3C7','☕'],['extra','დამატებითი / ზეგანაკვ.','#7C3AED','#EDE9FE','＋'],['late','აგვიანებს','#DC2626','#FEE2E2','⏰'],['absent','გაცდენა','#991B1B','#FECACA','✕'],['wait','ცვლა მოგვიანებით','#2563EB','#DBEAFE','⏳'],['done','დაასრულა','#475569','#E2E8F0','✓'],['rest','ისვენებს','#0D9488','#CCFBF1','☾'],['leave','შვებულებაში','#DB2777','#FCE7F3','🌴'],['sick','ბიულეტენი','#E11D48','#FFE4E6','🩺'],['trip','მივლინება','#4F46E5','#E0E7FF','✈'],['decret','დეკრეტი','#9333EA','#F3E8FF','👶']];
function bdPresence(e,d){
  const today=d===todayISO(),previous=addDays(d,-1);
  const records=col.attendance.filter(a=>a.employeeId===e.id&&a.in&&(a.date===d||today&&a.date===previous&&!a.out))
    .sort((a,b)=>Date.parse(b.in)-Date.parse(a.in));
  const open=records.find(a=>!a.out),last=open||records[0],shiftDate=open?open.date:d;
  const sh=shiftAt(e.id,shiftDate);
  return {open,last,sh,unit:last?.unitId||sh?.unitId||e.unitId};
}
function bdStatus(e,d,presence=bdPresence(e,d)){
  const td=todayISO(),now=new Date(),{open,last,sh}=presence;
  const lv=col.applications.find(a=>a.employeeId===e.id&&a.status==='approved'&&APP_TYPES[a.type]&&!APP_TYPES[a.type].hours&&a.from<=d&&(a.to||a.from)>=d);
  if(!last&&(e.status==='decret'||lv?.type==='decret'))return {g:'decret',t:lv?fmt(lv.from)+' – '+fmt(lv.to):'დეკრეტული შვებულება'};
  if(!last&&lv){
    const g=({sick:'sick',trip:'trip',absence:'absent',alt:'rest'})[lv.type]||'leave';
    return {g,t:APP_TYPES[lv.type].l+' · '+fmt(lv.from)+(lv.to&&lv.to!==lv.from?' – '+fmt(lv.to):'')};
  }
  const sc=sh&&byId('schedules',sh.scheduleId),st=sc?.start?sc.start+'–'+sc.end:'';
  const worked=a=>{const m=Math.max(0,Math.round(((a.out?new Date(a.out):now)-new Date(a.in))/6e4-brUsed(a)));return `${Math.floor(m/60)}:${String(Math.round(m%60)).padStart(2,'0')}`};
  if(open){const lm=lateMin(open);const li=lm>lateGrace()?lm:0;const base=`${st?st+' · ':''}მოვიდა ${hhmm(open.in)}${lm>lateGrace()?` · <b class="bd-red">${lm} წთ დაგვიანება</b>`:''} · ნამუშ. ${worked(open)}`;
    if(brOpen(open)){const b=(open.breaks||[]).find(x=>!x.to);const al=brAllow(open);const u=Math.round(brUsed(open));return {g:'brk',li,t:`${hhmm(b.from)}-დან · ${al?`${u} / ${al} წთ`:u+' წთ'}${al&&u>al?` · <b class="bd-red">გადააჭარბა ${u-al} წთ</b>`:''}`,s:base}}
    if(open.kind==='extra'||!sh)return {g:'extra',li,t:base};return {g:'work',li,t:base}}
  if(sh&&sc?.start&&sc.end){const S0=new Date(d+'T'+sc.start+':00+04:00');let E0=new Date(d+'T'+sc.end+':00+04:00');if(sc&&sc.end<=sc.start)E0=new Date(E0.getTime()+864e5);
    if(last&&last.out)return {g:'done',t:`${st} · ${hhmm(last.in)}–${hhmm(last.out)} · ნამუშ. ${worked(last)}${last.contOk?' · გადაბმულად':''}`};
    if(d>td||(d===td&&now<S0))return {g:'wait',t:`ცვლა ${st}${d===td?` · ${Math.max(0,Math.round((S0-now)/6e4))} წთ-ში`:''}`};
    if(now>E0)return {g:'absent',t:`ცვლა ${st} · არ გამოცხადებულა`};
    if(now-S0<lateGrace()*60000)return {g:'wait',t:'ცვლის დასაწყისი · '+st};
    return {g:'late',t:`ცვლა ${st} · ჯერ არ მოსულა · ${Math.round((now-S0)/6e4)} წთ`}}
  if(last&&last.out)return {g:'done',t:`${hhmm(last.in)}–${hhmm(last.out)} · ნამუშ. ${worked(last)} (გრაფიკის გარეშე)`};
  return {g:'rest',t:'დასვენების დღე'}}
/* Control board navigation and refresh */
{const _n=V3NAV;V3NAV=function(p,u){const n=_n(p,u);if(isMgr()){const i=n.findIndex(x=>x[0]==='home');n.splice(i+1,0,['board','კონტროლი'])}return n}}
/* Data changes render through the store. Clock ticks update the active time-dependent view. */
let lastPageScroll=-Infinity,refreshAfterScroll;
document.addEventListener('scroll',()=>{lastPageScroll=performance.now()},{capture:true,passive:true});
function refreshTimedPage(){
  clearTimeout(refreshAfterScroll);
  if(!S.me||!S.ready||S.modal||document.hidden||document.documentElement.hasAttribute('data-hr-resuming'))return;
  if(/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName))return;
  if(S.view==='staffRatings'){globalThis.staffRatings?.refreshTime();return}
  if(S.view==='home'&&S.workspace==='admin'&&canManage()){refreshManagementHome();return}
  if(S.view==='staffRatingChanges')return;
  const schedule=S.view==='work'&&['schedules','monthgrid','wtpl','calendar'].includes(S.tab.work||'schedules');
  if((schedule||S.view==='profile')&&document.querySelector('.main')?.dataset.day===todayISO())return;
  if(performance.now()-lastPageScroll<400){
    const view=S.view,workspace=S.workspace;
    refreshAfterScroll=setTimeout(()=>{if(S.view===view&&S.workspace===workspace)refreshTimedPage()},450);
    return;
  }
  render();
}
setInterval(refreshTimedPage,30000);
const BGM=Object.fromEntries(BG.map(g=>[g[0],g]));
const bdAway=g=>/leave|sick|trip|decret/.test(g);
/* 2026-12-13: კონტროლი — ზემოთ ჯერ „აგვიანებს“, მერე „დაგვიანებით მოვიდა“ (მუშაობს/შესვენებაზე, მაგრამ დაგვიანებით მოსული), მერე დანარჩენი */
const bdLateIn=r=>Boolean(r.li)&&(r.g==='work'||r.g==='brk'||r.g==='extra');
const BD_SECS=[BG.find(g=>g[0]==='late'),['lateIn','დაგვიანებით მოვიდა','#B45309','#FEF3C7','⏱'],...BG.filter(g=>g[0]!=='late')];
const bdOrd=r=>r.g==='late'?0:bdLateIn(r)?1:2+BG.findIndex(g=>g[0]===r.g);
/* 2026-12-13: მოსვლის ადგილი (მხოლოდ ადმინისთვის): ფილიალში / გარეთ, მეტრები, GPS-ის სიზუსტე, რუკა */
function gmLocTag(a,inButton){
  if(!a||!a.in||!isAdmin())return '';
  const m=a.inDist!=null?a.inDist:((String(a.note||'').match(/ობიექტამდე (\d+) მ/)||[])[1]??null);
  const dm=m!=null?' · '+m+' მ':'',acc=a.accuracy!=null&&a.accuracy!==''?' (±'+Math.round(a.accuracy)+' მ)':'';
  const k=a.inOffice===true?'in':a.inOffice===false?'out':'na';
  const t=k==='in'?'ფილიალში'+dm:k==='out'?'ფილიალს გარეთ'+dm:(a.inLat!=null?'რადიუსი ვერ დადასტურდა'+dm:'GPS მიუწვდომელია');
  const u=a.inLat!=null?gmap(a.inLat,a.inLng):'';
  const map=!u?'':inButton?`<span class="gm-loc-map" onclick="event.stopPropagation();window.open('${u}','_blank','noopener')">რუკა</span>`:`<a class="gm-loc-map" target="_blank" rel="noopener" href="${u}">რუკა</a>`;
  return `<span class="gm-loc ${k}">📍 ${t}${k==='in'?'':acc}</span>${map}`;
}
window.gmLocTag=gmLocTag;
/* 2026-12-13: ტელეფონი კონტროლის ბარათზე, პირდაპირ დასარეკად (მხოლოდ ადმინისთვის) */
function gmTelTag(e){
  if(!e||!isAdmin())return '';
  const raw=String(e.phone||'').trim();if(!raw)return '';
  const tel=typeof tbTelHref==='function'?tbTelHref(raw):raw.replace(/[^\d+]/g,'');if(!tel)return '';
  // დაფარულია: პირველი დაჭერა აჩენს ნომერს, მეორე რეკავს
  return `<span class="gm-tel" data-num="${esc(raw)}" onclick="event.stopPropagation();if(this.dataset.shown){location.href='tel:${tel}'}else{this.dataset.shown='1';this.textContent='📞 '+this.dataset.num+' · დარეკვა'}">📞 ნომრის ნახვა</span>`;
}
try{if(!document.getElementById('gm-loc-css'))document.head.insertAdjacentHTML('beforeend','<style id="gm-loc-css">.gm-loc{font-weight:700;font-size:.92em}.gm-loc.in{color:#15803D}.gm-loc.out{color:#B91C1C}.gm-loc.na{color:#92400E}.gm-tel{display:inline-block;margin-top:2px;padding:4px 10px;border-radius:10px;background:#EFF6FF;color:#1D4ED8;font-weight:800;font-size:.95em;cursor:pointer}.gm-loc-map{margin-left:8px;font-weight:700;font-size:.92em;color:#2563EB;text-decoration:underline;cursor:pointer}</style>')}catch(_){}
function bdRows(scope,date){
  return scope.map(e=>{
    const presence=bdPresence(e,date);
    return {e,unit:presence.unit,att:presence.open||presence.last,counted:Boolean(presence.last||presence.sh),...bdStatus(e,date,presence)};
  });
}
function countsForDay(row){return row.counted&&!bdAway(row.g)&&row.g!=='rest'}
function bdDayCount(rows,u){return rows.filter(r=>r.unit===u&&countsForDay(r)).length}
function boardView(){if(!isMgr())return '<div class="card empty">მხოლოდ მენეჯერისა და ადმინისთვის</div>';const d=S._bdD||todayISO();const td=todayISO();const q=(S._bdQ||'').toLowerCase().trim();const M=S._bdM||'status';
  const all=(isAdmin()?col.employees.filter(e=>['active','decret'].includes(e.status)):myTeam());
  const rowsAll=bdRows(all,d);const rows=rowsAll.filter(r=>!S._bdU||r.unit===S._bdU);
  const units=[...new Set(rowsAll.map(r=>r.unit))];const u3=units.filter(u=>bdDayCount(rowsAll,u)>=3);const u3set=new Set(u3);
  const cnt=Object.fromEntries(BG.map(g=>[g[0],rows.filter(r=>r.g===g[0]).length]));
  const G=S._bdG;const vis=rows.filter(r=>(!G||(G==='u3'?u3set.has(r.unit):r.g===G))&&(!q||(empName(r.e)+' '+unitName(r.unit)+' '+posName(r.e.positionId)).toLowerCase().includes(q)));
  const onShift=cnt.work+cnt.brk+cnt.extra,planned=onShift+cnt.late+cnt.absent+cnt.wait+cnt.done;
  const card=r=>{const g=BGM[r.g];return `<button class="bd-c" style="--c:${g[2]};--bg:${g[3]}" onclick="go('employee','${r.e.id}')"><span class="bd-av">${esc((r.e.firstName||'?')[0]+(r.e.lastName||'')[0])}</span><span class="bd-tx"><b>${esc(empName(r.e))}</b><small class="muted">${M==='obj'?`<span class="bd-chip">${g[4]} ${g[1]}</span> · `:esc(unitName(r.unit))+' · '}${esc(posName(r.e.positionId))}</small><span class="bd-st">${r.t}</span>${r.s?`<span class="bd-st muted">${r.s}</span>`:''}${r.att&&isAdmin()?`<span class="bd-st">${gmLocTag(r.att,true)}</span>`:''}${isAdmin()&&r.e.phone?`<span class="bd-st">${gmTelTag(r.e)}</span>`:''}</span></button>`};

  /* body */
  let body='';
  if(M==='obj'||G==='u3'){const us=[...new Set(vis.map(r=>r.unit))].sort((a,b)=>(u3set.has(b)-u3set.has(a))||unitName(a).localeCompare(unitName(b)));
    body=us.map(u=>{const L=vis.filter(r=>r.unit===u).sort((a,b)=>bdOrd(a)-bdOrd(b)||empName(a.e).localeCompare(empName(b.e)));const n=bdDayCount(rowsAll,u);
      const mix=BG.map(g=>{const k=L.filter(r=>r.g===g[0]).length;return k?`<span class="bd-q" style="--c:${g[2]};--bg:${g[3]}">${g[4]} ${k} ${g[1]}</span>`:''}).join('');
      return `<section class="bd-sec bd-obj ${u3set.has(u)?'u3':''}"><h2><span class="bd-dot">🏬</span>${esc(unitName(u))}<span class="bd-n">${L.length}</span>${n>=3?`<span class="bd-3">⚠ ${n} კადრი ცვლაში ${d===td?'დღეს':fmt(d)}</span>`:`<span class="bd-n2">${n} ცვლაში</span>`}</h2><div class="bd-qs">${mix}</div><div class="bd-grid">${L.map(card).join('')}</div></section>`}).join('')}
  else body=BD_SECS.map(([k,l,c,bg,ic])=>{const L=vis.filter(r=>k==='lateIn'?bdLateIn(r):r.g===k&&!bdLateIn(r)).sort((a,b)=>unitName(a.unit).localeCompare(unitName(b.unit))||empName(a.e).localeCompare(empName(b.e)));if(!L.length)return '';return `<section class="bd-sec" style="--c:${c};--bg:${bg}"><h2><span class="bd-dot">${ic}</span>${l}<span class="bd-n">${L.length}</span></h2><div class="bd-grid">${L.map(card).join('')}</div></section>`}).join('');
  const uOpts=units.map(id=>[id,unitName(id)]).sort((a,b)=>a[1].localeCompare(b[1]));
  return `<div class="page-head"><h1>კონტროლი</h1><div class="bd-dt"><button class="btn sm" onclick="S._bdD=addDays('${d}',-1);render()" aria-label="წინა დღე">‹</button><input type="date" class="sx-in" value="${d}" onchange="S._bdD=this.value;render()"><button class="btn sm" onclick="S._bdD=addDays('${d}',1);render()" aria-label="შემდეგი დღე">›</button>${d!==td?`<button class="btn sm" onclick="S._bdD=null;render()">დღეს</button>`:''}</div></div>

  <div class="mgh mgh-board">
    <div class="mgh-bigs">${['work','brk','wait','rest'].map(k=>{const g=BGM[k];return `<button class="mgh-big ${G===k?'sel':''}" style="--mc:${g[2]};--mbg:${g[3]}" onclick="S._bdG=S._bdG==='${k}'?null:'${k}';render()" aria-pressed="${G===k}"><span class="mgh-bi">${g[4]}</span><span class="mgh-bn num">${cnt[k]||0}</span><span class="mgh-bl">${g[1]}</span></button>`}).join('')}</div>
    <div class="mgh-tiles">${['late','absent','done','extra','leave','sick','trip','decret'].map(k=>{const g=BGM[k];return `<button class="mgh-t ${cnt[k]?'has':''} ${G===k?'sel':''}" style="--mc:${g[2]}" onclick="S._bdG=S._bdG==='${k}'?null:'${k}';render()" aria-pressed="${G===k}"><span class="mgh-ti">${g[4]}</span><span class="mgh-tl">${g[1]}</span><b class="num mgh-tn">${cnt[k]||0}</b></button>`}).join('')}</div>
    <div class="mgh-foot"><button class="mgh-3 ${G==='u3'?'sel':''}" onclick="S._bdG=S._bdG==='u3'?null:'u3';render()" aria-pressed="${G==='u3'}"><span class="mgh-3i">🏢</span><span class="mgh-3l">3+ კადრი დღეში</span><b class="num">${u3.length} ობიექტი</b><span class="mgh-3a">›</span></button></div>
  </div>
  <div class="bd-f"><div class="bd-mode" role="radiogroup" aria-label="დალაგება"><button class="${M==='status'?'on':''}" role="radio" aria-checked="${M==='status'}" onclick="S._bdM='status';render()">სტატუსით</button><button class="${M==='obj'?'on':''}" role="radio" aria-checked="${M==='obj'}" onclick="S._bdM='obj';render()">ობიექტებით</button></div><select class="sx-in" onchange="S._bdU=this.value;render()"><option value="">ყველა ობიექტი</option>${uOpts.map(([id,n])=>`<option value="${id}" ${S._bdU===id?'selected':''}>${u3set.has(id)?'⚠ ':''}${esc(n)}</option>`).join('')}</select><input class="sx-in" id="bdq" placeholder="ძიება — სახელი, ობიექტი…" value="${esc(S._bdQ||'')}" oninput="S._bdQ=this.value;clearTimeout(S._bdT);S._bdT=setTimeout(()=>{render();const i=document.getElementById('bdq');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},250)">${G||S._bdU||S._bdQ?`<button class="btn sm" onclick="S._bdG=null;S._bdU='';S._bdQ='';render()">გასუფთავება</button>`:''}</div>
  ${body||'<div class="card empty">ამ ფილტრით არავინ არის</div>'}
  <p class="small muted">${d===td?'განახლდება ავტომატურად ყოველ 30 წამში. ':''}ბარათზე დაჭერით — თანამშრომლის გვერდი. ფერადი ღილაკით ირჩევ, ვინ გამოჩნდეს.</p>`};
EXTRA_VIEWS.board=boardView;

/* ===================== V4.00: official channel — announcements from the administration to everyone or selected people ===================== */
['news','newsr'].forEach(c=>{if(!COLS.includes(c)){COLS.push(c);col[c]=[]}});
ICONS.news=I('<path d="M4 10.2v3.6a1.3 1.3 0 0 0 1.3 1.3h1.5l5.4 3.7a.8 .8 0 0 0 1.3-.66V5.86a.8 .8 0 0 0-1.3-.66L6.8 8.9H5.3A1.3 1.3 0 0 0 4 10.2z"/><path class="g" d="M17 9.6a4 4 0 0 1 0 4.8M19.4 7.4a7.5 7.5 0 0 1 0 9.2"/>');
PH.news=['news','კომპანიის ოფიციალური ინფორმაცია'];SEC_COL.news=['#2563EB','#7C3AED'];
const NLV={info:['ინფორმაცია','#2563EB','#DBEAFE','ℹ'],imp:['მნიშვნელოვანი','#D97706','#FEF3C7','⚠'],urg:['სასწრაფო','#DC2626','#FEE2E2','🚨']};
const canPost=()=>isAdmin()||(settings().newsAccess||[]).includes(S.emp&&S.emp.id);
function nRecips(n){const A=activeEmps().concat(col.employees.filter(e=>e.status==='decret'));const a=n.aud||{t:'all'};
  if(a.t==='units')return A.filter(e=>(a.units||[]).includes(e.unitId));if(a.t==='emps')return A.filter(e=>(a.emps||[]).includes(e.id));if(a.t==='mgr')return A.filter(e=>{const u=col.users.find(x=>x.employeeId===e.id);return u&&['admin','manager'].includes(u.role)});return A}
const nFor=(n,eid)=>nRecips(n).some(e=>e.id===eid);
const nRead=(n,eid)=>col.newsr.find(r=>r.nid===n.id&&r.eid===eid);
function nMine(){return col.news.filter(n=>!n.deleted&&(n.by===S.emp.id||nFor(n,S.emp.id))).sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||b.at.localeCompare(a.at))}
const nUnread=()=>nMine().filter(n=>nFor(n,S.emp.id)&&!nRead(n,S.emp.id)).length;
function nAudTxt(n){const a=n.aud||{t:'all'};if(a.t==='units')return 'ობიექტები: '+(a.units||[]).map(unitName).join(', ');if(a.t==='emps')return `${(a.emps||[]).length} თანამშრომელი`;if(a.t==='mgr')return 'მენეჯერები';return 'ყველა თანამშრომელი'}
async function nMarkRead(ids){for(const id of ids){const n=byId('news',id);if(!n||!nFor(n,S.emp.id)||nRead(n,S.emp.id))continue;await dbSet('newsr',id+'_'+S.emp.id,{nid:id,eid:S.emp.id,readAt:new Date().toISOString()})}}
async function nAck(id){const n=byId('news',id);if(!n)return;const r=nRead(n,S.emp.id);const k=id+'_'+S.emp.id;await dbSet('newsr',k,{...(r||{nid:id,eid:S.emp.id,readAt:new Date().toISOString()}),ackAt:new Date().toISOString()});await audit('news.ack',n.title);toast('✓ დადასტურდა — გაეცანი')}
function newsView(){const L=nMine();const me=S.emp.id;setTimeout(()=>nMarkRead(L.filter(n=>nFor(n,me)&&!nRead(n,me)).map(n=>n.id)),800);
  const card=n=>{const lv=NLV[n.level]||NLV.info;const r=nRead(n,me);const mine=nFor(n,me);const R=canPost()?nRecips(n):[];const rd=R.filter(e=>nRead(n,e.id)).length,ak=R.filter(e=>(nRead(n,e.id)||{}).ackAt).length;
    return `<article class="card nw-c ${r?'':'new'}" style="--c:${lv[1]};--bg:${lv[2]}"><div class="nw-h"><span class="nw-lv">${lv[3]} ${lv[0]}</span>${n.pin?'<span class="nw-pin">📌 მიმაგრებული</span>':''}${mine&&!r?'<span class="nw-new">ახალი</span>':''}<span class="nw-dt num">${fmt(tbDay(n.at))} ${hhmm(n.at)}</span></div>
    <h2>${esc(n.title)}</h2><div class="nw-b">${esc(n.body).replace(/\n/g,'<br>')}</div>${n.link?`<a class="nw-l" href="${esc(n.link)}" target="_blank" rel="noopener">🔗 დანართი / ბმული</a>`:''}
    <div class="nw-f"><span class="small muted">${esc(n.byName||'ადმინისტრაცია')} · ${esc(nAudTxt(n))}</span>${mine&&n.ack?((r||{}).ackAt?`<span class="nw-ok">✓ გაეცანი ${fmt(r.ackAt.slice(0,10))}</span>`:`<button class="btn primary sm" onclick="nAck('${n.id}')">✓ გავეცანი</button>`):''}</div>
    ${canPost()?`<div class="nw-st"><button class="btn sm" onclick="nStats('${n.id}')">📊 წაიკითხა ${rd}/${R.length}${n.ack?` · დაადასტურა ${ak}/${R.length}`:''}</button><button class="btn sm" onclick="nPin('${n.id}')">${n.pin?'მოხსნა':'📌 მიმაგრება'}</button><button class="btn sm" onclick="nDel('${n.id}')">წაშლა</button></div>`:''}</article>`};
  return `<div class="page-head"><h1>ოფიციალური არხი</h1>${canPost()?`<button class="btn primary" onclick="S._nw=null;nCompose()">📢 ახალი განცხადება</button>`:''}</div>
  <p class="small muted" style="margin-top:-6px">აქ ქვეყნდება კომპანიის ოფიციალური ინფორმაცია. ის, რაც აქ წერია, არის ადმინისტრაციის ოფიციალური პოზიცია.</p>
  <div class="nw-list">${L.map(card).join('')||'<div class="card empty">ოფიციალური ინფორმაცია ჯერ არ გამოქვეყნებულა</div>'}</div>`}
function nCompose(){if(!canPost())return;const x=S._nw||(S._nw={title:'',body:'',level:'info',t:'all',units:[],emps:[],ack:false,sms:false,pin:false,link:'',q:''});
  const units=col.units.filter(u=>u.type!=='org').sort((a,b)=>a.name.localeCompare(b.name));const A=activeEmps().sort((a,b)=>empName(a).localeCompare(empName(b)));const q=(x.q||'').toLowerCase();
  const n=nRecips({aud:{t:x.t,units:x.units,emps:x.emps}}).length;
  openModal(`<div class="nw-m"><h2>📢 ოფიციალური განცხადება</h2>
  <label class="sw-l" for="nw1">სათაური <b class="req">*</b></label><input id="nw1" class="sx-in" value="${esc(x.title)}" oninput="S._nw.title=this.value" maxlength="120">
  <label class="sw-l" for="nw2">ტექსტი <b class="req">*</b></label><textarea id="nw2" class="xt-ta" rows="6" oninput="S._nw.body=this.value">${esc(x.body)}</textarea>
  <label class="sw-l" for="nw3">ბმული / დანართი (არასავალდებულო)</label><input id="nw3" class="sx-in" value="${esc(x.link)}" placeholder="https://…" oninput="S._nw.link=this.value">
  <div class="sw-l">მნიშვნელობა</div><div class="nw-seg">${Object.entries(NLV).map(([k,v])=>`<button type="button" class="${x.level===k?'on':''}" style="--c:${v[1]};--bg:${v[2]}" onclick="S._nw.level='${k}';nCompose()">${v[3]} ${v[0]}</button>`).join('')}</div>
  <div class="sw-l">ვის ეგზავნება</div><div class="nw-seg">${[['all','ყველას'],['units','ობიექტებს'],['emps','მონიშნულ თანამშრომლებს'],['mgr','მენეჯერებს']].map(([k,l])=>`<button type="button" class="${x.t===k?'on':''}" onclick="S._nw.t='${k}';nCompose()">${l}</button>`).join('')}</div>
  ${x.t==='units'?`<div class="nw-pick">${units.map(u=>`<label class="cx-o"><input type="checkbox" class="check" ${x.units.includes(u.id)?'checked':''} onchange="nTog('units','${u.id}',this.checked)"> ${esc(u.name)}</label>`).join('')}</div>`:''}
  ${x.t==='emps'?`<input class="sx-in" placeholder="ძიება…" value="${esc(x.q)}" oninput="S._nw.q=this.value;clearTimeout(S._nwT);S._nwT=setTimeout(()=>{nCompose();const i=document.querySelector('.nw-m input[placeholder=\\'ძიება…\\']');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},250)"><div class="nw-pick">${A.filter(e=>!q||(empName(e)+' '+unitName(e.unitId)).toLowerCase().includes(q)).map(e=>`<label class="cx-o"><input type="checkbox" class="check" ${x.emps.includes(e.id)?'checked':''} onchange="nTog('emps','${e.id}',this.checked)"> ${esc(empName(e))} <span class="small muted">· ${esc(unitName(e.unitId))}</span></label>`).join('')}</div>`:''}
  <div class="nw-rc">👥 მიიღებს: <b>${n}</b> თანამშრომელი</div>
  <label class="cx-o"><input type="checkbox" class="check" ${x.ack?'checked':''} onchange="S._nw.ack=this.checked"> მოითხოვე „გავეცანი“ დადასტურება</label>
  <label class="cx-o"><input type="checkbox" class="check" ${x.pin?'checked':''} onchange="S._nw.pin=this.checked"> 📌 მიმაგრება ზემოთ</label>
  <label class="cx-o"><input type="checkbox" class="check" ${x.sms?'checked':''} onchange="S._nw.sms=this.checked"> 💬 SMS შეტყობინებაც (${hrSimulatedWorkspace()?'მხოლოდ ჟურნალში':'პარამეტრების მიხედვით'})</label>
  <div class="ci-b"><button class="btn primary" onclick="nPost()">გამოქვეყნება</button><button class="btn" onclick="S._nw=null;closeModal()">გაუქმება</button></div></div>`)}
function nTog(f,id,on){const a=new Set(S._nw[f]);on?a.add(id):a.delete(id);S._nw[f]=[...a];const el=document.querySelector('.nw-rc b');if(el)el.textContent=nRecips({aud:{t:S._nw.t,units:S._nw.units,emps:S._nw.emps}}).length}
async function nPost(){const x=S._nw;if(!x||!canPost())return;if(x.title.trim().length<3){toast('ჩაწერე სათაური');return}if(x.body.trim().length<5){toast('ჩაწერე ტექსტი');return}
  const aud={t:x.t,units:x.t==='units'?x.units:[],emps:x.t==='emps'?x.emps:[]};const R=nRecips({aud});if(!R.length){toast('აირჩიე ვის ეგზავნება');return}
  const id=uid();const n={id,title:x.title.trim(),body:x.body.trim(),link:x.link.trim(),level:x.level,aud,ack:!!x.ack,pin:!!x.pin,at:new Date().toISOString(),by:S.emp.id,byName:empName(S.emp)};
  await dbSet('news',id,n);S._noSms=true;try{/* announcements live only in "ოფიციალური არხი" — no copy in personal notifications */}finally{S._noSms=false}
  if(x.sms)try{simSms(`CHIDO HR — ოფიციალური: ${n.title}. დეტალები პროგრამაში.`,`${R.length} ადრესატი`)}catch(e){}
  await audit('news.post',`${n.title} · ${nAudTxt(n)} · ${R.length}`);S._nw=null;closeModal();toast(`გამოქვეყნდა — ${R.length} ადრესატი`)}
function nStats(id){const n=byId('news',id);if(!n)return;const R=nRecips(n).sort((a,b)=>empName(a).localeCompare(empName(b)));const no=R.filter(e=>!nRead(n,e.id)),noAck=n.ack?R.filter(e=>nRead(n,e.id)&&!nRead(n,e.id).ackAt):[];
  const li=(L,f)=>L.map(e=>`<div class="nw-sr"><span>${esc(empName(e))} <span class="small muted">· ${esc(unitName(e.unitId))}</span></span><span class="small muted">${f(e)}</span></div>`).join('')||'<div class="small muted">—</div>';
  openModal(`<div class="nw-m"><h2>📊 ${esc(n.title)}</h2><p class="small muted">${esc(nAudTxt(n))} · ${R.length} ადრესატი</p>
  <h3>❌ არ წაუკითხავს (${no.length})</h3>${li(no,()=>'')}
  ${n.ack?`<h3>⏳ წაიკითხა, არ დაუდასტურებია (${noAck.length})</h3>${li(noAck,e=>fmt(nRead(n,e.id).readAt.slice(0,10)))}`:''}
  <h3>✓ ${n.ack?'დაადასტურა':'წაიკითხა'} (${R.filter(e=>n.ack?(nRead(n,e.id)||{}).ackAt:nRead(n,e.id)).length})</h3>${li(R.filter(e=>n.ack?(nRead(n,e.id)||{}).ackAt:nRead(n,e.id)),e=>{const r=nRead(n,e.id);const t=n.ack?r.ackAt:r.readAt;return (fmt(tbDay(t))+' · '+hhmm(t))})}
  <div class="ci-b">${no.length||noAck.length?`<button class="btn primary" onclick="nRemind('${id}')">🔔 შეხსენება (${no.length+noAck.length})</button>`:''}<button class="btn" onclick="closeModal()">დახურვა</button></div></div>`)}
async function nRemind(id){const n=byId('news',id);if(!n)return;const L=nRecips(n).filter(e=>!nRead(n,e.id)||(n.ack&&!nRead(n,e.id).ackAt));S._noSms=true;try{for(const e of L)await notify(e.id,`🔔 შეხსენება — ოფიციალური ინფორმაცია: ${n.title}`,'warn',{newsId:id})}finally{S._noSms=false}await audit('news.remind',`${n.title} · ${L.length}`);toast(`შეხსენება გაეგზავნა ${L.length}-ს`);closeModal()}
async function nPin(id){const n=byId('news',id);if(!n||!canPost())return;await dbSet('news',id,{...n,pin:!n.pin})}
function nDel(id){const n=byId('news',id);if(!n||!canPost())return;askYes('წავშალო განცხადება? წაიშლება ყველასთვის.',async()=>{await dbDel('news',id);for(const r of col.newsr.filter(x=>x.newsId===id||(x.id&&String(x.id).indexOf(id+'_')===0)))await dbDel('newsr',r.id);for(const nt of col.notifications.filter(x=>x.newsId===id))await dbDel('notifications',nt.id);await audit('news.delete',n.title)})}
EXTRA_VIEWS.news=newsView;
/* ოფიციალური არხი გაერთიანდა ჩატში — ცალკე მენიუ არ არის (ჩანს ჩატის თავში) */
{const _o=openNotif;openNotif=async function(id){const n=byId('notifications',id);if(n&&n.newsId){if(!n.read)await dbSet('notifications',id,{...n,read:true});go('news');return}return _o(id)}}
if(typeof ngOpen==='function'){const _ng=ngOpen;ngOpen=async function(k){const n=k[0]==='n'&&byId('notifications',k.slice(2));if(n&&n.newsId){ngRead(k);go('news');return}return _ng(k)}}
/* home: unread official info on top */
{const _h=homeView;homeView=function(){const h=_h();const L=nMine().filter(n=>nFor(n,S.emp.id)&&(!nRead(n,S.emp.id)||(n.ack&&!nRead(n,S.emp.id).ackAt)));if(!L.length)return h;
  const top=L.slice(0,3).map(n=>{const lv=NLV[n.level]||NLV.info;return `<div class="nw-hi" style="--c:${lv[1]};--bg:${lv[2]}"><span>${lv[3]}</span><b>${esc(n.title)}</b></div>`}).join('');
  const card=`<div class="card nw-home" role="button" tabindex="0" onclick="go('news')"><div class="bd-hh"><b>📢 ოფიციალური ინფორმაცია — ${L.length} ახალი</b><span class="small muted">გახსნა ›</span></div>${top}</div>`;
  const i=h.indexOf('</div>',h.indexOf('page-head'));return i>0?h.slice(0,i+6)+card+h.slice(i+6):card+h}}
/* admin: who may post */
{const _c=certAdminView;certAdminView=function(){let h=_c();if(!isAdmin())return h;return h+`<div class="card"><h2>📢 ოფიციალურ არხში გამოქვეყნების უფლება</h2><p class="small muted">ადმინს ყოველთვის აქვს. დამატებით:</p><div class="ins-acc">${activeEmps().filter(e=>e.id!==S.emp.id).sort((a,b)=>empName(a).localeCompare(empName(b))).map(e=>`<label class="cx-o"><input type="checkbox" class="check" ${(settings().newsAccess||[]).includes(e.id)?'checked':''} onchange="nAcc('${e.id}',this.checked)"> ${esc(empName(e))}</label>`).join('')}</div></div>`}}
V3MAP.certs=()=>certAdminView();
async function nAcc(id,on){const s=settings();const a=new Set(s.newsAccess||[]);on?a.add(id):a.delete(id);await dbSet('settings','main',{...s,newsAccess:[...a]})}

/* ===================== V4.01: stay signed in for 10 hours (until you press "გასვლა") ===================== */
const SESS_H=10;
function sessSet(u){
  try{
    const record=JSON.stringify({uid:u.id,exp:Date.now()+SESS_H*36e5});
    sessionStorage.removeItem('ghr-session-closed');
    if(S.remember){
      localStorage.setItem('ghr-sess',record);
      sessionStorage.removeItem('ghr-sess');
    }else{
      sessionStorage.setItem('ghr-sess',record);
      const persistent=JSON.parse(localStorage.getItem('ghr-sess')||'null');
      if(persistent?.uid===u.id)localStorage.removeItem('ghr-sess');
    }
    localStorage.removeItem('ghr-u');
  }catch(_){}
}
function sessGet(){
  try{if(sessionStorage.getItem('ghr-session-closed'))return null}catch(_){}
  for(const store of [sessionStorage,localStorage]){
    try{
      const raw=store.getItem('ghr-sess');
      if(!raw)continue;
      let rec=null;try{rec=JSON.parse(raw)}catch(_){}
      if(rec&&typeof rec.uid==='string'&&Number.isFinite(rec.exp)&&rec.exp>Date.now())return rec;
      store.removeItem('ghr-sess');
      if(store===sessionStorage){sessionStorage.setItem('ghr-session-closed','1');return null}
    }catch(_){}
  }
  return null;
}
{const previous=doLogin;let signingIn=false;doLogin=async function(...args){
  if(signingIn||S.storageBlocked||S.me)return;
  signingIn=true;
  try{await previous.apply(this,args);if(S.me)sessSet(S.me);}
  catch(_){S.loginErr='შესვლა ვერ დასრულდა. სცადეთ ხელახლა.';render()}
  finally{signingIn=false}
}}
{const _r=render;render=function(){if(S.ready&&!S.me&&!S._sessTried&&!(typeof srvOn==='function'&&srvOn())&&col.users.length){S._sessTried=true;const s=sessGet();if(s){const u=byId('users',s.uid);const e=u&&empOf(u.employeeId);if(u&&e&&['active','decret'].includes(e.status)){S.me=u;S.emp=e;S.view=S.view||'home'}}}return _r()}}

/* ===================== V4.02: 5-week test schedule generator (shops: 2 on / 1 off, morning/evening, 3 staff one day a week) ===================== */
const G5={M:{id:'g_m',name:'დილა 09:00–18:00',start:'09:00',end:'18:00',breakMin:90,hours:7.5},E:{id:'g_e',name:'საღამო 16:30–23:50',start:'16:30',end:'23:50',breakMin:60,hours:6.33},X:{id:'g_x',name:'დამატებითი 12:00–21:00',start:'12:00',end:'21:00',breakMin:90,hours:7.5},O:{id:'g_o',name:'ოფისი 09:00–18:00',start:'09:00',end:'18:00',breakMin:60,hours:8}};
const isShop=u=>(byId('units',u)||{}).type==='branch';const isCashier=e=>/მოლარე/.test(posName(e.positionId)||'');
function g5Plan(start,weeks,xDow){const days=[...Array(weeks*7)].map((_,i)=>addDays(start,i));const plan=[];const warn=[];
  const emps=activeEmps().filter(e=>e.status==='active');const byU={};emps.forEach(e=>(byU[e.unitId]=byU[e.unitId]||[]).push(e));
  for(const [u,L0] of Object.entries(byU)){const L=L0.slice().sort((a,b)=>empName(a).localeCompare(empName(b)));
    if(isShop(u)){let rot=L.filter(isCashier);const oth=L.filter(e=>!isCashier(e));
      /* pick the order / phase that fits the days before the start (no <12 h rest, no 7-day run) */
      const perms=a=>a.length<=1?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
      const prevEnd=e=>{const sh=shiftAt(e.id,addDays(start,-1));const sp=sh&&shSpan(addDays(start,-1),sh.scheduleId);return sp?sp[1].getTime():0};
      const runBefore=e=>{let n=0;for(let i=1;i<=7&&shiftAt(e.id,addDays(start,-i));i++)n++;return n};
      const tagAt=(i,di,ph)=>{const k=(di+ph+(i%3))%3;let t=k===0?'M':k===1?'E':'R';if(i>=3)t=t==='R'?'R':'X';return t};
      const cost=(order,ph)=>order.reduce((c,e,i)=>{const t0=tagAt(i,0,ph);let x=0;if(t0!=='R'){const st=new Date(start+'T'+G5[t0].start+':00').getTime();if(prevEnd(e)&&st-prevEnd(e)<12*36e5)x+=10}let run=runBefore(e);for(let di=0;di<7;di++){if(tagAt(i,di,ph)==='R')break;run++}if(run>=7)x+=10;return c+x},0);
      if(rot.length<=4){let best=null;for(const o of perms(rot))for(let ph=0;ph<3;ph++){const c=cost(o,ph);if(!best||c<best.c)best={c,o,ph}}if(best){rot=best.o;rot._ph=best.ph}}
      const PH0=rot._ph||0;
      if(rot.length===2)warn.push(`${unitName(u)}: მხოლოდ 2 მოლარე — ყოველ მესამე დღეს ერთი ცვლა ცარიელია`);
      days.forEach((d,di)=>{const tags=rot.map((e,i)=>{const k=(di+PH0+(i%3))%3;let t=k===0?'M':k===1?'E':'R';if(i>=3)t=t==='R'?'R':'X';return t});
        if(dow(d)===xDow&&rot.length>=3){const r=tags.findIndex((t,i)=>t==='R'&&i<3);if(r>=0)tags[r]='X'}
        rot.forEach((e,i)=>{if(tags[i]!=='R')plan.push({e,d,t:tags[i]})});
        oth.forEach(e=>{if(dow(d)>=1&&dow(d)<=5)plan.push({e,d,t:'M'})})})}
    else days.forEach(d=>{if(dow(d)>=1&&dow(d)<=5)L.forEach(e=>plan.push({e,d,t:'O'}))})}
  const ok=plan.filter(p=>!onLeave(p.e.id,p.d));return {days,plan:ok,skipped:plan.length-ok.length,warn,emps}}
function g5Card(){if(!isAdmin())return '';const x=S._g5||(S._g5={start:(()=>{let d=addDays(todayISO(),1);while(dow(d)!==1)d=addDays(d,1);return d})(),weeks:5,x:6});const P=g5Plan(x.start,x.weeks,+x.x);
  const cnt={M:0,E:0,X:0,O:0};P.plan.forEach(p=>cnt[p.t]++);const end=addDays(x.start,x.weeks*7-1);const old=col.shifts.filter(s=>s.date>=x.start&&s.date<=end).length;
  return `<div class="card g5"><h2>გრაფიკის დაგეგმვა — ${x.weeks} კვირა, ყველა თანამშრომელი</h2>
  <div class="g5-s"><div><b>მაღაზიები (მოლარეები):</b> 2 დღე მუშაობს · 1 ისვენებს. ყოველ დღეს — <span class="pm-m">დილა 09:00–18:00</span> + <span class="pm-e">საღამო 16:30–23:50</span>; კვირაში ერთ დღეს მესამე ადამიანი გამოდის <span class="pm-x">დამატებით 12:00–21:00</span>.</div><div><b>ოფისი / საწყობი / მძღოლები:</b> ორშაბათი–პარასკევი 09:00–18:00.</div><div><b>შვებულებაში / დეკრეტში</b> მყოფებს ცვლა არ ეწერებათ.</div></div>
  <div class="ins-g"><label>დაწყება (ორშაბათი)<input type="date" class="sx-in" value="${x.start}" onchange="S._g5.start=this.value;render()"></label><label>კვირა<select class="sx-in" onchange="S._g5.weeks=+this.value;render()">${[1,2,3,4,5,6,8].map(n=>`<option ${n==x.weeks?'selected':''}>${n}</option>`).join('')}</select></label><label>3 ადამიანის დღე<select class="sx-in" onchange="S._g5.x=this.value;render()">${[1,2,3,4,5,6,0].map(i=>`<option value="${i}" ${+x.x===i?'selected':''}>${DOWS[i]}</option>`).join('')}</select></label></div>
  <div class="g5-sum">${fmt(x.start)} – ${fmt(end)} · <b>${P.plan.length}</b> ცვლა: დილა ${cnt.M} · საღამო ${cnt.E} · დამატებითი ${cnt.X} · ოფისი ${cnt.O}${P.skipped?` · შვებულების გამო გამოტოვდა ${P.skipped}`:''}<br><span class="small muted">ამ პერიოდის არსებული ${old} ცვლა ჩანაცვლდება.</span></div>
  ${P.warn.length?`<div class="lv-rule bad">${P.warn.map(esc).join('<br>')}</div>`:''}
  <div class="ci-b"><button class="btn primary" onclick="g5Apply()">გრაფიკის ჩაწერა</button>${col.shifts.some(s=>s.gen==='5w')?`<button class="btn" onclick="g5Clear()">გენერირებული ცვლების წაშლა</button>`:''}</div></div>`}
async function g5Write(ops,label){let i=0;const N=ops.length;for(;i<N;i+=25){await Promise.all(ops.slice(i,i+25).map(f=>f()));if(i%200===0)toast(`${label}… ${Math.min(N,i+25)}/${N}`)}}
function g5Apply(){const x=S._g5;askYes(`ჩავწერო ${x.weeks}-კვირიანი გრაფიკი ყველა თანამშრომელზე? არსებული ცვლები ამ პერიოდში ჩანაცვლდება.`,async()=>{const P=g5Plan(x.start,x.weeks,+x.x);const end=addDays(x.start,x.weeks*7-1);S._smsMute=true;S._noSms=true;
  try{for(const k of Object.keys(G5)){const s=G5[k];if(!byId('schedules',s.id))await dbSet('schedules',s.id,{name:s.name,start:s.start,end:s.end,breakMin:s.breakMin,hours:s.hours})}
    for(const e of P.emps.filter(e=>e.autoPat&&e.autoPat.on))await dbSet('employees',e.id,{...e,autoPat:{...e.autoPat,on:false,offBy:'gen5w'}});
    const ids=new Set(P.emps.map(e=>e.id));const del=col.shifts.filter(s=>s.date>=x.start&&s.date<=end&&ids.has(s.employeeId)).map(s=>()=>dbDel('shifts',s.id));
    await g5Write(del,'ძველი ცვლების წაშლა');
    const add=P.plan.map(p=>()=>dbSet('shifts',`g5_${p.e.id}_${p.d}`,{employeeId:p.e.id,date:p.d,scheduleId:G5[p.t].id,gen:'5w'}));await g5Write(add,'ცვლების ჩაწერა');
    await audit('schedule.gen5w',`${fmt(x.start)}–${fmt(end)} · ${P.plan.length} ცვლა`);toast(`✓ ჩაიწერა ${P.plan.length} ცვლა`)}finally{S._smsMute=false;S._noSms=false}render()})}
function g5Clear(){askYes('წავშალო გენერირებული გრაფიკის ცვლები?',async()=>{const L=col.shifts.filter(s=>s.gen==='5w').map(s=>()=>dbDel('shifts',s.id));await g5Write(L,'წაშლა');await audit('schedule.gen5w.clear',`${L.length}`);toast('წაიშალა')})}
{const _w=V3MAP.wtpl;V3MAP.wtpl=()=>g5Card()+_w()}

/* ===================== V4.03: fixes — lateness ignores overtime records, timesheet uses the shift record, 5-day weekly scheme generator ===================== */
function attDay(empId,d){const L=col.attendance.filter(a=>a.employeeId===empId&&a.date===d);return L.find(a=>!isExtra(a))||L[0]}
{const _l=lateMin;lateMin=function(a){if(isExtra(a))return 0;return _l(a)}}
tsRow=function(e,m){
  const start=HRWorktime.dayStart(m+'-01');
  if(!Number.isFinite(start))return {sched:0,worked:0,leave:0,sick:0,unpaid:0,ot:0,otCash:0,otRest:0,late:0,missed:0,leaveConflictDates:[]};
  const nextMonth=HRWorktime.dayOf(start+32*86400000).slice(0,7),end=HRWorktime.dayStart(nextMonth+'-01');
  const now=Date.now(),today=todayISO(),pieces=[],first=new Map();
  const absences=col.applications.filter(a=>isApprovedFullDayAbsence(a,e.id));
  const leaveOn=day=>absences.find(a=>a.from<=day&&(a.to||a.from)>=day);
  const conflicts=new Set();
  let sched=0,leave=0,sick=0,unpaid=0,ot=0,otRest=0,late=0,missed=0;
  for(const a of col.attendance){
    if(a.employeeId!==e.id||!HRWorktime.isRecorded(a))continue;
    const begin=HRWorktime.instant(a.in);
    if(begin>=end||begin>now||begin<start-7*86400000)continue;
    const finish=a.out?HRWorktime.instant(a.out):Math.min(now,+attAutoEnd(a));
    if(!Number.isFinite(finish)||finish<begin||finish>now)continue;
    const day=a.date||HRWorktime.dayOf(begin);
    const recorded=HRWorktime.recorded(a,finish);
    if(absences.length){
      for(const [from,to] of recorded){
        const lo=Math.max(from,start),hi=Math.min(to,end);
        if(lo>=hi)continue;
        for(let t=HRWorktime.dayStart(HRWorktime.dayOf(lo));t<hi;t+=86400000){
          const d=HRWorktime.dayOf(t);
          if(leaveOn(d))conflicts.add(d);
        }
      }
    }
    if(isExtra(a)||leaveOn(day))continue;
    const prior=first.get(day);if(!prior||begin<HRWorktime.instant(prior.in))first.set(day,a);
    pieces.push(...recorded);
  }
  for(let t=start;t<end;t+=86400000){
    const d=HRWorktime.dayOf(t);if(d>today)break;
    const lv=leaveOn(d);
    if(lv){if(lv.type==='sick')sick++;else if(lv.type==='unpaid')unpaid++;else leave++;continue;}
    const sh=shiftAt(e.id,d),sc=sh&&byId('schedules',sh.scheduleId);
    if(!sc)continue;
    sched+=Number(sc.hours)||0;
    const att=first.get(d),span=HRWorktime.span(d,sc);
    if(att){if(lateMin(att)>0)late++;}
    else if(span&&now>span[1])missed++;
  }
  for(const a of col.applications)if(a.employeeId===e.id&&a.status==='approved'&&a.type==='overtime'&&a.from?.startsWith(m)){
    const hours=Number(a.hours)||0;ot+=hours;if(a.comp==='rest')otRest+=hours;
  }
  return {sched:r2(sched),worked:r2(HRWorktime.hours(pieces,start,end)),leave,sick,unpaid,ot:r2(ot),otCash:r2(ot-otRest),otRest:r2(otRest),late,missed,leaveConflictDates:[...conflicts].sort()};
};
function timesheetConflictNote(row){
  if(!row.leaveConflictDates?.length)return '';
  return '<div class="small" role="note">შესამოწმებელია · დასწრება ემთხვევა დამტკიცებულ არყოფნას · '+row.leaveConflictDates.map(d=>esc(fmt(d))).join(', ')+'</div>';
}
/* 5-day weekly scheme: every cashier works 5 days; each day one morning + one evening, the third rests; Saturday the third comes in on the additional shift; roles rotate weekly */
G5.O75={id:'g_o75',name:'ოფისი 09:00–17:30',start:'09:00',end:'17:30',breakMin:60,hours:7.5};
const G5_T3=['-M-MEEE','E-ME-MM','MEE-MX-'],G5_T2=['-ME-MMM','M-MM-EE'];
g5Plan=function(start,weeks){const days=[...Array(weeks*7)].map((_,i)=>addDays(start,i));const plan=[];const warn=[];
  const emps=activeEmps();const byU={};emps.forEach(e=>(byU[e.unitId]=byU[e.unitId]||[]).push(e));
  const byName=(a,b)=>(a.lastName||'').localeCompare(b.lastName||'','ka')||(a.firstName||'').localeCompare(b.firstName||'','ka');
  for(const [u,L0] of Object.entries(byU)){const L=L0.slice().sort(byName);
    if(isShop(u)){const rot=L.filter(isCashier),oth=L.filter(e=>!isCashier(e));
      if(rot.length===1)warn.push(`${unitName(u)}: მხოლოდ 1 მოლარე — ორშ–პარ დილის ცვლა`);
      if(rot.length===2)warn.push(`${unitName(u)}: 2 მოლარე — ოთხ, შაბ, კვი ორივე (დილა + საღამო), დანარჩენ დღეებში ერთი დილის ცვლაზე`);
      if(rot.length>3)warn.push(`${unitName(u)}: ${rot.length} მოლარე — ${rot.slice(3).map(empName).join(', ')} ორშ–პარ დამატებითზეა`);
      days.forEach((d,di)=>{const w=Math.floor(di/7),k=(dow(d)+6)%7;
        if(rot.length>=3){rot.slice(0,3).forEach((e,i)=>{const t=G5_T3[(i+w)%3][k];if(t!=='-')plan.push({e,d,t})});rot.slice(3).forEach(e=>{if(k<=4)plan.push({e,d,t:'X'})})}
        else if(rot.length===2)rot.forEach((e,i)=>{const t=G5_T2[(i+w)%2][k];if(t!=='-')plan.push({e,d,t})});
        else rot.forEach(e=>{if(k<=4)plan.push({e,d,t:'M'})});
        oth.forEach(e=>{if(k<=4)plan.push({e,d,t:'M'})})})}
    else days.forEach(d=>{const k=(dow(d)+6)%7;if(k<=4)L.forEach(e=>plan.push({e,d,t:+e.workRate===37.5?'O75':'O'}))})}
  const ok=plan.filter(p=>!onLeave(p.e.id,p.d));return {days,plan:ok,skipped:plan.length-ok.length,warn,emps}};
g5Card=function(){if(!isAdmin())return '';const x=S._g5||(S._g5={start:(()=>{let d=addDays(todayISO(),1);while(dow(d)!==1)d=addDays(d,1);return d})(),weeks:5});if(dow(x.start)!==1){let d=x.start;while(dow(d)!==1)d=addDays(d,-1);x.start=d}const P=g5Plan(x.start,x.weeks);
  const cnt={M:0,E:0,X:0,O:0,O75:0};P.plan.forEach(p=>cnt[p.t]++);const end=addDays(x.start,x.weeks*7-1);const old=col.shifts.filter(s=>s.date>=x.start&&s.date<=end).length;
  return `<div class="card g5"><h2>გრაფიკის დაგეგმვა — ${x.weeks} კვირა, ყველა თანამშრომელი</h2>
  <div class="g5-s"><div><b>მაღაზიები (მოლარეები):</b> კვირაში 5 დღე მუშაობს, 2 ისვენებს. ყოველ დღეს — <span class="pm-m">დილა 09:00–18:00</span> + <span class="pm-e">საღამო 16:30–23:50</span>, მესამე ისვენებს; შაბათს მესამე გამოდის <span class="pm-x">დამატებითზე 12:00–21:00</span>. როლები ყოველ კვირას ბრუნავს, საღამოს ცვლის მეორე დილით არავინ დგება, მაქს. 40 სთ/კვირა.</div><div><b>ოფისი / საწყობი / მძღოლები:</b> ორშაბათი–პარასკევი 09:00–18:00 (37.5 სთ განაკვეთზე — 09:00–17:30).</div><div><b>შვებულებაში / დეკრეტში</b> მყოფებს ცვლა არ ეწერებათ.</div></div>
  <div class="ins-g"><label>დაწყება (ორშაბათი)<input type="date" class="sx-in" value="${x.start}" onchange="S._g5.start=this.value;render()"></label><label>კვირა<select class="sx-in" onchange="S._g5.weeks=+this.value;render()">${[1,2,3,4,5,6,8].map(n=>`<option ${n==x.weeks?'selected':''}>${n}</option>`).join('')}</select></label></div>
  <div class="g5-sum">${fmt(x.start)} – ${fmt(end)} · <b>${P.plan.length}</b> ცვლა: დილა ${cnt.M} · საღამო ${cnt.E} · დამატებითი ${cnt.X} · ოფისი ${cnt.O+cnt.O75}${P.skipped?` · შვებულების გამო გამოტოვდა ${P.skipped}`:''}<br><span class="small muted">ამ პერიოდის არსებული ${old} ცვლა ჩანაცვლდება.</span></div>
  ${P.warn.length?`<div class="lv-rule">${P.warn.map(esc).join('<br>')}</div>`:''}
  <div class="ci-b"><button class="btn primary" onclick="g5Apply()">გრაფიკის ჩაწერა</button>${col.shifts.some(s=>s.gen==='5w')?`<button class="btn" onclick="g5Clear()">გენერირებული ცვლების წაშლა</button>`:''}</div></div>`};
/* manual per-unit template (schedules week view button) — same scheme as the generator */
patternModal=function(ws){const unitId=S.schedUnit||S.emp.unitId;const emps=activeEmps().filter(e=>e.unitId===unitId);if(emps.length<3){toast('შაბლონს 3 თანამშრომელი სჭირდება, ობიექტზე '+emps.length+'-ია');return}
  const opt=i=>sel('pt'+i,emps.map(e=>[e.id,empName(e)]),emps[i]&&emps[i].id);const who=(k,t)=>{const i=G5_T3.findIndex(r=>r[k]===t);return i<0?'—':'თ'+(i+1)};
  openModal(`<h2>კვირის შაბლონი (3 თანამშრომელი, როტაციით)</h2><p class="small muted">დილა 09:00–18:00 · საღამო 16:30–23:50 · დამატებითი 12:00–21:00 (შაბათს). ყოველ დღეს ერთი დილით, ერთი საღამოთი, მესამე ისვენებს; თითოეული კვირაში 5 დღეს მუშაობს, 2 ისვენებს; მომდევნო კვირაში როლები ბრუნავს. შვებულებაში მყოფს ცვლა არ ეწერება.</p>
  <div class="form">${field('თანამშრომელი 1',opt(0))}${field('თანამშრომელი 2',opt(1))}${field('თანამშრომელი 3',opt(2))}${field('რამდენ კვირაზე',sel('pt3',[[1,'1 კვირა'],[2,'2 კვირა'],[4,'4 კვირა'],[5,'5 კვირა'],[8,'8 კვირა'],[12,'12 კვირა']],4))}${field('როტაციის საწყისი',sel('pt4',[[0,'როგორც ცხრილშია'],[1,'+1 (მეორე კვირის განლაგება)'],[2,'+2']],0))}</div>
  <div class="table-wrap" style="margin-top:10px">${table(['დღე','დილა','საღამო','დამატ.','ისვენებს'],[0,1,2,3,4,5,6].map(k=>`<tr><td>${['ორშ','სამ','ოთხ','ხუთ','პარ','შაბ','კვი'][k]}</td><td>${who(k,'M')}</td><td>${who(k,'E')}</td><td>${who(k,'X')}</td><td>${G5_T3.map((r,i)=>r[k]==='-'?'თ'+(i+1):null).filter(Boolean).join(', ')||'—'}</td></tr>`))}</div>
  <div class="row" style="margin-top:12px"><button class="btn primary" onclick="applyPattern('${ws}')">გამოყენება</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`)};
applyPattern=async function(ws){const ids=[val('pt0'),val('pt1'),val('pt2')];if(new Set(ids).size<3){toast('სამი სხვადასხვა თანამშრომელი აირჩიე');return}const weeks=+val('pt3')||1,off0=+val('pt4')||0;toast('ვაწყობ…');
  for(const k of Object.keys(G5)){const t=G5[k];if(!byId('schedules',t.id))await dbSet('schedules',t.id,{name:t.name,start:t.start,end:t.end,breakMin:t.breakMin,hours:t.hours,breakNote:t.breakNote})}
  let n=0;S._smsMute=true;S._noSms=true;try{for(let w=0;w<weeks;w++){for(let d=0;d<7;d++){const date=addDays(ws,7*w+d);for(let i=0;i<3;i++){const emp=ids[i];const t=G5_T3[(i+off0+w)%3][d];const want=t==='-'||onLeave(emp,date)?null:G5[t].id;const ex=shiftAt(emp,date);
    if(want){if(!ex||ex.scheduleId!==want){await dbSet('shifts',ex?ex.id:`g5_${emp}_${date}`,{employeeId:emp,date,scheduleId:want,gen:'5w'});n++}}else if(ex){await dbDel('shifts',ex.id);n++}}}}}finally{S._smsMute=false;S._noSms=false}
  closeModal();await audit('schedule.pattern',`${fmt(ws)} · ${weeks} კვ. · ${n} ცვლილება`);toast(`✓ შაბლონი გამოყენებულია — ${n} ცვლილება`);render()};
g5Apply=function(){const x=S._g5;askYes(`ჩავწერო ${x.weeks}-კვირიანი გრაფიკი ყველა თანამშრომელზე? არსებული ცვლები ამ პერიოდში ჩანაცვლდება.`,async()=>{const P=g5Plan(x.start,x.weeks);const end=addDays(x.start,x.weeks*7-1);S._smsMute=true;S._noSms=true;
  try{for(const k of Object.keys(G5)){const s=G5[k];if(!byId('schedules',s.id))await dbSet('schedules',s.id,{name:s.name,start:s.start,end:s.end,breakMin:s.breakMin,hours:s.hours})}
    for(const e of P.emps.filter(e=>e.autoPat&&e.autoPat.on))await dbSet('employees',e.id,{...e,autoPat:{...e.autoPat,on:false,offBy:'gen5w'}});
    const ids=new Set(P.emps.map(e=>e.id));const del=col.shifts.filter(s=>s.date>=x.start&&s.date<=end&&ids.has(s.employeeId)).map(s=>()=>dbDel('shifts',s.id));
    await g5Write(del,'ძველი ცვლების წაშლა');
    const add=P.plan.map(p=>()=>dbSet('shifts',`g5_${p.e.id}_${p.d}`,{employeeId:p.e.id,date:p.d,scheduleId:G5[p.t].id,gen:'5w'}));await g5Write(add,'ცვლების ჩაწერა');
    await audit('schedule.gen5w',`${fmt(x.start)}–${fmt(end)} · ${P.plan.length} ცვლა`);toast(`✓ ჩაიწერა ${P.plan.length} ცვლა`)}finally{S._smsMute=false;S._noSms=false}render()})};

