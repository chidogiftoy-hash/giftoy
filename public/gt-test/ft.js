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
        var bt=f.querySelector('.aq-footer-bottom>div:first-child'); if(bt) bt.textContent=bt.textContent.replace(/\s*—.*$/,'').trim();
        f.classList.add('gt-ft');
      }catch(e){}
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ft); else ft();
})();
