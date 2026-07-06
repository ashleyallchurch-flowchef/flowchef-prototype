import { useRef, useState } from 'react';
import { parseEventSheet } from '../../lib/eventParser';
import { createEvent, deleteEvent } from '../../lib/events';
import { dayLabel } from '../../lib/weekPlan';

function isValidDate(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s).getTime());
}

// The "Events" sub-tab: import event sheets (paste or drop files), review
// and fix the parsed guess, then add to this week. Ported from the
// prototype's pageEventsList(), now saving to the events table instead of
// an in-memory array.
export default function EventsList({ events, dishes, onChanged, selectedEventIds, onToggleSelected, onSelectAll }) {
  const [parsedQueue, setParsedQueue] = useState([]);
  const [pasteText, setPasteText] = useState('');
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  function handleFiles(fileList) {
    const files = Array.from(fileList).filter((f) => /\.(txt|md)$/i.test(f.name) || f.type === 'text/plain');
    if (!files.length) {
      alert('Drop .txt or .md event sheets — other formats need OCR/parsing not available yet.');
      return;
    }
    files.forEach((f) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const parsed = parseEventSheet(e.target.result, f.name, dishes);
        if (parsed) setParsedQueue((q) => [...q, parsed]);
      };
      reader.readAsText(f);
    });
  }

  function parsePastedText() {
    if (!pasteText.trim()) return;
    const parsed = parseEventSheet(pasteText, 'Pasted text', dishes);
    if (parsed) setParsedQueue((q) => [...q, parsed]);
    setPasteText('');
  }

  function updateField(i, field, value) {
    setParsedQueue((q) => q.map((p, idx) => (idx === i ? { ...p, [field]: value } : p)));
  }
  function discard(i) {
    setParsedQueue((q) => q.filter((_, idx) => idx !== i));
  }
  async function confirm(i) {
    setError('');
    try {
      await createEvent(parsedQueue[i]);
      setParsedQueue((q) => q.filter((_, idx) => idx !== i));
      onChanged();
    } catch (e) {
      setError(e.message);
    }
  }
  async function handleDelete(id) {
    setError('');
    try {
      await deleteEvent(id);
      onChanged();
    } catch (e) {
      setError(e.message);
    }
  }

  const sortedEvents = events.slice().sort((a, b) => a.date.localeCompare(b.date));

  return (
    <>
      {error && <div className="auth-error">{error}</div>}

      <div className="grid grid-2" style={{ marginBottom: 22 }}>
        <div className="card pad">
          <p className="section-title">Drop event sheets</p>
          <div
            className={'dropzone' + (dragging ? ' drag' : '')}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
          >
            <span className="serif">Drag files here, or click to browse</span>
            <p>.txt or .md — one event per file</p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".txt,.md"
            style={{ display: 'none' }}
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
        <div className="card pad">
          <p className="section-title">Or paste an event sheet</p>
          <textarea
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder={'Harcourt Wedding\nDate: 2026-07-04\nTime: 18:30\nCovers: 90\nDietary: 2x vegan, 1x nut allergy\nMenu:\nHeritage tomato salad\nSlow-roast lamb shoulder\nDark chocolate delice'}
          />
          <button className="btn" style={{ marginTop: 10 }} onClick={parsePastedText}>Parse sheet</button>
        </div>
      </div>

      {parsedQueue.length > 0 && (
        <>
          <p className="section-title">Review before adding</p>
          {parsedQueue.map((p, i) => {
            const dateOk = isValidDate(p.date);
            return (
              <div className="card parsed-card" key={i}>
                <div className="parsed-head">
                  <input
                    type="text"
                    value={p.name}
                    onChange={(e) => updateField(i, 'name', e.target.value)}
                    style={{ fontFamily: "'Inter',sans-serif", fontSize: 16, fontWeight: 600, border: 'none', padding: 0, background: 'none' }}
                  />
                  <span className="pill pill-gray">{p.source}</span>
                </div>
                <div className="field-row">
                  <label>Date</label>
                  <div>
                    <input type="text" value={p.date} placeholder="YYYY-MM-DD" onChange={(e) => updateField(i, 'date', e.target.value)} />
                    {!dateOk && <p style={{ fontSize: 11, color: 'var(--warn)', margin: '4px 0 0' }}>Enter a date as YYYY-MM-DD before adding.</p>}
                  </div>
                </div>
                <div className="field-row"><label>Time</label><input type="text" value={p.time} onChange={(e) => updateField(i, 'time', e.target.value)} /></div>
                <div className="field-row"><label>Covers</label><input type="number" value={p.covers} onChange={(e) => updateField(i, 'covers', e.target.value)} /></div>
                <div style={{ margin: '10px 0 4px' }}>
                  <label style={{ marginBottom: 6 }}>Matched dishes ({p.dishIds.length})</label>
                  <div className="dish-tags">
                    {p.dishIds.length
                      ? p.dishIds.map((id) => <span className="pill pill-olive" key={id}>{dishes.find((d) => d.id === id)?.name || '—'}</span>)
                      : <span className="pill pill-gray">None matched</span>}
                  </div>
                </div>
                {p.unmatched.length > 0 && (
                  <div style={{ marginBottom: 4 }}>
                    <label style={{ marginBottom: 6 }}>Unmatched menu lines</label>
                    <div className="dish-tags">{p.unmatched.map((u, ui) => <span className="pill pill-rust" key={ui}>{u}</span>)}</div>
                  </div>
                )}
                {p.dietary.length > 0 && (
                  <div className="dish-tags" style={{ marginTop: 8 }}>{p.dietary.map((d, di) => <span className="pill pill-gray" key={di}>{d}</span>)}</div>
                )}
                <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                  <button className="btn btn-primary" onClick={() => confirm(i)} disabled={!dateOk || !p.name.trim()} style={!dateOk || !p.name.trim() ? { opacity: 0.5, cursor: 'default' } : undefined}>
                    Add to this week
                  </button>
                  <button className="btn" onClick={() => discard(i)}>Discard</button>
                </div>
              </div>
            );
          })}
        </>
      )}

      <p className="section-title">This week's events</p>
      {sortedEvents.length > 0 && (
        <button className="btn" style={{ marginBottom: 16 }} onClick={onSelectAll}>
          {sortedEvents.every((e) => selectedEventIds.has(e.id)) ? 'Deselect all' : 'Select all events'}
        </button>
      )}
      {sortedEvents.length ? sortedEvents.map((ev) => (
        <div className="card event-card" key={ev.id}>
          <div className="event-head">
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <input
                type="checkbox"
                style={{ marginTop: 5, width: 16, height: 16 }}
                checked={selectedEventIds.has(ev.id)}
                onChange={() => onToggleSelected(ev.id)}
              />
              <div>
                <p className="ename">{ev.name}</p>
                <p className="emeta">{dayLabel(ev.date)} · {ev.time} · {ev.covers} covers</p>
              </div>
            </div>
            <button className="btn" onClick={() => handleDelete(ev.id)}>Remove</button>
          </div>
          <div className="dish-tags" style={{ marginTop: 10 }}>
            {ev.dishIds.map((id) => <span className="pill pill-olive" key={id}>{dishes.find((d) => d.id === id)?.name || '—'}</span>)}
            {ev.unmatched.map((u, ui) => <span className="pill pill-rust" key={ui}>{u} (unmatched)</span>)}
          </div>
          {ev.dietary.length > 0 && (
            <div className="dish-tags" style={{ marginTop: 8 }}>{ev.dietary.map((d, di) => <span className="pill pill-gray" key={di}>{d}</span>)}</div>
          )}
        </div>
      )) : (
        <div className="card empty"><span className="serif">No events yet</span>Add an event sheet above to get started.</div>
      )}
    </>
  );
}
