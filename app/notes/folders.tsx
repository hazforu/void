import { useState } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  Pressable,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Plus } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { Spacing, font } from '@/constants/Theme';
import { useFolders, FolderItem, NoteItem } from '@/constants/FoldersStore';
import { deriveEntryDisplay, getCardSubtitle, getCardAccentEdgeStyle } from '@/constants/JournalStore';
import { formatRelativeDayTag } from '@/utils/date';
import { useFocusedHardwareBack } from '@/utils/useHardwareBack';
import {
  FolderCard,
  CreateFolderModal,
  FolderIconBadge
} from '@/components/FolderCard';
import { JournalEditor, JournalEditorSaveData } from '@/components/journal/JournalEditor';
import { ThoughtDumpModal } from '@/components/journal/ThoughtDumpModal';

export default function FoldersScreen() {
  const router = useRouter();
  const {
    folders,
    notes,
    addFolder,
    addNote,
    updateNote,
    deleteNote,
    addDumpItem
  } = useFolders();

  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<FolderItem | null>(null);
  const [dumpModalVisible, setDumpModalVisible] = useState(false);

  const [noteEditorVisible, setNoteEditorVisible] = useState(false);
  const [editingNote, setEditingNote] = useState<NoteItem | null>(null);

  useFocusedHardwareBack(() => {
    if (selectedFolder) {
      setSelectedFolder(null);
      return true;
    }
    return false;
  });

  const currentFolderNotes = selectedFolder
    ? notes.filter(
      (n) =>
        (n.folder || '').trim().toLowerCase() ===
        selectedFolder.name.trim().toLowerCase()
    )
    : [];

  const handleOpenNote = (note: NoteItem) => {
    setEditingNote(note);
    setNoteEditorVisible(true);
  };

  const handleCreateNewNote = () => {
    setEditingNote(null);
    setNoteEditorVisible(true);
  };

  const handleSaveFromEditor = (data: JournalEditorSaveData, options?: { keepOpen?: boolean }) => {
    const targetFolderName = data.folder || selectedFolder?.name || folders[0]?.name || 'Ideas';
    const matchedFolder = folders.find(
      (f) => f.name.trim().toLowerCase() === targetFolderName.trim().toLowerCase()
    );
    const isWriting = Boolean(matchedFolder?.isWritingType);
    if (data.id) {
      updateNote(data.id, {
        title: data.title,
        preview: data.body,
        folder: targetFolderName,
        isWritingType: isWriting,
        categoryColor: data.moodColor || '',
        updatedAt: new Date().toISOString(),
        pinned: data.pinned,
        fontFamily: data.fontFamily,
        fontSize: data.fontSize,
        photos: data.photos,
        dumpSnippets: data.dumpSnippets,
        formats: data.formats,
        blocks: data.blocks
      });
    } else {
      const nowIso = new Date().toISOString();
      addNote({
        folder: targetFolderName,
        title: data.title,
        preview: data.body,
        dateTag: formatRelativeDayTag(nowIso),
        createdAt: nowIso,
        categoryColor: data.moodColor || '',
        isWritingType: isWriting,
        pinned: data.pinned,
        fontFamily: data.fontFamily,
        fontSize: data.fontSize,
        photos: data.photos,
        dumpSnippets: data.dumpSnippets,
        formats: data.formats,
        blocks: data.blocks
      });
    }
    if (!options?.keepOpen) {
      setNoteEditorVisible(false);
      setEditingNote(null);
    }
  };

  const handleDeleteNote = (id: string) => {
    deleteNote(id);
    setNoteEditorVisible(false);
    setEditingNote(null);
  };

  return (
    <View style={styles.screenWrapper}>
      <View style={styles.headerBar}>
        <Pressable
          style={styles.backButton}
          onPress={() => {
            if (selectedFolder) {
              setSelectedFolder(null);
            } else {
              router.back();
            }
          }}
          accessibilityLabel="Go back"
        >
          <ChevronLeft size={22} color="#FAF5EE" strokeWidth={2} />
        </Pressable>

        <View style={styles.headerTitleRow}>
          {selectedFolder && (
            <FolderIconBadge iconName={selectedFolder.icon} size={18} />
          )}
          <Text style={styles.headerTitle} numberOfLines={1}>
            {selectedFolder ? selectedFolder.name : 'Folders'}
          </Text>
        </View>

        {selectedFolder ? (
          <Pressable
            style={styles.newFolderHeaderButton}
            onPress={handleCreateNewNote}
            accessibilityLabel="Create note in folder"
          >
            <Plus size={15} color={Palette.warmApricot} strokeWidth={2.2} />
            <Text style={styles.newFolderHeaderText}>New note</Text>
          </Pressable>
        ) : (
          <Pressable
            style={styles.newFolderHeaderButton}
            onPress={() => setCreateModalVisible(true)}
            accessibilityLabel="Create new folder"
          >
            <Plus size={15} color={Palette.warmApricot} strokeWidth={2.2} />
            <Text style={styles.newFolderHeaderText}>New folder</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {!selectedFolder ? (
          <>
            <Text style={styles.folderCountLabel}>{folders.length} FOLDERS</Text>
            <View style={styles.folderGrid}>
              {folders.map((folder) => (
                <FolderCard
                  key={folder.id}
                  folder={folder}
                  onPress={() => setSelectedFolder(folder)}
                />
              ))}
            </View>
          </>
        ) : (
          <>
            <View style={styles.folderDetailTopMeta}>
              <Text style={styles.folderCountLabel}>
                {currentFolderNotes.length}{' '}
                {currentFolderNotes.length === 1 ? 'NOTE' : 'NOTES'} IN THIS FOLDER
              </Text>
            </View>

            {currentFolderNotes.length === 0 ? (
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIconCircle}>
                  <FolderIconBadge iconName={selectedFolder.icon} size={28} />
                </View>
                <Text style={styles.emptyTitle}>
                  No notes in {selectedFolder.name} yet
                </Text>
                <Text style={styles.emptySubtitle}>
                  Write ideas, reflections, or thoughts directly into this folder.
                </Text>
                <Pressable
                  style={styles.emptyActionButton}
                  onPress={handleCreateNewNote}
                >
                  <Plus size={16} color="#0C0A09" strokeWidth={2} />
                  <Text style={styles.emptyActionText}>Create Note</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.notesList}>
                {currentFolderNotes.map((note) => {
                  const display = deriveEntryDisplay(note.title, note.preview, note.createdAt);
                  const subtitle = getCardSubtitle(display.preview, note.photos?.length);
                  return (
                    <Pressable
                      key={note.id}
                      style={[styles.noteCardSurface, getCardAccentEdgeStyle(note.categoryColor)]}
                      onPress={() => handleOpenNote(note)}
                    >
                      <View style={styles.noteCardRow}>
                        <View style={styles.noteLeftEmblem}>
                          <FolderIconBadge iconName={selectedFolder.icon} size={16} color="#EDE4D8" />
                        </View>
                        <View style={styles.noteTextCol}>
                          <Text style={styles.noteCardTitle} numberOfLines={1} ellipsizeMode="tail">
                            {display.title}
                          </Text>
                          <Text
                            style={subtitle.isPlaceholder ? styles.noteCardPreviewPlaceholder : styles.noteCardPreview}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                          >
                            {subtitle.text}
                          </Text>
                        </View>
                        <Text style={styles.noteDateText} numberOfLines={1}>
                          {formatRelativeDayTag(note.createdAt, note.dateTag) || 'Recent'}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </>
        )}
      </ScrollView>

      <CreateFolderModal
        visible={createModalVisible}
        onClose={() => setCreateModalVisible(false)}
        onCreate={(name) => {
          const created = addFolder(name);
          if (created) setSelectedFolder(created);
        }}
      />

      <JournalEditor
        visible={noteEditorVisible}
        editorType="note"
        initialData={
          editingNote || (selectedFolder ? { folder: selectedFolder.name } : undefined)
        }
        items={editingNote ? currentFolderNotes : undefined}
        folders={folders}
        onClose={() => {
          setNoteEditorVisible(false);
          setEditingNote(null);
        }}
        onSave={handleSaveFromEditor}
        onDelete={handleDeleteNote}
        onOpenDump={() => setDumpModalVisible(true)}
        onSendSelectionToDump={(txt) => addDumpItem(txt)}
      />

      <ThoughtDumpModal
        visible={dumpModalVisible}
        onClose={() => setDumpModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: Palette.obsidianBg
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingTop: Platform.OS === 'ios' ? 52 : 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Palette.obsidianBorder,
    backgroundColor: Palette.obsidianBg
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)'
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 8
  },
  headerTitle: {
    ...font('serif', '600'),
    fontSize: 20,
    color: '#FAF5EE',
    letterSpacing: -0.3
  },
  newFolderHeaderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: Palette.pillActiveBg,
    borderWidth: 1,
    borderColor: Palette.pillActiveBorder
  },
  newFolderHeaderText: {
    ...font('sans', '500'),
    fontSize: 13,
    color: Palette.pillActiveText
  },
  scrollContainer: {
    flex: 1
  },
  contentContainer: {
    paddingHorizontal: Spacing.base,
    paddingTop: 16,
    paddingBottom: 80
  },
  folderCountLabel: {
    ...font('sans', '500'),
    fontSize: 12,
    color: '#8F857C',
    marginBottom: 14
  },
  folderGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 11
  },
  folderDetailTopMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16
  },
  emptyTitle: {
    ...font('serif', '600'),
    fontSize: 18,
    color: '#FAF5EE',
    textAlign: 'center',
    marginBottom: 8
  },
  emptySubtitle: {
    ...font('sans', '400'),
    fontSize: 13,
    color: '#A89E96',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
    maxWidth: 280
  },
  emptyActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.ctaBg,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 22
  },
  emptyActionText: {
    ...font('sans', '600'),
    fontSize: 14,
    color: Palette.ctaText
  },
  notesList: {
    gap: 12
  },
  noteCardSurface: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    minHeight: 60,
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 13
  },
  noteCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  noteLeftEmblem: {
    width: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10
  },
  noteTextCol: {
    flex: 1,
    gap: 3
  },
  noteDateText: {
    ...font('sans', '500'),
    fontSize: 11.5,
    color: '#8C8279',
    marginLeft: 12,
    flexShrink: 0
  },
  noteCardTitle: {
    ...font('serif', '600'),
    fontSize: 15,
    lineHeight: 19,
    color: '#FAF5EE'
  },
  noteCardPreview: {
    ...font('sans', '400'),
    fontSize: 12.5,
    color: '#857C74',
    lineHeight: 16
  },
  noteCardPreviewPlaceholder: {
    ...font('sans', '400'),
    fontSize: 12.5,
    color: '#5F5750',
    lineHeight: 16
  }
});
