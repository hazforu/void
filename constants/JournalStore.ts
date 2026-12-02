import { useState, useEffect } from 'react';
import { AppState } from 'react-native';
import { FontFamily } from './Theme';
import { EditorBlock, FormatRange, getCleanPreviewLines } from '@/components/richText';
import { storage } from '@/services/storage/storageAdapter';
import { MoodType } from './MoodStore';

export interface JournalEntry {
  id: string;
  title: string;
  preview: string;
  time?: string;
  dateTag?: string;
  createdAt: string;
  updatedAt?: string;
  mood?: MoodType;
  moodColor?: string;
  pinned?: boolean;
  photos?: (number | string)[];
  fontFamily?: FontFamily;
  fontSize?: number;
  dumpSnippets?: string[];
  highlightSnippets?: string[];
  boldSnippets?: string[];
  italicSnippets?: string[];
  formats?: FormatRange[];
  blocks?: EditorBlock[];
}

export interface DreamEntry {
  id: string;
  title: string;
  preview: string;
  dateTag?: string;
  createdAt: string;
  updatedAt?: string;
  theme: 'lucid' | 'happy' | 'nightmare' | 'recurring' | 'memories' | 'surreal';
  mood?: MoodType;
  moodColor?: string;
  pinned?: boolean;
  photos?: (number | string)[];
  fontFamily?: FontFamily;
  fontSize?: number;
  dumpSnippets?: string[];
  highlightSnippets?: string[];
  boldSnippets?: string[];
  italicSnippets?: string[];
  formats?: FormatRange[];
  blocks?: EditorBlock[];
}

const STORAGE_KEY_JOURNAL = '@void_journal_entries_v1';
const STORAGE_KEY_DREAMS = '@void_dream_entries_v1';
const STORAGE_KEY_FIRST_LAUNCH = '@void_first_launch_date_v1';
const STORAGE_KEY_JOURNAL_DRAFT = '@void_journal_draft_v1';

export function getFirstLaunchDate(): string {
  try {
    const stored = storage.getItem(STORAGE_KEY_FIRST_LAUNCH);
    if (stored) return stored;
    const nowIso = new Date().toISOString();
    storage.setItem(STORAGE_KEY_FIRST_LAUNCH, nowIso);
    return nowIso;
  } catch { }
  return new Date().toISOString();
}

const INITIAL_JOURNAL_ENTRIES: JournalEntry[] = [];
const INITIAL_DREAM_ENTRIES: DreamEntry[] = [];

let globalJournalEntries: JournalEntry[] = [...INITIAL_JOURNAL_ENTRIES];
let globalDreamEntries: DreamEntry[] = [...INITIAL_DREAM_ENTRIES];

const journalListeners = new Set<() => void>();

function notifyJournal() {
  journalListeners.forEach((fn) => fn());
  persistJournal();
}

let journalPersistTimeout: any = null;

export function flushJournalPersistence() {
  if (journalPersistTimeout) {
    clearTimeout(journalPersistTimeout);
    journalPersistTimeout = null;
  }
  try {
    storage.setItem(STORAGE_KEY_JOURNAL, JSON.stringify(globalJournalEntries));
    storage.setItem(STORAGE_KEY_DREAMS, JSON.stringify(globalDreamEntries));
  } catch (err) {
    if (__DEV__) {
      console.warn('Failed to persist journal/dream entries:', err);
    }
  }
}

function persistJournal() {
  if (journalPersistTimeout) {
    clearTimeout(journalPersistTimeout);
  }
  journalPersistTimeout = setTimeout(() => {
    flushJournalPersistence();
  }, 300);
}

try {
  AppState.addEventListener('change', (nextState) => {
    if (nextState.match(/inactive|background/)) {
      flushJournalPersistence();
    }
  });
} catch { }

function loadPersistedJournal() {
  try {
    const fallbackLaunch = getFirstLaunchDate();
    const rawJ = storage.getItem(STORAGE_KEY_JOURNAL);
    if (rawJ) {
      const parsedJ = JSON.parse(rawJ);
      if (Array.isArray(parsedJ)) {
        globalJournalEntries = parsedJ.map((item: JournalEntry) => ({
          ...item,
          createdAt: item.createdAt || fallbackLaunch
        }));
      }
    }
    const rawD = storage.getItem(STORAGE_KEY_DREAMS);
    if (rawD) {
      const parsedD = JSON.parse(rawD);
      if (Array.isArray(parsedD)) {
        globalDreamEntries = parsedD.map((item: DreamEntry) => ({
          ...item,
          createdAt: item.createdAt || fallbackLaunch
        }));
      }
    }
  } catch { }
}

loadPersistedJournal();

export function getJournalEntries(): JournalEntry[] {
  return globalJournalEntries;
}

export function getDreamEntries(): DreamEntry[] {
  return globalDreamEntries;
}

export function subscribeJournal(listener: () => void) {
  journalListeners.add(listener);
  return () => {
    journalListeners.delete(listener);
  };
}

export function setGlobalJournalEntries(updater: (prev: JournalEntry[]) => JournalEntry[]) {
  globalJournalEntries = updater(globalJournalEntries);
  notifyJournal();
  flushJournalPersistence();
}

