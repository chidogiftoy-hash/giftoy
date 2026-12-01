(()=>{
  if(window.HROwner||location.pathname==='/hr/training'||location.pathname==='/hr/director-demo')return;
  const mode=new URLSearchParams(location.search).get('space');
  const personal=['private','director'].includes(mode);
  try {
    const storage=window.localStorage, prefix='ghr-restored-v1/';
    if(mode==='demo')return;
    if(!personal&&(storage.getItem('ghr-use-restored-v1')!=='1'||storage.getItem(prefix+'ghr-mem')===null))return;
    window.hrPrivateRestore=true;
    for(const name of ['localStorage','sessionStorage']){
      const original=window[name];
      Object.defineProperty(window,name,{configurable:true,value:{
        getItem:k=>original.getItem(prefix+k),setItem:(k,v)=>original.setItem(prefix+k,v),removeItem:k=>original.removeItem(prefix+k)
      }});
    }
    window.preparePrivateWorkspace=async()=>{
      let token=location.hash.slice(1);
      if(mode==='director'&&token){
        if(!/^[\w-]{43}$/.test(token))throw Error('პირადი ბმული არასრულია.');
        const key=await crypto.subtle.importKey('raw',Uint8Array.from(atob(token.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt']);
        const response=await fetch('./director-entry.bin');
        if(!response.ok)throw Error('ანგარიში ვერ ჩაიტვირთა.');
        const bytes=new Uint8Array(await response.arrayBuffer());
        const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12));
        const [user,password,restoreToken,uid]=JSON.parse(new TextDecoder().decode(clear));
        window.hrDirectorEntry={user,password,uid};token=restoreToken;
      }
      if(localStorage.getItem('ghr-mem')===null){
        if(!/^[\w-]{43}$/.test(token))throw Error('გახსენი ჩატიდან სრული პირადი ბმული.');
        const key=await crypto.subtle.importKey('raw',Uint8Array.from(atob(token.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt']);
        const response=await fetch('./private-space.bin');
        if(!response.ok)throw Error('სამუშაო სივრცე ვერ ჩამოიტვირთა. განაახლე გვერდი.');
        const bytes=new Uint8Array(await response.arrayBuffer());
        const content=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(4,16)},key,bytes.slice(16));
        const raw=await new Response(new Blob([content]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
        const data=JSON.parse(raw);
        if(!data.users?.length||!data.employees?.length)throw Error('ანგარიშების სია ვერ ჩაიტვირთა.');
        if(localStorage.getItem('ghr-mem')===null)localStorage.setItem('ghr-mem',raw);
      }
      storage.setItem('ghr-use-restored-v1','1');
      if(personal&&location.hash.length===44)history.replaceState(null,'',location.pathname+location.search);
    };
  }catch(error){if(personal){window.hrPrivateRestore=true;window.preparePrivateWorkspace=()=>Promise.reject(error)}}
})();
