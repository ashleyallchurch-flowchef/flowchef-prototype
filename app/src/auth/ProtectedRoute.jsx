import { useAuth } from './AuthContext';
import Login from './Login';

// Wraps the whole app: if nobody's logged in, show the login form instead
// of whatever page was requested. Everything else in the app can assume
// a logged-in user with a loaded profile.
export default function ProtectedRoute({ children }) {
  const { session, profile, loading } = useAuth();

  if (loading) {
    return <div className="auth-shell"><p style={{ color: 'var(--ink-soft)' }}>Loading…</p></div>;
  }
  if (!session) {
    return <Login />;
  }
  if (!profile) {
    return (
      <div className="auth-shell">
        <div className="card auth-card">
          <p className="serif" style={{ marginBottom: 6 }}>No profile found</p>
          <p style={{ color: 'var(--ink-soft)', fontSize: 13.5 }}>
            Your login worked, but there's no matching profile row yet. Ask
            your manager to check the profiles table in Supabase.
          </p>
        </div>
      </div>
    );
  }
  return children;
}
