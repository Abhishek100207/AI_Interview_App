import React from 'react';
import { Clock, User, LogOut } from 'lucide-react';

const NavBar = ({ brand, timeLeft, progressLabel, progressPercent }) => (
  <nav className="nav-bar pt-safe">
    <div className="nav-left">
      <span className="logo-text">{brand}</span>
      <div className="timer-pill">
        <Clock size={14} strokeWidth={2.5} />
        {timeLeft}
      </div>
    </div>
    <div className="nav-center">
      <span className="progress-label">{progressLabel}</span>
      <div className="progress-bar-wrap">
        <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }} />
      </div>
      <span className="progress-text">{progressPercent}% Complete</span>
      <span className="inline-bar" style={{ width: '60px', height: '4px', background: '#2563EB', marginLeft: '8px', borderRadius: '2px' }}></span>
    </div>
    <div className="nav-right">
      <button className="user-btn"><User size={18} /></button>
    </div>
  </nav>
);

export default NavBar;
