// Create the training workspace once. Only the roster, organisation structure,
// scoring configuration and explicitly marked practice records cross this boundary.
const simulationKey = 'simulation/assigned-workspace-v1.json';
const simulationSessionPrefix = 'simulation/sessions/';
const simNumber = value => /^[0-9]{11}$/.test(String(value ?? '').trim());
const activeSimulationEmployee = person => person && ['active','decret'].includes(person.status);
const fields = (row, keys) => Object.fromEntries(keys.filter(k=>Object.hasOwn(row,k)).map(k=>[k,row[k]]));
const dayOffset = (date, offset) => new Date(Date.parse(date+'T12:00:00Z')+offset*86400000).toISOString().slice(0,10);
const simulationDay = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tbilisi',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const explicitlySimulated = r => r.simulation===true || r.training===true || r.simulated===true || r.id?.startsWith('simulation:');
const simRead = name => (name||[]).filter(r=>r && typeof r.id==='string');
const simTestDefinitions = [
  ['employee','ჩემი ცვლა და შეფასება',[
    ['ცვლის დაწყება როგორ უნდა დაფიქსირდეს?',['სამუშაოს დაწყების ღილაკით','მხოლოდ გრაფიკის ნახვით'],0],
    ['შეფასების ფაქტში შეცდომაა. რომელ მოქმედებას აირჩევ?',['წავშლი ჩანაწერს','გავასაჩივრებ ფაქტს და მივუთითებ მიზეზს'],1]]],
  ['manager','გუნდის მოთხოვნების განხილვა',[
    ['სად ნახავ გუნდის წევრის გასაჩივრების მიზეზს?',['განსახილველ საჩივრებში','პირადი პაროლის ველში'],0],
    ['განაცხადის განხილვამდე რას შეამოწმებ?',['მხოლოდ გაგზავნის დროს','თანამშრომელს, მოთხოვნის პერიოდს და გრაფიკს'],1]]],
  ['admin','შეფასების წესები და უფლებები',[
    ['სად მოწმდება შეფასების წესის ცვლილება?',['ცვლილებების ისტორიაში','ცვლის დაწყების ღილაკზე'],0],
    ['როგორ განისაზღვრება ტესტერის სამუშაო სივრცე?',['შესვლის ღილაკის ფერით','მის ანგარიშზე მინიჭებული როლით'],1]]]
];

