import { useState } from 'react';
import { updateProfile } from '../../lib/profiles';

// Editable version of the prototype's read-only skills cards. There was
// no in-app way to set a person's station/skills in the prototype
// (they were hardcoded) — this lets a manager click into a card and set
// them directly, which is what the brigade plan matches against each
// dish's station to decide who gets assigned what.
export default function SkillsGrid({ staff, dishes, onChanged }) {
  const [editingId, setEditingId] = useState(null);
  const [draftStation, setDraftStation] = useState('');
  const [draftSkills, setDraftSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Every skill already in use, plus every station a dish requires —
  // so a manager can tick a known skill rather than retyping it, but
  // can still add something new (e.g. "Sauces", "Wash-up") that isn't
  // tied to any dish.
  const knownSkills = [...new Set([
    ...dishes.map((d) => d.station).filter(Boolean),
    ...staff.flatMap((s) => s.skills),
  ])].sort();

  function startEdit(s) {
    setEditingId(s.id);
    setDraftStation(s.station || '');
    setDraftSkills(s.skills);
    setNewSkill('');
    setError('');
  }
  function cancelEdit() {
    setEditingId(null);
  }
  function toggleSkill(skill) {
    setDraftSkills((prev) => (prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]));
  }
  function addCustomSkill() {
    const skill = newSkill.trim();
    if (!skill) return;
    if (!draftSkills.includes(skill)) setDraftSkills((prev) => [...prev, skill]);
    setNewSkill('');
  }
  async function save(id) {
    setSaving(true);
    setError('');
    try {
      await updateProfile(id, { station: draftStation, skills: draftSkills });
      setEditingId(null);
      onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {error && <div className="auth-error">{error}</div>}
      <div className="grid grid-3" style={{ marginBottom: 18 }}>
        {staff.map((s) => {
          const isEditing = editingId === s.id;
          return (
            // flex-start (not the .staff-card default of center) because
            // cards in the same grid row share a height — once one card
            // grows taller to show the edit form, a still-center-aligned
            // sibling would have its avatar drift toward the middle of
            // that taller row instead of staying level with its own text.
            <div className="card staff-card" style={{ alignItems: 'flex-start' }} key={s.id}>
              <div className="avatar">{s.fullName.split(' ').map((n) => n[0]).join('')}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontWeight: 500, fontSize: 13.5 }}>{s.fullName}</p>
                <p style={{ margin: '1px 0 6px', fontSize: 12, color: 'var(--ink-soft)' }}>
                  {s.role === 'manager' ? 'Manager' : 'Team member'}{!isEditing && s.station ? ` · ${s.station}` : ''}
                </p>

                {isEditing ? (
                  <>
                    <label>Station</label>
                    <input type="text" value={draftStation} onChange={(e) => setDraftStation(e.target.value)} style={{ marginBottom: 10 }} />
                    <label style={{ marginBottom: 6 }}>Skills</label>
                    <div className="dish-tags" style={{ marginBottom: 8 }}>
                      {knownSkills.map((skill) => (
                        <span
                          key={skill}
                          className={'pill ' + (draftSkills.includes(skill) ? 'pill-olive' : 'pill-gray')}
                          style={{ cursor: 'pointer' }}
                          onClick={() => toggleSkill(skill)}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
                      <input
                        type="text"
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomSkill(); } }}
                        placeholder="Add a skill…"
                      />
                      <button className="btn" onClick={addCustomSkill}>Add</button>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-primary" onClick={() => save(s.id)} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
                      <button className="btn" onClick={cancelEdit}>Cancel</button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="dish-tags">
                      {s.skills.length ? s.skills.map((sk) => <span className="pill pill-olive" key={sk}>{sk}</span>) : <span className="pill pill-gray">No skills set</span>}
                    </div>
                    <button className="btn" style={{ marginTop: 10 }} onClick={() => startEdit(s)}>Edit skills</button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
