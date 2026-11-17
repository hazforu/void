import { useState, useEffect } from 'react';
import { storage } from '@/services/storage/storageAdapter';

export type MoodType =
  | 'Joyful'
  | 'Calm'
  | 'Loved'
  | 'Grateful'
  | 'Tired'
  | 'Anxious'
  | 'Heavy'
  | 'Angry';

export interface MoodRecord {
  dateKey: string;
  mood: MoodType;
  updatedAt: string;
}

const STORAGE_KEY_MOODS = '@void_daily_moods_v1';

let memoryMoods: Record<string, MoodType> = {};

function loadMoodsFromStorage() {
  try {
    const raw = storage.getItem(STORAGE_KEY_MOODS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        memoryMoods = parsed;
      }
    }
  } catch { }
}

loadMoodsFromStorage();

let moodPersistTimeout: any = null;

function persistMoods() {
  if (moodPersistTimeout) {
    clearTimeout(moodPersistTimeout);
  }
  moodPersistTimeout = setTimeout(() => {
    try {
      storage.setItem(STORAGE_KEY_MOODS, JSON.stringify(memoryMoods));
    } catch (err) {
      if (__DEV__) {
        console.warn('Failed to persist daily moods:', err);
      }
    }
  }, 300);
}

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
  persistMoods();
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayDateKey(): string {
  return formatDateKey(new Date());
}

export function getMoodForDate(dateKey: string): MoodType | null {
  return memoryMoods[dateKey] || null;
}

export function getTodayMood(): MoodType | null {
  return getMoodForDate(getTodayDateKey());
}

export function setDailyMood(mood: MoodType, dateKey: string = getTodayDateKey()): void {
  memoryMoods[dateKey] = mood;
  notify();
}

export function getAllRecordedMoods(): Record<string, MoodType> {
  return { ...memoryMoods };
}

export function useMoodStore() {
  const [moods, setMoods] = useState<Record<string, MoodType>>(() => ({ ...memoryMoods }));

  useEffect(() => {
    const cb = () => setMoods({ ...memoryMoods });
    listeners.add(cb);
    return () => {
      listeners.delete(cb);
    };
  }, []);

  const todayKey = getTodayDateKey();
  const todayMood = moods[todayKey] || null;

  return {
    todayMood,
    todayKey,
    getMoodForDate: (dateKey: string) => moods[dateKey] || null,
    setDailyMood,
    allMoods: moods
  };
}
