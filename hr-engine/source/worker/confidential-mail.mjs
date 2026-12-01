// Each hosted workspace has a public encryption key. Only an SMS-authorized director
// can ask for the content key of a particular letter. The RSA private key stays on the server.
const mailPrefix = space => 'confidential-mail/v1/'+space+'/';
const mailBoxId = /^[a-zA-Z0-9_.:-]{1,128}$/;
const newLetterId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
async function getMailKeys(env,space) {
  const name=mailPrefix(space)+'key',old=await env.BUCKET.get(name);
  if(old)return old.json();
  const pair=await crypto.subtle.generateKey({name:'RSA-OAEP',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']);
  const pub=base64Bytes(await crypto.subtle.exportKey('spki',pair.publicKey));
  const pk=base64Bytes(await crypto.subtle.exportKey('pkcs8',pair.privateKey));
  const key={id:crypto.randomUUID(),pub,sealed:await sealPrivate(env,'mail key '+space,pk)};
  if(await env.BUCKET.put(name,JSON.stringify(key),conditional(null)))return key;
  return (await env.BUCKET.get(name)).json();
}
async function mailActor(request,env,space) {
  if(space==='practice'){
    if(await practiceSession(request,env))return {name:'სიმულაციის მონაწილე',unit:''};
    const participant=await simSession(request,env);
    if(!participant)return null;
    const stored=await env.BUCKET.get(simulationKey);
    const data=stored&&(await stored.json()).data;
    return data&&simScope(data,participant.employeeId)?{name:'სიმულაციის მონაწილე',unit:''}:null;
  }
  if(space==='work'){
    if((await directorAccess(request,env)).status!==200)return null;
    const data=await realDirectorData(env);
    return data&&mailPerson(data,data.users.find(u=>u.id===env.HR_DIRECTOR_UID).employeeId);
  }
  const session=await simSession(request,env);
  if(!session)return null;
  const stored=await env.BUCKET.get(simulationKey),root=stored&&await stored.json();
  if(!root||!simScope(root.data,session.employeeId))return null;
  return mailPerson(root.data,session.employeeId);
}
function mailPerson(data,id){
  const e=data.employees.find(p=>p.id===id);
  if(!e)return null;
  return {name:[e.firstName,e.lastName].filter(Boolean).join(' '),unit:data.units?.find(u=>u.id===e.unitId)?.name||''};
}
function mailEnvelope(part,max){
  const good=(v,min,limit)=>typeof v==='string'&&v.length>=min&&v.length<=limit&&v.length%4===0&&/^[A-Za-z0-9+/]+={0,2}$/.test(v);
  return part&&good(part.iv,16,16)&&good(part.ct,24,max);
}
function mailMeta(row){
  return {id:row.id,at:row.at,status:row.status,once:!!row.once,anon:!!row.anon,np:row.np||0,readAt:row.readAt||'',legacy:!!row.legacy};
}
function mailStorageOptions(row,object){
  const m=mailMeta(row);
  return {...conditional(object),customMetadata:{at:m.at,status:m.status,once:String(m.once),anon:String(m.anon),np:String(m.np),readAt:m.readAt}};
}
async function legacyData(env,space){
  const object=await env.BUCKET.get(space==='work'?latestKey:simulationKey);
  const root=object?await object.json():space==='work'?await seed(env):null;
  return {object,root,data:space==='work'?root:root?.data};
}
async function listLetters(env,space){
  const prefix=mailPrefix(space)+'messages/',rows=[];
  let cursor;
  do{
    const page=await env.BUCKET.list({prefix,cursor,include:['customMetadata'],limit:1000});
    for(const file of page.objects){
      const m=file.customMetadata||{};
      if(m.status==='deleted'||(m.status==='read'&&m.once==='true'))continue;
      rows.push(mailMeta({id:file.key.slice(prefix.length),at:m.at,status:m.status,once:m.once==='true',anon:m.anon==='true',np:Number(m.np)||0,readAt:m.readAt}));
    }
    cursor=page.truncated?page.cursor:null;
  }while(cursor);
  const sortLetters=()=>rows.sort((a,b)=>String(b.at||'').localeCompare(String(a.at||''))||a.id.localeCompare(b.id));
  if(space==='practice')return {letters:sortLetters(),needsImport:false};
  const {data}=await legacyData(env,space);
  const legacy=(data?.dmsgs||[]).filter(r=>r.ct&&r.wk&&mailBoxId.test(r.id));
  for(const row of legacy)rows.push(mailMeta({...row,legacy:true}));
  const sourceKey=data?.settings?.find(s=>s.id==='main')?.dirKey;
  let needsImport=false;
  if(legacy.length&&sourceKey?.pub){
    const prior=await env.BUCKET.get(mailPrefix(space)+'legacy-key'),saved=prior&&await prior.json();
    needsImport=!saved||saved.pub!==sourceKey.pub;
  }
  return {letters:sortLetters(),needsImport};
}
async function migrateMailKey(env,space,input){
  const {data}=await legacyData(env,space),key=data?.settings?.find(s=>s.id==='main')?.dirKey;
  if(!key?.enc||!key.pub)return directorJson({code:'legacy_missing'},409);
  if(typeof input.privateKey!=='string'||input.privateKey.length>8192||input.pub!==key.pub)return directorJson({code:'legacy_key'},422);
  let pk;
  try{
    pk=bytes(input.privateKey);
    const rsa={name:'RSA-OAEP',hash:'SHA-256'};
    const pri=await crypto.subtle.importKey('pkcs8',pk,rsa,false,['decrypt']);
    const pub=await crypto.subtle.importKey('spki',bytes(key.pub),rsa,false,['encrypt']);
    const nonce=crypto.getRandomValues(new Uint8Array(32));
    const proof=await crypto.subtle.decrypt(rsa,pri,await crypto.subtle.encrypt(rsa,pub,nonce));
    if(base64Bytes(proof)!==base64Bytes(nonce))throw Error('key');
  }catch{return directorJson({code:'legacy_pin'},422)}
  const name=mailPrefix(space)+'legacy-key',old=await env.BUCKET.get(name);
  const row={pub:key.pub,sealed:await sealPrivate(env,'mail legacy '+space,base64Bytes(pk))};
  if(!await env.BUCKET.put(name,JSON.stringify(row),conditional(old)))return directorJson({code:'retry'},409);
  return directorJson({ok:true});
}
async function postLetter(env,space,input,actor){
  if(!newLetterId.test(input.id||'')||!mailEnvelope(input,128000)||typeof input.once!=='boolean'||typeof input.anon!=='boolean'||
     typeof input.wk!=='string'||input.wk.length!==344||!/^[A-Za-z0-9+/]+={0,2}$/.test(input.wk)||
     !Array.isArray(input.pictures)||input.pictures.length>4||!input.pictures.every(pic=>mailEnvelope(pic,950000)))return directorJson({code:'letter'},422);
  const keys=await getMailKeys(env,space);
  if(keys.id!==input.keyId)return directorJson({code:'changed_key'},409);
  const name=mailPrefix(space)+'messages/'+input.id;
  const proof=base64Bytes(await crypto.subtle.digest('SHA-256',authText.encode(JSON.stringify([input.wk,input.iv,input.ct,input.pictures,input.once,input.anon]))));
  const row={id:input.id,at:new Date().toISOString(),status:'sent',keyId:keys.id,wk:input.wk,iv:input.iv,ct:input.ct,proof,
    once:input.once,anon:input.anon,np:input.pictures.length,pictures:input.pictures.map(p=>({iv:p.iv,ct:p.ct})),
    ...(input.anon?{}:{author:await sealPrivate(env,'mail author '+space,actor)})};
  if(!await env.BUCKET.put(name,JSON.stringify(row),mailStorageOptions(row,null))){
    const old=await env.BUCKET.get(name),other=old&&await old.json();
    if(other?.proof!==proof)return directorJson({code:'conflict'},409);
  }
  return directorJson({ok:true},201);
}
async function letterOperation(env,space,action,input,session){
  if(!mailBoxId.test(input.id||'')||!newLetterId.test(input.openId||'')&&action!=='remove')return directorJson({code:'letter'},422);
  if(space==='practice'&&input.legacy===true)return directorJson({code:'gone'},404);
  const legacy=input.legacy===true, name=legacy?(space==='work'?latestKey:simulationKey):mailPrefix(space)+'messages/'+input.id;
  for(let attempt=0;attempt<4;attempt++){
    const object=await env.BUCKET.get(name);
    const root=object?await object.json():legacy&&space==='work'?await seed(env):null;
    const data=legacy?(space==='work'?root:root?.data):null;
    const row=legacy?data?.dmsgs?.find(r=>r.id===input.id):root;
    if(!row||row.status==='deleted')return directorJson({code:'gone'},404);
    const match=row.claim?.open===input.openId&&row.claim?.tag===session.row.tag;
    let out=null, next=row;
    if(action==='open'){
      if(!row.ct||!row.wk)return directorJson({code:'consumed'},410);
      if(row.once&&row.claim?.until>Date.now()&&!match)return directorJson({code:'in_use'},409);
      const key=legacy?await env.BUCKET.get(mailPrefix(space)+'legacy-key').then(o=>o&&o.json()):await getMailKeys(env,space);
      if(!key)return directorJson({code:'legacy_key'},409);
      let raw;
      try{
        const pk=await openPrivate(env,(legacy?'mail legacy ':'mail key ')+space,key.sealed);
        const rsa=await crypto.subtle.importKey('pkcs8',bytes(pk),{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);
        raw=await crypto.subtle.decrypt({name:'RSA-OAEP'},rsa,bytes(row.wk));
      }catch{return directorJson({code:legacy?'legacy_key':'letter'},409)}
      const pictures=legacy?(data.dpics||[]).filter(p=>p.mid===row.id).sort((x,y)=>String(x.id).localeCompare(y.id)):row.pictures||[];
      const author=!row.anon&&row.author?await openPrivate(env,'mail author '+space,row.author):null;
      out={key:base64Bytes(raw),iv:row.iv,ct:row.ct,pictures:pictures.map(({iv,ct})=>({iv,ct})),author,meta:mailMeta(row)};
      if(row.once&&!match)next={...row,claim:{open:input.openId,tag:session.row.tag,until:session.row.until}};
    }else if(action==='seen'){
      if(!row.ct){
        if(row.status==='read'&&row.lastOpen===input.openId&&row.lastTag===session.row.tag)return directorJson({ok:true});
        return directorJson({code:'consumed'},410);
      }
      if(row.once&&!match)return directorJson({code:'in_use'},409);
      if(row.once)next={id:row.id,status:'read',at:row.at,readAt:new Date().toISOString(),once:true,anon:!!row.anon,lastOpen:input.openId,lastTag:session.row.tag};
      else if(row.status!=='read')next={...row,status:'read',readAt:new Date().toISOString()};
    }else if(action==='remove'){
      next={id:row.id,at:row.at,status:'deleted'};
    }else return reply(null,404);
    // A slow decryption cannot return a key after the director has signed out or timed out.
    const live=await env.BUCKET.get(session.key),lease=live&&await live.json();
    if(!lease||lease.tag!==session.row.tag||lease.until<=Date.now())return directorJson({code:'expired'},401);
    if(next!==row){
      if(legacy){
        data.dmsgs=action==='remove'?data.dmsgs.filter(r=>r.id!==row.id):data.dmsgs.map(r=>r.id===row.id?next:r);
        if(action==='remove'||row.once&&action==='seen')data.dpics=(data.dpics||[]).filter(p=>p.mid!==row.id);
        if(!await env.BUCKET.put(name,JSON.stringify(root),conditional(object)))continue;
      }else if(!await env.BUCKET.put(name,JSON.stringify(next),mailStorageOptions(next,object)))continue;
    }
    return directorJson(out||{ok:true});
  }
  return directorJson({code:'retry'},409);
}
async function confidentialApi(request,env,space,action){
  if(!['work','training','practice'].includes(space)||!env.BUCKET||!env.HR_WORKSPACE_KEY)return reply(null,404);
  if(action==='key'||action==='send'){
    const actor=await mailActor(request,env,space);
    if(!actor)return directorJson({code:'signin'},401);
    if(action==='key'&&request.method==='GET'){
      const key=await getMailKeys(env,space);return directorJson({id:key.id,pub:key.pub});
    }
    if(action==='send'&&request.method==='POST'){
      const input=await simInput(request,4000000);
      return input?postLetter(env,space,input,actor):directorJson({code:'letter'},422);
    }
    return reply(null,405);
  }
  const practice=space==='practice';
  if(practice&&['archive-key','import'].includes(action))return reply(null,404);
  const config=practice?null:await readDirectorConfig(env);
  const getSession=()=>practice?practiceSession(request,env):directorSession(request,env,config);
  const session=await getSession();
  if(!session||!practice&&!await realDirectorData(env))return directorJson({code:'sms_required'},401);
  if(request.method==='GET'&&action==='list'){
    if(practice)await seedPracticeLetters(env);
    const data=await listLetters(env,space);
    return await getSession()?directorJson(data):directorJson({code:'expired'},401);
  }
  if(request.method==='GET'&&action==='archive-key'){
    const {data}=await legacyData(env,space),main=data?.settings?.find(s=>s.id==='main'),k=main?.dirKey;
    if(!k?.pub||!k.enc)return directorJson({code:'legacy_missing'},404);
    const phone=data.employees?.find(e=>e.id===main.directorId)?.phone||'';
    return directorJson({pub:k.pub,enc:k.enc,iv:k.iv,salt:k.salt,sms:k.sms||null,trainingKey:k.test===true,phone});
  }
  if(request.method!=='POST')return reply(null,405);
  const input=await simInput(request,2048);
  if(!input)return directorJson({code:'input'},403);
  if(action==='import')return migrateMailKey(env,space,input);
  return letterOperation(env,space,action,input,session);
}
// Generic HR data views never distribute letter payloads or legacy key wrappers.
function publicMailSetting(row) {
  if(row?.id!=='main'||!Object.hasOwn(row,'dirKey'))return row;
  const {dirKey,...rest}=row;return rest;
}
function protectedMailTable(name){return name==='dmsgs'||name==='dpics'}
function ordinaryDirectorView(data) {
  const view={...data,settings:(data.settings||[]).map(publicMailSetting)};
  for(const name of ['dmsgs','dpics'])if(name in view)view[name]=[];
  return view;
}

