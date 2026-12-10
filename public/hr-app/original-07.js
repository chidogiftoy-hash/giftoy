
/* ===== Documents: management view — who acknowledged ===== */
function docScopeEmps(d){const u=S.mgUnit||'';return activeEmps().filter(e=>(!d.unitId||e.unitId===d.unitId)&&(!u||e.unitId===u)&&(realRole()==='admin'||e.managerId===S.emp.id||e.id===S.emp.id))}
function docAckStats(d){const emps=docScopeEmps(d);const acks=col.acks.filter(a=>HRDocumentRevisions.matches(a,d));const done=emps.filter(e=>acks.some(a=>a.employeeId===e.id)).map(e=>({e,at:acks.find(a=>a.employeeId===e.id).at}));const todo=emps.filter(e=>!acks.some(a=>a.employeeId===e.id));return {emps,done,todo}}
async function remindDoc(id){const d=byId('documents',id);if(!d)return;const {todo}=docAckStats(d);if(!todo.length){toast('ყველას გაცნობილი აქვს');return}askYes(`შეხსენება გაეგზავნოს ${todo.length} თანამშრომელს?`,async()=>{for(const e of todo)await notify(e.id,`📄 გასაცნობია: „${d.title}“ — გახსენი დოკუმენტები და დააჭირე „გავეცანი“.`,'warn');await audit('doc.remind',`${d.title}: ${todo.length}`);toast('შეხსენება გაიგზავნა')})}
function docMgPanel(d,inline){const {emps,done,todo}=docAckStats(d);const v=S.docs.view==='full'?'full':(S.docs.view==='todo'?'todo':'done');const ic=docIcon(d);
  const empRow=(e,at)=>`<div class="dm-emp">${avatar(e,36)}<div><div class="nm">${esc(empName(e))}</div><div class="sub">${esc(posName(e.positionId))} · ${esc(unitName(e.unitId))}</div></div>${at?`<span class="dt">✓ ${fmt(iso(at))} ${hhmm(at)}</span>`:'<span class="dt">—</span>'}</div>`;
  const tabs=`<div class="dv-tabs"><button class="${v==='done'?'on':''}" onclick="S.docs.view='done';render()">გაეცნო · ${done.length}</button><button class="${v==='todo'?'on':''}" onclick="S.docs.view='todo';render()">არ გაუცნია · ${todo.length}</button><button class="${v==='full'?'on':''}" onclick="S.docs.view='full';render()">ტექსტი</button></div>`;
  const pct=emps.length?Math.round(done.length*100/emps.length):0;
  const stats=`<div class="dm-stats"><div><b>${emps.length}</b><span>თანამშრომელი</span></div><div><b style="color:var(--ok)">${done.length}</b><span>გაეცნო</span></div><div><b style="color:${todo.length?'var(--warn)':'var(--ok)'}">${todo.length}</b><span>არ გაუცნია</span></div></div><div class="dm-prog ${pct<100?'bad':''}"><i style="width:${pct}%"></i></div><div class="small muted" style="margin:4px 0 10px">${pct}% ${S.mgUnit?'· '+esc(unitName(S.mgUnit)):'· ყველა ობიექტი'}</div>`;
  const body=v==='full'?`<div class="dv-full">${docLink(d.body)}</div>`:v==='todo'?(todo.length?todo.sort((a,b)=>unitName(a.unitId).localeCompare(unitName(b.unitId))||empName(a).localeCompare(empName(b))).map(e=>empRow(e,null)).join('')+`<button class="btn primary" style="margin-top:12px;width:100%" onclick="remindDoc('${d.id}')">🔔 შეხსენება ${todo.length} თანამშრომელს</button>`:'<div class="empty">ყველამ გაეცნო ✓</div>'):(done.length?done.sort((a,b)=>b.at.localeCompare(a.at)).map(x=>empRow(x.e,x.at)).join(''):'<div class="empty">ჯერ არავის გაუცნია</div>');
  const foot=isAdmin()?`<div class="row" style="margin-top:12px"><button class="btn sm" onclick="docModal('${d.id}')">რედ.</button><span class="small muted">${docVer(d)} · ${esc(d.category||'')}${d.unitId?' · '+esc(unitName(d.unitId)):''}</span></div>`:'';
  if(inline)return `<div class="dv-inline">${stats}${tabs}${body}${foot}</div>`;
  return `<div class="dv-head"><div class="dv-tile" style="background:${ic.bg};color:${ic.fg}">${ic.svg}</div><div><h2 style="margin:0">${esc(d.title)}</h2><div class="muted small">${docVer(d)}</div></div></div>${stats}${tabs}${body}${foot}`}
{const _dv=documentsView;documentsView=function(){if(!(S.workspace==='admin'&&canManage()))return _dv();
  S.docs=S.docs||{tab:'todo',q:'',sel:null,view:'done',open:null,qOpen:false};const D=S.docs;if(!['done','todo','full'].includes(D.view))D.view='done';
  const q=D.q.trim().toLowerCase();const all=col.documents.filter(d=>realRole()==='admin'||!d.unitId||manageUnits().some(u=>u.id===d.unitId)).filter(d=>!q||d.title.toLowerCase().includes(q)).sort((a,b)=>(b.publishedAt||'').localeCompare(a.publishedAt||''));
  const list=D.tab==='noack'?all.filter(d=>!d.requiresAck):all.filter(d=>d.requiresAck);
  if(!list.some(d=>d.id===D.sel))D.sel=list.length?list[0].id:null;const sel=D.sel&&byId('documents',D.sel);
  const totalTodo=all.filter(d=>d.requiresAck).reduce((n,d)=>n+docAckStats(d).todo.length,0);
  const row=d=>{const ic=docIcon(d);const open=D.open===d.id;const st=docAckStats(d);const pct=st.emps.length?Math.round(st.done.length*100/st.emps.length):0;
    return `<div class="dl-row ${D.sel===d.id?'sel':''} ${open?'open':''}"><button class="dl-btn" onclick="S.docs.sel='${d.id}';S.docs.open=S.docs.open==='${d.id}'?null:'${d.id}';render()"><span class="dl-ic" style="background:${ic.bg};color:${ic.fg}">${ic.svg}</span><span class="dl-tx"><span class="dl-t">${esc(d.title)}</span><span class="dl-s">${d.requiresAck?`გაეცნო ${st.done.length} / ${st.emps.length}${st.todo.length?` · <b style="color:var(--warn)">${st.todo.length} არა</b>`:' · ✓'}`:'გაცნობა არ მოითხოვება'}</span>${d.requiresAck?`<span class="dm-prog ${pct<100?'bad':''}"><i style="width:${pct}%"></i></span>`:''}</span><span class="dl-ch">${open?'︿':'›'}</span></button>${open?`<div class="dl-acc">${docMgPanel(d,true)}</div>`:''}</div>`};
  return `<div class="page-head"><div><h1>დოკუმენტები</h1><div class="muted">ვინ გაეცნო და ვის არა — ${S.mgUnit?esc(unitName(S.mgUnit)):'ყველა ობიექტი'}.</div></div>${isAdmin()?'<button class="btn primary" onclick="docModal()">+ დოკუმენტი</button>':''}</div>
  <div class="dl-lay"><div class="card dl-left"><div class="dl-tabs"><button class="${D.tab!=='noack'?'on':''}" onclick="S.docs.tab='ack';render()">გასაცნობი${totalTodo?` · <span style="color:var(--warn)">${totalTodo}</span>`:''}</button><button class="${D.tab==='noack'?'on':''}" onclick="S.docs.tab='noack';render()">საინფორმაციო</button><button class="dl-q" aria-label="ძიება" onclick="S.docs.qOpen=!S.docs.qOpen;render();const i=document.getElementById('dlq');if(i)i.focus()"><span class="ico">${ICONS.search}</span></button></div>
  ${D.qOpen||q?`<input id="dlq" placeholder="ძიება დოკუმენტებში…" value="${esc(D.q)}" oninput="S.docs.q=this.value;render();const i=document.getElementById('dlq');i.focus();i.setSelectionRange(i.value.length,i.value.length)" style="margin:8px 0">`:''}
  <div class="dl-list">${list.map(row).join('')||'<div class="empty">დოკუმენტი არ არის</div>'}</div></div>
  <div class="card dl-right">${sel?docMgPanel(sel,false):'<div class="empty">აირჩიე დოკუმენტი</div>'}</div></div>`}}

/* v28: extra work is active only with an approved overtime; otherwise it explains and offers to agree */
function extraInfo(){const td=todayISO();const ot=col.applications.filter(a=>a.employeeId===S.emp.id&&a.type==='overtime'&&a.status==='approved'&&a.from<=td&&a.to>=td);
  const otTxt=ot.length?ot.map(a=>`ზეგანაკვეთური შეთანხმებულია — ${esc(empName(byId('employees',a.approverId))||'მენეჯერი')}`).join('<br>'):'ზეგანაკვეთური ჯერ არ არის შეთანხმებული.';
  openModal(`<div class="ci-m"><span class="ci-ic">${WD_IC.cup}</span><h2>დამატებითი სამუშაო</h2><p>დამატებითი სამუშაო იწყება მხოლოდ შეთანხმებული ზეგანაკვეთურის შემთხვევაში.</p><p class="small">${otTxt}</p><div class="ci-b"><button class="btn" onclick="closeModal()">დახურვა</button><button class="btn primary" onclick="closeModal();go('requests')">ზეგანაკვეთურის შეთანხმება</button></div></div>`)}

/* v29: the start button is always present: active in the shift window, otherwise inactive with information */
function soonInfo(){const {day:td,schedule:sc}=checkInPlan();const leave=col.applications.find(a=>a.employeeId===S.emp.id&&a.status==='approved'&&!APP_TYPES[a.type].hours&&a.from<=td&&a.to>=td);const sh=shiftRecToday();
  let t,p;
  if(sc&&!leave&&!sh){const [sh0,sm0]=sc.start.split(':');const h1=`${String(Math.max(0,+sh0-1)).padStart(2,'0')}:${sm0}`;t=`შენი ცვლა ${sc.start}-ზე იწყება`;p=`სამუშაოს დაწყება ${h1}-დან გააქტიურდება.`}
  else if(leave){t='დღეს შვებულებაში ხარ';p=`დღეს გაქვს „${esc(APP_TYPES[leave.type].l)}“.`}
  else if(sh&&sh.out){t='დღევანდელი ცვლა დასრულებულია';p='სამუშაო უკვე ჩაწერილია.'}
  else{t='დღეს გაწერილი ცვლა არ გაქვს';p='სამუშაოს დაწყება ამ დღეს არ არის საჭირო.'}
  openModal(`<div class="ci-m"><span class="ci-ic">${WD_IC.cup}</span><h2>${t}</h2><p>${p}</p><div class="ci-b"><button class="btn primary" onclick="closeModal()">დახურვა</button></div></div>`)}

/* v20: confirm before starting / finishing work (protects against accidental taps) */
{const _CF={shiftStart:['დავიწყო სამუშაო?','დაადასტურე, რომ სამუშაოს დაწყება გინდა.','✓ კი, დავიწყოთ','play'],checkIn:['დავიწყო სამუშაო?','დაადასტურე, რომ სამუშაოს დაწყება გინდა.','✓ კი, დავიწყოთ','play'],checkOut:['დავასრულო სამუშაო?','დაადასტურე, რომ სამუშაოს დასრულება გინდა.','✓ კი, დავასრულოთ','stop']};
  let _cfOK=false;
  window.cfGo=function(){const oc=S._cfCode;S._cfCode=null;closeModal();if(!oc)return;if(oc==='checkOut()'){wdFinish();return}_cfOK=true;try{Function(oc)()}finally{_cfOK=false}};
  document.addEventListener('click',e=>{if(_cfOK)return;const b=e.target.closest&&e.target.closest('button[onclick]');if(!b||!b.closest('.wd-ctl')||b.closest('.modal'))return;
    const oc=b.getAttribute('onclick')||'';const m=oc.match(/^(\w+)\(\)$/);if(!m||!_CF[m[1]])return;
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    const [t,txt0,yes,ic]=_CF[m[1]];const now=new Date().toTimeString().slice(0,5);S._cfCode=oc;let txt=txt0;if(/^(shiftStart|checkIn|extraStart)$/.test(m[1])){const sc=todayShift(S.emp.id,todayISO());txt=!sc?'დღეს ცვლა არ გაქვს. დრო აითვლება ახლა, დაწყებიდან.':now<sc.start?`ჯერ ადრეა — შენი ცვლა ${sc.start}-ზე იწყება, ახლა ${now}-ია. დრო აითვლება ${sc.start}-დან. ადრე მოსვლა საჭირო არ არის, ცვლამდე დრო არ ანაზღაურდება.`:`შენი ცვლა ${sc.start}-ზეა, ახლა ${now}-ია. დრო აითვლება ახლა, შენი დაწყებიდან.`}
    openModal(`<div class="ci-m"><span class="ci-ic ${ic==='stop'?'stop':''}">${WD_IC[ic]}</span><h2>${t}</h2><p>${txt}</p><p class="small muted">ახლა <strong class="num">${now}</strong></p><div class="ci-b"><button class="btn" onclick="closeModal()">✕ არა</button><button class="btn primary" onclick="cfGo()">${yes}</button></div></div>`);
  },true);
}

/* ===================== v48: internal surveys (გამოკითხვა) ===================== */
['surveys','survresp','survdone'].forEach(c=>{if(!COLS.includes(c)){COLS.push(c);col[c]=[]}});
ICONS.surveys=I('<path d="M20 11.4a7 7 0 0 1-10 6.3L5 19l1.2-4A7 7 0 1 1 20 11.4z"/><path class="g" d="M9 11.2l2 2 4-4"/>');
const SV_QT=[['yesno','კი / არა'],['choice','არჩევანი'],['text','ტექსტი']];
function svFor(s,eid){const e=byId('employees',eid);if(!e)return false;return (!s.unit||s.unit==='all')?true:e.unitId===s.unit}
function svRecipients(s){return activeEmps().filter(e=>svFor(s,e.id))}
function svResp(sid,eid){return col.survresp.find(r=>r.surveyId===sid&&r.employeeId===eid)}
function svDone(sid,eid){return col.survdone.find(d=>d.surveyId===sid&&d.employeeId===eid)}
function svStats(s){const rec=svRecipients(s);const resp=col.survresp.filter(r=>r.surveyId===s.id);const done=new Set(col.survdone.filter(d=>d.surveyId===s.id).map(d=>d.employeeId));const pend=rec.filter(e=>!done.has(e.id));return{rec,resp,total:rec.length,answered:resp.length,pending:pend.length,pct:rec.length?Math.round(Math.min(resp.length,rec.length)/rec.length*100):0,pend}}
const svAdm=()=>S.workspace==='admin'&&canManage();
function surveysView(){
  if(S._svMode==='fill')return svFill(S._svId);
  if(svAdm()&&S._svMode==='new')return svBuilder();
  if(svAdm()&&S._svMode==='results')return svResults(S._svId);
  return svAdm()?svAdminList():svEmpList();
}
EXTRA_VIEWS.surveys=surveysView;V3MAP.surveys=surveysView;PH.surveys=['surveys','ანონიმური ან სახელობითი გამოკითხვები'];
{const _n=V3NAV;V3NAV=function(p,u){const n=_n(p,u);if(n.some(x=>x[0]==='surveys'))return n;const pend=!svAdm()?col.surveys.filter(s=>s.status==='active'&&svFor(s,S.emp.id)&&!svDone(s.id,S.emp.id)).length:0;const i=n.findIndex(x=>x[0]==='requests');const item=['surveys','გამოკითხვა',pend||''];if(i>=0)n.splice(i+1,0,item);else n.push(item);return n}}
/* v50: mandatory survey must be answered — force the employee into the fill view and block leaving until submitted */
function svForced(){if(svAdm()||S.readOnly||S.viewAs||!S.me||!S.emp)return null;return col.surveys.find(s=>s.status==='active'&&s.mandatory&&s.questions?.length>0&&svFor(s,S.emp.id)&&!svDone(s.id,S.emp.id))||null}
{const _r=render;render=function(){try{if(S.me&&S.view&&S.view!=='login'&&!(S.me.mustChangePassword)){const f=svForced();if(f&&!(S.view==='surveys'&&S._svMode==='fill'&&S._svId===f.id)){S.view='surveys';S._svMode='fill';S._svId=f.id;S._svA=S._svA||{}}}}catch(e){}_r()}}

