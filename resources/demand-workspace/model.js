(function(){
'use strict';
const {today,branches,products:items,events:records,balances}=window.workspaceData;
const dayMs=86400000;
const baseMap=new Map(items.map(p=>[p.id,p]));
const locations=new Map(branches.map(b=>[b.id,b]));
const employees=[...new Set(records.map(e=>e.employee).filter(Boolean))].sort();
records.sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time)||b.id.localeCompare(a.id,undefined,{numeric:true}));
const product=id=>baseMap.get(id);
const products=()=>items;
const events=()=>records;
const canonicalId=id=>id;
function stock(id,branch){
  if(product(id)?.kind!=='matched'||!locations.get(branch)?.mapped)return null;
  return balances[id]?.[branch]??0;
}
const catalog = window.workspaceData.catalog || {};
const movements = window.workspaceData.transfers || {};
const moveIndex = new Map();
function transfers(id) {
  if (!moveIndex.has(id)) moveIndex.set(id, (product(id)?.skus || []).flatMap(sku =>
    (movements[sku] || []).map(row => ({...row,sku}))).sort((a,b) =>
      (b.confirmed || b.prepared || b.ordered || '').localeCompare(a.confirmed || a.prepared || a.ordered || '')));
  return moveIndex.get(id);
}
const receiptIndex = new Map();
function receipts(id,branch) {
  if (!receiptIndex.has(id)) {
    const grouped = new Map();
    for (const row of transfers(id)) {
      if (row.status===1 || !row.confirmed || !(row.actual>0)) continue;
      if (!grouped.has(row.to)) grouped.set(row.to,[]);
      grouped.get(row.to).push({date:row.confirmed.slice(0,10),time:row.confirmed.slice(11,19),qty:row.actual});
    }
    receiptIndex.set(id,grouped);
  }
  return receiptIndex.get(id).get(branch) || [];
}
  function date(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw Error('აირჩიეთ სწორი თარიღი.');
    const parsed = new Date(value + 'T00:00:00Z');
    if (!Number.isFinite(+parsed) || parsed.toISOString().slice(0,10) !== value) throw Error('აირჩიეთ სწორი თარიღი.');
    return parsed;
  }
  const iso = (d) => d.toISOString().slice(0,10);
  const advance = (s, n) => iso(new Date(+date(s) + dayMs * n));
  const pad = (v) => String(v).padStart(2,'0');
  function customRange(start,end) {
    const days=Math.round((date(end)-date(start))/dayMs)+1;
    if(days<1 || end>today) throw Error('შეამოწმეთ პერიოდის დასაწყისი და დასასრული.');
    return {start,end,through:end,prevStart:advance(start,-days),prevEnd:advance(start,-1),days};
  }
  const periodDays = {day:1, week:7, month:30};
  function shift(anchor,unit,n) {
    return advance(anchor,n * periodDays[unit]);
  }
  function range(anchor=today,unit='week') {
    return customRange(advance(anchor,1-periodDays[unit]),anchor);
  }

  function networkStock(productId) {
    const id = canonicalId(productId);
    const locations = branches.map(({id:branchId}) => ({branchId, now:stock(id, branchId)}));
    return {
      total:locations.length,
      knownStockUnits:locations.reduce((sum, location) => sum + (location.now ?? 0), 0),
      hasNow:locations.filter(b => b.now !== null && b.now > 0).length,
      unknownNow:locations.filter(b => b.now === null).length,
      branches:locations,
    };
  }
  const inWindow = (date,start,end) => date>=start && date<=end;
  function storeRows(period) {
    return events().filter(e=>e.source==='store' && inWindow(e.date,period.start,period.through));
  }
  // Each store enters a product's cohort once, at its first request in the observed period.
  function branchCoverage(period) {
    const cohorts = new Map();
    const rows = storeRows(period);
    for (let i = rows.length - 1; i >= 0; i--) {
      const request = rows[i];
      if (!request.branchId) continue;
      let stores = cohorts.get(request.productId);
      if (!stores) {
        stores = new Map();
        cohorts.set(request.productId, stores);
      }
      const existing = stores.get(request.branchId);
      if (existing) existing.requests++;
      else stores.set(request.branchId, {branchId:request.branchId, requests:1, first:request});
    }

    const result = new Map();
    const observedEnd = today + 'T23:59:59';
    for (const [id, stores] of cohorts) {
      const tracked = baseMap.get(id)?.kind === 'matched';
      const coverage = {requested:stores.size, had:0, lacked:0, unknownAt:0, hasNow:0,
        unknownNow:0, restocked:0, unknownRestock:0, units:0, refilledFromEmpty:0,
        unknownRefill:0, branches:[]};
      for (const group of stores.values()) {
        const {branchId, first} = group;
        const at = Number.isInteger(first.stockAt) && first.stockAt >= 0 ? first.stockAt : null;
        const now = tracked ? stock(id, branchId) : null;
        const firstTime = first.date + 'T' + first.time;
        const received = tracked ? receipts(id, branchId).filter(r => {
          const time = r.date + 'T' + r.time;
          return r.qty > 0 && time > firstTime && time <= observedEnd;
        }) : [];
        const restockKnown = tracked && locations.has(branchId);
        const units = restockKnown ? received.reduce((sum,r)=>sum+r.qty,0) : null;
        if (at===0 && received.length) coverage.refilledFromEmpty++;
        else if ((at===0 && !restockKnown) || at===null) coverage.unknownRefill++;
        coverage.branches.push({...group, at, now, receipts:received, units, restockKnown});
        if (at === null) coverage.unknownAt++;
        else if (at === 0) coverage.lacked++;
        else coverage.had++;
        if (now === null) coverage.unknownNow++;
        else if (now > 0) coverage.hasNow++;
        if (!restockKnown) coverage.unknownRestock++;
        else if (units>0) { coverage.restocked++; coverage.units+=units; }
        
      }
      result.set(id, coverage);
    }
    return result;
  }
  function networkCoverage(period) {
    const firstByProduct = new Map();
    const rows = events();
    for (let i = rows.length - 1; i >= 0; i--) {
      const event = rows[i];
      if (inWindow(event.date, period.start, period.through) && !firstByProduct.has(event.productId))
        firstByProduct.set(event.productId, event);
    }
    const result = new Map();
    const observedEnd = today + 'T23:59:59';
    for (const [id, first] of firstByProduct) {
      const snapshot = networkStock(id);
      const restockKnown = product(id)?.kind === 'matched';
      const coverage = {...snapshot, first, restockKnown,
        restocked:restockKnown ? 0 : null, receivedUnits:restockKnown ? 0 : null};
      const after = first.date + 'T' + first.time;
      for (const location of coverage.branches) {
        location.receivedUnits = null;
        if (!restockKnown) continue;
        location.receivedUnits = 0;
        for (const receipt of receipts(id, location.branchId)) {
          const timestamp = receipt.date + 'T' + receipt.time;
          if (receipt.qty > 0 && timestamp > after && timestamp <= observedEnd)
            location.receivedUnits += receipt.qty;
        }
        if (location.receivedUnits > 0) {
          coverage.restocked++;
          coverage.receivedUnits += location.receivedUnits;
        }
      }
      result.set(id, coverage);
    }
    return result;
  }
  function analytics(period,channel='all') {
    const map=new Map();
    const days=[];
    const records=events();
    if (period.days>93) {
      const activeDates=new Set(records.filter(e=>inWindow(e.date,period.start,period.through)).map(e=>e.date));
      days.push(...Array.from(activeDates).sort());
    } else {
      for (let d=period.start;d<=period.through;d=advance(d,1)) days.push(d);
    }
    const indexByDate=new Map(days.map((d,i)=>[d,i]));
    const ps=new Map(products().map(p=>[p.id,p]));
    for (const e of records) {
      if (channel==='online' ? e.source==='store' : channel!=='all' && e.source!==channel) continue;
      const current=inWindow(e.date,period.start,period.through);
      if (!current && !inWindow(e.date,period.prevStart,period.prevEnd)) continue;
      if (!map.has(e.productId)) {
        const p=ps.get(e.productId);
        map.set(e.productId,{productId:e.productId,name:p?.name || e.raw,kind:p?.kind || 'unknown',
          current:0,previous:0,delta:0,pct:null,requestedUnits:0,unknownQty:0,counts:{store:0,search:0,chat:0,bot:0},
          series:days.map(date=>({date,count:0}))});
      }
      const row=map.get(e.productId);
      if (current) {
        row.current++;row.counts[e.source]++;
        if (e.requestedQty === null) row.unknownQty++;
        else row.requestedUnits += e.requestedQty;
        row.series[indexByDate.get(e.date)].count++;
      } else row.previous++;
    }
    const order=new Map(Array.from(ps.keys(),(id,i)=>[id,i]));
    return Array.from(map.values(),row=>{
      row.delta=row.current-row.previous;
      row.pct=row.previous ? Math.round(1000*row.delta/row.previous)/10 : null;
      return row;
    }).sort((a,b)=>b.current-a.current || order.get(a.productId)-order.get(b.productId));
  }

window.Demand={catalog,transfers,today,branches,employees,products:items,events,product,stock,networkStock,networkCoverage,receipts,range,customRange,shift,analytics,storeRows,branchCoverage,canonicalId};})();