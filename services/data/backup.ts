import { Platform } from 'react-native';
import { File as ExpoFile } from 'expo-file-system';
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
  moodConfig,
  resetMoodStore
} from '@/constants/MoodStore';
import {
  exportGardenSettings,
  importGardenSettings,
  resetGardenStore,
  resetGardenToBeginning,
  setGardenSyncSuspended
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
  beginStagingJournalPhotos,
  clearAllJournalPhotos,
  commitStagedJournalPhotos,
  discardStagedJournalPhotos,
  extractJournalPhotoFilename,
  isSafePhotoFilename,
  listJournalPhotoFiles,
  readJournalPhotoBase64,
  stageJournalPhotoBase64
} from '@/utils/media';
import {
  BackupCryptoError,
  base64ToBytes,
  bytesToBase64,
  decodeUtf8Bytes,
  decryptBackupBinary,
  decryptBackupBytes,
  encodeUtf8Bytes,
  encryptBackupBytes,
  ENCRYPTED_BACKUP_FORMAT,
  isEncryptedBackupBinary,
  parseEncryptedBackupEnvelope,
  passphraseCandidates,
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
  | { kind: 'encrypted'; format: 'v3'; bytes: Uint8Array; filename?: string }
  | { kind: 'encrypted'; format: 'v2'; envelope: EncryptedBackupEnvelope; filename?: string }
  | { kind: 'zip'; bytes: Uint8Array; filename?: string }
  | { kind: 'json'; payload: Partial<VoidBackupPayload>; skipped: number; filename?: string };

export interface BackupProgress {
  label: string;
  fraction: number;
}
export type BackupProgressCallback = (p: BackupProgress) => void;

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

type Obj = Record<string, any>;

function isObj(val: unknown): val is Obj {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

const hasStr = (o: Obj, k: string) => typeof o[k] === 'string';

type SanitizeResult =
  | { ok: true; payload: Partial<VoidBackupPayload>; skipped: number }
  | { ok: false; message: string };

function sanitizeBackupPayload(parsed: unknown): SanitizeResult {
  if (!isObj(parsed)) {
    return { ok: false, message: 'This file is not a VOID backup.' };
  }
  const version = parsed.version;
  if (version !== undefined) {
    if (typeof version !== 'number' || !isFinite(version) || version < 1) {
      return { ok: false, message: 'This file is not a valid VOID backup.' };
    }
    if (version > BACKUP_VERSION) {
      return {
        ok: false,
        message: 'This backup was made by a newer version of VOID. Update the app and try again.'
      };
    }
  }

  let skipped = 0;
  const list = (value: unknown, keep: (x: Obj) => boolean): Obj[] => {
    if (!Array.isArray(value)) return [];
    const out: Obj[] = [];
    for (const item of value) {
      if (isObj(item) && keep(item)) out.push(item);
      else skipped++;
    }
    return out;
  };

  const out: Obj = {
    version: BACKUP_VERSION,
    exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString()
  };
  let sections = 0;

  if (isObj(parsed.tasksStore)) {
    const ts = parsed.tasksStore;
    out.tasksStore = {
      ...ts,
      tasks: list(ts.tasks, (t) => hasStr(t, 'id') && hasStr(t, 'title')),
      habits: list(ts.habits, (h) => hasStr(h, 'id') && hasStr(h, 'name')),
      reset: isObj(ts.reset) ? ts.reset : undefined,
      archivedGoals: list(ts.archivedGoals, () => true),
      fireflies: list(ts.fireflies, () => true)
    };
    sections++;
  }

  if (isObj(parsed.journalStore)) {
    const js = parsed.journalStore;
    out.journalStore = {
      ...js,
      journalEntries: list(js.journalEntries, (e) => hasStr(e, 'id')),
      dreamEntries: list(js.dreamEntries, (d) => hasStr(d, 'id')),
      firstLaunchDate: typeof js.firstLaunchDate === 'string' ? js.firstLaunchDate : undefined
    };
    sections++;
  }

  if (isObj(parsed.foldersStore)) {
    const fs = parsed.foldersStore;
    out.foldersStore = {
      ...fs,
      folders: Array.isArray(fs.folders) ? list(fs.folders, (f) => hasStr(f, 'id') && hasStr(f, 'name')) : undefined,
      notes: list(fs.notes, (n) => hasStr(n, 'id')),
      dumpItems: list(fs.dumpItems, (d) => hasStr(d, 'id') && hasStr(d, 'text'))
    };
    sections++;
  }

  if (isObj(parsed.moods)) {
    const valid = new Set<string>(Object.keys(moodConfig));
    const moods: Record<string, string> = {};
    for (const [day, mood] of Object.entries(parsed.moods)) {
      if (typeof mood === 'string' && valid.has(mood)) moods[day] = mood;
      else skipped++;
    }
    out.moods = moods;
    sections++;
  }

  if (isObj(parsed.gardenSettings)) {
    out.gardenSettings = parsed.gardenSettings;
    sections++;
  }

  if (Array.isArray(parsed.activityLog)) {
    out.activityLog = list(
      parsed.activityLog,
      (a) => hasStr(a, 'id') && hasStr(a, 'dateKey') && hasStr(a, 'type')
    );
    sections++;
  }

  if (isObj(parsed.settings)) out.settings = parsed.settings;

  if (sections === 0) {
    return { ok: false, message: 'This file does not contain any VOID data.' };
  }
  return { ok: true, payload: out as Partial<VoidBackupPayload>, skipped };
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

function phase(
  cb: BackupProgressCallback | undefined,
  start: number,
  end: number,
  label: string
): (fraction: number) => void {
  return (f) => cb?.({ label, fraction: start + (end - start) * Math.min(1, Math.max(0, f)) });
}

const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

const ALREADY_COMPRESSED = /\.(jpe?g|png|webp|heic|heif|avif|gif|mp4|mov)$/i;
const PHOTO_READ_CONCURRENCY = 4;

async function buildBackupZipBytes(
  onProgress?: BackupProgressCallback
): Promise<{ bytes: Uint8Array; photoCount: number }> {
  const payload = buildBackupPayload();
  const zip = new JSZip();
  zip.file('backup.json', JSON.stringify(payload), {
    compression: 'DEFLATE',
    compressionOptions: { level: 6 }
  });

  const filenames = new Set<string>(await listJournalPhotoFiles());
  const addPhotoValue = (val?: unknown) => {
    if (typeof val === 'string') {
      const name = extractJournalPhotoFilename(val);
      if (isSafePhotoFilename(name)) filenames.add(name);
    }
  };
  const addPhotos = (items?: { photos?: (number | string)[] }[]) => {
    if (!Array.isArray(items)) return;
    for (const item of items) {
      if (!item || !Array.isArray(item.photos)) continue;
      for (const p of item.photos) {
        addPhotoValue(p);
      }
    }
  };
  addPhotos(payload.journalStore.journalEntries);
  addPhotos(payload.journalStore.dreamEntries);
  addPhotos(payload.foldersStore.notes);
  addPhotoValue((payload.tasksStore?.reset as { motivationPhoto?: string } | undefined)?.motivationPhoto);
  if (Array.isArray(payload.tasksStore?.archivedGoals)) {
    for (const goal of payload.tasksStore.archivedGoals) {
      addPhotoValue((goal as { motivationPhoto?: string } | undefined)?.motivationPhoto);
    }
  }

  const names = Array.from(filenames);
  const report = phase(onProgress, 0, 0.5, 'Collecting photos');
  let photoCount = 0;
  for (let i = 0; i < names.length; i += PHOTO_READ_CONCURRENCY) {
    const batch = names.slice(i, i + PHOTO_READ_CONCURRENCY);
    const results = await Promise.all(batch.map((n) => readJournalPhotoBase64(n)));
    results.forEach((b64, idx) => {
      if (!b64) return;
      const name = batch[idx];
      zip.file(`photos/${name}`, b64, {
        base64: true,
        compression: ALREADY_COMPRESSED.test(name) ? 'STORE' : 'DEFLATE',
        compressionOptions: { level: 3 }
      });
      photoCount++;
    });
    report(Math.min(1, (i + batch.length) / names.length));
    await tick();
  }
  report(1);

  const packReport = phase(onProgress, 0.5, 0.6, 'Packing');
  const bytes = await zip.generateAsync(
    { type: 'uint8array', compression: 'STORE' },
    (meta) => packReport(meta.percent / 100)
  );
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

async function purgeStaleExports(): Promise<void> {
  const dir = FileSystem.cacheDirectory;
  if (!dir) return;
  try {
    const entries = await FileSystem.readDirectoryAsync(dir);
    await Promise.all(
      entries
        .filter((n) => /^void-backup-.*\.(zip|void|json)$/i.test(n))
        .map((n) => FileSystem.deleteAsync(`${dir}${n}`, { idempotent: true }).catch(() => {}))
    );
  } catch { }
}

async function writeCacheFile(filename: string, bytes: Uint8Array): Promise<string> {
  const baseDir = FileSystem.cacheDirectory || FileSystem.documentDirectory;
  if (!baseDir) throw new Error('Device storage is unavailable.');
  const uri = `${baseDir}${filename}`;
  try {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  } catch { }

  let ok = false;
  try {
    const file: any = new ExpoFile(uri);
    file.create({ overwrite: true });
    file.write(bytes);
    const info = await FileSystem.getInfoAsync(uri);
    ok = info.exists && (info as { size?: number }).size === bytes.length;
  } catch {
    ok = false;
  }
  if (!ok) {
    await FileSystem.writeAsStringAsync(uri, bytesToBase64(bytes), {
      encoding: FileSystem.EncodingType.Base64
    });
  }
  return uri;
}

function backupFileStamp(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
}

let exportInFlight = false;

export async function exportBackupData(options?: {
  passphrase?: string;
  destination?: 'share' | 'saf';
  onProgress?: BackupProgressCallback;
}): Promise<{ ok: boolean; cancelled?: boolean; message?: string; photoCount?: number; encrypted?: boolean }> {
  if (exportInFlight) return { ok: false, message: 'A backup is already in progress.' };
  exportInFlight = true;
  const onProgress = options?.onProgress;
  try {
    const passphrase = options?.passphrase ?? '';
    const useEncryption = passphrase.trim().length > 0;
    const baseName = `void-backup-${backupFileStamp(new Date())}`;
    const filename = useEncryption ? `${baseName}.void` : `${baseName}.zip`;
    const mimeType = useEncryption ? 'application/octet-stream' : 'application/zip';

    onProgress?.({ label: 'Preparing', fraction: 0 });
    const { bytes: zipBytes, photoCount } = await buildBackupZipBytes(onProgress);

    let fileBytes = zipBytes;
    if (useEncryption) {
      const keyP = phase(onProgress, 0.6, 0.85, 'Securing key');
      const dataP = phase(onProgress, 0.85, 0.97, 'Encrypting');
      fileBytes = await encryptBackupBytes(zipBytes, passphrase, (stage, f) =>
        stage === 'key' ? keyP(f) : dataP(f)
      );
    }
    onProgress?.({ label: 'Saving', fraction: 0.97 });

    if (options?.destination === 'saf' && Platform.OS === 'android') {
      try {
        let folderUri: string | null | undefined = getSettings().androidBackupFolderUri;
        if (!folderUri) {
          folderUri = await pickAndroidBackupFolder();
          if (!folderUri) return { ok: false, cancelled: true };
        }
        const b64 = bytesToBase64(fileBytes);
        const writeToFolder = async (targetDir: string) => {
          const createdUri = await FileSystem.StorageAccessFramework.createFileAsync(
            targetDir,
            useEncryption ? filename : baseName,
            mimeType
          );
          await FileSystem.StorageAccessFramework.writeAsStringAsync(createdUri, b64, {
            encoding: FileSystem.EncodingType.Base64
          });
        };
        try {
          await writeToFolder(folderUri);
        } catch {
          const refreshedUri = await pickAndroidBackupFolder();
          if (!refreshedUri) return { ok: false, cancelled: true };
          await writeToFolder(refreshedUri);
        }
        updateSettings({ lastBackupAt: new Date().toISOString() });
        onProgress?.({ label: 'Done', fraction: 1 });
        return {
          ok: true,
          encrypted: useEncryption,
          photoCount,
          message: `Saved ${filename} to your chosen backup folder (${photoCount} ${photoCount === 1 ? 'photo' : 'photos'}).`
        };
      } catch {
      }
    }

    if (Platform.OS === 'web') {
      if (typeof document !== 'undefined' && typeof Blob !== 'undefined') {
        const blob = new Blob([fileBytes as unknown as BlobPart], { type: mimeType });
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

    await purgeStaleExports();
    const fileUri = await writeCacheFile(filename, fileBytes);

    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) {
      updateSettings({ lastBackupAt: new Date().toISOString() });
      return { ok: true, encrypted: useEncryption, photoCount, message: `Saved ${filename}` };
    }

    await Sharing.shareAsync(fileUri, {
      mimeType,
      dialogTitle: useEncryption ? 'Export Encrypted VOID Backup' : 'Export VOID Backup Archive',
      UTI: useEncryption ? 'public.data' : 'public.zip-archive'
    });
    updateSettings({ lastBackupAt: new Date().toISOString() });
    onProgress?.({ label: 'Done', fraction: 1 });
    return { ok: true, encrypted: useEncryption, photoCount };
  } catch (err) {
    const reason = err instanceof Error && err.message ? ` (${err.message.slice(0, 80)})` : '';
    return { ok: false, message: `Could not export backup file.${reason}` };
  } finally {
    exportInFlight = false;
  }
}

async function readPickedAssetBytes(asset: DocumentPicker.DocumentPickerAsset): Promise<Uint8Array | null> {
  if (Platform.OS === 'web') {
    if (asset.file) {
      try {
        return new Uint8Array(await asset.file.arrayBuffer());
      } catch { }
    }
    if (asset.base64) {
      try {
        return base64ToBytes(asset.base64);
      } catch { }
    }
    if (asset.uri) {
      try {
        const resp = await fetch(asset.uri);
        return new Uint8Array(await resp.arrayBuffer());
      } catch { }
    }
    return null;
  }

  if (!asset.uri) return null;

  try {
    const raw = await new ExpoFile(asset.uri).bytes();
    if (raw) return new Uint8Array(raw);
  } catch { }

  try {
    const b64 = await FileSystem.readAsStringAsync(asset.uri, {
      encoding: FileSystem.EncodingType.Base64
    });
    if (b64) return base64ToBytes(b64);
  } catch { }

  try {
    const resp = await fetch(asset.uri);
    const buf = await resp.arrayBuffer();
    if (buf.byteLength > 0) return new Uint8Array(buf);
  } catch { }

  if (asset.base64) {
    try {
      return base64ToBytes(asset.base64);
    } catch { }
  }

  try {
    const rawText = await FileSystem.readAsStringAsync(asset.uri, {
      encoding: FileSystem.EncodingType.UTF8
    });
    return encodeUtf8Bytes(rawText);
  } catch { }

  return null;
}

function isZipBytes(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    ((bytes[2] === 0x03 && bytes[3] === 0x04) ||
      (bytes[2] === 0x05 && bytes[3] === 0x06) ||
      (bytes[2] === 0x07 && bytes[3] === 0x08))
  );
}

type ClassifyResult = { ok: true; source: PickedBackupSource } | { ok: false; message: string };

function classifyBackupBytes(bytes: Uint8Array, filename: string | undefined, allowBase64 = true): ClassifyResult {
  if (isZipBytes(bytes)) return { ok: true, source: { kind: 'zip', bytes, filename } };
  if (isEncryptedBackupBinary(bytes)) {
    return { ok: true, source: { kind: 'encrypted', format: 'v3', bytes, filename } };
  }

  const head = decodeUtf8Bytes(bytes.subarray(0, 96)).trim();

  if (head.startsWith('{')) {
    const text = decodeUtf8Bytes(bytes).trim();
    const envelope = parseEncryptedBackupEnvelope(text);
    if (envelope) return { ok: true, source: { kind: 'encrypted', format: 'v2', envelope, filename } };

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return { ok: false, message: 'This backup file looks damaged or incomplete.' };
    }
    if (isObj(parsed) && parsed.format === ENCRYPTED_BACKUP_FORMAT) {
      return {
        ok: false,
        message: 'This encrypted backup was made by a newer version of VOID. Update the app and try again.'
      };
    }
    const res = sanitizeBackupPayload(parsed);
    if (!res.ok) return res;
    return { ok: true, source: { kind: 'json', payload: res.payload, skipped: res.skipped, filename } };
  }

  if (allowBase64 && head.length >= 16 && /^[A-Za-z0-9+/_=\-\s]+$/.test(head)) {
    try {
      const inner = base64ToBytes(decodeUtf8Bytes(bytes));
      return classifyBackupBytes(inner, filename, false);
    } catch { }
  }

  return { ok: false, message: 'This file is not a VOID backup.' };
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
    const bytes = await readPickedAssetBytes(asset);

    if (Platform.OS !== 'web' && asset.uri && FileSystem.cacheDirectory && asset.uri.startsWith(FileSystem.cacheDirectory)) {
      FileSystem.deleteAsync(asset.uri, { idempotent: true }).catch(() => {});
    }

    if (!bytes) return { ok: false, message: 'Could not read that file.' };
    if (bytes.length === 0) return { ok: false, message: 'The selected file was empty.' };

    const result = classifyBackupBytes(bytes, asset.name);
    if (!result.ok) return { ok: false, message: `${result.message} Nothing was changed.` };
    return { ok: true, source: result.source };
  } catch {
    return { ok: false, message: 'Could not read that backup file.' };
  }
}

type RestoreResult = {
  ok: boolean;
  wrongPassphrase?: boolean;
  message?: string;
  photoCount?: number;
  skipped?: number;
};

function applyWithRollback(payload: Partial<VoidBackupPayload>): void {
  const previousSnapshot = buildBackupPayload();
  try {
    applyValidatedPayload(payload);
  } catch (err) {
    try {
      applyValidatedPayload(previousSnapshot);
    } catch { }
    throw err;
  }
}

async function restoreFromZipBytes(
  zipBytes: Uint8Array,
  rawProgress?: BackupProgressCallback,
  base = 0
): Promise<RestoreResult> {
  const onProgress: BackupProgressCallback | undefined = rawProgress
    ? (p) => rawProgress({ label: p.label, fraction: base + (1 - base) * p.fraction })
    : undefined;
  try {
    onProgress?.({ label: 'Unpacking', fraction: 0 });
    let zip: JSZip;
    try {
      zip = await JSZip.loadAsync(zipBytes);
    } catch {
      return { ok: false, message: 'This backup archive is damaged. Nothing was changed.' };
    }

    const names = Object.keys(zip.files).filter((n) => !zip.files[n].dir);
    const manifestName =
      names.find((n) => n === 'backup.json') ||
      names.find((n) => /(^|\/)backup\.json$/i.test(n));
    if (!manifestName) {
      return { ok: false, message: 'This archive is missing its backup data. Nothing was changed.' };
    }
    const root = manifestName.slice(0, manifestName.length - 'backup.json'.length);

    const jsonRaw = await zip.files[manifestName].async('string');
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonRaw.charCodeAt(0) === 0xfeff ? jsonRaw.slice(1) : jsonRaw);
    } catch {
      return { ok: false, message: 'The backup data is corrupted. Nothing was changed.' };
    }
    const sanitized = sanitizeBackupPayload(parsed);
    if (!sanitized.ok) return { ok: false, message: `${sanitized.message} Nothing was changed.` };

    const photoPrefix = `${root}photos/`;
    const photoNames = names.filter((n) => n.startsWith(photoPrefix));
    await beginStagingJournalPhotos();
    let photoCount = 0;
    const photoP = phase(onProgress, 0.05, 0.9, 'Restoring photos');
    for (let i = 0; i < photoNames.length; i++) {
      const entryPath = photoNames[i];
      const filename = entryPath.slice(photoPrefix.length);
      if (isSafePhotoFilename(filename)) {
        try {
          const b64 = await zip.files[entryPath].async('base64');
          if (await stageJournalPhotoBase64(filename, b64)) photoCount++;
        } catch {
        }
      }
      photoP((i + 1) / photoNames.length);
      if (i % 8 === 7) await tick();
    }

    onProgress?.({ label: 'Applying', fraction: 0.93 });
    const previousSnapshot = buildBackupPayload();
    try {
      applyValidatedPayload(sanitized.payload);
      await commitStagedJournalPhotos(photoCount > 0);
    } catch {
      try {
        applyValidatedPayload(previousSnapshot);
      } catch { }
      await discardStagedJournalPhotos();
      return { ok: false, message: 'Failed to finalize restore. Nothing was changed.' };
    }
    onProgress?.({ label: 'Done', fraction: 1 });
    return { ok: true, photoCount, skipped: sanitized.skipped };
  } catch {
    await discardStagedJournalPhotos();
    return { ok: false, message: 'Failed to unpack backup archive. Nothing was changed.' };
  }
}

