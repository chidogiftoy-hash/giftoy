(()=>{
  'use strict';
  const root=document.getElementById('assessment-content');
  const ui=window.AssessmentView,edits=window.AssessmentEdits;
  const names={low:'თანამშრომელი 1',mid:'თანამშრომელი 2',good:'თანამშრომელი 3',none:'თანამშრომელი 4'};
  const keys=Object.keys(names),prefix='chido.assessment.examples.v1.';
  let key,model,state;
  function empty() {return {version:1,revision:0,cases:{},versions:[]}}
  function storage() {
    try{return window.localStorage}catch{return null}
  }
  const isRecord=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  const inRange=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
  function validPolicy(policy) {
    if(!isRecord(policy)||!Array.isArray(policy.caps)||!policy.caps.length||!Array.isArray(policy.points))return false;
    return policy.caps.every((n,i)=>inRange(n,0,Number.MAX_SAFE_INTEGER)&&(!i||n>policy.caps[i-1]))&&
      policy.points.length===policy.caps.length+1&&policy.points.every(n=>inRange(n,-100,0))&&
      (policy.missing==null||inRange(policy.missing,-100,0));
  }
  function validSnapshot(snap) {
    return isRecord(snap)&&['title','plan','fact','time'].every(k=>typeof snap[k]==='string')&&
      inRange(snap.points,-100,5)&&inRange(snap.dayOffset,-1,1);
  }
  function validData(data,id) {
    if(data?.version!==1||!inRange(data.revision,0,Number.MAX_SAFE_INTEGER)||!isRecord(data.cases)||!Array.isArray(data.versions))return false;
    const known=new Set(ui.exampleModel(id).cases.map(c=>c.id));
    return Object.entries(data.cases).every(([k,c])=>known.has(k)&&isRecord(c)&&validSnapshot(c.after)&&Array.isArray(c.history)&&
      c.history.every(h=>isRecord(h)&&validSnapshot(h.before)&&validSnapshot(h.after)&&typeof h.note==='string'))&&
      data.versions.every(v=>isRecord(v)&&isRecord(v.policies)&&Object.entries(v.policies).every(([k,p])=>/^[0-5]$/.test(k)&&validPolicy(p))&&
        (v.weights==null||(Array.isArray(v.weights)&&v.weights.length===6&&v.weights.every(n=>inRange(n,0,100))&&v.weights.reduce((a,b)=>a+b,0)===100))&&
        Array.isArray(v.changes)&&v.changes.every(s=>typeof s==='string')&&typeof v.note==='string');
  }
  function load(id) {
    const store=storage();
    let raw;
    if (store) {
      try {raw=store.getItem(prefix+id)} catch {return {data:empty(),volatile:true}}
    } else return {data:empty(),volatile:true};
    if(raw==null)return {data:empty(),volatile:false};
    try {
      const data=JSON.parse(raw);
      if(!validData(data,id))throw Error();
      return {data,volatile:false};
    } catch {throw Error('თანამშრომლის შენახული შეფასება ვერ გაიხსნა.')}
  }
  function build(id,data) {
    const base=ui.exampleModel(id),cfg=data.versions.at(-1)||{};
    const inherited=base.groups.map(g=>g.weight),weights=cfg.weights||inherited;
    const personalTiming=cfg.policies||{};
    const cases=base.cases.map(c=>{
      const patch=data.cases[c.id];
      const history=(patch?.history||[]).map(h=>({...h,author:h.author==='დემო'?'ცვლილება':h.author,at:new Date(h.at).toLocaleString('ka-GE')}));
      return patch?{...c,...patch.after,corrected:true,rule:c.status==='confirmed'?'შემთხვევა დადასტურებულია.':'საერთო შეფასებაში ჯერ არ ითვლება.',history}:c;
    });
    const result=edits.calculate(weights,cases);
    const groups=base.groups.map((g,i)=>({...g,earned:result.parts[i],weight:weights[i]||0,rules:personalTiming[g.id]?edits.ruleRows(personalTiming[g.id]):g.rules}));
    for(const c of cases)c.counted=!!weights[Number(c.group)];
    return {...base,value:result.value,formula:result.formula,groups,cases,name:names[id],canCorrect:false,attendanceGroup:'1',
      defaultTiming:edits.sampleClocks,personalTiming,personalWeights:cfg.weights||null,inheritedWeights:inherited,
      settingsHistory:data.versions.slice().reverse().map(h=>({...h,author:h.author&&h.author!=='დემო'?h.author:'ცვლილება',at:new Date(h.at).toLocaleString('ka-GE')}))};
  }
  function readModel(id) {
    try {return build(id,load(id).data)}
    catch {return {...build(id,empty()),canCorrect:false,storageIssue:'შენახული შეფასების გახსნა ვერ მოხერხდა.'}}
  }
  function refresh() {
    model=readModel(key);
    model.people=keys.map(id=>({key:id,name:names[id],value:id===key?model.value:readModel(id).value}));
  }
  function fromLocation() {
    const [sample,level,direction]=location.hash.slice(1).split('/');
    key=keys.includes(sample)?sample:'good';refresh();state=ui.initialState();
    if(level==='details')ui.select(model,state,'details','');
    if(level==='direction')ui.select(model,state,'direction',direction);
    const saved=history.state;
    if(saved?.ratingPath===location.hash) {
      if(['impact','all','pending'].includes(saved.history))state.history=saved.history;
      if(saved.opened===''||model.cases.some(c=>c.id===saved.opened))state.opened=saved.opened;
    }
  }
  function draw(focus,top) {
    const home=state.page==='summary';
    document.body.classList.toggle('as-at-home',home);
    root.innerHTML=ui.render(model,state);
    if(!home&&model.storageIssue){
      const msg=document.createElement('p');msg.className='as-save-notice';msg.setAttribute('role','status');
      msg.textContent=model.storageIssue;root.querySelector('.as-view-heading').after(msg);
    }
    if(focus!==false) {
      const controls=root.querySelectorAll('button[data-as-action],select[data-as-history]');
      const target=focus?[...controls].find(el=>focus[0]==='history'?el.hasAttribute('data-as-history'):el.dataset.asAction===focus[0]&&el.dataset.asValue===focus[1]):
        home?root.querySelector('.as-score-hit'):root.querySelector('h1');
      target?.focus({preventScroll:true});
    }
    if(top)window.scrollTo(0,0);
  }
  function saveLocation() {
    const path='#'+key+'/'+state.page+(state.page==='direction'?'/'+state.direction:'');
    const saved={ratingPath:path,history:state.history,opened:state.opened};
    try {
      if(path!==location.hash)history.pushState(saved,'',path);
      else history.replaceState(saved,'',path);
    } catch {if(path!==location.hash)location.hash=path;}
  }
  function activate(action,value) {
    const previous=state.page;
    if(action==='example'&&keys.includes(value)) {
      key=value;refresh();state=ui.initialState();ui.select(model,state,'details','');
    } else if(!ui.select(model,state,action,value))return;
    saveLocation();
    const inline=['case','history','example'].includes(action)&&previous===state.page;
    draw(inline?[action,value]:null,!inline);
    if(action==='pending'){
      const h=root.querySelector('.as-history h2');h?.setAttribute('tabindex','-1');h?.focus({preventScroll:true});h?.scrollIntoView({block:'start'});
    }
  }
  root.addEventListener('click',ev=>{const btn=ev.target.closest('button[data-as-action]');if(btn)activate(btn.dataset.asAction,btn.dataset.asValue)});
  root.addEventListener('change',ev=>{if(ev.target.matches('[data-as-history]'))activate('history',ev.target.value)});
  window.addEventListener('popstate',()=>{fromLocation();draw(null,true)});
  window.addEventListener('storage',ev=>{if(ev.key===null||ev.key.startsWith(prefix)){refresh();draw(false,false)}});
  fromLocation();draw(false,false);
})();
