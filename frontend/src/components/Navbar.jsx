import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, LayoutDashboard, Bookmark, User, LogOut, Sun, Moon, Briefcase, Info, Mail, HelpCircle, ShieldCheck } from 'lucide-react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout, theme, toggleTheme } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    ...(user && user.role === 'admin' ? [{ name: 'Admin Panel', path: '/admin', icon: ShieldCheck }] : []),
    { name: 'Saved Jobs', path: '/saved', icon: Bookmark },
    { name: 'Applied Jobs', path: '/applied-jobs', icon: Briefcase },
    { name: 'Profile', path: '/profile', icon: User },
    { name: 'About Us', path: '/about', icon: Info },
    { name: 'Contact Us', path: '/contact', icon: Mail },
    { name: 'Help Center', path: '/help', icon: HelpCircle },
  ];

  return (
    <header className="md:hidden bg-white dark:bg-darkBg-card border-b border-slate-150 dark:border-slate-800/80 sticky top-0 z-40 transition-colors duration-300">
      <div className="px-4 py-3.5 flex items-center justify-between">
        
        {/* Mobile Logo Brand */}
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-primary-500 to-indigo-600 flex items-center justify-center text-white font-extrabold text-sm shadow-md">
            JM
          </div>
          <div>
            <h1 className="font-bold text-sm text-slate-900 dark:text-white leading-tight">
              AI Job Matcher
            </h1>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-950/40 text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800/80"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-yellow-500" /> : <Moon className="w-4 h-4 text-indigo-500" />}
          </button>

          {/* Hamburger Menu Toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-950/40 text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800/80 focus:outline-none"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          
        </div>

      </div>

      {/* Slide-out Mobile Navigation Drawer */}
      {isOpen && (
        <div className="absolute top-[52px] left-0 w-full bg-white dark:bg-darkBg-card border-b border-slate-200 dark:border-slate-800 shadow-2xl transition-all duration-300 animate-in fade-in slide-in-from-top-2">
          <nav className="p-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-primary-500 text-white shadow-md'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/30'
                    }`
                  }
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}

            {/* Logout Mobile Action */}
            {user && (
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/50 space-y-3">
                <div className="flex items-center gap-3 px-2">
                  <div className="h-8 w-8 rounded-full bg-primary-100 dark:bg-slate-800 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold text-xs uppercase">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-xs text-slate-800 dark:text-white leading-tight">
                      {user.name}
                    </p>
                    <p className="text-[10px] text-slate-400 leading-none mt-0.5">
                      {user.email}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 border border-red-100 dark:border-red-900/30 transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
