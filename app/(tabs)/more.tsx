import React from 'react';
import { 
  StyleSheet, 
  ScrollView, 
  View, 
  Text, 
  Pressable 
} from 'react-native';
import { useRouter } from 'expo-router';
import { 
  FileText, 
  Sparkles, 
  Feather, 
  Settings as SettingsIcon, 
  ArrowRight,
  Shield,
  HeartHandshake
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

export default function MoreScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const spaces = [
    {
      id: 'thought-dump',
      title: 'Thought Dump',
      description: 'A distraction-free canvas to pour thoughts out without titles, rules, or formatting.',
      icon: Sparkles,
      iconBg: Palette.dustyRoseLight,
      iconColor: Palette.dustyRose,
      route: '/notes/thought-dump',
    },
    {
      id: 'notes',
      title: 'Private Notes',
      description: 'Flexible capture for everyday thoughts, ideas, lists, and pinned snippets.',
      icon: FileText,
      iconBg: Palette.softCream,
      iconColor: Palette.deepPlum,
      route: '/notes',
    },
    {
      id: 'create',
      title: 'Creative Writing Studio',
      description: 'Dedicated sanctuary for poetry, short stories, drafts, and collected favorite lines.',
      icon: Feather,
      iconBg: '#F3EAF8',
      iconColor: '#7C5295',
      route: '/create',
    },
    {
      id: 'discover',
      title: 'Mental Health Awareness',
      description: 'Evidence-grounded, offline educational library with compassionate context and no clinical labels.',
      icon: HeartHandshake,
      iconBg: Palette.sageGreenLight,
      iconColor: Palette.leafGreen,
      route: '/discover',
    },
    {
      id: 'settings',
      title: 'Settings & Privacy',
      description: 'App lock, biometric protection, local data backup/export, and appearance themes.',
      icon: SettingsIcon,
      iconBg: '#F0ECE8',
      iconColor: theme.text,
      route: '/settings',
    },
  ];

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerBox}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Dedicated Spaces</Text>
        <Text style={[styles.headerDesc, { color: theme.textMuted }]}>
          Every tool has its own room. Nothing is mixed together or judged.
        </Text>
      </View>

      <View style={styles.spacesList}>
        {spaces.map((space) => {
          const Icon = space.icon;
          return (
            <Pressable
              key={space.id}
              style={[
                styles.spaceCard,
                { backgroundColor: theme.surface, borderColor: theme.border }
              ]}
              onPress={() => router.push(space.route as any)}
            >
              <View style={[styles.spaceIconBox, { backgroundColor: space.iconBg }]}>
                <Icon size={22} color={space.iconColor} />
              </View>

              <View style={styles.spaceContent}>
                <Text style={[styles.spaceTitle, { color: theme.text }]}>{space.title}</Text>
                <Text style={[styles.spaceDesc, { color: theme.textMuted }]}>
                  {space.description}
                </Text>
              </View>

              <ArrowRight size={18} color={theme.textMuted} style={styles.arrow} />
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.assuranceCard, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
        <Shield size={16} color={Palette.sageGreen} />
        <Text style={[styles.assuranceText, { color: theme.textMuted }]}>
          VOID is 100% local-first. Your private entries remain securely on your device.
        </Text>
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
  headerBox: {
    marginBottom: Spacing.lg,
  },
  headerTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.xl,
    fontWeight: '700',
  },
  headerDesc: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    marginTop: 4,
  },
  spacesList: {
    gap: Spacing.md,
  },
  spaceCard: {
    flexDirection: 'row',
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    ...Shadows.soft,
  },
  spaceIconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spaceContent: {
    flex: 1,
    marginLeft: Spacing.md,
    marginRight: Spacing.sm,
  },
  spaceTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.base,
    fontWeight: '600',
  },
  spaceDesc: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    lineHeight: 18,
    marginTop: 2,
  },
  arrow: {
    opacity: 0.6,
  },
  assuranceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    marginTop: Spacing.xl,
  },
  assuranceText: {
    flex: 1,
    fontFamily: Typography.sans,
    fontSize: 11,
    lineHeight: 16,
  },
});
