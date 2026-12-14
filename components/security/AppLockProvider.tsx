import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  AppState,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FullWindowOverlay } from 'react-native-screens';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Fingerprint, Lock } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { VoidLogo } from '@/components/brand/VoidLogo';
import { getSettings, updateSettings, useSettings } from '@/constants/SettingsStore';
import {
  authenticate,
  getLockAvailability,
  getUnlockLabel,
  isAuthInFlight,
  isAuthJustEnded,
} from '@/services/security/biometrics';

type AppLockContextValue = {
  isLocked: boolean;
  lockNow: () => void;
};

const AppLockContext = createContext<AppLockContextValue>({
  isLocked: false,
  lockNow: () => {},
});

export const useAppLock = () => useContext(AppLockContext);

const SUPPORTED = Platform.OS !== 'web';

export function AppLockProvider({ children }: { children: ReactNode }) {
  const { appLockEnabled } = useSettings();

  const [locked, setLocked] = useState<boolean>(() => SUPPORTED && getSettings().appLockEnabled);
  const [covered, setCovered] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [label, setLabel] = useState('device passcode');
  const [promptTick, setPromptTick] = useState(0);

  const backgroundedAt = useRef<number | null>(null);
  const lockedRef = useRef(locked);
  lockedRef.current = locked;

  useEffect(() => {
    getUnlockLabel().then(setLabel);
  }, []);

  const unlock = useCallback(async () => {
    setMessage(null);
    const res = await authenticate('Unlock VOID');
    if (res.ok) {
      setLocked(false);
      setCovered(false);
      return;
    }
    if (res.reason === 'unavailable') {
      const availability = await getLockAvailability();
      if (availability === 'none') {
        updateSettings({ appLockEnabled: false });
        setLocked(false);
        setCovered(false);
        return;
      }
      setMessage('Unlock is temporarily unavailable. Try again.');
      return;
    }
    if (res.reason === 'lockout') {
      setMessage('Too many attempts. Give it a moment, then try again.');
    } else if (res.reason === 'cancelled') {
      setMessage("Tap below whenever you're ready.");
    } else {
      setMessage("That didn't work. Try again.");
    }
  }, []);

  useEffect(() => {
    if (!appLockEnabled) {
      setLocked(false);
      setCovered(false);
      backgroundedAt.current = null;
    }
  }, [appLockEnabled]);

  useEffect(() => {
    if (!SUPPORTED) return;
    const sub = AppState.addEventListener('change', (next) => {
      const s = getSettings();
      if (!s.appLockEnabled) {
        setCovered(false);
        backgroundedAt.current = null;
        return;
      }

      if (next === 'active') {
        if (isAuthJustEnded()) {
          setCovered(false);
          return;
        }
        const at = backgroundedAt.current;
        backgroundedAt.current = null;
        if (at !== null && Date.now() - at >= s.lockDelaySec * 1000) {
          setLocked(true);
        }
        setCovered(false);
        if (lockedRef.current) setPromptTick((n) => n + 1);
      } else {
        if (isAuthInFlight() && next === 'inactive') return;
        setCovered(true);
        if (next === 'background' && backgroundedAt.current === null) {
          backgroundedAt.current = Date.now();
        }
      }
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!locked) return;
    const t = setTimeout(() => {
      if (AppState.currentState === 'active') unlock();
    }, 350);
    return () => clearTimeout(t);
  }, [locked, promptTick, unlock]);

  const lockNow = useCallback(() => {
    if (getSettings().appLockEnabled && SUPPORTED) setLocked(true);
  }, []);

  const visible = SUPPORTED && appLockEnabled && (locked || covered);

  return (
    <AppLockContext.Provider value={{ isLocked: locked, lockNow }}>
      {children}
      {visible &&
        (Platform.OS === 'ios' ? (
          <FullWindowOverlay>
            <View style={StyleSheet.absoluteFill} pointerEvents="auto">
              <LockSurface locked={locked} label={label} message={message} onUnlock={unlock} />
            </View>
          </FullWindowOverlay>
        ) : (
          <Modal
            visible
            animationType="none"
            statusBarTranslucent
            navigationBarTranslucent
            onRequestClose={() => {}}
          >
            <LockSurface locked={locked} label={label} message={message} onUnlock={unlock} />
          </Modal>
        ))}
    </AppLockContext.Provider>
  );
}

function LockSurface({
  locked,
  label,
  message,
  onUnlock,
}: {
  locked: boolean;
  label: string;
  message: string | null;
  onUnlock: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.surface}>
      <View style={styles.center}>
        <View style={styles.iconRing}>
          <Lock size={22} color={Palette.warmApricot} strokeWidth={1.8} />
        </View>
        <VoidLogo variant="symbol" width={64} style={styles.brandLogo} />
        <Text style={styles.tagline}>A little space to grow.</Text>
      </View>

      {locked && (
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 20) + 28 }]}>
          {message ? <Text style={styles.message}>{message}</Text> : null}
          <Pressable
            style={({ pressed }) => [styles.unlockBtn, pressed && { opacity: 0.85 }]}
            onPress={onUnlock}
            accessibilityRole="button"
            accessibilityLabel={`Unlock with ${label}`}
          >
            <Fingerprint size={18} color={Palette.ctaText} strokeWidth={2} />
            <Text style={styles.unlockText}>Unlock with {label}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  surface: {
    flex: 1,
    backgroundColor: Palette.obsidianBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
  },
  iconRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: Palette.pillActiveBorder,
    backgroundColor: Palette.pillActiveBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  brandLogo: {
    marginBottom: 4,
  },
  tagline: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.obsidianTextMuted,
    marginTop: 6,
  },
  footer: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 0,
    alignItems: 'center',
    gap: 14,
  },
  message: {
    ...font('sans', '400'),
    fontSize: 12.5,
    color: Palette.obsidianTextMuted,
    textAlign: 'center',
  },
  unlockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    alignSelf: 'stretch',
    height: 50,
    borderRadius: 25,
    backgroundColor: Palette.ctaBg,
  },
  unlockText: {
    ...font('sans', '600'),
    fontSize: 14.5,
    color: Palette.ctaText,
  },
});
