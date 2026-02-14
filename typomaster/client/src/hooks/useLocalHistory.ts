/**
 * useLocalHistory - IndexedDB Hook for Local-First Data Storage
 * 
 * Stores all typing test results locally using Dexie.js (IndexedDB wrapper).
 * Features:
 * - Persistent history with no server dependency
 * - Analytics computed locally
 * - Data export/import for backup
 * - Weak key tracking and analysis
 */

import { useCallback, useEffect, useState } from 'react';
import Dexie, { Table } from 'dexie';

// ==================== Types ====================

export interface TestResult {
  id?: number;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  date: number; // Unix timestamp
  duration: number; // seconds
  textLength: number;
  correctChars: number;
  incorrectChars: number;
  weakKeys: string[];
  mode: 'practice' | 'timed' | 'race' | 'custom';
  seed?: string; // For challenge reproducibility
  textPreview?: string; // First 50 chars of text
}

export interface DailyStats {
  date: string; // YYYY-MM-DD
  testsCompleted: number;
  averageWpm: number;
  averageAccuracy: number;
  timeSpent: number; // seconds
  bestWpm: number;
}

export interface WeakKeyData {
  key: string;
  errorCount: number;
  totalAttempts: number;
  errorRate: number;
  lastSeen: number;
}

export interface UserSettings {
  id: number;
  username: string;
  soundEnabled: boolean;
  theme: 'dark' | 'light' | 'system';
  fontSize: 'small' | 'medium' | 'large';
  smoothCaret: boolean;
  caretStyle: 'line' | 'block' | 'underline';
  showWpmDuringTest: boolean;
  dailyGoal: number; // minutes
}

// ==================== Database Schema ====================

class TypoMasterDB extends Dexie {
  results!: Table<TestResult, number>;
  weakKeys!: Table<WeakKeyData, string>;
  settings!: Table<UserSettings, number>;
  dailyStats!: Table<DailyStats, string>;

  constructor() {
    super('TypoMasterDB');
    
    // Schema version 1
    this.version(1).stores({
      results: '++id, date, wpm, accuracy, mode, seed',
      weakKeys: 'key, errorRate, lastSeen',
      settings: 'id',
      dailyStats: 'date',
    });
  }
}

// Global database instance
const db = new TypoMasterDB();

// ==================== Hook ====================

export interface UseLocalHistoryReturn {
  // State
  results: TestResult[];
  isLoading: boolean;
  error: string | null;
  
  // CRUD Operations
  saveResult: (result: Omit<TestResult, 'id'>) => Promise<number>;
  deleteResult: (id: number) => Promise<void>;
  clearAllResults: () => Promise<void>;
  
  // Analytics
  getAllResults: () => Promise<TestResult[]>;
  getRecentResults: (limit?: number) => Promise<TestResult[]>;
  getBestWpm: () => Promise<number>;
  getAverageWpm: () => Promise<number>;
  getAverageAccuracy: () => Promise<number>;
  getTotalTests: () => Promise<number>;
  getTotalTimeSpent: () => Promise<number>;
  getWeakKeys: () => Promise<WeakKeyData[]>;
  getDailyStats: (days?: number) => Promise<DailyStats[]>;
  getResultsBySeed: (seed: string) => Promise<TestResult[]>;
  
  // Settings
  getSettings: () => Promise<UserSettings | undefined>;
  updateSettings: (settings: Partial<UserSettings>) => Promise<void>;
  
  // Data Management
  exportData: () => Promise<string>;
  importData: (jsonData: string) => Promise<boolean>;
  getStorageSize: () => Promise<number>;
}

