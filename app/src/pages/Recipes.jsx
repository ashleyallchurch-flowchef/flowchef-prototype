import { useEffect, useRef, useState } from 'react';
import { fetchDishes, createDish } from '../lib/dishes';
import { parseRecipeText } from '../lib/recipeParser';

const COURSES = ['Starter', 'Main', 'Dessert'];
const STATIONS = ['Hot pass', 'Cold larder', 'Pastry'];
const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter', 'Year-round'];

export default function Recipes() {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [showImportPanel, setShowImportPanel] = useState(false);
  const [parsedQueue, setParsedQueue] = useState([]);
  const [pasteText, setPasteText] = useState('');
  const [dragging, setDragging] = useState(false);
  const [saveError, setSaveError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setLoadError('');
    try {
      setDishes(await fetchDishes());
    } catch (e) {
      setLoadError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function handleFiles(fileList) {
    const files = Array.from(fileList).filter((f) => /\.(txt|md)$/i.test(f.name) || f.type === 'text/plain');
    if (!files.length) {
      alert('Drop .txt or .md recipe files — other formats need OCR/parsing not available yet.');
      return;
    }
    files.forEach((f) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const parsed = parseRecipeText(e.target.result, f.name);
        if (parsed) setParsedQueue((q) => [...q, parsed]);
      };
      reader.readAsText(f);
    });
  }

  function parsePastedText() {
    if (!pasteText.trim()) return;
    const parsed = parseRecipeText(pasteText, 'Pasted text');
    if (parsed) setParsedQueue((q) => [...q, parsed]);
    setPasteText('');
  }

  function updateParsedField(i, field, value) {
    setParsedQueue((q) => q.map((p, idx) => (idx === i ? { ...p, [field]: value } : p)));
  }
  function discardParsed(i) {
    setParsedQueue((q) => q.filter((_, idx) => idx !== i));
  }
  async function confirmParsed(i) {
    setSaveError('');
    try {
      const saved = await createDish(parsedQueue[i]);
      setDishes((d) => [...d, saved].sort((a, b) => a.name.localeCompare(b.name)));
      setParsedQueue((q) => q.filter((_, idx) => idx !== i));
    } catch (e) {
      setSaveError(e.message);
    }
  }

  return (
    <>
      <div className="topline">
        <div><h1>Recipes</h1><p>Your standardised dishes, ready to drop into any menu.</p></div>
        <button className="btn btn-primary" onClick={() => setShowImportPanel((v) => !v)}>
          {showImportPanel ? 'Close import' : '+ Import recipes'}
        </button>
      </div>

      {saveError && <div className="auth-error">{saveError}</div>}

      {showImportPanel && (
        <>
          <div className="grid grid-2" style={{ marginBottom: 18 }}>
            <div className="card pad">
              <p className="section-title">Drop recipe files</p>
              <div
                className={'dropzone' + (dragging ? ' drag' : '')}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
              >
                <span className="serif">Drag files here, or click to browse</span>
                <p>.txt or .md — one recipe per file</p>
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
              <p className="section-title">Or paste a recipe</p>
              <textarea
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder={'Heritage Tomato Salad\nIngredients:\n300g heritage tomatoes\n125g burrata\n20ml basil oil'}
              />
              <button className="btn" style={{ marginTop: 10 }} onClick={parsePastedText}>Parse text</button>
            </div>
          </div>

          {parsedQueue.length > 0 && (
            <>
              <p className="section-title">Review before adding</p>
              {parsedQueue.map((p, i) => (
                <div className="card parsed-card" key={i}>
                  <div className="parsed-head">
                    <input
                      type="text"
                      value={p.name}
                      onChange={(e) => updateParsedField(i, 'name', e.target.value)}
                      style={{ fontFamily: "'Inter',sans-serif", fontSize: 16, fontWeight: 600, border: 'none', padding: 0, background: 'none' }}
                    />
                    <span className="pill pill-gray">{p.source}</span>
                  </div>
                  <div className="field-row">
                    <label>Course</label>
                    <select value={p.course} onChange={(e) => updateParsedField(i, 'course', e.target.value)}>
                      {COURSES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="field-row">
                    <label>Station</label>
                    <select value={p.station} onChange={(e) => updateParsedField(i, 'station', e.target.value)}>
                      {STATIONS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="field-row">
                    <label>Food cost</label>
                    <input
                      type="number"
                      step="0.10"
                      value={p.cost}
                      onChange={(e) => updateParsedField(i, 'cost', e.target.value)}
                    />
                  </div>
                  <div className="field-row">
                    <label>Season</label>
                    <select value={p.season} onChange={(e) => updateParsedField(i, 'season', e.target.value)}>
                      {SEASONS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div style={{ margin: '10px 0 4px' }}>
                    <label style={{ marginBottom: 6 }}>Plate breakdown ({p.components.length})</label>
                    <div className="dish-tags">
                      {p.components.map((c, ci) => <span className="pill pill-gray" key={ci}>{c}</span>)}
                    </div>
                    <p style={{ fontSize: 11, color: 'var(--ink-soft)', margin: '6px 0 0' }}>
                      Add an "Elements:" section to your recipe text to list these explicitly.
                    </p>
                  </div>
                  <div style={{ margin: '10px 0 4px' }}>
                    <label style={{ marginBottom: 6 }}>Ingredients ({p.ingredients.length})</label>
                    <div className="dish-tags">
                      {p.ingredients.map((ing, ii) => (
                        <span className="pill pill-olive" key={ii}>{ing.q}{ing.u !== 'pc' ? ing.u : ''} {ing.n}</span>
                      ))}
                    </div>
                  </div>
                  {p.allergens.length > 0 && (
                    <div className="dish-tags" style={{ marginTop: 8 }}>
                      {p.allergens.map((a) => <span className="pill pill-rust" key={a}>{a}</span>)}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                    <button className="btn btn-primary" onClick={() => confirmParsed(i)}>Add to library</button>
                    <button className="btn" onClick={() => discardParsed(i)}>Discard</button>
                  </div>
                </div>
              ))}
            </>
          )}
          <div style={{ marginBottom: 24 }} />
        </>
      )}

      {loading ? (
        <p style={{ color: 'var(--ink-soft)' }}>Loading recipes…</p>
      ) : loadError ? (
        <div className="auth-error">{loadError}</div>
      ) : dishes.length === 0 ? (
        <div className="card empty">
          <span className="serif">No recipes yet</span>
          Import your first recipe above to get started.
        </div>
      ) : (
        <div className="grid grid-3">
          {dishes.map((d) => (
            <div className="card dish-card" key={d.id}>
              <p className="dname">{d.name}</p>
              <p className="dmeta">
                {d.course} · {d.station} · {d.prepMins} min · £{d.cost.toFixed(2)} food cost · {d.season || 'Year-round'}
              </p>
              <div className="dish-tags">
                {d.allergens.length ? d.allergens.map((a) => <span className="pill pill-rust" key={a}>{a}</span>) : <span className="pill pill-olive">No allergens</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
