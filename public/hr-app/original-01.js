
/* ===================== helpers ===================== */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const pad=n=>String(n).padStart(2,'0');
const iso=d=>{d=new Date(d);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const tbDateFormat=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tbilisi',year:'numeric',month:'2-digit',day:'2-digit'});
const tbTimeFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tbilisi',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const tbDay=t=>{if(t==null||t==='')return '';const v=typeof t==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(t)?t+'+04:00':t;const d=new Date(v);return Number.isFinite(+d)?tbDateFormat.format(d):String(t).slice(0,10)};
const todayISO=()=>tbDateFormat.format(new Date());
const fmt=d=>{if(!d)return'';const [y,m,dd]=d.split('-');return dd+'.'+m+'.'+y};
const addDays=(d,n)=>{const x=new Date(d+'T00:00:00');x.setDate(x.getDate()+n);return iso(x)};
const addMonths=(d,n)=>{const x=new Date(d+'T00:00:00');x.setMonth(x.getMonth()+n);return iso(x)};
const daysBetween=(a,b)=>Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/86400000);
const monthsBetween=(a,b)=>{const A=new Date(a+'T00:00:00'),B=new Date(b+'T00:00:00');let m=(B.getFullYear()-A.getFullYear())*12+(B.getMonth()-A.getMonth());if(B.getDate()<A.getDate())m--;return Math.max(0,m)};
const dow=d=>new Date(d+'T00:00:00').getDay();
const DOWS=['კვი','ორშ','სამ','ოთხ','ხუთ','პარ','შაბ'];
const MONTHS=['იანვარი','თებერვალი','მარტი','აპრილი','მაისი','ივნისი','ივლისი','აგვისტო','სექტემბერი','ოქტომბერი','ნოემბერი','დეკემბერი'];
const hhmm=t=>{if(t==null||t==='')return '';const value=typeof t==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(t)?t+'+04:00':t;const date=new Date(value);return Number.isFinite(+date)?tbTimeFormat.format(date):''};
const money=n=>(Math.round(n*100)/100).toLocaleString('ka-GE',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₾';
const dist=(a,b,c,d)=>{const R=6371000,toR=x=>x*Math.PI/180,dl=toR(c-a),dn=toR(d-b);const h=Math.sin(dl/2)**2+Math.cos(toR(a))*Math.cos(toR(c))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};

/* ===================== state ===================== */
const COLS=['settings','users','employees','units','positions','schedules','shifts','applications','attendance','documents','acks','notifications','audit','chats','chatconv','chatmsg','chatread','sos','igmsg'];


const col={};COLS.forEach(c=>col[c]=[]);
const S={ready:false,dbNull:false,me:null,emp:null,view:'home',param:null,modal:null,toast:null,railOpen:false,loaded:{},readOnly:false,month:todayISO().slice(0,7),week:null,tab:{}};
let DB=null;const mem={};const EXTRA_VIEWS={},EXTRA_NAV={people:[],time:[],docs:[],reports:[],admin:[]};

const settings=()=>{
  const saved=col.settings.find(s=>s.id==='main');
  if (!saved) return {paidDays:24,unpaidDays:15,adminDays:5,altDays:20,workWeek:40,overtimeRate:1.25,probationMonths:6,holidays:[],company:'CHIDO HR'};
  if (saved.company==='G HR' || ['G HR · სიმულაცია','CHIDO HR · სიმულაცია','CHIDO · დემო'].includes(saved.company)) {
    return {...saved, company:'CHIDO HR'};
  }
  return saved;
};
const coName=()=>'CHIDO';
let IDX_VER=0;const _idx={};
const byId=(c,id)=>{const arr=col[c];if(!arr)return undefined;let x=_idx[c];if(!x||x.arr!==arr||x.v!==IDX_VER||x.n!==arr.length){const m=new Map();for(const o of arr)m.set(o.id,o);x=_idx[c]={arr,v:IDX_VER,n:arr.length,m}}return x.m.get(id)};
const shiftAt=(e,d)=>{const arr=col.shifts;let x=_idx._sh;if(!x||x.arr!==arr||x.v!==IDX_VER||x.n!==arr.length){const m=new Map();for(const o of arr){const k=o.employeeId+'|'+o.date;if(!m.has(k))m.set(k,o)}x=_idx._sh={arr,v:IDX_VER,n:arr.length,m}}return x.m.get(e+'|'+d)};
let _rq=0;function scheduleRender(){if(_rq)return;_rq=requestAnimationFrame(()=>{_rq=0;render()})}
const empName=e=>{
  if(!e)return '—';
  if(e.firstName==='დემო'&&/^sample-(admin|manager|employee|colleague)$/.test(e.id))return e.lastName;
  return e.firstName+' '+e.lastName;
};
const empOf=id=>byId('employees',id);
const unitName=id=>{const u=byId('units',id);return u?(u.type==='org'?coName():u.name||'—'):'—'};
const posName=id=>(byId('positions',id)||{}).name||'—';
const activeEmps=()=>col.employees.filter(e=>e.status==='active').sort((a,b)=>unitName(a.unitId).localeCompare(unitName(b.unitId),'ka')||(a.lastName||'').localeCompare(b.lastName||'','ka')||(a.firstName||'').localeCompare(b.firstName||'','ka'));
const _easterC={};function orthEaster(y){y=+y;if(_easterC[y])return _easterC[y];const a=y%4,b=y%7,c=y%19,d=(19*c+15)%30,e=(2*a+4*b-d+34)%7,m=Math.floor((d+e+114)/31),dd=((d+e+114)%31)+1;const dt=new Date(y,m-1,dd);dt.setDate(dt.getDate()+13);const s0=iso(dt);return _easterC[y]=[addDays(s0,-2),addDays(s0,-1),s0,addDays(s0,1)]}
const isHoliday=d=>(Array.isArray(settings().holidays)&&settings().holidays.some(h=>h===d||h===d.slice(5)))||(settings().easterHolidays!==false&&orthEaster(d.slice(0,4)).includes(d));
const isWorkDay=d=>dow(d)!==0&&dow(d)!==6&&!isHoliday(d);
const workDays=(a,b)=>{let n=0;for(let d=a;d<=b;d=addDays(d,1))if(isWorkDay(d))n++;return n};
const APP_TYPES={paid:{l:'ხელფასიანი შვებულება',cal:false,limit:'paidDays'},unpaid:{l:'უხელფასო შვებულება',cal:true,limit:'unpaidDays'},admin:{l:'ადმინისტრაციული შვებულება',cal:false,limit:'adminDays'},alt:{l:'ალტერნატიული დასვენების დღე',cal:false,limit:'altDays'},sick:{l:'ბიულეტენი',cal:true},overtime:{l:'ზეგანაკვეთური',hours:true},leave:{l:'სამსახურებრივი გასვლა',hours:true},trip:{l:'მივლინება',cal:true}};
const STATUS={pending:['მოლოდინში','warn'],approved:['დადასტურებული','ok'],rejected:['უარყოფილი','bad'],cancelled:['გაუქმებული','n']};
const TERM_REASONS=['საკუთარი განცხადების საფუძველზე','შრომითი ხელშეკრულების ვადის გასვლა','ხელშეკრულებით გათვალისწინებული სამუშაოს შესრულება','ეკონომიკური გარემოებები, ტექნოლოგიური ან ორგანიზაციული ცვლილებები','სამუშაოსთან შეუსაბამობა','დაკისრებული ვალდებულების უხეში დარღვევა','ვალდებულების დარღვევა (წინა 1 წელს დისციპლინური ზომა)','მხარეთა შეთანხმება'];

/* limits: accrual per Labor Code; paid accrues 2 days/month of service in the year */
function limits(e,year){
  year=year||todayISO().slice(0,4);const s=settings();const yStart=year+'-01-01',yEnd=year+'-12-31';
  const start=e.hireDate>yStart?e.hireDate:yStart;const end=todayISO()<yEnd?todayISO():yEnd;
  const months=Math.min(12,monthsBetween(start,end));
  const extra=(e.attrs||[]).includes('harmful')?10:0;
  const base={paid:Math.min(s.paidDays+extra,Math.floor(months*(s.paidDays/12))+(e.hireDate<yStart?extra:0)),unpaid:s.unpaidDays,admin:s.adminDays,alt:0,sick:0};
  // alt days earned from approved overtime chosen as rest
  col.applications.filter(a=>a.employeeId===e.id&&a.status==='approved'&&a.type==='overtime'&&a.comp==='rest'&&a.from.startsWith(year)).forEach(a=>base.alt+=Math.round(a.hours/8*100)/100);
  base.alt=Math.min(base.alt,s.altDays);
  const used={paid:0,unpaid:0,admin:0,alt:0,sick:0};
  col.applications.filter(a=>a.employeeId===e.id&&a.status==='approved'&&a.from.startsWith(year)&&used[a.type]!==undefined).forEach(a=>used[a.type]+=a.days||0);
  const out={};for(const k in base)out[k]={total:base[k],used:used[k],left:Math.max(0,base[k]-used[k])};return out;
}
function appDays(type,from,to){if(!from||!to||to<from)return 0;/* 2026-12-10: მაღაზიებში ყველა დღე სამუშაოა — შვებულების დღეებად ითვლება ყველა კალენდარული დღე, შაბათ-კვირის ჩათვლით */return daysBetween(from,to)+1}
function appOverlap(empId,type,from,to,excludeId){const T=APP_TYPES[type]||{};if(T.hours||T.single||!from||!to)return null;return col.applications.find(x=>x.id!==excludeId&&x.employeeId===empId&&['pending','approved','proposed'].includes(x.status)&&APP_TYPES[x.type]&&!APP_TYPES[x.type].single&&!(APP_TYPES[x.type]||{}).hours&&x.from&&(x.to||x.from)&&x.from<=to&&(x.to||x.from)>=from)||null}
function hourlyRate(e){const norm=(e.workRate||40)*52/12;return empSalary(e)?empSalary(e)/norm:0}

/* ===================== db ===================== */
/* v85: ხარვეზების გასწორება — დუბლ. შვებულება, ჩანაცვლების შეტყობინება, თარიღის ვალიდაცია, ტესტის მცდელობა, ზეგანაკვეთური, გამოკითხვა, შენახვის შეცდომა */
async function initDb(){
  try{if(!window.hrPrivateRestore&&typeof claude!=='undefined'&&typeof claude.use==='function')DB=await Promise.race([claude.use('db'),new Promise((_,rj)=>setTimeout(()=>rj(new Error('db timeout')),12000))])}catch(e){DB=null;try{console.warn('DB init failed/timeout – local mode',e&&e.message)}catch(x){}}
  if(!DB){
    S.dbNull=true;
    try{
      const stored=localStorage.getItem('ghr-mem');
      if(globalThis.HRSimulation&&stored===null)throw Error('მონაცემები ვერ ჩაიტვირთა.');
      const data=stored===null?sampleWorkspace():JSON.parse(stored);
      if(!data||typeof data!=='object'||Array.isArray(data)||!Object.entries(data).every(([key,value])=>!COLS.includes(key)||Array.isArray(value)))throw Error('invalid workspace');
      const demoUpdated=addDemoRatings(data);
      const upgraded=await HRLocalCredentials.prepareWorkspace(data);
      let durable=stored;
      if(stored===null||upgraded||demoUpdated){
        if(localStorage.getItem('ghr-mem')!==stored)return initDb();
        durable=JSON.stringify(data);const remoteStore=globalThis.HRSimulation||globalThis.HROwner; if(remoteStore)await remoteStore.commit(stored,durable);else localStorage.setItem('ghr-mem',durable);
      }
      S._lastLocal=durable;
      COLS.forEach(key=>{col[key]=Array.isArray(data[key])?data[key]:[];S.loaded[key]=true});
      IDX_VER++;
      if(globalThis.HROwner){
        const account=byId('users',HROwner.uid);
        const employee=account&&empOf(account.employeeId);
        if(!employee||account.employeeId!==settings().directorId||account.role!=='admin')throw Error('director mismatch');
        const newSession=sessGet()?.uid!==account.id;
        S.me={...account};S.emp=employee;S._wsFor=account.id;S._sessTried=true;
        S.workspace='admin';S.view=location.hash==='#dletter'?'dletter':'home';S.remember=false;saveWS();sessSet(S.me);
        // A restored roster already has its actual positions and checklists.
        S._posSeed=true;S._chkSeed=true;
        if(newSession)setTimeout(()=>{if(S.me?.id===account.id)audit('login','დირექტორის სივრცეში შესვლა').catch(()=>{})},0);
      }else if(globalThis.HRSimulation){HRSimulation.enter()}
    }catch(cause){if(globalThis.HROwner||globalThis.HRSimulation)throw cause;S.storageBlocked=true;S.loginErr='შენახული მონაცემები ვერ გაიხსნა. შეამოწმეთ ბრაუზერის მეხსიერება და ხელახლა გახსენით გვერდი.'}
    S.ready=true;render();return;
  }
  try{const u=await Promise.race([claude.use('user'),new Promise(r=>setTimeout(()=>r(null),6000))]);if(u){const w=await u.can('data.write');if(w===false)S.readOnly=true}}catch(e){}
  COLS.forEach(c=>{DB.collection(c).onSnapshot(snap=>{col[c]=snap.docs.map(d=>({id:d.id,...d.data()}));IDX_VER++;S.loaded[c]=true;if(COLS.every(k=>S.loaded[k])){S.ready=true}scheduleRender()},err=>{S.loaded[c]=true;if(COLS.every(k=>S.loaded[k]))S.ready=true;scheduleRender()})});
  setTimeout(()=>{if(!S.ready){S.ready=true;render()}},6000);
}
function canWriteRatingAppeal(snapshot,id,row){
  return !!S.me&&!!S.emp&&!S.viewAs&&!S.readOnly&&S.view==='staffRatings'&&id===row?.id&&
    HRAssessmentLedger.validAppeal(snapshot,row,S.emp.id,S.workspace==='admin'&&isMgr(),isAdmin());
}
async function dbSet(c,id,data){if(S.viewAs){toast('👁 მხოლოდ ნახვის რეჟიმი — ცვლილება არ შეინახა');return}
  if(globalThis.HRAssessmentLedger?.targetTable(c))throw Error('შეფასების საწყისი ჩანაწერი დაცულია.');
  if(c==='ratingAppeals'&&!canWriteRatingAppeal(col,id,data))throw Error('გასაჩივრების შენახვა ვერ მოხერხდა.');
  if(c==='ratingChanges'&&(S.view!=='staffRatingChanges'||S.workspace!=='admin'||!S.me||!isAdmin()||S.readOnly||
    !globalThis.HRAssessmentLedger?.validAppend(col,data,S.emp?.id)))throw Error('ცვლილება ვერ დადასტურდა.');
  if(S.storageBlocked)throw Error('storage unavailable');
  const body=JSON.parse(JSON.stringify(data));delete body.id;
  if(!DB&&['users','registrations'].includes(c)&&Object.hasOwn(body,'password'))await HRLocalCredentials.protect(body);
  if(!DB)return writeLocalRow(c,id,{id,...body});
  if(c==='ratingAppeals'){await DB.collection(c).doc(id).set(body);if(!col[c].some(r=>r.id===id)){col[c].push({id,...body});IDX_VER++}return}
  try{if(!col[c])col[c]=[];const _i=col[c].findIndex(x=>x.id===id);if(_i>=0)col[c][_i]={id,...body};else col[c].push({id,...body});IDX_VER++}catch(_e){}
  try{await DB.collection(c).doc(id).set(body)}catch(e){if(e&&e.code==='invalid_argument'){S.readOnly=true;toast('ჩაწერის უფლება არ გაქვს')}else toast('ვერ შეინახა: '+(e.message||e.code));throw e}
}
async function dbDel(c,id){if(S.viewAs){toast('👁 მხოლოდ ნახვის რეჟიმი — ცვლილება არ შეინახა');return}
  if(c==='ratingAppeals'||c==='ratingChanges'||globalThis.HRAssessmentLedger?.targetTable(c))throw Error('შეფასების ისტორია დაცულია.');
  if(!DB)return writeLocalRow(c,id,null);
  try{await DB.collection(c).doc(id).delete()}catch(e){toast('ვერ წაიშალა');throw e}
}
async function writeLocalRow(collection,id,record){
  async function commit(){
    if(S.storageBlocked||S.ready===false)throw Error('storage unavailable');
    if(globalThis.HRAssessmentLedger?.targetTable(collection))throw Error('შეფასების საწყისი ჩანაწერი დაცულია.');
    const raw=localStorage.getItem('ghr-mem');
    const snapshot=raw===null?Object.fromEntries(COLS.map(key=>[key,col[key]||[]])):JSON.parse(raw);
    if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))throw Error('storage unavailable');
    const rows=snapshot[collection]??[];
    if(collection==='ratingAppeals'&&!canWriteRatingAppeal(snapshot,id,record))throw Error('storage conflict');
    if(collection==='ratingChanges'&&(S.view!=='staffRatingChanges'||S.workspace!=='admin'||!S.me||!isAdmin()||S.viewAs||S.readOnly||
      !record||record.id!==id||!HRAssessmentLedger.validAppend(snapshot,record,S.emp?.id)))throw Error('storage conflict');
    if(!Array.isArray(rows))throw Error('invalid collection');
    const index=rows.findIndex(row=>row.id===id);
    if(collection==='attendance'&&HRWorktime.startIssue(snapshot,rows[index],record))throw Error('storage conflict');
    if(S._lastLocal&&raw!==S._lastLocal){
      const previous=(JSON.parse(S._lastLocal)[collection]||[]).find(row=>row.id===id);
      const memory=(col[collection]||[]).find(row=>row.id===id);
      const actual=JSON.stringify(rows[index]);
      if(actual!==JSON.stringify(previous)&&actual!==JSON.stringify(memory))throw Error('storage conflict');
    }
    const updated=rows.slice();
    if(record){if(index<0)updated.push(record);else updated[index]=record}
    else if(index>=0)updated.splice(index,1);
    snapshot[collection]=updated;
    const next=JSON.stringify(snapshot);
    const remoteStore=globalThis.HRSimulation||globalThis.HROwner; if(remoteStore)await remoteStore.commit(raw,next);else localStorage.setItem('ghr-mem',next);
    // Keep other rows as the caller last saw them; a later edit can detect a stale row.
    if(!S._lastLocal||raw===S._lastLocal)S._lastLocal=next;
    else{
      const baseline=JSON.parse(S._lastLocal),known=(baseline[collection]||[]).filter(row=>row.id!==id);
      if(record)known.push(record);baseline[collection]=known;S._lastLocal=JSON.stringify(baseline);
    }
    const cached=(col[collection]||[]).slice(),j=cached.findIndex(row=>row.id===id);
    if(record){if(j<0)cached.push(record);else cached[j]=record}else if(j>=0)cached.splice(j,1);
    col[collection]=cached;IDX_VER++;S._persistErr=false;
  }
  try{
    const remoteStore=globalThis.HRSimulation||globalThis.HROwner; if(remoteStore)await remoteStore.runRow(commit);
    else if(typeof navigator!=='undefined'&&navigator.locks)await navigator.locks.request('chido-hr-workspace-write',commit);
    else await commit();
  }catch(e){
    S._persistErr=true;
    toast(e.message==='storage conflict'?'ჩანაწერი სხვა ჩანართში შეიცვალა. განაახლეთ გვერდი.':(globalThis.HROwner||globalThis.HRSimulation)?'სერვერზე შენახვა ვერ დასრულდა. განაახლეთ გვერდი.':'ცვლილება ვერ შეინახა. შეამოწმეთ ბრაუზერის მეხსიერება.');
    throw Error('persist-failed',{cause:e});
  }
  render();
}
async function audit(action,detail){await dbSet('audit',uid(),{at:new Date().toISOString(),by:S.emp?S.emp.id:'',byName:empName(S.emp),action,detail})}
async function notifyM(employeeId,text,type,extra){return notify(employeeId,text,type,{...(extra||{}),space:'manage'})}
const nSpaceOf=n=>n.space||'personal';
const canManageSpace=()=>isAdmin()||isDir()||role()==='manager';
async function notify(employeeId,text,type,extra){await dbSet('notifications',uid(),{employeeId,text,type:type||'info',at:new Date().toISOString(),read:false,...(extra||{})})}

