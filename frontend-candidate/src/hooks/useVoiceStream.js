import { useState, useRef, useCallback, useEffect } from "react";

/**
 * useVoiceStream – Centralizes microphone access and amplitude analysis.
 * Returns:
 *   isListening: boolean – whether the mic is active
 *   amplitude: number – normalized volume (0‑20)
 *   startListening: () => void – begins audio capture
 *   stopListening: () => void – stops and cleans up
 */
export default function useVoiceStream() {
  const [isListening, setIsListening] = useState(false);
  const [amplitude, setAmplitude] = useState(0);

  const audioContextRef = useRef(null);
  const streamRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);

  const startListening = useCallback(async () => {
    if (isListening) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setIsListening(true);

      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 32; // small buffer for snappy response
      source.connect(analyser);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const update = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        const sum = dataArray.reduce((a, b) => a + b, 0);
        const avg = sum / dataArray.length;
        // Normalise to 0‑20 as approved (divide by 5 and cap at 20)
        const normalized = Math.min(avg / 5, 20);
        setAmplitude(normalized);
        animationFrameRef.current = requestAnimationFrame(update);
      };
      update();
    } catch (err) {
      console.error("Microphone access failed:", err);
      setIsListening(false);
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    setIsListening(false);
    setAmplitude(0);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    audioContextRef.current = null;
    analyserRef.current = null;
    streamRef.current = null;
  }, []);

  // Cleanup on unmount – ensure resources are released if component unmounts while listening
  useEffect(() => {
    return () => {
      stopListening();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { isListening, amplitude, startListening, stopListening };
}
