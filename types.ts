
export enum MeditationFocus {
  CALM = 'Deep Calm',
  FOCUS = 'Mental Clarity',
  ENERGY = 'Morning Energy',
  SLEEP = 'Restful Sleep',
  ANXIETY = 'Anxiety Relief'
}

export interface MeditationSession {
  id: string;
  focus: MeditationFocus;
  durationMinutes: number;
  script: string;
  imagePrompt: string;
  imageUrl?: string;
  audioBase64?: string;
  title: string;
  createdAt: string; // ISO string for sorting and display
}

export interface AppState {
  status: 'idle' | 'generating' | 'ready' | 'playing' | 'history';
  currentSession: MeditationSession | null;
  error: string | null;
}
