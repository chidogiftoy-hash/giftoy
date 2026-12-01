(()=>{
  'use strict';
  const {escape:esc}=window.AssessmentView;
  const signed=n=>n<0?'−'+Math.abs(n):n>0?'+'+n:'0';
  const attendance={caps:[0,5,15,30],points:[0,-1,-2,-4,-6],missing:-10};
  const sampleClocks={
    '0':{caps:[0,10,30],points:[0,-6,-15,-25]},
    '1':{caps:[0,15,30],points:[0,-4,-8,-12],missing:-20},
    '3':{caps:[0,20],points:[0,-4,-8],missing:-12}
  };
  const newClock={caps:[0,15,30],points:[0,0,0,0]};
  function error(message,field) {return Object.assign(new Error(message),{field})}
  function whole(raw,label,field,min,max=Number.MAX_SAFE_INTEGER) {
    const value=String(raw??'').trim().replace('−','-');
    if (!/^-?\d+$/.test(value)||!Number.isSafeInteger(Number(value))||Number(value)<min||Number(value)>max) throw error(label,field);
    return Number(value);
  }
  function note(data) {
    const value=String(data.get('note')??'').trim();
    if (!value||value.length>1000) throw error('მიუთითე ცვლილების მიზეზი (მაქსიმუმ 1000 სიმბოლო).','note');
    return value;
  }
  function pointsAt(policy,overrun) {
    if (!policy) return null;
    if (overrun==null) return policy.missing??null;
    const index=policy.caps.findIndex(cap=>overrun<=cap);
    return policy.points[index<0?policy.caps.length:index];
  }
  function ruleRows(policy) {
    let previous=-1;
    const rows=policy.caps.map((maximum,i)=>{
      const minimum=previous+1;
      previous=maximum;
      const label=maximum===0?'გეგმის ფარგლებში':(minimum===maximum?maximum:minimum+'–'+maximum)+' წუთის გადაცილება';
      return [label,policy.points[i]];
    });
    rows.push([previous+' წუთზე მეტი გადაცილება',policy.points.at(-1)]);
    if (policy.missing!=null) rows.push(['დადასტურებული შემთხვევა დროის ჩანაწერის გარეშე',policy.missing]);
    return rows;
  }
  function calculate(weights,rows) {
    let total=0,possible=0,bonus=0;
    const parts=weights.map((weight,i)=>{
      const confirmed=rows.filter(c=>Number(c.group)===i && (c.status===2||c.status==='confirmed'));
      if (!weight||!confirmed.length) return null;
      const earned=Math.max(0,weight+confirmed.reduce((sum,c)=>sum+Math.min(c.points,0),0));
      possible+=weight;total+=earned;
      bonus+=confirmed.reduce((sum,c)=>sum+Math.max(c.points,0),0);
      return earned;
    });
    bonus=Math.min(5,bonus);
    const scaled=possible?100*total/possible+bonus:0;
    const value=possible?Math.min(100,Math.round(scaled)):null;
    let formula='მონაცემი არასაკმარისია';
    if(value!==null) {
      if(scaled>100)formula='100 / 100 (ზედა ზღვარი)';
      else if(possible===100&&!bonus)formula=`100 − ${100-total} = ${value}`;
      else formula=`${total} / ${possible} × 100${bonus?' + '+bonus:''} ${Number.isInteger(scaled)?'=':'≈'} ${value}`;
    }
    return {parts,value,total,possible,bonus,formula};
  }
  const clockPattern=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
  const readMinutes=s=>Number(s.slice(0,2))*60+Number(s.slice(3,5));
  function spec(value) {
    const raw=String(value??'');
    const range=/^([^0-9]*)(\d{2}:\d{2})(\s*[–—-]\s*)(\d{2}:\d{2})$/.exec(raw);
    if (range&&clockPattern.test(range[2])&&clockPattern.test(range[4])) return {type:'range',raw,prefix:range[1],start:range[2],sep:range[3],end:range[4]};
    const time=/^([^0-9]*)(\d{2}:\d{2})$/.exec(raw);
    if (time&&clockPattern.test(time[2])) return {type:'clock',raw,prefix:time[1],value:time[2]};
    const duration=/^([^0-9]*)(\d+)(\s*წუთ[^\d]*)$/.exec(raw);
    if (duration) return {type:'minutes',raw,prefix:duration[1],value:duration[2],suffix:duration[3]};
    return {type:'text',raw,value:raw};
  }
  function fieldsFor(c) {
    const plan=spec(c.plan),fact=spec(c.fact);
    const unknown=s=>!s.raw||['დრო დასადგენია','არ არის მითითებული'].includes(s.raw);
    if(plan.type==='clock'&&unknown(fact))Object.assign(fact,{type:'clock',prefix:plan.prefix,value:''});
    if(fact.type==='clock'&&unknown(plan))Object.assign(plan,{type:'clock',prefix:fact.prefix,value:''});
    return {plan,fact};
  }
  function typedField(key,def) {
    const title=key==='plan'?'გეგმური დრო':'ფაქტობრივი დრო';
    if (def.type==='range') return `<fieldset class="as-time-range"><legend>${title}</legend><label>დასაწყისი<input type="time" name="${key}Start" value="${def.start}" required></label><label>დასასრული<input type="time" name="${key}End" value="${def.end}" required></label></fieldset>`;
    if (def.type==='clock') return `<label>${title}<input type="time" name="${key}" value="${esc(def.value)}"></label>`;
    if (def.type==='minutes') return `<label>${title} (წუთი)<input type="number" name="${key}" min="0" step="1" inputmode="numeric" value="${esc(def.value)}" required></label>`;
    return `<label>${key==='plan'?'გეგმით':'ფაქტობრივად'}<input name="${key}" maxlength="600" value="${esc(def.value)}"></label>`;
  }
  function parseField(key,def,data) {
    const read=name=>String(data.get(name)??'').trim();
    const raw=read(key);
    if (def.type==='range') {
      const a=read(key+'Start'),b=read(key+'End');
      if (!clockPattern.test(a)||!clockPattern.test(b)) throw error('მიუთითე დასაწყისი და დასასრული საათისა და წუთის ფორმატით.',key+'Start');
      return def.prefix+a+def.sep+b;
    }
    if(def.type==='clock') {
      if(!raw) return def.value?'':def.raw;
      if(!clockPattern.test(raw))throw error('შეამოწმე დრო. გამოიყენე ფორმატი 00:00–23:59.',key);
      return def.prefix+raw;
    }
    if(def.type==='minutes')return def.prefix+whole(raw,'დრო მიუთითე მთელ წუთებში.',key,0)+def.suffix;
    if(raw.length>600)throw error('შეამოკლე ველის ტექსტი 600 სიმბოლომდე.',key);
    return raw;
  }
  function overrun(type,plan,fact,offset=0) {
    if (type==='clock'&&clockPattern.test(plan)&&clockPattern.test(fact)) return Math.max(0,readMinutes(fact)+1440*offset-readMinutes(plan));
    if (type==='minutes'&&/^\d+$/.test(plan)&&/^\d+$/.test(fact))return Math.max(0,Number(fact)-Number(plan));
    return null;
  }
  const snapshot=c=>({title:String(c.title??c.reason??''),plan:String(c.plan??''),fact:String(c.fact??''),dayOffset:Number(c.dayOffset)||0,time:String(c.time??''),points:Number(c.points)});
  const caseBasis=c=>JSON.stringify([snapshot(c),c.status,c.history?.length||0,c.history?.at(-1)?.at||'']);
  const comparisonLabels={plan:'გეგმით',fact:'ფაქტობრივად',dayOffset:'ფაქტობრივი დღე',time:'ჩანაწერის დრო',points:'ქულა',title:'აღწერა'};
  const dayLabel=d=>d===1?'მომდევნო დღე':d===-1?'წინა დღე':'იგივე დღე';
  function changeList(before,after) {
    const format=(key,value)=>key==='dayOffset'?dayLabel(value):key==='points'?signed(value):value||'—';
    const rows=Object.entries(comparisonLabels).filter(([key])=>before[key]!==after[key]).map(([key,label])=>`<li><b>${label}</b> ${esc(format(key,before[key]))} → ${esc(format(key,after[key]))}</li>`);
    return rows.length?`<ul class="as-changes">${rows.join('')}</ul>`:'';
  }
  function reasonField() {return '<label>ცვლილების მიზეზი<textarea name="note" rows="2" maxlength="1000" required></textarea></label>'}
  function correctionFields(c,model) {
    const before=snapshot(c),{plan,fact}=fieldsFor(c);
    const type=plan.type===fact.type?plan.type:'text';
    const policy=model.personalTiming?.[c.group]||model.defaultTiming?.[c.group]||null;
    const delay=overrun(type,plan.value,fact.value,before.dayOffset);
    const suggestion=delay==null?null:pointsAt(policy,delay);
    const dateOptions=[0,1,-1].map(n=>`<option value="${n}" ${n===before.dayOffset?'selected':''}>${dayLabel(n)}</option>`).join('');
    return `<div class="as-edit-context"><strong>${esc(model.name)}</strong><span>${esc(window.AssessmentView.dateLabel(c.date,c.time))} · ${esc(before.title)}</span></div>
      <div data-correction-fields data-metric="${type}" data-policy="${esc(JSON.stringify(policy))}" data-method="${suggestion===before.points?'auto':'manual'}">
        <div class="as-paired">${typedField('plan',plan)}${typedField('fact',fact)}</div>
        ${type==='clock'?`<label class="as-day-choice">ფაქტობრივი დღე<select name="dayOffset">${dateOptions}</select></label>`:''}
        <label>შემთხვევის ქულა<input type="number" name="points" min="-100" max="5" step="1" value="${before.points}" required></label>
        ${['clock','minutes'].includes(type)?`<div class="as-suggestion"><output data-delay aria-live="polite">${delay==null?'':`გეგმის გადაცილება · ${delay} წუთი`}</output>${policy?`<button type="button" class="as-inline-action" data-use-points ${suggestion==null?'hidden':''}>წესის გამოყენება (${suggestion==null?'—':signed(suggestion)})</button>`:''}</div>`:''}
        <details class="as-extra-fields"><summary>აღწერა და ჩანაწერის დრო</summary><label>შემთხვევის აღწერა<input name="title" maxlength="600" required value="${esc(before.title)}"></label>
          <label>ჩანაწერის დრო<input type="time" name="eventTime" value="${esc(before.time)}"></label></details>
      </div>
      ${reasonField()}`;
  }
  function updatedTitle(c,after,delta,kind) {
    if (kind==='attendance' && delta!=null && /დაწყებ|დაიწყო|დაგვიანება|გამოცხადებ/.test([c.title,c.plan].join(' '))) return delta?'ცვლა '+delta+' წუთით გვიან დაიწყო':'ცვლა დროულად დაიწყო';
    if (kind==='coverage' && delta!=null && /გახსნ|გაიხსნა/.test([c.title,c.plan].join(' '))) return delta?'მაღაზია '+delta+' წუთით გვიან გაიხსნა':'მაღაზია დროულად გაიხსნა';
    if (kind==='response'&&spec(after.fact).type==='minutes') return 'პასუხი გაიცა '+spec(after.fact).value+' წუთში';
    return c.title;
  }
  function correction(c,data,kind) {
    const before=snapshot(c),defs=fieldsFor(c);
    const plan=parseField('plan',defs.plan,data),fact=parseField('fact',defs.fact,data);
    const type=defs.plan.type===defs.fact.type?defs.plan.type:'text';
    const offset=type==='clock'?whole(data.get('dayOffset')??0,'შეამოწმე ფაქტობრივი დღე.','dayOffset',-1,1):before.dayOffset;
    const points=whole(data.get('points'),'ქულა უნდა იყოს მთელი რიცხვი −100-დან +5-მდე.','points',-100,5);
    let time=String(data.get('eventTime')??before.time).trim();
    if(time&&!clockPattern.test(time))throw error('შეამოწმე ჩანაწერის დრო.','eventTime');
    const factInput=String(data.get('fact')??'');
    if (defs.fact.type==='clock'&&factInput!==(defs.fact.value||'')&&time===before.time && (!time||time===defs.fact.value||!defs.fact.value)) time=factInput||String(data.get('plan')||'');
    let title=String(data.get('title')??before.title).trim();
    if(!title||title.length>600)throw error('მიუთითე შემთხვევის მოკლე აღწერა.','title');
    const after={title,plan,fact,dayOffset:offset,time,points};
    if(title===before.title && (plan!==before.plan||fact!==before.fact||offset!==before.dayOffset)) {
      const delta=overrun(type,String(data.get('plan')??''),factInput,offset);
      after.title=updatedTitle(before,after,delta,kind);
    }
    if(Object.keys(before).every(key=>before[key]===after[key]))throw error('შენახვამდე შეცვალე დრო, ქულა ან აღწერა.','points');
    return {before,after,note:note(data)};
  }
  function effectivePolicy(model,id) {return model.personalTiming?.[id]||model.defaultTiming?.[id]||null}
  function timingTable(id,name,policy,enabled,available=true) {
    const cells=policy.caps.map((cap,i)=>`<div class="as-policy-row"><label><span class="as-sr">ზედა ზღვარი ${i+1}, წუთი</span><input type="number" min="0" step="1" name="cap-${id}-${i}" value="${esc(cap)}" required></label>
      <label><span class="as-sr">მონაკვეთი ${i+1}, ქულა</span><input type="number" min="-100" max="0" step="1" name="penalty-${id}-${i}" value="${esc(policy.points[i])}" required></label></div>`).join('');
    const last=policy.points.at(-1);
    return `<fieldset class="as-policy-table" ${enabled?'':'disabled'} ${!enabled&&!available?'hidden':''} data-has-default="${!!available}">
        <legend class="as-sr">${esc(name)} · დრო და ქულები</legend><div class="as-policy-head"><span>გადაცილება, წუთის ჩათვლით</span><span>ქულის ცვლილება</span></div>
        ${cells}<div class="as-policy-row"><span>ბოლო ზღვარზე მეტი</span><label><span class="as-sr">ზღვარზე მეტი, ქულა</span><input name="over-${id}" type="number" min="-100" max="0" value="${esc(last)}" required></label></div>
        ${policy.missing==null?'':`<div class="as-policy-row"><span>დრო დაუფიქსირებელია</span><label><span class="as-sr">დრო დაუფიქსირებელია, ქულა</span><input name="missing-${id}" type="number" min="-100" max="0" value="${esc(policy.missing)}" required></label></div>`}
      </fieldset>`;
  }
  function policyPane(group,model,selected) {
    const id=group.id, own=!!model.personalTiming?.[id], fallback=model.defaultTiming?.[id];
    return `<section data-policy-pane="${esc(id)}" ${id===selected?'':'hidden'}>
      <label class="as-checkbox"><input type="checkbox" name="custom-${esc(id)}" data-enable-policy ${own?'checked':''}>ინდივიდუალური დრო და ქულები</label>
      ${timingTable(id,group.name,effectivePolicy(model,id)||newClock,own,!!fallback)}</section>`;
  }
  function settingsFields(model,selected) {
    if(!model.groups.some(g=>g.id===selected))selected=model.attendanceGroup;
    const options=model.groups.map(g=>`<option value="${esc(g.id)}" ${g.id===selected?'selected':''}>${esc(g.name)}</option>`).join('');
    const weights=model.groups.map(g=>`<label>${esc(g.name)}<input type="number" min="0" max="100" name="weight-${g.id}" value="${esc(g.weight)}" required></label>`).join('');
    const history=(model.settingsHistory||[]).map(h=>`<li><b>${esc(h.author)}</b> · ${esc(h.at)}<p>${esc(h.note)}</p>${(h.changes||[]).map(v=>`<small>${esc(v)}</small>`).join('')}</li>`).join('');
    return `<div class="as-edit-context"><strong>${esc(model.name)}</strong><span>${esc(model.period)}</span></div>
      <p class="as-form-hint">აირჩიე მიმართულება. ინდივიდუალური წესი მხოლოდ ამ თანამშრომელზე ვრცელდება${model.example?'.':' არჩეული თვიდან.'} დადასტურებული შემთხვევის ქულა მის ჩანაწერში სწორდება.</p>
      <label>მიმართულება<select data-policy-select>${options}</select></label>
      ${model.groups.map(g=>policyPane(g,model,selected)).join('')}
      <details class="as-extra-fields"><summary>მიმართულებების მაქსიმალური ქულები</summary>
        <label class="as-checkbox"><input type="checkbox" name="ownWeights" data-enable-weights ${model.personalWeights?'checked':''}>ინდივიდუალური განაწილება</label>
        <fieldset class="as-weight-grid" ${model.personalWeights?'':'disabled'}><legend class="as-sr">მაქსიმალური ქულები</legend>${weights}</fieldset>
        <p class="as-form-hint">ექვსი მიმართულების ქულათა ჯამი უნდა იყოს 100.</p></details>
      ${reasonField()}${history?`<details class="as-extra-fields"><summary>პარამეტრების ისტორია</summary><ol class="as-log">${history}</ol></details>`:''}`;
  }
  function readWeights(groups,data) {
    const weights=[];
    for (const g of groups)weights[Number(g.id)]=whole(data.get('weight-'+g.id),'მაქსიმალური ქულა მიუთითე 0-დან 100-მდე.','weight-'+g.id,0,100);
    if(weights.reduce((a,b)=>a+b,0)!==100)throw error('მიმართულებების ქულათა ჯამი უნდა იყოს 100.','weight-'+groups[0].id);
    return weights;
  }
  function readTiming(id,source,data) {
    const caps=source.caps.map((_,i)=>whole(data.get(`cap-${id}-${i}`),'მიუთითე წუთების არაუარყოფითი მთელი რაოდენობა.',`cap-${id}-${i}`,0));
    const bad=caps.findIndex((n,i)=>i>0&&n<=caps[i-1]);
    if(bad>=0)throw error('ყოველი მომდევნო ზღვარი წინაზე მეტი უნდა იყოს.',`cap-${id}-${bad}`);
    const parse=name=>whole(data.get(name),'დაკლების ქულა მიუთითე −100-დან 0-მდე.',name,-100,0);
    const points=caps.map((_,i)=>parse(`penalty-${id}-${i}`));
    points.push(parse('over-'+id));
    const result={caps,points};
    if(source.missing!=null)result.missing=parse('missing-'+id);
    return result;
  }
  function companyFields(groups,timing,period,lastChange) {
    const weights=groups.map(g=>`<label>${esc(g.name)}<input name="weight-${g.id}" type="number" inputmode="numeric" min="0" max="100" value="${esc(g.weight)}" step="1" required></label>`).join('');
    return `<p class="as-form-hint">მოქმედებს ყველა თანამშრომელზე · ${esc(period)} · ამ თვიდან წესის შემდეგ ცვლილებამდე. შემთხვევის ხელით შესწორებული ქულა შენარჩუნდება.</p>
      <div class="as-weight-title"><h3>მიმართულებების მაქსიმალური ქულები</h3><output data-weight-total aria-live="polite">100 / 100</output></div>
      <fieldset class="as-weight-grid"><legend class="as-sr">მიმართულებების ქულები</legend>${weights}</fieldset>
      <details class="as-extra-fields"><summary>დასწრება · დრო და ქულის დაკლება</summary>${timingTable('0','დასწრება',timing,true)}</details>
      ${lastChange?`<p class="as-form-hint">ბოლო ცვლილება · ${esc(lastChange)}</p>`:''}`;
  }
  function settings(model,data) {
    const policies={},weights=data.get('ownWeights')?readWeights(model.groups,data):null;
    for(const g of model.groups) {
      if(!data.get('custom-'+g.id))continue;
      policies[g.id]=readTiming(g.id,effectivePolicy(model,g.id)||newClock,data);
    }
    const changes=[];
    for (const g of model.groups) {
      const old=model.personalTiming?.[g.id],next=policies[g.id];
      if(JSON.stringify(old)!==JSON.stringify(next)) {
        const show=p=>p?ruleRows(p).map(([label,v])=>label+' '+signed(v)).join(', '):'საერთო წესი';
        changes.push(g.name+' · '+show(old)+' → '+show(next));
      }
      const beforeWeight=g.weight,afterWeight=(weights||model.inheritedWeights)[Number(g.id)]||0;
      if(beforeWeight!==afterWeight)changes.push(g.name+' · მაქსიმუმი '+beforeWeight+' → '+afterWeight);
    }
    if(Boolean(weights)!==Boolean(model.personalWeights))changes.push(weights?'ჩაირთო ქულების ინდივიდუალური განაწილება.':'აღდგა ქულების საერთო განაწილება.');
    if(!changes.length)throw error('შენახვამდე შეცვალე თანამშრომლის წესი ან ქულების განაწილება.');
    return {policies,weights,changes,note:note(data)};
  }
  function showPane(form,id) {
    const select=form.querySelector('[data-policy-select]');
    if(select)select.value=id;
    form.querySelectorAll('[data-policy-pane]').forEach(el=>{el.hidden=el.dataset.policyPane!==id});
  }
  function showError(form,err) {
    const box=form.querySelector('[data-edit-error]');
    if(box){box.hidden=false;box.textContent=err.message}
    const field=err.field && form.elements.namedItem(err.field);
    if (!field) return;
    const pane=field.closest('[data-policy-pane]');if(pane)showPane(form,pane.dataset.policyPane);
    const details=field.closest('details');if(details)details.open=true;
    field.focus();
  }
  function refreshSuggestion(area,apply) {
    const form=area.closest('form'),elements=form.elements;
    const delay=overrun(area.dataset.metric,elements.plan?.value,elements.fact?.value,Number(elements.dayOffset?.value||0));
    const output=area.querySelector('[data-delay]');if(!output)return;
    output.textContent=delay==null?'':`გეგმის გადაცილება · ${delay} წუთი`;
    const policy=JSON.parse(area.dataset.policy);
    const points=delay==null?null:pointsAt(policy,delay);
    const button=area.querySelector('[data-use-points]');
    if(button){button.hidden=points==null;if(points!=null)button.textContent='წესის გამოყენება ('+signed(points)+')'}
    if(points!=null&&(apply||area.dataset.method==='auto')) {elements.points.value=String(points);area.dataset.method='auto';}
  }
  function bind(root) {
    root.addEventListener('change',ev=>{
      const el=ev.target,form=el.closest?.('form');if(!form)return;
      if (el.matches('[data-policy-select]'))showPane(form,el.value);
      if (el.matches('[data-enable-policy]')) {
        const fieldset=el.closest('[data-policy-pane]').querySelector('fieldset');
        fieldset.disabled=!el.checked;fieldset.hidden=!el.checked&&fieldset.dataset.hasDefault==='false';
      }
      if (el.matches('[data-enable-weights]'))el.closest('details').querySelector('fieldset').disabled=!el.checked;
      const area=el.closest('[data-correction-fields]');
      if(area&&['dayOffset','plan','fact'].includes(el.name))refreshSuggestion(area,false);
    });
    root.addEventListener('input',ev=>{
      const el=ev.target,area=el.closest?.('[data-correction-fields]');
      const system=el.closest?.('form[data-rating-form="company"]');
      if(system&&el.name?.startsWith('weight-')){
        const sum=[...system.querySelectorAll('input[name^="weight-"]')].reduce((n,field)=>n+Number(field.value),0);
        const output=system.querySelector('[data-weight-total]');output.textContent=sum+' / 100';output.classList.toggle('as-weight-invalid',sum!==100);
      }
      if(!area)return;
      if(el.name==='points')area.dataset.method='manual';
      if(el.name==='plan'||el.name==='fact')refreshSuggestion(area,false);
    });
    root.addEventListener('click',ev=>{
      const button=ev.target.closest?.('[data-use-points]');
      if(button)refreshSuggestion(button.closest('[data-correction-fields]'),true);
    });
  }
  window.AssessmentEdits={attendance,sampleClocks,calculate,pointsAt,ruleRows,effectivePolicy,caseBasis,changeList,settings,settingsFields,companyFields,readWeights,readTiming,reasonField,correction,correctionFields,showError,bind};
  if(typeof document!=='undefined')bind(document);
})();
