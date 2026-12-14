import { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { ChevronRight, Lock } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font, Radius, Spacing } from '@/constants/Theme';
import { MAX_APP_WIDTH } from '@/constants/Responsive';
import { getSettings, updateSettings, useSettings } from '@/constants/SettingsStore';
import { authenticate, getLockAvailability, LockAvailability } from '@/services/security/biometrics';
import { useAppLock } from '@/components/security/AppLockProvider';
import { trackOnboarding } from '@/services/analytics/analytics';
import { GrowSlide, HowSlide, PrivacySlide, WelcomeSlide, WhySlide } from './OnboardingSlides';

const STEP_COUNT = 5;
const LAST = STEP_COUNT - 1;

let tourOpen = false;
const tourListeners = new Set<() => void>();
const emitTour = () => tourListeners.forEach((fn) => fn());

export function openOnboardingTour() {
  tourOpen = true;
  emitTour();
}

function closeTour() {
  tourOpen = false;
  emitTour();
}

function useTourOpen() {
  const [open, setOpen] = useState(tourOpen);
  useEffect(() => {
    const fn = () => setOpen(tourOpen);
    tourListeners.add(fn);
    return () => {
      tourListeners.delete(fn);
    };
  }, []);
  return open;
}

function tick() {
  if (Platform.OS === 'web') return;
  Haptics.selectionAsync().catch(() => {});
}

function Backdrop() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id="obTop" cx="50%" cy="0%" rx="75%" ry="48%" fx="50%" fy="0%">
            <Stop offset="0%" stopColor="#D4A373" stopOpacity={0.17} />
            <Stop offset="55%" stopColor="#D4A373" stopOpacity={0.04} />
            <Stop offset="100%" stopColor="#D4A373" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="obBottom" cx="50%" cy="100%" rx="70%" ry="30%" fx="50%" fy="100%">
            <Stop offset="0%" stopColor="#8FA287" stopOpacity={0.07} />
            <Stop offset="100%" stopColor="#8FA287" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={100} height={100} fill="url(#obTop)" />
        <Rect x={0} y={0} width={100} height={100} fill="url(#obBottom)" />
      </Svg>
    </View>
  );
}

function Dots({ step }: { step: number }) {
  const anims = useRef(Array.from({ length: STEP_COUNT }, (_, i) => new Animated.Value(i === step ? 1 : 0))).current;
  useEffect(() => {
    const reduced = getSettings().reducedMotion;
    anims.forEach((v, i) => {
      Animated.timing(v, {
        toValue: i === step ? 1 : 0,
        duration: reduced ? 0 : 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    });
  }, [step]);

  return (
    <View style={styles.dotsRow} accessibilityLabel={`Step ${step + 1} of ${STEP_COUNT}`}>
      {anims.map((v, i) => {
        const width = v.interpolate({ inputRange: [0, 1], outputRange: [6, 20] });
        const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [0.24, 1] });
        return <Animated.View key={i} style={[styles.dot, { width, opacity }]} />;
      })}
    </View>
  );
}

