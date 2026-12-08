/* account pages per mockup (orders, profile, password, contact): looks, labels and grouping only; forms, field names and links stay */
(function(){
  var A=true;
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
    if(fc){ var h=el('div','gt-ohead'), L=['შეკვეთა','თარიღი და დრო','გატანის ტიპი','გადახდა','სტატუსი','თანხა','']; for(var i=0;i<L.length;i++) h.appendChild(el('span',null,L[i])); w.insertBefore(h,fc); }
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
      else if(main.querySelector('.account-card')) base(main,null);
    }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go();
})();
