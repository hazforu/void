import { useState, useEffect } from 'react';
import { AppState } from 'react-native';
import { storage } from '@/services/storage/storageAdapter';
import { Palette } from './Colors';

export type MoodType =
  | 'Joyful'
  | 'Calm'
  | 'Loved'
  | 'Grateful'
  | 'Tired'
  | 'Anxious'
  | 'Heavy'
  | 'Angry';

export interface MoodConfigItem {
  name: MoodType;
  color: string;
}

export const moodConfig: Record<MoodType, MoodConfigItem> = {
  Joyful: { name: 'Joyful', color: Palette.moodJoyful },
  Calm: { name: 'Calm', color: Palette.moodCalm },
  Loved: { name: 'Loved', color: Palette.moodLoved },
  Grateful: { name: 'Grateful', color: Palette.moodGrateful },
  Tired: { name: 'Tired', color: Palette.moodTired },
  Anxious: { name: 'Anxious', color: Palette.moodAnxious },
  Heavy: { name: 'Heavy', color: Palette.moodHeavy },
  Angry: { name: 'Angry', color: Palette.moodAngry },
};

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

function flushMoodPersistence() {
  if (moodPersistTimeout) {
    clearTimeout(moodPersistTimeout);
    moodPersistTimeout = null;
  }
  try {
    storage.setItem(STORAGE_KEY_MOODS, JSON.stringify(memoryMoods));
  } catch (err) {
    if (__DEV__) {
      console.warn('Failed to persist daily moods:', err);
    }
  }
}

function persistMoods() {
  if (moodPersistTimeout) {
    clearTimeout(moodPersistTimeout);
  }
  moodPersistTimeout = setTimeout(() => {
    flushMoodPersistence();
  }, 300);
}

try {
  AppState.addEventListener('change', (nextState) => {
    if (nextState.match(/inactive|background/)) {
      flushMoodPersistence();
    }
  });
} catch {}

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
  persistMoods();
}

import { formatDateKey, getTodayDateKey } from '@/utils/date';
export { formatDateKey, getTodayDateKey };

export function getMoodForDate(dateKey: string): MoodType | null {
  return memoryMoods[dateKey] || null;
}

export function getTodayMood(): MoodType | null {
  return getMoodForDate(getTodayDateKey());
}

export function setDailyMood(mood: MoodType, dateKey: string = getTodayDateKey()): void {
  memoryMoods[dateKey] = mood;
  notify();
  flushMoodPersistence();
}

export function getAllRecordedMoods(): Record<string, MoodType> {
  return { ...memoryMoods };
}

export function importMoodData(data?: Record<string, MoodType>) {
  memoryMoods = data && typeof data === 'object' ? { ...data } : {};
  listeners.forEach((fn) => fn());
  flushMoodPersistence();
}

export function resetMoodStore() {
  if (moodPersistTimeout) {
    clearTimeout(moodPersistTimeout);
    moodPersistTimeout = null;
  }
  memoryMoods = {};
  try {
    storage.removeItem(STORAGE_KEY_MOODS);
  } catch {}
  listeners.forEach((fn) => fn());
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
