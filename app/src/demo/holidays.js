// Demo stand-in for lib/holidays.js.
import { mondayOfThisWeek, addDays, iso } from './_dates';

const monday = mondayOfThisWeek();

export const HOLIDAYS = [
  { id: 'hol-1', profileId: 'staff-3', startDate: iso(addDays(monday, 10)), endDate: iso(addDays(monday, 12)), status: 'pending', note: 'Long weekend' },
];
let nextId = 2;

export async function fetchHolidays() {
  return HOLIDAYS;
}
export async function createHoliday({ profileId, startDate, endDate, note, status }) {
  const h = { id: 'hol-' + nextId++, profileId, startDate, endDate, note: note || '', status };
  HOLIDAYS.push(h);
  return h;
}
export async function decideHoliday(id, status) {
  const h = HOLIDAYS.find((x) => x.id === id);
  if (h) h.status = status;
}
export async function deleteHoliday(id) {
  const i = HOLIDAYS.findIndex((h) => h.id === id);
  if (i !== -1) HOLIDAYS.splice(i, 1);
}
export function isOnApprovedHoliday(holidays, profileId, date) {
  return holidays.some((h) => h.profileId === profileId && h.status === 'approved' && date >= h.startDate && date <= h.endDate);
}