export function OnboardingModal() {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const { hasCompletedOnboarding, appLockEnabled } = useSettings();
  const { isLocked } = useAppLock();
  const tour = useTourOpen();
  const [step, setStep] = useState(0);
  const [lockAvailability, setLockAvailability] = useState<LockAvailability>('unsupported');
  const [busy, setBusy] = useState(false);
  const [lockNote, setLockNote] = useState<string | null>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const visible = (!hasCompletedOnboarding || tour) && !isLocked;

  useEffect(() => {
    if (!visible) return;
    setStep(0);
    if (!tour) {
      trackOnboarding(0, 'viewed');
    }
    setLockNote(null);
    if (Platform.OS !== 'web') {
      getLockAvailability().then(setLockAvailability).catch(() => setLockAvailability('unsupported'));
    }
  }, [visible, tour]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [step]);

  if (!visible) {
    return null;
  }

  const go = (next: number) => {
    const clamped = Math.max(0, Math.min(LAST, next));
    if (clamped === step) return;
    tick();
    if (!tour) {
      trackOnboarding(clamped, 'viewed');
    }
    setStep(clamped);
  };

  const complete = (enableLock: boolean, how: 'completed' | 'skipped' = 'completed') => {
    if (tour) {
      if (enableLock) {
        updateSettings({ appLockEnabled: true });
      }
      closeTour();
      return;
    }
    trackOnboarding(step, how);
    updateSettings({
      appLockEnabled: enableLock,
      hasCompletedOnboarding: true,
    });
  };

  const handleEnableLock = async () => {
    if (busy) return;
    setBusy(true);
    setLockNote(null);
    try {
      const res = await authenticate('Confirm to enable app lock for VOID');
      if (res.ok) {
        complete(true);
      } else if (res.reason === 'lockout') {
        setLockNote('Too many attempts. Wait a moment or continue without lock.');
      } else {
        setLockNote('Not enabled. You can turn on App Lock anytime in Settings.');
      }
    } finally {
      setBusy(false);
    }
  };

  const lockAvailable = lockAvailability === 'available';
  const lockAlreadyOn = tour && appLockEnabled;

  const handleSlideTap = (e: GestureResponderEvent) => {
    const containerW = Math.min(windowWidth - Spacing.xl * 2, MAX_APP_WIDTH);
    const containerLeft = (windowWidth - containerW) / 2;
    const tapX = e.nativeEvent.pageX - containerLeft;
    if (tapX < containerW * 0.28) {
      if (step > 0) go(step - 1);
      return;
    }
    if (step < LAST) go(step + 1);
  };

  return (
    <Modal
      visible
      animationType="fade"
      transparent={false}
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={() => {
        if (step > 0) go(step - 1);
        else if (tour) closeTour();
      }}
    >
      <StatusBar style="light" />
      <View
        style={[
          styles.root,
          {
            paddingTop: Math.max(insets.top, 16) + 8,
            paddingBottom: Math.max(insets.bottom, 22) + 12,
          },
        ]}
      >
        <Backdrop />

        <View style={styles.container}>
          <View style={styles.topRow}>
            {step < LAST && (
              <Pressable
                onPress={() => complete(false, 'skipped')}
                hitSlop={12}
                accessibilityLabel={tour ? 'Close tour' : 'Skip onboarding'}
              >
                <Text style={styles.skipText}>{tour ? 'Close' : 'Skip'}</Text>
              </Pressable>
            )}
          </View>

          <ScrollView
            ref={scrollRef}
            key={step}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            <Pressable style={styles.tapBody} onPress={handleSlideTap}>
              {step === 0 && <WelcomeSlide />}
              {step === 1 && <WhySlide />}
              {step === 2 && <HowSlide />}
              {step === 3 && <GrowSlide />}
              {step === 4 && <PrivacySlide lockAvailable={lockAvailable} note={lockNote} />}
            </Pressable>
          </ScrollView>

          <View style={styles.footer}>
            <Dots step={step} />
            {step < LAST ? null : lockAvailable && !lockAlreadyOn ? (
              <View style={styles.ctaStack}>
                <Pressable
                  style={({ pressed }) => [styles.primaryBtn, (busy || pressed) && styles.pressed]}
                  onPress={handleEnableLock}
                  disabled={busy}
                  accessibilityRole="button"
                >
                  <Lock size={16} color={Palette.ctaText} />
                  <Text style={styles.primaryBtnText}>Enable App Lock</Text>
                  <View style={styles.btnIconBalance} />
                </Pressable>
                <Pressable style={styles.secondaryBtn} onPress={() => complete(false)} disabled={busy}>
                  <Text style={styles.secondaryBtnText}>{tour ? 'Close' : 'Continue without lock'}</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.ctaStack}>
                <Pressable
                  style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
                  onPress={() => complete(false)}
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryBtnText}>{tour ? 'Done' : 'Enter VOID'}</Text>
                  <ChevronRight size={18} color={Palette.ctaText} />
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.obsidianBg,
    paddingHorizontal: Spacing.xl,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_APP_WIDTH,
    alignSelf: 'center',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    minHeight: 32,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Palette.warmApricot,
  },
  ctaStack: { width: '100%', gap: 2, marginTop: 10 },
  skipText: {
    ...font('sans', '500'),
    fontSize: 13.5,
    color: Palette.obsidianTextMuted,
  },
  tapBody: { flexGrow: 1, justifyContent: 'center' },
  bodyContent: { flexGrow: 1, justifyContent: 'center', paddingTop: Spacing.sm, paddingBottom: 28 },
  footer: { paddingTop: 10, paddingBottom: 4 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Palette.ctaBg,
    borderRadius: Radius.lg,
    minHeight: 54,
    paddingHorizontal: 18,
  },
  primaryBtnText: {
    ...font('sans', '600'),
    fontSize: 15.5,
    color: Palette.ctaText,
  },
  btnIconBalance: { width: 10 },
  pressed: { opacity: 0.82, transform: [{ scale: 0.985 }] },
  secondaryBtn: { width: '100%', alignItems: 'center', justifyContent: 'center', paddingVertical: 10 },
  secondaryBtnText: {
    ...font('sans', '500'),
    fontSize: 13.5,
    color: Palette.obsidianTextMuted,
    textAlign: 'center',
    includeFontPadding: false,
  },
});
