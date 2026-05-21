import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { User, Mail, ShieldAlert, Calendar, Trash2, CheckCircle2, Sparkles } from 'lucide-react';

const Profile = () => {
  const { user, updateSkills } = useAuth();
  const [resetting, setResetting] = useState(false);
  const [msg, setMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // ==========================================
  // 🧹 Reset Resume and Skills Action
  // ==========================================
  const handleReset = async () => {
    if (!window.confirm('Are you sure you want to clear your uploaded resume and skill data? This will reset all matching recommendations.')) {
      return;
    }

    setResetting(true);
    setMsg('');
    setErrorMsg('');

    try {
      const res = await axios.post('/api/resume/reset');
      if (res.data.success) {
        setMsg(res.data.message || 'Skills reset successfully!');
        
        // Reset skills in local React Auth Context instantly
        updateSkills([]);
      }
    } catch (err) {
      console.error('Reset Profile Error:', err.message);
      setErrorMsg('Failed to reset resume data. Please try again.');
    } finally {
      setResetting(false);
    }
  };

  const userSkills = user?.skills || [];
  const hasUploadedResume = userSkills.length > 0;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-primary-500/10 to-indigo-500/10 dark:from-primary-600/5 dark:to-indigo-600/5 p-6 rounded-2xl border border-slate-100 dark:border-slate-850 flex items-center justify-between transition-colors">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
            My Profile
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1">
            Manage your personal credentials and parsed resume data.
          </p>
        </div>
        <div className="h-10 w-10 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl flex items-center justify-center text-primary-500 shadow-sm flex-shrink-0">
          <User className="w-5 h-5" />
        </div>
      </div>

      {/* Profile Card */}
      <div className="bg-white dark:bg-darkBg-card rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md p-6 md:p-8 space-y-6 transition-all duration-300">
        
        {/* Alerts */}
        {msg && (
          <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/50 flex items-center gap-2 text-xs text-green-600 dark:text-green-400">
            <CheckCircle2 className="w-4.5 h-4.5 text-green-500" />
            <span>{msg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
            <ShieldAlert className="w-4.5 h-4.5 text-red-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* User Identity Details */}
        <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-slate-100 dark:border-slate-800/50">
          <div className="h-16 w-16 rounded-full bg-gradient-to-tr from-primary-500 to-indigo-650 flex items-center justify-center text-white font-extrabold text-2xl shadow-md uppercase">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="text-center sm:text-left space-y-1">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-none">
              {user?.name}
            </h3>
            <p className="text-xs text-slate-400 font-semibold flex items-center justify-center sm:justify-start gap-1">
              <Mail className="w-3.5 h-3.5 text-slate-350" />
              {user?.email}
            </p>
          </div>
        </div>

        {/* Details Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
          
          <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/10 border border-slate-100 dark:border-slate-850 flex items-center gap-2.5">
            <Calendar className="w-4.5 h-4.5 text-slate-400" />
            <div>
              <p className="text-[10px] text-slate-400 uppercase leading-none">Registered Status</p>
              <p className="mt-1 font-bold text-slate-800 dark:text-white">Active Member</p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/10 border border-slate-100 dark:border-slate-850 flex items-center gap-2.5">
            <ShieldAlert className="w-4.5 h-4.5 text-slate-400" />
            <div>
              <p className="text-[10px] text-slate-400 uppercase leading-none">Account Role</p>
              <p className="mt-1 font-bold text-slate-800 dark:text-white">
                {user?.email === 'demo@example.com' ? 'Demo Candidate ⚡' : 'Standard Candidate'}
              </p>
            </div>
          </div>

        </div>

        {/* Skills Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
            <h4>My Extracted Skills ({userSkills.length})</h4>
            <Sparkles className="w-4.5 h-4.5 text-yellow-500" />
          </div>

          {hasUploadedResume ? (
            <div className="flex flex-wrap gap-2 p-4 bg-slate-50 dark:bg-slate-900/10 border border-slate-100 dark:border-slate-850 rounded-2xl">
              {userSkills.map((skill) => (
                <span
                  key={skill}
                  className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-green-50 border border-green-200 dark:bg-green-950/20 dark:border-green-900/50 text-green-700 dark:text-green-400"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 px-4 bg-slate-50 dark:bg-slate-900/20 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              <p className="text-xs font-bold text-slate-400">
                No resume uploaded yet
              </p>
              <p className="text-[10px] text-slate-400 mt-1 max-w-xs mx-auto leading-relaxed">
                Go to the Dashboard and drag-and-drop your resume PDF to extract and view your matched skills.
              </p>
            </div>
          )}
        </div>

        {/* Resume Reset Button Trigger */}
        {hasUploadedResume && (
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800/50 flex justify-end">
            <button
              onClick={handleReset}
              disabled={resetting}
              className="flex justify-center items-center gap-2 py-2.5 px-4 text-xs font-semibold rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 border border-red-100 dark:border-red-900/20 transition-all active:scale-[0.98]"
            >
              {resetting ? (
                <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" /> Reset Resume Data
                </>
              )}
            </button>
          </div>
        )}

      </div>

    </div>
  );
};

export default Profile;
