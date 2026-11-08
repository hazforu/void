import React, { useState } from 'react';
import { 
  StyleSheet, 
  ScrollView, 
  View, 
  Text, 
  Pressable 
} from 'react-native';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  Sprout 
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

type FilterType = 'today' | 'upcoming' | 'all' | 'completed';

export default function TasksScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const [activeFilter, setActiveFilter] = useState<FilterType>('today');

  const [tasks, setTasks] = useState([
    {
      id: '1',
      title: 'Take 5 minutes for "The Pause"',
      description: 'Check in with how I am feeling without any expectation to fix anything.',
      completed: false,
      priority: 'high',
      dueDate: 'Today',
      category: 'Self-Care',
    },
    {
      id: '2',
      title: 'Water the plants & notice the morning light',
      description: null,
      completed: false,
      priority: 'normal',
      dueDate: 'Today',
      category: 'Everyday',
    },
    {
      id: '3',
      title: 'Draft a short poem in Creative Studio',
      description: 'About the rain or old quiet memories.',
      completed: true,
      priority: 'normal',
      dueDate: 'Yesterday',
      category: 'Creative',
    },
  ]);

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const filteredTasks = tasks.filter(t => {
    if (activeFilter === 'today') return !t.completed && t.dueDate === 'Today';
    if (activeFilter === 'completed') return t.completed;
    if (activeFilter === 'upcoming') return !t.completed;
    return true;
  });

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.gardenEncourageBanner, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
        <Sprout size={18} color={Palette.leafGreen} />
        <Text style={[styles.gardenEncourageText, { color: theme.text }]}>
          Completing tasks gently nurtures your Bloom Garden. Undoing never penalizes you.
        </Text>
      </View>

      <View style={styles.filterRow}>
        {(['today', 'upcoming', 'all', 'completed'] as FilterType[]).map((tab) => (
          <Pressable
            key={tab}
            style={[
              styles.filterChip,
              activeFilter === tab 
                ? { backgroundColor: theme.primary, borderColor: theme.primary }
                : { backgroundColor: theme.surface, borderColor: theme.border }
            ]}
            onPress={() => setActiveFilter(tab)}
          >
            <Text style={[
              styles.filterText,
              { color: activeFilter === tab ? '#FFFFFF' : theme.textMuted }
            ]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.taskListContainer}>
        {filteredTasks.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>Nothing urgent here.</Text>
            <Text style={[styles.emptyDesc, { color: theme.textMuted }]}>
              Enjoy the open space, or add something when you are ready.
            </Text>
          </View>
        ) : (
          filteredTasks.map((task) => (
            <Pressable
              key={task.id}
              style={[
                styles.taskCard,
                { backgroundColor: theme.surface, borderColor: theme.border }
              ]}
              onPress={() => toggleTask(task.id)}
            >
              <Pressable 
                onPress={() => toggleTask(task.id)}
                style={styles.checkboxTouch}
              >
                {task.completed ? (
                  <CheckCircle2 size={22} color={Palette.sageGreen} />
                ) : (
                  <Circle size={22} color={theme.border} />
                )}
              </Pressable>

              <View style={styles.taskTextCol}>
                <Text style={[
                  styles.taskTitle,
                  { color: task.completed ? theme.textMuted : theme.text },
                  task.completed && styles.taskCompletedTitle
                ]}>
                  {task.title}
                </Text>
                {task.description && (
                  <Text style={[styles.taskDesc, { color: theme.textMuted }]} numberOfLines={2}>
                    {task.description}
                  </Text>
                )}

                <View style={styles.taskMetaRow}>
                  <View style={styles.metaItem}>
                    <Clock size={11} color={theme.textMuted} />
                    <Text style={[styles.metaText, { color: theme.textMuted }]}>{task.dueDate}</Text>
                  </View>
                  <View style={[styles.categoryBadge, { backgroundColor: theme.surfaceSubtle }]}>
                    <Text style={[styles.categoryText, { color: theme.textMuted }]}>{task.category}</Text>
                  </View>
                </View>
              </View>
            </Pressable>
          ))
        )}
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
  gardenEncourageBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    marginBottom: Spacing.base,
  },
  gardenEncourageText: {
    flex: 1,
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    lineHeight: 18,
  },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginBottom: Spacing.base,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  filterText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    fontWeight: '600',
  },
  taskListContainer: {
    gap: Spacing.sm,
  },
  taskCard: {
    flexDirection: 'row',
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: 'flex-start',
    ...Shadows.soft,
  },
  checkboxTouch: {
    paddingRight: Spacing.sm,
    paddingTop: 2,
  },
  taskTextCol: {
    flex: 1,
  },
  taskTitle: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.sm,
    fontWeight: '600',
    lineHeight: 20,
  },
  taskCompletedTitle: {
    textDecorationLine: 'line-through',
    opacity: 0.7,
  },
  taskDesc: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    lineHeight: 18,
    marginTop: 2,
  },
  taskMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontFamily: Typography.sans,
    fontSize: 11,
  },
  categoryBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  categoryText: {
    fontFamily: Typography.sans,
    fontSize: 10,
    fontWeight: '500',
  },
  emptyContainer: {
    paddingVertical: Spacing.huge,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.base,
    fontWeight: '600',
  },
  emptyDesc: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    marginTop: 4,
    textAlign: 'center',
  },
});
