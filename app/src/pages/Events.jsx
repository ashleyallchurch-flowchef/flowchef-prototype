import { useEffect, useState } from 'react';
import { fetchDishes } from '../lib/dishes';
import { fetchEvents } from '../lib/events';
import { fetchRecurringServices } from '../lib/recurringServices';
import EventsList from './events/EventsList';
import Calendar from './events/Calendar';
import StandingServices from './events/StandingServices';

const TABS = [
  { key: 'list', label: 'Events' },
  { key: 'calendar', label: 'Calendar' },
  { key: 'services', label: 'Standing services' },
  { key: 'plan', label: 'Brigade plan' },
  { key: 'stations', label: 'Station view' },
];

export default function Events() {
  const [tab, setTab] = useState('list');
  const [dishes, setDishes] = useState([]);
  const [events, setEvents] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [d, e, s] = await Promise.all([fetchDishes(), fetchEvents(), fetchRecurringServices()]);
      setDishes(d);
      setEvents(e);
      setServices(s);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="topline">
        <div><h1>This week</h1><p>Upload event sheets, set up standing services, and see the week at a glance.</p></div>
      </div>
      <div className="subtabs">
        {TABS.map((t) => (
          <button key={t.key} className={'subtab' + (tab === t.key ? ' active' : '')} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: 'var(--ink-soft)' }}>Loading…</p>
      ) : error ? (
        <div className="auth-error">{error}</div>
      ) : (
        <>
          {tab === 'list' && <EventsList events={events} dishes={dishes} onChanged={load} />}
          {tab === 'calendar' && <Calendar events={events} services={services} />}
          {tab === 'services' && <StandingServices services={services} dishes={dishes} onChanged={load} />}
          {tab === 'plan' && (
            <div className="card empty"><span className="serif">Not built yet</span>Weekly mise en place, matched to brigade skills, arrives in Stage 6.</div>
          )}
          {tab === 'stations' && (
            <div className="card empty"><span className="serif">Not built yet</span>This week's mise en place, grouped by station, arrives in Stage 6.</div>
          )}
        </>
      )}
    </>
  );
}
