import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layout component
import Layout from './components/Layout';

// Page Components
import Login from './pages/Login';
import Register from './pages/Register';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Jobs from './pages/Jobs';
import ResumeAnalysis from './pages/ResumeAnalysis';
import AppliedJobs from './pages/AppliedJobs';
import AutoApplySettings from './pages/AutoApplySettings';
import Profile from './pages/Profile';
import About from './pages/About';
import Contact from './pages/Contact';
import Help from './pages/Help';
import AdminDashboard from './pages/AdminDashboard';
import SavedJobs from './pages/SavedJobs';

// Lucide Icons
import { Loader2 } from 'lucide-react';

/**
 * Protected Route Wrapper
 * Checks if a valid user is logged in. If not, redirects to /login.
 */
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F7FF] dark:bg-slate-950 transition-colors">
        <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
        <p className="mt-3 text-xs text-slate-400 font-bold uppercase tracking-wider">
          Initializing Session...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

/**
 * Protected Admin Route Wrapper
 * Checks if a valid user is logged in and has the admin role.
 */
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F7FF] dark:bg-slate-950 transition-colors">
        <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
        <p className="mt-3 text-xs text-slate-400 font-bold uppercase tracking-wider">
          Initializing Session...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

/**
 * Guest-Only Route Wrapper
 * Redirects authenticated users to the dashboard.
 */
const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F7FF] dark:bg-slate-950 transition-colors">
        <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const AppContent = () => {
  return (
    <Routes>
      {/* Layout Wrap for Main Header/Footer Routes */}
      <Route path="/" element={<Layout />}>
        {/* Public Pages */}
        <Route index element={<Landing />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="help" element={<Help />} />

        {/* Protected Candidate Routes */}
        <Route
          path="dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="jobs"
          element={
            <ProtectedRoute>
              <Jobs />
            </ProtectedRoute>
          }
        />
        <Route
          path="resume"
          element={
            <ProtectedRoute>
              <ResumeAnalysis />
            </ProtectedRoute>
          }
        />
        <Route
          path="applications"
          element={
            <ProtectedRoute>
              <AppliedJobs />
            </ProtectedRoute>
          }
        />
        <Route
          path="auto-apply"
          element={
            <ProtectedRoute>
              <AutoApplySettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="saved-jobs"
          element={
            <ProtectedRoute>
              <SavedJobs />
            </ProtectedRoute>
          }
        />
        <Route
          path="profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Protected Admin Route */}
        <Route
          path="admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
      </Route>

      {/* Guest-only Auth Pages (No layout wrap) */}
      <Route
        path="/login"
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <Register />
          </GuestRoute>
        }
      />

      {/* Backward Compatibility Hash & Old Route Redirects */}
      <Route path="/saved" element={<Navigate to="/saved-jobs" replace />} />
      <Route path="/applied-jobs" element={<Navigate to="/applications" replace />} />

      {/* Fallback Catch-All Route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
