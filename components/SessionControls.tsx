
import React from 'react';
import { MeditationFocus } from '../types';

interface SessionControlsProps {
  onStart: (focus: MeditationFocus, duration: number) => void;
  isLoading: boolean;
}

const SessionControls: React.FC<SessionControlsProps> = ({ onStart, isLoading }) => {
  const [focus, setFocus] = React.useState<MeditationFocus>(MeditationFocus.CALM);
  const [duration, setDuration] = React.useState<number>(5);

  const focuses = Object.values(MeditationFocus);

  return (
    <div className="max-w-md w-full p-8 bg-white/70 blur-bg rounded-3xl shadow-xl border border-white/50 space-y-8 fade-in">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-slate-800 mb-2 tracking-tight">Begin Your Journey</h2>
        <p className="text-slate-500 font-light">Select your intent and duration for today's session.</p>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">What is your focus?</label>
          <div className="grid grid-cols-2 gap-3">
            {focuses.map((f) => (
              <button
                key={f}
                onClick={() => setFocus(f)}
                className={`py-3 px-4 rounded-xl text-sm transition-all duration-300 border ${
                  focus === f
                    ? 'bg-slate-800 text-white border-slate-800 shadow-md'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">Duration: {duration} minutes</label>
          <input
            type="range"
            min="2"
            max="20"
            step="1"
            value={duration}
            onChange={(e) => setDuration(parseInt(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-800"
          />
          <div className="flex justify-between text-xs text-slate-400 mt-2 px-1">
            <span>2m</span>
            <span>10m</span>
            <span>20m</span>
          </div>
        </div>
      </div>

      <button
        onClick={() => onStart(focus, duration)}
        disabled={isLoading}
        className={`w-full py-4 rounded-2xl font-semibold text-lg shadow-lg transition-all transform active:scale-95 ${
          isLoading
            ? 'bg-slate-300 cursor-not-allowed text-slate-500'
            : 'bg-slate-800 text-white hover:bg-slate-900 hover:shadow-xl'
        }`}
      >
        {isLoading ? (
          <span className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Creating Session...
          </span>
        ) : (
          'Begin Meditation'
        )}
      </button>
    </div>
  );
};

export default SessionControls;
