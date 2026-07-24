import { useEffect, useState } from 'react';
import { fetchMenus } from '../../lib/menus';
import {
  fetchContracts, createContract, updateContract, deleteContract,
  setCycleDay, clearCycleDay,
} from '../../lib/contracts';

const WEEKDAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function dayLabel(dayIndex, cycleLengthDays) {
  if (cycleLengthDays > 7 && cycleLengthDays % 7 === 0) {
    return `Week ${Math.floor(dayIndex / 7) + 1} · ${WEEKDAY_NAMES[dayIndex % 7]}`;
  }
  if (cycleLengthDays <= 7) return WEEKDAY_NAMES[dayIndex % 7];
  return `Day ${dayIndex + 1}`;
}

function menuCost(menu) {
  return menu.sections.reduce((sum, s) => sum + s.dishes.reduce((n, d) => n + d.cost, 0), 0);
}

const emptyForm = { name: '', defaultCovers: '', notes: '', cycleLengthDays: 7, cycleStartDate: '2024-01-01' };

// A contract is an ongoing client/site fed off a rotating menu cycle
// (e.g. a canteen on a 4-week rotation) — the generalized replacement
// for standing services (lib/recurringServices.js), which only covered
// a single week repeating forever. Both exist side by side for now;
// standing services are retired once the resolved-week engine (Calendar,
// Brigade plan, Station view, etc.) reads from contracts instead.
export default function Contracts({ onChanged }) {
  const [contracts, setContracts] = useState([]);
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [c, m] = await Promise.all([fetchContracts(), fetchMenus()]);
      setContracts(c);
      setMenus(m);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    if (!form.name.trim()) return;
    setError('');
    try {
      const created = await createContract(form);
      setForm(emptyForm);
      await load();
      onChanged?.();
      setEditingId(created.id);
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this contract? This cannot be undone.')) return;
    setError('');
    try {
      await deleteContract(id);
      if (editingId === id) setEditingId(null);
      await load();
      onChanged?.();
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleSaveDetails(contract, patch) {
    setError('');
    try {
      await updateContract(contract.id, { ...contract, ...patch });
      await load();
      onChanged?.();
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleSetDay(contract, dayIndex, menuId) {
    setError('');
    try {
      if (menuId) await setCycleDay(contract.id, dayIndex, menuId);
      else await clearCycleDay(contract.id, dayIndex);
      await load();
      onChanged?.();
    } catch (e) {
      setError(e.message);
    }
  }

  if (loading) return <p style={{ color: 'var(--ink-soft)' }}>Loading contracts…</p>;

  const editing = editingId ? contracts.find((c) => c.id === editingId) : null;

  if (editing) {
    const days = Array.from({ length: editing.cycleLengthDays }, (_, i) => i);

    return (
      <>
        <div className="topline">
          <div>
            <input
              type="text"
              value={editing.name}
              onChange={(e) => setContracts((prev) => prev.map((c) => (c.id === editing.id ? { ...c, name: e.target.value } : c)))}
              onBlur={(e) => handleSaveDetails(editing, { name: e.target.value })}
              style={{ fontSize: 24, fontWeight: 700, border: 'none', padding: 0, background: 'none', marginBottom: 4 }}
            />
            <p>{editing.cycleLengthDays}-day rotation · assign a menu to each day of the cycle below.</p>
          </div>
          <button className="btn" onClick={() => setEditingId(null)}>← All contracts</button>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <div className="card pad" style={{ marginBottom: 18, display: 'flex', gap: 18, flexWrap: 'wrap' }}>
          <div className="field-row" style={{ flex: '1 1 160px' }}>
            <label>Default covers</label>
            <input type="number" defaultValue={editing.defaultCovers} onBlur={(e) => handleSaveDetails(editing, { defaultCovers: e.target.value })} />
          </div>
          <div className="field-row" style={{ flex: '1 1 160px' }}>
            <label>Cycle length (days)</label>
            <input type="number" min="1" defaultValue={editing.cycleLengthDays} onBlur={(e) => handleSaveDetails(editing, { cycleLengthDays: e.target.value })} />
          </div>
          <div className="field-row" style={{ flex: '1 1 160px' }}>
            <label>Cycle start date</label>
            <input
              type="date"
              value={editing.cycleStartDate}
              onChange={(e) => setContracts((prev) => prev.map((c) => (c.id === editing.id ? { ...c, cycleStartDate: e.target.value } : c)))}
              onBlur={(e) => handleSaveDetails(editing, { cycleStartDate: e.target.value })}
            />
          </div>
          <div className="field-row" style={{ flex: '1 1 100%' }}>
            <label>Notes</label>
            <input type="text" defaultValue={editing.notes} onBlur={(e) => handleSaveDetails(editing, { notes: e.target.value })} placeholder="Site contact, delivery instructions, etc." />
          </div>
        </div>

        <p className="section-title">Menu cycle</p>
        {!menus.length && (
          <div className="card empty" style={{ marginBottom: 14 }}>
            <span className="serif">No menus yet</span>Build a menu in Menu builder first, then come back to assign it to a day.
          </div>
        )}
        <div className="grid grid-3" style={{ marginBottom: 18 }}>
          {days.map((dayIndex) => {
            const assigned = editing.cycleDays.find((d) => d.dayIndex === dayIndex);
            const menu = assigned ? menus.find((m) => m.id === assigned.menuId) : null;
            return (
              <div className="card pad" key={dayIndex}>
                <p style={{ fontWeight: 600, marginBottom: 8 }}>{dayLabel(dayIndex, editing.cycleLengthDays)}</p>
                <select value={assigned?.menuId || ''} onChange={(e) => handleSetDay(editing, dayIndex, e.target.value || null)}>
                  <option value="">— none —</option>
                  {menus.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
                {menu && (
                  <p style={{ marginTop: 8, fontSize: 12.5, color: 'var(--ink-soft)' }}>
                    {menu.menuType === 'set' ? 'Set menu' : 'À la carte'} · £{menuCost(menu).toFixed(2)}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn" style={{ borderColor: 'var(--warn)', color: 'var(--warn)' }} onClick={() => handleDelete(editing.id)}>Delete contract</button>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="topline">
        <div><h1>Contracts</h1><p>Ongoing sites fed off a rotating menu cycle — canteens, weekly retainers, anything that repeats on a pattern.</p></div>
      </div>

      {error && <div className="auth-error">{error}</div>}

      <div className="card pad" style={{ marginBottom: 18, display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 200px' }}>
          <label>Contract name</label>
          <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Acme Corp canteen" />
        </div>
        <div style={{ minWidth: 140 }}>
          <label>Default covers</label>
          <input type="number" value={form.defaultCovers} onChange={(e) => setForm((f) => ({ ...f, defaultCovers: e.target.value }))} />
        </div>
        <div style={{ minWidth: 140 }}>
          <label>Cycle length (days)</label>
          <input type="number" min="1" value={form.cycleLengthDays} onChange={(e) => setForm((f) => ({ ...f, cycleLengthDays: e.target.value }))} />
        </div>
        <button className="btn btn-primary" onClick={handleCreate}>+ New contract</button>
      </div>

      {contracts.length ? (
        <div className="grid grid-3">
          {contracts.map((c) => {
            const filled = c.cycleDays.length;
            return (
              <div className="card dish-card" key={c.id} onClick={() => setEditingId(c.id)}>
                <p className="dname">{c.name}</p>
                <p className="dmeta">{c.cycleLengthDays}-day cycle · {c.defaultCovers} covers (default)</p>
                <div className="dish-tags">
                  {filled ? <span className="pill pill-olive">{filled}/{c.cycleLengthDays} days assigned</span> : <span className="pill pill-gray">Empty — click to build the cycle</span>}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card empty"><span className="serif">No contracts yet</span>Create your first one above.</div>
      )}
    </>
  );
}
