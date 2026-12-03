import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';

const JOURNAL_PHOTOS_SUBDIR = 'journal_photos/';

export function getJournalPhotosDir(): string | null {
  if (!FileSystem.documentDirectory) return null;
  return `${FileSystem.documentDirectory}${JOURNAL_PHOTOS_SUBDIR}`;
}

function getStagedJournalPhotosDir(): string | null {
  if (!FileSystem.documentDirectory) return null;
  return `${FileSystem.documentDirectory}journal_photos_staging/`;
}

export function extractJournalPhotoFilename(uri: string): string {
  const idx = uri.lastIndexOf(`/${JOURNAL_PHOTOS_SUBDIR}`);
  if (idx !== -1) {
    return uri.slice(idx + JOURNAL_PHOTOS_SUBDIR.length + 1);
  }
  const slash = uri.lastIndexOf('/');
  return slash !== -1 ? uri.slice(slash + 1) : uri;
}

export function resolveJournalPhotoUri(photo: number | string): number | string {
  if (typeof photo !== 'string') return photo;
  const trimmed = photo.trim();
  if (!trimmed) return trimmed;
  if (/^(https?:|data:|content:|asset-library:|ph:)/i.test(trimmed)) {
    return trimmed;
  }
  const dir = getJournalPhotosDir();
  if (!dir) return trimmed;
  const idx = trimmed.lastIndexOf(`/${JOURNAL_PHOTOS_SUBDIR}`);
  if (idx !== -1) {
    return `${dir}${trimmed.slice(idx + JOURNAL_PHOTOS_SUBDIR.length + 1)}`;
  }
  if (!trimmed.includes('/') && !trimmed.includes(':')) {
    return `${dir}${trimmed}`;
  }
  return trimmed;
}

export async function pickAndSaveLocalPhoto(): Promise<string | null> {
  try {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.85
    });
    if (res.canceled || !res.assets || res.assets.length === 0) return null;
    const sourceUri = res.assets[0].uri;
    if (!sourceUri) return null;
    const dir = getJournalPhotosDir();
    if (!dir) return sourceUri;
    try {
      const dirInfo = await FileSystem.getInfoAsync(dir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
      }
      const filename = extractJournalPhotoFilename(sourceUri);
      await FileSystem.copyAsync({ from: sourceUri, to: `${dir}${filename}` });
      return filename;
    } catch {
      return sourceUri;
    }
  } catch {
    return null;
  }
}

export async function clearAllJournalPhotos(): Promise<void> {
  const dir = getJournalPhotosDir();
  if (!dir) return;
  try {
    await FileSystem.deleteAsync(dir, { idempotent: true });
  } catch {}
}

export function isSafePhotoFilename(name: string): boolean {
  return /^[a-zA-Z0-9._-]+$/.test(name) && !name.includes('..');
}

export async function listJournalPhotoFiles(): Promise<string[]> {
  const dir = getJournalPhotosDir();
  if (!dir) return [];
  try {
    const info = await FileSystem.getInfoAsync(dir);
    if (!info.exists) return [];
    const entries = await FileSystem.readDirectoryAsync(dir);
    return entries.filter(isSafePhotoFilename);
  } catch {
    return [];
  }
}

export async function readJournalPhotoBase64(filename: string): Promise<string | null> {
  if (!isSafePhotoFilename(filename)) return null;
  const dir = getJournalPhotosDir();
  if (!dir) return null;
  try {
    const targetUri = `${dir}${filename}`;
    const info = await FileSystem.getInfoAsync(targetUri);
    if (!info.exists) return null;
    return await FileSystem.readAsStringAsync(targetUri, {
      encoding: FileSystem.EncodingType.Base64
    });
  } catch {
    return null;
  }
}

export async function beginStagingJournalPhotos(): Promise<void> {
  const staging = getStagedJournalPhotosDir();
  if (!staging) return;
  await FileSystem.deleteAsync(staging, { idempotent: true });
  await FileSystem.makeDirectoryAsync(staging, { intermediates: true });
}

export async function stageJournalPhotoBase64(filename: string, base64: string): Promise<boolean> {
  const staging = getStagedJournalPhotosDir();
  if (!staging || !isSafePhotoFilename(filename) || !base64) return false;
  await FileSystem.writeAsStringAsync(`${staging}${filename}`, base64, {
    encoding: FileSystem.EncodingType.Base64
  });
  return true;
}

export async function commitStagedJournalPhotos(hasPhotos: boolean): Promise<void> {
  const dir = getJournalPhotosDir();
  const staging = getStagedJournalPhotosDir();
  if (!dir || !staging) return;
  const dirNoSlash = dir.replace(/\/$/, '');
  const stagingNoSlash = staging.replace(/\/$/, '');
  const backupNoSlash = `${FileSystem.documentDirectory}journal_photos_prev`;

  await FileSystem.deleteAsync(backupNoSlash, { idempotent: true });
  const existingInfo = await FileSystem.getInfoAsync(dirNoSlash);
  const hadExisting = existingInfo.exists;
  if (hadExisting) {
    await FileSystem.moveAsync({ from: dirNoSlash, to: backupNoSlash });
  }

  try {
    if (hasPhotos) {
      await FileSystem.moveAsync({ from: stagingNoSlash, to: dirNoSlash });
    } else {
      await FileSystem.deleteAsync(stagingNoSlash, { idempotent: true });
    }
    if (hadExisting) {
      await FileSystem.deleteAsync(backupNoSlash, { idempotent: true });
    }
  } catch (err) {
    if (hadExisting) {
      try {
        await FileSystem.deleteAsync(dirNoSlash, { idempotent: true });
        await FileSystem.moveAsync({ from: backupNoSlash, to: dirNoSlash });
      } catch {}
    }
    throw err;
  }
}

export async function discardStagedJournalPhotos(): Promise<void> {
  const staging = getStagedJournalPhotosDir();
  if (!staging) return;
  try {
    await FileSystem.deleteAsync(staging, { idempotent: true });
  } catch {}
}

