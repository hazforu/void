import { useState, useEffect } from 'react';
import { AppState } from 'react-native';
import { FontFamily } from './Theme';
import { EditorBlock, FormatRange } from '@/components/richText';
import { storage } from '@/services/storage/storageAdapter';
import { formatRelativeDayTag, formatRelativeTimeLabel } from '@/utils/date';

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
  pinned?: boolean;
  createdAt?: string;
  updatedAt?: string;
  isWritingType?: boolean;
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

export interface DumpItem {
  id: string;
  text: string;
  time: string;
  dayTag: string;
  createdAt?: string;
}

const STORAGE_KEY_FOLDERS = '@void_notes_folders_v4';
const STORAGE_KEY_NOTES = '@void_notes_items_v4';
const STORAGE_KEY_DUMPS = '@void_thought_dumps_v4';

export const initialFolders: FolderItem[] = [
  { id: 'f1', name: 'Ideas', icon: 'ideas' },
  { id: 'f2', name: 'Poems', icon: 'poems', isWritingType: true },
  { id: 'f3', name: 'Plans', icon: 'plans' }
];

export const initialNotes: NoteItem[] = [];

export const initialDumps: DumpItem[] = [];

let currentFolders: FolderItem[] = [...initialFolders];
let currentNotes: NoteItem[] = [...initialNotes];
let currentDumps: DumpItem[] = [...initialDumps];

const listeners = new Set<() => void>();

let persistTimeout: any = null;

function flushFoldersPersistence() {
  if (persistTimeout) {
    clearTimeout(persistTimeout);
    persistTimeout = null;
  }
  try {
    storage.setItem(STORAGE_KEY_FOLDERS, JSON.stringify(currentFolders));
    storage.setItem(STORAGE_KEY_NOTES, JSON.stringify(currentNotes));
    storage.setItem(STORAGE_KEY_DUMPS, JSON.stringify(currentDumps));
  } catch (err) {
    if (__DEV__) {
      console.warn('Failed to persist notes and folders:', err);
    }
  }
}

function persistAll() {
  if (persistTimeout) {
    clearTimeout(persistTimeout);
  }
  persistTimeout = setTimeout(() => {
    flushFoldersPersistence();
  }, 300);
}

try {
  AppState.addEventListener('change', (nextState) => {
    if (nextState.match(/inactive|background/)) {
      flushFoldersPersistence();
    }
  });
} catch { }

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
  } catch { }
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

  let icon = 'folder';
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
  }

  const newFolder: FolderItem = {
    id: `f_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    name: trimmed,
    icon,
    isWritingType
  };
  currentFolders = [...currentFolders, newFolder];
  notifyAll();
  flushFoldersPersistence();
  return newFolder;
}

export function deleteFolder(id: string) {
  currentFolders = currentFolders.filter((f) => f.id !== id);
  notifyAll();
  flushFoldersPersistence();
}

export function addNote(note: Omit<NoteItem, 'id'> & { id?: string }): NoteItem {
  const newNote: NoteItem = {
    ...note,
    id: note.id || `note_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: note.createdAt || new Date().toISOString()
  };
  currentNotes = [newNote, ...currentNotes];
  notifyAll();
  flushFoldersPersistence();
  return newNote;
}

export function updateNote(id: string, updates: Partial<NoteItem>) {
  currentNotes = currentNotes.map((n) => (n.id === id ? { ...n, ...updates } : n));
  notifyAll();
  flushFoldersPersistence();
}

export function deleteNote(id: string) {
  currentNotes = currentNotes.filter((n) => n.id !== id);
  notifyAll();
  flushFoldersPersistence();
}

export function setAllNotes(notes: NoteItem[]) {
  currentNotes = notes;
  notifyAll();
  flushFoldersPersistence();
}

export function addDumpItem(text: string): DumpItem {
  const trimmed = text.trim();
  const nowIso = new Date().toISOString();
  const newItem: DumpItem = {
    id: `dump_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    text: trimmed,
    time: formatRelativeTimeLabel(nowIso),
    dayTag: formatRelativeDayTag(nowIso),
    createdAt: nowIso
  };
  currentDumps = [newItem, ...currentDumps];
  notifyAll();
  flushFoldersPersistence();
  return newItem;
}

export function deleteDumpItem(id: string) {
  currentDumps = currentDumps.filter((d) => d.id !== id);
  notifyAll();
  flushFoldersPersistence();
}

export function exportFoldersData() {
  return {
    folders: [...currentFolders],
    notes: [...currentNotes],
    dumpItems: [...currentDumps]
  };
}

export function importFoldersData(data: {
  folders?: FolderItem[];
  notes?: NoteItem[];
  dumpItems?: DumpItem[];
}) {
  currentFolders = Array.isArray(data.folders) ? data.folders : [...initialFolders];
  currentNotes = Array.isArray(data.notes) ? data.notes : [];
  currentDumps = Array.isArray(data.dumpItems) ? data.dumpItems : [];
  notifyAll();
  flushFoldersPersistence();
}

export function resetFoldersStore() {
  if (persistTimeout) {
    clearTimeout(persistTimeout);
    persistTimeout = null;
  }
  currentFolders = [...initialFolders];
  currentNotes = [];
  currentDumps = [];
  try {
    storage.removeItem(STORAGE_KEY_FOLDERS);
    storage.removeItem(STORAGE_KEY_NOTES);
    storage.removeItem(STORAGE_KEY_DUMPS);
  } catch { }
  listeners.forEach((listener) => listener());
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
