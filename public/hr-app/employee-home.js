/* Employee home presentation only; existing actions, permissions and data retained. */
(function(){
  var previousHome=homeView;
  var tilePaths={
    requests:'<rect x="6" y="3" width="12" height="18" rx="3"/><path d="M9 10h6M9 14h4"/>',
    work:'<path d="M20 10a8 8 0 1 0-2 8M20 3v7h-7M12 7v5l3 2"/>',
    workchat:'<path d="M21 11a8 8 0 0 1-11 7.4L4 20l1.4-5A8 8 0 1 1 21 11Z"/><path d="M9 9h7M9 13h5"/>',
    surveys:'<path d="M21 11a8 8 0 0 1-11 7.4L4 20l1.4-5A8 8 0 1 1 21 11Z"/><path d="m8 11 3 3 5-6"/>',
    docs:'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H5a2 2 0 0 1-2-2Z"/><path d="M7 12h10"/>',
    payslip:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18"/>'
  };
  function tileIcon(key){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+tilePaths[key]+'</svg>';}

  var tiles=[['requests','apps','განაცხადები'],['work','schedules','გრაფიკი და დრო'],['workchat','workchat','სამსახურებრივი ჩატი'],['surveys','surveys','გამოკითხვა'],['docs','documents','დოკუმენტები'],['payslip','wallet','ჩემი ხელფასი']];
  homeView=function(){
    var html=previousHome.apply(this,arguments);
    if(!S.emp||S.workspace==='admin')return html;
    var allowed=V3NAV(0,0).map(function(row){return row[0];});
    var links=tiles.filter(function(t){return allowed.indexOf(t[0])!==-1;});
    var doc=new DOMParser().parseFromString(html,'text/html');
    var workday=doc.querySelector('.wd')||doc.querySelector('.g-time')||doc.querySelector('.checkin');
    var workdayHtml=workday?workday.outerHTML:'';
    if(workday)workday.remove();
    doc.querySelectorAll('.g-tiles').forEach(function(n){n.remove();});
    // Weekly schedule is reached through Schedule; omit its duplicate home card.
    doc.querySelectorAll('.card.wk, .card.g-week').forEach(function(n){n.remove();});
    doc.querySelectorAll('.page-head button[onclick="newAppModal()"]').forEach(function(n){n.remove();});
    var greeting=doc.querySelector('.page-head .hello');
    var greetingHead=greeting&&greeting.closest('.page-head');
    var greetingHtml='';
    if(greetingHead){
      greetingHead.classList.add('eh-greeting');
      greetingHead.insertAdjacentHTML('beforeend','<time class="eh-clock" aria-label="თბილისის მიმდინარე დრო" title="თბილისის დრო"></time>');
      greetingHtml=greetingHead.outerHTML;
      greetingHead.remove();
    }
    var shortcuts='<nav class="eh-tiles" aria-label="თანამშრომლის სწრაფი მენიუ">'+links.map(function(t){return '<button class="eh-tile" onclick="go(\''+t[0]+'\')"><span class="eh-icon">'+tileIcon(t[0])+'</span><span>'+t[2]+'</span></button>';}).join('')+'</nav>';
    var rating=globalThis.staffRatings?.personalCard()||'';
    return '<section class="employee-home">'+greetingHtml+shortcuts+'<div class="eh-workday">'+workdayHtml+'</div><div class="eh-existing">'+doc.body.innerHTML+'</div>'+rating+'</section>';
  };
  var style=document.createElement('style');
  style.textContent='.employee-home{width:100%;max-width:1120px;margin:0 auto}.eh-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px 10px;margin:4px 0 20px}.eh-tile{display:flex;flex-direction:column;align-items:center;gap:8px;padding:5px 3px;border:0;background:transparent;color:var(--fg);font:inherit;font-size:13px;line-height:1.4;text-align:center;cursor:pointer;min-width:0}.eh-icon{display:grid;place-items:center;width:60px;height:60px;border-radius:23px;background:var(--accent-soft,#eeebf7);color:var(--accent,#7868ad)}.eh-icon svg{width:26px;height:26px}.eh-tile:focus-visible,.eh-request:focus-visible{outline:3px solid var(--accent);outline-offset:4px}.eh-request{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;min-height:52px;padding:13px;border:0;border-radius:16px;background:var(--accent,#7868ad);color:#fff;font:inherit;font-size:17px;font-weight:600;cursor:pointer;margin:0 0 16px}.eh-workday>.wd,.eh-workday>.card{width:100%;margin:0 0 20px}.eh-existing:empty,.eh-workday:empty{display:none}@media(min-width:861px){.eh-tiles{max-width:900px;margin:10px auto 20px;gap:18px}.eh-icon{width:68px;height:68px}.eh-request,.eh-workday{max-width:900px;margin-left:auto;margin-right:auto}}@media(max-width:380px){.eh-tiles{gap:20px 5px}.eh-icon{width:54px;height:54px;border-radius:20px}.eh-tile{font-size:12px}.eh-request{font-size:17px}}';
  style.textContent+='.eh-greeting{display:flex;align-items:center;justify-content:space-between;gap:12px;max-width:900px;margin:6px auto 16px}.eh-greeting h1.hello{font-size:clamp(19px,4.6vw,28px);line-height:1.3;margin:0 0 4px}.eh-greeting .muted{font-size:13px}.eh-clock{white-space:nowrap;font-variant-numeric:tabular-nums;font-size:18px;font-weight:650;color:var(--accent,#7868ad)}';
  document.head.appendChild(style);
  function updateHomeClock(){
    var clock=document.querySelector('.eh-clock');
    if(!clock)return;
    var now=new Date();
    clock.textContent=now.toLocaleTimeString('ka-GE',{timeZone:'Asia/Tbilisi',hour:'2-digit',minute:'2-digit',hour12:false});
    clock.setAttribute('datetime',now.toISOString());
  }
  setInterval(updateHomeClock,15000);
  // Run after the original render decorators create the workday controls.
  var previousRender=render;
  render=function(){
    previousRender.apply(this,arguments);
    updateHomeClock();
    if(!S.emp||S.workspace==='admin'||S.view!=='home')return;
    var host=document.querySelector('.employee-home .eh-workday .wd');
    var controls=host&&host.querySelector('.wd-ctl');
    if(controls)host.insertBefore(controls,host.firstChild);
  };
  render();
})();
