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
      var ci=title.indexOf(','), city=ci>0?title.slice(0,ci).trim():title, addr=ci>0?title.slice(ci+1).trim().replace(/\bN\s*(?=\d)/g,''):'';
      var phone='', hours=[], ps=c.querySelectorAll('p');
      for(var q=0;q<ps.length;q++){ var tx=ps[q].textContent.replace(/\s+/g,' ').trim(); if(ps[q].querySelector('.bi-telephone')) phone=tx; else if(ps[q].querySelector('.bi-clock')) hours.push(tx); }
      var times=hours.map(function(x){ return (x.match(/\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/)||[''])[0].replace(/\s*-\s*/,'–'); });
      var hrs=(hours.length>1&&times[0]&&times.every(function(x){ return x===times[0]; }))?('ყოველდღე '+times[0]):hours.join(' · ');
      var av=c.querySelector('.gt-available'), avt=av?av.textContent.replace(/[●\s]+/g,' ').trim():'';
      var out=/არ არის|არაა|ამოიწურ/.test(avt);
      list.push({city:city,addr:addr,lat:m?parseFloat(m[1]):null,lng:m?parseFloat(m[2]):null,phone:phone,hrs:hrs,stock:out?'ამოიწურა':'მარაგშია',out:out,key:title});
    }
    if(!list.length) return;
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
      if(b.lat!=null&&b.lng!=null){ var g=el('a','gt-sm-golink'); g.href='https://www.google.com/maps?q='+b.lat+','+b.lng; g.target='_blank'; g.rel='noopener'; g.appendChild(ico('bi-map')); g.appendChild(el('span',null,'რუკაზე ნახვა')); inf.appendChild(g); }
      d.appendChild(inf); return d;
    }
    function select(i){
      if(i<0||i>=list.length) return; cur=i; var b=list[i];
      for(var k=0;k<items.length;k++){ var on=(k===i); items[k].classList.toggle('on',on); var ex=items[k].querySelector('.gt-sm-exp'); ex.textContent=''; if(on){ var d=detail(b,false); ex.appendChild(d); if(d.__map&&d.__map.clientWidth) tileMap(d.__map,b.lat,b.lng,15); } }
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
      var pin=el('span','gt-sm-pin'); pin.appendChild(ico('bi-geo-alt-fill')); row.appendChild(pin);
      var tx=el('div','gt-sm-txt'); tx.appendChild(el('b',null,b.city)); if(b.addr) tx.appendChild(el('span',null,b.addr)); tx.appendChild(chip(b)); row.appendChild(tx);
      row.appendChild(ico('bi-chevron-down gt-sm-chev'));
      row.addEventListener('click',function(){ select(i); });
      it.appendChild(row); it.appendChild(el('div','gt-sm-exp')); lst.appendChild(it); items.push(it);
    });
    left.appendChild(lst); left.appendChild(empty);
    inp.addEventListener('input',function(){
      var v=inp.value.trim().toLowerCase(), n=0;
      for(var k=0;k<items.length;k++){ var ok=!v||(list[k].city+' '+list[k].addr).toLowerCase().indexOf(v)>-1; items[k].style.display=ok?'':'none'; if(ok) n++; }
      empty.style.display=n?'none':'';
    });
    wrap.appendChild(left); wrap.appendChild(right); body.appendChild(wrap);
    var foot=el('div','gt-sm-foot'); foot.appendChild(mkChoose()); box.appendChild(foot);
    box.classList.add('gt-sm');
    function first(){
      var want=-1; try{ var sv=JSON.parse(localStorage.getItem('gt_branch')||'null'); if(sv) for(var k=0;k<list.length;k++) if(list[k].key===sv.key) want=k; }catch(e){}
      if(want<0) for(var j=0;j<list.length;j++){ if(list[j].lat!=null){ want=j; break; } }
      select(want<0?0:want);
    }
    var pk=document.querySelector('.gt-pickup'); if(pk) pk.addEventListener('click',function(){ setTimeout(first,60); });
    if(modal.classList.contains('active')) first();
    try{ var sv0=JSON.parse(localStorage.getItem('gt_branch')||'null'); if(sv0) for(var w=0;w<list.length;w++) if(list[w].key===sv0.key){ setTimeout(function(){ mark(sv0.city); },400); } }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
