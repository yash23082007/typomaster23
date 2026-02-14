/**
 * useMultiplayerSocket - Real-time WebSocket Hook for Multiplayer Racing
 * 
 * This hook manages WebSocket connections for multiplayer typing races with:
 * - Automatic connection/disconnection lifecycle
 * - Client-side throttling (5 updates/second = 200ms interval)
 * - Efficient state management for remote players
 * - Reconnection handling
 */

import { useEffect, useRef, useCallback, useState, useMemo } from 'react';

// ==================== Types ====================

export interface RemotePlayer {
  userId: string;
  username: string;
  progress: number;
  wpm: number;
  accuracy: number;
  isFinished: boolean;
  position?: number;
}

export interface RaceRanking {
  userId: string;
  username: string;
  position: number;
  wpm: number;
  accuracy: number;
}

export interface ChatMessage {
  userId: string;
  username: string;
  message: string;
  timestamp: string;
}

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

interface UseMultiplayerSocketOptions {
  roomId: string;
  userId: string;
  username: string;
  onPlayerJoined?: (userId: string, username: string) => void;
  onPlayerLeft?: (userId: string) => void;
  onPlayerFinished?: (userId: string, position: number, wpm: number) => void;
  onRaceEnd?: (rankings: RaceRanking[]) => void;
  onCountdown?: (value: number) => void;
  onRaceStart?: (text: string) => void;
  onChatMessage?: (message: ChatMessage) => void;
  onError?: (message: string) => void;
}

interface UseMultiplayerSocketReturn {
  // State
  remotePlayers: Map<string, RemotePlayer>;
  connectionStatus: ConnectionStatus;
  playerCount: number;
  
  // Actions
  sendProgress: (progress: number, wpm: number, accuracy?: number) => void;
  setReady: (ready: boolean) => void;
  startRace: () => void;
  sendChatMessage: (message: string) => void;
  disconnect: () => void;
  reconnect: () => void;
}

// ==================== Constants ====================

const WS_BASE_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000';
const THROTTLE_MS = 200; // 5 updates per second
const RECONNECT_DELAY_MS = 2000;
const MAX_RECONNECT_ATTEMPTS = 5;
const HEARTBEAT_INTERVAL_MS = 30000;

// ==================== Hook ====================

