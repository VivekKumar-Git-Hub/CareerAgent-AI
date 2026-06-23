import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Briefcase, 
  Clock, 
  Sparkles, 
  MapPin, 
  DollarSign, 
  ChevronDown, 
  ChevronUp, 
  AlertCircle, 
  Search,
  ExternalLink,
  RefreshCw,
  SlidersHorizontal,
  FileCheck
} from 'lucide-react';

const AppliedJobs = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedAppId, setExpandedAppId] = useState(null);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const navigate = useNavigate();

  // ==========================================
  // 🔌 Fetch User's Applications
  // ==========================================
  const fetchApplications = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/applications/my-applications');
      if (res.data.success) {
        setApplications(res.data.data || []);
      }
    } catch (err) {
      console.error('Fetch Applications Error:', err.message);
      setError('Failed to load your applications. Please ensure the server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const toggleExpand = (appId) => {
    setExpandedAppId(prev => (prev === appId ? null : appId));
  };

  // Helper to format date cleanly
  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  };

  // ==========================================
  // 🎨 Status Badge Color Resolver
  // ==========================================
  const getStatusStyle = (status) => {
    switch (status) {
      case 'Shortlisted':
        return 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900/50 text-green-700 dark:text-green-400';
      case 'Reviewing':
      case 'Under Review':
        return 'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/50 text-blue-700 dark:text-blue-400';
      case 'Rejected':
        return 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400';
      case 'Hired':
        return 'bg-purple-50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-900/50 text-purple-700 dark:text-purple-400 font-extrabold animate-pulse';
      default: // 'Applied'
        return 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50 text-amber-700 dark:text-amber-400';
    }
  };

  // ==========================================
  // 🎨 Match Score Color Resolver
  // ==========================================
  const getMatchScoreStyle = (score) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400 bg-green-500/10 border-green-200/50 dark:border-green-900/30';
    if (score >= 50) return 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-200/50 dark:border-amber-900/30';
    return 'text-red-650 dark:text-red-400 bg-red-500/10 border-red-200/50 dark:border-red-900/30';
  };

  // ==========================================
  // 🔍 Filter and Search Applications
  // ==========================================
  const filteredApps = applications.filter((app) => {
    const job = app.jobId || {};
    const title = job.title || '';
    const company = job.company || '';
    const desc = job.description || '';

    const matchesSearch = 
      title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      desc.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Banner Panel */}
      <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 dark:from-emerald-600/5 dark:to-teal-600/5 p-6 rounded-2xl border border-slate-100 dark:border-slate-850 flex items-center justify-between transition-colors">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
            Track Applications 📝
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1">
            Review status, AI match metrics, and hiring response details for your active job submissions.
          </p>
        </div>
        <div className="h-10 w-10 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl flex items-center justify-center text-emerald-500 shadow-sm flex-shrink-0">
          <FileCheck className="w-5 h-5" />
        </div>
      </div>

      {/* Main Filter Section */}
      <div className="bg-white dark:bg-darkBg-card p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md flex flex-col md:flex-row gap-3">
        
        {/* Keyword Search */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-9 pr-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Search by job title, company name..."
          />
        </div>

        {/* Status Dropdown Filter */}
        <div className="w-full md:w-48">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="block w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 font-semibold"
          >
            <option value="All">All Statuses</option>
            <option value="Applied">Applied</option>
            <option value="Reviewing">Reviewing</option>
            <option value="Under Review">Under Review</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Rejected">Rejected</option>
            <option value="Hired">Hired</option>
          </select>
        </div>

      </div>

      {/* Applications Content List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <RefreshCw className="w-8 h-8 text-primary-500 animate-spin" />
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
            Retrieving applied tracks...
          </p>
        </div>
      ) : error ? (
        <div className="text-center p-8 bg-white dark:bg-darkBg-card border border-red-200 dark:border-red-950/20 rounded-2xl shadow-md">
          <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-3" />
          <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">Connection Failed</p>
          <p className="text-xs text-red-550 dark:text-red-400 mt-1">{error}</p>
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="text-center py-16 px-6 bg-white dark:bg-darkBg-card border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-md space-y-4 animate-in fade-in">
          <div className="h-14 w-14 rounded-full bg-slate-50 dark:bg-slate-900/30 flex items-center justify-center mx-auto text-slate-450 border border-slate-100 dark:border-slate-800 shadow-inner">
            <Briefcase className="w-6 h-6 text-slate-400" />
          </div>
          <div className="space-y-1.5">
            <p className="font-bold text-slate-800 dark:text-slate-200 text-base">
              No applications found
            </p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed font-medium">
              {applications.length === 0 
                ? 'You haven\'t applied to any job internally yet. Head over to the Dashboard to find matches!'
                : 'No applications match your search query or status criteria.'
              }
            </p>
          </div>
          {applications.length === 0 && (
            <button
              onClick={() => navigate('/jobs')}
              className="inline-flex justify-center items-center gap-2 py-2.5 px-5 border border-transparent text-xs font-bold rounded-xl text-white bg-primary-500 hover:bg-primary-600 transition-colors shadow-md shadow-primary-500/10 active:scale-[0.98] mt-2"
            >
              Explore Matches
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApps.map((app) => {
            const job = app.jobId || {};
            const isExpanded = expandedAppId === app._id;
            
            return (
              <div 
                key={app._id}
                className="bg-white dark:bg-darkBg-card rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden"
              >
                
                {/* Header Information Row */}
                <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <span className="text-[10px] uppercase font-bold text-primary-500 tracking-wider">
                      {job.company || 'Unknown Company'}
                    </span>
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white leading-tight">
                      {job.title || 'Untitled Role'}
                    </h3>
                    
                    {/* Metadata Subtitles */}
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400 font-semibold pt-1">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {job.location || 'Remote'}
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                        {job.salary || 'Not Specified'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        Applied on {formatDate(app.appliedAt)}
                      </span>
                    </div>
                  </div>

                  {/* Actions & Badges */}
                  <div className="flex items-center flex-wrap gap-3 flex-shrink-0">
                    
                    {/* Application Type Badge */}
                    {app.applicationType && (
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[10px] font-extrabold uppercase tracking-wider ${
                        app.applicationType === 'Auto Applied'
                          ? 'bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 border-emerald-250/50 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-400 shadow-sm shadow-emerald-500/5'
                          : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-400'
                      }`}>
                        {app.applicationType === 'Auto Applied' ? '🤖 Auto Applied' : '👤 Manual Apply'}
                      </span>
                    )}

                    {/* Match Score Badge */}
                    <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-bold ${getMatchScoreStyle(app.matchScore)}`}>
                      <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                      {app.matchScore}% Match
                    </span>

                    {/* Status Badge */}
                    <span className={`inline-flex items-center px-3 py-1.5 rounded-xl border text-xs font-bold uppercase tracking-wider ${getStatusStyle(app.status)}`}>
                      {app.status}
                    </span>

                  </div>
                </div>

                {/* Lower Action Row & Accordion trigger */}
                <div className="px-5 py-3.5 bg-slate-50/50 dark:bg-slate-900/25 border-t border-slate-100 dark:border-slate-800/40 flex items-center justify-between gap-4">
                  
                  {/* External Company Site Button */}
                  {job.applyLink ? (
                    <a
                      href={job.applyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500 hover:text-primary-600 dark:text-slate-450 dark:hover:text-primary-400 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      View External Posting
                    </a>
                  ) : (
                    <span className="text-[11px] text-slate-400 font-semibold">
                      No External Link
                    </span>
                  )}

                  {/* Accordion Expand Trigger */}
                  <button
                    onClick={() => toggleExpand(app._id)}
                    className="flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-primary-600 dark:text-slate-450 dark:hover:text-primary-400 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                    <span>AI Feedback</span>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>

                </div>

                {/* AI Explanation Drawer (Expanded Section) */}
                <div
                  className={`grid transition-all duration-300 ease-in-out ${
                    isExpanded ? 'grid-rows-[1fr] border-t border-slate-100 dark:border-slate-800/40 opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden bg-slate-50/70 dark:bg-slate-900/40 p-5 space-y-3">
                    <div className="flex items-start gap-2.5">
                      <div className="p-1.5 rounded-lg bg-yellow-500/10 text-yellow-500 border border-yellow-250/20 flex-shrink-0">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          AI Recruiter Fit Analysis
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-semibold italic">
                          "{app.aiReason || 'Analyzing matching metrics...'}"
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

export default AppliedJobs;
