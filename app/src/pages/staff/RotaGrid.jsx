import { shortDay } from '../../lib/weekPlan';

// The weekly rota table: one row per person, one column per day, each
// cell an "Off" checkbox plus start/end time pickers when working.
// Ported from the prototype's pageStaff() table — same layout, now
// writing to the shifts table instead of an in-memory shifts object.
export default function RotaGrid({ staff, weekDates, shiftsByProfile, onSetOff, onSetTime }) {
  return (
    <div className="card" style={{ marginBottom: 18, overflowX: 'auto' }}>
      <table>
        <tbody>
          <tr>
            <th style={{ minWidth: 150 }}>Brigade</th>
            {weekDates.map((d) => <th key={d} style={{ minWidth: 108 }}>{shortDay(d)}</th>)}
          </tr>
          {staff.map((s) => (
            <tr key={s.id}>
              <td>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className="avatar" style={{ width: 28, height: 28, fontSize: 10.5 }}>
                    {s.fullName.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div>
                    <div style={{ fontWeight: 500 }}>{s.fullName}</div>
                    <div style={{ fontSize: 11, color: 'var(--ink-soft)' }}>{s.role === 'manager' ? 'Manager' : 'Team member'}</div>
                  </div>
                </div>
              </td>
              {weekDates.map((d) => {
                const sh = shiftsByProfile[s.id]?.[d];
                return (
                  <td key={d}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4, fontSize: 10.5 }}>
                      <input
                        type="checkbox"
                        style={{ width: 13, height: 13 }}
                        checked={!sh}
                        onChange={(e) => onSetOff(s.id, d, e.target.checked)}
                      /> Off
                    </label>
                    {sh && (
                      <>
                        <input
                          type="time"
                          value={sh.start}
                          onChange={(e) => onSetTime(s.id, d, 'start', e.target.value)}
                          style={{ fontSize: 11, padding: '4px 5px', marginBottom: 3 }}
                        />
                        <input
                          type="time"
                          value={sh.end}
                          onChange={(e) => onSetTime(s.id, d, 'end', e.target.value)}
                          style={{ fontSize: 11, padding: '4px 5px' }}
                        />
                      </>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
