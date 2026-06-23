import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Bookmark, User, LogOut, Sun, Moon, Briefcase, Info, Mail, HelpCircle, ShieldCheck } from 'lucide-react';

const Sidebar = () => {
  const { user, logout, theme, toggleTheme } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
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
    <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-darkBg-card border-r border-slate-150 dark:border-slate-800/80 min-h-screen text-slate-800 dark:text-slate-100 transition-colors duration-300">
      
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-100 dark:border-slate-800/50 flex items-center gap-3">
        <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-primary-500 to-indigo-600 flex items-center justify-center text-white font-extrabold text-lg shadow-md shadow-primary-500/20">
          JM
        </div>
        <div>
          <h1 className="font-bold text-base leading-none tracking-tight text-slate-900 dark:text-white">
            AI Job Matcher
          </h1>
          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
            College Project
          </span>
        </div>
      </div>

      {/* Nav Link Items */}
      <nav className="flex-1 px-4 py-6 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 group ${
                  isActive
                    ? 'bg-primary-500 text-white shadow-md shadow-primary-500/10'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/40 hover:text-primary-600 dark:hover:text-primary-400'
                }`
              }
            >
              <Icon className="w-5 h-5 transition-transform group-hover:scale-105" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Settings & Account */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800/50 space-y-4">
        
        {/* Theme Switcher Row */}
        <button
          onClick={toggleTheme}
          className="flex items-center justify-between w-full px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-900/70 transition-all"
        >
          <span className="flex items-center gap-2">
            {theme === 'dark' ? <Moon className="w-4 h-4 text-primary-500" /> : <Sun className="w-4 h-4 text-yellow-500" />}
            {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
          </span>
          <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-bold">
            Active
          </span>
        </button>

        {/* User Card & Logout */}
        {user && (
          <div className="flex flex-col gap-2.5 p-3 rounded-2xl bg-slate-50/50 dark:bg-slate-900/20 border border-slate-100 dark:border-slate-850">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-primary-100 to-indigo-100 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold text-sm border border-primary-200 dark:border-slate-700 uppercase">
                {user.name.charAt(0)}
              </div>
              <div className="overflow-hidden">
                <p className="font-bold text-xs truncate text-slate-900 dark:text-white leading-tight">
                  {user.name}
                </p>
                <p className="text-[10px] text-slate-400 truncate mt-0.5 leading-none">
                  {user.email}
                </p>
              </div>
            </div>

            {/* Logout Trigger */}
            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 w-full py-2 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Log Out
            </button>
          </div>
        )}

      </div>
    </aside>
  );
};

export default Sidebar;
