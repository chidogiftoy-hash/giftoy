/* Employee self-registration (browser-local demo).
 * A person fills in the registration form on the login page. The data is stored as a PENDING request;
 * an administrator reviews it, assigns unit/position/contract terms and only then the employee record
 * and the login (username = personal number) are created. Nothing here grants access by itself.
 * NOTE: like the rest of this local simulation, the chosen password is kept in browser storage until review. */
(function(){
'use strict';
const KEY='registrations';
const isNew=!COLS.includes(KEY);
if(isNew){COLS.push(KEY);}
/* The app's localStorage restore (init) runs before this script adds KEY to COLS, so a saved
   registrations collection is skipped there. Re-hydrate it here so pending requests survive reload. */
if(!col[KEY]||!col[KEY].length){
  try{const raw=(typeof localStorage!=='undefined')&&localStorage.getItem('ghr-mem');if(raw){const o=JSON.parse(raw);if(Array.isArray(o[KEY]))col[KEY]=o[KEY];}}catch(e){}
}
if(!col[KEY])col[KEY]=[];

const list=()=>col[KEY]||[];
const pending=()=>list().filter(r=>r.status==='pending');
const adminOk=()=>!!(S.me&&S.workspace==='admin'&&(isAdmin()||(typeof rmCan==='function'&&rmCan('registrations'))));
const clean=id=>String(val(id)||'').trim();
const ageOf=d=>{const b=new Date(d+'T00:00:00');if(!Number.isFinite(+b))return NaN;const n=new Date();let a=n.getFullYear()-b.getFullYear();const m=n.getMonth()-b.getMonth();if(m<0||(m===0&&n.getDate()<b.getDate()))a--;return a};
let busy=false;

/* ---------- login page ---------- */
const baseLogin=loginView;
loginView=function(){
  if(S.regMode==='form')return regForm();
  if(S.regMode==='done')return regDone();
  const html=baseLogin.apply(this,arguments);
  const btn='<button class="btn" type="button" onclick="regOpen()">რეგისტრაცია</button>';
  const marker='onclick="doLogin()">შესვლა</button>';
  if(html.includes(marker))return html.replace(marker,marker+btn);
  return html.replace(/<\/div><\/div>(?![\s\S]*<\/div><\/div>)/,'<div class="row" style="margin:0 20px 18px">'+btn+'</div></div></div>');
};
function regDraft(){if(!S._reg)S._reg={citizenship:'საქართველო'};return S._reg}
function localDemo(){return !DB&&!globalThis.__HR_STORAGE_BRIDGE}
function onThisDevice(){return localDemo()&&!globalThis.HRSimulation&&!globalThis.HROwner}
function demoNotice(){return onThisDevice()?'<div class="alert warn small" style="margin:10px 0">განაცხადი ინახება მხოლოდ ამ ბრაუზერში. ადმინისტრატორს მისი ნახვა ამავე მოწყობილობაზე შეუძლია.</div>':''}
window.regOpen=function(){S.regMode='form';S.loginErr='';S._reg={citizenship:'საქართველო'};render()};
window.regCancel=function(){S.regMode='';S.loginErr='';S._reg=null;render()};
/* Draft-bound field setter, used from the inputs' oninput/onchange so typed data lives in
   S._reg and survives any background render() (timers re-render the app periodically). */
window.regSet=function(key,el){const d=regDraft();d[key]=el.type==='checkbox'?el.checked:el.value;if(key==='unitId')regUnitChange()};

function regForm(){
  const d=regDraft(),units=col.units||[];
  const ri=(key,attrs)=>'<input id="rg-'+key+'" value="'+esc(d[key]||'')+'" oninput="regSet(\''+key+'\',this)" '+attrs+'>';
  const rsel=(key,opts,attrs)=>'<select id="rg-'+key+'" onchange="regSet(\''+key+'\',this)" '+(attrs||'')+'>'+opts.map(o=>'<option value="'+esc(o[0])+'" '+(String(o[0])===String(d[key]||'')?'selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select>';
  return '<div class="login"><div class="login-card" style="max-width:720px;width:100%">'+brand()+
  '<h1>რეგისტრაცია</h1><p class="muted small" style="margin:6px 0 14px">'+esc(settings().company)+' — შეავსეთ ყველა სავალდებულო ველი (<b class="req">*</b>).</p>'+demoNotice()+
  '<div class="form">'+
  '<div class="full"><h3 style="margin:4px 0">პირადი მონაცემები</h3></div>'+
  field('სახელი',ri('firstName','type="text" required maxlength="60" autocomplete="given-name"'))+
  field('გვარი',ri('lastName','type="text" required maxlength="60" autocomplete="family-name"'))+
  field('პირადი ნომერი',ri('pid','type="text" required inputmode="numeric" maxlength="11" placeholder="11 ციფრი"'))+
  field('დაბადების თარიღი',ri('birthDate','type="date" required max="'+todayISO()+'"'))+
  field('სქესი',rsel('gender',[['','—'],['m',GENDERS.m],['f',GENDERS.f]],'required'))+
  field('მოქალაქეობა',ri('citizenship','type="text" required maxlength="60"'))+
  '<div class="full"><h3 style="margin:10px 0 4px">კონტაქტი</h3></div>'+
  field('ტელეფონი',ri('phone','type="tel" required maxlength="20" placeholder="5XX XXX XXX" autocomplete="tel"'))+
  field('ელ.ფოსტა',ri('email','type="email" required maxlength="120" autocomplete="email"'))+
  field('რეგისტრაციის მისამართი',ri('registeredAddress','type="text" required maxlength="200"'),'full')+
  field('ფაქტობრივი მისამართი',ri('actualAddress','type="text" required maxlength="200" placeholder="თუ ემთხვევა — დაწერეთ ისევ"'),'full')+
  '<div class="full"><h3 style="margin:10px 0 4px">საგანგებო საკონტაქტო პირი</h3></div>'+
  field('სახელი და გვარი',ri('emergencyName','type="text" required maxlength="100"'))+
  field('ვინ არის თქვენთვის',ri('emergencyRelation','type="text" required maxlength="60" placeholder="მაგ.: მეუღლე, დედა"'))+
  field('ტელეფონი',ri('emergencyPhone','type="tel" required maxlength="20"'))+
  '<div class="full"><h3 style="margin:10px 0 4px">განათლება და გამოცდილება</h3></div>'+
  field('განათლება',ri('education','type="text" required maxlength="200" placeholder="უმაღლესი / პროფესიული / საშუალო; დაწესებულება"'),'full')+
  field('კვალიფიკაცია / სერტიფიკატები',ri('qualification','type="text" maxlength="200"'))+
  field('ენები',ri('languages','type="text" maxlength="120" placeholder="მაგ.: ქართული, ინგლისური"'))+
  field('შესაბამისი სამუშაო გამოცდილება',ri('experience','type="text" maxlength="500"'),'full')+
  '<div class="full"><h3 style="margin:10px 0 4px">სამუშაო და ანგარიში</h3></div>'+
  field('სასურველი ობიექტი',rsel('unitId',[['','— არ ვიცი / არ აქვს მნიშვნელობა —'],...units.map(u=>[u.id,u.name])]))+
  field('სასურველი თანამდებობა',rsel('positionId',[['','— არ ვიცი / არ აქვს მნიშვნელობა —'],...(col.positions||[]).filter(p=>!d.unitId||p.unitId===d.unitId).map(p=>[p.id,p.name+' ('+unitName(p.unitId)+')'])]))+
  field('საბანკო ანგარიში (IBAN)',ri('iban','type="text" required maxlength="34" placeholder="GE00XX0000000000000000" autocomplete="off"'),'full')+
  '<div class="full"><h3 style="margin:10px 0 4px">პაროლი</h3></div>'+
  field('პაროლი (მინ. 6 სიმბოლო)',ri('pw','type="password" required autocomplete="new-password" minlength="6"'))+
  field('გაიმეორეთ პაროლი',ri('pw2','type="password" required autocomplete="new-password"'))+
  '<label class="row full" style="font-weight:400;align-items:flex-start;gap:8px"><input type="checkbox" id="rg-consent" class="check" style="margin-top:3px" '+(d.consent?'checked':'')+' onchange="regSet(\'consent\',this)"> <span>ვადასტურებ, რომ მითითებული მონაცემები ჩემია და სწორია; ვეთანხმები ჩემი პერსონალური მონაცემების დამუშავებას დასაქმებასთან დაკავშირებული მიზნით. <b class="req">*</b></span></label>'+
  '</div>'+
  '<div class="row" style="margin-top:14px"><button class="btn primary" type="button" onclick="regSubmit()">რეგისტრაციის გაგზავნა</button><button class="btn" type="button" onclick="regCancel()">← შესვლაზე დაბრუნება</button></div>'+
  '</div></div>'+(S.toast?'<div class="toast">'+esc(S.toast)+'</div>':'');
}
function regDone(){
  return '<div class="login"><div class="login-card">'+brand()+'<h1>განაცხადი შენახულია</h1><p style="margin:10px 0">'+(onThisDevice()?'განაცხადი შენახულია ამ ბრაუზერში. ადმინისტრატორს მისი ნახვა მხოლოდ ამავე ბრაუზერში შეუძლია.':'რეგისტრაცია ადმინისტრატორს განსახილველად გადაეცა.')+'</p><p class="muted small">დადასტურების შემდეგ შესვლა შეგეძლებათ პირადი ნომრითა და თქვენ მიერ მითითებული პაროლით.</p><div class="row" style="margin-top:14px"><button class="btn primary" type="button" onclick="regCancel()">შესვლის გვერდზე</button></div></div></div>';
}
window.regUnitChange=function(){
  const d=regDraft(),u=d.unitId,el=document.getElementById('rg-positionId');if(!el)return;
  const ps=(col.positions||[]).filter(p=>!u||p.unitId===u);
  if(d.positionId&&!ps.some(p=>p.id===d.positionId))d.positionId='';
  el.innerHTML='<option value="">— არ ვიცი / არ აქვს მნიშვნელობა —</option>'+ps.map(p=>'<option value="'+esc(p.id)+'" '+(p.id===d.positionId?'selected':'')+'>'+esc(p.name)+' ('+esc(unitName(p.unitId))+')</option>').join('');
};

function regError(msg){
  /* update the message in place: a full render() would wipe what the person already typed */
  S.loginErr=msg;
  let box=document.getElementById('rg-err');
  if(!box){const row=document.querySelector('.login-card .row:last-of-type');box=document.createElement('div');box.id='rg-err';box.className='alert bad';box.style.marginTop='12px';if(row&&row.parentNode)row.parentNode.insertBefore(box,row);else{const c=document.querySelector('.login-card');if(c)c.appendChild(box)}}
  box.textContent=msg;box.scrollIntoView({block:'center'});
}

window.regSubmit=async function(){
  if(busy)return;
  const r=regDraft(),t=k=>String(r[k]==null?'':r[k]).trim();
  const d={firstName:t('firstName'),lastName:t('lastName'),pid:t('pid'),birthDate:t('birthDate'),gender:t('gender'),citizenship:t('citizenship'),
    phone:t('phone'),email:t('email'),registeredAddress:t('registeredAddress'),actualAddress:t('actualAddress'),
    emergencyName:t('emergencyName'),emergencyRelation:t('emergencyRelation'),emergencyPhone:t('emergencyPhone'),
    education:t('education'),qualification:t('qualification'),languages:t('languages'),experience:t('experience'),
    unitId:t('unitId'),positionId:t('positionId'),iban:t('iban').replace(/\s+/g,'').toUpperCase()};
  const pw=String(r.pw||''),pw2=String(r.pw2||'');
  const need=[[d.firstName,'სახელი'],[d.lastName,'გვარი'],[d.pid,'პირადი ნომერი'],[d.birthDate,'დაბადების თარიღი'],[d.gender,'სქესი'],[d.citizenship,'მოქალაქეობა'],[d.phone,'ტელეფონი'],[d.email,'ელ.ფოსტა'],[d.registeredAddress,'რეგისტრაციის მისამართი'],[d.actualAddress,'ფაქტობრივი მისამართი'],[d.emergencyName,'საგანგებო პირის სახელი'],[d.emergencyRelation,'საგანგებო პირთან კავშირი'],[d.emergencyPhone,'საგანგებო პირის ტელეფონი'],[d.education,'განათლება'],[d.iban,'IBAN']].filter(x=>!x[0]).map(x=>x[1]);
  if(need.length)return regError('შეავსეთ: '+need.join(', '));
  if(!/^\d{11}$/.test(d.pid))return regError('პირადი ნომერი 11 ციფრი უნდა იყოს');
  const age=ageOf(d.birthDate);
  if(!Number.isFinite(age)||age<16||age>100)return regError('დაბადების თარიღი არასწორია (მინიმალური ასაკი 16 წელი)');
  const validPhone=p=>/^\+?[\d\s()-]{9,20}$/.test(p)&&p.replace(/\D/g,'').length>=9&&p.replace(/\D/g,'').length<=15;
  if(!validPhone(d.phone)||!validPhone(d.emergencyPhone))return regError('ტელეფონის ნომერი არასწორია');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))return regError('ელ.ფოსტა არასწორია');
  if(!/^GE\d{2}[A-Z]{2}\d{16}$/.test(d.iban))return regError('IBAN არასწორია (ფორმატი: GE + 2 ციფრი + 2 ასო + 16 ციფრი)');
  if(pw.length<6)return regError('პაროლი მინიმუმ 6 სიმბოლოა');
  if(pw!==pw2)return regError('პაროლები არ ემთხვევა');
  if(!r.consent)return regError('საჭიროა პერსონალური მონაცემების დამუშავებაზე თანხმობა');
  if((col.employees||[]).some(e=>e.pid===d.pid)||(col.users||[]).some(u=>String(u.username).toLowerCase()===d.pid)||pending().some(r=>r.pid===d.pid))
    return regError('ამ პირადი ნომრით რეგისტრაცია ან ანგარიში უკვე არსებობს. თუ ეს თქვენ ხართ, მიმართეთ ადმინისტრატორს');
  busy=true;
  try{
    const now=new Date().toISOString();
    await dbSet(KEY,uid(),{...d,password:pw,status:'pending',createdAt:now,consent:true,consentAt:now});
    for(const u of (col.users||[]).filter(u=>u.role==='admin'&&u.employeeId)){try{await notify(u.employeeId,'ახალი რეგისტრაცია განსახილველად: '+d.firstName+' '+d.lastName,'info',{space:'manage'})}catch(e){}}
    S.loginErr='';S.regMode='done';S._reg=null;render();
  }catch(err){regError('შენახვა ვერ დასრულდა; სცადეთ თავიდან')}
  finally{busy=false}
};

/* For local reviews, keep the employee, account, decision and audit in one
   durable write. A stale tab or storage error leaves all four untouched. */
async function localReview(r,employee,action,note){
  if(!localDemo()||!adminOk()||S.viewAs)throw Error('registration_context_changed');
  const names=['employees','users',KEY,'audit'];
  const stable=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
  const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&JSON.stringify(a.map(stable).sort())===JSON.stringify(b.map(stable).sort());
  const raw=localStorage.getItem('ghr-mem');
  let snapshot=raw===null?Object.fromEntries(COLS.map(c=>[c,col[c]||[]])):JSON.parse(raw);
  if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))throw Error('registration_storage_invalid');
  for(const c of names){if(!(c in snapshot)&&!(col[c]||[]).length)snapshot[c]=[];if(!same(snapshot[c],col[c]||[]))throw Error('registration_storage_conflict')}
  snapshot={...snapshot};for(const c of names)snapshot[c]=snapshot[c].slice();
  const i=snapshot[KEY].findIndex(x=>x.id===r.id);
  if(i<0||snapshot[KEY][i].status!=='pending'||stable(snapshot[KEY][i])!==stable(r))throw Error('registration_changed');
  const at=new Date().toISOString(),done={...r,status:action==='approve'?'approved':'rejected',reviewedAt:at,reviewedBy:S.emp&&S.emp.id};delete done.password;delete done.passwordHash;
  if(action==='approve'){
    if(snapshot.employees.some(x=>x.pid===r.pid)||snapshot.users.some(x=>String(x.username||'').toLowerCase()===r.pid))throw Error('registration_duplicate');
    const eid=uid(),uId=uid();if(snapshot.employees.some(x=>x.id===eid)||snapshot.users.some(x=>x.id===uId))throw Error('registration_id_conflict');
    const record={id:eid,...employee};delete record._dossierReason;
    snapshot.employees.push(record);snapshot.users.push({id:uId,username:r.pid,...(r.passwordHash?{passwordHash:r.passwordHash}:{password:r.password}),role:'employee',employeeId:eid,mustChangePassword:false});done.employeeId=eid;
  }else done.reviewNote=note;
  snapshot[KEY][i]=done;
  const aid=uid();if(snapshot.audit.some(x=>x.id===aid))throw Error('registration_id_conflict');
  snapshot.audit.push({id:aid,at,by:S.emp&&S.emp.id||'',byName:empName(S.emp),action:'registration.'+action,detail:r.firstName+' '+r.lastName});
  const remoteStore=globalThis.HRSimulation||globalThis.HROwner; if(remoteStore)await remoteStore.commit(raw,JSON.stringify(snapshot));else localStorage.setItem('ghr-mem',JSON.stringify(snapshot));
  for(const c of names)col[c]=snapshot[c];IDX_VER++;S._persistErr=false;
}

