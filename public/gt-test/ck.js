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
          var nc=s.querySelector('.modern-check'), nb=nc&&nc.querySelector('input[type="checkbox"]'), nl=nc&&nc.querySelector('label');
          if(nb&&nl){ nb.id=nb.id||'gtCkNews'; nl.htmlFor=nb.id; nl.textContent='მსურს სიახლეების მიღება'; } }
        else if(s.querySelector('.shipping-switch')){ if(t) t.textContent='მიღების მეთოდი'; }
        else if(s.querySelector('.payment-card')){ if(t) t.textContent='გადახდა'; }
      }
      if(em&&!em.getAttribute('placeholder')) em.setAttribute('placeholder','name@example.com');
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
      pg.classList.add('gt-ck');
    }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ck); else ck();
})();
