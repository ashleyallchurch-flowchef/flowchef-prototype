// Date/week helpers shared across the events, staff and brigade-plan
// pages. getWeekDates/dayLabel/shortDay are ported directly from the
// prototype; resolveWeek is new, for combining one-off events with
// recurring-service defaults (see recurringServices.js).

const WEEKDAY_ABBR = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function getWeekDates(events) {
  const refDates = events.length ? events.map((e) => e.date) : [new Date().toISOString().slice(0, 10)];
  const earliest = refDates.slice().sort()[0];
  const d = new Date(earliest);
  const day = d.getDay(); // 0 = Sun
  const offsetToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + offsetToMonday);
  const out = [];
  for (let i = 0; i < 7; i++) {
    const dt = new Date(d);
    dt.setDate(d.getDate() + i);
    out.push(dt.toISOString().slice(0, 10));
  }
  return out;
}

export function weekdayAbbr(dateStr) {
  const d = new Date(dateStr);
  return WEEKDAY_ABBR[d.getDay()];
}

export function dayLabel(dateStr) {
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
}

export function shortDay(dateStr) {
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

// For each date, combines the real one-off events on that date with a
// "virtual" entry for every standing service whose weekly pattern covers
// that weekday — unless that service already has a real event row for
// this specific date (source_pattern_id set), in which case the real
// row is shown instead and no virtual duplicate is created. Virtual
// entries don't exist in the database until someone turns them into a
// real event.
export function resolveWeek(dates, events, services) {
  const byDate = {};
  dates.forEach((date) => {
    const dayEvents = events.filter((e) => e.date === date);
    const coveredPatternIds = new Set(dayEvents.filter((e) => e.sourcePatternId).map((e) => e.sourcePatternId));
    const weekday = weekdayAbbr(date);
    const virtualServices = services
      .filter((s) => s.daysOfWeek.includes(weekday) && !coveredPatternIds.has(s.id))
      .map((s) => ({
        id: `virtual-${s.id}-${date}`,
        name: s.name,
        date,
        time: s.time,
        covers: s.defaultCovers,
        dishIds: s.dishIds,
        dietary: [],
        unmatched: [],
        isVirtual: true,
        sourcePatternId: s.id,
      }));
    byDate[date] = [...dayEvents, ...virtualServices].sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  });
  return byDate;
}
