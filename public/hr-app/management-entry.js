/* Restore direct management entry for the accounts with management access. */
(function(){
  function allowed(){return !!(S.me&&S.emp&&S.workspace!=='admin'&&!S.viewAs&&canManage());}
  window.hrEnterManagement=function(){if(allowed())go('__enteradmin');};
  var previousProfile=profileView;
  profileView=function(){
    var html=previousProfile.apply(this,arguments);
    html+='<p><a class="btn" href="/hr/install">აპის დაყენება და გაზიარება</a></p>';
    html+='<div class="profile-logout-wrap"><button type="button" class="profile-logout" onclick="logout()">გასვლა</button></div>';if(!allowed())return html;return html+'<div class="management-entry"><button type="button" onclick="hrEnterManagement()"><span class="ico">'+I('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 17h8M18 13v8"/>')+'</span><span>მართვის სივრცე</span><span aria-hidden="true">›</span></button></div>';};
  var style=document.createElement('style');style.textContent='.profile-logout-wrap{margin:24px 0 32px;width:100%}.profile-logout{display:block;width:100%;min-height:64px;padding:18px 24px;border:1px solid var(--line,#e4e0e8);border-radius:18px;background:var(--surface,#fff);color:var(--fg,#34303d);font:inherit;font-size:20px;font-weight:700;cursor:pointer}.profile-logout:focus-visible{outline:3px solid var(--accent);outline-offset:3px}.profile-logout:active{transform:translateY(1px)}.management-entry{display:flex;justify-content:flex-end;margin:0 0 12px}.management-entry button{display:flex;align-items:center;gap:10px;min-height:44px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--accent);padding:10px 14px;font:inherit;font-size:14px;font-weight:600;cursor:pointer}.management-entry .ico{width:22px;height:22px}.management-entry svg{width:22px;height:22px}.management-entry button:focus-visible{outline:2px solid var(--accent);outline-offset:3px}';document.head.appendChild(style);render();
})();
