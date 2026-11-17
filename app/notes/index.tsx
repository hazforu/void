import React, { useState } from 'react';
import { StyleSheet, ScrollView, View, Text, TextInput, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Search, Sparkles, Clock } from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { useFolders } from '@/constants/FoldersStore';

export default function NotesScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const [search, setSearch] = useState('');
  const { notes } = useFolders();

  const filteredNotes = notes.filter((n) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      n.title.toLowerCase().includes(q) ||
      n.preview.toLowerCase().includes(q) ||
      (n.folder && n.folder.toLowerCase().includes(q))
    );
  });

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.contentContainer}
    >
      <Pressable
        style={[styles.thoughtDumpBanner, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}
        onPress={() => router.push('/notes/thought-dump' as any)}
      >
        <Sparkles size={18} color={Palette.dustyRose} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={[styles.thoughtDumpTitle, { color: theme.text }]}>Open Thought Dump</Text>
          <Text style={[styles.thoughtDumpDesc, { color: theme.textMuted }]}>
            Write freely with no title, tags, or structure required.
          </Text>
        </View>
      </Pressable>

      <View style={[styles.searchBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Search size={18} color={theme.textMuted} />
        <TextInput
          placeholder="Search notes or folders..."
          placeholderTextColor={theme.textMuted}
          value={search}
          onChangeText={setSearch}
          style={[styles.searchInput, { color: theme.text }]}
        />
      </View>

      <View style={styles.notesList}>
        {filteredNotes.length === 0 ? (
          <View style={[styles.emptyContainer, { borderColor: theme.border }]}>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No notes found</Text>
            <Text style={[styles.emptySubtitle, { color: theme.textMuted }]}>
              {search ? 'Try a different search term.' : 'Write a note in Journal to see it here.'}
            </Text>
          </View>
        ) : (
          filteredNotes.map((note) => (
            <Pressable
              key={note.id}
              style={[
                styles.noteCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  borderLeftWidth: 3.5,
                  borderLeftColor: note.categoryColor || Palette.moodCalm
                }
              ]}
            >
              <View style={styles.noteTopRow}>
                <View style={styles.dateRow}>
                  <Clock size={11} color={theme.textMuted} />
                  <Text style={[styles.dateText, { color: theme.textMuted }]}>
                    {note.dateTag || 'RECENT'}
                  </Text>
                </View>
                {Boolean(note.folder) && (
                  <View style={[styles.tagBadge, { backgroundColor: theme.surfaceSubtle }]}>
                    <Text style={[styles.tagText, { color: theme.textMuted }]}>{note.folder}</Text>
                  </View>
                )}
              </View>

              <Text style={[styles.noteTitle, { color: theme.text }]} numberOfLines={1}>
                {note.title}
              </Text>
              <Text style={[styles.notePreview, { color: theme.textMuted }]} numberOfLines={2} ellipsizeMode="tail">
                {note.preview}
              </Text>
            </Pressable>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.base,
    paddingBottom: Spacing.huge,
  },
  thoughtDumpBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: Spacing.base,
  },
  thoughtDumpTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.sm,
    fontWeight: '600',
  },
  thoughtDumpDesc: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    marginTop: 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.md,
    borderWidth: 1,
    marginBottom: Spacing.base,
  },
  searchInput: {
    flex: 1,
    fontFamily: Typography.sans,
    fontSize: Typography.size.sm,
    paddingVertical: 6,
  },
  notesList: {
    gap: 13,
  },
  emptyContainer: {
    paddingVertical: 36,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  emptyTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.base,
    fontWeight: '600',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
  },
  noteCard: {
    padding: 12,
    borderRadius: Radius.lg,
    borderWidth: 1,
    ...Shadows.soft,
  },
  noteTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontFamily: Typography.sans,
    fontSize: 11,
  },
  noteTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.base,
    fontWeight: '600',
    marginBottom: 4,
  },
  notePreview: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.sm,
    lineHeight: 20,
    marginBottom: Spacing.xs,
  },
  tagBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tagText: {
    fontFamily: Typography.sans,
    fontSize: 10,
  },
});
