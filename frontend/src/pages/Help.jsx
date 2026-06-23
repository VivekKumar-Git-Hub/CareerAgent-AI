import React, { useState } from 'react';
import { 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  FileText, 
  Key, 
  TrendingUp, 
  Sparkles,
  MessageSquare,
  LifeBuoy
} from 'lucide-react';

/**
 * Help & FAQ Page Component
 * Renders a state-of-the-art interactive Help Center:
 *  - Collapsible FAQ Accordion for platform workflows
 *  - Categorized support pathway cards for Resume, Auth, and Recommendation troubleshooting
 *  - Modern responsive card layout utilizing HSL glassmorphism styling
 */
const Help = () => {
  const [openIndex, setOpenIndex] = useState(null);

  // FAQ dataset
  const faqs = [
    {
      question: 'How to upload my resume?',
      answer: 'Navigate to your main Dashboard. On the left column, you will find the "Resume Analysis" card. Drag and drop your PDF resume into the dotted upload area, or click to select the file from your computer. Our backend parses the text instantly and updates your skill list.'
    },
    {
      question: 'How does the AI matching percentage work?',
      answer: 'The system computes your match score based on a rule-based intersection engine. It extracts skills from your parsed resume text using case-insensitive regex boundaries and compares them to the recruiter\'s required job skills. The match is calculated as: (Matched Skills / Required Skills) * 100%.'
    },
    {
      question: 'How do I apply internally for jobs?',
      answer: 'Simply click the green "Apply Internally" button on any job card. The platform logs your application under our MongoDB compound unique index (blocking duplicate submissions) and generates immediate AI recruiter feedback detailing exactly why your profile fits the role.'
    },
    {
      question: 'How do I save/bookmark jobs?',
      answer: 'Click the bookmark icon located on the top right of any job card. It instantly saves the vacancy to your profile. You can access all saved opportunities at any time by clicking the "Saved Jobs" link in the navigation sidebar.'
    }
  ];

  // Support pathway cards
  const supportCards = [
    {
      title: 'Resume & Skill Issues',
      description: 'PDF parse empty or skills not showing? Ensure your uploaded PDF is a digital text document (not a scanned image or photo). If needed, reset your resume in the Profile tab and upload a fresh version.',
      icon: FileText,
      color: 'text-amber-500 bg-amber-500/10'
    },
    {
      title: 'Authentication & Session Issues',
      description: 'Having issues staying logged in? We protect resources using secure JSON Web Tokens (JWT) stored in your browser. If you get authentication errors, simply log out and sign back in to refresh your token.',
      icon: Key,
      color: 'text-blue-500 bg-blue-500/10'
    },
    {
      title: 'Job Recommendation Details',
      description: 'Want higher match percentages? The recommendation sorter uses India-First routing to prioritize local opportunities first. Ensure your PDF has high-value terms like React, JavaScript, Node.js, Express, or SQL.',
      icon: TrendingUp,
      color: 'text-emerald-500 bg-emerald-500/10'
    }
  ];

  // Toggle FAQ Accordion
  const toggleFaq = (index) => {
    setOpenIndex(prevIndex => prevIndex === index ? null : index);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-primary-500/10 to-indigo-500/10 dark:from-primary-600/5 dark:to-indigo-600/5 p-6 md:p-8 rounded-2xl border border-slate-100 dark:border-slate-850 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white leading-none tracking-tight">
            Help Center & Support 💡
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1">
            Find immediate answers to platform operations or browse our categorized troubleshooting boards.
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm font-bold text-xs text-primary-500">
          <LifeBuoy className="w-4 h-4 animate-spin" />
          <span>Support Desk Live</span>
        </div>
      </div>

      {/* 2. Interactive FAQ Accordion Section */}
      <div className="bg-white dark:bg-darkBg-card p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md space-y-5">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-primary-500" />
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
            Frequently Asked Questions (FAQ)
          </h3>
        </div>

        {/* Collapsible Items Map */}
        <div className="space-y-3.5 pt-1">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div 
                key={idx}
                className="border border-slate-100 dark:border-slate-850 rounded-xl overflow-hidden bg-slate-50/50 dark:bg-slate-900/10 transition-all duration-300"
              >
                {/* Accordion Trigger */}
                <button
                  onClick={() => toggleFaq(idx)}
                  className="flex items-center justify-between w-full px-5 py-4 text-xs md:text-sm font-bold text-slate-750 dark:text-slate-200 text-left hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors"
                >
                  <span>{faq.question}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-primary-500" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>

                {/* Transition Accordion Drawer */}
                <div
                  className={`grid transition-all duration-300 ease-in-out ${
                    isOpen ? 'grid-rows-[1fr] border-t border-slate-100 dark:border-slate-850 opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="p-5 text-xs text-slate-550 dark:text-slate-400 leading-relaxed font-semibold">
                      {faq.answer}
                    </p>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Responsive Support pathway cards */}
      <div className="space-y-5">
        <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-center">
          Troubleshooting & Support Pathways
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {supportCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div 
                key={idx}
                className="bg-white dark:bg-darkBg-card p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
              >
                <div className="space-y-3.5">
                  <div className={`p-2.5 rounded-xl ${card.color} inline-flex flex-shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="font-extrabold text-slate-900 dark:text-white text-xs md:text-sm">
                      {card.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                      {card.description}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-850 flex justify-between items-center text-[10px] uppercase font-bold tracking-wider">
                  <span className="text-slate-400">Diagnosis:</span>
                  <span className="text-primary-500 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-yellow-500" />
                    Verified Fix
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Quick Help Footer Contact Link */}
      <div className="bg-white dark:bg-darkBg-card p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md text-center space-y-3">
        <div className="h-10 w-10 rounded-full bg-primary-500/10 text-primary-500 flex items-center justify-center mx-auto shadow-sm">
          <MessageSquare className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <p className="font-extrabold text-xs text-slate-850 dark:text-slate-200">
            Still need custom assistance?
          </p>
          <p className="text-[11px] text-slate-400 font-semibold leading-relaxed">
            If your support topic is not listed above, click below to open a direct support ticket.
          </p>
        </div>
        <div className="pt-2">
          <a
            href="#contact"
            className="inline-flex px-4 py-2 rounded-xl text-xs font-bold text-white bg-primary-500 hover:bg-primary-600 transition-colors shadow-md shadow-primary-500/10"
          >
            Open Support Ticket
          </a>
        </div>
      </div>

    </div>
  );
};

export default Help;
