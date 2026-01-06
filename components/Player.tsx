
import React, { useEffect, useRef, useState } from 'react';
import { MeditationSession } from '../types';
import { decode, decodeAudioData } from '../utils/audioUtils';

interface PlayerProps {
  session: MeditationSession;
  onClose: () => void;
}

const Player: React.FC<PlayerProps> = ({ session, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedAtRef = useRef<number>(0);
  const durationRef = useRef<number>(0);
  const [duration, setDuration] = useState(0);

  // Trigger fade-in on mount
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 50);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (session.audioBase64) {
      initAudio();
    }
    return () => {
      stopAudio();
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [session.audioBase64]);

  const initAudio = async () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      
      const audioData = decode(session.audioBase64!);
      const audioBuffer = await decodeAudioData(audioData, audioContextRef.current, 24000, 1);
      durationRef.current = audioBuffer.duration;
      setDuration(audioBuffer.duration);
      playBuffer(audioBuffer);
    } catch (err) {
      console.error("Audio initialization error:", err);
    }
  };

  const playBuffer = (buffer: AudioBuffer, offset: number = 0) => {
    if (!audioContextRef.current) return;

    stopAudio();

    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current.destination);
    
    source.onended = () => {
      if (audioContextRef.current?.state !== 'suspended') {
        setIsPlaying(false);
      }
    };

    const startTime = audioContextRef.current.currentTime;
    source.start(0, offset);
    
    sourceRef.current = source;
    startTimeRef.current = startTime - offset;
    setIsPlaying(true);
  };

  const stopAudio = () => {
    if (sourceRef.current) {
      try {
        sourceRef.current.stop();
      } catch (e) {}
      sourceRef.current = null;
    }
    setIsPlaying(false);
  };

  const togglePlay = () => {
    if (!audioContextRef.current || !sourceRef.current?.buffer) return;

    if (isPlaying) {
      pausedAtRef.current = audioContextRef.current.currentTime - startTimeRef.current;
      stopAudio();
    } else {
      const offset = pausedAtRef.current % durationRef.current;
      playBuffer(sourceRef.current.buffer, offset);
    }
  };

  const handleClose = () => {
    setIsVisible(false);
    // Wait for fade-out transition to complete (1000ms) before actual close
    setTimeout(onClose, 1000);
  };

  useEffect(() => {
    let interval: number;
    if (isPlaying) {
      interval = window.setInterval(() => {
        if (audioContextRef.current) {
          const currentProgress = (audioContextRef.current.currentTime - startTimeRef.current);
          setProgress(Math.min(currentProgress / durationRef.current, 1));
          if (currentProgress >= durationRef.current) {
            setIsPlaying(false);
            setProgress(1);
            clearInterval(interval);
          }
        }
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div className={`fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4 transition-opacity duration-1000 ease-in-out ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
      {/* Background Image */}
      {session.imageUrl && (
        <div 
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out ${isVisible ? 'opacity-60' : 'opacity-0'}`}
          style={{ backgroundImage: `url(${session.imageUrl})` }}
        />
      )}
      
      {/* Content Overlay */}
      <div className="relative z-10 w-full max-w-4xl flex flex-col items-center text-center space-y-12">
        <div className="space-y-4 px-6">
          <h1 className="text-4xl md:text-6xl text-white font-bold drop-shadow-2xl">{session.title}</h1>
          <p className="text-lg md:text-xl text-slate-200 font-light italic tracking-wide">
            {session.focus} • {session.durationMinutes} min
          </p>
        </div>

        {/* Breath Visualizer / Progress Circle */}
        <div className="relative w-64 h-64 md:w-80 md:h-80 flex items-center justify-center">
          <svg className="absolute inset-0 w-full h-full transform -rotate-90">
            <circle
              cx="50%" cy="50%" r="48%"
              className="stroke-white/10 fill-none"
              strokeWidth="4"
            />
            <circle
              cx="50%" cy="50%" r="48%"
              className="stroke-white transition-all duration-300 ease-linear fill-none"
              strokeWidth="4"
              strokeDasharray="100%"
              strokeDashoffset={`${(1 - progress) * 301}%`}
              style={{ strokeDashoffset: `${(1 - progress) * 1000}px`, strokeDasharray: '1000px' }}
            />
          </svg>
          
          <button 
            onClick={togglePlay}
            className="group relative z-20 bg-white/10 hover:bg-white/20 blur-bg w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 border border-white/30 shadow-2xl"
          >
            {isPlaying ? (
              <div className="flex space-x-2">
                <div className="w-2 h-8 bg-white rounded-full"></div>
                <div className="w-2 h-8 bg-white rounded-full"></div>
              </div>
            ) : (
              <div className="w-0 h-0 border-t-[15px] border-t-transparent border-l-[25px] border-l-white border-b-[15px] border-b-transparent ml-2"></div>
            )}
          </button>

          {/* Breathing Animation Helper */}
          <div className={`absolute inset-0 rounded-full border border-white/20 animate-ping opacity-20 ${isPlaying ? 'block' : 'hidden'}`}></div>
        </div>

        <div className="w-full max-w-lg px-8 py-6 bg-black/40 blur-bg rounded-3xl border border-white/10">
           <p className="text-slate-300 text-sm md:text-base leading-relaxed font-light line-clamp-4 hover:line-clamp-none transition-all duration-500 cursor-default">
            {session.script}
           </p>
        </div>

        <button 
          onClick={handleClose}
          className="mt-8 text-white/50 hover:text-white transition-colors flex items-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
          <span>Close Session</span>
        </button>
      </div>
    </div>
  );
};

export default Player;
