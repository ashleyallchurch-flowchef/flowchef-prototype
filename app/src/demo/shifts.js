// Demo stand-in for lib/shifts.js, seeded with a realistic-looking
// weekly rota. Tom's Thursday shift deliberately ends before the
// Lindfield Corporate Dinner's 19:00 start, so "Conflicts this week" on
// Staff allocation has something to show out of the box.
import { mondayOfThisWeek, addDays, iso } from './_dates';

const monday = mondayOfThisWeek();
const d = (n) => iso(addDays(monday, n));

export const SHIFTS = {
  'staff-1': {
    [d(0)]: { start: '08:00', end: '17:00' }, [d(1)]: { start: '08:00', end: '17:00' }, [d(2)]: { start: '08:00', end: '17:00' },
    [d(3)]: { start: '08:00', end: '17:00' }, [d(4)]: { start: '08:00', end: '17:00' }, [d(5)]: { start: '08:00', end: '23:00' },
  },
  'staff-2': {
    [d(1)]: { start: '07:00', end: '16:00' }, [d(2)]: { start: '07:00', end: '16:00' }, [d(3)]: { start: '07:00', end: '16:00' },
    [d(4)]: { start: '07:00', end: '16:00' }, [d(5)]: { start: '07:00', end: '16:00' },
  },
  'staff-3': {
    [d(0)]: { start: '09:00', end: '18:00' }, [d(1)]: { start: '09:00', end: '18:00' },
    [d(2)]: { start: '09:00', end: '18:00' }, [d(3)]: { start: '09:00', end: '18:00' },
  },
  'staff-4': {
    [d(0)]: { start: '08:00', end: '16:00' }, [d(1)]: { start: '08:00', end: '16:00' },
    [d(2)]: { start: '08:00', end: '16:00' }, [d(3)]: { start: '08:00', end: '16:00' },
  },
  'staff-5': {
    [d(0)]: { start: '10:00', end: '19:00' }, [d(1)]: { start: '10:00', end: '19:00' }, [d(2)]: { start: '10:00', end: '19:00' },
    [d(3)]: { start: '10:00', end: '19:00' }, [d(4)]: { start: '10:00', end: '19:00' }, [d(5)]: { start: '12:00', end: '23:00' },
  },
};

export async function fetchShifts() {
  return SHIFTS;
}
export async function setShiftOff(profileId, date) {
  if (SHIFTS[profileId]) delete SHIFTS[profileId][date];
}
export async function setShift(profileId, date, start, end) {
  (SHIFTS[profileId] ||= {})[date] = { start, end };
}
