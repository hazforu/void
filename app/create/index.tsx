import React, { useState } from 'react';
import { StyleSheet, ScrollView, View, Text, Pressable } from 'react-native';
import { Feather, BookOpen, Quote, Sparkles } from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

export default function CreateScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const [filter, setFilter] = useState<'all' | 'poems' | 'stories' | 'lines'>('all');

  const creativeWorks = [
    {
      id: '1',
      title: 'The Sound of Leaves in the Rain',
      type: 'poem',
      snippet: 'It falls without an apology,\nwashing clean the stone and tree,\nteaching the ground how to receive.',
      date: 'Nov 6',
      isFavorite: true,
    },
    {
      id: '2',
      title: 'A Story of an Old Wooden Clock',
      type: 'story',
      snippet: 'In the corner of the attic, the clock did not mark the hour of arrival. It only held the silence between memories.',
      date: 'Nov 2',
      isFavorite: false,
    },
  ];

  const favoriteLines = [
    {
      id: 'l1',
      line: '“The ground never questions the rain when it arrives.”',
      from: 'The Sound of Leaves in the Rain',
    },
    {
      id: 'l2',
      line: '“A door left unlocked for the gentle things.”',
      from: 'Midnight Fragments',
    },
  ];

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.banner, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
        <Feather size={20} color="#7C5295" />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={[styles.bannerTitle, { color: theme.text }]}>Sanctuary for the Imagination</Text>
          <Text style={[styles.bannerDesc, { color: theme.textMuted }]}>
            Poems, stories, and words that don't have to explain themselves. Separated from mood tracking.
          </Text>
        </View>
      </View>

      <View style={styles.createTriggersRow}>
        <Pressable 
          style={[styles.createTriggerCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          onPress={() => {}}
        >
          <Feather size={18} color="#7C5295" />
          <Text style={[styles.createTriggerText, { color: theme.text }]}>New Poem</Text>
        </Pressable>

        <Pressable 
          style={[styles.createTriggerCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          onPress={() => {}}
        >
          <BookOpen size={18} color={Palette.deepPlum} />
          <Text style={[styles.createTriggerText, { color: theme.text }]}>New Story</Text>
        </Pressable>

        <Pressable 
          style={[styles.createTriggerCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          onPress={() => {}}
        >
          <Sparkles size={18} color={Palette.sunGold} />
          <Text style={[styles.createTriggerText, { color: theme.text }]}>Free Writing</Text>
        </Pressable>
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Collected Lines</Text>
        <Quote size={16} color={Palette.dustyRose} />
      </View>

      <View style={styles.linesContainer}>
        {favoriteLines.map((fl) => (
          <View key={fl.id} style={[styles.lineCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.quoteText, { color: theme.text }]}>{fl.line}</Text>
            <Text style={[styles.quoteFrom, { color: theme.textMuted }]}>— {fl.from}</Text>
          </View>
        ))}
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Drafts & Archive</Text>
      </View>

      <View style={styles.worksList}>
        {creativeWorks.map((work) => (
          <Pressable 
            key={work.id}
            style={[styles.workCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={styles.workTopRow}>
              <View style={[styles.typeBadge, { backgroundColor: theme.surfaceSubtle }]}>
                <Text style={[styles.typeBadgeText, { color: theme.textMuted }]}>{work.type.toUpperCase()}</Text>
              </View>
              <Text style={[styles.workDate, { color: theme.textMuted }]}>{work.date}</Text>
            </View>

            <Text style={[styles.workTitle, { color: theme.text }]}>{work.title}</Text>
            <Text style={[styles.workSnippet, { color: theme.textMuted }]} numberOfLines={3}>
              {work.snippet}
            </Text>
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
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  bannerTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.base,
    fontWeight: '600',
  },
  bannerDesc: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    lineHeight: 18,
    marginTop: 2,
  },
  createTriggersRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  createTriggerCard: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    ...Shadows.soft,
  },
  createTriggerText: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.xs,
    fontWeight: '600',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.md,
    fontWeight: '600',
  },
  linesContainer: {
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  lineCard: {
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  quoteText: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.sm,
    fontStyle: 'italic',
    lineHeight: 22,
  },
  quoteFrom: {
    fontFamily: Typography.sans,
    fontSize: 11,
    marginTop: 6,
  },
  worksList: {
    gap: Spacing.md,
  },
  workCard: {
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    ...Shadows.soft,
  },
  workTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  typeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  typeBadgeText: {
    fontFamily: Typography.sans,
    fontSize: 10,
    fontWeight: '700',
  },
  workDate: {
    fontFamily: Typography.sans,
    fontSize: 11,
  },
  workTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.base,
    fontWeight: '600',
    marginBottom: 4,
  },
  workSnippet: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.sm,
    lineHeight: 20,
  },
});
