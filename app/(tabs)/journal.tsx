import React, { useState } from 'react';
import { 
  StyleSheet, 
  ScrollView, 
  View, 
  Text, 
  Pressable, 
  TextInput 
} from 'react-native';
import { 
  Calendar, 
  Search, 
  PenLine, 
  Clock, 
  Tag, 
  Sparkles,
  Heart
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

export default function JournalScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const [searchQuery, setSearchQuery] = useState('');

  const todayPrompt = "What was one quiet moment from today that felt gentle?";

  const sampleEntries = [
    {
      id: '1',
      date: 'Today, 11:30 AM',
      title: 'A quiet morning tea',
      preview: 'Watched the light shift across the wooden table. There was nothing urgent demanding my immediate panic, and I reminded myself to exhale.',
      mood: 'Peaceful',
      tags: ['reflection', 'morning'],
    },
    {
      id: '2',
      date: 'Yesterday, 9:15 PM',
      title: 'Letting go of unspoken expectations',
      preview: 'I felt overwhelmed by the to-do list in the afternoon. Stepped away, watered the indoor plants, and remembered that resting is not falling behind.',
      mood: 'Gentle',
      tags: ['boundaries', 'growth'],
    },
  ];

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.promptCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.promptHeader}>
          <Sparkles size={16} color={Palette.dustyRose} />
          <Text style={[styles.promptLabel, { color: Palette.dustyRose }]}>PROMPT OF THE DAY</Text>
        </View>
        <Text style={[styles.promptQuestion, { color: theme.text }]}>
          "{todayPrompt}"
        </Text>
        <Pressable 
          style={[styles.writeNowButton, { backgroundColor: theme.primary }]}
          onPress={() => {}}
        >
          <PenLine size={16} color="#FFFFFF" />
          <Text style={styles.writeNowButtonText}>Write Entry</Text>
        </Pressable>
      </View>

      <View style={styles.searchRow}>
        <View style={[styles.searchBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Search size={18} color={theme.textMuted} />
          <TextInput 
            placeholder="Search entries or tags..."
            placeholderTextColor={theme.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={[styles.searchInput, { color: theme.text }]}
          />
        </View>
        <Pressable style={[styles.calendarButton, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Calendar size={18} color={theme.text} />
        </Pressable>
      </View>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>Timeline & Entries</Text>

      {sampleEntries.map((entry) => (
        <Pressable 
          key={entry.id}
          style={[styles.entryCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <View style={styles.entryTopRow}>
            <View style={styles.dateRow}>
              <Clock size={12} color={theme.textMuted} />
              <Text style={[styles.entryDate, { color: theme.textMuted }]}>{entry.date}</Text>
            </View>
            {entry.mood && (
              <View style={[styles.moodTag, { backgroundColor: Palette.dustyRoseLight }]}>
                <Heart size={10} color={Palette.dustyRose} />
                <Text style={styles.moodTagText}>{entry.mood}</Text>
              </View>
            )}
          </View>

          <Text style={[styles.entryTitle, { color: theme.text }]}>{entry.title}</Text>
          <Text style={[styles.entryPreview, { color: theme.textMuted }]} numberOfLines={3}>
            {entry.preview}
          </Text>

          <View style={styles.tagsRow}>
            {entry.tags.map((tag) => (
              <View key={tag} style={[styles.tagBadge, { backgroundColor: theme.surfaceSubtle }]}>
                <Tag size={10} color={theme.textMuted} />
                <Text style={[styles.tagText, { color: theme.textMuted }]}>{tag}</Text>
              </View>
            ))}
          </View>
        </Pressable>
      ))}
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
  promptCard: {
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: Spacing.lg,
    ...Shadows.soft,
  },
  promptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: Spacing.xs,
  },
  promptLabel: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    fontWeight: '700',
    letterSpacing: 1,
  },
  promptQuestion: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.md,
    lineHeight: 24,
    fontStyle: 'italic',
    marginVertical: Spacing.sm,
  },
  writeNowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    alignSelf: 'flex-start',
    marginTop: Spacing.xs,
  },
  writeNowButtonText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  searchRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontFamily: Typography.sans,
    fontSize: Typography.size.sm,
    paddingVertical: 6,
  },
  calendarButton: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.md,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  entryCard: {
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: Spacing.md,
    ...Shadows.soft,
  },
  entryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  entryDate: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
  },
  moodTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  moodTagText: {
    fontFamily: Typography.sans,
    fontSize: 10,
    fontWeight: '600',
    color: Palette.dustyRose,
  },
  entryTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.base,
    fontWeight: '600',
    marginBottom: 4,
  },
  entryPreview: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.sm,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tagText: {
    fontFamily: Typography.sans,
    fontSize: 11,
  },
});
