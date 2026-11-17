import { useState, useEffect } from 'react';
import { Palette } from './Colors';
import { FormatRange } from '@/components/richText';
import { storage } from '@/services/storage/storageAdapter';

export interface FolderItem {
  id: string;
  name: string;
  count?: number;
  icon: string;
  isWritingType?: boolean;
}

export interface NoteItem {
  id: string;
  folder?: string;
  title: string;
  preview: string;
  dateTag: string;
  categoryColor: string;
  createdAt?: string;
  isWritingType?: boolean;
  photos?: (number | string)[];
  fontFamily?: 'serif' | 'sans' | 'mono';
  dumpSnippets?: string[];
  highlightSnippets?: string[];
  boldSnippets?: string[];
  italicSnippets?: string[];
  formats?: FormatRange[];
}

export interface DumpItem {
  id: string;
  text: string;
  time: string;
  dayTag: string;
  createdAt?: string;
}

const STORAGE_KEY_FOLDERS = '@void_notes_folders_v2';
const STORAGE_KEY_NOTES = '@void_notes_items_v2';
const STORAGE_KEY_DUMPS = '@void_thought_dumps_v2';

export const initialFolders: FolderItem[] = [
  { id: 'f1', name: 'Ideas', icon: 'ideas' },
  { id: 'f2', name: 'Poems', icon: 'poems', isWritingType: true },
  { id: 'f3', name: 'Plans', icon: 'plans' },
  { id: 'f4', name: 'Stories', icon: 'stories', isWritingType: true },
  { id: 'f5', name: 'Favourite lines', icon: 'lines', isWritingType: true },
  { id: 'f6', name: 'Misc', icon: 'misc' }
];

export const initialNotes: NoteItem[] = [
  {
    id: 'n1',
    folder: 'Ideas',
    title: 'Minimalist desk setup with natural light',
    preview: 'A solid walnut surface, single mechanical keyboard, warm brass lamp, and a small ceramic pot with jade plant.',
    dateTag: 'NOV 8',
    categoryColor: Palette.moodJoyful
  },
  {
    id: 'n2',
    folder: 'Poems',
    title: 'Autumn dusk through rain',
    preview: 'The street lamps flicker on one by one, casting amber rings across wet slate. We walk slower now that winter is near.',
    dateTag: 'NOV 6',
    categoryColor: Palette.moodLoved,
    isWritingType: true
  },
  {
    id: 'n3',
    folder: 'Misc',
    title: 'Evening wind against the terrace',
    preview: 'Sitting outside with warm tea while the city settles down into night.',
    dateTag: 'NOV 5',
    categoryColor: Palette.moodCalm
  },
  {
    id: 'n4',
    folder: 'Plans',
    title: 'Weekend garden overhaul',
    preview: 'Pruning overgrown sage bushes, replenishing potting soil in the terracotta containers, and setting up winter frost covers.',
    dateTag: 'NOV 4',
    categoryColor: Palette.moodCalm
  },
  {
    id: 'n5',
    folder: 'Favourite lines',
    title: 'On solitude and patience',
    preview: '"Do not hurry: how could you ever be anywhere else than here?"',
    dateTag: 'OCT 29',
    categoryColor: Palette.moodTired,
    isWritingType: true,
    dumpSnippets: ['"Do not hurry: how could you ever be anywhere else than here?"']
  }
];

export const initialDumps: DumpItem[] = [
  {
    id: 'dump1',
    text: 'Too many tabs open in my mind this afternoon. Stepped away from screens for thirty minutes.',
    time: '4:30 PM',
    dayTag: 'YESTERDAY'
  },
  {
    id: 'dump2',
    text: 'Every book I opened had blank pages that slowly filled with calligraphy as I read them.',
    time: '2:20 AM',
    dayTag: 'SEP 15'
  },
  {
    id: 'dump3',
    text: '"Do not hurry: how could you ever be anywhere else than here?"',
    time: '11:45 PM',
    dayTag: 'OCT 29'
  }
];

let currentFolders: FolderItem[] = [...initialFolders];
let currentNotes: NoteItem[] = [...initialNotes];
let currentDumps: DumpItem[] = [...initialDumps];

const listeners = new Set<() => void>();

let persistTimeout: any = null;

function persistAll() {
  if (persistTimeout) {
    clearTimeout(persistTimeout);
  }
  persistTimeout = setTimeout(() => {
    try {
      storage.setItem(STORAGE_KEY_FOLDERS, JSON.stringify(currentFolders));
      storage.setItem(STORAGE_KEY_NOTES, JSON.stringify(currentNotes));
      storage.setItem(STORAGE_KEY_DUMPS, JSON.stringify(currentDumps));
    } catch (err) {
      if (__DEV__) {
        console.warn('Failed to persist notes and folders:', err);
      }
    }
  }, 300);
}

