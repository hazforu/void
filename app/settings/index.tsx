import React, { useEffect, useRef, useState } from 'react';
import { Modal, Platform, StyleSheet, ScrollView, View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated';
import {
  Activity,
  Bell,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Download,
  FolderOpen,
  Info,
  Lock,
  MessageSquare,
  ShieldCheck,
  Trash2,
  Upload,
  Waves
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font, Spacing, Radius } from '@/constants/Theme';
import { useSettings, LockDelay } from '@/constants/SettingsStore';
import { authenticate, getLockAvailability } from '@/services/security/biometrics';
import { resyncAllReminders } from '@/constants/TasksStore';
import { BackupPassphraseModal } from '@/components/settings/BackupPassphraseModal';
import { VoidLogo } from '@/components/brand/VoidLogo';
import { FeedbackModal } from '@/components/settings/FeedbackModal';
import { WebDownloadSettingsRow } from '@/components/web/WebDownloadButton';
import { openOnboardingTour } from '@/components/onboarding/OnboardingModal';
import { onAnalyticsToggled } from '@/services/analytics/analytics';
import {
  exportBackupData,
  pickAndroidBackupFolder,
  pickBackupFileForRestore,
  restoreBackupFromSource,
  eraseAllLocalData,
  formatLastBackupLabel,
  getDaysSinceLastBackup,
  type BackupProgress,
  type PickedBackupSource
} from '@/services/data/backup';

const LOCK_DELAYS: { label: string; value: LockDelay }[] = [
  { label: 'Instant', value: 0 },
  { label: '1m', value: 60 },
  { label: '5m', value: 300 },
];

function MinimalSwitch({
  value,
  onValueChange,
  disabled = false,
  accessibilityLabel
}: {
  value: boolean;
  onValueChange: (next: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  const progress = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(value ? 1 : 0, {
      duration: 180,
      easing: Easing.out(Easing.cubic),
    });
  }, [value, progress]);

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      ['rgba(255, 255, 255, 0.09)', Palette.warmApricot]
    ),
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      ['rgba(255, 255, 255, 0.14)', Palette.warmApricot]
    ),
  }));

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * 18 }],
    backgroundColor: interpolateColor(progress.value, [0, 1], ['#C7B9AB', '#0C0A09']),
  }));

  return (
    <Pressable
      onPress={() => {
        if (disabled) return;
        Haptics.selectionAsync().catch(() => { });
        onValueChange(!value);
      }}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      style={{ opacity: disabled ? 0.5 : 1 }}
    >
      <Animated.View style={[styles.switchTrack, trackStyle]}>
        <Animated.View style={[styles.switchThumb, thumbStyle]} />
      </Animated.View>
    </Pressable>
  );
}

function RowInfo({
  icon,
  title,
  sub,
  destructive = false,
  highlightSub = false,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
  destructive?: boolean;
  highlightSub?: boolean;
}) {
  return (
    <>
      <View style={[styles.rowIconBadge, destructive && styles.rowIconBadgeDestructive]}>{icon}</View>
      <View style={styles.settingTextCol}>
        <Text style={[styles.settingLabel, destructive && { color: Palette.destructiveText }]}>{title}</Text>
        <Text style={[styles.settingSub, highlightSub && { color: Palette.warmApricot }]}>{sub}</Text>
      </View>
    </>
  );
}

