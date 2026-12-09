/* Dates and recorded intervals shared by the roster, attendance and timesheet. */
(function (root) {
  'use strict';
  const DAY = 86400000;
  const HOUR = 3600000;
  function dayStart(day) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return NaN;
    const utc = Date.parse(day + 'T00:00:00Z');
    if (!Number.isFinite(utc) || new Date(utc).toISOString().slice(0, 10) !== day) return NaN;
    return utc - 4 * HOUR;
  }
  function dayOf(ms) { return new Date(ms + 4 * HOUR).toISOString().slice(0, 10); }
  function minutes(time) {
    if (time === '24:00') return 1440;
    return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time) ? Number(time.slice(0, 2)) * 60 + Number(time.slice(3)) : NaN;
  }
  function instant(value) {
    if (typeof value === 'number') return value;
    if (typeof value !== 'string' || !value) return NaN;
    const unzoned = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(value);
    return Date.parse(unzoned ? value + '+04:00' : value);
  }
  function span(day, schedule) {
    const midnight = dayStart(day), start = minutes(schedule?.start), end = minutes(schedule?.end);
    if (![midnight,start,end].every(Number.isFinite)) return null;
    return [midnight + start * 60000, midnight + end * 60000 + (end <= start ? DAY : 0)];
  }
  function shiftForPunch(at, scheduleOn) {
    const today = dayOf(at), previous = dayOf(at - DAY);
    let day = today, schedule = scheduleOn(today), interval = span(today, schedule);
    if (!interval || at < interval[0]) {
      const night = scheduleOn(previous), nightSpan = span(previous, night);
      if (nightSpan && at >= nightSpan[0] && at < nightSpan[1]) {
        day = previous; schedule = night; interval = nightSpan;
      }
    }
    return {day, schedule, start:interval?.[0], end:interval?.[1],
      minutesLate:interval ? Math.max(0, Math.floor((at - interval[0]) / 60000)) : 0};
  }
  function needsLateReason(plan, grace) {
    const minutes = Number(grace ?? 5);
    return plan.minutesLate > (Number.isFinite(minutes) ? Math.max(0, minutes) : 5);
  }
  function validLateReason(text) { return typeof text === 'string' && text.trim().length >= 5; }
  // Only a new, open punch enters this workflow. Closing, resuming or reviewing an old record keeps its history.
  function startIssue(data, before, row, now) {
    if (!row?.in || row.out || before?.in) return '';
    if (data.attendance?.some(other => other.id !== row.id && other.employeeId === row.employeeId && other.in && !other.out)) return 'open';
    if (row.kind === 'extra') return '';
    const at = instant(row.inReal || row.in);
    if (!Number.isFinite(at)) return 'time';
    const plan = shiftForPunch(at, day => {
      const shift = data.shifts?.find(item => item.employeeId === row.employeeId && item.date === day);
      return shift && data.schedules?.find(item => item.id === shift.scheduleId);
    });
    const grace = data.settings?.find(item => item.id === 'main')?.lateGrace;
    if (row.date !== plan.day) return 'day';
    // 2026-12-09: once the shift has ended, an arrival can no longer be recorded for it (the shift counts as missed).
    // `now` is the server clock for a person's own punch (2 minutes of slack for a slow connection), so a page
    // opened earlier or a wrong phone clock cannot get around the rule. A night shift ends on the next day (span()).
    const clock = Number.isFinite(now) ? Math.max(at, now - 120000) : at;
    if (plan.schedule && Number.isFinite(plan.end) && clock >= plan.end) return 'ended';
    return needsLateReason(plan, grace) && !validLateReason(row.comment) ? 'reason' : '';
  }
  function union(intervals) {
    const result = [];
    for (const [a,b] of intervals.filter(([a,b]) => Number.isFinite(a) && Number.isFinite(b) && b > a).sort((x,y) => x[0] - y[0])) {
      const last = result[result.length - 1];
      if (last && a <= last[1]) last[1] = Math.max(last[1], b);
      else result.push([a,b]);
    }
    return result;
  }
  function subtract(interval, pauses) {
    const [start,end] = interval, result = [];
    let cursor = start;
    for (const [a,b] of union(pauses.map(([x,y]) => [Math.max(start,x),Math.min(end,y)]))) {
      if (a > cursor) result.push([cursor,a]);
      cursor = b;
    }
    if (end > cursor) result.push([cursor,end]);
    return result;
  }
  function scheduleBreak(schedule) {
    if (schedule.breakStart) return schedule.breakStart;
    if (schedule.breakStart === '') return '';
    const pair = /(\d{2}:\d{2})\s*[–—-]\s*(\d{2}:\d{2})/.exec(schedule.breakNote || '');
    if (!pair) return '';
    const duration = (minutes(pair[2]) - minutes(pair[1]) + 1440) % 1440;
    return duration === Number(schedule.breakMin) ? pair[1] : '';
  }
  function planned(day, schedule) {
    const whole = span(day, schedule);
    if (!whole) return {known:[],possible:[]};
    const duration = Number(schedule.breakMin || 0);
    if (duration === 0) return {known:[whole],possible:[whole]};
    if (!Number.isFinite(duration) || duration < 0 || duration * 60000 >= whole[1]-whole[0]) return {known:[],possible:[]};
    let pause = dayStart(day) + minutes(scheduleBreak(schedule)) * 60000;
    if (pause < whole[0]) pause += DAY;
    if (!Number.isFinite(pause) || pause < whole[0] || pause + duration * 60000 > whole[1]) return {known:[],possible:[whole]};
    const work = subtract(whole, [[pause,pause + duration * 60000]]);
    return {known:work,possible:work};
  }
  function isRecorded(row) {
    return Boolean(row && !row.auto && !row.simulation && !String(row.id || '').startsWith('simulation:') && Number.isFinite(instant(row.in)));
  }
  function recorded(row, endIfOpen) {
    if (!isRecorded(row)) return [];
    const start = instant(row.in), end = row.out ? instant(row.out) : endIfOpen;
    if (!Number.isFinite(end) || end <= start || end - start > 7 * DAY) return [];
    const breaks = row.breaks ?? [];
    if (!Array.isArray(breaks)) return [];
    const pauses = [];
    for (const pause of breaks) {
      const a = instant(pause?.from), b = pause?.to ? instant(pause.to) : end;
      if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return [];
      pauses.push([a,b]);
    }
    return subtract([start,end], pauses);
  }
  function hours(intervals,start,end) {
    return union(intervals.map(([a,b]) => [Math.max(a,start),Math.min(b,end)])).reduce((count,[a,b]) => count + (b-a)/HOUR, 0);
  }
  function geofence(distance,accuracy,radius) {
    if (![distance,accuracy,radius].every(Number.isFinite) || distance < 0 || accuracy < 0 || radius <= 0) return 'unknown';
    if (distance + accuracy <= radius) return 'inside';
    if (distance - accuracy > radius) return 'outside';
    return 'uncertain';
  }
  const api = Object.freeze({dayStart,dayOf,minutes,instant,span,shiftForPunch,needsLateReason,validLateReason,startIssue,union,subtract,planned,scheduleBreak,isRecorded,recorded,hours,geofence});
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HRWorktime = api;
})(globalThis);
