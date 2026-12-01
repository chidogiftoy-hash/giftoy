/* End an active local session on expiry, logout or revocation from another tab. */
(() => {
  'use strict';
  const logoutKey='ghr-logout-event';
  const endSession=logout;
  let ending=false;
  function signOut(broadcast=true) {
    if(ending)return;
    ending=true;
    if(window.HRDirectorIdle?.active){window.HRDirectorIdle.logout();return}
    if(window.HRSimulation){HRSimulation.logout();return}
    const uid=(S.viewAs && S._vaBack?.me?.id) || S.me?.id;
    try {
      sessionStorage.removeItem('ghr-sess');
      sessionStorage.setItem('ghr-session-closed','1');
      const persistent=JSON.parse(localStorage.getItem('ghr-sess')||'null');
      if(!persistent||!uid||persistent.uid===uid)localStorage.removeItem('ghr-sess');
      localStorage.removeItem('ghr-u');localStorage.removeItem('ghr-tokexp');
      if(broadcast&&uid)localStorage.setItem(logoutKey,JSON.stringify({uid,at:Date.now()}));
    } catch(_) {}
    S._sessTried=true;S.viewAs=null;S.modal=null;S.modalEmp=null;S.param=null;S._geo=null;S._pos=null;
    S.railOpen=false;S.regMode=null;S.workspace='personal';S.toast=null;S._dlKey=null;
    document.querySelector('#ghr-workchat-issue-frame')?.remove();
    if(window.HROwner){
      document.getElementById('app').textContent='გასვლა…';
      location.replace('/hr/signout-with-chatgpt?return_to=%2F%3Fsignin%3Dout');
    }else{try{endSession()}finally{location.replace(location.href)}}
  }
  logout=function(){signOut()};
  function checkSession(){
    if(!S.me||ending||window.HRDirectorIdle?.active)return;
    const uid=(S.viewAs && S._vaBack?.me?.id) || S.me.id,rec=sessGet();
    const account=byId('users',uid),employee=account&&empOf(account.employeeId);
    if(!rec||rec.uid!==uid||!employee||!['active','decret'].includes(employee.status))signOut(false);
  }
  window.addEventListener('storage',event=>{
    if(!S.me||ending||window.HRDirectorIdle?.active)return;
    if(event.key===logoutKey&&event.newValue){
      try{if(JSON.parse(event.newValue).uid===((S.viewAs && S._vaBack?.me?.id)||S.me.id))signOut(false)}catch(_){}
    }else if(event.key==='ghr-sess'||event.key===null)checkSession();
  });
  window.addEventListener('pageshow',event=>{if(event.persisted)checkSession()});
  window.addEventListener('focus',checkSession);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkSession()});
  setInterval(checkSession,30000);
})();