interface SettingsDialogState {
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm?: () => void;
}

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const {
    appLockEnabled,
    lockDelaySec,
    reducedMotion,
    gentleRemindersEnabled,
    analyticsEnabled,
    lastBackupAt,
    androidBackupFolderUri,
    update
  } = useSettings();
  const [lockBusy, setLockBusy] = useState(false);
  const [dataBusy, setDataBusy] = useState(false);
  const [passphraseModalVisible, setPassphraseModalVisible] = useState(false);
  const [passphraseMode, setPassphraseMode] = useState<'export' | 'import'>('export');
  const [exportDestination, setExportDestination] = useState<'share' | 'saf'>('share');
  const [feedbackVisible, setFeedbackVisible] = useState(false);
  const handleToggleAnalytics = (enabled: boolean) => {
    update({ analyticsEnabled: enabled });
    onAnalyticsToggled(enabled);
  };
  const [pendingRestoreSource, setPendingRestoreSource] = useState<PickedBackupSource | null>(null);
  const [passphraseError, setPassphraseError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<SettingsDialogState | null>(null);
  const [progress, setProgress] = useState<BackupProgress | null>(null);
  const [showDevHint, setShowDevHint] = useState(false);
  const lastProgressKey = useRef('');
  const devHintTimerRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (devHintTimerRef.current) clearTimeout(devHintTimerRef.current);
    };
  }, []);

  const handleProgress = (p: BackupProgress) => {
    const key = `${p.label}:${Math.round(p.fraction * 100)}`;
    if (key === lastProgressKey.current) return;
    lastProgressKey.current = key;
    setProgress(p);
  };
  const clearProgress = () => {
    lastProgressKey.current = '';
    setProgress(null);
  };

  const showNotice = (title: string, message: string) => {
    setDialog({ title, message });
  };

  const daysSinceBackup = getDaysSinceLastBackup(lastBackupAt);
  const showBackupDueNotice = daysSinceBackup === null || daysSinceBackup >= 14;

  const openExportPrompt = (destination: 'share' | 'saf') => {
    if (dataBusy) return;
    setExportDestination(destination);
    setPassphraseMode('export');
    setPassphraseError(null);
    setPassphraseModalVisible(true);
  };

  const runExport = async (passphrase?: string) => {
    if (dataBusy) return;
    setDataBusy(true);
    try {
      const res = await exportBackupData({
        passphrase,
        destination: exportDestination,
        onProgress: handleProgress
      });
      setPassphraseModalVisible(false);
      if (res.cancelled) return;
      if (!res.ok) {
        showNotice('Export failed', res.message || 'Could not export your backup.');
      } else if (res.message) {
        showNotice('Backup saved', res.message);
      }
    } finally {
      clearProgress();
      setDataBusy(false);
    }
  };

  const handleChooseAndroidFolder = async () => {
    if (dataBusy) return;
    const uri = await pickAndroidBackupFolder();
    if (uri) {
      showNotice('Backup folder saved', 'You can now save encrypted backups directly to this folder in one tap.');
    }
  };

  const finishRestore = async (source: PickedBackupSource, passphrase?: string) => {
    if (dataBusy) return;
    setDataBusy(true);
    try {
      const res = await restoreBackupFromSource(source, passphrase, handleProgress);
      if (res.ok) {
        setPassphraseModalVisible(false);
        setPendingRestoreSource(null);
        setPassphraseError(null);
        const photoNote =
          typeof res.photoCount === 'number' && res.photoCount > 0
            ? ` and ${res.photoCount} ${res.photoCount === 1 ? 'photo' : 'photos'}`
            : '';
        const skipNote =
          typeof res.skipped === 'number' && res.skipped > 0
            ? ` ${res.skipped} unreadable ${res.skipped === 1 ? 'item was' : 'items were'} skipped.`
            : '';
        showNotice('Backup restored', `Your local entries, tasks, progress${photoNote} have been restored.${skipNote}`);
      } else if (res.wrongPassphrase) {
        setPassphraseError(res.message || 'Incorrect passphrase or corrupted backup.');
      } else {
        setPassphraseModalVisible(false);
        setPendingRestoreSource(null);
        setPassphraseError(null);
        showNotice('Import failed', res.message || 'Could not restore that backup file.');
      }
    } finally {
      clearProgress();
      setDataBusy(false);
    }
  };

  const runImportPicker = async () => {
    if (appLockEnabled) {
      const auth = await authenticate('Confirm to restore from backup');
      if (!auth.ok) return;
    }
    setDataBusy(true);
    let pickedResult: Awaited<ReturnType<typeof pickBackupFileForRestore>>;
    try {
      pickedResult = await pickBackupFileForRestore();
    } finally {
      setDataBusy(false);
    }
    if (pickedResult.cancelled) return;
    if (!pickedResult.ok || !pickedResult.source) {
      showNotice('Import failed', pickedResult.message || 'Could not read that backup file.');
      return;
    }
    if (pickedResult.source.kind === 'encrypted') {
      setPendingRestoreSource(pickedResult.source);
      setPassphraseMode('import');
      setPassphraseError(null);
      setPassphraseModalVisible(true);
      return;
    }
    await finishRestore(pickedResult.source);
  };

  const handleImport = () => {
    if (dataBusy) return;
    setDialog({
      title: 'Restore from Backup',
      message:
        'Choose a VOID backup (.void, .void.json, .zip, or .json). Current entries, photos, tasks, and progress will be replaced.',
      confirmLabel: 'Choose File',
      onConfirm: runImportPicker
    });
  };

  const runEraseAll = async () => {
    if (appLockEnabled) {
      const auth = await authenticate('Confirm to erase all local data');
      if (!auth.ok) return;
    }
    setDataBusy(true);
    try {
      await eraseAllLocalData();
      showNotice('Data erased', 'All local VOID data has been removed.');
    } finally {
      setDataBusy(false);
    }
  };

  const handleEraseAll = () => {
    if (dataBusy) return;
    setDialog({
      title: 'Erase All Local Data?',
      message:
        'This permanently deletes all journals, dreams, notes, photos, tasks, habits, and garden progress from this device.',
      confirmLabel: 'Erase Everything',
      destructive: true,
      onConfirm: runEraseAll
    });
  };

  const handleToggleReminders = (enabled: boolean) => {
    update({ gentleRemindersEnabled: enabled });
    resyncAllReminders(enabled).catch(() => { });
  };

  const handleToggleLock = async (next: boolean) => {
    if (lockBusy) return;
    setLockBusy(true);
    try {
      if (next) {
        const availability = await getLockAvailability();
        if (availability === 'unsupported') {
          showNotice('Not available here', 'App lock works in the iOS and Android app.');
          return;
        }
        if (availability === 'none') {
          showNotice(
            'Set up a screen lock first',
            'Add a fingerprint, face unlock or PIN in your device settings, then come back to turn this on.'
          );
          return;
        }
      }
      const res = await authenticate(next ? 'Confirm to turn on app lock' : 'Confirm to turn off app lock');
      if (res.ok) {
        update({ appLockEnabled: next });
      } else if (res.reason === 'lockout') {
        showNotice('Too many attempts', 'Please wait a moment and try again.');
      }
    } finally {
      setLockBusy(false);
    }
  };

  return (
    <View style={styles.root}>
      <View style={[styles.headerBar, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        >
          <ChevronLeft size={20} color="#D6CBC0" strokeWidth={2} />
        </Pressable>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.infoButtonWrap}>
          <Pressable
            style={styles.backButton}
            onPress={() => {
              setShowDevHint(false);
              router.push('/settings/developer' as any);
            }}
            onHoverIn={() => setShowDevHint(true)}
            onHoverOut={() => setShowDevHint(false)}
            onLongPress={() => {
              Haptics.selectionAsync().catch(() => { });
              setShowDevHint(true);
              if (devHintTimerRef.current) clearTimeout(devHintTimerRef.current);
              devHintTimerRef.current = setTimeout(() => setShowDevHint(false), 1800);
            }}
            accessibilityLabel="Creator and Developer info"
            accessibilityHint="Opens developer profile and contact details"
          >
            <Info size={18} color="#D6CBC0" strokeWidth={1.9} />
          </Pressable>
          {showDevHint && (
            <View style={styles.infoTooltip} pointerEvents="none">
              <Text style={styles.infoTooltipText} numberOfLines={1}>
                Creator & Developer
              </Text>
            </View>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.root}
        contentContainerStyle={[styles.contentContainer, { paddingBottom: Math.max(insets.bottom, 24) + 28 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.privacyPill}>
          <ShieldCheck size={14} color={Palette.sageGreen} strokeWidth={2} />
          <Text style={styles.privacyPillText}>
            On-device only · Encrypted locally, zero cloud sync
          </Text>
        </View>

        <Text style={styles.groupEyebrow}>SECURITY</Text>
        <View style={styles.settingsGroup}>
          <View style={styles.settingRow}>
            <RowInfo
              icon={<Lock size={15} color={Palette.warmApricot} strokeWidth={1.9} />}
              title="App Lock"
              sub="Face ID, fingerprint or passcode"
            />
            <MinimalSwitch value={appLockEnabled} onValueChange={handleToggleLock} disabled={lockBusy} accessibilityLabel="App Lock" />
          </View>

          {appLockEnabled && (
            <>
              <View style={styles.divider} />
              <View style={styles.settingRow}>
                <RowInfo
                  icon={<Clock size={15} color="#C7B9AB" strokeWidth={1.8} />}
                  title="Auto-lock"
                  sub="Delay after leaving"
                />
                <View style={styles.segmentedTrack}>
                  {LOCK_DELAYS.map((opt) => {
                    const active = lockDelaySec === opt.value;
                    return (
                      <Pressable
                        key={opt.value}
                        onPress={() => {
                          Haptics.selectionAsync().catch(() => { });
                          update({ lockDelaySec: opt.value });
                        }}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        style={[styles.segmentedItem, active && styles.segmentedItemActive]}
                      >
                        <Text style={[styles.segmentedText, active && styles.segmentedTextActive]}>{opt.label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </>
          )}
        </View>

        <Text style={styles.groupEyebrow}>BACKUPS</Text>
        <View style={styles.settingsGroup}>
          {Platform.OS === 'android' && androidBackupFolderUri ? (
            <View style={styles.settingRowSplit}>
              <Pressable
                style={({ pressed }) => [styles.settingRowSplitMain, pressed && styles.rowPressed]}
                onPress={() => openExportPrompt('saf')}
                disabled={dataBusy}
                accessibilityRole="button"
                accessibilityLabel="Export Backup to Saved Folder"
              >
                <RowInfo
                  icon={<Download size={15} color={Palette.warmApricot} strokeWidth={1.9} />}
                  title="Export Backup"
                  sub={`${formatLastBackupLabel(lastBackupAt)} · Saves to folder`}
                  highlightSub={showBackupDueNotice}
                />
              </Pressable>
              <Pressable
                onPress={() => openExportPrompt('share')}
                disabled={dataBusy}
                style={styles.inlineChangeChipWrap}
                hitSlop={6}
                accessibilityLabel="Share backup copy"
              >
                <Text style={styles.inlineChangeChipText}>Share</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              style={({ pressed }) => [styles.settingRow, pressed && styles.rowPressed]}
              onPress={() => openExportPrompt('share')}
              disabled={dataBusy}
              accessibilityRole="button"
              accessibilityLabel="Export Encrypted Backup"
            >
              <RowInfo
                icon={<Download size={15} color={Palette.warmApricot} strokeWidth={1.9} />}
                title="Export Backup"
                sub={`${formatLastBackupLabel(lastBackupAt)} · Entries & photos`}
                highlightSub={showBackupDueNotice}
              />
              <ChevronRight size={16} color="#7A7068" />
            </Pressable>
          )}

          {Platform.OS === 'android' && (
            <>
              <View style={styles.divider} />
              <Pressable
                style={({ pressed }) => [styles.settingRow, pressed && styles.rowPressed]}
                onPress={handleChooseAndroidFolder}
                disabled={dataBusy}
                accessibilityRole="button"
                accessibilityLabel={androidBackupFolderUri ? 'Change Backup Folder' : 'Choose Backup Folder'}
              >
                <RowInfo
                  icon={<FolderOpen size={15} color="#C7B9AB" strokeWidth={1.8} />}
                  title="Backup Folder"
                  sub={androidBackupFolderUri ? 'Folder connected · Tap to change' : 'Choose a local folder'}
                />
                {androidBackupFolderUri ? (
                  <View style={styles.inlineChangeChipWrap}>
                    <Text style={styles.inlineChangeChipText}>Change</Text>
                  </View>
                ) : (
                  <ChevronRight size={16} color="#7A7068" />
                )}
              </Pressable>
            </>
          )}

          <View style={styles.divider} />

          <Pressable
            style={({ pressed }) => [styles.settingRow, pressed && styles.rowPressed]}
            onPress={handleImport}
            disabled={dataBusy}
            accessibilityRole="button"
            accessibilityLabel="Restore Backup"
          >
            <RowInfo
              icon={<Upload size={15} color="#C7B9AB" strokeWidth={1.8} />}
              title="Restore Backup"
              sub=".void, .zip, or .json"
            />
            <ChevronRight size={16} color="#7A7068" />
          </Pressable>
        </View>

        <Text style={styles.groupEyebrow}>PREFERENCES</Text>
        <View style={styles.settingsGroup}>
          <View style={styles.settingRow}>
            <RowInfo
              icon={<Bell size={15} color="#C7B9AB" strokeWidth={1.8} />}
              title="Gentle Reminders"
              sub="Quiet offline habit nudges"
            />
            <MinimalSwitch value={gentleRemindersEnabled} onValueChange={handleToggleReminders} accessibilityLabel="Gentle Reminders" />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <RowInfo
              icon={<Waves size={15} color="#C7B9AB" strokeWidth={1.8} />}
              title="Reduced Motion"
              sub="Soften transitions & garden effects"
            />
            <MinimalSwitch value={reducedMotion} onValueChange={(v) => update({ reducedMotion: v })} accessibilityLabel="Reduced Motion" />
          </View>

          <View style={styles.divider} />

          <Pressable
            style={({ pressed }) => [styles.settingRow, pressed && styles.rowPressed]}
            onPress={openOnboardingTour}
            accessibilityRole="button"
            accessibilityLabel="Replay welcome tour"
          >
            <RowInfo
              icon={<Compass size={15} color="#C7B9AB" strokeWidth={1.8} />}
              title="Welcome tour"
              sub="Replay the introduction"
            />
            <ChevronRight size={16} color="#7A7068" />
          </Pressable>
        </View>

        <Text style={styles.groupEyebrow}>HELP VOID IMPROVE</Text>
        <View style={styles.settingsGroup}>
          <View style={styles.settingRow}>
            <RowInfo
              icon={<Activity size={15} color="#C7B9AB" strokeWidth={1.8} />}
              title="Share anonymous usage"
              sub="Never your writing, never your name"
            />
            <MinimalSwitch value={analyticsEnabled} onValueChange={handleToggleAnalytics} accessibilityLabel="Share anonymous usage" />
          </View>

          <View style={styles.divider} />

          <Pressable
            style={({ pressed }) => [styles.settingRow, pressed && styles.rowPressed]}
            onPress={() => setFeedbackVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Send feedback"
          >
            <RowInfo
              icon={<MessageSquare size={15} color="#C7B9AB" strokeWidth={1.8} />}
              title="Send feedback"
              sub="Ideas, bugs, anything on your mind"
            />
            <ChevronRight size={16} color="#7A7068" />
          </Pressable>
        </View>
        <Text style={styles.analyticsFootnote}>
          Harmless and anonymous. Void counts things like app opens, which screens are used and crashes, so it can get better. It never reads or sends anything you write.
        </Text>

        <WebDownloadSettingsRow />

        <View style={styles.settingsGroup}>
          <Pressable
            style={({ pressed }) => [styles.settingRow, pressed && styles.rowPressed]}
            onPress={handleEraseAll}
            disabled={dataBusy}
            accessibilityRole="button"
            accessibilityLabel="Erase Local Data"
          >
            <RowInfo
              icon={<Trash2 size={15} color={Palette.destructiveText} strokeWidth={1.8} />}
              title="Erase Local Data"
              sub="Permanently remove all device data"
              destructive
            />
          </Pressable>
        </View>

        <View style={styles.aboutFooter}>
          <VoidLogo variant="wordmark" width={88} color="#968C83" />
          <Text style={styles.aboutTagline}>v1.0.0 · Your space to grow</Text>
        </View>

        <BackupPassphraseModal
          visible={passphraseModalVisible}
          mode={passphraseMode}
          filename={pendingRestoreSource?.filename}
          busy={dataBusy}
          progressLabel={progress ? `${progress.label}… ${Math.round(progress.fraction * 100)}%` : undefined}
          externalError={passphraseError}
          onClose={() => {
            if (dataBusy) return;
            setPassphraseModalVisible(false);
            setPendingRestoreSource(null);
            setPassphraseError(null);
          }}
          onSubmit={(passphrase) => {
            if (passphraseMode === 'export') runExport(passphrase);
            else if (pendingRestoreSource) finishRestore(pendingRestoreSource, passphrase);
          }}
          onExportUnencrypted={passphraseMode === 'export' ? () => runExport(undefined) : undefined}
        />

        <FeedbackModal visible={feedbackVisible} onClose={() => setFeedbackVisible(false)} />

        <Modal visible={dataBusy && !passphraseModalVisible && progress !== null} transparent animationType="fade">
          <View style={styles.dialogBackdrop}>
            <View style={styles.dialogCard}>
              <Text style={styles.dialogTitle}>Working…</Text>
              <Text style={styles.dialogMessage}>
                {progress ? `${progress.label}… ${Math.round(progress.fraction * 100)}%` : ''}
              </Text>
            </View>
          </View>
        </Modal>

        <Modal visible={dialog !== null} transparent animationType="fade" onRequestClose={() => setDialog(null)}>
          <View style={styles.dialogBackdrop}>
            <View style={styles.dialogCard}>
              <Text style={styles.dialogTitle}>{dialog?.title}</Text>
              <Text style={styles.dialogMessage}>{dialog?.message}</Text>
              <View style={styles.dialogActions}>
                {dialog?.onConfirm ? (
                  <>
                    <Pressable style={styles.dialogCancelBtn} onPress={() => setDialog(null)}>
                      <Text style={styles.dialogCancelText}>Cancel</Text>
                    </Pressable>
                    <Pressable
                      style={[styles.dialogConfirmBtn, dialog.destructive && styles.dialogDestructiveBtn]}
                      onPress={() => {
                        const fn = dialog.onConfirm;
                        setDialog(null);
                        fn?.();
                      }}
                    >
                      <Text style={[styles.dialogConfirmText, dialog.destructive && styles.dialogDestructiveText]}>
                        {dialog.confirmLabel || 'Continue'}
                      </Text>
                    </Pressable>
                  </>
                ) : (
                  <Pressable style={styles.dialogConfirmBtn} onPress={() => setDialog(null)}>
                    <Text style={styles.dialogConfirmText}>OK</Text>
                  </Pressable>
                )}
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.obsidianBg },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingBottom: 10,
    backgroundColor: Palette.obsidianBg,
    zIndex: 20,
  },
  infoButtonWrap: {
    position: 'relative',
    zIndex: 25,
  },
  infoTooltip: {
    position: 'absolute',
    top: 42,
    right: 0,
    backgroundColor: '#1C1714',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.28)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minWidth: 132,
    alignItems: 'center',
    ...(Platform.OS === 'ios' ? { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 10 } : {}),
  },
  infoTooltipText: {
    ...font('sans', '500'),
    fontSize: 11.5,
    color: '#FAF5EE',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
  },
  headerTitle: { ...font('serif', '600'), fontSize: 20, color: Palette.obsidianText, letterSpacing: -0.2 },
  contentContainer: { paddingHorizontal: Spacing.base, paddingTop: 8 },
  privacyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: 'rgba(138, 154, 134, 0.20)',
    backgroundColor: 'rgba(138, 154, 134, 0.07)',
    marginBottom: 22,
  },
  privacyPillText: { ...font('sans', '500'), fontSize: 12, color: '#C7D1C3' },
  groupEyebrow: { ...font('sans', '600'), fontSize: 11, letterSpacing: 0.8, marginBottom: 8, marginLeft: 4, color: '#82776E' },
  settingsGroup: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    backgroundColor: Palette.obsidianSurface,
    marginBottom: 20,
    overflow: 'hidden',
  },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 13 },
  settingRowSplit: { flexDirection: 'row', alignItems: 'center', paddingRight: 14 },
  settingRowSplitMain: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 14, paddingVertical: 13, paddingRight: 8 },
  inlineChangeChipWrap: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: Palette.pillActiveBg,
    borderWidth: 1,
    borderColor: Palette.pillActiveBorder,
  },
  rowPressed: { backgroundColor: 'rgba(255, 255, 255, 0.03)' },
  rowIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowIconBadgeDestructive: { backgroundColor: 'rgba(224, 109, 94, 0.12)' },
  settingTextCol: { flex: 1, marginRight: Spacing.md },
  settingLabel: { ...font('sans', '500'), fontSize: 14.5, color: Palette.obsidianText },
  settingSub: { ...font('sans', '400'), fontSize: 12, lineHeight: 16, marginTop: 1.5, color: '#8E837A' },
  divider: { height: 1, backgroundColor: 'rgba(255, 255, 255, 0.05)', marginLeft: 58 },
  switchTrack: { width: 44, height: 26, borderRadius: 13, borderWidth: 1, padding: 2, justifyContent: 'center' },
  switchThumb: { width: 20, height: 20, borderRadius: 10 },
  inlineChangeChipText: { ...font('sans', '500'), fontSize: 11.5, color: Palette.pillActiveText },
  segmentedTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 2,
    gap: 2,
  },
  segmentedItem: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: 'transparent' },
  segmentedItemActive: { backgroundColor: Palette.pillActiveBg, borderColor: Palette.pillActiveBorder },
  segmentedText: { ...font('sans', '500'), fontSize: 12, color: '#8E837A' },
  segmentedTextActive: { color: Palette.pillActiveText, fontWeight: '600' },
  aboutFooter: { alignItems: 'center', paddingTop: 8, paddingBottom: 20 },
  aboutTagline: { ...font('sans', '400'), fontSize: 11.5, marginTop: 4, color: '#6E655E' },
  analyticsFootnote: {
    ...font('sans', '400'),
    fontSize: 12,
    lineHeight: 18,
    color: '#7A7068',
    paddingHorizontal: 6,
    marginTop: -4,
    marginBottom: 18,
  },
  dialogBackdrop: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.78)', justifyContent: 'center', padding: Spacing.lg },
  dialogCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: Spacing.lg,
  },
  dialogTitle: { ...font('serif', '600'), fontSize: 18, color: Palette.obsidianText, marginBottom: Spacing.xs },
  dialogMessage: { ...font('sans', '400'), fontSize: 13, lineHeight: 19, color: Palette.obsidianTextMuted, marginBottom: Spacing.lg },
  dialogActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  dialogCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
  },
  dialogCancelText: { ...font('sans', '500'), fontSize: 13, color: Palette.obsidianTextMuted },
  dialogConfirmBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: Radius.md, backgroundColor: Palette.ctaBg },
  dialogConfirmText: { ...font('sans', '600'), fontSize: 13, color: Palette.ctaText },
  dialogDestructiveBtn: { backgroundColor: Palette.destructiveText },
  dialogDestructiveText: { color: '#FFFFFF' },
});

