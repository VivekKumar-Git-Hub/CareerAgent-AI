import React, { useState } from 'react';
import axios from 'axios';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Linkedin, 
  Github, 
  Twitter, 
  Send, 
  CheckCircle, 
  AlertTriangle,
  Loader2,
  Building
} from 'lucide-react';

/**
 * Contact Page Component
 * Implements the support contact ticketing form with MongoDB tracking:
 *  - Full name, Email, Subject, Message form inputs with validation
 *  - Inline loading states & success overlays
 *  - Direct integration with backend API: POST /api/contact
 *  - Detailed Vadodara Head Office contact cards & timing details
 *  - Integrated Google Maps Iframe
 */
const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Contact info dataset
  const contactDetails = [
    { label: 'Support Email', value: 'support@impactjobs.ai', href: 'mailto:support@impactjobs.ai', icon: Mail, color: 'text-blue-500 bg-blue-500/10' },
    { label: 'Phone Helpline', value: '+91-9876543210', href: 'tel:+919876543210', icon: Phone, color: 'text-emerald-500 bg-emerald-500/10' }
  ];

  // Timing cards dataset
  const officeHours = [
    { days: 'Monday - Friday', hours: '09:00 AM - 06:00 PM', status: 'Open' },
    { days: 'Saturday', hours: '10:00 AM - 04:00 PM', status: 'Half Day' }
  ];

  // ==========================================
  // 🔌 Contact Form Handler
  // ==========================================
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    const { name, email, subject, message } = formData;

    // Frontend validation
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError('All fields are required. Please populate all support inputs.');
      return;
    }

    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please provide a valid email address.');
      return;
    }

    setLoading(true);

    try {
      // POST payload directly to backend API
      const res = await axios.post('/api/contact', formData);
      if (res.data.success) {
        setSuccess(true);
        // Clear form inputs
        setFormData({
          name: '',
          email: '',
          subject: '',
          message: ''
        });
      }
    } catch (err) {
      console.error('Contact submit error:', err.response?.data?.message || err.message);
      setError(err.response?.data?.message || 'Failed to transmit message. Please verify server connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div className="bg-gradient-to-r from-primary-500/10 to-indigo-500/10 dark:from-primary-600/5 dark:to-indigo-600/5 p-6 md:p-8 rounded-2xl border border-slate-100 dark:border-slate-850">
        <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white leading-none tracking-tight">
          Support & Contact Center 🤝
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1.5 leading-snug">
          Have an issue with your resume parse or want to know more about hiring? Drop us a query. All messages are stored securely in MongoDB.
        </p>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Contact Ticketing Form (7 Span) */}
        <div className="lg:col-span-7 bg-white dark:bg-darkBg-card p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              Send Support Message
            </h3>
            <p className="text-[11px] text-slate-400 leading-none">
              All queries are routed directly to our Vadodara Head Office recruiter desk.
            </p>
          </div>

          {/* Form Action Feedback */}
          {success && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 flex items-start gap-3 text-xs text-emerald-800 dark:text-emerald-400">
              <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-500 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-extrabold">Support Message Logged in Database!</p>
                <p className="text-slate-650 dark:text-slate-400 leading-normal">
                  Thank you! Your ticket was successfully saved in MongoDB. An support executive will review your skill requirements and follow up.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/45 flex items-start gap-3 text-xs text-red-800 dark:text-red-400">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-500 flex-shrink-0 mt-0.5" />
              <p className="font-semibold">{error}</p>
            </div>
          )}

          {/* Ticket Input Fields */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                <input 
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Vivek Kumar"
                  disabled={loading}
                  className="block w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50"
                />
              </div>
              
              {/* Email Address */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                <input 
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="e.g. vivek@example.com"
                  disabled={loading}
                  className="block w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50"
                />
              </div>
            </div>

            {/* Subject */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Subject</label>
              <input 
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                placeholder="e.g. Skill match analysis request or PDF parsing issue"
                disabled={loading}
                className="block w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50"
              />
            </div>

            {/* Message Body */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Detailed Message</label>
              <textarea 
                rows="5"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                placeholder="Write the details of your inquiry or help needed here..."
                disabled={loading}
                className="block w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-850 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50 resize-none"
              ></textarea>
            </div>

            {/* Submit Trigger */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-primary-500 to-indigo-600 hover:from-primary-600 hover:to-indigo-700 shadow-md shadow-primary-500/10 flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 disabled:hover:scale-100"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting Ticket...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Submit Support Request
                </>
              )}
            </button>

          </form>
        </div>

        {/* RIGHT COLUMN: Contact info, Map, and timings (5 Span) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Section: Support Details */}
          <div className="bg-white dark:bg-darkBg-card p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md space-y-4">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              Direct Channels
            </h3>
            <div className="space-y-3">
              {contactDetails.map((detail, idx) => {
                const Icon = detail.icon;
                return (
                  <a 
                    key={idx}
                    href={detail.href}
                    className="flex items-center gap-3.5 p-3 rounded-xl border border-slate-100 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-900/20 transition-all group"
                  >
                    <div className={`p-2.5 rounded-lg ${detail.color} flex-shrink-0 group-hover:scale-105 transition-transform`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-455 font-bold uppercase tracking-wider">{detail.label}</p>
                      <p className="text-xs font-extrabold text-slate-800 dark:text-slate-200 mt-0.5">{detail.value}</p>
                    </div>
                  </a>
                );
              })}
            </div>

            {/* Social Links Row */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/50">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center mb-3">Connect With Us</p>
              <div className="flex justify-center gap-4">
                {[
                  { icon: Linkedin, url: 'https://linkedin.com', label: 'LinkedIn', color: 'hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/20' },
                  { icon: Github, url: 'https://github.com', label: 'GitHub', color: 'hover:text-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900/20 dark:hover:text-white' },
                  { icon: Twitter, url: 'https://twitter.com', label: 'Twitter/X', color: 'hover:text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-950/20' }
                ].map((social, idx) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={idx}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`p-2.5 rounded-xl border border-slate-150 dark:border-slate-800 text-slate-400 transition-all ${social.color}`}
                      title={social.label}
                    >
                      <Icon className="w-4 h-4" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section: Head Office & Timing Card */}
          <div className="bg-white dark:bg-darkBg-card p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500/10 text-orange-500 rounded-lg flex-shrink-0">
                <Building className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider leading-none">
                  Head Office
                </h3>
                <span className="text-[10px] text-slate-455 font-bold uppercase tracking-wider mt-1 block">ImpactJobs AI Pvt Ltd</span>
              </div>
            </div>

            {/* Address */}
            <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-350 bg-slate-50 dark:bg-slate-900/30 p-3 rounded-xl border border-slate-100 dark:border-slate-850 font-semibold leading-relaxed">
              <MapPin className="w-4.5 h-4.5 text-slate-450 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-slate-900 dark:text-white font-extrabold">Vadodara Center</p>
                <p>ImpactJobs AI Pvt Ltd, Gotri Road, Vadodara, Gujarat, India</p>
              </div>
            </div>

            {/* Office Timing Cards */}
            <div className="space-y-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                Office Timings
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {officeHours.map((hours, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-850 text-center space-y-1">
                    <p className="text-[9px] font-black text-slate-400 uppercase">{hours.days}</p>
                    <p className="text-[10px] font-bold text-slate-800 dark:text-slate-250 truncate">{hours.hours}</p>
                    <span className={`inline-flex px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wide leading-none ${
                      hours.status === 'Open' ? 'bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    }`}>
                      {hours.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Google Maps Iframe Integration */}
            <div className="rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800/80 h-36 relative">
              <iframe
                title="ImpactJobs AI Vadodara Office Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d118106.70014092523!2d73.10304618215682!3d22.30815598685153!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1m3!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="filter dark:invert dark:hue-rotate-180"
              ></iframe>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Contact;
