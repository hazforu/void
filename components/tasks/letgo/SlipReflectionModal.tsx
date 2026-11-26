import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView
} from 'react-native';
import { Sprout } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { SoftHeartSvg } from '@/components/TasksIllustrations';
import { PullableBottomSheet } from '@/components/PullableBottomSheet';
import { HEAVY_NOTE } from '@/constants/DiscoverContent';

interface SlipReflectionModalProps {
  visible: boolean;
  cleanStreakDays: number;
  totalCleanDays: number;
  bestStreak: number;
  onClose: () => void;
  onSubmit: (trigger: string, note?: string) => void;
}

const TRIGGERS = [
  'Stress',
  'Boredom',
  'Social Media',
  'Tiredness',
  'Loneliness',
  'Habit',
  'Social situation',
  'Other'
];

export function SlipReflectionModal({
  visible,
  cleanStreakDays,
  totalCleanDays,
  bestStreak,
  onClose,
  onSubmit
}: SlipReflectionModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedTrigger, setSelectedTrigger] = useState<string | null>(null);
  const [reflectionNote, setReflectionNote] = useState('');

  useEffect(() => {
    if (!visible) {
      setStep(1);
      setSelectedTrigger(null);
      setReflectionNote('');
    }
  }, [visible]);

  const canContinue = Boolean(selectedTrigger) || Boolean(reflectionNote.trim());
  const streakCount = cleanStreakDays > 0 ? cleanStreakDays : totalCleanDays;

  const handleSheetClose = () => {
    if (step === 2) {
      onSubmit(selectedTrigger || 'Other', reflectionNote);
    }
    onClose();
  };

  const handleContinueToStep2 = () => {
    if (!canContinue) return;
    setStep(2);
  };

  const handleBackHome = () => {
    onSubmit(selectedTrigger || 'Other', reflectionNote);
    onClose();
  };

  return (
    <PullableBottomSheet
      visible={visible}
      onClose={handleSheetClose}
      avoidKeyboard
    >
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {step === 1 ? (
          <>
            <View style={styles.heartIllustrationWrap}>
              <SoftHeartSvg size={58} />
            </View>

            <Text style={styles.mainHeading}>
              It's okay. Let's understand what happened.
            </Text>

            <Text style={styles.sectionLabel}>What triggered this?</Text>
            <View style={styles.chipsWrap}>
              {TRIGGERS.map((trigger) => {
                const isSelected = selectedTrigger === trigger;
                return (
                  <Pressable
                    key={trigger}
                    style={[styles.chip, isSelected && styles.chipActive]}
                    onPress={() => setSelectedTrigger(trigger)}
                  >
                    <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                      {trigger}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <TextInput
              style={styles.multilineInput}
              placeholder="Add a note (optional)..."
              placeholderTextColor={Palette.obsidianTextSubtle}
              value={reflectionNote}
              onChangeText={setReflectionNote}
              multiline
            />

            <Pressable
              style={[
                styles.primaryCtaBtn,
                !canContinue && styles.primaryCtaBtnDisabled
              ]}
              onPress={handleContinueToStep2}
              disabled={!canContinue}
              accessibilityLabel="Continue"
            >
              <Text style={styles.primaryCtaBtnText}>Continue</Text>
            </Pressable>

            <View style={styles.supportNoteBox}>
              <Text style={styles.supportNoteText}>{HEAVY_NOTE}</Text>
            </View>
          </>
        ) : (
          <>
            <View style={styles.sproutIllustrationWrap}>
              <View style={styles.sproutCircle}>
                <Sprout size={36} color={Palette.warmApricot} />
              </View>
            </View>

            <Text style={styles.step2Title}>
              Your {streakCount} {streakCount === 1 ? 'day' : 'days'} still happened.
            </Text>
            <Text style={styles.step2Sub}>
              Best streak: {bestStreak} {bestStreak === 1 ? 'day' : 'days'}.
            </Text>

            <View style={styles.step2SummaryCard}>
              <Text style={styles.step2FreshText}>Starting fresh today.</Text>
              <Text style={styles.step2TriggerText}>
                Trigger noted: {selectedTrigger || 'Self-reflection'}
              </Text>
              {reflectionNote.trim().length > 0 && (
                <Text style={styles.step2NoteText}>"{reflectionNote.trim()}"</Text>
              )}
            </View>

            <Pressable
              style={styles.primaryCtaBtn}
              onPress={handleBackHome}
              accessibilityLabel="Back home"
            >
              <Text style={styles.primaryCtaBtnText}>Back home</Text>
            </Pressable>
          </>
        )}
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
    paddingTop: 8,
    paddingBottom: 16
  },
  heartIllustrationWrap: {
    alignItems: 'center',
    marginBottom: 12
  },
  mainHeading: {
    ...font('serif', '400'),
    fontSize: 21,
    color: Palette.obsidianText,
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: 16,
    paddingHorizontal: 12
  },
  sectionLabel: {
    ...font('sans', '500'),
    fontSize: 13,
    color: Palette.obsidianTextMuted,
    marginBottom: 10
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)'
  },
  chipActive: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.16)'
  },
  chipText: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.obsidianText
  },
  chipTextActive: {
    ...font('sans', '600'),
    color: Palette.warmApricot
  },
  multilineInput: {
    ...font('sans', '400'),
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: Palette.obsidianText,
    minHeight: 74,
    textAlignVertical: 'top',
    marginBottom: 20
  },
  primaryCtaBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: Palette.ctaBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4
  },
  primaryCtaBtnDisabled: {
    opacity: 0.35
  },
  primaryCtaBtnText: {
    ...font('sans', '600'),
    fontSize: 15,
    color: Palette.ctaText
  },
  sproutIllustrationWrap: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 16
  },
  sproutCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(212, 163, 115, 0.14)',
    borderWidth: 1.5,
    borderColor: 'rgba(212, 163, 115, 0.35)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  step2Title: {
    ...font('serif', '500'),
    fontSize: 22,
    color: Palette.obsidianText,
    textAlign: 'center',
    marginBottom: 6
  },
  step2Sub: {
    ...font('sans', '400'),
    fontSize: 14,
    color: Palette.obsidianTextMuted,
    textAlign: 'center',
    marginBottom: 20
  },
  step2SummaryCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.2)',
    padding: 16,
    marginBottom: 22,
    gap: 6
  },
  step2FreshText: {
    ...font('sans', '600'),
    fontSize: 14.5,
    color: Palette.warmApricot
  },
  step2TriggerText: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.obsidianText
  },
  step2NoteText: {
    ...font('sans', '400'),
    fontSize: 12.5,
    color: Palette.obsidianTextMuted,
    fontStyle: 'italic',
    marginTop: 4
  },
  supportNoteBox: {
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)'
  },
  supportNoteText: {
    ...font('sans', '400'),
    fontSize: 11.5,
    lineHeight: 17,
    color: Palette.obsidianTextMuted
  }
});