/* ---- employee: list + fill ---- */
function svEmpList(){const mine=col.surveys.filter(s=>s.status==='active'&&svFor(s,S.emp.id)).sort((a,b)=>b.at.localeCompare(a.at));
  const head=sxHero('📊','გამოკითხვები','გაეცი პასუხი შენს გამოკითხვებს');
  if(!mine.length)return head+`<div class="sx-empty">ახალი გამოკითხვა არ არის</div>`;
  const cards=mine.map(s=>{const done=svDone(s.id,S.emp.id);const pill=done?'<span class="sx-pill done">✓ გიპასუხია</span>':'<span class="sx-pill warn">პასუხი</span>';
    return `<div class="sx-c"><div class="sx-c-h"><span class="sx-c-ic" style="background:#EDE9FE;color:#7C3AED">📊</span><div class="sx-c-b"><div class="sx-c-ttl">${esc(s.title)} ${pill}</div><div class="sx-c-sub">${s.questions.length} კითხვა · ${s.anon?'ანონიმური':'სახელობითი'}${s.mandatory?' · სავალდებულო':''}</div></div></div>
     <div class="sx-c-ft"><div class="sx-chips"><span class="sx-chip">${s.anon?'🔒 ანონიმური':'👤 სახელობითი'}</span></div><button class="sx-act" onclick="S._svMode='fill';S._svId='${s.id}';S._svA={};render()">${done?'ნახვა':'პასუხი'} ›</button></div></div>`}).join('');
  return head+sxSec('გამოკითხვები')+`<div class="sx-list">${cards}</div>`;
}
function svFill(id){const s=byId('surveys',id);if(!s)return '<div class="card empty">ვერ მოიძებნა</div>';
  const forced=s.mandatory&&!svDone(id,S.emp.id)&&!svAdm();
  const back=`<div class="page-head"><div>${forced?'':`<button class="btn sm" onclick="S._svMode=null;S._svA=null;render()">← გამოკითხვები</button>`}<h1>${esc(s.title)}</h1><p class="small muted">${forced?'❗ სავალდებულო — ':''}${s.questions.length} კითხვა · შევსება 1 წუთი</p></div></div>`;
  if(svDone(id,S.emp.id))return back+`<div class="card"><div class="sv-banner anon"><span>✓</span><div><b>უკვე გიპასუხია</b><p>მადლობა მონაწილეობისთვის.</p></div></div></div>`;
  S._svA=S._svA||{};
  const banner=s.anon?`<div class="sv-banner anon"><span>🛡</span><div><b>ანონიმურია</b><p>ადმინისტრატორი ხედავს პასუხებს თქვენი სახელისა და გვარის გარეშე. სხვა თანამშრომლები პასუხებს ვერ ხედავენ.</p></div></div>`:`<div class="sv-banner named"><span>👤</span><div><b>სახელობითია</b><p>ადმინისტრატორი ხედავს თქვენს სახელს, გვარსა და პასუხებს. სხვა თანამშრომლები პასუხებს ვერ ხედავენ.</p></div></div>`;
  const req=`<div class="sv-req ${s.mandatory?'':'opt'}"><span>${s.mandatory?'❗':'ⓘ'}</span><b>${s.mandatory?'სავალდებულო':'არასავალდებულო'}</b> · ${s.mandatory?`უპასუხეთ ${s.questions.length}-ვე კითხვას`:'მონაწილეობა თქვენი არჩევანია'}</div>`;
  const q=(qq,i)=>{let body;
    if(qq.type==='yesno')body=`<div class="sv-opts2">${[['yes','კი'],['no','არა']].map(([v,l])=>`<button class="sv-opt ${S._svA[qq.id]===v?'on':''}" onclick="S._svA['${qq.id}']='${v}';render()"><span class="sv-rad"></span>${l}</button>`).join('')}</div>`;
    else if(qq.type==='choice')body=`<div class="sv-opts2">${(qq.options||[]).map((o,oi)=>`<button class="sv-opt ${S._svA[qq.id]===String(oi)?'on':''}" onclick="S._svA['${qq.id}']='${oi}';render()"><span class="sv-rad"></span>${esc(o)}</button>`).join('')}</div>`;
    else body=`<textarea class="sv-ta" placeholder="შენი პასუხი" oninput="S._svA['${qq.id}']=this.value">${esc(S._svA[qq.id]||'')}</textarea>`;
    return `<div class="sv-q"><div class="sv-qh"><span class="sv-qn">${i+1}</span><b>${esc(qq.text)}</b></div>${qq.type==='choice'?'<p class="sv-hint">აირჩიეთ ერთი</p>':''}${body}</div>`;
  };
  return back+`<div class="card">${banner}${req}${s.questions.map(q).join('')}<div class="sv-secure">🛡 იმზადება ${s.anon?'ანონიმურად':'თქვენი სახელით'}</div><button class="btn primary sv-send" onclick="svSubmit('${id}')">✈ პასუხების გაგზავნა</button></div>`;
}
function hrCommunicationGuard(){
  const employee=S.emp?.id, account=S.me?.id, workspace=S.workspace;
  return ()=>!!employee && !!account && S.emp?.id===employee && S.me?.id===account &&
    S.workspace===workspace && !S.viewAs && !S.readOnly;
}
async function svSubmit(id){
  const guard=hrCommunicationGuard(), survey=byId('surveys',id), employee=S.emp?.id;
  if(!guard()||S._svSaving||!survey||survey.status!=='active'||!svFor(survey,employee))return;
  if(svDone(id,employee)){toast('უკვე გიპასუხია');return;}
  const draft=S._svA||{}, answered=survey.questions.filter(q=>String(draft[q.id]??'').trim());
  if(survey.mandatory?answered.length!==survey.questions.length:!answered.length){
    toast(survey.mandatory?'უპასუხე ყველა კითხვას':'უპასუხეთ მინიმუმ ერთ კითხვას');return;
  }
  const answers=Object.fromEntries(answered.map(q=>[q.id,draft[q.id]]));
  const at=new Date().toISOString(), responseId=uid(), markerId=id+'_'+employee;
  S._svSaving=true;
  try{
    const saved=await commitHRWorkspace(['survdone','survresp'],db=>{
      const fresh=db.surveys.find(x=>x.id===id), person=db.employees.find(e=>e.id===employee);
      if(!person||!fresh||fresh.status!=='active'||(fresh.unit&&fresh.unit!=='all'&&fresh.unit!==person.unitId)||
        !!fresh.anon!==!!survey.anon||!!fresh.mandatory!==!!survey.mandatory||
        JSON.stringify(fresh.questions)!==JSON.stringify(survey.questions))throw Error('survey changed');
      if(db.survdone.some(d=>d.surveyId===id&&d.employeeId===employee))return false;
      if(db.survdone.some(d=>d.id===markerId)||db.survresp.some(r=>r.id===responseId))throw Error('response conflict');
      db.survdone.push({id:markerId,surveyId:id,employeeId:employee,at});
      db.survresp.push({id:responseId,surveyId:id,answers,...(fresh.anon?{anon:true,at:at.slice(0,10)}:{employeeId:employee,at})});
      return true;
    },guard,[['surveys',id],['employees',employee],['survdone',markerId]]);
    if(guard()){
      S._svA=null;S._svMode=null;toast(saved?'✓ პასუხები გაიგზავნა':'უკვე გიპასუხია');render();
    }
  }catch{if(guard())toast('პასუხი ვერ შეინახა. ხელახლა სცადეთ.');}
  finally{S._svSaving=false;}
}
/* ---- admin: list ---- */
function svAdminList(){const list=col.surveys.slice().sort((a,b)=>b.at.localeCompare(a.at));
  const head=sxHero('📊','გამოკითხვები','ანონიმური ან სახელობითი გამოკითხვები')+`<button class="sx-new" onclick="svNew()">+ <span>ახალი გამოკითხვა</span></button>`;
  if(!list.length)return head+`<div class="sx-empty">ჯერ არ შექმნილა გამოკითხვა — დააჭირე „+ ახალი გამოკითხვა“</div>`;
  const cards=list.map(s=>{const st=svStats(s);const pill=s.status==='draft'?'<span class="sx-pill mut">მონახაზი</span>':'<span class="sx-pill ok">აქტიური</span>';
    return `<div class="sx-c"><div class="sx-c-h"><span class="sx-c-ic" style="background:#EDE9FE;color:#7C3AED">📊</span><div class="sx-c-b"><div class="sx-c-ttl">${esc(s.title)} ${pill}</div><div class="sx-c-sub">${s.questions.length} კითხვა · ${st.pct}% დასრულება</div></div><button class="sx-kebab" onclick="svDelete('${s.id}')" title="წაშლა">⋮</button></div>
     <div class="sx-c-ft"><div class="sx-chips"><span class="sx-chip">${s.anon?'🔒 ანონიმური':'👤 სახელობითი'}</span><span class="sx-chip">👥 ${st.answered} პასუხი</span></div><button class="sx-act" onclick="S._svMode='results';S._svId='${s.id}';S._svTab='stats';render()">შედეგები ›</button></div></div>`}).join('');
  return head+sxSec('მაგალითები')+`<div class="sx-list">${cards}</div>`;
}
function svNew(){S._svD={title:'',unit:'all',anon:true,mandatory:true,questions:[{id:uid(),type:'yesno',text:'',options:[]}]};S._svId=null;S._svMode='new';render()}
/* ---- admin: builder ---- */
function svBuilder(){const d=S._svD;const units=(typeof manageUnits==='function'?manageUnits():col.units)||[];
  const recOpts=[['all','ყველა თანამშრომელი'],...units.map(u=>[u.id,unitName(u.id)])];
  const qCard=(q,i)=>`<div class="sv-qedit"><div class="row spread" style="margin-bottom:8px"><span class="sv-qn">${i+1}</span><select class="sv-in sv-tsel" onchange="svQType('${q.id}',this.value)">${SV_QT.map(([k,l])=>`<option value="${k}" ${q.type===k?'selected':''}>${l}</option>`).join('')}</select><button class="btn sm danger" onclick="svDelQ('${q.id}')">🗑</button></div>
    <input class="sv-in" value="${esc(q.text)}" oninput="svQText('${q.id}',this.value)" placeholder="კითხვის ტექსტი">
    ${q.type==='choice'?`<div class="sv-qopts">${(q.options||[]).map((o,oi)=>`<div class="sv-qopt"><span class="sv-qon">${oi+1}</span><input class="sv-in" value="${esc(o)}" oninput="svQOpt('${q.id}',${oi},this.value)" placeholder="ვარიანტი ${oi+1}">${(q.options||[]).length>2?`<button class="btn sm" onclick="svDelOpt('${q.id}',${oi})">✕</button>`:''}</div>`).join('')}<button class="btn sm" onclick="svAddOpt('${q.id}')">+ ვარიანტი</button></div>`:q.type==='yesno'?`<div class="small muted" style="margin-top:6px">პასუხი: კი / არა</div>`:`<div class="small muted" style="margin-top:6px">თანამშრომელი ჩაწერს ტექსტს</div>`}</div>`;
  return `<div class="page-head"><div><button class="btn sm" onclick="S._svMode=null;S._svD=null;render()">← უკან</button><h1>ახალი გამოკითხვა</h1></div></div>
  <div class="card"><label class="sw-l">სათაური</label><input class="sv-in" value="${esc(d.title)}" oninput="S._svD.title=this.value" placeholder="გამოკითხვის სათაური">
   <label class="sw-l" style="margin-top:12px">მიმღებები</label><select class="sv-in" onchange="S._svD.unit=this.value">${recOpts.map(([v,l])=>`<option value="${v}" ${d.unit===v?'selected':''}>${esc(l)}</option>`).join('')}</select></div>
  <div class="card"><h3 style="margin:0 0 10px">გაგზავნის პარამეტრები</h3>
   <label class="sw-l">ვინაობა</label><div class="sv-opts2">${[[true,'🛡 ანონიმური'],[false,'👤 სახელობითი']].map(([v,l])=>`<button class="sv-opt ${d.anon===v?'on':''}" onclick="S._svD.anon=${v};render()"><span class="sv-rad"></span>${l}</button>`).join('')}</div>
   <p class="sv-hint" style="margin:6px 0 0">${d.anon?'პასუხებში სახელი და გვარი არ გამოჩნდება.':'პასუხებთან ჩანს თანამშრომლის სახელი და გვარი.'}</p>
   <label class="sw-l" style="margin-top:14px">მონაწილეობა</label><div class="sv-opts2">${[[true,'სავალდებულო'],[false,'ნებაყოფლობითი']].map(([v,l])=>`<button class="sv-opt ${d.mandatory===v?'on':''}" onclick="S._svD.mandatory=${v};render()"><span class="sv-rad"></span>${l}</button>`).join('')}</div></div>
  <div class="card"><div class="row spread" style="margin-bottom:10px"><h3 style="margin:0">კითხვები</h3><span class="pill n">${d.questions.length}</span></div>
   ${d.questions.map(qCard).join('')}
   <button class="btn" style="width:100%;margin-top:4px" onclick="svAddQ()">+ კითხვის დამატება</button></div>
  <div class="sv-foot"><button class="btn" onclick="svSave(false)">შენახვა</button><button class="btn primary" onclick="svSave(true)">✈ გაგზავნა</button></div>`;
}
function svAddQ(){S._svD.questions.push({id:uid(),type:'text',text:'',options:[]});render()}
function svDelQ(id){S._svD.questions=S._svD.questions.filter(q=>q.id!==id);render()}
function svQType(id,t){const q=S._svD.questions.find(x=>x.id===id);if(q){q.type=t;if(t==='choice'&&(!q.options||q.options.length<2))q.options=['','']}render()}
function svQText(id,v){const q=S._svD.questions.find(x=>x.id===id);if(q)q.text=v}
function svQOpt(id,oi,v){const q=S._svD.questions.find(x=>x.id===id);if(q&&q.options)q.options[oi]=v}
function svAddOpt(id){const q=S._svD.questions.find(x=>x.id===id);if(q){q.options=q.options||[];q.options.push('')}render()}
function svDelOpt(id,oi){const q=S._svD.questions.find(x=>x.id===id);if(q&&q.options&&q.options.length>2)q.options.splice(oi,1);render()}
async function svSave(send){const d=S._svD, actor=S.emp?.id, allowed=hrCommunicationGuard();
  const guard=()=>allowed()&&svAdm()&&S._svD===d;
  if(!d||!guard()||S._svPublishing)return;
  if(!d.title.trim()){toast('ჩაწერე სათაური');return}
  if(send&&!d.questions.length){toast('დაამატეთ მინიმუმ ერთი კითხვა');return;}
  for(const q of d.questions){if(!q.text.trim()){toast('ყველა კითხვას ჭირდება ტექსტი');return}if(q.type==='choice'&&(q.options||[]).filter(o=>o.trim()).length<2){toast('არჩევანის კითხვას მინ. 2 ვარიანტი');return}}
  if(send&&!S._svAsk){const nrec=(d.unit&&d.unit!=='all')?activeEmps().filter(e=>e.unitId===d.unit).length:activeEmps().length;openModal(`<div class="sv-ask"><span class="sv-ask-ic">✈</span><h2>გაიგზავნოს გამოკითხვა?</h2><p>გამოკითხვა გაეგზავნება <b>${nrec}</b> თანამშრომელს.</p><div class="sv-ask-tags"><span class="sv-ask-tag">${d.anon?'🛡 ანონიმური':'👤 სახელობითი'}</span><span class="sv-ask-tag ${d.mandatory?'req':''}">${d.mandatory?'✅ სავალდებულო':'◯ ნებაყოფლობითი'}</span></div><div class="sv-ask-b"><button class="btn no" onclick="closeModal()">არა</button><button class="btn yes" onclick="S._svAsk=true;closeModal();svSave(true)">კი</button></div></div>`);return}
  S._svAsk=false;
  const id=S._svId||d.saveId||(d.saveId=uid()), at=new Date().toISOString();
  const row={id,title:d.title.trim(),unit:d.unit,anon:!!d.anon,mandatory:!!d.mandatory,
    questions:d.questions.map(q=>({id:q.id,type:q.type,text:q.text.trim(),options:q.type==='choice'?(q.options||[]).filter(o=>o.trim()):[]})),
    status:send?'active':'draft',by:actor,at};
  S._svPublishing=true;
  try{
    const count=await commitHRWorkspace(['surveys','notifications'],db=>{
      const index=db.surveys.findIndex(v=>v.id===id), previous=db.surveys[index];
      const recipients=db.employees.filter(e=>e.status==='active'&&(!row.unit||row.unit==='all'||e.unitId===row.unit));
      if(previous?.status==='active'){
        if(!send||previous.by!==actor||previous.title!==row.title||previous.unit!==row.unit||
          previous.anon!==row.anon||previous.mandatory!==row.mandatory||JSON.stringify(previous.questions)!==JSON.stringify(row.questions))throw Error('survey changed');
        return recipients.length;
      }
      if(index<0)db.surveys.push(row);else db.surveys[index]=row;
      if(send)for(const person of recipients)
        db.notifications.push({id:uid(),employeeId:person.id,text:'📋 ახალი გამოკითხვა: '+row.title,type:'info',at,read:false,surveyId:id});
      return send?recipients.length:0;
    },guard,[['surveys',id]]);
    if(!guard())return;
    S._svD=null;
    if(send){S._svMode='results';S._svId=id;S._svTab='stats';toast('გამოკითხვა გამოქვეყნდა · '+count+' მიმღები');}
    else{S._svMode=null;toast('მონახაზი შეინახა');}
    render();
  }catch{if(guard())toast('გამოკითხვა ვერ შეინახა. ხელახლა სცადეთ.');}
  finally{S._svPublishing=false;}

}
/* ---- admin: results ---- */
function svResults(id){const s=byId('surveys',id);if(!s)return '<div class="card empty">ვერ მოიძებნა</div>';const st=svStats(s);const tab=S._svTab||'stats';
  const head=`<div class="page-head"><div><button class="btn sm" onclick="S._svMode=null;render()">← გამოკითხვები</button><h1>შედეგები</h1></div><button class="btn sm danger" onclick="svDelete('${id}')">წაშლა</button></div>
   <div class="card"><h2 style="margin:0 0 8px">${esc(s.title)}</h2><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span class="pill n">${s.anon?'🛡 ანონიმური':'👤 სახელობითი'}</span><span class="pill ${s.status==='active'?'ok':'n'}">${s.status==='active'?'● მიმდინარე':'დრაფტი'}</span></div><div class="sv-note">${s.anon?'ℹ ავტორების ვინაობა არ ჩანს.':'ℹ პასუხებთან ჩანს თანამშრომლის სახელი და გვარი.'}</div></div>
   <div class="sv-tabs"><button class="${tab==='stats'?'on':''}" onclick="S._svTab='stats';render()">სტატისტიკა</button><button class="${tab==='answers'?'on':''}" onclick="S._svTab='answers';render()">პასუხები · ${st.answered}</button></div>`;
  let body;
  if(tab==='stats'){
    body=`<div class="card sv-sum"><div><b class="num">${st.total}</b><small>მიმღები</small></div><div><b class="num">${st.answered}</b><small>პასუხი</small></div><div><b class="num">${st.pending}</b><small>უპასუხოდ</small></div></div>
     <div class="card"><div class="row spread"><b>მონაწილეობა</b><b class="num">${st.pct}%</b></div><div class="sv-bar big"><span style="width:${st.pct}%"></span></div></div>
     ${s.questions.map((q,i)=>svQStats(s,q,i,st)).join('')}
     <div class="sv-foot"><button class="btn" onclick="svExport('${id}')">⬇ ექსპორტი CSV</button>${st.pending&&s.status==='active'?`<button class="btn primary" onclick="svRemind('${id}')">🔔 შეხსენება · ${st.pending}</button>`:''}</div>`;
  } else {
    const resp=st.resp.slice().sort((a,b)=>b.at.localeCompare(a.at));
    body=`<div class="sv-ansbar">${st.answered} პასუხი / ${st.total} მიმღები</div>${!resp.length?'<div class="card empty">პასუხი ჯერ არ არის</div>':`<div class="sv-alist">${resp.map(r=>svAnswerCard(s,r)).join('')}</div>`}${(!s.anon&&st.pending)?`<div class="card sv-note">უპასუხოდ (${st.pending}): ${st.pend.slice(0,10).map(e=>esc(empName(e))).join(', ')}${st.pend.length>10?'…':''}</div>`:''}<div class="sv-foot"><button class="btn" onclick="svExport('${id}')">⬇ ექსპორტი CSV</button></div>`;
  }
  return head+body;
}
function svQStats(s,q,i,st){const ans=st.resp.map(r=>r.answers&&r.answers[q.id]).filter(v=>v!=null&&v!=='');const n=ans.length;let rows;
  if(q.type==='yesno')rows=[['yes','კი'],['no','არა']].map(([v,l])=>{const c=ans.filter(a=>a===v).length;return svBarRow(l,c,n?Math.round(c/n*1000)/10:0)}).join('');
  else if(q.type==='choice')rows=(q.options||[]).map((o,oi)=>{const c=ans.filter(a=>String(a)===String(oi)).length;return svBarRow(o,c,n?Math.round(c/n*1000)/10:0)}).join('');
  else {const texts=ans.filter(t=>String(t).trim());rows=`<div class="sv-txts">${texts.slice(0,2).map(t=>`<div class="sv-quote">“${esc(t)}”</div>`).join('')||'<div class="small muted">ტექსტური პასუხი არ არის</div>'}${texts.length>2?`<button class="btn sm" onclick="svAllText('${s.id}','${q.id}')">ყველა პასუხი (${texts.length}) ›</button>`:''}</div>`}
  return `<div class="card sv-qstat"><div class="sv-qh"><span class="sv-qn">${i+1}</span><b>${esc(q.text)}</b></div><p class="sv-hint" style="margin:0 0 10px 40px">${n} პასუხი${q.type==='text'?' · ტექსტური':''}</p>${rows}</div>`;
}
function svBarRow(l,c,p){return `<div class="sv-brow"><span class="sv-bl">${esc(l)}</span><div class="sv-bar"><span style="width:${p}%"></span></div><span class="sv-bv num">${c} · ${p}%</span></div>`}
function svAnswerCard(s,r){const open=S._svOpen===(r.id||r.at);const key=r.id||r.at;const e=s.anon?null:empOf(r.employeeId);const who=s.anon?'ანონიმური პასუხი':esc(empName(e));const sub=s.anon?'':esc(unitName((e||{}).unitId||''));const ini=s.anon?'💬':(empName(e)||'?').trim().slice(0,2);
  const detail=s.questions.map((q,i)=>{const v=r.answers&&r.answers[q.id];let disp='—';if(q.type==='yesno')disp=v==='yes'?'კი':v==='no'?'არა':'—';else if(q.type==='choice')disp=(q.options||[])[+v]||'—';else disp=v||'—';return `<div class="sv-adet"><div class="small muted">${i+1}. ${esc(q.text)}</div><div class="sv-aval">${esc(disp)}</div></div>`}).join('');
  return `<div class="sv-acard ${open?'open':''}"><button class="sv-ahd" onclick="S._svOpen=S._svOpen==='${key}'?null:'${key}';render()"><span class="sv-aic">${ini}</span><div style="flex:1;min-width:0;text-align:left"><b>${who}</b>${sub?`<div class="small muted">${sub}</div>`:''}<div class="small muted">${fmt(tbDay(r.at))} · ${hhmm(r.at)}</div></div><span class="sv-achv">${open?'▲':'▼'}</span></button>${open?`<div class="sv-abody">${detail}</div>`:''}</div>`;
}
function svAllText(sid,qid){const texts=col.survresp.filter(r=>r.surveyId===sid).map(r=>r.answers&&r.answers[qid]).filter(t=>t&&String(t).trim());openModal(`<h2>ტექსტური პასუხები (${texts.length})</h2><div class="sv-txts" style="max-height:60vh;overflow:auto">${texts.map(t=>`<div class="sv-quote">“${esc(t)}”</div>`).join('')}</div><button class="btn" style="margin-top:10px" onclick="closeModal()">დახურვა</button>`)}
async function svRemind(id){const s=byId('surveys',id);if(!s)return;if(s.status!=='active'){toast('ჯერ გააგზავნე გამოკითხვა — მონახაზზე შეხსენება არ იგზავნება');return}const st=svStats(s);if(!st.pend.length){toast('უპასუხო მიმღები არ არის');return}S._noSms=true;try{for(const e of st.pend)await notify(e.id,`🔔 შეხსენება: გთხოვთ უპასუხოთ გამოკითხვას „${s.title}“`,'info',{surveyId:id})}finally{S._noSms=false}toast(`შეხსენება გაიგზავნა ${st.pend.length} თანამშრომელს`)}
function svExport(id){const s=byId('surveys',id);if(!s)return;const st=svStats(s);const rows=[[s.anon?'#':'თანამშრომელი',s.anon?'':'ობიექტი',...s.questions.map((q,i)=>(i+1)+'. '+q.text),'თარიღი']];
  st.resp.forEach((r,ri)=>{const e=s.anon?null:empOf(r.employeeId);rows.push([s.anon?('#'+(ri+1)):empName(e),s.anon?'':unitName((e||{}).unitId||''),...s.questions.map(q=>{const v=r.answers&&r.answers[q.id];if(q.type==='yesno')return v==='yes'?'კი':v==='no'?'არა':'';if(q.type==='choice')return (q.options||[])[+v]||'';return v||''}),(r.at?fmt(tbDay(r.at))+' · '+hhmm(r.at):'')])});
  const csv='﻿'+rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\r\n');saveFile((s.title||'survey').replace(/[^\p{L}\p{N}_-]+/gu,'_')+'.csv',csv,'text/csv;charset=utf-8')}
function svDelete(id){const s=byId('surveys',id);if(!s||!canManage())return;askYes('წავშალო გამოკითხვა და ყველა პასუხი?',async()=>{await dbDel('surveys',id);for(const r of col.survresp.filter(x=>x.surveyId===id))await dbDel('survresp',r.id);for(const dd of col.survdone.filter(x=>x.surveyId===id))await dbDel('survdone',dd.id||(x=>x.surveyId+'_'+x.employeeId)(dd));for(const nt of col.notifications.filter(x=>x.surveyId===id))await dbDel('notifications',nt.id);S._svMode=null;S._svId=null;toast('წაიშალა');render()})}


/* ===================== v84: თანამშრომლების ტესტირება (quizzes) =====================
   ცალკე მოდული გამოკითხვის გვერდზე, მეორე ჩანართად. გამოკითხვის (surveys) წესები არ იცვლება.
   ტესტი ყოველთვის სახელობითია: სწორი პასუხები, ავტომატური ქულა, ტაიმერი, ვადა, მცდელობები.
   SERVER-ENFORCEMENT NOTE: ხილვადობა app-დონეზეა. Firebase-ზე გადასვლისას rules-ში ჩაიდოს:
   (1) თანამშრომელი ხედავს/წერს მხოლოდ თავის testruns-ს; (2) სწორი პასუხები (questions[].correct)
   კლიენტს არ გაეგზავნოს ტესტის მიმდინარეობისას — შემოწმება სერვერზე; (3) დრო სერვერის საათით. */
['tests','testruns'].forEach(c=>{if(!COLS.includes(c)){COLS.push(c);col[c]=[]}});

const T_DUR=[10,15,20,30,45,60,90];
const T_PASS=[50,60,70,80,90,100];
const T_ATT=[1,2,3,5];
const T_REVEAL=[['after','დასრულებისთანავე'],['deadline','ვადის გასვლის შემდეგ'],['never','არ ეჩვენოს']];
const tAdm=()=>S.workspace==='admin'&&canManage();
const tNow=()=>new Date().toISOString();
const tPickPool=()=>isAdmin()?activeEmps():myTeam();

/* ---- recipients ---- */
function tFor(t,eid){const e=byId('employees',eid);if(!e)return false;
  if(t.rmode==='units')return (t.units||[]).includes(e.unitId);
  if(t.rmode==='emps')return (t.emps||[]).includes(eid);
  return true;/* all */}
function tRecipients(t){return activeEmps().filter(e=>tFor(t,e.id))}
function tVisibleEmps(t){return isAdmin()?tRecipients(t):tRecipients(t).filter(e=>e.managerId===S.emp.id||e.id===S.emp.id)}

/* ---- runs / scoring ---- */
function tRuns(tid,eid){return col.testruns.filter(r=>r.testId===tid&&r.employeeId===eid).sort((a,b)=>(a.attemptNo||0)-(b.attemptNo||0))}
function tDoneRuns(tid,eid){return tRuns(tid,eid).filter(r=>r.status==='done')}
function tOpenRun(tid,eid){return tRuns(tid,eid).find(r=>r.status==='in_progress')||null}
function tLastRun(tid,eid){const r=tRuns(tid,eid);return r.length?r[r.length-1]:null}
function tExtraAtt(t,eid){return (t.grants&&t.grants[eid])||0}
function tAttemptsLeft(t,eid){return Math.max(0,(t.attempts||1)+tExtraAtt(t,eid)-tDoneRuns(t.id,eid).length)}
function tMs(x){
  if(!x)return null;
  if(window.HRSimulation&&/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?$/.test(x))return Date.parse(x+'+04:00');
  return new Date(x).getTime();
}
function tCanManageQuiz(t){return !window.HRSimulation||isAdmin()||t.by===S.emp.id&&rmCan('surveys')}
function tClosed(t){return !!t.endAt&&Date.now()>tMs(t.endAt)}
function tNotYet(t){return !!t.startAt&&Date.now()<tMs(t.startAt)}
function tWinOpen(t){return !tNotYet(t)&&!tClosed(t)}
function tScore(t,answers){answers=answers||{};let correct=0,wrong=0,blank=0;const total=t.questions.length;
  t.questions.forEach(q=>{const v=answers[q.id];if(v==null||v===''){blank++;}else if(Number(v)===Number(q.correct)){correct++;}else{wrong++;}});
  const pct=total?Math.round(correct/total*100):0;return{correct,wrong,blank,total,pct,passed:pct>=(t.passPct||0)}}
function tDeadlineTs(run,t){const byDur=tMs(run.startedAt)+(t.durationMin||(window.HRSimulation?20:0))*60000;const byWin=t.endAt?tMs(t.endAt):Infinity;return Math.min(byDur,byWin)}
function tRemainSec(run,t){return Math.max(0,Math.round((tDeadlineTs(run,t)-Date.now())/1000))}
/* effective result for display (auto-finalize expired in-progress without writing) */
function tFinal(run,t){
  if(run.status==='done')return{correct:run.correct,wrong:run.wrong,blank:run.blank,total:run.total,pct:run.pct,passed:run.passed,timeSpentSec:run.timeSpentSec,ended:true,auto:!!run.autoSubmit,at:run.endedAt};
  const expired=Date.now()>=tDeadlineTs(run,t);
  if(expired&&!window.HRSimulation){const s=tScore(t,run.answers);return{...s,timeSpentSec:Math.round((tDeadlineTs(run,t)-new Date(run.startedAt).getTime())/1000),ended:true,auto:true,at:new Date(tDeadlineTs(run,t)).toISOString()};}
  return{ended:false,inProgress:true};
}
/* per-employee status */
function tEmpStatus(t,eid){const open=tOpenRun(t.id,eid);
  if(open){const f=tFinal(open,t);if(f.ended)return f.passed?{k:'passed',l:'ჩაბარებულია',c:'ok'}:{k:'failed',l:'ვერ ჩააბარა',c:'bad'};return{k:'in_progress',l:'მიმდინარეობს',c:'info'};}
  const done=tDoneRuns(t.id,eid);
  if(done.length){const best=done.reduce((a,b)=>(b.pct>a.pct?b:a));return best.passed?{k:'passed',l:'ჩაბარებულია',c:'ok'}:{k:'failed',l:'ვერ ჩააბარა',c:'bad'};}
  if(tClosed(t))return{k:'expired',l:'არ დაუწყია — ვადაგასულია',c:'mut'};
  if(tNotYet(t))return{k:'scheduled',l:'ჯერ არ დაწყებულა',c:'mut'};
  return{k:'todo',l:'გასავლელია',c:'warn'};}
/* admin aggregate */
function tStats(t){const rec=tRecipients(t);let sent=rec.length,started=0,done=0,passed=0,failed=0,notstarted=0,expired=0,sumPct=0,doneCnt=0;
  rec.forEach(e=>{const st=tEmpStatus(t,e.id);if(st.k==='passed'){done++;passed++;}else if(st.k==='failed'){done++;failed++;}else if(st.k==='in_progress'){started++;}else if(st.k==='expired'){expired++;notstarted++;}else{notstarted++;}
    const fins=tDoneRuns(t.id,e.id).concat(tOpenRun(t.id,e.id)?[tOpenRun(t.id,e.id)]:[]).map(r=>tFinal(r,t)).filter(f=>f.ended);
    if(fins.length){sumPct+=Math.max(...fins.map(f=>f.pct));doneCnt++;}});
  return{sent,started,done,passed,failed,notstarted,expired,avg:doneCnt?Math.round(sumPct/doneCnt):0,rec}}

/* ===================== section tabs (surveys | tests) ===================== */
function tSecTabs(active){
  return `<div class="t-sectabs"><button class="${active==='surveys'?'on':''}" onclick="tGoSec('surveys')">გამოკითხვები</button><button class="${active==='tests'?'on':''}" onclick="tGoSec('tests')">ტესტირებები</button></div>`;}
function tGoSec(s){S._svSection=s;S._svMode=null;S._tMode=null;render()}

/* ===================== router ===================== */
function testsSection(){
  if(!tAdm()){
    if(S._tMode==='pre')return tPreStart(S._tId);
    if(S._tMode==='take')return tTakeView();
    if(S._tMode==='result')return tResultView(S._tRunId);
    if(S._tMode==='review')return tReviewView(S._tRunId);
    return tSecTabs('tests')+tEmpList();
  }
  if(S._tMode==='new')return tBuilder();
  if(S._tMode==='results')return tResults(S._tId);
  if(S._tMode==='detail')return tEmpDetail(S._tId,S._tDetEmp);
  return tSecTabs('tests')+tAdminList();
}

/* ---- small format helpers ---- */
function tFmtDate(iso){if(!iso)return '—';const d=iso.slice(0,10);return (typeof fmt==='function'?fmt(d):d)}
function tFmtDT(iso){if(!iso)return '—';return tFmtDate(iso)+' · '+hhmm(iso)}
function tSecStr(sec){sec=Math.max(0,Math.round(sec));const m=Math.floor(sec/60),s=sec%60;return m+' წთ '+(s<10?'0':'')+s+' წმ'}

/* ===================== EMPLOYEE ===================== */
function tEmpList(){const mine=col.tests.filter(t=>t.status==='active'&&tFor(t,S.emp.id)).sort((a,b)=>(b.at||'').localeCompare(a.at||''));
  const head=sxHero('📝','ტესტირებები','შენი ტესტები');
  if(!mine.length)return head+`<div class="sx-empty">ტესტი ჯერ არ არის</div>`;
  const cards=mine.map(t=>{const stt=tEmpStatus(t,S.emp.id);const left=tAttemptsLeft(t,S.emp.id);
    return `<div class="sx-c"><div class="sx-c-h"><span class="sx-c-ic" style="background:#EDE9FE;color:#7C3AED">📝</span><div class="sx-c-b"><div class="sx-c-ttl">${esc(t.title)} <span class="t-pill ${stt.c}">${stt.l}</span></div><div class="sx-c-sub">⏱ ${t.questions.length} კითხვა · ${t.durationMin} წუთი · ჩაბარება ${t.passPct}%</div></div></div>
     <div class="sx-c-ft"><div class="sx-chips"><span class="sx-chip">📅 ${tFmtDate(t.endAt)}</span>${(t.attempts||1)>1?`<span class="sx-chip">🔁 ${left}/${t.attempts}</span>`:''}</div><button class="sx-act" onclick="tOpen('${t.id}')">გახსნა ›</button></div></div>`}).join('');
  return head+sxSec('ჩემი ტესტები · '+mine.length)+`<div class="sx-list">${cards}</div>`;}
function tOpen(tid){const t=byId('tests',tid);if(!t)return;const open=tOpenRun(tid,S.emp.id);
  if(open&&!tFinal(open,t).ended){S._tMode='take';S._tId=tid;S._tRunId=open.id;S._tAns=Object.assign({},open.answers);S._tQ=0;render();return;}
  if(open&&tFinal(open,t).ended){S._tMode='result';S._tId=tid;S._tRunId=open.id;render();return;}
  const done=tDoneRuns(tid,S.emp.id);
  if(done.length){const best=done.reduce((a,b)=>b.pct>a.pct?b:a);S._tMode='result';S._tId=tid;S._tRunId=best.id;render();return;}
  S._tMode='pre';S._tId=tid;render();}

function tPreStart(tid){const t=byId('tests',tid);if(!t)return '<div class="card empty">ვერ მოიძებნა</div>';
  const left=tAttemptsLeft(t,S.emp.id);const closed=tClosed(t);const notyet=tNotYet(t);
  const revL={after:'დასრულებისთანავე',deadline:'ვადის გასვლის შემდეგ',never:'სწორი პასუხები არ გამოჩნდება'}[t.reveal||'after'];
  const back=`<div class="page-head"><div><button class="btn sm" onclick="S._tMode=null;render()">← ტესტირებები</button><h1>${esc(t.title)}</h1><p class="small muted">სახელობითი ტესტი</p></div></div>`;
  const row=(ic,l,v)=>`<div class="t-inforow"><span class="t-ico">${ic}</span><div><div class="small muted">${l}</div><b>${v}</b></div></div>`;
  const canStart=left>0&&!closed&&!notyet;
  let note='';if(closed)note='<div class="t-banner bad">ვადა გავიდა — ტესტის დაწყება აღარ შეიძლება.</div>';else if(notyet)note=`<div class="t-banner info">ტესტი იხსნება ${tFmtDT(t.startAt)}.</div>`;else if(left<=0)note='<div class="t-banner bad">მცდელობები ამოიწურა.</div>';
  const description=window.HRSimulation&&/^practice-test-(admin|manager|employee)$/.test(t.id)&&t.desc==='სატესტო დავალება'?'':t.desc;
  return back+`<div class="card">${description?`<p>${esc(description)}</p>`:''}
    <div class="t-infogrid">
     ${row('❓','კითხვების რაოდენობა',t.questions.length+' კითხვა')}
     ${row('⏱','დროის ლიმიტი',t.durationMin+' წუთი')}
     ${row('🎯','ჩაბარების მინიმუმი',t.passPct+'%')}
     ${row('📅','ბოლო ვადა',tFmtDate(t.endAt))}
     ${row('🔁','მცდელობა',left+' / '+((t.attempts||1)+tExtraAtt(t,S.emp.id)))}
     ${row('👁','სწორი პასუხები',revL)}
    </div>
    <div class="t-banner info">შედეგს ხედავთ თქვენ და უფლებამოსილი მმართველი.</div>
    ${note}
    <button class="btn primary" style="width:100%;margin-top:12px" ${canStart?'':'disabled'} onclick="tAskStart('${tid}')">ტესტის დაწყება</button>
   </div>`;}
function tAskStart(tid){openModal(`<div class="t-ask"><span class="t-ask-ic">⏱</span><h2>დავიწყოთ ტესტი?</h2><p>დაწყების შემდეგ დროის ათვლა დაიწყება.</p><div class="t-ask-b"><button class="btn primary" onclick="closeModal();tStart('${tid}')">დაწყება</button></div></div>`)}
async function tStart(tid){const t=byId('tests',tid);if(!t)return;if(!tWinOpen(t)){toast('ვადა გავიდა');return}
  let run=tOpenRun(tid,S.emp.id);
  if(window.HRSimulation){
    try{run=(await HRSimulation.quiz({kind:'start',testId:tid,runId:uid()})).run}
    catch{toast('ტესტი ვერ დაიწყო. გადაამოწმეთ ვადა და დარჩენილი მცდელობები.');return}
    S._tReview=null;
  }else if(run&&tFinal(run,t).ended)run=null;
  if(!run){if(tAttemptsLeft(t,S.emp.id)<=0){toast('მცდელობები ამოიწურა');return}
    const attemptNo=tDoneRuns(tid,S.emp.id).length+1;const id=uid();
    await dbSet('testruns',id,{id,testId:tid,employeeId:S.emp.id,attemptNo,status:'in_progress',startedAt:tNow(),answers:{},total:t.questions.length});
    run=byId('testruns',id);}
  S._tMode='take';S._tId=tid;S._tRunId=run.id;S._tAns=Object.assign({},run.answers||{});S._tQ=0;render();}

function tTakeView(){const t=byId('tests',S._tId);const run=byId('testruns',S._tRunId);if(!t||!run)return '<div class="card empty">ვერ მოიძებნა</div>';
  if(tFinal(run,t).ended){S._tMode='result';render();return '';}
  S._tAns=S._tAns||{};const i=Math.min(S._tQ||0,t.questions.length-1);const q=t.questions[i];const total=t.questions.length;
  const answered=Object.keys(S._tAns).filter(k=>S._tAns[k]!=null&&S._tAns[k]!=='').length;const pct=Math.round(answered/total*100);
  const rem=tRemainSec(run,t);
  const opts=q.options.map((o,oi)=>`<button class="t-opt ${String(S._tAns[q.id])===String(oi)?'on':''}" onclick="tPick('${q.id}',${oi})"><span class="t-rad"></span><span style="flex:1">${esc(o)}</span></button>`).join('');
  const qnav=`<div class="t-qnav">${t.questions.map((qq,qi)=>`<button class="${qi===i?'cur':(S._tAns[qq.id]!=null&&S._tAns[qq.id]!==''?'done':'')}" onclick="S._tQ=${qi};render()">${qi+1}</button>`).join('')}</div>`;
  return `<div class="page-head"><h1>${esc(t.title)}</h1></div>
   <div class="card t-takehd"><div class="t-prog"><div class="row spread"><span class="small muted">კითხვა ${i+1} / ${total}</span><span class="small muted">${pct}%</span></div><div class="t-bar"><span style="width:${pct}%"></span></div></div><div class="t-timer ${rem<=60?'low':''}" id="t-timer">⏱ ${tSecStr(rem)}</div></div>
   <div class="card"><div class="t-qtext">${esc(q.text)}</div><p class="t-hint">აირჩიეთ ერთი პასუხი</p><div class="t-opts">${opts}</div>${String(S._tAns[q.id]??'')!==''?'<div class="t-saved">✓ პასუხი შენახულია</div>':''}</div>
   ${qnav}
   <div class="t-foot2"><button class="btn" ${i===0?'disabled':''} onclick="tNavQ(-1)">‹ წინა</button>${i<total-1?`<button class="btn primary" onclick="tNavQ(1)">შემდეგი ›</button>`:`<button class="btn primary" onclick="tFinishAsk()">ტესტის დასრულება</button>`}</div>
   <div style="text-align:center;margin-top:8px"><button class="btn sm ghost" onclick="tFinishAsk()">ტესტის დასრულება</button></div>`;}
function tNavQ(d){const t=byId('tests',S._tId);S._tQ=Math.max(0,Math.min((S._tQ||0)+d,t.questions.length-1));render();window.scrollTo(0,0)}
async function tPick(qid,oi){
  if(window.HRSimulation){
    const runId=S._tRunId;
    try{
      const {run}=await HRSimulation.quiz({kind:'answer',runId,questionId:qid,option:oi});
      if(S._tRunId!==runId||S._tMode!=='take')return;
      S._tAns={...run.answers};
      if(run.status==='done')S._tMode='result';
      render();
    }catch{toast('პასუხი ვერ შეინახა. სცადეთ ხელახლა.')}
    return;
  }
  S._tAns=S._tAns||{};S._tAns[qid]=oi;
  const run=byId('testruns',S._tRunId);if(run&&run.status==='in_progress')await dbSet('testruns',run.id,{...run,answers:Object.assign({},run.answers,{[qid]:oi})});
  render();}
function tFinishAsk(){const t=byId('tests',S._tId);const blank=t.questions.filter(q=>S._tAns[q.id]==null||S._tAns[q.id]==='').length;
  if(blank>0){openModal(`<div class="t-ask"><span class="t-ask-ic">❓</span><h2>დავასრულოთ ტესტი?</h2><p>${blank} კითხვა უპასუხოდ დარჩა. დასრულების შემდეგ პასუხებს ვეღარ შეცვლით.</p><div class="t-ask-b"><button class="btn" onclick="closeModal()">კითხვებთან დაბრუნება</button><button class="btn primary" onclick="closeModal();tSubmit(false)">დასრულება</button></div></div>`);return}
  openModal(`<div class="t-ask"><span class="t-ask-ic">✓</span><h2>დავასრულოთ ტესტი?</h2><p>დასრულების შემდეგ პასუხებს ვეღარ შეცვლით.</p><div class="t-ask-b"><button class="btn primary" onclick="closeModal();tSubmit(false)">დასრულება</button></div></div>`)}
async function tSubmit(auto){const run=byId('testruns',S._tRunId);if(!run)return;const t=byId('tests',run.testId);if(!t)return;
  if(run.status==='done'){S._tMode='result';render();return;}
  if(window.HRSimulation){
    try{
      const result=await HRSimulation.quiz({kind:auto?'expire':'finish',runId:run.id});
      if(S._tRunId===run.id&&result.run.status==='done'){S._tMode='result';S._tAns=null;render()}
    }catch{toast('შედეგი ვერ შეინახა. სცადეთ ხელახლა.')}
    return;
  }
  const answers=auto?(run.answers||{}):(S._tAns||run.answers||{});const sc=tScore(t,answers);
  const started=new Date(run.startedAt).getTime();const endTs=auto?tDeadlineTs(run,t):Date.now();const timeSpentSec=Math.max(0,Math.round((Math.min(endTs,Date.now())-started)/1000));
  await dbSet('testruns',run.id,{...run,answers,status:'done',endedAt:new Date(endTs).toISOString(),correct:sc.correct,wrong:sc.wrong,blank:sc.blank,total:sc.total,pct:sc.pct,passed:sc.passed,autoSubmit:!!auto,timeSpentSec});
  S._tMode='result';S._tAns=null;render();}

function tResultView(runId){const run=byId('testruns',runId);if(!run)return '<div class="card empty">ვერ მოიძებნა</div>';const t=byId('tests',run.testId);if(!t)return '<div class="card empty">ტესტი წაიშალა</div>';
  const f=tFinal(run,t);const left=tAttemptsLeft(t,S.emp.id);const showReview=tCanReveal(t);
  const back=`<div class="page-head"><div><button class="btn sm" onclick="S._tMode=null;render()">← ტესტირებები</button><h1>ტესტი დასრულებულია</h1><p class="small muted">${esc(t.title)}</p></div></div>`;
  const ring=tRing(f.pct,f.passed);
  const cell=(ic,l,v)=>`<div class="t-cell"><span class="t-ico">${ic}</span><div><div class="small muted">${l}</div><b>${v}</b></div></div>`;
  return back+`<div class="card t-rescard"><div class="t-reshead">${ring}<div class="t-resinfo"><span class="t-pill ${f.passed?'ok':'bad'} big">${f.passed?'✓ ჩაბარებულია':'✕ ვერ ჩააბარა'}</span><p class="small muted">${f.passed?'გილოცავთ! თქვენ ჩააბარეთ ტესტი.':'სამწუხაროდ, შედეგი ჩაბარების ზღვარზე ნაკლებია.'}${f.auto?'<br>⏱ ავტომატურად დასრულდა — დრო ამოიწურა.':''}</p></div></div>
    <div class="t-resgrid">${cell('✅','სწორი',f.correct)}${cell('✕','არასწორი',f.wrong)}${cell('❓','უპასუხო',f.blank)}${cell('⏱','დრო',tSecStr(f.timeSpentSec||0))}${cell('🎯','საჭირო',t.passPct+'%')}${cell('📊','შედეგი',f.correct+' / '+f.total)}</div>
   </div>
   ${tRevealNote(t)}
   <div class="t-foot2">${showReview?`<button class="btn primary" onclick="tOpenReview('${run.id}')">👁 პასუხების ნახვა</button>`:'<span></span>'}${(left>0&&tWinOpen(t))?`<button class="btn" onclick="tAskStart('${t.id}')">თავიდან ცდა · ${left}</button>`:''}</div>`;}
function tRing(pct,ok){return `<div class="t-ring ${ok?'ok':'bad'}"><svg viewBox="0 0 36 36"><circle class="bg" cx="18" cy="18" r="16"/><circle class="v" cx="18" cy="18" r="16" pathLength="100" style="stroke-dasharray:${pct} 100"/></svg><div class="t-ring-c">${pct}%</div></div>`}
function tCanReveal(t){if(t.reveal==='never')return false;if(t.reveal==='deadline')return tClosed(t);return true}
function tRevealNote(t){if(t.reveal==='after')return '';if(t.reveal==='never')return '<div class="t-banner info">სწორი პასუხები ამ ტესტში არ ჩანს.</div>';
  return tClosed(t)?'':`<div class="t-banner info">სწორი პასუხები გამოჩნდება ვადის გასვლის შემდეგ (${tFmtDate(t.endAt)}).</div>`}
async function tOpenReview(runId){
  if(window.HRSimulation){
    try{
      const {questions}=await HRSimulation.quiz({kind:'review',runId});
      if(S._tRunId!==runId||S._tMode!=='result')return;
      S._tReview={runId,questions};
    }catch{toast('პასუხების ნახვა ამჟამად მიუწვდომელია.');return}
  }
  S._tMode='review';render();
}
function tReviewView(runId){const run=byId('testruns',runId);if(!run)return '<div class="card empty">ვერ მოიძებნა</div>';const t=byId('tests',run.testId);if(!t)return '<div class="card empty">ტესტი წაიშალა</div>';
  if(!tCanReveal(t)){S._tMode='result';render();return '';}
  const back=`<div class="page-head"><div><button class="btn sm" onclick="S._tMode='result';render()">← უკან</button><h1>პასუხების ნახვა</h1><p class="small muted">${esc(t.title)}</p></div></div>`;
  const f=tFinal(run,t);
  const questions=window.HRSimulation?(S._tReview?.runId===runId?S._tReview.questions:[]):t.questions;
  const body=questions.map((q,i)=>{const chosen=run.answers?run.answers[q.id]:null;const blank=chosen==null||chosen==='';const ok=!blank&&Number(chosen)===Number(q.correct);
    const mark=blank?`<span class="t-pill mut">უპასუხო</span>`:ok?`<span class="t-pill ok">✓ სწორია</span>`:`<span class="t-pill bad">✕ არასწორია</span>`;
    const yours=blank?'<div class="t-rev-opt mut">— არ გიპასუხავთ —</div>':`<div class="t-rev-opt ${ok?'ok':'bad'}"><span class="t-rad on"></span>${esc(q.options[chosen]??'')}</div>`;
    const corr=(!ok)?`<div class="small muted" style="margin-top:8px">სწორი პასუხი</div><div class="t-rev-opt ok"><span class="t-rad on"></span>${esc(q.options[q.correct]??'')}</div>`:'';
    const exp=q.explain?`<div class="t-explain">${esc(q.explain)}</div>`:'';
    return `<div class="card t-revq"><div class="t-qh"><span class="t-qn">${i+1}</span><b style="flex:1">${esc(q.text)}</b>${mark}</div><div class="small muted" style="margin:10px 0 4px">თქვენი პასუხი</div>${yours}${corr}${exp}</div>`}).join('');
  return back+`<div class="card t-revtop"><b>${f.correct} / ${f.total} · ${f.pct}%</b><span class="t-pill ${f.passed?'ok':'bad'}">${f.passed?'ჩაბარებულია':'ვერ ჩააბარა'}</span></div>${body}<button class="btn" style="width:100%;margin-top:4px" onclick="S._tMode='result';render()">უკან</button>`;}

/* ===================== ADMIN: list ===================== */
function tAdminList(){const list=col.tests.slice().sort((a,b)=>(b.at||'').localeCompare(a.at||''));
  const head=sxHero('📝','ტესტირებები','თანამშრომლების ცოდნის შეფასება')+`<button class="sx-new" onclick="tNew()">+ <span>ახალი ტესტი</span></button>`;
  if(!list.length)return head+`<div class="sx-empty">ჯერ არ შექმნილა ტესტი — დააჭირე „+ ახალი ტესტი“</div>`;
  const cards=list.map(t=>{const st=tStats(t);const pill=t.status==='draft'?'<span class="sx-pill mut">მონახაზი</span>':'<span class="sx-pill ok">აქტიური</span>';
    const act=t.status==='active'?`<button class="sx-act" onclick="tGoResults('${t.id}')">შედეგები ›</button>`:`<button class="sx-act" onclick="tEdit('${t.id}')">რედაქტირება ›</button>`;
    return `<div class="sx-c"><div class="sx-c-h"><span class="sx-c-ic" style="background:#EDE9FE;color:#7C3AED">📝</span><div class="sx-c-b"><div class="sx-c-ttl">${esc(t.title)} ${pill}</div><div class="sx-c-sub">⏱ ${t.questions.length} კითხვა · ${t.durationMin} წუთი · ჩაბარება ${t.passPct}%</div></div>${tCanManageQuiz(t)?`<button class="sx-kebab" onclick="tDuplicate('${t.id}')" title="დუბლირება">⧉</button><button class="sx-kebab" onclick="tDelete('${t.id}')" title="წაშლა">⋮</button>`:''}</div>
     <div class="sx-c-ft"><div class="sx-chips"><span class="sx-chip">👥 ${t.status==='draft'?'0':st.done+'/'+st.sent} დაასრულა</span>${t.status==='active'?`<span class="sx-chip">📅 ${tFmtDate(t.endAt)}</span>`:''}</div>${act}</div></div>`}).join('');
  return head+sxSec('ტესტები · '+list.length)+`<div class="sx-list">${cards}</div>`;}
function tGoResults(tid){S._tMode='results';S._tId=tid;S._tResFilter={};render()}
function tNew(){S._tDraft={title:'',desc:'',rmode:'all',units:[],emps:[],startAt:tDefStart(),endAt:tDefEnd(),durationMin:20,passPct:70,attempts:1,reveal:'deadline',questions:[tBlankQ()]};S._tId=null;S._tStep=1;S._tMode='new';render()}
function tBlankQ(){return{id:uid(),text:'',options:['','','',''],correct:0,explain:''}}
function tDefStart(){if(window.HRSimulation){const d=new Date(Date.now()+4*3600000);d.setUTCMinutes(0,0,0);return d.toISOString().slice(0,16)}const d=new Date();d.setMinutes(0,0,0);return tLocalISO(d)}
function tDefEnd(){if(window.HRSimulation){const d=new Date(Date.now()+4*3600000);d.setUTCDate(d.getUTCDate()+5);d.setUTCHours(18,0,0,0);return d.toISOString().slice(0,16)}const d=new Date();d.setDate(d.getDate()+5);d.setHours(18,0,0,0);return tLocalISO(d)}
function tLocalISO(d){const p=n=>(n<10?'0':'')+n;return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes())}
function tEdit(tid){const t=byId('tests',tid);if(!t)return;if(t.status!=='draft'){toast('გაგზავნილი ტესტი არ რედაქტირდება — გააკეთე დუბლირება');return}
  S._tDraft=JSON.parse(JSON.stringify(t));S._tDraft.questions=S._tDraft.questions.map(q=>({options:['',''],explain:'',...q}));S._tId=tid;S._tStep=1;S._tMode='new';render()}
