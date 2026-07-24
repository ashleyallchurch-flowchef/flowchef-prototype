// Demo stand-in for lib/events.js, seeded with the prototype's original
// 2 example events, dated relative to "this week" so the Calendar and
// Brigade plan always have something to show regardless of when the
// demo is opened.
import { mondayOfThisWeek, addDays, iso } from './_dates';

const monday = mondayOfThisWeek();

export const EVENTS = [
  { id: 201, name: 'Harcourt Wedding', date: iso(addDays(monday, 5)), time: '18:30', covers: 90, dietary: ['2x vegan', '1x nut allergy'], unmatched: [], sourceContractId: null, dishIds: [1, 3, 4] },
  { id: 202, name: 'Lindfield Corporate Dinner', date: iso(addDays(monday, 3)), time: '19:00', covers: 45, dietary: ['Gluten free x3'], unmatched: ['Cheese board'], sourceContractId: null, dishIds: [2, 5, 6] },
];
let nextId = 300;

export async function fetchEvents() {
  return EVENTS;
}
export async function createEvent(parsed) {
  const ev = {
    id: nextId++,
    name: parsed.name,
    date: parsed.date,
    time: parsed.time,
    covers: parseInt(parsed.covers) || 0,
    dietary: parsed.dietary || [],
    unmatched: parsed.unmatched || [],
    sourceContractId: null,
    dishIds: parsed.dishIds || [],
  };
  EVENTS.push(ev);
  return ev;
}
export async function deleteEvent(id) {
  const i = EVENTS.findIndex((e) => e.id === id);
  if (i !== -1) EVENTS.splice(i, 1);
}
