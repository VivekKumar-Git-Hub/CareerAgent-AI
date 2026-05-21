import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ResumeUpload from '../components/ResumeUpload';
import JobCard from '../components/JobCard';
import { Search, MapPin, Sparkles, SlidersHorizontal, AlertTriangle, FileText, CheckCircle2 } from 'lucide-react';

const Dashboard = () => {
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

  // ==========================================
  // 🔌 Fetch Recommendations & User Details
  // ==========================================
  const fetchRecommendations = async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Fetch matching recommendations
      const recRes = await axios.get('/api/resume/recommendations');
      if (recRes.data.success) {
        setRecommendations(recRes.data.data.recommendations || []);
      }

      // 2. Fetch user's saved job IDs to render correct initial bookmark state on JobCard
      const savedRes = await axios.get('/api/jobs/saved');
      if (savedRes.data.success) {
        const savedIds = savedRes.data.data.map(job => job._id.toString());
        setSavedJobIds(savedIds);
      }

      // 3. Fetch user's applied job IDs to render correct initial applied state on JobCard
      const appliedRes = await axios.get('/api/applications/my-applications');
      if (appliedRes.data.success) {
        const appliedIds = appliedRes.data.data
          .map(app => app.jobId?._id || app.jobId)
          .filter(Boolean)
          .map(id => id.toString());
        setAppliedJobIds(appliedIds);
      }
    } catch (err) {
      console.error('Fetch Recommendations Error:', err.message);
      setError('Could not connect to the recommendations server. Please ensure MongoDB is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  // Called automatically when ResumeUpload completes a successful parse
  const handleUploadSuccess = () => {
    fetchRecommendations(); // Refresh job recommendations immediately
  };

  // Called when bookmark save state toggles in a JobCard
  const handleSaveToggle = (jobId, isSaved) => {
    setSavedJobIds(prev => 
      isSaved ? [...prev, jobId.toString()] : prev.filter(id => id !== jobId.toString())
    );
  };

  const userSkills = user?.skills || [];
  const hasUploadedResume = userSkills.length > 0;

  // ==========================================
  // 🔍 Real-Time Frontend Filter Logic
  // ==========================================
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
    <div className="space-y-6">
      
      {/* Dashboard Top Header Banner */}
      <div className="bg-gradient-to-r from-primary-500/10 to-indigo-500/10 dark:from-primary-600/5 dark:to-indigo-600/5 p-6 md:p-8 rounded-2xl border border-slate-100 dark:border-slate-850 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all duration-300">
        <div className="space-y-1.5">
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white leading-none tracking-tight">
            Welcome back, {user?.name}! 👋
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold leading-snug">
            {hasUploadedResume 
              ? `You have matched with ${recommendations.length} curated jobs based on your skills.`
              : 'Upload your PDF resume to unlock custom AI skill matching scores!'
            }
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white dark:bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm font-bold text-xs">
          <Sparkles className="w-4 h-4 text-yellow-500 animate-spin" />
          <span className="text-slate-700 dark:text-slate-350">
            System: <span className="text-primary-500">Active</span>
          </span>
        </div>
      </div>

      {/* Main Two-Column Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Resume Upload & Skills List (4 span) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Card: Upload File */}
          <div className="bg-white dark:bg-darkBg-card p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-4">
              Resume Analysis
            </h3>
            <ResumeUpload onUploadSuccess={handleUploadSuccess} />
          </div>

          {/* Card: Extracted Skills */}
          <div className="bg-white dark:bg-darkBg-card p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                My Skills ({userSkills.length})
              </h3>
              <FileText className="w-4 h-4 text-slate-400" />
            </div>

            {hasUploadedResume ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {userSkills.map((skill) => (
                  <span
                    key={skill}
                    className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-green-50/70 border border-green-200 dark:bg-green-950/20 dark:border-green-900/50 text-green-700 dark:text-green-400"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 px-4 bg-slate-50 dark:bg-slate-900/20 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <AlertTriangle className="w-6 h-6 text-amber-500 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  No skills identified yet
                </p>
                <p className="text-[10px] text-slate-400 mt-1">
                  Upload a PDF resume in the dropzone above to extract skills.
                </p>
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: Jobs & Filters (8 span) */}
        <div className="lg:col-span-8 space-y-6">

          {/* Alert: If resume is NOT uploaded */}
          {!hasUploadedResume && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 flex items-start gap-3 text-xs text-amber-800 dark:text-amber-400">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-500 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-extrabold">Resume Upload Required for Custom Match Percentage</p>
                <p className="text-slate-600 dark:text-slate-400 leading-normal">
                  The jobs listed below represent all vacancies in the database. Please drag/upload your PDF resume in the left panel to scan for matching skills and compute custom match scores.
                </p>
              </div>
            </div>
          )}

          {/* Search, Filter, and Query Section */}
          <div className="bg-white dark:bg-darkBg-card p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md space-y-4">
            
            {/* Real-time Filter inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              
              {/* Keyword Search */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Search className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Search job title, company, or skills..."
                />
              </div>

              {/* Location Filter */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <MapPin className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Filter by location (e.g. Remote, NY)..."
                />
              </div>

            </div>

            {/* Quick Region Filters */}
            <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100 dark:border-slate-800/60">
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 self-center mr-2">
                Quick Filters:
              </span>
              {[
                { id: 'all', label: '🌐 All Opportunities' },
                { id: 'india', label: '🇮🇳 India Jobs' },
                { id: 'international', label: '✈️ International Jobs' },
                { id: 'remote', label: '🏠 Remote Jobs' }
              ].map((pill) => (
                <button
                  key={pill.id}
                  onClick={() => setRegionFilter(pill.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 border ${
                    regionFilter === pill.id
                      ? 'bg-primary-500 border-primary-500 text-white shadow-md shadow-primary-500/10'
                      : 'bg-slate-50 dark:bg-slate-900/30 border-slate-150 dark:border-slate-800 text-slate-650 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-900/60'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

          </div>

          {/* Jobs Listing Container */}
          {loading ? (
            <div className="space-y-4">
              {/* Skeleton loading cards for wow-factor professional feel */}
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-white dark:bg-darkBg-card rounded-2xl p-6 border border-slate-100 dark:border-slate-800/80 shadow-md animate-pulse space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="space-y-2 flex-1">
                      <div className="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded"></div>
                      <div className="h-5 w-48 bg-slate-200 dark:bg-slate-800 rounded"></div>
                      <div className="h-3 w-32 bg-slate-200 dark:bg-slate-800 rounded"></div>
                    </div>
                    <div className="h-10 w-10 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
                  </div>
                  <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded"></div>
                  <div className="flex gap-2">
                    <div className="h-6 w-16 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                    <div className="h-6 w-16 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                    <div className="h-6 w-16 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center p-8 bg-white dark:bg-darkBg-card border border-red-200 dark:border-red-950/20 rounded-2xl shadow-md">
              <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-3" />
              <p className="font-bold text-slate-800 dark:text-slate-250 text-sm">Server Connection Error</p>
              <p className="text-xs text-red-655 dark:text-red-400 mt-1 max-w-sm mx-auto">{error}</p>
            </div>
          ) : filteredRecommendations.length === 0 ? (
            <div className="text-center p-12 bg-white dark:bg-darkBg-card border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-md space-y-4">
              <div className="h-12 w-12 rounded-full bg-slate-50 dark:bg-slate-900/30 flex items-center justify-center mx-auto text-slate-400">
                <SlidersHorizontal className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-slate-850 dark:text-slate-200 text-sm">
                  No matching jobs found
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 max-w-sm mx-auto">
                  Try adjusting your search queries, clearing location filters, or uploading a resume with more diverse skills.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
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

        </div>

      </div>

    </div>
  );
};

export default Dashboard;
