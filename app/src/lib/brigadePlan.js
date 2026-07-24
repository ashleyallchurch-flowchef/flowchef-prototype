import { getWeekDates, resolveWeek } from './weekPlan';
import { isOnApprovedHoliday } from './holidays';

// Every event this week (real bookings + each standing service's
// forecast for the days it repeat, + each contract's menu-cycle forecast
// for the days it covers) flattened into one list, in the same shape
// either way — so the rest of this file doesn't need to care which is
// which.
export function getResolvedWeekEvents(events, services, contracts = [], menus = []) {
  const dates = getWeekDates(events);
  const byDate = resolveWeek(dates, events, services, contracts, menus);
  return dates.flatMap((d) => byDate[d]);
}

// Ported from the prototype's buildWeeklyPlan(): every event's matched
// dishes, scaled by covers, grouped by day + station, then round-robin
// assigned to any staff member whose skills cover that station.
export function buildWeeklyPlan(resolvedEvents, dishes, staff) {
  const byDate = {};
  resolvedEvents.forEach((ev) => { (byDate[ev.date] ||= []).push(ev); });
  const dates = Object.keys(byDate).sort();

  const staffRotation = {}; // station -> rotation index
  const personBlocks = {}; // profileId -> [{date, event, eventId, eventTime, station, items, role}]
  const unassigned = [];

  dates.forEach((date) => {
    byDate[date].forEach((ev) => {
      const byStation = {};
      ev.dishIds.forEach((id) => {
        const d = dishes.find((x) => x.id === id);
        if (!d) return;
        (byStation[d.station] ||= []).push(d);
      });
      Object.keys(byStation).forEach((station) => {
        const eligible = staff.filter((s) => s.skills.includes(station));
        const items = byStation[station].map((d) => ({
          dish: d.name,
          ingredients: d.ingredients.map((ing) => `${(ing.q * ev.covers).toLocaleString()} ${ing.u} ${ing.n}`),
        }));
        if (!eligible.length) {
          unassigned.push({ date, event: ev.name, station, items });
          return;
        }
        const idx = (staffRotation[station] ||= 0) % eligible.length;
        staffRotation[station]++;
        const person = eligible[idx];
        (personBlocks[person.id] ||= []).push({
          date, event: ev.name, eventId: ev.id, eventTime: ev.time, station, items, role: person.role,
        });
      });
    });
  });

  return { dates, personBlocks, unassigned };
}

// Ported from the prototype's getShiftConflicts(), extended with a
// fourth conflict type ("On approved holiday") since holidays didn't
// exist there.
export function getShiftConflicts(personBlocks, staff, shiftsByProfile, holidays) {
  const conflicts = [];
  Object.keys(personBlocks).forEach((profileId) => {
    const person = staff.find((s) => s.id === profileId);
    if (!person) return;
    const byDate = {};
    personBlocks[profileId].forEach((b) => { (byDate[b.date] ||= []).push(b); });
    Object.keys(byDate).forEach((date) => {
      const blocks = byDate[date];
      const distinctEvents = [...new Set(blocks.map((b) => b.event))];

      if (isOnApprovedHoliday(holidays, profileId, date)) {
        conflicts.push({ name: person.fullName, date, type: 'On approved holiday', detail: `Assigned to ${distinctEvents.join(', ')} but is booked off this day.` });
        return;
      }

      const shift = shiftsByProfile[profileId]?.[date];
      if (!shift) {
        conflicts.push({ name: person.fullName, date, type: 'Not rostered', detail: `Assigned to ${distinctEvents.join(', ')} but has no shift scheduled this day.` });
        return;
      }
      blocks.forEach((b) => {
        if (b.eventTime && (b.eventTime < shift.start || b.eventTime > shift.end)) {
          conflicts.push({ name: person.fullName, date, type: 'Outside shift hours', detail: `${b.event} starts ${b.eventTime}, shift runs ${shift.start}–${shift.end}.` });
        }
      });
      if (distinctEvents.length > 1) {
        conflicts.push({ name: person.fullName, date, type: 'Double-booked', detail: `Assigned to ${distinctEvents.length} events same day: ${distinctEvents.join(' & ')}.` });
      }
    });
  });
  return conflicts;
}
