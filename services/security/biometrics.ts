import { Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

export type LockAvailability = 'available' | 'none' | 'unsupported';

export type AuthResult =
  | { ok: true }
  | { ok: false; reason: 'cancelled' | 'lockout' | 'unavailable' | 'failed' };

let inFlight = false;
let lastEndedAt = 0;

export function isAuthInFlight(): boolean {
  return inFlight;
}

export function isAuthJustEnded(): boolean {
  return inFlight || Date.now() - lastEndedAt < 900;
}

export async function getLockAvailability(): Promise<LockAvailability> {
  if (Platform.OS === 'web') return 'unsupported';
  try {
    const level = await LocalAuthentication.getEnrolledLevelAsync();
    return level === LocalAuthentication.SecurityLevel.NONE ? 'none' : 'available';
  } catch {
    return 'unsupported';
  }
}

export async function getUnlockLabel(): Promise<string> {
  try {
    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
    const T = LocalAuthentication.AuthenticationType;
    const ios = Platform.OS === 'ios';
    if (types.includes(T.FACIAL_RECOGNITION)) return ios ? 'Face ID' : 'face unlock';
    if (types.includes(T.FINGERPRINT)) return ios ? 'Touch ID' : 'fingerprint';
  } catch {}
  return 'device passcode';
}

export async function authenticate(promptMessage: string): Promise<AuthResult> {
  if (Platform.OS === 'web') return { ok: false, reason: 'unavailable' };
  if (inFlight) return { ok: false, reason: 'cancelled' };

  inFlight = true;
  try {
    const res = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: 'Cancel',
      fallbackLabel: 'Use passcode',
      disableDeviceFallback: false,
    });
    if (res.success) return { ok: true };

    switch (res.error) {
      case 'user_cancel':
      case 'system_cancel':
      case 'app_cancel':
        return { ok: false, reason: 'cancelled' };
      case 'lockout':
        return { ok: false, reason: 'lockout' };
      case 'not_enrolled':
      case 'passcode_not_set':
      case 'not_available':
        return { ok: false, reason: 'unavailable' };
      default:
        return { ok: false, reason: 'failed' };
    }
  } catch {
    return { ok: false, reason: 'failed' };
  } finally {
    inFlight = false;
    lastEndedAt = Date.now();
  }
}
