import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import JSZip from 'jszip';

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
  resetGardenStore,
  resetGardenToBeginning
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
import {
  clearAllJournalPhotos,
  commitStagedJournalPhotos,
  discardStagedJournalPhotos,
  extractJournalPhotoFilename,
  isSafePhotoFilename,
  listJournalPhotoFiles,
  readJournalPhotoBase64,
  stageJournalPhotos
} from '@/utils/media';
import { formatLocalDate } from '@/utils/date';
import {
  base64ToBytes,
  bytesToBase64,
  decodeUtf8Bytes,
  decryptBackupBytes,
  encryptBackupBytes,
  parseEncryptedBackupEnvelope,
  type EncryptedBackupEnvelope
} from './backupCrypto';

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
  settings: Pick<AppSettings, 'reducedMotion' | 'gentleRemindersEnabled'>;
}

export type PickedBackupSource =
  | { kind: 'encrypted'; envelope: EncryptedBackupEnvelope; filename?: string }
  | { kind: 'zip'; bytes: Uint8Array; filename?: string }
  | { kind: 'json'; payload: Partial<VoidBackupPayload>; filename?: string };

export function buildBackupPayload(): VoidBackupPayload {
  const settings = getSettings();
  return {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    tasksStore: exportTasksData(),
    journalStore: exportJournalData(),
    foldersStore: exportFoldersData(),
    moods: getAllRecordedMoods(),
    gardenSettings: exportGardenSettings(),
    activityLog: exportActivityLog(),
    settings: {
      reducedMotion: settings.reducedMotion,
      gentleRemindersEnabled: settings.gentleRemindersEnabled
    }
  };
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

function applyValidatedPayload(parsed: Partial<VoidBackupPayload>) {
  if (parsed.journalStore) importJournalData(parsed.journalStore);
  if (parsed.foldersStore) importFoldersData(parsed.foldersStore);
  if (parsed.moods) importMoodData(parsed.moods);
  if (parsed.activityLog) importActivityLog(parsed.activityLog);
  if (parsed.tasksStore) importTasksData(parsed.tasksStore);
  if (parsed.settings) {
    const safePatch: Partial<AppSettings> = { hasCompletedOnboarding: true };
    if (typeof parsed.settings.reducedMotion === 'boolean') {
      safePatch.reducedMotion = parsed.settings.reducedMotion;
    }
    if (typeof parsed.settings.gentleRemindersEnabled === 'boolean') {
      safePatch.gentleRemindersEnabled = parsed.settings.gentleRemindersEnabled;
    }
    updateSettings(safePatch);
  } else {
    updateSettings({ hasCompletedOnboarding: true });
  }
  if (parsed.gardenSettings) {
    importGardenSettings(parsed.gardenSettings);
  } else {
    resetGardenToBeginning();
  }

  resyncAllReminders(getSettings().gentleRemindersEnabled).catch(() => {});
}

async function buildBackupZipBytes(): Promise<{ bytes: Uint8Array; photoCount: number }> {
  const payload = buildBackupPayload();
  const zip = new JSZip();
  zip.file('backup.json', JSON.stringify(payload, null, 2));

  const filenames = new Set<string>(await listJournalPhotoFiles());
  const addPhotos = (items?: { photos?: (number | string)[] }[]) => {
    if (!Array.isArray(items)) return;
    for (const item of items) {
      if (!Array.isArray(item.photos)) continue;
      for (const p of item.photos) {
        if (typeof p === 'string') {
          const name = extractJournalPhotoFilename(p);
          if (isSafePhotoFilename(name)) filenames.add(name);
        }
      }
    }
  };
  addPhotos(payload.journalStore.journalEntries);
  addPhotos(payload.journalStore.dreamEntries);
  addPhotos(payload.foldersStore.notes);

  let photoCount = 0;
  for (const name of filenames) {
    const b64 = await readJournalPhotoBase64(name);
    if (b64) {
      zip.file(`photos/${name}`, b64, { base64: true });
      photoCount++;
    }
  }

  const bytes = await zip.generateAsync({
    type: 'uint8array',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 }
  });
  return { bytes, photoCount };
}

export async function pickAndroidBackupFolder(): Promise<string | null> {
  if (Platform.OS !== 'android') return null;
  try {
    const perm = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
    if (!perm.granted || !perm.directoryUri) {
      return null;
    }
    updateSettings({ androidBackupFolderUri: perm.directoryUri });
    return perm.directoryUri;
  } catch {
    return null;
  }
}

