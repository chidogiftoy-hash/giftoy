// Each correction is a new immutable entry. Its result is projected over the
// saved facts and rules when analytics is read; the source rows stay intact.
(() => {
  'use strict';
  const cases='ratingCases', rules='ratingRules', journal='ratingChanges';
  const targetTable=name=>name===cases||name===rules;
  const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const text=s=>typeof s==='string'&&s.trim().length>0;
  const actions={create:cases,review:cases,correct:cases,company:rules,action:rules,individual:rules,rules};
  function head(data,table,id) {
    let last=null;
    for(const change of data[journal]||[])if(change.table===table&&change.target===id&&(!last||change.version>last.version))last=change;
    return last;
  }
  function rows(data,table) {
    if(!data[journal]?.length)return data[table]||[];
    const result=new Map((data[table]||[]).map(r=>[r.id,r])),versions=new Map();
    for(const c of data[journal]){
      if(c.table!==table||!c.after||c.version<=(versions.get(c.target)||0))continue;
      versions.set(c.target,c.version);result.set(c.target,c.after);
    }
    return [...result.values()];
  }
  function validWeights(w) {return Array.isArray(w)&&w.length===6&&w.every(n=>Number.isInteger(n)&&n>=0&&n<=100)&&w.reduce((a,b)=>a+b,0)===100}
  function validTiming(p) {
    return object(p)&&Array.isArray(p.caps)&&p.caps.length>0&&p.caps.every((n,i)=>Number.isSafeInteger(n)&&n>=0&&(!i||n>p.caps[i-1]))&&
      Array.isArray(p.points)&&p.points.length===p.caps.length+1&&p.points.every(n=>Number.isInteger(n)&&n>=-100&&n<=0)&&
      (p.missing==null||(Number.isInteger(p.missing)&&p.missing>=-100&&p.missing<=0));
  }
  const clock=value=>typeof value==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(value);
  function actionRules(data,month){
    const latest=new Map();
    for(const row of rows(data,rules)){
      if(row.scope!=='action'||row.month>month)continue;
      if(!latest.has(row.key)||latest.get(row.key).month<row.month)latest.set(row.key,row);
    }
    return [...latest.values()].filter(rule=>!rule.retired);
  }
  function allows(rule,date,time){
    if(!clock(time)||!/^\d{4}-\d{2}-\d{2}$/.test(date))return false;
    const day=new Date(date+'T12:00:00Z');
    if(!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==date||!rule.days.includes(day.getUTCDay()))return false;
    if(!rule.start)return true;
    return rule.start<=rule.end?time>=rule.start&&time<=rule.end:time>=rule.start||time<=rule.end;
  }
  function caseSnapshotMatches(snapshot,row) {
    return object(snapshot)&&snapshot.title===row.reason&&snapshot.plan===String(row.plan??'')&&snapshot.fact===String(row.fact??'')&&
      snapshot.dayOffset===(Number(row.dayOffset)||0)&&snapshot.time===String(row.time??'')&&snapshot.points===Number(row.points);
  }
  function validAppend(data,event,actor) {
    if(!object(event)||!text(actor)||event.actorId!==actor||!text(event.actorName)||!text(event.note)||event.note.length>1000||
      !text(event.id)||!text(event.target)||!Object.hasOwn(actions,event.kind)||actions[event.kind]!==event.table||
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(event.month)||!Number.isFinite(Date.parse(event.at))||
      !object(event.after)||event.after.id!==event.target||event.after.revision!==event.id||(event.before!==null&&!object(event.before)))return false;
    if((data[journal]||[]).some(x=>x.id===event.id))return false;
    const prior=head(data,event.table,event.target),base=prior?.after||(data[event.table]||[]).find(r=>r.id===event.target);
    if(event.version!==(prior?.version||0)+1||event.parent!==(prior?.id||null)||event.baseRevision!==(base?.revision||null))return false;
    const after=event.after;
    if(event.table===rules){
      if(after.month!==event.month||after.author!==actor||after.at!==event.at||after.note!==event.note||!object(event.before))return false;
      if(base&&((base.weights!=null&&!same(base.weights,event.before.weights))||(base.attendance&&!same(base.attendance,event.before.attendance))||
        (base.policies&&!same(base.policies,event.before.policies))))return false;
      if(event.kind==='action'&&((after.appliesTo&&!(data.employees||[]).some(e=>e.id===after.appliesTo))||(event.before.revision&&(event.before.appliesTo||'')!==(after.appliesTo||''))))return false;
      if(event.kind==='action'&&after.retired===true&&!event.before.revision)return false;
      if(event.kind==='action')return (actionRules(data,event.month).find(r=>r.key===after.key)?.revision||null)===(event.before.revision||null)&&after.scope==='action'&&text(after.key)&&after.id==='action:'+after.key+':'+after.month&&
        text(after.name)&&after.name.length<=120&&Number.isInteger(after.group)&&after.group>=0&&after.group<6&&
        Number.isInteger(after.points)&&after.points!==0&&after.points>=-100&&after.points<=5&&
        Array.isArray(after.days)&&after.days.length>0&&after.days.every(d=>Number.isInteger(d)&&d>=0&&d<=6)&&new Set(after.days).size===after.days.length&&
        ((after.start===''&&after.end==='')||(clock(after.start)&&clock(after.end)));
      if(event.kind==='company')return after.scope==='company'&&event.target==='company:'+event.month&&validWeights(after.weights)&&validTiming(after.attendance);
      if(event.kind==='rules')return !after.employeeId&&text(after.position)&&event.target==='position:'+after.position+':'+event.month&&validWeights(after.weights);
      return after.scope==='employee'&&text(after.employeeId)&&event.target==='employee:'+after.employeeId+':'+event.month&&(data.employees||[]).some(e=>e.id===after.employeeId)&&
        (after.weights==null||validWeights(after.weights))&&object(after.policies)&&Object.entries(after.policies).every(([key,p])=>/^[0-5]$/.test(key)&&validTiming(p));
    }
    const before=event.before;
    if(!text(after.employeeId)||!(data.employees||[]).some(e=>e.id===after.employeeId)||!Number.isInteger(after.status)||after.status<0||after.status>4||
      !Number.isInteger(after.group)||after.group<0||after.group>5||!Number.isInteger(after.points)||after.points< -100||after.points>5||
      !text(after.reason)||!/^\d{4}-\d{2}-\d{2}$/.test(after.date)||after.date.slice(0,7)!==event.month||
      !Array.isArray(after.history)||!after.history.length)return false;
    const last=after.history.at(-1);
    if(!last||last.authorId!==actor||last.at!==event.at||last.note!==event.note||last.to!==after.status)return false;
    if(event.kind==='create'&&after.actionKey){
      const rule=actionRules(data,event.month).find(r=>r.key===after.actionKey);
      if(!rule||(rule.appliesTo&&rule.appliesTo!==after.employeeId)||rule.revision!==after.actionRevision||rule.points!==after.points||rule.group!==after.group||!allows(rule,after.date,after.time))return false;
    }
    if(event.kind==='create')return !base&&before===null&&after.status===2&&after.automaticallyRecorded===true&&actor!==after.employeeId&&after.history.length===1&&text(after.evidence);
    if(!before||before.id!==after.id||before.employeeId!==after.employeeId||before.date!==after.date||before.group!==after.group||
      (base&&(base.employeeId!==after.employeeId||base.date!==after.date||base.group!==after.group))||
      !same(after.history.slice(0,-1),base?.history||[])||String(after.evidence||'')!==String((base||before).evidence||'')||
      (actor===after.employeeId&&after.status===2))return false;
    if(base&&['reason','status','time','plan','fact','dayOffset','revision'].some(k=>Object.hasOwn(base,k)&&base[k]!==before[k]))return false;
    if(!base&&!(data.shifts||[]).some(s=>s.employeeId===after.employeeId&&s.date===after.date&&event.target==='shift:'+after.employeeId+':'+after.date+':'+s.scheduleId))return false;
    if(event.kind==='review')return !(base||before).automaticallyRecorded&&last.from===before.status&&(!before.unrecorded||after.status!==2)&&
      (actor!==after.employeeId||after.status===before.status||after.status===4)&&
      ['reason','unit','time','plan','fact','points','dayOffset','unrecorded','pointsSource'].every(k=>before[k]===after[k]);
    return last.kind==='correction'&&last.from===before.status&&after.status===(before.status===2&&after.employeeId===actor?0:before.status)&&
      caseSnapshotMatches(last.before,before)&&caseSnapshotMatches(last.after,after);
  }
  function entry(data,table,record,meta) {
    const prior=head(data,table,record.id);
    const base=prior?.after||(data[table]||[]).find(r=>r.id===record.id);
    return {...meta,id:record.revision,target:record.id,table,version:(prior?.version||0)+1,parent:prior?.id||null,baseRevision:base?.revision||null,after:record};
  }
  const appealKey=(employeeId,caseId)=>'appeal:'+encodeURIComponent(employeeId)+':'+encodeURIComponent(caseId);
  function canReviewAppeal(data,row,actor,admin){
    const employee=(data.employees||[]).find(e=>e.id===row.employeeId);
    if(!employee||employee.id===actor)return false;
    if(admin||employee.managerId===actor)return true;
    if(!row.caseId?.startsWith('simulation:'))return false;
    const managers=new Set((data.users||[]).filter(u=>u.role==='manager'||u.role==='admin').map(u=>u.employeeId));
    const eligible=data.employees.filter(e=>e.id!==employee.id&&managers.has(e.id)&&['active','decret'].includes(e.status));
    if(eligible.some(e=>e.id===employee.managerId))return false;
    eligible.sort((a,b)=>Number(b.unitId===employee.unitId)-Number(a.unitId===employee.unitId)||a.id.localeCompare(b.id));
    return eligible[0]?.id===actor;
  }
  function needsReviewer(data,request,portal=false){
    const config=data.settings?.find(r=>r.id==='main');
    if(!config||!Array.isArray(data.users))return false;
    const active=new Set((data.employees||[]).filter(e=>['active','decret'].includes(e.status)).map(e=>e.id));
    return !data.users.some(u=>{
      const admin=u.role==='admin'&&(!portal||u.employeeId===config.directorId);
      return active.has(u.employeeId)&&(admin||u.role==='manager')&&canReviewAppeal(data,request,u.employeeId,admin);
    });
  }
  const trainingFact=row=>Boolean(row&&(row.training||row.trainingRequest||row.simulation||/^(simulation:|sample-rating-)/.test(row.caseId||row.id)));
  const practiceEnabled=data=>Boolean(data.settings?.some(r=>r.id==='main'));
  function practiceRows(data,e,month,timing,saved=[]){
    const sim=globalThis.AssessmentSimulation;
    const facts=new Map();
    if(sim){
      const generated=month===sim.trainingMonth&&practiceEnabled(data)?sim.trainingRows(e.id,e.unitId,month,timing):sim.rowsFor(e.id,e.unitId,month,timing);
      for(const r of generated)facts.set(r.id,{...r,training:true});
    }
    for(const r of saved)facts.set(r.id,{...r,training:true});
    return [...facts.values()];
  }
  function filingDay(request){
    const hr=globalThis.AssessmentHR;
    return hr.dayOf(hr.instant(request.at))||(/^\d{4}-\d\d-\d\d$/.test(request.date)?request.date:'');
  }
  function appealJournal(data,employeeId,practice=false){
    const saved=data.ratingAppeals||[],sampleCases=new Set();
    for(const c of rows(data,cases))if(trainingFact(c))sampleCases.add(appealKey(c.employeeId,c.id));
    for(const r of saved)if(trainingFact(r))sampleCases.add(appealKey(r.employeeId,r.caseId));
    const scoped=saved.filter(r=>(!employeeId||r.employeeId===employeeId)&&sampleCases.has(appealKey(r.employeeId,r.caseId))===practice);
    const sim=globalThis.AssessmentSimulation;
    if(!practice||!sim||!practiceEnabled(data)||data.settings.some(r=>r.id==='main'&&r.simulationAppealsSeeded))return scoped;
    const director=data.settings.find(r=>r.id==='main').directorId;
    const staff=data.employees||[];
    const result=[...scoped],ids=new Set(scoped.map(r=>r.id));
    function addExample(e,fact){
      if(!fact||(employeeId&&e.id!==employeeId))return;
      const id=appealKey(e.id,fact.id);
      if(ids.has(id))return;
      ids.add(id);
      result.push({id,caseId:fact.id,employeeId:e.id,actor:e.id,kind:'request',training:true,date:fact.date,
        month:sim.trainingMonth,at:fact.date+'T'+fact.time+':00+04:00',title:fact.reason,
        note:'ჩანაწერში წერია „'+fact.fact+'“. ჩემი ინფორმაციით, ჩანაწერი არასრულია. გთხოვთ, გადაამოწმოთ პირველწყარო და ქულა.'});
    }
    for(const e of staff.filter(e=>e.status==='active'&&e.id!==director).slice(0,2)){
      const facts=sim.trainingRows(e.id,e.unitId,sim.trainingMonth);
      addExample(e,facts.find(r=>r.points<0&&!r.id.endsWith(':0'))||facts.find(r=>r.id.endsWith(':4')));
    }
    // Older versions saved only the decision when reviewing a generated request.
    for(const d of scoped)if(d.trainingRequest&&!ids.has(appealKey(d.employeeId,d.caseId))){
      const e=staff.find(e=>e.id===d.employeeId);
      if(e)addExample(e,sim.trainingRows(e.id,e.unitId,sim.trainingMonth).find(r=>r.id===d.caseId));
    }
    return result;
  }
  function validAppeal(data,row,actor,manager,admin){
    if(!object(row)||!text(actor)||!text(row.caseId)||!text(row.employeeId)||row.actor!==actor||
      !Number.isFinite(Date.parse(row.at))||!text(row.title)||row.title.length>500||!/^\d{4}-\d{2}-\d{2}$/.test(row.date))return false;
    const employee=(data.employees||[]).find(e=>e.id===row.employeeId);
    const saved=rows(data,cases).find(c=>c.employeeId===row.employeeId&&c.id===row.caseId);
    const practice=trainingFact(row)||trainingFact(saved);
    const key=appealKey(row.employeeId,row.caseId),journal=appealJournal(data,undefined,practice);
    if(!employee||journal.some(x=>x.id===row.id)||(data.ratingAppeals||[]).some(x=>x.id===row.id))return false;
    if(row.kind==='request'){
      if(manager||actor!==employee.id||row.id!==key||!text(row.note)||row.note.length>1000)return false;
      if(practice){
        if(!practiceEnabled(data))return false;
        const sample=saved&&trainingFact(saved)?saved:practiceRows(data,employee,row.date.slice(0,7)).find(r=>r.id===row.caseId);
        return !!sample&&!sample.unrecorded&&sample.status===2&&sample.date===row.date&&sample.reason===row.title;
      }
      if(row.caseId.startsWith('source:')){
        const source=globalThis.AssessmentHR?.sourceRows(data,employee.id,row.month||row.date.slice(0,7),Date.now()).get(row.caseId);
        return !!source&&source.date===row.date;
      }
      if(saved)return !saved.simulation&&saved.reason===row.title&&saved.date===row.date;
      return (data.shifts||[]).some(s=>!s.simulation&&s.employeeId===employee.id&&s.date===row.date&&row.caseId==='shift:'+employee.id+':'+s.date+':'+s.scheduleId);
    }
    const request=journal.find(x=>x.id===key&&x.kind==='request');
    return ['accept','deny'].includes(row.kind)&&row.id===key+':decision'&&manager&&actor!==employee.id&&
      canReviewAppeal(data,row,actor,admin)&&request?.date===row.date&&request.title===row.title;
  }
  globalThis.HRAssessmentLedger={appealJournal,trainingFact,practiceEnabled,practiceRows,filingDay,canReviewAppeal,needsReviewer,validAppeal,appealKey,actionRules,allows,targetTable,rows,entry,validAppend};
})();
