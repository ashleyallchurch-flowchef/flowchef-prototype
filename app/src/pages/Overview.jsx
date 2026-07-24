import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { fetchDishes } from '../lib/dishes';
import { fetchEvents } from '../lib/events';
import { fetchRecurringServices } from '../lib/recurringServices';
import { fetchContracts } from '../lib/contracts';
import { fetchMenus } from '../lib/menus';
import { fetchProfiles } from '../lib/profiles';
import { fetchShifts } from '../lib/shifts';
import { fetchHolidays } from '../lib/holidays';
import { getResolvedWeekEvents, buildWeeklyPlan, getShiftConflicts } from '../lib/brigadePlan';
import { getWeekDates, dayLabel } from '../lib/weekPlan';

// The manager's home page — ported from the prototype's pageDashboard(),
// now built from real data instead of a Stage 1 placeholder: this
// week's events (including standing-service forecasts), the size of
// the recipe library, and any rota conflicts that need a look.
export default function Overview() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [dishes, setDishes] = useState([]);
  const [resolvedEvents, setResolvedEvents] = useState([]);
  const [conflicts, setConflicts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [d, e, services, contracts, menus, staff, holidays] = await Promise.all([
        fetchDishes(), fetchEvents(), fetchRecurringServices(), fetchContracts(), fetchMenus(), fetchProfiles(), fetchHolidays(),
      ]);
      const resolved = getResolvedWeekEvents(e, services, contracts, menus);
      const shiftsByProfile = await fetchShifts(getWeekDates(e));
      const { personBlocks } = buildWeeklyPlan(resolved, d, staff);
      setDishes(d);
      setResolvedEvents(resolved);
      setConflicts(getShiftConflicts(personBlocks, staff, shiftsByProfile, holidays));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  if (loading) return <p style={{ color: 'var(--ink-soft)' }}>Loading…</p>;
  if (error) return <div className="auth-error">{error}</div>;

  const totalCovers = resolvedEvents.reduce((n, e) => n + e.covers, 0);
  const upcoming = resolvedEvents.slice().sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);

  return (
    <>
      <div className="topline">
        <div><h1>Good to see you, {profile.full_name.split(' ')[0]}</h1><p>{today} · here's where the week stands.</p></div>
      </div>

      <div className="grid grid-3" style={{ marginBottom: 18 }}>
        <div className="card pad">
          <p style={{ margin: '0 0 6px', fontSize: 11, color: 'var(--ink-soft)', fontFamily: "'DM Mono',monospace", textTransform: 'uppercase', letterSpacing: '0.4px' }}>Events this week</p>
          <p style={{ margin: 0, fontSize: 30, fontWeight: 700 }}>{resolvedEvents.length}</p>
          <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--ink-soft)' }}>{totalCovers} covers across all events</p>
        </div>
        <div className="card pad">
          <p style={{ margin: '0 0 6px', fontSize: 11, color: 'var(--ink-soft)', fontFamily: "'DM Mono',monospace", textTransform: 'uppercase', letterSpacing: '0.4px' }}>Recipes in library</p>
          <p style={{ margin: 0, fontSize: 30, fontWeight: 700 }}>{dishes.length}</p>
          <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--ink-soft)' }}>Ready to drop into any menu</p>
        </div>
        <div className="card pad" style={conflicts.length ? { borderColor: 'rgba(199,91,63,0.4)' } : undefined}>
          <p style={{ margin: '0 0 6px', fontSize: 11, color: 'var(--ink-soft)', fontFamily: "'DM Mono',monospace", textTransform: 'uppercase', letterSpacing: '0.4px' }}>Rota conflicts</p>
          <p style={{ margin: 0, fontSize: 30, fontWeight: 700, color: conflicts.length ? 'var(--warn)' : 'var(--ink)' }}>{conflicts.length}</p>
          <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--ink-soft)' }}>{conflicts.length ? 'Needs a look in Staff allocation' : 'Rota looks clear'}</p>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card pad">
          <p className="section-title">Coming up</p>
          {upcoming.length ? upcoming.map((ev) => (
            <div className="task-row" key={ev.id}>
              <div className="tmain">
                <strong>{ev.name}</strong>
                <span>{dayLabel(ev.date)} · {ev.time} · {ev.covers} covers</span>
              </div>
              <span className="pill pill-olive">{ev.dishIds.length} dish{ev.dishIds.length === 1 ? '' : 'es'}</span>
            </div>
          )) : (
            <div className="empty" style={{ padding: '18px 4px' }}><span className="serif">No events yet</span>Head to This week to upload your first event sheet.</div>
          )}
          <button className="btn" style={{ marginTop: 10, width: '100%' }} onClick={() => navigate('/events')}>Go to This week →</button>
        </div>

        <div className="card pad">
          <p className="section-title">Needs attention</p>
          {conflicts.length ? conflicts.slice(0, 4).map((c, i) => (
            <div className="task-row unassigned-row" key={i}>
              <div className="tmain">
                <strong>{c.name} — {c.type}</strong>
                <span>{dayLabel(c.date)} · {c.detail}</span>
              </div>
            </div>
          )) : (
            <div className="empty" style={{ padding: '18px 4px' }}><span className="serif">All clear</span>No rota conflicts detected for this week's events.</div>
          )}
          {conflicts.length > 0 && (
            <button className="btn" style={{ marginTop: 10, width: '100%' }} onClick={() => navigate('/staff')}>Review staff allocation →</button>
          )}
        </div>
      </div>
    </>
  );
}
