/* Local review integration. UI visibility is NOT production authorization. */
(function(){
'use strict';
const KEY='vacancies';
const jobIcon='<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18M10 12v3h4v-3"/>';
ICONS[KEY]=I(jobIcon);
if(typeof GICONS!=='undefined')GICONS[KEY]=GI(jobIcon);
function allowed(){return !!(S.me && S.workspace==='admin' && (isAdmin() || (typeof rmCan==='function' && rmCan('vacancies'))));}
window.HRVacanciesReviewAllowed=allowed;
window.HRVacanciesDirectorPractice=location.pathname==='/hr/director-demo';
// Presentation only, behind the unchanged original local admin gate.
window.HRVacanciesReviewRole=function(){if(!allowed())return null;const id=settings().directorId;return typeof id==='string'&&id&&empOf(id)&&S.emp&&S.me.employeeId===S.emp.id&&S.emp.id===id?'director':'admin';};
function view(){
 if(!allowed())return '<div class="card"><h2>წვდომა შეზღუდულია</h2><p>ვაკანსიების მართვა მხოლოდ ადმინისტრატორის სივრცეშია ხელმისაწვდომი.</p></div>';
 return '<div class="page-head"><h1>ვაკანსიები</h1></div><p class="help">ვაკანსიები და განაცხადები ამ ბრაუზერში ინახება. საჯარო გამოქვეყნება ჯერ მიუწვდომელია.</p><iframe title="ვაკანსიების მართვა" src="private-careers/index.html?v=97#admin-vacancies" style="width:100%;height:85vh;border:0;border-radius:16px"></iframe>';
}
EXTRA_VIEWS[KEY]=view;
if(typeof V3MAP!=='undefined')V3MAP[KEY]=view;
if(typeof V3TITLE!=='undefined')V3TITLE[KEY]='ვაკანსიები';
if(typeof PH!=='undefined')PH[KEY]=['vacancies','ვაკანსიების მართვა'];
const previous=V3NAV;
V3NAV=function(p,u){const n=previous(p,u).filter(x=>x[0]!==KEY);if(allowed())n.push([KEY,'ვაკანსიები','']);return n;};
})();
