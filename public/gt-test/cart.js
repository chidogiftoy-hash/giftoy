/* cart drawer per mockup: name + code line, unit price, quantity stepper, line total, green total box */
(function(){
  function money(n){ return (Math.round(n*100)/100).toFixed(2)+' ₾'; }
  function num(t){ var m=String(t||'').replace(',','.').match(/\d+(\.\d+)?/); return m?parseFloat(m[0]):NaN; }
  function el(tag,cls,txt){ var e=document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e; }
  function deco(){
    var dr=document.querySelector('.gt-cart-drawer'); if(!dr) return;
    var tt=dr.querySelector('.gt-cart-title'); if(tt&&!tt.querySelector('.gt-cbag')){ var ic=el('i','bi bi-bag gt-cbag'); ic.setAttribute('aria-hidden','true'); tt.insertBefore(ic,tt.firstChild); }
    var pt=dr.querySelector('.gt-cart-progress-text'); if(pt&&/გააქტიურებულია/.test(pt.textContent)) pt.textContent='უფასო მიწოდება';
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
