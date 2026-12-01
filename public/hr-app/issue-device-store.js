// Open once before the workspace storage facades are installed. The parent and
// embedded editor share this device-only store and the current HR identity.
(()=>{
  'use strict';
  let native;
  try{native=window.localStorage;}catch{}
  const oldKey='ghr-new-workchat-issues-v1',empty='{"seq":0,"issues":[]}',checked=new Set();
  function parse(raw){
    const value=JSON.parse(raw||empty);
    if(!value||!Array.isArray(value.issues))throw Error('Issue storage is unreadable');
    return value;
  }
  function scope(){
    if(globalThis.HRSimulation)return window.location?.pathname==='/hr/director-demo'?'practice':'assigned';
    if(globalThis.HROwner)return 'director';
    return settings().demoWorkspace?'demo':'workspace';
  }
  window.__gwcIssueStore=function(){
    const account=S.me?.id,employee=S.emp?.id,space=scope();
    const key='chido-hr/issues/v2/'+[space,account,employee].map(encodeURIComponent).join('/');
    const valid=()=>!!native&&!!employee&&!!account&&!S.viewAs&&S.me?.id===account&&S.emp?.id===employee&&scope()===space;
    function read(){
      if(!valid())throw Error('Issue workspace unavailable');
      const saved=native.getItem(key),db=parse(saved);
      if(checked.has(key))return saved||empty;
      const known=new Set(db.issues.map(row=>row.id));
      const earlier=space==='practice'?[]:new Set([native.getItem(oldKey),window.localStorage.getItem(oldKey)]);
      let changed=false;
      for(const raw of earlier){
        if(!raw)continue;
        // Earlier global records have no reliable branch/workspace ownership.
        // Only adopt the signed-in employee's own registrations, retaining the original.
        let legacy;
        try{legacy=parse(raw);}catch{continue;}
        for(const row of legacy.issues){
          if(!row?.id||row.registrant?.id!==employee||known.has(row.id))continue;
          if(row.deviceWorkspace&&row.deviceWorkspace!==space)continue;
          known.add(row.id);db.issues.push(row);db.seq=Math.max(+db.seq||0,+row.number||0);changed=true;
        }
      }
      if(changed){const next=JSON.stringify(db);native.setItem(key,next);checked.add(key);return next;}
      checked.add(key);return saved||empty;
    }
    function write(expected,value){
      if(!valid()||S.readOnly)throw Error('Issue workspace is read only');
      const raw=read();
      if(raw!==expected)throw Error('Issue changed; reopen its latest version');
      const existing=new Set(parse(raw).issues.map(row=>row.id));
      if(parse(value).issues.some(r=>!r?.id||!existing.has(r.id)&&r.registrant?.id!==employee))throw Error('Issue author changed');
      native.setItem(key,value);
    }
    return Object.freeze({read,write,space});
  };
})();
