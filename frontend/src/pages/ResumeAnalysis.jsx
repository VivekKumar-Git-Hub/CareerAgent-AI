import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ResumeUpload from '../components/ResumeUpload';
import JobCard from '../components/JobCard';
import { 
  FileText, 
  CheckCircle2, 
  Award, 
  Sparkles, 
  Cpu, 
  TrendingUp, 
  RefreshCw, 
  HelpCircle,
  TrendingDown
} from 'lucide-react';
import { motion } from 'framer-motion';

const ResumeAnalysis = () => {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [savedJobIds, setSavedJobIds] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    
    // 1. Fetch matching recommendations
    try {
      const res = await axios.get('/api/resume/recommendations');
      if (res.data.success) {
        setRecommendations(res.data.data.recommendations || []);
      }
    } catch (err) {
      console.error('Error fetching recommendations:', err);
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
      console.error('Error fetching saved jobs:', err);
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
      console.error('Error fetching applied jobs:', err);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleUploadSuccess = (skills) => {
    fetchStats();
  };

  const handleSaveToggle = (jobId, isSaved) => {
    setSavedJobIds(prev => 
      isSaved ? [...prev, jobId.toString()] : prev.filter(id => id !== jobId.toString())
    );
  };

  const userSkills = user?.skills || [];
  const hasSkills = userSkills.length > 0;
  
  const avgMatch = recommendations.length > 0 
    ? Math.round(recommendations.reduce((acc, curr) => acc + (curr.matchPercentage || 0), 0) / recommendations.length) 
    : 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 w-full"
    >
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">AI Resume Profiler</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Let our neural networks evaluate your resume ATS compliance and extract key developer domains.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase font-bold text-slate-400">ATS Matcher status:</span>
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-extrabold text-[10px] border border-emerald-500/20 flex items-center gap-1.5 shadow-inner">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 pulse-green" />
            Active
          </span>
        </div>
      </div>

      {/* Grid: Upload Zone and Extracted Skills */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Upload Zone Card */}
        <div className="md:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary-500" />
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">Upload Resume</h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
            Select or drag your latest resume. Our AI parser parses layout patterns, projects, achievements, and core skills.
          </p>
          
          <ResumeUpload onUploadSuccess={handleUploadSuccess} />
        </div>

        {/* Competencies Card */}
        <div className="md:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6 h-full flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-850">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-indigo-500" />
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">Parsed Skills</h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-300 font-extrabold text-[10px]">
                {userSkills.length} Found
              </span>
            </div>

            {hasSkills ? (
              <div className="flex flex-wrap gap-2 max-h-[220px] overflow-y-auto pr-1">
                {userSkills.map((skill) => (
                  <span
                    key={skill}
                    className="flex items-center gap-1 text-[10px] font-bold px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-100 dark:bg-purple-950/20 dark:border-purple-900/50 text-purple-700 dark:text-purple-400 shadow-sm"
                  >
                    <CheckCircle2 className="w-3 h-3 text-purple-500" />
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 space-y-3">
                <div className="h-10 w-10 rounded-full bg-slate-50 dark:bg-slate-950/40 flex items-center justify-center mx-auto text-slate-400">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-700 dark:text-slate-300 text-xs">No Skills Profile Found</p>
                  <p className="text-[10px] text-slate-450 dark:text-slate-550 max-w-[200px] mx-auto mt-1 leading-normal">
                    Upload your PDF resume on the left, and our model will populate this board instantly.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Quick Metrics display */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-850 grid grid-cols-2 gap-4">
            <div className="p-3.5 bg-slate-50/50 dark:bg-slate-950/20 rounded-2xl text-left border border-slate-100 dark:border-slate-850">
              <p className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest leading-none">Overall Match</p>
              <p className="text-lg font-black text-slate-800 dark:text-white mt-1.5">{avgMatch}%</p>
            </div>
            <div className="p-3.5 bg-slate-50/50 dark:bg-slate-950/20 rounded-2xl text-left border border-slate-100 dark:border-slate-850">
              <p className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest leading-none">Extracted Skills</p>
              <p className="text-lg font-black text-slate-800 dark:text-white mt-1.5">{userSkills.length}</p>
            </div>
          </div>

        </div>

      </div>

      {/* ATS Optimisation Insights / Advisory Desk */}
      <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/50 dark:border-slate-800 rounded-3xl p-6 text-left">
        <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mb-4">ATS Optimizer Advisory</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: "Keyword Density",
              status: hasSkills ? "Good" : "Awaiting scan",
              desc: "Neural matching maps skills exactly. Keep core development keywords visible within task summaries.",
              color: "text-purple-500 bg-purple-500/10"
            },
            {
              title: "File Format",
              status: "Excellent",
              desc: "Always upload single-page or two-page clean PDF documents. Multi-column tables might distort keyword indexing.",
              color: "text-indigo-500 bg-indigo-500/10"
            },
            {
              title: "Regional Align",
              status: recommendations.length > 0 ? "Indexed" : "Scan needed",
              desc: "Ensure your location listings highlight country identifiers clearly if prioritizing India-based roles.",
              color: "text-emerald-500 bg-emerald-500/10"
            }
          ].map((insight, i) => (
            <div key={i} className="space-y-2">
              <div className="flex items-center justify-between">
                <h5 className="font-bold text-xs text-slate-800 dark:text-slate-200">{insight.title}</h5>
                <span className={`text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded ${insight.color}`}>
                  {insight.status}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal font-medium">{insight.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 4. AI Suggested Job Matches Section */}
      <div className="space-y-4 text-left pt-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200/50 dark:border-slate-800">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">AI Suggested Job Matches</h2>
          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-350 font-extrabold text-[10px]">
            {recommendations.length} Recommended
          </span>
        </div>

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
        ) : !hasSkills ? (
          <div className="text-center py-12 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl shadow-sm space-y-3">
            <div className="h-10 w-10 rounded-full bg-slate-50 dark:bg-slate-950 flex items-center justify-center mx-auto text-slate-400">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <p className="font-bold text-slate-750 dark:text-slate-300 text-xs">No Job Suggestions Available</p>
              <p className="text-[10px] text-slate-450 dark:text-slate-550 max-w-[240px] mx-auto mt-1 leading-normal">
                Upload your resume above to parse your technical background and trigger customized matching.
              </p>
            </div>
          </div>
        ) : recommendations.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl shadow-sm space-y-3">
            <p className="font-bold text-slate-700 dark:text-slate-300 text-xs">No Job Suggestions Found</p>
            <p className="text-[10px] text-slate-450 dark:text-slate-550 max-w-[240px] mx-auto mt-1 leading-normal">
              We couldn't find any positions matching your extracted skills right now.
            </p>
          </div>
        ) : (
          <div className="space-y-6 text-left">
            {recommendations.map((job) => (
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

export default ResumeAnalysis;
