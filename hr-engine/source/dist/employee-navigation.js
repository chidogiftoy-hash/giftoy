/* Keep the existing employee navigation visible across all personal pages. */
(function(){
  var previousRender=render;
  window.hrBottomGo=function(route){
    if(!S.me||!S.emp||S.workspace==='admin')return;
    if(['home','selfsearch','schedules','profile'].indexOf(route)===-1)return;
    if(S.modal&&typeof closeModal==='function')closeModal();
    var frame=document.getElementById('ghr-workchat-issue-frame');if(frame)frame.remove();
    S.railOpen=false;
    go(route);
  };
  render=function(){
    var result=previousRender.apply(this,arguments);
    var personal=!!(S.me&&S.emp&&S.workspace!=='admin');
    document.documentElement.classList.toggle('employee-persistent-nav',personal);
    if(personal){
      var nav=document.querySelector('.bottombar');
      if(nav){nav.setAttribute('aria-label','თანამშრომლის ნავიგაცია');nav.querySelectorAll('button').forEach(function(button){
        var match=(button.getAttribute('onclick')||'').match(/go\('([^']+)'\)/);
        if(match&&['home','selfsearch','schedules','profile'].indexOf(match[1])!==-1){var route=match[1];button.onclick=function(){hrBottomGo(route);};button.setAttribute('aria-current',V3ACTIVE()===(route==='schedules'?'work':route)?'page':'false');}
      });}
    }
    return result;
  };
  var style=document.createElement('style');
  style.textContent='html.employee-persistent-nav{--employee-nav-height:calc(76px + env(safe-area-inset-bottom,0px))}html.employee-persistent-nav .bottombar{display:flex!important;position:fixed!important;left:0;right:0;bottom:0;z-index:1100;min-height:var(--employee-nav-height);box-sizing:border-box;background:var(--surface,#fff);border-top:1px solid var(--line);justify-content:space-around;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px))}html.employee-persistent-nav .bottombar button{display:flex;flex:1;flex-direction:column;align-items:center;justify-content:center;gap:5px;border:0;background:none;color:var(--muted);font:inherit;font-size:13px;cursor:pointer;min-width:0}html.employee-persistent-nav .bottombar button.active{color:var(--accent);font-weight:700}html.employee-persistent-nav .bottombar .ico{width:38px;height:38px;display:grid;place-items:center}html.employee-persistent-nav .bottombar svg{width:28px;height:28px}html.employee-persistent-nav .main{padding-bottom:calc(var(--employee-nav-height) + 24px)!important}html.employee-persistent-nav .modal-bg{bottom:var(--employee-nav-height)}html.employee-persistent-nav #ghr-workchat-issue-frame{bottom:var(--employee-nav-height)!important}html.employee-persistent-nav .scx-compose,html.employee-persistent-nav .igf-compose{bottom:var(--employee-nav-height)}html.employee-persistent-nav .chl-new{bottom:calc(var(--employee-nav-height) + 18px)}html.employee-persistent-nav .bottombar button:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}';
  document.head.appendChild(style);
  render();
})();
