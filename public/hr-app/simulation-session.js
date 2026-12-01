// Per-tab by default; persistence is explicitly chosen on the login form.
(() => {
  const key='ghr-assigned-simulation/session';
  function deviceStorage(name){
    try{return window[name]}catch{return null}
  }
  const tab=deviceStorage('sessionStorage'),device=deviceStorage('localStorage');
  function read(store){
    try{
      const raw=store?.getItem(key);
      const record=raw&&JSON.parse(raw);
      if(record?.token&&record.expires>Date.now())return record;
      if(raw)store.removeItem(key);
    }catch{}
    return null;
  }
  function current(){return read(tab)||read(device)}
  function clear(token){
    for(const store of [tab,device])try{if(!token||read(store)?.token===token)store?.removeItem(key)}catch{}
  }
  function save(record,remember){
    const store=remember?device:tab;
    if(!store)throw Error('storage');
    clear();
    store.setItem(key,JSON.stringify(record));
  }
  async function signOut(token){
    const headers=token?{Authorization:'Bearer '+token}:{};
    try{
      const res=await fetch('/hr/api/simulation/logout',{method:'DELETE',credentials:'same-origin',headers,cache:'no-store'});
      if(!res.ok)throw Error('logout');
      clear(token);
      try{device.setItem('ghr-trial-identity','closed')}catch{}
      location.replace('/hr?signin=out');
    }catch{
      const root=document.getElementById('app');
      if(!root)return;
      root.textContent='გასვლა ვერ დასრულდა. შეამოწმეთ კავშირი.';
      const retry=document.createElement('button');retry.className='btn';retry.textContent='ხელახლა ცდა';retry.onclick=()=>signOut(token);root.append(retry);
    }
  }
  window.HRTrialSession={current,save,clear,signOut};
})();
