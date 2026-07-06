import { useAuth } from '../auth/AuthContext';

// Placeholder home page for managers. This becomes the real dashboard
// (events this week, rota conflicts, etc.) in later stages — for now it
// just confirms login + role worked, which is what Stage 1 needs to prove.
export default function Overview() {
  const { profile } = useAuth();
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <>
      <div className="topline">
        <div>
          <h1>Good to see you, {profile.full_name.split(' ')[0]}</h1>
          <p>{today} · signed in as a manager.</p>
        </div>
        <span className="tag">Stage 1</span>
      </div>

      <div className="card pad">
        <p className="section-title">Login is working</p>
        <p style={{ color: 'var(--ink-soft)', fontSize: 13.5, margin: 0 }}>
          You're logged in as <strong>{profile.full_name}</strong> ({profile.email}),
          role <strong>{profile.role}</strong>. The recipe library, menu builder,
          this week, staff allocation and supplier orders sections will fill in
          over the next stages — the nav on the left already reflects what a
          manager can see.
        </p>
      </div>
    </>
  );
}
