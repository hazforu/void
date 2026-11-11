import { useState, useEffect } from 'react';

export interface FolderItem {
  id: string;
  name: string;
  count: number;
  icon: string;
  isWritingType?: boolean;
}

export const initialFolders: FolderItem[] = [
  { id: 'f1', name: 'Ideas', count: 12, icon: 'ideas' },
  { id: 'f2', name: 'Poems', count: 8, icon: 'poems', isWritingType: true },
  { id: 'f3', name: 'Plans', count: 5, icon: 'plans' },
  { id: 'f4', name: 'Stories', count: 3, icon: 'stories', isWritingType: true },
  { id: 'f5', name: 'Favourite lines', count: 14, icon: 'lines', isWritingType: true },
  { id: 'f6', name: 'Misc', count: 7, icon: 'misc' }
];

let currentFolders: FolderItem[] = [...initialFolders];
const listeners = new Set<(folders: FolderItem[]) => void>();

export function getFolders(): FolderItem[] {
  return currentFolders;
}

export function addFolder(name: string): FolderItem {
  const trimmed = name.trim();
  const lower = trimmed.toLowerCase();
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
    id: `f_${Date.now()}`,
    name: trimmed,
    count: 0,
    icon,
    isWritingType
  };
  currentFolders = [...currentFolders, newFolder];
  listeners.forEach((listener) => listener(currentFolders));
  return newFolder;
}

export function subscribeFolders(listener: (folders: FolderItem[]) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useFolders() {
  const [folders, setFolders] = useState<FolderItem[]>(getFolders);

  useEffect(() => {
    return subscribeFolders(setFolders);
  }, []);

  return { folders, addFolder };
}

