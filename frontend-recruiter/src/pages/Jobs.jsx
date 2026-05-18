import { useState } from 'react';
import UploadBox from '@/components/common/UploadBox';
import CandidateCard from '@/components/common/CandidateCard';
import CandidateDeepView from '@/components/candidates/CandidateDeepView';
import InterviewConfigModal from '@/components/interviews/InterviewConfigModal';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';


export default function Jobs() {
  const [jdFile, setJdFile] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  
  // New state for extracted data
  const [jobConfig, setJobConfig] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showDeepView, setShowDeepView] = useState(false);

  // Interview Config State
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [configCandidate, setConfigCandidate] = useState(null);

  const handleUpload = async () => {
    if (!jdFile || !resumeFile) return;

    setLoading(true);
    setMessage(null);

    const token = localStorage.getItem('access');

    try {
      // Create FormData to send files directly
      const formData = new FormData();
      formData.append('jd', jdFile);
      formData.append('resume', resumeFile);
      
      // Optional metadata - can be expanded later with UI fields
      formData.append('candidate_name', 'Extracted Candidate'); 
      formData.append('candidate_email', 'extracted@example.com');

      setMessage({ type: 'info', text: 'Uploading files and starting AI analysis...' });

      const processRes = await fetch(`${API_BASE}/ai/screening/process/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
          // Note: Do NOT set Content-Type header for FormData, 
          // fetch will set it correctly with boundary
        },
        body: formData,
      });

      // Check if response is JSON
      const processContentType = processRes.headers.get("content-type");
      if (!processContentType || !processContentType.includes("application/json")) {
        const text = await processRes.text();
        console.error("Server returned non-JSON response:", text);
        throw new Error(`AI Service Error: Server returned HTML. Check backend logs.`);
      }

      const result = await processRes.json();
      if (!processRes.ok) {
        throw new Error(result.error || 'AI analysis failed');
      }
      
      // 3. Update state with real data
      const localResumeUrl = resumeFile ? URL.createObjectURL(resumeFile) : null;
      
      setJobConfig(result.job_config);
      setAnalysisResult({
        ...result.candidate_details,
        resume_url: result.resume_url,
        local_resume_url: localResumeUrl,
        filename: resumeFile.name
      });

      setMessage({ type: 'success', text: '✅ Analysis completed successfully!' });
      
      // Clear files but keep the results visible
      setJdFile(null);
      setResumeFile(null);

    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCandidate = (updatedData) => {
    setAnalysisResult(prev => ({ ...prev, ...updatedData }));
  };

  const handleOpenConfig = (candidate) => {
    setConfigCandidate(candidate);
    setIsConfigOpen(true);
  };

  const handleConfirmConfig = async (config, shouldSend) => {
    setIsConfigOpen(false);
    if (!shouldSend) {
      setMessage({ type: 'success', text: 'Interview configuration saved successfully.' });
      return;
    }

    // Call Invite API
    setLoading(true);
    const token = localStorage.getItem('access');
    try {
      const res = await fetch(`${API_BASE}/interviews/invite/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          email: configCandidate.email,
          name: configCandidate.name,
          job_title: jobConfig?.title,
          interview_type: config.interview_type,
          difficulty: config.difficulty,
          duration: config.duration,
          config: config // Extra flags like camera, mic, etc.
        }),
      });

      if (res.ok) {
        setMessage({ type: 'success', text: `✅ Interview link sent to ${configCandidate.email}` });
        // Update local candidate state if needed
        handleUpdateCandidate({ status: 'Interview Pending' });
      } else {
        const data = await res.json();
        throw new Error(data.error || 'Failed to send invite');
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Upload Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <UploadBox 
          icon="description"
          title={jdFile ? jdFile.name : "Upload Job Description"}
          description="PDF, DOCX, or text content"
          onFileSelect={setJdFile}
        />
        <UploadBox 
          icon="upload_file"
          title={resumeFile ? resumeFile.name : "Upload Candidate Resume"}
          description="PDF or DOCX supported"
          onFileSelect={setResumeFile}
        />
      </div>

      {message && (
        <div className={`p-4 rounded-xl text-sm font-semibold animate-in fade-in duration-300 ${message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'}`}>
          {message.text}
        </div>
      )}

      <div className="flex justify-end">
        <button 
          onClick={handleUpload}
          disabled={!jdFile || !resumeFile || loading}
          className="w-full md:w-auto bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 transition-all transform active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              Analyzing...
            </>
          ) : 'Start Screening'}
        </button>
      </div>

      {/* Job Details Section */}
      <section className={jobConfig ? 'animate-in fade-in slide-in-from-bottom-4 duration-700' : ''}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-label-uppercase text-slate-500 uppercase tracking-widest text-[11px]">Active Job Configuration</h3>
          {jobConfig && (
            <button className="text-primary text-sm font-semibold flex items-center gap-1 hover:underline">
              <span className="material-symbols-outlined text-sm">edit</span> Edit Details
            </button>
          )}
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-4 md:p-6 shadow-sm">
          {jobConfig ? (
            <>
              <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                <div className="flex items-center gap-4 w-full sm:w-auto min-w-0">
                  <div className="w-12 h-12 md:w-14 md:h-14 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 flex-shrink-0">
                    <span className="material-symbols-outlined text-2xl md:text-3xl">work</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-lg md:text-xl font-bold text-gray-900 leading-tight break-words">{jobConfig.title}</h4>
                    <p className="text-xs md:text-sm text-gray-500 mt-1 truncate">{jobConfig.department} • Full-time • Remote</p>
                  </div>
                </div>
                <div className="bg-gray-100 px-3 py-1 rounded-lg self-start shrink-0">
                  <span className="text-[10px] md:text-[11px] font-bold text-gray-500 uppercase tracking-widest">EXTRACTED</span>
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">REQUIRED SKILLS & STACK</p>
                <div className="flex flex-wrap gap-2">
                  {jobConfig.skills.map(skill => (
                    <span key={skill} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold border border-blue-100">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <span className="material-symbols-outlined text-4xl mb-2">info</span>
              <p>Upload a JD to see configuration</p>
            </div>
          )}
        </div>
      </section>

      {/* Analysis Result */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">Analysis Result</h3>
          {analysisResult && <span className="text-xs text-gray-400">Processed Just Now</span>}
        </div>
        
        {analysisResult ? (
          <CandidateCard 
            candidate={analysisResult} 
            jobTitle={jobConfig?.title} 
            onViewFullReport={() => setShowDeepView(true)}
            onUpdateCandidate={handleUpdateCandidate}
            onSchedule={() => handleOpenConfig(analysisResult)}
          />
        ) : (
          <div className="bg-gray-50 border border-dashed border-gray-200 rounded-xl p-12 text-center text-gray-400">
            <p>Upload files and click "Start Screening" to analyze candidate match.</p>
          </div>
        )}
      </section>

      <InterviewConfigModal 
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        onConfirm={handleConfirmConfig}
        candidateName={configCandidate?.name}
      />

      <CandidateDeepView 
        isOpen={showDeepView}
        onClose={() => setShowDeepView(false)}
        candidate={analysisResult} 
        jobConfig={jobConfig}
        onUpdateCandidate={handleUpdateCandidate}
        onSchedule={() => handleOpenConfig(analysisResult)}
        onReject={() => {
           setShowDeepView(false);
           setAnalysisResult(null);
           setMessage({ type: 'info', text: 'Candidate rejected and removed from current view.' });
        }}
      />
    </div>
  );
}
