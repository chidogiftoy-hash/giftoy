/* Additive CHIDO HR work chat. Original chat functions, statuses and source retained. */
window.GWC={scopeCSS:function(css){return css.replace(/([^{}]+)\{/g,function(_,sels){return sels.split(',').map(function(sel){sel=sel.trim();return sel.indexOf(':root')===0?sel.replace(/(:root\[data-theme="dark"\])/, '$1 #ghr-new-chat'):'#ghr-new-chat '+sel;}).join(',')+'{';});}};
(function(){
var nativeView=chatView, nativeFresh=window.chatFreshList;
var svg=function(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';};
var chatIcon=svg('<path d="M21 12a8 8 0 0 1-11.3 7.3L3 21l1.7-6.7A8 8 0 1 1 21 12z"/>');
var searchIcon=svg('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>');
  function uEsc(x){try{return esc(x);}catch(e){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}}
  function uWhen(a){try{return (typeof chatWhen==='function')?chatWhen(a):'';}catch(e){return '';}}
  function uShort(t,n){try{return (typeof chatShort==='function')?chatShort(t,n):String(t||'').slice(0,n);}catch(e){return '';}}

  var IC_CHAT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.3 7.3L3 21l1.7-6.7A8 8 0 1 1 21 12z"/></svg>';
  var IC_DOC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 11v6M9 14h6"/></svg>';
  var IC_MAIL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
  var IC_FILE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 11v6M9 14h6"/></svg>';
  var IC_SRCH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>';

  function uRow(it){
    var iss=it.type==='issue';
    var glyph=iss?((typeof window.issIcon==='function')?window.issIcon(it.tid):IC_DOC):IC_CHAT;
    var icon='<span class="cu-ic '+(iss?'cu-iss':'cu-chat')+'">'+glyph+'</span>';
    var badge=it.unread?('<span class="cu-badge">'+it.unread+'</span>'):'';
    return '<button class="cu-row" onclick="'+it.click+'">'+icon
      +'<span class="cu-bd"><b class="cu-nm">'+uEsc(it.name)+'</b><span class="cu-last">'+uEsc(uShort(it.last||'',64))+'</span></span>'
      +'<span class="cu-rt"><span class="cu-tm">'+uWhen(it.at)+'</span>'+badge+'</span></button>';
  }

  function chatItems(objFilter,arch){
    var q=(S._chQ||'').toLowerCase().trim();
    return (col.chats||[]).filter(function(ch){return !!arch===(ch.status==='archived')}).map(function(ch){
      var cvs=chatConvsOf(ch.id);
      if(objFilter&&ch.byUnit!==objFilter&&!cvs.some(function(cv){return cv.unit===objFilter}))return null;
      var nm=cvs.map(function(cv){return chatUnitName(cv.unit)}).join(', ')||chatUnitName(ch.byUnit)||'ჩატი';
      var ms=chatMsgsOf(ch.id).slice().sort(function(a,b){return (a.at||'').localeCompare(b.at||'')});var last=ms[ms.length-1];
      var text=last?(last.text||(last.pic?'📷 ფოტო':'')):ch.text||'';
      if(q&&(nm+' '+chatUnitName(ch.byUnit)+' '+ch.text+' '+text).toLowerCase().indexOf(q)<0)return null;
      var un=cvs.reduce(function(n,cv){return n+(chatConvUnread(cv)||0)},0);
      return {name:nm,last:text,at:last?last.at:ch.at,type:'chat',unread:un,click:"chatOpen('"+ch.id+"')"};
    }).filter(Boolean);
  }

  if(!document.getElementById('adm2-style')){
    var st=document.createElement('style'); st.id='adm2-style';
    st.textContent=
      '.cu-off{display:inline-flex;align-items:center;gap:8px;margin:0 0 16px;padding:10px 16px;border:0;border-radius:14px;background:var(--surface2);color:var(--fg);font:inherit;font-weight:700;font-size:15px;cursor:pointer}'
      +'.cu-off.on{background:var(--accent-soft);color:var(--accent)}'
      +'.cu-branches{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:4px;max-height:55vh;overflow-y:auto;padding:4px;margin:0 0 14px}'
      +'.cu-branches[hidden]{display:none}'
      +'.cu-return{display:inline-flex;align-items:center;flex-shrink:0;min-height:42px;margin:4px 8px 4px 0;padding:6px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface2);color:var(--fg);font:inherit;font-weight:700;cursor:pointer}'
      +'.cu-branches button{appearance:none;border:1px solid var(--line);border-radius:10px;background:var(--surface2);color:var(--fg);text-align:start;padding:8px 12px;min-height:44px;font:inherit;cursor:pointer}'
      +'.cu-off-ic{font-size:16px}'
      +'.cu-srow{display:flex;gap:10px;align-items:stretch;margin-bottom:14px}'
      +'.cu-srow .ci-srch{flex:1;margin:0}'
      +'.cu-sel{flex:0 0 auto;position:relative;display:flex}'
      +'.cu-sel select{appearance:none;-webkit-appearance:none;border:1.5px solid var(--line);background:var(--surface2);color:var(--fg);border-radius:16px;padding:0 34px 0 16px;font:inherit;font-weight:700;font-size:14px;cursor:pointer;max-width:150px}'
      +'.cu-sel::after{content:"";position:absolute;right:14px;top:50%;width:8px;height:8px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:translateY(-70%) rotate(45deg);pointer-events:none}'
      +'.cu-list{display:flex;flex-direction:column}'
      +'.cu-row{display:flex;align-items:center;gap:14px;width:100%;text-align:left;border:0;background:none;border-top:1px solid var(--line);padding:16px 2px;cursor:pointer;font:inherit;color:var(--fg)}'
      +'.cu-row:first-child{border-top:0}'
      +'.cu-ic{flex:0 0 48px;width:48px;height:48px;border-radius:14px;display:grid;place-items:center}'
      +'.cu-ic svg{width:24px;height:24px}'
      +'.cu-chat{background:var(--accent-soft);color:var(--accent)}'
      +'.cu-iss{background:#dff3ea;color:#0f9b6c}'
      +'.cu-bd{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}'
      +'.cu-nm{font-size:17px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      +'.cu-last{font-size:14px;color:var(--muted);line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
      +'.cu-rt{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;gap:8px;align-self:flex-start;padding-top:2px}'
      +'.cu-tm{font-size:13px;color:var(--muted);white-space:nowrap}'
      +'.cu-badge{min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:var(--accent);color:var(--accent-fg);font-size:12px;font-weight:700;display:grid;place-items:center}'
      +':root[data-theme="dark"] .cu-iss{background:#183626;color:#6fd39a}';
    try{ st.textContent=GWC.scopeCSS(st.textContent);document.head.appendChild(st); }catch(e){}
  }

function listView(){
 var admin=S.workspace==='admin';var boss=admin;try{boss=admin||(S.me&&S.me.role==='admin')}catch(e){}if(!boss&&S._chTab==='arch')S._chTab='all';var arch=S._chTab==='arch';
 var body=nativeView.apply(this,arguments);
 var doc=new DOMParser().parseFromString(body,'text/html');
 var list=doc.querySelector(admin?'.ch-list':'.chl-list');
 if(!list)return body;
 var controls='';
 if(igAdminActor()){
   var expanded=!!S._chUnitsOpen;
   var branches=col.units.filter(u=>u.type!=='org').map(u=>
     '<button type="button" value="'+uEsc(u.id)+'" onclick="GWC.openInternal(this.value)">'+uEsc(chatUnitName(u.id))+'</button>'
   ).join('');
   controls='<button type="button" class="cu-off" aria-controls="cu-branches" aria-expanded="'+expanded+'" onclick="GWC.toggleBranches(this)">ობიექტების შიდა ჩატები <span aria-hidden="true">'+(expanded?'▴':'▾')+'</span></button>'
     +'<div id="cu-branches" class="cu-branches"'+(expanded?'':' hidden')+'>'+(branches||'ობიექტები არ არის')+'</div>';
 }
 var top='';try{top=sosBanner();}catch(e){}
 if(admin){try{top+=chatNewsTop();}catch(e){}}
 var filter='';
 if(admin&&chatCanCtrl()){var os=chatAllUnits();filter='<select aria-label="ჩატის ობიექტი" onchange="S._chObj=this.value;render()"><option value="">ყველა ობიექტი</option>'+os.map(function(u){return '<option value="'+esc(u.id)+'"'+(S._chObj===u.id?' selected':'')+'>'+esc(chatUnitName(u.id))+'</option>';}).join('')+'</select>';var its=chatItems(S._chObj||'',arch);if(S._chUnread&&!arch)its=its.filter(function(x){return x.unread});its.sort(function(a,b){return (b.at||'').localeCompare(a.at||'')});list={outerHTML:'<div class="cu-list">'+(its.map(uRow).join('')||'<div class="chl-empty">მიმოწერა არ არის</div>')+'</div>'};}
 var title='<div class="ci-head"><div class="ci-ttl"><span class="ci-ic">'+chatIcon+'</span><h1>სამსახურებრივი ჩატი</h1></div><button class="ci-dir" onclick="go(\'dletter\')">დირექტორს</button></div>';
 var search='<div class="ci-srch"><span class="ci-srch-ic">'+searchIcon+'</span><input placeholder="ძებნა სახელით, ტექსტით ან ნომრით" value="'+esc(S._chQ||'')+'" oninput="S._chQ=this.value;clearTimeout(S._chT);S._chT=setTimeout(render,250)"></div>';
 var card='<div class="ci-cards"><button class="ci-card reg" onclick="S._chPage=\'iss\';render()"><span class="cc-ic">'+IC_FILE+'</span><span class="cc-dv"></span><span class="cc-tx">საკითხები</span></button><button class="ci-card obj" onclick="GWC.openChats()"><span class="cc-ic">'+chatIcon+'</span><span class="cc-dv"></span><span class="cc-tx">ობიექტს მიწერა</span></button></div>';
 var pg=S._chPage||'';
 var back='<button type="button" class="cu-off cu-pgback" style="margin:0 0 12px" onclick="S._chPage=\'\';render()">‹ უკან</button>';
 var stSel=function(cur,key,v2){return '<select class="ci-st" style="flex:1;min-width:0;padding:12px;border:1.5px solid #d7dcea;border-radius:13px;background:#fff;font:inherit;font-weight:800;color:#4a3f78" onchange="S.'+key+'=this.value;render()"><option value="'+v2+'"'+(cur?'':' selected')+'>მიმდინარე</option><option value="arch"'+(cur?' selected':'')+'>დასრულებული</option></select>'};
 var hd=function(t){return '<div class="ci-head"><div class="ci-ttl"><span class="ci-ic">'+chatIcon+'</span><h1>'+t+'</h1></div></div>'};
 if(pg==='iss'){
   var nb='';var regCard='<div class="ci-cards" style="grid-template-columns:1fr"><button class="ci-card reg" onclick="GWC.issue(\'new=1\')"><span class="cc-ic">'+IC_FILE+'</span><span class="cc-dv"></span><span class="cc-tx">საკითხის რეგისტრაცია</span></button></div>';
   var ir=GWC.issueRows(S._tkTab==='arch',S._chObj||'',S._chQ||'');
   return top+'<div class="ci-pad">'+back+regCard+search+'<div style="display:flex;gap:10px;margin:0 0 12px;flex-wrap:wrap">'+stSel(S._tkTab==='arch','_tkTab','')+nb+'</div></div>'+ir;
 }
 if(pg==='msg'){
   var bs='width:44px;height:44px;flex:0 0 44px;border:0;background:none;display:grid;place-items:center;padding:0;cursor:pointer';
   var mh='<div style="display:flex;align-items:center;gap:6px;margin:4px 0 14px"><button type="button" aria-label="უკან" style="'+bs+';color:#2563eb" onclick="S._chPage=\'\';render()"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button><h1 style="flex:1;margin:0;font-size:26px;font-weight:900">ჩატები</h1><button type="button" aria-label="ობიექტებს მიწერა" title="ობიექტებს მიწერა" style="'+bs+';color:#1f2937" onclick="chatNew()"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></button></div>';
   var bar=boss?'<div style="display:flex;margin:0 0 12px">'+stSel(arch,'_chTab','all')+'</div>':'';
   var ng='<div class="ci-cards" style="grid-template-columns:1fr"><button class="ci-card obj" onclick="chatNew()"><span class="cc-ic">'+chatIcon+'</span><span class="cc-dv"></span><span class="cc-tx">ახალი მიმოწერის ჯგუფის შექმნა</span></button></div>';
   return top+'<div class="ci-pad">'+mh+ng+search+bar+'</div>'+list.outerHTML+(admin&&controls?'<div class="ci-pad" style="margin-top:16px">'+controls+'</div>':'');
 }
 return top+'<div class="ci-pad">'+title+card+'</div>';
}
GWC.openChats=function(){var u='';try{u=chatIgUnit()}catch(e){}if(!u){S._chPage='msg';render();return}S._chPage='';S._chId=null;S._chNew=false;window.__gmList=true;S._chIntra=true;render()};
GWC.toggleBranches=function(button){
 var panel=document.getElementById('cu-branches');
 if(!igAdminActor()||!panel)return;
 S._chUnitsOpen=panel.hidden;
 panel.hidden=!S._chUnitsOpen;
 button.setAttribute('aria-expanded',String(S._chUnitsOpen));
 button.querySelector('span').textContent=S._chUnitsOpen?'▴':'▾';
};
GWC.openInternal=function(unit){
 if(!igAdminActor()||!col.units.some(u=>u.id===unit&&u.type!=='org'))return;
 S._igUnit=unit;
 S._chUnitsOpen=false;
 S._chId=null;
 S._chNew=false;
 S._chCtrl=false;
 S._chIntra=true;
 window.__gmList=false;
 render();
};
GWC.backToChats=function(){
 S._chUnitsOpen=!!S._chIntra&&igAdminActor();
 S._chIntra=false;
 S._chCtrl=false;
 S._chInt=false;
 window.__gmEmpOld=true;
 window.__gmList=false;
 if(window.__gmConvFromList){window.__gmConvFromList=false;window.__gmFromList=true}
 chatBack();
};
var replySelector='#igta,textarea[id^="chr_"],textarea[id^="chb_"]';
function pinConversation(composer,thread){
 if(!composer.isConnected||!thread||!thread.isConnected)return;
 var scroller=thread.closest('.scx-scroll')||thread;
 scroller.scrollTop=scroller.scrollHeight;
 if(scroller.scrollHeight<=scroller.clientHeight&&thread.lastElementChild)
   thread.lastElementChild.scrollIntoView({block:'end',inline:'nearest',behavior:'instant'});
 composer.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
}
GWC.followComposer=function(doc,selector,findThread){
 var win=doc.defaultView,frame=0;
 function follow(composer){
   if(!composer||!composer.matches(selector))return;
   win.cancelAnimationFrame(frame);
   frame=win.requestAnimationFrame(function(){pinConversation(composer,findThread(composer));});
 }
 function onWrite(event){follow(event.target);}
 doc.addEventListener('focusin',onWrite);
 doc.addEventListener('input',onWrite);
 if(win.visualViewport)win.visualViewport.addEventListener('resize',function(){follow(doc.activeElement);});
};
function workThread(composer){
 var root=composer.closest('#ghr-new-chat');
 return root&&root.querySelector('.ig-thread,.ch-thread');
}
GWC.followComposer(document,replySelector,workThread);
// Update the conversation without replacing the composer or interrupting typing.
GWC.refreshThread=function(){
 var root=document.getElementById('ghr-new-chat');
 var thread=root&&root.querySelector('.ig-thread,.ch-thread');
 if(!thread)return false;
 var updated=new DOMParser().parseFromString(GWC.view(),'text/html').querySelector('.ig-thread,.ch-thread');
 if(!updated)return false;
 var scroller=thread.closest('.scx-scroll')||thread;
 var composer=root.querySelector(replySelector);
 var writing=composer&&composer===document.activeElement;
 var follow=writing||scroller.scrollHeight-scroller.clientHeight-scroller.scrollTop<64;
 var previousTop=scroller.scrollTop;
 thread.replaceChildren(...Array.from(updated.childNodes));
 scroller.scrollTop=follow?scroller.scrollHeight:previousTop;
 if(writing)pinConversation(composer,thread);
 return true;
};
GWC.view=function(){
 if(S._chNew)return GWC.form();
 try{if(window.__gmFromList){window.__gmFromList=false;if(!S._chId&&!S._chIntra&&chatIgUnit()){window.__gmList=true;S._chIntra=true}}}catch(e){}
 if(S._chNew||(S._chId&&byId('chats',S._chId))||S._chIntra||S._chCtrl)return nativeView.apply(this,arguments);
 return listView.apply(this,arguments);
};

if(!document.getElementById('iss-chat-style')){
      var sEl=document.createElement('style'); sEl.id='iss-chat-style';
      sEl.textContent=
        '.ci-pad{padding:0 2px}'
        +'.ci-head{display:flex;align-items:center;gap:12px;margin:8px 0 14px}'
        +'.ci-ttl{display:flex;align-items:center;gap:11px;flex:1;min-width:0}'
        +'.ci-ic{width:46px;height:46px;border-radius:14px;background:var(--accent,#6D4AE0);color:#fff;display:grid;place-items:center;flex:0 0 auto}.ci-ic svg{width:25px;height:25px}'
        +'.ci-ttl h1{margin:0;font-size:22px;font-weight:900;letter-spacing:-.3px}'
        +'.ci-dir{display:inline-flex;align-items:center;gap:8px;background:#fff;color:var(--accent,#6D4AE0);border:1.5px solid color-mix(in srgb,var(--accent,#6D4AE0) 35%,#fff);border-radius:13px;padding:10px 14px;font-weight:800;font-size:14px;cursor:pointer;flex:0 0 auto}.ci-dir-ic{display:grid;place-items:center}.ci-dir svg{width:18px;height:18px}'
        +'.ci-srch{position:relative;margin:0 0 14px}.ci-srch-ic{position:absolute;left:15px;top:50%;transform:translateY(-50%);color:#9aa7bd}.ci-srch-ic svg{width:19px;height:19px;display:block}'
        +'.ci-srch input{width:100%;border:1px solid var(--line,#e4eaf4);border-radius:15px;background:#fff;padding:14px 15px 14px 46px;font:inherit;font-size:15px;box-shadow:0 2px 10px rgba(20,40,80,.05)}'
        +'.ci-srch input:focus{outline:0;border-color:var(--accent,#6D4AE0);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent,#6D4AE0) 18%,#fff)}'
        +'.ci-cards{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 0 12px}'
        +'.ci-card{display:flex;align-items:center;border:0;border-radius:18px;padding:14px 12px;cursor:pointer;text-align:left;min-height:80px;min-width:0}'
        +'.ci-card .cc-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex:0 0 auto}.ci-card .cc-ic svg{width:22px;height:22px}'
        +'.ci-card .cc-dv{width:1px;align-self:stretch;margin:3px 10px;opacity:.45;flex:0 0 auto}'
        +'.ci-card .cc-tx{font-weight:800;font-size:13.5px;line-height:1.2;min-width:0;word-break:keep-all;hyphens:none}'
        +'.ci-card.reg{background:color-mix(in srgb,var(--accent,#6D4AE0) 11%,#fff)}.ci-card.reg .cc-ic{background:var(--accent,#6D4AE0);color:#fff}.ci-card.reg .cc-dv{background:var(--accent,#6D4AE0)}.ci-card.reg .cc-tx{color:var(--accent,#6D4AE0)}'
        +'.ci-card.obj{background:#e8f7f1}.ci-card.obj .cc-ic{background:#0e9e86;color:#fff}.ci-card.obj .cc-dv{background:#0e9e86}.ci-card.obj .cc-tx{color:#0b7d6a}'
        +'.ci-tabs{display:flex;gap:6px;background:#eef1f8;border-radius:14px;padding:5px;margin:2px 0 12px}'
        +'.ci-tabs button{flex:1;border:0;background:none;border-radius:11px;padding:11px;font-weight:800;font-size:15px;color:#5a6782;cursor:pointer}'
        +'.ci-tabs button.on{background:var(--accent,#6D4AE0);color:#fff;box-shadow:0 4px 12px color-mix(in srgb,var(--accent,#6D4AE0) 35%,transparent)}'
        +'.chl-sec{font-size:12.5px;font-weight:800;color:#8a96ad;letter-spacing:.2px;margin:6px 4px 6px;text-transform:uppercase}'
        +'.chl-iss .chl-pills{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}'
        +'.chl-iss .iss-pill{display:inline-flex;align-items:center;border-radius:999px;padding:3px 9px;font-weight:800;font-size:11px}'
        +'.chl-iss .iss-pill.up{background:#fde3e3;color:#d23b3b}'
        +'.chl-iss.urgent .chl-ic{box-shadow:0 0 0 2px #fde3e3}';
      sEl.textContent=GWC.scopeCSS(sEl.textContent);document.head.appendChild(sEl);
    }

})();
(function(){
  if(typeof chatNewForm!=='function') return;
  var _nmOrig=chatNewForm;
  var NM_SRCH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>';
  var NM_BACK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>';
  var NM_SEND='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>';
  var NM_CLIP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.4 11.1 12.3 20a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8"/></svg>';
  var NM_CHK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg>';

  function esc2(x){try{return esc(x);}catch(e){return (''+x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}}

  GWC.form=function(){
    try{
      var d=S._chNew; if(!d) return '';
      var myU=(typeof chatMyUnits==='function'?chatMyUnits():[]);
      var fromId=d.from||myU[0]||'';
      var fromCtrl;
      if(myU.length>1){
        fromCtrl='<select class="nm-fsel" onchange="S._chNew.from=this.value;render()">'+myU.map(function(u){return '<option value="'+u+'"'+(fromId===u?' selected':'')+'>'+esc2(chatUnitName(u))+'</option>';}).join('')+'</select>';
      }else{
        fromCtrl='<span class="nm-av">'+chatUnitLogo(fromId)+'</span><b class="nm-fname">'+esc2(chatUnitName(fromId))+'</b>';
      }
      var sender='<div class="nm-from"><span class="nm-from-l">გამგზავნი</span><span class="nm-vdiv"></span>'+fromCtrl+'</div>';

      var chips=d.to.length?('<div class="nm-chips">'+d.to.map(function(u){return '<span class="nm-chip"><span class="nm-chk2">'+NM_CHK+'</span>'+esc2(chatUnitName(u))+'<button onclick="chatToggleTo(\''+u+'\')" aria-label="მოხსნა">✕</button></span>';}).join('')+'</div>'):'';

      var q=(d.q||'').toLowerCase().trim();
      var opts=chatAllUnits().filter(function(u){return u.id!==fromId;}).filter(function(u){return !q||chatUnitName(u.id).toLowerCase().indexOf(q)>=0;});
      var list='<div class="nm-list">'+(opts.length?opts.map(function(u){var on=d.to.indexOf(u.id)>=0;return '<button class="nm-row'+(on?' on':'')+'" onclick="chatToggleTo(\''+u.id+'\')"><span class="nm-av">'+chatUnitLogo(u.id)+'</span><span class="nm-name">'+esc2(chatUnitName(u.id))+'</span><span class="nm-cb'+(on?' on':'')+'">'+(on?NM_CHK:'')+'</span></button>';}).join(''):'<div class="nm-empty">ობიექტი ვერ მოიძებნა</div>')+'</div>';

      var search='<div class="nm-srch"><span class="nm-srch-ic">'+NM_SRCH+'</span><input placeholder="ობიექტის ძებნა..." value="'+esc2(d.q||'')+'" oninput="S._chNew.q=this.value;render()"></div>';
      var recip='<div class="nm-sec"><div class="nm-sec-h"><h2>მიმღები ობიექტები</h2><span class="nm-cnt">არჩეულია '+d.to.length+'</span></div>'+chips+search+list+'</div>';

      var msg='<div class="nm-sec"><h2 class="nm-lbl">წერილი</h2><textarea class="nm-ta" placeholder="დაწერე შეტყობინება…" oninput="S._chNew.text=this.value">'+esc2(d.text||'')+'</textarea></div>';

      var photo='<div class="nm-sec"><h2 class="nm-lbl nm-ph-lbl"><span class="nm-clip">'+NM_CLIP+'</span> ფოტოს დამატება</h2>'+chatPicker()+'</div>';

      var head='<div class="nm-head"><button class="nm-back" onclick="chatBack()">'+NM_BACK+'</button><h1>ახალი მიმოწერა</h1></div>';
      var foot='<div class="nm-foot"><button class="nm-cancel" onclick="chatBack()">გაუქმება</button><button class="nm-send" onclick="chatConfirmSend()"><span class="nm-send-ic">'+NM_SEND+'</span> გაგზავნა</button></div>';

      var bar2='<div class="nm-bar">'+chatPicker()+'<textarea class="nm-ta" rows="1" placeholder="Aa" aria-label="წერილი" oninput="S._chNew.text=this.value">'+esc2(d.text||'')+'</textarea><button type="button" class="nm-sendr" aria-label="გაგზავნა" title="გაგზავნა" onclick="chatConfirmSend()">'+NM_SEND+'</button></div>';
      return '<div class="nm-wrap nm-v2">'+head+sender+recip+bar2+'</div>';
    }catch(e){ try{return _nmOrig.apply(this,arguments);}catch(_e){return '';} }
  };

  if(!document.getElementById('nm-style')){
    var st=document.createElement('style'); st.id='nm-style';
    st.textContent=
      '.nm-wrap{max-width:640px;margin:0 auto;padding:0 2px 96px}'
      +'.nm-head{display:flex;align-items:center;gap:12px;margin:6px 0 18px}'
      +'.nm-back{width:42px;height:42px;border-radius:12px;border:0;background:var(--surface2);color:var(--fg);cursor:pointer;display:grid;place-items:center}'
      +'.nm-back svg{width:22px;height:22px}'
      +'.nm-head h1{font-size:23px;font-weight:800}'
      +'.nm-from{display:flex;align-items:center;gap:12px;background:var(--surface2);border-radius:16px;padding:12px 16px;margin-bottom:20px}'
      +'.nm-from-l{font-weight:700;color:var(--muted);white-space:nowrap;font-size:14px}.nm-wrap{overflow-x:hidden}.nm-wrap *{max-width:100%;box-sizing:border-box}'
      +'.nm-vdiv{width:1px;height:24px;background:var(--line)}'
      +'.nm-av{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;overflow:hidden;flex:0 0 42px;background:linear-gradient(135deg,#2ac3cf,#1a9fb3);color:#fff;font-weight:800;font-size:18px}'
      +'.nm-av .ch-lg{width:100%;height:100%;object-fit:cover;border-radius:12px}'
      +'.nm-av .ch-lgt{background:transparent!important;color:#fff;width:100%;height:100%;display:grid;place-items:center}'
      +'.nm-fname{font-size:16px;font-weight:700}'
      +'.nm-fsel{flex:1;min-height:44px;border-radius:12px}'
      +'.nm-sec{margin-bottom:22px}'
      +'.nm-sec-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}'
      +'.nm-sec-h h2,.nm-lbl{font-size:19px;font-weight:800;margin:0}'
      +'.nm-cnt{font-size:14px;font-weight:700;color:var(--muted)}'
      +'.nm-chips{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:12px}'
      +'.nm-chip{display:inline-flex;align-items:center;gap:8px;background:#dcf5ec;color:#0c8a66;border-radius:14px;padding:9px 14px;font-weight:700;font-size:15px}'
      +'.nm-chk2{display:inline-flex;width:17px;height:17px;color:#12b886}'
      +'.nm-chk2 svg{width:17px;height:17px}'
      +'.nm-chip button{border:0;background:none;color:#0c8a66;font-size:16px;cursor:pointer;padding:0 0 0 2px;line-height:1}'
      +'.nm-srch{display:flex;align-items:center;gap:10px;background:var(--surface);border:1.5px solid var(--line);border-radius:14px;padding:3px 14px;margin-bottom:12px}'
      +'.nm-srch-ic{color:var(--muted);display:inline-flex;width:20px;height:20px;flex:0 0 20px}'
      +'.nm-srch-ic svg{width:20px;height:20px}'
      +'.nm-srch input{border:0;background:transparent;min-height:48px;font-size:16px;padding:0}'
      +'.nm-srch input:focus{outline:0;border:0}'
      +'.nm-list{background:var(--surface);border:1.5px solid var(--line);border-radius:16px;max-height:min(44vh,420px);overflow-y:auto;-webkit-overflow-scrolling:touch}'
      +'.nm-row{display:flex;align-items:center;gap:14px;width:100%;border:0;background:none;border-top:1px solid var(--line);padding:14px 16px;cursor:pointer;font:inherit;color:var(--fg);text-align:left}'
      +'.nm-row:first-child{border-top:0}'
      +'.nm-row.on{background:var(--accent-soft)}'
      +'.nm-name{flex:1;font-size:16px;font-weight:600;min-width:0}'
      +'.nm-cb{width:26px;height:26px;border-radius:8px;border:2px solid var(--line);flex:0 0 26px;display:grid;place-items:center;color:#fff}'
      +'.nm-cb svg{width:16px;height:16px}'
      +'.nm-cb.on{background:#12b886;border-color:#12b886}'
      +'.nm-lbl{display:block;margin-bottom:12px}'
      +'.nm-ph-lbl{display:flex;align-items:center;gap:8px}'
      +'.nm-clip{display:inline-flex;width:20px;height:20px;color:var(--muted)}'
      +'.nm-clip svg{width:20px;height:20px}'
      +'.nm-ta{width:100%;min-height:92px;border:1.5px solid var(--line);border-radius:16px;padding:14px;font-size:16px;background:var(--surface);resize:vertical}'
      +'.nm-ta:focus{outline:0;border-color:#12b886}'
      +'.nm-empty{padding:16px;color:var(--muted);text-align:center}'
      +'.nm-foot{position:sticky;bottom:0;display:flex;gap:12px;padding:14px 0 10px;background:linear-gradient(to top,var(--bg) 72%,transparent)}'
      +'.nm-cancel{flex:0 0 auto;min-width:130px;border:1.5px solid var(--line);background:var(--surface);border-radius:16px;padding:16px;font-size:16px;font-weight:700;cursor:pointer;color:var(--fg)}'
      +'.nm-send{flex:1;border:0;border-radius:16px;padding:16px;font-size:17px;font-weight:800;color:#fff;cursor:pointer;background:linear-gradient(135deg,#21cf9a,#0f9b6c);display:flex;align-items:center;justify-content:center;gap:9px}'
      +'.nm-send-ic{display:inline-flex;width:20px;height:20px}'
      +'.nm-send-ic svg{width:20px;height:20px}';
    try{st.textContent=GWC.scopeCSS(st.textContent);document.head.appendChild(st);}catch(e){}
  }
})();



    
(function(){
  'use strict';
  var closed=function(x){return ['done','closed','cancelled'].includes(x.status);};
  var types={supply:'პროდუქციის მომარაგება',it:'პროგრამული / IT',finance:'ფინანსური საკითხი',repair:'სარემონტო სამუშაოები',swapitem:'ნივთის ამოცვლა',damaged:'დაზიანებული ნივთი',technical:'ტექნიკური პრობლემა',staff:'საწყობის საჭიროებები',complaint:'მომხმარებლის პრეტენზია',vacation:'შვებულება',late:'დაგვიანება / გაცდენა',shiftswap:'ცვლის გადაცვლა',idea:'იდეა',misc:'სხვადასხვა',dismissal:'გათავისუფლება',photos:'ფოტოები',other:'სხვა'};
  window.__gwcContext=function(){return {employeeId:S.emp&&S.emp.id,simulateContacts:hrSimulatedWorkspace(),rawRole:chatAdminActor()?'admin':'employee',role:chatAdminActor()?'manager':'employee'};};
  window.__gwcDirectory=function(){
    var units=col.units.filter(function(u){return u.type!=='org';}).map(function(u){return {id:u.id,name:u.name||u.code||u.id};});
    return {objects:units,branches:units,warehouses:col.units.filter(function(u){return /warehouse|საწყობი/.test(u.type||'');}).map(function(u){return {id:u.id,name:u.name};}),employees:col.employees.map(function(e){return {id:e.id,name:empName(e),phone:e.phone||'',objectId:e.unitId,branchId:e.unitId,status:e.status,role:(col.users.find(function(u){return u.employeeId===e.id;})||{}).role||'employee'};})};
  };
  /* საკითხები: საიტის ნამდვილი საკითხები (/gm-tickets), იმავე სიის სახით */
  var TK={rows:{},more:{},at:{},busy:{}},PER=10,tkT=0;
  /* 2026-12-09: საკითხები გვერდებად — 10 თითო გვერდზე; ძველი (შემდეგი გვერდი) მხოლოდ მაშინ იტვირთება, როცა მასზე გადახვალ. ძებნა სერვერზეა. */
  function tkKey(arch,page,q){return (arch?'arch':'cur')+'|'+page+'|'+q;}
  function tkLoad(k,arch,page,q){
    if(TK.busy[k]||(TK.rows[k]&&Date.now()-TK.at[k]<30000))return;
    TK.busy[k]=1;
    var go=function(){fetch('/gm-tickets?arch='+(arch?1:0)+'&per='+PER+'&page='+page+(q?'&q='+encodeURIComponent(q):''),{credentials:'same-origin',cache:'no-store'}).then(function(r){return r.ok?r.json():Promise.reject(r.status);}).then(function(d){
      TK.busy[k]=0;TK.err=0;TK.rows[k]=(d&&d.rows)||[];TK.more[k]=!!(d&&d.more);TK.at[k]=Date.now();if(d&&d.counts)TK.cnt=d.counts;
      var ae=document.activeElement;if(S.me&&S.view==='workchat'){if(ae&&/^(INPUT|TEXTAREA)$/.test(ae.tagName))tkPaint();else render();}
    }).catch(function(){TK.busy[k]=0;TK.err=1;TK.at[k]=Date.now();if(!TK.rows[k]){TK.rows[k]=[];if(S.me&&S.view==='workchat')render();}});};
    if(q){clearTimeout(tkT);tkT=setTimeout(go,350);}else go();
  }
  /* ძებნისას ველი ფოკუსს არ კარგავს: მხოლოდ საკითხების ბლოკი იცვლება */
  function tkPaint(){try{var box=document.querySelector('.tk-box');if(!box)return render();var arch=S._tkTab==='arch';box.outerHTML=GWC.issueRows(arch,S._chObj||'',S._chQ||'');}catch(e){}}
  GWC.tkPage=function(n){S._tkPage=Math.max(1,n|0);var box=document.querySelector('.tk-box');if(box){box.outerHTML=GWC.issueRows(S._tkTab==='arch',S._chObj||'',S._chQ||'');var b=document.querySelector('.tk-box');if(b&&b.scrollIntoView)b.scrollIntoView({block:'start'});}else render();};
  GWC.issueRows=function(arch,obj,q){
    q=(q||'').trim();var sk=(arch?'a':'c')+'|'+q;if(S._tkKey!==sk){S._tkKey=sk;S._tkPage=1;}
    var page=S._tkPage||1,k=tkKey(arch,page,q);tkLoad(k,arch,page,q);
    /* 2026-12-23 (Claude, №4128): მიმდინარე და მუშავდება საკითხების რაოდენობა და ჯამი სათაურის გვერდით */
    var cn=TK.cnt,cnt=cn?'<span class="tk-cnt"><span class="tk-st tk-pending">მიმდინარე '+(cn.pending|0)+'</span><span class="tk-st tk-preparing">მუშავდება '+(cn.preparing|0)+'</span><span class="tk-st tk-sum">სულ '+((cn.pending|0)+(cn.preparing|0))+'</span></span>':'';
    var head='<div class="tk-h"><b>საკითხები</b>'+cnt+(page>1?'<span class="tk-pg-n">გვერდი '+page+'</span>':'')+'</div>';
    var wrap=function(h){return '<div class="tk-box">'+h+'</div>';};
    var all=TK.rows[k];
    if(!all)return wrap(head+'<div class="tk-note">საკითხები იტვირთება…</div>');
    if(TK.err&&!all.length)return wrap(head+'<div class="tk-note">საკითხების ჩატვირთვა ვერ მოხერხდა. სცადე გვერდის განახლება.</div>');
    var rows=all;
    var pg=(page>1||TK.more[k])?'<div class="tk-pg">'+(page>1?'<button class="tk-pb" onclick="GWC.tkPage('+(page-1)+')">‹ წინა</button>':'<span></span>')+'<span class="tk-pg-n">'+page+'</span>'+(TK.more[k]?'<button class="tk-pb" onclick="GWC.tkPage('+(page+1)+')">შემდეგი ›</button>':'<span></span>')+'</div>':'';
    if(!rows.length)return wrap(head+'<div class="tk-note">'+(q?'ძებნით საკითხი ვერ მოიძებნა.':(page>1?'ამ გვერდზე საკითხი აღარ არის.':(arch?'დასრულებული საკითხი არ არის.':'მიმდინარე საკითხი არ არის.')))+'</div>'+pg);
    return wrap(head+'<div class="cu-list">'+rows.map(function(it){
      var marker=isUrgentIssue(it)?'<span role="img" aria-label="სასწრაფო" title="სასწრაფო">⚡</span> ':'';
      return '<button class="cu-row'+(it.unread?' tk-un':'')+'" onclick="GWC.issue(\'issue=t'+encodeURIComponent(it.id)+'\')"><span class="cu-ic cu-iss">▤</span><span class="cu-bd"><b class="cu-nm tk-pl">'+marker+esc(it.place||it.sender||'საკითხი')+'</b>'+(it.sender&&it.place?'<span class="tk-who">'+esc(it.sender)+'</span>':'')+'<span class="cu-last tk-sub">#'+esc(it.id)+' · '+esc(it.title||'საკითხი')+'</span><span class="cu-last">'+esc(it.last||'')+'</span></span><span class="cu-rt"><span class="cu-tm">'+esc(chatWhen(it.at||''))+'</span><span class="tk-st tk-'+esc(it.status)+'">'+esc(it.statusLabel)+'</span></span></button>';
    }).join('')+'</div>'+pg);
  };
  try{var tks=document.createElement('style');tks.textContent='.tk-h{flex-wrap:wrap}.tk-cnt{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}.tk-cnt .tk-st{margin-top:0;font-size:12px;padding:3px 10px}.tk-cnt .tk-sum{background:#ede9fe;color:#5b21b6}.tk-pg{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px 18px}.tk-pb{border:0;background:var(--accent-soft,#efeaf9);color:var(--accent,#6d4fd1);font:inherit;font-weight:700;font-size:15px;padding:10px 16px;border-radius:12px;cursor:pointer}.tk-pg-n{font-size:13px;font-weight:700;color:var(--muted,#7a7386)}.tk-pl{font-size:16px!important;font-weight:800!important;white-space:normal!important}.tk-who{display:block;font-size:14.5px;font-weight:700;color:#1d4ed8;margin-top:1px}.tk-sub{font-size:12.5px!important;opacity:.85}.tk-h{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px 6px}.tk-h b{font-size:16px}.tk-all{border:0;background:var(--accent-soft,#efeaf9);color:var(--accent,#6d4fd1);font:inherit;font-weight:700;font-size:13px;padding:8px 12px;border-radius:12px;cursor:pointer}.tk-note{padding:10px 16px 16px;color:var(--muted,#7a7386);font-size:14px}.tk-st{display:inline-block;margin-top:4px;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:#eef0f4;color:#4b5563;white-space:nowrap}.tk-pending{background:#fdf0d5;color:#9a6700}.tk-preparing{background:#dbeafe;color:#1d4ed8}.tk-show_user{background:#fee2e2;color:#b91c1c}.tk-done,.tk-completed{background:#dcfce7;color:#15803d}.tk-cancel{background:#f3f4f6;color:#6b7280}.cu-row.tk-un .cu-nm{font-weight:800}.cu-row.tk-un .cu-last:last-child{font-weight:700;color:var(--fg,#1f1b2d)}.cu-row .cu-rt{display:flex;flex-direction:column;align-items:flex-end}';document.head.appendChild(tks);}catch(e){}
  var issueVisit;
  function isUrgentIssue(ticket){return ticket.priority==='critical'||ticket.priority==='hard';}
  function dismissIssue(){
    var frame=document.getElementById('ghr-workchat-issue-frame');
    if(!frame)return;
    frame.remove();TK.at={};
    if(S.me&&S.view==='workchat')render();
  }
  GWC.closeIssue=function(){
    /* ჯერ ფანჯარა იხურება, მერე სწორდება ისტორია — ტელეფონის ბრაუზერში მხოლოდ history.back() ხანდახან არაფერს ხურავდა */
    var v=issueVisit;issueVisit=null;dismissIssue();
    try{if(v&&history.state&&history.state.hrIssue===v.key)history.back();}catch(e){}
  };
  window.addEventListener('popstate',function(event){
    if(event.state?.hrIssue&&issueVisit?.key===event.state.hrIssue&&issueVisit.account===S.me?.id&&
       issueVisit.employee===S.emp?.id&&S.view==='workchat')showIssue(issueVisit.route);
    else dismissIssue();
  });
  /* ---- ძველი დიზაინის ფორმა ნამდვილ საკითხებზე: iframe-ის „მოწყობილობის საცავი“ სერვერით არის ჩანაცვლებული ---- */
  var SV={data:null,raw:null,sent:{},chain:Promise.resolve()};
  var TYPE_NAMES={supply:'პროდუქციის მომარაგება / ჰიგიენური',it:'პროგრამული / IT მხარდაჭერა',finance:'ფინანსური საკითხი',repair:'სარემონტო სამუშაოები',swapitem:'ნივთის ამოცვლა',damaged:'დაზიანებული ნივთი',technical:'ტექნიკური პრობლემა',staff:'საწყობის თანამშრომლების საჭიროებები',complaint:'მომხმარებლის პრეტენზია',vacation:'შვებულება',late:'დაგვიანება / გაცდენა',shiftswap:'ცვლის გადაცვლა',idea:'იდეა / განვითარების შეთავაზება',misc:'სხვადასხვა',dismissal:'სამსახურიდან გათავისუფლება',photos:'ფოტოები'};
  var ST_IN={pending:'ongoing',preparing:'ongoing',show_user:'ongoing',done:'done',completed:'closed',cancel:'cancelled'},ST_OUT={ongoing:'pending',done:'done',closed:'completed',cancelled:'cancel'};
  function svNorm(x){return String(x||'').replace(/\s+/g,' ').trim().toLowerCase();}
  function svBuild(d){
    var typeBy={};Object.keys(TYPE_NAMES).forEach(function(k){typeBy[svNorm(TYPE_NAMES[k])]=k;});
    var sent={};
    var issues=(d.issues||[]).map(function(t){
      var ms=t.messages||[],first=ms[0]||{},typeId=typeBy[svNorm(t.title)]||'other';
      var desc=(typeId==='other'&&t.title?'['+t.title+'] ':'')+(first.text||'').replace(/<[^>]*>/g,'');
      var hist=(t.logs||[]).map(function(l,n,a){return {from:n?ST_IN[a[n-1].status]:undefined,to:ST_IN[l.status]||'ongoing',by:'u'+l.uid,byName:l.name,at:l.at};});
      var last=ms[ms.length-1]||{};
      var it={id:'t'+t.id,number:t.id,typeId:typeId,status:ST_IN[t.status]||'ongoing',urgent:isUrgentIssue(t),
        registrant:{id:'u'+first.uid,name:first.name||'—',phone:first.tel||t.phone||''},objectId:'place',objectName:first.place||'',warehouseId:'',description:desc,
        assignees:(t.users||[]).map(function(u){return {id:'u'+u.id,name:u.name};}),attachments:[],
        messages:ms.map(function(m){var o={authorId:'u'+m.uid,authorName:m.name,text:String(m.text||'').replace(/<[^>]*>/g,'')+(m.image&&!m.data?'\n📎 სურათი დართულია':''),at:m.at};if(m.data)o.attachment={name:'სურათი',type:(/^data:([^;]+)/.exec(m.data)||[])[1]||'image/jpeg',size:0,data:m.data};return o;}),
        history:hist.length?hist:[{to:'ongoing',by:'u'+first.uid,byName:first.name||'',at:t.createdAt}],createdAt:t.createdAt,updatedAt:last.at||t.createdAt};
      sent[it.id]={tid:t.id,msgs:it.messages.length,status:it.status,ass:it.assignees.map(function(a){return a.id;})};
      return it;
    });
    SV.sent=sent;SV.data=d;
    SV.raw=JSON.stringify({seq:issues.reduce(function(m,x){return Math.max(m,x.number);},0),issues:issues});
  }
  function svPics(d,id){
    /* გახსნილი საკითხის სურათები data:-ად გარდაიქმნება, რადგან ფორმის ჩარჩო გარე მისამართიდან სურათს ვერ ტვირთავს */
    var t=id&&(d.issues||[]).find(function(x){return String(x.id)===String(id);});
    var ms=t?(t.messages||[]).filter(function(m){return m.img;}).slice(0,12):[];
    return Promise.all(ms.map(function(m){return fetch(m.img,{credentials:'same-origin'}).then(function(r){return r.ok?r.blob():null;}).then(function(b){if(!b||b.size>5*1024*1024||!/^image\//.test(b.type))return;return new Promise(function(res){var fr=new FileReader();fr.onload=function(){m.data=fr.result;res();};fr.onerror=function(){res();};fr.readAsDataURL(b);});}).catch(function(){});})).then(function(){return d;});
  }
  function svLoad(id){return fetch('/gm-tickets/full'+(id?'?id='+encodeURIComponent(id):''),{credentials:'same-origin',cache:'no-store'}).then(function(r){return r.ok?r.json():Promise.reject(r.status);}).then(function(d){return svPics(d,id);}).then(function(d){svBuild(d);return d;});}
  function svPost(path,body){return fetch('/gm-tickets/'+path,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','Accept':'application/json','X-CSRF-TOKEN':(SV.data||{}).csrf||''},body:JSON.stringify(body)}).then(function(r){return r.ok?r.json():Promise.reject(r.status);});}
  function svFail(){try{toast('სერვერზე შენახვა ვერ მოხერხდა. გადაამოწმე ინტერნეტი და სცადე თავიდან.');}catch(e){}}
  function svQueue(fn){SV.chain=SV.chain.then(fn).catch(svFail);}
  function svImg(f){return f&&/^data:image\//.test(f.data||'')?f.data:null;}
  function svWrite(prev,next){
    var db=JSON.parse(next);
    (db.issues||[]).forEach(function(it){
      var st=SV.sent[it.id];
      if(!st){
        st=SV.sent[it.id]={tid:null,msgs:(it.messages||[]).length,status:it.status,ass:(it.assignees||[]).map(function(a){return a.id;})};
        var body={type:TYPE_NAMES[it.typeId]||'სხვა',message:it.description,urgent:!!it.urgent,image:svImg((it.attachments||[])[0])};
        svQueue(function(){return svPost('create',body).then(function(r){if(!r||!r.id)return Promise.reject(0);st.tid=r.id;TK.at={};});});
        return;
      }
      var ms=it.messages||[];
      ms.slice(st.msgs).forEach(function(m){var body={message:m.text||'📎',image:svImg(m.attachment)};svQueue(function(){return st.tid?svPost(st.tid+'/message',body):Promise.reject(0);});});
      st.msgs=ms.length;
      if(it.status!==st.status){var out=ST_OUT[it.status];st.status=it.status;if(out)svQueue(function(){return st.tid?svPost(st.tid+'/status',{status:out}).then(function(){TK.at={};}):Promise.reject(0);});}
      var now=(it.assignees||[]).map(function(a){return a.id;});
      now.filter(function(x){return st.ass.indexOf(x)<0;}).forEach(function(x){svQueue(function(){return svPost(st.tid+'/users',{user_id:+String(x).slice(1)});});});
      st.ass.filter(function(x){return now.indexOf(x)<0;}).forEach(function(x){svQueue(function(){return svPost(st.tid+'/users',{user_id:+String(x).slice(1),remove:true});});});
      st.ass=now;
    });
    SV.raw=next;
  }
  function svInstall(){
    var d=SV.data,meId='u'+d.me.id;
    window.__gwcIssueStore=function(){return {space:'server',read:function(){return SV.raw;},write:svWrite};};
    window.__gwcContext=function(){return {employeeId:meId,simulateContacts:false,rawRole:d.seesAll?'admin':'employee',role:d.seesAll?'manager':'employee'};};
    window.__gwcDirectory=function(){
      var emps=(d.users||[]).map(function(u){return {id:'u'+u.id,name:u.name,phone:u.tel||'',objectId:'place',branchId:'place',status:'active',role:'employee'};});
      if(!emps.some(function(e){return e.id===meId;}))emps.unshift({id:meId,name:d.me.name,phone:d.me.tel||'',objectId:'place',branchId:'place',status:'active',role:'employee'});
      return {objects:[{id:'place',name:d.me.place||''}],branches:[{id:'place',name:d.me.place||''}],warehouses:[],employees:emps};
    };
  }
  GWC.issue=function(route){
    if(!S.me||!S.emp||S.view!=='workchat')return;
    var previous=issueVisit;
    issueVisit={key:Date.now().toString(36)+Math.random().toString(36).slice(2),account:S.me.id,employee:S.emp.id,route:route||''};
    try{
      var state=Object.assign({},history.state,{hrIssue:issueVisit.key});
      if(previous&&history.state?.hrIssue===previous.key)history.replaceState(state,'');
      else history.pushState(state,'');
    }catch{issueVisit=null;}
    var rm=/^issue=t(\d+)$/.exec(route||'');SV.chain.then(function(){return svLoad(rm&&rm[1]);}).then(function(){svInstall();showIssue(route);var m=rm;if(m)svPost(m[1]+'/seen',{}).catch(function(){});}).catch(function(){try{toast('საკითხების ჩატვირთვა ვერ მოხერხდა.');}catch(e){}});
  };
  function showIssue(route){
    var old=document.getElementById('ghr-workchat-issue-frame');if(old)old.remove();
    var wrap=document.createElement('div');wrap.id='ghr-workchat-issue-frame';wrap.className='gm-embed';wrap.style='position:fixed;inset:0;z-index:1000;background:var(--bg);display:flex;flex-direction:column';
    var back=document.createElement('button');back.textContent='← სამსახურებრივი ჩატი';back.className='btn';back.style='flex:0 0 auto;min-height:48px;text-align:left;border-radius:0';back.onclick=GWC.closeIssue;
    var fr=document.createElement('iframe');fr.title='საკითხის რეგისტრაცია და მიმოწერა';fr.style='width:100%;flex:1;min-height:0;border:0';fr.setAttribute('allow',"camera 'none'; microphone 'none'; geolocation 'none'");fr.src='./workchat-issues.html?'+(route||'');wrap.append(back,fr);document.body.appendChild(wrap);fr.addEventListener('load',function(){try{(function(doc){
      GWC.followComposer(doc,'#msgInput',function(input){return input.closest('.chat')?.querySelector('.chat-body');});
      /* დეტალებში აქცენტი: რომელი ობიექტი და რომელი თანამშრომელი წერს; საკითხის სათაური — პატარად */
      function fx(){try{var m=doc.querySelector('.d-head-main');if(!m||m.getAttribute('data-gm'))return;var h2=m.querySelector('h2'),sub=m.querySelector('.sub');if(!h2||!sub)return;m.setAttribute('data-gm','1');
        var subject=h2.textContent.trim(),obj='';[].forEach.call(sub.childNodes,function(n){if(n.nodeType===3)obj+=n.textContent});obj=obj.replace(/[·\s]+/g,' ').trim();
        var b=doc.querySelector('.contact .cn b'),ph=doc.querySelector('.contact .phone-txt');var name=b?b.textContent.trim():'',phone=ph?ph.textContent.trim():'';
        h2.textContent=obj||subject;h2.style.fontSize='22px';h2.style.lineHeight='1.25';h2.style.fontWeight='800';
        var who=doc.createElement('div');who.style.marginTop='6px';who.style.fontSize='17px';who.style.fontWeight='800';who.style.color='#1d4ed8';who.textContent=(name&&name!=='—'?name:'უცნობი თანამშრომელი')+(phone?' · '+phone:'');h2.parentNode.insertBefore(who,h2.nextSibling);
        [].slice.call(sub.childNodes).forEach(function(n){if(n.nodeType===3||(n.nodeType===1&&n.tagName.toLowerCase()==='svg'))sub.removeChild(n)});
        var t=doc.createElement('span');t.textContent=' · '+subject;var num=sub.querySelector('.card-num');if(num&&num.nextSibling)sub.insertBefore(t,num.nextSibling);else sub.appendChild(t);sub.style.marginTop='6px';sub.style.fontSize='13px';
      }catch(e){}}
      try{new MutationObserver(fx).observe(doc.documentElement,{childList:true,subtree:true})}catch(e){}fx();
    })(fr.contentDocument);}catch(e){}try{fr.contentDocument.addEventListener('click',function(e){var el=e.target&&e.target.closest&&e.target.closest('[data-open]');var m=el&&/^t(\d+)$/.exec(el.getAttribute('data-open')||'');if(m)svPost(m[1]+'/seen',{}).catch(function(){});},true);}catch(e){}});
  }
  // Remove only the two highlighted shortcuts from this new-chat surface.
  // Shared official/control functions and stored records remain available elsewhere.
  GWC.cleanView=function(html){
    var doc=new DOMParser().parseFromString(html,'text/html');
    if(!S._chNew&&(S._chIntra||S._chId)){
      var back=doc.createElement('button');
      back.type='button';
      back.className='cu-return';
      back.textContent='← უკან';
      back.setAttribute('onclick','GWC.backToChats()');
      var existing=doc.querySelector('.chx-head .chx-back');
      if(existing)existing.replaceWith(back);
      else (doc.querySelector('.ig-head')||doc.body).prepend(back);
    }
    doc.querySelectorAll('.ch-qb.off, .ch-seg button[onclick*="S._chCtrl=true"]').forEach(function(button){button.remove();});
    doc.querySelectorAll('.ch-quick').forEach(function(row){row.style.gridTemplateColumns='repeat('+row.children.length+', minmax(0, 1fr))';});
    return doc.body.innerHTML;
  };
  var view=function(){if(!S.me||!S.emp)return '';return '<section id="ghr-new-chat">'+GWC.cleanView(GWC.view())+'</section>';};
  EXTRA_VIEWS.workchat=view;V3MAP.workchat=view;V3TITLE.workchat='სამსახურებრივი ჩატი';PH.workchat=['chat','სამსახურებრივი ჩატი და საკითხები'];ICONS.workchat=ICONS.chat;if(typeof GICONS!=='undefined')GICONS.workchat=GICONS.chat;
  var oldNav=V3NAV;V3NAV=function(){var rows=oldNav.apply(this,arguments).map(function(r){return r.slice();});if(!rows.some(function(r){return r[0]==='workchat';})){var at=rows.findIndex(function(r){return r[0]==='chat';});rows.splice(at<0?rows.length:at+1,0,['workchat','სამსახურებრივი ჩატი']);}return rows;};
  // Preserve each chat route's independent view state; no chat records/statuses are transformed.
  var saved={chat:{},workchat:{}},oldGo=go;
  go=function(v,p){var from=S.view;if(v!==from&&(v==='chat'||v==='workchat'||from==='chat'||from==='workchat')){if(from==='chat'||from==='workchat'){var own={};Object.keys(S).filter(function(k){return k.indexOf('_ch')===0;}).forEach(function(k){own[k]=S[k];});saved[from]=own;}if(v==='chat'||v==='workchat'){Object.keys(S).filter(function(k){return k.indexOf('_ch')===0;}).forEach(function(k){delete S[k];});Object.assign(S,saved[v]);}}return oldGo(v,p);};
  var mo=new MutationObserver(function(){var f=document.getElementById('ghr-workchat-issue-frame');if(f&&(!S.me||S.view!=='workchat'))f.remove();});mo.observe(document.getElementById('app'),{childList:true});
})();

/* Retire only the legacy chat entry. Shared conversation records and handlers
   remain intact because the new work chat uses the same history and statuses. */
(function(){
  var previousNav=V3NAV;
  V3NAV=function(){return previousNav.apply(this,arguments).filter(function(row){return row[0]!=='chat';});};
  var previousGo=go;
  go=function(view,param){return previousGo.call(this,view==='chat'?'workchat':view,param);};
  // Notifications also assign S.view directly: normalize before rendering so
  // their conversation selection survives and opens inside the new work chat.
  var previousRender=render;
  render=function(){if(S.view==='chat')S.view='workchat';return previousRender.apply(this,arguments);};
  EXTRA_VIEWS.chat=EXTRA_VIEWS.workchat;
  V3MAP.chat=V3MAP.workchat;
  V3TITLE.chat=V3TITLE.workchat;
  render();
})();

/* ჩატის გახსნა = წაკითხული: მართვის ხედში ჩატის გახსნისას მისი ყველა საუბარი წაკითხულად ინიშნება
   (ადრე მხოლოდ მიმღები ობიექტის ხედი ნიშნავდა, ამიტომ სიაში რიცხვი რჩებოდა). */
(function(){
  if(typeof chatOpen!=='function'||typeof chatConvsOf!=='function'||typeof chatConvUnread!=='function'||typeof chatMarkRead!=='function')return;
  var busy=false,failed={},timer=null;
  async function markAll(id){
    if(busy||!id||failed[id]||S.viewAs||!S.me)return;
    var cvs;try{cvs=chatConvsOf(id).filter(function(cv){return chatConvUnread(cv)>0})}catch(e){return}
    if(!cvs.length)return;
    busy=true;
    try{for(var i=0;i<cvs.length;i++)await chatMarkRead(cvs[i].id)}catch(e){failed[id]=true}
    busy=false;
    try{render()}catch(e){}
  }
  var _open=chatOpen;
  chatOpen=function(id){var r=_open.apply(this,arguments);setTimeout(function(){markAll(id)},500);return r};
  var _render=render;
  render=function(){
    var r=_render.apply(this,arguments);
    try{if(S._chId&&!busy&&!failed[S._chId]){clearTimeout(timer);timer=setTimeout(function(){if(S._chId)markAll(S._chId)},800)}}catch(e){}
    return r;
  };
})();

/* მთავარი გვერდის „ჩატი და საკითხები" ღილაკი: წითელია მხოლოდ მაშინ, როცა წასაკითხი მაქვს
   (წაუკითხავი ჩატი ან საკითხი). ღია საკითხების საერთო რაოდენობა რჩება დირექტორის დაფაზე. */
(function(){
  var TKU={n:null,at:0,busy:0};
  function poke(){try{var x=document.createElement('i');x.hidden=true;document.body.appendChild(x);x.remove()}catch(e){}}
  function tickets(){
    if(TKU.busy||Date.now()-TKU.at<30000)return;
    TKU.busy=1;
    fetch('/gm-tickets?arch=0&unread=1',{credentials:'same-origin',cache:'no-store'}).then(function(r){return r.ok?r.json():Promise.reject(r.status)}).then(function(d){
      var n=(d&&d.unread!=null)?(+d.unread||0):((d&&d.rows)||[]).filter(function(r){return r.unread}).length,ch=n!==TKU.n;
      TKU.n=n;TKU.at=Date.now();TKU.busy=0;if(ch)poke();
    }).catch(function(){TKU.busy=0;TKU.at=Date.now();if(TKU.n===null){TKU.n=0;poke()}});
  }
  function chats(){
    try{
      if(!S.me||!S.emp)return 0;
      var sum=function(cvs){return cvs.reduce(function(n,cv){return n+(chatConvUnread(cv)||0)},0)};
      if(typeof isAdmin==='function'&&isAdmin()&&typeof chatCanCtrl==='function'&&chatCanCtrl())
        return (col.chats||[]).filter(function(c){return c.status!=='archived'}).reduce(function(n,c){return n+sum(chatConvsOf(c.id))},0);
      var n=sum(chatMyRecvConvs());
      var gu=(typeof chatIgUnit==='function')?chatIgUnit():'';
      if(gu){var r=byId('chatread','ig_'+gu+'_'+S.me.id),ls=r?r.at:'';n+=(col.igmsg||[]).filter(function(m){return m.unit===gu&&m.byEmp!==S.emp.id&&m.at>ls}).length}
      return n;
    }catch(e){return 0}
  }
  window.gmTileStatus=function(k,s){
    if(k!=='v:workchat'||!s)return s;
    tickets();
    var n=chats()+(TKU.n||0);
    return n>0?['red','წაუკითხავია: '+n,s[2],s[3]]:['none','',s[2],s[3]];
  };
})();
