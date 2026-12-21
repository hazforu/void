import { ChevronRight, Download } from 'lucide-react-native';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';

const RAW_URL = (process.env.EXPO_PUBLIC_DOWNLOADS_URL || '').trim();
const DOWNLOADS_URL = RAW_URL.startsWith('https://') ? RAW_URL : '';

export function WebDownloadButton() {
  return null;
}

export function WebDownloadMobileBanner() {
  return null;
}

export function WebDownloadSettingsRow() {
  if (!DOWNLOADS_URL) {
    return null;
  }

  const handleOpen = () => {
    Linking.openURL(DOWNLOADS_URL).catch(() => {});
  };

  return (
    <>
      <Text style={styles.groupEyebrow}>UPDATES</Text>
      <View style={styles.settingsGroup}>
        <Pressable
          style={({ pressed }) => [styles.settingRow, pressed && styles.rowPressed]}
          onPress={handleOpen}
          accessibilityRole="link"
          accessibilityLabel="Check for updates and download other versions"
        >
          <View style={styles.rowIconWrap}>
            <Download size={15} color={Palette.warmApricot} strokeWidth={1.9} />
          </View>
          <View style={styles.rowTextWrap}>
            <Text style={styles.rowTitle}>Updates & versions</Text>
            <Text style={styles.rowSub}>Latest APK & previous releases</Text>
          </View>
          <ChevronRight size={16} color="#7A7068" />
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  groupEyebrow: {
    ...font('sans', '600'),
    fontSize: 11,
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4,
    color: '#82776E',
  },
  settingsGroup: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    backgroundColor: Palette.obsidianSurface,
    marginBottom: 20,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  rowPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  rowIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowTextWrap: {
    flex: 1,
    marginRight: 8,
  },
  rowTitle: {
    ...font('sans', '600'),
    fontSize: 14.5,
    color: Palette.obsidianText,
  },
  rowSub: {
    ...font('sans', '400'),
    fontSize: 12.5,
    color: '#8F857C',
    marginTop: 1,
  },
});
