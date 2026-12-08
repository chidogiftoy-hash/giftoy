(function(){
  function el(tag,cls,txt){ var e=document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e; }
  window.__gtc2=function(){
    var dr=document.querySelector('.gt-cart-drawer'); if(!dr) return;
    dr.classList.add('gt-c2');
    var hd=dr.querySelector('.gt-cart-header'), pg=dr.querySelector('.gt-cart-progress'), cl=hd&&hd.querySelector('.gt-cart-close');
    if(hd&&pg&&pg.parentNode!==hd) hd.insertBefore(pg,cl||null);
    var box=dr.querySelector('.cart-products');
    if(box&&!dr.querySelector('.gt-chead')){ var ch=el('div','gt-chead'); ch.appendChild(el('span',null,'ნივთი')); ch.appendChild(el('span',null,'რაოდენობა')); ch.appendChild(el('span',null,'ჯამი')); box.parentNode.insertBefore(ch,box); }
    var items=dr.querySelectorAll('.gt-cart-item');
    for(var k=0;k<items.length;k++){
      var it=items[k]; if(it.__gtc2) continue;
      var h=it.querySelector('h4'), sm=it.querySelector('small'), pr=it.querySelector('.gt-price'), q=it.querySelector('.gt-cqty'); if(!h||!q) continue; it.__gtc2=1;
      var sub=el('div','gt-csub'), m=sm?String(sm.textContent).split('·')[0].trim():'', qty=parseInt(q.getAttribute('data-qty'),10)||1, st=pr&&pr.querySelector('strong');
      if(m) sub.appendChild(el('span','gt-cs-m',m));
      if(qty>1&&st) sub.appendChild(el('span','gt-cs-p',st.textContent));
      h.parentNode.insertBefore(sub,h.nextSibling);
    }
  };
  window.__gtc2();
})();