function loadPersistedData() {
  try {
    const rawF = storage.getItem(STORAGE_KEY_FOLDERS);
    if (rawF) {
      const parsed = JSON.parse(rawF);
      if (Array.isArray(parsed) && parsed.length > 0) {
        currentFolders = parsed;
      }
    }
    const rawN = storage.getItem(STORAGE_KEY_NOTES);
    if (rawN) {
      const parsedN = JSON.parse(rawN);
      if (Array.isArray(parsedN)) {
        currentNotes = parsedN;
      }
    }
    const rawD = storage.getItem(STORAGE_KEY_DUMPS);
    if (rawD) {
      const parsedD = JSON.parse(rawD);
      if (Array.isArray(parsedD)) {
        currentDumps = parsedD;
      }
    }
  } catch {}
}

loadPersistedData();

function notifyAll() {
  listeners.forEach((listener) => listener());
  persistAll();
}

export function getFoldersWithCounts(): FolderItem[] {
  return currentFolders.map((f) => {
    const target = f.name.trim().toLowerCase();
    const count = currentNotes.filter((n) => (n.folder || '').trim().toLowerCase() === target).length;
    return {
      ...f,
      count
    };
  });
}

export function getFolders(): FolderItem[] {
  return getFoldersWithCounts();
}

export function getNotes(): NoteItem[] {
  return currentNotes;
}

export function getDumps(): DumpItem[] {
  return currentDumps;
}

export function addFolder(name: string): FolderItem {
  const trimmed = name.trim();
  const lower = trimmed.toLowerCase();
  const existing = currentFolders.find((f) => f.name.trim().toLowerCase() === lower);
  if (existing) {
    return existing;
  }

  let icon = 'misc';
  let isWritingType = false;
  if (lower.includes('idea')) {
    icon = 'ideas';
  } else if (lower.includes('poem')) {
    icon = 'poems';
    isWritingType = true;
  } else if (lower.includes('plan')) {
    icon = 'plans';
  } else if (lower.includes('storie') || lower.includes('story')) {
    icon = 'stories';
    isWritingType = true;
  } else if (lower.includes('line') || lower.includes('quote')) {
    icon = 'lines';
    isWritingType = true;
  }

  const newFolder: FolderItem = {
    id: `f_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    name: trimmed,
    icon,
    isWritingType
  };
  currentFolders = [...currentFolders, newFolder];
  notifyAll();
  return newFolder;
}

export function deleteFolder(id: string) {
  currentFolders = currentFolders.filter((f) => f.id !== id);
  notifyAll();
}

export function addNote(note: Omit<NoteItem, 'id'> & { id?: string }): NoteItem {
  const newNote: NoteItem = {
    ...note,
    id: note.id || `note_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: note.createdAt || new Date().toISOString()
  };
  currentNotes = [newNote, ...currentNotes];
  notifyAll();
  return newNote;
}

export function updateNote(id: string, updates: Partial<NoteItem>) {
  currentNotes = currentNotes.map((n) => (n.id === id ? { ...n, ...updates } : n));
  notifyAll();
}

export function deleteNote(id: string) {
  currentNotes = currentNotes.filter((n) => n.id !== id);
  notifyAll();
}

export function setAllNotes(notes: NoteItem[]) {
  currentNotes = notes;
  notifyAll();
}

export function addDumpItem(text: string): DumpItem {
  const trimmed = text.trim();
  const newItem: DumpItem = {
    id: `dump_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    text: trimmed,
    time: 'Just now',
    dayTag: 'TODAY',
    createdAt: new Date().toISOString()
  };
  currentDumps = [newItem, ...currentDumps];
  notifyAll();
  return newItem;
}

export function deleteDumpItem(id: string) {
  currentDumps = currentDumps.filter((d) => d.id !== id);
  notifyAll();
}

export function subscribeFolders(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useFolders() {
  const [folders, setFolders] = useState<FolderItem[]>(getFoldersWithCounts);
  const [notes, setNotesState] = useState<NoteItem[]>(getNotes);
  const [dumpItems, setDumpState] = useState<DumpItem[]>(getDumps);

  useEffect(() => {
    return subscribeFolders(() => {
      setFolders(getFoldersWithCounts());
      setNotesState([...getNotes()]);
      setDumpState([...getDumps()]);
    });
  }, []);

  const setNotes = (action: NoteItem[] | ((prev: NoteItem[]) => NoteItem[])) => {
    if (typeof action === 'function') {
      currentNotes = action(currentNotes);
    } else {
      currentNotes = action;
    }
    notifyAll();
  };

  const setDumpItems = (action: DumpItem[] | ((prev: DumpItem[]) => DumpItem[])) => {
    if (typeof action === 'function') {
      currentDumps = action(currentDumps);
    } else {
      currentDumps = action;
    }
    notifyAll();
  };

  return {
    folders,
    notes,
    dumpItems,
    addFolder,
    deleteFolder,
    addNote,
    updateNote,
    deleteNote,
    setNotes,
    addDumpItem,
    deleteDumpItem,
    setDumpItems
  };
}
