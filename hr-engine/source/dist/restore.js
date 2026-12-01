(()=>{
  const form=document.querySelector('form'),message=document.getElementById('status'),keyInput=document.getElementById('key');
  const saved='ghr-restored-v1/ghr-mem',active='ghr-use-restored-v1';
  const direct=location.hash.startsWith('#open=');
  const fragment=location.hash.slice(direct?6:1);
  if(/^[\w-]{43}$/.test(fragment)){keyInput.value=fragment;document.getElementById('keyLabel').hidden=true;history.replaceState(null,'',location.pathname)}
  async function restore(){
    if(localStorage.getItem(saved)!==null){localStorage.setItem(active,'1');location.replace('./');return}
    let buffer;
    if(direct){const response=await fetch('./private-space.bin',{cache:'no-store'});if(!response.ok)throw Error();buffer=await response.arrayBuffer()}
    else buffer=await document.getElementById('archive').files[0].arrayBuffer();
    const bytes=new Uint8Array(buffer);
    if(new TextDecoder().decode(bytes.slice(0,4))!=='GHR1')throw Error();
    const encoded=keyInput.value.trim().replace(/-/g,'+').replace(/_/g,'/');
    const key=await crypto.subtle.importKey('raw',Uint8Array.from(atob(encoded),s=>s.charCodeAt(0)),'AES-GCM',false,['decrypt']);
    const zipped=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(4,16)},key,bytes.slice(16));
    const raw=await new Response(new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'))).text(),data=JSON.parse(raw);
    if(!Array.isArray(data.users)||!Array.isArray(data.employees)||!data.users.length)throw Error();
    if(localStorage.getItem(saved)===null)localStorage.setItem(saved,raw);
    localStorage.setItem(active,'1');location.replace('./');
  }
  if(direct&&keyInput.value){
    form.hidden=true;
    document.querySelector('main>p').textContent='მონაცემების გახსნის შემდეგ შედი შენი ჩვეულებრივი ანგარიშით.';
    message.textContent='იხსნება შენი HR სივრცე…';
    restore().catch(err=>{message.textContent=err.name==='QuotaExceededError'?'ბრაუზერში ადგილი არ არის. გახსენი პირადი ბმული სხვა ბრაუზერში.':'სივრცე ვერ გაიხსნა. ხელახლა გახსენი ჩატში მოცემული სრული პირადი ბმული.'});
    return;
  }
  form.onsubmit=async e=>{e.preventDefault();form.querySelector('button').disabled=true;try{await restore()}catch(err){message.textContent=err.name==='QuotaExceededError'?'ბრაუზერის საცავში ადგილი არ არის. გახსენი ბმული სხვა ბრაუზერში.':'ფაილი ვერ გაიხსნა. გამოიყენე ჩატში მოცემული პირადი ბმული და მისი შესაბამისი ფაილი.';form.querySelector('button').disabled=false}};
  if(localStorage.getItem(saved)!==null){form.hidden=true;const b=document.createElement('button');b.textContent='ჩემი შენახული სივრცის გახსნა';b.onclick=restore;form.after(b)}
})();
