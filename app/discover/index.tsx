import React, { useState } from 'react';
import { StyleSheet, ScrollView, View, Text, TextInput, Pressable } from 'react-native';
import { 
  Search, 
  ShieldCheck
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

export default function DiscoverScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const [search, setSearch] = useState('');

  const categories = [
    'Mental Health Basics',
    'Understanding Yourself',
    'Human Experiences',
    'Healthy Habits',
    'Supporting Others',
    'Getting Qualified Help',
  ];

  const topics = [
    {
      id: 't1',
      category: 'Understanding Yourself',
      title: 'The Anatomy of Burnout vs Everyday Fatigue',
      summary: 'Why physical rest alone doesn’t cure cognitive burnout, and how sensory overstimulation plays a hidden role.',
      sources: 'World Health Organization (WHO), APA',
      readTime: '4 min read',
    },
    {
      id: 't2',
      category: 'Mental Health Basics',
      title: 'Why Emotions are Signals, Not Commands',
      summary: 'Exploring how noticing emotional waves without immediately judging or reacting can gently ground you.',
      sources: 'Reviewed clinical psychology sources',
      readTime: '3 min read',
    },
    {
      id: 't3',
      category: 'Healthy Habits',
      title: 'Gentle Routines vs Punitive Productivity',
      summary: 'The science behind why shame-based habit tracking triggers resistance and causes relapse in personal goals.',
      sources: 'Behavioral Psychology Journal',
      readTime: '5 min read',
    },
  ];

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.ethosCard, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
        <ShieldCheck size={20} color={Palette.leafGreen} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={[styles.ethosTitle, { color: theme.text }]}>Educational & Verified</Text>
          <Text style={[styles.ethosDesc, { color: theme.textMuted }]}>
            All articles are grounded in clinical literature and authoritative sources. We do not diagnose, score, or replace human medical care.
          </Text>
        </View>
      </View>

      <View style={[styles.searchBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Search size={18} color={theme.textMuted} />
        <TextInput 
          placeholder="Search topics, questions, or themes..."
          placeholderTextColor={theme.textMuted}
          value={search}
          onChangeText={setSearch}
          style={[styles.searchInput, { color: theme.text }]}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
        {categories.map((cat, idx) => (
          <Pressable 
            key={cat} 
            style={[
              styles.catChip, 
              idx === 0 
                ? { backgroundColor: theme.primary, borderColor: theme.primary }
                : { backgroundColor: theme.surface, borderColor: theme.border }
            ]}
          >
            <Text style={[styles.catChipText, { color: idx === 0 ? '#FFFFFF' : theme.text }]}>
              {cat}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Featured Topics (100% Offline)</Text>
      </View>

      <View style={styles.topicsList}>
        {topics.map((topic) => (
          <Pressable 
            key={topic.id}
            style={[styles.topicCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={styles.topicTopRow}>
              <Text style={[styles.topicCategory, { color: Palette.sageGreen }]}>
                {topic.category.toUpperCase()}
              </Text>
              <Text style={[styles.topicReadTime, { color: theme.textMuted }]}>{topic.readTime}</Text>
            </View>

            <Text style={[styles.topicTitle, { color: theme.text }]}>{topic.title}</Text>
            <Text style={[styles.topicSummary, { color: theme.textMuted }]}>
              {topic.summary}
            </Text>

            <View style={[styles.sourceBox, { backgroundColor: theme.surfaceSubtle }]}>
              <Text style={[styles.sourceText, { color: theme.textMuted }]}>
                Sources: {topic.sources}
              </Text>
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
  ethosCard: {
    flexDirection: 'row',
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: Spacing.base,
    alignItems: 'flex-start',
  },
  ethosTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.sm,
    fontWeight: '600',
  },
  ethosDesc: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    lineHeight: 18,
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
  catRow: {
    flexDirection: 'row',
    marginBottom: Spacing.xl,
  },
  catChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
    marginRight: Spacing.sm,
  },
  catChipText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    fontWeight: '600',
  },
  sectionHeader: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.md,
    fontWeight: '600',
  },
  topicsList: {
    gap: Spacing.md,
  },
  topicCard: {
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    ...Shadows.soft,
  },
  topicTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  topicCategory: {
    fontFamily: Typography.sans,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  topicReadTime: {
    fontFamily: Typography.sans,
    fontSize: 11,
  },
  topicTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.base,
    fontWeight: '600',
    marginBottom: 6,
    lineHeight: 22,
  },
  topicSummary: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.sm,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  sourceBox: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  sourceText: {
    fontFamily: Typography.sans,
    fontSize: 10,
    fontStyle: 'italic',
  },
});
