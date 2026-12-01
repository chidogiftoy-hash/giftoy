const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const src = name => fs.readFileSync('dist/' + name + '.js', 'utf8');
function context() {
  const ctx = {Intl, Date};
  ctx.window=ctx;
  vm.createContext(ctx);
  vm.runInContext(src('assessment-examples'),ctx);
  vm.runInContext(src('assessment-view'),ctx);
  vm.runInContext(src('assessment-hr'),ctx);
  vm.runInContext(src('assessment-edits'),ctx);
  vm.runInContext(src('assessment-simulation'),ctx);
  return ctx;
}
const examples = {
  low:{value:56,parts:[10,8,15,7,6,10],impact:7,pending:1},
  mid:{value:72,parts:[10,20,15,11,6,10],impact:4,pending:1},
  good:{value:86,parts:[25,16,18,11,6,10],impact:4,pending:1},
  none:{value:null,parts:[null,null,null,null,null,null],impact:0,pending:2}
};
for (const [key,expected] of Object.entries(examples)) test('reference summary, history and all six direction screens · '+key,()=>{
  const {AssessmentView:ui} = context();
  const model=ui.exampleModel(key), state=ui.initialState();
  assert.equal(model.value,expected.value);
  assert.deepEqual(Array.from(model.groups,g=>g.earned),expected.parts);
  assert.deepEqual(Array.from(model.groups,g=>g.weight),[25,20,20,15,10,10]);
  assert.equal(new Set(model.cases.map(c=>c.id)).size,model.cases.length);
  const hero=ui.render(model,state).split('as-examples')[0];
  assert.equal(hero.includes('class="as-marker'),expected.value!==null);
  ui.select(model,state,'details','');
  const detail=ui.render(model,state);
  assert.ok(detail.includes(expected.value===null?'მონაცემი არასაკმარისია':'100 − '+(100-expected.value)+' = '+expected.value));
  assert.equal((detail.match(/class="as-case-toggle"/g)||[]).length,expected.value===null?expected.pending:expected.impact);
  const impacts=model.cases.filter(c=>c.status==='confirmed'&&c.points<0);
  if(model.value!==null)assert.equal(100+impacts.reduce((sum,c)=>sum+c.points,0),model.value);
  ui.select(model,state,'pending','');
  assert.equal((ui.render(model,state).match(/class="as-case-toggle"/g)||[]).length,expected.pending);
  for(const group of model.groups) {
    assert.equal(ui.select(model,state,'direction',group.id),true);
    const view=ui.render(model,state), rows=model.cases.filter(c=>c.group===group.id);
    assert.ok(view.includes(group.name) && view.includes('ქულის წესები'));
    assert.equal((view.match(/class="as-case-toggle"/g)||[]).length,rows.length);
    for(const event of rows) {
      state.opened='';ui.select(model,state,'case',event.id);
      const card=ui.render(model,state);
      for(const part of [event.plan,event.fact,event.evidence])assert.ok(part && card.includes(ui.escape(part)),event.id);
    }
  }
  assert.ok(!ui.render(model,state).includes('data-as-action="review"'));
});
test('integer score bands, endpoints, accessible selection and back',()=>{
  const {AssessmentView:ui}=context();
  assert.deepEqual([null,0,59,60,79,80,100].map(ui.band),['none','low','low','mid','mid','good','good']);
  const s=ui.initialState(),m=ui.exampleModel('good');
  assert.equal(ui.select(m,s,'direction','unknown'),false);assert.equal(ui.periodLabel('2026-11'),'ნოემბერი 2026');
  ui.select(m,s,'details','');ui.select(m,s,'direction','3');
  let html=ui.render(m,s);assert.ok(html.includes('11 <small>/ 15'));
  ui.select(m,s,'details','');assert.equal(s.direction,'');assert.equal(s.page,'details');
  ui.select(m,s,'summary','');assert.equal(s.page,'summary');
  assert.ok(!ui.render(m,s).includes('as-examples'));assert.equal((ui.render(m,s).match(/<button/g)||[]).length,1);
  ui.select(m,s,'details','');assert.ok(ui.render(m,s).includes('aria-pressed="true"'));
});
function app(prepare) {
  const ctx=context(), listeners={}, writes=[], modals=[];
  const e=(id,unitId)=>({id,unitId,positionId:'p',name:'Employee '+id});
  const staff=[e('admin','U1'),e('a','U1'),e('b','U2')];
  const row=(id,group,status,points,employeeId='a',date='2026-11-03')=>({id,group,status,points,employeeId,date,reason:id,history:[],unit:'U1'});
  const legacyPosition={id:'old-position',position:'p',month:'2026-01',weights:[30,20,25,15,10]};
  const collections={employees:staff,shifts:[],applications:[],attendance:[],ratingCases:[],ratingRules:[legacyPosition]};
  const session={me:{},emp:staff[0],workspace:'admin',view:'staffRatings',viewAs:false};
  Object.assign(ctx,{
    S:session,col:collections,COLS:['ratingCases','ratingRules'],
    isMgr:()=>session.workspace==='admin',isAdmin:()=>session.emp.id==='admin',canManage:()=>session.emp.id==='admin',myTeam:()=>staff.filter(s=>s.unitId===session.emp.unitId),
    byId:()=>({start:'09:00',end:'18:00'}),empName:e=>e.name,unitName:u=>u,posName:p=>p,todayISO:()=>'2026-11-18',
    document:{addEventListener:(event,fn)=>{listeners[event]=fn},querySelector:()=>null},
    addEventListener:(event,fn)=>{listeners['window:'+event]=fn},location:{hash:''},V3NAV:()=>[],V3MAP:{},EXTRA_VIEWS:{},render:()=>{},go:view=>{session.view=view},homeView:()=>'',reportsView:()=>'',profileView:()=>'',queueMicrotask,
    openModal:html=>modals.push(html),closeModal:()=>modals.push(''),toast:()=>{},crypto:require('node:crypto').webcrypto,
    dbSet:async(table,id,record)=>{writes.push({table,id,record});const i=collections[table].findIndex(r=>r.id===id);if(i<0)collections[table].push(record);else collections[table][i]=record;},
    FormData:class {constructor(form){this.values=form.values;}get(key){return this.values[key];}}
  });
  if(prepare)prepare(ctx,listeners);
  vm.runInContext(src('assessment-ledger'),ctx);
  vm.runInContext(src('staff-analytics'),ctx);
  const view=()=>ctx.V3MAP.staffRatings();
  const select=id=>{if(session.view!=='staffRatings')ctx.staffRatings.open();ctx.staffRatings.select(id);return view()};
  const manage=(id='',caseId='')=>{
    ctx.staffRatings.open('management');ctx.V3MAP.staffRatingChanges();
    if(id)ctx.staffRatings.filter('editor-person',id);
    if(caseId)ctx.staffRatings.filter('editor-case',caseId);
    return ctx.V3MAP.staffRatingChanges();
  };
  const current=(table,id)=>ctx.HRAssessmentLedger.rows(collections,table).find(r=>r.id===id);
  const click=(asAction,asValue='')=>listeners.click({target:{closest:selector=>selector.includes('button[data-as-action]')?{dataset:{asAction,asValue}}:null}});
  function submit(type,values,id='a',caseId='',month='2026-11',basis) {
    const raw=(modals.at(-1)||'').match(/data-rating-basis="([^"]*)"/)?.[1]||'';
    const decoded=raw.replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
    const feedback={};
    const form={matches:()=>true,querySelector:()=>feedback,elements:{namedItem:()=>null},dataset:{ratingForm:type,ratingPerson:id,ratingMonth:month,ratingCase:caseId,ratingBasis:basis??decoded,ratingActor:session.emp.id},values};
    listeners.submit({preventDefault(){},target:form});return feedback;
  }
  return {ctx,staff,collections,session,row,writes,modals,view,select,manage,current,click,submit,listeners};
}
test('employee home and profile display one current personal rating and open that assessment directly',()=>{
  const a=app(),c=a.ctx,s=a.session;
  s.workspace='personal';s.emp=a.staff[1];s.me={id:'user-a',employeeId:'a'};
  const tap=(value='')=>a.listeners.click({target:{closest:selector=>selector.includes('button[data-staff-action]')?{dataset:{staffAction:'own-rating',staffValue:value}}:null}});
  c.staffRatings.filter('month','2026-10');
  a.collections.ratingCases=[a.row('my-fact',0,2,-6),a.row('another-person',0,2,-15,'b')];
  for(const route of ['home','profile']){
    s.view=route;
    const card=c.staffRatings.personalCard();
    assert.match(card,/ჩემი რეიტინგი/);assert.match(card,/ნოემბერი 2026/);
    assert.match(card,/as-team-card as-good/);assert.match(card,/as-team-number">80 <small>\/ 100/);
    assert.match(card,/Employee a/);assert.match(card,/U1 · p/);assert.match(card,/--as-position:80%/);
    assert.equal((card.match(/<button /g)||[]).length,1);
    assert.doesNotMatch(card,/Employee b|data-staff-value|განსახილველი განცხადებები/);
    tap('b');assert.equal(s.view,'staffRatings');
    const detail=a.view();assert.match(detail,/საერთო შეფასება, 80 \/ 100/);
    assert.match(detail,/Employee a/);assert.doesNotMatch(detail,/Employee b|as-team-grid/);
  }
  s.view='home';a.collections.ratingCases=[];a.collections.settings=[{id:'main',demoWorkspace:false}];
  assert.match(c.staffRatings.personalCard(),/as-team-card as-none/);
  assert.doesNotMatch(c.staffRatings.personalCard(),/class="as-marker/);
  for(const props of [{viewAs:true},{workspace:'admin'},{me:null},{me:{id:'other',employeeId:'b'}}]){
    const before={...s};Object.assign(s,props);assert.equal(c.staffRatings.personalCard(),'');tap();assert.equal(s.view,'home');Object.assign(s,before);
  }
  assert.match(src('employee-home'),/doc\.body\.innerHTML\+'<\/div>'\+rating\+'<\/section>'/);
  assert.match(src('original-02'),/personalCard\(\)\|\|''\}<div class="pf">/);
});
test('real rating preserves historical weights, excludes pending, other periods and other people, including unknown history fields',()=>{
  const a=app();const r=a.row;
  a.collections.ratingCases=[r('approved',0,2,-6),r('unverified',0,0,-10),r('older',0,2,-10,'a','2026-10-29'),r('private-b',0,2,-6,'b'),r('legacy no history',2,2,-5)];
  delete a.collections.ratingCases[4].history;
  assert.ok(a.select('a').includes('80 / 100')); // (24 + 20) / (30 + 25)
  a.click('records','score');const html=a.view();assert.ok(html.includes('44 / 55 × 100 = 80'));assert.ok(!html.includes('private-b')&&!html.includes('older'));assert.equal(a.writes.length,0);
});
test('insufficient data is never zero; manager directory, self view, admin preview and samples enforce scope',()=>{
  const a=app();a.collections.ratingCases=[a.row('pending',0,0,-5),a.row('other staff case',0,2,-5,'b')];
  let html=a.select('a');assert.ok(html.includes('საერთო შეფასება, ქულის გარეშე'));assert.ok(!html.includes('მაგალითი</span>'));
  a.click('records','pending');html=a.view();assert.ok(html.includes('data-as-value="pending"'));assert.ok(!html.includes('other staff case'));
  a.session.workspace='personal';a.session.emp=a.staff[1];a.ctx.staffRatings.select('b');assert.ok(a.view().includes('Employee a'));assert.ok(!a.view().includes('Employee b'));
  a.ctx.staffRatings.rules();a.ctx.staffRatings.create();assert.equal(a.modals.length,0);
  a.session.workspace='admin';a.ctx.staffRatings.open();html=a.view();assert.ok(html.includes('Employee a'));assert.ok(!html.includes('Employee b'));
  a.session.viewAs=true;assert.equal(a.view(),'');assert.deepEqual(a.writes,[]);
});
test('legacy positions keep their stored coverage weight; weights, appeals and exempt shifts have auditable effects',()=>{
  const a=app();a.collections.ratingCases=[a.row('coverage-0',5,2,-5),a.row('punctuality',0,2,0)];
  assert.ok(a.select('a').includes('100 / 100'));a.click('records','all');let html=a.view();assert.ok(html.includes('coverage-0'));a.click('history','impact');html=a.view();assert.ok(!html.includes('coverage-0'));
  a.collections.ratingRules=[{position:'p',month:'2026-11',at:'2026-11-01',weights:[20,15,20,10,10,25]}];
  html=a.select('a');assert.ok(html.includes('89 / 100')); // 40/45 rounded
  a.collections.ratingRules=[];a.collections.ratingCases=[];a.collections.shifts=[{id:'s',employeeId:'a',date:'2026-11-03',scheduleId:'s'}];
  a.collections.attendance=[{employeeId:'a',date:'2026-11-03',in:'2026-11-03T09:11:00'}];
  a.select('a');a.click('direction','0');html=a.view();assert.ok(html.includes('დაწყება 09:00')&&html.includes('დაწყება 09:11'));assert.ok(html.includes('დაგვიანება · 11 წუთი'));
  a.collections.applications=[{employeeId:'a',status:'approved',type:'sick',from:'2026-11-03'}];assert.ok(!a.view().includes('დაგვიანება · 11 წუთი'));
  assert.equal(a.writes.length,0);
});
test('fact capture, review and appeal are audited in administration; employee history is read-only for every role',async()=>{
  const a=app();
  a.select('a');a.ctx.staffRatings.create();assert.deepEqual(a.modals,[]);
  a.manage('a');a.ctx.staffRatings.create();assert.match(a.modals.at(-1),/დადასტურების წყარო/);
  const input={reason:'fixture check',group:'2',points:'-2',date:'2026-11-10',plan:'12',fact:'10',evidence:'fixture source'};
  a.submit('create',{...input,evidence:''});assert.equal(a.writes.length,0);
  a.submit('create',input);await nextTick();
  const id=a.writes[0].record.target;assert.equal(a.current('ratingCases',id).status,2);
  a.manage('a',id);a.ctx.staffRatings.review(id);a.submit('review',{decision:'2',note:'checked'},'a',id);await nextTick();
  assert.equal(a.collections.ratingCases.length,0);assert.equal(a.current('ratingCases',id).history.length,1);
  assert.match(a.select('a'),/92 \/ 100/);
  for(const role of ['admin','personal']){
    a.session.workspace=role;
    if(role==='personal')a.session.emp=a.staff[1];
    const html=a.view();
    assert.doesNotMatch(html,/data-(?:staff|as)-action="(?:correct|review|create|company|individual|rules|simulation)"/);
    a.submit('review',{decision:'4',note:'from the profile'},'a',id);
    a.ctx.staffRatings.correct(id);a.ctx.staffRatings.review(id);await nextTick();assert.equal(a.writes.length,1);
  }
  a.session.workspace='admin';a.session.emp=a.staff[0];a.manage('a',id);a.ctx.staffRatings.review(id);
  a.submit('review',{decision:'4',note:'review requested'},'a',id);await nextTick();
  assert.equal(a.current('ratingCases',id).history.length,1);assert.equal(a.current('ratingCases',id).evidence,'fixture source');
  assert.match(a.select('a'),/92 \/ 100/);
});
test('the standalone example loads no employee scripts or external services',()=>{
  const html=fs.readFileSync('dist/assessment.html','utf8');
  assert.ok(!/staff-analytics|original-|https?:/.test(html));
  assert.ok(!/dbSet|ghr-mem|ghr-sess|\bfetch\(/.test(src('assessment-demo')+src('assessment-examples')));
  assert.ok(src('assessment-demo').includes('chido.assessment.examples.v1.'));
});

const nextTick=()=>new Promise(resolve=>setImmediate(resolve));
test('overview controls open exactly the employee facts counted in each status, score and direction',()=>{
  const a=app();
  a.collections.ratingRules=[];
  const facts=[
    a.row('opening-log',5,2,-15),a.row('attendance-log',0,2,-2),a.row('task-log',2,2,-5),
    a.row('response-log',1,2,-4),a.row('handover-log',4,2,-4),a.row('responsibility-log',3,2,0),
    a.row('check-log',0,1,-4),a.row('cleared-log',4,3,-8),a.row('appealed-log',2,4,-3),a.row('initial-log',0,0,0)
  ];
  a.collections.ratingCases=[...facts,a.row('different-person',5,2,-4,'b'),a.row('previous-month',1,2,-2,'a','2026-10-02'),
    a.row('simulation:a:2026-11:obsolete',0,2,-5),{...a.row('do-not-count',1,2,-10),simulation:true}];
  const original=JSON.stringify(a.collections);
  // Bookmarks and calls from older clients must enter the factual directory.
  a.ctx.staffRatings.open('simulation');
  assert.doesNotMatch(a.view(),/სიმულაციური ისტორიები|საჩვენებელი შემთხვევა/);
  const overview=a.select('a');
  assert.doesNotMatch(overview,/as-person-stats|as-work-summary/);
  assert.equal((overview.match(/class="as-group-item"/g)||[]).length,6);
  assert.doesNotMatch(overview,/as-case-toggle|as-audit|opening-log|simulation:a:/);
  const buttons={all:facts,confirmed:facts.slice(0,6),pending:[facts[6],facts[8],facts[9]],rejected:[facts[7]]};
  const ids=html=>Array.from(html.matchAll(/data-as-action="case" data-as-value="([^"]+)"/g),match=>match[1]).sort();
  for(const [filter,rows] of Object.entries({...buttons,score:buttons.confirmed})){
    a.click('records',filter);const history=a.view();
    assert.deepEqual(ids(history),rows.map(row=>row.id).sort());
    assert.match(history,/შეფასებაზე დაბრუნება/);
    assert.doesNotMatch(history,/as-group-item|საჩვენებელი შემთხვევების ისტორია|different-person|previous-month|do-not-count/);
    assert.doesNotMatch(history,/data-staff-action="(?:correct|review|create|company|individual|rules)"/);
    if(filter==='score')assert.match(history,/100 − 30 = 70/);
    a.click('details');assert.equal(a.view(),overview);
  }
  for(let g=0;g<6;g++){
    a.click('direction',String(g));assert.deepEqual(ids(a.view()),facts.filter(row=>row.group===g).map(row=>row.id).sort());
    assert.match(a.view(),/მიმართულების შემთხვევები/);a.click('details');
  }
  a.ctx.staffRatings.filter('month','2026-10');a.click('direction','5');
  assert.deepEqual(ids(a.view()),[]);assert.match(a.view(),/ამ პერიოდში ამ მიმართულებაზე ჩანაწერი არ არის/);
  a.click('details');a.click('records','all');assert.deepEqual(ids(a.view()),['previous-month']);
  assert.deepEqual(a.writes,[]);assert.equal(JSON.stringify(a.collections),original);
});
test('stored sample cases appear in the explicit practice history and never in an ordinary rating',()=>{
  const a=app(),id='sample-employee',event='sample-rating-'+id+'-0';
  a.staff[1].id=id;
  a.collections.ratingCases=[a.row(event,0,2,-7,id),{...a.row('earlier-training',0,2,-5,id),training:true}];
  a.collections.settings=[{id:'main',demoWorkspace:true}];
  const history=mode=>{a.ctx.staffRatings.open(mode);a.select(id);a.click('records','all');return a.view()};
  assert.doesNotMatch(history('real'),/sample-rating-|earlier-training|simulation:/);
  assert.match(history('demo'),/sample-rating-sample-employee-0/);
  assert.match(a.view(),/earlier-training/);
  a.ctx.HROwner={};a.collections.settings[0].demoWorkspace=false;
  assert.doesNotMatch(history('real'),/sample-rating-|earlier-training|simulation:/);
  assert.match(history('demo'),/earlier-training/);
  assert.equal(a.collections.ratingCases.length,2);
});
const timedRow=(a,id,who,points=-8,status=2)=>({...a.row(id,0,status,points,who),reason:'ცვლა 26 წუთით გვიან დაიწყო',plan:'დაწყება 16:30',fact:'დაწყება 16:56',time:'16:56',evidence:'original attendance journal'});
const correctionValues={plan:'16:30',fact:'16:41',points:'-4',dayOffset:'0',eventTime:'16:56',note:'checked against the shift journal'};
test('only the selected employee case is corrected; both values and original evidence remain auditable',async()=>{
  const a=app();
  a.collections.ratingCases=[timedRow(a,'case-a','a'),timedRow(a,'case-b','b')];
  const bSnapshot=JSON.stringify(a.collections.ratingCases[1]);
  assert.ok(a.select('a').includes('73 / 100'));
  a.click('details');a.ctx.staffRatings.correct('case-a');assert.equal(a.modals.length,0);a.manage('a','case-a');a.ctx.staffRatings.correct('case-a');
  assert.ok(a.modals.at(-1).includes('გეგმური დრო'));assert.ok(a.modals.at(-1).includes('ფაქტობრივი დრო'));
  a.submit('correct',correctionValues,'a','case-a');await nextTick();
  const c=a.current('ratingCases','case-a'),log=c.history[0];
  assert.equal(a.collections.ratingCases[0].fact,'დაწყება 16:56');assert.equal(a.writes[0].table,'ratingChanges');
  assert.equal(c.reason,'ცვლა 11 წუთით გვიან დაიწყო');assert.equal(c.time,'16:41');assert.equal(c.status,2);
  assert.equal(c.points,-4);assert.equal(c.fact,'დაწყება 16:41');
  assert.doesNotMatch(a.ctx.V3MAP.staffRatingChanges(),/იგივე დღე → იგივე დღე/);
  assert.equal(log.before.points,-8);assert.equal(log.after.points,-4);assert.equal(log.before.fact,'დაწყება 16:56');assert.equal(log.authorId,'admin');
  assert.equal(c.evidence,'original attendance journal');assert.match(a.ctx.V3MAP.staffRatingChanges(),/−8 → −4/);assert.doesNotMatch(a.select('a'),/−8 → −4/);a.click('records','all');assert.match(a.view(),/−8 → −4/);
  assert.ok(a.select('a').includes('87 / 100'));assert.ok(a.select('b').includes('73 / 100'));
  assert.equal(JSON.stringify(a.collections.ratingCases[1]),bSnapshot);
  a.manage('a');a.ctx.staffRatings.filter('month','2026-10');
  assert.doesNotMatch(a.ctx.V3MAP.staffRatingChanges(),/checked against the shift journal/);
  a.ctx.staffRatings.filter('journal-period','all');assert.match(a.ctx.V3MAP.staffRatingChanges(),/checked against the shift journal/);
  a.ctx.staffRatings.filter('editor-person','b');assert.doesNotMatch(a.ctx.V3MAP.staffRatingChanges(),/checked against the shift journal/);
});
test('cross-person, stale, read-only and self-approval guards apply to corrections',async()=>{
  const a=app();a.collections.ratingCases=[timedRow(a,'one','a'),timedRow(a,'two','b'),timedRow(a,'mine','admin')];
  a.manage('a','one');a.ctx.staffRatings.correct('two');assert.equal(a.modals.length,0);
  a.ctx.staffRatings.correct('one');const denied=a.submit('correct',correctionValues,'a','one','2026-11','obsolete');
  assert.match(denied.textContent,/ჩანაწერი შეიცვალა/);assert.equal(a.writes.length,0);
  a.submit('correct',correctionValues,'b','one');assert.equal(a.writes.length,0);
  a.manage('admin','mine');a.ctx.staffRatings.correct('mine');a.submit('correct',correctionValues,'admin','mine');await nextTick();
  assert.equal(a.writes[0].record.after.status,0);assert.equal(a.writes[0].record.after.history.at(-1).from,2);
  a.session.workspace='personal';a.session.emp=a.staff[1];a.submit('correct',correctionValues,'a','one');assert.equal(a.writes.length,1);
  a.session.workspace='admin';a.session.viewAs=true;a.submit('individual',{note:'test'},'a');assert.equal(a.writes.length,1);
  a.session.viewAs=false;a.session.readOnly=true;a.ctx.staffRatings.correct('one');a.submit('correct',correctionValues,'a','one');assert.equal(a.writes.length,1);
});
test('an individually effective rule changes one employee’s automatically recorded points only, including for identical positions and dates',async()=>{
  const a=app();
  a.collections.shifts=['a','b'].map(employeeId=>({employeeId,date:'2026-11-03',scheduleId:'shift'}));
  a.collections.attendance=['a','b'].map(employeeId=>({employeeId,date:'2026-11-03',in:'2026-11-03T09:11:00'}));
  a.select('a');a.click('direction','0');
  assert.ok(a.view().includes('>−2 ქულა</span>'));
  a.manage('a');a.ctx.staffRatings.individual('0');
  const rules={'custom-0':'on','cap-0-0':'0','cap-0-1':'10','cap-0-2':'20','cap-0-3':'30','penalty-0-0':'0','penalty-0-1':'-1','penalty-0-2':'-3','penalty-0-3':'-4','over-0':'-6','missing-0':'-10',note:'ინდივიდუალური შეთანხმება'};
  a.submit('individual',rules);await nextTick();
  assert.equal(a.writes[0].record.after.employeeId,'a');assert.equal(a.writes[0].record.after.scope,'employee');
  assert.equal(a.writes[0].record.after.position,undefined);assert.equal(a.writes[0].record.after.weights,null);
  a.select('a');a.click('direction','0');assert.ok(a.view().includes('>−3 ქულა</span>'));
  a.select('b');a.click('direction','0');assert.ok(a.view().includes('>−2 ქულა</span>'));
  a.manage('a');a.ctx.staffRatings.individual('0');
  const err=a.submit('individual',{...rules,'cap-0-2':'3'});assert.match(err.textContent,/წინაზე მეტი/);assert.equal(a.writes.length,1);
  a.ctx.staffRatings.filter('month','2026-10');a.ctx.staffRatings.individual('0');assert.ok(!a.modals.at(-1).includes('ინდივიდუალური შეთანხმება'));
  a.ctx.staffRatings.filter('month','2026-12');a.ctx.staffRatings.individual('0');assert.ok(a.modals.at(-1).includes('ინდივიდუალური შეთანხმება'));
  a.submit('individual',{note:'საერთო წესზე დაბრუნება'},'a','','2026-12');await nextTick();assert.equal(a.writes.length,2);
  assert.deepEqual(Object.keys(a.writes[1].record.after.policies),[]);
  a.ctx.staffRatings.filter('month','2026-11');a.select('a');a.click('direction','0');assert.ok(a.view().includes('>−3 ქულა</span>'));
});
test('personal maximums are opt-in, sum to 100 and never edit the position-wide rule',async()=>{
  const a=app();a.collections.ratingCases=[a.row('a1',0,2,-8),a.row('b1',0,2,-8,'b')];
  a.manage('a');a.ctx.staffRatings.individual('0');const values={ownWeights:'on',note:'ინდივიდუალური განაწილება'};
  [20,15,20,10,10,25].forEach((w,i)=>values['weight-'+i]=String(w));
  const invalid=a.submit('individual',{...values,'weight-0':'0'});assert.match(invalid.textContent,/ჯამი/);assert.equal(a.writes.length,0);
  a.submit('individual',values);await nextTick();assert.ok(a.select('a').includes('60 / 100'));assert.ok(a.select('b').includes('73 / 100'));
  a.manage('a');a.ctx.staffRatings.rules();assert.ok(a.modals.at(-1).includes('name="weight0" type="number" required min="0" max="100" value="30"'));
});
test('overnight, duration, missing clock and range inputs preserve the source representation and support zero points',()=>{
  const ctx=context(),ed=ctx.AssessmentEdits,ui=ctx.AssessmentView,m=ui.exampleModel('low');
  const values=x=>({get:key=>x[key]??null});
  const c={title:'ცვლა დროულად დაიწყო',plan:'დაწყება 23:55',fact:'დაწყება 23:55',points:-1,time:'23:55'};
  let log=ed.correction(c,values({plan:'23:55',fact:'00:10',dayOffset:'1',points:'-2',note:'ღამის ცვლა'}),'attendance');
  assert.equal(log.after.title,'ცვლა 15 წუთით გვიან დაიწყო');assert.equal(log.after.time,'00:10');
  const response=m.cases.find(x=>x.id==='3-8-1124');
  log=ed.correction(response,values({plan:'10',fact:'8',points:'0',note:'საუბრის ჩანაწერი'}),'response');
  assert.equal(log.after.fact,'პასუხი 8 წუთში');assert.equal(log.after.points,0);
  const range=m.cases.find(x=>x.id==='0-10-1800');
  log=ed.correction(range,values({planStart:'09:00',planEnd:'18:00',factStart:'09:00',factEnd:'17:50',points:'-2',note:'journal'}),'coverage');
  assert.equal(log.after.fact,'09:00–17:50');
  const missing=m.cases.find(x=>x.status==='pending'&&x.group==='1');
  log=ed.correction(missing,values({plan:'16:30',fact:'16:39',dayOffset:'0',points:'-1',note:'ტაბელი'}),'attendance');
  assert.equal(log.after.fact,'დაწყება 16:39');assert.equal(missing.status,'pending');
  for(const bad of ['', 'not a number','-101','6'])assert.throws(()=>ed.correction(c,values({plan:'23:55',fact:'23:56',points:bad,note:'check'}),'attendance'));
});

function commonForm(weights=[20,15,20,10,10,25],penalty=-2) {
  const values={'over-0':'-6','missing-0':'-10',note:'საერთო წესის შემოწმება'};
  weights.forEach((n,i)=>values['weight-'+i]=String(n));
  [0,5,15,30].forEach((n,i)=>values['cap-0-'+i]=String(n));
  [0,-1,penalty,-4].forEach((n,i)=>values['penalty-0-'+i]=String(n));
  return values;
}
test('team is the landing screen; opening a member shows their six scales and only their selected-month statistics',()=>{
  const a=app(); a.collections.ratingRules=[];
  a.collections.ratingCases=[a.row('one',5,2,-5),a.row('for-other-person',0,2,-20,'b')];
  a.collections.attendance=['2026-11-01','2026-11-01','2026-11-02','2026-10-30'].map(date=>({employeeId:'a',date,in:date+'T09:00:00+04:00'}));
  a.ctx.staffRatings.open();const roster=a.view();
  assert.equal((roster.match(/class="as-team-card/g)||[]).length,3);
  assert.match(roster,/Employee a, 80 \/ 100/);assert.match(roster,/Employee b, 0 \/ 100/);assert.match(roster,/Employee admin, ქულის გარეშე/);
  a.ctx.staffRatings.filter('unit','U1');
  const detail=a.select('a');assert.equal((detail.match(/class="as-group-item"/g)||[]).length,6);
  assert.match(detail,/20 \/ 25/);assert.doesNotMatch(detail,/as-stat-count/);
  assert.ok(!detail.includes('for-other-person'));a.click('direction','5');assert.ok(a.view().includes('one'));
  a.ctx.staffRatings.tab('list');assert.ok(!a.view().includes('Employee b'));
  a.session.workspace='personal';a.session.emp=a.staff[1];a.ctx.staffRatings.open();
  assert.ok(a.view().includes('Employee a')&&!a.view().includes('Employee b')&&!a.view().includes('შეფასების სისტემის შეცვლა'));
});
test('one organization rule replaces position and personal policies for every branch from its month and preserves evidence',async()=>{
  const a=app();
  a.collections.ratingRules.push({id:'old-own',scope:'employee',employeeId:'a',month:'2026-10',weights:[40,10,20,10,10,10]});
  const auto=who=>({...a.row('shift:'+who+':2026-11-03:day',0,2,-2,who),plan:'დაწყება 09:00',fact:'დაწყება 09:11'});
  a.collections.ratingCases=[auto('a'),auto('b'),a.row('personal',0,2,-2,'a'),a.row('pending',0,0,-25,'b'),a.row('old',0,2,-8,'a','2026-10-22')];
  const original=JSON.stringify(a.collections.ratingCases);
  a.ctx.staffRatings.open();a.view();a.ctx.staffRatings.filter('unit','U1');a.manage();a.ctx.staffRatings.company();
  const invalid=a.submit('company',commonForm([21,15,20,10,10,25]),'');assert.match(invalid.textContent,/ჯამი/);
  const wrongTime=a.submit('company',{...commonForm(),'cap-0-2':'1'},'');assert.match(wrongTime.textContent,/წინაზე მეტი/);
  a.submit('company',commonForm(undefined,-3),'');await nextTick();
  assert.equal(a.writes.length,1);assert.equal(a.writes[0].record.after.scope,'company');assert.equal(a.collections.ratingRules.length,2);assert.equal(a.ctx.HRAssessmentLedger.rows(a.collections,'ratingRules').length,3);
  assert.ok(a.select('a').includes('75 / 100'));assert.ok(a.select('b').includes('85 / 100'));
  assert.equal(JSON.stringify(a.collections.ratingCases),original);
  a.manage();a.ctx.staffRatings.company();a.submit('company',commonForm(undefined,-4),'');await nextTick();
  assert.equal(a.writes[1].record.after.history.length,1);assert.ok(a.select('b').includes('80 / 100'));
  assert.ok(!a.view().includes('data-as-action="individual"'));assert.ok(!a.view().includes('შემთხვევის კორექტირება'));
  a.ctx.staffRatings.filter('month','2026-10');assert.ok(a.select('a').includes('80 / 100'));
  a.ctx.staffRatings.filter('month','2026-12');assert.ok(a.select('a').includes('საერთო შეფასება, ქულის გარეშე'));
});
test('manually corrected attendance points are retained under shared revisions; stale, manager and read-only edits are rejected',async()=>{
  const a=app();a.collections.ratingRules=[];
  const id='shift:a:2026-11-03:s';
  a.collections.ratingCases=[{...timedRow(a,id,'a',-8),history:[{kind:'correction',note:'verified',at:'2026-11-04'}]}];
  a.manage();a.ctx.staffRatings.company();a.submit('company',commonForm(undefined,-12),'');await nextTick();
  assert.ok(a.select('a').includes('60 / 100'));
  a.manage();a.ctx.staffRatings.company();const stale=a.submit('company',commonForm(),'','','2026-11','old');
  assert.match(stale.textContent,/წესი შეიცვალა/);
  a.session.emp=a.staff[1];a.ctx.staffRatings.open();assert.ok(!a.view().includes('შეფასების სისტემის შეცვლა'));
  a.submit('company',commonForm(),'');a.session.emp=a.staff[0];a.session.readOnly=true;
  a.submit('company',commonForm(),'');assert.equal(a.writes.length,1);
});
test('a punch without a shift reference cannot be charged twice on a two-shift day',()=>{
  const a=app();
  a.collections.shifts=['early','late'].map(scheduleId=>({id:'shift-'+scheduleId,employeeId:'a',date:'2026-11-03',scheduleId}));
  a.collections.attendance=[{employeeId:'a',date:'2026-11-03',in:'2026-11-03T09:11:00+04:00'}];
  a.select('a');a.click('direction','0');
  assert.doesNotMatch(a.view(),/რამდენიმე ცვლაა|გამოცხადების ჩანაწერი აკლია/);assert.match(a.manage('a'),/გამოცხადების ჩანაწერი აკლია/);a.select('a');a.click('direction','0');assert.doesNotMatch(a.view(),/გადაცილება · 11|დაგვიანება · 11 წუთი/);
  a.collections.attendance[0].shiftId='shift-early';
  const html=a.view();assert.equal((html.match(/დაგვიანება · 11 წუთი/g)||[]).length,1);assert.match(html,/სულ 11 წუთი/);
});
test('returning to the roster restores the selected card and the scroll container on phones and desktop',()=>{
  const a=app(),main={scrollTop:32},body={scrollTop:480},d=a.ctx.document;
  let focused=false;
  const card={dataset:{staffValue:'a'},focus:()=>{focused=true}};
  d.body=body;d.querySelector=s=>s==='.main'?main:s==='.as-team-grid'?{querySelectorAll:()=>[card]}:null;
  a.ctx.scrollY=15;a.ctx.scrollTo=(_,y)=>{a.ctx.scrollY=y};
  a.view();a.select('a');body.scrollTop=0;main.scrollTop=0;a.ctx.scrollY=0;
  a.ctx.staffRatings.tab('list');assert.equal(body.scrollTop,480);assert.equal(main.scrollTop,32);assert.equal(a.ctx.scrollY,15);assert.ok(focused);
});
test('only observed facts appear in the profile and the roster totals, including when no confirmed score exists',()=>{
  const a=app();
  a.collections.ratingCases=[a.row('dated-future',0,2,-3,'a','2026-11-29'),a.row('sample-rating-should-stay-in-demo',0,2,-13),{...a.row('flagged-demo',0,2,-10),simulation:true},a.row('actual-observation',2,0,-2)];
  a.collections.shifts=[{id:'missing',scheduleId:'s',employeeId:'a',date:'2026-11-04'}];
  const overview=a.select('a');assert.doesNotMatch(overview,/actual-observation|as-case-toggle/);a.click('records','score');const history=a.view();
  assert.match(history,/actual-observation/);assert.match(history,/მომხდარი ფაქტების ისტორია/);assert.match(overview,/ქულის გარეშე/);
  assert.doesNotMatch(history,/dated-future|sample-rating-should-stay-in-demo|flagged-demo|გამოცხადების ჩანაწერი აკლია/);
  a.manage('a','shift:a:2026-11-04:s');a.ctx.staffRatings.review('shift:a:2026-11-04:s');
  const problem=a.submit('review',{decision:'2',note:'no witness'},'a','shift:a:2026-11-04:s');
  assert.match(problem.textContent,/ფაქტობრივი მონაცემი/);assert.deepEqual(a.writes,[]);
});

test('every roster member has a distinct, stable read-only demo history for each month',()=>{
  const a=app(),profiles=new Set();
  a.collections.ratingCases=[a.row('actual-only',0,2,-5)];
  a.ctx.staffRatings.open('demo');
  for(const employee of a.staff){
    const overview=a.select(employee.id);
    assert.match(overview,/გადახედვა · სასწავლო ჩანაწერები/);
    assert.doesNotMatch(overview,/as-case-toggle/);
    for(const [filter,n] of [['all',8],['confirmed',6],['pending',1],['rejected',1]]){
      a.click('records',filter);const history=a.view();
      assert.equal((history.match(/class="as-case-toggle"/g)||[]).length,n);
      assert.doesNotMatch(history,/actual-only|as-audit/);
      assert.ok(history.includes('simulation:'+employee.id+':2026-11:'));
      if(filter==='all')profiles.add(Array.from(history.matchAll(/<strong>([^<]+)/g),m=>m[1]).join(''));
      a.click('details');
    }
    for(let i=0;i<6;i++){
      a.click('direction',String(i));assert.match(a.view(),/as-case-toggle/);a.click('details');
    }
  }
  assert.equal(profiles.size,a.staff.length);
  a.ctx.staffRatings.filter('month','2026-10');a.click('records','all');
  assert.match(a.view(),/simulation:b:2026-10:/);
  a.ctx.staffRatings.open('real');a.ctx.staffRatings.filter('month','2026-11');a.select('a');a.click('records','all');
  assert.match(a.view(),/actual-only/);assert.doesNotMatch(a.view(),/simulation:a:/);assert.deepEqual(a.writes,[]);
});

test('shared action restricts employee facts to the selected days and hours and retains the recorded points',async()=>{
  const a=app();a.manage();a.ctx.staffRatings.action();
  const rule={name:'დროული გადაბარება',group:'4',day1:'on',start:'09:00',end:'11:00',sign:'plus',amount:'3',note:'წესის დამატება'};
  a.submit('action',rule,'');await nextTick();
  assert.equal(a.writes.length,1);
  const saved=a.writes[0].record.after;
  a.manage('a');a.ctx.staffRatings.create(saved.key);
  const fact={date:'2026-11-16',time:'10:00',reason:rule.name,evidence:'ცვლის ჟურნალი'};
  a.submit('create',{...fact,time:'12:00'},'a',saved.key);
  a.submit('create',{...fact,date:'2026-11-17'},'a',saved.key);
  assert.equal(a.writes.length,1);
  a.submit('create',fact,'a',saved.key);await nextTick();
  assert.equal(a.writes.length,2);
  const recorded=a.writes[1].record.after;
  assert.equal(recorded.points,3);assert.equal(recorded.status,2);assert.equal(recorded.group,4);
  a.ctx.staffRatings.action(saved.key);a.submit('action',{...rule,sign:'minus',amount:'2'},'',saved.key);await nextTick();
  assert.equal(a.writes.length,3);
  assert.equal(a.current('ratingCases',recorded.id).points,3);
  assert.equal(a.ctx.HRAssessmentLedger.actionRules(a.collections,'2026-10').length,0);
});

test('work-time drilldown uses recorded intervals, merges overlaps, and keeps extra, scheduled and excused entries distinct',()=>{
  const a=app(),day='2026-11-03',next='2026-11-04';
  a.ctx.byId=(table,id)=>table==='schedules'?{name:'ღამის ცვლა',start:'21:00',end:'05:00',hours:7}:null;
  a.collections.shifts=[{id:'night',employeeId:'a',date:day,scheduleId:'s'},{id:'auto-only',employeeId:'a',date:next,scheduleId:'s'}];
  const att=(id,date,start,end,rest={})=>({id,employeeId:'a',date,in:start,out:end,...rest});
  a.collections.attendance=[
    att('worked-night',day,day+'T21:05:40',next+'T05:05:40',{shiftId:'night',breaks:[
      {from:day+'T23:45',to:next+'T00:15'},{from:next+'T00:05',to:next+'T00:35'}]}),
    att('duplicate-time',day,day+'T22:00',day+'T23:00',{kind:'extra'}),
    att('generated',next,next+'T21:00','2026-11-05T05:00',{auto:'schedule'}),
    att('non-shift',next,next+'T19:30',next+'T20:00',{kind:'extra'}),
    att('open-only','2026-11-05','2026-11-05T22:00',null),
    att('auto-closed','2026-11-06','2026-11-06T08:00','2026-11-06T18:00',{autoOut:true}),
    att('private-foreign',day,day+'T08:00',day+'T10:00',{employeeId:'b'})];
  a.collections.violations=[{employeeId:'a',date:day,kind:'late',reviewStatus:'reviewed',excused:true}];
  assert.doesNotMatch(a.select('a'),/სამუშაო სტატისტიკა/);
  a.click('work','attendance');
  let html=a.view();
  assert.match(html,/აღრიცხული სამუშაო დრო<\/span><b>7 სთ 40 წთ/);
  assert.match(html,/დაგვიანება<\/span><b>1 ცვლა · 5 წთ/);assert.match(html,/შესვლა მოსაძიებელია<\/span><b>1</);
  assert.match(html,/ავტომატური ჩანაწერი<\/span><b>2</);
  assert.match(html,/აღრიცხული შესვენება<\/dt><dd>50 წთ/);
  a.click('work-filter','completed');html=a.view();
  assert.match(html,/worked-night/);assert.match(html,/non-shift/);assert.doesNotMatch(html,/private-foreign|auto-closed|open-only|generated/);
  a.click('details');a.click('direction','0');html=a.view();
  assert.match(html,/დაგვიანება · 5 წუთი/);assert.match(html,/საპატიოა/);assert.doesNotMatch(html,/დადასტურების შემთხვევაში · −|გამოცხადების ჩანაწერი აკლია/);
  assert.deepEqual(a.writes,[]);
});

test('only addressed requests contribute to response times; store chat counts authored conversations with no personal deadline',()=>{
  const a=app(),day='2026-11-02T',sent=day+'10:00',add=(h)=>day+h;
  a.collections.swaps=[
    {id:'incoming',toId:'a',fromId:'b',createdAt:sent,mateAnswer:'yes',mateAnsweredAt:add('10:10'),decidedBy:'auto',decidedAt:add('11:10'),deadline:add('11:10'),status:'approved'},
    {id:'outgoing',toId:'b',fromId:'a',createdAt:sent,mateAnswer:'yes',mateAnsweredAt:add('13:00'),status:'approved'},
    {id:'other-unit-only',toId:'b',fromId:'admin',createdAt:sent,status:'awaiting_mate'}];
  a.collections.callins=[{id:'pending-call',employeeId:'a',createdAt:sent,at:add('12:00'),status:'sent'}];
  a.collections.applications=[{id:'cover',employeeId:'b',type:'paid',from:'2026-11-03',createdAt:sent,status:'pending',coverage:{required:['a'],answers:{a:{ok:false,at:add('10:30')}}}}];
  a.collections.chatmsg=[{byEmp:'a',side:'recipient',convId:'c1',chatId:'c',at:sent,text:'confidential-body'},{byEmp:'a',side:'recipient',convId:'c1',chatId:'c',at:add('10:30')},{byEmp:'b',side:'recipient',convId:'c2',chatId:'c',at:sent}];
  a.ctx.byId=(table,id)=>table==='chatconv'?{id,chatId:'c'}:null;
  a.select('a');a.click('work','coordination');let html=a.view();
  assert.match(html,/მიღებული მოთხოვნა<\/span><b>3</);assert.match(html,/თანამშრომელმა უპასუხა<\/span><b>2</);
  assert.match(html,/პასუხის საშუალო დრო<\/span><b>20 წთ/);assert.match(html,/საუბარი პასუხით<\/span><b>1</);
  assert.doesNotMatch(html,/other-unit-only|confidential-body/);
  a.click('work-filter','average');html=a.view();assert.match(html,/incoming/);assert.match(html,/cover/);assert.doesNotMatch(html,/outgoing|pending-call/);
  a.click('details');a.click('direction','1');assert.doesNotMatch(a.view(),/10 წუთში უპასუხა|11–30 წუთი დასჭირდა/);
  a.click('details');a.ctx.staffRatings.open('demo');assert.doesNotMatch(a.select('a'),/სამუშაო სტატისტიკა|pending-call/);
});

test('period and privacy boundaries of leave, acknowledgements, meetings and tests; metric buttons retain their sources',()=>{
  const a=app();
  a.collections.applications=[
    {id:'cross-month',employeeId:'a',type:'paid',from:'2026-10-29',to:'2026-11-03',status:'approved'},
    {id:'overlap',employeeId:'a',type:'sick',from:'2026-11-02',to:'2026-11-04',status:'approved'},
    {id:'pending-app',employeeId:'a',type:'unpaid',from:'2026-11-09',status:'pending'},
    {id:'single-shift-extra',employeeId:'a',type:'overtime',from:'2026-11-03',status:'approved',hours:2},
    {id:'invalid-period',employeeId:'a',type:'sick',from:'2026-11-31',status:'approved'}];
  a.collections.acks=[{id:'nov-local',employeeId:'a',docId:'d',at:'2026-10-31T21:00:00Z'}];
  a.collections.testruns=[
    {id:'completed-test',employeeId:'a',testId:'t',status:'done',startedAt:'2026-10-31T20:00',endedAt:'2026-11-01T00:10',pct:75,passed:true,answers:{private:'secret-answers'}},
    {id:'saved-window',employeeId:'a',testId:'t',status:'in_progress',startedAt:'2026-11-03T18:20'},
    {id:'timed-attempt',employeeId:'a',testId:'timed',status:'in_progress',startedAt:'2026-11-03T18:20'},
    {id:'no-source-deadline',employeeId:'a',testId:'untimed',status:'in_progress',startedAt:'2026-11-03T18:20'},
    {id:'simulation-run',simulation:true,employeeId:'a',testId:'t',status:'done',endedAt:'2026-11-03T18:20',passed:true}];
  a.collections.trainings=[{id:'staff-meeting',empId:'a',date:'2026-11-03',title:'გუნდური შეხვედრა',status:'done'},{id:'wrong-person',empId:'b',date:'2026-11-03',title:'sensitive-foreign-topic',status:'done'}];
  a.collections.surveyresponses=[{employeeId:'a',at:'2026-11-03',answer:'anonymous-content'}];
  const tests={t:{title:'შიდა ტესტი',endAt:'2026-11-03T19:00'},timed:{title:'ტესტი',durationMin:15},untimed:{title:'ტესტი'}};
  a.ctx.byId=(table,id)=>table==='tests'?tests[id]:table==='documents'?{title:'<წესი>'}:null;
  a.select('a');a.click('work','requests');let html=a.view();assert.match(html,/შვებულება და ბიულეტენი<\/span><b>4 კალ. დღე/);
  a.click('work-filter','dayoff');html=a.view();assert.match(html,/cross-month/);assert.doesNotMatch(html,/pending-app|single-shift-extra|invalid-period/);
  a.click('details');a.click('work','learning');html=a.view();
  assert.match(html,/&lt;წესი&gt;/);assert.match(html,/2026-11-03 · 19:00/);assert.match(html,/წარმატებული მცდელობა<\/span><b>1</);
  assert.doesNotMatch(html,/secret-answers|anonymous-content|sensitive-foreign-topic|simulation-run/);
  assert.match(html,/მიმდინარე მცდელობა<\/span><b>1</);
  a.click('work-filter','expired');html=a.view();assert.match(html,/saved-window/);assert.match(html,/timed-attempt/);assert.doesNotMatch(html,/no-source-deadline|completed-test/);
  a.click('work-filter','held');assert.match(a.view(),/staff-meeting/);assert.doesNotMatch(a.view(),/completed-test/);
  a.ctx.staffRatings.filter('month','2026-10');assert.doesNotMatch(a.view(),/staff-meeting|completed-test|nov-local/);
});

test('object coverage joins only authorized units, unions overlapping shifts, and separates missing schedules from partial coverage',()=>{
  const a=app();const src={shifts:[],applications:[]};
  const schedules={morning:{start:'09:00',end:'11:00'},noon:{start:'10:00',end:'12:00'},night:{start:'23:00',end:'10:00'}};
  const shift=(id,date,unitId,scheduleId,employeeId='a')=>({id,date,unitId,scheduleId,employeeId});
  src.shifts=[shift('1','2026-11-03','U1','morning'),shift('2','2026-11-03','U1','noon','b'),shift('3','2026-11-05','U2','noon'),shift('4','2026-10-31','U1','night'),shift('5','2026-11-06','U1','noon')];
  src.applications=[{type:'sick',employeeId:'a',from:'2026-11-06',status:'approved'}];
  const plan=a.ctx.AssessmentHR.branchPlans(src,'2026-11',(_,id)=>schedules[id],'09:00','12:00',new Set(['U1']));
  assert.equal(plan.has('U2'),false);
  const days=plan.get('U1');assert.equal(days[0].minutes,60);assert.equal(days[1].known,false);assert.equal(days[2].full,true);
  assert.equal(days[4].known,false);assert.equal(days[5].known,true);assert.equal(days[5].minutes,0);assert.equal(days[5].full,false);assert.equal(days.length,30);
});

test('employee appeal control targets the expanded real fact, preserves pending scores and applies the decision',()=>{
  const a=app();a.collections.ratingCases=[a.row('penalty',0,2,-8),a.row('normal',0,2,0)];
  a.session.workspace='personal';a.session.emp=a.staff[1];a.select('a');a.click('direction','0');a.click('case','penalty');
  if(!a.view().includes('data-fact-appeal="penalty"'))a.click('case','penalty');
  assert.match(a.view(),/data-fact-appeal="penalty"/);assert.doesNotMatch(a.view(),/appeal-accept|name="decision"/);
  const key=a.ctx.HRAssessmentLedger.appealKey('a','penalty');
  const r={kind:'request',id:key,employeeId:'a',caseId:'penalty',note:'განმარტება'};
  a.collections.ratingAppeals=[r];
  assert.match(a.view(),/საჩივარი მენეჯერის განხილვაშია/);assert.match(a.view(),/−8 ქულა/);
  a.collections.ratingAppeals.push({...r,id:key+':decision',kind:'accept'});
  assert.match(a.view(),/საჩივარი დაკმაყოფილდა/);
  a.click('details');assert.match(a.view(),/100 \/ 100/);
  a.collections.ratingAppeals[1].kind='deny';assert.doesNotMatch(a.view(),/100 \/ 100/);
});

test('personal November history includes actionable practice records and filters actual appeals',()=>{
  const a=app();a.collections.settings=[{id:'main'}];
  a.session.workspace='personal';a.session.emp=a.staff[1];a.ctx.staffRatings.open('demo');a.select('a');
  assert.match(a.view(),/ფაქტის არჩევა გასაჩივრებისთვის/);
  assert.doesNotMatch(a.view(),/ფაქტობრივ მონაცემებზე დაბრუნება/);
  a.click('records','all');
  const id='simulation:a:2026-11:0';
  a.click('case',id);
  if(!a.view().includes('data-fact-appeal="'+id+'"'))a.click('case',id);
  assert.ok(a.view().includes('data-fact-appeal="'+id+'"'));
  const key=a.ctx.HRAssessmentLedger.appealKey('a',id);
  a.collections.ratingAppeals=[{kind:'request',id:key,employeeId:'a',caseId:id,note:'პირადი განმარტება'}];
  a.click('records','appeal');assert.match(a.view(),/1 ჩანაწერი/);
  assert.match(a.view(),/პირადი განმარტება/);
});

test('separate admin inbox groups unresolved appeals by person, resolves inline, and includes both date boundaries',async()=>{
  const a=app(),journal=a.collections.ratingAppeals;
  for(const [employeeId,caseId,date] of [['a','c1','2026-10-20'],['a','c2','2026-11-18'],['b','c3','2026-11-14'],['b','old','2026-10-19']]){
    journal.push({employeeId,caseId,id:a.ctx.HRAssessmentLedger.appealKey(employeeId,caseId),kind:'request',date,title:caseId,note:'კომენტარი '+caseId});
  }
  a.select('a');assert.doesNotMatch(a.view(),/as-appeals-inbox|ფაქტები და საჩივრები<\/h2>/);
  a.ctx.staffRatings.tab('list');assert.doesNotMatch(a.view(),/as-appeals-inbox/);
  a.ctx.staffRatings.tab('appeals');
  let html=a.view();
  assert.match(html,/3 განსახილველი საჩივარი · 2 თანამშრომელი/);
  assert.match(html,/პერიოდის გარეთ განსახილველია · 1/);
  assert.match(html,/კომენტარი c1/);
  const click=(staffAction,staffValue)=>a.listeners.click({target:{closest:q=>q.includes('button[data-staff-action]')?{dataset:{staffAction,staffValue}}:null}});
  await click('appeal-accept',journal[0].id);html=a.view();
  assert.match(html,/2 განსახილველი საჩივარი · 2 თანამშრომელი/);
  click('appeal-mode');html=a.view();assert.match(html,/1 განხილული საჩივარი · 1 თანამშრომელი/);
  click('appeal-all');html=a.view();assert.match(html,/კომენტარი old/);
  a.listeners.submit({preventDefault(){},target:{dataset:{},hasAttribute:k=>k==='data-register-period',values:{from:'2026-10-19',to:'2026-10-19'}}});html=a.view();
  assert.match(html,/1 განსახილველი საჩივარი · 1 თანამშრომელი/);
});

test('two sample appeals have actionable facts and decisions persist independently',()=>{
  const a=app();a.collections.settings=[{id:'main',directorId:'admin'}];
  a.staff.forEach(e=>e.status='active');
  const ledger=a.ctx.HRAssessmentLedger, appeals=ledger.appealJournal(a.collections,undefined,true);
  assert.equal(ledger.appealJournal(a.collections).length,0);
  assert.equal(appeals.length,2);
  for(const [i,r] of appeals.entries()){
    const decision={...r,kind:i?'accept':'deny',actor:'admin',id:r.id+':decision',trainingRequest:true};
    assert.equal(ledger.validAppeal(a.collections,decision,'admin',true,true),true);
    a.collections.ratingAppeals.push(decision);
    assert.equal(ledger.validAppeal(a.collections,decision,'admin',true,true),false);
    assert.ok(a.ctx.AssessmentSimulation.trainingRows(r.employeeId,'U1',r.month).every(f=>f.automaticallyRecorded&&f.status===2));
  }
  assert.equal(ledger.appealJournal(a.collections,undefined,true).length,4);
  assert.ok(ledger.appealJournal(a.collections,'a',true).every(r=>r.employeeId==='a'));
  assert.equal(ledger.appealJournal(a.collections).length,0);
});

test('a prior decision on a generated example keeps its request and employee scope after a roster change',()=>{
  const a=app(),ledger=a.ctx.HRAssessmentLedger;
  a.collections.settings=[{id:'main',directorId:'admin'}];
  a.staff.forEach(e=>e.status='active');
  const old=ledger.appealJournal(a.collections,'a',true).find(r=>r.kind==='request');
  const decision={id:old.id+':decision',kind:'accept',caseId:old.caseId,employeeId:'a',actor:'admin',
    date:old.date,at:'2026-11-03T20:00:00Z',title:old.title,trainingRequest:true};
  a.collections.ratingAppeals.push(decision);
  a.staff[1].status='decret';
  const saved=JSON.stringify(a.collections.ratingAppeals);
  const history=ledger.appealJournal(a.collections,'a',true);
  assert.deepEqual(history.find(r=>r.kind==='request'),old);
  assert.deepEqual(history.find(r=>r.kind==='accept'),decision);
  assert.equal(ledger.appealJournal(a.collections,'a').length,0);
  assert.equal(ledger.appealJournal(a.collections,'b',true).some(r=>r.employeeId==='a'),false);
  assert.equal(JSON.stringify(a.collections.ratingAppeals),saved);
});
test('persisted practice evidence overrides the matching generated example exactly once',()=>{
  const a=app(),ledger=a.ctx.HRAssessmentLedger;
  a.collections.settings=[{id:'main'}];
  const sample=ledger.practiceRows(a.collections,a.staff[1],'2026-11')[0];
  const evidence={...sample,reason:'შენახული სასწავლო ფაქტი',points:-2};
  const merged=ledger.practiceRows(a.collections,a.staff[1],'2026-11',undefined,[evidence]);
  assert.equal(merged.filter(r=>r.id===sample.id).length,1);
  assert.equal(merged.find(r=>r.id===sample.id).reason,evidence.reason);
  assert.equal(ledger.filingDay({at:'invalid'}),'');
});

test('working home and directory scores and appeal counts do not fall back to practice',()=>{
  const a=app();
  a.staff.forEach(e=>e.status='active');
  a.collections.settings=[{id:'main',directorId:'admin',demoWorkspace:false}];
  a.ctx.HROwner={};
  a.ctx.staffRatings.open('real');
  const list=a.view();
  assert.match(list,/as-appeal-tile[^]*?<b>0<\/b>/);
  assert.doesNotMatch(list,/as-team-(?:low|mid|good)/);
  a.select('a');a.click('records','all');assert.doesNotMatch(a.view(),/simulation:|class="as-case-toggle"/);
  a.ctx.staffRatings.open('demo');
  assert.match(a.view(),/as-appeal-tile[^]*?<b>2<\/b>/);
  assert.match(a.ctx.staffRatings.homeTile(),/განსახილველი განცხადებები <b>2<\/b>/);
  a.collections.ratingCases=[a.row('work-only',0,2,-8)];
  a.ctx.staffRatings.open('real');assert.match(a.select('a'),/73 \/ 100/);
  a.click('records','all');assert.match(a.view(),/work-only/);assert.doesNotMatch(a.view(),/simulation:/);
});

test('appeals match their Tbilisi filing day, including an old fact and a later decision',async()=>{
  const a=app(),ledger=a.ctx.HRAssessmentLedger;
  const request=(caseId,date,at)=>({kind:'request',id:ledger.appealKey('a',caseId),employeeId:'a',caseId,title:caseId,note:'განმარტება '+caseId,date,at});
  const old=request('old-fact','2026-10-09','2026-10-31T20:05:00Z');
  const earlier=request('oct-filing','2026-10-02','2026-10-31T19:59:59Z');
  const later=request('dec-filing','2026-11-01','2026-11-30T20:00:00Z');
  a.collections.ratingAppeals.push(old,earlier,later);
  assert.equal(ledger.filingDay(old),'2026-11-01');
  assert.equal(ledger.filingDay({...old,at:'unreadable'}),'2026-10-09');
  assert.match(a.ctx.staffRatings.homeTile(),/განსახილველი განცხადებები <b>1<\/b>/);
  a.ctx.staffRatings.tab('appeals');
  assert.match(a.view(),/old-fact/);assert.doesNotMatch(a.view(),/dec-filing/);
  a.listeners.submit({preventDefault(){},target:{dataset:{},hasAttribute:k=>k==='data-register-period',values:{from:'2026-11-01',to:'2026-11-01'}}});
  assert.match(a.view(),/old-fact/);assert.doesNotMatch(a.view(),/oct-filing|dec-filing/);
  const decision={...old,id:old.id+':decision',actor:'admin',kind:'accept',at:'2026-12-02T00:00:00+04:00'};
  a.collections.ratingAppeals.push(decision);
  assert.doesNotMatch(a.view(),/განმარტება old-fact/);
  assert.match(a.ctx.staffRatings.homeTile(),/განსახილველი განცხადებები <b>0<\/b>/);
  a.listeners.click({target:{closest:q=>q.includes('button[data-staff-action]')?{dataset:{staffAction:'appeal-mode'}}:null}});
  assert.match(a.view(),/old-fact/);assert.match(a.view(),/საჩივარი დაკმაყოფილდა/);
});

test('analytics shortcuts and branch-specific appeal summary use the selected month and unit',()=>{
  const a=app();a.ctx.staffRatings.open();
  const appeal=(who,id,date)=>({id:a.ctx.HRAssessmentLedger.appealKey(who,id),caseId:id,employeeId:who,kind:'request',date,title:id,note:id});
  a.collections.ratingAppeals.push(appeal('a','U1 fact','2026-11-02'),appeal('b','U2 fact','2026-11-02'),appeal('b','October','2026-10-29'));
  assert.match(a.view(),/class="as-shortcuts"><button class="as-appeal-tile".*?title="U1 fact · U2 fact".*?2 თანამშრომელი<\/small><\/span><b>2</);
  assert.match(a.ctx.staffRatings.homeTile(),/განსახილველი განცხადებები <b>2<\/b>/);
  assert.equal((a.view().match(/data-staff-action="appeals"/g)||[]).length,1);
  assert.doesNotMatch(a.view(),/data-staff-action="reports"|as-appeal-strip/);
  a.ctx.staffRatings.filter('unit','U2');
  assert.match(a.view(),/title="U2 fact".*?1 თანამშრომელი/);
  a.ctx.staffRatings.filter('month','2026-10');assert.match(a.view(),/title="October".*?1 თანამშრომელი/);
  a.session.mgUnit='U2';
  assert.match(a.ctx.staffRatings.homeTile(),/განსახილველი განცხადებები <b>1<\/b>/);
  const request=a.collections.ratingAppeals.at(-1);
  a.collections.ratingAppeals.push({...request,id:request.id+':decision',kind:'deny'});
  assert.match(a.ctx.staffRatings.homeTile(),/განსახილველი განცხადებები <b>0<\/b>/);
  a.ctx.staffRatings.tab('guide');assert.match(a.view(),/ქულების წესი/);
  a.ctx.staffRatings.tab('journal');assert.match(a.view(),/ცვლილებების ჟურნალი/);
});

test('directory shares the permitted branch selector with HR and search matches a fact within that branch',()=>{
  const a=app();a.ctx.staffRatings.open();
  a.ctx.manageUnits=()=>[{id:'U1',name:'ერთი'},{id:'U2',name:'ორი'}];
  a.ctx.setMgUnit=id=>{a.session.mgUnit=id};
  a.collections.ratingCases=[a.row('ღია შეკვეთა',2,2,-2),a.row('უნიკალური ფაქტი',2,2,-2,'b')];
  a.ctx.staffRatings.filter('unit','U1');a.ctx.staffRatings.filter('query','ღია შეკვეთა');
  assert.match(a.view(),/Employee a,/);assert.doesNotMatch(a.view(),/Employee b,/);
  a.ctx.staffRatings.filter('query','უნიკალური ფაქტი');assert.doesNotMatch(a.view(),/as-team-card as-/);
  a.ctx.staffRatings.filter('unit','U2');assert.match(a.view(),/Employee b,/);
  a.ctx.staffRatings.filter('unit','unauthorized');assert.equal(a.session.mgUnit,'U2');
});

test('rating navigation follows actual visits through the list, employee, direction and management',()=>{
  const a=app(),c=a.ctx,stack=[{state:null,url:new URL('https://hr.test/director')}];
  let i=0;
  c.location={pathname:'/director',search:'',hash:''};
  const jump=delta=>{
    const old=stack[i];i+=delta;const next=stack[i];
    c.location.hash=next.url.hash;
    a.listeners['window:popstate']({state:next.state});
    if(old.url.hash!==next.url.hash)a.listeners['window:hashchange']();
  };
  c.history={get state(){return stack[i].state},replaceState(state,_,url){stack[i]={state,url:new URL(url,stack[i].url)};c.location.hash=stack[i].url.hash},
    pushState(state,_,url){stack.splice(i+1,Infinity,{state,url:new URL(url,stack[i].url)});i++;c.location.hash=stack[i].url.hash},back(){jump(-1)},forward(){jump(1)}};
  c.scrollY=0;c.scrollTo=(_,y)=>{c.scrollY=y};a.session.view='home';
  c.staffRatings.open();assert.equal(c.location.hash,'#analytics-work');
  c.manageUnits=()=>[{id:'U1',name:'ერთი'},{id:'U2',name:'ორი'}];
  c.setMgUnit=id=>{a.session.mgUnit=id};
  a.view();c.staffRatings.filter('unit','U1');c.staffRatings.filter('query','Employee a');c.scrollY=450;
  a.select('a');a.click('direction','0');assert.match(a.view(),/მიმართულების შეფასება/);
  c.history.back();assert.match(a.view(),/as-employee-detail/);assert.doesNotMatch(a.view(),/as-group-score/);
  c.history.back();assert.match(a.view(),/as-directory-results/);assert.doesNotMatch(a.view(),/Employee b,/);assert.equal(c.scrollY,450);
  c.history.forward();assert.match(a.view(),/as-employee-detail/);
  c.history.forward();assert.match(a.view(),/as-group-score/);
  a.click('details');c.staffRatings.tab('list');
  c.staffRatings.tab('guide');assert.match(a.view(),/ქულების წესი/);
  c.staffRatings.tab('list');assert.doesNotMatch(a.view(),/Employee b,/);
  c.staffRatings.open('management');assert.equal(c.location.hash,'#analytics-changes');
  c.staffRatings.open('real');assert.equal(c.location.hash,'#analytics-work');assert.doesNotMatch(a.view(),/Employee b,/);
  c.go('home');assert.equal(c.location.hash,'');c.setMgUnit('U2');
  c.history.back();assert.equal(a.session.view,'staffRatings');assert.equal(a.session.mgUnit,'U1');
  c.history.back();assert.equal(a.session.view,'home');
  a.session.tab={work:'schedules'};c.go('notifications');c.scrollY=91;
  c.go('work');a.session.tab.work='calendar';c.scrollY=357;
  c.go('home');c.history.back();assert.equal(a.session.view,'work');
  assert.equal(a.session.tab.work,'calendar');assert.equal(c.scrollY,357);
  c.history.back();assert.equal(a.session.view,'notifications');assert.equal(c.scrollY,91);
  c.history.back();assert.equal(a.session.view,'home');
  c.go('notifications');a.session.workspace='personal';a.session.view='profile';
  c.canManage=()=>false;c.selectWorkspace=()=>assert.fail('management access has been revoked');
  c.history.back();assert.equal(a.session.workspace,'personal');assert.equal(a.session.view,'profile');
});

test('the clock leaves unchanged rating cards mounted, and typing filters the rendered employee projection',()=>{
  const a=app(),c=a.ctx,ledger=c.HRAssessmentLedger,read=ledger.rows;
  let ruleReads=0;ledger.rows=(data,table)=>{if(table==='ratingRules')ruleReads++;return read(data,table)};
  for(let i=0;i<100;i++)a.staff.push({id:'large-'+i,unitId:'U1',positionId:'p',name:'Team member '+i});
  a.collections.ratingCases.push(a.row('unique finding',0,2,-8,'large-92'));
  let changes=0,results={innerHTML:''};
  const root={set innerHTML(html){assert.match(html,/as-team-card/);changes++}};
  c.document.querySelector=selector=>selector==='#staff-rating-view'?root:null;
  const clickControl=key=>a.listeners.click({target:{closest:()=>({dataset:{staffAction:key}})}});
  clickControl('filters');
  const html=a.view();assert.equal((html.match(/data-staff-action="person"/g)||[]).length,103);
  ruleReads=0;c.staffRatings.refreshTime();assert.equal(changes,0);assert.equal(ruleReads,1);
  ruleReads=0;
  a.listeners.input({target:{value:'unique finding',dataset:{staffFilter:'query'},closest:()=>({querySelector:()=>results})}});
  assert.match(results.innerHTML,/Team member 92/);assert.equal((results.innerHTML.match(/data-staff-action="person"/g)||[]).length,1);
  assert.equal(ruleReads,0);
  a.collections.ratingCases.push(a.row('unique finding',0,2,-15,'large-14'));
  c.staffRatings.refreshTime();assert.equal(changes,1);
  c.staffRatings.refreshTime();assert.equal(changes,1);
});

test('opening the assigned rating on a fresh device uses ordinary labels and retains the existing scores',()=>{
  const a=app(),c=a.ctx;
  c.HROwner={};a.collections.settings=[{id:'main',demoWorkspace:false}];
  a.staff.forEach(e=>e.status='active');
  c.staffRatings.open();
  const directory=a.view();
  assert.match(directory,/<h1 tabindex="-1">რეიტინგი<\/h1>/);
  assert.match(directory,/as-team-card as-(low|mid|good)/);
  assert.doesNotMatch(directory,/სატესტო|სიმულაციური|საჩვენებელი|data-staff-action="(?:demo|real)"/);
  a.select('a');a.click('records','all');a.click('case','simulation:a:2026-11:0');
  assert.match(a.view(),/simulation:a:2026-11:/);
  assert.doesNotMatch(a.view(),/სატესტო|სიმულაციური|საჩვენებელი/);
});


test('personal appeal history finds prior-month facts and source complaints without affecting scores or disclosing a colleague',()=>{
  const a=app(),ledger=a.ctx.HRAssessmentLedger;
  a.collections.ratingCases=[a.row('older',0,2,-4,'a','2026-10-09'),a.row('this-month',2,2,0,'a','2026-11-03')];
  const make=(who,id,date,at,note)=>({id:ledger.appealKey(who,id),employeeId:who,actor:who,caseId:id,kind:'request',date,at,note,title:id});
  const old=make('a','older','2026-10-09','2026-10-31T20:05:00Z','MY-OCTOBER-FACT');
  const source=make('a','source:application','2026-10-03','2026-11-09T12:00:00Z','MY-HR-SOURCE');
  a.collections.ratingAppeals.push(old,source,{...source,id:source.id+':decision',actor:'admin',kind:'accept'},
    make('b','private','2026-11-02','2026-11-02T12:00:00Z','OTHER-EMPLOYEE'),
    make('a','this-month','2026-11-03','2026-11-30T20:00:00Z','NEXT-MONTH'));
  a.session.workspace='personal';a.session.emp=a.staff[1];a.ctx.staffRatings.open('real');
  assert.match(a.view(),/საჩივრები · 2/);assert.match(a.view(),/100 \/ 100/);
  a.click('records','appeal');
  const report=a.view();assert.match(report,/2 ჩანაწერი/);assert.match(report,/older|MY-OCTOBER-FACT/);assert.match(report,/MY-HR-SOURCE/);
  assert.match(report,/გასაჩივრება · 1 ნოემბერი · ფაქტი · 9 ოქტომბერი/);
  assert.doesNotMatch(report,/OTHER-EMPLOYEE|NEXT-MONTH/);
  assert.match(report,/შენიშვნა წყაროს ჩანაწერზე/);
  a.click('records','all');assert.doesNotMatch(a.view(),/MY-OCTOBER-FACT|MY-HR-SOURCE/);
  a.ctx.staffRatings.filter('month','2026-10');a.click('records','all');
  if(!a.view().includes('MY-OCTOBER-FACT'))a.click('case','older');
  assert.match(a.view(),/MY-OCTOBER-FACT/);
});

test('monthly service replies use separate case IDs, while a signed legacy appeal stays visible on its original month',()=>{
  const a=app(),hr=a.ctx.AssessmentHR,ledger=a.ctx.HRAssessmentLedger;
  const employee='a',convId='open-thread',source={employees:a.staff,chatconv:[{id:convId,chatId:'room'}],
    chatmsg:['2026-10-30','2026-11-02','2026-11-04'].map((day,i)=>({id:'msg'+i,convId,chatId:'room',byEmp:employee,side:'recipient',at:day+'T09:00:00+04:00'}))};
  const now=Date.parse('2026-11-19T16:00:00+04:00');
  const fact=month=>[...hr.sourceRows(source,employee,month,now).values()][0];
  const oct=fact('2026-10'),nov=fact('2026-11');
  assert.notEqual(oct.id,nov.id);assert.equal(nov.date,'2026-11-02');
  const legacy='source:'+JSON.stringify(['coordination','ობიექტების სამსახურებრივი ჩატი',convId]);
  const original={id:ledger.appealKey(employee,legacy),kind:'request',actor:employee,employeeId:employee,caseId:legacy,
    date:oct.date,month:'2026-10',title:oct.reason,note:'October request',at:'2026-11-01T08:00:00Z'};
  source.ratingAppeals=[original,{...original,id:original.id+':decision',kind:'deny',actor:'admin'}];
  const before=JSON.stringify(source.ratingAppeals);
  assert.equal(fact('2026-10').id,legacy);assert.equal(fact('2026-11').id,nov.id);
  const newRequest={...original,id:ledger.appealKey(employee,nov.id),caseId:nov.id,date:nov.date,month:'2026-11',note:'November request',at:'2026-11-06T09:10:00+04:00'};
  assert.equal(ledger.validAppeal(source,newRequest,employee,false,false),true);
  assert.equal(JSON.stringify(source.ratingAppeals),before);
});

function navigationFixture(role = 'manager') {
  return app((c, listeners) => {
    Object.assign(c.S, {me:{id:'fixture',role}, workspace:'personal', view:'home', tab:{}});
    c.realRole = () => c.S.me.role;
    c.canManage = () => c.S.me.role !== 'employee';
    c.esc = text=>String(text).replaceAll('<','&lt;');
    c.saveWS = c.applyWS = c.resetPageScroll = () => {};
    const ui = src('original-01').split('\n'), routes = src('original-03').split('\n');
    const functions = (lines, names) => names.map(name => lines.find(line => line.startsWith('function '+name+'(')));
    vm.runInContext([
      ...functions(ui,['go','closeModal','openModal']),
      ...functions(routes,['setMgUnit','wsResetView','selectWorkspace','enterAdmin','exitAdmin']),
      routes.find(line => line.startsWith("{const _go=go;go=function(v,p){if(v==='__enteradmin'")),
    ].join('\n'), c);
    const stack=[{}]; let index=0;
    c.location={pathname:'/training',search:'',hash:''};
    const move=delta=>{
      if(index+delta<0||index+delta>=stack.length)return;
      index+=delta;
      listeners['window:popstate']({state:stack[index]});
    };
    c.history={
      get state(){return stack[index]}, get length(){return stack.length},
      pushState(state){stack.splice(++index,Infinity,state)},replaceState(state){stack[index]=state},
      back(){move(-1)},forward(){move(1)},
    };
  });
}

test('employee Back returns to the source of notifications and employee detail in its original report tab',()=>{
  const {ctx:c,session:s}=navigationFixture();
  c.go('selfsearch');c.go('notifications');
  const headerClick=src('original-08').match(/bk\.onclick=(function\(\)\{[^}]+\})/)[1];
  vm.runInContext('('+headerClick+')()',c);
  assert.equal(s.view,'selfsearch');
  c.history.forward();assert.equal(s.view,'notifications');
  c.go('profile');c.go('__enteradmin');assert.equal(s.workspace,'admin');
  s.tab.rep='exempt';c.go('reports');c.go('employee','fixture-employee');
  const back=c.history.length;
  s.tab.rep='att';c.hrNavigateBack('employees');
  assert.equal(s.view,'reports');assert.equal(s.tab.rep,'exempt');assert.equal(c.history.length,back);
  c.history.forward();assert.equal(s.view,'employee');assert.equal(s.param,'fixture-employee');
});

test('browser Back dismisses a form or mobile menu, and explicit closing does not add a dead Back step',()=>{
  const {ctx:c,session:s}=navigationFixture('employee');
  c.openModal('first-page-form');c.render();
  assert.equal(c.history.length,2);
  assert.doesNotMatch(JSON.stringify(c.history.state),/first-page-form|fixture/);
  c.history.back();assert.equal(s.modal,null);assert.equal(s.view,'home');
  c.go('selfsearch');c.go('notifications');
  s.railOpen=true;c.render();c.render();const size=c.history.length;
  c.hrNavigateBack();assert.equal(s.railOpen,false);assert.equal(s.view,'notifications');
  c.openModal('another-form');c.closeModal();c.hrNavigateBack();
  assert.equal(s.view,'selfsearch');
  c.history.forward();assert.equal(s.view,'notifications');
  c.openModal('form');c.closeModal();c.go('profile');
  assert.equal(c.history.length,size);c.history.back();assert.equal(s.view,'notifications');
  c.history.back();assert.equal(s.view,'selfsearch');
});

test('a cross-workspace test or payslip notification is one visit and honors revoked management access',async()=>{
  const {ctx:c,session:s}=navigationFixture();
  c.go('profile');c.go('__enteradmin');c.go('notifications');
  c.openNotif=()=>{};c.byId=()=>({id:'notification',read:true,payconfM:'2026-10'});
  vm.runInContext(src('original-12'),c);
  await c.openNotif('notification');
  assert.equal(s.workspace,'personal');assert.equal(s.view,'payslip');assert.equal(s._psTab2,'toconfirm');
  c.hrNavigateBack();assert.equal(s.workspace,'admin');assert.equal(s.view,'notifications');
  c.hrOpenWorkspacePage('personal','surveys');c.hrNavigateBack();
  assert.equal(s.workspace,'admin');assert.equal(s.view,'notifications');
  c.byId=()=>({id:'disputed-pay',read:true,payconfAdmin:'2026-10',text:'Fixture <dispute>'});
  await c.openNotif('disputed-pay');
  assert.equal(s.view,'notifications');assert.match(s.modal,/Fixture &lt;dispute/);
  c.hrNavigateBack();assert.equal(s.modal,null);assert.equal(s.view,'notifications');
  s.me.role='admin';await c.openNotif('disputed-pay');
  assert.equal(s.view,'payroll');assert.equal(s.tab.pay,'conf');assert.equal(s.month,'2026-10');
  c.hrNavigateBack();assert.equal(s.view,'notifications');
  c.go('profile');assert.equal(s.workspace,'personal');
  c.history.back();assert.equal(s.workspace,'admin');assert.equal(s.view,'notifications');
  c.history.forward();s.me.role='employee';c.history.back();
  assert.equal(s.workspace,'personal');assert.equal(s.view,'profile');
  c.byId=()=>({id:'closed-role',read:true,payconfAdmin:'2026-11'});
  await c.openNotif('closed-role');assert.equal(s.workspace,'personal');assert.equal(s.view,'profile');
});

test('Back restores the visited work period; leaving management also leaves the shift-type editor',()=>{
  const {ctx:c,session:s}=navigationFixture();
  c.go('work');s.tab.work='schedules';s.week='2026-10-19';s.month='2026-10';
  c.go('selfsearch');s.week='2026-11-16';s.month='2026-11';c.go('work');
  c.hrNavigateBack();c.hrNavigateBack();
  assert.equal(s.view,'work');assert.equal(s.week,'2026-10-19');assert.equal(s.month,'2026-10');
  c.go('__enteradmin');c.go('work');s.tab.sch='types';
  c.go('profile');assert.equal(s.workspace,'personal');assert.equal(s.tab.sch,'');
  c.hrNavigateBack();assert.equal(s.workspace,'admin');assert.equal(s.tab.sch,'types');
  c.openModal('edit-fixture');s.me.role='employee';c.history.back();
  assert.equal(s.workspace,'personal');assert.equal(s.view,'home');assert.equal(s.modal,null);
});

test('a real director appeal stays filed, flags missing review assignment, and becomes actionable for an assigned colleague',()=>{
  const a=app(),l=a.ctx.HRAssessmentLedger;
  a.staff.forEach(e=>e.status='active');a.collections.settings=[{id:'main',directorId:'admin'}];
  a.collections.users=[{id:'u-admin',role:'admin',employeeId:'admin'},{id:'u-manager',role:'manager',employeeId:'b'}];
  const row=a.row('director-work',0,2,-1,'admin');
  a.collections.ratingCases.push(row);
  const request={id:l.appealKey('admin',row.id),caseId:row.id,kind:'request',actor:'admin',employeeId:'admin',date:row.date,at:'2026-11-15T08:00:00Z',title:row.reason,note:'შემოამოწმეთ ჩემი ჩანაწერი'};
  assert.equal(l.validAppeal(a.collections,request,'admin',false,true),true);
  a.collections.ratingAppeals.push(request);
  a.session.workspace='personal';a.ctx.staffRatings.open('real');a.click('records','appeal');
  assert.match(a.view(),/საჩივარი მიღებულია. საჭიროა განმხილველის დანიშვნა/);
  assert.equal(l.canReviewAppeal(a.collections,request,'admin',true),false);
  a.staff[0].managerId='b';
  assert.equal(l.canReviewAppeal(a.collections,request,'b',false),true);
  assert.match(a.view(),/საჩივარი მენეჯერის განხილვაშია/);
  assert.doesNotMatch(a.view(),/საჭიროა განმხილველის დანიშვნა/);
});

test('standalone assessment shows employee names, reuses signed edits and leaves the store intact',()=>{
  const c=context(),root={innerHTML:'',addEventListener(){}},storage=new Map(),reads=[];
  const base=c.AssessmentView.exampleModel('good').cases.find(row=>row.status==='confirmed');
  const value={title:'თანამშრომლის შენახული შეფასება',plan:'09:00',fact:'09:01',time:'09:01',points:-1,dayOffset:0};
  const stored=JSON.stringify({version:1,revision:1,cases:{[base.id]:{after:value,history:[{before:value,after:value,author:'დემო',note:'ORIGINAL_NOTE',at:'2026-11-12T09:01:00+04:00'}]}},versions:[]});
  storage.set('chido.assessment.examples.v1.good',stored);
  Object.assign(c,{document:{getElementById:()=>root,body:{classList:{toggle(){}}}},location:{hash:'#good/details'},history:{state:null},
    localStorage:{getItem:key=>{reads.push(key);return storage.get(key)||null}},addEventListener(){}});
  vm.runInContext(src('assessment-demo'),c);
  assert.match(root.innerHTML,/თანამშრომელი 3/);assert.match(root.innerHTML,/თანამშრომლის შენახული შეფასება/);
  assert.doesNotMatch(root.innerHTML,/დემო|სიმულაციური|საჩვენებელი მონაცემები|საჩვენებელი თანამშრომლები/);
  assert.ok(reads.includes('chido.assessment.examples.v1.good'));
  assert.equal(storage.get('chido.assessment.examples.v1.good'),stored);
});

test('conversation, group and SOS notifications return to the notifications that opened them',async()=>{
  const {ctx:c,session:s}=navigationFixture();
  const notifications=[
    {id:'group-notice',igUnit:'branch'},
    {id:'direct-notice',chatC:true,chatId:'thread'},
    {id:'sos-notice',sosId:'existing-alert'},
  ];
  const notices=Object.fromEntries(notifications.map(row=>[row.id,{...row,read:true}]));
  c.openNotif=()=>{};c.chatCanCtrl=()=>true;
  c.byId=(table,id)=>table==='notifications'?notices[id]:{id,type:'branch'};
  const handlers=src('original-07').split('\n').filter(line=>line.startsWith('{const _o=openNotif;')&&line.includes("go('chat')"));
  assert.equal(handlers.length,3);vm.runInContext(handlers.join('\n'),c);
  c.go('notifications');
  for(const item of notifications){
    if(item.igUnit)s._chNew=true;
    await c.openNotif(item.id);
    assert.equal(s.view,'chat');assert.equal(s._chNew,false);
    if(item.igUnit)assert.equal(s._igUnit,item.igUnit);
    if(item.chatId)assert.equal(s._chId,item.chatId);
    if(item.sosId)assert.equal(s._chCtrl,true);
    c.history.back();assert.equal(s.view,'notifications');
  }
});

test('filing through the personal form immediately shows the saved historical fact in the filing month',async()=>{
  const a=app(),now=Date.parse('2026-10-31T20:05:00Z');
  a.ctx.Date=class extends Date{
    constructor(...args){super(...(args.length?args:[now]))}
    static now(){return now}
  };
  a.collections.ratingCases=[a.row('october-shift',0,2,-3,'a','2026-10-09')];
  a.session.workspace='personal';a.session.emp=a.staff[1];
  a.ctx.staffRatings.open('real');a.ctx.staffRatings.filter('month','2026-10');a.click('records','all');
  if(!a.view().includes('data-fact-appeal="october-shift"'))a.click('case','october-shift');
  assert.match(a.view(),/data-fact-appeal="october-shift"/);
  a.listeners.submit({preventDefault(){},target:{dataset:{factAppeal:'october-shift'},hasAttribute:()=>false,values:{note:'FILED-NOW'}}});
  await nextTick();
  const record=a.collections.ratingAppeals[0];assert.equal(record.date,'2026-10-09');assert.equal(record.month,'2026-10');
  const result=a.view();
  assert.match(result,/ნოემბერი 2026/);assert.match(result,/FILED-NOW/);
  assert.match(result,/გასაჩივრება · 1 ნოემბერი · ფაქტი · 9 ოქტომბერი/);assert.match(result,/საჩივარი მენეჯერის განხილვაშია/);
});
