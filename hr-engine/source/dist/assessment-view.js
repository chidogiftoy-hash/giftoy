(()=>{
  'use strict';
  const bands = {
    low: { label: 'საყურადღებო', range: '0–59', sign: '!' },
    mid: { label: 'საშუალო', range: '60–79', sign: '≈' },
    good: { label: 'კარგი', range: '80–100', sign: '✓' },
    none: { label: 'ქულის გარეშე', range: '', sign: '−' }
  };
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const band = value => value == null ? 'none' : value < 60 ? 'low' : value < 80 ? 'mid' : 'good';
  const signed = value => value < 0 ? '−' + Math.abs(value) : value > 0 ? '+' + value : '0';
  const isPending = c => ['pending', 'explanation', 'appeal'].includes(c.status);
  const hasImpact = c => c.status === 'confirmed' && c.counted !== false && c.points !== 0;
  const initialState = () => ({page:'summary', direction:'', history:'impact', opened:null});
  const specificFilters = [['score','ქულის გამოთვლაში ჩართული'],['confirmed','დადასტურებული'],['pending-only','პირველადი გადამოწმება'],['explanation','განმარტების მოლოდინში'],['rejected','არ დადასტურდა'],['appeal','გასაჩივრებული']];
  const historyFilters = [['impact','ქულაზე გავლენა'], ['pending','გადასამოწმებელი'], ['all','ყველა ჩანაწერი']];
  const htmlButton = (action, value, content, cls = '', attrs = '') =>
    `<button type="button" class="${cls}" data-as-action="${action}" data-as-value="${escape(value)}" ${attrs}>${content}</button>`;
  const arrow = '<span class="as-arrow" aria-hidden="true">→</span>';
  const monthNames = ['იანვარი','თებერვალი','მარტი','აპრილი','მაისი','ივნისი','ივლისი','აგვისტო','სექტემბერი','ოქტომბერი','ნოემბერი','დეკემბერი'];
  function periodLabel(month) {
    const [year,number]=String(month).split('-');
    return monthNames[Number(number)-1] ? monthNames[Number(number)-1]+' '+year : String(month);
  }
  function dateLabel(date, time = '') {
    const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || '');
    const text = parts ? `${Number(parts[3])} ${monthNames[Number(parts[2])-1] || parts[2]}` : date || '';
    return [text, time].filter(Boolean).join(' · ');
  }
  function select(model, state, action, value) {
    if(action==='work'&&model.work?.some(section=>section.key===value)){
      Object.assign(state,{page:'work',section:value,workFilter:'all',opened:null});
    }else if(action==='work-filter'&&state.page==='work'){
      const section=model.work?.find(item=>item.key===state.section);
      if(!section||!(value==='all'||section.metrics.some(m=>m[2]===value)))return false;
      state.workFilter=state.workFilter===value?'all':value;
    }else if (action === 'direction' && model.groups.some(g => g.id === value)) {
      Object.assign(state, {page:'direction', direction:value, opened:null});
    } else if (action === 'records' && ['all','confirmed','pending','rejected','score','appeal'].includes(value)) {
      Object.assign(state, {page:'history', direction:'', history:value==='score'&&model.value==null?'all':value, opened:null});
    } else if (action === 'details' || action === 'summary') {
      Object.assign(state, {page:action, direction:'', opened:null});
    } else if (action === 'pending') {
      Object.assign(state, {page:'details', direction:'', history:'pending', opened:null});
    } else if (action === 'history' && [...historyFilters,...(model.example?[]:specificFilters)].some(([key]) => key === value)) {
      Object.assign(state, {history:value, opened:null});
    } else if (action === 'case' && visibleCases(model,state).some(c => c.id === value)) {
      const current = state.opened === null ? visibleCases(model,state)[0]?.id : state.opened;
      state.opened = current === value ? '' : value;
    } else return false;
    return true;
  }
  function visibleCases(model, state) {
    if (state.page === 'direction') {
      const rows=model.cases.filter(c => c.group === state.direction);
      return model.example ? rows.sort((a,b)=>a.groupOrder-b.groupOrder) : rows;
    }
    if (state.history === 'appeal') return model.appealHistory||model.cases.filter(c=>c.appeal||c.status==='appeal');
    if (state.history === 'all') return model.cases;
    if (state.history === 'score') return model.cases.filter(c=>c.status==='confirmed'&&c.counted!==false);
    if (state.history === 'pending' || (model.value === null && state.history === 'impact')) return model.cases.filter(isPending);
    if (state.history !== 'impact') return model.cases.filter(c=>c.status===(state.history==='pending-only'?'pending':state.history));
    return model.cases.filter(hasImpact);
  }
  function rail(value, small = false) {
    const marker = value == null ? '' : `<i class="as-marker as-${band(value)}" style="--as-position:${Math.min(100,Math.max(0,value))}%"></i>`;
    return `<span class="as-rail ${small?'as-rail-mini':''} ${value==null?'as-rail-empty':''}" aria-hidden="true"><span class="as-bands"><i></i><i></i><i></i></span>${marker}</span>`;
  }
  function badge(value) {
    const key = band(value), b = bands[key];
    return `<span class="as-badge as-${key}"><b aria-hidden="true">${b.sign}</b>${b.label}</span>`;
  }
  function teamCard({id,name,unit,position,value}, own=false) {
    const key=band(value);
    const initials=name.trim().split(/\s+/).filter(Boolean).slice(0,2).map(part=>Array.from(part)[0]).join('');
    const status=bands[key].label;
    const label=[own?'ჩემი რეიტინგის დეტალების ნახვა':'',name,value==null?status:value+' / 100',value==null?'':status].filter(Boolean).join(', ');
    const action=own?'data-staff-action="own-rating"':`data-staff-action="person" data-staff-value="${escape(id)}"`;
    return `<button type="button" class="as-team-card as-${key}" ${action} aria-label="${escape(label)}">
      <span class="as-team-who"><span class="as-initials" aria-hidden="true">${escape(initials)}</span><span class="as-identity"><strong>${escape(name)}</strong><small>${escape([unit,position].filter(Boolean).join(' · '))}</small></span></span>
      <span class="as-team-result"><span class="as-team-number">${value??'—'} <small>/ 100</small></span><span class="as-team-band"><i class="as-dot"></i>${status}</span></span>
      ${rail(value,true)}
    </button>`;
  }
  function personOverview(model) {
    const score=htmlButton('records','score',`<span class="as-overall-title">საერთო შეფასება</span><span class="as-team-result"><strong class="as-team-number">${model.value??'—'} <small>/ 100</small></strong>${badge(model.value)}</span>${rail(model.value,true)}`,
      'as-overall as-'+band(model.value),`aria-label="საერთო შეფასება, ${model.value==null?'ქულის გარეშე':model.value+' / 100'} · ქულის ისტორიის ნახვა"`);
    return `<div class="as-person-overview">${score}${model.cases.some(c=>c.canAppeal)?htmlButton('records','all','ფაქტის არჩევა გასაჩივრებისთვის','as-action'):''}${model.appealHistory?.length?htmlButton('records','appeal','საჩივრები · '+model.appealHistory.length,'as-action'):''}</div>`;
  }
  function appealControl(c,source=false){
    const appeal=c.appeal;
    return appeal?`<div class="as-appeal"><strong>${appeal.decision?(appeal.decision.kind==='accept'?(source?'საჩივარი დაკმაყოფილდა · შენიშვნა წყაროს ჩანაწერზე':'საჩივარი დაკმაყოფილდა · შემთხვევა შეფასებიდან ამოიღეს'):'საჩივარი უარყოფილია'):appeal.needsReviewer?'საჩივარი მიღებულია. საჭიროა განმხილველის დანიშვნა.':'საჩივარი მენეჯერის განხილვაშია'}</strong><p>თანამშრომლის კომენტარი · ${escape(appeal.request.note)}</p></div>`:c.canAppeal?`<details class="as-appeal"><summary>ამ ფაქტის გასაჩივრება</summary><form class="as-rating-form" data-fact-appeal="${escape(c.id)}"><label>რას არ ეთანხმები?<textarea name="note" maxlength="1000" required></textarea></label><button type="submit" class="as-action">მენეჯერთან გაგზავნა</button></form></details>`:'';
  }
  function workDetail(part,filter) {
    const label=part.metrics.find(m=>m[2]===filter)?.[0];
    const rows=filter==='all'?part.rows:part.rows.filter(r=>r.tags.includes(filter));
    const metrics=part.metrics.map(([label,value,key])=>htmlButton('work-filter',key,`<span>${escape(label)}</span><b>${escape(value)}</b>`,'as-metric',`aria-pressed="${filter===key}"`)).join('');
    const details=rows.map(r=>`<details class="as-source-record"><summary><span class="as-source-date">${escape(dateLabel(r.date))}</span><strong>${escape(r.title)}</strong><span>${escape(r.value)}</span><i class="as-card-chevron" aria-hidden="true"></i></summary>
      <dl>${r.fields.map(([label,value])=>`<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>${appealControl(r,true)}</details>`).join('');
    return `<div class="as-work-detail"><section class="as-panel"><h2>მაჩვენებლები</h2><div class="as-metrics">${metrics}</div><p class="as-hint">${escape(part.note)}</p></section>
      <section class="as-panel"><header class="as-panel-heading"><h2>${filter==='all'?'წყაროს ჩანაწერები':escape(label)}</h2><span>${rows.length} ჩანაწერი</span></header>
      ${filter!=='all'?htmlButton('work-filter','all','ყველა ჩანაწერი','as-work-reset'):''}
      ${details||'<p class="as-hint">ამ არჩევანს ჩანაწერი არ შეესაბამება.</p>'}</section></div>`;
  }
  function scoreCard(model) {
    const value = model.value, tag = model.name||'თანამშრომელი';
    const context = model.choosePerson
      ? '<button class="as-choose-person" type="button" data-staff-action="list" aria-label="თანამშრომლის არჩევა, '+escape(tag)+'">'+escape(tag)+' <i class="as-down" aria-hidden="true"></i></button>'
      : '<span class="as-person-caption">'+escape(tag)+'</span>';
    const legends = ['low','mid','good'].map(k => `<span class="as-legend-item as-${k}"><strong><i class="as-dot"></i>${bands[k].range}</strong><span>${bands[k].label}</span></span>`).join('');
    const contents = `<div class="as-score-title"><h1>თანამშრომლის შეფასება</h1>${context}</div>
      <span class="as-score-row"><span class="as-score-number">${value ?? '—'} <small>/ 100</small></span>${badge(value)}</span>
      ${rail(value)}<span class="as-ticks"><span>0</span><span>100</span></span>
      <span class="as-legend">${legends}</span>
      <span class="as-null-key"><span><i aria-hidden="true">−</i>მონაცემი არასაკმარისია</span><small>ქულის გარეშე</small></span>`;
    return `<div class="as-score-card"><div class="as-score-layout">${contents}</div>${htmlButton('details','','','as-score-hit',`aria-label="შეფასების დეტალების ნახვა, ${value ?? 'ქულის გარეშე'}${value===null?'':' / 100'}"`)}</div>`;
  }
  function examplePicker(model) {
    const list=model.people || [
      {key:'low',value:56},{key:'mid',value:72},{key:'good',value:86},{key:'none',value:null}
    ];
    return `<section class="as-examples"><h2>თანამშრომლები</h2><div class="as-examples-grid">${list.map(person => {
      const v=person.value, k=band(v), b=bands[k];
      return htmlButton('example',person.key,`<span class="as-option-title"><span><i class="as-dot"></i>${b.label}</span><small>${b.range}</small></span>
        <span class="as-option-score"><b>${v ?? '—'}</b><small>${v==null?'მონაცემი არასაკმარისია':'/ 100'}</small></span>${rail(v,true)}${person.name?`<small class="as-option-person">${escape(person.name)}</small>`:''}`,
        `as-option as-${k}`,`aria-pressed="${model.key===person.key}" aria-label="${person.name?escape(person.name)+', ':''}${b.label}${v==null?'':', '+v+' / 100'}"`);
    }).join('')}</div></section>`;
  }
  function groupButton(group) {
    const {id,name,earned,weight} = group, pct = (earned==null||weight<=0) ? null : 100*earned/weight, k = band(pct);
    const delta = earned==null ? '—' : earned===weight ? 'სრული ქულა' : `${signed(earned-weight)} ქულა`;
    return htmlButton('direction',id,`<span class="as-group-top"><strong>${escape(name)}</strong><b>${earned ?? '—'} / ${weight}</b></span>
      <span class="as-group-foot"><span class="as-group-band as-${k}"><i class="as-meter"><i style="width:${pct??0}%"></i></i>${bands[k].label}</span><small>${delta}</small></span>`, 'as-group-item');
  }
  function caseTag(c) {
    if (c.status === 'confirmed' && c.counted === false) return 'ქულის გარეშე';
    if (c.status === 'confirmed') return c.points===0 ? 'დაკლება · 0 ქულა' : signed(c.points)+' ქულა';
    return c.statusLabel || ({pending:'გადასამოწმებელია',excused:'საპატიო მიზეზი',explanation:'განმარტების მოლოდინში',appeal:'გასაჩივრებულია',rejected:'არ დადასტურდა'}[c.status] || 'ქულის გარეშე');
  }
  function caseContent(c, model) {
    const tag = hasImpact(c) && c.points < 0 ? 'as-loss' : isPending(c) ? 'as-review' : 'as-retain';
    const label = htmlButton('case',c.id,`<span class="as-case-date">${c.filed?'გასაჩივრება · '+escape(dateLabel(c.filed))+' · ფაქტი · ':''}${escape(dateLabel(c.date,c.time))}</span><strong>${escape(c.title)}</strong>
      <span class="as-case-pill ${tag}">${escape(caseTag(c))}</span><i class="as-chevron" aria-hidden="true"></i>`, 'as-case-toggle',`aria-expanded="${c.expanded}"`);
    if (!c.expanded) return `<article class="as-case">${label}</article>`;
    const log=(c.history||[]).map(h=>`<li><b>${escape(h.author)}</b> <small>${escape(h.at)}</small><p>${escape(h.note)}</p>${h.change?`<small>${escape(h.change)}</small>`:''}${h.before&&h.after?window.AssessmentEdits.changeList(h.before,h.after):''}</li>`).join('');
    const appealBox=appealControl(c,Boolean(c.sourceRecord));
    const category=model.groups.find(g=>g.id===c.group)?.name;
    const confirmed=c.status==='confirmed';
    const review=confirmed&&!c.automaticallyRecorded?'განხილვის შედეგი · ფაქტი დადასტურდა':c.statusLabel;
    const context=!model.example?[category,review].filter(Boolean).map(escape).join(' · '):'';
    const values=[['გეგმით',c.plan],['ფაქტობრივად',c.fact&&(c.fact+(c.dayOffset===1?' · მომდევნო დღეს':c.dayOffset===-1?' · წინა დღეს':''))]].filter(([,v])=>v);
    const details = `<div class="as-case-content">${context?`<p class="as-case-context">${context}</p>`:''}${values.length?`<div class="as-facts">${values.map(([label,v])=>`<div><small>${label}</small><b>${escape(v)}</b></div>`).join('')}</div>`:''}
      ${c.rule?`<p>${escape(c.rule)}</p>`:''}${!model.example&&isPending(c)&&c.points?`<p>შესაძლო ცვლილება დადასტურების შემთხვევაში · ${signed(c.points)} ქულა</p>`:''}${c.evidence?`<p class="as-evidence"><b>${c.corrected?'საწყისი წყარო':isPending(c)?'გადამოწმება':'საფუძველი'}</b> · ${escape(c.evidence)}</p>`:''}
      ${appealBox}${log?`<h4>განხილვის ისტორია</h4><ol class="as-log">${log}</ol>`:''}
      </div>`;
    return `<article class="as-case as-expanded ${tag}">${label}${details}</article>`;
  }
  function casePanel(model,state,group) {
    const rows=visibleCases(model,state), opened=state.opened===null?rows[0]?.id:state.opened;
    const filterOpts=[...historyFilters,...(model.example?[]:specificFilters)].filter(([k])=>model.value!==null||k!=='impact');
    const activeFilter=model.value===null&&state.history==='impact'?'pending':state.history;
    const selectFilter=group?'':`<label class="as-filter"><span>ჩანაწერების ფილტრი</span><select data-as-history aria-label="ისტორიის ჩანაწერები">${filterOpts.map(([k,text])=>`<option value="${k}" ${k===activeFilter?'selected':''}>${text}</option>`).join('')}</select></label>`;
    const impact = rows.filter(hasImpact).reduce((sum,c)=>sum+c.points,0);
    let count=`${rows.length} ჩანაწერი`;
    if (!group && activeFilter==='impact') count=`${rows.length} შემთხვევა${impact?' · '+signed(impact)+' ქულა':''}`;
    const header=group||model.example?`<header class="as-panel-heading"><h2>${group?'მიმართულების შემთხვევები':'შემთხვევების ისტორია'}</h2><span>${count}</span></header>${selectFilter}`:
      `<div class="as-history-tools">${selectFilter}<span>${count}</span></div>`;
    return `<section class="as-panel as-history">${header}
      ${rows.length?rows.map(c=>caseContent({...c,expanded:opened===c.id},model)).join(''):`<div class="as-empty"><strong>${group && group.earned==null?'მონაცემი არასაკმარისია':'ჩანაწერი ვერ მოიძებნა'}</strong><p>${!group&&activeFilter==='appeal'?'ჯერ არცერთი ფაქტი არ გაგისაჩივრებია. გასაჩივრებისთვის აირჩიე კონკრეტული ჩანაწერი.':group?'ამ პერიოდში ამ მიმართულებაზე ჩანაწერი არ არის.':'ამ არჩევანის შესაბამისი შემთხვევა ამ პერიოდში არ არის.'}</p>${!group&&activeFilter==='appeal'?htmlButton('records','all','ფაქტების ნახვა','as-action'):''}</div>`}
      ${!group&&(model.example||['all','impact','score'].includes(activeFilter))?`<div class="as-formula"><span>ქულის გამოთვლა</span><b>${escape(model.formula)}</b></div>${model.calculationNote?`<p class="as-calc-note">${escape(model.calculationNote)}</p>`:''}`:''}</section>`;
  }
  function groupList(model) {
    const pending=model.cases.filter(isPending), first=pending[0];
    return `<section class="as-panel"><h2>მიმართულებების შეფასება</h2><p class="as-hint">აირჩიე მიმართულება მისი შემთხვევების სანახავად.</p>
      <div class="as-group-list">${model.groups.map(groupButton).join('')}</div>
      ${model.example&&first?htmlButton('pending','',`<span><b>გადასამოწმებელია · ${pending.length}</b><small>${escape(dateLabel(first.date))} · ${escape(first.title)}</small><small>გადამოწმებამდე ქულა უცვლელია.</small></span>${arrow}`,'as-pending'):''}</section>`;
  }
  function directionSummary(group) {
    const pct=group.earned==null||group.weight<=0?null:100*group.earned/group.weight;
    const ruleList=rows=>rows?.length?`<ul class="as-rules">${rows.map(([text,n])=>`<li><span>${escape(text)}</span><b>${signed(n)} ქულა</b></li>`).join('')}</ul>`:'';
    const configured=group.configured?.length?`<h3 class="as-configured-title">მოქმედი კრიტერიუმები</h3>${ruleList(group.configured)}`:'';
    return `<div class="as-column"><section class="as-panel as-group-score"><h2>მიმართულების შეფასება</h2>
        <div class="as-direction-score"><strong>${group.earned ?? '—'} <small>/ ${group.weight}</small></strong>${badge(pct)}</div>
        <p>მაქსიმუმი ${group.weight} ქულა · ${group.earned==null?'მონაცემი არასაკმარისია':`დაკლებულია ${group.weight-group.earned} ქულა`}</p></section>
      <section class="as-panel"><h2>ქულის წესები</h2>${group.ruleIntro?`<p class="as-rule-note">${escape(group.ruleIntro)}</p>`:''}${ruleList(group.rules)}${configured}<p class="as-rule-note">${escape(group.note||'ერთი შემთხვევა ერთხელ ითვლება. დაკლება ამ მიმართულების მაქსიმუმს არ აღემატება.')}</p></section></div>`;
  }
  function render(model,state) {
    const group=state.page==='direction'?model.groups.find(g=>g.id===state.direction):null;
    if (state.page==='summary') return `<section class="as-assessment as-landing">${scoreCard(model)}</section>`;
    const inHistory=state.page==='history';
    const work=state.page==='work'?model.work?.find(s=>s.key===state.section):null;
    const personalHome=state.page==='details'&&!model.example;
    const title=work?.title||group?.name||(personalHome?model.name:'') || (inHistory?'მომხდარი ფაქტების ისტორია':'შეფასების დეტალები');
    const back=group||inHistory||work?htmlButton('details','','<span aria-hidden="true">←</span> შეფასებაზე დაბრუნება','as-back'):
      model.example?htmlButton('summary','','<span aria-hidden="true">←</span> საერთო შკალა','as-back'):'';
    const profileBack=group||inHistory||work
      ? htmlButton('details','','←','as-back','aria-label="შეფასებაზე დაბრუნება" title="შეფასებაზე დაბრუნება"')
      : '<button type="button" class="as-back" data-staff-action="list" aria-label="თანამშრომლების სიაზე დაბრუნება" title="თანამშრომლების სიაზე დაბრუნება">←</button>';
    const subtitle=[personalHome?'':model.name,model.previewLabel||'',model.period,model.unit].filter(Boolean).map(escape).join(' · ');
    let body;
    if(work) body=workDetail(work,state.workFilter||'all');
    else if(group) body=`<div class="as-columns">${directionSummary(group)}${casePanel(model,state,group)}</div>`;
    else if(inHistory) body=casePanel(model,state,null);
    else if(model.example) body=`${examplePicker(model)}<div class="as-columns">${groupList(model)}${casePanel(model,state,null)}</div>`;
    else body=personOverview(model)+groupList(model);
    return `<section class="as-assessment"><header class="as-view-heading"><div><h1 tabindex="-1">${escape(title)}</h1><p>${subtitle}</p></div>${model.choosePerson&&!model.example?profileBack:back}</header>${body}</section>`;
  }
  function exampleModel(key) {
    const source=window.assessmentExamples, selected=source.scenarios[key];
    if (!selected) return null;
    const groups=source.directions.map((g,i)=>({...g,earned:selected[i].earned}));
    const rows=selected.flatMap(part=>part.caseIds.map((id,groupOrder)=>({...source.cases[id],groupOrder})));
    // Keep the featured event from the detail page first, then the remaining dated events.
    const featured={low:'0-12-0918',mid:'0-12-0918',good:'3-8-1124',none:'1-14-1630'}[key];
    rows.sort((a,b)=>Number(b.id===featured)-Number(a.id===featured)||b.date.localeCompare(a.date)||b.time.localeCompare(a.time));
    const value=selected.every(g=>g.earned===null)?null:groups.reduce((total,g)=>total+g.earned,0);
    return {example:true,key,period:'1–15 ნოემბერი, 2026',groups,cases:rows,value,formula:value===null?'მონაცემი არასაკმარისია':`100 − ${100-value} = ${value}`};
  }
  window.AssessmentView={render,select,visibleCases,band,initialState,exampleModel,dateLabel,periodLabel,escape,teamCard};
})();
