const simTables=new Set(('settings users employees units positions schedules shifts applications attendance documents acks notifications audit chats chatconv chatmsg chatread sos igmsg sms templates gendocs payroll rs swaps imports hrmsgs callins dmsgs dpics certs news newsr payconf shiftev openshift avail chktpl chkdone feedback surveys survresp survdone tests testruns trainings advances violations registrations ratingCases ratingRules ratingChanges ratingAppeals').split(' '));
const simSame=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// A colleague named as a replacement in a planned-leave request may see that request and record their own answer.
const coverMate=(r,id)=>!!r&&['paid','unpaid','admin','alt'].includes(r.type)&&['pending','approved'].includes(r.status)&&Array.isArray(r.coverage?.required)&&r.coverage.required.includes(id);
const coverAnswerOnly=(old,r,id)=>{
  if(!coverMate(old,id)||old.status!=='pending'||!r||r.status!=='pending'||!r.coverage)return false;
  const rest=x=>{const a={...(x.coverage.answers||{})};delete a[id];const c={...x,coverage:{...x.coverage,answers:a}};delete c.history;delete c.comments;return c};
  const grew=(a,b)=>{a=a||[];b=b||[];return Array.isArray(b)&&b.length>=a.length&&simSame(b.slice(0,a.length),a)&&b.slice(a.length).every(h=>h&&h.by===id)};
  const mine=r.coverage.answers?.[id];
  return simSame(rest(old),rest(r))&&grew(old.history,r.history)&&grew(old.comments,r.comments)&&(mine===undefined||typeof mine?.ok==='boolean');
};
const subjectOf=r=>r.employeeId||r.eid||r.empId;
function simScope(data,employeeId){
  const emp=data.employees.find(e=>e.id===employeeId);
  const user=data.users.find(u=>u.employeeId===employeeId&&u.active!==false);
  if(!user||!activeSimulationEmployee(emp))return null;
  const main=data.settings.find(r=>r.id==='main');
  const custom=main.customRoles?.find(r=>r.id===user.role);
  const admin=user.role==='admin', manager=user.role==='manager'||!!custom;
  const team=new Set(data.employees.filter(e=>admin||e.id===emp.id||manager&&e.managerId===emp.id).map(e=>e.id));
  const branches=new Set(data.employees.filter(e=>team.has(e.id)).map(e=>e.unitId));
  const contacts=new Set(data.employees.filter(e=>team.has(e.id)||branches.has(e.unitId)||e.id===emp.managerId||e.id===main.directorId).map(e=>e.id));
  const can=section=>admin||manager&&(!custom||custom.perms?.includes(section));
  // A management title alone does not grant the personal data behind a section.
  const about=(id,...sections)=>id===emp.id||team.has(id)&&sections.some(can);
  const branch=(id,section)=>id===emp.unitId||branches.has(id)&&can(section);
  const mates=new Set(data.employees.filter(e=>emp.unitId&&e.unitId===emp.unitId).map(e=>e.id));
  return {emp,user,admin,manager,team,branches,contacts,can,about,branch,mates};
}
function intendedTest(t,emp,data){
  const author=data.users.find(u=>u.employeeId===t.by);
  if(author&&author.role!=='admin'&&emp.id!==t.by&&emp.managerId!==t.by)return false;
  return t.rmode==='emps'?t.emps?.includes(emp.id):t.rmode==='units'?t.units?.includes(emp.unitId):true;
}
function simulationNewsFor(article,employee,data){
  if(!article||article.deleted||article.status==='draft'||!activeSimulationEmployee(employee))return false;
  const audience=article.aud;
  if(!audience)return !article.emps?.length||article.emps.includes(employee.id);
  if(audience.t==='units')return Array.isArray(audience.units)&&audience.units.includes(employee.unitId);
  if(audience.t==='emps')return Array.isArray(audience.emps)&&audience.emps.includes(employee.id);
  if(audience.t==='mgr')return data.users.some(u=>u.employeeId===employee.id&&u.active!==false&&['admin','manager'].includes(u.role));
  return audience.t==='all';
}
function simulationVisible(table,r,s,data){
  if(protectedMailTable(table))return false;
  if(s.admin)return true;
  const {emp,user,team,contacts,about,branch}=s;
  switch(table){
    case 'employees':return contacts.has(r.id);
    case 'users':return contacts.has(r.employeeId);
    case 'units':case 'positions':case 'schedules':case 'chktpl':return true;
    case 'settings':return r.id==='main'||/^ts_\d{4}-\d{2}$/.test(r.id)&&(s.can('work')||s.can('reports'));
    case 'shifts':return about(r.employeeId,'work','reports')||branch(r.unitId,'work')||!!s.mates?.has(r.employeeId);
    case 'tests':return r.by===emp.id||data.employees.some(e=>about(e.id,'surveys')&&intendedTest(r,e,data))&&r.status==='active';
    case 'surveys':return r.by===emp.id||r.status==='active'&&(!r.unit||r.unit==='all'||branch(r.unit,'surveys'));
    case 'survresp':return about(r.employeeId,'surveys')||r.anon===true&&s.can('surveys')&&data.surveys.some(v=>v.id===r.surveyId&&v.by===emp.id);
    case 'audit':return about(r.by,'reports');
    case 'ratingAppeals':return r.employeeId===emp.id||s.can('inbox')&&(team.has(r.employeeId)||globalThis.HRAssessmentLedger.canReviewAppeal(data,r,emp.id,false));
    case 'payroll':return r.status==='approved' && r.rows && Object.hasOwn(r.rows,emp.id);
    case 'ratingRules':return !r.employeeId||about(r.employeeId,'reports','people','inbox');
    case 'ratingChanges':return (r.table==='ratingRules'&&!r.after?.employeeId)||about(r.after?.employeeId,'reports','people','inbox');
    case 'notifications':return r.employeeId===emp.id;
    case 'applications':return r.employeeId===emp.id||r.approverId===emp.id||s.can('inbox')&&team.has(r.employeeId)||coverMate(r,emp.id);
    case 'swaps':return about(r.fromId,'work','inbox')||about(r.toId,'work','inbox');
    case 'openshift':return !r.unitId||branch(r.unitId,'work');
    case 'documents':return !r.unitId||branch(r.unitId,'docs');
    case 'news':return r.by===emp.id||simulationNewsFor(r,emp,data);
    case 'newsr':{
      const article=data.news?.find(n=>n.id===(r.nid||r.newsId));
      return !!article&&about(subjectOf(r),'board')&&(article.by===emp.id||simulationNewsFor(article,emp,data));
    }
    case 'igmsg':return s.manager||branch(r.unit,'chat');   // every branch's internal group is readable by managers (admins see all above)
    case 'sms':return s.manager;
    case 'chats':return s.manager||branch(r.byUnit,'chat')||(data.chatconv||[]).some(c=>c.chatId===r.id&&branch(c.unit,'chat'));
    case 'chatconv':return s.manager||branch(r.unit,'chat')||(data.chats||[]).some(c=>c.id===r.chatId&&branch(c.byUnit,'chat'));
    case 'chatmsg':return (data.chatconv||[]).some(c=>c.id===r.convId&&simulationVisible('chatconv',c,s,data));
    case 'chatread':return r.userId===user.id;
    case 'sos':return team.has(r.byEmp);
    case 'trainings':return about(r.byEmp,'surveys')||about(r.empId,'surveys');
    case 'feedback':return r.fromId===emp.id||r.employeeId===emp.id;
    case 'attendance':case 'avail':case 'shiftev':case 'chkdone':return about(subjectOf(r),'work','reports');
    case 'testruns':case 'survdone':return about(subjectOf(r),'surveys');
    case 'ratingCases':case 'violations':return about(subjectOf(r),'inbox','people','reports');
    case 'acks':case 'gendocs':return about(subjectOf(r),'docs','people');
    case 'certs':return about(subjectOf(r),'people');
    case 'hrmsgs':return about(subjectOf(r),'inbox','people');
    case 'callins':return about(subjectOf(r),'inbox','work');
    default:return subjectOf(r)===emp.id;
  }
}
// Settings are shared with employees for the features they use. Provider
// credentials, administrator configuration and mail keys stay outside this view.
const employeeSettingFields=('id company companyAddr companyId companyPhone companyWhatsApp companyEmail legalName signerName signerPos useStamp directorId customRoles demoWorkspace assignedSimulation sampleRatingsVersion simulationAppealsSeeded simulationAccountCount paidDays unpaidDays adminDays altDays workWeek overtimeRate probationMonths holidays easterHolidays incomeTax pensionRate sickPaid accrualMode leaveMaxBlock approvalLevels secondApprover editWindowHours extraAutoHours dossierEnabled chkSeeded posSalSeeded payconfDays payconfEarly lateGrace weekTpls newsAccess inspAccess inspMan').split(' ');
function simulationSetting(row,scope){
  if(scope.admin)return publicMailSetting(row);
  if(row.id!=='main')return fields(row,['id','approved','by','at']);
  return fields(row,employeeSettingFields);
}
function simulationView(data,scope,now=Date.now()){
  const result={};
  for(const [table,rows] of Object.entries(data)){
    if(!simTables.has(table))continue;
    result[table]=rows.filter(r=>simulationVisible(table,r,scope,data)).map(r=>{
      if(table==='settings')return simulationSetting(r,scope);
      if(table==='payroll'&&!scope.admin){
        const id=scope.emp.id;
        return {...fields(r,['id','month','status','approvedAt']),rows:{[id]:r.rows[id]}};
      }
      if(table==='employees'&&r.id!==scope.emp.id&&(!scope.team.has(r.id)||!scope.can('people')))return fields(r,['id','firstName','lastName','unitId','positionId','managerId','status']);
      if(table==='tests'&&!trialAuthor(r,scope))return {...r,questions:(r.questions||[]).map(q=>fields(q,['id','text','options']))};
      if(table==='testruns'){
        const quiz=data.tests?.find(t=>t.id===r.testId);
        const result=publicTrialRun(trialRunView(r,quiz,now));
        if(quiz&&r.employeeId!==scope.emp.id&&!trialAuthor(quiz,scope)){
          const {answers,...summary}=result;
          return summary;
        }
        return result;
      }
      if(table==='users')return fields(r,['id','employeeId','role','active','username']);
      return r;
    });
  }
  return result;
}
function trialAuthor(test,scope){
  return scope.admin||scope.can('surveys')&&test.by===scope.emp.id;
}
// Quiz windows authored as datetime-local use the company's Tbilisi time.
function trialTime(value){
  return Date.parse(/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?$/.test(value)?value+'+04:00':value);
}
function publicTrialRun(run){
  if(!Object.hasOwn(run,'receivedAt'))return run;
  const {receivedAt,...fields}=run;
  return fields;
}
function trialDeadline(test,run){
  const duration=Number(test.durationMin)||20;
  return Math.min(trialTime(run.receivedAt||run.startedAt)+duration*60000,test.endAt?trialTime(test.endAt):Infinity);
}
function validTrialAnswers(test,answers){
  if(!answers||typeof answers!=='object'||Array.isArray(answers))return false;
  return Object.entries(answers).every(([id,value])=>{
    const question=test.questions.find(q=>q.id===id);
    return question&&(value===null||value===''||Number.isInteger(Number(value))&&
      ['number','string'].includes(typeof value)&&String(value).trim()!==''&&Number(value)>=0&&Number(value)<question.options.length);
  });
}
function gradeTrial(test,run,answers,now){
  const end=trialDeadline(test,run), auto=now>=end, endedAt=auto?end:now;
  let correct=0,wrong=0;
  for(const question of test.questions){
    const option=answers[question.id];
    if(option==null||option==='')continue;
    if(Number(option)===Number(question.correct))correct++;else wrong++;
  }
  const total=test.questions.length,pct=total?Math.round(correct*100/total):0;
  return {...run,answers,status:'done',correct,wrong,blank:total-correct-wrong,total,pct,passed:pct>=(test.passPct||0),
    autoSubmit:auto,endedAt:new Date(endedAt).toISOString(),timeSpentSec:Math.max(0,Math.round((endedAt-trialTime(run.receivedAt||run.startedAt))/1000))};
}
function trialRunView(run,test,now){
  return test&&run.status==='in_progress'&&now>=trialDeadline(test,run)?gradeTrial(test,run,run.answers||{},now):run;
}
function trialWindow(test,now){
  return (!test.startAt||now>=trialTime(test.startAt))&&(!test.endAt||now<trialTime(test.endAt));
}
function validTrialRun(data,scope,old,r){
  if(!r||r.employeeId!==scope.emp.id||old?.status==='done')return false;
  const t=data.tests?.find(row=>row.id===r.testId),now=Date.now();
  if(!t||t.status!=='active'||!intendedTest(t,scope.emp,data)||!Number.isInteger(r.attemptNo)||!validTrialAnswers(t,r.answers))return false;
  if(old){
    if(old.employeeId!==r.employeeId||old.testId!==r.testId||old.startedAt!==r.startedAt||old.attemptNo!==r.attemptNo)return false;
    if(r.status==='done')return true; // Legacy clients' score fields are replaced by the server.
    return r.status==='in_progress'&&now<trialDeadline(t,old)&&
      Object.keys({...publicTrialRun(old),...r}).every(k=>k==='answers'||simSame(old[k],r[k]))&&!Object.hasOwn(r,'receivedAt');
  }
  const runs=data.testruns.filter(x=>x.testId===t.id&&x.employeeId===r.employeeId);
  return r.status==='in_progress'&&!runs.some(x=>trialRunView(x,t,now).status==='in_progress')&&r.attemptNo===runs.length+1&&
    r.attemptNo<=(t.attempts||1)+(t.grants?.[r.employeeId]||0)&&Math.abs(trialTime(r.startedAt)-now)<60000&&
    Object.keys(r).every(k=>['id','testId','employeeId','attemptNo','status','startedAt','answers','total'].includes(k))&&trialWindow(t,now);
}
function applyTrialQuiz(data,scope,action,now){
  const runs=data.testruns??=[], employeeId=scope.emp.id;
  const run=runs.find(r=>r.id===action.runId);
  const test=data.tests?.find(t=>t.id===(action.kind==='start'?action.testId:run?.testId));
  if(!test||test.status!=='active'||!intendedTest(test,scope.emp,data)||run&&(run.employeeId!==employeeId||run.testId!==test.id))return {status:403};
  if(!Array.isArray(test.questions)||!test.questions.length)return {status:422};
  if(action.kind==='start'){
    if(run)return {body:{run:trialRunView(run,test,now)}};
    if(!trialWindow(test,now))return {status:409};
    const attempts=runs.filter(r=>r.testId===test.id&&r.employeeId===employeeId),previous=[];
    for(const existing of attempts){
      if(existing.status!=='in_progress')continue;
      const final=trialRunView(existing,test,now);
      if(final===existing)return {body:{run:existing}};
      previous.push(final);
    }
    if(attempts.length>=(test.attempts||1)+(test.grants?.[employeeId]||0))return {status:409};
    for(const final of previous)runs[runs.findIndex(r=>r.id===final.id)]=final;
    const fresh={id:action.runId,testId:test.id,employeeId,attemptNo:attempts.length+1,status:'in_progress',startedAt:new Date(now).toISOString(),answers:{},total:test.questions.length};
    runs.push(fresh);
    return {changed:true,body:{run:fresh,previous}};
  }
  if(!run)return {status:403};
  const result=trialRunView(run,test,now);
  if(action.kind==='review'){
    if(result.status!=='done'||test.reveal==='never'||test.reveal==='deadline'&&(!test.endAt||now<trialTime(test.endAt)))return {status:403};
    return {body:{questions:test.questions.map(q=>fields(q,['id','text','options','correct','explain']))}};
  }
  if(run.status==='done')return {body:{run}};
  let next=result;
  if(result.status!=='done'){
    if(action.kind==='expire')return {body:{run}};
    if(action.kind==='answer'){
      const answer={[action.questionId]:action.option};
      if(action.option==null||action.option===''||!validTrialAnswers(test,answer))return {status:422};
      next={...run,answers:{...run.answers,...answer}};
    }else if(action.kind==='finish'){
      // Answers are saved independently so concurrent devices cannot erase each other's choices.
      next=gradeTrial(test,run,run.answers||{},now);
    }else return {status:422};
  }
  runs[runs.indexOf(run)]=next;
  return {changed:true,body:{run:next}};
}
function validNewsReceipt(data,scope,old,row){
  const emp=scope.emp.id, article=data.news?.find(n=>n.id===row?.nid);
  if(!row||row.eid!==emp||row.id!==row.nid+'_'+emp||!simulationNewsFor(article,scope.emp,data))return false;
  if(!Number.isFinite(Date.parse(row.readAt))||row.ackAt&&(!article.ack||!Number.isFinite(Date.parse(row.ackAt))))return false;
  if(!old)return Object.keys(row).every(k=>['id','nid','eid','readAt','ackAt'].includes(k));
  return row.readAt===old.readAt&&(!old.ackAt||row.ackAt===old.ackAt)&&
    Object.keys({...old,...row}).every(k=>k==='ackAt'||simSame(old[k],row[k]));
}
function simulationCanEdit(table,old,r,s,data,edits){
  const row=r||old,emp=s.emp.id,own=subjectOf(row)===emp,member=s.team.has(subjectOf(row));
  const consistent=!old||!r||subjectOf(old)===subjectOf(r);
  if(protectedMailTable(table)||table==='settings'&&r&&(Object.hasOwn(r,'dirKey')||old?.id==='main'&&old.directorId!==r.directorId))return false;
  if(!consistent||!row||!simTables.has(table)||globalThis.HRAssessmentLedger.targetTable(table))return false;
  if(table==='ratingAppeals')return !old&&r&&globalThis.HRAssessmentLedger.validAppeal(data,r,emp,r.kind!=='request'&&s.can('inbox'),s.admin);
  if(table==='ratingChanges')return s.admin&&!old&&r&&globalThis.HRAssessmentLedger.validAppend(data,r,emp);
  if(table==='settings'&&row.id==='main'&&(!r||!r.demoWorkspace||!r.assignedSimulation||!r.simulationAppealsSeeded))return false;
  if(table==='igmsg'&&!old){
    const official=s.user.role==='admin'||s.user.role==='manager';
    return !!r&&r.byEmp===emp&&(!r.adm||official)&&data.units.some(u=>u.id===r.unit&&u.type!=='org')&&
      (s.admin||s.manager||s.branch(r.unit,'chat'));
  }
  // 2026-12-11: ✅/❌ marks on internal-group messages — whoever can see the message may set or clear only their own mark (rx[userId]); nothing else may change.
  if(table==='igmsg'&&old&&r&&!s.admin){
    const a=old.rx||{},b=r.rx||{},me=s.user.id;
    return simulationVisible('igmsg',old,s,data)&&Object.keys({...old,...r}).every(k=>k==='rx'||simSame(old[k],r[k]))&&
      Object.keys({...a,...b}).every(k=>k===me?(b[k]==null||b[k]==='ok'||b[k]==='no'):simSame(a[k],b[k]));
  }
  if(table==='testruns'&&r)return validTrialRun(data,s,old,r);
  if(table==='newsr')return validNewsReceipt(data,s,old,r);
  if(s.admin)return true;
  if(old&&!simulationVisible(table,old,s,data))return false;
  switch(table){
    case 'users':case 'settings':case 'units':case 'positions':case 'payroll':case 'advances':case 'registrations':return false;
    case 'employees':
      return old&&r&&old.id===emp&&Object.keys({...old,...r}).every(k=>['phone','email','photo'].includes(k)||simSame(old[k],r[k]));
    case 'applications':
      if(s.can('inbox')&&member&&!own)return true;
      if(!own&&old&&r&&coverAnswerOnly(old,r,emp))return true;
      if(!own||!r)return false;
      if(!old)return r.status==='pending'&&(!r.byId||r.byId===emp)&&r.type!=='remark';
      return ['pending','cancelled'].includes(r.status)&&['pending','cancelled','proposed'].includes(old.status)||
        r.status===old.status&&['comments','history','explanation','ackAt'].some(k=>!simSame(r[k],old[k]))&&
        Object.keys({...r,...old}).every(k=>['comments','history','explanation','ackAt'].includes(k)||simSame(r[k],old[k]));
    case 'testruns':return !r&&member&&data.tests.some(t=>t.id===row.testId&&trialAuthor(t,s));
    case 'tests':case 'surveys':
      return s.can('surveys')&&(old?old.by===emp:!r||r.by===emp);
    case 'survdone':return own&&!old&&r&&data.surveys?.some(v=>v.id===r.surveyId&&v.status==='active'&&simulationVisible('surveys',v,s,data));
    case 'survresp':
      return !old&&r&&edits.some(([c,,,d])=>c==='survdone'&&d?.surveyId===r.surveyId&&d.employeeId===emp)&&
        (own||r.anon===true&&data.surveys?.some(v=>v.id===r.surveyId&&v.anon===true));
    case 'audit':return !old&&r?.by===emp;
    case 'notifications':return !old&&r&&data.employees.some(e=>e.id===r.employeeId)||own&&r&&Object.keys({...old,...r}).every(k=>['read','readAt'].includes(k)||simSame(old[k],r[k]));
    case 'acks':case 'payconf':return own;
    case 'attendance':case 'avail':case 'shiftev':case 'chkdone':return own||s.can('work')&&member;
    case 'swaps':return !old?r?.fromId===emp:old.fromId===r?.fromId&&old.toId===r?.toId&&
      (s.can('work')&&(s.team.has(r.fromId)||s.team.has(r.toId))||emp===r.fromId&&['awaiting_mate','cancelled'].includes(r.status)||emp===r.toId&&old.status==='awaiting_mate'&&['pending','declined'].includes(r.status));
    case 'shifts':return s.can('work')&&member||own&&edits.some(([c,,,o])=>c==='openshift'&&o?.claimedBy===emp&&o.date===row.date&&o.scheduleId===row.scheduleId);
    case 'openshift':return s.can('work')&&s.branches.has(row.unitId)||old?.status==='open'&&r?.status==='claimed'&&r.claimedBy===emp&&old.unitId===r.unitId&&old.date===r.date;
    case 'chktpl':case 'schedules':return s.can('work')&&(!row.unitId||s.branches.has(row.unitId));
    case 'documents':return s.can('docs')&&(!row.unitId||s.branches.has(row.unitId));
    case 'news':return s.can('board')&&row.by===emp;
    case 'igmsg':return false;
    case 'chats':return (!old?r:old).byEmp===emp;
    case 'chatconv':return data.chats?.some(c=>c.id===row.chatId&&c.byEmp===emp)||edits.some(([c,,,v])=>c==='chats'&&v?.id===row.chatId&&v.byEmp===emp);
    case 'chatmsg':return !old&&r.byEmp===emp&&simulationVisible(table,r,s,data);
    case 'chatread':return row.userId===s.user.id;
    case 'sos':
      if(!old)return r?.byEmp===emp;
      if(s.manager&&s.team.has(row.byEmp))return true;
      if(old.byEmp!==emp||old.status!=='open'||!r)return false;
      // The sender may close their own open request ("resolved"); nothing else about it may change.
      if(r.status==='resolved'&&r.resolvedBy===emp)
        return Object.keys({...old,...r}).every(k=>k==='status'||k==='resolvedBy'||k==='resolvedAt'||simSame(old[k],r[k]));
      return r.noticeRetry===(old.noticeRetry||0)+1&&
        Object.keys({...old,...r}).every(k=>k==='noticeRetry'||simSame(old[k],r[k]));
    case 'feedback':return !old&&r&&(r.anon&&!r.fromId||r.fromId===emp);
    case 'sms':return !old&&r;
    case 'violations':return s.can('inbox')&&member&&!own;
    case 'hrmsgs':case 'callins':return member&&!own&&(s.can('inbox')||s.can(table==='hrmsgs'?'people':'work'))||own&&!!old&&!!r;
    case 'trainings':
      if(!old)return r?.byEmp===emp&&(r.status==='pending'||s.can('surveys')&&r.status==='approved'&&(!r.empId||s.team.has(r.empId)));
      if(old.byEmp===emp&&old.status==='pending'&&r&&r.status==='cancelled'&&Object.keys({...old,...r}).every(k=>k==='status'||k==='resolvedBy'||k==='resolvedAt'||simSame(old[k],r[k])))return true;
      return s.can('surveys')&&s.team.has(old.byEmp)&&r?.byEmp===old.byEmp&&r.empId===old.empId;
    case 'certs':return s.can('people')&&member||own&&r&&(old||r.by===emp);
    default:return false;
  }
}

