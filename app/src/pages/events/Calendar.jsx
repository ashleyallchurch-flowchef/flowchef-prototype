import { getWeekDates, resolveWeek, dayLabel, shortDay } from '../../lib/weekPlan';

// A week-at-a-glance view: every one-off event plus every standing
// service's default (see recurringServices.js), one section per day.
// Standing-service entries are marked as such since they aren't a real
// row in the database yet — just today's forecast of a repeating
// pattern.
export default function Calendar({ events, services }) {
  const dates = getWeekDates(events);
  const byDate = resolveWeek(dates, events, services);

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
              {item.isVirtual && <span className="pill pill-gray">Standing service</span>}
            </div>
          )) : (
            <div className="empty" style={{ padding: '14px 4px' }}>Nothing scheduled</div>
          )}
        </div>
      ))}
    </>
  );
}
