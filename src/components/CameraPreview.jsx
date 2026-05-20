import React, { useEffect, useRef, memo, useState } from 'react';
import { VideoOff, Loader2 } from 'lucide-react';

/**
 * CameraPreview Component - Mobile Optimized
 * 
 * Specifically configured for Capacitor Android WebView and Emulator stability.
 * - Uses mobile-safe low resolution to prevent artifacts/green screens.
 * - Optimized video element properties for Android.
 * - Handles fallback states gracefully.
 */
const CameraPreview = memo(({ className, onStreamReady, onError }) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [status, setStatus] = useState('initializing'); // 'initializing', 'ready', 'error'

  useEffect(() => {
    let mounted = true;

    const initCamera = async () => {
      try {
        console.log("CAMERA_PREVIEW: Requesting media stream...");
        const constraints = {
          video: {
            facingMode: 'user',
            width: { ideal: 640 },
            height: { ideal: 480 },
            frameRate: { ideal: 24, max: 30 }
          },
          audio: false 
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        console.log("CAMERA_PREVIEW: Stream acquired successfully");

        if (!mounted) {
          console.log("CAMERA_PREVIEW: Component unmounted during init, stopping tracks");
          stream.getTracks().forEach(track => track.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          console.log("CAMERA_PREVIEW: Assigning stream to video element");
          videoRef.current.srcObject = stream;
        }

        setStatus('ready');

        if (onStreamReady) {
          console.log("CAMERA_PREVIEW: Notifying parent that stream is ready");
          onStreamReady(stream);
        }
      } catch (err) {
        console.error("CAMERA_PREVIEW: Camera stabilization error:", err);
        if (mounted) {
          setStatus('error');
          if (onError) onError(err);
        }
      }
    };

    initCamera();

    return () => {
      mounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  return (
    <div className={`relative w-full h-full bg-slate-900 overflow-hidden ${className}`}>
      {/* Fallback & Initializing UIs */}
      {(status === 'initializing' || status === 'error') && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 z-10 p-6 text-center">
          {status === 'initializing' ? (
            <>
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Optimizing Camera...</p>
            </>
          ) : (
            <>
              <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
                <VideoOff className="w-6 h-6 text-red-500" />
              </div>
              <p className="text-sm font-bold text-slate-200">Camera Unavailable</p>
              <p className="text-[10px] text-slate-400 mt-1 max-w-[200px]">Check your system permissions and ensure no other app is using the camera.</p>
            </>
          )}
        </div>
      )}

      {/* Main Video Element */}
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className="w-full h-full"
        style={{ 
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          backgroundColor: '#000',
          transform: 'scaleX(-1)', // Mirror effect
          // Explicitly avoiding filters/blur on the video tag itself for performance
          filter: 'none',
          WebkitFilter: 'none'
        }}
      />
    </div>
  );
});

CameraPreview.displayName = 'CameraPreview';

export default CameraPreview;
