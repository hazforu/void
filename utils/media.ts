import * as FileSystem from 'expo-file-system/legacy';

const JOURNAL_PHOTOS_SUBDIR = 'journal_photos/';

export function getJournalPhotosDir(): string | null {
  if (!FileSystem.documentDirectory) return null;
  return `${FileSystem.documentDirectory}${JOURNAL_PHOTOS_SUBDIR}`;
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

export async function replaceAllJournalPhotos(
  photos: { filename: string; base64: string }[]
): Promise<void> {
  const dir = getJournalPhotosDir();
  if (!dir) return;
  await clearAllJournalPhotos();
  if (photos.length === 0) return;
  await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  for (const item of photos) {
    if (!isSafePhotoFilename(item.filename) || !item.base64) continue;
    await FileSystem.writeAsStringAsync(`${dir}${item.filename}`, item.base64, {
      encoding: FileSystem.EncodingType.Base64
    });
  }
}
