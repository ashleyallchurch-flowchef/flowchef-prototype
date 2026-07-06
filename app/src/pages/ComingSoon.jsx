// Generic placeholder for nav sections that haven't been built yet, so
// links in the sidebar don't lead to a blank page while we work through
// the stages.
export default function ComingSoon({ title, blurb, stage }) {
  return (
    <>
      <div className="topline">
        <div><h1>{title}</h1><p>{blurb}</p></div>
        <span className="tag">Stage {stage}</span>
      </div>
      <div className="card empty">
        <span className="serif">Not built yet</span>
        This section arrives in Stage {stage}.
      </div>
    </>
  );
}
