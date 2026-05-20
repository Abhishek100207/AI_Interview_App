import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, User } from 'lucide-react';
import { useInterview } from '../context/InterviewContext';
import BottomBar from '../components/BottomBar';

import NavBar from '../components/NavBar';
import PiPVideo from '../components/PiPVideo';


const interviewStyles = `
  .interview-page {
    padding-top: 64px;
    min-height: 100dvh;
    background: #FFFFFF;
    font-family: 'Inter', sans-serif;
    display: flex;
    flex-direction: column;
    color: #1A1C1E;
    overflow-x: hidden;
    overflow-y: auto;
  }
  @media (min-width: 1024px) {
    .interview-page {
      padding-top: 72px;
    }
  }

  /* Top Navigation */
  .nav-bar {
    height: 64px;
    background: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 16px;
    border-bottom: 1px solid #E2E8F0;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 100;
  }
  @media (min-width: 1024px) {
    .nav-bar { height: 72px; padding: 0 40px; }
  }

  .nav-left { display: flex; align-items: center; gap: 12px; }
  .logo-text { 
    font-size: 16px; 
    font-weight: 800; 
    color: #2563EB; 
    letter-spacing: -0.02em; 
  }
  @media (min-width: 1024px) {
    .logo-text { font-size: 20px; }
  }
  
  .timer-pill {
    display: flex;
    align-items: center;
    gap: 6px;
    background: #EFF6FF;
    color: #2563EB;
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 700;
  }
  @media (min-width: 1024px) {
    .timer-pill { padding: 6px 14px; font-size: 13px; gap: 8px; }
  }

  .nav-center {
    display: none; /* Hide center progress on mobile nav */
    flex-direction: column;
    align-items: center;
    gap: 6px;
    width: 320px;
  }
  @media (min-width: 1024px) {
    .nav-center { display: flex; }
  }
  .progress-label { font-size: 12px; font-weight: 700; color: #64748B; text-transform: uppercase; letter-spacing: 0.05em; }
  .progress-bar-wrap { width: 100%; height: 6px; background: #F1F5F9; border-radius: 10px; overflow: hidden; position: relative; }
  .progress-bar-fill { height: 100%; background: #2563EB; transition: width 0.6s ease; }
  .progress-text { font-size: 11px; font-weight: 600; color: #94A3B8; margin-top: 4px; }

  .nav-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .user-btn {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 1.5px solid #E2E8F0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #64748B;
    background: none;
    cursor: pointer;
  }
  @media (min-width: 1024px) {
    .user-btn { width: 40px; height: 40px; }
  }

  /* Main Area */
  .conversation-container {
    width: 100%;
    margin-top: 0;
    margin-bottom: 0;
    padding: 8px 16px 140px 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
  }
  @media (min-width: 1024px) {
    .conversation-container {
      padding: 12px 40px 180px 40px;
    }
  }

  .timeline {
    width: 100%;
    max-width: 1000px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  @media (min-width: 1024px) {
    .timeline { gap: 48px; }
  }

  /* Shared Block Components */
  .block-row { display: flex; gap: 16px; width: 100%; }
  @media (min-width: 1024px) {
    .block-row { gap: 24px; }
  }
  .avatar-circle {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  @media (min-width: 1024px) {
    .avatar-circle { width: 44px; height: 44px; }
  }
  .ai-avatar { background: #EFF6FF; color: #2563EB; }
  .cand-avatar { background: #F1F5F9; color: #64748B; overflow: hidden; }
  .cand-avatar img { width: 100%; height: 100%; object-fit: cover; }

  .content-card {
    flex: 1;
    background: #FFFFFF;
    border-radius: 16px;
    border: 1px solid #E2E8F0;
    padding: 20px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.02);
  }
  @media (min-width: 1024px) {
    .content-card { border-radius: 20px; padding: 32px; }
  }

  .card-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
  .author-label { font-size: 11px; font-weight: 700; color: #64748B; text-transform: uppercase; letter-spacing: 0.05em; }
  @media (min-width: 1024px) {
    .author-label { font-size: 14px; }
  }
  .category-badge {
    background: #F8FAFC;
    color: #475569;
    padding: 3px 10px;
    border-radius: 10px;
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border: 1px solid #E2E8F0;
  }

  .question-text { 
    font-size: clamp(14px, 4vw, 17px); 
    line-height: 1.6; 
    color: #334155; 
    margin: 0; 
  }
  
  /* Candidate Response Block */
  .response-card {
    background: #F8FAFC;
    border: none;
    border-radius: 16px;
    padding: 20px;
  }
  @media (min-width: 1024px) {
    .response-card { border-radius: 20px; padding: 32px; }
  }
  .candidate-meta { margin-bottom: 6px; }
  .candidate-name { font-size: 14px; font-weight: 700; color: #1E293B; }
  .response-label { font-size: 11px; font-weight: 600; color: #94A3B8; }

  /* Active Question Block */
  .active-block .content-card {
    background: #FFFFFF;
    border: 1.5px solid #2563EB;
    box-shadow: 0 10px 25px -5px rgba(37, 99, 235, 0.08);
    position: relative;
  }

  .status-pill {
    display: flex;
    align-items: center;
    gap: 4px;
    background: #2563EB;
    color: #FFFFFF;
    padding: 3px 8px;
    border-radius: 6px;
    font-size: 9px;
    font-weight: 800;
    margin-left: 8px;
    text-transform: uppercase;
  }
  
  .active-question-text {
    font-size: clamp(18px, 6vw, 24px);
    font-weight: 800;
    line-height: 1.4;
    color: #0F172A;
    margin-top: 8px;
  }

  /* Active Transcribing Block */
  .transcribing-card {
    border: 1.5px dashed #CBD5E1;
    background: #FFFFFF;
    min-height: 100px;
    display: flex;
    align-items: flex-start;
  }
  .transcribing-status {
    color: #2563EB;
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 700;
    font-size: 11px;
  }
  .dot-blink {
    width: 5px; height: 5px; background: #2563EB; border-radius: 50%;
    animation: blink 1.2s infinite;
  }
  @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }

  /* Waveform */
  .waveform-container {
    position: fixed;
    bottom: 80px;
    left: 0;
    right: 0;
    height: 80px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    z-index: 50;
    background: linear-gradient(to top, rgba(248, 249, 251, 1) 0%, rgba(248, 249, 251, 0) 100%);
  }
  @media (min-width: 1024px) {
    .waveform-container { bottom: 96px; height: 100px; }
  }
  .wave-svg { width: 100%; max-width: 600px; height: 32px; }
  .wave-label {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 8px;
    font-size: 10px;
    font-weight: 800;
    color: #2563EB;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .wave-path {
    animation: wave-sway 4s ease-in-out infinite;
  }
  @keyframes wave-sway {
    0%, 100% { transform: scaleY(1); }
    50% { transform: scaleY(1.4); }
  }

  /* Bottom Bar */
  .bottom-bar {
    height: 64px;
    background: #FFFFFF;
    border-top: 1px solid #E2E8F0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 16px;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 100;
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }
  @media (min-width: 1024px) {
    .bottom-bar { height: 64px; padding: 0 48px; }
  }

  .finish-btn {
    display: none; /* Hide on mobile to save space, or use icon */
    align-items: center;
    gap: 8px;
    color: #94A3B8;
    font-weight: 600;
    font-size: 13px;
    background: none;
    border: none;
    cursor: pointer;
  }
  @media (min-width: 1024px) {
    .finish-btn { display: flex; font-size: 14px; }
  }
  .finish-btn-mobile {
    display: flex; color: #94A3B8; padding: 10px;
  }
  @media (min-width: 1024px) {
    .finish-btn-mobile { display: none; }
  }

  .pip-video {
    width: 160px;
    height: 120px;
    position: fixed;
    top: 80px;
    right: 16px;
    border: 2px solid #E2E8F0;
    border-radius: 8px;
    overflow: hidden;
    z-index: 150;
    background: #000;
    cursor: move;
  }
  @media (min-width: 1024px) {
    .pip-video { top: 96px; }
  }
  @media (min-width: 1024px) {
    .mic-btn { width: 56px; height: 56px; }
  }
  .mic-btn {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: #F1F5F9;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .mic-btn:active { background: #F1F5F9; transform: scale(0.95); }
  .mic-btn.active { background: #2563EB; color: #FFFFFF; }

  .next-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #2563EB;
    color: #FFFFFF;
    padding: 12px 20px;
    border-radius: 12px;
    font-weight: 700;
    font-size: 14px;
    border: none;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
  }
  @media (min-width: 1024px) {
    .next-btn { padding: 14px 28px; border-radius: 14px; font-size: 16px; gap: 12px; }
  }
  .next-btn:active { transform: scale(0.98); }
  .next-btn:disabled { background: #CBD5E1; cursor: not-allowed; box-shadow: none; }
`;

