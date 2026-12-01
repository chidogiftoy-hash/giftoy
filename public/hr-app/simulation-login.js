(() => {
  const requestedSignIn=new URLSearchParams(location.search||'').has('signin');
  if(!requestedSignIn&&HRTrialSession.current()){location.replace('/hr/training');return}
  const form=document.getElementById('login'),pass=form.elements.password,eye=document.getElementById('eye');
  const submit=document.getElementById('submit'),error=document.getElementById('error');
  const number=form.elements.number,viewport=window.visualViewport;
  const compact=window.matchMedia('(max-width:620px),(max-height:600px)');
  let frame;
  function keepFieldVisible(){
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      const field=document.activeElement,editing=compact.matches&&(field===number||field===pass);
      document.documentElement.classList.toggle('login-editing',editing);
      if(!editing)return;
      const height=viewport?.height||window.innerHeight,top=viewport?.offsetTop||0;
      document.documentElement.style.setProperty('--login-visible-height',height+'px');
      const box=field.getBoundingClientRect(),reserve=Math.min(100,height/3);
      if(box.top<top+8||box.bottom>top+height-reserve)
        window.scrollBy(0,box.top-top-Math.max(8,(height-reserve-box.height)/3));
    });
  }
  form.addEventListener('focusin',keepFieldVisible);
  form.addEventListener('focusout',keepFieldVisible);
  viewport?.addEventListener('resize',keepFieldVisible);
  viewport?.addEventListener('scroll',keepFieldVisible);
  form.addEventListener('input',()=>{
    error.textContent='';
    number.removeAttribute('aria-invalid');pass.removeAttribute('aria-invalid');
  });
  // Reject an overlong paste as a whole, including when replacing a selection.
  // Otherwise maxlength could silently turn a different password into four valid digits.
  form.addEventListener('paste',event=>{
    if(event.target!==pass || !event.clipboardData)return;
    const inserted=event.clipboardData.getData('text');
    const length=pass.value.length-(pass.selectionEnd-pass.selectionStart)+inserted.length;
    if(/^\d+$/.test(inserted) && length<=4)return;
    event.preventDefault();pass.value='';
    pass.setAttribute('aria-invalid','true');error.textContent='შეიყვანე 4-ციფრიანი პაროლი.';
  });
  form.addEventListener('invalid',event=>{
    event.preventDefault();
    const first=!number.validity.valid?number:pass;
    first.setAttribute('aria-invalid','true');
    error.textContent=first===number?'შეიყვანე 11-ციფრიანი პირადი ნომერი.':'შეიყვანე 4-ციფრიანი პაროლი.';
    first.focus();keepFieldVisible();
  },true);
  number.addEventListener('keydown',event=>{
    if(event.key!=='Enter')return;
    event.preventDefault();if(number.reportValidity())pass.focus();
  });
  eye.onclick=()=>{
    const show=pass.type==='password';pass.type=show?'text':'password';
    eye.setAttribute('aria-label',show?'პაროლის დამალვა':'პაროლის ჩვენება');eye.setAttribute('aria-pressed',String(show));
  };
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(submit.disabled)return;
    const enteredNumber=number.value.trim(),enteredPassword=pass.value;
    if(document.activeElement===pass||document.activeElement===number)document.activeElement.blur();
    error.textContent='';submit.disabled=true;submit.textContent='შესვლა…';
    try{
      const response=await fetch('/hr/api/simulation/login',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',
        body:JSON.stringify({number:enteredNumber,password:enteredPassword})});
      if(number.value.trim()!==enteredNumber||pass.value!==enteredPassword)return;
      if(!response.ok){
        if([400,403].includes(response.status)){HTMLFormElement.prototype.submit.call(form);return}
        if(response.status===429){error.textContent='შესვლის მცდელობები ამოიწურა. სცადე რამდენიმე წუთში.';return}
        error.textContent=response.status===401?'ნომერი ან პაროლი არასწორია.':'სამუშაო სივრცე ვერ ჩაიტვირთა. სცადე ხელახლა.';
        return;
      }
      const ticket=await response.json();
      try{HRTrialSession.save(ticket,document.getElementById('remember').checked)}
      catch{HTMLFormElement.prototype.submit.call(form);return}
      location.replace('/hr/training');
    }catch{error.textContent='სერვერთან კავშირი ვერ დამყარდა. სცადე ხელახლა.'}
    finally{submit.disabled=false;submit.textContent='შესვლა'}
  });
})();
