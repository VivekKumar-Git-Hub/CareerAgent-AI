import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

// Create the Context object
const AuthContext = createContext();

// Custom hook to use Auth context easily in any component
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  // ==========================================
  // 🌓 Dark Mode Toggling
  // ==========================================
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // ==========================================
  // 🔌 Axios Token Setup
  // ==========================================
  // Automatically configure Axios base header when token changes
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('token', token);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
    }
  }, [token]);

  // ==========================================
  // 🔄 Persistent Session Loader
  // ==========================================
  // Load user profile on mount if a token exists in localStorage
  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await axios.get('/api/auth/profile');
        if (res.data.success) {
          setUser(res.data.data);
        } else {
          // If token is invalid or expired, clean up
          logout();
        }
      } catch (err) {
        console.error('Error loading persistent user:', err.response?.data?.message || err.message);
        logout();
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [token]);

  // ==========================================
  // 🔐 Authentication Actions
  // ==========================================

  /**
   * Register a new user
   */
  const register = async (name, email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post('/api/auth/register', { name, email, password });
      
      if (res.data.success) {
        setToken(res.data.data.token);
        setUser({
          _id: res.data.data._id,
          name: res.data.data.name,
          email: res.data.data.email,
          skills: res.data.data.skills,
          role: res.data.data.role,
          autoApplyJobs: res.data.data.autoApplyJobs || []
        });
        return { success: true };
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(errMsg);
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Log in an existing user
   */
  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      
      if (res.data.success) {
        setToken(res.data.data.token);
        setUser({
          _id: res.data.data._id,
          name: res.data.data.name,
          email: res.data.data.email,
          skills: res.data.data.skills,
          role: res.data.data.role,
          autoApplyJobs: res.data.data.autoApplyJobs || []
        });
        return { success: true };
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Login failed. Invalid credentials.';
      setError(errMsg);
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Log out the current user
   */
  const logout = () => {
    setToken(null);
    setUser(null);
    setError(null);
  };

  /**
   * Reactive helper to update skills in local state after a successful resume upload
   */
  const updateSkills = (newSkills) => {
    setUser(prev => {
      if (!prev) return null;
      return {
        ...prev,
        skills: newSkills
      };
    });
  };

  /**
   * Reactive helper to update auto-applied jobs list in local state
   */
  const updateAutoApply = (newAutoApplyJobs) => {
    setUser(prev => {
      if (!prev) return null;
      return {
        ...prev,
        autoApplyJobs: newAutoApplyJobs
      };
    });
  };

  // Values made available to all consumer components
  const value = {
    user,
    token,
    loading,
    error,
    theme,
    toggleTheme,
    register,
    login,
    logout,
    updateSkills,
    updateAutoApply
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
