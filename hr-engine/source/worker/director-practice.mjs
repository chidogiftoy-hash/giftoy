// A shared director demonstration has its own identity, storage and mailbox.
// Its fixed code is a simulation input. It is never submitted to an SMS provider.
const practicePhone = '+995551766669';
const practiceCode = '1234';
const practicePrefix = 'director-practice/v1/';
const practiceWorkspace = practicePrefix+'workspace';
const practiceEmployee = 'practice-director';
const practiceCookie = '__Host-chido-practice';
const practiceTicket = '__Host-chido-practice-code';

async function practiceSession(request,env) {
  const token=authCookie(request,practiceCookie);
  if(!token)return null;
  const key=practicePrefix+'sessions/'+token;
  const object=await env.BUCKET.get(key),row=object&&await object.json();
  return row?.type==='practice-director'&&row.employeeId===practiceEmployee&&row.until>Date.now()?{key,object,row}:null;
}

async function practiceAuth(request,env,action){
  if(!env.BUCKET||!env.HR_WORKSPACE_KEY)return directorJson({code:'unavailable'},503);
  if(action==='status'&&request.method==='GET'){
    const session=await practiceSession(request,env);
    return directorJson({authenticated:!!session,remaining:session?Math.max(0,session.row.until-Date.now()):0});
  }
  if(request.method!=='POST')return reply(null,405);
  const input=await simInput(request,1024);
  if(!input||typeof input!=='object'||Array.isArray(input))return directorJson({code:'input'},403);
  if(action==='request'){
    if(Object.hasOwn(input,'phone')&&directorMobile(input.phone)!==practicePhone)return directorJson({code:'phone'},422);
    const token=authCookie(request,practiceTicket);
    const current=token&&await env.BUCKET.get(practicePrefix+'tickets/'+token);
    const fresh=current&&(await current.json()).until>Date.now();
    const id=fresh?token:opaqueId();
    if(!fresh)await env.BUCKET.put(practicePrefix+'tickets/'+id,JSON.stringify({until:Date.now()+directorChallengeMs}));
    return directorJson({simulated:true,code:practiceCode},200,{'Set-Cookie':setAuthCookie(practiceTicket,id,directorChallengeMs/1000)});
  }
  if(action==='verify'){
    const id=authCookie(request,practiceTicket);
    if(!id)return directorJson({code:'invalid_code'},401);
    const key=practicePrefix+'tickets/'+id,object=await env.BUCKET.get(key);
    const row=object&&await object.json();
    if(!row||row.until<=Date.now())return directorJson({code:'invalid_code'},401);
    const locked=()=>directorJson({code:'rate'},429,{'Retry-After':String(Math.max(1,Math.ceil((row.until-Date.now())/1000)))});
    if(row.failures>=5)return locked();
    if(input.code!==practiceCode){
      const failures=(row.failures||0)+1;
      if(!await env.BUCKET.put(key,JSON.stringify({...row,failures}),conditional(object)))return directorJson({code:'invalid_code'},409);
      return failures>=5?locked():directorJson({code:'invalid_code'},401);
    }
    if(!await env.BUCKET.put(key,'{"until":0}',conditional(object)))return directorJson({code:'invalid_code'},401);
    const token=opaqueId(),tag=crypto.randomUUID(),until=Date.now()+directorIdleMs;
    await env.BUCKET.put(practicePrefix+'sessions/'+token,JSON.stringify({type:'practice-director',employeeId:practiceEmployee,tag,viewKey:tag,until}),conditional(null));
    await env.BUCKET.delete(key);
    const r=directorJson({ok:true},200,{'Set-Cookie':setAuthCookie(practiceCookie,token)});
    r.headers.append('Set-Cookie',setAuthCookie(practiceTicket,'',0));
    return r;
  }
  if(action==='activity')return renewDirectorLease(env,input,()=>practiceSession(request,env));
  if(action==='logout'){
    const token=authCookie(request,practiceCookie),ticket=authCookie(request,practiceTicket);
    if(token)await env.BUCKET.delete(practicePrefix+'sessions/'+token);
    if(ticket)await env.BUCKET.delete(practicePrefix+'tickets/'+ticket);
    const r=directorJson({ok:true},200,{'Set-Cookie':setAuthCookie(practiceCookie,'',0)});
    r.headers.append('Set-Cookie',setAuthCookie(practiceTicket,'',0));
    return r;
  }
  return reply(null,404);
}

