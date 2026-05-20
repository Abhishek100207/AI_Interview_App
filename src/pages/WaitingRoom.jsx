import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, Video, Settings, Wifi, ChevronRight, Shield, Clock } from 'lucide-react';
import { useInterview } from '../context/InterviewContext';
import CameraPreview from '../components/CameraPreview';

const wrStyles = `
  .wr-page {
    min-height: 100dvh;
    background: #f8fafc;
    font-family: 'Inter', -apple-system, sans-serif;
    display: flex;
    flex-direction: column;
    color: #1e293b;
    overflow-x: hidden;
  }
  .wr-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    background: #fff;
    border-bottom: 1px solid #e2e8f0;
    position: sticky;
    top: 0;
    z-index: 50;
  }
  @media (min-width: 1024px) {
    .wr-header { padding: 16px 48px; }
  }
  .wr-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 800; font-size: 17px; color: #0f172a; letter-spacing: -0.03em;
  }
  .wr-badge {
    padding: 5px 12px; border-radius: 20px;
    font-size: 11px; font-weight: 700;
    background: #eff6ff; color: #2563EB;
    border: 1px solid #dbeafe;
    text-transform: uppercase;
  }

  .wr-main {
    flex: 1;
    display: flex;
    justify-content: center;
    padding: 0;
  }
  @media (min-width: 1024px) {
    .wr-main { padding: 48px; }
  }

  .wr-container {
    width: 100%; max-width: 1200px;
    display: flex;
    flex-direction: column;
    gap: 0;
  }
  @media (min-width: 1024px) {
    .wr-container {
      display: grid;
      grid-template-columns: 1.4fr 1fr;
      gap: 40px;
    }
  }

  /* Left: Preview Card */
  .wr-preview-card {
    background: #fff;
    border-radius: 0;
    border: none;
    overflow: hidden;
  }
  @media (min-width: 1024px) {
    .wr-preview-card {
      border-radius: 24px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
    }
  }

  .wr-video-wrap {
    position: relative;
    background: #020617;
    aspect-ratio: 16/10;
    width: 100%;
    min-height: 260px;
  }
  @media (min-width: 1024px) {
    .wr-video-wrap { aspect-ratio: 16/9; }
  }

  .wr-video-wrap video {
    width: 100%; height: 100%; object-fit: cover;
  }

  .wr-video-overlay {
    position: absolute; top: 16px; left: 16px;
    z-index: 10;
  }
  .wr-status-chip {
    display: flex; align-items: center; gap: 8px;
    padding: 6px 14px; border-radius: 16px;
    font-size: 12px; font-weight: 600;
    background: rgba(22, 163, 74, 0.2); color: #16a34a;
    border: 1px solid rgba(22, 163, 74, 0.2);
  }
  
  .wr-video-controls {
    position: absolute; bottom: 20px; left: 50%;
    transform: translateX(-50%);
    display: flex; gap: 12px;
    z-index: 10;
  }
  .wr-ctrl-btn {
    width: 44px; height: 44px; border-radius: 50%;
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #fff; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.2s;
  }
  .wr-ctrl-btn:hover { background: rgba(255, 255, 255, 0.25); }

  /* Right: Info Cards */
  .wr-info-stack { 
    display: flex; 
    flex-direction: column; 
    gap: 0; 
    padding: 20px;
    padding-bottom: 120px; /* Space for sticky button */
  }
  @media (min-width: 1024px) {
    .wr-info-stack { gap: 20px; padding: 0; }
  }

  .wr-card {
    background: #fff;
    border-radius: 20px;
    border: 1px solid #e2e8f0;
    padding: 24px;
    margin-bottom: 16px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.02);
  }
  @media (min-width: 1024px) {
    .wr-card { padding: 28px 32px; margin-bottom: 0; }
  }
  
  .wr-countdown-label {
    font-size: 10px; font-weight: 700; color: #94a3b8;
    text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;
    display: flex; align-items: center; gap: 6px;
  }
  .wr-countdown-val {
    font-size: 32px; font-weight: 800; color: #0f172a;
    letter-spacing: -0.04em; line-height: 1.1;
  }
  @media (min-width: 1024px) {
    .wr-countdown-val { font-size: 48px; }
  }
  .wr-countdown-sub { font-size: 13px; color: #64748b; margin-top: 8px; font-weight: 500; }
  
  .wr-role-name { font-size: 18px; font-weight: 800; color: #0f172a; margin-bottom: 4px; }
  .wr-role-dept { font-size: 14px; color: #64748b; font-weight: 500; }
  .wr-role-meta {
    display: inline-flex; align-items: center; gap: 6px;
    margin-top: 14px; padding: 5px 10px; border-radius: 8px;
    background: #f1f5f9; font-size: 11px; font-weight: 700; color: #475569;
  }
  
  .wr-int-row { display: flex; align-items: center; gap: 14px; }
  .wr-avatar {
    width: 44px; height: 44px; border-radius: 50%;
    background: #eff6ff; display: flex; align-items: center; justify-content: center;
    border: 2px solid #fff; box-shadow: 0 2px 4px rgba(0,0,0,0.05);
    color: #2563EB; font-weight: 800; font-size: 15px;
  }
  .wr-int-name { font-size: 15px; font-weight: 700; color: #0f172a; }
  .wr-int-role { font-size: 12px; color: #64748b; margin-top: 1px; }

  .wr-join-wrap {
    position: fixed;
    bottom: 0; left: 0; right: 0;
    padding: 16px 20px;
    padding-bottom: calc(16px + env(safe-area-inset-bottom, 0px));
    background: white;
    border-top: 1px solid #e2e8f0;
    z-index: 100;
  }
  @media (min-width: 1024px) {
    .wr-join-wrap {
      position: static;
      padding: 0;
      margin-top: 8px;
      background: none;
      border: none;
    }
  }

  .wr-join-btn {
    width: 100%; height: 56px; background: #2563EB; color: #fff;
    font-weight: 700; font-size: 16px; border: none; border-radius: 16px;
    cursor: pointer; display: flex; align-items: center; justify-content: center;
    gap: 10px; transition: all 0.2s;
    box-shadow: 0 4px 14px rgba(37, 99, 235, 0.2);
  }
  .wr-join-btn:hover:not(:disabled) { background: #1d4ed8; }
  .wr-join-btn:disabled { background: #cbd5e1; cursor: not-allowed; box-shadow: none; }
  .wr-join-note { text-align: center; font-size: 12px; color: #94a3b8; margin-top: 12px; font-weight: 500; }
`;

