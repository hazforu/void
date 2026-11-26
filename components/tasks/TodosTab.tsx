import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  Pressable,
  TextInput,
  Image
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Check,
  CheckCircle2,
  Calendar as CalendarIcon,
  ChevronRight,
  Folder,
  Plus,
  Trash2
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { useScale } from '@/constants/Responsive';
import { TaskItem } from '@/constants/TasksStore';
import { PullableBottomSheet } from '@/components/PullableBottomSheet';
import {
  formatLocalDate,
  formatTaskDueDateDisplay,
  getNextRescheduleDate,
  isTaskDueToday,
  isTaskOverdue
} from '@/utils/date';

export type SecondaryFilter = 'today' | 'upcoming' | 'done';

export interface TodosTabProps {
  tasks: TaskItem[];
  toggleTask: (id: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  updateTask: (id: string, updates: Partial<TaskItem>) => void;
  deleteTask: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  showSearchModal: boolean;
  setShowSearchModal: (visible: boolean) => void;
}

export function TodosTab({
  tasks,
  toggleTask,
  toggleSubtask,
  updateTask,
  deleteTask,
  searchQuery,
  setSearchQuery,
  showSearchModal,
  setShowSearchModal
}: TodosTabProps) {
  const insets = useSafeAreaInsets();
  const { sc, fs } = useScale();

  const [activeFilter, setActiveFilter] = useState<SecondaryFilter>('today');
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null);
  const [detailSubtaskInput, setDetailSubtaskInput] = useState('');
  const [isCarriedOverOpen, setIsCarriedOverOpen] = useState(false);

  const todayDateStr = formatLocalDate(new Date());

  const uniqueLists = useMemo(() => {
    const set = new Set<string>();
    tasks.forEach((t) => {
      if (t.list) set.add(t.list);
    });
    return Array.from(set);
  }, [tasks]);

  const showListName = uniqueLists.length > 1;

  const isTodayItem = (t: TaskItem) =>
    t.completed
      ? !!t.completedAt && formatLocalDate(new Date(t.completedAt)) === todayDateStr
      : isTaskDueToday(t.dueDate, todayDateStr);

  const todayTasks = useMemo(() => tasks.filter(isTodayItem), [tasks, todayDateStr]);
  const completedTodayCount = useMemo(() => todayTasks.filter((t) => t.completed).length, [todayTasks]);
  const totalTodayCount = todayTasks.length;
  const progressRatio = totalTodayCount > 0 ? completedTodayCount / totalTodayCount : 0;

  const overdueTasks = useMemo(() => {
    return tasks.filter((t) => isTaskOverdue(t.dueDate, t.completed, todayDateStr));
  }, [tasks, todayDateStr]);

  const filteredTasks = useMemo(() => {
    let list = tasks;
    if (activeFilter === 'today') {
      list = tasks.filter(isTodayItem);
    } else if (activeFilter === 'upcoming') {
      list = tasks.filter((t) => !isTaskDueToday(t.dueDate, todayDateStr) && !isTaskOverdue(t.dueDate, t.completed, todayDateStr) && !t.completed);
    } else if (activeFilter === 'done') {
      list = tasks.filter((t) => t.completed);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((t) => t.title.toLowerCase().includes(q) || t.list.toLowerCase().includes(q));
    }
    return list;
  }, [tasks, activeFilter, searchQuery, todayDateStr]);

  const groupedUpcoming = useMemo(() => {
    if (activeFilter !== 'upcoming') return [];
    const groups: { dateTitle: string; items: TaskItem[] }[] = [];
    const sorted = [...filteredTasks].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    sorted.forEach((task) => {
      const title = formatTaskDueDateDisplay(task.dueDate) || 'Upcoming';
      let g = groups.find((grp) => grp.dateTitle === title);
      if (!g) {
        g = { dateTitle: title, items: [] };
        groups.push(g);
      }
      g.items.push(task);
    });
    return groups;
  }, [activeFilter, filteredTasks]);