// Derive notices from already-authorized new messages using the complete trial roster.
// Recipient directories and other users' notification records stay on the server.
function routeSimulationChat(data,scope,created){
  const actor=scope.emp.id, now=Date.now(), fallbackTime=new Date(now).toISOString();
  const notices=data.notifications??=[], handled=new Set();
  const newThreads=new Set(created.filter(([t])=>t==='chats').map(([,r])=>r.id));
  const sent=created.filter(([t])=>t==='notifications').map(([,r])=>r);
  const branches=new Map(data.units.map(unit=>[unit.id,unit.name||unit.code||'ობიექტი']));
  const employeeName=[scope.emp.firstName,scope.emp.lastName].filter(Boolean).join(' ');
  const notify=(employeeId,text,at,extra)=>{
    const matches=n=>n.employeeId===employeeId&&Object.entries(extra).every(([k,v])=>n[k]===v);
    if(!employeeId||employeeId===actor||sent.some(matches))return;
    const row={id:crypto.randomUUID(),employeeId,text,type:'info',at,read:false,...extra};
    notices.push(row);sent.push(row);
  };
  for(const [table,row] of created){
    if(!['chatconv','chatmsg','igmsg'].includes(table))continue;
    const at=Number.isFinite(Date.parse(row.at))?row.at:fallbackTime;
    if(table==='igmsg'){
      if(row.byEmp!==actor)continue;
      const key=JSON.stringify([table,row.unit,row.sendId||row.id]);
      if(handled.has(key))continue;handled.add(key);
      const text='👥 '+(branches.get(row.unit)||'ობიექტი')+' — შიდა ჯგუფი: '+(row.adm?'ადმინისტრატორი':employeeName);
      for(const recipient of HRChatRouting.recipients(row.unit,actor,now,data))notify(recipient,text,at,{igUnit:row.unit});
      continue;
    }
    const cv=table==='chatconv'?row:data.chatconv?.find(r=>r.id===row.convId&&r.chatId===row.chatId);
    const thread=cv&&data.chats?.find(r=>r.id===cv.chatId);
    if(!thread)continue;
    const key=JSON.stringify([table,cv.id,row.broadcastId||row.replyId||row.id]);
    if(handled.has(key))continue;handled.add(key);
    const extra={chatC:true,chatId:thread.id,convId:cv.id};
    const senderName=thread.adm?'🛠 ადმინისტრაცია':(branches.get(thread.byUnit)||'ობიექტი');
    const adminReply=table==='chatmsg'&&scope.admin&&row.side==='admin';
    if(table==='chatmsg'&&row.byEmp!==actor)continue;
    if(table==='chatmsg'&&thread.byEmp!==actor){
      notify(thread.byEmp,adminReply?'🛠 ადმინისტრაცია ჩაერთო მიმოწერაში':'💬 პასუხი — '+(branches.get(cv.unit)||'ობიექტი'),at,extra);
      if(!adminReply)continue;
    }
    const text=table==='chatconv'
      ?(newThreads.has(thread.id)?'💬 ახალი სამსახურებრივი კითხვა — '+senderName:'💬 '+senderName+': '+(thread.text||'(ფოტო)').slice(0,70))
      :(adminReply?'🛠 ადმინისტრაცია: ახალი წერილი':'💬 '+senderName+': ახალი წერილი');
    for(const recipient of HRChatRouting.recipients(cv.unit,actor,now,data))notify(recipient,text,at,extra);
  }
}

