import { getResolvedWeekEvents } from '../../lib/brigadePlan';
import { dayLabel } from '../../lib/weekPlan';

// Ported from the prototype's pageEventsStations(): every ingredient
// needed this week, grouped by station and scaled by covers, so a
// section can see its whole week's prep at a glance.
export default function StationView({ events, services, contracts = [], menus = [], dishes }) {
  const resolved = getResolvedWeekEvents(events, services, contracts, menus);
  if (!resolved.length) {
    return <div className="card empty"><span className="serif">No events yet</span>Add an event, or set up a standing service or contract, and FlowChef will aggregate mise en place by station for the whole week.</div>;
  }
  const byStation = {};
  resolved.forEach((ev) => {
    ev.dishIds.forEach((id) => {
      const d = dishes.find((x) => x.id === id);
      if (!d) return;
      (byStation[d.station] ||= []).push({ dish: d, ev });
    });
  });
  const stationNames = Object.keys(byStation);

  return (
    <>
      <p className="section-title">Mise en place by station, all events this week</p>
      {stationNames.map((st) => (
        <div className="card" style={{ marginBottom: 16 }} key={st}>
          <div className="pad" style={{ paddingBottom: 10 }}><p className="section-title" style={{ margin: 0 }}>{st}</p></div>
          <table>
            <tbody>
              <tr><th>Ingredient</th><th>Per cover</th><th>Scaled</th><th>For dish</th><th>Event</th></tr>
              {byStation[st].flatMap(({ dish, ev }, i) => dish.ingredients.map((ing, j) => (
                <tr key={`${i}-${j}`}>
                  <td>{ing.n}</td>
                  <td className="mono">{ing.q} {ing.u}</td>
                  <td className="mono"><strong>{(ing.q * ev.covers).toLocaleString()} {ing.u}</strong></td>
                  <td><span className="pill pill-gray">{dish.name}</span></td>
                  <td><span className="pill pill-olive">{ev.name} · {dayLabel(ev.date)}</span></td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      ))}
    </>
  );
}