  const handleAddDetailSubtask = () => {
    if (!detailSubtaskInput.trim() || !selectedTask) return;
    const newSt = {
      id: `st_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      text: detailSubtaskInput.trim(),
      done: false
    };
    const updated = [...(selectedTask.subtasks || []), newSt];
    updateTask(selectedTask.id, { subtasks: updated });
    setSelectedTask((prev) => (prev ? { ...prev, subtasks: updated } : null));
    setDetailSubtaskInput('');
  };

  const activeSelectedTask = useMemo(() => {
    if (!selectedTask) return null;
    return tasks.find((t) => t.id === selectedTask.id) || selectedTask;
  }, [tasks, selectedTask]);

  return (
    <View style={styles.tabContentContainer}>
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.secondaryFilterRow}>
          <View style={styles.pillsGroup}>
            <Pressable
              style={[styles.filterPill, activeFilter === 'today' ? styles.filterPillActive : null]}
              onPress={() => setActiveFilter('today')}
              accessibilityLabel="Today filter"
            >
              <Text
                style={[
                  styles.filterPillText,
                  activeFilter === 'today' ? styles.filterPillTextActive : null,
                  { fontSize: fs(12) }
                ]}
              >
                Today
              </Text>
            </Pressable>

            <Pressable
              style={[styles.filterPill, activeFilter === 'upcoming' ? styles.filterPillActive : null]}
              onPress={() => setActiveFilter('upcoming')}
              accessibilityLabel="Upcoming filter"
            >
              <Text
                style={[
                  styles.filterPillText,
                  activeFilter === 'upcoming' ? styles.filterPillTextActive : null,
                  { fontSize: fs(12) }
                ]}
              >
                Upcoming
              </Text>
            </Pressable>

            <Pressable
              style={[styles.filterPill, activeFilter === 'done' ? styles.filterPillActive : null]}
              onPress={() => setActiveFilter('done')}
              accessibilityLabel="Done filter"
            >
              <Text
                style={[
                  styles.filterPillText,
                  activeFilter === 'done' ? styles.filterPillTextActive : null,
                  { fontSize: fs(12) }
                ]}
              >
                Done
              </Text>
            </Pressable>
          </View>

          <Text style={[styles.progressCounterText, { fontSize: fs(12) }]}>
            {completedTodayCount} / {totalTodayCount} done
          </Text>
        </View>

        {activeFilter === 'today' && totalTodayCount > 0 && (
          <View style={styles.progressLineTrack}>
            <View style={[styles.progressLineFill, { width: `${progressRatio * 100}%` }]} />
          </View>
        )}

        {activeFilter === 'today' && overdueTasks.length > 0 && (
          <View style={styles.carriedOverWrapper}>
            <Pressable
              style={styles.carriedOverHeader}
              onPress={() => setIsCarriedOverOpen((prev) => !prev)}
              accessibilityLabel={`Carried over tasks, ${overdueTasks.length} items`}
            >
              <View style={styles.carriedOverHeaderLeft}>
                <ChevronRight
                  size={sc(14)}
                  color={Palette.obsidianTextMuted}
                  style={isCarriedOverOpen ? { transform: [{ rotate: '90deg' }] } : undefined}
                />
                <Text style={[styles.carriedOverTitle, { fontSize: fs(12.5) }]}>
                  Carried over
                </Text>
                <View style={styles.carriedOverBadge}>
                  <Text style={[styles.carriedOverBadgeText, { fontSize: fs(11) }]}>
                    {overdueTasks.length}
                  </Text>
                </View>
              </View>

              <Pressable
                style={styles.carriedOverQuickAction}
                onPress={() => {
                  overdueTasks.forEach((t) => updateTask(t.id, { dueDate: todayDateStr }));
                }}
                accessibilityLabel="Move all overdue tasks to today"
              >
                <Text style={[styles.carriedOverQuickActionText, { fontSize: fs(11) }]}>
                  Move all to today
                </Text>
              </Pressable>
            </Pressable>

            {isCarriedOverOpen && (
              <View style={[styles.taskContainerCard, { marginTop: 8 }]}>
                {overdueTasks.map((task, idx) => (
                  <View key={task.id}>
                    {idx > 0 && <View style={styles.taskRowDivider} />}
                    <View style={styles.carriedOverItemRow}>
                      <Pressable
                        style={[
                          styles.taskCheckbox,
                          task.completed ? styles.taskCheckboxCompleted : styles.taskCheckboxIncomplete
                        ]}
                        onPress={() => toggleTask(task.id)}
                        accessibilityLabel="Toggle task completion"
                      >
                        {task.completed && <Check size={sc(12)} color="#0C0A09" strokeWidth={3} />}
                      </Pressable>

                      <Pressable
                        style={{ flex: 1 }}
                        onPress={() => setSelectedTask(task)}
                        accessibilityLabel={task.title}
                      >
                        <Text
                          style={[
                            styles.taskTitleText,
                            task.completed ? styles.taskTitleCompleted : null,
                            { fontSize: fs(14.5) }
                          ]}
                        >
                          {task.title}
                        </Text>
                        <Text style={[styles.taskMetaText, { fontSize: fs(11) }]}>
                          {showListName && task.list ? `${task.list.toUpperCase()} · ` : ''}
                          {formatTaskDueDateDisplay(task.dueDate)}
                          {task.reminder !== 'None' ? ` · ${task.reminder}` : ''}
                          {task.subtasks.length > 0
                            ? ` · ${task.subtasks.filter((s) => s.done).length}/${task.subtasks.length}`
                            : ''}
                        </Text>
                      </Pressable>

                      <View style={styles.carriedOverItemActions}>
                        <Pressable
                          style={styles.carriedOverActionBtn}
                          onPress={() => updateTask(task.id, { dueDate: 'Today' })}
                          accessibilityLabel="Move to today"
                        >
                          <Text style={[styles.carriedOverActionBtnText, { fontSize: fs(11) }]}>Today</Text>
                        </Pressable>
                        <Pressable
                          style={styles.carriedOverIconBtn}
                          onPress={() => deleteTask(task.id)}
                          accessibilityLabel="Delete task"
                        >
                          <Trash2 size={sc(14)} color={Palette.destructiveText} />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {activeFilter === 'upcoming' ? (
          groupedUpcoming.map((group) => (
            <View key={group.dateTitle} style={styles.upcomingGroupWrapper}>
              <Text style={[styles.upcomingGroupHeader, { fontSize: fs(11) }]}>
                {group.dateTitle.toUpperCase()}
              </Text>
              <View style={styles.taskContainerCard}>
                {group.items.map((task, idx) => (
                  <View key={task.id}>
                    {idx > 0 && <View style={styles.taskRowDivider} />}
                    <Pressable
                      style={styles.taskItemRow}
                      onPress={() => setSelectedTask(task)}
                      accessibilityLabel={task.title}
                    >
                      <Pressable
                        style={[
                          styles.taskCheckbox,
                          task.completed ? styles.taskCheckboxCompleted : styles.taskCheckboxIncomplete
                        ]}
                        onPress={() => toggleTask(task.id)}
                        accessibilityLabel="Toggle task completion"
                      >
                        {task.completed && <Check size={sc(12)} color="#0C0A09" strokeWidth={3} />}
                      </Pressable>

                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            styles.taskTitleText,
                            task.completed ? styles.taskTitleCompleted : null,
                            { fontSize: fs(14.5) }
                          ]}
                        >
                          {task.title}
                        </Text>
                        <Text style={[styles.taskMetaText, { fontSize: fs(11) }]}>
                          {showListName && task.list ? `${task.list.toUpperCase()} · ` : ''}
                          {formatTaskDueDateDisplay(task.dueDate)}
                          {task.reminder !== 'None' ? ` · ${task.reminder}` : ''}
                          {task.subtasks.length > 0
                            ? ` · ${task.subtasks.filter((s) => s.done).length}/${task.subtasks.length}`
                            : ''}
                        </Text>
                      </View>
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>
          ))
        ) : (
          <View style={styles.taskContainerCard}>
            {filteredTasks.map((task, idx) => (
              <View key={task.id}>
                {idx > 0 && <View style={styles.taskRowDivider} />}
                <Pressable
                  style={styles.taskItemRow}
                  onPress={() => setSelectedTask(task)}
                  accessibilityLabel={task.title}
                >
                  <Pressable
                    style={[
                      styles.taskCheckbox,
                      task.completed ? styles.taskCheckboxCompleted : styles.taskCheckboxIncomplete
                    ]}
                    onPress={() => toggleTask(task.id)}
                    accessibilityLabel="Toggle task completion"
                  >
                    {task.completed && <Check size={sc(12)} color="#0C0A09" strokeWidth={3} />}
                  </Pressable>

                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.taskTitleText,
                        task.completed ? styles.taskTitleCompleted : null,
                        { fontSize: fs(14.5) }
                      ]}
                    >
                      {task.title}
                    </Text>
                    <Text style={[styles.taskMetaText, { fontSize: fs(11) }]}>
                      {showListName && task.list ? `${task.list.toUpperCase()} · ` : ''}
                      {formatTaskDueDateDisplay(task.dueDate)}
                      {task.reminder !== 'None' ? ` · ${task.reminder}` : ''}
                      {task.subtasks.length > 0
                        ? ` · ${task.subtasks.filter((s) => s.done).length}/${task.subtasks.length}`
                        : ''}
                    </Text>
                  </View>
                </Pressable>
              </View>
            ))}
          </View>
        )}

        {filteredTasks.length === 0 && (
          <View style={styles.emptyListPlaceholder}>
            <Text style={[styles.emptyListText, { fontSize: fs(13) }]}>
              {activeFilter === 'done'
                ? 'No completed tasks yet.'
                : activeFilter === 'upcoming'
                ? 'No upcoming tasks scheduled.'
                : 'All caught up for today.'}
            </Text>
          </View>
        )}
      </ScrollView>

      <View
        pointerEvents="none"
        style={styles.fixedTodoIllustrationWrapper}
      >
        <Image
          source={require('@/assets/illustration/todoillustration.webp')}
          style={styles.fixedTodoIllustration}
          resizeMode="cover"
        />
      </View>

      <PullableBottomSheet
        visible={!!activeSelectedTask}
        onClose={() => setSelectedTask(null)}
      >
        {activeSelectedTask && (
          <>
            <Text style={[styles.sheetHeading, { fontSize: fs(18) }]}>{activeSelectedTask.title}</Text>
            <Text style={[styles.sheetSubheading, { fontSize: fs(12) }]}>
              {showListName && activeSelectedTask.list ? `${activeSelectedTask.list.toUpperCase()} · ` : ''}
              {formatTaskDueDateDisplay(activeSelectedTask.dueDate)}
            </Text>

            <View style={styles.taskDetailSubtasksBox}>
              <Text style={[styles.fieldSubLabel, { fontSize: fs(11) }]}>SUBTASKS</Text>
              {(activeSelectedTask.subtasks || []).map((st) => (
                <Pressable
                  key={st.id}
                  style={styles.subtaskCheckRow}
                  onPress={() => {
                    toggleSubtask(activeSelectedTask.id, st.id);
                    setSelectedTask((prev) =>
                      prev
                        ? {
                            ...prev,
                            subtasks: prev.subtasks.map((s) =>
                              s.id === st.id ? { ...s, done: !s.done } : s
                            )
                          }
                        : null
                    );
                  }}
                >
                  <View style={[styles.subtaskCheckbox, st.done ? styles.subtaskCheckboxDone : null]}>
                    {st.done && <Check size={sc(10)} color="#0C0A09" strokeWidth={3} />}
                  </View>
                  <Text style={[styles.subtaskLabel, st.done ? styles.subtaskLabelDone : null, { fontSize: fs(13) }]}>
                    {st.text}
                  </Text>
                </Pressable>
              ))}

              <View style={[styles.subtaskInputRow, { marginTop: 8 }]}>
                <TextInput
                  style={[styles.subtaskTextInput, { fontSize: fs(12.5) }]}
                  placeholder="Add subtask..."
                  placeholderTextColor={Palette.obsidianTextSubtle}
                  value={detailSubtaskInput}
                  onChangeText={setDetailSubtaskInput}
                  onSubmitEditing={handleAddDetailSubtask}
                />
                <Pressable
                  style={styles.subtaskAddBtn}
                  onPress={handleAddDetailSubtask}
                  accessibilityLabel="Add subtask"
                >
                  <Plus size={sc(14)} color="#FAF5EE" />
                </Pressable>
              </View>
            </View>

            <View style={styles.sheetActionsList}>
              <Pressable
                style={styles.sheetActionRow}
                onPress={() => {
                  toggleTask(activeSelectedTask.id);
                  setSelectedTask(null);
                }}
              >
                <CheckCircle2 size={sc(18)} color={Palette.warmApricot} />
                <Text style={[styles.sheetActionText, { fontSize: fs(14) }]}>
                  {activeSelectedTask.completed ? 'Mark as incomplete' : 'Mark as complete'}
                </Text>
              </Pressable>

              <Pressable
                style={styles.sheetActionRow}
                onPress={() => {
                  const nextDate = getNextRescheduleDate(activeSelectedTask.dueDate);
                  updateTask(activeSelectedTask.id, { dueDate: nextDate });
                  setSelectedTask((prev) => (prev ? { ...prev, dueDate: nextDate } : null));
                }}
              >
                <CalendarIcon size={sc(18)} color={Palette.obsidianTextMuted} />
                <Text style={[styles.sheetActionText, { fontSize: fs(14) }]}>
                  Reschedule ({formatTaskDueDateDisplay(getNextRescheduleDate(activeSelectedTask.dueDate))})
                </Text>
              </Pressable>

              <Pressable
                style={styles.sheetActionRow}
                onPress={() => {
                  const categories = ['Personal', 'College', 'Wellness', 'Work'];
                  const nextIdx = (categories.indexOf(activeSelectedTask.list) + 1) % categories.length;
                  const nextCat = categories[nextIdx];
                  updateTask(activeSelectedTask.id, { list: nextCat });
                  setSelectedTask((prev) => (prev ? { ...prev, list: nextCat } : null));
                }}
              >
                <Folder size={sc(18)} color={Palette.obsidianTextMuted} />
                <Text style={[styles.sheetActionText, { fontSize: fs(14) }]}>
                  Move to {activeSelectedTask.list === 'Personal' ? 'College' : 'Personal'}
                </Text>
              </Pressable>

              <Pressable
                style={styles.sheetActionRow}
                onPress={() => {
                  deleteTask(activeSelectedTask.id);
                  setSelectedTask(null);
                }}
              >
                <Trash2 size={sc(18)} color={Palette.destructiveText} />
                <Text style={[styles.sheetActionText, { color: Palette.destructiveText, fontSize: fs(14) }]}>
                  Delete task
                </Text>
              </Pressable>
            </View>
          </>
        )}
      </PullableBottomSheet>

      <PullableBottomSheet
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        avoidKeyboard
      >
        <Text style={[styles.sheetHeading, { fontSize: fs(18) }]}>Search Tasks</Text>
        <TextInput
          style={[styles.sheetTitleInput, { fontSize: fs(15) }]}
          placeholder="Search by title or list..."
          placeholderTextColor={Palette.obsidianTextSubtle}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoFocus
        />

        <Pressable
          style={styles.primarySaveButton}
          onPress={() => setShowSearchModal(false)}
        >
          <Text style={[styles.primarySaveButtonText, { fontSize: fs(14) }]}>Done</Text>
        </Pressable>
      </PullableBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  tabContentContainer: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden'
  },
  scrollArea: {
    flex: 1,
    zIndex: 2
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16
  },
  secondaryFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18
  },
  pillsGroup: {
    flexDirection: 'row',
    gap: 12
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder
  },
  filterPillActive: {
    backgroundColor: Palette.pillActiveBg,
    borderColor: Palette.pillActiveBorder
  },
  filterPillText: {
    ...font('sans', '500'),
    color: Palette.obsidianTextMuted
  },
  filterPillTextActive: {
    color: Palette.pillActiveText
  },
  progressCounterText: {
    ...font('mono', '400'),
    color: Palette.obsidianTextMuted
  },
  progressLineTrack: {
    width: '100%',
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 1,
    marginBottom: 18,
    overflow: 'hidden'
  },
  progressLineFill: {
    height: '100%',
    backgroundColor: Palette.warmApricot,
    borderRadius: 1
  },
  carriedOverWrapper: {
    marginBottom: 16
  },
  carriedOverHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 4
  },
  carriedOverHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  carriedOverTitle: {
    ...font('sans', '500'),
    color: Palette.obsidianTextMuted
  },
  carriedOverBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8
  },
  carriedOverBadgeText: {
    ...font('mono', '500'),
    color: Palette.obsidianTextMuted
  },
  carriedOverQuickAction: {
    paddingVertical: 4,
    paddingHorizontal: 8
  },
  carriedOverQuickActionText: {
    ...font('sans', '500'),
    color: Palette.warmApricot
  },
  carriedOverItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingVertical: 10
  },
  carriedOverItemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 8
  },
  carriedOverActionBtn: {
    backgroundColor: 'rgba(212, 163, 115, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.3)'
  },
  carriedOverActionBtnText: {
    ...font('sans', '500'),
    color: Palette.warmApricot
  },
  carriedOverIconBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)'
  },
  upcomingGroupWrapper: {
    marginBottom: 16
  },
  upcomingGroupHeader: {
    ...font('mono', '400'),
    fontSize: 11,
    letterSpacing: 1.2,
    color: '#A89E96',
    marginBottom: 8,
    textTransform: 'uppercase'
  },
  taskContainerCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 16,
    paddingVertical: 4
  },
  taskRowDivider: {
    height: 1,
    backgroundColor: Palette.obsidianBorderSubtle
  },
  taskItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingVertical: 10
  },
  taskCheckbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    marginRight: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  taskCheckboxCompleted: {
    backgroundColor: Palette.completedAccent
  },
  taskCheckboxIncomplete: {
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    backgroundColor: 'transparent'
  },
  taskTitleText: {
    ...font('sans', '400'),
    color: Palette.obsidianText
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: Palette.obsidianTextSubtle
  },
  taskMetaText: {
    ...font('mono', '400'),
    color: Palette.obsidianTextMuted,
    marginTop: 3
  },
  emptyListPlaceholder: {
    paddingVertical: 28,
    alignItems: 'center'
  },
  emptyListText: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted
  },
  sheetHeading: {
    ...font('serif', '600'),
    color: Palette.obsidianText,
    marginBottom: 4
  },
  sheetSubheading: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    marginBottom: 14
  },
  taskDetailSubtasksBox: {
    marginTop: 8,
    marginBottom: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Palette.obsidianBorderSubtle
  },
  fieldSubLabel: {
    ...font('mono', '500'),
    color: Palette.obsidianTextMuted,
    marginBottom: 6
  },
  subtaskCheckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8
  },
  subtaskCheckbox: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  subtaskCheckboxDone: {
    backgroundColor: Palette.completedAccent,
    borderColor: Palette.completedAccent
  },
  subtaskLabel: {
    ...font('sans', '400'),
    color: Palette.obsidianText
  },
  subtaskLabelDone: {
    textDecorationLine: 'line-through',
    color: Palette.obsidianTextSubtle
  },
  subtaskInputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8
  },
  subtaskTextInput: {
    flex: 1,
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 12,
    paddingVertical: 8,
    ...font('sans', '400'),
    color: Palette.obsidianText
  },
  subtaskAddBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Palette.obsidianSurfaceElevated,
    alignItems: 'center',
    justifyContent: 'center'
  },
  sheetActionsList: {
    marginTop: 12
  },
  sheetActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Palette.obsidianBorderSubtle
  },
  sheetActionText: {
    ...font('sans', '500'),
    color: Palette.obsidianText
  },
  sheetTitleInput: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 14,
    paddingVertical: 12,
    ...font('sans', '400'),
    color: Palette.obsidianText,
    marginTop: 8
  },
  primarySaveButton: {
    backgroundColor: Palette.ctaBg,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18
  },
  primarySaveButtonText: {
    ...font('sans', '600'),
    color: Palette.ctaText
  },
  fixedTodoIllustrationWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 120,
    justifyContent: 'flex-end',
    zIndex: 1,
    overflow: 'hidden'
  },
  fixedTodoIllustration: {
    width: '100%',
    height: 120
  }
});
