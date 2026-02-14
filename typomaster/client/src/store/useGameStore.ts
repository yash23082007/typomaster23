import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { 
  GameStatus, 
  Keystroke, 
  TextDifficulty, 
  TextCategory, 
  PracticeMode,
  PracticeSettings 
} from '@/types';

interface GameState {
  // Game status
  status: GameStatus;
  
  // Current text
  text: string;
  currentPosition: number;
  
  // Timing
  startTime: number | null;
  endTime: number | null;
  countdownValue: number;
  
  // Stats
  keystrokes: Keystroke[];
  errors: number;
  correctChars: number;
  wpm: number;
  accuracy: number;
  consistency: number;
  
  // Practice settings
  practiceSettings: PracticeSettings;
  
  // Session history (current session only)
  sessionId: string | null;
}

interface GameActions {
  // Game controls
  setStatus: (status: GameStatus) => void;
  startCountdown: () => void;
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  finishGame: () => void;
  resetGame: () => void;
  
  // Text management
  setText: (text: string) => void;
  setCurrentPosition: (position: number) => void;
  advancePosition: () => void;
  
  // Keystroke management
  addKeystroke: (keystroke: Keystroke) => void;
  clearKeystrokes: () => void;
  
  // Stats updates
  updateStats: (stats: Partial<Pick<GameState, 'wpm' | 'accuracy' | 'consistency' | 'errors' | 'correctChars'>>) => void;
  incrementErrors: () => void;
  incrementCorrectChars: () => void;
  
  // Practice settings
  setPracticeSettings: (settings: Partial<PracticeSettings>) => void;
  
  // Countdown
  setCountdownValue: (value: number) => void;
  decrementCountdown: () => void;
  
  // Session
  setSessionId: (id: string | null) => void;
}

const initialState: GameState = {
  status: 'idle',
  text: '',
  currentPosition: 0,
  startTime: null,
  endTime: null,
  countdownValue: 3,
  keystrokes: [],
  errors: 0,
  correctChars: 0,
  wpm: 0,
  accuracy: 100,
  consistency: 100,
  practiceSettings: {
    mode: 'standard',
    duration: 60,
    wordCount: 50,
    difficulty: 'medium',
    category: 'common',
  },
  sessionId: null,
};

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      // Game controls
      setStatus: (status) => set({ status }),
      
      startCountdown: () => {
        set({ status: 'countdown', countdownValue: 3 });
      },
      
      startGame: () => {
        set({
          status: 'running',
          startTime: Date.now(),
          currentPosition: 0,
          keystrokes: [],
          errors: 0,
          correctChars: 0,
          wpm: 0,
          accuracy: 100,
          consistency: 100,
          endTime: null,
        });
      },
      
      pauseGame: () => {
        const { status } = get();
        if (status === 'running') {
          set({ status: 'paused' });
        }
      },
      
      resumeGame: () => {
        const { status } = get();
        if (status === 'paused') {
          set({ status: 'running' });
        }
      },
      
      finishGame: () => {
        set({ 
          status: 'finished', 
          endTime: Date.now() 
        });
      },
      
      resetGame: () => {
        set({
          ...initialState,
          text: get().text,
          practiceSettings: get().practiceSettings,
        });
      },

      // Text management
      setText: (text) => set({ text }),
      
      setCurrentPosition: (position) => set({ currentPosition: position }),
      
      advancePosition: () => {
        const { currentPosition, text } = get();
        if (currentPosition < text.length) {
          set({ currentPosition: currentPosition + 1 });
        }
      },

      // Keystroke management
      addKeystroke: (keystroke) => {
        set((state) => ({
          keystrokes: [...state.keystrokes, keystroke],
        }));
      },
      
      clearKeystrokes: () => set({ keystrokes: [] }),

      // Stats updates
      updateStats: (stats) => set(stats),
      
      incrementErrors: () => {
        set((state) => ({ errors: state.errors + 1 }));
      },
      
      incrementCorrectChars: () => {
        set((state) => ({ correctChars: state.correctChars + 1 }));
      },

      // Practice settings
      setPracticeSettings: (settings) => {
        set((state) => ({
          practiceSettings: { ...state.practiceSettings, ...settings },
        }));
      },

      // Countdown
      setCountdownValue: (value) => set({ countdownValue: value }),
      
      decrementCountdown: () => {
        const { countdownValue } = get();
        if (countdownValue > 0) {
          set({ countdownValue: countdownValue - 1 });
        }
      },

      // Session
      setSessionId: (id) => set({ sessionId: id }),
    }),
    {
      name: 'typomaster-game',
      partialize: (state) => ({
        practiceSettings: state.practiceSettings,
      }),
    }
  )
);

export default useGameStore;