/* ---------- admin review ---------- */
const ICON='<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>';
ICONS[KEY]=I(ICON);
if(typeof GICONS!=='undefined'&&typeof GI==='function')GICONS[KEY]=GI(ICON);
const btn=(label,fn,cls)=>'<button class="btn sm '+(cls||'')+'" type="button" onclick="'+fn+'">'+label+'</button>';
const row=(k,v)=>'<dt>'+k+'</dt><dd>'+esc(v||'—')+'</dd>';
function card(r){
  const st={pending:'განსახილველია',approved:'დადასტურებულია',rejected:'უარყოფილია'}[r.status]||r.status;
  return '<div class="card" style="margin:12px 0"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px"><strong>'+esc(r.firstName+' '+r.lastName)+'</strong><span class="pill '+(r.status==='pending'?'warn':r.status==='approved'?'ok':'')+'">'+st+'</span></div>'+
  '<dl class="small" style="margin:8px 0">'+row('პირადი ნომერი',r.pid)+row('დაბადება',r.birthDate)+row('სქესი',GENDERS[r.gender])+row('მოქალაქეობა',r.citizenship)+row('ტელეფონი',r.phone)+row('ელ.ფოსტა',r.email)+row('რეგისტრაციის მისამართი',r.registeredAddress)+row('ფაქტობრივი მისამართი',r.actualAddress)+row('საგანგებო პირი',r.emergencyName+' ('+r.emergencyRelation+') · '+r.emergencyPhone)+row('განათლება',r.education)+row('კვალიფიკაცია',r.qualification)+row('ენები',r.languages)+row('გამოცდილება',r.experience)+row('სასურველი ობიექტი / თანამდებობა',(r.unitId?unitName(r.unitId):'—')+' / '+(r.positionId?((byId('positions',r.positionId)||{}).name||'—'):'—'))+row('IBAN',r.iban)+row('გაგზავნის დრო',(r.createdAt||'').replace('T',' ').slice(0,16))+(r.reviewNote?row('გადაწყვეტილების შენიშვნა',r.reviewNote):'')+'</dl>'+
  (r.status==='pending'?'<div class="actions">'+btn('დადასტურება და თანამშრომლად დამატება','regApproveForm(\''+esc(r.id)+'\')','primary')+btn('უარყოფა','regRejectForm(\''+esc(r.id)+'\')')+'</div>':'')+'</div>';
}
function view(){
  if(!adminOk())return '<div class="card"><h2>წვდომა შეზღუდულია</h2><p>რეგისტრაციების განხილვა მხოლოდ ადმინისტრატორის სივრცეშია ხელმისაწვდომი.</p></div>';
  const p=pending(),done=list().filter(r=>r.status!=='pending').sort((a,b)=>String(b.reviewedAt||'').localeCompare(String(a.reviewedAt||'')));
  return '<div class="page-head"><h1>რეგისტრაციები</h1></div><div class="card"><p class="small muted">თანამშრომლის განაცხადი ჯერ არ ქმნის ანგარიშს. დადასტურებისას თქვენ აკონკრეტებთ ობიექტს, თანამდებობას, ხელშეკრულებას და ხელფასს; თანამშრომელი შემდეგ შედის პირადი ნომრითა და თავის მიერ არჩეული პაროლით.</p></div>'+
  '<h2 style="margin:14px 0 4px">განსახილველი ('+p.length+')</h2>'+(p.length?p.map(card).join(''):'<p class="muted">ახალი განაცხადები არ არის.</p>')+
  (done.length?'<h2 style="margin:18px 0 4px">დამუშავებული</h2>'+done.map(card).join(''):'');
}
EXTRA_VIEWS[KEY]=view;
if(typeof V3MAP!=='undefined')V3MAP[KEY]=view;
if(typeof V3TITLE!=='undefined')V3TITLE[KEY]='რეგისტრაციები';
if(typeof PH!=='undefined')PH[KEY]=[KEY,'რეგისტრაციები'];
const prevNav=V3NAV;
V3NAV=function(p,u){const n=prevNav(p,u).filter(x=>x[0]!==KEY);if(adminOk()){const c=pending().length;n.push([KEY,'რეგისტრაციები'+(c?' ('+c+')':''),''])}return n};

