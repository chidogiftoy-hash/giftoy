/* Google Analytics: giftoy.chido.ge-ის საკუთარი ნაკადი (G-PTZPVVEVCY) */
(function(){
  try{
    var ID='G-PTZPVVEVCY'; window.dataLayer=window.dataLayer||[];
    if(typeof window.gtag!=='function'){ window.gtag=function(){ window.dataLayer.push(arguments); }; window.gtag('js',new Date()); }
    if(!document.querySelector('script[src*="googletagmanager.com/gtag/js"]')){ var s=document.createElement('script'); s.async=true; s.src='https://www.googletagmanager.com/gtag/js?id='+ID; document.head.appendChild(s); }
    window.gtag('config',ID);
  }catch(e){}
})();
/* category number => word address, written into the list and product pages by the server */
window.__gtCats=function(){ if(window.__gtCatMap) return window.__gtCatMap; var m={}; try{ var el=document.getElementById('gt-cat-paths'); if(el) m=JSON.parse(el.textContent||'{}')||{}; }catch(e){ m={}; } window.__gtCatMap=m; return m; };

(function(){
  function zero(root){
    (root||document).querySelectorAll('.discount').forEach(function(el){
      if(/^-?\s*0(\.0+)?\s*%$/.test(el.textContent.trim())) el.classList.add('gt-zero');
    });
  }
  function num(t){var m=String(t||'').replace(/\s/g,'').replace(',','.').match(/\d+(\.\d+)?/);return m?parseFloat(m[0]):NaN}
  function sale(){
    var ps=document.querySelectorAll('.product-card:not(.gt-sale) .prices');
    for(var i=0;i<ps.length;i++){
      var p=ps[i],d=p.querySelector('del'),n=p.querySelector('span:not(.gt-pct)');
      if(!d||!n)continue;
      var o=num(d.textContent),v=num(n.textContent);
      if(!(o>0)||!(v>0)||v>=o)continue;
      var pct=Math.round((o-v)/o*100);if(pct<1)continue;
      var card=p.closest('.product-card');if(!card)continue;
      card.classList.add('gt-sale');
      var b=document.createElement('span');b.className='gt-pct';b.textContent='\u2212'+pct+'%';
      p.insertBefore(b,d);
    }
  }
  function init(){
    zero(document);sale();
    try{
      document.addEventListener('click',function(ev){
        var card=ev.target.closest&&ev.target.closest('.product-card');
        if(!card||ev.defaultPrevented)return;
        if(ev.target.closest('a,button,input,select,label'))return;
        var a=card.querySelector('.product-image a[href],.product-body a[href]');
        if(a&&a.href){card.classList.add('gt-press');window.location.href=a.href}
      });
      window.addEventListener('pageshow',function(){var p=document.querySelectorAll('.product-card.gt-press');for(var i=0;i<p.length;i++)p[i].classList.remove('gt-press')});
    }catch(e){}
    try{
      var box=document.querySelector('.main-header .container'),launch=document.querySelector('.catalog-launch-small');
      if(box&&launch&&!document.querySelector('.gt-msearch')){
        var sb=document.createElement('button');sb.type='button';sb.className='gt-msearch';sb.setAttribute('aria-label','პროდუქტის ძიება');
        sb.innerHTML='<span>ჩაწერეთ სიტყვა ან კოდი...</span><i class="bi bi-search" aria-hidden="true"></i>';
        var slot=document.querySelector('.catalog-header-slot');
        var openSearch=function(){
          launch.click();
          setTimeout(function(){
            if(slot&&!slot.classList.contains('is-search-open'))launch.click();
            setTimeout(function(){var f=document.getElementById('mobileSearchInput');if(f)try{f.focus()}catch(e){}},60);
          },120);
        };
        sb.addEventListener('click',openSearch);
        if(slot&&!slot.querySelector('.gt-sclose')){
          var sc=document.createElement('button');sc.type='button';sc.className='gt-sclose';sc.setAttribute('aria-label','ძიების დახურვა');
          sc.innerHTML='<i class="bi bi-x-lg" aria-hidden="true"></i>';
          sc.addEventListener('click',function(){
            slot.classList.remove('is-search-open');launch.setAttribute('aria-expanded','false');
            var f=document.getElementById('mobileSearchInput');if(f)try{f.blur()}catch(e){}
          });
          slot.appendChild(sc);
        }
        var mrow=document.createElement('div');mrow.className='gt-mrow';
        var home=(location.pathname==='/'||location.pathname==='');
        if(!home){
          var bk=document.createElement('button');bk.type='button';bk.className='gt-back';bk.setAttribute('aria-label','უკან');
          bk.innerHTML='<i class="bi bi-chevron-left" aria-hidden="true"></i>';
          bk.addEventListener('click',function(){
            var same=false;try{same=!!document.referrer&&new URL(document.referrer).origin===location.origin}catch(e){}
            if(same&&history.length>1)history.back();else location.href='/';
          });
          mrow.appendChild(bk);
        }
        mrow.appendChild(sb);box.appendChild(mrow);
        var sync=function(){mrow.hidden=launch.getAttribute('aria-expanded')==='true'};
        new MutationObserver(sync).observe(launch,{attributes:true,attributeFilter:['aria-expanded']});sync();
      }
      var list=document.querySelector('.aq-store-section .aq-store-list');
      if(list&&!document.querySelector('.gt-allstores')){
        var al=document.createElement('a');al.className='gt-allstores';al.href='/branches';
        al.textContent='ყველა ფილიალი ('+document.querySelectorAll('.aq-store-item').length+') →';
        list.parentNode.insertBefore(al,list.nextSibling);
        if(window.innerWidth<=600)window.addEventListener('load',function(){setTimeout(function(){window.dispatchEvent(new Event('resize'))},300)});
      }
    }catch(e){}
    try{
      var items=document.querySelectorAll('.mobile-bottom-nav .nav-item'),p=location.pathname,q=location.search,on=-1;
      if(p==='/'||p==='')on=0;else if(p.indexOf('/products')===0&&/hot_offer=1/.test(q))on=2;else if(p.indexOf('/user')===0||p==='/login'||p==='/register')on=items.length-1;
      for(var i=0;i<items.length;i++)items[i].classList.toggle('active',i===on);
    }catch(e){}
    document.querySelectorAll('.main-header .phone-btn').forEach(function(b){
      if(b.tagName==='BUTTON'){
        b.setAttribute('aria-label','დარეკვა 706 706 706');
        b.addEventListener('click',function(){ window.location.href='tel:+995706706706'; });
      }
    });
    try{
      new MutationObserver(function(m){
        for(var i=0;i<m.length;i++){ if(m[i].addedNodes.length){ zero(document); sale(); break; } }
      }).observe(document.body,{childList:true,subtree:true});
    }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
(function(){
  function pp(){
    var page=document.querySelector('.gt-product-page'); if(!page||page.__gtpp) return; page.__gtpp=1;
    // title: name + "model · code" line
    try{
      var st=document.querySelector('.aq-breadcrumb>strong');
      var cs=page.querySelector('.gt-category span');
      var code=cs?(cs.textContent.match(/\d[\d\-]*/)||[''])[0]:'';
      if(st&&!st.querySelector('.gt-pt-main')){
        var name=st.textContent.replace(/\s+/g,' ').trim(), rest=name;
        if(code&&rest.slice(-code.length)===code) rest=rest.slice(0,-code.length).trim();
        var parts=rest.split(' '), cut=-1;
        for(var i=1;i<parts.length;i++){ if(/[A-Za-z0-9]/.test(parts[i])&&!/[Ⴀ-ჿ]/.test(parts[i])){ cut=i; break; } }
        var main=cut>0?parts.slice(0,cut).join(' '):rest, model=cut>0?parts.slice(cut).join(' '):'';
        var sub=[]; if(model) sub.push(model); if(code) sub.push('კოდი '+code);
        st.textContent='';
        var a=document.createElement('span'); a.className='gt-pt-main'; a.textContent=main||name; st.appendChild(a);
        if(sub.length){ var b=document.createElement('span'); b.className='gt-pt-sub'; b.textContent=sub.join(' · '); st.appendChild(b); }
      }
    }catch(e){}
    // "you save" line: short form
    try{
      var ins=page.querySelector('.gt-installment'), sg=ins&&ins.querySelector('strong');
      var v=sg?parseFloat(sg.textContent.replace(',','.')):NaN;
      if(ins&&!(v>0)) ins.style.display='none';
      if(ins&&v>0){
        ins.textContent='ზოგავ ';
        var s2=document.createElement('strong'); s2.textContent=v.toFixed(2)+' ₾'; ins.appendChild(s2);
        var qf=page.querySelector('.gt-qty .quantity-field'), qb=page.querySelector('.gt-qty');
        if(qf&&qb){
          var updSave=function(){ var n=parseInt(qf.value,10); if(!(n>0)) n=1; s2.textContent=(Math.round(v*n*100)/100).toFixed(2)+' ₾'; };
          qb.addEventListener('click',function(){ setTimeout(updSave,0); setTimeout(updSave,150); });
          qf.addEventListener('input',updSave); qf.addEventListener('change',updSave);
          updSave();
        }
      }
    }catch(e){}
    // swipe left/right on the photo = next/previous
    try{
      var sg=page.querySelector('.gt-gallery'), nx=page.querySelector('.gt-gallery-next'), pv=page.querySelector('.gt-gallery-prev');
      if(sg&&nx&&pv&&page.querySelectorAll('.gt-gallery-thumbs .gt-thumb').length>1){
        var sx=0,sy=0,on=false,swiped=0;
        sg.addEventListener('touchstart',function(e){ if(e.touches.length!==1){on=false;return;} on=true; sx=e.touches[0].clientX; sy=e.touches[0].clientY; },{passive:true});
        sg.addEventListener('touchend',function(e){
          if(!on) return; on=false;
          var t=e.changedTouches[0], dx=t.clientX-sx, dy=t.clientY-sy;
          if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5){ swiped=Date.now(); (dx<0?nx:pv).click(); }
        },{passive:true});
        sg.addEventListener('click',function(e){
          if(Date.now()-swiped<600&&!(e.target.closest&&e.target.closest('.gt-gallery-next,.gt-gallery-prev'))){ e.preventDefault(); e.stopPropagation(); }
        },true);
      }
    }catch(e){}
    // rating stars shown on the photo (bottom right)
    try{
      var rg=page.querySelector('.gt-rating'), gl=page.querySelector('.gt-gallery');
      if(rg&&gl&&!gl.querySelector('.gt-gstars')){
        var bx=document.createElement('div'); bx.className='gt-gstars';
        var kids=rg.children, score='';
        for(var q=0;q<kids.length;q++){
          var el=kids[q];
          if(el.tagName==='STRONG'){ score=el.textContent.replace(/\s+/g,''); continue; }
          if(el.tagName==='SPAN'&&el.textContent.indexOf('\u2605')>-1){
            var sp=document.createElement('i'); sp.textContent='\u2605'; if(el.className.indexOf('inactive')>-1) sp.className='off'; bx.appendChild(sp);
          }
        }
        if(bx.children.length){
          if(score){ var b2=document.createElement('b'); b2.textContent=score; bx.appendChild(b2); }
          gl.appendChild(bx);
        }
      }
    }catch(e){}
    // phone: "where to buy" pill next to the price, with the stock state under it
    try{
      var pk=page.querySelector('.gt-pickup'), stEl=page.querySelector('.gt-stock');
      if(pk&&!pk.querySelector('.gt-pk-t')&&window.matchMedia('(max-width:991px)').matches){
        var stx=stEl?stEl.textContent.replace(/\s+/g,' '):'';
        var out=/არ არის|არაა|ამოიწურ|ამოწურ|იწურება/.test(stx)||(stEl&&/out|danger|red|empty|no-stock/i.test(stEl.className));
        var inS=!out&&/მარაგშია/.test(stx);
        for(var z=pk.childNodes.length-1;z>=0;z--){ if(pk.childNodes[z].nodeType===3) pk.removeChild(pk.childNodes[z]); }
        var t1=document.createElement('span'); t1.className='gt-pk-t'; t1.textContent='სად ვიყიდო?'; pk.appendChild(t1);
        if(out||inS){
          var t2=document.createElement('span'); t2.className='gt-pk-s '+(out?'out':'in'); t2.textContent=out?'ამოიწურა':'მარაგშია'; pk.appendChild(t2);
        }
        if(stEl&&out){ stEl.textContent='ამოიწურა'; stEl.classList.add('gt-out'); }
        var prc=page.querySelector('.gt-prices'), insl=page.querySelector('.gt-installment');
        if(prc&&!page.querySelector('.gt-pleft')){ var lw=document.createElement('div'); lw.className='gt-pleft'; prc.parentNode.insertBefore(lw,prc); lw.appendChild(prc); if(insl) lw.appendChild(insl); }
        var npx=page.querySelector('.gt-prices .new-price');
        if(npx&&npx.textContent.replace(/\s+/g,'').length>=7) page.classList.add('gt-long');
        page.classList.add('gt-pk-on');
      }
    }catch(e){}
    // discount percent as a badge on the photo (top left)
    try{
      var dcs=page.querySelector('.gt-prices .discount'), gph=page.querySelector('.gt-gallery');
      if(dcs&&gph&&!gph.querySelector('.gt-gsale')){
        var dtx=dcs.textContent.replace(/\s+/g,'');
        if(/[1-9]/.test(dtx)){ var sb=document.createElement('span'); sb.className='gt-gsale'; sb.textContent=dtx; gph.appendChild(sb); page.classList.add('gt-gsale-on'); }
      }
    }catch(e){}
    // gallery dots
    try{
      var gal=page.querySelector('.gt-gallery'), thumbs=page.querySelectorAll('.gt-gallery-thumbs .gt-thumb'), cur=document.getElementById('currentImage');
      if(gal&&thumbs.length>1&&!page.querySelector('.gt-dots')){
        var d=document.createElement('div'); d.className='gt-dots';
        for(var k=0;k<thumbs.length;k++) d.appendChild(document.createElement('i'));
        gal.parentNode.insertBefore(d,gal.nextSibling);
        var syncDots=function(){ var n=(parseInt(cur&&cur.textContent,10)||1)-1; for(var j=0;j<d.children.length;j++) d.children[j].className=(j===n?'on':''); };
        syncDots();
        if(cur) new MutationObserver(syncDots).observe(cur,{childList:true,characterData:true,subtree:true});
      }
    }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',pp); else pp();
})();

/* product page (phone): keep loading products while scrolling — same category first, then the next ones */
(function(){
  function more(){
    var page=document.querySelector('.gt-product-page'), sec=document.querySelector('.flash-sale'), wrap=sec&&sec.querySelector('.swiper-wrapper');
    if(!page||!wrap||wrap.__gtmore||!window.fetch) return; wrap.__gtmore=1;
    var cats=[], seenC={};
    var byPath={}, gm=window.__gtCats?window.__gtCats():{}; for(var gk in gm) byPath[gm[gk]]=gk;
    var links=document.querySelectorAll('a[href]');
    for(var i=0;i<links.length;i++){
      var hr=links[i].getAttribute('href')||'', m=hr.match(/category_id=(\d+)/), cid=m?m[1]:null;
      if(!cid&&hr.charAt(0)!=='#'){ try{ cid=byPath[new URL(hr,location.href).pathname]||null; }catch(x){ cid=null; } }
      if(cid&&!seenC[cid]){ seenC[cid]=1; cats.push({id:cid,name:links[i].textContent.replace(/\s+/g,' ').trim()}); }
    }
    if(!cats.length) return;
    var cn=page.querySelector('.gt-cats'), cname=cn?cn.textContent.replace(/\s+/g,' ').trim():'', ci=-1;
    for(var j=0;j<cats.length;j++){ if(cats[j].name===cname){ ci=j; break; } }
    if(ci<0) return;
    var shown={}, pm=location.pathname.match(/\/product\/(\d+)/); if(pm) shown[pm[1]]=1;
    var own=page.querySelector('.gt-add-cart'); if(own&&own.getAttribute('data-id')) shown[own.getAttribute('data-id')]=1;
    var ex=wrap.querySelectorAll('[data-id]'); for(var k=0;k<ex.length;k++) shown[ex[k].getAttribute('data-id')]=1;
    var pg=1, first=ci, busy=false, done=false, total=wrap.querySelectorAll('.product-card').length, MAX=600, emptyRun=0;
    var note=document.createElement('div'); note.className='gt-more-note'; note.textContent='იტვირთება…'; note.style.display='none';
    wrap.parentNode.parentNode.appendChild(note);
    function money(v){ var n=parseFloat(v); return isNaN(n)?String(v):n.toFixed(2); }
    function el(t,c){ var e=document.createElement(t); if(c) e.className=c; return e; }
    function card(p){
      var url=p.gt_url||('/product/'+p.id+'/'+encodeURIComponent(p.slug||''));
      var sl=el('div','swiper-slide gt-more-item'), c=el('div','product-card');
      var w=el('button','wishlist add-to-wishlist'); w.setAttribute('data-id',p.id); w.appendChild(el('i','bi bi-heart')); c.appendChild(w);
      var im=el('div','product-image'), a=el('a'); a.href=url; var g=el('img','img-fluid'); g.loading='lazy'; g.alt=''; g.src=p.get_thumb_image||''; a.appendChild(g); im.appendChild(a); c.appendChild(im);
      var b=el('div','product-body'), a2=el('a'); a2.href=url; var h=el('h4'); h.textContent=p.title||''; a2.appendChild(h); b.appendChild(a2);
      var row=el('div','d-flex justify-content-between align-items-center'), pr=el('div','prices'), sp=el('span'); sp.textContent=money(p.sale_price)+'₾'; pr.appendChild(sp);
      if(parseFloat(p.sale_price)<parseFloat(p.price)){ var d=el('del'); d.textContent=money(p.price)+'₾'; pr.appendChild(d); }
      row.appendChild(pr);
      var cb=el('button','cart-btn add-to-cart-btn add-to-cart'); cb.setAttribute('data-id',p.id); cb.appendChild(el('i','bi bi-cart')); row.appendChild(cb);
      b.appendChild(row); c.appendChild(b); sl.appendChild(c); return sl;
    }
    function finish(){ done=true; note.style.display='none'; window.removeEventListener('scroll',onScroll); }
    function nextCat(){ ci++; pg=1; if(ci>=cats.length) ci=0; if(ci===first){ finish(); return false; } return true; }
    function load(){
      if(busy||done) return; busy=true; note.style.display='block';
      var c=cats[ci], atStart=(pg===1);
      fetch('/products_ajax?page='+pg+'&category_id='+c.id+'&sub_category_id=&sub_categories=null&sort_by=&price_min=&price_max=&title=&hot_offer=',{headers:{'X-Requested-With':'XMLHttpRequest','Accept':'application/json'},credentials:'same-origin'})
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(j){
        var arr=(j&&j.data)||[], frag=document.createDocumentFragment(), added=0;
        for(var x=0;x<arr.length;x++){ var p=arr[x]; if(!p||shown[p.id]) continue; shown[p.id]=1; frag.appendChild(card(p)); added++; }
        if(added){
          if(atStart&&ci!==first){ var hd=el('div','gt-more-h'); hd.textContent=c.name; wrap.appendChild(hd); }
          wrap.appendChild(frag); total+=added; emptyRun=0;
        } else emptyRun++;
        if(j&&j.next_page_url&&arr.length) pg++; else nextCat();
        busy=false; note.style.display='none';
        if(total>=MAX||emptyRun>25){ finish(); return; }
        if(!done) setTimeout(onScroll,added?0:120);
      })
      .catch(function(){ busy=false; note.style.display='none'; if(!nextCat()) return; emptyRun++; if(emptyRun>5) finish(); });
    }
    function onScroll(){ if(busy||done) return; var r=sec.getBoundingClientRect(); if(r.bottom-window.innerHeight<900) load(); }
    window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
  }
  if(document.readyState==='complete') more(); else window.addEventListener('load',more);
})();

/* product page: rating tied to purchases — buyers count as 5 stars by default and can change it by tapping (1 tap = 5, 2 = 4 ... 5 = 1) */
(function(){
  function rate(){
    var page=document.querySelector('.gt-product-page'); if(!page||page.__gtrate) return; page.__gtrate=1;
    var addb=page.querySelector('.gt-add-cart'), pid=addb&&addb.getAttribute('data-id'), tokm=document.querySelector('meta[name="csrf-token"]');
    if(!pid||!tokm||!window.fetch) return;
    var boxes=[].slice.call(page.querySelectorAll('.gt-gstars,.gt-rating')); if(!boxes.length) return;
    var info=null, cur=0, timer=null, sending=false, toastEl=null, toastT=null;
    function toast(t){
      if(!toastEl){ toastEl=document.createElement('div'); toastEl.className='gt-toast'; document.body.appendChild(toastEl); }
      toastEl.textContent=t; toastEl.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(function(){ toastEl.classList.remove('on'); },2800);
    }
    function paint(stars,score,count,mine){
      boxes.forEach(function(b){
        var g=b.className.indexOf('gt-gstars')>-1;
        var st=[].filter.call(b.children,function(c){ return c.textContent.indexOf('★')>-1&&c.children.length===0; });
        st.forEach(function(sx,ix){ var onn=ix<stars; sx.className=g?(onn?'':'off'):(onn?'active':'inactive'); });
        var sc=b.querySelector('b,strong'); if(sc) sc.textContent=Number(score).toFixed(1);
        if(!g&&count!==null){ var last=b.children[b.children.length-1]; if(last&&last.tagName==='SPAN'&&last.textContent.indexOf('★')<0) last.textContent='('+count+' შეფასება)'; }
        if(mine) b.classList.add('gt-mine'); else b.classList.remove('gt-mine');
      });
    }
    function show(j){ info=j; paint(Math.round(j.avg||0),j.avg||0,j.count||0,!!j.can_rate); }
    function send(){
      if(sending||!cur) return; sending=true; var val=cur;
      fetch('/gt/rating/'+pid,{method:'POST',credentials:'same-origin',headers:{'X-CSRF-TOKEN':tokm.getAttribute('content'),'X-Requested-With':'XMLHttpRequest','Accept':'application/json','Content-Type':'application/x-www-form-urlencoded'},body:'rating='+val})
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(j){ sending=false; cur=0; show(j); toast('შენახულია: თქვენი შეფასება '+val+' ★'); })
      .catch(function(){ sending=false; cur=0; if(info) show(info); toast('შეფასება ვერ შეინახა, სცადეთ თავიდან'); });
    }
    function tap(e){
      e.preventDefault(); e.stopPropagation();
      if(!info){ return; }
      if(!info.auth){ toast('შეფასება შეუძლია მყიდველს — შედით ანგარიშზე'); return; }
      if(!info.can_rate){ toast('შეფასება შეგიძლიათ ამ პროდუქტის ყიდვის შემდეგ'); return; }
      if(sending) return;
      cur=(cur<=1)?5:cur-1; paint(cur,cur,null,true); toast(cur+' ★ — კიდევ დააჭირეთ შესაცვლელად');
      clearTimeout(timer); timer=setTimeout(send,1800);
    }
    boxes.forEach(function(b){ b.style.cursor='pointer'; b.setAttribute('role','button'); b.setAttribute('aria-label','პროდუქტის შეფასება'); b.addEventListener('click',tap); });
    fetch('/gt/rating/'+pid,{credentials:'same-origin',headers:{'X-Requested-With':'XMLHttpRequest','Accept':'application/json'}})
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(j){ show(j); if(j.can_rate&&j.my){ try{ var k='gt_rate_hint_'+pid; if(!sessionStorage.getItem(k)){ sessionStorage.setItem(k,'1'); toast('თქვენი შეფასება: '+j.my+' ★ — შესაცვლელად დააჭირეთ ვარსკვლავებს'); } }catch(e){} } })
      .catch(function(){});
  }
  if(document.readyState==='complete') rate(); else window.addEventListener('load',rate);
})();