const MOCK_SESSION_START = new Date(Date.now() + 1 * 60 * 1000);

const WaitingRoom = () => {
  const navigate = useNavigate();
  const { startInterview } = useInterview();
  const streamRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const handleJoin = async () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
    }
    if (startInterview) await startInterview();
    navigate('/interview');
  };

  const handleStreamReady = useCallback((stream) => {
    streamRef.current = stream;
  }, []);

  useEffect(() => {
    const calculateRemaining = () => {
      const now = new Date();
      const diff = Math.floor((MOCK_SESSION_START - now) / 1000);
      return diff > 0 ? diff : 0;
    };

    setCountdown(calculateRemaining());

    const interval = setInterval(() => {
      const remaining = calculateRemaining();
      setCountdown(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        setReady(true);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const fmtTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="wr-page">
      <style>{wrStyles}</style>

      <header className="wr-header pt-safe">
        <div className="wr-brand">
          <Shield size={18} color="#2563EB" strokeWidth={2.5} />
          <span>InterviewerAI</span>
        </div>
        <div className="wr-badge">Waiting Room</div>
      </header>

      <main className="wr-main">
        <div className="wr-container">
          {/* Top/Left: Video Card */}
          <div className="wr-preview-card">
            <div className="wr-video-wrap">
              
              <CameraPreview 
                onStreamReady={handleStreamReady}
              />
              
              <div className="wr-video-overlay">
                <div className="wr-status-chip">
                  <Wifi size={14} />
                  Stable Connection
                </div>
              </div>
              <div className="wr-video-controls">
                <button className="wr-ctrl-btn" style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'none' }}><Mic size={18} /></button>
                <button className="wr-ctrl-btn" style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'none' }}><Video size={18} /></button>
                <button className="wr-ctrl-btn" style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'none' }}><Settings size={18} /></button>
              </div>
            </div>
          </div>

          {/* Bottom/Right: Info Panels */}
          <div className="wr-info-stack">
            <div className="wr-card">
              <div className="wr-countdown-label">
                <Clock size={14} />
                {ready ? 'Admission Active' : 'Interview Starts In'}
              </div>
              {ready ? (
                <div className="wr-countdown-val" style={{ color: '#16a34a' }}>Ready to begin</div>
              ) : (
                <>
                  <div className="wr-countdown-val">{fmtTime(countdown)}</div>
                  <div className="wr-countdown-sub">The interviewer will admit you shortly</div>
                </>
              )}
            </div>

            <div className="wr-card">
              <div className="wr-role-name">Senior Product Designer</div>
              <div className="wr-role-dept">Experience Design Team</div>
              <div className="wr-role-meta">ID: IV-882-991 • 90 Minutes</div>
            </div>

            <div className="wr-card">
              <div className="wr-int-row">
                <div className="wr-avatar">SJ</div>
                <div>
                  <div className="wr-int-name">Sarah Jones</div>
                  <div className="wr-int-role">Senior Lead, Talent Acquisition</div>
                </div>
              </div>
            </div>

            <div className="wr-join-wrap">
              <button
                className="wr-join-btn"
                onClick={handleJoin}
                disabled={!ready}
              >
                Join Interview Session
                <ChevronRight size={20} />
              </button>
              <p className="wr-join-note hidden lg:block">Ensure your hardware is still functioning correctly.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default WaitingRoom;