/* ===================== ui primitives ===================== */
function toast(t){S.toast=t;render();clearTimeout(toast.t);toast.t=setTimeout(()=>{S.toast=null;render()},2800)}
function resetPageScroll(){window.scrollTo(0,0);document.documentElement.scrollTop=0;if(document.body)document.body.scrollTop=0}
function go(view,param){S.view=view;S.param=param||null;S.railOpen=false;render();resetPageScroll()}
function openModal(m){S.modal=m;render()}
function closeModal(){S.modal=null;S.modalEmp=null;render()}
function pill(st,a){const [l,c]=STATUS[st]||[st,'n'];const ic={pending:'⏳ ',approved:'✓ ',rejected:'✕ ',cancelled:'— '}[st]||'';return `<span class="pill ${c}">${ic}${l}${a&&st==='pending'&&(a.stage||1)===2?' · II დონე':''}</span>`}
function val(id){const el=document.getElementById(id);if(!el)return'';return el.type==='checkbox'?el.checked:el.value}
function sel(name,opts,cur,extra=''){return `<select id="${name}" ${extra}>${opts.map(o=>`<option value="${esc(o[0])}" ${o[0]==cur?'selected':''}>${esc(o[1])}</option>`).join('')}</select>`}
function field(label,inner,cls=''){const req=/\brequired\b/.test(inner);return `<div class="field ${cls}"><label>${label}${req?' <b class="req" title="სავალდებულო">*</b>':''}</label>${inner}</div>`}
function inp(id,v='',type='text',extra=''){return `<input id="${id}" type="${type}" value="${esc(v)}" ${extra}>`}
function table(heads,rows,cls=''){const hide=heads.map(h=>h.startsWith('~'));heads=heads.map(h=>h.replace(/^~/,''));const labels=heads.map(h=>h.replace(/^#/,'').replace(/<[^>]+>/g,''));rows=rows.map(r=>{let i=0;return r.replace(/<td(?=[\s>])/g,()=>{const k=i++;return `<td data-label="${esc(labels[k]||'')}"${hide[k]?' data-mhide="1"':''}`})});return `<div class="table-wrap"><table class="stack ${cls}"><thead><tr>${heads.map((h,i)=>`<th class="${h.startsWith('#')?'r':''}${hide[i]?' m-hide':''}">${h.replace(/^#/,'')}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.join(''):`<tr><td colspan="${heads.length}" class="empty">ჩანაწერი არ არის</td></tr>`}</tbody></table></div>`}

/* ===================== auth ===================== */
async function doLogin(){
  const u=val('lu').trim().toLowerCase(),p=val('lp');
  const user=col.users.find(x=>String(x.username||'').toLowerCase()===u);
  if(!user||!(await HRLocalCredentials.matches(user,p))||byId('users',user.id)!==user){S.loginErr='მომხმარებელი ან პაროლი არასწორია';render();return}
  const e=empOf(user.employeeId);if(!e||!['active','decret'].includes(e.status)){S.loginErr='ანგარიში არააქტიურია';render();return}
  S.me=user;S.emp=e;S.loginErr='';S.view='home';S.remember=!!val('lr');try{if(S.remember)localStorage.setItem('ghr-name',user.username);else localStorage.removeItem('ghr-name')}catch(x){}
  audit('login','სისტემაში შესვლა');render();
}
function togglePw(){const i=document.getElementById('lp'),b=document.getElementById('eye');if(!i)return;i.type=i.type==='password'?'text':'password';if(b){b.textContent=i.type==='password'?'👁':'🙈';b.setAttribute('aria-label',i.type==='password'?'პაროლის ჩვენება':'პაროლის დამალვა')}}
function logout(){S.me=null;S.emp=null;S.view='home';try{localStorage.removeItem('ghr-u')}catch(x){}render()}
const role=()=>S.me?S.me.role:'';
const isAdmin=()=>role()==='admin';
const isMgr=()=>role()==='manager'||isAdmin();
const myTeam=()=>isAdmin()?activeEmps():activeEmps().filter(e=>e.managerId===S.emp.id);
const subordinateOf=(e)=>isAdmin()||e.managerId===S.emp.id;

/* ===================== render root ===================== */
function render(){
  const app=$('#app');
  if(!S.ready){return}
  if(!S.me){app.innerHTML=loginView();return}
  if(S.me.mustChangePassword){app.innerHTML=`<div class="login"><div class="login-card">${brand()}<h2>პაროლის შეცვლა</h2><p class="muted small">პირველ შესვლაზე პაროლი უნდა შეცვალო.</p><div class="form" style="margin-top:12px">${field('ახალი პაროლი',inp('np','','password'),'full')}${field('გაიმეორე',inp('np2','','password'),'full')}</div><div class="row" style="margin-top:14px"><button class="btn primary" onclick="changePw()">შენახვა</button><button class="btn" onclick="logout()">გასვლა</button></div></div></div>${S.toast?`<div class="toast">${esc(S.toast)}</div>`:''}`;return}
  const views=Object.assign({home:homeView,employees:employeesView,employee:employeeView,structure:structureView,schedules:schedulesView,apps:appsView,inbox:inboxView,timesheet:timesheetView,documents:documentsView,reports:reportsView,settings:settingsView,notifications:notificationsView,profile:profileView,team:teamView},EXTRA_VIEWS);
  const content=(views[S.view]||homeView)();
  const unread=col.notifications.filter(n=>n.employeeId===S.emp.id&&!n.read&&(nSpaceOf(n)===((canManageSpace()&&S.workspace==='admin')?'manage':'personal'))).length;
  const pend=isMgr()?col.applications.filter(a=>a.status==='pending'&&canApprove(a)).length:0;
  const ex=k=>EXTRA_NAV[k].filter(n=>!n[3]||n[3]());
  const nav=V3NAV(pend,unread);
  app.innerHTML=`<div class="shell">
    ${S.railOpen?'<div class="scrim" onclick="S.railOpen=false;render()"></div>':''}
    <aside class="rail ${S.railOpen?'open':''}">${brand()}
      <nav class="nav">${nav.map(n=>n[0]==='_'?`<div class="nav-h">${n[1]}</div>`:`<button class="${V3ACTIVE()===n[0]?'active':''}" onclick="go('${n[0]}')"><span class="ico">${ICONS[n[0]]||''}</span>${n[1]}${n[2]?`<span class="badge">${n[2]}</span>`:''}</button>`).join('')}</nav>
      <div class="rail-foot"><div class="who">${esc(empName(S.emp))}</div><div class="muted">${esc(posName(S.emp.positionId))} · ${{admin:'ადმინისტრატორი',manager:'ხელმძღვანელი',employee:'თანამშრომელი'}[role()]}</div><div class="small" style="margin-top:4px;display:flex;gap:6px;align-items:center"><span class="ico" style="width:14px;height:14px">${ICONS.structure}</span>${esc(unitName(S.emp.unitId))}</div><button class="btn sm" style="margin-top:8px" onclick="logout()">გასვლა</button></div>
    </aside>
    <main class="main" data-day="${todayISO()}">
      <div class="topbar">${S.workspace==='admin'?`<button class="btn sm" onclick="(window.gmToggle?gmToggle():(S.railOpen=true,render()))" aria-label="მენიუ">☰</button>`:''}<span class="tb-sec-ic">${ICONS[S.view==='employee'?'employees':S.view]||''}</span><span class="tb-loc"><b class="tb-loc-t">${(nav.find(n=>n[0]===(S.view==='employee'?'employees':S.view))||['',(typeof V3TITLE!=='undefined'&&V3TITLE[S.view])||'მთავარი'])[1]}</b><small class="tb-loc-s ${(S.workspace==='admin'&&canManage())?'is-mg':''}">${(S.workspace==='admin'&&canManage())?'🛠 მართვის სივრცე':'👤 პირადი სივრცე'}</small></span></div>
      ${S.readOnly&&!S.viewAs?'<div class="alert warn">ამ ანგარიშს მხოლოდ ნახვის უფლება აქვს: ცვლილებები არ შეინახება.</div>':''}
      
      ${content}
    </main></div>
    <nav class="bottombar" aria-label="ქვედა მენიუ">${bottomNav()}</nav>
    ${S.modal?`<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal"><button class="modal-x" onclick="closeModal()" aria-label="დახურვა" title="დახურვა">✕</button>${S.modal}</div></div>`:''}
    ${S.toast?`<div class="toast">${esc(S.toast)}</div>`:''}`;
}
function bottomNav(){
  const management=S.workspace==='admin'&&canManage();
  const links=[
    ['home','მთავარი'],
    management?['notifications','შეტყობინებები','inbox']:['selfsearch','ძიება'],
    ['schedules','გრაფიკი','work'],
    ['profile','პროფილი']
  ];
  return links.map(([route,label,color=route])=>{
    const active=V3ACTIVE()===(route==='schedules'?'work':route);
    return `<button class="${active?'active':''}" aria-current="${active?'page':'false'}" data-nav-color="${color}" onclick="go('${route}')"><span class="ico">${ICONS[route]||''}</span>${label}</button>`;
  }).join('');
}
const brand=()=>`<div class="brand"><img class="brand-mark" src="/hr-app/app-icons/chido-hr-192.png" width="36" height="36" alt=""><div class="brand-name">CHIDO HR</div></div>`;
const I=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ICONS={home:I('<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),inbox:I('<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13l3.5 7v7a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-7z"/>'),apps:I('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8"/>'),team:I('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),employees:I('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),structure:I('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>'),schedules:I('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),timesheet:I('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),documents:I('<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>'),reports:I('<path d="M18 20V10M12 20V4M6 20v-6"/>'),notifications:I('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'),profile:I('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3"/><path d="M6.2 19a6 6 0 0 1 11.6 0"/>'),settings:I('<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>')};
function loginView(){
  return `<div class="login"><div class="login-card">${brand()}<h1>შესვლა</h1><p class="muted small" style="margin:6px 0 14px">${esc(settings().company)}</p>
  <div class="form">${field(settings().demoWorkspace?'მომხმარებელი':'პირადი ნომერი ან მომხმარებელი',inp('lu',S.lastUser||'','text','autocomplete="username" autocapitalize="none" spellcheck="false"'),'full')}${field('პაროლი',`<div class="pw-wrap">${inp('lp','','password','autocomplete="current-password" onkeydown="if(event.key===\'Enter\')doLogin()"')}<button type="button" class="eye" onclick="togglePw()" aria-label="პაროლის ჩვენება" id="eye">👁</button></div>`,'full')}
  <label class="row full" style="font-weight:400"><input type="checkbox" id="lr" class="check" ${S.remember===true?'checked':''}> დამახსოვრება ამ მოწყობილობაზე</label></div>
  ${S.loginErr?`<div class="alert bad" style="margin-top:12px">${esc(S.loginErr)}</div>`:''}
  <div class="row" style="margin-top:14px"><button class="btn primary" onclick="doLogin()">შესვლა</button></div>
    </div></div>${S.toast?`<div class="toast">${esc(S.toast)}</div>`:''}`;
}
async function changePw(){const a=val('np'),b=val('np2');if(a.length<4){toast('მინიმუმ 4 სიმბოლო');return}if(a!==b){toast('პაროლები არ ემთხვევა');return}const u={...byId('users',S.me.id),password:a,mustChangePassword:false};await dbSet('users',u.id,u);S.me={...byId('users',u.id)};toast('პაროლი შეიცვალა');render()}

/* ===================== HOME ===================== */
function homeView(){
  const e=S.emp,L=limits(e);const td=todayISO();
  const att=attDay(e.id,td);
  const shift=todayShift(e.id,td);
  const birthdays=activeEmps().filter(x=>x.birthDate).map(x=>({x,d:x.birthDate.slice(5)})).filter(o=>{const t=td.slice(5);return o.d>=t&&o.d<=addDays(td,7).slice(5)}).sort((a,b)=>a.d.localeCompare(b.d));
  const pend=isMgr()?col.applications.filter(a=>a.status==='pending'&&(isAdmin()||a.approverId===S.emp.id)):[];
  const probation=isAdmin()?activeEmps().filter(x=>x.probationEnd&&x.probationEnd>=td&&daysBetween(td,x.probationEnd)<=14):[];
  const contracts=isAdmin()?activeEmps().filter(x=>x.contractEnd&&x.contractEnd>=td&&daysBetween(td,x.contractEnd)<=30):[];
  return `<div class="page-head"><div><div class="eyebrow">${fmt(td)} · ${DOWS[dow(td)]}</div><h1>გამარჯობა, ${esc(e.firstName)}</h1></div></div>
  <div class="grid c2">
    <div class="card checkin">
      <div class="eyebrow">დროის აღრიცხვა</div><div class="clock" id="clock">${new Date().toTimeString().slice(0,5)}</div>
      <div class="muted small">${shift?`დღევანდელი ცვლა: ${shift.start}–${shift.end}`:'დღეს ცვლა არ არის დაგეგმილი'}</div>
      ${att&&!att.out?`<div class="pill ok">სამუშაო დაწყებულია ${hhmm(att.in)}</div><button class="btn big danger" onclick="checkOut()">სამუშაოს დასრულება</button>`:att&&att.out?`<div class="pill n">დასრულდა ${hhmm(att.in)}–${hhmm(att.out)}</div>`:`<button class="btn big primary" onclick="checkIn()">სამუშაოს დაწყება</button>`}
      <div class="help">ღილაკი ამოწმებს GPS-ს და ფილიალის რადიუსს. ${att&&att.note?esc(att.note):''}</div>
    </div>
    <div class="card"><div class="eyebrow">ლიმიტები ${td.slice(0,4)}</div>
      <div class="grid c3" style="margin-top:10px">${[['paid','ხელფასიანი'],['unpaid','უხელფასო'],['admin','ადმინისტრაციული'],['alt','ალტ. დასვენება'],['sick','ბიულეტენი (გამოყ.)']].map(([k,l])=>`<div class="stat" style="padding:8px 0"><div class="v">${k==='sick'?L.sick.used:L[k].left}</div><div class="l">${l}${k!=='sick'?` · ${L[k].used}/${L[k].total}`:''}</div></div>`).join('')}</div>
      <div class="help">ხელფასიანი: ${settings().paidDays} სამუშაო დღე/წელი, ერიცხება სტაჟის მიხედვით. უხელფასო: ${settings().unpaidDays} კალენდარული.</div>
      <button class="btn primary sm" style="margin-top:10px" onclick="newAppModal()">+ ახალი განაცხადი</button>
    </div>
  </div>
  ${probation.length||contracts.length?`<div class="card" style="margin-top:14px"><h2>ყურადღება</h2><div class="list" style="margin-top:10px">
    ${probation.map(x=>`<div class="item"><span class="pill warn">გამოსაცდელი</span><div>${esc(empName(x))} — გამოსაცდელი ვადა მთავრდება ${fmt(x.probationEnd)}. გადაწყვიტე: დატოვება თუ გათავისუფლება (კოდექსი: 6 თვე, ერთხელ).</div></div>`).join('')}
    ${contracts.map(x=>`<div class="item"><span class="pill bad">კონტრაქტი</span><div>${esc(empName(x))} — ხელშეკრულების ვადა იწურება ${fmt(x.contractEnd)}.</div></div>`).join('')}
  </div></div>`:''}
  <div class="grid c2" style="margin-top:14px">
    <div class="card"><h2>ჩემი ბოლო განაცხადები</h2><div class="list" style="margin-top:10px">${col.applications.filter(a=>a.employeeId===e.id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,4).map(appItem).join('')||'<div class="empty">განაცხადი არ არის</div>'}</div></div>
    <div class="card"><h2>დაბადების დღეები</h2><div class="list" style="margin-top:10px">${birthdays.map(o=>`<div class="item"><span class="pill info">${o.d===td.slice(5)?'დღეს':fmt(td.slice(0,4)+'-'+o.d).slice(0,5)}</span><div>${esc(empName(o.x))}<div class="muted small">${esc(unitName(o.x.unitId))}</div></div></div>`).join('')||'<div class="empty">ამ კვირაში არ არის</div>'}</div></div>
  </div>`;
}
function todayShift(empId,d){const sh=shiftAt(empId,d);return sh?byId('schedules',sh.scheduleId):null}
function getPos(){return new Promise(res=>{if(!navigator.geolocation){res(null);return}const t=setTimeout(()=>res(null),6000);navigator.geolocation.getCurrentPosition(p=>{clearTimeout(t);res({lat:p.coords.latitude,lng:p.coords.longitude})},()=>{clearTimeout(t);res(null)},{timeout:5000,maximumAge:60000})})}
async function checkIn(){
  const e=S.emp,actor=S.me?.id,workspace=S.workspace,check=S._checkLocation;
  if(!actor||!e||S.readOnly||S.viewAs||!check||check.employee!==e.id||attOpen())return;
  const at=check.punch.at??Date.now(),plan=checkInPlan(at),kind=S._startKind==='extra'?'extra':'shift';
  const late=kind==='shift'&&HRWorktime.needsLateReason(plan,lateGrace());
  const reason=(check.punch.reason||'').trim();
  if(late&&!HRWorktime.validLateReason(reason)){S._wdLock=0;checkIn();return;}
  const actual=new Date(at).toISOString(),early=kind==='shift'&&at<plan.start;
  const note=check.mode==='off'?'ლოკაციის შემოწმება გამორთულია':check.issue||'ობიექტის რადიუსში';
  const row={id:uid(),employeeId:e.id,unitId:check.unitId,kind,date:kind==='extra'?HRWorktime.dayOf(at):plan.day,
    in:early?new Date(plan.start).toISOString():actual,out:null,breaks:[],accuracy:check.point?.acc??null,inOffice:check.inOffice,inLat:check.point?.lat??null,inLng:check.point?.lng??null,inDist:(()=>{try{const uu=(window.gmEmpUnit?gmEmpUnit(byId('units',check.unitId),S.emp):byId('units',check.unitId));return check.point&&hasPoint(uu)?Math.round(dist(check.point.lat,check.point.lng,uu.lat,uu.lng)):null}catch(_){return null}})(),
    note:early?note+' · ფაქტობრივი მოსვლა '+hhmm(actual)+', დრო აითვლება ცვლის დაწყებიდან ('+plan.schedule.start+')':note,
    ...(early?{inReal:actual}:{}),...(late?{comment:reason,lateMin:plan.minutesLate,lateAt:actual,excused:null}:{})};
  await dbSet('attendance',row.id,row);
  if(S.me?.id!==actor||S.emp?.id!==e.id||S.workspace!==workspace||S.viewAs||S.readOnly)return;
  S._lateDraft=null;
  if(late){
    try{await notifyLateStart(e,row)}catch{toast('ცვლა და მიზეზი ჩაიწერა. შეტყობინების გაგზავნა ვერ დადასტურდა.');return;}
  }
  toast('სამუშაო დაწყებულია');
}
async function checkOut(){const td=todayISO();const a=col.attendance.find(x=>x.employeeId===S.emp.id&&x.date===td&&!x.out);if(!a)return;await dbSet('attendance',a.id,{...a,out:new Date().toISOString()});toast('სამუშაო დასრულდა')}

/* ===================== APPLICATIONS ===================== */
function appWhen(a){const t=APP_TYPES[a.type]||{};return t.hours?`${fmt(a.from)} · ${a.hours} სთ${a.comp?(a.comp==='rest'?' · დასვენებით':' · ფულადი'):''}`:`${fmt(a.from)} – ${fmt(a.to)} · ${a.days} დღე`}
const stageOf=a=>a.stage||1;
const canApprove=a=>{if(!isMgr())return false;if(isAdmin())return true;if(a.employeeId===S.emp.id)return false;const st=stageOf(a);if(st===1)return a.approverId===S.emp.id;return settings().secondApprover===S.emp.id};
function canEditApp(a){if(a.employeeId===S.emp.id)return a.status==='pending';if(!canApprove(a))return false;if(a.status!=='approved')return true;const h=settings().editWindowHours??5;if(!h)return true;return a.decidedAt&&(Date.now()-new Date(a.decidedAt))/3600000<=h}
function appItem(a){
  const e=empOf(a.employeeId),t=APP_TYPES[a.type]||{l:a.type};
  return `<div class="item" style="cursor:pointer" onclick="appModal('${a.id}')"><div style="flex:1;min-width:0"><div class="row spread"><strong>${t.l}</strong>${pill(a.status,a)}${a.changeRequested?'<span class="pill warn">ცვლილება მოთხოვნილია</span>':''}</div><div class="small">${esc(empName(e))} · ${esc(unitName(e&&e.unitId))}</div><div class="small muted">${appWhen(a)}${a.reason?' · '+esc(a.reason):''}</div>${(a.comments||[]).length?`<div class="small muted">💬 ${a.comments.length}</div>`:''}</div>
  ${a.status==='pending'&&canApprove(a)?`<div class="actions" onclick="event.stopPropagation()"><button class="btn sm primary" onclick="decide('${a.id}','approved')">დადასტურება</button><button class="btn sm" onclick="rejectModal('${a.id}')">უარყოფა</button></div>`:''}</div>`;
}
function appModal(id){
  const a=byId('applications',id);if(!a)return;const e=empOf(a.employeeId),t=APP_TYPES[a.type];const mine=a.employeeId===S.emp.id;
  const acts=[];
  if(a.status==='pending'&&canApprove(a)){acts.push(`<button class="btn primary" onclick="decide('${id}','approved')">✓ დადასტურება</button>`,`<button class="btn" onclick="approveEditModal('${id}')">✎ ჩასწორებით დადასტურება</button>`,`<button class="btn danger" onclick="rejectModal('${id}')">✕ უარყოფა</button>`)}
  if(canEditApp(a))acts.push(`<button class="btn" onclick="editAppModal('${id}')">შეცვლა</button>`);
  if(a.status==='pending'&&mine)acts.push(`<button class="btn danger" onclick="cancelApp('${id}')">წაშლა</button>`);
  if(a.status==='approved'&&mine&&!a.changeRequested)acts.push(`<button class="btn" onclick="requestChange('${id}')">ცვლილების მოთხოვნა</button>`);
  if((a.status==='approved'||a.status==='rejected'||a.status==='cancelled')&&canApprove(a))acts.push(`<button class="btn" onclick="restoreApp('${id}')">აღდგენა (მოლოდინში)</button>`);
  openModal(`<div class="row spread"><h2>${t.l}</h2>${pill(a.status,a)}</div>
  <dl class="kv" style="margin-top:10px"><dt>თანამშრომელი</dt><dd>${esc(empName(e))} · ${esc(unitName(e&&e.unitId))}</dd><dt>პერიოდი</dt><dd>${appWhen(a)}</dd><dt>მიზეზი</dt><dd>${esc(a.reason||'—')}</dd><dt>გაგზავნა</dt><dd class="num">${(fmt(tbDay(a.createdAt))+' · '+hhmm(a.createdAt))} · ${esc(empName(empOf(a.byId||a.employeeId)))}</dd>${a.decidedAt?`<dt>გადაწყვეტილება</dt><dd class="num">${(fmt(tbDay(a.decidedAt))+' · '+hhmm(a.decidedAt))} · ${esc(empName(empOf(a.decidedBy)))}${a.comment?' · '+esc(a.comment):''}</dd>`:''}${a.type==='overtime'&&a.comp==='money'?`<dt>ანაზღაურება</dt><dd>${money(hourlyRate(e)*settings().overtimeRate*a.hours)}</dd>`:''}</dl>
  <div class="actions" style="margin-top:12px">${acts.join('')}</div>
  <h3 style="margin-top:14px">კომენტარები</h3><div class="thread">${(a.comments||[]).map(c=>`<div class="msg"><div class="who">${esc(c.byName)} <span class="muted num" style="font-weight:400">${(fmt(tbDay(c.at))+' · '+hhmm(c.at))}</span></div>${esc(c.text)}</div>`).join('')||'<div class="muted small">კომენტარი არ არის</div>'}</div>
  <div class="row" style="margin-top:8px"><input id="cm" placeholder="კომენტარი…" onkeydown="if(event.key==='Enter')addComment('${id}')"><button class="btn sm" onclick="addComment('${id}')">დამატება</button></div>
  <h3 style="margin-top:14px">ისტორია</h3><div class="hist">${(a.history||[{at:a.createdAt,byName:empName(empOf(a.byId||a.employeeId)),text:'შეიქმნა'}]).slice().reverse().map(h=>`<span class="num">${(fmt(tbDay(h.at))+' · '+hhmm(h.at))}</span><span><strong>${esc(h.byName)}</strong> — ${esc(h.text)}</span>`).join('')}</div>
  <div class="row" style="margin-top:14px"><button class="btn" onclick="closeModal()">დახურვა</button></div>`);
}
const H=(text)=>({at:new Date().toISOString(),by:S.emp.id,byName:empName(S.emp),text});
async function saveApp(a,histText){a.history=[...(a.history||[]),H(histText)];await dbSet('applications',a.id,a)}
async function addComment(id){const a=byId('applications',id);const text=(val('cm')||'').trim();if(!text)return;a.comments=[...(a.comments||[]),{...H(text)}];await saveApp(a,'კომენტარი: '+text);
  const to=a.employeeId===S.emp.id?a.approverId:a.employeeId;if(to&&to!==S.emp.id)await notifyM(to,`${empName(S.emp)} კომენტარი განაცხადზე (${APP_TYPES[a.type].l} ${fmt(a.from)}): ${text}`,'info');appModal(id)}
async function restoreApp(id){const a=byId('applications',id);const old=STATUS[a.status][0];a.status='pending';a.changeRequested=false;a.decidedAt=null;a.decidedBy=null;a.comment='';await saveApp(a,`აღდგენა: ${old} → მოლოდინში`);await notify(a.employeeId,`${APP_TYPES[a.type].l} ${fmt(a.from)} ხელახლა განიხილება`,'info');await audit('app.restore',`${APP_TYPES[a.type].l} ${empName(empOf(a.employeeId))} ${a.from}`);appModal(id);toast('აღდგა მოლოდინში')}
async function requestChange(id){const a=byId('applications',id);openModal(`<h2>ცვლილების მოთხოვნა</h2><p class="small muted">აღწერე, რა უნდა შეიცვალოს. ხელმძღვანელი ნახავს და შეცვლის.</p><textarea id="rq"></textarea><div class="row" style="margin-top:12px"><button class="btn primary" onclick="sendChange('${id}')">გაგზავნა</button></div>`)}
async function sendChange(id){const a=byId('applications',id);const text=(val('rq')||'').trim();if(!text){toast('აღწერე ცვლილება');return}a.changeRequested=true;a.comments=[...(a.comments||[]),{...H('ცვლილების მოთხოვნა: '+text)}];await saveApp(a,'ცვლილების მოთხოვნა: '+text);if(a.approverId)await notifyM(a.approverId,`${empName(S.emp)} ითხოვს ცვლილებას: ${APP_TYPES[a.type].l} ${fmt(a.from)} — ${text}`,'warn');appModal(id);toast('გაიგზავნა')}
function editAppModal(id){const a=byId('applications',id);const T=APP_TYPES[a.type];
  openModal(`<h2>შეცვლა — ${T.l}</h2><div class="form">${T.hours?field('თარიღი',inp('ef',a.from,'date'))+field('საათები',inp('eh',a.hours,'number','step="0.5"')):field('დასაწყისი',inp('ef',a.from,'date'))+field('დასასრული',inp('et',a.to,'date'))}${field('მიზეზი',inp('er',a.reason||''),'full')}</div><div class="row" style="margin-top:12px"><button class="btn primary" onclick="saveEditApp('${id}')">შენახვა</button></div>`)}
function approveEditModal(id){const a=byId('applications',id);const T=APP_TYPES[a.type];const chk=`oninput="apEditChk('${id}')" onchange="apEditChk('${id}')"`;
  openModal(`<h2>ჩასწორებით დადასტურება — ${T.l}</h2><div class="form">${T.hours?field('თარიღი',inp('ef',a.from,'date',chk))+field('საათები',inp('eh',a.hours,'number','step="0.5" '+chk)):field('დასაწყისი',inp('ef',a.from,'date',chk))+field('დასასრული',inp('et',a.to,'date',chk))}${field('მიზეზი',inp('er',a.reason||'','text',chk),'full')}</div><div class="help" id="apEditHelp">ცვლილების გარეშე დადასტურდება. საჭიროების შემთხვევაში შეცვალე თარიღი/მიზეზი — მაშინ „ცვლილებებით“ დადასტურდება.</div><div class="row" style="margin-top:12px"><button class="btn primary" id="apEditBtn" onclick="saveEditApp('${id}',1)">✓ დადასტურება</button></div>`)}
function apEditChk(id){const a=byId('applications',id);if(!a)return;const T=APP_TYPES[a.type];let ch=false;
  if(val('ef')!==a.from)ch=true;
  if((val('er')||'')!==(a.reason||''))ch=true;
  if(T.hours){if(String(val('eh')||'')!==String(a.hours||''))ch=true}else{if(val('et')!==a.to)ch=true}
  const btn=document.getElementById('apEditBtn');if(btn)btn.innerHTML=ch?'✓ დადასტურება ცვლილებებით':'✓ დადასტურება';
  const hl=document.getElementById('apEditHelp');if(hl)hl.textContent=ch?'მონაცემები შეიცვალა — თანამშრომელს შესწორებული ვარიანტი დაუდასტურდება.':'ცვლილების გარეშე დადასტურდება. საჭიროების შემთხვევაში შეცვალე თარიღი/მიზეზი.';}
async function saveEditApp(id,appr){const original=byId('applications',id),a={...original};const T=APP_TYPES[a.type];const e=empOf(a.employeeId);const before=appWhen(a);
  // v: ჯერ ყველა ახალი მნიშვნელობა ვამოწმოთ ლოკალურ ცვლადებში; არსებულ ჩანაწერს არ ვეხებით, სანამ ყველაფერი სწორი არ არის
  let nf,nt,nh,nd;
  if(T.hours){nf=val('ef');nt=nf;nh=+val('eh')||0;if(!(nh>0)){toast('მიუთითეთ ნულზე მეტი საათი');return}}
  else{nf=val('ef');nt=val('et');nd=appDays(a.type,nf,nt);if(nd<=0){toast('დასრულების თარიღი დაწყების თარიღზე ადრე ვერ იქნება');return}
    if(T.limit&&a.status!=='approved'){const L=limits(e);if(nd>L[a.type].left){toast('ლიმიტს აჭარბებს: '+L[a.type].left);return}}
    if(typeof leaveBlockErr==='function'){const le=leaveBlockErr(a.type,nf,nt);if(le){toast(le);return}}
    const dup=appOverlap(a.employeeId,a.type,nf,nt,a.id);if(dup){toast('ამ პერიოდზე უკვე არსებობს განაცხადი: '+fmt(dup.from)+'–'+fmt(dup.to)+' ('+(STATUS[dup.status]?STATUS[dup.status][0]:dup.status)+')');return}}
  // ყველა მნიშვნელობა ვალიდურია — ახლა შევინახოთ
  a.from=nf;a.to=nt;if(T.hours)a.hours=nh;else a.days=nd;
  const replan=plannedLeave(a)&&(nf!==original.from||nt!==(original.to||original.from));
  const wasApproved=replan&&original.status==='approved',reason=val('er');
  if(wasApproved){
    if(!canEditApp(original)){toast('განაცხადის შეცვლის უფლება არ გაქვთ');return;}
    await restoreApp(id);
    const reopened=byId('applications',id);
    if(reopened?.status!=='pending'||reopened.coverage?.applied)return;
    Object.assign(a,reopened,{from:nf,to:nt,days:nd});
  }
  if(replan&&a.status==='pending')a.coverage=coverPlan(a);
  a.reason=reason;a.changeRequested=false;await saveApp(a,`შეცვლა: ${before} → ${appWhen(a)}`);if(replan)for(const who of a.coverage?.required||[])await notify(who,'შვებულების თარიღები შეიცვალა. ნახე განახლებული გრაფიკი და დაადასტურე ჩანაცვლება.','warn',{cover:true,appId:id});const to=a.employeeId===S.emp.id?a.approverId:a.employeeId;if(to&&to!==S.emp.id)await notifyM(to,`${empName(S.emp)} შეცვალა განაცხადი: ${T.l} ${appWhen(a)}`,'info');await audit('app.edit',`${T.l} ${empName(e)} ${a.from}`);if(appr||wasApproved){await decide(id,'approved');return}appModal(id);toast('შეიცვალა')}
function appsView(){
  const mine=col.applications.filter(a=>a.employeeId===S.emp.id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  return `<div class="page-head"><h1>ჩემი განაცხადები</h1><button class="btn primary" onclick="newAppModal()">+ ახალი განაცხადი</button></div><div class="list">${mine.map(appItem).join('')||'<div class="card empty">განაცხადი ჯერ არ გაქვს</div>'}</div>`;
}
function newAppModal(forEmp){
  const e=forEmp?empOf(forEmp):S.emp;const L=limits(e);S.modalEmp=e;
  openModal(`<h2>ახალი განაცხადი${forEmp?' — '+esc(empName(e)):''}</h2>
  <div class="form">
    ${field('ტიპი',sel('at',Object.entries(APP_TYPES).filter(([k])=>k!=='absence').map(([k,v])=>[k,v.l]),'paid','onchange="appTypeChanged()"'),'full')}
    <div id="app-fields" class="full"></div>
    ${field('მიზეზი / კომენტარი','<textarea id="ar"></textarea>','full')}
    <div class="full" id="app-check"></div>
  </div>
  <div class="row" style="margin-top:14px"><button class="btn primary" onclick="submitApp('${forEmp||''}')">გაგზავნა</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`);
  appTypeChanged();
}
function appTypeChanged(){
  const t=val('at'),T=APP_TYPES[t];const td=todayISO();
  const f=document.getElementById('app-fields');
  f.innerHTML=T.hours?`<div class="form">${field('თარიღი',inp('af',td,'date','onchange="appCheck()"'))}${field('საათები',inp('ah','2','number','min="0.5" step="0.5" onchange="appCheck()"'))}${t==='overtime'?field('ანაზღაურება',sel('ac',[['money','ფულადი (გაზრდილი ტარიფი)'],['rest','ალტერნატიული დასვენება']],'money')):''}</div>`
  :`<div class="form">${field('დასაწყისი',inp('af',td,'date','onchange="appCheck()"'))}${field('დასასრული (ჩათვლით)',inp('at2',td,'date','onchange="appCheck()"'))}</div>`;
  appCheck();
}
function appCheck(){
  const t=val('at'),T=APP_TYPES[t];const box=document.getElementById('app-check');const e=S.modalEmp||S.emp;const L=limits(e);
  if(T.hours){const h=+val('ah')||0;if(t==='overtime'){const rate=hourlyRate(e)*settings().overtimeRate;box.innerHTML=`<div class="alert info">ზეგანაკვეთური ${h} სთ. სავარაუდო ანაზღაურება: ${money(rate*h)} (ტარიფი ×${settings().overtimeRate}). კოდექსი: ზეგანაკვეთური გაზრდილი ტარიფით ან, შეთანხმებით, დამატებითი დასვენებით.</div>`}else box.innerHTML='';return}
  const d=appDays(t,val('af'),val('at2'));let html=`<div class="alert info">${T.cal?'კალენდარული':'სამუშაო'} დღეები: <strong>${d}</strong>`;
  if(T.limit){const k=t;html+=` · დარჩენილი ლიმიტი: <strong>${L[k].left}</strong>`;if(d>L[k].left)html=html.replace('alert info','alert bad')+` — ლიმიტს აჭარბებს, განაცხადი არ გაიგზავნება`}
  
  const _dup=appOverlap(e.id,t,val('af'),val('at2'),null);if(_dup)html+=` · <span style="color:var(--bad)">⚠ ამ პერიოდზე უკვე გაქვს განაცხადი (${fmt(_dup.from)}–${fmt(_dup.to)}) — ვერ გაიგზავნება</span>`;
  box.innerHTML=html+'</div>';
}
async function submitApp(forEmp){
  const e=forEmp?empOf(forEmp):S.emp;const t=val('at'),T=APP_TYPES[t];const L=limits(e);
  const a={type:t,employeeId:e.id,from:val('af'),to:T.hours?val('af'):val('at2'),reason:val('ar'),status:'pending',createdAt:new Date().toISOString(),approverId:e.managerId||null,byId:S.emp.id,comments:[],history:[H('შეიქმნა')]};
  if(T.hours){a.hours=+val('ah')||0;a.days=0;if(t==='overtime')a.comp=val('ac');if(!(a.hours>0)){toast('მიუთითეთ ნულზე მეტი საათი');return}}
  else{a.days=appDays(t,a.from,a.to);if(a.days<=0){toast('თარიღები არასწორია');return}if(T.limit&&a.days>L[t].left){toast('ლიმიტს აჭარბებს');return}}
  if(t==='paid'&&!T.hours&&daysBetween(todayISO(),a.from)<1)a.history.push(H('⚠ მოთხოვნილია 1 დღეზე ნაკლებით ადრე (წესი: მინიმუმ 1 დღით ადრე)'));
  if(!T.hours){const dup=appOverlap(e.id,t,a.from,a.to,null);if(dup){toast('ამ პერიოდზე უკვე გაქვს განაცხადი: '+fmt(dup.from)+'–'+fmt(dup.to)+' ('+(STATUS[dup.status]?STATUS[dup.status][0]:dup.status)+')');return}}
  if(!a.approverId&&!isAdmin()){const adm=col.users.find(u=>u.role==='admin');a.approverId=adm?adm.employeeId:null}
  const id=uid();await dbSet('applications',id,a);
  if(a.approverId&&a.approverId!==S.emp.id)await notifyM(a.approverId,`${empName(e)}: ${T.l} ${fmt(a.from)}${a.to!==a.from?'–'+fmt(a.to):''}`,'info');
  await audit('app.create',`${T.l} ${empName(e)} ${a.from}`);closeModal();toast('განაცხადი გაიგზავნა');
}
async function decide(id,st,comment){
  const a=byId('applications',id);if(!a)return;const e=empOf(a.employeeId),T=APP_TYPES[a.type];
  if(st==='approved'&&T.limit){const L=limits(e);if(a.days>L[a.type].left){toast('ლიმიტი აღარ ყოფნის: '+L[a.type].left);return}}
  const lv=settings().approvalLevels||1;
  if(st==='approved'&&lv>1&&stageOf(a)===1&&!isAdmin()){const upd={...a,stage:2,stage1By:S.emp.id,stage1At:new Date().toISOString(),comment:comment||'',changeRequested:false};await saveApp(upd,'I დონე დადასტურდა (ხელმძღვანელი)'+(comment?': '+comment:''));
    const sa=settings().secondApprover;const tos=sa?[sa]:col.users.filter(u=>u.role==='admin').map(u=>u.employeeId);for(const to of tos)await notifyM(to,`II დონის დადასტურება: ${T.l} — ${empName(e)} ${fmt(a.from)}`,'warn');
    await notify(a.employeeId,`${T.l} ${fmt(a.from)}: ხელმძღვანელმა დაადასტურა, ელოდება საბოლოო დადასტურებას`,'info');await audit('app.stage1',`${T.l} ${empName(e)} ${a.from}`);closeModal();toast('I დონე დადასტურდა');return}
  const upd={...a,status:st,decidedAt:new Date().toISOString(),decidedBy:S.emp.id,comment:comment||'',changeRequested:false};
  await saveApp(upd,(lv>1&&stageOf(a)===2?'II დონე: ':'')+STATUS[st][0]+(comment?': '+comment:''));
  await notify(a.employeeId,`${T.l} ${fmt(a.from)}: ${STATUS[st][0]}${comment?' — '+comment:''}`,st==='approved'?'ok':'bad');
  await audit('app.'+st,`${T.l} ${empName(e)} ${a.from}`);closeModal();toast(STATUS[st][0]);
}
function rejectModal(id){openModal(`<h2>დარწმუნებული ხართ, რომ გსურთ განცხადების უარყოფა?</h2><label>მიზეზი (არასავალდებულო)</label><textarea id="rj"></textarea><div class="row" style="margin-top:12px"><button class="btn danger" onclick="decide('${id}','rejected',val('rj'))">კი</button><button class="btn" onclick="appModal('${id}')">არა</button></div>`)}
async function cancelApp(id){const a=byId('applications',id);openModal(`<h2>წავშალო განცხადება?</h2><div class="row"><button class="btn danger" onclick="doCancel('${id}')">კი</button><button class="btn" onclick="appModal('${id}')">არა</button></div>`)}
async function doCancel(id){const a=byId('applications',id);await saveApp({...a,status:'cancelled'},'წაშლა თანამშრომლის მიერ');closeModal();toast('წაიშალა')}
function inboxView(){
  const list=col.applications.filter(a=>isAdmin()||a.approverId===S.emp.id||(stageOf(a)===2&&settings().secondApprover===S.emp.id)).sort((a,b)=>(a.status==='pending'?0:1)-(b.status==='pending'?0:1)||b.createdAt.localeCompare(a.createdAt));
  const t=S.tab.inbox||'pending';const show=list.filter(a=>t==='all'||a.status===t);
  return `<div class="page-head"><h1>დასადასტურებელი</h1></div><div class="tabs">${[['pending','მოლოდინში'],['approved','დადასტურებული'],['rejected','უარყოფილი'],['all','ყველა']].map(x=>`<button class="${t===x[0]?'active':''}" onclick="S.tab.inbox='${x[0]}';render()">${x[1]}</button>`).join('')}</div><div class="list">${show.map(appItem).join('')||'<div class="card empty">არაფერია</div>'}</div>`;
}

/* ===================== EMPLOYEES ===================== */
function employeesView(){
  const q=(S.q||'').toLowerCase();const st=S.tab.emp||'active';const u=S.empUnit||'';S.selEmp=S.selEmp||new Set();
  const list=col.employees.filter(e=>(st==='all'||e.status===st)&&(!u||e.unitId===u)&&(!q||(empName(e)+' '+(e.pid||'')+' '+unitName(e.unitId)+' '+posName(e.positionId)).toLowerCase().includes(q))).sort((a,b)=>unitName(a.unitId).localeCompare(unitName(b.unitId))||empName(a).localeCompare(empName(b)));
  const row=e=>`<tr class="click ${e.status==='decret'?'pale decret-row':''}" onclick="${e.status==='decret'?`decretInfo('${e.id}')`:`go('employee','${e.id}')`}"><td onclick="event.stopPropagation()"><input type="checkbox" class="check" ${S.selEmp.has(e.id)?'checked':''} onchange="toggleSel('${e.id}',this.checked)"></td><td><strong>${esc(empName(e))}</strong>${e.probationEnd&&e.probationEnd>=todayISO()?' <span class="pill warn">გამოსაცდელი</span>':''}${e.status==='decret'?' <span class="pill bad">დეკრეტი</span>':''}</td><td class="num">${esc(e.pid||'')}</td><td>${esc(unitName(e.unitId))}</td><td>${esc(posName(e.positionId))}</td><td>${esc(empName(empOf(e.managerId)))}</td><td class="num">${fmt(e.hireDate)}</td><td class="num">${Math.floor(monthsBetween(e.hireDate,todayISO())/12)} წ ${monthsBetween(e.hireDate,todayISO())%12} თვ</td><td>${e.status==='active'?'<span class="pill ok">აქტიური</span>':e.status==='decret'?'<span class="pill bad">დეკრეტში</span>':'<span class="pill n">გათავისუფლებული</span>'}</td></tr>`;
  const heads=['','თანამშრომელი','~პ/ნ','ობიექტი','თანამდებობა','~ხელმძღვანელი','~დანიშვნა','~სტაჟი','სტატუსი'];
  let body='';
  if(S.groupUnit&&!u){const groups={};list.forEach(e=>(groups[e.unitId]=groups[e.unitId]||[]).push(e));body=Object.entries(groups).sort((a,b)=>unitName(a[0]).localeCompare(unitName(b[0]))).map(([uid,es])=>`<h3 style="margin:14px 0 6px">${esc(unitName(uid))} <span class="muted">${es.length}</span></h3>${table(heads,es.map(row))}`).join('')}
  else body=table(heads,list.map(row));
  return `<div class="page-head"><h1>თანამშრომლები <span class="muted">${list.length}</span></h1><div class="actions"><button class="btn" onclick="exportCsv('employees')">${S.selEmp.size?`ექსპორტი: მონიშნული ${S.selEmp.size}`:'Excel ექსპორტი (ფილტრის მიხედვით)'}</button><button class="btn primary" onclick="empModal()">+ დანიშვნა</button></div></div>
  <div class="row" style="margin-bottom:12px"><input id="eq" placeholder="ძიება: სახელი, პ/ნ, ობიექტი, თანამდებობა" value="${esc(S.q||'')}" oninput="S.q=this.value;renderKeep('eq')" style="max-width:300px">
  ${sel('eu',[['','ყველა ობიექტი'],...col.units.filter(x=>x.type!=='org').map(x=>[x.id,x.name])],u,'onchange="S.empUnit=this.value;render()" style="max-width:260px"')}
  <label class="row small" style="font-weight:400"><input type="checkbox" class="check" ${S.groupUnit?'checked':''} onchange="S.groupUnit=this.checked;render()"> ობიექტებად დაჯგუფება</label>
  <div class="tabs" style="margin:0;border:0">${[['active','აქტიური'],['decret','დეკრეტში'],['terminated','გათავისუფლებული'],['all','ყველა']].map(x=>`<button class="${st===x[0]?'active':''}" onclick="S.tab.emp='${x[0]}';render()">${x[1]}</button>`).join('')}</div>
  ${S.selEmp.size?`<button class="btn sm" onclick="S.selEmp.clear();render()">მონიშვნის მოხსნა</button>`:''}</div>${body}`;
}
function toggleSel(id,on){if(on)S.selEmp.add(id);else S.selEmp.delete(id);render()}
function renderKeep(id){const el=document.getElementById(id);const pos=el.selectionStart;render();const n=document.getElementById(id);if(n){n.focus();n.setSelectionRange(pos,pos)}}
function employeeView(){
  const e=empOf(S.param);if(!e)return '<div class="card empty">ვერ მოიძებნა</div>';const L=limits(e);const u=col.users.find(x=>x.employeeId===e.id);
  const apps=col.applications.filter(a=>a.employeeId===e.id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  const hist=col.audit.filter(x=>x.detail&&x.detail.includes(empName(e))).sort((a,b)=>b.at.localeCompare(a.at)).slice(0,20);
  return `<div class="page-head"><div><button class="btn sm" onclick="hrNavigateBack('employees')">← უკან</button><h1 style="margin-top:8px">${esc(empName(e))}</h1><div class="muted">${esc(posName(e.positionId))} · ${esc(unitName(e.unitId))} ${e.status==='active'?'<span class="pill ok">აქტიური</span>':e.status==='decret'?'<span class="pill bad">დეკრეტში</span>':'<span class="pill n">გათავისუფლებული</span>'}</div></div>
  <div class="actions"><button class="btn" onclick="viewAsEmp('${e.id}')">👁 ინტერფეისის ნახვა</button>${e.status==='active'?`<button class="btn" onclick="empModal('${e.id}')">რედაქტირება</button><button class="btn" onclick="newAppModal('${e.id}')">განაცხადი</button><button class="btn danger" onclick="termModal('${e.id}')">გათავისუფლება</button>`:`<button class="btn" onclick="rehire('${e.id}')">აღდგენა</button>`}</div></div>
  <div class="grid c2">
    <div class="card"><h2>მონაცემები</h2><dl class="kv" style="margin-top:10px">
      <dt>პირადი ნომერი</dt><dd class="num">${(isAdmin()||e.id===S.emp.id)?esc(e.pid||''):'•••'}</dd><dt>დაბადება</dt><dd class="num">${fmt(e.birthDate)}</dd><dt>ტელეფონი</dt><dd class="num">${esc(e.phone||'')}</dd><dt>ელ.ფოსტა</dt><dd>${esc(e.email||'')}</dd>
      <dt>ხელმძღვანელი</dt><dd>${esc(empName(empOf(e.managerId)))}</dd><dt>განაკვეთი</dt><dd>${e.workRate} სთ/კვირა</dd><dt>ხელფასი (gross)</dt><dd class="num">${(isAdmin()||e.id===S.emp.id)?(empSalary(e)?money(empSalary(e)):'—'):'•••'}</dd><dt>ანგარიში</dt><dd class="num">${(isAdmin()||e.id===S.emp.id)?esc(e.iban||''):'•••'}</dd>
      <dt>ხელშეკრულება</dt><dd>${e.contractType==='fixed'?'ვადიანი':'უვადო'} · ${fmt(e.hireDate)}${e.contractEnd?' – '+fmt(e.contractEnd):''}</dd><dt>გამოსაცდელი</dt><dd>${e.probationEnd?fmt(e.probationEnd)+(e.probationEnd>=todayISO()?' <span class="pill warn">მიმდინარე</span>':''):'—'}</dd>
      <dt>ატრიბუტები</dt><dd>${(e.attrs||[]).map(a=>`<span class="pill n">${ATTRS[a]||a}</span>`).join(' ')||'—'}</dd>
      <dt>სისტემის მომხმარებელი</dt><dd>${u?`${esc(u.username)} · ${{admin:'ადმინი',manager:'ხელმძღვანელი',employee:'თანამშრომელი'}[u.role]}`:'<span class="muted">არ აქვს</span>'}</dd>
      ${e.status==='terminated'?`<dt>გათავისუფლება</dt><dd>${fmt(e.terminatedAt)} · ${esc(e.termReason||'')}<br><span class="small muted">${esc(e.termNote||'')}</span></dd>`:''}
    </dl></div>
    <div class="card"><h2>ლიმიტები ${todayISO().slice(0,4)}</h2>${table(['ტიპი','#სულ','#გამოყ.','#დარჩა'],Object.entries({paid:'ხელფასიანი',unpaid:'უხელფასო',admin:'ადმინისტრაციული',alt:'ალტ. დასვენება'}).map(([k,l])=>`<tr><td>${l}</td><td class="r num">${L[k].total}</td><td class="r num">${L[k].used}</td><td class="r num"><strong>${L[k].left}</strong></td></tr>`))}
    <div class="help">ბიულეტენი წელს: ${L.sick.used} დღე${L.sick.used>40?' <span class="pill bad">40 დღეზე მეტი</span>':''}</div></div>
  </div>
  <div class="card" style="margin-top:14px"><h2>განაცხადები (${apps.length})</h2><div class="list" style="margin-top:10px">${apps.slice(0,10).map(appItem).join('')||'<div class="empty">არ არის</div>'}</div></div>
  <div class="card" style="margin-top:14px"><h2>ისტორია</h2>${table(['როდის','ვინ','მოქმედება','დეტალი'],hist.map(h=>`<tr><td class="num small">${(fmt(tbDay(h.at))+' · '+hhmm(h.at))}</td><td>${esc(h.byName)}</td><td>${esc(h.action)}</td><td>${esc(h.detail)}</td></tr>`))}</div>`;
}
const ATTRS={student:'სტუდენტი',pregnant:'ორსული',minor:'არასრულწლოვანი',intern:'სტაჟიორი',harmful:'მავნე პირობები (+10 დღე)',disability:'განსაკუთრებული საჭიროება'};
function empModal(id){
  const e=id?empOf(id):{firstName:'',lastName:'',pid:'',phone:'',email:'',unitId:'',positionId:'',managerId:'',hireDate:todayISO(),contractType:'open',contractEnd:'',workRate:40,salary:'',iban:'',attrs:[],birthDate:'',probation:true};
  const s=settings();
  openModal(`<h2>${id?'რედაქტირება':'ახალი თანამშრომელი'}</h2><div class="form">
    ${field('სახელი',inp('f1',e.firstName,'text','required'))}${field('გვარი',inp('f2',e.lastName,'text','required'))}${field('პირადი ნომერი',inp('f3',e.pid,'text','required'))}${field('დაბადების თარიღი',inp('f4',e.birthDate,'date'))}
    ${field('ტელეფონი',inp('f5',e.phone))}${field('ელ.ფოსტა',inp('f6',e.email,'email'))}
    ${field('სტრუქტურული ერთეული',sel('f7',col.units.map(u=>[u.id,u.name]),e.unitId))}${field('შტატი',sel('f8',col.positions.map(p=>[p.id,p.name+' ('+unitName(p.unitId)+')']),e.positionId))}
    ${field('ხელმძღვანელი',sel('f9',[['','—'],...activeEmps().filter(x=>x.id!==id).map(x=>[x.id,empName(x)])],e.managerId))}${field('განაკვეთი (სთ/კვირა)',sel('f10',[[40,'სრული — 40'],[37.5,'სრული — 37.5'],[20,'ნახევარი — 20'],[10,'ნახევარი — 10']],e.workRate))}
    ${field('ხელშეკრულების თარიღი',inp('f11',e.hireDate,'date','required'))}${field('ხელშეკრულების ტიპი',sel('f12',[['open','უვადო'],['fixed','ვადიანი']],e.contractType,'onchange="document.getElementById(\'f13\').disabled=this.value!==\'fixed\'"'))}
    ${field('ვადა (ვადიანისთვის)',inp('f13',e.contractEnd,'date',e.contractType!=='fixed'?'disabled':''))}${field('ხელფასი gross (₾/თვე)',inp('f14',e.salary,'number','step="0.01"'))}
    ${field('ანგარიშის ნომერი (IBAN)',inp('f15',e.iban),'full')}
    ${!id?field('გამოსაცდელი ვადა',`<label class="row" style="font-weight:400"><input type="checkbox" id="f16" style="width:auto" checked> ${s.probationMonths} თვე (კოდექსი: მაქს. 6, ერთხელ)</label>`,'full'):''}
    ${field('ატრიბუტები',`<div class="chip-row">${Object.entries(ATTRS).map(([k,l])=>`<label class="row small" style="font-weight:400;gap:4px"><input type="checkbox" class="attr" value="${k}" style="width:auto" ${(e.attrs||[]).includes(k)?'checked':''}>${l}</label>`).join('')}</div>`,'full')}
    ${!id?`<div class="full"><h3 style="margin:6px 0">სისტემის მომხმარებელი</h3></div>${field('მომხმარებლის სახელი',inp('u1',''))}${field('როლი',sel('u2',(isAdmin()?[['employee','თანამშრომელი'],['manager','ხელმძღვანელი'],['admin','ადმინისტრატორი']]:[['employee','თანამშრომელი']]),'employee'))}<div class="help full">დროებითი პაროლი შენახვის შემდეგ გამოჩნდება. პირველ შესვლაზე თანამშრომელი საკუთარ პაროლს აირჩევს.</div>`:''}
  </div><div class="row" style="margin-top:14px"><button class="btn primary" onclick="saveEmp('${id||''}')">შენახვა</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`);
}
function showInitialPassword(login,password){
  openModal('<h2>დროებითი პაროლი</h2><p>'+esc(login)+'</p><p><code>'+esc(password)+'</code></p><p class="small">პირველ შესვლაზე თანამშრომელი საკუთარ პაროლს აირჩევს.</p>');
}
async function saveEmp(id){
  const login=!id?val('u1').trim():'',accountRole=isAdmin()?val('u2'):'employee';
  if(login&&col.users.some(u=>String(u.username).toLowerCase()===login.toLowerCase())){toast('მომხმარებლის სახელი დაკავებულია');return}
  const temporary=login?HRLocalCredentials.temporary():null;
  const old=id?empOf(id):{};const attrs=[...document.querySelectorAll('.attr:checked')].map(x=>x.value);
  const e={...old,firstName:val('f1').trim(),lastName:val('f2').trim(),pid:val('f3').trim(),birthDate:val('f4'),phone:val('f5').trim(),email:val('f6').trim(),unitId:val('f7'),positionId:val('f8'),managerId:val('f9')||null,workRate:+val('f10'),hireDate:val('f11'),contractType:val('f12'),contractEnd:val('f12')==='fixed'?val('f13'):'',salary:+val('f14')||0,iban:val('f15').trim(),attrs,status:old.status||'active'};
  const miss=[[!e.firstName,'სახელი'],[!e.lastName,'გვარი'],[!/^\d{11}$/.test(e.pid),'პირადი ნომერი (11 ციფრი)'],[!e.unitId,'ობიექტი'],[!e.positionId,'თანამდებობა'],[!e.hireDate,'დანიშვნის თარიღი']].filter(x=>x[0]).map(x=>x[1]);if(miss.length){toast('შეავსე: '+miss.join(', '));return}
  if(e.pid&&!/^\d{11}$/.test(e.pid)){toast('პირადი ნომერი 11 ციფრია');return}
  if(!(e.salary>=0)){toast('ხელფასი არ შეიძლება იყოს უარყოფითი');return}
  if(!(e.workRate>=0&&e.workRate<=168)){toast('სამუშაო განაკვეთი უნდა იყოს 0–168 სთ');return}
  if(e.contractType==='fixed'&&!e.contractEnd){toast('ვადიან ხელშეკრულებას ვადა სჭირდება');return}
  if(!id){e.probationEnd=val('f16')?addMonths(e.hireDate,settings().probationMonths):null;const un=val('u1').trim();if(un){if(col.users.find(u=>u.username.toLowerCase()===un.toLowerCase())){toast('ასეთი მომხმარებელი უკვე არსებობს');return}}}
  const eid=id||uid();await dbSet('employees',eid,e);
  if(login)await dbSet('users',uid(),{username:login,password:temporary,role:accountRole,employeeId:eid,mustChangePassword:true});
  await audit(id?'emp.update':'emp.hire',`${e.firstName} ${e.lastName}`);closeModal();toast('შენახულია');if(!id)go('employee',eid);if(login)showInitialPassword(login,temporary);
}
function termModal(id){
  const e=empOf(id);
  openModal(`<h2>გათავისუფლება — ${esc(empName(e))}</h2><div class="form">
    ${field('საფუძველი (შრომის კოდექსი, მ. 47)',sel('t1',TERM_REASONS.map(r=>[r,r]),TERM_REASONS[0]),'full')}
    ${field('გაფრთხილება და კომპენსაცია',sel('t2',[['30_1','30 კალენდარული დღით ადრე + მინ. 1 თვის ანაზღაურება'],['3_2','3 კალენდარული დღით ადრე + მინ. 2 თვის ანაზღაურება'],['none','არ ვრცელდება (საკუთარი განცხადება, ვადის გასვლა, შეთანხმება)']],'30_1','onchange="termCalc()"'),'full')}
    ${field('გაფრთხილების თარიღი',inp('t3',todayISO(),'date','onchange="termCalc()"'))}${field('ბოლო სამუშაო დღე',inp('t4',addDays(todayISO(),30),'date'))}
    ${field('კომენტარი','<textarea id="t5"></textarea>','full')}<div class="full" id="term-calc"></div>
  </div><div class="row" style="margin-top:14px"><button class="btn danger" onclick="doTerm('${id}')">გათავისუფლება</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`);termCalc();
}
function termCalc(){const o=val('t2'),d=val('t3');const box=document.getElementById('term-calc');if(!box)return;if(o==='none'){box.innerHTML='';return}const days=o==='30_1'?30:3,months=o==='30_1'?1:2;const last=addDays(d,days);const t4=document.getElementById('t4');if(t4)t4.value=last;box.innerHTML=`<div class="alert info">ბოლო სამუშაო დღე არანაკლებ <strong>${fmt(last)}</strong>. კომპენსაცია არანაკლებ <strong>${months} თვის</strong> ანაზღაურება.</div>`}
async function doTerm(id){const e=empOf(id);const L=limits(e);const o=val('t2');const comp=o==='30_1'?1:o==='3_2'?2:0;
  await dbSet('employees',id,{...e,status:'terminated',terminatedAt:val('t4'),termReason:val('t1'),termNote:`${val('t5')} · გაფრთხილება ${fmt(val('t3'))} · კომპენსაცია ${comp} თვე · გამოუყენებელი შვებულება ${L.paid.left} დღე`});
  const u=col.users.find(x=>x.employeeId===id);if(u)await dbSet('users',u.id,{...u,active:false});
  await audit('emp.terminate',`${empName(e)}: ${val('t1')}`);closeModal();toast('გათავისუფლებულია');go('employee',id)}
async function rehire(id){const e=empOf(id);await dbSet('employees',id,{...e,status:'active',terminatedAt:null,termReason:'',termNote:'',hireDate:todayISO()});await audit('emp.rehire',empName(e));toast('აღდგენილია')}
function teamView(){const td=todayISO();const m=S.month;const f=S.teamF||{};
  let t=myTeam();if(f.unit)t=t.filter(e=>e.unitId===f.unit);if(f.emp)t=t.filter(e=>e.id===f.emp);
  const units=[...new Set(myTeam().map(e=>e.unitId))].map(id=>byId('units',id)).filter(Boolean);
  const typeKeys=Object.keys(APP_TYPES);const tf=f.type||'';
  const rows=t.map(e=>{const a=attDay(e.id,td);const L=limits(e);const r=tsRow(e,m);const apps=col.applications.filter(x=>x.employeeId===e.id&&x.from.startsWith(m.slice(0,4))&&(!tf||x.type===tf));const cnt={};apps.forEach(x=>cnt[x.type]=(cnt[x.type]||0)+1);const p=apps.filter(x=>x.status==='pending').length;
    return `<tr class="click" onclick="${isAdmin()?`go('employee','${e.id}')`:`S.teamF={...S.teamF,emp:'${e.id}'};render()`}"><td><strong>${esc(empName(e))}</strong><div class="small muted">${esc(posName(e.positionId))}</div></td><td>${esc(unitName(e.unitId))}</td><td>${a?(a.out?`${hhmm(a.in)}–${hhmm(a.out)}`:`<span class="pill ok">სამსახურშია ${hhmm(a.in)}</span>`):'<span class="pill n">—</span>'}</td><td class="r num">${r.worked}/${r.sched}</td><td class="r num">${L.paid.used} / ${L.paid.left}</td><td class="r num">${L.sick.used}</td><td class="small">${Object.entries(cnt).map(([k,n])=>`${APP_TYPES[k].l.split(' ')[0]} ${n}`).join(', ')||'—'}</td><td>${p?`<span class="pill warn">${p}</span>`:''}</td></tr>`});
  const sel1=f.emp?col.applications.filter(x=>x.employeeId===f.emp&&(!tf||x.type===tf)).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)):[];
  return `<div class="page-head"><h1>ჩემი გუნდი <span class="muted">${t.length}</span></h1><div class="actions"><button class="btn" onclick="exportCsv('team')">Excel ექსპორტი</button><button class="btn" onclick="shareText()">გაზიარება</button></div></div>
  <div class="row" style="margin-bottom:12px">${sel('tf_u',[['','ყველა ობიექტი'],...units.map(u=>[u.id,u.name])],f.unit,'onchange="S.teamF={...S.teamF,unit:this.value};render()" style="max-width:240px"')}${sel('tf_e',[['','ყველა თანამშრომელი'],...myTeam().map(e=>[e.id,empName(e)])],f.emp,'onchange="S.teamF={...S.teamF,emp:this.value};render()" style="max-width:240px"')}${sel('tf_t',[['','ყველა ტიპი'],...typeKeys.map(k=>[k,APP_TYPES[k].l])],tf,'onchange="S.teamF={...S.teamF,type:this.value};render()" style="max-width:240px"')}<input type="month" value="${m}" onchange="S.month=this.value;render()" style="width:auto"></div>
  ${table(['თანამშრომელი','ობიექტი','დღეს','#ნამუშ./გეგმა სთ','#შვებ. გამოყ./დარჩა','#ბიულ.','განაცხადები წელს','#მოლოდ.'],rows)}
  ${f.emp?`<div class="card" style="margin-top:14px"><h2>${esc(empName(empOf(f.emp)))} — განაცხადები</h2><div class="list" style="margin-top:10px">${sel1.map(appItem).join('')||'<div class="empty">არ არის</div>'}</div></div>`:''}`}
async function shareText(){const tbl=document.querySelector('.main table');if(!tbl)return;const txt=[...tbl.querySelectorAll('tr')].map(tr=>[...tr.children].map(td=>td.innerText.replace(/\n/g,' ')).join(' | ')).join('\n');try{await navigator.clipboard.writeText(txt);toast('ცხრილი დაკოპირდა, ჩასვი მესიჯში')}catch(e){toast('კოპირება ვერ მოხერხდა')}}

/* ===================== STRUCTURE ===================== */
function structureView(){
  const t=S.tab.str||'units';
  return `<div class="page-head"><h1>სტრუქტურა და შტატები</h1><div class="actions">${t==='units'?'<button class="btn primary" onclick="unitModal()">+ ერთეული</button>':'<button class="btn primary" onclick="posModal()">+ შტატი</button>'}</div></div>
  <div class="tabs">${[['units','ერთეულები / ფილიალები'],['positions','შტატები']].map(x=>`<button class="${t===x[0]?'active':''}" onclick="S.tab.str='${x[0]}';render()">${x[1]}</button>`).join('')}</div>
  ${t==='units'?table(['კოდი','დასახელება','ტიპი','~დეპარტამენტი','#თანამშრომელი','GPS','რადიუსი'],col.units.slice().sort((a,b)=>{const pa=a.type==='org'?'':unitName(a.parentId)+(a.type==='dept'?'0':'1'),pb=b.type==='org'?'':unitName(b.parentId)+(b.type==='dept'?'0':'1');return pa.localeCompare(pb)||(a.code||'').localeCompare(b.code||'')||a.name.localeCompare(b.name)}).map(u=>`<tr class="click" onclick="unitModal('${u.id}')"><td class="num">${esc(u.code||'')}</td><td><strong>${u.type==='branch'||u.type==='wh'?'&nbsp;&nbsp;↳ ':''}${esc(u.name)}</strong></td><td>${{org:'ორგანიზაცია',dept:'დეპარტამენტი',branch:'ფილიალი',wh:'საწყობი'}[u.type]||u.type}</td><td>${u.parentId&&u.parentId!=='u_org'?esc(unitName(u.parentId)):'—'}</td><td>${{org:'ორგანიზაცია',dept:'დეპარტამენტი',branch:'ფილიალი',wh:'საწყობი'}[u.type]||u.type}</td><td class="r num">${activeEmps().filter(e=>e.unitId===u.id).length}</td><td class="num small">${u.lat?u.lat.toFixed(4)+', '+u.lng.toFixed(4):'<span class="muted">—</span>'}</td><td class="r num">${u.radius||''}</td></tr>`))
  :table(['შტატი','ერთეული','#რაოდ.','#დანიშნ.','#ვაკანსია','#ხელფასი'],col.positions.map(p=>{const n=activeEmps().filter(e=>e.positionId===p.id).length;return `<tr class="click" onclick="posModal('${p.id}')"><td><strong>${esc(p.name)}</strong></td><td>${esc(unitName(p.unitId))}</td><td class="r num">${p.count}</td><td class="r num">${n}</td><td class="r num">${p.count-n>0?`<span class="pill warn">${p.count-n}</span>`:p.count-n<0?`<span class="pill bad">${p.count-n}</span>`:'0'}</td><td class="r num">${p.salary?money(p.salary):''}</td></tr>`}))}`;
}
function unitModal(id,keepLogo){const u=id?byId('units',id):{name:'',code:'',type:'branch',lat:'',lng:'',radius:200,address:''};if(!keepLogo)S._uLogo=u.logo||'';
  openModal(`<h2>${id?'ერთეული':'ახალი ერთეული'}</h2><div class="form">${field('კოდი',inp('n1',u.code))}${field('ტიპი',sel('n2',[['branch','ფილიალი'],['dept','დეპარტამენტი'],['wh','საწყობი'],['org','ორგანიზაცია']],u.type))}${field('დასახელება',inp('n3',u.name),'full')}${field('მშობელი ერთეული (დეპარტამენტი)',sel('n8',[['','— არცერთი'],...col.units.filter(x=>x.id!==id&&x.type!=='branch').map(x=>[x.id,x.name])],u.parentId||''),'full')}${field('მისამართი',inp('n4',u.address),'full')}${field('ხელფასი (₾, ობიექტის სტანდარტი)',inp('n9',u.salary,'number','step="0.01"'),'full')}${field('განედი (lat)',inp('n5',u.lat,'number','step="any"'))}${field('გრძედი (lng)',inp('n6',u.lng,'number','step="any"'))}${field('რადიუსი (მ)',inp('n7',u.radius,'number'))}${field('ლოგო / ფოტო (ჩატისთვის)',chatUnitLogoField(id||''),'full')}</div><div class="row" style="margin-top:14px"><button class="btn primary" onclick="saveUnit('${id||''}')">შენახვა</button>${id?`<button class="btn danger" onclick="delUnit('${id}')">წაშლა</button>`:''}<button class="btn" onclick="closeModal()">გაუქმება</button></div>`)}
async function saveUnit(id){const u={name:val('n3').trim(),code:val('n1').trim(),type:val('n2'),address:val('n4'),lat:+val('n5')||null,lng:+val('n6')||null,radius:+val('n7')||200,parentId:val('n8')||null,salary:+val('n9')||null,logo:(S._uLogo||'')||null};if(!u.name){toast('დასახელება');return}if(u.salary!=null&&u.salary<0){toast('ხელფასი არ შეიძლება იყოს უარყოფითი');return}await dbSet('units',id||uid(),u);S._uLogo='';closeModal();toast('შენახულია')}
async function delUnit(id){if(activeEmps().some(e=>e.unitId===id)){toast('ერთეულში თანამშრომლები არიან');return}await dbDel('units',id);closeModal()}
function posModal(id){const p=id?byId('positions',id):{name:'',unitId:'',count:1,salary:''};
  openModal(`<h2>${id?'შტატი':'ახალი შტატი'}</h2><div class="form">${field('დასახელება',inp('p1',p.name),'full')}${field('ერთეული',sel('p2',col.units.map(u=>[u.id,u.name]),p.unitId))}${field('რაოდენობა',inp('p3',p.count,'number'))}${field('საშტატო ხელფასი (₾)',inp('p4',p.salary,'number'))}</div><div class="row" style="margin-top:14px"><button class="btn primary" onclick="savePos('${id||''}')">შენახვა</button>${id?`<button class="btn danger" onclick="dbDel('positions','${id}').then(closeModal)">წაშლა</button>`:''}<button class="btn" onclick="closeModal()">გაუქმება</button></div>`)}
async function savePos(id){const p={name:val('p1').trim(),unitId:val('p2'),count:Math.max(1,+val('p3')||1),salary:+val('p4')||0};if(!p.name){toast('დასახელება');return}if(!(p.salary>=0)){toast('ხელფასი არ შეიძლება იყოს უარყოფითი');return}await dbSet('positions',id||uid(),p);closeModal();toast('შენახულია')}

/* ===================== SCHEDULES ===================== */
function weekStart(d){const x=new Date(d+'T00:00:00');const k=(x.getDay()+6)%7;x.setDate(x.getDate()-k);return iso(x)}
function schedulesView(){
  const ws=S.week||weekStart(todayISO());const days=[0,1,2,3,4,5,6].map(i=>addDays(ws,i));
  const unitId=S.schedUnit||S.emp.unitId||(col.units.find(u=>u.type==='branch')||{}).id;
  const emps=activeEmps().filter(e=>e.unitId===unitId).sort((a,b)=>(a.id===S.emp.id?-1:b.id===S.emp.id?1:0)||empName(a).localeCompare(empName(b)));
  const sch=col.schedules;const s=settings();
  const cell=(e,d)=>{const sh=shiftAt(e.id,d);const leave=col.applications.find(a=>a.employeeId===e.id&&a.status==='approved'&&!APP_TYPES[a.type].hours&&a.from<=d&&a.to>=d);
    if(leave)return `<span class="pill info small">${APP_TYPES[leave.type].l.split(' ')[0]}</span>`;
    if(!isMgr()||!subordinateOf(e)&&!isAdmin())return sh?`<span class="small">${byId('schedules',sh.scheduleId).name}</span>`:'<span class="muted">—</span>';
    return sel('sh_'+e.id+'_'+d,[['','—'],...sch.map(x=>[x.id,x.name])],sh?sh.scheduleId:'',`onchange="setShift('${e.id}','${d}',this.value)"`)};
  const hours=e=>days.reduce((n,d)=>{const sh=shiftAt(e.id,d);return n+(sh?(byId('schedules',sh.scheduleId)||{}).hours||0:0)},0);
  return `<div class="page-head"><h1>გრაფიკები</h1><div class="actions">${isMgr()?`<button class="btn" onclick="S.tab.sch=S.tab.sch==='types'?'':'types';render()">${S.tab.sch==='types'?'კვირის გრაფიკი':'ცვლების ტიპები'}</button>`:''}${isMgr()&&S.tab.sch!=='types'?`<button class="btn" onclick="copyWeek('${ws}')">წინა კვირის კოპირება</button><button class="btn" onclick="repeatModal('${ws}')">ამ კვირის გამეორება →</button>`:''}</div></div>
  ${S.tab.sch==='types'?schedTypes():`
  <div class="row" style="margin-bottom:12px"><button class="btn sm" onclick="S.week='${addDays(ws,-7)}';render()">‹</button><strong>${fmt(ws)} – ${fmt(addDays(ws,6))}</strong><button class="btn sm" onclick="S.week='${addDays(ws,7)}';render()">›</button>
  ${isMgr()?sel('su',col.units.filter(u=>u.type!=='org'||u.id===unitId).sort((a,b)=>(a.type==='org'?0:a.type==='branch'?1:2)-(b.type==='org'?0:b.type==='branch'?1:2)||(a.name||'').localeCompare(b.name||'','ka')).map(u=>[u.id,unitName(u.id)]),unitId,'onchange="S.schedUnit=this.value;render()" style="max-width:280px"'):''}</div>${coverageCard(unitId,days)}
  <div class="table-wrap"><table class="roster stack"><thead><tr><th>თანამშრომელი</th>${days.map(d=>`<th class="${isWorkDay(d)?'':'muted'}">${DOWS[dow(d)]} ${d.slice(8)}${isHoliday(d)?' ★':''}</th>`).join('')}<th class="r">სთ/კვ</th></tr></thead><tbody>
  ${emps.map(e=>{const h=hours(e);return `<tr><td data-label="თანამშრომელი"><strong>${esc(empName(e))}</strong><div class="small muted">${e.workRate} სთ</div></td>${days.map(d=>`<td data-label="${DOWS[dow(d)]} ${fmt(d).slice(0,5)}">${cell(e,d)}</td>`).join('')}<td data-label="სთ/კვირა" class="r num ${h>e.workRate?'over':''}">${h}</td></tr>`}).join('')||`<tr><td colspan="9" class="empty">თანამშრომლები არ არიან</td></tr>`}</tbody></table></div>
  <div class="help">★ უქმე დღე. წითელი ჯამი = კვირის ნორმაზე მეტი (კოდექსი: მაქს. ${s.workWeek} სთ). შვებულების დღეები ავტომატურად ჩანს.</div>`}`;
}
async function setShift(empId,d,schedId){if(schedId){const e=byId('employees',empId);if(e){if(e.hireDate&&d<e.hireDate){toast('ცვლა დასაქმებამდეა ('+fmt(e.hireDate)+'-მდე)');return}if(e.status==='terminated'&&e.terminatedAt&&d>e.terminatedAt){toast('ცვლა გათავისუფლების შემდეგაა ('+fmt(e.terminatedAt)+')');return}}}const ex=shiftAt(empId,d);if(!schedId){if(ex)await dbDel('shifts',ex.id);return}await dbSet('shifts',ex?ex.id:uid(),{...ex,employeeId:empId,date:d,scheduleId:schedId})}
function repeatModal(ws){openModal(`<h2>კვირის გამეორება</h2><p class="small muted">${fmt(ws)} – ${fmt(addDays(ws,6))} კვირის გრაფიკი დაკოპირდება შემდეგ კვირებზე (არსებული ცვლები არ გადაიწერება).</p>${field('რამდენ კვირაზე',sel('rw',[[1,'1 კვირა'],[2,'2 კვირა'],[4,'4 კვირა'],[8,'8 კვირა'],[12,'12 კვირა']],4))}<div class="row" style="margin-top:12px"><button class="btn primary" onclick="repeatWeeks('${ws}',+val('rw'))">გამეორება</button><button class="btn" onclick="closeModal()">გაუქმება</button></div>`)}
async function repeatWeeks(ws,n){closeModal();const unitId=S.schedUnit||S.emp.unitId;const emps=activeEmps().filter(e=>e.unitId===unitId);let c=0;toast('ვაკოპირებ…');
  for(let w=1;w<=n;w++)for(const e of emps)for(let i=0;i<7;i++){const src=col.shifts.find(x=>x.employeeId===e.id&&x.date===addDays(ws,i));if(!src)continue;const d=addDays(ws,w*7+i);if(shiftAt(e.id,d))continue;await dbSet('shifts',uid(),{employeeId:e.id,date:d,scheduleId:src.scheduleId});c++}
  await audit('schedule.repeat',`${unitName(unitId)} ${fmt(ws)} × ${n} კვირა`);toast(c+' ცვლა დაემატა')}
async function copyWeek(ws){const prev=addDays(ws,-7);const unitId=S.schedUnit||S.emp.unitId;const emps=activeEmps().filter(e=>e.unitId===unitId);let n=0;for(const e of emps)for(let i=0;i<7;i++){const src=col.shifts.find(x=>x.employeeId===e.id&&x.date===addDays(prev,i));const d=addDays(ws,i);const ex=shiftAt(e.id,d);if(src&&!ex){await dbSet('shifts',uid(),{employeeId:e.id,date:d,scheduleId:src.scheduleId});n++}}toast(n+' ცვლა დაკოპირდა')}
function schedTypes(){return `${table(['დასახელება','დასაწყისი','დასასრული','შესვენება','#საათი'],col.schedules.map(s=>`<tr class="click" onclick="schedModal('${s.id}')"><td><strong>${esc(s.name)}</strong></td><td class="num">${s.start}</td><td class="num">${s.end}</td><td class="num">${s.breakMin||0} წთ</td><td class="r num">${s.hours}</td></tr>`))}<button class="btn primary" style="margin-top:12px" onclick="schedModal()">+ ცვლის ტიპი</button>`}
function schedModal(id){const s=id?byId('schedules',id):{name:'',start:'09:00',end:'18:00',breakMin:60};
  openModal(`<h2>ცვლის ტიპი</h2><div class="form">${field('დასახელება',inp('s1',s.name),'full')}${field('დასაწყისი',inp('s2',s.start,'time'))}${field('დასასრული',inp('s3',s.end,'time'))}${field('შესვენების ხანგრძლივობა (წთ)',inp('s4',s.breakMin,'number'))}${field('შესვენების დასაწყისი',inp('s5',HRWorktime.scheduleBreak(scheduleWithBreak(id)||s),'time'))}</div><div class="row" style="margin-top:14px"><button class="btn primary" onclick="saveSched('${id||''}')">შენახვა</button>${id?`<button class="btn danger" onclick="dbDel('schedules','${id}').then(closeModal)">წაშლა</button>`:''}<button class="btn" onclick="closeModal()">გაუქმება</button></div>`)}
async function saveSched(id){const st=val('s2'),en=val('s3');let mins=(new Date('1970-01-01T'+en+':00')-new Date('1970-01-01T'+st+':00'))/60000;if(mins<=0)mins+=1440;const duration=Number(val('s4')||0),pause=val('s5')||'';
  if(!st||!en||!Number.isFinite(duration)||duration<0||duration>mins){toast('შეამოწმე ცვლისა და შესვენების დრო');return;}
  const offset=(HRWorktime.minutes(pause)-HRWorktime.minutes(st)+1440)%1440;
  if(pause&&(!duration||!Number.isFinite(offset)||offset+duration>mins)){toast('შესვენება ცვლის ფარგლებში უნდა იყოს');return;}
  const hours=Math.round((mins-duration)/60*100)/100;if(hours>12){toast('დღიური ცვლა 12 სთ-ზე მეტია — ეს შიდა ზღვარია; კოდექსი ცვლებს შორის 12 სთ დასვენებას ითვალისწინებს (მუხ. 24(4))');return}await dbSet('schedules',id||uid(),{...(id?byId('schedules',id):{}),name:val('s1').trim()||(st+'–'+en),start:st,end:en,breakMin:duration,breakStart:pause,hours});closeModal();toast('შენახულია')}

/* ===================== TIMESHEET ===================== */
function tsRow(e,m){
  const [y,mo]=m.split('-');const dim=new Date(+y,+mo,0).getDate();let sched=0,worked=0,leave=0,sick=0,unpaid=0,ot=0,late=0,missed=0;
  for(let i=1;i<=dim;i++){const d=m+'-'+pad(i);if(d>todayISO())continue;const sh=shiftAt(e.id,d);const sc=sh?byId('schedules',sh.scheduleId):null;
    const lv=col.applications.find(a=>a.employeeId===e.id&&a.status==='approved'&&!APP_TYPES[a.type].hours&&a.from<=d&&a.to>=d);
    if(lv){if(lv.type==='sick')sick++;else if(lv.type==='unpaid')unpaid++;else leave++;continue}
    if(sc)sched+=sc.hours;const att=col.attendance.find(a=>a.employeeId===e.id&&a.date===d);
    if(att&&att.in){const out=att.out?new Date(att.out):(d===todayISO()?new Date():null);if(out){const h=(out-new Date(att.in))/3600000-(sc?(sc.breakMin||0)/60:0);worked+=Math.max(0,Math.round(h*100)/100)}if(sc&&hhmm(att.in)>sc.start)late++}else if(sc)missed++}
  col.applications.filter(a=>a.employeeId===e.id&&a.status==='approved'&&a.type==='overtime'&&a.from.startsWith(m)).forEach(a=>ot+=a.hours);
  return {sched,worked:Math.round(worked*10)/10,leave,sick,unpaid,ot,late,missed};
}
function timesheetView(){
  const m=S.month;const emps=isMgr()?myTeam():[S.emp];const ts=col.settings.find(s=>s.id==='ts_'+m)||{};
  return `<div class="page-head"><h1>ტაბელი</h1><div class="actions"><input type="month" id="tsm" value="${m}" onchange="S.month=this.value;render()" style="width:auto">${isAdmin()?`<button class="btn" onclick="exportCsv('timesheet')">Excel ექსპორტი</button>${ts.approved?'<span class="pill ok">დამტკიცებული</span>':`<button class="btn primary" onclick="approveTs('${m}')">თვის დამტკიცება</button>`}`:''}</div></div>
  ${table(['თანამშრომელი','#გეგმა სთ','#ფაქტი სთ','#შვებ.','#ბიულ.','~#უხელფ.','#ზეგან. სთ','#დაგვ.','~#გაცდ.','#ხელფასი gross'],emps.map(e=>{const r=tsRow(e,m);const gross=(sheetOf(m)?.rows?.[e.id]||calcRow(e,m,null)).gross;return `<tr${isAdmin()?` class="click" onclick="go('employee','${e.id}')"`:''}><td><strong>${esc(empName(e))}</strong><div class="small muted">${esc(unitName(e.unitId))}</div>${timesheetConflictNote(r)}</td><td class="r num">${r.sched}</td><td class="r num ${r.worked<r.sched*0.9&&r.sched?'muted':''}">${r.worked}</td><td class="r num">${r.leave}</td><td class="r num">${r.sick}</td><td class="r num">${r.unpaid}</td><td class="r num">${r.ot}</td><td class="r num">${r.late?`<span class="pill warn">${r.late}</span>`:0}</td><td class="r num">${r.missed?`<span class="pill bad">${r.missed}</span>`:0}</td><td class="r num">${isAdmin()||e.id===S.emp.id?money(gross):'—'}</td></tr>`}))}
  <div class="help">ზეგანაკვეთური საათები მოიცავს ფულად და დასვენებით ანაზღაურებას. დარიცხული თანხა ინახება სახელფასო უწყისში. უწყისის შექმნამდე ნაჩვენებია წინასწარი გათვლა.</div>`;
}
async function approveTs(m){await dbSet('settings','ts_'+m,{approved:true,by:S.emp.id,at:new Date().toISOString()});await audit('timesheet.approve',m);toast('ტაბელი დამტკიცდა')}

/* ===================== DOCUMENTS ===================== */
function documentsView(){
  const docs=col.documents.filter(d=>isAdmin()||!d.unitId||d.unitId===S.emp.unitId).sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt));
  return `<div class="page-head"><h1>დოკუმენტები</h1>${isAdmin()?'<button class="btn primary" onclick="docModal()">+ დოკუმენტი</button>':''}</div>
  <div class="list">${docs.map(d=>{const ack=documentAck(d,S.emp.id);const total=activeEmps().filter(e=>!d.unitId||e.unitId===d.unitId).length;const n=documentReadCount(d);
    return `<div class="item"><div style="flex:1;min-width:0"><div class="row spread"><strong>${esc(d.title)}</strong><span class="pill n">${esc(d.category)}</span></div><div class="small muted">${fmt(iso(d.publishedAt))}${d.unitId?' · '+esc(unitName(d.unitId)):' · ყველასთვის'}${d.requiresAck?` · გაცნობა ${n}/${total}`:''}</div><div class="small" style="margin-top:6px;white-space:pre-wrap">${esc(d.body).slice(0,400)}${d.body.length>400?'…':''}</div>${d.link?`<a class="small" href="${esc(d.link)}" target="_blank" rel="noopener">ბმული</a>`:''}</div>
    <div class="actions">${d.requiresAck?(ack?`<span class="pill ok">გავეცანი ${fmt(iso(ack.at))}</span>`:`<button class="btn sm primary" onclick="ackDoc('${d.id}',${HRDocumentRevisions.revision(d)})">გავეცანი და ვეთანხმები</button>`):''}${isAdmin()?`<button class="btn sm" onclick="docModal('${d.id}')">რედ.</button>`:''}</div></div>`}).join('')||'<div class="card empty">დოკუმენტი არ არის</div>'}</div>`;
}
function docModal(id){const d=id?byId('documents',id):{title:'',category:'შინაგანაწესი',body:'',link:'',unitId:'',requiresAck:true};
  openModal(`<h2>დოკუმენტი</h2><div class="form">${field('სათაური',inp('d1',d.title),'full')}${field('კატეგორია',sel('d2',['შინაგანაწესი','პოლიტიკა','ინსტრუქცია','ხელშეკრულება','ბრძანება','სხვა'].map(x=>[x,x]),d.category))}${field('ვისთვის',sel('d3',[['','ყველა'],...col.units.map(u=>[u.id,u.name])],d.unitId))}${field('ტექსტი','<textarea id="d4" style="min-height:140px">'+esc(d.body??d.text??'')+'</textarea>','full')}${field('ბმული (ფაილი Drive-ში და ა.შ.)',inp('d5',d.link),'full')}<label class="row full" style="font-weight:400"><input type="checkbox" id="d6" style="width:auto" ${d.requiresAck?'checked':''}> გაცნობა-დადასტურება სავალდებულოა</label></div><div class="row" style="margin-top:14px"><button class="btn primary" onclick="saveDoc('${id||''}',${id?HRDocumentRevisions.revision(d):0})">გამოქვეყნება</button>${id?`<button class="btn danger" onclick="deleteDoc('${id}',${HRDocumentRevisions.revision(d)})">წაშლა</button>`:''}<button class="btn" onclick="closeModal()">გაუქმება</button></div>`)}
function documentAck(doc, employeeId) {
  return col.acks.find(a => a.employeeId === employeeId && HRDocumentRevisions.matches(a, doc));
}
function documentReadCount(doc) {
  return activeEmps().filter(e => (!doc.unitId || e.unitId === doc.unitId) && documentAck(doc,e.id)).length;
}
function documentActor(data, admin) {
  const user = data.users.find(u => u.id === S.me.id && u.employeeId === S.emp.id && u.active !== false);
  const employee = data.employees.find(e => e.id === user?.employeeId && ['active','decret'].includes(e.status));
  if (!employee || admin && user.role !== 'admin') throw Error('document-access');
  return employee;
}
function freezeDocumentReceipts(data, doc) {
  const rules = HRDocumentRevisions;
  data.acks = data.acks.map(a => !a.documentSnapshot && rules.matches(a,doc) ? rules.freezeLegacy(a,doc) : a);
}
async function saveDoc(id, shownRevision) {
  if (!isAdmin() || S._docSaving) return;
  const rules = HRDocumentRevisions, did = id || uid(), at = new Date().toISOString();
  const fields = {title:val('d1').trim(),category:val('d2'),unitId:val('d3') || '',body:val('d4'),link:val('d5').trim(),requiresAck:!!val('d6')};
  if (!fields.title) {toast('მიუთითე სათაური');return;}
  const expected = shownRevision ?? (id ? rules.revision(byId('documents',id)) : 0);
  S._docSaving = true;
  try {
    const result = await commitHRWorkspace(['documents','acks','notifications'], data => {
      documentActor(data,true);
      const old = data.documents.find(d => d.id === did);
      if (id ? !old || rules.revision(old) !== expected : old) throw Error('document-changed');
      const doc = {...old,...fields,id:did};
      if (old && (old.body ?? old.text ?? '') !== doc.body) delete doc.summary;
      if (old && rules.same(rules.content(old),rules.content(doc))) return {changed:false};
      doc.ackRevision = old ? rules.revision(old) + 1 : 1;
      doc.version = old ? rules.nextVersion(old) : '1.0';
      doc.publishedAt = at;
      if (old) freezeDocumentReceipts(data, old);
      data.documents = data.documents.filter(d => d.id !== did).concat(doc);
      if (doc.requiresAck) for (const e of data.employees.filter(e => e.status === 'active' && (!doc.unitId || e.unitId === doc.unitId))) {
        data.notifications.push({id:uid(), employeeId:e.id, text:(old ? 'დოკუმენტის ახალი ვერსია გასაცნობად: ' : 'ახალი დოკუმენტი გასაცნობად: ') + doc.title, type:'info', at, read:false});
      }
      return {changed:true,doc};
    }, () => isAdmin(), [['users',S.me.id],['employees',S.emp.id]]);
    if (!id && result.changed && !S._smsMute && !S._imp && typeof smsOnSave === 'function') {
      smsOnSave('documents',did,null,result.doc).catch(error => console.warn('sms',error));
    }
    closeModal();toast(result.changed ? 'გამოქვეყნდა' : 'ცვლილება არ არის');
  } catch (error) {
    toast(error.message === 'document-changed' ? 'დოკუმენტი შეიცვალა. გახსენი ახალი ვერსია და შეამოწმე ცვლილებები.' : 'დოკუმენტი ვერ გამოქვეყნდა. ცვლილებები ფორმაშია, სცადე ხელახლა.');
  } finally { S._docSaving = false; }
}
async function deleteDoc(id, shownRevision) {
  if (!isAdmin() || S._docSaving) return;
  S._docSaving = true;
  try {
    await commitHRWorkspace(['documents','acks'], data => {
      documentActor(data,true);
      const doc = data.documents.find(d => d.id === id);
      if (!doc || HRDocumentRevisions.revision(doc) !== shownRevision) throw Error('document-changed');
      freezeDocumentReceipts(data, doc);
      data.documents = data.documents.filter(d => d.id !== id);
    }, () => isAdmin(), [['users',S.me.id],['employees',S.emp.id]]);
    closeModal();toast('დოკუმენტი წაიშალა');
  } catch {toast('დოკუმენტი ვერ წაიშალა. გახსენი მიმდინარე ვერსია და სცადე ხელახლა.');}
  finally {S._docSaving = false;}
}
async function ackDoc(docId, shownRevision) {
  const rules = HRDocumentRevisions, shown = byId('documents',docId);
  if (!shown || !S.emp || !S.me) return;
  const revision = shownRevision ?? rules.revision(shown), at = new Date().toISOString();
  try {
    const added = await commitHRWorkspace(['acks','audit'], data => {
      const emp = documentActor(data,false), doc = data.documents.find(d => d.id === docId);
      if (!doc || !doc.requiresAck || doc.unitId && doc.unitId !== emp.unitId || rules.revision(doc) !== revision) throw Error('document-changed');
      if (data.acks.some(a => a.employeeId === emp.id && rules.matches(a,doc))) return false;
      data.acks.push({id:rules.receiptId(doc,emp.id),docId,employeeId:emp.id,at,ackRevision:revision,documentSnapshot:rules.snapshot(doc)});
      data.audit.push({id:uid(),at,by:emp.id,byName:empName(emp),action:'doc.ack',detail:empName(emp) + ': ' + doc.title + ' · ვერსია ' + rules.version(doc)});
      return true;
    }, () => S.me?.employeeId === S.emp?.id, [['documents',docId],['users',S.me.id],['employees',S.emp.id]]);
    if (added) toast('ამ ვერსიის გაცნობა დაფიქსირდა');
    return true;
  } catch (error) {
    toast(error.message === 'document-changed' ? 'დოკუმენტი შეიცვალა. გაეცანი მიმდინარე ვერსიას.' : 'გაცნობა ვერ დაფიქსირდა. გახსენი მიმდინარე ვერსია და სცადე ხელახლა.');
    return false;
  }
}

/* ===================== NOTIFICATIONS / PROFILE ===================== */
function notificationsView(){const all=col.notifications.filter(n=>n.employeeId===S.emp.id&&!n.dl&&(nSpaceOf(n)===((canManageSpace()&&S.workspace==='admin')?'manage':'personal'))).sort((a,b)=>b.at.localeCompare(a.at));const t=S.tab.notif||'unread';const list=all.filter(n=>t==='unread'?!n.read:n.read);const un=all.filter(n=>!n.read).length;
  return `<div class="page-head"><h1>შეტყობინებები</h1>${un?'<button class="btn" onclick="readAll()">ყველას წაკითხულად მონიშვნა</button>':''}</div><div class="tabs">${[['unread','წაუკითხავი'+(un?' ('+un+')':'')],['read','წაკითხული']].map(x=>`<button class="${t===x[0]?'active':''}" onclick="S.tab.notif='${x[0]}';render()">${x[1]}</button>`).join('')}</div><div class="list">${list.map(n=>`<div class="item ${n.read?'':'unread'}" onclick="openNotif('${n.id}')" style="cursor:pointer"><span class="pill ${n.type}">${{ok:'✓',bad:'✕',warn:'!',info:'i'}[n.type]||'i'}</span><div style="flex:1">${esc(n.text)}<div class="small muted num">${(fmt(tbDay(n.at))+' · '+hhmm(n.at))}</div>${n.swapId?swapInlineActions(n.swapId):''}</div></div>`).join('')||`<div class="card empty">${t==='unread'?'წაუკითხავი შეტყობინება არ არის':'წაკითხული შეტყობინება არ არის'}</div>`}</div>`}
async function openNotif(id){const n=byId('notifications',id);if(!n)return;if(!n.read){await dbSet('notifications',id,{...n,read:true})}if(n.swapId&&!(event&&event.target&&event.target.closest('button')))viewSwap(n.swapId)}
async function readAll(){for(const n of col.notifications.filter(n=>n.employeeId===S.emp.id&&!n.read&&(nSpaceOf(n)===((canManageSpace()&&S.workspace==='admin')?'manage':'personal'))))await dbSet('notifications',n.id,{...n,read:true});render()}
function profileView(){const e=S.emp;return `<div class="page-head"><h1>პროფილი</h1></div><div class="grid c2"><div class="card"><h2>${esc(empName(e))}</h2><dl class="kv" style="margin-top:10px"><dt>თანამდებობა</dt><dd>${esc(posName(e.positionId))}</dd><dt>ერთეული</dt><dd>${esc(unitName(e.unitId))}</dd><dt>ხელმძღვანელი</dt><dd>${esc(empName(empOf(e.managerId)))}</dd><dt>დანიშვნა</dt><dd class="num">${fmt(e.hireDate)}</dd><dt>განაკვეთი</dt><dd>${e.workRate} სთ/კვ</dd><dt>ტელეფონი</dt><dd class="num">${esc(e.phone||'')}</dd></dl></div>
  <div class="card"><h2>საკონტაქტო და პაროლი</h2><div class="form" style="margin-top:10px">${field('ტელეფონი',inp('pf1',e.phone))}${field('ელ.ფოსტა',inp('pf2',e.email,'email'))}${field('ახალი პაროლი',inp('pf3','','password'),'full')}</div><button class="btn primary" style="margin-top:12px" onclick="saveProfile()">შენახვა</button></div></div>`}
async function saveProfile(){const e={...S.emp,phone:val('pf1').trim(),email:val('pf2').trim()};await dbSet('employees',e.id,e);S.emp=e;const p=val('pf3');if(p){if(p.length<4){toast('პაროლი მინ. 4');return}const u={...byId('users',S.me.id),password:p};await dbSet('users',u.id,u);S.me={...byId('users',u.id)}}toast('შენახულია')}

/* ===================== REPORTS ===================== */
function reportsView(){
  const t=S.tab.rep||'att';const m=S.month;const td=todayISO();
  const tabs=[['att','დასწრება და დაგვიანება'],['limits','შვებულების ბალანსი'],['head','შტატი ფილიალებით'],['audit','აუდიტის ლოგი']];
  let body='';
  if(t==='att'){const rows=activeEmps().map(e=>({e,r:tsRow(e,m)})).sort((a,b)=>b.r.late+b.r.missed-a.r.late-a.r.missed);body=`<div class="row" style="margin-bottom:10px"><input type="month" value="${m}" onchange="S.month=this.value;render()" style="width:auto"></div>`+table(['თანამშრომელი','ფილიალი','#გეგმა','#ფაქტი','#დაგვიანება','#გაცდენა'],rows.map(({e,r})=>`<tr><td>${esc(empName(e))}</td><td>${esc(unitName(e.unitId))}</td><td class="r num">${r.sched}</td><td class="r num">${r.worked}</td><td class="r num">${r.late}</td><td class="r num">${r.missed}</td></tr>`))}
  if(t==='limits')body=table(['თანამშრომელი','დანიშვნა','#ხელფ. სულ','#გამოყ.','#დარჩა','#უხელფ. დარჩა','#ბიულ.'],activeEmps().map(e=>{const L=limits(e);return `<tr><td>${esc(empName(e))}</td><td class="num">${fmt(e.hireDate)}</td><td class="r num">${L.paid.total}</td><td class="r num">${L.paid.used}</td><td class="r num"><strong>${L.paid.left}</strong></td><td class="r num">${L.unpaid.left}</td><td class="r num">${L.sick.used}</td></tr>`}));
  if(t==='head')body=table(['ფილიალი','#შტატი','#დანიშნული','#ვაკანსია','#ხელფასის ფონდი'],col.units.filter(u=>u.type!=='org').map(u=>{const ps=col.positions.filter(p=>p.unitId===u.id);const cnt=ps.reduce((n,p)=>n+p.count,0);const emps=activeEmps().filter(e=>e.unitId===u.id);return `<tr><td>${esc(u.name)}</td><td class="r num">${cnt}</td><td class="r num">${emps.length}</td><td class="r num">${cnt-emps.length>0?`<span class="pill warn">${cnt-emps.length}</span>`:cnt-emps.length}</td><td class="r num">${money(emps.reduce((n,e)=>n+empSalary(e),0))}</td></tr>`}));
  if(t==='audit')body=table(['როდის','ვინ','მოქმედება','დეტალი'],col.audit.sort((a,b)=>b.at.localeCompare(a.at)).slice(0,100).map(h=>`<tr><td class="num small">${(fmt(tbDay(h.at))+' · '+hhmm(h.at))}</td><td>${esc(h.byName)}</td><td>${esc(h.action)}</td><td>${esc(h.detail)}</td></tr>`));
  return `<div class="page-head"><h1>რეპორტები</h1><button class="btn" onclick="exportCsv('report_${t}')">Excel ექსპორტი</button></div><div class="tabs">${tabs.map(x=>`<button class="${t===x[0]?'active':''}" onclick="S.tab.rep='${x[0]}';render()">${x[1]}</button>`).join('')}</div>${body}`;
}
async function exportCsv(what){
  if(!S.me||!S.emp)return;
  const main=document.querySelector('main.main, .main, main');
  const tables=main?[...main.querySelectorAll('table')].filter(t=>!t.parentElement?.closest('table,[hidden],[aria-hidden="true"]')):[];
  const bank=what==='payroll_bank';
  const payrollAmounts=what==='timesheet'||String(what).startsWith('payroll_');
  const sheets=[];
  for(const tbl of tables){
    const header=[...(tbl.tHead?.rows[0]?.cells||[])];
    const body=[...tbl.tBodies].flatMap(b=>[...b.rows]);
    const data=body.filter(tr=>!tr.hidden&&!tr.cells[0]?.classList.contains('empty'));
    if(!data.length)continue;
    const actions=new Set(header.map((th,i)=>{
      const title=th.textContent.trim();
      if(/^მოქმედებ(ა|ები)$/.test(title))return i;
      if(!title&&data.every(tr=>tr.cells[i]?.querySelector('button,input[type=checkbox]')))return i;
      return -1;
    }));
    const cellValue=cell=>{
      const control=cell.querySelector('select,input:not([type=button]):not([type=checkbox])');
      const raw=String(control?.selectedOptions?.[0]?.textContent??control?.value??cell.textContent??'').trim();
      if(!bank&&cell.tagName==='TD'&&cell.classList.contains('r')){
        const label=String(cell.dataset?.label||header[cell.cellIndex]?.textContent||'').trim();
        if(/^(?:პ\/ნ|პირადი ნომერი|შიდა კოდი|ტაბელის ნომერი|საიდენტიფიკაციო (?:კოდი|ნომერი)|ანგარიშის ნომერი|ტელეფონი|IBAN|ID)(?:\s|$|\()/i.test(label))return raw;
        if(payrollAmounts){
          const gel=/^([-−]?(?:0|[1-9]\d*|[1-9]\d{0,2}(?:[ \u00a0\u202f]\d{3})+))[,.](\d{2})[ \u00a0\u202f]+₾$/.exec(raw);
          if(gel){
            const amount=Number(gel[1].replace(/[ \u00a0\u202f]/g,'').replace('−','-')+'.'+gel[2]);
            if(Number.isFinite(amount))return amount;
          }
        }
        if(/^-?(?:0|[1-9]\d{0,8})(?:[.,]\d+)?$/.test(raw))return Number(raw.replace(',','.'));
      }
      return raw;
    };
    const rows=[...(tbl.tHead?.rows||[]),...data,...(tbl.tFoot?.rows||[])].map(tr=>[...tr.cells].filter((_,i)=>!actions.has(i)).map(cellValue));
    const name=tbl.caption?.textContent||tbl.closest('.card,section')?.querySelector('h2,h3')?.textContent||'მონაცემები';
    sheets.push({name,rows});
  }
  if(!sheets.length){toast('საექსპორტო ჩანაწერები არ არის');return;}
  const name=String(what).replace(/[^a-zA-Z0-9_-]/g,'_')+'_'+(S.month||todayISO());
  try{
    if(bank){
      const quote=value=>'"'+String(value).replace(/"/g,'""')+'"';
      const csv='\uFEFF'+sheets[0].rows.map(row=>row.map(quote).join(';')).join('\r\n');
      return await saveFile(name+'.csv',csv,'text/csv;charset=utf-8');
    }
    return dossierDownloadWorkbook(sheets,name+'.xlsx');
  }catch(error){toast('ფაილის ჩამოტვირთვა ვერ მოხერხდა');}
}

/* ===================== SETTINGS ===================== */
function settingsView(){const s=settings();
  return `<div class="page-head"><h1>პარამეტრები</h1></div>
  <div class="card"><h2>კომპანია და კანონის ნორმები</h2><div class="form" style="margin-top:10px">
    ${field('კომპანიის დასახელება',inp('c1',s.company),'full')}
    ${field('ხელფასიანი შვებულება (სამუშაო დღე/წელი)',inp('c2',s.paidDays,'number'))}${field('უხელფასო (კალენდარული დღე/წელი)',inp('c3',s.unpaidDays,'number'))}
    ${field('ადმინისტრაციული (დღე/წელი)',inp('c4',s.adminDays,'number'))}${field('ალტ. დასვენების მაქს. (დღე/წელი)',inp('c5',s.altDays,'number'))}
    ${field('სამუშაო კვირა (სთ)',inp('c6',s.workWeek,'number'))}${field('ზეგანაკვეთურის კოეფიციენტი',inp('c7',s.overtimeRate,'number','step="0.05"'))}
    ${field('გამოსაცდელი ვადა (თვე, მაქს. 6)',inp('c8',s.probationMonths,'number','max="6"'))}${field('დადასტურებულის შეცვლა მენეჯერს შეუძლია (სთ, 0 = უვადოდ)',inp('c10',s.editWindowHours??5,'number','min="0"'))}
    ${field('უქმე დღეები (MM-DD, მძიმით)','<textarea id="c9">'+esc(s.holidays.join(', '))+'</textarea>','full')}
  </div><div class="help">კოდექსის მინიმუმები: 24 სამუშაო დღე, 15 კალენდარული, 40 სთ, გამოსაცდელი ≤ 6 თვე. ამაზე ნაკლები არ შეინახება.</div>
  <button class="btn primary" style="margin-top:12px" onclick="saveSettings()">შენახვა</button></div>
  <div class="card"><h2>მომხმარებლები</h2>${table(['მომხმარებელი','თანამშრომელი','როლი','პაროლის შეცვლა'],col.users.map(u=>`<tr><td>${esc(u.username)}</td><td>${esc(empName(empOf(u.employeeId)))}</td><td>${sel('r_'+u.id,[['employee','თანამშრომელი'],['manager','ხელმძღვანელი'],['admin','ადმინი']],u.role,`onchange="setRole('${u.id}',this.value)"`)}</td><td>${u.mustChangePassword?'<span class="pill warn">სავალდებულო</span>':`<button class="btn sm" onclick="resetPw('${u.id}')">პაროლის განულება (1234)</button>`}</td></tr>`))}</div>
  <div class="card"><h2>მონაცემები</h2><p class="small muted">თანამშრომელთა სიის განახლება შეგიძლიათ პარამეტრებში, იმპორტის განყოფილებიდან.</p></div>`}
async function saveSettings(){const s={...settings(),company:val('c1').trim(),paidDays:Math.max(24,+val('c2')),unpaidDays:Math.max(15,+val('c3')),adminDays:+val('c4')||0,altDays:+val('c5')||0,workWeek:Math.min(40,+val('c6')||40),overtimeRate:Math.max(1,+val('c7')||1.25),probationMonths:Math.min(6,+val('c8')||6),editWindowHours:Math.max(0,+val('c10')||0),holidays:val('c9').split(',').map(x=>x.trim()).filter(x=>/^\d\d-\d\d$/.test(x))};await dbSet('settings','main',s);toast('შენახულია')}
async function setRole(id,r){const u=byId('users',id);if(u&&typeof dirId==='function'&&dirId()&&u.employeeId===dirId()&&!isDir()){toast('მმართველ დირექტორს სხვა ვერ ცვლის — მხოლოდ თვითონ დირექტორი');return}await dbSet('users',id,{...u,role:r});toast('როლი შეიცვალა')}
async function resetPw(id){
  const u=byId('users',id);
  if(!u||!S.me||S.workspace!=='admin'||!isAdmin()||S.viewAs)return;
  const temporary=HRLocalCredentials.temporary();
  await dbSet('users',id,{...u,password:temporary,mustChangePassword:true});
  showInitialPassword(u.username,temporary);
}
async function wipeAll(){openModal(`<h2>ყველა მონაცემის წაშლა?</h2><p>ეს შეუქცევადია.</p><div class="row"><button class="btn danger" onclick="doWipe()">დიახ, წავშალო</button><button class="btn" onclick="closeModal()">არა</button></div>`)}
async function doWipe(){closeModal();toast('ვშლი…');for(const c of COLS)for(const d of [...col[c]])await dbDel(c,d.id);logout()}

/* ===================== SEED ===================== */
// Only a fresh local installation gets a sample. Existing collections are loaded as saved.
function addDemoRatings(data){
  const cfg=data.settings?.find(r=>r.id==='main');
  if(!cfg?.demoWorkspace||cfg.sampleRatingsVersion)return false;
  const people=(data.employees||[]).filter(e=>['sample-admin','sample-manager','sample-employee','sample-colleague'].includes(e.id));
  if(!people.length)return false;
  const date=todayISO(),rows=data.ratingCases||(data.ratingCases=[]);
  for(const e of people){
    if(rows.some(r=>r.employeeId===e.id))continue;
    for(const [group,points,reason,plan,fact] of [[0,-7,'ცვლა დაგეგმილზე გვიან დაიწყო','09:00','09:18'],[1,0,'მოთხოვნას დროულად უპასუხა','15 წუთი','8 წუთი']]){
      rows.push({id:'sample-rating-'+e.id+'-'+group,employeeId:e.id,date,group,points,status:2,reason,plan,fact,evidence:'შეფასების ჩანაწერი',history:[]});
    }
  }
  cfg.sampleRatingsVersion=1;
  return true;
}
function sampleWorkspace(){
  const today=todayISO(), recent=addDays(today,-1);
  const units=[{id:'sample-org',name:'CHIDO HR',type:'org',code:'ORG'},
    {id:'sample-a',name:'ობიექტი A',type:'branch',code:'A',lat:41.65,lng:41.64,radius:150,geoMode:'warn'},
    {id:'sample-b',name:'ობიექტი B',type:'branch',code:'B'}];
  const roles=[['admin','ადმინისტრატორი','sample-a',null],['manager','მენეჯერი','sample-a','admin'],['employee','თანამშრომელი','sample-a','manager'],['colleague','თანამშრომელი','sample-b','manager']];
  const positions=roles.slice(0,3).map(([key,title])=>({id:key,name:title,count:2}));
  const employees=roles.map(([key,title,unitId,manager],i)=>({id:'sample-'+key,firstName:'დემო',lastName:i===3?'თანამშრომელი B':title,
    tabelNo:'DEMO-0'+(i+1),pid:'',unitId,positionId:i===3?'employee':key,managerId:manager?'sample-'+manager:null,
    hireDate:'2025-01-01',contractType:'open',status:'active',workRate:40,salary:1000,payType:'monthly',attrs:[]}));
  const users=roles.map(([key],i)=>({id:'sample-user-'+key,username:'demo.'+key,employeeId:employees[i].id,
    role:i===3?'employee':key,password:'Chido-Demo',mustChangePassword:false}));
  const schedules=[{id:'sample-day',name:'დღის ცვლა',start:'09:00',end:'18:00',breakMin:60,hours:8}];
  const shifts=[recent,today,addDays(today,1)].flatMap(date=>employees.map(e=>({id:date+'-'+e.id,date,employeeId:e.id,unitId:e.unitId,scheduleId:'sample-day'})));
  const attendance=employees.map(e=>({id:recent+'-'+e.id,employeeId:e.id,unitId:e.unitId,date:recent,
    in:recent+'T09:00:00+04:00',out:recent+'T18:00:00+04:00',breaks:[{from:recent+'T13:00:00+04:00',to:recent+'T14:00:00+04:00'}],inOffice:true,note:''}));
  return {settings:[{id:'main',demoWorkspace:true,company:'CHIDO HR',directorId:employees[0].id,paidDays:24,unpaidDays:15,adminDays:5,altDays:20,workWeek:40,overtimeRate:1.25,probationMonths:6,holidays:[]}],
    employees,users,units,positions,schedules,shifts,attendance};
}

/* ===================== boot ===================== */
setInterval(()=>{const c=document.getElementById('clock');if(c)c.textContent=new Date().toTimeString().slice(0,5)},15000);
