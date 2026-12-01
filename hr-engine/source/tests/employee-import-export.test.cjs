const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {webcrypto} = require('node:crypto');

const source = name => fs.readFileSync('dist/' + name, 'utf8');
const original = source('original-02.js');
const originalExport = source('original-01.js').split('async function exportCsv(what){')[1].split('\n}')[0];
const template = 'სახელი;გვარი;პირადი ნომერი;ტელეფონი;ობიექტის კოდი;თანამდებობა;დანიშვნა;ხელფასი;განაკვეთი';
const sample = 'ანა;მაგალითი;00111111111;;A;"მოლარე, ""ღამე""";2024-02-29;1500,50;37,5';
function setup() {
  const initial = {
    units:[{id:'branch',code:'A',name:'ფილიალი'}], positions:[], audit:[], settings:[{id:'main',probationMonths:3}],
    users:[{id:'account',employeeId:'actor',role:'admin'}],
    employees:[{id:'actor',firstName:'ტესტი',lastName:'ხელმძღვანელი',status:'active',unitId:'branch'}]
  };
  let sequence=0;
  const out={},button={},picker={files:[],value:''},readers=[];
  const box={get value(){return c.input;},set value(value){c.input=value;}};
  class FileReader {
    constructor(){this.readyState=0;readers.push(this);}
    readAsText(file){this.file=file;this.readyState=1;}
    abort(){this.readyState=2;this.onabort?.();}
    load(){this.readyState=2;this.result=this.file.text;this.onload();}
  }
  const c = {
    console,TextEncoder,Blob,URL,crypto:webcrypto,TextDecoder,setTimeout,FileReader,document:{getElementById:id=>({imp:box,impf:picker,impgo:button,'imp-out':out})[id],
    createElement:()=>({}),head:{appendChild(){}}},col:structuredClone(initial),durable:structuredClone(initial),
    S:{emp:{id:'actor'},me:{id:'account',role:'admin'},view:'settings',workspace:'admin',tab:{settings:'import',people:'list',emp:'active'},selEmp:new Set(),month:'2026-11'},
    EXTRA_VIEWS:{},EXTRA_NAV:{},input:'',events:[],uid:()=>String(++sequence),todayISO:()=>'2026-11-19',
    addMonths:()=>'2024-05-29',table:(_,rows)=>rows.join(''),esc:s=>String(s??'').replaceAll('<','&lt;'),
    empName:e=>e?(e.firstName||'')+' '+(e.lastName||''):'—',render(){},list_selAll(){},employeesView(){return '';},
    V3NAV:()=>[['people','თანამშრომლები']],settings:()=>({}),monthsBetween:()=>2,
    toast:s=>c.events.push(s),go:v=>{c.destination=v;},val:()=>c.input,canSeeEmp:id=>c.S.me.role==='admin'||id==='one',
    unitName:id=>id||'—',posName:id=>id||'—',empOf:id=>c.col.employees.find(e=>e.id===id),
    isAdmin:()=>c.S.me.role==='admin',isMgr:()=>['manager','admin'].includes(c.S.me.role),
    commitHRWorkspace:async(tables,mutate,guard)=>{
      c.commits=(c.commits||0)+1; if(!guard())throw Error('guard');
      const db=structuredClone(c.durable); const value=mutate(db);
      if(c.fail)throw Error('injected storage failure');
      c.durable=db;for(const table of tables)c.col[table]=structuredClone(db[table]);return value;
    }
  };
  c.window=c;vm.createContext(c);
  vm.runInContext(original.slice(original.indexOf('EXTRA_VIEWS.import=function'),original.indexOf('/* ===================== MODULE B')),c);
  vm.runInContext('async function exportCsv(what){'+originalExport+'\n}',c);
  vm.runInContext(original.slice(original.indexOf('function employeeListScope'),original.indexOf('employeesView=function(){const q=', original.indexOf('function employeeListScope'))),c);
  vm.runInContext(source('dossier-xlsx.js'),c);
  vm.runInContext(source('dossier-search.js'),c);
  vm.runInContext(source('employee-import.js'),c);
  const choose=(text,name='test.csv')=>{picker.files=[{name,size:text.length,text}];c.readImportFile(picker);};
  return {c,button,out,box,picker,readers,choose};
}
function worksheet(bytes){
  const b=Buffer.from(bytes);let at=0;
  while(b.readUInt32LE(at)===0x04034b50){
    const size=b.readUInt32LE(at+18),len=b.readUInt16LE(at+26),extra=b.readUInt16LE(at+28),start=at+30+len+extra;
    const name=b.toString('utf8',at+30,at+30+len);
    if(name==='xl/worksheets/sheet1.xml')return b.toString('utf8',start,start+size);
    at=start+size;
  }
  throw Error('XLSX worksheet missing');
}
function captureWorkbook(c) {
  c.dossierDownloadWorkbook=(sheets,name)=>{c.workbook={name,xml:worksheet(c.dossierWorkbookBytes(sheets))};};
}
test('file/paste preview reports actual lines, calendar and numbers, leaves defaults only for blanks', async()=>{
  const {c,button,out}=setup();
  assert.match(c.EXTRA_VIEWS.import(),/onchange="readImportFile\(this\)"/);
  assert.match(c.EXTRA_VIEWS.import(),/onclick="doImport\(\)"/);
  c.input='\uFEFF'+template+'\r\n'+sample.replace('მოლარე,','მოლარე,\r\n')+'\r\n'+
    'ბ;გ;00222222222;;A;ოპერატორი;2026-02-31;abc;0\r\n'+
    'დ;ე;00333333333;;A;ოპერატორი';
  c.previewImport();const rows=c.parseImport();
  assert.deepEqual(Array.from(rows,r=>r.i),[2,4,5]);assert.match(rows[0].pos,/ღამე"/);assert.equal(rows[0].sal,1500.5);assert.equal(rows[0].rate,37.5);
  assert.equal(rows[0].pid,'00111111111');assert.deepEqual(Array.from(rows[0].errs),[]);
  assert.equal(rows[1].errs.length,3);assert.equal(rows[1].hire,'2026-02-31');assert.match(out.innerHTML,/abc/);assert.equal(button.disabled,true);
  assert.equal(rows[2].sal,0);assert.equal(rows[2].rate,40);assert.equal(rows[2].hire,'2026-11-19');
  await c.doImport();assert.equal(c.commits,undefined);assert.equal(c.durable.employees.length,1);
  c.input='Name,Surname,PID,Phone,Code,Position,Hire,Salary,Rate\nA,B,00777777777,,A,"Consultant, PM",2024-02-29,100,48';
  assert.equal(c.parseImport()[0].pos,'Consultant, PM');assert.equal(c.parseImport()[0].errs.length,0);
});
test('duplicate, invalid quoted and ambiguous lines block the whole import',async()=>{
  const {c,button}=setup();
  c.input=sample+'\n'+sample;assert(c.parseImport().every(r=>r.errs.some(x=>x.includes('დუბლ'))));await c.doImport();
  c.input=sample.replace('";2024',';2024');c.previewImport();assert.equal(button.disabled,true);
  c.col.units.push({id:'branch2',name:'ფილიალი მეორე'});c.input=sample.replace(';;A;',';;ფილ;');assert(c.parseImport()[0].errs.length);
  assert.equal(c.commits,undefined);
});
test('transaction failure leaves positions, employees and audit intact; retry commits once for two hires',async()=>{
  const {c}=setup();c.input=sample+'\n'+sample.replace('00111111111','00222222222');
  const before=JSON.stringify(c.durable);
  c.previewImport();c.fail=true;await c.doImport();assert.equal(JSON.stringify(c.durable),before);assert.equal(c.col.positions.length,0);assert.equal(c.destination,undefined);
  c.fail=false;await Promise.all([c.doImport(),c.doImport()]);
  assert.equal(c.durable.audit.length,1);assert.equal(c.durable.positions.length,1);assert.equal(c.durable.employees.length,3);
  const e=c.durable.employees[1];assert.match(e.id,/^imp_[a-f0-9]{32}$/);assert.equal(e.managerId,'actor');assert.equal(e.workRate,37.5);
  assert.equal(e.positionId,c.durable.employees[2].positionId);assert.equal(c.destination,'employees');
  await c.doImport();assert.equal(c.durable.audit.length,1);
});
test('current and durable roles are checked; a PID added after preview blocks concurrent creation',async()=>{
  const {c}=setup();c.input=sample;c.S.me.role='employee';await c.doImport();assert.equal(c.commits,undefined);
  c.S.me.role='admin';c.S.viewAs=true;await c.doImport();assert.equal(c.commits,undefined);
  c.S.viewAs=false;c.durable.users[0].role='manager';c.previewImport();await c.doImport();assert.equal(c.durable.positions.length,0);
  c.durable.users[0].role='admin';c.previewImport();c.durable.employees.push({id:'concurrent',pid:'00111111111'});await c.doImport();
  assert.equal(c.durable.positions.length,0);assert.equal(c.durable.employees.length,2);assert.equal(c.durable.audit.length,0);
});
test('selecting a file invalidates the old preview immediately and late file reads cannot replace the current file',async()=>{
  const {c,button,readers,choose}=setup();
  c.input=sample.replace('ანა','წინა');c.previewImport();assert.equal(button.disabled,false);
  choose(sample.replace('ანა','პირველი'));assert.equal(button.disabled,true);
  await c.doImport();assert.equal(c.commits,undefined);
  choose(sample.replace('ანა','ბოლო'));assert.equal(readers[0].readyState,2);
  readers[1].load();readers[0].load();
  assert.match(c.input,/ბოლო/);assert.equal(button.disabled,false);
  await c.doImport();assert.equal(c.durable.employees[1].firstName,'ბოლო');
});
test('failed, aborted, cancelled and unsupported files never re-enable import for an earlier preview',async()=>{
  const {c,button,readers,choose,picker,out}=setup();
  for(const event of ['onerror','onabort']){
    c.input=sample;c.previewImport();choose(sample);readers.at(-1)[event]();
    assert.equal(button.disabled,true);assert.equal(c.input,'');assert.match(out.textContent,/ვერ წაიკითხა/);
    await c.doImport();assert.equal(c.commits,undefined);
  }
  c.input=sample;c.previewImport();choose(sample,'wrong.xlsx');
  assert.equal(button.disabled,true);assert.equal(c.input,'');assert.match(out.textContent,/CSV/);
  c.input=sample;c.previewImport();c.cancelImportFile(picker);
  assert.equal(c.input,sample);assert.equal(button.disabled,true);await c.doImport();assert.equal(c.commits,undefined);
  c.previewImport();await c.doImport();assert.equal(c.durable.employees.length,2);
});
test('pasted edits and programmatic draft changes require a matching preview on the current form',async()=>{
  const {c,box,button,readers,choose}=setup();
  assert.match(c.EXTRA_VIEWS.import(),/oninput="importTextChanged\(this\)"/);
  choose(sample);box.value=sample.replace('ანა','ჩასმული');c.importTextChanged(box);readers[0].load();
  assert.match(box.value,/ჩასმული/);assert.equal(button.disabled,true);
  c.previewImport();assert.equal(button.disabled,false);box.value=sample.replace('ანა','შეცვლილი');
  await c.doImport();assert.equal(c.commits,undefined);assert.equal(button.disabled,true);
  c.previewImport();
  const lookup=c.document.getElementById;c.document.getElementById=id=>id==='imp'?{value:c.input}:lookup(id);
  await c.doImport();assert.equal(c.commits,undefined);
});
test('editing even to identical text while an import is pending invalidates its transaction permission',async()=>{
  const {c,box}=setup();c.input=sample;c.previewImport();
  let started,release;
  const pending=new Promise(resolve=>{started=resolve;});const paused=new Promise(resolve=>{release=resolve;});
  const commit=c.commitHRWorkspace;c.commitHRWorkspace=async(...args)=>{started();await paused;return commit(...args);};
  const operation=c.doImport();await pending;box.value=sample;c.importTextChanged(box);release();await operation;
  assert.equal(c.durable.employees.length,1);assert.equal(c.durable.audit.length,0);
  c.previewImport();await c.doImport();assert.equal(c.durable.employees.length,2);
});
test('card-directory XLSX uses dossier filters and cross-filter selection with role and unit boundaries',async()=>{
  const {c}=setup();captureWorkbook(c);c.S.view='people';c.S.q='internal-a';
  c.col.employees=[{id:'one',firstName:'=Test',lastName:'A',status:'active',tabelNo:'internal-a',pid:'00111111111',unitId:'branch',positionId:'p'},
                   {id:'two',firstName:'Other',lastName:'B',status:'active',pid:'00222222222',unitId:'elsewhere',positionId:'p2'}];
  await c.exportCsv('employees');assert.match(c.workbook.name,/\.xlsx$/);assert.match(c.workbook.xml,/00111111111/);assert.match(c.workbook.xml,/=Test A/);
  assert.doesNotMatch(c.workbook.xml,/<f>|00222222222/);
  c.S.selEmp.add('two');await c.exportCsv('employees');assert.match(c.workbook.xml,/00222222222/);assert.doesNotMatch(c.workbook.xml,/00111111111/);
  c.S.mgUnit='branch';delete c.workbook;await c.exportCsv('employees');assert.equal(c.workbook,undefined);
  c.S.mgUnit='';c.S.me.role='manager';c.S.q='';c.S.selEmp.clear();c.settings=()=>({dossierEnabled:false});
  await c.exportCsv('employees');assert.match(c.workbook.xml,/00111111111/);assert.doesNotMatch(c.workbook.xml,/ტელეფონი|00222222222/);
  c.S.me.role='employee';delete c.workbook;await c.exportCsv('employees');assert.equal(c.workbook,undefined);
});
test('generic tables produce XLSX with actual numeric cells; bank keeps the original CSV columns and escaped text',async()=>{
  const {c}=setup();captureWorkbook(c);
  const cell=(tag,text,num=false)=>({textContent:text,tagName:tag,querySelector:()=>null,classList:{contains:k=>k==='r'&&num}});
  const tr=cells=>({cells});const header=tr([cell('TH','თანამშრომელი'),cell('TH','საათი')]);
  const row=tr([cell('TD','ანა "ტესტი"'),cell('TD','8.5',true)]);
  const table={tHead:{rows:[header]},tBodies:[{rows:[row]}],closest:()=>null,parentElement:{closest:()=>null}};
  c.document.querySelector=()=>({querySelectorAll:()=>[table]});await c.exportCsv('timesheet');
  assert.equal(c.workbook.name,'timesheet_2026-11.xlsx');assert.match(c.workbook.xml,/<v>8.5<\/v>/);
  c.saveFile=(name,data,type)=>{c.bank={name,data,type};};await c.exportCsv('payroll_bank');
  assert.equal(c.bank.name,'payroll_bank_2026-11.csv');assert.equal(c.bank.data,'\uFEFF"თანამშრომელი";"საათი"\r\n"ანა ""ტესტი""";"8.5"');
});

test('payroll and timesheet Excel store GEL numbers for arithmetic, retain IDs and free text, and preserve bank CSV formatting',async()=>{
  const {c}=setup();captureWorkbook(c);
  const moneyLine=source('original-01.js').split('\n').find(line=>line.startsWith('const money='));
  vm.runInContext(moneyLine+';globalThis.amounts=[money(1250.5),money(-12345.67),money(0)]',c);
  const head=['დარიცხული','ხელზე','ბონუსი','შიდა კოდი','დაქვითვა'];
  const cell=(tag,text,i)=>({tagName:tag,textContent:text,cellIndex:i,dataset:{label:head[i]},querySelector:()=>null,classList:{contains:k=>k==='r'}});
  const row=(tag,values)=>({cells:Array.from(values,(v,i)=>cell(tag,v,i))});
  const values=[...c.amounts,'123456','25,00 ₾ (კორექტირება)'];
  const tbl={tHead:{rows:[row('TH',head)]},tBodies:[{rows:[row('TD',values)]}],closest:()=>null};
  c.document.querySelector=()=>({querySelectorAll:()=>[tbl]});
  for(const name of ['payroll_sheet','timesheet']){
    await c.exportCsv(name);
    assert.match(c.workbook.xml,/<c r="A2"[^>]*><v>1250.5<\/v>/);
    assert.match(c.workbook.xml,/<c r="B2"[^>]*><v>-12345.67<\/v>/);
    assert.match(c.workbook.xml,/<c r="C2"[^>]*><v>0<\/v>/);
    assert.match(c.workbook.xml,/<c r="D2"[^>]*t="inlineStr"[^>]*><is><t[^>]*>123456</);
    assert.match(c.workbook.xml,/<c r="E2"[^>]*t="inlineStr"[^>]*><is><t[^>]*>25,00 ₾ \(კორექტირება\)</);
  }
  c.saveFile=(name,data)=>{c.csv=data};await c.exportCsv('payroll_bank');assert(c.csv.includes('"'+c.amounts[1]+'"'));
});
