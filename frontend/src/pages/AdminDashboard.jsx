import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, 
  Briefcase, 
  FileCheck, 
  MessageSquare, 
  BarChart3, 
  Settings, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Sparkles, 
  RefreshCw, 
  Search, 
  MapPin, 
  DollarSign, 
  Calendar,
  ExternalLink,
  Lock,
  Globe,
  Sliders
} from 'lucide-react';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Data States
  const [stats, setStats] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [messages, setMessages] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  // Search/Filters inside tabs
  const [candidateSearch, setCandidateSearch] = useState('');
  const [jobSearch, setJobSearch] = useState('');
  const [appSearch, setAppSearch] = useState('');
  const [msgSearch, setMsgSearch] = useState('');

  // Job Form States (Add / Edit)
  const [showJobModal, setShowJobModal] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [jobForm, setJobForm] = useState({
    title: '',
    company: '',
    location: '',
    requiredSkills: '',
    description: '',
    salary: '',
    applyLink: '',
    country: 'India',
    regionPriority: 1,
    deadline: ''
  });

  // Deletion Confirm states
  const [deleteConfirm, setDeleteConfirm] = useState({ type: '', id: null, title: '' });

  // ==========================================
  // 🔌 API Orchestration
  // ==========================================
  
  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback({ type: '', message: '' }), 5000);
  };

  const fetchDashboardStats = async () => {
    try {
      const res = await axios.get('/api/admin/stats');
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load stats:', err.message);
    }
  };

  const fetchCandidates = async () => {
    try {
      const res = await axios.get('/api/admin/candidates');
      if (res.data.success) {
        setCandidates(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load candidates:', err.message);
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await axios.get('/api/jobs');
      if (res.data.success) {
        setJobs(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load jobs:', err.message);
    }
  };

  const fetchApplications = async () => {
    try {
      const res = await axios.get('/api/admin/applications');
      if (res.data.success) {
        setApplications(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load applications:', err.message);
    }
  };

  const fetchMessages = async () => {
    try {
      const res = await axios.get('/api/admin/messages');
      if (res.data.success) {
        setMessages(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load messages:', err.message);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await axios.get('/api/admin/analytics');
      if (res.data.success) {
        setAnalytics(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load analytics:', err.message);
    }
  };

  const loadData = async (tabName = activeTab) => {
    setLoading(true);
    try {
      if (tabName === 'dashboard') {
        await fetchDashboardStats();
      } else if (tabName === 'candidates') {
        await fetchCandidates();
      } else if (tabName === 'jobs') {
        await fetchJobs();
      } else if (tabName === 'applications') {
        await fetchApplications();
      } else if (tabName === 'messages') {
        await fetchMessages();
      } else if (tabName === 'analytics') {
        await fetchAnalytics();
      }
    } catch (err) {
      showFeedback('error', 'Error syncronizing admin panels');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(activeTab);
  }, [activeTab]);

  // ==========================================
  // 🔨 Action Handlers
  // ==========================================

  // Candidate Deletion
  const handleDeleteCandidate = async (id) => {
    setActionLoading(true);
    try {
      const res = await axios.delete(`/api/admin/candidates/${id}`);
      if (res.data.success) {
        showFeedback('success', res.data.message);
        setCandidates(prev => prev.filter(c => c._id !== id));
        setDeleteConfirm({ type: '', id: null, title: '' });
      }
    } catch (err) {
      showFeedback('error', err.response?.data?.message || 'Failed to remove candidate');
    } finally {
      setActionLoading(false);
    }
  };

  // Job CRUD: Save (Add / Update)
  const handleSaveJob = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const payload = {
        ...jobForm,
        deadline: jobForm.deadline ? new Date(jobForm.deadline) : null
      };

      let res;
      if (editingJobId) {
        res = await axios.put(`/api/admin/jobs/${editingJobId}`, payload);
      } else {
        res = await axios.post('/api/admin/jobs', payload);
      }

      if (res.data.success) {
        showFeedback('success', res.data.message);
        setShowJobModal(false);
        setEditingJobId(null);
        resetJobForm();
        fetchJobs();
      }
    } catch (err) {
      showFeedback('error', err.response?.data?.message || 'Failed to save job posting');
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenEditJob = (jobItem) => {
    setEditingJobId(jobItem._id);
    setJobForm({
      title: jobItem.title || '',
      company: jobItem.company || '',
      location: jobItem.location || '',
      requiredSkills: Array.isArray(jobItem.requiredSkills) ? jobItem.requiredSkills.join(', ') : jobItem.requiredSkills || '',
      description: jobItem.description || '',
      salary: jobItem.salary || '',
      applyLink: jobItem.applyLink || '',
      country: jobItem.country || 'India',
      regionPriority: jobItem.regionPriority || 1,
      deadline: jobItem.deadline ? new Date(jobItem.deadline).toISOString().substring(0, 10) : ''
    });
    setShowJobModal(true);
  };

  // Job Deletion
  const handleDeleteJob = async (id) => {
    setActionLoading(true);
    try {
      const res = await axios.delete(`/api/admin/jobs/${id}`);
      if (res.data.success) {
        showFeedback('success', res.data.message);
        setJobs(prev => prev.filter(j => j._id !== id));
        setDeleteConfirm({ type: '', id: null, title: '' });
      }
    } catch (err) {
      showFeedback('error', 'Failed to remove job posting');
    } finally {
      setActionLoading(false);
    }
  };

  // Toggle Job Status Active/Inactive
  const handleToggleJobActive = async (id, currentStatus) => {
    setActionLoading(true);
    try {
      const res = await axios.put(`/api/admin/jobs/${id}/status`, { isActive: !currentStatus });
      if (res.data.success) {
        showFeedback('success', res.data.message);
        setJobs(prev => prev.map(j => j._id === id ? { ...j, isActive: !currentStatus } : j));
      }
    } catch (err) {
      showFeedback('error', 'Failed to toggle status');
    } finally {
      setActionLoading(false);
    }
  };

  // Update Application Status & Trigger automated Emailing
  const handleUpdateAppStatus = async (appId, newStatus) => {
    setActionLoading(true);
    try {
      const res = await axios.put(`/api/admin/applications/${appId}/status`, { status: newStatus });
      if (res.data.success) {
        showFeedback('success', res.data.message);
        setApplications(prev => prev.map(a => a._id === appId ? { ...a, status: newStatus } : a));
      }
    } catch (err) {
      showFeedback('error', 'Failed to update application status');
    } finally {
      setActionLoading(false);
    }
  };

  // Resolve Message Support Tickets
  const handleResolveMessage = async (msgId, currentResolve) => {
    setActionLoading(true);
    try {
      const res = await axios.put(`/api/admin/messages/${msgId}/resolve`, { isResolved: !currentResolve });
      if (res.data.success) {
        showFeedback('success', res.data.message);
        setMessages(prev => prev.map(m => m._id === msgId ? { ...m, isResolved: !currentResolve } : m));
      }
    } catch (err) {
      showFeedback('error', 'Failed to update support ticket');
    } finally {
      setActionLoading(false);
    }
  };

  // Manual trigger of Auto-Apply Background Scheduler
  const handleTriggerAutoApplyRun = async () => {
    setActionLoading(true);
    try {
      const res = await axios.post('/api/admin/run-auto-apply');
      if (res.data.success) {
        showFeedback('success', `Success! Evaluated candidates and automatically submitted ${res.data.data.processedCount} applications. Console sandbox mails sent successfully!`);
      }
    } catch (err) {
      showFeedback('error', err.response?.data?.message || 'Automation run returned errors');
    } finally {
      setActionLoading(false);
    }
  };

  const resetJobForm = () => {
    setJobForm({
      title: '',
      company: '',
      location: '',
      requiredSkills: '',
      description: '',
      salary: '',
      applyLink: '',
      country: 'India',
      regionPriority: 1,
      deadline: ''
    });
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // ==========================================
  // 🖥️ Nested Panel Views
  // ==========================================

  // 1. Dashboard Tab View
  const renderDashboardTab = () => {
    if (!stats) return null;
    return (
      <div className="space-y-6">
        {/* Core Overview Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-darkBg-card p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md flex items-center justify-between glow-card">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Candidates</span>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white leading-none">{stats.totalUsers}</h3>
            </div>
            <div className="p-3 bg-blue-500/10 text-blue-500 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div className="bg-white dark:bg-darkBg-card p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md flex items-center justify-between glow-card">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Jobs Posted</span>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white leading-none">{stats.totalJobs}</h3>
            </div>
            <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl">
              <Briefcase className="w-6 h-6" />
            </div>
          </div>
          <div className="bg-white dark:bg-darkBg-card p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md flex items-center justify-between glow-card">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Submissions</span>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white leading-none">{stats.totalApplications}</h3>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
              <FileCheck className="w-6 h-6" />
            </div>
          </div>
          <div className="bg-white dark:bg-darkBg-card p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md flex items-center justify-between glow-card">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Bookmarked</span>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white leading-none">{stats.totalSavedJobs}</h3>
            </div>
            <div className="p-3 bg-purple-500/10 text-purple-500 rounded-xl">
              <Sparkles className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Dashboard Feed Splitting */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Applications Feed */}
          <div className="bg-white dark:bg-darkBg-card rounded-2xl border border-slate-100 dark:border-slate-800/80 p-5 shadow-md space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-500" />
              Recent Candidate Applications
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/60 overflow-hidden">
              {stats.recentApplicants?.length === 0 ? (
                <p className="text-xs text-slate-450 dark:text-slate-500 text-center py-8">No job submissions logged yet.</p>
              ) : (
                stats.recentApplicants?.map(app => (
                  <div key={app._id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs font-extrabold text-slate-850 dark:text-white leading-tight">
                        {app.userId?.name || 'Deleted Candidate'}
                      </p>
                      <p className="text-[11px] font-bold text-slate-400">
                        Applied to <strong className="text-primary-500">{app.jobId?.title || 'Deleted Job'}</strong> ({app.jobId?.company})
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                      <span className="text-[10px] text-slate-400 font-bold">{formatDate(app.appliedAt)}</span>
                      <span className={`text-[9px] uppercase tracking-wide font-extrabold px-2 py-0.5 rounded border ${
                        app.status === 'Shortlisted' ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-950/20 dark:text-green-400 dark:border-green-900/40' :
                        app.status === 'Rejected' ? 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/40' :
                        'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/40'
                      }`}>
                        {app.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Resume Parsings Feed */}
          <div className="bg-white dark:bg-darkBg-card rounded-2xl border border-slate-100 dark:border-slate-800/80 p-5 shadow-md space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-500 animate-pulse" />
              Recent Resume Uploads & Parsings
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/60 overflow-hidden">
              {stats.recentResumes?.length === 0 ? (
                <p className="text-xs text-slate-450 dark:text-slate-500 text-center py-8">No parsed resumes found in MDB.</p>
              ) : (
                stats.recentResumes?.map(user => (
                  <div key={user._id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs font-extrabold text-slate-850 dark:text-white leading-tight">{user.name}</p>
                      <p className="text-[10px] font-bold text-slate-400">{user.email}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                      <span className="text-[10px] text-slate-400 font-bold">Updated {formatDate(user.updatedAt)}</span>
                      <div className="flex gap-1">
                        {user.skills?.slice(0, 3).map(skill => (
                          <span key={skill} className="text-[8px] font-bold px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded">
                            {skill}
                          </span>
                        ))}
                        {user.skills?.length > 3 && (
                          <span className="text-[8px] font-bold px-1.5 py-0.5 bg-slate-200 dark:bg-slate-700 text-slate-650 dark:text-slate-350 rounded">
                            +{user.skills.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 2. Candidates Tab View
  const renderCandidatesTab = () => {
    const filtered = candidates.filter(c => 
      c.name.toLowerCase().includes(candidateSearch.toLowerCase()) || 
      c.email.toLowerCase().includes(candidateSearch.toLowerCase())
    );

    return (
      <div className="bg-white dark:bg-darkBg-card rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-4.5 h-4.5 text-blue-500" />
            Manage Candidate Pool ({candidates.length})
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="absolute inset-y-0 left-3 h-full w-4 text-slate-400 flex items-center pointer-events-none" />
            <input
              type="text"
              value={candidateSearch}
              onChange={(e) => setCandidateSearch(e.target.value)}
              className="block w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none"
              placeholder="Search candidates..."
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-900/40 text-[11px] font-extrabold text-slate-450 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800/40">
                <th className="px-5 py-3">Candidate Details</th>
                <th className="px-5 py-3">Extracted Skills</th>
                <th className="px-5 py-3">Parsed Resume text</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-5 py-8 text-center text-slate-400">No candidates found matching the query.</td>
                </tr>
              ) : (
                filtered.map(cand => (
                  <tr key={cand._id} className="hover:bg-slate-50/20 dark:hover:bg-slate-900/10">
                    <td className="px-5 py-3.5 space-y-0.5">
                      <p className="font-extrabold text-slate-850 dark:text-white leading-tight">{cand.name}</p>
                      <p className="text-[10px] font-bold text-slate-400">{cand.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1 max-w-sm">
                        {cand.skills?.length === 0 ? (
                          <span className="text-[10px] italic text-slate-400">No skills parsed yet</span>
                        ) : (
                          cand.skills?.map(skill => (
                            <span key={skill} className="text-[9px] font-bold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-100/50 dark:border-blue-900/30">
                              {skill}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      {cand.resumeText ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-450 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-250/20">
                          <CheckCircle className="w-3 h-3" />
                          Parsed ({Math.round(cand.resumeText.length / 1024)} KB)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-450 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                          <AlertCircle className="w-3 h-3" />
                          Pending PDF Upload
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => setDeleteConfirm({ type: 'candidate', id: cand._id, title: cand.name })}
                        className="p-1.5 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 hover:scale-[1.05] active:scale-[0.95] transition-all"
                        title="Delete Candidate Account"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // 3. Jobs Tab View (CRUD management)
  const renderJobsTab = () => {
    const filtered = jobs.filter(j => 
      j.title.toLowerCase().includes(jobSearch.toLowerCase()) ||
      j.company.toLowerCase().includes(jobSearch.toLowerCase())
    );

    return (
      <div className="space-y-4">
        {/* Actions panel */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-darkBg-card p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md">
          <div className="relative w-full sm:w-64">
            <Search className="absolute inset-y-0 left-3 h-full w-4 text-slate-400 flex items-center pointer-events-none" />
            <input
              type="text"
              value={jobSearch}
              onChange={(e) => setJobSearch(e.target.value)}
              className="block w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none"
              placeholder="Search jobs..."
            />
          </div>
          <button
            onClick={() => { resetJobForm(); setEditingJobId(null); setShowJobModal(true); }}
            className="flex items-center justify-center gap-1 px-4 py-2 text-xs font-bold text-white bg-primary-500 hover:bg-primary-600 rounded-xl shadow-md active:scale-[0.98] transition-all"
          >
            <Plus className="w-4 h-4" />
            Publish New Job
          </button>
        </div>

        {/* Jobs Table */}
        <div className="bg-white dark:bg-darkBg-card rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-900/40 text-[11px] font-extrabold text-slate-450 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800/40">
                  <th className="px-5 py-3">Job Listing</th>
                  <th className="px-5 py-3">Location & Region</th>
                  <th className="px-5 py-3">Deadline</th>
                  <th className="px-5 py-3 text-center">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-5 py-8 text-center text-slate-400">No jobs posted in database yet.</td>
                  </tr>
                ) : (
                  filtered.map(jobItem => (
                    <tr key={jobItem._id} className="hover:bg-slate-50/20 dark:hover:bg-slate-900/10">
                      <td className="px-5 py-3.5 space-y-1">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-primary-500 tracking-wide">{jobItem.company}</span>
                          <h4 className="font-extrabold text-slate-850 dark:text-white leading-snug">{jobItem.title}</h4>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-450 font-bold">
                          <DollarSign className="w-3 h-3" />
                          <span>{jobItem.salary || 'Not Specified'}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 space-y-1">
                        <p className="font-bold text-slate-700 dark:text-slate-350">{jobItem.location}</p>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-extrabold ${
                          jobItem.regionPriority === 1 
                            ? 'bg-orange-50 border border-orange-200 text-orange-600 dark:bg-orange-950/20 dark:text-orange-400 dark:border-orange-900/30'
                            : 'bg-indigo-50 border border-indigo-200 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/30'
                        }`}>
                          {jobItem.regionPriority === 1 ? '🇮🇳 India First' : '🌐 International'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        {jobItem.deadline ? (
                          <span className="font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-450" />
                            {formatDate(jobItem.deadline)}
                          </span>
                        ) : (
                          <span className="italic text-slate-400">Continuous hiring</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          onClick={() => handleToggleJobActive(jobItem._id, jobItem.isActive)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase transition-all hover:scale-[1.05] active:scale-[0.95] ${
                            jobItem.isActive
                              ? 'bg-green-50 text-green-700 border border-green-200 dark:bg-green-950/20 dark:text-green-400 dark:border-green-900/40'
                              : 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/40'
                          }`}
                          title={jobItem.isActive ? "Mark Inactive" : "Mark Active"}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${jobItem.isActive ? 'bg-green-500 animate-ping' : 'bg-red-500'}`}></span>
                          {jobItem.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleOpenEditJob(jobItem)}
                            className="p-1.5 bg-blue-500/10 text-blue-550 rounded-lg hover:bg-blue-500/20 hover:scale-[1.05] active:scale-[0.95] transition-all"
                            title="Edit Job Details"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm({ type: 'job', id: jobItem._id, title: jobItem.title })}
                            className="p-1.5 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 hover:scale-[1.05] active:scale-[0.95] transition-all"
                            title="Delete Job"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // 4. Applications Tab View
  const renderApplicationsTab = () => {
    const filtered = applications.filter(a => 
      (a.userId?.name || '').toLowerCase().includes(appSearch.toLowerCase()) ||
      (a.jobId?.title || '').toLowerCase().includes(appSearch.toLowerCase()) ||
      (a.jobId?.company || '').toLowerCase().includes(appSearch.toLowerCase())
    );

    return (
      <div className="bg-white dark:bg-darkBg-card rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <FileCheck className="w-4.5 h-4.5 text-emerald-500" />
            Review Candidate Submissions ({applications.length})
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="absolute inset-y-0 left-3 h-full w-4 text-slate-400 flex items-center pointer-events-none" />
            <input
              type="text"
              value={appSearch}
              onChange={(e) => setAppSearch(e.target.value)}
              className="block w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none"
              placeholder="Search submissions..."
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-900/40 text-[11px] font-extrabold text-slate-450 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800/40">
                <th className="px-5 py-3">Candidate</th>
                <th className="px-5 py-3">Applied Job</th>
                <th className="px-5 py-3 text-center">System Score</th>
                <th className="px-5 py-3">Channel</th>
                <th className="px-5 py-3 text-right">Hiring Status Tracker</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-5 py-8 text-center text-slate-400">No applications found in database logs.</td>
                </tr>
              ) : (
                filtered.map(app => (
                  <tr key={app._id} className="hover:bg-slate-50/20 dark:hover:bg-slate-900/10">
                    <td className="px-5 py-3.5 space-y-0.5">
                      <p className="font-extrabold text-slate-850 dark:text-white leading-tight">
                        {app.userId?.name || 'Deleted Candidate'}
                      </p>
                      <p className="text-[10px] font-bold text-slate-400">{app.userId?.email || 'N/A'}</p>
                    </td>
                    <td className="px-5 py-3.5 space-y-1">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-primary-500 tracking-wide">
                          {app.jobId?.company || 'Deleted Company'}
                        </span>
                        <h4 className="font-extrabold text-slate-850 dark:text-white leading-tight">
                          {app.jobId?.title || 'Deleted Posting'}
                        </h4>
                      </div>
                      <p className="text-[10px] text-slate-400 font-semibold">{formatDate(app.appliedAt)}</p>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                        app.matchScore >= 80 ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-950/20 dark:text-green-400 dark:border-green-900/40' :
                        app.matchScore >= 50 ? 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/40' :
                        'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/40'
                      }`}>
                        <Sparkles className="w-3 h-3 text-yellow-500 fill-current" />
                        {app.matchScore}%
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                        app.applicationType === 'Auto Applied'
                          ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200/30'
                          : 'bg-slate-50 dark:bg-slate-900 text-slate-650 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                      }`}>
                        {app.applicationType === 'Auto Applied' ? '🤖 Automated' : '👤 Manual'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <select
                        value={app.status}
                        onChange={(e) => handleUpdateAppStatus(app._id, e.target.value)}
                        className={`px-3 py-1 border text-xs font-semibold rounded-lg focus:outline-none ${
                          app.status === 'Shortlisted' ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-950/20 dark:text-green-400 dark:border-green-900/40' :
                          app.status === 'Rejected' ? 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/40' :
                          app.status === 'Hired' ? 'bg-purple-50 border-purple-200 text-purple-700 dark:bg-purple-950/20 dark:text-purple-400 dark:border-purple-900/40 animate-pulse font-extrabold' :
                          app.status === 'Under Review' || app.status === 'Reviewing' ? 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/40' :
                          'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/40'
                        }`}
                      >
                        <option value="Applied">Applied</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Reviewing">Reviewing</option>
                        <option value="Shortlisted">Shortlisted</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Hired">Hired</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // 5. Contact Messages Tab View (Helpdesk tickets)
  const renderMessagesTab = () => {
    const filtered = messages.filter(m => 
      m.name.toLowerCase().includes(msgSearch.toLowerCase()) ||
      m.email.toLowerCase().includes(msgSearch.toLowerCase()) ||
      m.message.toLowerCase().includes(msgSearch.toLowerCase())
    );

    return (
      <div className="bg-white dark:bg-darkBg-card rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="w-4.5 h-4.5 text-blue-500" />
            Support Contact Tickets ({messages.length})
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="absolute inset-y-0 left-3 h-full w-4 text-slate-400 flex items-center pointer-events-none" />
            <input
              type="text"
              value={msgSearch}
              onChange={(e) => setMsgSearch(e.target.value)}
              className="block w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none"
              placeholder="Search helpdesk..."
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-900/40 text-[11px] font-extrabold text-slate-450 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800/40">
                <th className="px-5 py-3">Sender</th>
                <th className="px-5 py-3">Subject / Message</th>
                <th className="px-5 py-3">Received At</th>
                <th className="px-5 py-3 text-right">Resolve Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-5 py-8 text-center text-slate-400">All quiet! No support tickets registered.</td>
                </tr>
              ) : (
                filtered.map(msg => (
                  <tr key={msg._id} className="hover:bg-slate-50/20 dark:hover:bg-slate-900/10">
                    <td className="px-5 py-3.5 space-y-0.5">
                      <p className="font-extrabold text-slate-850 dark:text-white leading-tight">{msg.name}</p>
                      <p className="text-[10px] font-bold text-slate-400">{msg.email}</p>
                    </td>
                    <td className="px-5 py-3.5 space-y-1">
                      <p className="font-bold text-slate-700 dark:text-slate-350">{msg.subject || 'General Inquiry'}</p>
                      <p className="text-[11px] text-slate-500 max-w-lg leading-normal font-medium bg-slate-50 dark:bg-slate-900/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/30">
                        "{msg.message}"
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-450">
                      {formatDate(msg.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleResolveMessage(msg._id, msg.isResolved)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-extrabold uppercase transition-all hover:scale-[1.05] active:scale-[0.95] ${
                          msg.isResolved
                            ? 'bg-green-50 border border-green-200 text-green-700 dark:bg-green-950/20 dark:text-green-400 dark:border-green-900/40'
                            : 'bg-red-50 border border-red-200 text-red-700 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/40 animate-pulse'
                        }`}
                      >
                        {msg.isResolved ? 'Resolved' : 'Mark Resolved'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // 6. Analytics Tab View (Aggregations and horizontal charts)
  const renderAnalyticsTab = () => {
    if (!analytics) return null;
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Skill Tag Distributions Chart */}
          <div className="bg-white dark:bg-darkBg-card rounded-2xl border border-slate-100 dark:border-slate-800/80 p-5 shadow-md space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary-500" />
              Top Candidate Pool Skillsets
            </h3>
            <div className="space-y-3 pt-2">
              {analytics.mostCommonSkills?.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">No user skill aggregations detected yet.</p>
              ) : (
                analytics.mostCommonSkills?.map((item, index) => {
                  const maxCount = analytics.mostCommonSkills[0]?.count || 1;
                  const ratio = Math.max(12, (item.count / maxCount) * 100);
                  
                  return (
                    <div key={item.skill} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-350">
                        <span>{index + 1}. {item.skill}</span>
                        <span>{item.count} Profiles</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-900 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full transition-all duration-1000"
                          style={{ width: `${ratio}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Job Applications Demands */}
          <div className="bg-white dark:bg-darkBg-card rounded-2xl border border-slate-100 dark:border-slate-800/80 p-5 shadow-md space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-emerald-500" />
              Most In-Demand Vacancies
            </h3>
            <div className="space-y-3 pt-2">
              {analytics.mostAppliedJobs?.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">No applications submitted to any job yet.</p>
              ) : (
                analytics.mostAppliedJobs?.map((item, index) => {
                  const maxCount = analytics.mostAppliedJobs[0]?.count || 1;
                  const ratio = Math.max(15, (item.count / maxCount) * 100);

                  return (
                    <div key={item._id} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-350">
                        <span className="truncate max-w-xs">{index + 1}. {item.title} ({item.company})</span>
                        <span>{item.count} Submissions</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-900 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-1000"
                          style={{ width: `${ratio}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Top Matching Performers */}
          <div className="bg-white dark:bg-darkBg-card rounded-2xl border border-slate-100 dark:border-slate-800/80 p-5 shadow-md space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-yellow-500 animate-bounce" />
              Top Candidate Performers (Avg Fit %)
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/60 overflow-hidden">
              {analytics.topCandidates?.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">No matching score aggregates logged.</p>
              ) : (
                analytics.topCandidates?.map(cand => (
                  <div key={cand._id} className="py-3 flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <p className="text-xs font-extrabold text-slate-855 dark:text-white leading-tight">{cand.name}</p>
                      <p className="text-[10px] font-bold text-slate-400">{cand.email} • {cand.applicationsCount} applications</p>
                    </div>
                    <span className="px-2.5 py-1 text-xs font-extrabold text-yellow-600 dark:text-yellow-400 bg-yellow-500/10 border border-yellow-250/20 rounded-xl flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 fill-current" />
                      {cand.avgMatchScore}% Fit
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* India-First vs International split */}
          <div className="bg-white dark:bg-darkBg-card rounded-2xl border border-slate-100 dark:border-slate-800/80 p-5 shadow-md space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-indigo-500" />
              Geographic Submission Demographics (India vs Int'l)
            </h3>
            
            <div className="space-y-6 pt-4">
              <div className="flex justify-around items-center gap-6">
                
                {/* India Match Stats */}
                <div className="text-center space-y-1">
                  <span className="text-2xl font-black text-slate-900 dark:text-white leading-none">
                    {analytics.geographics?.indiaCount || 0}
                  </span>
                  <p className="text-[10px] font-bold text-orange-600 uppercase tracking-wider">🇮🇳 India Matches</p>
                </div>

                {/* International Stats */}
                <div className="text-center space-y-1">
                  <span className="text-2xl font-black text-slate-900 dark:text-white leading-none">
                    {analytics.geographics?.internationalCount || 0}
                  </span>
                  <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">🌐 International</p>
                </div>

              </div>

              {/* Geographic Visual Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-extrabold text-slate-450 uppercase tracking-wide">
                  <span>India Priority ({Math.round(((analytics.geographics?.indiaCount || 0) / (analytics.geographics?.total || 1)) * 100)}%)</span>
                  <span>International ({Math.round(((analytics.geographics?.internationalCount || 0) / (analytics.geographics?.total || 1)) * 100)}%)</span>
                </div>
                <div className="w-full bg-indigo-500 h-3 rounded-full overflow-hidden flex">
                  <div 
                    className="bg-orange-500 h-full border-r border-white dark:border-slate-900 transition-all duration-1000"
                    style={{ width: `${((analytics.geographics?.indiaCount || 0) / (analytics.geographics?.total || 1)) * 100}%` }}
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-xl border border-slate-100 dark:border-slate-800/40 text-center text-[10px] font-bold text-slate-500 dark:text-slate-400">
                🔒 System priorities prioritize Indian resident developers under high region-weighting priorities.
              </div>
            </div>
          </div>

        </div>
      </div>
    );
  };

  // 7. Settings & Scheduler
  const renderSettingsTab = () => {
    return (
      <div className="bg-white dark:bg-darkBg-card rounded-2xl border border-slate-100 dark:border-slate-800/80 p-6 shadow-md max-w-xl mx-auto space-y-6">
        <div className="space-y-2">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-amber-500" />
            Platform Automations & Settings
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
            Manage the background scheduler engine. In production, this job evaluates matching rules on a 6-hour cron loop. Presenters or developers can trigger execution instantly on-demand below.
          </p>
        </div>

        {/* On-Demand Trigger Box */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 dark:from-emerald-950/20 dark:to-teal-950/20 border border-emerald-250/20 dark:border-emerald-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 tracking-wider flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-yellow-500 animate-pulse" />
              Instant Run Trigger
            </span>
            <p className="text-xs font-black text-slate-800 dark:text-slate-200">
              Run Auto-Apply Pipeline
            </p>
          </div>
          <button
            onClick={handleTriggerAutoApplyRun}
            disabled={actionLoading}
            className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white rounded-xl bg-gradient-to-r from-emerald-500 to-teal-550 hover:from-emerald-600 hover:to-teal-650 shadow-md shadow-emerald-500/10 active:scale-[0.98] transition-all flex-shrink-0"
          >
            {actionLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Executing Pipeline...
              </>
            ) : (
              <>
                <Sliders className="w-4 h-4" />
                Trigger Auto-Apply Run
              </>
            )}
          </button>
        </div>

        {/* Informative Checklist */}
        <div className="space-y-3.5 bg-slate-50 dark:bg-slate-900/30 p-4 rounded-xl border border-slate-100 dark:border-slate-800/40">
          <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200">Cron Pipeline Eligibility Rules:</h4>
          <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-2 list-disc pl-4 font-semibold">
            <li>Candidate has explicitly toggled <strong className="text-slate-700 dark:text-slate-350">"Auto-Apply"</strong> enabled on a recommended job listing.</li>
            <li>Profile resume parsing has been completed successfully and parsed text matches skills.</li>
            <li>AI Matching Score calculated by the recommendation algorithm returns <strong className="text-emerald-500">&ge; 70% match</strong>.</li>
            <li>Remaining job deadline is near (<strong className="text-slate-700 dark:text-slate-350">&le; 3 days</strong> from now).</li>
            <li>Candidate has no duplicate internal applications submitted to the target job position.</li>
          </ul>
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-[80vh] items-start">
      
      {/* Sidebar Panel Navigation */}
      <div className="lg:col-span-1 bg-white dark:bg-darkBg-card border border-slate-100 dark:border-slate-800/80 rounded-2xl p-4 shadow-md space-y-4">
        <div className="space-y-1.5 px-2">
          <span className="text-[10px] uppercase font-bold text-primary-500 tracking-wider flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            Administrative Portal
          </span>
          <h2 className="font-extrabold text-base text-slate-900 dark:text-white leading-none">Control Center</h2>
        </div>

        {/* Tab Links */}
        <nav className="flex flex-col gap-1">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
            { id: 'candidates', label: 'Candidates', icon: Users },
            { id: 'jobs', label: 'Manage Jobs', icon: Briefcase },
            { id: 'applications', label: 'Applications Log', icon: FileCheck },
            { id: 'messages', label: 'Support Messages', icon: MessageSquare },
            { id: 'analytics', label: 'Platform Analytics', icon: Sliders },
            { id: 'settings', label: 'Settings & Cron', icon: Settings },
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeTab === tab.id
                    ? 'bg-primary-500 text-white shadow-md shadow-primary-500/10'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50/60 dark:hover:bg-slate-900/30'
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Administrative Views Panel */}
      <div className="lg:col-span-3 space-y-4">
        
        {/* Real-time status banners */}
        {feedback.message && (
          <div className={`p-4 rounded-xl border flex items-center gap-2 text-xs font-bold animate-in slide-in-from-top-2 duration-300 ${
            feedback.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-950/20 dark:text-green-400 dark:border-green-900/40'
              : 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/40'
          }`}>
            {feedback.type === 'success' ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Active Tab View wrapper */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4 bg-white dark:bg-darkBg-card rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md">
            <RefreshCw className="w-8 h-8 text-primary-500 animate-spin" />
            <p className="text-xs text-slate-450 uppercase tracking-widest font-bold">Synchronizing administrative databases...</p>
          </div>
        ) : (
          <div>
            {activeTab === 'dashboard' && renderDashboardTab()}
            {activeTab === 'candidates' && renderCandidatesTab()}
            {activeTab === 'jobs' && renderJobsTab()}
            {activeTab === 'applications' && renderApplicationsTab()}
            {activeTab === 'messages' && renderMessagesTab()}
            {activeTab === 'analytics' && renderAnalyticsTab()}
            {activeTab === 'settings' && renderSettingsTab()}
          </div>
        )}

      </div>

      {/* ==========================================
          👑 DYNAMIC JOB CREATION/EDIT MODAL
          ========================================== */}
      {showJobModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm bg-black/45 animate-in fade-in duration-200 overflow-y-auto">
          <div className="bg-white dark:bg-darkBg-card rounded-2xl max-w-2xl w-full border border-slate-150 dark:border-slate-850 shadow-2xl p-6 relative animate-in zoom-in-95 duration-200">
            
            <button
              onClick={() => { setShowJobModal(false); setEditingJobId(null); resetJobForm(); }}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-55 dark:hover:bg-slate-850"
            >
              <XCircle className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <Plus className="w-4.5 h-4.5 text-primary-500" />
              {editingJobId ? 'Modify Job Opportunity details' : 'Publish New Job Opportunity'}
            </h3>

            <form onSubmit={handleSaveJob} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Job Title</label>
                  <input
                    type="text"
                    required
                    value={jobForm.title}
                    onChange={(e) => setJobForm({...jobForm, title: e.target.value})}
                    className="block w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none"
                    placeholder="React Developer"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Company Name</label>
                  <input
                    type="text"
                    required
                    value={jobForm.company}
                    onChange={(e) => setJobForm({...jobForm, company: e.target.value})}
                    className="block w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none"
                    placeholder="ImpactJobs AI Labs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Location (City)</label>
                  <input
                    type="text"
                    required
                    value={jobForm.location}
                    onChange={(e) => setJobForm({...jobForm, location: e.target.value})}
                    className="block w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none"
                    placeholder="Bangalore or Remote"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Salary Package</label>
                  <input
                    type="text"
                    value={jobForm.salary}
                    onChange={(e) => setJobForm({...jobForm, salary: e.target.value})}
                    className="block w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none"
                    placeholder="₹12,00,000 - ₹15,00,000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Country</label>
                  <input
                    type="text"
                    value={jobForm.country}
                    onChange={(e) => setJobForm({...jobForm, country: e.target.value})}
                    className="block w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none"
                    placeholder="India"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Region Priority</label>
                  <select
                    value={jobForm.regionPriority}
                    onChange={(e) => setJobForm({...jobForm, regionPriority: Number(e.target.value)})}
                    className="block w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none font-semibold"
                  >
                    <option value={1}>🇮🇳 India First (Priority 1)</option>
                    <option value={2}>🌐 International (Priority 2)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Application Deadline</label>
                  <input
                    type="date"
                    value={jobForm.deadline}
                    onChange={(e) => setJobForm({...jobForm, deadline: e.target.value})}
                    className="block w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Required Skills (Comma-separated)</label>
                <input
                  type="text"
                  required
                  value={jobForm.requiredSkills}
                  onChange={(e) => setJobForm({...jobForm, requiredSkills: e.target.value})}
                  className="block w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none"
                  placeholder="React, JavaScript, HTML, CSS, Git"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Naukri.com apply Link</label>
                <input
                  type="url"
                  value={jobForm.applyLink}
                  onChange={(e) => setJobForm({...jobForm, applyLink: e.target.value})}
                  className="block w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none"
                  placeholder="https://www.naukri.com/job-listings-..."
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Detailed Job Description</label>
                <textarea
                  required
                  rows="4"
                  value={jobForm.description}
                  onChange={(e) => setJobForm({...jobForm, description: e.target.value})}
                  className="block w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none font-medium leading-relaxed"
                  placeholder="Provide explicit responsibilities, skill expectations, and operational guidelines..."
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => { setShowJobModal(false); setEditingJobId(null); resetJobForm(); }}
                  className="px-4 py-2 text-xs font-bold text-slate-650 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-primary-500 hover:bg-primary-600 rounded-xl shadow-md transition-all active:scale-[0.98]"
                >
                  {actionLoading ? 'Saving changes...' : (editingJobId ? 'Save details' : 'Publish posting')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          👑 DELETION CONFIRMATION DIALOG (GLASSMORPHISM)
          ========================================== */}
      {deleteConfirm.id && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm bg-black/40 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-darkBg-card rounded-2xl max-w-sm w-full border border-slate-150 dark:border-slate-800 shadow-2xl p-6 relative animate-in zoom-in-95 duration-200">
            
            <div className="text-center space-y-4">
              <div className="h-12 w-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto text-red-500 animate-bounce">
                <Trash2 className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
                  Confirm Deletion?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                  Are you absolutely sure you want to delete <strong className="text-slate-800 dark:text-white">"{deleteConfirm.title}"</strong>?<br/>
                  This operation is permanent and deletes all associated relational logs.
                </p>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteConfirm({ type: '', id: null, title: '' })}
                className="flex-1 py-2 px-4 text-xs font-bold text-slate-650 dark:text-slate-300 bg-slate-55 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl transition-all"
              >
                Dismiss
              </button>
              <button
                onClick={() => {
                  if (deleteConfirm.type === 'candidate') handleDeleteCandidate(deleteConfirm.id);
                  if (deleteConfirm.type === 'job') handleDeleteJob(deleteConfirm.id);
                }}
                disabled={actionLoading}
                className="flex-1 py-2 px-4 text-xs font-bold text-white bg-red-500 hover:bg-red-600 rounded-xl shadow-md transition-all active:scale-[0.98]"
              >
                {actionLoading ? 'Deleting...' : 'Delete permanently'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
