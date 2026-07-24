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

// A contract's rotation counts in whole days from cycle_start_date,
// wrapping every cycle_length_days — see
// supabase/migration_3_menus_and_contracts.sql. Both dates are parsed
// as UTC midnight so this isn't thrown off by the browser's local
// timezone.
function cycleDayIndex(dateStr, contract) {
  const a = Date.UTC(...dateStr.split('-').map(Number));
  const b = Date.UTC(...contract.cycleStartDate.split('-').map(Number));
  const diffDays = Math.round((a - b) / 86400000);
  return ((diffDays % contract.cycleLengthDays) + contract.cycleLengthDays) % contract.cycleLengthDays;
}

// For each date, combines the real one-off events on that date with a
// "virtual" entry for every standing service whose weekly pattern covers
// that weekday, and every contract whose menu cycle has a menu assigned
// to that day — unless a real event row already exists for this specific
// date and source (source_pattern_id / source_contract_id set), in which
// case the real row is shown instead and no virtual duplicate is created.
// Virtual entries don't exist in the database until someone turns them
// into a real event.
export function resolveWeek(dates, events, services, contracts = [], menus = []) {
  const byDate = {};
  dates.forEach((date) => {
    const dayEvents = events.filter((e) => e.date === date);
    const coveredPatternIds = new Set(dayEvents.filter((e) => e.sourcePatternId).map((e) => e.sourcePatternId));
    const coveredContractIds = new Set(dayEvents.filter((e) => e.sourceContractId).map((e) => e.sourceContractId));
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
    const virtualContracts = contracts
      .filter((c) => !coveredContractIds.has(c.id))
      .map((c) => {
        const cycleDay = c.cycleDays.find((d) => d.dayIndex === cycleDayIndex(date, c));
        const menu = cycleDay && menus.find((m) => m.id === cycleDay.menuId);
        const dishIds = menu ? menu.sections.flatMap((s) => s.dishes.map((d) => d.id)) : [];
        if (!dishIds.length) return null;
        return {
          id: `virtual-contract-${c.id}-${date}`,
          name: c.name,
          date,
          time: '',
          covers: c.defaultCovers,
          dishIds,
          dietary: [],
          unmatched: [],
          isVirtual: true,
          sourceContractId: c.id,
        };
      })
      .filter(Boolean);
    byDate[date] = [...dayEvents, ...virtualServices, ...virtualContracts].sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  });
  return byDate;
}
