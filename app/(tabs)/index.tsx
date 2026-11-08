import React from 'react';
import { 
  StyleSheet, 
  ScrollView, 
  View, 
  Text, 
  Pressable 
} from 'react-native';
import { useRouter } from 'expo-router';
import { 
  Feather, 
  Sparkles, 
  BookOpen, 
  CheckCircle2, 
  Sprout, 
  Heart, 
  ArrowRight,
  Sun
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerSection}>
        <Text style={[styles.dateText, { color: theme.textMuted }]}>
          {currentDate.toUpperCase()}
        </Text>
        <Text style={[styles.titleText, { color: theme.text }]}>
          A little space to grow.
        </Text>
        <Text style={[styles.subtitleText, { color: theme.textMuted }]}>
          Your thoughts, your plans, and everything in between.
        </Text>
      </View>

      <View style={[styles.calmBanner, { backgroundColor: theme.accentSubtle, borderColor: theme.border }]}>
        <Sun size={20} color={Palette.sageGreen} style={{ marginTop: 2 }} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.calmQuote, { color: theme.text }]}>
            "Rest is part of the journey too. You can begin again at your own pace."
          </Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>Quick Capture</Text>
      <View style={styles.quickGrid}>
        <Pressable 
          style={[styles.quickCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          onPress={() => router.push('/notes/thought-dump' as any)}
        >
          <View style={[styles.quickIconWrapper, { backgroundColor: Palette.dustyRoseLight }]}>
            <Sparkles size={20} color={Palette.dustyRose} />
          </View>
          <Text style={[styles.quickCardTitle, { color: theme.text }]}>Thought Dump</Text>
          <Text style={[styles.quickCardDesc, { color: theme.textMuted }]}>Empty your mind freely</Text>
        </Pressable>

        <Pressable 
          style={[styles.quickCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          onPress={() => router.push('/journal' as any)}
        >
          <View style={[styles.quickIconWrapper, { backgroundColor: Palette.sageGreenLight }]}>
            <BookOpen size={20} color={Palette.sageGreen} />
          </View>
          <Text style={[styles.quickCardTitle, { color: theme.text }]}>Daily Journal</Text>
          <Text style={[styles.quickCardDesc, { color: theme.textMuted }]}>Reflect on today</Text>
        </Pressable>

        <Pressable 
          style={[styles.quickCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          onPress={() => router.push('/tasks' as any)}
        >
          <View style={[styles.quickIconWrapper, { backgroundColor: Palette.softCream }]}>
            <CheckCircle2 size={20} color={Palette.deepPlum} />
          </View>
          <Text style={[styles.quickCardTitle, { color: theme.text }]}>Add Task</Text>
          <Text style={[styles.quickCardDesc, { color: theme.textMuted }]}>Gentle to-do</Text>
        </Pressable>

        <Pressable 
          style={[styles.quickCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          onPress={() => router.push('/notes' as any)}
        >
          <View style={[styles.quickIconWrapper, { backgroundColor: '#F0EAF8' }]}>
            <Feather size={20} color="#7C5295" />
          </View>
          <Text style={[styles.quickCardTitle, { color: theme.text }]}>Quick Note</Text>
          <Text style={[styles.quickCardDesc, { color: theme.textMuted }]}>Ideas & snippets</Text>
        </Pressable>
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Bloom Garden</Text>
        <Pressable onPress={() => router.push('/garden' as any)} style={styles.seeAllRow}>
          <Text style={[styles.seeAllText, { color: theme.primary }]}>Visit</Text>
          <ArrowRight size={14} color={theme.primary} />
        </Pressable>
      </View>

      <Pressable 
        style={[styles.gardenCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
        onPress={() => router.push('/garden' as any)}
      >
        <View style={styles.gardenCardHeader}>
          <View style={styles.gardenBadge}>
            <Sprout size={16} color={Palette.leafGreen} />
            <Text style={styles.gardenBadgeText}>Morning Garden</Text>
          </View>
          <Text style={[styles.gardenStageText, { color: theme.textMuted }]}>Sprout Stage</Text>
        </View>

        <View style={[styles.gardenVisual, { backgroundColor: colorScheme === 'dark' ? '#222920' : '#F2F7F0' }]}>
          <View style={styles.sproutCenter}>
            <Sprout size={48} color={Palette.leafGreen} />
            <Text style={[styles.gardenMessage, { color: theme.text }]}>
              Your garden is resting peacefully.
            </Text>
            <Text style={[styles.gardenSubmessage, { color: theme.textMuted }]}>
              Flowers never wither here. Every gentle step counts.
            </Text>
          </View>
        </View>
      </Pressable>

      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Today's Focus</Text>
        <Pressable onPress={() => router.push('/tasks' as any)} style={styles.seeAllRow}>
          <Text style={[styles.seeAllText, { color: theme.primary }]}>View all</Text>
          <ArrowRight size={14} color={theme.primary} />
        </Pressable>
      </View>

      <View style={[styles.cardContainer, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Pressable 
          style={styles.taskItem}
          onPress={() => router.push('/tasks' as any)}
        >
          <View style={[styles.taskCheckbox, { borderColor: theme.border }]} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.taskTitle, { color: theme.text }]}>Take 5 minutes for "The Pause"</Text>
            <Text style={[styles.taskSubtext, { color: theme.textMuted }]}>Habit reflection • No pressure</Text>
          </View>
        </Pressable>
        <View style={[styles.divider, { backgroundColor: theme.borderSubtle }]} />
        <Pressable 
          style={styles.taskItem}
          onPress={() => router.push('/tasks' as any)}
        >
          <View style={[styles.taskCheckbox, { borderColor: theme.border }]} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.taskTitle, { color: theme.text }]}>Evening walk or calm breathing</Text>
            <Text style={[styles.taskSubtext, { color: theme.textMuted }]}>Personal wellbeing</Text>
          </View>
        </Pressable>
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Mood Reflection</Text>
      </View>
      <View style={[styles.moodCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.moodHeader}>
          <Heart size={20} color={Palette.dustyRose} />
          <Text style={[styles.moodQuestion, { color: theme.text }]}>
            How is your heart feeling right now?
          </Text>
        </View>
        <Text style={[styles.moodDisclaimer, { color: theme.textMuted }]}>
          Private and non-judgmental. Not connected to garden scores.
        </Text>
        <View style={styles.moodOptionsRow}>
          {['Peaceful', 'Grateful', 'Gentle', 'Tired', 'Heavy', 'Unsure'].map((mood) => (
            <Pressable 
              key={mood}
              style={[styles.moodChip, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}
              onPress={() => router.push('/grow' as any)}
            >
              <Text style={[styles.moodChipText, { color: theme.text }]}>{mood}</Text>
            </Pressable>
          ))}
        </View>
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
  headerSection: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  dateText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    letterSpacing: 1.5,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  titleText: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.xxl,
    fontWeight: '700',
    lineHeight: 38,
  },
  subtitleText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.sm,
    marginTop: Spacing.xs,
  },
  calmBanner: {
    flexDirection: 'row',
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    marginBottom: Spacing.xl,
    alignItems: 'flex-start',
  },
  calmQuote: {
    fontFamily: Typography.serif,
    fontStyle: 'italic',
    fontSize: Typography.size.sm,
    lineHeight: 20,
  },
  sectionTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.md,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  seeAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeAllText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    fontWeight: '600',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.md,
  },
  quickCard: {
    width: '48%',
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    ...Shadows.soft,
  },
  quickIconWrapper: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  quickCardTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.base,
    fontWeight: '600',
  },
  quickCardDesc: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    marginTop: 2,
  },
  gardenCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    ...Shadows.soft,
  },
  gardenCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
  },
  gardenBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  gardenBadgeText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    fontWeight: '600',
    color: Palette.leafGreen,
  },
  gardenStageText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
  },
  gardenVisual: {
    padding: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sproutCenter: {
    alignItems: 'center',
  },
  gardenMessage: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.base,
    fontWeight: '600',
    marginTop: Spacing.sm,
  },
  gardenSubmessage: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    marginTop: 4,
    textAlign: 'center',
  },
  cardContainer: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    ...Shadows.soft,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  taskCheckbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
  },
  taskTitle: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.sm,
    fontWeight: '500',
  },
  taskSubtext: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.xs,
  },
  moodCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.base,
    ...Shadows.soft,
  },
  moodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  moodQuestion: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.base,
    fontWeight: '600',
  },
  moodDisclaimer: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    marginTop: 4,
    marginBottom: Spacing.md,
  },
  moodOptionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  moodChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  moodChipText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
  },
});
