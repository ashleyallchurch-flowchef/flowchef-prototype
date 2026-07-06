import { useAuth } from '../auth/AuthContext';

// Placeholder for team members' personal view. This becomes their real
// shifts/holidays/mise en place in Stage 7 — for now it just confirms
// login + role worked, and that they only see this one section.
export default function MyWeek() {
  const { profile } = useAuth();

  return (
    <>
      <div className="topline">
        <div>
          <h1>Hi {profile.full_name.split(' ')[0]}</h1>
          <p>Your personal week — shifts, holidays and mise en place.</p>
        </div>
        <span className="tag">Stage 1</span>
      </div>

      <div className="card empty">
        <span className="serif">Login is working</span>
        You're signed in as <strong>{profile.full_name}</strong>, role{' '}
        <strong>{profile.role}</strong>. Your shifts, holiday requests and daily
        mise en place will appear here once Stage 5 (staff allocation) and
        Stage 7 (personal logins) are built.
      </div>
    </>
  );
}
