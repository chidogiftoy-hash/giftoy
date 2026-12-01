const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const work=require('../dist/worktime.js');
function section(c,file,first,next){
  const source=fs.readFileSync(path.resolve(__dirname,'../dist',file),'utf8'),a=source.indexOf(first),b=source.indexOf(next,a+first.length);
  if(a<0||b<0)throw Error('Missing source section: '+first);
  vm.runInContext(source.slice(a,b),c,{filename:file});
}
function setup(){
  const day='2026-11-18',person={id:'employee',status:'active',unitId:'branch'};
  const col={employees:[person],units:[{id:'branch',type:'branch'},{id:'other',type:'branch'}],applications:[],attendance:[],shifts:[],
    schedules:[{id:'morning',start:'09:00',end:'18:00',hours:7.5,breakMin:90,breakStart:'14:00'},{id:'night',start:'16:30',end:'01:30',hours:7.5,breakMin:0}]};
  const byId=(key,id)=>col[key].find(r=>r.id===id),empOf=id=>byId('employees',id),shiftAt=(id,day)=>col.shifts.find(s=>s.employeeId===id&&s.date===day);
  const addDays=(day,n)=>work.dayOf(work.dayStart(day)+n*86400000),calls=[];
  const fixtureNow=Date.parse('2026-11-19T12:00:00+04:00');
  class FixedDate extends Date {static now(){return fixtureNow;}}
  const c=vm.createContext({Date:FixedDate,HRWorktime:work,col,byId,empOf,shiftAt,addDays,unitName:id=>id,fmt:d=>d,dayRange:(from,to)=>{const days=[];for(let d=from;d<=to;d=addDays(d,1))days.push(d);return days;},
    COVER_TYPES:new Set(['paid','unpaid','sick','decret','leave','absence','trip']),APP_TYPES:{paid:{},unpaid:{},sick:{},decret:{},overtime:{hours:true}},COV_FROM:'09:00',COV_TO:'12:00',PATTERN_TYPES:[],
    todayShift:(eid,date)=>byId('schedules',shiftAt(eid,date)?.scheduleId),todayISO:()=>'2026-11-19',r2:n=>Math.round(n*100)/100,lateMin:()=>0,
    isExtra:a=>a.kind==='extra',XT_AUTO_H:()=>8,toast:text=>calls.push(text),attAutoEnd:null,decide:async(id,st)=>{byId('applications',id).status=st;},console});
  section(c,'original-02.js','function wholeDayAway(','const SWAP_ST=');
  section(c,'original-02.js','attAutoEnd=function(a){','/* card: show when it will close');
  section(c,'original-02.js','tsRow=function(e,m){','/* 5-day weekly scheme:');
  return {c,col,day,person,calls};
}
module.exports={work,setup,section};
