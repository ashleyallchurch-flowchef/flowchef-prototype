import { useEffect, useState } from 'react';
import { fetchProfiles } from '../lib/profiles';
import { fetchEvents } from '../lib/events';
import { fetchDishes } from '../lib/dishes';
import { fetchRecurringServices } from '../lib/recurringServices';
import { fetchContracts } from '../lib/contracts';
import { fetchMenus } from '../lib/menus';
import { fetchShifts, setShiftOff as saveShiftOff, setShift as saveShift } from '../lib/shifts';
import { fetchHolidays } from '../lib/holidays';
import { getResolvedWeekEvents, buildWeeklyPlan, getShiftConflicts } from '../lib/brigadePlan';
import { getWeekDates, shortDay, dayLabel } from '../lib/weekPlan';
import RotaGrid from './staff/RotaGrid';
import SkillsGrid from './staff/SkillsGrid';
import HolidaysPanel from './staff/HolidaysPanel';

export default function Staff() {
  const [staff, setStaff] = useState([]);
  const [events, setEvents] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [services, setServices] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [menus, setMenus] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [shiftsByProfile, setShiftsByProfile] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [s, e, d, sv, c, m, h] = await Promise.all([
        fetchProfiles(), fetchEvents(), fetchDishes(), fetchRecurringServices(), fetchContracts(), fetchMenus(), fetchHolidays(),
      ]);
      setStaff(s);
      setEvents(e);
      setDishes(d);
      setServices(sv);
      setContracts(c);
      setMenus(m);
      setHolidays(h);
      const weekDates = getWeekDates(e);
      setShiftsByProfile(await fetchShifts(weekDates));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSetOff(profileId, date, off) {
    // Update the screen immediately, then save; a failed save just
    // reloads everything so the screen matches the database again.
    setShiftsByProfile((prev) => {
      const next = { ...prev, [profileId]: { ...prev[profileId] } };
      if (off) delete next[profileId][date];
      else next[profileId][date] = { start: '09:00', end: '17:00' };
      return next;
    });
    try {
      if (off) await saveShiftOff(profileId, date);
      else await saveShift(profileId, date, '09:00', '17:00');
    } catch (e) {
      setError(e.message);
      load();
    }
  }

  async function handleSetTime(profileId, date, field, value) {
    setShiftsByProfile((prev) => ({
      ...prev,
      [profileId]: { ...prev[profileId], [date]: { ...prev[profileId][date], [field]: value } },
    }));
    const current = shiftsByProfile[profileId][date];
    const start = field === 'start' ? value : current.start;
    const end = field === 'end' ? value : current.end;
    try {
      await saveShift(profileId, date, start, end);
    } catch (e) {
      setError(e.message);
      load();
    }
  }

  if (loading) return <p style={{ color: 'var(--ink-soft)' }}>Loading staff allocation…</p>;

  const weekDates = getWeekDates(events);
  const resolvedEvents = getResolvedWeekEvents(events, services, contracts, menus);
  const { personBlocks } = buildWeeklyPlan(resolvedEvents, dishes, staff);
  const conflicts = getShiftConflicts(personBlocks, staff, shiftsByProfile, holidays);

  return (
    <>
      <div className="topline">
        <div><h1>Staff allocation</h1><p>Weekly rota with skill-matched coverage, cross-checked against this week's events.</p></div>
        <span className="tag">{shortDay(weekDates[0])} – {shortDay(weekDates[6])}</span>
      </div>

      {error && <div className="auth-error">{error}</div>}

      <RotaGrid staff={staff} weekDates={weekDates} shiftsByProfile={shiftsByProfile} onSetOff={handleSetOff} onSetTime={handleSetTime} />

      <p className="section-title">Skills</p>
      <SkillsGrid staff={staff} dishes={dishes} onChanged={load} />

      <div style={{ marginBottom: 24 }}>
        <p className="section-title">Holidays</p>
        <HolidaysPanel holidays={holidays} staff={staff} onChanged={load} />
      </div>

      <p className="section-title">Conflicts this week</p>
      {conflicts.length ? conflicts.map((c, i) => (
        <div className="task-row unassigned-row" key={i}>
          <div className="tmain">
            <strong>{c.name} — {c.type}</strong>
            <span>{dayLabel(c.date)} · {c.detail}</span>
          </div>
          <span className="pill pill-rust">{shortDay(c.date)}</span>
        </div>
      )) : (
        <div className="card empty"><span className="serif">No conflicts found</span>Every assigned task this week falls within a scheduled, non-overlapping shift.</div>
      )}
    </>
  );
}
