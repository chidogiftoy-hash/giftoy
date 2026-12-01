
/* ===================== v124: ADMIN — advances tab + overtime split + accountant one-click ===================== */
(function(){
if(typeof EXTRA_VIEWS==='undefined')return;
if(typeof COLS!=='undefined'&&!COLS.includes('advances')){COLS.push('advances');if(!col.advances)col.advances=[]}
window.advList=function(m){return (col.advances||[]).filter(a=>a.month===m)};
window.advTotal=function(e,m){const id=(e&&e.id)?e.id:e;return r2((col.advances||[]).filter(a=>a.employeeId===id&&a.month===m).reduce((s,a)=>s+(+a.amount||0),0))};
window.advGive=function(m){S._advAll=false;S._advUnit='';S._advMode='fix';S._advA=S._advP=S._advN=S._advD='';openModal(advGiveHTML(m))};
function advGiveHTML(m){
  const units=col.units.filter(u=>u.type!=='org').sort((a,b)=>a.name.localeCompare(b.name));
  const all=!!S._advAll;const unit=S._advUnit||'';const mode=S._advMode||'fix';
  const emps=activeEmps().filter(e=>!unit||e.unitId===unit).sort((a,b)=>empName(a).localeCompare(empName(b)));
  const seg=(on,lbl,oc)=>`<button class="btn sm${on?' primary':''}" onclick="${oc}">${lbl}</button>`;
  const target=all
    ? `${field('ობიექტი',sel('av_u',[['','ყველა ობიექტი']].concat(units.map(u=>[u.id,u.name])),unit,"onchange=\"S._advUnit=this.value;advRe('"+m+"')\""))}<div class="small muted" style="margin:-6px 0 8px">მიიღებს: <b>${emps.length}</b> თანამშრომელი</div>`
    : field('თანამშრომელი',sel('av_e',emps.map(e=>[e.id,empName(e)+' · '+unitName(e.unitId)]),emps[0]&&emps[0].id,''));
  const amt=mode==='pct'
    ? field('ხელფასის %',inp('av_p',S._advP||'','number','step="1" min="0" max="100"'))
    : field('თანხა (₾)',inp('av_a',S._advA||'','number','step="0.01" min="0"'));
  return `<h2>ავანსის გაცემა — ${PC.label(m)}</h2>
   <div class="row" style="gap:6px;margin-bottom:10px">${seg(!all,'ერთ თანამშრომელს',"S._advAll=false;advRe('"+m+"')")}${seg(all,'ყველას',"S._advAll=true;advRe('"+m+"')")}</div>
   <div class="form">${target}
     <div class="full"><div class="small muted" style="margin-bottom:4px">თანხის ტიპი</div><div class="row" style="gap:6px">${seg(mode==='fix','ფიქსირებული ₾',"S._advMode='fix';advRe('"+m+"')")}${seg(mode==='pct','ხელფასის %',"S._advMode='pct';advRe('"+m+"')")}</div></div>
     ${amt}
     ${field('გაცემის თარიღი',inp('av_d',S._advD||todayISO(),'date'))}
     ${field('შენიშვნა (არჩევით)',inp('av_n',S._advN||''),'full')}
   </div>
   <div class="row" style="margin-top:12px"><button class="btn primary" onclick="advSave('${m}')">✓ გაცემა</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`;
}
window.advRe=function(m){if($('#av_a'))S._advA=val('av_a');if($('#av_p'))S._advP=val('av_p');if($('#av_n'))S._advN=val('av_n');if($('#av_d'))S._advD=val('av_d');if($('#av_u'))S._advUnit=val('av_u');openModal(advGiveHTML(m))};
window.advSave=async function(m){const all=!!S._advAll;const mode=S._advMode||'fix';const date=($('#av_d')?val('av_d'):S._advD)||todayISO();const note=($('#av_n')?val('av_n'):S._advN)||'';
  let targets=[];
  if(all){const unit=($('#av_u')?val('av_u'):S._advUnit)||'';targets=activeEmps().filter(e=>!unit||e.unitId===unit)}
  else {const e=empOf($('#av_e')?val('av_e'):S._advE);if(e)targets=[e]}
  if(!targets.length){toast('აირჩიე თანამშრომელი');return}
  const pct=+($('#av_p')?val('av_p'):S._advP)||0;const fix=+($('#av_a')?val('av_a'):S._advA)||0;
  if(mode==='pct'?pct<=0:fix<=0){toast(mode==='pct'?'მიუთითე პროცენტი':'მიუთითე თანხა');return}
  let n=0;const stamp=Date.now().toString(36);
  for(const e of targets){const amt=mode==='pct'?r2((empSalary(e)||0)*pct/100):fix;if(amt<=0)continue;
    const id='adv_'+m+'_'+e.id+'_'+stamp+'_'+n;
    await dbSet('advances',id,{id,employeeId:e.id,month:m,amount:r2(amt),date,note:note||(mode==='pct'?('ავანსი '+pct+'%'):''),pct:mode==='pct'?pct:null,by:S.emp.id,at:new Date().toISOString()});
    try{await notify(e.id,'ავანსი ჩაგერიცხა: '+money(amt)+' ('+PC.label(m)+') — გამოაკლდება თვის ხელფასს','info',{payslip:1})}catch(x){}
    n++}
  await audit('advance.give',(all?('ყველა · '+n+' თანამშრ.'):empName(targets[0]))+' · '+PC.label(m)+' · '+(mode==='pct'?pct+'%':money(fix)));
  S._advA=S._advP=S._advN=S._advD='';closeModal();toast(all?(n+' თანამშრომელს გაეცა ავანსი'):'ავანსი გაიცა');render()};
window.benGive=function(type){S._benAll=false;S._benUnit='';S._benType=type==='deduction'?'deduction':'bonus';S._benMode='fix';S._benName='';S._benA=S._benP='';S._benE='';openModal(benGiveHTML())};
function benGiveHTML(){
  const units=col.units.filter(u=>u.type!=='org').sort((a,b)=>a.name.localeCompare(b.name));
  const all=!!S._benAll;const unit=S._benUnit||'';const type=S._benType||'bonus';const mode=S._benMode||'fix';
  const emps=activeEmps().filter(e=>!unit||e.unitId===unit).sort((a,b)=>empName(a).localeCompare(empName(b)));
  const seg=(on,lbl,oc)=>`<button class="btn sm${on?' primary':''}" onclick="${oc}">${lbl}</button>`;
  const target=all
    ? `${field('ობიექტი',sel('bn_u',[['','ყველა ობიექტი']].concat(units.map(u=>[u.id,u.name])),unit,"onchange=\"S._benUnit=this.value;benRe()\""))}<div class="small muted" style="margin:-6px 0 8px">მიიღებს: <b>${emps.length}</b> თანამშრომელი</div>`
    : field('თანამშრომელი',sel('bn_e',emps.map(e=>[e.id,empName(e)+' · '+unitName(e.unitId)]),emps[0]&&emps[0].id,''));
  const amt=mode==='pct'
    ? field('ხელფასის %',inp('bn_p',S._benP||'','number','step="1" min="0" max="100"'))
    : field('თანხა (₾)',inp('bn_a',S._benA||'','number','step="0.01" min="0"'));
  return `<h2>დანამატი / დაქვითვა</h2>
   <div class="row" style="gap:6px;margin-bottom:8px">${seg(type==='bonus','დანამატი',"S._benType='bonus';benRe()")}${seg(type==='deduction','დაქვითვა',"S._benType='deduction';benRe()")}</div>
   <div class="row" style="gap:6px;margin-bottom:10px">${seg(!all,'ერთ თანამშრომელს',"S._benAll=false;benRe()")}${seg(all,'ყველას',"S._benAll=true;benRe()")}</div>
   <div class="form">${target}
     ${field('დასახელება',inp('bn_n',S._benName||'','text','placeholder="ტრანსპორტი, კვება, ალიმენტი…"'),'full')}
     <div class="full"><div class="small muted" style="margin-bottom:4px">თანხის ტიპი</div><div class="row" style="gap:6px">${seg(mode==='fix','ფიქსირებული ₾',"S._benMode='fix';benRe()")}${seg(mode==='pct','ხელფასის %',"S._benMode='pct';benRe()")}</div></div>
     ${amt}
   </div>
   <div class="help">მუდმივი — ყოველ თვე ავტომატურად შედის უწყისში.</div>
   <div class="row" style="margin-top:12px"><button class="btn primary" onclick="benSave()">✓ დამატება</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`;
}
window.benRe=function(){if($('#bn_a'))S._benA=val('bn_a');if($('#bn_p'))S._benP=val('bn_p');if($('#bn_n'))S._benName=val('bn_n');if($('#bn_u'))S._benUnit=val('bn_u');if($('#bn_e'))S._benE=val('bn_e');openModal(benGiveHTML())};
window.benSave=async function(){const all=!!S._benAll;const type=S._benType||'bonus';const mode=S._benMode||'fix';const name=(($('#bn_n')?val('bn_n'):S._benName)||'').trim();
  if(!name){toast('მიუთითე დასახელება');return}
  let targets=[];
  if(all){const unit=($('#bn_u')?val('bn_u'):S._benUnit)||'';targets=activeEmps().filter(e=>!unit||e.unitId===unit)}
  else {const e=empOf($('#bn_e')?val('bn_e'):S._benE);if(e)targets=[e]}
  if(!targets.length){toast('აირჩიე თანამშრომელი');return}
  const pct=+($('#bn_p')?val('bn_p'):S._benP)||0;const fix=+($('#bn_a')?val('bn_a'):S._benA)||0;
  if(mode==='pct'?pct<=0:fix<=0){toast(mode==='pct'?'მიუთითე პროცენტი':'მიუთითე თანხა');return}
  let n=0;
  for(const e of targets){const amt=mode==='pct'?r2((empSalary(e)||0)*pct/100):fix;if(amt<=0)continue;
    const ben=(e.benefits||[]).slice();ben.push({type,name,amount:r2(amt)});
    await dbSet('employees',e.id,{...e,benefits:ben});n++}
  await audit('benefit.add',(all?('ყველა · '+n+' თანამშრ.'):empName(targets[0]))+' · '+(type==='bonus'?'დანამატი':'დაქვითვა')+' '+name+' · '+(mode==='pct'?pct+'%':money(fix)));
  S._benA=S._benP=S._benName='';closeModal();toast(all?(n+' თანამშრომელს დაემატა'):'დაემატა');render()};
window.pcSend=function(m){S._pcAll=true;S._pcUnit='';S._pcE='';openModal(pcSendHTML(m))};
function pcSendHTML(m){
  const units=col.units.filter(u=>u.type!=='org').sort((a,b)=>a.name.localeCompare(b.name));
  const all=S._pcAll!==false;const unit=S._pcUnit||'';
  const subj=col.employees.filter(e=>PC.subject(e,m));
  const emps=subj.filter(e=>!unit||e.unitId===unit).sort((a,b)=>empName(a).localeCompare(empName(b)));
  const pend=emps.filter(e=>!PC.get(m,e.id));
  const seg=(on,lbl,oc)=>`<button class="btn sm${on?' primary':''}" onclick="${oc}">${lbl}</button>`;
  const target=all
    ? `${field('ობიექტი',sel('pc_u',[['','ყველა ობიექტი']].concat(units.map(u=>[u.id,u.name])),unit,"onchange=\"S._pcUnit=this.value;pcSendRe('"+m+"')\""))}<div class="small muted" style="margin:-6px 0 8px">გაეგზავნება: <b>${pend.length}</b> თანამშრომელს (დარჩენილია ${pend.length}/${emps.length})</div>`
    : field('თანამშრომელი',sel('pc_e',emps.map(e=>[e.id,empName(e)+' · '+unitName(e.unitId)]),emps[0]&&emps[0].id,''));
  return `<h2>${PC.label(m)} — დადასტურების მოთხოვნა</h2>
   <div class="row" style="gap:6px;margin-bottom:10px">${seg(!all,'ერთ თანამშრომელს',"S._pcAll=false;pcSendRe('"+m+"')")}${seg(all,'ყველას',"S._pcAll=true;pcSendRe('"+m+"')")}</div>
   <div class="form">${target}</div>
   <div class="help">თანამშრომელს მიუვა შეტყობინება — გადაამოწმოს და დაადასტუროს თვის ხელფასი. დადასტურების შემდეგ ბუღალტერი გაწერს.</div>
   <div class="row" style="margin-top:12px"><button class="btn primary" onclick="pcSendDo('${m}')">📩 გაგზავნა</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`;
}
window.pcSendRe=function(m){if($('#pc_u'))S._pcUnit=val('pc_u');if($('#pc_e'))S._pcE=val('pc_e');openModal(pcSendHTML(m))};
window.pcSendDo=async function(m){const all=S._pcAll!==false;
  let targets=[];
  if(all){const unit=($('#pc_u')?val('pc_u'):S._pcUnit)||'';targets=col.employees.filter(e=>PC.subject(e,m)&&(!unit||e.unitId===unit)&&!PC.get(m,e.id))}
  else {const e=empOf($('#pc_e')?val('pc_e'):S._pcE);if(e&&!PC.get(m,e.id))targets=[e]}
  if(!targets.length){toast('ყველას უკვე გაეგზავნა ან დადასტურებულია');return}
  if(m===todayISO().slice(0,7)){await dbSet('settings','main',{...settings(),payconfEarly:m})}
  let n=0;for(const e of targets){try{await notify(e.id,'დაადასტურე '+PC.label(m)+'-ის ნამუშევარი დღეები და ხელფასი — იხილე „ჩემი ხელფასი“','info',{payconfM:m});n++}catch(x){}}
  await audit('payconf.request',(all?('ყველა · '+n+' თანამშრ.'):empName(targets[0]))+' · '+PC.label(m));
  closeModal();toast(n+' თანამშრომელს გაეგზავნა მოთხოვნა');render()};
window.advDel=async function(id){await dbDel('advances',id);await audit('advance.del',id);toast('წაიშალა');render()};
window.pcProcess=async function(m){await buildSheet(m);const sh=sheetOf(m);if(!sh){toast('უწყისი ვერ აიგო');return}
  await dbSet('payroll',m,{...sh,status:'approved',approvedAt:new Date().toISOString(),approvedBy:S.emp.id});
  await audit('payroll.process',m);
  for(const id of Object.keys(sh.rows)){try{await notify(id,'ხელფასის უწყისი '+PC.label(m)+' დამუშავდა','ok',{payslip:1})}catch(e){}}
  S.month=m;S.tab.pay='bank';toast('ხელფასები დამუშავდა — ბანკის ფაილი მზადაა');render()};
function procBanner(m){const st=PC.stat(m);const sh=sheetOf(m);const td=todayISO();const dl=PC.deadline(m);const ready=(st.wait===0||td>dl);
  if(sh&&sh.status==='approved')return `<div class="card acc-proc done"><div><b>✓ ${PC.label(m)} დამუშავებულია</b><div class="small muted">ხელფასები გაწერილია — ბანკის ფაილი მზადაა</div></div><button class="btn" onclick="S.tab.pay='bank';render()">ბანკის ფაილი →</button></div>`;
  if(st.dis)return `<div class="card acc-proc warn"><div><b>⚠ ${st.dis} თანამშრომელი არ ეთანხმება</b><div class="small muted">ჯერ მოაგვარე უთანხმოება, შემდეგ დაამუშავე</div></div></div>`;
  if(ready)return `<div class="card acc-proc"><div><b>მზადაა დასამუშავებლად</b><div class="small muted">${st.ok}/${st.E.length} დაადასტურა${st.wait?' · '+st.wait+' ვადაგასული (ავტო-დადასტურდება)':''}</div></div><button class="btn primary" onclick="pcProcess('${m}')">✓ ერთი ღილაკით დამუშავება</button></div>`;
  return `<div class="card acc-proc"><div><b>ელოდება დადასტურებას: ${st.wait}/${st.E.length}</b><div class="small muted">ვადა ${fmt(dl)} — შემდეგ დაამუშავებ</div></div></div>`;
}
function advBody(m){const list=advList(m).slice().sort((a,b)=>(b.date||b.at||'').localeCompare(a.date||a.at||''));const tot=r2(list.reduce((s,a)=>s+(+a.amount||0),0));
  return `<div class="row" style="margin:4px 0 12px"><button class="btn primary" onclick="advGive('${m}')">+ ავანსის გაცემა</button></div>`+
  `<div class="help">ავანსი — თვის განმავლობაში კონკრეტულ თანამშრომელზე გაცემული წინასწარი თანხა. თვის ბოლოს ის ავტომატურად გამოაკლდება ხელფასს ბანკის ფაილში (დარჩენილი ჩასარიცხი) და თანამშრომელი მას ხედავს „ჩემს ხელფასში".</div>`+
  table(['თარიღი','თანამშრომელი','#ავანსი','შენიშვნა',''],list.map(a=>{const e=empOf(a.employeeId)||{firstName:'?',lastName:'',unitId:''};return `<tr><td class="num">${fmt(a.date||a.at.slice(0,10))}</td><td><strong>${esc(empName(e))}</strong><div class="small muted">${esc(unitName(e.unitId))}</div></td><td class="r num">${money(a.amount)}</td><td class="small">${esc(a.note||'')}</td><td><button class="btn sm danger" onclick="askYes('ავანსის წაშლა?',()=>advDel('${a.id}'))">✕</button></td></tr>`}).concat(list.length?[`<tr style="font-weight:600;background:var(--surface2)"><td colspan="2">სულ ${list.length}</td><td class="r num">${money(tot)}</td><td colspan="2"></td></tr>`]:[`<tr><td colspan="5" class="muted" style="text-align:center;padding:20px">ამ თვეს ავანსი არ გაცემულა</td></tr>`]));
}
const PXT_ICO={
 doc:'<path d="M6 3h7l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M13 3v4h4"/><path d="M8.5 12h7M8.5 15.5h7"/>',
 db:'<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v5c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6"/><path d="M5 11v5c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-5"/>',
 bank:'<path d="M4 9.5 12 5l8 4.5"/><path d="M5.5 10v7M9.5 10v7M14.5 10v7M18.5 10v7"/><path d="M4 19.5h16"/>',
 calc:'<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8 7h8"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h7"/>',
 check:'<circle cx="12" cy="12" r="8.2"/><path d="M8.3 12.2 11 15l4.8-5"/>',
 users:'<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 6.2a3 3 0 0 1 0 5.6"/><path d="M17.5 13.2a5.5 5.5 0 0 1 3 5.3"/>',
 chev:'<path d="M9 6l6 6-6 6"/>',
 building:'<path d="M5 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16"/><path d="M9 7h2M9 11h2M9 15h2M13 7h1M13 11h1"/><path d="M3 21h18"/>',
 cal2:'<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9h18M8 3v3M16 3v3"/>',
 clock2:'<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
 excel:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 8l6 8M15 8l-6 8"/>',
 info2:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
 user:'<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/>',
 plus:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
 minus:'<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>',
 bars:'<path d="M5 20V11M12 20V4M19 20v-6"/>',
 userx:'<circle cx="9" cy="8" r="3.5"/><path d="M3.5 20a6 6 0 0 1 11 0"/><path d="M16.5 8l4 4M20.5 8l-4 4"/>',
 checksq:'<rect x="4" y="4" width="16" height="16" rx="3.2"/><path d="M8.5 12l2.5 2.5L16 9.5"/>',
 gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.4M12 18.6V21M4.5 7.2l2 1.2M17.5 15.6l2 1.2M4.5 16.8l2-1.2M17.5 8.4l2-1.2M3 12h2.4M18.6 12H21"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',
 sms:'<path d="M4 5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-4 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M8 10h8M8 13h5"/>',
 cloud:'<path d="M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.5-1A3.5 3.5 0 0 1 17 18z"/><path d="M12 16V9.5M9.6 11.9 12 9.5l2.4 2.4"/>',
 userplus:'<circle cx="9" cy="8" r="3.5"/><path d="M3.5 20a6 6 0 0 1 11 0"/><path d="M18 8v6M15 11h6"/>',
 docplus:'<path d="M6 3h7l4 4v13H6z"/><path d="M13 3v4h4"/><path d="M12 11v5M9.5 13.5h5"/>',
 send:'<path d="M21 4 3 11l7 2 2 7z"/><path d="M21 4l-9 9"/>',
 warn:'<path d="M12 3 21 19H3z"/><path d="M12 10v4M12 17h.01"/>'
};
function svgA(n,c){return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${PXT_ICO[n]||''}</svg>`}
function pxGrid(items){return '<div class="pxt-grid">'+items.map(it=>`<button class="pxt${it.on?' on':''}" onclick="${it.oc}"><span class="pxt-ic" style="background:${it.on?'rgba(255,255,255,.22)':it.c+'1f'}">${svgA(it.ic,it.on?'var(--accent-fg)':it.c)}</span><span class="pxt-l">${it.lbl}</span><span class="pxt-ch">${svgA('chev',it.on?'var(--accent-fg)':'#c3cad6')}</span></button>`).join('')+'</div>'}
window.pxNewApp=function(){if(typeof newAppModal==='function')newAppModal()};
function pxHead(m,t,sh,opts){opts=opts||{};
  const units=(typeof manageUnits==='function')?manageUnits():[];const cur=S.mgUnit||'';
  const objCard=units.length>1?`<div class="pxh-card"><label>ობიექტი</label><div class="pxh-sel">${svgA('building','#64748b')}<select onchange="setMgUnit(this.value)"><option value="">ყველა ობიექტი</option>${units.map(u=>`<option value="${u.id}" ${cur===u.id?'selected':''}>${esc(u.name)}</option>`).join('')}</select></div></div>`:'';
  const monthCard=`<div class="pxh-card"><label>თვე</label><div class="pxh-sel">${svgA('cal2','#64748b')}<input type="month" value="${m}" onchange="S.month=this.value;render()"></div></div>`;
  const excel=`<button class="pxh-excel" onclick="exportCsv('${opts.exKey||('payroll_'+t)}')">${svgA('excel','#15803d')}<span>${t==='bank'&&!opts.exKey?'CSV (ბანკისთვის)':'Excel'}</span></button>`;
  let pills='';
  if(!opts.noPills){const st=(typeof PC!=='undefined'&&PC.stat)?PC.stat(m):null;
    pills=`<div class="pxh-pills">${st?`<span class="pxh-pill ${st.wait?'warn':'ok'}">${svgA('clock2',st.wait?'#b45309':'#15803d')} დადასტურებული ${st.ok}/${st.E.length}</span>`:''}${sh?`<span class="pxh-pill ${sh.status==='approved'?'ok':'warn'}">${sh.status==='approved'?'✓ დამტკიცებული':'პროექტი'}</span>`:'<span class="pxh-pill warn">უწყისი არ არის</span>'}</div>`;}
  let actions='';
  if(!opts.noActions&&t==='sheet'){actions=`<div class="pxh-act">${(sh&&sh.status==='approved')?`<button class="btn" onclick="unapproveSheet('${m}')">დამტკიცების გაუქმება</button>`:`<button class="btn" onclick="buildSheet('${m}')">${sh?'გადათვლა':'უწყისის დათვლა'}</button>${sh?`<button class="btn primary" onclick="approveSheet('${m}')">დამტკიცება</button>`:''}`}</div>`;}
  return `<div class="pxhead"><div class="pxh-row">${objCard}${monthCard}${excel}</div>${pills}${actions}</div>`;
}
function benBody(m){
  const emps=activeEmps().sort((a,b)=>empName(a).localeCompare(empName(b)));
  const btns=`<div class="ben-btns"><button class="ben-b add" onclick="benGive('bonus')">+ დანამატი</button><button class="ben-b sub" onclick="benGive('deduction')">− დაქვითვა</button></div>`;
  const info=`<div class="ben-info">${svgA('info2','#16a34a')}<span>მუდმივი დანამატები და დაქვითვები ყოველთვიურად შედის უწყისში.</span></div>`;
  const listStr=arr=>arr.length?arr.map(x=>esc(x.name)+' '+money(+x.amount||0)).join(', '):'—';
  const cards=emps.map(e=>{const it=e.benefits||[];const bon=it.filter(x=>x.type==='bonus');const ded=it.filter(x=>x.type==='deduction');
    return `<div class="ben-card"><div class="ben-ch"><span class="ben-av">${svgA('user','#16a34a')}</span><div class="ben-nm"><b>${esc(empName(e))}</b><span>${esc(unitName(e.unitId))}</span></div><button class="btn sm" onclick="itemsModal('${e.id}')">✎ რედაქტირება</button></div>
      <div class="ben-rows"><div class="ben-r"><span>${svgA('db','#64748b')} ანაზღაურება</span><b>${e.payType==='hourly'?'სთ '+money(e.hourlyRate||hourlyRate(e)):'ფიქს. '+money(empSalary(e))}</b></div>
      <div class="ben-r"><span>${svgA('plus','#16a34a')} დანამატები</span><b class="${bon.length?'pos':''}">${listStr(bon)}</b></div>
      <div class="ben-r"><span>${svgA('minus','#dc2626')} დაქვითვები</span><b class="${ded.length?'neg':''}">${listStr(ded)}</b></div></div></div>`;
  }).join('');
  return btns+info+'<div class="ben-list">'+cards+'</div>';
}
function pxtBar(m,t){const st=(typeof PC!=='undefined'&&PC.stat)?PC.stat(m):{dis:0};
  const TILES=[['sheet','უწყისი','doc','#16a34a'],['items','დანამატები','db','#7c3aed'],['bank','ბანკის ფაილი','bank','#2563eb'],['acc','ბუღალტერია','calc','#16a34a'],['conf','დადასტურებები','check','#f59e0b'],['adv','ავანსები','users','#0d9488']];
  return '<div class="pxt-grid">'+TILES.map(([k,lbl,ic,c])=>{const on=t===k;const bdg=(k==='conf'&&st.dis)?`<span class="pxt-badge">${st.dis}</span>`:'';
    return `<button class="pxt${on?' on':''}" onclick="S.tab.pay='${k}';render()"><span class="pxt-ic" style="background:${on?'rgba(255,255,255,.22)':c+'1f'}">${svgA(ic,on?'#fff':c)}</span><span class="pxt-l">${lbl}</span>${bdg}<span class="pxt-ch">${svgA('chev',on?'rgba(255,255,255,.85)':'#c3cad6')}</span></button>`;
  }).join('')+'</div>';
}
{const _pv=EXTRA_VIEWS.payroll;EXTRA_VIEWS.payroll=function(){const m=S.month;const t=S.tab.pay||'sheet';
  let h=_pv();
  // styled header: object / month / excel cards + status pills
  {const ps=h.indexOf('<div class="page-head">');if(ps>=0){const pe=h.indexOf('</div></div>',ps);if(pe>=0)h=h.slice(0,ps)+pxHead(m,t,sheetOf(m))+h.slice(pe+12)}}
  // tile-grid navigation (mobile-first design)
  {const bar=pxtBar(m,t);const k=h.indexOf('<div class="tabs">');if(k>=0){const end=h.indexOf('</div>',k)+6;h=h.slice(0,k)+bar+h.slice(end)}}
  if(t==='adv'){return h+advBody(m)}
  if(t==='items'){const j=h.indexOf('<div class="help">მუდმივი დანამატები');if(j>=0)h=h.slice(0,j)+benBody(m);return h}
  if(t==='acc'){const kk=h.indexOf('<div class="tabs">');if(kk>=0){const i=h.indexOf('</div>',kk)+6;h=h.slice(0,i)+procBanner(m)+h.slice(i)}return h}
  if(t==='conf'){const bar=`<div class="row" style="margin:0 0 12px"><button class="btn primary" onclick="pcSend('${m}')">📩 დადასტურების მოთხოვნის გაგზავნა</button></div>`;const j=h.lastIndexOf('<div class="help">');if(j>=0)h=h.slice(0,j)+procBanner(m)+bar+h.slice(j);return h}
  return h;
}}
/* reports view — tile-grid navigation + styled header */
if(typeof reportsView==='function'){const _rv=reportsView;reportsView=function(){const t=S.tab.rep||'att';let h=_rv();
  const ph=h.indexOf('<div class="page-head">');if(ph>=0){const pe=h.indexOf('</div>',ph)+6;h=h.slice(0,ph)+pxHead(S.month,t,null,{exKey:'report_'+t,noPills:true,noActions:true})+h.slice(pe)}
  const REP=[['att','დასწრება','clock2','#16a34a'],['late','დაგვიანებები','clock2','#7c3aed'],['absreg','გაცდენა','userx','#dc2626'],['lvplan','შვებულების გეგმა','cal2','#16a34a'],['decret','დეკრეტი','users','#DB2777'],['tabel','ნამუშევარი დრო','bars','#0d9488'],['limits','შვებულების ბალანსი','cal2','#7c3aed'],['head','შტატი ობიექტებით','users','#2563eb'],['exempt','გათავისუფლებულები','userx','#dc2626'],['checklist','Checklist','checksq','#f59e0b'],['audit','ლოგი','doc','#64748b']];
  const grid=pxGrid(REP.map(x=>({lbl:x[1],ic:x[2],c:x[3],on:t===x[0],oc:"S.tab.rep='"+x[0]+"';render()"})));
  const k=h.indexOf('<div class="tabs">');if(k>=0){const end=h.indexOf('</div>',k)+6;h=h.slice(0,k)+'<div class="pxt-sec">რეპორტის ტიპი</div>'+grid+h.slice(end)}
  return h;
}}
/* „სამართავი პანელი" (admin view) — quick-actions as tile grid */
if(typeof EXTRA_VIEWS!=='undefined'&&typeof EXTRA_VIEWS.admin==='function'){const _av=EXTRA_VIEWS.admin;EXTRA_VIEWS.admin=function(){let h=_av();
  h=h.replace('<h1>ადმინისტრატორის პანელი</h1>','<h1>სამართავი პანელი</h1>');
  const ACT=[['empModal()','+ თანამშრომელი','userplus','#16a34a'],['pxNewApp()','+ განაცხადი','docplus','#2563eb'],['schedModal()','+ ცვლის ტიპი','clock2','#7c3aed'],["go('work')",'გრაფიკი','cal2','#16a34a'],["go('inbox')",'დასადასტურებელი','checksq','#f59e0b'],["go('payroll')",'ხელფასები','db','#dc2626'],["go('reports')",'რეპორტები','bars','#2563eb'],["go('docs')",'დოკუმენტები','folder','#7c3aed'],["go('settings')",'პარამეტრები','gear','#64748b'],["go('sms')",'SMS','sms','#0d9488'],["go('import')",'იმპორტი','cloud','#16a34a']];
  const grid=pxGrid(ACT.map(x=>({lbl:x[1],ic:x[2],c:x[3],oc:x[0]})));
  const send=(typeof sendFullContracts==='function')?'<button class="pxt-send" onclick="sendFullContracts()">'+svgA('send','var(--accent-fg)')+'<span>ხელშეკრულებების გაგზავნა ყველასთან</span></button>':'';
  const cs=h.indexOf('<div class="card" style="margin-top:12px"><h2>სწრაფი ქმედებები');
  if(cs>=0){const ce=h.indexOf('</div></div>',cs)+12;h=h.slice(0,cs)+'<div class="pxt-sec">სწრაფი ქმედებები</div>'+grid+send+h.slice(ce)}
  return h;
}}
/* add „მოთხოვნები" (approvals inbox) to the side menu for approvers */
if(typeof V3NAV==='function'){const _n=V3NAV;V3NAV=function(p,u){const n=_n(p,u);
  const canAppr=(typeof isMgr==='function'&&isMgr())||(typeof isAdmin==='function'&&isAdmin());
  if(canAppr&&!n.some(x=>x[0]==='inbox')){const i=n.findIndex(x=>x[0]==='requests');const item=['inbox','დასამტკიცებელი',p||''];if(i>=0)n.splice(i+1,0,item);else{const h=n.findIndex(x=>x[0]==='home');if(h>=0)n.splice(h+1,0,item);else n.unshift(item)}}
  return n;
}}
})();
