import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, Flame, Search, X } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { HabitItem, TaskItem } from '@/constants/TasksStore';
import { SearchMatch } from '@/components/SearchMatch';
import { formatTaskDueDateDisplay } from '@/utils/date';

type SearchScope = 'all' | 'todos' | 'habits';

interface TasksSearchModalProps {
  visible: boolean;
  tasks: TaskItem[];
  habits: HabitItem[];
  onClose: () => void;
  onToggleTask: (id: string) => void;
  onToggleHabit: (id: string) => void;
  onJumpToTab: (tabIndex: 0 | 1) => void;
}

export function TasksSearchModal({
  visible,
  tasks,
  habits,
  onClose,
  onToggleTask,
  onToggleHabit,
  onJumpToTab
}: TasksSearchModalProps) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');

  const trimmed = query.trim().toLowerCase();

  const handleClose = () => {
    setQuery('');
    setScope('all');
    onClose();
  };

  const matchedTasks = useMemo(() => {
    if (!trimmed) return [];
    return tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(trimmed) ||
        t.list.toLowerCase().includes(trimmed)
    );
  }, [tasks, trimmed]);

  const matchedHabits = useMemo(() => {
    if (!trimmed) return [];
    return habits.filter(
      (h) =>
        h.name.toLowerCase().includes(trimmed) ||
        (h.category || '').toLowerCase().includes(trimmed)
    );
  }, [habits, trimmed]);

  const showTodos = (scope === 'all' || scope === 'todos') && matchedTasks.length > 0;
  const showHabits = (scope === 'all' || scope === 'habits') && matchedHabits.length > 0;
  const hasAnyResult = showTodos || showHabits;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.sheet,
            {
              paddingTop: Math.max(insets.top + 12, 20),
              paddingBottom: Math.max(insets.bottom + 12, 20)
            }
          ]}
        >
          <View style={styles.headerBar}>
            <View style={styles.searchPill}>
              <Search size={17} color="#A89E96" />
              <TextInput
                style={styles.input}
                placeholder="Search tasks or habits..."
                placeholderTextColor={Palette.obsidianTextSubtle}
                value={query}
                onChangeText={setQuery}
                returnKeyType="search"
                autoFocus
              />
              {query.length > 0 && (
                <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Clear search">
                  <X size={16} color="#968C83" />
                </Pressable>
              )}
            </View>
            <Pressable
              onPress={handleClose}
              style={styles.closeBtn}
              hitSlop={8}
              accessibilityLabel="Close search"
            >
              <X size={18} color="#E6DDD3" />
            </Pressable>
          </View>

          <View style={styles.filtersRow}>
            {(
              [
                ['all', 'All'],
                ['todos', 'To-dos'],
                ['habits', 'Habits']
              ] as const
            ).map(([key, label]) => (
              <Pressable
                key={key}
                onPress={() => setScope(key)}
                style={[styles.filterChip, scope === key && styles.filterChipActive]}
              >
                <Text style={[styles.filterText, scope === key && styles.filterTextActive]}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>

          <ScrollView
            style={styles.resultsScroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {!trimmed ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>Find a task or habit</Text>
                <Text style={styles.emptyText}>
                  Search to-dos, lists and daily habits.
                </Text>
              </View>
            ) : !hasAnyResult ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>No matches found</Text>
                <Text style={styles.emptyText}>
                  Try another word or switch filters.
                </Text>
              </View>
            ) : (
              <View>
                {showTodos && (
                  <View>
                    <Text style={styles.sectionHeader}>
                      To-dos ({matchedTasks.length})
                    </Text>
                    {matchedTasks.map((task) => {
                      const due = formatTaskDueDateDisplay(task.dueDate);
                      const time = task.time && task.time !== 'No Time' ? task.time : '';
                      const meta = [due, time, task.list].filter(Boolean).join(' · ');
                      return (
                        <Pressable
                          key={task.id}
                          style={styles.resultRow}
                          onPress={() => {
                            onJumpToTab(0);
                            handleClose();
                          }}
                        >
                          <Pressable
                            hitSlop={8}
                            onPress={(e) => {
                              e.stopPropagation();
                              onToggleTask(task.id);
                            }}
                            style={[
                              styles.checkCircle,
                              task.completed && styles.checkCircleDone
                            ]}
                            accessibilityLabel={`Toggle ${task.title}`}
                          >
                            {task.completed && <Check size={11} color="#0C0A09" strokeWidth={3} />}
                          </Pressable>

                          <View style={styles.resultBody}>
                            <SearchMatch
                              value={task.title}
                              query={query}
                              style={[
                                styles.resultTitle,
                                task.completed && styles.resultTitleDone
                              ]}
                              numberOfLines={1}
                            />
                            {meta ? (
                              <Text style={styles.resultMeta} numberOfLines={1}>
                                {meta}
                              </Text>
                            ) : null}
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                )}

                {showHabits && (
                  <View>
                    <Text style={styles.sectionHeader}>
                      Habits ({matchedHabits.length})
                    </Text>
                    {matchedHabits.map((habit) => (
                      <Pressable
                        key={habit.id}
                        style={styles.resultRow}
                        onPress={() => {
                          onJumpToTab(1);
                          handleClose();
                        }}
                      >
                        <Pressable
                          hitSlop={8}
                          onPress={(e) => {
                            e.stopPropagation();
                            onToggleHabit(habit.id);
                          }}
                          style={[
                            styles.checkCircle,
                            habit.completedToday && styles.checkCircleHabitDone
                          ]}
                          accessibilityLabel={`Toggle ${habit.name}`}
                        >
                          {habit.completedToday && (
                            <Check size={11} color="#0C0A09" strokeWidth={3} />
                          )}
                        </Pressable>

                        <View style={styles.resultBody}>
                          <SearchMatch
                            value={habit.name}
                            query={query}
                            style={[
                              styles.resultTitle,
                              habit.completedToday && styles.resultTitleDone
                            ]}
                            numberOfLines={1}
                          />
                          <Text style={styles.resultMeta} numberOfLines={1}>
                            {habit.paused ? 'Paused' : habit.frequency || 'Daily'}
                          </Text>
                        </View>

                        {habit.streak > 0 && (
                          <View style={styles.streakBadge}>
                            <Flame size={11} color={Palette.warmApricot} />
                            <Text style={styles.streakText}>{habit.streak}d</Text>
                          </View>
                        )}
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#0C0A09',
    justifyContent: 'flex-start'
  },
  sheet: {
    flex: 1,
    backgroundColor: '#0C0A09',
    paddingHorizontal: 18
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  searchPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#171310',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.22)'
  },
  input: {
    flex: 1,
    ...font('sans', '400'),
    fontSize: 14.5,
    color: '#FAF5EE',
    paddingVertical: 0
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#171310',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)'
  },
  filtersRow: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 14,
    paddingBottom: 6
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#302720',
    backgroundColor: '#171310'
  },
  filterChipActive: {
    borderColor: '#D4A373',
    backgroundColor: 'rgba(212,163,115,0.13)'
  },
  filterText: {
    ...font('sans', '500'),
    fontSize: 12,
    color: '#A89E96'
  },
  filterTextActive: {
    color: '#E1B486'
  },
  resultsScroll: {
    flex: 1,
    marginTop: 10
  },
  sectionHeader: {
    ...font('sans', '600'),
    fontSize: 12,
    color: '#8F857C',
    marginTop: 12,
    marginBottom: 6
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)'
  },
  checkCircle: {
    width: 19,
    height: 19,
    borderRadius: 9.5,
    borderWidth: 1.5,
    borderColor: 'rgba(212, 163, 115, 0.65)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  checkCircleDone: {
    backgroundColor: Palette.warmApricot,
    borderColor: Palette.warmApricot
  },
  checkCircleHabitDone: {
    backgroundColor: Palette.flowerSage,
    borderColor: Palette.flowerSage
  },
  resultBody: {
    flex: 1
  },
  resultTitle: {
    ...font('sans', '500'),
    fontSize: 14,
    color: '#FAF5EE'
  },
  resultTitleDone: {
    textDecorationLine: 'line-through',
    color: Palette.obsidianTextSubtle
  },
  resultMeta: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianTextSubtle,
    marginTop: 2
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(212, 163, 115, 0.12)'
  },
  streakText: {
    ...font('mono', '600'),
    fontSize: 10.5,
    color: Palette.warmApricot
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 26,
    paddingVertical: 58
  },
  emptyTitle: {
    ...font('serif', '600'),
    fontSize: 21,
    color: '#F5EEE5',
    marginBottom: 8
  },
  emptyText: {
    ...font('sans', '400'),
    fontSize: 13,
    lineHeight: 20,
    color: '#A89E96',
    textAlign: 'center'
  }
});
