(() => {
  'use strict';

  const sources = {all:'ყველა წყარო', store:'მაღაზია', online:'ინტერნეტი', search:'საიტის ძიება', chat:'ჩატი', bot:'ჩატბოტი'};
  const sourceIcons = {store:'store', search:'search', chat:'chat', bot:'bot'};
  const trends = {all:'ყველა ცვლილება', trend:'ტრენდული', up:'გაზრდილი მოთხოვნა', down:'შემცირებული მოთხოვნა', new:'ახალი მოთხოვნა', flat:'უცვლელი'};
  const state = {employee:'all', stock:'all', location:'all', source:'all', trend:'all', query:'', limit:100, historyLimit:10};
  const pageSize = 100;
  const root=window.chidoDemandRoot;
  const snapshotKey='giftoy-demand-analysis-position';
  let resume=null;
  try {
    const saved=JSON.parse(sessionStorage.getItem(snapshotKey));
    sessionStorage.removeItem(snapshotKey);
    if(performance.getEntriesByType('navigation')[0]?.type==='reload' && saved?.url===location.href) resume=saved;
  } catch {}
  function sectionKey(section) {
    const labels=[];
    while(section) {
      labels.unshift(section.id || section.querySelector(':scope > summary')?.textContent.trim());
      section=section.parentElement.closest('details');
    }
    return JSON.stringify(labels);
  }
  window.addEventListener('pagehide',()=>{
    if(!root.querySelector('.an-view') || UI.s.view!=='analytics') return;
    const sections=Array.from(root.querySelectorAll('#view details'),d=>[sectionKey(d),d.open]);
    const product=root.querySelector('[data-an-product][aria-expanded="true"]')?.dataset.anProduct;
    try {
      sessionStorage.setItem(snapshotKey,JSON.stringify({url:location.href,filters:state,product,sections,
        filtersOpen:!root.querySelector('#an-extra')?.hidden,scroll:window.scrollY,
        unit:UI.s.unit,anchor:UI.s.anchor,custom:UI.s.custom}));
    } catch {}
  });
  const n = value => Number(value).toLocaleString('ka-GE', {maximumFractionDigits:1});
  const esc = value => window.UI.esc(String(value ?? ''));
  const icon = (name, size=17) => window.UI.icon(name,size);
  const day = date => {
    if (!date) return '—';
    const [y,m,d] = date.split('-');
    const months = ['იან','თებ','მარ','აპრ','მაი','ივნ','ივლ','აგვ','სექ','ოქტ','ნოე','დეკ'];
    return Number(d)+' '+months[Number(m)-1];
  };
  const span = (from,to) => {
    if (to < from) return '—';
    if (from===to) return day(from)+' '+from.slice(0,4);
    if (from.slice(0,7)===to.slice(0,7)) return Number(from.slice(-2))+'–'+day(to)+' '+to.slice(0,4);
    return day(from)+(from.slice(0,4)!==to.slice(0,4)?' '+from.slice(0,4):'')+' – '+day(to)+' '+to.slice(0,4);
  };
  function includesSource(actual, wanted) {
    return wanted==='all' || (wanted==='online' ? actual!=='store' : actual===wanted);
  }
  function increasingFast(row) {
    const repeated = UI.s.unit==='day' || row.series.filter(point=>point.count>0).length>=2;
    return repeated && row.previous>0 && row.current>=4 && row.delta>=2 && row.pct>=50;
  }
  function matchesTrend(row) {
    switch(state.trend) {
      case 'trend': return increasingFast(row);
      case 'up': return row.delta>0;
      case 'down': return row.delta<0;
      case 'new': return row.current>0 && row.previous===0;
      case 'flat': return row.current===row.previous;
      default: return true;
    }
  }
  function change(row) {
    const variation = row.delta;
    if (!variation) return '<span class="an-change even">0 <small>'+(row.previous?'0%':'—')+'</small></span>';
    const direction = variation>0 ? '+' : '−';
    const percent = row.previous ? direction+n(Math.abs(row.pct))+'%' : 'ახალი';
    return '<span class="an-change '+(variation>0?'rise':'fall')+'">'+direction+n(Math.abs(variation))+' <small>'+percent+'</small></span>';
  }
  function optionList(options,selected) {
    return Object.entries(options).map(([k,v])=>'<option value="'+k+'"'+(k===selected?' selected':'')+'>'+esc(v)+'</option>').join('');
  }
  function periodCaption(range) {
    const unitName = {day:'დღესთან',week:'7 დღესთან',month:'30 დღესთან'}[UI.s.unit] || 'პერიოდთან';
    const clipped = range.through<range.end;
    return '<div class="an-comp">'+icon('calendar',16)+'<span><b>'+span(range.start,range.through)+'</b> · წინა '+unitName+' შედარება <b>'+span(range.prevStart,range.prevEnd)+'</b>'+(clipped?' · გასული დღეების მიხედვით':'')+'</span></div>';
  }
  function sourcesTotal(rows) {
    const totals={store:0, search:0, chat:0, bot:0};
    for (const row of rows) for(const k in totals) totals[k]+=row.counts[k] || 0;
    return {...totals,online:totals.search+totals.chat+totals.bot};
  }
  function summary(totals) {
    const total=totals.store+totals.online;
    const meter=total ? (100*totals.store/total) : 0;
    return '<div class="an-kpis">'+
      '<div class="an-kpi an-total"><div class="an-kl">'+icon('list')+'სულ მოთხოვნა</div><b>'+n(total)+'</b><div class="an-meter" aria-hidden="true"><i style="width:'+meter+'%"></i></div></div>'+
      '<div class="an-kpi"><div class="an-kl">'+icon('store')+'მაღაზიებში</div><b>'+n(totals.store)+'</b><small>თანამშრომლების მიერ ჩაწერილი</small></div>'+
      '<div class="an-kpi"><div class="an-kl">'+icon('globe')+'ინტერნეტში</div><b>'+n(totals.online)+'</b><small>ძიება '+n(totals.search)+'<i>·</i>ჩატი '+n(totals.chat)+'<i>·</i>ჩატბოტი '+n(totals.bot)+'</small></div></div>';
  }
  function stockCount(known,unknown,total) {
    if (!total || unknown===total) {
      const label=total?'ნაშთი უცნობია':'მომთხოვნი ობიექტი არ ყოფილა';
      return '<span class="an-stock-missing" title="'+label+'"><span aria-hidden="true">—</span><span class="an-row-sr">'+label+'</span></span>';
    }
    if (unknown) {
      const label=n(known)+' ობიექტში დადასტურებულია, '+n(unknown)+' ობიექტის ნაშთი უცნობია';
      return '<span title="'+label+'"><span aria-hidden="true">'+n(known)+'–'+n(known+unknown)+'</span><span class="an-row-sr">'+label+'</span></span>';
    }
    return n(known);
  }
  function stockUnits(network) {
    if (!network.unknownNow) return n(network.knownStockUnits);
    const unknown = n(network.unknownNow)+' ობიექტის ნაშთი უცნობია';
    if (!network.knownStockUnits) {
      return '<span class="an-stock-missing" title="'+unknown+'"><span aria-hidden="true">—</span><span class="an-row-sr">'+unknown+'</span></span>';
    }
    return '<span title="'+unknown+'">≥'+n(network.knownStockUnits)+'</span>';
  }
  function metric(key,value,label,kind='') {
    return '<button type="button" class="an-value '+kind+'" data-metric="'+key+'" aria-label="'+label+'"><span class="an-mobile-metric" aria-hidden="true">'+label+'</span>'+value+'</button>';
  }  function refillCount(cohort) {
    if (!cohort) return '—';
    const known=cohort.refilledFromEmpty,unknown=cohort.unknownRefill;
    if (!unknown) return n(known);
    if (unknown===cohort.requested) return '—';
    return n(known)+'–'+n(known+unknown);
  }
  function pairedHeader(title,subtitle,kind='') {
    return '<th scope="col"><span class="an-metric-label">'+title+'<small class="an-pair-note '+kind+'">'+subtitle+'</small></span></th>';
  }
  function productTable(rows,range) {
    const cohorts=Demand.branchCoverage(range);
    const requests=row=>cohorts.get(row.productId)?.requested || 0;
    rows.sort((a,b)=>b.current-a.current || requests(b)-requests(a));
    const body=rows.slice(0,state.limit).map(row=>{
      const cohort=row.cohort || cohorts.get(row.productId);
      const requested=cohort?.requested || 0;
      const network=Demand.networkStock(row.productId);
      const had=stockCount(cohort?.had,cohort?.unknownAt,requested);
      const lacked=stockCount(cohort?.lacked,cohort?.unknownAt,requested);
      const empty=stockCount(network.total-network.hasNow-network.unknownNow,network.unknownNow,network.total);
      const id=esc(row.productId);
      return '<tr class="an-stock-row" data-an-row="'+id+'"><th scope="row"><button class="an-stock-product" type="button" data-an-product="'+id+'" aria-haspopup="dialog">'+
        UI.inventoryName(row.productId,row.name)+(row.kind==='new'?'<small class=an-tag>ახალი პროდუქტის მოთხოვნა</small>':'')+'</button></th>'+
        '<td class="an-requests-cell">'+metric('requests',n(row.current),'რამდენჯერ მოითხოვეს')+'</td>'+
        '<td>'+metric('stores',n(requested),'მომთხოვნი ობიექტები')+'</td><td>'+metric('held',had,'მოთხოვნისას ჰქონდა','an-red')+'</td>'+
        '<td>'+metric('available',stockCount(network.hasNow,network.unknownNow,network.total),'სად გვაქვს მარაგი')+'</td><td>'+metric('empty',empty,'ახლა არ აქვს','an-red')+'</td>'+
        '<td>'+metric('units',stockUnits(network),'მარაგი ობიექტების მიხედვით')+'</td></tr>';
    }).join('');
    return '<style>.an-combined thead .an-metric-label{display:inline-flex;box-sizing:border-box;min-height:44px;width:96%;max-width:145px;align-items:center;justify-content:center;flex-direction:column;gap:2px;padding:5px 2px;border:1px solid #d7cadd;border-radius:12px;background:#f7f2fa;color:#41284d;line-height:1.2}.an-combined thead .an-metric-label small{margin:0}@media(hover:hover){.an-combined thead .an-metric-label:hover{background:#e9def0;border-color:#ad94b9}}.an-combined tr.an-stock-row>td>b,.an-combined tr.an-stock-row>td>small.an-pair-note{display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:fit-content;min-width:min(100%,3.6em);max-width:100%;min-height:27px;margin:2px auto;padding:2px 6px;border:1px solid #d7cadd;border-radius:10px;background:#f7f2fa;font-variant-numeric:tabular-nums}.an-combined tr.an-stock-row>td>small.an-unknown,.an-combined tr.an-stock-row>td>b:has(.an-stock-missing){background:transparent;border-color:transparent}@media(hover:hover){.an-combined tr.an-stock-row>td>b:hover,.an-combined tr.an-stock-row>td>small.an-pair-note:hover{background:#e9def0;border-color:#ad94b9}}.an-combined .an-value{display:block;margin:3px auto;padding:4px 10px;min-width:3.5em;background:#f7f2fa;border:1px solid #d7cadd;border-radius:10px;cursor:pointer;font:inherit}.an-combined .an-value:hover,.an-combined .an-value:focus-visible{background:#e9def0}.an-table-scroll .an-combined{min-width:800px}.an-combined th:has(.an-red) .an-metric-label,.an-combined .an-value.an-red{color:#ad3038}</style><div class="an-table-scroll" tabindex="0" role="region" aria-label="პროდუქტების მოთხოვნა და მარაგი"><table class="an-stock-table an-combined"><colgroup><col class="an-product-col"><col class="an-compare-col"><col><col><col><col><col class="an-stock-units-col"></colgroup>'+
      '<thead><tr><th scope="col">პროდუქტი</th>'+pairedHeader('რამდენჯერ','მოითხოვეს')+pairedHeader('მომთხოვნი','ობიექტები')+pairedHeader('მოთხოვნისას','ჰქონდა','an-red')+
      pairedHeader('ახლა','აქვს')+pairedHeader('ახლა','არ აქვს','an-red')+pairedHeader('მარაგში','სულ ცალი')+'</tr></thead><tbody>'+body+'</tbody></table></div>';
  }
  function matchesStock(row) {
    if (state.stock === 'all') return true;
    return Demand.networkStock(row.productId).branches.some(branch =>
      (state.location === 'all' || String(branch.branchId) === state.location) &&
      (state.stock === 'yes' ? branch.now > 0 : branch.now === 0));
  }
  function employeeKey(e) {
    return e.source==='store' && (e.employeeId || e.employee) ? String(e.employeeId ? 'id:'+e.employeeId : 'name:'+e.employee) : '';
  }
  function employeeOptions() {
    const names=new Map();
    for(const e of Demand.events()) {
      const key=employeeKey(e);
      if(key) names.set(key,e.employee || String(e.employeeId));
    }
    return '<option value="all">ყველა თანამშრომელი</option>'+Array.from(names).sort((a,b)=>a[1].localeCompare(b[1],'ka')).map(([key,name])=>'<option value="'+esc(key)+'"'+(state.employee===key?' selected':'')+'>'+esc(name)+'</option>').join('');
  }
  function employeeMatches(e) {
    return state.employee==='all' || (employeeKey(e)===state.employee && (state.location==='all' || String(e.branchId)===state.location));
  }
  function analysisRows(range,source) {
    if(state.employee==='all') return Demand.analytics(range,source);
    const rows=new Map();
    for(const e of Demand.events()) {
      if(!employeeMatches(e) || !includesSource(e.source,source)) continue;
      const current=e.date>=range.start && e.date<=range.through;
      if(!current && !(e.date>=range.prevStart && e.date<=range.prevEnd)) continue;
      if(!rows.has(e.productId)) {
        const p=Demand.product(e.productId);
        rows.set(e.productId,{productId:e.productId,name:p?.name || e.raw,kind:p?.kind,current:0,previous:0,counts:{store:0},series:[],dates:new Set(),branches:new Map()});
      }
      const r=rows.get(e.productId);
      if(!current){r.previous++;continue;}
      r.current++;r.counts.store++;r.dates.add(e.date);
      if(e.branchId && !r.branches.has(e.branchId)) r.branches.set(e.branchId,e);
      else if(e.branchId && (e.date+' '+e.time)<(r.branches.get(e.branchId).date+' '+r.branches.get(e.branchId).time)) r.branches.set(e.branchId,e);
    }
    return Array.from(rows.values()).filter(r=>r.current).map(r=>{
      r.delta=r.current-r.previous;r.pct=r.previous?100*r.delta/r.previous:null;
      r.series=Array.from(r.dates,()=>({count:1}));
      const first=Array.from(r.branches.values());
      r.cohort={requested:first.length,had:first.filter(e=>e.stockAt>0).length,unknownAt:first.filter(e=>!Number.isFinite(e.stockAt)).length,lacked:first.filter(e=>e.stockAt===0).length};
      return r;
    });
  }
  function filteredRows(range) {
    const text=state.query.trim().toLocaleLowerCase('ka');
    return analysisRows(range,state.source).filter(row=>matchesTrend(row) && matchesStock(row) && (!text || row.name.toLocaleLowerCase('ka').includes(text)));
  }
  function renderHistory(range) {
    const node=window.chidoDemandRoot.getElementById('an-history-rows');
    if (!node) return;
    const query=state.query.trim().toLocaleLowerCase('ka');
    const names=new Map(Demand.products.map(p=>[p.id,p.name]));
    const eligible=state.trend==='all'?null:new Set(analysisRows(range,state.source).filter(matchesTrend).map(row=>row.productId));
    const entries=subsetDates(Demand.events(),range).filter(e=>{
      if(!employeeMatches(e) || !includesSource(e.source,state.source) || (eligible && !eligible.has(e.productId))) return false;
      return !query || [e.raw,names.get(e.productId)].some(value=>value && value.toLocaleLowerCase('ka').includes(query));
    });
    window.chidoDemandRoot.getElementById('an-history-count').textContent=n(entries.length);
    const rows=entries.slice(0,state.historyLimit).map(e=>{
      const branch=e.source==='store' ? Demand.branches.find(b=>b.id===e.branchId) : null;
      const label=branch ? sources.store+' · '+branch.name : sources[e.source];
      return '<button type="button" class="an-journal-row" data-an-event="'+esc(e.id)+'"><span><strong>'+esc(e.raw||names.get(e.productId))+'</strong>'+
        '<small>'+icon(sourceIcons[e.source],14)+esc(label)+'</small></span><time>'+day(e.date)+' '+e.date.slice(0,4)+'<b>'+esc(e.time)+'</b></time>'+icon('chevron',14)+'</button>';
    }).join('');
    node.innerHTML=(rows || '<p class="an-journal-empty">შერჩეული წყაროსა და პერიოდისთვის ჩანაწერი არ მოიძებნა.</p>')+
      (entries.length>state.historyLimit?'<div class="an-more"><button type="button" class="an-link" data-an-history-more>მეტის ნახვა ('+n(entries.length-state.historyLimit)+')</button></div>':'');
  }
  function eventDetail(id) {
    const event=Demand.events().find(e=>e.id===id);
    if (!event) return;
    if(event.source==='store') {UI.close();UI.go('stores');window.StoreView.detail(id);return;}
    const product=Demand.product(event.productId);
    UI.modal('მოთხოვნის ჩანაწერი','<div class="an-detail"><div class="an-period-tag">'+icon('clock',16)+day(event.date)+' '+event.date.slice(0,4)+' · '+esc(event.time)+'</div>'+
      '<dl class="an-journal-dl"><dt>წყარო</dt><dd>'+esc(sources[event.source])+'</dd><dt>მოთხოვნის ტექსტი</dt><dd>'+esc(event.raw)+'</dd><dt>პროდუქტი</dt><dd>'+esc(product?.name || event.raw)+'</dd></dl>'+
      '<button type="button" class="an-link" data-an-product="'+esc(event.productId)+'">პროდუქტის ანალიზი</button></div>');
  }
  function pinAnalyticsHeader() {
    const head=root.querySelector('.analytics-head');
    if(!head || !root.querySelector('.an-view')) return;
    let slot=head.previousElementSibling;
    if(!slot?.classList.contains('an-head-slot')) {
      slot=document.createElement('div');
      slot.className='an-head-slot';
      head.before(slot);
    }
    const rect=slot.getBoundingClientRect();
    const pinned=rect.top<0;
    head.classList.toggle('an-head-pinned',pinned);
    slot.style.height=pinned ? head.offsetHeight+'px' : '0px';
    if(pinned) {
      head.style.setProperty('--an-head-left',rect.left+'px');
      head.style.setProperty('--an-head-width',rect.width+'px');
    }
  }
  window.addEventListener('scroll',pinAnalyticsHeader,{capture:true,passive:true});
  window.addEventListener('resize',pinAnalyticsHeader);
  function sizeProductList() {
    pinAnalyticsHeader();
    const list=root.getElementById('an-results');
    if(!list) return;
    const bottom=window.visualViewport ? visualViewport.offsetTop+visualViewport.height : window.innerHeight;
    list.style.maxHeight=Math.max(145,Math.floor(bottom-list.getBoundingClientRect().top-12))+'px';
  }
  window.addEventListener('resize',sizeProductList);
  window.visualViewport?.addEventListener('resize',sizeProductList);
  function renderList() {
    const target=window.chidoDemandRoot.getElementById('an-results');
    if(!target) return;
    const range=UI.range();
    const rows=filteredRows(range);
    renderHistory(range); const kpis=root.querySelector(".an-source-summary .an-kpis"); if(kpis && state.employee!=="all") kpis.outerHTML=summary(sourcesTotal(analysisRows(range,state.source))); else if(kpis) kpis.outerHTML=summary(sourcesTotal(Demand.analytics(range,"all")));
    const sub=window.chidoDemandRoot.getElementById('an-result-count');
    if(sub) sub.textContent=n(rows.length)+' პროდუქტი';
    if(!rows.length) {
      target.innerHTML='<div class="an-empty">'+icon('search',25)+'<strong>პროდუქტი ვერ მოიძებნა</strong><span>ამ არჩევანს ჩანაწერები არ შეესაბამება.</span>'+
        ((state.stock!=='all' || state.query || state.source!=='all' || state.trend!=='all')?'<button type="button" class="an-link" data-an-clear>ფილტრების გასუფთავება</button>':'')+'</div>';
      return;
    }
    requestAnimationFrame(sizeProductList);
    target.innerHTML=productTable(rows,range)+
      (rows.length>state.limit?'<div class="an-more"><button type="button" class="an-link" data-an-more>მეტის ნახვა ('+n(rows.length-state.limit)+')</button></div>':'');
  }
  function render(focusProductId) {
    const saved=resume;
    if(saved) {
      resume=null;
      Object.assign(state,saved.filters);
      if(saved.custom) UI.s.custom=saved.custom;
      UI.setPeriod(saved.unit,saved.anchor);
      const product=Array.from(root.querySelectorAll('[data-an-product]')).find(b=>b.dataset.anProduct===saved.product);
      if(product) detail(saved.product);
      const sections=new Map(saved.sections);
      for(const section of root.querySelectorAll('#view details')) {
        const key=sectionKey(section);
        if(sections.has(key)) section.open=sections.get(key);
      }
      const panel=root.querySelector('#an-extra');
      if(panel) {
        panel.hidden=!saved.filtersOpen;
        root.querySelector('.an-filter-switch')?.setAttribute('aria-expanded',String(saved.filtersOpen));
      }
      if(typeof focusProductId==='string' && Demand.product(focusProductId)) detail(focusProductId,'all');
      requestAnimationFrame(()=>window.scrollTo({top:saved.scroll,behavior:'instant'}));
      if(root.querySelector('.an-view')) return;
    }
    const range=UI.range();
    const totals=sourcesTotal(Demand.analytics(range,'all'));
    window.chidoDemandRoot.getElementById('view').innerHTML='<section class="an-view">'+
      `<style>
.an-mobile-metric { display:none; }
@media (max-width: 760px) {
  .analytics-head, .analytics-head.an-head-pinned {
    display:flex !important; flex-direction:column; align-items:stretch !important;
    gap:6px !important; padding:8px 12px !important;
    box-sizing:border-box; min-width:0; background:#fff;
  }
  .analytics-head .workspace-nav { order:0; width:100%; min-height:0; }
  .analytics-head .main-nav #to-analytics { min-height:34px; padding:4px 9px; font-size:14px; }
  .analytics-head .period-strip {
    order:1; display:grid !important; grid-template-columns:minmax(0,1fr);
    width:100% !important; min-width:0; gap:5px; padding:0 !important;
  }
  .analytics-head .period-strip .units {
    display:grid !important; grid-template-columns:repeat(3,minmax(0,1fr)) minmax(0,1.45fr);
    width:100% !important; min-width:0;
  }
  .analytics-head .period-strip .units button { min-width:0; min-height:38px; padding:3px; font-size:13px; white-space:nowrap; }
  .analytics-head .period-strip .date-group {
    display:grid !important; grid-template-columns:36px minmax(0,1fr) 36px;
    width:100% !important; min-width:0;
  }
  .analytics-head .date-group button { min-width:0; min-height:34px; font-size:12px; }
  .analytics-head .an-toolbar { order:2; justify-content:space-between; width:100%; padding:0; min-height:36px; overflow:visible; }
  .an-view .an-tools:not([hidden]) {
    display:grid !important; grid-template-columns:repeat(2,minmax(0,1fr)) !important; overflow:visible !important;
  }
  .an-view .an-tools .an-select, .an-view .an-tools select { min-width:0; max-width:100%; box-sizing:border-box; }
  #an-results { overflow-x:hidden; }
  #an-results .an-table-scroll .an-combined { display:block; min-width:0; width:100%; }
  #an-results .an-combined colgroup, #an-results .an-combined thead { display:none; }
  #an-results .an-combined tbody { display:grid; gap:8px; padding:8px; box-sizing:border-box; }
  #an-results .an-combined tbody .an-stock-row {
    display:grid; grid-template-columns:repeat(3,minmax(0,1fr));
    gap:5px; padding:8px; border:1px solid #ded8e5; border-radius:12px; background:#fff;
  }
  #an-results .an-combined .an-stock-row > th {
    grid-column:1 / -1; text-align:start; padding:0 2px 4px; border:0; min-width:0;
  }
  #an-results .an-stock-product { max-width:100%; width:100%; overflow-wrap:anywhere; }
  #an-results .an-combined .an-stock-row > td { display:block; min-width:0; width:auto; padding:0; border:0; }
  #an-results .an-combined .an-value {
    display:flex; flex-direction:column; align-items:center; justify-content:center;
    gap:3px; box-sizing:border-box; width:100%; min-width:0; min-height:51px;
    margin:0; padding:4px 2px; font-size:15px; font-weight:650;
  }
  .an-mobile-metric { display:block; max-width:100%; font-size:11px; line-height:1.25; font-weight:500; overflow-wrap:anywhere; }
}
</style>`+
      '<style>.an-head-slot{width:100%;pointer-events:none}.analytics-head.an-head-pinned{position:fixed!important;top:0!important;left:var(--an-head-left)!important;width:var(--an-head-width)!important;box-sizing:border-box;z-index:100;background:#fff}#an-results{overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable}#an-results .an-table-scroll{overflow:visible;max-height:none}#an-results .an-combined thead th{position:sticky;top:0;z-index:2;background:#f1f2f5}#to-stores{display:none!important}.an-view .an-toolbar,.an-view .an-tools:not([hidden]){display:flex;align-items:center;flex-wrap:nowrap;gap:8px;overflow-x:auto}.an-view .an-toolbar>*{white-space:nowrap}.an-view .an-tools:not([hidden])>*{flex:1 0 140px}</style><div class="an-toolbar"><strong id="an-result-count"></strong><button type="button" class="an-filter-switch" aria-expanded="false" aria-controls="an-extra">'+icon('filter',16)+' ფილტრები</button></div><div class="an-tools" id="an-extra" hidden>'+
      '<label class="an-select">'+icon('filter',16)+'<select id="an-source" aria-label="მოთხოვნის წყარო">'+optionList(sources,state.source)+'</select>'+icon('down',14)+'</label>'+
      '<label class="an-select"><select id="an-location" aria-label="ობიექტი">'+optionList({all:'ყველა ობიექტი'},state.location)+Demand.branches.map(b=>'<option value="'+esc(b.id)+'"'+(String(b.id)===state.location?' selected':'')+'>'+esc(b.name)+'</option>').join('')+'</select>'+icon('down',14)+'</label>'+
      '<label class="an-select"><select id="an-employee" aria-label="თანამშრომელი">'+employeeOptions()+'</select>'+icon('down',14)+'</label>'+
      '<label class="an-select"><select id="an-stock" aria-label="მიმდინარე ნაშთი ობიექტზე">'+optionList({all:'ყველა ნაშთი',yes:'ობიექტზე არის',no:'ობიექტზე არ არის'},state.stock)+'</select>'+icon('down',14)+'</label>'+
      '<label class="an-select"><select id="an-trend" aria-label="მოთხოვნის ცვლილება">'+optionList(trends,state.trend)+'</select>'+icon('down',14)+'</label></div>'+
      '<section class="an-panel" aria-label="პროდუქტები"><div id="an-results"></div></section>'+
      '<details class="an-rule an-source-summary"><summary>მოთხოვნების წყაროები</summary>'+summary(totals)+'</details>'+
      '<details id="an-stock-rule" class="an-rule"><summary>'+icon('info',16)+'როგორ ითვლება მონაცემები?</summary><p>„ითხოვეს“ აჩვენებს, რამდენ განსხვავებულ ობიექტში მოითხოვეს პროდუქტი. მის ქვემოთ წითლად ჩანს, რამდენს ჰქონდა მარაგი პირველივე მოთხოვნის დროს. „არ ჰქონდა“ ითვლის მომთხოვნ ობიექტებს, სადაც ნაშთი ნული იყო. მის ქვემოთ მწვანედ ჩანს, მათგან რამდენმა მიიღო პროდუქტი პირველი მოთხოვნის შემდეგ. „ქსელში“ აჩვენებს, რამდენ ობიექტს აქვს პროდუქტი დღეს მთელ ქსელში. მის ქვემოთ წითლად ჩანს, რამდენშია ნაშთი ნული. „მარაგში“ აჯამებს პროდუქტის მიმდინარე ნაშთს ქსელის ყველა ობიექტში, ცალებში. ბოლო სვეტი ადარებს მოთხოვნის შემთხვევებს არჩეული წყაროსა და პერიოდის მიხედვით.</p><p>ცალების ჯამი აერთიანებს არჩეული წყაროს მოთხოვნებში მითითებულ რაოდენობებს. „≥“ ნიშნავს დადასტურებულ მინიმუმს, ტირე კი უცნობ ან მიუსადაგებელ ნაშთს. ნაწილობრივ ცნობილი ნაშთი დიაპაზონით ჩანს.</p></details>'+
      '<details id="an-trend-rule" class="an-rule"><summary>'+icon('info',16)+'როგორ განისაზღვრება ტრენდი?</summary><p>„ტრენდული“ ეწერება პროდუქტს, თუ წინა პერიოდშიც მოითხოვეს, ახლა მინიმუმ 4 მოთხოვნა აქვს და ზრდა სულ მცირე 2 მოთხოვნასა და 50%-ს აღწევს. კვირისა და თვის ხედში მოთხოვნა სულ მცირე ორ სხვადასხვა დღეს უნდა დაფიქსირდეს. დღის ხედში დღიური რაოდენობა წინა დღეს ედარება. თუ წინა პერიოდში მოთხოვნა არ ყოფილა, ზრდის პროცენტის ადგილას წერია „ახალი“.</p></details>'+
      '<details class="an-journal"><summary>'+icon('history',17)+'მოთხოვნების ისტორია <span id="an-history-count"></span></summary><div id="an-history-rows"></div></details></section>';
    renderList();
    const extra=window.chidoDemandRoot.querySelector('#an-extra'), toggle=window.chidoDemandRoot.querySelector('.an-filter-switch');
    extra.hidden=state.employee==='all' && state.source==='all' && state.trend==='all';
    toggle.setAttribute('aria-expanded',String(!extra.hidden));
    toggle.onclick=()=>{requestAnimationFrame(sizeProductList);extra.hidden=!extra.hidden;toggle.setAttribute('aria-expanded',String(!extra.hidden));};
    window.chidoDemandRoot.querySelector('.analytics-head').append(toggle.parentElement);     const query=window.chidoDemandRoot.getElementById('an-query');
    query?.addEventListener('input',()=>{state.query=query.value;state.limit=pageSize;state.historyLimit=10;renderList();});
    for(const [id,key] of [['an-employee','employee'],['an-source','source'],['an-trend','trend'],['an-stock','stock'],['an-location','location']]) {
      window.chidoDemandRoot.getElementById(id).addEventListener('change',event=>{state[key]=event.target.value;state.limit=pageSize;state.historyLimit=10;renderList();});
    }
    if(typeof focusProductId==='string') {
      const id=Demand.canonicalId?.(focusProductId) || focusProductId;
      if(Demand.product(id)) detail(id, 'all');
    }
  }
  function channelList(counts) {
    const group=(k,name,iconName)=>'<div class="an-source-row"><span>'+icon(iconName,16)+name+'</span><b>'+n(counts[k]||0)+'</b></div>';
    return '<div class="an-source-groups">'+group('store','მაღაზიებში','store')+
      '<div class="an-source-row"><span>'+icon('globe',16)+'ინტერნეტში</span><b>'+n(counts.search+counts.chat+counts.bot)+'</b></div>'+
      '<div class="an-sub-sources">'+group('search','საიტის ძიება','search')+group('chat','ჩატი','chat')+group('bot','ჩატბოტი','bot')+'</div></div>';
  }
  function eventList(events) {
    if(!events.length) return '<p class="an-no-events">არჩეულ პერიოდში მოთხოვნა არ დაფიქსირებულა.</p>';
    return '<ol class="an-events">'+events.map(e=>{
      const branch=Demand.branches.find(b=>b.id===e.branchId);
      const description=e.source==='store'?[branch?.name,e.employee].filter(Boolean).join(' · '):e.raw;
      return '<li><div><b>'+icon(sourceIcons[e.source],15)+esc(sources[e.source]||e.source)+'</b><time>'+day(e.date)+' '+e.date.slice(0,4)+' · '+esc(e.time)+'</time></div>'+
        (description?'<span>'+esc(description)+'</span>':'')+'</li>';
    }).join('')+'</ol>';
  }
  function subsetDates(events,range,previous=false){
    const start=previous?range.prevStart:range.start;
    const end=previous?range.prevEnd:range.through;
    return events.filter(e=>e.date>=start && e.date<=end).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
  }
  function disclosure(label, body, open=false) {
    const split = label.indexOf(' · ');
    const heading = split < 0 ? '<span>'+label+'</span>' : '<span>'+label.slice(0,split)+'</span><strong>'+label.slice(split+3)+'</strong>';
    return '<details class="an-day-detail"'+(open?' open':'')+'><summary>'+heading+
      '</summary><div class="an-source-groups">'+body+'</div></details>';
  }
  function groupEvents(events, key) {
    const groups = new Map();
    for (const event of events) {
      const value = key(event);
      if (!groups.has(value)) groups.set(value, []);
      groups.get(value).push(event);
    }
    return groups;
  }
  const quantity = value => Number.isFinite(value)?n(value)+' ც.':'უცნობია';
  const emptyDetail = '<p class="an-no-events">არჩეულ პერიოდში მოთხოვნა არ დაფიქსირებულა.</p>';
  function warehouseDetails(id, range, events, network) {
    const byBranch = groupEvents(events, event=>event.branchId || '');
    const coverage = new Map((Demand.branchCoverage(range).get(id)?.branches || []).map(branch=>[branch.branchId,branch]));
    const locations = new Map(network.branches.map(branch=>[branch.branchId, branch.now]));
    for (const key of byBranch.keys()) if (!locations.has(key)) locations.set(key,null);
    const entries = Array.from(locations, ([key, now])=>{
      const requests = byBranch.get(key) || [];
      const location = Demand.branches.find(branch=>branch.id===key);
      const history = coverage.get(key);
      const employees = groupEvents(requests,event=>event.employeeId || event.employee || '');
      const staff = Array.from(employees.values(), list=>{
        const name = esc(list[0].employee || 'თანამშრომელი უცნობია');
        const records = list.map(event=>'<button type="button" class="an-branch-request" data-an-branch-event="'+esc(event.id)+'">'+
          '<span>'+esc(UI.fmt(event.date,true))+' · '+esc(event.time)+'</span><span>მოითხოვეს '+quantity(event.requestedQty)+
          ' · ნაშთი '+quantity(event.stockAt)+'</span>'+icon('chevron',14)+'</button>').join('');
        return disclosure(name+' · '+n(list.length),records);
      }).join('');
      const receipts = history?.restockKnown
        ? history.receipts.map(receipt=>'<p class="an-no-events">'+esc(UI.fmt(receipt.date,true))+' · '+quantity(receipt.qty)+'</p>').join('') || '<p class="an-no-events">მიღება არ დაფიქსირებულა.</p>'
        : '<p class="an-no-events">მიღების მონაცემი უცნობია.</p>';
      return disclosure(esc(location?.name || key || 'ფილიალი უცნობია')+' · '+n(requests.length)+' მოთხოვნა · ნაშთი '+quantity(now),
        (staff || emptyDetail)+(history?disclosure('შემდგომი მიღება',receipts):''));
    });
    return disclosure('საწყობები · '+n(events.length)+' მოთხოვნა',entries.join('') || emptyDetail,true);
  }
  function onlineDetails(events) {
    const channels = groupEvents(events,event=>event.source);
    const labels = {search:'საიტის ძიება',chat:'ჩატი',bot:'ჩატბოტი',sms:'SMS',platform:'პლატფორმები'};
    for (const channel of ['search','platform','sms']) if (!channels.has(channel)) channels.set(channel,[]);
    const list=Array.from(channels,([channel,records])=>disclosure(
      esc(labels[channel] || sources[channel] || 'სხვა არხი')+' · '+n(records.length),eventList(records)));
    return disclosure('ინტერნეტი და სხვა არხები · '+n(events.length),list.join(''),true);
  }
  const detailStyles = '<style>'+
    '.an-detail.an-item-layout{padding:16px;display:grid;gap:14px;color:#202026;background:#fff}'+
    '.an-item-layout .an-item-title{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:14px;border:1px solid #d4d4d8;border-radius:10px;font-size:clamp(16px,2vw,25px);font-weight:750;flex-wrap:wrap}'+
    '.an-item-layout .an-item-pair,.an-item-layout .an-item-trio{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:start}'+
    '.an-item-layout .an-item-trio{grid-template-columns:repeat(3,minmax(0,1fr))}'+
    '.an-item-layout details.an-day-detail{margin:0;border:1px solid #d4d4d8;border-radius:10px;background:#fff;min-width:0}'+
    '.an-item-layout details.an-day-detail>summary{cursor:pointer;background:#f5f5f6;border-radius:9px;padding:11px 12px;font-weight:650;line-height:1.45;overflow-wrap:anywhere}'+
    '.an-item-layout details.an-day-detail[open]>summary{border-bottom:1px solid #e4e4e7;border-radius:9px 9px 0 0}'+
    '.an-item-layout .an-source-groups{display:grid;gap:7px;padding:9px;min-width:0}'+
    '.an-item-layout .an-item-pair>details>summary,.an-item-layout>details>summary{font-size:17px;font-weight:750}'+
    '.an-item-layout .an-item-title{border:0;border-radius:0;padding:0;background:white}.an-item-layout .an-item-title span:last-child{font-size:1rem;font-weight:650;color:#493750}.an-item-layout .an-period-tag{color:#645d6a;margin:0}'+
    '.an-item-layout details.an-day-detail>summary{box-sizing:border-box;display:grid;width:100%;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:9px;list-style:none;background:white;color:#332a38;text-align:start;min-height:44px}.an-item-layout summary::-webkit-details-marker{display:none}.an-item-layout details.an-day-detail>summary:before{content:"";width:7px;height:7px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(-45deg)}.an-item-layout details.an-day-detail[open]>summary:before{transform:rotate(45deg)}'+
    '.an-item-layout details.an-day-detail[open]>summary{background:#f5eff9;color:#4f2d61}.an-item-layout details.an-day-detail>summary:focus-visible{outline:2px solid #694285;outline-offset:-2px}.an-item-layout summary strong{font-size:.92em;font-variant-numeric:tabular-nums}.an-item-layout .an-item-trio>details>summary{grid-template-columns:auto 1fr}.an-item-layout .an-item-trio>details>summary strong{grid-column:2;font-size:1rem}.an-item-layout .an-source-groups{min-width:0}.an-item-layout .an-source-groups details>summary{grid-template-columns:auto minmax(0,1fr) minmax(0,auto)}'+
    '@media(hover:hover){.an-item-layout details.an-day-detail>summary:hover{background:#ebe1f2;color:#431f58}}'+
    '@media(max-width:760px){.an-item-layout .an-item-pair,.an-item-layout .an-item-trio{grid-template-columns:1fr}.an-detail.an-item-layout{padding:8px}}'+
    '</style>';
  function detail(id, source=state.source, metricKey=null) {
    id=Demand.canonicalId?.(id) || id;
    const range=UI.range();
    const product=Demand.product(id);
    if(!product) return;
    const current=subsetDates(Demand.events().filter(event=>employeeMatches(event) && event.productId===id && includesSource(event.source,source)),range);
    const storeEvents=current.filter(event=>event.source==='store');
    const onlineEvents=current.filter(event=>event.source!=='store');
    const network=Demand.networkStock(id);
    const unresolved=['new','unlisted','unknown'].includes(product.kind);
    const known=unresolved?[]:network.branches.filter(branch=>Number.isFinite(branch.now));
    const available=known.filter(branch=>branch.now>0);
    const requestedBranches=new Set(storeEvents.map(event=>event.branchId));
    const empty=known.filter(branch=>branch.now<=0);
    const stockList=branches=>branches.map(branch=>'<div class="an-source-row"><span>'+
      esc(Demand.branches.find(item=>item.id===branch.branchId)?.name || branch.branchId)+'</span><b>'+quantity(branch.now)+'</b></div>').join('');
    const clarify='<p class="an-no-events">'+(unresolved?'დააზუსტეთ, რომელ კატალოგის პროდუქტს ეხება ეს მოთხოვნა.':'კატალოგის პროდუქტი და მისი ნაშთები')+'</p>';
    const stockEmpty=unresolved?clarify:'<p class="an-no-events">შესაბამისი საწყობი არ მოიძებნა.</p>';
    const locationName=key=>Demand.branches.find(branch=>branch.id===key)?.name || key;
    const held=groupEvents(storeEvents.filter(event=>event.branchId && Number.isFinite(event.stockAt) && event.stockAt>0),event=>event.branchId);
    const atRequest=Array.from(held,([key,events])=>disclosure(esc(locationName(key))+' · '+n(events.length)+' მოთხოვნა',
      events.map(event=>'<button type="button" class="an-branch-request" data-an-branch-event="'+esc(event.id)+'">'+
        '<span>'+esc(UI.fmt(event.date,true))+' · '+esc(event.time)+' · '+esc(event.employee || 'თანამშრომელი უცნობია')+'</span>'+
        '<span>მოითხოვეს '+quantity(event.requestedQty)+' · ნაშთი მოთხოვნისას '+quantity(event.stockAt)+'</span>'+
        icon('chevron',14)+'</button>').join(''))).join('');
    const analysis='<div class="an-item-trio">'+
      disclosure('ობიექტები, სადაც მოთხოვნისას ნაშთი იყო · '+n(held.size),
        atRequest || '<p>დადებითი ნაშთი მოთხოვნის დროს არ დაფიქსირებულა.</p>',true)+
      disclosure('სად გვაქვს მარაგი · '+(unresolved || !known.length?'უცნობია':
        (known.length<network.total?'მინიმუმ ':'')+n(network.knownStockUnits)+' ცალი')+
        (available.length?' · '+n(available.length)+' ობიექტზე':''),stockList(available)||stockEmpty)+
      disclosure('სად სჭირდება შევსება · '+(unresolved?'უცნობია':n(empty.length)),(empty.length ? [true,false].map(wanted=>{const list=empty.filter(branch=>requestedBranches.has(branch.branchId)===wanted);return disclosure((wanted?'მოითხოვეს':'არ მოუთხოვიათ')+' · '+n(list.length),stockList(list)||stockEmpty)}).join('') : stockEmpty))+
      '</div>';
    const html=detailStyles+'<div class="an-detail an-item-layout"><div class="an-item-title"><span>'+esc(product.name)+
      '</span><span>'+n(current.length)+' მოთხოვნა</span></div><div class="an-period-tag">'+icon('calendar',15)+span(range.start,range.through)+' · '+esc(sources[source])+'</div>'+
      '<div class="an-item-pair">'+warehouseDetails(id,range,storeEvents,unresolved?{branches:[]}:network)+onlineDetails(onlineEvents)+'</div>'+
      disclosure('საერთო ანალიზი',analysis,true)+'</div>';
        if(metricKey) {
      const branchEvents = current.filter(e=>!state.location || state.location==='all' || e.branchId===state.location);
      const views = {
        requests:()=>eventList(branchEvents),
        stores:()=>eventList(storeEvents),
        held:()=>atRequest || '<p>მოთხოვნისას დადებითი ნაშთი არ დაფიქსირებულა.</p>',
        available:()=>stockList(available)||stockEmpty,
        empty:()=>stockList(empty)||stockEmpty,
        units:()=>stockList(known)||stockEmpty
      };
      const labels={requests:'მოთხოვნები',stores:'მაღაზიის მოთხოვნები',held:'მოთხოვნისას ჰქონდა',available:'სად გვაქვს მარაგი',empty:'ახლა არ აქვს',units:'ნაშთი ობიექტების მიხედვით'};
      UI.modal(product.name+' · '+labels[metricKey],detailStyles+'<div class="an-detail an-item-layout">'+views[metricKey]()+'</div>');
    }
    else UI.modal(product.name,html);
  }
  window.chidoDemandRoot.addEventListener('click', event=>{
    const button=event.target.closest('button');
    if(!button) return;
    if(button.dataset.metric) detail(button.closest('tr').dataset.anRow,state.source,button.dataset.metric);
    else if(button.hasAttribute('data-an-product')) detail(button.dataset.anProduct);    else if(button.hasAttribute('data-an-event')) eventDetail(button.dataset.anEvent);
    else if(button.hasAttribute('data-an-history-more')) {state.historyLimit+=10;renderHistory(UI.range());}
    else if(button.hasAttribute('data-an-more')) {state.limit+=pageSize;renderList();}
    else if(button.hasAttribute('data-an-clear')) {state.stock='all';state.location='all';Object.assign(state,{employee:'all',query:'',trend:'all',source:'all',limit:pageSize,historyLimit:10});render();}
    else if(button.hasAttribute('data-an-stores')) {UI.close(); UI.go('stores',button.dataset.anStores);}
    else if(button.hasAttribute('data-an-branch-event')) {UI.close(); UI.go('stores'); window.StoreView.detail(button.dataset.anBranchEvent);}
  });
  const pageSearchReady = () => Boolean(root.querySelector('.an-view'));
  const applyProductQuery = value => { state.query=value; state.limit=pageSize; state.historyLimit=10; renderList(); };
  function openPageSearch(button) {
    let input = button.parentElement.querySelector('.product-page-search');
    if (!input) {
      input = document.createElement('input');
      input.type = 'search';
      input.className = 'form-control product-page-search';
      input.placeholder = 'პროდუქტის ძიება';
      input.setAttribute('aria-label', input.placeholder);
      input.style.cssText = 'width:100%;min-width:0;flex:1';
      button.after(input);
      let timer;
      const apply = () => { clearTimeout(timer); applyProductQuery(input.value.trim()); };
      input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(apply, 200); });
      input.addEventListener('keydown', event => {
        if (event.key === 'Enter') { event.preventDefault(); apply(); }
        if (event.key === 'Escape') { input.value = ''; apply(); input.hidden = true; button.style.display = ''; button.focus(); }
      });
    }
    button.style.display = 'none';
    input.hidden = false;
    input.focus();
  }
  window.addEventListener('click', event => {
    const button = event.target.closest?.('.tb-nav > .tb-nb');
    if (!button || !pageSearchReady()) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openPageSearch(button);
  }, true);
  window.addEventListener('keydown', event => {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k' || !pageSearchReady()) return;
    const button = Array.from(document.querySelectorAll('.tb-nav > .tb-nb')).find(b => b.parentElement.offsetWidth);
    if (button) { event.preventDefault(); event.stopImmediatePropagation(); openPageSearch(button); }
  }, true);
  window.AnalysisView={render,detail};
})();
