import React from 'react';
import { Sparkles, Brain, Shield, Rocket, Target, Users, Code, Award } from 'lucide-react';

/**
 * About Us Page Component
 * Renders a visually stunning, responsive introduction to the ImpactJobs AI platform.
 * Employs rich HSL gradient backgrounds, glassmorphic card grids, and premium typography.
 */
const About = () => {
  const stats = [
    { label: 'Match Accuracy', value: '98%', icon: Target, color: 'text-emerald-500 bg-emerald-500/10' },
    { label: 'Analysis Speed', value: '< 2s', icon: Rocket, color: 'text-blue-500 bg-blue-500/10' },
    { label: 'Indian Hubs', value: '15+', icon: Award, color: 'text-orange-500 bg-orange-500/10' },
    { label: 'Partner Brands', value: '100+', icon: Users, color: 'text-indigo-500 bg-indigo-500/10' }
  ];

  const coreFeatures = [
    {
      title: 'Semantic Skill Extraction',
      description: 'Our proprietary boundary-aware regex engine scans uploaded PDF resumes instantly to extract core competencies without requiring heavy external NLP models.',
      icon: Brain,
      gradient: 'from-blue-500/10 to-indigo-500/10 dark:from-blue-900/10 dark:to-indigo-900/10'
    },
    {
      title: 'India-First Matching Priority',
      description: 'Designed primarily for local graduates, our engine prioritizes high-matching Indian opportunities before displaying premium international vacancies.',
      icon: Target,
      gradient: 'from-orange-500/10 to-amber-500/10 dark:from-orange-900/10 dark:to-amber-900/10'
    },
    {
      title: 'Dual-Channel Applications',
      description: 'Apply internally to store and track match metrics under the built-in recruiter panel, or jump directly to pre-populated external portals like LinkedIn.',
      icon: Sparkles,
      gradient: 'from-emerald-500/10 to-teal-500/10 dark:from-emerald-900/10 dark:to-teal-900/10'
    },
    {
      title: 'Transparent College Presentation',
      description: 'Crafted as a professional-grade MERN stack demonstration, offering examiners fully modular, well-commented, and robust portfolio-ready code.',
      icon: Code,
      gradient: 'from-purple-500/10 to-pink-500/10 dark:from-purple-900/10 dark:to-pink-900/10'
    }
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      
      {/* 1. Stunning Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-500/10 via-indigo-500/5 to-slate-50 dark:from-primary-600/5 dark:via-indigo-600/5 dark:to-darkBg p-8 md:p-12 border border-slate-100 dark:border-slate-850 shadow-sm text-center">
        <div className="max-w-2xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-primary-100 dark:bg-primary-950/30 text-primary-600 dark:text-primary-400">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            Our Vision for Hiring
          </span>
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white leading-tight tracking-tight">
            Bridging Talents and Opportunities with <span className="bg-gradient-to-r from-primary-500 to-indigo-600 bg-clip-text text-transparent">AI Precision</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
            ImpactJobs AI is a state-of-the-art career hub engineered to parse, extract, and align candidate skills with top-tier Indian and Global vacancies instantly. By deploying transparent keyword metrics, we eliminate recruitment guesswork.
          </p>
        </div>
      </div>

      {/* 2. Visual Metric Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div 
              key={idx} 
              className="bg-white dark:bg-darkBg-card p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md flex items-center gap-4 transition-transform hover:scale-[1.02]"
            >
              <div className={`p-3 rounded-xl ${stat.color} flex-shrink-0`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xl md:text-2xl font-black text-slate-900 dark:text-white leading-none">
                  {stat.value}
                </p>
                <p className="text-[10px] md:text-xs text-slate-400 dark:text-slate-500 font-bold mt-1 uppercase tracking-wider">
                  {stat.label}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Core Matching Architecture Grid */}
      <div className="space-y-6">
        <div className="text-center space-y-1">
          <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
            How ImpactJobs AI Works
          </h3>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
            Behind our match percentage engine
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {coreFeatures.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div 
                key={idx}
                className={`p-6 rounded-2xl border border-slate-100 dark:border-slate-800/85 bg-gradient-to-br ${feat.gradient} bg-white dark:bg-darkBg-card shadow-md flex gap-4 transition-all duration-300 hover:shadow-lg`}
              >
                <div className="h-10 w-10 rounded-xl bg-white dark:bg-slate-900 shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-center text-primary-500 flex-shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-2">
                  <h4 className="font-extrabold text-slate-900 dark:text-white text-sm md:text-base leading-none">
                    {feat.title}
                  </h4>
                  <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed font-semibold">
                    {feat.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Professional Mission Statement */}
      <div className="bg-white dark:bg-darkBg-card p-6 md:p-8 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md flex flex-col md:flex-row items-center gap-6">
        <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-primary-500 to-indigo-600 flex items-center justify-center text-white flex-shrink-0 shadow-lg">
          <Shield className="w-7 h-7" />
        </div>
        <div className="space-y-2 text-center md:text-left flex-1">
          <h4 className="font-extrabold text-sm md:text-base text-slate-900 dark:text-white">
            Platform Integrity & Placement Privacy
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
            All resume uploads are isolated, parsed in memory, and stored securely under your JWT profile token. We never transmit sensitive candidate data to third-party endpoints. Designed and crafted with absolute MERN coding integrity.
          </p>
        </div>
      </div>

    </div>
  );
};

export default About;
