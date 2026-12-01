// The Worker is authoritative. Page loads, polling and showing a tab only check the existing lease.
(() => {
  'use strict';
  const practice=location.pathname==='/hr/director-demo';
  if(!practice&&!['/hr/director','/hr/appeals'].includes(location.pathname))return;
  const idle=240000,interval=12000;
  let active=false,ending=false,deadline=0,lastEvent=0,lastSent=0,lastAttempt=0,clock,touchTimer,inFlight=false,serial=0,channel,cover;
  try{channel=new BroadcastChannel(practice?'chido-practice-activity':'chido-director-activity')}catch{}
  const signIn=()=>practice?'/hr/director/demo':'/hr/director/sign-in?next='+encodeURIComponent(location.pathname+location.search+location.hash);
  function shield(){
    if(!cover){
      cover=document.createElement('div');cover.setAttribute('role','status');
      cover.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#fbf8f2;color:#332c3f;display:grid;place-content:center;padding:22px;text-align:center;font:16px system-ui';
      cover.textContent='დირექტორის სესია მოწმდება…';
    }
    if(!cover.isConnected)(document.body||document.documentElement).appendChild(cover);
    for(const node of document.querySelectorAll('#app,body>main'))node.setAttribute('data-director-shield','');
    if(!document.getElementById('director-shield-style')){
      const style=document.createElement('style');style.id='director-shield-style';style.textContent='[data-director-shield]{visibility:hidden!important;pointer-events:none!important}';document.head.appendChild(style);
    }
  }
  function reveal(){if(!document.hidden&&!ending){cover?.remove();document.querySelectorAll('[data-director-shield]').forEach(el=>el.removeAttribute('data-director-shield'))}}
  function leave(){
    ending=true;active=false;++serial;clearTimeout(clock);clearTimeout(touchTimer);shield();
    window.dispatchEvent(new Event('hr-director-closed'));location.replace(signIn());
  }
  function schedule(until){
    deadline=until;clearTimeout(clock);
    clock=setTimeout(()=>{shield();check()},Math.max(0,deadline-Date.now()));
  }
  async function call(action,body){
    const response=await fetch('/hr/api/director/'+(practice?'practice':'auth')+'/'+action,{credentials:'same-origin',cache:'no-store',method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
    if(response.status===401||response.status===403)return {authenticated:false};
    if(!response.ok)throw Error('network');return response.json();
  }
  function retry(callback){
    if(ending)return;
    shield();cover.replaceChildren(document.createTextNode('სერვერთან დაკავშირება ვერ მოხერხდა. '));
    const btn=document.createElement('button');btn.textContent='ხელახლა ცდა';btn.onclick=callback;cover.appendChild(btn);
  }
  async function check(){
    if(ending)return;
    const callId=++serial,sent=Date.now();
    try{
      const state=await call('status');
      if(callId!==serial||ending)return;
      if(!state.authenticated){leave();return}
      active=true;schedule(sent+state.remaining);reveal();
    }catch{if(callId===serial)retry(check)}
  }
  async function flush(){
    clearTimeout(touchTimer);
    if(ending||inFlight||!active||lastEvent<=lastSent)return;
    const event=lastEvent,sent=Date.now();inFlight=true;lastAttempt=sent;
    try{
      const state=await call('activity',{age:Math.max(0,sent-event)});
      if(ending)return;
      if(state.authenticated===false){leave();return}
      lastSent=event;++serial;
      schedule(Math.max(deadline,sent+state.remaining));reveal();
      channel?.postMessage({activity:true});
    }catch{if(Date.now()>=deadline)check()}finally{
      inFlight=false;
      if(!ending&&active&&lastEvent>lastSent&&!document.hidden&&Date.now()<deadline)touchTimer=setTimeout(flush,Math.min(interval,Math.max(1000,deadline-Date.now()-2000)));
    }
  }
  function activity(e){
    if(!active||ending||document.hidden||!e.isTrusted||cover?.isConnected)return;
    const now=Date.now();if(now>=deadline){shield();check();return}
    lastEvent=now;
    if(inFlight)return;
    clearTimeout(touchTimer);
    const wait=Math.min(Math.max(0,interval-(now-lastAttempt)),Math.max(0,deadline-now-2500));
    if(!wait)flush();else touchTimer=setTimeout(flush,wait);
  }
  async function logout(){
    ending=true;active=false;++serial;clearTimeout(clock);clearTimeout(touchTimer);shield();window.dispatchEvent(new Event('hr-director-closed'));
    try{await call('logout',{});channel?.postMessage({logout:true});leave()}
    catch{ending=false;retry(logout);ending=true}
  }
  channel?.addEventListener('message',e=>{
    if(!active||ending)return;
    if(e.data?.logout){shield();check()}
    else if(e.data?.activity&&!document.hidden)check();
  });
  const bound=new WeakSet();
  function listen(doc){
    if(!doc||bound.has(doc))return;
    bound.add(doc);
    for(const type of ['pointerdown','pointermove','keydown','input','wheel','touchstart','touchmove','click'])doc.addEventListener(type,activity,{capture:true,passive:true});
    function child(frame){try{listen(frame.contentDocument)}catch{}}
    doc.addEventListener('load',e=>{if(e.target?.tagName==='IFRAME')child(e.target)},true);
    for(const frame of doc.querySelectorAll('iframe'))child(frame);
  }
  listen(document);
  document.addEventListener('visibilitychange',()=>{if(active&&!ending){if(document.hidden){shield();flush()}else{shield();check()}}});
  window.addEventListener('pagehide',()=>{if(active){shield();flush()}});
  window.addEventListener('pageshow',e=>{if(e.persisted&&active){shield();check()}});
  window.HRDirectorIdle={start(remaining){if(ending)return;active=true;schedule(Date.now()+Math.min(idle,Math.max(0,remaining)));if(document.hidden)shield()},logout,get active(){return active&&!ending}};
  if(location.pathname==='/hr/appeals'){shield();check()}
})();
