;(function(){if(window.gmBugOpen)return;/* gm-bug.js (2026-12-08): „პრობლემის დაფიქსირება“ მართვის გვერდებზე — იგივე ფორმა, რაც HR-ში. იტვირთება მხოლოდ ღილაკზე დაჭერისას (gm-shell.js).
   წყარო: gm-hr.js V40.
   ზედა პანელში, ლოგოს შემდეგ — ღილაკი „პრობლემა“. დაჭერისას ჯერ გვერდის სურათს იღებს (gm-shot.js, html2canvas-pro),
   მერე ხსნის ფორმას: სურათი (გადიდებით), აუცილებელი აღწერა, ავტომატური ინფორმაცია (გვერდი, თანამშრომელი, ობიექტი,
   დრო) და ტექნიკური დეტალები (მისამართი, მოწყობილობა, ეკრანი, ვერსია, ბოლო შეცდომები). „ადმინთან გაგზავნა“ ქმნის
   საკითხს საიტის საკითხებში (/gm-tickets/create, ტიპი „პრობლემის დაფიქსირება“, სურათით). ადმინის პანელში —
   ბლოკი „პრობლემის შეტყობინებები“: სია, სურათი, აღწერა, პასუხი, „მოგვარდა“ / „გაუქმება“. */
var TYPE='პრობლემის დაფიქსირება',VER='admin';
var ERR=window.__gmErr=window.__gmErr||[];/* შეცდომებს gm-shell.js აგროვებს გვერდის ჩატვირთვიდანვე */
function pushErr(t){try{t=String(t||'').replace(/\s+/g,' ').slice(0,220);if(!t)return;var d=new Date();ERR.push(('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)+' '+t);if(ERR.length>8)ERR.shift()}catch(e){}}
try{if(!window.__gmErrOn)addEventListener('error',function(e){if(e&&e.message)pushErr(e.message+(e.filename?' @'+String(e.filename).replace(location.origin,'').split('?')[0]+':'+(e.lineno||0):''))});
 addEventListener('unhandledrejection',function(e){var r=e&&e.reason;pushErr('Promise: '+(r&&(r.message||r.status)||r))})}catch(e){}
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function T(d,f){try{var v=f();return v==null?d:v}catch(e){return d}}
var IC_BUG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 7V6a4 4 0 0 1 8 0v1"/><rect x="6" y="7" width="12" height="13" rx="6"/><path d="M12 11v9M3 13h3M18 13h3M4 7l2.5 2M20 7l-2.5 2M4 20l2.5-2.5M20 20l-2.5-2.5"/></svg>';
var IC_SEND='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>';
var IC_X='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
var IC_EXP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
var IC_OK='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#16a34a"/><path d="m7 12.5 3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var IC_INFO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5v.5"/></svg>';
try{var st=document.createElement('style');st.id='gm-bug-css';st.textContent=''
 +'.gm-bug{display:inline-flex;align-items:center;gap:7px;height:46px;padding:0 15px;border-radius:14px;border:1px solid #e2d9fb;background:#f4f0ff;color:#5b3fd9;font:inherit;font-size:14px;font-weight:600;cursor:pointer;flex:0 0 auto;box-shadow:0 4px 11px rgba(90,70,160,.12);-webkit-tap-highlight-color:transparent;white-space:nowrap;margin:0 auto 0 4px}'
 +'.gm-bug svg{width:19px;height:19px;flex:0 0 auto}.gm-bug:active{transform:scale(.96)}.gm-bug.busy{opacity:.65;pointer-events:none}.gm-bug.busy svg{animation:gmBugSpin 1s linear infinite}'
 +'@keyframes gmBugSpin{to{transform:rotate(360deg)}}'
 +'.dtop .gm-bug{margin:0 6px 0 0}'
 +'@media(max-width:430px){.gm-bug{height:42px;padding:0 11px;border-radius:12px;font-size:13px;gap:5px}.gm-bug svg{width:17px;height:17px}}'
 +'@media(max-width:440px){.gm-bug span{display:none}.gm-bug{width:42px;padding:0;justify-content:center;gap:0}.gm-bug svg{width:20px;height:20px}}'
 +'.gm-bugm{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;background:rgba(17,12,40,.45);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}'
 +'.gm-bugs-sh{width:100%;max-width:560px;max-height:94vh;overflow:auto;background:#fff;color:#1f1b2d;border-radius:22px 22px 0 0;padding:18px 18px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -12px 40px rgba(20,10,60,.25);font-size:14px;line-height:1.45;-webkit-overflow-scrolling:touch}'
 +'@media(min-width:700px){.gm-bugm{align-items:center}.gm-bugs-sh{border-radius:22px;padding:22px}}'
 +'.gm-bugs-hd{display:flex;align-items:center;gap:10px;margin:0 0 12px}.gm-bugs-hd h2{flex:1;margin:0;font-size:19px;font-weight:700}'
 +'.gm-bugs-x{width:38px;height:38px;border:0;border-radius:12px;background:#f3f1f8;color:#1f1b2d;display:grid;place-items:center;cursor:pointer}.gm-bugs-x svg{width:20px;height:20px}'
 +'.gm-bugs-ok{display:flex;align-items:center;gap:9px;padding:10px 12px;border-radius:12px;background:#ecfdf3;border:1px solid #c9f0d8;color:#14532d;font-size:13.5px;margin:0 0 12px}.gm-bugs-ok svg{width:20px;height:20px;flex:0 0 auto}'
 +'.gm-bugs-warn{padding:10px 12px;border-radius:12px;background:#fff7ed;border:1px solid #fde1c3;color:#7c2d12;font-size:13.5px;margin:0 0 12px}'
 +'.gm-bugs-shot{position:relative;display:flex;justify-content:center;margin:0 0 14px}.gm-bugs-shot img{max-width:100%;max-height:240px;border-radius:12px;border:1px solid #e7e3f1;box-shadow:0 6px 18px rgba(30,20,70,.12);cursor:zoom-in;background:#faf9fc}'
 +'.gm-bugs-exp{position:absolute;top:6px;right:6px;width:38px;height:38px;border-radius:12px;border:1px solid #e7e3f1;background:#fff;color:#1f1b2d;display:grid;place-items:center;cursor:pointer;box-shadow:0 4px 12px rgba(30,20,70,.12)}.gm-bugs-exp svg{width:18px;height:18px}'
 +'.gm-bugs-lb{display:block;font-weight:700;margin:0 0 6px}.gm-bugs-lb b{color:#dc2626}'
 +'.gm-bugs-ta{width:100%;box-sizing:border-box;min-height:88px;resize:vertical;border:1px solid #ddd8ea;border-radius:12px;padding:10px 12px;font:inherit;font-size:15px;color:inherit;background:#fff}.gm-bugs-ta:focus{outline:none;border-color:#7c5cf0;box-shadow:0 0 0 3px rgba(124,92,240,.15)}'
 +'.gm-bugs-ta.bad{border-color:#dc2626;box-shadow:0 0 0 3px rgba(220,38,38,.12)}'
 +'.gm-bugs-hint{font-size:12.5px;color:#7a7590;margin:5px 2px 14px}.gm-bugs-hint.bad{color:#dc2626}'
 +'.gm-bugs-inf{border-radius:14px;background:#f5f2ff;border:1px solid #ebe5fd;padding:12px 14px;margin:0 0 14px}'
 +'.gm-bugs-inf h3{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-size:14.5px;font-weight:700;color:#3b2a8a}.gm-bugs-inf h3 svg{width:19px;height:19px;color:#5b3fd9}'
 +'.gm-bugs-kv{display:grid;grid-template-columns:auto 1fr;gap:3px 10px;font-size:13px;margin:0 0 0 27px}.gm-bugs-kv dt{color:#7a7590}.gm-bugs-kv dd{margin:0;color:#1f1b2d;word-break:break-word}'
 +'.gm-bugs-det{margin:10px 0 0;border-top:1px solid #e6e0f8;padding-top:8px}.gm-bugs-det summary{cursor:pointer;font-weight:700;font-size:13.5px;color:#3b2a8a;list-style:none;display:flex;justify-content:space-between}.gm-bugs-det summary::-webkit-details-marker{display:none}.gm-bugs-det summary:after{content:"⌄";font-size:16px;line-height:1}.gm-bugs-det[open] summary:after{content:"⌃"}'
 +'.gm-bugs-det .gm-bugs-kv{margin:8px 0 0}'
 +'.gm-bugs-send{width:100%;height:50px;border:0;border-radius:14px;background:#6d4ae0;color:#fff;font:inherit;font-size:15.5px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:9px;cursor:pointer;box-shadow:0 8px 20px rgba(109,74,224,.32)}.gm-bugs-send svg{width:19px;height:19px}.gm-bugs-send:disabled{opacity:.6;cursor:default}'
 +'.gm-bugs-cancel{display:block;margin:10px auto 0;border:0;background:none;color:#7a7590;font:inherit;font-size:14px;cursor:pointer;padding:6px 14px}'
 +'.gm-bugs-err{color:#b91c1c;font-size:13px;margin:-4px 2px 10px}'
 +'.gm-bugs-done{text-align:center;padding:18px 6px 8px}.gm-bugs-done svg{width:54px;height:54px}.gm-bugs-done h3{margin:10px 0 6px;font-size:18px}.gm-bugs-done p{margin:0 0 14px;color:#5f5a73}'
 +'.gm-bugv{position:fixed;inset:0;z-index:2147483600;background:rgba(10,8,20,.92);display:flex;align-items:center;justify-content:center;padding:12px;cursor:zoom-out}.gm-bugv img{max-width:100%;max-height:100%;border-radius:10px}'
 +'.gm-bugv .gm-bugs-x{position:fixed;top:calc(12px + env(safe-area-inset-top));right:12px;background:rgba(255,255,255,.92)}'
 +'.gm-bugs-file{display:inline-flex;align-items:center;gap:6px;margin-top:8px;font-weight:600;color:#5b3fd9;cursor:pointer}.gm-bugs-file input{display:none}'
 /* ადმინის ბლოკი */
 +'.gm-bugs{margin:0 0 16px}.gm-bugs .pxt-sec{display:flex;align-items:center;gap:8px}'
 +'.gm-bc{font-size:12px;font-weight:700;padding:2px 9px;border-radius:999px;background:#fee2e2;color:#b91c1c}.gm-bc.z{background:#ecfdf3;color:#166534}'
 +'.gm-bl{display:grid;gap:8px}.gm-bi{display:flex;gap:12px;align-items:center;width:100%;text-align:left;font:inherit;color:inherit;background:var(--surface,#fff);border:1px solid var(--line,#e5e7eb);border-radius:14px;padding:10px;cursor:pointer}'
 +'.gm-bi:hover{border-color:#c9bcf7}.gm-bi.unread{border-color:#a78bfa;box-shadow:0 0 0 2px rgba(167,139,250,.18)}'
 +'.gm-bth{width:58px;height:58px;flex:0 0 auto;border-radius:10px;object-fit:cover;object-position:top;background:#f3f1f8;border:1px solid #ece8f5;display:grid;place-items:center;color:#9a8fd0}.gm-bth svg{width:24px;height:24px}'
 +'.gm-bb{flex:1;min-width:0}.gm-bb strong{display:block;font-size:14px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gm-bb span{display:block;font-size:12.5px;color:var(--muted,#6b7280);margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
 +'.gm-bs{flex:0 0 auto;font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px}.gm-bs.o{background:#fef3c7;color:#92400e}.gm-bs.d{background:#dcfce7;color:#166534}.gm-bs.c{background:#e5e7eb;color:#374151}'
 +'.gm-bmore{font:inherit;font-size:13px;border:0;background:none;color:#5b3fd9;font-weight:600;cursor:pointer;padding:6px 2px}'
 +'.gm-bempty{padding:14px;border:1px dashed var(--line,#e5e7eb);border-radius:12px;color:var(--muted,#6b7280);font-size:13px}'
 +'.gm-bmsg{border-radius:12px;background:#f7f6fb;padding:9px 12px;margin:0 0 8px;font-size:13.5px;white-space:pre-wrap;word-break:break-word}.gm-bmsg small{display:block;color:#7a7590;font-size:12px;margin-bottom:3px}.gm-bmsg img{max-width:100%;border-radius:8px;margin-top:6px;cursor:zoom-in}'
 +'.gm-bacts{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 4px}.gm-bacts button{flex:1 1 140px;height:44px;border-radius:12px;font:inherit;font-weight:700;cursor:pointer;border:1px solid #ddd8ea;background:#fff;color:#1f1b2d}.gm-bacts .ok{background:#16a34a;border-color:#16a34a;color:#fff}.gm-bacts .rep{background:#6d4ae0;border-color:#6d4ae0;color:#fff}';
 document.head.appendChild(st)}catch(e){}

/* ---------- ავტომატური ინფორმაცია ---------- */
function two(n){return ('0'+n).slice(-2)}
function nowStr(d){d=d||new Date();return two(d.getDate())+'.'+two(d.getMonth()+1)+'.'+d.getFullYear()+', '+two(d.getHours())+':'+two(d.getMinutes())}
var ME=null;
function pageName(){var h=T('',function(){var x=document.querySelector('.page-title-box h4, .page-content h1, .page-content h4, h1');return x&&x.innerText.trim()});
 return String(h||document.title||location.pathname).replace(/\s+/g,' ').slice(0,120)}
function unitStr(){return T('—',function(){return (ME&&ME.place)||'—'})}
function empStr(){return T('—',function(){return (ME&&ME.name)||'—'})}
function device(){var u=navigator.userAgent||'',os='',br='';var m;
 if(m=u.match(/iPhone OS (\d+)[._](\d+)/))os='iPhone, iOS '+m[1]+'.'+m[2];else if(m=u.match(/iPad.*OS (\d+)[._](\d+)/))os='iPad, iOS '+m[1]+'.'+m[2];
 else if(m=u.match(/Android ([\d.]+)(?:; ([^;)]+))?/))os='Android '+m[1]+(m[2]?' ('+m[2].trim()+')':'');
 else if(/Windows NT 10/.test(u))os='Windows 10/11';else if(/Mac OS X/.test(u))os='macOS';else if(/Linux/.test(u))os='Linux';
 if(m=u.match(/Edg\/(\d+)/))br='Edge '+m[1];else if(m=u.match(/CriOS\/(\d+)/))br='Chrome '+m[1];else if(m=u.match(/FxiOS\/(\d+)|Firefox\/(\d+)/))br='Firefox '+(m[1]||m[2]);
 else if(m=u.match(/Chrome\/(\d+)/))br='Chrome '+m[1];else if(m=u.match(/Version\/([\d.]+).*Safari/))br='Safari '+m[1];
 var app=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone?' · აპლიკაცია':'';
 return ((os||'?')+' · '+(br||'?')+app).slice(0,120)}
function info(){return {page:pageName(),emp:empStr(),unit:unitStr(),time:nowStr(),
 url:(location.pathname+location.search+location.hash+' · '+T('',function(){return S.workspace+'/'+S.view+(S.param?'/'+S.param:'')})).slice(0,200),
 dev:device(),scr:innerWidth+'×'+innerHeight+' @'+(Math.round((devicePixelRatio||1)*10)/10)+'x'+(navigator.onLine===false?' · ოფლაინ':''),
 ver:'gm-hr V'+VER,errs:ERR.slice(-5)}}

/* ---------- ეკრანის სურათი ---------- */
var LIB=null;
function loadLib(){if(window.html2canvas)return Promise.resolve();if(LIB)return LIB;
 LIB=new Promise(function(ok,no){var s=document.createElement('script');s.src='/gm-shot.js?v=1';s.async=true;s.onload=function(){window.html2canvas?ok():no(new Error('lib'))};s.onerror=function(){LIB=null;no(new Error('lib load'))};document.head.appendChild(s)});return LIB}
function shot(){return loadLib().then(function(){
 var W=document.documentElement.clientWidth||innerWidth,H=innerHeight,sc=Math.min(devicePixelRatio||1,2);
 var bg=T('#ffffff',function(){var c=getComputedStyle(document.body).backgroundColor;return (!c||/rgba\(0, 0, 0, 0\)|transparent/.test(c))?'#ffffff':c});
 return window.html2canvas(document.body,{x:scrollX,y:scrollY,width:W,height:H,windowWidth:W,windowHeight:H,scale:sc,backgroundColor:bg,logging:false,useCORS:true,imageTimeout:4000,
  ignoreElements:function(el){return el.classList&&(el.classList.contains('gm-bugm')||el.classList.contains('gm-bugv'))}})
 }).then(function(c){var max=1000,out=c;if(c.width>max){var k=max/c.width;out=document.createElement('canvas');out.width=max;out.height=Math.round(c.height*k);var g=out.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,out.width,out.height)}
  return out.toDataURL('image/jpeg',0.82)})}
function withTimeout(p,ms){return Promise.race([p,new Promise(function(_,no){setTimeout(function(){no(new Error('timeout'))},ms)})])}

/* ---------- სერვერთან კავშირი (არსებული საკითხების API) ---------- */
var CSRF='';
function xsrf(){var m=document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);return m?decodeURIComponent(m[1]):''}
function getCsrf(){return fetch('/gm-tickets/full?id=0',{credentials:'same-origin',cache:'no-store'}).then(function(r){return r.ok?r.json():Promise.reject(r.status)}).then(function(d){CSRF=d.csrf||'';return d})}
function post(path,body){var send=function(){var h={'Content-Type':'application/json','Accept':'application/json','X-Requested-With':'XMLHttpRequest'};if(CSRF)h['X-CSRF-TOKEN']=CSRF;else{var x=xsrf();if(x)h['X-XSRF-TOKEN']=x}
  return fetch('/gm-tickets/'+path,{method:'POST',credentials:'same-origin',headers:h,body:JSON.stringify(body)})};
 return send().then(function(r){if(r.status===419&&!CSRF)return getCsrf().then(send);return r}).then(function(r){return r.ok?r.json().catch(function(){return {ok:true}}):r.text().then(function(t){var e=new Error('HTTP '+r.status);e.body=t;throw e})})}

/* ---------- ფორმა ---------- */
function close(el){try{el.remove()}catch(e){}document.removeEventListener('keydown',el._esc)}
function viewer(src){var v=document.createElement('div');v.className='gm-bugv';v.innerHTML='<button class="gm-bugs-x" aria-label="დახურვა">'+IC_X+'</button><img alt="ეკრანის სურათი" src="'+E(src)+'">';v.addEventListener('click',function(){v.remove()});document.body.appendChild(v)}
function sheet(html){var o=document.createElement('div');o.className='gm-bugm';o.innerHTML='<div class="gm-bugs-sh" role="dialog" aria-modal="true">'+html+'</div>';
 o.addEventListener('click',function(e){if(e.target===o)close(o)});o._esc=function(e){if(e.key==='Escape'&&!document.querySelector('.gm-bugv'))close(o)};document.addEventListener('keydown',o._esc);document.body.appendChild(o);return o}
function kv(rows){return '<dl class="gm-bugs-kv">'+rows.map(function(r){return '<dt>'+E(r[0])+':</dt><dd>'+E(r[1])+'</dd>'}).join('')+'</dl>'}
function compose(desc,inf){return (desc.trim()+'\n\n— დამატებული ინფორმაცია —\nგვერდი: '+inf.page+'\nთანამშრომელი: '+inf.emp+'\nობიექტი: '+inf.unit+'\nდრო: '+inf.time
 +'\nმისამართი: '+inf.url+'\nმოწყობილობა: '+inf.dev+'\nეკრანი: '+inf.scr+'\nვერსია: '+inf.ver+'\nშეცდომები: '+(inf.errs.length?inf.errs.join(' | '):'არ დაფიქსირებულა')).slice(0,4900)}
var BUSY=false;
window.gmBugOpen=function(btn){if(BUSY)return;BUSY=true;btn=btn||document.querySelector('.gm-bug');if(btn)btn.classList.add('busy');
 var inf=null,img='';
 withTimeout(ME?Promise.resolve():getCsrf().then(function(d){ME=d&&d.me||null}),6000).catch(function(){}).then(function(){inf=info();return withTimeout(shot(),12000)})
.then(function(d){img=d},function(e){pushErr('სურათი: '+(e&&e.message||e))}).then(function(){BUSY=false;if(btn)btn.classList.remove('busy');form(inf,img)})};
function form(inf,img){
 var o=sheet('<div class="gm-bugs-hd"><h2>პრობლემის დაფიქსირება</h2><button class="gm-bugs-x" data-a="x" aria-label="დახურვა">'+IC_X+'</button></div>'
  +'<div data-a="shotbox"></div>'
  +'<label class="gm-bugs-lb" for="gm-bug-d">აღწერე პრობლემა <b>*</b></label><textarea id="gm-bug-d" class="gm-bugs-ta" maxlength="3000" placeholder="მაგ.: „გრაფიკის მართვას“ ვაჭერ, მაგრამ გვერდი არ იხსნება."></textarea>'
  +'<div class="gm-bugs-hint" data-a="hint">რას აკეთებდი და რა მოხდა?</div>'
  +'<div class="gm-bugs-inf"><h3>'+IC_INFO+'დამატებული ინფორმაცია</h3>'+kv([['გვერდი',inf.page],['თანამშრომელი',inf.emp],['ობიექტი',inf.unit],['დრო',inf.time]])
  +'<details class="gm-bugs-det"><summary>ტექნიკური დეტალები</summary>'+kv([['მისამართი',inf.url],['მოწყობილობა',inf.dev],['ეკრანი',inf.scr],['ვერსია',inf.ver],['ბოლო შეცდომები',inf.errs.length?inf.errs.join(' · '):'არ დაფიქსირებულა']])+'</details></div>'
  +'<div class="gm-bugs-err" data-a="err" hidden></div>'
  +'<button class="gm-bugs-send" data-a="send">'+IC_SEND+'<span>ადმინთან გაგზავნა</span></button><button class="gm-bugs-cancel" data-a="x">გაუქმება</button>');
 var q=function(a){return o.querySelector('[data-a="'+a+'"]')},ta=o.querySelector('#gm-bug-d');
 function drawShot(){var b=q('shotbox');if(img){b.innerHTML='<div class="gm-bugs-ok">'+IC_OK+'<span>ეკრანის სურათი ავტომატურად დაერთო</span></div><div class="gm-bugs-shot"><img alt="ეკრანის სურათი" src="'+img+'"><button class="gm-bugs-exp" aria-label="გადიდება">'+IC_EXP+'</button></div>';
   b.querySelector('img').addEventListener('click',function(){viewer(img)});b.querySelector('.gm-bugs-exp').addEventListener('click',function(){viewer(img)})}
  else{b.innerHTML='<div class="gm-bugs-warn">ეკრანის სურათი ავტომატურად ვერ გადაიღო. შეგიძლიათ თავად მიამაგროთ.<br><label class="gm-bugs-file">📎 სურათის მიმაგრება<input type="file" accept="image/*"></label></div>';
   b.querySelector('input').addEventListener('change',function(){var f=this.files&&this.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){var im=new Image();im.onload=function(){var max=1000,k=Math.min(1,max/im.width),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);img=c.toDataURL('image/jpeg',0.82);drawShot()};im.src=rd.result};rd.readAsDataURL(f)})}}
 drawShot();
 o.querySelectorAll('[data-a="x"]').forEach(function(b){b.addEventListener('click',function(){close(o)})});
 ta.addEventListener('input',function(){if(ta.value.trim().length>=3){ta.classList.remove('bad');var h=q('hint');h.classList.remove('bad');h.textContent='რას აკეთებდი და რა მოხდა?'}});
 q('send').addEventListener('click',function(){var d=ta.value.trim();if(d.length<3){ta.classList.add('bad');var h=q('hint');h.classList.add('bad');h.textContent='აღწერა აუცილებელია: რას აკეთებდი და რა მოხდა?';ta.focus();return}
  var btn=this,er=q('err');btn.disabled=true;btn.querySelector('span').textContent='იგზავნება…';er.hidden=true;inf.time=nowStr();
  post('create',{message:compose(d,inf),type:TYPE,urgent:false,image:img||null}).then(function(r){if(!r||r.ok===false)throw new Error('არ შეინახა');
   o.querySelector('.gm-bugs-sh').innerHTML='<div class="gm-bugs-done">'+IC_OK+'<h3>გაიგზავნა'+(r.id?' · №'+E(r.id):'')+'</h3><p>ადმინი მიიღებს სურათს და აღწერას. პასუხს „საკითხებში“ ნახავთ.</p><button class="gm-bugs-send" data-a="x"><span>დახურვა</span></button></div>';
   o.querySelector('[data-a="x"]').addEventListener('click',function(){close(o)});BUGS.at=0})
  .catch(function(e){btn.disabled=false;btn.querySelector('span').textContent='ადმინთან გაგზავნა';er.hidden=false;er.textContent='ვერ გაიგზავნა ('+(e&&e.message||'შეცდომა')+'). სცადეთ თავიდან.';pushErr('გაგზავნა: '+(e&&e.message||e))})});
 setTimeout(function(){try{if(!window.matchMedia||!matchMedia('(pointer:coarse)').matches)ta.focus()}catch(e){}},60)}
})();