// Only fictional identities are used with the shared code. The assigned-employee
// simulation retains its existing roster, credentials, records and private mail.
async function practiceState(env){
  const current=await env.BUCKET.get(practiceWorkspace);
  if(current)return current;
  const first=['გიორგი','თამარ','ნინო','ლუკა','მარიამ','ანა','ირაკლი','სალომე','დავით','ნია','ელენე','ლევან'];
  const last=['მაისურაძე','მინდელი','კალანდაძე','ლომიძე','ტყეშელაშვილი','სიხარულიძე','ახვლედიანი'];
  const types=['დირექტორი','მენეჯერი','კონსულტანტი'];
  const source={settings:[{id:'main',directorId:practiceEmployee}],positions:types.map((name,i)=>({id:'practice-position-'+i,name})),
    units:['ცენტრალური ოფისი','ჩრდილოეთის ფილიალი','სამხრეთის ფილიალი','აღმოსავლეთის ფილიალი','დასავლეთის ფილიალი'].map((name,i)=>({id:'practice-unit-'+i,name,type:i?'branch':'org'})),
    employees:[],users:[]};
  for(let i=0;i<first.length*last.length;i++){
    const unit=i===0?0:(i-1)%4+1,id=i?'practice-person-'+i:practiceEmployee,level=i===0?0:i<=4?1:2;
    source.employees.push({id,firstName:first[i%first.length],lastName:i===0?'ბერიძე':last[Math.floor(i/first.length)],unitId:'practice-unit-'+unit,
      managerId:level===2?'practice-person-'+unit:level===1?practiceEmployee:null,positionId:'practice-position-'+level,status:'active'});
    source.users.push({id:'practice-user-'+i,employeeId:id,role:['admin','manager','employee'][level],active:true});
  }
  // Entry is by the shared director SMS only. Do not generate individual
  // credentials that might be mistaken for the assigned employees' logins.
  const entries=source.employees.map((e,i)=>({e,user:source.users[i]}));
  const state=await initialSimulation(source,{main:source.settings[0],entries,logins:new Map()},null,simulationDay());
  await env.BUCKET.put(practiceWorkspace,JSON.stringify(state),conditional(null));
  // R2 put() returns metadata only; the caller needs a readable object.
  return env.BUCKET.get(practiceWorkspace);
}

async function seedPracticeLetters(env){
  const box='practice',prefix=mailPrefix(box),marker=prefix+'examples';
  if(await env.BUCKET.get(marker))return;
  const keys=await getMailKeys(env,box);
  const pub=await crypto.subtle.importKey('spki',bytes(keys.pub),{name:'RSA-OAEP',hash:'SHA-256'},false,['encrypt']);
  const examples=[
    {id:'f1214ec4-d215-4a13-9e20-a922331391a1',anon:false,text:'დღის ცვლამ მარაგი გადაამოწმა. გთხოვთ, შემდეგი ცვლისთვის გადაბარების დრო დაგვიდასტუროთ.'},
    {id:'c1b60087-0fad-4f21-bca5-4a3d2ac12902',anon:true,text:'შესვენების განრიგის წინასწარ გამოქვეყნება გუნდს დღის უკეთ დაგეგმვაში დაგვეხმარება.'}
  ];
  for(const example of examples){
    const path=prefix+'messages/'+example.id;
    if(await env.BUCKET.get(path))continue;
    const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt']);
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,authText.encode(JSON.stringify({text:example.text})));
    const wk=await crypto.subtle.encrypt({name:'RSA-OAEP'},pub,await crypto.subtle.exportKey('raw',key));
    const sent=await postLetter(env,box,{id:example.id,anon:example.anon,once:false,iv:base64Bytes(iv),ct:base64Bytes(ct),wk:base64Bytes(wk),keyId:keys.id,pictures:[]},
      {name:'თამარ მაისურაძე',unit:'ჩრდილოეთის ფილიალი'});
    if(!sent.ok&&!await env.BUCKET.get(path))throw Error('Example unavailable');
  }
  await env.BUCKET.put(marker,JSON.stringify({version:1}),conditional(null));
}
