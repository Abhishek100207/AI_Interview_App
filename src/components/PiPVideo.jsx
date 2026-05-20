import React, { useRef } from 'react';
import Draggable from 'react-draggable';
import { Camera, Pin, Volume2, MoreVertical } from 'lucide-react';

/**
 * PiPVideo component
 * Props:
 *   - videoRef: ref to the video element (camera stream)
 *   - questionText: string of the currently active question to display as caption
 */
const PiPVideo = ({ videoRef, questionText }) => {
  const nodeRef = useRef(null);

  return (
    <Draggable nodeRef={nodeRef} bounds="parent">
      <div
        ref={nodeRef}
        className="pip-video"
        style={{
          width: '180px',
          height: '180px',
          position: 'fixed',
          top: '32px',
          right: '32px',
          zIndex: 50,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          borderRadius: '8px',
          overflow: 'hidden',
          background: '#000',
        }}
      >
        {/* Drag handle */}
        <div className="pip-drag-handle" style={{
          position: 'absolute',
          top: '-12px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '40px',
          height: '6px',
          borderRadius: '3px',
          background: '#ccc',
        }} />

        {/* HUD icons */}
        <div className="pip-hud" style={{
          position: 'absolute',
          top: '4px',
          right: '4px',
          display: 'flex',
          gap: '4px',
        }}>
          <button className="pip-hud-btn" title="Pin">
            <Pin size={16} color="white" />
          </button>
          <button className="pip-hud-btn" title="Audio">
            <Volume2 size={16} color="white" />
          </button>
          <button className="pip-hud-btn" title="More">
            <MoreVertical size={16} color="white" />
          </button>
        </div>

        {/* Video content */}
        {videoRef ? (
          <video ref={videoRef} muted autoPlay className="w-full h-full object-cover" />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <Camera size={24} />
          </div>
        )}

        {/* "You" badge */}
        <div className="pip-you-badge" style={{
          position: 'absolute',
          bottom: '4px',
          left: '4px',
          background: 'rgba(0,0,0,0.6)',
          color: '#fff',
          fontSize: '10px',
          padding: '2px 6px',
          borderRadius: '12px',
        }}>
          You
        </div>

        {/* Question caption strip */}
        {questionText && (
          <div className="pip-question-strip" style={{
            position: 'absolute',
            bottom: '0',
            left: '0',
            right: '0',
            background: 'rgba(0,0,0,0.5)',
            color: '#fff',
            fontSize: '12px',
            padding: '4px 8px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}>
            {questionText}
          </div>
        )}
      </div>
    </Draggable>
  );
};

export default PiPVideo;