export function useLocalHistory(): UseLocalHistoryReturn {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load initial data
  useEffect(() => {
    loadResults();
  }, []);

  const loadResults = async () => {
    try {
      setIsLoading(true);
      const allResults = await db.results
        .orderBy('date')
        .reverse()
        .limit(100)
        .toArray();
      setResults(allResults);
      setError(null);
    } catch (err) {
      console.error('Failed to load results:', err);
      setError('Failed to load history');
    } finally {
      setIsLoading(false);
    }
  };

  // ==================== CRUD Operations ====================

  const saveResult = useCallback(async (result: Omit<TestResult, 'id'>): Promise<number> => {
    try {
      const id = await db.results.add(result as TestResult);
      
      // Update weak keys
      if (result.weakKeys && result.weakKeys.length > 0) {
        await updateWeakKeys(result.weakKeys);
      }
      
      // Update daily stats
      await updateDailyStats(result);
      
      // Reload results
      await loadResults();
      
      return id;
    } catch (err) {
      console.error('Failed to save result:', err);
      throw err;
    }
  }, []);

  const deleteResult = useCallback(async (id: number): Promise<void> => {
    await db.results.delete(id);
    await loadResults();
  }, []);

  const clearAllResults = useCallback(async (): Promise<void> => {
    await db.results.clear();
    await db.weakKeys.clear();
    await db.dailyStats.clear();
    setResults([]);
  }, []);

  // ==================== Analytics ====================

  const getAllResults = useCallback(async (): Promise<TestResult[]> => {
    return db.results.orderBy('date').reverse().toArray();
  }, []);

  const getRecentResults = useCallback(async (limit = 10): Promise<TestResult[]> => {
    return db.results
      .orderBy('date')
      .reverse()
      .limit(limit)
      .toArray();
  }, []);

  const getBestWpm = useCallback(async (): Promise<number> => {
    const results = await db.results.orderBy('wpm').reverse().limit(1).toArray();
    return results[0]?.wpm ?? 0;
  }, []);

  const getAverageWpm = useCallback(async (): Promise<number> => {
    const results = await db.results.toArray();
    if (results.length === 0) return 0;
    const sum = results.reduce((acc, r) => acc + r.wpm, 0);
    return Math.round(sum / results.length);
  }, []);

  const getAverageAccuracy = useCallback(async (): Promise<number> => {
    const results = await db.results.toArray();
    if (results.length === 0) return 0;
    const sum = results.reduce((acc, r) => acc + r.accuracy, 0);
    return Math.round((sum / results.length) * 10) / 10;
  }, []);

  const getTotalTests = useCallback(async (): Promise<number> => {
    return db.results.count();
  }, []);

  const getTotalTimeSpent = useCallback(async (): Promise<number> => {
    const results = await db.results.toArray();
    return results.reduce((acc, r) => acc + (r.duration || 0), 0);
  }, []);

  const getWeakKeys = useCallback(async (): Promise<WeakKeyData[]> => {
    return db.weakKeys
      .orderBy('errorRate')
      .reverse()
      .limit(10)
      .toArray();
  }, []);

  const getDailyStats = useCallback(async (days = 30): Promise<DailyStats[]> => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const startStr = startDate.toISOString().split('T')[0];
    const endStr = endDate.toISOString().split('T')[0];
    
    return db.dailyStats
      .where('date')
      .between(startStr, endStr, true, true)
      .toArray();
  }, []);

  const getResultsBySeed = useCallback(async (seed: string): Promise<TestResult[]> => {
    return db.results.where('seed').equals(seed).toArray();
  }, []);

  // ==================== Settings ====================

  const getSettings = useCallback(async (): Promise<UserSettings | undefined> => {
    return db.settings.get(1);
  }, []);

  const updateSettings = useCallback(async (settings: Partial<UserSettings>): Promise<void> => {
    const existing = await db.settings.get(1);
    if (existing) {
      await db.settings.update(1, settings);
    } else {
      await db.settings.add({
        id: 1,
        username: 'Anonymous',
        soundEnabled: true,
        theme: 'dark',
        fontSize: 'medium',
        smoothCaret: true,
        caretStyle: 'line',
        showWpmDuringTest: true,
        dailyGoal: 15,
        ...settings,
      });
    }
  }, []);

  // ==================== Data Management ====================

  const exportData = useCallback(async (): Promise<string> => {
    const data = {
      version: 1,
      exportDate: new Date().toISOString(),
      results: await db.results.toArray(),
      weakKeys: await db.weakKeys.toArray(),
      dailyStats: await db.dailyStats.toArray(),
      settings: await db.settings.get(1),
    };
    return JSON.stringify(data, null, 2);
  }, []);

  const importData = useCallback(async (jsonData: string): Promise<boolean> => {
    try {
      const data = JSON.parse(jsonData);
      
      if (!data.version || !data.results) {
        throw new Error('Invalid data format');
      }
      
      // Clear existing data
      await db.results.clear();
      await db.weakKeys.clear();
      await db.dailyStats.clear();
      
      // Import results
      if (data.results?.length > 0) {
        // Remove IDs to let IndexedDB assign new ones
        const resultsWithoutIds = data.results.map((r: TestResult) => {
          const { id, ...rest } = r;
          return rest;
        });
        await db.results.bulkAdd(resultsWithoutIds);
      }
      
      // Import weak keys
      if (data.weakKeys?.length > 0) {
        await db.weakKeys.bulkAdd(data.weakKeys);
      }
      
      // Import daily stats
      if (data.dailyStats?.length > 0) {
        await db.dailyStats.bulkAdd(data.dailyStats);
      }
      
      // Import settings
      if (data.settings) {
        await db.settings.put({ ...data.settings, id: 1 });
      }
      
      await loadResults();
      return true;
    } catch (err) {
      console.error('Failed to import data:', err);
      return false;
    }
  }, []);

  const getStorageSize = useCallback(async (): Promise<number> => {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      const estimate = await navigator.storage.estimate();
      return estimate.usage || 0;
    }
    return 0;
  }, []);

  // ==================== Helper Functions ====================

  const updateWeakKeys = async (keys: string[]) => {
    for (const key of keys) {
      const existing = await db.weakKeys.get(key);
      if (existing) {
        await db.weakKeys.update(key, {
          errorCount: existing.errorCount + 1,
          totalAttempts: existing.totalAttempts + 1,
          errorRate: (existing.errorCount + 1) / (existing.totalAttempts + 1),
          lastSeen: Date.now(),
        });
      } else {
        await db.weakKeys.add({
          key,
          errorCount: 1,
          totalAttempts: 1,
          errorRate: 1,
          lastSeen: Date.now(),
        });
      }
    }
  };

  const updateDailyStats = async (result: Omit<TestResult, 'id'>) => {
    const dateStr = new Date(result.date).toISOString().split('T')[0];
    const existing = await db.dailyStats.get(dateStr);
    
    if (existing) {
      const newTotal = existing.testsCompleted + 1;
      await db.dailyStats.update(dateStr, {
        testsCompleted: newTotal,
        averageWpm: Math.round(
          (existing.averageWpm * existing.testsCompleted + result.wpm) / newTotal
        ),
        averageAccuracy: Math.round(
          ((existing.averageAccuracy * existing.testsCompleted + result.accuracy) / newTotal) * 10
        ) / 10,
        timeSpent: existing.timeSpent + result.duration,
        bestWpm: Math.max(existing.bestWpm, result.wpm),
      });
    } else {
      await db.dailyStats.add({
        date: dateStr,
        testsCompleted: 1,
        averageWpm: Math.round(result.wpm),
        averageAccuracy: Math.round(result.accuracy * 10) / 10,
        timeSpent: result.duration,
        bestWpm: result.wpm,
      });
    }
  };

  return {
    results,
    isLoading,
    error,
    saveResult,
    deleteResult,
    clearAllResults,
    getAllResults,
    getRecentResults,
    getBestWpm,
    getAverageWpm,
    getAverageAccuracy,
    getTotalTests,
    getTotalTimeSpent,
    getWeakKeys,
    getDailyStats,
    getResultsBySeed,
    getSettings,
    updateSettings,
    exportData,
    importData,
    getStorageSize,
  };
}

export default useLocalHistory;
