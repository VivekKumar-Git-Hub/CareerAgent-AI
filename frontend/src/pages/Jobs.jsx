import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import JobCard from '../components/JobCard';
import { 
  Search, 
  MapPin, 
  Sparkles, 
  SlidersHorizontal, 
  AlertTriangle,
  Briefcase
} from 'lucide-react';
import { motion } from 'framer-motion';

const Jobs = () => {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [savedJobIds, setSavedJobIds] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('all');

  const fetchJobs = async () => {
    setLoading(true);
    setError('');
    
    // 1. Fetch matching recommendations
    try {
      const recRes = await axios.get('/api/resume/recommendations');
      if (recRes.data.success) {
        setRecommendations(recRes.data.data.recommendations || []);
      }
    } catch (err) {
      console.error('Fetch Jobs Error:', err.message);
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
    fetchJobs();
  }, []);

  const handleSaveToggle = (jobId, isSaved) => {
    setSavedJobIds(prev => 
      isSaved ? [...prev, jobId.toString()] : prev.filter(id => id !== jobId.toString())
    );
  };

  const userSkills = user?.skills || [];
  const hasUploadedResume = userSkills.length > 0;

  // Real-Time Filter Logic
  const filteredRecommendations = recommendations.filter((rec) => {
    const matchesSearch = 
      rec.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.requiredSkills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesLocation = 
      rec.location.toLowerCase().includes(locationFilter.toLowerCase());

    const matchesRegion = 
      regionFilter === 'all' ? true :
      regionFilter === 'india' ? (rec.country && rec.country.toLowerCase() === 'india') :
      regionFilter === 'international' ? (rec.country && rec.country.toLowerCase() !== 'india') :
      regionFilter === 'remote' ? (rec.location.toLowerCase().includes('remote') || (rec.country && rec.country.toLowerCase() === 'remote')) : true;

    return matchesSearch && matchesLocation && matchesRegion;
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 w-full"
    >
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Active Job Opportunities</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Browse live positions curated dynamically based on matching profiles and priority locations.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase font-bold text-slate-400">Total vacancies:</span>
          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-350 font-extrabold text-[10px]">
            {filteredRecommendations.length} Listed
          </span>
        </div>
      </div>

      {/* Alert if no resume uploaded */}
      {!hasUploadedResume && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-250 dark:border-amber-900/30 flex items-start gap-3 text-xs text-amber-805 dark:text-amber-400 shadow-sm text-left">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-500 flex-shrink-0 mt-0.5 animate-bounce" />
          <div className="space-y-1">
            <p className="font-extrabold">Resume Upload Required for Custom Match Percentage</p>
            <p className="text-slate-600 dark:text-slate-405 leading-normal">
              Please upload a resume in the <a href="/resume" className="text-primary-600 dark:text-primary-400 font-bold hover:underline">Resume Profiler</a> to unlock custom ATS fit percentages and key skills mapping.
            </p>
          </div>
        </div>
      )}

      {/* Glassmorphic Search & Filters */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-4 text-left">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-850">
          <h3 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
            Refine Postings
          </h3>
          <SlidersHorizontal className="w-4 h-4 text-slate-400" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Keyword Input */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-4 py-3 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/40 text-slate-850 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
              placeholder="Search job title, company, or required skillsets..."
            />
          </div>

          {/* Location Input */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <MapPin className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="block w-full pl-10 pr-4 py-3 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/40 text-slate-850 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
              placeholder="Filter by specific location (e.g. Remote, Mumbai)..."
            />
          </div>
        </div>

        {/* Region Pills Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-3.5 border-t border-slate-100 dark:border-slate-850">
          <span className="text-[9px] uppercase font-bold text-slate-400 dark:text-slate-500 self-center mr-2">
            Region priority:
          </span>
          {[
            { id: 'all', label: '🌐 All Vacancies' },
            { id: 'india', label: '🇮🇳 India Priority' },
            { id: 'remote', label: '🏠 Remote Workspace' },
            { id: 'international', label: '✈️ International' }
          ].map((pill) => (
            <button
              key={pill.id}
              onClick={() => setRegionFilter(pill.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 border ${
                regionFilter === pill.id
                  ? 'bg-primary-500 border-primary-500 text-white shadow-md shadow-primary-500/10'
                  : 'bg-slate-50 dark:bg-slate-950/30 border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Recommended Jobs List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/50 dark:border-slate-800 shadow-sm animate-pulse space-y-4">
              <div className="flex justify-between items-start">
                <div className="space-y-2 flex-1">
                  <div className="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded"></div>
                  <div className="h-5 w-48 bg-slate-200 dark:bg-slate-800 rounded"></div>
                  <div className="h-3 w-32 bg-slate-200 dark:bg-slate-800 rounded"></div>
                </div>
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
      ) : filteredRecommendations.length === 0 ? (
        <div className="text-center p-12 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl shadow-sm space-y-4">
          <div className="h-12 w-12 rounded-full bg-slate-50 dark:bg-slate-950 flex items-center justify-center mx-auto text-slate-400">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <p className="font-bold text-slate-850 dark:text-slate-200 text-sm">
              No matching jobs found
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 max-w-sm mx-auto leading-relaxed">
              Try adjusting your search queries or clearing location filters.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-6 text-left">
          {filteredRecommendations.map((job) => (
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
    </motion.div>
  );
};

export default Jobs;