const ActiveInterview = () => {
  const navigate = useNavigate();
  const context = useInterview();
  
  const { 
    questions = [], 
    currentIndex = 0, 
    currentQuestion = null, 
    loading = false, 
    isComplete = false,
    startInterview,
    submitAnswer, 
    nextQuestion 
  } = context || {};
  
  const [transcript, setTranscript] = useState('');
  const [timeLeft, setTimeLeft] = useState(3600);
  const [isSpeaking, setIsSpeaking] = useState(true);
  const [history, setHistory] = useState([]);
const videoRef = useRef(null);

useEffect(() => {
  if (videoRef.current) {
    navigator.mediaDevices.getUserMedia({ video: true })
      .then((stream) => {
        videoRef.current.srcObject = stream;
      })
      .catch((err) => console.error('Camera error:', err));
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = videoRef.current.srcObject.getTracks();
        tracks.forEach((track) => track.stop());
      }
    };
  }
}, []);

  useEffect(() => {
    if (isComplete) {
      navigate('/submission');
    }
  }, [isComplete, navigate]);

  useEffect(() => {
    if (questions.length === 0 && !loading && startInterview) {
      startInterview();
    }
  }, [questions.length, loading, startInterview]);

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(t => t > 0 ? t - 1 : 0), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (currentIndex > 0 && questions && questions[currentIndex - 1]) {
      const lastQ = questions[currentIndex - 1];
      setHistory(prev => {
        const isAlreadyAdded = prev.some(h => h.type === 'ai' && h.question === lastQ.text);
        if (isAlreadyAdded) return prev;
        return [
          ...prev,
          { type: 'ai', question: lastQ.text, category: lastQ.category || 'EXPERIENCE' },
          { type: 'candidate', response: transcript || "Thinking about the architectural patterns we implemented, we focused on modularity and clear state management..." }
        ];
      });
    }
  }, [currentIndex, questions]);

  const formatTime = useMemo(() => (s) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, []);

  const handleNext = async () => {
    if (!transcript.trim()) return;
    try {
      if (currentQuestion && currentQuestion.id) {
        await submitAnswer(currentQuestion.id, transcript);
      }
      setTranscript('');
      nextQuestion();
    } catch (err) { console.error(err); }
  };

  const progressPercent = useMemo(() => {
    if (!questions || questions.length === 0) return 0;
    const limit = Math.min(questions.length, 5);
    return Math.round(((currentIndex + 1) / limit) * 100);
  }, [currentIndex, questions]);

  if (loading || !currentQuestion || !questions.length) {
    return (
      <div className="interview-page flex items-center justify-center min-h-screen">
        <style>{interviewStyles}</style>
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600"></div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Initialising Interview...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="interview-page">
      <style>{interviewStyles}</style>

      <PiPVideo videoRef={videoRef} questionText={currentQuestion?.text} />
      <NavBar
        brand="InterviewAI"
        timeLeft={formatTime(timeLeft)}
        progressLabel={`Question ${currentIndex + 1} of ${Math.min(questions.length, 5)}`}
        progressPercent={progressPercent}
      />

      <div className="conversation-container">
        <div className="timeline">
          {history.map((item, idx) => (
            <div key={`history-${idx}`} className="block-row">
              <div className={`avatar-circle ${item.type === 'ai' ? 'ai-avatar' : 'cand-avatar'}`}>
                {item.type === 'ai' ? <Bot size={20} strokeWidth={2.5} /> : <User size={20} />}
              </div>
              <div className={`content-card ${item.type === 'candidate' ? 'response-card' : ''}`}>
                {item.type === 'ai' ? (
                  <>
                    <div className="card-header">
                      <span className="author-label">AI Interviewer</span>
                      <span className="category-badge">{item.category}</span>
                    </div>
                    <p className="question-text">"{item.question}"</p>
                  </>
                ) : (
                  <>
                    <div className="candidate-meta">
                      <div className="candidate-name">Alex Thompson</div>
                      <div className="response-label">Candidate Response</div>
                    </div>
                    <p className="question-text">{item.response}</p>
                  </>
                )}
              </div>
            </div>
          ))}

          {/* Active Question Block */}
          <div className="block-row active-block">
            <div className="avatar-circle ai-avatar">
              <Bot size={20} strokeWidth={2.5} />
            </div>
            <div className="content-card">
              <div className="card-header">
                <div className="flex items-center">
                  <span className="author-label">AI Interviewer</span>
                  <div className="status-pill">Now Asking</div>
                </div>
                <span className="category-badge hidden sm:block">{currentQuestion.category || 'TECHNICAL'}</span>
              </div>
              <h2 className="active-question-text">"{currentQuestion.text}"</h2>
            </div>
          </div>

          {/* Active Input */}
          <div className="block-row">
            <div className="flex flex-col items-center gap-2">
              <div className="avatar-circle cand-avatar">
                <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" alt="Profile" />
              </div>
              <div className="flex flex-col items-center">
                <div className="transcribing-status">
                  <div className="dot-blink" />
                  Live
                </div>
              </div>
            </div>
            <div className="content-card transcribing-card">
              <textarea
                className="w-full h-full bg-transparent border-none outline-none resize-none question-text p-0"
                placeholder="Start speaking your response..."
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="waveform-container">
        <svg className="wave-svg" viewBox="0 0 600 40" preserveAspectRatio="none">
          <defs>
            <linearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(37, 99, 235, 0)" />
              <stop offset="50%" stopColor="rgba(37, 99, 235, 0.5)" />
              <stop offset="100%" stopColor="rgba(37, 99, 235, 0)" />
            </linearGradient>
          </defs>
          <path className="wave-path" d="M0,20 Q150,5 300,20 T600,20" fill="none" stroke="url(#waveGrad)" strokeWidth="3" strokeLinecap="round" />
          <path className="wave-path" d="M0,20 Q150,35 300,20 T600,20" fill="none" stroke="url(#waveGrad)" strokeWidth="2" strokeLinecap="round" opacity="0.5" style={{ animationDelay: '-1s' }} />
        </svg>
        <div className="wave-label">
          <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse" />
          Listening to audio
        </div>
      </div>

      <BottomBar
        isSpeaking={isSpeaking}
        onMicToggle={() => setIsSpeaking(prev => !prev)}
        onNext={handleNext}
        onFinish={() => navigate('/submission')}
        transcriptEmpty={!transcript.trim()}
      />
    </div>
  );
};

export default ActiveInterview;
