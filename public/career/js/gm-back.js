/* 2026-12-11: კარიერის ადმინ პანელი — „უკან“ ღილაკი სათაურში. ბრუნდება იქ, საიდანაც შემოვიდა (საიტის სხვა გვერდი), თუ არა — /admin. */
(function(){
if(!/^\/admin\/career/.test(location.pathname))return;
var K='gm_career_from';
try{var r=document.referrer||'';if(r&&r.indexOf(location.origin)===0&&!/\/admin\/career/.test(r))sessionStorage.setItem(K,r)}catch(e){}
function target(){var t='';try{t=sessionStorage.getItem(K)||''}catch(e){}return t||'/admin'}
var st=document.createElement('style');st.textContent=
'.gm-cback{display:inline-flex;align-items:center;gap:6px;height:44px;padding:0 14px;margin-right:10px;border-radius:14px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.12);color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer;flex:0 0 auto;-webkit-tap-highlight-color:transparent}'+
'.gm-cback svg{width:18px;height:18px}.gm-cback:active{transform:scale(.97)}'+
'.adm-side .gm-cback{align-self:center}';
(document.head||document.documentElement).appendChild(st);
function add(){var b=document.querySelector('.adm-side .adm-brand');if(!b||b.parentNode.querySelector('.gm-cback'))return;
 var x=document.createElement('button');x.type='button';x.className='gm-cback';x.setAttribute('aria-label','უკან');
 x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg><span>უკან</span>';
 x.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();location.href=target()});
 b.parentNode.insertBefore(x,b)}
add();try{new MutationObserver(add).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
document.addEventListener('DOMContentLoaded',add);
})();
