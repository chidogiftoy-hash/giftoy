// Director access is a single-use SMS proof tied to a particular browser challenge.
// Only a verified configuration activates the switch from the existing owner login.
const directorIdleMs = 4 * 60_000;
const directorChallengeMs = 5 * 60_000;
const directorConfigPath = 'director-auth/v1/config';
const directorCookie = '__Host-chido-director';
const challengeCookie = '__Host-chido-verify';
const authText = new TextEncoder();
function base64Bytes(value) {
  let s = '';
  const data = new Uint8Array(value);
  for (let i=0; i<data.length; i+=16384) s += String.fromCharCode(...data.subarray(i,i+16384));
  return btoa(s);
}
function authCookie(request,name) {
  const item=(request.headers.get('Cookie')||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(name+'='));
  const value=item?.slice(name.length+1);
  return /^[0-9a-f]{64}$/.test(value||'')?value:null;
}
const opaqueId = () => crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','');
const setAuthCookie = (name,value,age) => name+'='+value+'; HttpOnly; Secure; SameSite=Strict; Path=/'+(age===undefined?'':'; Max-Age='+age);
function directorJson(value,status=200,headers={}) {
  const response=reply(JSON.stringify(value),status,{'Content-Type':'application/json; charset=utf-8',...headers});
  return response;
}
async function authKey(env,domain,algorithm,usage) {
  const master=await crypto.subtle.importKey('raw',authText.encode(env.HR_WORKSPACE_KEY),'HKDF',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:authText.encode('CHIDO HR protected service v1'),info:authText.encode(domain)},master,algorithm,false,usage);
}
async function sealPrivate(env,purpose,value) {
  const key=await authKey(env,purpose,{name:'AES-GCM',length:256},['encrypt']);
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const result=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,authText.encode(JSON.stringify(value)));
  return {iv:base64Bytes(iv),body:base64Bytes(result)};
}
async function openPrivate(env,purpose,sealed) {
  const key=await authKey(env,purpose,{name:'AES-GCM',length:256},['decrypt']);
  const result=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(sealed.iv)},key,bytes(sealed.body));
  return JSON.parse(new TextDecoder().decode(result));
}
const conditional = object => ({onlyIf:new Headers(object?{'If-Match':object.httpEtag}:{'If-None-Match':'*'})});
async function readDirectorConfig(env) {
  if(!env.BUCKET||!env.HR_DIRECTOR_UID||!env.HR_WORKSPACE_KEY)return null;
  const object=await env.BUCKET.get(directorConfigPath);
  const row=object&&await object.json();
  return row?.type==='director-sms-v1'&&row.uid===env.HR_DIRECTOR_UID?row:null;
}
async function realDirectorData(env) {
  const object=await env.BUCKET.get(latestKey);
  const data=object?await object.json():await seed(env);
  return isDirector(data,env.HR_DIRECTOR_UID)?data:null;
}
function directorMobile(input) {
  let value=String(input||'').trim().replace(/[\s()-]/g,'');
  if(/^5\d{8}$/.test(value))value='+995'+value;
  if(/^9955\d{8}$/.test(value))value='+'+value;
  return /^\+[1-9]\d{7,14}$/.test(value)?value:null;
}
function savedOfficeSettings(data) {
  const main=data?.settings?.find(s=>s.id==='main');
  try {
    const u=new URL(main.smsUrl);
    if(u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&['smsoffice.ge','www.smsoffice.ge'].includes(u.hostname)&&u.pathname.replace(/\/$/,'')==='/api/v2/send'&&main.smsKey&&main.smsSender)
      return {apiKey:main.smsKey,sender:main.smsSender};
  }catch{}
  return null;
}
async function directorSession(request,env,config) {
  const token=authCookie(request,directorCookie);
  if(!token||!config)return null;
  const key='director-auth/v1/sessions/'+token;
  const object=await env.BUCKET.get(key),row=object&&await object.json();
  if(!row||row.type!=='director-session'||row.uid!==env.HR_DIRECTOR_UID||row.config!==config.id||row.until<=Date.now())return null;
  return {key,object,row};
}
async function directorAccess(request,env) {
  const config=await readDirectorConfig(env);
  if(!config)return {status:ownerStatus(request,env),sms:false};
  const session=await directorSession(request,env,config);
  return {status:session?200:401,sms:true,session};
}
function randomSmsCode() {
  const n = new Uint32Array(1);
  do { crypto.getRandomValues(n); } while(n[0]>=4_294_000_000);
  return String(n[0]%1_000_000).padStart(6,'0');
}
async function codeKey(env) {
  return authKey(env,'director SMS verification',{name:'HMAC',hash:'SHA-256',length:256},['sign','verify']);
}
async function reserveSms(env) {
  const path='director-auth/v1/send-limit',now=Date.now();
  for(let i=0;i<4;i++){
    const object=await env.BUCKET.get(path),row=object&&await object.json();
    const sends=(row?.sends||[]).filter(time=>time>now-3600000);
    if(sends.length>=8||sends.some(time=>time>now-60000))return false;
    sends.push(now);
    if(await env.BUCKET.put(path,JSON.stringify({sends}),conditional(object)))return true;
  }
  return false;
}
async function sendDirectorCode(env,provider,code) {
  const fields=new URLSearchParams({key:provider.apiKey,destination:provider.phone.slice(1),sender:provider.sender,
    content:'CHIDO HR: '+code+' — დირექტორის შესვლის კოდი. მოქმედებს 5 წუთი.',urgent:'true'});
  const response=await fetch('https://smsoffice.ge/api/v2/send/',{method:'POST',redirect:'error',
    headers:{'Content-Type':'application/x-www-form-urlencoded'},body:fields.toString(),signal:AbortSignal.timeout(10000)});
  if(!response.ok)return false;
  const result=await response.json();
  return result.Success===true&&result.ErrorCode===0;
}
async function startDirectorChallenge(request,env,input,config,setup) {
  let provider;
  if(setup){
    if(ownerStatus(request,env)!==200)return directorJson({code:'owner'},403);
    if(config)return directorJson({code:'already_active'},409);
    const data=await realDirectorData(env);
    if(!data)return directorJson({code:'director'},403);
    const empId=data.users.find(u=>u.id===env.HR_DIRECTOR_UID).employeeId;
    const registered=data.employees.find(e=>e.id===empId)?.phone;
    const phone=directorMobile(input.phone||registered);
    const saved=input.useExisting===true?savedOfficeSettings(data):null;
    const sender=String(saved?.sender||input.sender||'').trim(),apiKey=String(saved?.apiKey||input.apiKey||'').trim();
    if(!phone||!sender||sender.length>80||!apiKey||apiKey.length>512)return directorJson({code:'settings'},422);
    provider={phone,sender,apiKey};
  }else{
    if(!config)return directorJson({code:'setup_required'},503);
    provider=await openPrivate(env,'director SMS configuration',config.sealed);
  }
  if(!await reserveSms(env))return directorJson({code:'rate'},429,{'Retry-After':'60'});
  const token=opaqueId(),code=randomSmsCode(),path='director-auth/v1/challenges/'+token;
  const proof=base64Bytes(await crypto.subtle.sign('HMAC',await codeKey(env),authText.encode(token+':'+code)));
  const challenge={type:'sms-challenge',uid:env.HR_DIRECTOR_UID,until:Date.now()+directorChallengeMs,attempts:0,proof,
    config:config?.id||null,...(setup?{pending:await sealPrivate(env,'director SMS configuration',provider)}:{})};
  let accepted=false;
  try{accepted=await sendDirectorCode(env,provider,code)}catch{}
  if(!accepted)return directorJson({code:'delivery_failed'},502);
  if(!await env.BUCKET.put(path,JSON.stringify(challenge),conditional(null)))return directorJson({code:'retry'},503);
  return directorJson({sent:true,expiresIn:300},200,{'Set-Cookie':setAuthCookie(challengeCookie,token,300)});
}
async function confirmDirectorCode(request,env,input,config) {
  const token=authCookie(request,challengeCookie);
  if(!token||typeof input.code!=='string'||!/^\d{6}$/.test(input.code))return directorJson({code:'invalid_code'},401);
  const key='director-auth/v1/challenges/'+token;
  for(let i=0;i<5;i++){
    const object=await env.BUCKET.get(key),row=object&&await object.json();
    if(!row||row.type!=='sms-challenge'||!row.proof||row.until<=Date.now()||row.attempts>=5||row.uid!==env.HR_DIRECTOR_UID||row.config!==(config?.id||null))return directorJson({code:'invalid_code'},401);
    if(row.pending&&ownerStatus(request,env)!==200)return directorJson({code:'owner'},403);
    const valid=await crypto.subtle.verify('HMAC',await codeKey(env),bytes(row.proof),authText.encode(token+':'+input.code));
    const next=valid?{type:'used'}:{...row,attempts:row.attempts+1};
    if(!await env.BUCKET.put(key,JSON.stringify(next),conditional(object)))continue;
    if(!valid)return directorJson({code:'invalid_code'},401);
    if(!await realDirectorData(env))return directorJson({code:'director'},403);
    let active=config;
    if(row.pending){
      active={type:'director-sms-v1',uid:env.HR_DIRECTOR_UID,id:crypto.randomUUID(),sealed:row.pending};
      if(!await env.BUCKET.put(directorConfigPath,JSON.stringify(active),conditional(null)))return directorJson({code:'already_active'},409);
    }
    const session=opaqueId(),until=Date.now()+directorIdleMs;
    const ok=await env.BUCKET.put('director-auth/v1/sessions/'+session,JSON.stringify({type:'director-session',tag:crypto.randomUUID(),uid:env.HR_DIRECTOR_UID,config:active.id,until}),conditional(null));
    if(!ok)return directorJson({code:'retry'},503);
    await env.BUCKET.delete(key);
    const response=directorJson({ok:true,expiresAt:until},200,{'Set-Cookie':setAuthCookie(directorCookie,session)});
    response.headers.append('Set-Cookie',setAuthCookie(challengeCookie,'',0));
    return response;
  }
  return directorJson({code:'retry'},409);
}
async function directorAuthApi(request,env,action) {
  if(!env.HR_WORKSPACE_KEY||!env.HR_DIRECTOR_UID||!env.BUCKET)return directorJson({code:'unavailable'},503);
  const config=await readDirectorConfig(env);
  if(request.method==='GET'&&action==='status'){
    const session=await directorSession(request,env,config);
    const live=session&&await realDirectorData(env)&&session.row.until>Date.now();
    return directorJson({configured:!!config,authenticated:!!live,remaining:live?Math.max(0,session.row.until-Date.now()):0});
  }
  if(request.method==='GET'&&action==='setup'){
    if(ownerStatus(request,env)!==200)return directorJson({code:'owner'},403);
    const data=await realDirectorData(env);
    if(!data)return directorJson({code:'director'},403);
    const e=data.users.find(u=>u.id===env.HR_DIRECTOR_UID);
    const phone=directorMobile(data.employees.find(p=>p.id===e.employeeId)?.phone);
    return directorJson({configured:!!config,phoneHint:phone?'••• '+phone.slice(-3):'',hasProvider:!!savedOfficeSettings(data)});
  }
  if(request.method!=='POST')return reply(null,405);
  const input=await simInput(request,3072);
  if(!input||typeof input!=='object'||Array.isArray(input))return directorJson({code:'input'},403);
  if(action==='request'||action==='setup')return startDirectorChallenge(request,env,input,config,action==='setup');
  if(action==='verify')return confirmDirectorCode(request,env,input,config);
  if(action==='logout'){
    const token=authCookie(request,directorCookie);
    if(token)await env.BUCKET.delete('director-auth/v1/sessions/'+token);
    return directorJson({ok:true},200,{'Set-Cookie':setAuthCookie(directorCookie,'',0)});
  }
  if(action==='activity')return renewDirectorLease(env,input,()=>directorSession(request,env,config));
  return reply(null,404);
}


async function renewDirectorLease(env,input,getSession){
  if(!Number.isFinite(input.age)||input.age<0||input.age>directorIdleMs)return directorJson({code:'input'},422);
  for(let i=0;i<4;i++){
    const session=await getSession();
    if(!session)return directorJson({code:'expired'},401);
    const now=Date.now(),until=Math.max(session.row.until,now-input.age+directorIdleMs);
    if(until===session.row.until||await env.BUCKET.put(session.key,JSON.stringify({...session.row,until}),conditional(session.object)))
      return directorJson({remaining:Math.max(0,until-Date.now())});
  }
  return directorJson({code:'retry'},409);
}
