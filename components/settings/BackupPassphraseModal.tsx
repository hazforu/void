import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { Eye, EyeOff, Lock, X } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { Radius, Spacing, Typography } from '@/constants/Theme';
import { useKeyboardOffset } from '@/utils/useKeyboardOffset';

interface BackupPassphraseModalProps {
  visible: boolean;
  mode: 'export' | 'import';
  filename?: string;
  busy?: boolean;
  progressLabel?: string;
  externalError?: string | null;
  onClose: () => void;
  onSubmit: (passphrase: string) => void;
  onExportUnencrypted?: () => void;
}

export function BackupPassphraseModal({
  visible,
  mode,
  filename,
  busy = false,
  progressLabel,
  externalError,
  onClose,
  onSubmit,
  onExportUnencrypted
}: BackupPassphraseModalProps) {
  const [passphrase, setPassphrase] = useState('');
  const [confirm, setConfirm] = useState('');
  const [reveal, setReveal] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const { keyboardOffset, onContainerLayout } = useKeyboardOffset(visible);

  useEffect(() => {
    if (visible) {
      setPassphrase('');
      setConfirm('');
      setReveal(false);
      setLocalError(null);
    }
  }, [visible, mode]);

  const activeError = externalError || localError;

  const handleConfirmPress = () => {
    if (busy) return;
    if (mode === 'export') {
      if (passphrase.trim().length < 8) {
        setLocalError('Use at least 8 characters (longer phrases are stronger).');
        return;
      }
      if (passphrase.trim() !== confirm.trim()) {
        setLocalError('Passphrases do not match.');
        return;
      }
    } else if (!passphrase.trim()) {
      setLocalError('Enter the passphrase for this backup.');
      return;
    }
    setLocalError(null);
    onSubmit(passphrase);
  };

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        onLayout={onContainerLayout}
        style={[
          styles.backdrop,
          keyboardOffset > 0 ? { paddingBottom: keyboardOffset + Spacing.lg } : null
        ]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.titleRow}>
              <View style={styles.iconCircle}>
                <Lock size={16} color={Palette.warmApricot} />
              </View>
              <Text style={styles.title}>
                {mode === 'export' ? 'Encrypt Backup' : 'Unlock Backup'}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              disabled={busy}
              hitSlop={10}
              accessibilityLabel="Close passphrase dialog"
            >
              <X size={18} color={Palette.obsidianTextMuted} />
            </Pressable>
          </View>

          <Text style={styles.subtitle}>
            {mode === 'export'
              ? 'Encrypted locally with AES-256. Save this passphrase — it cannot be recovered.'
              : filename
                ? `Enter the passphrase for "${filename}".`
                : 'Enter the backup passphrase.'}
          </Text>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder={mode === 'export' ? 'Passphrase (min 8 chars)' : 'Backup passphrase'}
              placeholderTextColor={Palette.obsidianTextSubtle}
              secureTextEntry={!reveal}
              autoCapitalize="none"
              autoCorrect={false}
              value={passphrase}
              onChangeText={(t) => {
                setPassphrase(t);
                if (localError) setLocalError(null);
              }}
              editable={!busy}
              onSubmitEditing={mode === 'import' ? handleConfirmPress : undefined}
            />
            <Pressable
              onPress={() => setReveal((v) => !v)}
              hitSlop={8}
              style={styles.eyeButton}
              accessibilityLabel={reveal ? 'Hide passphrase' : 'Show passphrase'}
            >
              {reveal ? (
                <EyeOff size={17} color={Palette.obsidianTextMuted} />
              ) : (
                <Eye size={17} color={Palette.obsidianTextMuted} />
              )}
            </Pressable>
          </View>

          {mode === 'export' && (
            <View style={[styles.inputRow, { marginTop: Spacing.sm }]}>
              <TextInput
                style={styles.input}
                placeholder="Confirm passphrase"
                placeholderTextColor={Palette.obsidianTextSubtle}
                secureTextEntry={!reveal}
                autoCapitalize="none"
                autoCorrect={false}
                value={confirm}
                onChangeText={(t) => {
                  setConfirm(t);
                  if (localError) setLocalError(null);
                }}
                editable={!busy}
                onSubmitEditing={handleConfirmPress}
              />
            </View>
          )}

          {activeError ? <Text style={styles.errorText}>{activeError}</Text> : null}

          <Pressable
            style={[styles.primaryBtn, busy && styles.primaryBtnDisabled]}
            onPress={handleConfirmPress}
            disabled={busy}
          >
            {busy ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <ActivityIndicator size="small" color={Palette.ctaText} />
                <Text style={styles.primaryBtnText}>
                  {progressLabel || (mode === 'export' ? 'Encrypting…' : 'Decrypting…')}
                </Text>
              </View>
            ) : (
              <Text style={styles.primaryBtnText}>
                {mode === 'export' ? 'Encrypt & Export' : 'Decrypt & Restore'}
              </Text>
            )}
          </Pressable>

          {mode === 'export' && onExportUnencrypted && (
            <Pressable
              onPress={onExportUnencrypted}
              disabled={busy}
              style={styles.secondaryLink}
            >
              <Text style={styles.secondaryLinkText}>Export unencrypted .zip archive instead</Text>
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    justifyContent: 'center',
    padding: Spacing.lg
  },
  card: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: Spacing.lg
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  iconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(212, 163, 115, 0.14)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  title: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: Palette.obsidianText
  },
  subtitle: {
    fontFamily: Typography.sans,
    fontSize: 12.5,
    lineHeight: 18,
    color: Palette.obsidianTextMuted,
    marginBottom: Spacing.md
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.obsidianBg,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 12
  },
  input: {
    flex: 1,
    height: 44,
    fontFamily: Typography.sans,
    fontSize: 14,
    color: Palette.obsidianText
  },
  eyeButton: {
    paddingLeft: 8
  },
  errorText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    color: Palette.destructiveText,
    marginTop: Spacing.sm
  },
  primaryBtn: {
    marginTop: Spacing.md,
    backgroundColor: Palette.ctaBg,
    borderRadius: Radius.md,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center'
  },
  primaryBtnDisabled: {
    opacity: 0.6
  },
  primaryBtnText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    color: Palette.ctaText
  },
  secondaryLink: {
    marginTop: Spacing.md,
    alignItems: 'center',
    paddingVertical: 4
  },
  secondaryLinkText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    color: Palette.obsidianTextMuted,
    textDecorationLine: 'underline'
  }
});

