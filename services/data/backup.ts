import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';

import {
  exportTasksData,
  importTasksData,
  resetTasksStore,
  resyncAllReminders
} from '@/constants/TasksStore';
import {
  exportJournalData,
  importJournalData,
  resetJournalStore
} from '@/constants/JournalStore';
import {
  exportFoldersData,
  importFoldersData,
  resetFoldersStore
} from '@/constants/FoldersStore';
import {
  getAllRecordedMoods,
  importMoodData,
  resetMoodStore
} from '@/constants/MoodStore';
import {
  exportGardenSettings,
  importGardenSettings,
  resetGardenStore
} from '@/constants/GardenStore';
import {
  exportActivityLog,
  importActivityLog,
  resetActivityLog
} from '@/services/garden/activityLog';
import { resetStageUnlocks } from '@/services/garden/deriveGarden';
import {
  getSettings,
  updateSettings,
  resetSettings,
  type AppSettings
} from '@/constants/SettingsStore';
import { cancelAllScheduledNotifications } from '@/services/notifications';
import { clearAllJournalPhotos } from '@/utils/media';
import { formatLocalDate } from '@/utils/date';

const BACKUP_VERSION = 1;

export interface VoidBackupPayload {
  version: number;
  exportedAt: string;
  tasksStore: ReturnType<typeof exportTasksData>;
  journalStore: ReturnType<typeof exportJournalData>;
  foldersStore: ReturnType<typeof exportFoldersData>;
  moods: ReturnType<typeof getAllRecordedMoods>;
  gardenSettings: ReturnType<typeof exportGardenSettings>;
  activityLog: ReturnType<typeof exportActivityLog>;
  settings: ReturnType<typeof getSettings>;
}

export function buildBackupPayload(): VoidBackupPayload {
  return {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    tasksStore: exportTasksData(),
    journalStore: exportJournalData(),
    foldersStore: exportFoldersData(),
    moods: getAllRecordedMoods(),
    gardenSettings: exportGardenSettings(),
    activityLog: exportActivityLog(),
    settings: getSettings()
  };
}

export async function exportAllDataToFile(): Promise<{ ok: boolean; message?: string }> {
  try {
    const payload = buildBackupPayload();
    const json = JSON.stringify(payload, null, 2);
    const filename = `void-backup-${formatLocalDate(new Date())}.json`;

    if (Platform.OS === 'web') {
      if (typeof document !== 'undefined' && typeof Blob !== 'undefined') {
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return { ok: true };
      }
      return { ok: false, message: 'Download is not available in this browser.' };
    }

    const baseDir = FileSystem.cacheDirectory || FileSystem.documentDirectory;
    if (!baseDir) {
      return { ok: false, message: 'Device storage is unavailable.' };
    }
    const fileUri = `${baseDir}${filename}`;
    await FileSystem.writeAsStringAsync(fileUri, json, {
      encoding: FileSystem.EncodingType.UTF8
    });

    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) {
      return { ok: true, message: `Saved backup to ${filename}` };
    }
    await Sharing.shareAsync(fileUri, {
      mimeType: 'application/json',
      dialogTitle: 'Export Unencrypted VOID Backup',
      UTI: 'public.json'
    });
    return { ok: true };
  } catch {
    return { ok: false, message: 'Could not export backup file.' };
  }
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function validateBackupPayload(parsed: unknown): parsed is Partial<VoidBackupPayload> {
  if (!isPlainObject(parsed)) return false;
  if (parsed.version !== BACKUP_VERSION) return false;
  if (parsed.exportedAt !== undefined && (typeof parsed.exportedAt !== 'string' || isNaN(Date.parse(parsed.exportedAt)))) {
    return false;
  }

  const hasSection =
    parsed.tasksStore !== undefined ||
    parsed.journalStore !== undefined ||
    parsed.foldersStore !== undefined ||
    parsed.moods !== undefined ||
    parsed.gardenSettings !== undefined ||
    parsed.activityLog !== undefined;
  if (!hasSection) return false;

  if (parsed.tasksStore !== undefined) {
    if (!isPlainObject(parsed.tasksStore)) return false;
    const ts = parsed.tasksStore;
    if (ts.tasks !== undefined && (!Array.isArray(ts.tasks) || !ts.tasks.every((t) => isPlainObject(t) && typeof t.id === 'string' && typeof t.title === 'string'))) {
      return false;
    }
    if (ts.habits !== undefined && (!Array.isArray(ts.habits) || !ts.habits.every((h) => isPlainObject(h) && typeof h.id === 'string' && typeof h.name === 'string'))) {
      return false;
    }
    if (ts.reset !== undefined && !isPlainObject(ts.reset)) return false;
    if (ts.archivedGoals !== undefined && (!Array.isArray(ts.archivedGoals) || !ts.archivedGoals.every(isPlainObject))) return false;
    if (ts.fireflies !== undefined && (!Array.isArray(ts.fireflies) || !ts.fireflies.every(isPlainObject))) return false;
  }

  if (parsed.journalStore !== undefined) {
    if (!isPlainObject(parsed.journalStore)) return false;
    const js = parsed.journalStore;
    if (js.journalEntries !== undefined && (!Array.isArray(js.journalEntries) || !js.journalEntries.every((e) => isPlainObject(e) && typeof e.id === 'string'))) {
      return false;
    }
    if (js.dreamEntries !== undefined && (!Array.isArray(js.dreamEntries) || !js.dreamEntries.every((d) => isPlainObject(d) && typeof d.id === 'string'))) {
      return false;
    }
    if (js.firstLaunchDate !== undefined && typeof js.firstLaunchDate !== 'string') return false;
  }

  if (parsed.foldersStore !== undefined) {
    if (!isPlainObject(parsed.foldersStore)) return false;
    const fs = parsed.foldersStore;
    if (fs.folders !== undefined && (!Array.isArray(fs.folders) || !fs.folders.every((f) => isPlainObject(f) && typeof f.id === 'string' && typeof f.name === 'string'))) {
      return false;
    }
    if (fs.notes !== undefined && (!Array.isArray(fs.notes) || !fs.notes.every((n) => isPlainObject(n) && typeof n.id === 'string'))) {
      return false;
    }
    if (fs.dumpItems !== undefined && (!Array.isArray(fs.dumpItems) || !fs.dumpItems.every((d) => isPlainObject(d) && typeof d.id === 'string' && typeof d.text === 'string'))) {
      return false;
    }
  }

  if (parsed.moods !== undefined) {
    if (!isPlainObject(parsed.moods)) return false;
    const validMoods = new Set(['Joyful', 'Calm', 'Anxious', 'Heavy']);
    for (const v of Object.values(parsed.moods)) {
      if (typeof v !== 'string' || !validMoods.has(v)) return false;
    }
  }

  if (parsed.gardenSettings !== undefined && !isPlainObject(parsed.gardenSettings)) {
    return false;
  }

  if (parsed.activityLog !== undefined) {
    if (!Array.isArray(parsed.activityLog) || !parsed.activityLog.every((a) => isPlainObject(a) && typeof a.id === 'string' && typeof a.dateKey === 'string' && typeof a.type === 'string')) {
      return false;
    }
  }

  if (parsed.settings !== undefined && !isPlainObject(parsed.settings)) {
    return false;
  }

  return true;
}

