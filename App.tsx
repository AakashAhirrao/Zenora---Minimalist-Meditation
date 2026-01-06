
import React, { useState, useEffect } from 'react';
import { MeditationFocus, MeditationSession, AppState } from './types';
import { generateMeditationContent, generateMeditationVisual, generateMeditationAudio } from './services/geminiService';
import SessionControls from './components/SessionControls';
import Player from './components/Player';
import SessionHistory from './components/SessionHistory';
import { saveSessionToDB, getAllSessionsFromDB } from './utils/dbUtils';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    status: 'idle',
    currentSession: null,
    error: null,
  });
  
  const [savedSessions, setSavedSessions] = useState<MeditationSession[]>([]);

  // Load sessions from IndexedDB on mount
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const history = await getAllSessionsFromDB();
        setSavedSessions(history);
      } catch (e) {
        console.error("Failed to load saved sessions from IndexedDB", e);
      }
    };
    loadHistory();
  }, []);

  const saveSession = async (session: MeditationSession) => {
    try {
      await saveSessionToDB(session);
      setSavedSessions(prev => [session, ...prev]);
    } catch (e) {
      console.error("Failed to save session to IndexedDB", e);
      // Fallback: If DB fails, we still let them play the current session but alert them
      setState(prev => ({ ...prev, error: "Cloud storage is full, but you can still enjoy this session." }));
    }
  };

  const handleStartSession = async (focus: MeditationFocus, duration: number) => {
    setState(prev => ({ ...prev, status: 'generating', error: null }));
    
    try {
      // 1. Generate text script and title
      const content = await generateMeditationContent(focus, duration);
      
      // 2. Generate visual and audio in parallel
      const [imageUrl, audioBase64] = await Promise.all([
        generateMeditationVisual(content.imagePrompt!),
        generateMeditationAudio(content.script!)
      ]);

      const session: MeditationSession = {
        id: Date.now().toString(),
        focus: focus,
        durationMinutes: duration,
        title: content.title || 'Celestial Meditation',
        script: content.script || '',
        imagePrompt: content.imagePrompt || '',
        imageUrl,
        audioBase64,
        createdAt: new Date().toISOString()
      };

      await saveSession(session);
      
      setState({
        status: 'ready',
        currentSession: session,
        error: null
      });
    } catch (err: any) {
      console.error(err);
      setState(prev => ({ 
        ...prev, 
        status: 'idle', 
        error: 'The stars are misaligned. Please try starting your journey again.' 
      }));
    }
  };

  const resetToIdle = () => {
    setState({
      status: 'idle',
      currentSession: null,
      error: null
    });
  };

  const showHistory = () => {
    setState(prev => ({ ...prev, status: 'history' }));
  };

  const playFromHistory = (session: MeditationSession) => {
    setState({
      status: 'ready',
      currentSession: session,
      error: null
    });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 p-6 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-0 -left-20 w-96 h-96 bg-blue-200/30 rounded-full blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute bottom-0 -right-20 w-96 h-96 bg-purple-200/30 rounded-full blur-3xl -z-10"></div>

      {(state.status === 'idle' || state.status === 'generating') && (
        <div className="w-full max-w-4xl flex flex-col items-center space-y-12">
          <header className="text-center space-y-4 fade-in">
            <h1 className="text-6xl font-bold tracking-tight text-slate-800">Zenora</h1>
            <p className="text-xl text-slate-500 font-light">Your sanctuary in the digital noise.</p>
          </header>

          <SessionControls 
            onStart={handleStartSession} 
            isLoading={state.status === 'generating'} 
          />

          {!state.error && !state.status.includes('generating') && (
            <button 
              onClick={showHistory}
              className="text-slate-400 hover:text-slate-600 transition-colors flex items-center space-x-2 text-sm font-medium fade-in"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>View Past Journeys</span>
            </button>
          )}

          {state.error && (
            <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 text-sm">
              {state.error}
            </div>
          )}

          <footer className="mt-12 text-slate-400 text-sm">
            Powered by Gemini AI • Mindfully Crafted
          </footer>
        </div>
      )}

      {state.status === 'history' && (
        <SessionHistory 
          sessions={savedSessions}
          onBack={resetToIdle}
          onSelect={playFromHistory}
        />
      )}

      {state.status === 'ready' && state.currentSession && (
        <Player 
          session={state.currentSession} 
          onClose={resetToIdle} 
        />
      )}
    </div>
  );
};

export default App;
