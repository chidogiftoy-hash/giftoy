(function(){var H=String.fromCharCode(173),V=/[აეიოუ]/,G=/[ა-ჰ]/,R=/[ა-ჰ]{9,}/g,T=/[ა-ჰ]{9,}/;
function hy(w){if(w.indexOf(H)>-1)return w;var o="",i;for(i=0;i<w.length;i++){o+=w.charAt(i);if(i>=2&&i<w.length-3&&V.test(w.charAt(i))&&G.test(w.charAt(i+1))&&!V.test(w.charAt(i+1)))o+=H}return o}
function run(){var m=document.querySelector(".main");if(!m)return;var tw=document.createTreeWalker(m,NodeFilter.SHOW_TEXT,null),n,L=[];while(n=tw.nextNode()){if(T.test(n.nodeValue)&&n.nodeValue.trim().length>=32){var p=n.parentElement;if(p&&!/^(TEXTAREA|INPUT|SCRIPT|STYLE|OPTION)$/.test(p.tagName)&&!p.isContentEditable)L.push(n)}}L.forEach(function(n){var v=n.nodeValue.replace(R,hy);if(v!==n.nodeValue)n.nodeValue=v})}
var t=0;function st(){try{new MutationObserver(function(){if(t)return;t=setTimeout(function(){t=0;try{run()}catch(e){}},60)}).observe(document.body,{childList:true,subtree:true})}catch(e){}try{run()}catch(e){}}
if(document.body)st();else document.addEventListener("DOMContentLoaded",st)})();
;(function(){var K='gm_pins',F=null;function LS(){if(!F){F=document.createElement('iframe');F.style.display='none';F.setAttribute('aria-hidden','true');document.documentElement.appendChild(F)}return F.contentWindow.localStorage}function get(){try{return JSON.parse(LS().getItem(K)||'[]')||[]}catch(e){return[]}}try{var st=document.createElement('style');st.textContent='.eh-tiles>.eh-tile:not(.gm-pin){display:none!important}.eh-tiles.gm-empty{display:none!important}';document.head.appendChild(st)}catch(e){}window.gmPins=function(){try{var n=document.querySelector('.eh-tiles');if(!n)return;var L=get(),sig=JSON.stringify(L);if(n.getAttribute('data-sig')===sig)return;[].slice.call(n.querySelectorAll('.gm-pin')).forEach(function(x){x.remove()});L.forEach(function(p){var b=document.createElement('button');b.className='eh-tile gm-pin';b.setAttribute('data-k',p.v?'v:'+p.v:String(p.h||''));b.innerHTML='<span class="eh-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+p.i+'</svg></span><span></span>';b.lastChild.textContent=p.l;b.onclick=function(){if(p.v){go(p.v)}else if(p.t==='_blank'){window.open(p.h,'_blank')}else{location.href=p.h}};n.appendChild(b)});n.setAttribute('data-sig',sig);n.classList.toggle('gm-empty',!L.length)}catch(e){}};var t=0;function st2(){try{new MutationObserver(function(){var n=document.querySelector('.eh-tiles');if(n&&!n.hasAttribute('data-sig'))window.gmPins()}).observe(document.body,{childList:true,subtree:true})}catch(e){}window.gmPins()}if(document.body)st2();else document.addEventListener('DOMContentLoaded',st2)})();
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
if(t===null)return;if(last!==null&&t!==last){try{window.dispatchEvent(new Event("focus"))}catch(e){}}last=t}).catch(function(){}).then(function(){busy=false})}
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
function sync(){if(busy)return;busy=true;fetch('/gm-pins',{credentials:'same-origin',cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(s){busy=false;if(!s)return;var ls=LS(),lt=+(ls.getItem(K+'_t')||0),lv=ls.getItem(K)||'[]';if(Array.isArray(s.pins)&&(+s.t||0)>lt){var sv=JSON.stringify(s.pins);if(sv!==lv){ls.setItem(K,sv);try{var n=document.querySelector('.eh-tiles');if(n)n.removeAttribute('data-sig');if(window.gmPins)window.gmPins()}catch(e){}}ls.setItem(K+'_t',String(+s.t||0))}else if((!Array.isArray(s.pins)||lt>(+s.t||0))&&lv!=='[]'){var t=lt||Date.now();ls.setItem(K+'_t',String(t));fetch('/gm-pins',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:lv?JSON.stringify({pins:JSON.parse(lv),t:t}):'{}'})}}).catch(function(){busy=false})}
setTimeout(sync,1500);setInterval(sync,30000);window.addEventListener('focus',function(){setTimeout(sync,300)});
})();

;(function(){
/* "m:<view>" opens a management view from anywhere: enter the management space first, then go */
var iv=setInterval(function(){try{if(typeof window.go!=='function'||window.go.__gm)return;var o=window.go;var w=function(v,p1){if(typeof v==='string'&&v.indexOf('m:')===0){var x=v.slice(2);(async function(){try{if(S.workspace!=='admin'){await (typeof hrEnterManagement==='function'?hrEnterManagement():enterAdmin())}}catch(e){}try{o(x,p1)}catch(e){}})();return}return o.apply(this,arguments)};w.__gm=1;window.go=w}catch(e){}},300);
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
    html+='<div class="card fn-box" style="margin-bottom:12px"><div class="row" style="gap:8px;align-items:baseline;margin-bottom:6px"><h2 style="margin:0">საიტის გვერდები</h2><span class="small muted">'+(ws.length?pages.length+' ნაპოვნია':'მაღაზია, სალარო, მართვა, პარამეტრები')+'</span></div>'+order.map(function(g){return '<div class="fn-g"><div class="fn-gh">'+esc(g||'სხვა')+'</div>'+by[g].map(function(p){return '<button class="fn-i" data-href="'+esc(p.h)+'"'+(p.b?' data-blank="1"':'')+'><span class="fn-ic">↗</span><span style="min-width:0"><span class="fn-t">'+esc(p.l)+'</span><span class="fn-d">'+esc(g)+'</span></span><span class="fn-go" aria-hidden="true">›</span></button>'}).join('')+'</div>'}).join('')+'</div>';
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
var GO=['ჩემი სამუშაო','HR მართვა','მაღაზია','სალარო','მართვა','ინვოისები','პარამეტრები','დირექტორი','სხვა'];
var IC={requests:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',work:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',workchat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',surveys:'<path d="M4 5h16v11H9l-5 4z"/><path d="m9 10 2 2 4-4"/>',docs:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',payslip:'<rect x="3" y="6" width="18" height="13" rx="2"/><circle cx="12" cy="12.5" r="2.5"/><path d="M6 9.5v6M18 9.5v6"/>',my_ratings:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',m_home:'<path d="M3 10.5 12 3l9 7.5V21H3z"/><path d="M9 21v-6h6v6"/>',m_inbox:'<path d="M4 13h4l1.5 3h5L16 13h4"/><path d="M4 13 6.5 5h11L20 13v6H4z"/>',m_work:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3M13 14h3M8 17h3"/>',m_board:'<path d="M12 21a9 9 0 1 1 9-9"/><path d="M12 12 16 8"/><circle cx="12" cy="12" r="1.5"/>',m_people:'<circle cx="9" cy="9" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5.5a3.5 3.5 0 0 1 0 7M18 20a6.5 6.5 0 0 0-2-4.7"/>',m_reports:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 17v-3M13 17v-5M16 17v-2"/>',m_ratings:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',m_payroll:'<path d="M12 3v18M16 7.5c0-1.7-1.8-3-4-3s-4 1.300-4 3 1.800 3 4 3 4 1.300 4 3-1.800 3-4 3-4-1.300-4-3"/>',m_vacancies:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',m_registrations:'<circle cx="10" cy="8" r="4"/><path d="M3 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/>',m_admin:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900l2.100 2.100M17 17l2.100 2.100M4.900 19.100 7 17M17 7l2.100-2.100"/>',orders:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',send:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',receive:'<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',inventory:'<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 14l2 2 4-4"/>',discrepancies:'<path d="M12 3 2 20h20z"/><path d="M12 10v5M12 18v.500"/>',requested:'<path d="M12 3 3 7.500v9L12 21l9-4.500v-9z"/><path d="M3 7.500 12 12l9-4.500M12 12v9"/>',products:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z"/><circle cx="17" cy="17" r="3"/>',categories:'<path d="M12 3 3 8l9 5 9-5z"/><path d="m3 13 9 5 9-5"/>',users:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',ratings:'<circle cx="12" cy="9" r="6"/><path d="m9 14-2 7 5-3 5 3-2-7"/>',ratings_low:'<path d="M3 6l6 6 4-4 8 8"/><path d="M21 10v6h-6"/>',career:'<path d="M12 3 2 8l10 5 10-5z"/><path d="M6 10.500V16c0 1.500 3 3 6 3s6-1.500 6-3v-5.500M22 8v6"/>',blogs:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h6v5H7zM16 8h1M16 12h1M7 16h10"/>',bonus:'<circle cx="9" cy="9" r="5"/><circle cx="15" cy="15" r="5"/>',reports:'<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>',transactions:'<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',documents:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',inv_stats:'<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.500A9 9 0 0 1 20.500 9H15z"/>',push:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',sms:'<path d="M3 5h18v13H8l-5 3z"/><path d="M8 10h.010M12 10h.010M16 10h.010"/>',sync:'<path d="M20 12a8 8 0 0 1-14 5.300M4 12a8 8 0 0 1 14-5.300"/><path d="M18 3v4h-4M6 21v-4h4"/>',pages:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.500h.010M10 6.500h.010"/>',stocks:'<path d="M3 21V9l9-6 9 6v12"/><path d="M9 21v-7h6v7M3 21h18"/>',ticket_subjects:'<path d="M4 6h.010M4 12h.010M4 18h.010M8 6h12M8 12h12M8 18h8"/>',inv_all:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',inv_new:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M12 8v6M9 11h6"/>',inv_send:'<path d="M3 11 21 3l-7 18-3-7z"/>',inv_rec:'<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>',cash:'<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M3 11h18M7 15h3"/>',cash_emp:'<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M7 9V6a5 5 0 0 1 10 0v3"/>',board:'<rect x="4" y="4" width="7" height="9" rx="1.500"/><rect x="13" y="4" width="7" height="5" rx="1.500"/><rect x="13" y="11" width="7" height="9" rx="1.500"/><rect x="4" y="15" width="7" height="5" rx="1.500"/>',functions:'<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="16" cy="12" r="3"/>',site:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'};
function extra(p){if(p.indexOf('/admin/invoices/create')===0)return['ინვოისები','inv_new'];if(p.indexOf('/admin/invoices/senders')===0)return['ინვოისები','inv_send'];if(p.indexOf('/admin/invoices/recipients')===0)return['ინვოისები','inv_rec'];if(p.indexOf('/admin/invoices')===0)return['ინვოისები','inv_all'];if(p.indexOf('/cash/employee')===0)return['სალარო','cash_emp'];if(p.indexOf('/cash')===0)return['სალარო','cash'];if(p.indexOf('/admin/board')===0)return['დირექტორი','board'];if(p.indexOf('/admin/functions')===0)return['დირექტორი','functions'];return['სხვა',p===''||p==='/'?'site':null]}
function paint(){if(!M)return;try{var tiles=[].slice.call(document.querySelectorAll('.eh-tile.gm-pin[data-k]'));if(!tiles.length)return;var sig=[];tiles.forEach(function(b){var k=b.getAttribute('data-k'),s=null,p='';if(k.indexOf('v:')===0){s=M.v[k.slice(2)]}else{try{p=new URL(k,location.origin).pathname.replace(/\/+$/,'');s=M.h[p]}catch(e){}}var g,key;if(s){g=s[2];key=s[3]}else{var x=extra(p);g=x[0];key=x[1]}b.__g=g;b.__s=s&&s[0]!=='none'?s:null;if(b.getAttribute('data-g')!==g)b.setAttribute('data-g',g);var gi=String(Math.max(0,GO.indexOf(g)));if(b.getAttribute('data-gi')!==gi)b.setAttribute('data-gi',gi);if(key&&IC[key]&&b.getAttribute('data-ic')!==key){var sv=b.querySelector('.eh-icon svg');if(sv){sv.innerHTML=IC[key];b.setAttribute('data-ic',key)}}var n=b.querySelector('.gm-pn');if(b.__s){if(b.getAttribute('data-st')!==b.__s[0])b.setAttribute('data-st',b.__s[0]);if(b.title!==b.__s[1])b.title=b.__s[1];if(!n){n=document.createElement('small');n.className='gm-pn';b.appendChild(n)}if(n.textContent!==b.__s[1])n.textContent=b.__s[1]}else{if(b.hasAttribute('data-st'))b.removeAttribute('data-st');if(n)n.remove()}sig.push(k+':'+g+':'+(b.__s?b.__s[0]:''))});
var box=tiles[0].parentNode;if(!box)return;if(!box.classList.contains('gm-t4'))box.classList.add('gm-t4');sig=sig.join('|');if(box.getAttribute('data-gsig')===sig)return;box.setAttribute('data-gsig',sig);[].slice.call(box.querySelectorAll('.gm-gh')).forEach(function(x){x.remove()});var rank={red:0,yellow:1,green:2};GO.forEach(function(g,gi){var list=[].slice.call(box.querySelectorAll('.gm-pin')).filter(function(b){return b.__g===g});if(!list.length)return;list.sort(function(a,b){var ra=a.__s?rank[a.__s[0]]:3,rb=b.__s?rank[b.__s[0]]:3;return ra-rb});var red=list.filter(function(b){return b.__s&&b.__s[0]==='red'}).length;var h=document.createElement('div');h.className='gm-gh';h.style.order=String(gi*100);h.innerHTML='<b></b><i></i>'+(red?'<em></em>':'');h.firstChild.textContent=g;h.children[1].textContent=String(list.length);if(red)h.children[2].textContent='პრობლემა: '+red;box.appendChild(h);list.forEach(function(b,i){b.style.order=String(gi*100+1+i)})})}catch(e){}}
function load(){if(off)return;if(Date.now()-last<60000){paint();return}last=Date.now();fetch('/admin/board/status',{credentials:'same-origin',headers:{Accept:'application/json'}}).then(function(r){if(r.status===403){off=true;return null}return r.ok?r.json():null}).then(function(j){if(j&&j.v){M=j;paint()}}).catch(function(){})}
function start(){try{new MutationObserver(function(){if(M)paint()}).observe(document.body,{childList:true,subtree:true})}catch(e){}setTimeout(load,1200);setInterval(load,60000);window.addEventListener('focus',function(){setTimeout(load,400)})}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();

;(function(){
/* management home: pinned buttons are shown here too (same list as on the personal home) */
function fix(){try{if(typeof S!=='object'||!S)return;var m=document.querySelector('.main');if(!m)return;var g=m.querySelector(':scope > .mgh'),n=m.querySelector(':scope > .gm-mt');var want=S.workspace==='admin'&&S.view==='home'&&!!g;if(want&&!n){n=document.createElement('div');n.className='eh-tiles gm-mt';m.insertBefore(n,g);if(window.gmPins)window.gmPins()}else if(!want&&n){n.remove()}}catch(e){}}
function start(){try{new MutationObserver(fix).observe(document.body,{childList:true,subtree:true})}catch(e){}fix();setInterval(fix,700)}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();

;(function(){try{if(!document.querySelector('script[data-gm-search]')){var s=document.createElement('script');s.src='/gm-search.js?v=5';s.async=true;s.setAttribute('data-gm-search','1');document.head.appendChild(s)}}catch(e){}})();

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
  if(!igf||S.view!=='workchat'){if(old)old.remove();window.__gmList=true;document.documentElement.classList.remove('gm-mlist');return}
  try{var ta=igf.querySelector('#igta');var phv='Aa';if(ta&&ta.getAttribute('placeholder')!==phv)ta.setAttribute('placeholder',phv)}catch(e){}
  try{var hd=igf.querySelector('.chx-head');if(hd&&!hd.querySelector('.gm-ha')){var ha=document.createElement('div');ha.className='gm-ha';ha.innerHTML='<button type="button" class="gm-hb" data-a="call" aria-label="ზარი"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2z"/></svg></button><button type="button" class="gm-hb" data-a="mem" aria-label="ჯგუფის წევრები"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button>';hd.appendChild(ha);
    ha.addEventListener('click',function(e){var bt=e.target.closest('.gm-hb');if(!bt)return;if(bt.getAttribute('data-a')==='mem'){window.__gmMem=!window.__gmMem;build2()}else{var c=[].filter.call(document.querySelectorAll('.topbar button,.topbar a'),function(x){return /ზარი/.test(x.textContent||'')||/ზარი/.test(x.getAttribute('aria-label')||'')})[0];if(c)c.click()}})}
    build2()}catch(e){}

  try{decor(igf)}catch(e){}
  try{var hb=igf.querySelector('.chx-ht b'),ob=igf.querySelector('.ig-head .ig-h-t b');if(hb&&ob){var nm=ob.textContent.replace(/\s*—\s*შიდა ჯგუფი\s*$/,'').trim();if(nm&&hb.textContent!==nm)hb.textContent=nm}}catch(e){}
  var sec=igf.parentNode,sel=sec.querySelector('.ig-pick select');
  var mob=window.innerWidth<1000;
  if(!sel){if(old)old.remove();sec.classList.remove('gm-ms');document.documentElement.classList.remove('gm-mlist');return}
  document.documentElement.classList.toggle('gm-mlist',mob);
  if(mob){sec.classList.remove('gm-ms');if(window.__gmList===undefined)window.__gmList=true;
    var bk=igf.querySelector('.chx-back');if(bk&&!bk.getAttribute('data-gm')){bk.setAttribute('data-gm','1');bk.addEventListener('click',function(e){if(window.innerWidth<1000){e.preventDefault();e.stopImmediatePropagation();window.__gmList=true;build()}},true)}
    if(!window.__gmList){if(old)old.remove();return}}
  var last={};try{col.igmsg.forEach(function(m){var p=last[m.unit];if(!p||String(m.at)>String(p.at))last[m.unit]=m})}catch(e){}
  var sig=sel.value+'|'+sel.options.length+'|'+Object.keys(last).map(function(k){return k+last[k].at}).join(',')+'|'+Q+'|'+(mob?'m':'d');
  if(old&&old.getAttribute('data-sig')===sig)return;
  if(old)old.remove();
  var box=document.createElement('aside');box.className='gm-msl'+(mob?' gm-mfull':'');box.setAttribute('data-sig',sig);
  var items=[].map.call(sel.options,function(o){var m=last[o.value];return{id:o.value,name:o.textContent.trim(),at:m?String(m.at):'',text:m?(m.pic?'📷 ფოტო':String(m.text||'')):''}});
  items.sort(function(a,b){return a.at===b.at?0:(a.at>b.at?-1:1)});
  var q=Q.toLowerCase();
  var html='<div class="gm-msh">'+(true?'<button type="button" class="gm-msx" aria-label="უკან"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button>':'')+'<b>ჩატები</b><button type="button" class="gm-msn" aria-label="ჩატის ძიება"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/><path d="M18.4 2.6a2 2 0 0 1 2.9 2.9L12 15l-4 1 1-4z"/></svg></button></div><label class="gm-mss"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" placeholder="ჩატის ძიება" aria-label="ჩატის ძიება"></label><div class="gm-msi">';
  items.forEach(function(it){if(q&&it.name.toLowerCase().indexOf(q)<0)return;var t=it.at?(it.at.slice(0,10)===new Date().toISOString().slice(0,10)?it.at.slice(11,16):it.at.slice(8,10)+'.'+it.at.slice(5,7)):'';html+='<button type="button" class="gm-msr'+(it.id===sel.value?' on':'')+'" data-id="'+esc(it.id)+'"><span class="gm-msa">'+(/საწყობ/.test(it.name)?ICW:ICS)+'</span><span class="gm-msb"><span class="gm-mst"><b>'+esc(it.name)+'</b><i>'+esc(t)+'</i></span><span class="gm-msp">'+esc(it.text||'ჯერ წერილი არ არის')+'</span></span></button>'});
  html+='</div>';box.innerHTML=html;
  try{var top=0;[].forEach.call(document.querySelectorAll('.topbar,[aria-label="მენიუ"]'),function(el){var r=el.getBoundingClientRect();if(r.height>0&&r.top<120){var b=el.classList.contains('topbar')?r.bottom:r.bottom+12;if(b>top)top=b}});var tv=Math.round(top)+'px';if(sec.style.getPropertyValue('--gm-top')!==tv)sec.style.setProperty('--gm-top',tv)}catch(e){}
  if(mob){document.body.appendChild(box)}else{sec.classList.add('gm-ms');sec.insertBefore(box,sec.firstChild)}
  if(!mob)info(sec,igf);
  var inp=box.querySelector('input');inp.value=Q;inp.addEventListener('input',function(){Q=inp.value;var pos=inp.selectionStart;build();var n=document.querySelector('.gm-msl input');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}});
  box.addEventListener('click',function(e){if(e.target.closest('.gm-msx')){try{S._chIntra=false;render()}catch(x){}return}if(e.target.closest('.gm-msn')){var si=box.querySelector('input');if(si)si.focus();return}var r=e.target.closest('.gm-msr');if(!r)return;var s2=document.querySelector('.ig-pick select');if(!s2)return;window.__gmList=false;s2.value=r.getAttribute('data-id');s2.dispatchEvent(new Event('change',{bubbles:true}))});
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
