(function(){
  'use strict';
  const $=s=>window.chidoDemandRoot.querySelector(s);
  const outlines={
    store:'M3 10 5 4h14l2 6 M4 12v8h16v-8 M3 10c0 3 4.5 3 4.5 0 0 3 4.5 3 4.5 0 0 3 4.5 3 4.5 0 0 3 4.5 3 4.5 0 M9 20v-5h5v5',
    chart:'M4 4v16h17 M8 16v-5m5 5V6m5 10v-7', globe:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M3 12h18 M12 3c5 4 5 14 0 18-5-4-5-14 0-18Z',
    calendar:'M4 5h16v16H4z M8 3v5m8-5v5M4 11h16',plus:'M12 5v14M5 12h14', next:'m9 6 6 6-6 6',prev:'m15 6-6 6 6 6',close:'m6 6 12 12m0-12L6 18',chevron:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',
    list:'M9 6h12M9 12h12M9 18h12 M3 6h1m-1 6h1m-1 6h1',box:'m3 7 9-5 9 5-9 5-9-5Zm0 0v10l9 5 9-5V7m-9 5v10M7.5 4.5l9 5',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',filter:'M3 6h6m4 0h8M3 12h11m4 0h3M3 18h3m4 0h11 M9 4v4m5 2v4m-8 2v4',
    people:'M12 7a3.2 3.2 0 1 1-6.4 0A3.2 3.2 0 0 1 12 7 M2.5 20v-2c0-5.8 13-5.8 13 0v2M16 4a3 3 0 0 1 0 6m2 4c2 .6 3.5 2 3.5 4v2',
    pin:'M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
    history:'M3 9a9 9 0 1 1 1.1 8.8M3 4v5h5m4-2v6l3 2',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 6v6l3 2',
    check:'m4 12 5 5L20 6',chat:'M20 4H4v13h4v4l5-4h7V4Z M7 9h10m-10 4h6',
    bot:'M4 8h16v12H4z M12 8V4m-2 0h4 M8 12h1m6 0h1m-7 4h6',trend:'m3 16 6-6 4 4 8-9m-6 0h6v6',bag:'M4 8h16l-1 13H5L4 8Z M8.5 9V6a3.5 3.5 0 0 1 7 0v3',
    info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 11v5m0-9v1',edit:'M4 16V20h4L20 8l-4-4L4 16Z M13 7l4 4',arrow:'M4 12h15m-6-6 6 6-6 6',copy:'M8 8h12v13H8z M5 16H3V3h12v2'
  };
  outlines.package=outlines.box;
  function icon(name,size=18){return '<svg aria-hidden="true" viewBox="0 0 24 24" width="'+Number(size)+'" height="'+Number(size)+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+(outlines[name]||outlines.list)+'"/></svg>'}
  function esc(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
  const s={view:'stores',anchor:Demand.today,unit:'week',custom:null};
  let periodChosen=false;
  const currentRange=()=>s.unit==='custom'?s.custom:Demand.range(s.anchor,s.unit);
  const months=['იან','თებ','მარ','აპრ','მაი','ივნ','ივლ','აგვ','სექ','ოქტ','ნოე','დეკ'];
  function fmt(date,year=false){const [y,m,d]=date.split('-').map(Number);return d+' '+months[m-1]+(year?', '+y:'');}
  function periodName(r){return r.start===r.end?fmt(r.start,true):fmt(r.start,r.start.slice(0,4)!==r.end.slice(0,4))+' – '+fmt(r.end,true);}
  let focusBefore=null, noticeTimer;
  const dialog=$('#dialog'),body=$('#modal-body');
  function modal(title,html){if(!dialog.open)focusBefore=window.chidoDemandRoot.activeElement;$('#dialog-title').textContent=title;body.innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0;$('#dismiss').focus({preventScroll:true});return body;}
  function close(){if(dialog.open)dialog.close();}
  dialog.addEventListener('close',()=>{if(!dialog.open){if(location.hash.startsWith('#analytics/'))history.replaceState(null,'','#analytics');if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});}});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();}});
  function toast(text){const n=$('#notice');n.textContent=text;n.classList.add('on');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.classList.remove('on'),2700);}
  function render(productId){
    const st=s.view==='stores';
    const nav=$('.workspace-nav'), strip=$('.period-strip'), manage=$('.demo-button');
    nav.querySelector('.an-toolbar')?.remove();     nav.classList.toggle('analytics-head',!st);
    if(st){nav.append(manage);$('#view').before(strip);}else{nav.append(strip);$('#view').after(manage);}

    if(!periodChosen) s.unit=st?'week':'month';
    const r=currentRange();
    $('#page-name').textContent=st?'მაღაზიის მოთხოვნები':'საერთო ანალიზი';
    $('#page-intro').textContent=st?'რა ითხოვა მომხმარებელმა და მივიდა თუ არა ნივთი ფილიალში.':'როგორ იცვლება პროდუქტის მოთხოვნა მაღაზიებსა და ინტერნეტში.';
    document.title=$('#page-name').textContent+' · Giftoy';
    $('#add-btn').hidden=!st;$('#to-stores').toggleAttribute('data-on',st);
    for(const [id,on] of [['#to-stores',st],['#to-analytics',!st]]){if(on)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current');}
    for(const b of window.chidoDemandRoot.querySelectorAll('[data-unit]'))b.setAttribute('aria-pressed',b.dataset.unit===s.unit?'true':'false');
    $('#period-label').textContent=periodName(r);
    $('#next').disabled=r.end>=Demand.today;
    if(st)StoreView.render(productId);else AnalysisView.render(productId);
  }
  function go(view,productId){if(!['stores','analytics'].includes(view))return;close();const hash='#'+view+(productId?'/'+encodeURIComponent(productId):'');if(location.hash!==hash)history.pushState(null,'',hash);s.view=view;render(productId);window.scrollTo(0,0);}
  function readRoute(){close();const [v,...p]=location.hash.slice(1).split('/');if(v==='view'){$('#view').focus();return;}s.view=v==='stores'?'stores':'analytics';let product;try{if(p.length)product=decodeURIComponent(p.join('/'));}catch{}render(product);}
  function setPeriod(unit,anchor) {
    if(unit==='custom') {
      const length=s.custom.days;
      return selectCustom(Demand.shift(anchor,'day',1-length),anchor);
    }
    if(!['day','week','month'].includes(unit) || !/^\d{4}-\d{2}-\d{2}$/.test(anchor) || anchor>Demand.today) return;
    periodChosen=true;s.unit=unit;s.anchor=anchor;close();render();
  }
  function selectCustom(start,end) {
    s.custom=Demand.customRange(start,end);
    periodChosen=true;s.unit='custom';s.anchor=end;close();render();
  }
  function openRangeForm() {
    const r=currentRange();
    modal('პერიოდის არჩევა','<form class="date-form"><label><span>თარიღიდან</span><input required name="start" type="date" min="2000-01-01" max="'+Demand.today+'" value="'+r.start+'"></label>'+
      '<label><span>თარიღამდე</span><input required name="end" type="date" min="'+r.start+'" max="'+Demand.today+'" value="'+r.through+'"></label>'+
      '<button class="primary" type="submit">ჩვენება</button></form>');
    const form=body.querySelector('form');
    form.elements.start.oninput=()=>{form.elements.end.min=form.elements.start.value;};
    form.onsubmit=e=>{e.preventDefault();selectCustom(form.elements.start.value,form.elements.end.value);};
  }
  function jump(n) {
    if(s.unit==='custom') {
      const r=s.custom;
      let end=Demand.shift(r.end,'day',n*r.days);
      if(end>Demand.today) end=Demand.today;
      selectCustom(Demand.shift(end,'day',1-r.days),end);
      return;
    }
    let anchor=Demand.shift(s.anchor,s.unit,n);
    if(anchor>Demand.today)anchor=Demand.today;
    setPeriod(s.unit,anchor);
  }
  function inventoryPhoto(id) {
    const p=Demand.product(id);
    const image=p?.skus.map(sku=>Demand.catalog[sku]?.photo).find(Boolean);
    return image ? '<img class="di-photo" src="'+esc(image)+'" loading="lazy" alt="">' : '';
  }
  function inventoryName(id,name) {
    const p=Demand.product(id);
    const hint=p?.byWords || p?.skus.length>1 ? '<small>სახელით მოძებნილი · '+p.skus.length+' ვარიანტი</small>' : '';
    return inventoryPhoto(id)+'<span>'+esc(name)+hint+'</span>';
  }
  function catalogAction(id) {
    const p=Demand.product(id);
    if (!p?.skus.length) return '';
    const location=id=>Demand.branches.find(b=>b.id===id)?.name || id;
    const items=p.skus.map(sku=>{
      const v=Demand.catalog[sku];
      const branches=Object.entries(v.balances).sort((a,b)=>b[1]-a[1]).map(([b,q])=>
        '<div class="di-line"><span>'+esc(location(b))+'</span><b>'+esc(q)+' ც.</b></div>').join('');
      return '<details class="di-variant"><summary>'+(v.photo?'<img class="di-photo" src="'+esc(v.photo)+'" loading="lazy" alt="">':'')+
        '<span>'+esc(v.name)+'<small>კოდი '+esc(v.code || sku)+'</small></span><b>'+esc(v.total)+' ც.</b></summary>'+
        (branches || '<p>ამ პროდუქტზე დადებითი ნაშთი არ ფიქსირდება.</p>')+'</details>';
    }).join('');
    return '<details class="an-day-detail di-catalog" open><summary>კატალოგის პროდუქტები · '+p.skus.length+'</summary>'+items+'</details>';
  }
  function transferHistory(id,start,end,branch) {
    const date=t=>t?.slice(0,10);
    const list=Demand.transfers(id).filter(m=>(!branch || m.to===branch || m.from===branch) &&
      [m.ordered,m.prepared,m.confirmed].some(t=>t && date(t)>=start && date(t)<=end));
    if(!list.length)return '';
    const location=id=>Demand.branches.find(b=>b.id===id)?.name || id;
    return '<details class="an-day-detail di-transfers"><summary>გადაწერები · '+list.length+'</summary>'+list.map(m=>{
      const status=m.status===1?'გაუქმებული':m.confirmed?'მიღება დადასტურებულია':m.prepared?'გამზადებული':'მიღება დაუდასტურებელია';
      return '<div class="di-transfer"><b>'+esc(Demand.catalog[m.sku]?.name)+'</b><div>'+esc(location(m.from))+' → '+esc(location(m.to))+'</div><small>№'+esc(m.number)+' · '+esc(m.ordered)+' · '+esc(status)+'</small><div>გადასაწერი '+esc(m.planned)+' ც.'+(m.status!==1 && m.confirmed && m.actual!=null?' · მიღებული '+esc(m.actual)+' ც. · '+esc(m.confirmed):'')+'</div></div>';
    }).join('')+'</details>';
  }
  window.UI={s,range:currentRange,esc,icon,modal,close,toast,go,catalogAction,inventoryName,transferHistory,setPeriod,body:$('#view'),fmt,refresh:()=>render()};
  for(const el of window.chidoDemandRoot.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon);
  $('#add-btn').addEventListener('click',()=>location.assign('?classic=1'));
  $('#dismiss').addEventListener('click',close);
  for(const a of window.chidoDemandRoot.querySelectorAll('.main-nav a'))a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();go(a.hash.slice(1));});
  for(const b of window.chidoDemandRoot.querySelectorAll('[data-unit]'))b.addEventListener('click',()=>b.dataset.unit==='custom'?openRangeForm():setPeriod(b.dataset.unit,Demand.today));
  $('#prev').addEventListener('click',()=>jump(-1));$('#next').addEventListener('click',()=>jump(1));
  $('#date-pick').addEventListener('click',()=>{if(s.unit==='custom'){openRangeForm();return;}modal('პერიოდის არჩევა','<form class="date-form"><label><span>თარიღი არჩეულ პერიოდში</span><input required name="date" type="date" min="2000-01-01" max="'+Demand.today+'" value="'+s.anchor+'"></label><button class="primary" type="submit">ჩვენება</button></form>');body.querySelector('form').onsubmit=e=>{e.preventDefault();setPeriod(s.unit,e.currentTarget.elements.date.value);};});
  window.addEventListener('popstate',readRoute);window.addEventListener('hashchange',readRoute);
  window.addEventListener('storage',()=>{if(!dialog.open)render();});
  readRoute();
})();
