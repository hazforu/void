import React, { useState } from 'react';
import { StyleSheet, ScrollView, View, Text, Switch, Pressable, Alert } from 'react-native';
import {
  Lock,
  Download,
  Upload,
  Trash2
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { useSettings, LockDelay } from '@/constants/SettingsStore';
import { authenticate, getLockAvailability } from '@/services/security/biometrics';
import { resyncAllReminders } from '@/constants/TasksStore';
import {
  exportAllDataToFile,
  importAllDataFromFile,
  eraseAllLocalData
} from '@/services/data/backup';

const LOCK_DELAYS: { label: string; value: LockDelay }[] = [
  { label: 'Immediately', value: 0 },
  { label: '1 minute', value: 60 },
  { label: '5 minutes', value: 300 },
];

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const { appLockEnabled, lockDelaySec, reducedMotion, gentleRemindersEnabled, update } = useSettings();
  const [lockBusy, setLockBusy] = useState(false);
  const [dataBusy, setDataBusy] = useState(false);

  const handleExport = async () => {
    if (dataBusy) return;
    setDataBusy(true);
    try {
      const res = await exportAllDataToFile();
      if (!res.ok) {
        Alert.alert('Export failed', res.message || 'Could not export your backup.');
      } else if (res.message) {
        Alert.alert('Backup saved', res.message);
      }
    } finally {
      setDataBusy(false);
    }
  };

  const handleImport = () => {
    if (dataBusy) return;
    Alert.alert(
      'Restore from Backup',
      'Importing an unencrypted VOID JSON backup replaces your current text entries, tasks, habits, and mood records. Photos are not included, and app lock settings stay unchanged.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Choose File',
          onPress: async () => {
            if (appLockEnabled) {
              const auth = await authenticate('Confirm to restore from backup');
              if (!auth.ok) return;
            }
            setDataBusy(true);
            try {
              const res = await importAllDataFromFile();
              if (res.cancelled) return;
              if (res.ok) {
                Alert.alert('Backup restored', 'Your local data has been restored.');
              } else {
                Alert.alert('Import failed', res.message || 'Could not read that backup file.');
              }
            } finally {
              setDataBusy(false);
            }
          }
        }
      ]
    );
  };

  const handleEraseAll = () => {
    if (dataBusy) return;
    Alert.alert(
      'Erase All Local Data?',
      'This permanently deletes all journals, dreams, notes, photos, tasks, habits, and garden progress from this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Erase Everything',
          style: 'destructive',
          onPress: async () => {
            if (appLockEnabled) {
              const auth = await authenticate('Confirm to erase all local data');
              if (!auth.ok) return;
            }
            setDataBusy(true);
            try {
              await eraseAllLocalData();
              Alert.alert('Data erased', 'All local VOID data has been removed.');
            } finally {
              setDataBusy(false);
            }
          }
        }
      ]
    );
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
          Alert.alert('Not available here', 'App lock works in the iOS and Android app.');
          return;
        }
        if (availability === 'none') {
          Alert.alert(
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
        Alert.alert('Too many attempts', 'Please wait a moment and try again.');
      }
    } finally {
      setLockBusy(false);
    }
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.securityBanner, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
        <Lock size={18} color={Palette.sageGreen} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={[styles.securityTitle, { color: theme.text }]}>Zero Cloud Tracking</Text>
          <Text style={[styles.securityDesc, { color: theme.textMuted }]}>
            All journals, thoughts, and reflections are saved locally on your device with no cloud sync or analytics.
          </Text>
        </View>
      </View>

      <Text style={[styles.groupTitle, { color: theme.text }]}>Privacy & Security</Text>
      <View style={[styles.settingsGroup, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.settingRow}>
          <View style={styles.settingTextCol}>
            <Text style={[styles.settingLabel, { color: theme.text }]}>Biometric App Lock</Text>
            <Text style={[styles.settingSub, { color: theme.textMuted }]}>Face ID, fingerprint or device passcode</Text>
          </View>
          <Switch 
            value={appLockEnabled} 
            onValueChange={handleToggleLock}
            disabled={lockBusy}
            trackColor={{ false: theme.border, true: Palette.deepPlum }}
          />
        </View>

        {appLockEnabled && (
          <>
            <View style={[styles.divider, { backgroundColor: theme.borderSubtle }]} />
            <View style={styles.delayBlock}>
              <Text style={[styles.settingLabel, { color: theme.text }]}>Lock after</Text>
              <Text style={[styles.settingSub, { color: theme.textMuted }]}>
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
                        { borderColor: active ? theme.pillActiveBorder : theme.border },
                        active && { backgroundColor: theme.pillActiveBg },
                      ]}
                    >
                      <Text
                        style={[
                          styles.delayPillText,
                          { color: active ? theme.pillActiveText : theme.textMuted },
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

        <View style={[styles.divider, { backgroundColor: theme.borderSubtle }]} />

        <Pressable style={styles.settingRowPressable} onPress={handleExport} disabled={dataBusy} accessibilityRole="button" accessibilityLabel="Export All Personal Data">
          <View style={styles.settingTextCol}>
            <Text style={[styles.settingLabel, { color: theme.text }]}>Export All Personal Data</Text>
            <Text style={[styles.settingSub, { color: theme.textMuted }]}>Save an unencrypted JSON backup of text, tasks, and progress (photos excluded)</Text>
          </View>
          <Download size={18} color={theme.textMuted} />
        </Pressable>

        <View style={[styles.divider, { backgroundColor: theme.borderSubtle }]} />

        <Pressable style={styles.settingRowPressable} onPress={handleImport} disabled={dataBusy} accessibilityRole="button" accessibilityLabel="Import Backup">
          <View style={styles.settingTextCol}>
            <Text style={[styles.settingLabel, { color: theme.text }]}>Restore from Backup</Text>
            <Text style={[styles.settingSub, { color: theme.textMuted }]}>Import an unencrypted VOID JSON file (photos not included)</Text>
          </View>
          <Upload size={18} color={theme.textMuted} />
        </Pressable>
      </View>

      <Text style={[styles.groupTitle, { color: theme.text }]}>Experience & Accessibility</Text>
      <View style={[styles.settingsGroup, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.settingRow}>
          <View style={styles.settingTextCol}>
            <Text style={[styles.settingLabel, { color: theme.text }]}>Reduced Motion</Text>
            <Text style={[styles.settingSub, { color: theme.textMuted }]}>Disable garden animations and page slide effects</Text>
          </View>
          <Switch 
            value={reducedMotion} 
            onValueChange={(v) => update({ reducedMotion: v })}
            trackColor={{ false: theme.border, true: Palette.deepPlum }}
          />
        </View>

        <View style={[styles.divider, { backgroundColor: theme.borderSubtle }]} />

        <View style={styles.settingRow}>
          <View style={styles.settingTextCol}>
            <Text style={[styles.settingLabel, { color: theme.text }]}>Gentle Habit Reminders</Text>
            <Text style={[styles.settingSub, { color: theme.textMuted }]}>Scheduled offline. Never uses guilt language</Text>
          </View>
          <Switch 
            value={gentleRemindersEnabled} 
            onValueChange={handleToggleReminders}
            trackColor={{ false: theme.border, true: Palette.deepPlum }}
          />
        </View>
      </View>

      <Text style={[styles.groupTitle, { color: '#D9534F' }]}>Danger Zone</Text>
      <View style={[styles.settingsGroup, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Pressable style={styles.settingRowPressable} onPress={handleEraseAll} disabled={dataBusy} accessibilityRole="button" accessibilityLabel="Erase All Local Data">
          <View style={styles.settingTextCol}>
            <Text style={[styles.settingLabel, { color: '#D9534F' }]}>Erase All Local Data</Text>
            <Text style={[styles.settingSub, { color: theme.textMuted }]}>Irreversible wipe of all local entries, photos, and tasks</Text>
          </View>
          <Trash2 size={18} color="#D9534F" />
        </Pressable>
      </View>

      <View style={styles.aboutFooter}>
        <Text style={[styles.aboutBrand, { color: theme.text }]}>VOID</Text>
        <Text style={[styles.aboutTagline, { color: theme.textMuted }]}>Version 1.0.0 • A little space to grow.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.base,
    paddingBottom: Spacing.huge,
  },
  securityBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: Spacing.xl,
  },
  securityTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.sm,
    fontWeight: '600',
  },
  securityDesc: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    lineHeight: 18,
    marginTop: 2,
  },
  groupTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.sm,
    fontWeight: '600',
    marginBottom: Spacing.xs,
    marginLeft: 4,
  },
  settingsGroup: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: Spacing.xl,
    overflow: 'hidden',
    ...Shadows.soft,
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
    fontFamily: Typography.sans,
    fontSize: Typography.size.sm,
    fontWeight: '600',
  },
  settingSub: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    marginTop: 2,
  },
  divider: {
    height: 1,
  },
  delayBlock: {
    padding: Spacing.base,
  },
  delayRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: Spacing.md,
  },
  delayPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
  },
  delayPillText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    fontWeight: '600',
  },
  aboutFooter: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  aboutBrand: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.lg,
    fontWeight: '700',
    letterSpacing: 2,
  },
  aboutTagline: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    marginTop: 4,
  },
});
