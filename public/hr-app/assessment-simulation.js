// Read-only stories for the employee analytics simulator. Names, attendance and
// past evaluations are never inputs to scenario selection.
(()=>{
  'use strict';
  const examples=globalThis.assessmentExamples.cases;
  const additional={
    'coverage-35':{title:'მაღაზია 35 წუთით გვიან გაიხსნა',time:'09:35',plan:'გახსნა 09:00',fact:'გახსნა 09:35',points:-25,
      evidence:'გახსნის ჟურნალში პირველი შესვლა 09:35-ზეა. გახსნამდე ობიექტზე სხვა მორიგე არ ყოფილა.',rule:'დაფარვის გარეშე დარჩენილი დრო 30 წუთს აღემატება.'},
    'notice-late':{title:'ტერმინალის ხარვეზის შესახებ მენეჯერს გვიან ეცნობა',time:'12:45',plan:'შეტყობინება 12:10-მდე',fact:'შეტყობინება 12:45-ზე',points:-3,
      evidence:'ხარვეზი სალაროს ჟურნალში 12:00-ზე ჩაიწერა. მენეჯერმა შეტყობინება 12:45-ზე მიიღო.',rule:'შეფერხება დაფიქსირდა, მაგრამ მენეჯერს შეთანხმებულ ვადაში არ ეცნობა.'},
    'leave-cleared':{title:'გაცდენა არ დადასტურდა',time:'09:00',plan:'ტაბელში ცვლის დაწყება 09:00-ზე ჩანდა',fact:'ამ დღისთვის დამტკიცებული იყო შვებულება',points:0,
      evidence:'მენეჯერმა შვებულების დამტკიცების თარიღი და განახლებული გრაფიკი შეადარა.',rule:'თანამშრომელი ამ დღეს ისვენებდა. ქულა შენარჩუნდა.'},
    'handover-cleared':{title:'გადაბარებისას დაკარგულად მიჩნეული შეკვეთა მოიძებნა',time:'18:10',plan:'ერთი ღია შეკვეთის გადაცემა',fact:'შემცვლელმა შეკვეთის მიღება დაადასტურა',points:0,
      evidence:'გადაბარების სიაში შეკვეთის ნომერი და მიმღების დადასტურება მოიძებნა.',rule:'გადამოწმებამ გამოტოვება არ დაადასტურა. ქულა შენარჩუნდა.'}
  };
  // The indices are the stored HR group ids, independent of presentation order.
  const choices=[
    {met:['1-13-0900'],missed:['1-3-1641','1-11-1656']},
    {met:['3-13-1004'],missed:['3-8-1124','3-4-1717']},
    {met:['2-7-1220'],missed:['2-8-1235','2-9-1510']},
    {met:['5-9-1012'],missed:['notice-late']},
    {met:['4-13-1800'],missed:['4-6-1800']},
    {met:['0-10-1800'],missed:['0-12-0918','coverage-35']}
  ];
  function sampler(employeeId,month) {
    let seed=2166136261;
    for(const character of employeeId+'|'+month)seed=Math.imul(seed^character.charCodeAt(0),16777619)>>>0;
    return limit=>{
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return Math.floor((seed/4294967296)*limit);
    };
  }
  function shuffle(values,next) {
    const result=values.slice();
    for(let i=result.length-1;i>0;i--){
      const j=next(i+1);[result[i],result[j]]=[result[j],result[i]];
    }
    return result;
  }
  function reviewTime(time) {
    const [hour,minute]=time.split(':').map(Number),total=hour*60+minute+25;
    return String(Math.floor(total/60)).padStart(2,'0')+':'+String(total%60).padStart(2,'0');
  }
  function rowsFor(employeeId,unit,month,attendancePolicy) {
    const next=sampler(employeeId,month);
    const order=shuffle([0,1,2,3,4,5],next);
    const missed=new Set(order.slice(0,[1,3,5][next(3)]));
    const stories=choices.map((choice,group)=>{
      const options=missed.has(group)?choice.missed:choice.met;
      return {key:options[next(options.length)],group,status:2};
    });
    stories.push(next(2)?{key:'1-14-1630',group:0,status:0}:{key:'4-15-1800',group:4,status:1});
    stories.push(next(2)?{key:'handover-cleared',group:4,status:3}:{key:'leave-cleared',group:0,status:3});
    // Dates are spread over the first half of the selected month. They remain
    // the same on reload, after a rule change, and when another person is added.
    const days=shuffle(Array.from({length:15},(_,i)=>i+1),next);
    const rows=stories.map(({key,group,status},i)=>{
      const base=additional[key]||examples[key],date=month+'-'+String(days[i]).padStart(2,'0');
      let points=base.points, rule=base.rule;
      if(group===0&&status===2&&attendancePolicy){
        const minutes={'1-13-0900':0,'1-3-1641':11,'1-11-1656':26}[key];
        points=globalThis.AssessmentEdits.pointsAt(attendancePolicy,minutes);
        rule=minutes?'გეგმურ და ფაქტობრივ დაწყებას შორის სხვაობა '+minutes+' წუთია. ქულა დათვლილია არჩეული თვის დასწრების წესით.':'თანამშრომელი ცვლის დაწყებისას ადგილზე იყო. ქულა დათვლილია არჩეული თვის დასწრების წესით.';
      }
      const history=[{at:date+'T'+base.time+':00+04:00',author:'საჩვენებელი ჟურნალი',note:base.title,from:0,to:0}];
      if(status!==0)history.push({at:date+'T'+reviewTime(base.time)+':00+04:00',author:'საჩვენებელი მენეჯერი',
        note:status===1?'მიმღებს გადაბარების დადასტურება ეთხოვა. განხილვა გრძელდება.':base.evidence,from:0,to:status});
      return {id:'simulation:'+employeeId+':'+month+':'+i,employeeId,unit,group,date,time:base.time,reason:base.title,
        plan:base.plan,fact:base.fact,evidence:base.evidence,rule,points,status,history};
    });
    return rows.sort((a,b)=>b.date.localeCompare(a.date)||b.time.localeCompare(a.time));
  }
  // November practice uses automatically recorded examples with stable case identifiers.
  const trainingMonth='2026-11';
  function trainingRows(employeeId,unit,month,timing){
    return month===trainingMonth?rowsFor(employeeId,unit,month,timing).map(r=>({...r,training:true,status:2,automaticallyRecorded:true,
      points:r.status===2?r.points:0,history:[{at:r.date+'T'+r.time+':00+04:00',author:'სისტემა · სატესტო ფაქტი',note:r.reason,from:2,to:2}]})):[];
  }
  globalThis.AssessmentSimulation={rowsFor,trainingRows,trainingMonth};
})();
