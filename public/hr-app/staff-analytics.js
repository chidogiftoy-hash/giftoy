(()=>{
  'use strict';
  const title='რეიტინგი';
  // Numeric group ids 0–4 and stored five-position weights predate the separate coverage direction.
  const groups=['დასწრება და პუნქტუალობა','დროული რეაგირება','დავალებები და ხარისხი','პასუხისმგებლობა','ცვლის გადაბარება','ობიექტის დაფარვა'];
  const displayOrder=[5,0,2,1,4,3];
  const oldWeights=[30,20,25,15,10,0];
  const referenceWeights=[20,15,20,10,10,25];
  const statuses=['გადასამოწმებელი','განმარტების მოლოდინში','ფაქტი დადასტურდა','არ დადასტურდა','გასაჩივრებული'];
  const statusKeys=['pending','explanation','confirmed','rejected','appeal'];
  const hr=window.AssessmentHR;
  const ui=window.AssessmentView, edits=window.AssessmentEdits, text=ui.escape;
  let month='', person='', tab='people', query='', unit='', position='', direction='', status='', moreFilters=false;
  let demo=false;
  let editPerson='',editCase='',journalPeriod='month';
  const ledger=window.HRAssessmentLedger;
  let visibleRules=null;
  const recorded=table=>table==='ratingRules'&&visibleRules?visibleRules:ledger.rows(col,table);
  let returnPerson='',returnScroll={window:0,body:0,main:0};
  let screen=initialScreen(),overviewReturn=null;
  for (const key of ['ratingCases','ratingRules','ratingChanges','ratingAppeals']) if (!COLS.includes(key)) { COLS.push(key); col[key]=[]; }
  const managed=()=>S.workspace==='admin'&&!S.viewAs&&isMgr();
  const people=()=>!S.me||!S.emp||S.viewAs?[]:managed()?(isAdmin()?col.employees:myTeam()):[S.emp];
  const employee=()=>people().find(e=>e.id===(managed()?person:S.emp?.id)&&(!managed()||!S.mgUnit||e.unitId===S.mgUnit));
  const canAdmin=()=>!!S.me&&!!S.emp&&managed()&&isAdmin()&&!S.readOnly;
  const inAdmin=()=>S.view==='staffRatingChanges'&&canAdmin();
  const editorEmployee=()=>people().find(e=>e.id===editPerson&&(!S.mgUnit||e.unitId===S.mgUnit));
  const entry=()=>{
    return '<button type="button" class="btn" onclick="staffRatings.open()">რეიტინგი ›</button>';
  };
  const previousReports=reportsView;
  reportsView=function(...args){return previousReports.apply(this,args)+(people().length?'<section class="card">'+entry()+'</section>':'')};
  const oldNav=V3NAV;
  V3NAV=function(...args){
    const nav=oldNav.apply(this,args);
    if(managed()&&!nav.some(item=>item[0]==='staffRatings'))nav.push(['staffRatings',title]);
    return nav;
  };
  const {instant}=hr;
  function timeStamp(stamp) {
    const ms=instant(stamp);if(!Number.isFinite(ms))return stamp||'';
    const date=hr.dayOf(ms);
    return ui.dateLabel(date)+' '+date.slice(0,4)+' · '+hr.clock(ms);
  }
  function periodData(period=month,employeeId) {
    const included=row=>!employeeId||row.employeeId===employeeId;
    const people=new Map(),today=todayISO();
    const get=id=>{
      if(!people.has(id))people.set(id,{shifts:[],perDay:new Map(),punches:new Map(),cases:[],samples:[],leave:[],decisions:new Map()});
      return people.get(id);
    };
    for(const row of col.shifts)if(included(row)&&hr.factual(row)&&row.date?.startsWith(period+'-')){
      const schedule=byId('schedules',row.scheduleId);
      if(!hr.span(row,schedule))continue;
      const records=get(row.employeeId);
      records.shifts.push(row);records.perDay.set(row.date,(records.perDay.get(row.date)||0)+1);
    }
    for(const row of col.attendance)if(included(row)&&hr.factual(row)&&row.date?.startsWith(period+'-')&&row.date<=today&&!(instant(row.in)>Date.now())){
      const punches=get(row.employeeId).punches;
      if(!punches.has(row.date))punches.set(row.date,[]);
      punches.get(row.date).push(row);
    }
    for(const row of recorded('ratingCases')){
      if(!included(row)||!row.date?.startsWith(period+'-')||row.date>today)continue;
      if(row.date===today&&/^\d\d:\d\d$/.test(row.time)&&instant(row.date+'T'+row.time)>Date.now())continue;
      if(ledger.trainingFact(row))get(row.employeeId).samples.push({...row,training:true});
      else get(row.employeeId).cases.push(row);
    }
    for(const row of col.applications)if(included(row)&&hr.factual(row)&&row.status==='approved'&&hr.exemptType(row.type)&&row.from?.slice(0,7)<=period&&(row.to||row.from)?.slice(0,7)>=period)get(row.employeeId).leave.push(row);
    for(const row of col.violations||[])if((!employeeId||(row.employeeId||row.eid)===employeeId)&&hr.factual(row)&&row.date?.startsWith(period+'-'))get(row.employeeId||row.eid).decisions.set(row.date+'|'+row.kind,row);
    return get;
  }
  function companyRule(period=month) {
    return recorded('ratingRules').filter(r=>r.scope==='company'&&r.month<=period).sort(newest)[0];
  }
  function delayMinutes(row) {
    const hhmm=s=>{const m=/(?:^|\s)([01]\d|2[0-3]):([0-5]\d)$/.exec(s||'');return m?60*Number(m[1])+Number(m[2]):null};
    const plan=hhmm(row.plan),fact=hhmm(row.fact);
    return plan===null||fact===null?null:Math.max(0,fact-plan+1440*(row.dayOffset||0));
  }
  function policyPoints(row,timing) {
    if(row.hrExcused||row.pointsSource==='manual'||(row.history||[]).some(h=>h.kind==='correction'))return row;
    const minutes=delayMinutes(row);
    if(minutes===null&&row.fact!=='დრო დასადგენია')return row;
    return {...row,points:edits.pointsAt(timing,minutes)};
  }
  function events(e,records=periodData(month,e.id)(e.id),company=companyRule(),period=month) {
    const timing=company?.attendance||personSettings(e,period)?.policies?.[0] || edits.attendance;
    const by=new Map(records.cases.map(c=>[c.id,company&&Number(c.group)===0&&String(c.id).startsWith('shift:'+e.id+':')?policyPoints(c,timing):c]));
    const shifts=records.shifts,now=Date.now(),today=todayISO();
    for (const sh of shifts) {
      const schedule=byId('schedules',sh.scheduleId);
      if (!schedule?.start||!schedule.end) continue;
      if (records.leave.some(a=>a.from<=sh.date&&(a.to||a.from)>=sh.date)) continue;
      const period=hr.span(sh,schedule);
      if(!period||period[0]>now||sh.date>today)continue;
      const [begin,end]=period;
      const {first:attendance,ambiguous}=hr.shiftObservation(records,sh);
      if (!attendance&&end>now) continue;
      const arrival=attendance?hr.arrival(attendance):NaN;
      const delay=attendance?Math.max(0,Math.floor((arrival-begin)/60000)):0;
      const decision=records.perDay.get(sh.date)===1?records.decisions.get(sh.date+'|late'):null;
      const excused=delay>0&&(decision?decision.reviewStatus!=='pending'&&decision.excused===true:attendance?.excused===true);
      const id='shift:'+e.id+':'+sh.date+':'+sh.scheduleId, actual=hr.clock(arrival);
      const dayOffset=attendance?Math.round((Date.parse(hr.dayOf(arrival)+'T00:00:00Z')-Date.parse(sh.date+'T00:00:00Z'))/86400000):0;
      const detail={dayOffset,plan:'დაწყება '+schedule.start,fact:actual?'დაწყება '+actual:'დრო დასადგენია',time:actual||schedule.start,
        evidence:excused?'სამუშაო გრაფიკი და შესვლის ჩანაწერი. HR-ის განხილვით დაგვიანება საპატიოა.':attendance?'სამუშაო გრაფიკი და დასწრების ტაბელის შესვლის ჩანაწერი.':ambiguous?'ამ დღეს რამდენიმე ცვლაა. საჭიროა შესვლის ჩანაწერის შესაბამის ცვლასთან დაკავშირება.':'სამუშაო გრაფიკი. ამ ცვლისთვის შესვლის ჩანაწერი მოსაძიებელია.'};
      const stored=by.get(id);
      if (stored) { by.set(id,{...detail,...stored}); continue; }
      by.set(id,{id,employeeId:e.id,unit:sh.unitId||e.unitId,group:0,date:sh.date,reason:attendance?(delay?'დაგვიანება · '+delay+' წუთი':'დროული გამოცხადება'):'გამოცხადების ჩანაწერი აკლია',
        ...(excused?{hrExcused:true}:{}),points:ambiguous||excused?0:edits.pointsAt(timing,attendance?delay:null),status:attendance?2:0,automaticallyRecorded:!!attendance,history:[],unrecorded:!attendance,...detail,...(ambiguous?{fact:'ცვლა დასაზუსტებელია'}:{})});
    }
    return [...by.values()].sort((a,b)=>b.date.localeCompare(a.date)||String(b.time||'').localeCompare(String(a.time||'')));
  }
  function newest(a,b) {
    return b.month.localeCompare(a.month)||String(b.at||'').localeCompare(String(a.at||''))||String(b.id).localeCompare(String(a.id));
  }
  function personalVersions(e,period=month) {
    return recorded('ratingRules').filter(r=>r.scope==='employee'&&r.employeeId===e.id&&r.month<=period).sort(newest);
  }
  function personSettings(e,period=month) {return personalVersions(e,period)[0]}
  function positionWeights(e,period=month) {
    const rule=recorded('ratingRules').filter(r=>!r.employeeId&&r.scope!=='employee'&&r.scope!=='company'&&r.scope!=='action'&&r.position===e.positionId&&r.month<=period).sort(newest)[0];
    const defaults=period<'2026-11'?oldWeights:referenceWeights;
    return groups.map((_,i)=>(rule?.weights||defaults)[i]||0);
  }
  function limits(e,company,period=month) {return company?.weights||personSettings(e,period)?.weights||positionWeights(e,period)}
  let visibleJournal=null;
  function journalMap(practice=demo,employeeId){
    if(visibleJournal&&practice===demo)return visibleJournal;
    return new Map(ledger.appealJournal(col,employeeId,practice).map(r=>[r.id,r]));
  }
  function appealFor(employeeId,id,records=journalMap(demo,employeeId)){
    const key=ledger.appealKey(employeeId,id);
    const request=records.get(key);
    if(!request)return null;
    const decision=records.get(key+':decision');
    return {request,decision,needsReviewer:!decision&&ledger.needsReviewer(col,request)};
  }
  const personalAppeals=()=>S.view==='staffRatings'&&S.workspace==='personal'&&S.me&&S.emp&&!S.viewAs&&!S.readOnly&&(!demo||ledger.practiceEnabled(col));
  let appealRange=null, showResolved=false;
  function appealInbox(){
    if(!managed()||!S.emp||!S.me)return '';
    const today=todayISO();
    const start=new Date(Date.parse(today+'T00:00:00Z')-29*86400000).toISOString().slice(0,10);
    const [from,to]=appealRange||[start,today];
    const staff=new Map(col.employees.map(e=>[e.id,e]));
    const requests=appealsInUnit();
    const entries=requests.map(r=>({r,decision:appealFor(r.employeeId,r.caseId)?.decision}));
    const inRange=r=>{
      const day=ledger.filingDay(r);
      return (!from||day>=from)&&(!to||day<=to);
    };
    const rows=entries.filter(({r,decision})=>inRange(r)&&Boolean(decision)===showResolved)
      .sort((a,b)=>String(a.r.at||a.r.date).localeCompare(String(b.r.at||b.r.date)));
    const byEmployee=new Map();
    for(const item of rows){
      if(!byEmployee.has(item.r.employeeId))byEmployee.set(item.r.employeeId,[]);
      byEmployee.get(item.r.employeeId).push(item);
    }
    const cards=[...byEmployee].map(([id,items])=>`<section class="as-case as-register-record"><h3>${text(empName(staff.get(id)))} · ${items.length} საჩივარი</h3>${items.map(({r,decision})=>`<article><small>გასაჩივრება · ${text(ui.dateLabel(ledger.filingDay(r)))} · ფაქტი · ${text(ui.dateLabel(r.date))}</small><strong>${text(r.title)}</strong><p>თანამშრომლის კომენტარი · ${text(r.note)}</p>${decision?`<b>${decision.kind==='accept'?'საჩივარი დაკმაყოფილდა':'საჩივარი უარყოფილია'}</b>`:S.readOnly||(demo&&!ledger.practiceEnabled(col))?'':`<div class="as-register-actions">${action('appeal-accept','საჩივრის დაკმაყოფილება',r.id)}${action('appeal-deny','საჩივრის უარყოფა',r.id)}</div>`}</article>`).join('')}</section>`).join('');
    const outside=entries.filter(({r,decision})=>!decision&&!inRange(r)).length;
    return `<section class="as-workspace as-panel as-appeals-inbox"><h2>თანამშრომელთა საჩივრები</h2><p><strong>${rows.length} ${showResolved?'განხილული':'განსახილველი'} საჩივარი · ${byEmployee.size} თანამშრომელი</strong></p><div class="as-register-period">${action('appeal-mode',showResolved?'განსახილველების ნახვა':'განხილულების ნახვა')}<details><summary>${!appealRange?'ბოლო 30 დღე':from?text(from)+' – '+text(to):'ყველა თარიღი'}</summary><form data-register-period><label>გასაჩივრების თარიღი · დან<input type="date" name="from" value="${from||start}" required></label><label>ჩათვლით<input type="date" name="to" value="${to||today}" required></label><button class="as-action">გამოყენება</button></form>${action('range-reset','ბოლო 30 დღე')}${action('appeal-all','ყველა თარიღი')}</details></div>${outside?action('appeal-all','პერიოდის გარეთ განსახილველია · '+outside):''}${cards||'<p>ამ პერიოდში შესაბამისი საჩივარი არ არის.</p>'}</section>`;
  }
  async function submitAppeal(form){
    if(!personalAppeals()||form.dataset.busy==='true')return;
    const e=S.emp,id=form.dataset.factAppeal,c=!demo&&id.startsWith('source:')?hr.sourceRows(col,e.id,month,Date.now()).get(id):ratingRows(e,periodData(month,e.id)(e.id),companyRule()).find(x=>x.id===form.dataset.factAppeal);
    const note=String(new FormData(form).get('note')||'').trim();
    if(!c||(demo&&(c.unrecorded||c.status!==2))||appealFor(e.id,id)||!note||note.length>1000)return toast('მიუთითე გასაჩივრების მიზეზი (1–1000 სიმბოლო).');
    const row={id:ledger.appealKey(e.id,c.id),caseId:c.id,employeeId:e.id,date:c.date,month,title:c.reason,actor:e.id,kind:'request',at:new Date().toISOString(),note,...(demo?{training:true}:{})};
    const submittedFrom=screen.page,practice=demo;
    form.dataset.busy='true';
    try{
      await dbSet('ratingAppeals',row.id,row);
      if(S.emp?.id===e.id&&personalAppeals()&&demo===practice&&month===row.month&&screen.page===submittedFrom){
        month=ledger.filingDay(row).slice(0,7);
        Object.assign(screen,{page:'history',history:'appeal',opened:id});
      }
      render();
      toast(ledger.needsReviewer(col,row)?'საჩივარი მიღებულია. საჭიროა განმხილველის დანიშვნა.':'საჩივარი მენეჯერის განსახილველ სიაშია');
    }
    catch{form.dataset.busy='false';toast('საჩივარი ვერ შეინახა. განაახლე ჩანაწერი და სცადე ხელახლა.');}
  }
  async function decideAppeal(id,kind,button){
    if(!managed()||S.readOnly||S.view!=='staffRatings'||button.disabled||(demo&&!ledger.practiceEnabled(col)))return;
    const r=ledger.appealJournal(col,undefined,demo).find(x=>x.id===id&&x.kind==='request');
    if(!r||!ledger.canReviewAppeal(col,r,S.emp.id,isAdmin())||appealFor(r.employeeId,r.caseId)?.decision)return;
    const row={id:r.id+':decision',...(demo?{trainingRequest:true}:{}),kind,actor:S.emp.id,employeeId:r.employeeId,caseId:r.caseId,date:r.date,title:r.title,at:new Date().toISOString()};
    button.disabled=true;
    try{await dbSet('ratingAppeals',row.id,row);render();toast('გადაწყვეტილება თანამშრომლის ჩანაწერში აისახა');}
    catch{button.disabled=false;toast('გადაწყვეტილება ვერ შეინახა. განაახლე გვერდი.');}
  }
  function ratingRows(e,data,company,period=month,practice=demo&&S.view==='staffRatings'){
    const timing=company?.attendance||personSettings(e,period)?.policies?.[0]||edits.attendance;
    const rows=practice?ledger.practiceRows(col,e,period,timing,data.samples):
      events(e,data,company,period).filter(c=>!c.unrecorded||(c.status===3&&c.history?.length));
    const journal=journalMap(practice,e.id);
    return rows.sort((a,b)=>b.date.localeCompare(a.date)||String(b.time||'').localeCompare(String(a.time||''))).map(c=>{
      const appeal=appealFor(e.id,c.id,journal);
      return appeal?{...c,appeal,status:appeal.decision?.kind==='accept'?3:c.status}:c;
    });
  }
  function employeeAppealHistory(e,cases){
    const journal=journalMap(demo,e.id),facts=new Map(cases.map(c=>[c.id,c]));
    const history=cases.filter(c=>c.status==='appeal'&&!c.appeal);
    for(const r of journal.values()){
      if(r.kind!=='request'||r.employeeId!==e.id)continue;
      const fact=facts.get(r.caseId),filed=ledger.filingDay(r)||fact?.date;
      if(!filed?.startsWith(month+'-'))continue;
      const decision=journal.get(r.id+':decision');
      history.push({...fact,id:r.caseId,title:fact?.title||r.title,date:r.date||fact?.date,filed,
        sourceRecord:r.caseId.startsWith('source:'),appeal:{request:r,decision,needsReviewer:!decision&&ledger.needsReviewer(col,r)},
        statusLabel:fact?.statusLabel||(decision?'განხილული საჩივარი':'განსახილველი საჩივარი')});
    }
    return history.sort((a,b)=>(b.filed||b.date).localeCompare(a.filed||a.date)||a.id.localeCompare(b.id));
  }
  const trainingAuthors={'სისტემა · სატესტო ფაქტი':'სისტემა','საჩვენებელი ჟურნალი':'სამუშაო ჟურნალი','საჩვენებელი მენეჯერი':'მენეჯერი'};
  function modelFor(e) {
    const data=periodData(month,e.id)(e.id);
    const company=companyRule(),rows=inAdmin()?events(e,data,company):ratingRows(e,data,company);
    const versions=personalVersions(e), own=versions[0];
    const inherited=company?.weights||positionWeights(e),weights=limits(e,company),result=edits.calculate(weights,rows);
    const defaultTiming={'0':company?.attendance||edits.attendance},personalTiming=company?{}:own?.policies||{};
    const simulation=demo&&!inAdmin();
    const custom=simulation?[]:customRules(e.id);
    const cards=displayOrder.map(id=>{
      let note='ფაქტი ავტომატურად აღირიცხება. ქულა ითვლება აღრიცხვისთანავე. დაკლება მიმართულების მაქსიმუმს არ აღემატება.';
      if (!weights[id]) note='ამ თვეში ამ მიმართულებას ცალკე წონა არ აქვს. ჩანაწერები ისტორიაში ჩანს.';
      else if (id===0 && !weights[5]) note='ამ განაწილებაში დასწრება და ცვლის დაფარვა ერთობლივად ფასდება. ქვემოთ მითითებულია გრაფიკიდან შექმნილი შემთხვევების საწყისი ქულები.';
      const timing=personalTiming[id]||defaultTiming[id];
      if(id===0){
        const measured=rows.filter(c=>Number(c.group)===0&&String(c.id).startsWith('shift:'+e.id+':')).map(delayMinutes).filter(n=>n!==null);
        const late=measured.filter(n=>n>0);
        if(measured.length)note=`გეგმითა და შესვლის დროით შედარებულია ${measured.length} ცვლა. დაგვიანება · ${late.length} ცვლა, სულ ${late.reduce((sum,n)=>sum+n,0)} წუთი. `+note;
      }
      const guide=window.assessmentExamples.directions.find(group=>group.name===groups[id]);
      const useTiming=timing&&!(demo&&!inAdmin()&&id!==0);
      const configured=custom.filter(r=>r.group===id).map(r=>[r.name+' · '+schedule(r)+' · '+(r.appliesTo?'ინდივიდუალური':'საერთო'),r.points]);
      const reference=guide?.rules||[];
      // The simulator's ten-minute response target is not an employee obligation.
      const actual=rows.filter(r=>Number(r.group)===id&&!r.training&&r.status===2).map(r=>[r.rule||r.reason,r.points]);
      const trainingRules=simulation||rows.some(r=>r.training&&Number(r.group)===id);
      const rules=useTiming?edits.ruleRows(timing):configured.length?[]:actual.length?Array.from(new Map(actual.map(pair=>[JSON.stringify(pair),pair])).values()):trainingRules?reference:[['ქულაზე გავლენის მქონე კრიტერიუმი ან აღრიცხული დაქვითვა არ არის',0]];
      const ruleIntro=useTiming?'ქულა განისაზღვრება გეგმურ და ფაქტობრივ დროს შორის სხვაობით.':
        configured.length?'მოქმედი კრიტერიუმები და ქულები':actual.length?'აღრიცხულ ფაქტებზე გამოყენებული ქულები':trainingRules?'ქულების წესი':'მოქმედი ქულის წესი';
      return {id:String(id),name:groups[id],earned:result.parts[id],weight:weights[id]||0,note,rules,configured,ruleIntro};
    });
    const cases=rows.map(c=>({id:c.id,group:String(c.group),date:c.date,time:c.time,title:c.reason,plan:c.plan,fact:c.fact,dayOffset:c.dayOffset||0,evidence:c.evidence||'',
      corrected:(c.history||[]).some(h=>h.kind==='correction'), training:!!c.training,counted:Boolean(weights[c.group]),status:statusKeys[c.status],statusLabel:c.automaticallyRecorded&&c.status===2?'ავტომატურად აღრიცხული ფაქტი':statuses[c.status],automaticallyRecorded:!!c.automaticallyRecorded,
      appeal:c.appeal,canAppeal:personalAppeals()&&e.id===S.emp.id&&!c.appeal&&(!demo||(!c.unrecorded&&c.status===2)),
      points:c.points,
      rule:(c.actionKey||c.training||demo&&!inAdmin())&&c.rule?c.rule:c.status===2?(weights[c.group]?(c.automaticallyRecorded?'ფაქტი ავტომატურად აღირიცხა.':'შემთხვევა დადასტურებულია.'):'ამ მიმართულებას ამ თვეში ცალკე წონა არ აქვს.'):c.status===3?'განხილვა დასრულებულია. ქულაზე გავლენა არ აქვს.':'ქულა განხილვის დასრულების შემდეგ განისაზღვრება.',
      history:(c.history||[]).map(h=>({at:timeStamp(h.at),author:c.training&&Object.hasOwn(trainingAuthors,h.author)?trainingAuthors[h.author]:h.author,note:h.note,before:h.before,after:h.after,change:h.from===h.to?'':`${statuses[h.from]} → ${statuses[h.to]}`}))}));
    const work=simulation||inAdmin()||!['details','work'].includes(screen.page)?[]:hr.sections({source:col,employeeId:e.id,month,today:todayISO(),now:Date.now(),data,lookup:byId});
    for(const part of work)for(const row of part.rows){
      row.id=hr.sourceId(part.key,row,e.id,col.ratingAppeals);
      const shiftId=row.fields.find(([label])=>label==='გრაფიკის ჩანაწერი')?.[1];
      const sh=shiftId&&data.shifts.find(s=>s.id===shiftId);
      const matched=sh&&rows.find(c=>c.id==='shift:'+e.id+':'+sh.date+':'+sh.scheduleId);
      if(matched)row.id=matched.id;
      row.appeal=row.id&&appealFor(e.id,row.id);
      row.canAppeal=!!row.id&&row.date<=todayISO()&&personalAppeals()&&e.id===S.emp.id&&!row.appeal;
    }
    return {work,appealHistory:employeeAppealHistory(e,cases),previewLabel:previewLabel(demo),name:empName(e),unit:[unitName(e.unitId),posName(e.positionId)].filter(Boolean).join(' · '),
      period:ui.periodLabel(month),demo:demo&&!inAdmin(),choosePerson:managed(),canCorrect:false,attendanceGroup:'0',companyRules:!!company,defaultTiming,personalTiming,personalWeights:company?null:own?.weights||null,
      facts:{confirmed:rows.filter(c=>c.status===2).length,pending:rows.filter(awaitingReview).length,
        total:rows.length,closed:rows.filter(c=>c.status===3).length},
      inheritedWeights:inherited,settingsBasis:JSON.stringify([own?.id||'',own?.revision||own?.at||'',personalTiming,company?.revision||'',inherited,e.positionId||'']),
      settingsHistory:versions.map(v=>({author:v.authorName||'',at:timeStamp(v.at),note:v.note||'',changes:v.changes||[]})),
      groups:cards,cases,value:result.value,formula:result.formula,calculationNote:result.value===null?'ქულისთვის საჭიროა დადასტურებული ჩანაწერი შეფასებად მიმართულებაში.':
      `შეფასებულია ${result.parts.filter(x=>x!==null).length} მიმართულება. საერთო ქულა დადასტურებული მიმართულებების წონებით ითვლება. ბონუსის ზღვარი 5 ქულაა, საერთო მაქსიმუმი 100.`};
  }
  function awaitingReview(row) {return [0,1,4].includes(row.status)}
  const option=(value,label,current)=>`<option value="${text(value)}" ${String(value)===String(current)?'selected':''}>${text(label)}</option>`;
  const select=(key,label,options,current)=>`<label>${label}<select data-staff-filter="${key}">${option('','ყველა',current)}${options.map(([k,v])=>option(k,v,current)).join('')}</select></label>`;
  const action=(key,name,value='',extra='')=>`<button type="button" data-staff-action="${key}" data-staff-value="${text(value)}" class="as-action ${extra}">${name}</button>`;
  const monthInput=()=>`<label>შეფასების თვე<input type="month" value="${text(month)}" required data-staff-filter="month"></label>`;
  function coverageDetails(days){
    if(!days?.length)return '';
    const full=days.filter(d=>d.full).length,withPlan=days.filter(d=>d.known).length;
    const rows=days.map(d=>`<li><span>${text(ui.dateLabel(d.date))}</span><b>${d.full?'სრულად დაფარულია':d.known?d.minutes+' / '+d.required+' წთ':'გრაფიკი არ ჩანს'}</b></li>`).join('');
    return `<details class="as-coverage-days"><summary>დაფარვა გრაფიკით · ${text(COV_FROM)}–${text(COV_TO)}</summary>
      <p class="as-hint">სრული დაფარვა · ${full} დღე. არასრული დაფარვა · ${withPlan-full}. გრაფიკის გარეშე · ${days.length-withPlan}. ძველ ცვლაზე ობიექტის ველის არქონისას გამოიყენება თანამშრომლის მიმდინარე ობიექტი.</p>
      <ul>${rows}</ul></details>`;
  }
  const markIcon=name=>{
    const paths={book:'M12 5Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 1v15',chart:'M3 21v-8h5v8zm6 0V8h5v13zm6 0V3h5v18z',comment:'M5 3h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-6 5v-5H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z'};
    return paths[name]?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`:typeof GICONS!=='undefined'?GICONS[name]||'':'';
  };
  function quickButton(key,icon,label,extra=''){
    return `<button type="button" data-staff-action="${key}" class="${extra}">${markIcon(icon)}<span>${label}</span></button>`;
  }
  const effectiveUnit=()=>S.mgUnit||unit;
  function appealsInUnit(branch=effectiveUnit(),journal=ledger.appealJournal(col,undefined,demo)){
    const members=branch?new Set(col.employees.filter(e=>e.unitId===branch).map(e=>e.id)):null;
    return journal.filter(r=>r.kind==='request'&&(!members||members.has(r.employeeId))&&ledger.canReviewAppeal(col,r,S.emp.id,isAdmin()));
  }
  function pendingInMonth(branch,period,practice=demo){
    const journal=journalMap(practice);
    return appealsInUnit(branch,[...journal.values()]).filter(r=>ledger.filingDay(r).startsWith(period)&&!journal.has(r.id+':decision'));
  }
  function onPersonalPage(){
    return !!S.me&&!!S.emp&&!S.viewAs&&S.workspace==='personal'&&['home','profile'].includes(S.view)&&(!S.me.employeeId||S.me.employeeId===S.emp.id);
  }
  const assignedPractice=()=>Boolean(window.HROwner||col.settings?.find(r=>r.id==='main')?.demoWorkspace);
  function previewLabel(practice){
    if(S.me&&isAdmin()&&practice!==assignedPractice())return practice?'გადახედვა · სასწავლო ჩანაწერები':'გადახედვა · სამუშაო ჩანაწერები';return practice?'სასწავლო მაგალითი — ნამდვილი შეფასება არ არის':'';
  }
  function preferredPractice(){
    const initial=assignedPractice();
    try{
      const saved=localStorage.getItem('ghr-rating-choice:'+S.me.id);
      return saved==='demo'||(saved!=='real'&&initial);
    }catch{return initial}
  }
  function personalCard(){
    if(!onPersonalPage())return '';
    const e=S.emp,period=todayISO().slice(0,7),company=companyRule(period);
    const rows=ratingRows(e,periodData(period,e.id)(e.id),company,period,preferredPractice());
    const value=edits.calculate(limits(e,company,period),rows).value;
    const card=ui.teamCard({name:empName(e),unit:unitName(e.unitId),position:posName(e.positionId),value},true);
    return `<section class="as-workspace as-personal-entry" aria-label="ჩემი რეიტინგი"><header><h2>ჩემი რეიტინგი</h2><small>${text([ui.periodLabel(period),previewLabel(preferredPractice())].filter(Boolean).join(' · '))}</small></header>${card}</section>`;
  }
  function homeTile(){
    if(!managed()||!S.emp||!S.me)return '';
    const count=pendingInMonth(S.mgUnit||'',month||todayISO().slice(0,7),preferredPractice()).length;
    return `<button type="button" class="rating-home" onclick="staffRatings.open()">
      <span class="rating-home-icon" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M3 34V23h10m0 11V16h14v18m0-11h10v11H3" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="m20 2 2 4.2 4.6.6-3.3 3.2.8 4.6-4.1-2.2-4.1 2.2.8-4.6-3.3-3.2 4.6-.6z" fill="#ffbf16"/></svg></span>
      <span class="rating-home-text"><strong>რეიტინგი</strong><small>განსახილველი განცხადებები <b>${count}</b></small></span>
      <span class="rating-home-chevron" aria-hidden="true">›</span></button>`;
  }
  function rulesOverview(){
    const c=companyRule(), custom=customRules().filter(r=>!r.appliesTo);
    return '<h2>ქულების წესი</h2><p>'+text(ui.periodLabel(month))+'</p>'+displayOrder.map(id=>{
      const criteria=custom.filter(r=>r.group===id).map(r=>[r.name+' · '+schedule(r),r.points]);
      const guide=window.assessmentExamples.directions.find(g=>g.name===groups[id]);
      const timing=id===0?edits.ruleRows(c?.attendance||edits.attendance):[];
      const rules=[...timing,...criteria];
      return `<details class="as-panel"><summary>${text(groups[id])}</summary>${!rules.length&&!demo?'<p>ამ მიმართულებაზე ქულის წესი მითითებული არ არის.</p>':''}${(rules.length?rules:demo?guide?.rules||[]:[]).map(([label,n])=>`<div class="as-line"><span>${text(label)}</span><b>${signed(n)} ქულა</b></div>`).join('')}</details>`;
    }).join('');
  }
  let lastMarkup='',filterRoster=null,currentModel=null;
  function ratingContent(){
    filterRoster=null;
    currentModel=null;
    visibleRules=ledger.rows(col,'ratingRules');
    visibleJournal=new Map(ledger.appealJournal(col,undefined,demo).map(r=>[r.id,r]));
    try{return directoryView()}finally{visibleJournal=null;visibleRules=null}
  }
  function view(){
    lastMarkup=ratingContent();
    return lastMarkup?`<div id="staff-rating-view">${lastMarkup}</div>`:'';
  }
  function refreshRating(){
    const root=document.querySelector('#staff-rating-view');
    if(!root){render();return}
    const html=ratingContent();
    if(html!==lastMarkup){root.innerHTML=html;lastMarkup=html}
  }
  function refreshTime(){
    // Data changes use the ordinary application render. The timer only advances time-based facts.
    if(document.querySelector('#staff-rating-view')&&!document.querySelector('#staff-rating-view details[open]'))refreshRating();
  }
  function directoryView() {
    if(!S.me||!S.emp||S.viewAs)return '';
    const all=people();
    month=month||todayISO().slice(0,7);
    const e=employee();
    if (e) {
      const model=modelFor(e);
      currentModel={id:e.id,model};
      const personalTools=managed()?'':`<div class="as-tools as-person-tools">${monthInput()}</div>`;
      return `<div class="as-workspace as-employee-detail">${personalTools}${ui.render(model,screen)}
        ${!demo&&screen.page==='history'&&screen.history==='all'?changeJournal(e,true):''}</div>`;
    }
    if(!managed())return '';
    if(tab==='appeals')return '<div class="as-workspace">'+action('list','← რეიტინგი')+(previewLabel(demo)?'<p>'+text(previewLabel(demo))+'</p>':'')+appealInbox()+(demo?'':'<a class="as-action" href="/hr/appeals">სამუშაო ანგარიშების წვდომა</a>')+'</div>';
    if(tab==='journal'&&canAdmin())return '<div class="as-workspace">'+action('list','← რეიტინგი')+changeJournal(null)+'</div>';
    if(tab==='guide')return '<div class="as-workspace as-management">'+action('list','← რეიტინგი')+rulesOverview()+'</div>';
    const scope=all.filter(x=>!S.mgUnit||x.unitId===S.mgUnit);
    const options=(key,fn)=>[...new Set(scope.map(x=>x[key]).filter(Boolean))].map(k=>[k,fn(k)]).sort((a,b)=>a[1].localeCompare(b[1],'ka'));
    const list=scope.filter(x=>(!unit||S.mgUnit||x.unitId===unit)&&(!position||x.positionId===position));
    const data=periodData(),company=companyRule();
    const entries=list.map(emp=>{
      const rows=ratingRows(emp,data(emp.id),company);
      const name=empName(emp),unit=unitName(emp.unitId),position=posName(emp.positionId);
      const value=tab==='units'?null:edits.calculate(limits(emp,company),rows).value;
      return {emp,rows,card:{id:emp.id,name,unit,position,value}};
    });
    if(tab!=='units')entries.sort((a,b)=>(a.card.value??101)-(b.card.value??101)||a.card.name.localeCompare(b.card.name,'ka'));
    filterRoster=()=>rosterResults(entries,options);
    const search=moreFilters?`<div class="as-tools as-directory-extra"><label>ძიება<input type="search" data-staff-filter="query" value="${text(query)}" placeholder="თანამშრომელი ან ფაქტი"></label>${select('position','პოზიცია',options('positionId',posName),position)}${select('status','შემთხვევის სტატუსი',statuses.map((s,i)=>[i,s]),status)}${select('direction','მიმართულება',displayOrder.map(i=>[i,groups[i]]),direction)}${canAdmin()?action(demo?'real':'demo',demo===assignedPractice()?(demo?'სამუშაო ჩანაწერების გადახედვა':'სასწავლო ჩანაწერების გადახედვა'):'ჩემს მონაცემებზე დაბრუნება'):''}</div>`:'';
    const pending=pendingInMonth(effectiveUnit(),month);
    const subjects=[...new Set(pending.map(r=>r.title))].slice(0,2).join(' · ');
    const branch=effectiveUnit();
    const branches=typeof manageUnits==='function'?manageUnits().map(u=>[u.id,u.name]):options('unitId',unitName);
    const controls=`<div class="as-pickers"><label>${markIcon('calendar')}<span>${text(ui.periodLabel(month))}</span><i>⌄</i><input type="month" aria-label="შეფასების თვე" data-staff-filter="month" value="${text(month)}" required></label>
      <label>${markIcon('store')}<span>${branch?text(unitName(branch)):'ყველა ობიექტი'}</span><i>⌄</i><select aria-label="ობიექტი" data-staff-filter="unit">${option('','ყველა ობიექტი',branch)}${branches.map(([key,name])=>option(key,name,branch)).join('')}</select></label></div>`;
    return `<section class="as-workspace as-directory"><div class="as-launch"><header><h1 tabindex="-1">რეიტინგი</h1>${quickButton('guide','book','ქულების წესი')}</header>${previewLabel(demo)?'<p>'+text(previewLabel(demo))+'</p>':''}${controls}
      <div class="as-shortcuts"><button class="as-appeal-tile" type="button" data-staff-action="appeals" title="${text(subjects||'განსახილველი საჩივრები')}">${markIcon('comment')}<span>განსახილველი საჩივრები<small>${new Set(pending.map(r=>r.employeeId)).size} თანამშრომელი</small></span><b>${pending.length}</b></button>${canAdmin()?quickButton('journal','shifts','ცვლილებების ისტორია')+quickButton('management','settings','პარამეტრების შეცვლა'):''}${quickButton('filters','search',moreFilters?'ძიების დახურვა':'დეტალური ძიება')}</div>${search}</div>
      <div class="as-directory-results">${filterRoster()}</div></section>`;
  }
  function rosterResults(entries,options){
    const matching=c=>(status===''||c.status===+status)&&(direction===''||Number(c.group)===+direction);
    const term=query.trim().toLocaleLowerCase();
    const includesTerm=items=>items.filter(Boolean).join(' ').toLocaleLowerCase().includes(term);
    const matches=entries.filter(({card,rows})=>{
        const identity=includesTerm([card.name,card.unit,card.position]);
        if(identity&&status===''&&direction==='')return true;
        return rows.some(c=>matching(c)&&(identity||includesTerm([c.reason,c.fact,c.evidence])));
      });
    let body, count;
    if (tab==='units') {
      const ids=options('unitId',unitName).filter(([id])=>matches.some(({emp})=>emp.unitId===id));
      count=ids.length;
      const branchIds=new Set(ids.map(x=>x[0]).filter(id=>byId('units',id)?.type==='branch'));
      const plans=!demo&&isAdmin()&&!query&&!position&&!status&&!direction&&typeof COV_FROM!=='undefined'&&typeof COV_TO!=='undefined'?
        hr.branchPlans(col,month,byId,COV_FROM,COV_TO,branchIds):null;
      body=ids.map(([id,label])=>{
        const members=matches.filter(({emp})=>emp.unitId===id);
        const rows=members.flatMap(x=>x.rows).filter(c=>c.unit===id&&matching(c));
        return `<section class="as-unit-block"><button type="button" class="as-unit" data-staff-action="unit-roster" data-staff-value="${text(id)}"><span><b>${text(label)}</b><small>${members.length} თანამშრომელი</small></span><span class="as-card-chevron" aria-hidden="true"></span></button>
          <p class="as-hint">დადასტურებული შემთხვევა · ${rows.filter(c=>c.status===2).length} · გადასამოწმებელი · ${rows.filter(awaitingReview).length}</p>${coverageDetails(plans?.get(id))}</section>`;
      }).join('');
    } else {
      count=matches.length;
      body=matches.map(item=>ui.teamCard(item.card)).join('');
    }
    return `<div class="as-roster-heading"><h2>${tab==='units'?'ობიექტები':'თანამშრომლები'} <small>${count}</small></h2></div>
      <div class="${tab==='units'?'as-panel':'as-team-grid'}">${body||'<p class="as-hint">ამ არჩევანით ჩანაწერი ვერ მოიძებნა.</p>'}</div>`;
  }
  function renderScreen(focusAction,focusValue,moveTop=false) {
    if(S.view==='staffRatings')refreshRating();else render();
    const container=document.querySelector('.as-workspace');
    if (!container) return;
    if (moveTop) {
      if(typeof resetPageScroll==='function')resetPageScroll();
      const main=document.querySelector('.main');if(main)main.scrollTop=0;
      container.querySelector('h1')?.focus({preventScroll:true});return;
    }
    if (focusAction==='history') container.querySelector('[data-as-history]')?.focus({preventScroll:true});
    else if(focusAction) [...container.querySelectorAll('[data-as-action]')].find(el=>el.dataset.asAction===focusAction&&el.dataset.asValue===focusValue)?.focus({preventScroll:true});
  }
  function setFilter(key,value) {
    if(key==='month'&&/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value)){month=value;screen.opened=null;editCase=''}
    if(key==='editor-person'&&inAdmin()){editPerson=value;editCase=''}
    if(key==='editor-case'&&inAdmin())editCase=value;
    if(key==='journal-period'&&(inAdmin()||tab==='journal'&&canAdmin())&&['month','all'].includes(value))journalPeriod=value;
    if(key==='unit'){
      if(typeof manageUnits==='function'&&typeof setMgUnit==='function'){
        if(value&&!manageUnits().some(u=>u.id===value))return;
        unit='';setMgUnit(value);return;
      }
      unit=value;
    }
    if(key==='position'||key==='pos')position=value;
    if(key==='query')query=value;
    if(key==='status')status=value;
    if(key==='direction')direction=value;
    render();
  }
  const field=(name,label,type='text',attrs='')=>`<label>${label}<input name="${name}" type="${type}" ${attrs}></label>`;
  function sharedFormState() {
    const rule=companyRule(),weights=rule?.weights||referenceWeights;
    return {rule,groups:displayOrder.map(id=>({id:String(id),name:groups[id],weight:weights[id]})),timing:rule?.attendance||edits.attendance,basis:JSON.stringify([rule?.id||'',rule?.revision||''])};
  }
  const daysOfWeek=['კვირა','ორშაბათი','სამშაბათი','ოთხშაბათი','ხუთშაბათი','პარასკევი','შაბათი'];
  const week=[1,2,3,4,5,6,0];
  const customRules=(employeeId='')=>ledger.actionRules(col,month).filter(r=>!r.appliesTo||r.appliesTo===employeeId);
  function criteriaPanel(employee){
    const owner=employee?.id||'',edit=owner?'personalAction':'action',remove=owner?'personalRetire':'retire';
    const rows=customRules(owner).filter(r=>(r.appliesTo||'')===owner);
    return `<section class="as-policy"><h3>შეფასების კრიტერიუმები · ${employee?text(empName(employee)):'ყველა თანამშრომელი'}</h3>${rows.map(r=>`<div class="as-action-row"><b>${text(r.name)}</b><span>${signed(r.points)}</span><div>${action(edit,'შეცვლა',r.key)}${action(remove,'წაშლა',r.key)}</div></div>`).join('')}${action(edit,'+ კრიტერიუმის დამატება')}</section>`;
  }
  const signed=n=>(n>0?'+':'')+n+' ქულა';
  const schedule=r=>(r.days.length===7?'ყოველდღე':r.days.map(d=>daysOfWeek[d]).join(', '))+' · '+(r.start?r.start+'–'+r.end:'მთელი დღე');
  function actionFields(r){
    return field('name','მოქმედების დასახელება','text',`required maxlength="120" value="${text(r?.name||'')}"`)+`
      <label>შეფასების მიმართულება<select name="group">${displayOrder.map(i=>option(i,groups[i],r?.group??0)).join('')}</select></label>
      <div class="as-rule-pair"><label>ქულაზე გავლენა<select name="sign">${option('minus','დაკლება',r?.points>0?'plus':'minus')}${option('plus','დამატება',r?.points>0?'plus':'minus')}</select></label>
      ${field('amount','ქულების რაოდენობა','number',`required min="1" max="100" step="1" value="${Math.abs(r?.points||1)}"`)}</div>
      <p class="as-hint">ერთ შემთხვევაზე შეგიძლია დააკლო 1–100 ან დაამატო 1–5 ქულა.</p>
      <fieldset class="as-week"><legend>მოქმედების დღეები</legend>${week.map(d=>`<label><input type="checkbox" name="day${d}" ${!r||r.days.includes(d)?'checked':''}>${daysOfWeek[d]}</label>`).join('')}</fieldset>
      <div class="as-rule-pair">${field('start','საათიდან','time',`value="${text(r?.start||'')}"`)}${field('end','საათამდე','time',`value="${text(r?.end||'')}"`)}</div>
      <p class="as-hint">ეს საათები განსაზღვრავს, როდის მოქმედებს კრიტერიუმი. დავალების ვადა მის პირველწყაროში იწერება. მთელი დღისთვის ორივე საათი დატოვე ცარიელი.</p>`+edits.reasonField();
  }
  function openForm(type,caseId='') {
    const personal=['personalAction','personalRetire'].includes(type),retiring=['retire','personalRetire'].includes(type);
    if(retiring||personal)type='action';
    if(!inAdmin())return;
    const e=editorEmployee();
    if((personal||!['company','action'].includes(type))&&!e)return;
    if(['correct','review'].includes(type)&&(!caseId||caseId!==editCase))return;
    if(type==='rules'&&companyRule())return;
    if(type==='individual'&&companyRule()){openModal('<section class="as-workspace">'+criteriaPanel(e)+'</section>');return;}
    let heading='',html='',basis='';
    if(type==='company'){
      const shared=sharedFormState();heading='შეფასების სისტემა';basis=shared.basis;
      html=edits.companyFields(shared.groups,shared.timing,ui.periodLabel(month),shared.rule?[timeStamp(shared.rule.at),shared.rule.authorName].filter(Boolean).join(' · '):'')+edits.reasonField();
    } else if(type==='action'){
      const r=customRules(personal?e.id:'').find(x=>x.key===caseId&&(x.appliesTo||'')===(personal?e.id:''));
      if(caseId&&!r)return;
      if(retiring&&!r)return;
      heading=retiring?'კრიტერიუმის წაშლა':r?'კრიტერიუმის შეცვლა':'ახალი შეფასების კრიტერიუმი';
      basis=r?.revision||'';
      html=retiring?`<input type="hidden" name="retire" value="yes"><p><strong>${text(r.name)}</strong> არჩეული თვიდან ამოიღება მოქმედი კრიტერიუმებიდან. ადრე აღრიცხული შემთხვევები და ქულები ისტორიაში დარჩება.</p>`+edits.reasonField():actionFields(r);
    } else if (type==='create') {
      const preset=customRules(e.id).find(r=>r.key===caseId);
      if(caseId&&!preset)return;
      basis=preset?.revision||'';
      heading='შემთხვევის დამატება';
      const endOfMonth=new Date(Date.UTC(Number(month.slice(0,4)),Number(month.slice(-2)),0)).toISOString().slice(0,10);
      const lastDate=endOfMonth<todayISO()?endOfMonth:todayISO();
      html=`${preset?'<p>'+text(schedule(preset))+' · '+signed(preset.points)+'</p>':''}${field('reason','შემთხვევა და საფუძველი','text',`required maxlength="600" value="${text(preset?.name||'')}"`)}<label>მიმართულება<select name="group" ${preset?"disabled":""}>${displayOrder.map(i=>option(i,groups[i],preset?.group??0)).join('')}</select></label>
        ${field('date','შემთხვევის თარიღი','date',`required value="${todayISO().startsWith(month)?todayISO():month+'-01'}" min="${month}-01" max="${lastDate}"`)}
        ${field('time','მოვლენის დრო','time',preset?'required':'')}
        ${field('points','ფაქტის ქულა (−100 … +5)','number',`required min="-100" max="5" step="1" value="${preset?.points||0}" ${preset?'readonly':''}`)}
        ${field('plan','გეგმა ან ვადა პირველწყაროში (თუ მითითებულია)')}${field('fact','ფაქტობრივად')}${field('evidence','დადასტურების წყარო','text','required maxlength="600"')}`;
    } else if (type==='review') {
      const c=events(e).find(x=>x.id===caseId);if(!c||c.automaticallyRecorded)return;
      basis=JSON.stringify([c.revision||'',c.status,c.time||'',c.points,c.history?.length||0]);
      heading='შემთხვევის განხილვა';
      const decision=managed()&&e.id!==S.emp.id;
      html=`<p>${text(c.reason)}</p><label>მოქმედება<select name="decision">${decision?statuses.map((s,i)=>option(i,s,c.status)).join(''):option('note','განმარტების დამატება','note')+option(4,'გადახედვის მოთხოვნა','note')}</select></label>
        <label>მიზეზი ან განმარტება<textarea name="note" rows="3" required></textarea></label>`;
    } else if(type==='correct'||type==='individual') {
      if(!managed()||S.readOnly)return;
      const model=modelFor(e);
      if(type==='correct') {
        const c=model.cases.find(row=>row.id===caseId);if(!c)return;
        heading='დროისა და ქულის კორექტირება';
        basis=JSON.stringify([edits.caseBasis(c),model.settingsBasis]);
        html=edits.correctionFields(c,model);
        if(e.id===S.emp.id&&c.status==='confirmed')html+='<p class="as-form-hint">საკუთარი დადასტურებული შეფასების შესწორება ხელახლა გადასამოწმებლად გაიგზავნება.</p>';
      } else {
        heading='თანამშრომლის დრო და ქულები';basis=model.settingsBasis;
        html=edits.settingsFields(model,caseId);
      }
    } else if(type==='rules') {
      heading='პოზიციის წონები';
      const weights=positionWeights(e);basis=JSON.stringify(weights);
      html=`<p>${text(posName(e.positionId))} · ${text(month)}. განაწილება ძალაში შედის არჩეული თვიდან. ექვსივე მიმართულების ჯამი უნდა იყოს 100.</p><button type="button" class="as-action" data-rating-example-weights>ნიმუშის წონების ჩასმა</button>
      <fieldset class="as-weight-grid"><legend class="as-sr">მიმართულებების მაქსიმალური ქულები</legend>${displayOrder.map(i=>field('weight'+i,groups[i],'number',`required min="0" max="100" value="${weights[i]||0}" inputmode="numeric"`)).join('')}</fieldset>${edits.reasonField()}`;
    } else return;
    if(type==='action')heading+=' · '+(personal?text(empName(e)):'ყველა თანამშრომელი');
    openModal(`<section class="as-workspace as-edit-dialog"><h2>${heading}</h2>${type==='company'?criteriaPanel(null):type==='individual'?criteriaPanel(e):''}<form class="as-rating-form" data-action-owner="${text(personal?e.id:'')}" data-rating-form="${type}" data-rating-person="${text(['company','action'].includes(type)?'':e.id)}" data-rating-actor="${text(S.emp.id)}" data-rating-month="${text(month)}" data-rating-case="${text(caseId)}" data-rating-basis="${text(basis)}" ${basis?'novalidate':''}>${html}<p class="as-form-error" role="alert" data-edit-error hidden></p>
      <div class="as-commands"><button class="as-action as-tab-active" type="submit">${retiring?'წაშლის დადასტურება':type==='company'?'ყველა თანამშრომელზე გამოყენება':'შენახვა'}</button><button type="button" class="as-action" onclick="closeModal()">გაუქმება</button></div></form></section>`);
  }
  async function saveForm(form) {
    if(!inAdmin()||S.emp.id!==form.dataset.ratingActor||month!==form.dataset.ratingMonth||form.dataset.busy==='true')return;
    const e=editorEmployee(),type=form.dataset.ratingForm;
    if(!['company','action'].includes(type)&&(!e||e.id!==form.dataset.ratingPerson))return;
    if(['correct','review'].includes(type)&&(!editCase||form.dataset.ratingCase!==editCase))return;
    const data=new FormData(form);
    const str=k=>String(data.get(k)||'').trim();
    const author=empName(S.emp),at=new Date().toISOString();
    const reason=type==='create'?str('reason'):str('note');
    if(!reason||reason.length>1000){edits.showError(form,Error('მიუთითე ცვლილების მიზეზი (1–1000 სიმბოლო).'));return;}
    let table='ratingCases', id, record, before=null;
    if(type==='company'){
      const shared=sharedFormState();
      try {
        if(shared.basis!==form.dataset.ratingBasis)throw Error('საერთო წესი შეიცვალა. ხელახლა გახსენი შეფასების სისტემა.');
        const weights=edits.readWeights(shared.groups,data),attendance=edits.readTiming('0',shared.timing,data);
        if(shared.rule&&JSON.stringify(weights)===JSON.stringify(shared.rule.weights)&&JSON.stringify(attendance)===JSON.stringify(shared.timing))throw Error('შენახვამდე შეცვალე მაქსიმალური ქულა ან დროის წესი.');
        table='ratingRules';id='company:'+month;before={weights:shared.rule?.weights||referenceWeights,attendance:shared.timing};
        const previous=recorded('ratingRules').find(r=>r.id===id);
        const history=previous?[...(previous.history||[]),{at:previous.at,author:previous.author,authorName:previous.authorName,weights:previous.weights,attendance:previous.attendance}]:[];
        record={id,scope:'company',month,at,author:S.emp.id,authorName:author,weights,attendance,history,note:reason};
      }catch(err){edits.showError(form,err);return;}
    } else if(type==='action'){
      const owner=form.dataset.actionOwner||'';
      if(owner&&owner!==e?.id)return;
      const key=form.dataset.ratingCase||crypto.randomUUID(),prior=customRules(owner).find(r=>r.key===key&&(r.appliesTo||'')===owner);
      if(str('retire')==='yes'){
        if(!prior||prior.revision!==form.dataset.ratingBasis){edits.showError(form,Error('კრიტერიუმი შეიცვალა. ხელახლა გახსენი სია.'));return;}
        table='ratingRules';id='action:'+key+':'+month;before=prior;
        record={...prior,id,month,retired:true,at,author:S.emp.id,authorName:author,note:reason};
      }else{
      const name=str('name'), group=Number(str('group')),days=week.filter(d=>data.get('day'+d)),start=str('start'),end=str('end');
      const amount=Number(str('amount')),sign=str('sign'),points=sign==='plus'?amount:-amount;
      if((prior?.revision||'')!==form.dataset.ratingBasis||!name||name.length>120||!days.length||!displayOrder.includes(group)||!['plus','minus'].includes(sign)||!Number.isInteger(amount)||amount<1||points>5||points< -100||Boolean(start)!==Boolean(end)){
        edits.showError(form,Error('შეამოწმე დასახელება, ქულები, დღეები და ორივე საათი. შეცვლილი წესი გახსენი თავიდან.'));return;
      }
      table='ratingRules';id='action:'+key+':'+month;before=prior||{};
      record={id,key,...(owner?{appliesTo:owner}:{}),scope:'action',month,at,author:S.emp.id,authorName:author,name,group,points,days,start,end,note:reason};
      }
    } else if(type==='create'&&managed()) {
      const key=form.dataset.ratingCase,preset=key&&customRules(e.id).find(r=>r.key===key),time=str('time');
      if(key&&(!preset||preset.revision!==form.dataset.ratingBasis||!ledger.allows(preset,str('date'),time))||time&&instant(str('date')+'T'+time)>Date.now()){
        edits.showError(form,Error('თარიღი და დრო უნდა ემთხვეოდეს მოქმედების წესს და უკვე გასული იყოს.'));return;
      }
      const date=str('date'), group=preset?preset.group:Number(str('group')), points=preset?preset.points:Number(str('points')), reason=str('reason');
      if(!str('evidence')||date>todayISO()||!reason||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!date.startsWith(month+'-')||!Number.isFinite(Date.parse(date))||new Date(date+'T12:00:00Z').toISOString().slice(0,10)!==date||!displayOrder.includes(group)||!Number.isInteger(points)||points< -100||points>5)return toast('შეამოწმე თარიღი, მიმართულება და ქულა.');
      if(e.id===S.emp.id)return toast('საკუთარ შეფასებაში ფაქტს სხვა უფლებამოსილი პირი აღრიცხავს.');
      id=crypto.randomUUID();
      record={id,employeeId:e.id,unit:e.unitId,date,time,group,points,reason,...(preset?{actionKey:key,actionRevision:preset.revision,rule:preset.name+' · '+schedule(preset)+' · '+signed(points)}:{}),plan:str('plan'),fact:str('fact'),evidence:str('evidence'),automaticallyRecorded:true,status:2,history:[{at,author,authorId:S.emp.id,note:reason,from:2,to:2}]};
    } else if(type==='review') {
      id=form.dataset.ratingCase;const c=events(e).find(x=>x.id===id);
      const decision=managed()&&e.id!==S.emp.id, choice=str('decision'), note=str('note');
      if(!c||c.automaticallyRecorded||!note||!(decision?['0','1','2','3','4']:['note','4']).includes(choice)) return;
      if(form.dataset.ratingBasis!==JSON.stringify([c.revision||'',c.status,c.time||'',c.points,c.history?.length||0])){edits.showError(form,Error('ჩანაწერი შეიცვალა. ხელახლა გახსენი განხილვა.'));return;}
      const to=choice==='note'?c.status:Number(choice);
      if(c.unrecorded&&to===2){edits.showError(form,Error('ჯერ დააზუსტე ფაქტობრივი მონაცემი და მიუთითე საფუძველი.'));return;}
      before=c;
      record={...c,status:to,history:[...(c.history||[]),{at,author,authorId:S.emp.id,from:c.status,to,note}]};
    } else if((type==='correct'||(type==='individual'&&!companyRule()))&&managed()) {
      const model=modelFor(e);
      try {
        if(type==='correct') {
          id=form.dataset.ratingCase;
          const c=model.cases.find(row=>row.id===id), raw=events(e).find(row=>row.id===id);
          if(!c||!raw||recorded('ratingCases').some(row=>row.id===id&&row.employeeId!==e.id))return;
          if(form.dataset.ratingBasis!==JSON.stringify([edits.caseBasis(c),model.settingsBasis]))throw Error('ჩანაწერი შეიცვალა. ხელახლა გახსენი კორექტირება.');
          const kind=({'0':'attendance','1':'response','5':'coverage'})[c.group];
          const {before:oldValues,after,note}=edits.correction(c,data,kind);
          before=raw;
          const to=raw.status===2&&e.id===S.emp.id?0:raw.status;
          record={...raw,reason:after.title,plan:after.plan,fact:after.fact,dayOffset:after.dayOffset,time:after.time,points:after.points,pointsSource:'manual',unrecorded:!!raw.unrecorded&&(!after.fact||after.fact===raw.fact),status:to,
            history:[...(raw.history||[]),{kind:'correction',at,author,authorId:S.emp.id,note,from:raw.status,to,before:oldValues,after}]};
        } else {
          if(form.dataset.ratingBasis!==model.settingsBasis)throw Error('პარამეტრები შეიცვალა. ხელახლა გახსენი თანამშრომლის წესები.');
          const {weights,policies,changes,note}=edits.settings(model,data);
          table='ratingRules';id='employee:'+e.id+':'+month;before={weights:model.personalWeights,policies:model.personalTiming};
          record={id,scope:'employee',employeeId:e.id,weights,policies,month,at,author:S.emp.id,authorName:author,note,changes};
        }
      }catch(err){edits.showError(form,err);return;}
    } else if(type==='rules'&&managed()&&isAdmin()&&!companyRule()) {
      const current=positionWeights(e);if(form.dataset.ratingBasis!==JSON.stringify(current)){edits.showError(form,Error('პოზიციის წონები შეიცვალა. ხელახლა გახსენი ფორმა.'));return;}
      const weights=groups.map((_,i)=>Number(str('weight'+i)));
      if(weights.some(n=>!Number.isInteger(n)||n<0)||weights.reduce((a,b)=>a+b,0)!==100)return toast('წონების ჯამი უნდა იყოს 100.');
      if(JSON.stringify(weights)===JSON.stringify(current)){edits.showError(form,Error('შენახვამდე შეცვალე ქულების განაწილება.'));return;}
      table='ratingRules';id='position:'+e.positionId+':'+month;before={weights:current};
      record={id,position:e.positionId,weights,month,at,author:S.emp.id,authorName:author,note:reason};
    } else return;
    record.revision=crypto.randomUUID();
    const change=ledger.entry(col,table,record,{kind:type,actorId:S.emp.id,actorName:author,at,note:reason,month,before});
    if(!ledger.validAppend(col,change,S.emp.id)){edits.showError(form,Error('ჩანაწერის შენახვა ვერ დადასტურდა. გადაამოწმე მონაცემები და ხელახლა გახსენი ფორმა.'));return;}
    form.dataset.busy='true';
    try {
      await dbSet('ratingChanges',change.id,change);
      if(!inAdmin()||S.emp.id!==change.actorId||month!==change.month||(!['company','action'].includes(type)&&editorEmployee()?.id!==e.id))return;
      if(table==='ratingCases')editCase=id;
      closeModal();render();toast('ცვლილება ჟურნალში შეინახა');
    }catch{
      if(typeof DB!=='undefined'&&DB){col.ratingChanges=(col.ratingChanges||[]).filter(c=>c.id!==change.id);IDX_VER++;}
      form.dataset.busy='false';edits.showError(form,Error('ცვლილება ვერ შეინახა. განაახლე გვერდი და ხელახლა გახსენი ჩანაწერი.'));
    }
  }
  const changeNames={action:'მოქმედების წესი',create:'ფაქტის აღრიცხვა',review:'შემთხვევის განხილვა',correct:'მონაცემების შესწორება',company:'საერთო წესის ცვლილება',individual:'ინდივიდუალური წესის ცვლილება',rules:'პოზიციის წესის ცვლილება'};
  function auditDetail(c) {
    const old=c.before||{},next=c.after;
    if(c.table==='ratingCases'){
      if(c.before===null)return `<p>ახალი ჩანაწერი · ${text(statuses[next.status])}</p><ul><li>გეგმით · ${text(next.plan||'—')}</li><li>ფაქტობრივად · ${text(next.fact||'—')}</li><li>შესაძლო ქულა · ${Number(next.points)}</li><li>წყარო · ${text(next.evidence||'—')}</li></ul>`;
      const status=old.status!==next.status?`<p>სტატუსი · ${text(statuses[old.status]||'—')} → ${text(statuses[next.status]||'—')}</p>`:'';
      const correction=c.kind==='correct'?next.history?.at(-1):null;
      return (correction?edits.changeList(correction.before,correction.after):'')+status;
    }
    if(c.kind==='action'&&next.retired)return '<p>კრიტერიუმი წაიშალა · '+text(next.name)+'</p>';
    if(c.kind==='action')return '<p>'+[old,next].filter(r=>r.name).map(r=>text(r.name+' · '+groups[r.group]+' · '+schedule(r)+' · '+signed(r.points))).join(' → ')+'</p>';
    if(next.changes?.length)return '<ul>'+next.changes.map(line=>'<li>'+text(line)+'</li>').join('')+'</ul>';
    const differences=displayOrder.filter(i=>old.weights?.[i]!==next.weights?.[i]).map(i=>`<li>${text(groups[i])} · ${old.weights?.[i]??'—'} → ${next.weights?.[i]??'—'}</li>`);
    if(next.attendance&&JSON.stringify(old.attendance)!==JSON.stringify(next.attendance)){
      const timing=p=>p?edits.ruleRows(p).map(([label,v])=>text(label)+' · '+v).join(', '):'—';
      differences.push('<li>დასწრების წესი · '+timing(old.attendance)+' → '+timing(next.attendance)+'</li>');
    }
    return differences.length?'<ul>'+differences.join('')+'</ul>':'<p>ცალკე დაფიქსირდა წესის მოქმედების პერიოდი.</p>';
  }
  function changeJournal(e,personal=false) {
    const entries=(col.ratingChanges||[]).filter(c=>((!personal&&journalPeriod==='all')||c.month===month)&&(!e||c.after.employeeId===e.id||(c.kind==='action'&&(!c.after.appliesTo||c.after.appliesTo===e.id))||c.kind==='company'||(c.kind==='rules'&&c.after.position===e.positionId)))
      .sort((a,b)=>String(b.recordedAt||b.at).localeCompare(String(a.recordedAt||a.at))||b.version-a.version);
    if(personal&&!entries.length)return '';
    const title='ცვლილებების ჟურნალი';
    const records=entries.map(c=>{
      const subject=people().find(p=>p.id===(c.after.employeeId||c.after.appliesTo));
      const scope=subject?empName(subject):['company','action'].includes(c.kind)?'ყველა თანამშრომელი':c.after.position?posName(c.after.position):'თანამშრომელი';
      return `<article class="as-audit-entry"><strong>${text(changeNames[c.kind])} · ${text(scope)}</strong>
        <small>${text(timeStamp(c.recordedAt||c.at))} · ${text(c.actorName)}</small>
        ${c.table==='ratingRules'?`<p>ძალაშია · ${text(ui.periodLabel(c.month))}</p>`:''}
        ${c.after.reason?`<p>${text(c.after.reason)}</p>`:''}<p><b>მიზეზი</b> · ${text(c.note)}</p>${auditDetail(c)}</article>`;
    }).join('')||'<p class="as-hint">ამ არჩევანით ცვლილება არ არის აღრიცხული.</p>';
    return personal?`<details class="as-panel as-audit"><summary>${title} · ${entries.length}</summary>${records}</details>`:
      `<section class="as-panel as-audit"><h2>${title}</h2><div class="as-tools"><label>ჟურნალის პერიოდი<select data-staff-filter="journal-period">${option('month','არჩეული თვე',journalPeriod)}${option('all','ყველა თვე',journalPeriod)}</select></label></div>${records}</section>`;
  }
  function managementView() {
    if(!inAdmin())return '';
    month=month||todayISO().slice(0,7);
    const peopleList=people().filter(p=>!S.mgUnit||p.unitId===S.mgUnit).slice().sort((a,b)=>empName(a).localeCompare(empName(b),'ka'));
    const e=editorEmployee(),rows=e?events(e):[],selected=rows.find(c=>c.id===editCase);
    const picker=`<label>თანამშრომელი<select data-staff-filter="editor-person">${option('','აირჩიე თანამშრომელი',editPerson)}${peopleList.map(p=>option(p.id,empName(p)+' · '+unitName(p.unitId),editPerson)).join('')}</select></label>`;
    const cases=e?(rows.length?`<label>შემთხვევა<select data-staff-filter="editor-case">${option('','აირჩიე შემთხვევა',editCase)}${rows.map(c=>option(c.id,ui.dateLabel(c.date,c.time)+' · '+c.reason,editCase)).join('')}</select></label>`:'<p class="as-hint">ამ თვეში შემთხვევა აღრიცხული არ არის.</p>'):'';
    const buttons=selected?action('correct','დროისა და ქულის შესწორება',selected.id)+(selected.automaticallyRecorded?'':action('review','სტატუსის განხილვა',selected.id)):'';
    const shared=sharedFormState();
    const catalog=customRules(e?.id).map(r=>`<div class="as-action-row"><div><b>${text(r.name)}</b><p>${r.appliesTo?text(empName(e)):'ყველა თანამშრომელი'} · ${text(groups[r.group])} · ${text(schedule(r))} · ${text(ui.periodLabel(r.month))}-დან</p></div><strong>${signed(r.points)}</strong><div>${action(r.appliesTo?'personalAction':'action','შეცვლა',r.key)}${action(r.appliesTo?'personalRetire':'retire','წაშლა',r.key)}${e?action('create','აღრიცხვა',r.key):''}</div></div>`).join('');
    const summary=`<section class="as-panel as-policy"><h2>ქულების წესები · ${text(ui.periodLabel(month))}</h2><p>აქ შექმნილი მოქმედება ყველა თანამშრომელს ეხება არჩეული თვიდან. ფაქტი აღრიცხვისთანავე აისახება შეფასებაში.</p>
      <details open><summary>დასწრება · დაგვიანების დრო და ქულა</summary>${edits.ruleRows(shared.timing).map(([name,value])=>`<div class="as-line"><span>${text(name)}</span><b>${signed(value)}</b></div>`).join('')}<p class="as-hint">დრო ითვლება თანამშრომლის გრაფიკით დაგეგმილი ცვლის დასაწყისიდან.</p></details>
      <details><summary>ექვსი მიმართულების მაქსიმალური ქულები</summary>${shared.groups.map(g=>`<div class="as-line"><span>${text(g.name)}</span><b>${g.weight}</b></div>`).join('')}${shared.rule?'':'<p class="as-hint">ნაჩვენებია საერთო წესის საწყისი განაწილება. თანამშრომლის მოქმედი განაწილება მის შეფასებაში ჩანს.</p>'}</details>
      <h3>შეფასების კრიტერიუმები</h3>${catalog||'<p class="as-hint">დაამატე მოქმედება და მიუთითე, როდის რამდენი ქულით ფასდება.</p>'}${action('action','+ კრიტერიუმის დამატება','','as-tab-active')}</section>`;
    return `<div class="as-workspace as-management"><header class="as-view-heading"><div><h1 tabindex="-1">შეფასების ცვლილებების მართვა</h1><p>ყოველ შესწორებას სჭირდება მიზეზი. საწყისი ჩანაწერი და ცვლილების ავტორი ისტორიაში ინახება.</p></div>${action('real','← რეიტინგი')}</header>
      <div class="as-tools">${monthInput()}</div>${summary}<div class="as-admin-columns"><section class="as-panel as-admin-form"><h2>თანამშრომლის მონაცემები</h2>${picker}${cases}
      ${e?`<div class="as-commands">${buttons}${action('create','ფაქტის დამატება')}</div>`:''}
      </section><section class="as-panel as-admin-rules"><h2>შეფასების წესები</h2><p class="as-hint">საერთო წესი არჩეული თვიდან ყველა თანამშრომელზე მოქმედებს.</p>
      <div class="as-commands">${action('company','საერთო წესის შეცვლა')}${e?action('individual','თანამშრომლის წესი'):''}${e&&!companyRule()?action('rules','პოზიციის წონები'):''}</div></section></div>${changeJournal(e)}</div>`;
  }
  function initialScreen(){return {...ui.initialState(),page:'details',history:'all'}}
  function resetRoster(){person=returnPerson='';overviewReturn=null;query=unit=position=status=direction='';moreFilters=false;tab='people';screen=initialScreen()}
  const previousGo=go;
  const ratingView=v=>v==='staffRatings'||v==='staffRatingChanges';
  const sources={'#analytics':'preferred','#analytics-work':'real','#analytics-demo':'demo','#analytics-simulation':'demo','#analytics-changes':'management'};
  const linkedSource=()=>Object.hasOwn(sources,location.hash)?sources[location.hash]:null;

  // The browser holds only a visit key. Employee IDs, search text and filters stay in this tab.
  const visits=[];
  let cursor=-1,nextKey=0,linkGeneration=0,overlayKey='';
  const visitPrefix=Date.now().toString(36)+'-';
  const sameAccount=v=>v&&S.me&&S.emp&&!S.viewAs&&v.user===S.me.id&&v.employee===S.emp.id;
  const actorMatches=v=>sameAccount(v)&&v.workspace===S.workspace;
  const routeTabKey=view=>({reports:'rep',payroll:'pay'}[view]||view);
  const monthlyView=view=>['work','reports','payroll'].includes(view);
  function scrollPosition(){
    return {window:window.scrollY||0,body:document.body?.scrollTop||0,main:document.querySelector('.main')?.scrollTop||0};
  }
  function restoreScroll(saved){
    window.scrollTo?.(0,saved.window);
    if(document.body)document.body.scrollTop=saved.body;
    const main=document.querySelector('.main');if(main)main.scrollTop=saved.main;
  }
  function snapshot(focus){
    return {user:S.me?.id,employee:S.emp?.id,workspace:S.workspace,view:S.view,param:S.param,routeTab:S.tab?.[routeTabKey(S.view)],
      routeMonth:monthlyView(S.view)?S.month:undefined,week:S.view==='work'?S.week:undefined,
      scheduleTab:S.view==='work'?S.tab?.sch:undefined,
      person,tab,screen:{...screen},month,unit,branch:S.mgUnit||'',position,direction,status,query,moreFilters,demo,
      editPerson,editCase,journalPeriod,appealRange,showResolved,scroll:scrollPosition(),focus};
  }
  function visitUrl(){
    if(location.hash&&!linkedSource())return;
    const hash=inAdmin()?'#analytics-changes':S.view==='staffRatings'?(demo?'#analytics-demo':'#analytics-work'):'';
    return (location.pathname||'/')+(location.search||'')+hash;
  }
  function writeVisit(push,focus){
    const history=window.history;
    if(!history||!S.me||!S.emp||S.viewAs)return;
    const key=visitPrefix+(++nextKey),page=snapshot(focus);
    try{
      const state={...history.state,hrRatingVisit:key};
      const reuseOverlay=!!overlayKey && state.hrOverlayFor===overlayKey && overlayKey===visits[cursor]?.key;
      delete state.hrOverlayFor;
      history[push&&!reuseOverlay?'pushState':'replaceState'](state,'',visitUrl());
      history.scrollRestoration='manual';
    }catch{return}
    overlayKey='';
    if(push)cursor++;
    if(cursor<0)cursor=0;
    if(push)visits.splice(cursor,visits.length-cursor,{...page,key});
    else visits[cursor]={...page,key};
  }
  function remember(focus){
    const entry=visits[cursor];
    if(actorMatches(entry)&&window.history?.state?.hrRatingVisit===entry.key){
      Object.assign(entry,snapshot(focus));return;
    }
    visits.length=0;cursor=-1;
    writeVisit(false,focus);
  }
  // An open form or menu gets one browser Back step. Its contents stay out of history.
  function rememberOverlay(){
    const history=window.history;
    if(!(S.modal||S.railOpen)||!S.me||!S.emp||S.viewAs||!history)return;
    if(!actorMatches(visits[cursor])||history.state?.hrRatingVisit!==visits[cursor].key)remember();
    const key=visits[cursor]?.key;
    if(!key||history.state?.hrOverlayFor===key)return;
    try{history.pushState({...history.state,hrOverlayFor:key},'',visitUrl());overlayKey=key}catch{}
  }
  function canReturnTo(page){
    return sameAccount(page)&&(page.workspace==='personal'||(page.workspace==='admin'&&canManage()));
  }
  function backTo(matches){
    const parent=visits[cursor-1],current=visits[cursor];
    if(!actorMatches(current)||!canReturnTo(parent)||window.history?.state?.hrRatingVisit!==current.key||!matches(parent))return false;
    window.history.back();return true;
  }
  function focusReturn(focus){
    if(!focus)return;
    if(focus.action==='own-rating'){
      document.querySelector('[data-staff-action="own-rating"]')?.focus({preventScroll:true});
      return;
    }
    const root=document.querySelector('#staff-rating-view');
    const control=root&&Array.from(root.querySelectorAll('button')).find(el=>
      (el.dataset.staffAction||el.dataset.asAction)===focus.action&&(el.dataset.staffValue||el.dataset.asValue||'')===(focus.value||''));
    control?.focus({preventScroll:true});
  }
  function restoreVisit(page){
    const hadModal=!!S.modal;
    if(hadModal){S.modal=null;S.modalEmp=null}
    ({person,tab,month,unit,position,direction,status,query,moreFilters,demo,editPerson,editCase,journalPeriod,appealRange,showResolved}=page);
    screen={...page.screen};overviewReturn=null;
    const tabKey=routeTabKey(page.view);
    if(S.tab){if(page.routeTab===undefined)delete S.tab[tabKey];else S.tab[tabKey]=page.routeTab}
    if(monthlyView(page.view))S.month=page.routeMonth;
    if(page.view==='work'){
      S.week=page.week;
      if(S.tab)S.tab.sch=page.workspace==='admin'?page.scheduleTab:'';
    }
    if(managed()&&typeof setMgUnit==='function'&&typeof manageUnits==='function'&&(S.mgUnit||'')!==page.branch){
      if(!page.branch||manageUnits().some(u=>u.id===page.branch))setMgUnit(page.branch,false);
    }
    if(person&&managed()&&!employee())resetRoster();
    const view=page.view==='staffRatingChanges'&&!canAdmin()?'staffRatings':page.view;
    if(!hadModal&&S.view===view&&view==='staffRatings')refreshRating();
    else previousGo(view,page.param);
    restoreScroll(page.scroll);focusReturn(page.focus);
  }
  window.addEventListener('popstate',ev=>{
    const to=visits.findIndex(v=>v.key===ev.state?.hrRatingVisit);
    if(to<0||!sameAccount(visits[to])){overlayKey='';return}
    const destination=visits[to];
    const leftOverlay=overlayKey===destination.key&&to===cursor&&!ev.state?.hrOverlayFor;
    overlayKey=ev.state?.hrOverlayFor||'';
    if(!canReturnTo(destination)){
      if(S.workspace==='admin'&&!canManage()){selectWorkspace('personal');previousGo('home')}
      cursor=to;writeVisit(false);return;
    }
    if(leftOverlay){
      if(S.modal||S.railOpen){S.modal=null;S.modalEmp=null;S.railOpen=false;render()}
      else window.history.back(); // The overlay was already dismissed using its own close button.
      return;
    }
    if(to!==cursor&&actorMatches(visits[cursor]))Object.assign(visits[cursor],snapshot(visits[cursor].focus));
    if(destination.workspace!==S.workspace)selectWorkspace(destination.workspace);
    cursor=to;restoreVisit(destination);
  });
  function visitPage(view,args,workspace){
    if(workspace&&(!S.me||!S.emp||S.viewAs||!['personal','admin'].includes(workspace)||(workspace==='admin'&&!canManage())))return;
    ++linkGeneration;
    if(view==='staffRatings')return open();
    if(view==='staffRatingChanges')return open('management');
    const leaving=ratingView(S.view);
    remember();
    const before=visits[cursor];
    if(workspace&&workspace!==S.workspace)selectWorkspace(workspace);
    const result=previousGo(view,...args);
    if(leaving){currentModel=filterRoster=null;lastMarkup=''}
    if(before&&(before.view!==S.view||before.param!==S.param||before.workspace!==S.workspace||before.routeTab!==S.tab?.[routeTabKey(S.view)]))writeVisit(true);
    return result;
  }
  go=function(view,...args){return visitPage(view,args)};
  window.hrOpenWorkspacePage=(workspace,view)=>visitPage(view,[],workspace);
  function open(mode='preferred',fromLink=false){
    if(!S.me||!S.emp||S.viewAs)return;
    if(mode==='own'&&!onPersonalPage())return;
    const practice=mode==='demo'||((mode==='preferred'||mode==='own')&&preferredPractice());
    if(mode==='demo'||mode==='real'){try{localStorage.setItem('ghr-rating-choice:'+S.me.id,mode)}catch{}}
    if(mode==='preferred')mode=practice?'demo':'real';
    if(mode==='management'&&!canAdmin()){
      if(!fromLink)return;
      mode='real';
    }
    if(!fromLink&&S.view==='staffRatingChanges'&&mode==='real'&&backTo(p=>p.view==='staffRatings'))return;
    const target=mode==='management'?'staffRatingChanges':'staffRatings';
    const push=!fromLink&&(S.view!==target||!!person||tab!=='people'||screen.page!=='details'||demo!==practice);
    if(push)remember(mode==='own'?{action:'own-rating'}:mode==='management'?{action:'management'}:null);
    if(mode==='own')month=todayISO().slice(0,7);
    demo=practice;
    if(target==='staffRatingChanges'){editPerson=editCase='';overviewReturn=null}else resetRoster();
    previousGo(target);writeVisit(push);
  }
  function selectPerson(id){
    if(!managed()||!people().some(e=>e.id===id&&(!S.mgUnit||e.unitId===S.mgUnit)))return;
    remember({action:'person',value:id});returnScroll=scrollPosition();overviewReturn=null;
    returnPerson=person=id;tab='people';screen=initialScreen();renderScreen(null,null,true);writeVisit(true);
  }
  function setTab(value){
    if(value==='list'&&backTo(p=>p.view==='staffRatings'&&!p.person&&p.tab==='people'))return;
    const back=!!person&&value==='list';
    remember({action:value});
    person='';overviewReturn=null;tab=['units','appeals','guide','journal'].includes(value)?value:'people';screen=initialScreen();renderScreen(null,null,!back);
    if(back){
      const roster=document.querySelector('.as-team-grid');
      const previous=roster&&[...roster.querySelectorAll('button')].find(x=>x.dataset.staffValue===returnPerson);
      if(previous){restoreScroll(returnScroll);previous.focus({preventScroll:true})}
    }
    writeVisit(true);
  }
  function showOverview(){
    if(backTo(p=>p.view==='staffRatings'&&p.person===person&&p.screen.page==='details'))return;
    screen=initialScreen();
    renderScreen(overviewReturn?.action,overviewReturn?.value);
    if(overviewReturn)restoreScroll(overviewReturn.scroll);
  }
  function back(){
    if(backTo(()=>true))return;
    if(employee()&&screen.page!=='details')return showOverview();
    if(managed()&&(person||tab!=='people'))return setTab('list');
    go('home');
  }
  window.hrNavigateBack=function(fallback='home'){
    if(S.workspace==='admin'&&!canManage())return hrOpenWorkspacePage('personal','home');
    if(S.modal||S.railOpen){
      if(overlayKey&&window.history?.state?.hrOverlayFor===overlayKey)return window.history.back();
      S.modal=null;S.modalEmp=null;S.railOpen=false;render();return;
    }
    if(ratingView(S.view))return back();
    if(!backTo(()=>true))go(fallback);
  };
  window.staffRatings={open,back,homeTile,personalCard,refreshTime,select:selectPerson,tab:setTab,filter:setFilter,action:key=>openForm('action',key),create:key=>openForm('create',key),company:()=>openForm('company'),review:id=>openForm('review',id),rules:()=>openForm('rules'),correct:id=>openForm('correct',id),individual:id=>openForm('individual',id)};
  document.addEventListener('click',ev=>{
    const preset=ev.target.closest?.('[data-rating-example-weights]');
    if (preset && inAdmin() && editorEmployee()) {
      const form=preset.closest('form[data-rating-form="rules"]');
      if(form) [20,15,20,10,10,25].forEach((weight,i)=>{form.elements['weight'+i].value=weight;});
      return;
    }
    const el=ev.target.closest?.('.as-workspace button[data-as-action],.as-workspace button[data-staff-action]');
    if(el?.dataset.staffAction==='own-rating'){
      if(onPersonalPage())open('own');
      return;
    }
    if(!el||!['staffRatings','staffRatingChanges','home'].includes(S.view))return;
    const {staffAction,staffValue,asAction,asValue}=el.dataset;
    if(['management','real','demo'].includes(staffAction))return open(staffAction);
    if(S.view==='staffRatingChanges'){
      if(['personalAction','personalRetire','retire','action','company','create','review','correct','individual','rules'].includes(staffAction))openForm(staffAction,staffValue);
      return;
    }
    if(staffAction==='appeal-accept'||staffAction==='appeal-deny')return decideAppeal(staffValue,staffAction==='appeal-accept'?'accept':'deny',el);
    if(managed()&&['appeal-mode','appeal-all','range-reset'].includes(staffAction)){
      if(staffAction==='appeal-mode')showResolved=!showResolved;
      else {appealRange=staffAction==='range-reset'?null:['',''];showResolved=false;}
      render();return;
    }
    if (staffAction==='person')return selectPerson(staffValue);
    if(staffAction==='unit-roster'&&managed()&&people().some(p=>p.unitId===staffValue&&(!S.mgUnit||S.mgUnit===staffValue))){
      unit=staffValue;return setTab('list');
    }
    if(staffAction==='appeals'){showResolved=false;appealRange=[month+'-01',new Date(Date.UTC(+month.slice(0,4),+month.slice(5),0)).toISOString().slice(0,10)];}
    if (['list','units','appeals','guide','journal'].includes(staffAction))return setTab(staffAction);
    if(staffAction==='filters'){
      moreFilters=!moreFilters;
      if(!moreFilters)query=position=status=direction='';
      render();
      document.querySelector(moreFilters?'[data-staff-filter="query"]':'[data-staff-action="filters"]')?.focus({preventScroll:true});return;
    }
    const e=employee();if(!e)return;
    if(asAction==='details'&&screen.page!=='details')return showOverview();
    const drill=screen.page==='details'&&['records','direction','work'].includes(asAction);
    if(drill){
      overviewReturn={action:asAction,value:asValue,scroll:scrollPosition()};
      remember({action:asAction,value:asValue});
    }
    if(!ui.select(currentModel?.id===e.id?currentModel.model:modelFor(e),screen,asAction,asValue))return;
    renderScreen(asAction,asValue,!['case','work-filter'].includes(asAction));
    if(drill)writeVisit(true);
  });
  document.addEventListener('input',ev=>{
    const el=ev.target;
    if(S.view!=='staffRatings'||el.dataset?.staffFilter!=='query'||ev.isComposing)return;
    const results=el.closest('.as-directory')?.querySelector('.as-directory-results');
    if(!results)return;
    query=el.value;
    if(filterRoster&&managed()){results.innerHTML=filterRoster();lastMarkup=null}
  });
  document.addEventListener('change',ev=>{
    if(!['staffRatings','staffRatingChanges'].includes(S.view)||!ev.target.closest?.('.as-workspace'))return;
    const el=ev.target;
    if(el.dataset.staffFilter==='query'&&el.value===query)return;
    if (el.hasAttribute('data-staff-filter'))return setFilter(el.dataset.staffFilter,el.value);
    if (el.hasAttribute('data-as-history')&&employee()) {
      ui.select(modelFor(employee()),screen,'history',el.value);renderScreen('history');
    }
  });
  document.addEventListener('submit',ev=>{if(ev.target.hasAttribute?.('data-register-period')&&managed()){
    ev.preventDefault();const fields=new FormData(ev.target),from=fields.get('from'),to=fields.get('to');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(from)||!/^\d{4}-\d{2}-\d{2}$/.test(to)||from>to)return toast('საწყისი თარიღი ბოლო თარიღზე გვიანაა.');
    appealRange=[from,to];render();return;
  }if(ev.target.dataset?.factAppeal){ev.preventDefault();submitAppeal(ev.target);return;}if(ev.target.matches?.('form[data-rating-form]')){ev.preventDefault();saveForm(ev.target)}});
  let requested=linkedSource()||(!location.hash&&window.HROwner?.isFile?'preferred':null);
  const previousRender=render;
  render=function(...args){
    if(requested&&S.ready&&S.me&&S.emp&&!S.viewAs){const mode=requested,generation=++linkGeneration,user=S.me.id;requested=null;queueMicrotask(()=>{if(generation===linkGeneration&&S.me?.id===user&&S.emp&&!S.viewAs)open(mode,true)})}
    const result=previousRender.apply(this,args);
    rememberOverlay();
    return result;
  };
  window.addEventListener('hashchange',()=>{
    if(visits[cursor]?.key&&window.history?.state?.hrRatingVisit===visits[cursor].key)return;
    requested=linkedSource();if(requested)render();
  });
  V3MAP.staffRatings=view;EXTRA_VIEWS.staffRatings=view;
  V3MAP.staffRatingChanges=managementView;EXTRA_VIEWS.staffRatingChanges=managementView;
})();