async function tDuplicate(tid){const t=byId('tests',tid);if(!t)return;const id=uid();const copy=JSON.parse(JSON.stringify(t));
  copy.id=id;copy.status='draft';copy.version=(t.version||1)+1;copy.title=t.title.replace(/\s*\(ვერსია \d+\)$/,'')+' (ვერსია '+copy.version+')';copy.by=S.emp.id;copy.at=tNow();
  await dbSet('tests',id,copy);S._tDraft=JSON.parse(JSON.stringify(copy));S._tId=id;S._tStep=1;S._tMode='new';toast('შეიქმნა დუბლიკატი (მონახაზი)');render()}
function tDelete(tid){const t=byId('tests',tid);if(!t||!canManage())return;askYes('წავშალო ტესტი და ყველა შედეგი?',async()=>{for(const r of col.testruns.filter(x=>x.testId===tid))await dbDel('testruns',r.id);for(const nt of col.notifications.filter(x=>x.testId===tid))await dbDel('notifications',nt.id);await dbDel('tests',tid);S._tMode=null;S._tId=null;toast('წაიშალა');render()})}

/* ===================== ADMIN: builder wizard ===================== */
function tBuilder(){const d=S._tDraft;const step=S._tStep||1;
  const steps=[['1','ინფორმაცია'],['2','კითხვები'],['3','პირობები'],['4','გაგზავნა']];
  const head=`<div class="page-head"><div><button class="btn sm" onclick="tBuilderExit()">← უკან</button><h1>ახალი ტესტი</h1></div></div>
   <div class="t-stepper">${steps.map(([n,l])=>`<div class="t-step ${step==+n?'cur':(step>+n?'done':'')}"><span class="t-stepn">${step>+n?'✓':n}</span><small>${l}</small></div>`).join('<i class="t-stepline"></i>')}</div>`;
  let body;
  if(step===1)body=tStep1(d);else if(step===2)body=tStep2(d);else if(step===3)body=tStep3(d);else body=tStep4(d);
  const nav=`<div class="t-foot2">${step>1?`<button class="btn" onclick="tStepGo(${step-1})">‹ უკან</button>`:'<span></span>'}
    ${step<4?`<button class="btn primary" onclick="tStepNext()">შემდეგი ›</button>`:`<button class="btn primary" onclick="tSendAsk()">✈ ტესტის გაგზავნა</button>`}</div>
    <div style="text-align:center;margin-top:8px"><button class="btn sm ghost" onclick="tSave(false)">💾 მონახაზად შენახვა</button></div>`;
  return head+body+nav;}
function tBuilderExit(){S._tMode=null;S._tDraft=null;render()}
function tStepGo(n){S._tStep=n;render();window.scrollTo(0,0)}
function tStepNext(){const d=S._tDraft;const s=S._tStep||1;
  if(s===1){if(!d.title.trim()){toast('ჩაწერე ტესტის დასახელება');return}}
  if(s===2){for(const q of d.questions){if(!q.text.trim()){toast('ყველა კითხვას ჭირდება ტექსტი');return}const opts=q.options.filter(o=>o.trim());if(opts.length<2){toast('ყველა კითხვას მინ. 2 პასუხი');return}if(q.correct==null||!String(q.options[q.correct]||'').trim()){toast('მონიშნე სწორი პასუხი თითო კითხვაში');return}}}
  if(s===3){if(!tRecCount(d)){toast('აირჩიე მიმღები თანამშრომლები');return}if(!d.endAt){toast('მიუთითე ბოლო ვადა');return}}
  tStepGo(s+1)}
function tRecCount(d){if(d.rmode==='units')return activeEmps().filter(e=>(d.units||[]).includes(e.unitId)).length;if(d.rmode==='emps')return (d.emps||[]).length;return activeEmps().length}

function tStep1(d){return `<div class="card"><label class="sw-l">ტესტის დასახელება *</label><input class="sv-in" value="${esc(d.title)}" oninput="S._tDraft.title=this.value" placeholder="მაგ.: მომხმარებელთან ურთიერთობის წესები">
   <label class="sw-l" style="margin-top:12px">მოკლე აღწერა</label><textarea class="sv-ta" oninput="S._tDraft.desc=this.value" placeholder="მაგ.: ტესტი ამოწმებს მომსახურების ძირითადი წესების ცოდნას.">${esc(d.desc||'')}</textarea></div>`;}

function tStep2(d){const qCard=(q,i)=>`<div class="t-qedit"><div class="row spread" style="margin-bottom:8px"><span class="t-qn">${i+1}</span><div class="actions"><button class="btn sm" ${i===0?'disabled':''} onclick="tMoveQ(${i},-1)">↑</button><button class="btn sm" ${i===d.questions.length-1?'disabled':''} onclick="tMoveQ(${i},1)">↓</button><button class="btn sm danger" ${d.questions.length<=1?'disabled':''} onclick="tDelQ('${q.id}')">🗑</button></div></div>
   <input class="sv-in" value="${esc(q.text)}" oninput="tQText('${q.id}',this.value)" placeholder="კითხვის ტექსტი">
   <p class="t-hint" style="margin:10px 0 6px">მონიშნე სწორი პასუხი</p>
   <div class="t-qopts">${q.options.map((o,oi)=>`<div class="t-qopt ${q.correct===oi?'correct':''}"><button class="t-corr ${q.correct===oi?'on':''}" onclick="tSetCorrect('${q.id}',${oi})" title="სწორი პასუხი"><span class="t-rad"></span></button><span class="t-olet2">${'ABCDEFGH'[oi]||''}</span><input class="sv-in" value="${esc(o)}" oninput="tQOpt('${q.id}',${oi},this.value)" placeholder="პასუხი ${oi+1}">${q.options.length>2?`<button class="btn sm" onclick="tDelOpt('${q.id}',${oi})">✕</button>`:''}</div>`).join('')}
    ${q.options.length<8?`<button class="btn sm" style="margin-top:4px" onclick="tAddOpt('${q.id}')">+ პასუხის დამატება</button>`:''}</div>
   <details class="t-exp"><summary>განმარტება (არასავალდებულო)</summary><textarea class="sv-ta" oninput="tQExp('${q.id}',this.value)" placeholder="აიხსენით სწორი პასუხი...">${esc(q.explain||'')}</textarea></details></div>`;
  return `<div class="card"><div class="row spread" style="margin-bottom:10px"><h3 style="margin:0">კითხვები</h3><span class="pill n">${d.questions.length}</span></div>
   ${d.questions.map(qCard).join('')}
   <button class="btn" style="width:100%;margin-top:4px" onclick="tAddQ()">+ კითხვის დამატება</button></div>`;}
function tAddQ(){S._tDraft.questions.push(tBlankQ());render()}
function tDelQ(id){S._tDraft.questions=S._tDraft.questions.filter(q=>q.id!==id);render()}
function tMoveQ(i,dir){const a=S._tDraft.questions;const j=i+dir;if(j<0||j>=a.length)return;const tmp=a[i];a[i]=a[j];a[j]=tmp;render()}
function tQText(id,v){const q=S._tDraft.questions.find(x=>x.id===id);if(q)q.text=v}
function tQOpt(id,oi,v){const q=S._tDraft.questions.find(x=>x.id===id);if(q)q.options[oi]=v}
function tQExp(id,v){const q=S._tDraft.questions.find(x=>x.id===id);if(q)q.explain=v}
function tSetCorrect(id,oi){const q=S._tDraft.questions.find(x=>x.id===id);if(q){q.correct=oi;render()}}
function tAddOpt(id){const q=S._tDraft.questions.find(x=>x.id===id);if(q&&q.options.length<8){q.options.push('');render()}}
function tDelOpt(id,oi){const q=S._tDraft.questions.find(x=>x.id===id);if(q&&q.options.length>2){q.options.splice(oi,1);if(q.correct>=q.options.length)q.correct=0;else if(q.correct>oi)q.correct--;render()}}

function tStep3(d){const units=(typeof manageUnits==='function'?manageUnits():col.units).filter(u=>u.type!=='org');
  const pool=tPickPool();const q=(S._tEmpQ||'').toLowerCase();
  const rec=`<div class="card"><h3 style="margin:0 0 10px">ვის გავუგზავნოთ?</h3>
    <div class="t-rmode">${[['all','👥 ყველა თანამშრომელი'],['units','🏢 ობიექტების მიხედვით'],['emps','🧑 თანამშრომლების არჩევა']].map(([v,l])=>`<button class="t-rbtn ${d.rmode===v?'on':''}" onclick="S._tDraft.rmode='${v}';render()"><span class="t-rad"></span>${l}</button>`).join('')}</div>
    ${d.rmode==='units'?`<div class="t-checks">${units.map(u=>`<label class="t-check"><input type="checkbox" ${(d.units||[]).includes(u.id)?'checked':''} onchange="tToggleUnit('${u.id}')"> ${esc(unitName(u.id))}</label>`).join('')||'<div class="small muted">ობიექტი არ არის</div>'}</div>`:''}
    ${d.rmode==='emps'?`<input class="sv-in" placeholder="🔍 თანამშრომლის ძიება" value="${esc(S._tEmpQ||'')}" oninput="S._tEmpQ=this.value;render()"><div class="t-checks" style="max-height:260px;overflow:auto">${pool.filter(e=>!q||empName(e).toLowerCase().includes(q)).map(e=>`<label class="t-check"><input type="checkbox" ${(d.emps||[]).includes(e.id)?'checked':''} onchange="tToggleEmp('${e.id}')"> ${esc(empName(e))} <span class="small muted">· ${esc(unitName(e.unitId))}</span></label>`).join('')}</div>`:''}
    <div class="t-reccount">არჩეულია ${tRecCount(d)} თანამშრომელი</div></div>`;
  const sel=(l,field,arr)=>`<label class="sw-l">${l}</label><select class="sv-in" onchange="S._tDraft.${field}=${(field==='durationMin'||field==='passPct'||field==='attempts')?'+this.value':'this.value'};render()">${arr.map(o=>{const v=Array.isArray(o)?o[0]:o;const lab=Array.isArray(o)?o[1]:o;return `<option value="${v}" ${String(d[field])===String(v)?'selected':''}>${lab}</option>`}).join('')}</select>`;
  const cond=`<div class="card"><h3 style="margin:0 0 10px">ტესტის პირობები</h3>
    <div class="t-grid2"><div><label class="sw-l">დაწყება</label><input type="datetime-local" class="sv-in" value="${d.startAt||''}" onchange="S._tDraft.startAt=this.value"></div>
     <div><label class="sw-l">დასრულება *</label><input type="datetime-local" class="sv-in" value="${d.endAt||''}" onchange="S._tDraft.endAt=this.value"></div></div>
    <div class="t-grid2" style="margin-top:10px"><div>${sel('ხანგრძლივობა','durationMin',T_DUR.map(n=>[n,n+' წუთი']))}</div><div>${sel('ჩაბარების მინიმუმი','passPct',T_PASS.map(n=>[n,n+'%']))}</div></div>
    <div class="t-grid2" style="margin-top:10px"><div>${sel('მცდელობების რაოდენობა','attempts',T_ATT)}</div><div>${sel('სწორი პასუხების ჩვენება','reveal',T_REVEAL)}</div></div></div>`;
  return rec+cond;}
function tToggleUnit(id){const a=S._tDraft.units=S._tDraft.units||[];const i=a.indexOf(id);if(i<0)a.push(id);else a.splice(i,1);render()}
function tToggleEmp(id){const a=S._tDraft.emps=S._tDraft.emps||[];const i=a.indexOf(id);if(i<0)a.push(id);else a.splice(i,1);render()}

function tStep4(d){const n=tRecCount(d);const revL={after:'დასრულებისთანავე',deadline:'ვადის გასვლის შემდეგ',never:'არ ეჩვენოს'}[d.reveal];
  const miss=tValidate(d);
  const row=(l,v)=>`<div class="t-sumrow"><span class="small muted">${l}</span><b>${v}</b></div>`;
  return `<div class="card"><h3 style="margin:0 0 10px">ტესტის მიმოხილვა</h3>
   ${row('დასახელება',esc(d.title)||'—')}${row('კითხვები',d.questions.length)}${row('მიმღებები',n+' თანამშრომელი')}${row('დრო',d.durationMin+' წუთი')}${row('ჩაბარება',d.passPct+'%')}${row('მცდელობა',d.attempts)}${row('ბოლო ვადა',tFmtDate(d.endAt))}${row('სწორი პასუხები',revL)}</div>
   ${miss.length?`<div class="card t-missing"><b>⚠ შესავსებია:</b><ul>${miss.map(m=>`<li>${m}</li>`).join('')}</ul></div>`:`<div class="card t-ready"><span class="t-ready-ic">✈</span><div><b>გავაგზავნოთ ტესტი?</b><p class="small muted">ტესტს მიიღებს ${n} თანამშრომელი. დარწმუნდით, რომ ყველა დეტალი სწორად არის მითითებული.</p></div></div>`}`;}
function tValidate(d){const m=[];if(!d.title.trim())m.push('ტესტის დასახელება');if(!d.questions.length)m.push('მინიმუმ ერთი კითხვა');
  d.questions.forEach((q,i)=>{if(!q.text.trim())m.push('კითხვა '+(i+1)+': ტექსტი');else{if(q.options.filter(o=>o.trim()).length<2)m.push('კითხვა '+(i+1)+': მინ. 2 პასუხი');if(q.correct==null||!String(q.options[q.correct]||'').trim())m.push('კითხვა '+(i+1)+': სწორი პასუხი');}});
  if(!tRecCount(d))m.push('მიმღები თანამშრომლები');if(!d.endAt)m.push('ბოლო ვადა');else if(tMs(d.endAt)<=Date.now())m.push('ბოლო ვადა უკვე გასულია — მიუთითე მომავალი თარიღი');if(d.startAt&&d.endAt&&tMs(d.startAt)>=tMs(d.endAt))m.push('დაწყება ბოლო ვადის შემდეგაა');if(!d.durationMin)m.push('დრო');if(!d.passPct)m.push('ჩაბარების პროცენტი');return m;}
function tSendAsk(){const d=S._tDraft;const miss=tValidate(d);if(miss.length){S._tStep=4;toast('შეავსე ყველა საჭირო ველი');render();return;}
  const n=tRecCount(d);openModal(`<div class="t-ask"><span class="t-ask-ic">✈</span><h2>გავაგზავნოთ ტესტი?</h2><p>ნამდვილად გსურთ ტესტის გაგზავნა არჩეულ თანამშრომლებთან?</p><div class="t-ask-tags"><span class="t-ask-tag">👥 ${n} თანამშრომელი</span><span class="t-ask-tag">📅 ${tFmtDate(d.endAt)}</span></div><div class="t-ask-b"><button class="btn" onclick="closeModal()">არა</button><button class="btn primary" onclick="closeModal();tSave(true)">კი, გაგზავნა</button></div></div>`)}
async function tSave(send){const d=S._tDraft;if(!d.title.trim()){toast('ჩაწერე დასახელება');S._tStep=1;render();return}
  if(send){const miss=tValidate(d);if(miss.length){S._tStep=4;toast('შეავსე ყველა საჭირო ველი');render();return}}
  const id=(S._tId&&byId('tests',S._tId))?S._tId:uid();const existed=byId('tests',id);
  const clean={id,title:d.title.trim(),desc:(d.desc||'').trim(),rmode:d.rmode||'all',units:d.rmode==='units'?(d.units||[]):[],emps:d.rmode==='emps'?(d.emps||[]):[],
    startAt:d.startAt||'',endAt:d.endAt||'',durationMin:+d.durationMin||20,passPct:+d.passPct||70,attempts:+d.attempts||1,reveal:d.reveal||'deadline',
    questions:d.questions.map(q=>{const opts=q.options.map(o=>o.trim()).filter(o=>o!=='');let corr=q.correct||0;const corrText=(q.options[q.correct]||'').trim();corr=Math.max(0,opts.indexOf(corrText));return{id:q.id,text:q.text.trim(),options:opts,correct:corr<0?0:corr,explain:(q.explain||'').trim()}}),
    status:send?'active':'draft',version:existed?(existed.version||1):1,by:(existed&&existed.by)||S.emp.id,at:(existed&&existed.at)||tNow(),upAt:tNow()};
  await dbSet('tests',id,clean);
  if(send){const t=byId('tests',id);S._noSms=true;try{for(const e of tRecipients(t))await notify(e.id,`📝 ახალი ტესტი: ${t.title}`,'info',{testId:id})}finally{S._noSms=false}
    S._tDraft=null;S._tMode='results';S._tId=id;S._tResFilter={};render();openModal(`<div class="t-sent"><span class="t-sent-ic">✈</span><h2>ტესტი გაიგზავნა</h2><p>„${esc(t.title)}“ გაეგზავნა <b>${tRecipients(t).length}</b> თანამშრომელს.</p><button class="btn primary" onclick="closeModal()">კარგი</button></div>`)}
  else{S._tDraft=null;S._tMode=null;toast('მონახაზი შენახულია');render()}}

