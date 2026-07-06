import { useState } from 'react';
import { createRecurringService, deleteRecurringService } from '../../lib/recurringServices';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const emptyForm = { name: '', daysOfWeek: [], time: '', defaultCovers: '', dishIds: [] };

// Manages the repeating "standing service" templates (e.g. "Sunday
// lunch, every Sunday, 60 covers") that the Calendar tab uses to show a
// forecast for the week without anyone re-entering the same event every
// week. This is new — the original prototype only had one-off events.
export default function StandingServices({ services, dishes, onChanged }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function toggleDay(day) {
    setForm((f) => ({
      ...f,
      daysOfWeek: f.daysOfWeek.includes(day) ? f.daysOfWeek.filter((d) => d !== day) : [...f.daysOfWeek, day],
    }));
  }
  function toggleDish(id) {
    setForm((f) => ({
      ...f,
      dishIds: f.dishIds.includes(id) ? f.dishIds.filter((d) => d !== id) : [...f.dishIds, id],
    }));
  }

  async function handleCreate() {
    setError('');
    if (!form.name.trim() || !form.daysOfWeek.length) {
      setError('Give the service a name and pick at least one day.');
      return;
    }
    setSaving(true);
    try {
      await createRecurringService(form);
      setForm(emptyForm);
      onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await deleteRecurringService(id);
      onChanged();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      {error && <div className="auth-error">{error}</div>}

      <div className="card pad" style={{ marginBottom: 22 }}>
        <p className="section-title">New standing service</p>
        <div className="field-row"><label>Name</label><input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Sunday lunch service" /></div>
        <div className="field-row">
          <label>Days</label>
          <div className="dish-tags">
            {DAYS.map((d) => (
              <span
                key={d}
                className={'pill ' + (form.daysOfWeek.includes(d) ? 'pill-olive' : 'pill-gray')}
                style={{ cursor: 'pointer' }}
                onClick={() => toggleDay(d)}
              >
                {d}
              </span>
            ))}
          </div>
        </div>
        <div className="field-row"><label>Time</label><input type="text" value={form.time} onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} placeholder="13:00" /></div>
        <div className="field-row"><label>Default covers</label><input type="number" value={form.defaultCovers} onChange={(e) => setForm((f) => ({ ...f, defaultCovers: e.target.value }))} /></div>
        <div style={{ margin: '10px 0 4px' }}>
          <label style={{ marginBottom: 6 }}>Default menu</label>
          <div className="dish-tags">
            {dishes.map((d) => (
              <span
                key={d.id}
                className={'pill ' + (form.dishIds.includes(d.id) ? 'pill-olive' : 'pill-gray')}
                style={{ cursor: 'pointer' }}
                onClick={() => toggleDish(d.id)}
              >
                {d.name}
              </span>
            ))}
            {!dishes.length && <span style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>Add some recipes first to pick a default menu.</span>}
          </div>
        </div>
        <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={handleCreate} disabled={saving}>
          {saving ? 'Saving…' : 'Create standing service'}
        </button>
      </div>

      <p className="section-title">Standing services</p>
      {services.length ? services.map((s) => (
        <div className="card event-card" key={s.id}>
          <div className="event-head">
            <div>
              <p className="ename">{s.name}</p>
              <p className="emeta">{s.daysOfWeek.join(', ')} · {s.time || 'no time set'} · {s.defaultCovers} covers (default)</p>
            </div>
            <button className="btn" onClick={() => handleDelete(s.id)}>Remove</button>
          </div>
          <div className="dish-tags" style={{ marginTop: 10 }}>
            {s.dishIds.map((id) => <span className="pill pill-olive" key={id}>{dishes.find((d) => d.id === id)?.name || '—'}</span>)}
          </div>
        </div>
      )) : (
        <div className="card empty"><span className="serif">No standing services yet</span>Create one above for a service that repeats every week, like a Sunday lunch sitting.</div>
      )}
    </>
  );
}
