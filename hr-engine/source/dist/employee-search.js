/* Personal-space search: explicit fields and per-record visibility, no raw dumps. */
(function(){
  function rows(){
    if(!S.me||!S.emp||S.workspace==='admin')return [];
    var out=[],id=S.emp.id,unit=S.emp.unitId;
    function add(group,title,detail,route,param,kind){out.push({group:group,title:String(title||''),detail:String(detail||''),route:route,param:param,kind:kind});}
    V3NAV(0,0).filter(function(n){return n[0]!=='_'&&n[0].indexOf('__')!==0&&n[0]!=='selfsearch';}).forEach(function(n){add('გვერდები და ფუნქციები',n[1],'',n[0]);});
    [['ახალი განაცხადი','შვებულება ბიულეტენი ზეგანაკვეთური','requests'],['კვირის გრაფიკი','ცვლები სამუშაო დრო','work'],['ცვლის გაცვლა','გაცვლის მოთხოვნები','swaps'],['ჩემი ტაბელი','ნამუშევარი დრო დასწრება','timesheet'],['ჩემი შეტყობინებები','წაკითხული წაუკითხავი','notifications']].forEach(function(x){add('გვერდები და ფუნქციები',x[0],x[1],x[2]);});
    (col.applications||[]).filter(function(x){return x.employeeId===id;}).forEach(function(x){add('ჩემი განაცხადები',(APP_TYPES[x.type]||{}).l||x.type,[x.id,x.from,x.to,(STATUS[x.status]||[])[0]||x.status,x.reason].filter(Boolean).join(' · '),'apps',x.id,'application');});
    (col.shifts||[]).filter(function(x){return x.employeeId===id;}).forEach(function(x){var sc=byId('schedules',x.scheduleId)||{};add('ჩემი გრაფიკი',x.date,[sc.name,sc.start,sc.end].filter(Boolean).join(' · '),'schedules',x.id,'shift');});
    (col.attendance||[]).filter(function(x){return x.employeeId===id;}).forEach(function(x){add('ჩემი დასწრება',x.date,[x.in,x.out,x.note].filter(Boolean).join(' · '),'timesheet',x.id,'attendance');});
    (col.documents||[]).filter(function(x){return !x.unitId||x.unitId===unit;}).forEach(function(x){add('ხელმისაწვდომი დოკუმენტები',x.title,[x.category,x.body].filter(Boolean).join(' · '),'docs');});
    (col.gendocs||[]).filter(function(x){return x.employeeId===id;}).forEach(function(x){add('ჩემი დოკუმენტები',x.title,[x.cat,x.createdAt].filter(Boolean).join(' · '),'gendocs');});
    (col.notifications||[]).filter(function(x){return x.employeeId===id&&nSpaceOf(x)==='personal';}).forEach(function(x){add('ჩემი შეტყობინებები',x.text,x.at,'notifications');});
    (col.surveys||[]).filter(function(x){return x.status==='active'&&svFor(x,id);}).forEach(function(x){add('გამოკითხვები',x.title,x.description||'','surveys');});
    return out;
  }
  window.HRPersonalSearchRows=rows;
  window.hrSearchType=function(input){S._personalQ=input.value;clearTimeout(S._personalSearchTimer);S._personalSearchTimer=setTimeout(function(){render();var el=document.getElementById('personal-search');if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length);}},180);};
  window.hrSearchOpen=function(index){
    const selected=S._personalResults?.[index];
    if(!selected)return;
    const current=rows().find(r=>r.group===selected.group&&r.title===selected.title&&r.detail===selected.detail&&r.param===selected.param);
    if(!current)return;
    if(current.kind==='application')return appModal(current.param);
    if(current.kind==='shift'||current.kind==='attendance'){
      const shift=current.kind==='shift';
      const record=byId(shift?'shifts':'attendance',current.param);
      if(!record||record.employeeId!==S.emp.id||!/^\d{4}-\d{2}-\d{2}$/.test(record.date))return;
      if(shift){
        S.week=weekStart(record.date);
        S.schedUnit=S.emp.unitId;
        S.tab.sch='';
      }else S.month=record.date.slice(0,7);
    }
    go(current.route);
  };
  EXTRA_VIEWS.selfsearch=function(){
    if(!S.emp||S.workspace==='admin')return '<div class="card">ძიება ხელმისაწვდომია პირად სივრცეში.</div>';
    var q=(S._personalQ||'').trim().toLowerCase(),words=q.split(/\s+/).filter(Boolean);
    var matches=rows().filter(function(r){var hay=(r.title+' '+r.detail+' '+r.group).toLowerCase();return words.every(function(w){return hay.indexOf(w)!==-1;});});
    S._personalResults=matches;
    var groups={};matches.forEach(function(r,i){(groups[r.group]||(groups[r.group]=[])).push({row:r,index:i});});
    var body=Object.keys(groups).map(function(g){return '<section class="card ps-results"><h2>'+esc(g)+'</h2>'+groups[g].map(function(x){return '<button class="ps-result" onclick="hrSearchOpen('+x.index+')"><strong>'+esc(x.row.title)+'</strong><span>'+esc(x.row.detail)+'</span></button>';}).join('')+'</section>';}).join('');
    return '<div class="page-head"><h1>ძიება</h1></div><label class="ps-input"><span class="ico">'+ICONS.search+'</span><input id="personal-search" aria-label="ძიება" placeholder="ძიება…" value="'+esc(S._personalQ||'')+'" oninput="hrSearchType(this)" autocomplete="off"></label><p class="small muted">გვერდები, ჩემი განაცხადები, გრაფიკი, დასწრება, დოკუმენტები, შეტყობინებები და გამოკითხვები. ჩატის ტექსტი და ფაილების შიგთავსი ამ ძიებაში არ შედის.</p><p>ნაპოვნია: '+matches.length+'</p>'+ (body||'<div class="card empty">შედეგი ვერ მოიძებნა.</div>');
  };
  V3MAP.selfsearch=EXTRA_VIEWS.selfsearch;V3TITLE.selfsearch='ძიება';ICONS.selfsearch=ICONS.search;
  if(typeof GICONS!=='undefined')GICONS.selfsearch=GICONS.search;
  var style=document.createElement('style');style.textContent='.ps-input{display:flex;gap:12px;align-items:center;background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:16px}.ps-input input{border:0;background:transparent;width:100%;font-size:20px;color:var(--fg);outline:none}.ps-input:focus-within{outline:2px solid var(--accent)}.ps-results{margin-bottom:14px}.ps-result{display:flex;flex-direction:column;gap:6px;width:100%;text-align:left;padding:16px 0;border:0;border-bottom:1px solid var(--line);background:transparent;color:var(--fg);font:inherit;cursor:pointer;overflow-wrap:anywhere}.ps-result span{font-size:13px;color:var(--muted);white-space:pre-wrap}.ps-result:focus-visible{outline:2px solid var(--accent)}';document.head.appendChild(style);
  render();
})();
