import React, { useState } from 'react';
import { StyleSheet, ScrollView, View, Text, Switch, Pressable } from 'react-native';
import { 
  Lock, 
  Download, 
  Trash2 
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const [appLockEnabled, setAppLockEnabled] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [gentleReminders, setGentleReminders] = useState(false);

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
            All journals, thoughts, and reflections are saved only to your local SQLite database.
          </Text>
        </View>
      </View>

      <Text style={[styles.groupTitle, { color: theme.text }]}>Privacy & Security</Text>
      <View style={[styles.settingsGroup, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.settingRow}>
          <View style={styles.settingTextCol}>
            <Text style={[styles.settingLabel, { color: theme.text }]}>Biometric App Lock</Text>
            <Text style={[styles.settingSub, { color: theme.textMuted }]}>Require FaceID or fingerprint upon launch</Text>
          </View>
          <Switch 
            value={appLockEnabled} 
            onValueChange={setAppLockEnabled}
            trackColor={{ false: theme.border, true: Palette.deepPlum }}
          />
        </View>

        <View style={[styles.divider, { backgroundColor: theme.borderSubtle }]} />

        <Pressable style={styles.settingRowPressable} onPress={() => {}}>
          <View style={styles.settingTextCol}>
            <Text style={[styles.settingLabel, { color: theme.text }]}>Export All Personal Data</Text>
            <Text style={[styles.settingSub, { color: theme.textMuted }]}>Download JSON archive of all entries & tasks</Text>
          </View>
          <Download size={18} color={theme.textMuted} />
        </Pressable>
      </View>

      <Text style={[styles.groupTitle, { color: theme.text }]}>Experience & Accessibility</Text>
      <View style={[styles.settingsGroup, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.settingRow}>
          <View style={styles.settingTextCol}>
            <Text style={[styles.settingLabel, { color: theme.text }]}>Reduced Motion</Text>
            <Text style={[styles.settingSub, { color: theme.textMuted }]}>Disable garden animations and sway effects</Text>
          </View>
          <Switch 
            value={reducedMotion} 
            onValueChange={setReducedMotion}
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
            value={gentleReminders} 
            onValueChange={setGentleReminders}
            trackColor={{ false: theme.border, true: Palette.deepPlum }}
          />
        </View>
      </View>

      <Text style={[styles.groupTitle, { color: '#D9534F' }]}>Danger Zone</Text>
      <View style={[styles.settingsGroup, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Pressable style={styles.settingRowPressable} onPress={() => {}}>
          <View style={styles.settingTextCol}>
            <Text style={[styles.settingLabel, { color: '#D9534F' }]}>Erase All Local Data</Text>
            <Text style={[styles.settingSub, { color: theme.textMuted }]}>Irreversible wipe of all SQLite tables on this device</Text>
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
