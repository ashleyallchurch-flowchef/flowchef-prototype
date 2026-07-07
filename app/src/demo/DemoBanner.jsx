import { useEffect, useState } from 'react';
import { getDemoRole, setDemoRole, subscribeDemoRole } from './roleStore';

// A fixed banner making it obvious this is a preview, not the real
// deployed app — with a toggle standing in for two different real
// logins, so you can see both the manager view and the "My week"
// team-member view without needing two Supabase accounts.
export default function DemoBanner() {
  const [role, setRole] = useState(getDemoRole());
  useEffect(() => subscribeDemoRole(setRole), []);

  const btn = (active) => ({
    padding: '4px 10px',
    borderRadius: 6,
    border: 'none',
    cursor: 'pointer',
    fontSize: 12.5,
    fontWeight: active ? 700 : 400,
    background: active ? '#4FB98A' : '#3A3F47',
    color: '#fff',
    fontFamily: "'Inter',sans-serif",
  });

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, height: 36,
      background: '#272B32', color: '#F4F5F6', fontFamily: "'Inter',sans-serif",
      fontSize: 12.5, display: 'flex', alignItems: 'center', justifyContent: 'center',
      gap: 12, borderBottom: '1px solid #3A3F47',
    }}>
      <span>Preview — nothing here is a real login, and edits aren't permanent. Viewing as:</span>
      <button style={btn(role === 'manager')} onClick={() => setDemoRole('manager')}>Manager</button>
      <button style={btn(role === 'team_member')} onClick={() => setDemoRole('team_member')}>Team member</button>
    </div>
  );
}
