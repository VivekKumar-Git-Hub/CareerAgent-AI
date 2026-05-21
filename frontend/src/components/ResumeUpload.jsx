import React, { useState, useRef } from 'react';
import axios from 'axios';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ResumeUpload = ({ onUploadSuccess }) => {
  const { updateSkills } = useAuth();
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef(null);

  // Drag over handler
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Drop handler
  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  // Input change handler
  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  // Helper to validate and upload the PDF file
  const handleFile = async (file) => {
    setError('');
    setSuccess('');
    setFileName('');

    // Ensure file is PDF
    if (file.type !== 'application/pdf') {
      setError('Invalid file type! Please upload a PDF file only.');
      return;
    }

    // Limit to 5MB
    if (file.size > 5 * 1024 * 1024) {
      setError('File size too large! Please upload a PDF under 5MB.');
      return;
    }

    setFileName(file.name);
    setUploading(true);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      // POST form data containing file to backend
      const res = await axios.post('/api/resume/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (res.data.success) {
        setSuccess('Resume parsed and skills extracted successfully!');
        
        // Update user skills in global Auth Context
        const extractedSkills = res.data.data.skills;
        updateSkills(extractedSkills);
        
        // Notify parent component (Dashboard) to reload jobs list
        if (onUploadSuccess) {
          onUploadSuccess(extractedSkills);
        }
      }
    } catch (err) {
      console.error('Upload Error:', err.response?.data?.message || err.message);
      setError(err.response?.data?.message || 'Failed to upload and parse resume. Please check the PDF content.');
    } finally {
      setUploading(false);
    }
  };

  // Trigger file dialog
  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="w-full">
      <div 
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={onButtonClick}
        className={`relative w-full border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 ${
          dragActive 
            ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-950/10 shadow-lg shadow-primary-500/5' 
            : 'border-slate-300 dark:border-slate-800 bg-white dark:bg-darkBg-card hover:border-primary-400 dark:hover:border-slate-700'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf"
          onChange={handleChange}
        />

        {/* Dynamic Display States */}
        {uploading ? (
          <div className="space-y-4 py-4">
            <RefreshCw className="w-12 h-12 text-primary-500 animate-spin mx-auto" />
            <div>
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                Parsing Resume Text...
              </p>
              <p className="text-xs text-slate-400 mt-1 truncate max-w-xs mx-auto">
                {fileName}
              </p>
            </div>
            <div className="w-48 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mx-auto">
              <div className="bg-primary-500 h-full rounded-full animate-[shimmer_1.5s_infinite]" style={{ width: '60%' }}></div>
            </div>
          </div>
        ) : success ? (
          <div className="space-y-3 py-2">
            <div className="h-12 w-12 rounded-full bg-green-50 dark:bg-green-950/20 flex items-center justify-center mx-auto text-green-500 border border-green-200 dark:border-green-900/50">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-green-600 dark:text-green-400 text-sm">
                Success!
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Extracted skills are stored and matching jobs are updated.
              </p>
              <p className="text-[10px] bg-slate-150 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold px-2 py-0.5 rounded mt-3 inline-block">
                {fileName}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="h-12 w-12 rounded-xl bg-primary-50 dark:bg-slate-900 flex items-center justify-center mx-auto text-primary-500 border border-primary-100 dark:border-slate-800 shadow-sm">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">
                Drag & Drop PDF Resume
              </p>
              <p className="text-xs text-slate-400 mt-1.5">
                or <span className="text-primary-600 dark:text-primary-400 font-bold hover:underline">browse files</span> from your computer
              </p>
            </div>
            <p className="text-[10px] text-slate-400 bg-slate-50 dark:bg-slate-900 px-3 py-1 rounded-full border border-slate-100 dark:border-slate-850">
              Supports PDF formats only (Max 5MB)
            </p>
          </div>
        )}

        {/* Local Error Alert */}
        {error && (
          <div className="absolute bottom-2 left-2 right-2 p-2 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 flex items-center justify-center gap-1.5 text-[10px] text-red-600 dark:text-red-400 animate-shake">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeUpload;
