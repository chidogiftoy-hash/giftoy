(function () {
  'use strict';
  const state = { query: '', branch: '', employee: '', receipt: '', kind: '', productId: '', more: false, limit: 10 };
  const ui = () => window.UI;
  const data = () => window.Demand;
  const esc = value => ui().esc(String(value == null ? '' : value));
  const ico = (key, size = 18) => ui().icon(key, size);
  const node = id => window.chidoDemandRoot.getElementById(id);
  const dateLabel = date => String(date).split('-').reverse().join('.');
  const shortDate = date => String(date).slice(5).split('-').reverse().join('.');
  const branchFor = id => data().branches.find(branch => branch.id === id);
  const isNumber = value => typeof value === 'number' && Number.isFinite(value);
  const numberStock = value => isNumber(value) ? value + ' ც.' : 'უცნობია';
  const stockClass = value => !isNumber(value) ? 'sw-neutral' : value > 0 ? 'sw-positive' : 'sw-zero';
  const comparable = (date, time) => date + 'T' + (time || '00:00');
  const kindTitle = kind => kind === 'new' ? 'ახალი მოთხოვნა · კატალოგში დამთხვევა ვერ მოიძებნა' : kind === 'unlisted' ? 'ქსელის კატალოგში არ არის' : kind === 'unknown' ? 'დასახელება დასაზუსტებელია' : '';

  function received(event,range,product) {
    if(product?.kind!=='matched'||!event.branchId) return {key:'unknown',label:'მიღება დაუდასტურებელია'};
    const at=comparable(event.date,event.time);
    const item=data().receipts(event.productId,event.branchId).filter(r=>comparable(r.date,r.time)>at).at(-1);
    return item?{key:'arrived',label:'შემოვიდა',item,afterPeriod:item.date>range.through}:{key:'none',label:'მიღება არ დაფიქსირებულა'};
  }

  function receiptTag(record, withDate = true) {
    const txt = record.key === 'none' ? 'არ დაფიქსირებულა' : record.key === 'arrived' && withDate ? 'შემოვიდა' : record.label;
    return '<span class="sw-tag sw-tag-' + record.key + '">' + (record.key === 'arrived' ? ico('check',13) : '') +
      esc(txt) + '</span>' + (withDate && record.item ? '<small class="sw-arrival-date">' + shortDate(record.item.date) + ' · ' + (record.afterPeriod ? 'პერიოდის შემდეგ' : 'ამ პერიოდში') + '</small>' : '');
  }

  function filterOptions(items, selected) {
    return items.map(item => '<option value="' + esc(item.value) + '"' + (selected === item.value ? ' selected' : '') + '>' + esc(item.label) + '</option>').join('');
  }

  function formatRow(item) {
    const { event, product, branch, current, receipt } = item;
    const label = product ? product.name : event.raw;
    const branchName = branch ? branch.name : 'ფილიალი უცნობია';
    return '<article class="sw-row" data-sw-row="' + esc(event.id) + '">' +
      '<div class="sw-product"><button type="button" class="sw-product-button" data-sw-detail="' + esc(event.id) + '">' + ui().inventoryName(event.productId,label) + '</button>' +
      '<small>' + esc(shortDate(event.date)) + ' · ' + esc(event.time) + '</small></div>' +
      '<div class="sw-location"><strong>' + esc(branchName) + '</strong><small>' + esc(event.employee || 'თანამშრომელი უცნობია') + '</small></div>' +
      '<div class="sw-stock sw-then"><span class="sw-mobile-label">ნაშთი მაშინ</span><strong class="' + stockClass(event.stockAt) + '">' + numberStock(event.stockAt) + '</strong></div>' +
      '<div class="sw-stock sw-now"><span class="sw-mobile-label">ნაშთი ახლა</span><strong class="' + stockClass(current) + '">' + numberStock(current) + '</strong></div>' +
      '<div class="sw-receipt"><span class="sw-mobile-label">შემდგომი მიღება</span><div>' + receiptTag(receipt) + '</div></div>' +
      '<span class="sw-arrow" aria-hidden="true">' + ico('chevron',16) + '</span></article>';
  }

  function reset() {
    Object.assign(state, {query:'',branch:'',employee:'',receipt:'',kind:'',productId:'',limit:10,more:false});
  }

  function matchesOperationalFilter(row) {
    if (!state.kind) return true;
    const {product,event,current} = row;
    if (state.kind === 'unfulfilled') return event.fulfilled === 'no' && isNumber(event.stockAt) && event.stockAt > 0;
    if (state.kind === 'unknown') return !product || product.kind === 'unknown';
    if (state.kind === 'unlisted') return product && ['unlisted','new'].includes(product.kind);
    if (!product || product.kind !== 'matched') return false;
    const stocks = data().branches.map(branch => data().stock(product.id,branch.id));
    if (state.kind === 'replenish') return current === 0 && stocks.some(qty => isNumber(qty) && qty > 0);
    return state.kind === 'purchase' && stocks.length > 0 && stocks.every(qty => qty === 0);
  }

  function collect() {
    const range = ui().range();
    const products = new Map(data().products.map(p => [p.id, p]));
    const q = state.query.trim().toLocaleLowerCase('ka');
    const rows = data().storeRows(range)
      .filter(e => (!state.productId || e.productId === state.productId) && (!state.branch || e.branchId === state.branch) && (!state.employee || e.employee === state.employee))
      .map(event => {
        const product = products.get(event.productId);
        return {event,product,branch:branchFor(event.branchId),current:data().stock(event.productId,event.branchId),receipt:received(event,range,product)};
      })
      .filter(r => matchesOperationalFilter(r) && (!state.receipt || r.receipt.key === state.receipt) &&
        (!q || [r.event.raw, r.product && r.product.name].some(t => t && t.toLocaleLowerCase('ka').includes(q))))
      .sort((a,b) => comparable(b.event.date,b.event.time).localeCompare(comparable(a.event.date,a.event.time)) || String(b.event.id).localeCompare(String(a.event.id)));
    return rows;
  }

  function metrics(rows) {
    const values = [
      ['store','მოთხოვნა მაღაზიაში',rows.length],
      ['box','განსხვავებული პროდუქტი',new Set(rows.map(r => r.event.productId)).size],
      ['pin','ფილიალი',new Set(rows.map(r => r.event.branchId).filter(Boolean)).size]
    ];
    return values.map(([icon,label,value]) => '<div class="sw-metric"><span class="sw-metric-icon">' + ico(icon,20) + '</span><div><span class="sw-metric-label">' + label + '</span><b>' + value + '</b></div></div>').join('');
  }

  function fill() {
    const rows = collect();
    node('sw-metrics').innerHTML = metrics(rows);
    const list = node('sw-list');
    list.innerHTML = rows.length ? '<div class="sw-head" aria-hidden="true"><span>პროდუქტი</span><span>ფილიალი / თანამშრომელი</span><span>ნაშთი მაშინ</span><span>ნაშთი ახლა</span><span>შემდგომი მიღება</span><span></span></div>' + rows.slice(0,state.limit).map(formatRow).join('') :
      '<div class="sw-empty">' + ico('search',24) + '<strong>მოთხოვნა ვერ მოიძებნა</strong><small>შეცვალეთ პერიოდი ან ძიების პარამეტრები.</small></div>';
    const hasFilters = Boolean(state.query || state.branch || state.employee || state.receipt || state.kind || state.productId);
    node('sw-reset').hidden = !hasFilters;
    const page = node('sw-more-rows');
    page.hidden = rows.length <= state.limit;
    page.textContent = 'მეტის ნახვა (' + Math.max(0, rows.length - state.limit) + ')';
    node('sw-count').textContent = rows.length;
    const ranking = new Map();
    rows.forEach(({event}) => { if(event.employee) ranking.set(event.employee,(ranking.get(event.employee)||0)+1); });
    node('sw-ranks').innerHTML = ranking.size ? Array.from(ranking).sort((a,b)=>b[1]-a[1] || a[0].localeCompare(b[0],'ka')).map(([name,count],i)=>'<li><span>'+ (i+1) +'</span><b>'+esc(name)+'</b><strong>'+count+'</strong></li>').join('') : '<li>ამ პერიოდში ჩანაწერები არ არის.</li>';
  }

  function render(focusProductId) {
    if(typeof focusProductId === 'string' && typeof data().canonicalId === 'function') focusProductId=data().canonicalId(focusProductId);
    if(typeof focusProductId === 'string' && data().product(focusProductId)){
      reset(); state.productId=focusProductId; state.query=data().product(focusProductId).name;
    }
    const host = node('view');
    const branchOpts = data().branches.map(b => ({value:b.id,label:b.name}));
    const empOpts = data().employees.map(name => ({value:name,label:name}));
    const selectedAdvanced = Number(Boolean(state.employee)) + Number(Boolean(state.receipt)) + Number(Boolean(state.kind));
    host.innerHTML = '<div class="sw-work"><div id="sw-metrics" class="sw-metrics"></div>' +
      '<section class="sw-panel" aria-label="მაღაზიაში დაფიქსირებული მოთხოვნები"><div class="sw-panel-heading"><h2>მოთხოვნების სია</h2><span id="sw-count" class="sw-count"></span></div>' +
      '<div class="sw-tools"><label class="sw-search">' + ico('search',18) + '<input id="sw-query" type="search" value="' + esc(state.query) + '" placeholder="პროდუქტის ძიება" aria-label="პროდუქტის ძიება"></label>' +
      '<select id="sw-branch" aria-label="ფილიალი"><option value="">ყველა ფილიალი</option>' + filterOptions(branchOpts,state.branch) + '</select>' +
      '<button type="button" id="sw-filters" class="sw-filter-button" aria-expanded="' + state.more + '" aria-controls="sw-advanced">' + ico('filter',16) +
      'ფილტრები' + (selectedAdvanced ? ' (' + selectedAdvanced + ')' : '') + '</button><button type="button" id="sw-reset" class="sw-text" hidden>გასუფთავება</button></div>' +
      '<div id="sw-advanced" class="sw-advanced"' + (state.more ? '' : ' hidden') + '><label>თანამშრომელი<select id="sw-employee"><option value="">ყველა თანამშრომელი</option>' + filterOptions(empOpts,state.employee) + '</select></label>' +
      '<label>ფილიალში შემდგომი მიღება<select id="sw-received"><option value="">ყველა სტატუსი</option>' + filterOptions([{value:'arrived',label:'შემოვიდა'},{value:'none',label:'მიღება არ დაფიქსირებულა'},{value:'unknown',label:'დაუდგენელია'}],state.receipt) + '</select></label>' +
      '<label>მოთხოვნის ტიპი<select id="sw-kind"><option value="">ყველა მოთხოვნა</option>' + filterOptions([{value:'unfulfilled',label:'იყო ნაშთი · ვერ მიაწოდეს'},{value:'replenish',label:'ფილიალში შესავსებია'},{value:'purchase',label:'შესყიდვის კანდიდატები'},{value:'unlisted',label:'ქსელის კატალოგში არ არის'},{value:'unknown',label:'დასახელება დასაზუსტებელია'}],state.kind) + '</select></label></div>' +
      '<div id="sw-list"></div><button id="sw-more-rows" class="sw-load" type="button" hidden></button></section><details class="sw-rank"><summary>' + ico('people',18) + '<span>ტოპ თანამშრომლები</span>' + ico('down',16) + '</summary><div class="sw-rank-head">თანამშრომელი <span>მოთხოვნები</span></div><ol id="sw-ranks"></ol></details></div>';
    node('sw-query').addEventListener('input', e => {state.query = e.target.value; state.productId=''; state.limit=10; fill();});
    node('sw-branch').addEventListener('change', e => {state.branch=e.target.value;state.limit=10;fill();});
    node('sw-employee').addEventListener('change',e=>{state.employee=e.target.value;state.limit=10;render();node('sw-employee').focus();});
    node('sw-kind').addEventListener('change',e=>{state.kind=e.target.value;state.limit=10;render();node('sw-kind').focus();});
    node('sw-received').addEventListener('change',e=>{state.receipt=e.target.value;state.limit=10;render();node('sw-received').focus();});
    node('sw-filters').addEventListener('click',()=>{state.more=!state.more;node('sw-advanced').hidden=!state.more;node('sw-filters').setAttribute('aria-expanded',String(state.more));});
    node('sw-reset').addEventListener('click',()=>{reset();render();node('sw-query').focus();});
    node('sw-more-rows').addEventListener('click',()=>{const before=state.limit;state.limit+=10;fill();const next=node('sw-list').querySelectorAll('button')[before];if(next)next.focus();});
    node('sw-list').addEventListener('click',e=>{const row=e.target.closest('[data-sw-row]');if(row)detail(row.dataset.swRow);});
    fill();
  }

  function detail(id) {
    const event = data().events().find(e => String(e.id) === String(id) && e.source === 'store');
    if (!event) return;
    const product = data().product(event.productId);
    const branch = branchFor(event.branchId);
    const range = ui().range();
    const receipt = received(event,range,product);
    const curr = data().stock(event.productId,event.branchId);
    const title = product ? product.name : event.raw;
    const kind = product ? kindTitle(product.kind) : '';
    const outcome = {yes:'მიიღო',no:'ვერ მიიღო',unknown:'არ არის მითითებული'}[event.fulfilled] || 'არ არის მითითებული';
    const item = receipt.item;
    const receiptLine = item ? dateLabel(item.date)+' · '+item.time+' · '+item.qty+' ც.' :
      receipt.key === 'unknown' ? 'დასადგენად საჭიროა პროდუქტის კატალოგთან დაკავშირება.' :
      dateLabel(data().today)+'-ის ჩათვლით მიღების ჩანაწერი არ არის.';
    const raw = event.raw && event.raw !== title ? '<div class="sw-raw">ჩაწერილი დასახელება · ' + esc(event.raw) + '</div>' : '';
    const body = '<div class="sw-detail"><div class="sw-context">' + ico('calendar',16) + esc(dateLabel(event.date)) + ' · ' + esc(event.time) + '</div>' +
      '<h3>' + esc(title) + '</h3>' + (kind ? '<div class="sw-kind">' + esc(kind) + '</div>' : '') + raw +
      '<div class="sw-facts"><div><span>' + ico('store',16) + 'ფილიალი</span><b>' + esc(branch ? branch.name : 'უცნობია') + '</b>' + (branch ? '<small>' + esc(branch.address) + '</small>' : '') + '</div>' +
      '<div><span>' + ico('people',16) + 'ჩაწერა</span><b>' + esc(event.employee || 'უცნობია') + '</b></div></div>' +
      '<div class="sw-detail-status"><b>მოთხოვნილი რაოდენობა</b><span>' +
        (Number.isSafeInteger(event.requestedQty) && event.requestedQty>0 ? event.requestedQty+' ცალი' : 'უცნობია') + '</span></div>' +
      '<div class="sw-stock-pair"><div><span>ნაშთი მოთხოვნისას</span><strong class="' + stockClass(event.stockAt) + '">' + numberStock(event.stockAt) + '</strong></div><div><span>მიმდინარე ნაშთი</span><strong class="' + stockClass(curr) + '">' + numberStock(curr) + '</strong></div></div>' +
      '<div class="sw-detail-status"><b>მიიღო მომხმარებელმა პროდუქტი?</b><span>' + outcome + '</span></div>' +
      '<div class="sw-receipt-detail"><div>' + ico('package',18) + '<b>შემდგომი მიღება ფილიალში</b></div>' + receiptTag(receipt,false) + '<small>' + esc(receiptLine) + '</small></div>' +
      '<details class="an-day-detail an-detail-section"><summary>პროდუქტი და გადაწერები</summary><div class="an-section-body">' +
      ui().catalogAction(event.productId) + ui().transferHistory(event.productId,event.date,data().today,event.branchId) + '</div></details>' +
      '<button id="sw-open-analysis" class="sw-outline" type="button">' + ico('chart',17) + 'პროდუქტის საერთო ანალიზი</button></div>';
    ui().modal('მოთხოვნის დეტალები',body);
    node('sw-open-analysis').addEventListener('click',()=>{ui().close();ui().go('analytics',event.productId);});
  }

  window.StoreView={render,detail};})();