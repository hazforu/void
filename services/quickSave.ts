import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';

import { addFolder, addNote, getNotes } from '@/constants/FoldersStore';
import { addNewTask } from '@/constants/TasksStore';
import { setGlobalDreamEntries, setGlobalJournalEntries } from '@/constants/JournalStore';
import { formatLocalDate, formatRelativeDayTag } from '@/utils/date';

const imported = new Set<string>();

function buildTitle(text: string): string {
  const firstLine = text
    .split('\n')
    .map((line) => line.trim())
    .find((line) => line.length > 0) || text.trim();
  if (firstLine.length <= 48) return firstLine;
  const sliced = firstLine.slice(0, 48);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > 24 ? sliced.slice(0, lastSpace) : sliced).trim();
}

function importQuickSaves() {
  const dir = new Directory(Paths.document, 'quicksave');
  if (!dir.exists) return;
  for (const file of dir.list()) {
    if (!(file instanceof File) || !file.name.endsWith('.json') || imported.has(file.name)) continue;
    try {
      const parsed = JSON.parse(file.textSync());
      const id = typeof parsed.id === 'string' && parsed.id ? parsed.id : `qs_${Date.now()}`;
      const type = typeof parsed.type === 'string' ? parsed.type : 'note';
      const text = typeof parsed.text === 'string' ? parsed.text.trim() : '';
      const at = typeof parsed.at === 'number' ? parsed.at : Date.now();
      if (!text) {
        imported.add(file.name);
        file.delete();
        continue;
      }

      const createdDate = new Date(at);
      const createdAt = createdDate.toISOString();
      const dateTag = formatRelativeDayTag(createdAt);
      const title = buildTitle(text);
      const entry = { id, title, preview: text, createdAt, dateTag };

      if (type === 'todo') {
        addNewTask({
          title,
          description: text === title ? undefined : text,
          dueDate: formatLocalDate(createdDate),
          reminder: 'None',
          priority: 'Medium',
          list: 'Personal',
          completed: false,
          subtasks: []
        });
      } else if (type === 'journal') {
        setGlobalJournalEntries((prev) => [entry, ...prev.filter((e) => e.id !== id)]);
      } else if (type === 'dream') {
        setGlobalDreamEntries((prev) => [
          { ...entry, theme: 'memories' as const },
          ...prev.filter((e) => e.id !== id)
        ]);
      } else if (!getNotes().some((n) => n.id === id)) {
        addNote({
          ...entry,
          folder: addFolder('Quick Notes').name,
          categoryColor: '#D4A373'
        });
      }

      imported.add(file.name);
      file.delete();
    } catch (err) {
      if (__DEV__) console.warn('Quick save import failed:', err);
    }
  }
}

export function useQuickSaveImport(ready: boolean) {
  useEffect(() => {
    if (!ready || Platform.OS !== 'android') return;
    importQuickSaves();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') importQuickSaves();
    });
    return () => sub.remove();
  }, [ready]);
}
