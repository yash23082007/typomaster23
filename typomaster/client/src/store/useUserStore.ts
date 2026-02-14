import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserStats, AccessibilitySettings, SessionSummary } from '@/types';
import { apiClient } from '@/api/apiClient';

interface UserState {
  // Auth
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
  
  // User stats
  stats: UserStats;
  
  // Settings
  settings: AccessibilitySettings;
  
  // Recent sessions
  recentSessions: SessionSummary[];
  
  // Weak keys (computed from sessions)
  weakKeys: string[];
}

interface UserActions {
  // Auth actions
  login: (email: string, password: string) => Promise<boolean>;
  register: (username: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  clearAuthError: () => void;
  
  // Stats actions
  updateStats: (stats: Partial<UserStats>) => void;
  refreshStats: () => Promise<void>;
  
  // Settings actions
  updateSettings: (settings: Partial<AccessibilitySettings>) => void;
  resetSettings: () => void;
  
  // Session actions
  addRecentSession: (session: SessionSummary) => void;
  clearRecentSessions: () => void;
  
  // Weak keys
  setWeakKeys: (keys: string[]) => void;
}

const defaultSettings: AccessibilitySettings = {
  fontSize: 'medium',
  fontFamily: 'mono',
  highContrast: false,
  reducedMotion: false,
  soundEnabled: true,
  soundVolume: 0.5,
  lineHeight: 'normal',
  cursorStyle: 'line',
};

const defaultStats: UserStats = {
  totalSessions: 0,
  averageWpm: 0,
  averageAccuracy: 0,
  totalWordsTyped: 0,
  totalTimeSpent: 0,
  bestWpm: 0,
  currentStreak: 0,
  longestStreak: 0,
};

export const useUserStore = create<UserState & UserActions>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      authError: null,
      stats: defaultStats,
      settings: defaultSettings,
      recentSessions: [],
      weakKeys: [],

      // Auth actions
      login: async (email, password) => {
        set({ isLoading: true, authError: null });
        try {
          const response = await apiClient.login(email, password);
          if (response.success && response.data) {
            set({
              user: response.data.user,
              token: response.data.token,
              isAuthenticated: true,
              isLoading: false,
            });
            return true;
          } else {
            set({
              authError: response.error || 'Login failed',
              isLoading: false,
            });
            return false;
          }
        } catch (error) {
          set({
            authError: 'An unexpected error occurred',
            isLoading: false,
          });
          return false;
        }
      },

      register: async (username, email, password) => {
        set({ isLoading: true, authError: null });
        try {
          const response = await apiClient.register(username, email, password);
          if (response.success && response.data) {
            set({
              user: response.data.user,
              token: response.data.token,
              isAuthenticated: true,
              isLoading: false,
            });
            return true;
          } else {
            set({
              authError: response.error || 'Registration failed',
              isLoading: false,
            });
            return false;
          }
        } catch (error) {
          set({
            authError: 'An unexpected error occurred',
            isLoading: false,
          });
          return false;
        }
      },

      logout: () => {
        apiClient.logout();
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          stats: defaultStats,
          recentSessions: [],
          weakKeys: [],
        });
      },

      checkAuth: async () => {
        const token = apiClient.getToken();
        if (!token) {
          set({ isAuthenticated: false, user: null });
          return;
        }

        set({ isLoading: true });
        try {
          const response = await apiClient.getCurrentUser();
          if (response.success && response.data) {
            set({
              user: response.data,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            apiClient.logout();
            set({
              user: null,
              token: null,
              isAuthenticated: false,
              isLoading: false,
            });
          }
        } catch {
          set({ isLoading: false });
        }
      },

      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      clearAuthError: () => set({ authError: null }),

      // Stats actions
      updateStats: (stats) => {
        set((state) => ({
          stats: { ...state.stats, ...stats },
        }));
      },

      refreshStats: async () => {
        if (!get().isAuthenticated) return;
        
        try {
          const response = await apiClient.getAnalytics();
          if (response.success && response.data) {
            set({ stats: response.data.stats || defaultStats });
          }
        } catch {
          // Silently fail
        }
      },

      // Settings actions
      updateSettings: (settings) => {
        set((state) => ({
          settings: { ...state.settings, ...settings },
        }));
      },

      resetSettings: () => set({ settings: defaultSettings }),

      // Session actions
      addRecentSession: (session) => {
        set((state) => ({
          recentSessions: [session, ...state.recentSessions].slice(0, 10),
        }));
      },

      clearRecentSessions: () => set({ recentSessions: [] }),

      // Weak keys
      setWeakKeys: (keys) => set({ weakKeys: keys }),
    }),
    {
      name: 'typomaster-user',
      partialize: (state) => ({
        token: state.token,
        settings: state.settings,
        recentSessions: state.recentSessions,
      }),
    }
  )
);

export default useUserStore;
