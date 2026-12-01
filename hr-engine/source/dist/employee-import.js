/* HR employee import. The file and pasted-text paths use the same preview and commit. */
(()=>{
'use strict';
const blank=v=>String(v??'').trim();
const lower=v=>blank(v).toLowerCase();
function detectSeparator(raw){
  const counts={',':0,';':0,'\t':0};let quoted=false;
  for(let i=0;i<raw.length;i++){
    const c=raw[i];if(c==='"'){if(quoted&&raw[i+1]==='"'){i++;continue;}quoted=!quoted;}
    if(!quoted){if(c==='\r'||c==='\n')break;if(Object.hasOwn(counts,c))counts[c]++;}
  }
  return ['\t',';',','].sort((a,b)=>counts[b]-counts[a])[0];
}
function csvRows(raw){
  raw=String(raw??'').replace(/^\uFEFF/,'');if(!raw.trim())return [];
  const sep=detectSeparator(raw.trimStart());const rows=[];
  let row=[],field='',quoted=false,closed=false,invalid=false,line=1,start=1;
  function put(){row.push(field.trim());field='';closed=false;}
  function end(){put();if(row.some(Boolean)||invalid)rows.push({fields:row,line:start,invalid});row=[];invalid=false;start=line+1;}
  for(let i=0;i<raw.length;i++){
    const c=raw[i];
    if(quoted){
      if(c==='"'){if(raw[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}
      else if(c==='\r'||c==='\n'){if(c==='\r'&&raw[i+1]==='\n')i++;field+='\n';line++;}else field+=c;
      continue;
    }
    if(c===sep){put();continue;}
    if(c==='\r'||c==='\n'){if(c==='\r'&&raw[i+1]==='\n')i++;end();line++;continue;}
    if(c==='"'){if(!closed&&!field.trim()){quoted=true;field='';}else{invalid=true;field+=c;}continue;}
    if(closed){if(c!==' ')invalid=true;continue;}
    field+=c;
  }
  if(quoted)invalid=true;
  if(row.length||field||closed||invalid)end();
  return rows;
}
const headers=[
 ['სახელი','name','firstname','first_name','first name'],
 ['გვარი','last','lastname','last_name','last name','surname'],
 ['პირადი ნომერი','პ/ნ','id','pid','personal id'],
 ['ტელეფონი','phone'],
 ['ობიექტის კოდი','ობიექტი','code','unit'],
 ['თანამდებობა','position','role'],
 ['დანიშვნა','დანიშვნის თარიღი','hire','hiredate','hire date'],
 ['ხელფასი','salary'],
 ['განაკვეთი','rate','workrate','work rate']
];
function validDate(s){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
  const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;
}
function parseNum(s,defaultValue){
  if(!s)return defaultValue;
  return /^\d+(?:[.,]\d+)?$/.test(s)?Number(s.replace(',','.')):NaN;
}
function parse(raw,source,today){
  const rows=csvRows(raw);
  if(!rows.length)return [];
  let headerBad=false, headerLine=1;
  if(headers[0].includes(lower(rows[0].fields[0]))||headers[1].includes(lower(rows[0].fields[1]))){
    const {fields,invalid,line}=rows.shift();headerLine=line;
    headerBad=invalid||fields.length!==9||headers.some((aliases,j)=>!aliases.includes(lower(fields[j])));
  }
  if(headerBad&&!rows.length)return [{i:headerLine,fn:'',ln:'',hire:today,sal:'',rate:'',errs:['სვეტების სათაურები არ ემთხვევა შაბლონს']}];
  const units=source.units||[],positions=source.positions||[],employees=source.employees||[];
  const existing=new Set(employees.map(e=>blank(e.pid)).filter(Boolean));
  const counts=new Map();for(const {fields} of rows){const p=blank(fields[2]);if(p)counts.set(p,(counts.get(p)||0)+1);}
  return rows.map(({fields:c,line,invalid})=>{
    const [fn='',ln='',pid='',phone='',code='',pos='',hire='',salRaw='',rateRaw='']=c;
    const errs=[];
    if(headerBad)errs.push('სვეტების სათაურები არ ემთხვევა შაბლონს');
    if(invalid||c.length<6||c.slice(9).some(Boolean))errs.push('CSV ფორმატი ან სვეტების რაოდენობა');
    if(!fn||!ln)errs.push('სახელი/გვარი');
    if(pid&&!/^\d{11}$/.test(pid))errs.push('პ/ნ 11 ციფრი');
    if(pid&&existing.has(pid))errs.push('პ/ნ უკვე არსებობს');
    if(pid&&counts.get(pid)>1)errs.push('პ/ნ დუბლირებულია');
    if(phone&&(!/^\+?[\d\s()\-]+$/.test(phone)||phone.replace(/\D/g,'').length<9||phone.replace(/\D/g,'').length>15))errs.push('ტელეფონი');
    const byCode=units.filter(u=>code&&lower(u.code)===lower(code));
    const byName=units.filter(u=>code&&lower(u.name)===lower(code));
    const candidates=byCode.length?byCode:byName.length?byName:units.filter(u=>code&&lower(u.name).includes(lower(code)));
    const unit=candidates.length===1?candidates[0]:null;
    if(!unit)errs.push('ობიექტის ზუსტი კოდი/სახელი ვერ მოიძებნა');
    const p=unit?positions.find(p=>p.unitId===unit.id&&lower(p.name)===lower(pos)):null;
    if(!pos)errs.push('თანამდებობა');
    if(hire&&!validDate(hire))errs.push('თარიღი YYYY-MM-DD');
    const sal=parseNum(salRaw,0),rate=parseNum(rateRaw,40);
    if(!Number.isFinite(sal)||sal<0)errs.push('ხელფასი');
    if(!Number.isFinite(rate)||rate<=0||rate>48)errs.push('განაკვეთი (0-ზე მეტი, მაქსიმუმ 48 სთ)');
    return {i:line,fn,ln,pid,phone,u:unit,p,pos,hire:hire||today,sal:Number.isFinite(sal)?sal:salRaw,rate:Number.isFinite(rate)?rate:rateRaw,errs};
  });
}
const mayImport=()=>!!S.emp&&!!S.me&&!S.readOnly&&!S.viewAs&&S.workspace==='admin'&&isAdmin()&&(S.view==='import'||(S.view==='settings'&&S.tab.settings==='import'));
let pendingRead=null, review=null, importing=false;
const inputBox=()=>document.getElementById('imp');
function status(message){
  const out=document.getElementById('imp-out'),button=document.getElementById('impgo');
  if(out)out.textContent=message;
  if(button)button.disabled=true;
}
function invalidate(){
  review=null;
  const previous=pendingRead;
  pendingRead=null;
  if(previous?.reader.readyState===1)previous.reader.abort();
}
window.importTextChanged=function(box){
  if(box!==inputBox())return;
  invalidate();
  const picker=document.getElementById('impf');
  if(picker)picker.value='';
  status(box.value.trim()?'ტექსტი შეიცვალა. დააჭირეთ „შემოწმებას“.':'');
};
window.cancelImportFile=function(picker){
  if(picker!==document.getElementById('impf'))return;
  invalidate();
  picker.value='';
  status(inputBox()?.value.trim()?'ფაილის არჩევა გაუქმდა. ჩასმული ტექსტის იმპორტამდე დააჭირეთ „შემოწმებას“.':'ფაილის არჩევა გაუქმდა. აირჩიეთ ფაილი ან ჩასვით ტექსტი.');
};
readImportFile=function(picker){
  const box=inputBox();
  if(!box||picker!==document.getElementById('impf'))return;
  invalidate();
  box.value='';
  const file=picker.files[0];
  if(!file){cancelImportFile(picker);return;}
  if(file.size>2*1024*1024||!/\.(csv|txt|tsv)$/i.test(file.name)){
    picker.value='';
    status('აირჩიეთ CSV, TXT ან TSV ფაილი. მაქსიმალური ზომაა 2 მბ.');
    return;
  }
  const reader=new FileReader();
  const current={reader,box,actor:S.emp?.id,account:S.me?.id};
  pendingRead=current;
  status('ფაილი იკითხება…');
  function finish(ok){
    if(pendingRead!==current)return;
    pendingRead=null;
    if(box!==inputBox()||picker!==document.getElementById('impf')||!mayImport()||
       S.emp.id!==current.actor||S.me.id!==current.account)return;
    if(!ok){picker.value='';status('ფაილი ვერ წაიკითხა. აირჩიეთ თავიდან ან ჩასვით ტექსტი.');return;}
    box.value=reader.result;
    previewImport();
  }
  reader.onload=()=>finish(true);
  reader.onerror=reader.onabort=()=>finish(false);
  try{reader.readAsText(file);}catch(error){finish(false);}
};
parseImport=function(){return parse(val('imp'),col,todayISO())};
previewImport=function(){
  const box=inputBox(),out=document.getElementById('imp-out'),goButton=document.getElementById('impgo');
  if(!box||!out||!goButton||pendingRead?.box===box)return;
  invalidate();
  const raw=val('imp'),day=todayISO(),rows=parse(raw,col,day);
  const bad=rows.filter(r=>r.errs.length).length;
  out.innerHTML=table(['#','სახელი','ობიექტი','თანამდებობა','დანიშვნა','ხელფასი','განაკვეთი','შეცდომა'],rows.map(r=>`<tr><td>${r.i}</td><td>${esc((r.fn||'')+' '+(r.ln||''))}</td><td>${esc(r.u?.name||'—')}</td><td>${esc(r.p?.name||r.pos||'—')}</td><td>${esc(r.hire||'—')}</td><td>${esc(String(r.sal??''))}</td><td>${esc(String(r.rate??''))}</td><td>${r.errs.length?`<span class="pill bad">${esc(r.errs.join(', '))}</span>`:'<span class="pill ok">OK</span>'}</td></tr>`))+ `<div class="help">${rows.length} ჩანაწერი, ${bad} შეცდომით. ${bad?'გაასწორეთ შეცდომები; არცერთი ჩანაწერი არ ჩაიწერება.':'ცარიელი არჩევითი ველები: ხელფასი 0, განაკვეთი 40, დანიშვნა დღეს.'}</div>`;
  if(mayImport()&&rows.length&&!bad)review={raw,day,rows,box,actor:S.emp.id,account:S.me.id};
  goButton.disabled=!review||importing;
};
// Stable, opaque IDs let concurrent provider transactions contend on the same newly
// imported PID or position. Blank PIDs continue to represent distinct employees.
async function importId(kind,key){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([kind,key])));
  return kind+'_'+Array.from(new Uint8Array(bytes).slice(0,16),b=>b.toString(16).padStart(2,'0')).join('');
}
const positionKey=r=>JSON.stringify([r.u.id,lower(r.pos)]);
doImport=async function(){
  if(importing||!mayImport()||pendingRead?.box===inputBox())return;
  const approved=review;
  if(!approved||approved.box!==inputBox()||approved.raw!==val('imp')||
     approved.actor!==S.emp.id||approved.account!==S.me.id){
    invalidate();status('იმპორტამდე დააჭირეთ „შემოწმებას“.');return;
  }
  const {raw,day,rows:reviewed,actor,account}=approved,byName=empName(S.emp);
  const guard=()=>review===approved&&approved.box===inputBox()&&mayImport()&&
    S.emp.id===actor&&S.me.id===account&&val('imp')===raw;
  importing=true;
  const goButton=document.getElementById('impgo');
  if(goButton)goButton.disabled=true;
  try{
    const employeeIds=await Promise.all(reviewed.map(r=>r.pid?importId('imp',r.pid):uid()));
    const positionKeys=[...new Set(reviewed.map(positionKey))];
    const positionIds=new Map(await Promise.all(positionKeys.map(async k=>[k,await importId('pos',k)])));
    const auditId=uid(),at=new Date().toISOString();
    const unitIds=new Set(reviewed.map(r=>r.u.id));
    const positionIdsToRead=new Set(reviewed.flatMap(r=>r.p?[r.p.id]:[]));
    const reads=[['users',account],['employees',actor],['settings','main'],
      ...[...unitIds].map(id=>['units',id]),...[...positionIdsToRead].map(id=>['positions',id])];
    const managerIds=new Set(col.employees.filter(e=>unitIds.has(e.unitId)&&e.status==='active').map(e=>e.id));
    for(const u of col.users)if(u.role==='admin'||(u.role!=='employee'&&managerIds.has(u.employeeId))){
      reads.push(['users',u.id],['employees',u.employeeId]);
    }
    const inserted=await commitHRWorkspace(['positions','employees','audit'],snapshot=>{
      const sourceUser=snapshot.users?.find(u=>u.id===account);
      const sourceActor=snapshot.employees.find(e=>e.id===actor);
      if(sourceUser?.employeeId!==actor||sourceUser.role!=='admin'||sourceUser.active===false||
         !['active','decret'].includes(sourceActor?.status))throw Error('import permission changed');
      const rows=parse(raw,snapshot,day);
      if(rows.length!==reviewed.length||rows.some((r,i)=>r.errs.length||r.u.id!==reviewed[i].u.id))
        throw Error('import changed');
      const users=snapshot.users||[],adminId=users.find(u=>u.role==='admin')?.employeeId;
      const managers=new Set(users.filter(u=>u.role!=='employee').map(u=>u.employeeId));
      const managerByUnit=new Map();
      const activeManagers=snapshot.employees.filter(e=>e.status==='active'&&managers.has(e.id))
        .sort((a,b)=>(a.lastName||'').localeCompare(b.lastName||'','ka')||(a.firstName||'').localeCompare(b.firstName||'','ka'));
      for(const e of activeManagers)if(!managerByUnit.has(e.unitId))managerByUnit.set(e.unitId,e.id);
      const positions=new Map();
      for(const position of snapshot.positions){
        const key=JSON.stringify([position.unitId,lower(position.name)]);
        if(!positions.has(key))positions.set(key,position);
      }
      const occupiedPositions=new Set(snapshot.positions.map(p=>p.id));
      const occupiedEmployees=new Set(snapshot.employees.map(e=>e.id));
      const months=snapshot.settings?.find(s=>s.id==='main')?.probationMonths??6;
      const created=rows.map((r,i)=>{
        const key=positionKey(r);
        let p=positions.get(key);
        if(!p){
          const id=positionIds.get(key);
          if(!id||occupiedPositions.has(id))throw Error('position conflict');
          p={id,name:r.pos,unitId:r.u.id,count:1,salary:r.sal};
          positions.set(key,p);occupiedPositions.add(id);snapshot.positions.push(p);
        }
        const id=employeeIds[i];
        if(occupiedEmployees.has(id))throw Error('employee conflict');
        occupiedEmployees.add(id);
        return {id,firstName:r.fn,lastName:r.ln,pid:r.pid,phone:r.phone,email:'',unitId:r.u.id,positionId:p.id,managerId:managerByUnit.get(r.u.id)||adminId||null,hireDate:r.hire,contractType:'open',contractEnd:'',workRate:r.rate,salary:r.sal,iban:'',attrs:[],status:'active',birthDate:'',probationEnd:addMonths(r.hire,months)};
      });
      for(const employee of created)snapshot.employees.push(employee);
      if(snapshot.audit.some(a=>a.id===auditId))throw Error('audit conflict');
      snapshot.audit.push({id:auditId,at,by:actor,byName,action:'emp.import',detail:created.length+' თანამშრომელი'});
      return created;
    },guard,reads);
    // Match the existing employee-created follow-up only after durable success.
    if(!S._smsMute&&!S._imp&&typeof smsOnSave==='function')for(const e of inserted){
      Promise.resolve().then(()=>smsOnSave('employees',e.id,null,e)).catch(error=>console.warn('sms',error));
    }
    if(guard()){review=null;toast(inserted.length+' თანამშრომელი დაემატა');go('employees');}
  }catch(error){
    if(guard())toast('იმპორტი ვერ დასრულდა. გადაამოწმეთ ფაილი და სცადეთ ხელახლა.');
  }finally{
    importing=false;
    if(goButton&&review&&review.box===inputBox()&&goButton===document.getElementById('impgo'))goButton.disabled=!mayImport();
  }
};
})();
