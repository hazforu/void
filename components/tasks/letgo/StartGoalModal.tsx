import { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView
} from 'react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { PullableBottomSheet } from '@/components/PullableBottomSheet';
import { MotivationPhotoField } from './MotivationAnchor';

interface StartGoalModalProps {
  visible: boolean;
  onClose: () => void;
  onStart: (behavior: string, targetDays: number, whyIStarted: string, motivationPhoto?: string) => void;
}

const SUGGESTIONS = [
  'Doomscrolling',
  'Overthinking',
  'Procrastination',
  'Late Night Snacking',
  'Negative Self-Talk',
  'Compulsive Checking'
];

export function StartGoalModal({ visible, onClose, onStart }: StartGoalModalProps) {
  const [behavior, setBehavior] = useState('');
  const [selectedDuration, setSelectedDuration] = useState<number | 'custom'>(30);
  const [customDays, setCustomDays] = useState('60');
  const [whyIStarted, setWhyIStarted] = useState('');
  const [motivationPhoto, setMotivationPhoto] = useState<string | undefined>(undefined);

  const parsedCustomDays = parseInt(customDays, 10);
  const isCustomValid =
    selectedDuration !== 'custom' ||
    (!isNaN(parsedCustomDays) && parsedCustomDays >= 1 && parsedCustomDays <= 365);

  const targetDaysNumber =
    selectedDuration === 'custom'
      ? (isCustomValid ? parsedCustomDays : 0)
      : selectedDuration;

  const canSubmit = behavior.trim().length > 0 && isCustomValid;

  const handleStart = () => {
    if (!canSubmit) return;
    onStart(behavior.trim(), targetDaysNumber, whyIStarted.trim(), motivationPhoto);
    setBehavior('');
    setWhyIStarted('');
    setMotivationPhoto(undefined);
    setSelectedDuration(30);
    setCustomDays('60');
    onClose();
  };

  return (
    <PullableBottomSheet
      visible={visible}
      onClose={onClose}
      avoidKeyboard
    >
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.sheetTitle}>Start a Goal</Text>
        <Text style={styles.mainHeading}>What do you want to let go of?</Text>

        <TextInput
          style={styles.inputBox}
          placeholder="e.g. Doomscrolling, overthinking..."
          placeholderTextColor={Palette.obsidianTextSubtle}
          value={behavior}
          onChangeText={setBehavior}
        />

        <View style={styles.suggestionsWrapper}>
          <View style={styles.suggestionsRow}>
            {SUGGESTIONS.map((item) => {
              const isSelected = behavior === item;
              return (
                <Pressable
                  key={item}
                  style={[
                    styles.suggestionChip,
                    isSelected && styles.suggestionChipActive
                  ]}
                  onPress={() => setBehavior(isSelected ? '' : item)}
                >
                  <Text
                    style={[
                      styles.suggestionChipText,
                      isSelected && styles.suggestionChipTextActive
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Text style={styles.sectionLabel}>How long is your target?</Text>
        <View style={styles.durationPillsRow}>
          {([7, 14, 30] as const).map((days) => {
            const isSelected = selectedDuration === days;
            return (
              <Pressable
                key={days}
                style={[styles.durationPill, isSelected && styles.durationPillActive]}
                onPress={() => setSelectedDuration(days)}
              >
                <Text style={[styles.durationPillNumber, isSelected && styles.durationPillNumberActive]}>
                  {days}
                </Text>
                <Text style={[styles.durationPillUnit, isSelected && styles.durationPillUnitActive]}>
                  days
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            style={[
              styles.durationPill,
              selectedDuration === 'custom' && styles.durationPillActive
            ]}
            onPress={() => setSelectedDuration('custom')}
          >
            <Text
              style={[
                styles.durationPillNumber,
                { fontSize: 13, marginTop: 4 },
                selectedDuration === 'custom' && styles.durationPillNumberActive
              ]}
            >
              Custom
            </Text>
          </Pressable>
        </View>

        {selectedDuration === 'custom' && (
          <View>
            <View style={styles.customDaysWrapper}>
              <Text style={styles.customDaysLabel}>Number of days:</Text>
              <TextInput
                style={styles.customDaysInput}
                keyboardType="numeric"
                value={customDays}
                onChangeText={setCustomDays}
                placeholder="30"
                placeholderTextColor={Palette.obsidianTextSubtle}
              />
            </View>
            {!isCustomValid && (
              <Text style={styles.customDaysError}>
                Please enter a number between 1 and 365 days.
              </Text>
            )}
          </View>
        )}

        <Text style={styles.sectionLabel}>Why are you doing this?</Text>
        <TextInput
          style={styles.multilineInput}
          placeholder="Your reason..."
          placeholderTextColor={Palette.obsidianTextSubtle}
          value={whyIStarted}
          onChangeText={setWhyIStarted}
          multiline
        />

        <MotivationPhotoField
          photo={motivationPhoto}
          onChange={setMotivationPhoto}
        />

        <Pressable
          style={[
            styles.primaryCtaBtn,
            !canSubmit && styles.primaryCtaBtnDisabled
          ]}
          onPress={handleStart}
          disabled={!canSubmit}
          accessibilityLabel="Start Goal"
        >
          <Text style={styles.primaryCtaBtnText}>Start Goal →</Text>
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
    paddingTop: 4,
    paddingBottom: 16
  },
  sheetTitle: {
    ...font('serif', '500'),
    fontSize: 16,
    color: Palette.obsidianTextMuted,
    marginBottom: 12
  },
  mainHeading: {
    ...font('serif', '500'),
    fontSize: 22,
    color: Palette.obsidianText,
    lineHeight: 29,
    marginBottom: 14
  },
  inputBox: {
    ...font('sans', '400'),
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: Palette.obsidianText,
    marginBottom: 10
  },
  suggestionsWrapper: {
    marginBottom: 6
  },
  suggestionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 2
  },
  suggestionChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)'
  },
  suggestionChipActive: {
    backgroundColor: 'rgba(212, 163, 115, 0.16)',
    borderColor: Palette.warmApricot
  },
  suggestionChipText: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianTextMuted
  },
  suggestionChipTextActive: {
    ...font('sans', '600'),
    color: Palette.warmApricot
  },
  sectionLabel: {
    ...font('sans', '500'),
    fontSize: 13,
    color: Palette.obsidianTextMuted,
    marginTop: 18,
    marginBottom: 10
  },
  durationPillsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10
  },
  durationPill: {
    flex: 1,
    height: 58,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 4
  },
  durationPillActive: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.16)'
  },
  durationPillNumber: {
    ...font('serif', '600'),
    fontSize: 16,
    color: Palette.obsidianText
  },
  durationPillNumberActive: {
    color: Palette.warmApricot
  },
  durationPillUnit: {
    ...font('sans', '400'),
    fontSize: 11,
    color: Palette.obsidianTextSubtle
  },
  durationPillUnitActive: {
    color: Palette.warmApricot
  },
  customDaysWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 14,
    paddingVertical: 8
  },
  customDaysLabel: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.obsidianTextMuted,
    marginRight: 10
  },
  customDaysInput: {
    ...font('sans', '600'),
    fontSize: 15,
    color: Palette.obsidianText,
    minWidth: 60
  },
  customDaysError: {
    ...font('sans', '400'),
    fontSize: 12,
    color: '#E06D53',
    marginTop: 6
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
    minHeight: 80,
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
  }
});

