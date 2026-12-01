/* Additive employee-list filters. Only the synchronous renderer sees a filtered pool;
 * the original collection and query are restored before any action can run. */
(function(){
'use strict';
const previousView=employeesView, previousSelect=list_selAll, previousExport=exportCsv;
const enabled=()=>!!(S.me&&isAdmin()&&!S.viewAs&&S.workspace==='admin'&&settings().dossierEnabled!==false);
const normalize=v=>String(v==null?'':v).toLocaleLowerCase('ka-GE').trim();
const filters=()=>S.dossierEmployeeFilters||{};
const status=()=>S.tab.emp&&S.tab.emp!=='all'?S.tab.emp:'active';
function matches(e,withStatus){
 const f=filters(),q=normalize(S.q),digits=q.replace(/\D/g,'');
 const searchable=[empName(e),e.pid,e.phone,e.tabelNo,e.cardNo,e.internalCode,e.employeeCode,e.id,unitName(e.unitId),posName(e.positionId)].map(normalize).join(' ');
 const phone=String(e.phone||'').replace(/\D/g,'');
 const queryMatch=!q||searchable.includes(q)||(digits.length>=3&&/^[+\d\s()-]+$/.test(q)&&phone.includes(digits));
 return queryMatch&&(!S.empUnit||e.unitId===S.empUnit)&&(!f.position||e.positionId===f.position)&&(!f.manager||e.managerId===f.manager)&&(!f.from||(e.hireDate&&e.hireDate>=f.from))&&(!f.to||(e.hireDate&&e.hireDate<=f.to))&&(!withStatus||e.status===status());
}
function filterMarkup(all){
 const f=filters(),managers=[...new Set(all.map(e=>e.managerId).filter(Boolean))].map(id=>all.find(e=>e.id===id)).filter(Boolean).sort((a,b)=>empName(a).localeCompare(empName(b),'ka'));
 const option=(id,label,current)=>'<option value="'+esc(id)+'" '+(id===current?'selected':'')+'>'+esc(label)+'</option>';
 return '<section class="dossier-list-filters" aria-label="თანამშრომლების დამატებითი ფილტრები"><label>პოზიცია<select onchange="dossierEmployeeFilter(\'position\',this.value)">'+option('','ყველა პოზიცია',f.position)+(col.positions||[]).map(p=>option(p.id,p.name,f.position)).join('')+'</select></label><label>უშუალო ხელმძღვანელი<select onchange="dossierEmployeeFilter(\'manager\',this.value)">'+option('','ყველა ხელმძღვანელი',f.manager)+managers.map(e=>option(e.id,empName(e),f.manager)).join('')+'</select></label><label>მიღების თარიღი — დან<input type="date" value="'+esc(f.from||'')+'" onchange="dossierEmployeeFilter(\'from\',this.value)"></label><label>მიღების თარიღი — მდე<input type="date" value="'+esc(f.to||'')+'" onchange="dossierEmployeeFilter(\'to\',this.value)"></label><button type="button" class="btn" onclick="dossierClearEmployeeFilters()">ყველა ფილტრის გასუფთავება</button></section>'+(f.from&&f.to&&f.from>f.to?'<p class="alert warn">საწყისი თარიღი ბოლო თარიღზე გვიანაა. შეცვალეთ დიაპაზონი.</p>':'');
}
window.dossierEmployeeFilter=function(key,value){if(!enabled()||!['position','manager','from','to'].includes(key))return;S.dossierEmployeeFilters={...filters(),[key]:value};S._evMore={};render()};
window.dossierClearEmployeeFilters=function(){if(!enabled())return;S.dossierEmployeeFilters={};S.q='';S.empUnit='';S.tab.emp='active';S._evMore={};render()};
employeesView=function(){
 if(!enabled())return previousView.apply(this,arguments);
 const all=col.employees,query=S.q,markup=filterMarkup(all);let html;
 try{col.employees=all.filter(e=>matches(e,false));S.q='';html=previousView.apply(this,arguments)}finally{col.employees=all;S.q=query}
 // Keep the user's query visible even though the old renderer's narrow search is bypassed.
 html=html.replace(/(<input\b[^>]*\bid="eq"[^>]*\bvalue=")[^"]*(")/,(_,before,after)=>before+esc(query||'')+after);
 html=html.replace('placeholder="სახელი, პ/ნ ან თანამდებობა"','placeholder="სახელი, პ/ნ, ტელეფონი, შიდა კოდი ან თანამდებობა"');
 html=html.replace('<div class="ev-st3">',markup+'<div class="ev-st3">');
 html=html.replace("S.q='';S.empUnit='';S.tab.emp='active';render()","dossierClearEmployeeFilters()");
 return html;
};
list_selAll=function(on){if(!enabled())return previousSelect.apply(this,arguments);S.selEmp=S.selEmp||new Set();col.employees.filter(e=>employeeListScope(e)&&matches(e,true)).forEach(e=>on?S.selEmp.add(e.id):S.selEmp.delete(e.id));render()};
exportCsv=async function(what){
 if(what!=='employees')return previousExport.apply(this,arguments);
 if(!S.me||!S.emp||S.viewAs||S.workspace!=='admin'||!isMgr()||
   !(S.view==='employees'||(S.view==='people'&&S.tab.people==='list'))||
   (!isAdmin()&&!V3NAV(0,0).some(([key])=>key==='people')))return;
 const dossier=enabled(),selected=S.selEmp&&S.selEmp.size?S.selEmp:null;
 const records=col.employees.filter(e=>employeeListScope(e)&&(selected?selected.has(e.id):
   dossier?matches(e,true):e.status===status()&&employeeListMatches(e)));
 if(!records.length){toast('საექსპორტო თანამშრომლები არ არის');return;}
 records.sort((a,b)=>unitName(a.unitId).localeCompare(unitName(b.unitId))||empName(a).localeCompare(empName(b)));
 const fields=dossier?['სახელი და გვარი','პირადი ნომერი','ტელეფონი','შიდა კოდი','ობიექტი','პოზიცია','ხელმძღვანელი','მიღების თარიღი','სტატუსი']:
   ['სახელი და გვარი','პირადი ნომერი','ობიექტი','პოზიცია','ხელმძღვანელი','მიღების თარიღი','სტაჟი','სტატუსი'];
 const labels={active:'აქტიური',decret:'დეკრეტში',terminated:'გათავისუფლებული'};
 const rows=records.map(e=>{
   const details=[unitName(e.unitId),posName(e.positionId),empName(empOf(e.managerId)),e.hireDate||''];
   const statusLabel=labels[e.status]||e.status||'';
   if(dossier)return [empName(e),String(e.pid||''),String(e.phone||''),String(e.tabelNo||e.internalCode||e.employeeCode||e.id),...details,statusLabel];
   const months=e.hireDate?monthsBetween(e.hireDate,todayISO()):null;
   return [empName(e),String(e.pid||''),...details,months===null?'':Math.floor(months/12)+' წ '+(months%12)+' თვ',statusLabel];
 });
 try{return dossierDownloadXlsx([fields,...rows],'employees_'+todayISO()+'.xlsx','თანამშრომლები');}
 catch(error){toast('ფაილის ჩამოტვირთვა ვერ მოხერხდა');}
};
const css=document.createElement('style');css.textContent='.dossier-list-filters{display:flex;flex-wrap:wrap;align-items:end;gap:10px;margin:12px 0}.dossier-list-filters label{display:flex;flex-direction:column;gap:6px;flex:1 1 180px;min-width:0;font-size:13px}.dossier-list-filters input,.dossier-list-filters select{width:100%;min-height:40px;box-sizing:border-box}.dossier-list-filters button{min-height:40px}@media(max-width:560px){.dossier-list-filters label{flex-basis:calc(50% - 10px)}.dossier-list-filters button{width:100%}}';document.head.appendChild(css);
window.__dossierSearchTest={matches};
})();
