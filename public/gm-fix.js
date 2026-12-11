/* ადმინის გვერდების ხარვეზების გასწორება (აუდიტი 02.12.2026) */
;(function(){
  var $=window.jQuery;if(!$)return;
  var MOB=function(){return window.innerWidth<768};

  /* 8/21. ტელეფონი: ძველი ცხრილები მხოლოდ ნომერს აჩვენებდა — ახლა ჯერ სახელი და მოქმედებები ჩანს, ნომერი იმალება */
  $(document).on('init.dt',function(e,settings){try{
    if(!MOB()||!$.fn.dataTable||!$.fn.dataTable.Api)return;
    var api=new $.fn.dataTable.Api(settings);if(!api.responsive||!api.responsive.rebuild)return;
    var cols=settings.aoColumns||[],n=cols.length;if(n<2)return;
    $(api.table().node()).removeClass('nowrap');
    for(var i=0;i<n;i++){cols[i].responsivePriority=(i===1?1:(i===n-1?2:(i===0?n+5:3+i)))}
    api.responsive.rebuild();api.responsive.recalc();
  }catch(x){}});

  /* ხატულიან ღილაკებს მინიშნება (title), თუ არ აქვს */
  var TIPS=[[/fa-edit|fa-pen|bx-edit/,'რედაქტირება'],[/fa-trash|bx-trash/,'წაშლა'],[/fa-eye|bx-show/,'ნახვა'],[/fa-plus|bx-plus/,'დამატება'],[/fa-times|bx-x\b/,'გაუქმება / გამორთვა'],[/fa-check|bx-check/,'ჩართვა / დადასტურება'],[/fa-home|bx-home/,'მთავარ გვერდზე ჩვენება'],[/fa-camera|bx-camera|fa-barcode/,'სკანირება'],[/fa-print|bx-printer/,'ბეჭდვა'],[/fa-download|bx-download/,'ჩამოტვირთვა'],[/bx-filter|fa-filter/,'გაფილტვრა']];
  function tips(root){try{$(root||document).find('a.btn,button.btn,button').each(function(){
    if(this.title||this.getAttribute('aria-label')||$.trim(this.textContent))return;
    var ic=this.querySelector('i');if(!ic)return;var c=ic.className||'';
    for(var k=0;k<TIPS.length;k++){if(TIPS[k][0].test(c)){this.title=TIPS[k][1];this.setAttribute('aria-label',TIPS[k][1]);break}}
  })}catch(x){}}
  $(document).on('draw.dt',function(e){tips(e.target)});

  /* 18. ტელეფონი: გრძელი ფილტრი ჩაიკეცოს */
  function foldFilters(){try{
    if(!MOB())return;
    $('.page-content .card-body>.row').each(function(){
      if(this.parentNode.classList.contains('gm-filt'))return;
      if($(this).children('.form-group').length<5)return;
      var d=document.createElement('details');d.className='gm-filt';
      var s=document.createElement('summary');s.textContent='ფილტრი';d.appendChild(s);
      this.parentNode.insertBefore(d,this);d.appendChild(this);
    });
  }catch(x){}}

  $(function(){tips(document);setTimeout(foldFilters,400)});
})();

;(function(){/* ტელეფონი · „შეკვეთის მიღება“ (/admin/orders/3/1): ბარათის ახალი დიზაინი — ნომერი და სტატუსი, მარშრუტი (გამგზავნი → მიმღები საწყობი), გამგზავნი საწყობი + ჩატი, მთავარი ღილაკი „შეკვეთის მიღება“ და „…“ დანარჩენი მოქმედებებისთვის. მონაცემები და ბმულები იგივეა, იცვლება მხოლოდ გამოსახვა. */
try{
if(!/^\/admin\/orders\/3\/1\/?$/.test(location.pathname))return;
if(!window.matchMedia||!window.matchMedia('(max-width: 767px)').matches)return;
var P='#6d4fd1';
var css=
'html.gm-rcv .page-title-box{display:flex!important;align-items:baseline;justify-content:space-between;gap:10px;padding:6px 2px 10px!important}'+
'html.gm-rcv .page-title-box h4{font-size:24px!important;font-weight:800!important;letter-spacing:-.01em;margin:0!important;color:#14121f}'+
'html.gm-rcv .rc-cnt{font-size:14px;font-weight:600;color:#4b4366;white-space:nowrap}'+
'html.gm-rcv .card:has(#blogs){background:transparent!important;border:0!important;box-shadow:none!important}'+
'html.gm-rcv .card:has(#blogs)>.card-body{padding:0!important}'+
'html.gm-rcv #blogs_length{display:none!important}'+
'html.gm-rcv #blogs_filter{margin:0 0 14px!important;text-align:left!important}'+
'html.gm-rcv #blogs_filter label{display:block!important;width:100%;margin:0!important;font-size:0!important}'+
'html.gm-rcv #blogs_filter input{display:block!important;width:100%!important;height:52px!important;margin:0!important;box-sizing:border-box;padding:0 14px 0 50px!important;border:1px solid #e3def0!important;border-radius:16px!important;font-size:16px!important;color:#1f1a33!important;'+
'background:#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%236d4fd1\' stroke-width=\'2.2\' stroke-linecap=\'round\'%3E%3Ccircle cx=\'11\' cy=\'11\' r=\'7\'/%3E%3Cpath d=\'m20 20-3.5-3.5\'/%3E%3C/svg%3E") 16px 50%/22px no-repeat!important}'+
'html.gm-rcv #blogs.o-cards tbody tr{grid-template-columns:1fr auto!important;grid-template-areas:"num status" "stock stock" "user user" "act act"!important;gap:0 12px!important;padding:18px 16px 16px!important;border:1px solid #e6e1f0!important;border-radius:20px!important;background:#fff!important;box-shadow:0 1px 2px rgba(30,20,60,.04)!important;margin-bottom:14px!important;cursor:default!important}'+
'html.gm-rcv #blogs.o-cards td:nth-child(1),html.gm-rcv #blogs.o-cards td:nth-child(6){display:none!important}'+
'html.gm-rcv #blogs.o-cards td:nth-child(2){padding-bottom:14px!important}'+
'html.gm-rcv #blogs.o-cards .o-num{font-size:24px!important;font-weight:800!important;line-height:1.15;color:#14121f}'+
'html.gm-rcv #blogs.o-cards .o-num::before{content:"#"}'+
'html.gm-rcv #blogs.o-cards .o-dt{display:block;margin-top:3px;font-size:14px!important;color:#5a5470}'+
'html.gm-rcv #blogs.o-cards td:nth-child(5)>.badge{display:none!important}'+
'html.gm-rcv .rc-st{display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 13px;border-radius:999px;font-size:13.5px;font-weight:700;white-space:nowrap;background-image:linear-gradient(#e9e6f5,#e9e6f5);color:#4b3fb0}'+
'html.gm-rcv .rc-st.ok{background-image:linear-gradient(#dff5df,#dff5df);color:#2e7d32}'+
'html.gm-rcv .rc-st.warn{background-image:linear-gradient(#fff1d2,#fff1d2);color:#8a5a00}'+
'html.gm-rcv .rc-st.bad{background-image:linear-gradient(#fde8e6,#fde8e6);color:#b3261e}'+
'html.gm-rcv .rc-st svg{width:16px;height:16px;flex:none}'+
'html.gm-rcv #blogs.o-cards td:nth-child(3){background:transparent!important;background-image:none!important;border-radius:0!important;padding:16px 0!important;border-top:1px solid #eeeaf4!important;font-size:14px!important}'+
'html.gm-rcv .rc-rt{position:relative;display:grid;grid-template-columns:28px 1fr;gap:14px 12px}'+
'html.gm-rcv .rc-rt::before{content:"";position:absolute;left:13px;top:26px;bottom:34px;width:2px;border-radius:2px;background:#d9d0f5}'+
'html.gm-rcv .rc-rt .rc-dot{position:relative;justify-self:center;margin-top:9px;width:14px;height:14px;border-radius:50%;border:2.5px solid '+P+';background:#fff;box-sizing:border-box}'+
'html.gm-rcv .rc-rt .rc-pin{position:relative;justify-self:center;margin-top:4px;width:22px;height:26px;color:'+P+';background:#fff}'+
'html.gm-rcv .rc-rt small{display:block;font-size:13px;color:#5a5470;font-weight:500}'+
'html.gm-rcv .rc-rt b{display:block;margin-top:2px;font-size:16.5px;font-weight:800;color:#14121f;line-height:1.25;overflow-wrap:anywhere}'+
'html.gm-rcv #blogs.o-cards td:nth-child(4){display:flex!important;align-items:center;justify-content:space-between;gap:10px;padding:12px 0!important;border-top:1px solid #eeeaf4!important}'+
'html.gm-rcv #blogs.o-cards td:nth-child(4)>.o-name,html.gm-rcv #blogs.o-cards td:nth-child(4)>.o-tel,html.gm-rcv #blogs.o-cards td:nth-child(4)>.o-addr{display:none!important}'+
'html.gm-rcv .rc-snd{min-width:0;font-size:14px;color:#4b4366;overflow-wrap:anywhere}'+
'html.gm-rcv .rc-sms{flex:none;display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 16px;border-radius:14px;border:1px solid #d9d0f5;background-image:linear-gradient(#faf8ff,#faf8ff);color:'+P+'!important;font-size:14.5px;font-weight:700;text-decoration:none!important}'+
'html.gm-rcv .rc-sms svg{width:20px;height:20px}'+
'html.gm-rcv #blogs.o-cards tr:has(.rc-up) td:nth-child(4){display:none!important}'+
'html.gm-rcv .rc-sms.rc-up{position:absolute;right:0;top:2px;height:40px;padding:0 14px}'+
'html.gm-rcv .rc-rt:has(.rc-up)>div:first-of-type{padding-right:104px}'+
'html.gm-rcv #blogs.o-cards td:nth-child(7){padding:14px 0 0!important;border-top:1px solid #eeeaf4!important}'+
'html.gm-rcv .rc-bar{display:flex;gap:10px}'+
'html.gm-rcv .rc-go{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:10px;height:54px;border-radius:16px;background-image:linear-gradient(#e2d9fb,#e2d9fb);color:#4b2fc0!important;font-size:16px;font-weight:800;text-decoration:none!important}'+
'html.gm-rcv .rc-go svg{width:24px;height:24px}'+
'html.gm-rcv .rc-more{flex:none;width:58px;height:54px;border-radius:16px;border:1px solid #d9d0f5;background-image:linear-gradient(#fff,#fff);color:'+P+';font-size:22px;font-weight:800;letter-spacing:1px;line-height:1;cursor:pointer}'+
'html.gm-rcv #blogs.o-cards td:nth-child(7)>.o-acts{display:none!important;margin-top:10px}'+
'html.gm-rcv #blogs.o-cards tr.rc-open td:nth-child(7)>.o-acts{display:flex!important}';
var st=document.createElement('style');st.id='gm-rcv-css';st.textContent=css;(document.head||document.documentElement).appendChild(st);
document.documentElement.classList.add('gm-rcv');
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var I={ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
pin:'<svg class="rc-pin" viewBox="0 0 22 26" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><path d="M11 24s8-7.2 8-13a8 8 0 1 0-16 0c0 5.800 8 13 8 13z" fill="#fff"/><circle cx="11" cy="11" r="2.6" fill="currentColor" stroke="none"/></svg>',
sms:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.500a8.500 8.500 0 0 1-12.300 7.600L3 21l1.900-5.200A8.500 8.500 0 1 1 21 11.500z"/><path d="M8.500 11.500h.01M12 11.500h.01M15.500 11.500h.01"/></svg>',
box:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 7v9l8 4"/><path d="M4 7l8 4 8-4-8-4"/><path d="M12 11v9"/><path d="M20 7v5"/><path d="m15.500 17.500 2 2 3.500-4"/></svg>'};
function row(tr){try{
if(tr.getAttribute('data-rc')||tr.children.length<7)return;tr.setAttribute('data-rc','1');
var td=tr.children;
/* სტატუსი */
var bd=td[4].querySelector('.badge');if(bd){var t=(bd.textContent||'').trim(),k=bd.classList.contains('bg-success')||/გამზადებული|მიღებული|დასრულებული/.test(t)?'ok':bd.classList.contains('bg-warning')?'warn':bd.classList.contains('bg-danger')?'bad':'';
var sp=document.createElement('span');sp.className='rc-st'+(k?' '+k:'');sp.innerHTML=(k==='ok'?I.ok:'')+'<span>'+esc(t)+'</span>';td[4].appendChild(sp)}
/* მარშრუტი: „გამგზ: X <br> მიმღ: Y“ */
var raw=(td[2].innerText||td[2].textContent||''),a=(raw.match(/გამგზ[^:]*:\s*([^\n]*)/)||[])[1],b=(raw.match(/მიმღ[^:]*:\s*([^\n]*)/)||[])[1];
if(a||b){var keep=document.createElement('div');keep.style.display='none';while(td[2].firstChild)keep.appendChild(td[2].firstChild);
var rt=document.createElement('div');rt.className='rc-rt';
rt.innerHTML=(a?'<span class="rc-dot"></span><div><small>გამგზავნი საწყობი</small><b>'+esc(a.trim())+'</b></div>':'')+(b?I.pin+'<div><small>მიმღები საწყობი</small><b>'+esc(b.trim())+'</b></div>':'');
if(!(a&&b))rt.className+=' rc-one';td[2].appendChild(rt);td[2].appendChild(keep)}
/* ჩატი გამგზავნ საწყობთან — ღილაკი მარშრუტის ბლოკშია, გამგზავნი საწყობის გასწვრივ (HR-ის ობიექტებს შორის მიმოწერა) */
if(a){var sm=document.createElement('a');sm.className='rc-sms';sm.href='/hr';sm.setAttribute('aria-label','ჩატი — '+a.trim());sm.innerHTML=I.sms+'<span>ჩატი</span>';
sm.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();try{window.name='gmdo:chatto:'+encodeURIComponent(a.trim())}catch(x){}location.href='/hr'});var host=td[2].querySelector('.rc-rt');if(host){sm.className+=' rc-up';host.appendChild(sm)}else td[3].appendChild(sm)}
/* მოქმედებები */
var acts=td[6].querySelector('.o-acts'),links=acts?[].slice.call(acts.querySelectorAll('a')):[];
var main=links.filter(function(x){return /\/orders\/edit\/\d+/.test(x.getAttribute('href')||'')})[0]||links.filter(function(x){return /რედაქტ/.test(x.getAttribute('title')||'')})[0];
var bar=document.createElement('div');bar.className='rc-bar';
if(main){var go=document.createElement('a');go.className='rc-go';go.href=main.getAttribute('href');go.addEventListener('click',function(){try{var id=(/\/orders\/edit\/(\d+)/.exec(go.getAttribute('href'))||[])[1],nb=td[1].querySelector('.o-num'),nv=nb?(nb.textContent||'').trim():'';if(id&&nv){var mp={};try{mp=JSON.parse(localStorage.getItem('gm_ordnum')||'{}')||{}}catch(x){}var ks=Object.keys(mp);if(ks.length>40){mp={}}mp[id]=nv;try{var nmE=td[3].querySelector('.o-name'),tlE=td[3].querySelector('.o-tel'),sd=JSON.parse(localStorage.getItem('gm_ordsnd')||'{}')||{};if(Object.keys(sd).length>40)sd={};sd[id]={n:nmE?(nmE.textContent||'').trim():'',t:tlE?(tlE.textContent||'').replace(/[^\d+]/g,''):''};localStorage.setItem('gm_ordsnd',JSON.stringify(sd))}catch(x){}localStorage.setItem('gm_ordnum',JSON.stringify(mp))}}catch(x){}});go.innerHTML=I.box+'<span>შეკვეთის მიღება</span>';bar.appendChild(go)}
if(links.length){var mb=document.createElement('button');mb.type='button';mb.className='rc-more';mb.setAttribute('aria-label','სხვა მოქმედებები');mb.textContent='•••';mb.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();tr.classList.toggle('rc-open')});bar.appendChild(mb)}
td[6].insertBefore(bar,td[6].firstChild);
}catch(e){}}
function count(){try{var h=document.querySelector('.page-title-box h4');if(!h)return;if(!/მიღება/.test(h.textContent))return;if(h.firstChild&&h.firstChild.nodeValue!=='შეკვეთების მიღება')h.firstChild.nodeValue='შეკვეთების მიღება';
var n=null;try{n=window.jQuery('#blogs').DataTable().page.info().recordsTotal}catch(e){}
var c=document.querySelector('.rc-cnt');if(!c){c=document.createElement('span');c.className='rc-cnt';h.parentNode.appendChild(c)}
c.textContent=(n===null||isNaN(n))?'':n+' გადაზიდვა'}catch(e){}}
function all(){try{var inp=document.querySelector('#blogs_filter input');if(inp&&inp.placeholder!=='ნომერი ან საწყობი')inp.placeholder='ნომერი ან საწყობი';
[].forEach.call(document.querySelectorAll('#blogs tbody tr'),row);count()}catch(e){}}
function boot(){all();try{window.jQuery('#blogs').on('draw.dt',function(){setTimeout(all,0)})}catch(e){}setInterval(all,1200)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,0)});else setTimeout(boot,0);
}catch(e){}
})();

