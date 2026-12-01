/* Employee read-only entry. Uses the exact same dossierRecords as administration. */
(function(){
'use strict';
const previousProfile=profileView;
function allowed(){return !!(S.me&&S.emp&&S.workspace!=='admin'&&!S.viewAs&&S.me.employeeId===S.emp.id&&settings().dossierEnabled!==false);}
window.employeeAssetHistory=function(){
 if(!allowed()||typeof dossierAssetHistoryHtml!=='function')return;
 const employee=empOf(S.emp.id);if(!employee)return;
 openModal('<section class="employee-assets"><h2>ჩემზე გაცემული ნივთები და ისტორია</h2><p>გაცემისა და დაბრუნების იგივე ჩანაწერები, რომლებიც ადმინისტრაციას აქვს. ნახვა შეგიძლიათ; შეცვლა მხოლოდ უფლებამოსილ ადმინისტრატორს შეუძლია.</p>'+dossierAssetHistoryHtml(employee.id)+'<div style="margin-top:16px"><button type="button" class="btn" onclick="closeModal()">დახურვა</button></div></section>');
};
profileView=function(){const html=previousProfile.apply(this,arguments);if(!allowed())return html;const e=empOf(S.emp.id);if(!e)return html;const count=(e.dossierRecords||[]).filter(r=>r.recordType==='asset_issue'||r.recordType==='asset_return').length;return html+'<section class="card employee-assets-entry" style="margin-top:14px"><h2>ჩემი ნივთები და გადაბარების ისტორია</h2><p>ვინ, რა, როდის და რატომ გადმოგცათ ან ჩაიბარა. მდგომარეობა, რაოდენობა, აქსესუარები და ფოტოები ერთ ისტორიაში.</p><button type="button" class="btn primary" onclick="employeeAssetHistory()">ჩემი ისტორიის ნახვა · '+count+' ჩანაწერი</button></section>';};
window.__employeeAssetHistoryTest={allowed};
})();
