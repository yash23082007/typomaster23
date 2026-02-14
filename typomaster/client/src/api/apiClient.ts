import type { ApiResponse, PaginatedResponse, User, TypingSession, SessionSummary, Room, AIGeneratedText, WeakKeyAnalysis } from '@/types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('auth_token', token);
    } else {
      localStorage.removeItem('auth_token');
    }
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('auth_token');
    }
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE}${endpoint}`;
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const token = this.getToken();
    if (token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.detail || data.message || 'An error occurred',
        };
      }

      return {
        success: true,
        data,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
      };
    }
  }

  // =====================================
  // Authentication
  // =====================================

  async register(username: string, email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.request('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    });
  }

  async login(email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> {
    const response = await this.request<{ user: User; token: string }>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    if (response.success && response.data) {
      this.setToken(response.data.token);
    }
    
    return response;
  }

  async logout(): Promise<void> {
    this.setToken(null);
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    return this.request('/api/v1/auth/me');
  }

  // =====================================
  // Sessions
  // =====================================

  async saveSession(session: Omit<TypingSession, 'id' | 'createdAt'>): Promise<ApiResponse<TypingSession>> {
    return this.request('/api/v1/sessions', {
      method: 'POST',
      body: JSON.stringify(session),
    });
  }

  async getSessions(page = 1, pageSize = 20): Promise<ApiResponse<PaginatedResponse<SessionSummary>>> {
    return this.request(`/api/v1/sessions?page=${page}&pageSize=${pageSize}`);
  }

  async getSession(id: string): Promise<ApiResponse<TypingSession>> {
    return this.request(`/api/v1/sessions/${id}`);
  }

  async getSessionReplay(id: string): Promise<ApiResponse<{ session: TypingSession; replay: any }>> {
    return this.request(`/api/v1/sessions/${id}/replay`);
  }

  // =====================================
  // Analytics
  // =====================================

  async getAnalytics(): Promise<ApiResponse<any>> {
    return this.request('/api/v1/analytics');
  }

  async getWeakKeys(): Promise<ApiResponse<string[]>> {
    return this.request('/api/v1/analytics/weak-keys');
  }

  async getHeatmapData(): Promise<ApiResponse<any>> {
    return this.request('/api/v1/analytics/heatmap');
  }

  // =====================================
  // AI Features
  // =====================================

  async generatePracticeText(targetKeys: string[], difficulty: string): Promise<ApiResponse<AIGeneratedText>> {
    return this.request('/api/v1/ai/generate-text', {
      method: 'POST',
      body: JSON.stringify({ targetKeys, difficulty }),
    });
  }

  async analyzeWeakKeys(): Promise<ApiResponse<WeakKeyAnalysis>> {
    return this.request('/api/v1/ai/analyze-weak-keys', {
      method: 'POST',
    });
  }

  // =====================================
  // Rooms (Multiplayer)
  // =====================================

  async createRoom(name: string, maxPlayers: number, isPrivate: boolean): Promise<ApiResponse<Room>> {
    return this.request('/api/v1/rooms', {
      method: 'POST',
      body: JSON.stringify({ name, maxPlayers, isPrivate }),
    });
  }

  async getRooms(): Promise<ApiResponse<Room[]>> {
    return this.request('/api/v1/rooms');
  }

  async getRoom(id: string): Promise<ApiResponse<Room>> {
    return this.request(`/api/v1/rooms/${id}`);
  }

  async joinRoomByCode(code: string): Promise<ApiResponse<Room>> {
    return this.request(`/api/v1/rooms/join/${code}`, {
      method: 'POST',
    });
  }

  // =====================================
  // User Settings
  // =====================================

  async updateSettings(settings: any): Promise<ApiResponse<any>> {
    return this.request('/api/v1/users/settings', {
      method: 'PUT',
      body: JSON.stringify({ settings }),
    });
  }

  async getSettings(): Promise<ApiResponse<any>> {
    return this.request('/api/v1/users/settings');
  }

  // =====================================
  // Leaderboard
  // =====================================

  async getLeaderboard(period: 'daily' | 'weekly' | 'alltime' = 'daily'): Promise<ApiResponse<any>> {
    return this.request(`/api/v1/leaderboard/${period}`);
  }

  async submitScore(wpm: number, accuracy: number, guestName: string = 'Anonymous'): Promise<ApiResponse<any>> {
    return this.request('/api/v1/leaderboard/submit', {
      method: 'POST',
      body: JSON.stringify({ wpm, accuracy, guest_name: guestName }),
    });
  }

  async checkRank(wpm: number, period: 'daily' | 'weekly' | 'alltime' = 'daily'): Promise<ApiResponse<any>> {
    return this.request(`/api/v1/leaderboard/rank/${wpm}?period=${period}`);
  }
}

export const apiClient = new ApiClient();
export default apiClient;
