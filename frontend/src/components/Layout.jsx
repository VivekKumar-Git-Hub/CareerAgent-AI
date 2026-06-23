import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AnimatePresence, motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  Briefcase, 
  FileText, 
  Send, 
  User, 
  Info, 
  Mail, 
  HelpCircle, 
  ShieldCheck, 
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  X,
  Sparkles,
  Home,
  Bookmark,
  Zap
} from 'lucide-react';

const Layout = () => {
  const { user, logout, theme, toggleTheme } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // ==========================================
  // 🔌 Keyboard Listeners (ESC Key)
  // ==========================================
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/');
  };

  // ==========================================
  // 🧭 Decoupled Grouped Sidebar Items
  // ==========================================
  const groups = [
    {
      title: 'Main',
      items: [
        { name: 'Home', path: '/', icon: Home },
        ...(user ? [
          { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
          { name: 'Jobs Match', path: '/jobs', icon: Briefcase },
          { name: 'AI Resume', path: '/resume', icon: FileText }
        ] : [])
      ]
    },
    ...(user ? [{
      title: 'Career',
      items: [
        { name: 'Applications', path: '/applications', icon: Send },
        { name: 'Auto Apply', path: '/auto-apply', icon: Zap },
        { name: 'Saved Jobs', path: '/saved-jobs', icon: Bookmark }
      ]
    }] : []),
    ...(user && user.role === 'admin' ? [{
      title: 'Admin',
      items: [
        { name: 'Admin Dashboard', path: '/admin', icon: ShieldCheck }
      ]
    }] : []),
    {
      title: 'Support',
      items: [
        { name: 'About', path: '/about', icon: Info },
        { name: 'Contact', path: '/contact', icon: Mail },
        { name: 'Help', path: '/help', icon: HelpCircle }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-[#F8F7FF] dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300 flex flex-col relative overflow-x-hidden font-sans">
      
      {/* Background Pastel Ambient Glows */}
      <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] bg-purple-300/20 dark:bg-purple-900/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] right-[-10%] w-[600px] h-[600px] bg-indigo-300/20 dark:bg-indigo-900/10 rounded-full blur-[150px] pointer-events-none" />
      
      {/* 1. Compact, Premium Minimal Navbar */}
      <div className="sticky top-4 z-40 w-full px-4 select-none">
        <header className="max-w-7xl xl:max-w-[1440px] w-full mx-auto px-6 py-2.5 bg-white/30 dark:bg-slate-950/20 backdrop-blur-lg border border-white/10 dark:border-slate-900/30 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.02)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.15)] transition-all duration-300">
          <div className="flex items-center justify-between gap-4">
            
            {/* Logo/Brand Name on Left */}
            <Link to="/" className="group flex items-center gap-2.5 cursor-pointer select-none">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-primary-500 to-indigo-650 flex items-center justify-center text-white shadow-sm shadow-primary-500/15 group-hover:scale-105 group-hover:rotate-3 transition-all duration-300">
                <Sparkles className="w-4 h-4 animate-pulse text-white" />
              </div>
              <span className="font-extrabold text-sm tracking-wide bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent uppercase">
                CareerAgent <span className="text-primary-500 dark:text-violet-400">AI</span>
              </span>
            </Link>

            {/* Spacer Center */}
            <div className="flex-grow" />

            {/* Theme Toggle + Profile Avatar + Hamburger Icon Right */}
            <div className="flex items-center gap-3">
              
              {/* Theme Switcher */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-900/60 text-slate-500 dark:text-slate-400 transition-all active:scale-95 duration-200"
                aria-label="Toggle Theme"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-yellow-500 hover:rotate-45 transition-transform duration-300" />
                ) : (
                  <Moon className="w-4 h-4 text-indigo-500 hover:-rotate-12 transition-transform duration-300" />
                )}
              </button>

              {/* User Profile Avatar (if authenticated) */}
              {user && (
                <Link 
                  to="/profile" 
                  className="h-7 w-7 rounded-full bg-gradient-to-tr from-primary-500 to-indigo-650 flex items-center justify-center text-white font-bold text-[10px] shadow-sm hover:scale-105 active:scale-95 transition-all uppercase border border-white/20 dark:border-slate-800/30"
                  title="View Profile"
                >
                  {user.name.charAt(0)}
                </Link>
              )}

              {/* Hamburger Icon Trigger (☰) */}
              <button
                onClick={() => setIsOpen(true)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-900/60 text-slate-700 dark:text-slate-350 transition-all active:scale-90 duration-200 flex items-center justify-center"
                aria-label="Open Navigation Drawer"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>

            </div>

          </div>
        </header>
      </div>

      {/* 2. Sliding Glassmorphic Sidebar Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop Blur Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-50 bg-slate-950/20 backdrop-blur-[2px] cursor-pointer"
            />

            {/* Sliding Drawer Container */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: [0.25, 1, 0.5, 1] }}
              className="fixed z-50 top-0 bottom-0 right-0 flex flex-col p-6 bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl border-l border-white/30 dark:border-slate-900/40 shadow-2xl overflow-hidden w-[85%] sm:w-[320px] max-w-[320px] rounded-l-[2rem]"
            >
              {/* Header inside Drawer */}
              <div className="flex items-center justify-between pb-5 border-b border-slate-100 dark:border-slate-800/50">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-gradient-to-tr from-primary-500 to-indigo-650 flex items-center justify-center text-white shadow-sm">
                    <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                  </div>
                  <span className="font-extrabold text-xs tracking-wider bg-gradient-to-r from-primary-500 to-indigo-500 dark:from-violet-400 dark:to-indigo-300 bg-clip-text text-transparent uppercase">
                    CareerAgent AI
                  </span>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900/60 text-slate-400 dark:text-slate-500 transition-colors"
                  aria-label="Close Drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Grouped Sidebar Items */}
              <div className="flex-grow py-6 overflow-y-auto space-y-6 select-none pr-1 scrollbar-thin">
                {groups.map((group, gIdx) => (
                  <div key={gIdx} className="space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-4 block">
                      {group.title}
                    </span>
                    <div className="space-y-1 px-1">
                      {group.items.map((item, iIdx) => {
                        const Icon = item.icon;
                        return (
                          <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsOpen(false)}
                            className={({ isActive }) =>
                              `group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-medium transition-all duration-300 select-none ${
                                isActive
                                  ? 'bg-primary-500/5 dark:bg-violet-500/5 text-primary-600 dark:text-violet-400 font-semibold shadow-sm'
                                  : 'text-slate-650 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-900/40 hover:text-slate-900 dark:hover:text-slate-100'
                              }`
                            }
                          >
                            {({ isActive }) => (
                              <>
                                {/* Animated Active Route Indicator (Left Border) */}
                                {isActive && (
                                  <motion.div
                                    layoutId="active-indicator"
                                    className="absolute left-0 w-[3px] h-5 bg-gradient-to-b from-primary-500 to-indigo-650 dark:from-violet-400 dark:to-indigo-500 rounded-r-full"
                                    transition={{ type: "tween", duration: 0.25, ease: "easeInOut" }}
                                  />
                                )}
                                <Icon className="w-4 h-4 text-slate-450 dark:text-slate-500 group-hover:text-primary-500 dark:group-hover:text-violet-400 transition-all duration-300 group-hover:scale-110" />
                                <span className="relative z-10">{item.name}</span>
                              </>
                            )}
                          </NavLink>
                        );
                      })}
                    </div>
                    {/* Subtle divider line between groups */}
                    {gIdx < groups.length - 1 && (
                      <div className="mx-4 pt-2 border-b border-slate-100 dark:border-slate-900/50" />
                    )}
                  </div>
                ))}
              </div>

              {/* 3. Bottom Account / Profile Card */}
              <div className="mt-auto pt-5 border-t border-slate-100 dark:border-slate-800/60">
                {user ? (
                  <div className="p-3 bg-slate-50/40 dark:bg-slate-900/20 border border-slate-100/80 dark:border-slate-800/40 rounded-2xl flex items-center justify-between gap-3 shadow-inner hover:bg-slate-50/60 dark:hover:bg-slate-900/30 transition-all duration-300">
                    <Link 
                      to="/profile" 
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-2.5 min-w-0"
                    >
                      {/* User Avatar */}
                      <div className="h-8.5 w-8.5 rounded-full bg-gradient-to-tr from-primary-500 to-indigo-650 flex items-center justify-center text-white font-extrabold text-[11px] uppercase flex-shrink-0 shadow-sm">
                        {user.name.charAt(0)}
                      </div>
                      {/* User Details */}
                      <div className="text-left min-w-0">
                        <p className="font-bold text-xs text-slate-850 dark:text-white truncate leading-none">
                          {user.name}
                        </p>
                        <span className="inline-flex mt-1 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider bg-primary-500/10 dark:bg-violet-500/10 text-primary-600 dark:text-violet-400">
                          {user.role === 'admin' ? 'Admin' : 'Candidate'}
                        </span>
                      </div>
                    </Link>
                    {/* Logout Button */}
                    <button
                      onClick={handleLogout}
                      className="p-2 rounded-xl text-slate-400 dark:text-slate-500 hover:bg-red-500/5 hover:text-red-500 transition-colors flex-shrink-0"
                      title="Logout"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/login"
                      onClick={() => setIsOpen(false)}
                      className="py-2.5 px-3 text-center text-xs font-bold text-slate-650 dark:text-slate-350 bg-slate-100/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setIsOpen(false)}
                      className="py-2.5 px-3 text-center text-xs font-bold text-white bg-primary-500 hover:bg-primary-600 rounded-xl transition-all shadow-md shadow-primary-500/10"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area with Snappy Premium Fade transitions */}
      <main className="flex-grow max-w-7xl xl:max-w-[1440px] w-full mx-auto px-6 py-8 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Modern Minimalist Footer */}
      <footer className="py-8 border-t border-slate-200/50 dark:border-slate-850/80 text-center text-[10px] text-slate-450 dark:text-slate-500 font-bold uppercase tracking-widest bg-white/20 dark:bg-slate-950/20 relative z-10">
        <div className="max-w-7xl xl:max-w-[1440px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 CareerAgent AI. Powered by IndusMind.</p>
          <div className="flex items-center gap-6">
            <Link to="/about" className="hover:text-primary-500 transition-colors">About</Link>
            <Link to="/contact" className="hover:text-primary-500 transition-colors">Contact</Link>
            <Link to="/help" className="hover:text-primary-500 transition-colors">Help Center</Link>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default Layout;
