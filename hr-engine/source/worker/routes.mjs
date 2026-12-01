// ASSETS contains only the public application and its existing encrypted backup.
// ChatGPT Sites dispatch authenticates the visitor and supplies the identity headers.
const workspacePath = '/api/director/workspace';
const baselinePath = '/api/director/baseline';
const latestKey = 'director/workspace-v1.json';
const initialRevision = '"baseline-v40"';
const basePolicy = "base-uri 'self'; object-src 'none'; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com https://*.chatgpt.site https://*.oaiusercontent.com; form-action 'self'";
// The legacy shell uses inline action handlers and two generated action dispatchers.
const workspacePolicy = basePolicy + "; script-src 'self' 'unsafe-inline' 'unsafe-eval'; frame-src 'self' blob: data:";
const entryPolicy = basePolicy + "; default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self'; worker-src 'self'";
const privateHeaders = {
  'Cache-Control':'private, no-store', 'Vary':'Cookie, Authorization',
  'Referrer-Policy':'no-referrer', 'X-Content-Type-Options':'nosniff',
  'Strict-Transport-Security':'max-age=31536000', 'X-Frame-Options':'SAMEORIGIN',
  'Content-Security-Policy':basePolicy, 'X-Robots-Tag':'noindex, nofollow'
};
function reply(body, status = 200, extra = {}) {
  return new Response(body, {status, headers:{...privateHeaders, ...extra}});
}
function bytes(base64) {
  return Uint8Array.from(atob(base64), char => char.charCodeAt(0));
}
function expand(raw) {
  return new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
}
function asset(path, headOnly = false, request) {
  const [type, encoded, digest] = ASSETS[path];
  const headers = {'Content-Type':type + (type.startsWith('text/') ? '; charset=utf-8' : '')};
  if (path === '/index.html') headers['Content-Security-Policy'] = workspacePolicy;
  if (['/director-otp.html','/simulation-login.html','/install.html'].includes(path)) headers['Content-Security-Policy'] = entryPolicy;
  const cacheable = digest && type !== 'text/html' && type !== 'application/octet-stream';
  let matched = false;
  if (cacheable) {
    const version = request && new URL(request.url).searchParams.get('v');
    headers.ETag = '"' + digest + '"';
    headers['Cache-Control'] = version === digest && path !== '/app-worker.js'
      ? 'public, max-age=31536000, immutable' : 'public, no-cache';
    const tags = request?.headers.get('If-None-Match') || '';
    matched = tags.split(',').some(tag => tag.trim() === '*' || tag.trim().replace(/^W\//,'') === headers.ETag);
  }
  const data = headOnly || matched ? null : bytes(encoded);
  const body = !data || type === 'application/octet-stream' ? data : expand(data);
  const response = reply(body, matched ? 304 : 200, headers);
  if (cacheable) response.headers.delete('Vary');
  return response;
}
function missingPage(head) {
  const html = '<!doctype html><html lang="ka"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>გვერდი ვერ მოიძებნა · CHIDO HR</title><style>body{margin:0;background:#fbf8f2;color:#29273a;font:16px/1.6 system-ui}main{max-width:28rem;margin:12vh auto;padding:24px}img{vertical-align:middle;margin-right:8px}h1{font-size:1.65rem}a{color:#594796;font-weight:650}</style><main><img src="/app-icons/chido-hr-192.png" width="42" height="42" alt=""><b>CHIDO HR</b><h1>გვერდი ვერ მოიძებნა</h1><p>გადაამოწმე ბმული ან დაბრუნდი მთავარ გვერდზე.</p><a href="/">მთავარ გვერდზე დაბრუნება</a></main></html>';
  return reply(head ? null : html, 404, {'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':entryPolicy});
}
function ownerStatus(request, env) {
  const id = request.headers.get('oai-authenticated-user-id');
  const email = request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
  if (!id || !email) return 401;
  if (!env.HR_DIRECTOR_EMAIL) return 503;
  return email === env.HR_DIRECTOR_EMAIL.trim().toLowerCase() ? 200 : 403;
}
function entry(status, destination='/director') {
  const denied = status === 403, unavailable = status === 503;
  const message = destination==='/director/setup'&&!denied&&!unavailable?'SMS-ის პირველად დასაკავშირებლად შედი საიტის მფლობელის ანგარიშით.':unavailable ? 'ანგარიშის კავშირი დროებით მიუწვდომელია.' : denied ? 'ამ ChatGPT ანგარიშს დირექტორის სივრცეზე წვდომა არ აქვს.' : 'თანამშრომლების, ისტორიისა და რეიტინგის სანახავად შედი იმ ChatGPT ანგარიშით, რომლითაც ეს საიტი შექმენი.';
  const target = encodeURIComponent(destination);
  const action = unavailable ? `<a href="${destination}">ხელახლა ცდა</a>` : denied ? `<a target="_top" href="/signout-with-chatgpt?return_to=${target}">ანგარიშის შეცვლა</a>` : `<a target="_top" href="/signin-with-chatgpt?return_to=${target}">ChatGPT-ით შესვლა</a>`;
  return reply('<!doctype html><html lang="ka"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>დირექტორის სივრცე · CHIDO HR</title><link rel="icon" type="image/png" href="/app-icons/chido-hr-192.png"><link rel="apple-touch-icon" sizes="180x180" href="/app-icons/chido-hr-180.png"><style>*{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;place-items:center;background:#edf3f0;font:16px/1.55 system-ui,sans-serif;color:#17352b;padding:16px}main{width:min(100%,440px);background:white;border:1px solid #d8e5dc;border-radius:20px;padding:clamp(22px,5vw,36px)}b{color:#14775d}h1{font-size:clamp(23px,6vw,32px);margin:18px 0 6px}p{margin:0 0 24px}a{display:block;text-align:center;border-radius:12px;padding:12px;background:#145b48;color:#fff;text-decoration:none;font-weight:650}a.secondary{background:none;color:#43665a;margin-top:8px}</style><main><div style="display:flex;align-items:center;gap:10px" lang="en"><img src="/app-icons/chido-hr-192.png" width="44" height="44" alt=""><b>CHIDO HR</b></div><h1>დირექტორის სივრცე</h1><p>' + message + '</p>' + action + (destination==='/director/setup'?'':'<a class="secondary" href="/director/sign-in">დირექტორის SMS შესვლა</a>') + '<a class="secondary" href="/">თანამშრომლის შესვლა</a></main></html>', status === 401 ? 200 : status, {'Content-Type':'text/html; charset=utf-8'});
}
async function seed(env) {
  const encrypted = bytes(ASSETS['/private-space.bin'][1]);
  const key = await crypto.subtle.importKey('raw', bytes(env.HR_WORKSPACE_KEY.replace(/-/g,'+').replace(/_/g,'/')), 'AES-GCM', false, ['decrypt']);
  const zipped = await crypto.subtle.decrypt({name:'AES-GCM', iv:encrypted.subarray(4,16)}, key, encrypted.subarray(16));
  return JSON.parse(await new Response(expand(zipped)).text());
}
function isDirector(data, uid) {
  const user = data.users?.find(x => x.id === uid);
  const config = data.settings?.find(x => x.id === 'main');
  return !!(config && !config.demoWorkspace && user && user.active!==false && user.role === 'admin' && user.employeeId === config.directorId && data.employees?.some(x => x.id === user.employeeId && ['active','decret'].includes(x.status)));
}
function validEdit(change) {
  if (!Array.isArray(change) || change.length !== 3) return false;
  const [collection,id,row] = change;
  return typeof collection === 'string' && /^[a-z][a-zA-Z0-9_]{0,63}$/.test(collection) && !Object.hasOwn(Object.prototype,collection) &&
    typeof id === 'string' && id.length > 0 && id.length <= 512 &&
    (row === null || (typeof row === 'object' && !Array.isArray(row) && row.id === id && !Object.hasOwn(row,'password')));
}
function applyEdits(data, changes) {
  const groups = new Map();
  for (const [collection,id,row] of changes) {
    if (!groups.has(collection)) groups.set(collection,new Map((data[collection] || []).map(r=>[r.id,r])));
    const rows = groups.get(collection);
    if (row === null) rows.delete(id); else rows.set(id,row);
  }
  for (const [name,rows] of groups) data[name] = Array.from(rows.values());
  return data;
}
async function workspace(request, env, baselineOnly) {
  const access = await directorAccess(request, env);
  if (access.status !== 200) return reply(null, access.status);
  if (!env.HR_WORKSPACE_KEY || !env.HR_DIRECTOR_UID || !env.BUCKET) return reply(null, 503);
  const metadata = !baselineOnly && request.method === 'HEAD';
  const read = request.method === 'GET' || metadata;
  if (!read && (baselineOnly || request.method !== 'PATCH')) return reply(null, 405);
  if (!read && (request.headers.get('Origin') !== new URL(request.url).origin || request.headers.get('Content-Type') !== 'application/json')) return reply(null, 403);
  const current = baselineOnly ? null : await env.BUCKET.get(latestKey);
  const revision = current?.httpEtag || initialRevision;
  if (!read && request.headers.get('If-Match') !== revision) return reply(null, 409);
  const data = current ? await current.json() : await seed(env);
  if (!isDirector(data, env.HR_DIRECTOR_UID)) return reply(null, 403);
  if(access.sms&&!await directorSession(request,env,{id:access.session.row.config}))return reply(null,401);
  if (read) return reply(metadata ? null : JSON.stringify(ordinaryDirectorView(data)), 200, {'X-HR-Director-Auth':access.sms?'sms':'owner',...(access.sms?{'X-HR-Director-Remaining':String(Math.max(0,access.session.row.until-Date.now()))}:{}),'Content-Type':'application/json; charset=utf-8','ETag':revision,'X-HR-Director':env.HR_DIRECTOR_UID});
  const body = await request.text();
  if (body.length > 16000000) return reply(null, 413);
  let changes;
  try { changes = JSON.parse(body); } catch { return reply(null, 400); }
  if (!Array.isArray(changes) || !changes.length || !changes.every(validEdit)) return reply(null, 422);
  if(changes.some(([table,id,row])=>protectedMailTable(table)||table==='settings'&&id==='main'&&(!row||Object.hasOwn(row,'dirKey'))))return reply(null,403);
  const oldMain=data.settings?.find(r=>r.id==='main');
  if(oldMain&&Object.hasOwn(oldMain,'dirKey'))for(const [table,id,row] of changes)if(table==='settings'&&id==='main')row.dirKey=oldMain.dirKey;
  if (changes.some(([table])=>globalThis.HRAssessmentLedger.targetTable(table))) return reply(null,403);
  if(changes.some(([table])=>table==='attendance')){
    const attendance=new Map((data.attendance||[]).map(row=>[row.id,row]));
    for(const [table,id,row] of changes){
      if(table!=='attendance')continue;
      const issue=globalThis.HRWorktime.startIssue({...data,attendance:[...attendance.values()]},attendance.get(id),row);
      if(issue)return reply(null,issue==='open'?409:422);
      if(row)attendance.set(id,row);else attendance.delete(id);
    }
  }
  if(changes.some(([table])=>table==='documents'||table==='acks')){
    const employeeId=data.users.find(u=>u.id===env.HR_DIRECTOR_UID).employeeId;
    if(!globalThis.HRDocumentRevisions.accepts(data,changes,employeeId))return reply(null,409);
  }
  const appeals=changes.filter(([table])=>table==='ratingAppeals');
  if(appeals.length){
    const actor=data.users.find(u=>u.id===env.HR_DIRECTOR_UID).employeeId;
    const checked={...data,ratingAppeals:[...(data.ratingAppeals||[])]};
    for(const [,id,row] of appeals){
      if(!row||row.id!==id||!globalThis.HRAssessmentLedger.validAppeal(checked,row,actor,row.kind!=='request',true))return reply(null,409);
      checked.ratingAppeals.push(row);
    }
  }
  const additions=changes.filter(([table])=>table==='ratingChanges');
  if(additions.length){
    const actor=data.users.find(u=>u.id===env.HR_DIRECTOR_UID).employeeId;
    const actorRecord=data.employees.find(e=>e.id===actor);
    const name=[actorRecord.firstName,actorRecord.lastName].filter(Boolean).join(' ');
    const checked={...data,ratingChanges:[...(data.ratingChanges||[])]};
    for(const [,id,event] of additions){
      if(!event||!globalThis.HRAssessmentLedger.validAppend(checked,event,actor))return reply(null,409);
      event.recordedAt=new Date().toISOString();
      if(name)event.actorName=name;
      checked.ratingChanges.push(event);
    }
  }
  applyEdits(data, changes);
  if (!isDirector(data, env.HR_DIRECTOR_UID)) return reply(null, 409);
  const onlyIf = new Headers(current ? {'If-Match':revision} : {'If-None-Match':'*'});
  const written = await env.BUCKET.put(latestKey, JSON.stringify(data), {onlyIf, httpMetadata:{contentType:'application/json'}});
  return written ? reply(null, 204, {'ETag':written.httpEtag}) : reply(null, 409);
}
const escAppeal=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function appealPage(content,status=200){
  return reply('<!doctype html><html lang="ka"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ფაქტები და გასაჩივრება · CHIDO HR</title><link rel="icon" type="image/png" href="/app-icons/chido-hr-192.png"><link rel="apple-touch-icon" sizes="180x180" href="/app-icons/chido-hr-180.png"><style>*{box-sizing:border-box}body{background:#f6f6f8;color:#282533;font:16px/1.55 system-ui;margin:0}main{max-width:680px;padding:20px 14px 56px;margin:auto}h1{font-size:24px}h2{font-size:19px}article,section{padding:14px;margin:10px 0;border:1px solid #dedce6;background:white;border-radius:14px;overflow-wrap:anywhere}article p{margin:6px 0}summary{cursor:pointer;padding:8px 0}button,input,select,textarea{font:inherit;padding:8px;border-radius:8px;border:1px solid #bdbac7;min-height:44px;max-width:100%}button{cursor:pointer;background:#51428a;color:white;margin:4px 4px 4px 0}label{display:grid;margin-top:8px}small{color:#565462}a{color:#50428a}</style><main><div style="display:flex;align-items:center;gap:10px" lang="en"><img src="/app-icons/chido-hr-192.png" width="36" height="36" alt=""><b>CHIDO HR</b></div><h1>ფაქტები და გასაჩივრება</h1>'+content+'</main></html>',status,{'Content-Type':'text/html; charset=utf-8','X-Frame-Options':'SAMEORIGIN'});
}
function employeeFacts(data,e,month,practice){
  const hr=globalThis.AssessmentHR,ledger=globalThis.HRAssessmentLedger,now=Date.now();
  const saved=ledger.rows(data,'ratingCases').filter(r=>r.employeeId===e.id&&r.date?.startsWith(month)&&r.date<=hr.dayOf(now)&&!r.unrecorded&&ledger.trainingFact(r)===practice);
  if(practice){
    return new Map(ledger.practiceRows(data,e,month,undefined,saved).map(r=>[r.id,r]));
  }
  const rows=hr.sourceRows(data,e.id,month,now);
  const sh=(data.shifts||[]).filter(s=>hr.factual(s)&&s.employeeId===e.id&&s.date?.startsWith(month)&&hr.span(s,(data.schedules||[]).find(sc=>sc.id===s.scheduleId)));
  const records={shifts:sh,perDay:new Map(),punches:new Map()};
  for(const s of sh)records.perDay.set(s.date,(records.perDay.get(s.date)||0)+1);
  for(const p of data.attendance||[])if(hr.factual(p)&&p.employeeId===e.id&&p.date?.startsWith(month)&&hr.instant(p.in)<=now){
    if(!records.punches.has(p.date))records.punches.set(p.date,[]);
    records.punches.get(p.date).push(p);
  }
  for(const s of sh){
    const schedule=data.schedules.find(sc=>sc.id===s.scheduleId),start=hr.span(s,schedule)[0];
    if(start>now||(data.applications||[]).some(a=>hr.factual(a)&&a.employeeId===e.id&&a.status==='approved'&&hr.exemptType(a.type)&&a.from<=s.date&&(a.to||a.from)>=s.date))continue;
    const p=hr.shiftObservation(records,s).first;if(!p)continue;
    const delay=Math.max(0,Math.floor((hr.arrival(p)-start)/60000)),id='shift:'+e.id+':'+s.date+':'+s.scheduleId;
    if(s.id)rows.delete('source:'+JSON.stringify(['attendance','სამუშაო გრაფიკი',s.id]));
    rows.set(id,{id,date:s.date,reason:delay?'დაგვიანება · '+delay+' წუთი':'დროული გამოცხადება',fact:'გრაფიკით '+schedule.start+' · შესვლა '+hr.clock(hr.arrival(p))});
  }
  for(const r of saved)rows.set(r.id,r);
  return rows;
}
async function assessmentAppeals(request,env){
  const email=request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
  const privileged=await directorAccess(request,env);
  if(privileged.sms&&privileged.status!==200&&ownerStatus(request,env)===200)return reply(null,302,{Location:'/director/sign-in?next=%2Fappeals'});
  if(privileged.status!==200&&(!email||!request.headers.get('oai-authenticated-user-id')))return appealPage('<p>შედი შენს სამუშაო ანგარიშთან დაკავშირებული ელფოსტით.</p><a target="_top" href="/signin-with-chatgpt?return_to=%2Fappeals">ChatGPT-ით შესვლა</a>');
  const post=request.method==='POST';
  if(!post&&request.method!=='GET')return reply(null,405);
  if(post&&(request.headers.get('Origin')!==new URL(request.url).origin||!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')))return reply(null,403);
  const current=await env.BUCKET.get(latestKey),data=current?await current.json():await seed(env);
  const owner=privileged.status===200&&isDirector(data,env.HR_DIRECTOR_UID);
  const access=data.ratingAppealAccess||[],links=access.filter(r=>r.email===email);
  const actor=owner?data.users.find(u=>u.id===env.HR_DIRECTOR_UID).employeeId:links.length===1?links[0].id:null;
  const e=(data.employees||[]).find(x=>x.id===actor&&['active','decret'].includes(x.status));
  if(!e)return appealPage('<p>ამ ანგარიშს თანამშრომელი ჯერ არ უკავშირდება. დირექტორს შეუძლია წვდომის დამატება „ფაქტები და გასაჩივრების“ გვერდიდან.</p>',403);
  const manager=owner||data.users.some(u=>u.employeeId===actor&&u.role==='manager');
  const url=new URL(request.url),assignedPractice=Boolean(data.settings?.find(r=>r.id==='main')?.demoWorkspace);
  const practice=url.searchParams.has('practice')?url.searchParams.get('practice')==='1':assignedPractice;
  const ledger=globalThis.HRAssessmentLedger,journal=ledger.appealJournal(data,undefined,practice);
  const meName=x=>[x?.firstName,x?.lastName].filter(Boolean).join(' ');
  const canReview=r=>manager&&ledger.canReviewAppeal(data,r,actor,owner);
  const today=globalThis.AssessmentHR.dayOf(Date.now()),requestedMonth=url.searchParams.get('month');
  const month=requestedMonth||today.slice(0,7);
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))return reply(null,400);
  const dateFrom=new Date(Date.parse(today+'T00:00:00Z')-29*86400000).toISOString().slice(0,10);
  const allDates=url.searchParams.get('range')==='all',reviewed=url.searchParams.get('reviewed')==='1';
  const inRange=r=>{
    const day=ledger.filingDay(r);
    return allDates||(requestedMonth?day.startsWith(month):day>=dateFrom&&day<=today);
  };
  const page=(changes={})=>{
    const params=new URLSearchParams();
    const options={month:requestedMonth,practice:practice===assignedPractice?'':practice?'1':'0',range:allDates?'all':'',reviewed:reviewed?'1':'',...changes};
    for(const [key,value] of Object.entries(options))if(value)params.set(key,value);
    return '/appeals'+(params.size?'?'+params:'');
  };
  const facts=employeeFacts(data,e,month,practice),h=escAppeal;
  const ref=(k,v)=>'<input type="hidden" name="'+k+'" value="'+h(v)+'">';
  const byId=new Map(journal.map(r=>[r.id,r]));
  const result=r=>byId.get(r.id+':decision');
  if(post){
    const body=await request.text();if(body.length>16000)return reply(null,413);
    const form=new URLSearchParams(body),kind=form.get('kind'),id=form.get('id'),note=(form.get('note')||'').trim();
    if(kind==='link'){
      if(!owner||practice)return reply(null,403);
      const value=(form.get('email')||'').trim().toLowerCase();
      if(!data.employees.some(x=>x.id===id&&['active','decret'].includes(x.status))||(value&&(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)||access.some(x=>x.id!==id&&x.email===value))))return appealPage('<p>შეამოწმე თანამშრომელი და ელფოსტა. თითო ანგარიში მხოლოდ ერთ თანამშრომელს ეკუთვნის.</p><a href="/appeals">უკან</a>',422);
      data.ratingAppealAccess=access.filter(x=>x.id!==id);if(value)data.ratingAppealAccess.push({id,email:value});
    }else{
      const fact=kind==='request'?facts.get(id):byId.get(id);
      if(!fact||(kind!=='request'&&(fact.kind!=='request'||!canReview(fact))))return reply(null,403);
      const caseId=kind==='request'?fact.id:fact.caseId,employeeId=kind==='request'?actor:fact.employeeId;
      const row={id:ledger.appealKey(employeeId,caseId)+(kind==='request'?'':':decision'),caseId,employeeId,actor,kind,date:fact.date,month:fact.date.slice(0,7),title:kind==='request'?fact.reason:fact.title,at:new Date().toISOString(),...(kind==='request'?{note}:{}),...(practice?(kind==='request'?{training:true}:{trainingRequest:true}):{})};
      if(!ledger.validAppeal(data,row,actor,kind!=='request'&&manager,owner))return appealPage('<p>შეამოწმე კომენტარი და ჩანაწერის ბოლო მდგომარეობა.</p><a href="/appeals">თანამშრომლის გვერდი</a>',409);
      data.ratingAppeals=[...(data.ratingAppeals||[]),row];
    }
    const onlyIf=new Headers(current?{'If-Match':current.httpEtag}:{'If-None-Match':'*'});
    const saved=await env.BUCKET.put(latestKey,JSON.stringify(data),{onlyIf,httpMetadata:{contentType:'application/json'}});
    return saved?reply(null,303,{Location:page()}):appealPage('<p>ჩანაწერი შეიცვალა. განაახლე გვერდი და ხელახლა შეამოწმე.</p><a href="/appeals">განახლება</a>',409);
  }
  const allowed=journal.filter(r=>r.kind==='request'&&canReview(r));
  const queue=allowed.filter(r=>inRange(r)&&Boolean(result(r))===reviewed);
  const outside=allowed.filter(r=>!result(r)&&!inRange(r)).length;
  const disposition=d=>d.kind==='accept'?'საჩივარი დაკმაყოფილდა':'საჩივარი უარყოფილია';
  const dates=r=>'გასაჩივრება · '+h(ledger.filingDay(r))+' · ფაქტი · '+h(r.date);
  const inbox=manager?'<h2>'+(reviewed?'განხილული საჩივრები':'განსახილველი საჩივრები')+' · '+queue.length+'</h2><p><a href="'+h(page({reviewed:reviewed?'':'1'}))+'">'+(reviewed?'განსახილველების ნახვა':'განხილულების ნახვა')+'</a></p>'+
    (outside?'<p><a href="'+h(page({range:'all',reviewed:''}))+'">პერიოდის გარეთ განსახილველია · '+outside+'</a></p>':'')+
    queue.map(r=>'<article><b>'+h(meName(data.employees.find(x=>x.id===r.employeeId)))+'</b><p>'+dates(r)+'</p><strong>'+h(r.title)+'</strong><p>თანამშრომლის კომენტარი · '+h(r.note)+'</p>'+
      (reviewed?'<b>'+disposition(result(r))+'</b>':'<form method="post">'+ref('id',r.id)+'<button name="kind" value="accept">საჩივრის დაკმაყოფილება</button><button name="kind" value="deny">საჩივრის უარყოფა</button></form>')+'</article>').join(''):'';
  const own=new Map(journal.filter(r=>r.kind==='request'&&r.employeeId===actor).map(r=>[r.caseId,r]));
  for(const r of own.values())if(inRange(r)&&!facts.has(r.caseId))facts.set(r.caseId,{id:r.caseId,date:r.date,reason:r.title});
  const list=[...facts.values()].sort((a,b)=>b.date.localeCompare(a.date)).map(f=>{
    const prior=own.get(f.id),decision=prior&&result(prior);
    const control=prior?'<p>'+dates(prior)+'</p><p>'+h(prior.note)+'</p><b>'+(decision?disposition(decision):ledger.needsReviewer(data,prior,true)?'საჩივარი მიღებულია. საჭიროა განმხილველის დანიშვნა.':'მენეჯერის განხილვაშია')+'</b>':
      practice&&f.status!==2?'':'<details><summary>ამ ფაქტის გასაჩივრება</summary><form method="post">'+ref('id',f.id)+ref('kind','request')+'<label>რას არ ეთანხმები?<textarea required maxlength="1000" name="note"></textarea></label><button>მენეჯერთან გაგზავნა</button></form></details>';
    return '<article>'+(!prior?'<small>ფაქტი · '+h(f.date)+'</small>':'')+'<p><b>'+h(f.reason)+'</b></p>'+(f.fact?'<p>'+h(f.fact)+'</p>':'')+control+'</article>';
  }).join('');
  const bindings=owner&&!practice?'<details><summary>თანამშრომლის ანგარიშის დაკავშირება</summary><form method="post">'+ref('kind','link')+'<label>თანამშრომელი<select name="id">'+data.employees.filter(x=>['active','decret'].includes(x.status)).map(x=>'<option value="'+h(x.id)+'">'+h(meName(x))+' '+h(access.find(r=>r.id===x.id)?.email||'')+'</option>').join('')+'</select></label><label>თანამშრომლის ChatGPT ანგარიშის ელფოსტა<input type="email" name="email"></label><small>ცარიელი ელფოსტის შენახვა წვდომას მოხსნის.</small><button>წვდომის შენახვა</button></form></details>':'';
  const period=allDates?'ყველა თარიღი':requestedMonth?h(month):'ბოლო 30 დღე';
  const controls='<form><label>თვე<input type="month" name="month" value="'+h(month)+'" required></label>'+
    (practice!==assignedPractice?ref('practice',practice?'1':'0'):'')+(reviewed?ref('reviewed','1'):'')+'<button>ჩვენება</button></form>'+
    (requestedMonth||allDates?'<a href="'+h(page({month:'',range:''}))+'">ბოლო 30 დღე</a>':'');
  const preview=owner&&practice!==assignedPractice?'<p>გადახედვა · '+(practice?'სასწავლო ჩანაწერები':'სამუშაო ჩანაწერები')+'</p>':'';
  const sources=owner?'<details><summary>მონაცემების არჩევა</summary><a href="'+h(page({practice:practice===assignedPractice?(practice?'0':'1'):''}))+'">'+
    (practice!==assignedPractice?'ჩემს მონაცემებზე დაბრუნება':practice?'სამუშაო ჩანაწერების გადახედვა':'სასწავლო ჩანაწერების გადახედვა')+'</a></details>':'';
  return appealPage((owner&&privileged.sms?'<script defer src="/director-session.js?v=99"></script>':'')+'<p>'+h(meName(e))+'</p><p>საჩივრები · '+period+'</p>'+preview+controls+inbox+'<h2>ჩემი ფაქტები</h2>'+(list||'<p>ამ თვეში შეფასების ფაქტი ჯერ არ აღრიცხულა.</p>')+bindings+sources);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url), path = url.pathname;
    try {
      const readable = ['GET','HEAD'].includes(request.method);
      if (readable && /^\/(?:director\/(?:sign-in|setup|demo)|install|training|appeals)\/$/.test(path))
        return reply(null,302,{Location:path.slice(0,-1) + url.search});
      if (readable && path === '/robots.txt')
        return reply(request.method === 'HEAD' ? null : 'User-agent: *\nDisallow: /api/\n',200,{'Content-Type':'text/plain; charset=utf-8'});
      const practiceRoute=/^\/api\/director\/practice\/(request|verify|status|logout|activity|quiz|workspace)$/.exec(path);
      if(practiceRoute){
        if(practiceRoute[1]==='workspace')return await simWorkspace(request,env,true);
        if(practiceRoute[1]==='quiz')return await simQuiz(request,env,true);
        return await practiceAuth(request,env,practiceRoute[1]);
      }
      if(path==='/director-demo'||path==='/director-demo/'){
        if(!['GET','HEAD'].includes(request.method))return reply(null,405);
        if(!await practiceSession(request,env))return reply(null,302,{Location:'/director/demo'});
        return path.endsWith('/')?reply(null,302,{Location:'/director-demo'+url.search}):asset('/index.html',request.method==='HEAD');
      }
      const authRoute=/^\/api\/director\/auth\/(status|setup|request|verify|activity|logout)$/.exec(path);
      if(authRoute)return await directorAuthApi(request,env,authRoute[1]);
      const letterRoute=/^\/api\/letters\/(work|training|practice)\/(key|send|list|open|seen|remove|import|archive-key)$/.exec(path);
      if(letterRoute)return await confidentialApi(request,env,letterRoute[1],letterRoute[2]);
      if(path==='/director/sign-in'||path==='/director/setup'||path==='/director/demo'){
        if(!['GET','HEAD'].includes(request.method))return reply(null,405);
        if(path==='/director/setup'&&ownerStatus(request,env)!==200)return entry(ownerStatus(request,env),path);
        return asset('/director-otp.html',request.method==='HEAD');
      }
      if(path==='/api/simulation/login'){
        try{return await simLogin(request,env)}catch(error){
          if(request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded'))return simRedirect('/?signin=unavailable');
          throw error;
        }
      }
      if(path==='/api/simulation/logout')return await simLogout(request,env);
      if(path==='/api/simulation/quiz')return await simQuiz(request,env);
      if(path==='/api/simulation/workspace')return await simWorkspace(request,env);
      if(path==='/appeals')return await assessmentAppeals(request,env);
      if (path === workspacePath || path === baselinePath) return await workspace(request, env, path === baselinePath);
      if (!['GET','HEAD'].includes(request.method)) return reply(null, 405);
      const analyticsPath=path.replace(/\/$/,'');
      if (['/director/analytics','/director/analytics/demo','/director/analytics/simulation','/director/analytics/changes'].includes(analyticsPath)) {
        const {status,sms}=await directorAccess(request,env);
        if(sms&&status!==200)return asset('/director-otp.html',request.method==='HEAD');
        const changes=analyticsPath.endsWith('/changes'),demo=analyticsPath.endsWith('/demo')||analyticsPath.endsWith('/simulation');
        return status === 200 ? reply(null,302,{Location:changes?'/director#analytics-changes':demo?'/director#analytics-demo':'/director#analytics'}) :
          entry(status,changes?'/director/analytics/changes':demo?'/director/analytics/demo':'/director/analytics');
      }
      if (path === '/director' || path === '/director/') {
        const {status,sms}=await directorAccess(request,env);
        if(sms&&status!==200)return asset('/director-otp.html',request.method==='HEAD');
        if (status !== 200) return entry(status);
        if (path.endsWith('/')) return reply(null, 302, {Location:'/director'+url.search});
        return asset('/index.html', request.method === 'HEAD');
      }
      if(path==='/training')return asset('/index.html',request.method==='HEAD');
      if(path==='/'||path==='/index.html'){
        const space=url.searchParams.get('space');
        if(space==='director')return reply(null,302,{Location:'/director#'});
        if(space!=='private'){
          warmSimulation(env,ctx);
          if(!url.searchParams.has('signin')&&simSessionToken(request)&&await simSession(request,env))return reply(null,302,{Location:'/training'});
          return await simulationForm(request,url);
        }
      }
      if(path==='/simulation'||path==='/simulation/'){warmSimulation(env,ctx);return await simulationForm(request,url)}
      if (path === '/apple-touch-icon.png' || path === '/apple-touch-icon-precomposed.png') {
        return asset('/app-icons/chido-hr-180.png', request.method === 'HEAD', request);
      }
      // Existing home-screen installs may still request the previous icon URL.
      const previousIcon = /^\/app-icons\/g-hr-(180|192|512|maskable-512)\.png$/.exec(path);
      if (previousIcon) return asset('/app-icons/chido-hr-' + previousIcon[1] + '.png', request.method === 'HEAD', request);
      let file = path === '/' ? '/index.html' : path;
      if (!Object.hasOwn(ASSETS,file)) {
        if (!file.endsWith('/') && Object.hasOwn(ASSETS,file+'/index.html')) return reply(null, 301, {Location:path+'/' + url.search});
        file = file.endsWith('/') ? file+'index.html' : file+'.html';
      }
      if (!Object.hasOwn(ASSETS,file)) {
        if (path.startsWith('/api/')) return reply(request.method==='HEAD'?null:JSON.stringify({code:'not_found'}),404,{'Content-Type':'application/json; charset=utf-8'});
        return missingPage(request.method==='HEAD');
      }
      return asset(file, request.method === 'HEAD', request);
    } catch {
      return reply('სერვერთან კავშირი დროებით მიუწვდომელია.', 503, {'Content-Type':'text/plain; charset=utf-8'});
    }
  }
};
