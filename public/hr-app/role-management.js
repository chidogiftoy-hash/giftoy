/* Custom roles & permissions (browser-local demo).
 * The admin defines manager-tier roles, picks which admin sections each role may use, and assigns
 * roles to employees. Base roles stay fixed: 'admin' = full access, 'employee' = personal space only.
 * Everything else is a manager-tier role whose section access is configured here.
 * NOTE: this is UI/navigation-level access control for the local simulation; a real system needs
 * server-enforced authorization. */
(function(){
'use strict';

/* Admin sections that can be granted to a role (nav key + label). 'home' is always on. */
var SECTIONS=[
  ['inbox','დასამტკიცებელი (მოთხოვნები)'],
  ['people','თანამშრომლები'],
  ['work','გრაფიკი და დრო'],
  ['board','დაფა'],
  ['chat','სამსახურებრივი ჩატი'],
  ['surveys','გამოკითხვები'],
  ['docs','დოკუმენტები'],
  ['reports','რეპორტები'],
  ['payroll','ხელფასები'],
  ['vacancies','ვაკანსიები'],
  ['registrations','რეგისტრაციები'],
  ['admin','პარამეტრები (admin პანელი)']
];
var SECTION_KEYS=SECTIONS.map(function(s){return s[0];});
/* sections only a full admin may ever use */
var ADMIN_ONLY={vacancies:1,registrations:1,admin:1,payroll:1};
/* default sections for the built-in 'manager' role */
var MANAGER_DEFAULT=['inbox','people','work','board','chat','surveys','docs','reports'];

function settingsObj(){try{return settings()||{};}catch(e){return {};}}
function customRoles(){var s=settingsObj();return Array.isArray(s.customRoles)?s.customRoles:[];}
function roleById(id){if(id==='admin'||id==='employee'||id==='manager')return null;return customRoles().find(function(r){return r.id===id;})||null;}
/* is this role id a manager-tier role (admin, manager, or a custom role)? */
function isManagerTier(id){return id==='admin'||id==='manager'||!!roleById(id);}
window.rmIsManagerTier=isManagerTier;
/* permitted section keys for a role id */
function permsOf(id){
  if(id==='admin')return SECTION_KEYS.slice();
  if(id==='employee')return [];
  if(id==='manager')return MANAGER_DEFAULT.slice();
  var r=roleById(id);return r&&Array.isArray(r.perms)?r.perms.slice():[];
}
window.rmPermsOf=permsOf;
/* the user's ACTUAL stored role id (raw, may be a custom role id) */
function rawRoleOf(){try{var u=byId('users',S.me&&S.me.id);return (u||S.me||{}).role||'';}catch(e){return (S.me&&S.me.role)||'';}}
window.rmRawRole=rawRoleOf;
function myRole(){return rawRoleOf();}
/* can the current user use this admin section? */
function rmCan(sectionKey){var id=myRole();if(id==='admin')return true;return permsOf(id).indexOf(sectionKey)>=0;}
window.rmCan=rmCan;
/* label for a role id */
function roleLabel(id){if(id==='admin')return 'ადმინისტრატორი';if(id==='manager')return 'მენეჯერი';if(id==='employee')return 'თანამშრომელი';var r=roleById(id);return r?r.name:id;}
window.rmRoleLabel=roleLabel;
/* all assignable roles (for dropdowns) */
function allRoles(){return [['employee','თანამშრომელი'],['manager','მენეჯერი'],['admin','ადმინისტრატორი']].concat(customRoles().map(function(r){return [r.id,r.name];}));}
window.rmAllRoles=allRoles;

/* ---- treat custom roles as manager-tier (without touching the stored role) ----
   canManage and applyWS are functions (reassignable). isMgr/isAdmin/role/realRole are const and
   must NOT be reassigned. We let a custom-role user enter the admin workspace (canManage) and, while
   there, present S.me.role as 'manager' (applyWS) so isMgr()/role()-gated manager content renders.
   S.me is a copy, so this never changes the stored user role; perms use the raw stored role. */
if(typeof canManage==='function'){var _canManage=canManage;window.canManage=canManage=function(){if(S.viewAs)return false;if(_canManage())return true;return !!roleById(rawRoleOf());};}
if(typeof applyWS==='function'){var _applyWS=applyWS;window.applyWS=applyWS=function(){_applyWS();try{if(S.me&&S.workspace==='admin'&&roleById(rawRoleOf())&&S.me.role!=='manager')S.me.role='manager';}catch(e){}};}

/* ---- nav filtering: keep only sections the role is allowed ---- */
/* map nav keys to their permission section key */
var NAV_PERM={inbox:'inbox',requests:'inbox',people:'people',team:'people',employees:'people',work:'work',board:'board',chat:'chat',workchat:'chat',surveys:'surveys',docs:'docs',reports:'reports',payroll:'payroll',payslip:'payroll',vacancies:'vacancies',registrations:'registrations',admin:'admin',settings:'admin',dletter:'admin'};
/* nav keys always visible regardless of role */
var ALWAYS={home:1,profile:1,notifications:1,search:1,selfsearch:1,__enteradmin:1,__exitadmin:1,roles:1};

if(typeof V3NAV==='function'){var _nav=V3NAV;window.V3NAV=V3NAV=function(p,u){
  var n=_nav(p,u);
  if(S.workspace!=='admin')return n;
  var id=myRole();
  /* only CUSTOM roles are filtered by their permissions; base admin/manager/employee are unchanged */
  if(!roleById(id))return n;
  var allowed=permsOf(id);
  return n.filter(function(item){
    var k=item[0];
    if(ALWAYS[k])return true;
    var pk=NAV_PERM[k];
    if(!pk)return true; /* unknown section: leave visible */
    return allowed.indexOf(pk)>=0;
  });
};}

/* ---- role management screen (full admins only) ---- */
function adminFull(){try{return isAdmin&&isAdmin()&&S.workspace==='admin'&&!S.viewAs;}catch(e){return false;}}
var KEY='roles';
var RICON='<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 11l-3 3-1.5-1.5"/>';
if(typeof ICONS!=='undefined')ICONS[KEY]=I(RICON);
if(typeof GICONS!=='undefined'&&typeof GI==='function')GICONS[KEY]=GI(RICON);

function usersByRole(id){return (col.users||[]).filter(function(u){return (u.role||'employee')===id;});}
function card(roleId,fixed){
  var perms=permsOf(roleId),count=usersByRole(roleId).length;
  var secTxt=roleId==='admin'?'ყველა განყოფილება':(roleId==='employee'?'მხოლოდ პირადი სივრცე':perms.map(function(k){var s=SECTIONS.find(function(x){return x[0]===k;});return s?s[1].replace(/ \(.*\)/,''):k;}).join(', ')||'არცერთი');
  return '<div class="card" style="margin:10px 0"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><strong>'+esc(roleLabel(roleId))+'</strong><span class="small muted">'+count+' თანამშრომელი</span></div>'+
    '<p class="small muted" style="margin:6px 0">წვდომა: '+esc(secTxt)+'</p>'+
    (fixed?'<p class="small muted">ფიქსირებული როლი</p>':'<div class="actions">'+button('რედაქტირება','rmRoleForm('+arg(roleId)+')')+button('წაშლა','rmRoleDelete('+arg(roleId)+')')+'</div>')+'</div>';
}
function button(label,fn){return '<button class="btn sm" type="button" onclick="'+fn+'">'+label+'</button>';}
function arg(v){return esc(JSON.stringify(String(v)));}

function view(){
  if(!adminFull())return '<div class="card"><h2>წვდომა შეზღუდულია</h2><p>როლების მართვა მხოლოდ ადმინისტრატორს შეუძლია.</p></div>';
  var crs=customRoles();
  var assign='<div class="card"><h2 style="margin:0 0 4px">როლის მინიჭება</h2><p class="small muted" style="margin:0 0 10px">აირჩიე თითოეული თანამშრომლის როლი. „ადმინისტრატორს" ყველა უფლება აქვს.</p>'+
    (col.users||[]).slice().sort(function(a,b){return (empName(empOf(a.employeeId))||'').localeCompare(empName(empOf(b.employeeId))||'','ka');}).map(function(u){
      var e=empOf(u.employeeId);var self=u.id===(S.me&&S.me.id);
      return '<div class="row" style="justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line)"><span>'+esc(empName(e)||u.username)+(self?' <span class="small muted">(შენ)</span>':'')+'</span>'+
        '<select '+(self?'disabled title="საკუთარ როლს ვერ შეცვლი"':'onchange="rmAssign('+arg(u.id)+',this.value)"')+'>'+allRoles().map(function(r){return '<option value="'+esc(r[0])+'" '+((u.role||'employee')===r[0]?'selected':'')+'>'+esc(r[1])+'</option>';}).join('')+'</select></div>';
    }).join('')+'</div>';
  return '<div class="page-head"><h1>როლები და უფლებები</h1></div>'+
    '<div class="card"><p class="small muted">შექმენი როლები და მონიშნე, რომელ განყოფილებებზე ექნება წვდომა. შემდეგ მიანიჭე თანამშრომლებს. „ადმინისტრატორი" ყველაფერს ხედავს; „თანამშრომელი" — მხოლოდ პირად სივრცეს.</p>'+
    '<div class="row" style="margin-top:8px">'+button('+ ახალი როლი','rmRoleForm(\'\')')+'</div></div>'+
    '<h2 style="margin:14px 0 4px">როლები</h2>'+card('admin',true)+card('manager',true)+crs.map(function(r){return card(r.id,false);}).join('')+card('employee',true)+
    '<h2 style="margin:18px 0 4px">მინიჭება</h2>'+assign;
}
EXTRA_VIEWS[KEY]=view;
if(typeof V3MAP!=='undefined')V3MAP[KEY]=view;
if(typeof V3TITLE!=='undefined')V3TITLE[KEY]='როლები';
if(typeof PH!=='undefined')PH[KEY]=[KEY,'როლები და უფლებები'];
/* add the Roles item to the admin nav (full admins only) */
if(typeof V3NAV==='function'){var _nav2=V3NAV;window.V3NAV=V3NAV=function(p,u){var n=_nav2(p,u).filter(function(x){return x[0]!==KEY;});if(adminFull())n.push([KEY,'როლები','']);return n;};}

var busy=false;
window.rmRoleForm=function(id){
  if(!adminFull())return;
  var r=id?roleById(id):null;if(id&&!r)return;
  var perms=r?(r.perms||[]):MANAGER_DEFAULT.slice();
  var checks=SECTIONS.map(function(s){var on=perms.indexOf(s[0])>=0;return '<label class="row" style="font-weight:400;gap:8px;padding:5px 0"><input type="checkbox" class="rm-perm" value="'+s[0]+'" '+(on?'checked':'')+' style="width:auto">'+esc(s[1])+(ADMIN_ONLY[s[0]]?' <span class="small muted">(ადმინ. განყ.)</span>':'')+'</label>';}).join('');
  openModal('<h2>'+(r?'როლის რედაქტირება':'ახალი როლი')+'</h2><div class="form">'+
    field('როლის სახელი','<input id="rm-name" maxlength="40" value="'+esc(r?r.name:'')+'" placeholder="მაგ.: ობიექტის მენეჯერი">','full')+
    '<div class="full"><h3 style="margin:8px 0 2px">წვდომა</h3><p class="small muted" style="margin:0 0 6px">მონიშნე, რომელ განყოფილებებს გამოიყენებს ეს როლი. მთავარი და პროფილი ყოველთვის ხელმისაწვდომია.</p>'+checks+'</div>'+
    '</div><div class="row" style="margin-top:14px">'+button('შენახვა','rmRoleSave('+arg(id||'')+')')+button('გაუქმება','closeModal()')+'</div>');
};
window.rmRoleSave=async function(id){
  if(!adminFull()||busy)return;
  var name=(val('rm-name')||'').trim();
  if(!name)return toast('მიუთითე როლის სახელი');
  var perms=[].slice.call(document.querySelectorAll('.rm-perm:checked')).map(function(x){return x.value;}).filter(function(k){return SECTION_KEYS.indexOf(k)>=0;});
  var crs=customRoles().slice();
  if(id){var i=crs.findIndex(function(r){return r.id===id;});if(i<0)return;if(crs.some(function(r,j){return j!==i&&r.name.toLowerCase()===name.toLowerCase();}))return toast('ასეთი სახელი უკვე არსებობს');crs[i]={id:id,name:name,perms:perms};}
  else{if(crs.some(function(r){return r.name.toLowerCase()===name.toLowerCase();}))return toast('ასეთი სახელი უკვე არსებობს');crs.push({id:'cr_'+uid(),name:name,perms:perms});}
  busy=true;
  try{await dbSet('settings','main',Object.assign({},settingsObj(),{customRoles:crs}));await audit('role.save',name);closeModal();toast('შენახულია');render();}
  catch(e){toast('შენახვა ვერ დასრულდა');}
  finally{busy=false;}
};
window.rmRoleDelete=function(id){
  if(!adminFull())return;var r=roleById(id);if(!r)return;
  var used=usersByRole(id).length;
  openModal('<h2>როლის წაშლა</h2><p>წაიშალოს როლი „'+esc(r.name)+'"?'+(used?' <b>'+used+'</b> თანამშრომელი გადავა „თანამშრომლის" როლზე.':'')+'</p><div class="row" style="margin-top:14px">'+button('წაშლა','rmRoleDeleteDo('+arg(id)+')')+button('გაუქმება','closeModal()')+'</div>');
};
window.rmRoleDeleteDo=async function(id){
  if(!adminFull()||busy)return;var r=roleById(id);if(!r)return;
  busy=true;
  try{
    for(var u of usersByRole(id)){var uu=byId('users',u.id);if(uu)await dbSet('users',u.id,Object.assign({},uu,{role:'employee'}));}
    var crs=customRoles().filter(function(x){return x.id!==id;});
    await dbSet('settings','main',Object.assign({},settingsObj(),{customRoles:crs}));
    await audit('role.delete',r.name);closeModal();toast('წაიშალა');render();
  }catch(e){toast('წაშლა ვერ დასრულდა');}
  finally{busy=false;}
};
window.rmAssign=async function(userId,roleId){
  if(!adminFull()||busy)return;
  var u=byId('users',userId);if(!u)return;
  if(u.id===(S.me&&S.me.id))return toast('საკუთარ როლს ვერ შეცვლი');
  if(roleId!=='admin'&&roleId!=='manager'&&roleId!=='employee'&&!roleById(roleId))return toast('უცნობი როლი');
  busy=true;
  try{await dbSet('users',userId,Object.assign({},u,{role:roleId}));await audit('role.assign',empName(empOf(u.employeeId))+' → '+roleLabel(roleId));toast('როლი მიენიჭა: '+roleLabel(roleId));render();}
  catch(e){toast('ვერ შეინახა');}
  finally{busy=false;}
};
})();
