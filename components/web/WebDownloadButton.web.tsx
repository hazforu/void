import { ChevronRight, Download, X } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';

const DOWNLOADS_PATH = '/downloads/';
const DISMISS_KEY = 'void_hide_dl_banner';

function isBannerDismissed(): boolean {
  try {
    return typeof window !== 'undefined' && window.sessionStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

function dismissBannerStorage() {
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(DISMISS_KEY, '1');
    }
  } catch {}
}

function openDownloadsPage() {
  if (typeof window !== 'undefined') {
    window.location.assign(DOWNLOADS_PATH);
  }
}

export function WebDownloadButton() {
  const { width } = useWindowDimensions();

  if (width < 780) {
    return null;
  }

  return (
    <Pressable
      onPress={openDownloadsPage}
      accessibilityRole="link"
      accessibilityLabel="Download VOID for Android"
      style={({ hovered, pressed }: any) => [
        styles.floatingPill,
        hovered && styles.floatingPillHover,
        pressed && styles.floatingPillPressed,
      ]}
    >
      <View style={styles.floatingIconWrap}>
        <Download size={16} color={Palette.obsidianBg} strokeWidth={2.2} />
      </View>
      <View>
        <Text style={styles.floatingTitle}>Download APK</Text>
        <Text style={styles.floatingSub}>All versions</Text>
      </View>
    </Pressable>
  );
}

export function WebDownloadMobileBanner() {
  const { width } = useWindowDimensions();
  const [dismissed, setDismissed] = useState(isBannerDismissed);

  if (width >= 780 || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    dismissBannerStorage();
  };

  return (
    <View style={styles.mobileBanner}>
      <View style={styles.mobileBannerLeft}>
        <View style={styles.mobileBannerIcon}>
          <Download size={13} color={Palette.warmApricot} strokeWidth={2.2} />
        </View>
        <Text style={styles.mobileBannerTitle} numberOfLines={1}>
          VOID for Android
        </Text>
      </View>

      <View style={styles.mobileBannerRight}>
        <Pressable
          onPress={openDownloadsPage}
          accessibilityRole="link"
          accessibilityLabel="Download VOID Android APK"
          style={({ pressed }) => [styles.mobileBannerCta, pressed && styles.floatingPillPressed]}
        >
          <Text style={styles.mobileBannerCtaText}>Get APK</Text>
        </Pressable>
        <Pressable
          onPress={handleDismiss}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Dismiss download banner"
          style={styles.mobileBannerClose}
        >
          <X size={15} color={Palette.obsidianTextMuted} strokeWidth={2} />
        </Pressable>
      </View>
    </View>
  );
}

export function WebDownloadSettingsRow() {
  return (
    <>
      <Text style={styles.groupEyebrow}>ANDROID APP</Text>
      <View style={styles.settingsGroup}>
        <Pressable
          style={({ pressed }) => [styles.settingRow, pressed && styles.rowPressed]}
          onPress={openDownloadsPage}
          accessibilityRole="link"
          accessibilityLabel="Download Android APK and view all versions"
        >
          <View style={styles.rowIconWrap}>
            <Download size={15} color={Palette.warmApricot} strokeWidth={1.9} />
          </View>
          <View style={styles.rowTextWrap}>
            <Text style={styles.rowTitle}>Download Android App</Text>
            <Text style={styles.rowSub}>Latest APK & previous versions</Text>
          </View>
          <ChevronRight size={16} color="#7A7068" />
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  floatingPill: {
    position: 'fixed' as any,
    right: 24,
    bottom: 24,
    zIndex: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingLeft: 10,
    paddingRight: 16,
    borderRadius: 16,
    backgroundColor: '#1B1511',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.38)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    cursor: 'pointer' as any,
  },
  floatingPillHover: {
    borderColor: 'rgba(212, 163, 115, 0.65)',
    backgroundColor: '#241C16',
  },
  floatingPillPressed: {
    transform: [{ scale: 0.98 }],
  },
  floatingIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Palette.warmApricot,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingTitle: {
    ...font('sans', '600'),
    fontSize: 13.5,
    color: Palette.obsidianText,
    lineHeight: 16,
  },
  floatingSub: {
    ...font('sans', '400'),
    fontSize: 11.5,
    color: Palette.obsidianTextMuted,
    lineHeight: 14,
    marginTop: 1,
  },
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
  mobileBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: '#16110D',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212, 163, 115, 0.2)',
  },
  mobileBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  mobileBannerIcon: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: 'rgba(212, 163, 115, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileBannerTitle: {
    ...font('sans', '500'),
    fontSize: 13,
    color: Palette.obsidianText,
  },
  mobileBannerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mobileBannerCta: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: Palette.warmApricot,
    cursor: 'pointer' as any,
  },
  mobileBannerCtaText: {
    ...font('sans', '600'),
    fontSize: 12,
    color: Palette.obsidianBg,
  },
  mobileBannerClose: {
    padding: 2,
    cursor: 'pointer' as any,
  },
});
