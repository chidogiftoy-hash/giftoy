
/* v133: notifications route — payslip/payroll-confirm notifications navigate to „ჩემი ხელფასი" */
(function(){
if(typeof openNotif!=='function')return;
const _o=openNotif;window.openNotif=async function(id){
  const n=byId('notifications',id);
  const onBtn=typeof event!=='undefined'&&event&&event.target&&event.target.closest&&event.target.closest('button');
  if(n&&!onBtn&&(n.payconfM||n.payslip)){
    if(!n.read)await dbSet('notifications',id,{...n,read:true});
    if(n.payconfM){S._psTab2='toconfirm';S._psOpen=''}
    hrOpenWorkspacePage('personal','payslip');return;
  }
  if(n&&!onBtn&&n.payconfAdmin){
    if(!canManage())return;
    if(!n.read)await dbSet('notifications',id,{...n,read:true});
    if(realRole()!=='admin'){
      openModal('<h2>სახელფასო შედეგის გასაჩივრება</h2><p>'+esc(n.text||'')+'</p><button type="button" class="btn" onclick="closeModal()">დახურვა</button>');
      return;
    }
    S.month=n.payconfAdmin;S.tab=S.tab||{};S.tab.pay='conf';
    hrOpenWorkspacePage('admin','payroll');
    return;
  }
  return _o(id);
};
})();
