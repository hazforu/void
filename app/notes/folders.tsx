import React, { useState } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  Pressable,
  Platform,
  Modal,
  TextInput,
  KeyboardAvoidingView
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Plus, Trash2, X } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { Typography, Spacing } from '@/constants/Theme';
import { useFolders, FolderItem, NoteItem } from '@/constants/FoldersStore';
import { formatRelativeDayTag } from '@/utils/date';
import {
  FolderCard,
  CreateFolderModal,
  FolderIconBadge
} from '@/components/FolderCard';

export default function FoldersScreen() {
  const router = useRouter();
  const {
    folders,
    notes,
    addFolder,
    deleteFolder,
    addNote,
    updateNote,
    deleteNote
  } = useFolders();

  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<FolderItem | null>(null);

  const [noteEditorVisible, setNoteEditorVisible] = useState(false);
  const [editingNote, setEditingNote] = useState<NoteItem | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');

  const currentFolderNotes = selectedFolder
    ? notes.filter(
        (n) =>
          (n.folder || '').trim().toLowerCase() ===
          selectedFolder.name.trim().toLowerCase()
      )
    : [];

  const handleOpenNote = (note: NoteItem) => {
    setEditingNote(note);
    setNoteTitle(note.title);
    setNoteBody(note.preview);
    setNoteEditorVisible(true);
  };

  const handleCreateNewNote = () => {
    setEditingNote(null);
    setNoteTitle('');
    setNoteBody('');
    setNoteEditorVisible(true);
  };

  const handleSaveNote = () => {
    if (!noteTitle.trim() && !noteBody.trim()) {
      setNoteEditorVisible(false);
      return;
    }
    const finalTitle = noteTitle.trim() || 'Untitled';
    const finalBody = noteBody.trim();

    if (editingNote) {
      updateNote(editingNote.id, {
        title: finalTitle,
        preview: finalBody
      });
    } else if (selectedFolder) {
      const nowIso = new Date().toISOString();
      addNote({
        folder: selectedFolder.name,
        title: finalTitle,
        preview: finalBody,
        dateTag: formatRelativeDayTag(nowIso),
        createdAt: nowIso,
        categoryColor: Palette.moodCalm,
        isWritingType: Boolean(selectedFolder.isWritingType)
      });
    }
    setNoteEditorVisible(false);
  };

  const handleDeleteNote = () => {
    if (editingNote) {
      deleteNote(editingNote.id);
      setNoteEditorVisible(false);
    }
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
            <Plus size={15} color="#FAF5EE" strokeWidth={2.2} />
            <Text style={styles.newFolderHeaderText}>New note</Text>
          </Pressable>
        ) : (
          <Pressable
            style={styles.newFolderHeaderButton}
            onPress={() => setCreateModalVisible(true)}
            accessibilityLabel="Create new folder"
          >
            <Plus size={15} color="#FAF5EE" strokeWidth={2.2} />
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
                {currentFolderNotes.map((note) => (
                  <Pressable
                    key={note.id}
                    style={[
                      styles.noteCardSurface,
                      {
                        borderLeftWidth: 3.5,
                        borderLeftColor: note.categoryColor || Palette.moodCalm
                      }
                    ]}
                    onPress={() => handleOpenNote(note)}
                  >
                    <View style={styles.noteTopRow}>
                      <Text style={styles.noteDateText}>{formatRelativeDayTag(note.createdAt, note.dateTag) || 'RECENT'}</Text>
                    </View>
                    <Text style={styles.noteCardTitle} numberOfLines={1}>
                      {note.title}
                    </Text>
                    <Text style={styles.noteCardPreview} numberOfLines={2}>
                      {note.preview}
                    </Text>
                  </Pressable>
                ))}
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

      <Modal
        visible={noteEditorVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setNoteEditorVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.noteModalRoot}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.noteModalHeader}>
            <Pressable
              style={styles.backButton}
              onPress={() => setNoteEditorVisible(false)}
            >
              <X size={20} color="#FAF5EE" />
            </Pressable>
            <Text style={styles.noteModalHeaderTitle}>
              {editingNote ? 'Edit Note' : 'New Note'}
            </Text>
            <View style={styles.noteModalHeaderActions}>
              {Boolean(editingNote) && (
                <Pressable
                  style={styles.deleteNoteBtn}
                  onPress={handleDeleteNote}
                  accessibilityLabel="Delete note"
                >
                  <Trash2 size={18} color="#C86658" />
                </Pressable>
              )}
              <Pressable
                style={styles.saveNoteBtn}
                onPress={handleSaveNote}
                accessibilityLabel="Save note"
              >
                <Text style={styles.saveNoteBtnText}>Save</Text>
              </Pressable>
            </View>
          </View>

          <ScrollView
            style={styles.noteModalBody}
            keyboardShouldPersistTaps="handled"
          >
            {selectedFolder && (
              <View style={styles.folderChipRow}>
                <FolderIconBadge iconName={selectedFolder.icon} size={14} color="#A89E96" />
                <Text style={styles.folderChipText}>{selectedFolder.name}</Text>
              </View>
            )}
            <TextInput
              style={styles.noteTitleInput}
              placeholder="Note title..."
              placeholderTextColor="#736B63"
              value={noteTitle}
              onChangeText={setNoteTitle}
              maxLength={120}
            />
            <TextInput
              style={styles.noteBodyInput}
              placeholder="Write your thoughts here..."
              placeholderTextColor="#736B63"
              value={noteBody}
              onChangeText={setNoteBody}
              multiline
              textAlignVertical="top"
              autoFocus
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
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
    fontFamily: Typography.serif,
    fontSize: 20,
    fontWeight: '600',
    color: '#FAF5EE',
    letterSpacing: -0.3
  },
  newFolderHeaderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: Palette.obsidianBorder
  },
  newFolderHeaderText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '500',
    color: '#FAF5EE'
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
    fontFamily: Typography.mono,
    fontSize: 11,
    letterSpacing: 1.2,
    color: '#A89E96',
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
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: '#FAF5EE',
    textAlign: 'center',
    marginBottom: 8
  },
  emptySubtitle: {
    fontFamily: Typography.sans,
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
    backgroundColor: '#FAF5EE',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 22
  },
  emptyActionText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    color: '#0C0A09'
  },
  notesList: {
    gap: 12
  },
  noteCardSurface: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 14
  },
  noteTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6
  },
  noteDateText: {
    fontFamily: Typography.mono,
    fontSize: 11,
    color: '#A89E96',
    letterSpacing: 0.5
  },
  noteCardTitle: {
    fontFamily: Typography.serif,
    fontSize: 16,
    fontWeight: '600',
    color: '#FAF5EE',
    marginBottom: 4
  },
  noteCardPreview: {
    fontFamily: Typography.sans,
    fontSize: 13,
    color: '#A89E96',
    lineHeight: 18
  },
  noteModalRoot: {
    flex: 1,
    backgroundColor: Palette.obsidianBg
  },
  noteModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingTop: Platform.OS === 'ios' ? 52 : 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Palette.obsidianBorder
  },
  noteModalHeaderTitle: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: '#FAF5EE'
  },
  noteModalHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  deleteNoteBtn: {
    padding: 8
  },
  saveNoteBtn: {
    backgroundColor: '#FAF5EE',
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 18
  },
  saveNoteBtnText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    color: '#0C0A09'
  },
  noteModalBody: {
    flex: 1,
    padding: Spacing.base
  },
  folderChipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder
  },
  folderChipText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    color: '#A89E96',
    fontWeight: '500'
  },
  noteTitleInput: {
    fontFamily: Typography.serif,
    fontSize: 22,
    fontWeight: '600',
    color: '#FAF5EE',
    marginBottom: 16
  },
  noteBodyInput: {
    fontFamily: Typography.sans,
    fontSize: 15,
    lineHeight: 24,
    color: '#FAF5EE',
    minHeight: 240
  }
});
