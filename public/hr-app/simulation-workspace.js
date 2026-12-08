(() => {
  const practice=location.pathname==='/hr/director-demo';
  if(!practice&&location.pathname!=='/hr/training')return;
  const ticket=practice?null:HRTrialSession.current();
  window.hrPrivateRestore=true;
  const base=practice?'/hr/api/director/practice':'/hr/api/simulation',endpoint=base+'/workspace';
  let raw=null,revision=null,uid=null,queue=Promise.resolve(),rows=Promise.resolve(),actor=null,refreshing=false;
  const SIDE=new Set(['notifications','audit','sms']),late=[];let lateTimer=0;
  addEventListener('pagehide',()=>{try{if(late.length)window.HRSimulation.flushLate(true)}catch{}});
  let identity=null;
  const sessionGone=()=>{if(ticket)HRTrialSession.clear(ticket.token);location.replace(practice?'/hr/director/demo':'/hr?signin=out')};
  function headers(extra={}){return {...(ticket?{Authorization:'Bearer '+ticket.token}:{}),...extra}}
  function deviceStorage(name){
    try{return window[name]}catch{return null}
  }
  const nativeLocal=deviceStorage('localStorage');
  for(const name of ['localStorage','sessionStorage']){
    const native=deviceStorage(name),memory=new Map();
    const makeKey=k=>(practice?'chido-director-practice/':'ghr-trial/')+(uid||ticket?.token||'entry')+'/'+k;
    Object.defineProperty(window,name,{configurable:true,value:{
      getItem(k){
        if(name==='localStorage'&&k==='ghr-mem')return raw;
        if(memory.has(makeKey(k)))return memory.get(makeKey(k));
        try{return native.getItem(makeKey(k))}catch{return null}
      },
      setItem(k,v){
        if(k==='ghr-mem')throw Error('Server commit required');
        try{native.setItem(makeKey(k),String(v));memory.delete(makeKey(k))}catch{memory.set(makeKey(k),String(v))}
      },
      removeItem(k){try{native.removeItem(makeKey(k))}catch{}memory.set(makeKey(k),null)}
    }});
  }
  function check(response){
    if(response.status===401||response.status===403&&response.headers.get('X-Simulation-Session')==='closed'){sessionGone();throw Error('სესია დასრულდა.')}
    if(!response.ok)throw Error(response.status===409?'storage conflict':'სამუშაო სივრცე ვერ ჩაიტვირთა.');
  }
  function diff(before,after){
    const edits=[];
    for(const name of Object.keys({...before,...after})){
      const old=new Map((before[name]||[]).map(r=>[r.id,r])),next=new Map((after[name]||[]).map(r=>[r.id,r]));
      for(const id of new Set([...old.keys(),...next.keys()])){
        const prev=old.get(id)||null,row=next.get(id)||null;
        if(JSON.stringify(prev)!==JSON.stringify(row))edits.push([name,id,prev,row]);
      }
    }
    return edits;
  }
  async function readFresh(conditional){
    const r=await fetch(endpoint,{headers:headers(conditional&&revision?{'If-None-Match':revision}:{}),cache:'no-store',credentials:'same-origin'});
    if(r.status===304)return null;
    check(r);
    const text=await r.text(),data=JSON.parse(text),accountId=r.headers.get('X-HR-Simulation-User');
    if(!data.settings?.some(s=>s.id==='main'&&s.assignedSimulation&&s.demoWorkspace)||!data.users?.some(u=>u.id===accountId))throw Error('ანგარიშის მონაცემები ვერ დადასტურდა.');
    return {text,data,uid:accountId,remaining:Number(r.headers.get('X-HR-Director-Remaining')),revision:r.headers.get('ETag'),identity:r.headers.get('X-HR-Simulation-Session')||ticket?.token};
  }
  const update=loaded=>{raw=loaded.text;uid=loaded.uid;revision=loaded.revision;identity=loaded.identity};
  window.preparePrivateWorkspace=async()=>{
    const loaded=await readFresh(false);update(loaded);
    if(practice)window.HRDirectorIdle.start(loaded.remaining);
    if(!practice&&!ticket)try{nativeLocal.setItem('ghr-trial-identity',identity)}catch{}
  };
  window.HRSimulation={
    enter(){
      const user=byId('users',uid),employee=user&&empOf(user.employeeId);
      if(!employee)throw Error('თანამშრომელი ვერ მოიძებნა.');
      S.me={...user};S.emp=employee;S._wsFor=user.id;S._sessTried=true;S.view='home';S.remember=false;
      const sameLogin=sessionStorage.getItem('ghr-trial-last-login')===identity;
      S.workspace=sameLogin?loadWS():canManage()?'admin':'personal';
      if(!canManage())S.workspace='personal';
      sessionStorage.setItem('ghr-trial-last-login',identity);saveWS();applyWS();sessSet(S.me);
      if(practice&&location.hash==='#dletter'){S.workspace='admin';saveWS();applyWS();S.view='dletter'}
      actor=user.employeeId;S._posSeed=true;
    },
    logout(){return practice?window.HRDirectorIdle.logout():HRTrialSession.signOut(ticket?.token)},
    quiz(action){
      return this.runRow(()=>{
        const invoke=async()=>{
          const r=await fetch(base+'/quiz',{method:'POST',credentials:'same-origin',
            headers:headers({'Content-Type':'application/json',...(identity?{'X-HR-Simulation-Session':identity}:{})}),
            body:JSON.stringify(action)});
          check(r);
          const data=await r.json();
          if(data.run){
            const updated=[...(data.previous||[]),data.run];
            const merge=runs=>{
              for(const row of updated){
                const index=runs.findIndex(x=>x.id===row.id);
                if(index<0)runs.push(row);else runs[index]=row;
              }
            };
            const apply=serialized=>{
              const state=JSON.parse(serialized);
              merge(state.testruns??=[]);
              return JSON.stringify(state);
            };
            const baseline=S._lastLocal;
            const shared=raw;
            raw=apply(shared);
            S._lastLocal=baseline&&baseline!==shared?apply(baseline):raw;
            merge(col.testruns);
            revision=null;IDX_VER++;
          }
          return data;
        };
        const result=queue.then(invoke);queue=result.catch(()=>{});return result;
      });
    },
    runRow(action){const result=rows.then(action);rows=result.catch(()=>{});return result},
    sosReceipt(id){return this.lastSos?.id===id?this.lastSos.count:null;},
    flushLate(keepalive){
      const send=async()=>{
        if(!late.length)return;
        const edits=late.splice(0);
        try{const r=await fetch(endpoint,{method:'PATCH',credentials:'same-origin',keepalive:!!keepalive,headers:headers({'Content-Type':'application/json',...(identity?{'X-HR-Simulation-Session':identity}:{})}),body:JSON.stringify(edits)});if(!r.ok&&r.status>=500)late.unshift(...edits);revision=null}catch{late.unshift(...edits);clearTimeout(lateTimer);lateTimer=setTimeout(()=>window.HRSimulation.flushLate(),3000)}
      };
      const result=queue.then(send);queue=result.catch(()=>{});return result;
    },
    commit(expected,next){
      const write=async()=>{
        if(expected!==raw||ticket&&HRTrialSession.current()?.token!==ticket.token)throw Error('storage conflict');
        const own=diff(JSON.parse(expected),JSON.parse(next));
        // side records (notices, journal, SMS log) wait a moment and travel together in one request
        if(own.length&&own.every(([name,,before])=>SIDE.has(name)&&before==null)){late.push(...own);raw=next;clearTimeout(lateTimer);lateTimer=setTimeout(()=>window.HRSimulation.flushLate(),350);return}
        const edits=late.splice(0).concat(own);clearTimeout(lateTimer);
        if(edits.length){
          const r=await fetch(endpoint,{method:'PATCH',credentials:'same-origin',headers:headers({'Content-Type':'application/json',...(identity?{'X-HR-Simulation-Session':identity}:{})}),body:JSON.stringify(edits)});
          check(r);revision=null;
          const count=r.headers.get('X-HR-SOS-Recipients'), ownRequest=edits.find(([name,,,row])=>name==='sos'&&row?.byEmp===actor);
          if(ownRequest&&count!==null&&/^\d+$/.test(count))window.HRSimulation.lastSos={id:ownRequest[1],count:Number(count)};
        }
        raw=next;
      };
      const result=queue.then(write);queue=result.catch(()=>{});return result;
    }
  };
  const chatViewOpen=()=>S.view==='workchat'||S.view==='chat';
  function canRefreshView(){
    if(!actor||S.modal||S.viewAs||S._tMode||S._svMode||document.hidden)return false;
    if(chatViewOpen()){
      if(S._chNew||S._chSending||S._chAdding||S._igSending||document.getElementById('ghr-workchat-issue-frame'))return false;
      if(S._chIntra||S._chId)return true;
    }
    return !document.activeElement?.matches('input,textarea,select')&&(chatViewOpen()||['home','team','inbox','notifications','staffRatings','surveys'].includes(S.view));
  }
  async function refresh(){
    if(ticket&&HRTrialSession.current()?.token!==ticket.token){sessionGone();return}
    if(refreshing||!canRefreshView())return;
    refreshing=true;
    try{
      const previous=raw,view=S.view,loaded=await readFresh(true);
      if(!loaded)return;
      await window.HRSimulation.runRow(async()=>{
        if(previous!==raw||late.length||S.view!==view||!canRefreshView())return;
        if(uid!==loaded.uid||identity!==loaded.identity){location.reload();return}
        const inChat=chatViewOpen();
        const changed=name=>JSON.stringify(col[name]||[])!==JSON.stringify(loaded.data[name]||[]);
        const structureChanged=inChat&&['users','employees','units','chats','chatconv'].some(changed);
        const messagesChanged=inChat&&['igmsg','chatmsg','chatread'].some(changed);
        update(loaded);
        for(const name of COLS)col[name]=loaded.data[name]||[];
        IDX_VER++;S._lastLocal=raw;S.me={...byId('users',uid)};S.emp=empOf(actor);applyWS();
        if(inChat&&!structureChanged){
          if(!messagesChanged)return;
          if((S._chIntra||S._chId)&&window.GWC?.refreshThread?.())return;
        }
        const draft=document.querySelector('#igta,[id^="chr_"],[id^="chb_"]');
        const focused=draft&&draft===document.activeElement;
        render();
        const replacement=draft&&document.getElementById(draft.id);
        if(replacement){
          replacement.value=draft.value;
          if(focused){
            replacement.focus({preventScroll:true});
            replacement.setSelectionRange(draft.selectionStart,draft.selectionEnd);
          }
        }
      });
    }catch{}finally{refreshing=false}
  }
  window.addEventListener('storage',event=>{
    if(!practice&&!ticket&&identity&&event.key==='ghr-trial-identity'&&event.newValue!==identity)location.reload();
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
  window.addEventListener('focus',refresh);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
  setInterval(()=>{if(actor&&chatViewOpen())refresh()},4000);
  setInterval(()=>{if(actor&&!chatViewOpen())refresh()},30000);
})();
