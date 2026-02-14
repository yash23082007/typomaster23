// =====================================
// Core Types for TypoMaster
// =====================================

// ---- User & Auth ----
export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  createdAt: string;
  stats: UserStats;
}

export interface UserStats {
  totalSessions: number;
  averageWpm: number;
  averageAccuracy: number;
  totalWordsTyped: number;
  totalTimeSpent: number; // in seconds
  bestWpm: number;
  currentStreak: number;
  longestStreak: number;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ---- Typing Session ----
export interface Keystroke {
  key: string;
  timestamp: number;
  isCorrect: boolean;
  expected: string;
  position: number;
  flightTime: number; // Time since last keystroke
  dwellTime?: number; // Time key was held (optional)
}

export interface TypingSession {
  id: string;
  userId?: string;
  text: string;
  keystrokes: Keystroke[];
  startTime: number;
  endTime?: number;
  wpm: number;
  accuracy: number;
  consistency: number;
  errorPositions: number[];
  createdAt: string;
}

export interface SessionSummary {
  id: string;
  wpm: number;
  accuracy: number;
  consistency: number;
  duration: number;
  textLength: number;
  errorCount: number;
  createdAt: string;
}

// ---- Game State ----
export type GameStatus = 'idle' | 'countdown' | 'running' | 'finished' | 'paused';

export interface GameState {
  status: GameStatus;
  text: string;
  currentPosition: number;
  keystrokes: Keystroke[];
  startTime: number | null;
  endTime: number | null;
  errors: number;
  correctChars: number;
  
  // Calculated stats (real-time)
  wpm: number;
  accuracy: number;
  consistency: number;
}

// ---- Analytics ----
export interface KeyStats {
  key: string;
  totalAttempts: number;
  errors: number;
  errorRate: number;
  averageFlightTime: number;
}

export interface HeatmapData {
  keys: Record<string, KeyStats>;
  weakKeys: string[];
  strongKeys: string[];
}

export interface WpmDataPoint {
  timestamp: number;
  wpm: number;
  accuracy: number;
}

export interface AnalyticsData {
  heatmap: HeatmapData;
  wpmHistory: WpmDataPoint[];
  recentSessions: SessionSummary[];
  weakKeys: string[];
  improvementSuggestions: string[];
}

// ---- Multiplayer ----
export interface Player {
  id: string;
  username: string;
  avatar?: string;
  progress: number;
  wpm: number;
  accuracy: number;
  isFinished: boolean;
  finishTime?: number;
  position?: number;
}

export interface Room {
  id: string;
  name: string;
  hostId: string;
  players: Player[];
  maxPlayers: number;
  status: 'waiting' | 'countdown' | 'racing' | 'finished';
  text: string;
  isPrivate: boolean;
  inviteCode?: string;
  createdAt: string;
}

export interface RoomMessage {
  type: 'system' | 'chat' | 'player_joined' | 'player_left' | 'race_start' | 'race_end';
  content: string;
  playerId?: string;
  playerName?: string;
  timestamp: number;
}

// ---- Accessibility ----
export interface AccessibilitySettings {
  fontSize: 'small' | 'medium' | 'large' | 'xl';
  fontFamily: 'mono' | 'sans' | 'dyslexic';
  highContrast: boolean;
  reducedMotion: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  lineHeight: 'normal' | 'relaxed' | 'loose';
  cursorStyle: 'line' | 'block' | 'underline';
}

// ---- Text Samples ----
export type TextDifficulty = 'easy' | 'medium' | 'hard' | 'expert';
export type TextCategory = 'common' | 'programming' | 'quotes' | 'custom' | 'ai-generated';

export interface TextSample {
  id: string;
  text: string;
  difficulty: TextDifficulty;
  category: TextCategory;
  wordCount: number;
  source?: string;
}

// ---- AI Features ----
export interface AIGeneratedText {
  text: string;
  targetKeys: string[];
  difficulty: TextDifficulty;
  generatedAt: string;
}

export interface WeakKeyAnalysis {
  keys: string[];
  patterns: string[];
  recommendations: string[];
  practiceTexts: AIGeneratedText[];
}

// ---- API Response Types ----
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ---- WebSocket Events ----
export interface SocketEvents {
  // Client -> Server
  'room:join': { roomId: string; player: Pick<Player, 'id' | 'username' | 'avatar'> };
  'room:leave': { roomId: string; playerId: string };
  'room:ready': { roomId: string; playerId: string };
  'race:progress': { roomId: string; playerId: string; progress: number; wpm: number; accuracy: number };
  'race:finish': { roomId: string; playerId: string; wpm: number; accuracy: number };
  
  // Server -> Client
  'room:update': Room;
  'room:countdown': { count: number };
  'race:start': { text: string; startTime: number };
  'race:player_progress': { playerId: string; progress: number; wpm: number };
  'race:results': { rankings: Player[] };
  'error': { message: string };
}

// ---- Practice Mode ----
export type PracticeMode = 'standard' | 'timed' | 'word-count' | 'endless' | 'weak-key';

export interface PracticeSettings {
  mode: PracticeMode;
  duration?: number; // seconds for timed mode
  wordCount?: number; // for word-count mode
  difficulty: TextDifficulty;
  category: TextCategory;
  targetKeys?: string[]; // for weak-key mode
}

// ---- Session Replay ----
export interface ReplayFrame {
  timestamp: number;
  position: number;
  key: string;
  isCorrect: boolean;
  wpm: number;
  accuracy: number;
}

export interface SessionReplay {
  sessionId: string;
  text: string;
  frames: ReplayFrame[];
  duration: number;
  finalStats: {
    wpm: number;
    accuracy: number;
    consistency: number;
  };
}
