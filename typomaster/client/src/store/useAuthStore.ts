import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

// User preference types
export type UserType = 'developer' | 'student' | 'gamer' | 'writer' | null;

export interface UserPreferences {
  userType: UserType;
  theme: 'dark' | 'light' | 'system';
  soundEnabled: boolean;
  hapticFeedback: boolean;
  showWPMDuringTest: boolean;
  smoothCaret: boolean;
  caretStyle: 'line' | 'block' | 'underline';
  fontSize: 'small' | 'medium' | 'large';
  focusModeDelay: number; // ms before UI fades
  dailyGoal: number; // minutes per day
}

export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  isNew: boolean;
  createdAt: string;
  stats: {
    totalSessions: number;
    averageWpm: number;
    averageAccuracy: number;
    bestWpm: number;
    currentStreak: number;
    longestStreak: number;
    totalWordsTyped: number;
    totalTimeSpent: number;
  };
}

interface AuthState {
  // Auth status
  isAuthenticated: boolean;
  isGuest: boolean;
  isLoading: boolean;
  
  // User data
  user: User | null;
  token: string | null;
  
  // Preferences (persisted even for guests)
  preferences: UserPreferences;
  
  // Onboarding state
  hasCompletedOnboarding: boolean;
  showOnboardingModal: boolean;
  
  // Guest session data (stored locally before signup)
  guestSessionHistory: {
    wpm: number;
    accuracy: number;
    timestamp: number;
  }[];
}

interface AuthActions {
  // Auth actions
  login: (email: string, password: string) => Promise<boolean>;
  register: (username: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  
  // Guest mode
  setGuestMode: (enabled: boolean) => void;
  convertGuestToUser: () => void;
  addGuestSession: (wpm: number, accuracy: number) => void;
  
  // User management
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  updateUserStats: (stats: Partial<User['stats']>) => void;
  
  // Preferences
  setPreferences: (prefs: Partial<UserPreferences>) => void;
  setUserType: (type: UserType) => void;
  
  // Onboarding
  completeOnboarding: () => void;
  setShowOnboardingModal: (show: boolean) => void;
  
  // Loading state
  setLoading: (loading: boolean) => void;
  
  // Hydration
  hydrate: () => Promise<void>;
}

const defaultPreferences: UserPreferences = {
  userType: null,
  theme: 'dark',
  soundEnabled: true,
  hapticFeedback: true,
  showWPMDuringTest: true,
  smoothCaret: true,
  caretStyle: 'line',
  fontSize: 'medium',
  focusModeDelay: 1000,
  dailyGoal: 15,
};

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    immer((set, get) => ({
      // Initial state
      isAuthenticated: false,
      isGuest: false,
      isLoading: true,
      user: null,
      token: null,
      preferences: defaultPreferences,
      hasCompletedOnboarding: false,
      showOnboardingModal: false,
      guestSessionHistory: [],

      // Auth actions
      login: async (email: string, password: string) => {
        set((state) => { state.isLoading = true; });
        
        try {
          const response = await fetch('/api/v1/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          });

          if (!response.ok) {
            throw new Error('Login failed');
          }

          const data = await response.json();
          
          set((state) => {
            state.isAuthenticated = true;
            state.isGuest = false;
            state.user = {
              id: data.user.id,
              username: data.user.username,
              email: data.user.email,
              avatar: data.user.avatar,
              isNew: data.user.stats.total_sessions === 0,
              createdAt: data.user.created_at,
              stats: {
                totalSessions: data.user.stats.total_sessions,
                averageWpm: data.user.stats.average_wpm,
                averageAccuracy: data.user.stats.average_accuracy,
                bestWpm: data.user.stats.best_wpm,
                currentStreak: data.user.stats.current_streak,
                longestStreak: data.user.stats.longest_streak,
                totalWordsTyped: data.user.stats.total_words_typed,
                totalTimeSpent: data.user.stats.total_time_spent,
              },
            };
            state.token = data.token;
            state.isLoading = false;
            
            // Show onboarding for new users
            if (data.user.stats.total_sessions === 0) {
              state.showOnboardingModal = true;
            }
          });

          return true;
        } catch (error) {
          set((state) => { state.isLoading = false; });
          return false;
        }
      },

      register: async (username: string, email: string, password: string) => {
        set((state) => { state.isLoading = true; });
        
        try {
          const response = await fetch('/api/v1/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password }),
          });

          if (!response.ok) {
            throw new Error('Registration failed');
          }

          const data = await response.json();
          
          set((state) => {
            state.isAuthenticated = true;
            state.isGuest = false;
            state.user = {
              id: data.user.id,
              username: data.user.username,
              email: data.user.email,
              avatar: data.user.avatar,
              isNew: true,
              createdAt: data.user.created_at,
              stats: {
                totalSessions: 0,
                averageWpm: 0,
                averageAccuracy: 0,
                bestWpm: 0,
                currentStreak: 0,
                longestStreak: 0,
                totalWordsTyped: 0,
                totalTimeSpent: 0,
              },
            };
            state.token = data.token;
            state.isLoading = false;
            state.showOnboardingModal = true; // Always show for new users
          });

          // Migrate guest sessions if any
          get().convertGuestToUser();

          return true;
        } catch (error) {
          set((state) => { state.isLoading = false; });
          return false;
        }
      },

      logout: () => {
        set((state) => {
          state.isAuthenticated = false;
          state.isGuest = false;
          state.user = null;
          state.token = null;
          state.hasCompletedOnboarding = false;
          state.showOnboardingModal = false;
        });
      },

      // Guest mode
      setGuestMode: (enabled: boolean) => {
        set((state) => {
          state.isGuest = enabled;
        });
      },

      convertGuestToUser: () => {
        const { guestSessionHistory, token } = get();
        
        if (guestSessionHistory.length > 0 && token) {
          // Send guest sessions to backend to associate with new account
          fetch('/api/v1/sessions/migrate-guest', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ sessions: guestSessionHistory }),
          }).catch(console.error);
        }

        set((state) => {
          state.guestSessionHistory = [];
          state.isGuest = false;
        });
      },