/* ===================== ADMIN: results ===================== */
function tResults(tid){const t=byId('tests',tid);if(!t)return '<div class="card empty">ვერ მოიძებნა</div>';const st=tStats(t);const f=S._tResFilter||{};
  const emps=tVisibleEmps(t).filter(e=>{const s=tEmpStatus(t,e.id);if(f.unit&&e.unitId!==f.unit)return false;if(f.status&&s.k!==f.status)return false;if(f.q&&!empName(e).toLowerCase().includes(f.q.toLowerCase()))return false;return true});
  const units=[...new Set(tRecipients(t).map(e=>e.unitId))];
  const head=`<div class="page-head"><div><button class="btn sm" onclick="S._tMode=null;render()">← ტესტირებები</button><h1>ტესტის შედეგები</h1><p class="small muted">${esc(t.title)}</p></div><button class="btn sm" onclick="tExport('${tid}')">⬇ Excel-ში</button></div>`;
  const kpi=`<div class="t-kpis"><div class="t-kpi"><span class="t-ico">✈</span><div><b>${st.sent}</b><small>გაეგზავნა</small></div></div><div class="t-kpi"><span class="t-ico">✅</span><div><b>${st.done}</b><small>დაასრულა</small></div></div><div class="t-kpi ok"><span class="t-ico">🎓</span><div><b>${st.passed}</b><small>ჩააბარა</small></div></div><div class="t-kpi bad"><span class="t-ico">✕</span><div><b>${st.failed}</b><small>ვერ ჩააბარა</small></div></div></div>
   <div class="t-kpis"><div class="t-kpi"><span class="t-ico">⏳</span><div><b>${st.started}</b><small>მიმდინარე</small></div></div><div class="t-kpi"><span class="t-ico">◻</span><div><b>${st.notstarted-st.expired}</b><small>არ დაუწყია</small></div></div><div class="t-kpi"><span class="t-ico">⌛</span><div><b>${st.expired}</b><small>ვადაგასული</small></div></div><div class="t-kpi"><span class="t-ico">📊</span><div><b>${st.avg}%</b><small>საშუალო</small></div></div></div>`;
  const filters=`<div class="card t-filters"><select class="sv-in" onchange="tResF('status',this.value)"><option value="">ყველა სტატუსი</option>${[['passed','ჩააბარა'],['failed','ვერ ჩააბარა'],['in_progress','მიმდინარე'],['todo','არ დაუწყია'],['expired','ვადაგასული']].map(([v,l])=>`<option value="${v}" ${f.status===v?'selected':''}>${l}</option>`).join('')}</select>
    <select class="sv-in" onchange="tResF('unit',this.value)"><option value="">ყველა ობიექტი</option>${units.map(u=>`<option value="${u}" ${f.unit===u?'selected':''}>${esc(unitName(u))}</option>`).join('')}</select>
    <input class="sv-in" placeholder="🔍 თანამშრომელი" value="${esc(f.q||'')}" oninput="tResF('q',this.value)"></div>`;
  const rows=emps.map(e=>{const s=tEmpStatus(t,e.id);const best=tDoneRuns(t.id,e.id).concat(tOpenRun(t.id,e.id)?[tOpenRun(t.id,e.id)]:[]).map(r=>({r,f:tFinal(r,t)})).filter(x=>x.f.ended).sort((a,b)=>b.f.pct-a.f.pct)[0];
    const score=best?`${best.f.correct} / ${best.f.total}`:'—';const pct=best?best.f.pct+'%':'—';const time=best?tSecStr(best.f.timeSpentSec||0):'—';
    return `<button class="t-row btnlike" ${best?`onclick="tGoDetail('${t.id}','${e.id}')"`:''}><span class="t-rava">${(empName(e)||'?').slice(0,1)}</span><div style="flex:1;min-width:0;text-align:left"><b>${esc(empName(e))}</b><div class="small muted">${esc(unitName(e.unitId))}</div></div><div class="t-rsc"><b>${pct}</b><small>${score} · ${time}</small></div><span class="t-pill ${s.c}">${s.l}</span></button>`}).join('');
  return head+kpi+filters+`<div class="card t-rowwrap"><div class="small muted" style="margin-bottom:8px">სულ ${emps.length} თანამშრომელი</div>${rows||'<div class="empty">ვერავინ მოიძებნა</div>'}</div>`;}
function tResF(k,v){S._tResFilter=S._tResFilter||{};S._tResFilter[k]=v;render()}
function tGoDetail(tid,eid){S._tMode='detail';S._tId=tid;S._tDetEmp=eid;render()}

function tEmpDetail(tid,eid){const t=byId('tests',tid);const e=byId('employees',eid);if(!t||!e)return '<div class="card empty">ვერ მოიძებნა</div>';
  const runs=tRuns(tid,eid).map(r=>({r,f:tFinal(r,t)})).filter(x=>x.f.ended);
  const back=`<div class="page-head"><div><button class="btn sm" onclick="S._tMode='results';render()">← შედეგების სია</button><h1>${esc(empName(e))}</h1><p class="small muted">📍 ${esc(unitName(e.unitId))} · ${esc(t.title)}</p></div></div>`;
  if(!runs.length)return back+`<div class="card empty">ამ თანამშრომელს ტესტი ჯერ არ დაუსრულებია</div>`;
  const best=runs.slice().sort((a,b)=>b.f.pct-a.f.pct)[0];const run=best.r;const f=best.f;
  const ring=tRing(f.pct,f.passed);
  const cell=(ic,l,v)=>`<div class="t-cell"><span class="t-ico">${ic}</span><div><div class="small muted">${l}</div><b>${v}</b></div></div>`;
  const qs=(tCanManageQuiz(t)?t.questions:[]).map((q,i)=>{const chosen=run.answers?run.answers[q.id]:null;const blank=chosen==null||chosen==='';const ok=!blank&&Number(chosen)===Number(q.correct);
    const mark=blank?`<span class="t-pill mut">უპასუხო</span>`:ok?`<span class="t-pill ok">✓ სწორია</span>`:`<span class="t-pill bad">✕ არასწორია</span>`;
    const yours=blank?'<div class="t-rev-opt mut">— არ უპასუხა —</div>':`<div class="t-rev-opt ${ok?'ok':'bad'}"><span class="t-rad on"></span>${esc(q.options[chosen]??'')}</div>`;
    const corr=(!ok)?`<div class="small muted" style="margin-top:8px">სწორი პასუხი</div><div class="t-rev-opt ok"><span class="t-rad on"></span>${esc(q.options[q.correct]??'')}</div>`:'';
    return `<div class="card t-revq"><div class="t-qh"><span class="t-qn">${i+1}</span><b style="flex:1">${esc(q.text)}</b>${mark}</div><div class="small muted" style="margin:10px 0 4px">არჩეული პასუხი</div>${yours}${corr}</div>`}).join('');
  const attempts=runs.length>1?`<div class="card"><h3 style="margin:0 0 8px">მცდელობების ისტორია</h3>${tRuns(tid,eid).map(r=>{const ff=tFinal(r,t);if(!ff.ended)return '';return `<div class="t-sumrow"><span class="small muted">#${r.attemptNo} · ${tFmtDT(ff.at)}</span><b>${ff.correct}/${ff.total} · ${ff.pct}% ${ff.passed?'✓':'✕'}</b></div>`}).join('')}</div>`:'';
  const grant=tCanManageQuiz(t)&&tWinOpen(t)&&tAttemptsLeft(t,eid)<=0?`<button class="btn" onclick="tGrantAsk('${tid}','${eid}')">+ დამატებითი მცდელობის მიცემა</button>`:'';
  return back+`<div class="card t-rescard"><div class="t-reshead">${ring}<div class="t-resinfo"><span class="t-pill ${f.passed?'ok':'bad'} big">${f.passed?'✓ ჩააბარა':'✕ ვერ ჩააბარა'}</span><p class="small muted">დაწყება: ${tFmtDT(run.startedAt)}<br>დასრულება: ${tFmtDT(f.at)}${f.auto?' (ავტომატურად — დრო ამოიწურა)':''}</p></div></div>
    <div class="t-resgrid">${cell('✅','სწორი',f.correct)}${cell('✕','არასწორი',f.wrong)}${cell('❓','უპასუხო',f.blank)}${cell('⏱','დახარჯული დრო',tSecStr(f.timeSpentSec||0))}${cell('🔁','მცდელობა','#'+run.attemptNo)}${cell('📊','შედეგი',f.correct+' / '+f.total)}</div></div>
   ${attempts}
   ${qs?'<h3 style="margin:16px 4px 8px">პასუხები კითხვების მიხედვით</h3>'+qs:''}
   ${grant?`<div class="t-foot2" style="justify-content:center">${grant}</div>`:''}`;}
function tGrantAsk(tid,eid){askYes('მივცე დამატებითი მცდელობა ამ თანამშრომელს?',async()=>{const t=byId('tests',tid);const grants={...(t.grants||{})};grants[eid]=(grants[eid]||0)+1;await dbSet('tests',tid,{...t,grants});
  if(typeof logAudit==='function'){try{logAudit('test_grant_attempt',{testId:tid,employeeId:eid})}catch(e){}}
  await notify(eid,`🔁 ტესტში „${t.title}“ დაგემატათ დამატებითი მცდელობა`,'info',{testId:tid});toast('მცდელობა დაემატა');render()})}

function tExport(tid){const t=byId('tests',tid);if(!t)return;const emps=tVisibleEmps(t);
  const rows=[['თანამშრომელი','ობიექტი','სტატუსი','სწორი','სულ','შედეგი %','დრო','მცდელობა','დასრულება']];
  emps.forEach(e=>{const s=tEmpStatus(t,e.id);const best=tDoneRuns(t.id,e.id).concat(tOpenRun(t.id,e.id)?[tOpenRun(t.id,e.id)]:[]).map(r=>({r,f:tFinal(r,t)})).filter(x=>x.f.ended).sort((a,b)=>b.f.pct-a.f.pct)[0];
    rows.push([empName(e),unitName(e.unitId),s.l,best?best.f.correct:'',best?best.f.total:'',best?best.f.pct:'',best?tSecStr(best.f.timeSpentSec||0):'',best?('#'+best.r.attemptNo):'',best?(best.f.at?fmt(tbDay(best.f.at))+' · '+hhmm(best.f.at):''):''])});
  const csv='﻿'+rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\r\n');
  saveFile((t.title||'test').replace(/[^\p{L}\p{N}_-]+/gu,'_')+'.csv',csv,'text/csv;charset=utf-8')}

/* ===================== hooks: surveysView wrapper + nav badge + timer ===================== */
{const _sv=surveysView;const wrapped=function(){
  if(S._svMode==='fill')return _sv();/* mandatory survey fill wins */
  if(S._svSection==='tests')return testsSection();
  if(svAdm()&&(S._svMode==='new'||S._svMode==='results'))return _sv();/* survey builder/results: no tabs */
  return tSecTabs('surveys')+_sv();
};surveysView=wrapped;EXTRA_VIEWS.surveys=wrapped;if(typeof V3MAP!=='undefined')V3MAP.surveys=wrapped;}
/* ===================== ტრენინგები / შეხვედრები ===================== */
if(!COLS.includes('trainings')){COLS.push('trainings');if(!col.trainings)col.trainings=[]}
const TR_CATS=[['manager','👔','მენეჯერი / ხელმძღვანელი'],['hr','🧑‍💼','HR მენეჯერი'],['account','🧮','ბუღალტერი'],['legal','⚖️','იურისტი'],['dpo','🔒','პერს. მონაცემების დაცვის მენეჯერი'],['safety','🦺','უსაფრთხოების სპეციალისტი'],['doctor','🩺','ექიმი'],['psych','🧠','ფსიქოლოგი'],['teacher','📚','ტრენერი / მასწავლებელი'],['coding','💻','პროგრამისტი'],['auditor','📊','აუდიტორი'],['mentor','🤝','მენტორი']];
const TR_ST={pending:['მოლოდინში','warn'],approved:['დადასტურებული','ok'],planned:['დადასტურებული','ok'],rejected:['უარყოფილი','bad'],done:['ჩატარდა','done'],cancelled:['გაუქმებული','mut']};
const trApproved=s=>s==='approved'||s==='planned';
const trCatL=k=>(TR_CATS.find(c=>c[0]===k)||['','','ტრენინგი'])[2];
const trCatIc=k=>(TR_CATS.find(c=>c[0]===k)||['','📌'])[1];
const trAdm=()=>S.workspace==='admin'&&canManage();
function trScheduleOpen(){S._tr={cat:'manager',date:todayISO(),time:'10:00',title:'',note:'',empId:''};S._trMode='new';render()}
function trScheduleForm(){const d=S._tr||{cat:'manager',date:todayISO(),time:'10:00'};const emps=activeEmps().slice().sort((a,b)=>empName(a).localeCompare(empName(b),'ka'));
  return `<div style="margin:4px 0 10px"><button class="btn sm" onclick="S._trMode=null;S._tr=null;render()">← უკან</button></div>`+sxHero('📅','შეხვედრის ჩანიშვნა','აირჩიე ვისთან, თანამშრომელი, თარიღი და დრო')+`<div class="card">
   <div class="tr-cats">${TR_CATS.map(([k,ic,l])=>`<button class="tr-cat ${d.cat===k?'on':''}" onclick="S._tr.cat='${k}';render()"><span class="tr-cat-ic">${ic}</span><span>${l}</span></button>`).join('')}</div>
   <div class="form">${field('სათაური / თემა',inp('tr-title',d.title||'','text','placeholder="მაგ: კვარტლის შედეგების განხილვა" oninput="S._tr.title=this.value"'),'full')}${field('თანამშრომელი (სურვილისამებრ)',sel('tr-emp',[['','— ყველა / არ არის არჩეული'],...emps.map(e=>[e.id,empName(e)+' · '+unitName(e.unitId)])],d.empId||'','onchange="S._tr.empId=this.value"'),'full')}${field('თარიღი',inp('tr-date',d.date,'date','onchange="S._tr.date=this.value"'))}${field('დრო',inp('tr-time',d.time,'time','onchange="S._tr.time=this.value"'))}${field('კომენტარი','<textarea id="tr-note" oninput="S._tr.note=this.value">'+esc(d.note||'')+'</textarea>','full')}</div>
   <div class="row" style="margin-top:14px"><button class="btn primary" onclick="trSave()">ჩანიშვნა</button><button class="btn" onclick="S._trMode=null;S._tr=null;render()">გაუქმება</button></div></div>`;
}
async function trSave(){const d=S._tr;if(!d||S._trBusy)return;S._trBusy=true;
  try{const title=(val('tr-title')||'').trim()||trCatL(d.cat);const date=val('tr-date')||d.date;const time=val('tr-time')||d.time||'10:00';const note=(val('tr-note')||'').trim();const empId=val('tr-emp')||d.empId||'';
    if(!date){toast('აირჩიე თარიღი');return}
    if(new Date(date+'T'+time+':00+04:00')<new Date()){toast('აირჩიე მომავალი თარიღი და დრო');return}
    const isAdm=trAdm();const status=isAdm?'approved':'pending';
    const id=uid();const rec={id,cat:d.cat,title,empId,date,time,note,byEmp:S.emp.id,byUnit:S.emp.unitId,status,at:new Date().toISOString()};
    await dbSet('trainings',id,rec);
    try{const tg=(typeof sosAdmins==='function'?sosAdmins():[]);const am=status==='pending'?`📅 ახალი შეხვედრა საჭიროებს დადასტურებას — ${trCatL(d.cat)}: ${title} (${fmt(date)} ${time}) · ${empName(S.emp)}`:`📅 შეხვედრა დაინიშნა — ${trCatL(d.cat)}: ${title} (${fmt(date)} ${time}) · ${empName(S.emp)}`;for(const eid of tg)await notify(eid,am,status==='pending'?'warn':'info',{space:'manage'})}catch(e){}
    try{if(status==='approved'&&empId&&empId!==S.emp.id)await notify(empId,`📅 შენთვის დაინიშნა შეხვედრა — ${trCatL(d.cat)}: ${title} (${fmt(date)} ${time})`,'info')}catch(e){}
    try{await audit('training.plan',`${trCatL(d.cat)} — ${title} ${date}`)}catch(e){}
    S._tr=null;S._trMode=null;toast(status==='pending'?'გაიგზავნა დასადასტურებლად':'ტრენინგი დაინიშნა');render()}finally{S._trBusy=false}
}
async function trResolve(id,st,opts){const t=byId('trainings',id);if(!t)return;
  if((st==='approved'||st==='rejected')&&!trAdm())return;
  if((st==='done'||st==='cancelled')&&!(trAdm()||t.byEmp===(S.emp&&S.emp.id)))return;
  if(st==='cancelled'&&!confirm('გავაუქმო შეხვედრა „'+t.title+'“?'))return;
  const upd={...t,status:st,resolvedBy:S.emp.id,resolvedAt:new Date().toISOString()};
  if(opts&&opts.date){upd.date=opts.date;upd.time=opts.time;upd.timeChanged=true}
  await dbSet('trainings',id,upd);
  const when=`${fmt(upd.date)}${upd.time?' '+upd.time:''}`;
  const msg=st==='approved'?`✓ შეხვედრა დადასტურდა — ${t.title} (${when})${opts&&opts.date?' · დრო შეიცვალა':''}`:st==='rejected'?`✕ შეხვედრა უარყოფილია — ${t.title}`:st==='done'?`შეხვედრა ჩატარდა — ${t.title}`:`შეხვედრა გაუქმდა — ${t.title}`;
  const lvl=(st==='approved'||st==='done')?'ok':'bad';
  try{const rec=new Set();if(t.byEmp)rec.add(t.byEmp);if(t.empId)rec.add(t.empId);rec.delete(S.emp&&S.emp.id);for(const eid of rec)await notify(eid,msg,lvl)}catch(e){}
  toast(TR_ST[st]?TR_ST[st][0]:st);render()}
function trApproveTime(id){const t=byId('trainings',id);if(!t)return;S._trT={id,date:t.date,time:t.time||'10:00'};trApproveTimeModal()}
function trApproveTimeModal(){const d=S._trT;if(!d)return;openModal(`<div class="tr-m"><h2>🕐 დადასტურება დროის ცვლილებით</h2><p class="small muted">შეცვალე თარიღი/დრო და დაადასტურე — თანამშრომელს ეცნობება ახალი დრო.</p><div class="form">${field('თარიღი',inp('trt-date',d.date,'date','onchange="S._trT.date=this.value"'))}${field('დრო',inp('trt-time',d.time,'time','onchange="S._trT.time=this.value"'))}</div><div class="row" style="margin-top:12px"><button class="btn primary" onclick="trApproveTimeDo()">✓ დადასტურება ცვლილებით</button><button class="btn" onclick="closeModal()">გაუქმება</button></div></div>`)}
async function trApproveTimeDo(){const d=S._trT;if(!d)return;const date=val('trt-date')||d.date;const time=val('trt-time')||d.time;S._trT=null;closeModal();await trResolve(d.id,'approved',{date,time})}
function trScope(list){return trAdm()?list:list.filter(t=>t.byEmp===(S.emp&&S.emp.id)||t.empId===(S.emp&&S.emp.id)||t.byUnit===(S.emp&&S.emp.unitId))}
function trCard(t){const adm=trAdm();const mine=t.byEmp===(S.emp&&S.emp.id);const st=TR_ST[t.status]||[t.status,'n'];const e=empOf(t.byEmp)||{};
  const pcls={pending:'warn',approved:'ok',planned:'ok',done:'done',rejected:'bad',cancelled:'mut'}[t.status]||'mut';
  const kebab=(trApproved(t.status)&&adm)?`<button class="sx-kebab" onclick="trResolve('${t.id}','cancelled')" title="გაუქმება">⋮</button>`:'';
  const ftAct=(trApproved(t.status)&&adm)?`<button class="sx-act" onclick="trResolve('${t.id}','done')">ჩატარდა ›</button>`:'';
  const decide=(t.status==='pending'&&adm)?`<div class="tr-dec"><button class="btn tr-ok" onclick="trResolve('${t.id}','approved')">✓ დადასტურება</button><button class="btn tr-alt" onclick="trApproveTime('${t.id}')">🕐 დროის ცვლილებით</button><button class="btn tr-no" onclick="trResolve('${t.id}','rejected')">✕ უარი</button></div>`:'';
  const waitMsg=(t.status==='pending'&&!adm)?`<div class="tr-wait">⏳ ელოდება ადმინის დადასტურებას</div>${mine?`<div class="tr-dec"><button class="btn tr-no" onclick="trResolve('${t.id}','cancelled')">✕ გაუქმება</button></div>`:''}`:'';
  return `<div class="sx-c"><div class="sx-c-h"><span class="sx-c-ic" style="background:#EEF0FF;color:#4F46E5">${trCatIc(t.cat)}</span><div class="sx-c-b"><div class="sx-c-ttl">${esc(t.title)} <span class="sx-pill ${pcls}">${st[0]}</span></div><div class="sx-c-sub">${esc(trCatL(t.cat))} · ${esc(empName(e))}${t.note?' · '+esc(t.note):''}</div></div>${kebab}</div>
   <div class="sx-c-ft"><div class="sx-chips"><span class="sx-chip">📅 ${fmt(t.date)}${t.time?' · '+t.time:''}</span>${t.empId?`<span class="sx-chip">👤 ${esc(empName(empOf(t.empId)))}</span>`:e.unitId?`<span class="sx-chip">📍 ${esc(unitName(e.unitId))}</span>`:''}</div>${ftAct}</div>${decide}${waitMsg}</div>`}
function trainingsSection(){
  const isAct=t=>t.status==='pending'||trApproved(t.status);
  const act=trScope(col.trainings.filter(isAct)).sort((a,b)=>((a.date||'')+(a.time||'')).localeCompare((b.date||'')+(b.time||'')));
  const arch=trScope(col.trainings.filter(t=>!isAct(t))).sort((a,b)=>((b.resolvedAt||b.at)||'').localeCompare((a.resolvedAt||a.at)||''));
  const head=sxHero('📅','ტრენინგები და შეხვედრები','თანამშრომლების განვითარება და შეხვედრები')+`<button class="sx-new" onclick="trScheduleOpen()">+ <span>ჩანიშვნა</span></button>`;
  const list=act.length?`<div class="sx-list">${act.map(trCard).join('')}</div>`:`<div class="sx-empty">დაგეგმილი ჯერ არ არის — დააჭირე „+ ჩანიშვნა“</div>`;
  const archBlock=arch.length?`<div class="tr-arch"><button class="sos-arch-h" onclick="S._trArch=!S._trArch;render()">🗄 არქივი — ჩატარებული / გაუქმებული <b>${arch.length}</b><span class="sos-arch-ch">${S._trArch?'▲':'▼'}</span></button>${S._trArch?`<div class="sx-list" style="margin-top:10px">${arch.map(trCard).join('')}</div>`:''}</div>`:'';
  return head+sxSec(trAdm()?'შეხვედრები':'ჩემი შეხვედრები')+list+archBlock;
}
{const _ts=tSecTabs;tSecTabs=function(active){return _ts(active).replace(/<\/div>\s*$/,`<button class="${active==='trainings'?'on':''}" onclick="tGoSec('trainings')">ტრენინგები</button></div>`)}}
{const _w=surveysView;const w2=function(){if(S._svSection==='trainings'&&S._svMode!=='fill'){if(S._trMode==='new')return trScheduleForm();return tSecTabs('trainings')+trainingsSection();}return _w()};surveysView=w2;EXTRA_VIEWS.surveys=w2;if(typeof V3MAP!=='undefined')V3MAP.surveys=w2;}
document.head.insertAdjacentHTML('beforeend',`<style>.tr-cats{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0}.tr-cat{display:flex;align-items:center;gap:8px;padding:12px 11px;border-radius:12px;border:1.5px solid var(--line,#dcdce3);background:var(--surface,#fff);font-size:13px;font-weight:700;cursor:pointer;text-align:left;color:var(--fg);min-width:0}.tr-cat span:last-child{overflow-wrap:anywhere}.tr-cat.on{border-color:var(--accent);background:var(--accent-soft);color:var(--accent)}.tr-cat-ic{font-size:20px;flex:0 0 auto}.tr-m .sv-ta,.tr-m textarea{width:100%;box-sizing:border-box}.tr-arch{margin-top:16px}
.tr-dec{display:flex;gap:8px;margin-top:12px;padding-top:12px;border-top:1px solid var(--line,#f0f0f3);flex-wrap:wrap}
.tr-dec .btn{flex:1 1 30%;min-width:0;justify-content:center;border-radius:12px;font-weight:700;font-size:12.5px;padding:11px 6px;border:0;white-space:nowrap}
.tr-ok{background:#16A34A!important;color:#fff!important}.tr-alt{background:var(--accent-soft,#EDE9FE)!important;color:var(--accent,#7C3AED)!important}.tr-no{background:#FEECEC!important;color:#DC2626!important}
.tr-wait{margin-top:11px;padding-top:11px;border-top:1px solid var(--line,#f0f0f3);font-size:12.5px;color:#B45309;font-weight:600}</style>`);
/* ===================== უარყოფის სამართლებრივი საფუძველი ===================== */
const REJECT_GROUNDS=[
 {id:'limit',types:['paid','unpaid','admin','alt'],t:'შვებულების ლიმიტი ამოწურულია',law:'საქართველოს ორგ. კანონი „შრომის კოდექსი“ — ანაზღაურებადი შვებულება 24 სამუშაო დღე/წელი',x:'მოთხოვნილი დღეები აღემატება თანამშრომლის დარჩენილ ბალანსს.'},
 {id:'cover',types:['paid','unpaid','admin','alt','sick','leave','trip','decret'],t:'ობიექტის დაფარვა ვერ ხერხდება',law:'კომპანიის შინაგანაწესი — მინიმალური დაფარვის წესი',x:'მითითებულ პერიოდში ობიექტი რჩება საჭირო თანამშრომლის გარეშე.'},
 {id:'rest',types:['swap','permswap','overtime'],t:'დასვენების წესის დარღვევა',law:'„შრომის კოდექსი“, მუხ. 24 — დასვენების დრო',x:'ცვლა/გრაფიკი არღვევს უწყვეტი დღე-ღამური ან კვირეული დასვენების ნორმას.'},
 {id:'mate',types:['swap','permswap'],t:'კოლეგის თანხმობა არ არის',law:'შიდა პროცედურა — ცვლის გაცვლა',x:'ცვლის მეორე მხარემ არ დაადასტურა გაცვლა.'},
 {id:'otlimit',types:['overtime'],t:'ზეგანაკვეთურის დასაშვები ზღვარი',law:'„შრომის კოდექსი“ — ზეგანაკვეთური სამუშაო',x:'მოთხოვნა სცდება დღიურ/კვირეულ დასაშვებ ზღვარს.'},
 {id:'doc',types:['sick','trip','decret'],t:'დოკუმენტი არ არის წარმოდგენილი',law:'შინაგანაწესი — დამადასტურებელი დოკუმენტი',x:'საჭირო დოკუმენტი (მაგ. ბიულეტენი/ცნობა) არ არის ატვირთული.'},
 {id:'notice',types:['resign'],t:'გაფრთხილების ვადა დაცული არ არის',law:'„შრომის კოდექსი“ — შრომითი ხელშ. შეწყვეტა',x:'არ არის დაცული წინასწარი წერილობითი გაფრთხილების ვადა.'},
 {id:'other',types:'all',t:'სხვა მიზეზი',law:'',x:''}
];
function rejGrounds(type){return REJECT_GROUNDS.filter(g=>g.types==='all'||g.types.indexOf(type)>=0)}
function rejectLegal(id){const a=byId('applications',id);if(!a)return;const gs=rejGrounds(a.type);S._rj={id,gid:(gs[0]&&gs[0].id)||'other',note:''};rejectLegalModal()}
function rejectLegalModal(){const d=S._rj;if(!d)return;const a=byId('applications',d.id);if(!a){closeModal();return}
  const gs=rejGrounds(a.type);const sel=gs.find(g=>g.id===d.gid)||gs[0];const isOther=sel&&sel.id==='other';
  openModal(`<div class="rj-m"><h2>❌ უარყოფის საფუძველი</h2><p class="small muted">აირჩიე სამართლებრივი საფუძველი — ის ჩაიწერება განაცხადში და გაეგზავნება თანამშრომელს.</p>
   <div class="rj-grounds">${gs.map(g=>`<button class="rj-g ${d.gid===g.id?'on':''}" onclick="S._rj.gid='${g.id}';rejectLegalModal()"><b>${esc(g.t)}</b>${g.law?`<span class="rj-law">${esc(g.law)}</span>`:''}</button>`).join('')}</div>
   ${sel&&sel.x?`<div class="rj-expl">📘 ${esc(sel.x)}</div>`:''}
   <div class="form">${field(isOther?'მიზეზი (სავალდებულო)':'დამატებითი კომენტარი (არასავალდებულო)',`<textarea id="rj-note" placeholder="${isOther?'დაწერე უარის მიზეზი და საფუძველი':'დამატებითი დეტალი თანამშრომლისთვის'}" oninput="S._rj.note=this.value">${esc(d.note||'')}</textarea>`,'full')}</div>
   <div class="row" style="margin-top:12px"><button class="btn danger" onclick="rejectLegalDo()">✕ უარყოფა და გაგზავნა</button></div></div>`)}
async function rejectLegalDo(){const d=S._rj;if(!d)return;const a=byId('applications',d.id);if(!a){closeModal();return}
  const gs=rejGrounds(a.type);const g=gs.find(x=>x.id===d.gid)||gs[0];const note=(val('rj-note')||'').trim();
  if(g.id==='other'&&!note){toast('დაწერე მიზეზი');return}
  const basis=g.id==='other'?note:(g.t+(g.law?' · საფუძველი: '+g.law:'')+(note?' | '+note:''));
  S._rj=null;closeModal();await decide(d.id,'rejected',basis);}
