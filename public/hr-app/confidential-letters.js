// Hosted workspaces use the same letter design with a server-backed, SMS-protected inbox.
(() => {
  'use strict';
  const training=location.pathname==='/hr/training',practice=location.pathname==='/hr/director-demo';
  if(!training&&!practice&&location.pathname!=='/hr/director')return;
  const entrySpace=practice?'practice':training?'training':'work',cryptoApi=crypto.subtle,codec=new TextEncoder(),decoder=new TextDecoder();
  const homeFor=space=>'/hr/director'+(space==='training'?'?mail=training':'')+'#dletter';
  const loginFor=space=>space==='practice'?'/hr/director/demo':'/hr/director/sign-in?mode=work&next='+encodeURIComponent(homeFor(space));
  let space=practice?'practice':training||new URLSearchParams(location.search).get('mail')==='training'?'training':'all';
  let destination=entrySpace,writing=false;
  let list=null,loading=false,busy=false,message=null,error='',archive=false,locked=false,openToken=null,pending=null,version=0,actor='';
  const binary=value=>Uint8Array.from(atob(value),c=>c.charCodeAt(0));
  function b64(value){
    const b=new Uint8Array(value);let s='';
    for(let i=0;i<b.length;i+=16384)s+=String.fromCharCode(...b.subarray(i,i+16384));
    return btoa(s);
  }
  const date=s=>{const t=new Date(s);return Number.isNaN(t.getTime())?'':t.toLocaleString('ka-GE',{timeZone:'Asia/Tbilisi',dateStyle:'medium',timeStyle:'short'})};
  const why=e=>({legacy_key:'ძველი არქივის გასახსნელად დააკავშირე მისი გასაღები.',legacy_pin:'ნომერი ან ძველი PIN არასწორია.',expired:'სესიის დრო ამოიწურა.',in_use:'ერთჯერადი წერილი უკვე იხსნება სხვა ფანჯარაში.',consumed:'ერთჯერადი წერილი უკვე წაკითხულია.',gone:'წერილი აღარ არის ყუთში.',signin:'წერილის გასაგზავნად შედი შენს ანგარიშში.',letter:'წერილი ვერ დამუშავდა. შეამოწმე მისი და ფოტოების ზომა.'}[e.code]||'კავშირი ვერ დამყარდა. სცადე ხელახლა.');
  async function api(action,body,which=space){
    const headers=body?{'Content-Type':'application/json'}:{};
    const token=training&&window.HRTrialSession?.current()?.token;if(token)headers.Authorization='Bearer '+token;
    const r=await fetch('/hr/api/letters/'+which+'/'+action,{method:body?'POST':'GET',credentials:'same-origin',cache:'no-store',headers,body:body?JSON.stringify(body):undefined});
    const result=await r.json();
    if(!r.ok){const e=Error();e.code=result.code;throw e}return result;
  }
  function clear(){++version;message=null;list=null;openToken=null;error='';locked=false;loading=false;busy=false;archive=false;writing=false;destination=entrySpace}
  function active(){return !!S.me&&!S.viewAs&&!S.readOnly}
  function repaint(){if(S.me&&(S.view==='dletter'||document.querySelector('.dl[data-hosted]')))render()}
  window.addEventListener('hr-director-closed',()=>{clear();pending=null;S._dlDraft='';S._dlPics=[]});
  const previousGo=go;
  go=function(view){
    if(view!=='dletter'&&(S.view==='dletter'||document.querySelector('.dl[data-hosted]')))clear();
    return previousGo.apply(this,arguments);
  };
  const boxLabel=scope=>scope==='training'?'თანამშრომლების სიმულაციური სივრცე':'სამუშაო სივრცე';
  async function readList(){
    if(loading||training||!active()||locked)return;
    const current=version;loading=true;error='';
    try{
      const boxes=space==='all'?['training','work']:[space];
      const results=await Promise.all(boxes.map(async box=>({...await api('list',null,box),box})));
      if(current===version)list={letters:results.flatMap(r=>r.letters.map(m=>({...m,box:r.box}))).sort((a,b)=>b.at.localeCompare(a.at)),imports:results.filter(r=>r.needsImport).map(r=>r.box)};
    }
    catch(e){if(current===version){locked=e.code==='sms_required';error=locked?'':why(e)}}
    finally{if(current===version){loading=false;repaint()}}
  }
  function picker(){
    return '<label class="dl-tl" for="letter-space">წერილების ყუთი</label><select id="letter-space" class="dl-top" onchange="HRLetters.select(this.value)">'+
      [['all','ყველა წერილი'],['work',boxLabel('work')],['training',boxLabel('training')]].map(([v,l])=>'<option value="'+v+'"'+(space===v?' selected':'')+'>'+l+'</option>').join('')+'</select>';
  }
  const practiceReaders='ამ ყუთის წერილებს სიმულაციური კოდით შესული მონაწილეები კითხულობენ. აქ მხოლოდ გამოგონილი ინფორმაცია ჩაწერე.';
  function recipient(){
    if(!training)return '';
    return '<label class="dl-tl" for="letter-recipient">მიმღები</label><select id="letter-recipient" class="dl-top" onchange="HRLetters.recipient(this.value)"'+(busy?' disabled':'')+'><option value="training">მხოლოდ დირექტორი</option><option value="practice"'+(destination==='practice'?' selected':'')+'>სიმულაციური ყუთი</option></select>';
  }
  function composer(){
    const topic=S._dlTopic||FB_TOPICS[0][0];
    return '<div class="card dl-w">'+recipient()+'<label class="dl-tl" for="dltop">თემა</label><select id="dltop" class="dl-top" onchange="S._dlTopic=this.value">'+FB_TOPICS.map(([k,l])=>'<option value="'+esc(k)+'"'+(topic===k?' selected':'')+'>'+esc(l)+'</option>').join('')+
      '</select><textarea id="dlt" class="xt-ta" rows="6" maxlength="12000" aria-label="წერილი" placeholder="რისი გაზიარება გინდა დირექტორისთვის?" oninput="S._dlDraft=this.value">'+esc(S._dlDraft||'')+'</textarea>'+dlPicker()+
      '<div class="dl-opts"><div class="sx-opt"><div><strong>ანონიმურად</strong><div class="small muted">გამგზავნის სახელი დაიმალება.</div></div>'+sxSw(!!S._dlAnon,'S._dlAnon=!S._dlAnon;render()','ანონიმურად')+'</div><div class="sx-opt"><div><strong>ერთჯერადი</strong><div class="small muted">წაკითხვის შემდეგ წერილი და ფოტოები წაიშლება.</div></div>'+sxSw(!!S._dlOnce,'S._dlOnce=!S._dlOnce;render()','ერთჯერადი')+'</div></div>'+
      (error?'<p role="alert">'+esc(error)+'</p>':'')+'<button class="btn primary dl-send" type="button" onclick="HRLetters.send()"'+(busy?' disabled':'')+'>'+LOCK_IC+(busy?'იგზავნება…':'დაშიფრული გაგზავნა')+'</button>'+(practice&&writing?'<button class="btn" onclick="HRLetters.back()">წერილების სიაში დაბრუნება</button>':'')+'</div>';
  }
  async function encryptPart(key,text){
    const iv=crypto.getRandomValues(new Uint8Array(12));
    return {ct:b64(await cryptoApi.encrypt({name:'AES-GCM',iv},key,codec.encode(text))),iv:b64(iv)};
  }
  async function send(){
    if(!active()||busy)return;
    const draft={text:(S._dlDraft||'').trim(),topic:S._dlTopic||FB_TOPICS[0][0],pictures:[...(S._dlPics||[])],anon:!!S._dlAnon,once:!!S._dlOnce};
    if(!draft.text&&!draft.pictures.length){toast('დაწერე წერილი ან დაამატე ფოტო');return}
    const current=version,target=destination,key=JSON.stringify([S.me.id,target,draft]);
    busy=true;error='';repaint();
    try{
      if(pending?.key!==key){
        const box=await api('key',null,target);
        const pub=await cryptoApi.importKey('spki',binary(box.pub),{name:'RSA-OAEP',hash:'SHA-256'},false,['encrypt']);
        const aes=await cryptoApi.generateKey({name:'AES-GCM',length:256},true,['encrypt']);
        const wk=b64(await cryptoApi.encrypt({name:'RSA-OAEP'},pub,await cryptoApi.exportKey('raw',aes)));
        const part=await encryptPart(aes,JSON.stringify({text:draft.text,topic:draft.topic}));
        const pictures=await Promise.all(draft.pictures.map(p=>encryptPart(aes,p)));
        if(current!==version)return;
        pending={key,body:{id:crypto.randomUUID(),keyId:box.id,wk,...part,pictures,anon:draft.anon,once:draft.once}};
      }
      await api('send',pending.body,target);
      if(current!==version)return;
      S._dlPics=[];S._dlAnon=false;S._dlOnce=false;S._dlDraft='';S._dlTopic='';pending=null;
      if(target==='practice'){writing=false;list=null;archive=false;toast('წერილი სიმულაციურ ყუთში დაშიფრულად გაიგზავნა')}else{dlResult(true)}
    }catch(e){if(current===version){if(e.code==='changed_key')pending=null;error=why(e)}}
    finally{if(current===version){busy=false;repaint()}}
  }
  function showLetter(){
    const m=message,b=m.body;
    return '<div class="card dl-open">'+(b.topic?'<span class="pill n dl-tpill">'+esc(fbTopic(b.topic))+'</span>':'')+'<div class="dl-mt"><b>'+esc(m.meta.anon?'ანონიმური წერილი':m.author?.name||b.name||'თანამშრომელი')+'</b><span>'+esc(date(m.meta.at))+'</span></div>'+
      (!m.meta.anon?'<div class="small muted">'+esc(m.author?.unit||b.unit||'')+'</div>':'')+'<div class="dl-tx big">'+esc(b.text||'')+'</div><div class="dl-pv">'+m.pictures.map((p,i)=>'<img src="'+esc(p)+'" alt="ფოტო '+(i+1)+'">').join('')+'</div>'+
      (m.meta.once?'<p class="small muted">ერთჯერადი წერილი დახურვის შემდეგ აღარ გაიხსნება.</p>':'')+'<button type="button" class="btn primary dl-send" onclick="HRLetters.back()">წერილების სიაში დაბრუნება</button></div>';
  }
  function archiveForm(box){
    return '<details><summary>ძველი წერილების დაკავშირება · '+esc(boxLabel(box))+'</summary><p class="small muted">ადრინდელი PIN-ით დაცული არქივი ერთხელ დააკავშირე. შემდეგ წერილები SMS სესიიდან გაიხსნება.</p><form data-box="'+box+'" onsubmit="event.preventDefault();HRLetters.migrate(this)">'+
      '<label class="dl-tl">არქივის თავდაპირველი ნომერი<input class="sx-in" name="phone" type="tel" autocomplete="off" required></label><label class="dl-tl">არქივის ძველი PIN<input class="sx-in" name="pin" type="password" inputmode="numeric" autocomplete="off" required></label><button class="btn" type="submit">არქივის დაკავშირება</button></form></details>';
  }
  function inbox(){
    if(training||locked)return '<div class="card dl-w"><a class="btn primary dl-send" href="'+esc(loginFor(space))+'">'+LOCK_IC+'დირექტორის SMS შესვლა</a>'+(training?'<a class="btn" href="/hr/director/demo">სიმულაციური ყუთის გახსნა</a>':'')+'</div>';
    if(message)return showLetter();
    if(practice&&writing)return composer();
    if(!list&&!loading&&!error){loading=true;queueMicrotask(()=>{loading=false;readList()})}
    let h='<div class="card dl-w">'+(practice?'<button type="button" class="btn primary" onclick="HRLetters.write()">წერილის დაწერა</button>':picker());
    if(error)h+='<p role="alert">'+esc(error)+'</p><button class="btn" onclick="HRLetters.refresh()">ხელახლა ცდა</button>';
    if(!list)return h+(loading?'<p class="small muted" role="status">წერილები იტვირთება…</p>':'')+'</div>';
    const rows=list.letters,unread=rows.filter(r=>r.status!=='read'),read=rows.filter(r=>r.status==='read');
    h+='<div class="dl-mt"><button class="btn" aria-pressed="'+!archive+'" onclick="HRLetters.tab(false)">ახალი ('+unread.length+')</button><button class="btn" aria-pressed="'+archive+'" onclick="HRLetters.tab(true)">წაკითხული ('+read.length+')</button></div><div class="dl-list">';
    for(const m of (archive?read:unread)){
      const i=rows.indexOf(m);
      h+='<div class="dl-mrow"><button class="dl-m btnlike" onclick="HRLetters.open('+i+')"'+(busy?' disabled':'')+'><b>'+(m.anon?'ანონიმური წერილი':'წერილი')+(m.once?' · ერთჯერადი':'')+'</b><span>'+esc(date(m.at))+(space==='all'?' · '+esc(boxLabel(m.box)):'')+(m.np?' · '+m.np+' ფოტო':'')+'</span></button><button class="dl-del" aria-label="წერილის წაშლა" onclick="HRLetters.remove('+i+')">🗑</button></div>';
    }
    if(!(archive?read:unread).length)h+='<p class="small muted">'+(archive?'წაკითხული წერილები არ არის.':'ახალი წერილები არ არის.')+'</p>';
    return h+'</div>'+list.imports.map(archiveForm).join('')+'<button class="btn sm" onclick="HRLetters.refresh()">განახლება</button></div>';
  }
  async function linkArchive(info,phone,pin,wrapper,box){
    const kek=await dlKek(phone,pin,binary(wrapper.salt));
    const pk=await cryptoApi.decrypt({name:'AES-GCM',iv:binary(wrapper.iv)},kek,binary(wrapper.enc));
    await api('import',{privateKey:b64(pk),pub:info.pub},box);
    if(list)list.imports=list.imports.filter(item=>item!==box);
  }
  async function migrate(form){
    if(!active()||busy)return;
    const current=version,phone=form.elements.phone.value,pin=form.elements.pin.value;form.elements.pin.value='';busy=true;
    try{const box=form.dataset.box,info=await api('archive-key',null,box);if(current!==version)return;await linkArchive(info,phone,pin,info,box);if(current===version)error=''}
    catch(e){if(current===version)error=e.code?why(e):'ნომერი ან ძველი PIN არასწორია.'}
    finally{if(current===version){busy=false;repaint()}}
  }
  async function open(index){
    const row=list?.letters[index];if(!row||busy||!active())return;
    const current=version;busy=true;error='';
    if(openToken?.id!==row.id||openToken.legacy!==row.legacy||openToken.box!==row.box)openToken={id:row.id,legacy:row.legacy,box:row.box,openId:crypto.randomUUID()};
    const payload={id:row.id,legacy:row.legacy,openId:openToken.openId};
    try{
      if(row.legacy&&list.imports.includes(row.box)){
        const old=await api('archive-key',null,row.box);
        if(current!==version)return;
        if(old.sms||old.trainingKey)try{await linkArchive(old,old.phone,old.sms?'':'123456',old.sms||old,row.box)}catch{}
      }
      if(current!==version)return;
      if(!openToken.decrypted){
        const r=await api('open',payload,row.box);
        const aes=await cryptoApi.importKey('raw',binary(r.key),'AES-GCM',false,['decrypt']);
        const decrypt=async p=>decoder.decode(await cryptoApi.decrypt({name:'AES-GCM',iv:binary(p.iv)},aes,binary(p.ct)));
        const body=JSON.parse(await decrypt(r)),pictures=await Promise.all(r.pictures.map(decrypt));
        if(current!==version||!active()||!window.HRDirectorIdle?.active)return;
        openToken.decrypted={meta:r.meta,body,author:r.author,pictures:pictures.filter(p=>/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(p))};
      }
      await api('seen',payload,row.box);
      if(current!==version)return;
      message=openToken.decrypted;openToken=null;
    }catch(e){if(current===version){if(e.code==='sms_required'||e.code==='expired')locked=true;error=why(e)}}
    finally{if(current===version){busy=false;repaint()}}
  }
  function remove(index){
    const row=list?.letters[index];if(!row||!active()||busy)return;
    const current=version;
    askYes('წაიშალოს ეს წერილი და მისი ფოტოები?',async()=>{
      if(current!==version||!active())return;
      try{await api('remove',{id:row.id,legacy:row.legacy},row.box);if(current===version)readList()}
      catch(e){if(current===version){error=why(e);repaint()}}
    });
  }
  window.HRLetters={send,open,remove,migrate,refresh:readList,
    write(){if(practice&&!busy){writing=true;error='';repaint()}},
    recipient(value){if(training&&!busy&&['training','practice'].includes(value)){destination=value;pending=null;error='';repaint()}},
    back(){if(busy)return;writing=false;message=null;list=null;error='';readList();repaint()},tab(value){archive=value;error='';repaint()},select(value){if(practice||!['all','work','training'].includes(value))return;clear();space=value;readList();repaint()},unreadCount(){return list?.letters.filter(r=>r.status!=='read').length||0}};
  dletterView=function(){
    if(actor!==S.me?.id){clear();pending=null;actor=S.me?.id}
    const d=empOf(dirId()),reader=isDir()&&S.workspace==='admin';
    const hero='<div class="dl" data-hosted><div class="dl-hero"><span class="dl-hi">'+DL_IC+'</span><div><h2>'+(practice?'სიმულაციური წერილები':'კონფიდენციალური წერილები')+'</h2><p>'+esc(d?empName(d):'დირექტორი')+' · წერილი შენს მოწყობილობაზე იშიფრება. შეგიძლია ანონიმურად გაგზავნა ან ერთჯერადი წაკითხვის არჩევა.</p></div></div>'+dlReaderCard(practice||destination==='practice'?practiceReaders:undefined);
    return hero+(active()?(reader?inbox():composer()):'<div class="card empty">წერილის გასახსნელად შედი საკუთარი ანგარიშით.</div>')+'</div>';
  };
})();
