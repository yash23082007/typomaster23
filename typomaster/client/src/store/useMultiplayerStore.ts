import { create } from 'zustand';
import type { Room, Player, RoomMessage } from '@/types';

type RoomStatus = 'idle' | 'connecting' | 'in-lobby' | 'countdown' | 'racing' | 'finished';

interface MultiplayerState {
  // Connection state
  isConnected: boolean;
  connectionError: string | null;
  
  // Room state
  currentRoom: Room | null;
  roomStatus: RoomStatus;
  
  // Player state
  localPlayer: Player | null;
  players: Player[];
  
  // Race state
  raceText: string;
  raceStartTime: number | null;
  countdownValue: number;
  
  // Chat
  messages: RoomMessage[];
  
  // Available rooms
  publicRooms: Room[];
  isLoadingRooms: boolean;
}

interface MultiplayerActions {
  // Connection
  setConnected: (connected: boolean) => void;
  setConnectionError: (error: string | null) => void;
  
  // Room management
  setCurrentRoom: (room: Room | null) => void;
  setRoomStatus: (status: RoomStatus) => void;
  updateRoom: (room: Partial<Room>) => void;
  leaveRoom: () => void;
  
  // Player management
  setLocalPlayer: (player: Player | null) => void;
  setPlayers: (players: Player[]) => void;
  updatePlayer: (playerId: string, updates: Partial<Player>) => void;
  addPlayer: (player: Player) => void;
  removePlayer: (playerId: string) => void;
  
  // Race management
  setRaceText: (text: string) => void;
  setRaceStartTime: (time: number | null) => void;
  setCountdownValue: (value: number) => void;
  updatePlayerProgress: (playerId: string, progress: number, wpm: number, accuracy: number) => void;
  finishRace: (playerId: string, finalWpm: number, finalAccuracy: number) => void;
  
  // Chat
  addMessage: (message: RoomMessage) => void;
  clearMessages: () => void;
  
  // Public rooms
  setPublicRooms: (rooms: Room[]) => void;
  setLoadingRooms: (loading: boolean) => void;
  
  // Reset
  reset: () => void;
}

const initialState: MultiplayerState = {
  isConnected: false,
  connectionError: null,
  currentRoom: null,
  roomStatus: 'idle',
  localPlayer: null,
  players: [],
  raceText: '',
  raceStartTime: null,
  countdownValue: 0,
  messages: [],
  publicRooms: [],
  isLoadingRooms: false,
};

export const useMultiplayerStore = create<MultiplayerState & MultiplayerActions>((set, get) => ({
  ...initialState,

  // Connection
  setConnected: (connected) => set({ isConnected: connected }),
  setConnectionError: (error) => set({ connectionError: error }),

  // Room management
  setCurrentRoom: (room) => set({ currentRoom: room, players: room?.players || [] }),
  setRoomStatus: (status) => set({ roomStatus: status }),
  updateRoom: (room) => {
    set((state) => ({
      currentRoom: state.currentRoom ? { ...state.currentRoom, ...room } : null,
    }));
  },
  leaveRoom: () => {
    set({
      currentRoom: null,
      roomStatus: 'idle',
      players: [],
      raceText: '',
      raceStartTime: null,
      messages: [],
    });
  },

  // Player management
  setLocalPlayer: (player) => set({ localPlayer: player }),
  setPlayers: (players) => set({ players }),
  updatePlayer: (playerId, updates) => {
    set((state) => ({
      players: state.players.map((p) =>
        p.id === playerId ? { ...p, ...updates } : p
      ),
    }));
  },
  addPlayer: (player) => {
    set((state) => ({
      players: [...state.players.filter((p) => p.id !== player.id), player],
    }));
  },
  removePlayer: (playerId) => {
    set((state) => ({
      players: state.players.filter((p) => p.id !== playerId),
    }));
  },

  // Race management
  setRaceText: (text) => set({ raceText: text }),
  setRaceStartTime: (time) => set({ raceStartTime: time }),
  setCountdownValue: (value) => set({ countdownValue: value }),
  updatePlayerProgress: (playerId, progress, wpm, accuracy) => {
    set((state) => ({
      players: state.players.map((p) =>
        p.id === playerId ? { ...p, progress, wpm, accuracy } : p
      ),
    }));
  },
  finishRace: (playerId, finalWpm, finalAccuracy) => {
    set((state) => {
      const finishedCount = state.players.filter((p) => p.isFinished).length;
      return {
        players: state.players.map((p) =>
          p.id === playerId
            ? {
                ...p,
                isFinished: true,
                progress: 100,
                wpm: finalWpm,
                accuracy: finalAccuracy,
                position: finishedCount + 1,
                finishTime: Date.now(),
              }
            : p
        ),
      };
    });
  },

  // Chat
  addMessage: (message) => {
    set((state) => ({
      messages: [...state.messages, message].slice(-100), // Keep last 100 messages
    }));
  },
  clearMessages: () => set({ messages: [] }),

  // Public rooms
  setPublicRooms: (rooms) => set({ publicRooms: rooms }),
  setLoadingRooms: (loading) => set({ isLoadingRooms: loading }),

  // Reset
  reset: () => set(initialState),
}));

export default useMultiplayerStore;
