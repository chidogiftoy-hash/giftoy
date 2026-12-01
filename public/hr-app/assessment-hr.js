// Read-only projections of employee-owned HR records for a selected month.
(()=>{
  'use strict';
  const minute=60000, day=1440*minute;
  const serviceChat='ობიექტების სამსახურებრივი ჩატი';
  const calendar=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tbilisi',year:'numeric',month:'2-digit',day:'2-digit'});
  const time=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tbilisi',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function instant(value){
    if(typeof value!=='string'||!value)return NaN;
    return Date.parse(/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?$/.test(value)?value+'+04:00':value);
  }
  const dayOf=ms=>Number.isFinite(ms)?calendar.format(ms):'';
  const clock=ms=>Number.isFinite(ms)?time.format(ms):'';
  const stamp=ms=>Number.isFinite(ms)?dayOf(ms)+' · '+clock(ms):'';
  const range=(start,end)=>start+(end&&start!==end?' – '+end:'');
  const duration=minutes=>{
    if(!Number.isFinite(minutes))return '—';
    const n=Math.round(minutes),h=Math.floor(n/60),m=n%60;
    return h?h+' სთ'+(m?' '+m+' წთ':''):m+' წთ';
  };
  const factual=r=>!!r&&!r.simulation&&!String(r.id||'').startsWith('simulation:');
  const extra=p=>typeof isExtra==='function'?isExtra(p):p.kind==='extra'||(p.ot&&p.otAppId&&p.kind!=='shift');
  function arrival(p){
    const recorded=instant(p.in),original=instant(p.inReal);
    return Number.isFinite(original)&&original<=recorded?original:recorded;
  }
  const automatic=p=>Boolean(p.auto);
  const dayOnly=value=>typeof value==='string'&&/^\d{4}-\d\d-\d\d$/.test(value)&&dayOf(instant(value+'T00:00'))===value;
  const appName=k=>(typeof APP_TYPES!=='undefined'&&APP_TYPES[k]?.l)||k||'განაცხადი';
  const statusName=(k,labels)=>labels?.[k]?.[0]||k||'სტატუსი უცნობია';
  const typeOfApp=r=>r.type==='remark'&&typeof REMARK_KINDS!=='undefined'&&REMARK_KINDS[r.kind]||appName(r.type);
  function span(sh,schedule){
    if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(schedule?.start)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(schedule.end))return null;
    const start=instant(sh.date+'T'+schedule.start),end=instant(sh.date+'T'+schedule.end);
    return Number.isFinite(start)&&Number.isFinite(end)?[start,end+(end<=start?day:0)]:null;
  }
  function shiftObservation(records,sh){
    const punches=(records.punches.get(sh.date)||[]).filter(p=>!automatic(p)&&!extra(p)&&Number.isFinite(instant(p.in)));
    const linked=punches.filter(p=>{
      if(p.shiftId)return p.shiftId===sh.id;
      if(sh.unitId&&p.unitId&&p.unitId!==sh.unitId)return false;
      if(p.scheduleId)return p.scheduleId===sh.scheduleId&&records.shifts.filter(s=>s.date===sh.date&&s.scheduleId===sh.scheduleId).length===1;
      return records.perDay.get(sh.date)===1;
    });
    const first=linked.reduce((best,p)=>!best||arrival(p)<arrival(best)?p:best,null);
    return {first,ambiguous:!first&&punches.length>0&&records.perDay.get(sh.date)>1};
  }
  function union(intervals){
    const merged=[];
    for(const [start,end] of intervals.slice().sort((a,b)=>a[0]-b[0])){
      const last=merged.at(-1);
      if(last&&start<=last[1])last[1]=Math.max(last[1],end);
      else if(end>start)merged.push([start,end]);
    }
    return merged;
  }
  const length=intervals=>intervals.reduce((n,[start,end])=>n+(end-start)/minute,0);
  function netTime(row,now){
    const a=instant(row.in),b=instant(row.out);
    if(!Number.isFinite(a)||!Number.isFinite(b)||a>b||b>now||!Array.isArray(row.breaks??[]))return null;
    const breaks=[];
    for(const rest of row.breaks||[]){
      const start=instant(rest?.from),end=instant(rest?.to);
      if(!Number.isFinite(start)||!Number.isFinite(end)||end<start||start<a||end>b)return null;
      breaks.push([start,end]);
    }
    const merged=union(breaks),work=[];
    let start=a;
    for(const [from,to] of merged){if(from>start)work.push([start,from]);start=to;}
    if(b>start)work.push([start,b]);
    return {work,breakMinutes:length(merged)};
  }
  const metric=(label,value,key)=>[label,value,key];
  const record=(date,title,value,fields=[],tags=[])=>({date,title,value,tags,fields:fields.filter(x=>x[1]!==null&&x[1]!==undefined&&x[1]!=='')});
  const approvedDaysOff=new Set(['paid','unpaid','sick','decret','alt','admin']);
  const exemptType=t=>approvedDaysOff.has(t)||t==='trip'||t==='absence';
  function attendancePart(ctx){
    const {data,lookup,now,today,employeeId}=ctx;
    const rows=[],work=[],days=new Set(),onTime={count:0,measured:0,minutes:0};
    let planned=0,missing=0,complete=0,incomplete=0,auto=0,plannedMinutes=0;
    for(const sh of data.shifts){
      const sc=lookup('schedules',sh.scheduleId),period=span(sh,sc);
      if(!period)continue;
      const [start,end]=period;
      const leave=data.leave.find(r=>r.from<=sh.date&&(r.to||r.from)>=sh.date);
      const {first,ambiguous}=shiftObservation(data,sh);
      const tags=[];
      let status='დაგეგმილია';
      if(leave)status=appName(leave.type);
      else {
        planned++;tags.push('planned','plan-hours');
        const declared=Number(sc.hours);
        plannedMinutes+=sc.hours!=null&&sc.hours!==''&&Number.isFinite(declared)&&declared>=0?declared*60:Math.max(0,(end-start)/minute-(Number(sc.breakMin)||0));
        if(first){
          const late=Math.max(0,Math.floor((arrival(first)-start)/minute));
          onTime.measured++;
          if(late){onTime.minutes+=late;tags.push('late');status=late+' წთ გვიან';}else{onTime.count++;tags.push('ontime');status='დროული მოსვლა';}
        }else if(sh.date<=today&&end<=now){missing++;tags.push('missing');status=ambiguous?'ცვლასთან კავშირი დასაზუსტებელია':'შესვლის ჩანაწერი მოსაძიებელია';}
        else if(start<=now)status='ცვლა მიმდინარეობს';
      }
      const decision=data.decisions.get(sh.date+'|'+(first?'late':'absence'));
      const reviewed=!leave&&data.perDay.get(sh.date)===1&&decision
        ? (decision.reviewStatus==='pending'?null:decision.excused) : first?.excused;
      const actual=first?arrival(first):NaN;
      rows.push(record(sh.date,sc.name||'გრაფიკის ცვლა',status,[
        ['წყარო','სამუშაო გრაფიკი'],['გრაფიკით',range(sc.start,sc.end)+(end>=instant(sh.date+'T00:00')+day?' · მომდევნო დღეს':'')],
        ['შესვლა',Number.isFinite(actual)?clock(actual)+(dayOf(actual)!==sh.date?' · '+dayOf(actual):''):''],
        ['HR-ის განხილვა',typeof reviewed==='boolean'?(reviewed?'საპატიო':'არასაპატიო'):''],['გრაფიკის ჩანაწერი',sh.id],['შესვლის ჩანაწერი',first?.id]
      ],tags));
    }
    for(const [date,punches] of data.punches){
      for(const p of punches){
        if(p.employeeId!==employeeId)continue;
        const from=instant(p.in),to=instant(p.out),generated=automatic(p);
        let status='',parts=null;
        const tags=[];
        if(generated){auto++;tags.push('automatic');status='გრაფიკიდან ავტომატურად შევსებული';}
        else {
          if(Number.isFinite(from)){days.add(date);tags.push('observed');}
          if(p.autoOut){auto++;tags.push('automatic');status='ავტომატური დასრულება';}
          else if((parts=netTime(p,now))){complete++;tags.push('completed');work.push(...parts.work);status=duration(length(parts.work));}
          else {incomplete++;tags.push('incomplete');status=!p.out&&Number.isFinite(from)?'გასვლა დაუფიქსირებელია':'დრო დასაზუსტებელია';}
        }
        rows.push(record(date,extra(p)?'დამატებითი სამუშაო':'დასწრების ჩანაწერი',status,[
          ['წყარო','დასწრების ტაბელი'],['ფაქტობრივი მოსვლა',p.inReal?stamp(arrival(p)):''],['შესვლა',stamp(from)],['გასვლა',to<=now?stamp(to):''],
          ['აღრიცხული შესვენება',parts?duration(parts.breakMinutes):''],['ჩანაწერი',p.id]
        ],tags));
      }
    }
    const total=complete?duration(length(union(work))):'—',late=onTime.measured-onTime.count;
    return {key:'attendance',title:'დასწრება და სამუშაო დრო',lead:complete?total:planned,caption:complete?'აღრიცხული სამუშაო დრო':'დაგეგმილი ცვლა',rows,
      note:'გეგმა მოიცავს არჩეული თვის ცვლებს. სამუშაო დრო ითვლება დასრულებული შესვლა–გასვლიდან, აღრიცხული შესვენებების გამოკლებით. ღამის ცვლა დაწყების თვეს ეკუთვნის. ავტომატური ჩანაწერები ცალკე ჩანს.',
      metrics:[metric('დაგეგმილი ცვლა',planned,'planned'),metric('გეგმური სამუშაო დრო',planned?duration(plannedMinutes):'—','plan-hours'),metric('დასწრების დღე',days.size,'observed'),
        metric('აღრიცხული სამუშაო დრო',total,'completed'),metric('დროული მოსვლა',onTime.measured?onTime.count+' / '+onTime.measured+' · '+Math.round(100*onTime.count/onTime.measured)+'%':'—','ontime'),
        metric('დაგვიანება',onTime.measured?late+' ცვლა · '+duration(onTime.minutes):'—','late'),metric('შესვლა მოსაძიებელია',missing,'missing'),
        metric('არასრული ტაბელი',incomplete,'incomplete'),metric('ავტომატური ჩანაწერი',auto,'automatic')]};
  }
  function requestsPart(ctx){
    const {source,employeeId,start,end,today,now}=ctx, approved=new Set(),rows=[];
    let ok=0,pending=0,rejected=0,cancelled=0;
    for(const a of source.applications||[]){
      if(!factual(a)||a.employeeId!==employeeId||instant(a.createdAt)>now||!dayOnly(a.from))continue;
      const to=a.to||a.from;
      if(!dayOnly(to)||to<a.from||a.from>end||to<start)continue;
      if(a.status==='approved'){
        ok++;
        if(approvedDaysOff.has(a.type)){
          const last=[to,end,today].sort()[0];
          for(let ms=instant((a.from>start?a.from:start)+'T00:00');dayOf(ms)<=last;ms+=day)approved.add(dayOf(ms));
        }
      }else if(a.status==='pending')pending++;else if(a.status==='rejected')rejected++;else if(a.status==='cancelled')cancelled++;
      rows.push(record(a.from,typeOfApp(a),statusName(a.status,typeof STATUS!=='undefined'?STATUS:null),[
        ['წყარო','განაცხადების რეესტრი'],['მოთხოვნილი პერიოდი',range(a.from,a.to)],['გაგზავნა',stamp(instant(a.createdAt))],
        ['გადაწყვეტილება',stamp(instant(a.decidedAt))],['მოთხოვნილი საათები',a.hours||''],['ჩანაწერი',a.id]
      ],[a.status,...(a.status==='approved'&&approvedDaysOff.has(a.type)&&a.from<=today?['dayoff']:[])]));
    }
    return {key:'requests',title:'განაცხადები და შვებულება',lead:rows.length,caption:'განაცხადი არჩეულ პერიოდში',rows,
      note:'შერჩევა ხდება მოთხოვნილი პერიოდით. სტატუსი ასახავს ბოლო გადაწყვეტილებას. შვებულებისა და ბიულეტენის დღეები ითვლება თვეში ერთხელ თითო კალენდარულ თარიღზე, დღევანდელი დღის ჩათვლით.',
      metrics:[metric('სულ განაცხადი',rows.length,'all'),metric('დადასტურებული',ok,'approved'),metric('განიხილება',pending,'pending'),metric('უარყოფილი',rejected,'rejected'),metric('გაუქმებული',cancelled,'cancelled'),metric('შვებულება და ბიულეტენი',approved.size+' კალ. დღე','dayoff')]};
  }
  function coordinationPart(ctx){
    const {source,employeeId,month,now}=ctx,rows=[],delays=[];
    let received=0,answered=0,waiting=0,initiated=0,claimed=0,replaced=0;
    const inMonth=ms=>ms<=now&&dayOf(ms).startsWith(month+'-');
    function request(item,title,sent,reply,hasAnswer,isWaiting,status,extraFields){
      if(!inMonth(sent))return;
      received++;
      const hasTime=hasAnswer&&Number.isFinite(reply)&&reply>=sent&&reply<=now;
      const responded=hasAnswer&&!(reply>now);
      if(responded)answered++;else if(isWaiting)waiting++;
      if(hasTime)delays.push((reply-sent)/minute);
      rows.push(record(dayOf(sent),title,reply>now?'პასუხი ჯერ არ არის აღრიცხული':status,[['მოთხოვნის შექმნა',stamp(sent)],['თანამშრომლის პასუხი',hasTime?stamp(reply):''],
        ['პასუხამდე გასული დრო',hasTime?duration((reply-sent)/minute):''],...extraFields,['ჩანაწერი',item.id]],['received',...(responded?['answered']:isWaiting?['waiting']:[]),...(hasTime?['timed','average']:[])]));
    }
    for(const s of source.swaps||[]){
      const sent=instant(s.createdAt);
      if(!factual(s)||!inMonth(sent)||(s.fromId!==employeeId&&s.toId!==employeeId))continue;
      const state=statusName(s.status,typeof SWAP_ST!=='undefined'?SWAP_ST:null);
      const fields=[['წყარო','ცვლის გაცვლა'],['ცვლის თარიღი',range(s.dateA||'',s.dateB)],
        ['მენეჯერის ეტაპის ვადა',stamp(instant(s.deadline))],['საბოლოო გადაწყვეტილება',stamp(instant(s.decidedAt))],
        ['ავტომატური დადასტურება',s.decidedBy==='auto'?'დიახ':'']];
      if(s.toId===employeeId)request(s,'გაცვლის შეთავაზება',sent,instant(s.mateAnsweredAt),['yes','no'].includes(s.mateAnswer)||Number.isFinite(instant(s.mateAnsweredAt)),s.status==='awaiting_mate',state,fields);
      else{initiated++;rows.push(record(dayOf(sent),'თანამშრომლის მიერ მოთხოვნილი გაცვლა',state,[...fields,['გაგზავნა',stamp(sent)],['ჩანაწერი',s.id]],['initiated']));}
    }
    for(const c of source.callins||[])if(factual(c)&&c.employeeId===employeeId){
      request(c,'გრაფიკის გარეთ გამოძახება',instant(c.createdAt),instant(c.answeredAt),['accepted','declined','started','done'].includes(c.status),c.status==='sent',
        statusName(c.status,typeof CI_ST!=='undefined'?CI_ST:null),[['წყარო','თანამშრომლის გამოძახება'],['მოსვლის მოთხოვნილი დრო',stamp(instant(c.at))]]);
    }
    for(const a of source.applications||[]){
      const cv=a.coverage;
      if(!factual(a)||a.employeeId===employeeId||!cv?.required?.includes(employeeId))continue;
      const answer=cv.answers?.[employeeId],given=typeof answer?.ok==='boolean';
      request(a,'ობიექტზე ჩანაცვლების მოთხოვნა',instant(a.createdAt),instant(answer?.at),given,a.status==='pending',
        given?(answer.ok?'თანხმობა':'უარი'):a.status==='pending'?'პასუხის მოლოდინში':'მოთხოვნა დახურულია',[['წყარო','განაცხადის ჩანაცვლების პასუხები']]);
    }
    for(const s of source.openshift||[]){
      const at=instant(s.claimedAt);
      if(!factual(s)||s.claimedBy!==employeeId||!inMonth(at))continue;
      claimed++;rows.push(record(dayOf(at),'ღია ცვლის აღება','აღებულია',[['წყარო','ღია ცვლები'],['აღების დრო',stamp(at)],['ცვლის თარიღი',s.date],['ჩანაწერი',s.id]],['claimed']));
    }
    for(const sh of ctx.data.shifts)if(sh.coverFor){
      replaced++;rows.push(record(sh.date,'ჩანაცვლება გრაფიკში','დაგეგმილია',[['წყარო','სამუშაო გრაფიკი'],['განაცხადი',sh.coverFor],['ჩანაწერი',sh.id]],['replaced']));
    }
    // An object is the recipient of a work chat. Only the author's posted reply is personal evidence.
    const conversations=new Map();
    for(const message of source.chatmsg||[]){
      const at=instant(message.at);
      if(!factual(message)||message.byEmp!==employeeId||message.side!=='recipient'||!message.convId||!inMonth(at))continue;
      const conv=ctx.lookup('chatconv',message.convId);
      if(!factual(conv)||conv.chatId!==message.chatId)continue;
      const prior=conversations.get(message.convId);
      if(!prior||at<prior)conversations.set(message.convId,at);
    }
    for(const [id,at] of conversations){
      rows.push(record(dayOf(at),'სამსახურებრივ მიმოწერაში პასუხი','პასუხი დაფიქსირდა',[
        ['წყარო',serviceChat],['ამ თვეში თანამშრომლის პირველი პასუხი',stamp(at)],['საუბარი',id]],['chat']));
    }
    const avg=delays.length?duration(delays.reduce((a,b)=>a+b,0)/delays.length):'—';
    return {key:'coordination',title:'ცვლების გაცვლა და რეაგირება',lead:received?answered+' / '+received:rows.length,caption:received?'პასუხგაცემული / მიღებული მოთხოვნა':'გაცვლისა და რეაგირების ჩანაწერი',rows,
      note:'მოთხოვნები შერჩეულია შექმნის თვის მიხედვით. პასუხის დრო იზომება მოთხოვნის შექმნიდან თანამშრომლის პასუხამდე. მენეჯერის ლოდინი ცალკე ეტაპია. ობიექტის საერთო წერილზე პასუხი ავტორს ეთვლება, პირადი პასუხის ვადა კი არ განისაზღვრება.',
      metrics:[metric('მიღებული მოთხოვნა',received,'received'),metric('თანამშრომელმა უპასუხა',answered,'answered'),metric('ელოდება თანამშრომელს',waiting,'waiting'),metric('პასუხის საშუალო დრო',avg,'average'),
        metric('გაზომილი პასუხი',delays.length,'timed'),metric('ინიციირებული გაცვლა',initiated,'initiated'),metric('აღებული ღია ცვლა',claimed,'claimed'),metric('ჩანაცვლების ცვლა გრაფიკში',replaced,'replaced'),...(conversations.size?[metric('სამსახურებრივი საუბარი პასუხით',conversations.size,'chat')]:[])]};
  }
  function learningPart(ctx){
    const {source,employeeId,month,now,lookup}=ctx,rows=[];
    let acknowledged=0,meetings=0,held=0,done=0,started=0,passed=0,endedWithoutResult=0;
    const inMonth=ms=>ms<=now&&dayOf(ms).startsWith(month+'-');
    for(const a of source.acks||[]){
      const at=instant(a.at);
      if(!factual(a)||a.employeeId!==employeeId||!inMonth(at))continue;
      acknowledged++;rows.push(record(dayOf(at),a.documentSnapshot?.title||lookup('documents',a.docId)?.title||'დოკუმენტის გაცნობა','გაცნობა დადასტურდა',[
        ['წყარო','წესების გაცნობის ჟურნალი'],['დადასტურება',stamp(at)],['ჩანაწერი',a.id]],['ack']));
    }
    for(const r of source.trainings||[]){
      if(!factual(r)||r.empId!==employeeId||!dayOnly(r.date)||!r.date.startsWith(month+'-')||instant(r.at)>now)continue;
      meetings++;if(r.status==='done')held++;
      rows.push(record(r.date,r.title||'შეხვედრა',statusName(r.status,typeof TR_ST!=='undefined'?TR_ST:null),[
        ['წყარო','შეხვედრები და ტრენინგები'],['ჩანიშნული დრო',r.time],['ჩანაწერი',r.id]],r.status==='done'?['meeting','held']:['meeting']));
    }
    for(const r of source.testruns||[]){
      if(!factual(r)||r.employeeId!==employeeId||!['done','in_progress'].includes(r.status))continue;
      const finished=r.status==='done',at=instant(finished?r.endedAt:r.startedAt);
      if(!inMonth(at))continue;
      const test=lookup('tests',r.testId),begin=instant(r.startedAt),windowEnd=instant(test?.endAt);
      const limit=Number(test?.durationMin);
      const timer=limit>0&&Number.isFinite(begin)?begin+limit*minute:Infinity;
      const due=Math.min(timer,Number.isFinite(windowEnd)?windowEnd:Infinity);
      const expired=!finished&&due<=now;
      let status='მიმდინარე',tags=['started'];
      if(finished){
        done++;if(r.passed===true)passed++;
        status=r.pct!=null?r.pct+'%':'დასრულდა';tags=r.passed===true?['done','passed']:['done'];
      }else if(expired){
        endedWithoutResult++;status='ვადა გასულია · შედეგი ჯერ არ არის შენახული';tags=['expired'];
      }else started++;
      rows.push(record(dayOf(at),test?.title||'ტესტის მცდელობა',status,[
        ['წყარო','ტესტების შედეგები'],['დაწყება',stamp(begin)],['დასრულება',finished?stamp(at):''],['მცდელობის ხანგრძლივობა',finished&&Number.isFinite(r.timeSpentSec)?duration(r.timeSpentSec/60):''],['ტესტის ბარათში მითითებული ბოლო ვადა',stamp(windowEnd)],
        ['მცდელობის დროის ლიმიტი',limit>0?duration(limit):''],['ჩაბარება',finished&&typeof r.passed==='boolean'?(r.passed?'ჩააბარა':'ვერ ჩააბარა'):''],['ჩანაწერი',r.id]],tags));
    }
    return {key:'learning',title:'გაცნობა და სწავლება',lead:done||acknowledged||held||rows.length,caption:done?'დასრულებული ტესტის მცდელობა':acknowledged?'დოკუმენტის გაცნობა':held?'ჩატარებული შეხვედრა':'ჩანაწერი',rows,
      note:'გაცნობა ითვლება დადასტურების თარიღით, შეხვედრა — ჩანიშნული დღით, დასრულებული ტესტი — დასრულების თარიღით. ყოველი მცდელობა ცალკე ჩანაწერია.',
      metrics:[metric('დოკუმენტის გაცნობა',acknowledged,'ack'),metric('შეხვედრა',meetings,'meeting'),metric('ჩატარებული შეხვედრა',held,'held'),metric('მიმდინარე მცდელობა',started,'started'),metric('დასრულებული მცდელობა',done,'done'),metric('წარმატებული მცდელობა',passed,'passed'),...(endedWithoutResult?[metric('ვადაგასული მცდელობა შენახული შედეგის გარეშე',endedWithoutResult,'expired')]:[])]};
  }
  // Compare the saved branch schedules with the window used by HR's coverage check.
  function branchPlans(source,month,lookup,from,to,visibleUnits){
    const monthEnd=new Date(Date.UTC(+month.slice(0,4),+month.slice(5),0)).getUTCDate();
    const first=instant(month+'-01T00:00'),next=first+monthEnd*day;
    const byUnit=new Map(),leave=new Map();
    for(const a of source.applications||[]){
      if(!factual(a)||a.status!=='approved'||!exemptType(a.type))continue;
      const rows=leave.get(a.employeeId)||[];rows.push(a);leave.set(a.employeeId,rows);
    }
    for(const sh of source.shifts||[]){
      const at=instant(sh.date+'T00:00');
      if(!factual(sh)||!Number.isFinite(at)||at<first-day||at>=next+day)continue;
      const id=sh.unitId||lookup('employees',sh.employeeId)?.unitId;
      if(!visibleUnits.has(id))continue;
      const interval=span(sh,lookup('schedules',sh.scheduleId));
      if(!interval)continue;
      if(!byUnit.has(id))byUnit.set(id,{scheduled:[],working:[]});
      const plan=byUnit.get(id);
      plan.scheduled.push(interval);
      if(!(leave.get(sh.employeeId)||[]).some(a=>a.from<=sh.date&&(a.to||a.from)>=sh.date))plan.working.push(interval);
    }
    const reports=new Map();
    for(const id of visibleUnits){
      const plan=byUnit.get(id),saved=plan?.scheduled||[],intervals=union(plan?.working||[]),dates=[];
      for(let i=0;i<monthEnd;i++){
        const midnight=first+i*day,date=dayOf(midnight),window=span({date},{start:from,end:to});
        if(!window)break;
        const minutes=intervals.reduce((total,[a,b])=>total+Math.max(0,Math.min(b,window[1])-Math.max(a,window[0]))/minute,0);
        const known=minutes>0||saved.some(([a,b])=>a<midnight+day&&b>midnight);
        const required=(window[1]-window[0])/minute;
        dates.push({date,known,full:minutes===required,minutes,required});
      }
      reports.set(id,dates);
    }
    return reports;
  }
  function sections(ctx){
    const start=ctx.month+'-01', end=new Date(Date.UTC(+start.slice(0,4),+start.slice(5,7),0)).toISOString().slice(0,10);
    const period={...ctx,start,end};
    return [attendancePart,requestsPart,coordinationPart,learningPart].map(build=>{
      const part=build(period);part.rows.sort((a,b)=>b.date.localeCompare(a.date));return part;
    });
  }
  function sourceId(part,row,employeeId,appeals=[]){
    const ref=row.fields.find(([k])=>['გრაფიკის ჩანაწერი','ჩანაწერი','საუბარი'].includes(k))?.[1];
    const table=row.fields.find(([k])=>k==='წყარო')?.[1];
    if(!ref||!table)return '';
    const key=[part,table,ref],id='source:'+JSON.stringify(key);
    if(part!=='coordination'||table!==serviceChat)return id;
    const month=row.date.slice(0,7);
    // Previously the conversation alone identified this employee's first reply of the month.
    const legacy=appeals.some(r=>r.kind==='request'&&r.employeeId===employeeId&&r.caseId===id&&r.date?.slice(0,7)===month);
    return legacy?id:'source:'+JSON.stringify([...key,month]);
  }
  function sourceRows(source,employeeId,month,now){
    const lookup=(table,id)=>(source[table]||[]).find(r=>r.id===id);
    const data={shifts:[],punches:new Map(),perDay:new Map(),decisions:new Map(),leave:[]};
    for(const s of source.shifts||[])if(factual(s)&&s.employeeId===employeeId&&s.date?.startsWith(month)&&span(s,lookup('schedules',s.scheduleId))){
      data.shifts.push(s);data.perDay.set(s.date,(data.perDay.get(s.date)||0)+1);
    }
    for(const p of source.attendance||[])if(factual(p)&&p.employeeId===employeeId&&p.date?.startsWith(month)&&p.date<=dayOf(now)&&!(instant(p.in)>now)){
      if(!data.punches.has(p.date))data.punches.set(p.date,[]);data.punches.get(p.date).push(p);
    }
    data.leave=(source.applications||[]).filter(a=>factual(a)&&a.employeeId===employeeId&&a.status==='approved'&&exemptType(a.type));
    const rows=new Map();
    for(const part of sections({source,employeeId,month,now,today:dayOf(now),lookup,data})){
      for(const r of part.rows){const id=sourceId(part.key,r,employeeId,source.ratingAppeals);if(id&&r.date<=dayOf(now))rows.set(id,{id,date:r.date,reason:r.title,fact:r.value});}
    }
    return rows;
  }
  globalThis.AssessmentHR={sourceId,sourceRows,instant,clock,dayOf,span,shiftObservation,arrival,automatic,exemptType,factual,sections,branchPlans};
})();