/* listing cards: browse a product's photos without opening it — move the mouse across the photo, or swipe on a phone */
(function(){
  if(!window.fetch) return;
  var store={};
  function idOf(card){ var b=card.querySelector('[data-id]'); if(b) return b.getAttribute('data-id'); var a=card.querySelector('a[href*="/product/"]'); var m=a&&a.getAttribute('href').match(/\/product\/(\d+)/); return m?m[1]:null; }
  function load(card){
    if(card.__gtg) return card.__gtg;
    var id=idOf(card), box=card.querySelector('.product-image'), img=box&&box.querySelector('img');
    var g=card.__gtg={n:1,i:0,urls:[],img:img,box:box,first:img?img.getAttribute('src'):'',ready:false,bar:null};
    if(!id||!img) return g;
    var pr=store[id]||(store[id]=fetch('/gt/images/'+id,{headers:{'Accept':'application/json'}}).then(function(r){ return r.ok?r.json():{images:[]}; }).catch(function(){ return {images:[]}; }));
    pr.then(function(j){
      var u=(j&&j.images)||[]; if(u.length<2){ g.ready=true; return; }
      g.urls=[g.first].concat(u.slice(1)); g.n=g.urls.length; g.ready=true;
      var bar=document.createElement('div'); bar.className='gt-cdots';
      for(var k=0;k<g.n;k++){ var s=document.createElement('i'); if(k===0) s.className='on'; bar.appendChild(s); }
      box.appendChild(bar); g.bar=bar;
      var mk=function(dir){ var b=document.createElement('button'); b.type='button'; b.className='gt-carr '+(dir<0?'prev':'next'); b.setAttribute('aria-label',dir<0?'წინა ფოტო':'შემდეგი ფოტო'); b.__gtdir=dir; var ic=document.createElement('i'); ic.className='bi bi-chevron-'+(dir<0?'left':'right'); b.appendChild(ic); box.appendChild(b); };
      mk(-1); mk(1); box.classList.add('gt-cmulti');
      if(g.want!=null) show(g,g.want);
    });
    return g;
  }
  function show(g,i){
    if(!g.ready){ g.want=i; return; }
    if(g.n<2) return; i=((i%g.n)+g.n)%g.n; if(i===g.i) return; g.i=i;
    g.img.removeAttribute('srcset'); g.img.src=g.urls[i];
    if(g.bar) for(var k=0;k<g.bar.children.length;k++) g.bar.children[k].className=(k===i?'on':'');
  }
  function boxOf(t){ return t&&t.closest?t.closest('.product-card .product-image'):null; }
  var canHover=window.matchMedia&&window.matchMedia('(hover:hover)').matches;
  if(canHover){
    document.addEventListener('mouseover',function(e){ var b=boxOf(e.target); if(b) load(b.closest('.product-card')); },{passive:true});
    document.addEventListener('mousemove',function(e){
      var b=boxOf(e.target); if(!b) return; var g=b.closest('.product-card').__gtg; if(!g||g.n<2||g.lock) return;
      if(e.target.closest&&e.target.closest('.gt-carr')) return;
      var r=b.getBoundingClientRect(), x=Math.min(Math.max(e.clientX-r.left,0),r.width-1); show(g,Math.floor(x/r.width*g.n));
    },{passive:true});
    document.addEventListener('mouseout',function(e){
      var b=boxOf(e.target); if(!b) return; if(e.relatedTarget&&b.contains(e.relatedTarget)) return; var g=b.closest('.product-card').__gtg; if(g) g.lock=false; if(g&&g.ready) show(g,0); else if(g) g.want=0;
    },{passive:true});
  }
  var sx=0,sy=0,sb=null,swiped=0;
  document.addEventListener('touchstart',function(e){ var b=boxOf(e.target); sb=null; if(!b||e.touches.length!==1) return; sb=b; sx=e.touches[0].clientX; sy=e.touches[0].clientY; load(b.closest('.product-card')); },{passive:true});
  document.addEventListener('touchend',function(e){
    if(!sb) return; var b=sb; sb=null; var t=e.changedTouches[0], dx=t.clientX-sx, dy=t.clientY-sy;
    if(Math.abs(dx)<30||Math.abs(dx)<Math.abs(dy)*1.5) return;
    var g=b.closest('.product-card').__gtg; if(!g) return; swiped=Date.now();
    if(g.ready) show(g,g.i+(dx<0?1:-1)); else g.want=(dx<0?1:-1);
  },{passive:true});
  document.addEventListener('click',function(e){
    var ar=e.target.closest&&e.target.closest('.gt-carr');
    if(ar){ e.preventDefault(); e.stopPropagation(); var c=ar.closest('.product-card'), g=c&&c.__gtg; if(g&&g.ready){ g.lock=true; show(g,g.i+ar.__gtdir); } return; }
    if(Date.now()-swiped<500&&boxOf(e.target)){ e.preventDefault(); e.stopPropagation(); }
  },true);
  // find out which visible cards have several photos, so the arrows are there before the first touch
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(en){ for(var k=0;k<en.length;k++){ if(en[k].isIntersecting){ io.unobserve(en[k].target); load(en[k].target); } } },{rootMargin:'120px'});
    var scan=function(){ var cs=document.querySelectorAll('.product-card'); for(var k=0;k<cs.length;k++){ if(!cs[k].__gtio){ cs[k].__gtio=1; io.observe(cs[k]); } } };
    var st=null, kick=function(){ clearTimeout(st); st=setTimeout(scan,250); };
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',kick); else kick();
    try{ new MutationObserver(kick).observe(document.body||document.documentElement,{childList:true,subtree:true}); }catch(e){}
  }
})();

/* search results: load the next page while scrolling instead of pressing "show more" */
(function(){
  function auto(){
    var b=document.getElementById('catalogMore'); if(!b||b.__gtauto) return; b.__gtauto=1; var last=0;
    function near(){ if(b.hidden||b.disabled||b.offsetParent===null) return false; var r=b.getBoundingClientRect(); return r.top-window.innerHeight<700&&r.bottom>-200; }
    function tick(){ if(!near()) return; var n=Date.now(); if(n-last<700) return; last=n; b.click(); setTimeout(tick,900); }
    window.addEventListener('scroll',tick,{passive:true}); setInterval(tick,1200);
    document.documentElement.classList.add('gt-automore');
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',auto); else auto();
})();

/* home: "აქციები" block under the categories — up to 40 discounted products in a grid */
(function(){
  function run(){
    var sec=document.querySelector('section.flash-sale'), cats=document.querySelector('section.aqcat-section'), sl=document.querySelector('section.home-sliders');
    if(!sec||!cats||!sl||document.querySelector('.gt-product-page')||sec.__gtsale||!window.fetch) return; sec.__gtsale=1;
    var wrap=sec.querySelector('.swiper-wrapper'); if(!wrap) return;
    var MAX=60, ROWS=9, KEY='gt_sale60_v5'+(document.querySelector('.giftoy-account-sheet')?'a':'g');
    function el(t,c){ var e=document.createElement(t); if(c) e.className=c; return e; }
    function money(v){ var n=parseFloat(v); return isNaN(n)?String(v):n.toFixed(2); }
    function card(p){
      var url=p.gt_url||('/product/'+p.id+'/'+encodeURIComponent(p.slug||''));
      var slide=el('div','swiper-slide gt-more-item'), c=el('div','product-card');
      var w=el('button','wishlist add-to-wishlist'); w.setAttribute('data-id',p.id); w.appendChild(el('i','bi bi-heart')); c.appendChild(w);
      var im=el('div','product-image'), a=el('a'); a.href=url; var g=el('img','img-fluid'); g.loading='lazy'; g.alt=''; g.src=p.img||''; a.appendChild(g); im.appendChild(a); c.appendChild(im);
      var b=el('div','product-body'), a2=el('a'); a2.href=url; var h=el('h4'); h.textContent=p.title||''; a2.appendChild(h); b.appendChild(a2);
      var row=el('div','d-flex justify-content-between align-items-center'), pr=el('div','prices'), sp=el('span'); sp.textContent=money(p.sale)+'₾'; pr.appendChild(sp);
      if(parseFloat(p.sale)<parseFloat(p.price)){ var d=el('del'); d.textContent=money(p.price)+'₾'; pr.appendChild(d); } row.appendChild(pr);
      var cb=el('button','cart-btn add-to-cart-btn add-to-cart'); cb.setAttribute('data-id',p.id); cb.appendChild(el('i','bi bi-cart')); row.appendChild(cb);
      b.appendChild(row); c.appendChild(b); slide.appendChild(c); return slide;
    }
    function show(list,title){
      if(!list||!list.length) return;
      cats.parentNode.insertBefore(sec,cats.nextSibling);
      var t=sec.querySelector('.flash-title'); if(t) t.textContent=title||'აქციები';
      var all=sec.querySelector('.all-btn'); if(all) all.setAttribute('href','/products');
      wrap.textContent=''; for(var k=0;k<list.length;k++){ var cd=card(list[k]); cd.setAttribute('data-i',k); if(list[k].row) cd.setAttribute('data-row',list[k].row); wrap.appendChild(cd); }
      sec.classList.add('gt-sale-home');
      // always nine full rows, whatever the screen: as many cards as nine rows of the current columns hold
      var trim=function(){
        var it=wrap.children, i; if(!it.length) return;
        for(i=0;i<it.length;i++) it[i].style.display='';
        var top=it[0].offsetTop, cols=0; for(i=0;i<it.length;i++){ if(it[i].offsetTop!==top) break; cols++; }
        if(cols<1) cols=1; var keep=cols*ROWS;
        // a product given a row in the planner stands first in that row; the rest keep the biggest discount first
        var free=[], pins=[], order, taken={}, pos, r;
        for(i=0;i<it.length;i++){ r=parseInt(it[i].getAttribute('data-row')||'0',10); if(r>0) pins.push(it[i]); else free.push(it[i]); }
        if(pins.length){
          pins.sort(function(a,b){ return (a.getAttribute('data-row')-b.getAttribute('data-row'))||(a.getAttribute('data-i')-b.getAttribute('data-i')); });
          order=free.slice(0);
          for(i=0;i<pins.length;i++){ r=Math.min(ROWS,parseInt(pins[i].getAttribute('data-row'),10)); taken[r]=taken[r]||0; pos=Math.min(order.length,(r-1)*cols+Math.min(taken[r],cols-1)); taken[r]++; order.splice(pos,0,pins[i]); }
          for(i=0;i<order.length;i++){ if(wrap.children[i]!==order[i]) wrap.insertBefore(order[i],wrap.children[i]||null); }
          it=wrap.children;
        }
        for(i=0;i<it.length;i++) it[i].style.display=i<keep?'':'none';
      };
      setTimeout(trim,60); setTimeout(trim,600);
      if(!sec.__gttrim){ sec.__gttrim=1; var tt=null; window.addEventListener('resize',function(){ clearTimeout(tt); tt=setTimeout(trim,150); }); }
    }
    try{ var c=JSON.parse(sessionStorage.getItem(KEY)||'null'); if(c&&c.t&&Date.now()-c.t<120000&&c.list&&c.list.length){ show(c.list,c.title); return; } }catch(e){}
    var acc=[], plain=[], seen={}, pg=1;
    // a visitor who is not signed in gets no discounted prices from the server: show the newest products instead, so the home page keeps the same block
    function done(){ var sale=acc.length>0, list=sale?acc:plain, title=sale?'აქციები':'ახალი პროდუქტები'; show(list,title); try{ sessionStorage.setItem(KEY,JSON.stringify({t:Date.now(),list:list,title:title})); }catch(e){} }
    function next(){
      fetch('/products_ajax?page='+pg+'&category_id=&sub_category_id=&sub_categories=null&sort_by=&price_min=&price_max=&title=&hot_offer=',{headers:{'X-Requested-With':'XMLHttpRequest','Accept':'application/json'},credentials:'same-origin'})
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(j){
        var arr=(j&&j.data)||[];
        for(var x=0;x<arr.length&&acc.length<MAX;x++){ var p=arr[x]; if(!p||seen[p.id]) continue; seen[p.id]=1; var it={id:p.id,slug:p.slug,title:p.title,sale:p.sale_price,price:p.price,img:p.get_thumb_image}; if(plain.length<MAX) plain.push(it); if(parseFloat(p.sale_price)<parseFloat(p.price)) acc.push(it); }
        var more=acc.length>0?(acc.length<MAX):(plain.length<MAX);
        if(more&&j&&j.next_page_url&&arr.length&&pg<10){ pg++; next(); return; }
        done();
      })
      .catch(function(){ done(); });
    }
    // planner promotions in force now: the biggest discount first (GtPromoController::top); otherwise the list above
    fetch('/gt/promo/top',{headers:{'Accept':'application/json'},credentials:'same-origin'})
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(j){ var l=(j&&j.list)||[]; if(!l.length){ next(); return; } show(l,'აქციები'); try{ sessionStorage.setItem(KEY,JSON.stringify({t:Date.now(),list:l,title:'აქციები'})); }catch(e){} })
      .catch(function(){ next(); });
  }
  if(document.readyState==='complete') run(); else window.addEventListener('load',run);
})();

