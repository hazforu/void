import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Modal,
  Animated,
  ScrollView,
  Platform
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  Footprints,
  Droplets,
  Sparkles,
  CheckCircle2,
  RotateCcw
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';

interface ThePauseModalProps {
  visible: boolean;
  onClose: () => void;
  onUrgeResisted?: () => void;
  onLogSlip?: () => void;
}

export function ThePauseModal({
  visible,
  onClose,
  onUrgeResisted,
  onLogSlip
}: ThePauseModalProps) {
  const insets = useSafeAreaInsets();
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [selectedTip, setSelectedTip] = useState<string | null>(null);
  const [breathPhase, setBreathPhase] = useState('Inhale slowly');
  const [timerKey, setTimerKey] = useState(0);

  const breathAnim = useRef(new Animated.Value(1)).current;
  const isCompleted = secondsLeft === 0;

  useEffect(() => {
    if (!visible) {
      setSecondsLeft(60);
      setSelectedTip(null);
      setBreathPhase('Inhale slowly');
      return;
    }

    setSecondsLeft(60);
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [visible, timerKey]);

  useEffect(() => {
    if (!visible || isCompleted) return;

    let mounted = true;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const runBreathCycle = () => {
      if (!mounted) return;
      setBreathPhase('Inhale slowly');
      Animated.timing(breathAnim, {
        toValue: 1.18,
        duration: 4000,
        useNativeDriver: Platform.OS !== 'web'
      }).start(() => {
        if (!mounted) return;
        setBreathPhase('Hold gently');
        timeoutId = setTimeout(() => {
          if (!mounted) return;
          setBreathPhase('Exhale slowly');
          Animated.timing(breathAnim, {
            toValue: 0.92,
            duration: 4000,
            useNativeDriver: Platform.OS !== 'web'
          }).start(() => {
            if (!mounted) return;
            setBreathPhase('Rest gently');
            timeoutId = setTimeout(() => {
              if (mounted) runBreathCycle();
            }, 2000);
          });
        }, 2000);
      });
    };

    runBreathCycle();

    return () => {
      mounted = false;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [visible, isCompleted]);

  const minutes = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const resetTimer = () => {
    setSelectedTip(null);
    setBreathPhase('Inhale slowly');
    setTimerKey((k) => k + 1);
  };

  const handleFinishRodeItOut = () => {
    if (onUrgeResisted) onUrgeResisted();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.navBar}>
          <Pressable
            style={styles.backButton}
            onPress={onClose}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityLabel="Close"
          >
            <ChevronLeft size={22} color={Palette.obsidianText} />
          </Pressable>
          <Text style={styles.navTitle}>The Pause</Text>
          <Pressable
            style={styles.resetButton}
            onPress={resetTimer}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityLabel="Restart"
          >
            <RotateCcw size={18} color={Palette.obsidianTextMuted} />
          </Pressable>
        </View>

        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.breathingContainer}>
            <Animated.View
              style={[
                styles.breathingOuterAura,
                { transform: [{ scale: breathAnim }] }
              ]}
            >
              <View style={styles.breathingInnerCircle}>
                <Text style={styles.timerDisplay}>{timeFormatted}</Text>
                <Text style={styles.breathingLabel}>
                  {isCompleted ? 'Complete' : breathPhase}
                </Text>
              </View>
            </Animated.View>

            <Text style={styles.breathingSubtitle}>
              {isCompleted
                ? 'You gave yourself space. The urge passed.'
                : 'Breathe in slowly, then breathe out.'}
            </Text>
          </View>

          <Text style={styles.sectionHeading}>Try something else</Text>
          <View style={styles.alternativesRow}>
            <Pressable
              style={[
                styles.alternativeCard,
                selectedTip === 'walk' && styles.alternativeCardActive
              ]}
              onPress={() => setSelectedTip(selectedTip === 'walk' ? null : 'walk')}
            >
              <Footprints size={20} color={Palette.warmApricot} />
              <Text style={styles.alternativeText}>Take a short walk</Text>
            </Pressable>

            <Pressable
              style={[
                styles.alternativeCard,
                selectedTip === 'water' && styles.alternativeCardActive
              ]}
              onPress={() => setSelectedTip(selectedTip === 'water' ? null : 'water')}
            >
              <Droplets size={20} color={Palette.warmApricot} />
              <Text style={styles.alternativeText}>Drink water</Text>
            </Pressable>

            <Pressable
              style={[
                styles.alternativeCard,
                selectedTip === 'grounding' && styles.alternativeCardActive
              ]}
              onPress={() => setSelectedTip(selectedTip === 'grounding' ? null : 'grounding')}
            >
              <Sparkles size={20} color={Palette.warmApricot} />
              <Text style={styles.alternativeText}>5-4-3-2-1 grounding</Text>
            </Pressable>
          </View>

          {selectedTip === 'walk' && (
            <View style={styles.tipDetailCard}>
              <Text style={styles.tipDetailTitle}>Take a short walk</Text>
              <Text style={styles.tipDetailBody}>
                Step outside or move around the room for two minutes. A shift in physical environment immediately softens sensory triggers.
              </Text>
            </View>
          )}

          {selectedTip === 'water' && (
            <View style={styles.tipDetailCard}>
              <Text style={styles.tipDetailTitle}>Drink a glass of water</Text>
              <Text style={styles.tipDetailBody}>
                Take three slow, mindful sips of cool water. Notice the physical sensation of cool hydration easing bodily tension.
              </Text>
            </View>
          )}

          {selectedTip === 'grounding' && (
            <View style={styles.tipDetailCard}>
              <Text style={styles.tipDetailTitle}>5-4-3-2-1 Grounding</Text>
              <Text style={styles.tipDetailBody}>
                Notice 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 slow breath you can feel.
              </Text>
            </View>
          )}

          {isCompleted && (
            <View style={styles.completionCard}>
              <CheckCircle2 size={22} color={Palette.leafGreen} />
              <View style={styles.completionCardContent}>
                <Text style={styles.completionCardTitle}>You rode it out.</Text>
                <Text style={styles.completionCardSubtitle}>
                  One moment at a time. Urge resisted and logged.
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.footerAction}>
          <Pressable
            style={styles.primaryCtaBtn}
            onPress={handleFinishRodeItOut}
            accessibilityLabel={isCompleted ? 'I rode it out' : 'Finish early'}
          >
            <Text style={styles.primaryCtaBtnText}>
              {isCompleted ? 'I rode it out →' : 'Finish early →'}
            </Text>
          </Pressable>

          {onLogSlip && (
            <Pressable
              style={styles.slipFromPauseLink}
              onPress={() => {
                onClose();
                onLogSlip();
              }}
              accessibilityLabel="Urge still overwhelming? Log a slip"
            >
              <Text style={styles.slipFromPauseText}>
                Urge still overwhelming? Log a slip
              </Text>
            </Pressable>
          )}
        </View>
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
  resetButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-end'
  },
  scrollArea: {
    flex: 1
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 32,
    alignItems: 'center'
  },
  breathingContainer: {
    alignItems: 'center',
    marginVertical: 20
  },
  breathingOuterAura: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: 'rgba(212, 163, 115, 0.4)',
    backgroundColor: 'rgba(212, 163, 115, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Palette.warmApricot,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 20
  },
  breathingInnerCircle: {
    width: 172,
    height: 172,
    borderRadius: 86,
    borderWidth: 1.5,
    borderColor: 'rgba(212, 163, 115, 0.25)',
    backgroundColor: Palette.obsidianSurface,
    justifyContent: 'center',
    alignItems: 'center'
  },
  timerDisplay: {
    ...font('serif', '400'),
    fontSize: 38,
    color: Palette.obsidianText,
    letterSpacing: 1
  },
  breathingLabel: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.obsidianTextMuted,
    marginTop: 4
  },
  breathingSubtitle: {
    ...font('sans', '400'),
    fontSize: 13.5,
    color: Palette.obsidianTextMuted,
    marginTop: 20,
    textAlign: 'center'
  },
  sectionHeading: {
    ...font('sans', '500'),
    fontSize: 13,
    color: Palette.obsidianTextMuted,
    marginTop: 30,
    marginBottom: 14,
    alignSelf: 'flex-start'
  },
  alternativesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 8
  },
  alternativeCard: {
    flex: 1,
    height: 84,
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8
  },
  alternativeCardActive: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.14)'
  },
  alternativeText: {
    ...font('sans', '400'),
    fontSize: 11.5,
    color: Palette.obsidianText,
    textAlign: 'center',
    lineHeight: 14
  },
  tipDetailCard: {
    width: '100%',
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.2)',
    padding: 14,
    marginTop: 14
  },
  tipDetailTitle: {
    ...font('serif', '500'),
    fontSize: 14,
    color: Palette.obsidianText,
    marginBottom: 4
  },
  tipDetailBody: {
    ...font('sans', '400'),
    fontSize: 12.5,
    color: Palette.obsidianTextMuted,
    lineHeight: 18
  },
  completionCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(74, 222, 128, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.2)',
    borderRadius: 14,
    padding: 14,
    marginTop: 20,
    gap: 12
  },
  completionCardContent: {
    flex: 1
  },
  completionCardTitle: {
    ...font('serif', '500'),
    fontSize: 14.5,
    color: Palette.obsidianText
  },
  completionCardSubtitle: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  footerAction: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    backgroundColor: Palette.obsidianBg,
    width: '100%'
  },
  primaryCtaBtn: {
    height: 52,
    borderRadius: 26,
    backgroundColor: Palette.ctaBg,
    justifyContent: 'center',
    alignItems: 'center'
  },
  primaryCtaBtnText: {
    ...font('sans', '600'),
    fontSize: 15,
    color: Palette.ctaText
  },
  slipFromPauseLink: {
    alignSelf: 'center',
    paddingVertical: 12,
    marginTop: 4
  },
  slipFromPauseText: {
    ...font('sans', '400'),
    fontSize: 12.5,
    color: Palette.obsidianTextMuted,
    textDecorationLine: 'underline'
  }
});

