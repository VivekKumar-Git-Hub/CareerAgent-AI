import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  Settings, 
  Cpu, 
  User, 
  MapPin, 
  CheckCircle2, 
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Play,
  Terminal,
  LogOut,
  Send
} from 'lucide-react';
import { motion } from 'framer-motion';

const AutoApplySettings = () => {
  const { user, updateAutoApply } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  
  // Simulated Naukri configuration form
  const [naukriEmail, setNaukriEmail] = useState(user?.email || '');
  const [targetRole, setTargetRole] = useState('Full Stack Engineer');
  const [prefLocation, setPrefLocation] = useState('Remote, India');
  const [saveStatus, setSaveStatus] = useState('');

  // Simulated live scheduler dispatcher logs
  const [logs, setLogs] = useState([
    { time: '10:14:22', text: '🤖 [System] Auto-Apply background daemon initialized.', type: 'info' },
    { time: '10:15:01', text: '🔍 [Parser] Scanning user skills: React, Node, Express, MongoDB', type: 'info' },
    { time: '11:00:00', text: '⏰ [Scheduler] Running 6-hour interval evaluation check...', type: 'sys' },
    { time: '11:00:05', text: '⚡ [Match] Evaluated 18 recommended vacancies against profile.', type: 'info' },
  ]);

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/resume/recommendations');
      if (res.data.success) {
        setRecommendations(res.data.data.recommendations || []);
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  // Filter recommendations to show only the ones with Auto-Apply enabled
  const autoAppliedJobs = recommendations.filter(job => 
    user?.autoApplyJobs?.includes(job._id.toString())
  );

  const handleToggleAutoApply = async (jobId) => {
    setTogglingId(jobId);
    try {
      const res = await axios.post(`/api/jobs/${jobId}/auto-apply`);
      if (res.data.success) {
        updateAutoApply(res.data.autoApplyJobs);
        
        // Append a new real-time log
        const isOpted = res.data.autoApplyJobs.includes(jobId.toString());
        const jobTitle = recommendations.find(j => j._id === jobId)?.title || 'Job';
        const newLog = {
          time: new Date().toTimeString().split(' ')[0],
          text: isOpted 
            ? `✅ [Opt-In] Enabled automated dispatch for ${jobTitle}`
            : `❌ [Opt-Out] Disabled automated dispatch for ${jobTitle}`,
          type: isOpted ? 'success' : 'warn'
        };
        setLogs(prev => [newLog, ...prev]);
      }
    } catch (err) {
      console.error('Failed to toggle auto-apply:', err.message);
    } finally {
      setTogglingId(null);
    }
  };

  const handleSaveConfig = (e) => {
    e.preventDefault();
    setSaveStatus('Saving sync coordinates...');
    setTimeout(() => {
      setSaveStatus('✅ Sync Profile Connected to Naukri.com!');
      const newLog = {
        time: new Date().toTimeString().split(' ')[0],
        text: `🔄 [Sync] Profile coordinates updated. Targeted role: ${targetRole}`,
        type: 'success'
      };
      setLogs(prev => [newLog, ...prev]);
      setTimeout(() => setSaveStatus(''), 3000);
    }, 1200);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 w-full"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Auto-Apply Automation Panel</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Delegate the job application chore. Secure interview loops on Naukri.com, completely autonomous.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase font-bold text-slate-400">Automation:</span>
          <span className="px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 font-extrabold text-[10px] border border-indigo-500/20 flex items-center gap-1.5 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-ping" />
            STANDBY CRON
          </span>
        </div>
      </div>

      {/* Grid: Credentials Setup & Scheduler Logs */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Credentials Form */}
        <div className="md:col-span-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4 text-left">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-indigo-500" />
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">Sync Credentials</h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
            Configure target preferences to match external recruiter tracking systems.
          </p>

          <form onSubmit={handleSaveConfig} className="space-y-4 pt-2">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Naukri Profile Email
              </label>
              <input
                type="email"
                required
                value={naukriEmail}
                onChange={(e) => setNaukriEmail(e.target.value)}
                className="block w-full px-3 py-2.5 text-xs border border-slate-250 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-950 text-slate-850 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                placeholder="e.g. yourname@gmail.com"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Target Domain
                </label>
                <input
                  type="text"
                  required
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="block w-full px-3 py-2.5 text-xs border border-slate-250 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-950 text-slate-850 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                  placeholder="e.g. React Engineer"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Region Preference
                </label>
                <input
                  type="text"
                  required
                  value={prefLocation}
                  onChange={(e) => setPrefLocation(e.target.value)}
                  className="block w-full px-3 py-2.5 text-xs border border-slate-250 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-950 text-slate-850 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                  placeholder="e.g. Vadodara, Remote"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 bg-gradient-to-r from-primary-500 to-indigo-650 text-white font-bold text-xs rounded-xl shadow-md hover:brightness-110 active:scale-[0.98] transition-all"
            >
              Update Sync Coordinates
            </button>

            {saveStatus && (
              <p className="text-[10px] font-bold text-center text-emerald-600 dark:text-emerald-400 animate-pulse mt-2">
                {saveStatus}
              </p>
            )}
          </form>
        </div>

        {/* Live Terminal / Dispatch Logs */}
        <div className="md:col-span-6 bg-slate-950 rounded-3xl p-6 border border-slate-800 shadow-xl flex flex-col justify-between min-h-[310px] text-left">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-850">
              <div className="flex items-center gap-2">
                <Terminal className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-extrabold text-indigo-200 uppercase tracking-wider">Dispatch Terminal</h3>
              </div>
              <span className="h-2 w-2 rounded-full bg-emerald-500 pulse-green" />
            </div>

            {/* Console Log Lines */}
            <div className="space-y-2 h-[180px] overflow-y-auto font-mono text-[10px] pr-1 scrollbar-thin scrollbar-thumb-slate-800">
              {logs.map((log, i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-slate-600 select-none">{log.time}</span>
                  <span className={
                    log.type === 'success' ? 'text-emerald-400 font-bold' :
                    log.type === 'warn' ? 'text-amber-400 font-bold' :
                    log.type === 'sys' ? 'text-purple-400' : 'text-slate-300'
                  }>
                    {log.text}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-850 flex items-center justify-between text-[8px] text-slate-500 uppercase tracking-wider font-mono">
            <span>Server: local-daemon-01</span>
            <span>Logs auto-flushed</span>
          </div>

        </div>

      </div>

      {/* Active Submissions Track Board */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl p-6 text-left space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-850">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-primary-500" />
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
              Enqueued Opportunities ({autoAppliedJobs.length})
            </h3>
          </div>
          <span className="text-[10px] text-slate-400 font-semibold">Toggled on candidate match grid</span>
        </div>

        {loading ? (
          <div className="py-4 text-center text-xs text-slate-400">Loading enqueued pipeline...</div>
        ) : autoAppliedJobs.length === 0 ? (
          <div className="text-center py-8 space-y-2">
            <AlertCircle className="w-8 h-8 text-slate-350 mx-auto" />
            <p className="font-bold text-slate-700 dark:text-slate-400 text-xs">No Jobs Currently Enqueued</p>
            <p className="text-[10px] text-slate-500 max-w-[280px] mx-auto leading-normal">
              Toggle the "Auto-Apply" slider on any job inside the <a href="/jobs" className="text-primary-600 dark:text-primary-400 font-bold hover:underline">Match Board</a> to load active dispatch targets here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {autoAppliedJobs.map((job) => (
              <div 
                key={job._id}
                className="p-4 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-150 dark:border-slate-850 rounded-2xl flex items-center justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div>
                  <h4 className="font-extrabold text-xs text-slate-900 dark:text-white leading-tight">{job.title}</h4>
                  <p className="text-[10px] text-slate-450 mt-1">{job.company} • {job.location}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40 text-[9px] font-extrabold text-emerald-600 dark:text-emerald-400">
                    {job.matchPercentage}% Match
                  </span>
                  <button
                    disabled={togglingId === job._id}
                    onClick={() => handleToggleAutoApply(job._id)}
                    className="p-1 rounded bg-red-50 dark:bg-red-950/20 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors text-[9px] font-bold"
                    title="Remove from dispatch queue"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </motion.div>
  );
};

export default AutoApplySettings;