document.head.insertAdjacentHTML('beforeend',`<style>.rj-m{text-align:left}.rj-grounds{display:flex;flex-direction:column;gap:8px;margin:12px 0}.rj-g{display:flex;flex-direction:column;gap:3px;text-align:left;padding:11px 12px;border-radius:12px;border:1.5px solid var(--line,#dcdce3);background:var(--surface,#fff);cursor:pointer;color:var(--fg)}.rj-g b{font-size:14px;font-weight:700}.rj-law{font-size:11.5px;color:var(--muted,#6b7280);line-height:1.35}.rj-g.on{border-color:#DC2626;background:#FEF2F2}.rj-g.on b{color:#B91C1C}.rj-expl{background:#EFF6FF;border:1px solid #BFDBFE;border-radius:10px;padding:9px 11px;font-size:12.5px;color:#1E3A8A;margin-bottom:6px}.rj-m textarea{width:100%;box-sizing:border-box;min-height:70px}</style>`);
/* ===================== საერთო დიზაინი: გამოკითხვა / ტესტი / ტრენინგი ===================== */
function sxHero(ic,title,sub){return `<div class="sx-hero"><span class="sx-hero-ic">${ic}</span><div class="sx-hero-t"><h1>${esc(title)}</h1><p>${esc(sub)}</p></div></div>`}
function sxSec(label,link){return `<div class="sx-sec"><span>${esc(label)}</span>${link||''}</div>`}
document.head.insertAdjacentHTML('beforeend',`<style>
.sx-hero{display:flex;align-items:center;gap:13px;margin:8px 0 16px}
.sx-hero-ic{width:54px;height:54px;border-radius:16px;background:var(--accent-soft,#EDE9FE);display:grid;place-items:center;font-size:25px;flex:0 0 auto}
.sx-hero-t{min-width:0}.sx-hero-t h1{margin:0;font-size:24px;font-weight:800;line-height:1.15}.sx-hero-t p{margin:3px 0 0;color:var(--muted,#6b7280);font-size:13px;overflow-wrap:anywhere}
.sx-new{width:100%;display:flex;align-items:center;justify-content:center;gap:9px;border:0;border-radius:16px;padding:17px;font-size:16px;font-weight:800;color:#fff;background:linear-gradient(135deg,#7C5CFF,#5B8DEF);cursor:pointer;box-shadow:0 10px 22px -10px rgba(92,76,255,.55);margin-bottom:18px}
.sx-new:active{transform:scale(.99)}
.sx-sec{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 2px 12px;font-size:18px;font-weight:800;color:var(--fg)}
.sx-sec a{font-size:13px;font-weight:700;color:var(--accent);cursor:pointer}
.sx-list{display:flex;flex-direction:column;gap:14px}
.sx-c{background:var(--surface,#fff);border:1px solid var(--line,#ececf0);border-radius:18px;padding:15px 16px;box-shadow:0 8px 22px -14px rgba(20,20,40,.22)}
.sx-c-h{display:flex;align-items:flex-start;gap:12px}
.sx-c-ic{width:48px;height:48px;border-radius:13px;display:grid;place-items:center;font-size:22px;flex:0 0 auto}
.sx-c-b{flex:1;min-width:0}
.sx-c-ttl{font-size:16px;font-weight:800;display:flex;align-items:center;gap:8px;flex-wrap:wrap;line-height:1.25}
.sx-c-sub{color:var(--muted,#6b7280);font-size:12.5px;margin-top:4px;overflow-wrap:anywhere}
.sx-pill{font-size:11.5px;font-weight:700;padding:4px 10px;border-radius:999px;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.sx-pill.ok{background:#E6F7EC;color:#15803D}.sx-pill.done{background:#E7F0FF;color:#2563EB}.sx-pill.mut{background:#F1F1F5;color:#6b7280}.sx-pill.warn{background:#FEF3C7;color:#B45309}
.sx-pill.ok::before{content:"";width:7px;height:7px;border-radius:50%;background:#16A34A;display:inline-block}
.sx-c-ft{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:13px;padding-top:12px;border-top:1px solid var(--line,#f0f0f3);flex-wrap:wrap}
.sx-chips{display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-width:0}
.sx-chip{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:600;color:var(--muted,#6b7280)}
.sx-act{display:inline-flex;align-items:center;gap:6px;background:var(--accent-soft,#EDE9FE);color:var(--accent,#7C3AED);border:0;border-radius:12px;padding:10px 15px;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap}
.sx-act:active{transform:scale(.97)}
.sx-kebab{margin-left:auto;background:none;border:0;color:var(--muted,#9ca3af);font-size:20px;cursor:pointer;line-height:1;padding:0 2px;flex:0 0 auto}
.sx-empty{background:var(--surface,#fff);border:1px dashed var(--line,#dcdce3);border-radius:16px;padding:24px 18px;text-align:center;color:var(--muted,#6b7280);font-weight:600}
</style>`);
/* nav badge: add employee's pending tests to the surveys badge */
{const _n=V3NAV;V3NAV=function(p,u){const n=_n(p,u);const it=n.find(x=>x[0]==='surveys');
  if(it&&!tAdm()&&S.emp){try{const todo=col.tests.filter(t=>t.status==='active'&&tFor(t,S.emp.id)&&tWinOpen(t)&&tEmpStatus(t,S.emp.id).k==='todo').length;const cur=(+it[2]||0)+todo;it[2]=cur||''}catch(e){}}
  return n}}
/* timer tick + background auto-submit of expired in-progress runs */
let trialExpiring=false,trialExpiryRetry=0;
setInterval(()=>{try{if(!S.me||!S.emp||S.viewAs)return;
  const open=col.testruns.find(r=>r.employeeId===S.emp.id&&r.status==='in_progress');
  if(open){const t=byId('tests',open.testId);if(t&&Date.now()>=tDeadlineTs(open,t)){
    if(window.HRSimulation){
      if(!trialExpiring&&Date.now()>=trialExpiryRetry){
        trialExpiring=true;
        HRSimulation.quiz({kind:'expire',runId:open.id}).then(({run})=>{
          if(run.status!=='done')return;
          if(S._tMode==='take'&&S._tRunId===run.id){S._tMode='result';S._tAns=null}
          render();
        }).catch(()=>{}).finally(()=>{trialExpiring=false;trialExpiryRetry=Date.now()+5000});
      }
      return;
    }
    const sc=tScore(t,open.answers||{});const endTs=tDeadlineTs(open,t);
    dbSet('testruns',open.id,{...open,status:'done',endedAt:new Date(endTs).toISOString(),correct:sc.correct,wrong:sc.wrong,blank:sc.blank,total:sc.total,pct:sc.pct,passed:sc.passed,autoSubmit:true,timeSpentSec:Math.max(0,Math.round((endTs-new Date(open.startedAt).getTime())/1000))});
    if(S.view==='surveys'&&S._svSection==='tests'&&S._tMode==='take'){S._tMode='result';S._tRunId=open.id;}
    render();return;}}
  if(S.view==='surveys'&&S._svSection==='tests'&&S._tMode==='take'){const run=byId('testruns',S._tRunId);const t=byId('tests',S._tId);if(run&&t){const el=document.getElementById('t-timer');if(el){const rem=tRemainSec(run,t);el.textContent='⏱ '+tSecStr(rem);el.classList.toggle('low',rem<=60)}}}
}catch(e){}},1000);

/* ===================== სამსახურებრივი ჩატი (Phase 1: ობიექტებს-შორის მიმოწერა) =====================
   SERVER-ENFORCEMENT NOTE: ეს მოდული app-დონეზე ამოწმებს წვდომას (UI). Firebase-ზე გადასვლისას
   security rules-ში უნდა ჩაიდოს: (1) მიმღები ხედავს მხოლოდ თავისი ობიექტის conv-ს;
   (2) დახურულ conv-ში ჩაწერის უარყოფა; (3) ავტორი = შესული ანგარიში (byEmp გაუყალბებლობა);
   (4) chat/conv/msg იქმნება მხოლოდ შესაბამისი ობიექტის წევრის მიერ. ქვემოთ მონიშნულია SERVER-ით. */
['chats','chatconv','chatmsg','chatread'].forEach(c=>{if(!COLS.includes(c))COLS.push(c);if(!col[c])col[c]=[]});

/* ---- helpers ---- */
const chatUnitName=u=>unitName(u)||'ობიექტი';
function chatUnitLogo(u){const un=byId('units',u)||{};if(un.logo&&/^data:/.test(un.logo))return `<img class="ch-lg" src="${un.logo}" alt="">`;const t=(chatUnitName(u)||'?').trim();return `<span class="ch-lg ch-lgt">${esc(t[0]||'?')}</span>`}
function chatMyUnits(){return (S.emp&&S.emp.unitId)?[S.emp.unitId]:[]}
function chatAllUnits(){return col.units.filter(u=>u.type!=='org').slice().sort((a,b)=>chatUnitName(a.id).localeCompare(chatUnitName(b.id),'ka'))}
const chatIsSender=ch=>!!ch&&(ch.byEmp===S.emp.id||chatAdminActor());
const chatAdminActor=()=>realRole()==='admin'&&!S.viewAs&&S.workspace==='admin';
const chatSenderName=ch=>(ch&&ch.adm)?'🛠 ადმინისტრაცია':chatUnitName(ch&&ch.byUnit);
document.head.insertAdjacentHTML('beforeend',`<style>.ch-msg.adm{align-self:center;max-width:94%;background:linear-gradient(135deg,#FEF3C7,#FDE68A);border:1px solid #F59E0B;color:#78350F}.ch-msg.adm .ch-mtx{color:#78350F}.ch-msg.adm .ch-mmeta{color:#92400E;font-weight:700}.ch-adm-note{background:#FFFBEB;border:1px solid #FCD34D;border-radius:12px;padding:10px 12px;font-size:12.5px;color:#92400E;margin:0 0 12px;font-weight:600;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.ch-adm-note span{flex:1;min-width:120px}</style>`);
function chatMyRecvConvs(){const mine=new Set(chatMyUnits());return col.chatconv.filter(cv=>mine.has(cv.unit)&&(byId('chats',cv.chatId)||{}).byUnit!==cv.unit)}
function chatOnShift(employeeId,now=Date.now(),source=col,unitId){return HRChatRouting.onShift(employeeId,now,source,unitId);}
function chatNotifyTargets(unitId,exceptEmp,now=Date.now(),source=col){return HRChatRouting.recipients(unitId,exceptEmp,now,source);}
const chatConvsOf=id=>col.chatconv.filter(c=>c.chatId===id);
const chatMsgsOf=(id,cv)=>col.chatmsg.filter(m=>m.chatId===id&&(!cv||m.convId===cv)).sort((a,b)=>a.at.localeCompare(b.at));
function chatConvKey(cvId){return (S.me?S.me.id:'')+'_'+cvId}
function chatLastSeen(cvId){const r=byId('chatread',chatConvKey(cvId));return r?r.at:''}
function chatConvUnread(cv){const last=chatLastSeen(cv.id);return chatMsgsOf(cv.chatId,cv.id).filter(m=>m.byEmp!==S.emp.id&&m.at>last).length}
function chatInboxUnread(){return chatMyRecvConvs().filter(cv=>cv.status!=='closed'||true).reduce((n,cv)=>n+(chatConvUnread(cv)>0?1:0),0)}
async function chatMarkRead(cvId){
  const cv=byId('chatconv',cvId);
  if(!cv||cv.chatId!==S._chId)return;
  const messages=chatMsgsOf(cv.chatId,cvId);
  const at=messages[messages.length-1]?.at||byId('chats',cv.chatId)?.at;
  if(at&&at>chatLastSeen(cvId))await dbSet('chatread',chatConvKey(cvId),{convId:cvId,userId:S.me.id,at});
}
function chatShort(t,n){t=(t||'').replace(/\s+/g,' ').trim();return t.length>(n||42)?t.slice(0,n||42)+'…':(t||'(ფოტო)')}

