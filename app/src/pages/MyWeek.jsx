import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { fetchDishes } from '../lib/dishes';
import { fetchEvents } from '../lib/events';
import { fetchRecurringServices } from '../lib/recurringServices';
import { fetchContracts } from '../lib/contracts';
import { fetchMenus } from '../lib/menus';
import { fetchProfiles } from '../lib/profiles';
import { fetchShifts } from '../lib/shifts';
import { fetchHolidays, createHoliday } from '../lib/holidays';
import { getResolvedWeekEvents, buildWeeklyPlan } from '../lib/brigadePlan';
import { getWeekDates, shortDay, dayLabel } from '../lib/weekPlan';

const emptyForm = { startDate: '', endDate: '', note: '' };

// The team member's personal view: their own shifts, their own holiday
// requests (with a form to request more time off), and their own tasks
// for the week — the same brigade-plan assignment a manager sees on the
// Events → Brigade plan tab, just filtered down to this one person.
// This replaces the prototype's role-switcher concept: instead of a
// toggle that pretends to be a team member, this is what a team
// member's own login actually shows, enforced by the database (RLS),
// not just hidden in the UI.
export default function MyWeek() {
  const { profile } = useAuth();
  const [events, setEvents] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [services, setServices] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [menus, setMenus] = useState([]);
  const [staff, setStaff] = useState([]);
  const [shifts, setShifts] = useState({});
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [e, d, sv, c, m, st, h] = await Promise.all([
        fetchEvents(), fetchDishes(), fetchRecurringServices(), fetchContracts(), fetchMenus(), fetchProfiles(), fetchHolidays(),
      ]);
      setEvents(e);
      setDishes(d);
      setServices(sv);
      setContracts(c);
      setMenus(m);
      setStaff(st);
      setHolidays(h);
      setShifts(await fetchShifts(getWeekDates(e)));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRequest() {
    setError('');
    if (!form.startDate || !form.endDate) {
      setError('Pick both dates.');
      return;
    }
    setSaving(true);
    try {
      await createHoliday({ profileId: profile.id, startDate: form.startDate, endDate: form.endDate, note: form.note, status: 'pending' });
      setForm(emptyForm);
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p style={{ color: 'var(--ink-soft)' }}>Loading your week…</p>;

  const weekDates = getWeekDates(events);
  const resolvedEvents = getResolvedWeekEvents(events, services, contracts, menus);
  const { personBlocks } = buildWeeklyPlan(resolvedEvents, dishes, staff);
  const myBlocks = personBlocks[profile.id] || [];
  const myShifts = shifts[profile.id] || {};
  const myHolidays = holidays.filter((h) => h.profileId === profile.id).sort((a, b) => a.startDate.localeCompare(b.startDate));

  return (
    <>
      <div className="topline">
        <div>
          <h1>Hi {profile.full_name.split(' ')[0]}</h1>
          <p>Your shifts, holidays and mise en place for the week.</p>
        </div>
        <span className="tag">{shortDay(weekDates[0])} – {shortDay(weekDates[6])}</span>
      </div>

      {error && <div className="auth-error">{error}</div>}

      <p className="section-title">My shifts</p>
      <div className="card" style={{ marginBottom: 22 }}>
        <table>
          <tbody>
            {weekDates.map((d) => {
              const sh = myShifts[d];
              return (
                <tr key={d}>
                  <td style={{ width: 160 }}>{dayLabel(d)}</td>
                  <td>{sh ? <span className="mono">{sh.start} – {sh.end}</span> : <span style={{ color: 'var(--ink-soft)' }}>Off</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="section-title">My mise en place this week</p>
      <div style={{ marginBottom: 22 }}>
        {myBlocks.length ? myBlocks.map((b, i) => (
          <div className="task-row" key={i}>
            <div className="tmain">
              <strong>{b.station} — {b.event}</strong>
              <span>{dayLabel(b.date)} · {b.items.map((it) => it.dish).join(', ')}</span>
            </div>
            <span className="pill pill-olive">{b.items.reduce((n, it) => n + it.ingredients.length, 0)} items</span>
          </div>
        )) : (
          <div className="card empty"><span className="serif">Nothing assigned yet</span>Once your manager's rota matches your skills to this week's events, your tasks will show up here.</div>
        )}
      </div>

      <p className="section-title">Request time off</p>
      <div className="card pad" style={{ marginBottom: 18 }}>
        <div className="field-row"><label>From</label><input type="date" value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} /></div>
        <div className="field-row"><label>To</label><input type="date" value={form.endDate} onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))} /></div>
        <div className="field-row"><label>Note</label><input type="text" value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} placeholder="Optional" /></div>
        <button className="btn btn-primary" style={{ marginTop: 10 }} onClick={handleRequest} disabled={saving}>
          {saving ? 'Sending…' : 'Send request'}
        </button>
      </div>

      <p className="section-title">My holidays</p>
      {myHolidays.length ? myHolidays.map((h) => (
        <div className="task-row" key={h.id}>
          <div className="tmain">
            <strong>{shortDay(h.startDate)} – {shortDay(h.endDate)}</strong>
            {h.note && <span>{h.note}</span>}
          </div>
          <span className={'pill ' + (h.status === 'approved' ? 'pill-olive' : h.status === 'declined' ? 'pill-rust' : 'pill-gray')}>{h.status}</span>
        </div>
      )) : (
        <div className="card empty"><span className="serif">No requests yet</span>Use the form above to request time off.</div>
      )}
    </>
  );
}
