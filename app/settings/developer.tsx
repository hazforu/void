import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { ArrowLeft, ArrowUpRight, Mail } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';

function LinkedInOutlineIcon({ size = 19, color = '#9E9389' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="5.1" cy="5.6" r="1.45" stroke={color} strokeWidth={1.35} />
      <Rect x="3.8" y="9.4" width="2.6" height="10.2" rx="0.4" stroke={color} strokeWidth={1.35} />
      <Path
        d="M9.6 9.4V19.6H12.2V14.3C12.2 12.4 13.2 11.6 14.5 11.6C15.8 11.6 16.6 12.4 16.6 14.2V19.6H19.4V13.6C19.4 10.4 17.5 9.1 15.1 9.1C13.5 9.1 12.6 9.8 12.1 10.7V9.4H9.6Z"
        stroke={color}
        strokeWidth={1.35}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function GitHubOutlineIcon({ size = 19, color = '#9E9389' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"
        stroke={color}
        strokeWidth={1.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9 18c-4.51 2-5-2-7-2"
        stroke={color}
        strokeWidth={1.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const DEVELOPER_LINKS = [
  {
    key: 'email',
    label: 'EMAIL',
    value: 'mahmoodulh722@gmail.com',
    url: 'mailto:mahmoodulh722@gmail.com?subject=VOID%20App',
    icon: <Mail size={19} color="#9E9389" strokeWidth={1.65} />,
  },
  {
    key: 'linkedin',
    label: 'LINKEDIN',
    value: 'View Profile',
    url: 'https://www.linkedin.com/in/mahmoodul-hassan-68672832b',
    icon: <LinkedInOutlineIcon size={19} color="#9E9389" />,
  },
  {
    key: 'github',
    label: 'GITHUB',
    value: 'View Profile',
    url: 'https://github.com/hazforu',
    icon: <GitHubOutlineIcon size={19} color="#9E9389" />,
  },
];

export default function DeveloperScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <View style={[styles.headerBar, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={20} color="#D6CBC0" strokeWidth={2} />
        </Pressable>
        <Text style={styles.headerTitle}>Developer</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) + 24 }
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.nameEyebrow}>MAHMOODUL HASSAN</Text>

        <View style={styles.card}>
          {DEVELOPER_LINKS.map((item, idx) => (
            <View key={item.key}>
              {idx > 0 && <View style={styles.divider} />}
              <Pressable
                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                onPress={() => {
                  Linking.openURL(item.url).catch(() => {});
                }}
                accessibilityRole="link"
                accessibilityLabel={`${item.label} ${item.value}`}
              >
                <View style={styles.iconSlot}>{item.icon}</View>
                <View style={styles.textCol}>
                  <Text style={styles.rowLabel}>{item.label}</Text>
                  <Text style={styles.rowValue} numberOfLines={1}>
                    {item.value}
                  </Text>
                </View>
                <ArrowUpRight size={16} color="#766D64" strokeWidth={1.8} />
              </Pressable>
            </View>
          ))}
        </View>

        <Text style={styles.versionFooter}>VOID v1.1.0</Text>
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
    paddingHorizontal: 18,
    paddingBottom: 14,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...font('serif', '600'),
    fontSize: 18,
    color: Palette.obsidianText,
  },
  headerSpacer: {
    width: 36,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  nameEyebrow: {
    ...font('sans', '600'),
    fontSize: 11.5,
    letterSpacing: 1.5,
    color: '#8E837A',
    marginBottom: 12,
    marginLeft: 2,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    backgroundColor: Palette.obsidianSurface,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  rowPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  iconSlot: {
    width: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  textCol: {
    flex: 1,
    marginRight: 12,
  },
  rowLabel: {
    ...font('sans', '500'),
    fontSize: 10.5,
    letterSpacing: 0.9,
    color: '#82776E',
    marginBottom: 3,
  },
  rowValue: {
    ...font('sans', '500'),
    fontSize: 14.5,
    color: Palette.obsidianText,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginHorizontal: 16,
  },
  versionFooter: {
    ...font('sans', '400'),
    fontSize: 12,
    color: '#6E655E',
    textAlign: 'center',
    marginTop: 28,
  },
});