export function useMultiplayerSocket(
  options: UseMultiplayerSocketOptions
): UseMultiplayerSocketReturn {
  const {
    roomId,
    userId,
    username,
    onPlayerJoined,
    onPlayerLeft,
    onPlayerFinished,
    onRaceEnd,
    onCountdown,
    onRaceStart,
    onChatMessage,
    onError,
  } = options;

  // State
  const [remotePlayers, setRemotePlayers] = useState<Map<string, RemotePlayer>>(new Map());
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [playerCount, setPlayerCount] = useState(0);

  // Refs for WebSocket and throttling
  const wsRef = useRef<WebSocket | null>(null);
  const lastSendTimeRef = useRef<number>(0);
  const pendingUpdateRef = useRef<{ progress: number; wpm: number; accuracy: number } | null>(null);
  const throttleTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const heartbeatIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isUnmountedRef = useRef(false);

  // Memoized WebSocket URL
  const wsUrl = useMemo(() => {
    const encodedUsername = encodeURIComponent(username);
    return `${WS_BASE_URL}/api/v1/multiplayer/ws/${roomId}/${userId}?username=${encodedUsername}`;
  }, [roomId, userId, username]);

  // ==================== Message Handlers ====================

  const handleMessage = useCallback((event: MessageEvent) => {
    try {
      const data = JSON.parse(event.data);
      const msgType = data.t;

      switch (msgType) {
        case 'update':
          // Remote player progress update
          setRemotePlayers(prev => {
            const next = new Map(prev);
            const existing = next.get(data.u);
            next.set(data.u, {
              userId: data.u,
              username: existing?.username || 'Unknown',
              progress: data.p,
              wpm: data.w,
              accuracy: data.a ?? 100,
              isFinished: data.f ?? false,
              position: existing?.position,
            });
            return next;
          });
          break;

        case 'room_state':
          // Full room state (received on join)
          setRemotePlayers(prev => {
            const next = new Map(prev);
            for (const player of data.players) {
              if (player.u !== userId) {
                next.set(player.u, {
                  userId: player.u,
                  username: player.name || 'Unknown',
                  progress: player.p,
                  wpm: player.w,
                  accuracy: player.a ?? 100,
                  isFinished: player.f ?? false,
                });
              }
            }
            return next;
          });
          break;

        case 'joined':
          // New player joined
          if (data.u !== userId) {
            setRemotePlayers(prev => {
              const next = new Map(prev);
              next.set(data.u, {
                userId: data.u,
                username: data.name,
                progress: 0,
                wpm: 0,
                accuracy: 100,
                isFinished: false,
              });
              return next;
            });
            onPlayerJoined?.(data.u, data.name);
          }
          if (data.count !== undefined) {
            setPlayerCount(data.count);
          }
          break;

        case 'left':
          // Player left
          setRemotePlayers(prev => {
            const next = new Map(prev);
            next.delete(data.u);
            return next;
          });
          onPlayerLeft?.(data.u);
          if (data.count !== undefined) {
            setPlayerCount(data.count);
          }
          break;

        case 'finished':
          // Player finished race
          setRemotePlayers(prev => {
            const next = new Map(prev);
            const player = next.get(data.u);
            if (player) {
              next.set(data.u, {
                ...player,
                isFinished: true,
                position: data.pos,
                wpm: data.w,
                accuracy: data.a,
              });
            }
            return next;
          });
          onPlayerFinished?.(data.u, data.pos, data.w);
          break;

        case 'race_end':
          // Race completed
          onRaceEnd?.(data.rankings.map((r: any) => ({
            userId: r.u,
            username: r.name,
            position: r.pos,
            wpm: r.w,
            accuracy: r.a,
          })));
          break;

        case 'countdown':
          onCountdown?.(data.value);
          break;

        case 'race_start':
          onRaceStart?.(data.text);
          break;

        case 'chat':
          onChatMessage?.({
            userId: data.u,
            username: data.name,
            message: data.msg,
            timestamp: data.ts,
          });
          break;

        case 'ready':
          // Player ready status update
          setRemotePlayers(prev => {
            const next = new Map(prev);
            const player = next.get(data.u);
            if (player) {
              next.set(data.u, { ...player });
            }
            return next;
          });
          break;

        case 'pong':
          // Heartbeat response - connection is alive
          break;

        case 'error':
          console.error('WebSocket error:', data.msg);
          onError?.(data.msg);
          break;
      }
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error);
    }
  }, [userId, onPlayerJoined, onPlayerLeft, onPlayerFinished, onRaceEnd, onCountdown, onRaceStart, onChatMessage, onError]);

  // ==================== Connection Management ====================

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    setConnectionStatus('connecting');
    
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        if (isUnmountedRef.current) {
          ws.close();
          return;
        }
        setConnectionStatus('connected');
        reconnectAttemptsRef.current = 0;
        console.log(`Connected to room ${roomId}`);

        // Start heartbeat
        heartbeatIntervalRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ t: 'ping' }));
          }
        }, HEARTBEAT_INTERVAL_MS);
      };

      ws.onmessage = handleMessage;

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setConnectionStatus('error');
      };

      ws.onclose = (event) => {
        setConnectionStatus('disconnected');
        
        // Clear heartbeat
        if (heartbeatIntervalRef.current) {
          clearInterval(heartbeatIntervalRef.current);
          heartbeatIntervalRef.current = null;
        }

        // Attempt reconnection if not intentional close
        if (!isUnmountedRef.current && !event.wasClean && reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS) {
          reconnectAttemptsRef.current++;
          console.log(`Attempting reconnection (${reconnectAttemptsRef.current}/${MAX_RECONNECT_ATTEMPTS})...`);
          setTimeout(connect, RECONNECT_DELAY_MS);
        }
      };
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
      setConnectionStatus('error');
    }
  }, [wsUrl, roomId, handleMessage]);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close(1000, 'User disconnected');
      wsRef.current = null;
    }
    
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
      heartbeatIntervalRef.current = null;
    }
    
    if (throttleTimeoutRef.current) {
      clearTimeout(throttleTimeoutRef.current);
      throttleTimeoutRef.current = null;
    }
    
    setConnectionStatus('disconnected');
  }, []);

  const reconnect = useCallback(() => {
    disconnect();
    reconnectAttemptsRef.current = 0;
    setTimeout(connect, 100);
  }, [connect, disconnect]);

  // ==================== Sending Messages ====================

  const sendMessage = useCallback((message: object) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    }
  }, []);

  /**
   * Send progress update with throttling.
   * Limits updates to 5 per second (200ms interval).
   */
  const sendProgress = useCallback((progress: number, wpm: number, accuracy: number = 100) => {
    const now = Date.now();
    const timeSinceLastSend = now - lastSendTimeRef.current;

    // Store the latest values
    pendingUpdateRef.current = { progress, wpm, accuracy };

    // If enough time has passed, send immediately
    if (timeSinceLastSend >= THROTTLE_MS) {
      sendMessage({ t: 'update', p: progress, w: wpm, a: accuracy });
      lastSendTimeRef.current = now;
      pendingUpdateRef.current = null;
      
      // Clear any pending timeout
      if (throttleTimeoutRef.current) {
        clearTimeout(throttleTimeoutRef.current);
        throttleTimeoutRef.current = null;
      }
    } else if (!throttleTimeoutRef.current) {
      // Schedule the next send
      const delay = THROTTLE_MS - timeSinceLastSend;
      throttleTimeoutRef.current = setTimeout(() => {
        if (pendingUpdateRef.current) {
          const { progress: p, wpm: w, accuracy: a } = pendingUpdateRef.current;
          sendMessage({ t: 'update', p, w, a });
          lastSendTimeRef.current = Date.now();
          pendingUpdateRef.current = null;
        }
        throttleTimeoutRef.current = null;
      }, delay);
    }
  }, [sendMessage]);

  const setReady = useCallback((ready: boolean) => {
    sendMessage({ t: 'ready', ready });
  }, [sendMessage]);

  const startRace = useCallback(() => {
    sendMessage({ t: 'start' });
  }, [sendMessage]);

  const sendChatMessage = useCallback((message: string) => {
    if (message.trim()) {
      sendMessage({ t: 'chat', msg: message.trim() });
    }
  }, [sendMessage]);

  // ==================== Lifecycle ====================

  // Connect on mount, disconnect on unmount
  useEffect(() => {
    isUnmountedRef.current = false;
    connect();

    return () => {
      isUnmountedRef.current = true;
      disconnect();
    };
  }, [connect, disconnect]);

  // ==================== Return ====================

  return {
    remotePlayers,
    connectionStatus,
    playerCount,
    sendProgress,
    setReady,
    startRace,
    sendChatMessage,
    disconnect,
    reconnect,
  };
}

export default useMultiplayerSocket;
