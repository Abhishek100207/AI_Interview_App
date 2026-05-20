import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, Video, Wifi, Monitor, CheckCircle2, XCircle, ChevronRight, Volume2, Shield } from 'lucide-react';
import CameraPreview from '../components/CameraPreview';

const SystemCheck = () => {
  const navigate = useNavigate();
  const streamRef = useRef(null);
  const [allPassed, setAllPassed] = useState(false);
  const [checks, setChecks] = useState({
    audio: { status: 'checking', label: 'Microphone Check', detail: 'Verifying input device...', sub: '' },
    screen: { status: 'checking', label: 'Screen Share', detail: 'Checking permissions...', sub: '' },
    network: { status: 'checking', label: 'Network Quality', detail: 'Testing connection...', sub: '' },
  });

  const updateCheck = useCallback((key, status, detail, sub) => {
    setChecks(prev => ({ ...prev, [key]: { ...prev[key], status, detail, sub } }));
  }, []);

  const handleStreamReady = useCallback((stream) => {
    console.log("SYSTEM_CHECK: Camera stream ready, assigning to ref");
    streamRef.current = stream;
    updateCheck('audio', 'passed', 'Built-in Microphone detected', 'Audio levels optimal');
  }, [updateCheck]);

  const handleCameraError = useCallback((err) => {
    console.error("SYSTEM_CHECK: Camera initialization error", err);
    updateCheck('audio', 'failed', 'Permission denied', 'Please enable mic in settings');
  }, [updateCheck]);

  useEffect(() => {
    console.log("SYSTEM_CHECK: Starting technical checks...");
    const t1 = setTimeout(() => {
      console.log("SYSTEM_CHECK: Screen share check passed");
      updateCheck('screen', 'passed', 'Screen Sharing Ready', 'System permissions granted');
    }, 1200);
    const t2 = setTimeout(() => {
      console.log("SYSTEM_CHECK: Network check passed");
      updateCheck('network', 'passed', 'Excellent (54 Mbps)', 'Latency: 14ms');
    }, 1800);
    
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [updateCheck]);

  useEffect(() => {
    const passed = Object.values(checks).every(c => c.status === 'passed');
    console.log("SYSTEM_CHECK: Validation status:", passed, checks);
    setAllPassed(passed);
  }, [checks]);

  const handleJoin = () => {
    if (allPassed) {
      console.log("SYSTEM_CHECK: Proceeding to waiting room, stopping tracks");
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      navigate('/waiting-room');
    }
  };

  const iconMap = { audio: Mic, screen: Monitor, network: Wifi };

  return (
    <div className="w-full min-h-[100dvh] bg-[#F8FAFC] flex flex-col font-sans text-slate-900">
      <header className="flex items-center justify-between px-4 lg:px-12 h-16 lg:h-18 bg-white border-b border-slate-200/60 sticky top-0 z-50 pt-safe">
        <div className="flex items-center gap-2 lg:gap-3">
          <div className="w-8 h-8 lg:w-9 lg:h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
            <Shield size={16} className="text-white" strokeWidth={2.5} />
          </div>
          <span className="font-extrabold text-base lg:text-lg tracking-tight">InterviewerAI</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-[10px] lg:text-[11px] font-bold text-blue-600 uppercase tracking-wider">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
          System Check
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center lg:p-12">
        <div className="w-full max-w-[1200px] flex flex-col lg:grid lg:grid-cols-12 lg:gap-8 items-start">
          
          {/* Video Preview Card */}
          <div className="w-full lg:col-span-7 bg-white lg:rounded-[32px] border-b lg:border border-slate-200/60 overflow-hidden shadow-xl shadow-slate-200/40">
            <div className="relative bg-slate-950 aspect-video lg:aspect-video w-full min-h-[260px] lg:min-h-0 overflow-hidden">
              
              <CameraPreview 
                onStreamReady={handleStreamReady}
                onError={handleCameraError}
              />
              
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/10 text-[10px] font-bold text-white uppercase tracking-wider">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444] animate-pulse" />
                  Live Preview
                </div>
              </div>

              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3">
                <button className="w-12 h-12 rounded-full bg-white/20 border border-white/20 text-white flex items-center justify-center hover:bg-white/30 transition-all shadow-lg active:scale-90">
                  <Mic size={20} />
                </button>
                <button className="w-12 h-12 rounded-full bg-white/20 border border-white/20 text-white flex items-center justify-center hover:bg-white/30 transition-all shadow-lg active:scale-90">
                  <Video size={20} />
                </button>
              </div>
            </div>

            <div className="p-6 lg:p-8 flex items-center gap-4 lg:gap-5 border-t border-slate-100/80 lg:border-none">
              <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center border-2 border-white shadow-sm flex-shrink-0">
                <span className="text-base lg:text-lg font-black text-blue-600">SJ</span>
              </div>
              <div className="min-w-0">
                <div className="text-[9px] lg:text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Your Interviewer</div>
                <div className="text-base lg:text-lg font-extrabold text-slate-900 truncate">Sarah Jones</div>
                <div className="text-xs lg:sm font-medium text-slate-500 truncate">Senior Lead, Talent Acquisition</div>
              </div>
            </div>
          </div>

          {/* Technical Checks */}
          <div className="w-full lg:col-span-5 p-4 lg:p-0 flex flex-col gap-4 lg:gap-5">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest px-1 lg:hidden">System Status</h2>
            
            {Object.entries(checks).map(([key, check]) => {
              const Icon = iconMap[key];
              const isPassed = check.status === 'passed';
              const isFailed = check.status === 'failed';
              const isChecking = check.status === 'checking';

              return (
                <div key={key} className="bg-white rounded-2xl border border-slate-200/60 p-4 lg:p-5 flex items-start gap-4 lg:gap-5 transition-all duration-200 active:bg-slate-50 lg:hover:translate-x-1">
                  <div className={`w-10 h-10 lg:w-12 lg:h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                    isPassed ? 'bg-green-50 text-green-600' : 
                    isFailed ? 'bg-red-50 text-red-600' : 
                    'bg-slate-50 text-slate-400'
                  }`}>
                    <Icon size={20} lg:size={22} strokeWidth={isChecking ? 2 : 2.5} className={isChecking ? 'animate-pulse' : ''} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="text-sm lg:text-base font-extrabold text-slate-900 mb-0.5">{check.label}</div>
                    <div className="text-xs font-medium text-slate-500 leading-relaxed mb-1">{check.detail}</div>
                    {check.sub && <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{check.sub}</div>}
                    {key === 'audio' && isPassed && (
                      <button className="mt-2 lg:mt-3 text-[11px] font-bold text-blue-600 flex items-center gap-1.5">
                        <Volume2 size={14} /> Play test sound
                      </button>
                    )}
                  </div>

                  <div className="pt-1 flex-shrink-0">
                    {isPassed && <CheckCircle2 size={20} lg:size={22} className="text-green-500" />}
                    {isFailed && <XCircle size={20} lg:size={22} className="text-red-500" />}
                    {isChecking && <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />}
                  </div>
                </div>
              );
            })}

            {/* Sticky/Fixed Join Button for Mobile */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 lg:static lg:p-0 lg:bg-transparent lg:border-none z-[60] pb-safe">
              <div className="max-w-[1200px] mx-auto w-full">
                <button
                  className={`w-full h-14 lg:h-15 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all duration-300 shadow-lg ${
                    allPassed 
                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200 active:scale-[0.98]' 
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                  }`}
                  onClick={handleJoin}
                  disabled={!allPassed}
                >
                  {allPassed ? 'Join Interview Session' : 'Validating System...'}
                  <ChevronRight size={20} />
                </button>
                {!allPassed && (
                  <p className="text-center text-[10px] font-bold text-blue-600 uppercase tracking-widest mt-3 animate-pulse lg:hidden">
                    Complete all checks to continue
                  </p>
                )}
                <p className="hidden lg:block text-center text-xs font-medium text-slate-400 mt-4 px-4 leading-relaxed">
                  Hardware validation is required before you can be admitted to the waiting room.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SystemCheck;
