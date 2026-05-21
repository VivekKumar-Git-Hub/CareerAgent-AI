import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layout Components
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

// Page Components
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SavedJobs from './pages/SavedJobs';
import AppliedJobs from './pages/AppliedJobs';
import Profile from './pages/Profile';
import About from './pages/About';
import Contact from './pages/Contact';
import Help from './pages/Help';

// Loader Icon
import { Loader2 } from 'lucide-react';

/**
 * Protected Route Wrapper
 * Checks if a valid user is logged in. If not, redirects to /login.
 */
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // If AuthContext is still checking localStorage for a valid token, show the loader
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-darkBg transition-colors">
        <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
        <p className="mt-3 text-xs text-slate-400 font-bold uppercase tracking-wider">
          Initializing Session...
        </p>
      </div>
    );
  }

  // Redirect if not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

/**
 * Layout Wrapper
 * Implements the responsive Sidebar + Navbar layout for all authenticated pages.
 */
const DashboardLayout = ({ children }) => {
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50 dark:bg-darkBg text-slate-800 dark:text-slate-100 transition-colors duration-300">
      {/* Sidebar for Desktop */}
      <Sidebar />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        {/* Navbar for Mobile */}
        <Navbar />

        {/* Dynamic page content slot */}
        <main className="flex-1 p-5 md:p-8 max-w-5xl w-full mx-auto animate-in fade-in duration-300">
          {children}
        </main>
      </div>
    </div>
  );
};

const AppContent = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Pages (require authentications) */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/saved"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <SavedJobs />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/applied-jobs"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <AppliedJobs />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Profile />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/about"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <About />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/contact"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Contact />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/help"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Help />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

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
