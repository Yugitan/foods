import { useState, useEffect } from 'react';

export interface FoodRecord {
  id: string;
  name: string;
  weight: number;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  meal: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  date: string; // YYYY-MM-DD
  timestamp: number;
}

export interface DailyStats {
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
}

const STORAGE_KEY = 'food_records';

export function useFoodRecords() {
  const [records, setRecords] = useState<FoodRecord[]>([]);

  // 从localStorage加载数据
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setRecords(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load records:', error);
    }
  }, []);

  // 保存数据到localStorage
  const saveRecords = (newRecords: FoodRecord[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newRecords));
      setRecords(newRecords);
    } catch (error) {
      console.error('Failed to save records:', error);
    }
  };

  // 添加记录
  const addRecords = (newRecords: Omit<FoodRecord, 'id' | 'timestamp'>[]) => {
    const recordsWithMeta = newRecords.map((record) => ({
      ...record,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now()
    }));

    saveRecords([...records, ...recordsWithMeta]);
  };

  // 删除记录
  const deleteRecord = (id: string) => {
    saveRecords(records.filter((r) => r.id !== id));
  };

  // 更新记录
  const updateRecord = (id: string, updates: Partial<FoodRecord>) => {
    saveRecords(
      records.map((r) => (r.id === id ? { ...r, ...updates } : r))
    );
  };

  // 清除所有记录
  const clearAllRecords = () => {
    saveRecords([]);
  };

  // 获取指定日期的记录
  const getRecordsByDate = (date: string): FoodRecord[] => {
    return records.filter((r) => r.date === date);
  };

  // 计算指定日期的统计数据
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

  // 获取今日记录
  const getTodayRecords = (): FoodRecord[] => {
    const today = new Date().toISOString().split('T')[0];
    return getRecordsByDate(today);
  };

  // 获取今日统计
  const getTodayStats = (): DailyStats => {
    const today = new Date().toISOString().split('T')[0];
    return getDailyStats(today);
  };

  // 获取记录总天数
  const getTotalDays = (): number => {
    const uniqueDates = new Set(records.map((r) => r.date));
    return uniqueDates.size;
  };

  return {
    records,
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
