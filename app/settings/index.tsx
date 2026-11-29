import React, { useState } from 'react';
import { Modal, Platform, StyleSheet, ScrollView, View, Text, Switch, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  Lock,
  Download,
  Upload,
  Trash2,
  FolderOpen
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font, Spacing, Radius } from '@/constants/Theme';
import { useSettings, LockDelay } from '@/constants/SettingsStore';
import { authenticate, getLockAvailability } from '@/services/security/biometrics';
import { resyncAllReminders } from '@/constants/TasksStore';
import { BackupPassphraseModal } from '@/components/settings/BackupPassphraseModal';
import {
  exportBackupData,
  pickAndroidBackupFolder,
  pickBackupFileForRestore,
  restoreBackupFromSource,
  eraseAllLocalData,
  formatLastBackupLabel,
  getDaysSinceLastBackup,
  type PickedBackupSource
} from '@/services/data/backup';

const LOCK_DELAYS: { label: string; value: LockDelay }[] = [
  { label: 'Immediately', value: 0 },
  { label: '1 minute', value: 60 },
  { label: '5 minutes', value: 300 },
];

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
    lastBackupAt,
    androidBackupFolderUri,
    update
  } = useSettings();
  const [lockBusy, setLockBusy] = useState(false);
  const [dataBusy, setDataBusy] = useState(false);
  const [passphraseModalVisible, setPassphraseModalVisible] = useState(false);
  const [passphraseMode, setPassphraseMode] = useState<'export' | 'import'>('export');
  const [exportDestination, setExportDestination] = useState<'share' | 'saf'>('share');
  const [pendingRestoreSource, setPendingRestoreSource] = useState<PickedBackupSource | null>(null);
  const [passphraseError, setPassphraseError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<SettingsDialogState | null>(null);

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
        destination: exportDestination
      });
      setPassphraseModalVisible(false);
      if (res.cancelled) return;
      if (!res.ok) {
        showNotice('Export failed', res.message || 'Could not export your backup.');
      } else if (res.message) {
        showNotice('Backup saved', res.message);
      }
    } finally {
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
      const res = await restoreBackupFromSource(source, passphrase);
      if (res.ok) {
        setPassphraseModalVisible(false);
        setPendingRestoreSource(null);
        setPassphraseError(null);
        const photoNote =
          typeof res.photoCount === 'number' && res.photoCount > 0
            ? ` and ${res.photoCount} ${res.photoCount === 1 ? 'photo' : 'photos'}`
            : '';
        showNotice('Backup restored', `Your local entries, tasks, progress${photoNote} have been restored.`);
      } else if (res.wrongPassphrase) {
        setPassphraseError(res.message || 'Incorrect passphrase or corrupted backup.');
      } else {
        setPassphraseModalVisible(false);
        setPendingRestoreSource(null);
        setPassphraseError(null);
        showNotice('Import failed', res.message || 'Could not restore that backup file.');
      }
    } finally {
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
        'Choose a VOID backup (.void.json, .zip, or .json). Current entries, photos, tasks, and progress will be replaced.',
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
    resyncAllReminders(enabled).catch(() => {});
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
      <View style={[styles.headerBar, { paddingTop: Math.max(insets.top, 16) + 8 }]}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        >
          <ChevronLeft size={22} color={Palette.obsidianText} strokeWidth={2} />
        </Pressable>
        <Text style={styles.headerTitle}>Settings & Privacy</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.contentContainer, { paddingBottom: Math.max(insets.bottom, 24) + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.securityBanner}>
          <Lock size={18} color={Palette.sageGreen} />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.securityTitle}>Zero Cloud Tracking</Text>
            <Text style={styles.securityDesc}>
              All journals, thoughts, and reflections are saved locally on your device with no cloud sync or analytics.
            </Text>
          </View>
        </View>

        <Text style={styles.groupTitle}>Privacy & Security</Text>
        <View style={styles.settingsGroup}>
          <View style={styles.settingRow}>
            <View style={styles.settingTextCol}>
              <Text style={styles.settingLabel}>Biometric App Lock</Text>
              <Text style={styles.settingSub}>Face ID, fingerprint or device passcode</Text>
            </View>
            <Switch
              value={appLockEnabled}
              onValueChange={handleToggleLock}
              disabled={lockBusy}
              trackColor={{ false: 'rgba(255, 255, 255, 0.16)', true: Palette.warmApricot }}
              thumbColor="#FAF5EE"
            />
          </View>

          {appLockEnabled && (
            <>
              <View style={styles.divider} />
              <View style={styles.delayBlock}>
                <Text style={styles.settingLabel}>Lock after</Text>
                <Text style={styles.settingSub}>
                  How long VOID can stay in the background before asking again
                </Text>
                <View style={styles.delayRow}>
                  {LOCK_DELAYS.map((opt) => {
                    const active = lockDelaySec === opt.value;
                    return (
                      <Pressable
                        key={opt.value}
                        onPress={() => update({ lockDelaySec: opt.value })}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        style={[
                          styles.delayPill,
                          active && styles.delayPillActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.delayPillText,
                            active && styles.delayPillTextActive,
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </>
          )}

          <View style={styles.divider} />

          <Pressable
            style={styles.settingRowPressable}
            onPress={() => openExportPrompt('share')}
            disabled={dataBusy}
            accessibilityRole="button"
            accessibilityLabel="Export Encrypted Backup"
          >
            <View style={styles.settingTextCol}>
              <Text style={styles.settingLabel}>Export Encrypted Backup</Text>
              <Text style={[styles.settingSub, showBackupDueNotice && { color: Palette.warmApricot }]}>
                {`${formatLastBackupLabel(lastBackupAt)} · Includes entries & photos`}
              </Text>
            </View>
            <Download size={18} color={Palette.obsidianTextMuted} />
          </Pressable>

          {Platform.OS === 'android' && (
            <>
              <View style={styles.divider} />
              <Pressable
                style={styles.settingRowPressable}
                onPress={() => openExportPrompt('saf')}
                disabled={dataBusy}
                accessibilityRole="button"
                accessibilityLabel="Save Backup to Folder"
              >
                <View style={styles.settingTextCol}>
                  <Text style={styles.settingLabel}>
                    {androidBackupFolderUri ? 'One-Tap Save to Folder' : 'Choose Backup Folder'}
                  </Text>
                  <Text style={styles.settingSub}>
                    {androidBackupFolderUri
                      ? 'Save encrypted backup + photos directly to your folder'
                      : 'Pick a device folder for one-tap offline backups'}
                  </Text>
                </View>
                <FolderOpen size={18} color={Palette.obsidianTextMuted} />
              </Pressable>
              {androidBackupFolderUri && (
                <Pressable
                  style={styles.subActionRow}
                  onPress={handleChooseAndroidFolder}
                  disabled={dataBusy}
                >
                  <Text style={styles.subActionText}>Change saved backup folder</Text>
                </Pressable>
              )}
            </>
          )}

          <View style={styles.divider} />

          <Pressable style={styles.settingRowPressable} onPress={handleImport} disabled={dataBusy} accessibilityRole="button" accessibilityLabel="Import Backup">
            <View style={styles.settingTextCol}>
              <Text style={styles.settingLabel}>Restore from Backup</Text>
              <Text style={styles.settingSub}>Import encrypted (.void.json), .zip, or .json backup</Text>
            </View>
            <Upload size={18} color={Palette.obsidianTextMuted} />
          </Pressable>
        </View>

        <Text style={styles.groupTitle}>Experience & Accessibility</Text>
        <View style={styles.settingsGroup}>
          <View style={styles.settingRow}>
            <View style={styles.settingTextCol}>
              <Text style={styles.settingLabel}>Reduced Motion</Text>
              <Text style={styles.settingSub}>Disable garden animations and page slide effects</Text>
            </View>
            <Switch
              value={reducedMotion}
              onValueChange={(v) => update({ reducedMotion: v })}
              trackColor={{ false: 'rgba(255, 255, 255, 0.16)', true: Palette.warmApricot }}
              thumbColor="#FAF5EE"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingTextCol}>
              <Text style={styles.settingLabel}>Gentle Habit Reminders</Text>
              <Text style={styles.settingSub}>Scheduled offline. Never uses guilt language</Text>
            </View>
            <Switch
              value={gentleRemindersEnabled}
              onValueChange={handleToggleReminders}
              trackColor={{ false: 'rgba(255, 255, 255, 0.16)', true: Palette.warmApricot }}
              thumbColor="#FAF5EE"
            />
          </View>
        </View>

        <Text style={[styles.groupTitle, { color: Palette.destructiveText }]}>Danger Zone</Text>
        <View style={styles.settingsGroup}>
          <Pressable style={styles.settingRowPressable} onPress={handleEraseAll} disabled={dataBusy} accessibilityRole="button" accessibilityLabel="Erase All Local Data">
            <View style={styles.settingTextCol}>
              <Text style={[styles.settingLabel, { color: Palette.destructiveText }]}>Erase All Local Data</Text>
              <Text style={styles.settingSub}>Irreversible wipe of all local entries, photos, and tasks</Text>
            </View>
            <Trash2 size={18} color={Palette.destructiveText} />
          </Pressable>
        </View>

        <View style={styles.aboutFooter}>
          <Text style={styles.aboutBrand}>VOID</Text>
          <Text style={styles.aboutTagline}>Version 1.0.0 • A little space to grow.</Text>
        </View>

      <BackupPassphraseModal
        visible={passphraseModalVisible}
        mode={passphraseMode}
        filename={pendingRestoreSource?.filename}
        busy={dataBusy}
        externalError={passphraseError}
        onClose={() => {
          if (dataBusy) return;
          setPassphraseModalVisible(false);
          setPendingRestoreSource(null);
          setPassphraseError(null);
        }}
        onSubmit={(passphrase) => {
          if (passphraseMode === 'export') {
            runExport(passphrase);
          } else if (pendingRestoreSource) {
            finishRestore(pendingRestoreSource, passphrase);
          }
        }}
        onExportUnencrypted={
          passphraseMode === 'export'
            ? () => {
                runExport(undefined);
              }
            : undefined
        }
      />

      <Modal
        visible={dialog !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setDialog(null)}
      >
        <View style={styles.dialogBackdrop}>
          <View style={styles.dialogCard}>
            <Text style={styles.dialogTitle}>{dialog?.title}</Text>
            <Text style={styles.dialogMessage}>{dialog?.message}</Text>
            <View style={styles.dialogActions}>
              {dialog?.onConfirm ? (
                <>
                  <Pressable
                    style={styles.dialogCancelBtn}
                    onPress={() => setDialog(null)}
                  >
                    <Text style={styles.dialogCancelText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.dialogConfirmBtn,
                      dialog.destructive && styles.dialogDestructiveBtn
                    ]}
                    onPress={() => {
                      const fn = dialog.onConfirm;
                      setDialog(null);
                      fn?.();
                    }}
                  >
                    <Text
                      style={[
                        styles.dialogConfirmText,
                        dialog.destructive && styles.dialogDestructiveText
                      ]}
                    >
                      {dialog.confirmLabel || 'Continue'}
                    </Text>
                  </Pressable>
                </>
              ) : (
                <Pressable
                  style={styles.dialogConfirmBtn}
                  onPress={() => setDialog(null)}
                >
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
  root: {
    flex: 1,
    backgroundColor: Palette.obsidianBg,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: Palette.obsidianBorder,
    backgroundColor: Palette.obsidianBg,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  headerTitle: {
    ...font('serif', '600'),
    fontSize: 19,
    color: Palette.obsidianText,
  },
  headerSpacer: {
    width: 36,
  },
  container: {
    flex: 1,
    backgroundColor: Palette.obsidianBg,
  },
  contentContainer: {
    padding: Spacing.base,
  },
  securityBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    backgroundColor: Palette.obsidianSurfaceElevated,
    marginBottom: Spacing.xl,
  },
  securityTitle: {
    ...font('serif', '600'),
    fontSize: 14,
    color: Palette.obsidianText,
  },
  securityDesc: {
    ...font('sans', '400'),
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 2,
    color: Palette.obsidianTextMuted,
  },
  groupTitle: {
    ...font('serif', '600'),
    fontSize: 14,
    marginBottom: Spacing.xs,
    marginLeft: 4,
    color: Palette.obsidianText,
  },
  settingsGroup: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    backgroundColor: Palette.obsidianSurface,
    marginBottom: Spacing.xl,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.base,
  },
  settingRowPressable: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.base,
  },
  settingTextCol: {
    flex: 1,
    marginRight: Spacing.md,
  },
  settingLabel: {
    ...font('sans', '600'),
    fontSize: 14,
    color: Palette.obsidianText,
  },
  settingSub: {
    ...font('sans', '400'),
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
    color: Palette.obsidianTextMuted,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.obsidianBorderSubtle,
  },
  delayBlock: {
    padding: Spacing.base,
  },
  delayRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: Spacing.md,
  },
  delayPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
  },
  delayPillActive: {
    borderColor: Palette.pillActiveBorder,
    backgroundColor: Palette.pillActiveBg,
  },
  delayPillText: {
    ...font('sans', '600'),
    fontSize: 12,
    color: Palette.obsidianTextMuted,
  },
  delayPillTextActive: {
    color: Palette.pillActiveText,
  },
  aboutFooter: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  aboutBrand: {
    ...font('serif', '700'),
    fontSize: 20,
    letterSpacing: 2,
    color: Palette.obsidianText,
  },
  aboutTagline: {
    ...font('sans', '400'),
    fontSize: 12,
    marginTop: 4,
    color: Palette.obsidianTextMuted,
  },
  subActionRow: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.md,
  },
  subActionText: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.warmApricot,
    textDecorationLine: 'underline',
  },
  dialogBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  dialogCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: Spacing.lg,
  },
  dialogTitle: {
    ...font('serif', '600'),
    fontSize: 18,
    color: Palette.obsidianText,
    marginBottom: Spacing.xs,
  },
  dialogMessage: {
    ...font('sans', '400'),
    fontSize: 13,
    lineHeight: 19,
    color: Palette.obsidianTextMuted,
    marginBottom: Spacing.lg,
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  dialogCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
  },
  dialogCancelText: {
    ...font('sans', '500'),
    fontSize: 13,
    color: Palette.obsidianTextMuted,
  },
  dialogConfirmBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.md,
    backgroundColor: Palette.ctaBg,
  },
  dialogConfirmText: {
    ...font('sans', '600'),
    fontSize: 13,
    color: Palette.ctaText,
  },
  dialogDestructiveBtn: {
    backgroundColor: Palette.destructiveText,
  },
  dialogDestructiveText: {
    color: '#FFFFFF',
  },
});
