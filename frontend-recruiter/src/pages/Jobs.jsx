import { useState } from 'react';
import { 
  EmptyCard, 
  SelectedCard, 
  LoadingCard, 
  JDSuccessCard, 
  ResumeSuccessCard 
} from '@/components/candidates/AIUploadCard';
import CandidateCard from '@/components/common/CandidateCard';
import CandidateDeepView from '@/components/candidates/CandidateDeepView';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export default function Jobs() {
  const [activeTab, setActiveTab] = useState('screen'); // 'screen' or 'pipeline'
  const [jdFile, setJdFile] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  
  // New state for extracted data
  const [jobConfig, setJobConfig] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showDeepView, setShowDeepView] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [previewFile, setPreviewFile] = useState(null);

  // Scheduling state for loading indicator
  const [schedulingCandidateId, setSchedulingCandidateId] = useState(null);

  // Screened list from LocalStorage or seed data
  const [screenedList, setScreenedList] = useState(() => {
    const saved = localStorage.getItem('screened_candidates');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [
      {
        id: 'mock-1',
        name: 'Sarah Jenkins',
        email: 'sarah.jenkins@gmail.com',
        ats_score: 92,
        screened_at: '2 hours ago',
        job_title: 'Senior UX Designer',
        highlights: ['5+ years UI/UX experience', 'Figma design system expert', 'Led rebranding for SaaS startups'],
        skills: ['Figma', 'User Research', 'Prototyping', 'Design Systems'],
        job_config: {
          title: 'Senior UX Designer',
          department: 'Design',
          skills: ['Figma', 'User Research', 'Design Systems']
        }
      },
      {
        id: 'mock-2',
        name: 'Alex Rivera',
        email: 'alex.rivera@techcorp.io',
        ats_score: 88,
        screened_at: 'Yesterday',
        job_title: 'Full-Stack Developer',
        highlights: ['Proficient in React & Node.js', 'Experience with PostgreSQL & AWS', 'Built real-time messaging apps'],
        skills: ['React.js', 'Node.js', 'PostgreSQL', 'AWS', 'WebSockets'],
        job_config: {
          title: 'Full-Stack Developer',
          department: 'Engineering',
          skills: ['React.js', 'Node.js', 'AWS']
        }
      }
    ];
  });


  const handleUpload = async () => {
    if (!jdFile || !resumeFile) return;

    setLoading(true);
    setMessage(null);

    const token = localStorage.getItem('access');

    try {
      const formData = new FormData();
      formData.append('jd', jdFile);
      formData.append('resume', resumeFile);
      formData.append('candidate_name', 'Extracted Candidate'); 
      formData.append('candidate_email', 'extracted@example.com');

      setMessage({ type: 'info', text: 'Uploading files and starting AI analysis...' });

      const processRes = await fetch(`${API_BASE}/ai/screening/process/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData,
      });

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
      
      const localResumeUrl = resumeFile ? URL.createObjectURL(resumeFile) : null;
      
      const newCand = {
        ...result.candidate_details,
        id: Date.now().toString(),
        ats_score: result.candidate_details.ats_score || 0,
        resume_url: result.resume_url,
        local_resume_url: localResumeUrl,
        filename: resumeFile.name,
        job_title: result.job_config?.title || 'Unknown Job',
        screened_at: 'Just Now',
        job_config: result.job_config
      };

      setJobConfig(result.job_config);
      setAnalysisResult(newCand);
      setSelectedCandidate(newCand);

      const updatedList = [newCand, ...screenedList];
      setScreenedList(updatedList);
      localStorage.setItem('screened_candidates', JSON.stringify(updatedList));

      setMessage({ type: 'success', text: '✅ Analysis completed successfully!' });

    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCandidate = (updatedData) => {
    if (selectedCandidate) {
      const updated = { ...selectedCandidate, ...updatedData };
      setSelectedCandidate(updated);
      
      const updatedList = screenedList.map(c => c.id === selectedCandidate.id ? updated : c);
      setScreenedList(updatedList);
      localStorage.setItem('screened_candidates', JSON.stringify(updatedList));
    }
    if (analysisResult && (!selectedCandidate || selectedCandidate.id === analysisResult.id)) {
      setAnalysisResult(prev => ({ ...prev, ...updatedData }));
    }
  };

  const handleScheduleInterview = async (candidate) => {
    if (!candidate) return;
    setSchedulingCandidateId(candidate.id);
    setMessage({ type: 'info', text: `Sending interview invite to ${candidate.name}...` });

    const token = localStorage.getItem('access');
    const defaultConfig = {
      interview_type: 'Technical Interview',
      difficulty: 'Medium',
      duration: '30 mins',
      enable_camera: true,
      enable_microphone: true,
      coding_round: false,
      screen_sharing: false,
      allow_retake: false,
      auto_submit: true
    };

    try {
      const res = await fetch(`${API_BASE}/interviews/invite/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          email: candidate.email,
          name: candidate.name,
          job_title: candidate.job_title || jobConfig?.title,
          interview_type: defaultConfig.interview_type,
          difficulty: defaultConfig.difficulty,
          duration: defaultConfig.duration,
          config: defaultConfig
        }),
      });

      if (res.ok) {
        setMessage({ type: 'success', text: `✅ Interview link sent to ${candidate.email}` });
        
        // Update both list and detail statuses
        const updatedList = screenedList.map(c => 
          c.id === candidate.id ? { ...c, status: 'Interview Pending' } : c
        );
        setScreenedList(updatedList);
        localStorage.setItem('screened_candidates', JSON.stringify(updatedList));

        if (analysisResult && analysisResult.id === candidate.id) {
          setAnalysisResult(prev => ({ ...prev, status: 'Interview Pending' }));
        }
        if (selectedCandidate && selectedCandidate.id === candidate.id) {
          setSelectedCandidate(prev => ({ ...prev, status: 'Interview Pending' }));
        }
      } else {
        const data = await res.json();
        throw new Error(data.error || 'Failed to send invite');
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSchedulingCandidateId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Tabs Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-900">Jobs & Candidates</h1>
          <p className="text-xs md:text-sm text-gray-500 mt-1">Screen resumes and manage candidates in your pipeline</p>
        </div>
        <div className="flex bg-gray-100 p-1 rounded-xl shrink-0 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('screen')}
            className={`px-4 py-2 text-xs md:text-sm font-bold rounded-lg cursor-pointer transition-all flex items-center gap-1.5 ${
              activeTab === 'screen'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">upload_file</span>
            Upload & Screen
          </button>
          <button
            onClick={() => setActiveTab('pipeline')}
            className={`px-4 py-2 text-xs md:text-sm font-bold rounded-lg cursor-pointer transition-all flex items-center gap-1.5 ${
              activeTab === 'pipeline'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">group</span>
            Screened Pipeline ({screenedList.length})
          </button>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-xl text-sm font-semibold animate-in fade-in duration-300 flex items-center justify-between gap-4 ${message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'}`}>
          <span>{message.text}</span>
          {message.type === 'success' && activeTab === 'screen' && (
            <button 
              onClick={() => setActiveTab('pipeline')}
              className="text-xs font-bold underline hover:no-underline cursor-pointer"
            >
              View in Pipeline →
            </button>
          )}
        </div>
      )}

      {activeTab === 'screen' ? (
        <div className="space-y-8 animate-in fade-in duration-300">
          {/* Upload Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Job Description Card */}
            {loading ? (
              <LoadingCard type="jd" />
            ) : analysisResult ? (
              <JDSuccessCard
                file={jdFile || { name: analysisResult.filename || "Job_Description.pdf" }}
                skills={analysisResult.job_config?.skills || jobConfig?.skills || []}
                onReplace={(file) => {
                  setJdFile(file);
                  setAnalysisResult(null);
                }}
                onRemove={() => {
                  setJdFile(null);
                  setAnalysisResult(null);
                }}
                onPreview={() => {
                  if (jdFile) {
                    setPreviewFile({
                      name: jdFile.name,
                      url: URL.createObjectURL(jdFile),
                      type: 'jd'
                    });
                  } else {
                    alert("Job description is displayed under the Active Job Configuration section below.");
                  }
                }}
              />
            ) : jdFile ? (
              <SelectedCard
                file={jdFile}
                type="jd"
                onRemove={() => setJdFile(null)}
                onReplace={setJdFile}
                disabled={loading}
              />
            ) : (
              <EmptyCard
                icon="description"
                title="Upload Job Description"
                description="PDF, DOCX, or text content"
                onFileSelect={setJdFile}
                disabled={loading}
              />
            )}

            {/* Candidate Resume Card */}
            {loading ? (
              <LoadingCard type="resume" />
            ) : analysisResult ? (
              <ResumeSuccessCard
                file={resumeFile || { name: analysisResult.filename || "Resume.pdf" }}
                candidateName={analysisResult.name}
                email={analysisResult.email}
                atsScore={analysisResult.ats_score}
                onPreview={() => {
                  if (resumeFile) {
                    setPreviewFile({
                      name: resumeFile.name,
                      url: URL.createObjectURL(resumeFile),
                      type: 'resume'
                    });
                  } else if (analysisResult.local_resume_url || analysisResult.resume_url) {
                    setPreviewFile({
                      name: analysisResult.filename || "Resume.pdf",
                      url: analysisResult.local_resume_url || analysisResult.resume_url,
                      type: 'resume'
                    });
                  } else {
                    setSelectedCandidate(analysisResult);
                    setShowDeepView(true);
                  }
                }}
                onUpdateEmail={(newEmail) => {
                  handleUpdateCandidate({ email: newEmail });
                }}
                onReplace={(file) => {
                  setResumeFile(file);
                  setAnalysisResult(null);
                }}
                onRemove={() => {
                  setResumeFile(null);
                  setAnalysisResult(null);
                }}
              />
            ) : resumeFile ? (
              <SelectedCard
                file={resumeFile}
                type="resume"
                onRemove={() => setResumeFile(null)}
                onReplace={setResumeFile}
                disabled={loading}
              />
            ) : (
              <EmptyCard
                icon="upload_file"
                title="Upload Candidate Resume"
                description="PDF or DOCX supported"
                onFileSelect={setResumeFile}
                disabled={loading}
              />
            )}
          </div>

          {/* AI EXTRACTION UX FEEDBACK BANNER */}
          {analysisResult && (
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-2xl p-4 md:p-5 shadow-sm space-y-3 relative overflow-hidden group animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <span className="material-symbols-outlined text-7xl text-emerald-950 select-none">
                  auto_awesome
                </span>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white shrink-0">
                  <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    AI successfully extracted candidate information
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Candidate details and required skills have been successfully matched.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-emerald-100/50">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                    Extracted Email
                  </span>
                  <p className="text-xs font-semibold text-slate-800 mt-0.5 truncate">
                    {analysisResult.email}
                  </p>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                    Detected Skills
                  </span>
                  <p className="text-xs font-semibold text-slate-800 mt-0.5 truncate">
                    {analysisResult.skills ? analysisResult.skills.join(", ") : "None"}
                  </p>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                    ATS Match Score
                  </span>
                  <p className="text-xs font-bold text-emerald-600 mt-0.5 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    {analysisResult.ats_score}% Match
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button 
              onClick={handleUpload}
              disabled={!jdFile || !resumeFile || loading}
              className="w-full md:w-auto bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 transition-all transform active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-blue-200 cursor-pointer"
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
                <button className="text-primary text-sm font-semibold flex items-center gap-1 hover:underline cursor-pointer">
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
                jobTitle={analysisResult.job_title} 
                onViewFullReport={() => {
                  setSelectedCandidate(analysisResult);
                  setShowDeepView(true);
                }}
                onUpdateCandidate={handleUpdateCandidate}
                onSchedule={() => handleScheduleInterview(analysisResult)}
                isScheduling={schedulingCandidateId === analysisResult.id}
              />
            ) : (
              <div className="bg-gray-50 border border-dashed border-gray-200 rounded-xl p-12 text-center text-gray-400">
                <p>Upload files and click "Start Screening" to analyze candidate match.</p>
              </div>
            )}
          </section>
        </div>
      ) : (
        /* Screened Candidates Pipeline List */
        <section className="space-y-4 pt-2 animate-in fade-in duration-300">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Screened Candidates Pipeline</h3>
            <p className="text-xs text-gray-500 mt-1">Candidates processed through AI resume screening and ATS scoring</p>
          </div>

          {screenedList.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {screenedList.map((cand) => (
                <div 
                  key={cand.id} 
                  className="bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
                  onClick={() => {
                    setSelectedCandidate(cand);
                    setShowDeepView(true);
                  }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold">
                           {cand.name ? cand.name.split(' ').map(n => n[0]).join('') : 'C'}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-950 group-hover:text-blue-600 transition-colors">
                            {cand.name}
                          </h4>
                          <p className="text-xs text-gray-500 mt-0.5">{cand.email}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-xs font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                          {cand.ats_score || cand.score}% Match
                        </span>
                        <span className="text-[10px] text-gray-400 mt-1">{cand.screened_at || 'Just Now'}</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-50">
                      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Applying For</div>
                      <div className="text-xs font-semibold text-gray-700">{cand.job_title || 'Unknown Job'}</div>
                    </div>

                    {cand.highlights && cand.highlights.length > 0 && (
                      <div className="mt-3">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Key Highlights</div>
                        <div className="flex flex-wrap gap-1">
                          {cand.highlights.slice(0, 3).map((h, idx) => (
                            <span key={idx} className="text-[10px] bg-gray-50 border border-gray-100 text-gray-600 px-2.5 py-0.5 rounded">
                              {h}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                    {cand.status === 'Interview Pending' ? (
                      <span className="text-xs font-extrabold text-emerald-600 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px] text-emerald-500">check_circle</span>
                        Invite Sent
                      </span>
                    ) : (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleScheduleInterview(cand);
                        }}
                        disabled={schedulingCandidateId === cand.id}
                        className="text-xs font-extrabold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer disabled:opacity-75"
                      >
                        {schedulingCandidateId === cand.id ? (
                          <>
                            <span className="w-3.5 h-3.5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                            Sending Invite...
                          </>
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-[16px]">calendar_month</span>
                            Schedule Interview
                          </>
                        )}
                      </button>
                    )}
                    <span className="text-xs text-gray-400 font-medium group-hover:translate-x-1 transition-transform flex items-center gap-0.5">
                      View Details
                      <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-gray-100 rounded-xl p-12 text-center text-gray-400">
              <span className="material-symbols-outlined text-4xl mb-2">group_off</span>
              <p className="text-sm">No screened candidates in the pipeline yet. Screen a candidate to get started.</p>
            </div>
          )}
        </section>
      )}

      <CandidateDeepView 
        isOpen={showDeepView}
        onClose={() => {
          setShowDeepView(false);
          setSelectedCandidate(null);
        }}
        candidate={selectedCandidate} 
        jobConfig={selectedCandidate?.job_config || jobConfig}
        onUpdateCandidate={handleUpdateCandidate}
        onSchedule={() => handleScheduleInterview(selectedCandidate)}
        isScheduling={schedulingCandidateId === selectedCandidate?.id}
        onReject={() => {
           setShowDeepView(false);
           const updatedList = screenedList.filter(c => c.id !== selectedCandidate.id);
           setScreenedList(updatedList);
           localStorage.setItem('screened_candidates', JSON.stringify(updatedList));
           setSelectedCandidate(null);
           setMessage({ type: 'info', text: 'Candidate rejected and removed from pipeline.' });
        }}
      />

      {/* DOCUMENT PREVIEW MODAL */}
      {previewFile && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 md:p-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-4xl h-[85vh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">
                    {previewFile.type === 'jd' ? 'description' : 'picture_as_pdf'}
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm truncate max-w-xs md:max-w-md">{previewFile.name}</h3>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">File Preview</p>
                </div>
              </div>
              <button 
                onClick={() => setPreviewFile(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="flex-1 bg-slate-100 p-4 flex items-center justify-center overflow-auto">
              {previewFile.url ? (
                <iframe 
                  src={previewFile.url} 
                  className="w-full h-full rounded-lg border border-slate-200 shadow-sm"
                  title="Document Preview"
                />
              ) : (
                <div className="text-center text-slate-400 py-12">
                  <span className="material-symbols-outlined text-5xl mb-2">find_in_page</span>
                  <p className="text-sm font-semibold">Preview not available for this file type</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
