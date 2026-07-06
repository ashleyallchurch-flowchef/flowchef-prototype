import { useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { createHoliday, decideHoliday, deleteHoliday } from '../../lib/holidays';
import { shortDay } from '../../lib/weekPlan';

const emptyForm = { profileId: '', startDate: '', endDate: '', note: '' };

// Holidays didn't exist in the prototype at all — this is new. Team
// members request their own time off from "My week" (Stage 7); this
// manager view shows every request, lets a manager approve or decline
// pending ones, and lets a manager log a holiday directly (which is
// saved as already-approved, since there's no one else who needs to
// approve a manager's own entry).
export default function HolidaysPanel({ holidays, staff, onChanged }) {
  const { profile } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleLog() {
    setError('');
    if (!form.profileId || !form.startDate || !form.endDate) {
      setError('Pick a person and both dates.');
      return;
    }
    setSaving(true);
    try {
      await createHoliday({ ...form, status: 'approved' });
      setForm(emptyForm);
      onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDecide(id, status) {
    setError('');
    try {
      await decideHoliday(id, status, profile.id);
      onChanged();
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleRemove(id) {
    setError('');
    try {
      await deleteHoliday(id);
      onChanged();
    } catch (e) {
      setError(e.message);
    }
  }

  const sorted = holidays.slice().sort((a, b) => a.startDate.localeCompare(b.startDate));

  return (
    <>
      {error && <div className="auth-error">{error}</div>}

      <div className="card pad" style={{ marginBottom: 18 }}>
        <p className="section-title">Log a holiday</p>
        <div className="field-row">
          <label>Person</label>
          <select value={form.profileId} onChange={(e) => setForm((f) => ({ ...f, profileId: e.target.value }))}>
            <option value="">Choose…</option>
            {staff.map((s) => <option key={s.id} value={s.id}>{s.fullName}</option>)}
          </select>
        </div>
        <div className="field-row"><label>From</label><input type="date" value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} /></div>
        <div className="field-row"><label>To</label><input type="date" value={form.endDate} onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))} /></div>
        <div className="field-row"><label>Note</label><input type="text" value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} placeholder="Optional" /></div>
        <button className="btn btn-primary" style={{ marginTop: 10 }} onClick={handleLog} disabled={saving}>
          {saving ? 'Saving…' : 'Log holiday (approved)'}
        </button>
      </div>

      <p className="section-title">Holidays</p>
      {sorted.length ? sorted.map((h) => {
        const person = staff.find((s) => s.id === h.profileId);
        return (
          <div className="task-row" key={h.id} style={h.status === 'pending' ? { borderColor: 'rgba(199,91,63,0.4)', background: 'rgba(199,91,63,0.05)' } : undefined}>
            <div className="tmain">
              <strong>{person?.fullName || 'Unknown'}</strong>
              <span>{shortDay(h.startDate)} – {shortDay(h.endDate)}{h.note ? ` · ${h.note}` : ''}</span>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className={'pill ' + (h.status === 'approved' ? 'pill-olive' : h.status === 'declined' ? 'pill-rust' : 'pill-gray')}>{h.status}</span>
              {h.status === 'pending' && (
                <>
                  <button className="btn" onClick={() => handleDecide(h.id, 'approved')}>Approve</button>
                  <button className="btn" onClick={() => handleDecide(h.id, 'declined')}>Decline</button>
                </>
              )}
              <button className="btn" onClick={() => handleRemove(h.id)}>Remove</button>
            </div>
          </div>
        );
      }) : (
        <div className="card empty"><span className="serif">No holidays logged</span>Time off requested by the team, or logged directly, will show up here.</div>
      )}
    </>
  );
}