export async function exportBackupData(options?: {
  passphrase?: string;
  destination?: 'share' | 'saf';
}): Promise<{ ok: boolean; cancelled?: boolean; message?: string; photoCount?: number; encrypted?: boolean }> {
  try {
    const passphrase = options?.passphrase?.trim() || '';
    const useEncryption = passphrase.length > 0;
    const dateStr = formatLocalDate(new Date());
    const { bytes: zipBytes, photoCount } = await buildBackupZipBytes();

    const baseName = `void-backup-${dateStr}`;
    const filename = useEncryption ? `${baseName}.void.json` : `${baseName}.zip`;
    const mimeType = useEncryption ? 'application/json' : 'application/zip';
    const textOrBase64 = useEncryption
      ? await encryptBackupBytes(zipBytes, passphrase)
      : bytesToBase64(zipBytes);
    const encoding = useEncryption
      ? FileSystem.EncodingType.UTF8
      : FileSystem.EncodingType.Base64;

    if (options?.destination === 'saf' && Platform.OS === 'android') {
      let folderUri: string | null | undefined = getSettings().androidBackupFolderUri;
      if (!folderUri) {
        folderUri = await pickAndroidBackupFolder();
        if (!folderUri) {
          return { ok: false, cancelled: true };
        }
      }

      const writeToFolder = async (targetDir: string) => {
        const safName = useEncryption ? `${baseName}.void` : baseName;
        const createdUri = await FileSystem.StorageAccessFramework.createFileAsync(
          targetDir,
          safName,
          mimeType
        );
        await FileSystem.StorageAccessFramework.writeAsStringAsync(createdUri, textOrBase64, {
          encoding
        });
      };

      try {
        await writeToFolder(folderUri);
      } catch {
        const refreshedUri = await pickAndroidBackupFolder();
        if (!refreshedUri) {
          return { ok: false, cancelled: true };
        }
        await writeToFolder(refreshedUri);
      }

      updateSettings({ lastBackupAt: new Date().toISOString() });
      return {
        ok: true,
        encrypted: useEncryption,
        photoCount,
        message: `Saved ${filename} to your chosen backup folder (${photoCount} ${photoCount === 1 ? 'photo' : 'photos'}).`
      };
    }

    if (Platform.OS === 'web') {
      if (typeof document !== 'undefined' && typeof Blob !== 'undefined') {
        const blobPart: BlobPart = useEncryption
          ? textOrBase64
          : (new Uint8Array(zipBytes) as unknown as BlobPart);
        const blob = new Blob([blobPart], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        updateSettings({ lastBackupAt: new Date().toISOString() });
        return { ok: true, encrypted: useEncryption, photoCount };
      }
      return { ok: false, message: 'Download is not available in this browser.' };
    }

    const baseDir = FileSystem.cacheDirectory || FileSystem.documentDirectory;
    if (!baseDir) {
      return { ok: false, message: 'Device storage is unavailable.' };
    }
    const fileUri = `${baseDir}${filename}`;
    await FileSystem.writeAsStringAsync(fileUri, textOrBase64, { encoding });

    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) {
      updateSettings({ lastBackupAt: new Date().toISOString() });
      return { ok: true, encrypted: useEncryption, photoCount, message: `Saved ${filename}` };
    }

    await Sharing.shareAsync(fileUri, {
      mimeType,
      dialogTitle: useEncryption ? 'Export Encrypted VOID Backup' : 'Export VOID Backup Archive',
      UTI: useEncryption ? 'public.json' : 'public.zip-archive'
    });
    updateSettings({ lastBackupAt: new Date().toISOString() });
    return { ok: true, encrypted: useEncryption, photoCount };
  } catch {
    return { ok: false, message: 'Could not export backup file.' };
  }
}