async function simulationIndexKey(env) {
  return crypto.subtle.importKey('raw',new TextEncoder().encode(env.HR_WORKSPACE_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign']);
}
async function simulationLookup(key, number) {
  const mac=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode('assigned-simulation-login/v1/'+number));
  return Array.from(new Uint8Array(mac),b=>b.toString(16).padStart(2,'0')).join('');
}
function simulationRoster(source) {
  const main=(source.settings||[]).find(r=>r.id==='main');
  if(!main || main.demoWorkspace || !source.employees?.length)throw Error('Assigned roster unavailable');
  const accounts=new Map(), logins=new Map(), entries=[];
  const add=(number,id)=>{
    const normalized=String(number??'').trim();
    if(simNumber(normalized))logins.set(normalized,logins.has(normalized)&&logins.get(normalized)!==id?null:id);
  };
  for(const account of source.users||[]){
    if(!accounts.has(account.employeeId)||account.active!==false)accounts.set(account.employeeId,account);
    if(account.active!==false)add(account.username,account.employeeId);
  }
  const supervisors=new Set(source.employees.map(e=>e.managerId).filter(Boolean));
  for(const e of simRead(source.employees)){
    const u=accounts.get(e.id);
    if(!activeSimulationEmployee(e)||u?.active===false)continue;
    const role=u?.role || (e.id===main.directorId?'admin':supervisors.has(e.id)?'manager':'employee');
    entries.push({e,user:{id:u?.id||'sim-account-'+e.id,username:'',employeeId:e.id,role,active:true}});
    add(e.pid,e.id);
  }
  // Preserve assigned numbers. If a profile never had a usable number, issue
  // an unambiguous training-only number that the administrator can distribute.
  const mapped=new Set([...logins.values()].filter(Boolean));
  let serial=1;
  for(const entry of entries){
    if(mapped.has(entry.e.id))continue;
    let number;
    do{number='9900'+String(serial++).padStart(7,'0')}while(logins.has(number));
    add(number,entry.e.id);entry.assignedNumber=number;
  }
  return {main,logins,entries};
}
async function initialSimulation(source,roster,key,date) {
  const data={
    settings:[{id:'main',company:'CHIDO HR',directorId:roster.main.directorId,demoWorkspace:true,
      assignedSimulation:true,sampleRatingsVersion:1,simulationAppealsSeeded:true,
      paidDays:24,unpaidDays:15,adminDays:5,altDays:20,workWeek:40,overtimeRate:1.25,probationMonths:6,holidays:[],
      ...fields(roster.main,['paidDays','unpaidDays','adminDays','altDays','workWeek','overtimeRate','probationMonths']),
      customRoles:(roster.main.customRoles||[]).map(r=>fields(r,['id','name','perms']))}],
    units:simRead(source.units).map((r,i)=>({...fields(r,['id','name','code','type','parentId']),
      ...(r.type==='org'?{geoMode:'off'}:{geoMode:'warn',lat:41.7+i*0.001,lng:44.8+i*0.001,radius:150})})),
    positions:simRead(source.positions).map(r=>fields(r,['id','name','unitId','count'])),
    users:roster.entries.map((entry,i)=>({...entry.user,username:'SIM-'+String(i+1).padStart(3,'0')})),
    employees:roster.entries.map(({e,assignedNumber},i)=>({...fields(e,['id','firstName','lastName','unitId','managerId','positionId','status']),
      tabelNo:'SIM-'+String(i+1).padStart(3,'0'),contractType:'open',hireDate:'2025-01-01',workRate:40,
      salary:900+(i%7)*100,payType:'monthly',attrs:[],pid:assignedNumber||'',phone:'',email:''})),
    schedules:simRead(source.schedules).map(r=>fields(r,['id','name','start','end','breakMin','hours','breaks'])),
    ratingCases:globalThis.HRAssessmentLedger.rows(source,'ratingCases').filter(globalThis.HRAssessmentLedger.trainingFact),
    ratingRules:globalThis.HRAssessmentLedger.rows(source,'ratingRules').map(r=>fields(r,['id','scope','month','employeeId','position','weights','attendance','policies','key','appliesTo','name','group','points','days','start','end','retired','revision'])),
    ratingAppeals:globalThis.HRAssessmentLedger.appealJournal(source,undefined,true),
    ratingChanges:[],shifts:[],attendance:[],applications:[],notifications:[],audit:[],
    chktpl:[],surveys:[],tests:[],testruns:[],survdone:[],survresp:[]
  };
  for(const table of ['shifts','attendance','applications','notifications','chktpl','surveys','tests','testruns','survdone','survresp',
    'acks','audit','chats','chatconv','chatmsg','chatread','igmsg','sos','swaps','feedback','shiftev','openshift','avail','chkdone','trainings','violations','news','newsr']){
    data[table]=simRead(source[table]).filter(explicitlySimulated);
  }
  const templates=data.schedules.filter(s=>/^\d\d:\d\d$/.test(s.start)&&/^\d\d:\d\d$/.test(s.end));
  let shift=templates.find(s=>s.start==='09:00'&&s.end==='18:00');
  if(!shift){
    shift={id:'practice-day-09',name:'დღის ცვლა',start:'09:00',end:'18:00',breakMin:60,hours:8};
    data.schedules.push(shift);
  }
  const planned=new Set(data.shifts.map(r=>r.employeeId)), recorded=new Set(data.attendance.map(r=>r.employeeId));
  for(const [i,e] of data.employees.entries()){
    for(let offset=-7;offset<=7;offset++){
      if((i+offset+9)%3===2 && offset!==0)continue;
      const day=dayOffset(date,offset),id=e.id+'-'+day;
      if(!planned.has(e.id))data.shifts.push({id:'practice-shift-'+id,employeeId:e.id,unitId:e.unitId,scheduleId:shift.id,date:day,simulation:true});
      if(offset<0&&!planned.has(e.id)&&!recorded.has(e.id))data.attendance.push({id:'practice-punch-'+id,employeeId:e.id,unitId:e.unitId,date:day,
        in:day+'T09:'+((i+offset+9)%4===0?'12':'00')+':00+04:00',out:day+'T18:00:00+04:00',
        breaks:[{from:day+'T13:00:00+04:00',to:day+'T14:00:00+04:00'}],inOffice:true,simulation:true});
    }
  }
  const groups=new Map();
  for(const u of data.users){
    const tier=['admin','employee'].includes(u.role)?u.role:'manager';
    if(!groups.has(tier))groups.set(tier,[]);
    groups.get(tier).push(u.employeeId);
  }
  const stamp=date+'T09:00:00+04:00';
  for(const [tier,title,questions] of simTestDefinitions){
    if(!groups.has(tier)||data.tests.some(t=>t.id==='practice-test-'+tier))continue;
    data.tests.push({id:'practice-test-'+tier,title,desc:'',status:'active',at:stamp,
      by:roster.main.directorId,rmode:'emps',emps:groups.get(tier),units:[],durationMin:10,attempts:5,
      passPct:50,reveal:'after',startAt:'',endAt:'',simulation:true,
      questions:questions.map(([text,options,correct],i)=>({id:'q'+(i+1),text,options,correct,explain:''}))});
  }
  if(!data.surveys.length)data.surveys.push({id:'practice-survey',title:'ცვლის გადაბარება',unit:'all',anon:false,mandatory:false,status:'active',at:stamp,simulation:true,
    by:roster.main.directorId,questions:[{id:'q1',type:'yesno',text:'გასაგებია, რომელი საქმეები გადმოიბარე?',options:[]}]});
  if(!data.applications.length){
    const e=data.employees.find(person=>person.managerId&&person.managerId!==person.id);
    if(e)data.applications.push({id:'practice-request-'+e.id,type:'leave',employeeId:e.id,byId:e.id,approverId:e.managerId,
      createdAt:stamp,from:date,to:date,status:'pending',hours:1,days:0,reason:'გთხოვთ, დამიდასტუროთ ცვლის დროს ერთი საათით გასვლა.',comments:[],history:[],simulation:true});
  }
  const directory=Object.fromEntries(await Promise.all([...roster.logins].filter(([,id])=>id&&data.users.some(u=>u.employeeId===id))
    .map(async([number,id])=>[await simulationLookup(key,number),id])));
  for(const table of simTables)data[table]??=[];
  data.settings[0].simulationAccountCount=new Set(Object.values(directory)).size;
  return {directory,data};
}
