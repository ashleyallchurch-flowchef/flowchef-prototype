// Demo stand-in for auth/AuthContext.jsx: no real login, just a
// "viewing as" toggle (see DemoBanner.jsx) that swaps which of the two
// seed people you appear to be signed in as. Reads from the same STAFF
// array demo/profiles.js uses, so an edit made while "viewing as
// manager" (e.g. changing someone's skills) is reflected immediately if
// you switch to "viewing as team member".
import { createContext, useContext, useEffect, useState } from 'react';
import { STAFF } from './profiles';
import { getDemoRole, subscribeDemoRole } from './roleStore';

const AuthContext = createContext(null);

function toAuthShape(s) {
  return { id: s.id, full_name: s.fullName, email: s.email, role: s.role, station: s.station, skills: s.skills };
}

export function AuthProvider({ children }) {
  const [role, setRole] = useState(getDemoRole());
  useEffect(() => subscribeDemoRole(setRole), []);

  const match = STAFF.find((s) => s.role === role) || STAFF[0];
  const profile = toAuthShape(match);
  const value = {
    session: {},
    profile,
    loading: false,
    isManager: profile.role === 'manager',
    signOut: () => {},
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
