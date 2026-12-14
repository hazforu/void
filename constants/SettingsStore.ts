import { useEffect, useState } from 'react';
import { storage } from '@/services/storage/storageAdapter';
import { ANALYTICS_DEFAULT_ENABLED } from '@/constants/AnalyticsConfig';

export type LockDelay = 0 | 60 | 300;

export interface AppSettings {
  appLockEnabled: boolean;
  lockDelaySec: LockDelay;
  reducedMotion: boolean;
  gentleRemindersEnabled: boolean;
  analyticsEnabled: boolean;
  hasCompletedOnboarding: boolean;
  lastBackupAt?: string;
  lastBackupPromptDismissedAt?: string;
  androidBackupFolderUri?: string;
}

const STORAGE_KEY = '@void_settings_v1';

const DEFAULTS: AppSettings = {
  appLockEnabled: false,
  lockDelaySec: 0,
  reducedMotion: false,
  gentleRemindersEnabled: true,
  analyticsEnabled: ANALYTICS_DEFAULT_ENABLED,
  hasCompletedOnboarding: false,
};

function hasExistingLocalUserData(): boolean {
  try {
    return Boolean(
      storage.getItem('@void_journal_entries_v1') ||
        storage.getItem('@void_tasks_store_v4') ||
        storage.getItem('@void_daily_moods_v1')
    );
  } catch {
    return false;
  }
}

function load(): AppSettings {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        appLockEnabled: p?.appLockEnabled === true,
        lockDelaySec: p?.lockDelaySec === 60 || p?.lockDelaySec === 300 ? p.lockDelaySec : 0,
        reducedMotion: p?.reducedMotion === true,
        gentleRemindersEnabled: p?.gentleRemindersEnabled !== false,
        analyticsEnabled:
          typeof p?.analyticsEnabled === 'boolean' ? p.analyticsEnabled : ANALYTICS_DEFAULT_ENABLED,
        hasCompletedOnboarding:
          typeof p?.hasCompletedOnboarding === 'boolean'
            ? p.hasCompletedOnboarding
            : hasExistingLocalUserData(),
        lastBackupAt: typeof p?.lastBackupAt === 'string' ? p.lastBackupAt : undefined,
        lastBackupPromptDismissedAt:
          typeof p?.lastBackupPromptDismissedAt === 'string' ? p.lastBackupPromptDismissedAt : undefined,
        androidBackupFolderUri:
          typeof p?.androidBackupFolderUri === 'string' ? p.androidBackupFolderUri : undefined,
      };
    }
  } catch {}
  return {
    ...DEFAULTS,
    hasCompletedOnboarding: hasExistingLocalUserData(),
  };
}

let current: AppSettings = load();
const listeners = new Set<() => void>();

export function getSettings(): AppSettings {
  return current;
}

export function updateSettings(patch: Partial<AppSettings>): void {
  current = { ...current, ...patch };
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch (err) {
    if (__DEV__) console.warn('Failed to persist settings:', err);
  }
  listeners.forEach((fn) => fn());
}

export function resetSettings(): void {
  current = { ...DEFAULTS };
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {}
  listeners.forEach((fn) => fn());
}

export function useSettings() {
  const [state, setState] = useState<AppSettings>(current);

  useEffect(() => {
    const cb = () => setState(current);
    listeners.add(cb);
    cb();
    return () => {
      listeners.delete(cb);
    };
  }, []);

  return { ...state, update: updateSettings };
}
