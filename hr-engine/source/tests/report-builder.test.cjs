const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const employee={id:'e1',firstName:'Test',lastName:'One',pid:'001',unitId:'u1',positionId:'p1',password:'SECRET',dossierPersonal:{education:'Degree'}};
function setup(){
 const state={me:{id:'admin'},emp:{id:'admin'},workspace:'admin',viewAs:false};
 const col={employees:[employee],units:[],schedules:[{id:'s1',start:'09:00',end:'18:00'}],shifts:[],attendance:[],applications:[]};
 const c={HRWorktime:require('../dist/worktime.js'),S:state,col,isAdmin:()=>true,settings:()=>({}),empName:e=>e.firstName+' '+e.lastName,unitName:x=>x,posName:x=>x,todayISO:()=> '2026-11-30',reportsView:()=>'<main>reports</main>',esc:x=>String(x).replace(/[&<>"']/g,'_'),document:{createElement:()=>({}),head:{appendChild(){}}},openModal(){},console};
 c.window=c;c.__dossierTest={events:()=>[]};vm.createContext(c);vm.runInContext(fs.readFileSync('dist/report-builder.js','utf8'),c);return c;
}
test('arbitrary inclusive dates and separately selected months',()=>{
 const a=setup().__reportBuilderTest;
 assert.deepEqual(JSON.parse(JSON.stringify(a.rangesFrom({mode:'range',from:'2026-01-15',to:'2026-04-20'}))),[{from:'2026-01-15',to:'2026-04-20'}]);
 assert.deepEqual(JSON.parse(JSON.stringify(a.rangesFrom({mode:'months',months:['2026-03','2026-01','2026-03']}))),[{from:'2026-01-01',to:'2026-01-31'},{from:'2026-03-01',to:'2026-03-31'}]);
 assert.throws(()=>a.rangesFrom({mode:'range',from:'2026-02-30',to:'2026-03-01'}));
 assert.equal(a.eventIn({at:'2026-02-01'},[{from:'2026-01-01',to:'2026-01-31'}]),false);
 assert.equal(a.eventIn({at:'2026-01-28',end:'2026-02-05'},[{from:'2026-02-01',to:'2026-02-02'}]),true);
});
test('night shift is split by calendar date and recorded break is deducted',()=>{
 const c=setup(),a=c.__reportBuilderTest;
 c.col.attendance=[{employeeId:'e1',date:'2026-11-01',in:'2026-11-01T21:00:00+04:00',out:'2026-11-02T02:00:00+04:00',breaks:[{from:'2026-11-01T23:00:00+04:00',to:'2026-11-02T00:00:00+04:00'}]}];
 const d=a.calculate(employee,[{from:'2026-11-01',to:'2026-11-02'}]);
 assert.equal(d['2026-11-01'].work,2);assert.equal(d['2026-11-01'].night,1);
 assert.equal(d['2026-11-02'].work,2);assert.equal(d['2026-11-02'].night,2);
});
test('open shifts, missing planned work and overlapping attendance never become confirmed totals',()=>{
 const c=setup(),a=c.__reportBuilderTest;
 c.col.shifts=[{employeeId:'e1',date:'2026-11-03',scheduleId:'s1'}];
 c.col.attendance=[{employeeId:'e1',date:'2026-11-01',in:'2026-11-01T09:00:00+04:00',out:null}];
 const d=a.calculate(employee,[{from:'2026-11-01',to:'2026-11-03'}]);assert.equal(d['2026-11-01'].incomplete,true);assert.equal(d['2026-11-03'].incomplete,true);
 assert.equal(a.summarizes(employee,[{from:'2026-11-01',to:'2026-11-03'}])[0].work,'გადასამოწმებელი');
 c.col.attendance=[{employeeId:'e1',date:'2026-11-01',in:'2026-11-01T09:00:00+04:00',out:'2026-11-01T11:00:00+04:00',breaks:[]},{employeeId:'e1',date:'2026-11-01',in:'2026-11-01T10:00:00+04:00',out:'2026-11-01T12:00:00+04:00',breaks:[]}];
 assert.equal(a.calculate(employee,[{from:'2026-11-01',to:'2026-11-01'}])['2026-11-01'].incomplete,true);
});
test('payroll source isolates employee row, strips secrets and access requires admin',()=>{
 const c=setup(),a=c.__reportBuilderTest;
 c.__dossierTest.events=()=>[{kind:'finance',source:'payroll',at:'2026-11',raw:{month:'2026-11',rows:{e1:{net:10,password:'SECRET'},e2:{net:'OTHER'}}}},{kind:'history',source:'audit',raw:{changes:[{field:'password',old:'SECRET'},{field:'phone',old:'1'}]}}];
 const ev=a.employeeEvents(employee),text=JSON.stringify(ev);assert.match(text,/10/);assert.doesNotMatch(text,/SECRET|OTHER/);
 assert.equal(a.allowed(),true);c.S.viewAs=true;assert.equal(a.allowed(),false);c.S.viewAs=false;c.S.workspace='personal';assert.equal(a.allowed(),false);
});
test('workbook separates employee details, summaries and cautious inspection draft',()=>{
 const c=setup(),a=c.__reportBuilderTest;const sheets=a.buildSheets([employee],['personal:firstName','summary:hours'],[{from:'2026-11-01',to:'2026-11-30'}],'both',true,{});
 assert.equal(sheets.length,4);assert.equal(sheets[0].rows[1][1],'Test');assert.equal(sheets[2].rows[1][3],'გადასამოწმებელი');assert.match(JSON.stringify(sheets[3].rows),/გადასამოწმებელი/);
});
test('leave summaries intersect the selected period; partial-month pay is not invented',()=>{
 const c=setup(),a=c.__reportBuilderTest;c.APP_TYPES={paid:{cal:false},sick:{cal:true}};c.isWorkDay=d=>![0,6].includes(new Date(d+'T00:00:00Z').getUTCDay());
 c.col.applications=[{employeeId:'e1',status:'approved',type:'paid',from:'2026-11-02',to:'2026-11-06'}];
 c.col.payroll=[{month:'2026-11',rows:{e1:{gross:100,net:80,bonus:5,deduction:0}}}];
 const range=[{from:'2026-11-04',to:'2026-11-06'}],s=a.buildSheets([employee],['summary:leave','summary:payroll'],range,'both',false,{});
 assert.equal(s[0].rows[1][2],3);assert.equal(s[1].rows[1][2],3);
 assert.equal(s[2].rows[1][2],'თვე სრულად არ არის არჩეული');assert.equal(s[3].rows[1][2],'გადასამოწმებელი');
 const full=a.buildSheets([employee],['summary:payroll'],[{from:'2026-11-01',to:'2026-11-30'}],'both',false,{});assert.equal(full[0].rows[1][2],100);assert.equal(full[1].rows[1][2],100);
});
test('inspection sheet follows the 2023 annex with 31 days and six monthly totals',()=>{
 const c=setup(), sheet=c.__reportBuilderTest.buildSheets([employee],[],[{from:'2026-02-01',to:'2026-02-28'}],'both',true,{})[0];
 assert.equal(sheet.layout,'timesheet'); assert.equal(sheet.rows[6][0],'გვარი, სახელი'); assert.equal(sheet.rows[7][3],1); assert.equal(sheet.rows[7][33],31); assert.equal(sheet.rows[7][34],'დღე'); assert.equal(sheet.rows[7][39],'სხვა');
 assert.equal(sheet.rows[9].length,40); assert.equal(sheet.rows[9][31],'—'); assert.equal(sheet.rows[9][34],'?'); assert.equal(sheet.rows[9][36],'?');
});
test('inspection autofills selected employee and organization details from their own records',()=>{
 const c=setup();c.settings=()=>({legalName:'შპს მაგალითი',company:'ბრენდი',companyId:'012345678',signerName:'გიორგი ტესტი',signerPos:'დირექტორი'});c.col.units=[{id:'u1',name:'სატესტო ფილიალი'},{id:'u2',name:'სხვა'}];c.posName=id=>id==='p1'?'კონსულტანტი':'—';
 const a=c.__reportBuilderTest,defaults=a.inspectionDefaults([employee]);assert.equal(defaults.company,'შპს მაგალითი');assert.equal(defaults.companyId,'012345678');assert.equal(defaults.unit,'სატესტო ფილიალი');assert.equal(defaults.manager,'გიორგი ტესტი — დირექტორი');
 assert.equal(a.inspectionDefaults([employee,{id:'e2',unitId:'u2'}]).unit,'');assert.equal(a.inspectionDefaults([employee,{id:'e2'}]).unit,'');
 const sheet=a.buildSheets([employee],[],[{from:'2026-11-01',to:'2026-11-30'}],'both',true,{...defaults,created:'2026-11-30'})[0];
 assert.equal(sheet.rows[1][1],'შპს მაგალითი');assert.equal(sheet.rows[2][1],'012345678');assert.equal(sheet.rows[3][1],'სატესტო ფილიალი');assert.equal(sheet.rows[9][0],'One Test');assert.equal(sheet.rows[9][1],'001');assert.equal(sheet.rows[9][2],'კონსულტანტი');
 const missing=a.buildSheets([{id:'e2',firstName:'Test'}],[],[{from:'2026-11-01',to:'2026-11-30'}],'both',true,{})[0].rows[9];assert.match(missing[0],/გვარი არ არის მითითებული/);assert.equal(missing[1],'არ არის მითითებული');assert.equal(missing[2],'არ არის მითითებული');
});
test('approved leave uses recorded subtype and conflicting or estimated hours require review',()=>{
 const c=setup(),a=c.__reportBuilderTest;c.isWorkDay=d=>![0,6].includes(new Date(d+'T00:00:00Z').getUTCDay());
 c.col.applications=[{employeeId:'e1',type:'decret',decretType:'unpaid',status:'approved',from:'2026-11-01',to:'2026-11-01'},{employeeId:'e1',type:'absence',status:'approved',from:'2026-11-02',to:'2026-11-02'},{employeeId:'e1',type:'paid',status:'approved',from:'2026-11-07',to:'2026-11-07'}];
 assert.equal(a.leaveMark(employee,'2026-11-01'),'დ/შ-უ');assert.equal(a.leaveMark(employee,'2026-11-02'),'გ');assert.equal(a.leaveMark(employee,'2026-11-07'),'?');
 c.col.attendance=[{employeeId:'e1',date:'2026-11-01',in:'2026-11-01T09:00:00+04:00',out:'2026-11-01T17:00:00+04:00',breaks:[]},{employeeId:'e1',date:'2026-11-03',in:'2026-11-03T09:00:00+04:00',out:'2026-11-03T17:00:00+04:00',breaks:[],autoOut:true}];
 const sheet=a.buildSheets([employee],[],[{from:'2026-11-01',to:'2026-11-30'}],'both',true,{})[0];assert.equal(sheet.rows[9][3],'?');assert.equal(sheet.rows[9][4],'გ');assert.equal(sheet.rows[9][5],'?');assert.equal(sheet.rows[9][35],'გადასამოწმებელი');
});
test('field options remain available regardless of which employees are selected',()=>{
 const c=setup();c.col.employees.push({id:'e2',firstName:'Other',lastName:'Person',email:'test@example.invalid'});
 const fields=c.__reportBuilderTest.catalogs();
 assert.ok(fields.personal.has('firstName'));assert.ok(fields.personal.has('lastName'));
 assert.ok(fields.personal.has('pid'));assert.ok(fields.personal.has('email'));
 assert.ok(!fields.personal.has('password'));
});
test('month selection accepts only a valid four-digit year in the supported range',()=>{
 const valid=setup().__reportBuilderTest.validYear;
 assert.equal(valid('2025'),true);assert.equal(valid('1900'),true);assert.equal(valid('2200'),true);
 for(const year of ['', '202', '1899', '2201', '2e3', '2025.5'])assert.equal(valid(year),false);
});
test('a generated Excel workbook contains only the selected employee details',()=>{
 const c=setup();c.TextEncoder=TextEncoder;
 c.col.employees.push({id:'e2',firstName:'Unselected',lastName:'Person'});
 vm.runInContext(fs.readFileSync('dist/dossier-xlsx.js','utf8'),c);
 const sheets=c.__reportBuilderTest.buildSheets([employee],['personal:firstName','personal:lastName'],[{from:'2026-01-01',to:'2026-01-31'}],'both',false,{});
 const workbook=Buffer.from(c.dossierWorkbookBytes(sheets));
 assert.equal(workbook.readUInt32LE(0),0x04034b50);
 const content=workbook.toString('utf8');assert.match(content,/Test/);assert.match(content,/One/);assert.doesNotMatch(content,/Unselected/);
});
test('background render preserves the live report, but closing or revoking access does not',()=>{
 const c=setup(),api=c.__reportBuilderTest,form={getAttribute:()=> '7'},list={scrollTop:25};
 const old={scrollTop:150,querySelector:s=>s==='.rb'?form:s==='.rb-list'?list:null,contains:()=>false};
 let phase=0,replaced=null;
 const fresh={getAttribute:()=> '7',closest:()=>({replaceWith:x=>{replaced=x}})};
 c.document.querySelector=s=>s==='.modal.rb-modal'?old:s==='.modal .rb'&&phase===1?fresh:null;
 c.document.activeElement=null;c.S.modal='<section class="rb" data-report-instance="7"></section>';
 assert.equal(api.preserveOpenReport(()=>{phase=1;return 42},null,[]),42);
 assert.equal(replaced,old);assert.equal(old.scrollTop,150);assert.equal(list.scrollTop,25);
 replaced=null;phase=0;c.S.modal=null;api.preserveOpenReport(()=>{phase=1},null,[]);assert.equal(replaced,null);
 replaced=null;phase=0;c.S.modal='<section data-report-instance="8"></section>';api.preserveOpenReport(()=>{phase=1},null,[]);assert.equal(replaced,null);
 phase=0;c.S.modal='<section data-report-instance="7"></section>';c.S.workspace='personal';api.preserveOpenReport(()=>{phase=1},null,[]);assert.equal(c.S.modal,null);assert.equal(replaced,null);
});

test('inspection uses confirmed rest and holiday hours and never double-counts overlapping categories',()=>{
 const c=setup(),e=c.col.employees[0],build=(from,to)=>c.__reportBuilderTest.buildSheets([e],[],[{from,to}],'both',true,{})[0].rows[9];
 c.isHoliday=d=>d==='2026-11-01';
 c.col.attendance=[{employeeId:e.id,date:'2026-11-01',in:'2026-11-01T22:00:00+04:00',out:'2026-11-02T00:00:00+04:00',breaks:[]}];
 let r=build('2026-11-01','2026-11-01');
 assert.deepEqual(Array.from(r.slice(35,40)),[2,'?',2,2,0]);
 c.col.attendance=[];r=build('2026-11-01','2026-11-01');assert.equal(r[3],'დ');assert.equal(r[35],0);
 c.col.attendance=[{employeeId:e.id,date:'2026-11-02',in:'2026-11-02T09:00:00+04:00',out:'2026-11-02T17:00:00+04:00',breaks:[]}];
 c.col.shifts=[{employeeId:e.id,date:'2026-11-02',scheduleId:'s1'}];
 c.col.applications=[{employeeId:e.id,from:'2026-11-03',to:'2026-11-30',type:'unpaid',status:'approved'}];
 c.col.payroll=[{month:'2026-11',status:'approved',rows:{e1:{otHours:1}}}];
 r=build('2026-11-01','2026-11-30');assert.deepEqual(Array.from(r.slice(34,40)),[1,8,1,0,0,7]);
 c.col.payroll[0].status='draft';r=build('2026-11-01','2026-11-30');assert.equal(r[36],'?');assert.equal(r[39],'?');
});

test('attendance report merges duplicate punches and actual breaks and ignores data generated by the roster',()=>{
 const c=setup(),a=c.__reportBuilderTest,day='2026-11-01',at=hm=>day+'T'+hm+':00+04:00';
 const full={employeeId:'e1',date:day,in:at('09:00'),out:at('18:00'),breaks:[{from:at('12:00'),to:at('12:20')},{from:at('12:10'),to:at('12:30')}]};
 c.col.attendance=[full,{...full,in:at('14:00'),breaks:[]},{...full,in:at('06:00'),auto:'schedule'}];
 const totals=a.calculate(employee,[{from:day,to:day}])[day];
 assert.equal(totals.work,8.5);assert.equal(totals.records,2);assert.equal(totals.incomplete,true);
});