/* computer header: one row — app buttons moved next to the profile, info links row removed */
(function(){
  function one(){
    if(!window.matchMedia||!window.matchMedia('(min-width:1200px)').matches) return;
    var row=document.querySelector('.main-header .catalog-search-row'), b=document.querySelector('.info-bar .store-btn');
    if(!row||!b||row.querySelector('.gt-apps')) return;
    var box=b.parentElement, d=document.createElement('div'); d.className='gt-apps';
    var bs=box.querySelectorAll('.store-btn'); for(var i=0;i<bs.length;i++) d.appendChild(bs[i]);
    row.appendChild(d); document.documentElement.classList.add('gt-onebar');
    ph(); window.addEventListener('resize',ph);
  }
  function ph(){
    var i=document.getElementById('mobileSearchInput'); if(!i||!window.matchMedia('(min-width:1200px)').matches) return;
    var L=['მოძებნე პროდუქტი სახელით ან კოდით','მოძებნე სახელით ან კოდით','მოძებნე პროდუქტი','ძებნა'];
    try{
      var c=document.createElement('canvas').getContext('2d'),cs=getComputedStyle(i); c.font=cs.fontWeight+' 15px '+cs.fontFamily;
      var w=i.clientWidth-8; for(var k=0;k<L.length;k++){ if(c.measureText(L[k]).width<=w||k==L.length-1){ i.placeholder=L[k]; break; } }
    }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',one); else one();
})();

/* computer product page: layout per mockup — stock on top, name + code line, quantity row, add/buy on one row, wide "where to buy", reviews bar */
(function(){
  function ppd(){
    var page=document.querySelector('.gt-product-page'); if(!page||page.__gtdk) return;
    if(!window.matchMedia||!window.matchMedia('(min-width:992px)').matches) return;
    var info=page.querySelector('.gt-product-info'); if(!info) return; page.__gtdk=1;
    try{
      var h=info.querySelector('h1'), cs=page.querySelector('.gt-category span'), code=cs?(cs.textContent.match(/\d[\d\-]*/)||[''])[0]:'';
      if(h&&!info.querySelector('.gt-dsub')){
        var nm=h.textContent.replace(/\s+/g,' ').trim(), model='';
        if(code&&nm.length>code.length&&nm.slice(-code.length)===code) nm=nm.slice(0,-code.length).trim();
        var m=nm.match(/^([A-Za-z0-9][A-Za-z0-9\-\/\.]{2,})\s+(.+)$/);
        if(m&&/\d/.test(m[1])&&/[Ⴀ-ჿ]/.test(m[2])){ model=m[1]; nm=m[2]; }
        h.textContent=nm;
        var sub=[]; if(model) sub.push(model); if(code) sub.push('კოდი '+code);
        if(sub.length){ var s=document.createElement('div'); s.className='gt-dsub'; s.textContent=sub.join(' · '); h.parentNode.insertBefore(s,h.nextSibling); }
      }
    }catch(e){}
    try{
      var st=page.querySelector('.gt-stock');
      if(st){
        var stx=st.textContent.replace(/\s+/g,' ');
        if(/არ არის|არაა|ამოიწურ|ამოწურ|იწურება/.test(stx)||/out|danger|red|empty|no-stock/i.test(st.className)){ st.textContent='ამოიწურა'; st.classList.add('gt-out'); }
        info.insertBefore(st,info.firstChild);
      }
    }catch(e){}
    try{
      var cr=page.querySelector('.gt-cart-row'), bn=page.querySelector('.gt-buy-now');
      if(cr&&!cr.querySelector('.gt-qlbl')){
        var lb=document.createElement('div'); lb.className='gt-qlbl'; lb.textContent='რაოდენობა'; cr.insertBefore(lb,cr.firstChild);
        if(bn) cr.appendChild(bn);
      }
      // price, saving and quantity on one row
      var prc=page.querySelector('.gt-prices'), insd=page.querySelector('.gt-installment'), qd=page.querySelector('.gt-qty');
      if(prc&&!page.querySelector('.gt-prow')){ var pw=document.createElement('div'); pw.className='gt-prow'; prc.parentNode.insertBefore(pw,prc); pw.appendChild(prc); if(insd) pw.appendChild(insd); if(qd) pw.appendChild(qd); }
      // description (when the product has one): only beside the photo, under the buttons; it scrolls inside the photo's height
      var dsc=document.getElementById('productDescription');
      if(dsc&&!page.querySelector('.gt-ddesc')){
        var dtx=(dsc.innerText||dsc.textContent||'');
        if(dtx.replace(/\s+/g,'').length>=3){
          var dw=document.createElement('div'); dw.className='gt-ddesc';
          var dh=document.createElement('div'); dh.className='gt-ddesc-h'; dh.textContent='აღწერა'; dw.appendChild(dh);
          var sc=document.createElement('div'); sc.className='gt-ddesc-body'; sc.appendChild(dsc); dw.appendChild(sc);
          info.appendChild(dw);
          var fitDesc=function(){
            try{ var gg=page.querySelector('.gt-gallery'); if(!gg) return;
              var av=gg.getBoundingClientRect().bottom-sc.getBoundingClientRect().top; sc.style.maxHeight=Math.max(120,Math.floor(av))+'px';
              dw.classList.toggle('gt-ddesc-long',sc.scrollHeight>sc.clientHeight+2); }catch(er){}
          };
          fitDesc(); setTimeout(fitDesc,120); setTimeout(fitDesc,900); window.addEventListener('resize',fitDesc); window.addEventListener('load',fitDesc);
        }
      }
    }catch(e){}
    try{
      var pk=page.querySelector('.gt-pickup');
      if(pk&&!pk.querySelector('.gt-pk-t')){
        for(var z=pk.childNodes.length-1;z>=0;z--){ if(pk.childNodes[z].nodeType===3) pk.removeChild(pk.childNodes[z]); }
        var t1=document.createElement('span'); t1.className='gt-pk-t'; t1.textContent='სად ვიყიდო?'; pk.appendChild(t1);
        var t2=document.createElement('span'); t2.className='gt-pk-s'; t2.textContent='ფილიალები რუკაზე'; pk.appendChild(t2);
        var ch=document.createElement('i'); ch.className='bi bi-chevron-right gt-pk-c'; ch.setAttribute('aria-hidden','true'); pk.appendChild(ch);
      }
    }catch(e){}
    try{
      var rg=page.querySelector('.gt-rating'), host=page.querySelector('.container')||page;
      if(false&&rg&&!page.querySelector('.gt-revbar')){
        var bar=document.createElement('div'); bar.className='gt-revbar';
        var t=document.createElement('div'); t.className='gt-rv-h'; t.textContent='შეფასებები'; bar.appendChild(t);
        var cnt=document.createElement('span'); cnt.className='gt-rv-cnt'; bar.appendChild(cnt);
        var lbl=document.createElement('span'); lbl.className='gt-rv-lbl'; lbl.textContent='შეაფასე პროდუქტი'; bar.appendChild(lbl);
        var bx=document.createElement('div'); bx.className='gt-rating gt-rv-stars';
        for(var q=0;q<5;q++){ var sp=document.createElement('span'); sp.className='inactive'; sp.textContent='★'; bx.appendChild(sp); }
        var sc=document.createElement('strong'); sc.textContent='0.0'; bx.appendChild(sc);
        var ls=document.createElement('span'); ls.textContent='(0 შეფასება)'; bx.appendChild(ls);
        bar.appendChild(bx); host.appendChild(bar);
        var sync=function(){ cnt.textContent=ls.textContent.replace(/[()]/g,''); };
        sync(); new MutationObserver(sync).observe(ls,{childList:true,characterData:true,subtree:true});
      }
    }catch(e){}
    page.classList.add('gt-dk');
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ppd); else ppd();
})();

/* home branch map: always framed on Georgia (the only country with branches for now) */
(function(){
  var GEO=[[41.05,40.0],[43.6,46.75]];
  function setup(m){
    if(m.__gtgeo) return; m.__gtgeo=1;
    var orig=m.fitBounds;
    function geo(){ try{ return orig.call(m,L.latLngBounds(GEO),{animate:false,padding:[4,4]}); }catch(e){ return m; } }
    m.fitBounds=function(b,o){ if(o&&o.maxZoom===15) return geo(); return orig.apply(m,arguments); };
    setTimeout(function(){
      try{ m.setMinZoom(0); m.setMaxBounds(null); geo(); m.setMinZoom(m.getZoom()); m.setMaxBounds(L.latLngBounds(GEO).pad(.4)); }catch(e){}
    },60);
  }
  function patch(){
    if(!window.L||!L.Map) return false;
    if(L.Map.prototype.__gtgeoP) return true; L.Map.prototype.__gtgeoP=1;
    var inv=L.Map.prototype.invalidateSize;
    L.Map.prototype.invalidateSize=function(){
      var r=inv.apply(this,arguments);
      try{ var c=this.getContainer(); if(c&&c.id==='giftoyMap') setup(this); }catch(e){}
      return r;
    };
    return true;
  }
  if(!patch()){
    document.addEventListener('DOMContentLoaded',patch);
    window.addEventListener('load',function(){ if(patch()){ try{ window.dispatchEvent(new Event('resize')); }catch(e){} } });
  }
})();

/* profile: only the latest order is loaded by default — tell the user how to see the others */
(function(){
  function note(){
    if(!/^\/user\/dashboard\/?$/.test(location.pathname)) return;
    var w=document.querySelector('.orders-wrapper'); if(!w||document.querySelector('.gt-ordnote')) return;
    var q=location.search.replace(/^\?/,''), n=w.querySelectorAll('.order-card').length;
    var d=document.createElement('div'); d.className='gt-ordnote';
    if(!q){
      d.appendChild(document.createTextNode('ნაჩვენებია ბოლო შეკვეთა. სხვა შეკვეთის სანახავად გამოიყენეთ ძებნა ან ფილტრი. '));
      var a=document.createElement('a'); a.href='?status=all'; a.textContent='ბოლო 30 შეკვეთა →'; d.appendChild(a);
    } else if(n===0){
      var sp=null; try{ sp=new URLSearchParams(location.search); }catch(e){}
      var per=sp&&sp.get('period'); d.className='gt-ordnote gt-ordnone';
      d.appendChild(document.createTextNode(per?('ბოლო '+(per==='30'?'30 დღეში':per==='180'?'6 თვეში':per==='365'?'1 წელში':'ამ პერიოდში')+' შეკვეთა არ მოიძებნა. '):'ამ ფილტრით შეკვეთა არ მოიძებნა. '));
      if(sp){ if(per) sp.set('period',''); else { sp=new URLSearchParams(); sp.set('status','all'); } var a0=document.createElement('a'); a0.href='?'+sp.toString(); a0.textContent=per?'ყველა პერიოდის ნახვა →':'ყველა შეკვეთის ნახვა →'; d.appendChild(a0); }
    } else if(n>=30){
      d.textContent='ნაჩვენებია 30 შეკვეთა. უფრო ძველის სანახავად დააზუსტეთ ძებნა (შეკვეთის ნომერი ან პროდუქტის სახელი).';
    } else return;
    w.parentNode.insertBefore(d,w.nextSibling);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',note); else note();
})();

/* cart drawer per mockup: name + code line, unit price, quantity stepper, line total, green total box */
(function(){
  function money(n){ return (Math.round(n*100)/100).toFixed(2)+' ₾'; }
  function num(t){ var m=String(t||'').replace(',','.').match(/\d+(\.\d+)?/); return m?parseFloat(m[0]):NaN; }
  function el(tag,cls,txt){ var e=document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e; }
  function deco(){
    var dr=document.querySelector('.gt-cart-drawer'); if(!dr) return;
    var tt=dr.querySelector('.gt-cart-title'); if(tt&&!tt.querySelector('.gt-cbag')){ var ic=el('i','bi bi-bag gt-cbag'); ic.setAttribute('aria-hidden','true'); tt.insertBefore(ic,tt.firstChild); }
    var pt=dr.querySelector('.gt-cart-progress-text'); if(pt&&/გააქტიურებულია/.test(pt.textContent)) pt.textContent='უფასო მიწოდება';
    dr.classList.add('gt-c2');
    var hd=dr.querySelector('.gt-cart-header'), pg=dr.querySelector('.gt-cart-progress'), cl=hd&&hd.querySelector('.gt-cart-close');
    if(hd&&pg&&pg.parentNode!==hd) hd.insertBefore(pg,cl||null);
    var cbox=dr.querySelector('.cart-products');
    if(cbox&&!dr.querySelector('.gt-chead')){ var ch=el('div','gt-chead'); ch.appendChild(el('span',null,'ნივთი')); ch.appendChild(el('span',null,'რაოდენობა')); ch.appendChild(el('span',null,'ჯამი')); cbox.parentNode.insertBefore(ch,cbox); }
    var items=dr.querySelectorAll('.gt-cart-item');
    for(var k=0;k<items.length;k++){
      var it=items[k]; if(it.__gtc) continue; it.__gtc=1;
      try{
        var h=it.querySelector('h4'), sm=it.querySelector('small'), pr=it.querySelector('.gt-price'), rm=it.querySelector('.remove-cart'), bt=it.querySelector('.gt-cart-bottom');
        if(!h||!pr||!rm||!bt) continue;
        var code=sm?(sm.textContent.match(/\d[\d\-]*/)||[''])[0]:'';
        var name=h.textContent.replace(/\s+/g,' ').trim(), rest=name;
        if(code&&rest.length>code.length&&rest.slice(-code.length)===code) rest=rest.slice(0,-code.length).trim();
        var parts=rest.split(' '), cut=-1;
        for(var i=1;i<parts.length;i++){ if(/[A-Za-z0-9]/.test(parts[i])&&!/[Ⴀ-ჿ]/.test(parts[i])){ cut=i; break; } }
        var main=cut>0?parts.slice(0,cut).join(' '):rest, model=cut>0?parts.slice(cut).join(' '):'';
        h.textContent=main||name;
        if(sm){ var sub=[]; if(model) sub.push(model); if(code) sub.push(code); sm.textContent=sub.join(' · '); }
        var st=pr.querySelector('strong'), dl=pr.querySelector('del');
        var qty=parseInt(pr.textContent,10), unit=num(st&&st.textContent), old=num(dl&&dl.textContent);
        if(!(qty>0)||isNaN(unit)) continue;
        pr.textContent='';
        pr.appendChild(el('span','gt-cu','1 ცალი'));
        pr.appendChild(el('strong',null,money(unit)));
        if(!isNaN(old)&&old>unit) pr.appendChild(el('del',null,money(old)));
        var row=el('div','gt-crow'), q=el('div','gt-cqty');
        var mi=el('button','gt-cq-m','−'); mi.type='button'; mi.setAttribute('aria-label','შემცირება'); if(qty<=1) mi.disabled=true;
        var pl=el('button','gt-cq-p','+'); pl.type='button'; pl.setAttribute('aria-label','მომატება');
        q.appendChild(mi); q.appendChild(el('span','gt-cq-n',String(qty))); q.appendChild(pl);
        q.setAttribute('data-id',rm.getAttribute('data-id')); q.setAttribute('data-qty',String(qty));
        row.appendChild(q); row.appendChild(el('strong','gt-cline',money(unit*qty)));
        bt.appendChild(row);
        var csub=el('div','gt-csub'), cm=model||code;
        if(cm) csub.appendChild(el('span','gt-cs-m',cm));
        if(qty>1) csub.appendChild(el('span','gt-cs-p',money(unit)));
        h.parentNode.insertBefore(csub,h.nextSibling);
      }catch(e){}
    }
  }
  function say(t){ try{ if(typeof window.notify==='function'){ window.notify('error',t); return; } }catch(e){} }
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('.gt-cqty button'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    var q=b.parentNode; if(q.__busy) return;
    var id=q.getAttribute('data-id'), cur=parseInt(q.getAttribute('data-qty'),10)||1, nq=cur+(b.className.indexOf('gt-cq-p')>-1?1:-1);
    var tok=document.querySelector('meta[name="csrf-token"]');
    if(!id||nq<1||!tok||!window.fetch) return;
    q.__busy=1; q.classList.add('busy');
    fetch('/update_cart_item/'+encodeURIComponent(id),{method:'POST',credentials:'same-origin',headers:{'X-CSRF-TOKEN':tok.getAttribute('content'),'X-Requested-With':'XMLHttpRequest','Accept':'application/json','Content-Type':'application/x-www-form-urlencoded'},body:'quantity='+nq})
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(j){ if(j&&j.error) say(j.error); if(typeof window.getCartData==='function') window.getCartData(); else { q.__busy=0; q.classList.remove('busy'); } })
      .catch(function(){ q.__busy=0; q.classList.remove('busy'); say('რაოდენობა ვერ შეიცვალა, სცადეთ თავიდან'); });
  },true);
  function start(){
    deco();
    var box=document.querySelector('.gt-cart-drawer .cart-products');
    if(box){ try{ new MutationObserver(function(){ deco(); }).observe(box,{childList:true}); }catch(e){} }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();

/* photo arrows appear only while the photo is in use: mouse over it on a computer, a touch on a phone (same on cards and on the product page) */
(function(){
  var SEL='.product-card .product-image, .gt-product-page .gt-gallery';
  document.addEventListener('touchstart',function(e){
    var b=e.target.closest&&e.target.closest(SEL); if(!b) return;
    b.classList.add('gt-arr-on'); clearTimeout(b.__gtat); b.__gtat=setTimeout(function(){ b.classList.remove('gt-arr-on'); },3500);
  },{passive:true});
})();

/* home slider: no arrows over the banner text — a tap on the left or right side moves the slide, the middle opens the link */
(function(){
  document.addEventListener('click',function(e){
    var sw=e.target.closest&&e.target.closest('section.home-sliders .giftoy-home-slider'); if(!sw||!sw.swiper) return;
    if(e.target.closest('.swiper-pagination')) return;
    var r=sw.getBoundingClientRect(); if(!r.width) return; var x=(e.clientX-r.left)/r.width;
    if(x<.35){ e.preventDefault(); e.stopPropagation(); try{ sw.swiper.slidePrev(); }catch(er){} }
    else if(x>.65){ e.preventDefault(); e.stopPropagation(); try{ sw.swiper.slideNext(); }catch(er){} }
  },true);
})();

/* "where to buy" window per mockup: searchable branch list, selected branch with a small map, hours, phone and a map link */
(function(){
  function el(tag,cls,txt){ var e=document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e; }
  function ico(c){ var i=el('i','bi '+c); i.setAttribute('aria-hidden','true'); return i; }
  function tileMap(box,lat,lng,z){
    var W=box.clientWidth||320, H=box.clientHeight||180, n=Math.pow(2,z), r=lat*Math.PI/180;
    var px=(lng+180)/360*n*256, py=(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n*256;
    var l0=px-W/2, t0=py-H/2;
    for(var tx=Math.floor(l0/256); tx<=Math.floor((l0+W)/256); tx++){
      for(var ty=Math.floor(t0/256); ty<=Math.floor((t0+H)/256); ty++){
        var im=document.createElement('img'); im.alt=''; im.loading='lazy'; im.decoding='async'; im.draggable=false;
        im.src='https://tile.openstreetmap.org/'+z+'/'+tx+'/'+ty+'.png';
        im.style.cssText='position:absolute;width:256px;height:256px;max-width:none;left:'+Math.round(tx*256-l0)+'px;top:'+Math.round(ty*256-t0)+'px';
        box.appendChild(im);
      }
    }
    var p=el('span','gt-sm-mpin'); p.appendChild(ico('bi-geo-alt-fill')); box.appendChild(p);
    box.appendChild(el('span','gt-sm-attr','© OpenStreetMap'));
  }
  function init(){
    var modal=document.querySelector('.gt-stock-modal'); if(!modal||modal.__gtsm) return;
    var box=modal.querySelector('.gt-stock-box'), body=modal.querySelector('.gt-stock-body'), head=modal.querySelector('.gt-stock-header');
    if(!box||!body||!head) return;
    var cards=body.querySelectorAll('.gt-branch'); if(!cards.length) return; modal.__gtsm=1;
    var list=[];
    for(var k=0;k<cards.length;k++){
      var c=cards[k], h=c.querySelector('h5'); if(!h) continue;
      var title=h.textContent.replace(/[\uD800-\uDFFF☀-➿️]/g,'').replace(/\s+/g,' ').trim();
      var oc=c.getAttribute('onclick')||'', m=oc.match(/q=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
      var ci=title.indexOf(','), city=ci>0?title.slice(0,ci).trim():title, addr=ci>0?title.slice(ci+1).trim():'';
      if(ci<=0){ var sp=title.indexOf(' '), rs=sp>0?title.slice(sp+1).trim():''; if(rs&&/\d|ქ\.|გამზ|მოედ|ქუჩა/.test(rs)){ city=title.slice(0,sp); addr=rs; } }
      addr=addr.replace(/\bN\s*(?=\d)/g,'');
      var phone='', hours=[], ps=c.querySelectorAll('p');
      for(var q=0;q<ps.length;q++){ var tx=ps[q].textContent.replace(/\s+/g,' ').trim(); if(ps[q].querySelector('.bi-telephone')) phone=tx; else if(ps[q].querySelector('.bi-clock')) hours.push(tx); }
      var times=hours.map(function(x){ return (x.match(/\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/)||[''])[0].replace(/\s*-\s*/,'–'); });
      var hrs=(hours.length>1&&times[0]&&times.every(function(x){ return x===times[0]; }))?('ყოველდღე '+times[0]):hours.join(' · ');
      var av=c.querySelector('.gt-available'), avt=av?av.textContent.replace(/[●\s]+/g,' ').trim():'';
      var out=/არ არის|არაა|ამოიწურ/.test(avt);
      list.push({city:city,addr:addr,lat:m?parseFloat(m[1]):null,lng:m?parseFloat(m[2]):null,phone:phone,hrs:hrs,stock:out?'ამოიწურა':'მარაგშია',out:out,key:title});
    }
    if(!list.length) return;
    try{ var gc=JSON.parse(localStorage.getItem('gt_br_geo')||'null')||{}; gc.g=gc.g||{}; for(var gi=0;gi<list.length;gi++){ if(list[gi].lat!=null) gc.g[list[gi].key]={a:list[gi].lat,o:list[gi].lng,h:list[gi].hrs,p:list[gi].phone}; } localStorage.setItem('gt_br_geo',JSON.stringify(gc)); }catch(e){}
    for(var z=0;z<cards.length;z++){ cards[z].removeAttribute('onclick'); }
    var sm=head.querySelector('small'); if(sm) sm.textContent=sm.textContent.replace('საქართველოს მასშტაბით','საქართველოში');
    head.insertBefore(el('span','gt-sm-grab'),head.firstChild);
    var hp=el('span','gt-sm-hpin'); hp.appendChild(ico('bi-geo-alt')); head.insertBefore(hp,head.firstChild);
    var old=body.children; for(var o=0;o<old.length;o++) old[o].style.display='none';
    var wrap=el('div','gt-sm-wrap'), left=el('div','gt-sm-left'), right=el('div','gt-sm-right');
    var sr=el('label','gt-sm-search'); sr.appendChild(ico('bi-search')); var inp=document.createElement('input'); inp.type='search'; inp.placeholder='ქალაქი ან მისამართი'; inp.autocomplete='off'; sr.appendChild(inp); left.appendChild(sr);
    var lst=el('div','gt-sm-list'), empty=el('div','gt-sm-empty','ვერ მოიძებნა'); empty.style.display='none';
    var items=[], cur=-1;
    function chip(b){ var e=el('em','gt-sm-chip'+(b.out?' out':''),b.stock); return e; }
    function detail(b,full){
      var d=el('div','gt-sm-det');
      if(b.lat!=null&&b.lng!=null){ var mp=el('div','gt-sm-map'); d.appendChild(mp); d.__map=mp; }
      var inf=el('div','gt-sm-inf');
      if(full){ inf.appendChild(el('b','gt-sm-dname',b.city)); if(b.addr){ var a=el('div','gt-sm-line'); a.appendChild(ico('bi-geo-alt')); a.appendChild(el('span',null,b.addr)); inf.appendChild(a); } inf.appendChild(chip(b)); inf.appendChild(el('hr','gt-sm-hr')); }
      if(b.hrs){ var l1=el('div','gt-sm-line'); l1.appendChild(ico('bi-clock')); l1.appendChild(el('span',null,b.hrs)); inf.appendChild(l1); }
      if(b.phone){ var l2=el('a','gt-sm-line'); l2.href='tel:'+b.phone.replace(/[^\d+]/g,''); l2.appendChild(ico('bi-telephone')); l2.appendChild(el('span',null,b.phone)); inf.appendChild(l2); }
      if(b.lat!=null&&b.lng!=null){ var g=el('a','gt-sm-golink'); g.href='https://www.google.com/maps?q='+b.lat+','+b.lng; g.target='_blank'; g.rel='noopener'; g.appendChild(el('span',null,'გახსენი რუკა')); g.appendChild(ico('bi-arrow-up-right')); (full?inf:d).appendChild(g); }
      d.appendChild(inf); return d;
    }
    function select(i){
      if(i<0||i>=list.length) return;
      if(i===cur&&items[i]&&items[i].classList.contains('on')){ items[i].classList.toggle('gt-shut'); return; }
      cur=i; var b=list[i];
      for(var k=0;k<items.length;k++){ var on=(k===i); items[k].classList.toggle('on',on); items[k].classList.remove('gt-shut'); var ex=items[k].querySelector('.gt-sm-exp'); ex.textContent=''; if(on){ var d=detail(b,false); ex.appendChild(d); if(d.__map&&d.__map.clientWidth) tileMap(d.__map,b.lat,b.lng,15); } }
      right.textContent=''; var d2=detail(b,true); right.appendChild(d2); if(d2.__map&&d2.__map.clientWidth) tileMap(d2.__map,b.lat,b.lng,15);
      right.appendChild(mkChoose());
    }
    function choose(){
      if(cur<0) return; var b=list[cur];
      try{ localStorage.setItem('gt_branch',JSON.stringify({key:b.key,city:b.city})); }catch(e){}
      mark(b.city);
      var cl=modal.querySelector('.gt-stock-close'); if(cl) cl.click();
    }
    function mark(city){ var s=document.querySelector('.gt-pickup .gt-pk-s'); if(s&&city){ s.textContent=city; s.classList.add('in'); } }
    function mkChoose(){ var bt=el('button','gt-sm-choose','ფილიალის არჩევა'); bt.type='button'; bt.addEventListener('click',choose); return bt; }
    list.forEach(function(b,i){
      var it=el('div','gt-sm-item'), row=el('div','gt-sm-row');
      row.appendChild(el('span','gt-sm-radio'));
      var tx=el('div','gt-sm-txt'); tx.appendChild(el('b',null,b.addr||b.city)); var sub=el('div','gt-sm-sub'); sub.appendChild(chip(b)); if(b.lat!=null&&b.lng!=null){ var rg=el('a','gt-sm-rowgo'); rg.href='https://www.google.com/maps?q='+b.lat+','+b.lng; rg.target='_blank'; rg.rel='noopener'; rg.appendChild(el('span',null,'გახსენი რუკა')); rg.appendChild(ico('bi-arrow-up-right')); rg.addEventListener('click',function(e){ e.stopPropagation(); }); sub.appendChild(rg); } tx.appendChild(sub); row.appendChild(tx);
      row.appendChild(el('em','gt-sm-dist'));
      row.addEventListener('click',function(){ select(i); });
      it.appendChild(row); it.appendChild(el('div','gt-sm-exp')); items.push(it);
    });
    // მანძილი მომხმარებლიდან: უახლოესი ფილიალი სიის თავში
    var locBtn=el('button','gt-sm-loc'); locBtn.type='button'; locBtn.appendChild(ico('bi-crosshair')); locBtn.appendChild(el('span',null,'მანძილის მიხედვით'));
    var located=false;
    function km(a1,o1,a2,o2){ var R=6371,r=Math.PI/180,x=Math.sin((a2-a1)*r/2),y=Math.sin((o2-o1)*r/2),h=x*x+Math.cos(a1*r)*Math.cos(a2*r)*y*y; return 2*R*Math.asin(Math.sqrt(h)); }
    function fmt(d){ if(d<1){ return (Math.max(10,Math.round(d*100)*10))+' მ'; } return (d<10?d.toFixed(1):String(Math.round(d)))+' კმ'; }
    // ქალაქების მიხედვით დაჯგუფება; მდებარეობის შემდეგ — უახლოესი ქალაქი და ფილიალი ზემოთ. აბრუნებს პირველი ფილიალის ნომერს
    function arrange(){
      var order=[],groups={};
      for(var k=0;k<list.length;k++){ var c=list[k].city; if(!groups[c]){ groups[c]=[]; order.push(c); } groups[c].push(k); }
      var far=function(x,y){ if(x==null&&y==null) return 0; if(x==null) return 1; if(y==null) return -1; return x-y; };
      var gmin=function(c){ var m=null; for(var q=0;q<groups[c].length;q++){ var d=list[groups[c][q]].dist; if(d!=null&&(m==null||d<m)) m=d; } return m; };
      if(located){ order.sort(function(a,b){ return far(gmin(a),gmin(b)); }); for(var g=0;g<order.length;g++) groups[order[g]].sort(function(x,y){ return far(list[x].dist,list[y].dist); }); }
      lst.textContent='';
      for(var o=0;o<order.length;o++){ var h=el('div','gt-sm-city'); h.appendChild(el('b',null,order[o])); if(o===0) h.appendChild(locBtn); lst.appendChild(h); var ks=groups[order[o]]; for(var z=0;z<ks.length;z++) lst.appendChild(items[ks[z]]); }
      return order.length?groups[order[0]][0]:-1;
    }
    function locMsg(t,bad){ locBtn.lastChild.textContent=t; locBtn.classList.toggle('bad',!!bad); }
    function applyLoc(la,lo){
      located=true;
      for(var k=0;k<list.length;k++){ var b=list[k]; b.dist=(b.lat!=null&&b.lng!=null)?km(la,lo,b.lat,b.lng):null; var de=items[k].querySelector('.gt-sm-dist'); de.textContent=''; if(b.dist!=null) de.appendChild(el('span',null,fmt(b.dist))); }
      var n0=arrange(); if(n0>-1&&list[n0].dist!=null) items[n0].querySelector('.gt-sm-dist').appendChild(el('small',null,'უახლოესი'));
      locBtn.classList.add('done'); locMsg('მანძილის მიხედვით');
      lst.scrollTop=0;
    }
    function locate(ask){
      if(!navigator.geolocation){ if(ask) locMsg('ეს ბრაუზერი მდებარეობას ვერ იგებს',true); return; }
      if(ask) locMsg('ვადგენ მდებარეობას…');
      navigator.geolocation.getCurrentPosition(function(p){ applyLoc(p.coords.latitude,p.coords.longitude); },
        function(e){ if(ask) locMsg(e&&e.code===1?'მდებარეობაზე წვდომა გამორთულია — ჩართე ბრაუზერში':'მდებარეობა ვერ დადგინდა, სცადე ხელახლა',true); },
        {enableHighAccuracy:false,timeout:10000,maximumAge:300000});
    }
    locBtn.addEventListener('click',function(){ locate(true); });
    // თუ მომხმარებელს წვდომა უკვე დაშვებული აქვს, მანძილს თვითონ ვაჩვენებთ, კითხვის გარეშე
    function autoLoc(){ if(located||!navigator.permissions||!navigator.permissions.query) return; try{ navigator.permissions.query({name:'geolocation'}).then(function(s){ if(s&&s.state==='granted') locate(false); }).catch(function(){}); }catch(e){} }
    arrange();
    left.appendChild(lst); left.appendChild(empty);
    inp.addEventListener('input',function(){
      var v=inp.value.trim().toLowerCase(), n=0;
      for(var k=0;k<items.length;k++){ var ok=!v||(list[k].city+' '+list[k].addr).toLowerCase().indexOf(v)>-1; items[k].style.display=ok?'':'none'; if(ok) n++; }
      empty.style.display=n?'none':'';
    });
    wrap.appendChild(left); wrap.appendChild(right); body.appendChild(wrap);
    var foot=el('div','gt-sm-foot'); foot.appendChild(mkChoose()); box.appendChild(foot);
    box.classList.add('gt-sm'); box.classList.add('gt-sm2');
    function first(){
      var want=-1; try{ var sv=JSON.parse(localStorage.getItem('gt_branch')||'null'); if(sv) for(var k=0;k<list.length;k++) if(list[k].key===sv.key) want=k; }catch(e){}
      if(want<0) for(var j=0;j<list.length;j++){ if(list[j].lat!=null){ want=j; break; } }
      cur=-1; select(want<0?0:want);
    }
    var pk=document.querySelector('.gt-pickup'); if(pk) pk.addEventListener('click',function(){ setTimeout(first,60); setTimeout(autoLoc,120); });
    if(modal.classList.contains('active')){ first(); autoLoc(); }
    try{ var sv0=JSON.parse(localStorage.getItem('gt_branch')||'null'); if(sv0) for(var w=0;w<list.length;w++) if(list[w].key===sv0.key){ setTimeout(function(){ mark(sv0.city); },400); } }catch(e){}
  }
  /* checkout: ფილიალის არჩევა იმავე ფანჯრით, რაც პროდუქტის გვერდზეა (ჩამოსაშლელი სიის ნაცვლად) */
  function norm(s){ return String(s||'').replace(/[\uD800-\uDFFF☀-➿️]/g,'').replace(/\s+/g,' ').trim(); }
  function split(title){
    var ci=title.indexOf(','), city=ci>0?title.slice(0,ci).trim():title, addr=ci>0?title.slice(ci+1).trim():'';
    if(ci<=0){ var sp=title.indexOf(' '), rs=sp>0?title.slice(sp+1).trim():''; if(rs&&/\d|ქ\.|გამზ|მოედ|ქუჩა/.test(rs)){ city=title.slice(0,sp); addr=rs; } }
    return {city:city,addr:addr.replace(/\bN\s*(?=\d)/g,'')};
  }
  function geo(cb){
    var c=null; try{ c=JSON.parse(localStorage.getItem('gt_br_geo')||'null'); }catch(e){}
    var g=(c&&c.g)||{};
    if(c&&c.f&&Date.now()-c.f<864e5){ cb(g); return; }
    if(!window.fetch||!window.DOMParser){ cb(g); return; }
    fetch('/branches',{credentials:'same-origin'}).then(function(r){ return r.ok?r.text():''; }).then(function(h){
      var n=h?new DOMParser().parseFromString(h,'text/html').querySelectorAll('.aq-store-item[data-lat]'):[];
      for(var i=0;i<n.length;i++){ var k=norm(n[i].getAttribute('data-address')||n[i].getAttribute('data-title')), la=parseFloat(n[i].getAttribute('data-lat')), lo=parseFloat(n[i].getAttribute('data-lng')); if(k&&isFinite(la)&&isFinite(lo)&&!g[k]) g[k]={a:la,o:lo,h:'',p:''}; }
      if(n.length){ try{ localStorage.setItem('gt_br_geo',JSON.stringify({f:Date.now(),g:g})); }catch(e){} }
      cb(g);
    }).catch(function(){ cb(g); });
  }
  window.__gtCkPick=function(stk,L){
    if(!stk||stk.__gtpk||!L||!L.length) return; stk.__gtpk=1;
    var G=null, waiting=false, modal=null, lst, items=[], cur=-1, located=false, locBtn, chooseBt;
    var list=L.map(function(s){ var t=norm(s.address)||norm(String(s.title).replace(/^N\d+\s+/,'')), sp=split(t); return {id:String(s.id),key:t,city:sp.city,addr:sp.addr,ok:s.ok!==false,missing:s.missing||0,lat:null,lng:null,hrs:'',phone:'',dist:null}; });
    var okN=0; for(var q=0;q<list.length;q++) if(list[q].ok) okN++;
    var bt=el('button','gt-ck-brbtn'); bt.type='button'; bt.appendChild(ico('bi-geo-alt')); var bl=el('span',null,''); bt.appendChild(bl); bt.appendChild(ico('bi-chevron-down'));
    var host=stk.parentNode; host.classList.add('gt-ck-brw'); host.insertBefore(bt,stk); stk.classList.add('gt-ck-selhid'); stk.tabIndex=-1;
    function label(){ var b=null; for(var k=0;k<list.length;k++) if(list[k].id===String(stk.value)) b=list[k]; bl.textContent=b?(b.city+(b.addr?', '+b.addr:'')):'აირჩიეთ ფილიალი'; bt.classList.toggle('in',!!b); }
    label(); stk.addEventListener('change',label);
    function chip(b){ return el('em','gt-sm-chip'+(b.ok?'':' out'),b.ok?'მარაგშია':(b.missing?((b.missing>1?b.missing+' ნივთი':'1 ნივთი')+' არ არის'):'ამ შეკვეთისთვის მიუწვდომელია')); }
    function gmap(b){ return 'https://www.google.com/maps?q='+b.lat+','+b.lng; }
    function detail(b){
      var d=el('div','gt-sm-det');
      if(b.lat!=null){ var mp=el('div','gt-sm-map'); d.appendChild(mp); d.__map=mp; var g=el('a','gt-sm-golink'); g.href=gmap(b); g.target='_blank'; g.rel='noopener'; g.appendChild(el('span',null,'გახსენი რუკა')); g.appendChild(ico('bi-arrow-up-right')); d.appendChild(g); }
      var inf=el('div','gt-sm-inf');
      if(b.hrs){ var l1=el('div','gt-sm-line'); l1.appendChild(ico('bi-clock')); l1.appendChild(el('span',null,b.hrs)); inf.appendChild(l1); }
      if(b.phone){ var l2=el('a','gt-sm-line'); l2.href='tel:'+b.phone.replace(/[^\d+]/g,''); l2.appendChild(ico('bi-telephone')); l2.appendChild(el('span',null,b.phone)); inf.appendChild(l2); }
      d.appendChild(inf); return d;
    }
    function select(i){
      if(i<0||i>=list.length||!list[i].ok) return;
      if(i===cur&&items[i].classList.contains('on')){ items[i].classList.toggle('gt-shut'); return; }
      cur=i; var b=list[i];
      for(var k=0;k<items.length;k++){ var on=(k===i); items[k].classList.toggle('on',on); items[k].classList.remove('gt-shut'); var ex=items[k].querySelector('.gt-sm-exp'); ex.textContent=''; if(on){ var d=detail(b); ex.appendChild(d); if(d.__map&&d.__map.clientWidth) tileMap(d.__map,b.lat,b.lng,15); } }
      chooseBt.disabled=false;
    }
    function close(){ if(modal){ modal.classList.remove('active'); document.documentElement.classList.remove('gt-ckm-open'); } }
    function choose(){
      if(cur<0) return; var b=list[cur]; stk.value=b.id;
      try{ stk.dispatchEvent(new Event('change',{bubbles:true})); }catch(e){ label(); }
      try{ localStorage.setItem('gt_branch',JSON.stringify({key:b.key,city:b.city})); }catch(e){}
      close();
    }
    function km(a1,o1,a2,o2){ var R=6371,r=Math.PI/180,x=Math.sin((a2-a1)*r/2),y=Math.sin((o2-o1)*r/2),h=x*x+Math.cos(a1*r)*Math.cos(a2*r)*y*y; return 2*R*Math.asin(Math.sqrt(h)); }
    function fmt(d){ if(d<1){ return (Math.max(10,Math.round(d*100)*10))+' მ'; } return (d<10?d.toFixed(1):String(Math.round(d)))+' კმ'; }
    // ჯერ ის ქალაქები და ფილიალები, სადაც ყველა ნივთია; მდებარეობის შემდეგ — უახლოესი ზემოთ
    function arrange(){
      var order=[],groups={};
      for(var k=0;k<list.length;k++){ var c=list[k].city; if(!groups[c]){ groups[c]=[]; order.push(c); } groups[c].push(k); }
      var far=function(x,y){ if(x==null&&y==null) return 0; if(x==null) return 1; if(y==null) return -1; return x-y; };
      var gok=function(c){ for(var q=0;q<groups[c].length;q++) if(list[groups[c][q]].ok) return 0; return 1; };
      var gmin=function(c){ var m=null; for(var q=0;q<groups[c].length;q++){ var b=list[groups[c][q]]; if(b.ok===!gok(c)&&b.dist!=null&&(m==null||b.dist<m)) m=b.dist; } return m; };
      var pos={}; for(var p=0;p<order.length;p++) pos[order[p]]=p;
      order.sort(function(a,b){ return (gok(a)-gok(b))||(located?far(gmin(a),gmin(b)):0)||(pos[a]-pos[b]); });
      for(var g=0;g<order.length;g++) groups[order[g]].sort(function(x,y){ return ((list[x].ok?0:1)-(list[y].ok?0:1))||(located?far(list[x].dist,list[y].dist):0)||(x-y); });
      lst.textContent='';
      for(var o=0;o<order.length;o++){ var h=el('div','gt-sm-city'); h.appendChild(el('b',null,order[o])); if(o===0) h.appendChild(locBtn); lst.appendChild(h); var ks=groups[order[o]]; for(var z=0;z<ks.length;z++) lst.appendChild(items[ks[z]]); }
      var f=order.length?groups[order[0]][0]:-1; return (f>-1&&list[f].ok)?f:-1;
    }
    function locMsg(t,bad){ locBtn.lastChild.textContent=t; locBtn.classList.toggle('bad',!!bad); }
    function applyLoc(la,lo){
      located=true;
      for(var k=0;k<list.length;k++){ var b=list[k]; b.dist=(b.lat!=null)?km(la,lo,b.lat,b.lng):null; var de=items[k].querySelector('.gt-sm-dist'); de.textContent=''; if(b.dist!=null) de.appendChild(el('span',null,fmt(b.dist))); }
      var n0=arrange(); if(n0>-1&&list[n0].dist!=null) items[n0].querySelector('.gt-sm-dist').appendChild(el('small',null,'უახლოესი'));
      locBtn.classList.add('done'); locMsg('მანძილის მიხედვით');
      var bd=modal.querySelector('.gt-stock-body'); if(bd) bd.scrollTop=0;
    }
    function locate(ask){
      if(!navigator.geolocation){ if(ask) locMsg('ეს ბრაუზერი მდებარეობას ვერ იგებს',true); return; }
      if(ask) locMsg('ვადგენ მდებარეობას…');
      navigator.geolocation.getCurrentPosition(function(p){ applyLoc(p.coords.latitude,p.coords.longitude); },
        function(e){ if(ask) locMsg(e&&e.code===1?'მდებარეობაზე წვდომა გამორთულია — ჩართე ბრაუზერში':'მდებარეობა ვერ დადგინდა, სცადე ხელახლა',true); },
        {enableHighAccuracy:false,timeout:10000,maximumAge:300000});
    }
    function autoLoc(){ if(located||!navigator.permissions||!navigator.permissions.query) return; try{ navigator.permissions.query({name:'geolocation'}).then(function(s){ if(s&&s.state==='granted') locate(false); }).catch(function(){}); }catch(e){} }
    function build(){
      for(var k=0;k<list.length;k++){ var gk=G[list[k].key]; if(gk){ list[k].lat=gk.a; list[k].lng=gk.o; list[k].hrs=gk.h||''; list[k].phone=gk.p||''; } }
      modal=el('div','gt-stock-modal gt-ckm'); var ov=el('div','gt-stock-overlay'), box=el('div','gt-stock-box gt-sm gt-sm2'), head=el('div','gt-stock-header'), hd=el('div'), body=el('div','gt-stock-body');
      head.appendChild(el('span','gt-sm-grab')); hd.appendChild(el('h3',null,'აირჩიე ფილიალი'));
      hd.appendChild(el('small',null,okN===list.length?(list.length+' მაღაზია საქართველოში'):(okN?(okN+' ფილიალში ყველა ნივთი მარაგშია'):'არცერთ ფილიალში არ არის კალათის ყველა ნივთი ერთად'))); head.appendChild(hd);
      var cl=el('button','gt-stock-close'); cl.type='button'; cl.setAttribute('aria-label','დახურვა'); cl.appendChild(ico('bi-x-lg')); head.appendChild(cl);
      var wrap=el('div','gt-sm-wrap'), left=el('div','gt-sm-left'); lst=el('div','gt-sm-list');
      locBtn=el('button','gt-sm-loc'); locBtn.type='button'; locBtn.appendChild(ico('bi-crosshair')); locBtn.appendChild(el('span',null,'მანძილის მიხედვით')); locBtn.addEventListener('click',function(){ locate(true); });
      list.forEach(function(b,i){
        var it=el('div','gt-sm-item'+(b.ok?'':' off')), row=el('div','gt-sm-row');
        row.appendChild(el('span','gt-sm-radio'));
        var tx=el('div','gt-sm-txt'); tx.appendChild(el('b',null,b.addr||b.city)); var sub=el('div','gt-sm-sub'); sub.appendChild(chip(b));
        if(b.lat!=null){ var rg=el('a','gt-sm-rowgo'); rg.href=gmap(b); rg.target='_blank'; rg.rel='noopener'; rg.appendChild(el('span',null,'გახსენი რუკა')); rg.appendChild(ico('bi-arrow-up-right')); rg.addEventListener('click',function(e){ e.stopPropagation(); }); sub.appendChild(rg); }
        tx.appendChild(sub); row.appendChild(tx); row.appendChild(el('em','gt-sm-dist'));
        row.addEventListener('click',function(){ select(i); });
        it.appendChild(row); it.appendChild(el('div','gt-sm-exp')); items.push(it);
      });
      left.appendChild(lst); wrap.appendChild(left); body.appendChild(wrap);
      chooseBt=el('button','gt-sm-choose','ფილიალის არჩევა'); chooseBt.type='button'; chooseBt.disabled=true; chooseBt.addEventListener('click',choose);
      var foot=el('div','gt-sm-foot'); foot.appendChild(chooseBt);
      box.appendChild(head); box.appendChild(body); box.appendChild(foot); modal.appendChild(ov); modal.appendChild(box); document.body.appendChild(modal);
      ov.addEventListener('click',close); cl.addEventListener('click',close);
      document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&modal.classList.contains('active')) close(); });
    }
    function show(){
      if(!modal) build();
      var f=arrange(), want=-1;
      for(var k=0;k<list.length;k++) if(list[k].id===String(stk.value)&&list[k].ok) want=k;
      if(want<0){ try{ var sv=JSON.parse(localStorage.getItem('gt_branch')||'null'); if(sv) for(var j=0;j<list.length;j++) if(list[j].key===sv.key&&list[j].ok) want=j; }catch(e){} }
      if(want<0) want=f;
      document.documentElement.classList.add('gt-ckm-open'); modal.classList.add('active');
      cur=-1; for(var z=0;z<items.length;z++){ items[z].classList.remove('on'); items[z].querySelector('.gt-sm-exp').textContent=''; } chooseBt.disabled=true;
      setTimeout(function(){ if(want>-1){ select(want); try{ items[want].scrollIntoView({block:'nearest'}); }catch(e){} } autoLoc(); },60);
    }
    function open(){ if(G){ show(); return; } waiting=true; bt.classList.add('busy'); }
    bt.addEventListener('click',open);
    geo(function(g){ G=g||{}; bt.classList.remove('busy'); if(waiting){ waiting=false; show(); } });
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();

/* header phone button: show the number with the country code */
(function(){
  function ph(){
    var b=document.querySelectorAll('.phone-btn');
    for(var i=0;i<b.length;i++){ var n=b[i].childNodes; for(var k=0;k<n.length;k++){ if(n[k].nodeType===3&&/706\s*706\s*706/.test(n[k].nodeValue)&&n[k].nodeValue.indexOf('+995')<0) n[k].nodeValue=' +995 706 706 706 '; } }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ph); else ph();
})();

/* footer per mockup: newsletter band with an envelope, branches link, accordion on phones */
(function(){
  function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
  function ft(){
    var nw=document.querySelector('section.aq-newsletter'), f=document.querySelector('footer.aq-footer');
    if(nw&&!nw.__gtf){ nw.__gtf=1;
      try{
        var t=nw.querySelector('.aq-newsletter-title'); if(t) t.textContent='გამოიწერე სიახლეები';
        var p=nw.querySelector('.aq-newsletter-text'); if(p) p.textContent='მიიღე ახალი კოლექციები და შეთავაზებები ელფოსტით.';
        var inp=nw.querySelector('.aq-newsletter-input'); if(inp) inp.setAttribute('placeholder','შენი ელფოსტა');
        var wr=nw.querySelector('.aq-newsletter-wrapper');
        if(wr&&!wr.querySelector('.gt-env')){
          var d=el('div','gt-env'); d.setAttribute('aria-hidden','true');
          d.innerHTML='<svg viewBox="0 0 200 180" xmlns="http://www.w3.org/2000/svg"><path d="M22 78 L100 14 L178 78 Z" fill="#f47c1d"/><rect x="40" y="34" width="120" height="96" rx="6" fill="#f6ead2" transform="rotate(-4 100 82)"/><path d="M22 78 H178 V160 a8 8 0 0 1 -8 8 H30 a8 8 0 0 1 -8 -8 Z" fill="#5b2469"/><path d="M22 78 L100 132 L178 78 V160 a8 8 0 0 1 -8 8 H30 a8 8 0 0 1 -8 -8 Z" fill="#6b2c7c"/><path d="M24 164 L84 120 M176 164 L116 120" stroke="#4a1b58" stroke-width="3" fill="none"/></svg>';
          wr.insertBefore(d,wr.firstChild);
        }
        nw.classList.add('gt-nw');
      }catch(e){}
    }
    if(f&&!f.__gtf){ f.__gtf=1;
      try{
        var ph=f.querySelector('.aq-footer-phone'), about=f.querySelector('.aq-footer-about');
        if(ph&&!f.querySelector('.gt-fbr')){
          var m=(about?about.textContent:'').match(/(\d+)\s*ფილიალი/), n=m?m[1]:'';
          var a=el('a','gt-fbr'); a.href='/branches'; var i=el('i','bi bi-geo-alt'); i.setAttribute('aria-hidden','true'); a.appendChild(i); a.appendChild(el('span',null,(n?n+' ':'')+'ფილიალი საქართველოში'));
          ph.parentNode.insertBefore(a,ph.nextSibling);
        }
        var hs=f.querySelectorAll('.aq-footer-heading');
        for(var k=0;k<hs.length;k++){ (function(h){
          var col=h.parentNode; col.classList.add('gt-fcol');
          h.addEventListener('click',function(){ if(window.matchMedia&&window.matchMedia('(max-width:767.98px)').matches) col.classList.toggle('gt-open'); });
        })(hs[k]); }
        var fm=f.querySelector('.aq-footer-more'), fcc=fm&&fm.closest('[class*="col"]'); if(fcc) fcc.classList.add('gt-f-cat');
        var frow=f.querySelector('.container>.row'), fph=f.querySelector('.aq-footer-phone'), fbr=f.querySelector('.gt-fbr');
        if(frow&&fph&&!f.querySelector('.gt-f-ct')){ var tile=el('div','gt-fct'); tile.appendChild(fph); if(fbr) tile.appendChild(fbr); var cc=el('div','gt-f-ct'); cc.appendChild(el('h4','aq-footer-heading','დაგვიკავშირდი')); cc.appendChild(tile); frow.appendChild(cc); }
        var bt=f.querySelector('.aq-footer-bottom>div:first-child'); if(bt) bt.textContent=bt.textContent.replace(/\s*—[\s\S]*$/,'').trim();
        f.classList.add('gt-ft');
      }catch(e){}
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ft); else ft();
})();

/* slide images: add a version to the address so a replaced picture shows at once */
(function(){
  var v=String((window.__gtFix||{}).bv||0);
  function bv(){
    if(!v||v==='0') return;
    var im=document.querySelectorAll('img[src*="/gt-banners/"]');
    for(var i=0;i<im.length;i++){ var e=im[i]; if(e.__gtbv) continue; e.__gtbv=1;
      var ss=e.getAttribute('srcset'); if(ss&&ss.indexOf('?v=')<0) e.setAttribute('srcset',ss.replace(/(\.jpg)(\s)/g,'$1?v='+v+'$2'));
      var s=e.getAttribute('src'); if(s&&s.indexOf('?v=')<0) e.setAttribute('src',s+'?v='+v);
    }
  }
  bv(); document.addEventListener('DOMContentLoaded',bv); setTimeout(bv,1200);
})();

/* newsletter: after subscribing the whole band turns green and thanks the visitor.
   Signed-in customer: the email goes to the profile (only if the profile has none); with an email on file the band is green from the start. */
(function(){
  var A=!!(window.__gtFix||{}).a, E=!!(window.__gtFix||{}).e;
  function ok(nw){
    if(nw.classList.contains('gt-nw-ok')) return;
    nw.classList.add('gt-nw-ok');
    var t=nw.querySelector('.aq-newsletter-title'); if(t) t.textContent='გამოწერილია!';
    var p=nw.querySelector('.aq-newsletter-text'); if(p) p.textContent='მადლობა! ახალ კოლექციებსა და შეთავაზებებს პირველი შენ გაიგებ.';
    var fm=nw.querySelector('.aq-newsletter-form');
    if(fm&&!fm.querySelector('.gt-nw-done')){
      var d=document.createElement('div'); d.className='gt-nw-done'; d.setAttribute('role','status');
      var i=document.createElement('i'); i.className='bi bi-check-lg'; i.setAttribute('aria-hidden','true');
      var s=document.createElement('span'); s.textContent='შენ იღებ ჩვენს სიახლეებს';
      d.appendChild(i); d.appendChild(s); fm.appendChild(d);
    }
  }
  function err(nw,msg){
    var fm=nw.querySelector('.aq-newsletter-form'); if(!fm) return;
    var e=fm.querySelector('.gt-nw-err'); if(!e){ e=document.createElement('div'); e.className='gt-nw-err'; e.setAttribute('role','alert'); fm.appendChild(e); }
    e.textContent=msg||''; e.style.display=msg?'':'none';
  }
  function nws(){
    var nw=document.querySelector('section.aq-newsletter'); if(!nw||nw.__gtn) return; nw.__gtn=1;
    var f=nw.querySelector('form'); if(!f) return;
    var busy=false;
    f.addEventListener('submit',function(e){
      e.preventDefault();
      if(busy) return;
      var inp=f.querySelector('input[type="email"]'), v=inp?String(inp.value||'').trim():'';
      if(!/^[^\s\x40]+\x40[^\s\x40]+\.[^\s\x40]{2,}$/.test(v)){ if(inp){ inp.focus(); if(inp.reportValidity) inp.reportValidity(); } return; }
      err(nw,'');
      if(!A){ try{ localStorage.setItem('gt_nw_ok','1'); }catch(x){} ok(nw); return; }
      var tok=document.querySelector('meta[name="csrf-token"]'), btn=f.querySelector('button');
      busy=true; if(btn) btn.disabled=true;
      fetch('/gt/subscribe',{method:'POST',credentials:'same-origin',headers:{'X-CSRF-TOKEN':tok?tok.getAttribute('content'):'','X-Requested-With':'XMLHttpRequest','Accept':'application/json','Content-Type':'application/x-www-form-urlencoded'},body:'email='+encodeURIComponent(v)})
        .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return {s:r.status,j:j||{}}; }); })
        .then(function(o){
          busy=false; if(btn) btn.disabled=false;
          if(o.s===200&&o.j.saved){ ok(nw); }
          else if(o.s===422&&o.j.message==='taken'){ err(nw,'ეს ელფოსტა უკვე სხვა პროფილზეა. სცადე სხვა მისამართი.'); }
          else if(o.s===422){ err(nw,'ელფოსტა არასწორადაა ჩაწერილი.'); }
          else { err(nw,'ვერ შეინახა. სცადე ცოტა ხანში.'); }
        })
        .catch(function(){ busy=false; if(btn) btn.disabled=false; err(nw,'ვერ შეინახა. შეამოწმე ინტერნეტი და სცადე თავიდან.'); });
    });
    if(E){ ok(nw); return; }
    if(!A){ try{ if(localStorage.getItem('gt_nw_ok')==='1') ok(nw); }catch(x){} }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',nws); else nws();
  setTimeout(nws,800);
})();

/* listing cards: rating and how many customers rated the product */
(function(){
  if(!window.fetch||!('IntersectionObserver' in window)) return;
  var got={}, q=[], t=null;
  function idOf(card){ var b=card.querySelector('[data-id]'); return b?b.getAttribute('data-id'):null; }
  function paint(card,d){
    var el=card.querySelector('.gt-crate'); if(!el) return;
    if(!d||!(d.count>0)) return;
    var a=Number(d.avg)||0, st=document.createElement('i'); st.textContent='\u2605';
    var v=document.createElement('b'); v.textContent=a.toFixed(1);
    var n=document.createElement('span'); n.textContent='· '+d.count+' შეფასება';
    el.textContent=''; el.appendChild(st); el.appendChild(v); el.appendChild(n);
    el.setAttribute('aria-label','შეფასება '+a.toFixed(1)+' 5-დან, შეაფასა '+d.count+' მომხმარებელმა');
    el.classList.add('on');
  }
  function flush(){
    var batch=q.splice(0,40); if(!batch.length) return;
    var ids=[], by={};
    for(var i=0;i<batch.length;i++){ var id=batch[i].id; if(!by[id]){ by[id]=[]; ids.push(id); } by[id].push(batch[i].card); }
    fetch('/gt/ratings?ids='+ids.join(','),{headers:{'Accept':'application/json'}})
      .then(function(r){ return r.ok?r.json():{}; })
      .then(function(j){ var m=(j&&j.ratings)||{}; for(var k=0;k<ids.length;k++){ got[ids[k]]=m[ids[k]]||{avg:0,count:0}; var cs=by[ids[k]]; for(var c=0;c<cs.length;c++) paint(cs[c],got[ids[k]]); } })
      .catch(function(){});
    if(q.length) t=setTimeout(flush,200);
  }
  function want(card){
    var id=idOf(card); if(!id||!/^\d+$/.test(id)) return;
    if(got[id]){ paint(card,got[id]); return; }
    q.push({id:id,card:card}); clearTimeout(t); t=setTimeout(flush,200);
  }
  var io=new IntersectionObserver(function(en){ for(var k=0;k<en.length;k++){ if(en[k].isIntersecting){ io.unobserve(en[k].target); want(en[k].target); } } },{rootMargin:'200px'});
  function scan(){
    var cs=document.querySelectorAll('.product-card');
    for(var k=0;k<cs.length;k++){ var c=cs[k]; if(c.__gtr) continue; var body=c.querySelector('.product-body'), row=body&&body.querySelector('.prices'); if(!body||!row) continue; c.__gtr=1;
      var el=document.createElement('div'); el.className='gt-crate'; var rowBox=row.parentNode; if(rowBox.parentNode!==body) rowBox=row; body.insertBefore(el,rowBox.parentNode===body?rowBox:null);
      io.observe(c);
    }
  }
  var st=null, kick=function(){ clearTimeout(st); st=setTimeout(scan,300); };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',kick); else kick();
  try{ new MutationObserver(kick).observe(document.body||document.documentElement,{childList:true,subtree:true}); }catch(e){}
})();

/* the separate cart page is gone: the drawer is the cart, and its button goes straight to checkout */
(function(){
  function go(){
    var bs=document.querySelectorAll('.gt-cart-drawer .gt-checkout');
    for(var i=0;i<bs.length;i++){ bs[i].onclick=function(e){ if(e&&e.preventDefault) e.preventDefault(); document.location='/user/checkout'; }; }
    var as=document.querySelectorAll('a[href$="/cart"]');
    for(var k=0;k<as.length;k++){ as[k].addEventListener('click',function(e){ var o=document.getElementById('gtOpenCart'); if(o){ e.preventDefault(); o.click(); } }); }
    if(location.hash==='#cart'){
      try{ history.replaceState(null,'',location.pathname+location.search); }catch(x){}
      setTimeout(function(){ var o=document.getElementById('gtOpenCart'); if(o) o.click(); },400);
    }
  }
  if(document.readyState==='complete') go(); else window.addEventListener('load',go);
})();

/* checkout page per mockup: only labels, order and looks change; field names, values and the form's own logic stay as they are */
(function(){
  function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
  function num(t){ var m=String(t||'').replace(/,/g,'').match(/\d+(\.\d+)?/); return m?parseFloat(m[0]):NaN; }
  function money(n){ return (Math.round(n*100)/100).toFixed(2)+' ₾'; }
  function ck(){
    var pg=document.querySelector('.checkout-page'); if(!pg||pg.__gtck) return; pg.__gtck=1;
    try{
      var form=pg.querySelector('#checkoutForm'), sum=pg.querySelector('.checkout-summary'), tot=sum&&sum.querySelector('.summary-totals'), row=pg.querySelector('.container>.row');
      var subEl=tot&&tot.querySelector('.cartTotal'), shipEl=tot&&tot.querySelector('#shippingCharge'), fin=tot&&tot.querySelector('.summary-final');
      var btnBox=form&&form.querySelector('.checkout-buttons'), btn=btnBox&&btnBox.querySelector('button[type="submit"]');
      if(!form||!sum||!tot||!row||!subEl||!shipEl||!fin||!btn) return;
      var hd=pg.querySelector('.checkout-header');
      if(hd){ hd.classList.add('gt-ck-top'); var bk=el('a','gt-ck-back'); bk.href='/#cart'; var bi=el('i','bi bi-arrow-left'); bi.setAttribute('aria-hidden','true'); bk.appendChild(bi); bk.appendChild(el('span',null,'კალათაში დაბრუნება')); hd.appendChild(bk); row.parentNode.insertBefore(hd,row); }
      row.parentNode.insertBefore(el('h1','gt-ck-h1','შეკვეთის გაფორმება'),row);
      var em=form.querySelector('input[name="email"]'), mo=form.querySelector('input[name="mobile"]'), ad=form.querySelector('input[name="address"]');
      var secs=form.querySelectorAll('.checkout-section');
      for(var i=0;i<secs.length;i++){ var s=secs[i], t=s.querySelector('.section-title');
        if(em&&s.contains(em)){ s.classList.add('gt-ck-contact'); if(t) t.textContent='კონტაქტი';
          var el0=em.parentNode.querySelector('.modern-label'); if(el0) el0.textContent='ელფოსტა';
          var nc=s.querySelector('.modern-check'), nb=nc&&nc.querySelector('input[type="checkbox"]'), nl=nc&&nc.querySelector('label');
          if(nb&&nl){ nb.id=nb.id||'gtCkNews'; nl.htmlFor=nb.id; nl.textContent='მსურს სიახლეების მიღება'; } }
        else if(s.querySelector('.shipping-switch')){ if(t) t.textContent='მიღების მეთოდი'; }
        else if(s.querySelector('.payment-card')){ if(t) t.textContent='გადახდა'; }
      }
      if(em&&!em.getAttribute('placeholder')) em.setAttribute('placeholder','name'+String.fromCharCode(64)+'example.com');
      if(mo&&!mo.getAttribute('placeholder')) mo.setAttribute('placeholder','+995 5XX XX XX XX');
      if(ad&&!ad.getAttribute('placeholder')) ad.setAttribute('placeholder','ქუჩა და სახლის ნომერი');
      var cr=form.querySelector('.shipping_method[value="courier"]'), cs=cr&&cr.parentNode.querySelector('.shipping-card strong'); if(cs) cs.textContent='კურიერით';
      var ta=form.querySelector('textarea[name="additional_information"]');
      if(ta){ var nw=ta.parentNode; nw.classList.add('gt-ck-note'); var b=el('button','gt-ck-noteb'); b.type='button'; b.appendChild(el('b',null,'+')); b.appendChild(el('span',null,'კურიერისთვის შენიშვნა')); nw.insertBefore(b,nw.firstChild);
        var op=function(f){ nw.classList.add('open'); b.firstChild.textContent='−'; if(f) try{ ta.focus(); }catch(x){} };
        b.addEventListener('click',function(){ if(nw.classList.contains('open')){ if(!ta.value){ nw.classList.remove('open'); b.firstChild.textContent='+'; } } else op(true); });
        if(ta.value) op(false); }
      var ps=form.querySelectorAll('.payment-box>strong'); for(var p=0;p<ps.length;p++){ var pv=num(ps[p].textContent); if(!isNaN(pv)) ps[p].textContent='+'+money(pv); }
      var tb=form.querySelector('.checkout-section input[type="checkbox"][required]'), ts=tb&&tb.closest('.checkout-section');
      if(tb&&ts){ tb.id=tb.id||'gtCkTerms'; tb.setAttribute('form','checkoutForm'); var tl=ts.querySelector('label');
        if(tl){ tl.htmlFor=tb.id; tl.textContent='ვეთანხმები '; var ta2=el('a',null,'წესებსა და პირობებს'); ta2.href='/page/2'; ta2.target='_blank'; ta2.rel='noopener'; tl.appendChild(ta2); }
        ts.classList.add('gt-ck-terms'); sum.appendChild(ts); }
      btn.setAttribute('form','checkoutForm'); btn.textContent='შეკვეთის დადასტურება'; sum.appendChild(btnBox);
      sum.insertBefore(el('h2','gt-ck-sumt','გადახდის შეჯამება'),sum.firstChild);
      var subRow=subEl.parentNode, rb=el('div','gt-ck-hide'), rd=el('div','gt-ck-disc gt-ck-hide'), vb=el('strong'), vd=el('strong');
      rb.appendChild(el('span',null,'თანხა ფასდაკლებამდე')); rb.appendChild(vb); rd.appendChild(el('span',null,'ფასდაკლება')); rd.appendChild(vd);
      tot.insertBefore(rb,subRow); tot.insertBefore(rd,subRow);
      var fs=fin.querySelector('span'); if(fs) fs.textContent='სულ გადასახდელი';
      var sub=num(subEl.textContent);
      var fill=function(){
        var dr=document.querySelector('.gt-cart-drawer'), d1=dr&&dr.querySelector('.gt-total .total_cart_price del'), d2=dr&&dr.querySelector('.discounted_price'), d0=dr&&dr.querySelector('.gt-total .total_cart_price');
        var orig=num(d1&&d1.textContent), disc=num(d2&&d2.textContent), now=d0?num(d0.firstChild&&d0.firstChild.nodeValue):NaN;
        var okv=orig>0&&disc>0&&Math.abs(now-sub)<0.011&&Math.abs(orig-disc-sub)<0.011;
        if(okv){ vb.textContent=money(orig); vd.textContent='−'+money(disc); }
        rb.classList.toggle('gt-ck-hide',!okv); rd.classList.toggle('gt-ck-hide',!okv); subRow.classList.toggle('gt-ck-hide',!!okv);
      };
      fill();
      var df=document.querySelector('.gt-cart-drawer .gt-summary'); if(df){ try{ new MutationObserver(fill).observe(df,{childList:true,subtree:true,characterData:true}); }catch(x){} }
      var fr=function(){ shipEl.classList.toggle('gt-free',!(num(shipEl.textContent)>0)); };
      fr(); try{ new MutationObserver(fr).observe(shipEl,{childList:true,subtree:true,characterData:true}); }catch(x){}
      // only pick-up from a branch works for now: courier delivery and paying the courier are shown but switched off
      var offMsg=function(host){ var m=host.querySelector('.gt-ck-offmsg'); if(!m){ m=el('div','gt-ck-offmsg','დროებით შეჩერებულია'); m.setAttribute('role','status'); host.appendChild(m); } m.classList.add('on'); clearTimeout(m.__t); m.__t=setTimeout(function(){ m.classList.remove('on'); },2600); };
      var rc=form.querySelector('.shipping_method[value="courier"]'), ro=form.querySelector('.shipping_method[value="from_office"]');
      if(rc&&ro){
        var lc=rc.closest('.shipping-option'), lo=ro.closest('.shipping-option');
        if(!ro.checked&&lo) lo.click();
        ro.checked=true; var cbx=form.querySelector('.courier_information'), obx=form.querySelector('.office_information'); if(cbx) cbx.style.display='none'; if(obx) obx.style.display='block';
        rc.checked=false; rc.disabled=true; if(lc){ lc.classList.add('gt-ck-off'); lc.setAttribute('aria-disabled','true'); lc.addEventListener('click',function(e){ e.preventDefault(); e.stopImmediatePropagation(); offMsg(lc); },true); }
        var cty=form.querySelector('#city_id'), adr=form.querySelector('#courier_address'), stk=form.querySelector('#stock_id');
        if(cty) cty.required=false; if(adr) adr.required=false;
        if(stk){ stk.required=true;
          if(window.fetch){ var pre=stk.options.length>1; fetch('/gt/stocks',{credentials:'same-origin',headers:{'Accept':'application/json'}}).then(function(r){ return r.ok?r.json():{}; }).then(function(j){
            var L=((j&&j.stocks)||[]).filter(function(s){ return !/საწყობ|სატესტო/.test(s.title); }), okN=0;
            if(pre){ var has={}; for(var a0=0;a0<stk.options.length;a0++){ if(stk.options[a0].value&&!stk.options[a0].disabled) has[stk.options[a0].value]=1; } for(var b0=0;b0<L.length;b0++){ L[b0].ok=!!has[String(L[b0].id)]; } }
            L.sort(function(a,b){ return (a.ok===false?1:0)-(b.ok===false?1:0); });
            for(var i=0;!pre&&i<L.length;i++){ var o=document.createElement('option'), nm=L[i].title.replace(/^N\d+\s+/,'').replace(/[\uD800-\uDFFF]/g,'').trim(); o.value=String(L[i].id);
              if(L[i].ok===false){ o.disabled=true; o.textContent=nm+' — '+(L[i].missing===1?'1 ნივთი':L[i].missing+' ნივთი')+' არ არის'; } else { o.textContent=nm; okN++; }
              stk.appendChild(o); }
            var hint=el('div','gt-ck-stkhint'); if(L.length&&!okN) hint.textContent='არცერთ ფილიალში არ არის კალათის ყველა ნივთი ერთად. შეამცირე კალათა ან დაგვიკავშირდი: +995 706 706 706.'; else if(L.some(function(s){ return s.ok===false; })) hint.textContent='არჩევა შეგიძლია მხოლოდ იმ ფილიალის, სადაც კალათის ყველა ნივთი მარაგშია.';
            if(pre) hint.textContent='';
            if(hint.textContent){ if(L.length&&!okN) hint.classList.add('bad'); stk.parentNode.appendChild(hint); }
            if(window.__gtCkPick) window.__gtCkPick(stk,L);
          }).catch(function(){}); } }
      }
      var nbt=form.querySelector('.gt-ck-noteb span'); if(nbt) nbt.textContent='კომენტარი (ფერი, მოდელი ან სხვა)';
      if(ta) ta.setAttribute('placeholder','მაგ.: ფერი, მოდელი ან სხვა სურვილი');
      var cod=form.querySelector('input[name="card_payment_method"][value="paid_cod"]'), codL=cod&&cod.closest('.payment-card'), hp=form.querySelector('input[name="payment_method"]');
      if(cod&&codL&&hp){
        // no payment choice on the page: the order goes to card payment right after it is confirmed
        cod.checked=false; cod.disabled=true; hp.value='2';
        var psn=codL.closest('.checkout-section'); if(psn) psn.classList.add('gt-ck-nopay');
        if(!sum.querySelector('.gt-ck-paynote')){ var pn=el('div','gt-ck-paynote','დადასტურების შემდეგ გადახვალ ბარათით გადახდის გვერდზე.'); sum.appendChild(pn); }
      }
      pg.classList.add('gt-ck');
    }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ck); else ck();
})();

/* account pages per mockup (orders, profile, password, contact): looks, labels and grouping only; forms, field names and links stay */
(function(){
  var A=!!(window.__gtFix||{}).a;
  function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
  function ic(c){ var i=el('i',c); i.setAttribute('aria-hidden','true'); return i; }
  function sideOf(root){
    var card=root.querySelector('.account-card'); if(!card) return null;
    var col=card.closest('[class*="col-"]')||card.parentNode; col.classList.add('gt-acc-sidecol');
    var hd=card.querySelector('.account-header'), nm='';
    if(hd&&!hd.__gt){ hd.__gt=1; var h4=hd.querySelector('h4'); nm=h4?h4.textContent.replace(/\s+/g,' ').trim():''; hd.textContent=''; hd.appendChild(ic('bi bi-person')); hd.appendChild(el('span',null,'ჩემი ანგარიში')); if(nm) hd.appendChild(el('small',null,nm)); }
    return {card:card,col:col,name:nm};
  }
  function bar(main,before){
    var b=el('button','gt-acc-bar'); b.type='button'; b.appendChild(el('span',null,'ჩემი ანგარიში')); b.appendChild(ic('bi bi-chevron-down'));
    b.addEventListener('click',function(){ main.classList.toggle('gt-acc-open'); });
    before.parentNode.insertBefore(b,before); return b;
  }
  function base(main,title){
    var s=sideOf(main);
    var ob=main.querySelector('[data-bs-target="#offcanvasAccount"]'), ow=ob&&ob.closest('.d-flex');
    if(ow&&s){ ow.classList.add('gt-acc-oldbar'); bar(main,ow); }
    var cc=s&&s.col.nextElementSibling;
    if(title&&cc){ cc.insertBefore(el('h1','gt-acc-h1',title),cc.firstChild); main.classList.add('gt-acc-t'); }
    main.classList.add('gt-acc'); return s;
  }
  function orders(main){
    base(main,'ჩემი შეკვეთები'); main.classList.add('gt-acc-orders');
    var si=main.querySelector('.search-box input'); if(si) si.setAttribute('placeholder','შეკვეთის ნომერი ან პროდუქტი');
    var w=main.querySelector('.orders-wrapper'), fc=w&&w.querySelector('.order-card');
    if(fc){ var h=el('div','gt-ohead'), L=['შეკვეთა','თარიღი და დრო','გატანის ტიპი','გადახდა','სტატუსი','თანხა','დაზოგა','']; for(var i=0;i<L.length;i++) h.appendChild(el('span',null,L[i])); w.insertBefore(h,fc); }
    var cards=w?w.querySelectorAll('.order-card'):[], map={}, ids=[];
    for(var k=0;k<cards.length;k++){ var mm=(cards[k].getAttribute('onclick')||'').match(/\/show\/(\d+)/), ps=cards[k].querySelector('.price-status'); if(!mm||!ps) continue;
      var sv=el('div','gt-osave','—'); ps.appendChild(sv); map[mm[1]]=sv; ids.push(mm[1]); }
    var tb=null, tsv=null;
    if(cards.length>1){ var sp=0; for(var c2=0;c2<cards.length;c2++){ var pe=cards[c2].querySelector('.price'), pv=pe?parseFloat(pe.textContent.replace(/,/g,'').replace(/[^0-9.]/g,'')):NaN; if(!isNaN(pv)) sp+=pv; }
      tb=el('div','gt-ototal'); tb.appendChild(el('span','gt-ot-l','ნაჩვენები '+cards.length+' შეკვეთის ჯამი'));
      var t1=el('div','gt-ot-c'); t1.appendChild(el('small',null,'დახარჯული')); t1.appendChild(el('b',null,money(sp))); tb.appendChild(t1);
      var t2=el('div','gt-ot-c gt-ot-s'); t2.appendChild(el('small',null,'დაზოგილი')); tsv=el('b',null,'—'); t2.appendChild(tsv); tb.appendChild(t2);
      w.appendChild(tb); }
    if(ids.length) info(ids,function(o){ var ss=0; for(var id in map){ var d=o[id], e=map[id]; if(d&&d.saved>0){ ss+=d.saved; e.textContent=''; e.appendChild(el('small',null,'დაზოგა ')); e.appendChild(el('b',null,money(d.saved))); e.classList.add('on'); } } if(tsv) tsv.textContent=money(ss); });
  }
  function money(n){ return (Math.round(n*100)/100).toFixed(2)+' ₾'; }
  function info(ids,cb){
    if(!window.fetch) return;
    fetch('/gt/orders/info?ids='+ids.join(','),{credentials:'same-origin',headers:{'Accept':'application/json'}}).then(function(r){ return r.ok?r.json():{}; }).then(function(j){ if(j&&j.orders) cb(j.orders); }).catch(function(){});
  }
  function order(main,id){
    base(main,'შეკვეთის დეტალები'); main.classList.add('gt-acc-order');
    var w=main.querySelector('.order-wrapper'), hd=w&&w.querySelector('.order-header'); if(!w||!hd) return;
    var tot=w.querySelector('.summary-total strong'), pay=w.querySelector('.payment-card p'), sum=w.querySelector('.summary-card'), stt=w.querySelector('.summary-total');
    var box=el('div','gt-otiles');
    var tile=function(cls,icon,label,value,sub){ var t=el('div','gt-otile '+cls), x=el('div'); t.appendChild(ic('bi '+icon)); x.appendChild(el('small',null,label)); var v=el('b',null,value); x.appendChild(v); var s=el('span',null,sub||''); x.appendChild(s); t.appendChild(x); box.appendChild(t); return {v:v,s:s,t:t}; };
    tile('gt-ot-paid','bi-wallet2','გადახდილი თანხა',tot?tot.textContent.replace(/\s+/g,' ').trim():'—',pay?pay.textContent.replace(/\s+/g,' ').trim():'');
    var ts=tile('gt-ot-save','bi-piggy-bank','დაზოგე','—','');
    var tp=tile('gt-ot-place','bi-shop','სად','—','');
    var pc=w.querySelector('.products-card');
    if(pc) pc.parentNode.insertBefore(box,pc.nextSibling); else hd.parentNode.insertBefore(box,hd.nextSibling);
    box.classList.add('gt-otiles-b');
    if(sum){ (sum.closest('.row')||sum).classList.add('gt-ohide'); }
    var pcd=w.querySelector('.payment-card'); if(pcd) pcd.classList.add('gt-ohide');
    var ics=w.querySelectorAll('.info-card');
    for(var q=0;q<ics.length;q++){ var h5=ics[q].querySelector('h5'); if(!h5||h5.textContent.indexOf('შეკვეთის ინფორმაცია')<0) continue;
      var lis=ics[q].querySelectorAll('li'), dt='';
      for(var z=0;z<lis.length;z++){ var sg=lis[z].querySelector('strong'), sp=lis[z].querySelector('span'); if(sg&&sp&&sg.textContent.indexOf('თარიღი')>-1) dt=sp.textContent.replace(/\s+/g,' ').trim(); }
      var lb=hd.querySelector('.order-label'); if(lb&&dt) lb.textContent='შეკვეთა';
      var cc=ics[q].closest('[class*="col-"]'); if(cc) cc.classList.add('gt-ohide'); }
    // შეკვეთის გზა: მიღებულია → მზადდება → მზადაა → დასრულებულია
    var bdg=hd.querySelector('.mt-2 span, .mt-2'), bt=bdg?bdg.textContent.replace(/\s+/g,' ').trim():'';
    var stOf=function(t){ if(/გაუქმ/.test(t)) return 1; if(/დასრულ|ჩაბარ/.test(t)) return 4; if(/მზადდება|მუშავ|მიმდინარე|მოლოდინ|ახალი/.test(t)) return 2; if(/მზად|გზაში|გაგზავნ/.test(t)) return 3; return 0; };
    var trk=el('div','gt-otrack'), pk=el('div','gt-opick'); pk.style.display='none'; hd.appendChild(trk); hd.appendChild(pk); hd.classList.add('gt-ohd-t');
    var drawT=function(st,deliv,taken,tm,sf,rf){ tm=tm||{}; sf=sf||{}; trk.innerHTML=''; trk.className='gt-otrack'; if(!st){ trk.style.display='none'; return; } trk.style.display='';
      var step=function(cls,icon,label,short,lines){ var s=el('div','gt-ostep'+(cls?' '+cls:'')), dot=el('span','gt-odot'); dot.appendChild(ic('bi '+icon)); s.appendChild(dot); var l=el('b',null,label); l.setAttribute('data-s',short||label); s.appendChild(l); for(var q=0;q<lines.length;q++){ if(lines[q][1]) s.appendChild(el('small',lines[q][0],lines[q][1])); } trk.appendChild(s); };
      if(st===1){ // გაუქმების გზა: შემოვიდა → (აიღო) → გაუქმდა → (თანხა დასაბრუნებელია)
        trk.classList.add('gt-otrack-c'); var nC=2;
        step('done','bi-check-lg','შემოვიდა','შემოვიდა',[['gt-otm',tm[1]||'']]);
        if(sf[2]){ step('done','bi-check-lg','აღებულია','აღებულია',[['gt-otm gt-owho',sf[2]]]); nC++; }
        step('bad','bi-x-lg','გაუქმებულია','გაუქმდა',[['gt-otm gt-owho',sf.x||''],['gt-otm',tm.x||'']]);
        if(rf){ step('cur','bi-arrow-counterclockwise','თანხა დასაბრუნებელია','თანხა ბრუნდება',[['gt-on','გადახდილი თანხა ბარათზე დაგიბრუნდება']]); nC++; }
        trk.style.gridTemplateColumns='repeat('+nC+',minmax(0,1fr))'; return; }
            // 1 შემოვიდა · 2 აიღო · 3 გაამზადა · 4 გაიტანა · 5 დასრულდა
      var tk=(taken!==false)||st>=3, D=[true,tk,st>=3,st>=4,st>=4];
      var S=[['bi-receipt','შემოვიდა','',tm[1]],['bi-person-check','აიღო',sf[2],''],['bi-box-seam','გაამზადა',sf[3],tm[3]],[deliv?'bi-truck':'bi-bag-check','გაიტანა',sf[4],tm[4]],['bi-check2-circle','დასრულდა','','']];
      var W=['','ველოდებით თანამშრომელს','მზადდება',deliv?'ველოდებით კურიერს':'გელოდება ფილიალში',''], first=-1;
      for(var i=0;i<5;i++){ if(!D[i]&&first<0) first=i; }
      for(var k=0;k<5;k++){ var L=[]; if(D[k]){ L.push(['gt-otm gt-owho',S[k][2]||'']); L.push(['gt-otm',S[k][3]||'']); } else if(k===first){ L.push(['gt-on',W[k]]); }
        step(D[k]?'done':(k===first?'cur':''),D[k]?'bi-check-lg':S[k][0],S[k][1],S[k][1],L); }
      trk.style.gridTemplateColumns='repeat(5,minmax(0,1fr))'; };
    drawT(stOf(bt),false);
    // ინვოისის ღილაკი → „შეკვეთილი პროდუქტები" სათაურის მარჯვნივ; გზა ნომრის გვერდით
    var inv=hd.querySelector('a.btn-download'), ph=w.querySelector('.products-card .products-header'), row0=hd.querySelector(':scope > .d-flex');
    if(inv&&ph){ var invw=inv.parentNode; ph.appendChild(inv); ph.classList.add('gt-oph'); if(invw&&invw!==row0&&!invw.children.length) invw.classList.add('gt-ohide'); }
    if(row0){ row0.appendChild(trk); hd.classList.add('gt-ohd-r'); }
    info([id],function(o){ var d=o[id]; if(!d) return;
      if(d.status||d.delivery||d.times) drawT(d.status||stOf(bt),!!d.delivery,d.taken,d.times,d.staff,!!d.refund_due);
      if(d.pickup_code){ var pc0=String(d.pickup_code); pk.innerHTML=''; pk.style.display='';
        var pl=el('div','gt-opick-l'); pl.appendChild(el('small',null,'გატანის კოდი')); pl.appendChild(el('b',null,pc0.split('').join(' '))); pl.appendChild(el('span',null,'ფილიალში უთხარი ეს 4 ციფრი თანამშრომელს ან აჩვენე შტრიხკოდი დასასკანერებლად. კოდი ერთჯერადია და მხოლოდ ამ შეკვეთისთვის მოქმედებს.')); pk.appendChild(pl);
        var pr=el('div','gt-opick-r'); pk.appendChild(pr);
        var drawB=function(){ try{ var sv=document.createElementNS('http://www.w3.org/2000/svg','svg'); pr.appendChild(sv); window.JsBarcode(sv,pc0,{format:'CODE128',displayValue:false,height:64,width:3,margin:8,background:'#ffffff',lineColor:'#000000'}); }catch(e){} };
        if(window.JsBarcode) drawB(); else { var sc=document.createElement('script'); sc.src='https://cdn.jsdelivr.net/npm/jsbarcode\x403.11.4/dist/JsBarcode.all.min.js'; sc.onload=drawB; document.head.appendChild(sc); } }
      if(d.tracking){ var s3=trk.querySelectorAll('.gt-ostep small')[2]; if(s3) s3.textContent='გზავნილი № '+d.tracking; }
      if(d.saved>0){ ts.v.textContent=money(d.saved); ts.s.textContent='ჩვეულებრივ ფასთან შედარებით'; ts.t.classList.add('on');
        if(sum&&stt&&!sum.querySelector('.gt-osum')){ var r=el('div','summary-row gt-osum'); r.appendChild(el('span',null,'დაზოგე')); r.appendChild(el('strong',null,'−'+money(d.saved))); sum.insertBefore(r,stt); } }
      else ts.s.textContent='ამ შეკვეთაზე ფასდაკლება არ ყოფილა';
      if(d.place){ tp.v.textContent=d.place; tp.s.textContent=d.place_address||''; }
      else if(d.delivery){ tp.v.textContent='მიწოდება მისამართზე'; tp.t.querySelector('i').className='bi bi-truck'; }
      else tp.v.textContent='ადგილიდან გატანა';
    });
  }
  function profile(main){
    var s=base(main,'ჩემი პროფილი'); main.classList.add('gt-acc-profile');
    var pg=main.querySelector('.profile-page'), form=main.querySelector('form[action*="update_profile"]'); if(!pg||!form) return;
    var ph=pg.querySelector('.profile-photo-section'), bw=pg.querySelector('.barcode-wrapper'), cr=pg.querySelector('.profile-code-row');
    var top=el('div','gt-pf-top'); pg.insertBefore(top,pg.firstChild);
    if(ph){ top.appendChild(ph); var h5=ph.querySelector('h5'); if(h5&&s&&s.name) h5.textContent=s.name;
      var ub=ph.querySelector('.btn-upload-photo'); if(ub){ ub.textContent=''; ub.appendChild(ic('bi bi-camera')); ub.appendChild(el('span',null,'ფოტოს შეცვლა')); } }
    if(bw&&cr){ var cd=el('div','gt-pf-code'), st=cr.querySelector('.small-title'); if(st) cd.appendChild(st); cd.appendChild(bw); cd.appendChild(cr); top.appendChild(cd); }
    form.classList.add('gt-pf-form');
    // discount card: the barcode carries the personal number, so scanning it at the till gives that number
    var card=function(){
      var cdw=pg.querySelector('.gt-pf-code'), bwr=cdw&&cdw.querySelector('.barcode-wrapper'), pin=form.querySelector('[name="personal_num"]'); if(!cdw||!bwr||!pin) return;
      var num=String(pin.value||'').replace(/\D/g,''), tt=cdw.querySelector('.small-title'), h2=cdw.querySelector('.profile-code'), cb=cdw.querySelector('#copyCode');
      if(tt) tt.textContent='ფასდაკლების ბარათი';
      if(!num){ bwr.style.display='none'; if(h2){ h2.textContent='პირადი ნომერი არ არის შევსებული'; h2.classList.add('gt-pf-nonum'); } if(cb) cb.style.display='none'; return; }
      if(h2){ h2.textContent=num; h2.classList.remove('gt-pf-nonum'); }
      if(cb){ cb.setAttribute('data-code',num); cb.style.display=''; }
      if(cb&&!cb.__gtc){ cb.__gtc=1; cb.addEventListener('click',function(e){ e.preventDefault(); e.stopImmediatePropagation(); var v=cb.getAttribute('data-code')||'', lab=cb.querySelector('span'), done=function(){ if(lab){ lab.textContent='დაკოპირდა'; setTimeout(function(){ lab.textContent='კოპირება'; },1600); } };
        var fb=function(){ try{ var i=document.createElement('textarea'); i.value=v; i.style.position='fixed'; i.style.opacity='0'; document.body.appendChild(i); i.select(); document.execCommand('copy'); i.remove(); done(); }catch(x){} };
        if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done,fb); else fb(); },true); }
      if(bwr.getAttribute('data-gt-num')===num&&bwr.querySelector('svg.gt-bc')) return;
      var draw=function(){ try{ var sv=document.createElementNS('http://www.w3.org/2000/svg','svg'); sv.setAttribute('class','gt-bc'); sv.setAttribute('role','img'); sv.setAttribute('aria-label','შტრიხკოდი: '+num);
        bwr.textContent=''; bwr.appendChild(sv); window.JsBarcode(sv,num,{format:'CODE128',displayValue:false,height:70,width:2,margin:6,background:'#ffffff',lineColor:'#000000'}); bwr.setAttribute('data-gt-num',num); bwr.style.display=''; }catch(e){} };
      if(window.JsBarcode) draw();
      else if(!card.__l){ card.__l=1; var sc=document.createElement('script'); sc.src='https://cdn.jsdelivr.net/npm/jsbarcode@3.11.4/dist/JsBarcode.all.min.js'; sc.onload=draw; document.head.appendChild(sc); }
    };
    card(); window.addEventListener('load',function(){ setTimeout(card,600); });
    var colOf=function(sel){ var f=form.querySelector(sel); return f?f.closest('[class*="col-"]'):null; };
    var em=colOf('input[type="email"]'); if(em){ var lb=em.querySelector('label'); if(lb&&lb.firstChild&&lb.firstChild.nodeType===3) lb.firstChild.nodeValue='ელფოსტა '; }
    var sb=form.querySelector('button[type="submit"]'), bc=sb&&sb.closest('[class*="col-"]'); if(!bc||bc.parentNode!==form) return;
    bc.classList.add('gt-pf-btns'); bc.style.setProperty('margin-top','22px','important');
    var secs=el('div','gt-pf-secs'); form.insertBefore(secs,bc);
    var mk=function(title,icon,sub,sels,open){
      var cols=[]; for(var i=0;i<sels.length;i++){ var c=colOf(sels[i]); if(c&&c.parentNode===form&&cols.indexOf(c)<0) cols.push(c); }
      if(!cols.length) return;
      var sec=el('div','gt-pf-sec'+(open?' open':'')), hb=el('button','gt-pf-sh'), tx=el('span',null,title), bd=el('div','row gt-pf-sb');
      hb.type='button'; hb.appendChild(ic('bi '+icon)); if(sub) tx.appendChild(el('small',null,sub)); hb.appendChild(tx); hb.appendChild(ic('bi bi-chevron-right gt-pf-chev'));
      hb.addEventListener('click',function(){ sec.classList.toggle('open'); });
      for(var k=0;k<cols.length;k++) bd.appendChild(cols[k]);
      sec.appendChild(hb); sec.appendChild(bd); secs.appendChild(sec);
    };
    mk('პირადი ინფორმაცია','bi-person','',['[name="name"]','[name="surname"]','input[type="email"]','[name="tel"]','[name="birthdate"]','[name="gender"]'],true);
    mk('მისამართი','bi-geo-alt','',['[name="city_id"]','[name="address"]'],false);
    mk('დამატებითი მონაცემები','bi-person-vcard','პირადი ნომერი, ჩემ შესახებ',['[name="personal_num"]','[name="about"]'],false);
    mk('საბანკო ანგარიში','bi-bank','',['[name="iban_code"]'],false);
    form.addEventListener('invalid',function(e){ var sc=e.target&&e.target.closest&&e.target.closest('.gt-pf-sec'); if(sc) sc.classList.add('open'); },true);
    var tk=document.querySelector('meta[name="csrf-token"]');
    if(tk&&!document.getElementById('gtPwForm')){
      var pf=el('form'); pf.id='gtPwForm'; pf.method='POST'; pf.action='/user/update-password'; pf.style.display='none';
      var th=el('input'); th.type='hidden'; th.name='_token'; th.value=tk.getAttribute('content'); pf.appendChild(th); pg.appendChild(pf);
      var psec=el('div','gt-pf-sec gt-pf-pw'), phb=el('button','gt-pf-sh'), pbd=el('div','row gt-pf-sb'), pmsg=el('div','gt-pf-pwmsg');
      phb.type='button'; phb.appendChild(ic('bi bi-lock')); phb.appendChild(el('span',null,'პაროლის შეცვლა')); phb.appendChild(ic('bi bi-chevron-right gt-pf-chev'));
      phb.addEventListener('click',function(){ psec.classList.toggle('open'); });
      var F=[['current_password','მიმდინარე პაროლი','current-password'],['password','ახალი პაროლი','new-password'],['password_confirmation','გაიმეორე ახალი პაროლი','new-password']], I={};
      for(var fi=0;fi<F.length;fi++){ var pc=el('div','col-md-4'), pl=el('label','modern-label',F[fi][1]), pi=el('input','modern-input form-control');
        pi.type='password'; pi.name=F[fi][0]; pi.id='gtPw_'+F[fi][0]; pi.setAttribute('form','gtPwForm'); pi.setAttribute('autocomplete',F[fi][2]); pl.htmlFor=pi.id; pc.appendChild(pl); pc.appendChild(pi); pbd.appendChild(pc); I[F[fi][0]]=pi; }
      var pbc=el('div','col-12'), pbt=el('button','btn btn-save','პაროლის შენახვა'); pbt.type='submit'; pbt.setAttribute('form','gtPwForm'); pmsg.setAttribute('role','alert'); pbc.appendChild(pmsg); pbc.appendChild(pbt); pbd.appendChild(pbc);
      psec.appendChild(phb); psec.appendChild(pbd); secs.appendChild(psec);
      pf.addEventListener('submit',function(e){
        var m='';
        if(!I.current_password.value) m='ჩაწერე მიმდინარე პაროლი.';
        else if(!I.password.value) m='ჩაწერე ახალი პაროლი.';
        else if(I.password.value!==I.password_confirmation.value) m='ახალი პაროლი და გამეორება ერთმანეთს არ ემთხვევა.';
        pmsg.textContent=m; if(m) e.preventDefault();
      });
    }
  }
  function pw(main){
    base(main,'პაროლის შეცვლა'); main.classList.add('gt-acc-pw');
    var f=main.querySelector('[name="password_confirmation"]'), g=f&&f.closest('.mb-3'), lb=g&&g.querySelector('label');
    if(lb&&lb.firstChild&&lb.firstChild.nodeType===3) lb.firstChild.nodeValue='გაიმეორე ახალი პაროლი ';
  }
  function contact(main){
    var pgc=main.querySelector('section.contact-page'), row=pgc&&pgc.querySelector('.container>.row'); if(!row) return;
    var info=row.querySelector('.contact-info-card'), fcard=row.querySelector('.contact-form-card'); if(!info||!fcard) return;
    row.classList.add('gt-ct-row'); fcard.parentNode.classList.add('gt-ct-form');
    row.insertBefore(el('h1','gt-acc-h1','დაგვიკავშირდი'),row.firstChild);
    var its=info.querySelectorAll('.contact-item');
    for(var i=0;i<its.length;i++){ var a=its[i].querySelector('a'), sm=its[i].querySelector('small'), h=a?(a.getAttribute('href')||''):'';
      if(h.indexOf('tel:')===0){ its[i].classList.add('gt-ct-tel'); if(sm) sm.textContent='ცხელი ხაზი'; a.textContent='+995 706 706 706'; }
      else if(h.indexOf('mailto:')===0){ its[i].classList.add('gt-ct-mail'); if(sm) sm.textContent='ელფოსტა'; }
      else its[i].classList.add('gt-ct-br'); }
    var h2=fcard.querySelector('h2'); if(h2) h2.textContent='მოგვწერე';
    var at=String.fromCharCode(64), P={contactFName:'მაგ., ნიკა',contactLName:'მაგ., გიორგაძე',contactEmail:'მაგ., example'+at+'gmail.com',contactPhone:'მაგ., 5XX XXX XXX',contactTearea:'დაწერე შენი შეტყობინება...'};
    for(var id in P){ var f=fcard.querySelector('#'+id); if(!f) continue; f.setAttribute('placeholder',P[id]); var c=f.closest('[class*="col-"]'); if(c&&(id==='contactEmail'||id==='contactPhone')) c.classList.add('gt-full');
      if(id==='contactEmail'){ var lb=c&&c.querySelector('label'); if(lb){ var li=lb.querySelector('i'); lb.textContent=''; if(li) lb.appendChild(li); lb.appendChild(document.createTextNode(' ელფოსტა')); } } }
    main.classList.add('gt-acc','gt-acc-t','gt-acc-contact');
    if(A&&window.fetch&&window.DOMParser){
      fetch('/user/change-password',{credentials:'same-origin',headers:{'Accept':'text/html'}}).then(function(r){ return r.ok?r.text():''; }).then(function(t){
        if(!t) return; var d=new DOMParser().parseFromString(t,'text/html'), card=d.querySelector('.account-card'); if(!card) return;
        var col=el('div','gt-acc-sidecol'); col.appendChild(document.importNode(card,true));
        var as=col.querySelectorAll('.account-menu a'); for(var k=0;k<as.length;k++){ as[k].classList.remove('active'); if((as[k].getAttribute('href')||'').replace(/\/$/,'').slice(-8)==='/contact') as[k].classList.add('active'); }
        row.insertBefore(col,row.firstChild); sideOf(col); row.classList.add('gt-has-side'); bar(main,row);
      }).catch(function(){});
    }
  }
  function go(){
    var main=document.querySelector('main'); if(!main||main.__gtacc) return; main.__gtacc=1;
    var p=location.pathname.replace(/\/+$/,'');
    try{
      if(p==='/user/dashboard') orders(main);
      else if(p==='/user/profile') profile(main);
      else if(p==='/user/change-password') pw(main);
      else if(p==='/contact') contact(main);
      else if(/^\/user\/orders\/show\/\d+$/.test(p)) order(main,p.split('/').pop());
      else if(main.querySelector('.account-card')) base(main,null);
    }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go();
})();

/* invite a friend: the registration link is visible and copyable; on the registration page the code from the link travels with the form */
(function(){
  function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
  function copyText(t,done){
    var fb=function(){ try{ var i=document.createElement('textarea'); i.value=t; i.setAttribute('readonly',''); i.style.position='fixed'; i.style.opacity='0'; document.body.appendChild(i); i.select(); document.execCommand('copy'); i.remove(); done(); }catch(e){} };
    if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done,fb); else fb();
  }
  function invite(){
    var u=document.getElementById('reff_url'), box=document.querySelector('.referral-hero .promo-box'); if(!u||!box||document.querySelector('.gt-reff')) return;
    var url=u.textContent.replace(/\s+/g,''); if(!/^https?:\/\//.test(url)) return;
    var w=el('div','gt-reff'); w.appendChild(el('span','gt-reff-l','რეგისტრაციის ბმული — გაუგზავნე მეგობარს'));
    var r=el('div','gt-reff-r'), inp=el('input','gt-reff-i'); inp.type='text'; inp.readOnly=true; inp.value=url; inp.setAttribute('aria-label','რეგისტრაციის ბმული');
    var b=el('button','gt-reff-b','ბმულის კოპირება'); b.type='button';
    inp.addEventListener('focus',function(){ try{ inp.select(); }catch(e){} });
    b.addEventListener('click',function(){ copyText(url,function(){ b.textContent='დაკოპირდა ✓'; setTimeout(function(){ b.textContent='ბმულის კოპირება'; },1800); }); });
    r.appendChild(inp); r.appendChild(b); w.appendChild(r); box.parentNode.insertBefore(w,box.nextSibling);
  }
  function reg(){
    var code='';
    try{ var m=location.search.match(/[?&]reff_id=([^&#]+)/); if(m){ code=decodeURIComponent(m[1]).replace(/[^A-Za-z0-9_-]/g,'').slice(0,32); if(code) sessionStorage.setItem('gt_reff',code); } else code=sessionStorage.getItem('gt_reff')||''; }catch(e){}
    if(!code) return;
    var fs=document.querySelectorAll('main form');
    for(var i=0;i<fs.length;i++){ var f=fs[i]; if(!f.querySelector('[name="password"]')||!f.querySelector('[name="personal_num"]')||f.querySelector('[name="reff_id"]')) continue;
      var h=document.createElement('input'); h.type='hidden'; h.name='reff_id'; h.value=code; f.appendChild(h); }
  }
  function go(){ var p=location.pathname.replace(/\/+$/,''); try{ if(p==='/user/invited_users') invite(); else if(p==='/register') reg(); }catch(e){} }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go();
})();
  /* ფილიალების რუკა: სიმაღლის შეცვლის შემდეგ რუკამ ზომა თავიდან გაზომოს */
  (function(){ if(!document.getElementById('giftoyMap')) return; var k=function(){ try{ window.dispatchEvent(new Event('resize')); }catch(e){} }; window.addEventListener('load',function(){ setTimeout(k,300); setTimeout(k,1500); }); })();
  /* ფუტერი v3: ცხელი ხაზი + ფილიალები, სამი სვეტი, მუქი ქვედა ნაწილი */
  (function(){
    function build(){
      var f=document.querySelector('footer.aq-footer'); if(!f||f.querySelector('.gt-f3')) return;
      var esc=function(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
      var href=function(re,fb){ var as=f.querySelectorAll('a'); for(var i=0;i<as.length;i++){ if(re.test(as[i].textContent)){ return as[i].getAttribute('href')||fb; } } return fb; };
      var li=function(t,h){ return '<li><a href="'+esc(h)+'">'+t+'</a></li>'; };
      var cnt=(function(){ var s=f.querySelector('.gt-fbr span'), m=s&&s.textContent.match(/\d+/); return m?m[0]:'23'; })();
      var tel=f.querySelector('a.aq-footer-phone'), telH=(tel&&tel.getAttribute('href'))||'tel:+995706706706';
      var pay=f.querySelector('.aq-payment img'), stores=f.querySelectorAll('.aq-store-buttons a'), soc=f.querySelectorAll('.aq-footer-social a'), pol=f.querySelectorAll('.aq-footer-policy a');
      var copy=(function(){ var b=f.querySelector('.aq-footer-bottom > div'); var t=b?b.textContent.replace(/\s+/g,' ').trim():''; return t||('© '+new Date().getFullYear()+' Giftoy.ge'); })();
      var map='<svg class="gt-f3-map" viewBox="0 0 120 80" aria-hidden="true"><g fill="none" stroke="#c9b6dd" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M6 26 38 14 76 26 112 14v50L76 76 38 64 6 76Z"/><path d="M38 14v50M76 26v50"/><path d="M6 50 38 40 76 52l36-12" opacity=".6"/><path d="M22 20v50M58 20v50M94 20v50" opacity=".35"/></g><path d="M76 4c-7 0-12 5.2-12 11.8C64 24.500 76 36 76 36s12-11.500 12-20.200C88 9.200 83 4 76 4Z" fill="#ff7a1a"/><circle cx="76" cy="15.500" r="4.200" fill="#fff"/></svg>';
      var w=document.createElement('div'); w.className='gt-f3';
      w.innerHTML=
        '<div class="gt-f3-top"><div class="container">'+
          '<div class="gt-f3-band">'+
            '<a class="gt-f3-b gt-f3-tel" href="'+esc(telH)+'"><i class="bi bi-telephone" aria-hidden="true"></i><span class="gt-f3-bt"><small>ცხელი ხაზი</small><b>+995 706 706 706</b></span><i class="bi bi-chevron-right gt-f3-chev" aria-hidden="true"></i></a>'+
            '<a class="gt-f3-b gt-f3-br" href="/branches"><i class="bi bi-geo-alt" aria-hidden="true"></i><span class="gt-f3-bt"><b>ფილიალები რუკაზე</b><small>'+esc(cnt)+' ფილიალი</small></span><i class="bi bi-arrow-right gt-f3-arr" aria-hidden="true"></i>'+map+'<i class="bi bi-chevron-right gt-f3-chev" aria-hidden="true"></i></a>'+
          '</div>'+
          '<div class="gt-f3-cols">'+
            '<div class="gt-f3-col open"><h4><button type="button" aria-expanded="true">შეკვეთა და გადახდა</button></h4><div class="gt-f3-cb"><ul>'+li('მიწოდება',href(/მიწოდებ/,'/page/4'))+li('ნივთის დაბრუნება',href(/დაბრუნებ/,'/page/5'))+li('გადახდის მეთოდები',href(/გადახდის მეთოდ/,'/page/6'))+'</ul><div class="gt-f3-pay"></div></div></div>'+
            '<div class="gt-f3-col"><h4><button type="button" aria-expanded="false">ჩემი ანგარიში</button></h4><div class="gt-f3-cb"><ul>'+li('პროფილი',href(/^\s*პროფილი\s*$/,'/login'))+li('რეგისტრაცია',href(/რეგისტრაცია/,'/register'))+'</ul></div></div>'+
            '<div class="gt-f3-col"><h4><button type="button" aria-expanded="false">კომპანია</button></h4><div class="gt-f3-cb"><ul>'+li('ჩვენ შესახებ',href(/ჩვენ შესახებ/,'/page/1'))+li('კორპორატიული გაყიდვები',href(/კორპორატიულ/,'/page/3'))+li('კონტაქტი',href(/კონტაქტი/,'/contact'))+'</ul></div></div>'+
          '</div>'+
        '</div></div>'+
        '<div class="gt-f3-dark"><div class="container">'+
          '<div class="gt-f3-drow">'+
            '<div class="gt-f3-news"><h4>სიახლეები და სოციალური ქსელები</h4><div class="gt-f3-nrow"><div class="gt-f3-nw"></div><div class="gt-f3-soc"></div></div></div>'+
            '<div class="gt-f3-app"><h4>აპლიკაცია</h4><div class="gt-f3-stores"></div></div>'+
          '</div>'+
          '<div class="gt-f3-bot"><span>'+esc(copy)+'</span><span class="gt-f3-pol"></span></div>'+
        '</div></div>';
      var q=function(s){ return w.querySelector(s); };
      if(pay) q('.gt-f3-pay').appendChild(pay);
      for(var i=0;i<stores.length;i++) q('.gt-f3-stores').appendChild(stores[i]);
      for(var j=0;j<soc.length;j++) q('.gt-f3-soc').appendChild(soc[j]);
      for(var k=0;k<pol.length;k++) q('.gt-f3-pol').appendChild(pol[k]);
      // აკორდეონი ტელეფონზე
      var cols=w.querySelectorAll('.gt-f3-col');
      for(var c=0;c<cols.length;c++){ (function(col){ var b=col.querySelector('h4 button'); b.addEventListener('click',function(){ if(window.innerWidth>=768) return; var o=!col.classList.contains('open'); col.classList.toggle('open',o); b.setAttribute('aria-expanded',o?'true':'false'); }); })(cols[c]); }
      // სიახლეების გამოწერა: იყენებს არსებულ ფორმას (მონაცემი იმავე გზით ინახება)
      var nw=document.querySelector('.gt-nw'), box=q('.gt-f3-nw');
      var draw=function(){ if(!nw){ box.style.display='none'; return; }
        if(nw.classList.contains('gt-nw-ok')){ box.innerHTML='<span class="gt-f3-ok"><i class="bi bi-check-lg" aria-hidden="true"></i>სიახლეები გამოწერილია</span>'; return; }
        if(box.querySelector('form')) return;
        box.innerHTML='<form class="gt-f3-form" novalidate><input type="email" placeholder="შენი ელფოსტა" aria-label="ელფოსტა" required><button type="submit">გამოწერა</button></form><small class="gt-f3-err" role="alert"></small>';
        box.querySelector('form').addEventListener('submit',function(e){ e.preventDefault(); var inp=box.querySelector('input'), of=nw.querySelector('form'), oi=nw.querySelector('input[type=email]'), er=box.querySelector('.gt-f3-err'); er.textContent='';
          if(!inp.value||!inp.checkValidity()){ er.textContent='ჩაწერე სწორი ელფოსტა'; inp.focus(); return; }
          if(!of||!oi) return; oi.value=inp.value; if(of.requestSubmit) of.requestSubmit(); else of.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}));
          setTimeout(function(){ var m=nw.querySelector('.gt-nw-err'); if(m&&m.textContent&&!nw.classList.contains('gt-nw-ok')) er.textContent=m.textContent.replace(/\s+/g,' ').trim(); },1800); }); };
      draw();
      if(nw&&window.MutationObserver){ new MutationObserver(draw).observe(nw,{attributes:true,attributeFilter:['class']}); }
      f.appendChild(w); f.classList.add('gt-f3-on'); document.body.classList.add('gt-f3-body');
      // ფილიალები + რუკა: ჩაკეცილია, იხსნება „ფილიალები რუკაზე" ღილაკით ზოლის ქვემოთ
      var sec=document.querySelector('.aq-store-section'), tile=q('.gt-f3-br');
      if(sec&&tile){
        var onBr=/^\/branches\/?$/.test(location.pathname);
        // რუკაზე გორგოლაჭი გვერდს ასქროლებს; გადიდება: Ctrl + გორგოლაჭი ან +/− ღილაკები
        var mw=sec.querySelector('.aq-map-wrapper')||sec.querySelector('#giftoyMap');
        if(mw&&mw.parentNode){ mw.parentNode.addEventListener('wheel',function(e){ if(!e.ctrlKey&&mw.contains(e.target)) e.stopPropagation(); },true); }
        if(onBr){ tile.addEventListener('click',function(e){ e.preventDefault(); try{ sec.scrollIntoView({behavior:'smooth',block:'start'}); }catch(x){ sec.scrollIntoView(); } }); }
        else {
          var sw=document.createElement('div'); sw.className='gt-f3-secw'; sw.id='gtStores'; q('.gt-f3-band').parentNode.insertBefore(sw,q('.gt-f3-band').nextSibling); sw.appendChild(sec);
          tile.setAttribute('role','button'); tile.setAttribute('aria-expanded','false'); tile.setAttribute('aria-controls','gtStores');
          var kick=function(){ try{ window.dispatchEvent(new Event('resize')); }catch(x){} };
          var setO=function(o){ sw.classList.toggle('open',o); tile.classList.toggle('open',o); tile.setAttribute('aria-expanded',o?'true':'false'); if(o){ kick(); setTimeout(kick,350); setTimeout(function(){ try{ q('.gt-f3-band').scrollIntoView({behavior:'smooth',block:'start'}); }catch(x){} },60); } };
          tile.addEventListener('click',function(e){ e.preventDefault(); setO(!sw.classList.contains('open')); });
          if(location.hash==='#branches') setO(true);
        }
      }
    }
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ setTimeout(build,0); }); else setTimeout(build,0);
    window.addEventListener('load',build);
  })();

/* product lists: cards built by the page's script get each product's word address and a photo description;
   picking a category in the filter opens that category's own address */
(function(){
  function fix(posts){
    try{
      var box=document.getElementById('posts-container'); if(!box) return;
      var map={}, i; posts=posts||[];
      for(i=0;i<posts.length;i++){ if(posts[i]&&posts[i].gt_url) map[posts[i].id]=posts[i].gt_url; }
      var cards=box.querySelectorAll('.product-card');
      for(i=0;i<cards.length;i++){
        var c=cards[i]; if(c.__gtu) continue;
        var h=c.querySelector('h4'), im=c.querySelector('.product-image img');
        if(im&&!im.getAttribute('alt')&&h) im.setAttribute('alt',h.textContent.replace(/\s+/g,' ').trim());
        var b=c.querySelector('[data-id]'), id=b&&b.getAttribute('data-id');
        if(id&&map[id]){ c.__gtu=1; if(window.__gtUrls) window.__gtUrls[id]=map[id]; var as=c.querySelectorAll('a[href*="/product/"]'); for(var a=0;a<as.length;a++) as[a].setAttribute('href',map[id]); }
      }
    }catch(e){}
  }
  function hook(){
    var f=window.displayPosts;
    if(typeof f!=='function'||f.__gt) return;
    var g=function(posts){ var r=f.apply(this,arguments); fix(posts); return r; };
    g.__gt=1; window.displayPosts=g;
  }
  function mark(){
    try{
      if(!document.querySelector('input.category_id')) return;
      var map=window.__gtCats?window.__gtCats():{}, here=location.pathname.replace(/\/+$/,''), id=null;
      for(var k in map){ if(map[k]===here){ id=k; break; } }
      if(!id) return;
      var inp=document.querySelector('input.category_id[data-id="'+id+'"]'); if(!inp) return;
      inp.checked=true; var g=inp.closest('.gt-sub-category'); if(g) g.style.display='block';
    }catch(e){}
  }
  hook();
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ hook(); mark(); }); else mark();
  document.addEventListener('click',function(e){
    var t=e.target; if(!t||t.tagName!=='INPUT'||!t.classList||!t.classList.contains('category_id')) return;
    var id=t.getAttribute('data-id')||t.value; if(!/^[0-9]+$/.test(String(id||''))) return;
    var to=(window.__gtCats?window.__gtCats():{})[id]; if(!to) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var q=''; try{ var ps=new URLSearchParams(location.search); ps.delete('category_id'); ps.delete('page'); q=ps.toString(); }catch(x){}
    location.href=to+(q?'?'+q:'');
  },true);
})();

/* product links that scripts build themselves (search suggestions, the cart): each one gets its word address */
(function(){
  if(!window.fetch||!window.MutationObserver) return;
  var map=window.__gtUrls=window.__gtUrls||{}, asked={}, timer=null;
  function idOf(a){ var m=(a.getAttribute('href')||'').match(/\/product\/(\d+)(?:[\/?#]|$)/); return m?m[1]:null; }
  function ask(ids){
    fetch('/gt/paths?ids='+ids.join(','),{headers:{'Accept':'application/json'},credentials:'same-origin'})
      .then(function(r){ return r.ok?r.json():{}; })
      .then(function(j){ var n=0; for(var k in j){ if(typeof j[k]==='string'){ map[k]=j[k]; n++; } } if(n) apply(); })
      .catch(function(){});
  }
  function apply(){
    try{
      var as=document.querySelectorAll('a[href*="/product/"]'), need=[];
      for(var i=0;i<as.length;i++){
        var id=idOf(as[i]); if(!id) continue;
        if(map[id]){ if(map[id].indexOf('/product/')!==0) as[i].setAttribute('href',map[id]); }
        else if(!asked[id]){ asked[id]=1; need.push(id); }
      }
      for(var s=0;s<need.length&&s<240;s+=60) ask(need.slice(s,s+60));
    }catch(e){}
  }
  function later(){ if(timer) return; timer=setTimeout(function(){ timer=null; apply(); },250); }
  try{ new MutationObserver(later).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
  later();
})();

/* sharing (2026-12-10): what the visitor sees can be sent to someone else and opens the same for them, signed in or not.
   1) In-page search kept the address of the page it was started from, so a shared link opened the home page.
      While search results are on screen the address is now the search page's own (/products?title=…), and it is put back
      when the search is cleared or closed. The page's canonical link follows it (iOS shares that one).
   2) The results get a "გაზიარება" button, and every found product a small share button of its own.
   3) The product page's share button: sends the product's own address; where the system share sheet is missing
      the link is copied and a short note is shown (no browser alert). */
(function(){
  if(window.__gtShare) return; window.__gtShare=1;
  var orig=null, canonEl=null, canonOld=null, canonMade=false, timer=null;
  function byId(id){ return document.getElementById(id); }
  function note(msg){
    try{ if(window.iziToast&&iziToast.show){ iziToast.show({message:msg,position:'bottomCenter',timeout:2600,close:false,progressBar:false}); return; } }catch(e){}
    try{
      var n=document.createElement('div'); n.className='gt-share-note'; n.setAttribute('role','status'); n.textContent=msg;
      document.body.appendChild(n); setTimeout(function(){ try{ n.parentNode.removeChild(n); }catch(e){} },2600);
    }catch(e){}
  }
  function copy(text){
    function done(){ note('ლინკი დაკოპირდა'); }
    function fb(){
      try{
        var t=document.createElement('textarea'); t.value=text; t.setAttribute('readonly',''); t.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(t); t.select(); try{ t.setSelectionRange(0,text.length); }catch(x){}
        var ok=false; try{ ok=document.execCommand('copy'); }catch(x){}
        document.body.removeChild(t);
        if(ok) done(); else { try{ window.prompt('დააკოპირეთ ლინკი:',text); }catch(x){} }
      }catch(e){}
    }
    try{ if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done,fb); return; } }catch(e){}
    fb();
  }
  function share(url,title){
    if(!url) return;
    try{ url=new URL(url,location.href).href; }catch(e){}
    try{
      if(navigator.share){
        var p=navigator.share({title:title||document.title,url:url});
        if(p&&p.then) p.then(function(){},function(err){ if(!err||err.name!=='AbortError') copy(url); });
        return;
      }
    }catch(e){}
    copy(url);
  }
  window.gtShare=share;

  /* ---- 1. the address follows the search ---- */
  function field(id){ var el=byId(id); return el?String(el.value==null?'':el.value).trim():''; }
  function searchUrl(){
    var parts=[], add=function(k,v){ if(v!=='') parts.push(k+'='+encodeURIComponent(v)); };
    add('title',field('mobileSearchInput')); add('category_id',field('mobileCategory')); add('price_min',field('mobilePriceMin')); add('price_max',field('mobilePriceMax'));
    return parts.length?location.origin+'/products?'+parts.join('&'):null;
  }
  function resultsOn(){
    var res=byId('mobileSearchResults'); if(!res||!res.children.length) return false;
    var dlg=byId('catalogDialog'); if(dlg&&dlg.tagName==='DIALOG'&&!dlg.open) return false;
    return true;
  }
  function setCanon(url){
    try{
      if(!canonEl){
        canonEl=document.querySelector('link[rel="canonical"]');
        if(canonEl) canonOld=canonEl.getAttribute('href');
        else { canonEl=document.createElement('link'); canonEl.setAttribute('rel','canonical'); canonMade=true; (document.head||document.documentElement).appendChild(canonEl); }
      }
      canonEl.setAttribute('href',url);
    }catch(e){}
  }
  function restoreCanon(){
    try{
      if(!canonEl) return;
      if(canonMade){ if(canonEl.parentNode) canonEl.parentNode.removeChild(canonEl); }
      else if(canonOld!=null) canonEl.setAttribute('href',canonOld);
    }catch(e){}
    canonEl=null; canonOld=null; canonMade=false;
  }
  function restore(){
    if(orig===null) return;
    try{ history.replaceState(history.state,'',orig); }catch(e){}
    orig=null; restoreCanon();
  }
  function sync(){
    var url=resultsOn()?searchUrl():null;
    if(url){
      if(orig===null) orig=location.href;
      if(location.href!==url){ try{ history.replaceState(history.state,'',url); }catch(e){ orig=null; return; } }
      setCanon(url);
    }else restore();
    buttons(!!url);
  }
  /* ---- 2. share buttons in the results ---- */
  function icon(){ var i=document.createElement('i'); i.className='bi bi-share'; i.setAttribute('aria-hidden','true'); return i; }
  function buttons(on){
    try{
      var res=byId('mobileSearchResults'), st=byId('catalogStatus'), row=byId('gtShareRow');
      if(!on||!res){
        if(row&&row.parentNode){ if(st&&st.parentNode===row) row.parentNode.insertBefore(st,row); row.parentNode.removeChild(row); }
        return;
      }
      if(!row){
        row=document.createElement('div'); row.id='gtShareRow'; row.className='gt-share-row';
        var b=document.createElement('button'); b.type='button'; b.className='gt-share-search'; b.appendChild(icon());
        var s=document.createElement('span'); s.textContent='გაზიარება'; b.appendChild(s);
        b.setAttribute('aria-label','ძიების შედეგების გაზიარება');
        b.addEventListener('click',function(){ var t=field('mobileSearchInput'); share(searchUrl()||location.href,(t?'ძიება: '+t+' | ':'')+'Giftoy.ge'); });
        row.appendChild(b);
      }
      /* the count and the button share one line: the count's own element moves into the row and back */
      if(!row.parentNode&&res.parentNode) res.parentNode.insertBefore(row,(st&&st.parentNode===res.parentNode)?st:res);
      if(st&&st.parentNode!==row&&row.parentNode) row.insertBefore(st,row.firstChild);
      var cards=res.querySelectorAll('.catalog-card');
      for(var i=0;i<cards.length;i++){
        if(cards[i].querySelector('.gt-share-card')) continue;
        var a=cards[i].querySelector('a[href]'); if(!a) continue;
        var c=document.createElement('button'); c.type='button'; c.className='gt-share-card'; c.appendChild(icon());
        c.setAttribute('aria-label',(a.getAttribute('title')||'პროდუქტი')+' — გაზიარება');
        c.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); var l=this.parentNode.querySelector('a[href]'); if(l) share(l.href,(l.getAttribute('title')||'')+' | Giftoy.ge'); });
        cards[i].appendChild(c);
      }
    }catch(e){}
  }
  function later(){ if(timer) return; timer=setTimeout(function(){ timer=null; sync(); },120); }
  function start(){
    try{
      var st=document.createElement('style'); st.id='gt-share-css'; st.textContent=
        '.gt-share-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 12px}.gt-share-row .catalog-status{margin:0!important;flex:1 1 auto;min-width:0}'+
        '.gt-share-search{display:inline-flex;align-items:center;gap:7px;flex:none;min-height:38px;padding:0 13px;border:1px solid #d9cfe2;border-radius:12px;background:#fff;color:#451952;font:inherit;font-size:14px;font-weight:700;cursor:pointer}'+
        '.gt-share-search:active,.gt-share-card:active{transform:scale(.96)}'+
        '#mobileSearchResults .catalog-card .gt-share-card{position:absolute;top:8px;right:8px;z-index:3;display:grid;place-items:center;width:38px;height:38px;padding:0;border:1px solid #e7e0ec;border-radius:50%;background:rgba(255,255,255,.94);color:#451952;font-size:16px;cursor:pointer;box-shadow:0 2px 6px rgba(69,25,82,.12)}'+
        '.gt-share-search:focus-visible,.gt-share-card:focus-visible{outline:2px solid #9b4217;outline-offset:2px}'+
        '.gt-share-note{position:fixed;left:50%;bottom:calc(92px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:100000;background:#2b1633;color:#fff;padding:10px 16px;border-radius:12px;font-size:14px;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:86vw;text-align:center}';
      (document.head||document.documentElement).appendChild(st);
    }catch(e){}
    var res=byId('mobileSearchResults');
    if(res&&window.MutationObserver){
      try{ new MutationObserver(later).observe(res,{childList:true}); }catch(e){}
      var dlg=byId('catalogDialog'); if(dlg&&dlg.tagName==='DIALOG') dlg.addEventListener('close',later);
      /* the catalogue page's own filters read the address: give them back the page's own one first */
      document.addEventListener('click',function(ev){ try{ if(orig!==null&&ev.target.closest&&ev.target.closest('.category_id')) restore(); }catch(e){} },true);
      document.addEventListener('focusout',function(ev){ try{ if(orig!==null&&ev.target&&(ev.target.id==='price_min'||ev.target.id==='price_max')) restore(); }catch(e){} },true);
      later();
    }
    /* ---- 3. product page ---- */
    document.addEventListener('click',function(ev){
      try{
        var b=ev.target.closest&&ev.target.closest('.gt-gallery-actions button'); if(!b||!b.querySelector('.bi-share')) return;
        ev.preventDefault(); ev.stopPropagation();
        var c=document.querySelector('link[rel="canonical"]'), u=(c&&c.getAttribute('href'))||location.href;
        share(u,document.title);
      }catch(e){}
    },true);
  }
  if(document.readyState==='complete') setTimeout(start,0); else window.addEventListener('load',function(){ setTimeout(start,0); });
})();

;(function(){/* 2026-12-10: მთავარ გვერდზე (შესულ მომხმარებელს) — ფასდაკლების ბარათი და რამდენი დაზოგა Giftoy-ში;
   კატეგორიის გვერდზე — ქვეკატეგორიების ჩამოსაშლელი სათაურის ქვემოთ. მონაცემი: /gt/card, /gt/cat-kids. */
  if(window.__gtCard) return; window.__gtCard=1;
  // მთავარზე ბარათი ყველაზე პირველი: მოთხოვნა და შტრიხკოდის ბიბლიოთეკა სკრიპტის გაშვებისთანავე იწყება
  var CP=null,CK='gt_card_v1';
  var DESK=false;try{DESK=window.matchMedia('(min-width:992px)').matches}catch(e){}
  if(location.pathname==='/'&&!DESK){try{CP=fetch('/gt/card?part=num',{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():null})}catch(e){}
    if(!window.JsBarcode&&!document.querySelector('script[data-gt-jsb]')){try{var jb=document.createElement('script');jb.src='https://cdn.jsdelivr.net/npm/jsbarcode@3.11.4/dist/JsBarcode.all.min.js';jb.setAttribute('data-gt-jsb','1');document.head.appendChild(jb)}catch(e){}}}
  var css='.gt-hc{max-width:1320px;margin:4px auto 18px;padding:0 12px;position:relative;z-index:1;clear:both}'+
  '.gt-hc-in{position:relative;overflow:hidden;border-radius:20px;padding:12px 12px 12px;color:#fff;background:linear-gradient(135deg,#3b1257 0%,#5e2a86 60%,#8a4fc0 100%);box-shadow:0 8px 22px rgba(59,18,87,.22)}'+
  '.gt-hc-h{display:flex;align-items:center;gap:8px;margin:0 2px 10px}.gt-hc-t{flex:1 1 auto;min-width:0;font-size:13px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gt-hc-t b{font-weight:800;font-size:14px}'+
  '.gt-hc-sh{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;border:0;border-radius:10px;background:rgba(255,255,255,.16);color:#fff;font:inherit;font-weight:700;font-size:13px;padding:6px 11px;cursor:pointer}'+
  '.gt-hc-g{display:grid;grid-template-columns:1fr;gap:8px}'+
  '.gt-hc-bc{background:#fff;border-radius:14px;padding:8px 14px;display:flex;align-items:center;justify-content:center;min-height:72px}.gt-hc-bc svg{width:100%;height:58px;display:block}'+
  '.gt-hc-st{display:grid;grid-template-columns:1fr 1fr;gap:8px}.gt-hc-sp{border-radius:14px;background:rgba(255,255,255,.14);color:#fff;padding:8px 12px;display:flex;flex-direction:column;justify-content:center}.gt-hc-sp small{font-size:12px;font-weight:700;opacity:.9}.gt-hc-sp b{font-size:19px;line-height:1.15;font-weight:900;white-space:nowrap}.gt-hc-sp em{font-style:normal;font-size:11px;opacity:.85}'+'.gt-hc-sv{border-radius:14px;background:#ff8c1a;color:#fff;padding:8px 12px;display:flex;flex-direction:column;justify-content:center;box-shadow:0 4px 12px rgba(255,140,26,.35)}'+
  '.gt-hc-sv small{font-size:12px;font-weight:700;opacity:.95}.gt-hc-sv b{font-size:21px;line-height:1.15;font-weight:900;white-space:nowrap}.gt-hc-sv em{font-style:normal;font-size:11px;opacity:.9}'+
  '.gt-hc-nonum{color:#2b1140;font-size:13px}.gt-hc-nonum a{color:#5e2a86;font-weight:800}'+
  '@media(min-width:560px){.gt-hc-g{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)}}'+'@media(min-width:768px){.gt-hc-in{padding:16px 18px;max-width:640px;margin:0 auto}.gt-hc-bc svg{height:70px}.gt-hc-sv b{font-size:26px}}'+
  '.gt-sk{margin:12px 0 4px}.gt-sk-b{display:inline-flex;align-items:center;gap:8px;border:1.5px solid #d9cfe6;background:#fff;color:#3b1257;border-radius:14px;padding:10px 16px;font:inherit;font-weight:700;font-size:15px;cursor:pointer}'+
  '.gt-sk-b i{transition:transform .15s;font-style:normal}.gt-sk.open .gt-sk-b i{transform:rotate(180deg)}'+
  '.gt-sk-w{display:none;margin-top:10px;border:1px solid #e6dcf2;border-radius:16px;background:#fff;padding:10px}.gt-sk.open .gt-sk-w{display:block}'+'.gt-sk-q{width:100%;box-sizing:border-box;border:1.5px solid #d9cfe6;border-radius:12px;padding:9px 12px;font:inherit;font-size:15px;margin-bottom:10px;outline:0}.gt-sk-q:focus{border-color:#5e2a86}'+'.gt-sk-p{display:flex;flex-wrap:wrap;gap:8px;max-height:280px;overflow-y:auto;-webkit-overflow-scrolling:touch}.gt-sk-p a.hid{display:none}.gt-sk-e{color:#8a7a9e;font-size:14px;padding:4px}'+
  '.gt-sk-p a{display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border-radius:999px;background:#f3eef9;color:#3b1257;text-decoration:none;font-size:14px;border:1px solid #e6dcf2}'+
  '.gt-sk-p a small{color:#8a7a9e;font-size:12px}.gt-sk-p a.on{background:#5e2a86;color:#fff;border-color:#5e2a86}.gt-sk-p a.on small{color:#e7d9f5}';
  css+='html body .product-card .prices .gt-pct,html body .gt-product-page .gt-pct{display:inline-flex!important;align-items:center!important;padding:5px 10px!important;border-radius:999px!important;background:linear-gradient(135deg,#ff8c1a 0%,#e8333a 100%)!important;color:#fff!important;font:800 14px/1 FiraGo,"Noto Sans Georgian",system-ui,sans-serif!important;letter-spacing:.2px!important;box-shadow:0 4px 12px rgba(232,51,58,.35)!important;border:2px solid #fff!important;-webkit-text-stroke:0!important}html body .product-card .prices .gt-pct{position:static!important;order:9!important;align-self:center!important;margin:2px 0 0 0!important;top:auto!important;left:auto!important;padding:3px 8px!important;font-size:12px!important;box-shadow:0 2px 6px rgba(232,51,58,.3)!important;border-width:0!important}';
  css+='@media(max-width:991.98px){html body .mobile-bottom-nav{position:fixed!important;left:0!important;right:0!important;bottom:0!important;top:auto!important;-webkit-transform:translate3d(0,0,0)!important;transform:translate3d(0,0,0)!important;-webkit-backface-visibility:hidden;backface-visibility:hidden;will-change:transform;z-index:1030}}';
  css+='@media(min-width:992px){.gt-hc{display:none!important}}';
  try{var st=document.createElement('style');st.textContent=css;document.head.appendChild(st)}catch(e){}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function money(v){return (Math.round((+v||0)*100)/100).toFixed(2)+' ₾'}
  function bc(svg,num){var go=function(){try{window.JsBarcode(svg,num,{format:'CODE128',displayValue:false,height:60,width:2,margin:0,background:'#ffffff',lineColor:'#000000'});var W=parseFloat(svg.getAttribute('width'))||0,H=parseFloat(svg.getAttribute('height'))||0;if(W&&H){svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.removeAttribute('width');svg.removeAttribute('height')}}catch(e){}};
    if(window.JsBarcode){go();return}var pre=document.querySelector('script[data-gt-jsb]');if(pre){pre.addEventListener('load',go);var t=0,iv=setInterval(function(){if(window.JsBarcode||++t>100){clearInterval(iv);if(window.JsBarcode&&!svg.getAttribute('viewBox'))go()}},100);return}var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/jsbarcode@3.11.4/dist/JsBarcode.all.min.js';s.onload=go;document.head.appendChild(s)}
  function anchor(){var h=document.querySelector('h2.aqcat-title');if(!h){var hs=document.querySelectorAll('h2,h3');for(var i=0;i<hs.length;i++){if(hs[i].textContent.trim().indexOf('კატეგორიები')===0){h=hs[i];break}}}
    if(!h)return null;return h.closest('section')||h.closest('.container')||h.closest('.row')||h}
  function home(){if(location.pathname!=='/'||DESK||document.querySelector('.gt-hc'))return;
    var cached=null;try{cached=JSON.parse(sessionStorage.getItem(CK)||'null')}catch(e){}
    var draw=function(d){
      if(!d||!d.auth)return;var tries=0;(function put(){var a=anchor();if(!a){if(++tries<200)setTimeout(put,50);return}if(document.querySelector('.gt-hc'))return;
      var w=el('div','gt-hc'),inr=el('div','gt-hc-in');w.appendChild(inr);
      var hd=el('div','gt-hc-h'),t=el('div','gt-hc-t');t.appendChild(document.createTextNode('ფასდაკლების ბარათი'+(d.name?' · ':'')));if(d.name)t.appendChild(el('b',null,d.name));hd.appendChild(t);inr.appendChild(hd);
      if(d.num&&d.share){var sb=el('button','gt-hc-sh');sb.type='button';sb.appendChild(el('span',null,'⤴'));sb.appendChild(el('span',null,'გაზიარება'));hd.appendChild(sb);
        sb.addEventListener('click',function(){var lab=sb.lastChild,done=function(x){lab.textContent=x;setTimeout(function(){lab.textContent='გაზიარება'},1800)};
          if(navigator.share){navigator.share({title:'Giftoy ფასდაკლების ბარათი',text:'შენ ყიდულობ, მყიდველად მე ვითვლები 😄 სად და რა იყიდე, შეტყობინება მე მომდის. ნივთის შეცვლა გინდა ან დეტალები გაინტერესებს? ისევ მე გჭირდები! 💜 შენც დარეგისტრირდი 👇',url:d.share}).catch(function(){})}
          else{var fb=function(){try{var i=document.createElement('textarea');i.value='შენ ყიდულობ, მყიდველად მე ვითვლები 😄 სად და რა იყიდე, შეტყობინება მე მომდის. ნივთის შეცვლა გინდა ან დეტალები გაინტერესებს? ისევ მე გჭირდები! 💜 შენც დარეგისტრირდი 👇\n'+d.share;i.style.position='fixed';i.style.opacity='0';document.body.appendChild(i);i.select();document.execCommand('copy');i.remove();done('დაკოპირდა')}catch(x){}};
            if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText('შენ ყიდულობ, მყიდველად მე ვითვლები 😄 სად და რა იყიდე, შეტყობინება მე მომდის. ნივთის შეცვლა გინდა ან დეტალები გაინტერესებს? ისევ მე გჭირდები! 💜 შენც დარეგისტრირდი 👇\n'+d.share).then(function(){done('დაკოპირდა')},fb);else fb()}})}
      var g=el('div','gt-hc-g');inr.appendChild(g);var cb=el('div','gt-hc-bc');g.appendChild(cb);
      if(d.num){var sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('role','img');sv.setAttribute('aria-label','ბარათის შტრიხკოდი');sv.setAttribute('preserveAspectRatio','none');cb.appendChild(sv);bc(sv,d.num)}
      else{var nn=el('div','gt-hc-nonum','ბარათისთვის პროფილში შეავსე პირადი ნომერი. ');var ln=el('a',null,'შევსება');ln.href='/user/profile';nn.appendChild(ln);cb.appendChild(nn)}
      var stt=el('div','gt-hc-st');g.appendChild(stt);
      var sp=el('div','gt-hc-sp');stt.appendChild(sp);sp.appendChild(el('small',null,'დახარჯე'));var spB=el('b',null,'…');sp.appendChild(spB);var spE=el('em',null,' ');sp.appendChild(spE);
      var s=el('div','gt-hc-sv');stt.appendChild(s);s.appendChild(el('small',null,'დაზოგე'));var svB=el('b',null,'…');s.appendChild(svB);var svE=el('em',null,' ');s.appendChild(svE);
      fetch('/gt/card',{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():null}).then(function(t){if(!t||!t.auth)return;
        spB.textContent=money(t.spent);spE.textContent=(t.orders||0)+' გადახდილი შეკვეთა';svB.textContent=money(t.saved);
        svE.textContent=t.spent>0&&t.saved>0?('≈'+Math.round(t.saved/(t.spent+t.saved)*100)+'% ნაკლები'):'ფასდაკლებით'}).catch(function(){});
      a.parentNode.insertBefore(w,a)})()};
    if(cached&&cached.auth)draw(cached);
    (CP||fetch('/gt/card?part=num',{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():null})).then(function(d){
      try{if(d&&d.auth)sessionStorage.setItem(CK,JSON.stringify(d));else sessionStorage.removeItem(CK)}catch(e){}
      if(!d||!d.auth){var o=document.querySelector('.gt-hc');if(o)o.remove();return}
      if(!cached||cached.num!==d.num){var o2=document.querySelector('.gt-hc');if(o2)o2.remove()}draw(d)}).catch(function(){})}
  function kids(){var hero=document.querySelector('.aq-category-hero');if(!hero||hero.querySelector('.gt-sk'))return;
    fetch('/gt/cat-kids?path='+encodeURIComponent(location.pathname),{credentials:'same-origin',headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():null}).then(function(d){
      if(!d||!d.main||!d.kids||!d.kids.length||hero.querySelector('.gt-sk'))return;
      var w=el('div','gt-sk'),b=el('button','gt-sk-b');b.type='button';b.appendChild(el('span',null,'ქვეკატეგორიები ('+d.kids.filter(function(k){return k&&String(k.title||'').trim()}).length+')'));b.appendChild(el('i',null,'▾'));w.appendChild(b);
      var ww=el('div','gt-sk-w');w.appendChild(ww);var ks=d.kids.filter(function(k){return k&&String(k.title||'').trim()});if(ks.length>10){var q=el('input','gt-sk-q');q.type='search';q.placeholder='ქვეკატეგორიის ძებნა';ww.appendChild(q)}var p=el('div','gt-sk-p');ww.appendChild(p);
      var add=function(t,h,n,on){var a=el('a',on?'on':null);a.href=h;a.appendChild(document.createTextNode(t));if(n)a.appendChild(el('small',null,String(n)));p.appendChild(a)};
      add('ყველა',d.main.path,d.main.n,!d.cur);ks.forEach(function(k){add(k.title,k.path,k.n,d.cur===k.path)});if(q){var em=el('div','gt-sk-e','ვერ მოიძებნა');em.style.display='none';p.appendChild(em);q.addEventListener('input',function(){var v=q.value.trim().toLowerCase(),n=0;[].forEach.call(p.querySelectorAll('a'),function(a,i){var hit=!v||a.firstChild.nodeValue.toLowerCase().indexOf(v)>-1;if(i===0&&v)hit=false;a.classList.toggle('hid',!hit);if(hit)n++});em.style.display=n?'none':''})}
      b.addEventListener('click',function(){w.classList.toggle('open')});
      var c=hero.querySelector('.container')||hero,h1=c.querySelector('h1');if(h1&&h1.parentNode===c)c.insertBefore(w,h1.nextSibling);else c.appendChild(w)}).catch(function(){})}
  home();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',kids);else kids();
})();

;(function(){/* 2026-12-11: ქვედა მენიუ (.mobile-bottom-nav) iPhone-ზე (iOS 26 Safari) სქროლვისას შუა ეკრანზე ადიოდა.
   Safari-ის ცნობილი ხარვეზი: კლავიატურის დახურვის შემდეგ ხილული ეკრანის ათვლა (visualViewport) ადგილზე აღარ ბრუნდება.
   აქ მენიუ ყოველ კადრში ხილული ეკრანის ქვედა კიდეს ებმის, კლავიატურის დახურვისას კი ათვლა თავიდან სწორდება. */
if(window.__gtNavFix)return;window.__gtNavFix=1;
var vv=window.visualViewport;if(!vv)return;
var last=null,raf=0;
try{var gs=document.createElement('style');gs.textContent='@media(max-width:991.98px){.mobile-bottom-nav::after{content:"";position:absolute;left:0;right:0;top:100%;height:160px;background:#fff;pointer-events:none}}';document.head.appendChild(gs)}catch(e){}
function nav(){return document.querySelector('.mobile-bottom-nav')}
function kbd(){var a=document.activeElement;return !!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&vv.height<window.innerHeight-120)}
function place(){raf=0;var n=nav();if(!n||window.innerWidth>=992)return;
 var d=kbd()?0:Math.round(vv.offsetTop+vv.height-window.innerHeight);if(d<2)d=0;/* 2026-12-19: მენიუ ზემოთ აღარ ადის (Safari-ის ზოლის დაკეცვა/გაშლისას ხტოდა და ქვეშ გვერდი ჩანდა) — მხოლოდ ქვემოთ სწორდება */
 if(d!==last){last=d;n.style.setProperty('transform','translate3d(0,'+d+'px,0)','important');n.style.setProperty('-webkit-transform','translate3d(0,'+d+'px,0)','important')}}
function soon(){if(!raf)raf=requestAnimationFrame(place)}
vv.addEventListener('resize',soon);vv.addEventListener('scroll',soon);addEventListener('scroll',soon,{passive:true});addEventListener('resize',soon);
addEventListener('touchend',function(){setTimeout(soon,50);setTimeout(soon,350)},{passive:true});
document.addEventListener('focusout',function(e){var t=e.target;if(!t||!/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))return;
 setTimeout(function(){try{var y=window.scrollY;window.scrollTo(window.scrollX,y+1);window.scrollTo(window.scrollX,y)}catch(x){}soon()},250);setTimeout(soon,700)},true);
addEventListener('pageshow',soon);setInterval(place,1000);soon();
})();
