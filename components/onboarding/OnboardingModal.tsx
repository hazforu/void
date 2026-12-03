import { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BookOpen,
  ChevronRight,
  Droplets,
  Lock,
  ShieldCheck,
  Sprout
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font, Radius, Spacing } from '@/constants/Theme';
import { updateSettings, useSettings } from '@/constants/SettingsStore';
import { authenticate, getLockAvailability, LockAvailability } from '@/services/security/biometrics';
import { useAppLock } from '@/components/security/AppLockProvider';

export function OnboardingModal() {
  const insets = useSafeAreaInsets();
  const { hasCompletedOnboarding } = useSettings();
  const { isLocked } = useAppLock();
  const [step, setStep] = useState(0);
  const [lockAvailability, setLockAvailability] = useState<LockAvailability>('unsupported');
  const [busy, setBusy] = useState(false);
  const [lockNote, setLockNote] = useState<string | null>(null);

  useEffect(() => {
    if (!hasCompletedOnboarding) {
      setStep(0);
      setLockNote(null);
      if (Platform.OS !== 'web') {
        getLockAvailability().then(setLockAvailability).catch(() => setLockAvailability('unsupported'));
      }
    }
  }, [hasCompletedOnboarding]);

  if (hasCompletedOnboarding || isLocked) {
    return null;
  }

  const complete = (enableLock: boolean) => {
    updateSettings({
      appLockEnabled: enableLock,
      hasCompletedOnboarding: true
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

  return (
    <Modal
      visible
      animationType="fade"
      transparent={false}
      onRequestClose={() => {
        if (step > 0) setStep((s) => s - 1);
      }}
    >
      <View
        style={[
          styles.root,
          {
            paddingTop: Math.max(insets.top, 20) + 12,
            paddingBottom: Math.max(insets.bottom, 20) + 16
          }
        ]}
      >
        <View style={styles.topRow}>
          <View style={styles.dotsRow}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={[styles.dot, step === i && styles.dotActive]} />
            ))}
          </View>
          {step < 2 && (
            <Pressable
              onPress={() => complete(false)}
              hitSlop={10}
              accessibilityLabel="Skip onboarding"
            >
              <Text style={styles.skipText}>Skip</Text>
            </Pressable>
          )}
        </View>

        <ScrollView
          contentContainerStyle={styles.bodyContent}
          showsVerticalScrollIndicator={false}
        >
          {step === 0 && (
            <View style={styles.slideBlock}>
              <View style={styles.iconCircle}>
                <ShieldCheck size={32} color={Palette.warmApricot} strokeWidth={1.7} />
              </View>
              <Text style={styles.eyebrow}>WELCOME TO VOID</Text>
              <Text style={styles.title}>A quiet space for your thoughts.</Text>
              <Text style={styles.desc}>
                Stored offline on your device. No accounts, no tracking.
              </Text>
            </View>
          )}

          {step === 1 && (
            <View style={styles.slideBlock}>
              <View style={styles.iconCircle}>
                <Sprout size={32} color={Palette.flowerSage} strokeWidth={1.7} />
              </View>
              <Text style={styles.eyebrow}>HOW IT GROWS</Text>
              <Text style={styles.title}>Your days shape the garden.</Text>

              <View style={styles.pillarsList}>
                <View style={styles.pillarRow}>
                  <View style={styles.pillarIcon}>
                    <Droplets size={18} color={Palette.warmApricot} />
                  </View>
                  <View style={styles.pillarText}>
                    <Text style={styles.pillarTitle}>Tasks water the pond</Text>
                    <Text style={styles.pillarDesc}>Checking tasks off fills the water.</Text>
                  </View>
                </View>

                <View style={styles.pillarRow}>
                  <View style={styles.pillarIcon}>
                    <Sprout size={18} color={Palette.flowerSage} />
                  </View>
                  <View style={styles.pillarText}>
                    <Text style={styles.pillarTitle}>Habits bloom flowers</Text>
                    <Text style={styles.pillarDesc}>Up to 6 active habits grow in garden patches.</Text>
                  </View>
                </View>

                <View style={styles.pillarRow}>
                  <View style={styles.pillarIcon}>
                    <BookOpen size={18} color={Palette.moodGrateful} />
                  </View>
                  <View style={styles.pillarText}>
                    <Text style={styles.pillarTitle}>Journal & Let Go</Text>
                    <Text style={styles.pillarDesc}>Entries and milestones fill your diary and path.</Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={styles.slideBlock}>
              <View style={styles.iconCircle}>
                <Lock size={30} color={Palette.warmApricot} strokeWidth={1.7} />
              </View>
              <Text style={styles.eyebrow}>PRIVACY</Text>
              <Text style={styles.title}>Keep it locked.</Text>
              <Text style={styles.desc}>
                {lockAvailability === 'available'
                  ? 'Turn on device lock now, or skip for later.'
                  : 'You can enable App Lock or encrypted backups anytime in Settings.'}
              </Text>
              {lockNote ? <Text style={styles.noteText}>{lockNote}</Text> : null}
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          {step < 2 ? (
            <Pressable
              style={styles.primaryBtn}
              onPress={() => setStep((s) => s + 1)}
              accessibilityRole="button"
            >
              <Text style={styles.primaryBtnText}>Continue</Text>
              <ChevronRight size={18} color={Palette.ctaText} />
            </Pressable>
          ) : lockAvailability === 'available' ? (
            <>
              <Pressable
                style={[styles.primaryBtn, busy && { opacity: 0.6 }]}
                onPress={handleEnableLock}
                disabled={busy}
                accessibilityRole="button"
              >
                <Lock size={16} color={Palette.ctaText} />
                <Text style={styles.primaryBtnText}>Enable App Lock</Text>
              </Pressable>
              <Pressable
                style={styles.secondaryBtn}
                onPress={() => complete(false)}
                disabled={busy}
              >
                <Text style={styles.secondaryBtnText}>Continue without lock</Text>
              </Pressable>
            </>
          ) : (
            <Pressable
              style={styles.primaryBtn}
              onPress={() => complete(false)}
              accessibilityRole="button"
            >
              <Text style={styles.primaryBtnText}>Enter VOID</Text>
              <ChevronRight size={18} color={Palette.ctaText} />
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
    backgroundColor: Palette.obsidianBg,
    paddingHorizontal: Spacing.xl
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 32
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.16)'
  },
  dotActive: {
    width: 22,
    backgroundColor: Palette.warmApricot
  },
  skipText: {
    ...font('sans', '500'),
    fontSize: 13.5,
    color: Palette.obsidianTextMuted
  },
  bodyContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: Spacing.xl
  },
  slideBlock: {
    gap: 12
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(212, 163, 115, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8
  },
  eyebrow: {
    ...font('sans', '600'),
    fontSize: 11.5,
    letterSpacing: 1.0,
    color: Palette.warmApricot
  },
  title: {
    ...font('serif', '600'),
    fontSize: 28,
    lineHeight: 34,
    color: Palette.obsidianText
  },
  desc: {
    ...font('sans', '400'),
    fontSize: 15,
    lineHeight: 23,
    color: Palette.obsidianTextMuted
  },
  pillarsList: {
    marginTop: 8,
    gap: 14
  },
  pillarRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: Palette.obsidianSurface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 14
  },
  pillarIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  pillarText: {
    flex: 1
  },
  pillarTitle: {
    ...font('sans', '600'),
    fontSize: 14,
    color: Palette.obsidianText
  },
  pillarDesc: {
    ...font('sans', '400'),
    fontSize: 12.5,
    lineHeight: 18,
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  noteText: {
    ...font('sans', '400'),
    fontSize: 12.5,
    color: Palette.warmApricot,
    marginTop: 4
  },
  footer: {
    gap: 10
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Palette.ctaBg,
    borderRadius: Radius.lg,
    minHeight: 50,
    paddingHorizontal: 18
  },
  primaryBtnText: {
    ...font('sans', '600'),
    fontSize: 15,
    color: Palette.ctaText
  },
  secondaryBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10
  },
  secondaryBtnText: {
    ...font('sans', '500'),
    fontSize: 13.5,
    color: Palette.obsidianTextMuted
  }
});
