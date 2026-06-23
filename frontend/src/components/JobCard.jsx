import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Bookmark, 
  MapPin, 
  DollarSign, 
  Briefcase, 
  ChevronDown, 
  ChevronUp, 
  Check, 
  AlertCircle, 
  ExternalLink, 
  CheckCircle2, 
  Sparkles, 
  X,
  FileCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * JobCard Component
 * Renders a single job listing card supporting the Dual Application System:
 *  - Circular SVG match percentage ring
 *  - Bookmark/save toggle button
 *  - Required/matched/missing skill badges
 *  - Expandable job description accordion
 *  - Primary Action: "Apply Internally" (Emerald green, updates DB, shows AI match explanation in success modal)
 *  - Secondary Action: "Apply on Naukri.com" (Vibrant blue external Naukri redirect)
 */
const JobCard = ({ 
  job, 
  initialIsSaved = false, 
  initialHasApplied = false, 
  onSaveToggle,
  onApplySuccess 
}) => {
  const { user, updateAutoApply } = useAuth();
  
  const [isSaved, setIsSaved] = useState(initialIsSaved);
  const [saving, setSaving] = useState(false);
  
  // Real-time backend application status tracking
  const [hasApplied, setHasApplied] = useState(initialHasApplied);
  const [applying, setApplying] = useState(false);
  
  // Accordion and Success Modal states
  const [showDetails, setShowDetails] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [appliedDetails, setAppliedDetails] = useState(null);
  
  // Auto-Apply toggling state
  const [togglingAutoApply, setTogglingAutoApply] = useState(false);

  const navigate = useNavigate();

  const {
    _id,
    title,
    company,
    location,
    salary,
    description,
    applyLink = '',
    requiredSkills = [],
    matchedSkills = [],
    missingSkills = [],
    matchPercentage = 0,
    country = 'India',
    regionPriority = 1
  } = job;

  // React to prop updates if they happen
  React.useEffect(() => {
    setHasApplied(initialHasApplied);
  }, [initialHasApplied]);

  React.useEffect(() => {
    setIsSaved(initialIsSaved);
  }, [initialIsSaved]);

  // ==========================================
  // 🎨 Determine Color Palette by Match Score
  // ==========================================
  const getMatchColorClass = (pct) => {
    if (pct >= 80) return {
      stroke: 'stroke-green-500',
      bg: 'bg-green-500/10 text-green-600 dark:text-green-400',
      badge: 'bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-900/50 text-green-700 dark:text-green-400'
    };
    if (pct >= 50) return {
      stroke: 'stroke-amber-500',
      bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
      badge: 'bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/50 text-amber-700 dark:text-amber-400'
    };
    return {
      stroke: 'stroke-red-500',
      bg: 'bg-red-500/10 text-red-600 dark:text-red-400',
      badge: 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-900/50 text-red-700 dark:text-red-400'
    };
  };

  const colors = getMatchColorClass(matchPercentage);

  // SVG Circular progress mathematics
  const radius = 18;
  const circumference = 2 * Math.PI * radius; // ~113.1
  const strokeDashoffset = circumference - (matchPercentage / 100) * circumference;

  // ==========================================
  // 🔌 Save Bookmark Action
  // ==========================================
  const handleSave = async (e) => {
    e.stopPropagation();
    setSaving(true);
    try {
      const res = await axios.post(`/api/jobs/${_id}/save`);
      if (res.data.success) {
        setIsSaved(res.data.isSaved);
        if (onSaveToggle) {
          onSaveToggle(_id, res.data.isSaved);
        }
      }
    } catch (err) {
      console.error('Failed to toggle save job:', err.message);
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // 🔌 Auto-Apply Toggle Action
  // ==========================================
  const handleToggleAutoApply = async (e) => {
    e.stopPropagation();
    if (!user) return;
    setTogglingAutoApply(true);
    try {
      const res = await axios.post(`/api/jobs/${_id}/auto-apply`);
      if (res.data.success) {
        updateAutoApply(res.data.autoApplyJobs);
      }
    } catch (err) {
      console.error('Failed to toggle auto-apply preference:', err.message);
    } finally {
      setTogglingAutoApply(false);
    }
  };

  // ==========================================
  // 🚀 Feature 1: Apply Internally
  // ==========================================
  const handleInternalApply = async (e) => {
    e.stopPropagation();
    if (hasApplied || applying) return;

    setApplying(true);
    try {
      const res = await axios.post('/api/applications/apply', { jobId: _id });
      if (res.data.success) {
        setHasApplied(true);
        setAppliedDetails(res.data.data);
        setShowSuccessModal(true);
        
        if (onApplySuccess) {
          onApplySuccess(_id);
        }
      }
    } catch (err) {
      console.error('Internal Application Error:', err.response?.data?.message || err.message);
      alert(err.response?.data?.message || 'Failed to submit application. Please try again.');
    } finally {
      setApplying(false);
    }
  };

  // ==========================================
  // 🚀 Feature 3: External Apply (Naukri.com)
  // ==========================================
  const handleExternalApply = (e) => {
    e.stopPropagation();
    if (applyLink) {
      window.open(applyLink, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="bg-white dark:bg-darkBg-card rounded-2xl p-6 border border-slate-100 dark:border-slate-800/80 shadow-md hover:shadow-lg transition-all duration-300 relative">
      
      {/* Top Header Section */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] uppercase font-bold text-primary-500 tracking-wider">
              {company}
            </span>
            {regionPriority === 1 && matchPercentage > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-extrabold bg-gradient-to-r from-orange-500/10 via-amber-500/5 to-emerald-500/10 text-orange-600 dark:text-orange-400 border border-orange-200/40 dark:border-orange-900/30 shadow-sm animate-pulse">
                🇮🇳 Priority India Match
              </span>
            )}
          </div>
          <h4 className="font-extrabold text-base text-slate-900 dark:text-white tracking-tight leading-snug">
            {title}
          </h4>
          
          {/* Metadata Badges */}
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1.5 items-center text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              {location}
            </span>
            {country && (
              <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold ${
                country.toLowerCase() === 'india'
                  ? 'bg-orange-50/80 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 border border-orange-200/50 dark:border-orange-900/30'
                  : 'bg-indigo-50/80 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-900/30'
              }`}>
                {country}
              </span>
            )}
            <span className="flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-slate-400" />
              {salary}
            </span>
          </div>
        </div>

        {/* Circular Match Progress Ring */}
        <div className="flex items-center gap-2 flex-shrink-0">
          
          {/* Bookmark Button */}
          <button
            onClick={handleSave}
            disabled={saving}
            className={`p-2 rounded-xl border transition-all ${
              isSaved
                ? 'bg-primary-500 border-primary-500 text-white shadow-md shadow-primary-500/20 hover:bg-primary-600'
                : 'border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-slate-50/50 dark:bg-slate-900/30'
            }`}
            title={isSaved ? "Saved" : "Save Job"}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          {/* SVG Ring Progress container */}
          <div className="relative h-12 w-12 flex items-center justify-center bg-slate-50 dark:bg-slate-900 rounded-full border border-slate-100 dark:border-slate-800">
            <svg className="h-full w-full">
              <circle
                className="text-slate-200 dark:text-slate-800"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="transparent"
                r={radius}
                cx="24"
                cy="24"
              />
              <circle
                className={`progress-ring-circle ${colors.stroke}`}
                strokeWidth="3.5"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
                r={radius}
                cx="24"
                cy="24"
              />
            </svg>
            <span className="absolute text-[10px] font-extrabold text-slate-800 dark:text-white leading-none">
              {matchPercentage}%
            </span>
          </div>

        </div>
      </div>

      {/* Skills Badges Section */}
      <div className="mt-5 space-y-3.5">
        
        {/* Visual Header / Categorizer */}
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          <span>Required Skills ({requiredSkills.length})</span>
          <span className="text-primary-500 font-extrabold">{matchedSkills.length} Matched</span>
        </div>

        {/* Dynamic Badges Map */}
        <div className="flex flex-wrap gap-2">
          {requiredSkills.map((skill) => {
            const isMatched = matchedSkills.some(
              (mSkill) => mSkill.toLowerCase() === skill.toLowerCase()
            );

            return (
              <span
                key={skill}
                className={`flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all ${
                  isMatched
                    ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900/50 text-green-700 dark:text-green-400'
                    : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-850 text-slate-500 dark:text-slate-400'
                }`}
              >
                {isMatched ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5 text-slate-350" />}
                {skill}
              </span>
            );
          })}
        </div>

      </div>

      {/* Action Buttons Row */}
      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/50 space-y-3.5">
        
        {/* Auto-Apply sliding toggle row */}
        {user && (
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 dark:bg-slate-900/30 border border-slate-150/40 dark:border-slate-800/60 text-xs transition-all duration-200">
            <span className="text-slate-700 dark:text-slate-300 flex items-center gap-2 font-bold">
              <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
              Auto-Apply Automation
            </span>
            <div className="flex items-center gap-2.5">
              <span className={`text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded ${
                user.autoApplyJobs?.includes(_id)
                  ? 'bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400'
                  : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
              }`}>
                {user.autoApplyJobs?.includes(_id) ? 'Enabled' : 'Disabled'}
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={user.autoApplyJobs?.includes(_id)}
                  onChange={handleToggleAutoApply}
                  disabled={togglingAutoApply}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 dark:bg-slate-700 rounded-full peer peer-focus:ring-2 peer-focus:ring-emerald-500/20 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:after:bg-slate-100 peer-checked:bg-emerald-500"></div>
              </label>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          
          {/* Action 1: Apply Internally (Primary) */}
          {hasApplied ? (
            <button
              disabled
              className="flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-650 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 cursor-default w-full"
            >
              <Check className="w-4 h-4 text-emerald-500" />
              Applied Internally
            </button>
          ) : (
            <button
              onClick={handleInternalApply}
              disabled={applying}
              className="group flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-white rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-md shadow-emerald-500/10 dark:shadow-emerald-900/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 w-full"
            >
              {applying ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Applying...
                </>
              ) : (
                <>
                  <FileCheck className="w-4 h-4 text-emerald-100 transition-transform group-hover:scale-105" />
                  Apply Internally
                </>
              )}
            </button>
          )}

          {/* Action 2: Apply on Naukri.com (Secondary) */}
          {applyLink ? (
            <button
              onClick={handleExternalApply}
              className="group flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-white rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-850 shadow-md shadow-blue-600/10 dark:shadow-blue-900/25 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 w-full"
            >
              <ExternalLink className="w-4 h-4 text-blue-100 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              Apply on Naukri.com
            </button>
          ) : (
            <button
              disabled
              className="flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-900/30 border border-slate-150 dark:border-slate-800 rounded-xl cursor-not-allowed w-full"
            >
              <ExternalLink className="w-4 h-4" />
              No External Link
            </button>
          )}

        </div>

        {/* Accordion Toggle drawer for description details */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="flex items-center justify-between w-full text-xs font-bold text-slate-500 dark:text-slate-450 hover:text-primary-600 dark:hover:text-primary-400 transition-colors pt-1"
        >
          <span className="flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
            {showDetails ? 'Hide Job Description' : 'View Job Description'}
          </span>
          {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {/* Transition Drawer */}
        <div
          className={`grid transition-all duration-350 ease-in-out ${
            showDetails ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed bg-slate-50 dark:bg-slate-900/30 p-3 rounded-xl border border-slate-100 dark:border-slate-850 font-medium">
              {description}
            </p>
          </div>
        </div>
      </div>

      {/* ==========================================
          👑 AI SUCCESS MODAL OVERLAY (GLASSMORPHISM)
          ========================================== */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm bg-black/40 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-darkBg-card rounded-2xl max-w-md w-full border border-slate-150 dark:border-slate-800 shadow-2xl p-6 relative animate-in zoom-in-95 duration-300">
            
            {/* Close Button */}
            <button
              onClick={() => setShowSuccessModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-55 dark:hover:bg-slate-850 transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Check/Success Graphics */}
            <div className="text-center space-y-3.5">
              <div className="h-14 w-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-500 shadow-sm animate-bounce">
                <Check className="w-7 h-7 stroke-[2.5]" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">
                  Application Submitted! 🎉
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1">
                  You are now successfully applied to <strong>{company}</strong>
                </p>
              </div>
            </div>

            {/* AI Recruiter Fit Score & Feedback Box */}
            <div className="mt-5 p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 dark:from-emerald-950/20 dark:to-teal-950/20 border border-emerald-250/20 dark:border-emerald-900/40 space-y-3 relative overflow-hidden">
              
              {/* Dynamic Header */}
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-500 animate-pulse" />
                  AI Fit Analysis
                </span>
                <span className="text-xs font-black text-emerald-700 dark:text-emerald-350">
                  {appliedDetails?.matchScore || matchPercentage}% Match
                </span>
              </div>

              {/* Dynamic AI Explanation */}
              <p className="text-xs text-slate-755 dark:text-slate-300 leading-relaxed font-semibold italic border-t border-emerald-200/20 pt-2 bg-white/40 dark:bg-transparent p-1.5 rounded-lg">
                "{appliedDetails?.aiReason || 'Analyzing profile keywords and fit metrics...'}"
              </p>
            </div>

            {/* Navigation / Action Footer */}
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => {
                  setShowSuccessModal(false);
                  navigate('/applications');
                }}
                className="flex-1 py-2.5 px-4 text-xs font-bold text-white bg-primary-500 hover:bg-primary-600 rounded-xl shadow-md transition-all active:scale-[0.98] text-center"
              >
                Track My Applications
              </button>
              <button
                onClick={() => setShowSuccessModal(false)}
                className="py-2.5 px-4 text-xs font-bold text-slate-650 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl transition-all active:scale-[0.98]"
              >
                Dismiss
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default JobCard;
