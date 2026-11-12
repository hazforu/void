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
import { ChevronLeft, Sprout } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { SoftHeartSvg } from '@/components/TasksIllustrations';

interface SlipReflectionModalProps {
  visible: boolean;
  cleanStreakDays: number;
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
  onClose,
  onSubmit
}: SlipReflectionModalProps) {
  const insets = useSafeAreaInsets();
  const [selectedTrigger, setSelectedTrigger] = useState('Stress');
  const [reflectionNote, setReflectionNote] = useState('');

  const handleContinue = () => {
    onSubmit(selectedTrigger, reflectionNote);
    setReflectionNote('');
    setSelectedTrigger('Stress');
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
          <Text style={styles.navTitle}>Slip Reflection</Text>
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
            <View style={styles.heartIllustrationWrap}>
              <SoftHeartSvg size={70} />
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

            <View style={styles.reassuranceCard}>
              <View style={styles.reassuranceIconWrap}>
                <Sprout size={22} color={Palette.warmApricot} />
              </View>
              <View style={styles.reassuranceContent}>
                <Text style={styles.reassuranceTitle}>
                  Your {cleanStreakDays} {cleanStreakDays === 1 ? 'day' : 'days'} still happened.
                </Text>
                <Text style={styles.reassuranceSubtitle}>
                  Your progress isn't erased. Start again today.
                </Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.footerAction}>
            <Pressable
              style={styles.primaryCtaBtn}
              onPress={handleContinue}
              accessibilityLabel="Continue"
            >
              <Text style={styles.primaryCtaBtnText}>Continue</Text>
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
    paddingBottom: 32,
    alignItems: 'center'
  },
  heartIllustrationWrap: {
    marginTop: 10,
    marginBottom: 16,
    alignItems: 'center'
  },
  mainHeading: {
    ...font('serif', '400'),
    fontSize: 21,
    color: Palette.obsidianText,
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: 20
  },
  sectionLabel: {
    ...font('sans', '500'),
    fontSize: 13,
    color: Palette.obsidianTextMuted,
    alignSelf: 'flex-start',
    marginBottom: 12
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    width: '100%',
    marginBottom: 20
  },
  chip: {
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 9
  },
  chipActive: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.16)'
  },
  chipText: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.obsidianTextMuted
  },
  chipTextActive: {
    ...font('sans', '500'),
    color: Palette.obsidianText
  },
  multilineInput: {
    ...font('sans', '400'),
    width: '100%',
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    color: Palette.obsidianText,
    minHeight: 85,
    textAlignVertical: 'top',
    marginBottom: 20
  },
  reassuranceCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)',
    borderRadius: 16,
    padding: 16,
    gap: 12
  },
  reassuranceIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(212, 163, 115, 0.12)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  reassuranceContent: {
    flex: 1
  },
  reassuranceTitle: {
    ...font('serif', '500'),
    fontSize: 14.5,
    color: Palette.obsidianText
  },
  reassuranceSubtitle: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianTextMuted,
    marginTop: 2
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

