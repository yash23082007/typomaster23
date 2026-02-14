import { io, Socket } from 'socket.io-client';
import type { Room, Player } from '@/types';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000';

export type SocketEventCallback = (...args: any[]) => void;

class SocketClient {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<SocketEventCallback>> = new Map();
  private roomId: string | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  connect(token?: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.socket?.connected) {
        resolve();
        return;
      }

      this.socket = io(WS_URL, {
        auth: token ? { token } : undefined,
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: 1000,
      });

      this.socket.on('connect', () => {
        console.log('🔌 Socket connected:', this.socket?.id);
        this.reconnectAttempts = 0;
        resolve();
      });

      this.socket.on('connect_error', (error) => {
        console.error('❌ Socket connection error:', error);
        this.reconnectAttempts++;
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          reject(error);
        }
      });

      this.socket.on('disconnect', (reason) => {
        console.log('🔌 Socket disconnected:', reason);
      });

      // Set up event forwarding
      this.setupEventForwarding();
    });
  }

  private setupEventForwarding() {
    if (!this.socket) return;

    const events = [
      'room:update',
      'room:countdown',
      'race:start',
      'race:player_progress',
      'race:results',
      'player:joined',
      'player:left',
      'chat:message',
      'error',
    ];

    events.forEach((event) => {
      this.socket!.on(event, (data: any) => {
        this.emit(event, data);
      });
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.listeners.clear();
    this.roomId = null;
  }

  // Event subscription
  on(event: string, callback: SocketEventCallback): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);

    // Return unsubscribe function
    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  off(event: string, callback: SocketEventCallback): void {
    this.listeners.get(event)?.delete(callback);
  }

  private emit(event: string, data: any): void {
    this.listeners.get(event)?.forEach((callback) => {
      try {
        callback(data);
      } catch (error) {
        console.error(`Error in socket callback for ${event}:`, error);
      }
    });
  }

  // =====================================
  // Room Actions
  // =====================================

  joinRoom(roomId: string, player: Pick<Player, 'id' | 'username' | 'avatar'>): void {
    if (!this.socket) {
      console.error('Socket not connected');
      return;
    }
    this.roomId = roomId;
    this.socket.emit('room:join', { roomId, player });
  }

  leaveRoom(): void {
    if (!this.socket || !this.roomId) return;
    this.socket.emit('room:leave', { roomId: this.roomId });
    this.roomId = null;
  }

  setReady(isReady: boolean): void {
    if (!this.socket || !this.roomId) return;
    this.socket.emit('room:ready', { roomId: this.roomId, isReady });
  }

  startRace(): void {
    if (!this.socket || !this.roomId) return;
    this.socket.emit('race:start', { roomId: this.roomId });
  }

  // =====================================
  // Race Actions
  // =====================================

  sendProgress(progress: number, wpm: number, accuracy: number): void {
    if (!this.socket || !this.roomId) return;
    this.socket.emit('race:progress', {
      roomId: this.roomId,
      progress,
      wpm,
      accuracy,
    });
  }

  finishRace(wpm: number, accuracy: number): void {
    if (!this.socket || !this.roomId) return;
    this.socket.emit('race:finish', {
      roomId: this.roomId,
      wpm,
      accuracy,
    });
  }

  // =====================================
  // Chat Actions
  // =====================================

  sendMessage(message: string): void {
    if (!this.socket || !this.roomId) return;
    this.socket.emit('chat:message', {
      roomId: this.roomId,
      message,
    });
  }

  // =====================================
  // Connection State
  // =====================================

  get isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  get currentRoomId(): string | null {
    return this.roomId;
  }

  get socketId(): string | null {
    return this.socket?.id ?? null;
  }
}

export const socketClient = new SocketClient();
export default socketClient;
