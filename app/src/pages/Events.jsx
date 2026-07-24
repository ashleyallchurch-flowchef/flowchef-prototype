import { useEffect, useState } from 'react';
import { fetchDishes } from '../lib/dishes';
import { fetchEvents } from '../lib/events';
import { fetchRecurringServices } from '../lib/recurringServices';
import { fetchContracts } from '../lib/contracts';
import { fetchMenus } from '../lib/menus';
import { fetchProfiles } from '../lib/profiles';
import { printMiseEnPlace } from '../lib/printMiseEnPlace';
import EventsList from './events/EventsList';
import Calendar from './events/Calendar';
import StandingServices from './events/StandingServices';
import Contracts from './events/Contracts';
import BrigadePlan from './events/BrigadePlan';
import StationView from './events/StationView';

const TABS = [
  { key: 'list', label: 'Events' },
  { key: 'calendar', label: 'Calendar' },
  { key: 'services', label: 'Standing services' },
  { key: 'contracts', label: 'Contracts' },
  { key: 'plan', label: 'Brigade plan' },
  { key: 'stations', label: 'Station view' },
];

export default function Events() {
  const [tab, setTab] = useState('list');
  const [dishes, setDishes] = useState([]);
  const [events, setEvents] = useState([]);
  const [services, setServices] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [menus, setMenus] = useState([]);
  const [staff, setStaff] = useState([]);
  const [selectedEventIds, setSelectedEventIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [d, e, s, c, m, st] = await Promise.all([
        fetchDishes(), fetchEvents(), fetchRecurringServices(), fetchContracts(), fetchMenus(), fetchProfiles(),
      ]);
      setDishes(d);
      setEvents(e);
      setServices(s);
      setContracts(c);
      setMenus(m);
      setStaff(st);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function toggleSelected(id) {
    setSelectedEventIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }
  function selectAll() {
    const allIds = events.map((e) => e.id);
    const allSelected = allIds.length && allIds.every((id) => selectedEventIds.has(id));
    setSelectedEventIds(allSelected ? new Set() : new Set(allIds));
  }

  return (
    <>
      <div className="topline">
        <div><h1>This week</h1><p>Upload event sheets, set up standing services, and see the week at a glance.</p></div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="tag">{selectedEventIds.size} selected</span>
          <button
            className="btn"
            onClick={() => printMiseEnPlace(events.filter((e) => selectedEventIds.has(e.id)), dishes, staff)}
            disabled={!selectedEventIds.size}
            style={!selectedEventIds.size ? { opacity: 0.45, cursor: 'default' } : undefined}
          >
            Print mise en place sheets
          </button>
        </div>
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
          {tab === 'list' && (
            <EventsList
              events={events}
              dishes={dishes}
              onChanged={load}
              selectedEventIds={selectedEventIds}
              onToggleSelected={toggleSelected}
              onSelectAll={selectAll}
            />
          )}
          {tab === 'calendar' && <Calendar events={events} services={services} contracts={contracts} menus={menus} />}
          {tab === 'services' && <StandingServices services={services} dishes={dishes} onChanged={load} />}
          {tab === 'contracts' && <Contracts onChanged={load} />}
          {tab === 'plan' && <BrigadePlan events={events} services={services} contracts={contracts} menus={menus} dishes={dishes} staff={staff} />}
          {tab === 'stations' && <StationView events={events} services={services} contracts={contracts} menus={menus} dishes={dishes} />}
        </>
      )}
    </>
  );
}
