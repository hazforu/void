import React from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { 
  Sparkles, 
  BookOpen, 
  CheckCircle2, 
  FileText, 
  Feather, 
  X 
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

export default function QuickAddModal() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const actions = [
    {
      title: 'Thought Dump',
      subtitle: 'Pour out your thoughts freely with zero pressure',
      icon: Sparkles,
      iconColor: Palette.dustyRose,
      bgColor: Palette.dustyRoseLight,
      onPress: () => {
        router.dismiss();
        router.push('/notes/thought-dump' as any);
      },
    },
    {
      title: 'Daily Journal',
      subtitle: 'Dated personal reflection or gratitude',
      icon: BookOpen,
      iconColor: Palette.sageGreen,
      bgColor: Palette.sageGreenLight,
      onPress: () => {
        router.dismiss();
        router.push('/journal' as any);
      },
    },
    {
      title: 'Add Task',
      subtitle: 'Gentle step or to-do for your day',
      icon: CheckCircle2,
      iconColor: Palette.deepPlum,
      bgColor: Palette.softCream,
      onPress: () => {
        router.dismiss();
        router.push('/tasks' as any);
      },
    },
    {
      title: 'Quick Note',
      subtitle: 'Keep a thought, link, or snippet saved',
      icon: FileText,
      iconColor: '#7C5295',
      bgColor: '#F2EBF9',
      onPress: () => {
        router.dismiss();
        router.push('/notes' as any);
      },
    },
    {
      title: 'Creative Piece',
      subtitle: 'Write a poem, story, or freeform draft',
      icon: Feather,
      iconColor: Palette.sunGold,
      bgColor: '#FFF8E8',
      onPress: () => {
        router.dismiss();
        router.push('/create' as any);
      },
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>What would you like to create?</Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            Choose where your mind wants to go right now.
          </Text>
        </View>
        <Pressable 
          style={[styles.closeButton, { backgroundColor: theme.surfaceSubtle }]}
          onPress={() => router.dismiss()}
        >
          <X size={18} color={theme.text} />
        </Pressable>
      </View>

      <View style={styles.actionsList}>
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <Pressable
              key={act.title}
              style={[styles.actionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
              onPress={act.onPress}
            >
              <View style={[styles.iconWrapper, { backgroundColor: act.bgColor }]}>
                <Icon size={22} color={act.iconColor} />
              </View>
              <View style={styles.actionText}>
                <Text style={[styles.actionTitle, { color: theme.text }]}>{act.title}</Text>
                <Text style={[styles.actionSubtitle, { color: theme.textMuted }]}>
                  {act.subtitle}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xl,
    paddingTop: Spacing.sm,
  },
  title: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.lg,
    fontWeight: '700',
  },
  subtitle: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    marginTop: 4,
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsList: {
    gap: Spacing.md,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    ...Shadows.soft,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  actionTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.base,
    fontWeight: '600',
  },
  actionSubtitle: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    marginTop: 2,
  },
});