/* ---- photos (reuse dlImg compressor) ---- */
async function chatAddPics(inp){const fs=[...(inp.files||[])].filter(f=>/^image\//.test(f.type));inp.value='';S._chPics=S._chPics||[];for(const f of fs){try{S._chPics.push(await dlImg(f))}catch(e){}}if(S._chPics.length>6)S._chPics=S._chPics.slice(0,6);render()}
function chatDelPic(i){if(S._chPics)S._chPics.splice(i,1);render()}
function chatPicker(){const P=S._chPics||[];return `<div class="ch-ph">${P.map((d,i)=>`<div class="ch-pt"><img src="${d}" alt=""><button class="ch-px" onclick="chatDelPic(${i})" aria-label="წაშლა">✕</button></div>`).join('')}<label class="ch-addph">📷<input type="file" accept="image/*" multiple hidden onchange="chatAddPics(this)"></label></div>`}

/* v80: სამსახურის ჩატი + ზარი — ზედა პანელის შუაში (მობილური) და დესკტოპის თავში. ზარი: მენეჯერს; ნომრის არქონისას — დირექტორს. */
const TB_CALL_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 11.2 19a19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.1 4.18 2 2 0 0 1 4.09 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
const TB_CHAT_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>';
const TB_WA_SVG='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm0 18.15c-1.53 0-3.03-.41-4.34-1.19l-.31-.18-3.12.82.83-3.04-.2-.31a8.13 8.13 0 0 1-1.25-4.34c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.27.86 5.82 2.42a8.17 8.17 0 0 1 2.41 5.82c0 4.54-3.69 8.23-8.08 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43-.14-.01-.31-.01-.48-.01s-.43.06-.66.31c-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.11-.22-.17-.47-.29z"/></svg>';
function tbTelHref(value){
  const raw=String(value||'').trim();
  if(!/^\+?[\d\s()-]+$/.test(raw))return '';
  const digits=raw.replace(/\D/g,'');
  if(raw.startsWith('+'))return /^[1-9]\d{7,14}$/.test(digits)?'+'+digits:'';
  if(/^995\d{9}$/.test(digits))return '+'+digits;
  const local=digits.replace(/^0/,'');
  return /^\d{9}$/.test(local)?'+995'+local:'';
}
function tbCallTarget(){const me=S.emp;if(!me)return null;const mgr=me.managerId?byId('employees',me.managerId):null;if(mgr&&tbTelHref(mgr.phone))return {who:'მენეჯერი',name:empName(mgr),tel:tbTelHref(mgr.phone)};const did=dirId();const d=did&&did!==me.id?byId('employees',did):null;if(d&&tbTelHref(d.phone))return {who:'დირექტორი',name:empName(d),tel:tbTelHref(d.phone)};return null}
function tbDestination(whatsapp=false){
  const company=settings();
  const raw=whatsapp?(company.companyWhatsApp||company.companyPhone):company.companyPhone;
  return tbTelHref(raw)||tbCallTarget()?.tel||'';
}
function tbCall(){if(hrSimulatedWorkspace()){tbTestNotice();return;}const tel=tbDestination();if(!tel){tbMissingContact();return;}location.href='tel:'+tel}
function tbMissingContact(){toast('კომპანიის საკონტაქტო ნომერი ჯერ მითითებული არ არის.')}
function tbTestNotice(){toast('ტელეფონის ზარი და WhatsApp ამ სივრცეში გამორთულია.');}
function tbWa(){if(hrSimulatedWorkspace()){tbTestNotice();return;}const tel=tbDestination(true);if(!tel){tbMissingContact();return;}const u='https://wa.me/'+tel.slice(1);try{var w=window.open(u,'_blank','noopener');if(!w)location.href=u}catch(e){location.href=u}}
function tbNumTap(n){if(hrSimulatedWorkspace()){tbTestNotice();return;}try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(n)}catch(e){}try{const disp=n.replace(/(\+995)(\d{3})(\d{3})(\d{3})/,'$1 $2 $3 $4');toast('📞 '+disp+' — ნომერი დაკოპირდა')}catch(e){}/* tel: ბმული ჩვეულებრივ გრძელდება OS-ის ტელეფონზე */}
function tbContactButtons(){
  if(hrSimulatedWorkspace())return '<button class="tb-call" onclick="tbTestNotice()" aria-label="ზარი გამორთულია">'+TB_CALL_SVG+'</button>'+
    '<button class="tb-wa" onclick="tbTestNotice()" aria-label="WhatsApp გამორთულია">'+TB_WA_SVG+'</button>';
  const phone=tbDestination(), wa=tbDestination(true);
  const call=phone?'<a class="tb-call" href="tel:'+phone+'" onclick="tbNumTap(this.href.slice(4))" aria-label="დარეკვა '+phone+'">'+TB_CALL_SVG+'</a>':'<button class="tb-call" onclick="tbMissingContact()" aria-label="ზარის ნომერი მიუთითებელია">'+TB_CALL_SVG+'</button>';
  const chat=wa?'<a class="tb-wa" href="https://wa.me/'+wa.slice(1)+'" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp '+wa+'">'+TB_WA_SVG+'</a>':'<button class="tb-wa" onclick="tbMissingContact()" aria-label="WhatsApp-ის ნომერი მიუთითებელია">'+TB_WA_SVG+'</button>';
  return call+chat;
}
function tbChatGo(){go('chat')}
{const _r=render;render=function(){_r();if(!S.emp)return;try{if(!document.getElementById('tb-menu-css')){const st=document.createElement('style');st.id='tb-menu-css';st.textContent='.tb-menu{display:grid;place-items:center;border:0;cursor:pointer;flex:0 0 auto;width:38px;height:38px;border-radius:12px;background:#111827;color:#fff;box-shadow:0 2px 8px rgba(17,24,39,.35);padding:0}.tb-menu svg{width:22px;height:22px}.tb-menu:active{transform:scale(.92)}@media (max-width:380px){.tb-menu{width:34px;height:34px}}';document.head.appendChild(st)}}catch(e){}const hosts=[document.querySelector('.main .topbar'),document.querySelector('.dtop')].filter(Boolean);if(!hosts.length)return;const tgt=tbCallTarget();const unread=chatInboxUnread();hosts.forEach(h=>{h.querySelectorAll('.tb-mid').forEach(x=>x.remove());const m=document.createElement('div');m.className='tb-mid';m.innerHTML=`${h.querySelector('[aria-label="მენიუ"]')?'':'<button class="tb-menu" onclick="gmToggle()" aria-label="მენიუ" title="მენიუ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>'}<button class="tb-home" onclick="go('home')" aria-label="მთავარი" title="მთავარი"><img src="/hr-app/app-icons/chido-hr-96.png" alt="მთავარი" width="42" height="42"></button><nav class="tb-nav" aria-label="მთავარი მენიუ"><button class="tb-nb${S.view==='search'&&S.workspace!=='admin'?' on':''}" onclick="go('search');setTimeout(function(){var i=document.getElementById('gq');if(i)i.focus()},250)" title="ძიება"><span class="tb-ni"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/></svg></span><span class="tb-sl">ძიება</span><span class="tb-sh">თანამშრომელი, საკითხი, გვერდი, ფუნქცია…</span></button></nav><span class="tb-sp"></span><button class="tb-nb tb-prof${S.view==='profile'&&S.workspace!=='admin'?' on':''}" onclick="go('profile')" title="${esc(empName(S.emp))}" aria-label="პროფილი — ${esc(empName(S.emp))}"><span class="tb-ni"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></span><span class="tb-pn">პროფილი</span></button><button class="tb-sos" onclick="sosOpen()" aria-label="SOS — სასწრაფო" title="SOS — სასწრაფო">SOS</button>${tbContactButtons()}<button class="tb-chat" onclick="tbChatGo()" aria-label="სამსახურის ჩატი${unread?': '+unread+' წაუკითხავი':''}" title="სამსახურის ჩატი">${TB_CHAT_SVG}${unread?`<span class="tb-badge">${unread>9?'9+':unread}</span>`:''}</button>`;h.insertBefore(m,h.querySelector('.tb-act,.dtop-r')||null)})}}
/* ოფიციალური არხი — ყოველთვის ჩატის თავში */
function chatNewsTop(){if(!S._chNews)return '';const me=S.emp.id;const L=(typeof nMine==='function'?nMine():[]);
  const unread=L.filter(n=>nFor(n,me)&&!nRead(n,me)).length;
  if(unread)setTimeout(()=>{try{nMarkRead(L.filter(n=>nFor(n,me)&&!nRead(n,me)).map(n=>n.id))}catch(e){}},900);
  const can=(typeof canPost==='function'&&canPost());
  const post=can?`<button class="btn sm primary" onclick="event.stopPropagation();S._nw=null;nCompose()">📢 ახალი</button>`:'';
  const cards=L.length?L.map(n=>{const lv=NLV[n.level]||NLV.info;const r=nRead(n,me);const mine=nFor(n,me);
    return `<article class="card nw-c ${r?'':'new'} ch-ann" style="--c:${lv[1]};--bg:${lv[2]}"><div class="nw-h"><span class="nw-lv">${lv[3]} ${lv[0]}</span>${n.pin?'<span class="nw-pin">📌</span>':''}${mine&&!r?'<span class="nw-new">ახალი</span>':''}<span class="nw-dt num">${fmt(tbDay(n.at))} ${hhmm(n.at)}</span></div><h2>${esc(n.title)}</h2><div class="nw-b">${esc(n.body).replace(/\n/g,'<br>')}</div>${n.link?`<a class="nw-l" href="${esc(n.link)}" target="_blank" rel="noopener">🔗 ბმული</a>`:''}<div class="nw-f"><span class="small muted">${esc(n.byName||'ადმინისტრაცია')}</span>${mine&&n.ack?((r||{}).ackAt?`<span class="nw-ok">✓ გაეცანი</span>`:`<button class="btn primary sm" onclick="nAck('${n.id}')">✓ გავეცანი</button>`):''}</div>${can?`<div class="nw-st"><button class="btn sm" onclick="nStats('${n.id}')">📊 ${nRecips(n).filter(x=>nRead(n,x.id)).length}/${nRecips(n).length}</button><button class="btn sm" onclick="nPin('${n.id}')">${n.pin?'მოხსნა':'📌'}</button><button class="btn sm" onclick="nDel('${n.id}')">წაშლა</button></div>`:''}</article>`}).join(''):`<div class="card empty" style="padding:14px;margin:0">ოფიციალური ინფორმაცია ჯერ არ არის</div>`;
  return `<div class="ch-anns"><div class="ch-anns-hd"><span class="ch-anns-t">📣 ოფიციალური არხი</span>${post}<button class="btn sm ch-anns-x" onclick="S._chNews=false;render()">✕</button></div><div class="ch-anns-l">${cards}</div></div>`;
}
document.head.insertAdjacentHTML('beforeend',`<style>.ch-anns{margin:0 0 16px;border:0}.ch-anns>summary{display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;padding:4px 2px;list-style:none}.ch-anns>summary::-webkit-details-marker{display:none}.ch-anns-t{font-size:16px;font-weight:800;display:flex;align-items:center;gap:8px}.ch-anns-l{display:flex;flex-direction:column;gap:10px;margin-top:10px}.ch-ann{margin:0}</style>`);

/* ---- quick action bar (simple, button-oriented) ---- */
function chatQuickBar(){const me=S.emp?S.emp.id:'';const L=(typeof nMine==='function'?nMine():[]);const unread=L.filter(n=>nFor(n,me)&&!nRead(n,me)).length;
  return `<div class="ch-quick"><button class="ch-qb sos" onclick="sosOpen()"><span class="ch-qb-ic">🆘</span>სასწრაფო</button><button class="ch-qb off ${S._chNews?'on':''}" onclick="S._chNews=!S._chNews;render()"><span class="ch-qb-ic">📢</span>ოფიციალური${unread?`<span class="ch-qb-b">${unread}</span>`:''}</button><button class="ch-qb new" onclick="chatNew()"><span class="ch-qb-ic">✍️</span>ახალი</button></div>`;}
function dlChatCard(){if(S.workspace==='admin'&&!isDir())return '';var n=0;try{n=isDir()?(window.HRLetters?HRLetters.unreadCount():col.dmsgs.filter(function(m){return m.status==='sent'&&m.ct}).length):0}catch(e){}
  return '<button class="dlcc" onclick="go(\'dletter\')"><span class="dlcc-ic">'+DL_IC+'</span><span class="dlcc-bd"><span class="dlcc-t">კონფიდენციალური წერილები'+(n?' <span class="dlcc-b">'+n+'</span>':'')+'</span><span class="dlcc-s">'+(isDir()?'დაცული ყუთი — წერილებს მხოლოდ შენ კითხულობ':'დაშიფრული წერილი პირდაპირ დირექტორთან')+'</span></span><span class="dlcc-cv">›</span></button>'}
window.dlChatCard=dlChatCard;
document.head.insertAdjacentHTML('beforeend','<style>.dlcc{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:0;cursor:pointer;background:linear-gradient(135deg,#0F8A75,#0EA5A0);color:#fff;border-radius:16px;padding:13px 14px;margin:2px 0 14px;box-shadow:0 8px 20px -10px rgba(14,165,160,.6)}.dlcc:active{transform:scale(.99)}.dlcc-ic{width:40px;height:40px;border-radius:12px;background:rgba(255,255,255,.18);display:grid;place-items:center;flex:0 0 auto}.dlcc-ic svg{width:22px;height:22px}.dlcc-bd{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.dlcc-t{font-weight:800;font-size:15px;display:flex;align-items:center;gap:7px}.dlcc-s{font-size:12px;opacity:.9}.dlcc-b{background:#fff;color:#0F8A75;font-size:11px;font-weight:800;min-width:18px;height:18px;border-radius:9px;display:inline-grid;place-items:center;padding:0 5px}.dlcc-cv{font-size:20px;opacity:.85;flex:0 0 auto}</style>');
document.head.insertAdjacentHTML('beforeend',`<style>.ch-quick{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin:2px 0 14px}.ch-qb{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:13px 6px;border-radius:15px;border:0;font-size:13px;font-weight:700;cursor:pointer;position:relative;min-height:70px;background:var(--surface2,#f1f1f6);color:var(--fg);box-shadow:0 2px 8px -4px rgba(0,0,0,.15)}.ch-qb:active{transform:scale(.97)}.ch-qb-ic{font-size:23px;line-height:1}.ch-qb.sos{background:linear-gradient(135deg,#EF4444,#DC2626);color:#fff}.ch-qb.off.on{background:var(--accent-soft);color:var(--accent);outline:2px solid var(--accent)}.ch-qb.new{background:linear-gradient(135deg,#0EA5A0,#2F7DF6);color:#fff}.ch-qb-b{position:absolute;top:7px;right:12px;background:#fff;color:#DC2626;font-size:11px;font-weight:800;min-width:18px;height:18px;border-radius:9px;display:grid;place-items:center;padding:0 4px}.ch-anns-hd{display:flex;align-items:center;gap:8px;margin-bottom:10px}.ch-anns-hd .ch-anns-t{flex:1;font-size:15px;font-weight:800}.ch-anns{background:var(--surface2,#f6f6fb);border-radius:14px;padding:12px;margin:0 0 14px}.ch-anns-x{margin-left:auto}.ch-pill.dir-in{background:#E0F2FE;color:#0369A1}.ch-pill.dir-sent{background:#CCFBF1;color:#0F766E}</style>`);
/* ===================== შიდა ჯგუფური ჩატი (ობიექტზე მიბმული თანამშრომლები + ადმინი) ===================== */
if(!COLS.includes('igmsg')){COLS.push('igmsg')}
if(!col.igmsg)col.igmsg=[];
const igAdminActor=()=>['admin','manager'].includes(realRole())&&!S.viewAs;
function chatIgUnit(){const own=S.emp&&S.emp.unitId;const ownOk=own&&(byId('units',own)||{}).type!=='org';if(!igAdminActor())return ownOk?own:(own||'');const opts=col.units.filter(u=>u.type!=='org');if(S._igUnit&&opts.some(u=>u.id===S._igUnit))return S._igUnit;if(ownOk)return own;return opts.length?opts[0].id:''}
function igMembers(unit){return activeEmps().filter(e=>e.unitId===unit)}
function igMgmt(unit){try{const ids=new Set((col.users||[]).filter(u=>['admin','manager'].includes(u.role)&&u.active!==false).map(u=>u.employeeId));return activeEmps().filter(e=>ids.has(e.id)&&e.unitId!==unit)}catch(e){return []}}
const IG_PAL=['#7C3AED','#2563EB','#DB2777','#059669','#D97706','#0891B2','#DC2626','#4F46E5','#9333EA','#0D9488','#C026D3','#EA580C'];
function igNameColor(id,adm){if(adm)return '#B45309';let h=0;const s=String(id||'');for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return IG_PAL[h%IG_PAL.length]}
function igFace(e,color,adm){if(adm)return `<span class="igf-av adm">👑</span>`;if(e&&e.photo&&/^data:/.test(e.photo))return `<img class="igf-av" src="${e.photo}" alt="">`;const nm=(empName(e)||'?').trim();return `<span class="igf-av" style="background:${color}22;color:${color}">${esc(nm[0]||'?')}</span>`}
function igDayLabel(d){try{const t=todayISO();if(d===t)return 'დღეს';if(d===iso(new Date(Date.now()-864e5)))return 'გუშინ';return fmt(d)}catch(e){return fmt(d)}}
function igZoom(mid){const m=byId('igmsg',mid);if(!m||!m.pic)return;openModal(`<div class="ch-zoom"><img src="${m.pic}" alt="ფოტო"><button class="btn" onclick="closeModal()">დახურვა</button></div>`)}
function igBubble(m){const own=m.byEmp===S.emp.id;const by=byId('employees',m.byEmp)||{};const nm=m.adm?'ადმინისტრატორი':(empName(by)||'—');const tm=hhmm(m.at);   if(true){
    const pic=m.pic?`<img class="igf-pic" src="${m.pic}" onclick="igZoom('${m.id||''}')" alt="ფოტო">`:'';
    if(own){
      const body=m.pic
        ? `<div class="igf-bub me pic">${pic}</div><div class="igf-tm me">${tm} <span class="igf-ck">${igSeen(m)?'✓✓':'✓'}</span></div>`
        : `<div class="igf-bub me"><div class="igf-tx">${esc(m.text||'')}</div></div><div class="igf-tm me">${tm} <span class="igf-ck">${igSeen(m)?'✓✓':'✓'}</span></div>`;
      return `<div class="igf-row me"><div class="igf-main me"><div class="igf-nm me">${m.adm ? nm : "თქვენ"}</div>${body}</div></div>`;
    }
    const col=igNameColor(m.byEmp,m.adm);const av=igFace(by,col,m.adm);
    const inner=m.pic
      ? `<div class="igf-bub them pic">${pic}</div><div class="igf-tm">${tm}</div>`
      : `<div class="igf-line"><div class="igf-bub them"><div class="igf-tx">${esc(m.text||'')}</div></div><span class="igf-tm">${tm}</span></div>`;
    return `<div class="igf-row them">${av}<div class="igf-main"><div class="igf-nm" style="color:${col}">${esc(nm)}</div>${inner}</div></div>`;
  }
  return `<div class="ch-msg ${m.adm?'adm':(own?'me':'them')}">${m.pic?`<img class="ch-mpic" src="${m.pic}" alt="ფოტო">`:''}${m.text?`<div class="ch-mtx">${esc(m.text)}</div>`:''}<div class="ch-mmeta">${esc(nm)} · ${hhmm(m.at)}</div></div>`;}
function igThreadHtml(msgs){if(!msgs.length)return '<div class="small muted ig-empty">ჯერ წერილი არ არის — დაიწყე საუბარი 👋</div>';let out='';let day='';msgs.forEach(m=>{const d=tbDay(m.at);if(d!==day){day=d;out+=`<div class="igf-day"><span>${igDayLabel(d)}</span></div>`}out+=igBubble(m)});return out}
function chatIntraView(){const unit=chatIgUnit();const adminU=igAdminActor();const ownOrg=!(S.emp&&S.emp.unitId&&(byId('units',S.emp.unitId)||{}).type!=='org');
  let picker='';
  if(adminU){const opts=col.units.filter(u=>u.type!=='org');picker=`<div class="ig-pick"><label class="sw-l">აირჩიე ობიექტი</label><select class="sv-in" onchange="S._igUnit=this.value;render()">${opts.map(u=>`<option value="${u.id}" ${unit===u.id?'selected':''}>${esc(chatUnitName(u.id))}</option>`).join('')}</select></div>`;}
  if(!unit)return picker+'<div class="card empty">'+(adminU?'ობიექტი ჯერ არ არის':'შიდა ჯგუფი მხოლოდ იმ ობიექტის თანამშრომლებისთვისაა, რომელსაც მიეკუთვნებით')+'</div>';
  const members=igMembers(unit);const msgs=col.igmsg.filter(m=>m.unit===unit).sort((a,b)=>a.at.localeCompare(b.at));
  const isMember=members.some(e=>e.id===S.emp.id);const canPost=isMember||adminU;
  if(msgs.length){setTimeout(()=>{try{const k='ig_'+unit;const last=msgs[msgs.length-1].at;const r=byId('chatread','ig_'+unit+'_'+(S.me?S.me.id:''));if(!r||r.at<last)dbSet('chatread','ig_'+unit+'_'+(S.me?S.me.id:''),{userId:(S.me?S.me.id:''),at:last})}catch(e){}},700)}
  const head=`<div class="ig-head">${chatUnitLogo(unit)}<div class="ig-h-t"><b>${esc(chatUnitName(unit))} — შიდა ჯგუფი</b><div class="small muted">${members.length} თანამშრომელი · 👑 ხელმძღვანელობა</div></div></div>`;
  /* 2026-12-10: თანამშრომლის ხედში ადმინისტრატორის როლის მქონეთა სახელები არ ჩანს — ერთი „ადმინისტრატორი“ */
  const _mg=igMgmt(unit),_admIds=new Set((col.users||[]).filter(u=>u.role==='admin'&&u.active!==false).map(u=>u.employeeId)),_hide=S.workspace!=='admin',_shown=_mg.filter(e=>!(_hide&&_admIds.has(e.id))),_hasAdm=_hide&&_mg.some(e=>_admIds.has(e.id));
  const _mgChips=_shown.map(e=>`<span class="ig-chip adm">👑 ${esc(empName(e))}</span>`).join('')+(_hasAdm?'<span class="ig-chip adm">👑 ადმინისტრატორი</span>':'');
  const chips=`<details class="ig-mem"><summary>👥 ჯგუფის წევრები (${members.length+(_shown.length+(_hasAdm?1:0)||1)})</summary><div class="ig-mem-l">${members.map(e=>`<span class="ig-chip">${empFace(e,24)}${esc(empName(e))}</span>`).join('')}${_mgChips||'<span class="ig-chip adm">🛠 ხელმძღვანელობა</span>'}</div></details>`;
  const _f=true;
  const thread=`<div class="ig-thread${_f?' igf-thread':''}">${_f?igThreadHtml(msgs):(msgs.length?msgs.map(igBubble).join(''):'<div class="small muted ig-empty">ჯერ წერილი არ არის — დაიწყე საუბარი 👋</div>')}</div>`;
  const compose=canPost?(_f
    ? `<div class="igf-compose">${chatPicker()}<div class="igf-crow"><label class="igf-cam"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg><span>ფოტო</span><input type="file" accept="image/*" multiple hidden onchange="chatAddPics(this)"></label><textarea id="igta" rows="1" class="igf-cin" placeholder="მიწერე…" oninput="chGrow(this)" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();igSend('${unit}')}"></textarea><button class="igf-send" onclick="igSend('${unit}')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg> გაგზავნა</button></div></div>`
    : `<div class="ch-reply big"><textarea id="igta" class="sv-ta" placeholder="მიწერე…" onkeydown="if(event.key==='Enter'&&(event.ctrlKey||event.metaKey))igSend('${unit}')"></textarea>${chatPicker()}<button class="btn primary" onclick="igSend('${unit}')">✈ გაგზავნა</button></div>`
  ):'<div class="ch-closed-note">ამ ჯგუფში წერა არ შეგიძლია</div>';
  return picker+head+chips+thread+compose;}
function chatShowSent(input,sentText){
  input=input&&document.getElementById(input.id);
  if(!input){render();return;}
  const draft=input.value.trim()===sentText?'':input.value;
  const focused=document.activeElement===input;
  render();
  const composer=document.getElementById(input.id);
  if(!composer)return;
  composer.value=draft;
  if(focused)composer.focus({preventScroll:true});
  const thread=document.querySelector('#ghr-new-chat .scx-scroll,#ghr-new-chat .ig-thread,#ghr-new-chat .ch-thread');
  if(thread){
    thread.scrollTop=thread.scrollHeight;
    if(thread.scrollHeight<=thread.clientHeight)thread.lastElementChild?.scrollIntoView({block:'nearest'});
  }
}
async function igSend(unit){
  const guard=hrCommunicationGuard(), actor=S.emp?.id, adm=igAdminActor();
  if(!guard()||!unit||unit!==chatIgUnit()||S._igSending)return;
  const inp=document.getElementById('igta'),text=(inp?.value||'').trim(),pics=(S._chPics||[]).slice();
  if(!text&&!pics.length)return;
  const operation=chatReceipt(S,'_igSendReceipt',[actor,unit],text,pics);
  const base=Date.now(),at=new Date(base+pics.length).toISOString();
  S._igSending=true;
  try{
    await commitHRWorkspace(['igmsg','notifications'],db=>{
      const employee=db.employees.find(e=>e.id===actor);
      if(!employee||!db.units.some(u=>u.id===unit)||(employee.unitId!==unit&&!adm))throw Error('group changed');
      if(db.igmsg.some(m=>m.sendId===operation&&m.unit===unit&&m.byEmp===actor))return;
      chatAppendPieces(db.igmsg,{unit,byEmp:actor,adm,sendId:operation},text,pics,base);
      const notice='👥 '+chatUnitName(unit)+' — შიდა ჯგუფი: '+(adm?'ადმინისტრატორი':empName(employee));
      for(const employeeId of chatNotifyTargets(unit,actor,base,db))chatAppendNotice(db,employeeId,notice,at,{igUnit:unit});
    },guard,[['employees',actor],['units',unit]]);
    if(guard()&&S._chIntra&&chatIgUnit()===unit){S._igSendReceipt=null;S._chPics=[];chatShowSent(inp,text);}
  }catch{if(guard())toast('ჯგუფის წერილი ვერ შეინახა. ხელახლა სცადეთ.');}
  finally{S._igSending=false;}
}
{const _o=openNotif;openNotif=async function(id){const n=byId('notifications',id);if(n&&n.igUnit){if(!n.read)await dbSet('notifications',id,{...n,read:true});S._chIntra=true;S._chCtrl=false;S._chId=null;S._chNew=false;if((byId('units',n.igUnit)||{}).type!=='org'&&(!S.emp||S.emp.unitId!==n.igUnit))S._igUnit=n.igUnit;go('chat');return}return _o(id)}}
document.head.insertAdjacentHTML('beforeend',`<style>.ig-pick{margin:0 0 12px}.ig-head{display:flex;align-items:center;gap:12px;background:var(--surface2,#f6f6fb);border-radius:14px;padding:12px;margin:0 0 10px}.ig-h-t b{font-size:15px}.ig-mem{margin:0 0 12px}.ig-mem>summary{cursor:pointer;font-weight:700;font-size:13.5px;color:var(--accent);padding:4px 2px;list-style:none}.ig-mem>summary::-webkit-details-marker{display:none}.ig-mem-l{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.ig-chip{display:inline-flex;align-items:center;gap:6px;background:var(--surface2,#f1f1f6);border-radius:20px;padding:4px 12px 4px 4px;font-size:13px;font-weight:600}.ig-chip.adm{background:#FEF3C7;color:#92400E;padding:4px 12px}.ig-thread{display:flex;flex-direction:column;gap:8px;margin:4px 0 12px;min-height:40px}.ig-empty{text-align:center;padding:24px}</style>`);
/* ---- main view routing ---- */
function chatView(){
  if(S._chNew)return chatNewForm();
  if(S._chId&&byId('chats',S._chId))return chatConvScreen(S._chId);
  S._chId=null;return chatList();
}

/* ---- list ---- */
function chatList(){
  const tab=(S._chTab==='arch')?'arch':'all';const q=(S._chQ||'').toLowerCase().trim();const onlyUnread=!!S._chUnread;
  const mine=new Set(chatMyUnits());
  const seg=`<div class="ch-seg"><button class="${S._chIntra&&!S._chCtrl?'on':''}" onclick="S._chIntra=true;S._chCtrl=false;render()">შიდა ჩატი</button><button class="${!S._chIntra&&!S._chCtrl?'on':''}" onclick="S._chIntra=false;S._chCtrl=false;render()">სხვა ობიექტები</button>${chatCanCtrl()?`<button class="${S._chCtrl?'on':''}" onclick="S._chCtrl=true;S._chIntra=false;render()">🛠 კონტროლი</button>`:''}</div>`;
  if(chatCanCtrl()&&S._chCtrl)return `${sosBanner()}<div class="page-head"><h1>მიმოწერის კონტროლი</h1></div>${seg}${chatAdminPanel()}`;
  if(S._chIntra)return `${chatQuickBar()}${sosBanner()}${chatNewsTop()}${seg}${chatIntraView()}`;
  const tabs=`<div class="ch-tabs"><button class="${tab!=='arch'?'on':''}" onclick="S._chTab='all';render()">მიმოწერა${chatInboxUnread()?` <span class="ch-b">${chatInboxUnread()}</span>`:''}</button><button class="${tab==='arch'?'on':''}" onclick="S._chTab='arch';render()">დასრულებული</button></div>`;
  const tools=`<div class="ch-tools"><input class="sx-in" placeholder="ძიება — ტექსტი, ობიექტი…" value="${esc(S._chQ||'')}" oninput="S._chQ=this.value;clearTimeout(S._chT);S._chT=setTimeout(render,250)">${tab!=='arch'?`<button class="ch-uf ${onlyUnread?'on':''}" onclick="S._chUnread=!S._chUnread;render()">წაუკითხავი</button>`:''}</div>`;
  let items='';
  const match=(ch,unitForName)=>!q||(chatShort(ch.text,999)+' '+chatUnitName(unitForName)+' '+chatUnitName(ch.byUnit)).toLowerCase().includes(q);
  if(tab!=='arch'){
    const rows=[];
    chatMyRecvConvs().filter(cv=>(byId('chats',cv.chatId)||{}).status!=='archived'||cv.status==='open').forEach(cv=>{const ch=byId('chats',cv.chatId);if(!ch||!match(ch,ch.byUnit))return;const un=chatConvUnread(cv);if(onlyUnread&&!un)return;const closed=cv.status==='closed';const last=chatMsgsOf(ch.id,cv.id).slice(-1)[0]||{at:ch.at};rows.push({un,at:last.at||ch.at,html:`<button class="ch-item ${un?'unread':''}" onclick="chatOpen('${ch.id}')"><span class="ch-av">${chatUnitLogo(ch.byUnit)}</span><span class="ch-it-b"><span class="ch-it-h"><b>${esc(chatSenderName(ch))}</b><span class="num ch-tm">${chatWhen(last.at)}</span></span><span class="ch-it-t">${esc(chatShort(ch.text))}</span><span class="ch-it-s"><span class="ch-pill dir-in">↘ შემოსული</span>${closed?'<span class="ch-pill n">შენთვის დახურულია</span>':'<span class="ch-pill ok">ღია</span>'}${un?`<span class="ch-b">${un}</span>`:''}</span></span></button>`})});
    if(!onlyUnread)col.chats.filter(ch=>ch.byEmp===S.emp.id&&ch.status!=='archived'&&match(ch,ch.byUnit)).forEach(ch=>{const cvs=chatConvsOf(ch.id);const ans=cvs.filter(cv=>chatMsgsOf(ch.id,cv.id).some(m=>m.side==='recipient')).length;const last=chatMsgsOf(ch.id).slice(-1)[0]||{at:ch.at};rows.push({un:0,at:last.at||ch.at,html:`<button class="ch-item" onclick="chatOpen('${ch.id}')"><span class="ch-av ch-av-multi">↗</span><span class="ch-it-b"><span class="ch-it-h"><b>${esc(chatShort(ch.text,30))}</b><span class="num ch-tm">${chatWhen(last.at)}</span></span><span class="ch-it-t">→ ${cvs.map(cv=>esc(chatUnitName(cv.unit))).join(', ')}</span><span class="ch-it-s"><span class="ch-pill dir-sent">↗ გაგზავნილი</span><span class="ch-pill ${ans===cvs.length&&cvs.length?'ok':'warn'}">${ans}/${cvs.length} პასუხი</span></span></span></button>`})});
    rows.sort((a,b)=>(b.at||'').localeCompare(a.at||''));
    const _unr=rows.filter(r=>r.un>0),_act=rows.filter(r=>!r.un);
    items=rows.length?((_unr.length?`<div class="ch-sec">● წაუკითხავი (${_unr.length})</div>`+_unr.map(r=>r.html).join(''):'')+(_act.length?`<div class="ch-sec">მიმდინარე</div>`+_act.map(r=>r.html).join(''):'')):`<div class="card empty">${onlyUnread?'წაუკითხავი მიმოწერა არ არის':'მიმოწერა ჯერ არ არის — დააჭირე „✍️ ახალი“'}</div>`;
  } else {
    const party=ch=>ch.byEmp===S.emp.id||chatConvsOf(ch.id).some(cv=>mine.has(cv.unit));
    let chats=col.chats.filter(ch=>ch.status==='archived'&&party(ch)).filter(ch=>match(ch,ch.byUnit)).sort((a,b)=>(b.archivedAt||b.at).localeCompare(a.archivedAt||a.at));
    items=chats.length?chats.map(ch=>`<button class="ch-item ch-arch" onclick="chatOpen('${ch.id}')"><span class="ch-av">${chatUnitLogo(ch.byUnit)}</span><span class="ch-it-b"><span class="ch-it-h"><b>${esc(chatUnitName(ch.byUnit))}</b><span class="num ch-tm">${chatWhen(ch.archivedAt||ch.at)}</span></span><span class="ch-it-t">${esc(chatShort(ch.text))}</span><span class="ch-it-s"><span class="ch-pill n">არქივი</span></span></span></button>`).join(''):`<div class="card empty">არქივი ცარიელია</div>`;
  }
  return `${chatQuickBar()}${sosBanner()}${chatNewsTop()}${seg}${tabs}${tools}<div class="ch-list">${items}</div>`;
}
function chatWhen(iso2){if(!iso2)return '';const d=tbDay(iso2),t=hhmm(iso2);return d===todayISO()?t:(d===addDays(todayISO(),-1)?'გუშინ':fmt(d))}
function chatOpen(id){S._chId=id;S._chNew=false;S._chSel=null;S._chInt=false;render()}
function chatNew(){S._chNew={from:(chatMyUnits()[0]||''),to:[],text:'',q:''};S._chPics=[];S._chId=null;render()}
function chatBack(){S._chId=null;S._chNew=false;S._chSel=null;S._chPics=[];render()}

/* ---- new message form ---- */
function chatNewForm(){
  const d=S._chNew;const myU=chatMyUnits();
  const fromSel=myU.length>1?`<select class="sv-in" onchange="S._chNew.from=this.value">${myU.map(u=>`<option value="${u}" ${d.from===u?'selected':''}>${esc(chatUnitName(u))}</option>`).join('')}</select>`:`<div class="ch-from">${chatUnitLogo(d.from)}<b>${esc(chatUnitName(d.from))}</b></div>`;
  const q=(d.q||'').toLowerCase().trim();
  const opts=chatAllUnits().filter(u=>u.id!==d.from).filter(u=>!q||chatUnitName(u.id).toLowerCase().includes(q));
  const chips=d.to.length?`<div class="ch-chips">${d.to.map(u=>`<span class="ch-chip">${esc(chatUnitName(u))}<button onclick="chatToggleTo('${u}')" aria-label="მოხსნა">✕</button></span>`).join('')}</div>`:'';
  const list=`<div class="ch-pick">${opts.map(u=>`<button class="ch-pk ${d.to.includes(u.id)?'on':''}" onclick="chatToggleTo('${u.id}')"><span class="ch-av">${chatUnitLogo(u.id)}</span><span>${esc(chatUnitName(u.id))}</span><span class="ch-pk-c">${d.to.includes(u.id)?'✓':''}</span></button>`).join('')||'<div class="small muted" style="padding:10px">ობიექტი ვერ მოიძებნა</div>'}</div>`;
  return `<div class="page-head"><div><button class="btn sm" onclick="chatBack()">← უკან</button><h1>ახალი მიმოწერა</h1></div></div>
  <div class="card"><label class="sw-l">გამგზავნი ობიექტი</label>${fromSel}
   <label class="sw-l" style="margin-top:14px">მიმღები ობიექტები</label>${chips}
   <input class="sx-in" placeholder="ობიექტის ძებნა…" value="${esc(d.q||'')}" oninput="S._chNew.q=this.value;render()">${list}</div>
  <div class="card"><label class="sw-l">წერილი</label><textarea class="sv-ta" placeholder="დაწერე კითხვა… (პროდუქტის კოდი პირდაპირ ტექსტში შეგიძლია)" oninput="S._chNew.text=this.value">${esc(d.text)}</textarea>${chatPicker()}</div>
  <div class="sv-foot"><button class="btn" onclick="chatBack()">გაუქმება</button><button class="btn primary" onclick="chatConfirmSend()">✈ გაგზავნა</button></div>`;
}
function chatToggleTo(u){const d=S._chNew;if(!d)return;const i=d.to.indexOf(u);if(i>=0)d.to.splice(i,1);else d.to.push(u);render()}
function chatConfirmSend(){const d=S._chNew;if(!d)return;if(!d.to.length){toast('აირჩიე მინიმუმ ერთი მიმღები ობიექტი');return}if(!(d.text||'').trim()&&!(S._chPics||[]).length){toast('დაწერე წერილი ან დაამატე ფოტო');return}
  /* განმეორებითი დადასტურების გარეშე — პირდაპირ იგზავნება */
  return chatSend();
}
function chatReceipt(host,slot,scope,text,pics){
  const key=JSON.stringify(scope), old=host[slot];
  if(old?.key===key&&old.text===text&&old.pics.length===pics.length&&old.pics.every((p,i)=>p===pics[i]))return old.id;
  const id=uid();host[slot]={id,key,text,pics};return id;
}
function chatAppendPieces(rows,shared,text,pics,base){
  for(const [index,pic] of pics.entries())rows.push({...shared,id:uid(),pic,at:new Date(base+index).toISOString()});
  if(text)rows.push({...shared,id:uid(),text,at:new Date(base+pics.length).toISOString()});
}
function chatRecordRead(db,account,convId,at){
  const id=account+'_'+convId, row=db.chatread.find(r=>r.id===id);
  if(!row)db.chatread.push({id,convId,userId:account,at});
  else if(row.at<at)row.at=at;
}
function chatAppendNotice(db,employeeId,text,at,extra){
  if(globalThis.HRSimulation)return; // The server resolves recipients from the full assigned roster.
  db.notifications.push({id:uid(),employeeId,text,type:'info',at,read:false,...extra});
}
function chatAppendNotices(db,unit,actor,chatId,convId,text,at,alreadyNotified){
  for(const employeeId of chatNotifyTargets(unit,actor,Date.parse(at),db)){
    if(employeeId===alreadyNotified)continue;
    chatAppendNotice(db,employeeId,text,at,{chatC:true,chatId,convId});
  }
}
async function chatSend(){
  const draft=S._chNew, actor=S.emp?.id, allowed=hrCommunicationGuard();
  const guard=()=>allowed()&&S._chNew===draft;
  if(!draft||!guard()||S._chSending)return;
  const from=draft.from, text=String(draft.text||'').trim(), pics=(S._chPics||[]).slice();
  const targets=[...new Set(draft.to||[])];
  if(!targets.length||(!text&&!pics.length)||!chatMyUnits().includes(from))return;
  const id=chatReceipt(draft,'sendReceipt',[actor,from,targets],text,pics);
  const at=new Date().toISOString(), adm=chatAdminActor();
  S._chSending=true;
  try{
    await commitHRWorkspace(['chats','chatconv','notifications','audit'],db=>{
      if(db.employees.find(e=>e.id===actor)?.unitId!==from||
         targets.some(u=>u===from||!db.units.some(row=>row.id===u&&row.type!=='org')))throw Error('recipient changed');
      const prior=db.chats.find(ch=>ch.id===id);
      if(prior){if(prior.byEmp!==actor||prior.byUnit!==from)throw Error('chat conflict');return;}
      const seq=1+db.chats.reduce((max,ch)=>Math.max(max,Number(ch.seq)||0),0);
      db.chats.push({id,byUnit:from,byEmp:actor,text,pics,at,status:'open',seq,adm});
      for(const unit of targets){
        const cid=uid();db.chatconv.push({id:cid,chatId:id,unit,status:'open',at});
        chatAppendNotices(db,unit,actor,id,cid,'💬 ახალი სამსახურებრივი კითხვა — '+chatUnitName(from),at);
      }
      db.audit.push({id:uid(),at,by:actor,byName:empName(S.emp),action:'chat.create',detail:chatUnitName(from)+' → '+targets.map(chatUnitName).join(', ')});
    },guard,[['employees',actor],...targets.map(unit=>['units',unit])]);
    if(guard()){
      S._chNew=false;S._chPics=[];S._chId=id;closeModal();toast('გაიგზავნა ✓');render();
    }
  }catch{if(guard())toast('წერილი ვერ შეინახა. ხელახლა სცადეთ.');}
  finally{S._chSending=false;}
}
/* ---- conversation screen ---- */
const OFF_BDG='<span class="off-bdg">ოფიციალური</span>';
function officialName(by){const nm=empName(by);return (nm&&nm!=='—'?esc(nm):'ადმინისტრაცია')+OFF_BDG}
function chatMsgBubble(m,senderUnit){const adm=m.side==='admin';const own=m.side==='sender';const who=own?senderUnit:m.unit;const by=(byId('employees',m.byEmp)||{});const nm=empName(by)||'';const _meta=adm?(officialName(by)):(esc(chatUnitName(who))+(nm?' · '+esc(nm):''));
  if(typeof S!=='undefined'&&S.workspace!=='admin'){const name=adm?officialName(by):(own?'თქვენ':esc(chatUnitName(who)));
    return `<div class="ch-msg ${adm?'adm':(own?'me':'them')}"><div class="ch-mname">${name}</div>${m.pic?`<img class="ch-mpic" src="${m.pic}" onclick="chatZoom('${m.id}')" alt="ფოტო">`:''}${m.text?`<div class="ch-mtx">${esc(m.text)}</div>`:''}<div class="ch-mmeta">${hhmm(m.at)}${own?' <span class="ch-rr">✓✓</span>':''}</div></div>`}
  return `<div class="ch-msg ${adm?'adm':(own?'me':'them')}">${m.pic?`<img class="ch-mpic" src="${m.pic}" onclick="chatZoom('${m.id}')" alt="ფოტო">`:''}${m.text?`<div class="ch-mtx">${esc(m.text)}</div>`:''}<div class="ch-mmeta">${_meta} · ${hhmm(m.at)}</div></div>`}
function chatZoom(mid){const m=byId('chatmsg',mid);if(!m||!m.pic)return;openModal(`<div class="ch-zoom"><img src="${m.pic}" alt="ფოტო"><button class="btn" onclick="closeModal()">დახურვა</button></div>`)}
function scxUnitTile(unit){const col=(typeof igNameColor==='function'?igNameColor(unit,false):'#2563EB');const un=byId('units',unit)||{};if(un.logo&&/^data:/.test(un.logo))return `<img class="scx-utile" src="${un.logo}" alt="">`;const nm=(chatUnitName(unit)||'?').trim();return `<span class="scx-utile" style="background:${col};color:#fff">${esc(nm[0]||'?')}</span>`}
function scxRecvBubble(m,chatId,canCont){const col=(typeof igNameColor==='function'?igNameColor(m.unit,false):'#2563EB');const nm=chatUnitName(m.unit);const tm=hhmm(m.at);const pic=m.pic?`<img class="igf-pic" src="${m.pic}" onclick="chatZoom('${m.id||''}')" alt="ფოტო">`:'';const text=m.text?`<div class="igf-tx">${esc(m.text)}</div>`:'';const cont='';/* „მასთან გაგრძელება“ (სხვა ობიექტების დახურვა) მოხსნილია — მიმოწერა ყველა ობიექტთან რჩება */
  const ava=(typeof scxUnitTile==='function')?`<div class="scx-ravatar">${scxUnitTile(m.unit)}</div>`:'';
  return `<div class="scx-rmsg">${ava}<div class="scx-rcol"><div class="scx-rnm" style="color:${col}">${esc(nm)}</div><div class="scx-rbub">${pic}${text}<div class="scx-rfoot">${cont}<span class="scx-rtm">${tm}</span></div></div></div></div>`}

function chatConvScreen(chatId){const ch=byId('chats',chatId);if(!ch)return '<div class="card empty">ვერ მოიძებნა</div>';
  /* Clean one-thread messaging design for everyone, admin included (previously admin saw a
     separate grouped control panel). Messaging stays with all objects at once. */
  const _fresh=(typeof S!=='undefined');
  const _arch=ch.status==='archived';const _openC=chatConvsOf(chatId).filter(cv=>cv.status!=='closed');const _canEnd=chatIsSender(ch)&&!_arch&&_openC.length;
  const back=_fresh
    ? `<div class="chx-head"><button class="chx-back" onclick="chatBack()" aria-label="უკან"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button><span class="chx-ic">${chatUnitLogo(ch.byUnit)}</span><div class="chx-ht"><b>${esc(chatSenderName(ch))}</b><span class="chx-st ${_arch?'done':'live'}">${_arch?'🔒 დასრულებულია':'<i class="chx-dot"></i>მიმდინარე'}</span></div><div class="chx-act">${_canEnd?`<button class="chx-end" onclick="chatEndAll('${chatId}')">✓ დასრულება</button>`:''}</div></div>${_arch?'<div class="chx-lock">🔒 მხოლოდ დათვალიერება</div>':''}`
    : `<div class="page-head"><div><button class="btn sm" onclick="chatBack()">← ჩატები</button><h1>${esc(chatShort(ch.text,30))}</h1><p class="small muted">${ch.status==='archived'?'არქივი':'ღია'} · ${esc(chatSenderName(ch))}</p></div></div>`;
  const sender=chatIsSender(ch);
  const mine=new Set(chatMyUnits());
  const opening=`<div class="ch-open"><div class="ch-op-h">${chatUnitLogo(ch.byUnit)}<div><b>${esc(chatSenderName(ch))}</b><div class="small muted">${fmt(tbDay(ch.at))} ${hhmm(ch.at)}${sender?' · შენი კითხვა':''}</div></div></div>${ch.text?`<div class="ch-op-tx">${esc(ch.text)}</div>`:''}${(ch.pics||[]).length?`<div class="ch-op-ph">${ch.pics.map((p,i)=>`<img src="${p}" onclick="chatZoomChat('${ch.id}',${i})" alt="ფოტო">`).join('')}</div>`:''}</div>`;
  if(sender){
    const convs=chatConvsOf(chatId);
    const _openC=convs.filter(cv=>cv.status!=='closed');
    if(_fresh){
      const chips=convs.map(cv=>{const cl=cv.status==='closed';const rep=chatMsgsOf(ch.id,cv.id).some(m=>m.side==='recipient');const ck=false;/* ჩიპზე დაჭერით სხვების დახურვა მოხსნილია */const nm=chatUnitName(cv.unit);const st=cl?'cl':(rep?'rep':'wait');const lbl=cl?'დახურული':(rep?'უპასუხა':'ელოდება');return `<${ck?'button':'span'} class="scx-chip ${st}" data-n="${esc(nm.toLowerCase())}" ${ck?`onclick="chatContinueOnly('${chatId}','${cv.unit}')"`:''}><span class="scx-ava">${scxUnitTile(cv.unit)}</span><span class="scx-cb"><span class="scx-cn">${esc(nm)}</span><span class="scx-cs"><i class="scx-dot"></i>${lbl}</span></span></${ck?'button':'span'}>`;}).join('');
      const _many=convs.length;
      const panel=`<div class="scx-panel"><div class="scx-ph"><span class="scx-pic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3.6 19a5.4 5.4 0 0 1 10.8 0"/><circle cx="16.4" cy="7.4" r="2.3"/><path d="M15.6 12.8a5 5 0 0 1 4.8 5.4"/></svg></span><div class="scx-plbl">ობიექტები (${_many})</div><button class="scx-addobj" onclick="chatAddObject('${chatId}')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>დამატება</button></div><div class="scx-chips${_many<=6?' exp':''}">${chips}</div>${_many>6?`<button class="scx-more" onclick="var w=this.closest('.scx-panel').querySelector('.scx-chips');var e=w.classList.toggle('exp');this.innerHTML=e?'▲ ნაკლები':'▼ ყველა ('+${_many}+')'">▼ ყველა (${_many})</button>`:''}</div>`;
      const seen=new Set();const all=[];convs.forEach(cv=>chatMsgsOf(ch.id,cv.id).forEach(m=>{if(m.side==='sender'){const k='s|'+(m.text||'')+'|'+(m.pic||'')+'|'+m.at;if(seen.has(k))return;seen.add(k);}all.push(m);}));all.sort((a,b)=>a.at.localeCompare(b.at));
      const _openM={side:'sender',text:ch.text,at:ch.at,pic:(ch.pics&&ch.pics[0])||'',byEmp:ch.byEmp,id:'_open'};
      const thread=[_openM,...all].map(m=>{if(m.side==='recipient')return scxRecvBubble(m,chatId,_openC.length>1);return chatMsgBubble(m,ch.byUnit);}).join('');
      const compose=_openC.length?`<div class="igf-compose">${chatPicker()}<div class="igf-crow"><label class="igf-cam"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg><span>ფოტო</span><input type="file" accept="image/*" multiple hidden onchange="chatAddPics(this)"></label><textarea id="chb_${chatId}" rows="1" class="igf-cin" oninput="chGrow(this)" placeholder="მიწერე ყველას (${_openC.length})…"></textarea><button class="igf-send scx-sendall" onclick="chatBroadcast('${chatId}')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg> გაგზავნა ყველას</button></div></div>`:(ch.status==='archived'?'<div class="ch-done-note">ეს საკითხი დასრულებულია და არქივშია.</div>':'<div class="ch-closed-note">ყველა ობიექტთან დასრულდა.</div>');
      return `<div class="scx-screen">${back}<div class="scx-scroll">${panel}<div class="ch-thread scx-thread">${thread}</div></div>${compose}</div>`;
    }
    const groups=convs.map(cv=>{const msgs=chatMsgsOf(chatId,cv.id);const closed=cv.status==='closed';
      const body=msgs.length?msgs.map(m=>chatMsgBubble(m,ch.byUnit)).join(''):(closed?'<div class="small muted ch-noans">პასუხი არ ყოფილა</div>':'<div class="small muted ch-noans">პასუხს ელოდება…</div>');
      const _canReply=!closed||(chatAdminActor()&&S._chInt);
      const reply=_canReply?`<div class="ch-reply"><input id="chr_${cv.id}" class="sx-in" placeholder="${closed?'🛠 ადმინის ჩანაწერი…':('პასუხი '+esc(chatUnitName(cv.unit))+'-თან…')}" onkeydown="if(event.key==='Enter')chatReply('${cv.id}')"><button class="btn sm primary" onclick="chatReply('${cv.id}')">➤</button></div>`:'';
      const _only='';/* „მხოლოდ ამათთან“ (სხვების დახურვა) მოხსნილია — მიმოწერა ყველა ობიექტთან რჩება */
      return `<div class="ch-grp ${closed?'closed':''}"><div class="ch-grp-h">${chatUnitLogo(cv.unit)}<b>${esc(chatUnitName(cv.unit))}</b>${closed?'<span class="ch-pill n">დასრულდა</span>':'<span class="ch-pill ok">ღია</span>'}${_only}</div><div class="ch-grp-b">${body}</div>${reply}</div>`}).join('');
    const openConvs=convs.filter(cv=>cv.status!=='closed');
    const mgmt=(ch.status!=='archived'&&openConvs.length)?`<div class="ch-mgmt"><button class="btn ch-end" onclick="chatEndAll('${chatId}')">✓ დასრულება</button></div>`:(ch.status==='archived'?'<div class="ch-done-note">ეს საკითხი დასრულებულია და არქივშია.</div>':'');
    const _scChips=(S.workspace!=='admin'&&convs.length)?`<div class="scx-wrap"><div class="scx-lbl">მონიშნული ობიექტები (${convs.length})</div><div class="scx-chips">${convs.map(cv=>{const cl=cv.status==='closed';const rep=chatMsgsOf(ch.id,cv.id).some(m=>m.side==='recipient');return `<span class="scx-chip ${cl?'cl':(rep?'rep':'wait')}">${chatUnitLogo(cv.unit)}<span class="scx-cn">${esc(chatUnitName(cv.unit))}</span><i class="scx-dot"></i></span>`}).join('')}</div></div>`:'';
    return back+opening+_scChips+(chatAdminActor()?`<div class="ch-adm-note"><span>🛠 ადმინის რეჟიმი — ხედავ ყველა საუბარს</span><button class="btn sm ${S._chInt?'primary':''}" onclick="S._chInt=!S._chInt;render()">${S._chInt?'✓ ჩარევა ჩართული':'🛠 ჩაერთე'}</button></div>`:'')+`<div class="ch-groups">${groups}</div>`+mgmt;
  } else {
    const cv=convs_recipient(chatId,mine);if(!cv)return back+'<div class="card empty">ამ საუბარზე წვდომა არ გაქვს</div>';
    setTimeout(()=>chatMarkRead(cv.id),600);
    const msgs=chatMsgsOf(chatId,cv.id);const closed=cv.status==='closed'||ch.status==='archived';
    const thread=`<div class="ch-thread">${msgs.map(m=>chatMsgBubble(m,ch.byUnit)).join('')||'<div class="small muted ch-noans">დაწერე პასუხი გამგზავნ ობიექტს</div>'}</div>`;
    const reply=closed?`<div class="ch-closed-note">🔒 შენთვის დახურულია — ${esc(chatUnitName(ch.byUnit))}-მა მიმოწერა დაასრულა. წერა შეუძლებელია.</div>`:`<div class="ch-reply big"><textarea id="chr_${cv.id}" class="sv-ta" placeholder="პასუხი ${esc(chatUnitName(ch.byUnit))}-ს (შენი ობიექტის სახელით)…"></textarea>${chatPicker()}<button class="btn primary" onclick="chatReply('${cv.id}')">✈ პასუხის გაგზავნა</button></div>`;
    return back+opening+thread+reply;
  }
}
function convs_recipient(chatId,mine){return col.chatconv.find(cv=>cv.chatId===chatId&&(mine||new Set(chatMyUnits())).has(cv.unit))}
function chatZoomChat(chatId,i){const ch=byId('chats',chatId);if(!ch||!ch.pics||!ch.pics[i])return;openModal(`<div class="ch-zoom"><img src="${ch.pics[i]}" alt="ფოტო"><button class="btn" onclick="closeModal()">დახურვა</button></div>`)}

async function chatReply(cvId){
  const guard=hrCommunicationGuard(), actor=S.emp?.id, account=S.me?.id;
  const selected=byId('chatconv',cvId), chatId=selected?.chatId;
  if(!guard()||!chatId||S._chSending)return;
  const parent=byId('chats',chatId), adm=chatAdminActor();
  if(!parent||(!adm&&parent.byEmp!==actor&&!chatMyUnits().includes(selected.unit)))return;
  if(!adm&&(selected.status==='closed'||parent.status==='archived')){toast('საუბარი დასრულებულია');return;}
  const inp=document.getElementById('chr_'+cvId),text=(inp?.value||'').trim(),pics=(S._chPics||[]).slice();
  if(!text&&!pics.length){toast('დაწერე პასუხი');return;}
  const operation=chatReceipt(S,'_chReplyReceipt',[actor,cvId],text,pics);
  const base=Date.now(),at=new Date(base+pics.length).toISOString();
  S._chSending=true;
  try{
    await commitHRWorkspace(['chatmsg','chatread','notifications'],db=>{
      const ch=db.chats.find(row=>row.id===chatId), cv=db.chatconv.find(row=>row.id===cvId&&row.chatId===chatId);
      const employee=db.employees.find(e=>e.id===actor);
      if(!ch||!cv||!employee||(!adm&&(cv.status==='closed'||ch.status==='archived'||
        (ch.byEmp!==actor&&employee.unitId!==cv.unit))))throw Error('conversation changed');
      if(db.chatmsg.some(m=>m.replyId===operation&&m.byEmp===actor&&m.convId===cvId))return;
      const side=adm?'admin':ch.byEmp===actor?'sender':'recipient';
      chatAppendPieces(db.chatmsg,{chatId,convId:cvId,byEmp:actor,side,unit:cv.unit,replyId:operation,text:'',pic:''},text,pics,base);
      chatRecordRead(db,account,cvId,at);
      if(ch.byEmp!==actor){
        const toSender=adm?'🛠 ადმინისტრაცია ჩაერთო მიმოწერაში':'💬 პასუხი — '+chatUnitName(cv.unit);
        chatAppendNotice(db,ch.byEmp,toSender,at,{chatC:true,chatId,convId:cvId});
      }
      if(adm||side==='sender'){
        const toUnit=adm?'🛠 ადმინისტრაცია: ახალი წერილი':'💬 '+chatSenderName(ch)+': ახალი წერილი';
        chatAppendNotices(db,cv.unit,actor,chatId,cvId,toUnit,at,ch.byEmp);
      }
    },guard,[['chats',chatId],['chatconv',cvId],['employees',actor]]);
    if(guard()&&S._chId===chatId){S._chReplyReceipt=null;S._chPics=[];chatShowSent(inp,text);}
  }catch{if(guard())toast('პასუხი ვერ შეინახა. ხელახლა სცადეთ.');}
  finally{S._chSending=false;}
}
/* ---- sender: end / continue ---- */
function chatEndAll(chatId){const ch=byId('chats',chatId);if(!ch||!chatIsSender(ch))return;const open=chatConvsOf(chatId).filter(cv=>cv.status!=='closed');
  askYes(`დასრულდეს მიმოწერა ${open.length} ობიექტთან? საკითხი არქივში გადავა.`,async()=>{const now=new Date().toISOString();
    for(const cv of open){await dbSet('chatconv',cv.id,{...cv,status:'closed',closedBy:S.emp.id,closedAt:now});
      S._noSms=true;try{for(const eid of chatNotifyTargets(cv.unit,S.emp.id))await notify(eid,`✓ ${chatUnitName(ch.byUnit)}-მა მიმოწერა დაასრულა`,'info',{chatC:true,chatId:ch.id,convId:cv.id})}finally{S._noSms=false}}
    await dbSet('chats',chatId,{...ch,status:'archived',archivedAt:now});await audit('chat.end',chatUnitName(ch.byUnit));toast('დასრულდა და დაარქივდა');render()})}
function chatContinuePick(chatId){const ch=byId('chats',chatId);if(!ch||!chatIsSender(ch))return;const open=chatConvsOf(chatId).filter(cv=>cv.status!=='closed');
  S._chCont=new Set(open.map(cv=>cv.unit));
  const row=cv=>`<label class="ch-cont-row"><input type="checkbox" ${S._chCont.has(cv.unit)?'checked':''} onchange="chatContToggle('${cv.unit}')"> ${chatUnitLogo(cv.unit)} ${esc(chatUnitName(cv.unit))}</label>`;
  openModal(`<div class="ch-cont-m"><h2>ვისთან გავაგრძელო?</h2><p class="small muted">მონიშნული ობიექტები ღია რჩება, დანარჩენი — დაიხურება და არქივდება.</p><div class="ch-cont-list">${open.map(row).join('')}</div><div class="ch-ask-b"><button class="btn no" onclick="closeModal()">გაუქმება</button><button class="btn yes" onclick="chatContinueDo('${chatId}')">დადასტურება</button></div></div>`)}
function chatContToggle(u){if(!S._chCont)S._chCont=new Set();if(S._chCont.has(u))S._chCont.delete(u);else S._chCont.add(u);
  const m=document.querySelector('.ch-cont-m');if(m){const chk=[...m.querySelectorAll('.ch-cont-row input')];}}
async function chatContinueDo(chatId){const ch=byId('chats',chatId);if(!ch)return;const keep=S._chCont||new Set();if(!keep.size){toast('აირჩიე მინიმუმ ერთი ობიექტი');return}
  const open=chatConvsOf(chatId).filter(cv=>cv.status!=='closed');const toClose=open.filter(cv=>!keep.has(cv.unit));const now=new Date().toISOString();
  for(const cv of toClose){await dbSet('chatconv',cv.id,{...cv,status:'closed',closedBy:S.emp.id,closedAt:now});
    S._noSms=true;try{for(const eid of chatNotifyTargets(cv.unit,S.emp.id))await notify(eid,`✓ ${chatUnitName(ch.byUnit)}-მა მიმოწერა დაასრულა`,'info',{chatC:true,chatId:ch.id,convId:cv.id})}finally{S._noSms=false}}
  const stillOpen=chatConvsOf(chatId).filter(cv=>cv.status!=='closed'&&keep.has(cv.unit));
  if(!stillOpen.length)await dbSet('chats',chatId,{...ch,status:'archived',archivedAt:now});
  S._chCont=null;closeModal();await audit('chat.continue',chatUnitName(ch.byUnit)+' → '+[...keep].map(chatUnitName).join(', '));toast('განახლდა');render()}
function chatContinueOnly(chatId,unit){const ch=byId('chats',chatId);if(!ch||!chatIsSender(ch))return;askYes('დანარჩენ ობიექტებთან ჩატი დაიხუროს და მხოლოდ „'+chatUnitName(unit)+'“-თან გაგრძელდეს?',async()=>{S._chCont=new Set([unit]);await chatContinueDo(chatId)})}
async function chatBroadcast(chatId){
  const ch=byId('chats',chatId), actor=S.emp?.id, account=S.me?.id, guard=hrCommunicationGuard();
  if(!guard()||!ch||!chatIsSender(ch)||S._chSending)return;
  const inp=document.getElementById('chb_'+chatId),text=(inp?.value||'').trim(),pics=(S._chPics||[]).slice();
  if(!text&&!pics.length){toast('დაწერე წერილი');return;}
  const destinations=chatConvsOf(chatId).filter(cv=>cv.status!=='closed');
  if(!destinations.length){toast('ღია ობიექტი აღარ არის');return;}
  const ids=destinations.map(cv=>cv.id).sort();
  const operation=chatReceipt(S,'_chBroadcastReceipt',[actor,chatId,ids],text,pics);
  const base=Date.now(), at=new Date(base+pics.length).toISOString();
  const adm=chatAdminActor();
  S._chSending=true;
  try{
    await commitHRWorkspace(['chatmsg','chatread','notifications'],db=>{
      const parent=db.chats.find(row=>row.id===chatId);
      if(!parent||parent.status==='archived'||(parent.byEmp!==actor&&!adm))throw Error('chat closed');
      if(db.chatmsg.some(m=>m.chatId===chatId&&m.byEmp===actor&&m.broadcastId===operation))return;
      const open=db.chatconv.filter(cv=>cv.chatId===chatId&&cv.status!=='closed');
      if(JSON.stringify(open.map(cv=>cv.id).sort())!==JSON.stringify(ids))throw Error('recipients changed');
      for(const cv of open){
        const message={chatId,convId:cv.id,byEmp:actor,side:'sender',unit:cv.unit,broadcastId:operation,text:'',pic:''};
        chatAppendPieces(db.chatmsg,message,text,pics,base);
        chatRecordRead(db,account,cv.id,at);
        chatAppendNotices(db,cv.unit,actor,chatId,cv.id,'💬 '+chatSenderName(parent)+': ახალი წერილი',at);
      }
    },guard,[['chats',chatId],...ids.map(id=>['chatconv',id])]);
    if(guard()){
      if(S._chId===chatId){S._chBroadcastReceipt=null;S._chPics=[];chatShowSent(inp,text);}
    }
  }catch{if(guard())toast('წერილი ვერ შეინახა. შეამოწმეთ მიმღებები და ხელახლა სცადეთ.');}
  finally{S._chSending=false;}
}
function chatAddObject(chatId){const ch=byId('chats',chatId);if(!ch||!chatIsSender(ch))return;if(ch.status==='archived'){toast('ჩატი დასრულებულია');return}const ex=new Set(chatConvsOf(chatId).map(c=>c.unit));ex.add(ch.byUnit);if(!chatAllUnits().some(u=>!ex.has(u.id))){toast('ყველა ობიექტი უკვე დამატებულია');return}S._addObjQ='';chatAddObjectModal(chatId)}
function chatAddObjectModal(chatId){const ch=byId('chats',chatId);if(!ch)return;const ex=new Set(chatConvsOf(chatId).map(c=>c.unit));ex.add(ch.byUnit);const q=(S._addObjQ||'').toLowerCase().trim();const opts=chatAllUnits().filter(u=>!ex.has(u.id)).filter(u=>!q||chatUnitName(u.id).toLowerCase().includes(q));
  openModal(`<div class="scx-addm"><h2>ობიექტის დამატება</h2><p class="small muted">დაამატე ახალი ობიექტი ამ მიმოწერაში — მიიღებს იმავე კითხვას.</p><div class="scx-addsearch"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input placeholder="ძიება" value="${esc(S._addObjQ||'')}" oninput="S._addObjQ=this.value;chatAddObjectModal('${chatId}')"></div><div class="scx-addlist">${opts.map(u=>`<button class="scx-additem" onclick="chatAddObjectDo('${chatId}','${u.id}')"><span class="ch-av">${chatUnitLogo(u.id)}</span><span class="scx-adnm">${esc(chatUnitName(u.id))}</span><span class="scx-adpl">＋</span></button>`).join('')||'<div class="small muted" style="padding:14px;text-align:center">ობიექტი ვერ მოიძებნა</div>'}</div><div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">დახურვა</button></div></div>`)}
async function chatAddObjectDo(chatId,unit){
  const ch=byId('chats',chatId), guard=hrCommunicationGuard(), actor=S.emp?.id, adm=chatAdminActor();
  if(!guard()||!ch||!chatIsSender(ch)||S._chAdding)return;
  const at=new Date().toISOString();
  S._chAdding=true;
  try{
    const key=await sha(JSON.stringify([chatId,unit]));
    const id='chat-unit-'+key.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    const added=await commitHRWorkspace(['chatconv','notifications'],db=>{
      const parent=db.chats.find(c=>c.id===chatId);
      if(!parent||parent.status==='archived'||(parent.byEmp!==actor&&!adm)||
        unit===parent.byUnit||!db.units.some(u=>u.id===unit&&u.type!=='org'))throw Error('conversation changed');
      if(db.chatconv.some(cv=>cv.chatId===chatId&&cv.unit===unit))return false;
      if(db.chatconv.some(cv=>cv.id===id))throw Error('conversation conflict');
      db.chatconv.push({id,chatId,unit,status:'open',at});
      chatAppendNotices(db,unit,actor,chatId,id,'💬 '+chatSenderName(parent)+': '+chatShort(parent.text,70),at);
      return true;
    },guard,[['chats',chatId],['units',unit]]);
    if(guard()){
      S._addObjQ='';toast(added?chatUnitName(unit)+' დაემატა ✓':'უკვე დამატებულია');chatAddObjectModal(chatId);
    }
  }catch{if(guard())toast('ობიექტი ვერ დაემატა. ხელახლა სცადეთ.');}
  finally{S._chAdding=false;}
}
/* ---- registration ---- */
/* ===================== სასწრაფო კონტაქტი + ადმინის კონტროლი ===================== */
if(!COLS.includes('sos'))COLS.push('sos');if(!col.sos)col.sos=[];
const chatCanCtrl=()=>!S.viewAs&&['admin','manager'].includes(realRole())&&S.workspace==='admin';
const SOS_CATS=[['power','⚡ შუქი / ელ-ენერგია'],['injury','🚑 ვინმე დაშავდა'],['decision','⚖️ სასწრაფო გადაწყვეტილება'],['security','🔒 უსაფრთხოება / ქურდობა'],['guest','🧑‍💼 სტუმარი მყავს'],['other','❗ სხვა სასწრაფო']];
const sosCatL=k=>(SOS_CATS.find(c=>c[0]===k)||['','სასწრაფო'])[1];
function sosAdmins(source=col,employee=S.emp,director=dirId()){
  const recipients=source.users.filter(user=>user.role==='admin').map(user=>user.employeeId);
  return [...new Set(recipients)].filter(id=>id&&id!==employee?.id&&
    source.employees.some(e=>e.id===id&&e.status!=='terminated'));
}
function sosButton(){return `<button class="ch-sos-btn" onclick="sosOpen()"><span class="ch-sos-ic">🆘</span><span><b>სასწრაფო — ადმინისტრაციასთან</b><small>შუქი, დაშავება, გადაუდებელი გადაწყვეტილება…</small></span></button>`}
function sosOpen(){S._sos={cat:'power',text:''};sosModal()}
function sosModal(){const d=S._sos||{cat:'power',text:''};
  openModal(`<div class="sos-m"><div class="sos-hd"><span class="sos-ic big">🆘</span><h2>სასწრაფო ადმინისტრაციასთან</h2><p class="small muted">გაგზავნის შემდეგ ნახავთ, რამდენი მიმღებისთვის შეინახა შიდა შეტყობინება.</p></div>
   <div class="sos-cats">${SOS_CATS.map(([k,l])=>`<button class="sos-cat ${d.cat===k?'on':''}" onclick="S._sos.cat='${k}';sosModal()">${l}</button>`).join('')}</div>
   <textarea class="sv-ta" placeholder="მოკლედ: სად, რა ხდება, ვინ…" oninput="S._sos.text=this.value">${esc(d.text||'')}</textarea>
   <div class="sos-b"><button class="btn no" onclick="closeModal()">გაუქმება</button><button class="btn sos-send" onclick="sosSend()">🆘 გაგზავნა</button></div></div>`);
}
async function sosSend(){
  const draft=S._sos, actor=S.emp?.id, permitted=hrCommunicationGuard();
  const guard=()=>permitted()&&S._sos===draft;
  if(!draft||!guard()||S._sosSending)return;
  const text=String(draft.text||'').trim(), cat=draft.cat, at=new Date().toISOString();
  draft.receiptId=draft.receiptId||uid();
  const id=draft.receiptId, director=dirId(), unit=S.emp.unitId;
  S._sosSending=true;
  try{
    const localCount=await commitHRWorkspace(['sos','notifications','audit'],db=>{
      const sender=db.employees.find(e=>e.id===actor);
      if(!sender||sender.unitId!==unit)throw Error('sender changed');
      const prior=db.sos.find(row=>row.id===id);
      if(prior&&(prior.byEmp!==actor||prior.cat!==cat||prior.text!==text))throw Error('request changed');
      if(!prior){
        db.sos.push({id,byEmp:actor,byUnit:unit,cat,text,at,status:'open'});
        db.audit.push({id:uid(),at,by:actor,byName:empName(sender),action:'sos',detail:sosCatL(cat)+' — '+empName(sender)+' ('+chatUnitName(unit)+')'});
      }
      if(globalThis.HRSimulation){
        if(prior)prior.noticeRetry=(prior.noticeRetry||0)+1;
        return 0;
      }
      const targets=sosAdmins(db,sender,director);
      const message='🆘 სასწრაფო — '+sosCatL(cat)+' · '+chatUnitName(unit)+' · '+empName(sender)+(text?': '+text.slice(0,90):'');
      for(const employeeId of targets){
        if(!db.notifications.some(n=>n.employeeId===employeeId&&n.sosId===id))
          db.notifications.push({id:uid(),employeeId,text:message,type:'bad',at,read:false,sosId:id});
      }
      return targets.length;
    },guard,[['employees',actor],['settings','main']]);
    if(!guard())return;
    const count=globalThis.HRSimulation?HRSimulation.sosReceipt(id):localCount;
    if(count)S._sos=null;
    const status=count===null?'მიმღებთა რაოდენობა ვერ დადასტურდა. შეგიძლიათ ხელახლა სცადოთ.':count?'შიდა შეტყობინება შეინახა '+count+' მიმღებისთვის.':'მიმღები ვერ მოიძებნა. შეგიძლიათ ხელახლა სცადოთ.';
    const scope=hrSimulatedWorkspace()?'შეტყობინება მხოლოდ აპში ინახება. ':'';
    closeModal();openModal('<div class="sos-done"><h2>SOS დარეგისტრირდა</h2><p class="small muted">'+scope+status+'</p>'+
      (count?'':'<button class="btn" onclick="sosSend()">ხელახლა ცდა</button>')+
      '<button class="btn primary" onclick="closeModal()">დახურვა</button></div>');render();
  }catch{if(guard())toast('SOS-ის შენახვა ვერ დადასტურდა. ხელახლა სცადეთ.');}
  finally{S._sosSending=false;}
}
function sosOpenList(){return col.sos.filter(s=>s.status!=='resolved').sort((a,b)=>b.at.localeCompare(a.at))}
async function sosResolve(id){const s=byId('sos',id);if(!s||(!canManage()&&s.byEmp!==(S.emp&&S.emp.id)))return;await dbSet('sos',id,{...s,status:'resolved',resolvedBy:S.emp.id,resolvedAt:new Date().toISOString()});try{if(s.byEmp!==(S.emp&&S.emp.id))await notify(s.byEmp,`✓ შენი სასწრაფო მოთხოვნა დამუშავდა — ${sosCatL(s.cat)}`,'ok')}catch(e){}toast('მოგვარებულად მოინიშნა');render()}
function sosArchList(){return col.sos.filter(s=>s.status==='resolved').sort((a,b)=>(b.resolvedAt||b.at).localeCompare(a.resolvedAt||a.at))}
function sosBanner(){const mgr=canManage();const me=S.emp&&S.emp.id;
  const L=mgr?sosOpenList():sosOpenList().filter(s=>s.byEmp===me);
  if(!L.length)return '';
  return `<div class="sos-alerts">${L.map(s=>`<div class="sos-al"><div class="sos-al-h"><span class="sos-ic">🆘</span><div style="flex:1;min-width:0"><b>${esc(sosCatL(s.cat))}</b><div class="small muted">${esc(chatUnitName(s.byUnit))} · ${esc(empName(empOf(s.byEmp)))} · ${chatWhen(s.at)}</div></div><button class="btn sm sos-res" onclick="sosResolve('${s.id}')">✓ მოგვარდა</button></div>${s.text?`<div class="sos-al-tx">${esc(s.text)}</div>`:''}</div>`).join('')}</div>`;
}
/* ---- ადმინის მიმოწერის კონტროლი (მხოლოდ ადმინი) ---- */
function chatAdminPanel(){
  const all=col.chats.slice().sort((a,b)=>b.at.localeCompare(a.at));
  const active=all.filter(c=>c.status==='open');
  const unans=active.filter(c=>chatConvsOf(c.id).some(cv=>cv.status!=='closed'&&!chatMsgsOf(c.id,cv.id).some(m=>m.side==='recipient')));
  const arch=all.filter(c=>c.status==='archived');
  const tab=(S._chCtrlTab==='arch')?'arch':'active';const list=(tab==='arch'?arch:active);
  const row=c=>{const cvs=chatConvsOf(c.id);const ans=cvs.filter(cv=>chatMsgsOf(c.id,cv.id).some(m=>m.side==='recipient')).length;
    return `<button class="ch-item" onclick="chatOpen('${c.id}')"><span class="ch-av">${chatUnitLogo(c.byUnit)}</span><span class="ch-it-b"><span class="ch-it-h"><b>${esc(chatSenderName(c))} → ${cvs.map(cv=>esc(chatUnitName(cv.unit))).join(', ')}</b><span class="num ch-tm">${chatWhen(c.at)}</span></span><span class="ch-it-t">${esc(chatShort(c.text))}</span><span class="ch-it-s"><span class="ch-pill ${c.status==='archived'?'n':'ok'}">${c.status==='archived'?'არქივი':'ღია'}</span><span class="ch-pill ${ans===cvs.length&&cvs.length?'ok':'warn'}">${ans}/${cvs.length} პასუხი</span>${c.status==='open'&&ans<cvs.length?'<span class="ch-pill warn">⏳ უპასუხო</span>':''}<span class="small muted">✍ ${esc(empName(empOf(c.byEmp)))}</span></span></span></button>`};
  return `<div class="ch-ctrl-tabs"><button class="${tab==='active'?'on':''}" onclick="S._chCtrlTab='active';render()">აქტიური${active.length?` <span class="ch-b">${active.length}</span>`:''}</button><button class="${tab==='arch'?'on':''}" onclick="S._chCtrlTab='arch';render()">არქივი</button></div>
  <div class="ch-list">${list.map(row).join('')||'<div class="card empty">ცარიელია</div>'}</div>
  <p class="small muted" style="margin-top:12px">👁 ადმინი ხედავს ყველა მიმოწერას რეალური ავტორებითა და დროით. საკითხის <b>დასრულება მხოლოდ გამგზავნს</b> შეუძლია — ადმინის ყურება ამას არ ცვლის.</p>`;
}
/* deep-link: სასწრაფოს შეტყობინება → ჩატის კონტროლი (ადმინი) ან სია */
{const _o=openNotif;openNotif=async function(id){const n=byId('notifications',id);if(n&&n.sosId){if(!n.read)await dbSet('notifications',id,{...n,read:true});S._chId=null;S._chNew=false;if(chatCanCtrl()){S._chCtrl=true}go('chat');return}return _o(id)}}
document.head.insertAdjacentHTML('beforeend',`<style>
.ch-sos-btn{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:13px 14px;border-radius:14px;border:0;background:linear-gradient(135deg,#EF4444,#DC2626);color:#fff;cursor:pointer;margin:0 0 14px;box-shadow:0 6px 16px -8px #EF4444}
.ch-sos-ic{font-size:26px;flex:0 0 auto}.ch-sos-btn b{display:block;font-size:15px}.ch-sos-btn small{opacity:.92;font-size:12px}
.sos-alerts{display:flex;flex-direction:column;gap:10px;margin:0 0 14px}
.sos-al{border:1.5px solid #FCA5A5;background:#FEF2F2;border-left:4px solid #EF4444;border-radius:13px;padding:12px}
.sos-al-h{display:flex;align-items:center;gap:10px}.sos-ic{font-size:20px}.sos-ic.big{font-size:40px}.sos-al-h b{color:#B91C1C}
.sos-al-tx{margin-top:8px;font-size:14px;color:#7F1D1D}
.sos-res{flex:0 0 auto;background:#DC2626!important;color:#fff!important;border:0}
.sos-arch{margin:0 0 14px}
.sos-arch-h{width:100%;display:flex;align-items:center;gap:8px;background:var(--surface2,#f1f1f6);border:1px solid var(--line,#e3e3ea);border-radius:12px;padding:11px 13px;font-size:13.5px;font-weight:700;color:var(--fg);cursor:pointer}
.sos-arch-h b{color:var(--muted,#6b7280)}.sos-arch-ch{margin-left:auto;color:var(--muted,#9ca3af);font-size:12px}
.sos-arch-l{display:flex;flex-direction:column;gap:8px;margin-top:8px}
.sos-arch-i{display:flex;align-items:flex-start;gap:10px;border:1px solid var(--line,#e3e3ea);border-left:4px solid #16A34A;background:var(--surface,#fff);border-radius:12px;padding:10px 12px}
.sos-arch-i b{font-size:14px}.sos-arch-tx{margin-top:4px;color:var(--fg)}
.sos-m{text-align:center}.sos-hd h2{margin:6px 0 4px}.sos-cats{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0}.sos-cat{padding:12px 10px;border-radius:12px;border:1.5px solid var(--line,#dcdce3);background:var(--surface,#fff);font-size:13.5px;font-weight:700;cursor:pointer;text-align:center;color:var(--fg)}.sos-cat.on{border-color:#EF4444;background:#FEF2F2;color:#B91C1C}
.sos-m .sv-ta{text-align:left;margin:4px 0 0}.sos-b{display:flex;gap:10px;margin-top:16px}.sos-b .btn{flex:1;min-height:50px;font-weight:700;border-radius:12px}.sos-b .no{background:var(--surface,#fff);border:1.5px solid var(--line);color:var(--fg)}.sos-send{background:linear-gradient(135deg,#EF4444,#DC2626)!important;color:#fff!important;border:0}
.sos-done{text-align:center}.sos-ic.ok{color:#16A34A}.sos-done h2{margin:8px 0 6px}
.ch-ctrl-tabs{display:flex;gap:8px;background:var(--surface2,#f1f1f6);border-radius:12px;padding:5px;margin:0 0 12px}.ch-ctrl-tabs button{flex:1;padding:9px;border:0;background:none;border-radius:9px;font-weight:700;font-size:13.5px;cursor:pointer;color:var(--muted);display:flex;align-items:center;justify-content:center;gap:6px}.ch-ctrl-tabs button.on{background:var(--surface,#fff);color:var(--accent);box-shadow:0 1px 4px rgba(0,0,0,.08)}
</style>`);
/* ===================== /სასწრაფო + კონტროლი ===================== */
EXTRA_VIEWS.chat=chatView;V3MAP.chat=chatView;PH.chat=['chat','ობიექტებს-შორის და შიდა სამსახურებრივი მიმოწერა'];if(typeof V3TITLE!=='undefined')V3TITLE.chat='სამსახურებრივი ჩატი';
ICONS.chat=I('<path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 19.5l1.4-4.6A7.5 7.5 0 1 1 20 11.5z"/><path class="g" d="M8.5 10.5h7M8.5 13.5h4.5"/>');
if(typeof GICONS!=='undefined')GICONS.chat=GI('<path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 19.5l1.4-4.6A7.5 7.5 0 1 1 20 11.5z"/><path class="g" d="M8.5 10.5h7M8.5 13.5h4.5"/>');
if(typeof IC3!=='undefined')IC3.chat='k:chat';if(typeof IC3MAP!=='undefined')IC3MAP.chat='chat';if(typeof GMAP!=='undefined')GMAP.chat='chat';if(typeof SEC_COL!=='undefined')SEC_COL.chat=['#0EA5A0','#2F7DF6'];
{const _n=V3NAV;V3NAV=function(p,u){const n=_n(p,u);if(n.some(x=>x[0]==='chat'))return n;const i=n.findIndex(x=>x[0]==='requests');const unread=chatInboxUnread();const item=['chat','სამსახურებრივი ჩატი',unread||''];if(i>=0)n.splice(i+1,0,item);else n.push(item);return n}}
{const _n=V3NAV;V3NAV=function(p,u){/* v92: nav order — საჭიროებით: ყოველდღიური სამოქმედო ჩანართები ზემოთ, კონფიგურაცია ქვემოთ */const n=_n(p,u);const ORD=['__exitadmin','home','notifications','requests','inbox','work','board','chat','people','surveys','docs','payroll','payslip','reports','dletter','admin','settings','profile','search','__enteradmin'];const ix=k=>{const i=ORD.indexOf(k);return i<0?999:i};return n.map((x,i)=>[x,i]).sort((a,b)=>(ix(a[0][0])-ix(b[0][0]))||(a[1]-b[1])).map(z=>z[0])}}
/* deep-link from a chat notification into the conversation */
{const _o=openNotif;openNotif=async function(id){const n=byId('notifications',id);if(n&&n.chatC&&n.chatId&&byId('chats',n.chatId)){if(!n.read)await dbSet('notifications',id,{...n,read:true});S._chId=n.chatId;S._chNew=false;go('chat');return}return _o(id)}}
/* chat notifications belong to personal space */
{const _c=ngCard;}
/* inject chat styles */
document.head.insertAdjacentHTML('beforeend',`<style>
.ch-seg{display:flex;gap:6px;background:var(--surface2,#f1f1f6);border-radius:12px;padding:5px;margin:0 0 12px}.ch-seg button{flex:1;padding:9px;border:0;background:none;border-radius:9px;font-weight:700;font-size:14px;cursor:pointer;color:var(--muted)}.ch-seg button.on{background:var(--surface,#fff);color:var(--accent);box-shadow:0 1px 4px rgba(0,0,0,.08)}
.ch-tabs{display:flex;gap:8px;margin:0 0 10px;border-bottom:1px solid var(--line);overflow-x:auto}.ch-tabs button{border:0;background:none;padding:10px 4px;margin-right:12px;font-weight:700;font-size:14.5px;color:var(--muted);border-bottom:2.5px solid transparent;cursor:pointer;white-space:nowrap}.ch-tabs button.on{color:var(--accent);border-color:var(--accent)}
.ch-b{display:inline-flex;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#EF4444;color:#fff;font-size:11px;font-weight:800;align-items:center;justify-content:center;vertical-align:middle}
.ch-tools{display:flex;gap:8px;margin:0 0 12px}.ch-tools .sx-in{flex:1}.ch-uf{flex:0 0 auto;padding:0 14px;border:1.5px solid var(--line);border-radius:10px;background:var(--surface,#fff);font-weight:700;font-size:13px;cursor:pointer}.ch-uf.on{background:var(--accent);color:#fff;border-color:var(--accent)}
.ch-list{display:flex;flex-direction:column;gap:8px}
.ch-item{display:flex;gap:12px;align-items:center;width:100%;text-align:left;padding:12px;border:1.5px solid var(--line);border-radius:14px;background:var(--surface,#fff);cursor:pointer}.ch-item.unread{border-color:var(--accent);background:var(--accent-soft,#EEF)}.ch-item.ch-arch{opacity:.8}
.ch-av{flex:0 0 auto;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;overflow:hidden;background:var(--surface2,#eee)}.ch-av-multi{font-size:20px}
.ch-lg{width:44px;height:44px;object-fit:cover;border-radius:12px}.ch-lgt{width:44px;height:44px;display:grid;place-items:center;background:linear-gradient(135deg,#0EA5A0,#2F7DF6);color:#fff;font-weight:800;font-size:18px;border-radius:12px}
.ch-it-b{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.ch-it-h{display:flex;justify-content:space-between;gap:8px}.ch-it-h b{font-size:15px}.ch-tm{font-size:12px;color:var(--muted);flex:0 0 auto}
.ch-it-t{font-size:13.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ch-it-s{display:flex;gap:8px;align-items:center}
.ch-pill{font-size:11.5px;font-weight:700;padding:2px 9px;border-radius:999px}.ch-pill.ok{background:#DCFCE7;color:#166534}.ch-pill.warn{background:#FEF3C7;color:#92400E}.ch-pill.n{background:var(--surface2,#eee);color:var(--muted)}
.ch-from{display:flex;align-items:center;gap:10px;padding:10px;border:1.5px solid var(--line);border-radius:12px}
.ch-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.ch-chip{display:inline-flex;align-items:center;gap:6px;background:var(--accent-soft,#EEF);color:var(--accent);border-radius:999px;padding:5px 6px 5px 12px;font-size:13px;font-weight:600}.ch-chip button{border:0;background:rgba(0,0,0,.12);color:inherit;width:18px;height:18px;border-radius:50%;cursor:pointer;font-size:11px}
.ch-pick{max-height:230px;overflow:auto;margin-top:8px;display:flex;flex-direction:column;gap:6px}.ch-pk{display:flex;align-items:center;gap:10px;padding:9px;border:1.5px solid var(--line);border-radius:11px;background:var(--surface,#fff);cursor:pointer;text-align:left}.ch-pk.on{border-color:var(--accent);background:var(--accent-soft,#EEF)}.ch-pk span:nth-child(2){flex:1;font-weight:600;font-size:14px}.ch-pk .ch-av,.ch-pk .ch-lg,.ch-pk .ch-lgt{width:34px;height:34px;font-size:14px;border-radius:9px}.ch-pk-c{color:var(--accent);font-weight:800}
.ch-ph{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.ch-pt{position:relative;width:64px;height:64px}.ch-pt img{width:64px;height:64px;object-fit:cover;border-radius:10px}.ch-px{position:absolute;top:-6px;right:-6px;width:20px;height:20px;border-radius:50%;border:0;background:#111;color:#fff;cursor:pointer;font-size:11px}.ch-addph{width:64px;height:64px;border:1.5px dashed var(--line);border-radius:10px;display:grid;place-items:center;font-size:22px;cursor:pointer;color:var(--muted)}
.ch-open{background:var(--surface2,#f6f6fb);border-radius:14px;padding:14px;margin:0 0 14px}.ch-op-h{display:flex;align-items:center;gap:10px;margin-bottom:8px}.ch-op-tx{font-size:15px;line-height:1.5}.ch-op-ph{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.ch-op-ph img{width:90px;height:90px;object-fit:cover;border-radius:10px;cursor:pointer}
.ch-groups{display:flex;flex-direction:column;gap:12px}.ch-grp{border:1.5px solid var(--line);border-radius:14px;overflow:hidden}.ch-grp.closed{opacity:.75}.ch-grp-h{display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--surface2,#f6f6fb);font-weight:700}.ch-grp-h .ch-lg,.ch-grp-h .ch-lgt{width:30px;height:30px;font-size:13px;border-radius:8px}.ch-grp-h .ch-pill{margin-left:auto}.ch-grp-b{padding:12px;display:flex;flex-direction:column;gap:8px}
.ch-thread{display:flex;flex-direction:column;gap:8px;margin-bottom:14px}
.ch-msg{max-width:82%;padding:9px 12px;border-radius:14px;font-size:14px;line-height:1.45}.ch-msg.them{align-self:flex-start;background:var(--surface2,#f1f1f6);border-bottom-left-radius:5px}.ch-msg.me{align-self:flex-end;background:var(--accent,#6D4AE0);color:#fff;border-bottom-right-radius:5px}
.ch-mtx{white-space:pre-wrap;word-break:break-word}.ch-mmeta{font-size:10.5px;opacity:.7;margin-top:4px}.ch-mpic{max-width:200px;border-radius:10px;cursor:pointer;display:block;margin-bottom:4px}
.ch-noans{padding:6px 2px}
.ch-reply{display:flex;gap:8px;align-items:center;padding:10px 12px;border-top:1px solid var(--line)}.ch-reply .sx-in{flex:1}.ch-reply.big{flex-direction:column;align-items:stretch;border:0;padding:0;margin-top:6px}.ch-reply.big .btn{min-height:48px}
.ch-mgmt{display:flex;gap:10px;margin:16px 0 8px;flex-wrap:wrap}.ch-mgmt .btn{flex:1 1 46%;min-height:50px;font-weight:700}.ch-end{background:linear-gradient(135deg,#22C55E,#16A34A)!important;color:#fff!important;border:0}.ch-cont{background:var(--surface,#fff);border:1.5px solid var(--accent);color:var(--accent)}
.ch-done-note,.ch-closed-note{background:var(--surface2,#f1f1f6);color:var(--muted);border-radius:12px;padding:12px;font-size:13.5px;text-align:center;margin-top:10px}
.ch-ask{text-align:center;padding:8px 4px}.ch-ask-ic{display:inline-flex;align-items:center;justify-content:center;width:64px;height:64px;border-radius:50%;background:#DCFCE7;color:#16A34A;font-size:28px;margin-bottom:12px}.ch-ask h2{margin:0 0 12px}.ch-ask-row{text-align:left;font-size:13.5px;margin:4px 0;color:var(--muted)}.ch-ask-row b{color:var(--fg)}.ch-ask-prev{text-align:left;background:var(--surface2,#f4f4f9);border-radius:10px;padding:10px;font-size:13.5px;margin:10px 0 16px}.ch-ask-b{display:flex;gap:10px}.ch-ask-b .btn{flex:1;min-height:50px;font-weight:700;border-radius:12px}.ch-ask-b .no{background:var(--surface,#fff);border:1.5px solid var(--line);color:var(--fg)}.ch-ask-b .yes{background:linear-gradient(135deg,#22C55E,#16A34A);border:0;color:#fff}
.ch-cont-m h2{margin:0 0 6px}.ch-cont-list{display:flex;flex-direction:column;gap:8px;margin:12px 0}.ch-cont-row{display:flex;align-items:center;gap:10px;padding:10px;border:1.5px solid var(--line);border-radius:11px;font-weight:600;cursor:pointer}.ch-cont-row .ch-lg,.ch-cont-row .ch-lgt{width:30px;height:30px;font-size:13px;border-radius:8px}
.ch-zoom{text-align:center}.ch-zoom img{max-width:100%;max-height:70vh;border-radius:12px;margin-bottom:12px}
</style>`);
/* ===================== /სამსახურებრივი ჩატი ===================== */

/* ---- object logo picker (for unit modal) ---- */
function chatUnitLogoField(id){const l=S._uLogo||'';return `<div class="ch-ulogo">${l?`<img src="${l}" alt="ლოგო"><button type="button" class="btn sm" onclick="unitLogoClear('${id}')">მოშორება</button>`:`<span class="ch-lgt" style="width:48px;height:48px;border-radius:12px">?</span><span class="small muted">ჩატში ობიექტის ფოტო</span>`}<label class="btn sm ch-ulogo-add">📷 ფოტო<input type="file" accept="image/*" hidden onchange="unitLogoPick(this,'${id}')"></label></div>`}
async function unitLogoPick(inp,id){const f=(inp.files||[])[0];inp.value='';if(!f)return;try{S._uLogo=await dlImg(f);unitModal(id||'',true)}catch(e){toast('ფოტო ვერ ჩაიტვირთა')}}
function unitLogoClear(id){S._uLogo='';unitModal(id||'',true)}
document.head.insertAdjacentHTML('beforeend',`<style>.ch-ulogo{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.ch-ulogo img{width:48px;height:48px;object-fit:cover;border-radius:12px}.ch-ulogo-add{flex:0 0 auto}</style>`);

/* ===================== v93: ფერადი გრადიენტული იკონ-ფილები მენიუში (მომხმარებლის რეფერენსით) ===================== */
(function(){
  const G=(a,b)=>`linear-gradient(145deg,${a},${b})`;
  const NT={
    home:{g:G('#4ade80','#16a34a'),s:'<path d="M3 11.2 12 4l9 7.2"/><path d="M5.5 9.6V20h13V9.6"/><path d="M9.5 20v-5h5v5"/>'},
    board:{g:G('#2dd4bf','#0891b2'),s:'<path d="M12 3.2 19 6v5.2c0 4.3-2.9 7.2-7 8.6-4.1-1.4-7-4.3-7-8.6V6z"/><path d="m8.8 11.9 2.3 2.3 4.1-4.3"/>'},
    admin:{g:G('#3b82f6','#2563eb'),s:'<path d="M4 7h8"/><path d="M16 7h4"/><circle cx="14" cy="7" r="2"/><path d="M4 12h3"/><path d="M11 12h9"/><circle cx="9" cy="12" r="2"/><path d="M4 17h9"/><path d="M17 17h3"/><circle cx="15" cy="17" r="2"/>'},
    notifications:{g:G('#f87171','#dc2626'),s:'<path d="M6 8.6a6 6 0 0 1 12 0c0 5.4 2 6.9 2 6.9H4s2-1.5 2-6.9Z"/><path d="M10.2 20a2 2 0 0 0 3.6 0"/>'},
    requests:{g:G('#a78bfa','#7c3aed'),s:'<rect x="5.5" y="4.5" width="13" height="16" rx="2"/><rect x="9" y="2.8" width="6" height="3.6" rx="1.2"/><path d="M9 11h6"/><path d="M9 14.5h6"/>'},
    work:{g:G('#fb923c','#ea580c'),s:'<rect x="3.2" y="5" width="12.5" height="12.5" rx="2.2"/><path d="M3.2 9h12.5"/><path d="M6.8 3.4v3"/><path d="M12.1 3.4v3"/><circle cx="16.8" cy="16.5" r="4.3"/><path d="M16.8 14.6v2l1.4 1"/>'},
    chat:{g:G('#60a5fa','#2563eb'),s:'<path d="M4 5.5h16v10H9.5L5.5 19.5V5.5Z"/><path d="M8 9.5h8"/><path d="M8 12.5h5"/>'},
    surveys:{g:G('#c084fc','#9333ea'),s:'<path d="M4 5.5h16v10H9.5L5.5 19.5V5.5Z"/><path d="m8.4 10.4 2.4 2.4 4.6-4.6"/>'},
    docs:{g:G('#fbbf24','#d97706'),s:'<path d="M3 7.2a2 2 0 0 1 2-2h3.8l1.8 2H19a2 2 0 0 1 2 2v7.4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'},
    payroll:{g:G('#34d399','#059669'),s:'<rect x="3" y="6.5" width="18" height="11" rx="2.6"/><path d="M3 10.5h18"/>'},
    people:{g:G('#f472b6','#ec4899'),s:'<circle cx="9" cy="8.6" r="3.1"/><path d="M3.6 19a5.4 5.4 0 0 1 10.8 0"/><path d="M16 6.2a2.8 2.8 0 0 1 0 5.4"/><path d="M17 13.4a5 5 0 0 1 3.4 5.6"/>'},
    reports:{g:G('#e879f9','#c026d3'),s:'<path d="M6 3.2h7.3L18 7.6V20.8H6z"/><path d="M13.3 3.2v4.4H18"/><path d="M9.3 17.5v-3"/><path d="M12 17.5v-6"/><path d="M14.7 17.5v-4"/>'},
    dletter:{g:G('#64748b','#475569'),s:'<rect x="3" y="5.5" width="18" height="13" rx="2.3"/><path d="m3.7 6.7 8.3 5.8 8.3-5.8"/><rect x="13.2" y="13" width="6.3" height="5.4" rx="1.2"/><path d="M14.7 13v-1.1a1.65 1.65 0 0 1 3.3 0V13"/>'},
    settings:{g:G('#9ca3af','#6b7280'),s:'<circle cx="12" cy="12" r="3.1"/><path d="M12 2.6v2.8"/><path d="M12 18.6v2.8"/><path d="M21.4 12h-2.8"/><path d="M5.4 12H2.6"/><path d="m18.7 5.3-2 2"/><path d="m7.3 16.7-2 2"/><path d="m18.7 18.7-2-2"/><path d="m7.3 7.3-2-2"/>'},
    profile:{g:G('#818cf8','#6366f1'),s:'<circle cx="12" cy="9" r="3.4"/><path d="M5.5 19.5a6.5 6.5 0 0 1 13 0"/>'}
  };
  /* aliases → იგივე ფილი */
  NT.payslip=NT.payroll;NT.apps=NT.requests;NT.mine=NT.requests;NT.employees=NT.people;NT.team=NT.people;NT.documents=NT.docs;NT.inbox=NT.requests;
  const svg=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  document.head.insertAdjacentHTML('beforeend',`<style>
  .ico.navtile{background:var(--ntg);display:grid;place-items:center;border-radius:9px;box-shadow:0 1px 2px rgba(0,0,0,.22),inset 0 1px 0 rgba(255,255,255,.18)}
  .ico.navtile svg{fill:none!important;stroke:#fff!important;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;color:#fff}
  .ico.navtile svg [class]{fill:none!important;stroke:#fff!important}
  .rail .nav button .ico.navtile{width:30px;height:30px;flex:0 0 30px}
  .rail .nav button .ico.navtile svg{width:18px;height:18px}
  .ui-colorful .rail .nav button{gap:12px}
  .rail .nav button.active .ico.navtile{box-shadow:0 0 0 2px var(--surface),0 1px 3px rgba(0,0,0,.28)}
  .bottombar button .ico.navtile{width:26px;height:26px;flex:0 0 26px;border-radius:8px}
  .bottombar button .ico.navtile svg{width:16px;height:16px}
  </style>`);
  const paint=(btn)=>{const oc=btn.getAttribute('onclick')||'';const m=oc.match(/go\('([^']+)'\)/);if(!m)return;const t=NT[m[1]];if(!t)return;const ico=btn.querySelector(':scope > .ico');if(!ico)return;const sm=!!btn.closest('.bottombar');const sz=sm?'26px':'30px';ico.classList.add('navtile');ico.style.setProperty('background',t.g,'important');ico.style.setProperty('width',sz,'important');ico.style.setProperty('height',sz,'important');ico.style.setProperty('flex','0 0 '+sz,'important');ico.style.setProperty('border-radius',sm?'8px':'9px','important');ico.innerHTML=svg(t.s)};
  const _r=render;render=function(){_r();try{const on=(typeof curTheme==='function'&&curTheme()==='colorful');document.documentElement.classList.toggle('ui-colorful',on);if(on)document.querySelectorAll('.rail .nav button, .bottombar button').forEach(paint)}catch(e){}};
  try{render()}catch(e){}
})();
;(function(){
if(window.gmToggle)return;
try{var st=document.createElement('style');st.id='gm-css';st.textContent='#gm-drawer{position:fixed;left:0;right:0;bottom:0;z-index:60}#gm-drawer .gm-scrim{position:absolute;left:0;top:0;right:0;bottom:0;background:rgba(15,23,42,.38)}#gm-drawer .gm-panel{position:absolute;left:0;top:0;bottom:0;width:min(300px,85vw);background:#0f172a;box-shadow:6px 0 28px rgba(0,0,0,.3);animation:gmIn .18s ease-out}#gm-drawer iframe{display:block;width:100%;height:100%;border:0;background:#0f172a}@keyframes gmIn{from{transform:translateX(-100%)}to{transform:none}}';document.head.appendChild(st)}catch(e){}
window.gmClose=function(){var d=document.getElementById('gm-drawer');if(d)d.remove()};
window.gmToggle=function(){
 if(document.getElementById('gm-drawer')){window.gmClose();return}
 var tb=document.querySelector('.main .topbar');var top=tb?Math.round(tb.getBoundingClientRect().bottom):64;try{var dt=document.querySelector('.main>.dtop');if(dt&&dt.offsetHeight)top=Math.round(Math.max(dt.getBoundingClientRect().bottom,0))+8}catch(e){}
 var w=document.createElement('div');w.id='gm-drawer';w.style.top=top+'px';
 w.innerHTML='<div class="gm-scrim"></div><div class="gm-panel"><iframe src="/hr-menu" title="მენიუ"></iframe></div>';
 document.body.appendChild(w);
 w.querySelector('.gm-scrim').addEventListener('click',window.gmClose);
};
})();

;(function(){var s=document.createElement("style");s.textContent=".shell{grid-template-columns:1fr!important}.rail{display:none!important}";document.head.appendChild(s)})();
;(function(){var t=0,iv=setInterval(function(){try{if(typeof go==="function"&&S&&S.emp){clearInterval(iv);var n=window.name||"";if(n.indexOf("gmgo:")==0){window.name="";go(n.slice(5))}}}catch(e){}if(++t>80)clearInterval(iv)},250)})();
;(function(){var s=document.createElement("style");s.textContent=".as-personal-entry .as-team-who{display:none!important}";document.head.appendChild(s)})();
;(function(){setTimeout(function(){try{if(!document.getElementById("gm-pre")&&!document.getElementById("gm-drawer")){var f=document.createElement("iframe");f.id="gm-pre";f.src="/hr-menu";f.setAttribute("aria-hidden","true");f.style.cssText="position:fixed;width:0;height:0;border:0;opacity:0;pointer-events:none";f.onload=function(){setTimeout(function(){f.remove()},1500)};document.body.appendChild(f)}}catch(e){}},2500)})();
;(function(){var s=document.createElement("style");s.textContent=".modal-bg{z-index:2000!important;align-items:start!important;overflow:hidden;padding:max(14px,env(safe-area-inset-top)) 12px max(14px,env(safe-area-inset-bottom))!important}.modal{max-height:calc(100vh - 40px)!important;max-height:calc(100dvh - 40px)!important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;margin:auto}";document.head.appendChild(s)})();
;(function(){try{var s=document.createElement("style");s.textContent=".topbar{position:sticky!important;position:-webkit-sticky!important;top:0!important;z-index:40!important}";document.head.appendChild(s)}catch(e){}function pos(){var w=document.getElementById("gm-drawer");if(!w)return;var n=document.querySelector(".bottombar"),h=0;if(n&&getComputedStyle(n).display!=="none"){h=Math.max(0,window.innerHeight-n.getBoundingClientRect().top)}w.style.setProperty("bottom",h+"px","important");w.style.setProperty("z-index","1050","important")}try{new MutationObserver(pos).observe(document.body,{childList:true})}catch(e){}window.addEventListener("resize",pos)})();
;(function(){try{var s=document.createElement("style");s.textContent="html body #gm-drawer{z-index:1050!important}html body #gm-drawer .gm-panel{width:min(270px,76vw)!important}";document.head.appendChild(s)}catch(e){}function p(){var w=document.getElementById("gm-drawer");if(!w)return;var n=document.querySelector(".bottombar"),h=0;if(n&&getComputedStyle(n).display!=="none")h=n.offsetHeight;w.style.setProperty("bottom",h+"px","important")}try{new MutationObserver(p).observe(document.body,{childList:true})}catch(e){}window.addEventListener("resize",p)})();
;(function(){try{var s=document.createElement("style");s.textContent="html.employee-persistent-nav .modal{max-height:calc(100vh - 40px - var(--employee-nav-height,76px))!important;max-height:calc(100dvh - 40px - var(--employee-nav-height,76px))!important}";document.head.appendChild(s)}catch(e){}})();
;(function(){try{var v=String(Math.floor(Date.now()/36e5)),cs=document.currentScript,m=cs&&cs.src&&cs.src.match(/[?&]v=([^&]+)/);if(m)v=m[1];var l=document.createElement("link");l.rel="stylesheet";l.href="/gm-hr.css?v="+v;document.head.appendChild(l);var s=document.createElement("script");s.src="/gm-hr.js?v="+v;document.head.appendChild(s)}catch(e){}})();

function igSeen(m){try{const me=S.me&&S.me.id;return (col.chatread||[]).some(r=>r&&r.userId!==me&&String(r.id||'').indexOf('ig_'+m.unit+'_')===0&&r.at>=m.at)}catch(e){return false}}
