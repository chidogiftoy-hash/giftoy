// Shared by the chat UI and the assigned-workspace notification dispatcher.
globalThis.HRChatRouting=(()=>{
  const tbilisiDay=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tbilisi',year:'numeric',month:'2-digit',day:'2-digit'});
  const absenceTypes=new Set(['paid','unpaid','admin','alt','sick','trip','decret','absence']);
  function onShift(employeeId,now,source,unitId){
    const today=tbilisiDay.format(now), previous=tbilisiDay.format(now-86400000);
    const attendance=(source.attendance||[]).filter(a=>a.employeeId===employeeId&&
      (a.date===today||a.date===previous)&&!a.auto&&!a.simulation&&a.in&&Date.parse(a.in)<=now);
    const open=attendance.filter(a=>!a.out).sort((a,b)=>Date.parse(b.in)-Date.parse(a.in))[0];
    if(open)return !unitId||!open.unitId||open.unitId===unitId;
    const away=(source.applications||[]).some(a=>a.employeeId===employeeId&&a.status==='approved'&&
      absenceTypes.has(a.type)&&a.from<=today&&(a.to||a.from)>=today);
    if(away)return false;
    const time=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
    return (source.shifts||[]).some(shift=>{
      if(shift.employeeId!==employeeId||shift.simulation||(shift.date!==today&&shift.date!==previous)||
        (unitId&&shift.unitId&&shift.unitId!==unitId))return false;
      const schedule=source.schedules.find(row=>row.id===shift.scheduleId);
      if(!schedule||!time.test(schedule.start)||!time.test(schedule.end))return false;
      const start=Date.parse(shift.date+'T'+schedule.start+':00+04:00');
      const end=Date.parse(shift.date+'T'+schedule.end+':00+04:00')+(schedule.end<=schedule.start?86400000:0);
      return now>=start&&now<end&&!attendance.some(a=>a.date===shift.date&&a.out&&Date.parse(a.out)<=now&&
        Date.parse(a.in)<end&&Date.parse(a.out)>=start&&(!a.scheduleId||a.scheduleId===shift.scheduleId));
    });
  }
  function recipients(unitId,exceptEmp,now,source){
    const members=source.employees.filter(e=>e.status==='active'&&e.unitId===unitId&&e.id!==exceptEmp);
    const onDuty=members.filter(e=>onShift(e.id,now,source,unitId));
    // Conversations are visible to their own team; that team also receives off-hours notices.
    return (onDuty.length?onDuty:members).map(e=>e.id);
  }
  return Object.freeze({onShift,recipients});
})();