export async function pickBackupFileForRestore(): Promise<{
  ok: boolean;
  cancelled?: boolean;
  message?: string;
  source?: PickedBackupSource;
}> {
  try {
    const picked = await DocumentPicker.getDocumentAsync({
      type: '*/*',
      copyToCacheDirectory: true
    });
    if (picked.canceled || !picked.assets || picked.assets.length === 0) {
      return { ok: false, cancelled: true };
    }

    const asset = picked.assets[0];
    let bytes: Uint8Array;
    if (Platform.OS === 'web') {
      if (asset.file) {
        const buf = await asset.file.arrayBuffer();
        bytes = new Uint8Array(buf);
      } else if (asset.uri) {
        const resp = await fetch(asset.uri);
        const buf = await resp.arrayBuffer();
        bytes = new Uint8Array(buf);
      } else {
        return { ok: false, message: 'Could not read that file.' };
      }
    } else if (asset.uri) {
      const b64 = await FileSystem.readAsStringAsync(asset.uri, {
        encoding: FileSystem.EncodingType.Base64
      });
      if (!b64) {
        return { ok: false, message: 'The selected file was empty.' };
      }
      bytes = base64ToBytes(b64);
    } else {
      return { ok: false, message: 'Could not read that file.' };
    }

    if (bytes.length === 0) {
      return { ok: false, message: 'The selected file was empty.' };
    }

    const isZip =
      bytes.length >= 4 &&
      bytes[0] === 0x50 &&
      bytes[1] === 0x4b &&
      (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07);

    if (isZip) {
      return {
        ok: true,
        source: { kind: 'zip', bytes, filename: asset.name }
      };
    }

    const text = decodeUtf8Bytes(bytes);
    const envelope = parseEncryptedBackupEnvelope(text);
    if (envelope) {
      return {
        ok: true,
        source: { kind: 'encrypted', envelope, filename: asset.name }
      };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return { ok: false, message: 'Failed to read backup file. Select a VOID backup file.' };
    }

    if (!validateBackupPayload(parsed)) {
      return { ok: false, message: 'This file is not a valid VOID backup. Nothing was changed.' };
    }

    return {
      ok: true,
      source: { kind: 'json', payload: parsed, filename: asset.name }
    };
  } catch {
    return { ok: false, message: 'Could not read that backup file.' };
  }
}

async function restoreFromZipBytes(zipBytes: Uint8Array): Promise<{ ok: boolean; message?: string; photoCount?: number }> {
  try {
    const zip = await JSZip.loadAsync(zipBytes);
    const manifestFile = zip.file('backup.json');
    if (!manifestFile) {
      return { ok: false, message: 'This backup archive is missing backup data. Nothing was changed.' };
    }
    const jsonRaw = await manifestFile.async('string');
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonRaw);
    } catch {
      return { ok: false, message: 'Corrupted backup metadata. Nothing was changed.' };
    }
    if (!validateBackupPayload(parsed)) {
      return { ok: false, message: 'This file is not a valid VOID backup. Nothing was changed.' };
    }

    const extractedPhotos: { filename: string; base64: string }[] = [];
    const entries = Object.entries(zip.files);
    for (const [entryPath, fileObj] of entries) {
      if (fileObj.dir || !entryPath.startsWith('photos/')) continue;
      const filename = entryPath.slice('photos/'.length);
      if (!isSafePhotoFilename(filename)) continue;
      const b64 = await fileObj.async('base64');
      extractedPhotos.push({ filename, base64: b64 });
    }

    await stageJournalPhotos(extractedPhotos);
    const previousSnapshot = buildBackupPayload();
    try {
      applyValidatedPayload(parsed);
      await commitStagedJournalPhotos(extractedPhotos.length > 0);
      return { ok: true, photoCount: extractedPhotos.length };
    } catch {
      applyValidatedPayload(previousSnapshot);
      await discardStagedJournalPhotos();
      return { ok: false, message: 'Failed to finalize restore. Nothing was changed.' };
    }
  } catch {
    await discardStagedJournalPhotos();
    return { ok: false, message: 'Failed to unpack backup archive. Nothing was changed.' };
  }
}

export async function restoreBackupFromSource(
  source: PickedBackupSource,
  passphrase?: string
): Promise<{ ok: boolean; wrongPassphrase?: boolean; message?: string; photoCount?: number }> {
  if (source.kind === 'json') {
    applyValidatedPayload(source.payload);
    return { ok: true, photoCount: 0 };
  }

  if (source.kind === 'zip') {
    return restoreFromZipBytes(source.bytes);
  }

  const trimmed = passphrase || '';
  if (!trimmed) {
    return { ok: false, wrongPassphrase: true, message: 'Enter the backup passphrase.' };
  }

  let decryptedBytes: Uint8Array;
  try {
    decryptedBytes = await decryptBackupBytes(source.envelope, trimmed);
  } catch {
    return {
      ok: false,
      wrongPassphrase: true,
      message: 'Incorrect passphrase or corrupted backup file.'
    };
  }

  return restoreFromZipBytes(decryptedBytes);
}

export function getDaysSinceLastBackup(lastBackupAt?: string): number | null {
  if (!lastBackupAt) return null;
  const ts = Date.parse(lastBackupAt);
  if (isNaN(ts)) return null;
  return Math.max(0, Math.floor((Date.now() - ts) / 86400000));
}

export function formatLastBackupLabel(lastBackupAt?: string): string {
  const days = getDaysSinceLastBackup(lastBackupAt);
  if (days === null) return 'Never backed up';
  if (days === 0) return 'Last backed up today';
  if (days === 1) return 'Last backed up yesterday';
  return `Last backed up ${days} days ago`;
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