function applyBackupJson(raw: string): { ok: boolean; message?: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, message: 'Failed to read backup JSON.' };
  }

  if (!validateBackupPayload(parsed)) {
    return { ok: false, message: 'This file is not a valid VOID backup. Nothing was changed.' };
  }

  if (parsed.journalStore) importJournalData(parsed.journalStore);
  if (parsed.foldersStore) importFoldersData(parsed.foldersStore);
  if (parsed.moods) importMoodData(parsed.moods);
  if (parsed.activityLog) importActivityLog(parsed.activityLog);
  if (parsed.tasksStore) importTasksData(parsed.tasksStore);
  if (parsed.settings) {
    const safePatch: Partial<AppSettings> = {};
    if (typeof parsed.settings.reducedMotion === 'boolean') {
      safePatch.reducedMotion = parsed.settings.reducedMotion;
    }
    if (typeof parsed.settings.gentleRemindersEnabled === 'boolean') {
      safePatch.gentleRemindersEnabled = parsed.settings.gentleRemindersEnabled;
    }
    if (Object.keys(safePatch).length > 0) {
      updateSettings(safePatch);
    }
  }
  if (parsed.gardenSettings) importGardenSettings(parsed.gardenSettings);

  resyncAllReminders(getSettings().gentleRemindersEnabled).catch(() => {});
  return { ok: true };
}

export async function importAllDataFromFile(): Promise<{ ok: boolean; cancelled?: boolean; message?: string }> {
  try {
    const picked = await DocumentPicker.getDocumentAsync({
      type: ['application/json', 'text/plain', '*/*'],
      copyToCacheDirectory: true
    });
    if (picked.canceled || !picked.assets || picked.assets.length === 0) {
      return { ok: false, cancelled: true };
    }

    const asset = picked.assets[0];
    let raw = '';
    if (Platform.OS === 'web' && asset.file) {
      raw = await asset.file.text();
    } else if (asset.uri) {
      raw = await FileSystem.readAsStringAsync(asset.uri, {
        encoding: FileSystem.EncodingType.UTF8
      });
    }
    if (!raw) {
      return { ok: false, message: 'The selected file was empty.' };
    }
    return applyBackupJson(raw);
  } catch {
    return { ok: false, message: 'Could not import backup file.' };
  }
}

export async function eraseAllLocalData(): Promise<void> {
  await cancelAllScheduledNotifications();
  resetStageUnlocks();
  resetActivityLog();
  resetJournalStore();
  resetFoldersStore();
  resetMoodStore();
  resetTasksStore();
  resetSettings();
  resetGardenStore();
  await clearAllJournalPhotos();
}
