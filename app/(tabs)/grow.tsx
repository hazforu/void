import React, { useState } from 'react';
import { 
  StyleSheet, 
  ScrollView, 
  View, 
  Text, 
  Pressable 
} from 'react-native';
import { useRouter } from 'expo-router';
import { 
  Sprout, 
  ArrowRight, 
  Award, 
  Coffee,
  Check
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

export default function GrowScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const [showPauseCard, setShowPauseCard] = useState(false);

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.gardenHubCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.gardenHubHeader}>
          <View style={styles.gardenIconBox}>
            <Sprout size={24} color={Palette.leafGreen} />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.gardenHubTitle, { color: theme.text }]}>Bloom Garden</Text>
            <Text style={[styles.gardenHubSubtitle, { color: theme.textMuted }]}>
              Level 1 • Sprout Stage • Morning Atmosphere
            </Text>
          </View>
        </View>

        <Text style={[styles.gardenPhilosophy, { color: theme.textMuted }]}>
          A living reflection of small daily moments. Flowers never wither here, even if you step away.
        </Text>

        <Pressable 
          style={[styles.visitGardenButton, { backgroundColor: theme.primary }]}
          onPress={() => router.push('/garden' as any)}
        >
          <Text style={styles.visitGardenButtonText}>Open Garden Simulator</Text>
          <ArrowRight size={16} color="#FFFFFF" />
        </Pressable>
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Habit Reset</Text>
        <Text style={[styles.sectionSub, { color: theme.textMuted }]}>Gentle & non-punitive</Text>
      </View>

      <View style={[styles.pauseCard, { backgroundColor: theme.accentSubtle, borderColor: theme.border }]}>
        <View style={styles.pauseHeader}>
          <Coffee size={20} color={Palette.sageGreen} />
          <Text style={[styles.pauseTitle, { color: theme.text }]}>The Pause</Text>
        </View>
        <Text style={[styles.pauseDesc, { color: theme.textMuted }]}>
          Noticing an urge, tension, or automatic routine? Take 60 seconds to reflect with zero judgment.
        </Text>

        {showPauseCard ? (
          <View style={styles.pauseQuestionsBox}>
            <Text style={[styles.pauseQuestionItem, { color: theme.text }]}>
              1. What am I feeling in my body right now?
            </Text>
            <Text style={[styles.pauseQuestionItem, { color: theme.text }]}>
              2. What was happening right before this urge?
            </Text>
            <Text style={[styles.pauseQuestionItem, { color: theme.text }]}>
              3. What might I truly need at this moment?
            </Text>
            <Text style={[styles.pauseQuestionItem, { color: theme.text }]}>
              4. What gentle alternative could I choose for just 5 minutes?
            </Text>

            <Pressable 
              style={[styles.closePauseButton, { backgroundColor: theme.surface, borderColor: theme.border }]}
              onPress={() => setShowPauseCard(false)}
            >
              <Check size={16} color={Palette.sageGreen} />
              <Text style={[styles.closePauseButtonText, { color: theme.text }]}>I took a moment to breathe</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable 
            style={[styles.startPauseButton, { backgroundColor: theme.surface, borderColor: theme.border }]}
            onPress={() => setShowPauseCard(true)}
          >
            <Text style={[styles.startPauseButtonText, { color: theme.text }]}>Begin "The Pause"</Text>
          </Pressable>
        )}
      </View>

      <View style={[styles.habitsCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.habitItem}>
          <View style={[styles.habitDirectionBadge, { backgroundColor: Palette.dustyRoseLight }]}>
            <Text style={styles.habitDirectionText}>Reduce</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={[styles.habitName, { color: theme.text }]}>Late night screen scrolling</Text>
            <Text style={[styles.habitReason, { color: theme.textMuted }]}>Reason: to sleep peacefully</Text>
          </View>
          <Pressable style={[styles.checkInButton, { borderColor: theme.border }]}>
            <Text style={[styles.checkInButtonText, { color: theme.primary }]}>Check-in</Text>
          </Pressable>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.borderSubtle }]} />

        <View style={styles.habitItem}>
          <View style={[styles.habitDirectionBadge, { backgroundColor: Palette.sageGreenLight }]}>
            <Text style={[styles.habitDirectionText, { color: Palette.leafGreen }]}>Build</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={[styles.habitName, { color: theme.text }]}>Morning glass of water & sunlight</Text>
            <Text style={[styles.habitReason, { color: theme.textMuted }]}>Reason: gentle start to the day</Text>
          </View>
          <Pressable style={[styles.checkInButton, { borderColor: theme.border }]}>
            <Text style={[styles.checkInButtonText, { color: theme.primary }]}>Check-in</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Milestones & Memories</Text>
      </View>
      <View style={[styles.milestoneCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.milestoneIcon}>
          <Award size={20} color={Palette.sunGold} />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.milestoneTitle, { color: theme.text }]}>First Step into the Void</Text>
          <Text style={[styles.milestoneDesc, { color: theme.textMuted }]}>
            Created your private space to reflect, write, and grow at your own pace.
          </Text>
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
  gardenHubCard: {
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: Spacing.lg,
    ...Shadows.soft,
  },
  gardenHubHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gardenIconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Palette.sageGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gardenHubTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.md,
    fontWeight: '700',
  },
  gardenHubSubtitle: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    marginTop: 2,
  },
  gardenPhilosophy: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    lineHeight: 18,
    marginVertical: Spacing.md,
  },
  visitGardenButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
  },
  visitGardenButtonText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: Spacing.base,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.md,
    fontWeight: '600',
  },
  sectionSub: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
  },
  pauseCard: {
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  pauseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pauseTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.base,
    fontWeight: '600',
  },
  pauseDesc: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    lineHeight: 18,
    marginTop: 4,
    marginBottom: Spacing.sm,
  },
  startPauseButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  startPauseButtonText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    fontWeight: '600',
  },
  pauseQuestionsBox: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    gap: Spacing.sm,
  },
  pauseQuestionItem: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.sm,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  closePauseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    marginTop: Spacing.sm,
  },
  closePauseButtonText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    fontWeight: '600',
  },
  habitsCard: {
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: Spacing.lg,
    ...Shadows.soft,
  },
  habitItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  habitDirectionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  habitDirectionText: {
    fontFamily: Typography.sans,
    fontSize: 10,
    fontWeight: '700',
    color: Palette.dustyRose,
  },
  habitName: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.sm,
    fontWeight: '600',
  },
  habitReason: {
    fontFamily: Typography.sans,
    fontSize: 11,
    marginTop: 2,
  },
  checkInButton: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  checkInButtonText: {
    fontFamily: Typography.sans,
    fontSize: 11,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: Spacing.md,
  },
  milestoneCard: {
    flexDirection: 'row',
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    ...Shadows.soft,
  },
  milestoneIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF9E6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.sm,
    fontWeight: '600',
  },
  milestoneDesc: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    lineHeight: 18,
    marginTop: 2,
  },
});