export function setGlobalDreamEntries(updater: (prev: DreamEntry[]) => DreamEntry[]) {
  globalDreamEntries = updater(globalDreamEntries);
  notifyJournal();
  flushJournalPersistence();
}

export function exportJournalData() {
  return {
    journalEntries: [...globalJournalEntries],
    dreamEntries: [...globalDreamEntries],
    firstLaunchDate: getFirstLaunchDate()
  };
}

export function importJournalData(data: {
  journalEntries?: JournalEntry[];
  dreamEntries?: DreamEntry[];
  firstLaunchDate?: string;
}) {
  globalJournalEntries = Array.isArray(data.journalEntries) ? data.journalEntries : [];
  globalDreamEntries = Array.isArray(data.dreamEntries) ? data.dreamEntries : [];
  if (typeof data.firstLaunchDate === 'string' && data.firstLaunchDate.trim()) {
    try {
      storage.setItem(STORAGE_KEY_FIRST_LAUNCH, data.firstLaunchDate);
    } catch { }
  }
  notifyJournal();
  flushJournalPersistence();
}

export function resetJournalStore() {
  if (journalPersistTimeout) {
    clearTimeout(journalPersistTimeout);
    journalPersistTimeout = null;
  }
  globalJournalEntries = [];
  globalDreamEntries = [];
  try {
    storage.removeItem(STORAGE_KEY_JOURNAL);
    storage.removeItem(STORAGE_KEY_DREAMS);
    storage.removeItem(STORAGE_KEY_FIRST_LAUNCH);
    storage.removeItem(STORAGE_KEY_JOURNAL_DRAFT);
  } catch { }
  journalListeners.forEach((fn) => fn());
}

export function formatEntryTime(isoString?: string): string {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return '';
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  if (diffMs >= 0 && diffMs < 120000) {
    return 'Just now';
  }
  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  const hourStr = String(hours ? hours : 12);
  return `${hourStr}:${minutes} ${ampm}`;
}

export function getTimeOfDayTitle(isoString?: string): string {
  const raw = isoString ? new Date(isoString) : new Date();
  const d = isNaN(raw.getTime()) ? new Date() : raw;
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const h = d.getHours();
  const part = h < 5 ? 'late night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night';
  return `${weekdays[d.getDay()]} ${part}`;
}

export function deriveEntryDisplay(
  title?: string,
  preview?: string,
  createdAt?: string
): { title: string; preview: string } {
  const cleanedTitle = (title || '').trim();
  const hasExplicitTitle = Boolean(cleanedTitle) && cleanedTitle.toLowerCase() !== 'untitled';
  const lines = getCleanPreviewLines(preview || '');

  if (hasExplicitTitle) {
    return { title: cleanedTitle, preview: lines[0] || '' };
  }
  if (lines.length > 0) {
    return { title: lines[0], preview: lines[1] || '' };
  }
  return { title: getTimeOfDayTitle(createdAt), preview: '' };
}

export function getCardSubtitle(
  preview: string,
  photoCount?: number
): { text: string; isPlaceholder: boolean } {
  if (preview) return { text: preview, isPlaceholder: false };
  if (photoCount && photoCount > 0) {
    return {
      text: photoCount === 1 ? 'Photo' : `${photoCount} photos`,
      isPlaceholder: true
    };
  }
  return { text: 'No additional text', isPlaceholder: true };
}

export function getCardAccentEdgeStyle(color?: string) {
  const hasTint = Boolean(
    color &&
      color !== '#2B2521' &&
      color !== '#292522' &&
      color !== 'rgba(255, 255, 255, 0.08)'
  );
  return hasTint ? { borderLeftWidth: 3.5, borderLeftColor: color } : null;
}

export function formatFullDateTime(isoString?: string): string {
  if (!isoString) return 'Not available';
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return 'Not available';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  const hourStr = String(hours ? hours : 12);
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}, ${hourStr}:${minutes} ${ampm}`;
}

export function formatEntryDateGroup(isoString?: string): string {
  if (!isoString) return 'Older';
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return 'Older';
  const now = new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  if (d.toDateString() === now.toDateString()) return 'Today';

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (d.getFullYear() === now.getFullYear()) {
    return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`;
  }
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export function groupEntriesByDate<T extends { createdAt?: string }>(
  entries: T[]
): { dateTitle: string; items: T[] }[] {
  const groups: { [key: string]: { dateTitle: string; items: T[] } } = {};
  const order: string[] = [];

  for (const entry of entries) {
    const key = entry.createdAt ? entry.createdAt.slice(0, 10) : 'unknown';
    if (!groups[key]) {
      const title = formatEntryDateGroup(entry.createdAt);
      groups[key] = { dateTitle: title, items: [] };
      order.push(key);
    }
    groups[key].items.push(entry);
  }

  return order.map((key) => groups[key]);
}

export function useJournalStore() {
  const [journalEntries, setJournalState] = useState<JournalEntry[]>(getJournalEntries);
  const [dreamEntries, setDreamState] = useState<DreamEntry[]>(getDreamEntries);

  useEffect(() => {
    return subscribeJournal(() => {
      setJournalState([...getJournalEntries()]);
      setDreamState([...getDreamEntries()]);
    });
  }, []);

  return {
    journalEntries,
    dreamEntries,
    setJournalEntries: setGlobalJournalEntries,
    setDreamEntries: setGlobalDreamEntries
  };
}
