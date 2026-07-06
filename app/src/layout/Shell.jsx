import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

// The sidebar/nav shell, ported from the prototype's markup almost
// unchanged (same classNames, same icons) so the look stays identical.
// Managers see every section; team members only see "My week" — their
// personal shifts, holidays and mise en place (built in Stage 7).
const NAV_ICONS = {
  dashboard: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1.5" y="1.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" /><rect x="9.5" y="1.5" width="5" height="4" rx="1.5" stroke="currentColor" strokeWidth="1.4" /><rect x="9.5" y="7.5" width="5" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.4" /><rect x="1.5" y="9.5" width="6" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.4" /></svg>
  ),
  library: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 2.5C3 1.9 3.5 1.5 4 1.5H10.5L13 4V13.5C13 14.1 12.5 14.5 12 14.5H4C3.5 14.5 3 14.1 3 13.5V2.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /><path d="M5.5 7H10.5M5.5 9.5H10.5M5.5 12H8.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
  ),
  menu: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4" /><path d="M5.5 6.5H10.5M5.5 8H10.5M5.5 9.5H8.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
  ),
  events: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.4" /><path d="M2 6.5H14M5 1.5V3.5M11 1.5V3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /><circle cx="5.5" cy="9.5" r="0.9" fill="currentColor" /><circle cx="8" cy="9.5" r="0.9" fill="currentColor" /><circle cx="5.5" cy="11.8" r="0.9" fill="currentColor" /></svg>
  ),
  staff: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="6" cy="5.5" r="2.3" stroke="currentColor" strokeWidth="1.4" /><path d="M2 14C2 11.2 3.8 9.5 6 9.5C8.2 9.5 10 11.2 10 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /><circle cx="11.5" cy="5" r="1.7" stroke="currentColor" strokeWidth="1.3" /><path d="M11 9.6C12.8 9.7 14 11.1 14 13.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></svg>
  ),
  orders: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 4H3.5L4.3 10.5C4.4 11.2 5 11.7 5.7 11.7H12C12.6 11.7 13.2 11.2 13.3 10.6L14 6H4.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /><circle cx="6" cy="14" r="1" stroke="currentColor" strokeWidth="1.3" /><circle cx="11.5" cy="14" r="1" stroke="currentColor" strokeWidth="1.3" /></svg>
  ),
  myweek: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="5.5" r="2.5" stroke="currentColor" strokeWidth="1.4" /><path d="M2.5 14C2.5 10.8 4.8 8.5 8 8.5C11.2 8.5 13.5 10.8 13.5 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
  ),
};

const MANAGER_PAGES = [
  { to: '/', key: 'dashboard', label: 'Overview' },
  { to: '/recipes', key: 'library', label: 'Recipes' },
  { to: '/menu', key: 'menu', label: 'Menu builder' },
  { to: '/events', key: 'events', label: 'This week' },
  { to: '/staff', key: 'staff', label: 'Staff allocation' },
  { to: '/orders', key: 'orders', label: 'Supplier orders' },
];
const TEAM_MEMBER_PAGES = [
  { to: '/', key: 'myweek', label: 'My week' },
];

export default function Shell() {
  const { profile, signOut, isManager } = useAuth();
  const pages = isManager ? MANAGER_PAGES : TEAM_MEMBER_PAGES;

  return (
    <div className="shell">
      <div className="sidebar">
        <div className="brand">
          <div className="mark">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path d="M6 11C6 7 9 4 13 4.5C16 5 17 8 14.5 10C12 12 8 12 6 16C4.5 19 6.5 22.5 10 22.5" stroke="#7FD9B5" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M4.5 8.5C4.5 6 6.5 4 9 4.5" stroke="#9BA6B3" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="20.5" cy="9.5" r="2.2" stroke="#7FD9B5" strokeWidth="2" fill="none" />
              <circle cx="9" cy="20" r="1.6" stroke="#9BA6B3" strokeWidth="2" fill="none" />
            </svg>
          </div>
          <div className="name"><span>Flow</span><b>Chef</b></div>
        </div>
        <nav>
          {pages.map((p) => (
            <NavLink
              key={p.key}
              to={p.to}
              end={p.to === '/'}
              className={({ isActive }) => 'navitem' + (isActive ? ' active' : '')}
            >
              <span className="navicon">{NAV_ICONS[p.key]}</span>
              <span>{p.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          Signed in as <strong style={{ color: 'var(--cream)' }}>{profile.full_name}</strong>
          <br />
          {isManager ? 'Manager' : 'Team member'}
          <br />
          <button
            className="btn"
            style={{ marginTop: 10, width: '100%', background: 'transparent', borderColor: '#3A3F47', color: '#A6ACB5' }}
            onClick={signOut}
          >
            Sign out
          </button>
        </div>
      </div>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
