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
    }
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ setTimeout(build,0); }); else setTimeout(build,0);
    window.addEventListener('load',build);
  })();
