import { useState, useEffect } from 'react';
import { Palette } from './Colors';
import { FormatRange } from '@/components/richText';
import { storage } from '@/services/storage/storageAdapter';

export interface JournalEntry {
  id: string;
  title: string;
  preview: string;
  time: string;
  dateTag: string;
  createdAt?: string;
  moodColor?: string;
  photos?: (number | string)[];
  fontFamily?: 'serif' | 'sans' | 'mono';
  dumpSnippets?: string[];
  highlightSnippets?: string[];
  boldSnippets?: string[];
  italicSnippets?: string[];
  formats?: FormatRange[];
}

export interface DreamEntry {
  id: string;
  title: string;
  preview: string;
  dateTag: string;
  createdAt?: string;
  theme: 'lucid' | 'happy' | 'nightmare' | 'recurring' | 'memories' | 'surreal';
  moodColor?: string;
  photos?: (number | string)[];
  fontFamily?: 'serif' | 'sans' | 'mono';
  dumpSnippets?: string[];
  highlightSnippets?: string[];
  boldSnippets?: string[];
  italicSnippets?: string[];
  formats?: FormatRange[];
}

const STORAGE_KEY_JOURNAL = '@void_journal_entries_v1';
const STORAGE_KEY_DREAMS = '@void_dream_entries_v1';
const STORAGE_KEY_FIRST_LAUNCH = '@void_first_launch_date_v1';

export function getFirstLaunchDate(): string {
  try {
    const stored = storage.getItem(STORAGE_KEY_FIRST_LAUNCH);
    if (stored) return stored;
    const nowIso = new Date().toISOString();
    storage.setItem(STORAGE_KEY_FIRST_LAUNCH, nowIso);
    return nowIso;
  } catch {}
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

function persistJournal() {
  if (journalPersistTimeout) {
    clearTimeout(journalPersistTimeout);
  }
  journalPersistTimeout = setTimeout(() => {
    try {
      storage.setItem(STORAGE_KEY_JOURNAL, JSON.stringify(globalJournalEntries));
      storage.setItem(STORAGE_KEY_DREAMS, JSON.stringify(globalDreamEntries));
    } catch (err) {
      if (__DEV__) {
        console.warn('Failed to persist journal/dream entries:', err);
      }
    }
  }, 300);
}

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
  } catch {}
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
}

export function setGlobalDreamEntries(updater: (prev: DreamEntry[]) => DreamEntry[]) {
  globalDreamEntries = updater(globalDreamEntries);
  notifyJournal();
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
