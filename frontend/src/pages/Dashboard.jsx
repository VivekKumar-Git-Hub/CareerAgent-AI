import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import JobCard from '../components/JobCard';
import { 
  Sparkles, 
  FileText, 
  CheckCircle2, 
  TrendingUp, 
  Cpu, 
  Award, 
  Zap, 
  ArrowRight,
  Send,
  AlertTriangle 
} from 'lucide-react';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [savedJobIds, setSavedJobIds] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRecommendations = async () => {
    setLoading(true);
    setError('');
    
    // 1. Fetch matching recommendations
    try {
      const recRes = await axios.get('/api/resume/recommendations');
      if (recRes.data.success) {
        setRecommendations(recRes.data.data.recommendations || []);
      }
    } catch (err) {
      console.error('Fetch Recommendations Error:', err.message);
      setError('Could not connect to the recommendations server. Please ensure MongoDB is running.');
    }

    // 2. Fetch user's saved job IDs to render correct initial bookmark state on JobCard
    try {
      const savedRes = await axios.get('/api/jobs/saved');
      if (savedRes.data.success && Array.isArray(savedRes.data.data)) {
        const savedIds = savedRes.data.data
          .filter(Boolean)
          .map(job => job._id?.toString() || job.toString())
          .filter(Boolean);
        setSavedJobIds(savedIds);
      }
    } catch (err) {
      console.error('Fetch Saved Jobs Error:', err.message);
    }

    // 3. Fetch user's applied job IDs to render correct initial applied state on JobCard
    try {
      const appliedRes = await axios.get('/api/applications/my-applications');
      if (appliedRes.data.success && Array.isArray(appliedRes.data.data)) {
        const appliedIds = appliedRes.data.data
          .map(app => app.jobId?._id || app.jobId)
          .filter(Boolean)
          .map(id => id.toString());
        setAppliedJobIds(appliedIds);
      }
    } catch (err) {
      console.error('Fetch Applied Jobs Error:', err.message);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const handleSaveToggle = (jobId, isSaved) => {
    setSavedJobIds(prev => 
      isSaved ? [...prev, jobId.toString()] : prev.filter(id => id !== jobId.toString())
    );
  };

  const userSkills = user?.skills || [];
  const hasUploadedResume = userSkills.length > 0;
  
  const avgMatch = recommendations.length > 0 
    ? Math.round(recommendations.reduce((acc, curr) => acc + (curr.matchPercentage || 0), 0) / recommendations.length) 
    : 0;

  // Render top 3 job matches only for a clean dashboard summary
  const topMatches = recommendations.slice(0, 3);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 w-full"
    >
      
      {/* 1. Sleek AI Premium Hero Panel */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-slate-200/10 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-2xl transition-all duration-300 text-left">
        
        {/* Glow Effects inside header */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-purple-500/25 dark:bg-purple-650/15 rounded-full blur-[100px] pointer-events-none animate-pulse"></div>
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-500/20 dark:bg-indigo-650/10 rounded-full blur-[100px] pointer-events-none animate-pulse" style={{ animationDelay: '1s' }}></div>
        
        <div className="relative z-10 space-y-6">
          {/* Pill Tag */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/60 dark:bg-slate-850/10 border border-slate-700/50 dark:border-slate-700/30 text-[10px] font-bold text-slate-350 dark:text-slate-355 shadow-inner">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="flex items-center gap-1 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
              AI Automation active
            </span>
          </div>

          {/* Main Header Text */}
          <div className="space-y-3">
            <h1 className="text-3xl md:text-4xl font-extrabold text-white leading-tight tracking-tight">
              Welcome back, <br />
              <span className="bg-gradient-to-r from-primary-300 via-indigo-300 to-purple-400 bg-clip-text text-transparent drop-shadow-sm font-black">
                {user?.name}
              </span>
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xl font-medium">
              Your autonomous AI Career Agent is enqueued. Below is the parsed metrics summary. Configure Naukri.com auto-apply configurations or modify your target skill sets to match real-time positions.
            </p>
          </div>

          {/* Stats Bar */}
          <div className="pt-6 border-t border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-4 text-left font-mono">
            <div>
              <p className="text-[8px] font-bold uppercase tracking-widest text-slate-500">ATS Match score</p>
              <h3 className="text-xl font-extrabold text-white mt-1">{avgMatch}%</h3>
            </div>
            <div>
              <p className="text-[8px] font-bold uppercase tracking-widest text-slate-500">Extracted Skills</p>
              <h3 className="text-xl font-extrabold text-white mt-1">{userSkills.length} Chips</h3>
            </div>
            <div>
              <p className="text-[8px] font-bold uppercase tracking-widest text-slate-500">Auto-Apply Queue</p>
              <h3 className="text-xl font-extrabold text-white mt-1">{user?.autoApplyJobs?.length || 0} Jobs</h3>
            </div>
            <div>
              <p className="text-[8px] font-bold uppercase tracking-widest text-slate-500">Internal Submits</p>
              <h3 className="text-xl font-extrabold text-white mt-1">{appliedJobIds.length} Roles</h3>
            </div>
          </div>

        </div>
      </div>

      {/* 2. Three Column Workspace Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
        
        {/* Card 1: Resume Status */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
          <div className="space-y-3">
            <div className="h-9 w-9 rounded-2xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">Resume Profiler</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal font-medium">
              Keep your competencies up to date. Parse your latest projects and accomplishments in real-time.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100 dark:border-slate-850 mt-4 flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase">
              {hasUploadedResume ? "Resume Parsed" : "No Resume Uploaded"}
            </span>
            <Link to="/resume" className="text-xs font-extrabold text-primary-500 hover:text-primary-650 flex items-center gap-1">
              <span>Setup</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Card 2: Auto Apply Desk */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
          <div className="space-y-3">
            <div className="h-9 w-9 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">Auto-Apply Desk</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal font-medium">
              Configure Naukri credentials. Set region preferences and watch applications deliver on your behalf.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100 dark:border-slate-850 mt-4 flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase">
              Queue: {user?.autoApplyJobs?.length || 0} active
            </span>
            <Link to="/auto-apply" className="text-xs font-extrabold text-primary-500 hover:text-primary-650 flex items-center gap-1">
              <span>Configure</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Card 3: Saved Opportunities */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
          <div className="space-y-3">
            <div className="h-9 w-9 rounded-2xl bg-emerald-500/10 text-emerald-650 flex items-center justify-center">
              <Send className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">Applied Jobs</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal font-medium">
              Track live job submissions, monitor AI feedback, and follow up on pending recruiter updates.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100 dark:border-slate-850 mt-4 flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase">
              Submitted: {appliedJobIds.length} roles
            </span>
            <Link to="/applications" className="text-xs font-extrabold text-primary-500 hover:text-primary-650 flex items-center gap-1">
              <span>Track</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

      </div>

      {/* 3. Top Recommended Matches Grid */}
      <div className="space-y-4 text-left">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200/50 dark:border-slate-800">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Top Match Recommendations</h2>
          <Link to="/jobs" className="text-xs font-extrabold text-primary-500 hover:text-primary-650 flex items-center gap-1">
            <span>Browse All vacancies</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Alert if no resume */}
        {!hasUploadedResume && (
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 flex items-start gap-3 text-xs text-amber-800 dark:text-amber-400 shadow-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-extrabold">Resume Upload Required for Custom Match Percentage</p>
              <p className="text-slate-605 dark:text-slate-400 leading-normal">
                Please upload your PDF resume in the <Link to="/resume" className="font-extrabold text-primary-600 dark:text-primary-400 hover:underline">Profiler Desk</Link> to optimize AI ratings.
              </p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/50 dark:border-slate-800 shadow-sm animate-pulse space-y-4">
                <div className="flex justify-between items-start">
                  <div className="h-5 w-48 bg-slate-200 dark:bg-slate-800 rounded"></div>
                  <div className="h-10 w-10 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
                </div>
                <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center p-8 bg-white dark:bg-slate-900 border border-red-200 dark:border-red-950/20 rounded-2xl shadow-sm">
            <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-3" />
            <p className="font-bold text-slate-800 dark:text-slate-250 text-sm">Server Connection Error</p>
            <p className="text-xs text-red-655 dark:text-red-400 mt-1 max-w-sm mx-auto">{error}</p>
          </div>
        ) : topMatches.length === 0 ? (
          <div className="text-center py-10 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl shadow-sm">
            <p className="font-bold text-slate-700 dark:text-slate-400 text-xs">No Recommendations Found</p>
          </div>
        ) : (
          <div className="space-y-6">
            {topMatches.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                initialIsSaved={savedJobIds.includes(job._id.toString())}
                initialHasApplied={appliedJobIds.includes(job._id.toString())}
                onSaveToggle={handleSaveToggle}
                onApplySuccess={(jobId) => setAppliedJobIds(prev => [...prev, jobId.toString()])}
              />
            ))}
          </div>
        )}
      </div>

    </motion.div>
  );
};

export default Dashboard;
