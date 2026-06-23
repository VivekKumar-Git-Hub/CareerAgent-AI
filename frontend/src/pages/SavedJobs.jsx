import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import JobCard from '../components/JobCard';
import { useAuth } from '../context/AuthContext';
import { Bookmark, LayoutDashboard, AlertCircle, RefreshCw, BookmarkX } from 'lucide-react';

const SavedJobs = () => {
  const { user } = useAuth();
  const [savedJobs, setSavedJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // ==========================================
  // 🔌 Fetch Saved/Bookmarked Jobs
  // ==========================================
  const fetchSavedJobs = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/jobs/saved');
      if (res.data.success) {
        const validJobs = (res.data.data || []).filter(Boolean);
        setSavedJobs(validJobs);
      }
      
      const appliedRes = await axios.get('/api/applications/my-applications');
      if (appliedRes.data.success) {
        const appliedIds = appliedRes.data.data
          .map(app => app.jobId?._id || app.jobId)
          .filter(Boolean)
          .map(id => id.toString());
        setAppliedJobIds(appliedIds);
      }
    } catch (err) {
      console.error('Fetch Saved Jobs Error:', err.message);
      setError('Failed to load bookmarked jobs. Please ensure database and server are active.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  // When unbookmarked, reactively fade out the item from list
  const handleSaveToggle = (jobId, isSaved) => {
    if (!isSaved) {
      // If it is unsaved, filter it out from the display list instantly
      setSavedJobs(prev => prev.filter(job => job && job._id && job._id.toString() !== jobId.toString()));
    }
  };

  const uSkills = user?.skills || [];

  return (
    <div className="space-y-6">
      
      {/* Header Panel */}
      <div className="bg-gradient-to-r from-primary-500/10 to-indigo-500/10 dark:from-primary-600/5 dark:to-indigo-600/5 p-6 rounded-2xl border border-slate-100 dark:border-slate-850 flex items-center justify-between transition-colors">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
            Saved Opportunities
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1">
            Keep track of job matches you bookmarked for application.
          </p>
        </div>
        <div className="h-10 w-10 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl flex items-center justify-center text-primary-500 shadow-sm flex-shrink-0">
          <Bookmark className="w-5 h-5 fill-current" />
        </div>
      </div>

      {/* Grid Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <RefreshCw className="w-8 h-8 text-primary-500 animate-spin" />
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
            Loading bookmarked vacancies...
          </p>
        </div>
      ) : error ? (
        <div className="text-center p-8 bg-white dark:bg-darkBg-card border border-red-200 dark:border-red-950/20 rounded-2xl shadow-md">
          <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-3" />
          <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">Connection Failed</p>
          <p className="text-xs text-red-550 dark:text-red-400 mt-1">{error}</p>
        </div>
      ) : savedJobs.length === 0 ? (
        <div className="text-center py-16 px-6 bg-white dark:bg-darkBg-card border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-md space-y-4">
          <div className="h-14 w-14 rounded-full bg-slate-50 dark:bg-slate-900/30 flex items-center justify-center mx-auto text-slate-450 border border-slate-100 dark:border-slate-800 shadow-inner">
            <BookmarkX className="w-6 h-6 text-slate-400" />
          </div>
          <div className="space-y-1.5">
            <p className="font-bold text-slate-800 dark:text-slate-200 text-base">
              No saved jobs found
            </p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
              Explore highly matched recommended roles in your dashboard and click the bookmark button to save them.
            </p>
          </div>
          <button
            onClick={() => window.location.hash = '#dashboard'}
            className="inline-flex justify-center items-center gap-2 py-2.5 px-5 border border-transparent text-xs font-semibold rounded-xl text-white bg-primary-500 hover:bg-primary-600 transition-colors shadow-md shadow-primary-500/10 active:scale-[0.98] mt-2"
          >
            <LayoutDashboard className="w-4 h-4" /> Go to Dashboard
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {savedJobs.map((job) => {
            const jobSkills = job.requiredSkills || [];
            const matchedSkills = jobSkills.filter((skill) =>
              uSkills.some((uSkill) => uSkill.toLowerCase() === skill.toLowerCase())
            );
            const missingSkills = jobSkills.filter(
              (skill) => !uSkills.some((uSkill) => uSkill.toLowerCase() === skill.toLowerCase())
            );
            let matchPercentage = 0;
            if (jobSkills.length > 0) {
              matchPercentage = Math.round((matchedSkills.length / jobSkills.length) * 100);
            }

            const enrichedJob = {
              ...job,
              matchedSkills,
              missingSkills,
              matchPercentage
            };

            return (
              <JobCard
                key={job._id}
                job={enrichedJob}
                initialIsSaved={true}
                initialHasApplied={appliedJobIds.includes(job._id.toString())}
                onSaveToggle={handleSaveToggle}
                onApplySuccess={(jobId) => setAppliedJobIds(prev => [...prev, jobId.toString()])}
              />
            );
          })}
        </div>
      )}

    </div>
  );
};

export default SavedJobs;