;(function(){/* ტელეფონი და კომპიუტერი · „შეკვეთის აგროვება“ (/admin/orders/3/2), 2026-12-08: ბარათი — ნომერი და სტატუსი, ვინ შეუკვეთა (სახელი + ტელეფონი),
   მარშრუტი (გამგზავნი → მიმღები საწყობი), „ჩატი“ მიმღებ საწყობთან, „მიმდინარე საკითხები“ (ღია საკითხები, სადაც შეკვეთის ნომერი წერია),
   „შეკვეთის აგროვება“ და „•••“ — ქვემოდან ამომავალი სია ყველა არსებული მოქმედებით. მონაცემები და ბმულები იგივეა. */
try{
if(!/^\/admin\/orders\/3\/2\/?$/.test(location.pathname))return;
var PH=!!(window.matchMedia&&window.matchMedia('(max-width: 767px)').matches); /* კომპიუტერზეც იგივე ბარათი — ერთ ხაზად (2026-12-08) */
var P='#6d4fd1',H='html.gm-snd ',T=H+'#blogs.o-cards ';
var css=
H+'.page-title-box{display:flex!important;align-items:baseline;justify-content:space-between;gap:10px;padding:6px 2px 10px!important}'+
H+'.page-title-box h4{font-size:24px!important;font-weight:800!important;letter-spacing:-.01em;margin:0!important;color:#14121f}'+
H+'.card:has(#blogs){background:transparent!important;border:0!important;box-shadow:none!important}'+
H+'.card:has(#blogs)>.card-body{padding:0!important}'+
H+'#blogs_length{display:none!important}'+
H+'#blogs_filter{margin:0 0 14px!important;text-align:left!important}'+
H+'#blogs_filter label{display:block!important;width:100%;margin:0!important;font-size:0!important}'+
H+'#blogs_filter input{display:block!important;width:100%!important;height:52px!important;margin:0!important;box-sizing:border-box;padding:0 14px 0 50px!important;border:1px solid #e3def0!important;border-radius:16px!important;font-size:16px!important;color:#1f1a33!important;'+
'background:#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%236d4fd1\' stroke-width=\'2.2\' stroke-linecap=\'round\'%3E%3Ccircle cx=\'11\' cy=\'11\' r=\'7\'/%3E%3Cpath d=\'m20 20-3.5-3.5\'/%3E%3C/svg%3E") 16px 50%/22px no-repeat!important}'+
T+'tbody tr{grid-template-columns:1fr auto!important;grid-template-areas:"num status" "user user" "stock stock" "act act"!important;gap:0 12px!important;padding:18px 16px 16px!important;border:1px solid #e6e1f0!important;border-radius:20px!important;background:#fff!important;box-shadow:0 1px 2px rgba(30,20,60,.04)!important;margin-bottom:14px!important;cursor:default!important}'+
T+'td{border:0!important;background:transparent!important;background-image:none!important}'+
T+'td:nth-child(1),'+T+'td:nth-child(6){display:none!important}'+
T+'td:nth-child(2){grid-area:num!important;padding:0 0 14px!important}'+
T+'.o-num{font-size:24px!important;font-weight:800!important;line-height:1.15;color:#14121f}'+
T+'.o-num::before{content:"#"}'+
T+'.o-dt{display:block;margin-top:3px;font-size:14px!important;color:#5a5470}'+
T+'td:nth-child(5){grid-area:status!important;padding:0!important;text-align:right}'+
T+'td:nth-child(5)>.badge{display:none!important}'+
H+'.rc-st{display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 13px;border-radius:999px;font-size:13.5px;font-weight:700;white-space:nowrap;background-image:linear-gradient(#e9e6f5,#e9e6f5);color:#4b3fb0}'+
H+'.rc-st.ok{background-image:linear-gradient(#dff5df,#dff5df);color:#2e7d32}'+
H+'.rc-st.warn{background-image:linear-gradient(#fff1d2,#fff1d2);color:#8a5a00}'+
H+'.rc-st.bad{background-image:linear-gradient(#fde8e6,#fde8e6);color:#b3261e}'+
H+'.rc-st svg{width:16px;height:16px;flex:none}'+
/* ვინ შეუკვეთა */
T+'td:nth-child(4){grid-area:user!important;display:block!important;padding:14px 0!important;border-top:1px solid #eeeaf4!important}'+
T+'td:nth-child(4)>.o-addr,'+T+'td:nth-child(4)>.o-type{display:none!important}'+
T+'td:nth-child(4)>.o-name{display:block!important;font-size:18px!important;font-weight:800!important;color:#14121f!important;line-height:1.25;overflow-wrap:anywhere}'+
T+'td:nth-child(4)>.o-tel{display:inline-block!important;margin-top:4px;font-size:17px!important;font-weight:700!important;color:'+P+'!important;text-decoration:none!important}'+
T+'td:nth-child(4):not(:has(.o-name:not(:empty))):not(:has(.o-tel)){display:none!important}'+
/* მარშრუტი */
T+'td:nth-child(3){grid-area:stock!important;padding:16px 0!important;border-top:1px solid #eeeaf4!important;font-size:14px!important}'+
H+'.rc-rt{position:relative;display:grid;grid-template-columns:28px 1fr;gap:14px 12px}'+
H+'.rc-rt::before{content:"";position:absolute;left:13px;top:26px;bottom:34px;width:2px;border-radius:2px;background:#d9d0f5}'+
H+'.rc-rt.rc-one::before{display:none}'+
H+'.rc-rt .rc-dot{position:relative;justify-self:center;margin-top:9px;width:14px;height:14px;border-radius:50%;border:2.5px solid '+P+';background:#fff;box-sizing:border-box}'+
H+'.rc-rt .rc-pin{position:relative;justify-self:center;margin-top:4px;width:22px;height:26px;color:'+P+';background:#fff}'+
H+'.rc-rt small{display:block;font-size:13px;color:#5a5470;font-weight:500}'+
H+'.rc-rt b{display:block;margin-top:2px;font-size:16.5px;font-weight:800;color:#14121f;line-height:1.25;overflow-wrap:anywhere}'+
/* ჩატი · საკითხები · მთავარი ღილაკი */
T+'td:nth-child(7){grid-area:act!important;padding:0!important}'+
H+'.sn-row{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 14px}'+
H+'.sn-b.sn-fin{border-color:#2e7d32;background-image:linear-gradient(#eaf6ec,#eaf6ec);color:#1b5e20!important}'+
H+'.sn-b.sn-fin svg{width:20px;height:20px;color:#1b5e20}'+
H+'.sn-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 16px;border-radius:14px;border:1px solid #d9d0f5;background-image:linear-gradient(#faf8ff,#faf8ff);color:'+P+'!important;font-size:15px;font-weight:700;font-family:inherit;text-decoration:none!important;cursor:pointer;white-space:nowrap}'+
H+'.sn-b svg{width:22px;height:22px;flex:none}'+
H+'.sn-chat{flex:0 0 auto;min-width:124px}'+
H+'.sn-iss{flex:1 1 auto;min-width:0}'+
H+'.sn-iss span:last-child{overflow:hidden;text-overflow:ellipsis}'+
H+'.sn-n{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:26px;padding:0 6px;box-sizing:border-box;border-radius:13px;background:'+P+';color:#fff;font-size:14px;font-weight:800}'+
H+'.sn-n.z{display:none}'+
H+'.rc-bar{display:flex;gap:10px}'+
H+'.rc-go{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:10px;height:56px;border-radius:16px;background-image:linear-gradient('+P+','+P+');color:#fff!important;font-size:16.5px;font-weight:800;text-decoration:none!important}'+
H+'.rc-go svg{width:24px;height:24px}'+
'html.gm-snd.gm-snd .page-content a.rc-go.rc-go.rc-go.rc-go,html.gm-snd.gm-snd .page-content a.rc-go.rc-go.rc-go.rc-go span{color:#fff!important;-webkit-text-fill-color:#fff!important;opacity:1!important}'+
'html.gm-snd.gm-snd .page-content a.sn-chat.sn-chat.sn-chat.sn-chat{color:'+P+'!important}'+
H+'.rc-more{flex:none;width:58px;height:56px;border-radius:16px;border:1px solid #d9d0f5;background-image:linear-gradient(#fff,#fff);color:'+P+';font-size:22px;font-weight:800;letter-spacing:1px;line-height:1;cursor:pointer}'+
T+'td:nth-child(7)>.o-acts{display:none!important}'+
/* ქვემოდან ამომავალი სია */
'#gm-sheet{position:fixed;inset:0;z-index:99995;display:flex;flex-direction:column;justify-content:flex-end;background:rgba(20,16,40,.38);-webkit-tap-highlight-color:transparent}'+
'#gm-sheet .sh-p{max-height:86vh;overflow:auto;padding:10px 18px calc(22px + env(safe-area-inset-bottom));border-radius:28px 28px 0 0;background:#fff;box-shadow:0 -10px 30px rgba(30,20,60,.18)}'+
'#gm-sheet .sh-h{width:44px;height:5px;margin:0 auto 14px;border-radius:3px;background:#cfc6ef}'+
'#gm-sheet .sh-t{margin:0 2px 12px;font-size:26px;font-weight:800;color:#14121f}'+
'#gm-sheet .sh-s{margin:-6px 2px 12px;font-size:14px;color:#5a5470}'+
'#gm-sheet .sh-i{display:flex;align-items:center;gap:14px;width:100%;min-height:50px;margin:0 0 9px;padding:8px 16px;box-sizing:border-box;border:1.5px solid #d9d0f5;border-radius:12px;background:#fff;color:#14121f;font-size:17px;font-weight:600;font-family:inherit;text-align:left;cursor:pointer}'+
'#gm-sheet .sh-i svg{width:26px;height:26px;flex:none;color:#14121f}'+
'#gm-sheet .sh-i.red{color:#d32f2f}#gm-sheet .sh-i.red svg{color:#d32f2f}'+
'#gm-sheet .sh-i.grn{color:#2e7d32}#gm-sheet .sh-i.grn svg{color:#2e7d32}'+
'#gm-sheet .sh-i small{display:block;margin-top:2px;font-size:13px;font-weight:500;color:#5a5470}'+
'#gm-sheet .sh-e{padding:10px 2px 16px;font-size:15px;color:#5a5470}'+
'#gm-sheet .sh-i>span{flex:1;min-width:0;text-align:left}#gm-sheet .sh-i .sh-eye{flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:10px;background:#f3effd;color:#4b34c9}#gm-sheet .sh-i .sh-eye svg{color:#4b34c9}'+
'#gm-sheet .sh-m{margin:0 0 9px;padding:10px 14px;border-radius:12px;background:#f6f3fd;font-size:15px;line-height:1.45;color:#14121f;white-space:pre-wrap;word-break:break-word}'+
'#gm-sheet .sh-m b{display:block;margin-bottom:3px;font-size:13px;font-weight:600;color:#5a5470;white-space:normal}#gm-sheet .sh-m.me{background:#eaf6ec}'+
'#gm-sheet .sh-m img{display:block;max-width:100%;max-height:320px;margin-top:8px;border-radius:10px}'+
'#gm-sheet .sh-s .sh-more{border:0;background:#efeaf9;color:#6d4fd1;font:inherit;font-weight:800;border-radius:8px;padding:0 8px;margin-left:4px;cursor:pointer}#gm-sheet .sh-new select.sh-sel{width:100%;box-sizing:border-box;padding:12px 14px;border:1px solid #ddd6f3;border-radius:12px;background:#fff;font:inherit;font-size:16px;margin:0 0 10px}#gm-sheet .sh-new .sh-urg{display:flex;align-items:center;gap:8px;margin:8px 0 2px;font-weight:700;color:#b45309}#gm-sheet .sh-new .sh-urg input{width:20px;height:20px}#gm-sheet .sh-ok{color:#15803d!important;font-weight:700}#gm-sheet .sh-f{margin:4px 0 6px}#gm-sheet .sh-f textarea{display:block;width:100%;min-height:74px;box-sizing:border-box;padding:10px 12px;border:1.5px solid #d9d0f5;border-radius:12px;background:#fff;color:#14121f;font:inherit;font-size:16px;resize:vertical}'+
'#gm-sheet .sh-f textarea:focus{outline:2px solid #6d55e0;outline-offset:1px}'+
'#gm-sheet .sh-r{display:flex;flex-wrap:wrap;gap:8px;margin:9px 0 4px}#gm-sheet .sh-r button{flex:1 1 auto;min-height:44px;padding:8px 14px;border:1.5px solid #d9d0f5;border-radius:12px;background:#fff;color:#14121f;font:inherit;font-size:15px;font-weight:700;cursor:pointer}'+
'#gm-sheet .sh-r button.go{flex:2 1 100%;border-color:#4b34c9;background:#4b34c9;color:#fff}#gm-sheet .sh-r button.on{border-color:#2e7d32;background:#eaf6ec;color:#1b5e20}#gm-sheet .sh-r button:disabled{opacity:.55;cursor:default}'+
'#gm-sheet .sh-k{margin:10px 2px 2px;font-size:13px;font-weight:700;color:#5a5470}#gm-sheet .sh-w{margin:6px 2px 0;font-size:14px;color:#b3261e}';
if(!PH){var D='html.gm-snd-d ',B=D+'#blogs ',L='1px solid #eeeaf4';css+=
D+'#blogs{display:block!important;width:100%!important;border:0!important;margin:0!important;white-space:normal!important}'+
B+'thead{display:none!important}'+
B+'tbody{display:block!important;border:0!important}'+
B+'tbody tr{display:grid!important;grid-template-columns:150px minmax(150px,220px) minmax(230px,1fr) auto;grid-template-areas:"num user stock status" "act act act act";align-items:center;padding:16px 10px!important;border:1px solid #e6e1f0!important;border-radius:20px!important;background:#fff!important;box-shadow:0 1px 2px rgba(30,20,60,.04)!important;margin-bottom:14px!important;cursor:default!important}'+
B+'tbody tr.o-done{background:#f1faef!important;border-color:#bfe3c6!important}'+
B+'tbody tr.child{display:none!important}'+
B+'tbody td{display:block!important;width:auto!important;min-width:0!important;padding:6px 18px!important;border:0!important;background:transparent!important;background-image:none!important;box-shadow:none!important;white-space:normal!important;vertical-align:middle}'+
B+'tbody td:nth-child(1),'+B+'tbody td:nth-child(6){display:none!important}'+
B+'tbody td:nth-child(2){grid-area:num;padding-left:14px!important}'+
B+'tbody td:nth-child(4){grid-area:user;border-left:'+L+'!important}'+
B+'tbody td:nth-child(3){grid-area:stock;border-left:'+L+'!important;font-size:14px}'+
B+'tbody td:nth-child(5){grid-area:status;border-left:'+L+'!important;text-align:center}'+
B+'tbody td:nth-child(7){grid-area:act;display:flex!important;align-items:center;justify-content:flex-end;gap:10px;margin-top:12px;padding-top:14px!important;border-top:'+L+'!important}'+
B+'tbody td.dataTables_empty{display:block!important;grid-column:1/-1;text-align:center;color:#7a7386}'+
B+'td:nth-child(5)>.badge,'+B+'td:nth-child(7)>.o-acts,'+B+'td:nth-child(4)>.o-addr,'+B+'td:nth-child(4)>.o-type{display:none!important}'+
B+'.o-num{font-size:22px!important;font-weight:800!important;line-height:1.15;color:#14121f}'+
B+'.o-num::before{content:"#"}'+
B+'.o-dt{display:block;margin-top:4px;font-size:13.5px!important;color:#5a5470}'+
B+'td:nth-child(4)>.o-name{display:block!important;font-size:17px!important;font-weight:800!important;color:#14121f!important;line-height:1.25;overflow-wrap:anywhere}'+
B+'td:nth-child(4)>.o-tel{display:inline-block!important;margin-top:4px;font-size:16px!important;font-weight:700!important;color:'+P+'!important;text-decoration:none!important}'+
D+'.rc-rt b{font-size:15.5px}'+
D+'.sn-row{margin:0;flex:none}'+
D+'.sn-b{height:50px}'+
D+'.sn-iss{flex:none;flex-direction:row-reverse}'+
D+'.rc-bar{flex:none}'+
D+'.rc-go{flex:none;height:50px;padding:0 20px;font-size:15.5px;white-space:nowrap}'+
D+'.rc-more{width:52px;height:50px}'+
'@media(min-width:1500px){'+
B+'tbody tr{grid-template-columns:150px minmax(150px,210px) minmax(230px,1fr) auto auto;grid-template-areas:"num user stock status act"}'+
B+'tbody td:nth-child(7){margin-top:0;padding-top:6px!important;border-top:0!important;border-left:'+L+'!important}'+
D+'.sn-iss span:last-child{white-space:normal;max-width:108px;line-height:1.2;text-align:center}'+
'}'+
/* ძებნა და „ფილტრი“ ერთ ხაზზე; ფილტრები იხსნება ღილაკით */
D+'#blogs_wrapper>.row:first-child>div{flex:0 0 100%!important;max-width:100%!important;width:100%!important}'+
D+'#blogs_filter{display:flex!important;align-items:center;gap:14px;margin:0 0 18px!important}'+
D+'#blogs_filter label{flex:1 1 auto;width:auto!important}'+
D+'.sn-flt{flex:none;display:inline-flex;align-items:center;gap:10px;height:52px;padding:0 18px;border:1px solid #e3def0;border-radius:16px;background:#fff;color:#1f1a33;font-size:16px;font-weight:600;font-family:inherit;cursor:pointer}'+
D+'.sn-flt svg{width:22px;height:22px;flex:none}'+
D+'.sn-flt svg:last-child{width:18px;height:18px;margin-left:26px;transition:transform .15s}'+
'html.gm-snd-d.gm-snd-fo .sn-flt{border-color:'+P+'}html.gm-snd-d.gm-snd-fo .sn-flt svg:last-child{transform:rotate(180deg)}'+
'html.gm-snd-d:not(.gm-snd-fo) .gm-snd-frow{display:none!important}'+
D+'.gm-snd-frow{background:#fff;border:1px solid #e6e1f0;border-radius:16px;padding:14px 8px;margin:0 0 14px!important}'+
D+'.gm-snd-frow .select2-container{width:100%!important}'+
/* მოქმედებების სია კომპიუტერზე — ფანჯარა შუაში */
D+'#gm-sheet{justify-content:center;align-items:center}'+
D+'#gm-sheet .sh-p{width:480px;max-width:92vw;max-height:84vh;border-radius:24px;padding:22px 22px 14px}'+
D+'#gm-sheet .sh-h{display:none}'}
var st=document.createElement('style');st.id='gm-snd-css';st.textContent=css;(document.head||document.documentElement).appendChild(st);
document.documentElement.classList.add('gm-snd');if(!PH)document.documentElement.classList.add('gm-snd-d');
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function sv(p,w){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(w||2)+'" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
var I={ok:sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>',3),
pin:'<svg class="rc-pin" viewBox="0 0 22 26" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><path d="M11 24s8-7.2 8-13a8 8 0 1 0-16 0c0 5.8 8 13 8 13z" fill="#fff"/><circle cx="11" cy="11" r="2.6" fill="currentColor" stroke="none"/></svg>',
sms:sv('<path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.2A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/>'),
box:sv('<path d="M12 3 4 7v9l8 4"/><path d="M4 7l8 4 8-4-8-4"/><path d="M12 11v9"/><path d="M20 7v5"/><path d="m15.5 17.5 2 2 3.5-4"/>',1.9),
eye:sv('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
pdf:'<svg viewBox="0 0 24 24"><path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="currentColor"/><path d="M14 2v5h5" fill="none" stroke="#fff" stroke-width="1.4"/><text x="11.5" y="18" fill="#fff" font-size="5.6" font-weight="800" text-anchor="middle" font-family="Arial,sans-serif">PDF</text></svg>',
xls:sv('<path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path d="M14 2v5h5"/><path d="m9 12 5 6M14 12l-5 6"/>',1.8),
edit:sv('<path d="M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z"/>'),
copy:sv('<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>'),
check:sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>',2.6),trash:sv('<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>'),
x:sv('<path d="M6 6l12 12M18 6 6 18"/>',2.4),doc:sv('<path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path d="M14 2v5h5M8 13h8M8 17h6"/>'),
plus:sv('<path d="M12 5v14M5 12h14"/>',2.4),iss:sv('<path d="M5 3h14v18l-7-4-7 4z"/>')};
/* მოქმედებების სახელები და რიგი — როგორც დიზაინშია */
var NAME={'დათვალიერება':'ნახვა','ინვოისი საწყობისთვის':'საწყობის ინვოისი','კოპირება - აღწერის გარეშე':'ახალი აღწერის გარეშე','კოპირება - აღწერით':'ახალი აღწერით'};
var ORDER=['დათვალიერება','ინვოისი','ინვოისი საწყობისთვის','საკურიერო სტიკერი','ექსელი','რედაქტირება','ახალი რედაქტირება','კოპირება - აღწერის გარეშე','კოპირება - აღწერით'];
function ttl(a){return ((a.getAttribute('title')||a.getAttribute('data-bs-original-title')||a.getAttribute('data-original-title')||a.textContent||'')+'').replace(/\s+/g,' ').trim()}
function icon(t,a){var h=a.innerHTML||'';if(/დათვალ/.test(t)||/fa-eye/.test(h))return I.eye;if(/ექსელ/.test(t)||/excel/.test(h))return I.xls;if(/ინვოის|სტიკერ/.test(t)||/pdf/.test(h))return I.pdf;if(/კოპირ/.test(t)||/fa-copy/.test(h))return I.copy;if(/რედაქტ/.test(t)||/fa-edit/.test(h))return I.edit;if(/წაშლ/.test(t)||/trash/.test(h))return I.trash;if(/გაუქმ/.test(t)||/fa-times/.test(h))return I.x;if(/fa-check/.test(h))return I.check;return I.doc}
/* ქვემოდან ამომავალი სია */
function sheet(title,sub,items,empty){var old=document.getElementById('gm-sheet');if(old)old.remove();
var o=document.createElement('div');o.id='gm-sheet';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
var p=document.createElement('div');p.className='sh-p';p.innerHTML='<div class="sh-h"></div><div class="sh-t">'+esc(title)+'</div>'+(sub?'<div class="sh-s">'+esc(sub)+'</div>':'')+(items.length?'':'<div class="sh-e">'+esc(empty||'')+'</div>');
items.forEach(function(it){var b=document.createElement('button');b.type='button';b.className='sh-i'+(it.cls?' '+it.cls:'');b.innerHTML=it.icon+'<span>'+esc(it.label)+(it.note?'<small>'+esc(it.note)+'</small>':'')+'</span>'+(it.tail?'<i class="sh-eye" aria-hidden="true">'+it.tail+'</i>':'');
b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();close();setTimeout(it.run,0)});p.appendChild(b)});
o.appendChild(p);
function close(){o.remove();document.removeEventListener('keydown',key,true)}
function key(e){if(e.key==='Escape')close()}
o.addEventListener('click',function(e){if(e.target===o)close()});document.addEventListener('keydown',key,true);
var y0=null;p.addEventListener('touchstart',function(e){y0=p.scrollTop<=0?e.touches[0].clientY:null},{passive:true});
p.addEventListener('touchend',function(e){if(y0!=null&&e.changedTouches[0].clientY-y0>70)close();y0=null},{passive:true});
(document.body||document.documentElement).appendChild(o)}
/* ღია საკითხები, სადაც შეკვეთის ნომერი წერია (იგივე სია, რასაც „ჩატი და საკითხები“ აჩვენებს) */
var ISS={},q=[],run=0;
function issues(num,cb){var c=ISS[num];if(c&&Date.now()-c.at<120000){cb(c.rows);return}q.push([num,cb]);pump()}
function pump(){while(run<2&&q.length){(function(x){run++;fetch('/gm-tickets?q='+encodeURIComponent(x[0]),{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():{rows:[]}}).catch(function(){return null}).then(function(j){run--;
var rows=j&&j.rows?j.rows.filter(function(t){return !(String(t.id)===x[0]&&(String(t.title||'')+String(t.last||'')).indexOf(x[0])<0)}):null;if(rows)ISS[x[0]]={at:Date.now(),rows:rows};x[1](rows);pump()})})(q.shift())}}
/* მიმღები საწყობის ღია საკითხები: ყველა ღია საკითხი ერთხელ იტვირთება და საწყობის მისამართით იფილტრება (2026-12-08) */
var ALL=null,ALLat=0,ALLq=[],ALLb=0;
function allOpen(cb){if(ALL&&Date.now()-ALLat<120000){cb(ALL);return}ALLq.push(cb);if(ALLb)return;ALLb=1;
fetch('/gm-tickets',{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():null}).catch(function(){return null}).then(function(j){ALLb=0;var rows=j&&j.rows?j.rows:null;if(rows){ALL=rows;ALLat=Date.now()}var l=ALLq;ALLq=[];l.forEach(function(f){try{f(rows)}catch(e){}})})}
function nk(x){return String(x==null?'':x).toLowerCase().replace(/[^0-9a-z\u10d0-\u10ff]+/g,'')}
/* 2026-12-08: „N4“ აღარ ემთხვევა „N40“-ს — ნაწილობრივი დამთხვევა მხოლოდ მაშინ, როცა მის შემდეგ ციფრი არ მოდის */
function inn(a,b){var i=a.indexOf(b);while(i>=0){var nx=a.charAt(i+b.length);if(!/[0-9]/.test(nx)&&!(i>0&&/[0-9]/.test(a.charAt(i-1))&&/^[0-9]/.test(b)))return true;i=a.indexOf(b,i+1)}return false}
function same(p,w){p=nk(p);w=nk(w);return !!p&&!!w&&(p===w||(Math.min(p.length,w.length)>=8&&(inn(p,w)||inn(w,p))))}
function hr(name){try{window.name=name}catch(e){}location.href='/hr'}
/* ახალი საკითხი იმავე ფანჯარაში (2026-12-09): ტიპი, სასწრაფო, ტექსტი — /gm-tickets/create; სხვა გვერდზე აღარ გადადის */
var NTYPES=['პროდუქციის მომარაგება / ჰიგიენური','პროგრამული / IT მხარდაჭერა','ფინანსური საკითხი','სარემონტო სამუშაოები','ნივთის ამოცვლა','დაზიანებული ნივთი','ტექნიკური პრობლემა','საწყობის თანამშრომლების საჭიროებები','მომხმარებლის პრეტენზია','შვებულება','დაგვიანება / გაცდენა','ცვლის გადაცვლა','იდეა / განვითარების შეთავაზება','სხვადასხვა'];
function newIssue(num,place,recv){sheet('#'+num+' · ახალი საკითხი',place||'',[],'');
var p=document.querySelector('#gm-sheet .sh-p');if(!p)return;var f=document.createElement('div');f.className='sh-f sh-new';
var k1=document.createElement('div');k1.className='sh-k';k1.textContent='საკითხის ტიპი';
var sel=document.createElement('select');sel.className='sh-sel';sel.setAttribute('aria-label','საკითხის ტიპი');sel.innerHTML='<option value="">აირჩიეთ…</option>'+NTYPES.map(function(x,i){return '<option'+(i===0?' selected':'')+'>'+esc(x)+'</option>'}).join('');
var k2=document.createElement('div');k2.className='sh-k';k2.textContent='აღწერა';
var ta=document.createElement('textarea');ta.setAttribute('aria-label','საკითხის აღწერა');ta.maxLength=4900;ta.placeholder='დაწერეთ, რა მოხდა…';
var ul=document.createElement('label');ul.className='sh-urg';ul.innerHTML='<input type="checkbox"> <span>⚡ სასწრაფო</span>';
var r1=document.createElement('div');r1.className='sh-r';var go=document.createElement('button');go.type='button';go.className='go';go.textContent='საკითხის დარეგისტრირება';r1.appendChild(go);
var w=document.createElement('div');w.className='sh-w';w.setAttribute('role','alert');
[k1,sel,k2,ta,ul,r1,w].forEach(function(x){f.appendChild(x)});p.appendChild(f);
f.addEventListener('click',function(e){e.stopPropagation()});
go.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var ty=sel.value,m=ta.value.trim();
if(!ty){w.textContent='აირჩიეთ საკითხის ტიპი.';sel.focus();return}if(!m){w.textContent='დაწერეთ აღწერა.';ta.focus();return}
go.disabled=true;go.textContent='იგზავნება…';w.textContent='';
var mt=document.querySelector('meta[name="csrf-token"]'),csrf=mt?mt.getAttribute('content'):'';
var tok=csrf?Promise.resolve(csrf):fetch('/gm-tickets/full?id=0',{credentials:'same-origin',cache:'no-store'}).then(function(r){return r.json()}).then(function(j){return j.csrf||''});
tok.then(function(c){var h={'Content-Type':'application/json',Accept:'application/json','X-Requested-With':'XMLHttpRequest'};if(c)h['X-CSRF-TOKEN']=c;
return fetch('/gm-tickets/create',{method:'POST',credentials:'same-origin',headers:h,body:JSON.stringify({type:ty,message:'შეკვეთა #'+num+(place?' ('+place+')':'')+'\n'+m,urgent:ul.querySelector('input').checked,branch:recv||''})})})
.then(function(r){if(!r.ok)throw r.status;return r.json()}).then(function(j){if(!j||!j.ok)throw 0;try{ISS={};ALLat=0}catch(x){}
f.innerHTML='';var ok=document.createElement('div');ok.className='sh-e sh-ok';ok.textContent='საკითხი #'+j.id+' დარეგისტრირდა.'+(j.added?' მიმღები ფილიალის თანამშრომლები დაემატა ('+j.added+').':'');f.appendChild(ok);
var r2=document.createElement('div');r2.className='sh-r';var vb=document.createElement('button');vb.type='button';vb.className='go';vb.textContent='საკითხის ნახვა';vb.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();view({id:j.id,title:ty,statusLabel:'მიმდინარე',place:place||''})});r2.appendChild(vb);f.appendChild(r2);
})
.catch(function(c){go.disabled=false;go.textContent='საკითხის დარეგისტრირება';w.textContent=c===419?'სესია ამოიწურა — გადატვირთეთ გვერდი.':c===422?'შეამოწმეთ ველები.':'ვერ დარეგისტრირდა — სცადეთ ხელახლა.'})});
setTimeout(function(){try{ta.focus()}catch(e){}},50)}
/* საკითხის ნახვა იმავე ფანჯარაში (2026-12-08): იგივე სია-ფანჯარა, შიგნით მიმოწერა; ცარიელ ადგილზე დაჭერით იხურება */
var STL={cancel:'გაუქმებული',pending:'მიმდინარე',preparing:'მუშავდება',done:'შესრულებული',completed:'დასრულებული',show_user:'შენიშვნა'};
function when(x){try{var d=new Date(x);if(isNaN(d))return '';var z=function(n){return (n<10?'0':'')+n};return z(d.getDate())+'.'+z(d.getMonth()+1)+' '+z(d.getHours())+':'+z(d.getMinutes())}catch(e){return ''}}
function view(t){var ttl='#'+t.id+' · '+(t.title||'საკითხი');
sheet(ttl,[t.statusLabel,t.place].filter(Boolean).join(' · ')||'',[{icon:I.sms,label:'პასუხის დაწერა',note:'გაიხსნება საკითხების გვერდი',run:function(){hr('gmdo:issue:'+t.id)}}],'');
var p=document.querySelector('#gm-sheet .sh-p');if(!p)return;var first=p.querySelector('.sh-i');
var ld=document.createElement('div');ld.className='sh-e';ld.textContent='იტვირთება…';p.insertBefore(ld,first);
fetch('/gm-tickets/full?id='+encodeURIComponent(t.id),{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():null}).catch(function(){return null}).then(function(j){
if(!ld.parentNode)return;var it=null;((j&&j.issues)||[]).forEach(function(x){if(String(x.id)===String(t.id))it=x});
if(!it){ld.textContent='საკითხი ვერ ჩაიტვირთა — სცადეთ ხელახლა.';return}
var me=j.me&&j.me.id,sb=p.querySelector('.sh-s');if(sb){var nm=(it.users||[]).map(function(u){return u.name}).filter(Boolean),st0=STL[it.status]||it.status;sb.textContent=[st0,nm.slice(0,4).join(', ')].filter(Boolean).join(' · ');if(nm.length>4){var mo=document.createElement('button');mo.type='button';mo.className='sh-more';mo.textContent=' … +'+(nm.length-4);mo.setAttribute('aria-label','ყველა მონაწილის ჩვენება');mo.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();sb.textContent=[st0,nm.join(', ')].filter(Boolean).join(' · ')});sb.appendChild(mo)}}
var ms=it.messages||[];if(!ms.length){ld.textContent='შეტყობინება არ არის.';return}
ms.forEach(function(m){var d=document.createElement('div');d.className='sh-m'+(m.uid===me?' me':'');
d.innerHTML='<b>'+esc([m.name,m.place,when(m.at)].filter(Boolean).join(' · '))+'</b>'+esc(String(m.text||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').trim())+(m.img?'<img alt="" loading="lazy" src="'+esc(m.img)+'">':'');p.insertBefore(d,first)});
ld.remove();form(it,j.csrf||'')});
function form(it,csrf){if(first)first.remove();var f=document.createElement('div');f.className='sh-f';
var ta=document.createElement('textarea');ta.setAttribute('aria-label','პასუხი');ta.placeholder='დაწერეთ პასუხი…';ta.maxLength=5000;
var r1=document.createElement('div');r1.className='sh-r';var go=document.createElement('button');go.type='button';go.className='go';go.textContent='პასუხის გაგზავნა';r1.appendChild(go);
var k=document.createElement('div');k.className='sh-k';k.textContent='სტატუსი';var r2=document.createElement('div');r2.className='sh-r';var w=document.createElement('div');w.className='sh-w';w.setAttribute('role','alert');
function send(path,body,btn){var all=[].slice.call(f.querySelectorAll('button'));all.forEach(function(b){b.disabled=true});w.textContent='';var h={'Content-Type':'application/json',Accept:'application/json','X-Requested-With':'XMLHttpRequest'};if(csrf)h['X-CSRF-TOKEN']=csrf;
fetch('/gm-tickets/'+it.id+'/'+path,{method:'POST',credentials:'same-origin',headers:h,body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw r.status;return r.json()}).then(function(){try{ISS={};ALLat=0}catch(e){}view(t)})
.catch(function(c){all.forEach(function(b){b.disabled=false});w.textContent=c===403?'ამ საკითხზე მოქმედების უფლება არ გაქვთ.':'ვერ შესრულდა — სცადეთ ხელახლა.'})}
go.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var m=ta.value.trim();if(!m){w.textContent='ჯერ დაწერეთ პასუხი.';ta.focus();return}send('message',{message:m},go)});
[['pending','მიმდინარე'],['done','შესრულებული'],['completed','დასრულებული'],['cancel','გაუქმებული']].forEach(function(x){var b=document.createElement('button');b.type='button';b.textContent=x[1];if(it.status===x[0]){b.className='on';b.setAttribute('aria-pressed','true')}
b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(it.status===x[0])return;send('status',{status:x[0]},b)});r2.appendChild(b)});
f.appendChild(ta);f.appendChild(r1);f.appendChild(k);f.appendChild(r2);f.appendChild(w);p.appendChild(f);try{p.scrollTop=p.scrollHeight}catch(e){}}}
function row(tr){try{
if(tr.getAttribute('data-sn')||tr.children.length<7)return;tr.setAttribute('data-sn','1');
var td=tr.children,nb=td[1].querySelector('.o-num'),num=nb?(nb.textContent||'').trim():'';
/* სტატუსი */
var bd=td[4].querySelector('.badge');if(bd){var t=(bd.textContent||'').trim(),k=bd.classList.contains('bg-success')||/გამზადებული|მიღებული|დასრულებული/.test(t)?'ok':bd.classList.contains('bg-warning')?'warn':bd.classList.contains('bg-danger')?'bad':'';
var sp=document.createElement('span');sp.className='rc-st'+(k?' '+k:'');sp.innerHTML=(k==='ok'?I.ok:'')+'<span>'+esc(t)+'</span>';td[4].appendChild(sp)}
/* მარშრუტი: „გამგზ: X <br> მიმღ: Y“ */
var raw=(td[2].innerText||td[2].textContent||''),a=((raw.match(/გამგზ[^:]*:\s*([^\n]*)/)||[])[1]||'').split(/\s*მიმღ[^:]*:/)[0].trim(),b=((raw.match(/მიმღ[^:]*:\s*([^\n]*)/)||[])[1]||'').trim();
if(a||b){var keep=document.createElement('div');keep.style.display='none';while(td[2].firstChild)keep.appendChild(td[2].firstChild);
var rt=document.createElement('div');rt.className='rc-rt'+(a&&b?'':' rc-one');
rt.innerHTML=(a?'<span class="rc-dot"></span><div><small>გამგზავნი საწყობი</small><b>'+esc(a)+'</b></div>':'')+(b?I.pin+'<div><small>მიმღები საწყობი</small><b>'+esc(b)+'</b></div>':'');
td[2].appendChild(rt);td[2].appendChild(keep)}
/* ჩატი (მიმღებ საწყობთან) და მიმდინარე საკითხები */
var line=document.createElement('div');line.className='sn-row';
var peer=b||a;if(peer){var ch=document.createElement('a');ch.className='sn-b sn-chat';ch.href='/hr';ch.setAttribute('aria-label','ჩატი — '+peer);ch.innerHTML=I.sms+'<span>ჩატი</span>';
ch.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();hr('gmdo:chatto:'+encodeURIComponent(peer))});line.appendChild(ch)}
if(num){var is=document.createElement('button');is.type='button';is.className='sn-b sn-iss';is.innerHTML='<span class="sn-n z">0</span><span>მიმდინარე საკითხები</span>';line.appendChild(is);
var got=null,gA=null,gB=null;function mix(){var m={},l=[];(gB||[]).concat(gA||[]).forEach(function(t){if(t&&!m[t.id]){m[t.id]=1;l.push(t)}});got=(gA||gB)?l:null;var n=l.length,c=is.querySelector('.sn-n');c.textContent=n>99?'99+':String(n);c.classList.toggle('z',!n)}
issues(num,function(rows){gA=rows;mix()});if(b)allOpen(function(rows){gB=rows?rows.filter(function(t){return same(t.place,b)}):null;mix()});
is.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var list=(got||[]).map(function(t){return {icon:I.iss,label:'#'+t.id+' · '+(t.title||'საკითხი'),note:[t.statusLabel,t.last].filter(Boolean).join(' · '),tail:I.eye,run:function(){view(t)}}});
list.push({icon:I.plus,label:'ახალი საკითხი',cls:'grn',run:function(){newIssue(num,b||a,b)}});
sheet('#'+num+' · საკითხები',got==null?'იტვირთება ან ვერ ჩაიტვირთა — სცადეთ ხელახლა.':(got.length?(b?'მიმღები საწყობის ღია საკითხები და ისინი, სადაც ეს შეკვეთაა ნახსენები':'ღია საკითხები, სადაც ეს შეკვეთაა ნახსენები'):''),list,'')})}
/* მოქმედებები */
var acts=td[6].querySelector('.o-acts'),links=acts?[].slice.call(acts.querySelectorAll('a,button')):[];
var main=links.filter(function(x){return /\/orders\/edit\/\d+/.test(x.getAttribute('href')||'')})[0];
var bar=document.createElement('div');bar.className='rc-bar';
if(main){var go=document.createElement('a');go.className='rc-go';go.href=main.getAttribute('href');go.innerHTML=I.box+'<span>შეკვეთის აგროვება</span>';
go.addEventListener('click',function(){try{var id=(/\/orders\/edit\/(\d+)/.exec(go.getAttribute('href'))||[])[1];if(id&&num){var mp={};try{mp=JSON.parse(localStorage.getItem('gm_ordnum')||'{}')||{}}catch(x){}if(Object.keys(mp).length>40)mp={};mp[id]=num;localStorage.setItem('gm_ordnum',JSON.stringify(mp))}}catch(x){}});bar.appendChild(go)}
if(links.length){var mb=document.createElement('button');mb.type='button';mb.className='rc-more';mb.setAttribute('aria-label','სხვა მოქმედებები');mb.textContent='•••';
mb.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();
var cur=[].slice.call((td[6].querySelector('.o-acts')||document.createElement('i')).querySelectorAll('a,button'));
var items=cur.map(function(x){var t=ttl(x);return {x:x,t:t,i:ORDER.indexOf(t)}}).filter(function(o){return o.t}).sort(function(p,q){return (p.i<0?99:p.i)-(q.i<0?99:q.i)}).map(function(o){
return {icon:icon(o.t,o.x),label:NAME[o.t]||o.t,cls:o.x.classList.contains('btn-danger')?'red':o.x.classList.contains('btn-success')?'grn':'',run:function(){o.x.click()}}});
sheet(num?'#'+num:'მოქმედებები','',items,'მოქმედება არ არის')});bar.appendChild(mb)}
/* „შეკვეთის გაწერა“ ბარათზევე (2026-12-08): იგივე მოქმედება, რაც „•••“ სიაშია */
var fin=links.filter(function(x){return ttl(x)==='შეკვეთის გაწერა'})[0];
if(fin){var fb2=document.createElement('button');fb2.type='button';fb2.className='sn-b sn-fin';fb2.innerHTML=I.ok+'<span>შეკვეთის გაწერა</span>';
fb2.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var c=[].slice.call((td[6].querySelector('.o-acts')||document.createElement('i')).querySelectorAll('a,button')).filter(function(x){return ttl(x)==='შეკვეთის გაწერა'})[0];if(c)c.click()});line.appendChild(fb2)}
if(line.children.length)td[6].insertBefore(line,td[6].firstChild);
td[6].insertBefore(bar,line.parentNode?line.nextSibling:td[6].firstChild);
}catch(e){}}
function head(){try{var h=document.querySelector('.page-title-box h4');if(h&&h.firstChild&&h.firstChild.nodeType===3&&h.firstChild.nodeValue!=='შეკვეთის აგროვება')h.firstChild.nodeValue='შეკვეთის აგროვება';
var inp=document.querySelector('#blogs_filter input');if(inp&&inp.placeholder!=='ნომერი ან საწყობი')inp.placeholder='ნომერი ან საწყობი';
if(!PH){var f=document.getElementById('blogs_filter'),tb=document.getElementById('blogs'),cb=tb&&tb.closest?tb.closest('.card-body'):null,fr=null;if(cb)[].forEach.call(cb.children,function(c){if(!fr&&c.classList&&c.classList.contains('row')&&c.classList.contains('mb-3'))fr=c});if(fr&&!fr.classList.contains('gm-snd-frow'))fr.classList.add('gm-snd-frow');if(f&&fr&&!f.querySelector('.sn-flt')){var fb=document.createElement('button');fb.type='button';fb.className='sn-flt';fb.setAttribute('aria-expanded','false');fb.innerHTML=sv('<path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/>')+'<span>ფილტრი</span>'+sv('<path d="m6 9 6 6 6-6"/>',2.4);fb.addEventListener('click',function(e){e.preventDefault();var on=document.documentElement.classList.toggle('gm-snd-fo');fb.setAttribute('aria-expanded',on?'true':'false')});f.insertBefore(fb,f.firstChild)}}}catch(e){}}
function all(){try{head();[].forEach.call(document.querySelectorAll('#blogs tbody tr'),row)}catch(e){}}
function boot(){all();try{window.jQuery('#blogs').on('draw.dt',function(){setTimeout(all,0)})}catch(e){}setInterval(all,1200)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,0)});else setTimeout(boot,0);
}catch(e){}
})();

