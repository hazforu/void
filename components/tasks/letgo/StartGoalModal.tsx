import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';

interface StartGoalModalProps {
  visible: boolean;
  onClose: () => void;
  onStart: (behavior: string, targetDays: number, whyIStarted: string) => void;
}

export function StartGoalModal({ visible, onClose, onStart }: StartGoalModalProps) {
  const insets = useSafeAreaInsets();
  const [behavior, setBehavior] = useState('');
  const [selectedDuration, setSelectedDuration] = useState<number | 'custom'>(30);
  const [customDays, setCustomDays] = useState('60');
  const [whyIStarted, setWhyIStarted] = useState('');

  const targetDaysNumber =
    selectedDuration === 'custom'
      ? Math.max(1, parseInt(customDays, 10) || 30)
      : selectedDuration;

  const handleStart = () => {
    if (!behavior.trim()) return;
    onStart(behavior.trim(), targetDaysNumber, whyIStarted.trim());
    setBehavior('');
    setWhyIStarted('');
    setSelectedDuration(30);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.navBar}>
          <Pressable
            style={styles.backButton}
            onPress={onClose}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityLabel="Back"
          >
            <ChevronLeft size={22} color={Palette.obsidianText} />
          </Pressable>
          <Text style={styles.navTitle}>Start a Goal</Text>
          <View style={styles.navPlaceholder} />
        </View>

        <KeyboardAvoidingView
          style={styles.keyboardContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.mainHeading}>What do you want to let go of?</Text>

            <TextInput
              style={styles.inputBox}
              placeholder="e.g. Doomscrolling, overthinking..."
              placeholderTextColor={Palette.obsidianTextSubtle}
              value={behavior}
              onChangeText={setBehavior}
              autoFocus
            />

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
          </ScrollView>

          <View style={styles.footerAction}>
            <Pressable
              style={[
                styles.primaryCtaBtn,
                !behavior.trim() && styles.primaryCtaBtnDisabled
              ]}
              onPress={handleStart}
              disabled={!behavior.trim()}
              accessibilityLabel="Start Goal"
            >
              <Text style={styles.primaryCtaBtnText}>Start Goal →</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.obsidianBg
  },
  navBar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start'
  },
  navTitle: {
    ...font('serif', '500'),
    fontSize: 16,
    color: Palette.obsidianText
  },
  navPlaceholder: {
    width: 40
  },
  keyboardContainer: {
    flex: 1
  },
  scrollArea: {
    flex: 1
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32
  },
  mainHeading: {
    ...font('serif', '500'),
    fontSize: 25,
    color: Palette.obsidianText,
    lineHeight: 33,
    marginBottom: 20
  },
  inputBox: {
    ...font('sans', '400'),
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: Palette.obsidianText,
    marginBottom: 10
  },
  sectionLabel: {
    ...font('sans', '500'),
    fontSize: 13,
    color: Palette.obsidianTextMuted,
    marginTop: 24,
    marginBottom: 12
  },
  durationPillsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10
  },
  durationPill: {
    flex: 1,
    height: 64,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 6
  },
  durationPillActive: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.16)'
  },
  durationPillNumber: {
    ...font('serif', '600'),
    fontSize: 17,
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
    marginTop: 14,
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
  multilineInput: {
    ...font('sans', '400'),
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    color: Palette.obsidianText,
    minHeight: 110,
    textAlignVertical: 'top'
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
  primaryCtaBtnDisabled: {
    opacity: 0.4
  },
  primaryCtaBtnText: {
    ...font('sans', '600'),
    fontSize: 15,
    color: Palette.obsidianBg
  }
});

