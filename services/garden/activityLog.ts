import { AppState } from 'react-native';
import { storage } from '@/services/storage/storageAdapter';
import { getTasksState, formatLocalDate } from '@/constants/TasksStore';
import { getJournalEntries, getFirstLaunchDate } from '@/constants/JournalStore';

export type ActivityType = 'task' | 'habit' | 'journal' | 'urge' | 'reset_day';

export interface ActivityLogEntry {
  id: string;
  dateKey: string;
  type: ActivityType;
  timestamp: number;
  label?: string;
}

const STORAGE_KEY_ACTIVITY_LOG = '@void_garden_activity_log_v1';

let cachedLog: ActivityLogEntry[] | null = null;
let logPersistTimeout: any = null;

function loadActivityLog(): ActivityLogEntry[] {
  if (cachedLog) return cachedLog;
  try {
    const raw = storage.getItem(STORAGE_KEY_ACTIVITY_LOG);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        cachedLog = parsed;
        return cachedLog;
      }
    }
  } catch {}
  cachedLog = [];
  return cachedLog;
}

function flushActivityLogPersistence() {
  if (logPersistTimeout) {
    clearTimeout(logPersistTimeout);
    logPersistTimeout = null;
  }
  try {
    storage.setItem(STORAGE_KEY_ACTIVITY_LOG, JSON.stringify(cachedLog || []));
  } catch (err) {
    if (__DEV__) {
      console.warn('Failed to persist activity log:', err);
    }
  }
}

function persistActivityLog() {
  if (logPersistTimeout) {
    clearTimeout(logPersistTimeout);
  }
  logPersistTimeout = setTimeout(() => {
    flushActivityLogPersistence();
  }, 250);
}

try {
  AppState.addEventListener('change', (nextState) => {
    if (nextState.match(/inactive|background/)) {
      flushActivityLogPersistence();
    }
  });
} catch {}

export function getActivityLog(): ActivityLogEntry[] {
  return loadActivityLog();
}

export function exportActivityLog(): ActivityLogEntry[] {
  return [...loadActivityLog()];
}

export function importActivityLog(entries?: ActivityLogEntry[]) {
  if (logPersistTimeout) {
    clearTimeout(logPersistTimeout);
    logPersistTimeout = null;
  }
  cachedLog = Array.isArray(entries) ? entries : [];
  flushActivityLogPersistence();
}

export function resetActivityLog() {
  if (logPersistTimeout) {
    clearTimeout(logPersistTimeout);
    logPersistTimeout = null;
  }
  cachedLog = [];
  try {
    storage.removeItem(STORAGE_KEY_ACTIVITY_LOG);
  } catch {}
}

export function appendActivity(entry: {
  id?: string;
  dateKey: string;
  type: ActivityType;
  timestamp?: number;
  label?: string;
}) {
  const log = loadActivityLog();
  const entryId = entry.id || `act_${entry.type}_${entry.dateKey}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  if (log.some((item) => item.id === entryId)) {
    return;
  }
  const newEntry: ActivityLogEntry = {
    id: entryId,
    dateKey: entry.dateKey,
    type: entry.type,
    timestamp: entry.timestamp || Date.now(),
    label: entry.label
  };
  cachedLog = [...log, newEntry];
  persistActivityLog();
}

export function syncActivityLog(): ActivityLogEntry[] {
  const log = loadActivityLog();
  const existingIds = new Set(log.map((item) => item.id));
  const newEntries: ActivityLogEntry[] = [];
  const tasksState = getTasksState();
  const journalEntries = getJournalEntries();
  const fallbackLaunch = getFirstLaunchDate();
  const now = new Date();

  tasksState.tasks.forEach((t) => {
    if (t.completed) {
      const entryId = `task_${t.id}`;
      if (!existingIds.has(entryId)) {
        const d = t.completedAt
          ? new Date(t.completedAt)
          : t.createdAt
          ? new Date(t.createdAt)
          : now;
        const dateKey = formatLocalDate(d);
        newEntries.push({
          id: entryId,
          dateKey,
          type: 'task',
          timestamp: d.getTime(),
          label: t.title
        });
        existingIds.add(entryId);
      }
    }
  });

  tasksState.habits.forEach((h) => {
    (h.completedDates || []).forEach((dateStr) => {
      const entryId = `habit_${h.id}_${dateStr}`;
      if (!existingIds.has(entryId)) {
        const parts = dateStr.split('-');
        const d = parts.length === 3 ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])) : now;
        newEntries.push({
          id: entryId,
          dateKey: dateStr,
          type: 'habit',
          timestamp: d.getTime(),
          label: h.name
        });
        existingIds.add(entryId);
      }
    });
  });

  (tasksState.reset?.completedDays || []).forEach((dateStr) => {
    const entryId = `reset_${dateStr}`;
    if (!existingIds.has(entryId)) {
      const parts = dateStr.split('-');
      const d = parts.length === 3 ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])) : now;
      newEntries.push({
        id: entryId,
        dateKey: dateStr,
        type: 'reset_day',
        timestamp: d.getTime(),
        label: 'Clean day'
      });
      existingIds.add(entryId);
    }
  });

  (tasksState.reset?.urgesResisted || []).forEach((u, idx) => {
    const d = u.timestamp ? new Date(u.timestamp) : now;
    const dateKey = u.date || formatLocalDate(d);
    const entryId = `urge_${u.id || `${u.timestamp || 'ts'}_${idx}`}_${dateKey}`;
    if (!existingIds.has(entryId)) {
      newEntries.push({
        id: entryId,
        dateKey,
        type: 'urge',
        timestamp: d.getTime(),
        label: 'Resisted urge'
      });
      existingIds.add(entryId);
    }
  });

  journalEntries.forEach((j) => {
    const entryId = `journal_${j.id}`;
    if (!existingIds.has(entryId)) {
      const d = new Date(j.createdAt || fallbackLaunch);
      const dateKey = formatLocalDate(d);
      newEntries.push({
        id: entryId,
        dateKey,
        type: 'journal',
        timestamp: d.getTime(),
        label: j.title || 'Journal entry'
      });
      existingIds.add(entryId);
    }
  });

  if (newEntries.length > 0) {
    cachedLog = [...log, ...newEntries];
    persistActivityLog();
  }

  return cachedLog || [];
}

export function clearActivityLogForReset() {
  cachedLog = [];
  try {
    storage.removeItem(STORAGE_KEY_ACTIVITY_LOG);
  } catch {}
}