window.regApproveForm=function(id){
  if(!adminOk())return;const r=list().find(x=>x.id===id&&x.status==='pending');if(!r)return;
  const units=col.units||[];
  const hasPos=uid2=>(col.positions||[]).some(p=>p.unitId===uid2);
  const defUnit=(r.unitId&&hasPos(r.unitId)&&r.unitId)||((units.find(u=>hasPos(u.id))||units[0]||{}).id);
  openModal('<h2>დადასტურება — '+esc(r.firstName+' '+r.lastName)+'</h2><div class="form">'+
    field('სტრუქტურული ერთეული',sel('ra-unit',units.map(u=>[u.id,u.name]),defUnit,'onchange="regApproveUnit()"'))+
    field('შტატი',sel('ra-pos',(col.positions||[]).filter(p=>p.unitId===defUnit).map(p=>[p.id,p.name]),r.positionId))+
    field('ხელმძღვანელი',sel('ra-mgr',[['','—'],...activeEmps().map(x=>[x.id,empName(x)])],''))+
    field('განაკვეთი (სთ/კვირა)',sel('ra-rate',[[40,'სრული — 40'],[37.5,'სრული — 37.5'],[20,'ნახევარი — 20'],[10,'ნახევარი — 10']],40))+
    field('დანიშვნის თარიღი',inp('ra-hire',todayISO(),'date','required'))+
    field('ხელშეკრულების ტიპი',sel('ra-ctype',[['open','უვადო'],['fixed','ვადიანი']],'open','onchange="document.getElementById(\'ra-cend\').disabled=this.value!==\'fixed\'"'))+
    field('ვადა (ვადიანისთვის)',inp('ra-cend','','date','disabled'))+
    field('ხელფასი gross (₾/თვე)',inp('ra-sal','','number','step="0.01" min="0"'))+
    field('გამოსაცდელი ვადა','<label class="row" style="font-weight:400"><input type="checkbox" id="ra-prob" style="width:auto" checked> '+settings().probationMonths+' თვე</label>','full')+
    '</div><p class="help">ანგარიში შეიქმნება მომხმარებლის სახელით = პირადი ნომერი ('+esc(r.pid)+'), როლი — თანამშრომელი, პაროლი — რაც განმცხადებელმა მიუთითა.</p>'+
    '<div class="row" style="margin-top:14px"><button class="btn primary" type="button" onclick="regApprove(\''+esc(id)+'\')">დადასტურება</button><button class="btn" type="button" onclick="closeModal()">გაუქმება</button></div>');
};
window.regApproveUnit=function(){const u=val('ra-unit'),el=document.getElementById('ra-pos');if(!el)return;el.innerHTML=(col.positions||[]).filter(p=>p.unitId===u).map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join('')};
window.regApprove=async function(id){
  if(!adminOk()||busy)return;const r=list().find(x=>x.id===id&&x.status==='pending');if(!r)return toast('განაცხადი ვერ მოიძებნა');
  const f={unitId:val('ra-unit'),positionId:val('ra-pos'),managerId:val('ra-mgr')||null,workRate:+val('ra-rate'),hireDate:val('ra-hire'),contractType:val('ra-ctype'),contractEnd:val('ra-cend'),salary:+val('ra-sal')||0};
  if(!f.unitId||!f.positionId||!f.hireDate)return toast('მიუთითეთ ობიექტი, შტატი და დანიშვნის თარიღი');
  if(f.contractType==='fixed'&&!f.contractEnd)return toast('ვადიან ხელშეკრულებას ვადა სჭირდება');
  if(f.contractType==='fixed'&&f.contractEnd&&f.contractEnd<=f.hireDate)return toast('ხელშეკრულების დასრულება დანიშვნის თარიღის შემდეგ უნდა იყოს');
  if(!(f.salary>=0)||!(f.workRate>=0&&f.workRate<=168))return toast('ხელფასი ან განაკვეთი არასწორია');
  if((col.employees||[]).some(e=>e.pid===r.pid)||(col.users||[]).some(u=>String(u.username).toLowerCase()===r.pid))return toast('ამ პირადი ნომრით თანამშრომელი ან ანგარიში უკვე არსებობს');
  busy=true;
  try{
    const eid=uid(),age=ageOf(r.birthDate);
    const e={firstName:r.firstName,lastName:r.lastName,pid:r.pid,birthDate:r.birthDate,gender:r.gender,citizenship:r.citizenship,phone:r.phone,email:r.email,address:r.actualAddress||r.registeredAddress,iban:r.iban,
      ...f,attrs:age<18?['minor']:[],status:'active',probationEnd:val('ra-prob')?addMonths(f.hireDate,settings().probationMonths):null,
      dossierPersonal:{registeredAddress:r.registeredAddress,actualAddress:r.actualAddress,emergencyName:r.emergencyName,emergencyRelation:r.emergencyRelation,emergencyPhone:r.emergencyPhone,education:r.education,qualification:r.qualification,languages:r.languages,experience:r.experience},
      _dossierReason:'თანამშრომლის რეგისტრაციის განაცხადის დადასტურება'};
    if(localDemo()){
      await localReview(r,e,'approve');
      closeModal();toast('დადასტურებულია — თანამშრომელი დაემატა');render();return;
    }
    /* Provider mode retains its existing workflow; it needs a server transaction. */
    await dbSet('employees',eid,e);
    if(!empOf(eid))throw new Error('employee not saved');
    const uId=uid();
    await dbSet('users',uId,{username:r.pid,...(r.passwordHash?{passwordHash:r.passwordHash}:{password:r.password}),role:'employee',employeeId:eid,mustChangePassword:false});
    if(!byId('users',uId)){try{await dbDel('employees',eid)}catch(e2){}throw new Error('account not created');}
    const done={...r,status:'approved',employeeId:eid,reviewedAt:new Date().toISOString(),reviewedBy:S.emp&&S.emp.id};delete done.password;delete done.passwordHash;
    await dbSet(KEY,r.id,done);
    if((byId(KEY,r.id)||{}).status!=='approved'){try{await dbDel('employees',eid);await dbDel('users',uId)}catch(e2){}throw new Error('status not saved');}
    await audit('registration.approve',r.firstName+' '+r.lastName);
    closeModal();toast('დადასტურებულია — თანამშრომელი დაემატა');render();
  }catch(err){toast('დადასტურება ვერ დასრულდა — განაცხადი კვლავ განსახილველია, სცადეთ ხელახლა')}
  finally{busy=false}
};
window.regRejectForm=function(id){
  if(!adminOk())return;const r=list().find(x=>x.id===id&&x.status==='pending');if(!r)return;
  openModal('<h2>უარყოფა — '+esc(r.firstName+' '+r.lastName)+'</h2><div class="form">'+field('მიზეზი','<textarea id="rr-note" maxlength="500" required></textarea>','full')+'</div><div class="row" style="margin-top:14px"><button class="btn primary" type="button" onclick="regReject(\''+esc(id)+'\')">უარყოფა</button><button class="btn" type="button" onclick="closeModal()">გაუქმება</button></div>');
};
window.regReject=async function(id){
  if(!adminOk()||busy)return;const r=list().find(x=>x.id===id&&x.status==='pending');if(!r)return;
  const note=clean('rr-note');if(!note)return toast('მიუთითეთ მიზეზი');
  busy=true;
  try{if(localDemo())await localReview(r,null,'reject',note);else{const done={...r,status:'rejected',reviewNote:note,reviewedAt:new Date().toISOString(),reviewedBy:S.emp&&S.emp.id};delete done.password;delete done.passwordHash;await dbSet(KEY,r.id,done);await audit('registration.reject',r.firstName+' '+r.lastName)}closeModal();toast('განაცხადი უარყოფილია');render()}
  catch(err){toast('შენახვა ვერ დასრულდა')}
  finally{busy=false}
};
})();