;(function(){/* ტელეფონი · შეკვეთის რედაქტირება/მიღება (/admin/orders/edit/<id>/<type>): ზედა ზოლი (უკან · სტატუსი · პარამეტრები), შეკვეთის ნომერი, „შენახვა“ ჩნდება მხოლოდ ცვლილების შემდეგ, „დამატება“, საძიებო ველი კამერით. ფორმა, ველები და ღილაკების მოქმედება იგივეა — იცვლება განლაგება. */
try{
var mm=/^\/admin\/orders\/edit\/(\d+)\/(\d+)\/?$/.exec(location.pathname);if(!mm)return;
if(!window.matchMedia||!window.matchMedia('(max-width: 767px)').matches)return;
var OID=mm[1],P='#6d4fd1';
var chev="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231f1a33' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";
var srch="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236d4fd1' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m20 20-3.500-3.500'/%3E%3C/svg%3E\")";
var css=
'html.gm-oed .page-title-box{display:none!important}'+
'html.gm-oed .page-content .card:has(>div>.card-body>form){background:transparent!important;border:0!important;box-shadow:none!important}'+
'html.gm-oed .page-content .card>div>.card-body:has(>form){padding:0!important}'+
'html.gm-oed .oe-top{display:flex;align-items:center;gap:8px;margin:2px 0 12px}'+
'html.gm-oed .oe-back{flex:none;width:36px;height:46px;border:0;background:transparent;color:#14121f;padding:0;display:grid;place-items:center}'+
'html.gm-oed .oe-back svg{width:26px;height:26px}'+
'html.gm-oed .oe-st{flex:0 1 auto;min-width:0}'+
'html.gm-oed .oe-st select{height:46px!important;width:auto!important;max-width:100%;padding:0 40px 0 16px!important;border:1px solid #d9d0f5!important;border-radius:14px!important;font-size:16px!important;font-weight:700!important;color:#14121f!important;-webkit-appearance:none;appearance:none;background-image:'+chev+'!important;background-repeat:no-repeat!important;background-position:right 12px center!important;background-size:20px!important;text-overflow:ellipsis}'+
'html.gm-oed .oe-set{flex:none;margin-left:auto;display:inline-flex;align-items:center;gap:8px;height:46px;padding:0 14px;border:1px solid #d9d0f5;border-radius:14px;background-image:linear-gradient(#faf8ff,#faf8ff);color:#14121f;font-size:15px;font-weight:700}'+
'html.gm-oed .oe-set svg{width:22px;height:22px;color:#2a1f5c}'+
'html.gm-oed .oe-set[aria-expanded="true"]{border-color:'+P+';background-image:linear-gradient(#efe9ff,#efe9ff)}'+
'html.gm-oed .oe-num{margin:0 2px 10px;font-size:20px;font-weight:800;color:#5a4a8a;letter-spacing:.01em}'+
'html.gm-oed .oe-num:empty{display:none}'+
'html.gm-oed .oe-panel{margin:0 0 12px}'+
'html.gm-oed .oe-panel[hidden]{display:none!important}'+
'html.gm-oed.oe-pop .oe-top,html.gm-oed.oe-pop .oe-num,html.gm-oed.oe-pop .oe-acts,html.gm-oed.oe-pop #mobileFilter,html.gm-oed.oe-pop .mobile-orders,html.gm-oed.oe-pop #orderTable,html.gm-oed.oe-pop .page-content .pagination{display:none!important}'+
'html.gm-oed .oe-ph{display:flex;align-items:center;gap:8px;margin:2px 0 14px}'+
'html.gm-oed .oe-ph>b{font-size:21px;font-weight:800;color:#14121f}'+
'html.gm-oed .oe-pnum{margin-left:auto;font-size:18px;font-weight:800;color:#5a4a8a}'+
'html.gm-oed .oe-pc{background:#fff;border:1px solid #e3dcf5;border-radius:18px;padding:6px 16px;margin:0 0 14px}'+
'html.gm-oed .oe-pc.oe-cour:has(>.order_type_courier[style*="display:none"]),html.gm-oed .oe-pc.oe-cour:has(>.order_type_courier[style*="display: none"]){display:none!important}'+
'html.gm-oed .oe-pt{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0}'+
'html.gm-oed .oe-pt>b{font-size:20px;font-weight:800;color:#14121f}'+
'html.gm-oed .oe-pr{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;border-top:1px solid #ebe6f7}'+
'html.gm-oed .oe-pl{font-size:15px;color:#4b4366}'+
'html.gm-oed .oe-pv{min-width:0}'+
'html.gm-oed .oe-pv small{display:block;font-size:13.5px;color:#5a5470}'+
'html.gm-oed .oe-pv b{display:block;margin-top:2px;font-size:16.5px;font-weight:800;color:#14121f;overflow-wrap:anywhere}'+
'html.gm-oed .oe-ib{flex:none;width:48px;height:42px;display:grid;place-items:center;border:1px solid #d9d0f5;border-radius:13px;background-image:linear-gradient(#faf8ff,#faf8ff);color:#4b2fc0!important;padding:0}'+
'html.gm-oed .oe-ib svg{width:22px;height:22px}'+
'html.gm-oed .oe-ib[aria-expanded="true"]{border-color:#6d4fd1;background-image:linear-gradient(#efe9ff,#efe9ff)}'+
'html.gm-oed .oe-tb{flex:none;display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 14px;border:1px solid #d9d0f5;border-radius:13px;background-image:linear-gradient(#faf8ff,#faf8ff);color:#4b2fc0!important;font-size:15px;font-weight:700;text-decoration:none!important}'+
'html.gm-oed .oe-tb svg{width:20px;height:20px}'+
'html.gm-oed .oe-fsel{height:42px;min-width:150px;padding:0 38px 0 14px;border:1px solid #d9d0f5;border-radius:13px;font-size:15px;font-weight:600;color:#14121f;-webkit-appearance:none;appearance:none;background-image:'+chev+'!important;background-repeat:no-repeat!important;background-position:right 10px center!important;background-size:18px!important}'+
'html.gm-oed .oe-seg{display:flex;border:1px solid #d9d0f5;border-radius:13px;overflow:hidden}'+
'html.gm-oed .oe-seg button{display:inline-flex;align-items:center;gap:7px;height:44px;padding:0 12px;border:0;background-image:linear-gradient(#fff,#fff);color:#14121f;font-size:14.5px;font-weight:600;white-space:nowrap}'+
'html.gm-oed .oe-seg button svg{width:20px;height:20px}'+
'html.gm-oed .oe-seg button.on{background-image:linear-gradient(#ece5ff,#ece5ff);color:#4b2fc0;font-weight:800;box-shadow:inset 0 0 0 1px #c9bcf3;border-radius:12px}'+
'html.gm-oed .oe-note{padding:0 0 10px;font-size:13.5px;color:#5a5470}'+
'html.gm-oed .oe-slot>.order_type_office{display:block!important;margin:0 0 12px!important}'+
'html.gm-oed .oe-slot>.order_type_office[hidden]{display:none!important}'+
'html.gm-oed .oe-slot label{display:none}'+
'html.gm-oed[data-oef="pending"] .mobile-orders [data-sec="done"],html.gm-oed[data-oef="done"] .mobile-orders [data-sec="pending"]{display:none!important}'+
'html.gm-oed .oe-acts{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 12px}'+
'html.gm-oed .oe-acts .oe-save{display:none!important;align-items:center;gap:10px;height:48px;margin:0!important;padding:0 18px!important;border:1.5px solid '+P+'!important;border-radius:14px!important;background-image:linear-gradient(#f6f2ff,#f6f2ff)!important;color:#4b2fc0!important;font-size:16px!important;font-weight:800!important;box-shadow:none!important}'+
'html.gm-oed.oe-dirty .oe-acts .oe-save{display:inline-flex!important}'+
'html.gm-oed .oe-acts .oe-save svg{width:24px;height:24px}'+
'html.gm-oed .oe-acts .oe-add{margin-left:auto!important;display:inline-flex!important;align-items:center;gap:10px;width:auto!important;height:48px!important;padding:0 18px!important;border:1px solid #d9d0f5!important;border-radius:14px!important;background-image:linear-gradient(#faf8ff,#faf8ff)!important;color:#4b2fc0!important;font-size:16px!important;font-weight:800!important;box-shadow:none!important;text-decoration:none!important}'+
'html.gm-oed .oe-acts .oe-add i{font-size:16px}'+
'html.gm-oed .oe-empty{display:none!important}'+
'html.gm-oed #mobileFilter{gap:8px;margin:0 0 14px!important}'+
'html.gm-oed #mobileFilter #filterInput{flex:1 1 auto;min-width:0;height:52px!important;margin:0!important;padding:0 12px 0 46px!important;border:1px solid #e3def0!important;border-radius:16px!important;font-size:16px!important;background-image:'+srch+'!important;background-repeat:no-repeat!important;background-position:14px 50%!important;background-size:22px!important;box-shadow:none!important}'+
'html.gm-oed #mobileFilter #scanBarcodeBtn{flex:none;width:58px;height:52px;border-radius:16px!important;display:grid;place-items:center;padding:0!important}'+
'html.gm-oed #mobileFilter .btn-danger{flex:none;width:44px;height:52px;border-radius:16px!important;padding:0!important}';
var st=document.createElement('style');st.id='gm-oed-css';st.textContent=css;(document.head||document.documentElement).appendChild(st);
document.documentElement.classList.add('gm-oed');
var I={back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>',
gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 13.500a7.600 7.600 0 0 0 0-3l2-1.500-2-3.400-2.400.9a7.600 7.600 0 0 0-2.600-1.500L14 2.500h-4l-.4 2.500A7.600 7.600 0 0 0 7 6.500l-2.400-.9-2 3.400 2 1.500a7.600 7.600 0 0 0 0 3l-2 1.500 2 3.400 2.400-.9a7.600 7.600 0 0 0 2.600 1.500l.4 2.500h4l.4-2.500a7.600 7.600 0 0 0 2.600-1.500l2.400.9 2-3.400z"/></svg>',
save:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h11l4 4v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8 3v5h7V3M7 21v-7h10v7"/></svg>'};
function build(){try{
var form=document.querySelector('.page-content form[action*="/admin/orders/"][action$="/update"]');if(!form||form.getAttribute('data-oe'))return;
var sel=form.querySelector('select[name="status"]');if(!sel)return;form.setAttribute('data-oe','1');
var top=document.createElement('div');top.className='oe-top';
var bk=document.createElement('button');bk.type='button';bk.className='oe-back';bk.setAttribute('aria-label','უკან');bk.innerHTML=I.back;
bk.addEventListener('click',function(){try{if(history.length>1&&document.referrer&&document.referrer.indexOf(location.origin)===0){history.back();return}}catch(e){}location.href='/admin/orders/3/'+mm[2]});
var sw=document.createElement('div');sw.className='oe-st';var row=sel.closest('.mb-3.row')||sel.parentNode;sel.setAttribute('aria-label','სტატუსი');sw.appendChild(sel);if(row&&row!==sw)row.className+=' oe-empty';
var gb=document.createElement('button');gb.type='button';gb.className='oe-set';gb.setAttribute('aria-expanded','false');gb.innerHTML=I.gear+'<span>პარამეტრები</span>';
top.appendChild(bk);top.appendChild(sw);top.appendChild(gb);
var num=document.createElement('div');num.className='oe-num';try{var map=JSON.parse(localStorage.getItem('gm_ordnum')||'{}');if(map&&map[OID])num.textContent='#'+map[OID]}catch(e){}
var acts=document.createElement('div');acts.className='oe-acts';
var sb=form.querySelector('button[type="submit"].btn-primary');if(sb){var holder=sb.parentNode;sb.classList.add('oe-save');sb.innerHTML=I.save+'<span>შენახვა</span>';acts.appendChild(sb);if(holder&&holder!==form&&!holder.children.length)holder.className+=' oe-empty'}
var add=form.querySelector('#mobileFilter .edit-order-detail');if(add){add.classList.add('oe-add');if(!add.querySelector('.oe-l')){var l=document.createElement('span');l.className='oe-l';l.textContent='დამატება';add.appendChild(l)}acts.appendChild(add)}
var panel=document.createElement('div');panel.className='oe-panel';panel.hidden=true;
var info=form.querySelector(':scope>.card.border-0'),vals=info?[].map.call(info.querySelectorAll('.fw-semibold'),function(x){return (x.textContent||'').replace(/\s+/g,' ').trim()}):[];
var office=form.querySelector(':scope>.order_type_office'),courier=form.querySelector(':scope>.order_type_courier');
var snd={};try{snd=(JSON.parse(localStorage.getItem('gm_ordsnd')||'{}')||{})[OID]||{}}catch(e){}
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var IC={dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10.500l5 5 5-5M5 20h14"/></svg>',
pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15.500 5.500l3 3L8 19l-4 1 1-4z"/></svg>',
sms:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.500a8.500 8.500 0 0 1-12.300 7.600L3 21l1.900-5.200A8.500 8.500 0 1 1 21 11.500z"/><path d="M8.500 11.500h.01M12 11.500h.01M15.500 11.500h.01"/></svg>',
rf:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 0 1-14 5.300M4 12a8 8 0 0 1 14-5.300"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>',
pg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l4 4v14H7z"/><path d="M10 9h3M10 13h5"/></svg>',
ls:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/></svg>'};
panel.innerHTML=
'<div class="oe-ph"><button type="button" class="oe-back oe-pclose" aria-label="უკან">'+I.back+'</button><b>პარამეტრები</b><span class="oe-pnum">'+esc(num.textContent)+'</span></div>'+
'<div class="oe-pc"><div class="oe-pt"><b>პროდუქტების სია</b><a class="oe-ib" target="_blank" rel="noopener" href="/admin/orders/export_order_detail_excel/'+OID+'" aria-label="ექსელში ჩამოტვირთვა" title="ექსელში ჩამოტვირთვა">'+IC.dl+'</a></div>'+
'<div class="oe-pr"><span class="oe-pl">ფილტრი</span><select class="oe-fsel" aria-label="ფილტრი"><option value="all">ყველა</option><option value="pending">შესაგროვებელი</option><option value="done">შეგროვებული</option></select></div>'+
'<div class="oe-pr"><span class="oe-pl">ჩვენება</span><div class="oe-seg" role="group" aria-label="ჩვენება"><button type="button" data-m="pages">'+IC.pg+'<span>გვერდებად</span></button><button type="button" data-m="full">'+IC.ls+'<span>სრული სია</span></button></div></div><div class="oe-note" hidden></div></div>'+
'<div class="oe-pc"><div class="oe-pt"><b>შიდა გადაზიდვა</b></div>'+
'<div class="oe-pr"><div class="oe-pv"><small>გამგზავნი საწყობი</small><b>'+esc(vals[0]||'—')+'</b></div>'+(office?'<button type="button" class="oe-ib oe-edit" aria-label="გამგზავნი საწყობის შეცვლა" aria-expanded="false">'+IC.pen+'</button>':'')+'</div><div class="oe-slot"></div>'+
'<div class="oe-pr"><div class="oe-pv"><small>მიმღები საწყობი</small><b>'+esc(vals[1]||'—')+'</b></div></div>'+
(snd.n||snd.t?'<div class="oe-pr"><div class="oe-pv"><small>გამგზავნი</small><b>'+esc(snd.n||snd.t)+'</b></div>'+(snd.t?'<a class="oe-tb" href="sms:'+esc(snd.t)+'">'+IC.sms+'<span>სმს</span></a>':'')+'</div>':'')+
'<div class="oe-pr"><div class="oe-pv"><small>თანამშრომელი</small><b>'+esc(vals[2]||'—')+'</b></div><button type="submit" class="oe-tb oe-upd">'+IC.rf+'<span>განახლება</span></button></div></div>';
if(info){info.style.display='none';panel.appendChild(info)}
var slot=panel.querySelector('.oe-slot');if(office){office.hidden=true;slot.appendChild(office)}
if(courier){var cw=document.createElement('div');cw.className='oe-pc oe-cour';cw.appendChild(courier);panel.appendChild(cw)}
var eb=panel.querySelector('.oe-edit');if(eb)eb.addEventListener('click',function(){office.hidden=!office.hidden;eb.setAttribute('aria-expanded',String(!office.hidden))});
function pop(on){panel.hidden=!on;document.documentElement.classList.toggle('oe-pop',on);gb.setAttribute('aria-expanded',String(on));try{window.scrollTo(0,0)}catch(e){}}
gb.addEventListener('click',function(){pop(panel.hidden)});
panel.querySelector('.oe-pclose').addEventListener('click',function(){pop(false)});
/* ფილტრი: ყველა / შესაგროვებელი / შეგროვებული */
var box=document.querySelector('.mobile-orders');
function mark(){if(!box)return;var sec='pending';[].forEach.call(box.children,function(x){if(x.classList.contains('section-title')){sec=x.classList.contains('success')?'done':'pending';x.setAttribute('data-sec',sec)}else if(x.classList.contains('order-card-new'))x.setAttribute('data-sec',sec)})}
var fs=panel.querySelector('.oe-fsel');
function setF(v){if(['all','pending','done'].indexOf(v)<0)v='all';fs.value=v;document.documentElement.setAttribute('data-oef',v);try{localStorage.setItem('gm_oe_f',v)}catch(e){}}
fs.addEventListener('change',function(){setF(fs.value)});
/* ჩვენება: გვერდებად (სერვერის გვერდები, 20-20) / სრული სია (დანარჩენი გვერდები იტვირთება და ემატება) */
var seg=panel.querySelector('.oe-seg'),note=panel.querySelector('.oe-note'),loaded=false,busy=false;
function pager(){return document.querySelector('.page-content .pagination')}
function pages(){var mx=1;[].forEach.call(document.querySelectorAll('.page-content .pagination a[href*="page="]'),function(a){var m=/[?&]page=(\d+)/.exec(a.getAttribute('href')||'');if(m)mx=Math.max(mx,+m[1])});return mx}
function say(t){note.hidden=!t;note.textContent=t||''}
function full(){if(loaded||busy||!box)return;var n=pages();if(n<2){loaded=true;return}busy=true;say('იტვირთება…');
var cur=+((/[?&]page=(\d+)/.exec(location.search)||[])[1]||1),list=[];for(var i=1;i<=n;i++)if(i!==cur)list.push(i);
var have={};[].forEach.call(box.querySelectorAll('.save-qty[data-id]'),function(b){have[b.getAttribute('data-id')]=1});
var chain=Promise.resolve();list.forEach(function(pn){chain=chain.then(function(){var u=new URL(location.href);u.searchParams.set('page',pn);return fetch(u.toString(),{credentials:'same-origin'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){
var d=new DOMParser().parseFromString(t,'text/html'),src=d.querySelector('.mobile-orders');if(!src)return;var sec='pending';
[].slice.call(src.children).forEach(function(x){if(x.classList.contains('section-title')){sec=x.classList.contains('success')?'done':'pending';if(!box.querySelector('.section-title'+(sec==='done'?'.success':'.pending')))box.appendChild(document.importNode(x,true));return}
if(!x.classList.contains('order-card-new'))return;var b=x.querySelector('.save-qty[data-id]'),id=b&&b.getAttribute('data-id');if(id&&have[id])return;if(id)have[id]=1;
var nx=document.importNode(x,true);[].forEach.call(nx.querySelectorAll('img[data-src]'),function(im){im.setAttribute('src',im.getAttribute('data-src'))});
var anchor=null;if(sec==='pending'){anchor=box.querySelector('.section-title.success')}box.insertBefore(nx,anchor)})})})});
chain.then(function(){loaded=true;busy=false;say('');mark();var p=pager();if(p)p.style.display='none'}).catch(function(){busy=false;say('სრული სია ვერ ჩაიტვირთა — სცადეთ თავიდან.');setM('pages',true)})}
function setM(v,quiet){if(v!=='full')v='pages';[].forEach.call(seg.children,function(b){b.classList.toggle('on',b.getAttribute('data-m')===v);b.setAttribute('aria-pressed',String(b.getAttribute('data-m')===v))});
try{localStorage.setItem('gm_oe_m',v)}catch(e){}
if(v==='full'){full()}else if(loaded&&!quiet){location.reload()}}
[].forEach.call(seg.children,function(b){b.addEventListener('click',function(){setM(b.getAttribute('data-m'))})});
mark();var f0='all',m0='pages';try{f0=localStorage.getItem('gm_oe_f')||'all';m0=localStorage.getItem('gm_oe_m')||'pages'}catch(e){}
setF(f0);setM(m0,true);
var first=form.firstElementChild;while(first&&first.tagName==='INPUT'&&first.type==='hidden')first=first.nextElementSibling;
form.insertBefore(top,first);form.insertBefore(num,first);
/* 2026-12-10: შეკვეთის ნომრის ქვეშ — მიმღები საწყობი და შესული თანამშრომლის სახელი, გვარი */
try{var who=document.createElement('div');who.className='oe-who';who.style.cssText='margin:-4px 2px 12px;font-size:15px;font-weight:700;line-height:1.45;color:#4a3f78';
var wr=(vals[1]||'').trim(),wm=String(window.__gmOrdMe||'').trim();
function wl(t,v){var d=document.createElement('div');var k=document.createElement('span');k.style.cssText='font-weight:500;opacity:.75';k.textContent=t+': ';d.appendChild(k);d.appendChild(document.createTextNode(v));return d}
if(wr)who.appendChild(wl('მიმღები საწყობი',wr));if(wm)who.appendChild(wl('შესულია',wm));
if(who.children.length){var rb=document.createElement('button');rb.type='button';rb.className='oe-rfb';rb.style.cssText='margin-top:8px;display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border:1.5px solid #c9c2ea;border-radius:14px;background:#fff;color:#4a3f78;font-size:15px;font-weight:700';rb.innerHTML=(typeof IC!=='undefined'&&IC.rf?IC.rf:'')+'<span>განახლება</span>';rb.addEventListener('click',function(e){e.preventDefault();location.reload()});who.appendChild(rb);form.insertBefore(who,first);var oc=document.createElement('style');oc.textContent='html.gm-oed.oe-pop .oe-who{display:none!important}';document.head.appendChild(oc)}}catch(e){}
form.insertBefore(panel,first);form.insertBefore(acts,first);
var fi=document.getElementById('filterInput');if(fi)fi.placeholder='სახელი, კოდი ან შტრიხკოდი';
/* „შენახვა“ მხოლოდ მაშინ, როცა სტატუსი ან პარამეტრი შეიცვალა */
var watch=[sel].concat([].slice.call(panel.querySelectorAll('select[name],input[name],textarea[name]')));
function val(x){return x.type==='checkbox'||x.type==='radio'?String(x.checked):String(x.value)}
var init=watch.map(val);
function dirty(){var d=false;for(var i=0;i<watch.length;i++){if(val(watch[i])!==init[i]){d=true;break}}document.documentElement.classList.toggle('oe-dirty',d)}
watch.forEach(function(x){x.addEventListener('change',dirty);x.addEventListener('input',dirty)});
try{if(window.jQuery)window.jQuery(watch).on('change',dirty)}catch(e){}
}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(build,0)});else setTimeout(build,0);
}catch(e){}
})();

;(function(){/* ტელეფონი · პროდუქციები (/admin/products): სათაური, ფილტრები და კომპაქტური გვერდები. 2026-12-07: სტრიქონების/ბარათების დიზაინი გადავიდა ცალკე ბლოკში „პროდუქციები — ახალი დიზაინი“ (კომპიუტერი + ტელეფონი). */
try{
if(!/^\/admin\/products\/?$/.test(location.pathname))return;
if(!window.matchMedia||!window.matchMedia('(max-width: 767px)').matches)return;
var P='#6d4fd1',R='html.gm-prd ',T=R+'#users>tbody>tr:not(.child)';
var chev="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231f1a33' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";
var css=
R+'.page-title-box{display:flex!important;align-items:center;justify-content:space-between;gap:10px;padding:4px 2px 10px!important}'+
R+'.page-title-box h4{font-size:24px!important;font-weight:800!important;margin:0!important;color:#14121f;text-transform:none!important}'+
R+'.page-title-box .product-actions{display:flex;gap:8px;margin:0}'+
R+'.page-title-box .product-actions .btn{width:48px;height:44px;padding:0!important;display:grid;place-items:center;border:1.5px solid #d9d0f5!important;border-radius:13px!important;background-image:linear-gradient(#fff,#fff)!important;color:#4b2fc0!important;font-size:20px;box-shadow:none!important}'+
R+'.page-title-box .product-actions .tool-name{display:none}'+
R+'.card:has(#users){background:transparent!important;border:0!important;box-shadow:none!important}'+
R+'.card:has(#users)>.card-body{padding:0!important}'+
R+'.product-toolbar{display:grid!important;grid-template-columns:1fr auto;gap:10px;align-items:stretch;margin:0 0 14px!important;padding:0!important}'+
R+'.product-toolbar .product-toolbar-field{min-width:0;margin:0!important}'+
R+'.product-toolbar .product-toolbar-field>label{display:none!important}'+
R+'.product-toolbar #order-level-field:not([hidden]){grid-column:1/-1;grid-row:2}'+
R+'.product-toolbar select.form-control{height:50px!important;width:100%!important;border:1px solid #d9d0f5!important;border-radius:14px!important;padding:0 38px 0 14px!important;font-size:15.5px!important;font-weight:600;color:#14121f!important;-webkit-appearance:none;appearance:none;background-image:'+chev+'!important;background-repeat:no-repeat!important;background-position:right 12px center!important;background-size:18px!important;text-overflow:ellipsis}'+
R+'.product-toolbar #createOrder{height:50px;padding:0 18px!important;border-radius:14px!important;font-size:16px;font-weight:800;white-space:nowrap}'+
R+'#product-settings:not([hidden]){display:block;background:#fff;border:1px solid #e3dcf5;border-radius:16px;padding:12px 14px;margin:0 0 14px}'+
R+'.dataTables_paginate,'+R+'.dataTables_info,'+R+'.dataTables_length{display:none!important}'+
R+'#pr-pager{display:flex;align-items:center;gap:8px;margin:4px 0 18px}'+
R+'#pr-pager .pr-info{flex:1 1 auto;min-width:0;font-size:14.5px;color:#4b4366;white-space:nowrap}'+
R+'#pr-pager .product-page-length{margin:0!important;padding:0!important}'+
R+'#pr-pager .product-page-length label{display:none!important}'+
R+'#pr-pager select{height:44px!important;width:74px!important;padding:0 28px 0 12px!important;border:1px solid #d9d0f5!important;border-radius:12px!important;font-size:15px!important;font-weight:600;-webkit-appearance:none;appearance:none;background-image:'+chev+'!important;background-repeat:no-repeat!important;background-position:right 8px center!important;background-size:16px!important}'+
R+'#pr-pager button{flex:none;width:46px;height:44px;border:1px solid #d9d0f5;border-radius:12px;background-image:linear-gradient(#f6f2ff,#f6f2ff);color:#4b2fc0;font-size:20px;font-weight:800;padding:0}'+
R+'#pr-pager button:disabled{opacity:.45}'+
R+'#pr-pager .pr-pg{flex:none;min-width:78px;height:44px;display:grid;place-items:center;padding:0 10px;border:1px solid #d9d0f5;border-radius:12px;background:#fff;font-size:15px;font-weight:700;color:#14121f;white-space:nowrap}';
var st=document.createElement('style');st.id='gm-prd-css';st.textContent=css;(document.head||document.documentElement).appendChild(st);
document.documentElement.classList.add('gm-prd');
var api=null;
function pager(){try{if(!api)return;var wrap=document.getElementById('users_wrapper');if(!wrap)return;var p=document.getElementById('pr-pager');
if(!p){p=document.createElement('div');p.id='pr-pager';p.innerHTML='<span class="pr-info"></span><span class="pr-len"></span><button type="button" class="pr-prev" aria-label="წინა გვერდი">‹</button><span class="pr-pg"></span><button type="button" class="pr-next" aria-label="შემდეგი გვერდი">›</button>';
wrap.parentNode.insertBefore(p,wrap.nextSibling);
var len=document.querySelector('.product-page-length');if(len)p.querySelector('.pr-len').appendChild(len);
p.querySelector('.pr-prev').addEventListener('click',function(){api.page('previous').draw('page');try{window.scrollTo(0,0)}catch(e){}});
p.querySelector('.pr-next').addEventListener('click',function(){api.page('next').draw('page');try{window.scrollTo(0,0)}catch(e){}})}
var i=api.page.info(),f=function(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',')};
p.querySelector('.pr-info').textContent=i.recordsDisplay?(f(i.start+1)+'–'+f(i.end)+' / '+f(i.recordsDisplay)):'0';
p.querySelector('.pr-pg').textContent=(i.pages?i.page+1:0)+' / '+f(i.pages);
p.querySelector('.pr-prev').disabled=i.page<=0;p.querySelector('.pr-next').disabled=i.page>=i.pages-1}catch(e){}}
function all(){try{pager()}catch(e){}}
function boot(){try{var $=window.jQuery;if(!$||!$.fn||!$.fn.dataTable||!document.getElementById('users')||!$.fn.dataTable.isDataTable('#users')){return false}
api=$('#users').DataTable();
var h=document.querySelector('.page-title-box'),pa=document.querySelector('.product-toolbar .product-actions');if(h&&pa)h.appendChild(pa);
$('#users').on('draw.dt',function(){setTimeout(all,0)});
all();return true}catch(e){return false}}
var tries=0,iv=setInterval(function(){if(boot()||++tries>80)clearInterval(iv)},250);
}catch(e){}
})();
;(function(){/* პროდუქციები (/admin/products) — ახალი დიზაინი კომპიუტერზე და ტელეფონზე, 2026-12-07 (მფლობელის ესკიზით).
   კომპიუტერი: ერთი სტრიქონი — პროდუქტი (ფოტო, სახელი, კატეგორია • #) · ფასი · ჩემი საწყობის ნაშთი · ჯამური ნაშთი + განახლება · საწყობები (სულ / აქვს / არ აქვს) · ბარკოდი · ბეჭდვა + •••.
   ტელეფონი: კომპაქტური ბარათი (იხ. ქვემოთ). ყველა ღილაკი ძველ ღილაკს აჭერს ან თავად ის ღილაკია — ფუნქციები იგივეა. სახელის უჯრის ტექსტი არ იცვლება (ეტიკეტის ბეჭდვა მას კითხულობს).
   „ჩემი საწყობის ნაშთი“ — სერვერის ველი my_count (AdminProductController); სანამ არ არის, „—“ ჩანს. დასაბრუნებლად წაშალეთ ეს ბლოკი. */
try{
if(!/^\/admin\/products\/?$/.test(location.pathname))return;
var P='#6d4fd1',U='#users.gm-pr2',B=U+'>tbody>tr:not(.child)',H=U+'>thead>tr';
var css=
/* საერთო */
U+'{display:block!important;width:100%!important;max-width:none!important;border:0!important;margin:0!important;background:transparent!important}'+
U+'>thead,'+U+'>tbody{display:block!important;width:100%!important;border:0!important}'+
U+'>tbody>tr.child{display:none!important}'+
U+' tr{background:transparent!important}'+
B+'{position:relative;display:grid!important;background:#fff!important;border:1px solid #e6e1f0!important;border-radius:18px!important;box-shadow:0 1px 2px rgba(30,20,60,.04)!important;margin:0 0 12px!important}'+
B+'>td{display:block!important;width:auto!important;min-width:0!important;max-width:none!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important;white-space:normal!important;color:#14121f}'+
B+'>td.g0::before,'+B+'>td.dtr-control:not(.g6):not(.g8):not(.g9)::before{display:none!important;content:none!important}'+
B+'>td.dtr-control{cursor:default!important}'+
B+'>td.g1{grid-area:ph;align-self:center;display:grid!important;place-items:center}'+
B+'>td.g1 img{width:100%!important;height:auto!important;object-fit:contain;border-radius:8px}'+
B+'>td.g2{grid-area:nm;align-self:end;font-weight:800;line-height:1.25;overflow-wrap:anywhere}'+
B+'>td.g2 .product-category,'+B+'>td.g2 .gm-tb{display:none!important}'+
B+'>td.g2 .product-levels{font-weight:600;font-size:12.5px;margin-top:8px}'+
B+'>td.g0{grid-area:mt;align-self:start;margin-top:4px!important;color:#6a6480;font-size:13px;line-height:1.3;overflow-wrap:anywhere}'+
B+'>td.g8,'+B+'>td.g5,'+B+'>td.g5>.warehouse-tools,'+B+'>td.g6,'+B+'>td.g7,'+B+'>td.g9{display:contents!important}'+
B+' .gm-pv{grid-area:pr;justify-self:center;align-self:center;padding:8px 14px;border-radius:13px;background:#efe9fc;font-weight:800;font-size:18px;line-height:1.15;white-space:nowrap;color:#1d1640}'+
B+' .gm-pv::after{content:" ₾";font-weight:700}'+
B+' .gm-my{grid-area:my;justify-self:stretch;align-self:center;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:7px 10px;border-radius:13px;background:#ece4fd;color:#1d1640;text-align:center}'+
B+' .gm-my b,'+B+' .g3 b{font-weight:800;font-size:18px;line-height:1.15;white-space:nowrap}'+
B+' .gm-my small,'+B+' .g3 small{display:none;font-weight:700;font-size:12px;line-height:1.2;color:#3d3655}'+
B+'>td.g3{grid-area:tt;align-self:center;display:flex!important;flex-direction:column;align-items:center;text-align:center}'+
B+'>td.g3.gm-tap{cursor:pointer;border-radius:12px!important;-webkit-tap-highlight-color:transparent}'+
B+'>td.g3.gm-tap:hover,'+B+'>td.g3.gm-tap:active{background:#ebe4fb!important}'+
B+'>td.g3.gm-tap:focus-visible{outline:2px solid '+P+';outline-offset:2px}'+
B+' .stock-count{display:flex!important;flex-direction:column;align-items:center;justify-content:center;width:100%!important;min-width:0!important;margin:0!important;border:0!important;border-radius:13px!important;padding:6px 4px 7px!important;font-size:19px!important;font-weight:800!important;line-height:1.1!important;box-shadow:none!important;cursor:pointer}'+
B+' .stock-count::before{display:block;font-size:12px;font-weight:600;margin-bottom:2px}'+
B+' .stock-count.product-show,'+B+' .gm-w1{grid-area:w1;background:#eceaf4!important;color:#14121f!important}'+
B+' .stock-count.product-show::before,'+B+' .gm-w1::before{content:"სულ";color:#3d3655}'+
B+' .gm-w1{display:flex;flex-direction:column;align-items:center;border-radius:13px;padding:6px 4px 7px;font-size:19px;font-weight:800}'+
/* 2026-12-08: „სულ“ აღარ ჩანს არც კომპიუტერზე — საწყობების სია ჯამურზე დაჭერით და ••• მენიუშია */
B+' .stock-count.product-show,'+B+' .gm-w1{display:none!important}'+
B+'>td.g7 .stock-count{grid-area:w2;background:#e1f3e1!important;color:#1b5e20!important}'+
B+'>td.g7 .stock-count::before{content:"აქვს";color:#1b5e20}'+
B+'>td.g6 .stock-count{grid-area:w3;background:#fbe3e1!important;color:#b3261e!important}'+
B+'>td.g6 .stock-count::before{content:"არ აქვს";color:#b3261e}'+
B+' .stock-count.quantity_update{grid-area:rf;justify-self:center;align-self:center;width:42px!important;height:42px!important;padding:0!important;border-radius:12px!important;background:'+P+'!important;color:#fff!important}'+
B+' .stock-count.quantity_update::before{display:none!important}'+
B+' .stock-count.quantity_update svg{width:22px;height:22px}'+
B+' .gm-vh{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important}'+
B+'>td.g4{grid-area:bc;align-self:center;display:grid!important;grid-template-columns:auto minmax(0,1fr);column-gap:8px;align-items:center}'+
B+'>td.g4 .gm-ck{color:'+P+';font-size:20px;font-weight:800;line-height:1}'+
B+'>td.g4 .gm-bl{display:flex;flex-direction:column;min-width:0}'+
B+'>td.g4 .gm-bl b{font-size:15px;font-weight:800;line-height:1.2}'+
B+'>td.g4 .gm-bl span{font-size:13.5px;color:#5d5775;letter-spacing:.02em;overflow-wrap:anywhere}'+
B+'>td.g4.gm-nobc .gm-ck{color:#b9b3c9}'+
B+'>td.g9>:not(.gm-print):not(.pr-more):not(.pr-menu):not(.gm-ex):not(.gm-xl){display:none!important}'+
/* ⌄ სხვა ბარკოდები: თითოეულზე დაჭერა მას ბეჭდავს (იგივე ეტიკეტის ფანჯარა) */
B+' .gm-xl{grid-area:xx;display:none;margin-top:10px;padding:10px 12px;border-radius:12px;background:#f6f3fb;color:#2a2440}'+
B+'.gm-exo .gm-xl{display:flex;flex-wrap:wrap;align-items:center;gap:8px}'+
B+' .gm-xl>b{flex:1 0 100%;font-size:12.5px;font-weight:700;color:#5d5775}'+
B+' .gm-xl .gm-xb{display:flex!important;align-items:center;gap:10px;margin:0!important;padding:6px 10px!important;border:1px solid #e3dcf5!important;border-radius:10px!important;background:#fff!important;color:#14121f!important;box-shadow:none!important;cursor:pointer;text-align:left}'+
B+' .gm-xl .gm-xb:hover,'+B+' .gm-xl .gm-xb:active{border-color:'+P+'!important}'+
B+' .gm-xl .gm-xb svg{order:-1;display:block;width:110px!important;height:28px!important;flex:none}'+
B+' .gm-xl .gm-xb .barcode-number{display:block!important;font-size:14px;font-weight:600;letter-spacing:.02em;white-space:nowrap}'+
B+' .gm-xl .gm-xb i{display:none!important}'+
B+' .gm-xl .gm-xb .gm-xp{display:grid;place-items:center;width:28px;height:28px;border-radius:8px;background:'+P+';color:#fff}'+
B+' .gm-xl .gm-xb .gm-xp svg{order:0;width:16px!important;height:16px!important}'+
B+' .gm-xl .gm-xn{padding:6px 10px;border:1px dashed #d9d0f5;border-radius:10px;background:#fff;font-size:14px}'+
B+' .gm-ex{grid-area:ex;justify-self:center;align-self:center;padding:0;border:1px solid #d9d0f5;background:#f6f2ff;color:#4b2fc0;display:grid;place-items:center;cursor:pointer}'+
B+' .gm-ex svg{transition:transform .15s}'+
B+'.gm-exo .gm-ex svg{transform:rotate(180deg)}'+
B+'.gm-noex .gm-ex{display:none!important}'+
B+' .gm-print{grid-area:pt;justify-self:stretch;align-self:center;display:flex;align-items:center;justify-content:center;gap:8px;height:42px;padding:0 14px;border:0;border-radius:12px;background:'+P+';color:#fff;font-weight:800;font-size:15px;white-space:nowrap;cursor:pointer}'+
B+' .gm-print svg{width:20px;height:20px;flex:none}'+
B+' .gm-print:disabled{opacity:.4;cursor:default}'+
B+' .pr-more{grid-area:mo;justify-self:end;align-self:center;width:42px;height:38px;padding:0;border:1px solid #d9d0f5;border-radius:11px;background:#f6f2ff;color:#4b2fc0;font-size:16px;font-weight:900;letter-spacing:1px;line-height:1;cursor:pointer}'+
B+' .pr-menu{display:none;position:absolute;z-index:20;right:10px;width:250px;background:#fff;border:1px solid #e6e1f0;border-radius:16px;box-shadow:0 14px 40px rgba(30,20,70,.18);padding:6px}'+
B+'.pr-open .pr-menu{display:block}'+
B+' .pr-menu>*{display:flex;align-items:center;gap:12px;width:100%;min-height:44px;padding:6px 10px;border:0;border-radius:10px;background:transparent;color:#14121f!important;font-size:15px;font-weight:600;text-align:left;text-decoration:none!important;cursor:pointer}'+
B+' .pr-menu>*:hover,'+B+' .pr-menu>*:active{background:#f3effd}'+
B+' .pr-menu svg{flex:none;width:21px;height:21px;color:#3d2f8f}'+
B+' .pr-menu .pr-x{margin-left:auto}'+
B+' .pr-menu .pr-red{color:#c62828!important}'+
B+' .pr-menu .pr-red svg{color:#c62828}'+
/* ფოტოს გადიდება: კომპიუტერზე მაუსის მიტანისას, ტელეფონზე თითის დაჭერით (2026-12-07) */
'#gm-pz{position:fixed;z-index:3001;display:none;pointer-events:none;width:320px;height:320px;box-sizing:border-box;padding:8px;background:#fff;border:1px solid #e6e1f0;border-radius:16px;box-shadow:0 18px 50px rgba(30,20,70,.28)}'+
'#gm-pz.on{display:block}'+
'#gm-pz img{display:block;width:100%;height:100%;object-fit:contain;border-radius:10px}'+
'#gm-pz.ph{left:6vw!important;top:50%!important;width:88vw;height:88vw;max-height:72vh;transform:translateY(-50%)}'+
'#gm-pzb{position:fixed;inset:0;z-index:3000;display:none;pointer-events:none;background:rgba(20,16,40,.38)}'+
'#gm-pzb.on{display:block}'+
/* 2026-12-08: ფოტოზე დაჭერა — დიდი ფოტო ეკრანის შუაში; ცარიელ ადგილას დაჭერა ან × — იკეტება */
'#gm-lb{position:fixed;inset:0;z-index:3002;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(20,16,40,.48);touch-action:none;-webkit-tap-highlight-color:transparent}'+
'#gm-lb.on{display:flex}'+
'#gm-lb .gm-lb-box{position:relative;width:min(92vw,620px);max-height:84vh;box-sizing:border-box;padding:14px;background:#fff;border-radius:18px;box-shadow:0 20px 60px rgba(20,10,60,.35)}'+
'#gm-lb img{display:block;width:100%;height:auto;max-height:calc(84vh - 28px);object-fit:contain;border-radius:10px;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}'+
'#gm-lb .gm-lb-x{position:absolute;top:8px;right:8px;width:42px;height:42px;padding:0;border:1px solid #e6e1f0;border-radius:50%;background:rgba(255,255,255,.94);color:#14121f;font-size:28px;line-height:40px;text-align:center;box-shadow:0 4px 14px rgba(20,10,60,.2);cursor:pointer}'+
B+'>td.g1 img.gm-zm{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;cursor:zoom-in}'+
/* კომპიუტერი */
'@media (min-width:768px){'+
U+' tr{grid-template-columns:62px minmax(170px,2.4fr) minmax(72px,.75fr) minmax(86px,.85fr) minmax(70px,.7fr) 46px repeat(2,minmax(58px,.6fr)) minmax(140px,1.4fr) 38px minmax(104px,.9fr) 44px;column-gap:10px}'+
H+'{display:grid!important;grid-template-areas:"pd pd pr my tt tt wh wh bc bc ac ac";align-items:center;padding:12px 16px!important;margin:0 0 10px!important;border-radius:16px!important;background:#efe9fc!important;border:0!important}'+
H+'>th{display:block!important;width:auto!important;min-width:0!important;padding:0 14px 0 0!important;border:0!important;background:transparent!important;box-shadow:none!important;color:#2a1f5c!important;font-size:13.5px!important;font-weight:800!important;line-height:1.2!important;white-space:normal!important;text-align:center!important;position:relative}'+
H+'>th.gh0,'+H+'>th.gh1,'+H+'>th.gh6,'+H+'>th.gh7{display:none!important}'+
H+'>th.gh2{grid-area:pd;text-align:left!important}'+H+'>th.gh8{grid-area:pr}'+H+'>th.gh3{grid-area:tt}'+H+'>th.gh5{grid-area:wh}'+H+'>th.gh4{grid-area:bc;text-align:left!important}'+H+'>th.gh9{grid-area:ac}'+
H+'::after{content:"ჩემი საწყობის ნაშთი";grid-area:my;text-align:center;color:#2a1f5c;font-size:13.5px;font-weight:800;line-height:1.2}'+
B+'{grid-template-areas:"ph nm pr my tt rf w2 w3 bc ex pt mo" "ph mt pr my tt rf w2 w3 bc ex pt mo" "xx xx xx xx xx xx xx xx xx xx xx xx";align-items:center;padding:12px 16px!important}'+
B+'.gm-noex{grid-template-areas:"ph nm pr my tt rf w2 w3 bc bc pt mo" "ph mt pr my tt rf w2 w3 bc bc pt mo" "xx xx xx xx xx xx xx xx xx xx xx xx"}'+
B+'>td.g1{width:62px;height:62px}'+B+'>td.g1 img{max-height:62px}'+
B+'>td.g2{font-size:15px}'+
B+' .pr-menu{top:calc(100% - 6px)}'+
B+'>td.g4{display:block!important;min-width:0}'+
B+'>td.g4>.gm-ck,'+B+'>td.g4>.gm-bl,'+B+'>td.g4>.barcode-extras,'+B+'>td.g4>br,'+B+'>td.g4 .barcode-item i{display:none!important}'+
B+'>td.g4.gm-nobc>.gm-bl{display:flex!important}'+
B+'>td.g4>.barcode-item{display:flex!important;flex-direction:column;align-items:flex-start;gap:2px;width:100%;margin:0!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important;color:#14121f!important;cursor:pointer}'+
B+'>td.g4 .barcode-item svg{order:-1;display:block;width:100%!important;max-width:170px;height:34px!important}'+
B+'>td.g4 .barcode-item .barcode-number{display:block!important;font-size:13.5px;font-weight:600;letter-spacing:.03em;white-space:nowrap}'+
B+' .gm-ex{width:36px;height:36px;border-radius:10px}'+
B+' .gm-ex svg{width:20px;height:20px}'+
'}'+
/* ტელეფონი (2026-12-07, კომპაქტური — ეკრანზე მეტი პროდუქტი): ფოტო | სახელი (2 ხაზამდე), კატეგორია • # | ფასი | ••• · აქვს | არ აქვს | ჩემთან | ჯამური | განახლება · ბარკოდი (დაბალი) + ნომერი | ⌄ | ბეჭდვა. „სულ“ — ••• მენიუში („საწყობების ნაშთები“). სია გვერდთან ერთად იშლება. */
'@media (max-width:767px){'+
'#users_wrapper .product-scroll{max-height:none!important;overflow:visible!important}'+
U+'>thead{display:none!important}'+
B+'{grid-template-columns:repeat(20,minmax(0,1fr));column-gap:0;row-gap:0;grid-template-areas:"ph ph ph nm nm nm nm nm nm nm nm nm nm nm pr pr pr pr mo mo" "ph ph ph mt mt mt mt mt mt mt mt mt mt mt mt mt mt mt mt mt" "w2 w2 w2 w2 w3 w3 w3 w3 my my my my tt tt tt tt tt rf rf rf" "bc bc bc bc bc bc bc bc bc bc bc ex ex pt pt pt pt pt pt pt" "xx xx xx xx xx xx xx xx xx xx xx xx xx xx xx xx xx xx xx xx";padding:10px 10px 10px!important;margin:0 0 8px!important;border-radius:16px!important}'+
B+'.gm-noex{grid-template-areas:"ph ph ph nm nm nm nm nm nm nm nm nm nm nm pr pr pr pr mo mo" "ph ph ph mt mt mt mt mt mt mt mt mt mt mt mt mt mt mt mt mt" "w2 w2 w2 w2 w3 w3 w3 w3 my my my my tt tt tt tt tt rf rf rf" "bc bc bc bc bc bc bc bc bc bc bc bc bc pt pt pt pt pt pt pt" "xx xx xx xx xx xx xx xx xx xx xx xx xx xx xx xx xx xx xx xx"}'+
B+'>td.g1{align-self:start;padding-right:8px!important;min-height:0}'+
B+'>td.g1 img{max-height:58px;border-radius:6px}'+
B+'>td.g2{align-self:start;padding-right:6px!important;font-size:15px;line-height:1.22;display:-webkit-box!important;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}'+
U+'.show-product-levels>tbody>tr:not(.child)>td.g2{display:block!important;-webkit-line-clamp:unset;overflow:visible}'+
B+'>td.g0{font-size:12px;margin-top:3px!important;padding-right:6px!important;white-space:nowrap!important;overflow:hidden;text-overflow:ellipsis}'+
B+' .gm-pv{justify-self:end;align-self:start;margin-right:6px!important;padding:4px 8px;border-radius:9px;background:#f1eef6;font-size:15px}'+
B+' .pr-more{justify-self:end;align-self:start;width:32px;height:30px;border-radius:9px;font-size:13px;letter-spacing:0}'+
B+' .pr-menu{top:42px;right:8px}'+
B+'>td.g7 .stock-count,'+B+'>td.g6 .stock-count,'+B+' .gm-my,'+B+'>td.g3{align-self:stretch;margin:8px 4px 0 0!important;padding:4px 2px!important;border-radius:10px!important;background:#f4f1f8!important;min-height:0}'+
B+'>td.g7 .stock-count{color:#1b5e20!important}'+B+'>td.g6 .stock-count{color:#b3261e!important}'+
B+' .stock-count::before{font-size:10.5px!important;margin-bottom:1px!important}'+
B+'>td.g3{justify-content:center}'+
B+' .gm-my small,'+B+' .g3 small{display:block;font-size:0!important;line-height:1.2}'+
B+' .gm-my small::after{content:"ჩემთან";font-size:10.5px;font-weight:600;color:#2a2440}'+
B+' .g3 small::after{content:"ჯამური";font-size:10.5px;font-weight:600;color:#2a2440}'+
B+' .g3.gm-tap small::after{content:"ჯამური ›";color:'+P+'}'+
B+' .gm-my b,'+B+' .g3 b,'+B+' .stock-count{font-size:15px!important;line-height:1.15!important}'+
B+' .stock-count.quantity_update{grid-area:rf;justify-self:stretch;align-self:stretch;width:auto!important;height:auto!important;min-height:38px;margin:8px 0 0!important;border-radius:10px!important}'+
B+' .stock-count.quantity_update svg{width:20px;height:20px}'+
B+'>td.g4{display:block!important;align-self:center;margin-top:8px!important;padding-right:6px!important;min-width:0}'+
B+'>td.g4>.gm-ck,'+B+'>td.g4>.gm-bl,'+B+'>td.g4>.barcode-extras,'+B+'>td.g4>br,'+B+'>td.g4 .barcode-item i{display:none!important}'+
B+'>td.g4.gm-nobc>.gm-bl{display:flex!important;flex-direction:row;gap:6px;align-items:baseline}'+
B+'>td.g4.gm-nobc .gm-bl b{font-size:13px}'+
B+'>td.g4>.barcode-item{display:flex!important;flex-direction:row;align-items:center;gap:8px;width:100%;margin:0!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important;color:#14121f!important}'+
B+'>td.g4 .barcode-item svg{order:-1;display:block;flex:0 1 120px;width:120px!important;min-width:0;height:28px!important}'+
B+'>td.g4 .barcode-item .barcode-number{display:block!important;font-size:14px;font-weight:600;letter-spacing:.02em;white-space:nowrap}'+
B+' .gm-ex{width:32px;height:34px;margin-top:8px;border-radius:9px}'+
B+' .gm-ex svg{width:18px;height:18px}'+
B+' .gm-print{align-self:center;height:36px;margin:8px 0 0 6px!important;padding:0 10px;gap:6px;border-radius:10px;font-size:14px}'+
B+' .gm-print svg{width:17px;height:17px}'+
B+' .gm-xl{margin-top:8px;padding:8px;gap:6px}'+
B+' .gm-xl .gm-xb{flex:1 1 100%;justify-content:space-between}'+
'}';
var st=document.createElement('style');st.id='gm-pr2-css';st.textContent=css;(document.head||document.documentElement).appendChild(st);
function sv(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'}
var I={edit:sv('<path d="M15.5 5.5l3 3L8 19l-4 1 1-4z"/>'),doc:sv('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>'),seo:sv('<circle cx="11" cy="11" r="7"/><path d="M4 11h14M11 4c2.5 3 2.5 11 0 14M11 4c-2.5 3-2.5 11 0 14M20 20l-3.5-3.5"/>'),
print:sv('<path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>'),wh:sv('<path d="M3 10l9-6 9 6v10H3z"/><path d="M8 20v-7h8v7M8 16h8"/>'),rf:sv('<path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>'),
x:sv('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'),eye:sv('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>')};
function item(tag,icon,label,cls){var e=document.createElement(tag);if(tag==='button')e.type='button';if(cls)e.className=cls;e.innerHTML=icon+'<span></span>';e.lastChild.textContent=label;return e}
function num(v){var n=Number(v);if(v===null||v===undefined||v===''||!isFinite(n))return null;return (Math.round(n*100)/100).toLocaleString('en-US')}
/* ფოტოს გადიდება: მაუსი ფოტოზე — დიდი ფოტო გვერდით, მაუსი გაიტანე — ქრება; დაჭერა — დიდი ფოტო შუაში (× ან ცარიელ ადგილას დაჭერა ხურავს) */
var pz=null,pzb=null,pzT=0,pzOn=false,fine=!!(window.matchMedia&&window.matchMedia('(hover: hover) and (pointer: fine)').matches);
function pzEl(){if(pz)return pz;pzb=document.createElement('div');pzb.id='gm-pzb';pz=document.createElement('div');pz.id='gm-pz';pz.innerHTML='<img alt="">';document.body.appendChild(pzb);document.body.appendChild(pz);return pz}
function pzMove(x,y){if(!pz||!pzOn||pz.classList.contains('ph'))return;var w=320,h=320,vw=window.innerWidth,vh=window.innerHeight,l=x+24,t=y-h/2;if(l+w>vw-8)l=x-24-w;if(l<8)l=8;if(t+h>vh-8)t=vh-8-h;if(t<8)t=8;pz.style.left=l+'px';pz.style.top=t+'px'}
function pzShow(src,phone,x,y){if(!src)return;var p=pzEl(),i=p.firstChild;if(i.getAttribute('src')!==src)i.setAttribute('src',src);p.classList.toggle('ph',!!phone);pzb.classList.toggle('on',!!phone);if(phone){p.style.left='';p.style.top=''}p.classList.add('on');pzOn=true;if(!phone)pzMove(x,y)}
function pzHide(){clearTimeout(pzT);if(!pz)return;pz.classList.remove('on');pzb.classList.remove('on');pzOn=false}
var lb=null;
function lbClose(){if(lb)lb.classList.remove('on')}
function lbOpen(src){if(!src)return;pzHide();if(!lb){lb=document.createElement('div');lb.id='gm-lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','პროდუქტის ფოტო');
lb.innerHTML='<div class="gm-lb-box"><img alt=""><button type="button" class="gm-lb-x" aria-label="დახურვა">×</button></div>';document.body.appendChild(lb);
lb.addEventListener('click',function(e){e.stopPropagation();if(e.target===lb||(e.target.closest&&e.target.closest('.gm-lb-x')))lbClose()});
lb.addEventListener('touchmove',function(e){e.preventDefault()},{passive:false});
lb.addEventListener('contextmenu',function(e){e.preventDefault()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&lb.classList.contains('on'))lbClose()})}
var li=lb.querySelector('img');if(li.getAttribute('src')!==src)li.setAttribute('src',src);lb.classList.add('on')}
function zoomable(im){if(im.getAttribute('data-zm'))return;im.setAttribute('data-zm','1');im.classList.add('gm-zm');
if(fine){im.addEventListener('mouseenter',function(e){pzShow(im.currentSrc||im.src,false,e.clientX,e.clientY)});im.addEventListener('mousemove',function(e){pzMove(e.clientX,e.clientY)});im.addEventListener('mouseleave',pzHide)}
/* 2026-12-08: დაჭერა (ტელეფონზეც და კომპიუტერზეც) — დიდი ფოტო ეკრანის შუაში, ცარიელ ადგილას დაჭერამდე ან ×-მდე */
im.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();lbOpen(im.currentSrc||im.src)});
im.addEventListener('contextmenu',function(e){e.preventDefault()});
im.addEventListener('dragstart',function(e){e.preventDefault()})}
window.addEventListener('scroll',function(){if(pzOn&&pz&&!pz.classList.contains('ph'))pzHide()},{passive:true});
window.addEventListener('blur',pzHide);
var api=null;
function cell(tr,i){try{return api.cell(tr,i).node()}catch(e){return null}}
function prep(tr){try{
if(tr.getAttribute('data-p2'))return;var d=api.row(tr).data();if(!d)return;tr.setAttribute('data-p2','1');
var c=[];for(var i=0;i<10;i++){c[i]=cell(tr,i);if(c[i])c[i].classList.add('g'+i)}
var zi=c[1]&&c[1].querySelector('img');if(zi)zoomable(zi);
/* სახელი: ბოლოში მიწერილი ბარკოდი იმალება (ტექსტი იგივე რჩება — ეტიკეტი მას კითხულობს) */
var nm=c[2],cat='';
if(nm){var tn=nm.firstChild,bc=String(d.barcode||'').trim();if(tn&&tn.nodeType===3&&bc){var s=tn.nodeValue,k=s.lastIndexOf(bc);if(k>0&&!s.slice(k+bc.length).trim()){var a=document.createElement('span');a.className='gm-tt';a.textContent=s.slice(0,k);var z=document.createElement('span');z.className='gm-tb';z.textContent=s.slice(k);nm.replaceChild(z,tn);nm.insertBefore(a,z)}}
var cs=nm.querySelector('.product-category');if(cs){cat=(cs.textContent||'').replace(/^\s*კატეგორია:\s*/,'').trim();if(cat==='მიუთითებელია')cat=''}}
if(c[0]){var pre=document.createElement('span');pre.className='gm-pre';pre.textContent=(cat?cat+' • ':'')+'#';c[0].insertBefore(pre,c[0].firstChild)}
/* ფასი და ჩემი საწყობი (ერთ უჯრაში, ბადეში ცალ-ცალკე) */
if(c[8]){var pv=document.createElement('span');pv.className='gm-pv';pv.textContent=(c[8].textContent||'').trim();c[8].textContent='';c[8].appendChild(pv);
var my=document.createElement('span');my.className='gm-my';my.innerHTML='<small>ჩემი საწყობის ნაშთი</small><b></b>';var mv=num(d.my_count);my.lastChild.textContent=mv===null?'—':mv+' ც.';my.title='ჩემი საწყობის ნაშთი';c[8].appendChild(my)}
/* ჯამური ნაშთი */
if(c[3]){var tv=num(d.product_counts);if(tv===null)tv=(c[3].textContent||'').trim();c[3].innerHTML='<small>ჯამური ნაშთი</small><b></b>';c[3].lastChild.textContent=tv+' ც.'}
/* ჯამურ ნაშთზე დაჭერა — სად რამდენია (იგივე ფანჯარა, რასაც „საწყობების ნაშთები“ ხსნის) */
var shw=c[5]&&c[5].querySelector('.product-show');
if(c[3]&&shw){c[3].classList.add('gm-tap');c[3].setAttribute('role','button');c[3].setAttribute('tabindex','0');c[3].setAttribute('aria-label','ჯამური ნაშთი — სად რამდენია');c[3].title='სად რამდენია';
c[3].addEventListener('click',function(e){e.stopPropagation();shw.click()});
c[3].addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();shw.click()}})}
/* საწყობები: „სულ“ ღილაკი თუ არ არის (უფლება), რიცხვი მაინც ჩანს */
if(c[5]&&!c[5].querySelector('.product-show')){var w=document.createElement('span');w.className='gm-w1';w.textContent=(c[5].textContent||'').trim();c[5].textContent='';c[5].appendChild(w)}
var qu=c[5]&&c[5].querySelector('.quantity_update');if(qu){qu.title='ნაშთის განახლება';qu.setAttribute('aria-label','ნაშთის განახლება');qu.innerHTML=I.rf+'<span class="gm-vh">ნაშთის განახლება</span>'}
/* ბარკოდი: ✓ ბარკოდი + ნომერი; ბეჭდვა — ცალკე ღილაკით (ძველ ღილაკს აჭერს) */
var pb=c[4]&&c[4].querySelector('.barcode-print'),no=pb&&pb.querySelector('.barcode-number');
if(c[4]){var ck=document.createElement('span');ck.className='gm-ck';ck.textContent=pb?'✓':'–';var bl=document.createElement('span');bl.className='gm-bl';bl.innerHTML='<b>ბარკოდი</b><span></span>';bl.lastChild.textContent=no?(no.textContent||'').trim():'არ აქვს';c[4].appendChild(ck);c[4].appendChild(bl);if(!pb)c[4].classList.add('gm-nobc')}
var act=c[9];if(!act)return;
/* ⌄ — სხვა ბარკოდები (ტელეფონზე). თუ არ აქვს, ღილაკი არ ჩანს */
var ex=[];if(c[4])[].forEach.call(c[4].querySelectorAll('.barcode-extras .barcode-number'),function(x){var v=(x.textContent||'').trim();if(v&&ex.indexOf(v)<0)ex.push(v)});
if(!ex.length)tr.classList.add('gm-noex');
var eb=document.createElement('button');eb.type='button';eb.className='gm-ex';eb.setAttribute('aria-label','სხვა ბარკოდები');eb.setAttribute('aria-expanded','false');eb.innerHTML=sv('<path d="m6 9 6 6 6-6"/>');
var xl=document.createElement('div');xl.className='gm-xl';xl.innerHTML='<b>სხვა ბარკოდები — დააჭირე დასაბეჭდად</b>';
ex.forEach(function(v){var sym='';try{sym=typeof window.productBarcode==='function'?window.productBarcode(v):''}catch(e){sym=''}
if(sym){var xb=document.createElement('button');xb.type='button';xb.className='barcode-item barcode-print gm-xb';xb.title='ამ ბარკოდის ბეჭდვა';xb.innerHTML=sym+'<span class="barcode-number"></span><span class="gm-xp">'+I.print+'</span>';xb.querySelector('.barcode-number').textContent=v;xl.appendChild(xb)}
else{var xn=document.createElement('span');xn.className='gm-xn';xn.textContent=v;xl.appendChild(xn)}});
eb.addEventListener('click',function(e){e.stopPropagation();var on=!tr.classList.contains('gm-exo');tr.classList.toggle('gm-exo',on);eb.setAttribute('aria-expanded',on?'true':'false')});
act.appendChild(eb);act.appendChild(xl);
var pr=item('button',I.print,'ბეჭდვა','gm-print');if(!pb)pr.disabled=true;pr.addEventListener('click',function(e){e.stopPropagation();if(pb)pb.click()});act.appendChild(pr);
/* ••• მენიუ: დანარჩენი მოქმედებები */
var mb=document.createElement('button');mb.type='button';mb.className='pr-more';mb.setAttribute('aria-label','მოქმედებები');mb.setAttribute('aria-haspopup','menu');mb.textContent='•••';
var menu=document.createElement('div');menu.className='pr-menu';menu.setAttribute('role','menu');
function proxy(label,icon,target,cls){if(!target)return;var b=item('button',icon,label,cls);b.addEventListener('click',function(e){e.stopPropagation();tr.classList.remove('pr-open');target.click()});menu.appendChild(b)}
[].forEach.call(act.querySelectorAll('a[href]'),function(a){var h=a.getAttribute('href')||'';if(/^javascript:/i.test(h))return;
var lab=/\/edit_files\//.test(h)?'დოკუმენტი':/\/edit\//.test(h)?'რედაქტირება':(a.getAttribute('aria-label')||a.getAttribute('title')||'გახსნა');
var l=item('a',/\/edit_files\//.test(h)?I.doc:I.edit,lab);l.href=h;if(a.target)l.target=a.target;menu.appendChild(l)});
var seo=act.querySelector('.product-seo');if(seo){var s2=item('div',I.seo,'SEO');var ic=seo.querySelector('i');if(ic){var cl=ic.cloneNode(true);cl.className+=' pr-x';s2.appendChild(cl)}menu.appendChild(s2)}
proxy('საწყობების ნაშთები',I.wh,c[5]&&c[5].querySelector('.product-show'));
proxy('ნაშთის განახლება',I.rf,qu);
[].forEach.call(act.querySelectorAll('a[href^="javascript"],button:not(.gm-print):not(.gm-ex):not(.gm-xb)'),function(a){var lab=a.getAttribute('aria-label')||a.getAttribute('title')||a.getAttribute('data-bs-original-title')||(a.textContent||'').trim();if(!lab)return;
var danger=a.classList.contains('btn-danger');proxy(lab,danger?I.x:(a.classList.contains('product-show')?I.eye:I.edit),a,danger?'pr-red':'')});
mb.addEventListener('click',function(e){e.stopPropagation();var on=!tr.classList.contains('pr-open');[].forEach.call(document.querySelectorAll('#users tr.pr-open'),function(x){x.classList.remove('pr-open')});tr.classList.toggle('pr-open',on)});
act.appendChild(mb);act.appendChild(menu);
}catch(e){}}
function head(){try{for(var i=0;i<10;i++){var th=api.column(i).header();if(!th)continue;th.classList.add('gh'+i);var t={2:'პროდუქტი',8:'ფასი',3:'ჯამური ნაშთი',5:'საწყობები',4:'ბარკოდი',9:'მოქმედებები'}[i];if(t&&th.textContent!==t)th.textContent=t}}catch(e){}}
function all(){try{[].forEach.call(document.querySelectorAll('#users>tbody>tr:not(.child)'),prep)}catch(e){}}
function boot(){try{var $=window.jQuery;if(!$||!$.fn||!$.fn.dataTable||!document.getElementById('users')||!$.fn.dataTable.isDataTable('#users'))return false;
api=$('#users').DataTable();document.getElementById('users').classList.add('gm-pr2');head();
$('#users').on('draw.dt',function(){setTimeout(all,0)});
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.pr-menu,.pr-more'))return;[].forEach.call(document.querySelectorAll('#users tr.pr-open'),function(x){x.classList.remove('pr-open')})});
all();return true}catch(e){return false}}
var n=0,iv=setInterval(function(){if(boot()||++n>80)clearInterval(iv)},250);
}catch(e){}
})();
;(function(){/* ტელეფონი · პროდუქციები (/admin/products): ძიების ველი სიის თავში — სახელი, შტრიხკოდი ან # (იგივე ძიება, რასაც სია სერვერზე აკეთებს: table.search). აკრეფიდან 0.35 წმ-ში ან Enter-ზე; × ასუფთავებს. 2026-12-07 */
try{
if(!/^\/admin\/products\/?$/.test(location.pathname))return;
if(!window.matchMedia||!window.matchMedia('(max-width: 767px)').matches)return;
var st=document.createElement('style');st.id='gm-prs-css';st.textContent=
'#pr-search{position:relative;margin:0 0 12px}'+
'#pr-search svg{position:absolute;left:14px;top:50%;width:20px;height:20px;transform:translateY(-50%);color:#6a6480;pointer-events:none}'+
'#pr-search input{display:block;width:100%;height:50px;box-sizing:border-box;margin:0;border:1px solid #d9d0f5;border-radius:14px;padding:0 46px;font-size:16px;font-weight:500;color:#14121f;background:#fff;-webkit-appearance:none;appearance:none;outline:none;box-shadow:none}'+
'#pr-search input::placeholder{color:#8a84a0;font-weight:400}'+
'#pr-search input:focus{border-color:#6d4fd1;box-shadow:0 0 0 3px rgba(109,79,209,.15)}'+
'#pr-search input::-webkit-search-cancel-button,#pr-search input::-webkit-search-decoration{-webkit-appearance:none;display:none}'+
'#pr-search button{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:38px;height:38px;padding:0;border:0;border-radius:10px;background:transparent;color:#6a6480;font-size:24px;line-height:38px;display:none}'+
'#pr-search.has-q button{display:block}';
(document.head||document.documentElement).appendChild(st);
function boot(){try{var $=window.jQuery;if(!$||!$.fn||!$.fn.dataTable||!document.getElementById('users')||!$.fn.dataTable.isDataTable('#users'))return false;
if(document.getElementById('pr-search'))return true;
var tb=document.querySelector('.product-toolbar');if(!tb||!tb.parentNode)return false;
var api=$('#users').DataTable();
var w=document.createElement('div');w.id='pr-search';w.setAttribute('role','search');
w.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ძიება: სახელი, შტრიხკოდი, #" aria-label="პროდუქციის ძიება"><button type="button" aria-label="ძიების გასუფთავება">×</button>';
tb.parentNode.insertBefore(w,tb);
var inp=w.querySelector('input'),clr=w.querySelector('button'),t=0,last=String(api.search()||'');
inp.value=last;w.classList.toggle('has-q',!!last);
function go(){clearTimeout(t);var q=inp.value.trim();w.classList.toggle('has-q',!!inp.value);if(q===last)return;last=q;api.search(q).draw()}
inp.addEventListener('input',function(){w.classList.toggle('has-q',!!inp.value);clearTimeout(t);t=setTimeout(go,350)});
inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();go();inp.blur()}});
clr.addEventListener('click',function(){inp.value='';go();inp.focus()});
/* სხვა გზით შეცვლილი ძიება (მაგ. ზედა ღილაკიდან) ველშიც ჩანს */
$('#users').on('search.dt',function(){var s=String(api.search()||'');if(s!==last&&document.activeElement!==inp){last=s;inp.value=s;w.classList.toggle('has-q',!!s)}});
return true}catch(e){return false}}
var n=0,iv=setInterval(function(){if(boot()||++n>80)clearInterval(iv)},250);
}catch(e){}
})();

