// Shared date helpers for seeding demo data relative to "today", so the
// demo always looks populated for whichever week it happens to be
// opened in, rather than showing hardcoded dates from the past.
export function mondayOfThisWeek() {
  const d = new Date();
  const day = d.getDay(); // 0 = Sun
  const offset = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + offset);
  return d;
}
export function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}
export function iso(date) {
  return date.toISOString().slice(0, 10);
}
