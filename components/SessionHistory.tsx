
import React from 'react';
import { MeditationSession } from '../types';

interface SessionHistoryProps {
  sessions: MeditationSession[];
  onSelect: (session: MeditationSession) => void;
  onBack: () => void;
}

const SessionHistory: React.FC<SessionHistoryProps> = ({ sessions, onSelect, onBack }) => {
  return (
    <div className="max-w-2xl w-full p-8 bg-white/70 blur-bg rounded-3xl shadow-xl border border-white/50 space-y-8 fade-in flex flex-col max-h-[80vh]">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Your Sanctuary</h2>
        <button 
          onClick={onBack}
          className="text-slate-500 hover:text-slate-800 transition-colors flex items-center space-x-1 text-sm font-medium"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span>Back</span>
        </button>
      </div>

      <div className="overflow-y-auto pr-2 space-y-4 custom-scrollbar">
        {sessions.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <p className="italic">No sessions saved yet. Start your first journey to begin your history.</p>
          </div>
        ) : (
          sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => onSelect(session)}
              className="w-full text-left p-5 rounded-2xl bg-white/50 border border-slate-100 hover:border-slate-300 hover:shadow-md transition-all group"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold text-slate-800 group-hover:text-slate-900 transition-colors">
                    {session.title}
                  </h3>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-xs font-medium">
                      {session.focus}
                    </span>
                    <span className="text-slate-400 text-xs">• {session.durationMinutes}m</span>
                  </div>
                </div>
                <div className="text-right text-xs text-slate-400">
                  {new Date(session.createdAt).toLocaleDateString(undefined, { 
                    month: 'short', 
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default SessionHistory;
