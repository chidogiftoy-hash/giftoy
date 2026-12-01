(() => {
  'use strict';
  const id=name=>document.getElementById(name), setup=location.pathname==='/hr/director/setup';
  function destination() {
    const safe=new URL('/hr/director',location.origin);
    const requested=new URLSearchParams(location.search).get('next');
    let target;
    try {target=new URL(requested||(/^\/director(?:\/analytics(?:\/|$)|\/?$)/.test(location.pathname)?location.href:safe.href),location.origin)}catch{return safe.pathname}
    if(target.origin!==location.origin||!/^\/(director\/?|director\/analytics(?:\/(?:simulation|demo|changes))?\/?|appeals)$/.test(target.pathname))return safe.pathname;
    return target.pathname+target.search+target.hash;
  }
  const messages={rate:'კოდი ახლახან მოითხოვე ან გაგზავნის ლიმიტი ამოიწურა. სცადე მოგვიანებით.',invalid_code:'კოდი არასწორია ან ვადა გაუვიდა.',owner:'ამ პარამეტრს საიტის მფლობელი მართავს.',settings:'შეამოწმე ტელეფონის ნომერი, გამგზავნის სახელი და API გასაღები.',delivery_failed:'SMS სერვისმა გაგზავნა ვერ დაადასტურა. შეამოწმე SMS Office-ის კავშირი.',director:'დირექტორის აქტიური ანგარიში ვერ დადასტურდა.',already_active:'SMS შესვლა უკვე ჩართულია. გახსენი დირექტორის შესვლის გვერდი.',setup_required:'მფლობელმა ჯერ უნდა დააკავშიროს SMS სერვისი.'};
  const demoPath='/hr/director/demo',demoHome='/hr/director-demo#dletter';
  let busy=false,enrolled=false;
  function note(message,error=false){id('notice').textContent=message;id('notice').dataset.error=String(error)}
  async function api(action,body,practice=false){
    let res, data;
    try {
      res=await fetch('/hr/api/director/'+(practice?'practice':'auth')+'/'+action,{method:body?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
    } catch { throw Error('სერვერთან კავშირი ვერ დამყარდა. შეამოწმე ინტერნეტი და სცადე ხელახლა.'); }
    try {
      data=await res.json();
      if(!data || Array.isArray(data) || typeof data!=='object') throw Error();
    } catch { throw Error('სერვერის პასუხი ვერ ჩაიტვირთა. სცადე ხელახლა.'); }
    if(!res.ok)throw Error((data.code==='phone'?'შეამოწმე სიმულაციური ნომერი.':'')||messages[data.code]||'კავშირი ვერ დამყარდა. სცადე ხელახლა.');
    return data;
  }
  function providerFields(){id('provider').hidden=id('reuse').checked;for(const key of ['sender','apiKey'])id(key).required=!id('reuse').checked}
  async function showPractice(){
    id('title').textContent='დირექტორის შესვლა';
    id('lead').textContent='მიიღე სიმულაციური SMS ამავე გვერდზე და გახსენი დირექტორის სივრცე.';
    id('practice-request').hidden=false;id('workLink').hidden=false;id('demoLink').hidden=true;
    if(new URLSearchParams(location.search).has('next'))id('workLink').href='/hr/director/sign-in?mode=work&next='+encodeURIComponent(destination());
    const state=await api('status',null,true);
    if(state.authenticated)location.replace(demoHome);
  }
  async function submitPractice(verify){
    if(busy)return;
    busy=true;note('');const buttons=[...document.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);
    let focus=false;
    try{
      if(verify){
        await api('verify',{code:id('practice-code').value.trim()},true);
        location.replace(demoHome);return;
      }
      const delivery=await api('request',{},true);
      if(!delivery.simulated||!/^\d{4}$/.test(delivery.code))throw Error('კოდი ვერ მივიღეთ. სცადე ხელახლა.');
      id('practice-received').textContent=delivery.code;id('practice-code').value=delivery.code;
      id('practice-request').hidden=true;id('practice-verify').hidden=false;
      id('lead').textContent='კოდი უკვე ჩაწერილია. დააჭირე „შესვლა“.';
      focus=true;
    }catch(e){note(e.message,true)}finally{
      busy=false;buttons.forEach(b=>b.disabled=false);if(focus)id('practice-enter').focus();
    }
  }
  id('practice-request').onsubmit=e=>{e.preventDefault();submitPractice(false)};
  id('practice-verify').onsubmit=e=>{e.preventDefault();submitPractice(true)};
  id('practice-resend').onclick=()=>submitPractice(false);
  async function load(){
    note('');id('retry').hidden=true;
    try{
      if(location.pathname===demoPath){await showPractice();return}
      const state=await api('status');
      if(state.authenticated){location.replace(destination());return}
      enrolled=state.configured;
      const params=new URLSearchParams(location.search);
      if(!enrolled&&location.pathname==='/hr/director/sign-in'&&params.get('mode')!=='work'){await showPractice();return}
      id('demoLink').hidden=false;
      if(enrolled){
        id('lead').textContent='მიიღე ერთჯერადი კოდი დირექტორის დადასტურებულ ნომერზე.';
        id('send').hidden=false;return;
      }
      if(!setup){
        id('lead').textContent='პირველი შესვლისთვის საიტის მფლობელმა უნდა დააკავშიროს დირექტორის ნომერი და SMS სერვისი.';
        id('setupLink').hidden=false;return;
      }
      const data=await api('setup');
      id('title').textContent='დირექტორის SMS შესვლის ჩართვა';
      id('lead').textContent='ერთხელ დააკავშირე დირექტორის ნომერი და SMS Office. კოდის დადასტურებისთანავე გაიხსნება სამუშაო სივრცე.';
      if(data.phoneHint)id('phone').placeholder='შენახული ნომერი '+data.phoneHint;
      id('phone').required=!data.phoneHint;id('reuseRow').hidden=!data.hasProvider;id('reuse').checked=data.hasProvider;
      providerFields();id('settings').hidden=false;
    }catch(e){note(e.message,true);id('retry').hidden=false}
  }
  async function submit(action){
    if(busy)return;
    busy=true;const buttons=[...document.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);
    try{
      if(action==='verify'){await api('verify',{code:id('code').value.trim()});id('code').value='';location.replace(destination());return}
      const settings=setup&&!enrolled;
      await api(settings?'setup':'request',settings?{phone:id('phone').value.trim(),useExisting:id('reuse').checked,apiKey:id('apiKey').value,sender:id('sender').value.trim()}:{});
      id('send').hidden=id('settings').hidden=true;id('verify').hidden=false;
      id('lead').textContent='შეიყვანე დირექტორის ტელეფონზე მიღებული ექვსნიშნა კოდი. ის მოქმედებს 5 წუთი.';id('code').value='';id('code').focus();note('კოდი გაიგზავნა.');
    }catch(e){note(e.message,true)}finally{busy=false;buttons.forEach(b=>b.disabled=false)}
  }
  for(const name of ['settings','send','verify'])id(name).onsubmit=e=>{e.preventDefault();submit(name)};
  id('resend').onclick=()=>submit('send');id('retry').onclick=load;id('reuse').onchange=providerFields;load();
})();
