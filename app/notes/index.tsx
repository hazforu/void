import React, { useState } from 'react';
import { StyleSheet, ScrollView, View, Text, TextInput, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Search, Pin, Sparkles, Clock } from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

export default function NotesScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const [search, setSearch] = useState('');

  const sampleNotes = [
    {
      id: '1',
      title: 'Things that felt gentle this week',
      preview: 'The quiet rain on Wednesday afternoon, a cup of chamomile tea, listening to music without checking messages.',
      date: 'Nov 7',
      isPinned: true,
      tags: ['gratitude', 'calm'],
    },
    {
      id: '2',
      title: 'Books & poetry to read in winter',
      preview: 'Mary Oliver poems, The Comfort Book, quiet essays on nature and slow living.',
      date: 'Nov 5',
      isPinned: false,
      tags: ['reading', 'creative'],
    },
    {
      id: '3',
      title: 'Thought dump conversion: Midnight thoughts',
      preview: 'Why do I hold onto deadlines that nobody else created? Reminding myself to breathe and slow down.',
      date: 'Nov 3',
      isPinned: false,
      tags: ['thought-dump'],
    },
  ];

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
          placeholder="Search notes or tags..."
          placeholderTextColor={theme.textMuted}
          value={search}
          onChangeText={setSearch}
          style={[styles.searchInput, { color: theme.text }]}
        />
      </View>

      <View style={styles.notesList}>
        {sampleNotes.map((note) => (
          <Pressable 
            key={note.id}
            style={[styles.noteCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={styles.noteTopRow}>
              <View style={styles.dateRow}>
                <Clock size={11} color={theme.textMuted} />
                <Text style={[styles.dateText, { color: theme.textMuted }]}>{note.date}</Text>
              </View>
              {note.isPinned && (
                <View style={styles.pinnedRow}>
                  <Pin size={12} color={Palette.dustyRose} />
                </View>
              )}
            </View>

            <Text style={[styles.noteTitle, { color: theme.text }]} numberOfLines={1}>{note.title}</Text>
            <Text style={[styles.notePreview, { color: theme.textMuted }]} numberOfLines={1} ellipsizeMode="tail">
              {note.preview}
            </Text>

            <View style={styles.tagsRow}>
              {note.tags.map((t) => (
                <View key={t} style={[styles.tagBadge, { backgroundColor: theme.surfaceSubtle }]}>
                  <Text style={[styles.tagText, { color: theme.textMuted }]}>#{t}</Text>
                </View>
              ))}
            </View>
          </Pressable>
        ))}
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
  pinnedRow: {
    padding: 2,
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
    marginBottom: Spacing.sm,
    maxWidth: '65%',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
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
