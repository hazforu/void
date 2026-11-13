import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ScrollView
} from 'react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { MilestoneCelebrationSvg } from './LetGoIllustrations';
import { PullableBottomSheet } from '@/components/PullableBottomSheet';

interface MilestoneCelebrationModalProps {
  visible: boolean;
  days: number;
  isEarned?: boolean;
  daysLeft?: number;
  onClose: () => void;
}

const MILESTONE_MESSAGES: Record<number, string> = {
  3: 'Every journey begins with a single step.',
  7: 'A little more peace, one day at a time.',
  14: 'Quiet strength grows deeper each day.',
  30: 'A whole month of choosing peace and clarity.'
};

export function MilestoneCelebrationModal({
  visible,
  days,
  isEarned = true,
  daysLeft,
  onClose
}: MilestoneCelebrationModalProps) {
  const isLocked = !isEarned;
  const label = isLocked ? 'Upcoming Milestone' : 'Milestone Reached!';
  const sub = isLocked
    ? `${daysLeft ?? days} more ${(daysLeft ?? days) === 1 ? 'day' : 'days'} to unlock.`
    : "You're doing so well!";
  const quote = isLocked
    ? `Reach a streak of ${days} days to earn this sprout and release a golden firefly into your jar.`
    : (MILESTONE_MESSAGES[days] || 'A little more peace, one day at a time.');
  const buttonLabel = isLocked ? 'Keep Going →' : 'Continue';

  return (
    <PullableBottomSheet
      visible={visible}
      onClose={onClose}
    >
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.illustrationWrap}>
          <MilestoneCelebrationSvg width={220} height={160} />
        </View>

        <Text style={styles.milestoneLabel}>{label}</Text>
        <Text style={styles.daysTitle}>{days} Days</Text>
        <Text style={styles.subtext}>{sub}</Text>

        <View style={styles.quoteCard}>
          <Text style={styles.quoteText}>"{quote}"</Text>
        </View>

        <Pressable
          style={styles.primaryCtaBtn}
          onPress={onClose}
          accessibilityLabel={buttonLabel}
        >
          <Text style={styles.primaryCtaBtnText}>{buttonLabel}</Text>
        </Pressable>
      </ScrollView>
    </PullableBottomSheet>
  );
}

const styles = StyleSheet.create({
  scrollArea: {
    flexGrow: 0,
    flexShrink: 1
  },
  scrollContent: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 16
  },
  illustrationWrap: {
    marginBottom: 16,
    alignItems: 'center'
  },
  milestoneLabel: {
    ...font('serif', '500'),
    fontSize: 15,
    color: Palette.warmApricot,
    letterSpacing: 0.5,
    marginBottom: 4
  },
  daysTitle: {
    ...font('serif', '600'),
    fontSize: 38,
    color: Palette.obsidianText,
    marginBottom: 6
  },
  subtext: {
    ...font('sans', '400'),
    fontSize: 14,
    color: Palette.obsidianTextMuted,
    marginBottom: 20
  },
  quoteCard: {
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.22)',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
    marginBottom: 20
  },
  quoteText: {
    ...font('serif', '400'),
    fontSize: 13.5,
    color: Palette.obsidianText,
    textAlign: 'center',
    lineHeight: 20
  },
  primaryCtaBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: Palette.ctaBg,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%'
  },
  primaryCtaBtnText: {
    ...font('sans', '600'),
    fontSize: 15,
    color: Palette.ctaText
  }
});

