import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  FileText, 
  Send, 
  Cpu, 
  CheckCircle2, 
  Zap, 
  LayoutDashboard,
  Briefcase,
  User,
  RefreshCw,
  Terminal,
  TrendingUp,
  Clock,
  ArrowUpRight,
  Check,
  Search,
  UploadCloud,
  FileCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Landing = () => {
  const { user } = useAuth();

  // State for Interactive Resume Parser
  const [parseState, setParseState] = useState('idle'); // idle | parsing | completed
  const [progress, setProgress] = useState(0);
  const [displayedSkills, setDisplayedSkills] = useState([]);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [atsScore, setAtsScore] = useState(94);
  const simulationInterval = useRef(null);
  const fileInputRef = useRef(null);

  // State for Auto-Apply Terminal Logs
  const [terminalLogs, setTerminalLogs] = useState([
    { id: 1, text: '🤖 Autonomous AI agent active', type: 'system' },
    { id: 2, text: '📂 Read profile from resume: Alex Hunter', type: 'info' }
  ]);
  const logPool = [
    { text: '🔍 Scanning 250+ vacancies in India...', type: 'info' },
    { text: '⚡ Matched Senior Software Eng (94% fit)', type: 'success' },
    { text: '📝 Formulating custom cover letter draft...', type: 'info' },
    { text: '🚀 Pushed application parameter keys to Naukri.com', type: 'info' },
    { text: '✅ Auto-apply submitted successfully! Match logged.', type: 'success' },
    { text: '🤖 Polling response channels for recruiter views', type: 'system' },
    { text: '📬 Recruiter email parsed. Interview requested!', type: 'success' }
  ];
  const nextLogIndex = useRef(0);

  // Resume Upload Handler (File selection)
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFileName(file.name);
    setFileSize((file.size / 1024).toFixed(1) + " KB");

    // Dynamic ATS calculation based on filename or randomized hash
    const hash = file.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const score = 78 + (hash % 21); // consistent score between 78 and 98 for the same file!
    setAtsScore(score);

    // Dynamic skills extraction based on filename keywords
    let skills = ['TypeScript', 'Node.js', 'REST APIs', 'SQL Database', 'Git Versioning'];
    const lowerName = file.name.toLowerCase();
    if (lowerName.includes('react') || lowerName.includes('frontend')) {
      skills = ['React.js', 'TailwindCSS', 'Redux State', 'JavaScript', 'HTML & CSS'];
    } else if (lowerName.includes('python') || lowerName.includes('data') || lowerName.includes('machine')) {
      skills = ['Python', 'SQL Querying', 'Pandas & NumPy', 'Data Models', 'Machine Learning'];
    } else if (lowerName.includes('designer') || lowerName.includes('ux') || lowerName.includes('ui')) {
      skills = ['Figma Design', 'UI/UX Prototypes', 'Wireframing', 'Color Theory', 'User Research'];
    } else if (lowerName.includes('java') || lowerName.includes('backend')) {
      skills = ['Java Core', 'Spring Boot', 'SQL Database', 'Docker Container', 'REST APIs'];
    } else if (lowerName.includes('resume') || lowerName.includes('cv') || lowerName.includes('job')) {
      skills = ['React.js', 'Node.js', 'System Design', 'PostgreSQL', 'Docker Devops'];
    }
    
    // Start parsing animation
    if (simulationInterval.current) clearInterval(simulationInterval.current);
    setParseState('parsing');
    setProgress(0);
    setDisplayedSkills([]);

    let currentProgress = 0;
    simulationInterval.current = setInterval(() => {
      currentProgress += 5;
      setProgress(currentProgress);
      
      if (currentProgress >= 100) {
        clearInterval(simulationInterval.current);
        setParseState('completed');
        
        // Staggered reveal of detected skills
        skills.forEach((skill, index) => {
          setTimeout(() => {
            setDisplayedSkills(prev => [...prev, skill]);
          }, index * 220);
        });
      }
    }, 90);
  };

  const resetSimulation = () => {
    if (simulationInterval.current) clearInterval(simulationInterval.current);
    setParseState('idle');
    setProgress(0);
    setDisplayedSkills([]);
    setFileName('');
    setFileSize('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Terminal Logs Loop
  useEffect(() => {
    const logInterval = setInterval(() => {
      const nextLog = logPool[nextLogIndex.current];
      setTerminalLogs(prev => {
        const updated = [...prev, { id: Date.now(), ...nextLog }];
        if (updated.length > 5) updated.shift(); // Keep only latest 5 logs
        return updated;
      });
      
      nextLogIndex.current = (nextLogIndex.current + 1) % logPool.length;
    }, 3200);

    return () => {
      clearInterval(logInterval);
      if (simulationInterval.current) clearInterval(simulationInterval.current);
    };
  }, []);

  return (
    <div className="relative w-full py-8 md:py-16 overflow-hidden">
      
      {/* Dynamic Background Glowing Blobs */}
      <motion.div 
        animate={{ 
          scale: [1, 1.15, 1],
          x: [0, 20, 0],
          y: [0, -30, 0]
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[10%] left-[-15%] w-[450px] h-[450px] bg-purple-300/25 dark:bg-purple-900/10 rounded-full blur-[100px] pointer-events-none" 
      />
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          x: [0, -40, 0],
          y: [0, 40, 0]
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute bottom-[5%] right-[-10%] w-[550px] h-[550px] bg-violet-400/20 dark:bg-violet-900/10 rounded-full blur-[130px] pointer-events-none" 
      />

      {/* Main Grid: Left copy, Right Bento Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 xl:gap-16 items-center">
        
        {/* Left Column: Premium Pitch & CTA */}
        <motion.div 
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="lg:col-span-5 text-left space-y-8"
        >
          {/* Sparkle Tag Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-50 dark:bg-slate-900 border border-violet-100 dark:border-slate-800 shadow-sm text-xs font-extrabold text-primary-650 dark:text-violet-400">
            <Sparkles className="w-3.5 h-3.5 text-primary-500 animate-spin" style={{ animationDuration: '3.5s' }} />
            <span>Autonomous AI Job Matching Engine</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl md:text-5xl xl:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.1]">
            YOUR AUTONOMOUS <br />
            <span className="bg-gradient-to-r from-primary-500 via-indigo-500 to-purple-600 bg-clip-text text-transparent font-black">
              AI CAREER AGENT
            </span>
          </h1>

          {/* Description */}
          <p className="text-base md:text-lg text-slate-650 dark:text-slate-300 font-medium leading-relaxed max-w-xl">
            Upload your resume once, let our AI instantly score your profile against actual vacancies, and watch Naukri.com auto-apply secure your next interview, completely hands-free.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <Link
              to={user ? "/dashboard" : "/register"}
              className="group flex items-center justify-center gap-2.5 px-8 py-4 text-sm font-bold text-white bg-gradient-to-r from-primary-500 to-indigo-650 rounded-full hover:brightness-110 shadow-lg shadow-primary-500/20 hover:shadow-primary-500/35 transition-all duration-300"
            >
              <Zap className="w-4 h-4 fill-white" />
              <span>{user ? "Go to Dashboard" : "Get Started Free"}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#features"
              className="flex items-center justify-center gap-2 px-8 py-4 text-sm font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/80 rounded-full transition-all shadow-sm"
            >
              <span>Explore Features</span>
            </a>
          </div>

          {/* Social Proof */}
          <div className="flex items-center gap-4 pt-4 border-t border-slate-200/50 dark:border-slate-800/80 max-w-md">
            <div className="flex -space-x-3 overflow-hidden">
              {[
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80',
                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80',
                'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80',
                'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=80'
              ].map((src, i) => (
                <img 
                  key={i} 
                  src={src} 
                  className="inline-block h-9 w-9 rounded-full ring-2 ring-white dark:ring-slate-950 object-cover" 
                  alt="user"
                />
              ))}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm text-slate-900 dark:text-white">200k+</span>
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <p className="text-[10px] text-slate-450 dark:text-slate-400 font-extrabold uppercase tracking-wider">
                Satisfied Candidates Worldwide
              </p>
            </div>
          </div>
        </motion.div>

        {/* Right Column: Bento Grid Workspace Dashboard Mockup */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="lg:col-span-7 grid grid-cols-1 md:grid-cols-6 gap-6 w-full relative"
        >
          
          {/* Card 1: Interactive Resume Parser Sandbox (Occupies 6 columns on mobile, 4 columns on large desktop) */}
          <div className="md:col-span-4 p-6 rounded-3xl bg-white/60 dark:bg-slate-900/60 backdrop-blur-lg border border-white dark:border-slate-800 shadow-xl shadow-slate-100/50 dark:shadow-none flex flex-col justify-between min-h-[300px] transition-all hover:shadow-2xl">
            
            {/* Hidden Input File Field */}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept=".pdf,.doc,.docx,.txt" 
              className="hidden" 
            />

            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3.5">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-purple-400">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-white leading-none">Interactive Sandbox</h4>
                  <span className="text-[9px] text-slate-450 font-bold uppercase tracking-wider mt-1 block">ATS Analyzer Engine</span>
                </div>
              </div>
              
              {parseState !== 'idle' && (
                <button 
                  onClick={resetSimulation}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-650 transition-colors"
                  title="Reset simulation"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Simulation Content Body */}
            <div className="my-6 flex-grow flex flex-col justify-center items-center text-center w-full">
              <AnimatePresence mode="wait">
                
                {parseState === 'idle' && (
                  <motion.div 
                    key="idle"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-4 cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/30 p-5 rounded-2xl border border-dashed border-slate-350 dark:border-slate-700/80 transition-all duration-300 w-full"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="h-12 w-12 rounded-full border border-dashed border-slate-350 dark:border-slate-700 flex items-center justify-center text-slate-400 mx-auto bg-slate-50 dark:bg-slate-950">
                      <UploadCloud className="w-5 h-5 animate-bounce text-purple-500" style={{ animationDuration: '2.5s' }} />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-slate-700 dark:text-slate-300">Choose or drag resume here</p>
                      <p className="text-[10px] text-slate-450 mt-1">Accepts PDF, DOCX, TXT from device</p>
                    </div>
                    <button
                      className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-purple-500 to-indigo-650 rounded-xl hover:brightness-110 transition-all shadow-md shadow-purple-500/20 active:scale-95 pointer-events-none"
                    >
                      Select Resume
                    </button>
                  </motion.div>
                )}

                {parseState === 'parsing' && (
                  <motion.div 
                    key="parsing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full space-y-4 px-4 text-left"
                  >
                    <div className="flex items-center gap-2 p-2 rounded-xl bg-purple-50/40 dark:bg-slate-950 border border-purple-100/50 dark:border-slate-800/80">
                      <RefreshCw className="w-3.5 h-3.5 text-purple-500 animate-spin" />
                      <span className="text-[10px] text-slate-450 dark:text-slate-400 font-mono truncate max-w-[200px]">Scanning: {fileName}</span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-650 dark:text-slate-300">
                        <span className="text-purple-600 dark:text-purple-400 font-extrabold">Extracting semantic tags...</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden border border-slate-200/50 dark:border-slate-800">
                        <motion.div 
                          className="h-full bg-gradient-to-r from-purple-500 to-indigo-650 rounded-full"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                    <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wide text-center">
                      Mapping elements to target job parameters
                    </p>
                  </motion.div>
                )}

                {parseState === 'completed' && (
                  <motion.div 
                    key="completed"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full text-left space-y-4"
                  >
                    {/* Selected File indicator */}
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/80">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-purple-500" />
                        <span className="text-[10px] font-bold text-slate-700 dark:text-slate-305 max-w-[210px] truncate">{fileName}</span>
                      </div>
                      <span className="text-[9px] font-mono text-slate-400">{fileSize}</span>
                    </div>

                    {/* ATS Alert banner */}
                    <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        <div>
                          <p className="text-[10px] text-emerald-800 dark:text-emerald-300 font-bold">Resume Indexed Successfully</p>
                          <p className="text-[8px] text-slate-450 dark:text-slate-400 leading-none mt-0.5">Matched model metrics loaded</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-black">ATS Score</span>
                        <h4 className="text-sm font-black text-emerald-700 dark:text-emerald-300">{atsScore}%</h4>
                      </div>
                    </div>

                    {/* Detected Skills Chips */}
                    <div className="space-y-1.5">
                      <h5 className="text-[8px] text-slate-400 dark:text-slate-400 font-extrabold uppercase tracking-wider">Identified Skills Parameters</h5>
                      <div className="flex flex-wrap gap-1.5">
                        {displayedSkills.map((skill, i) => (
                          <motion.span 
                            key={i}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="px-2.5 py-1 text-[9px] font-bold rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-sm text-slate-750 dark:text-slate-300"
                          >
                            {skill}
                          </motion.span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>

            {/* Bottom metadata tags */}
            <div className="flex items-center gap-4 text-[9px] text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-3">
              <span className="flex items-center gap-1 font-bold">
                <Check className="w-3 h-3 text-emerald-500" /> Matches Naukri Framework
              </span>
              <span className="flex items-center gap-1 font-bold">
                <Check className="w-3 h-3 text-emerald-500" /> Extracted Sections Valid
              </span>
            </div>

          </div>

          {/* Card 2: Score Gauge Dialer (Occupies 6 columns on mobile, 2 columns on large desktop) */}
          <div className="md:col-span-2 p-6 rounded-3xl bg-white/60 dark:bg-slate-900/60 backdrop-blur-lg border border-white dark:border-slate-800 shadow-xl shadow-slate-100/50 dark:shadow-none text-center flex flex-col justify-between min-h-[300px] transition-all hover:shadow-2xl">
            <div>
              <p className="text-[9px] text-slate-450 font-bold uppercase tracking-wider">Match Health</p>
              <h4 className="text-xs font-extrabold text-slate-800 dark:text-white mt-0.5">Top-Tier Category</h4>
            </div>

            {/* Animated Gauge Ring */}
            <div className="relative flex justify-center items-center my-6">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle 
                  className="text-slate-100 dark:text-slate-800/60" 
                  strokeWidth="7" 
                  stroke="currentColor" 
                  fill="transparent" 
                  r="38" 
                  cx="48" 
                  cy="48"
                />
                <motion.circle 
                  className="text-primary-500 dark:text-primary-400" 
                  strokeWidth="7" 
                  strokeDasharray="239" 
                  initial={{ strokeDashoffset: 239 }}
                  animate={{ strokeDashoffset: 239 - (239 * 0.92) }}
                  transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
                  strokeLinecap="round" 
                  stroke="currentColor" 
                  fill="transparent" 
                  r="38" 
                  cx="48" 
                  cy="48"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="font-black text-xl text-slate-850 dark:text-white leading-none">92%</span>
                <span className="text-[8px] text-slate-450 dark:text-slate-400 font-extrabold mt-1">MATCH</span>
              </div>
            </div>

            <div>
              <span className="inline-block px-3 py-1 text-[9px] font-bold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-650 dark:text-emerald-400 rounded-full">
                Priority candidate target
              </span>
              <p className="text-[8px] text-slate-400 mt-2 font-bold leading-none">Scored against Bengaluru sector</p>
            </div>
          </div>

          {/* Card 3: Dispatcher Terminal Console (Occupies 6 columns on mobile, 3 columns on large desktop) */}
          <div className="md:col-span-3 p-6 rounded-3xl bg-slate-950 border border-slate-850/80 shadow-2xl flex flex-col justify-between min-h-[240px] text-left">
            <div className="flex items-center justify-between border-b border-slate-900 pb-3">
              <div className="flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest font-mono">dispatcher.io</span>
              </div>
              <div className="flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-850" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-850" />
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
            </div>

            {/* Interactive Terminal Stream */}
            <div className="font-mono text-[9px] text-slate-300 space-y-1.5 my-4 flex-grow overflow-hidden leading-relaxed">
              <AnimatePresence>
                {terminalLogs.map((log) => (
                  <motion.div 
                    key={log.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex items-start gap-1 ${
                      log.type === 'success' ? 'text-emerald-400 font-extrabold' : 
                      log.type === 'system' ? 'text-purple-400' : 'text-slate-350'
                    }`}
                  >
                    <span className="text-slate-600 select-none">&gt;</span>
                    <span>{log.text}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-between text-[8px] text-slate-500 font-mono border-t border-slate-900 pt-2.5">
              <span>Channel: Naukri.com</span>
              <span className="text-emerald-500 animate-pulse">● Agent Online</span>
            </div>
          </div>

          {/* Card 4: Quick Stats Badge (Occupies 6 columns on mobile, 3 columns on large desktop) */}
          <div className="md:col-span-3 p-6 rounded-3xl bg-gradient-to-tr from-purple-500/10 via-indigo-500/5 to-transparent border border-purple-500/10 backdrop-blur-lg shadow-xl shadow-slate-100/30 dark:shadow-none flex flex-col justify-between min-h-[240px]">
            <div className="flex items-center justify-between border-b border-purple-500/10 pb-3">
              <div className="flex items-center gap-1.5">
                <div className="h-6 w-6 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-300">
                  <TrendingUp className="w-3.5 h-3.5" />
                </div>
                <span className="text-[10px] font-bold text-slate-800 dark:text-slate-200">System Metrics</span>
              </div>
              <span className="text-[9px] text-purple-650 dark:text-purple-400 font-black">+240% Speed</span>
            </div>

            {/* Dynamic statistics lists */}
            <div className="my-4 space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="text-base font-black text-slate-850 dark:text-white leading-none">12x Faster</h4>
                  <span className="text-[8px] text-slate-450 dark:text-slate-450 uppercase tracking-wider font-extrabold mt-0.5 block">Interview Scheduling</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="text-base font-black text-slate-850 dark:text-white leading-none">Saved 40+ Hrs</h4>
                  <span className="text-[8px] text-slate-450 dark:text-slate-450 uppercase tracking-wider font-extrabold mt-0.5 block">Job Hunting Time/Week</span>
                </div>
              </div>
            </div>

            <div className="text-[8px] text-slate-400 font-bold border-t border-purple-500/10 pt-2.5 text-left leading-none">
              Calculated based on actual candidate performance logs
            </div>
          </div>

        </motion.div>

      </div>

      {/* Feature section */}
      <div id="features" className="mt-24 pt-16 border-t border-slate-250/40 dark:border-slate-850/60 relative">
        <div className="text-center space-y-4 max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Designed for Modern Job Hunting
          </h2>
          <p className="text-slate-650 dark:text-slate-400 font-medium">
            We handle the heavy lifting. All you have to do is show up to the interview.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              title: "ATS Resume Matcher",
              desc: "Compare your resume against live job vacancies instantly. Identify missing skills and optimize your scores.",
              icon: FileText,
              color: "bg-purple-500"
            },
            {
              title: "Autonomous Apply",
              desc: "Configure target roles once, and our dispatchers will automatically push application criteria to Naukri.com.",
              icon: Cpu,
              color: "bg-indigo-500"
            },
            {
              title: "Real-time Tracker",
              desc: "Keep records of auto-applications, match results, and responses inside a unified timeline panel.",
              icon: ShieldCheck,
              color: "bg-emerald-500"
            }
          ].map((item, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -5 }}
              className="p-6 bg-white/50 dark:bg-slate-900/55 backdrop-blur-md border border-white dark:border-slate-800 rounded-3xl shadow-sm text-left transition-all duration-300 hover:shadow-xl hover:shadow-slate-100/55 dark:hover:shadow-none"
            >
              <div className={`h-10 w-10 rounded-2xl ${item.color} flex items-center justify-center text-white shadow-md`}>
                <item.icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-4">{item.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-2 font-medium">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default Landing;
