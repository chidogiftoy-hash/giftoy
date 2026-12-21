window.__gmHr=55;/* ვერსიის ნიშანი: მენიუ (gm-nav.js) ამით ცნობს, რომ ბრაუზერში ძველი ასლია და ერთხელ განაახლებს */
;(function(){/* V42 (Claude, 2026-12-08): სისწრაფე.
   1) სამუშაო სივრცის ჩამოტვირთვა იწყება gm-hr.js-ის ჩატვირთვისთანავე (DOMContentLoaded-ის ლოდინის გარეშე) — ~0.2 წმ.
   2) სერვერზე ზედმეტი შემოწმებები აღარ მიდის: დამალულ ჩანართში და როცა /hr-pulse.txt არ შეცვლილა (ბოლო რეალური
      შემოწმებიდან 2 წუთამდე), აპის პერიოდული „შეიცვალა?“ მოთხოვნა სერვერამდე არ მიდის (პასუხი: არ შეცვლილა).
      ყოველი ასეთი მოთხოვნა სერვერზე Node-ს უშვებს და 7.5 მბ-ს კითხულობს — ეს ყველას ანელებდა.
   3) მძიმე გამოთვლები (tsRow, bdPresence, attDay) ინახება, სანამ მონაცემები (IDX_VER) ან წუთი არ შეიცვლება. */
var EP='/hr/api/simulation/workspace',PF=null,PFH=null,LR={pulse:null,at:0};
/* V44 (2026-12-08): სისწრაფე — სრული ფაილის ნაცვლად „მსუბუქი“ ვერსია (?gm=lite): დასწრება, გრაფიკი და ჟურნალი მხოლოდ წინა თვის 1-დან.
   უფრო ძველი თვე იტვირთება მხოლოდ მაშინ, როცა გვერდზე ის თვე აირჩევა (?gm_from=&gm_to=), და ემატება არსებულ მონაცემებს. */
var LITE=EP+'?gm=lite',WIN=null,XT={},XD={},XB={};
function gmTok(){var t='';try{[window.sessionStorage,window.localStorage].some(function(st){try{var r=JSON.parse(st.getItem('ghr-assigned-simulation/session')||'null');if(r&&r.token&&r.expires>Date.now()){t=r.token;return true}}catch(e){}return false})}catch(e){}return t}
function addRows(dst,rows){var ids={};dst.forEach(function(r){if(r&&r.id)ids[r.id]=1});rows.forEach(function(r){if(r&&r.id&&!ids[r.id]){dst.push(r);ids[r.id]=1}})}
function withExtra(r){try{if(!r||r.status!==200)return r;var w=r.headers.get('X-GM-Window');if(w)WIN=w;if(!Object.keys(XT).length)return r;
 return r.text().then(function(t){var d;try{d=JSON.parse(t)}catch(e){return new Response(t,{status:200,headers:r.headers})}
  for(var k in XT){if(!Array.isArray(d[k]))d[k]=[];addRows(d[k],XT[k])}
  return new Response(JSON.stringify(d),{status:200,headers:r.headers})})}catch(e){return r}}
function gmLoad(m){if(XD[m]||XB[m])return;XB[m]=1;var y=+m.slice(0,4),mo=+m.slice(5,7),last=new Date(Date.UTC(y,mo,0)).getUTCDate();
 var tok=gmTok();nf(EP+'?gm_from='+m+'-01&gm_to='+m+'-'+(last<10?'0':'')+last,{headers:tok?{Authorization:'Bearer '+tok}:{},cache:'no-store',credentials:'same-origin'})
 .then(function(r){return r.ok?r.json():null}).then(function(j){XB[m]=0;if(!j)return;XD[m]=1;var ch=false;
  for(var k in j){if(!Array.isArray(j[k]))continue;var rows=j[k].filter(function(x){var d=x&&(x.date||String(x.at||'').slice(0,10));return !WIN||!d||d<WIN});if(!rows.length)continue;
   addRows(XT[k]=XT[k]||[],rows);try{if(typeof col==='object'&&col&&Array.isArray(col[k])){var n=col[k].length;addRows(col[k],rows);if(col[k].length!==n)ch=true}}catch(e){}}
  if(ch){try{IDX_VER++}catch(e){}try{render()}catch(e){}}}).catch(function(){XB[m]=0})}
function gmNeed(){try{if(!WIN||typeof S!=='object'||!S)return;var w=WIN.slice(0,7);[S.month,S._ngMonth,S.mgMonth].forEach(function(m){if(typeof m==='string'&&/^\d{4}-\d{2}$/.test(m)&&m<w)gmLoad(m)})}catch(e){}}
function gmHook(){try{if(typeof render==='function'&&!render.__gmLite){var r0=render;render=function(){var x=r0.apply(this,arguments);gmNeed();return x};render.__gmLite=1}}catch(e){}}
(function(){var n=0,iv=setInterval(function(){gmHook();if(++n>60)clearInterval(iv)},500)})();
try{if(location.pathname==='/hr/training'){var key='ghr-assigned-simulation/session',tok='';
 [window.sessionStorage,window.localStorage].some(function(st){try{var r=JSON.parse(st.getItem(key)||'null');if(r&&r.token&&r.expires>Date.now()){tok=r.token;return true}}catch(e){}return false});
 PFH=tok?'Bearer '+tok:'';
 PF=window.fetch(LITE,{headers:tok?{Authorization:PFH}:{},cache:'no-store',credentials:'same-origin'}).then(function(r){return r&&r.ok?r:null},function(){return null});
 setTimeout(function(){PF=null},20000)}}catch(e){PF=null}
function hdr(h,k){try{if(!h)return '';if(typeof h.get==='function')return h.get(k)||'';k=k.toLowerCase();for(var x in h)if(x.toLowerCase()===k)return String(h[x]);}catch(e){}return ''}
var nf=window.fetch;
window.fetch=function(u,o){try{if(u===EP&&(!o||!o.method||String(o.method).toUpperCase()==='GET')){var inm=hdr(o&&o.headers,'If-None-Match');
  if(!inm){LR={pulse:window.__gmPulse==null?null:window.__gmPulse,at:Date.now()};
   if(PF&&hdr(o&&o.headers,'Authorization')===PFH){var p=PF;PF=null;var self=this;return p.then(function(r){return r?withExtra(r):nf.call(self,LITE,o).then(withExtra)})}}
  else{var pl=window.__gmPulse;
   if(document.hidden||(pl!=null&&LR.pulse===pl&&Date.now()-LR.at<120000))return Promise.resolve(new Response(null,{status:304}));
   LR={pulse:pl==null?null:pl,at:Date.now()}}}}catch(e){}
 try{if(u===EP&&(!o||!o.method||String(o.method).toUpperCase()==='GET'))return nf.call(this,LITE,o).then(withExtra)}catch(e){}
 return nf.apply(this,arguments)};
/* 3) გამოთვლების შენახვა */
function cl(o){if(!o||typeof o!=='object')return o;var c=Array.isArray(o)?o.slice():Object.assign({},o);if(!Array.isArray(c))for(var k in c)if(Array.isArray(c[k]))c[k]=c[k].slice();return c}
function memo(name,keyf,clone){var f=window[name];if(typeof f!=='function'||f.__gmMemo)return false;var C=new Map(),ver='';
 var w=function(){var v;try{v=IDX_VER+'|'+Math.floor(Date.now()/60000)}catch(e){return f.apply(this,arguments)}
  if(v!==ver){C.clear();ver=v}var k;try{k=keyf.apply(null,arguments)}catch(e){k=null}if(k==null)return f.apply(this,arguments);
  if(C.has(k)){var h=C.get(k);return clone?cl(h):h}var r=f.apply(this,arguments);C.set(k,r);return clone?cl(r):r};
 w.__gmMemo=1;w.__gmOrig=f;window[name]=w;return true}
function install(){if(typeof IDX_VER==='undefined'||typeof tsRow!=='function'||typeof bdPresence!=='function'||typeof attDay!=='function')return false;
 memo('tsRow',function(e,m){return arguments.length===2&&e&&e.id&&typeof m==='string'?e.id+'|'+m:null},true);
 memo('bdPresence',function(e,d){return arguments.length===2&&e&&e.id&&typeof d==='string'?e.id+'|'+d:null},true);
 memo('attDay',function(id,d){return arguments.length===2&&typeof id==='string'&&typeof d==='string'?id+'|'+d:null},false);
 return true}
/* სხვა სკრიპტებმა შეიძლება ფუნქციები ჩამოტვირთვისას ხელახლა გადაწერონ — ამიტომ ვამოწმებთ ჩატვირთვის შემდეგაც */
function later(){var n=0,iv=setInterval(function(){try{install()}catch(e){}if(++n>40)clearInterval(iv)},500)}
if(document.readyState==='complete')later();else addEventListener('load',later);
})();

;(function(){/* სწრაფი ასახვა 2026-12-07: gm-hr-ის პერიოდული შესწორებები render()-ის შემდეგაც მაშინვე სრულდება */
try{if(window.__gmSI)return;window.__gmSI=window.setInterval;window.__gmFns=[];
window.setInterval=function(f,n){try{if(typeof f==='function'&&n>=200&&n<=3000)window.__gmFns.push(f);}catch(e){}return window.__gmSI.apply(window,arguments);};}catch(e){}
})();
(function(){/* ქართული სიტყვების გადატანა (რბილი დეფისი). V28 (2026-12-08): იმავე ხატვაში სრულდება, სადაც ტექსტი ჩნდება —
   ადრე 60 მწ-ით გვიან ემატებოდა, ამიტომ ახლად დახატული წარწერა ჯერ ერთნაირად ჩანდა, მერე სხვაგვარად გადაეწყობოდა („თამაშობდა“).
   გადატანის ადგილი მარცვლებით: ხმოვანი|თანხმოვანი+ხმოვანი და ხმოვანი+თანხმოვანი|თანხმოვანი+ხმოვანი (ინფორ-მა-ციისთვის, თანამშრო-მელი). */
var H=String.fromCharCode(173),V=/[აეიოუ]/,R=/[ა-ჰ]{9,}/g,T=/[ა-ჰ]{9,}/,SKIP=/^(TEXTAREA|INPUT|SCRIPT|STYLE|OPTION)$/;
function hy(w){if(w.indexOf(H)>-1)return w;var o="",n=w.length,i,a,b,c;for(i=0;i<n;i++){o+=w.charAt(i);if(i<2||i>=n-3)continue;a=w.charAt(i);b=w.charAt(i+1);c=w.charAt(i+2);
if(V.test(c)&&!V.test(b)&&(V.test(a)||(V.test(w.charAt(i-1))&&!V.test(a))))o+=H}return o}
function fixText(n){var v=n.nodeValue;if(!v||!T.test(v)||v.trim().length<32)return;var p=n.parentElement;if(!p||SKIP.test(p.tagName)||p.isContentEditable||!p.closest('.main'))return;var x=v.replace(R,hy);if(x!==v)n.nodeValue=x}
function fixNode(n){if(n.nodeType===3){fixText(n);return}if(n.nodeType!==1||SKIP.test(n.tagName))return;var tw=document.createTreeWalker(n,NodeFilter.SHOW_TEXT,null),x,L=[];while(x=tw.nextNode())L.push(x);for(var i=0;i<L.length;i++)fixText(L[i])}
function run(){var m=document.querySelector(".main");if(m)fixNode(m)}
function st(){try{new MutationObserver(function(rs){for(var i=0;i<rs.length;i++){var r=rs[i];if(r.type==="characterData"){fixText(r.target);continue}for(var j=0;j<r.addedNodes.length;j++)fixNode(r.addedNodes[j])}}).observe(document.body,{childList:true,subtree:true,characterData:true})}catch(e){}try{run()}catch(e){}}
if(document.body)st();else document.addEventListener("DOMContentLoaded",st)})();
;(function(){var K='gm_pins',F=null;function LS(){if(!F){F=document.createElement('iframe');F.style.display='none';F.setAttribute('aria-hidden','true');document.documentElement.appendChild(F)}return F.contentWindow.localStorage}function get(){try{return JSON.parse(LS().getItem(K)||'[]')||[]}catch(e){return[]}}try{var st=document.createElement('style');st.textContent='.eh-tiles>.eh-tile:not(.gm-pin){display:none!important}.eh-tiles.gm-empty{display:none!important}';document.head.appendChild(st)}catch(e){}window.gmPins=function(){try{var n=document.querySelector('.eh-tiles');if(!n)return;var L=get(),sig=JSON.stringify(L);if(n.getAttribute('data-sig')===sig)return;[].slice.call(n.querySelectorAll('.gm-pin')).forEach(function(x){x.remove()});var F=L.filter(function(p){/* 2026-12-07: „მართვის მთავარი“ და „მთავარი“ ფილები ამოღებულია — მთავარ გვერდზე ფუნქცია არ ჰქონდათ (გვერდით მენიუში რჩება). 2026-12-08: {off} — გამორთული აქციის ღილაკის ნიშანი, ფილა არ არის */return !(p&&(p.off||p.v==='m:home'||p.v==='home'||['მართვის მთავარი','მთავარი'].indexOf(String(p.l||'').trim())>-1))});F.forEach(function(p){var b=document.createElement('button');b.className='eh-tile gm-pin';b.setAttribute('data-k',p.v?'v:'+p.v:String(p.h||''));b.innerHTML='<span class="eh-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+p.i+'</svg></span><span></span>';b.lastChild.textContent=p.l;b.onclick=function(){if(p.v){go(window.gmPers&&window.gmPers[p.v]?'p:'+p.v:p.v)}else if(p.t==='_blank'){window.open(p.h,'_blank')}else{location.href=p.h}};n.appendChild(b)});n.setAttribute('data-sig',sig);n.classList.toggle('gm-empty',!F.length)}catch(e){}};var t=0;function st2(){try{new MutationObserver(function(){var n=document.querySelector('.eh-tiles');if(n&&!n.hasAttribute('data-sig'))window.gmPins()}).observe(document.body,{childList:true,subtree:true})}catch(e){}window.gmPins()}if(document.body)st2();else document.addEventListener('DOMContentLoaded',st2)})();
;(function(){var T={paid:1,unpaid:1,admin:1,alt:1,sick:1,overtime:1,swap:1,permswap:1,leave:1,trip:1,resign:1};document.addEventListener("click",function(e){try{var c=e.target.closest&&e.target.closest(".lv-st.lv-ck");if(!c)return;var m=/myPick\(.([a-z]+).\)/.exec(c.getAttribute("onclick")||"");if(!m||!T[m[1]])return;setTimeout(function(){try{newAppModal();setTimeout(function(){try{naPick(m[1])}catch(z){}},60)}catch(z){}},60)}catch(z){}},false)})();
;(function(){/* HR-ში არჩეული ინტერფეისი (თემა) მთელ საიტზე: ინახება cookie ghr_tid-ში, ადმინის გვერდები იქიდან კითხულობს */
function put(id){try{document.cookie="ghr_tid="+encodeURIComponent(id||"")+";path=/;max-age=31536000;SameSite=Lax"}catch(e){}}
function hook(){try{if(typeof curTheme!=="function"||typeof applyTheme!=="function")return false;put(curTheme());if(!window.__gmth){var o=window.applyTheme;window.applyTheme=function(id){put(id);return o.apply(this,arguments)};window.__gmth=1}return true}catch(e){return false}}
if(!hook()){var n=0,iv=setInterval(function(){if(hook()||++n>40)clearInterval(iv)},250)}
function again(){try{if(typeof curTheme==="function")put(curTheme())}catch(e){}}
[1500,4000,9000].forEach(function(t){setTimeout(again,t)});addEventListener("pagehide",again);document.addEventListener("visibilitychange",again)})();
;(function(){/* HR-ის მიმდინარე სახის შენახვა ადმინის გვერდებისთვის (იხ. gm-shell.js) */
var F=null;function LS(){if(!F){F=document.createElement("iframe");F.style.display="none";F.setAttribute("aria-hidden","true");document.documentElement.appendChild(F)}return F.contentWindow.localStorage}
var RX=/bottombar|\.topbar|\.tb-|\.dtop|\.gm-dprof|\.ico\b|\.gi\b|\.gf\b|\.navtile|\.has3|\.burger-ico/;
function snap(){try{var h=document.documentElement,bb=document.querySelector(".bottombar");if(typeof S==="undefined"||!S.emp)return;var prev={};try{prev=JSON.parse(LS().getItem("gm_shell")||"{}")||{}}catch(e){}if(bb&&!bb.offsetWidth)bb=null;
var attrs={},vars={},names={},css=[],i,a;
for(i=0;i<h.attributes.length;i++){a=h.attributes[i];if(a.name.indexOf("data-")===0)attrs[a.name]=a.value}
function walk(list,wrap){for(var j=0;j<list.length;j++){var r=list[j];if(r.style){for(var q=0;q<r.style.length;q++){var p=r.style[q];if(p.indexOf("--")===0)names[p]=1}}
if(r.cssRules&&r.conditionText!==undefined){if(r.type===4)walk(r.cssRules,"@media "+r.conditionText+"{")}
else if(r.selectorText&&RX.test(r.selectorText)){css.push(wrap?wrap+r.cssText+"}":r.cssText)}}}
for(i=0;i<document.styleSheets.length;i++){try{walk(document.styleSheets[i].cssRules,"")}catch(e){}}
for(i=0;i<h.style.length;i++){if(h.style[i].indexOf("--")===0)names[h.style[i]]=1}
var cs=getComputedStyle(h);for(var n in names){var v=cs.getPropertyValue(n);if(v&&v.trim())vars[n]=v.trim()}
var bar=prev.bar||"";if(bb){var c=bb.cloneNode(true);[].forEach.call(c.querySelectorAll(".badge"),function(x){x.remove()});bar=c.outerHTML}
var top=prev.top||"",wide=window.innerWidth>860,te=[".main .dtop",".topbar"].map(function(q){return document.querySelector(q)}).filter(function(x){return x&&x.offsetWidth>0})[0];
var tops=prev.tops||{};if(te){var tc=te.cloneNode(true);[].forEach.call(tc.querySelectorAll(".badge,.tb-badge"),function(x){x.remove()});tops[wide?"w":"n"]=tc.outerHTML}
LS().setItem("gm_shell",JSON.stringify({v:2,t:Date.now(),attrs:attrs,vars:vars,css:css.join("\n"),bar:bar,tops:tops}))}catch(e){}}
[2000,5000,10000].forEach(function(t){setTimeout(snap,t)});addEventListener("pagehide",snap);
document.addEventListener("visibilitychange",snap);
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest(".th-card"))setTimeout(snap,400)},true)})();
;(function(){/* ხმოვანი სიგნალი ახალ შეტყობინებაზე, ჩატის წერილზე და SOS-ზე (როცა აპი ღიაა).
   გამორთვა: localStorage gm_sound = "0". ბრაუზერი ხმას მხოლოდ გვერდზე პირველი შეხების შემდეგ უშვებს. */
var ctx=null,last=null,lastSos=null;
function unlock(){try{if(!ctx){var C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx=new C()}if(ctx.state==="suspended")ctx.resume()}catch(e){}}
["pointerdown","keydown","touchstart"].forEach(function(ev){addEventListener(ev,unlock,{passive:true,capture:true})});
function tone(f,at,len,vol){var o=ctx.createOscillator(),g=ctx.createGain();o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(0.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+0.02);g.gain.exponentialRampToValueAtTime(0.0001,at+len);o.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+len+0.02)}
function muted(){try{return localStorage.getItem("gm_sound")==="0"}catch(e){return false}}
window.gmDing=function(urgent){try{if(muted())return"muted";unlock();if(!ctx||ctx.state!=="running")return"locked";var t=ctx.currentTime+0.02;
if(urgent){[0,0.28,0.56].forEach(function(d){tone(1175,t+d,0.2,0.35)})}else{tone(880,t,0.18,0.22);tone(1320,t+0.16,0.26,0.22)}
try{if(navigator.vibrate)navigator.vibrate(urgent?[180,90,180,90,180]:[120])}catch(e){}return"played"}catch(e){return"error"}};
function author(x){return x.byEmp||x.by||x.fromEmp||x.from||x.emp||x.author||x.employeeId||""}
function count(){if(typeof S==="undefined"||typeof col==="undefined"||!S.emp)return null;var me=S.emp.id,n=0,s=0;
(col.notifications||[]).forEach(function(x){if(x.employeeId===me&&!x.read)n++});
["igmsg","chatmsg","chats","dmsgs","hrmsgs"].forEach(function(k){(col[k]||[]).forEach(function(x){if(author(x)!==me)n++})});
(col.sos||[]).forEach(function(x){if(x.status!=="resolved"&&x.byEmp!==me)s++});return{n:n,s:s,me:me}}
var who=null;setInterval(function(){try{var c=count();if(!c)return;if(who!==c.me){who=c.me;last=c.n;lastSos=c.s;return}
if(c.s>lastSos)window.gmDing(true);else if(c.n>last)window.gmDing(false);last=c.n;lastSos=c.s}catch(e){}},1500)})();
;(function(){/* თითქმის მყისიერი სინქრონი: სერვერი ყოველ ცვლილებაზე ანახლებს /hr-pulse.txt-ს;
   აქ მას 2.5 წამში ერთხელ ვამოწმებთ და ცვლილებისას აპის ჩვეულებრივ განახლებას ვუშვებთ. */
var last=null,busy=false;
function tick(){if(busy||document.hidden)return;busy=true;
fetch("/hr-pulse.txt",{cache:"no-cache",credentials:"omit"}).then(function(r){return r.ok?r.text():null}).then(function(t){
if(t===null)return;window.__gmPulse=t;if(last!==null&&t!==last){try{window.dispatchEvent(new Event("focus"))}catch(e){}}last=t}).catch(function(){}).then(function(){busy=false})}
setInterval(tick,2500);document.addEventListener("visibilitychange",function(){if(!document.hidden)tick()})})();
;(function(){/* კომპიუტერის ზედა ზოლში პროფილის ღილაკი (ტელეფონზე ის ისედაც არის) */
function add(){try{var r=document.querySelector(".dtop-r");if(!r||r.querySelector(".gm-dprof"))return;var src=document.querySelector(".topbar .tb-av");
var b=document.createElement("button");b.type="button";b.className="gm-dprof";b.setAttribute("aria-label","პროფილი");b.title="პროფილი";
var t="";try{t=String(empName(S.emp)||"").trim();if(t==="—")t=""}catch(e){}if(!t)t=src?src.textContent.replace(/\s+/g,"").slice(0,3):"";if(t)b.textContent=t;else b.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="9" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>';
b.onclick=function(){try{go("profile")}catch(e){}};r.appendChild(b)}catch(e){}}
function start(){try{new MutationObserver(function(){add()}).observe(document.body,{childList:true,subtree:true})}catch(e){}add()}
if(document.body)start();else document.addEventListener("DOMContentLoaded",start)})();
;(function(){/* ადმინის გვერდის ზედა ზოლიდან მოთხოვნილი მოქმედება (SOS, ჩატი, ძიება) — იხ. gm-shell.js */
var M={sos:function(){sosOpen()},chat:function(){tbChatGo()},fn:function(){openFn()},notice:function(){tbTestNotice()},"issue-new":function(){go("workchat");setTimeout(function(){try{GWC.issue("new=1")}catch(e){}},400)}};
var n=0,iv=setInterval(function(){try{if(typeof go==="function"&&typeof S!=="undefined"&&S.emp){clearInterval(iv);var w=window.name||"";if(w.indexOf("gmdo:")===0){window.name="";var f=M[w.slice(5)];if(f)setTimeout(function(){try{f()}catch(e){}},300)}}}catch(e){}if(++n>80)clearInterval(iv)},250)})();
;(function(){/* ინტერფეისის (თემის) შეცვლა მხოლოდ დადასტურების შემდეგ; შეცვლისთანავე ახალი სახე ინახება ყველა გვერდისთვის */
function ask(name,yes){var o=document.createElement("div");o.id="gm-thc";o.style.cssText="position:fixed;left:0;top:0;right:0;bottom:0;z-index:4000;background:rgba(15,23,42,.5);display:grid;place-items:center;padding:16px";
o.innerHTML='<div role="dialog" aria-modal="true" style="width:min(380px,100%);background:var(--surface,#fff);color:var(--fg,#1f1d2b);border:1px solid var(--line,#e5e0ea);border-radius:18px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.3);font-family:inherit"><b style="display:block;font-size:18px;margin-bottom:8px">ინტერფეისის შეცვლა</b><p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:var(--muted,#6b6880)">აირჩიეთ „<span id="gm-thn"></span>“. ფერები, ხატულები და ღილაკები შეიცვლება ყველა გვერდზე. გსურთ შეცვლა?</p><div style="display:flex;gap:10px"><button type="button" data-a="no" style="flex:1;min-height:46px;border-radius:12px;border:1px solid var(--line,#e5e0ea);background:var(--surface2,#f4eef5);color:var(--fg,#1f1d2b);font:inherit;font-weight:700;cursor:pointer">გაუქმება</button><button type="button" data-a="yes" style="flex:1;min-height:46px;border-radius:12px;border:0;background:var(--accent,#7c6bc4);color:var(--accent-fg,#fff);font:inherit;font-weight:700;cursor:pointer">შეცვლა</button></div></div>';
o.querySelector("#gm-thn").textContent=name;o.addEventListener("click",function(e){var b=e.target.closest("button");if(e.target===o||(b&&b.getAttribute("data-a")==="no")){o.remove();return}if(b&&b.getAttribute("data-a")==="yes"){o.remove();yes()}});document.body.appendChild(o)}
function hook(){try{if(typeof setTheme!=="function"||typeof curTheme!=="function"||typeof THEMES==="undefined")return false;if(window.__gmtc)return true;var orig=window.setTheme;
window.setTheme=function(id){var self=this;if(String(id||"")===String(curTheme()||""))return;var t=null;try{t=THEMES.find(function(x){return x.id===id})}catch(e){}
ask(t&&t.name?t.name:"ინტერფეისი",function(){orig.call(self,id);setTimeout(function(){try{document.dispatchEvent(new Event("visibilitychange"))}catch(e){}},500)})};window.__gmtc=1;return true}catch(e){return false}}
if(!hook()){var n=0,iv=setInterval(function(){if(hook()||++n>60)clearInterval(iv)},250)}})();
;(function(){/* არჩეული ინტერფეისი ყოველთვის ერთი და იგივეა: გვერდის გახსნისას HR ჯერ „შესვლამდე“ შენახულ თემას
   ადებდა და ანგარიშის თემას აღარ აბრუნებდა. აქ ანგარიშის თემა ჩატვირთვისთანავე ედება და მოწყობილობაზეც ინახება. */
var F=null;function LS(){if(!F){F=document.createElement("iframe");F.style.display="none";F.setAttribute("aria-hidden","true");document.documentElement.appendChild(F)}return F.contentWindow.localStorage}
var K="gm_theme_id",applied=null;
function put(id){try{LS().setItem(K,id||"")}catch(e){}}
function use(id){try{if(typeof applyTheme!=="function")return;if(applied===id)return;applyTheme(id||"");applied=id}catch(e){}}
try{var early=LS().getItem(K);if(early!==null)use(early)}catch(e){}
function sync(){try{if(typeof curTheme!=="function"||typeof S==="undefined"||!S.emp)return false;var id=curTheme()||"";use(id);put(id);return true}catch(e){return false}}
var n=0,iv=setInterval(function(){if(sync()||++n>80){clearInterval(iv);setInterval(sync,3000)}},250)})();
;(function(){/* ყველა ობიექტის შიდა ჯგუფი ჩანს ადმინისტრატორთან და მენეჯერთან: ობიექტის ამოსარჩევი შიდა ჯგუფის თავზე.
   სხვა ობიექტის ჯგუფში მენეჯერი მხოლოდ კითხულობს (წერა — როგორც აქამდე: წევრებს და ადმინისტრატორს). */
function priv(){try{var r=realRole();return !!r&&r!=="employee"&&!S.viewAs}catch(e){return false}}
function units(){try{return col.units.filter(function(u){return u.type!=="org"})}catch(e){return[]}}
function hook(){try{if(typeof chatIgUnit!=="function"||typeof chatIntraView!=="function"||typeof realRole!=="function")return false;if(window.__gmig)return true;
var u0=window.chatIgUnit;window.chatIgUnit=function(){if(!priv())return u0.apply(this,arguments);var o=units(),own=S.emp&&S.emp.unitId;
if(S._igUnit&&o.some(function(u){return u.id===S._igUnit}))return S._igUnit;if(own&&o.some(function(u){return u.id===own}))return own;return o.length?o[0].id:(own||"")};
var v0=window.chatIntraView;window.chatIntraView=function(){var html=v0.apply(this,arguments);try{if(!priv()||String(html).indexOf("ig-pick")>-1)return html;var o=units();if(o.length<2)return html;var cur=chatIgUnit();
var pick='<div class="ig-pick gm-igp"><label class="sw-l">ობიექტის შიდა ჯგუფი</label><select class="sv-in" onchange="S._igUnit=this.value;render()">'+o.map(function(u){return'<option value="'+esc(u.id)+'"'+(u.id===cur?" selected":"")+">"+esc(chatUnitName(u.id))+"</option>"}).join("")+"</select></div>";
return pick+html}catch(e){return html}};window.__gmig=1;return true}catch(e){return false}}
if(!hook()){var n=0,iv=setInterval(function(){if(hook()||++n>80)clearInterval(iv)},250)}})();

;(function(){var seen={};setInterval(function(){try{if(typeof col!=='object'||!col.sms||typeof toast!=='function')return;var now=Date.now();col.sms.forEach(function(r){if(!r||seen[r.id])return;var at=Date.parse(r.at||r.createdAt||'');if(r.status==='failed'&&at&&now-at<90000&&/app\.|swap|sos/.test(String(r.ev||''))){seen[r.id]=1;toast('მიმღებს SMS ვერ გაეგზავნა'+(r.err?' ('+r.err+')':'')+'. შეატყობინე პირადად.')}else if(at&&now-at>=90000)seen[r.id]=1})}catch(e){}},2500)})();

;(function(){
/* CHIDO-10: empty week = "schedule not made yet", not seven rest days */
function nosched(){try{if(typeof S!=='object'||S.view!=='work')return;var sg=document.querySelector('.main .sg');if(!sg||sg.querySelector('.gm-nosched'))return;var t=(sg.innerText||'').replace(/­/g,'');var cov=sg.querySelector('.sg-cov');var body=cov?t.replace((cov.innerText||'').replace(/­/g,''),''):t;if(/\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2}/.test(body))return;if(!/დასვენება/.test(body))return;var d=document.createElement('div');d.className='gm-nosched';d.textContent='ამ კვირის გრაფიკი ჯერ არ არის შედგენილი. „დასვენება“ აქ ნიშნავს, რომ ცვლა ჯერ არ არის ჩაწერილი.';sg.insertBefore(d,sg.firstChild)}catch(e){}}
setInterval(nosched,1200);try{new MutationObserver(nosched).observe(document.body,{childList:true,subtree:true})}catch(e){}
/* CHIDO-30: after choosing a type, jump to the details */
function wrapPick(){if(typeof window.naPick!=='function'||window.naPick.__gm)return;var o=window.naPick;var w=function(){var r=o.apply(this,arguments);setTimeout(function(){try{var m=document.querySelector('.modal');if(!m)return;var el=m.querySelector('#af,#ah,#ar');if(el){var lab=el.closest('label,div');(lab||el).scrollIntoView({block:'center',behavior:'smooth'})}}catch(e){}},260);return r};w.__gm=1;window.naPick=w}
/* CHIDO-16: days already requested and waiting are not free */
function wrapSubmit(){if(typeof window.submitApp!=='function'||window.submitApp.__gm)return;var o=window.submitApp;var w=function(){try{var t=val('at');if(t==='paid'||t==='unpaid'||t==='admin'){var f=val('af'),to=val('at2');if(f&&to&&to>=f){var nd=appDays(t,f,to),L=limits(S.emp)[t],pend=0;col.applications.forEach(function(a){if(a.employeeId===S.emp.id&&a.type===t&&a.status==='pending')pend+=(+a.days||0)});if(L&&pend>0&&nd>L.left-pend){toast('ბალანსი არ გყოფნის: თავისუფალია '+Math.max(0,L.left-pend)+' დღე ('+pend+' დღე მოლოდინშია)');return}}}}catch(e){}return o.apply(this,arguments)};w.__gm=1;window.submitApp=w}
setInterval(function(){try{wrapPick();wrapSubmit()}catch(e){}},1500);
})();

;(function(){
/* pins follow the account: pull from the server on load/focus, push local ones the first time */
var K='gm_pins',F=null,busy=false;
function LS(){if(!F){F=document.createElement('iframe');F.style.display='none';F.setAttribute('aria-hidden','true');document.documentElement.appendChild(F)}return F.contentWindow.localStorage}
function sync(){if(busy)return;busy=true;fetch('/gm-pins',{credentials:'same-origin',cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(s){busy=false;if(!s)return;var ls=LS(),lt=+(ls.getItem(K+'_t')||0),lv=ls.getItem(K)||'[]';if(Array.isArray(s.pins)&&(+s.t||0)>lt){var sv=JSON.stringify(s.pins);if(sv!==lv){ls.setItem(K,sv);try{var n=document.querySelector('.eh-tiles');if(n)n.removeAttribute('data-sig');if(window.gmPins)window.gmPins()}catch(e){}}ls.setItem(K+'_t',String(+s.t||0))}else if((!Array.isArray(s.pins)||lt>(+s.t||0))&&lv!=='[]'){var t=lt||Date.now();ls.setItem(K+'_t',String(t));fetch('/gm-pins',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:lv?JSON.stringify({pins:JSON.parse(lv),t:t}):'{}'})}try{window.dispatchEvent(new Event('gm-pins-sync'))}catch(e){}}).catch(function(){busy=false;try{window.dispatchEvent(new Event('gm-pins-sync'))}catch(e){}})}
setTimeout(sync,0);/* V27: სერვერიდან მაშინვე (იყო 1.5 წმ) — ახალ მოწყობილობაზე ფილები პირველივე ჩვენებით სწორია */setInterval(sync,30000);window.addEventListener('focus',function(){setTimeout(sync,300)});
})();

;(function(){
/* Navigation on the phone.
   (1) The management space had no "back" button (the app draws one only in the personal space).
   (2) After a page refresh, or on coming back from another page, the app always opened on home: the place (space, view, tab, month) is now kept for this tab for two hours and reopened.
   Only the place is kept, never form contents or personal data. */
var K='gm_place',booted=false,lastSaved='',lastPos='',holdScroll=false;
/* A view asked for from an admin page arrives in window.name ("gmgo:<view>") and the app opens it itself, often before this file has wrapped go(). For the personal-only views that early call lands on home in the management space, so the request is noted here and finished in boot(). */
var want='';try{var n0=String(window.name||'');if(n0.indexOf('gmgo:')===0)want=n0.slice(5)}catch(e){}
function ok(){try{return typeof S==='object'&&S&&S.me&&S.emp&&!S.viewAs&&S.ready!==false&&!!document.querySelector('.main')}catch(e){return false}}
function css(){if(document.getElementById('gm-bk-css'))return;var st=document.createElement('style');st.id='gm-bk-css';
st.textContent='#gm-bk{display:inline-flex;align-items:center;justify-content:center;gap:3px;flex:0 0 auto;min-width:42px;height:42px;padding:0 10px 0 8px;margin-left:4px;border:0;border-radius:12px;background:var(--accent-soft,#efeaf9);color:var(--accent,#6d4fd1);font:inherit;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}#gm-bk svg{width:18px;height:18px}#gm-bk:active{transform:scale(.96)}@media (max-width:430px){#gm-bk span{display:none}#gm-bk{padding:0 10px}}';
document.head.appendChild(st)}
function goBack(){try{if(S.view==='workchat'){if(S._chNew){chatBack();return}if(S._chId&&window.GWC&&GWC.backToChats){GWC.backToChats();return}if(S._chPage){S._chPage='';render();return}if(S._chIntra){S._chIntra=false;window.__gmEmpOld=true;render();return}}}catch(e){}try{if(typeof hrNavigateBack==='function'){hrNavigateBack('home');return}}catch(e){}try{window.go('home')}catch(e){}}
function draw(){try{if(!ok())return;var tb=document.querySelector('.main .topbar');if(!tb)return;
var want=S.workspace==='admin'&&S.view!=='home',b=document.getElementById('gm-bk'),home=tb.querySelector('.tb-home');
if(want){css();if(!b||b.parentNode!==tb){if(b)b.remove();b=document.createElement('button');b.id='gm-bk';b.type='button';b.setAttribute('aria-label','უკან');
b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg><span>უკან</span>';
b.addEventListener('click',goBack);var bg=tb.querySelector('.burger');tb.insertBefore(b,bg?bg.nextSibling:tb.firstChild)}
if(home&&window.innerWidth<=860&&home.style.display!=='none'){home.style.display='none';home.setAttribute('data-gm-hid','1')}}
else{if(b)b.remove();if(home&&home.getAttribute('data-gm-hid')){home.style.display='';home.removeAttribute('data-gm-hid')}}}catch(e){}}
function place(){var p=S.param,skip=false;if(p===undefined)p=null;if(p!==null&&typeof p!=='string'&&typeof p!=='number'){p=null;skip=true}
var tab={};try{for(var k in (S.tab||{})){var v=S.tab[k];if(typeof v==='string'&&v.length<40)tab[k]=v}}catch(e){}
return {u:String(S.me.id),w:S.workspace==='admin'?'admin':'personal',v:String(S.view||'home'),p:p,x:skip,tab:tab,m:typeof S.month==='string'?S.month:''}}
function pos(){var m=document.querySelector('.main');return [Math.round(window.scrollY||0),Math.round((document.body&&document.body.scrollTop)||0),Math.round((m&&m.scrollTop)||0)]}
function save(){try{var c=place(),j=JSON.stringify(c);if(j!==lastSaved){lastSaved=j;lastPos='';c.at=Date.now();sessionStorage.setItem(K,JSON.stringify(c))}if(holdScroll)return;var p=JSON.stringify([c.w,c.v,pos()]);if(p!==lastPos){lastPos=p;sessionStorage.setItem(K+'_y',p)}}catch(e){}}
/* Coming back to the same view (refresh, or "back" from another page) used to land at the top of the page. The scroll position is put back; the tiles are drawn a little later, so it is tried a few times and given up as soon as the person scrolls. */
function rescroll(w,v){var y=null;try{y=JSON.parse(sessionStorage.getItem(K+'_y')||'null')}catch(e){}if(!y||y[0]!==w||y[1]!==v||!y[2]||!(y[2][0]||y[2][1]||y[2][2]))return;holdScroll=true;var touched=false,stop=function(){touched=true};['wheel','touchstart','keydown','mousedown'].forEach(function(ev){addEventListener(ev,stop,{passive:true,once:true,capture:true})});var n=0,put=function(){if(touched||S.view!==v){holdScroll=false;return}try{window.scrollTo(0,y[2][0]);if(document.body)document.body.scrollTop=y[2][1];var m=document.querySelector('.main');if(m)m.scrollTop=y[2][2]}catch(e){}if(++n<8)setTimeout(put,n<3?150:400);else holdScroll=false};put()}
function reopen(e){try{if(e.tab&&S.tab){for(var k in e.tab)S.tab[k]=e.tab[k]}if(e.m&&typeof S.month==='string')S.month=e.m}catch(x){}
var p=e.p===null?undefined:e.p;
if(e.w==='admin'&&S.workspace!=='admin'){window.go('m:'+e.v,p);return}
if(e.w==='personal'&&S.workspace==='admin'){try{selectWorkspace('personal')}catch(x){return}}
window.go(e.v,p)}
function boot(){if(/^p:/.test(want)){var pw=want;want='';setTimeout(function(){try{window.go(pw)}catch(x){}},/^gmgo:/.test(String(window.name||''))?900:0);return}if(want==='payslip'||want==='mine'){var w=want;want='';var late=function(){try{if(S.view!==w)window.go(w)}catch(x){}};if(/^gmgo:/.test(String(window.name||''))){setTimeout(late,900)}else{late()}return}
var e=null;try{e=JSON.parse(sessionStorage.getItem(K)||'null')}catch(x){}
var pending=false;try{pending=/^gm(go|do):/.test(window.name||'')}catch(x){}
/* the place lives only in this tab (sessionStorage); a jump asked from a menu (window.name) or a link with # wins over it */if(!e||pending||location.hash||e.x||e.u!==String(S.me.id)||Date.now()-(e.at||0)>72e5)return;
if(S.view!=='home')return;var cw=S.workspace==='admin'?'admin':'personal';
if(e.v==='home'&&e.w===cw){rescroll(e.w,e.v);return}
if(e.w==='admin'&&typeof canManage==='function'&&!canManage())return;
reopen(e);setTimeout(function(){rescroll(e.w,e.v)},350)}
function tick(){try{if(!ok())return;if(!window.go||!window.go.__gm)return;if(!booted){booted=true;boot();draw();return}save();draw()}catch(e){}}
setInterval(tick,400);
try{var q=0;new MutationObserver(function(){if(q)return;q=setTimeout(function(){q=0;draw()},60)}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
})();

;(function(){
/* "m:<view>" opens a management view from anywhere: enter the management space first, then go */
var iv=setInterval(function(){try{if(typeof window.go!=='function'||window.go.__gm)return;var o=window.go;var w=function(v,p1){/* 2026-12-17 (cg244): „გამოკითხვები“ მენიუდან — ვინც გამოკითხვებს მართავს (ადმინი ან ავტორი), მართვის გვერდზე გადადის (შედეგებით) */try{if(v==='p:surveys!')v='p:surveys';else if(v==='p:surveys'&&typeof S==='object'&&S&&S.emp&&((typeof realRole==='function'&&realRole()==='admin')||(col.surveys||[]).some(function(x){return x.by===S.emp.id})))v='m:surveys'}catch(e){}/* 2026-12-08: "p:<view>" — პირადი გვერდი ყოველთვის პირად სივრცეში (მაგ. „გრაფიკი და დრო“ მართვის მთავარიდან) */if(typeof v==='string'&&v.indexOf('p:')===0){var y=v.slice(2);try{if(typeof S==='object'&&S&&S.workspace==='admin'&&typeof window.hrOpenWorkspacePage==='function')return window.hrOpenWorkspacePage('personal',y)}catch(e){}try{return o(y,p1)}catch(e){}return}if(typeof v==='string'&&v.indexOf('m:')===0){var x=v.slice(2);(async function(){try{if(S.workspace!=='admin'){await (typeof hrEnterManagement==='function'?hrEnterManagement():enterAdmin())}}catch(e){}try{o(x,p1)}catch(e){}})();return}/* personal-only views (my salary, my requests) do not exist in the management space: the app sends them back to home there. Leave management first, then open. */if((v==='payslip'||v==='mine')&&typeof S==='object'&&S&&S.workspace==='admin'){try{if(typeof window.hrOpenWorkspacePage==='function'){return window.hrOpenWorkspacePage('personal',v)}if(typeof selectWorkspace==='function'){selectWorkspace('personal')}}catch(e){}}return o.apply(this,arguments)};w.__gm=1;window.go=w}catch(e){}},300);
/* home: a clear way into management for admins and managers */
function gmMgmt(){try{var h=document.querySelector('.main .employee-home');if(!h||document.getElementById('gm-mgmt-btn'))return;if(typeof S!=='object'||!S.emp||S.view!=='home'||S.workspace==='admin')return;if(typeof canManage!=='function'||!canManage())return;var b=document.createElement('button');b.id='gm-mgmt-btn';b.type='button';b.innerHTML='<span style="flex:0 0 auto;width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:var(--accent-soft,#eeeafb);color:var(--accent,#6d4fd1)"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg></span><span style="flex:1 1 auto;text-align:left;max-width:none">HR მართვის სივრცე</span><span style="color:var(--muted,#8b86a0);font-size:20px;max-width:none">›</span>';b.style.cssText='order:0;grid-column:1/-1;display:flex;align-items:center;gap:14px;width:100%;margin:6px 0 12px;padding:12px 18px;border:1px solid var(--line,#e8e3ee);border-radius:18px;background:var(--surface,#fff);color:var(--fg,#1f1b2d);font:inherit;font-weight:700;font-size:16px;cursor:pointer;min-height:62px';b.onclick=function(){go('m:home')};var first=h.firstElementChild;if(first&&first.nextSibling)h.insertBefore(b,first.nextSibling);else h.appendChild(b)}catch(e){}}setInterval(gmMgmt,1200);try{new MutationObserver(gmMgmt).observe(document.body,{childList:true,subtree:true})}catch(e){}gmMgmt();
})();

;(function(){
/* desktop profile: pair the two history cards, and put app link / management / logout on one row */
function gmProf(){return;try{if(typeof S!=='object'||S.view!=='profile'||window.innerWidth<1000)return;var m=document.querySelector('.main');if(!m)return;
var a=m.querySelector(':scope>.employee-assets-entry');if(a){var b=a.nextElementSibling;if(b&&b.tagName==='SECTION'){var w=document.createElement('div');w.className='gm-two';m.insertBefore(w,a);w.appendChild(a);w.appendChild(b)}}
var lo=m.querySelector(':scope>.profile-logout-wrap');if(lo){var row=document.createElement('div');row.className='gm-row';m.insertBefore(row,lo);var p=row.previousElementSibling;if(p&&p.tagName==='P'&&p.querySelector('a,button'))row.appendChild(p);var me=m.querySelector(':scope>.management-entry');if(me)row.appendChild(me);row.appendChild(lo)}
}catch(e){}}setInterval(gmProf,700);try{new MutationObserver(gmProf).observe(document.body,{childList:true,subtree:true})}catch(e){}gmProf();
})();

;(function(){/* UX: განაცხადის ტიპების ხატულები — ერთიანი ხაზოვანი სტილი ფერადი სმაილების ნაცვლად */
var M={"🌴":'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
"📋":'<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
"🏛":'<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
"🔄":'<path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
"🩺":'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',
"⏱":'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
"🔁":'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
"♾":'<path d="M8 8a4 4 0 1 0 0 8c3 0 5-8 8-8a4 4 0 1 1 0 8c-3 0-5-8-8-8z"/>',
"🚶":'<path d="M10 4h8v16h-8"/><path d="M14 12H4M7 9l-3 3 3 3"/>',
"✈":'<path d="M3 13l18-8-6 16-3-7z"/><path d="M12 14l9-9"/>',
"🚪":'<path d="M6 21V4h10v17M4 21h16M13 12h.5"/>',
"⏰":'<circle cx="12" cy="13" r="7"/><path d="M12 10v3l2 2M5 4 3 6M19 4l2 2"/>',
"🚫":'<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>',
"👶":'<path d="M12 20s-7-4.4-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.500C19 15.600 12 20 12 20z"/>'};
function fix(){try{var n=document.querySelectorAll('.lv-st-ic:not([data-gi])');for(var i=0;i<n.length;i++){var e=n[i];e.setAttribute('data-gi','1');var k=(e.textContent||'').replace(/️/g,'').trim();if(M[k])e.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+M[k]+'</svg>'}}catch(e){}}
try{new MutationObserver(fix).observe(document.body,{childList:true,subtree:true})}catch(e){}fix()})();

;(function(){/* პროფილის გვერდი ახალი განლაგებით (დიზაინის მაკეტის მიხედვით): ბარათი + რეიტინგი, სამუშაო და საკონტაქტო ინფორმაცია, ცნობა, ისტორია, პარამეტრები.
   არსებული ბლოკები და მოქმედებები იგივეა — მხოლოდ განლაგება და სახეა ახალი. */
var SV=function(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'};
var IC={doc:SV('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>'),box:SV('<path d="M12 3 4 7.5v9L12 21l8-4.500v-9z"/><path d="M4 7.5 12 12l8-4.500M12 12v9"/>'),hist:SV('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),lock:SV('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),pal:SV('<path d="M12 3a9 9 0 1 0 0 18c1.500 0 2-1 2-2s-.5-1.500.5-2.500S18 16 19.500 15A9 9 0 0 0 12 3z"/><circle cx="7.500" cy="11" r="1"/><circle cx="10.500" cy="7.500" r="1"/><circle cx="15" cy="8" r="1"/>'),dev:SV('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>'),out:SV('<path d="M10 4H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4"/><path d="M14 8l4 4-4 4M18 12H9"/>'),grid:SV('<rect x="4" y="4" width="7" height="7" rx="1.500"/><rect x="13" y="4" width="7" height="7" rx="1.500"/><rect x="4" y="13" width="7" height="7" rx="1.500"/><rect x="13" y="13" width="7" height="7" rx="1.500"/>'),chev:SV('<path d="m9 6 6 6-6 6"/>'),pen:SV('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.500 6.500 4 4"/>'),bld:SV('<path d="M5 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M15 10h3a1 1 0 0 1 1 1v10M3 21h18M8 8h1M11 8h1M8 12h1M11 12h1M8 16h1M11 16h1"/>'),ph:SV('<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'),mail:SV('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>')};
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function maskPhone(p){var d=String(p||'').replace(/\D/g,'');if(d.length<5)return p?'•••':'—';return d.slice(0,3)+' •• •• '+d.slice(-2)}
function maskMail(m){m=String(m||'');var i=m.indexOf('@');if(i<1)return m?'•••':'—';return m[0]+'•••'+m.slice(i)}
function row(ic,cls,label,right,act){return '<button type="button" class="g-row" data-act="'+act+'"><span class="g-ic '+cls+'">'+ic+'</span><span class="g-rl">'+label+'</span>'+(right?'<span class="g-rr">'+right+'</span>':'')+'<span class="g-ch">'+IC.chev+'</span></button>'}
function build(){try{
  if(typeof S!=='object'||!S.emp||S.view!=='profile')return;
  var m=document.querySelector('.main');if(!m||m.querySelector('#gm-pf2'))return;
  var pf=m.querySelector(':scope>.pf');if(!pf)return;
  var e=S.emp,edit=!!window.__pfEdit;
  var work=pf.querySelector('.pf-work'),form=pf.querySelector('.pf-rgt'),cx=pf.querySelector('.cx-card'),rate=m.querySelector(':scope>.as-workspace');
  var assetsBtn=m.querySelector('.employee-assets-entry button'),cnt='';if(assetsBtn){var mm=/(\d+)\s*ჩანა/.exec((assetsBtn.textContent||'').replace(/­/g,''));if(mm)cnt=mm[1]+' ჩანაწერი'}
  var canM=false;try{canM=typeof canManage==='function'&&canManage()&&S.workspace!=='admin'}catch(x){}
  var role='';try{role=posName(e.positionId)||''}catch(x){}
  var co='';try{co=coName()}catch(x){}
  var ini='';try{ini=pfInit(e)}catch(x){ini=(e.firstName||'').slice(0,1)+(e.lastName||'').slice(0,1)}
  var cxList=cx&&cx.querySelector('.cx-list'),cxEmpty=!cxList||/ჯერ არ/.test(cxList.textContent||'');
  var w=document.createElement('div');w.id='gm-pf2';
  w.innerHTML=
   '<div class="g-col g-l">'+
     '<section class="g-hero"><span class="g-av">'+esc(ini)+'</span><div class="g-hi"><h2>'+esc(empName(e))+'</h2>'+(role?'<span class="g-role">'+esc(role)+'</span>':'')+'<div class="g-co">'+IC.bld+'<span>'+esc(co)+'</span></div></div></section>'+
     '<section class="g-card g-work"></section>'+
     '<section class="g-card g-contact"><div class="g-h"><h3>საკონტაქტო ინფორმაცია</h3>'+(edit?'':'<button type="button" class="g-edit" data-act="edit">'+IC.pen+'<span>რედაქტირება</span></button>')+'</div>'+
        (edit?'<div class="g-form"></div>':'<div class="g-kv"><span class="g-ic c-green">'+IC.ph+'</span><span class="g-rl">ტელეფონი</span><b>'+esc(maskPhone(e.phone))+'</b></div><div class="g-kv"><span class="g-ic c-gray">'+IC.mail+'</span><span class="g-rl">ელფოსტა</span><b>'+esc(maskMail(e.email))+'</b></div>')+'</section>'+
   '</div>'+
   '<div class="g-col g-r">'+
     '<div class="g-rate"></div>'+
     '<section class="g-card g-cert"><h3>სამსახურებრივი ცნობა</h3><div class="g-certrow"><span class="g-ic c-violet">'+IC.doc+'</span><span class="g-rl">'+(cxEmpty?'ჯერ არ გაცემულა':'გაცემული ცნობები ქვემოთ')+'</span><button type="button" class="g-btn" data-act="cert">ცნობის მოთხოვნა</button></div><div class="g-certlist"></div></section>'+
     '<section class="g-card"><h3>ჩემი ისტორია</h3>'+row(IC.box,'c-green','ნივთების გადაბარება',cnt,'assets')+row(IC.hist,'c-orange','სამსახურებრივი ისტორია','','career')+'</section>'+
     '<section class="g-card" id="gm-pf-set"><h3>პარამეტრები</h3>'+row(IC.lock,'c-orange','პაროლის შეცვლა','','pass')+row(IC.pal,'c-violet','ინტერფეისის არჩევა','','theme')+row(IC.dev,'c-blue','აპის დაყენება და გაზიარება','','install')+(canM?row(IC.grid,'c-violet','მართვის სივრცე','','manage'):'')+row(IC.out,'c-gray','გასვლა','','logout')+'</section>'+
   '</div>';
  var ORDER=['ობიექტი','კვირის დატვირთვა','დანიშვნის თარიღი','ხელმძღვანელი','მომხმარებელი'];
  if(work){var rows=[].slice.call(work.querySelectorAll('.pf-r'));ORDER.forEach(function(l){rows.forEach(function(r){var t=((r.querySelector('.pf-rl')||{}).textContent||'').replace(/­/g,'').trim();if(t===l)work.appendChild(r)})});w.querySelector('.g-work').appendChild(work)}
  if(rate)w.querySelector('.g-rate').appendChild(rate);
  if(cxList&&!cxEmpty)w.querySelector('.g-certlist').appendChild(cxList);
  if(edit&&form){w.querySelector('.g-form').appendChild(form)}
  var head=m.querySelector(':scope>.pf-head');
  if(head&&head.nextSibling)m.insertBefore(w,head.nextSibling);else m.appendChild(w);
  m.classList.add('gm-pf2-on');
  w.addEventListener('click',function(ev){
    var b=ev.target.closest&&ev.target.closest('.pf-btns button');if(b){window.__pfEdit=false;return}
  },true);
  w.addEventListener('click',function(ev){
    var b=ev.target.closest&&ev.target.closest('[data-act]');if(!b)return;var a=b.getAttribute('data-act');
    try{
      if(a==='edit'){window.__pfEdit=true;render()}
      else if(a==='cert'){S._cx=null;certModal()}
      else if(a==='assets'){employeeAssetHistory()}
      else if(a==='career'){employeeCareerHistory()}
      else if(a==='pass'){location.href='/admin/change_password'}
      else if(a==='theme'){themeModal()}
      else if(a==='install'){location.href='/hr/install'}
      else if(a==='manage'){hrEnterManagement()}
      else if(a==='logout'){logout()}
    }catch(x){}
  });
}catch(x){}}
try{new MutationObserver(build).observe(document.body,{childList:true,subtree:true})}catch(x){}
setInterval(function(){try{if(typeof S==='object'&&S.view!=='profile')window.__pfEdit=false}catch(x){}build()},800);build();
})();

;(function(){/* ძიება ეძებს ყველაფერს: HR-ის მონაცემებისა და ფუნქციების გარდა — საიტის ყველა გვერდს (მენიუდან) და საკითხებს */
var MENU=null,loading=false,tkTimer=0,tkQ=null,tkRows=[],tkBusy=false;
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function lat(s){try{return typeof translit==='function'?translit(s):''}catch(e){return ''}}
function loadMenu(){if(MENU||loading)return;loading=true;
  fetch('/hr-menu',{credentials:'same-origin'}).then(function(r){return r.ok?r.text():''}).then(function(t){
    var d=new DOMParser().parseFromString(t,'text/html'),out=[],grp='';
    [].forEach.call(d.querySelectorAll('.gn-t,a.gn-i'),function(n){
      if(n.classList.contains('gn-t')){grp=(n.textContent||'').trim();return}
      if(n.getAttribute('data-v'))return;                       /* HR-ის ხედები უკვე „ფუნქციებშია“ */
      var l=((n.querySelector('.gn-l')||n).textContent||'').replace(/[★☆]/g,'').replace(/\s+/g,' ').trim(),h=n.getAttribute('href')||'';
      if(l&&h&&h!=='#')out.push({l:l,h:h,g:grp,b:n.target==='_blank'});
    });
    MENU=out;loading=false;fill();
  }).catch(function(){loading=false;MENU=[]});
}
function words(q){return q.split(/\s+/).filter(Boolean)}
function hit(hay,ws){hay=hay.toLowerCase();var l=lat(hay);return ws.every(function(w){return hay.indexOf(w)>-1||(/^[a-z0-9]+$/.test(w)&&l.indexOf(w)>-1)})}
function loadTickets(q){
  if(q.length<2){tkQ=q;tkRows=[];return}
  if(tkQ===q||tkBusy)return;
  clearTimeout(tkTimer);tkTimer=setTimeout(function(){tkBusy=true;var want=q;
    Promise.all([0,1].map(function(a){return fetch('/gm-tickets?arch='+a+'&q='+encodeURIComponent(want),{credentials:'same-origin',cache:'no-store'}).then(function(r){return r.ok?r.json():{rows:[]}}).catch(function(){return {rows:[]}})})).then(function(res){
      tkBusy=false;tkQ=want;tkRows=(res[0].rows||[]).concat(res[1].rows||[]).slice(0,25);fill();
    });
  },350);
}
function fill(){try{
  if(typeof S!=='object'||!S.emp||S.view!=='search')return;
  var m=document.querySelector('.main');if(!m)return;
  var inp=document.getElementById('gq'),q=((inp&&inp.value)||S.q||'').trim().toLowerCase(),ws=words(q);
  var host=document.getElementById('gm-sx');
  if(!host){host=document.createElement('div');host.id='gm-sx';var first=m.querySelector(':scope>.card');if(first&&first.nextSibling)m.insertBefore(host,first.nextSibling);else m.appendChild(host)}
  loadMenu();loadTickets(q);
  var html='';
  if(ws.length&&tkQ===q&&tkRows.length){
    html+='<div class="card fn-box" style="margin-bottom:12px"><div class="row" style="gap:8px;align-items:baseline;margin-bottom:6px"><h2 style="margin:0">საკითხები</h2><span class="small muted">'+tkRows.length+' ნაპოვნია</span></div><div class="fn-g">'+tkRows.map(function(t){return '<button class="fn-i" data-tk="'+esc(t.id)+'"><span class="fn-ic">▤</span><span style="min-width:0"><span class="fn-t">#'+esc(t.id)+' · '+esc(t.title||'საკითხი')+' <small style="font-weight:600;color:var(--muted)">'+esc(t.statusLabel||'')+'</small></span><span class="fn-d">'+esc([t.sender,t.last].filter(Boolean).join(' · '))+'</span></span><span class="fn-go" aria-hidden="true">›</span></button>'}).join('')+'</div></div>';
  }
  /* თანამშრომლები: ვისაც მართვის უფლება აქვს, პირად სივრცეშიც პოულობს (HR-ის საკუთარი ძიება იქ მხოლოდ პირად მონაცემებს ეძებს) */
  var canM=false;try{canM=typeof canManage==='function'&&canManage()}catch(x){}
  var alreadyHr=false;try{alreadyHr=typeof isMgr==='function'&&isMgr()}catch(x){}
  if(ws.length&&canM&&!alreadyHr&&typeof col==='object'&&col.employees){
    var es=col.employees.filter(function(e){var un='',po='';try{un=unitName(e.unitId)||''}catch(x){}try{po=posName(e.positionId)||''}catch(x){}return hit([e.firstName,e.lastName,un,po,String(e.phone||'').replace(/\D/g,'')].join(' '),ws)}).slice(0,20);
    if(es.length)html+='<div class="card fn-box" style="margin-bottom:12px"><div class="row" style="gap:8px;align-items:baseline;margin-bottom:6px"><h2 style="margin:0">თანამშრომლები</h2><span class="small muted">'+es.length+(es.length===20?'+':'')+' ნაპოვნია</span></div><div class="fn-g">'+es.map(function(e){var un='',po='';try{un=unitName(e.unitId)||''}catch(x){}try{po=posName(e.positionId)||''}catch(x){}return '<button class="fn-i" data-emp="'+esc(e.id)+'"><span class="fn-ic">👤</span><span style="min-width:0"><span class="fn-t">'+esc((e.firstName||'')+' '+(e.lastName||''))+'</span><span class="fn-d">'+esc([po,un].filter(Boolean).join(' · '))+'</span></span><span class="fn-go" aria-hidden="true">›</span></button>'}).join('')+'</div></div>';
  }
  var pages=(MENU||[]).filter(function(p){return !ws.length||hit(p.g+' '+p.l,ws)});
  if(pages.length){
    var by={},order=[];pages.forEach(function(p){if(!by[p.g]){by[p.g]=[];order.push(p.g)}by[p.g].push(p)});
    html+='<div class="card fn-box" style="margin-bottom:12px"><div class="row" style="gap:8px;align-items:baseline;margin-bottom:6px"><h2 style="margin:0">საიტის გვერდები</h2><span class="small muted">'+(ws.length?pages.length+' ნაპოვნია':'შეკვეთები, პროდუქცია, სალარო, აქციები, კომუნიკაცია, პარამეტრები')+'</span></div>'+order.map(function(g){return '<div class="fn-g"><div class="fn-gh">'+esc(g||'სხვა')+'</div>'+by[g].map(function(p){return '<button class="fn-i" data-href="'+esc(p.h)+'"'+(p.b?' data-blank="1"':'')+'><span class="fn-ic">↗</span><span style="min-width:0"><span class="fn-t">'+esc(p.l)+'</span><span class="fn-d">'+esc(g)+'</span></span><span class="fn-go" aria-hidden="true">›</span></button>'}).join('')+'</div>'}).join('')+'</div>';
  }
  if(host.__h!==html){host.__h=html;host.innerHTML=html}
}catch(e){}}
document.addEventListener('input',function(e){if(e.target&&e.target.id==='gq')setTimeout(fill,60)},true);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#gm-sx .fn-i');if(!b)return;
  var h=b.getAttribute('data-href'),tk=b.getAttribute('data-tk');
  var em=b.getAttribute('data-emp');if(em){try{go('m:employee',em)}catch(x){}return}
  if(h){if(b.getAttribute('data-blank'))window.open(h,'_blank');else location.href=h;return}
  if(tk){try{go('workchat');setTimeout(function(){try{GWC.issue('issue=t'+tk)}catch(x){}},500)}catch(x){}}
});
try{new MutationObserver(function(){if(typeof S==='object'&&S.view==='search'&&!document.getElementById('gm-sx'))fill()}).observe(document.body,{childList:true,subtree:true})}catch(e){}
})();

;(function(){/* ზედა ღილაკების UX: მინიშნება ყველა ღილაკზე, გამორთული ღილაკი გამორთულად ჩანს, ფართო ეკრანზე ხატულას წარწერაც ახლავს */
var L={'tb-menu':'მენიუ','tb-call':'ზარი','tb-wa':'WhatsApp','tb-chat':'ჩატი','tb-home':'მთავარი'};
function fix(){try{
  var bs=document.querySelectorAll('.tb-mid>.tb-menu,.tb-mid>.tb-call,.tb-mid>.tb-wa,.tb-mid>.tb-chat,.tb-mid>.tb-home,.tb-mid>.tb-sos');
  for(var i=0;i<bs.length;i++){var b=bs[i];if(b.getAttribute('data-ux'))continue;b.setAttribute('data-ux','1');
    var al=b.getAttribute('aria-label')||'',k=(b.className.match(/tb-(menu|call|wa|chat|home)/)||[])[0];
    if(k&&L[k])b.setAttribute('data-l',L[k]);
    var off=/გამორთულია|მიუთითებელია/.test(al);
    if(off)b.classList.add('tb-off');
    if(!b.getAttribute('title'))b.setAttribute('title',off?(L[k]||'')+' — '+(/გამორთულია/.test(al)?'ამ სივრცეში გამორთულია':'ნომერი მითითებული არ არის'):(al||L[k]||''));
  }
}catch(e){}}
try{new MutationObserver(fix).observe(document.body,{childList:true,subtree:true})}catch(e){}
fix();
})();

;(function(){
/* director: pinned home buttons take a status colour (red = problem, yellow = being solved, green = solved) */
var M=null,off=false,last=0;
var GO=['მთავარი','HR','შეკვეთები','პროდუქცია და საწყობი','სალარო','ინვოისები','აქციები','კომუნიკაცია','ფილიალები','სისტემის პარამეტრები','დირექტორი','სხვა'];/* 2026-12-07: გვერდითი მენიუს ახალი ჯგუფები (GmFunctions::registry). ძველი სახელები შენახული სტატუსიდან — ახალზე */var GA={'ჩემი სამუშაო':'HR','HR მართვა':'HR','მაღაზია':'შეკვეთები','მართვა':'სისტემის პარამეტრები','პარამეტრები':'სისტემის პარამეტრები'};
var IC={requests:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',work:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',workchat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',surveys:'<path d="M4 5h16v11H9l-5 4z"/><path d="m9 10 2 2 4-4"/>',docs:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',payslip:'<rect x="3" y="6" width="18" height="13" rx="2"/><circle cx="12" cy="12.5" r="2.5"/><path d="M6 9.5v6M18 9.5v6"/>',my_ratings:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',m_home:'<path d="M3 10.5 12 3l9 7.5V21H3z"/><path d="M9 21v-6h6v6"/>',m_inbox:'<path d="M4 13h4l1.5 3h5L16 13h4"/><path d="M4 13 6.5 5h11L20 13v6H4z"/>',m_work:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3M13 14h3M8 17h3"/>',m_board:'<path d="M12 21a9 9 0 1 1 9-9"/><path d="M12 12 16 8"/><circle cx="12" cy="12" r="1.5"/>',m_people:'<circle cx="9" cy="9" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5.5a3.5 3.5 0 0 1 0 7M18 20a6.5 6.5 0 0 0-2-4.7"/>',m_reports:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 17v-3M13 17v-5M16 17v-2"/>',m_ratings:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',m_payroll:'<path d="M12 3v18M16 7.5c0-1.7-1.8-3-4-3s-4 1.300-4 3 1.800 3 4 3 4 1.300 4 3-1.800 3-4 3-4-1.300-4-3"/>',m_vacancies:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',m_registrations:'<circle cx="10" cy="8" r="4"/><path d="M3 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/>',m_admin:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900l2.100 2.100M17 17l2.100 2.100M4.900 19.100 7 17M17 7l2.100-2.100"/>',orders:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',send:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',receive:'<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',inventory:'<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 14l2 2 4-4"/>',discrepancies:'<path d="M12 3 2 20h20z"/><path d="M12 10v5M12 18v.500"/>',requested:'<path d="M12 3 3 7.500v9L12 21l9-4.500v-9z"/><path d="M3 7.500 12 12l9-4.500M12 12v9"/>',products:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z"/><circle cx="17" cy="17" r="3"/>',categories:'<path d="M12 3 3 8l9 5 9-5z"/><path d="m3 13 9 5 9-5"/>',users:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',ratings:'<circle cx="12" cy="9" r="6"/><path d="m9 14-2 7 5-3 5 3-2-7"/>',ratings_low:'<path d="M3 6l6 6 4-4 8 8"/><path d="M21 10v6h-6"/>',career:'<path d="M12 3 2 8l10 5 10-5z"/><path d="M6 10.500V16c0 1.500 3 3 6 3s6-1.500 6-3v-5.500M22 8v6"/>',blogs:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h6v5H7zM16 8h1M16 12h1M7 16h10"/>',bonus:'<circle cx="9" cy="9" r="5"/><circle cx="15" cy="15" r="5"/>',reports:'<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>',transactions:'<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',documents:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',inv_stats:'<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.500A9 9 0 0 1 20.500 9H15z"/>',push:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',sms:'<path d="M3 5h18v13H8l-5 3z"/><path d="M8 10h.010M12 10h.010M16 10h.010"/>',sync:'<path d="M20 12a8 8 0 0 1-14 5.300M4 12a8 8 0 0 1 14-5.300"/><path d="M18 3v4h-4M6 21v-4h4"/>',pages:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.500h.010M10 6.500h.010"/>',stocks:'<path d="M3 21V9l9-6 9 6v12"/><path d="M9 21v-7h6v7M3 21h18"/>',ticket_subjects:'<path d="M4 6h.010M4 12h.010M4 18h.010M8 6h12M8 12h12M8 18h8"/>',inv_all:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',inv_new:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M12 8v6M9 11h6"/>',inv_send:'<path d="M3 11 21 3l-7 18-3-7z"/>',inv_rec:'<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>',cash:'<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M3 11h18M7 15h3"/>',cash_emp:'<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M7 9V6a5 5 0 0 1 10 0v3"/>',board:'<rect x="4" y="4" width="7" height="9" rx="1.500"/><rect x="13" y="4" width="7" height="5" rx="1.500"/><rect x="13" y="11" width="7" height="9" rx="1.500"/><rect x="4" y="15" width="7" height="5" rx="1.500"/>',functions:'<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="16" cy="12" r="3"/>',site:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'};
function extra(p){if(p.indexOf('/admin/invoices/create')===0)return['ინვოისები','inv_new'];if(p.indexOf('/admin/invoices/senders')===0)return['ინვოისები','inv_send'];if(p.indexOf('/admin/invoices/recipients')===0)return['ინვოისები','inv_rec'];if(p.indexOf('/admin/invoices')===0)return['ინვოისები','inv_all'];if(p.indexOf('/cash/employee')===0)return['სალარო','cash_emp'];if(p.indexOf('/cash')===0)return['სალარო','cash'];if(p.indexOf('/admin/board')===0)return['დირექტორი','board'];if(p.indexOf('/admin/functions')===0)return['დირექტორი','functions'];return['სხვა',p===''||p==='/'?'site':null]}
function paint(){if(!M)return;try{var tiles=[].slice.call(document.querySelectorAll('.eh-tile.gm-pin[data-k]'));if(!tiles.length)return;var sig=[];tiles.forEach(function(b){var k=b.getAttribute('data-k'),s=null,p='';if(k.indexOf('v:')===0){s=M.v[k.slice(2)]}else{try{p=new URL(k,location.origin).pathname.replace(/\/+$/,'');s=M.h[p]}catch(e){}}if(s&&typeof window.gmTileStatus==='function'){try{s=window.gmTileStatus(k,s)||s}catch(e){}}var g,key;if(s){g=s[2];key=s[3]}else{var x=extra(p);g=x[0];key=x[1]}if(GA[g])g=GA[g];b.__g=g;b.__s=s&&s[0]!=='none'?s:null;if(b.getAttribute('data-g')!==g)b.setAttribute('data-g',g);var gi=String(Math.max(0,GO.indexOf(g)));if(b.getAttribute('data-gi')!==gi)b.setAttribute('data-gi',gi);if(key&&IC[key]&&b.getAttribute('data-ic')!==key){var sv=b.querySelector('.eh-icon svg');if(sv){sv.innerHTML=IC[key];b.setAttribute('data-ic',key)}}var n=b.querySelector('.gm-pn');if(b.__s){if(b.getAttribute('data-st')!==b.__s[0])b.setAttribute('data-st',b.__s[0]);if(b.title!==b.__s[1])b.title=b.__s[1];if(!n){n=document.createElement('small');n.className='gm-pn';b.appendChild(n)}if(n.textContent!==b.__s[1])n.textContent=b.__s[1]}else{if(b.hasAttribute('data-st'))b.removeAttribute('data-st');if(n)n.remove()}sig.push(k+':'+g+':'+(b.__s?b.__s[0]:''))});
var box=tiles[0].parentNode;if(!box)return;var ph=true;/* 2026-12-07: ყველგან ტელეფონის განლაგება — ჯგუფების გარეშე *//* ტელეფონზე: კომპაქტური ბადე 3 სვეტად, ჯგუფის სათაურების გარეშე */if(box.classList.contains('gm-t4')===ph)box.classList.toggle('gm-t4',!ph);sig=sig.join('|')+(ph?'|ph':'');if(box.getAttribute('data-gsig')===sig)return;box.setAttribute('data-gsig',sig);[].slice.call(box.querySelectorAll('.gm-gh')).forEach(function(x){x.remove()});var rank={red:0,yellow:1,green:2};GO.forEach(function(g,gi){var list=[].slice.call(box.querySelectorAll('.gm-pin')).filter(function(b){return b.__g===g});if(!list.length)return;list.sort(function(a,b){var ra=a.__s?rank[a.__s[0]]:3,rb=b.__s?rank[b.__s[0]]:3;return ra-rb});var red=list.filter(function(b){return b.__s&&b.__s[0]==='red'}).length;var h=document.createElement('div');h.className='gm-gh';h.style.order=String(gi*100);h.innerHTML='<b></b><i></i>'+(red?'<em></em>':'');h.firstChild.textContent=g;h.children[1].textContent=String(list.length);if(red)h.children[2].textContent='პრობლემა: '+red;if(!ph)box.appendChild(h);list.forEach(function(b,i){b.style.order=String(gi*100+1+i)})})}catch(e){}}
function load(){if(off)return;if(Date.now()-last<60000){paint();return}last=Date.now();fetch('/admin/board/status',{credentials:'same-origin',headers:{Accept:'application/json'}}).then(function(r){if(r.status===403){off=true;return null}return r.ok?r.json():null}).then(function(j){if(j&&j.v){M=j;try{localStorage.setItem('gm_board_m',JSON.stringify(j))}catch(e){}paint()}}).catch(function(){})}
function start(){/* ფილების რიგი პირველივე დახატვიდან სტაბილურია: ბოლო სტატუსი ინახება და მაშინვე გამოიყენება */try{var c=JSON.parse(localStorage.getItem('gm_board_m')||'null');if(c&&c.v){M=c;paint()}}catch(e){}try{new MutationObserver(function(){if(M)paint()}).observe(document.body,{childList:true,subtree:true})}catch(e){}setTimeout(load,300);setInterval(load,60000);window.addEventListener('focus',function(){setTimeout(load,400)})}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();

;(function(){
/* management home: pinned buttons are shown here too (same list as on the personal home) */
function fix(){try{if(typeof S!=='object'||!S)return;var m=document.querySelector('.main');if(!m)return;var g=m.querySelector(':scope > .mgh'),n=m.querySelector(':scope > .gm-mhome');var want=S.workspace==='admin'&&S.view==='home'&&!!g;/* 2026-12-07: იგივე გარსი, რაც პირად მთავარზე — იგივე დიზაინი, რაოდენობები და 6-ზე მეტის ქვემოთ გადატანა */if(want&&!n){n=document.createElement('section');n.className='employee-home gm-mhome';n.innerHTML='<nav class="eh-tiles gm-mt" aria-label="სწრაფი მენიუ"></nav>';m.insertBefore(n,g);if(window.gmPins)window.gmPins()}else if(!want&&n){n.remove();var o=m.querySelector(':scope > .eh-tiles.gm-ovf');if(o)o.remove()}}catch(e){}}
function start(){try{new MutationObserver(fix).observe(document.body,{childList:true,subtree:true})}catch(e){}fix();setInterval(fix,700)}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();

;(function(){try{if(!document.querySelector('script[data-gm-search]')){var s=document.createElement('script');s.src='/gm-search.js?v=7';s.async=true;s.setAttribute('data-gm-search','1');document.head.appendChild(s)}}catch(e){}})();

;(function(){
/* internal group chat as a messenger: on wide screens a chat list on the left, the conversation on the right */
var Q='';
function esc(t){var s=document.createElement('span');s.textContent=t==null?'':String(t);return s.innerHTML}
function enh(cr,inIgf){try{if(!cr||cr.querySelector('.gm-plus'))return;
    var mk=function(cls,lab,svg){var b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-label',lab);b.innerHTML=svg;return b};
    var fin=function(){return cr.querySelector('.igf-cam input[type=file]')};
    var pl=mk('gm-plus','ფაილის დამატება','<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="currentColor" class="gm-pf"/><path d="M12 6.500v11M6.500 12h11" stroke="#fff" stroke-width="2.4" stroke-linecap="round" class="gm-pp"/></svg>'.replace(/\.500/g,'.5'));
    var gal=mk('gm-gal','ფოტოს არჩევა','<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M5 3h14a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zm-.9 14.600 4.300-4.600a1 1 0 0 1 1.450 0l2.300 2.400 3.400-3.900a1 1 0 0 1 1.500 0l3 3.500V6a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v11.600zM8.500 10.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/></svg>'.replace(/(\.\d)00/g,'$1'));
    var chev=mk('gm-chev','ღილაკების ჩვენება','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>');
    var cap=document.createElement('input');cap.type='file';cap.accept='image/*';cap.setAttribute('capture','environment');cap.hidden=true;cap.className='gm-cap';
    cap.addEventListener('change',function(){try{chatAddPics(cap)}catch(e){}});
    var cam=cr.querySelector('.igf-cam');cr.insertBefore(chev,cr.firstChild);cr.insertBefore(pl,cr.firstChild);if(cam&&cam.nextSibling)cr.insertBefore(gal,cam.nextSibling);cr.appendChild(cap);
    pl.addEventListener('click',function(){var f=fin();if(f)f.click()});gal.addEventListener('click',function(){var f=fin();if(f)f.click()});
    if(cam)cam.addEventListener('click',function(e){if(window.innerWidth<1000&&e.target.tagName!=='INPUT'){e.preventDefault();cap.click()}});
    var ta2=cr.querySelector('textarea'),sd=cr.querySelector('.igf-send');if(!inIgf)cr.classList.add('gm-nolike');
    var has=function(){var h=!!(ta2&&ta2.value.trim())||!!(S._chPics&&S._chPics.length);cr.classList.toggle('gm-has',h);return h};
    if(sd&&!sd.querySelector('.gm-like')){var lk=document.createElement('span');lk.className='gm-like';lk.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 10h3.500v11H2zM7.500 21V10.200l3.700-7.400c.3-.6 1-.9 1.600-.7 1.300.4 2.100 1.700 1.900 3L14 9h5.600c1.500 0 2.600 1.400 2.300 2.900l-1.400 7.200c-.2 1.100-1.200 1.900-2.300 1.900z"/></svg>'.replace(/(\.\d)00/g,'$1');sd.appendChild(lk);
      sd.addEventListener('click',function(){if(inIgf&&!has()&&ta2){ta2.value='👍'}},true)}
    if(ta2){ta2.addEventListener('input',has);ta2.addEventListener('focus',function(){cr.classList.add('gm-foc')});ta2.addEventListener('blur',function(){setTimeout(function(){cr.classList.remove('gm-foc')},150)})}
    chev.addEventListener('mousedown',function(e){e.preventDefault()});chev.addEventListener('click',function(){cr.classList.remove('gm-foc')});

    try{var SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(SR&&ta2){var mic=mk('gm-mic','ხმით აკრეფა','<svg viewBox="0 0 24 24" fill="currentColor"><rect x="8.5" y="2" width="7" height="12.5" rx="3.5"/><path d="M5 11a7 7 0 0 0 14 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M12 18v3.5M8.5 21.500h7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'.replace('21.500','21.5'));
      gal.parentNode.insertBefore(mic,gal.nextSibling);var rec=null;
      mic.addEventListener('click',function(){if(rec){try{rec.stop()}catch(e){}return}try{rec=new SR();rec.lang='ka-GE';rec.interimResults=false;var b0=ta2.value;rec.onresult=function(ev){var t='';for(var q=0;q<ev.results.length;q++)t+=ev.results[q][0].transcript;ta2.value=(b0?b0+' ':'')+t;ta2.dispatchEvent(new Event('input',{bubbles:true}))};rec.onend=rec.onerror=function(){rec=null;mic.classList.remove('on')};mic.classList.add('on');rec.start()}catch(e){rec=null;mic.classList.remove('on')}})}}catch(e){}
    try{if(ta2){var emo=mk('gm-emo','სმაილი','<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="currentColor"/><circle cx="8.3" cy="9.500" r="1.500" fill="#fff"/><circle cx="15.700" cy="9.500" r="1.500" fill="#fff"/><path d="M7 14a5.200 5.200 0 0 0 10 0z" fill="#fff"/></svg>'.replace(/(\.\d)00/g,'$1'));
      ta2.parentNode.insertBefore(emo,ta2.nextSibling);
      emo.addEventListener('mousedown',function(e){e.preventDefault()});
      emo.addEventListener('click',function(){var cp=cr.parentNode,pn=cp.querySelector('.gm-emop');if(pn){pn.remove();return}pn=document.createElement('div');pn.className='gm-emop';pn.innerHTML='😀 😂 😊 😍 😘 😉 😎 🤔 😢 😭 😡 👍 👎 👏 🙏 💪 ❤️ 🔥 🎉 ✅ ❌ ⚠️ 📦 🚚 💰 📞 🕐 👌 🤝 🙂'.split(' ').map(function(x){return '<button type="button">'+x+'</button>'}).join('');cp.insertBefore(pn,cr);
        pn.addEventListener('mousedown',function(e){e.preventDefault()});
        pn.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var st=ta2.selectionStart==null?ta2.value.length:ta2.selectionStart,en=ta2.selectionEnd==null?st:ta2.selectionEnd;ta2.value=ta2.value.slice(0,st)+b.textContent+ta2.value.slice(en);var np=st+b.textContent.length;try{ta2.setSelectionRange(np,np)}catch(x){}ta2.dispatchEvent(new Event('input',{bubbles:true}))})})}}catch(e){}
    has()}catch(e){}}
function decor(igf){var th=igf.querySelector('.igf-thread');if(!th)return;var ch=[].slice.call(th.children),keys=ch.map(function(r){if(!r.classList||!r.classList.contains('igf-row'))return null;if(r.classList.contains('me'))return '\u0001me';var n=r.querySelector('.igf-nm');return n?n.textContent:'?'});
  ch.forEach(function(r,i){var k=keys[i];if(k===null){if(r.classList&&r.classList.contains('igf-day')){var sp=r.querySelector('span'),nx=ch[i+1],tm=nx&&nx.querySelector?nx.querySelector('.igf-tm'):null;if(sp){var o=sp.getAttribute('data-o');if(o===null){o=sp.textContent;sp.setAttribute('data-o',o)}var t=tm?(tm.textContent||'').trim().slice(0,5):'';var w=o==='დღეს'&&t?t:(t?o+' · '+t:o);if(sp.textContent!==w)sp.textContent=w}}return}
    r.classList.toggle('gm-f',keys[i-1]!==k);r.classList.toggle('gm-l',keys[i+1]!==k);r.classList.toggle('gm-stat',false)});
  for(var x=ch.length-1;x>=0;x--){if(keys[x]===null)continue;if(keys[x]==='\u0001me'){var tm2=ch[x].querySelector('.igf-tm');if(tm2){ch[x].classList.add('gm-stat');var seen=/✓✓/.test(tm2.textContent);var v=seen?'ნანახია':'გაგზავნილია';if(tm2.getAttribute('data-s')!==v)tm2.setAttribute('data-s',v)}}break}}
function build2(){try{var g=document.querySelector('.igf');if(!g)return;g.classList.toggle('gm-memopen',!!window.__gmMem);if(g.parentNode)g.parentNode.classList.toggle('gm-info-off',!!window.__gmMem);var d=g.querySelector('details.ig-mem');if(d&&window.__gmMem&&!d.open)d.open=true}catch(e){}}
var ICS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1.5-5h15L21 9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8"/><path d="M10 20v-5h4v5"/></svg>',ICW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V9l9-5 9 5v12"/><path d="M7 21v-8h10v8"/><path d="M7 17h10M12 13v8"/></svg>';
function info(sec,igf){try{var nm=(igf.querySelector('.chx-ht b')||{}).textContent||'',sub=(igf.querySelector('.chx-ht .igf-mem')||{}).textContent||'',ml=igf.querySelector('.ig-mem .ig-mem-l'),chips=ml?ml.innerHTML:'';
  var sig=nm+'|'+sub+'|'+chips.length,old=sec.querySelector('.gm-inf');if(old&&old.getAttribute('data-sig')===sig)return;if(old)old.remove();
  var a=document.createElement('aside');a.className='gm-inf';a.setAttribute('data-sig',sig);
  a.innerHTML='<div class="gm-ia">'+(/საწყობ/.test(nm)?ICW:ICS)+'</div><b class="gm-in">'+esc(nm)+'</b><span class="gm-is">'+esc(sub.replace(/\s*›\s*$/,''))+'</span><div class="gm-ib"><button type="button" data-a="find"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></i>ძიება</button><button type="button" data-a="call"><i><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.600 10.800a15.100 15.100 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.25 11.400 11.400 0 0 0 3.600.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.2 2.450.6 3.600a1 1 0 0 1-.25 1z"/></svg></i>ზარი</button></div><details open class="gm-id"><summary>საუბრის მონაწილეები</summary><div class="gm-il">'+chips+'</div></details>';
  a.innerHTML=a.innerHTML.replace(/(\.\d)00/g,'$1').replace(/(\.\d\d)0/g,'$1');
  sec.appendChild(a);
  a.addEventListener('click',function(e){var b=e.target.closest('button[data-a]');if(!b)return;if(b.getAttribute('data-a')==='find'){var si=document.querySelector('.gm-msl input');if(si)si.focus()}else{var c=igf.querySelector('.gm-hb[data-a=call]');if(c)c.click()}})}catch(e){}}
function build(){try{
  if(typeof S!=='object'||!S)return;try{document.documentElement.classList.toggle('gm-nobar',S.view==='workchat'||S.view==='chat')}catch(e){}try{[].forEach.call(document.querySelectorAll('.igf-crow'),function(c){enh(c,!!c.closest('.igf'))})}catch(e){}var igf=document.querySelector('.igf');var old=document.querySelector('.gm-msl');
  if(S.view!=='workchat')window.__gmEmpOld=false;
  if(!igf||S.view!=='workchat'){if(old)old.remove();window.__gmList=true;document.documentElement.classList.remove('gm-mlist');return}
  try{var ta=igf.querySelector('#igta');var phv='Aa';if(ta&&ta.getAttribute('placeholder')!==phv)ta.setAttribute('placeholder',phv)}catch(e){}
  try{var hd=igf.querySelector('.chx-head');if(hd&&!hd.querySelector('.gm-ha')){var ha=document.createElement('div');ha.className='gm-ha';ha.innerHTML='<button type="button" class="gm-hb" data-a="call" aria-label="ზარი"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2z"/></svg></button><button type="button" class="gm-hb" data-a="mem" aria-label="ჯგუფის წევრები"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button>';hd.appendChild(ha);
    ha.addEventListener('click',function(e){var bt=e.target.closest('.gm-hb');if(!bt)return;if(bt.getAttribute('data-a')==='mem'){window.__gmMem=!window.__gmMem;build2()}else{var c=[].filter.call(document.querySelectorAll('.topbar button,.topbar a'),function(x){return /ზარი/.test(x.textContent||'')||/ზარი/.test(x.getAttribute('aria-label')||'')})[0];if(c)c.click()}})}
    build2()}catch(e){}

  try{decor(igf)}catch(e){}
  try{var hb=igf.querySelector('.chx-ht b'),ob=igf.querySelector('.ig-head .ig-h-t b');if(hb&&ob){var nm=ob.textContent.replace(/\s*—\s*შიდა ჯგუფი\s*$/,'').trim();if(nm&&hb.textContent!==nm)hb.textContent=nm}}catch(e){}
  var sec=igf.parentNode,sel=sec.querySelector('.ig-pick select');
  /* 2026-12-10: თანამშრომელსაც იგივე დიზაინი — ჩატების სიაში ყველა ობიექტია; საკუთარი ობიექტის ჯგუფი იხსნება, სხვა ობიექტზე დაჭერა ახალ საუბარს იწყებს */
  if(!sel&&S.workspace!=='admin'){try{var ownU=chatIgUnit(),allU=chatAllUnits();if(ownU&&allU.length)sel={value:ownU,options:[{value:ownU,textContent:chatUnitName(ownU)}]}}catch(e){}}
  var mob=window.innerWidth<1000;
  if(!sel){if(old)old.remove();sec.classList.remove('gm-ms');document.documentElement.classList.remove('gm-mlist');return}
  document.documentElement.classList.toggle('gm-mlist',mob);
  if(mob){sec.classList.remove('gm-ms');if(window.__gmList===undefined)window.__gmList=true;
    var bk=igf.querySelector('.chx-back');if(bk&&!bk.getAttribute('data-gm')){bk.setAttribute('data-gm','1');bk.addEventListener('click',function(e){if(window.innerWidth<1000){e.preventDefault();e.stopImmediatePropagation();window.__gmList=true;build()}},true)}
    if(!window.__gmList){if(old)old.remove();return}}
  var last={};try{col.igmsg.forEach(function(m){var p=last[m.unit];if(!p||String(m.at)>String(p.at))last[m.unit]=m})}catch(e){}
  var unr={};try{var meE=S.emp&&S.emp.id,meU=S.me&&S.me.id,rd={};(col.chatread||[]).forEach(function(r){var id=String(r&&r.id||'');if(id.indexOf('ig_')===0&&id.slice(-(String(meU).length+1))==='_'+meU)rd[id.slice(3,id.length-String(meU).length-1)]=String(r.at||'')});col.igmsg.forEach(function(m){if(m.byEmp!==meE&&String(m.at)>(rd[m.unit]||''))unr[m.unit]=(unr[m.unit]||0)+1})}catch(e){unr={}}
  var cvs=[];try{if(S.workspace!=='admin'&&!document.querySelector('.ig-pick select')){var cm={};chatMyRecvConvs().forEach(function(cv){var c=byId('chats',cv.chatId);if(c&&c.status!=='archived'){cm[c.id]=cm[c.id]||{c:c,un:0};try{cm[c.id].un+=(chatConvUnread(cv)||0)}catch(e){}}});col.chats.forEach(function(c){if(c.byEmp===S.emp.id&&c.status!=='archived')cm[c.id]=cm[c.id]||{c:c,un:0}});Object.keys(cm).forEach(function(k){var c=cm[k].c,ms=[],l=null;try{ms=chatMsgsOf(c.id);l=ms[ms.length-1]||null}catch(e){}var nm='';try{nm=c.byEmp===S.emp.id?'→ '+chatConvsOf(c.id).map(function(v){return chatUnitName(v.unit)}).join(', '):chatUnitName(c.byUnit)}catch(e){nm='მიმოწერა'}cvs.push({id:'c:'+c.id,name:nm,at:String((l&&l.at)||c.at||''),text:l?(l.pic?'📷 ფოტო':String(l.text||'')):String(c.text||''),un:cm[k].un,conv:1})})}}catch(e){cvs=[]}
  var sig=sel.value+'|'+sel.options.length+'|'+JSON.stringify(unr)+'|'+cvs.map(function(x){return x.id+x.at+x.un}).join(',')+'|'+Object.keys(last).map(function(k){return k+last[k].at}).join(',')+'|'+Q+'|'+(mob?'m':'d');
  if(old&&old.getAttribute('data-sig')===sig)return;
  if(old)old.remove();
  var box=document.createElement('aside');box.className='gm-msl'+(mob?' gm-mfull':'');box.setAttribute('data-sig',sig);
  var items=[].map.call(sel.options,function(o){var m=last[o.value];return{id:o.value,name:o.textContent.trim(),at:m?String(m.at):'',text:m?(m.pic?'📷 ფოტო':String(m.text||'')):'',un:unr[o.value]||0}});
  items=items.concat(cvs);items.sort(function(a,b){return a.at===b.at?0:(a.at>b.at?-1:1)});
  var q=Q.toLowerCase();
  var html='<div class="gm-msh">'+(true?'<button type="button" class="gm-msx" aria-label="უკან"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button>':'')+'<b>ჩატები</b><button type="button" class="gm-msn" aria-label="სხვა ობიექტზე მიწერა" title="სხვა ობიექტზე მიწერა"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/><path d="M18.4 2.6a2 2 0 0 1 2.9 2.9L12 15l-4 1 1-4z"/></svg></button></div><label class="gm-mss"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" placeholder="ჩატის ძიება" aria-label="ჩატის ძიება"></label><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 16px 10px"><button type="button" class="gm-msiss" style="display:flex;align-items:center;justify-content:center;gap:8px;min-width:0;padding:10px 8px;border:0;border-radius:12px;font-size:14.5px;font-weight:700;cursor:pointer;white-space:nowrap;background:#efeafc;color:#5b3fd1"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 12v5M9.5 14.5h5"/></svg><span>საკითხები</span></button><button type="button" class="gm-msconv" style="display:flex;align-items:center;justify-content:center;gap:8px;min-width:0;padding:10px 8px;border:0;border-radius:12px;font-size:14.5px;font-weight:700;cursor:pointer;white-space:nowrap;background:#e6f5ef;color:#0b7d6a"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5a8 8 0 0 1-8.5 8L4 21l1.5-4.5A8 8 0 1 1 20 11.5Z"/></svg><span>მიმოწერები</span></button></div><div class="gm-msi">';
  items.forEach(function(it){if(q&&it.name.toLowerCase().indexOf(q)<0)return;var t=it.at?(it.at.slice(0,10)===new Date().toISOString().slice(0,10)?it.at.slice(11,16):it.at.slice(8,10)+'.'+it.at.slice(5,7)):'';html+='<button type="button" class="gm-msr'+(it.id===sel.value?' on':'')+'" data-id="'+esc(it.id)+'"><span class="gm-msa">'+(it.conv?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5a8 8 0 0 1-8.5 8L4 21l1.5-4.5A8 8 0 1 1 20 11.5Z"/></svg>':(/საწყობ/.test(it.name)?ICW:ICS))+'</span><span class="gm-msb"><span class="gm-mst"><b>'+esc(it.name)+'</b><i>'+esc(t)+'</i></span><span class="gm-msp" style="display:flex;align-items:center;gap:8px"><span style="flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'+(it.un?';font-weight:700;color:#111':'')+'">'+esc(it.text||'ჯერ წერილი არ არის')+'</span>'+(it.un?'<span style="flex:0 0 auto;min-width:22px;height:22px;padding:0 7px;border-radius:11px;background:#2563eb;color:#fff;font-size:12px;font-weight:800;display:inline-grid;place-items:center">'+(it.un>99?'99+':it.un)+'</span>':'')+'</span></span></button>'});
  html+='</div>';box.innerHTML=html;
  try{var top=0;[].forEach.call(document.querySelectorAll('.topbar,[aria-label="მენიუ"]'),function(el){var r=el.getBoundingClientRect();if(r.height>0&&r.top<120){var b=el.classList.contains('topbar')?r.bottom:r.bottom+12;if(b>top)top=b}});var tv=Math.round(top)+'px';if(sec.style.getPropertyValue('--gm-top')!==tv)sec.style.setProperty('--gm-top',tv)}catch(e){}
  if(mob){document.body.appendChild(box)}else{sec.classList.add('gm-ms');sec.insertBefore(box,sec.firstChild)}
  if(!mob)info(sec,igf);
  var inp=box.querySelector('input');inp.value=Q;inp.addEventListener('input',function(){Q=inp.value;var pos=inp.selectionStart;build();var n=document.querySelector('.gm-msl input');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}});
  box.addEventListener('click',function(e){if(e.target.closest('.gm-msx')){try{S._chIntra=false;S._chPage='';window.__gmEmpOld=true;render()}catch(x){}return}if(e.target.closest('.gm-msn')){try{S._chIntra=false;S._chId=null;window.__gmFromList=true;chatNew()}catch(x){}return}if(e.target.closest('.gm-msiss')){try{S._chIntra=false;S._chId=null;S._chPage='iss';window.__gmEmpOld=true;render()}catch(x){}return}if(e.target.closest('.gm-msconv')){try{S._chIntra=false;S._chId=null;S._chTab='all';S._chPage='msg';window.__gmEmpOld=true;render()}catch(x){}return}var r=e.target.closest('.gm-msr');if(!r)return;var rid=r.getAttribute('data-id')||'';if(rid.indexOf('c:')===0){try{window.__gmList=false;window.__gmConvFromList=true;S._chIntra=false;S._chNew=false;chatOpen(rid.slice(2))}catch(x){}return}var s2=document.querySelector('.ig-pick select');if(!s2){if(S.workspace!=='admin'){try{var uid=r.getAttribute('data-id');window.__gmList=false;if(uid&&uid!==chatIgUnit()){S._chNew={from:(chatMyUnits()[0]||''),to:[uid],text:'',q:''};S._chPics=[];S._chId=null;S._chIntra=false;render()}else{render()}}catch(x){}}return}window.__gmList=false;s2.value=r.getAttribute('data-id');s2.dispatchEvent(new Event('change',{bubbles:true}))});
}catch(e){}}
function start(){try{new MutationObserver(build).observe(document.body,{childList:true,subtree:true})}catch(e){}window.addEventListener('resize',build);build()}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();

;(function(){
/* phone keyboard: keep the chat composer right above the keyboard, with no empty strip under it */
var vv=window.visualViewport;if(!vv)return;var root=document.documentElement;var base=0,ua=navigator.userAgent||'',ios26=/iPhone|iPod/.test(ua)&&/Version\/(2[6-9]|[3-9]\d)[.\d]* /.test(ua)&&/Safari/.test(ua)&&!/CriOS|FxiOS|EdgiOS/.test(ua);
function fix(){try{
  var on=window.innerWidth<1000&&root.classList.contains('gm-nobar');
  var lh=Math.max(window.innerHeight||0,document.documentElement.clientHeight||0);var raw=Math.max(0,Math.round(lh-vv.height-vv.offsetTop));var open=on&&raw>80;if(!open&&raw<80)base=raw;var corr=base>8?base:(ios26?50:0);var kb=open?Math.max(0,raw-corr):0;
  root.style.setProperty('--gm-kb',kb+'px');root.classList.toggle('gm-kbd',open);
  var g=document.querySelector('.igf');
  if(g){if(open){g.style.setProperty('top',Math.round(vv.offsetTop)+'px','important');g.style.setProperty('height',Math.round(vv.height+corr)+'px','important');g.style.setProperty('bottom','auto','important')}
    else if(g.style.height){g.style.removeProperty('top');g.style.removeProperty('height');g.style.removeProperty('bottom')}
    if(open){var t=g.querySelector('.igf-thread');if(t&&!t.__gmk){t.__gmk=1;t.scrollTop=t.scrollHeight;setTimeout(function(){t.__gmk=0},600)}}}
}catch(e){}}
window.addEventListener('scroll',fix,{passive:true});setInterval(fix,500);vv.addEventListener('resize',fix);vv.addEventListener('scroll',fix);window.addEventListener('focusin',function(){setTimeout(fix,60);setTimeout(fix,350)});window.addEventListener('focusout',function(){setTimeout(fix,120)});
})();

;(function(){/* დასამტკიცებელი განცხადებები: ღილაკი გარეთ წითლდება და რაოდენობა აწერია; შიგნით წითლდება ის ტიპები, რომლებიც დადასტურებას ელოდება */
function mine(){try{var me=S.emp&&S.emp.id,adm=isAdmin();return col.applications.filter(function(a){
  if(a.status!=='pending')return false;
  if(adm||a.approverId===me)return true;
  try{return stageOf(a)===2&&settings().secondApprover===me}catch(_){return false}})}catch(_){return []}}
function css(){if(document.getElementById('gm-need-css'))return;var s=document.createElement('style');s.id='gm-need-css';
  s.textContent='html:root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin.gm-need{position:relative!important;grid-template-columns:40px minmax(0,1fr)!important;column-gap:12px!important;min-height:64px!important;padding:11px 14px!important;border-radius:12px!important;background:#fdecea!important;background-image:none!important;border:2px solid #d92d20!important;color:#8f1d14!important;box-shadow:0 0 0 3px rgba(217,45,32,.14)!important}'
   +'html:root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin.gm-need:hover{background:#fbd9d5!important;box-shadow:0 6px 16px rgba(217,45,32,.25)!important}'
   +'html:root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin.gm-need .eh-icon{width:40px!important;height:40px!important;background:#d92d20!important;background-image:none!important;color:#fff!important;border-radius:10px!important;box-shadow:none!important}'
   +'html:root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin.gm-need .eh-icon svg{color:#fff!important}'
   +'html:root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin.gm-need>span:not(.eh-icon):not(.gm-need-n){color:#8f1d14!important;font-weight:800!important;padding-right:34px!important}'
   +'html:root:root body #app .eh-tile .gm-need-n{position:absolute!important;top:50%!important;right:12px!important;transform:translateY(-50%)!important;grid-column:auto!important;display:block!important;width:auto!important;min-width:28px!important;height:28px!important;min-height:0!important;margin:0!important;padding:0 8px!important;border:0!important;border-radius:999px!important;background:#d92d20!important;color:#fff!important;font:800 15px/28px FiraGo,system-ui,sans-serif!important;text-align:center!important;box-shadow:0 2px 6px rgba(217,45,32,.45)!important;pointer-events:none}'
   +'.nav button.gm-need .badge,.tnav button.gm-need .badge{background:#d92d20!important;color:#fff!important}'
   +'.lv-st.rq-ty.gm-need{background:#fff1f2!important;box-shadow:inset 0 0 0 2px #e11d48!important}'
   +'.lv-st.rq-ty.gm-need .lv-st-l{color:#9f1239!important}.lv-st.rq-ty.gm-need .lv-st-v b{color:#e11d48!important}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles{gap:10px 12px!important}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin[data-gi="0"]{--gk:#5B3FD9}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin[data-gi="1"]{--gk:#0E9F97}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin[data-gi="2"]{--gk:#EA6A0F}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin[data-gi="3"]{--gk:#16A34A}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin[data-gi="4"]{--gk:#2563EB}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin[data-gi="5"]{--gk:#DB2777}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin[data-gi="6"]{--gk:#5B6B82}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin[data-gi="7"]{--gk:#B45309}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin[data-gi="8"]{--gk:#0891B2}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin[data-gi="9"]{--gk:#7C3AED}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin:not(.gm-need):not([data-st="red"]):not([data-st="yellow"]):not([data-st="green"]){--gk0:var(--gk,var(--accent));grid-template-columns:40px minmax(0,1fr)!important;column-gap:12px!important;min-height:64px!important;padding:11px 14px!important;background:#fff!important;border:1px solid #e3e6ee!important;border-left:4px solid var(--gk0)!important;border-radius:12px!important;box-shadow:0 1px 2px rgba(16,24,40,.06)!important;transition:box-shadow .15s,transform .15s,background .15s,border-color .15s}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin:not(.gm-need):not([data-st="red"]):not([data-st="yellow"]):not([data-st="green"]) .eh-icon{width:40px!important;height:40px!important;border-radius:10px!important;background:color-mix(in srgb,var(--gk0) 12%,#fff)!important;color:var(--gk0)!important}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin:not(.gm-need):not([data-st="red"]):not([data-st="yellow"]):not([data-st="green"]) .eh-icon svg{width:22px!important;height:22px!important}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin:not(.gm-need):not([data-st="red"]):not([data-st="yellow"]):not([data-st="green"])>span:not(.eh-icon){font-size:15px!important;font-weight:700!important;line-height:1.25!important;color:#1b2030!important}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin:not(.gm-need):not([data-st="red"]):not([data-st="yellow"]):not([data-st="green"]):hover{transform:translateY(-1px)!important;background:color-mix(in srgb,var(--gk0) 6%,#fff)!important;border-color:var(--gk0)!important;box-shadow:0 8px 18px color-mix(in srgb,var(--gk0) 20%,transparent)!important}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin:not(.gm-need):not([data-st="red"]):not([data-st="yellow"]):not([data-st="green"]):hover .eh-icon{background:var(--gk0)!important;color:#fff!important}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin:focus-visible{outline:3px solid color-mix(in srgb,var(--gk0,#1f3a5f) 45%,transparent)!important;outline-offset:2px}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .gm-gh{margin:18px 0 2px!important;padding:0 2px 6px!important;background:none!important;border-radius:0!important;border-bottom:2px solid #e3e6ee!important;gap:10px!important}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .gm-gh:first-of-type{margin-top:4px!important}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .gm-gh b{font-size:16px!important;font-weight:800!important;color:#141824!important;letter-spacing:.1px}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .gm-gh i{background:#eceef4!important;color:#4a5065!important;font-size:12px!important;font-weight:700!important;padding:1px 9px!important;margin-left:0!important}'
   +'html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .gm-gh i::before{content:none!important}'
   +'@media(max-width:700px){html:root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin.gm-need,html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin:not(.gm-need):not([data-st="red"]):not([data-st="yellow"]):not([data-st="green"]){grid-template-columns:30px minmax(0,1fr)!important;column-gap:8px!important;padding:9px 9px!important;min-height:56px!important}html:root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin.gm-need .eh-icon,html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin:not(.gm-need):not([data-st="red"]):not([data-st="yellow"]):not([data-st="green"]) .eh-icon{width:30px!important;height:30px!important;border-radius:8px!important}html:root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin.gm-need .eh-icon svg,html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin:not(.gm-need):not([data-st="red"]):not([data-st="yellow"]):not([data-st="green"]) .eh-icon svg{width:17px!important;height:17px!important}html:root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin.gm-need>span:not(.eh-icon):not(.gm-need-n),html[data-hr-skin="business"]:not([data-theme="dark"]):root:root body #app .eh-tiles .eh-tile.gm-pin.gm-pin:not(.gm-need):not([data-st="red"]):not([data-st="yellow"]):not([data-st="green"])>span:not(.eh-icon):not(.gm-need-n){font-size:13px!important;line-height:1.2!important;word-break:normal!important;overflow-wrap:break-word!important;padding-right:0!important;min-width:0!important}html:root:root body #app .eh-tile .gm-need-n{top:-9px!important;right:-6px!important;transform:none!important;min-width:24px!important;height:24px!important;font-size:13px!important;line-height:24px!important;padding:0 7px!important}}';
  document.head.appendChild(s)}
function mark(el,n){var on=n>0;if(el.classList.contains('gm-need')!==on)el.classList.toggle('gm-need',on)}
function run(){try{
  if(typeof S!=='object'||!S||!S.me||typeof col!=='object'||!col.applications)return;
  var list=mine(),n=list.length,by={};try{var pg=function(x){return x.status==='pending'||x.status==='awaiting_mate'};var tot=rqScope().filter(pg).length+col.swaps.filter(function(w){return pg(w)&&(isAdmin()||[w.fromId,w.toId].some(function(id){return subordinateOf(empOf(id)||{})}))}).length+(col.trainings||[]).filter(function(t){return t.status==='pending'&&(isAdmin()||subordinateOf(empOf(t.byEmp)||{}))}).length;if(tot>n)n=tot}catch(_){}list.forEach(function(a){by[a.type]=(by[a.type]||0)+1});
  css();
  // გარეთ: „დასამტკიცებელი" ღილაკი მენიუს ბადეში და გვერდით მენიუში
  var tiles=document.querySelectorAll('.eh-tile[data-k$="inbox"]');
  for(var i=0;i<tiles.length;i++){var t=tiles[i],b=t.querySelector('.gm-need-n');mark(t,n);
    if(n>0){if(!b){b=document.createElement('span');b.className='gm-need-n';t.appendChild(b)}if(b.textContent!==String(n))b.textContent=String(n);t.setAttribute('title','დადასტურებას ელოდება '+n+' განცხადება')}
    else if(b)b.remove()}
  var navs=document.querySelectorAll('button[data-sec="inbox"]');for(var j=0;j<navs.length;j++)mark(navs[j],n);
  // შიგნით: ტიპის ფილა წითლდება, თუ ამ ტიპის განცხადება დადასტურებას ელოდება
  if(S.view==='inbox'){var ty=document.querySelectorAll('.main .lv-st.rq-ty[onclick]');
    for(var k=0;k<ty.length;k++){var m=/rqPickType\('([a-z_]+)'\)/.exec(ty[k].getAttribute('onclick')||'');if(!m)continue;var shown=0;try{var bb=ty[k].querySelector('.lv-st-v b');shown=(!S.tab.inbox||S.tab.inbox==='pending')&&bb?(parseInt(bb.textContent,10)||0):0}catch(_){}mark(ty[k],(by[m[1]]||0)+shown)}}
}catch(_){}}
setInterval(run,1500);
try{var q=null;new MutationObserver(function(){if(q)return;q=setTimeout(function(){q=null;run()},200)}).observe(document.documentElement,{childList:true,subtree:true})}catch(_){}
})();

;(function(){/* პირადი პარამეტრები (ინტერფეისის არჩევანი, ხმა) ანგარიშზე ინახება და ყველა მოწყობილობაზე ერთნაირია.
   გვერდი არ იტვირთება თავიდან: ცვლილებისას იგზავნება ერთი მოკლე მოთხოვნა, გახსნისას და დაბრუნებისას — ერთი მოკლე წაკითხვა.
   ანგარიშზე შენახული მნიშვნელობა მთავარია; მოწყობილობა ანგარიშს მხოლოდ მაშინ ცვლის, როცა მომხმარებელი თვითონ შეცვლის რამეს. */
var U="/gm-prefs",K=["ghr-theme","gm_sound"],sent=null,ready=false,busy=false,lastPull=0,fails=0,timer=null;
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}
function s(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function snap(){var o={};K.forEach(function(k){var v=g(k);if(typeof v==="string"&&/^[A-Za-z0-9_-]{1,40}$/.test(v))o[k]=v});return o}
function take(p){var cur=snap(),th=false;
K.forEach(function(k){if(typeof p[k]==="string"&&p[k]!==cur[k]){s(k,p[k]);if(k==="ghr-theme")th=true}});
if(th){try{if(typeof curTheme==="function")curTheme()}catch(e){}s("ghr-theme",p["ghr-theme"]);
try{if(typeof curTheme==="function"&&typeof applyTheme==="function")applyTheme(curTheme())}catch(e){}}}
function pull(force){if(busy)return;var n=Date.now();if(!force&&n-lastPull<30000)return;lastPull=n;busy=true;
try{fetch(U,{credentials:"same-origin",cache:"no-store",headers:{"Accept":"application/json"}}).then(function(r){return r.ok?r.json():null}).then(function(d){busy=false;
if(!d||typeof d!=="object")return;if(d.prefs&&typeof d.prefs==="object")take(d.prefs);sent=JSON.stringify(snap());ready=true}).catch(function(){busy=false})}catch(e){busy=false}}
function push(){if(!ready||fails>3)return;var o=snap(),j=JSON.stringify(o);if(j===sent)return;var was=sent;sent=j;
try{fetch(U,{method:"POST",credentials:"same-origin",keepalive:true,headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({prefs:o})}).then(function(r){if(r.ok){fails=0}else{fails++;sent=was}}).catch(function(){fails++;sent=was})}catch(e){fails++;sent=was}}
function soon(){clearTimeout(timer);timer=setTimeout(push,700)}
function back(){if(document.visibilityState==="hidden"){push();return}if(ready&&JSON.stringify(snap())!==sent){push();return}pull(false)}
document.addEventListener("click",soon,true);document.addEventListener("change",soon,true);
document.addEventListener("visibilitychange",back);addEventListener("focus",back);addEventListener("pagehide",push);
pull(true)})();

;(function(){return;/* გამორთულია 2026-12-07: „გამოკითხვის შეფასების“ ბარათი მთავარი გვერდიდან ამოღებულია */
/* ჩემი შეფასება: გამოკითხვის ქულა 100-ში ცალკე ბარათად, პირად მონაცემებთან ერთად (მხოლოდ ჩემი ბარათი) */
var D=null,busy=false,css=false;
function style(){if(css)return;css=true;var s=document.createElement('style');s.textContent='.gm-mr-card{margin-top:12px;padding:16px 18px;border-radius:14px;background:var(--surface,#fff);border:1px solid var(--line,#e6e2f0)}.gm-mr-card h2{margin:0 0 8px;font-size:16px}.gm-mr-score strong{font-size:32px;font-weight:800}.gm-mr-score small{font-size:15px;color:var(--muted,#667085)}.gm-mr-bar{height:10px;border-radius:99px;background:#eceef3;overflow:hidden;margin:8px 0 12px}.gm-mr-bar i{display:block;height:100%;background:var(--accent,#5B3FD9)}.gm-mr-r{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:1px solid var(--line,#eceef3);font-size:14px}.gm-mr-r span{color:var(--muted,#667085)}';document.head.appendChild(s)}
function data(){if(D)return Promise.resolve(D);return fetch('/gm-my-rating',{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():null}).then(function(j){if(j)D=j;return D}).catch(function(){return null})}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function row(l,v){return '<div class="gm-mr-r"><span>'+esc(l)+'</span><b>'+esc(v||'—')+'</b></div>'}
function run(){if(busy)return;var host=document.querySelector('#app .as-personal-entry:not([data-gm-mr])');if(!host)return;busy=true;
data().then(function(d){busy=false;if(!d||host.dataset.gmMr)return;host.dataset.gmMr='1';style();
var p=Math.max(0,Math.min(100,Number(d.percentage)||0));var card=document.createElement('section');card.className='gm-mr-card';
card.innerHTML='<h2>გამოკითხვის შეფასება</h2><div class="gm-mr-score"><strong>'+p+' <small>/ 100</small></strong><div class="gm-mr-bar"><i style="width:'+p+'%"></i></div></div>'+
'<div class="gm-mr-info">'+row('სახელი, გვარი',d.name)+row('საწყობი',d.warehouse)+row('ელ.ფოსტა',d.email)+row('მობილური',d.tel)+row('პირადი ნომერი',d.personal_num)+'</div>';
host.insertAdjacentElement('afterend',card)}).catch(function(){busy=false})}
var q=null;try{new MutationObserver(function(){clearTimeout(q);q=setTimeout(run,200)}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
run()})();

;(function(){return;/* გამორთულია 2026-12-07: ძიება გაერთიანდა — მხოლოდ ქვედა ზოლის „ძიება“ რჩება და ის ეძებს ყველაფერს (იხ. ბოლო ბლოკი). */
/* ტელეფონი: ზედა ზოლში, მენიუსა და ზარს შორის — ძიების ღილაკი. დაჭერით იხსნება ძიების გვერდი და კურსორი საძიებო ველში დგება. */
var css='@media (max-width:999px){'+
'html:root body .main .topbar .tb-mid>.tb-sp{display:none!important}'+
'html:root body .main .topbar>.tb-q{display:block!important;order:2;flex:1 1 0;min-width:40px;width:auto;max-width:none;margin:0!important;height:40px;box-sizing:border-box;padding:0 8px 0 32px!important;border:1px solid #e3def3;border-radius:12px;font-size:16px!important;color:#1f2a44;outline:0;cursor:pointer;'+
'background:#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%236b5fb5\' stroke-width=\'2.2\' stroke-linecap=\'round\'%3E%3Ccircle cx=\'11\' cy=\'11\' r=\'7\'/%3E%3Cpath d=\'m20 20-3.5-3.5\'/%3E%3C/svg%3E") 11px 50%/17px no-repeat}'+
'html:root body .main .topbar>.tb-q::placeholder{color:transparent}'+
'html:root body .main .topbar:has(.tb-back)>.tb-q,html:root body .main .topbar:has(#gm-bk)>.tb-q{display:none!important}'+
'}';
try{var st=document.createElement('style');st.id='gm-tbq';st.textContent=css;document.head.appendChild(st)}catch(e){}
function open(e){var t=e.target;if(!t||!t.classList||!t.classList.contains('tb-q')||window.innerWidth>999)return;
try{if(typeof S!=='object'||!S||typeof window.go!=='function')return;e.preventDefault();t.blur();S.sf={};window.go('search');
var f=function(){var g=document.getElementById('gq');if(g){try{g.focus()}catch(x){}}};f();setTimeout(f,80)}catch(x){}}
document.addEventListener('focusin',open);document.addEventListener('click',open);
})();

;(function(){/* ტელეფონი: თარიღი და საათი მისალმებიდან გადადის „ჩემი სამუშაო დღის“ ბარათში (ღილაკის ზემოთ) — ფილებს მეტი ადგილი რჩება. */
var css='.eh-workday .gm-dt{display:none}@media (max-width:767px){'+
'html:root body .employee-home .eh-workday .wd>.gm-dt{display:flex;order:-1;align-items:baseline;justify-content:space-between;gap:10px;width:100%;box-sizing:border-box;margin:0 0 2px;padding:0 4px;font-size:13.5px;font-weight:600;color:#5b6b63}'+
'html:root body .employee-home .eh-workday .wd>.gm-dt b{font-size:16px;font-weight:800;color:#2f6b4f;font-variant-numeric:tabular-nums}'+
'html:root body .employee-home:has(.eh-workday .gm-dt)>.eh-greeting{display:none!important}'+
'}';
try{var st=document.createElement('style');st.id='gm-dtc';st.textContent=css;document.head.appendChild(st)}catch(e){}
function dt(){try{var g=document.querySelector('.employee-home .eh-greeting'),wd=document.querySelector('.employee-home .eh-workday .wd');if(!g||!wd)return;
var d=g.querySelector('.muted'),c=g.querySelector('.eh-clock'),row=wd.querySelector(':scope>.gm-dt');
if(!row){row=document.createElement('div');row.className='gm-dt';row.innerHTML='<span></span><b></b>';wd.insertBefore(row,wd.firstChild)}
var a=d?d.textContent.trim():'',b=c?c.textContent.trim():'';
if(row.firstChild.textContent!==a)row.firstChild.textContent=a;if(row.lastChild.textContent!==b)row.lastChild.textContent=b}catch(e){}}
setInterval(dt,500);dt();
})();

;(function(){/* ძიების გვერდი: მხოლოდ ერთი საძიებო ველი — ფილტრები (ყველა/ნებისმიერი სიტყვა, ზუსტი ფრაზა, ლათინურით, დეტალური ძიება) დამალულია; ნაგულისხმევი რეჟიმი ყველაფერს ეძებს. */
try{var st=document.createElement('style');st.id='gm-sq1';st.textContent='html:root body .main>.card:has(>#gq)>.row,html:root body .main>.card:has(>#gq) .sf-box{display:none!important}html:root body .main>.card:has(>#gq)>#gq{margin-bottom:0!important}html:root body .main:has(>.card>#gq)>#gm-sx:not(:empty)~.card.empty{display:none!important}';document.head.appendChild(st)}catch(e){}
})();

;(function(){/* ტელეფონი: მთავარი გვერდის ფილების ბლოკი ~17%-ით დაბალია (პატარა ხატულა, შრიფტი და დაშორებები) — ქვედა ბარათი უფრო ზემოთ ამოდის. */
try{var st=document.createElement('style');st.id='gm-tcmp';st.textContent='@media (max-width:767px){html:root body .employee-home>.eh-tiles:not(.gm-t4){gap:12px 4px!important;margin:2px 0 14px!important}html:root body .employee-home>.eh-tiles:not(.gm-t4) .eh-tile{gap:6px!important;padding:3px 0!important;font-size:13.4px!important;line-height:1.25!important;letter-spacing:-.01em}html:root body .employee-home>.eh-tiles:not(.gm-t4) .eh-tile .eh-icon{width:54px!important;height:54px!important;border-radius:19px!important}html:root body .employee-home>.eh-tiles:not(.gm-t4) .eh-tile .eh-icon svg{width:23px!important;height:23px!important}}';document.head.appendChild(st)}catch(e){}
})();

;(function(){/* „შეკვეთის მიღების“ ბარათიდან: ჩატი გამგზავნ საწყობთან — იხსნება ახალი მიმოწერა, მიმღებად ეს საწყობი უკვე არჩეულია. (window.name = gmdo:chatto:<საწყობის სახელი>) */
var w='';try{w=String(window.name||'')}catch(e){}
if(w.indexOf('gmdo:chatto:')!==0)return;
try{window.name=''}catch(e){}
var want='';try{want=decodeURIComponent(w.slice(12))}catch(e){want=w.slice(12)}
function norm(x){return String(x||'').toLowerCase().replace(/\bn\s*\d+\b/g,' ').replace(/[^a-z0-9\u10d0-\u10ff]+/g,' ').replace(/\s+/g,' ').trim()}
var n=0,iv=setInterval(function(){try{
if(typeof go==='function'&&typeof S!=='undefined'&&S.emp&&typeof chatNew==='function'&&typeof chatAllUnits==='function'){clearInterval(iv);
setTimeout(function(){try{go('chat');chatNew();var k=norm(want),my=(typeof chatMyUnits==='function'?chatMyUnits():[]),hit=null;
if(k){chatAllUnits().forEach(function(u){if(hit||my.indexOf(u.id)>=0)return;var nm=norm(chatUnitName(u.id));if(nm&&(nm===k||nm.indexOf(k)>=0||k.indexOf(nm)>=0))hit=u.id})}
if(hit&&S._chNew&&S._chNew.to.indexOf(hit)<0)chatToggleTo(hit)}catch(e){}},350)}
}catch(e){}if(++n>80)clearInterval(iv)},250);
})();

;(function(){/* მთავარი გვერდი: „დღის მიმოხილვა“, „შვებულების ბალანსი“ და „ჩემი რეიტინგი“ ამოღებულია (2026-12-07). დასაბრუნებლად წაშალეთ ეს ბლოკი. */
try{var st=document.createElement('style');st.id='gm-hide2';st.textContent='html:root body .employee-home>section.as-personal-entry,html:root body .employee-home [data-gm-hide="1"]{display:none!important}';(document.head||document.documentElement).appendChild(st)}catch(e){}
function run(){try{var eh=document.querySelector('.employee-home');if(!eh)return;
var hs=eh.querySelectorAll('h1,h2,h3,h4,b,strong,.card-title,div,span');
for(var i=0;i<hs.length;i++){var h=hs[i];if(h.children.length||['შვებულების ბალანსი','დღის მიმოხილვა'].indexOf((h.textContent||'').replace(/\s+/g,' ').trim())<0)continue;
var c=h.closest('.card')||h.parentElement;
while(c&&c.parentElement&&c.parentElement!==eh&&!c.parentElement.classList.contains('eh-existing')&&!c.classList.contains('card'))c=c.parentElement;
if(!c||c===eh||c.classList.contains('eh-existing')||c.classList.contains('eh-workday')||c.classList.contains('eh-tiles'))continue;
if(/სამუშაოს დაწყება|ჩემი სამუშაო დღე/.test(c.textContent||''))continue;
if(c.getAttribute('data-gm-hide')!=='1')c.setAttribute('data-gm-hide','1')}
}catch(e){}}
setInterval(run,600);run();
})();

;(function(){/* ქვედა ზოლი (თანამშრომლის სივრცე): „მთავარის“ გვერდით ზარის ღილაკი — შეტყობინებები; სულ 5 ღილაკი. წაუკითხავების რაოდენობა წითელ ბურთულაში. */
try{var st=document.createElement('style');st.id='gm-bell';st.textContent=
'html:root body .bottombar:has(>button[data-gm-bell])>button{flex:1 1 0!important;min-width:0!important;padding-left:2px!important;padding-right:2px!important;font-size:12.5px!important;white-space:nowrap}'+
'html:root body .bottombar>button[data-gm-bell]{position:relative;flex:1.35 1 0!important;font-size:11.5px!important;letter-spacing:-.02em;overflow-wrap:normal!important;word-break:keep-all!important}'+
'html:root body .bottombar>button[data-gm-bell] .gm-bn{position:absolute;top:4px;left:50%;margin-left:8px;min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:9px;background:#dc2626;color:#fff;font-size:11px;font-weight:800;line-height:18px;text-align:center}'+
'html:root body .bottombar>button[data-gm-bell] .gm-bn:empty{display:none}';
(document.head||document.documentElement).appendChild(st)}catch(e){}
var BELL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>';
function unread(){try{return col.notifications.filter(function(n){if(n.employeeId!==S.emp.id||n.read)return false;try{if(typeof nSpaceOf==='function')return nSpaceOf(n)==='personal'}catch(e){}return true}).length}catch(e){return 0}}
function run(){try{
if(typeof S!=='object'||!S||!S.me||!S.emp)return;
var nav=document.querySelector('.bottombar');if(!nav)return;
var mg=false;try{mg=S.workspace==='admin'&&typeof canManage==='function'&&canManage()}catch(e){}
var b=nav.querySelector(':scope>button[data-gm-bell]');
if(mg){if(b)b.remove();return}
if(!b){var bs=nav.querySelectorAll(':scope>button');if(!bs.length)return;
for(var i=0;i<bs.length;i++){if(/go\('notifications'\)/.test(bs[i].getAttribute('onclick')||''))return}
b=document.createElement('button');b.type='button';b.setAttribute('data-gm-bell','1');b.setAttribute('data-nav-color','inbox');b.setAttribute('onclick',"go('notifications')");
var ic='';try{ic=(typeof ICONS==='object'&&ICONS.notifications)||''}catch(e){}
b.innerHTML='<span class="ico">'+(ic||BELL)+'</span>შეტყობინება<i class="gm-bn"></i>';
nav.insertBefore(b,bs[0].nextSibling)}
if(!b.getAttribute('data-gm-fs')){b.setAttribute('data-gm-fs','1');b.style.setProperty('font-size','11.5px','important');b.style.setProperty('letter-spacing','-.02em','important');b.style.setProperty('white-space','nowrap','important');b.style.setProperty('flex','1.3 1 0','important');b.style.setProperty('min-width','0','important')}
var on=S.view==='notifications';if(b.classList.contains('active')!==on)b.classList.toggle('active',on);
var ac=on?'page':'false';if(b.getAttribute('aria-current')!==ac)b.setAttribute('aria-current',ac);
var n=unread(),t=n>0?(n>99?'99+':String(n)):'',bn=b.querySelector('.gm-bn');if(bn&&bn.textContent!==t)bn.textContent=t;
var al='შეტყობინებები'+(n?' — '+n+' წაუკითხავი':'');if(b.getAttribute('aria-label')!==al)b.setAttribute('aria-label',al);
}catch(e){}}
setInterval(run,500);
try{new MutationObserver(function(){run()}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
run();
})();

;(function(){/* პროფილი: „ჩემი შეფასებები“ — ბმული „ჩემი რეიტინგის“ ქვეშ, „სამუშაო ინფორმაციის“ ზემოთ (გვერდითი მენიუდან გადმოტანილია). ჩანს მხოლოდ მაშინ, როცა ეს ფუნქცია როლს ჩართული აქვს (მოწმდება /hr-menu-თი). */
var ok=null,busy=false;
try{var st=document.createElement('style');st.id='gm-myr-css';st.textContent=
'html:root body .main>#gm-myr{display:flex;align-items:center;gap:14px;margin:12px 0;padding:14px 16px;border-radius:16px;border:1px solid var(--line,#e6e2f0);background:var(--surface,#fff);color:inherit;text-decoration:none;font-size:16.5px;font-weight:700}'+
'html:root body .main>#gm-myr .gm-myr-i{flex:none;width:44px;height:44px;border-radius:13px;display:grid;place-items:center;background:#f1eefb;color:#5b45c9}'+
'html:root body .main>#gm-myr .gm-myr-i svg{width:22px;height:22px}'+
'html:root body .main>#gm-myr .gm-myr-t{flex:1 1 auto;min-width:0}'+
'html:root body .main>#gm-myr .gm-myr-c{flex:none;color:#8a84a0;font-size:22px;line-height:1}';
(document.head||document.documentElement).appendChild(st)}catch(e){}
function chk(){if(ok!==null||busy)return;busy=true;fetch('/hr-menu',{credentials:'same-origin'}).then(function(r){return r.ok?r.text():''}).then(function(t){busy=false;ok=/href="[^"]*\/admin\/my_ratings"/.test(t)}).catch(function(){busy=false})}
function run(){try{
if(typeof S!=='object'||!S||!S.emp)return;var cur=document.getElementById('gm-myr');
if(S.view!=='profile'||S.workspace==='admin'){if(cur)cur.remove();return}
chk();if(!ok){if(cur)cur.remove();return}if(cur)return;
var m=document.querySelector('.main');if(!m)return;var hs=m.querySelectorAll('h1,h2,h3,h4,b,strong,div,span'),card=null;
for(var i=0;i<hs.length;i++){var h=hs[i];if(h.children.length||(h.textContent||'').replace(/\s+/g,' ').trim()!=='სამუშაო ინფორმაცია')continue;card=h;while(card.parentElement&&card.parentElement!==m)card=card.parentElement;break}
if(!card||card.parentElement!==m)return;
var a=document.createElement('a');a.id='gm-myr';a.href='/admin/my_ratings';
a.innerHTML='<span class="gm-myr-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z"/></svg></span><span class="gm-myr-t">ჩემი შეფასებები</span><span class="gm-myr-c">›</span>';
m.insertBefore(a,card)}catch(e){}}
setInterval(run,500);run();
})();

;(function(){/* მთავარი გვერდის ფილებზე და ზედა ჩატის ღილაკზე — შესასრულებელი საქმეების რაოდენობა წითლად.
   • შეკვეთის მიღება / გაგზავნა: იმდენი, რამდენ შეკვეთასაც თავად ეს სია აჩვენებს (იგივე მოთხოვნა, რასაც გვერდი აგზავნის), წუთში ერთხელ.
   • ჩატი: წაუკითხავი მიმოწერების რაოდენობა (ფილაზეც და ზედა ღილაკზეც).
   სხვა ფილებს წესი ჯერ არ აქვს. შეცდომისას არაფერი ჩანს. */
try{var st=document.createElement('style');st.id='gm-cnt';st.textContent=
'html:root body .eh-tile[data-gm-n]{position:relative}'+
'html:root body .eh-tile[data-gm-n] .eh-icon{position:relative;background:#fde8e8!important;color:#dc2626!important;box-shadow:0 0 0 2px #f5b5b5!important}'+
'html:root body .eh-tile[data-gm-n] .eh-icon::after{content:attr(data-n);position:absolute;top:-7px;right:-9px;min-width:22px;height:22px;padding:0 6px;box-sizing:border-box;border-radius:11px;background:#dc2626;color:#fff;font:800 12.5px/22px system-ui,sans-serif;text-align:center;box-shadow:0 0 0 2px #fff}'+
'html:root body .eh-tile[data-gm-n]>span:not(.eh-icon){color:#b91c1c;font-weight:700}'+
'html:root body .eh-tile>.gm-oc{display:block;margin-top:3px;font-size:10.5px;line-height:1.2;font-weight:700;color:#b91c1c;white-space:nowrap;letter-spacing:-.02em}'+
'html:root body .tb-chat[data-gm-n]{position:relative;border-color:#f5b5b5!important;color:#dc2626!important}'+
'html:root body .tb-chat[data-gm-n]::after{content:attr(data-gm-n);position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;padding:0 5px;box-sizing:border-box;border-radius:10px;background:#dc2626;color:#fff;font:800 12px/20px system-ui,sans-serif;text-align:center;box-shadow:0 0 0 2px #fff}';
(document.head||document.documentElement).appendChild(st)}catch(e){}
var C={},T={},busy={},tok=null,tokAt=0;try{C=JSON.parse(sessionStorage.getItem('gm_lstcnt')||'{}')||{}}catch(e){C={}}
var LISTS={'/admin/orders/3/1':1,'/admin/orders/3/2':1};
function token(page){if(tok&&Date.now()-tokAt<6e5)return Promise.resolve(tok);
return fetch(page,{credentials:'same-origin',headers:{Accept:'text/html'}}).then(function(r){if(!r.ok||/\/login/.test(r.url))throw 0;return r.text()}).then(function(t){
var m=/name="csrf-token"\s+content="([^"]+)"/.exec(t)||/_token\s*=\s*'([^']+)'/.exec(t)||/name="_token"\s+value="([^"]+)"/.exec(t);if(!m)throw 0;tok=m[1];tokAt=Date.now();return tok})}
function load(path){if(busy[path]||(T[path]&&Date.now()-T[path]<60000))return;busy[path]=true;T[path]=Date.now();
var parts=path.split('/'),u='/admin/orders/ajax/'+parts[3]+'/'+parts[4];
token(path).then(function(tk){var b=new URLSearchParams();b.append('_token',tk);b.append('draw','1');b.append('start','0');b.append('length','1');
[1,2].forEach(function(x){b.append('order_type[]',x)});[2,3].forEach(function(x){b.append('status[]',x)});[1,2,3].forEach(function(x){b.append('payment_status[]',x)});
/* 2026-12-08: „შეკვეთის გაგზავნის“ სია ნაგულისხმევად მხოლოდ გაუწერავს აჩვენებს („გაწერილი: კი“) — ფილაც იგივეს ითვლის */if(parts[4]==='2')b.append('is_completed','1');
return fetch(u,{method:'POST',credentials:'same-origin',headers:{'X-CSRF-TOKEN':tk,'X-Requested-With':'XMLHttpRequest',Accept:'application/json','Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:b.toString()})})
.then(function(r){if(r.status===419){tok=null}if(!r.ok)throw 0;return r.json()}).then(function(j){var n=+(j&&(j.recordsFiltered!=null?j.recordsFiltered:j.recordsTotal));C[path]=isFinite(n)?n:null;try{sessionStorage.setItem('gm_lstcnt',JSON.stringify(C))}catch(e){}busy[path]=false;paint()})
.catch(function(){busy[path]=false;C[path]=null})}
/* „შეკვეთები“ ფილა: ასაღები (აღების ღილაკიანი) და შესაგროვებელი (აღებული, ჯერ „მზადდება“) — იგივე ფილტრით, რასაც სია იყენებს */
var O=null,oBusy=false,oAt=0;try{O=JSON.parse(sessionStorage.getItem('gm_ordcnt')||'null')}catch(e){}
function loadOrd(){if(oBusy||Date.now()-oAt<60000)return;oBusy=true;oAt=Date.now();
/* 2026-12-08: სერვერი მხოლოდ ორ რიცხვს აბრუნებს (/gm-order-counts) — ადრე აქ 300 შეკვეთის სრული სია იტვირთებოდა წუთში ერთხელ */
fetch('/gm-order-counts',{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}})
.then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){O={t:+j.t||0,c:+j.c||0};try{sessionStorage.setItem('gm_ordcnt',JSON.stringify(O))}catch(e){}oBusy=false;paint()})
.catch(function(){oBusy=false})}
/* „რეიტინგი“ ფილა: განსახილველი განცხადებების რაოდენობა (იგივე, რაც ყოფილ დიდ ბარათზე ეწერა) */
function lbl(b){var s=b.querySelector('span:not(.eh-icon)');return s?s.textContent.trim():''}
function rating(){try{var h=globalThis.staffRatings&&typeof staffRatings.homeTile==='function'?staffRatings.homeTile():'';var m=/<b>(\d+)<\/b>/.exec(h||'');return m?+m[1]:0}catch(e){return 0}}
function cap(b,txt){var e=b.querySelector('.gm-oc');if(!txt){if(e)e.remove();return}if(!e){e=document.createElement('small');e.className='gm-oc';b.appendChild(e)}if(e.textContent!==txt)e.textContent=txt}
function chat(){try{if(typeof chatInboxUnread==='function'){var n=+chatInboxUnread();return isFinite(n)?n:0}}catch(e){}return 0}
function set(el,n,icon){var t=n==='!'?'!':n>0?(n>99?'99+':String(n)):'';if(t){if(el.getAttribute('data-gm-n')!==t)el.setAttribute('data-gm-n',t);if(icon&&icon.getAttribute('data-n')!==t)icon.setAttribute('data-n',t)}else{if(el.hasAttribute('data-gm-n'))el.removeAttribute('data-gm-n');if(icon&&icon.hasAttribute('data-n'))icon.removeAttribute('data-n')}}
/* 2026-12-07: სხვა კატეგორიებიც — სადაც ჩარევაა საჭირო, ფილა წითლდება და რაოდენობა ეწერება (იგივე მონაცემით, რასაც შესაბამისი გვერდი აჩვენებს).
   გამოკითხვა: შესავსები გამოკითხვები და ტესტები · ჩემი ხელფასი: დასადასტურებელი თვე · დოკუმენტები: გასაცნობი დოკუმენტები და წესები ·
   ხელფასები და დადასტურება: თანამშრომლის უარი წინა თვეზე · რეგისტრაციები: განსახილველი · კონტროლი: დღეს აგვიანებს / გაცდენა ·
   სტატუსით წითელი ფილა (დირექტორის წესები: საკითხები, ფილიალების დოკუმენტები, უზუსტობები) — რიცხვი შენიშვნიდან. */
var XK={'v:surveys':'surveys','v:payslip':'payslip','v:docs':'docs','v:m:payroll':'payroll','v:m:registrations':'reg','v:m:board':'board'},HX={},hxAt=0;
function rr(){try{return typeof realRole==='function'?realRole():(isAdmin()?'admin':isMgr()?'manager':'employee')}catch(e){return ''}}
function hrAll(){if(Date.now()-hxAt<20000)return HX;hxAt=Date.now();var r={},me=S.emp&&S.emp.id,role=rr();
try{var sv=0;try{if(typeof svAdm==='function'&&!svAdm())sv=(col.surveys||[]).filter(function(s){return s.status==='active'&&svFor(s,me)&&!svDone(s.id,me)}).length}catch(e){}
  try{if(typeof tAdm==='function'&&!tAdm())sv+=(col.tests||[]).filter(function(x){return x.status==='active'&&tFor(x,me)&&tWinOpen(x)&&tEmpStatus(x,me).k==='todo'}).length}catch(e){}r.surveys=sv}catch(e){}
try{r.payslip=PC.open().filter(function(m){return PC.subject(S.emp,m)&&!PC.get(m,me)&&todayISO()<=PC.deadline(m)}).length}catch(e){}
try{var dn=(col.documents||[]).filter(function(d){return d.requiresAck&&(!d.unitId||d.unitId===S.emp.unitId)&&!documentAck(d,me)}).length;
  try{if(typeof RULES_VER!=='undefined'&&!(col.acks||[]).some(function(a){return a.docId==='app_rules_'+RULES_VER&&a.employeeId===me}))dn++}catch(e){}r.docs=dn}catch(e){}
try{if(role==='admin'){var pm=PC.prev();r.payroll=pm>=PC.START?PC.stat(pm).dis:0}}catch(e){}
try{r.reg=(col[ 'registrations' ]||[]).filter(function(x){return x.status==='pending'}).length}catch(e){}
try{if(role==='admin'||role==='manager'){var act=(col.employees||[]).filter(function(e){return ['active','decret'].indexOf(e.status)>-1});var all=role==='admin'?act:act.filter(function(e){return e.managerId===me});
  r.board=bdRows(all,todayISO()).filter(function(x){return x.g==='late'||x.g==='absent'}).length}}catch(e){}
/* 2026-12-10: კიდევ ორი ფილა — „ჩემი განაცხადები“: ჩემს პასუხს ელოდება (შემოთავაზებული პერიოდი, გაცვლაზე თანხმობა); „გრაფიკის მართვა“: შეუვსებელი ღია ცვლები */
try{r.myapps=(col.applications||[]).filter(function(a){return a.employeeId===me&&a.status==='proposed'}).length+(col.swaps||[]).filter(function(w){return w.status==='awaiting_mate'&&w.toId===me}).length}catch(e){}
try{if(role==='admin'||role==='manager'){var td=todayISO(),us=null;if(role!=='admin'){us={};(col.employees||[]).forEach(function(e){if(e.managerId===me&&e.unitId)us[e.unitId]=1})}r.openshift=(col.openshift||[]).filter(function(o){return o.status==='open'&&o.date>=td&&(!us||us[o.unitId])}).length}}catch(e){}
HX=r;return r}window.__gmHrAll=hrAll;
var LBX={'ჩემი განაცხადები':'myapps','გრაფიკის მართვა':'openshift'};
/* 2026-12-10: „20-ზე დაბალი შეფასებები“ — ბოლო 5 დღეში 20-ზე დაბალი შეფასების მქონე თანამშრომლები (იგივე სია, რასაც გვერდი აჩვენებს);
   „კარიერა და ვაკანსიები“ — ახალი, ჯერ განუხილავი განაცხადები. წუთში ერთხელ, მხოლოდ რიცხვი. */
var RX={},RT={},RB={};try{RX=JSON.parse(sessionStorage.getItem('gm_rxcnt')||'{}')||{}}catch(e){RX={}}
function rxSave(){try{sessionStorage.setItem('gm_rxcnt',JSON.stringify(RX))}catch(e){}}
function rxLow(){var k='low';if(RB[k]||(RT[k]&&Date.now()-RT[k]<60000))return;RB[k]=true;RT[k]=Date.now();
token('/admin/employee_ratings/2').then(function(tk){var b=new URLSearchParams();b.append('_token',tk);b.append('draw','1');b.append('start','0');b.append('length','1');
return fetch('/admin/employee_ratings/employee_ratings_ajax1',{method:'POST',credentials:'same-origin',headers:{'X-CSRF-TOKEN':tk,'X-Requested-With':'XMLHttpRequest',Accept:'application/json','Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:b.toString()})})
.then(function(r){if(r.status===419)tok=null;if(!r.ok)throw 0;return r.json()}).then(function(j){var n=+(j&&(j.recordsFiltered!=null?j.recordsFiltered:j.recordsTotal));RX.low=isFinite(n)?n:0;rxSave();RB[k]=false;paint()})
.catch(function(){RB[k]=false})}
function rxCar(){var k='car';if(RB[k]||(RT[k]&&Date.now()-RT[k]<60000))return;RB[k]=true;RT[k]=Date.now();
fetch('/admin/career/health-original',{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}})
.then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){var n=+(j&&j.counts&&j.counts.new_cands);RX.car=isFinite(n)?n:0;rxSave();RB[k]=false;paint()})
.catch(function(){RB[k]=false})}
function key(b){var k=b.getAttribute('data-k')||'';if(k.indexOf('v:')===0)return k;if(k){try{return new URL(k,location.origin).pathname.replace(/\/$/,'')}catch(e){return k}}
var m=/go\('([^']+)'\)/.exec(b.getAttribute('onclick')||'');return m?'v:'+m[1]:''}
function paint(){try{
if(typeof S!=='object'||!S||!S.emp)return;var cu=chat();
var tc=document.querySelector('.main .topbar .tb-chat');if(tc)set(tc,cu,null);
if(S.view!=='home')return;
[].forEach.call(document.querySelectorAll('.employee-home .eh-tile:not(.gm-my)'),function(b){var k=key(b),ic=b.querySelector('.eh-icon'),n=0;
if(LISTS[k]){load(k);n=C[k]||0}else if(k==='v:workchat'||k==='v:chat'){n=cu}else if(k==='/admin/orders'){loadOrd();if(O){n=(O.t||0)+(O.c||0);cap(b,n?('ასაღები '+(O.t||0)+' · შესაგრ. '+(O.c||0)):'')}}else if(b.classList.contains('gm-need')){var q=b.querySelector('.gm-need-n');n=q?(parseInt(q.textContent,10)||0):0}else if(lbl(b)==='რეიტინგი'){n=rating()}else if(XK[k]){n=+hrAll()[XK[k]]||0}else if(LBX[lbl(b)]){n=+hrAll()[LBX[lbl(b)]]||0}else if(k==='/admin/employee_ratings/2'){rxLow();n=+RX.low||0}else if(k==='/admin/career'){rxCar();n=+RX.car||0}else if(k==='/cash'){try{if(window.__gmCashLoad)window.__gmCashLoad()}catch(e){}n=+window.__gmCashN||0}else if(b.getAttribute('data-gt-promo')==='2'){var pq=/\((\d+)\)/.exec(lbl(b));n=pq?+pq[1]:0}
if(b.__s&&b.__s[0]==='red'){var sq=/\d+/.exec(String(b.__s[1]||'')),sn=sq?+sq[0]:0;if(sn>n)n=sn;if(!n)n='!'}
set(b,n,ic)})}catch(e){}}
window.__gmCnt=paint;setInterval(paint,1500);paint();
})();

;(function(){/* ერთი ძიება: ქვედა ზოლის „ძიება“ (თანამშრომლის სივრცე) ხსნის სრულ ძიებას — HR-ის მონაცემები, ფუნქციები, საიტის გვერდები და საკითხები — ძველი „ფუნქციის ძიების“ ნაცვლად. */
function btn(){var bs=document.querySelectorAll('.bottombar>button');for(var i=0;i<bs.length;i++){if(/go\('selfsearch'\)/.test(bs[i].getAttribute('onclick')||''))return bs[i]}return null}
document.addEventListener('click',function(e){try{
var b=e.target&&e.target.closest?e.target.closest('.bottombar>button'):null;if(!b||!/go\('selfsearch'\)/.test(b.getAttribute('onclick')||''))return;
if(typeof S!=='object'||!S||!S.emp||S.workspace==='admin'||typeof window.go!=='function')return;
e.preventDefault();e.stopPropagation();S.sf={};window.go('search');
var f=function(){var g=document.getElementById('gq');if(g){try{g.focus()}catch(x){}}};f();setTimeout(f,80)}catch(x){}},true);
setInterval(function(){try{if(typeof S!=='object'||!S||!S.emp)return;var b=btn();if(!b)return;var on=S.view==='search'||S.view==='selfsearch';
if(b.classList.contains('active')!==on)b.classList.toggle('active',on);var ac=on?'page':'false';if(b.getAttribute('aria-current')!==ac)b.setAttribute('aria-current',ac)}catch(e){}},500);
})();

;(function(){/* ზედა ზოლის დალაგება ტელეფონზე 2026-12-07 */try{if(document.getElementById('gm-tbx'))return;var s=document.createElement('style');s.id='gm-tbx';s.textContent="@media(max-width:767px){html body .shell .main>.topbar{gap:0!important;padding:8px 14px 10px!important;align-items:center!important}html body .shell .main>.topbar .tb-mid>.tb-home,html body .shell .main>.topbar .tb-mid>.tb-menu,html body .shell .main>.topbar .tb-mid>.tb-call,html body .shell .main>.topbar .tb-mid>.tb-wa,html body .shell .main>.topbar .tb-mid>.tb-chat,html body .shell .main>.topbar .tb-mid>.tb-sos{height:42px!important;min-height:42px!important;max-height:42px!important;box-sizing:border-box!important;margin:0!important;box-shadow:none!important;flex:0 0 auto!important}html body .shell .main>.topbar .tb-mid>.tb-home{width:42px!important;border-radius:13px!important;overflow:hidden!important;padding:0!important;background-image:linear-gradient(#fff,#fff)!important;border:.8px solid #eae2ec!important}html body .shell .main>.topbar .tb-mid>.tb-home img{width:100%!important;height:100%!important;object-fit:contain!important;display:block}html body .shell .main>.topbar .tb-mid>.tb-menu{width:42px!important;border-radius:13px!important;margin-left:8px!important;background-image:linear-gradient(#fff,#fff)!important;border:.8px solid #eae2ec!important}html body .shell .main>.topbar .tb-mid>.tb-sp{flex:1 1 auto!important;min-width:8px!important}html body .shell .main>.topbar .tb-mid>.tb-call,html body .shell .main>.topbar .tb-mid>.tb-wa,html body .shell .main>.topbar .tb-mid>.tb-chat{width:44px!important;opacity:1!important;background-image:linear-gradient(#fff,#fff)!important;border:.8px solid #eae2ec!important;border-radius:0!important;position:relative!important}html body .shell .main>.topbar .tb-mid>.tb-call{border-radius:13px 0 0 13px!important;border-right-width:0!important}html body .shell .main>.topbar .tb-mid>.tb-wa{border-right-width:0!important;border-left-width:0!important}html body .shell .main>.topbar .tb-mid>.tb-chat{border-radius:0 13px 13px 0!important;border-left-width:0!important}html body .shell .main>.topbar .tb-mid>.tb-wa:before,html body .shell .main>.topbar .tb-mid>.tb-chat:before{content:\"\";position:absolute;left:0;top:11px;bottom:11px;width:1px;background:#eae2ec}html body .shell .main>.topbar .tb-mid>.tb-off>svg{opacity:.5}html body .shell .main>.topbar .tb-mid>.tb-sos{margin-left:8px!important;border-radius:13px!important;min-width:58px!important;padding:0 14px!important;box-shadow:0 3px 8px rgba(214,69,69,.22)!important}}";document.head.appendChild(s);}catch(e){}})();

;(function(){/* შეტყობინებების კატეგორიის გახსნა — სრული სია 2026-12-07 */
try{
var ORD=['req','swap','shift','attend','pay','terms','sys'];
var NM={req:'განცხადები',swap:'ცვლები',shift:'გრაფიკი',attend:'დასწრება',pay:'ხელფასი',terms:'პირობის ცვლილება',sys:'სისტემური'};
var MON=['იან','თებ','მარ','აპრ','მაი','ივნ','ივლ','აგვ','სექ','ოქტ','ნოე','დეკ'];
function cat(n){try{if(n.swapId)return 'swap';if(n.appId){var a=byId('applications',n.appId);if(a)return a.type==='swap'?'swap':'req';}return typeof notifCat==='function'?notifCat(n):'sys';}catch(e){return 'sys';}}
function h(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function when(at){try{var d=new Date(at);if(isNaN(d))return '';var p=function(x){return (x<10?'0':'')+x;};return d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear()+', '+p(d.getHours())+':'+p(d.getMinutes());}catch(e){return '';}}
if(!document.getElementById('gm-ncs')){var st=document.createElement('style');st.id='gm-ncs';st.textContent=
'#gm-nc{position:fixed;inset:0;z-index:99990;background:#fbf7f2;display:flex;flex-direction:column;font-family:inherit}'
+'#gm-nc .nc-hd{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #eae2ec;background:#fff;padding-top:calc(12px + env(safe-area-inset-top,0px))}'
+'#gm-nc .nc-bk{height:40px;padding:0 14px;border-radius:13px;border:0;background:#ede9fe;color:#6d5bd0;font-weight:700;font-size:14px;font-family:inherit}'
+'#gm-nc .nc-tt{font-size:17px;font-weight:800;color:#2e2a3a;flex:1;min-width:0}'
+'#gm-nc .nc-ct{font-size:12.5px;color:#8a8496}'
+'#gm-nc .nc-ls{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:12px 14px calc(24px + env(safe-area-inset-bottom,0px))}'
+'#gm-nc .nc-it{background:#fff;border:1px solid #eae2ec;border-radius:16px;padding:12px 14px;margin-bottom:10px}'
+'#gm-nc .nc-it.un{border-color:#b9acec;box-shadow:0 0 0 2px rgba(124,107,196,.12)}'
+'#gm-nc .nc-tx{font-size:14.5px;line-height:1.45;color:#2e2a3a;white-space:pre-wrap;word-break:break-word}'
+'#gm-nc .nc-ft{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px}'
+'#gm-nc .nc-tm{font-size:12px;color:#8a8496}'
+'#gm-nc .nc-new{font-size:11px;font-weight:700;color:#fff;background:#7c6bc4;border-radius:8px;padding:2px 7px;margin-right:6px}'
+'#gm-nc .nc-go{border:0;background:#7c6bc4;color:#fff;font-weight:700;font-size:13px;border-radius:11px;padding:8px 14px;font-family:inherit}'
+'#gm-nc .nc-em{text-align:center;color:#8a8496;padding:48px 12px;font-size:14px}'
+'@media(min-width:768px){#gm-nc{left:auto;width:460px;box-shadow:-8px 0 30px rgba(0,0,0,.12)}}';
document.head.appendChild(st);}
function close(){var e=document.getElementById('gm-nc');if(e)e.remove();}
window.gmNcClose=function(){close();try{render();}catch(e){}};
window.gmNcAct=function(id){try{var n=col.notifications.filter(function(x){return x.id===id;})[0];if(!n)return;close();
 if(n.appId&&typeof appModal==='function')appModal(n.appId);
 else if(n.swapId&&typeof viewSwap==='function')viewSwap(n.swapId);
 else if(n.chatC||n.convId||n.chatId){if(typeof tbChatGo==='function')tbChatGo();else go('chat');}
 else render();}catch(e){}};
function open(c){
 var ns=[];try{ns=col.notifications.filter(function(n){return n.employeeId===S.emp.id&&!n.dl&&nSpaceOf(n)==='personal'&&cat(n)===c;}).sort(function(a,b){return String(b.at).localeCompare(String(a.at));});}catch(e){}
 var unread={};ns.forEach(function(n){if(!n.read)unread[n.id]=1;});
 var body=ns.length?ns.map(function(n){var act=(n.appId||n.swapId)?'ნახვა':((n.chatC||n.convId||n.chatId)?'ჩატის გახსნა':'');
  return '<div class="nc-it'+(unread[n.id]?' un':'')+'"><div class="nc-tx">'+h(n.text||'')+'</div><div class="nc-ft"><span class="nc-tm">'+(unread[n.id]?'<span class="nc-new">ახალი</span>':'')+h(when(n.at))+'</span>'+(act?'<button class="nc-go" onclick="gmNcAct(\''+h(n.id)+'\')">'+act+'</button>':'')+'</div></div>';}).join(''):'<div class="nc-em">ამ კატეგორიაში შეტყობინება არ არის</div>';
 close();var d=document.createElement('div');d.id='gm-nc';
 d.innerHTML='<div class="nc-hd"><button class="nc-bk" onclick="gmNcClose()">‹ უკან</button><div class="nc-tt">'+h(NM[c]||'შეტყობინებები')+'</div><span class="nc-ct">'+ns.length+'</span></div><div class="nc-ls">'+body+'</div>';
 document.body.appendChild(d);
 (async function(){for(var i=0;i<ns.length;i++){var n=ns[i];if(!n.read){try{await dbSet('notifications',n.id,Object.assign({},n,{read:true}));}catch(e){}}}})();
}
window.gmNcOpen=open;
function hook(){if(typeof window.ngCatOpen==='function'&&!window.ngCatOpen.__gm){var f=function(c){open(c);};f.__gm=1;window.ngCatOpen=f;}}
hook();setInterval(function(){hook();try{if(document.getElementById('gm-nc')&&window.S&&S.view!=='notifications')close();}catch(e){}},700);
document.addEventListener('click',function(e){var r=e.target&&e.target.closest&&e.target.closest('.nlx-row.nlx-row-empty');if(!r)return;var all=[].slice.call(r.parentNode.querySelectorAll('.nlx-row'));var c=ORD[all.indexOf(r)];if(c)open(c);},false);
}catch(e){}
})();

;(function(){/* 6-ზე მეტი ფილა — დანარჩენი გვერდის ბოლოში (ტელეფონი) 2026-12-07 */
try{
var MAX=window.__gmOvMax||6;
if(!document.getElementById('gm-ovs')){var st=document.createElement('style');st.id='gm-ovs';st.textContent='.employee-home .eh-tiles>[data-gm-ov="1"]{display:none!important}.eh-tiles.gm-ovf{margin:14px auto 6px!important}';document.head.appendChild(st);}
function run(){
 var home=document.querySelector('.employee-home');if(!home)return;
 var box=home.querySelector('.eh-tiles:not(.gm-ovf)');if(!box)return;
 var ov=document.querySelector('.eh-tiles.gm-ovf');
 var ph=true;
 var vis=[].filter.call(box.children,function(t){if(!t.classList||!t.classList.contains('eh-tile'))return false;if(t.getAttribute('data-gm-ov')==='1')return true;return t.offsetHeight>0;});
 var extra=ph?vis.slice(MAX):[];
 vis.forEach(function(t,i){var want=ph&&i>=MAX;if(want){if(t.getAttribute('data-gm-ov')!=='1')t.setAttribute('data-gm-ov','1');}else if(t.hasAttribute('data-gm-ov'))t.removeAttribute('data-gm-ov');});
 if(!extra.length){if(ov)ov.remove();return;}
 var sig=extra.map(function(t){return t.outerHTML;}).join('|');
 var host=home;/* 2026-12-07: დანარჩენი ფილებიც ფილების ბლოკშია — მართვის სივრცეში დღის მიმოხილვა ყველაფრის ბოლოშია */
 if(ov&&ov.__sig===sig&&ov.parentNode===host&&!ov.nextElementSibling)return;
 if(!ov){ov=document.createElement('nav');ov.className='eh-tiles gm-ovf';ov.setAttribute('aria-label','სხვა ღილაკები');}
 ov.__sig=sig;ov.innerHTML='';
 extra.forEach(function(t){var c=t.cloneNode(true);c.removeAttribute('data-gm-ov');c.removeAttribute('onclick');c.removeAttribute('id');c.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();t.click();});ov.appendChild(c);});
 host.appendChild(ov);
}
window.__gmOv=run;setInterval(function(){try{run();}catch(e){}},600);
}catch(e){}
})();

;(function(){/* ზედა ზოლი ადმინის გვერდებზეც ერთნაირად (ტელეფონი) 2026-12-07 */try{if(document.getElementById('gm-tbx2'))return;var s=document.createElement('style');s.id='gm-tbx2';s.textContent='@media(max-width:767px){html body .shell .main>.topbar .tb-mid{gap:0!important}html body .shell .main>.topbar #gm-bk{margin:0!important}html body .shell .main>.topbar:has(#gm-bk) .tb-mid>.tb-home{display:none!important}}';document.head.appendChild(s);}catch(e){}})();
;(function(){/* ფილები ყველა როლსა და ინტერფეისზე ერთნაირად 2026-12-07 (გვერდის ბოლოში გადატანილი ფილებიც): ხატულა ზემოთ, წარწერა ქვემოთ, ბარათების, ზოლებისა და ჯგუფების გარეშე; რაოდენობა — წითელი ნიშნით ხატულაზე. ტელეფონზე 3 სვეტი, კომპიუტერზე 6. დასაბრუნებლად წაშალეთ ეს ბლოკი. */
try{if(!document.getElementById('gm-unify')){var st=document.createElement('style');st.id='gm-unify';st.textContent="#app .main .mgh>.rating-home{display:none!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf){display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:12px 4px!important;margin:2px 0 14px!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;max-width:none!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .gm-gh{display:none!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile{order:0!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;gap:6px!important;grid-template-columns:none!important;position:relative!important;min-width:0!important;min-height:0!important;width:auto!important;height:auto!important;margin:0!important;padding:3px 0!important;border:0!important;border-radius:14px!important;background:transparent!important;box-shadow:none!important;outline-offset:2px;transform:none!important;color:var(--fg,#1f1b2d)!important;font:inherit!important;font-size:13.4px!important;font-weight:400!important;line-height:1.25!important;letter-spacing:-.01em!important;text-align:center!important;cursor:pointer}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile::before,#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile::after{content:none!important;display:none!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile:hover{background:transparent!important;box-shadow:none!important;transform:none!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile .eh-icon{display:grid!important;place-items:center!important;position:relative!important;flex:0 0 auto!important;width:54px!important;height:54px!important;margin:0!important;padding:0!important;border:0!important;border-radius:19px!important;background:var(--accent-soft,#eeebf7)!important;color:var(--accent,#7868ad)!important;box-shadow:none!important;transform:none!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile .eh-icon::before{content:none!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile .eh-icon svg{width:23px!important;height:23px!important;color:currentColor!important;stroke:currentColor!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile>span:not(.eh-icon):not(.gm-need-n){display:block!important;margin:0!important;padding:0!important;border:0!important;background:none!important;color:inherit!important;font-size:inherit!important;font-weight:inherit!important;line-height:inherit!important;text-align:center!important;white-space:normal!important;overflow-wrap:break-word!important;min-width:0!important;max-width:100%!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile>span:not(.eh-icon)::before,#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile>span:not(.eh-icon)::after{content:none!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile .gm-need-n{display:none!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile>.gm-pn,#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile>.gm-oc{display:block!important;position:static!important;margin:0!important;padding:0!important;background:none!important;border:0!important;font-size:10.5px!important;line-height:1.2!important;font-weight:700!important;white-space:nowrap!important;max-width:100%!important;overflow:hidden!important;text-overflow:ellipsis!important;color:var(--muted,#6b6880)!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile>.gm-oc{color:#b91c1c!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile[data-st=\"red\"] .eh-icon{background:#fde8e8!important;color:#dc2626!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile[data-st=\"red\"]>.gm-pn{color:#b91c1c!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile:not([data-st=\"red\"])>.gm-pn{display:none!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile[data-gm-n] .eh-icon{background:#fde8e8!important;color:#dc2626!important;box-shadow:0 0 0 2px #f5b5b5!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile[data-gm-n] .eh-icon::after{content:attr(data-n)!important;display:block!important;position:absolute!important;top:-7px!important;right:-9px!important;left:auto!important;bottom:auto!important;min-width:22px!important;height:22px!important;padding:0 6px!important;box-sizing:border-box!important;border-radius:11px!important;background:#dc2626!important;color:#fff!important;font:800 12.5px/22px system-ui,sans-serif!important;text-align:center!important;box-shadow:0 0 0 2px #fff!important;transform:none!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile[data-gm-n]>span:not(.eh-icon):not(.gm-need-n){color:#b91c1c!important;font-weight:700!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile:focus-visible{outline:3px solid var(--accent,#7868ad)!important}@media(min-width:768px){#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf){grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:18px 10px!important;margin:10px 0 20px!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile{gap:8px!important;padding:5px 3px!important;font-size:13px!important;line-height:1.4!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile .eh-icon{width:68px!important;height:68px!important;border-radius:23px!important}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf) .eh-tile .eh-icon svg{width:26px!important;height:26px!important}}#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf)>.eh-tile:not(.gm-pin),#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf)>.eh-tile[data-gm-ov=\"1\"],#app#app :is(.employee-home .eh-tiles,.eh-tiles.gm-ovf).gm-empty{display:none!important}";(document.head||document.documentElement).appendChild(st)}}catch(e){}
})();
;(function(){/* წითელი (მოსაგვარებელი) ფილები ყოველთვის სიის თავში 2026-12-07: ჯერ რაოდენობიანი, „დასამტკიცებელი“ და პრობლემის სტატუსის ფილები, შემდეგ ყვითელი, შემდეგ დანარჩენი — ჯგუფების ძველი რიგით. დასაბრუნებლად წაშალეთ ეს ბლოკი. */
try{
function pr(b){if(b.hasAttribute('data-gm-n')||b.classList.contains('gm-need')||b.getAttribute('data-st')==='red')return 0;if(b.getAttribute('data-st')==='yellow')return 1;return 2}
function sort(){try{var box=document.querySelector('.employee-home .eh-tiles:not(.gm-ovf)');if(!box)return;
var pins=[].filter.call(box.children,function(b){return b.classList&&b.classList.contains('gm-pin')});if(pins.length<2)return;
pins.forEach(function(b,i){if(b.__gi==null)b.__gi=i});
var od=function(x){var o=parseInt(x.style.order,10);return isFinite(o)?o:1e6};/* ჯგუფების რიგი (თუ არის) — იგივე, რაც აქამდე ჩანდა */
var want=pins.slice().sort(function(a,b){return pr(a)-pr(b)||od(a)-od(b)||a.__gi-b.__gi});
for(var i=0;i<want.length;i++){if(want[i]!==pins[i]){want.forEach(function(b){box.appendChild(b)});break}}
}catch(e){}}
function all(){try{if(window.__gmCnt)window.__gmCnt()}catch(e){}sort();try{if(window.__gmOv)window.__gmOv()}catch(e){}}
/* ფილის დამატება / რაოდენობის ან სტატუსის შეცვლა — დალაგება და ბოლოში გადატანა იმავე წამს, ეკრანის დახატვამდე (აღარ „ხტება“) */
var mo=null,cur=null,inRun=false;function watch(){try{var box=document.querySelector('.employee-home .eh-tiles:not(.gm-ovf)');if(box===cur)return;if(mo)mo.disconnect();cur=box;if(!box)return;
mo=new MutationObserver(function(){if(inRun)return;inRun=true;try{all()}finally{inRun=false}});mo.observe(box,{childList:true,subtree:true,attributes:true,attributeFilter:['data-gm-n','data-st','class']});all()}catch(e){}}
setInterval(function(){watch();sort()},500);watch();sort();
}catch(e){}
})();
;(function(){/* მართვის მთავარი 2026-12-07: „დღეს — თანამშრომლების“ მიმოხილვა მთავარზე აღარ ჩანს (მხოლოდ ფილებია).
   „კონტროლში“ დაემატა ის, რაც იქ არ იყო: „ახლა სისტემაში“ (პანელში ახლა / შესულია — დირექტორს) და „თანამშრომლის გამოძახება“. დასაბრუნებლად წაშალეთ ეს ბლოკი. */
try{
if(!document.getElementById('gm-dash2')){var st=document.createElement('style');st.id='gm-dash2';st.textContent='#app .mgh-foot .mgh-lvp{background:#EAF3DE!important;color:#27500A!important;border:2px solid #3B6D11!important;font-weight:700;margin-bottom:6px}#app .main>.mgh[data-day]{display:none!important}#app .mgh.mgh-board>.mgh-h.gm-bh{display:none}#app .mgh.mgh-board>.mgh-h.gm-bh:has(+ .gt-onl){display:flex}';(document.head||document.documentElement).appendChild(st)}
function run(){try{if(typeof S!=='object'||!S||S.view!=='board')return;var b=document.querySelector('.main .mgh.mgh-board');if(!b)return;
if(!b.querySelector(':scope>.mgh-h')){var h=document.createElement('div');h.className='mgh-h gm-bh';h.innerHTML='<span>ახლა სისტემაში</span>';b.insertBefore(h,b.firstChild)}
var f=b.querySelector(':scope>.mgh-foot');if(f&&!f.querySelector('.mgh-call')&&typeof callInModal==='function'){var c=document.createElement('button');c.type='button';c.className='mgh-call';c.innerHTML='<span>📣</span> თანამშრომლის გამოძახება';c.addEventListener('click',function(){try{callInModal()}catch(e){}});f.appendChild(c)}
/* 2026-12-17: „შვებულების გეგმა“ კონტროლიდანაც (რეპორტებშიც რჩება) */
if(f&&!f.querySelector('.mgh-lvp')){var v=document.createElement('button');v.type='button';v.className='mgh-call mgh-lvp';v.innerHTML='<span>🏖️</span> შვებულების გეგმა';v.addEventListener('click',function(){try{S.tab=S.tab||{};S.tab.rep='lvplan';go('reports')}catch(e){}});f.appendChild(v)}
}catch(e){}}
setInterval(run,500);run();
}catch(e){}
})();
;(function(){/* სწრაფი ასახვა — დასასრული */
try{if(window.__gmSI){window.setInterval=window.__gmSI;}
var st=document.createElement('style');st.id='gm-fastcss';st.textContent='@media(max-width:767px){.employee-home>.eh-greeting{display:none!important}}';document.head.appendChild(st);
var busy=false;
function flush(){if(busy)return;busy=true;try{var a=window.__gmFns||[];for(var i=0;i<a.length;i++){try{a[i]();}catch(e){}}}catch(e){}busy=false;}
window.__gmFlush=flush;
function wrap(name){var o=window[name];if(typeof o!=='function'||o.__gmW)return;var w=function(){var r=o.apply(this,arguments);if(!busy){try{flush();}catch(e){}}return r;};w.__gmW=1;try{window[name]=w;}catch(e){}}
wrap('render');
window.__gmSI.call(window,function(){wrap('render');},1500);
flush();
}catch(e){}
})();

;(function(){/* შეკვეთის ბარათიდან (/admin/orders/3/2 → „მიმდინარე საკითხები“): კონკრეტული საკითხის გახსნა. window.name = gmdo:issue:<id> (2026-12-08) */
var w='';try{w=String(window.name||'')}catch(e){}
var m=/^gmdo:issue:(\d+)$/.exec(w);if(!m)return;
try{window.name=''}catch(e){}
var n=0,iv=setInterval(function(){try{if(typeof go==='function'&&typeof S!=='undefined'&&S.emp){clearInterval(iv);
setTimeout(function(){try{go('workchat');setTimeout(function(){try{GWC.issue('issue=t'+m[1])}catch(x){}},500)}catch(x){}},300)}}catch(e){}if(++n>80)clearInterval(iv)},250);
})();

;(function(){/* კალენდარი („გრაფიკი“), 2026-12-08: დღეზე დაჭერით იხსნება იმ დღის ყველა ინფორმაცია — რას ნიშნავს ნიშანი, დაგეგმილი ცვლა,
   რომელ საათზე მოხვედი და წახვედი, შესვენება, ნამუშევარი დრო, დაგვიანება, შვებულება ან განცხადება, კოლეგების გაცდენები და ნიშნების განმარტება.
   მხოლოდ კითხულობს უკვე ჩატვირთულ მონაცემებს (col), არაფერს ცვლის. */
try{
var st=document.createElement('style');st.id='gm-day-css';st.textContent=
'.cal .cal-cell.wk-d{cursor:pointer;-webkit-tap-highlight-color:rgba(109,79,209,.12)}'+
'.cal .cal-cell.wk-d:active{transform:scale(.97)}'+
'.gm-day{color:var(--text,#14121f)}.gm-day h2{margin:0 0 2px;font-size:20px;line-height:1.25}'+
'.gm-day .gd-sub{margin:0 0 14px;font-size:13.5px;color:var(--muted,#6b6480)}'+
'.gm-day .gd-k{display:flex;align-items:center;gap:12px;padding:12px;border-radius:14px;background:var(--surface2,#f4f1fb);margin-bottom:12px}'+
'.gm-day .gd-k .sch-ic{flex:none;width:40px!important;height:40px!important;border-radius:12px;display:inline-grid;place-items:center}'+
'.gm-day .gd-k .sch-ic svg{width:24px!important;height:24px!important}'+
'.gm-day .gd-k b{display:block;font-size:16px}.gm-day .gd-k span{display:block;margin-top:2px;font-size:13.5px;color:var(--muted,#6b6480)}'+
'.gm-day h3{margin:16px 0 8px;font-size:14px;text-transform:none;color:var(--muted,#6b6480);font-weight:700}'+
'.gm-day .gd-r{display:flex;justify-content:space-between;gap:10px;padding:9px 2px;border-bottom:1px solid var(--line,#ebe6f7);font-size:15px}'+
'.gm-day .gd-r em{font-style:normal;font-weight:700;text-align:right}'+
'.gm-day .gd-r.w em{color:#b3261e}.gm-day .gd-r.g em{color:#1b6e2d}'+
'.gm-day .gd-n{margin:6px 2px 0;font-size:12.5px;color:var(--muted,#6b6480)}'+
'.gm-day .gd-e{padding:8px 2px;font-size:14.5px;color:var(--muted,#6b6480)}'+
'.gm-day .gd-c{display:flex;align-items:center;gap:8px;width:100%;padding:8px 2px;border:0;border-bottom:1px solid var(--line,#ebe6f7);background:none;color:inherit;font:inherit;font-size:14.5px;text-align:left;cursor:pointer}'+
'.gm-day .gd-c .sch-ic{flex:none}'+
'.gm-day .gd-l{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;margin-top:4px}'+
'.gm-day .gd-l div{display:flex;align-items:center;gap:8px;font-size:13px}'+
'.gm-day .gd-l .sch-ic{flex:none;width:26px!important;height:26px!important;border-radius:8px;display:inline-grid;place-items:center}.gm-day .gd-l .sch-ic svg{width:16px!important;height:16px!important}'+
'.gm-day .gd-l i{flex:none;width:26px;text-align:center;font-style:normal;color:#C98A12}'+
'.gm-day>.btn{margin-top:16px;width:100%}';
(document.head||document.documentElement).appendChild(st);
function has(){try{return typeof S==='object'&&S&&S.emp&&typeof col==='object'&&col&&typeof dayInfo==='function'&&typeof openModal==='function'}catch(e){return false}}
function e(x){try{if(typeof esc==='function')return esc(x)}catch(y){}return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var TB=null;try{TB=new Intl.DateTimeFormat('ka-GE',{timeZone:'Asia/Tbilisi',hour:'2-digit',minute:'2-digit',hour12:false})}catch(x){}
function tm(v){if(!v)return '';try{var d=new Date(typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(v)?v+'+04:00':v);return isFinite(+d)?(TB?TB.format(d):d.toISOString().slice(11,16)):''}catch(x){return ''}}
function dur(min){min=Math.round(min);var h=Math.floor(min/60),m=min%60;return (h?h+' სთ':'')+(h&&m?' ':'')+(m||!h?m+' წთ':'')}
function MN(i){try{return MONTHS[i]}catch(x){return ['იანვარი','თებერვალი','მარტი','აპრილი','მაისი','ივნისი','ივლისი','აგვისტო','სექტემბერი','ოქტომბერი','ნოემბერი','დეკემბერი'][i]}}
function DW(ds){return ['კვირა','ორშაბათი','სამშაბათი','ოთხშაბათი','ხუთშაბათი','პარასკევი','შაბათი'][new Date(ds+'T00:00:00').getDay()]||''}
function dt(ds){return +ds.slice(8)+' '+MN(+ds.slice(5,7)-1)}
function ic(k){try{return schIc(k,'sm')}catch(x){return ''}}
function tl(t){try{return (APP_TYPES[t]&&APP_TYPES[t].l)||t}catch(x){return t}}
function today(){try{return todayISO()}catch(x){return new Date(Date.now()+4*36e5).toISOString().slice(0,10)}}
function row(lbl,val,cls){return '<div class="gd-r'+(cls?' '+cls:'')+'"><span>'+e(lbl)+'</span><em>'+e(val)+'</em></div>'}
function show(ds){var me=S.emp,di=dayInfo(me.id,ds)||{},td=today(),h='';
var hol=false;try{hol=typeof isHoliday==='function'&&isHoliday(ds)}catch(x){}
h+='<div class="gm-day"><h2>'+e(DW(ds)+', '+dt(ds)+' '+ds.slice(0,4))+'</h2><p class="gd-sub">'+(ds===td?'დღეს':ds>td?'მომავალი დღე':'წარსული დღე')+(hol?' · ★ უქმე დღე':'')+'</p>';
/* რას ნიშნავს */
var what,sub='';
if(di.lv){what=tl(di.lv.type);sub=(di.lv.status==='pending'?'მოლოდინშია — ჯერ არ დამტკიცებულა':'დამტკიცებულია')+' · '+dt(di.lv.from)+(di.lv.to&&di.lv.to!==di.lv.from?' – '+dt(di.lv.to):'')}
else if(di.s){var k=['','ცვლა'];try{k=shiftKind(di.s)}catch(x){}what=k[1]||'ცვლა';sub='დაგეგმილი: '+di.s.start+'–'+di.s.end+(di.s.breakMin?' · შესვენება '+di.s.breakMin+' წთ':'')+(di.s.name?' · '+di.s.name:'')}
else{what='ისვენებ';sub='ამ დღეს ცვლა არ გაქვს დაგეგმილი'}
h+='<div class="gd-k">'+ic(di.key||'off')+'<div><b>'+e(what)+'</b><span>'+e(sub)+'</span></div></div>';
/* მოსვლა და წასვლა */
var att=(col.attendance||[]).filter(function(a){return a.employeeId===me.id&&a.date===ds&&a.in}).sort(function(a,b){return Date.parse(a.in)-Date.parse(b.in)});
h+='<h3>მოსვლა და წასვლა</h3>';
if(!att.length)h+='<div class="gd-e">'+(ds>td?'ეს დღე ჯერ არ დამდგარა.':di.s&&!di.lv?'მოსვლა არ დაფიქსირებულა.':'დასწრების ჩანაწერი არ არის.')+'</div>';
att.forEach(function(a,i){var x=false;try{x=typeof isExtra==='function'&&isExtra(a)}catch(y){}
if(att.length>1||x)h+='<div class="gd-n">'+(x?'დამატებითი სამუშაო':'ჩანაწერი '+(i+1))+'</div>';
h+=row('მოხვედი',tm(a.in));
h+=row('წახვედი',a.out?tm(a.out):(ds===td?'ჯერ სამსახურში ხარ':'წასვლა არ დაფიქსირებულა'),a.out?'':'w');
(a.breaks||[]).forEach(function(b){if(b&&b.from)h+=row('შესვენება',tm(b.from)+' – '+(b.to?tm(b.to):'…'))});
try{var mins=HRWorktime.hours(HRWorktime.recorded(a,a.out?undefined:Date.now()),-Infinity,Infinity)*60;if(mins>0)h+=row('ნამუშევარი',dur(mins),'g')}catch(y){}
try{if(!x&&di.s&&typeof lateMin==='function'){var l=lateMin(a);if(l>0)h+=row('დაგვიანება',dur(l),'w')}}catch(y){}
if(a.auto||a.autoOut)h+='<div class="gd-n">წასვლა ავტომატურად დაფიქსირდა.</div>';
if(a.note)h+='<div class="gd-n">'+e(a.note)+'</div>'});
/* ჩემი განცხადებები ამ დღეს */
var mine=(col.applications||[]).filter(function(a){return a.employeeId===me.id&&a!==di.lv&&(a.status==='approved'||a.status==='pending')&&a.from<=ds&&(a.to||a.from)>=ds});
if(mine.length){h+='<h3>ჩემი განცხადებები</h3>';mine.forEach(function(a){h+='<button type="button" class="gd-c" data-app="'+e(a.id)+'">'+ic(a.status==='pending'?'pend':a.type)+'<span>'+e(tl(a.type)+(a.hours?' · '+a.hours+' სთ':'')+(a.status==='pending'?' · მოლოდინში':''))+'</span></button>'})}
/* კოლეგები — იგივე წესით, რასაც კალენდარი აჩვენებს */
try{var scope=isAdmin()?activeEmps():isMgr()?myTeam():activeEmps().filter(function(x){return x.unitId===me.unitId});var u=S.calUnit||'',tf=S.calType||'',ids={};
scope.forEach(function(x){if(x.id!==me.id&&(!u||x.unitId===u))ids[x.id]=1});
var ev=(col.applications||[]).filter(function(a){return a.status==='approved'&&APP_TYPES[a.type]&&!APP_TYPES[a.type].hours&&ids[a.employeeId]&&(!tf||a.type===tf)&&a.from<=ds&&(a.to||a.from)>=ds});
h+='<h3>კოლეგები ამ დღეს</h3>';
if(!ev.length)h+='<div class="gd-e">გაცდენა არავის აქვს.</div>';
ev.forEach(function(a){h+='<button type="button" class="gd-c" data-app="'+e(a.id)+'">'+ic(a.type)+'<span>'+e(empName(empOf(a.employeeId))+' — '+tl(a.type))+'</span></button>'})}catch(x){}
/* ნიშნების მნიშვნელობა */
var L=[['sun','დილის ცვლა'],['moon','საღამოს ცვლა'],['plus','დამატებითი ცვლა'],['off','ისვენებ — ცვლა არ გაქვს'],['paid','შვებულება'],['sick','ბიულეტენი'],['unpaid','უხელფასო'],['pend','განცხადება მოლოდინში']];
h+='<h3>ნიშნების მნიშვნელობა</h3><div class="gd-l">'+L.map(function(x){return '<div>'+ic(x[0])+'<span>'+e(x[1])+'</span></div>'}).join('')+'<div><i>★</i><span>უქმე დღე</span></div></div>';
h+='<button type="button" class="btn gd-x">დახურვა</button></div>';
openModal(h);
setTimeout(function(){try{var root=document.querySelector('.gm-day');if(!root)return;
root.querySelector('.gd-x').addEventListener('click',function(){try{closeModal()}catch(x){}});
[].forEach.call(root.querySelectorAll('[data-app]'),function(b){b.addEventListener('click',function(){var id=b.getAttribute('data-app');try{closeModal()}catch(x){}setTimeout(function(){try{appModal(id)}catch(x){}},60)})})}catch(x){}},0)}
document.addEventListener('click',function(ev){try{
var c=ev.target&&ev.target.closest&&ev.target.closest('.cal .cal-cell.wk-d');if(!c||ev.target.closest('.cal-ev'))return;if(!has())return;
var sp=c.querySelector('.wk-num span'),d=sp?parseInt(sp.textContent,10):NaN,m=String(S.month||'');if(!d||!/^\d{4}-\d{2}$/.test(m))return;
ev.preventDefault();ev.stopPropagation();show(m+'-'+(d<10?'0'+d:d))}catch(x){}},true);
}catch(e){}
})();
;(function(){/* აქციების ღილაკები მთავარზე (gt-admin.js ხატავს): გვერდითი მენიუს ვარსკვლავით ირთვება/ირთვება, 2026-12-08.
   ნაგულისხმევად ჩანს; თუ პინების სიაში {k:'promo:1'|'promo:2', off:'1'} წერია — ეს ღილაკი იმალება. „ფასდაკლებების“ სათაური და ცარიელი ბლოკიც შესაბამისად. */
var F=null;function LS(){if(!F){F=document.createElement('iframe');F.style.display='none';F.setAttribute('aria-hidden','true');document.documentElement.appendChild(F)}return F.contentWindow.localStorage}
function off(){var o={};try{(JSON.parse(LS().getItem('gm_pins')||'[]')||[]).forEach(function(p){if(p&&p.off&&/^promo:[12]$/.test(p.k))o[p.k.slice(6)]=1})}catch(e){}return o}
try{var st=document.createElement('style');st.textContent='html[data-gm-pro-off~="1"] #app#app#app#app .eh-tiles>button[data-gt-promo="1"],html[data-gm-pro-off~="2"] #app#app#app#app .eh-tiles>button[data-gt-promo="2"],html[data-gm-pro-off="1 2"] #app#app#app#app .eh-tiles>.gm-gh[data-gt-promo]{display:none!important}.eh-tiles>.gm-pro-off,#app#app#app#app .eh-tiles>.gm-pro-off{display:none!important}.eh-tiles.gm-pro-empty,#app#app#app#app .eh-tiles.gm-pro-empty{display:none!important}';document.head.appendChild(st)}catch(e){}
function attr(o){try{var v=Object.keys(o).sort().join(' '),d=document.documentElement;if((d.getAttribute('data-gm-pro-off')||'')!==v){if(v)d.setAttribute('data-gm-pro-off',v);else d.removeAttribute('data-gm-pro-off')}}catch(e){}}
try{attr(off())}catch(e){}
function run(){try{var o0=off();attr(o0);var t=document.querySelector('.eh-tiles');if(!t)return;var o=o0,vis=0;
[].forEach.call(t.querySelectorAll(':scope>button[data-gt-promo]'),function(b){var hide=!!o[b.getAttribute('data-gt-promo')];if(b.classList.contains('gm-pro-off')!==hide)b.classList.toggle('gm-pro-off',hide);sh(b,hide);if(!hide)vis++});
var h=t.querySelector(':scope>.gm-gh[data-gt-promo]');if(h){if(h.classList.contains('gm-pro-off')!==!vis)h.classList.toggle('gm-pro-off',!vis);var i=h.querySelector('i');if(i&&vis&&i.textContent!==String(vis))i.textContent=String(vis)}
var real=t.querySelectorAll(':scope>.eh-tile.gm-pin:not(.gm-pro-off)').length;if(t.classList.contains('gm-pro-empty')!==!real)t.classList.toggle('gm-pro-empty',!real);sh(t,!real)}catch(e){}}
/* მთავარის ფილებს #app#app ... {display:flex!important} აქვს — კლასით დამალვა ვერ სძლევს, ამიტომ style-ში !important */
function sh(el,hide){try{if(hide){if(el.style.getPropertyValue('display')!=='none')el.style.setProperty('display','none','important')}else if(el.style.getPropertyValue('display')==='none')el.style.removeProperty('display')}catch(e){}}
var pend=false;function later(){if(pend)return;pend=true;setTimeout(function(){pend=false;run()},120)}
function start(){/* V27: MutationObserver-ის პასუხი ხატვამდე სრულდება — დაყოვნების გარეშე, რომ დამალული ღილაკი წამითაც არ გამოჩნდეს */try{new MutationObserver(run).observe(document.body,{childList:true,subtree:true})}catch(e){}run();setInterval(run,1500);window.addEventListener('storage',later);window.addEventListener('focus',later)}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
;window.gmPers={work:1,requests:1,payslip:1,surveys:1,docs:1};/* „გრაფიკი და დრო“ ფილიდან და მენიუდან — პირად სივრცეში (gm-nav.js ამასაც კითხულობს) */
;(function(){/* V26 (Claude, 2026-12-08) — ხელფასები: ადმინს შეუძლია დამტკიცებული უწყისის ცალკეული ჩანაწერის შეცვლა („რედ.“).
   - „რედ.“ ღილაკი დამტკიცებულ უწყისზეც ჩანს (მხოლოდ ადმინისტრატორს); შენახვა უწყისს დამტკიცებულად ტოვებს და აუდიტში წერს (payroll.edit).
   - თუ თანამშრომელს ბარათში ტარიფი არ აქვს (0), ზეგანაკვეთური/დამატებითი საათი ჩანაწერში შენახული საათის ტარიფით ითვლება და არა 0-ით.
   - Excel-ის ნამუშევარი დღეებით დათვლილ ჩანაწერებში (importedFrom) ზეგანაკვეთურის თანხა მხოლოდ მაშინ ითვლება თავიდან, თუ საათები შეიცვალა.
   - „გადათვლა“ ასეთ უწყისზე იბლოკება: თანამშრომლის ბარათში ხელფასი 0-ია და გადათვლა თანხებს წაშლიდა. */
var TAG='payroll-2026-12';
function ok(){try{return typeof EXTRA_VIEWS!=='undefined'&&typeof EXTRA_VIEWS.payroll==='function'&&typeof rowModal==='function'&&typeof rowModalHTML==='function'&&typeof rowSync==='function'&&typeof commitHRWorkspace==='function'&&typeof buildSheet==='function'&&typeof payrollRowBasis==='function'&&typeof payrollEditTerms==='function'&&typeof finRow==='function'&&typeof mayEditPayroll==='function'&&typeof sheetOf==='function'}catch(e){return false}}
function imported(sh){try{return !!(sh&&sh.rows&&Object.keys(sh.rows).some(function(k){var r=sh.rows[k];return r&&r.importedFrom===TAG}))}catch(e){return false}}
function R2(n){return Math.round((+n||0)*100)/100}
function install(){
 if(window.__gmPayEdit)return true;if(!ok())return false;window.__gmPayEdit=1;
 var _html=rowModalHTML,_view=EXTRA_VIEWS.payroll,_build=buildSheet;
 window.rowModal=function(m,eid){
  var sheet=sheetOf(m),r=sheet&&sheet.rows&&sheet.rows[eid];
  if(!mayEditPayroll()||!sheet||(sheet.status!=='draft'&&sheet.status!=='approved')||!r){toast('ჩანაწერის შეცვლა მხოლოდ ადმინისტრატორს შეუძლია');return}
  S._rowEdit={m:m,eid:eid,account:S.me.id,actor:S.emp.id,basis:payrollRowBasis(sheet,eid),terms:payrollEditTerms(empOf(eid),settings(),col.units),bonus:r.bonus,addHours:r.addHours||0,
   otHours:r.otHours,base:r.base,note:r.note||'',ded:(r.dedItems||[]).map(function(d){return Object.assign({},d)})};
  openModal(rowModalHTML());
 };
 window.rowModalHTML=function(){
  var h=_html.apply(this,arguments);
  try{var E=S._rowEdit,sh=E&&sheetOf(E.m);if(sh&&sh.status==='approved'){var i=h.indexOf('</h2>');
   var note='<div class="small" style="margin:-4px 0 10px;padding:8px 10px;border-radius:10px;background:#fff7ed;color:#9a3412">უწყისი დამტკიცებულია — შენახვის შემდეგ დამტკიცებული დარჩება, თანამშრომელი ახალ თანხას „ჩემ ხელფასში“ დაინახავს, ცვლილება აუდიტში ჩაიწერება.</div>';
   if(i>=0)h=h.slice(0,i+5)+note+h.slice(i+5)}}catch(e){}
  return h;
 };
 window.saveRow=async function(){
  rowSync();
  var E=S._rowEdit;
  if(!E||!mayEditPayroll()||E.account!==S.me.id||E.actor!==S.emp.id)return;
  var guard=function(){return mayEditPayroll()&&S._rowEdit===E&&S.me.id===E.account&&S.emp.id===E.actor};
  var e=empOf(E.eid);if(!e)return;
  var edit={bonus:+E.bonus||0,otHours:+E.otHours||0,addHours:+E.addHours||0,base:+E.base||0,note:E.note||'',
   dedItems:E.ded.filter(function(d){return (d.name&&d.name.trim())||d.amount}).map(function(d){return Object.assign({},d,{name:(d.name||'დაქვითვა').trim(),amount:R2(+d.amount||0),rec:!!d.rec})})};
  var at=new Date().toISOString(),res=null;
  try{
   await commitHRWorkspace(['payroll','audit'],function(draft){
    var sheet=draft.payroll.find(function(sh){return sh.id===E.m});
    if(!sheet||(sheet.status!=='draft'&&sheet.status!=='approved')||!sheet.rows||!sheet.rows[E.eid]||payrollRowBasis(sheet,E.eid)!==E.basis)throw Error('payroll-changed');
    var employee=(draft.employees||[]).find(function(x){return x.id===E.eid});
    var config=(draft.settings||[]).find(function(x){return x.id==='main'})||{};
    if(!employee||payrollEditTerms(employee,config,draft.units)!==E.terms||payrollEditTerms(e,settings(),col.units)!==E.terms)throw Error('payroll-changed');
    var old=sheet.rows[E.eid],row=Object.assign({},old,edit);
    var own=e.payType==='hourly'&&Number(e.hourlyRate)>0?Number(e.hourlyRate):(+hourlyRate(e)||0);
    var rate=own>0?own:(Number(old.hourlyPayRate)||0);
    var automatic=(e.benefits||[]).filter(function(x){return x.type==='bonus'}).reduce(function(s,x){return s+(+x.amount||0)},0);
    row.bonusManual=row.bonus===automatic?null:row.bonus;
    row.hourlyPayRate=rate;row.payType=e.payType==='hourly'?'hourly':'fixed';
    row.overtimeFactor=old.importedFrom?(Number(old.overtimeFactor)||config.overtimeRate||1.25):(config.overtimeRate||1.25);
    if(!old.importedFrom||row.otHours!==old.otHours)row.otPay=R2(row.otHours*rate*row.overtimeFactor);
    if(!old.importedFrom||row.addHours!==(old.addHours||0))row.addPay=R2(row.addHours*rate);
    row.deduction=R2(row.dedItems.reduce(function(s,d){return s+d.amount},0));row.editRevision=(Number(row.editRevision)||0)+1;
    row.editedAt=at;row.editedBy=S.emp.id;
    sheet.rows[E.eid]=finRow(row);
    res={from:old.net,to:sheet.rows[E.eid].net,approved:sheet.status==='approved'};
    if(sheet.status==='approved')draft.audit.push({id:uid(),at:at,by:S.emp.id,byName:empName(S.emp),action:'payroll.edit',detail:E.m+' · '+empName(e)+' · ხელზე '+money(old.net)+' → '+money(sheet.rows[E.eid].net)});
   },guard,[['employees',E.eid],['settings','main']].concat(e.unitId?[['units',e.unitId]]:[]));
  }catch(error){if(guard())toast(error&&error.message==='payroll-changed'?'უწყისი ან ანაზღაურების მონაცემები შეიცვალა. ხელახლა გახსენი ჩანაწერი.':'ჩანაწერი ვერ შეინახა. გახსენი უწყისი და სცადე ხელახლა.');return}
  if(guard()){S._rowEdit=null;closeModal();
   var msg='შენახულია';
   try{if(res&&res.from!==res.to){msg+=' — ხელზე '+money(res.from)+' → '+money(res.to);
    var paid=typeof advTotal==='function'?+advTotal(E.eid,E.m)||0:0;
    if(paid){var d=R2(res.to-paid);if(d>0)msg+=' · გასაცემი დარჩა '+money(d);else if(d<0)msg+=' · ზედმეტად გაცემულია '+money(-d)}}}catch(x){}
   toast(msg);try{render()}catch(x){}}
 };
 EXTRA_VIEWS.payroll=function(){
  var h=_view.apply(this,arguments);
  try{
   var t=(S.tab&&S.tab.pay)||'sheet',m=S.month,sh=sheetOf(m);
   if(t!=='sheet'||!sh||sh.status!=='approved'||!sh.rows||!mayEditPayroll())return h;
   var rows=Object.keys(sh.rows).map(function(id){return {e:empOf(id)||{id:id,firstName:'?',lastName:''}}}).sort(function(a,b){return empName(a.e).localeCompare(empName(b.e))});
   /* table() ყველა <td>-ს data-label-ს უმატებს — სტრიქონს თანამშრომლის სახელით ვამოწმებთ, ბოლო ცარიელ უჯრაში ღილაკს ვსვამთ */
   var out='',p=0,reRow=/<tr><td[^>]*><strong>/g,reCell=/<td([^>]*)><\/td><\/tr>/g;
   for(var i=0;i<rows.length;i++){
    reRow.lastIndex=p;var mr=reRow.exec(h);if(!mr)return h;
    var s=mr.index+mr[0].length,name=esc(empName(rows[i].e));if(h.substr(s,name.length+9)!==name+'</strong>')return h;
    reCell.lastIndex=s;var mc=reCell.exec(h);var next=h.indexOf('<tr',s);if(!mc||(next>=0&&mc.index>next))return h;
    out+=h.slice(p,mc.index)+'<td'+mc[1]+'><button class="btn sm" onclick="rowModal(\''+m+'\',\''+rows[i].e.id+'\')">რედ.</button></td></tr>';p=mc.index+mc[0].length;
   }
   return out+h.slice(p);
  }catch(e){return h}
 };
 window.buildSheet=function(m){
  try{if(imported(sheetOf(m))){toast('ეს უწყისი Excel-ის ნამუშევარი დღეებით არის დათვლილი — „გადათვლა“ თანხებს წაშლიდა. შეცვალე ცალკეული თანამშრომელი „რედ.“ ღილაკით.');return Promise.resolve()}}catch(e){}
  return _build.apply(this,arguments);
 };
 return true;
}
if(!install()){var n=0,iv=setInterval(function(){if(install()||++n>120)clearInterval(iv)},500)}
})();
;(function(){/* V27 (Claude, 2026-12-08) — მთავარის ფილები აღარ „თამაშობს“ (ტელეფონი და კომპიუტერი).
   მიზეზი: HR ყოველ ხელახლა დახატვაზე ფილებს თავიდან აწყობს, gt-admin.js კი აქციების ღილაკებს 400 მწ-ის შემდეგ ამატებს
   (order:-1 — ყველაზე ზემოთ). ამ შუალედში ფილები ერთი რიგით ზემოთ/ქვემოთ ხტებოდა, გამორთული ღილაკი კი წამით ჩნდებოდა.
   გამოსავალი (layout shift-ის თავიდან აცილების სტანდარტული წესი — საბოლოო სახე პირველივე ხატვაზე, ხატვის შემდეგ ცვლილების გარეშე):
   - ღილაკის უფლება (სერვერის /gt/staff/ping) და ბოლო ცნობილი მდგომარეობა ინახება; ღილაკი იმავე ხატვაში ჩნდება, სადაც დანარჩენი ფილები —
     MutationObserver-ის პასუხი ეკრანზე გამოტანამდე სრულდება, ამიტომ შუალედური სახე აღარ ჩანს. gt-admin.js მზა ღილაკს ხედავს და მეორეს აღარ ამატებს;
   - პირველად გახსნისას (ჯერ არაფერი შენახული) ფილები უხილავია, სანამ სერვერიდან პინები და უფლება მოვა (მაქს. 1.5 წმ) — ადგილი იმავე დროს არ ხტება. */
var F=null;function LS(){if(!F){F=document.createElement('iframe');F.style.display='none';F.setAttribute('aria-hidden','true');document.documentElement.appendChild(F)}return F.contentWindow.localStorage}
var CK='gm_promo_c',UID=function(){try{return (typeof S==='object'&&S&&S.me&&S.me.id)?String(S.me.id):''}catch(e){return ''}},U1='/admin/promotions',U2='/admin/promotions?as=reviewer';
var I1='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h8l10 10-7 7L3 10z"></path><circle cx="7.2" cy="7.5" r="1.1"></circle></svg>';
var I2='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 8 3v6.3c0 4.5-4.6 8-8 9.8-3.7-1.8-8-5.3-8-9.8V5z"></path><path d="m8 11 2.8 2.8 5.6-5.8"></path></svg>';
var P=null;try{var c=JSON.parse(LS().getItem(CK)||'null');if(c&&c.t&&Date.now()-c.t<14*864e5)P=c}catch(e){}
var gt=!!document.querySelector('script[src*="/gt-admin.js"]');
function label2(){return 'აქციების დადასტურება'+(P&&P.w?' ('+P.w+')':'')}
function mk(k){var b=document.createElement('button');b.type='button';b.className='eh-tile gm-pin';b.setAttribute('data-gt-promo',k);b.setAttribute('data-gi','5');b.setAttribute('data-gm-ph','1');b.style.order='-1';
 var i=document.createElement('span');i.className='eh-icon';i.innerHTML=k==='1'?I1:I2;b.appendChild(i);var s=document.createElement('span');s.textContent=k==='1'?'აქციების დამგეგმავი':label2();b.appendChild(s);
 b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();location.href=k==='1'?U1:U2},true);return b}
function ensure(){try{var t=document.querySelector('.eh-tiles');if(!t)return;var u=UID(),mine=!!(P&&P.u&&u&&P.u===u&&P.ok);
 [['1',mine&&!!P.p],['2',mine&&!!P.c]].forEach(function(x){var b=t.querySelector(':scope>button[data-gt-promo="'+x[0]+'"]');
  if(x[1]&&!b)t.appendChild(mk(x[0]));else if(!x[1]&&b&&b.hasAttribute('data-gm-ph'))b.remove()});
}catch(e){}}
/* პირველი გახსნა: სანამ საჭირო ცნობა არ მოვა, ფილები უხილავია (ადგილი რჩება) */
var need={};if(!P)need.promo=1;try{if(!LS().getItem('gm_pins_t'))need.pins=1}catch(e){}
function open(){try{document.documentElement.removeAttribute('data-gm-wait')}catch(e){}}
function done(k){if(!need[k])return;delete need[k];if(!Object.keys(need).length)open()}
try{var st=document.createElement('style');st.id='gm-stable';st.textContent='html[data-gm-wait] #app .eh-tiles{visibility:hidden!important}';document.head.appendChild(st)}catch(e){}
if(Object.keys(need).length){try{document.documentElement.setAttribute('data-gm-wait','1')}catch(e){}setTimeout(open,1500);window.addEventListener('gm-pins-sync',function(){done('pins')})}
function ping(){
 fetch('/gt/staff/ping',{credentials:'same-origin',cache:'no-store',headers:{'Accept':'application/json','X-Requested-With':'XMLHttpRequest'}}).then(function(r){return r.ok?r.json():null}).then(function(j){
  if(j){var u=UID();P={p:!!(j.promo&&(j.promo_plan===undefined?true:!!j.promo_plan)),c:!!(j.promo&&j.promo_confirm),w:j.promo_waiting|0,t:Date.now(),u:u,ok:!!u};if(!u){var k=0,iv=setInterval(function(){var v=UID();if(v||++k>40){clearInterval(iv);if(v){P.u=v;P.ok=true;try{LS().setItem(CK,JSON.stringify(P))}catch(e){}ensure()}}},250)}else{try{LS().setItem(CK,JSON.stringify(P))}catch(e){}}ensure()}else{P=null;try{LS().removeItem(CK)}catch(e){}ensure()}
  done('promo')}).catch(function(){done('promo')})}
function start(){try{new MutationObserver(ensure).observe(document.body,{childList:true,subtree:true})}catch(e){}try{(window.__gmFns||[]).push(ensure)}catch(e){}ensure();ping()}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
;(function(){try{var st=document.createElement("style");st.id="gm-tap";st.textContent=".tb-home,.tb-home *{-webkit-tap-highlight-color:transparent}";document.head.appendChild(st)}catch(e){}})();
;(function(){/* V29 (Claude, 2026-12-08): თანამშრომლის საქმეში (dossier) „გათავისუფლება“ ზედა ზოლშივე ჩანს, „გამოძახების“ გვერდით.
   ადრე მხოლოდ „არსებული მოქმედებების“ ჩანართში იყო და ვერ პოულობდნენ. იგივე ფორმა იხსნება (termModal); გათავისუფლებულზე — „აღდგენა“.
   იმავე ხატვაში ემატება (MutationObserver ეკრანზე გამოტანამდე), რომ ღილაკი არ „ახტეს“. */
function add(){try{
 if(typeof S!=='object'||!S||S.view!=='employee'||typeof termModal!=='function'||typeof isMgr!=='function'||!isMgr())return;
 var id=S.param,e=typeof empOf==='function'?empOf(id):null;if(!e)return;
 var head=document.querySelector('.main .dossier > .page-head');if(!head)return;
 var want=e.status==='active'?'term':'';/* V31: გათავისუფლებულზე „აღდგენა“ აღარ ჩანს — თავიდან დანიშვნა */var b=head.querySelector(':scope > .gm-term');
 if(b&&b.getAttribute('data-k')===want+':'+id)return;if(b)b.remove();if(!want)return;
 b=document.createElement('button');b.type='button';b.className='btn gm-term'+(want==='term'?' danger':'');b.setAttribute('data-k',want+':'+id);
 b.textContent=want==='term'?'გათავისუფლება':'აღდგენა';
 b.setAttribute('onclick',want==='term'?"termModal('"+id+"')":"rehire('"+id+"')");
 head.appendChild(b);
}catch(x){}}
try{var st=document.createElement('style');st.id='gm-term-css';st.textContent='.dossier>.page-head>.gm-term{margin-left:8px}';document.head.appendChild(st)}catch(x){}
function start(){try{new MutationObserver(add).observe(document.body,{childList:true,subtree:true})}catch(x){}try{(window.__gmFns||[]).push(add)}catch(x){}add()}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
;(function(){/* V30 (Claude, 2026-12-08): მართვის სივრცის მთავარზეც „ჩემი სამუშაო დღე“ — მოსვლა/წასვლის დაფიქსირება (სამუშაოს დაწყება, დამატებითი,
   შესვენება, დასრულება), ზუსტად ისე, როგორც პირად მთავარზე. ბარათი იგივე ფუნქციით იხატება (homeV315), ღილაკებს იგივე ძირითადი კოდი ამატებს —
   ბარათი ხატვისთანავე HTML-შია, ამიტომ არაფერი „ახტება“. */
function card(){try{if(typeof homeV315!=='function'||!S||!S.emp)return '';var d=new DOMParser().parseFromString(homeV315(),'text/html');var w=d.querySelector('.wd');return w?w.outerHTML:''}catch(e){return ''}}
function install(){if(window.__gmWdMgmt)return true;if(typeof homeView!=='function'||typeof homeV315!=='function')return false;window.__gmWdMgmt=1;
 var _hv=homeView;
 homeView=function(){var h=_hv.apply(this,arguments);try{if(S&&S.emp&&S.workspace==='admin'&&S.view==='home'){var c=card();if(c)h+='<div class="eh-workday gm-wd-mgmt">'+c+'</div>'}}catch(e){}return h};
 return true}
/* მართვის მთავარზე ბარათი ფილების ქვემოთ (პირადის მსგავსად), ღილაკები ბარათის თავში */
function place(){try{if(!S||S.workspace!=='admin'||S.view!=='home')return;var w=document.querySelector('.main > .gm-wd-mgmt');var sec=document.querySelector('.main > .gm-mhome');
 var x=w||document.querySelector('.main .gm-mhome > .gm-wd-mgmt');if(!x)return;
 if(w&&sec)sec.appendChild(w);
 var host=x.querySelector('.wd'),ctl=host&&host.querySelector(':scope > .wd-ctl');if(ctl&&host.firstChild!==ctl)host.insertBefore(ctl,host.firstChild)}catch(e){}}
if(!install()){var n=0,iv=setInterval(function(){if(install()||++n>120)clearInterval(iv)},250)}
function start(){try{new MutationObserver(place).observe(document.body,{childList:true,subtree:true})}catch(e){}try{(window.__gmFns||[]).push(place)}catch(e){}place()}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
;(function(){/* V31 (Claude, 2026-12-08): „აღდგენა“ აღარ არის. გათავისუფლებულს თავიდან ნიშნავენ „თანამშრომლის დამატებით“ —
   თუ შეყვანილი პირადი ნომერი გათავისუფლებულ თანამშრომელს ეკუთვნის, ახალი ბარათი არ იქმნება: იგივე ბარათი ხდება მოქმედი ფორმის ახალი მონაცემებით,
   ემატება ახალი დასაქმების პერიოდი და ძველი ისტორია (ტაბელი, ხელფასები, განცხადებები, საქმე) რჩება. ანგარიში (შესვლა) ისევ ირთვება.
   თუ ამ პირადი ნომრით მოქმედი თანამშრომელი უკვე არსებობს — ორჯერ დანიშვნა არ ხდება. */
var MSG='აღდგენა აღარ ხდება: დანიშნე თავიდან („თანამშრომლის დამატება“) — პირადი ნომრით ძველ ბარათს გაერთიანდება და ისტორია შენარჩუნდება';
try{var st=document.createElement('style');st.id='gm-norehire';st.textContent='button[onclick^="rehire("]{display:none!important}';document.head.appendChild(st)}catch(e){}
function v(k){try{var x=typeof val==='function'?val(k):'';return x==null?'':String(x)}catch(e){return ''}}
async function rejoin(old){
 var hire=v('f11'),attrs=[].map.call(document.querySelectorAll('.attr:checked'),function(x){return x.value});
 var rec=Object.assign({},old,{firstName:v('f1').trim(),lastName:v('f2').trim(),pid:v('f3').trim(),birthDate:v('f4')||old.birthDate||'',phone:v('f5').trim()||old.phone||'',email:v('f6').trim()||old.email||'',
  unitId:v('f7'),positionId:v('f8'),managerId:v('f9')||null,workRate:+v('f10'),hireDate:hire,contractType:v('f12'),contractEnd:v('f12')==='fixed'?v('f13'):'',iban:v('f15').trim()||old.iban||'',attrs:attrs,
  status:'active',terminatedAt:null,termReason:'',termNote:''});
 rec.salary=(typeof isAdmin==='function'&&isAdmin())?(+v('f14')||0):(old.salary!=null&&old.salary!==''?+old.salary:(+v('f14')||0));
 try{if(document.getElementById('f16'))rec.probationEnd=v('f16')&&typeof addMonths==='function'?addMonths(hire,settings().probationMonths):null}catch(e){}
 if(document.getElementById('x1')){rec.gender=v('x1');rec.citizenship=v('x2');rec.address=v('x3');rec.tabelNo=v('x4');rec.cardNo=v('x5');rec.manager2=v('x6')||null;rec.taxType=v('x7');rec.pensionPayer=!!v('x8');rec.payType=v('x9');rec.hourlyRate=+v('x10')||0}
 var miss=[[!rec.firstName,'სახელი'],[!rec.lastName,'გვარი'],[!rec.unitId,'ობიექტი'],[!rec.positionId,'თანამდებობა'],[!rec.hireDate,'დანიშვნის თარიღი']].filter(function(x){return x[0]}).map(function(x){return x[1]});
 if(miss.length){toast('შეავსე: '+miss.join(', '));return}
 if(rec.contractType==='fixed'&&!rec.contractEnd){toast('ვადიან ხელშეკრულებას ვადა სჭირდება');return}
 var login=v('u1').trim(),role=(typeof isAdmin==='function'&&isAdmin())?v('u2'):'employee';
 rec._dossierReason='ხელახლა დანიშვნა '+rec.hireDate+' — პირადი ნომრით ძველ ბარათს გაერთიანდა, ისტორია შენარჩუნებულია';
 try{S._extra=null}catch(e){}
 await dbSet('employees',old.id,rec);
 var now=empOf(old.id);if(!now||now.status!=='active'){toast('ხელახლა დანიშვნა ვერ შეინახა');return}
 var shown=null;
 try{var u=(col.users||[]).find(function(x){return x.employeeId===old.id});
  if(u){if(u.active===false)await dbSet('users',u.id,Object.assign({},u,{active:true}))}
  else if(login&&!(col.users||[]).some(function(x){return String(x.username).toLowerCase()===login.toLowerCase()})){var tmp=HRLocalCredentials.temporary();await dbSet('users',uid(),{username:login,password:tmp,role:role,employeeId:old.id,mustChangePassword:true});shown=[login,tmp]}}catch(e){}
 try{await audit('emp.rehire',empName(now)+': ხელახლა დანიშვნა '+rec.hireDate+' (პირადი ნომრით გაერთიანდა, ძველი ისტორია შენარჩუნებულია)')}catch(e){}
 try{closeModal()}catch(e){}toast('ხელახლა დაინიშნა — ძველი ბარათი და ისტორია შენარჩუნებულია');try{go('employee',old.id)}catch(e){}
 if(shown&&typeof showInitialPassword==='function')showInitialPassword(shown[0],shown[1]);
}
function install(){if(window.__gmRejoin)return true;if(typeof saveEmp!=='function'||typeof dbSet!=='function'||typeof empOf!=='function')return false;window.__gmRejoin=1;
 window.rehire=function(){toast(MSG)};
 var _save=saveEmp;
 saveEmp=async function(id){
  if(id)return _save.apply(this,arguments);
  var pid=v('f3').trim();if(!/^\d{11}$/.test(pid))return _save.apply(this,arguments);
  var same=(col.employees||[]).filter(function(x){return x&&String(x.pid||'')===pid});
  if(!same.length)return _save.apply(this,arguments);
  var live=same.find(function(x){return x.status!=='terminated'});
  if(live){toast('ამ პირადი ნომრით თანამშრომელი უკვე არსებობს: '+empName(live)+' — ორჯერ დანიშვნა არ ხდება');return}
  same.sort(function(a,b){return String(b.terminatedAt||'').localeCompare(String(a.terminatedAt||''))});
  return rejoin(same[0]);
 };
 return true}
if(!install()){var n=0,iv=setInterval(function(){if(install()||++n>120)clearInterval(iv)},250)}
})();
;(function(){/* V32 (Claude, 2026-12-08): თანამშრომლების „სიაში“ თითოეულს ტელეფონი და ელ.ფოსტა უწერია (ტელეფონზე დაჭერით რეკავს, ფოსტაზე — წერილი),
   ამიტომ „ცნობარის“ ჩანართი მოხსნილია (იქ მხოლოდ ეს ინფორმაცია იყო). ყველაფერი ხატვისთანავე ემატება — სტრიქონები არ ხტება. */
try{var st=document.createElement('style');st.id='gm-evc-css';st.textContent='button[onclick*="S.tab.people=\'directory\'"],button[onclick*="S.tab.people=\'orgtree\'"]{display:none!important}'
 +'.ev-b .gm-evc{display:flex;flex-wrap:wrap;gap:2px 12px;margin-top:2px;font-size:12.5px;line-height:1.35;color:var(--muted,#6b7280)}'
 +'.ev-b .gm-evc a{color:inherit;text-decoration:none;display:inline-flex;align-items:center;gap:4px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
 +'.ev-b .gm-evc a:hover{color:var(--accent,#5b3fd9);text-decoration:underline}.ev-b .gm-evc svg{width:13px;height:13px;flex:0 0 auto}';
 document.head.appendChild(st)}catch(e){}
var IP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
var IM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
function esc2(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function run(){try{
 if(typeof S!=='object'||!S||S.view!=='people')return;
 if(S.tab&&(S.tab.people==='directory'||S.tab.people==='orgtree')){S.tab.people='list';try{render()}catch(e){}return}/* V33: „ორგ. ხეც“ მოხსნილია */
 var rows=document.querySelectorAll('.main .ev-list > .ev-c[onclick^="go(\'employee\'"]');
 for(var i=0;i<rows.length;i++){var r=rows[i],m=/go\('employee','([^']+)'\)/.exec(r.getAttribute('onclick')||'');if(!m)continue;
  var b=r.querySelector(':scope > .ev-b');if(!b)continue;var e=typeof empOf==='function'?empOf(m[1]):null;if(!e)continue;
  var ph=String(e.phone||'').trim(),em=String(e.email||'').trim(),k=ph+'|'+em,x=b.querySelector(':scope > .gm-evc');
  if(x&&x.getAttribute('data-k')===k)continue;if(x)x.remove();if(!ph&&!em)continue;
  x=document.createElement('div');x.className='gm-evc';x.setAttribute('data-k',k);
  x.innerHTML=(ph?'<a href="tel:'+esc2(ph.replace(/[^\d+]/g,''))+'" onclick="event.stopPropagation()" title="დარეკვა">'+IP+'<span>'+esc2(ph)+'</span></a>':'')
   +(em?'<a href="mailto:'+esc2(em)+'" onclick="event.stopPropagation()" title="წერილი">'+IM+'<span>'+esc2(em)+'</span></a>':'');
  var p=b.querySelector(':scope > .ev-p');if(p&&p.nextSibling)b.insertBefore(x,p.nextSibling);else b.appendChild(x)}
}catch(e){}}
function start(){try{new MutationObserver(run).observe(document.body,{childList:true,subtree:true})}catch(e){}try{(window.__gmFns||[]).push(run)}catch(e){}run()}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
;(function(){/* V34 (Claude, 2026-12-08): თანამშრომლებში ახალი ჩანართი „ერთიანი“ — სიის, გუნდის და სტრუქტურის ინფორმაცია ერთ გვერდზე:
   ზემოთ შეჯამება (თანამშრომელი, ახლა სამსახურშია, მოლოდინში განაცხადი, შტატი/ვაკანსია); ქვემოთ ობიექტებად დალაგებული ბარათები —
   ობიექტის სათაურში კოდი, ტიპი, რაოდენობა, GPS და რადიუსი; ბარათზე სახელი, თანამდებობა, სტატუსი, ტელეფონი/ელ.ფოსტა (V32) და თვის მაჩვენებლები
   (დღეს, ნამუშევარი/გეგმა სთ, შვებულება, ბიულეტენი, მოლოდინში). ძიება ეკრანზევე ფილტრავს; Excel — ყველა სვეტი ერთ ფაილში. ძველი ჩანართები უცვლელია. */
try{var st=document.createElement('style');st.id='gm-ga-css';st.textContent=''
 +'.gm-ga-sum{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 12px}'
 +'.gm-ga-sum>button{font:inherit;text-align:left;background:var(--surface,#fff);border:1px solid var(--line,#e5e7eb);border-radius:14px;padding:10px 12px;cursor:pointer;color:inherit;-webkit-tap-highlight-color:transparent;transition:border-color .15s,background .15s,box-shadow .15s}'
 +'.gm-ga-sum>button:hover{border-color:#f0b48c}.gm-ga-sum>button.on{border-color:#e8792f;background:#fff7ed;box-shadow:0 0 0 1px #e8792f inset}'
 +'.gm-ga-sum .active b{color:#16a34a}.gm-ga-sum .decret b{color:#7e22ce}.gm-ga-sum .terminated b{color:#6b7280}.gm-ga-sum .all b{color:var(--text,#1f2937)}'
 +'.v3tabs:has(>button:only-child){display:none!important}'
 +'.gm-ga-sum b{display:block;font-size:20px;line-height:1.2}.gm-ga-sum span{font-size:12px;color:var(--muted,#6b7280)}'
 +'.gm-ga-f{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.gm-ga-f input[type=search]{flex:1 1 220px;min-width:0}.gm-ga-f select,.gm-ga-f input[type=month]{flex:0 0 auto;width:auto}'
 +'.gm-ga .ev-gh .gm-ag-m{margin-left:auto;font-size:12px;font-weight:500;color:var(--muted,#6b7280);text-align:right}'
 +'.gm-ga .ev-gh .gm-ag-e{margin-left:8px;font-size:12px;padding:2px 8px;border-radius:8px;border:1px solid var(--line,#e5e7eb);background:var(--surface,#fff);cursor:pointer}'
 +'.gm-as{display:flex;flex-wrap:wrap;gap:4px 6px;margin-top:6px}.gm-as>span{font-size:11.5px;line-height:1.3;padding:2px 8px;border-radius:999px;background:var(--surface2,#f3f4f6);color:var(--text,#374151);white-space:nowrap}'
 +'.gm-as>.on{background:#dcfce7;color:#166534}.gm-as>.pend{background:#fee2e2;color:#b91c1c}'
 +'.gm-ga-st{display:flex;flex-wrap:wrap;gap:6px;flex:1 1 100%}'
 +'.gm-ga-st>button{font:inherit;font-size:13px;padding:6px 12px;border-radius:999px;border:1px solid var(--line,#e5e7eb);background:var(--surface,#fff);color:var(--text,#374151);cursor:pointer;-webkit-tap-highlight-color:transparent}'
 +'.gm-ga-st>button b{font-weight:700;margin-left:2px}.gm-ga-st>button.on{background:linear-gradient(135deg,#e0626b,#e8792f);color:#fff;border-color:transparent}'
 +'.gm-ga-st>button.decret:not(.on) b{color:#7e22ce}.gm-ga-st>button.terminated:not(.on) b{color:#6b7280}'
 +'.gm-as>.warn{background:#fef3c7;color:#92400e}.gm-as>.dec{background:#f3e8ff;color:#6b21a8}.gm-as>.off{background:#e5e7eb;color:#1f2937}.gm-as>span{white-space:normal}'
 +'.gm-ga .gm-spd>.ev-gh strong{color:#7e22ce}.gm-ga .gm-spt>.ev-gh strong{color:#4b5563}.gm-ga .gm-pl{background:#fef3c7;color:#92400e}'
 +'.gm-ga-x{margin:4px 0 12px;padding:12px 14px;border-radius:12px;border:1px dashed var(--line,#e5e7eb);font-size:13px;line-height:1.45;color:var(--muted,#6b7280)}'
 +'.gm-ga .ev-c.terminated{opacity:.92}'
 +'@media(max-width:700px){.gm-ga-sum{grid-template-columns:repeat(2,minmax(0,1fr))}.gm-ga .ev-gh{flex-wrap:wrap}.gm-ga .ev-gh .gm-ag-m{flex-basis:100%;text-align:left;margin:2px 0 0 28px}}';
 document.head.appendChild(st)}catch(e){}
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function T(n,f){try{return f()}catch(e){return n}}
function scope(e){return T(true,function(){return canSeeEmp(e.id)})&&(!S.mgUnit||e.unitId===S.mgUnit)}
function stLabel(e){return e.status==='decret'?'დეკრეტში':e.status==='terminated'?'გათავისუფლებული':(e.probationEnd&&e.probationEnd>=todayISO()?'გამოსაცდელი':'აქტიური')}
function stCls(e){return e.status==='decret'?'bad':e.status==='terminated'?'n':(e.probationEnd&&e.probationEnd>=todayISO()?'warn':'ok')}
/* V35: გამოთვლა ინახება, სანამ მონაცემები არ შეიცვლება — გვერდი სწრაფად იხატება */
var MEMO={k:'',v:{}};function sig(td,m){var c=col||{};return td+'|'+m+'|'+(c.attendance||[]).length+'|'+(c.applications||[]).length+'|'+(c.shifts||[]).length+'|'+(c.employees||[]).length+'|'+(typeof IDX_VER!=='undefined'?IDX_VER:'')}
function info(e,td,m){var k=sig(td,m);if(MEMO.k!==k){MEMO.k=k;MEMO.v={}}var hit=MEMO.v[e.id];if(hit&&hit.at>Date.now()-60000)return hit.d;var d=info0(e,td,m);MEMO.v[e.id]={at:Date.now(),d:d};return d}
function info0(e,td,m){var a=T(null,function(){return attDay(e.id,td)}),r=T({worked:0,sched:0},function(){return tsRow(e,m)}),L=T(null,function(){return limits(e)});
 var pend=(col.applications||[]).filter(function(x){return x.employeeId===e.id&&x.status==='pending'}).length;
 return {now:a&&a.in&&!a.out,today:a&&a.in?(a.out?hhmm(a.in)+'–'+hhmm(a.out):'სამსახურშია '+hhmm(a.in)):'',worked:r.worked||0,sched:r.sched||0,
  lu:L?L.paid.used:0,ll:L?L.paid.left:0,sick:L?L.sick.used:0,pend:pend}}
function hay(e){return (empName(e)+' '+(e.pid||'')+' '+(e.phone||'')+' '+(e.email||'')+' '+T('',function(){return posName(e.positionId)})+' '+T('',function(){return unitName(e.unitId)})+' '+(e.tabelNo||'')).toLowerCase()}
/* V36: სტატუსის ღილაკები (ყველა / აქტიური / დეკრეტში / გათავისუფლებული) ჩანს პირდაპირ; ნაგულისხმევად „ყველა“.
   დეკრეტში და გათავისუფლებულები ცალკე ჯგუფებად ჩანს სრული ინფორმაციით (პერიოდი, დარჩენილი დღეები, საფუძველი, კომპენსაცია...). */
var IP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
var IM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
function F(d){return d?E(T(d,function(){return fmt(d)})):'—'}
function DB(a,b){return T(null,function(){return daysBetween(a,b)})}
function contacts(e){var ph=String(e.phone||'').trim(),em=String(e.email||'').trim();if(!ph&&!em)return '';
 return '<div class="gm-evc" data-k="'+E(ph+'|'+em)+'">'+(ph?'<a href="tel:'+E(ph.replace(/[^\d+]/g,''))+'" onclick="event.stopPropagation()" title="დარეკვა">'+IP+'<span>'+E(ph)+'</span></a>':'')
  +(em?'<a href="mailto:'+E(em)+'" onclick="event.stopPropagation()" title="წერილი">'+IM+'<span>'+E(em)+'</span></a>':'')+'</div>'}
function dec(e){var a=T(null,function(){return decretApp(e)}),from=e.decretFrom||(a&&a.from)||'',to=e.decretTo||(a&&a.to)||'',td=todayISO();
 var total=from&&to?DB(from,to)+1:null,gone=from?Math.max(0,Math.min(total||1e9,DB(from,td)+1)):null,left=to?DB(td,to):null;
 return {from:from,to:to,total:total,gone:gone,left:left,paidLeft:gone!=null?Math.max(0,183-gone):null,reason:(a&&a.reason)||'',days:a&&a.days}}
function planned(){var td=todayISO(),q=String(S._gaQ||'').trim().toLowerCase();
 return (col.applications||[]).filter(function(a){return a.type==='decret'&&a.status==='approved'&&a.from>td}).map(function(a){return {a:a,e:T(null,function(){return empOf(a.employeeId)})}})
  .filter(function(x){return x.e&&x.e.status==='active'&&scope(x.e)&&(!q||hay(x.e).indexOf(q)>=0)}).sort(function(x,y){return x.a.from.localeCompare(y.a.from)})}
function termParts(e){var known=/^(გაფრთხილება|კომპენსაცია|გამოუყენებელი)/;return String(e.termNote||'').split(' · ').map(function(s){return s.trim()}).filter(Boolean).map(function(s){return known.test(s)?s:'კომენტარი: '+s})}
function rows(){var st=S._gaSt||'all',q=String(S._gaQ||'').trim().toLowerCase();
 return (col.employees||[]).filter(function(e){return scope(e)&&(st==='all'||e.status===st)&&(!q||hay(e).indexOf(q)>=0)})
  .sort(function(a,b){return T('',function(){return unitName(a.unitId)}).localeCompare(T('',function(){return unitName(b.unitId)}))||empName(a).localeCompare(empName(b))})}
function card(e,d,extra){var ch=[],click="go('employee','"+e.id+"')",pill='<span class="ev-st '+stCls(e)+'"><i></i>'+stLabel(e)+'</span>',un=E(T('—',function(){return unitName(e.unitId)}));
 if(e.status==='decret'){var x=dec(e);click="decretInfo('"+e.id+"')";
  ch.push('<span class="dec">დეკრეტი: '+F(x.from)+' – '+F(x.to)+'</span>');
  if(!x.from&&!x.to)ch.push('<span class="warn">დეკრეტის თარიღები შეყვანილი არ არის</span>');
  if(x.gone!=null&&x.total)ch.push('<span>გასულია '+x.gone+' / '+x.total+' დღე</span>');
  if(x.left!=null)ch.push(x.left>=0?'<span>დაბრუნებამდე '+x.left+' დღე</span>':'<span class="pend">ვადა გავიდა '+F(x.to)+' — გააქტიურეთ ან გაათავისუფლეთ</span>');
  if(x.paidLeft!=null)ch.push(x.paidLeft>0?'<span>ანაზღაურებადი დარჩა '+x.paidLeft+' / 183 დღე</span>':'<span>ანაზღაურებადი 183 დღე ამოწურულია</span>');
  if(x.reason)ch.push('<span>კომენტარი: '+E(x.reason)+'</span>');
  ch.push('<span>ობიექტი: '+un+'</span>');
  if(e.hireDate)ch.push('<span>დასაქმდა '+F(e.hireDate)+'</span>');
 }else if(e.status==='terminated'){var td=todayISO(),ld=e.terminatedAt||'',n=ld?DB(td,ld):null;
  ch.push('<span class="off">ბოლო სამუშაო დღე: '+F(ld)+'</span>');
  if(n!=null&&n>0)ch.push('<span class="warn">ბოლო დღემდე '+n+' დღე</span>');
  if(e.termReason)ch.push('<span>საფუძველი: '+E(e.termReason)+'</span>');
  termParts(e).forEach(function(s){ch.push('<span>'+E(s)+'</span>')});
  ch.push('<span>ობიექტი: '+un+'</span>');
  if(e.hireDate)ch.push('<span>დასაქმდა '+F(e.hireDate)+'</span>');
  var np=(e.employmentPeriods||[]).length;if(np>1)ch.push('<span>მუშაობის პერიოდი: '+np+'</span>');
 }else{
  ch.push('<span class="'+(d.now?'on':'')+'">დღეს: '+(d.today||'—')+'</span>');
  ch.push('<span>'+E(d.worked)+'/'+E(d.sched)+' სთ</span>');
  ch.push('<span>შვებულება '+E(d.lu)+' / დარჩა '+E(d.ll)+'</span>');
  if(d.sick)ch.push('<span>ბიულეტენი '+E(d.sick)+'</span>');
  if(d.pend)ch.push('<span class="pend">მოლოდინში '+d.pend+'</span>');
 }
 if(extra){ch=extra.concat(['<span>ობიექტი: '+un+'</span>'])}
 return '<div class="ev-c '+E(e.status)+' gm-ac" onclick="'+click+'">'+T('<span class="ev-av"></span>',function(){return evAvatar(e)})+'<div class="ev-b"><strong>'+E(empName(e))+'</strong><div class="ev-p">'+E(T('',function(){return posName(e.positionId)}))+'</div>'+contacts(e)+'<div class="ev-m">'+pill+'</div><div class="gm-as">'+ch.join('')+'</div></div></div>'}
function view(){
 var td=todayISO(),m=S.month||td.slice(0,7),st=S._gaSt||'all',list=rows(),data={};list.forEach(function(e){if(e.status==='active')data[e.id]=info(e,td,m)});
 var mgr=T(false,function(){return isMgr()}),adm=T(false,function(){return isAdmin()});
 var nowN=list.filter(function(e){return data[e.id]&&data[e.id].now}).length,pendN=list.reduce(function(s,e){return s+(data[e.id]?data[e.id].pend:0)},0);
 var act=T([],function(){return activeEmps()}),pos=col.positions||[],cap=0,fill=0;pos.forEach(function(p){var n=act.filter(function(e){return e.positionId===p.id}).length;cap+=(+p.count||0);fill+=n});var vac=Math.max(0,cap-fill);
 var cnt=function(k){return (col.employees||[]).filter(function(e){return scope(e)&&(k==='all'||e.status===k)}).length};
 var units=Object.keys(list.reduce(function(o,e){if(e.status==='active')o[e.unitId]=1;return o},{})).length;
 var pl=(st==='all'||st==='decret')?planned():[];
 var h='<div class="gm-ga"><div class="page-head"><h1>ერთიანი ხედი <span class="muted">'+list.length+'</span></h1><div class="actions"><button class="btn" onclick="gmGaCsv()">Excel ექსპორტი</button>'+(adm?'<button class="btn" onclick="gmGaStruct()">ობიექტები და შტატები</button><button class="btn primary" onclick="empModal()">+ დანიშვნა</button>':'')+'</div></div>';
 h+='<div class="gm-ga-sum" role="group" aria-label="სტატუსი">'+[['active','აქტიური'],['decret','დეკრეტში'],['terminated','გათავისუფლებული'],['all','ყველა']].map(function(o){return '<button type="button" class="'+o[0]+(st===o[0]?' on':'')+'" aria-pressed="'+(st===o[0])+'" onclick="gmGaSt(\''+o[0]+'\')"><b>'+cnt(o[0])+'</b><span>'+o[1]+'</span></button>'}).join('')+'</div>';
 h+='<div class="gm-ga-f"><input type="search" placeholder="სახელი, პ/ნ, ტელეფონი, ფოსტა, თანამდებობა ან ობიექტი" value="'+E(S._gaQ||'')+'" oninput="gmGaQ(this.value)">'
  +'<input type="month" value="'+E(m)+'" title="თვე — საათები ამ თვისაა" onchange="S.month=this.value||S.month;render()">'
  +'</div>';
 var g={},order=[];list.forEach(function(e){var k=e.status==='decret'?'@decret':e.status==='terminated'?'@term':e.unitId;if(!g[k]){g[k]=[];if(k.charAt(0)!=='@')order.push(k)}g[k].push(e)});
 if(mgr&&(st==='all'||st==='decret'))g['@decret']=g['@decret']||[];
 if(st==='terminated')g['@term']=g['@term']||[];
 ['@decret','@term'].forEach(function(k){if(g[k])order.push(k)});
 if(!order.length)return h+'<div class="card empty">ამ ფილტრით თანამშრომელი ვერ მოიძებნა</div></div>';
 S._gaOpen=S._gaOpen||{};
 order.forEach(function(uid){var es=g[uid],shut=(S._gaQ?S._gaOpen[uid]===false:S._gaOpen[uid]!==true),/* 2026-12-09: ობიექტები ნაგულისხმევად აკეცილია; ძებნისას — გაშლილი */sp=uid.charAt(0)==='@',title,meta,btns='',body;
  if(uid==='@decret'){es.sort(function(a,b){return String(a.decretTo||'9').localeCompare(String(b.decretTo||'9'))});title='დეკრეტში';meta='კოდექსი: სულ 730 დღე, ანაზღაურებადი 183 (200)';
   if(mgr)btns='<span class="gm-ag-e" onclick="event.stopPropagation();regModal(\'decret\')">+ რეგისტრაცია</span><span class="gm-ag-e" onclick="event.stopPropagation();S.tab.rep=\'decret\';go(\'reports\')">რეესტრი</span>'}
  else if(uid==='@term'){es.sort(function(a,b){return String(b.terminatedAt||'').localeCompare(String(a.terminatedAt||''))});title='გათავისუფლებული';meta='ისტორია ინახება · ხელახლა დანიშვნისას პირადი ნომრით გაერთიანდება'}
  else{var u=T(null,function(){return byId('units',uid)})||{},ty={org:'ორგანიზაცია',dept:'დეპარტამენტი',branch:'ფილიალი',wh:'საწყობი'}[u.type]||'';title=T('—',function(){return unitName(uid)});
   meta=[u.code?E(u.code):'',ty,u.lat?'GPS ✓'+(u.radius?' · '+E(u.radius)+' მ':''):'GPS არ არის'].filter(Boolean).join(' · ');
   if(adm&&u.id)btns='<span class="gm-ag-e" onclick="event.stopPropagation();unitModal(\''+E(u.id)+'\')">ობიექტი</span>'}
  var extraN=uid==='@decret'?pl.length:0,empty=!es.length&&!extraN;
  h+='<section class="ev-g'+(sp?' gm-sp '+(uid==='@decret'?'gm-spd':'gm-spt'):'')+'"'+(empty?' data-x="1"':'')+'><button class="ev-gh" onclick="S._gaOpen[\''+E(uid)+'\']='+shut+';render()" aria-expanded="'+(!shut)+'"><span class="ev-gc">'+(shut?T('›',function(){return EV_IC.chev}):T('⌄',function(){return EV_IC.down}))+'</span><strong>'+E(title)+'</strong><span class="ev-gn">'+es.length+'</span>'+(extraN?'<span class="ev-gn gm-pl">+ '+extraN+' დაგეგმილი</span>':'')+'<span class="gm-ag-m">'+meta+'</span>'+btns+'</button>';
  if(!shut){
   if(empty)h+='<div class="gm-ga-x">'+(uid==='@decret'?'ამჟამად დეკრეტში არავინ არის. დეკრეტს „+ რეგისტრაცია“ ღილაკით არეგისტრირებთ — თუ პერიოდი დღევანდელ დღეს მოიცავს, თანამშრომლის სტატუსი თავად გახდება „დეკრეტში“, გრაფიკიდან და ტაბელიდან გამოვა.':'გათავისუფლებული თანამშრომელი არ არის.')+'</div>';
   else{h+='<div class="ev-list">'+es.map(function(e){return card(e,data[e.id]||{})}).join('');
    if(uid==='@decret')h+=pl.map(function(x){var a=x.a,n=DB(todayISO(),a.from);return card(x.e,{},['<span class="dec">დაგეგმილი დეკრეტი: '+F(a.from)+' – '+F(a.to)+'</span>','<span class="warn">იწყება '+n+' დღეში</span>','<span>სულ '+E(a.days||'')+' დღე</span>'].concat(a.reason?['<span>კომენტარი: '+E(a.reason)+'</span>']:[]))}).join('');
    h+='</div>'}}
  h+='</section>'});
 return h+'</div>'}
window.gmGaQ=function(v){S._gaQ=v;var q=String(v||'').trim().toLowerCase();try{document.querySelectorAll('.gm-ga .ev-g').forEach(function(sec){if(sec.getAttribute('data-x')){sec.style.display=q?'none':'';return}var any=0;sec.querySelectorAll('.ev-c.gm-ac').forEach(function(c){var m=/'employee','([^']+)'|decretInfo\('([^']+)'/.exec(c.getAttribute('onclick')||'');var e=m&&empOf(m[1]||m[2]);var ok=!q||(e&&hay(e).indexOf(q)>=0);c.style.display=ok?'':'none';if(ok)any++});sec.style.display=any||sec.querySelector('.ev-list')==null?'':'none'})}catch(e){}};
window.gmGaCsv=function(){try{var td=todayISO(),m=S.month||td.slice(0,7),adm=T(false,function(){return isAdmin()}),list=rows();
 var head=['ობიექტი','ობიექტის კოდი','სახელი, გვარი'].concat(adm?['პირადი ნომერი']:[]).concat(['თანამდებობა','სტატუსი','ტელეფონი','ელ.ფოსტა','დასაქმების თარიღი','დღეს','ნამუშევარი სთ ('+m+')','გეგმა სთ','შვებულება გამოყენებული','შვებულება დარჩა','ბიულეტენი','მოლოდინში განაცხადი','დეკრეტი — დასაწყისი','დეკრეტი — დასასრული','დეკრეტი — დარჩა დღე','ბოლო სამუშაო დღე','გათავისუფლების საფუძველი','გათავისუფლების დეტალები','GPS','რადიუსი (მ)']);
 var out=[head];list.forEach(function(e){var d=e.status==='active'?info(e,td,m):{},u=T(null,function(){return byId('units',e.unitId)})||{},x=e.status==='decret'?dec(e):{};
  out.push([T('',function(){return unitName(e.unitId)}),u.code||'',empName(e)].concat(adm?[e.pid||'']:[]).concat([T('',function(){return posName(e.positionId)}),stLabel(e),e.phone||'',e.email||'',e.hireDate||'',d.today||'',d.worked==null?'':d.worked,d.sched==null?'':d.sched,d.lu==null?'':d.lu,d.ll==null?'':d.ll,d.sick||'',d.pend||'',x.from||'',x.to||'',x.left==null?'':x.left,e.status==='terminated'?(e.terminatedAt||''):'',e.status==='terminated'?(e.termReason||''):'',e.status==='terminated'?termParts(e).join('; '):'',u.lat?(u.lat+', '+u.lng):'',u.radius||'']))});
 var csv='﻿'+out.map(function(r){return r.map(function(v){var s=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}).join(';')}).join('\r\n');
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='tanamshromlebi-'+m+'.csv';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000)}catch(e){toast('ექსპორტი ვერ მოხერხდა')}};
window.gmGaSt=function(k){S._gaSt=k;try{render()}catch(e){}};
/* V37: „სტრუქტურა“ ჩანართის ნაცვლად — ობიექტების და შტატების მართვა ფანჯარაში (ადმინი) */
window.gmGaStruct=function(t){t=t||S._gaStr||'units';S._gaStr=t;try{
 var act=T([],function(){return activeEmps()}),TY={org:'ორგანიზაცია',dept:'დეპარტამენტი',branch:'ფილიალი',wh:'საწყობი'},body;
 var tb='<div class="tabs" style="margin:6px 0 10px">'+[['units','ობიექტები'],['positions','შტატები']].map(function(x){return '<button class="'+(t===x[0]?'active':'')+'" onclick="gmGaStruct(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div>';
 if(t==='units')body=table(['კოდი','დასახელება','ტიპი','თანამშრ.','GPS','რადიუსი (მ)'],(col.units||[]).slice().sort(function(a,b){return String(a.code||'').localeCompare(String(b.code||''),undefined,{numeric:true})||String(a.name||'').localeCompare(String(b.name||''))}).map(function(u){return '<tr class="click" onclick="unitModal(\''+E(u.id)+'\')"><td class="num">'+E(u.code||'')+'</td><td><strong>'+E(u.name||'')+'</strong></td><td>'+E(TY[u.type]||u.type||'')+'</td><td class="r num">'+act.filter(function(e){return e.unitId===u.id}).length+'</td><td>'+(u.lat?'✓':'—')+'</td><td class="r num">'+E(u.radius||'')+'</td></tr>'}));
 else body=table(['შტატი','ობიექტი','რაოდ.','დანიშნ.','ვაკანსია','ხელფასი'],(col.positions||[]).map(function(p){var n=act.filter(function(e){return e.positionId===p.id}).length,v=(+p.count||0)-n;return '<tr class="click" onclick="posModal(\''+E(p.id)+'\')"><td><strong>'+E(p.name||'')+'</strong></td><td>'+E(T('',function(){return unitName(p.unitId)}))+'</td><td class="r num">'+E(p.count)+'</td><td class="r num">'+n+'</td><td class="r num">'+(v>0?'<span class="pill warn">'+v+'</span>':v<0?'<span class="pill bad">'+v+'</span>':'0')+'</td><td class="r num">'+(p.salary?E(T(p.salary,function(){return money(p.salary)})):'')+'</td></tr>'}));
 openModal('<h2>ობიექტები და შტატები</h2>'+tb+'<div class="row" style="margin:0 0 10px"><button class="btn primary" onclick="'+(t==='units'?'unitModal()':'posModal()')+'">'+(t==='units'?'+ ობიექტი':'+ შტატი')+'</button></div>'+body+'<div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">დახურვა</button></div>')
}catch(e){try{toast('ვერ გაიხსნა')}catch(_){}}};
function install(){if(window.__gmGa)return true;
 if(typeof V3SUB==='undefined'||typeof V3MAP==='undefined'||typeof V3SUB.people!=='function')return false;window.__gmGa=1;
 var _ps=V3SUB.people;V3SUB.people=function(){var a=_ps(),mg=typeof isMgr==='function'?isMgr:function(){return true};if(T(false,mg))return [['all','ერთიანი',mg]];/* V37: გუნდი, სია, სტრუქტურა მოხსნილია — მხოლოდ „ერთიანი“ */if(!a.some(function(t){return t[0]==='all'}))a.unshift(['all','ერთიანი',mg]);return a};
 V3MAP.all=function(){return view()};
 try{if(typeof V3TAB_IC!=='undefined'&&typeof EV_IC!=='undefined')V3TAB_IC.all=EV_IC.users}catch(e){}
 try{if(typeof S==='object'&&S&&S.view==='people')render()}catch(e){}
 return true}
if(!install()){var n=0,iv=setInterval(function(){if(install()||++n>120)clearInterval(iv)},250)}
})();

;(function(){/* V38 (Claude, 2026-12-08): თანამშრომლის ბარათის თავში „დეკრეტში გაშვება“ (აქტიურზე) — იხსნება იგივე დეკრეტის რეგისტრაცია
   ამ თანამშრომლით წინასწარ არჩეული; დეკრეტში მყოფზე — „დეკრეტი“ (ინფორმაცია, გააქტიურება, გათავისუფლება). */
window.gmDecret=function(id){try{regModal('decret');var s=document.getElementById('rg0');if(s){if(![].some.call(s.options,function(o){return o.value===id})){var o=document.createElement('option');o.value=id;o.textContent=typeof empName==='function'?empName(empOf(id)):id;s.appendChild(o)}s.value=id}}catch(e){try{toast('ვერ გაიხსნა')}catch(_){}}};
function add(){try{
 if(typeof S!=='object'||!S||S.view!=='employee'||typeof regModal!=='function'||typeof isMgr!=='function'||!isMgr())return;
 var id=S.param,e=typeof empOf==='function'?empOf(id):null;if(!e)return;
 var head=document.querySelector('.main .dossier > .page-head');if(!head)return;
 var want=e.status==='active'?'go':e.status==='decret'?'info':'',b=head.querySelector(':scope > .gm-dec');
 if(b&&b.getAttribute('data-k')===want+':'+id){var t=head.querySelector(':scope > .gm-term');if(t&&b.nextSibling!==t)head.insertBefore(b,t);return}
 if(b)b.remove();if(!want)return;
 b=document.createElement('button');b.type='button';b.className='btn gm-dec';b.setAttribute('data-k',want+':'+id);
 b.textContent=want==='go'?'დეკრეტში გაშვება':'დეკრეტი';
 b.setAttribute('onclick',want==='go'?"gmDecret('"+id+"')":"decretInfo('"+id+"')");
 var t=head.querySelector(':scope > .gm-term');if(t)head.insertBefore(b,t);else head.appendChild(b);
}catch(x){}}
try{var st=document.createElement('style');st.id='gm-dec-css';st.textContent='.dossier>.page-head>.gm-dec{margin-left:8px;color:#7e22ce;border-color:#d8b4fe}';document.head.appendChild(st)}catch(x){}
function start(){try{new MutationObserver(add).observe(document.body,{childList:true,subtree:true})}catch(x){}try{(window.__gmFns||[]).push(add)}catch(x){}add()}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();

;(function(){/* V40 (Claude, 2026-12-08): „პრობლემის დაფიქსირება“.
   ზედა პანელში, ლოგოს შემდეგ — ღილაკი „პრობლემა“. დაჭერისას ჯერ გვერდის სურათს იღებს (gm-shot.js, html2canvas-pro),
   მერე ხსნის ფორმას: სურათი (გადიდებით), აუცილებელი აღწერა, ავტომატური ინფორმაცია (გვერდი, თანამშრომელი, ობიექტი,
   დრო) და ტექნიკური დეტალები (მისამართი, მოწყობილობა, ეკრანი, ვერსია, ბოლო შეცდომები). „ადმინთან გაგზავნა“ ქმნის
   საკითხს საიტის საკითხებში (/gm-tickets/create, ტიპი „პრობლემის დაფიქსირება“, სურათით). ადმინის პანელში —
   ბლოკი „პრობლემის შეტყობინებები“: სია, სურათი, აღწერა, პასუხი, „მოგვარდა“ / „გაუქმება“. */
var TYPE='პრობლემის დაფიქსირება',VER=(window.__gmHr||'?');
var ERR=window.__gmErr=window.__gmErr||[];
function pushErr(t){try{t=String(t||'').replace(/\s+/g,' ').slice(0,220);if(!t)return;var d=new Date();ERR.push(('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)+' '+t);if(ERR.length>8)ERR.shift()}catch(e){}}
try{addEventListener('error',function(e){if(e&&e.message)pushErr(e.message+(e.filename?' @'+String(e.filename).replace(location.origin,'').split('?')[0]+':'+(e.lineno||0):''))});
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

/* ---------- ღილაკი ზედა პანელში ---------- */
function addBtn(){try{if(typeof S!=='object'||!S||!S.emp)return;
 var ms=document.querySelectorAll('.tb-mid');for(var i=0;i<ms.length;i++){var m=ms[i];if(m.querySelector(':scope > .gm-bug'))continue;
  var b=document.createElement('button');b.type='button';b.className='gm-bug';b.title='პრობლემის დაფიქსირება';b.setAttribute('aria-label','პრობლემის დაფიქსირება — ადმინისთვის შეტყობინება');
  b.innerHTML=IC_BUG+'<span>პრობლემა</span>';b.addEventListener('click',function(ev){ev.preventDefault();gmBugOpen(this)});
  var home=m.querySelector(':scope > .tb-home');if(home)m.insertBefore(b,home.nextSibling);else m.insertBefore(b,m.firstChild)}}catch(e){}}
function start(){try{new MutationObserver(addBtn).observe(document.body,{childList:true,subtree:true})}catch(e){}try{(window.__gmFns||[]).push(addBtn)}catch(e){}addBtn()}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);

/* ---------- ავტომატური ინფორმაცია ---------- */
function two(n){return ('0'+n).slice(-2)}
function nowStr(d){d=d||new Date();return two(d.getDate())+'.'+two(d.getMonth()+1)+'.'+d.getFullYear()+', '+two(d.getHours())+':'+two(d.getMinutes())}
function pageName(){var h=T('',function(){var x=document.querySelector('.main h1');return x&&x.innerText.trim()});
 if(T('',function(){return S.view})==='home')h='მთავარი';
 var tab=T('',function(){var a=document.querySelector('.main .v3tabs button.active, .main .tabs button.active');return a&&a.innerText.trim()});
 h=String(h||T('',function(){return S.view})||'—').replace(/\s+/g,' ');if(tab&&h.indexOf(tab)<0)h+=' › '+tab.replace(/\s+/g,' ');
 if(T('',function(){return S.view})==='employee'){var n=T('',function(){return empName(empOf(S.param))});if(n&&h.indexOf(n)<0)h='თანამშრომლის ბარათი › '+n}
 return h.slice(0,120)}
function unitStr(){return T('—',function(){if(S.workspace==='admin')return S.mgUnit?unitName(S.mgUnit):'ყველა ობიექტი';return unitName(S.emp.unitId)})}
function empStr(){return T('—',function(){var n=empName(S.emp),p=posName(S.emp.positionId);return n+(p?' ('+p+')':'')})}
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
 var inf=info(),img='';
 withTimeout(shot(),12000).then(function(d){img=d},function(e){pushErr('სურათი: '+(e&&e.message||e))}).then(function(){BUSY=false;if(btn)btn.classList.remove('busy');form(inf,img)})};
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

/* ---------- ადმინის პანელი: „პრობლემის შეტყობინებები“ ---------- */
var BUGS={at:0,list:null,loading:false,err:'',all:false};
var OPEN={pending:1,preparing:1,show_user:1};
function desc(t){t=String(t||'');var i=t.indexOf('\n\n— დამატებული ინფორმაცია —');return (i>=0?t.slice(0,i):t).trim()}
function ago(iso){var d=new Date(iso);if(isNaN(d))return '';var m=Math.round((Date.now()-d)/60000);if(m<1)return 'ახლახან';if(m<60)return m+' წთ წინ';var h=Math.round(m/60);if(h<24)return h+' სთ წინ';return nowStr(d)}
/* V43 (Claude, 2026-12-08): „პრობლემები“ — ცალკე გვერდი HR-ის ჩარჩოში (ზედა პანელი და გვერდითი მენიუ იგივე რჩება).
   სია: თითო შეტყობინება — ცალკე საკითხი, სტატუსის ფერით (ღია — ნარინჯისფერი, გამოსწორებული — მწვანე, გაუქმებული — ნაცრისფერი).
   დაჭერით იხსნება იმავე გვერდზე: სურათი, აღწერა, ინფორმაცია, მიმოწერა, პასუხი, „✓ გამოსწორებული“ / „გაუქმება“ / „ხელახლა გახსნა“.
   სერვერზე: „გამოსწორებული“ = საკითხის სტატუსი done (სამსახურებრივ ჩატში — „დასრულებულში“ გადადის).
   ადმინის პანელში სიის ნაცვლად — ერთი ღილაკი ამ გვერდზე. მენიუს პუნქტს gm-nav.js ამატებს (data-v="m:gmbugs"). */
try{var st43=document.createElement('style');st43.id='gm-bp-css';st43.textContent=''
 +'.gm-bp-link{display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;color:inherit;background:var(--surface,#fff);border:1px solid var(--line,#e5e7eb);border-radius:16px;padding:12px 14px;cursor:pointer;box-shadow:0 4px 14px rgba(30,20,70,.06)}'
 +'.gm-bp-link:hover{border-color:#c9bcf7}.gm-bp-li{width:42px;height:42px;border-radius:12px;background:#f4f0ff;color:#5b3fd9;display:grid;place-items:center;flex:0 0 auto}.gm-bp-li svg{width:22px;height:22px}'
 +'.gm-bp-lt{flex:1;min-width:0}.gm-bp-lt strong{display:block;font-size:15px}.gm-bp-lt small{display:block;font-size:12.5px;color:var(--muted,#6b7280);margin-top:2px}.gm-bp-arr{font-size:24px;color:var(--muted,#9ca3af);line-height:1}'
 +'.gm-bp-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}.gm-bp-tabs button{font:inherit;font-size:13.5px;font-weight:700;height:38px;padding:0 14px;border-radius:999px;border:1px solid var(--line,#e5e7eb);background:var(--surface,#fff);color:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:7px}'
 +'.gm-bp-tabs button b{font-size:12px;min-width:20px;height:20px;padding:0 6px;border-radius:999px;background:rgba(120,110,150,.14);display:inline-grid;place-items:center}'
 +'.gm-bp-tabs button.on{color:#fff;border-color:transparent}.gm-bp-tabs button.on b{background:rgba(255,255,255,.25)}'
 +'.gm-bp-tabs .on.t-all{background:#6d4ae0}.gm-bp-tabs .on.t-o{background:#d97706}.gm-bp-tabs .on.t-d{background:#16a34a}.gm-bp-tabs .on.t-c{background:#6b7280}'
 +'.gm-bp-list{display:grid;gap:10px}'
 +'.gm-bp-card{position:relative;display:flex;gap:12px;align-items:center;width:100%;text-align:left;font:inherit;color:inherit;border-radius:16px;padding:12px 12px 12px 16px;cursor:pointer;border:1px solid var(--line,#e5e7eb);background:var(--surface,#fff);overflow:hidden;transition:transform .12s,box-shadow .12s}'
 +'.gm-bp-card:before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px}'
 +'.gm-bp-card:hover{box-shadow:0 6px 18px rgba(30,20,70,.10)}.gm-bp-card:active{transform:scale(.99)}'
 +'.gm-bp-card.s-o{background:rgba(245,158,11,.08);border-color:rgba(245,158,11,.38)}.gm-bp-card.s-o:before{background:#f59e0b}'
 +'.gm-bp-card.s-d{background:rgba(22,163,74,.08);border-color:rgba(22,163,74,.38)}.gm-bp-card.s-d:before{background:#16a34a}'
 +'.gm-bp-card.s-c{background:rgba(107,114,128,.07);border-color:rgba(107,114,128,.3);opacity:.85}.gm-bp-card.s-c:before{background:#9ca3af}'
 +'.gm-bp-card.unread strong:after{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#7c3aed;margin-left:7px;vertical-align:middle}'
 +'.gm-bp-card.flash{animation:gmBpFlash 2.4s ease}@keyframes gmBpFlash{0%,40%{box-shadow:0 0 0 4px rgba(22,163,74,.45)}100%{box-shadow:none}}'
 +'.gm-bp-card .gm-bth{width:64px;height:64px}.gm-bp-card .gm-bb strong{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:14.5px}'
 +'.gm-bp-card.s-d .gm-bb strong{color:#166534}'
 +'.gm-bs.d{background:#16a34a;color:#fff}.gm-bs.o{background:#fef3c7;color:#92400e}'
 +'.gm-bp-top{margin:0 0 12px}.gm-bp-back{display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 14px 0 10px;border-radius:12px;border:0;background:var(--accent-soft,#efeaf9);color:var(--accent,#6d4fd1);font:inherit;font-size:14px;font-weight:700;cursor:pointer}.gm-bp-back svg{width:18px;height:18px}'
 +'.gm-bp-det{background:var(--surface,#fff);border:1px solid var(--line,#e5e7eb);border-top:6px solid #f59e0b;border-radius:18px;padding:16px 18px 18px;box-shadow:0 6px 22px rgba(30,20,70,.06)}'
 +'.gm-bp-det.s-d{border-top-color:#16a34a}.gm-bp-det.s-c{border-top-color:#9ca3af}'
 +'.gm-bp-dh{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.gm-bp-dh h1{margin:0;font-size:21px;flex:0 1 auto}'
 +'.gm-bp-who{color:var(--muted,#6b7280);font-size:13.5px;margin:4px 0 14px}'
 +'.gm-bp-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:18px}@media(max-width:860px){.gm-bp-grid{grid-template-columns:1fr}}'
 +'.gm-bp-grid .gm-bugs-shot img{max-height:420px}'
 +'.gm-bp-lbl{font-weight:700;font-size:13.5px;margin:0 0 6px}.gm-bp-note{font-size:13px;color:var(--muted,#6b7280);margin-top:8px}'
 +'.gm-bp-det .gm-bmsg{background:rgba(120,110,150,.08)}';
 document.head.appendChild(st43)}catch(e){}
var PG={tab:'o',flash:null,draft:'',busy:false,err:''};/* V80: სია იხსნება „ღია“ ჩანართზე */
/* გახსნილი პრობლემა = S.param (ისე, როგორც სხვა გვერდებზე): მენიუდან შესვლა სიას ხსნის, განახლება — იმავე პრობლემას */
function curId(){try{return S.view==='gmbugs'&&S.param!=null&&S.param!==''?String(S.param):null}catch(e){return null}}
function setCur(id){try{S.param=id==null?null:String(id)}catch(e){}}
function stKey(s){return OPEN[s]?'o':(s==='cancel'?'c':'d')}
var ST_NAME={o:'ღია',d:'გამოსწორებული',c:'გაუქმებული'};
function stPill(s){var k=stKey(s);return '<span class="gm-bs '+k+'">'+(k==='d'?'✓ ':'')+ST_NAME[k]+'</span>'}
function isAdm(){try{return typeof role==='function'&&role()==='admin'}catch(e){return false}}
function load(force){if(BUGS.loading||(!force&&BUGS.list&&Date.now()-BUGS.at<30000))return;BUGS.loading=true;
 fetch('/gm-tickets/full?bugs=1&id=0',{credentials:'same-origin',cache:'no-store'}).then(function(r){return r.ok?r.json():Promise.reject(r.status)}).then(function(d){CSRF=d.csrf||CSRF;BUGS.list=(d.issues||[]).filter(function(x){return x.title===TYPE}).sort(function(a,b){return String(b.createdAt).localeCompare(String(a.createdAt))});BUGS.err=''})
 .catch(function(e){BUGS.err='ვერ ჩაიტვირთა ('+(e&&e.message||e)+')'}).then(function(){BUGS.at=Date.now();BUGS.loading=false;
  try{window.__gmBugOpen=(BUGS.list||[]).filter(function(x){return OPEN[x.status]}).length}catch(e){}badge();paint()})}
function first(x){return (x.messages||[])[0]||{}}
function infoRows(t){t=String(t||'');var i=t.indexOf('\n\n— დამატებული ინფორმაცია —');return i>=0?t.slice(i).split('\n').slice(3).map(function(l){var k=l.indexOf(': ');return k>0?[l.slice(0,k),l.slice(k+2)]:null}).filter(Boolean):[]}
/* ადმინის პანელი: ერთი ღილაკი გვერდზე */
function section(){var L=BUGS.list,open=L?L.filter(function(x){return OPEN[x.status]}).length:0;
 return '<button type="button" class="gm-bp-link" data-bp-go="1"><span class="gm-bp-li">'+IC_BUG+'</span><span class="gm-bp-lt"><strong>პრობლემები</strong><small>'
  +(!L?(BUGS.err?E(BUGS.err):'იტვირთება…'):(open?open+' ღია':'ღია არ არის')+' · სულ '+L.length)+'</small></span>'+(open?'<span class="gm-bc">'+open+'</span>':'')+'<span class="gm-bp-arr">›</span></button>'}
/* გვერდი */
function card(x){var f=first(x),k=stKey(x.status),d=desc(f.text).split('\n')[0];
 return '<button type="button" class="gm-bp-card s-'+k+(x.unread?' unread':'')+(String(PG.flash)===String(x.id)?' flash':'')+'" data-bp-open="'+E(x.id)+'">'
  +(f.img?'<img class="gm-bth" alt="" loading="lazy" src="'+E(f.img)+'">':'<span class="gm-bth">'+IC_BUG+'</span>')
  +'<span class="gm-bb"><strong>'+E(d||'(აღწერის გარეშე)')+'</strong><span>'+E(f.name||'')+(f.place?' · '+E(f.place):'')+'</span><span>№'+E(x.id)+' · '+E(ago(x.createdAt))+'</span></span>'+stPill(x.status)+'</button>'}
function listHTML(){var L=BUGS.list;
 var h='<div class="page-head"><h1>პრობლემები</h1></div>';
 if(!L)return h+'<div class="gm-bempty">'+(BUGS.err?E(BUGS.err)+' <button type="button" class="gm-bmore" data-bp="reload">თავიდან ცდა</button>':'იტვირთება…')+'</div>';
 var n={all:L.length,o:0,d:0,c:0};L.forEach(function(x){n[stKey(x.status)]++});
 h+='<div class="gm-bp-tabs">'+[['all','ყველა'],['o','ღია'],['d','გამოსწორებული'],['c','გაუქმებული']].map(function(t){return '<button type="button" class="'+(PG.tab===t[0]?'on ':'')+'t-'+t[0]+'" data-bp-tab="'+t[0]+'">'+t[1]+' <b>'+n[t[0]]+'</b></button>'}).join('')+'</div>';
 var ord={o:0,d:1,c:2},rows=L.filter(function(x){return PG.tab==='all'||stKey(x.status)===PG.tab}).slice().sort(function(a,b){return (ord[stKey(a.status)]-ord[stKey(b.status)])||String(b.createdAt).localeCompare(String(a.createdAt))});
 if(!L.length)return h+'<div class="gm-bempty">შეტყობინება ჯერ არ შემოსულა. თანამშრომლები ზედა პანელის „პრობლემა“ ღილაკით აგზავნიან.</div>';
 if(!rows.length)return h+'<div class="gm-bempty">'+(PG.tab==='o'?'ღია პრობლემა არ არის.':'ამ სტატუსით საკითხი არ არის.')+'</div>';
 return h+'<div class="gm-bp-list">'+rows.map(card).join('')+'</div>'}
function detailHTML(x){var ms=x.messages||[],f=ms[0]||{},t=String(f.text||''),rows=infoRows(t),k=stKey(x.status),dis=PG.busy?' disabled':'';
 var last=null;for(var i=ms.length-1;i>0;i--){if(ms[i]&&ms[i].text){last=ms[i];break}}
 return '<div class="gm-bp-top"><button type="button" class="gm-bp-back" data-bp="back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>ყველა პრობლემა</button></div>'
  +'<div class="gm-bp-det s-'+k+'"><div class="gm-bp-dh"><h1>პრობლემა №'+E(x.id)+'</h1>'+stPill(x.status)+'</div>'
  +'<div class="gm-bp-who">'+E(f.name||'')+(f.place?' · '+E(f.place):'')+' · '+E(ago(f.at||x.createdAt))+'</div>'
  +'<div class="gm-bp-grid"><div class="gm-bp-col">'
  +(f.img?'<div class="gm-bugs-shot"><img alt="ეკრანის სურათი" src="'+E(f.img)+'" data-bp-img="'+E(f.img)+'"><button type="button" class="gm-bugs-exp" data-bp-img="'+E(f.img)+'" aria-label="გადიდება">'+IC_EXP+'</button></div>':'<div class="gm-bugs-warn">სურათი არ დაერთო.</div>')
  +'</div><div class="gm-bp-col">'
  +'<div class="gm-bp-lbl">აღწერა</div><div class="gm-bmsg">'+E(desc(t)||'—')+'</div>'
  +(rows.length?'<div class="gm-bugs-inf"><h3>'+IC_INFO+'დამატებული ინფორმაცია</h3>'+kv(rows.slice(0,4))+(rows.length>4?'<details class="gm-bugs-det"><summary>ტექნიკური დეტალები</summary>'+kv(rows.slice(4))+'</details>':'')+'</div>':'')
  +(ms.length>1?'<div class="gm-bp-lbl">მიმოწერა</div>'+ms.slice(1).map(function(m){return '<div class="gm-bmsg"><small>'+E(m.name||'')+' · '+E(ago(m.at))+'</small>'+E(m.text||'')+(m.img?'<img alt="" src="'+E(m.img)+'" data-bp-img="'+E(m.img)+'">':'')+'</div>'}).join(''):'')
  +'<label class="gm-bugs-lb" for="gm-bp-r">პასუხი თანამშრომელს</label><textarea id="gm-bp-r" class="gm-bugs-ta" style="min-height:70px" placeholder="მაგ.: გამოსწორდა, გვერდი განაახლეთ.">'+E(PG.draft)+'</textarea>'
  +(PG.err?'<div class="gm-bugs-err">'+E(PG.err)+'</div>':'')
  +'<div class="gm-bacts">'+(k==='o'?'<button type="button" class="ok" data-bp="fix"'+dis+'>✓ გამოსწორებული</button><button type="button" class="rep" data-bp="rep"'+dis+'>პასუხის გაგზავნა</button><button type="button" data-bp="cancel"'+dis+'>გაუქმება</button>'
   :'<button type="button" class="rep" data-bp="rep"'+dis+'>პასუხის გაგზავნა</button><button type="button" data-bp="reopen"'+dis+'>ხელახლა გახსნა</button>')+'</div>'
  +(k!=='o'?'<div class="gm-bp-note">'+(k==='d'?'გამოსწორებულად არის მონიშნული. თანამშრომელი ამას „საკითხებში“ ხედავს.':'გაუქმებულია.')+'</div>':'')
  +'</div></div></div>'}
function pageInner(){var id=curId();if(id){var x=(BUGS.list||[]).find(function(i){return String(i.id)===id});if(x)return detailHTML(x);if(!BUGS.list)return '<div class="gm-bempty">იტვირთება…</div>';setCur(null)}return listHTML()}
function pageView(){if(!isAdm())return '<div class="page-head"><h1>პრობლემები</h1></div><div class="gm-bempty">ეს გვერდი მხოლოდ ადმინისტრატორისთვისაა.</div>';
 load(false);return '<div id="gm-bugpage">'+pageInner()+'</div>'}
function paint(){var box=document.getElementById('gm-bugs');if(box)box.innerHTML=section();
 var pg=document.getElementById('gm-bugpage');if(pg){var ta=document.getElementById('gm-bp-r');if(ta)PG.draft=ta.value;pg.innerHTML=pageInner()}}
function openBug(id){setCur(id);PG.err='';PG.draft='';paint();try{window.scrollTo(0,0)}catch(e){}
 var x=(BUGS.list||[]).find(function(i){return String(i.id)===String(id)});if(x&&x.unread){post(x.id+'/seen',{}).then(function(){x.unread=false}).catch(function(){})}}
function act(x,steps,okMsg){if(PG.busy)return;PG.busy=true;PG.err='';paint();
 steps.reduce(function(p,s){return p.then(function(){return post(x.id+'/'+s[0],s[1])})},Promise.resolve())
 .then(function(){PG.busy=false;PG.draft='';try{toast(okMsg)}catch(e){}if(steps.some(function(s){return s[0]==='status'})){PG.flash=x.id;setCur(null);try{window.scrollTo(0,0)}catch(e){}setTimeout(function(){PG.flash=null;paint()},2600)}load(true)})
 .catch(function(e){PG.busy=false;PG.err='ვერ შესრულდა ('+(e&&e.message||'შეცდომა')+'). სცადეთ თავიდან.';paint()})}
document.addEventListener('input',function(e){if(e.target&&e.target.id==='gm-bp-r'){PG.draft=e.target.value;e.target.classList.remove('bad')}});
document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('[data-bp],[data-bp-open],[data-bp-tab],[data-bp-img],[data-bp-go]');if(!t)return;
 if(t.hasAttribute('data-bp-go')){try{window.go('gmbugs')}catch(x){}return}
 if(!t.closest('#gm-bugpage'))return;
 if(t.hasAttribute('data-bp-img')){viewer(t.getAttribute('data-bp-img'));return}
 if(t.hasAttribute('data-bp-tab')){PG.tab=t.getAttribute('data-bp-tab');paint();return}
 if(t.hasAttribute('data-bp-open')){openBug(t.getAttribute('data-bp-open'));return}
 var a=t.getAttribute('data-bp');if(a==='back'){setCur(null);PG.err='';paint();try{window.scrollTo(0,0)}catch(z){}return}if(a==='reload'){load(true);return}
 var x=(BUGS.list||[]).find(function(i){return String(i.id)===curId()});if(!x)return;
 var v=(PG.draft||'').trim(),need=function(){var ta=document.getElementById('gm-bp-r');if(ta){ta.classList.add('bad');ta.focus()}};
 if(a==='rep'){if(!v)return need();act(x,[['message',{message:v}]],'პასუხი გაიგზავნა')}
 else if(a==='fix'){act(x,(v?[['message',{message:v}]]:[]).concat([['status',{status:'done'}]]),'გამოსწორებულად მოინიშნა')}
 else if(a==='cancel'){act(x,(v?[['message',{message:v}]]:[]).concat([['status',{status:'cancel'}]]),'გაუქმდა')}
 else if(a==='reopen'){act(x,(v?[['message',{message:v}]]:[]).concat([['status',{status:'pending'}]]),'ხელახლა გაიხსნა')}});
/* მენიუს პუნქტის რიცხვი (ღია პრობლემები) — მენიუ /hr-menu iframe-შია */
function badge(){try{var n=+window.__gmBugOpen||0;[].forEach.call(document.querySelectorAll('iframe'),function(f){var src=f.getAttribute('src')||'';if(src.indexOf('/hr-menu')!==0)return;
  if(!f.__gmBugHook){f.__gmBugHook=1;f.addEventListener('load',function(){setTimeout(badge,50)})}
  var dd=f.contentDocument,a=dd&&dd.querySelector('a.gn-i[data-v="m:gmbugs"]');if(!a)return;var c=a.querySelector('.gm-bp-n');
  if(!n){if(c)c.remove();return}if(!c){c=dd.createElement('span');c.className='gm-bp-n';c.style.cssText='margin-left:auto;min-width:22px;height:22px;padding:0 7px;border-radius:999px;background:#ef4444;color:#fff;font-size:12px;font-weight:800;display:inline-grid;place-items:center;line-height:1';var p=a.querySelector('.gn-p');a.insertBefore(c,p||null)}c.textContent=n})}catch(e){}}
setInterval(badge,3000);
function install(){if(window.__gmBugAdm)return true;if(typeof EXTRA_VIEWS!=='object'||typeof EXTRA_VIEWS.admin!=='function')return false;window.__gmBugAdm=1;
 var _av=EXTRA_VIEWS.admin;EXTRA_VIEWS.admin=function(){var h=_av.apply(this,arguments);try{if(typeof h==='string'&&isAdm()){load(false);var box='<div id="gm-bugs" class="gm-bugs">'+section()+'</div>',k=h.indexOf('</h1></div>');h=k>=0?h.slice(0,k+11)+box+h.slice(k+11):box+h}}catch(e){}return h};
 EXTRA_VIEWS.gmbugs=pageView;
 try{var _go=go,ng=function(v){try{if(v==='gmbugs')PG.tab='o'}catch(e){}return _go.apply(this,arguments)};window.go=ng;go=ng}catch(e){}
 try{V3TITLE.gmbugs='პრობლემები'}catch(e){}
 try{ICONS.gmbugs=IC_BUG}catch(e){}
 try{if(typeof GICONS!=='undefined')GICONS.gmbugs=IC_BUG}catch(e){}
 try{MGMT_VIEWS.add('gmbugs')}catch(e){}
 try{SEC_COL.gmbugs=['#7C5CF0','#F97316']}catch(e){}
 try{if(S&&(S.view==='admin'||S.view==='gmbugs'))render()}catch(e){}return true}
if(!install()){var n=0,iv=setInterval(function(){if(install()||++n>120)clearInterval(iv)},250)}
/* ადმინს რიცხვი მენიუსთვის: გვერდის გახსნისას ერთხელ, მერე 5 წუთში ერთხელ */
(function(){var k=0,iv=setInterval(function(){try{if(typeof S==='object'&&S&&S.me&&S.emp){clearInterval(iv);if(isAdm()){load(false);setInterval(function(){if(!document.hidden)load(true)},300000)}}}catch(e){}if(++k>240)clearInterval(iv)},500)})();
})();
;(function(){/* V43 (Claude, 2026-12-08): სამსახურებრივი ჩატის საკითხის ფანჯარა (#ghr-workchat-issue-frame, new-workchat.js)
   მთელ ეკრანს ფარავდა — ზედა პანელი და გვერდითი მენიუ ქრებოდა. ახლა მხოლოდ შიგთავსის ადგილს იკავებს: ზედა პანელის ქვემოთ,
   მენიუს მარჯვნივ (და ტელეფონზე ქვედა მენიუს ზემოთ), ისე როგორც ყველა სხვა გვერდი. ფანჯრის ქვეშ გვერდი არ სქროლდება. */
try{var st=document.createElement('style');st.id='gm-if-css';st.textContent='#ghr-workchat-issue-frame{top:var(--gmif-t,0px)!important;left:var(--gmif-l,0px)!important;right:var(--gmif-r,0px)!important;bottom:var(--gmif-b,0px)!important;width:auto!important;height:auto!important;border-top:1px solid var(--line,#e5e7eb)}html.gm-if-open,html.gm-if-open body{overflow:hidden!important}';document.head.appendChild(st)}catch(e){}
var last='',sy=null,R=document.documentElement;
function fit(){try{var f=document.getElementById('ghr-workchat-issue-frame');
 if(!f){if(sy!==null){R.classList.remove('gm-if-open');var y=sy;sy=null;last='';setTimeout(function(){try{window.scrollTo(0,y)}catch(e){}},30)}return}
 if(sy===null){sy=window.scrollY||0;R.classList.add('gm-if-open');try{window.scrollTo(0,0)}catch(e){}}
 var top=0;[document.querySelector('.dtop'),document.querySelector('.main .topbar')].forEach(function(el){if(!el||!el.offsetHeight)return;var b=el.getBoundingClientRect();if(b.bottom>top)top=b.bottom});
 var m=document.querySelector('.main'),l=0,r=0;if(m){var mb=m.getBoundingClientRect();l=Math.max(0,mb.left);r=Math.max(0,R.clientWidth-mb.right)}
 var bb=document.querySelector('.bottombar'),b=0;if(bb&&bb.offsetHeight&&getComputedStyle(bb).display!=='none'){b=Math.max(0,window.innerHeight-bb.getBoundingClientRect().top)}
 var v=[top,l,r,b].map(function(n){return Math.round(n)+'px'}),key=v.join(' ');if(key===last)return;last=key;
 R.style.setProperty('--gmif-t',v[0]);R.style.setProperty('--gmif-l',v[1]);R.style.setProperty('--gmif-r',v[2]);R.style.setProperty('--gmif-b',v[3])}catch(e){}}
setInterval(fit,200);addEventListener('resize',function(){last='';fit()});
})();

/* V50 (Claude, 2026-12-09): რეპორტები → შვებულების გეგმა: ცხრილში ყოველ დღეზე ჩანს
   გასულ დღეებზე — რა მოხდა (იმუშავა / დააგვიანა / გააცდინა / ისვენებდა / შვებულება),
   მომავალ დღეებზე — რა აქვს დაგეგმილი (დილა / საღამო / დამატებითი / ისვენებს / შვებულება). */
;(function(){
var st=document.createElement('style');st.textContent=
'.lc-t td.gh{font-size:12px;font-weight:700;text-align:center;vertical-align:middle;line-height:1;cursor:pointer;padding:0}'+
'.lc-t td.gh-w,.lc-t td.gh-x,.lc-t td.gh-ps,.lc-t td.gh-pm,.lc-t td.gh-pp{background:#E3F4E8!important;color:#3E8E5E}'+
'.lc-t td.gh-pp{background:#F1F9F3!important}'+
'.lc-t td.gh-ps{background:#FFF6DF!important;color:#C8922A!important}'+
'.lc-t td.gh-pm{background:#EEEFFB!important;color:#5A5FB8!important}'+
'.lc-t td.gh i{display:block;font-style:normal;font-size:14px;line-height:1.1}'+
'.lc-t td.gh small{display:block;font-size:9px;font-weight:600;opacity:.85;margin-top:1px;letter-spacing:-.2px}'+
'.gh-att{background:#F3F9F5;border:1px solid #D8EEDF;border-radius:12px;padding:10px;margin:8px 0}'+
'.gh-att .gh-tm{display:flex;gap:10px;margin:8px 0}.gh-att label{flex:1;font-size:13px;color:#555}.gh-att input{display:block;width:100%;margin-top:3px;padding:8px;border:1px solid #D9D6E6;border-radius:9px;font-size:15px}'+
'.gh-att .gh-ab,.gh-yn .gh-ab{display:flex;gap:8px;flex-wrap:wrap}'+
'.gh-yn .gh-ab{margin-top:12px}.gh-yn .gh-ab .btn{flex:1;min-height:44px;font-size:16px}.gh-yn .gh-in{font-size:15px}'+
'.gh-pk h2{margin:0 0 2px}.gh-pk .gh-in{font-size:13px;background:#F6F5FA;border-radius:10px;padding:8px 10px;margin:8px 0}'+
'.gh-pk .gh-ops{display:grid;gap:8px;margin-top:10px}'+
'.gh-pk .gh-op{display:flex;align-items:center;gap:10px;width:100%;padding:11px 12px;border-radius:12px;border:1.5px solid #E6E3F0;background:#fff;font-size:15px;text-align:left;cursor:pointer}'+
'.gh-pk .gh-op i{font-style:normal;width:30px;height:30px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;font-size:16px;flex:none}'+
'.gh-pk .gh-op small{margin-left:auto;color:#8A86A0;font-size:13px}'+
'.gh-pk .gh-op.on{border-color:#7B6FD0;background:#F5F3FD}'+
'.gh-pk .gh-op.m i{background:#FFF6DF;color:#C8922A}.gh-pk .gh-op.e i{background:#EEEFFB;color:#5A5FB8}.gh-pk .gh-op.x i{background:#E3F4E8;color:#3E8E5E}.gh-pk .gh-op.r i{background:#F3F2F7;color:#9E9AB2}.gh-pk .gh-op.v i{background:#ECE8FB;color:#6B5FC4}'+
'.lc-t td.gh-l,.lc-t td.gh-a{background:#FBE4E4!important;color:#C2565A}'+
'.lc-t td.gh-r,.lc-t td.gh-o{background:#FAFAFC!important;color:#B9B6C8}'+
/* V70: ნამუშევარ დღეზე ჩანს დილის/საღამოს ცვლა იყო, ვინც ახლა სამსახურშია — ლურჯად */
'.lc-t td.gh-ks i{color:#C8922A}.lc-t td.gh-km i{color:#5A5FB8}.lc-t td.gh-kp i{color:#3E8E5E}'+
'.lc-t td.gh-now{background:#D6E6FF!important;color:#1D4ED8!important;box-shadow:inset 0 0 0 2px #3B82F6}.lc-t td.gh-now i{color:#1D4ED8!important}'+
'.lc-t td.gh-now small{opacity:1;font-weight:800;animation:ghNow 1.6s ease-in-out infinite}@keyframes ghNow{50%{opacity:.35}}'+
'.lc-t td.lc-x{background:#ECE8FB!important;background-image:none!important;color:#6B5FC4!important;font-size:11px;font-weight:700;text-align:center;vertical-align:middle}'+
'.lc-t td.lc-x.pending,.lc-t td.lc-x.proposed{box-shadow:inset 0 0 0 1.5px #B7ADEB}'+
'.lc-t tr.gh-grp th{background:#F4F2FA!important;text-align:left;padding:10px 0 6px;border:0}'+
'.lc-t tr.gh-grp th span{position:sticky;left:0;display:inline-block;padding:3px 12px;border-radius:999px;background:#E9E5F8;color:#4A3F99;font-size:13px;font-weight:700;white-space:nowrap}'+
'.lc-t tr.gh-grp{cursor:pointer}.lc-t tr.gh-grp .gh-car{display:inline-block;font-style:normal;margin-right:6px;transition:transform .15s}.lc-t tr.gh-grp.gh-shut .gh-car{transform:rotate(-90deg)}'+
'.lc-t tr.gh-grp th small{font-weight:500;color:#7A72B8;margin-left:6px}'+
'.lc-t tr.gh-grp th small.gh-bad{color:#fff;background:#DC2626;border-radius:999px;padding:2px 8px;font-weight:700;font-size:11px;margin-left:8px}'+
'.lc-t td.gh-away{background:#FFEBD6!important;color:#B45309!important;box-shadow:inset 0 0 0 1px #F59E0B}.lc-t td.gh-away i,.lc-t td.gh-away small{color:#B45309!important;opacity:1}'+
'.lc-t tr.gh-gst th{background:#FFF7ED!important;color:#9A3412;font-weight:700}.lc-t tr.gh-gst th small{display:block;font-size:10px;font-weight:600;color:#B45309}'+
'.lc-t td.gh-gin{background:#FFF7ED!important;color:#B45309!important;box-shadow:inset 0 0 0 2px #F59E0B!important}.lc-t td.gh-gin i,.lc-t td.gh-gin small{color:#B45309!important;opacity:1}'+
'.lc-t tr.gh-gst td{background:#FFFBF5!important}.lc-t tr.gh-gst td.gh-gd{box-shadow:inset 0 0 0 2px #F59E0B!important}'+
'.lc-t tr.gh-cvr th{font-size:11px;font-weight:700;color:#B42318;background:#FFF5F5!important;white-space:nowrap;padding-top:3px;padding-bottom:3px}'+
'.lc-t tr.gh-cvr td{height:22px;padding:0!important;border:0;background:#FFF5F5!important}'+
'.lc-t tr.gh-cvr td.gh-cv.bad{background:#DC2626!important;color:#fff;font-size:11px;font-weight:800;text-align:center;vertical-align:middle;cursor:pointer;border-radius:5px;box-shadow:inset 0 0 0 1px #FFF5F5}'+
'.lc-t td.gh-flash{animation:ghFlash 1.1s ease-out 3}@keyframes ghFlash{0%{box-shadow:inset 0 0 0 3px #16A34A,0 0 0 4px rgba(22,163,74,.45)}100%{box-shadow:inset 0 0 0 3px rgba(22,163,74,0),0 0 0 4px rgba(22,163,74,0)}}'+
'.lc-lg .gh-k{display:inline-flex;align-items:center;gap:4px;margin-right:10px;white-space:nowrap}'+
'.lc-lg .gh-k b{display:inline-block;min-width:20px;height:20px;line-height:20px;border-radius:5px;text-align:center;font-size:12px}'+
'.gh-note{font-size:13px;color:#6B6880;margin:4px 0 8px}'+
/* ზედა რიცხვები და სახელების სვეტი ადგილზე რჩება სქროლისას: ცხრილი საკუთარ ჩარჩოში სქროლავს */
'.lc-w .lc-sc{max-height:calc(100vh - 150px);overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}'+
'@media (max-width:760px){.lc-w .lc-sc{max-height:calc(100dvh - 230px)}}'+
'.lc-w.gh-fit .lc-sc{max-height:none!important;overflow:visible!important}'+
'.lc-w.gh-fit{overflow:visible!important}'+
'.lc-w.gh-fit .lc-t thead th{top:var(--gh-top,0px)}'+
'.lc-t thead th{position:sticky!important;top:0;z-index:4;background-color:#F4F2FA!important;box-shadow:0 1px 0 #E6E3F0}'+
'.lc-t thead th.lc-n{left:0;z-index:6}'+
'.lc-t tbody th.lc-n{position:sticky;left:0;z-index:2}'+
'.lc-t tr.gh-grp th{position:static}'+
/* კვირების გამყოფი: ორშაბათიდან ახალი კვირა იწყება */
'.lc-t td.gh-wk,.lc-t th.gh-wk{border-left:3px solid #B9AEE6!important}'+
'.lc-t thead th small.gh-dw{display:block;font-size:9px;font-weight:600;color:#8E88B0;margin-top:1px}'+
'.lc-t thead th.gh-we small.gh-dw{color:#C2565A}'+
'.lc-t tbody tr[data-emp] th.lc-n{cursor:pointer}'+
'@media (hover:hover){.lc-t tbody tr[data-emp]:hover>*{box-shadow:inset 0 0 0 999px rgba(123,111,208,.08)}}'+
'.lc-t tbody tr.gh-sel>*{box-shadow:inset 0 0 0 999px rgba(123,111,208,.16),inset 0 2px 0 #7B6FD0,inset 0 -2px 0 #7B6FD0!important}'+
'.lc-t tbody tr.gh-sel th.lc-n{color:#3F3590;font-weight:700}';
(document.head||document.documentElement).appendChild(st);
function ready(){try{return typeof lvcalView==='function'&&typeof col==='object'&&col&&Array.isArray(col.shifts)&&typeof S==='object'}catch(e){return false}}
function install(){if(!ready()){setTimeout(install,300);return}if(window.__gmHist)return;window.__gmHist=1;
 var orig=lvcalView;
 window.lvcalView=function(){var html=orig.apply(this,arguments);var st=window.__gmLcSt||save();window.__gmLcSt=st;try{html=paint(html)}catch(e){try{console.warn('gm-hist',e)}catch(x){}}
  /* V80: ერთ მოქმედებაზე გვერდი რამდენჯერმე იხატება; ადგილს ვიმახსოვრებთ პირველი დახატვისას და ვაბრუნებთ ბოლოს — აქამდე მეორე დახატვა უკვე განულებულ ადგილს იმახსოვრებდა და ცხრილი თავში ბრუნდებოდა */
  var done=function(){if(window.__gmLcSt!==st)return;window.__gmLcSt=null;restore(st)};
  try{Promise.resolve().then(done)}catch(e){}setTimeout(done,0);return html};
 try{lvcalView=window.lvcalView}catch(e){}
 window.gmShiftPick=function(id,d){try{if(window.__gmSelEmp!==id)gmSelRow(id);if(!(isAdmin()||isMgr())||d<gmEditFrom()){gmHistTap(id,d);return}
  var e=empOf(id),td=todayISO(),cur='';try{cur=(shiftAt(id,d)||{}).scheduleId||''}catch(x){}
  /* V81: სია მოკლეა — დილა 09:00–18:00, დამატებითი 12:00–21:00, საღამო 16:30–01:30, შვებულება, დასვენება; დანარჩენი ცვლები სიიდან ამოღებულია */
  var all=col.schedules||[],pick=function(sid,st,en){return all.find(function(o){return o.id===sid})||all.find(function(o){return o.start===st&&o.end===en})||null};
  var curSc=cur?all.find(function(o){return o.id===cur}):null;
  var opts=[[pick('s_m','09:00','18:00'),'m','\u2600\uFE0E','დილის ცვლა'],[pick('s_n','12:00','21:00'),'x','+','დამატებითი ცვლა'],[pick('s_e','16:30','01:30'),'e','\u263E','საღამოს ცვლა']].filter(function(x){return x[0]});
  var isOn=function(o){return !!curSc&&(curSc.id===o.id||curSc.start===o.start&&curSc.end===o.end)};
  var odd=curSc&&!opts.some(function(x){return isOn(x[0])});
  var info=window.__gmHistTip&&window.__gmHistTip[id+'|'+d];
  var h='<div class="gh-pk"><h2>'+esc(empName(e))+'</h2><p class="small muted">'+(typeof DOWS!=='undefined'?DOWS[dow(d)]+' ':'')+fmt(d)+'</p>'+
   (d<=td&&info?'<div class="gh-in">'+esc(info.replace(/^[^·]*·\s*/,''))+'</div>':'')+(d<=td?gmAttBox(id,d):'')+(odd?'<p class="small muted">ახლა უწერია: '+esc((curSc.start||'')+'–'+(curSc.end||''))+'</p>':'')+'<div class="gh-ops">'+
   opts.map(function(x){var o=x[0];return '<button class="gh-op '+x[1]+(isOn(o)?' on':'')+'" onclick="gmAskShift(\''+id+'\',\''+d+'\',\''+o.id+'\')"><i>'+x[2]+'</i>'+x[3]+'<small>'+esc(o.start||'')+'–'+esc(o.end||'')+'</small></button>'}).join('')+
   /* 2026-12-13: შვებულება დღევანდელ და ამ თვის გასულ დღეებზეც (მომავალზე — როგორც იყო, შეთავაზებით) */
   (d>td&&typeof lvPropose==='function'?'<button class="gh-op v" onclick="closeModal();S._lp=null;lvPropose(\''+id+'\',\''+d+'\')"><i>შ</i>შვებულება</button>'
    :(typeof regModal==='function'?'<button class="gh-op v" onclick="gmVacReg(\''+id+'\',\''+d+'\')"><i>შ</i>შვებულება</button>':''))+
   '<button class="gh-op r'+(!cur?' on':'')+'" onclick="gmAskShift(\''+id+'\',\''+d+'\',\'\')"><i>–</i>დასვენება</button>'+
   '</div></div>';
  openModal(h)}catch(err){try{console.warn('gm-pick',err)}catch(x){}}};
 /* დღევანდელი/გასული დღის შვებულება: რეგისტრაციის ფორმა თანამშრომლით და თარიღით უკვე შევსებული */
 window.gmVacReg=function(id,d){try{closeModal();regModal('paid');var set=function(k,v){var el=document.getElementById(k);if(el){el.value=v;try{el.dispatchEvent(new Event('change'))}catch(x){}}};
  var r0=document.getElementById('rg0');if(r0&&![].some.call(r0.options||[],function(o){return o.value===id})){var op=document.createElement('option');op.value=id;op.textContent=empName(empOf(id));r0.appendChild(op)}
  set('rg0',id);set('rg1',d);set('rg2',d)}catch(e){try{console.warn('gm-vac',e)}catch(x){}}};
 /* ყველა ცვლილებას ჯერ კითხვა: დიახ / არა */
 window.gmYesNo=function(who,html,fn){window.__gmYes=fn;openModal('<div class="gh-pk gh-yn"><h2>შევინახო ცვლილება?</h2><p class="small muted">'+who+'</p><div class="gh-in">'+html+'</div><div class="gh-ab"><button class="btn primary" onclick="var f=window.__gmYes;window.__gmYes=null;if(f)f()">დიახ</button><button class="btn" onclick="window.__gmYes=null;closeModal()">არა</button></div></div>')};
 function schT(sc){return sc?esc((sc.start||'')+'–'+(sc.end||'')):'დასვენება'}
 window.gmAskShift=function(id,d,sid){try{var cur=null;try{cur=todayShift(id,d)}catch(x){}var nx=sid?(col.schedules||[]).find(function(x){return x.id===sid}):null;
  gmYesNo(esc(empName(empOf(id)))+' · '+fmt(d),'ცვლა: '+schT(cur)+' → <b>'+schT(nx)+'</b>',function(){gmSetShift(id,d,sid)})}catch(e){gmSetShift(id,d,sid)}};
 window.gmAskAtt=function(id,d){var i=(document.getElementById('gh_in')||{}).value,o=(document.getElementById('gh_out')||{}).value;
  gmYesNo(esc(empName(empOf(id)))+' · '+fmt(d),'ნამუშევარი: <b>'+esc(i||'')+'–'+esc(o||'')+'</b>',function(){gmSaveAtt(id,d,i,o)})};
 window.gmAskDelAtt=function(id,d){gmYesNo(esc(empName(empOf(id)))+' · '+fmt(d),'ნამუშევრის ჩანაწერი მოიხსნება: <b>არ უმუშავია</b>',function(){gmDelAtt(id,d)})};
 window.gmEditFrom=function(){return todayISO().slice(0,7)+'-01'};
 function attOf(id,d){return (col.attendance||[]).find(function(a){return a.employeeId===id&&a.date===d})}
 function tbl(iso){try{return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tbilisi',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(iso))}catch(x){return String(iso||'').slice(11,16)}}
 window.gmAttBox=function(id,d){var a=attOf(id,d),sc=null;try{sc=todayShift(id,d)}catch(x){}
  var i=a&&a.in?tbl(a.inReal||a.in):(sc&&sc.start||'09:00'),o=a&&a.out?tbl(a.out):(sc&&sc.end||'18:00');
  return '<div class="gh-att"><b>ნამუშევარი ამ დღეს</b><div class="gh-tm"><label>შემოსვლა<input type="time" id="gh_in" value="'+i+'"></label><label>გასვლა<input type="time" id="gh_out" value="'+o+'"></label></div>'+
   '<div class="gh-ab"><button class="btn primary sm" onclick="gmAskAtt(\''+id+'\',\''+d+'\')">✓ იმუშავა — შენახვა</button>'+(a?'<button class="btn sm" onclick="gmAskDelAtt(\''+id+'\',\''+d+'\')">✕ არ უმუშავია</button>':'')+'</div></div>'};
 window.gmSaveAtt=async function(id,d,i,o){try{if(d<gmEditFrom()||d>todayISO()){toast('ამ დღეს ვერ შეცვლით');return}
  if(!/^\d\d:\d\d$/.test(i)||!/^\d\d:\d\d$/.test(o)){toast('მიუთითეთ დრო');return}
  var ti=new Date(d+'T'+i+':00+04:00'),to=new Date(d+'T'+o+':00+04:00');if(to<=ti)to=new Date(to.getTime()+86400000);
  var e=empOf(id),a=attOf(id,d),now=new Date().toISOString();
  var row=a?Object.assign({},a,{in:ti.toISOString(),out:to.toISOString(),manual:true,editedBy:S.emp.id,editedAt:now}):{id:uid(),employeeId:id,unitId:e&&e.unitId||null,kind:'shift',date:d,in:ti.toISOString(),out:to.toISOString(),breaks:[],manual:true,editedBy:S.emp.id,editedAt:now,note:'ხელით შეიტანა '+empName(S.emp)};
  if(row.inReal)delete row.inReal;if(row.lateMin!=null)delete row.lateMin;
  closeModal();await dbSet('attendance',row.id,row);try{await audit('att.manual',empName(e)+' '+d+' '+i+'–'+o)}catch(x){}
  toast('ნამუშევარი შეინახა');render()}catch(err){toast('ვერ შეინახა')}};
 window.gmDelAtt=async function(id,d){try{if(d<gmEditFrom()||d>todayISO())return;var a=attOf(id,d);if(!a)return;closeModal();await dbDel('attendance',a.id);try{col.attendance=col.attendance.filter(function(x){return x.id!==a.id})}catch(x){}try{await audit('att.manual.del',empName(empOf(id))+' '+d)}catch(x){}toast('ჩანაწერი მოიხსნა');render()}catch(err){toast('ვერ შეინახა')}};
 window.gmSetShift=async function(id,d,sid){try{if(d<gmEditFrom()){closeModal();toast('წინა თვე არ იცვლება');return}closeModal();await setShift(id,d,sid);
  /* ერთ დღეზე რამდენიმე ერთნაირი ჩანაწერი (დუბლიკატი) თუა — ამ დღისთვის მხოლოდ არჩეული რჩება */
  var same=function(){return (col.shifts||[]).filter(function(x){return x.employeeId===id&&x.date===d})};
  var keep=sid?shiftAt(id,d):null,extra=same().filter(function(x){return !keep||x.id!==keep.id});
  for(var qi=0;qi<extra.length;qi++){try{await dbDel('shifts',extra[qi].id)}catch(x){}}
  var left=same(),ok=sid?(left.length===1&&left[0].scheduleId===sid):left.length===0;
  if(!ok){toast('ცვლა ვერ შეინახა — სცადეთ თავიდან');return}window.__gmFlash={k:id+'|'+d,t:Date.now()};toast(sid?'ცვლა შეინახა':'დასვენება მიეთითა');render()}catch(e){}};
 window.gmCovTip=function(u,d){try{var t=window.__gmCovTip&&window.__gmCovTip[u+'|'+d];if(t&&typeof toast==='function')toast(t)}catch(e){}};
 /* ობიექტის სათაურზე დაჭერით ჯგუფი იკეცება / იშლება (ბრაუზერი იმახსოვრებს) */
 window.gmGrpState=function(){if(!window.__gmGrpShut){var o={};try{o=JSON.parse(localStorage.getItem('gm.lvplan.shut')||'{}')||{}}catch(e){}window.__gmGrpShut=o}return window.__gmGrpShut};
 window.gmGrp=function(u){try{var st=gmGrpState();if(st[u])delete st[u];else st[u]=1;try{localStorage.setItem('gm.lvplan.shut',JSON.stringify(st))}catch(e){}
  document.querySelectorAll('.lc-t tbody tr.gh-grp').forEach(function(h){if(h.getAttribute('data-u')===u)h.classList.toggle('gh-shut',!!st[u])});
  document.querySelectorAll('.lc-t tbody tr[data-grp]').forEach(function(tr){if(tr.getAttribute('data-grp')===u)tr.style.display=st[u]?'none':''})}catch(e){}};
 window.gmSelRow=function(id){try{window.__gmSelEmp=window.__gmSelEmp===id?null:id;
  document.querySelectorAll('.lc-t tbody tr[data-emp]').forEach(function(tr){tr.classList.toggle('gh-sel',tr.getAttribute('data-emp')===window.__gmSelEmp)})}catch(e){}};
 /* დეკრეტის რეგისტრაცია (2026-12-09): შეცდომისას (მაგ. SMS) ფანჯარა აღარ რჩება ღია, სტატუსი მაინც ენიჭება, ორჯერ ვერ ინახება */
 if(typeof regSave==='function'&&!regSave.__gm){var _rg=regSave;window.regSave=async function(type){
  if(window.__gmRegBusy){try{window.__gmSaveNote&&window.__gmSaveNote('⏳ ინახება… გთხოვთ დაელოდოთ, მეორედ დაჭერა საჭირო არ არის')}catch(x){}return}
  window.__gmRegBusy=1;var t0=new Date(Date.now()-5000).toISOString(),eid='',btn=null,failed=null;
  try{eid=isMgr()?val('rg0'):S.emp.id}catch(x){}
  try{btn=[].filter.call(document.querySelectorAll('button[onclick]'),function(b){return /^regSave\(/.test(b.getAttribute('onclick')||'')})[0];if(btn){btn.disabled=true;if(!btn.getAttribute('data-t'))btn.setAttribute('data-t',btn.textContent);btn.textContent='ინახება…'}}catch(x){}
  try{await _rg(type)}catch(err){failed=err;try{console.warn('regSave',err)}catch(x){}}
  finally{window.__gmRegBusy=0}
  try{var a=(col.applications||[]).filter(function(x){return x.type===type&&x.employeeId===eid&&(x.createdAt||'')>=t0}).sort(function(x,y){return y.createdAt.localeCompare(x.createdAt)})[0];
   if(a){if(type==='decret'&&a.status==='approved'&&a.from<=todayISO()&&a.to>=todayISO()){var e=empOf(eid);if(e&&(e.status!=='decret'||e.decretAppId!==a.id)){try{await setDecret(eid,a.from,a.to,a.id)}catch(x){}}}
    if(S.modal)closeModal();toast('დარეგისტრირდა')}
   else{try{if(btn&&btn.isConnected){btn.disabled=false;btn.textContent=btn.getAttribute('data-t')||'შენახვა'}}catch(x){}
    if(failed){try{window.__gmSaveNote&&window.__gmSaveNote('✗ ვერ შეინახა — სცადეთ თავიდან','#b91c1c',7000)}catch(x){}}}}catch(x){}};
  window.regSave.__gm=1;try{regSave=window.regSave}catch(x){}}
 window.gmHistTap=function(id,d){try{if(window.__gmSelEmp!==id)gmSelRow(id);var t=window.__gmHistTip&&window.__gmHistTip[id+'|'+d];if(t&&typeof toast==='function')toast(t)}catch(e){}};
}
/* ცხრილი ეკრანზე ეტევა → ერთი (გვერდის) სქროლი; არ ეტევა → შიდა ჩარჩო. განახლებისას სქროლის ადგილი რჩება */
function scrollParent(el){while(el&&el!==document.body&&el!==document.documentElement){var cs=getComputedStyle(el);if(/(auto|scroll)/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+1)return el;el=el.parentElement}return null}
function save(){var o=document.querySelector('.lc-w .lc-sc');if(!o)return null;var p=scrollParent(o.parentElement);return {l:o.scrollLeft,t:o.scrollTop,p:p,pt:p?p.scrollTop:0,wy:window.scrollY}}
function fit(){var w=document.querySelector('.lc-w'),n=w&&w.querySelector('.lc-sc'),t=n&&n.querySelector('table');if(!n||!t)return;
 var was=w.classList.contains('gh-fit');var ok=was?t.scrollWidth<=w.clientWidth+2:t.scrollWidth<=w.clientWidth+2;window.__gmFit=ok;if(was!==ok)w.classList.toggle('gh-fit',ok);if(!ok)return;
 var el=w.parentElement,p=null;while(el&&el!==document.body&&el!==document.documentElement){var cs=getComputedStyle(el);if(/(auto|scroll)/.test(cs.overflowY)){p=el;break}if(cs.overflowX==='hidden'||cs.overflowY==='hidden')el.style.overflow='clip';el=el.parentElement}
 var top=0;if(p){top=0}else{try{var bot=0;[innerWidth/2,innerWidth*0.9,40].forEach(function(xp){(document.elementsFromPoint(xp,2)||[]).forEach(function(x){for(var y=x;y&&y!==document.body;y=y.parentElement){var cs=getComputedStyle(y);if(cs.position==='fixed'||cs.position==='sticky'){var r=y.getBoundingClientRect();if(r.top<=1&&r.height<220&&!y.closest('.lc-w'))bot=Math.max(bot,r.bottom);break}}})});top=Math.round(bot)}catch(x){}}
 window.__gmTop=top;w.style.setProperty('--gh-top',top+'px')}
function restore(st){try{fit();if(!st)return;var n=document.querySelector('.lc-w .lc-sc');if(n){n.scrollLeft=st.l;n.scrollTop=st.t}
 if(st.p&&document.contains(st.p)){if(Math.abs(st.p.scrollTop-st.pt)>2)st.p.scrollTop=st.pt}else{var p=n&&scrollParent(n.parentElement);if(p&&st.pt)p.scrollTop=st.pt}
 if(Math.abs(window.scrollY-st.wy)>2)window.scrollTo(0,st.wy)}catch(x){}}
var _rt;addEventListener('resize',function(){clearTimeout(_rt);_rt=setTimeout(fit,200)});
function hm(v){try{return typeof hhmm==='function'?hhmm(v):String(v||'').slice(11,16)}catch(e){return ''}}
function kind(sc){if(!sc)return null;try{return shiftKind(sc)[0]}catch(e){return 'sun'}}
function paint(html){
 var m=S._lcM||todayISO().slice(0,7),td=todayISO();
 var sch={};(col.schedules||[]).forEach(function(s){sch[s.id]=s});
 var sh={};col.shifts.forEach(function(s){if(s&&s.date&&s.date.slice(0,7)===m){var k=s.employeeId+'|'+s.date;if(!sh[k])sh[k]=s}});
 var at={};(col.attendance||[]).forEach(function(a){if(a&&a.date&&a.date.slice(0,7)===m){var k=a.employeeId+'|'+a.date;if(!at[k])at[k]=a}});
 var tip=window.__gmHistTip={};var editFrom=gmEditFrom();var mgr=false;try{mgr=!!(isAdmin()||isMgr())}catch(x){}
 var lv={},fl=window.__gmFlash;if(fl&&Date.now()-fl.t>3500)fl=window.__gmFlash=null;
 window.gmGen=window.gmGen||function(n){n=String(n||'').trim();var m=n.match(/^(.*?)(\S+)$/);if(!m)return n;var w=m[2];if(!/[\u10D0-\u10FA]$/.test(w))return n+'-ის';w=/ია$/.test(w)?w+'ს':/[აე]$/.test(w)?w.slice(0,-1)+'ის':/[ოუი]$/.test(w)?w+'ს':w+'ის';return m[1]+w};
 /* 2026-12-16: სხვა ობიექტზე ცვლა — ცვლის ან დასწრების unitId თანამშრომლის ობიექტისგან თუ განსხვავდება: სახლის რიგში „↪ N020“, იმ ობიექტზე — სტუმრის რიგი */
 var away={},guests={},ownerOf=function(r){try{if(!r)return null;if(r.swapFrom)return r.swapFrom;if(r.swapId){var w=byId('swaps',r.swapId);if(w)return r.employeeId===w.toId?w.fromId:r.employeeId===w.fromId?w.toId:null}}catch(x){}return null},uc=function(u){try{var o=byId('units',u)||{};var n=String(o.name||'');var mm=n.match(/N\d{2,4}/);return mm?mm[0]:(o.code||n.slice(0,6)||u)}catch(x){return u}};
 var div=document.createElement('div');div.innerHTML=html;
 var rows=div.querySelectorAll('.lc-t tbody tr');if(!rows.length)return html;
 var dim=new Date(+m.slice(0,4),+m.slice(5,7),0).getDate();
 var p2=function(n){return (n<10?'0':'')+n},y0=new Date(td+'T12:00:00');y0.setDate(y0.getDate()-1);var yd=y0.getFullYear()+'-'+p2(y0.getMonth()+1)+'-'+p2(y0.getDate()),n0=new Date(),nowHM=p2(n0.getHours())+':'+p2(n0.getMinutes());
 var emps=(isAdmin()?activeEmps():myTeam()).filter(function(e){return !S._lcU||e.unitId===S._lcU}).sort(function(a,b){return empName(a).localeCompare(empName(b))});
 if(emps.length!==rows.length)return html;
 var fillCell=function(c,j,e,gu){var d=m+'-'+(j<9?'0':'')+(j+1),k=e.id+'|'+d,s=sh[k],sc=s?sch[s.scheduleId]:null,a=at[k];
   if(c.classList.contains('lc-x')){var t=(c.getAttribute('title')||'');c.textContent=/ბიულეტენ/.test(t)?'ბ':/უხელფასო/.test(t)?'უ':'შ';if(!c.classList.contains('pending')&&!c.classList.contains('proposed'))lv[k]=1;if(fl&&fl.k===k)c.classList.add('gh-flash');return}
   var g='',cl='',t='',hx='',k2='';var ou=(s&&s.unitId&&s.unitId!==e.unitId)?s.unitId:(a&&a.unitId&&e.unitId&&a.unitId!==e.unitId&&a.in)?a.unitId:null;
   if(d<=td){
    if(a&&a.in){var l=0;try{l=lateMin(a)}catch(x){}
     var wk=sc?kind(sc):null,ih=hm(a.in);if(sc&&/^\d\d:\d\d$/.test(ih)){if(ih<'11:00')wk='sun';else if(ih>='15:00')wk='moon'}
     var sn=sc?String(sc.name||''):'',on=!a.out&&(d===td||(d===yd&&sc&&String(sc.end||'')<String(sc.start||'')&&nowHM<String(sc.end||'')));
     t=empName(e)+' · '+fmt(d)+(sc?' · გრაფიკით '+(sn.indexOf(String(sc.start||'~'))>=0?sn:(sn?sn+' ':'')+(sc.start||'')+'–'+(sc.end||'')):'')+': შემოვიდა '+hm(a.inReal||a.in)+(a.out?', გავიდა '+hm(a.out):(on?', ახლა სამსახურშია':''))+(l>0?' · დააგვიანა '+l+' წთ':'')+(sc?'':' · დამატებითი დღე');
     if(!sc){g='+';cl=on?'gh-now':'gh-x';if(on)hx='<i>+</i><small>ახლა</small>'}
     else{cl=on?'gh-now':l>0?'gh-l':'gh-w';k2=wk==='moon'?'gh-km':wk==='plus'?'gh-kp':'gh-ks';
      hx='<i>'+(wk==='moon'?'\u263E':wk==='plus'?'+':'\u2600\uFE0E')+'</i><small>'+(on?'ახლა':l>0?'დაგვ.':'✓')+'</small>'}}
    else if(sc){if(d===td){g=kind(sc)==='moon'?'\u263E':'\u2600\uFE0E';cl='gh-p'+(kind(sc)==='moon'?'m':'s');t=empName(e)+' · დღეს: '+(sc.start||'')+'–'+(sc.end||'')+' (ჯერ არ შემოსულა)'}
     else{g='✕';cl='gh-a';t=empName(e)+' · '+fmt(d)+': გააცდინა ('+(sc.start||'')+'–'+(sc.end||'')+' ცვლა ჰქონდა)'}}
    else{g='–';cl='gh-r';t=empName(e)+' · '+fmt(d)+': ისვენებდა'}}
   else{if(sc){var kk=kind(sc);g=kk==='moon'?'\u263E':kk==='plus'?'+':'\u2600\uFE0E';cl=kk==='moon'?'gh-pm':kk==='plus'?'gh-pp':'gh-ps';t=empName(e)+' · '+fmt(d)+': '+(sc.start||'')+'–'+(sc.end||'')}
    else{g='·';cl='gh-o';t=empName(e)+' · '+fmt(d)+': ისვენებს'}}
   c.classList.add('gh');if(cl)c.classList.add(cl);if(k2)c.classList.add(k2);if(fl&&fl.k===k)c.classList.add('gh-flash');
   if(hx)c.innerHTML=hx;else if(sc&&(cl==='gh-ps'||cl==='gh-pm'||cl==='gh-pp')){c.innerHTML='<i>'+g+'</i><small>'+String(sc.start||'').slice(0,5)+'</small>'}else c.textContent=g;
   if(gu){t=t+' · '+uc(gu)+'-ზე (სტუმარი '+uc(e.unitId)+'-დან)';c.classList.add('gh-gd')}
   else if(ou){away[k]=ou;
    var ow=ownerOf(s),owe=ow&&byId('employees',ow);t=t+' · '+uc(ou)+'-ზე (სხვა ობიექტი)'+(owe?' · '+gmGen(empName(owe))+' ნაცვლად':'');c.classList.add('gh-away');c.innerHTML='<i>\u21AA</i><small>'+uc(ou)+'</small>'}
   c.setAttribute('title',t);tip[k]=t;
   if(gu||ou)c.setAttribute('onclick',"gmSwapInfo('"+e.id+"','"+d+"')");else if(mgr&&d>=editFrom)c.setAttribute('onclick',"gmShiftPick('"+e.id+"','"+d+"')");else if(d<=td)c.setAttribute('onclick',"gmHistTap('"+e.id+"','"+d+"')");else c.removeAttribute('onclick')};
 rows.forEach(function(tr,i){var e=emps[i],tds=tr.querySelectorAll('td');tr.setAttribute('data-emp',e.id);if(window.__gmSelEmp===e.id)tr.classList.add('gh-sel');
   var nth=tr.querySelector('th');if(nth)nth.setAttribute('onclick',"gmSelRow('"+e.id+"')");var cells=Array.prototype.slice.call(tds,tds.length-dim);
  cells.forEach(function(c,j){fillCell(c,j,e,null)})});
 try{var tb=div.querySelector('.lc-t tbody'),groups={},order=[];
  Array.prototype.forEach.call(rows,function(tr,i){var u=emps[i].unitId||'';if(!groups[u]){groups[u]=[];order.push(u)}groups[u].push(tr)});
  var un=function(u){try{return u?unitName(u):'ობიექტის გარეშე'}catch(x){return u||'ობიექტის გარეშე'}};
  order.sort(function(a,b){return un(a).localeCompare(un(b),'ka',{numeric:true})});
  /* V80: დაუფარავი დღეები — ობიექტზე დღეს ან მომავალ დღეს დილის ან საღამოს ცვლა თუ არავის უწერია, ობიექტის სათაურის ქვეშ წითელი უჯრა ჩნდება (დ — დილა, ს — საღამო) */
  var covT=window.__gmCovTip={};
  var covRow=function(u,trs){try{var uo=byId('units',u);if(!uo||uo.type!=='branch'||!trs.length)return null;var miss={},cnt=0;
    for(var q=1;q<=dim;q++){var d=m+'-'+p2(q);if(d<td)continue;var hM=false,hE=false;
     trs.forEach(function(tr){var k=tr.getAttribute('data-emp')+'|'+d;if(lv[k])return;var gu=tr.getAttribute('data-guest');if(gu?away[k]!==u:away[k])return;var s=sh[k],sc=s?sch[s.scheduleId]:null;if(!sc)return;var kk=kind(sc);if(kk==='sun')hM=true;else if(kk==='moon')hE=true});
     (gk[u+'|'+d]||[]).forEach(function(kk){if(kk==='sun')hM=true;else if(kk==='moon')hE=true});
     if(hM&&hE)continue;miss[q]=(hM?'':'დ')+(hE?'':'ს');cnt++;
     covT[u+'|'+d]=fmt(d)+' · '+un(u)+': '+(!hM&&!hE?'არც დილით და არც საღამოს თანამშრომელი არ გყავს':!hM?'დილით თანამშრომელი არ გყავს':'საღამოს თანამშრომელი არ გყავს')}
    if(!cnt)return null;var smp=trs[0],nt=smp.querySelectorAll('td').length-dim,sth=smp.querySelector('th'),r=document.createElement('tr');r.className='gh-cvr';r.setAttribute('data-grp',u);
    var hh='<th class="'+(sth?sth.className:'lc-n')+'">⚠ დაუფარავი</th>';for(var i2=0;i2<nt;i2++)hh+='<td class="gh-cv"></td>';
    for(var q2=1;q2<=dim;q2++){var d2=m+'-'+p2(q2);hh+=miss[q2]?'<td class="gh-cv bad" title="'+(typeof esc==='function'?esc(covT[u+'|'+d2]):'')+'" onclick="event.stopPropagation();gmCovTip(\''+u+'\',\''+d2+'\')">'+miss[q2]+'</td>':'<td class="gh-cv"></td>'}
    r.innerHTML=hh;r.__n=cnt;return r}catch(x){return null}};
  try{var gq=function(r){if(!r||!r.unitId||!r.date||r.date.slice(0,7)!==m)return;var ge=byId('employees',r.employeeId);if(!ge||!ge.unitId||ge.unitId===r.unitId)return;var G=guests[r.unitId]=guests[r.unitId]||{},D=(G[r.employeeId]=G[r.employeeId]||{}),q0=+r.date.slice(8,10);if(!D[q0]||!D[q0].o)D[q0]={o:ownerOf(r)}};
   (col.shifts||[]).forEach(gq);(col.attendance||[]).forEach(function(a){if(a&&a.in)gq(a)})}catch(x){}
  /* 2026-12-16: სტუმარი იმ თანამშრომლის უჯრაში, ვისი ნაცვლადაც მოვიდა (ცვლის გაცვლა) — „⇄ N020“, დაჭერით: ვინ, საიდან, ვის ნაცვლად */
  var gk={};try{Object.keys(guests).forEach(function(u){var G=guests[u];Object.keys(G).forEach(function(id){var ge=byId('employees',id);if(!ge)return;Object.keys(G[id]).forEach(function(q){q=+q;var v=G[id][q],dd=m+'-'+p2(q);
     try{var sg=sh[id+'|'+dd],sg2=sg?sch[sg.scheduleId]:null;if(sg2&&sg.unitId===u)(gk[u+'|'+dd]=gk[u+'|'+dd]||[]).push(kind(sg2))}catch(x){}
     var ow=v&&v.o,oe=ow&&byId('employees',ow);if(!oe||oe.unitId!==u)return;var otr=div.querySelector('.lc-t tbody tr[data-emp="'+ow+'"]');if(!otr)return;var otd=otr.querySelectorAll('td');var oc=otd[otd.length-dim+q-1];if(!oc)return;
     var os=sh[ow+'|'+dd];if(os&&!(os.unitId&&os.unitId!==oe.unitId))return;
     var tmp=document.createElement('td');fillCell(tmp,q-1,ge,u);var tt=(tmp.getAttribute('title')||'')+' · '+gmGen(empName(oe))+' ნაცვლად';
     oc.className=tmp.className+' gh-gin';oc.innerHTML='<i>\u21C4</i><small>'+uc(ge.unitId)+'</small>';oc.setAttribute('title',tt);tip[ow+'|'+dd]=tt;oc.setAttribute('onclick',"gmSwapInfo('"+id+"','"+dd+"')");delete G[id][q]})
    ;if(!Object.keys(G[id]).length)delete G[id]})})}catch(x){}
  var gRows=function(u){var out=[];try{var G=guests[u];if(!G)return out;var smp=rows[0],nt=smp.querySelectorAll('td').length-dim;
    Object.keys(G).forEach(function(id){var ge=byId('employees',id);var r=smp.cloneNode(true);r.className='gh-gst';r.removeAttribute('style');r.setAttribute('data-emp',id);r.setAttribute('data-guest',ge&&ge.unitId||'');
     var th=r.querySelector('th');if(th){th.removeAttribute('onclick');th.innerHTML='<span class="gh-gn">\u21AA '+(typeof esc==='function'?esc(empName(ge||{})):empName(ge||{}))+'<small>'+uc(ge&&ge.unitId)+'-დან</small></span>'}
     var tds=r.querySelectorAll('td');for(var i3=0;i3<tds.length;i3++){var td3=tds[i3];if(i3<nt){td3.innerHTML='';continue}var q=i3-nt+1,v=G[id][q],dd=m+'-'+p2(q);
      if(v&&ge){td3.className='';td3.innerHTML='';fillCell(td3,q-1,ge,u)}
      else{td3.className='gh gh-ge';td3.innerHTML='';td3.removeAttribute('onclick');td3.removeAttribute('title')}}
     r.setAttribute('data-grp',u);out.push(r)})}catch(x){}return out};
  order.forEach(function(u){var gr=gRows(u);if(gr.length)groups[u]=groups[u].concat(gr)});
  if(order.length>1||!S._lcU){var cols=rows[0].children.length;var shut=gmGrpState();order.forEach(function(u){var h=document.createElement('tr');h.className='gh-grp'+(shut[u]?' gh-shut':'');h.setAttribute('data-u',u);h.setAttribute('onclick',"gmGrp('"+u+"')");
   var cr=covRow(u,groups[u]);
   h.innerHTML='<th colspan="'+cols+'"><span><i class="gh-car">\u25BE</i>'+(typeof esc==='function'?esc(un(u)):un(u))+'<small>'+groups[u].filter(function(x){return !x.getAttribute('data-guest')}).length+' თან.</small>'+(cr?'<small class="gh-bad">⚠ '+cr.__n+' დღე დაუფარავი</small>':'')+'</span></th>';
   tb.appendChild(h);if(cr){if(shut[u])cr.style.display='none';tb.appendChild(cr)}groups[u].forEach(function(tr){tr.setAttribute('data-grp',u);if(shut[u])tr.style.display='none';tb.appendChild(tr)})})}
  else{var cr1=covRow(order[0],groups[order[0]]);groups[order[0]].forEach(function(tr){if(tr.getAttribute('data-guest')!==null)tb.appendChild(tr)});if(cr1)tb.insertBefore(cr1,tb.firstChild)}}catch(x){}
 try{var DW=['კვ','ორ','სა','ოთ','ხუ','პა','შა'],mon={},wd={};
  for(var q=1;q<=dim;q++){var dd=m+'-'+(q<10?'0':'')+q,w=new Date(dd+'T00:00:00').getDay();wd[q]=w;if(w===1&&q>1)mon[q]=1}
  var hth=div.querySelectorAll('.lc-t thead tr th');var hs=Array.prototype.slice.call(hth,hth.length-dim);
  hs.forEach(function(th,j){var q=j+1;if(mon[q])th.classList.add('gh-wk');if(wd[q]===0||wd[q]===6)th.classList.add('gh-we');if(!th.querySelector('.gh-dw')){var sm=document.createElement('small');sm.className='gh-dw';sm.textContent=DW[wd[q]];th.appendChild(sm)}});
  Array.prototype.forEach.call(div.querySelectorAll('.lc-t tbody tr:not(.gh-grp)'),function(tr){var tds=tr.querySelectorAll('td');var cs=Array.prototype.slice.call(tds,tds.length-dim);cs.forEach(function(c,j){if(mon[j+1])c.classList.add('gh-wk')})});
 }catch(x){}
 try{var lw=div.querySelector('.lc-w');if(lw&&window.__gmFit){lw.classList.add('gh-fit');lw.style.setProperty('--gh-top',(window.__gmTop||0)+'px')}}catch(x){}
 var lg=div.querySelector('.lc-lg');
 if(lg)lg.innerHTML='<span class="gh-k"><b style="background:#E3F4E8;color:#C8922A">\u2600\uFE0E</b>დილით იმუშავა</span><span class="gh-k"><b style="background:#E3F4E8;color:#5A5FB8">\u263E</b>საღამოს იმუშავა</span><span class="gh-k"><b style="background:#D6E6FF;color:#1D4ED8;box-shadow:inset 0 0 0 2px #3B82F6;font-size:8px;padding:0 3px">ახლა</b>ახლა სამსახურშია</span><span class="gh-k"><b style="background:#E3F4E8;color:#3E8E5E">+</b>დამატებით იმუშავა</span>'+
  '<span class="gh-k"><b style="background:#FFF6DF;color:#C8922A">\u2600\uFE0E</b>დაგეგმილი დილის ცვლა</span><span class="gh-k"><b style="background:#EEEFFB;color:#5A5FB8">\u263E</b>დაგეგმილი საღამოს ცვლა</span>'+
  '<span class="gh-k"><b style="background:#FFEBD6;color:#B45309;box-shadow:inset 0 0 0 1px #F59E0B">\u21AA</b>სხვა ობიექტზე მუშაობს</span><span class="gh-k"><b style="background:#FFF7ED;color:#B45309;box-shadow:inset 0 0 0 2px #F59E0B">\u21C4</b>სტუმარი სხვა ობიექტიდან (ვისი ნაცვლადაც მოვიდა)</span>'+
  '<span class="gh-k"><b style="background:#FBE4E4;color:#C2565A">✕</b>გააცდინა</span><span class="gh-k"><b style="background:#FBE4E4;color:#C2565A;font-size:8px;padding:0 3px">დაგვ.</b>დააგვიანა</span>'+
  '<span class="gh-k"><b style="background:#ECE8FB;color:#6B5FC4">შ</b>შვებულება (ბ — ბიულეტენი, უ — უხელფასო)</span><span class="gh-k"><b style="background:#FAFAFC;color:#B9B6C8">–</b>დასვენება</span>'+
  '<span class="gh-k"><b style="background:#DC2626;color:#fff">დ</b>ობიექტზე დილის (დ) ან საღამოს (ს) ცვლა დაუფარავია — დააჭირეთ</span>';
 var w=div.querySelector('.lc-w');if(w){var n=document.createElement('div');n.className='gh-note';n.textContent='გასულ დღეებზე ჩანს რა მოხდა, მომავალზე — რა აქვს დაგეგმილი. ამ თვის ნებისმიერ დღეზე დაჭერით შეგიძლიათ ცვლის და ნამუშევრის (შემოსვლა/გასვლა) მითითება ან შეცვლა. წინა თვეები არ იცვლება.';w.insertBefore(n,w.firstChild)}
 return div.innerHTML}
install();
})();

/* V63 (Claude, 2026-12-09): შენახვის ინდიკატორი — თუ სერვერზე შენახვა 1.5 წამზე მეტხანს გრძელდება, ზემოთ ჩანს „ინახება…“,
   დასრულებისას „შეინახა“, შეცდომისას წითელი შეტყობინება. აქამდე ნელი კავშირის დროს ღილაკზე დაჭერა უპასუხოდ რჩებოდა. */
(function(){
 var n=0,tm=0,ht=0,shown=false,el=null;
 function box(){if(!el||!el.isConnected){el=document.createElement('div');el.id='gm-saving';el.style.cssText='position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:2147483000;background:#1f2937;color:#fff;padding:9px 16px;border-radius:999px;font:600 14px/1.3 system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25);display:none;max-width:92vw;text-align:center;pointer-events:none';(document.body||document.documentElement).appendChild(el)}return el}
 function show(t,bg,ms){try{var b=box();b.textContent=t;b.style.background=bg||'#1f2937';b.style.display='block';clearTimeout(ht);if(ms)ht=setTimeout(hide,ms)}catch(e){}}
 function hide(){try{if(el)el.style.display='none'}catch(e){}}
 function start(){n++;if(n===1){clearTimeout(tm);tm=setTimeout(function(){if(n>0){shown=true;show('⏳ ინახება… კავშირი ნელია, არ დახუროთ გვერდი')}},1500)}}
 function end(ok){n=Math.max(0,n-1);if(n>0)return;clearTimeout(tm);
  if(!ok){shown=false;show('✗ სერვერზე ვერ შეინახა — განაახლეთ გვერდი და სცადეთ თავიდან','#b91c1c',8000)}
  else if(shown){shown=false;show('✓ შეინახა','#15803d',1800)}}
 function hook(){var H=window.HRSimulation||window.HROwner;if(!H||typeof H.commit!=='function')return false;if(H.commit.__gm)return true;var c=H.commit;
  H.commit=function(){start();var p;try{p=c.apply(this,arguments)}catch(e){end(false);throw e}
   return Promise.resolve(p).then(function(v){end(true);return v},function(e){end(false);throw e})};H.commit.__gm=1;return true}
 window.__gmSaveNote=function(t,bg,ms){if(n>0&&!ms)shown=true;show(t,bg,ms||(n>0?0:4000))};window.__gmSaving=function(){return n};
 if(!hook()){var k=0,iv=setInterval(function(){if(hook()||++k>120)clearInterval(iv)},500)}
})();

/* V64 (Claude, 2026-12-09): „დასამტკიცებელი განაცხადები“
   1) ზედა ტიპზე დაჭერისას ქვედა მთვლელები (მოლოდინში / დადასტურებული / უარყოფილი / ყველა) იმ ტიპის რაოდენობას აჩვენებს;
      ჩართული ფილტრი სიის თავზე წერია და გვერდზე ხელახლა შესვლისას იხსნება (აქამდე შეუმჩნევლად რჩებოდა და „მოლოდინში 0“ ეწერა).
   2) ნაგულისხმევად ჩანს მხოლოდ მოლოდინში მყოფი და დღევანდელი (დღეს შექმნილი ან დღეს გადაწყვეტილი) ჩანაწერები;
      ძველი ისტორია არ იშლება — „ძველის ჩვენება“ ღილაკით ჩანს. */
(function(){
 var L={paid:'ხელფასიანი',unpaid:'უხელფასო',admin:'ადმინისტრაციული',alt:'ალტერნატიული',sick:'ბიულეტენი',overtime:'ზეგანაკვეთური',swap:'ცვლის გაცვლა',permswap:'მუდმივი გაცვლა',training:'ტრენინგი/შეხვედრა',leave:'სამსახ. გასვლა',trip:'მივლინება',resign:'გათავისუფლება',late:'დაგვიანება',absence:'გაცდენა'};
 function loc(iso){if(!iso)return '';var d=new Date(iso);if(isNaN(d))return String(iso).slice(0,10);var p=function(n){return (n<10?'0':'')+n};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
 function onlyToday(){try{return localStorage.getItem('gm.rq.allPeriods')!=='1'}catch(e){return true}}
 function keep(x){var t=todayISO();return x.status==='pending'||x.status==='awaiting_mate'||loc(x.createdAt)===t||loc(x.decidedAt)===t||loc(x.resolvedAt)===t}
 window.gmRqPeriod=function(all){try{localStorage.setItem('gm.rq.allPeriods',all?'1':'0')}catch(e){}try{S._rqMore=0;render()}catch(e){}};
 function patch(html,on){try{
   var box='display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 10px;padding:9px 12px;border:1px dashed var(--line,#ccc);border-radius:12px;font-size:14px';
   if(html.indexOf('gm-rq-p')<0){var per='<div class="gm-rq-p" style="'+box+'">📅 ნაჩვენებია: <b>'+(on?'მოლოდინში + დღევანდელი':'ყველა პერიოდი')+'</b><button class="btn sm" onclick="gmRqPeriod('+(on?1:0)+')">'+(on?'ძველის ჩვენება':'მხოლოდ დღევანდელი')+'</button></div>';
    if(html.indexOf('<div class="rq-emp-wrap">')>=0)html=html.replace('<div class="rq-emp-wrap">',per+'<div class="rq-emp-wrap">');else html=per+html}
   var k=S._rqType;if(k&&html.indexOf('gm-rq-f')<0){var chip='<div class="gm-rq-f" style="'+box+'">ჩართულია ფილტრი: <b>'+(L[k]||k)+'</b><button class="btn sm" onclick="rqPickType(\''+k+'\')">✕ ყველას ჩვენება</button></div>';
    html=html.replace('<div class="rq-list">',chip+'<div class="rq-list">')}
  }catch(e){}return html}
 function install(){if(typeof inboxView!=='function'||typeof rqScope!=='function')return false;
  if(!rqScope.__gmT){var _rs=rqScope;var r2=function(){var r=_rs.apply(this,arguments);try{return window.__gmRqT?r.filter(keep):r}catch(e){return r}};r2.__gmT=1;try{rqScope=r2}catch(e){}}
  if(!inboxView.__gmTot){var _iv=inboxView;var w=function(){var on=onlyToday(),sv=col.swaps,html;
    try{window.__gmRqT=on?1:0;if(on&&Array.isArray(sv))col.swaps=sv.filter(keep);html=patch(_iv.apply(this,arguments),on)}finally{window.__gmRqT=0;col.swaps=sv}
    return html};w.__gmTot=1;try{inboxView=w}catch(e){window.inboxView=w}}
  try{if(typeof go==='function'&&!go.__gmRq){var _g=go;var g2=function(v){try{if(v==='inbox'&&S.view!=='inbox')S._rqType=''}catch(e){}return _g.apply(this,arguments)};g2.__gmRq=1;go=g2}}catch(e){}
  return true}
 if(!install()){var n=0,iv=setInterval(function(){if(install()||++n>120)clearInterval(iv)},500)}
})();

/* V66 (Claude, 2026-12-09): „დასამტკიცებელი განაცხადები“ — მკვეთრი ჩარჩო მხოლოდ იმ ფილას აქვს, რომელზეც დააჭირეს.
   აქამდე წითელი ჩარჩო ყველა არანულოვან ფილას ჰქონდა და არჩეული ვერ გამოირჩეოდა; ახლა არანულოვანს მხოლოდ ღია ფონი და წითელი რიცხვი აქვს. */
(function(){try{if(document.getElementById('gm-sel-css'))return;var s=document.createElement('style');s.id='gm-sel-css';
 s.textContent='.lv-stats .lv-st.rq-ty.gm-need{box-shadow:none!important}'
 +'.lv-stats .lv-st.rq-ty.on,.lv-stats .lv-st.rq-ty.gm-need.on{box-shadow:0 0 0 3px var(--c,#6d4fd1) inset,0 8px 18px -10px var(--c,#6d4fd1)!important;border-color:var(--c,#6d4fd1)!important;background:#fff!important}'
 +'.lv-stats .lv-st.rq-ty.on .lv-st-l{color:var(--c,#6d4fd1)!important}'
 +'.rq-tiles .rq-t.on{box-shadow:0 0 0 3px currentColor inset,0 8px 18px -10px currentColor!important;border-color:currentColor!important}'
 +'.rq-tiles .rq-t:not(.on){opacity:.82}';
 (document.head||document.documentElement).appendChild(s)}catch(e){}})();

/* V67 (Claude, 2026-12-09): მოსვლის დაფიქსირება ობიექტის რადიუსში (50 მ). ძრავის წესი „მანძილი + GPS-ის ცდომილება ≤ რადიუსი“
   50 მეტრზე შენობაში მდგომ თანამშრომელსაც ხშირად დაბლოკავდა (ტელეფონის ცდომილება შენობაში 20–60 მ-ია), ამიტომ:
   რადიუსშია — თუ გაზომილი მანძილი ≤ რადიუსი და ცდომილება ≤ 100 მ; რადიუსის გარეთ — თუ მანძილი − ცდომილება > რადიუსი; სხვა შემთხვევაში „ვერ დადასტურდა“. */
(function(){try{var W=window.HRWorktime;if(!W||W.__gmGeo)return;
 var gf=function(distance,accuracy,radius){if(![distance,accuracy,radius].every(Number.isFinite)||distance<0||accuracy<0||radius<=0)return 'unknown';
  if(distance<=radius)return accuracy<=100?'inside':'uncertain';
  return distance-accuracy>radius?'outside':'uncertain'};
 var n={};Object.keys(W).forEach(function(k){n[k]=W[k]});n.geofence=gf;n.__gmGeo=1;window.HRWorktime=Object.freeze(n)}catch(e){}})();

/* V68 (Claude, 2026-12-09): ცვლის გაცვლის მოთხოვნის გაუქმება ადმინისტრატორის/მენეჯერის მიერ.
   სანამ მოთხოვნა „ელოდება კოლეგას“ ან „მენეჯერთან“ სტატუსშია, ბარათზე ჩანს ღილაკი „✕ მოთხოვნის გაუქმება“ (დიახ/არა კითხვით).
   ცვლები არ იცვლება; ორივე თანამშრომელს შეტყობინება მისდის. */
(function(){
 function can(w){try{return !!w&&(w.status==='awaiting_mate'||w.status==='pending')&&(isAdmin()||(isMgr()&&[w.fromId,w.toId].some(function(id){return subordinateOf(empOf(id)||{})})))}catch(e){return false}}
 window.gmSwapCancelAsk=function(id){try{var w=byId('swaps',id);if(!can(w)){toast('მოთხოვნა უკვე შეიცვალა');return}
   window.__gmYes=function(){gmSwapCancel(id)};
   openModal('<div class="ci-m"><h2>გავაუქმო ცვლის გაცვლის მოთხოვნა?</h2><p>'+esc(empName(empOf(w.fromId)))+' ↔ '+esc(empName(empOf(w.toId)))+' · '+fmt(w.dateA)+'</p><p class="small muted">ცვლები არ შეიცვლება. ორივე თანამშრომელს შეტყობინება მიუვა.</p><div class="ci-b"><button class="btn" onclick="window.__gmYes=null;closeModal()">არა</button><button class="btn primary" onclick="var f=window.__gmYes;window.__gmYes=null;if(f)f()">დიახ, გაუქმდეს</button></div></div>')}catch(e){}};
 window.gmSwapCancel=async function(id){if(window.__gmSwBusy)return;window.__gmSwBusy=1;
  try{var w=byId('swaps',id);if(!can(w)){try{if(S.modal)closeModal()}catch(e){}toast('მოთხოვნა უკვე შეიცვალა');return}
   await dbSet('swaps',id,Object.assign({},w,{status:'cancelled',history:(w.history||[]).concat([H('გაუქმდა — '+(isAdmin()?'ადმინისტრატორი':'მენეჯერი'))])}));
   var txt='ცვლის გაცვლის მოთხოვნა ('+fmt(w.dateA)+') გაუქმდა — '+empName(S.emp);
   try{await notify(w.fromId,txt,'info');if(w.toId&&w.toId!==w.fromId)await notify(w.toId,txt,'info');await audit('swap.cancel',empName(empOf(w.fromId))+' ↔ '+empName(empOf(w.toId))+' '+w.dateA)}catch(e){}
   try{if(S.modal)closeModal()}catch(e){}toast('მოთხოვნა გაუქმდა')}
  catch(e){try{toast('ვერ გაუქმდა — სცადეთ თავიდან')}catch(_){}}
  finally{window.__gmSwBusy=0}};
 function install(){if(typeof rqSwapCard!=='function')return false;if(rqSwapCard.__gmCx)return true;var _c=rqSwapCard;
  var c2=function(w){var h=_c.apply(this,arguments);try{if(can(w)&&h.indexOf('gmSwapCancelAsk')<0){var b='<div class="rq-a" onclick="event.stopPropagation()"><button class="btn sm danger" onclick="gmSwapCancelAsk(\''+w.id+'\')">✕ მოთხოვნის გაუქმება</button></div>';var i=h.lastIndexOf('</article>');h=i>=0?h.slice(0,i)+b+h.slice(i):h+b}}catch(e){}return h};
  c2.__gmCx=1;try{rqSwapCard=c2}catch(e){window.rqSwapCard=c2}return true}
 if(!install()){var n=0,iv=setInterval(function(){if(install()||++n>120)clearInterval(iv)},500)}
})();

/* V69 (Claude, 2026-12-09): ცვლის დასრულების შემდეგ მოსვლა აღარ ფიქსირდება — ცვლა გაცდენილია.
   ღილაკი „სამუშაოს დაწყება“ ითიშება დასრულების დროის დადგომისთანავე (წინასწარ გახსნილ გვერდზეც: მოწმდება ყოველ 15 წამში და დაჭერისას),
   ღამის ცვლა (16:30–01:30) მომდევნო დღის 01:30-მდე ითვლება. იგივე წესი სერვერზეცაა (worktime.js → startIssue: 'ended'). */
(function(){
 function ended(){try{if(typeof S==='undefined'||!S.emp||S.viewAs)return false;if(S._startKind==='extra')return false;
   if(typeof attOpen==='function'&&attOpen())return false;
   var p=checkInPlan(Date.now());return !!(p&&p.schedule&&isFinite(p.end)&&Date.now()>=p.end)}catch(e){return false}}
 window.gmShiftEnded=ended;
 function stop(){try{openModal('<div class="ci-m"><h2>ცვლა დასრულდა</h2><p>ცვლის დასრულების შემდეგ მოსვლა აღარ ფიქსირდება — ეს ცვლა გაცდენილად ითვლება.</p><p class="small muted">თუ მუშაობდით და მოსვლა ვერ დააფიქსირეთ, მიმართეთ მენეჯერს — ის ჩაგიწერთ ნამუშევარ დროს.</p><div class="ci-b"><button class="btn primary" onclick="closeModal()">გასაგებია</button></div></div>')}
  catch(e){try{toast('ცვლა დასრულდა — მოსვლა აღარ ფიქსირდება')}catch(_){}}}
 function paint(){try{if(!ended())return;
   [].forEach.call(document.querySelectorAll('button[onclick="checkIn()"]'),function(b){if(b.getAttribute('data-gm-end'))return;b.setAttribute('data-gm-end','1');
     b.disabled=true;b.setAttribute('aria-disabled','true');b.style.opacity='.55';b.style.filter='grayscale(1)';b.style.pointerEvents='none';b.textContent='ცვლა დასრულდა — გაცდენილია'});
   [].forEach.call(document.querySelectorAll('.wd-pill.wait'),function(p){p.classList.remove('wait');p.classList.add('bad');p.textContent='✕ გაცდენილია'})}catch(e){}}
 function install(){if(typeof checkIn!=='function'||typeof checkInPlan!=='function')return false;
   if(!checkIn.__gmEnd){var _c=checkIn;var c2=function(){if(ended()){stop();paint();return}return _c.apply(this,arguments)};c2.__gmEnd=1;try{checkIn=c2}catch(e){window.checkIn=c2}}
   if(typeof window._ciReal==='function'&&!window._ciReal.__gmEnd){var _r=window._ciReal;var r2=function(){if(ended()){stop();paint();return Promise.resolve()}return _r.apply(this,arguments)};r2.__gmEnd=1;window._ciReal=r2}
   return true}
 if(!install()){var n=0,iv=setInterval(function(){if(install()||++n>120)clearInterval(iv)},500)}
 var t=0;try{new MutationObserver(function(){if(t)return;t=setTimeout(function(){t=0;paint()},250)}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
 setInterval(paint,15000);
})();

/* V72 (Claude, 2026-12-09): ხელფასიანი შვებულების ნაშთის ხელით ჩაწერა. თუ თანამშრომლის ბარათში წერია
   paidLeft={n,asOf} — ამ თარიღის მდგომარეობით დარჩენილი დღეები — ნაშთი ითვლება ასე: n + ამ თარიღის შემდეგ დაგროვილი − ამ თარიღის
   შემდეგ გამოყენებული (დამტკიცებული ხელფასიანი შვებულება). მოქმედებს იმავე სამუშაო წლის ბოლომდე; ახალ სამუშაო წელს ჩვეულებრივი დათვლა ბრუნდება. */
(function(){
 var t0=Date.now();
 function p2(n){return (n<10?'0':'')+n}
 function addDay(d,n){var x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.getFullYear()+'-'+p2(x.getMonth()+1)+'-'+p2(x.getDate())}
 function ready(){try{return typeof paidBal==='function'&&typeof col==='object'&&col&&Array.isArray(col.applications)&&document.readyState!=='loading'&&(/originalPaidBal/.test(String(paidBal))||Date.now()-t0>6000)}catch(e){return false}}
 function install(){if(!ready()){setTimeout(install,300);return}if(window.__gmPaidLeft)return;window.__gmPaidLeft=1;
  var orig=paidBal;
  var w=function(e,d){var r=orig.apply(this,arguments);
   try{var o=e&&e.paidLeft,dd=d||todayISO();
    if(o&&typeof o.n==='number'&&o.n>=0&&o.asOf&&r&&r.wy&&o.asOf>=r.wy.start&&o.asOf<=r.wy.end&&dd>=o.asOf){
     var b0=orig.call(this,e,o.asOf),acc=Math.max(0,(r.accrued||0)-(b0.accrued||0)),from=addDay(o.asOf,1),used=0;
     (col.applications||[]).forEach(function(a){if(!a||a.employeeId!==e.id||a.type!=='paid'||a.status!=='approved')return;var t=a.to||a.from;if(t<from||a.from>r.wy.end)return;
      if(a.from>=from&&t<=r.wy.end)used+=(a.days||0);else{try{used+=appDays('paid',a.from>from?a.from:from,t<r.wy.end?t:r.wy.end)||0}catch(x){used+=(a.days||0)}}});
     r.engineLeft=r.left;r.manual={n:o.n,asOf:o.asOf,added:acc,usedAfter:used};
     r.left=Math.max(0,o.n+acc-used);r.avail=r.left+(r.used||0);r.accrued=Math.max(0,r.avail-(r.carry||0))}
   }catch(x){}
   return r};
  w.__gm=1;window.paidBal=w;try{paidBal=w}catch(x){}
  if(typeof lvBalCard==='function'){var oc=lvBalCard;
   var wc=function(e){var h=oc.apply(this,arguments);
    try{var b=paidBal(e);if(b&&b.manual&&typeof h==='string'){var f=function(d){try{return fmt(d)}catch(x){return d}};
     var note='<div class="small muted" style="margin-top:6px">ნაშთი ჩაწერილია ხელით: '+f(b.manual.asOf)+'-ის მდგომარეობით '+b.manual.n+' დღე'+(b.manual.added?' · მას შემდეგ დაემატა '+b.manual.added:'')+(b.manual.usedAfter?' · მას შემდეგ გამოყენებულია '+b.manual.usedAfter:'')+'</div>';
     var i=h.lastIndexOf('</div>');if(i>=0)h=h.slice(0,i)+note+h.slice(i)}}catch(x){}
    return h};
   wc.__gm=1;window.lvBalCard=wc;try{lvBalCard=wc}catch(x){}}
 }
 install();
})();

/* V73 (Claude, 2026-12-09): მთავარი გვერდის სამუშაო ბარათში „დამატებითი“ ღილაკის გვერდით — „ჩემი ობიექტი“ პატარა რუკით
   (ობიექტის წერტილი და მოსვლის დაფიქსირების რადიუსი), დაჭერით იხსნება Google Maps. ძველი წარწერა „ცვლის გარეთ · მიზეზით ·
   მენეჯერის დასტურით“ ამოღებულია; „ჩემი სამუშაო დღე“ სტრიქონი ცოტა ქვემოთ ჩამოვიდა. რუკის ფილები: OpenStreetMap. */
(function(){
 var st=document.createElement('style');st.id='gm-um-css';st.textContent=
 '.wd-v2>.wd-cell .wd-cap.gm-um-cap{padding:0!important;border:0!important;text-align:left!important;flex:1 1 auto;min-width:0;align-self:stretch;display:flex;align-items:center}'+
 '.gm-um{position:relative;display:flex;flex-direction:column;justify-content:center;gap:1px;box-sizing:border-box;width:100%;height:46px;padding:0 54px 0 12px;border-radius:14px;overflow:hidden;background:#fff;border:1px solid rgba(124,107,196,.3);text-decoration:none!important;color:#1F1D2B!important;box-shadow:0 8px 16px -14px rgba(60,40,120,.55);-webkit-tap-highlight-color:transparent;cursor:pointer}'+
 '.gm-um:active{transform:scale(.985)}'+
 '.gm-um .gm-um-map{position:absolute;right:0;top:0;width:118px;height:100%;overflow:hidden;pointer-events:none;background:#EEF0F4}'+
 '.gm-um .gm-um-map img{position:absolute;max-width:none!important;display:block;border:0;margin:0;padding:0;border-radius:0}'+
 '.gm-um .gm-um-fade{position:absolute;right:0;top:0;width:118px;height:100%;background:linear-gradient(90deg,#fff 0,rgba(255,255,255,.92) 22%,rgba(255,255,255,0) 56%);pointer-events:none}'+
 '.gm-um .gm-um-c{position:absolute;border-radius:50%;background:rgba(109,74,224,.2);border:1.5px solid #6D4AE0;box-sizing:border-box;pointer-events:none}'+
 '.gm-um .gm-um-p{position:absolute;width:7px;height:7px;margin:-5.5px 0 0 -5.5px;border-radius:50%;background:#6D4AE0;border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.4);pointer-events:none}'+
 '.gm-um .gm-um-at{position:absolute;right:2px;bottom:0;font:500 6px/1.4 system-ui,sans-serif;color:rgba(30,30,50,.75);background:rgba(255,255,255,.65);padding:0 2px;border-radius:2px;pointer-events:none;font-style:normal}'+
 '.gm-um .gm-um-r{position:absolute;width:40px;text-align:center;font:800 7px/1 system-ui,sans-serif;color:#4B2FB8;font-style:normal;pointer-events:none;text-shadow:0 0 2px #fff,0 0 2px #fff}'+
 '.gm-um b{position:relative;display:block;font-size:12.5px;font-weight:700;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '.gm-um small{position:relative;display:block;font-size:10px;font-weight:600;line-height:1.25;color:#77708A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '.gm-um.gm-um-no{padding-right:12px;cursor:default}'+
 '.wd .wd-ctl.wd-v2+.wd-r1{margin-top:12px}';
 (document.head||document.documentElement).appendChild(st);
 function h(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function mapHtml(lat,lng,rad){var W=118,H=46,RX=27,ax=W-RX,ay=H/2,rp=18,mpp=rad/rp,z=16,T=183;
  for(var zz=18;zz>=8;zz--){var t=256*(156543.03392*Math.cos(lat*Math.PI/180)/Math.pow(2,zz))/mpp;if(t>=128){z=zz;T=t;break}}
  var n=Math.pow(2,z),x=(lng+180)/360*n,r=lat*Math.PI/180,y=(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n,ox=x*T-ax,oy=y*T-ay,o='';
  for(var tx=Math.floor(ox/T);tx<=Math.floor((ox+W)/T);tx++)for(var ty=Math.floor(oy/T);ty<=Math.floor((oy+H)/T);ty++)
   o+='<img alt="" src="https://tile.openstreetmap.org/'+z+'/'+tx+'/'+ty+'.png" style="left:'+(tx*T-ox).toFixed(1)+'px;top:'+(ty*T-oy).toFixed(1)+'px;width:'+T.toFixed(1)+'px;height:'+T.toFixed(1)+'px">';
  return '<span class="gm-um-map">'+o+'</span><span class="gm-um-fade"></span><i class="gm-um-c" style="right:'+(RX-rp)+'px;top:'+(ay-rp)+'px;width:'+(2*rp)+'px;height:'+(2*rp)+'px"></i><i class="gm-um-p" style="right:'+(RX-5.5)+'px;top:'+ay+'px;margin-left:0"></i><em class="gm-um-r" style="right:'+(RX-20)+'px;top:'+(ay+7)+'px">'+rad+' მ</em><em class="gm-um-at">© OpenStreetMap</em>'}
 function paint(){try{
  var ot=document.querySelector('.wd-v2>.wd-cell .wd-c-ot');if(!ot)return;var cell=ot.closest('.wd-cell'),cap=cell&&cell.querySelector('.wd-cap');if(!cap)return;
  var e=(typeof S==='object'&&S)?S.emp:null,u=null;try{u=e&&(col.units||[]).find(function(x){return x.id===e.unitId})}catch(x){}
  var lat=u?Number(u.lat):NaN,lng=u?Number(u.lng):NaN,ok=!!u&&isFinite(lat)&&isFinite(lng)&&Math.abs(lat)<=85&&Math.abs(lng)<=180&&(lat!==0||lng!==0),rad=50;
  try{var g=Number(geoRadius(u));if(g>0)rad=g}catch(x){if(u&&Number(u.radius)>0)rad=Number(u.radius)}
  var sig=u?[u.id,u.name,lat,lng,rad].join('|'):'none';if(cap.getAttribute('data-gm-um')===sig&&cap.firstChild)return;
  cap.setAttribute('data-gm-um',sig);cap.classList.add('gm-um-cap');
  if(!u){cap.innerHTML='<span></span>';return}
  var txt='<small>ჩემი ობიექტი</small><b>'+h(u.name)+'</b>';
  cap.innerHTML=ok?'<a class="gm-um" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(lat+','+lng)+'" target="_blank" rel="noopener" title="რუკაზე გახსნა" aria-label="ჩემი ობიექტი რუკაზე">'+mapHtml(lat,lng,rad)+txt+'</a>':'<div class="gm-um gm-um-no">'+txt+'</div>';
 }catch(x){}}
 var tm=0;function kick(){clearTimeout(tm);tm=setTimeout(paint,60)}
 function start(){paint();try{new MutationObserver(kick).observe(document.body,{childList:true,subtree:true})}catch(x){}setInterval(paint,3000)}
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
/* V74 (Claude, 2026-12-09): შვებულების დამტკიცებისას ობიექტის დაფარვის შემოწმება. თუ თანამშრომლის დილის ან საღამოს ცვლა
   მისი არყოფნის დღეს სხვას არ ფარავს, დამტკიცებამდე იხსნება ფანჯარა: რომელი დღე და რომელი ცვლაა დაუფარავი და ვინ შეიძლება გამოვიდეს
   (ჯერ ის, ვისაც შუადღის ცვლა აქვს, მერე ვინც ისვენებს, მერე ვინც იმავე დროს მეორეა). არჩეული ცვლა ჩაიწერება, კოლეგას შეტყობინება მიუვა
   და მხოლოდ ამის შემდეგ მტკიცდება განაცხადი. */
(function(){
 var LV={paid:1,unpaid:1,admin:1,alt:1,sick:1,trip:1,decret:1};
 var st=document.createElement('style');st.id='gm-cov-css';st.textContent=
 '.gm-cov h2{margin:0 0 6px}.gm-cov-d{border:1px solid #E4E1EE;border-radius:12px;padding:10px 12px;margin:10px 0;background:#FBFAFE}'+
 '.gm-cov-h{font-size:15px;margin-bottom:2px;color:#B42318}.gm-cov-h b{color:#1F1D2B}'+
 '.gm-cov-o{display:flex;gap:10px;align-items:flex-start;padding:9px 10px;margin-top:6px;border:1.5px solid #E4E1EE;border-radius:10px;background:#fff;cursor:pointer}'+
 '.gm-cov-o input{margin-top:3px;flex:none;width:18px;height:18px}.gm-cov-o span{display:flex;flex-direction:column;min-width:0}.gm-cov-o small{color:#5E5A6E;font-size:12.5px}'+
 '.gm-cov-o.on{border-color:#6D4AE0;background:#F5F3FD}.gm-cov-no{margin-top:6px;font-size:13px;color:#7A4F00;background:#FFF4D1;border-radius:8px;padding:7px 9px}'+
 '.gm-cov-b{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.gm-cov-b .btn{flex:1;min-height:46px}';
 (document.head||document.documentElement).appendChild(st);
 function E(s){try{return esc(s)}catch(e){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}}
 function kindOfSch(id){try{var s=byId('schedules',id);return s?shiftKind(s)[0]:null}catch(e){return null}}
 function schName(id){try{var s=byId('schedules',id);return s?(s.name||((s.start||'')+'–'+(s.end||''))):'დასვენება'}catch(e){return ''}}
 function shOf(id,d){try{var s=shiftAt(id,d);if(s)return s}catch(e){}return (col.shifts||[]).find(function(x){return x.employeeId===id&&x.date===d})||null}
 function monthSh(id,d){var m=d.slice(0,7);return (col.shifts||[]).some(function(x){return x.employeeId===id&&x.date&&x.date.slice(0,7)===m})}
 function works(e,d){if(!e)return false;if(e.status==='active')return true;return e.status==='terminated'&&!!e.terminatedAt&&e.terminatedAt>d&&monthSh(e.id,d)}
 function away(id,d,skip){return (col.applications||[]).some(function(x){return x.id!==skip&&x.employeeId===id&&x.status==='approved'&&LV[x.type]&&x.from<=d&&(x.to||x.from)>=d})}
 function days(a){var out=[],d=a.from,to=a.to||a.from,g=0;while(d<=to&&g++<120){out.push(d);d=addDays(d,1)}return out}
 function nm(e){try{return empName(e)}catch(x){return (e.firstName||'')+' '+(e.lastName||'')}}
 window.gmLeaveGaps=function(a){try{
  var e=a&&empOf(a.employeeId);if(!e||!LV[a.type]||!a.from)return [];
  var u=byId('units',e.unitId);if(!u||u.type!=='branch')return [];
  var plan={};((a.coverage&&a.coverage.plan)||[]).forEach(function(p){plan[p.e+'|'+p.d]=p});
  var mates=(col.employees||[]).filter(function(x){return x.unitId===e.unitId&&x.id!==e.id}),td=todayISO(),out=[];
  days(a).forEach(function(d){if(d<td)return;
   var own=shOf(e.id,d),po=plan[e.id+'|'+d],ownS=own?own.scheduleId:(po&&po.prev)||null;if(!ownS)return;
   var k=kindOfSch(ownS);if(k!=='sun'&&k!=='moon')return;
   var rows=mates.filter(function(m){return works(m,d)&&!away(m.id,d,a.id)}).map(function(m){var s=shOf(m.id,d),sid=s?s.scheduleId:null,p=plan[m.id+'|'+d];if(p)sid=p.s||null;return {m:m,sid:sid,k:sid?kindOfSch(sid):null}});
   if(rows.some(function(r){return r.k===k}))return;
   var other=k==='sun'?'moon':'sun',nOther=rows.filter(function(r){return r.k===other}).length,cand=[];
   rows.forEach(function(r){var rank=r.k==='plus'?1:!r.sid?(monthSh(r.m.id,d)?2:4):(r.k===other&&nOther>1)?3:0;if(!rank)return;var warn=rank===4?'ამ თვეში გრაფიკში ცვლა არ აქვს':'';
    if(!warn){try{var ov={};ov[d]=ownS;var ri=restIssues(r.m.id,d,ownS,ov);if(ri&&ri.length)warn=String(ri[0])}catch(x){}}
    cand.push({id:r.m.id,name:nm(r.m),cur:r.sid,rank:rank,warn:warn})});
   cand.sort(function(x,y){return (x.warn?1:0)-(y.warn?1:0)||x.rank-y.rank||x.name.localeCompare(y.name)});
   out.push({d:d,k:k,sid:ownS,cand:cand,rows:rows.map(function(r){return [nm(r.m),r.sid]})})});
  return out}catch(x){return []}};
 function build(s){var a=byId('applications',s.id),tl='';try{tl=APP_TYPES[a.type].l}catch(x){}
  var h='<div class="gm-cov"><h2>ჩანაცვლება საჭიროა</h2><p class="small">'+E(nm(empOf(a.employeeId)))+' — '+E(tl)+', '+E(fmt(a.from))+(a.to&&a.to!==a.from?' – '+E(fmt(a.to)):'')+'. ამ დღეებში ობიექტზე ცვლა დაუფარავი რჩება. აირჩიეთ, ვინ გამოვა, და განაცხადი ამის შემდეგ დამტკიცდება.</p>';
  s.g.forEach(function(x,i){
   h+='<div class="gm-cov-d"><div class="gm-cov-h"><b>'+E(fmt(x.d))+'</b> · '+(x.k==='sun'?'დილის':'საღამოს')+' ცვლა დაუფარავია ('+E(schName(x.sid))+')</div><div class="small muted">ობიექტზე ამ დღეს: '+(x.rows.map(function(r){return E(r[0])+' — '+E(r[1]?schName(r[1]):'ისვენებს')}).join('; ')||'არავინ')+'</div>';
   if(!x.cand.length)h+='<div class="gm-cov-no">ამ ობიექტზე თავისუფალი თანამშრომელი არ არის — ცვლა დაუფარავი დარჩება, სანამ გრაფიკში სხვა ობიექტიდან არ ჩაწერთ.</div>';
   x.cand.forEach(function(c,j){var on=s.pick[i]===j;h+='<label class="gm-cov-o'+(on?' on':'')+'"><input type="radio" name="gmcov'+i+'"'+(on?' checked':'')+' onchange="gmCovPick('+i+','+j+')"><span><b>'+E(c.name)+'</b><small>'+E(c.cur?schName(c.cur):'დასვენების დღე')+' → '+E(schName(x.sid))+(c.warn?' · ⚠ '+E(c.warn):'')+'</small></span></label>'});
   if(x.cand.length){var off=s.pick[i]===-1;h+='<label class="gm-cov-o'+(off?' on':'')+'"><input type="radio" name="gmcov'+i+'"'+(off?' checked':'')+' onchange="gmCovPick('+i+',-1)"><span><b>დაუფარავი დარჩეს</b><small>ამ დღეს ეს ცვლა ცარიელი იქნება</small></span></label>'}
   h+='</div>'});
  h+='<div class="gm-cov-b"><button class="btn primary" id="gm-cov-go" onclick="gmCovGo()">გრაფიკის გასწორება და დამტკიცება</button><button class="btn" onclick="closeModal()">გაუქმება</button></div></div>';return h}
 function open(id,g){var s=window.__gmCov={id:id,g:g,pick:{},busy:0};g.forEach(function(x,i){s.pick[i]=x.cand.length?0:-1});openModal(build(s))}
 window.gmCovPick=function(i,j){var s=window.__gmCov;if(!s||s.busy)return;s.pick[i]=j;try{S.modal=build(s);render()}catch(e){}};
 window.gmCovGo=async function(){var s=window.__gmCov;if(!s||s.busy)return;s.busy=1;var b=document.getElementById('gm-cov-go');if(b){b.disabled=true;b.textContent='ინახება…'}
  var a=byId('applications',s.id),left=0,done=[];
  try{for(var i=0;i<s.g.length;i++){var x=s.g[i],j=s.pick[i],c=j>=0?x.cand[j]:null;if(!c){left++;continue}
    var r=shOf(c.id,x.d);if(c.warn&&c.rank!==4){if(r)await dbSet('shifts',r.id,Object.assign({},r,{scheduleId:x.sid,coverFor:a.id}));else await dbSet('shifts',uid(),{employeeId:c.id,date:x.d,scheduleId:x.sid,coverFor:a.id})}else await setShift(c.id,x.d,x.sid);
    r=shOf(c.id,x.d);if(!r||r.scheduleId!==x.sid)throw new Error('shift');
    done.push(c.name+' — '+fmt(x.d)+' '+schName(x.sid));
    try{await notify(c.id,'გრაფიკი შეიცვალა ('+nm(empOf(a.employeeId))+' — '+APP_TYPES[a.type].l+'): '+fmt(x.d)+' — '+schName(x.sid),'warn',{appId:a.id})}catch(e){}}
  }catch(e){s.busy=0;try{closeModal()}catch(x){}try{toast('ცვლა ვერ შეინახა — განაცხადი არ დამტკიცებულა')}catch(x){}return}
  try{if(done.length)await audit('leave.cover',nm(empOf(a.employeeId))+' — ჩანაცვლება: '+done.join('; ')+(left?' · დაუფარავი დარჩა '+left+' ცვლა':''))}catch(e){}
  window.__gmCovOk=s.id;try{closeModal()}catch(e){}
  try{await decide(s.id,'approved')}finally{window.__gmCovOk=null}
  try{if(left)toast('დამტკიცდა · დაუფარავი დარჩა '+left+' ცვლა')}catch(e){}};
 function ready(){try{return typeof decide==='function'&&typeof col==='object'&&col&&Array.isArray(col.applications)&&typeof shiftKind==='function'&&document.readyState!=='loading'}catch(e){return false}}
 var t0=Date.now();
 function install(){if(!ready()||(document.readyState!=='complete'&&Date.now()-t0<8000)){setTimeout(install,300);return}if(window.__gmCovInst)return;window.__gmCovInst=1;
  var orig=decide;
  var w=async function(id,stt){try{if(stt==='approved'&&window.__gmCovOk!==id){var a=byId('applications',id);
    if(a&&(a.status==='pending'||a.status==='proposed')&&LV[a.type]&&(typeof canApprove!=='function'||canApprove(a))){var g=window.gmLeaveGaps(a);if(g.length){open(id,g);return}}}}catch(e){}
   return orig.apply(this,arguments)};
  w.__gm=1;window.decide=w;try{decide=w}catch(e){}}
 install();
})();
/* V76 (Claude, 2026-12-09): ცვლის გაცვლა (მუდმივიც და დროებითიც) დასვენების წესის გამო აღარ იბლოკება.
   შრომის კოდექსის 24-ე მუხლის შემოწმება რჩება, მაგრამ მხოლოდ გაფრთხილებაა: თანამშრომელი ხედავს მას განაცხადის ფანჯარაში,
   მენეჯერი — დადასტურებისას („მაინც დადასტურება“). ავტომატური დადასტურებისას მენეჯერს შეტყობინება მიუვა. */
(function(){
 var st=document.createElement('style');st.id='gm-rw-css';st.textContent=
 '.gm-rw{background:#FFF4D1!important;color:#7A4F00!important;border:1px solid #F1D48A!important;border-radius:10px;padding:10px 12px;margin:8px 0;font-size:13.5px;line-height:1.45;text-align:left}'+
 '.gm-rw b{color:#5C3A00}.gm-rw small{display:block;margin-top:5px;color:#7A4F00;font-size:12.5px}';
 (document.head||document.documentElement).appendChild(st);
 function E(s){try{return esc(s)}catch(e){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}}
 var _pp=null,_sr=null;
 function warnOf(w){try{if(!w||!w.fromId||!w.toId)return [];var r=w.permanent?(_pp(w).iss||[]):(_sr(w)||[]);var seen={},out=[];r.forEach(function(x){x=String(x);if(!seen[x]){seen[x]=1;out.push(x)}});return out}catch(e){return []}}
 window.gmSwapWarn=warnOf;
 function box(iss,tail){var n=iss.length,sh=iss.slice(0,4);return '<div class="gm-rw">⚠ <b>ყურადღება — დასვენების წესი ირღვევა</b> (შრ. კოდ. მუხ. 24):<br>'+sh.map(E).join('<br>')+(n>sh.length?'<br>… და კიდევ '+(n-sh.length):'')+'<small>'+tail+'</small></div>'}
 function permNote(){if(val('at')!=='permswap')return;var b=document.getElementById('app-check');if(!b)return;var o=b.querySelector('.gm-rw');if(o)o.remove();
  var to=val('pm1'),from=val('af');if(!to||!from||!S.emp)return;var iss=warnOf({permanent:true,fromId:S.emp.id,toId:to,dateA:from});if(!iss.length)return;
  var r=b.querySelector('.lv-rule');var h=box(iss,'ეს მხოლოდ გაფრთხილებაა — განაცხადის გაგზავნა შეგიძლია. დაადასტურებს კოლეგა, შემდეგ მენეჯერი.');
  if(r)r.insertAdjacentHTML('beforebegin',h);else b.insertAdjacentHTML('beforeend',h)}
 function tempNote(){var el=document.getElementById('sw-prev');if(!el)return;var o=el.querySelector('.gm-rw');if(o)o.remove();if(!S.emp)return;
  var d,to,dB,s3=document.getElementById('sw3');if(S._sw){d=S._sw.d;to=S._sw.to}else{d=val('sw1');to=val('sw2')}dB=(s3&&s3.value)||d;if(!d||!to)return;
  var iss=warnOf({fromId:S.emp.id,toId:to,dateA:d,dateB:dB});if(!iss.length)return;
  var h=box(iss,'ეს მხოლოდ გაფრთხილებაა — მოთხოვნის გაგზავნა შეგიძლია.');var a=el.querySelector('.sw-after')||el;a.insertAdjacentHTML('beforeend',h)}
 function mgrs(w){var out=[];try{var m=(empOf(w.fromId)||{}).managerId;if(m)out=[m];else out=(col.users||[]).filter(function(u){return u.role==='admin'&&u.employeeId}).map(function(u){return u.employeeId})}catch(e){}return out}
 function nm(id){try{return empName(empOf(id))}catch(e){return ''}}
 function ask(id,w,iss){var n=iss.length,sh=iss.slice(0,8);window.__gmRw={id:id};
  openModal('<div class="ci-m"><h2>დასვენების წესი ირღვევა</h2><p>'+E(nm(w.fromId))+' ↔ '+E(nm(w.toId))+(w.permanent?' · მუდმივი გაცვლა '+E(fmt(w.dateA))+'-დან':' · '+E(fmt(w.dateA))+(w.dateB&&w.dateB!==w.dateA?' ↔ '+E(fmt(w.dateB)):''))+'</p>'+
   '<div class="gm-rw">⚠ გაცვლის შემდეგ (შრ. კოდ. მუხ. 24):<br>'+sh.map(E).join('<br>')+(n>sh.length?'<br>… და კიდევ '+(n-sh.length):'')+'</div>'+
   '<p class="small muted">ეს მხოლოდ გაფრთხილებაა — გაცვლის დადასტურება მაინც შეგიძლიათ.</p>'+
   '<div class="ci-b"><button class="btn" onclick="closeModal()">გაუქმება</button><button class="btn primary" id="gm-rw-go" onclick="gmRwGo()">მაინც დადასტურება</button></div></div>')}
 window.gmRwGo=async function(){var s=window.__gmRw;if(!s||s.busy)return;s.busy=1;var b=document.getElementById('gm-rw-go');if(b){b.disabled=true;b.textContent='ინახება…'}
  window.__gmRwOk=s.id;try{closeModal()}catch(e){}
  try{await decideSwap(s.id,'approved')}finally{window.__gmRwOk=null;window.__gmRw=null}};
 function ready(){try{return typeof permPlan==='function'&&typeof swapRestIssues==='function'&&typeof decideSwap==='function'&&typeof appCheck==='function'&&typeof swapCheck==='function'&&typeof col==='object'&&col&&document.readyState!=='loading'}catch(e){return false}}
 var t0=Date.now();
 function install(){if(!ready()||(document.readyState!=='complete'&&Date.now()-t0<8000)){setTimeout(install,300);return}if(window.__gmRwInst)return;window.__gmRwInst=1;
  _pp=permPlan;_sr=swapRestIssues;
  var pp=function(w){var r=_pp.apply(this,arguments);try{r.warn=r.iss;r.iss=[]}catch(e){}return r};pp.__gm=1;window.permPlan=pp;try{permPlan=pp}catch(e){}
  var sr=function(){return []};sr.__gm=1;window.swapRestIssues=sr;try{swapRestIssues=sr}catch(e){}
  var _ac=appCheck,ac=function(){var r=_ac.apply(this,arguments);try{permNote()}catch(e){}return r};ac.__gm=1;window.appCheck=ac;try{appCheck=ac}catch(e){}
  var _sc=swapCheck,sc=function(){var r=_sc.apply(this,arguments);try{tempNote()}catch(e){}return r};sc.__gm=1;window.swapCheck=sc;try{swapCheck=sc}catch(e){}
  var _ds=decideSwap;
  var ds=async function(id,stt,auto){var w=null,iss=[];
   try{w=byId('swaps',id);if(w&&stt==='approved'&&w.status==='pending')iss=warnOf(w)}catch(e){iss=[]}
   if(iss.length&&!auto&&window.__gmRwOk!==id){try{ask(id,w,iss);return}catch(e){}}
   var res=await _ds.apply(this,arguments);
   try{if(iss.length){var n=byId('swaps',id);if(n&&n.status==='approved'){var who=nm(w.fromId)+' ↔ '+nm(w.toId),txt=iss.slice(0,3).join('; ');
     if(auto){var ms=mgrs(w);for(var i=0;i<ms.length;i++){try{await notify(ms[i],'⚠ ცვლის გაცვლა ავტომატურად დადასტურდა, დასვენების წესი ირღვევა ('+who+'): '+txt,'warn',{swapId:id})}catch(e){}}}
     try{await audit('swap.rest-warning',who+(auto?' · ავტომატურად':'')+' · '+txt)}catch(e){}}}}catch(e){}
   return res};
  ds.__gm=1;window.decideSwap=ds;try{decideSwap=ds}catch(e){}}
 install();
})();
/* V77 (Claude, 2026-12-09): ცვლის გაცვლის განმეორებითი განაცხადი. თუ იმავე კოლეგასთან გაცვლა უკვე გაგზავნილია და პასუხს ელოდება,
   ფანჯარა ამას პირდაპირ წერს (ვის ელოდება) და მეორედ გაგზავნას არ უშვებს — ორი ერთნაირი მუდმივი გაცვლა ერთმანეთს გააბათილებდა. */
(function(){
 var st=document.createElement('style');st.id='gm-dup-css';st.textContent=
 '.gm-dup{background:#E8F1FB;color:#143A6B;border:1px solid #B9D3F3;border-radius:10px;padding:10px 12px;margin:8px 0;font-size:13.5px;line-height:1.45;text-align:left}.gm-dup b{color:#0E2C54}'+
 '#na-send.gm-dup-off,.sw-send.gm-dup-off{opacity:.55;filter:grayscale(.4)}';
 (document.head||document.documentElement).appendChild(st);
 function E(s){try{return esc(s)}catch(e){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}}
 function nm(id){try{return empName(empOf(id))}catch(e){return ''}}
 function open(w){return w&&(w.status==='awaiting_mate'||w.status==='pending')}
 function findPerm(me,to){return (col.swaps||[]).filter(function(w){return open(w)&&w.permanent&&((w.fromId===me&&w.toId===to)||(w.fromId===to&&w.toId===me))}).sort(function(a,b){return String(a.createdAt||'').localeCompare(String(b.createdAt||''))})[0]||null}
 function findTemp(me,to,d,dB){return (col.swaps||[]).filter(function(w){return open(w)&&!w.permanent&&((w.fromId===me&&w.toId===to&&w.dateA===d&&(w.dateB||w.dateA)===dB)||(w.fromId===to&&w.toId===me&&w.dateA===dB&&(w.dateB||w.dateA)===d))})[0]||null}
 window.gmSwapDup=function(me,to,perm,d,dB){try{return perm?findPerm(me,to):findTemp(me,to,d,dB||d)}catch(e){return null}};
 function text(w,me){var mine=w.fromId===me,other=nm(mine?w.toId:w.fromId),what=w.permanent?'მუდმივი გაცვლის განაცხადი ('+fmt(w.dateA)+'-დან)':'ცვლის გაცვლის მოთხოვნა ('+fmt(w.dateA)+(w.dateB&&w.dateB!==w.dateA?' / '+fmt(w.dateB):'')+')';
  if(!mine)return {h:'კოლეგამ (<b>'+E(other)+'</b>) უკვე გამოგიგზავნა '+what+' — ის შენს პასუხს ელოდება. უპასუხე შეტყობინებებში; ახლის გაგზავნა საჭირო არ არის.',t:'კოლეგამ უკვე გამოგიგზავნა ეს მოთხოვნა — უპასუხე შეტყობინებებში',b:'ელოდება შენს პასუხს'};
  if(w.status==='pending')return {h:what+' <b>უკვე გაგზავნილია</b>: '+E(other)+' დათანხმდა, ახლა ელოდება მენეჯერის დადასტურებას. ხელახლა გაგზავნა საჭირო არ არის.',t:'უკვე გაგზავნილია — ელოდება მენეჯერის დადასტურებას',b:'უკვე გაგზავნილია · ელოდება მენეჯერს'};
  return {h:what+' <b>უკვე გაგზავნილია</b> და ელოდება კოლეგის ('+E(other)+') თანხმობას. ხელახლა გაგზავნა საჭირო არ არის.',t:'უკვე გაგზავნილია — ელოდება კოლეგის თანხმობას',b:'უკვე გაგზავნილია · ელოდება თანხმობას'}}
 function btn(on,label){var b=document.getElementById('na-send')||document.querySelector('.modal button[onclick="sendSwap()"],button.sw-send[onclick="sendSwap()"]');if(!b)return;var l=document.getElementById('na-sendl');
  if(on){if(!b.classList.contains('gm-dup-off')){b.classList.add('gm-dup-off');if(l){b.setAttribute('data-gm-l',l.textContent)}}if(l)l.textContent=label}
  else if(b.classList.contains('gm-dup-off')){b.classList.remove('gm-dup-off');var o=b.getAttribute('data-gm-l');if(l&&o)l.textContent=o;b.removeAttribute('data-gm-l')}}
 function cur(){try{if(!S.emp)return null;var me=S.emp.id,at=val('at');
   if(at==='permswap'){var to=val('pm1');return to?findPerm(me,to):null}
   var sp=document.getElementById('sw-prev');if(!sp||(at&&at!=='swap'))return null;var d,to2,s3=document.getElementById('sw3');if(S._sw){d=S._sw.d;to2=S._sw.to}else{d=val('sw1');to2=val('sw2')}if(!d||!to2)return null;return findTemp(me,to2,d,(s3&&s3.value)||d)}catch(e){return null}}
 function note(){var host=val('at')==='permswap'?document.getElementById('app-check'):document.getElementById('sw-prev');
  document.querySelectorAll('.gm-dup').forEach(function(x){x.remove()});var w=cur();
  if(!w||!host){btn(false);return}var t=text(w,S.emp.id);host.insertAdjacentHTML('afterbegin','<div class="gm-dup">ℹ '+t.h+'</div>');btn(true,t.b)}
 function ready(){try{return typeof submitApp==='function'&&typeof sendSwap==='function'&&typeof appCheck==='function'&&typeof swapCheck==='function'&&typeof col==='object'&&col&&document.readyState!=='loading'}catch(e){return false}}
 var t0=Date.now();
 function install(){if(!ready()||(document.readyState!=='complete'&&Date.now()-t0<8000)){setTimeout(install,300);return}if(window.__gmDupInst)return;window.__gmDupInst=1;
  var _ac=appCheck,ac=function(){var r=_ac.apply(this,arguments);try{note()}catch(e){}return r};ac.__gm=1;ac.__gmDup=1;window.appCheck=ac;try{appCheck=ac}catch(e){}
  var _sc=swapCheck,sc=function(){var r=_sc.apply(this,arguments);try{note()}catch(e){}return r};sc.__gm=1;sc.__gmDup=1;window.swapCheck=sc;try{swapCheck=sc}catch(e){}
  var _sa=submitApp,sa=function(){try{if(val('at')==='permswap'){var w=cur();if(w){toast(text(w,S.emp.id).t);return Promise.resolve()}}}catch(e){}return _sa.apply(this,arguments)};sa.__gmDup=1;window.submitApp=sa;try{submitApp=sa}catch(e){}
  var _ss=sendSwap,ss=function(){try{var w=cur();if(w&&!w.permanent){toast(text(w,S.emp.id).t);return Promise.resolve()}}catch(e){}return _ss.apply(this,arguments)};ss.__gmDup=1;window.sendSwap=ss;try{sendSwap=ss}catch(e){}}
 install();
})();
/* V78–V79 (Claude, 2026-12-09): 1) შვებულების განაცხადში თანამშრომელი თვითონ უთითებს, ვინ იმუშავებს მის ნაცვლად დილით და ვინ საღამოს —
   ჩანაცვლების გეგმა ამ არჩევანით დგება და თანხმობის მოთხოვნა სწორედ ამ კოლეგებს მიუვათ.
   2) მენეჯერს შეუძლია ნებისმიერ დროს დაადასტუროს — შვებულებაც და ცვლის გაცვლაც — მაშინაც, როცა კოლეგა ჯერ არ დათანხმებულა ან უარი თქვა:
   სისტემა ეუბნება, ვინ არ დათანხმებულა, სთხოვს მიზეზს და ატარებს. */
(function(){
 var PL={paid:1,unpaid:1,admin:1,alt:1};
 var st=document.createElement('style');st.id='gm-fc-css';st.textContent=
 '.gm-pk{border:1.5px solid #D9D3F0;border-radius:14px;padding:12px 12px 10px;margin:12px 0 8px;background:#FBFAFE;text-align:left}'+
 '.gm-pk-h{font-weight:700;font-size:15px;margin-bottom:2px}.gm-pk-s{font-size:12.5px;color:#5E5A6E;margin-bottom:8px}'+
 '.gm-pk-r{display:flex;align-items:center;gap:8px;margin-top:8px}.gm-pk-r>span{flex:none;width:82px;font-size:13.5px;font-weight:600}'+
 '.gm-pk-r select{flex:1;min-width:0;min-height:44px;border:1.5px solid #DCD8EA;border-radius:10px;padding:0 10px;font:inherit;font-size:14.5px;background:#fff;color:#1F1D2B}'+
 '.gm-pk-r select.gm-need{border-color:#E0A23A;background:#FFFBF0}'+
 '.gm-fc h2{margin:0 0 6px}.gm-fc-l{border:1px solid #E4E1EE;border-radius:12px;padding:4px 12px;margin:10px 0;background:#FBFAFE}'+
 '.gm-fc-r{display:flex;gap:10px;justify-content:space-between;align-items:flex-start;padding:8px 0;border-bottom:1px solid #EEEBF5;font-size:14px}.gm-fc-r:last-child{border-bottom:0}'+
 '.gm-fc-r small{display:block;color:#5E5A6E;font-size:12.5px}.gm-fc-p{flex:none;font-size:12.5px;font-weight:600;border-radius:999px;padding:3px 9px;white-space:nowrap}'+
 '.gm-fc-p.w{background:#FFF4D1;color:#7A4F00}.gm-fc-p.n{background:#FDE7E7;color:#B42318}.gm-fc-p.o{background:#E3F4E8;color:#1E6B3A}'+
 '.gm-fc textarea{width:100%;box-sizing:border-box;min-height:74px;border:1.5px solid #DCD8EA;border-radius:10px;padding:9px 10px;font:inherit;font-size:14.5px;margin-top:4px}'+
 '.gm-fc-b{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.gm-fc-b .btn{flex:1;min-height:46px}';
 (document.head||document.documentElement).appendChild(st);
 function E(s){try{return esc(s)}catch(e){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}}
 function nm(id){try{return empName(empOf(id))}catch(e){return ''}}
 function kindS(sid){try{var s=sid&&byId('schedules',sid);if(!s)return '';return s.start>='15:00'?'e':s.start<'12:00'?'m':'x'}catch(e){return ''}}
 function curOf(id,d){try{var s=shiftAt(id,d);return s?s.scheduleId:null}catch(e){return null}}
 /* ---------- 1. who works instead of me ---------- */
 var LONG=14;
 function spanDays(f,t){try{return f&&t&&t>=f?dayRange(f,t).length:0}catch(e){return 0}}
 function longPlan(a,n){var e=empOf(a.employeeId);if(!e)return null;var plan=[];dayRange(a.from,a.to).forEach(function(d){var own=shiftAt(e.id,d);if(own)plan.push({e:e.id,d:d,s:null,prev:own.scheduleId,prevUnitId:own.unitId||null})});
  return {required:[],answers:{},plan:plan,applied:false,long:true,note:'ხანგრძლივი არყოფნა ('+n+' დღე): კოლეგების გრაფიკი ავტომატურად არ იცვლება. შემცვლელი გრაფიკში ჩაწერეთ ხელით ან თვის გრაფიკთან ერთად.'}}
 function ctx(){try{var t=val('at');if(!PL[t])return null;if(spanDays(val('af'),val('at2')||val('af'))>LONG)return null;var e=S.modalEmp||S.emp;if(!e)return null;e=empOf(e.id)||e;var u=byId('units',e.unitId);if(!u||u.type!=='branch')return null;
   var mates=(col.employees||[]).filter(function(x){return x.status==='active'&&x.unitId===e.unitId&&x.id!==e.id}).sort(function(a,b){return nm(a.id).localeCompare(nm(b.id),'ka')});
   if(!mates.length)return null;return {t:t,e:e,from:val('af'),to:val('at2')||val('af'),mates:mates}}catch(x){return null}}
 function draft(){return (S._na&&S._na.v)||(window.__gmPkV=window.__gmPkV||{})}
 function defPick(c){var v=draft();if(v['gm-cm']===undefined&&v['gm-ce']===undefined&&c.from){var m=c.mates.filter(function(x){return kindS(curOf(x.id,c.from))==='m'}),e=c.mates.filter(function(x){return kindS(curOf(x.id,c.from))==='e'});
   if(m.length===1)v['gm-cm']=m[0].id;if(e.length===1)v['gm-ce']=e[0].id}return v}
 function lab(x,c){var s='';if(c.from&&c.from===c.to){var k=kindS(curOf(x.id,c.from));s=' · ახლა: '+(k==='m'?'დილა':k==='e'?'საღამო':k==='x'?'შუადღე':'ისვენებს')}return nm(x.id)+s}
 function warns(a,pk){var out=[];try{var days=dayRange(a.from,a.to||a.from);[[pk.m,SH_M],[pk.e,SH_E]].forEach(function(p){var id=p[0],s=p[1];if(!id||id==='none')return;var ov={};days.forEach(function(d){ov[d]=s});
    days.forEach(function(d){if(curOf(id,d)===s)return;(restIssues(id,d,s,ov)||[]).forEach(function(x){out.push(nm(id)+' '+fmt(d).slice(0,5)+': '+x)})})})}catch(e){}
   var seen={};return out.filter(function(x){if(seen[x])return false;seen[x]=1;return true})}
 function pickBox(){var b=document.getElementById('app-check');if(!b)return;var o=b.querySelector('.gm-pk');if(o)o.remove();var c=ctx();if(!c)return;var v=defPick(c);
  function sel(id,cur){return '<select id="'+id+'" class="'+(cur?'':'gm-need')+'" onchange="naSave(this);appCheck()"><option value="">— აირჩიე —</option>'+c.mates.map(function(x){return '<option value="'+E(x.id)+'"'+(cur===x.id?' selected':'')+'>'+E(lab(x,c))+'</option>'}).join('')+'<option value="none"'+(cur==='none'?' selected':'')+'>არავინ — ცვლა ცარიელი დარჩება</option></select>'}
  var w=[];if(c.from&&c.to>=c.from)w=warns({from:c.from,to:c.to},{m:v['gm-cm'],e:v['gm-ce']});
  var same=v['gm-cm']&&v['gm-cm']!=='none'&&v['gm-cm']===v['gm-ce'];
  b.insertAdjacentHTML('beforeend','<div class="gm-pk"><div class="gm-pk-h">ვინ იმუშავებს '+(c.e.id===S.emp.id?'შენ':'მის')+' ნაცვლად</div><div class="gm-pk-s">არჩეულ კოლეგებს თანხმობის მოთხოვნა გაეგზავნებათ.</div>'+
   '<div class="gm-pk-r"><span>☀ დილით</span>'+sel('gm-cm',v['gm-cm']||'')+'</div><div class="gm-pk-r"><span>🌙 საღამოს</span>'+sel('gm-ce',v['gm-ce']||'')+'</div>'+
   (same?'<div class="gm-rw" style="margin-bottom:0">⚠ დილით და საღამოს ერთი და იგივე თანამშრომელი ვერ იქნება.</div>':'')+
   (w.length?'<div class="gm-rw" style="margin-bottom:0">⚠ <b>დასვენების წესი</b> (შრ. კოდ. მუხ. 24): '+w.slice(0,3).map(E).join('; ')+(w.length>3?' … და კიდევ '+(w.length-3):'')+'<small>ეს მხოლოდ გაფრთხილებაა — გაგზავნა შეგიძლია.</small></div>':'')+'</div>')}
 function readPick(c){var v=draft(),m=document.getElementById('gm-cm'),e=document.getElementById('gm-ce');return {m:m?m.value:(v['gm-cm']||''),e:e?e.value:(v['gm-ce']||'')}}
 function planFromPick(a,pk,by){var e=empOf(a.employeeId);var who=by==='mgr'?'შემცვლელები მიუთითა მენეჯერმა.':'შემცვლელები მიუთითა თანამშრომელმა.';if(!e)return null;var days=dayRange(a.from,a.to||a.from),plan=[],skip=[];
  var ids=[pk.m,pk.e].map(function(x){return x&&x!=='none'&&empOf(x)?x:null});
  days.forEach(function(d){var own=shiftAt(e.id,d);if(own)plan.push({e:e.id,d:d,s:null,prev:own.scheduleId,prevUnitId:own.unitId||null});
   [[ids[0],SH_M],[ids[1],SH_E]].forEach(function(p){var id=p[0],s=p[1];if(!id)return;if(onLeave(id,d)){skip.push(nm(id)+' '+fmt(d).slice(0,5)+' შვებულებაშია');return}var cur=shiftAt(id,d),prev=cur?cur.scheduleId:null;if(prev!==s)plan.push({e:id,d:d,s:s,prev:prev})})});
  var req=[];ids.forEach(function(x){if(x&&req.indexOf(x)<0)req.push(x)});var w=warns(a,pk),note=[];
  if(!ids[0])note.push('დილის ცვლაზე შემცვლელი არ არის მითითებული.');if(!ids[1])note.push('საღამოს ცვლაზე შემცვლელი არ არის მითითებული.');
  if(skip.length)note.push(skip.join('; ')+'.');if(w.length)note.push('⚠ დასვენების წესი (შრ. კოდ. მუხ. 24): '+w.slice(0,4).join('; ')+(w.length>4?' … და კიდევ '+(w.length-4):'')+'.');
  return {required:req,answers:{},plan:plan,applied:false,note:who+(note.length?' ':'')+note.join(' '),pick:{m:pk.m||'none',e:pk.e||'none',by:by==='mgr'?'mgr':(pk.by||'emp')}}}
 window.gmPlanFromPick=planFromPick;
 /* ---------- 1b. approver sets or changes who works instead ---------- */
 function matesOf(a){var e=empOf(a.employeeId);if(!e)return [];var u=byId('units',e.unitId);if(!u||u.type!=='branch')return [];return (col.employees||[]).filter(function(x){return x.status==='active'&&x.unitId===e.unitId&&x.id!==e.id}).sort(function(x,y){return nm(x.id).localeCompare(nm(y.id),'ka')})}
 function curPick(a){var c=a.coverage||{};if(c.pick)return {m:c.pick.m,e:c.pick.e};var pk={m:'',e:''};(c.plan||[]).forEach(function(p){if(p.e===a.employeeId)return;if(p.s===SH_M&&!pk.m)pk.m=p.e;if(p.s===SH_E&&!pk.e)pk.e=p.e});
  (c.required||[]).forEach(function(id){if(id===pk.m||id===pk.e)return;var k=kindS(curOf(id,a.from));if(k==='m'&&!pk.m)pk.m=id;else if(k==='e'&&!pk.e)pk.e=id});return pk}
 function edBody(id){var s=window.__gmPe;var a=byId('applications',id);if(!a||!s)return '';var c={from:a.from,to:a.to||a.from,mates:s.mates},T='';try{T=APP_TYPES[a.type].l}catch(e){}
  function sel(k,cur){return '<select class="'+(cur?'':'gm-need')+'" onchange="gmPkSet(\''+k+'\',this.value)"><option value="">— აირჩიე —</option>'+c.mates.map(function(x){return '<option value="'+E(x.id)+'"'+(cur===x.id?' selected':'')+'>'+E(lab(x,c))+'</option>'}).join('')+'<option value="none"'+(cur==='none'?' selected':'')+'>არავინ — ცვლა ცარიელი დარჩება</option></select>'}
  var w=warns(a,s.pk),same=s.pk.m&&s.pk.m!=='none'&&s.pk.m===s.pk.e;
  return '<div class="gm-fc"><h2>ვინ იმუშავებს ნაცვლად</h2><p class="small">'+E(nm(a.employeeId))+' — '+E(T)+', '+E(fmt(a.from))+(a.to&&a.to!==a.from?' – '+E(fmt(a.to)):'')+(a.reason?'<br><span class="muted">„'+E(a.reason)+'“</span>':'')+'</p>'+
   '<div class="gm-pk" style="margin-top:0"><div class="gm-pk-r" style="margin-top:0"><span>☀ დილით</span>'+sel('m',s.pk.m)+'</div><div class="gm-pk-r"><span>🌙 საღამოს</span>'+sel('e',s.pk.e)+'</div>'+
   (same?'<div class="gm-rw" style="margin-bottom:0">⚠ დილით და საღამოს ერთი და იგივე თანამშრომელი ვერ იქნება.</div>':'')+
   (w.length?'<div class="gm-rw" style="margin-bottom:0">⚠ <b>დასვენების წესი</b> (შრ. კოდ. მუხ. 24): '+w.slice(0,3).map(E).join('; ')+(w.length>3?' … და კიდევ '+(w.length-3):'')+'<small>ეს მხოლოდ გაფრთხილებაა — შენახვა შეგიძლიათ.</small></div>':'')+'</div>'+
   '<p class="small muted">შენახვის შემდეგ არჩეულ კოლეგებს თანხმობის მოთხოვნა ხელახლა გაეგზავნებათ; გრაფიკი დადასტურებისას ჩაიწერება.</p>'+
   '<div class="gm-fc-b"><button class="btn" onclick="coverModal(\''+id+'\')">უკან</button><button class="btn primary" id="gm-pe-go" onclick="gmPkSave()">შენახვა</button></div></div>'}
 window.gmPkEdit=function(id){var a=byId('applications',id);var mates=a?matesOf(a):[];if(!a||a.status!=='pending'||!PL[a.type]||!canApprove(a)||!mates.length)return window.__gmRfOrig?window.__gmRfOrig(id):null;
  window.__gmPe={id:id,mates:mates,pk:curPick(a)};openModal(edBody(id))};
 window.gmPkSet=function(k,v){var s=window.__gmPe;if(!s||s.busy)return;s.pk[k]=v;try{S.modal=edBody(s.id);render()}catch(e){}};
 window.gmPkSave=async function(){var s=window.__gmPe;if(!s||s.busy)return;var a=byId('applications',s.id);if(!a||a.status!=='pending')return;var pk=s.pk;
  if(!pk.m||!pk.e){try{toast('აირჩიეთ, ვინ იმუშავებს დილით და ვინ საღამოს')}catch(e){}return}if(pk.m!=='none'&&pk.m===pk.e){try{toast('დილით და საღამოს ერთი და იგივე თანამშრომელი ვერ იქნება')}catch(e){}return}
  s.busy=1;var b=document.getElementById('gm-pe-go');if(b){b.disabled=true;b.textContent='ინახება…'}
  try{var cv=planFromPick(a,pk,'mgr');if(!cv)return;await saveApp(Object.assign({},a,{coverage:cv}),'ჩანაცვლების გეგმა განახლდა: დილა — '+(pk.m==='none'?'არავინ':nm(pk.m))+', საღამო — '+(pk.e==='none'?'არავინ':nm(pk.e)));
   for(var i=0;i<cv.required.length;i++){try{await notify(cv.required[i],'შვებულების ჩანაცვლების გეგმა განახლდა. ნახე გრაფიკი და დაადასტურე პასუხი.','warn',{cover:true,appId:s.id})}catch(e){}}
   window.__gmPe=null;try{toast('გეგმა შეინახა')}catch(e){}coverModal(s.id)}catch(e){s.busy=0;try{toast('გეგმა ვერ შეინახა')}catch(x){}}};
 /* ---------- 2. manager may approve at any time ---------- */
 function forced(id){var f=window.__gmForce;return !!(f&&f.id===id&&Date.now()-f.at<600000)}
 function leaveInfo(a){var c=a.coverage||{},req=c.required||[],ans=c.answers||{},rows=req.map(function(id){var x=ans[id];return {id:id,name:nm(id),st:x?(x.ok===true?'o':'n'):'w',cm:x&&x.comment||''}});
  var no=rows.filter(function(r){return r.st==='n'}),wt=rows.filter(function(r){return r.st==='w'}),ok=rows.length-no.length-wt.length,head;
  if(no.length)head=(no.length>1?'კოლეგებმა უარი თქვეს':'კოლეგამ უარი თქვა')+': '+no.map(function(r){return r.name}).join(', ')+(wt.length?'; ჯერ არ უპასუხია: '+wt.map(function(r){return r.name}).join(', '):'');
  else if(wt.length&&wt.length===rows.length)head=rows.length>1?(rows.length===2?'ორივე კოლეგა':'არც ერთი კოლეგა')+' ჯერ არ დათანხმებულა ('+ok+'/'+rows.length+')':'კოლეგა ჯერ არ დათანხმებულა: '+wt[0].name;
  else if(wt.length)head='ჯერ არ დათანხმებულა: '+wt.map(function(r){return r.name}).join(', ')+' ('+ok+'/'+rows.length+')';else head='';
  return {rows:rows,head:head,ok:ok,n:rows.length,short:no.length?'კოლეგის უარის მიუხედავად':'კოლეგების თანხმობის გარეშე ('+ok+'/'+rows.length+')'}}
 function askLeave(id,a,cs){var i=leaveInfo(a),T='';try{T=APP_TYPES[a.type].l}catch(e){}var extra=cs&&cs.issue&&!/თანხმობა მოსალოდნელია|უარი თქვა/.test(cs.issue)?cs.issue:'';
  window.__gmFc={k:'a',id:id,short:i.head?i.short:'ჩანაცვლების გეგმის მიუხედავად'};
  openModal('<div class="gm-fc"><h2>'+(i.head?'კოლეგების თანხმობა არ არის':'ჩანაცვლება მოუგვარებელია')+'</h2><p class="small">'+E(nm(a.employeeId))+' — '+E(T)+', '+E(fmt(a.from))+(a.to&&a.to!==a.from?' – '+E(fmt(a.to)):'')+'</p>'+
   (i.head?'<p><b>'+E(i.head)+'.</b></p>':'')+
   (i.rows.length?'<div class="gm-fc-l">'+i.rows.map(function(r){return '<div class="gm-fc-r"><div><b>'+E(r.name)+'</b>'+(r.cm?'<small>„'+E(r.cm)+'“</small>':'')+'</div><span class="gm-fc-p '+r.st+'">'+(r.st==='o'?'✓ დათანხმდა':r.st==='n'?'✕ უარი':'⏳ არ უპასუხია')+'</span></div>'}).join('')+'</div>':'')+
   (extra?'<div class="gm-rw">'+E(extra)+'</div>':'')+
   '<label class="small" for="gm-fc-c"><b>რატომ ადასტურებთ მაინც</b> (სავალდებულო)</label><textarea id="gm-fc-c" placeholder="მიზეზი — ჩაიწერება ისტორიაში და მიუვა თანამშრომელს"></textarea>'+
   '<div class="gm-fc-b"><button class="btn" onclick="closeModal()">გაუქმება</button><button class="btn primary" id="gm-fc-go" onclick="gmFcGo()">მაინც დადასტურება</button></div></div>')}
 function askSwap(id,w){window.__gmFc={k:'w',id:id};
  openModal('<div class="gm-fc"><h2>კოლეგის თანხმობა არ არის</h2><p class="small">'+E(nm(w.fromId))+' ↔ '+E(nm(w.toId))+(w.permanent?' · მუდმივი გაცვლა '+E(fmt(w.dateA))+'-დან':' · '+E(fmt(w.dateA))+(w.dateB&&w.dateB!==w.dateA?' ↔ '+E(fmt(w.dateB)):''))+'</p>'+
   '<p><b>'+E(nm(w.toId))+' ჯერ არ დათანხმებულა.</b></p>'+
   '<label class="small" for="gm-fc-c"><b>რატომ ადასტურებთ მაინც</b> (სავალდებულო)</label><textarea id="gm-fc-c" placeholder="მიზეზი — ჩაიწერება ისტორიაში"></textarea>'+
   '<div class="gm-fc-b"><button class="btn" onclick="closeModal()">გაუქმება</button><button class="btn primary" id="gm-fc-go" onclick="gmFcGo()">მაინც დადასტურება</button></div></div>')}
 window.gmFcGo=async function(){var s=window.__gmFc;if(!s||s.busy)return;var t=document.getElementById('gm-fc-c'),c=t?String(t.value||'').trim():'';if(!c){try{toast('მიუთითეთ მიზეზი')}catch(e){}if(t)t.focus();return}
  s.busy=1;var b=document.getElementById('gm-fc-go');if(b){b.disabled=true;b.textContent='ინახება…'}
  try{if(s.k==='a'){var cm=s.short+' — '+c;window.__gmForce={id:s.id,at:Date.now(),comment:cm};try{closeModal()}catch(e){}
     await decide(s.id,'approved',cm)}
   else{var w=byId('swaps',s.id);if(!w||w.status!=='awaiting_mate'){try{closeModal()}catch(e){}return}var now=new Date().toISOString();
     await dbSet('swaps',w.id,Object.assign({},w,{status:'pending',mateSkipped:true,mateSkippedBy:S.emp.id,deadline:null,history:(w.history||[]).concat([{at:now,by:S.emp.id,byName:empName(S.emp),text:'მენეჯერი ადასტურებს კოლეგის თანხმობის გარეშე: '+c}])}));
     try{await audit('swap.force',nm(w.fromId)+' ↔ '+nm(w.toId)+' · კოლეგის თანხმობის გარეშე · '+c)}catch(e){}
     try{closeModal()}catch(e){}await decideSwap(s.id,'approved')}}
  finally{window.__gmFc=null}};
 function ready(){try{return typeof decide==='function'&&typeof decideSwap==='function'&&typeof coverHard==='function'&&typeof coverState==='function'&&typeof coverPlan==='function'&&typeof lockApprove==='function'&&typeof submitApp==='function'&&typeof appCheck==='function'&&typeof rqSwapCard==='function'&&typeof col==='object'&&col&&document.readyState!=='loading'}catch(e){return false}}
 var t0=Date.now();
 function install(){if(!ready()||(document.readyState!=='complete'&&Date.now()-t0<8000)||(!window.__gmCovInst&&Date.now()-t0<12000)||(!window.__gmRwInst&&Date.now()-t0<12000)||(!window.__gmDupInst&&Date.now()-t0<12000)){setTimeout(install,300);return}if(window.__gmFcInst)return;window.__gmFcInst=1;
  /* employee's choice builds the plan */
  var _cp=coverPlan,cp=function(a){try{if(a&&a.from&&a.to&&!((APP_TYPES[a.type]||{}).hours)){var n=spanDays(a.from,a.to);if(n>LONG){var lp=longPlan(a,n);if(lp)return lp}}}catch(e){}
   try{if(a&&PL[a.type]&&a.from){var pk=(a.coverage&&a.coverage.pick)||null,g=window.__gmPick;if(!pk&&!a.coverage&&g&&g.emp===a.employeeId&&Date.now()-g.at<60000)pk={m:g.m,e:g.e};if(pk){var r=planFromPick(a,pk,pk.by);if(r)return r}}}catch(e){}return _cp.apply(this,arguments)};cp.__gm=1;window.coverPlan=cp;try{coverPlan=cp}catch(e){}
  var _ac=appCheck,ac=function(){var r=_ac.apply(this,arguments);try{pickBox()}catch(e){}return r};ac.__gm=1;ac.__gmFc=1;window.appCheck=ac;try{appCheck=ac}catch(e){}
  var _sa=submitApp,sa=function(){var c=null;try{c=ctx()}catch(e){}if(!c)return _sa.apply(this,arguments);var pk=readPick(c);
   if(!pk.m||!pk.e){try{toast('აირჩიე, ვინ იმუშავებს დილით და ვინ საღამოს')}catch(e){}var el=document.getElementById(!pk.m?'gm-cm':'gm-ce');if(el){try{el.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}}return Promise.resolve()}
   if(pk.m!=='none'&&pk.m===pk.e){try{toast('დილით და საღამოს ერთი და იგივე თანამშრომელი ვერ იქნება')}catch(e){}return Promise.resolve()}
   window.__gmPick={emp:c.e.id,m:pk.m,e:pk.e,at:Date.now()};var p;try{p=_sa.apply(this,arguments)}catch(x){window.__gmPick=null;throw x}
   return Promise.resolve(p).then(function(r){window.__gmPick=null;return r},function(x){window.__gmPick=null;throw x})};sa.__gmFc=1;window.submitApp=sa;try{submitApp=sa}catch(e){}
  if(typeof refreshLeaveCover==='function'){window.__gmRfOrig=refreshLeaveCover;var rf=function(id){return window.gmPkEdit(id)};rf.__gm=1;window.refreshLeaveCover=rf;try{refreshLeaveCover=rf}catch(e){}}
  /* consent no longer locks the approver */
  var _ch=coverHard,ch=function(a){try{if(a&&forced(a.id))return false}catch(e){}return _ch.apply(this,arguments)};ch.__gm=1;window.coverHard=ch;try{coverHard=ch}catch(e){}
  var _la=lockApprove,la=function(h,a){try{if(a&&typeof canApprove==='function'&&canApprove(a))return h}catch(e){}return _la.apply(this,arguments)};la.__gm=1;window.lockApprove=la;try{lockApprove=la}catch(e){}
  var _d=decide,d=async function(id,stt,c){var fc=false;try{if(stt==='approved'){var a=byId('applications',id);
     if(a&&a.status==='pending'&&(typeof canApprove!=='function'||canApprove(a))){if(forced(id)){fc=true;if(!c)c=window.__gmForce.comment}else if(_ch(a)){var cs=coverState(a);if(!cs.ready){askLeave(id,a,cs);return}}}}}catch(e){}
   var res=await _d.call(this,id,stt,c);
   if(fc){try{var n=byId('applications',id);if(n&&n.status!=='pending'){window.__gmForce=null;if(n.status==='approved')await audit('app.force',nm(n.employeeId)+' · '+c)}}catch(e){}}
   return res};d.__gm=1;d.__gmFc=1;window.decide=d;try{decide=d}catch(e){}
  var _ds=decideSwap,ds=async function(id,stt,auto){try{if(stt==='approved'&&!auto){var w=byId('swaps',id);if(w&&w.status==='awaiting_mate'&&isMgr()&&w.fromId!==S.emp.id&&w.toId!==S.emp.id){askSwap(id,w);return}}}catch(e){}
   return _ds.apply(this,arguments)};ds.__gm=1;ds.__gmFc=1;window.decideSwap=ds;try{decideSwap=ds}catch(e){}
  if(typeof viewSwap==='function'){var _vs=viewSwap,vs=function(id){var r=_vs.apply(this,arguments);try{var w=byId('swaps',id);if(!w||!S.modal)return r;var me=S.emp&&S.emp.id,open=w.status==='pending'||w.status==='awaiting_mate',b='';
    if(w.status==='awaiting_mate'&&w.toId===me){var ws=[];try{ws=window.gmSwapWarn?window.gmSwapWarn(w):[]}catch(e){}
     b='<div class="gm-vs"><p><b>'+E(nm(w.fromId))+'</b> გთხოვს თანხმობას.'+(w.permanent?' თუ დაეთანხმები, '+E(fmt(w.dateA))+'-დან შენ იმუშავებ მისი გრაფიკით, ის — შენით.':'')+'</p>'+
      (ws.length?'<div class="gm-rw">⚠ <b>დასვენების წესი</b> (შრ. კოდ. მუხ. 24): '+ws.slice(0,3).map(E).join('; ')+(ws.length>3?' … და კიდევ '+(ws.length-3):'')+'</div>':'')+
      '<div class="gm-fc-b"><button class="btn primary" id="gm-vs-y" onclick="gmVsYes(\''+id+'\')">✓ ვეთანხმები</button><button class="btn danger" onclick="mateAnswer(\''+id+'\',false)">✕ არ ვეთანხმები</button></div></div>'}
    else if(open&&isMgr()&&w.fromId!==me&&w.toId!==me)b='<div class="gm-fc-b"><button class="btn primary" onclick="gmVsDo(\''+id+'\',\'approved\')">✓ დადასტურება</button><button class="btn danger" onclick="gmVsDo(\''+id+'\',\'rejected\')">✕ უარყოფა</button></div>';
    else if(open&&w.fromId===me)b='<div class="gm-fc-b"><button class="btn danger" onclick="gmVsDo(\''+id+'\',\'cancelled\')">განაცხადის გაუქმება</button></div>';
    if(b){var k='<div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">დახურვა</button></div>',i=S.modal.lastIndexOf(k);S.modal=i>=0?S.modal.slice(0,i)+b+S.modal.slice(i):S.modal+b;render()}}catch(e){}return r};
   vs.__gm=1;window.viewSwap=vs;try{viewSwap=vs}catch(e){}}
  window.gmVsYes=async function(id){var b=document.getElementById('gm-vs-y');if(b){if(b.disabled)return;b.disabled=true;b.textContent='ინახება…'}try{await mateAnswer(id,true)}finally{try{var w=byId('swaps',id);if(w&&w.status!=='awaiting_mate')closeModal();else if(b){b.disabled=false;b.textContent='✓ ვეთანხმები'}}catch(e){}}};
  window.gmVsDo=async function(id,st){var m0=S.modal;await decideSwap(id,st);try{var w=byId('swaps',id);if(S.modal===m0&&w&&w.status!=='pending'&&w.status!=='awaiting_mate')closeModal()}catch(e){}};
  var _rc=rqSwapCard,rc=function(w){var h=_rc.apply(this,arguments);try{if(w&&w.status==='awaiting_mate'&&isMgr()&&w.fromId!==S.emp.id&&w.toId!==S.emp.id&&h.indexOf("decideSwap('"+w.id+"','approved')")<0){var i=h.lastIndexOf('</article>');if(i>=0)h=h.slice(0,i)+'<div class="rq-a" onclick="event.stopPropagation()"><button class="btn rq-ok" onclick="decideSwap(\''+w.id+'\',\'approved\')">'+RQ_IC.chk+'<span>დადასტურება</span></button><button class="btn rq-wait" disabled title="კოლეგის თანხმობა">👥 0/1</button><button class="btn rq-no" onclick="decideSwap(\''+w.id+'\',\'rejected\')">'+RQ_IC.x+'<span>უარყოფა</span></button></div>'+h.slice(i)}}catch(e){}return h};rc.__gm=1;window.rqSwapCard=rc;try{rqSwapCard=rc}catch(e){}}
 install();
})();

;(function(){/* V82 (2026-12-10): აპი ყოველთვის თავისი ფერებით ჩანს. ტელეფონის ან ბრაუზერის მუქი რეჟიმი (Chrome-ის „მუქი თემა საიტებისთვის“ და მსგავსი)
   ნათელ გვერდს თვითონ აშავებდა: ღილაკები და წარწერები ფონს ერწყმოდა. გვერდი ბრაუზერს ეუბნება, რომ ფერები არ შეცვალოს.
   მუქი ინტერფეისი ისევ არჩევადია „ინტერფეისში“ — ის აპის საკუთარი თემაა და ამ წესით არ იცვლება. */
 try{var h=document.head||document.documentElement;
  var m=document.querySelector('meta[name="color-scheme"]');if(!m){m=document.createElement('meta');m.setAttribute('name','color-scheme');h.appendChild(m)}
  m.setAttribute('content','only light');
  if(!document.getElementById('gm-light-only')){var st=document.createElement('style');st.id='gm-light-only';st.textContent='html:root{color-scheme:only light!important}';h.appendChild(st)}
 }catch(e){}
})();

;(function(){/* V84 (2026-12-10): განცხადებების გვერდზე ფილტრი დაგვიანებების ბლოკსაც ეხება.
   „⏰ დაგვიანებები — შეაფასე" აქამდე ყოველთვის ჩანდა სიის თავში, რა ტიპიც ან სტატუსიც არ უნდა ყოფილიყო არჩეული.
   ახლა ჩანს მხოლოდ მაშინ, როცა ტიპი არჩეული არ არის ან არჩეულია „დაგვიანება", და სტატუსი არის „მოლოდინში" ან „ყველა";
   თანამშრომლის ძებნა ამ ბარათებსაც ფილტრავს. */
 if(window.__gmRqfInst)return;
 function apply(){try{var box=document.querySelector('.late-q');if(!box)return;
   var ty=S._rqType||'',st=(S.tab&&S.tab.rq)||'pending',q=((S._rqQ||'')+'').trim().toLowerCase();
   var show=(!ty||ty==='late')&&(st==='pending'||st==='all'),n=0;
   if(show){var cs=box.querySelectorAll('.late-c');for(var i=0;i<cs.length;i++){var b=cs[i].querySelector('.rq-r b');var nm=((b&&b.textContent)||'').toLowerCase();var ok=!q||nm.indexOf(q)>=0;cs[i].style.display=ok?'':'none';if(ok)n++}}
   box.style.display=(show&&n>0)?'':'none';
   var h=box.querySelector('h3');if(h&&show&&n>0)h.textContent='⏰ დაგვიანებები — შეაფასე ('+n+')';
  }catch(e){}}
 var okR=false,okS=false;
 function install(){
  if(!okR&&typeof render==='function'){okR=true;window.__gmRqfInst=1;var _r=render,rr=function(){var x=_r.apply(this,arguments);apply();return x};rr.__gm=1;window.render=rr;try{render=rr}catch(e){}}
  if(!okS&&typeof window.rqEmpSearch==='function'){okS=true;var _s=window.rqEmpSearch,ss=function(){var r=_s.apply(this,arguments);apply();return r};ss.__gm=1;window.rqEmpSearch=ss}
  return okR&&okS}
 if(!install()){var n=0,t=setInterval(function(){if(install()||++n>200)clearInterval(t)},300)}
})();

;(function(){/* V85 (2026-12-10): გრაფიკის ხელით შეცვლას დასვენების წესი (შრ. კოდ. მუხ. 24) აღარ ბლოკავს.
   აქამდე ცვლა არ ინახებოდა, თუ წინა ან შემდეგ ცვლამდე 12 საათზე ნაკლები რჩებოდა, ან 7 დღე ზედიზედ გამოდიოდა, და ეკრანზე მხოლოდ
   „ცვლა ვერ შეინახა — სცადეთ თავიდან" ჩანდა. ახლა ცვლა ინახება, წესის დარღვევა კი გაფრთხილებად იწერება.
   წესის შემოწმება (restIssues) სხვაგან უცვლელია: გაცვლის, ჩანაცვლების გეგმისა და კვირის გამეორების გაფრთხილებები ისევ მუშაობს.
   თუ ცვლა სხვა მიზეზით არ შეინახა (დაფარვის წესი, უფლება, კავშირი), ეკრანზე ზუსტად ის მიზეზი იწერება. */
 if(window.__gmNrInst)return;
 var _ri=null,t0=Date.now();
 function note(m,ms){try{toast(m);clearTimeout(toast.t);toast.t=setTimeout(function(){try{S.toast=null;render()}catch(e){}},ms)}catch(e){}}
 function ready(){try{return typeof restIssues==='function'&&typeof setShift==='function'&&typeof window.gmSetShift==='function'&&typeof shiftAt==='function'&&typeof col==='object'&&col&&document.readyState!=='loading'}catch(e){return false}}
 function install(){if(!ready()||(document.readyState!=='complete'&&Date.now()-t0<8000)){setTimeout(install,300);return}if(window.__gmNrInst)return;window.__gmNrInst=1;
  /* ხელით ჩაწერა (setShift) წესს მესამე არგუმენტის შემდეგ არაფერს აწვდის; ყველა სხვა შემოწმება მეოთხე არგუმენტით (გეგმით) იძახებს */
  _ri=restIssues;var ri=function(empId,d,sid,override){if(override===undefined)return [];return _ri.apply(this,arguments)};ri.__gm=1;ri.__gmNr=1;window.restIssues=ri;try{restIssues=ri}catch(e){}
  var g=async function(id,d,sid){try{if(d<gmEditFrom()){closeModal();toast('წინა თვე არ იცვლება');return}closeModal();
    var warn=[];try{if(sid)warn=_ri(id,d,sid,{})||[]}catch(e){}
    try{S.toast=null}catch(e){}
    await setShift(id,d,sid);
    var why='';try{why=S.toast?String(S.toast):''}catch(e){}
    /* ერთ დღეზე რამდენიმე ერთნაირი ჩანაწერი (დუბლიკატი) თუა — ამ დღისთვის მხოლოდ არჩეული რჩება */
    var same=function(){return (col.shifts||[]).filter(function(x){return x.employeeId===id&&x.date===d})};
    var keep=sid?shiftAt(id,d):null,extra=same().filter(function(x){return !keep||x.id!==keep.id});
    for(var qi=0;qi<extra.length;qi++){try{await dbDel('shifts',extra[qi].id)}catch(x){}}
    var left=same(),ok=sid?(left.length===1&&left[0].scheduleId===sid):left.length===0;
    if(!ok){note(why&&!/^⚠/.test(why)?'ცვლა არ შეიცვალა — '+why:'ცვლა ვერ შეინახა — სცადეთ თავიდან',7000);return}
    window.__gmFlash={k:id+'|'+d,t:Date.now()};var m=sid?'ცვლა შეინახა':'დასვენება მიეთითა';
    if(warn.length)note(m+' · ⚠ დასვენების წესი (შრ. კოდ. მუხ. 24): '+warn[0]+(warn.length>1?' · '+warn[1]:''),9000);else toast(m);
    render()}catch(e){}};
  g.__gm=1;g.__gmNr=1;window.gmSetShift=g;try{gmSetShift=g}catch(e){}}
 install();
})();

;(function(){/* V87 (2026-12-10): დროის ველები 24-საათიანი ფორმატით.
   ბრაუზერის საკუთარი დროის ველი ფორმატს კომპიუტერის ენიდან იღებს: ინგლისურ ბრაუზერში „09:00 AM / 06:00 PM" ჩანდა და ამის შეცვლა
   გვერდიდან შეუძლებელია. ამიტომ იქ, სადაც ბრაუზერი 12-საათიან ფორმატს აჩვენებს, დროის ველი ჩვეულებრივი ველი ხდება: იწერება და ჩანს
   „სს:წწ" (მაგ. 18:00). შენახული მნიშვნელობა იგივეა, რაც აქამდე („18:00"), ამიტომ დანარჩენი პროგრამა უცვლელია.
   სადაც ბრაუზერი ისედაც 24-საათიანია (მაგ. ქართულენოვანი ტელეფონი), არაფერი იცვლება. */
 if(window.__gmT24)return;window.__gmT24=1;
 var h12=false;try{h12=!!new Intl.DateTimeFormat(undefined,{hour:'numeric'}).resolvedOptions().hour12}catch(e){}
 try{if(/[?&]gmt24=1/.test(location.search))h12=true}catch(e){}
 if(!h12)return;
 var HINT='დრო ჩაწერეთ 24-საათიანი ფორმატით, მაგ. 09:00 ან 18:30';
 function p2(n){return (n<10?'0':'')+n}
 /* "9" → 09:00, "930" → 09:30, "18.5" → 18:05, "1830" → 18:30; არასწორზე null */
 function norm(v){v=String(v==null?'':v).trim().replace(/[:.,\-\s]+$/,'');if(!v)return '';
  var h,m,x=v.match(/^(\d{1,2})\s*[:.,\-\s]\s*(\d{1,2})(?::\d{1,2})?$/);
  if(x){h=+x[1];m=+x[2]}else{var d=v.replace(/\D/g,'');if(!d||d.length>4||/[^\d\s]/.test(v))return null;
   if(d.length<=2){h=+d;m=0}else if(d.length===3){h=+d.slice(0,1);m=+d.slice(1)}else{h=+d.slice(0,2);m=+d.slice(2)}}
  if(!(h>=0&&h<=23&&m>=0&&m<=59))return null;return p2(h)+':'+p2(m)}
 function is(el){return !!(el&&el.tagName==='INPUT'&&el.__gm24)}
 function conv(el){try{if(el.__gm24||el.type!=='time')return;var v=el.value||el.getAttribute('value')||'';
   el.__gm24=1;el.type='text';el.setAttribute('inputmode','numeric');el.setAttribute('maxlength','5');el.setAttribute('autocomplete','off');
   if(!el.getAttribute('placeholder'))el.setAttribute('placeholder','სს:წწ');if(!el.getAttribute('title'))el.setAttribute('title','24-საათიანი ფორმატი, მაგ. 18:30');
   el.classList.add('gm-t24');var n=norm(v);el.value=n||'';el.__gmOk=el.value}catch(e){}}
 function scan(root){try{var l=(root||document).querySelectorAll('input[type="time"]');for(var i=0;i<l.length;i++)conv(l[i])}catch(e){}}
 function settle(el,quiet){var n=norm(el.value);
  if(n===null){el.value=el.__gmOk||'';if(!quiet){try{if(typeof toast==='function')toast(HINT)}catch(e){}}return false}
  el.value=n;el.__gmOk=n;return true}
 /* აკრეფისას ორწერტილი თვითონ ჩაისმება: 0930 → 09:30, 9 → 09: */
 document.addEventListener('input',function(ev){var el=ev.target;if(!is(el))return;
  try{if(ev.inputType&&ev.inputType.indexOf('delete')===0)return;if(el.selectionStart!==el.value.length)return;
   var v=el.value;if(/[^\d:]/.test(v)){v=v.replace(/[.,\-\s]/g,':').replace(/[^\d:]/g,'')}
   v=v.replace(/:+/g,':').replace(/^:/,'');
   if(/^\d$/.test(v)&&+v>2)v='0'+v+':';
   else if(/^\d\d$/.test(v))v=(+v<=23)?v+':':'0'+v.charAt(0)+':'+v.charAt(1);
   else if(/^\d:$/.test(v))v='0'+v;
   else if(/^\d\d\d+$/.test(v))v=v.slice(0,2)+':'+v.slice(2,4);
   if(/^\d\d:[6-9]$/.test(v))v=v.slice(0,3)+'0'+v.slice(3);
   if(v.length>5)v=v.slice(0,5);if(v!==el.value)el.value=v}catch(e){}},true);
 document.addEventListener('change',function(ev){if(is(ev.target))settle(ev.target)},true);
 document.addEventListener('focusout',function(ev){if(is(ev.target))settle(ev.target,true)},true);
 document.addEventListener('keydown',function(ev){if(ev.key==='Enter'&&is(ev.target))settle(ev.target)},true);
 try{var st=document.createElement('style');st.id='gm-t24-css';st.textContent='input.gm-t24{font-variant-numeric:tabular-nums;letter-spacing:.02em}';(document.head||document.documentElement).appendChild(st)}catch(e){}
 scan();try{new MutationObserver(function(){scan()}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){scan()});
})();
;(function(){try{if(document.getElementById('gm-oneback'))return;var st=document.createElement('style');st.id='gm-oneback';st.textContent='html:has(.nm-head) #gm-bk,html:has(.igf) #gm-bk{display:none!important}html:has(.nm-wrap) .ws-bar{display:none!important}html:has(#gm-bk) .cu-pgback{display:none!important}html:has(.nm-v2) .topbar{display:none!important}html body .nm-wrap.nm-v2{display:flex!important;flex-direction:column!important;height:calc(100dvh - 28px)!important;padding:0 2px!important;overflow:hidden!important}html body .nm-wrap.nm-v2>.nm-sec{flex:1 1 auto!important;min-height:0!important;display:flex!important;flex-direction:column!important;margin-bottom:6px!important}html body .nm-wrap.nm-v2 .nm-list{flex:1 1 auto!important;max-height:none!important;min-height:0!important}html body .nm-wrap.nm-v2 .nm-bar{flex:0 0 auto;display:flex;align-items:flex-end;gap:8px;padding:6px 0 max(8px,env(safe-area-inset-bottom))}html body .nm-wrap.nm-v2 .nm-bar .ch-ph{display:flex!important;align-items:center!important;gap:6px!important;margin:0!important;padding:0!important;flex:0 0 auto!important}html body .nm-wrap.nm-v2 .nm-bar .ch-addph{width:40px!important;height:40px!important;display:grid!important;place-items:center!important;font-size:21px!important;border-radius:50%!important;background:#eef0f5!important;border:0!important;margin:0!important;cursor:pointer}html body .nm-wrap.nm-v2 .nm-bar .ch-pt{position:relative;width:40px!important;height:40px!important;margin:0!important}html body .nm-wrap.nm-v2 .nm-bar .ch-pt img{width:40px!important;height:40px!important;object-fit:cover;border-radius:10px}html body .nm-wrap.nm-v2 .nm-bar .nm-ta{flex:1 1 auto!important;width:auto!important;min-width:0!important;min-height:40px!important;height:40px;max-height:110px!important;border-radius:20px!important;padding:9px 14px!important;background:#eef0f5!important;border:0!important;resize:none!important;font-size:16px!important}html body .nm-wrap.nm-v2 .nm-sendr{width:42px;height:42px;flex:0 0 42px;border:0;border-radius:50%;background:#2563eb;color:#fff;display:grid;place-items:center;cursor:pointer;padding:0}html body .nm-wrap.nm-v2 .nm-sendr svg{width:20px;height:20px}html body .nm-wrap{padding:0 2px 8px!important;max-width:560px!important}html body .nm-wrap .nm-head{margin:0 0 8px!important;gap:8px!important}html body .nm-wrap .nm-head h1{font-size:19px!important}html body .nm-wrap .nm-back{width:36px!important;height:36px!important}html body .nm-wrap .nm-from{padding:6px 12px!important;margin-bottom:10px!important;gap:10px!important;border-radius:12px!important}html body .nm-wrap .nm-av{width:30px!important;height:30px!important;flex-basis:30px!important;font-size:14px!important;border-radius:9px!important}html body .nm-wrap .nm-fname{font-size:14px!important}html body .nm-wrap .nm-from-l{font-size:13px!important}html body .nm-wrap .nm-sec{margin-bottom:10px!important}html body .nm-wrap .nm-sec-h{margin-bottom:6px!important}html body .nm-wrap .nm-sec-h h2{font-size:15px!important}html body .nm-wrap .nm-lbl{font-size:15px!important;margin-bottom:6px!important}html body .nm-wrap .nm-cnt{font-size:13px!important}html body .nm-wrap .nm-chips{gap:6px!important;margin-bottom:8px!important}html body .nm-wrap .nm-chip{padding:5px 10px!important;font-size:13px!important;border-radius:10px!important}html body .nm-wrap .nm-srch{margin-bottom:8px!important;border-radius:12px!important}html body .nm-wrap .nm-srch input{min-height:38px!important;font-size:16px!important}html body .nm-wrap .nm-list{max-height:max(150px,calc(100dvh - 500px))!important;border-radius:12px!important}html body .nm-wrap .nm-row{padding:7px 12px!important;gap:10px!important}html body .nm-wrap .nm-name{font-size:14.5px!important;line-height:1.25!important}html body .nm-wrap .nm-cb{width:22px!important;height:22px!important;flex-basis:22px!important;border-radius:7px!important}html body .nm-wrap .nm-ta{min-height:56px!important;padding:10px!important;font-size:16px!important;border-radius:12px!important}html body .nm-wrap .nm-foot{padding:8px 0 max(8px,env(safe-area-inset-bottom))!important;gap:10px!important}html body .nm-wrap .nm-cancel{padding:11px!important;min-width:100px!important;font-size:15px!important;border-radius:12px!important}html body .nm-wrap .nm-send{padding:11px!important;font-size:15.5px!important;border-radius:12px!important}';document.head.appendChild(st)}catch(e){}})();
;(function(){/* 2026-12-10 ხელფასი ნამუშევარი დღეებით (დეკემბრიდან): გრაფიკით დაგეგმილი დღე, რომელზეც მოსვლა არ დაფიქსირებულა და
   მენეჯერს საპატიოდ არ მოუნიშნავს, ითვლება აუნაზღაურებელ დღედ (დღის ფასი = ხელფასი ÷ თვის ნორმა, კვირაში 5 დღე).
   საპატიოდ მონიშნული გაცდენა სრულად ანაზღაურდება; თუ მენეჯერმა გაცდენაზე თანხა თვითონ მიუთითა (დაქვითვა/ჯარიმა), ავტომატური არ ემატება.
   საათობრივ ანაზღაურებას არ ეხება. დასაბრუნებლად წაშალეთ ეს ბლოკი. */
function install(){try{if(typeof calcRow!=='function'||typeof finRow!=='function'||typeof tsRow!=='function')return false;if(calcRow.__gmAbs)return true;var prev0=calcRow;
 var w=function(e,m,prev){var r=prev0(e,m,prev);try{if(!r||!e||e.payType==='hourly'||String(m)<'2026-12'||typeof window.vioScanOwn!=='function')return r;
   var n=0;window.vioScanOwn(e.id,m).forEach(function(x){if(!x||x.kind!=='absence')return;var d=byId('violations','v_'+e.id+'_'+x.date+'_absence');var rv=d&&d.reviewStatus!=='pending';if(rv&&d.excused===true)return;if(rv&&(d.measure==='ded'||d.measure==='fine'))return;n++});
   if(!n)return r;var wd=workDaysInMonth(m)||22,base=(tsRow(e,m).unpaid||0),sal=empSalary(e);
   r.unpaidDays=base+n;r.unpaidDed=Math.min(r2(sal/wd*(base+n)),r2(+r.base||0));return finRow(r)}catch(_){return r}};
 w.__gmAbs=1;calcRow=w;try{window.calcRow=w}catch(_){}return true}catch(_){return false}}
if(!install()){var k=0,iv=setInterval(function(){if(install()||++k>120)clearInterval(iv)},500)}
})();

;(function(){/* 2026-12-10: ადმინის (მართვის) მთავარზე „ჩემი გვერდი“ — ჩამოსაშლელი ბლოკი იმავე პირადი ფილებით, რაც თანამშრომელს აქვს.
   ფილები პირად სივრცეში იხსნება (p:), ზოლზე ჯამური ციფრი ჩანს. მართვის ფილებიდან პირადი ფილები ქრება, რომ ორჯერ არ ჩანდეს. */
var FK='gm_mine_open';
var IC={requests:'<rect x="6" y="3" width="12" height="18" rx="3"/><path d="M9 10h6M9 14h4"/>',work:'<path d="M20 10a8 8 0 1 0-2 8M20 3v7h-7M12 7v5l3 2"/>',payslip:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18"/>',surveys:'<path d="M21 11a8 8 0 0 1-11 7.4L4 20l1.4-5A8 8 0 1 1 21 11Z"/><path d="m8 11 3 3 5-6"/>',docs:'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H5a2 2 0 0 1-2-2Z"/><path d="M7 12h10"/>',rate:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',me:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'};
var T=[['p:requests','ჩემი განაცხადები','requests','myapps'],['p:work','გრაფიკი და დრო','work',''],['p:payslip','ჩემი ხელფასი','payslip','payslip'],['p:surveys','გამოკითხვა','surveys','sv'],['p:docs','დოკუმენტები','docs','docs'],['@/admin/my_ratings','ჩემი შეფასებები','rate','']];
function svg(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
function isOpen(){try{return localStorage.getItem(FK)==='1'}catch(e){return false}}
try{var st=document.createElement('style');st.textContent=
'.gm-mine{max-width:900px;margin:4px auto 18px;border:1px solid var(--line,#e8e3ee);border-radius:18px;background:var(--surface,#fff);overflow:hidden}'+
'.gm-mine-h{display:flex;align-items:center;gap:12px;width:100%;padding:12px 16px;border:0;background:transparent;color:var(--fg,#1f1b2d);font:inherit;font-weight:700;font-size:16px;cursor:pointer;text-align:left;min-height:60px}'+
'.gm-mine-i{flex:0 0 auto;width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:var(--accent-soft,#eeeafb);color:var(--accent,#6d4fd1)}.gm-mine-i svg{width:20px;height:20px}'+
'.gm-mine-l{flex:1 1 auto}.gm-mine-n{min-width:24px;height:24px;padding:0 7px;box-sizing:border-box;border-radius:12px;background:#dc2626;color:#fff;font:800 12.5px/24px system-ui,sans-serif;text-align:center}.gm-mine-n:empty{display:none}'+
'.gm-mine-c{color:var(--muted,#8b86a0);font-size:22px;line-height:1;transition:transform .15s}.gm-mine.open .gm-mine-c{transform:rotate(90deg)}'+
'.gm-mine-t{display:none;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px 10px;padding:6px 10px 16px}.gm-mine.open .gm-mine-t{display:grid}'+
'@media(min-width:861px){.gm-mine-t{grid-template-columns:repeat(6,minmax(0,1fr))}}'+
'.gm-mhome .gm-mt>.gm-pin:is([data-k="v:requests"],[data-k="v:payslip"],[data-k="v:work"],[data-k="v:surveys"],[data-k="v:docs"],[data-k$="/admin/my_ratings"]){display:none!important}';
document.head.appendChild(st)}catch(e){}
function counts(){var r={},me=S.emp&&S.emp.id,a={};try{a=window.__gmHrAll?window.__gmHrAll():{}}catch(e){}
 r.myapps=+a.myapps||0;r.payslip=+a.payslip||0;r.docs=+a.docs||0;
 var sv=0;try{sv=(col.surveys||[]).filter(function(s){return s.status==='active'&&svFor(s,me)&&!svDone(s.id,me)}).length}catch(e){}
 try{sv+=(col.tests||[]).filter(function(x){return x.status==='active'&&tFor(x,me)&&tWinOpen(x)&&tEmpStatus(x,me).k==='todo'}).length}catch(e){}
 r.sv=sv;return r}
function mark(el,n,ic){var t=n>0?(n>99?'99+':String(n)):'';if(t){if(el.getAttribute('data-gm-n')!==t)el.setAttribute('data-gm-n',t);if(ic&&ic.getAttribute('data-n')!==t)ic.setAttribute('data-n',t)}else{el.removeAttribute('data-gm-n');if(ic)ic.removeAttribute('data-n')}}
function build(h){var w=document.createElement('div');w.className='gm-mine'+(isOpen()?' open':'');
 w.innerHTML='<button type="button" class="gm-mine-h" aria-expanded="'+(isOpen()?'true':'false')+'"><span class="gm-mine-i">'+svg(IC.me)+'</span><span class="gm-mine-l">ჩემი გვერდი</span><b class="gm-mine-n"></b><span class="gm-mine-c">›</span></button><div class="gm-mine-t">'+
 T.map(function(t){return '<button type="button" class="eh-tile gm-my" data-go="'+t[0]+'" data-c="'+t[3]+'"><span class="eh-icon">'+svg(IC[t[2]])+'</span><span>'+t[1]+'</span></button>'}).join('')+'</div>';
 w.addEventListener('click',function(e){var hd=e.target.closest('.gm-mine-h');if(hd){var o=!w.classList.contains('open');w.classList.toggle('open',o);hd.setAttribute('aria-expanded',o?'true':'false');try{localStorage.setItem(FK,o?'1':'0')}catch(x){}return}
  var b=e.target.closest('.gm-my');if(!b)return;var g=b.getAttribute('data-go');if(g.charAt(0)==='@'){location.href=g.slice(1);return}try{go(g)}catch(x){}});
 h.insertBefore(w,h.firstChild);return w}
function tick(){try{if(typeof S!=='object'||!S||!S.emp||S.workspace!=='admin'||S.view!=='home')return;var h=document.querySelector('.main > .gm-mhome');if(!h)return;
 var w=h.querySelector(':scope > .gm-mine')||build(h),c=counts(),tot=0;
 [].forEach.call(w.querySelectorAll('.gm-my'),function(b){var k=b.getAttribute('data-c'),n=k?(+c[k]||0):0;tot+=n;mark(b,n,b.querySelector('.eh-icon'))});
 var nb=w.querySelector('.gm-mine-n'),tt=tot>0?(tot>99?'99+':String(tot)):'';if(nb.textContent!==tt)nb.textContent=tt}catch(e){}}
setInterval(tick,1500);try{new MutationObserver(function(){var h=document.querySelector('.main > .gm-mhome');if(h&&!h.querySelector(':scope > .gm-mine'))tick()}).observe(document.body,{childList:true,subtree:true})}catch(e){}tick();
})();

;(function(){/* 2026-12-10: ჩატის ხმა — საიტი თუ გახსნილია (ჩაკეცილიც), სხვისგან ახალ შეტყობინებაზე ხმამაღალი სიგნალი, ვიბრაცია,
   ფანჯრის სათაურში „(N) ახალი შეტყობინება“ და — თუ ჩანართი დამალულია და ნებართვა მიცემულია — სისტემური შეტყობინება.
   ბრაუზერი ხმას მხოლოდ ერთი დაჭერის შემდეგ უშვებს, ამიტომ ხმა პირველივე შეხებისას „იღვიძებს“. */
var AC=null,seen=null,unseen=0,T0=document.title,asked=false;try{asked=localStorage.getItem('gm_ntf_asked')==='1'}catch(e){}
function ctx(){try{if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C()}if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
function unlock(){ctx();try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch(e){}try{if(!asked&&'Notification' in window&&Notification.permission==='default'){asked=true;localStorage.setItem('gm_ntf_asked','1');Notification.requestPermission()}}catch(e){}}
['pointerdown','touchstart','keydown'].forEach(function(t){document.addEventListener(t,unlock,{capture:true,passive:true})});
function beep(){var c=ctx();if(!c)return;try{/* 2026-12-10: მაქსიმალური ხმა — 2–2.6 კჰც (ტელეფონის დინამიკზე ყველაზე ხმამაღალი), კომპრესორის გარეშე; iPhone ჩუმ რეჟიმშიც (audioSession=playback) */var comp=c.createGain();comp.gain.value=1;comp.connect(c.destination);var t=c.currentTime+0.02;
 [[2093,0],[2637,0.2],[2093,0.55],[2637,0.75],[2093,1.1],[2637,1.3],[2093,1.85],[2637,2.05],[2093,2.4],[2637,2.6],[2093,2.95],[2637,3.15]].forEach(function(p){var o=c.createOscillator(),gn=c.createGain();o.type='square';o.frequency.value=p[0];
  gn.gain.setValueAtTime(0.0001,t+p[1]);gn.gain.exponentialRampToValueAtTime(1,t+p[1]+0.01);gn.gain.setValueAtTime(1,t+p[1]+0.17);gn.gain.exponentialRampToValueAtTime(0.0001,t+p[1]+0.195);o.connect(gn);gn.connect(comp);o.start(t+p[1]);o.stop(t+p[1]+0.2)})}catch(e){}}
function sysNote(n,txt){try{if(!('Notification' in window)||Notification.permission!=='granted')return;var o={body:txt,tag:'gm-chat',renotify:true,icon:'/hr-app/app-icons/chido-hr-192.png'};
 if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration){navigator.serviceWorker.getRegistration().then(function(r){if(r&&r.showNotification)r.showNotification('ახალი შეტყობინება ('+n+')',o);else new Notification('ახალი შეტყობინება ('+n+')',o)}).catch(function(){try{new Notification('ახალი შეტყობინება ('+n+')',o)}catch(e){}})}else new Notification('ახალი შეტყობინება ('+n+')',o)}catch(e){}}
function msgs(){var me=S.emp&&S.emp.id,out=[],u={};try{(typeof chatMyUnits==='function'?chatMyUnits():[]).forEach(function(x){u[x]=1})}catch(e){}
 try{(col.igmsg||[]).forEach(function(m){if(m&&m.id&&m.byEmp!==me&&u[m.unit])out.push(m)})}catch(e){}
 /* 2026-12-15: ობიექტებს შორის ჩატი — თანამშრომელს ხმა მხოლოდ თავისი ობიექტის მიმოწერაზე (მიღებული ან თავისი ობიექტიდან გაგზავნილი).
    ადრე ყველა ობიექტის მიმოწერაზე წკრიალებდა. ადმინს და მენეჯერს — როგორც იყო. */
 var all=true;try{all=typeof realRole==='function'&&(realRole()==='admin'||realRole()==='manager')}catch(e){all=true}
 var cvOk=function(m){if(all)return true;try{var cv=byId('chatconv',m.convId),ch=byId('chats',m.chatId)||{};if(ch.byEmp===me)return true;
  if(cv&&u[cv.unit])return true;if(ch.byUnit&&u[ch.byUnit])return true}catch(e){}return false};
 try{(col.chatmsg||[]).forEach(function(m){if(m&&m.id&&m.byEmp!==me&&cvOk(m))out.push(m)})}catch(e){}return out}
function looking(){try{return !document.hidden&&typeof S==='object'&&S&&/chat/i.test(String(S.view||''))}catch(e){return false}}
function tick(){try{if(typeof S!=='object'||!S||!S.emp||typeof col!=='object'||!col)return;var L=msgs();
 if(seen===null){seen={};L.forEach(function(m){seen[m.id]=1});return}
 var nw=L.filter(function(m){return !seen[m.id]});nw.forEach(function(m){seen[m.id]=1});
 if(nw.length&&looking())beep();if(nw.length&&!looking()){unseen+=nw.length;beep();try{if(navigator.vibrate)navigator.vibrate([300,120,300,120,300])}catch(e){}
  if(document.hidden){var m=nw[nw.length-1],who='';try{var e=empOf(m.byEmp);who=e?(e.name||e.fullName||''):''}catch(x){}sysNote(unseen,(who?who+': ':'')+String(m.text||m.body||'').slice(0,80))}}
 var want=unseen&&document.hidden?'('+unseen+') ახალი შეტყობინება':T0;if(!document.hidden){unseen=0;want=T0}if(document.title!==want){if(!/ახალი შეტყობინება$/.test(document.title))T0=document.title;document.title=want}}catch(e){}}
document.addEventListener('visibilitychange',function(){if(!document.hidden){unseen=0;if(/ახალი შეტყობინება$/.test(document.title))document.title=T0}});
setInterval(tick,1500);
})();

;(function(){/* 2026-12-11: ჩატის ფანჯარა ტელეფონზე (.igf) გვერდებზე აღარ მოძრაობს: ჰორიზონტალური გადაწევა და გადიდება გამორთულია,
   ფონის გვერდი ჩატის ღიაობისას არ სქროლავს. კლავიატურის ზომას ძველი ბლოკი („phone keyboard“) აწყობს — აქ მას არ ვეხებით. */
if(window.__gmIgfLock)return;window.__gmIgfLock=1;
var H=document.documentElement,st=document.createElement('style');
st.textContent='html.gm-igf-on,html.gm-igf-on body{overflow-x:hidden!important;overscroll-behavior:none!important}'+
 'html.gm-igf-on .igf{overflow-x:hidden!important;max-width:100vw!important;touch-action:pan-y;overscroll-behavior:none}'+
 'html.gm-igf-on .igf .igf-thread{overflow-x:hidden!important;overscroll-behavior-y:contain;touch-action:pan-y}'+
 'html.gm-igf-on .igf .igf-thread img,html.gm-igf-on .igf .igf-thread video{max-width:100%;height:auto}';
document.head.appendChild(st);
function chk(){try{var g=document.querySelector('.igf'),on=!!g&&window.innerWidth<1000;H.classList.toggle('gm-igf-on',on);if(on&&window.scrollX)window.scrollTo(window.scrollX&&0,window.scrollY)}catch(e){}}
try{new MutationObserver(function(){var on=!!document.querySelector('.igf');if(on!==H.classList.contains('gm-igf-on'))chk()}).observe(document.body,{childList:true,subtree:true})}catch(e){}
addEventListener('scroll',function(){if(window.scrollX&&H.classList.contains('gm-igf-on'))window.scrollTo(0,window.scrollY)},{passive:true});
setInterval(chk,1500);chk();
/* ხმა: iPhone-ზე ხმის სესია „playback“ ჩაირთვება ხმის გაღვიძებამდე — ჩუმ რეჟიმშიც უკრავს, მედიის ხმის სიმაღლით */
function sess(){try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch(e){}}
['pointerdown','touchstart','keydown'].forEach(function(t){window.addEventListener(t,sess,{capture:true,passive:true})});sess();
})();

;(function(){/* 2026-12-11: წაუკითხავი შეტყობინებების რიცხვი — ზედა ჩატის ღილაკზე, „ობიექტს მიწერა“-ზე და ჩატების სიაში ობიექტის ხატულაზე.
   გვერდი არ ახლდება: რიცხვები 1.5 წამში ერთხელ ითვლება იმავე მონაცემებიდან, რასაც ჩატი იყენებს. */
if(window.__gmUnb)return;window.__gmUnb=1;
var st=document.createElement('style');
st.textContent='.gm-unb{position:absolute;top:-7px;right:-7px;min-width:20px;height:20px;padding:0 6px;box-sizing:border-box;border-radius:10px;background:#e5383b;color:#fff;font:800 12px/20px system-ui,-apple-system,sans-serif;text-align:center;box-shadow:0 0 0 2px #fff;z-index:3;pointer-events:none;letter-spacing:0}'+
 '.gm-unb-host{position:relative!important;overflow:visible!important}';
document.head.appendChild(st);
function total(){try{if(typeof S!=='object'||!S||!S.me||!S.emp||typeof col!=='object'||!col)return 0;
 var meE=S.emp.id,meU=String(S.me.id),rd={},n=0;
 (col.chatread||[]).forEach(function(r){var id=String(r&&r.id||'');if(id.indexOf('ig_')===0&&id.slice(-(meU.length+1))==='_'+meU)rd[id.slice(3,id.length-meU.length-1)]=String(r.at||'')});
 var adm=S.workspace==='admin',own=(!adm&&typeof chatIgUnit==='function')?chatIgUnit():'';
 (col.igmsg||[]).forEach(function(m){if(m&&m.byEmp!==meE&&(adm||m.unit===own)&&String(m.at)>(rd[m.unit]||''))n++});
 if(!adm&&typeof chatMyRecvConvs==='function'&&typeof chatConvUnread==='function'){try{chatMyRecvConvs().forEach(function(cv){var c=byId('chats',cv.chatId);if(c&&c.status!=='archived')n+=(chatConvUnread(cv)||0)})}catch(e){}}
 return n}catch(e){return 0}}
function rowUn(r){var p=r.querySelector('.gm-msp'),k=0;if(p)[].forEach.call(p.children,function(x){if(/2563eb|37, 99, 235/.test(x.getAttribute('style')||'')){var v=String(x.textContent).replace('+','');k=parseInt(v,10)||0}});return k}
function put(el,n){if(!el)return;var b=null;for(var i=0;i<el.children.length;i++)if(el.children[i].classList.contains('gm-unb')){b=el.children[i];break}
 if(n>0){if(!b){el.classList.add('gm-unb-host');b=document.createElement('span');b.className='gm-unb';el.appendChild(b)}var t=n>99?'99+':String(n);if(b.textContent!==t)b.textContent=t}
 else if(b){b.remove();el.classList.remove('gm-unb-host')}}
function tick(){try{var n=total();
 [].forEach.call(document.querySelectorAll('.tb-chat'),function(e){put(e,n)});
 [].forEach.call(document.querySelectorAll('.ci-card.obj'),function(e){put(e.querySelector('.cc-ic')||e,n)});
 [].forEach.call(document.querySelectorAll('.gm-msr'),function(r){put(r.querySelector('.gm-msa'),rowUn(r))})}catch(e){}}
var tm=0;try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var t=ms[i].target;if(t&&t.classList&&(t.classList.contains('gm-unb')||t.classList.contains('gm-unb-host')))continue;clearTimeout(tm);tm=setTimeout(tick,60);return}}).observe(document.body,{childList:true,subtree:true})}catch(e){}
setInterval(tick,1500);tick();
})();

;(function(){/* 2026-12-11: ჩატის ფანჯარა (.igf) ტელეფონზე ზუსტად ეკრანის ხილულ ნაწილზეა — ყველა ზომის ტელეფონზე, კლავიატურით და მის გარეშე:
   სათაური ზემოთ, წერილები შუაში, ველი ქვემოთ (კლავიატურის თავზე); სიგანე ეკრანს არ სცდება.
   ძველი ბლოკი („phone keyboard“) iOS 26-ზე 50px-ს უმატებდა და ფანჯარა ეკრანს სცდებოდა — მისი top/height აქ აღარ მოქმედებს. */
if(window.__gmIgfFit2)return;window.__gmIgfFit2=1;
var vv=window.visualViewport,H=document.documentElement,cur=null,mine=false,lastH=0;if(!vv)return;
var st=document.createElement('style');
st.textContent='html.gm-igf-fit,html.gm-igf-fit body{overflow:hidden!important;overscroll-behavior:none!important}'+
 '.igf.gm-igf-fit2{position:fixed!important;margin:0!important;min-height:0!important;max-height:none!important;box-sizing:border-box!important;display:flex!important;flex-direction:column!important;overflow:hidden!important}'+
 '.igf.gm-igf-fit2>*{flex-shrink:0;max-width:100%;box-sizing:border-box}'+
 '.igf.gm-igf-fit2 .igf-thread{flex:1 1 auto!important;min-height:0!important;overflow-y:auto!important;overflow-x:hidden!important}'+
 '.igf.gm-igf-fit2 .igf-compose,.igf.gm-igf-fit2 .igf-crow{max-width:100%!important;min-width:0!important;box-sizing:border-box!important}'+
 '.igf.gm-igf-fit2 .igf-crow{display:flex;align-items:center}.igf.gm-igf-fit2 .igf-crow>*{flex-shrink:0}'+
 '.igf.gm-igf-fit2 .igf-crow>textarea,.igf.gm-igf-fit2 .igf-crow .igf-cin{flex:1 1 0!important;min-width:0!important;width:auto!important;max-width:100%!important}';
document.head.appendChild(st);
function guard(g){if(g.__gmFit2)return;g.__gmFit2=1;var s=g.style,sp=s.setProperty.bind(s),rp=s.removeProperty.bind(s),K={top:1,height:1,bottom:1,left:1,right:1,width:1};
 s.setProperty=function(p,v,pr){if(K[p]&&!mine&&g.classList.contains('gm-igf-fit2'))return;return sp(p,v,pr)};
 s.removeProperty=function(p){if(K[p]&&!mine&&g.classList.contains('gm-igf-fit2'))return '';return rp(p)}}
function set(g,p,v){mine=true;try{if(v===null)g.style.removeProperty(p);else g.style.setProperty(p,v,'important')}finally{mine=false}}
function off(){if(cur){var g=cur;g.classList.remove('gm-igf-fit2');['top','height','bottom','left','right','width'].forEach(function(p){set(g,p,null)});cur=null}H.classList.remove('gm-igf-fit')}
function fit(){try{var g=document.querySelector('.igf');
 if(!g||window.innerWidth>=1000||!g.getClientRects().length||getComputedStyle(g).position!=='fixed'||getComputedStyle(g).visibility==='hidden'){off();return}
 if(cur!==g){off();cur=g;guard(g);g.classList.add('gm-igf-fit2')}H.classList.add('gm-igf-fit');
 var th=g.querySelector('.igf-thread'),atEnd=th&&th.scrollHeight-th.scrollTop-th.clientHeight<90,h=Math.round(vv.height);
 set(g,'top',Math.round(vv.offsetTop)+'px');set(g,'left',Math.round(vv.offsetLeft)+'px');set(g,'width',Math.round(vv.width)+'px');set(g,'height',h+'px');set(g,'right','auto');set(g,'bottom','auto');
 if(th&&atEnd&&h!==lastH)th.scrollTop=th.scrollHeight;lastH=h}catch(e){}}
var raf=0;function soon(){cancelAnimationFrame(raf);raf=requestAnimationFrame(fit)}
vv.addEventListener('resize',soon);vv.addEventListener('scroll',soon);addEventListener('scroll',soon,{passive:true});addEventListener('resize',soon);
addEventListener('orientationchange',function(){setTimeout(fit,300)});
document.addEventListener('focusin',function(){[30,200,450,800].forEach(function(d){setTimeout(fit,d)})},true);
document.addEventListener('focusout',function(){[100,400].forEach(function(d){setTimeout(fit,d)})},true);
try{new MutationObserver(function(){var g=document.querySelector('.igf');if((g&&g!==cur)||(!g&&cur))fit()}).observe(document.body,{childList:true,subtree:true})}catch(e){}
setInterval(fit,700);fit();
})();

;(function(){/* 2026-12-11: სამსახურებრივი ჩატი —
   1) ჩატის „უკან“ ტელეფონზე ერთი ნაბიჯით ბრუნდება (საუბრიდან ჩატების სიაში და არა მთავარ გვერდზე);
   2) ჩატების სიაში ორი ჩანართი იმავე ადგილას, გადასვლის გარეშე: „მიმდინარე“ (ჩვეულებრივი სია) და „დასრულებული“ (დასრულებული მიმოწერები);
   3) მთავარ გვერდზე ჩატის წესი; „მართვის სივრცე / ობიექტი“ ზოლი ამოღებულია (ყოველთვის „ყველა ობიექტი“). */
if(window.__gmChat3)return;window.__gmChat3=1;
var ARCH=false;
function boss(){try{return S.workspace==='admin'||(S.me&&S.me.role==='admin')}catch(e){return false}}
function hook(){try{if(typeof GWC!=='object'||!GWC||typeof GWC.backToChats!=='function'||GWC.__gmBk1)return!!(GWC&&GWC.__gmBk1);var o=GWC.backToChats;GWC.__gmBk1=1;
 GWC.backToChats=function(){try{if(window.innerWidth<1000&&S._chIntra&&!S._chPage){window.__gmList=true;S._chId=null;render();return}}catch(e){}return o.apply(this,arguments)};return true}catch(e){return false}}
if(!hook()){var n=0,iv=setInterval(function(){if(hook()||++n>60)clearInterval(iv)},250)}
var st=document.createElement('style');
st.textContent='.gm-chrule{margin:0 0 14px;padding:14px 16px;border-radius:16px;background:linear-gradient(135deg,#f3eefc,#eaf6f1);border:1px solid #e0d6f5;color:#2a2345;box-shadow:0 4px 14px rgba(75,52,201,.08)}'+
 '.gm-chrule b{display:flex;align-items:center;gap:8px;font-size:15.5px;font-weight:900;color:#4b34c9;margin:0 0 8px}'+
 '.gm-chrule p{display:flex;gap:10px;align-items:flex-start;margin:6px 0 0;font-size:14.5px;line-height:1.45;font-weight:600}'+
 '.gm-chrule p span{flex:0 0 auto;font-size:17px;line-height:1.3}'+
 '.ws-bar{display:none!important}'+
 '.gm-msl button.gm-msiss[data-gm3],.gm-msl button.gm-msconv[data-gm3]{transition:background .15s,color .15s,box-shadow .15s}'+
 '.gm-msl button[data-gm3].gm-tab-on{box-shadow:0 3px 10px rgba(0,0,0,.12)}'+
 '.gm-arch-em{padding:28px 16px;text-align:center;color:#7a7f8c;font-size:15px}';
document.head.appendChild(st);
var ICK='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/></svg>';
var ICC='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5a8 8 0 0 1-8.5 8L4 21l1.5-4.5A8 8 0 1 1 20 11.5Z"/></svg>';
function esc(t){var s=document.createElement('span');s.textContent=t==null?'':String(t);return s.innerHTML}
function when(a){a=String(a||'');if(!a)return'';return a.slice(0,10)===new Date().toISOString().slice(0,10)?a.slice(11,16):a.slice(8,10)+'.'+a.slice(5,7)}
function archRows(){var out=[];try{var me=S.emp&&S.emp.id,own='',b=boss();try{own=chatIgUnit()}catch(e){}
 (col.chats||[]).forEach(function(c){if(!c||c.status!=='archived')return;var cvs=[];try{cvs=chatConvsOf(c.id)}catch(e){}
  if(!b&&c.byEmp!==me&&!(own&&(c.byUnit===own||cvs.some(function(v){return v.unit===own}))))return;
  var ms=[],l=null;try{ms=chatMsgsOf(c.id);l=ms[ms.length-1]||null}catch(e){}
  var nm='';try{nm=chatUnitName(c.byUnit)+' → '+cvs.map(function(v){return chatUnitName(v.unit)}).join(', ')}catch(e){nm='მიმოწერა'}
  out.push({id:c.id,name:nm,at:String((l&&l.at)||c.at||''),text:l?(l.pic?'📷 ფოტო':String(l.text||'')):String(c.text||'')})});
 out.sort(function(a,b){return a.at===b.at?0:(a.at>b.at?-1:1)})}catch(e){}return out}
function paintTabs(box){var a=box.querySelector('.gm-msiss[data-gm3]'),c=box.querySelector('.gm-msconv[data-gm3]');
 if(a){a.classList.toggle('gm-tab-on',ARCH);a.style.setProperty('background',ARCH?'#5b3fd1':'#efeafc','important');a.style.setProperty('color',ARCH?'#fff':'#5b3fd1','important')}
 if(c){c.classList.toggle('gm-tab-on',!ARCH);c.style.setProperty('background',!ARCH?'#0b7d6a':'#e6f5ef','important');c.style.setProperty('color',!ARCH?'#fff':'#0b7d6a','important')}}
function showArch(box){var li=box.querySelector('.gm-msi');if(!li)return;var q='';try{var inp=box.querySelector('input');q=(inp&&inp.value||'').toLowerCase()}catch(e){}
 var rows=archRows().filter(function(r){return !q||r.name.toLowerCase().indexOf(q)>=0||r.text.toLowerCase().indexOf(q)>=0});
 var h=rows.map(function(r){return '<button type="button" class="gm-msr" data-id="c:'+esc(r.id)+'"><span class="gm-msa">'+ICC+'</span><span class="gm-msb"><span class="gm-mst"><b>'+esc(r.name)+'</b><i>'+esc(when(r.at))+'</i></span><span class="gm-msp" style="display:flex;align-items:center;gap:8px"><span style="flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(r.text||'—')+'</span></span></span></button>'}).join('')||'<div class="gm-arch-em">დასრულებული მიმოწერა არ არის</div>';
 if(li.getAttribute('data-gm-arch')!==h){li.setAttribute('data-gm-arch',h);li.innerHTML=h}}
function rebuild(box){try{box.setAttribute('data-sig','');var li=box.querySelector('.gm-msi');if(li)li.removeAttribute('data-gm-arch');var x=document.createElement('i');x.hidden=true;document.body.appendChild(x);x.remove();render()}catch(e){}}
function fix(){try{
 try{if(S&&S.mgUnit&&typeof setMgUnit==='function'&&!window.__gmMgReset){window.__gmMgReset=1;setMgUnit('')}}catch(e){}
 var box=document.querySelector('.gm-msl');
 if(box){var a=box.querySelector('.gm-msiss'),c=box.querySelector('.gm-msconv');
  if(c&&!c.hasAttribute('data-gm3')){c.setAttribute('data-gm3','1');var s=c.querySelector('span');if(s)s.textContent='მიმდინარე'}
  if(a&&!a.hasAttribute('data-gm3')){a.setAttribute('data-gm3','1');a.innerHTML=ICK+'<span>დასრულებული</span>'}
  paintTabs(box);if(ARCH)showArch(box)}
 if(typeof S==='object'&&S&&S.view==='workchat'&&!S._chPage){var cards=document.querySelector('.ci-pad > .ci-cards');
  if(cards&&!cards.parentNode.querySelector('.gm-chrule')){var r=document.createElement('div');r.className='gm-chrule';
   r.innerHTML='<b>📌 ჩატის წესი</b><p><span>💼</span>ჩატი გამოიყენება მხოლოდ სამსახურებრივი საკითხებისთვის.</p><p><span>👁️</span>მიმოწერას ხედავს ადმინისტრაცია და აკონტროლებს საკითხებსა და შეტყობინებებს.</p>';
   cards.parentNode.insertBefore(r,cards)}}}catch(e){}}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.gm-msl .gm-msiss[data-gm3],.gm-msl .gm-msconv[data-gm3]');if(!t)return;
 e.preventDefault();e.stopImmediatePropagation();var box=t.closest('.gm-msl'),want=t.classList.contains('gm-msiss');
 if(want===ARCH)return;ARCH=want;paintTabs(box);if(ARCH)showArch(box);else rebuild(box)},true);
try{new MutationObserver(function(){fix()}).observe(document.body,{childList:true,subtree:true})}catch(e){}
setInterval(fix,1500);fix();
})();

;(function(){/* 2026-12-11: „ჩემი ობიექტი“ ბარათზე ცოცხლად ჩანს, რამდენ მეტრშია ობიექტი (გვერდი არ ახლდება);
   თუ მდებარეობა არ მოდის — ამოდის ფანჯარა „ჩართე ლოკაცია“ ინსტრუქციით, ყოველთვის როცა მთავარ გვერდზეა.
   მუშაობას არ ბლოკავს: მოსვლა/წასვლა ჩვეულებრივ მუშაობს, ფანჯარა იხურება „მოგვიანებით“ (30 წთ). */
if(window.__gmLiveDist)return;window.__gmLiveDist=3;
var pos=null,err=0,wid=null,hideUntil=0,asked=0;
var st=document.createElement('style');
st.textContent='.gm-um small .gm-ld{font-weight:900;font-size:12px}.gm-um small .gm-ld.in{color:#1f9d55}.gm-um small .gm-ld.out{color:#d33b3b}.gm-um small .gm-ld.no{color:#d97706}'+
 '.gm-locw{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:9999;max-width:460px;margin:0 auto;background:#fff;color:#1F1D2B;border-radius:18px;box-shadow:0 14px 40px rgba(30,20,60,.35);padding:16px 16px 14px;border:1px solid #eadff5;font:14.5px/1.45 system-ui,-apple-system,sans-serif}'+
 '.gm-locw b.t{display:flex;align-items:center;gap:8px;font-size:16.5px;font-weight:900;margin:0 0 6px}'+
 '.gm-locw p{margin:4px 0}.gm-locw .h{font-size:13px;color:#5d5670;margin-top:8px}'+
 '.gm-locw .bt{display:flex;gap:8px;margin-top:12px}.gm-locw button{flex:1;border:0;border-radius:12px;padding:12px;font:inherit;font-weight:800;cursor:pointer}'+
 '.gm-locw .go{background:#6D4AE0;color:#fff}.gm-locw .lt{background:#f1eef6;color:#5b4b72;flex:0 0 auto}';
document.head.appendChild(st);
function unit(){try{var e=S&&S.emp;if(!e)return null;var id=S._ciUnit||e.unitId;var uu=(col.units||[]).find(function(x){return x.id===id})||null;return window.gmEmpUnit?gmEmpUnit(uu,e):uu}catch(x){return null}}
function ok(u){var a=u?Number(u.lat):NaN,b=u?Number(u.lng):NaN;return !!u&&isFinite(a)&&isFinite(b)&&(a!==0||b!==0)}
function rad(u){try{var g=Number(geoRadius(u));if(g>0)return g}catch(x){}return Number(u&&u.radius)>0?Number(u.radius):150}
function hav(a,b,c,d){var R=6371000,t=Math.PI/180,x=(c-a)*t,y=(d-b)*t,s=Math.sin(x/2)*Math.sin(x/2)+Math.cos(a*t)*Math.cos(c*t)*Math.sin(y/2)*Math.sin(y/2);return 2*R*Math.asin(Math.min(1,Math.sqrt(s)))}
function fmtD(m){if(m<1000){var r=m<50?Math.max(5,Math.round(m/5)*5):Math.round(m/10)*10;return r+' მ'}return (m/1000).toFixed(m<10000?1:0)+' კმ'}
function onHome(){try{return !!document.querySelector('.gm-um')&&S&&S.emp&&!document.hidden}catch(x){return false}}
function good(p){pos={lat:p.coords.latitude,lng:p.coords.longitude,acc:Math.ceil(p.coords.accuracy||0),t:Date.now()};err=0;paint()}
function bad(e){err=(e&&e.code)||2;paint()}
function startWatch(){if(wid!==null||!navigator.geolocation)return;try{wid=navigator.geolocation.watchPosition(good,bad,{enableHighAccuracy:true,maximumAge:15000,timeout:25000})}catch(x){err=2}}
function stopWatch(){if(wid!==null){try{navigator.geolocation.clearWatch(wid)}catch(x){}wid=null}}
function askNow(){asked=Date.now();if(!navigator.geolocation){err=2;paint();return}try{navigator.geolocation.getCurrentPosition(good,bad,{enableHighAccuracy:true,maximumAge:0,timeout:20000})}catch(x){err=2}stopWatch();startWatch()}
window.gmAskLocation=askNow;
function warn(show){var w=document.querySelector('.gm-locw');
 if(!show){if(w)w.remove();return}
 if(w)return;w=document.createElement('div');w.className='gm-locw';w.setAttribute('role','dialog');
 var den=err===1;
 w.innerHTML='<b class="t">📍 ჩართე ლოკაცია</b><p>მოსვლის და წასვლის დასაფიქსირებლად საჭიროა მდებარეობა. ერთხელ დაუშვი — შემდეგ ავტომატურად იმუშავებს.</p>'+
  '<p class="h">'+(den?'<b>ნებართვა გამორთულია:</b><br>':'')+'📱 <b>iPhone:</b> პარამეტრები → კონფიდენციალურობა → მდებარეობის სერვისები → ჩართე; Safari → „გამოყენებისას“.<br>🤖 <b>Android:</b> ზედა მენიუ → „მდებარეობა“; ბრაუზერში 🔒 → „მდებარეობა“ → „ნებართვა“.</p>'+
  '<div class="bt"><button type="button" class="go">ლოკაციის ჩართვა</button><button type="button" class="lt">მოგვიანებით</button></div>';
 w.querySelector('.go').addEventListener('click',function(){askNow()});
 w.querySelector('.lt').addEventListener('click',function(){hideUntil=Date.now()+30*60000;warn(false)});
 document.body.appendChild(w)}
function paint(){try{
 var home=onHome(),u=unit(),need=home&&ok(u);
 if(!need){warn(false);return}
 var sm=document.querySelector('.gm-um small');
 if(sm){var ld=sm.querySelector('.gm-ld');if(!ld){ld=document.createElement('span');ld.className='gm-ld';sm.appendChild(ld)}
  var cls,tx;
  if(pos&&Date.now()-pos.t<10*60000){var d=hav(pos.lat,pos.lng,Number(u.lat),Number(u.lng)),r=rad(u);
   if(d<=r){cls='in';tx='📍 '+fmtD(d)+' ✓ ობიექტზე'}else{cls='out';tx='📍 '+fmtD(d)}}
  else if(err){cls='no';tx='📍 ლოკაცია გამორთულია'}else{cls='no';tx='📍 ვადგენ მანძილს…'}
  for(var k=0;k<sm.childNodes.length;k++){var nd=sm.childNodes[k];if(nd.nodeType===3&&nd.data)nd.data=''}
  if(ld.className!=='gm-ld '+cls)ld.className='gm-ld '+cls;if(ld.textContent!==tx)ld.textContent=tx}
 warn(!!navigator.geolocation&&!!err&&!(pos&&Date.now()-pos.t<10*60000)&&Date.now()>hideUntil)}catch(x){}}
function tick(){if(onHome()&&ok(unit())){
  if(wid===null){var p=null;try{p=navigator.permissions&&navigator.permissions.query?navigator.permissions.query({name:'geolocation'}):null}catch(x){p=null}
   if(p&&p.then)p.then(function(s){if(s.state==='denied'){err=1;paint()}startWatch();if(s.state==='prompt'&&Date.now()-asked>60000)askNow()},function(){startWatch()});else startWatch()}
 }else stopWatch();paint()}
document.addEventListener('visibilitychange',tick);
var tm=0;try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var t=ms[i].target;if(t&&t.closest&&(t.closest('.gm-locw')||t.classList&&t.classList.contains('gm-ld')))continue;clearTimeout(tm);tm=setTimeout(paint,80);return}}).observe(document.body,{childList:true,subtree:true})}catch(x){}
setInterval(tick,4000);tick();
})();

;(function(){/* 2026-12-11: თანამშრომლის პირადი მოსვლის ლოკაცია — ობიექტი (საწყობი) იგივე რჩება, იცვლება მხოლოდ ის წერტილი და რადიუსი,
   რომლითაც მოსვლა/წასვლა მოწმდება. ასევე ნიშანი „ავტომატური მოსვლა-წასვლა გრაფიკით“ (autoAtt). ფორმა: თანამშრომლის რედაქტირება. */
if(window.__gmEmpGeo)return;window.__gmEmpGeo=1;
window.gmEmpUnit=function(u,e){try{if(e&&e.geoLat!=null&&e.geoLat!==''&&isFinite(+e.geoLat)&&isFinite(+e.geoLng)&&(+e.geoLat||+e.geoLng)){
  var m=u&&u.geoMode&&u.geoMode!=='off'?u.geoMode:'warn';return Object.assign({},u||{},{lat:+e.geoLat,lng:+e.geoLng,radius:+e.geoRadius||(u&&+u.radius)||150,geoMode:m,_empGeo:true})}}catch(x){}return u};
function hook(){try{if(typeof empModal!=='function'||typeof saveEmp!=='function'||typeof dbSet!=='function')return false;if(empModal.__gmGeo)return true;
 var oM=empModal;empModal=function(id){oM.apply(this,arguments);try{if(!isAdmin())return;var e=id?empOf(id):{};var f=document.querySelector('.modal .form');if(!f||f.querySelector('#xg1'))return;
  var d=document.createElement('div');d.className='full';var cur=(e&&e.geoLat!=null&&e.geoLat!=='')?(e.geoLat+', '+e.geoLng):'';
  d.innerHTML='<h3 style="margin:10px 0 6px">მოსვლის ლოკაცია და ავტომატური აღრიცხვა</h3><div class="form">'+
   field('სხვა ლოკაცია — Google Maps ბმული ან კოორდინატები (ცარიელი = ობიექტის ლოკაცია)',inp('xg1',cur),'full')+
   field('რადიუსი (მ)',inp('xg2',e&&e.geoRadius||'','number','min="20" max="2000" step="10" placeholder="150"'))+
   '<div id="xg-prev" class="small muted" style="align-self:end;padding-bottom:10px">'+(cur?'✓ მითითებულია: '+cur:'ობიექტის (საწყობის) ლოკაცია')+'</div>'+
   '<label class="row full" style="font-weight:400"><input type="checkbox" id="xg3" class="check" '+(e&&e.autoAtt?'checked':'')+'> ავტომატური მოსვლა-წასვლა გაწერილი გრაფიკით</label></div>';
  f.appendChild(d);var i=d.querySelector('#xg1');if(i)i.addEventListener('input',function(){var p=null;try{p=parseGeo(i.value)}catch(x){}var pv=d.querySelector('#xg-prev');if(pv)pv.textContent=!i.value.trim()?'ობიექტის (საწყობის) ლოკაცია':p?'✓ '+p.lat+', '+p.lng:'⚠ კოორდინატები ვერ ამოვიცანი'})}catch(x){}};
 empModal.__gmGeo=1;
 var oS=saveEmp;saveEmp=async function(id){try{if(document.getElementById('xg1')){var raw=val('xg1').trim(),p=null;try{p=raw?parseGeo(raw):null}catch(x){}
   if(raw&&!p){toast('მოსვლის ლოკაცია: კოორდინატები ვერ ამოვიცანი');return}
   var r=+val('xg2')||null;if(r!=null)r=Math.max(20,Math.min(2000,r));
   S._gmGeo={geoLat:p?p.lat:null,geoLng:p?p.lng:null,geoRadius:p?r:null,autoAtt:!!(document.getElementById('xg3')||{}).checked}}}catch(x){}return oS.apply(this,arguments)};
 var oD=dbSet;dbSet=async function(c,id,data){if(c==='employees'&&S._gmGeo){data=Object.assign({},data,S._gmGeo);S._gmGeo=null}return oD.apply(this,arguments.length>2?[c,id,data].concat([].slice.call(arguments,3)):arguments)};
 /* 2026-12-14: მოსვლა/წასვლა → ჩატი („✅ მოვედი“ და „აქტიურია“ სახელის გვერდით). მხოლოდ საკუთარი, დღევანდელი, არა ხელით ჩაწერილი. */
 var oP=dbSet,gmPrLast='';dbSet=async function(c,id,data){var r=await oP.apply(this,arguments);try{if(c==='attendance'&&data&&S.emp&&data.employeeId===S.emp.id&&!data.manual&&data.date===todayISO()&&data.in&&!data.selfTimed){var st=data.out?'out':'in';if(st!==gmPrLast){gmPrLast=st;var mm=document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);fetch('/chat/api/presence',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','Accept':'application/json','X-Requested-With':'XMLHttpRequest','X-XSRF-TOKEN':mm?decodeURIComponent(mm[1]):''},body:JSON.stringify({state:st})}).catch(function(){gmPrLast=''})}}}catch(x){}return r};
 return true}catch(x){return false}}
if(!hook()){var n=0,iv=setInterval(function(){if(hook()||++n>80)clearInterval(iv)},250)}
})();

;(function(){/* 2026-12-11: არა-თანამშრომლის როლები (მენეჯერი, ადმინი და სხვ.) — თუ გრაფიკით ცვლა მიმდინარეობს და მოსვლა არ აქვს
   დაფიქსირებული, პროგრამა იკეტება ეკრანით „დააფიქსირე მოსვლა“. ღილაკი იძახებს ჩვეულებრივ checkIn()-ს (ლოკაცია, დაგვიანების მიზეზი).
   ცვლის გარეთ, შვებულებაში ან მოსვლის შემდეგ — ჩვეულებრივად. მოდალის გახსნისას ეკრანი იმალება (თვითონ მოსვლის ფანჯარა რომ ჩანდეს). */
if(window.__gmAttLock)return;window.__gmAttLock=1;
function need(){try{
 if(typeof S==='undefined'||!S.ready||!S.me||!S.emp||S.viewAs||S.readOnly)return null;
 /* __gmAttLockAll 2026-12-11: ყველა როლი */if(S.emp.autoAtt)return null;
 if(typeof checkInPlan!=='function'||typeof col==='undefined')return null;
 var now=Date.now(),p=checkInPlan(now);if(!p||!isFinite(p.start)||!isFinite(p.end)||now<p.start||now>=p.end)return null;
 var id=S.emp.id,day=p.day,att=col.attendance||[];
 if(att.some(function(a){return a.employeeId===id&&a.in&&(!a.out||a.date===day)}))return null;
 if((col.applications||[]).some(function(a){return a.employeeId===id&&a.status==='approved'&&a.type!=='overtime'&&!a.hours&&a.from<=day&&(a.to||a.from)>=day}))return null;
 var e=S.emp;if(e.decretFrom&&e.decretFrom<=day&&(!e.decretTo||e.decretTo>=day))return null;
 return p}catch(x){return null}}
var el=null;
function show(p){
 if(!el){el=document.createElement('div');el.id='gm-attlock';
  el.setAttribute('style','position:fixed;inset:0;z-index:2147483000;background:rgba(17,12,40,.86);display:flex;align-items:center;justify-content:center;padding:20px;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)');
  el.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-gm-ci]');if(!b)return;ev.preventDefault();try{checkIn()}catch(x){}setTimeout(tick,50)},true);
  document.body.appendChild(el)}
 var sc=p.schedule||{},late=Math.max(0,Math.floor((Date.now()-p.start)/60000));
 var h='<div style="background:#fff;border-radius:22px;max-width:380px;width:100%;padding:26px 22px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35);font-family:inherit">'+
  '<div style="font-size:44px;line-height:1">🕘</div>'+
  '<h2 style="margin:12px 0 8px;font-size:21px;color:#1d1640">დააფიქსირე მოსვლა</h2>'+
  '<p style="margin:0 0 6px;color:#4b4668;font-size:15px;line-height:1.45">შენი ცვლა <b>'+(sc.start||'')+'–'+(sc.end||'')+'</b> უკვე დაიწყო'+(late>0?' ('+late+' წთ წინ)':'')+'.</p>'+
  '<p style="margin:0 0 18px;color:#4b4668;font-size:14px;line-height:1.45">სანამ მოსვლას არ დააფიქსირებ, პროგრამით სარგებლობა შეზღუდულია.</p>'+
  '<button type="button" data-gm-ci="1" style="width:100%;border:0;border-radius:14px;padding:15px;font-size:17px;font-weight:700;color:#fff;background:#6d3df5;cursor:pointer">მოსვლის დაფიქსირება</button></div>';
 if(el.__h!==h){el.innerHTML=h;el.__h=h}
 el.style.display='flex';document.documentElement.style.overflow='hidden'}
function hide(){if(el&&el.style.display!=='none'){el.style.display='none';document.documentElement.style.overflow=''}}
function tick(){var p=need();if(!p||(typeof S!=='undefined'&&S.modal))hide();else show(p)}
setInterval(tick,3000);document.addEventListener('visibilitychange',tick);setTimeout(tick,800);
})();

;(function(){/* 2026-12-11: ზედა ზოლის WhatsApp ღილაკი — კომპანიის ოფიციალური ნომერი +995577117511 (აღარ გადადის მენეჯერის პირად ნომერზე).
   თუ HR-ის პარამეტრებში companyWhatsApp ცალკე მიეთითება, ის იქნება. ზარის ღილაკი უცვლელია. */
if(window.__gmWaOfficial)return;window.__gmWaOfficial=1;var OFF='+995577117511';
function hook(){try{if(typeof tbDestination!=='function')return false;if(tbDestination.__gmWa)return true;var o=tbDestination;
 var f=function(whatsapp){if(whatsapp){var c=null;try{c=settings().companyWhatsApp}catch(e){}var t=null;try{t=c&&tbTelHref(c)}catch(e){}return t||OFF}return o.apply(this,arguments)};f.__gmWa=1;
 try{tbDestination=f}catch(e){window.tbDestination=f}
 try{if(typeof scheduleRender==='function')scheduleRender();else if(typeof render==='function')render()}catch(e){}
 return true}catch(e){return false}}
if(!hook()){var n=0,iv=setInterval(function(){if(hook()||++n>120)clearInterval(iv)},250)}
})();

;(function(){/* 2026-12-11: ზედა ზოლის ზარის ღილაკი — შიდა ნომერი +995706706056 ყველა თანამშრომელთან (აღარ რეკავს მენეჯერის პირად ნომერზე).
   WhatsApp — +995577117511 (წინა ბლოკი). ცხელი ხაზი +995706706706 — მომხმარებლებისთვის, აქ არ გამოიყენება. */
if(window.__gmTelInternal)return;window.__gmTelInternal=1;var TEL='+995706706056';
function hook(){try{if(typeof tbDestination!=='function'||!tbDestination.__gmWa)return false;if(tbDestination.__gmTel)return true;var o=tbDestination;
 var f=function(whatsapp){return whatsapp?o.apply(this,arguments):TEL};f.__gmWa=1;f.__gmTel=1;
 try{tbDestination=f}catch(e){window.tbDestination=f}
 try{if(typeof scheduleRender==='function')scheduleRender();else if(typeof render==='function')render()}catch(e){}
 return true}catch(e){return false}}
if(!hook()){var n=0,iv=setInterval(function(){if(hook()||++n>160)clearInterval(iv)},250)}
})();

;(function(){/* 2026-12-11: ზედა ზოლის ზარი და WhatsApp ყოველთვის მუშაობს (ძველი „ამ სივრცეში გამორთულია“ შეზღუდვის გარეშე):
   WhatsApp → პირდაპირ WhatsApp-ის ჩატი +995577117511, ზარი → ტელეფონის აკრეფა +995706706056. */
if(window.__gmTbBtns)return;window.__gmTbBtns=1;
function num(w){var t='';try{if(typeof tbDestination==='function')t=tbDestination(w)}catch(e){}return t||(w?'+995577117511':'+995706706056')}
document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;
 var wa=t.closest('.tb-wa'),call=wa?null:t.closest('.tb-call');if(!wa&&!call)return;
 e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();
 if(wa){var u='https://wa.me/'+num(true).replace(/\D/g,'');var w=null;try{w=window.open(u,'_blank','noopener')}catch(x){}if(!w)location.href=u}
 else{location.href='tel:'+num(false)}},true);
})();

;(function(){/* 2026-12-11: შიდა ჯგუფის ჩატი — ყოველ წერილს ქვემოთ ✅/❌ მონიშვნა (ყველას შეუძლია, თითო ადამიანს თითო ნიშანი; ხელახლა დაჭერა აუქმებს),
   ყოველ წერილს გაგზავნის დრო, ადმინის სივრცეში ადმინისტრატორის წერილზე — ნამდვილი სახელი (თანამშრომლები ისევ „ადმინისტრატორს“ ხედავენ). */
if(window.__gmIgRx)return;window.__gmIgRx=1;
var css='html:root body .igf .igf-thread .igf-tm,html:root body .igf-thread .igf-tm{display:block!important;font-size:11.5px!important;line-height:1.2!important;color:#8a8f9c!important;margin:3px 10px 0!important;background:transparent!important}'+
 'html:root body .igf .igf-thread .igf-tm.me{text-align:right}'+
 'html:root body .igf .igf-thread .igf-line{display:flex!important;flex-direction:column!important;align-items:flex-start!important}'+
 '.gm-rx{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:4px 6px 2px}'+
 '.igf-main.me .gm-rx{justify-content:flex-end}'+
 '.gm-rxb{display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 10px;border-radius:14px;border:1px solid #e2e4ea;background:#fff;font-size:14px;line-height:1;cursor:pointer;opacity:.55;-webkit-tap-highlight-color:transparent}'+
 '.gm-rxb b{font-size:12.5px;font-weight:700;color:#374151}'+
 '.gm-rxb.has{opacity:1}'+
 '.gm-rxb.on.ok{opacity:1;border-color:#22c55e;background:#ecfdf3}'+
 '.gm-rxb.on.no{opacity:1;border-color:#ef4444;background:#fef2f2}'+
 '.gm-rxn{flex-basis:100%;font-size:11.5px;color:#6b7280;line-height:1.35}'+
 '.igf-main.me .gm-rxn{text-align:right}';
try{var st=document.createElement('style');st.id='gm-igrx-css';st.textContent=css;(document.head||document.documentElement).appendChild(st)}catch(e){}
function h(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function adminView(){try{return S.workspace==='admin'}catch(e){return false}}
function who(uid){try{var u=byId('users',uid);var e=u&&byId('employees',u.employeeId);var n=e?empName(e):'';return n||'—'}catch(x){return '—'}}
function bar(m){var rx=m.rx||{},me=S.me&&S.me.id,ok=[],no=[];Object.keys(rx).forEach(function(k){if(rx[k]==='ok')ok.push(k);else if(rx[k]==='no')no.push(k)});
 var mine=me?rx[me]:null;
 var b='<div class="gm-rx" data-mid="'+h(m.id)+'">'+
  '<button type="button" class="gm-rxb ok'+(ok.length?' has':'')+(mine==='ok'?' on':'')+'" data-v="ok" aria-label="მონიშვნა ✅">✅'+(ok.length?'<b>'+ok.length+'</b>':'')+'</button>'+
  '<button type="button" class="gm-rxb no'+(no.length?' has':'')+(mine==='no'?' on':'')+'" data-v="no" aria-label="მონიშვნა ❌">❌'+(no.length?'<b>'+no.length+'</b>':'')+'</button>';
 if(adminView()&&(ok.length||no.length)){var t=[];if(ok.length)t.push('✅ '+ok.map(who).map(h).join(', '));if(no.length)t.push('❌ '+no.map(who).map(h).join(', '));b+='<span class="gm-rxn">'+t.join(' · ')+'</span>'}
 return b+'</div>'}
function hook(){try{if(typeof igBubble!=='function')return false;if(igBubble.__gmRx)return true;var o=igBubble;
 var f=function(m){var out=o.apply(this,arguments);try{if(!m||!m.id||typeof out!=='string')return out;
  if(m.adm&&adminView()&&S.emp&&m.byEmp!==S.emp.id){var e=byId('employees',m.byEmp);var n=e?empName(e):'';if(n)out=out.replace('>ადმინისტრატორი</div>','>'+h(n)+' · ადმინისტრატორი</div>')}
  var k=out.lastIndexOf('</div></div>');if(k>0)out=out.slice(0,k)+bar(m)+out.slice(k)}catch(x){}return out};
 f.__gmRx=1;try{igBubble=f}catch(e){window.igBubble=f}
 try{if(typeof scheduleRender==='function')scheduleRender()}catch(e){}return true}catch(e){return false}}
if(!hook()){var n=0,iv=setInterval(function(){if(hook()||++n>160)clearInterval(iv)},250)}
var busy={};
document.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest&&ev.target.closest('.gm-rxb');if(!b)return;var box=b.closest('.gm-rx');if(!box)return;
 ev.preventDefault();ev.stopPropagation();var mid=box.getAttribute('data-mid'),v=b.getAttribute('data-v');if(!mid||busy[mid])return;
 try{var m=byId('igmsg',mid),me=S.me&&S.me.id;if(!m||!me)return;var rx=Object.assign({},m.rx||{});if(rx[me]===v)delete rx[me];else rx[me]=v;
  var row=Object.assign({},m);if(Object.keys(rx).length)row.rx=rx;else delete row.rx;busy[mid]=1;
  Promise.resolve(dbSet('igmsg',mid,row)).catch(function(){try{toast('მონიშვნა ვერ შეინახა — სცადე თავიდან')}catch(x){}}).then(function(){delete busy[mid];try{if(typeof scheduleRender==='function')scheduleRender()}catch(x){}})}catch(x){delete busy[mid]}},true);
})();

;(function(){/* 2026-12-11: ჩატი — შესვლისას ყოველთვის ბოლოში ჩადის (ბოლო წერილები ჩანს), ფოტოების ჩატვირთვის შემდეგაც.
   ხელახლა დახატვისას (✅/❌, ახალი წერილი) — თუ ბოლოში იყავი, ბოლოში რჩება; თუ ზემოთ კითხულობდი, ადგილი არ ეცვლება. */
if(window.__gmChatBottom)return;window.__gmChatBottom=1;
function thread(){return document.querySelector('.igf .igf-thread')||document.querySelector('.igf-thread')}
function scroller(th){for(var e=th;e&&e!==document.body&&e!==document.documentElement;e=e.parentElement){var s=getComputedStyle(e);if(/(auto|scroll)/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+2)return e}return document.scrollingElement||document.documentElement}
function key(){var u='';try{u=(S._igUnit||'')+'|'+(S.view||'')+'|'+(S.param||'')}catch(e){}return u}
var lastKey=null,stick=true,lastTop=0,lastEl=null,tm=null,prog=null;
function setTop(sc,v){if(Math.abs(sc.scrollTop-v)>2){prog={v:v,t:Date.now()};sc.scrollTop=v}lastEl=sc;lastTop=sc.scrollTop}
function toBottom(){var th=thread();if(!th)return;var sc=scroller(th);setTop(sc,Math.max(0,sc.scrollHeight-sc.clientHeight));stick=true}
function settle(){toBottom();[120,400,900,1800].forEach(function(ms){setTimeout(function(){if(stick)toBottom()},ms)});
 var th=thread();if(th)[].forEach.call(th.querySelectorAll('img'),function(im){if(!im.complete)im.addEventListener('load',function(){if(stick)toBottom()},{once:true})})}
function check(){var th=thread();if(!th){lastKey=null;return}var k=key();
 if(k!==lastKey){lastKey=k;stick=true;settle();return}
 var sc=scroller(th);if(!stick&&sc===lastEl&&(sc.scrollHeight-sc.clientHeight-sc.scrollTop)<200)stick=true;if(stick){toBottom();return}
 if(sc!==lastEl||Math.abs(sc.scrollTop-lastTop)>4)setTop(sc,lastTop)}
document.addEventListener('scroll',function(e){var th=thread();if(!th)return;var sc=scroller(th);var t=e.target===document?(document.scrollingElement||document.documentElement):e.target;if(t!==sc)return;
 lastEl=sc;if(prog&&Date.now()-prog.t<600&&Math.abs(sc.scrollTop-prog.v)<=2){prog=null;lastTop=sc.scrollTop;return}prog=null;
 lastTop=sc.scrollTop;stick=(sc.scrollHeight-sc.clientHeight-sc.scrollTop)<140},true);
try{new MutationObserver(function(){if(tm)return;tm=setTimeout(function(){tm=null;check()},40)}).observe(document.body||document.documentElement,{childList:true,subtree:true})}catch(e){}
setTimeout(check,500);
})();

;(function(){/* 2026-12-11: „კოლეგა გთხოვს დადასტურებას“ — თუ თანამშრომელს აქვს დასადასტურებელი ცვლის გაცვლა (awaiting_mate) ან შვებულების
   ჩანაცვლება (coverage), პროგრამის გახსნისას და ახალი მოთხოვნისას ამოვარდება ფანჯარა ღილაკებით. „მოგვიანებით“ — ქვემოთ რჩება ღილაკი რაოდენობით. */
if(window.__gmMateAsk)return;window.__gmMateAsk=1;
function h(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function nm(id){try{return empName(empOf(id))||'კოლეგა'}catch(e){return 'კოლეგა'}}
function fd(d){try{return fmt(d)}catch(e){return d||''}}
function sc(emp,d){try{var s=shiftAt(emp,d);var x=s&&byId('schedules',s.scheduleId);return x&&x.start?x.start+'–'+x.end:''}catch(e){return ''}}
var LEAVE={paid:1,unpaid:1,admin:1,alt:1};
function items(){try{if(typeof S==='undefined'||!S.ready||!S.me||!S.emp||S.viewAs||typeof col==='undefined')return [];var me=S.emp.id,out=[];
 (col.swaps||[]).forEach(function(w){if(w&&w.status==='awaiting_mate'&&w.toId===me)out.push({k:'s',id:w.id,w:w})});
 (col.applications||[]).forEach(function(a){var c=a&&a.coverage;if(a&&a.status==='pending'&&LEAVE[a.type]&&c&&(c.required||[]).indexOf(me)>=0&&!(c.answers||{})[me])out.push({k:'a',id:a.id,a:a})});
 return out}catch(e){return []}}
function card(it){var me=S.emp.id;
 if(it.k==='s'){var w=it.w,t1=sc(w.fromId,w.dateA),same=!w.dateB||w.dateB===w.dateA,t2=same?'':sc(me,w.dateB);
  var txt='<b>'+h(nm(w.fromId))+'</b> გთხოვს ცვლის გაცვლას: <b>'+h(fd(w.dateA))+'</b>'+(t1?' · '+h(t1):'')+(same?'':' ↔ შენი <b>'+h(fd(w.dateB))+'</b>'+(t2?' · '+h(t2):''))+(w.note?'<div class="gm-ma-n">„'+h(w.note)+'“</div>':'');
  return row('⇄','#e8f0fe','#1d4ed8','ცვლის გაცვლა',txt,'s',it.id,'ვეთანხმები','უარი')}
 var a=it.a,c=a.coverage||{},req=(c.required||[]).length,ok=(c.required||[]).filter(function(x){return (c.answers||{})[x]&&c.answers[x].ok}).length,days=[];
 (c.plan||[]).forEach(function(p){if(p.e===me&&p.s){var x=null;try{x=byId('schedules',p.s)}catch(e){}days.push(fd(p.d)+(x&&x.start?' · '+x.start+'–'+x.end:''))}});
 var txt='<b>'+h(nm(a.employeeId))+'</b> შვებულებაშია <b>'+h(fd(a.from))+((a.to&&a.to!==a.from)?' – '+h(fd(a.to)):'')+'</b>'+(days.length?'<div class="gm-ma-n">შენი ცვლა: '+days.map(h).join(', ')+'</div>':'')+'<div class="gm-ma-m">'+ok+'/'+req+' კოლეგამ დაადასტურა</div>';
 return row('☀','#e7f6ec','#15803d','შვებულების ჩანაცვლება',txt,'a',it.id,'ვიმუშავებ','ვერ შევძლებ')}
function row(ic,bg,fg,title,txt,k,id,yes,no){return '<div class="gm-ma-i"><div class="gm-ma-h" data-k="'+k+'" data-id="'+h(id)+'" data-act="view"><span class="gm-ma-ic" style="background:'+bg+';color:'+fg+'">'+ic+'</span><div class="gm-ma-b"><div class="gm-ma-t">'+h(title)+'</div><div class="gm-ma-x">'+txt+'</div></div></div>'+
 '<div class="gm-ma-a"><button type="button" class="gm-ma-y" data-k="'+k+'" data-id="'+h(id)+'" data-act="yes">✓ '+h(yes)+'</button><button type="button" class="gm-ma-no" data-k="'+k+'" data-id="'+h(id)+'" data-act="no">✕ '+h(no)+'</button></div></div>'}
var css='#gm-ma{position:fixed;inset:0;z-index:2147482000;background:rgba(17,12,40,.55);display:flex;align-items:flex-end;justify-content:center;padding:0}'+
 '@media(min-width:700px){#gm-ma{align-items:center;padding:20px}}'+
 '#gm-ma .gm-ma-s{background:#fff;color:#1d1640;width:100%;max-width:460px;max-height:86vh;overflow:auto;border-radius:22px 22px 0 0;padding:16px 14px calc(14px + env(safe-area-inset-bottom));font-family:inherit}'+
 '@media(min-width:700px){#gm-ma .gm-ma-s{border-radius:22px}}'+
 '.gm-ma-top{display:flex;align-items:center;gap:10px;margin:0 2px 8px}.gm-ma-bell{width:34px;height:34px;border-radius:50%;background:#efe9ff;color:#6d3df5;display:flex;align-items:center;justify-content:center;font-size:18px}'+
 '.gm-ma-top b{flex:1;font-size:17px;font-weight:700}.gm-ma-c{background:#6d3df5;color:#fff;border-radius:11px;padding:2px 9px;font-size:13px;font-weight:700}'+
 '.gm-ma-i{border-top:1px solid #eeeaf6;padding:12px 2px}.gm-ma-h{display:flex;gap:10px;align-items:flex-start;cursor:pointer}'+
 '.gm-ma-ic{width:38px;height:38px;min-width:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:19px;font-weight:700}'+
 '.gm-ma-b{flex:1;min-width:0}.gm-ma-t{font-size:15px;font-weight:700}.gm-ma-x{font-size:14px;color:#4b4668;line-height:1.45;margin-top:2px}.gm-ma-x b{color:#1d1640}'+
 '.gm-ma-n{font-size:13px;color:#4b4668;margin-top:4px}.gm-ma-m{font-size:12.5px;color:#8a85a3;margin-top:4px}'+
 '.gm-ma-a{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.gm-ma-a button{height:44px;border-radius:13px;font-size:15px;font-weight:700;border:1px solid #ddd6f0;background:#fff;color:#3b3360;cursor:pointer}'+
 '.gm-ma-a .gm-ma-y{background:#16a34a;border-color:#16a34a;color:#fff}.gm-ma-a button[disabled]{opacity:.6}'+
 '.gm-ma-later{display:block;width:100%;margin-top:6px;height:44px;border:0;background:transparent;color:#6b6585;font-size:14.5px;cursor:pointer}'+
 '#gm-ma-pill{position:fixed;right:14px;bottom:calc(92px + env(safe-area-inset-bottom));z-index:2147481000;background:#6d3df5;color:#fff;border:0;border-radius:22px;padding:11px 16px;font-size:14.5px;font-weight:700;box-shadow:0 6px 18px rgba(109,61,245,.35);cursor:pointer;font-family:inherit}';
try{var st=document.createElement('style');st.id='gm-ma-css';st.textContent=css;(document.head||document.documentElement).appendChild(st)}catch(e){}
var box=null,pill=null,lastKey='',shown='',dismissed='',busy=false;
function hide(){if(box)box.style.display='none'}
function draw(list){if(!box){box=document.createElement('div');box.id='gm-ma';box.addEventListener('click',onClick);document.body.appendChild(box)}
 box.innerHTML='<div class="gm-ma-s" role="dialog" aria-label="დასადასტურებელი მოთხოვნები"><div class="gm-ma-top"><span class="gm-ma-bell">🔔</span><b>კოლეგა გთხოვს დადასტურებას</b><span class="gm-ma-c">'+list.length+'</span></div>'+list.map(card).join('')+'<button type="button" class="gm-ma-later" data-act="later">მოგვიანებით</button></div>';
 box.style.display='flex'}
function drawPill(n){if(!pill){pill=document.createElement('button');pill.id='gm-ma-pill';pill.type='button';pill.addEventListener('click',function(){tick(true)});document.body.appendChild(pill)}
 pill.textContent='🔔 დასადასტურებელი · '+n;pill.style.display=n?'block':'none'}
function onClick(e){var t=e.target&&e.target.closest?e.target.closest('[data-act]'):null;if(!t){if(e.target===box){dismissed=lastKey;tick()}return}
 var act=t.getAttribute('data-act'),k=t.getAttribute('data-k'),id=t.getAttribute('data-id');
 if(act==='later'){dismissed=lastKey;tick();return}
 if(busy)return;
 try{
  if(act==='view'){hide();if(k==='s'&&typeof viewSwap==='function')viewSwap(id);else if(k==='a'&&typeof appModal==='function')appModal(id);return}
  if(act==='no'){hide();if(k==='s')mateAnswer(id,false);else if(typeof coverNo==='function')coverNo(id);else coverAnswer(id,false);setTimeout(function(){tick(true)},400);return}
  if(act==='yes'){busy=true;[].forEach.call(box.querySelectorAll('button[data-id="'+id+'"]'),function(b){b.disabled=true});t.textContent='ინახება…';
   Promise.resolve(k==='s'?mateAnswer(id,true):coverAnswer(id,true)).catch(function(){try{toast('ვერ შეინახა — სცადე თავიდან')}catch(x){}}).then(function(){busy=false;setTimeout(function(){tick(true)},150)})}
 }catch(x){busy=false}}
function tick(force){var list=items(),key=list.map(function(i){return i.k+i.id}).join(',');lastKey=key;
 if(!list.length){hide();drawPill(0);shown='';return}
 var modal=false;try{modal=!!S.modal}catch(e){}
 if(modal){hide();drawPill(0);return}
 var gone=dismissed.split(','),isNew=list.some(function(i){return gone.indexOf(i.k+i.id)<0});
 if(force||isNew){if(force||key!==shown||!box||box.style.display==='none'){draw(list);shown=key}drawPill(0);return}
 hide();drawPill(list.length)}
setInterval(function(){if(!busy)tick()},2000);document.addEventListener('visibilitychange',function(){if(!document.hidden)tick()});setTimeout(tick,1500);
})();

;(function(){/* 2026-12-11: ცვლის გაცვლა — ახალი თანმიმდევრობა: (ობიექტი) → კოლეგა → ჩემი დღე → სანაცვლო დღე → შედეგი.
   ობიექტი ნაგულისხმევად საკუთარია; „სხვა ობიექტის თანამშრომელთან“ — არჩევა + კითხვა „ნამდვილად?“ (მხოლოდ ერთჯერად გაცვლაზე).
   ჩაწერა/გაგზავნა იგივე რჩება (sendSwap, sw1/sw2/sw3). მუდმივ გაცვლაში — კოლეგის არჩევა ბარათებით (იგივე ობიექტი). */
if(window.__gmSwapFlow)return;window.__gmSwapFlow=1;
function E(s){try{return esc(s)}catch(e){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}}
var css='.gsf-step{display:flex;align-items:center;gap:8px;margin:16px 0 8px}.gsf-step:first-child{margin-top:2px}.gsf-n{width:22px;height:22px;min-width:22px;border-radius:50%;background:#6d3df5;color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center}.gsf-t{font-weight:700;font-size:15px}'+
 '.gsf-obj{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13.5px;color:#4b4668;margin:2px 0 6px}.gsf-obj b{color:#1d1640}.gsf-lk{background:none;border:0;padding:6px 0;color:#6d3df5;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer;text-decoration:underline}'+
 '.gsf-other{border:1px solid #f0d9a8;background:#fff8ea;border-radius:12px;padding:8px 10px;margin:6px 0;font-size:13.5px}'+
 '.gsf-conf{border:1px solid #f5c2c2;background:#fff3f3;border-radius:12px;padding:10px;margin:8px 0;font-size:14px;line-height:1.45}.gsf-conf .gsf-b{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}'+
 '.gsf-conf button,.gsf-unit{height:40px;border-radius:11px;font:inherit;font-weight:700;cursor:pointer;border:1px solid #ddd6f0;background:#fff;color:#3b3360}.gsf-conf .gsf-y{background:#dc2626;border-color:#dc2626;color:#fff}'+
 '.gsf-unit{width:100%;padding:0 10px;font-weight:500;text-align:left}.gsf-wk{font-size:12.5px;color:#6b6585;margin-top:2px}.gsf-same{border:1px solid #cfe7d6;background:#f1faf4;border-radius:12px;padding:10px;font-size:13.5px;margin-top:6px}'+
 '.gsf-pm{display:flex;flex-direction:column;gap:8px;margin:6px 0 10px}.gsf-hint{font-size:12.5px;color:#8a85a3;margin-top:6px}';
try{var st=document.createElement('style');st.id='gsf-css';st.textContent=css;(document.head||document.documentElement).appendChild(st)}catch(e){}
function kinds(id,days){var c={sun:0,moon:0,plus:0,off:0},t=todayISO();for(var i=0;i<days;i++){var d=addDays(t,i),k='off';try{k=swInfoSh(swShift(id,d)).key}catch(e){}c[k]=(c[k]||0)+1}return c}
function wk(id){var c=kinds(id,7),p=[];if(c.sun)p.push('დილა '+c.sun);if(c.moon)p.push('საღამო '+c.moon);if(c.plus)p.push('დამატ. '+c.plus);p.push('დასვენება '+(c.off||0));return 'ამ კვირაში: '+p.join(' · ')}
function uname(u){try{return unitName(u)||'ობიექტი'}catch(e){return 'ობიექტი'}}
function mateBtn(e,on,click,sub){return '<button type="button" class="sw-m '+(on?'on':'')+'" role="radio" aria-checked="'+on+'" onclick="'+click+'"><span class="sw-av">'+(typeof SW_USER!=='undefined'?SW_USER:'')+'</span><span class="sw-mt"><strong>'+E(empName(e))+'</strong><span class="sw-ms gsf-wk">'+E(sub)+'</span></span><span class="sw-rad" aria-hidden="true"></span></button>'}
function render(){var f=document.getElementById('app-fields');if(!f||!S._sw||!S.emp)return false;
 var me=S.emp,sw=S._sw,own=me.unitId,unit=sw.unit||own;
 var myDates=[...new Set(col.shifts.filter(function(x){return x.employeeId===me.id&&x.date>=todayISO()}).map(function(x){return x.date}))].sort().slice(0,28);
 if(!myDates.length){f.innerHTML='<div class="alert warn">მომავალი ცვლები არ გაქვს — გასაცვლელი არაფერია.</div>';return true}
 if(!sw.d||myDates.indexOf(sw.d)<0)sw.d=myDates[0];
 var mates=activeEmps().filter(function(e){return e.unitId===unit&&e.id!==me.id}).sort(function(a,b){return empName(a).localeCompare(empName(b),'ka')});
 if(sw.to&&!mates.some(function(m){return m.id===sw.to}))sw.to=null;
 var h='';
 /* ობიექტი */
 h+='<div class="gsf-obj">ობიექტი: <b>'+E(uname(unit))+'</b>'+(unit===own?'':' <span style="color:#b45309">(სხვა ობიექტი)</span>')+'</div>';
 if(unit!==own){h+='<button type="button" class="gsf-lk" onclick="S._sw.unit=null;S._sw.to=null;S._sw.pick=false;gmSwR()">← ჩემს ობიექტზე დაბრუნება</button>'}
 else if(!sw.pick){h+='<button type="button" class="gsf-lk" onclick="S._sw.pick=true;gmSwR()">სხვა ობიექტის თანამშრომელთან ↓</button>'}
 else if(sw.pend){h+='<div class="gsf-conf">ნამდვილად <b>სხვა ობიექტის</b> — „'+E(uname(sw.pend))+'“ — თანამშრომელთან ცვლი?<div class="gsf-b"><button type="button" class="gsf-y" onclick="S._sw.unit=S._sw.pend;S._sw.pend=null;S._sw.pick=false;S._sw.to=null;gmSwR()">კი, ვცვლი</button><button type="button" onclick="S._sw.pend=null;S._sw.pick=false;gmSwR()">არა</button></div></div>'}
 else{var us=(col.units||[]).filter(function(u){return u.type!=='org'&&u.id!==own}).sort(function(a,b){return uname(a.id).localeCompare(uname(b.id),'ka')});
  h+='<div class="gsf-other"><div style="margin-bottom:6px">აირჩიე ობიექტი:</div><select class="sx-in" onchange="if(this.value){S._sw.pend=this.value;gmSwR()}"><option value="">— ობიექტი —</option>'+us.map(function(u){return '<option value="'+E(u.id)+'">'+E(uname(u.id))+'</option>'}).join('')+'</select><button type="button" class="gsf-lk" onclick="S._sw.pick=false;gmSwR()">გაუქმება</button></div>'}
 /* 1. კოლეგა */
 h+='<div class="gsf-step"><span class="gsf-n">1</span><span class="gsf-t">ვისთან ვცვლი</span></div>';
 if(!mates.length)h+='<div class="alert warn">ამ ობიექტზე სხვა თანამშრომელი არ არის</div>';
 else h+='<div class="sw-mates" role="radiogroup" aria-label="ვისთან ვცვლი">'+mates.map(function(e){return mateBtn(e,e.id===sw.to,"S._sw.to='"+e.id+"';S._sw.back=null;gmSwR()",wk(e.id))}).join('')+'</div>';
 h+='<input type="hidden" id="sw2" value="'+E(sw.to||'')+'"><input type="hidden" id="sw4">';
 if(sw.to){var to=sw.to,mn=empName(empOf(to));
  /* 2. ჩემი დღე */
  h+='<div class="gsf-step"><span class="gsf-n">2</span><span class="gsf-t">ჩემი ცვლა — ამ დღეს '+E(mn)+' იმუშავებს</span></div>';
  h+='<div class="sw-sel sw-sel2"><span class="sw-cal">'+(typeof GICONS!=='undefined'?GICONS.calendar:'')+'</span><select id="sw1" class="sw-native" onchange="S._sw.d=this.value;S._sw.back=null;gmSwR()">'+myDates.map(function(d){var fi=swInfoSh(swShift(me.id,d));return '<option value="'+d+'" '+(d===sw.d?'selected':'')+'>'+E(swLong(d)+' — '+fi.lab+' '+fi.tm)+'</option>'}).join('')+'</select><span class="sw-chev">'+(typeof SW_CHEV!=='undefined'?SW_CHEV:'')+'</span></div>';
  /* 3. სანაცვლო დღე */
  h+='<div class="gsf-step"><span class="gsf-n">3</span><span class="gsf-t">სანაცვლოდ მე ვიმუშავებ</span></div>';
  var ms=swShift(to,sw.d);
  if(ms){var fm=swInfoSh(ms);h+='<div class="gsf-same">ამ დღეს '+E(mn)+'-ს თავადაც აქვს ცვლა ('+E(fm.lab+' '+fm.tm)+') — იმავე დღეს ცვლით ერთმანეთის ცვლებს.</div>'}
  else{var opts=[];for(var i=-14;i<=21;i++){var dd=addDays(sw.d,i);if(dd<todayISO()||dd===sw.d)continue;var m2=swShift(to,dd),mine=swShift(me.id,dd);if(m2&&!mine){var f2=swInfoSh(m2);opts.push([dd,swLong(dd)+' — '+f2.lab+' '+f2.tm])}}
   if(sw.back===null||sw.back===undefined)sw.back=opts[0]?opts[0][0]:'';
   h+='<div class="sw-sel sw-sel2"><span class="sw-cal">'+(typeof GICONS!=='undefined'?GICONS.calendar:'')+'</span><select id="sw3" class="sw-native" onchange="S._sw.back=this.value;swapCheck()">'+[['','— არა, მხოლოდ ამ დღეს ვისვენებ']].concat(opts).map(function(o){return '<option value="'+o[0]+'" '+(o[0]===sw.back?'selected':'')+'>'+E(o[1])+'</option>'}).join('')+'</select><span class="sw-chev">'+(typeof SW_CHEV!=='undefined'?SW_CHEV:'')+'</span></div><div class="gsf-hint">ჩანს მხოლოდ დღეები, როცა მას ცვლა აქვს, შენ კი — არა</div>'}
 }
 h+='<div id="sw-back"></div><div id="sw-prev"></div>';
 f.innerHTML=h;
 try{if(sw.to)swapCheck();}catch(e){}
 return true}
window.gmSwR=function(){try{render()}catch(e){}};
function hookSwap(){try{if(typeof swapDay!=='function'||swapDay.__gsf)return typeof swapDay==='function';var o=swapDay;
 var f=function(){try{if(val('at')==='swap'&&document.getElementById('app-fields')&&S._sw){if(render())return}}catch(e){}return o.apply(this,arguments)};f.__gsf=1;try{swapDay=f}catch(e){}window.swapDay=f;return true}catch(e){return false}}
/* სხვა ობიექტი: დადასტურებისას ცვლას ობიექტიც მიყვება */
function hookApply(){try{if(typeof applySwap!=='function'||applySwap.__gsf)return typeof applySwap==='function';var o=applySwap;
 var f=async function(w){var r=await o.apply(this,arguments);try{var ua=(empOf(w.fromId)||{}).unitId,ub=(empOf(w.toId)||{}).unitId;if(ua&&ub&&ua!==ub&&!w.permanent){var list=(col.shifts||[]).filter(function(s){return s.swapId===w.id});
  for(var i=0;i<list.length;i++){var s=list[i],u=null;if(s.employeeId===w.toId&&s.date===w.dateA)u=ua;else if(s.employeeId===w.fromId&&s.date===(w.dateB||w.dateA))u=ub;if(u&&s.unitId!==u){var row=Object.assign({},s,{unitId:u});await dbSet('shifts',s.id,row)}}}}catch(e){}return r};
 f.__gsf=1;try{applySwap=f}catch(e){}window.applySwap=f;return true}catch(e){return false}}
/* მუდმივი გაცვლა: კოლეგა ბარათებით */
function permCards(){try{if(val('at')!=='permswap')return;var s=document.getElementById('pm1');if(!s||s.getAttribute('data-gsf'))return;s.setAttribute('data-gsf','1');s.style.display='none';
 var box=document.createElement('div');box.className='sw-mates gsf-pm';box.setAttribute('role','radiogroup');
 function draw(){box.innerHTML=[].slice.call(s.options).filter(function(o){return o.value}).map(function(o){var e=empOf(o.value);var c=kinds(o.value,14),p=[];if(c.sun)p.push('დილა '+c.sun);if(c.moon)p.push('საღამო '+c.moon);if(c.plus)p.push('დამატ. '+c.plus);p.push('დასვენება '+(c.off||0));
  return mateBtn(e||{},s.value===o.value,"gmPmPick('"+o.value+"')",'2 კვირაში: '+p.join(' · '))}).join('')||'<div class="alert warn">ამ ობიექტზე სხვა თანამშრომელი არ არის</div>'}
 window.gmPmPick=function(id){s.value=id;try{naSave(s)}catch(e){}try{appCheck()}catch(e){}draw()};
 draw();s.parentNode.insertBefore(box,s);var lb=s.parentNode.querySelector('label');if(lb)lb.textContent='ვისთან ცვლი (შენი ობიექტი)'}catch(e){}}
function install(){var a=hookSwap(),b=hookApply();return a&&b}
if(!install()){var n=0,iv=setInterval(function(){if(install()||++n>120)clearInterval(iv)},250)}
setInterval(permCards,400);
})();

;(function(){/* 2026-12-11: მოსვლა იწერება იმ ობიექტზე, სადაც დღევანდელი ცვლაა (გაცვლით სხვა ობიექტზე — იმ ობიექტზე; მანძილიც იქამდე ითვლება).
   თანამშრომლის პირადი „სხვა ლოკაცია“ მხოლოდ მის საკუთარ ობიექტზე მოქმედებს. */
if(window.__gmCiUnit)return;window.__gmCiUnit=1;
function shiftUnit(){try{if(!S.emp)return null;var p=checkInPlan(Date.now());var d=p&&p.day||todayISO();var sh=shiftAt(S.emp.id,d);return sh&&sh.unitId&&sh.unitId!==S.emp.unitId?sh.unitId:null}catch(e){return null}}
window.gmShiftUnit=shiftUnit;var mine=null;
function tick(){try{
 if(typeof window.gmEmpUnit==='function'&&!window.gmEmpUnit.__ciu){var oe=window.gmEmpUnit;var fe=function(u,e){try{if(u&&e&&e.unitId&&u.id&&u.id!==e.unitId)return u}catch(x){}return oe.apply(this,arguments)};fe.__ciu=1;window.gmEmpUnit=fe;try{gmEmpUnit=fe}catch(x){}}
 if(typeof S==='undefined'||!S.emp)return;
 if(S._ciActive)return; /* გამოძახება თავად ადგენს ობიექტს */
 var u=shiftUnit();
 if(u){if(!S._ciUnit||S._ciUnit===mine){S._ciUnit=u;mine=u}}
 else if(mine&&S._ciUnit===mine){S._ciUnit=null;mine=null}
}catch(e){}}
setInterval(tick,1500);setTimeout(tick,500);document.addEventListener('visibilitychange',tick);
})();

;(function(){/* 2026-12-11: სხვა ობიექტზე ცვლა (გაცვლით) ყველგან ჩანს: პირადი მთავარი, კალენდარი, გრაფიკი, თვის ცხრილი, + სტუმრების სია */
if(window.__gmAway)return;window.__gmAway=1;
function E(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function uN(id){try{return (byId('units',id)||{}).name||''}catch(e){return ''}}
function away(eid,d){try{var sh=shiftAt(eid,d);var e=empOf(eid);return sh&&sh.unitId&&e&&e.unitId&&sh.unitId!==e.unitId?sh.unitId:null}catch(x){return null}}
window.gmAwayUnit=away;
function scOf(eid,d){try{var sh=shiftAt(eid,d);return sh&&byId('schedules',sh.scheduleId)}catch(e){return null}}
function dl(d){try{return DOWS[dow(d)].slice(0,3)+' '+(+d.slice(8))+' '+MONTHS[+d.slice(5,7)-1].slice(0,3)}catch(e){return d}}
/* 1) კალენდარი: dayInfo */
function hookDI(){try{if(typeof dayInfo!=='function'||dayInfo.__ga)return typeof dayInfo==='function';var o=dayInfo;var f=function(eid,dd){var r=o.apply(this,arguments);try{var u=!r.lv&&away(eid,dd);if(u){r=Object.assign({},r,{lab:r.lab+' · 📍'+uN(u),cls:(r.cls||'')+' gm-away'})}}catch(x){}return r};f.__ga=1;try{dayInfo=f}catch(e){}window.dayInfo=f;return true}catch(e){return false}}
/* 2) მთავარზე ზოლი: დღეს / უახლოეს 7 დღეში სხვა ობიექტზე */
function banner(){try{var e=S.emp;if(!e)return '';var td=todayISO(),L=[];for(var i=0;i<8;i++){var d=addDays(td,i),u=away(e.id,d);if(u){var sc=scOf(e.id,d)||{};L.push('<div class="gm-ab-r"><b>'+(i===0?'დღეს':i===1?'ხვალ':E(dl(d)))+'</b><span>„'+E(uN(u))+'“</span><span class="num">'+E((sc.start||'')+(sc.end?'–'+sc.end:''))+'</span></div>')}}
 if(!L.length)return '';return '<div class="gm-ab card"><div class="gm-ab-h">📍 სხვა ობიექტზე მუშაობ</div>'+L.join('')+'<div class="gm-ab-n">მოსვლა იმ ობიექტზე დაფიქსირდება.</div></div>'}catch(x){return ''}}
function hookHome(){try{if(typeof homeView!=='function')return false;if(homeView.__ga)return true;var o=homeView;var f=function(){var h=o.apply(this,arguments);try{var b=banner();if(b&&typeof h==='string'&&h.indexOf('gm-ab')<0){h=b+h}}catch(x){}return h};f.__ga=1;try{homeView=f}catch(e){}window.homeView=f;return true}catch(e){return false}}
/* 3) DOM: კვირის ბარათები, გრაფიკი, თვის ცხრილი */
function mark(el,u,where){if(!el||el.getAttribute('data-ga')===u)return;el.setAttribute('data-ga',u);el.classList.add('gm-away');var s=document.createElement(where==='inline'?'span':'div');s.className='gm-au';s.textContent='📍 '+uN(u);s.title='ამ დღეს სხვა ობიექტზე: '+uN(u);el.appendChild(s)}
function unmark(el){if(el&&el.getAttribute('data-ga')){el.removeAttribute('data-ga');el.classList.remove('gm-away');var s=el.querySelector('.gm-au');if(s)s.remove()}}
function visCard(unit,from,to,cls){try{var L=(col.shifts||[]).filter(function(s){var e=s.unitId===unit&&empOf(s.employeeId);return e&&e.unitId!==unit&&s.date>=from&&s.date<=to}).sort(function(a,b){return a.date.localeCompare(b.date)});
 if(!L.length)return null;var d=document.createElement('section');d.className='card gm-vis '+(cls||'');d.innerHTML='<div class="gm-vis-h">📍 სხვა ობიექტიდან ჩვენთან</div>'+L.map(function(s){var e=empOf(s.employeeId),sc=byId('schedules',s.scheduleId)||{};return '<div class="gm-vis-r"><b>'+E(dl(s.date))+'</b><span>'+E(empName(e))+' <i>('+E(uN(e.unitId))+')</i></span><span class="num">'+E((sc.start||'')+(sc.end?'–'+sc.end:''))+'</span></div>'}).join('');d.setAttribute('data-key',unit+'|'+from+'|'+to+'|'+L.map(function(s){return s.id}).join(','));return d}catch(x){return null}}
function putVis(host,after,unit,from,to){var old=host.querySelector(':scope > .gm-vis');var n=visCard(unit,from,to);if(old&&n&&old.getAttribute('data-key')===n.getAttribute('data-key'))return;if(old)old.remove();if(!n)return;if(after&&after.parentNode)after.parentNode.insertBefore(n,after.nextSibling);else host.appendChild(n)}
function run(){try{if(typeof S==='undefined'||!S.emp||!window.col)return;var td=todayISO();
 /* პირადი „ჩემი კვირა“ */
 document.querySelectorAll('.wk-g').forEach(function(g){if(g.closest('.cal'))return;var ws=weekStart(td);g.querySelectorAll(':scope > .wk-d').forEach(function(c,i){var d=addDays(ws,i),u=away(S.emp.id,d);if(u&&!c.className.match(/wt-lv/))mark(c,u);else unmark(c)})});
 /* მწვანე მთავარი: დღეები */
 document.querySelectorAll('.g-day').forEach(function(b){var m=(b.getAttribute('onclick')||'').match(/S\.hd='(\d{4}-\d\d-\d\d)'/);if(!m)return;var u=away(S.emp.id,m[1]);if(u){if(!b.getAttribute('data-ga')){b.setAttribute('data-ga',u);b.classList.add('gm-away');b.title='სხვა ობიექტზე: '+uN(u)}}else if(b.getAttribute('data-ga')){b.removeAttribute('data-ga');b.classList.remove('gm-away')}});
 document.querySelectorAll('.g-sh').forEach(function(b){var t=(b.querySelector('.g-sht')||{}).textContent||'';var m=t.match(/(\d{1,2})\s+(\S+)\s*$/);if(!m)return;var mi=MONTHS.indexOf(m[2]);if(mi<0)return;var best=null;(col.shifts||[]).forEach(function(s){if(s.employeeId===S.emp.id&&+s.date.slice(8)===+m[1]&&+s.date.slice(5,7)===mi+1&&s.date>=addDays(td,-7)&&(!best||s.date<best))best=s.date});var u=best&&away(S.emp.id,best);var sp=b.querySelector('.g-shs');if(u&&sp)mark(sp,u,'inline');else unmark(sp)});
 /* გრაფიკი (თანამშრომლების ბარათები) */
 document.querySelectorAll('.sg').forEach(function(root){var inp=root.querySelector('.sg-range input[type=date]');if(!inp||!inp.value)return;var ws=inp.value;var su=root.querySelector('#su');var unit=(su&&su.value)||S.schedUnit||S.emp.unitId;
  var pool=activeEmps();root.querySelectorAll('.sg-card').forEach(function(card){var nm=((card.querySelector('.sg-hn strong')||{}).textContent||'').trim();var e=pool.filter(function(x){return x.unitId===unit&&empName(x)===nm})[0]||pool.filter(function(x){return empName(x)===nm})[0];if(!e)return;
   card.querySelectorAll('.sg-tl > .sg-r').forEach(function(r,i){var d=addDays(ws,i),u=away(e.id,d),t=r.querySelector('.sg-t');if(u&&t)mark(t,u,'inline');else unmark(t)})});
  var cards=root.querySelectorAll('.sg-card');putVis(cards.length?cards[cards.length-1].parentNode:root,cards.length?cards[cards.length-1]:null,unit,ws,addDays(ws,6))});
 /* თვის ცხრილი */
 document.querySelectorAll('.mg').forEach(function(root){root.querySelectorAll('td.mg-c select').forEach(function(s){var m=(s.getAttribute('onchange')||'').match(/setShift\('([^']+)','(\d{4}-\d\d-\d\d)'/);if(!m)return;var td2=s.closest('td'),u=away(m[1],m[2]);if(u){if(td2.getAttribute('data-ga')!==u){td2.setAttribute('data-ga',u);td2.classList.add('gm-away');td2.title='სხვა ობიექტზე: '+uN(u)}}else if(td2.getAttribute('data-ga')){td2.removeAttribute('data-ga');td2.classList.remove('gm-away');td2.title=''}});
  var mg=root.querySelector('#mgu');var unit=(mg&&mg.value)||S.schedUnit||S.emp.unitId;var m=S.mgMonth||td.slice(0,7);var wrap=root.querySelector('.mg-wrap');putVis(root,wrap,unit,m+'-01',m+'-31')});
}catch(e){}}
var css=document.createElement('style');css.id='gm-away-css';css.textContent=
'.gm-ab{border:1.5px solid #f0a020;background:#fff8ea;padding:12px 14px;margin:0 0 12px;border-radius:14px}.gm-ab-h{font-weight:700;margin-bottom:6px;color:#8a5200}'+
'.gm-ab-r{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;padding:3px 0}.gm-ab-r b{min-width:62px}.gm-ab-r span:last-child{margin-left:auto;color:#666}.gm-ab-n{font-size:12px;color:#7a6a50;margin-top:6px}'+
'.gm-away{box-shadow:inset 0 0 0 2px #f0a020 !important;border-radius:10px}.gm-au{font-size:11px;font-weight:700;color:#8a5200;line-height:1.2;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}'+
'span.gm-au{display:inline-block;margin-left:6px;background:#fff3d6;border-radius:6px;padding:1px 6px}.sg-t .gm-au{display:block;margin:3px 0 0;width:max-content}'+
'.g-day.gm-away i{background:#f0a020 !important}.mg-c.gm-away{background:#fff3d6}'+
'.gm-vis{border:1.5px dashed #f0a020;padding:12px 14px;margin-top:12px}.gm-vis-h{font-weight:700;margin-bottom:6px;color:#8a5200}.gm-vis-r{display:flex;gap:8px;flex-wrap:wrap;padding:4px 0;border-top:1px solid #f3e6c8}.gm-vis-r:first-of-type{border-top:0}.gm-vis-r b{min-width:70px}.gm-vis-r i{color:#888;font-style:normal}.gm-vis-r span:last-child{margin-left:auto;color:#666}'+
'[data-theme=dark] .gm-ab,[data-theme=dark] .mg-c.gm-away{background:#3a2c12}';
(document.head||document.documentElement).appendChild(css);
var t=0;function sched(){if(t)return;t=setTimeout(function(){t=0;run()},120)}
function boot(){var a=hookDI(),b=hookHome();return a&&b}
if(!boot()){var n=0,iv=setInterval(function(){if(boot()||++n>160)clearInterval(iv)},250)}
setInterval(function(){hookHome();run()},3000);
try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var x=ms[i].target;if(x&&x.closest&&x.closest('.gm-au,.gm-vis'))continue;sched();return}}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
})();

;(function(){/* 2026-12-11: გამოუცხადებლობა — სხვა ობიექტზე (გაცვლით) მისულ თანამშრომელზე იმ ობიექტის მენეჯერიც იღებს შეტყობინებას; ტექსტში ცვლის ობიექტი წერია */
if(window.__gmNoShowX)return;window.__gmNoShowX=1;
function install(){try{if(typeof noShowScan!=='function')return false;if(noShowScan.__nsx)return true;
 var f=async function(){if(globalThis.HROwner&&HROwner.historicalDay&&HROwner.historicalDay(todayISO(),col.attendance))return;if(!canManage()||S._nsScan)return;S._nsScan=true;try{
  var td=todayISO(),now=new Date(),nowM=now.getHours()*60+now.getMinutes(),admin=realRole()==='admin';
  var mine=new Set(activeEmps().filter(function(x){return x.managerId===S.emp.id}).map(function(x){return x.unitId}));
  var mgrsOf=function(u){var s=new Set();activeEmps().forEach(function(x){if(x.unitId===u&&x.managerId)s.add(x.managerId)});return s};
  var scope=activeEmps().filter(function(e){if(admin||e.managerId===S.emp.id)return true;var sh=shiftAt(e.id,td);return !!(sh&&sh.unitId&&sh.unitId!==e.unitId&&mine.has(sh.unitId))});
  for(var i=0;i<scope.length;i++){var e=scope[i];try{var sh=shiftAt(e.id,td);var sc=sh&&byId('schedules',sh.scheduleId);if(!sc||!sc.start)continue;
   var hm=sc.start.split(':').map(Number),startM=hm[0]*60+hm[1];if(nowM-startM<NOSHOW_MIN)continue;
   if(col.attendance.find(function(a){return a.employeeId===e.id&&a.date===td&&a.in}))continue;
   if(col.applications.find(function(a){return a.employeeId===e.id&&a.status==='approved'&&!APP_TYPES[a.type].hours&&a.from<=td&&a.to>=td}))continue;
   if(await shEvMark('noshow',e.id,td)){var mgr=admin?(col.users.find(function(u){return u.role==='admin'})||{}).employeeId:S.emp.id;var tos=new Set([e.managerId,mgr].filter(Boolean));
    var unit=sh.unitId||e.unitId;if(sh.unitId&&sh.unitId!==e.unitId)mgrsOf(sh.unitId).forEach(function(m){tos.add(m)});
    var txt='🚨 '+empName(e)+' არ გამოცხადდა — '+sc.start+' ცვლა, '+unitName(unit)+(unit!==e.unitId?' (სხვა ობიექტიდან, გაცვლით)':'')+' ('+Math.round(nowM-startM)+' წთ აცდენა)';
    for(var to of tos){try{await notifyM(to,txt,'bad',{subjId:e.id})}catch(x){}}
    try{await audit('shift.noshow',empName(e)+' — '+sc.name)}catch(x){}}
  }catch(x){}}
 }finally{S._nsScan=false}};
 f.__nsx=1;try{noShowScan=f}catch(e){}window.noShowScan=f;return true}catch(e){return false}}
if(!install()){var n=0,iv=setInterval(function(){if(install()||++n>160)clearInterval(iv)},250)}
})();

;(function(){/* 2026-12-11: თანამშრომლის რედაქტირების ფანჯარა — ეკრანის ავტომატური განახლებისას (სინქრონი) დამატებითი ველები
   („ცვლილების მიზეზი“, მოსვლის ლოკაცია და სხვ.) და უკვე ჩაწერილი ტექსტი აღარ ქრება: ფორმა იგივე რჩება. */
if(window.__gmKeepEmpForm)return;window.__gmKeepEmpForm=1;
var keep=null;
function install(){try{if(typeof empModal!=='function'||typeof render!=='function')return false;
 if(!empModal.__keep){var oM=empModal;var fm=function(id){var r=oM.apply(this,arguments);try{var f=document.querySelector('.modal .form');keep=f?{modal:S.modal,form:f}:null}catch(x){keep=null}return r};fm.__keep=1;try{empModal=fm}catch(e){}window.empModal=fm}
 if(!render.__keep){var oR=render;var fr=function(){var r=oR.apply(this,arguments);try{if(keep){if(!S.modal||S.modal!==keep.modal){keep=null}else if(!document.contains(keep.form)){var nf=document.querySelector('.modal .form');if(nf&&nf!==keep.form)nf.replaceWith(keep.form)}}}catch(x){}return r};fr.__keep=1;try{render=fr}catch(e){}window.render=fr}
 return true}catch(e){return false}}
/* სხვა ბლოკები empModal-ს/render-ს მოგვიანებით ახვევენ — ჩვენი გარსი გარეთ უნდა იყოს */
var n=0,iv=setInterval(function(){install();if(++n>40)clearInterval(iv)},500);install();
})();

;(function(){/* 2026-12-11: „ჩართე ლოკაცია“ ფანჯარა კომპიუტერზე აღარ ჩანს — მხოლოდ ტელეფონზე/პლანშეტზე */
if(window.__gmNoLocDesk)return;window.__gmNoLocDesk=1;
try{var ua=navigator.userAgent||'';var mob=/Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
 if(!mob){var s=document.createElement('style');s.id='gm-noloc-desk';s.textContent='.gm-locw{display:none!important}';(document.head||document.documentElement).appendChild(s)}}catch(e){}
})();

;(function(){/* 2026-12-11: ცვლის გაცვლა — თანმიმდევრობა: 1) დღეები (რომელს გადასცემ / სანაცვლოდ რომელ დღეს იმუშავებ) → 2) ობიექტი → 3) კოლეგა
   (ჩანს მხოლოდ ვისაც ეს დღეები შეეფერება) → შედეგი. ჩაწერა/გაგზავნა იგივეა (sw1/sw2/sw3, sendSwap). */
if(window.__gmSwapFlow2)return;window.__gmSwapFlow2=1;
function E(s){try{return esc(s)}catch(e){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}}
function un(u){try{return unitName(u)||'ობიექტი'}catch(e){return 'ობიექტი'}}
function sh(id,d){try{return swShift(id,d)}catch(e){return null}}
function inf(s){try{return swInfoSh(s)}catch(e){return {lab:'',tm:''}}}
function lg(d){try{return swLong(d)}catch(e){return d}}
var CAL=function(){return typeof GICONS!=='undefined'?GICONS.calendar:''},CHEV=function(){return typeof SW_CHEV!=='undefined'?SW_CHEV:''};
function step(n,t){return '<div class="gsf-step"><span class="gsf-n">'+n+'</span><span class="gsf-t">'+t+'</span></div>'}
function selBox(id,opts,cur,onch){return '<div class="sw-sel sw-sel2"><span class="sw-cal">'+CAL()+'</span><select id="'+id+'" class="sw-native" onchange="'+onch+'">'+opts.map(function(o){return '<option value="'+E(o[0])+'" '+(o[0]===cur?'selected':'')+'>'+E(o[1])+'</option>'}).join('')+'</select><span class="sw-chev">'+CHEV()+'</span></div>'}
function fits(e,d,back){var a=sh(e.id,d);if(back){return !a&&!!sh(e.id,back)}return true}
function note(e,d,back){var a=sh(e.id,d),p=[];if(a){var f=inf(a);p.push(lg(d).split(' — ')[0]+': თავადაც მუშაობს ('+f.lab+' '+f.tm+') — ცვლით ერთმანეთის ცვლებს')}else p.push(lg(d).split(' — ')[0]+': თავისუფალია');if(back){var b=sh(e.id,back);if(b){var g=inf(b);p.push(lg(back).split(' — ')[0]+': '+g.lab+' '+g.tm)}}return p.join(' · ')}
function mate(e,on,sub){return '<button type="button" class="sw-m '+(on?'on':'')+'" role="radio" aria-checked="'+on+'" onclick="S._sw.to=\''+e.id+'\';gmSwR()"><span class="sw-av">'+(typeof SW_USER!=='undefined'?SW_USER:'')+'</span><span class="sw-mt"><strong>'+E(empName(e))+'</strong><span class="sw-ms gsf-wk">'+E(sub)+'</span></span><span class="sw-rad" aria-hidden="true"></span></button>'}
function render(){var f=document.getElementById('app-fields');if(!f||!S._sw||!S.emp)return false;
 var me=S.emp,sw=S._sw,own=me.unitId,unit=sw.unit||own,td=todayISO();
 var myDates=[...new Set(col.shifts.filter(function(x){return x.employeeId===me.id&&x.date>=td}).map(function(x){return x.date}))].sort().slice(0,28);
 if(!myDates.length){f.innerHTML='<div class="alert warn">მომავალი ცვლები არ გაქვს — გასაცვლელი არაფერია.</div>';return true}
 if(!sw.d||myDates.indexOf(sw.d)<0){sw.d=myDates[0];sw.to=null}
 var h='';
 /* 1. დღეები */
 h+=step(1,'დღეები');
 h+='<div class="gsf-lab">ჩემი ცვლა, რომელსაც გადავცემ</div>';
 h+=selBox('sw1',myDates.map(function(d){var fi=inf(sh(me.id,d));return [d,lg(d)+' — '+fi.lab+' '+fi.tm]}),sw.d,"S._sw.d=this.value;S._sw.to=null;gmSwR()");
 var backs=[];for(var i=-14;i<=21;i++){var dd=addDays(sw.d,i);if(dd<td||dd===sw.d)continue;if(!sh(me.id,dd))backs.push([dd,lg(dd)])}
 if(sw.back&&!backs.some(function(b){return b[0]===sw.back}))sw.back='';
 h+='<div class="gsf-lab">სანაცვლოდ მე ვიმუშავებ</div>';
 h+=selBox('sw3',[['','— არცერთ დღეს (მხოლოდ ამ დღეს ვისვენებ)']].concat(backs),sw.back||'',"S._sw.back=this.value;S._sw.to=null;gmSwR()");
 h+='<div class="gsf-hint">ჩანს დღეები, როცა შენ ცვლა არ გაქვს</div>';
 /* 2. ობიექტი */
 h+=step(2,'ობიექტი');
 h+='<div class="gsf-obj"><b>'+E(un(unit))+'</b>'+(unit===own?' <span style="color:#6b6585">(ჩემი)</span>':' <span style="color:#b45309">(სხვა ობიექტი)</span>')+'</div>';
 if(unit!==own){h+='<button type="button" class="gsf-lk" onclick="S._sw.unit=null;S._sw.to=null;S._sw.pick=false;gmSwR()">← ჩემს ობიექტზე დაბრუნება</button>'}
 else if(!sw.pick){h+='<button type="button" class="gsf-lk" onclick="S._sw.pick=true;gmSwR()">სხვა ობიექტის თანამშრომელთან ↓</button>'}
 else if(sw.pend){h+='<div class="gsf-conf">ნამდვილად <b>სხვა ობიექტის</b> — „'+E(un(sw.pend))+'“ — თანამშრომელთან ცვლი?<div class="gsf-b"><button type="button" class="gsf-y" onclick="S._sw.unit=S._sw.pend;S._sw.pend=null;S._sw.pick=false;S._sw.to=null;gmSwR()">კი, ვცვლი</button><button type="button" onclick="S._sw.pend=null;S._sw.pick=false;gmSwR()">არა</button></div></div>'}
 else{var us=(col.units||[]).filter(function(u){return u.type!=='org'&&u.id!==own}).sort(function(a,b){return un(a.id).localeCompare(un(b.id),'ka')});
  h+='<div class="gsf-other"><div style="margin-bottom:6px">აირჩიე ობიექტი:</div><select class="sx-in" onchange="if(this.value){S._sw.pend=this.value;gmSwR()}"><option value="">— ობიექტი —</option>'+us.map(function(u){return '<option value="'+E(u.id)+'">'+E(un(u.id))+'</option>'}).join('')+'</select><button type="button" class="gsf-lk" onclick="S._sw.pick=false;gmSwR()">გაუქმება</button></div>'}
 /* 3. კოლეგა */
 h+=step(3,'ვისთან ვცვლი');
 var all=activeEmps().filter(function(e){return e.unitId===unit&&e.id!==me.id});
 var ok=all.filter(function(e){return fits(e,sw.d,sw.back)}).sort(function(a,b){return empName(a).localeCompare(empName(b),'ka')});
 if(sw.to&&!ok.some(function(m){return m.id===sw.to}))sw.to=null;
 if(!ok.length)h+='<div class="alert warn">'+(all.length?'ამ დღეებზე შესაფერისი თანამშრომელი ვერ მოიძებნა — შეცვალე დღე ან ობიექტი.':'ამ ობიექტზე სხვა თანამშრომელი არ არის')+'</div>';
 else h+='<div class="sw-mates" role="radiogroup" aria-label="ვისთან ვცვლი">'+ok.map(function(e){return mate(e,e.id===sw.to,note(e,sw.d,sw.back))}).join('')+'</div>'+(sw.back?'<div class="gsf-hint">ჩანან მხოლოდ ისინი, ვინც '+E(lg(sw.d).split(' — ')[0])+'-ში თავისუფალია და '+E(lg(sw.back).split(' — ')[0])+'-ში ცვლა აქვს</div>':'');
 h+='<input type="hidden" id="sw2" value="'+E(sw.to||'')+'"><input type="hidden" id="sw4">';
 h+='<div id="sw-back"></div><div id="sw-prev"></div>';
 f.innerHTML=h;
 try{if(sw.to)swapCheck()}catch(e){}
 return true}
window.gmSwR=function(){try{render()}catch(e){}};
try{var st=document.createElement('style');st.textContent='.gsf-lab{font-size:13px;color:#4b4668;font-weight:600;margin:10px 0 4px}';(document.head||document.documentElement).appendChild(st)}catch(e){}
function hook(){try{if(typeof swapDay!=='function')return false;if(swapDay.__gsf2)return true;var o=swapDay;
 var f=function(){try{if(val('at')==='swap'&&document.getElementById('app-fields')&&S._sw){if(render())return}}catch(e){}return o.apply(this,arguments)};f.__gsf2=1;f.__gsf=1;try{swapDay=f}catch(e){}window.swapDay=f;return true}catch(e){return false}}
var n=0,iv=setInterval(function(){hook();if(++n>60)clearInterval(iv)},300);hook();
})();

;(function(){/* 2026-12-11: ცვლის გაცვლა — დღეების არჩევა კალენდრით (ორივე ველი): კალენდარში ჩანს ჩემი ცვლები (დილა/საღამო/დამატებითი);
   „გადავცემ“ — ირჩევა მხოლოდ დღე, როცა ცვლა მაქვს; „სანაცვლოდ ვიმუშავებ“ — მხოლოდ დღე, როცა ცვლა არ მაქვს.
   თუ სანაცვლო დღე არ არის და კოლეგა იმ დღეს თავისუფალია — ცვლის ანაზღაურება ავტომატურად კოლეგას ერიცხება
   (არსებული „ფულით“ მექანიზმი: S._sw.pay/amt → sendSwap → უწყისში +კოლეგას / −მე). ჩაწერა/გაგზავნა იგივეა. */
if(window.__gmSwapCal)return;window.__gmSwapCal=1;
function E(s){try{return esc(s)}catch(e){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}}
function un(u){try{return unitName(u)||'ობიექტი'}catch(e){return 'ობიექტი'}}
function sh(id,d){try{return swShift(id,d)}catch(e){return null}}
function inf(s){try{return swInfoSh(s)}catch(e){return {lab:'',tm:'',key:'off'}}}
function lg(d){try{return swLong(d)}catch(e){return d}}
function day(d){return lg(d).split(' — ')[0]}
var CAL=function(){return typeof GICONS!=='undefined'?GICONS.calendar:''},CHEV=function(){return typeof SW_CHEV!=='undefined'?SW_CHEV:''};
var MN=['იანვარი','თებერვალი','მარტი','აპრილი','მაისი','ივნისი','ივლისი','აგვისტო','სექტემბერი','ოქტომბერი','ნოემბერი','დეკემბერი'];
function p2(n){return (n<10?'0':'')+n}
function mAdd(m,n){var y=+m.slice(0,4),mo=+m.slice(5,7)-1+n;y+=Math.floor(mo/12);mo=((mo%12)+12)%12;return y+'-'+p2(mo+1)}
function suggest(d){try{return +swSuggest(d)||0}catch(e){return 0}}
function step(n,t){return '<div class="gsf-step"><span class="gsf-n">'+n+'</span><span class="gsf-t">'+t+'</span></div>'}
/* ველი-ღილაკი, რომელიც კალენდარს შლის */
function box(which,main,sub,open){return '<button type="button" class="gsc-box'+(open?' on':'')+'" aria-expanded="'+(open?'true':'false')+'" onclick="gmSwCal(\''+which+'\')"><span class="sw-cal">'+CAL()+'</span><span class="gsc-bt"><b>'+E(main)+'</b>'+(sub?'<small>'+E(sub)+'</small>':'')+'</span><span class="sw-chev gsc-ch">'+CHEV()+'</span></button>'}
/* თვის ბადე. can(d) → ირჩევა თუ არა; cur → მონიშნული დღე */
function grid(which,m,cur,can,minM,maxM){var me=S.emp,td=todayISO(),y=+m.slice(0,4),mo=+m.slice(5,7),dim=new Date(y,mo,0).getDate(),first=(new Date(y,mo-1,1).getDay()+6)%7;
 var h='<div class="gsc"><div class="gsc-hd"><button type="button" class="gsc-nv" '+(m<=minM?'disabled':'')+' onclick="gmSwMon(\''+which+'\',-1)" aria-label="წინა თვე">‹</button><b>'+MN[mo-1]+' '+y+'</b><button type="button" class="gsc-nv" '+(m>=maxM?'disabled':'')+' onclick="gmSwMon(\''+which+'\',1)" aria-label="შემდეგი თვე">›</button></div><div class="gsc-g">';
 ['ორშ','სამ','ოთხ','ხუთ','პარ','შაბ','კვი'].forEach(function(x){h+='<div class="gsc-w">'+x+'</div>'});
 for(var i=0;i<first;i++)h+='<div></div>';
 for(var n=1;n<=dim;n++){var d=m+'-'+p2(n),s=sh(me.id,d),f=s?inf(s):null,ok=can(d),cls='gsc-d'+(f?' k-'+(f.key||'x'):'')+(ok?'':' no')+(d===cur?' sel':'')+(d===td?' td':'');
  var lab=f?(f.lab==='დამატებითი'?'დამატ.':f.lab):'';
  h+='<button type="button" class="'+cls+'" '+(ok?'onclick="gmSwPick(\''+which+'\',\''+d+'\')"':'disabled')+' aria-label="'+E(day(d)+(f?' — '+f.lab+' '+f.tm:''))+'"><span class="gsc-dn">'+n+'</span><span class="gsc-dl">'+E(lab)+'</span></button>'}
 h+='</div><div class="gsc-lg"><span><i class="k-sun"></i>დილა</span><span><i class="k-moon"></i>საღამო</span><span><i class="k-plus"></i>დამატებითი</span></div></div>';return h}
function fits(e,d,back){var a=sh(e.id,d);if(back){return !a&&!!sh(e.id,back)}return true}
function note(e,d,back){var a=sh(e.id,d),p=[];if(a){var f=inf(a);p.push(day(d)+': თავადაც მუშაობს ('+f.lab+' '+f.tm+') — ცვლით ერთმანეთის ცვლებს')}else p.push(day(d)+': თავისუფალია');if(back){var b=sh(e.id,back);if(b){var g=inf(b);p.push(day(back)+': '+g.lab+' '+g.tm)}}return p.join(' · ')}
function mate(e,on,sub){return '<button type="button" class="sw-m '+(on?'on':'')+'" role="radio" aria-checked="'+on+'" onclick="S._sw.to=\''+e.id+'\';gmSwR()"><span class="sw-av">'+(typeof SW_USER!=='undefined'?SW_USER:'')+'</span><span class="sw-mt"><strong>'+E(empName(e))+'</strong><span class="sw-ms gsf-wk">'+E(sub)+'</span></span><span class="sw-rad" aria-hidden="true"></span></button>'}
function render(){var f=document.getElementById('app-fields');if(!f||!S._sw||!S.emp)return false;
 var me=S.emp,sw=S._sw,own=me.unitId,unit=sw.unit||own,td=todayISO(),tm=td.slice(0,7);
 var myDates=[...new Set(col.shifts.filter(function(x){return x.employeeId===me.id&&x.date>=td}).map(function(x){return x.date}))].sort();
 if(!myDates.length){f.innerHTML='<div class="alert warn">მომავალი ცვლები არ გაქვს — გასაცვლელი არაფერია.</div>';return true}
 if(!sw.d||myDates.indexOf(sw.d)<0){sw.d=myDates[0];sw.to=null}
 var lastM=myDates[myDates.length-1].slice(0,7);
 var h='';
 /* 1. დღეები */
 h+=step(1,'დღეები');
 h+='<div class="gsf-lab">ჩემი ცვლა, რომელსაც გადავცემ</div>';
 var fi=inf(sh(me.id,sw.d));
 h+=box('a',day(sw.d),fi.lab+' '+fi.tm,sw.cal==='a');
 if(sw.cal==='a'){var ma=sw.ma||sw.d.slice(0,7);if(ma<tm)ma=tm;sw.ma=ma;
  h+=grid('a',ma,sw.d,function(d){return d>=td&&myDates.indexOf(d)>=0},tm,lastM>mAdd(tm,2)?lastM:mAdd(tm,2));
  h+='<div class="gsf-hint">ირჩევა დღე, როცა ცვლა გიწერია. სხვა დღეები მხოლოდ ჩანს.</div>'}
 var lo=addDays(sw.d,-14),hi=addDays(sw.d,21);if(lo<td)lo=td;
 function canB(d){return d>=lo&&d<=hi&&d!==sw.d&&!sh(me.id,d)}
 if(sw.back&&!canB(sw.back))sw.back='';
 h+='<div class="gsf-lab">სანაცვლოდ მე ვიმუშავებ</div>';
 h+=box('b',sw.back?day(sw.back):'— არცერთ დღეს',sw.back?'':'მხოლოდ ამ დღეს ვისვენებ',sw.cal==='b');
 if(sw.cal==='b'){var mb=sw.mb||(sw.back||sw.d).slice(0,7),m0=lo.slice(0,7),m1=hi.slice(0,7);if(mb<m0)mb=m0;if(mb>m1)mb=m1;sw.mb=mb;
  h+=grid('b',mb,sw.back||'',canB,m0,m1);
  h+='<button type="button" class="gsc-none'+(sw.back?'':' on')+'" onclick="gmSwPick(\'b\',\'\')">— არცერთ დღეს (მხოლოდ ამ დღეს ვისვენებ)</button>';
  h+='<div class="gsf-hint">ირჩევა დღე, როცა შენ ცვლა არ გაქვს ('+E(day(lo))+' – '+E(day(hi))+').</div>'}
 else h+='<div class="gsf-hint">თუ სანაცვლოდ არცერთ დღეს არ იმუშავებ, ამ ცვლის ანაზღაურება კოლეგას დაერიცხება.</div>';
 /* 2. ობიექტი */
 h+=step(2,'ობიექტი');
 h+='<div class="gsf-obj"><b>'+E(un(unit))+'</b>'+(unit===own?' <span style="color:#6b6585">(ჩემი)</span>':' <span style="color:#b45309">(სხვა ობიექტი)</span>')+'</div>';
 if(unit!==own){h+='<button type="button" class="gsf-lk" onclick="S._sw.unit=null;S._sw.to=null;S._sw.pick=false;gmSwR()">← ჩემს ობიექტზე დაბრუნება</button>'}
 else if(!sw.pick){h+='<button type="button" class="gsf-lk" onclick="S._sw.pick=true;gmSwR()">სხვა ობიექტის თანამშრომელთან ↓</button>'}
 else if(sw.pend){h+='<div class="gsf-conf">ნამდვილად <b>სხვა ობიექტის</b> — „'+E(un(sw.pend))+'“ — თანამშრომელთან ცვლი?<div class="gsf-b"><button type="button" class="gsf-y" onclick="S._sw.unit=S._sw.pend;S._sw.pend=null;S._sw.pick=false;S._sw.to=null;gmSwR()">კი, ვცვლი</button><button type="button" onclick="S._sw.pend=null;S._sw.pick=false;gmSwR()">არა</button></div></div>'}
 else{var us=(col.units||[]).filter(function(u){return u.type!=='org'&&u.id!==own}).sort(function(a,b){return un(a.id).localeCompare(un(b.id),'ka')});
  h+='<div class="gsf-other"><div style="margin-bottom:6px">აირჩიე ობიექტი:</div><select class="sx-in" onchange="if(this.value){S._sw.pend=this.value;gmSwR()}"><option value="">— ობიექტი —</option>'+us.map(function(u){return '<option value="'+E(u.id)+'">'+E(un(u.id))+'</option>'}).join('')+'</select><button type="button" class="gsf-lk" onclick="S._sw.pick=false;gmSwR()">გაუქმება</button></div>'}
 /* 3. კოლეგა */
 h+=step(3,'ვისთან ვცვლი');
 var all=activeEmps().filter(function(e){return e.unitId===unit&&e.id!==me.id});
 var ok=all.filter(function(e){return fits(e,sw.d,sw.back)}).sort(function(a,b){return empName(a).localeCompare(empName(b),'ka')});
 if(sw.to&&!ok.some(function(m){return m.id===sw.to}))sw.to=null;
 if(!ok.length)h+='<div class="alert warn">'+(all.length?'ამ დღეებზე შესაფერისი თანამშრომელი ვერ მოიძებნა — შეცვალე დღე ან ობიექტი.':'ამ ობიექტზე სხვა თანამშრომელი არ არის')+'</div>';
 else h+='<div class="sw-mates" role="radiogroup" aria-label="ვისთან ვცვლი">'+ok.map(function(e){return mate(e,e.id===sw.to,note(e,sw.d,sw.back))}).join('')+'</div>'+(sw.back?'<div class="gsf-hint">ჩანან მხოლოდ ისინი, ვინც '+E(day(sw.d))+'-ში თავისუფალია და '+E(day(sw.back))+'-ში ცვლა აქვს</div>':'');
 /* ანაზღაურება: სანაცვლო დღე არ არის და კოლეგა იმ დღეს თავისუფალია → ცვლის ფული კოლეგას */
 var pay=!!(sw.to&&!sw.back&&!sh(sw.to,sw.d)),sug=pay?suggest(sw.d):0;
 if(pay){if(sug>0)sw.amt=sug;else if(sw.payD!==sw.d||sw.amt==null)sw.amt='';sw.payD=sw.d;sw.pay=true;
  var mn=E(empName(empOf(sw.to)));
  if(sug>0)h+='<div class="gsc-pay">💵 შენ ამ დღეს ისვენებ, '+mn+' მუშაობს შენს ცვლაში. ამ ცვლის ანაზღაურება — <b>'+sug+' ₾</b> — ხელფასში დაერიცხება '+mn+'-ს და შენ დაგაკლდება.</div>';
  else h+='<div class="gsc-pay">💵 შენ ამ დღეს ისვენებ, '+mn+' მუშაობს შენს ცვლაში. ცვლის თანხა ავტომატურად ვერ დაითვალა — მიუთითე:<div class="na-in swp-in" style="margin-top:6px"><span class="na-ii">₾</span><input id="swamt" type="number" min="1" step="1" inputmode="decimal" value="'+E(sw.amt)+'" oninput="S._sw.amt=this.value;try{swapCheck()}catch(e){}"></div></div>'}
 else{sw.pay=false;sw.payD=null}
 h+='<input type="hidden" id="sw1" value="'+E(sw.d)+'"><input type="hidden" id="sw3" value="'+E(sw.back||'')+'"><input type="hidden" id="sw2" value="'+E(sw.to||'')+'"><input type="hidden" id="sw4">';
 h+='<div id="sw-back"></div><div id="sw-prev"></div>';
 f.innerHTML=h;
 try{if(sw.to)swapCheck()}catch(e){}
 return true}
window.gmSwR=function(){try{render()}catch(e){}};
window.gmSwCal=function(w){try{var s=S._sw;if(!s)return;s.cal=s.cal===w?null:w;if(w==='a')s.ma=null;else s.mb=null;render()}catch(e){}};
window.gmSwMon=function(w,n){try{var s=S._sw;if(!s)return;if(w==='a')s.ma=mAdd(s.ma,n);else s.mb=mAdd(s.mb,n);render()}catch(e){}};
window.gmSwPick=function(w,d){try{var s=S._sw;if(!s)return;if(w==='a'){if(s.d!==d){s.d=d;s.to=null}}else{if((s.back||'')!==d){s.back=d;s.to=null}}s.cal=null;render()}catch(e){}};
try{var st=document.createElement('style');st.textContent=
 '.gsc-box{display:flex;align-items:center;gap:10px;width:100%;min-height:56px;padding:8px 12px;border:1.5px solid #ddd6f0;border-radius:14px;background:#fff;font:inherit;color:#1d1640;text-align:left;cursor:pointer}.gsc-box.on{border-color:#2f6b3f}'+
 '.gsc-bt{flex:1;min-width:0;display:flex;flex-direction:column}.gsc-bt b{font-size:15px;font-weight:700}.gsc-bt small{font-size:12.5px;color:#6b6585;margin-top:1px}.gsc-box .sw-cal,.gsc-box .sw-chev{position:static;flex:none;display:flex}.gsc-box.on .gsc-ch{transform:rotate(180deg)}'+
 '.gsc{border:1px solid #e4def5;border-radius:14px;background:#fff;padding:8px;margin-top:6px}.gsc-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}.gsc-hd b{font-size:14.5px}'+
 '.gsc-nv{width:38px;height:34px;border:1px solid #ddd6f0;border-radius:10px;background:#fff;font:inherit;font-size:18px;line-height:1;color:#3b3360;cursor:pointer}.gsc-nv:disabled{opacity:.35;cursor:default}'+
 '.gsc-g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}.gsc-w{text-align:center;font-size:11px;color:#8a85a3;padding:2px 0}'+
 '.gsc-d{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:44px;padding:2px 0;border:1.5px solid transparent;border-radius:10px;background:#f6f5fa;font:inherit;color:#1d1640;cursor:pointer;overflow:hidden}'+
 '.gsc-dn{font-size:14px;font-weight:700;line-height:1.1}.gsc-dl{font-size:9.5px;line-height:1.15;min-height:11px;white-space:nowrap}'+
 '.gsc-d.k-sun{background:#fff1c9}.gsc-d.k-moon{background:#e3e0ff}.gsc-d.k-plus{background:#d8f3e8}.gsc-d.k-x{background:#ececf3}'+
 '.gsc-d.no{cursor:default}.gsc-d.no .gsc-dn,.gsc-d.no .gsc-dl{opacity:.45}.gsc-d:not(.no){border-color:#b9b0dc}.gsc-d.td .gsc-dn{text-decoration:underline}.gsc-d.sel{border-color:#2f6b3f;box-shadow:0 0 0 2px #2f6b3f inset}'+
 '.gsc-lg{display:flex;gap:12px;flex-wrap:wrap;font-size:11.5px;color:#6b6585;margin-top:8px}.gsc-lg span{display:flex;align-items:center;gap:4px}.gsc-lg i{width:12px;height:12px;border-radius:4px;display:inline-block}.gsc-lg .k-sun{background:#fff1c9}.gsc-lg .k-moon{background:#e3e0ff}.gsc-lg .k-plus{background:#d8f3e8}'+
 '.gsc-none{width:100%;min-height:42px;margin-top:6px;border:1.5px solid #ddd6f0;border-radius:12px;background:#fff;font:inherit;font-size:13.5px;color:#3b3360;cursor:pointer}.gsc-none.on{border-color:#2f6b3f;font-weight:700}'+
 '.gsc-pay{border:1px solid #cfe7d6;background:#f1faf4;border-radius:12px;padding:10px;font-size:13.5px;line-height:1.45;margin-top:10px}';
 (document.head||document.documentElement).appendChild(st)}catch(e){}
function hook(){try{if(typeof swapDay!=='function')return false;if(swapDay.__gsf3)return true;var o=swapDay;
 var f=function(){try{if(val('at')==='swap'&&document.getElementById('app-fields')&&S._sw){if(render())return}}catch(e){}return o.apply(this,arguments)};f.__gsf3=1;f.__gsf2=1;f.__gsf=1;try{swapDay=f}catch(e){}window.swapDay=f;return true}catch(e){return false}}
var n=0,iv=setInterval(function(){hook();if(++n>80)clearInterval(iv)},300);hook();
})();

;(function(){/* 2026-12-11: ცვლის გაცვლის კალენდარი — ეკრანი აღარ „ხტება“ ქვემოთ: ფორმის გადახატვისას გადახვევის ადგილი ინახება;
   კალენდრის გახსნისას/თვის შეცვლისას ეკრანი ამ ველზე ჩადის, დღის არჩევის შემდეგ — არჩეულ ველზე რჩება. */
if(window.__gmSwapCalScroll)return;window.__gmSwapCalScroll=1;
function scr(el){for(var p=el&&el.parentElement;p;p=p.parentElement){try{var o=getComputedStyle(p).overflowY;if((o==='auto'||o==='scroll')&&p.scrollHeight>p.clientHeight+2)return p}catch(e){}}return document.scrollingElement||document.documentElement}
function to(sc,el){if(!sc||!el)return;try{var d=el.getBoundingClientRect().top-(sc===document.scrollingElement||sc===document.documentElement?0:sc.getBoundingClientRect().top)-64;sc.scrollTop+=d}catch(e){}}
function wrap(name,after){var o=window[name];if(typeof o!=='function'||o.__sc)return;
 var f=function(a){var sc=scr(document.getElementById('app-fields')),t=sc?sc.scrollTop:0,r=o.apply(this,arguments);
  var fix=function(){try{if(sc)sc.scrollTop=t;var el=after?after(a):null;if(el)to(sc,el)}catch(e){}};
  fix();try{requestAnimationFrame(fix)}catch(e){}return r};f.__sc=1;window[name]=f}
function boxOf(w){var b=document.querySelectorAll('#app-fields .gsc-box');return b[w==='a'?0:1]||null}
function go(){wrap('gmSwR',null);
 wrap('gmSwCal',function(w){return (typeof S!=='undefined'&&S._sw&&S._sw.cal)?boxOf(S._sw.cal):null});
 wrap('gmSwMon',function(w){return boxOf(w)});
 wrap('gmSwPick',function(w){return boxOf(w)})}
go();
})();

;(function(){/* 2026-12-11: ცვლის გაცვლის ფორმის გახსნა — ეკრანი ჩადის ფორმის დასაწყისზე („დღეები“/კალენდარი).
   მიზეზი: ტიპის არჩევის შემდეგ ძველი კოდი ეკრანს კომენტარის ველზე (#ar) აგდებდა, რომელიც ამ ფორმაში სულ ბოლოშია. */
if(window.__gmSwapOpenScroll)return;window.__gmSwapOpenScroll=1;
function top(){try{if(val('at')!=='swap')return;var el=document.getElementById('na-dh')||document.querySelector('#app-fields .gsf-step');if(el)el.scrollIntoView({block:'start'})}catch(e){}}
var done=0;
function wrap(){if(done||typeof window.naPick!=='function')return;done=1;var o=window.naPick;
 var w=function(k){var r=o.apply(this,arguments);if(k==='swap'){setTimeout(top,330);setTimeout(top,640)}return r};
 if(o.__gm)w.__gm=1;try{naPick=w}catch(e){}window.naPick=w}
var n=0,iv=setInterval(function(){wrap();if(done||++n>80)clearInterval(iv)},300);wrap();
})();

;(function(){/* 2026-12-11: „სალარო“ — არასწორი სმენების რაოდენობა წითლად მთავარი გვერდის ფილაზე და გვერდითა მენიუში (როგორც „პრობლემები“).
   რიცხვი იგივეა, რასაც მენეჯერის პანელი გახსნისას აჩვენებს: დღევანდელი დღე + დაუსრულებელი საქმეები, სტატუსი „არასწორი“
   (დასრულებული, გაუსწორებელი, უზუსტობით). მხოლოდ მენეჯერის როლს; 2 წუთში ერთხელ; შეცდომისას არაფერი ჩანს.
   მოთხოვნა Referer-ის გარეშე მიდის — სალაროს API მხოლოდ სალაროს გვერდებიდან ან უმისამართოდ მოსულ მოთხოვნას იღებს (სესია და როლი მაინც მოწმდება). */
if(window.__gmCashCnt)return;window.__gmCashCnt=1;
var N=0,at=0,busy=false,off=false;
try{var c=JSON.parse(sessionStorage.getItem('gm_cashbad')||'null');if(c&&typeof c.n==='number')N=c.n}catch(e){}
window.__gmCashN=N;
function today(){return new Date(Date.now()+14400000).toISOString().slice(0,10)}
function wip(s){var a=s.analysis||{};return !s.closedAt||(Number(a.withdrawn)>0&&!s.depositCompletedAt)}
function bad(s){var a=s&&s.analysis;if(!a||wip(s)||a.clarified)return false;return a.hasIssue!=null?!!a.hasIssue:a.status==='investigating'}
function done(n){N=n;window.__gmCashN=n;try{sessionStorage.setItem('gm_cashbad',JSON.stringify({n:n}))}catch(e){}menu();try{if(typeof window.__gmCnt==='function')window.__gmCnt()}catch(e){}}
function load(){if(off||busy||Date.now()-at<120000)return;try{if(document.hidden)return}catch(e){}busy=true;at=Date.now();var t=today();
 fetch('/cash-api/api/control/dashboard?month='+t.slice(0,7)+'&from='+t+'&to='+t+'&includeOngoing=1&scopeEmployee=&scopeBranch=',{credentials:'same-origin',cache:'no-store',referrerPolicy:'no-referrer',headers:{Accept:'application/json'}})
 .then(function(r){if(r.status===401||r.status===403){off=true;return null}return r.ok?r.json():null})
 .then(function(d){busy=false;if(!d)return;if(!d.manager||d.viewer){off=true;done(0);return}done((d.shifts||[]).filter(bad).length)})
 .catch(function(){busy=false})}
window.__gmCashLoad=load;
function isCash(a){try{return new URL(a.getAttribute('href'),location.origin).pathname.replace(/\/+$/,'')==='/cash'}catch(e){return false}}
function mark(dd){if(!dd)return;[].forEach.call(dd.querySelectorAll('a.gn-i[href]'),function(a){if(!isCash(a))return;var c=a.querySelector('.gm-cash-n');
 if(!N){if(c)c.remove();return}
 if(!c){c=dd.createElement('span');c.className='gm-cash-n';c.title='არასწორი სმენები';c.style.cssText='margin-left:auto;min-width:22px;height:22px;padding:0 7px;border-radius:999px;background:#ef4444;color:#fff;font-size:12px;font-weight:800;display:inline-grid;place-items:center;line-height:1';var p=a.querySelector('.gn-p');a.insertBefore(c,p||null)}
 var t=N>99?'99+':String(N);if(c.textContent!==t)c.textContent=t})}
function menu(){try{mark(document);[].forEach.call(document.querySelectorAll('iframe'),function(f){var src=f.getAttribute('src')||'';if(src.indexOf('/hr-menu')!==0)return;
 if(!f.__gmCashHook){f.__gmCashHook=1;f.addEventListener('load',function(){setTimeout(menu,50)})}try{mark(f.contentDocument)}catch(e){}})}catch(e){}}
setInterval(function(){load();menu()},3000);setTimeout(function(){load();menu()},1200);
try{document.addEventListener('visibilitychange',function(){if(!document.hidden)load()})}catch(e){}
})();
;(function(){/* 2026-12-14: ფილიალის შიდა ჩატი გადავიდა ცალკე გვერდზე (/chat, gm-chat.js).
   HR-ში „შიდა ჩატის“ ნებისმიერი გახსნა (სია, შეტყობინება, მთავარი გვერდი) ახალ გვერდზე გადადის.
   წაუკითხავები, ხმა და ქვედა მარჯვენა ღილაკი „💬 ჩატი · N“ — gm-chat-pill.js (2026-12-13). */
try{
  var hooked=false;
  function hook(){if(hooked||typeof render!=='function'||typeof S!=='object'||!S)return;hooked=true;
    var _r=render;render=function(){try{if(S&&S._chIntra){S._chIntra=false;location.assign('/chat');return}}catch(e){}return _r.apply(this,arguments)};
    try{if(S._chIntra){S._chIntra=false;location.assign('/chat')}}catch(e){}}
  var hw=setInterval(function(){hook();if(hooked)clearInterval(hw)},150);
  // 2026-12-13: ღილაკი „💬 ჩატი · N“ და ხმა („ტუნ ტუნ ტუნ“ + ვიბრაცია) — საერთო სკრიპტი gm-chat-pill.js
  // (იგივე მუშაობს ადმინ-პანელის გვერდებზე; სერვერს მხოლოდ ცვლილებისას ეკითხება — /chat-pulse.txt).
  if(!window.__gmChatPill&&!document.getElementById('gm-chat-pill-js')){
    var sc=document.createElement('script');sc.id='gm-chat-pill-js';sc.src='/gm-chat-pill.js?v=20261215a';sc.defer=true;
    (document.head||document.documentElement).appendChild(sc)}
}catch(e){}})();

/* ===== 2026-12-14: ზეგანაკვეთური — გასაგები ბარათი მენეჯერთან, „დროის შეცვლა“, და „დამატებითი სამუშაო“ დროის მითითებით ===== */
(function(){
var tries=0,iv=setInterval(function(){tries++;if(tries>200){clearInterval(iv);return}
 if(typeof rqCard!=='function'||typeof extraStart!=='function'||typeof otCreate!=='function'||typeof saveEditApp!=='function')return;clearInterval(iv);
 var WHY=['მარაგის მიღება','ინვენტარიზაცია','კოლეგის ჩანაცვლება','რიგი იყო','სხვა'];
 function fH(h){var m=Math.round((+h||0)*60);if(m<60)return m+' წთ';var r=m%60;return Math.floor(m/60)+' სთ'+(r?' '+r+' წთ':'')}
 function fM(m){m=Math.max(0,Math.round(m));if(m<60)return m+' წთ';var r=m%60;return Math.floor(m/60)+' სთ'+(r?' '+r+' წთ':'')}
 window.gmOtFmt=fH;
 function otAtt(a){return col.attendance.find(function(x){return x.otAppId===a.id||x.otExtraId===a.id})||(a.attId?byId('attendance',a.attId):null)}
 function otWhy(a){return (a.reason||'').replace(/^დამატებითი სამუშაო — /,'').replace(/ · დაწყება.*$/,'').replace(/ · \d\d:\d\d–.*$/,'').trim()}
 function otRows(a){var rows=[],at=otAtt(a),sc=null;try{sc=todayShift(a.employeeId,a.from)}catch(_){}
  if(at&&at.in){var br=0;try{br=brMin(at)||0}catch(_){}
   if(isExtra(at)){rows.push(['ცვლა',sc&&sc.start?sc.start+' – '+sc.end:'ამ დღეს ცვლა არ ჰქონდა']);
    if(at.out){var w=(new Date(at.out)-new Date(at.in))/60000;rows.push(['იმუშავა',hhmm(at.in)+' – '+hhmm(at.out)+' ('+fM(w)+')']);if(br)rows.push(['შესვენება',fM(br)])}
    else rows.push(['დაიწყო',hhmm(at.in)+' · ჯერ მუშაობს']);
    if(at.selfTimed)rows.push(['დრო','თანამშრომელმა ხელით მიუთითა'])}
   else{if(sc&&sc.start)rows.push(['ცვლა',sc.start+' – '+sc.end]);rows.push(['მოვიდა',hhmm(at.in)]);
    if(at.out){rows.push(['წავიდა',hhmm(at.out)]);if(sc&&sc.end){var ex=(new Date(at.out)-new Date(a.from+'T'+sc.end+':00+04:00'))/60000;if(ex>0&&ex<960)rows.push(['ცვლის შემდეგ',fM(ex)])}}
    else rows.push(['წავიდა','ჯერ მუშაობს'])}}
  rows.push(['ჩაითვლება',fH(a.hours),1]);return rows}
 var oCard=rqCard;
 rqCard=function(a){try{if(!a||a.type!=='overtime')return oCard(a);var e=empOf(a.employeeId)||{},st=STATUS[a.status]||[a.status,'n'],why=otWhy(a);
   var acts='';if(a.status==='pending'&&canApprove(a))acts='<div class="gm-ot-a" onclick="event.stopPropagation()"><button class="btn gm-ot-ok" onclick="gmOtOk(\''+a.id+'\')">✓ დადასტურება · '+fH(a.hours)+'</button><div class="gm-ot-2"><button class="btn gm-ot-ed" onclick="gmOtEdit(\''+a.id+'\')">✎ დროის შეცვლა</button><button class="btn gm-ot-no" onclick="rejectLegal(\''+a.id+'\')">✕ უარყოფა</button></div></div>';
   else if((a.status==='approved'||a.status==='rejected')&&(isAdmin()||a.decidedBy===S.emp.id))acts='<div class="gm-ot-a" onclick="event.stopPropagation()"><button class="btn gm-ot-ed" style="min-height:46px;border-radius:14px;font-weight:800;justify-content:center" onclick="gmOtUndo(\''+a.id+'\')">↩ დაბრუნება მოლოდინში</button></div>';
   return '<article class="rq-c gm-ot" onclick="appModal(\''+a.id+'\')"><div class="gm-ot-h"><b>'+esc(empName(e))+'</b><span class="rq-st '+st[1]+'">'+st[0]+'</span></div>'
    +'<div class="gm-ot-s">'+esc(unitName(e.unitId)||'')+' · '+rqDate(a.from,a.to)+'</div>'
    +'<div class="gm-ot-big"><span>ზეგანაკვეთური</span><b>'+fH(a.hours)+'</b></div>'
    +'<div class="gm-ot-tl">'+otRows(a).map(function(r){return '<div'+(r[2]?' class="g"':'')+'><i>'+r[0]+'</i><span>'+esc(r[1])+'</span></div>'}).join('')+'</div>'
    +(why?'<div class="gm-ot-why"><i>მიზეზი:</i> '+esc(why)+'</div>':'')+acts+'</article>'}catch(x){return oCard(a)}};
 /* 2026-12-15: შემთხვევითი დაჭერისგან დაცვა — დადასტურებას თანხმობა სჭირდება; გადაწყვეტილის უკან დაბრუნება ერთი ღილაკით */
 window.gmOtOk=function(id){var a=byId('applications',id);if(!a||a.status!=='pending')return;var e=empOf(a.employeeId)||{};
  askYes('დავადასტურო ზეგანაკვეთური? '+empName(e)+' · '+fH(a.hours),function(){if(S._gmOtBusy)return;S._gmOtBusy=1;Promise.resolve(decide(id,'approved')).catch(function(){}).then(function(){S._gmOtBusy=0})})};
 window.gmOtUndo=function(id){var a=byId('applications',id);if(!a||(a.status!=='approved'&&a.status!=='rejected'))return;var e=empOf(a.employeeId)||{};
  askYes('დავაბრუნო მოლოდინში? '+empName(e)+' · '+fH(a.hours)+' (ახლა: '+((STATUS[a.status]||[a.status])[0])+')',function(){if(S._gmOtBusy)return;S._gmOtBusy=1;Promise.resolve(restoreApp(id)).catch(function(){toast('ვერ დაბრუნდა. სცადე თავიდან.')}).then(function(){S._gmOtBusy=0;try{closeModal()}catch(x){}})})};
 window.gmOtEdit=function(id){var a=byId('applications',id);if(!a)return;var e=empOf(a.employeeId)||{};S._otM=Math.max(15,Math.round((+a.hours||0.25)*60));S._otM0=S._otM;
  var info=otRows(a).filter(function(r){return !r[2]&&r[0]!=='ცვლა'&&r[0]!=='დრო'}).map(function(r){return r[0]+' '+r[1]}).join(' · ');
  openModal('<div class="gm-ot-m"><h2>'+esc(empName(e))+' — ზეგანაკვეთური</h2><p class="gm-ot-ms">'+rqDate(a.from,a.to)+(info?' · '+esc(info):'')+'</p>'
   +'<input type="hidden" id="ef" value="'+esc(a.from)+'"><input type="hidden" id="eh" value="'+(S._otM/60)+'">'
   +'<label class="gm-ot-l">რამდენი ჩაითვალოს</label><div class="gm-ot-st"><button type="button" onclick="gmOtStep(-15)">−15</button><b id="gmOtV">'+fM(S._otM)+'</b><button type="button" onclick="gmOtStep(15)">+15</button></div>'
   +'<div class="gm-ot-ch">'+[15,30,45,60,90,120].map(function(m){return '<button type="button" data-m="'+m+'" class="'+(m===S._otM?'on':'')+'" onclick="gmOtSet('+m+')">'+fM(m)+'</button>'}).join('')+'</div>'
   +'<label class="gm-ot-l" for="er">მიზეზი</label><input id="er" class="gm-ot-in" type="text" value="'+esc(a.reason||'')+'">'
   +'<p class="gm-ot-nt" id="gmOtN"></p><button class="btn gm-ot-ok" id="gmOtB" onclick="saveEditApp(\''+id+'\',1)">✓ დადასტურება · '+fM(S._otM)+'</button></div>')};
 window.gmOtSet=function(m){m=Math.max(15,Math.min(720,m));S._otM=m;var h=document.getElementById('eh');if(h)h.value=m/60;var v=document.getElementById('gmOtV');if(v)v.textContent=fM(m);var b=document.getElementById('gmOtB');if(b)b.textContent='✓ დადასტურება · '+fM(m);
  document.querySelectorAll('.gm-ot-ch button').forEach(function(x){x.classList.toggle('on',+x.dataset.m===m)});var n=document.getElementById('gmOtN');if(n)n.textContent=m!==S._otM0?'თანამშრომელი დაინახავს, რომ '+fM(S._otM0)+'-ის ნაცვლად '+fM(m)+' დაუდასტურე.':''};
 window.gmOtStep=function(d){gmOtSet((S._otM||15)+d)};
 /* --- თანამშრომელი: დამატებითი სამუშაო --- */
 function xtHtml(){var past=S._xtMode==='past',now=hhmm(Date.now());
  return '<div class="gm-xt"><h2>დამატებითი სამუშაო</h2><p class="gm-xt-now">დღეს · ახლა <b class="num">'+now+'</b></p>'
   +'<div class="gm-xt-seg"><button type="button" class="'+(past?'':'on')+'" onclick="gmXtMode(\'now\')">▶ ახლა ვიწყებ</button><button type="button" class="'+(past?'on':'')+'" onclick="gmXtMode(\'past\')">🕒 უკვე ვიმუშავე</button></div>'
   +(past?'<label class="gm-ot-l">რომლიდან რომლამდე? <b>*</b></label><div class="gm-xt-tm"><label><small>დაწყება</small><input type="time" id="gmXtF" value="'+esc(S._xtFrom||'')+'" oninput="S._xtFrom=this.value;gmXtSum()"></label><span>→</span><label><small>დასრულება</small><input type="time" id="gmXtT" value="'+esc(S._xtTo||'')+'" oninput="S._xtTo=this.value;gmXtSum()"></label></div><div class="gm-xt-sum" id="gmXtS"></div>'
        :'<div class="gm-xt-big"><small>დაწყება</small><b class="num">'+now+'</b><small>დასრულებას დააფიქსირებ ღილაკით „დასრულება“</small></div>')
   +'<label class="gm-ot-l">რატომ? <b>*</b></label><div class="gm-xt-ch">'+WHY.map(function(w,i){return '<button type="button" class="'+(S._xtWhy===w?'on':'')+'" onclick="gmXtWhy('+i+')">'+w+'</button>'}).join('')+'</div>'
   +'<label class="gm-ot-l" for="gmXtC">კომენტარი</label><textarea id="gmXtC" class="gm-xt-ta" rows="2" placeholder="'+(S._xtWhy==='სხვა'?'დაწერე მიზეზი…':'სურვილისამებრ…')+'" oninput="S._xtDraft=this.value">'+esc(S._xtDraft||'')+'</textarea>'
   +'<p class="gm-ot-nt">'+(past?'გაეგზავნება მენეჯერს. ჩაითვლება მხოლოდ მისი დადასტურების შემდეგ.':'ჩაითვლება მხოლოდ მენეჯერის დადასტურების შემდეგ. თუ დასრულება დაგავიწყდა, მენეჯერი დროს ჩაასწორებს.')+'</p>'
   +'<div class="gm-xt-b"><button class="btn" onclick="gmXtClose()">✕ არა</button><button class="btn gm-ot-ok" id="gmXtGo" onclick="gmXtGo()">'+(past?'✓ დაფიქსირება':'▶ დაწყება · '+now)+'</button></div></div>'}
 function xtRange(){var f=S._xtFrom,t=S._xtTo;if(!f||!t)return null;var d=todayISO(),a=new Date(d+'T'+f+':00+04:00'),b=new Date(d+'T'+t+':00+04:00');if(b<=a&&b.getTime()<=Date.now()+60000)a=new Date(a.getTime()-86400000);/* შუაღამეზე გადასული სამუშაო: დაწყება გუშინ იყო */return {a:a,b:b,min:(b-a)/60000}}
 window.gmXtSum=function(){var el=document.getElementById('gmXtS'),go=document.getElementById('gmXtGo');if(!el)return;var r=xtRange();if(!r){el.textContent='მიუთითე დაწყება და დასრულება';el.className='gm-xt-sum w';if(go)go.textContent='✓ დაფიქსირება';return}
  if(r.min<=0){el.textContent='დასრულება დაწყებაზე გვიან უნდა იყოს';el.className='gm-xt-sum bad';if(go)go.textContent='✓ დაფიქსირება';return}
  el.textContent='სულ '+fM(r.min);el.className='gm-xt-sum';if(go)go.textContent='✓ დაფიქსირება · '+fM(r.min)};
 function xtOpen(){openModal(xtHtml());setTimeout(function(){if(S._xtMode==='past')gmXtSum()},0)}
 window.gmXtMode=function(m){S._xtMode=m;xtOpen()};
 window.gmXtWhy=function(i){S._xtWhy=WHY[i];xtOpen()};
 window.gmXtClose=function(){S._xtDraft='';S._xtWhy=null;S._xtFrom=S._xtTo='';closeModal()};
 window.gmXtGo=async function(){var c=(S._xtDraft||'').trim(),w=S._xtWhy;if(!w){toast('აირჩიე მიზეზი');return}if(w==='სხვა'&&c.length<3){toast('დაწერე მიზეზი კომენტარში');var el=document.getElementById('gmXtC');if(el)el.focus();return}
  var note=(w==='სხვა'?c:w+(c?' — '+c:''));
  if(S._xtMode!=='past'){if(attOpen()){toast('ჯერ დაასრულე მიმდინარე სამუშაო');return}S._extraH=null;S._xtH=null;S._extraNote=note;S._startKind='extra';S._xtDraft='';S._xtWhy=null;closeModal();window._ciReal();return}
  var r=xtRange();if(!r){toast('მიუთითე დაწყება და დასრულება');return}if(r.min<=0){toast('დასრულება დაწყებაზე გვიან უნდა იყოს');return}if(r.b.getTime()>Date.now()+60000){toast('დასრულების დრო ჯერ არ დამდგარა');return}if(r.min>720){toast('12 საათზე მეტი ერთად ვერ ჩაიწერება');return}
  var d=new Date(r.a.getTime()+4*3600000).toISOString().slice(0,10),clash=col.attendance.find(function(x){if(x.employeeId!==S.emp.id||!x.in)return false;var i=new Date(x.in).getTime(),o=x.out?new Date(x.out).getTime():Date.now();return r.a.getTime()<o&&i<r.b.getTime()});
  if(clash){toast('ეს დრო ემთხვევა უკვე დაფიქსირებულ სამუშაოს ('+hhmm(clash.in)+'–'+(clash.out?hhmm(clash.out):'ახლა')+')');return}
  if(S._gmXtBusy)return;S._gmXtBusy=1;
  try{var row={id:uid(),employeeId:S.emp.id,unitId:S.emp.unitId||null,kind:'extra',date:d,in:r.a.toISOString(),out:r.b.toISOString(),breaks:[],note:'დრო თანამშრომელმა ხელით მიუთითა',selfTimed:true,otNote:note};
   var id=await otCreate(row,otRound(r.min),'დამატებითი სამუშაო — '+note+' · '+S._xtFrom+'–'+S._xtTo+' (დრო ხელით მითითებული)');
   if(!id)throw new Error('no app');
   await dbSet('attendance',row.id,Object.assign({},row,{otAppId:id,ot:true}));   /* განაცხადი ჯერ იქმნება, რომ ავტომატურმა წესმა მეორე არ გააჩინოს */
   S._xtDraft='';S._xtWhy=null;S._xtFrom=S._xtTo='';closeModal();toast('დაფიქსირდა · გაეგზავნა მენეჯერს')}
  catch(x){toast('ვერ შეინახა. სცადე თავიდან.')}finally{S._gmXtBusy=0}};
 extraStart=function(){S._xtMode=attOpen()?'past':'now';xtOpen()};
},150)})();

/* ===== 2026-12-15: ადმინისტრატორს — ზარის ღილაკი თანამშრომლის სახელის გვერდით, ყველგან ===== */
(function(){
var tries=0,iv=setInterval(function(){tries++;if(tries>200){clearInterval(iv);return}
 if(typeof render!=='function'||typeof isAdmin!=='function'||typeof col!=='object'||!col||typeof S!=='object'||!S||!S.emp)return;clearInterval(iv);
 if(!document.getElementById('gm-call-css')){var st=document.createElement('style');st.id='gm-call-css';st.textContent='a.gm-call{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;margin:0 6px 0 0;border-radius:12px;background:#e8f6ec;border:1px solid #bfe5c9;font-size:13px;line-height:1;text-decoration:none;vertical-align:middle;flex:0 0 auto}a.gm-call:active{transform:scale(.92)}@media print{a.gm-call{display:none}}';document.head.appendChild(st)}
 var MAP=null,mapAt=0;
 function nm(e){var a=((e.firstName||'')+' '+(e.lastName||'')).replace(/\s+/g,' ').trim();return a}
 function build(){var m={},dup={};(col.employees||[]).forEach(function(e){if(!e||e.id===S.emp.id)return;var t=String(e.phone||'').replace(/[^\d+]/g,'');if(t.length<6)return;
   [nm(e),((e.lastName||'')+' '+(e.firstName||'')).replace(/\s+/g,' ').trim()].forEach(function(n){if(!n||n.indexOf(' ')<0)return;if(m[n]&&m[n]!==t)dup[n]=1;m[n]=t})});
  Object.keys(dup).forEach(function(n){delete m[n]});MAP=m;mapAt=Date.now()}
 /* 2026-12-15: ჯერ ჩანს ვის ურეკავ და რა ნომერზე, ზარი იწყება მხოლოდ „დარეკვაზე“ დაჭერით */
 function telFmt(t){var d=t.replace(/^\+?995/,'');return d.length===9?(t.charAt(0)==='+'||/^995/.test(t)?'+995 ':'')+d.slice(0,3)+' '+d.slice(3,5)+' '+d.slice(5,7)+' '+d.slice(7):t}
 function callBox(name,tel){var old=document.getElementById('gm-callbox');if(old)old.remove();var b=document.createElement('div');b.id='gm-callbox';
  b.setAttribute('style','position:fixed;inset:0;z-index:100000;background:rgba(20,16,35,.5);display:flex;align-items:flex-end;justify-content:center;padding:14px;box-sizing:border-box');
  var esc2=function(v){return String(v).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  b.innerHTML='<div role="dialog" aria-modal="true" style="width:100%;max-width:420px;background:#fff;border-radius:22px;padding:18px 16px calc(16px + env(safe-area-inset-bottom));font-family:inherit;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.25)">'
   +'<div style="font-size:13px;color:#6f6987">ურეკავ</div><div style="font-size:20px;font-weight:800;color:#1f1a2e;margin:2px 0 4px">'+esc2(name)+'</div><div style="font-size:22px;font-weight:800;color:#3b2a8f;letter-spacing:.5px;margin-bottom:14px">'+esc2(telFmt(tel))+'</div>'
   +'<a id="gm-callgo" href="tel:'+esc2(tel)+'" style="display:flex;align-items:center;justify-content:center;min-height:54px;border-radius:16px;background:#22a447;color:#fff;font-weight:800;font-size:17px;text-decoration:none">📞 დარეკვა</a>'
   +'<button type="button" id="gm-callno" style="width:100%;min-height:48px;margin-top:10px;border-radius:16px;border:1px solid #e0daf2;background:#f7f4fd;color:#3d3757;font:inherit;font-weight:800;font-size:15px">გაუქმება</button></div>';
  document.body.appendChild(b);
  /* „დარეკვას“ ბმულს სკრიპტი საერთოდ არ ეხება — ზარს მხოლოდ მომხმარებლის დაჭერა იწყებს; ფანჯარა იხურება, როცა გვერდი ზარის შემდეგ ბრუნდება */
  b.addEventListener('click',function(e){if(e.target&&e.target.id==='gm-callgo')return;if(e.target===b||e.target.id==='gm-callno'){e.preventDefault();b.remove();return}e.stopPropagation()});
  var back=function(){if(document.visibilityState==='visible'&&b.__went){document.removeEventListener('visibilitychange',back);b.remove()}else if(document.visibilityState==='hidden')b.__went=1};document.addEventListener('visibilitychange',back)}
 var t=0;
 function scan(){t=0;try{if(!isAdmin())return;if(!MAP||Date.now()-mapAt>60000)build();if(!MAP)return;
   var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),n,todo=[];
   while((n=w.nextNode())){var v=n.nodeValue;if(!v||v.length<5||v.length>60)continue;var k=v.replace(/\s+/g,' ').trim();var tel=MAP[k];if(!tel)continue;
    var p=n.parentNode;if(!p||p.nodeType!==1)continue;var tag=p.tagName;if(tag==='SCRIPT'||tag==='STYLE'||tag==='OPTION'||tag==='TEXTAREA'||tag==='TITLE')continue;
    if(p.closest('a[href^="tel:"],select,button,.gm-nocall,#gm-chat-pill,#gm-callbox'))continue;
    var nx=n.previousSibling;if(nx&&nx.nodeType===1&&nx.classList&&nx.classList.contains('gm-call'))continue;
    todo.push([n,tel,k])}
   todo.forEach(function(x){var a=document.createElement('a');a.className='gm-call';a.setAttribute('role','button');a.setAttribute('tabindex','0');a.textContent='📞';a.setAttribute('aria-label','დარეკვა: '+x[2]);a.setAttribute('title','დარეკვა');
    a.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();callBox(x[2],x[1])});x[0].parentNode.insertBefore(a,x[0])})}catch(e){}}   /* სახელის წინ — გრძელი სახელის შემოკლებისას ღილაკი არ იჭრება */
 function ask(){if(!t)t=setTimeout(scan,250)}
 var _r=render;render=function(){var r=_r.apply(this,arguments);ask();return r};
 try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;for(var j=0;j<a.length;j++){if(a[j].nodeType===1&&!(a[j].classList&&a[j].classList.contains('gm-call'))){ask();return}}}}).observe(document.body,{childList:true,subtree:true})}catch(e){}
 ask();
},200)})();

/* 2026-12-16: ცვლის გაცვლა სხვადასხვა ობიექტის თანამშრომლებს შორის — გადასულ ცვლას ინახავს ობიექტს (unitId), სადაც ცვლა სრულდება */
;(function(){var t=setInterval(function(){try{if(typeof applySwap!=='function'||typeof dbSet!=='function'||typeof col!=='object'||!col)return;clearInterval(t);if(applySwap.__gmU)return;var _a=applySwap;
 var w2=async function(w){var r=await _a.apply(this,arguments);try{var ea=empOf(w.fromId),eb=empOf(w.toId);if(w&&!w.permanent&&ea&&eb&&ea.unitId&&eb.unitId&&ea.unitId!==eb.unitId){var L=(col.shifts||[]).filter(function(x){return x&&x.swapId===w.id});
  for(var i=0;i<L.length;i++){var x=L[i],u=x.employeeId===w.toId?ea.unitId:x.employeeId===w.fromId?eb.unitId:null;if(u&&x.unitId!==u)await dbSet('shifts',x.id,Object.assign({},x,{unitId:u}))}}}catch(e){}return r};
 w2.__gmU=1;window.applySwap=w2;try{applySwap=w2}catch(e){}}catch(e){}},500);setTimeout(function(){clearInterval(t)},60000)})();

/* 2026-12-16: ცვლის გაცვლის სრული ინფორმაცია — ↪/⇄ უჯრაზე დაჭერით: ვინ ვის შეენაცვლა, რომელ დღეს, რომელ ობიექტზე, რა საათზე, რა მოხდა და ვინ დაადასტურა */
;window.gmSwapInfo=function(empId,d){try{
 var E=function(id){return byId('employees',id)||{}},N=function(id){return empName(E(id))},X=function(v){return typeof esc==='function'?esc(String(v==null?'':v)):String(v==null?'':v)};
 var UC=function(u){try{var o=byId('units',u)||{};var n=String(o.name||'');var mm=n.match(/N\d{2,4}/);return mm?mm[0]:(o.code||n||'—')}catch(x){return u||'—'}};
 var DW=['კვ','ორ','სა','ოთ','ხუ','პა','შა'],dw=function(x){try{return DW[new Date(x+'T12:00:00').getDay()]}catch(e){return ''}};
 var shOf=function(id,x){return (col.shifts||[]).filter(function(r){return r&&r.employeeId===id&&r.date===x})[0]};
 var atOf=function(id,x){return (col.attendance||[]).filter(function(r){return r&&r.employeeId===id&&r.date===x})[0]};
 var own=function(r){try{if(r.swapFrom)return r.swapFrom;if(r.swapId){var w=byId('swaps',r.swapId);if(w)return r.employeeId===w.toId?w.fromId:r.employeeId===w.fromId?w.toId:null}}catch(e){}return null};
 var sc=function(r){var q=r&&byId('schedules',r.scheduleId);return q?((/დილ/.test(q.name||'')?'დილა':/საღამ/.test(q.name||'')?'საღამო':(q.name||'ცვლა'))+' '+(q.start||'')+'–'+(q.end||'')):''};
 var td=todayISO(),hm=function(v){return String(v||'').slice(11,16)};
 var st=function(id,x){var a=atOf(id,x);if(a&&a.in){var t=(a.unitId&&a.unitId!==E(id).unitId?UC(a.unitId)+'-ზე ':'')+'შემოვიდა '+hm(a.inReal||a.in)+(a.out?', გავიდა '+hm(a.out):(x===td?' — ახლა სამსახურშია':''));var l=0;try{l=lateMin(a)}catch(e){}return t+(l>0?' · დააგვიანა '+l+' წთ':'')}
  return x<td?'არ გამოცხადებულა':x===td?'ჯერ არ შემოსულა':'დაგეგმილი'};
 var s0=shOf(empId,d),grp=[],src='';
 if(s0&&s0.swapId){grp=(col.shifts||[]).filter(function(r){return r&&r.swapId===s0.swapId})}
 else if(s0&&s0.swapFrom){var P={};P[empId]=1;P[s0.swapFrom]=1;var day=String(s0.swapAt||'').slice(0,10),pool=(col.shifts||[]).filter(function(r){return r&&r.swapFrom&&r.swapBy===s0.swapBy&&String(r.swapAt||'').slice(0,10)===day}),ch=1;
  while(ch){ch=0;pool.forEach(function(r){if((P[r.employeeId]||P[r.swapFrom])&&grp.indexOf(r)<0){grp.push(r);P[r.employeeId]=1;P[r.swapFrom]=1;ch=1}})}}
 else if(s0)grp=[s0];
 grp.sort(function(a,b){return a.date.localeCompare(b.date)});
 var ppl={};grp.forEach(function(r){ppl[r.employeeId]=1;var o=own(r);if(o)ppl[o]=1});if(!grp.length)ppl[empId]=1;
 var who=Object.keys(ppl).map(function(id){return '<b>'+X(N(id))+'</b> ('+X(UC(E(id).unitId))+')'}).join(' ↔ ');
 var rows=grp.map(function(r){var o=own(r),wu=r.unitId||E(o).unitId||E(r.employeeId).unitId,far=wu&&wu!==E(r.employeeId).unitId;
  return '<div class="gm-sw-r'+(r.employeeId===empId&&r.date===d?' on':'')+'"><div class="gm-sw-d">'+X(fmt(r.date).slice(0,5))+' '+dw(r.date)+'</div><div><b>'+X(N(r.employeeId))+'</b> '+(far?'<span class="gm-sw-go">↪ '+X(UC(E(r.employeeId).unitId))+' → '+X(UC(wu))+'</span>':'<span class="gm-sw-st">'+X(UC(wu))+'-ზე</span>')+
   '<br><small>'+X(sc(r))+(o?' · <b>'+X(gmGen(N(o)))+'</b> ნაცვლად':'')+'</small><br><small class="gm-sw-s">'+X(st(r.employeeId,r.date))+'</small></div></div>'}).join('');
 if(!grp.length){var a0=atOf(empId,d);rows='<div class="gm-sw-r on"><div class="gm-sw-d">'+X(fmt(d).slice(0,5))+' '+dw(d)+'</div><div><b>'+X(N(empId))+'</b> <span class="gm-sw-go">↪ '+X(UC(a0&&a0.unitId))+'</span><br><small class="gm-sw-s">'+X(st(empId,d))+'</small><br><small>გაცვლის ჩანაწერი არ არის — თანამშრომელი უბრალოდ სხვა ობიექტზე შევიდა.</small></div></div>'}
 if(s0&&s0.swapId){var w=byId('swaps',s0.swapId)||{};var hs=(w.history||[]).map(function(h){return X(String(h.at||'').slice(8,10)+'.'+String(h.at||'').slice(5,7)+' '+hm(h.at))+' — '+X(h.byName||'')+': '+X(h.text||'')}).join('<br>');
  src='მოითხოვა: <b>'+X(N(w.fromId))+'</b>'+(w.createdAt?' · '+X(fmt(String(w.createdAt).slice(0,10)))+' '+X(hm(w.createdAt)):'')+'<br>სტატუსი: '+X(w.status==='approved'?'დადასტურებულია':w.status||'')+(w.decidedBy?' · '+X(w.decidedBy==='auto'?'ავტომატურად':N(w.decidedBy)):'')+(w.reason||w.note?'<br>მიზეზი: '+X(w.reason||w.note):'')+(hs?'<div class="gm-sw-h">'+hs+'</div>':'')}
 else if(s0&&s0.swapFrom){src='შეიტანა ადმინისტრაციამ ხელით (ცვლების ცხრილში) · '+X(fmt(String(s0.swapAt||'').slice(0,10)))+' '+X(hm(s0.swapAt))}
 var mg=false;try{mg=!!(isAdmin()||isMgr())}catch(e){}
 openModal('<div class="ci-m gm-sw"><h2>ცვლების გაცვლა</h2><p class="gm-sw-who">'+who+'</p>'+
  '<p class="small muted">ქვემოთ ყველა დღე, რომელსაც ეს გაცვლა ეხება: ვინ, სად და ვის ნაცვლად მუშაობს.</p><div class="gm-sw-l">'+rows+'</div>'+(src?'<div class="gm-sw-src">'+src+'</div>':'')+
  '<div class="ci-b">'+(mg&&d>=td&&typeof gmShiftPick==='function'?'<button class="btn" onclick="closeModal();gmShiftPick(\''+empId+'\',\''+d+'\')">ცვლის შეცვლა</button>':'')+'<button class="btn primary" onclick="closeModal()">კარგი</button></div></div>');
}catch(e){try{gmHistTap(empId,d)}catch(x){}}};
;(function(){try{var st=document.createElement('style');st.textContent='.gm-sw{text-align:left}.gm-sw h2{text-align:left}.gm-sw-who{font-size:15px;margin:4px 0 6px}.gm-sw-l{display:flex;flex-direction:column;gap:8px;margin:10px 0}'+
 '.gm-sw-r{display:flex;gap:10px;padding:9px 10px;border-radius:12px;background:#FFF7ED;border:1px solid #FED7AA;font-size:14px;line-height:1.45}.gm-sw-r.on{border:2px solid #F59E0B}'+
 '.gm-sw-d{min-width:54px;font-weight:800;color:#9A3412}.gm-sw-go{color:#B45309;font-weight:800;white-space:nowrap}.gm-sw-st{color:#5B5A68}.gm-sw-s{color:#3E8E5E;font-weight:700}'+
 '.gm-sw-src{font-size:13px;color:#5B5A68;background:#F6F5FA;border-radius:10px;padding:8px 10px;line-height:1.5}.gm-sw-h{margin-top:6px;font-size:12px}';document.head.appendChild(st)}catch(e){}})();

/* 2026-12-17 (cg242): გამოკითხვა — „ყველა, გარდა …“ მიმღებები, შაბლონები, წინასწარი ტესტი (არაფერს ინახავს),
   ანონიმურობის გაძლიერება: პასუხს დრო არ აქვს (მხოლოდ გამოქვეყნების დღე), ძრავა პასუხს შემთხვევით ადგილას სვამს,
   ცალკეული პასუხები ჩანს მინიმუმ 3 პასუხის შემდეგ. */
;(function(){var tries=0;(function boot(){if(typeof svBuilder!=='function'||typeof svSave!=='function'){if(++tries<200)setTimeout(boot,100);return}try{
var SV_MIN=3;
function exOf(s){return Array.isArray(s&&s.exclude)?s.exclude:[]}
window.svFor=function(s,eid){var e=byId('employees',eid);if(!e)return false;if(!s.unit||s.unit==='all')return exOf(s).indexOf(e.unitId)<0;return e.unitId===s.unit};
function centralIds(){return (col.units||[]).filter(function(u){var n=String(u.name||unitName(u.id)||'');return /ცენტრ/.test(n)&&/საწყობ/.test(n)}).map(function(u){return u.id})}
var TPL=[{key:'staff',icon:'💙',name:'თანამშრომელთა ანონიმური გამოკითხვა',hint:'7 კითხვა · ანონიმური · სავალდებულო · ცენტრალური საწყობის გარდა',
 make:function(){return{title:'შენი აზრი მნიშვნელოვანია 💙 — გიფთოის თანამშრომელთა ანონიმური გამოკითხვა',unit:'all',exclude:centralIds(),anon:true,mandatory:true,questions:[
  ['choice','რომელ პროგრამაში უფრო მარტივად და კომფორტულად ასრულებთ ყოველდღიურ სამუშაოს?',['სელფი','ჩიდო','ორივეში თანაბრად','ორივე საჭიროებს გაუმჯობესებას']],
  ['choice','სამუშაო პროცესში პრობლემის წარმოქმნისას რამდენად თავისუფლად მიმართავთ ხელმძღვანელობას?',['სრულიად თავისუფლად','ძირითადად თავისუფლად','ზოგჯერ თავს ვიკავებ','მირჩევნია არ მივმართო']],
  ['choice','რამდენად გრძნობთ, რომ ხელმძღვანელობა სამართლიანად აფასებს თქვენს შრომასა და მონდომებას?',['ყოველთვის','ხშირად','იშვიათად','არასდროს']],
  ['choice','ხვალიდან არჩევანის გაკეთება რომ შეგეძლოთ, რომელ პროგრამაში გააგრძელებდით მუშაობას?',['სელფში','ჩიდოში','ორივე მისაღებია','ვისურვებდი სხვა პროგრამას']],
  ['choice','თანამშრომლების განვითარებისთვის ხელმძღვანელობისგან რომელ მიდგომას ისურვებდით?',['პერიოდულ ტრენინგებს','ინდივიდუალურ სწავლებასა და რეკომენდაციებს','სამუშაო პროცესის მონიტორინგს','ტრენინგებსა და მონიტორინგს ერთად','არსებული მიდგომის შენარჩუნებას']],
  ['choice','რამდენად ენდობით კომპანიის დირექტორს თანამშრომლებთან დაკავშირებული საკითხების სამართლიანად გადაწყვეტაში?',['სრულად ვენდობი','ძირითადად ვენდობი','ნაკლებად ვენდობი','არ ვენდობი','არ მქონია შესაბამისი გამოცდილება']],
  ['text','ერთი დღით „გიფთოის“ დირექტორი რომ გახდეთ, პირველ რიგში რას შეცვლიდით კომპანიაში და თანამშრომლებთან ურთიერთობაში?',[]]
 ].map(function(q){return{id:uid(),type:q[0],text:q[1],options:q[2].slice()}})}}},
 {key:'blank',icon:'📝',name:'ცარიელი გამოკითხვა',hint:'ანონიმური · სავალდებულო · ყველა თანამშრომელი',make:function(){return{title:'',unit:'all',exclude:[],anon:true,mandatory:true,questions:[{id:uid(),type:'choice',text:'',options:['','']}]}}}];
window.svFromTpl=function(k){var t=TPL.filter(function(x){return x.key===k})[0];if(!t)return;S._svD=t.make();S._svId=null;S._svMode='new';S._svPrev=false;closeModal&&closeModal();render()};
window.svNew=function(){openModal('<h2 style="margin:0 0 6px">ახალი გამოკითხვა</h2><p class="small muted" style="margin:0 0 12px">აირჩიე შაბლონი — შემდეგ ყველაფრის შეცვლა შეიძლება</p>'+TPL.map(function(t){return '<button class="gm-svt" onclick="svFromTpl(\''+t.key+'\')"><span>'+t.icon+'</span><div><b>'+esc(t.name)+'</b><small>'+esc(t.hint)+'</small></div><i>›</i></button>'}).join('')+'<button class="btn" style="width:100%;margin-top:6px" onclick="closeModal()">დახურვა</button>')};
function recCount(d){return activeEmps().filter(function(e){return svFor({unit:d.unit,exclude:d.exclude||[]},e.id)}).length}
window.svToggleEx=function(id){var d=S._svD;if(!d)return;d.exclude=exOf(d).slice();var i=d.exclude.indexOf(id);if(i<0)d.exclude.push(id);else d.exclude.splice(i,1);render()};
var _b=svBuilder;window.svBuilder=function(){var d=S._svD;if(!d)return _b();d.exclude=exOf(d);if(S._svPrev)return svPreview(d);var h=_b();
 var units=((typeof manageUnits==='function'?manageUnits():col.units)||[]).filter(function(u){return u.type!=='org'});
 var ex=d.unit==='all'?'<label class="sw-l" style="margin-top:12px">გარდა (ეს ობიექტები არ მიიღებს)</label><div class="gm-svx">'+units.map(function(u){var on=d.exclude.indexOf(u.id)>=0;return '<button class="gm-svx-c'+(on?' on':'')+'" onclick="svToggleEx(\''+u.id+'\')">'+(on?'✕ ':'')+esc(unitName(u.id))+'</button>'}).join('')+'</div>':'';
 var cnt='<div class="gm-svcnt">👥 მიიღებს <b>'+recCount(d)+'</b> თანამშრომელი'+(d.exclude.length&&d.unit==='all'?' · გამორიცხულია: '+d.exclude.map(function(x){return esc(unitName(x))}).join(', '):'')+'</div>';
 h=h.replace('onchange="S._svD.unit=this.value"','onchange="S._svD.unit=this.value;render()"').replace(/(<label class="sw-l" style="margin-top:12px">მიმღებები<\/label><select[\s\S]*?<\/select>)/,'$1'+ex+cnt);
 h=h.replace('<div class="sv-foot"><button class="btn" onclick="svSave(false)">','<div class="sv-foot"><button class="btn" onclick="svPrevOpen()">👁 ტესტი</button><button class="btn" onclick="svSave(false)">');
 return h};
/* წინასწარი ტესტი: თანამშრომლის ეკრანი, არაფერი ინახება */
window.svPrevOpen=function(){var d=S._svD;if(!d)return;S._svPrev=true;S._svPA={};render();try{scrollTo(0,0)}catch(e){}};
window.svPrevClose=function(){S._svPrev=false;S._svPA=null;render()};
window.svPA=function(q,v){S._svPA=S._svPA||{};S._svPA[q]=v;render()};
function svPreview(d){var A=S._svPA||(S._svPA={});
 var q=function(qq,i){var body;if(qq.type==='yesno')body='<div class="sv-opts2">'+[['yes','კი'],['no','არა']].map(function(p){return '<button class="sv-opt '+(A[qq.id]===p[0]?'on':'')+'" onclick="svPA(\''+qq.id+'\',\''+p[0]+'\')"><span class="sv-rad"></span>'+p[1]+'</button>'}).join('')+'</div>';
  else if(qq.type==='choice')body='<div class="sv-opts2">'+(qq.options||[]).map(function(o,oi){return '<button class="sv-opt '+(A[qq.id]===String(oi)?'on':'')+'" onclick="svPA(\''+qq.id+'\',\''+oi+'\')"><span class="sv-rad"></span>'+esc(o||('ვარიანტი '+(oi+1)))+'</button>'}).join('')+'</div>';
  else body='<textarea class="sv-ta" placeholder="შენი პასუხი" oninput="S._svPA[\''+qq.id+'\']=this.value">'+esc(A[qq.id]||'')+'</textarea>';
  return '<div class="sv-q"><div class="sv-qh"><span class="sv-qn">'+(i+1)+'</span><b>'+esc(qq.text||'(კითხვის ტექსტი)')+'</b></div>'+(qq.type==='choice'?'<p class="sv-hint">აირჩიეთ ერთი</p>':'')+body+'</div>'};
 var banner=d.anon?'<div class="sv-banner anon"><span>🛡</span><div><b>ანონიმურია</b><p>ადმინისტრატორი ხედავს პასუხებს თქვენი სახელისა და გვარის გარეშე. სხვა თანამშრომლები პასუხებს ვერ ხედავენ.</p></div></div>':'<div class="sv-banner named"><span>👤</span><div><b>სახელობითია</b><p>ადმინისტრატორი ხედავს თქვენს სახელს, გვარსა და პასუხებს.</p></div></div>';
 return '<div class="gm-svprev">👁 ტესტის რეჟიმი — ასე დაინახავს თანამშრომელი. აქ არაფერი ინახება და არავის ეგზავნება.</div><div class="page-head"><div><button class="btn sm" onclick="svPrevClose()">← რედაქტირებაზე დაბრუნება</button><h1>'+esc(d.title||'(სათაური)')+'</h1><p class="small muted">'+(d.mandatory?'❗ სავალდებულო — ':'')+d.questions.length+' კითხვა</p></div></div><div class="card">'+banner+'<div class="sv-req '+(d.mandatory?'':'opt')+'"><span>'+(d.mandatory?'❗':'ⓘ')+'</span><b>'+(d.mandatory?'სავალდებულო':'არასავალდებულო')+'</b></div>'+d.questions.map(q).join('')+'<button class="btn primary sv-send" onclick="svPrevSend()">✈ პასუხების გაგზავნა (ტესტი)</button></div>'}
window.svPrevSend=function(){var d=S._svD,A=S._svPA||{};if(!d)return;var miss=d.questions.map(function(q,i){return String(A[q.id]==null?'':A[q.id]).trim()?0:i+1}).filter(Boolean);
 if(d.mandatory&&miss.length){toast('უპასუხე ყველა კითხვას · აკლია: '+miss.join(', '));return}
 var rows=d.questions.map(function(q,i){var v=A[q.id];var t=q.type==='choice'?((q.options||[])[+v]||'—'):q.type==='yesno'?(v==='yes'?'კი':v==='no'?'არა':'—'):(v||'—');return '<div class="sv-adet"><div class="small muted">'+(i+1)+'. '+esc(q.text)+'</div><div class="sv-aval">'+esc(t)+'</div></div>'}).join('');
 openModal('<h2 style="margin:0 0 8px">✓ ტესტი წარმატებულია</h2><p class="small muted" style="margin:0 0 10px">ნამდვილ გამოკითხვაში ადმინისტრატორი ამ პასუხს ასე დაინახავს'+(d.anon?' — <b>სახელის, ობიექტისა და დროის გარეშე</b>':'')+'. ახლა არაფერი შენახულა.</p><div class="sv-acard open"><div class="sv-ahd"><span class="sv-aic">'+(d.anon?'💬':'👤')+'</span><b>'+(d.anon?'ანონიმური პასუხი':esc(empName(S.emp)))+'</b></div><div class="sv-abody">'+rows+'</div></div><button class="btn primary" style="width:100%;margin-top:10px" onclick="closeModal();svPrevClose()">რედაქტირებაზე დაბრუნება</button>')};
/* შენახვა: იგივე, რაც ორიგინალში + exclude */
window.svSave=async function(send){var d=S._svD,actor=S.emp&&S.emp.id,allowed=hrCommunicationGuard();var guard=function(){return allowed()&&svAdm()&&S._svD===d};
 if(!d||!guard()||S._svPublishing)return;
 if(!d.title.trim()){toast('ჩაწერე სათაური');return}
 if(send&&!d.questions.length){toast('დაამატეთ მინიმუმ ერთი კითხვა');return}
 for(var i=0;i<d.questions.length;i++){var q=d.questions[i];if(!q.text.trim()){toast('ყველა კითხვას ჭირდება ტექსტი');return}if(q.type==='choice'&&(q.options||[]).filter(function(o){return o.trim()}).length<2){toast('არჩევანის კითხვას მინ. 2 ვარიანტი');return}}
 var exclude=d.unit==='all'?exOf(d).slice():[];var nrec=recCount({unit:d.unit,exclude:exclude});
 if(send&&!nrec){toast('მიმღები არ არის');return}
 if(send&&!S._svAsk){openModal('<div class="sv-ask"><span class="sv-ask-ic">✈</span><h2>გაიგზავნოს გამოკითხვა?</h2><p>გამოკითხვა გაეგზავნება <b>'+nrec+'</b> თანამშრომელს'+(exclude.length?' (გარდა: '+exclude.map(function(x){return esc(unitName(x))}).join(', ')+')':'')+'.</p><div class="sv-ask-tags"><span class="sv-ask-tag">'+(d.anon?'🛡 ანონიმური':'👤 სახელობითი')+'</span><span class="sv-ask-tag '+(d.mandatory?'req':'')+'">'+(d.mandatory?'✅ სავალდებულო':'◯ ნებაყოფლობითი')+'</span></div><div class="sv-ask-b"><button class="btn no" onclick="closeModal()">არა</button><button class="btn yes" onclick="S._svAsk=true;closeModal();svSave(true)">კი</button></div></div>');return}
 S._svAsk=false;
 var id=S._svId||d.saveId||(d.saveId=uid()),at=new Date().toISOString();
 var row={id:id,title:d.title.trim(),unit:d.unit,anon:!!d.anon,mandatory:!!d.mandatory,
  questions:d.questions.map(function(q){return{id:q.id,type:q.type,text:q.text.trim(),options:q.type==='choice'?(q.options||[]).filter(function(o){return o.trim()}):[]}}),
  status:send?'active':'draft',by:actor,at:at};
 if(exclude.length)row.exclude=exclude;
 var inScope=function(e){return e.status==='active'&&(!row.unit||row.unit==='all'?exclude.indexOf(e.unitId)<0:e.unitId===row.unit)};
 S._svPublishing=true;
 try{var count=await commitHRWorkspace(['surveys','notifications'],function(db){
   var index=db.surveys.findIndex(function(v){return v.id===id}),previous=db.surveys[index];
   var recipients=db.employees.filter(inScope);
   if(previous&&previous.status==='active'){
    if(!send||previous.by!==actor||previous.title!==row.title||previous.unit!==row.unit||JSON.stringify(previous.exclude||[])!==JSON.stringify(exclude)||
     previous.anon!==row.anon||previous.mandatory!==row.mandatory||JSON.stringify(previous.questions)!==JSON.stringify(row.questions))throw Error('survey changed');
    return recipients.length}
   if(index<0)db.surveys.push(row);else db.surveys[index]=row;
   if(send)recipients.forEach(function(p){db.notifications.push({id:uid(),employeeId:p.id,text:'📋 ახალი გამოკითხვა: '+row.title,type:'info',at:at,read:false,surveyId:id})});
   return send?recipients.length:0},guard,[['surveys',id]]);
  if(!guard())return;S._svD=null;S._svPrev=false;
  if(send){S._svMode='results';S._svId=id;S._svTab='stats';toast('გამოკითხვა გამოქვეყნდა · '+count+' მიმღები')}else{S._svMode=null;toast('მონახაზი შეინახა')}
  render()}catch(e){if(guard())toast('გამოკითხვა ვერ შეინახა. ხელახლა სცადეთ.')}finally{S._svPublishing=false}};
/* მონახაზის გახსნა რედაქტირებისთვის (ადრე მონახაზი ვერ იხსნებოდა) */
window.svEdit=function(id){var s=byId('surveys',id);if(!s||s.status!=='draft')return;S._svD={title:s.title,unit:s.unit||'all',exclude:exOf(s).slice(),anon:!!s.anon,mandatory:!!s.mandatory,saveId:s.id,questions:JSON.parse(JSON.stringify(s.questions||[]))};S._svId=s.id;S._svMode='new';S._svPrev=false;render()};
var _al=svAdminList;window.svAdminList=function(){var h=_al();try{var me=S.emp&&S.emp.id,pend=me?col.surveys.filter(function(s){return s.status==='active'&&svFor(s,me)&&!svDone(s.id,me)}).length:0;if(pend)h='<button class="gm-svt" onclick="go(\'p:surveys!\')"><span>📝</span><div><b>შენც გაქვს შესავსები · '+pend+'</b><small>შენი პირადი გამოკითხვები</small></div><i>›</i></button>'+h}catch(e){}
 col.surveys.filter(function(s){return s.status==='draft'}).forEach(function(s){h=h.replace('onclick="S._svMode=\'results\';S._svId=\''+s.id+'\';S._svTab=\'stats\';render()">შედეგები ›','onclick="svEdit(\''+s.id+'\')">✏️ გახსნა ›')});
 return h};
/* პასუხის გაგზავნა: ანონიმურ პასუხს დრო არ აქვს — მხოლოდ გამოკითხვის დღე */
window.svSubmit=async function(id){var guard=hrCommunicationGuard(),survey=byId('surveys',id),employee=S.emp&&S.emp.id;
 if(!guard()||S._svSaving||!survey||survey.status!=='active'||!svFor(survey,employee))return;
 if(svDone(id,employee)){toast('უკვე გიპასუხია');return}
 var draft=S._svA||{},answered=survey.questions.filter(function(q){return String(draft[q.id]==null?'':draft[q.id]).trim()});
 if(survey.mandatory?answered.length!==survey.questions.length:!answered.length){toast(survey.mandatory?'უპასუხე ყველა კითხვას':'უპასუხეთ მინიმუმ ერთ კითხვას');return}
 var answers={};answered.forEach(function(q){answers[q.id]=draft[q.id]});
 var at=new Date().toISOString(),responseId=uid(),markerId=id+'_'+employee;S._svSaving=true;
 try{var saved=await commitHRWorkspace(['survdone','survresp'],function(db){
   var fresh=db.surveys.find(function(x){return x.id===id}),person=db.employees.find(function(e){return e.id===employee});
   if(!person||!fresh||fresh.status!=='active'||!(fresh.unit&&fresh.unit!=='all'?fresh.unit===person.unitId:exOf(fresh).indexOf(person.unitId)<0)||
    !!fresh.anon!==!!survey.anon||!!fresh.mandatory!==!!survey.mandatory||JSON.stringify(fresh.questions)!==JSON.stringify(survey.questions))throw Error('survey changed');
   if(db.survdone.some(function(x){return x.surveyId===id&&x.employeeId===employee}))return false;
   if(db.survdone.some(function(x){return x.id===markerId})||db.survresp.some(function(r){return r.id===responseId}))throw Error('response conflict');
   db.survdone.push(fresh.anon?{id:markerId,surveyId:id,employeeId:employee}:{id:markerId,surveyId:id,employeeId:employee,at:at});
   db.survresp.push(fresh.anon?{id:responseId,surveyId:id,answers:answers,anon:true,at:String(fresh.at||at).slice(0,10)}:{id:responseId,surveyId:id,answers:answers,employeeId:employee,at:at});
   return true},guard,[['surveys',id],['employees',employee],['survdone',markerId]]);
  if(guard()){S._svA=null;S._svMode=null;toast(saved?'✓ პასუხები გაიგზავნა':'უკვე გიპასუხია');render()}
 }catch(e){if(guard())toast('პასუხი ვერ შეინახა. ხელახლა სცადეთ.')}finally{S._svSaving=false}};
/* შედეგები: ანონიმურში დრო არ ჩანს; ცალკეული/ტექსტური პასუხები — მინიმუმ 3 პასუხის შემდეგ */
var _ac=svAnswerCard;window.svAnswerCard=function(s,r){var h=_ac(s,r);if(s.anon)h=h.replace(/<div class="small muted">[^<]*·[^<]*<\/div><\/div><span class="sv-achv">/,'</div><span class="sv-achv">');return h};
var _rs=svResults;window.svResults=function(id){var s=byId('surveys',id),h=_rs(id);if(!s||!s.anon)return h;var n=col.survresp.filter(function(r){return r.surveyId===id}).length;if(n>=SV_MIN)return h;
 var note='<div class="small muted">ანონიმურობისთვის ჩანს მინიმუმ '+SV_MIN+' პასუხის შემდეგ · ახლა: '+n+'</div>';
 return h.replace(/<div class="sv-alist">[\s\S]*?<\/div>(?=<div class="sv-foot">)/,'<div class="card empty">'+note+'</div>')};
var _qs=svQStats;window.svQStats=function(s,q,i,st){if(s.anon&&st.resp.length<SV_MIN)return i?'':'<div class="card sv-qstat"><b>📊 შედეგები</b><p class="small muted" style="margin:6px 0 0">ანონიმურობისთვის კითხვების შედეგები გამოჩნდება მინიმუმ '+SV_MIN+' პასუხის შემდეგ · ახლა: '+st.resp.length+'</p></div>';return _qs(s,q,i,st)};
var _ex=svExport;window.svExport=function(id){var s=byId('surveys',id);if(s&&s.anon&&col.survresp.filter(function(r){return r.surveyId===id}).length<SV_MIN){toast('ექსპორტი — მინიმუმ '+SV_MIN+' პასუხის შემდეგ');return}return _ex(id)};
var st=document.createElement('style');st.textContent='.gm-svt{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:12px;border:1px solid #E4E2EE;border-radius:14px;background:#fff;margin:0 0 8px;cursor:pointer}.gm-svt>span{font-size:24px}.gm-svt>div{flex:1;min-width:0}.gm-svt b{display:block;font-size:15px}.gm-svt small{color:#6B6A78;font-size:13px}.gm-svt i{font-style:normal;color:#7C3AED;font-weight:800}'+
 '.gm-svx{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.gm-svx-c{border:1px solid #E4E2EE;background:#fff;border-radius:999px;padding:6px 10px;font-size:13px;cursor:pointer}.gm-svx-c.on{background:#FEE2E2;border-color:#F87171;color:#991B1B;font-weight:700}'+
 '.gm-svcnt{margin-top:10px;padding:9px 11px;border-radius:12px;background:#EDE9FE;color:#4C1D95;font-size:14px}.gm-svprev{margin:0 0 10px;padding:10px 12px;border-radius:12px;background:#FEF3C7;color:#92400E;font-weight:700;font-size:14px}';document.head.appendChild(st);
try{if(S&&S.view==='surveys')render()}catch(e){}
}catch(e){console.warn('cg242 surveys',e)}})()})();

/* 2026-12-17 (cg243): გამოკითხვის შედეგები — კომპაქტური ცხრილი: პასუხები უჯრებში, ტოპი წინ, უჯრა ივსება პროცენტით
   (მწვანე → ყვითელი → წითელი), დაჭერით ქვემოთ ჩანს რამდენმა აირჩია; ტექსტური პასუხები ცალკე (კომპიუტერზე მარჯვნივ). */
;(function(){var tries=0;(function boot(){if(typeof svResults!=='function'||typeof svStats!=='function'){if(++tries<200)setTimeout(boot,100);return}try{
var MIN=3,prev=window.svResults;
function rows(s,q,resp){var ans=resp.map(function(r){return r.answers&&r.answers[q.id]}).filter(function(v){return v!=null&&v!==''}),n=ans.length;
 var opts=q.type==='yesno'?[['yes','კი'],['no','არა']]:(q.options||[]).map(function(o,i){return [String(i),o]});
 var list=opts.map(function(o){var c=ans.filter(function(a){return String(a)===o[0]}).length;return{k:o[0],t:o[1],c:c,p:n?Math.round(c/n*100):0}});
 list.sort(function(a,b){return b.c-a.c});
 var nz=list.filter(function(x){return x.c>0}),k=nz.length;
 list.forEach(function(x){if(!x.c){x.col='z';return}var i=nz.findIndex(function(y){return y.c===x.c});x.col=i===0?'g':(k>=3&&x.c===nz[k-1].c)?'r':i===1?'y':'o'});
 return{n:n,list:list}}
window.svCell=function(key){S._svCell=S._svCell===key?null:key;render()};
window.svResults=function(id){var s=byId('surveys',id);if(!s)return '<div class="card empty">ვერ მოიძებნა</div>';
 if(S._svTab==='answers'&&!s.anon)return prev(id);
 var st=svStats(s),resp=st.resp,few=s.anon&&resp.length<MIN;
 var choice=s.questions.filter(function(q){return q.type!=='text'}),texts=s.questions.filter(function(q){return q.type==='text'});
 var maxc=Math.max(2,choice.reduce(function(m,q){return Math.max(m,q.type==='yesno'?2:(q.options||[]).length)},0));
 var head='<div class="gm-sr-top"><div class="gm-sr-tt"><button class="gm-sr-back" onclick="S._svMode=null;S._svCell=null;render()">← გამოკითხვები</button><h1>'+esc(s.title)+'</h1><div class="gm-sr-chips"><span class="gm-sr-chip v">'+(s.anon?'🛡 ანონიმური':'👤 სახელობითი')+'</span><span class="gm-sr-chip '+(s.status==='active'?'ok':'')+'">'+(s.status==='active'?'● მიმდინარე':'მონახაზი')+'</span></div></div>'+
  '<div class="gm-sr-stats"><div><b>'+st.total+'</b><small>მიმღები</small></div><div><b>'+st.answered+'</b><small>შეავსო · '+st.pct+'%</small></div><div><b>'+st.pending+'</b><small>დარჩა</small></div></div>'+
  '<div class="gm-sr-bar"><i style="width:'+st.pct+'%"></i></div>'+
  '<div class="gm-sr-btns">'+(st.pending&&s.status==='active'?'<button class="btn sm" onclick="svRemind(\''+id+'\')">🔔 შეხსენება · '+st.pending+'</button>':'')+'<button class="btn sm" onclick="svExport(\''+id+'\')">⬇ Excel</button>'+(s.anon&&s.status==='active'?'<button class="btn sm" onclick="svShare(\''+id+'\')">🔗 გაზიარება'+(s.share?' ✓':'')+'</button>':'')+(!s.anon?'<button class="btn sm" onclick="S._svTab=\'answers\';render()">👤 პასუხები სახელებით</button>':'')+'<button class="btn sm danger" onclick="svDelete(\''+id+'\')">წაშლა</button></div></div>';
 var table;
 if(few)table='<div class="gm-sr-card gm-sr-few">🛡 ანონიმურობისთვის შედეგები გამოჩნდება მინიმუმ '+MIN+' პასუხის შემდეგ · ახლა: '+resp.length+'</div>';
 else if(!choice.length)table='';
 else{var hdr='<tr class="gm-sr-h"><td>კითხვა</td>'+Array.from({length:maxc},function(_,i){return '<td>'+(i?i+1:'🥇 ტოპი')+'</td>'}).join('')+'</tr>';
  var body=choice.map(function(q){var R=rows(s,q,resp),qi=s.questions.indexOf(q)+1;
   var cells=R.list.map(function(x){var key=q.id+'|'+x.k,on=S._svCell===key;
    return '<td class="gm-sr-c '+x.col+(on?' on':'')+'" onclick="svCell(\''+key+'\')"><i style="width:'+x.p+'%"></i><span>'+esc(x.t)+'<b>'+x.p+'%</b>'+(on?'<em>'+x.c+' ადამიანი</em>':'')+'</span></td>'}).join('');
   for(var j=R.list.length;j<maxc;j++)cells+='<td></td>';
   return '<tr><td class="gm-sr-q"><span>'+qi+'.</span> '+esc(q.text)+'<small>'+R.n+' პასუხი</small></td>'+cells+'</tr>'}).join('');
  table='<div class="gm-sr-card"><div class="gm-sr-scroll"><table class="gm-sr-t" style="--c:'+maxc+'">'+hdr+body+'</table></div><div class="gm-sr-leg"><span><i style="background:#639922"></i>ყველაზე მეტი</span><span><i style="background:#EF9F27"></i>საშუალო</span><span><i style="background:#E24B4A"></i>ყველაზე ნაკლები</span><span>დააჭირე უჯრას — ნახავ რამდენმა აირჩია</span></div></div>'}
 var side=texts.map(function(q){var qi=s.questions.indexOf(q)+1,tx=resp.map(function(r){return r.answers&&r.answers[q.id]}).filter(function(t){return t&&String(t).trim()});
  return '<div class="gm-sr-card gm-sr-txt"><div class="gm-sr-th">💬 '+qi+'. '+esc(q.text)+' <span>· '+tx.length+'</span></div>'+(few?'<div class="gm-sr-q2">ჩანს მინიმუმ '+MIN+' პასუხის შემდეგ</div>':tx.length?tx.slice(0,3).map(function(t){return '<div class="gm-sr-quote">„'+esc(t)+'“</div>'}).join('')+(tx.length>3?'<button class="gm-sr-all" onclick="svAllText(\''+id+'\',\''+q.id+'\')">ყველა '+tx.length+' პასუხი ›</button>':''):'<div class="gm-sr-q2">ტექსტური პასუხი ჯერ არ არის</div>')+'</div>'}).join('');
 return '<div class="gm-sr">'+head+'<div class="gm-sr-grid'+(side&&table?'':' one')+'"><div>'+table+'</div>'+(side?'<div>'+side+'</div>':'')+'</div></div>'};

/* გაზიარება: მხოლოდ ანონიმური გამოკითხვა. ბმულის კოდი ინახება მხოლოდ sha256-ით (თანამშრომლებს ვერ ექნებათ ბმული) */
async function svHash(t){var b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,'0')}).join('')}
async function svSetShare(id,on){var s=byId('surveys',id),actor=S.emp&&S.emp.id,allowed=hrCommunicationGuard();if(!s||!s.anon||s.status!=='active'||!svAdm())return null;
 var guard=function(){return allowed()&&svAdm()},tok=null,share=null;
 if(on){var a=new Uint8Array(24);crypto.getRandomValues(a);tok=btoa(String.fromCharCode.apply(null,a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');share={h:await svHash(tok),at:new Date().toISOString(),by:actor}}
 await commitHRWorkspace(['surveys'],function(db){var i=db.surveys.findIndex(function(v){return v.id===id});if(i<0||!db.surveys[i].anon)throw Error('no survey');var r=Object.assign({},db.surveys[i]);if(share)r.share=share;else delete r.share;db.surveys[i]=r;return true},guard,[['surveys',id]]);
 return tok}
window.svShareCopy=function(){var i=document.getElementById('gmShareUrl');if(!i)return;var u=i.value;try{if(navigator.share){navigator.share({title:'გამოკითხვის შედეგები',url:u}).catch(function(){});return}}catch(e){}
 (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){toast('✓ ბმული დაკოპირდა')},function(){i.select();try{document.execCommand('copy');toast('✓ ბმული დაკოპირდა')}catch(e){}})};
window.svShareNew=async function(id){try{var t=await svSetShare(id,true);if(!t)return;openModal('<h2 style="margin:0 0 6px">🔗 გაზიარების ბმული</h2><p class="small muted" style="margin:0 0 10px">ვისაც ეს ბმული ექნება, ნახავს შედეგებს შესვლის გარეშე — მხოლოდ სანახავად, სახელების, ობიექტების და დროის გარეშე. ბმული მხოლოდ ახლა ჩანს: დააკოპირე ან გააზიარე.</p><input id="gmShareUrl" class="sv-in" readonly value="'+location.origin+'/hr-share/'+t+'" onclick="this.select()"><div style="display:flex;gap:8px;margin-top:10px"><button class="btn primary" style="flex:1" onclick="svShareCopy()">📤 გაზიარება / კოპირება</button><button class="btn" onclick="closeModal();render()">დახურვა</button></div>');render()}catch(e){toast('ბმული ვერ შეიქმნა. ხელახლა სცადეთ.')}};
window.svShareOff=async function(id){try{await svSetShare(id,false);closeModal();toast('გაზიარება გამოირთო — ძველი ბმული აღარ მუშაობს');render()}catch(e){toast('ვერ გამოირთო. ხელახლა სცადეთ.')}};
window.svShare=function(id){var s=byId('surveys',id);if(!s||!s.anon){toast('გაზიარება მხოლოდ ანონიმურ გამოკითხვაზეა');return}
 if(!s.share)return svShareNew(id);
 openModal('<h2 style="margin:0 0 6px">🔗 გაზიარება ჩართულია</h2><p class="small muted" style="margin:0 0 12px">უსაფრთხოებისთვის ძველი ბმული აღარ ჩანს. ახალი ბმულის შექმნისას ძველი გაითიშება.</p><div style="display:flex;flex-direction:column;gap:8px"><button class="btn primary" onclick="svShareNew(\''+id+'\')">🔗 ახალი ბმული</button><button class="btn danger" onclick="svShareOff(\''+id+'\')">გაზიარების გამორთვა</button><button class="btn" onclick="closeModal()">დახურვა</button></div>')};
var st=document.createElement('style');st.textContent=
'.gm-sr{max-width:1280px}.gm-sr-top{background:#fff;border:1px solid #E4E2EE;border-radius:14px;padding:12px 14px;display:grid;grid-template-columns:1fr;gap:10px}'+
'.gm-sr-back{border:0;background:none;color:#6B6A78;font-size:13px;padding:0;cursor:pointer}.gm-sr-tt h1{font-size:18px;margin:2px 0 6px;line-height:1.3}'+
'.gm-sr-chips{display:flex;gap:6px;flex-wrap:wrap}.gm-sr-chip{font-size:12px;padding:2px 9px;border-radius:7px;background:#F1F0F5;color:#5B5A68}.gm-sr-chip.v{background:#EEEDFE;color:#3C3489}.gm-sr-chip.ok{background:#EAF3DE;color:#27500A}'+
'.gm-sr-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.gm-sr-stats>div{background:#F6F5FA;border-radius:10px;padding:6px 10px}.gm-sr-stats b{display:block;font-size:19px}.gm-sr-stats small{font-size:12px;color:#6B6A78}'+
'.gm-sr-bar{height:6px;background:#ECEAF3;border-radius:3px;overflow:hidden}.gm-sr-bar i{display:block;height:100%;background:#639922}.gm-sr-btns{display:flex;gap:6px;flex-wrap:wrap}'+
'.gm-sr-grid{display:grid;grid-template-columns:1fr;gap:10px;margin-top:10px}.gm-sr-card{background:#fff;border:1px solid #E4E2EE;border-radius:14px;padding:10px;margin-bottom:10px}.gm-sr-few{color:#5B5A68;font-size:14px;padding:14px}'+
'.gm-sr-scroll{overflow-x:auto}.gm-sr-t{width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;min-width:calc(110px + var(--c) * 74px)}'+
'.gm-sr-h td{font-size:11px;color:#8A8996;text-align:center}.gm-sr-h td:first-child{text-align:left;width:28%}'+
'.gm-sr-q{font-size:12.5px;line-height:1.3;padding-right:6px;vertical-align:middle}.gm-sr-q span{color:#534AB7;font-weight:700}.gm-sr-q small{display:block;color:#8A8996;font-size:11px;margin-top:2px}'+
'.gm-sr-c{position:relative;border-radius:8px;padding:7px 4px;text-align:center;font-size:11.5px;line-height:1.25;background:#F1F0F5;overflow:hidden;cursor:pointer;vertical-align:middle;word-break:break-word}'+
'.gm-sr-c>i{position:absolute;left:0;top:0;bottom:0}.gm-sr-c>span{position:relative}.gm-sr-c b{display:block;font-size:13px;margin-top:2px}.gm-sr-c em{display:block;font-style:normal;font-size:11px;font-weight:700;margin-top:3px;color:#2C2C2A}'+
'.gm-sr-c.g>i{background:#97C459}.gm-sr-c.y>i{background:#FAC775}.gm-sr-c.o>i{background:#F0997B}.gm-sr-c.r>i{background:#F09595}.gm-sr-c.z{color:#8A8996}.gm-sr-c.on{outline:2px solid #534AB7;outline-offset:-2px}'+
'.gm-sr-leg{display:flex;gap:12px;flex-wrap:wrap;font-size:11.5px;color:#6B6A78;margin:6px 4px 0}.gm-sr-leg i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:4px}'+
'.gm-sr-th{font-weight:700;font-size:14px;line-height:1.35;margin-bottom:8px}.gm-sr-th span{color:#8A8996;font-weight:400}.gm-sr-quote{border-left:2px solid #AFA9EC;padding:4px 10px;margin-bottom:8px;font-size:13px;color:#3D3C48;line-height:1.45}'+
'.gm-sr-q2{color:#8A8996;font-size:13px}.gm-sr-all{border:0;background:none;color:#534AB7;font-weight:700;font-size:13px;padding:0;cursor:pointer}'+
'@media(min-width:900px){.gm-sr-top{grid-template-columns:minmax(0,1fr) auto auto;align-items:center}.gm-sr-stats{grid-template-columns:repeat(3,96px)}.gm-sr-bar{grid-column:1/-1;order:5}.gm-sr-btns{flex-direction:column}.gm-sr-grid{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}.gm-sr-grid.one{grid-template-columns:1fr}.gm-sr-q{font-size:13.5px}.gm-sr-c{font-size:12.5px;padding:9px 6px}.gm-sr-c b{font-size:15px}}';
document.head.appendChild(st);
try{if(S&&S.view==='surveys'&&S._svMode==='results')render()}catch(e){}
}catch(e){console.warn('cg243 results',e)}})()})();

;(function(){/* V-share (Claude, 2026-12-19): პრობლემის გვერდზე „Claude-ს გაზიარება“ — ტელეფონზე იხსნება გაზიარების ფანჯარა
   (სურათი + სრული ტექსტი), კომპიუტერზე ტექსტი კოპირდება და სურათიც ჩამოიტვირთება. */
function T(s){return String(s==null?'':s).replace(/\s+/g,' ').trim()}
function compose(det){var h=det.querySelector('.gm-bp-dh h1'),who=det.querySelector('.gm-bp-who'),st=det.querySelector('.gm-bp-dh .gm-bs');
 var L=[T(h&&h.textContent)+(st?' ('+T(st.textContent)+')':'')+' — giftoy.ge'];if(who)L.push(T(who.textContent));
 var ds=det.querySelector('.gm-bp-lbl+.gm-bmsg');if(ds)L.push('','აღწერა:',String(ds.textContent||'').trim());
 var kv=det.querySelectorAll('.gm-bugs-inf dt');if(kv.length){L.push('','დამატებითი ინფორმაცია:');[].forEach.call(kv,function(dt){var dd=dt.nextElementSibling;L.push('- '+T(dt.textContent).replace(/:$/,'')+': '+T(dd&&dd.textContent))})}
 var ms=det.querySelectorAll('.gm-bp-lbl~.gm-bmsg small');if(ms.length){L.push('','მიმოწერა:');[].forEach.call(ms,function(s){var b=s.parentNode;L.push('- '+T(s.textContent)+': '+T(String(b.textContent).replace(s.textContent,'')))})}
 var im=det.querySelector('.gm-bugs-shot img');if(im)L.push('','ეკრანის სურათი: '+im.src);
 L.push('','გთხოვ, ნახე და გაასწორე.');return{text:L.join('\n'),img:im?im.src:null,title:T(h&&h.textContent)}}
function toast2(m){try{if(typeof toast==='function')return toast(m)}catch(e){}try{alert(m)}catch(e){}}
function copy(t){if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t);return new Promise(function(ok,no){try{var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;top:-1000px';document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();ok()}catch(e){no(e)}})}
function share(btn){var det=btn.closest('.gm-bp-det');if(!det)return;var c=compose(det);btn.disabled=true;
 var done=function(){btn.disabled=false};
 var getFile=c.img?fetch(c.img,{credentials:'same-origin'}).then(function(r){return r.ok?r.blob():null}).then(function(b){return b?new File([b],(c.title||'problema').replace(/[^\w№ -]+/g,'').replace(/\s+/g,'-')+'.'+((b.type||'').indexOf('png')>-1?'png':'jpg'),{type:b.type||'image/jpeg'}):null}).catch(function(){return null}):Promise.resolve(null);
 getFile.then(function(f){
  var mob=/iPhone|iPad|Android/i.test(navigator.userAgent);
  if(navigator.share&&mob){var data={title:c.title,text:c.text};if(f&&navigator.canShare&&navigator.canShare({files:[f]}))data.files=[f];
   return navigator.share(data).catch(function(e){if(e&&e.name==='AbortError')return;return copy(c.text).then(function(){toast2('ტექსტი დაკოპირდა — ჩასვი Claude-ის ჩატში')})})}
  return copy(c.text).then(function(){if(f){var a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)}
   toast2('ტექსტი დაკოპირდა'+(f?', სურათი ჩამოიტვირთა':'')+' — ჩასვი Claude-ის ჩატში')})
 }).catch(function(){toast2('გაზიარება ვერ მოხერხდა')}).then(done)}
try{var st=document.createElement('style');st.textContent='.gm-bp-share{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:0 0 12px;height:48px;border-radius:14px;border:1px solid #d9cff9;background:#f4f0ff;color:#4c2fc7;font:inherit;font-size:15px;font-weight:700;cursor:pointer}.gm-bp-share svg{width:19px;height:19px}.gm-bp-share:disabled{opacity:.6}';document.head.appendChild(st)}catch(e){}
function add(){try{var det=document.querySelector('.gm-bp-det');if(!det||det.querySelector('.gm-bp-share'))return;var ref=det.querySelector('.gm-bp-lbl');if(!ref)return;
 var b=document.createElement('button');b.type='button';b.className='gm-bp-share';b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg><span>Claude-ს გაზიარება</span>';
 b.addEventListener('click',function(e){e.preventDefault();share(b)});ref.parentNode.insertBefore(b,ref)}catch(e){}}
function start(){try{new MutationObserver(add).observe(document.body,{childList:true,subtree:true})}catch(e){}add()}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();

;(function(){/* V52 (Claude, 2026-12-19, №4105): ძებნის ველი გადახატვისას ფოკუსს აღარ კარგავს — ტელეფონზე კლავიატურა აღარ იხურება
   და ასო-ასო აკრეფა ძებნას აღარ წყვეტს; გვერდის ადგილიც (scroll) იგივე რჩება. მუშაობს ყველა ძებნის/ტექსტის ველზე, რომელსაც render() ხელახლა ხატავს. */
if(window.__gmFoc)return;window.__gmFoc=1;
var px=null;
function proxy(){if(px&&px.isConnected)return px;px=document.createElement('input');px.type='text';px.setAttribute('aria-hidden','true');px.tabIndex=-1;
 px.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px;border:0;padding:0;pointer-events:none;z-index:-1';document.body.appendChild(px);return px}
function sig(el){if(!el||el.tagName!=='INPUT'&&el.tagName!=='TEXTAREA')return null;var t=(el.type||'text').toLowerCase();if(el.tagName==='INPUT'&&!/^(text|search|tel|email|number|)$/.test(t))return null;
 if(el===px)return null;return {id:el.id||'',ph:el.getAttribute('placeholder')||'',nm:el.getAttribute('name')||'',tag:el.tagName}}
function find(s){var c=[];if(s.id){var e=document.getElementById(s.id);if(e)return e}
 [].forEach.call(document.querySelectorAll(s.tag.toLowerCase()),function(e){if(e!==px&&(e.getAttribute('placeholder')||'')===s.ph&&(e.getAttribute('name')||'')===s.nm)c.push(e)});return c.length===1?c[0]:null}
function wrap(){var r=window.render;if(typeof r!=='function'||r.__gmFoc)return;
 var w=function(){var ae=document.activeElement,s=sig(ae),st,en,y=window.scrollY;
  if(s&&!ae.isConnected)s=null;
  if(s){try{st=ae.selectionStart;en=ae.selectionEnd}catch(e){}try{proxy().focus({preventScroll:true})}catch(e){}}
  var out=r.apply(this,arguments);
  if(s){var n=find(s);if(n){try{n.focus({preventScroll:true});if(st!=null)n.setSelectionRange(st,en)}catch(e){}}else{try{px.blur()}catch(e){}}
   try{if(Math.abs(window.scrollY-y)>2)window.scrollTo(window.scrollX,y)}catch(e){}}
  return out};
 w.__gmFoc=1;w.__orig=r;try{window.render=w}catch(e){}}
wrap();setInterval(wrap,1000);
})();

;(function(){/* ღილაკების სტატისტიკა (Claude, 2026-12-19): public/gm-track.js */try{if(window.__gmTrkL)return;window.__gmTrkL=1;var s=document.createElement('script');s.src='/gm-track.js?v=1';s.async=true;(document.head||document.documentElement).appendChild(s)}catch(e){}})();

;(function(){/* V54 (Claude, 2026-12-20): კვირის გრაფიკში ზედმეტად ნამუშევარი დრო — ცვლაზე „+1“ ნიშანი და დაჭერით ჩამოშლილი დეტალები
   (რომლიდან რომლამდე, რამდენი საათი, დადასტურებული / დასადასტურებელი). მონაცემი: ავტომატური ზეგანაკვეთურის განაცხადები (type:'overtime'). */
if(window.__gmOtW)return;window.__gmOtW=1;
function addCss(){if(document.getElementById('gm-ot-css'))return;var st=document.createElement('style');st.id='gm-ot-css';
 st.textContent='.gm-otp{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:999px;font-size:12px;font-weight:800;line-height:1.5;vertical-align:middle;color:#fff;background:#E67E22}'+
 '.gm-otp.ok{background:#2E7D32}'+
 '.gm-otr{margin:-2px 0 8px 66px;border:1px solid #F3C99A;background:#FFF9F2;border-radius:14px;font-size:13px;overflow:hidden;cursor:pointer;-webkit-tap-highlight-color:transparent}'+
 '.gm-otr.ok{border-color:#B9DFC1;background:#F3FAF4}'+
 '.gm-otb{display:flex;align-items:center;gap:8px;padding:9px 12px}.gm-otb b{color:#C0560B}.gm-otr.ok .gm-otb b{color:#1B5E20}'+
 '.gm-ots{margin-left:auto;font-size:11.5px;font-weight:700;border-radius:999px;padding:2px 9px;background:#FFF4DC;color:#92400E;white-space:nowrap}.gm-otr.ok .gm-ots{background:#E7F4EA;color:#1B5E20}'+
 '.gm-otb i{font-style:normal;transition:transform .2s;color:#8A8399}.gm-otr.open .gm-otb i{transform:rotate(180deg)}'+
 '.gm-otd{display:none;padding:0 12px 10px}.gm-otr.open .gm-otd{display:block}'+
 '.gm-otl{border-top:1px dashed #EADBC8;padding-top:8px;margin-top:6px;line-height:1.5}.gm-otl:first-child{border-top:0;margin-top:0;padding-top:0}'+
 '.gm-otl .t{font-weight:700}.gm-otl .m{color:#77708A;font-size:12px}'+
 '.gm-otl button{margin-top:6px;border:1px solid #D8CCF2;background:#fff;color:#5B3FC4;border-radius:10px;padding:6px 10px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}'+
 '.gm-ott{margin:6px 0 2px;padding:9px 12px;border-radius:12px;background:#FFF9F2;border:1px solid #F3C99A;font-size:13px}.gm-ott b{color:#C0560B}';
 (document.head||document.documentElement).appendChild(st)}
function esc2(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function hrs(h){h=Math.round((+h||0)*100)/100;return String(h)}
function list(eid,d){try{return (col.applications||[]).filter(function(a){return a&&a.type==='overtime'&&a.employeeId===eid&&a.from===d&&(a.status==='pending'||a.status==='approved')})}catch(e){return[]}}
function mgr(){try{return typeof isMgr==='function'&&isMgr()}catch(e){return false}}
function rate(){try{return (typeof settings==='function'&&settings().overtimeRate)||1.25}catch(e){return 1.25}}
function detail(L){var tot=0,allOk=true;L.forEach(function(a){tot+=+a.hours||0;if(a.status!=='approved')allOk=false});var cls=allOk?'ok':'wait';
 var lines=L.map(function(a){var ok=a.status==='approved';var why=String(a.reason||'').replace(/^ცვლის გარეთ მუშაობა\s*·\s*/,'').replace(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/g,'$1 → $2');
  return '<div class="gm-otl"><div class="t">'+(why?esc2(why):'ზედმეტად')+'</div><div class="m">+'+hrs(a.hours)+' სთ × '+rate()+' · '+(ok?'დადასტურებული':'დასადასტურებელი')+'</div>'+
   (mgr()?'<button type="button" onclick="event.stopPropagation();appModal(\''+esc2(a.id)+'\')">'+(ok?'გახსნა':'გახსნა / დადასტურება')+'</button>':'')+'</div>'}).join('');
 return {tot:tot,cls:cls,badge:'<span class="gm-otp '+cls+'">+'+hrs(tot)+'</span>',
  block:'<div class="gm-otr '+cls+'" onclick="this.classList.toggle(\'open\')"><div class="gm-otb"><span>⏱ ზედმეტად იმუშავა: <b>+'+hrs(tot)+' სთ</b></span><span class="gm-ots">'+(allOk?'დადასტურებული':'დასადასტურებელი')+'</span><i>▾</i></div><div class="gm-otd">'+lines+'</div></div>'}}
function inject(html){
 try{if(typeof html!=='string'||html.indexOf('<section class="sg-card card">')<0)return html;addCss();
  var ws=S.week||weekStart(todayISO());var days=[0,1,2,3,4,5,6].map(function(i){return addDays(ws,i)});
  var byName={};(activeEmps()||[]).forEach(function(e){byName[esc2(empName(e))]=e;try{byName[esc(empName(e))]=e}catch(x){}});
  var parts=html.split('<section class="sg-card card">');
  for(var i=1;i<parts.length;i++){var c=parts[i];var nm=(c.match(/<div class="sg-hn"><strong>([\s\S]*?)<\/strong>/)||[])[1];var e=nm!=null?byName[nm]:null;if(!e)continue;
   var rows=c.split('<div class="sg-r ');if(rows.length!==8)continue;var wt=0,wok=0,wwait=0;
   for(var j=1;j<=7;j++){var L=list(e.id,days[j-1]);if(!L.length)continue;var D=detail(L);wt+=D.tot;L.forEach(function(a){if(a.status==='approved')wok+=+a.hours||0;else wwait+=+a.hours||0});
    var seg=rows[j];var p=seg.indexOf('</strong>');if(p>0)seg=seg.slice(0,p+9)+D.badge+seg.slice(p+9);
    if(j<7)seg=seg+D.block;
    else{var q=seg.indexOf('</div><div class="sg-warn"');if(q<0)q=seg.lastIndexOf('</div></section>');if(q<0)q=seg.lastIndexOf('</div>');if(q>=0)seg=seg.slice(0,q)+D.block+seg.slice(q)}
    rows[j]=seg}
   c=rows.join('<div class="sg-r ');
   if(wt>0){var tl='<div class="gm-ott">⏱ ამ კვირაში ზედმეტად: <b>+'+hrs(wt)+' სთ</b> · დადასტურებული '+hrs(wok)+' · დასადასტურებელი '+hrs(wwait)+'</div>';var z=c.lastIndexOf('</section>');if(z>=0)c=c.slice(0,z)+tl+c.slice(z)}
   parts[i]=c}
  return parts.join('<section class="sg-card card">')}catch(x){return html}}
function wrap(){try{if(typeof schedulesView!=='function'||schedulesView.__gmOt)return;var o=schedulesView;var w=function(){return inject(o.apply(this,arguments))};w.__gmOt=1;schedulesView=w}catch(e){}}
wrap();setInterval(wrap,1500);
})();

;(function(){/* V55 (Claude, 2026-12-22): ცვლის სხვა დღეზე გადატანა — კოლეგის გარეშე, მხოლოდ მენეჯერის დადასტურებით.
   წესები: ძველ დღეს იმავე ცვლაში (დილა/საღამო) ერთი მაინც უნდა დარჩეს; დამატებითი ცვლის მოხსნა დაფარვას არ ცვლის;
   ახალ დღეს თანამშრომელს არცერთი ცვლა არ უნდა ჰქონდეს (ძირითადი ცვლის დღე — აკრძალულია); საათები ირჩევა არსებული ცვლის ტიპებიდან.
   ჩანაწერი: swaps {kind:'move', fromId=toId=თანამშრომელი, status:'pending', deadline:null} — ავტომატურად არასდროს დადასტურდება. */
if(window.__gmMv)return;window.__gmMv=1;
var LAB={sun:'დილა',moon:'საღამო',plus:'დამატებითი',rest:'დასვენება'};
function E(s){try{return esc(s)}catch(e){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}}
function sc(id){try{return byId('schedules',id)}catch(e){return null}}
function kindOf(sid){try{return shiftKind(sc(sid))[0]}catch(e){return 'sun'}}
function tmOf(sid){var s=sc(sid);return s?(s.start+'–'+s.end):''}
function labOf(sid){return (LAB[kindOf(sid)]||'ცვლა')+' '+tmOf(sid)}
function emp(id){try{return empOf(id)}catch(e){return null}}
function nm(id){try{return empName(emp(id))}catch(e){return ''}}
function un(u){try{return unitName(u)||'ობიექტი'}catch(e){return 'ობიექტი'}}
function away(id,d){try{return typeof wholeDayAway==='function'&&wholeDayAway(id,d)}catch(e){return false}}
function shOf(id,d){try{return shiftAt(id,d)}catch(e){return null}}
function unitOfSh(s){return s?(s.unitId||(emp(s.employeeId)||{}).unitId):null}
function dl(d){try{return DOWS[dow(d)]+' '+fmt(d).slice(0,5)}catch(e){return d}}
/* ობიექტზე ამ დღეს ცვლების რაოდენობა ტიპების მიხედვით (შვებულებაში მყოფის გარეშე) */
function slots(unit,d,exclude){var r={sun:0,moon:0,plus:0},who={sun:[],moon:[],plus:[]};
 (col.shifts||[]).forEach(function(s){if(s.date!==d||s.employeeId===exclude)return;if(unitOfSh(s)!==unit)return;if(away(s.employeeId,d))return;var k=kindOf(s.scheduleId);if(r[k]==null)return;r[k]++;who[k].push(nm(s.employeeId))});
 return {n:r,who:who}}
/* შემოწმება: {ok, errs[], oks[], warns[]} */
function check(w){var out={errs:[],oks:[],warns:[]};var a=shOf(w.fromId,w.dateA);
 if(!a){out.errs.push(dl(w.dateA)+': ამ დღეს ცვლა აღარ გაქვს');out.ok=false;return out}
 var unit=unitOfSh(a),k=kindOf(a.scheduleId),A=slots(unit,w.dateA,w.fromId);
 if(k==='plus'){out.oks.push(dl(w.dateA)+': დამატებითი ცვლა — დილა და საღამო არ იცვლება ('+A.n.sun+' / '+A.n.moon+')')}
 else if(A.n[k]<1){out.errs.push(dl(w.dateA)+': '+LAB[k]+'ს ცვლაში სხვა არავინ რჩება — ობიექტი დაუფარავი დარჩება')}
 else out.oks.push(dl(w.dateA)+': '+LAB[k]+'ს ცვლაში რჩება '+A.who[k].join(', '));
 if(!w.dateB)out.errs.push('აირჩიე ახალი დღე');
 else{if(w.dateB<todayISO())out.errs.push(dl(w.dateB)+': გასული დღეა');
  var b=shOf(w.fromId,w.dateB);if(b)out.errs.push(dl(w.dateB)+': უკვე გაქვს ცვლა ('+labOf(b.scheduleId)+') — ერთ დღეს ორი ცვლა არ იწერება');
  if(away(w.fromId,w.dateB))out.errs.push(dl(w.dateB)+': ამ დღეს დადასტურებული შვებულება/გაცდენა გაქვს');
  if(w.dateB===w.dateA)out.errs.push('ახალი დღე იგივეა');
  if(!b){var kb=kindOf(w.scheduleB),B=slots(unit,w.dateB,w.fromId);
   if(!w.scheduleB||!sc(w.scheduleB))out.errs.push('აირჩიე საათები');
   else if(kb!=='plus'&&B.n[kb]>=1)out.warns.push(dl(w.dateB)+': '+LAB[kb]+'ს ცვლაში უკვე '+B.n[kb]+' — '+B.who[kb].join(', ')+'. იქნება '+(B.n[kb]+1)+' ადამიანი');
   else if(kb==='plus'&&B.n.sun>=1&&B.n.moon>=1)out.warns.push(dl(w.dateB)+': ობიექტზე დილა და საღამო უკვე დაფარულია — იქნება მე-'+(B.n.sun+B.n.moon+B.n.plus+1)+' ადამიანი');
   if(!out.errs.length)out.oks.push(dl(w.dateB)+': თავისუფალი დღეა');}}
 out.ok=!out.errs.length;out.unit=unit;out.a=a;return out}
window.gmMvCheck=check;
function row(cls,ic,t){return '<div class="gm-mvk '+cls+'"><b>'+ic+'</b><span>'+E(t)+'</span></div>'}
function checksHtml(c){return c.errs.map(function(t){return row('bad','✕',t)}).join('')+c.warns.map(function(t){return row('warn','!',t)}).join('')+c.oks.map(function(t){return row('ok','✓',t)}).join('')}
function css(){if(document.getElementById('gm-mv-css'))return;var st=document.createElement('style');st.id='gm-mv-css';
 st.textContent='.gm-mvt{display:flex;gap:4px;background:#efeaf9;border-radius:12px;padding:4px;margin:10px 0 4px}.gm-mvt button{flex:1;border:0;background:transparent;border-radius:10px;padding:9px 6px;font:inherit;font-size:13px;color:#1f1b2d;cursor:pointer}.gm-mvt button.on{background:#fff;color:#5B3FC4;font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,.08)}'+
 '.gm-mvk{display:flex;gap:9px;border-radius:12px;padding:9px 11px;margin-top:6px;font-size:13px;font-weight:600;line-height:1.45}.gm-mvk b{width:14px;flex:none}.gm-mvk.ok{background:#f3faf4;color:#1b5e20}.gm-mvk.bad{background:#fff1f0;color:#b42318}.gm-mvk.warn{background:#fff8eb;color:#92400e}'+
 '.gm-mvh{font-size:12px;color:#77708a;margin-top:6px}.gm-mvs{width:100%;padding:11px 12px;border:1px solid #e2dcea;border-radius:12px;font:inherit;font-size:14px;background:#fff}'+
 '.gm-mvft{display:flex;gap:8px;align-items:stretch;margin:10px 0}.gm-mvft>div{flex:1;border-radius:12px;padding:10px}.gm-mvft .o{background:#fff1f0}.gm-mvft .n{background:#f3faf4}.gm-mvft small{display:block;font-weight:700;font-size:11.5px}.gm-mvft .o small{color:#b42318}.gm-mvft .n small{color:#1b5e20}';
 (document.head||document.documentElement).appendChild(st)}
function toggle(on){return '<div class="gm-mvt" id="gm-mvt"><button type="button" class="'+(on?'on':'')+'" onclick="if(S._sw){S._sw.mode=\'move\';gmSwR()}">სხვა დღეზე გადატანა</button><button type="button" class="'+(on?'':'on')+'" onclick="if(S._sw){S._sw.mode=null;gmSwR()}">კოლეგასთან გაცვლა</button></div>'}
function step(n,t){return '<div class="gsf-step"><span class="gsf-n">'+n+'</span><span class="gsf-t">'+t+'</span></div>'}
function lab(t){return '<div class="gsf-lab">'+t+'</div>'}
function moveHtml(){var me=S.emp,sw=S._sw,td=todayISO();
 var my=[];(col.shifts||[]).forEach(function(x){if(x.employeeId===me.id&&x.date>=td&&my.indexOf(x.date)<0)my.push(x.date)});my.sort();my=my.slice(0,28);
 if(!my.length)return '<div class="alert warn">მომავალი ცვლები არ გაქვს — გადასატანი არაფერია.</div>';
 if(!sw.d||my.indexOf(sw.d)<0)sw.d=my[0];
 var a=shOf(me.id,sw.d);
 var days=[];for(var i=0;i<=35;i++){var d=addDays(td,i);if(d===sw.d)continue;if(shOf(me.id,d)||away(me.id,d))continue;days.push(d)}
 if(!sw.nd||days.indexOf(sw.nd)<0)sw.nd=days[0]||'';
 var scs=(col.schedules||[]).filter(function(s){return s&&s.start&&s.end&&s.active!==false}).sort(function(x,y){return String(x.start).localeCompare(String(y.start))});
 if(!sw.ns||!sc(sw.ns))sw.ns=a?a.scheduleId:(scs[0]||{}).id;
 var w={fromId:me.id,dateA:sw.d,dateB:sw.nd,scheduleB:sw.ns},c=check(w);
 var h=step(1,'დღეები')+lab('ჩემი ცვლა, რომელსაც ვაგდებ / გადავიტან');
 h+='<select id="sw1" class="gm-mvs" onchange="S._sw.d=this.value;S._sw.nd=\'\';S._sw.ns=\'\';gmSwR()">'+my.map(function(d){var s=shOf(me.id,d);return '<option value="'+d+'"'+(d===sw.d?' selected':'')+'>'+E(dl(d)+' — '+(s?labOf(s.scheduleId):''))+'</option>'}).join('')+'</select>';
 h+=toggle(true)+'<div class="gm-mvh">ცვლას კოლეგა არ სჭირდება — გადადის შენს სხვა (თავისუფალ) დღეზე. დაადასტურებს მენეჯერი.</div>';
 h+=lab('ახალი დღე')+(days.length?'<select id="gm-mv-d" class="gm-mvs" onchange="S._sw.nd=this.value;gmSwR()">'+days.map(function(d){return '<option value="'+d+'"'+(d===sw.nd?' selected':'')+'>'+E(dl(d)+' — დასვენება')+'</option>'}).join('')+'</select>':'<div class="alert warn">უახლოეს 5 კვირაში თავისუფალი დღე არ გაქვს.</div>');
 h+=lab('საათები ახალ დღეზე')+'<select id="gm-mv-s" class="gm-mvs" onchange="S._sw.ns=this.value;gmSwR()">'+scs.map(function(s){return '<option value="'+E(s.id)+'"'+(s.id===sw.ns?' selected':'')+'>'+E((LAB[kindOf(s.id)]||'ცვლა')+' · '+s.start+'–'+s.end+(s.name?' · '+s.name:''))+'</option>'}).join('')+'</select>';
 h+=step(2,'ობიექტი')+'<div class="gsf-obj"><b>'+E(un(c.unit||me.unitId))+'</b></div>';
 h+=step(3,'შემოწმება')+checksHtml(c)+(c.ok?'<div class="gm-mvh">გაგზავნის შემდეგ ცვლა გადავა მხოლოდ მენეჯერის დადასტურებით.</div>':'<div class="gm-mvh" style="color:#b42318">გაგზავნა შეუძლებელია — ორივე დღე უნდა იყოს დაფარული.</div>');
 h+='<input type="hidden" id="sw2" value=""><input type="hidden" id="sw3" value="'+E(sw.nd||'')+'"><input type="hidden" id="sw4">';
 return h}
function post(){try{if(!S._sw||!S.emp||val('at')!=='swap')return;var f=document.getElementById('app-fields');if(!f)return;css();
  if(S._sw.mode==='move'){f.innerHTML=moveHtml();return}
  if(document.getElementById('gm-mvt'))return;var s1=document.getElementById('sw1');if(!s1)return;var box=s1.closest('.sw-sel')||s1;box.insertAdjacentHTML('afterend',toggle(false))}catch(e){}}
window.gmMvPost=post;
async function sendMove(){var sw=S._sw,me=S.emp;if(!sw||!me)return;
 if(window.__gmMvBusy)return;window.__gmMvBusy=1;
 try{var w={id:uid(),kind:'move',fromId:me.id,toId:me.id,dateA:sw.d,dateB:sw.nd,scheduleB:sw.ns,note:(val('ar')||val('sw4')||'').trim(),status:'pending',deadline:null,createdAt:new Date().toISOString()};
  var c=check(w);if(!c.ok){toast(c.errs[0]||'შეამოწმე ველები');return}
  if((col.swaps||[]).some(function(x){return x.kind==='move'&&x.fromId===me.id&&x.dateA===w.dateA&&(x.status==='pending')})){toast('ამ დღის გადატანა უკვე გაგზავნილია — ელოდება მენეჯერს');return}
  w.scheduleA=c.a.scheduleId;w.unitId=c.unit;w.warn=c.warns;w.history=[H('გადატანის მოთხოვნა გაიგზავნა მენეჯერთან')];
  await dbSet('swaps',w.id,w);
  var mgr=(emp(me.id)||{}).managerId,tos=mgr?[mgr]:(col.users||[]).filter(function(u){return u.role==='admin'&&u.employeeId}).map(function(u){return u.employeeId});
  var txt=nm(me.id)+' ითხოვს ცვლის გადატანას: '+dl(w.dateA)+' ('+labOf(w.scheduleA)+') → '+dl(w.dateB)+' ('+labOf(w.scheduleB)+'), '+un(w.unitId)+(c.warns.length?' · ⚠ '+c.warns[0]:'')+' — საჭიროა შენი დადასტურება';
  for(var i=0;i<tos.length;i++){try{S._noSms=true;await notify(tos[i],txt,'warn',{swapId:w.id})}catch(e){}finally{S._noSms=false}}
  try{await audit('swap.move',nm(me.id)+' '+w.dateA+' → '+w.dateB)}catch(e){}
  try{closeModal()}catch(e){}toast('გადატანის მოთხოვნა გაეგზავნა მენეჯერს')}
 finally{window.__gmMvBusy=0}}
window.gmMvSend=sendMove;
async function decideMove(w,st){if(!w||w.status!=='pending'){toast('მოთხოვნა უკვე შეიცვალა');return}
 if(!isMgr()||w.fromId===S.emp.id){toast('საკუთარ მოთხოვნას ვერ დაადასტურებ');return}
 if(st==='approved'){var c=check(w);if(!c.ok){toast('ვერ დადასტურდება: '+c.errs[0]);return}
  var a=c.a,row={employeeId:w.fromId,date:w.dateB,scheduleId:w.scheduleB,moveId:w.id,moveFrom:w.dateA};if(a.unitId)row.unitId=a.unitId;
  await dbSet('shifts',uid(),row);
  await dbDel('shifts',a.id)}
 var stl=(typeof SWAP_ST!=='undefined'&&SWAP_ST[st])?SWAP_ST[st][0]:st;
 await dbSet('swaps',w.id,Object.assign({},w,{status:st,decidedBy:S.emp.id,decidedAt:new Date().toISOString(),history:(w.history||[]).concat([H(stl)])}));
 try{S._noSms=true;await notify(w.fromId,'ცვლის გადატანა '+dl(w.dateA)+' → '+dl(w.dateB)+': '+stl,st==='approved'?'ok':'bad')}catch(e){}finally{S._noSms=false}
 try{await audit('swap.move.'+st,nm(w.fromId)+' '+w.dateA+' → '+w.dateB)}catch(e){}
 toast(stl)}
window.gmMvDecide=async function(id,st){var w=null;try{w=byId('swaps',id)}catch(e){}if(window.__gmMvD)return;window.__gmMvD=1;try{await decideMove(w,st);try{if(S.modal)closeModal()}catch(e){}}finally{window.__gmMvD=0}};
window.gmMvCancel=async function(id){var w=byId('swaps',id);if(!w||w.status!=='pending'||w.fromId!==S.emp.id)return;await dbSet('swaps',id,Object.assign({},w,{status:'cancelled',history:(w.history||[]).concat([H('გაუქმდა თანამშრომლის მიერ')])}));try{closeModal()}catch(e){}toast('გაუქმდა')};
function stPill(w){var st=(typeof SWAP_ST!=='undefined'&&SWAP_ST[w.status])||[w.status,'n'];return '<span class="pill '+st[1]+'">'+E(st[0])+'</span>'}
function ft(w){return '<div class="gm-mvft"><div class="o"><small>მოიხსნება</small><b>'+E(dl(w.dateA))+'</b><div>'+E(labOf(w.scheduleA))+'</div></div><div style="flex:none;display:grid;place-items:center;color:#77708a">→</div><div class="n"><small>ჩაიწერება</small><b>'+E(dl(w.dateB))+'</b><div>'+E(labOf(w.scheduleB))+'</div></div></div>'}
function canAct(w){try{return w.status==='pending'&&isMgr()&&w.fromId!==S.emp.id}catch(e){return false}}
function card(w){css();return '<article class="rq-c" onclick="viewSwap(\''+w.id+'\')"><div class="rq-h"><strong>ცვლის გადატანა</strong>'+stPill(w)+'</div><div class="rq-r"><b>'+E(nm(w.fromId))+'</b></div><div class="rq-r"><span>'+E(un(w.unitId||(emp(w.fromId)||{}).unitId))+'</span></div>'+ft(w)+
 (canAct(w)?'<div class="actions" style="display:flex;gap:6px"><button class="btn sm primary" onclick="event.stopPropagation();gmMvDecide(\''+w.id+'\',\'approved\')">დადასტურება</button><button class="btn sm danger" onclick="event.stopPropagation();gmMvDecide(\''+w.id+'\',\'rejected\')">უარყოფა</button></div>':'')+'</article>'}
function view(w){css();var c=w.status==='pending'?check(w):null;
 openModal('<h2>ცვლის გადატანა '+stPill(w)+'</h2><p><b>'+E(nm(w.fromId))+'</b> · '+E(un(w.unitId))+'</p>'+ft(w)+(w.note?'<p class="small">კომენტარი: '+E(w.note)+'</p>':'')+
  (c?checksHtml(c):'')+'<h3 style="margin-top:12px">ისტორია</h3><div class="list">'+(w.history||[]).map(function(h){return '<div class="item"><div><div class="small">'+E(h.text)+'</div><div class="small muted">'+E(h.byName||'')+' · '+E(String(h.at||'').slice(0,16).replace('T',' '))+'</div></div></div>'}).join('')+'</div>'+
  '<div class="row" style="margin-top:12px;gap:8px">'+(canAct(w)?'<button class="btn primary" '+(c&&!c.ok?'disabled':'')+' onclick="gmMvDecide(\''+w.id+'\',\'approved\')">დადასტურება</button><button class="btn danger" onclick="gmMvDecide(\''+w.id+'\',\'rejected\')">უარყოფა</button>':'')+
  (w.status==='pending'&&w.fromId===S.emp.id?'<button class="btn danger" onclick="gmMvCancel(\''+w.id+'\')">გაუქმება</button>':'')+'<button class="btn" onclick="closeModal()">დახურვა</button></div>')}
function isMv(w){return !!(w&&w.kind==='move')}
var WR={};function cap(k){WR[k]=(WR[k]||0)+1;return WR[k]<=6}
function install(){try{
 if(typeof sendSwap==='function'&&!sendSwap.__gmMv&&cap('sendSwap')){var o1=sendSwap,f1=function(){if(S._sw&&S._sw.mode==='move'&&val('at')==='swap')return sendMove();return o1.apply(this,arguments)};f1.__gmMv=1;window.sendSwap=f1;try{sendSwap=f1}catch(e){}}
 if(typeof decideSwap==='function'&&!decideSwap.__gmMv&&cap('decideSwap')){var o2=decideSwap,f2=async function(id,st,auto){var w=null;try{w=byId('swaps',id)}catch(e){}if(isMv(w)){if(auto)return;return window.gmMvDecide(id,st)}return o2.apply(this,arguments)};f2.__gmMv=1;window.decideSwap=f2;try{decideSwap=f2}catch(e){}}
 if(typeof viewSwap==='function'&&!viewSwap.__gmMv&&cap('viewSwap')){var o3=viewSwap,f3=function(id){var w=null;try{w=byId('swaps',id)}catch(e){}if(isMv(w))return view(w);return o3.apply(this,arguments)};f3.__gmMv=1;window.viewSwap=f3;try{viewSwap=f3}catch(e){}}
 if(typeof rqSwapCard==='function'&&!rqSwapCard.__gmMv&&cap('rqSwapCard')){var o4=rqSwapCard,f4=function(w){if(isMv(w))return card(w);return o4.apply(this,arguments)};f4.__gmMv=1;window.rqSwapCard=f4;try{rqSwapCard=f4}catch(e){}}
 if(typeof swapDetails==='function'&&!swapDetails.__gmMv&&cap('swapDetails')){var o5=swapDetails,f5=function(w){if(isMv(w))return un(w.unitId)+' · გადატანა: '+dl(w.dateA)+' ('+labOf(w.scheduleA)+') → '+dl(w.dateB)+' ('+labOf(w.scheduleB)+')';return o5.apply(this,arguments)};f5.__gmMv=1;window.swapDetails=f5;try{swapDetails=f5}catch(e){}}
 if(typeof swapPreview==='function'&&!swapPreview.__gmMv&&cap('swapPreview')){var o6=swapPreview,f6=function(w){if(isMv(w)){var c=check(w);return {a:c.a||null,b:null,issues:c.ok?[]:[w.dateA]}}return o6.apply(this,arguments)};f6.__gmMv=1;window.swapPreview=f6;try{swapPreview=f6}catch(e){}}
 if(typeof swapDay==='function'&&!swapDay.__gmMv&&cap('swapDay')){var o7=swapDay,f7=function(){var r=o7.apply(this,arguments);post();return r};f7.__gmMv=1;f7.__gsf2=swapDay.__gsf2;f7.__gsf=swapDay.__gsf;window.swapDay=f7;try{swapDay=f7}catch(e){}}
 if(typeof window.gmSwR==='function'&&!window.gmSwR.__gmMv&&cap('gmSwR')){var o8=window.gmSwR,f8=function(){var r=o8.apply(this,arguments);post();return r};f8.__gmMv=1;window.gmSwR=f8}
}catch(e){}}
install();setInterval(install,1500);
})();
