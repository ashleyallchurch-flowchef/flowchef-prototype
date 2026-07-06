import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import ProtectedRoute from './auth/ProtectedRoute';
import Shell from './layout/Shell';
import Overview from './pages/Overview';
import MyWeek from './pages/MyWeek';
import ComingSoon from './pages/ComingSoon';

// Manager-only sections redirect a team member back to their own "My
// week" page — the database (RLS) already blocks them from the data
// underneath, this just stops them landing on a confusing empty page.
function RequireManager({ children }) {
  const { isManager } = useAuth();
  return isManager ? children : <Navigate to="/" replace />;
}

// The home route ("/") shows a different page depending on role: the
// dashboard for managers, "My week" for team members.
function Home() {
  const { isManager } = useAuth();
  return isManager ? <Overview /> : <MyWeek />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ProtectedRoute>
          <Routes>
            <Route element={<Shell />}>
              <Route path="/" element={<Home />} />
              <Route path="/recipes" element={<RequireManager><ComingSoon title="Recipes" blurb="Your standardised dishes, ready to drop into any menu." stage={2} /></RequireManager>} />
              <Route path="/menu" element={<RequireManager><ComingSoon title="Menu builder" blurb="Browse the recipe library and build a set menu." stage={3} /></RequireManager>} />
              <Route path="/events" element={<RequireManager><ComingSoon title="This week" blurb="Events, services and the weekly brigade plan." stage={4} /></RequireManager>} />
              <Route path="/staff" element={<RequireManager><ComingSoon title="Staff allocation" blurb="Weekly rota, skills and holiday conflicts." stage={5} /></RequireManager>} />
              <Route path="/orders" element={<RequireManager><ComingSoon title="Supplier orders" blurb="Draft purchase orders from your production plan." stage={4} /></RequireManager>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </ProtectedRoute>
      </AuthProvider>
    </BrowserRouter>
  );
}
