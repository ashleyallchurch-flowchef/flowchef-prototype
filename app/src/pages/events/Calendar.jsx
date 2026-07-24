import { getWeekDates, resolveWeek, dayLabel, shortDay } from '../../lib/weekPlan';

// A week-at-a-glance view: every one-off event plus every standing
// service's default (see recurringServices.js) and every contract's
// menu-cycle forecast (see contracts.js), one section per day.
// Standing-service and contract entries are marked as such since they
// aren't a real row in the database yet — just today's forecast of a
// repeating pattern.
export default function Calendar({ events, services, contracts = [], menus = [] }) {
  const dates = getWeekDates(events);
  const byDate = resolveWeek(dates, events, services, contracts, menus);

  return (
    <>
      <div className="card pad" style={{ marginBottom: 18 }}>
        <p className="section-title" style={{ margin: 0 }}>{shortDay(dates[0])} – {shortDay(dates[6])}</p>
      </div>
      {dates.map((date) => (
        <div key={date}>
          <p className="day-label">{dayLabel(date)}</p>
          {byDate[date].length ? byDate[date].map((item) => (
            <div className="task-row" key={item.id}>
              <div className="tmain">
                <strong>{item.name}</strong>
                <span>{item.time} · {item.covers} covers</span>
              </div>
              {item.isVirtual && <span className="pill pill-gray">{item.sourceContractId ? 'Contract' : 'Standing service'}</span>}
            </div>
          )) : (
            <div className="empty" style={{ padding: '14px 4px' }}>Nothing scheduled</div>
          )}
        </div>
      ))}
    </>
  );
}
