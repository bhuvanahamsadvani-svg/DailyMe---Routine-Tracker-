import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DailyMeProvider } from './context/DailyMeContext';
import Dashboard from './pages/Dashboard';
import Goals from './pages/Goals';
import Journal from './pages/Journal';
import Login from './pages/Login';
import MonthlyReport from './pages/MonthlyReport';
import Routines from './pages/Routines';
import Settings from './pages/Settings';
import Signup from './pages/Signup';
import WeeklyReport from './pages/WeeklyReport';

function ProtectedRoute({ children }) {
  const { isAuthenticated, authLoading } = useAuth();

  if (authLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-primary)' }}
      >
        <div className="dm-card px-6 py-4 text-sm font-medium">
          Verifying your DailyMe session...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function PublicAuthRoute({ children }) {
  const { isAuthenticated, authLoading } = useAuth();

  if (authLoading) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <DailyMeProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/login"
              element={
                <PublicAuthRoute>
                  <Login />
                </PublicAuthRoute>
              }
            />
            <Route
              path="/signup"
              element={
                <PublicAuthRoute>
                  <Signup />
                </PublicAuthRoute>
              }
            />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="routines" element={<Routines />} />
              <Route path="weekly-report" element={<WeeklyReport />} />
              <Route path="monthly-report" element={<MonthlyReport />} />
              <Route path="goals" element={<Goals />} />
              <Route path="journal" element={<Journal />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </DailyMeProvider>
    </AuthProvider>
  );
}
