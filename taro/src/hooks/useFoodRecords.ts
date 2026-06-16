import { useCallback, useState } from 'react';
import { useDidShow } from '@tarojs/taro';
import { format } from 'date-fns';
import { storage } from '../utils/storage';

export interface FoodRecord {
  id: string;
  name: string;
  weight: number;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  meal: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  date: string;
  timestamp: number;
}

export interface DailyStats {
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
}

const STORAGE_KEY = 'food_records';

function loadRecordsFromStorage(): FoodRecord[] {
  try {
    const stored = storage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch (error) {
    console.error('Failed to load records:', error);
  }
  return [];
}

export function useFoodRecords() {
  const [records, setRecords] = useState<FoodRecord[]>(() => loadRecordsFromStorage());

  const reload = useCallback(() => {
    setRecords(loadRecordsFromStorage());
  }, []);

  useDidShow(() => {
    reload();
  });

  const saveRecords = (newRecords: FoodRecord[]) => {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(newRecords));
      setRecords(newRecords);
    } catch (error) {
      console.error('Failed to save records:', error);
    }
  };

  const addRecords = (newRecords: Omit<FoodRecord, 'id' | 'timestamp'>[]) => {
    const recordsWithMeta = newRecords.map((record) => ({
      ...record,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now()
    }));

    saveRecords([...records, ...recordsWithMeta]);
  };

  const deleteRecord = (id: string) => {
    saveRecords(records.filter((r) => r.id !== id));
  };

  const updateRecord = (id: string, updates: Partial<FoodRecord>) => {
    saveRecords(records.map((r) => (r.id === id ? { ...r, ...updates } : r)));
  };

  const clearAllRecords = () => {
    saveRecords([]);
  };

  const getRecordsByDate = (date: string): FoodRecord[] => {
    return records.filter((r) => r.date === date);
  };

  const getDailyStats = (date: string): DailyStats => {
    const dayRecords = getRecordsByDate(date);
    return dayRecords.reduce(
      (acc, record) => ({
        calories: acc.calories + record.calories,
        carbs: acc.carbs + record.carbs,
        protein: acc.protein + record.protein,
        fat: acc.fat + record.fat
      }),
      { calories: 0, carbs: 0, protein: 0, fat: 0 }
    );
  };

  const getTodayRecords = (): FoodRecord[] => {
    const today = format(new Date(), 'yyyy-MM-dd');
    return getRecordsByDate(today);
  };

  const getTodayStats = (): DailyStats => {
    const today = format(new Date(), 'yyyy-MM-dd');
    return getDailyStats(today);
  };

  const getTotalDays = (): number => {
    const uniqueDates = new Set(records.map((r) => r.date));
    return uniqueDates.size;
  };

  return {
    records,
    reload,
    addRecords,
    deleteRecord,
    updateRecord,
    clearAllRecords,
    getRecordsByDate,
    getDailyStats,
    getTodayRecords,
    getTodayStats,
    getTotalDays
  };
}