let restoreInFlight = false;

export async function restoreBackupFromSource(
  source: PickedBackupSource,
  passphrase?: string,
  onProgress?: BackupProgressCallback
): Promise<RestoreResult> {
  if (restoreInFlight) return { ok: false, message: 'A restore is already in progress.' };
  restoreInFlight = true;
  try {
    if (source.kind === 'json') {
      try {
        applyWithRollback(source.payload);
      } catch {
        return { ok: false, message: 'Failed to finalize restore. Nothing was changed.' };
      }
      return { ok: true, photoCount: 0, skipped: source.skipped };
    }

    if (source.kind === 'zip') {
      return await restoreFromZipBytes(source.bytes, onProgress);
    }

    const candidates = passphraseCandidates(passphrase || '');
    if (candidates.length === 0) {
      return { ok: false, wrongPassphrase: true, message: 'Enter the backup passphrase.' };
    }

    const keyP = phase(onProgress, 0, 0.45, 'Checking passphrase');
    const dataP = phase(onProgress, 0.45, 0.55, 'Decrypting');
    const progress = (stage: 'key' | 'data', f: number) => (stage === 'key' ? keyP(f) : dataP(f));

    let decrypted: Uint8Array | null = null;
    for (const candidate of candidates) {
      try {
        decrypted =
          source.format === 'v3'
            ? await decryptBackupBinary(source.bytes, candidate, progress)
            : await decryptBackupBytes(source.envelope, candidate, progress);
        break;
      } catch (err) {
        if (err instanceof BackupCryptoError && err.kind === 'corrupt') {
          return { ok: false, message: 'This backup file is damaged or incomplete. Nothing was changed.' };
        }
      }
    }
    if (!decrypted) {
      return {
        ok: false,
        wrongPassphrase: true,
        message: 'Incorrect passphrase or corrupted backup file.'
      };
    }

    return await restoreFromZipBytes(decrypted, onProgress, 0.55);
  } finally {
    restoreInFlight = false;
  }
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
  setGardenSyncSuspended(true);
  try {
    resetStageUnlocks();
    resetActivityLog();
    resetJournalStore();
    resetFoldersStore();
    resetMoodStore();
    resetTasksStore();
    resetSettings();
  } finally {
    setGardenSyncSuspended(false);
    resetGardenStore();
  }
  await clearAllJournalPhotos();
}
