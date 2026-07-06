import { useState } from 'react';
import { supabase } from '../supabaseClient';

// A plain email + password sign-in form. FlowChef doesn't have public
// sign-up — a manager creates each person's account (see SETUP.md) — so
// this page only ever needs to handle "log in", not "register".
export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setSubmitting(false);
    if (error) setError(error.message);
  }

  return (
    <div className="auth-shell">
      <div className="card auth-card">
        <div className="brand">
          <div className="mark">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path d="M6 11C6 7 9 4 13 4.5C16 5 17 8 14.5 10C12 12 8 12 6 16C4.5 19 6.5 22.5 10 22.5" stroke="#4FB98A" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M4.5 8.5C4.5 6 6.5 4 9 4.5" stroke="#9BA6B3" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="20.5" cy="9.5" r="2.2" stroke="#4FB98A" strokeWidth="2" fill="none" />
              <circle cx="9" cy="20" r="1.6" stroke="#9BA6B3" strokeWidth="2" fill="none" />
            </svg>
          </div>
          <div className="name"><span>Flow</span><b>Chef</b></div>
        </div>
        <h1>Sign in</h1>
        <p className="sub">Use the email and password your manager set up for you.</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="auth-field">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="auth-field">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
