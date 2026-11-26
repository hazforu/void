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