      addGuestSession: (wpm: number, accuracy: number) => {
        set((state) => {
          state.guestSessionHistory.push({
            wpm,
            accuracy,
            timestamp: Date.now(),
          });
          // Keep only last 10 sessions
          if (state.guestSessionHistory.length > 10) {
            state.guestSessionHistory = state.guestSessionHistory.slice(-10);
          }
        });
      },

      // User management
      setUser: (user: User | null) => {
        set((state) => {
          state.user = user;
          state.isAuthenticated = !!user;
        });
      },

      setToken: (token: string | null) => {
        set((state) => {
          state.token = token;
        });
      },

      updateUserStats: (stats: Partial<User['stats']>) => {
        set((state) => {
          if (state.user) {
            state.user.stats = { ...state.user.stats, ...stats };
          }
        });
      },

      // Preferences
      setPreferences: (prefs: Partial<UserPreferences>) => {
        set((state) => {
          state.preferences = { ...state.preferences, ...prefs };
        });
      },

      setUserType: (type: UserType) => {
        set((state) => {
          state.preferences.userType = type;
        });
      },

      // Onboarding
      completeOnboarding: () => {
        set((state) => {
          state.hasCompletedOnboarding = true;
          state.showOnboardingModal = false;
          if (state.user) {
            state.user.isNew = false;
          }
        });
      },

      setShowOnboardingModal: (show: boolean) => {
        set((state) => {
          state.showOnboardingModal = show;
        });
      },

      // Loading
      setLoading: (loading: boolean) => {
        set((state) => {
          state.isLoading = loading;
        });
      },

      // Hydration - check for existing session on app load
      hydrate: async () => {
        const { token } = get();
        
        if (!token) {
          set((state) => { state.isLoading = false; });
          return;
        }

        try {
          const response = await fetch('/api/v1/auth/me', {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (response.ok) {
            const data = await response.json();
            set((state) => {
              state.isAuthenticated = true;
              state.user = {
                id: data.id,
                username: data.username,
                email: data.email,
                avatar: data.avatar,
                isNew: data.stats.total_sessions === 0,
                createdAt: data.created_at,
                stats: {
                  totalSessions: data.stats.total_sessions,
                  averageWpm: data.stats.average_wpm,
                  averageAccuracy: data.stats.average_accuracy,
                  bestWpm: data.stats.best_wpm,
                  currentStreak: data.stats.current_streak,
                  longestStreak: data.stats.longest_streak,
                  totalWordsTyped: data.stats.total_words_typed,
                  totalTimeSpent: data.stats.total_time_spent,
                },
              };
              state.isLoading = false;
            });
          } else {
            // Token invalid, clear it
            set((state) => {
              state.token = null;
              state.isAuthenticated = false;
              state.isLoading = false;
            });
          }
        } catch {
          set((state) => {
            state.isLoading = false;
          });
        }
      },
    })),
    {
      name: 'typomaster-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        token: state.token,
        preferences: state.preferences,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        guestSessionHistory: state.guestSessionHistory,
        isGuest: state.isGuest,
      }),
    }
  )
);

// Initialize hydration on module load
if (typeof window !== 'undefined') {
  useAuthStore.getState().hydrate();
}
