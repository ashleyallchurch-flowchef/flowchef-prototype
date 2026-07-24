import { buildWeeklyPlan, getResolvedWeekEvents } from '../../lib/brigadePlan';
import { dayLabel } from '../../lib/weekPlan';

// Ported from the prototype's pageEventsPlan(): every brigade member's
// mise en place for the week, grouped by person, plus a "needs cover"
// list for any station nobody on the team has the skill for. Runs
// against the resolved week (one-off events + standing-service +
// contract forecasts), same as the conflict checker in Stage 5.
export default function BrigadePlan({ events, services, contracts = [], menus = [], dishes, staff }) {
  const resolved = getResolvedWeekEvents(events, services, contracts, menus);
  if (!resolved.length) {
    return <div className="card empty"><span className="serif">No events to plan against</span>Add at least one event, or set up a standing service or contract, to generate a brigade-wide mise en place sheet.</div>;
  }
  const { personBlocks, unassigned } = buildWeeklyPlan(resolved, dishes, staff);
  const profileIds = Object.keys(personBlocks);

  return (
    <>
      <p className="section-title">Weekly mise en place, by brigade member</p>
      {profileIds.length ? profileIds.map((profileId) => {
        const staffMember = staff.find((s) => s.id === profileId);
        const blocks = personBlocks[profileId];
        return (
          <div className="card pad person-block" key={profileId}>
            <div className="person-head">
              <div className="avatar">{staffMember ? staffMember.fullName.split(' ').map((n) => n[0]).join('') : '?'}</div>
              <div>
                <p style={{ margin: 0, fontWeight: 500, fontSize: 14 }}>{staffMember ? staffMember.fullName : 'Unknown'}</p>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--ink-soft)' }}>
                  {staffMember ? (staffMember.role === 'manager' ? 'Manager' : 'Team member') : ''} · {staffMember?.skills.join(', ') || ''}
                </p>
              </div>
            </div>
            {blocks.map((b, i) => (
              <div className="task-row" key={i}>
                <div className="tmain">
                  <strong>{b.station} — {b.event}</strong>
                  <span>{dayLabel(b.date)} · {b.items.map((it) => it.dish).join(', ')}</span>
                </div>
                <span className="pill pill-olive">{b.items.reduce((n, it) => n + it.ingredients.length, 0)} items</span>
              </div>
            ))}
          </div>
        );
      }) : <div className="card empty">No stations could be matched to staff skills yet.</div>}

      {unassigned.length > 0 && (
        <>
          <p className="section-title" style={{ marginTop: 24 }}>Needs cover</p>
          {unassigned.map((u, i) => (
            <div className="task-row unassigned-row" key={i}>
              <div className="tmain">
                <strong>{u.station} — {u.event}</strong>
                <span>{dayLabel(u.date)} · No staff member has this skill</span>
              </div>
              <span className="pill pill-rust">{u.items.length} dish{u.items.length === 1 ? '' : 'es'}</span>
            </div>
          ))}
        </>
      )}
    </>
  );
}
