import React from 'react';
import { Mic, ChevronRight, LogOut } from 'lucide-react';

const BottomBar = ({ isSpeaking, onMicToggle, onNext, onFinish, transcriptEmpty }) => (
  <footer className="bottom-bar">
<button className="cancel-finish-btn" onClick={onFinish} style={{ border: '1px solid #CBD5E1', background: 'transparent', color: '#64748B', padding: '8px 12px', borderRadius: '8px', fontWeight: '600' }}>[cancel] Finish Interview</button>

    {/* Center: Mic toggle */}
    <div className="flex items-center gap-4 lg:gap-8">
      <button
        className={`mic-btn ${isSpeaking ? 'active shadow-lg shadow-blue-100' : ''}`}
        onClick={onMicToggle}
      >
        <Mic size={20} lg:size={24} />
      </button>
    </div>

    {/* Right: Next */}
    <button className="next-btn" onClick={onNext} disabled={transcriptEmpty}>
      Next
      <ChevronRight size={18} lg:size={20} />
    </button>
  </footer>
);

export default BottomBar;
