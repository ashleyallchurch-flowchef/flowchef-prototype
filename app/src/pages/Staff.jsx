import { useEffect, useState } from 'react';
import { fetchProfiles } from '../lib/profiles';
import { fetchEvents } from '../lib/events';
import { fetchDishes } from '../lib/dishes';
import { fetchRecurringServices } from '../lib/recurringServices';
import { fetchShifts, setShiftOff as saveShiftOff, setShift as saveShift } from '../lib/shifts';
import { fetchHolidays } from '../lib/holidays';
import { getResolvedWeekEvents, buildWeeklyPlan, getShiftConflicts } from '../lib/brigadePlan';
import { getWeekDates, shortDay, dayLabel } from '../lib/weekPlan';
import RotaGrid from './staff/RotaGrid';
import HolidaysPanel from './staff/HolidaysPanel';

export default function Staff() {
  const [staff, setStaff] = useState([]);
  const [events, setEvents] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [services, setServices] = useState([]);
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
      const [s, e, d, sv, h] = await Promise.all([
        fetchProfiles(), fetchEvents(), fetchDishes(), fetchRecurringServices(), fetchHolidays(),
      ]);
      setStaff(s);
      setEvents(e);
      setDishes(d);
      setServices(sv);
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
  const resolvedEvents = getResolvedWeekEvents(events, services);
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
      <div className="grid grid-3" style={{ marginBottom: 18 }}>
        {staff.map((s) => (
          <div className="card staff-card" key={s.id}>
            <div className="avatar">{s.fullName.split(' ').map((n) => n[0]).join('')}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontWeight: 500, fontSize: 13.5 }}>{s.fullName}</p>
              <p style={{ margin: '1px 0 6px', fontSize: 12, color: 'var(--ink-soft)' }}>{s.role === 'manager' ? 'Manager' : 'Team member'}{s.station ? ` · ${s.station}` : ''}</p>
              <div className="dish-tags">
                {s.skills.length ? s.skills.map((sk) => <span className="pill pill-olive" key={sk}>{sk}</span>) : <span className="pill pill-gray">No skills set</span>}
              </div>
            </div>
          </div>
        ))}
      </div>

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
