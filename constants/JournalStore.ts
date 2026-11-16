import { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import { Palette } from './Colors';
import { FormatRange } from '@/components/richText';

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
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      const stored = window.localStorage.getItem(STORAGE_KEY_FIRST_LAUNCH);
      if (stored) return stored;
      const nowIso = new Date().toISOString();
      window.localStorage.setItem(STORAGE_KEY_FIRST_LAUNCH, nowIso);
      return nowIso;
    }
  } catch {}
  return new Date().toISOString();
}

const INITIAL_JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: '1',
    title: 'The quiet of early morning',
    preview: 'Woke up before the alarm today. The house was completely silent, just the sound of wind against the glass. Made coffee and sat by the window...',
    time: '11:42 PM',
    dateTag: 'YESTERDAY, NOV 8',
    createdAt: '2026-11-08T23:42:00.000Z',
    moodColor: Palette.moodJoyful
  },
  {
    id: '2',
    title: 'Walking through the autumn park',
    preview: 'Crisp air, amber leaves covering the path. Reminded myself that things change, and letting go does not always have to feel like a loss.',
    time: '9:15 PM',
    dateTag: 'YESTERDAY, NOV 8',
    createdAt: '2026-11-08T21:15:00.000Z',
    moodColor: Palette.moodCalm
  },
  {
    id: '3',
    title: 'Finding room to breathe',
    preview: 'Too many tabs open in my mind this afternoon. Stepped away from screens for thirty minutes and just focused on breathing.',
    time: '4:30 PM',
    dateTag: 'YESTERDAY, NOV 8',
    createdAt: '2026-11-08T16:30:00.000Z',
    moodColor: Palette.moodGrateful,
    dumpSnippets: ['Too many tabs open in my mind this afternoon.']
  }
];

const INITIAL_DREAM_ENTRIES: DreamEntry[] = [
  {
    id: 'd1',
    title: 'The Endless Library',
    preview: 'Towering shelves of dark polished wood reaching into mist. Every book I opened had blank pages that slowly filled with calligraphy.',
    dateTag: 'SEP 15 · 2:20 AM',
    createdAt: '2026-09-15T02:20:00.000Z',
    theme: 'surreal',
    moodColor: Palette.moodHeavy,
    dumpSnippets: ['Every book I opened had blank pages that slowly filled with calligraphy.']
  },
  {
    id: 'd2',
    title: 'Floating above the old coastline',
    preview: 'Warm breeze beneath my arms. I looked down and saw turquoise water and houses with clay roofs from childhood summers.',
    dateTag: 'SEP 10 · 6:45 AM',
    createdAt: '2026-09-10T06:45:00.000Z',
    theme: 'happy',
    moodColor: Palette.moodJoyful
  },
  {
    id: 'd3',
    title: 'Running through a city of doors',
    preview: 'Every doorway led to another corridor filled with clocks ticking at slightly different rhythms. Kept searching for the exit.',
    dateTag: 'SEP 4 · 4:10 AM',
    createdAt: '2026-09-04T04:10:00.000Z',
    theme: 'nightmare',
    moodColor: Palette.moodAngry
  }
];

let globalJournalEntries: JournalEntry[] = [...INITIAL_JOURNAL_ENTRIES];
let globalDreamEntries: DreamEntry[] = [...INITIAL_DREAM_ENTRIES];

const journalListeners = new Set<() => void>();

function notifyJournal() {
  journalListeners.forEach((fn) => fn());
  persistJournal();
}

function persistJournal() {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY_JOURNAL, JSON.stringify(globalJournalEntries));
      window.localStorage.setItem(STORAGE_KEY_DREAMS, JSON.stringify(globalDreamEntries));
    }
  } catch {}
}

function loadPersistedJournal() {
  try {
    const fallbackLaunch = getFirstLaunchDate();
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      const rawJ = window.localStorage.getItem(STORAGE_KEY_JOURNAL);
      if (rawJ) {
        const parsedJ = JSON.parse(rawJ);
        if (Array.isArray(parsedJ) && parsedJ.length > 0) {
          globalJournalEntries = parsedJ.map((item: JournalEntry) => ({
            ...item,
            createdAt: item.createdAt || fallbackLaunch
          }));
        }
      }
      const rawD = window.localStorage.getItem(STORAGE_KEY_DREAMS);
      if (rawD) {
        const parsedD = JSON.parse(rawD);
        if (Array.isArray(parsedD) && parsedD.length > 0) {
          globalDreamEntries = parsedD.map((item: DreamEntry) => ({
            ...item,
            createdAt: item.createdAt || fallbackLaunch
          }));
        }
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
