import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, LogIn, AlertCircle, Sparkles, Moon, Sun } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const { login, theme, toggleTheme } = useAuth();
  const navigate = useNavigate();

  // Validate fields on the client side before hitting backend
  const validateForm = () => {
    const tempErrors = {};
    if (!email) {
      tempErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = 'Please provide a valid email format';
    }
    
    if (!password) {
      tempErrors.password = 'Password is required';
    } else if (password.length < 6) {
      tempErrors.password = 'Password must be at least 6 characters long';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setSuccessMsg('');

    if (!validateForm()) return;

    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);

    if (result.success) {
      setSuccessMsg('Logged in successfully! Redirecting...');
      setTimeout(() => {
        navigate('/');
      }, 1000);
    } else {
      setApiError(result.message || 'Invalid credentials');
    }
  };

  // Spectacular feature for easy college presentation demo
  const handleQuickDemo = async () => {
    setApiError('');
    setSuccessMsg('');
    setEmail('demo@example.com');
    setPassword('password123');
    setErrors({});

    setIsSubmitting(true);
    const result = await login('demo@example.com', 'password123');
    setIsSubmitting(false);

    if (result.success) {
      setSuccessMsg('Logged in as Demo Candidate! Redirecting...');
      setTimeout(() => {
        navigate('/');
      }, 1000);
    } else {
      setApiError('Demo account not found. Please click Register first or seed the database!');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-darkBg py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-300">
      
      {/* Dynamic Aesthetic Glowing Orbs for Presentation Wow-factor */}
      <div className="absolute top-[-10%] left-[-10%] w-[350px] h-[350px] rounded-full bg-primary-500/20 blur-[80px] dark:bg-primary-600/10 pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[350px] h-[350px] rounded-full bg-indigo-500/20 blur-[80px] dark:bg-indigo-600/10 pointer-events-none"></div>

      {/* Floating Theme Switcher on Login Page */}
      <button 
        onClick={toggleTheme}
        className="absolute top-6 right-6 p-2 rounded-full bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-md hover:scale-105 transition-transform"
        title="Toggle Theme"
      >
        {theme === 'dark' ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
      </button>

      <div className="max-w-md w-full space-y-8 z-10">
        
        {/* Logo and Header */}
        <div className="text-center">
          <div className="mx-auto h-12 w-12 rounded-xl bg-gradient-to-tr from-primary-500 to-indigo-600 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg shadow-primary-500/30">
            JM
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            AI Job Matcher
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Smart Resume Parsing & Career Recommendations
          </p>
        </div>

        {/* Form Container (Glassmorphic Card) */}
        <div className="bg-white dark:bg-darkBg-card py-8 px-10 shadow-2xl rounded-2xl border border-slate-100 dark:border-slate-800/80 transition-all duration-300">
          
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-6 text-center">
            Sign in to your account
          </h3>

          {/* Success / Error Alerts */}
          {apiError && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/50 flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
              <Sparkles className="w-5 h-5 flex-shrink-0 animate-bounce" />
              <span>{successMsg}</span>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit} noValidate>
            
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Email address
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`block w-full pl-10 pr-3 py-2.5 border rounded-xl text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900/50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all ${
                    errors.email 
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-200' 
                      : 'border-slate-200 dark:border-slate-800 focus:border-primary-500 dark:focus:border-primary-500'
                  }`}
                  placeholder="name@example.com"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.email}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Password
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`block w-full pl-10 pr-3 py-2.5 border rounded-xl text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900/50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all ${
                    errors.password 
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-200' 
                      : 'border-slate-200 dark:border-slate-800 focus:border-primary-500 dark:focus:border-primary-500'
                  }`}
                  placeholder="••••••••"
                />
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.password}
                </p>
              )}
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-primary-500 to-indigo-600 hover:from-primary-600 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 transition-all shadow-md shadow-primary-500/20 active:scale-[0.98]"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <LogIn className="w-4 h-4" /> Sign In
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-800"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-darkBg-card px-2 text-slate-400">Presentation Assistance</span>
            </div>
          </div>

          {/* Quick Demo Button (A College Presentation Lifesaver!) */}
          <button
            type="button"
            onClick={handleQuickDemo}
            disabled={isSubmitting}
            className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-dashed border-primary-300 dark:border-slate-700 text-sm font-semibold rounded-xl text-primary-600 dark:text-primary-400 bg-primary-50/50 dark:bg-slate-900/30 hover:bg-primary-50 dark:hover:bg-slate-900/60 transition-all active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4 text-primary-500 animate-pulse-slow" />
            ⚡ Quick Demo Login
          </button>
        </div>

        {/* Redirection Link */}
        <p className="text-center text-sm text-slate-500 dark:text-slate-400">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="font-medium text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300 transition-colors"
          >
            Sign up now
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Login;