;(function(){/* ტელეფონი · „შეკვეთები“ (/admin/orders): იგივე ბარათის დიზაინი, რაც „შეკვეთის მიღებაში“ — ნომერი და სტატუსი, მომხმარებელი + დარეკვა, გადახდა, მთავარი ღილაკი და „•••“. მონაცემები და ბმულები იგივეა. 2026-12-07 */
try{
if(!/^\/admin\/orders\/?$/.test(location.pathname))return;
if(!window.matchMedia||!window.matchMedia('(max-width: 767px)').matches)return;
var P='#6d4fd1',H='html.gm-ord ',T=H+'#blogs.o-cards ';
var css=
H+'.page-title-box{display:flex!important;align-items:baseline;justify-content:space-between;gap:10px;padding:6px 2px 10px!important}'+
H+'.page-title-box h4{font-size:24px!important;font-weight:800!important;letter-spacing:-.01em;margin:0!important;color:#14121f}'+
H+'.rc-cnt{font-size:14px;font-weight:600;color:#4b4366;white-space:nowrap}'+
H+'.card:has(#blogs){background:transparent!important;border:0!important;box-shadow:none!important}'+
H+'.card:has(#blogs)>.card-body{padding:0!important}'+
H+'#blogs_length{display:none!important}'+
H+'#blogs_filter{margin:0 0 14px!important;text-align:left!important}'+
H+'#blogs_filter label{display:block!important;width:100%;margin:0!important;font-size:0!important}'+
H+'#blogs_filter input{display:block!important;width:100%!important;height:52px!important;margin:0!important;box-sizing:border-box;padding:0 14px 0 50px!important;border:1px solid #e3def0!important;border-radius:16px!important;font-size:16px!important;color:#1f1a33!important;'+
'background:#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%236d4fd1\' stroke-width=\'2.2\' stroke-linecap=\'round\'%3E%3Ccircle cx=\'11\' cy=\'11\' r=\'7\'/%3E%3Cpath d=\'m20 20-3.5-3.5\'/%3E%3C/svg%3E") 16px 50%/22px no-repeat!important}'+
T+'tbody tr{display:grid!important;grid-template-columns:1fr auto!important;grid-template-areas:"num status" "user user" "stock stock" "pay pay" "act act"!important;gap:0 12px!important;padding:18px 16px 16px!important;border:1px solid #e6e1f0!important;border-radius:20px!important;background:#fff!important;box-shadow:0 1px 2px rgba(30,20,60,.04)!important;margin-bottom:14px!important}'+
T+'tbody{display:flex!important;flex-direction:column}'+
T+'tbody tr{width:100%;box-sizing:border-box}'+
T+'tbody tr.oc-top{order:-1;border-color:#b9acec!important;box-shadow:0 0 0 2px rgba(109,79,209,.14)!important}'+
T+'tbody td{border:0!important;background:transparent!important;background-image:none!important}'+
T+'td:nth-child(1){display:none!important}'+
T+'td:nth-child(2){grid-area:num!important;padding:0 0 14px!important}'+
T+'td:nth-child(5){grid-area:status!important;padding:0!important;text-align:right}'+
T+'td:nth-child(4){grid-area:user!important;display:block!important;position:relative;padding:14px 0!important;border-top:1px solid #eeeaf4!important}'+
T+'td:nth-child(3){grid-area:stock!important;padding:0 0 12px!important;font-size:14px!important;color:#4b4366}'+
T+'td:nth-child(3):has(>.o-none){display:none!important}'+
T+'td:nth-child(6){grid-area:pay!important;display:flex!important;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:12px 0!important;border-top:1px solid #eeeaf4!important}'+
T+'td:nth-child(7){grid-area:act!important;padding:14px 0 0!important;border-top:1px solid #eeeaf4!important}'+
T+'.o-num{font-size:24px!important;font-weight:800!important;line-height:1.15;color:#14121f}'+
T+'.o-num::before{content:"#"}'+
T+'.o-dt{display:block;margin-top:3px;font-size:14px!important;color:#5a5470}'+
T+'td:nth-child(5)>.badge,'+T+'td:nth-child(6)>.badge{display:none!important}'+
H+'.rc-st{display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 13px;border-radius:999px;font-size:13.5px;font-weight:700;white-space:nowrap;background-image:linear-gradient(#e9e6f5,#e9e6f5);color:#4b3fb0}'+
H+'.rc-st.ok{background-image:linear-gradient(#dff5df,#dff5df);color:#2e7d32}'+
H+'.rc-st.warn{background-image:linear-gradient(#fff1d2,#fff1d2);color:#8a5a00}'+
H+'.rc-st.bad{background-image:linear-gradient(#fde8e6,#fde8e6);color:#b3261e}'+
H+'.rc-st svg{width:16px;height:16px;flex:none}'+
H+'.rc-st.sm{height:30px;font-size:13px;padding:0 11px}'+
T+'td:nth-child(4)>.o-name,'+T+'td:nth-child(4)>.o-tel,'+T+'td:nth-child(4)>.o-addr,'+T+'td:nth-child(4)>.o-type{display:none!important}'+
H+'.oc-u{position:relative;display:grid;grid-template-columns:28px 1fr;gap:12px 12px}'+
H+'.oc-u .oc-i{justify-self:center;margin-top:3px;width:22px;height:24px;color:'+P+'}'+
H+'.oc-u small{display:block;font-size:13px;color:#5a5470;font-weight:500}'+
H+'.oc-u b{display:block;margin-top:2px;font-size:16.5px;font-weight:800;color:#14121f;line-height:1.25;overflow-wrap:anywhere}'+
H+'.oc-u .oc-ad{display:block;margin-top:2px;font-size:15px;font-weight:600;color:#2a2440;line-height:1.3;overflow-wrap:anywhere}'+
H+'.oc-u .oc-tl{display:inline-block;margin-top:3px;font-size:14.5px;font-weight:700;color:'+P+'!important;text-decoration:none!important}'+
H+'.oc-call{position:absolute;right:0;top:0;display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 14px;border-radius:14px;border:1px solid #d9d0f5;background-image:linear-gradient(#faf8ff,#faf8ff);color:'+P+'!important;font-size:14.5px;font-weight:700;text-decoration:none!important}'+
H+'.oc-call svg{width:19px;height:19px}'+
H+'.oc-ty{display:inline-flex;align-items:center;height:28px;margin-top:10px;padding:0 11px;border-radius:999px;font-size:12.5px;font-weight:700;background-image:linear-gradient(#eeeafc,#eeeafc);color:#4b3fb0}'+
T+'.o-pm{font-size:13.5px;color:#5a5470}'+
H+'.oc-id{margin-left:auto;font-size:13px;color:#8a8496;white-space:nowrap}'+
H+'.rc-bar{display:flex;gap:10px}'+
H+'.rc-go{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:10px;height:54px;border-radius:16px;border:0;background-image:linear-gradient(#e2d9fb,#e2d9fb);color:#4b2fc0!important;font-size:16px;font-weight:800;text-decoration:none!important;cursor:pointer;font-family:inherit}'+
H+'.rc-go svg{width:22px;height:22px}'+
H+'.rc-more{flex:none;width:58px;height:54px;border-radius:16px;border:1px solid #d9d0f5;background-image:linear-gradient(#fff,#fff);color:'+P+';font-size:22px;font-weight:800;letter-spacing:1px;line-height:1;cursor:pointer}'+
T+'td:nth-child(7)>.o-acts{display:none!important;margin-top:10px}'+
T+'tr.rc-open td:nth-child(7)>.o-acts{display:flex!important}';
var st=document.createElement('style');st.id='gm-ord-css';st.textContent=css;(document.head||document.documentElement).appendChild(st);
document.documentElement.classList.add('gm-ord');
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var I={ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
usr:'<svg class="oc-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/></svg>',
pin:'<svg class="oc-i" viewBox="0 0 22 26" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><path d="M11 24s8-7.2 8-13a8 8 0 1 0-16 0c0 5.800 8 13 8 13z"/><circle cx="11" cy="11" r="2.6" fill="currentColor" stroke="none"/></svg>',
tel:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.900v3a2 2 0 0 1-2.200 2 19.800 19.800 0 0 1-8.600-3.100 19.500 19.500 0 0 1-6-6A19.800 19.800 0 0 1 2.100 4.200 2 2 0 0 1 4.100 2h3a2 2 0 0 1 2 1.700c.1 1 .4 1.900.7 2.800a2 2 0 0 1-.5 2.100L8.100 9.900a16 16 0 0 0 6 6l1.300-1.300a2 2 0 0 1 2.100-.400c.9.300 1.800.6 2.800.7a2 2 0 0 1 1.700 2z"/></svg>',
box:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 7v9l8 4"/><path d="M4 7l8 4 8-4-8-4"/><path d="M12 11v9"/><path d="M20 7v5"/><path d="m15.500 17.500 2 2 3.500-4"/></svg>',
eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.500 3.500a2.100 2.100 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>'};
function kind(bd){var t=(bd.textContent||'').trim();return bd.classList.contains('bg-success')||/დასრულებული|მიღებული|ჩაბარებული|გადახდილი/.test(t)?'ok':bd.classList.contains('bg-warning')?'warn':bd.classList.contains('bg-danger')?'bad':''}
function pill(bd,sm){var k=kind(bd),sp=document.createElement('span');sp.className='rc-st'+(k?' '+k:'')+(sm?' sm':'');sp.innerHTML=(k==='ok'?I.ok:'')+'<span>'+esc((bd.textContent||'').trim())+'</span>';return sp}
(function(){var c=
H+'.oc-tk{display:flex;align-items:flex-start;line-height:1.3;gap:8px;margin:0 0 12px;padding:10px 14px;border-radius:14px;background-image:linear-gradient(#e3f5e3,#e3f5e3);color:#2e7d32;font-size:14.500px;font-weight:800}'+
H+'.oc-tk svg{width:18px;height:18px;flex:none;margin-top:1px}'+
H+'.rc-go.oc-pk{background-image:linear-gradient(#6d4fd1,#6d4fd1);color:#fff!important}'+
H+'.rc-vw{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;gap:7px;height:54px;padding:0 8px;border-radius:16px;border:1px solid #d9d0f5;background-image:linear-gradient(#fff,#fff);color:#4b2fc0;font-size:14px;font-weight:800;font-family:inherit;cursor:pointer;white-space:nowrap;letter-spacing:-.01em}'+
H+'.rc-vw svg{width:20px;height:20px;flex:none}'+
'#gm-od{position:fixed;inset:0;z-index:99990;background:#faf7f3;display:flex;flex-direction:column}'+
'#gm-od .od-hd{display:flex;align-items:center;gap:10px;padding:12px 14px;background:#fff;border-bottom:1px solid #eae2ec}'+
'#gm-od .od-bk{height:40px;padding:0 14px;border-radius:13px;border:0;background-image:linear-gradient(#ede9fe,#ede9fe);color:#6d5bd0;font-weight:700;font-size:14px;font-family:inherit}'+
'#gm-od .od-tt{flex:1;min-width:0;font-size:18px;font-weight:800;color:#14121f}'+
'#gm-od .od-bd{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:14px 14px 20px}'+
'#gm-od .od-ld{text-align:center;color:#8a8496;padding:48px 0;font-size:15px}'+
'#gm-od .od-c{background:#fff;border:1px solid #e6e1f0;border-radius:18px;padding:14px 16px;margin-bottom:12px}'+
'#gm-od .od-c h6{margin:0 0 8px;font-size:13px;font-weight:700;color:#6d4fd1;text-transform:none}'+
'#gm-od .od-c p{margin:0!important;font-size:14.5px;line-height:1.7!important;color:#2a2440;overflow-wrap:anywhere}'+
'#gm-od .od-c strong{font-weight:600;color:#5a5470}'+
'#gm-od .od-c .badge{display:inline-block;padding:2px 9px;border-radius:999px;font-size:12.500px;font-weight:700;background-image:linear-gradient(#eeeafc,#eeeafc);color:#4b3fb0}'+
'#gm-od .od-call{display:flex;align-items:center;justify-content:space-between;gap:12px}#gm-od .od-call b{display:block;font-size:17px;font-weight:800;color:#14121f;overflow-wrap:anywhere}#gm-od .od-tl{display:inline-block;margin-top:3px;font-size:16px;font-weight:700;color:#6d4fd1!important;text-decoration:none!important}#gm-od .od-cb{flex:none;display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 18px;border-radius:15px;background-image:linear-gradient(#6d4fd1,#6d4fd1);color:#fff!important;font-size:15.500px;font-weight:800;text-decoration:none!important}#gm-od .od-cb svg{width:20px;height:20px}'+
'#gm-od .od-sr{display:flex;gap:10px}#gm-od .od-ss{flex:1;min-width:0;height:50px;border-radius:14px;border:1px solid #d9d0f5;background-image:linear-gradient(#faf8ff,#faf8ff);padding:0 12px;font-size:16px;font-weight:700;color:#14121f;font-family:inherit}#gm-od .od-sv{flex:none;height:50px;padding:0 18px;border:0;border-radius:14px;background-image:linear-gradient(#6d4fd1,#6d4fd1);color:#fff;font-size:15.500px;font-weight:800;font-family:inherit}#gm-od .od-sv:disabled{opacity:.4}#gm-od .od-sm{margin-top:8px;font-size:13.500px;font-weight:700;min-height:0}#gm-od a.od-tk{text-decoration:none!important;color:#fff!important;box-sizing:border-box}'+
'#gm-od .od-wr{background-image:linear-gradient(#fde8e6,#fde8e6);border:1px solid #f3c1bc;border-radius:16px;padding:12px 14px;margin-bottom:12px;color:#8f1d16}#gm-od .od-wr b{display:block;font-size:15px;font-weight:800;margin-bottom:3px}#gm-od .od-wr span{font-size:13.500px;line-height:1.4}#gm-od .od-fn{text-align:center;font-size:13px;font-weight:700;color:#b3261e;margin-bottom:8px}#gm-od .od-tk.od-dim{background-image:linear-gradient(#b9aee6,#b9aee6)}'+
'#gm-od .od-wr ul,.od-why ul{list-style:none;margin:8px 0 0;padding:0}#gm-od .od-wr li,.od-why li{padding:7px 0;border-top:1px solid rgba(179,38,30,.18);font-size:13.500px;line-height:1.35;text-align:left}#gm-od .od-wr li span,.od-why li span{display:block;font-weight:700;color:#5f1410;overflow-wrap:anywhere}#gm-od .od-wr li em,.od-why li em{display:block;font-style:normal;font-weight:700;color:#b3261e}.od-why{margin-top:12px;padding:10px 12px;border-radius:14px;background-image:linear-gradient(#fde8e6,#fde8e6);text-align:left;max-height:40vh;overflow:auto}.od-why>b{display:block;font-size:14px;color:#8f1d16}'+
'#gm-od .od-h{display:flex;align-items:baseline;justify-content:space-between;margin:16px 2px 10px;font-size:17px;font-weight:800;color:#14121f}'+
'#gm-od .od-h small{font-size:13.500px;font-weight:600;color:#5a5470}'+
'#gm-od .od-it{background:#fff;border:1px solid #e6e1f0;border-radius:16px;padding:12px 14px;margin-bottom:10px}'+
'#gm-od .od-it.rm{opacity:.55}#gm-od .od-it.rm .od-nm{text-decoration:line-through}'+
'#gm-od .od-nm{font-size:15px;font-weight:700;color:#14121f;line-height:1.3;overflow-wrap:anywhere}'+
'#gm-od .od-cd{font-size:12.500px;color:#8a8496;margin-top:2px}'+
'#gm-od .od-g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px}'+
'#gm-od .od-g>div{background-image:linear-gradient(#f6f3fb,#f6f3fb);border-radius:11px;padding:7px 4px;text-align:center}'+
'#gm-od .od-g small{display:block;font-size:10.500px;color:#6b6480;white-space:nowrap}'+
'#gm-od .od-g b{display:block;font-size:15px;font-weight:800;color:#14121f;margin-top:1px}'+
'#gm-od .od-g .q b{color:#4b2fc0}#gm-od .od-g .low{background-image:linear-gradient(#fde8e6,#fde8e6)}#gm-od .od-g .low b{color:#b3261e}#gm-od .od-g .ok{background-image:linear-gradient(#e3f5e3,#e3f5e3)}#gm-od .od-g .ok b{color:#2e7d32}'+
'#gm-od .od-x{background:#fff;border:1px solid #e6e1f0;border-radius:16px;padding:10px 14px;margin-bottom:10px;font-size:14px;color:#2a2440;overflow-x:auto}'+
'#gm-od .od-ft{padding:12px 14px calc(12px + env(safe-area-inset-bottom,0px));background:#fff;border-top:1px solid #eae2ec}'+
'#gm-od .od-tk{width:100%;height:54px;border:0;border-radius:16px;background-image:linear-gradient(#6d4fd1,#6d4fd1);color:#fff;font-size:16px;font-weight:800;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:9px}'+
'#gm-od .od-tk svg{width:22px;height:22px}';
var s3=document.createElement('style');s3.textContent=c;(document.head||document.documentElement).appendChild(s3)})();
function tok(){try{var m=document.querySelector('meta[name="csrf-token"]');if(m&&m.content)return m.content;var i=document.querySelector('input[name="_token"]');if(i&&i.value)return i.value;var x=/_token:\s*'([^']+)'/.exec(document.documentElement.innerHTML);return x?x[1]:''}catch(e){return ''}}
function num(x){var v=parseFloat(String(x).replace(',','.').replace(/[^\d.\-]/g,''));return isNaN(v)?null:v}
function build(html){var w=document.createElement('div');w.innerHTML=html;var out='';[].forEach.call(w.querySelectorAll('script,style,form,select,button,input,textarea,label'),function(x){x.remove()});
[].forEach.call(w.querySelectorAll('.mb-6'),function(b){out+='<div class="od-c">'+b.innerHTML+'</div>'});
var tb=w.querySelector('table');
if(tb){var rs=[].slice.call(tb.querySelectorAll('tr')),hd=rs.length?[].map.call(rs[0].children,function(c){return (c.textContent||'').trim()}):[];
var items=rs.slice(1).filter(function(r){return r.children.length>=6&&r.querySelector('td')}),rest=rs.slice(1).filter(function(r){return items.indexOf(r)<0});
out+='<div class="od-h"><span>პროდუქცია</span><small>'+items.length+' დასახელება</small></div>';
items.forEach(function(r){var c=[].map.call(r.children,function(x){return (x.textContent||'').trim()}),q=num(c[3]),st=num(c[4]),cls=(q!=null&&st!=null)?(st<q?'low':'ok'):'';
out+='<div class="od-it'+(/removed/.test(r.className)?' rm':'')+'"><div class="od-nm">'+esc(c[0])+'</div><div class="od-cd">'+esc(hd[1]||'კოდი')+': '+esc(c[1])+'</div><div class="od-g"><div class="q"><small>რაოდენობა</small><b>'+esc(c[3])+'</b></div><div class="'+cls+'"><small>ჩემი ნაშთი</small><b>'+esc(c[4])+'</b></div><div><small>ერთ. ფასი</small><b>'+esc(c[2])+'</b></div><div><small>ჯამი</small><b>'+esc(c[5])+'</b></div></div></div>'});
rest.forEach(function(r){var t=[].map.call(r.children,function(x){return (x.textContent||'').trim()}).filter(function(x){return x}).join(' · ');if(t)out+='<div class="od-x">'+esc(t)+'</div>'})}
[].forEach.call(w.children,function(ch){if(ch.tagName==='STYLE'||ch.tagName==='TABLE')return;if(ch.querySelector&&(ch.querySelector('.mb-6')||ch.matches('.mb-6')))return;var t=(ch.textContent||'').trim();if(t&&t!=='სტატუსი'&&t!=='შენახვა')out+='<div class="od-x">'+ch.innerHTML+'</div>'});
return out||'<div class="od-ld">მონაცემი ვერ მოიძებნა</div>'}
/* აღებული შეკვეთა: სტატუსის შეცვლა იმავე ფორმით, რასაც რედაქტირების გვერდის „განახლება“ აგზავნის */
function ask(title,sub,yes,cb){var old=document.getElementById('gm-cq');if(old)old.remove();var q=document.createElement('div');q.id='gm-cq';
q.innerHTML='<div class="cq-b" role="dialog" aria-modal="true"><p class="cq-t">'+esc(title)+'</p>'+(sub?'<p class="cq-n" style="margin-bottom:16px">'+esc(sub)+'</p>':'')+'<div class="cq-r"><button type="button" class="cq-no">არა</button><button type="button" class="cq-yes">'+esc(yes)+'</button></div></div>';
q.addEventListener('click',function(ev){ev.stopPropagation();if(ev.target===q||(ev.target.closest&&ev.target.closest('.cq-no'))){q.remove()}else if(ev.target.closest&&ev.target.closest('.cq-yes')){q.remove();cb()}});
(document.body||document.documentElement).appendChild(q)}
function stBox(bd,id,edUrl,lock){try{
var box=document.createElement('div');box.className='od-c od-st';box.innerHTML='<h6>სტატუსი</h6><div class="od-ld" style="padding:8px 0">იტვირთება…</div>';bd.insertBefore(box,bd.firstChild);
fetch(edUrl,{credentials:'same-origin',headers:{Accept:'text/html'}}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){
var doc=new DOMParser().parseFromString(t,'text/html'),fm=[].filter.call(doc.querySelectorAll('form'),function(x){return /\/orders\/\d+\/update/.test(x.getAttribute('action')||'')})[0],sel=fm&&fm.querySelector('select[name="status"]');
if(!fm||!sel){box.remove();return}
var cur=sel.value,opts=[].map.call(sel.options,function(o){return '<option value="'+esc(o.value)+'"'+(o.selected?' selected':'')+'>'+esc((o.textContent||'').trim())+'</option>'}).join('');
box.innerHTML='<h6>სტატუსი</h6><div class="od-sr"><select class="od-ss">'+opts+'</select><button type="button" class="od-sv" disabled>შენახვა</button></div><div class="od-sm"></div>';if(lock>0){[].forEach.call(box.querySelectorAll('.od-ss option'),function(o){if((o.value==='3'||o.value==='4')&&!o.selected)o.disabled=true});var lk=document.createElement('div');lk.className='od-lk';lk.textContent='„გამზადებული“ და „დასრულებული“ ჩაირთვება, როცა ყველა ნივთი აგროვებული იქნება (დარჩა '+lock+').';box.appendChild(lk)}
var s=box.querySelector('.od-ss'),sv=box.querySelector('.od-sv'),ms=box.querySelector('.od-sm');
s.addEventListener('change',function(){sv.disabled=(s.value===cur);ms.textContent=''});
sv.addEventListener('click',function(){var lbl=s.options[s.selectedIndex].text;ask('ნამდვილად გსურთ შენახვა?','ახალი სტატუსი: '+lbl,'დიახ',function(){
sv.disabled=true;ms.style.color='#5a5470';ms.textContent='ინახება…';
var b=new URLSearchParams();[].forEach.call(fm.elements,function(el){if(!el.name||el.disabled)return;var tp=(el.type||'').toLowerCase();if(tp==='submit'||tp==='button'||tp==='file'||tp==='reset')return;if((tp==='checkbox'||tp==='radio')&&!el.checked)return;b.append(el.name,el.name==='status'?s.value:el.value)});
fetch(fm.getAttribute('action'),{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8',Accept:'text/html'},body:b.toString()})
.then(function(r){if(!r.ok)throw r.status;cur=s.value;ms.style.color='#2e7d32';ms.textContent='შენახულია ✓';try{window.jQuery('#blogs').DataTable().ajax.reload(null,false)}catch(x){}})
.catch(function(st){sv.disabled=false;ms.style.color='#b3261e';ms.textContent=st===422?'ეს შეკვეთა სრულდება გაცემის კოდით: შეკვეთების სიაში, ძიების ქვემოთ ჩაწერეთ მომხმარებლის კოდი.':'შენახვა ვერ მოხერხდა. სცადეთ ხელახლა.'})})});
}).catch(function(){box.remove()})}catch(e){}}
/* აღების უარის შემთხვევაში სერვერის ზოგად შეტყობინებას ემატება კონკრეტული მიზეზი: რომელი ნივთი და რამდენი აკლია */
function why(html){var n=0,t=setInterval(function(){try{if(++n>150){clearInterval(t);return}var p=document.querySelector('.swal2-popup');if(!p||p.querySelector('.od-why'))return;var tx=(p.textContent||'');if(!/რაოდენობ|საწყობ/.test(tx)||/ნამდვილად გსურთ/.test(tx))return;var host=p.querySelector('.swal2-html-container')||p.querySelector('.swal2-content')||p;var x=document.createElement('div');x.innerHTML=html;host.style.display='block';host.appendChild(x.firstChild);clearInterval(t)}catch(e){}},200)}
function view(id,nm,take,who,edUrl){try{var old=document.getElementById('gm-od');if(old)old.remove();
var d=document.createElement('div');d.id='gm-od';
d.innerHTML='<div class="od-hd"><button type="button" class="od-bk">‹ უკან</button><div class="od-tt">შეკვეთა #'+esc(nm)+'</div></div><div class="od-bd"><div class="od-ld">იტვირთება…</div></div>'+(take?'<div class="od-ft"><button type="button" class="od-tk">'+I.ok+'<span>შეკვეთის აღება</span></button></div>':(edUrl?'<div class="od-ft"><a class="od-tk od-col" href="'+esc(edUrl)+'">'+I.box+'<span>ნივთების აგროვება</span></a></div>':''));
d.querySelector('.od-bk').addEventListener('click',function(){d.remove()});
var lowHtml='';var tk=d.querySelector('.od-tk');if(tk&&take)tk.addEventListener('click',function(){d.remove();take.click();if(lowHtml)why(lowHtml)});
(document.body||document.documentElement).appendChild(d);
var bd=d.querySelector('.od-bd');
fetch('/admin/orders/detail',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/x-www-form-urlencoded','X-Requested-With':'XMLHttpRequest','Accept':'application/json'},body:'_token='+encodeURIComponent(tok())+'&id='+encodeURIComponent(id)})
.then(function(r){return r.json()}).then(function(j){if(j&&j.status==0&&j.html){setTimeout(function(){fetch('/gm-order/'+encodeURIComponent(id),{credentials:'same-origin',headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():null}).then(function(o){if(!o||!o.items)return;var mp={};o.items.forEach(function(x){mp[String(x.barcode)]=x.thumb});[].forEach.call(bd.querySelectorAll('.od-it'),function(it){if(it.querySelector('.cv-im'))return;var cd=it.querySelector('.od-cd'),nm=it.querySelector('.od-nm');if(!cd||!nm)return;var bc=(cd.textContent||'').split(':').pop().trim();if(!(bc in mp))return;var w=document.createElement('div');w.className='od-ih';w.innerHTML=pic(mp[bc],nm.textContent)+'<div></div>';it.insertBefore(w,nm);w.lastChild.appendChild(nm);w.lastChild.appendChild(cd)})}).catch(function(){})},0);if(edUrl)setTimeout(function(){stBox(bd,id,edUrl)},0);if(take)setTimeout(function(){try{var low=bd.querySelectorAll('.od-g .low').length,all=bd.querySelectorAll('.od-it').length;if(low){var lst=[].map.call(bd.querySelectorAll('.od-it'),function(it){var lw=it.querySelector('.od-g .low');if(!lw)return '';var nm=(it.querySelector('.od-nm').textContent||'').trim(),q=(it.querySelector('.od-g .q b').textContent||'').trim(),hv=(lw.querySelector('b').textContent||'').trim();return '<li><span>'+esc(nm)+'</span><em>საჭიროა '+esc(q)+' · გაქვთ '+esc(hv)+'</em></li>'}).join('');
lowHtml='<div class="od-why"><b>რატომ ვერ იღებთ: '+low+' ნივთი თქვენს საწყობში არ არის საკმარისი</b><ul>'+lst+'</ul></div>';
var w=document.createElement('div');w.className='od-wr';w.innerHTML='<b>ამ შეკვეთის აღება ვერ მოხერხდება</b><span>'+all+' ნივთიდან '+low+' თქვენს საწყობში საკმარისი რაოდენობით არ არის:</span><ul>'+lst+'</ul>';bd.insertBefore(w,bd.firstChild);var ft=d.querySelector('.od-ft');if(ft){var n=document.createElement('div');n.className='od-fn';n.textContent='ნაშთი არ არის საკმარისი: '+low+' ნივთი';ft.insertBefore(n,ft.firstChild);var tb=ft.querySelector('.od-tk');if(tb)tb.classList.add('od-dim')}}}catch(x){}},0);bd.innerHTML=(who&&who.t?'<div class="od-c od-call"><div><h6>მომხმარებელი</h6><b>'+esc(who.n||'—')+'</b><a class="od-tl" href="'+esc(who.h)+'" data-nm="'+esc(who.n||'')+'">'+esc(who.t)+'</a></div><a class="od-cb" href="'+esc(who.h)+'" data-nm="'+esc(who.n||'')+'">'+I.tel+'<span>ზარი</span></a></div>':'')+build(j.html)}else{bd.innerHTML='<div class="od-ld">'+esc((j&&j.error)||'შეკვეთის ჩატვირთვა ვერ მოხერხდა')+'</div>'}})
.catch(function(){bd.innerHTML='<div class="od-ld">შეკვეთის ჩატვირთვა ვერ მოხერხდა. სცადეთ ხელახლა.</div>'});
}catch(e){}}
/* ===== შეკვეთის შეგროვება: ნივთები აგროვების ნიშნით, „აგროვება“ და „რედაქტირება“ (ჩანაცვლება, რაოდენობა, ფასი, კომენტარი) ===== */
(function(){var c=
'#gm-od .cv-sum{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #e6e1f0;border-radius:18px;padding:14px 16px;margin-bottom:12px}'+
'#gm-od .cv-sum small{font-size:13px;color:#5a5470}#gm-od .cv-sum>div{white-space:nowrap}#gm-od .cv-sum b{font-size:21px;font-weight:800;color:#14121f;margin-left:6px}'+
'#gm-od .cv-sum i{flex:none;width:1px;align-self:stretch;background:#e6e1f0}#gm-od .cv-sum span{font-size:13.500px;font-weight:600;color:#4b4366;display:flex;align-items:center;gap:7px}#gm-od .cv-sum svg{width:20px;height:20px;flex:none}'+
'#gm-od .cv-pr{background:#fff;border:1px solid #e6e1f0;border-radius:16px;padding:12px 16px 14px;margin-bottom:12px}'+
'#gm-od .cv-pr div{display:flex;justify-content:space-between;font-size:14px;font-weight:700;color:#2a2440;margin-bottom:8px}'+
'#gm-od .cv-pr u{display:block;height:8px;border-radius:8px;background-image:linear-gradient(#ece8f6,#ece8f6);overflow:hidden;text-decoration:none}#gm-od .cv-pr u>s{display:block;height:100%;border-radius:8px;background-image:linear-gradient(#6d4fd1,#6d4fd1);text-decoration:none}'+
'#gm-od .cv-it{background:#fff;border:1px solid #e6e1f0;border-radius:18px;padding:14px 16px;margin-bottom:12px}'+
'#gm-od .cv-it.dn{border-color:#bfe3c1}'+
'#gm-od .cv-hd{display:flex;gap:12px;align-items:flex-start}#gm-od .cv-hd>div{min-width:0;flex:1}.cv-im{flex:none;width:64px;height:64px;border-radius:14px;object-fit:contain;background:#f6f3fb;border:1px solid #e6e1f0;display:block}.cv-im.cv-no{background-image:linear-gradient(#f1eefb,#f1eefb)}#gm-od .od-it .cv-im{width:56px;height:56px;border-radius:12px}#gm-od .od-ih{display:flex;gap:12px;align-items:flex-start}#gm-od .od-ih>div{min-width:0;flex:1}#gm-es .es-o{display:flex;gap:12px;align-items:center}#gm-es .es-o>div{min-width:0;flex:1}#gm-es .es-li{display:flex!important;gap:10px;align-items:center}#gm-es .es-li .cv-im{width:44px;height:44px;border-radius:10px}#gm-es .es-li>div{min-width:0;flex:1}#gm-zm{position:fixed;inset:0;z-index:100000;background:rgba(20,16,40,.82);display:flex;align-items:center;justify-content:center;padding:16px}#gm-zm img{max-width:100%;max-height:100%;border-radius:16px;background:#fff}'+
'#gm-od .cv-it.zr{opacity:.75;background-image:linear-gradient(#faf7f7,#faf7f7)}#gm-od .cv-it.zr .cv-nm{text-decoration:line-through;color:#6b6480}#gm-od .cv-zb{display:inline-block;margin-top:10px;padding:5px 11px;border-radius:999px;background-image:linear-gradient(#fde8e6,#fde8e6);color:#b3261e;font-size:13px;font-weight:800}#gm-od .od-lk{margin-top:8px;font-size:13px;font-weight:700;color:#8a5a00;line-height:1.35}#gm-es .es-zr{width:100%;height:48px;margin-top:10px;border:1px solid #f3c1bc;border-radius:14px;background-image:linear-gradient(#fff,#fff);color:#b3261e;font-size:15px;font-weight:800;font-family:inherit}'+
'#gm-od .cv-nm{font-size:16px;font-weight:800;color:#14121f;line-height:1.3;overflow-wrap:anywhere}'+
'#gm-od .cv-bc{font-size:13px;color:#6b6480;margin-top:3px;letter-spacing:.02em}'+
'#gm-od .cv-g{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:12px 0 0;text-align:center}'+
'#gm-od .cv-g small{display:block;font-size:11.500px;color:#6b6480;white-space:nowrap}#gm-od .cv-g b{display:block;font-size:17px;font-weight:800;color:#14121f;margin-top:3px}#gm-od .cv-g em{display:block;font-style:normal;font-size:11.500px;font-weight:700;color:#4b4366;margin-top:2px;white-space:nowrap}'+
'#gm-od .cv-g .ok b{color:#2e7d32}#gm-od .cv-g .low b{color:#b3261e}'+
'#gm-od .cv-nt{margin-top:10px;padding:8px 10px;border-radius:12px;background-image:linear-gradient(#fff6df,#fff6df);font-size:12.500px;line-height:1.4;color:#6b4a00;overflow-wrap:anywhere}'+
'#gm-od .cv-ac{display:flex;align-items:center;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid #eeeaf4}'+
'#gm-od .cv-ac button{height:46px;border-radius:14px;font-size:15px;font-weight:800;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer}'+
'#gm-od .cv-ac svg{width:20px;height:20px;flex:none}'+
'#gm-od .cv-co{flex:1 1 0;border:1.500px solid #6d4fd1;background-image:linear-gradient(#fff,#fff);color:#4b2fc0}'+
'#gm-od .cv-co.dn{border-color:transparent;background-image:linear-gradient(#e3f5e3,#e3f5e3);color:#2e7d32}'+
'#gm-od .cv-ed{flex:1 1 0;border:0;background-image:linear-gradient(#fff,#fff);color:#4b2fc0}'+
'#gm-od .cv-ac i{flex:none;width:1px;height:28px;background:#e6e1f0}'+
'#gm-od details.cv-dt{margin-top:4px}#gm-od details.cv-dt>summary{list-style:none;display:flex;align-items:center;justify-content:space-between;background:#fff;border:1px solid #e6e1f0;border-radius:16px;padding:14px 16px;font-size:15px;font-weight:700;color:#2a2440;margin-bottom:12px;cursor:pointer}#gm-od details.cv-dt>summary::-webkit-details-marker{display:none}#gm-od details.cv-dt>summary:after{content:"›";font-size:22px;color:#6b6480;line-height:1}#gm-od details.cv-dt[open]>summary:after{transform:rotate(90deg)}'+
'#gm-od .cv-inf{background-image:linear-gradient(#f1eefb,#f1eefb);border-radius:14px;padding:10px 14px;margin-bottom:12px;font-size:13.500px;color:#4b4366;line-height:1.4}'+
'#gm-es{position:fixed;inset:0;z-index:99995;background:rgba(20,16,40,.45);display:flex;align-items:flex-end}'+
'#gm-es .es-b{width:100%;max-height:92vh;overflow:auto;-webkit-overflow-scrolling:touch;background:#fff;border-radius:24px 24px 0 0;padding:10px 16px calc(16px + env(safe-area-inset-bottom,0px));box-sizing:border-box}'+
'#gm-es .es-h{width:44px;height:5px;border-radius:5px;background:#cfc9e0;margin:0 auto 12px}'+
'#gm-es .es-t{display:flex;align-items:center;justify-content:space-between;font-size:20px;font-weight:800;color:#14121f;margin-bottom:14px}'+
'#gm-es .es-x{border:0;background:transparent;font-size:26px;line-height:1;color:#4b4366;padding:4px 8px}'+
'#gm-es .es-o{background-image:linear-gradient(#f1eefb,#f1eefb);border-radius:16px;padding:12px 14px;margin-bottom:16px}'+
'#gm-es .es-o small{display:block;font-size:12.500px;color:#5a5470}#gm-es .es-o b{display:block;font-size:16px;font-weight:800;color:#14121f;margin:3px 0;overflow-wrap:anywhere}#gm-es .es-o span{font-size:13.500px;color:#4b4366}'+
'#gm-es label{display:block;font-size:14px;font-weight:800;color:#14121f;margin:0 0 8px}'+
'#gm-es label em{font-style:normal;color:#6d4fd1}#gm-es label small{float:right;font-weight:700;font-size:12.500px;color:#6d4fd1}'+
'#gm-es .es-in{width:100%;height:52px;box-sizing:border-box;border:1px solid #d9d0f5;border-radius:14px;padding:0 14px;font-size:16px;font-weight:600;color:#14121f;font-family:inherit;background-image:linear-gradient(#fff,#fff)}'+
'#gm-es .es-sr{position:relative;margin-bottom:16px}'+
'#gm-es .es-ls{margin-top:6px;border:1px solid #e6e1f0;border-radius:14px;overflow:hidden;display:none}#gm-es .es-ls.on{display:block}'+
'#gm-es .es-li{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid #eeeaf4;background-image:linear-gradient(#fff,#fff);padding:10px 14px;font-family:inherit}#gm-es .es-li:last-child{border-bottom:0}'+
'#gm-es .es-li b{display:block;font-size:14.500px;font-weight:700;color:#14121f;overflow-wrap:anywhere}#gm-es .es-li span{display:block;font-size:12.500px;color:#6b6480;margin-top:2px}'+
'#gm-es .es-pk{margin-top:8px;font-size:13.500px;font-weight:700;color:#2e7d32;overflow-wrap:anywhere}'+
'#gm-es .es-2{display:grid;grid-template-columns:1fr 1.2fr;gap:12px;margin-bottom:16px}'+
'#gm-es .es-q{display:flex;align-items:center;height:52px;border:1px solid #d9d0f5;border-radius:14px;overflow:hidden}'+
'#gm-es .es-q button{flex:none;width:46px;height:100%;border:0;background-image:linear-gradient(#fff,#fff);font-size:24px;color:#6d4fd1;font-family:inherit}'+
'#gm-es .es-q input{flex:1;min-width:0;height:100%;border:0;border-left:1px solid #e6e1f0;border-right:1px solid #e6e1f0;text-align:center;font-size:18px;font-weight:800;color:#14121f;font-family:inherit;background-image:linear-gradient(#fff,#fff);padding:0;-moz-appearance:textfield}'+
'#gm-es .es-p{position:relative}#gm-es .es-p:after{content:"₾";position:absolute;right:14px;top:14px;font-size:18px;font-weight:700;color:#4b4366}#gm-es .es-p input{padding-right:36px;font-size:18px;font-weight:800;border-color:#6d4fd1}'+
'#gm-es .es-tt{display:flex;align-items:center;justify-content:space-between;background-image:linear-gradient(#f6f3fb,#f6f3fb);border-radius:14px;padding:12px 14px;margin-bottom:16px;font-size:15px;font-weight:800;color:#14121f}'+
'#gm-es .es-tt s{color:#8a8496;font-weight:600;margin-right:6px}#gm-es .es-tt b{font-size:18px}'+
'#gm-es textarea{width:100%;min-height:92px;box-sizing:border-box;border:1px solid #d9d0f5;border-radius:14px;padding:12px 14px;font-size:15.500px;font-family:inherit;color:#14121f;resize:vertical;background-image:linear-gradient(#fff,#fff)}'+
'#gm-es .es-er{min-height:18px;margin:8px 0;font-size:13.500px;font-weight:700;color:#b3261e}'+
'#gm-es .es-sv{width:100%;height:54px;border:0;border-radius:16px;background-image:linear-gradient(#6d4fd1,#6d4fd1);color:#fff;font-size:16px;font-weight:800;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:9px}#gm-es .es-sv:disabled{opacity:.5}#gm-es .es-sv svg{width:22px;height:22px}';
c += '#gm-od .ch-edit{margin:10px 0 4px;padding:10px 12px;border-inline-start:3px solid #b2a4de;border-radius:8px;background-image:linear-gradient(#f5f3fb,#f5f3fb);color:#242032;font-size:14px;line-height:1.45;overflow-wrap:anywhere}'+
'#gm-od .ch-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 10px;margin:2px 0;font-variant-numeric:tabular-nums}'+
'#gm-od .ch-row>span,#gm-od .ch-product>span,#gm-od .ch-edit del{color:#625c70}'+
'#gm-od .ch-edit del{text-decoration:line-through}#gm-od .ch-edit strong{color:#231c34}'+
'#gm-od .ch-product{display:grid;gap:2px;margin:0 0 5px}#gm-od .ch-meta{margin-top:5px;color:#585167;font-size:12px}'+
'#gm-od .ch-comment{font-size:13px;white-space:pre-line}';
var s4=document.createElement('style');s4.textContent=c;(document.head||document.documentElement).appendChild(s4)})();
var IC2={truck:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6h11v10H2z"/><path d="M13 9h4l4 4v3h-8z"/><circle cx="6.500" cy="17.500" r="1.800"/><circle cx="17" cy="17.500" r="1.800"/></svg>',pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16.500 3.500a2.100 2.100 0 0 1 3 3L8 18l-4 1 1-4z"/></svg>'};
function pic(u,t){return u?'<img class="cv-im" loading="lazy" src="'+esc(u)+'" alt="'+esc(t||'')+'" data-zoom="1">':'<span class="cv-im cv-no"></span>'}
document.addEventListener('click',function(e){try{var im=e.target&&e.target.closest&&e.target.closest('img[data-zoom]');if(!im)return;e.preventDefault();e.stopPropagation();var z=document.createElement('div');z.id='gm-zm';z.innerHTML='<img src="'+esc(im.getAttribute('src').replace('/thumbnail/','/'))+'" alt="">';z.querySelector('img').addEventListener('error',function(){this.src=im.getAttribute('src')});z.addEventListener('click',function(){z.remove()});(document.body||document.documentElement).appendChild(z)}catch(x){}},true);
function money(x){return (Math.round((+x||0)*100)/100).toFixed(2)}
function post(url,body){var tk=tok();body.append('_token',tk);return fetch(url,{method:'POST',credentials:'same-origin',headers:{'X-CSRF-TOKEN':tk,'X-Requested-With':'XMLHttpRequest',Accept:'application/json','Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:body.toString()}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){j.__st=r.status;return j})})}
function toast(bd,txt,ok){var t=bd.querySelector('.cv-inf.t');if(!t){t=document.createElement('div');t.className='cv-inf t';bd.insertBefore(t,bd.firstChild)}t.style.color=ok?'#2e7d32':'#b3261e';t.textContent=txt;bd.scrollTop=0;if(ok)setTimeout(function(){if(t.parentNode)t.remove()},3500)}
function esheet(o,it,done){var old=document.getElementById('gm-es');if(old)old.remove();
var pick={id:it.product_id,title:it.title,price:it.price},s=document.createElement('div');s.id='gm-es';
s.innerHTML='<div class="es-b"><div class="es-h"></div><div class="es-t"><span>ნივთის რედაქტირება</span><button type="button" class="es-x" aria-label="დახურვა">×</button></div>'+
'<div class="es-o">'+pic(it.thumb,it.title)+'<div><small>საწყისი ნივთი</small><b>'+esc(it.title)+'</b><span>'+it.qty+' ც. × '+money(it.price)+' ₾ = '+money(it.total)+' ₾</span></div></div>'+
'<label>შემცვლელი ნივთი</label><div class="es-sr"><input class="es-in es-f" type="search" autocomplete="off" placeholder="ძიება სახელით ან კოდით"><div class="es-ls"></div><div class="es-pk"></div></div>'+
'<div class="es-2"><div><label>რაოდენობა</label><div class="es-q"><button type="button" class="es-m">−</button><input class="es-qi" type="number" inputmode="numeric" min="1" max="9999" value="'+it.qty+'"><button type="button" class="es-pl">+</button></div></div>'+
'<div><label>ახალი ერთეულის ფასი</label><div class="es-p"><input class="es-in es-pi" type="number" inputmode="decimal" step="0.01" min="0" value="'+money(it.price)+'"></div></div></div>'+
'<div class="es-tt"><span>ნივთის ჯამი</span><span><s>'+money(it.total)+' ₾</s>→ <b class="es-nt">'+money(it.total)+' ₾</b></span></div>'+
'<label>კომენტარი <em>*</em><small>სავალდებულო</small></label><textarea class="es-c" maxlength="500" placeholder="რატომ იცვლება (მაგ: მყიდველმა სხვა ფერი აირჩია)"></textarea>'+
'<div class="es-er"></div><button type="button" class="es-sv">'+I.ok+'<span>ცვლილების შენახვა</span></button><button type="button" class="es-zr">ნივთის განულება (არ არის)</button></div>';
var q=s.querySelector('.es-qi'),p=s.querySelector('.es-pi'),nt=s.querySelector('.es-nt'),ls=s.querySelector('.es-ls'),pk=s.querySelector('.es-pk'),fi=s.querySelector('.es-f'),er=s.querySelector('.es-er'),sv=s.querySelector('.es-sv'),cm=s.querySelector('.es-c');
function tot(){var qq=Math.max(1,parseInt(q.value,10)||1),pp=Math.max(0,parseFloat(String(p.value).replace(',','.'))||0);nt.textContent=money(qq*pp)+' ₾'}
s.querySelector('.es-m').addEventListener('click',function(){q.value=Math.max(1,(parseInt(q.value,10)||1)-1);tot()});
s.querySelector('.es-pl').addEventListener('click',function(){q.value=Math.min(9999,(parseInt(q.value,10)||0)+1);tot()});
q.addEventListener('input',tot);p.addEventListener('input',tot);
var tm=null,seq=0;fi.addEventListener('input',function(){clearTimeout(tm);var v=fi.value.trim();if(v.length<2){ls.className='es-ls';ls.innerHTML='';return}tm=setTimeout(function(){var my=++seq;fetch('/gm-order-product?q='+encodeURIComponent(v),{credentials:'same-origin',headers:{Accept:'application/json'}}).then(function(r){return r.json()}).then(function(j){if(my!==seq)return;var arr=(j&&j.items)||[];ls.className='es-ls on';ls.innerHTML=arr.length?arr.map(function(x,i){return '<button type="button" class="es-li" data-i="'+i+'">'+pic(x.thumb,x.title).replace(' data-zoom="1"','')+'<div><b>'+esc(x.title)+'</b><span>'+esc(x.barcode)+' · '+money(x.price)+' ₾ · ნაშთი '+x.stock+'</span></div></button>'}).join(''):'<div class="es-li"><span>ვერაფერი მოიძებნა</span></div>';ls.__arr=arr}).catch(function(){})},300)});
ls.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.es-li[data-i]');if(!b)return;var x=ls.__arr[+b.getAttribute('data-i')];if(!x)return;pick={id:x.id,title:x.title,price:x.price};pk.textContent='არჩეულია: '+x.title+' (ნაშთი '+x.stock+')';p.value=money(x.price);fi.value='';ls.className='es-ls';ls.innerHTML='';tot()});
function close(){s.remove()}
s.querySelector('.es-zr').addEventListener('click',function(){var cc=cm.value.trim();er.textContent='';if(cc.length<3){er.textContent='განულებისთვის კომენტარი სავალდებულოა.';cm.focus();return}ask('ნამდვილად გსურთ ნივთის განულება?',it.title+' — შეკვეთიდან ამოვა','დიახ',function(){var b=new URLSearchParams();b.append('zero','1');b.append('comment',cc);post('/gm-order-item/'+it.id,b).then(function(j){if(j&&j.ok){close();done('ნივთი განულებულია')}else{er.textContent=(j&&(j.msg||j.message))||'განულება ვერ მოხერხდა.'}}).catch(function(){er.textContent='განულება ვერ მოხერხდა. სცადეთ ხელახლა.'})})});
s.addEventListener('click',function(e){if(e.target===s)close()});s.querySelector('.es-x').addEventListener('click',close);
sv.addEventListener('click',function(){var qq=parseInt(q.value,10),pp=parseFloat(String(p.value).replace(',','.')),cc=cm.value.trim();er.textContent='';
if(!(qq>=1)){er.textContent='მიუთითეთ რაოდენობა.';return}if(!(pp>=0)){er.textContent='მიუთითეთ ფასი.';return}if(cc.length<3){er.textContent='კომენტარი სავალდებულოა.';cm.focus();return}
if(pick.id===it.product_id&&qq===it.qty&&Math.abs(pp-it.price)<0.005){er.textContent='ცვლილება არ არის.';return}
sv.disabled=true;s.inert=true;var b=new URLSearchParams();b.append('product_id',pick.id);b.append('quantity',qq);b.append('price',money(pp));b.append('comment',cc);
post('/gm-order-item/'+it.id,b).then(function(j){if(j&&j.ok){close();done()}else{s.inert=false;sv.disabled=false;var m=(j&&j.msg)||(j&&j.message)||'შენახვა ვერ მოხერხდა.';if(j&&j.errors){try{m=Object.keys(j.errors).map(function(k){return j.errors[k][0]}).join(' ')}catch(x){}}er.textContent=m}}).catch(function(){s.inert=false;sv.disabled=false;er.textContent='შენახვა ვერ მოხერხდა. სცადეთ ხელახლა.'})});
(document.body||document.documentElement).appendChild(s)}
// Mobile order card: show only fields changed in the most recent saved edit.
function itemChangeMarkup(item) {
    var note = item.note;
    if (!note) return '';
    var before = note.before || {};
    var after = note.after || {};
    var rows = [];
    function valueChange(label, from, to, format) {
        if (from == null || to == null || !Number.isFinite(Number(from)) || !Number.isFinite(Number(to))) return;
        var oldValue = format(Number(from));
        var newValue = format(Number(to));
        if (oldValue === newValue) return;
        rows.push('<div class="ch-row"><span>' + label + '</span><div><del>' + esc(oldValue) +
            '</del> → <strong>' + esc(newValue) + '</strong></div></div>');
    }
    if (before.product_id != null && after.product_id != null &&
        String(before.product_id) !== String(after.product_id)) {
        rows.push('<div class="ch-product"><span>ნივთი</span><del>' + esc(before.title) +
            '</del><strong>' + esc(after.title) + '</strong></div>');
    }
    function amount(n) { return money(n) + ' ₾'; }
    valueChange('ერთეულის ფასი', before.price, after.price, amount);
    valueChange('შეკვეთილი რაოდენობა', before.quantity, after.zero ? 0 : after.quantity, function (n) { return n + ' ც.'; });
    valueChange('ნივთის ჯამი', before.total, after.zero ? 0 : after.total, amount);
    var meta = [note.by, note.at].filter(Boolean).map(esc).join(' · ');
    return '<div class="ch-edit">' + rows.join('') +
        (meta ? '<div class="ch-meta">' + meta + '</div>' : '') +
        (note.comment ? '<div class="ch-comment">' + esc(note.comment) + '</div>' : '') + '</div>';
}
function cview(id,nm,who,edUrl,payTxt){try{var old=document.getElementById('gm-od');if(old)old.remove();
var d=document.createElement('div');d.id='gm-od';
d.innerHTML='<div class="od-hd"><button type="button" class="od-bk">‹ უკან</button><div class="od-tt">შეკვეთა #'+esc(nm)+'</div></div><div class="od-bd"><div class="od-ld">იტვირთება…</div></div><div class="od-ft" style="display:none"></div>';
d.querySelector('.od-bk').addEventListener('click',function(){d.remove();try{window.jQuery('#blogs').DataTable().ajax.reload(null,false)}catch(x){}});
(document.body||document.documentElement).appendChild(d);
var bd=d.querySelector('.od-bd'),ft=d.querySelector('.od-ft'),first=true;
function collect(o,it,cb){var b=new URLSearchParams();return post('/gm-order-collect/'+it.id,b).then(function(j){var ok=!!(j&&j.ok===true);cb(ok,ok?'':((j&&(j.msg||j.message))||('სერვერმა უარი თქვა (კოდი '+((j&&j.__st)||'?')+').')))}).catch(function(){cb(false,'კავშირი ვერ დამყარდა — შეამოწმეთ ინტერნეტი და სცადეთ ხელახლა.')})}
function draw(o){o.items.forEach(function(x){var t=String(x.title||''),b=String(x.barcode||'');if(b&&t.length>b.length&&t.slice(-b.length)===b)x.title=t.slice(0,-b.length).replace(/[\s\-–]+$/,'')||t});var all=0,got=0;o.items.forEach(function(x){if(x.zero)return;all+=x.qty;if(x.done)got+=x.qty});var left=o.items.filter(function(x){return !x.done&&!x.zero});
var h='<div class="cv-sum"><div><small>სულ თანხა</small><b>'+money(o.total)+' ₾</b></div>'+(payTxt?'<i></i><span>'+IC2.truck+esc(payTxt)+'</span>':'')+'</div>';
if(!o.can)h+='<div class="cv-inf">ნივთების აგროვება და ცვლილება შეუძლია მხოლოდ იმ ფილიალს, რომელმაც შეკვეთა აიღო, სანამ შეკვეთა დასრულებული არ არის.</div>';
if(who&&who.t)h+='<div class="od-c od-call"><div><h6>მომხმარებელი</h6><b>'+esc(who.n||'—')+'</b><a class="od-tl" href="'+esc(who.h)+'" data-nm="'+esc(who.n||'')+'">'+esc(who.t)+'</a></div><a class="od-cb" href="'+esc(who.h)+'" data-nm="'+esc(who.n||'')+'">'+I.tel+'<span>ზარი</span></a></div>';
h+='<div class="od-h"><span>პროდუქცია</span><small>'+o.items.length+' დასახელება</small></div>';
h+='<div class="cv-pr"><div><span>აგროვებულია</span><span>'+got+' / '+all+' ც.</span></div><u><s style="width:'+(all?Math.round(got/all*100):0)+'%"></s></u></div>';
o.items.forEach(function(x,i){if(x.zero){h+='<div class="cv-it zr"><div class="cv-hd">'+pic(x.thumb,x.title)+'<div><div class="cv-nm">'+esc(x.title)+'</div><div class="cv-bc">'+esc(x.barcode)+'</div></div></div><div class="cv-zb">განულებულია · იყო '+x.qty+' ც.</div>'+itemChangeMarkup(x)+'</div>';return}h+='<div class="cv-it'+(x.done?' dn':'')+'"><div class="cv-hd">'+pic(x.thumb,x.title)+'<div><div class="cv-nm">'+esc(x.title)+'</div><div class="cv-bc">'+esc(x.barcode)+'</div></div></div>'+
'<div class="cv-g"><div><small>შეკვეთილი</small><b>'+x.qty+'</b><em>აგროვებული '+(x.done?x.qty:0)+'</em></div><div class="'+(x.stock<x.qty?'low':'ok')+'"><small>ჩემი ნაშთი</small><b>'+x.stock+'</b></div><div><small>ერთ. ფასი</small><b>'+money(x.price)+' ₾</b></div><div><small>ჯამი</small><b>'+money(x.total)+' ₾</b></div></div>'+
itemChangeMarkup(x)+
'<div class="cv-ac">'+(x.done?'<button type="button" class="cv-co dn" disabled>'+I.box+'<span>აგროვებულია</span></button>':(o.can?'<button type="button" class="cv-co" data-i="'+i+'">'+I.box+'<span>აგროვება</span></button>':'<button type="button" class="cv-co" disabled style="opacity:.5">'+I.box+'<span>ასაგროვებელი</span></button>'))+
(o.can?'<i></i><button type="button" class="cv-ed" data-i="'+i+'">'+IC2.pen+'<span>რედაქტირება</span></button>':'')+'</div></div>'});
h+='<details class="cv-dt"><summary>შეკვეთის დეტალები და სტატუსების ისტორია</summary><div class="cv-more"><div class="od-ld">იტვირთება…</div></div></details>';
bd.innerHTML=h;
stBox(bd,id,edUrl,left.length);
if(o.can&&left.length){ft.style.display='';ft.innerHTML='<button type="button" class="od-tk">'+I.box+'<span>ყველა დარჩენილის აგროვება ('+left.length+')</span></button>';
ft.querySelector('.od-tk').addEventListener('click',function(){ask('ნამდვილად ააგროვეთ ყველა დარჩენილი ნივთი?',left.length+' დასახელება მოინიშნება აგროვებულად','დიახ',function(){var i=0,bad=0,why1='';bd.innerHTML='<div class="od-ld">ინახება…</div>';(function next(){if(i>=left.length){load(bad?('ვერ მოინიშნა '+bad+' ნივთი: '+(why1||'უცნობი მიზეზი')):'ყველა ნივთი აგროვებულია ✓',!bad);return}collect(o,left[i++],function(ok,m){if(!ok){bad++;why1=m||why1}next()})})()})})}
else{ft.style.display='none';ft.innerHTML=''}
[].forEach.call(bd.querySelectorAll('.cv-co[data-i]'),function(b){b.addEventListener('click',function(){var x=o.items[+b.getAttribute('data-i')];ask('დარწმუნებული ხართ, რომ ააგროვეთ '+x.qty+' ცალი?',x.title,'დიახ',function(){b.disabled=true;collect(o,x,function(ok,msg){if(ok)load('აგროვებულია: '+x.title,true);else{b.disabled=false;toast(bd,'აგროვება ვერ მოხერხდა: '+(msg||'უცნობი მიზეზი'),false)}})})})});
[].forEach.call(bd.querySelectorAll('.cv-ed[data-i]'),function(b){b.addEventListener('click',function(){editOnCard(o,o.items[+b.getAttribute('data-i')],b)})});
var dt=bd.querySelector('details.cv-dt'),more=bd.querySelector('.cv-more'),got2=false;dt.addEventListener('toggle',function(){if(!dt.open||got2)return;got2=true;
fetch('/admin/orders/detail',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/x-www-form-urlencoded','X-Requested-With':'XMLHttpRequest',Accept:'application/json'},body:'_token='+encodeURIComponent(tok())+'&id='+encodeURIComponent(id)}).then(function(r){return r.json()}).then(function(j){if(j&&j.status==0&&j.html){var w=document.createElement('div');w.innerHTML=build(j.html);[].forEach.call(w.querySelectorAll('.od-it,.od-h'),function(x){x.remove()});more.innerHTML=w.innerHTML}else more.innerHTML='<div class="od-ld">ვერ ჩაიტვირთა</div>'}).catch(function(){more.innerHTML='<div class="od-ld">ვერ ჩაიტვირთა</div>'})})}
// ChatGPT: keep the edited detail in view after the existing item endpoint confirms the write.
var pendingEdit = null;
var orderRead = 0;

function editOnCard(order, item, button) {
    var card = button.closest('.cv-it');
    esheet(order, item, function (message) {
        if (!d.isConnected) return;
        pendingEdit = {
            id: item.id,
            card: card,
            offset: Math.max(8, Math.min(bd.clientHeight / 2, card.getBoundingClientRect().top - bd.getBoundingClientRect().top)),
            message: message || 'ცვლილება შენახულია ✓'
        };
        load();
    });
}

function cardNotice(card, text) {
    var notice = card.querySelector('.cv-save-notice');
    if (!notice) {
        notice = document.createElement('div');
        notice.className = 'cv-nt cv-save-notice';
        notice.setAttribute('role', 'status');
        notice.tabIndex = -1;
        card.prepend(notice);
    }
    notice.textContent = text;
    return notice;
}

function showReadState(failed) {
    var card = pendingEdit.card;
    // While the view is stale, only a read retry or going back is safe.
    bd.querySelectorAll('.cv-ac, .od-st').forEach(function (controls) { controls.inert = true; });
    ft.inert = true;
    var notice = cardNotice(card, failed
        ? 'ცვლილება შენახულია. ახალი მონაცემები ვერ ჩაიტვირთა. '
        : 'ცვლილება შენახულია. მონაცემები ახლდება…');
    if (failed) {
        var retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'od-bk';
        retry.textContent = 'განახლება';
        retry.addEventListener('click', function () { load(); }, { once: true });
        notice.appendChild(retry);
    }
}

function load(msg, ok) {
    var request = ++orderRead;
    if (pendingEdit) showReadState(false);
    fetch('/gm-order/' + encodeURIComponent(id), {
        credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' }
    }).then(function (response) {
        if (!response.ok) throw Error('order-read');
        return response.json();
    }).then(function (order) {
        if (request !== orderRead || !d.isConnected) return;
        if (!order || !Array.isArray(order.items)) throw Error('order-items');
        draw(order);
        ft.inert = false;
        if (!pendingEdit) {
            if (msg) toast(bd, msg, ok);
            return;
        }
        var index = order.items.findIndex(function (item) { return item.id === pendingEdit.id; });
        var card = bd.querySelectorAll('.cv-it')[index];
        if (card) {
            var notice = cardNotice(card, pendingEdit.message);
            notice.focus({ preventScroll: true });
            bd.scrollTop += card.getBoundingClientRect().top - bd.getBoundingClientRect().top - pendingEdit.offset;
        } else {
            toast(bd, 'შეკვეთა განახლდა. ეს ნივთი სიაში აღარ არის.', true);
        }
        pendingEdit = null;
    }).catch(function () {
        if (request !== orderRead || !d.isConnected) return;
        if (pendingEdit) {
            showReadState(true);
            return;
        }
        d.remove();
        view(id, nm, null, who, edUrl);
    });
}
load();
}catch(e){}}
function row(tr){try{
if(tr.getAttribute('data-oc')||tr.children.length<7)return;tr.setAttribute('data-oc','1');
var td=tr.children;
var bd=td[4].querySelector('.badge');if(bd)td[4].appendChild(pill(bd,false));
var pb=td[5].querySelector('.badge');if(pb)td[5].insertBefore(pill(pb,true),td[5].firstChild);
var idv=(td[0].textContent||'').trim();if(idv){var ids=document.createElement('span');ids.className='oc-id';ids.textContent='ID '+idv;td[5].appendChild(ids)}
var nm=td[3].querySelector('.o-name'),tl=td[3].querySelector('.o-tel'),ad=td[3].querySelector('.o-addr'),ty=td[3].querySelector('.o-type');
var name=nm?(nm.textContent||'').trim():'',tel=tl?(tl.textContent||'').trim():'',addr=ad?(ad.textContent||'').trim():'',type=ty?(ty.textContent||'').trim():'';
if(name||tel||addr){var u=document.createElement('div');u.className='oc-u';
u.innerHTML=I.usr+'<div><small>მომხმარებელი</small><b>'+esc(name||'—')+'</b></div>'+
(addr?I.pin+'<div><small>მისამართი</small><span class="oc-ad">'+esc(addr)+'</span>'+(type?'<span class="oc-ty">'+esc(type)+'</span>':'')+'</div>':(type?'<span></span><div><span class="oc-ty" style="margin-top:0">'+esc(type)+'</span></div>':''));
[].forEach.call(u.querySelectorAll('a'),function(a){a.addEventListener('click',function(e){e.stopPropagation()})});
td[3].appendChild(u)}
var acts=td[6].querySelector('.o-acts'),links=acts?[].slice.call(acts.querySelectorAll('a,button')):[];
var take=links.filter(function(x){return /confirmDeliveryOrder/.test(x.getAttribute('onclick')||'')})[0];
var ed=links.filter(function(x){return /\/orders\/edit\/\d+/.test(x.getAttribute('href')||'')})[0];
var main=take||ed||links[0];
var bar=document.createElement('div');bar.className='rc-bar';
var whT=td[2].querySelector('.o-none')?'':(td[2].textContent||'').replace(/\s+/g,' ').trim(),stT=bd?(bd.textContent||'').trim():'';
var taken=!take&&!!ed&&/ამზადებს/.test(whT),collect=taken&&!/დასრულებული|გაუქმებული/.test(stT);
if(taken&&collect)tr.classList.add('oc-top');
if(taken){var who=whT.replace(/^.*?ამზადებს\s*(საწყობი)?\s*/,'');var tk=document.createElement('div');tk.className='oc-tk';tk.innerHTML=I.ok+'<span>შეკვეთა აღებულია'+(who?' — '+esc(who):'')+'</span>';td[6].insertBefore(tk,td[6].firstChild);td[2].style.setProperty('display','none','important')}
if(collect){var pk=document.createElement('button');pk.type='button';pk.className='rc-go oc-pk';pk.innerHTML=I.box+'<span>შეკვეთის შეგროვება</span>';pk.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var nb=td[1].querySelector('.o-num');var pe=td[5].querySelector('.rc-st span'),pm=td[5].querySelector('.o-pm');cview(idv,nb?(nb.textContent||'').trim():idv,{n:name,t:tel,h:tl?(tl.getAttribute('href')||('tel:'+tel)):''},ed.getAttribute('href'),pe?(pe.textContent||'').trim():(pm?(pm.textContent||'').trim():''))});bar.appendChild(pk)}
if(idv&&!collect){var vw=document.createElement('button');vw.type='button';vw.className='rc-go';vw.innerHTML=I.eye+'<span>დათვალიერება</span>';vw.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var nb=td[1].querySelector('.o-num');view(idv,nb?(nb.textContent||'').trim():idv,take,{n:name,t:tel,h:tl?(tl.getAttribute('href')||('tel:'+tel)):''})});bar.appendChild(vw)}
if(take){take.style.setProperty('display','none','important');take.setAttribute('data-oc-hid','1')}
var rest=links.filter(function(x){return x!==take});
if(!idv&&!collect&&main){var go=document.createElement('button');go.type='button';go.className='rc-go';go.innerHTML=I.edit+'<span>'+esc((main.getAttribute('title')||main.textContent||'').trim())+'</span>';go.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();main.click()});bar.appendChild(go)}
if(rest.length){var mb=document.createElement('button');mb.type='button';mb.className='rc-more';mb.setAttribute('aria-label','სხვა მოქმედებები');mb.textContent='•••';mb.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();tr.classList.toggle('rc-open')});bar.appendChild(mb)}
var tk0=td[6].querySelector('.oc-tk');if(tk0)td[6].insertBefore(bar,tk0.nextSibling);else td[6].insertBefore(bar,td[6].firstChild);
}catch(e){}}
function count(){try{var h=document.querySelector('.page-title-box h4');if(!h)return;var c=h.parentNode.querySelector('.rc-cnt');if(!c){c=document.createElement('span');c.className='rc-cnt';h.parentNode.appendChild(c)}
var n=null;try{var jq=window.jQuery;if(jq&&jq.fn&&jq.fn.DataTable&&jq.fn.DataTable.isDataTable('#blogs')){n=jq('#blogs').DataTable().page.info().recordsDisplay}}catch(x){}
var tx=n==null?'':(n+' შეკვეთა');if(c.textContent!==tx)c.textContent=tx;
var q=document.querySelector('#blogs_filter input');if(q&&q.getAttribute('placeholder')!=='ნომერი, სახელი ან ტელეფონი')q.setAttribute('placeholder','ნომერი, სახელი ან ტელეფონი')}catch(e){}}
/* აღებული (შესაგროვებელი) შეკვეთები სიის თავში: ტელეფონზე მთელი სია ერთ გვერდად იტვირთება და აღებულები ზემოთ ადის */
var lenSet=false;function allRows(){if(lenSet)return;try{var jq=window.jQuery;if(jq&&jq.fn&&jq.fn.DataTable&&jq.fn.DataTable.isDataTable('#blogs')){var t=jq('#blogs').DataTable();lenSet=true;if(t.page.len()<300)t.page.len(300).draw()}}catch(e){}}
function run(){try{var rs=document.querySelectorAll('#blogs tbody tr');for(var i=0;i<rs.length;i++)row(rs[i]);count();allRows()}catch(e){}}
run();setInterval(run,400);
document.addEventListener('DOMContentLoaded',run);
/* დარეკვამდე დადასტურება */
(function(){var c='#gm-cq{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(20,16,40,.45)}'+
'#gm-cq .cq-b{width:100%;max-width:340px;background:#fff;border-radius:22px;padding:22px 20px 18px;text-align:center;box-shadow:0 20px 50px rgba(20,16,40,.25)}'+
'#gm-cq .cq-t{font-size:18px;font-weight:800;color:#14121f;margin:0 0 8px}'+
'#gm-cq .cq-n{font-size:15px;color:#4b4366;margin:0 0 2px;overflow-wrap:anywhere}'+
'#gm-cq .cq-p{font-size:20px;font-weight:800;color:#6d4fd1;margin:0 0 18px;letter-spacing:.02em}'+
'#gm-cq .cq-r{display:flex;gap:10px}'+
'#gm-cq .cq-r>*{flex:1;height:50px;border-radius:15px;font-size:16px;font-weight:800;font-family:inherit;display:flex;align-items:center;justify-content:center;text-decoration:none!important;cursor:pointer}'+
'#gm-cq .cq-no{border:1px solid #d9d0f5;background-image:linear-gradient(#fff,#fff);color:#4b4366}'+
'#gm-cq .cq-yes{border:0;background-image:linear-gradient(#6d4fd1,#6d4fd1);color:#fff!important}';
var s2=document.createElement('style');s2.textContent=c;(document.head||document.documentElement).appendChild(s2);
document.addEventListener('click',function(e){try{
var a=e.target&&e.target.closest&&e.target.closest('a[href^="tel:"]');if(!a||a.closest('#gm-cq'))return;
e.preventDefault();e.stopPropagation();
var href=a.getAttribute('href'),num=href.replace(/^tel:/,''),tr=a.closest('tr'),nmE=tr&&tr.querySelector('.o-name'),nm=a.getAttribute('data-nm')||(nmE?(nmE.textContent||'').trim():'');
var old=document.getElementById('gm-cq');if(old)old.remove();
var d=document.createElement('div');d.id='gm-cq';
d.innerHTML='<div class="cq-b" role="dialog" aria-modal="true"><p class="cq-t">ნამდვილად გსურთ დარეკვა?</p>'+(nm?'<p class="cq-n">'+esc(nm)+'</p>':'')+'<p class="cq-p">'+esc(num)+'</p><div class="cq-r"><button type="button" class="cq-no">არა</button><a class="cq-yes" href="'+esc(href)+'">დიახ, დარეკვა</a></div></div>';
d.addEventListener('click',function(ev){if(ev.target===d||(ev.target.closest&&ev.target.closest('.cq-no'))){ev.preventDefault();d.remove()}else if(ev.target.closest&&ev.target.closest('.cq-yes')){setTimeout(function(){d.remove()},50)}ev.stopPropagation()});
(document.body||document.documentElement).appendChild(d);
}catch(x){}},true);})();

}catch(e){}
})();
;(function(){/* შეკვეთების გვერდი (/admin/orders): გაცემა 4-ნიშნა კოდით, 2026-12-08.
   „ადგილიდან გატანის“ შეკვეთა „გამზადებულზე“ გადასვლისას მომხმარებელს SMS-ით უგზავნის კოდს. მომხმარებელი კოდს თანამშრომელს ეუბნება →
   თანამშრომელი წერს ძიების ქვემოთ ველში → „შენახვა“ → ჩანს ეს შეკვეთა → „შეკვეთა გაიტანეს“ → შეკვეთა დასრულებულში გადადის (/gm-pickup/find, /gm-pickup/release). */
try{
if(location.pathname.replace(/\/+$/,'')!=='/admin/orders')return;
var P='#6d4fd1';
var st=document.createElement('style');st.id='gm-pk-css';st.textContent=
'#gm-pickup{margin:10px 0 14px;color:#14121f}'+
'#gm-pickup .pk-row{display:flex;gap:8px;align-items:stretch;margin:0}'+
'#gm-pickup .pk-in{position:relative;flex:1 1 auto;min-width:0}'+
'#gm-pickup .pk-in svg{position:absolute;left:14px;top:50%;width:20px;height:20px;transform:translateY(-50%);color:'+P+';pointer-events:none}'+
'#gm-pickup input{display:block;width:100%;height:50px;box-sizing:border-box;margin:0;padding:0 12px 0 44px;border:1.5px solid #d9d0f5;border-radius:14px;background:#fff;font-size:18px;font-weight:700;letter-spacing:.18em;color:#14121f;-webkit-appearance:none;appearance:none;outline:none}'+
'#gm-pickup input::placeholder{font-size:15px;font-weight:500;letter-spacing:0;color:#8a84a0}'+
'#gm-pickup input:focus{border-color:'+P+';box-shadow:0 0 0 3px rgba(109,79,209,.15)}'+
'#gm-pickup .pk-go{flex:none;height:50px;padding:0 18px;border:0;border-radius:14px;background:'+P+';color:#fff;font-size:16px;font-weight:800;cursor:pointer}'+
'#gm-pickup .pk-go:disabled{opacity:.5}'+
'#gm-pickup .pk-msg{margin:8px 2px 0;font-size:14px;color:#5d5775}'+
'#gm-pickup .pk-msg.bad{color:#b3261e}#gm-pickup .pk-msg.ok{color:#1b6e2d;font-weight:700}'+
'#gm-pickup .pk-card{margin-top:10px;padding:14px;border:2px solid '+P+';border-radius:18px;background:#fff;box-shadow:0 6px 20px rgba(60,30,140,.12)}'+
'#gm-pickup .pk-hd{display:flex;align-items:center;justify-content:space-between;gap:8px}'+
'#gm-pickup .pk-hd b{font-size:20px;font-weight:800}'+
'#gm-pickup .pk-hd span{padding:4px 10px;border-radius:999px;background:#e4f4e6;color:#1b6e2d;font-size:13px;font-weight:700;white-space:nowrap}'+
'#gm-pickup .pk-cu{margin-top:6px;font-size:15px;color:#3d3655}'+
'#gm-pickup .pk-it{margin:10px 0 0;padding:0;list-style:none;border-top:1px solid #ebe6f7}'+
'#gm-pickup .pk-it li{display:flex;justify-content:space-between;gap:10px;padding:8px 2px;border-bottom:1px solid #ebe6f7;font-size:15px}'+
'#gm-pickup .pk-it li em{flex:none;font-style:normal;font-weight:800}'+
'#gm-pickup .pk-act{display:flex;gap:8px;margin-top:12px}'+
'#gm-pickup .pk-act button{height:50px;border-radius:14px;font-size:16px;font-weight:800;cursor:pointer}'+
'#gm-pickup .pk-out{flex:1 1 auto;border:0;background:#2e7d32;color:#fff}'+
'#gm-pickup .pk-no{flex:none;padding:0 16px;border:1.5px solid #d9d0f5;background:#fff;color:#4b2fc0}'+
'#gm-pickup .pk-q{margin-top:12px;font-size:15px;font-weight:700;color:#14121f}'+
'#gm-pickup .pk-act button:disabled{opacity:.55}';
(document.head||document.documentElement).appendChild(st);
function tok(){try{var m=document.querySelector('meta[name="csrf-token"]');if(m&&m.content)return m.content;var i=document.querySelector('input[name="_token"]');if(i&&i.value)return i.value;var x=/_token:\s*'([^']+)'/.exec(document.documentElement.innerHTML);return x?x[1]:''}catch(e){return ''}}
function post(action,body){return fetch('/gm-pickup/'+action,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Accept:'application/json','X-Requested-With':'XMLHttpRequest','X-CSRF-TOKEN':tok()},body:JSON.stringify(body)}).then(function(r){
if(r.ok)return r.json();
var m=r.status===422?'კოდი ვერ მოიძებნა. შეამოწმეთ ციფრები — შეკვეთა უნდა იყოს „გამზადებული“ და თქვენს ფილიალში.':r.status===403?'კოდით გაცემა თქვენს ანგარიშზე არ მუშაობს (ფილიალი არ არის მიბმული).':r.status===429?'ბევრი მცდელობაა. სცადეთ ერთ წუთში.':r.status===419?'სესია განახლდა — გადატვირთეთ გვერდი.':'კავშირი ვერ მოხერხდა. სცადეთ ხელახლა.';throw new Error(m)})}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function reload(){try{var jq=window.jQuery;if(jq&&jq.fn&&jq.fn.dataTable&&jq.fn.dataTable.isDataTable('#blogs'))jq('#blogs').DataTable().ajax.reload(null,false)}catch(e){}}
function mount(){try{
var anchor=document.getElementById('blogs_filter');if(!anchor||document.getElementById('gm-pickup'))return;
var box=document.createElement('section');box.id='gm-pickup';box.setAttribute('aria-label','შეკვეთის გაცემა კოდით');
box.innerHTML='<form class="pk-row" novalidate><div class="pk-in"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 8.7-8.7M17 6l2.5 2.5M14.5 8.5 17 11"/></svg><input name="code" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" enterkeyhint="done" placeholder="გაცემის კოდი — 4 ციფრი" aria-label="გაცემის კოდი"></div><button type="submit" class="pk-go">შენახვა</button></form><div class="pk-res" aria-live="polite"></div>';
anchor.parentNode.insertBefore(box,anchor.nextSibling);
var form=box.querySelector('form'),inp=form.elements.code,go=box.querySelector('.pk-go'),res=box.querySelector('.pk-res'),ver=0;
function msg(t,cls){res.replaceChildren();if(t){var m=el('div','pk-msg'+(cls?' '+cls:''),t);res.appendChild(m)}}
inp.addEventListener('input',function(){var v=inp.value.replace(/\D/g,'').slice(0,4);if(v!==inp.value)inp.value=v;ver++;if(res.querySelector('.pk-card'))msg('')});
form.addEventListener('submit',function(e){e.preventDefault();var code=inp.value.replace(/\D/g,'');
if(code.length!==4){msg('ჩაწერეთ 4-ნიშნა კოდი.','bad');inp.focus();return}
var seq=++ver;go.disabled=true;msg('იძებნება…');
post('find',{code:code}).then(function(o){if(seq!==ver)return;show(o,code)}).catch(function(err){if(seq===ver)msg(err.message,'bad')}).then(function(){go.disabled=false})});
function show(o,code){res.replaceChildren();var cd=el('div','pk-card');
var hd=el('div','pk-hd');hd.appendChild(el('b',null,'შეკვეთა #'+o.number));hd.appendChild(el('span',null,'კოდი სწორია ✓'));cd.appendChild(hd);
if(o.customer)cd.appendChild(el('div','pk-cu','მომხმარებელი: '+o.customer));
var ul=el('ul','pk-it');(o.items||[]).forEach(function(it){var li=el('li');li.appendChild(el('span',null,it.title||''));li.appendChild(el('em',null,'× '+it.qty));ul.appendChild(li)});cd.appendChild(ul);
var act=el('div','pk-act'),out=el('button','pk-out','შეკვეთა გაიტანეს'),no=el('button','pk-no','გაუქმება');out.type='button';no.type='button';act.appendChild(out);act.appendChild(no);cd.appendChild(act);
no.addEventListener('click',function(){inp.value='';msg('');inp.focus()});
out.addEventListener('click',function(){/* დადასტურება იმავე ბარათში */
 act.replaceChildren();var q=el('div','pk-q','შეკვეთა #'+o.number+' მომხმარებელს გადაეცა?');cd.insertBefore(q,act);
 var yes=el('button','pk-out','დიახ, გაიტანეს'),back=el('button','pk-no','არა');yes.type='button';back.type='button';act.appendChild(yes);act.appendChild(back);
 back.addEventListener('click',function(){show(o,code)});
 yes.addEventListener('click',function(){yes.disabled=true;back.disabled=true;inp.disabled=true;
  post('release',{code:code,id:o.id}).then(function(){inp.value='';msg('შეკვეთა #'+o.number+' გაცემულია და დასრულებულში გადავიდა ✓','ok');reload()})
  .catch(function(err){msg(err.message,'bad')}).then(function(){inp.disabled=false})})});
res.appendChild(cd)}
}catch(e){}}
mount();
try{new MutationObserver(function(){if(!document.getElementById('gm-pickup'))mount()}).observe(document.body||document.documentElement,{childList:true,subtree:true})}catch(e){}
}catch(e){}
})();

;(function(){/* 2026-12-11: ძიების ველებში ბრაუზერი (Android Chrome/Samsung) აღარ იმახსოვრებს და აღარ სთავაზობს ძველ ძიებებს. */
if(window.__gmNoAc)return;window.__gmNoAc=1;
var SEL='#filterInput,input[type=search],input[placeholder*="ძებ"],input[placeholder*="ძიებ"],input[placeholder*="კოდი"],input[placeholder*="შტრიხ"]';
function fix(i){try{if(i.__gmAc)return;i.__gmAc=1;i.setAttribute('autocomplete','off');i.setAttribute('autocorrect','off');i.setAttribute('autocapitalize','off');i.setAttribute('spellcheck','false');
 if(i.name&&!/^gmq_/.test(i.name)&&!i.form){i.setAttribute('data-gm-name',i.name)}
 if(i.form&&!i.form.hasAttribute('autocomplete'))i.form.setAttribute('autocomplete','off')}catch(e){}}
function run(){try{var a=document.querySelectorAll(SEL);for(var k=0;k<a.length;k++)fix(a[k])}catch(e){}}
run();document.addEventListener('DOMContentLoaded',run);document.addEventListener('focusin',function(e){var t=e.target;if(t&&t.matches&&t.matches(SEL))fix(t)},true);
try{new MutationObserver(function(){run()}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
})();

;(function(){/* 2026-12-11: შეკვეთის აგროვება — ძიება ზუსტი: ფილტრი ვრცელდება გვიან ჩატვირთულ ბარათებზეც („სრული სია“),
   ძიებისას დანარჩენი გვერდებიც იტვირთება, რამდენიმე სიტყვით ძიებისას ყველა სიტყვა უნდა ემთხვეოდეს (სახელი, კოდი, შტრიხკოდი). */
if(window.__gmOSearch)return;window.__gmOSearch=1;
function inp(){return document.getElementById('filterInput')}
function norm(s){return String(s||'').toLowerCase().replace(/\s+/g,' ').trim()}
var asked=false;
function full(){if(asked)return;var seg=document.querySelector('.oe-seg');if(!seg)return;var b=[].filter.call(seg.querySelectorAll('button'),function(x){return /სრულ/.test(x.textContent||'')})[0];if(b&&!b.classList.contains('on')){asked=true;try{b.click()}catch(e){}}else if(b)asked=true}
function apply(){try{var i=inp();if(!i)return;var v=norm(i.value),w=v?v.split(' '):[];
 if(w.length)full();
 var c=document.querySelectorAll('.order-card-new'),k,x,t,on;
 for(k=0;k<c.length;k++){x=c[k];t=x.getAttribute('data-search');if(t==null)continue;if(x.__gmT===undefined||x.__gmS!==t){x.__gmS=t;x.__gmT=norm(t)}
  on=w.every(function(q){return x.__gmT.indexOf(q)!==-1});if((x.style.display==='none')===on)x.style.display=on?'':'none'}
 var r=document.querySelectorAll('#orderTable tbody tr');
 for(k=0;k<r.length;k++){x=r[k];t=norm(x.textContent);on=w.every(function(q){return t.indexOf(q)!==-1});if((x.style.display==='none')===on)x.style.display=on?'':'none'}
}catch(e){}}
var tm=null;function later(ms){clearTimeout(tm);tm=setTimeout(apply,ms||150)}
document.addEventListener('input',function(e){if(e.target&&(e.target.id==='filterInput'||(e.target.classList&&e.target.classList.contains('filter'))))later(150)},true);
document.addEventListener('keyup',function(e){if(e.target&&e.target.id==='filterInput')later(150)},true);
document.addEventListener('change',function(e){if(e.target&&e.target.id==='filterInput')later(150)},true);
function watch(){var box=document.querySelector('.mobile-orders'),tb=document.querySelector('#orderTable tbody');
 try{var mo=new MutationObserver(function(){if(inp()&&norm(inp().value))later(60)});if(box)mo.observe(box,{childList:true});if(tb)mo.observe(tb,{childList:true})}catch(e){}
 later(400)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
})();

;(function(){/* 2026-12-11 (2): შეკვეთის ძიება — კამერით/სკანერით შევსებისასაც ფილტრავს. ველი პროგრამულად ივსება (jQuery .val().trigger('keyup')),
   ამიტომ: jQuery-ის მოვლენებიც, ველის მნიშვნელობის ცვლილების შემოწმება (0.3 წმ) და ბარათების ხელახლა ჩატვირთვაც (ცოცხალი განახლება) იწვევს ფილტრს. */
if(window.__gmOSearch2)return;window.__gmOSearch2=1;
function inp(){return document.getElementById('filterInput')}
function norm(s){return String(s||'').toLowerCase().replace(/\s+/g,' ').trim()}
var asked=false;
function full(){if(asked)return;var seg=document.querySelector('.oe-seg');if(!seg)return;var b=[].filter.call(seg.querySelectorAll('button'),function(x){return /სრულ/.test(x.textContent||'')})[0];if(b&&!b.classList.contains('on')){asked=true;try{b.click()}catch(e){}}else if(b)asked=true}
var lastV=null;
function apply(){try{var i=inp();if(!i)return;var v=norm(i.value),w=v?v.split(' '):[];lastV=i.value;
 if(w.length)full();
 var c=document.querySelectorAll('.order-card-new'),k,x,t,on;
 for(k=0;k<c.length;k++){x=c[k];t=x.getAttribute('data-search');if(t==null)continue;if(x.__gmS2!==t){x.__gmS2=t;x.__gmT2=norm(t)}
  on=w.every(function(q){return x.__gmT2.indexOf(q)!==-1});if((x.style.display==='none')===on)x.style.display=on?'':'none'}
 var r=document.querySelectorAll('#orderTable tbody tr');
 for(k=0;k<r.length;k++){x=r[k];t=norm(x.textContent);on=w.every(function(q){return t.indexOf(q)!==-1});if((x.style.display==='none')===on)x.style.display=on?'':'none'}
}catch(e){}}
var tm=null;function later(ms){clearTimeout(tm);tm=setTimeout(apply,ms||150)}
function bindJq(){try{if(window.jQuery&&!window.__gmOSjq){window.__gmOSjq=1;jQuery(document).on('input keyup change','#filterInput, .filter',function(){later(150)})}}catch(e){}}
bindJq();document.addEventListener('DOMContentLoaded',bindJq);
setInterval(function(){var i=inp();if(i&&i.value!==lastV)later(60)},300);
function watch(){try{var mo=new MutationObserver(function(ms){var i=inp();if(!i||!norm(i.value))return;for(var a=0;a<ms.length;a++){var n=ms[a].addedNodes;for(var b=0;b<n.length;b++){var e=n[b];if(e.nodeType===1&&(e.classList.contains('order-card-new')||e.tagName==='TR'||(e.querySelector&&e.querySelector('.order-card-new,tr')))){later(80);return}}}});
 mo.observe(document.body,{childList:true,subtree:true})}catch(e){}later(500)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
})();
