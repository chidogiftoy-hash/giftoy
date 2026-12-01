(()=>{
  function showSavedRecords(){
    const header=document.querySelector('.main .page-head');
    if(!header || document.getElementById('director-records'))return;
    const section=document.createElement('section');section.id='director-records';section.className='card director-records';
    section.setAttribute('aria-label','შენახული მონაცემები');
    const last=col.attendance.reduce((max,row)=>row.date>max?row.date:max,'');
    section.innerHTML='<h2>შენახული მონაცემები</h2><div class="director-counts"></div>';
    const counts=section.querySelector('.director-counts');
    for(const [label,count,view] of [['თანამშრომელი',col.employees.length,'people'],['ცვლა',col.shifts.length,'schedule'],['დასწრების ჩანაწერი',col.attendance.length,'reports']]){
      const btn=document.createElement('button');btn.type='button';const total=document.createElement('b');total.textContent=count.toLocaleString('ka-GE');const title=document.createElement('span');title.textContent=label;btn.append(total,title);
      btn.onclick=()=>{
        if(view==='reports'){S.tab.rep='att';if(last)S.month=last.slice(0,7);}
        if(view==='schedule'){const td=todayISO();const day=col.shifts.some(s=>s.date===td)?td:col.shifts.reduce((max,row)=>row.date>max?row.date:max,'');if(day)S.week=day;}
        go(view==='schedule'?'schedules':view==='people'?'employees':view);
      };
      counts.appendChild(btn);
    }
    header.after(section);
  }
  const previous=render;
  render=function(...args){
    const result=previous.apply(this,args);
    if(window.HROwner && S.me && S.workspace==='admin' && S.view==='home' && !S.viewAs) showSavedRecords();
    if(window.HROwner?.migrationNotice && S.me && !document.querySelector('.hr-owner-note')){
      const panel=document.createElement('div'),link=document.createElement('a');
      panel.className='hr-owner-note';panel.textContent=HROwner.migrationNotice+' ';
      link.href='/?space=private';link.textContent='ამ მოწყობილობის ასლის ნახვა';panel.appendChild(link);document.querySelector('.main')?.prepend(panel);
    }
    const entry=window.hrDirectorEntry;
    if(!entry||!S.ready||S.me)return result;
    const account=byId('users',entry.uid);
    if(!account||account.role!=='admin'||account.employeeId!==settings().directorId)return result;
    const user=document.getElementById('lu'),password=document.getElementById('lp');
    if(user&&password&&!user.dataset.directorFilled&&!S.loginErr){
      user.value=entry.user;password.value=entry.password;user.dataset.directorFilled='1';
    }
    return result;
  };
  const login=doLogin;
  doLogin=async function(...args){
    const entry=window.hrDirectorEntry;
    const result=await login.apply(this,args);
    if(entry&&S.me?.id===entry.uid&&S.emp?.id===settings().directorId&&canManage()){
      delete window.hrDirectorEntry;
      enterAdmin();
    }
    return result;
  };
})();
