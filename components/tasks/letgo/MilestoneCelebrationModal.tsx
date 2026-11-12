import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Modal
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { MilestoneCelebrationSvg } from './LetGoIllustrations';

interface MilestoneCelebrationModalProps {
  visible: boolean;
  days: number;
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
  onClose
}: MilestoneCelebrationModalProps) {
  const insets = useSafeAreaInsets();
  const message = MILESTONE_MESSAGES[days] || 'A little more peace, one day at a time.';

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.navBar}>
          <View style={styles.navPlaceholder} />
          <Pressable
            style={styles.closeButton}
            onPress={onClose}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityLabel="Close"
          >
            <X size={20} color={Palette.obsidianTextMuted} />
          </Pressable>
        </View>

        <View style={styles.content}>
          <View style={styles.illustrationWrap}>
            <MilestoneCelebrationSvg width={260} height={190} />
          </View>

          <Text style={styles.milestoneLabel}>Milestone Reached!</Text>
          <Text style={styles.daysTitle}>{days} Days</Text>
          <Text style={styles.subtext}>You're doing so well!</Text>

          <View style={styles.quoteCard}>
            <Text style={styles.quoteText}>"{message}"</Text>
          </View>
        </View>

        <View style={styles.footerAction}>
          <Pressable
            style={styles.primaryCtaBtn}
            onPress={onClose}
            accessibilityLabel="Continue"
          >
            <Text style={styles.primaryCtaBtnText}>Continue</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.obsidianBg,
    justifyContent: 'space-between'
  },
  navBar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20
  },
  navPlaceholder: {
    width: 40
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.obsidianSurface,
    justifyContent: 'center',
    alignItems: 'center'
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28
  },
  illustrationWrap: {
    marginBottom: 20,
    alignItems: 'center'
  },
  milestoneLabel: {
    ...font('serif', '500'),
    fontSize: 16,
    color: Palette.warmApricot,
    letterSpacing: 0.5,
    marginBottom: 6
  },
  daysTitle: {
    ...font('serif', '600'),
    fontSize: 42,
    color: Palette.obsidianText,
    marginBottom: 6
  },
  subtext: {
    ...font('sans', '400'),
    fontSize: 15,
    color: Palette.obsidianText,
    marginBottom: 28
  },
  quoteCard: {
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)',
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center'
  },
  quoteText: {
    ...font('serif', '400'),
    fontSize: 14,
    color: Palette.obsidianText,
    textAlign: 'center',
    lineHeight: 22
  },
  footerAction: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    backgroundColor: Palette.obsidianBg
  },
  primaryCtaBtn: {
    height: 52,
    borderRadius: 26,
    backgroundColor: Palette.obsidianText,
    justifyContent: 'center',
    alignItems: 'center'
  },
  primaryCtaBtnText: {
    ...font('sans', '600'),
    fontSize: 15,
    color: Palette.obsidianBg
  }
});