// Return only the receipt count to the employee who registered this request.
function routeSimulationSos(data,scope,edits){
  const requests=edits.filter(([table,,,row])=>table==='sos'&&row?.byEmp===scope.emp.id&&row.status==='open');
  if(requests.length!==1)return null;
  const [,id]=requests[0],ticket=data.sos?.find(r=>r.id===id&&r.byEmp===scope.emp.id);
  if(!ticket)return null;
  const director=data.settings.find(r=>r.id==='main')?.directorId;
  const targets=new Set(data.users.filter(u=>u.role==='admin'&&u.active!==false).map(u=>u.employeeId));
  const now=new Date().toISOString(), name=[scope.emp.firstName,scope.emp.lastName].filter(Boolean).join(' ');
  const text='🆘 სასწრაფო — '+name+(ticket.text?' · '+String(ticket.text).slice(0,90):'');
  const notices=data.notifications??=[];
  const recipients=new Set(notices.filter(n=>n.sosId===id).map(n=>n.employeeId));
  for(const employeeId of targets){
    if(!employeeId||employeeId===scope.emp.id||recipients.has(employeeId)||
       !data.employees.some(e=>e.id===employeeId&&activeSimulationEmployee(e)))continue;
    notices.push({id:crypto.randomUUID(),employeeId,text,type:'bad',at:now,read:false,sosId:id});
    recipients.add(employeeId);
  }
  return recipients.size;
}
