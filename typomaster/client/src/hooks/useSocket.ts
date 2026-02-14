import { useEffect, useRef, useCallback, useState } from 'react';
import { socketClient, SocketEventCallback } from '@/api/socketClient';
import type { Room, Player } from '@/types';

interface UseSocketOptions {
  autoConnect?: boolean;
  token?: string;
}

export function useSocket({ autoConnect = false, token }: UseSocketOptions = {}) {
  const [isConnected, setIsConnected] = useState(socketClient.isConnected);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  // Connect to socket
  const connect = useCallback(async () => {
    try {
      setError(null);
      await socketClient.connect(token);
      if (mountedRef.current) {
        setIsConnected(true);
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : 'Connection failed');
        setIsConnected(false);
      }
    }
  }, [token]);

  // Disconnect from socket
  const disconnect = useCallback(() => {
    socketClient.disconnect();
    setIsConnected(false);
  }, []);

  // Subscribe to events
  const on = useCallback((event: string, callback: SocketEventCallback): (() => void) => {
    return socketClient.on(event, callback);
  }, []);

  // Unsubscribe from events
  const off = useCallback((event: string, callback: SocketEventCallback) => {
    socketClient.off(event, callback);
  }, []);

  // Room actions
  const joinRoom = useCallback((roomId: string, player: Pick<Player, 'id' | 'username' | 'avatar'>) => {
    socketClient.joinRoom(roomId, player);
  }, []);

  const leaveRoom = useCallback(() => {
    socketClient.leaveRoom();
  }, []);

  const setReady = useCallback((isReady: boolean) => {
    socketClient.setReady(isReady);
  }, []);

  const startRace = useCallback(() => {
    socketClient.startRace();
  }, []);

  // Race actions
  const sendProgress = useCallback((progress: number, wpm: number, accuracy: number) => {
    socketClient.sendProgress(progress, wpm, accuracy);
  }, []);

  const finishRace = useCallback((wpm: number, accuracy: number) => {
    socketClient.finishRace(wpm, accuracy);
  }, []);

  // Chat actions
  const sendMessage = useCallback((message: string) => {
    socketClient.sendMessage(message);
  }, []);

  // Auto connect on mount
  useEffect(() => {
    mountedRef.current = true;

    if (autoConnect && !socketClient.isConnected) {
      connect();
    }

    // Listen for connection changes
    const handleConnect = () => {
      if (mountedRef.current) setIsConnected(true);
    };
    const handleDisconnect = () => {
      if (mountedRef.current) setIsConnected(false);
    };

    const unsubConnect = socketClient.on('connect', handleConnect);
    const unsubDisconnect = socketClient.on('disconnect', handleDisconnect);

    return () => {
      mountedRef.current = false;
      unsubConnect();
      unsubDisconnect();
    };
  }, [autoConnect, connect]);

  return {
    isConnected,
    error,
    connect,
    disconnect,
    on,
    off,
    joinRoom,
    leaveRoom,
    setReady,
    startRace,
    sendProgress,
    finishRace,
    sendMessage,
    socketId: socketClient.socketId,
    currentRoomId: socketClient.currentRoomId,
  };
}

export default useSocket;
