import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  Pressable,
  TextInput,
  Modal,
  Image,
  Animated,
  Platform,
  KeyboardAvoidingView
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CheckCircle2,
  Circle,
  Calendar as CalendarIcon,
  Clock,
  Plus,
  Search,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Flame,
  Bell,
  History,
  Flag,
  Folder,
  Sprout,
  Footprints,
  Droplets,
  BookOpen,
  Check,
  Pause,
  Play,
  Trash2,
  X,
  ListTodo,
  Settings
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { useScale } from '@/constants/Responsive';
import {
  useTasksStore,
  TaskItem,
  HabitItem,
  formatLocalDate,
  getPastDate,
  getMondayOfWeek,
  getMilestonesForTarget,
  isHabitScheduledOn
} from '@/constants/TasksStore';
import {
  JarButterflyIllustrationSvg,
  ButterflyHaloSvg
} from '@/components/TasksIllustrations';
import {
  LetGoHeroBanner,
  MilestoneSproutSvg,
  JarIconSvg
} from '@/components/tasks/letgo/LetGoIllustrations';
import { MilestoneTrack } from '@/components/tasks/letgo/MilestoneTrack';
import { StartGoalModal } from '@/components/tasks/letgo/StartGoalModal';
import { ThePauseModal } from '@/components/tasks/letgo/ThePauseModal';
import { SlipReflectionModal } from '@/components/tasks/letgo/SlipReflectionModal';
import { MilestoneCelebrationModal } from '@/components/tasks/letgo/MilestoneCelebrationModal';
import { GoalDetailsModal } from '@/components/tasks/letgo/GoalDetailsModal';
import { FireflyJarModal } from '@/components/tasks/letgo/FireflyJarModal';
import { PullableBottomSheet } from '@/components/PullableBottomSheet';

type PrimaryTab = 'todos' | 'habits' | 'letgo';
type SecondaryFilter = 'today' | 'upcoming' | 'done';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

interface CalendarDay {
  year: number;
  month: number;
  day: number;
  dateStr: string;
  isCurrentMonth: boolean;
  isToday: boolean;
}

function getCalendarMatrix(year: number, month: number): CalendarDay[] {
  const matrix: CalendarDay[] = [];
  const firstDay = new Date(year, month, 1);
  const startingDayOfWeek = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();
  const todayStr = formatLocalDate(new Date());

  for (let i = startingDayOfWeek - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    const m = month === 0 ? 11 : month - 1;
    const y = month === 0 ? year - 1 : year;
    const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    matrix.push({
      year: y,
      month: m,
      day: d,
      dateStr,
      isCurrentMonth: false,
      isToday: dateStr === todayStr
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    matrix.push({
      year,
      month,
      day: d,
      dateStr,
      isCurrentMonth: true,
      isToday: dateStr === todayStr
    });
  }

  const remaining = (7 - (matrix.length % 7)) % 7;
  for (let d = 1; d <= remaining; d++) {
    const m = month === 11 ? 0 : month + 1;
    const y = month === 11 ? year + 1 : year;
    const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    matrix.push({
      year,
      month,
      day: d,
      dateStr,
      isCurrentMonth: false,
      isToday: dateStr === todayStr
    });
  }

  return matrix;
}

function resolveDueDateToIso(dueSelection: string, exactDate?: string): string {
  if (exactDate && exactDate.trim()) {
    return exactDate.trim();
  }
  const now = new Date();
  if (dueSelection === 'Today') {
    return formatLocalDate(now);
  }
  if (dueSelection === 'Tomorrow') {
    const tm = new Date(now);
    tm.setDate(tm.getDate() + 1);
    return formatLocalDate(tm);
  }
  if (dueSelection === 'This Weekend') {
    const day = now.getDay();
    const diff = day === 6 || day === 0 ? 0 : 6 - day;
    const sat = new Date(now);
    sat.setDate(sat.getDate() + diff);
    return formatLocalDate(sat);
  }
  if (dueSelection === 'Upcoming') {
    const up = new Date(now);
    up.setDate(up.getDate() + 7);
    return formatLocalDate(up);
  }
  return dueSelection;
}

function isTaskDueToday(taskDueDate: string): boolean {
  if (!taskDueDate) return false;
  if (taskDueDate === 'Today') return true;
  const todayStr = formatLocalDate(new Date());
  return taskDueDate <= todayStr;
}

function formatTaskDueDateDisplay(dueDate: string): string {
  if (!dueDate) return '';
  if (dueDate === 'Today') return 'Today';
  if (dueDate === 'Tomorrow') return 'Tomorrow';
  const todayStr = formatLocalDate(new Date());
  const tm = new Date();
  tm.setDate(tm.getDate() + 1);
  const tmStr = formatLocalDate(tm);
  if (dueDate === todayStr) return 'Today';
  if (dueDate === tmStr) return 'Tomorrow';
  if (dueDate < todayStr) return 'Overdue';

  const parts = dueDate.split('-');
  if (parts.length === 3) {
    const y = Number(parts[0]);
    const m = Number(parts[1]);
    const d = Number(parts[2]);
    if (y && m && d) {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${months[m - 1]} ${d}`;
    }
  }
  return dueDate;
}

function getNextRescheduleDate(currentDueDate: string): string {
  const now = new Date();
  const todayStr = formatLocalDate(now);
  const tm = new Date(now);
  tm.setDate(tm.getDate() + 1);
  const tmStr = formatLocalDate(tm);
  const up = new Date(now);
  up.setDate(up.getDate() + 7);
  const upStr = formatLocalDate(up);

  if (currentDueDate <= todayStr || currentDueDate === 'Today') {
    return tmStr;
  }
  if (currentDueDate === tmStr || currentDueDate === 'Tomorrow') {
    return upStr;
  }
  return todayStr;
}

export default function TasksScreen() {
  const insets = useSafeAreaInsets();
  const { sc, fs } = useScale();

  const {
    tasks,
    habits,
    reset,
    fireflies,
    hasUnreadFirefly,
    toggleTask,
    toggleSubtask,
    addTask,
    updateTask,
    deleteTask,
    toggleHabit,
    toggleHabitPause,
    addHabit,
    updateHabit,
    deleteHabit,
    setupReset,
    updateReset,
    recordSlip,
    recordUrgeResisted,
    awardMilestone,
    releaseAllFireflies,
    clearUnreadFirefly,
    endReset
  } = useTasksStore();

  const [activeTab, setActiveTab] = useState<PrimaryTab>('todos');
  const [activeFilter, setActiveFilter] = useState<SecondaryFilter>('today');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);

  const [showAddTaskSheet, setShowAddTaskSheet] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState<'Today' | 'Tomorrow' | 'Upcoming' | 'This Weekend'>('Today');
  const [newTaskExactDate, setNewTaskExactDate] = useState<string>('');
  const [showCalendarPicker, setShowCalendarPicker] = useState(false);
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth());
  const [newTaskTime, setNewTaskTime] = useState('No Time');
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [clockHour, setClockHour] = useState(6);
  const [clockMinute, setClockMinute] = useState(0);
  const [clockPeriod, setClockPeriod] = useState<'AM' | 'PM'>('PM');
  const [clockMode, setClockMode] = useState<'hour' | 'minute'>('hour');
  const [newTaskCategory, setNewTaskCategory] = useState('Personal');
  const [showListPicker, setShowListPicker] = useState(false);
  const [newTaskReminder, setNewTaskReminder] = useState('None');
  const [newTaskSubtaskInput, setNewTaskSubtaskInput] = useState('');
  const [newTaskSubtasks, setNewTaskSubtasks] = useState<{ id: string; text: string; done: boolean }[]>([]);
  const [showMoreAddFields, setShowMoreAddFields] = useState(false);
  const [detailSubtaskInput, setDetailSubtaskInput] = useState('');

  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null);
  const [selectedHabit, setSelectedHabit] = useState<HabitItem | null>(null);
  const activeSelectedHabit = useMemo(() => {
    if (!selectedHabit) return null;
    return habits.find((h) => h.id === selectedHabit.id) || selectedHabit;
  }, [selectedHabit, habits]);
  const [showHabitHistoryModal, setShowHabitHistoryModal] = useState(false);

  const [showAddHabitModal, setShowAddHabitModal] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitMotivation, setNewHabitMotivation] = useState('');
  const [newHabitFrequency, setNewHabitFrequency] = useState<'Daily' | 'Weekdays' | 'Custom'>('Daily');
  const [newHabitDays, setNewHabitDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  const [newHabitReminder, setNewHabitReminder] = useState('8:00 AM');
  const [newHabitReminderEnabled, setNewHabitReminderEnabled] = useState(false);
  const [showHabitTimePicker, setShowHabitTimePicker] = useState(false);
  const [newHabitIcon, setNewHabitIcon] = useState<'plant' | 'run' | 'water' | 'book' | 'flame' | 'bell' | 'calendar' | 'clock'>('plant');
  const [showHabitIconPicker, setShowHabitIconPicker] = useState(false);
  const [showHabitWhy, setShowHabitWhy] = useState(false);

  const [showStartGoal, setShowStartGoal] = useState(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [showSlipModal, setShowSlipModal] = useState(false);
  const [showMilestoneModal, setShowMilestoneModal] = useState(false);
  const [milestoneModalDays, setMilestoneModalDays] = useState(7);
  const [milestoneModalEarned, setMilestoneModalEarned] = useState(true);
  const [milestoneModalDaysLeft, setMilestoneModalDaysLeft] = useState(0);
  const [showGoalDetails, setShowGoalDetails] = useState(false);
  const [showFireflyJar, setShowFireflyJar] = useState(false);
  const [showEditWhySheet, setShowEditWhySheet] = useState(false);
  const [editWhyText, setEditWhyText] = useState(reset.whyIStarted || '');
  const [letGoToastMessage, setLetGoToastMessage] = useState<string | null>(null);

  const showLetGoToast = (msg: string) => {
    setLetGoToastMessage(msg);
    setTimeout(() => {
      setLetGoToastMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const todayDateStr = formatLocalDate(new Date());

  const isTodayItem = (t: TaskItem) =>
    t.completed
      ? !!t.completedAt && formatLocalDate(new Date(t.completedAt)) === todayDateStr
      : isTaskDueToday(t.dueDate);

  const todayTasks = useMemo(() => tasks.filter(isTodayItem), [tasks, todayDateStr]);
  const completedTodayCount = useMemo(() => todayTasks.filter((t) => t.completed).length, [todayTasks]);
  const totalTodayCount = todayTasks.length;
  const progressRatio = totalTodayCount > 0 ? completedTodayCount / totalTodayCount : 0;

  const filteredTasks = useMemo(() => {
    let list = tasks;
    if (activeFilter === 'today') {
      list = tasks.filter(isTodayItem);
    } else if (activeFilter === 'upcoming') {
      list = tasks.filter((t) => !isTaskDueToday(t.dueDate) && !t.completed);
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

  const activeHabits = useMemo(() => habits.filter((h) => !h.paused), [habits]);

  const currentWeekDays = useMemo(() => {
    const monday = getMondayOfWeek(new Date());
    const days: { label: string; fullLabel: string; dateStr: string; isToday: boolean; isFuture: boolean; dayIndex: number }[] = [];
    const shortLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const fullLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const dStr = formatLocalDate(d);
      const isToday = dStr === todayDateStr;
      const isFuture = d.getTime() > today.getTime();

      days.push({
        label: shortLabels[i],
        fullLabel: fullLabels[i],
        dateStr: dStr,
        isToday,
        isFuture,
        dayIndex: i
      });
    }

    return days;
  }, [todayDateStr]);

  const weeklyConsistency = useMemo(() => {
    return currentWeekDays.map((day) => {
      const scheduledHabits = activeHabits.filter((h) => isHabitScheduledOn(h, day.dateStr));
      const doneCount = scheduledHabits.filter(
        (h) => h.completedDates && h.completedDates.includes(day.dateStr)
      ).length;
      const isRest = scheduledHabits.length === 0;
      const ratio = !day.isFuture && scheduledHabits.length > 0 ? doneCount / scheduledHabits.length : 0;

      return {
        label: day.label,
        dateStr: day.dateStr,
        ratio,
        isRest,
        isToday: day.isToday,
        isFuture: day.isFuture
      };
    });
  }, [currentWeekDays, activeHabits]);

  const weeklyProgressSummary = useMemo(() => {
    const scheduledDays = currentWeekDays.filter(
      (d) => !d.isFuture && activeHabits.some((h) => isHabitScheduledOn(h, d.dateStr))
    );
    if (scheduledDays.length === 0) return 'THIS WEEK';
    const doneDays = scheduledDays.filter((d) => {
      const info = weeklyConsistency.find((item) => item.dateStr === d.dateStr);
      return info && info.ratio >= 1;
    }).length;
    return `${doneDays} of ${scheduledDays.length} scheduled days`;
  }, [currentWeekDays, activeHabits, weeklyConsistency]);

  const pastSevenDays = useMemo(() => {
    return currentWeekDays.map((d) => d.dateStr);
  }, [currentWeekDays]);

  const habitWeekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const handleSaveTask = () => {
    if (!newTaskTitle.trim()) return;
    const resolvedDueDate = resolveDueDateToIso(newTaskDueDate, newTaskExactDate);
    const resolvedReminder = newTaskTime !== 'No Time' && newTaskReminder !== 'None'
      ? `${newTaskTime} · ${newTaskReminder}`
      : newTaskTime !== 'No Time'
        ? newTaskTime
        : newTaskReminder;

    addTask({
      title: newTaskTitle.trim(),
      description: newTaskDescription.trim() || undefined,
      dueDate: resolvedDueDate,
      reminder: resolvedReminder,
      priority: 'Medium',
      list: newTaskCategory,
      completed: false,
      subtasks: newTaskSubtasks
    });
    setNewTaskTitle('');
    setNewTaskDescription('');
    setNewTaskDueDate('Today');
    setNewTaskExactDate('');
    setNewTaskTime('No Time');
    setShowTimePicker(false);
    setShowListPicker(false);
    setNewTaskReminder('None');
    setNewTaskSubtasks([]);
    setShowCalendarPicker(false);
    setShowMoreAddFields(false);
    setShowAddTaskSheet(false);
  };

  const handleAddSubtaskDraft = () => {
    if (!newTaskSubtaskInput.trim()) return;
    setNewTaskSubtasks((prev) => [
      ...prev,
      { id: `st_${Date.now()}`, text: newTaskSubtaskInput.trim(), done: false }
    ]);
    setNewTaskSubtaskInput('');
  };

  const handleAddDetailSubtask = () => {
    if (!selectedTask || !detailSubtaskInput.trim()) return;
    const newSt = { id: `st_${Date.now()}`, text: detailSubtaskInput.trim(), done: false };
    const updated = [...(selectedTask.subtasks || []), newSt];
    updateTask(selectedTask.id, { subtasks: updated });
    setSelectedTask({ ...selectedTask, subtasks: updated });
    setDetailSubtaskInput('');
  };

  const openTimePicker = () => {
    if (newTaskTime && newTaskTime !== 'No Time') {
      const parts = newTaskTime.trim().split(' ');
      const period = parts[1]?.toUpperCase() === 'AM' ? 'AM' : 'PM';
      const timeParts = (parts[0] || '6:00').split(':');
      setClockHour(parseInt(timeParts[0], 10) || 6);
      setClockMinute(parseInt(timeParts[1], 10) || 0);
      setClockPeriod(period);
    } else {
      setClockHour(6);
      setClockMinute(0);
      setClockPeriod('PM');
    }
    setClockMode('hour');
    setShowTimePicker((prev) => !prev);
    setShowCalendarPicker(false);
    setShowListPicker(false);
  };

  const handleApplyClockTime = (h = clockHour, m = clockMinute, p = clockPeriod) => {
    const formatted = `${h}:${m.toString().padStart(2, '0')} ${p}`;
    setNewTaskTime(formatted);
    setShowTimePicker(false);
  };

  const handleClearClockTime = () => {
    setNewTaskTime('No Time');
    setShowTimePicker(false);
  };

  const openHabitTimePicker = (initialTime = newHabitReminder) => {
    const timeStr = initialTime && initialTime !== 'None' ? initialTime : '8:00 AM';
    const parts = timeStr.trim().split(' ');
    const period = parts[1]?.toUpperCase() === 'PM' ? 'PM' : 'AM';
    const timeParts = (parts[0] || '8:00').split(':');
    setClockHour(parseInt(timeParts[0], 10) || 8);
    setClockMinute(parseInt(timeParts[1], 10) || 0);
    setClockPeriod(period);
    setClockMode('hour');
    setShowHabitTimePicker((prev) => !prev);
    setShowHabitIconPicker(false);
  };

  const handleApplyHabitClockTime = (h = clockHour, m = clockMinute, p = clockPeriod) => {
    const formatted = `${h}:${m.toString().padStart(2, '0')} ${p}`;
    setNewHabitReminder(formatted);
    setNewHabitReminderEnabled(true);
    setShowHabitTimePicker(false);
  };

  const handleClearHabitClockTime = () => {
    setNewHabitReminder('None');
    setNewHabitReminderEnabled(false);
    setShowHabitTimePicker(false);
  };

  const handleCreateHabit = () => {
    if (!newHabitName.trim()) return;
    const scheduleStr = newHabitFrequency === 'Custom' ? newHabitDays.join(', ') : newHabitFrequency;
    addHabit({
      name: newHabitName.trim(),
      icon: newHabitIcon,
      frequency: newHabitFrequency,
      schedule: scheduleStr,
      reminder: newHabitReminderEnabled ? newHabitReminder : 'None',
      quote: newHabitMotivation.trim() || 'Consistency is quiet power.'
    });
    setNewHabitName('');
    setNewHabitMotivation('');
    setNewHabitFrequency('Daily');
    setNewHabitDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    setNewHabitReminder('8:00 AM');
    setNewHabitReminderEnabled(false);
    setNewHabitIcon('plant');
    setShowHabitWhy(false);
    setShowHabitIconPicker(false);
    setShowHabitTimePicker(false);
    setShowAddHabitModal(false);
  };

  const renderHabitIcon = (iconName: string, size = 18, color = Palette.ctaBg) => {
    if (iconName === 'run') return <Footprints size={size} color={color} />;
    if (iconName === 'water') return <Droplets size={size} color={color} />;
    if (iconName === 'book') return <BookOpen size={size} color={color} />;
    if (iconName === 'flame') return <Flame size={size} color={color} />;
    if (iconName === 'bell') return <Bell size={size} color={color} />;
    if (iconName === 'calendar') return <CalendarIcon size={size} color={color} />;
    if (iconName === 'clock') return <Clock size={size} color={color} />;
    return <Sprout size={size} color={color} />;
  };

  return (
    <View style={[styles.rootContainer, { paddingTop: insets.top }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.headerTitle, { fontSize: fs(24) }]}>Everyday Tasks</Text>
        <View style={styles.headerRightActions}>
          <Pressable
            style={styles.headerSearchBtn}
            onPress={() => setShowSearchModal(true)}
            accessibilityLabel="Search tasks"
          >
            <Search size={sc(20)} color={Palette.obsidianTextMuted} strokeWidth={1.8} />
          </Pressable>
        </View>
      </View>

      <View style={[styles.primaryTabsBar, activeTab === 'letgo' && styles.primaryTabsBarLetGo]}>
        <Pressable
          style={styles.primaryTabItem}
          onPress={() => setActiveTab('todos')}
          accessibilityLabel="To-dos"
        >
          <Text
            style={[
              styles.primaryTabText,
              activeTab === 'todos' ? styles.primaryTabTextActive : styles.primaryTabTextInactive,
              { fontSize: fs(15) }
            ]}
          >
            To-dos
          </Text>
          {activeTab === 'todos' && <View style={styles.primaryTabUnderline} />}
        </Pressable>

        <Pressable
          style={styles.primaryTabItem}
          onPress={() => setActiveTab('habits')}
          accessibilityLabel="Habits"
        >
          <Text
            style={[
              styles.primaryTabText,
              activeTab === 'habits' ? styles.primaryTabTextActive : styles.primaryTabTextInactive,
              { fontSize: fs(15) }
            ]}
          >
            Habits
          </Text>
          {activeTab === 'habits' && <View style={styles.primaryTabUnderline} />}
        </Pressable>

        <Pressable
          style={styles.primaryTabItem}
          onPress={() => setActiveTab('letgo')}
          accessibilityLabel="Let Go"
        >
          <Text
            style={[
              styles.primaryTabText,
              activeTab === 'letgo' ? styles.primaryTabTextActive : styles.primaryTabTextInactive,
              { fontSize: fs(15) }
            ]}
          >
            Let Go
          </Text>
          {activeTab === 'letgo' && <View style={styles.primaryTabUnderline} />}
        </Pressable>
      </View>

      {activeTab === 'todos' && (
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
                              {task.list.toUpperCase()} · {formatTaskDueDateDisplay(task.dueDate)}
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
                          {task.list.toUpperCase()} · {formatTaskDueDateDisplay(task.dueDate)}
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
                      : 'No tasks for today. Tap + to add one.'}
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
        </View>
      )}

      {activeTab === 'habits' && (
        <View style={styles.tabContentContainer}>
          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 160 }]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.habitsListContainer}>
              {habits.map((habit) => {
                const todayDone = habit.completedDates && habit.completedDates.includes(todayDateStr);
                return (
                  <Pressable
                    key={habit.id}
                    style={[styles.habitCard, habit.paused ? styles.habitCardPaused : null]}
                    onPress={() => setSelectedHabit(habit)}
                    accessibilityLabel={habit.name}
                  >
                    <View style={styles.habitIconBox}>
                      {renderHabitIcon(habit.icon, sc(18), habit.paused ? Palette.obsidianTextMuted : Palette.ctaBg)}
                    </View>

                    <View style={{ flex: 1, marginRight: 8 }}>
                      <Text style={[styles.habitNameText, { fontSize: fs(15.5) }]} numberOfLines={1} ellipsizeMode="tail">
                        {habit.name}
                      </Text>
                      <Text style={[styles.habitFrequencyText, { fontSize: fs(12) }]} numberOfLines={1}>
                        {habit.paused ? 'Paused' : habit.frequency}
                      </Text>
                    </View>

                    <View style={styles.habitRightSection}>
                      <View style={styles.habitWeekCirclesRow}>
                        {currentWeekDays.map((day) => {
                          const isScheduled = isHabitScheduledOn(habit, day.dateStr);
                          const isDone = habit.completedDates && habit.completedDates.includes(day.dateStr);

                          if (!isScheduled) {
                            return (
                              <View
                                key={day.dateStr}
                                style={styles.habitDotRestWrapper}
                              >
                                <View style={styles.habitDotRestDash} />
                              </View>
                            );
                          }

                          return (
                            <Pressable
                              key={day.dateStr}
                              disabled={day.isFuture}
                              onPress={(e) => {
                                e.stopPropagation?.();
                                toggleHabit(habit.id, day.dateStr);
                              }}
                              hitSlop={4}
                              style={[
                                styles.habitSmallCircle,
                                isDone
                                  ? styles.habitDotCompleted
                                  : day.isToday
                                    ? styles.habitDotTodayIncomplete
                                    : day.isFuture
                                      ? styles.habitDotFuture
                                      : styles.habitDotIncomplete
                              ]}
                              accessibilityLabel={`${day.fullLabel} ${isDone ? 'completed' : 'incomplete'}`}
                            />
                          );
                        })}
                      </View>

                      <Pressable
                        style={[
                          styles.habitTodayCheckBtn,
                          todayDone ? styles.habitCheckBtnCompleted : styles.habitCheckBtnIncomplete
                        ]}
                        onPress={(e) => {
                          e.stopPropagation?.();
                          toggleHabit(habit.id);
                        }}
                        hitSlop={6}
                        accessibilityLabel={`Toggle today check-in for ${habit.name}`}
                      >
                        {todayDone && <Check size={sc(12)} color="#0C0A09" strokeWidth={3} />}
                      </Pressable>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.consistencyCard}>
              <View style={styles.consistencyHeaderRow}>
                <Text style={[styles.consistencyTitle, { fontSize: fs(15) }]}>Consistency</Text>
                <Text style={[styles.consistencySubTag, { fontSize: fs(11) }]}>{weeklyProgressSummary}</Text>
              </View>

              <View style={styles.consistencyBarsRow}>
                {weeklyConsistency.map((day) => (
                  <View key={day.dateStr} style={styles.barColumn}>
                    <View style={styles.barTrack}>
                      {!day.isFuture && day.isRest ? (
                        <View style={styles.barRestDash} />
                      ) : !day.isFuture && day.ratio > 0 ? (
                        <View
                          style={[
                            styles.barFill,
                            {
                              height: `${Math.round(day.ratio * 100)}%`,
                              backgroundColor: day.isToday ? Palette.ctaBg : 'rgba(212, 163, 115, 0.45)'
                            }
                          ]}
                        />
                      ) : null}
                    </View>
                    <Text
                      style={[
                        styles.barDayLabel,
                        day.isToday ? styles.barDayLabelToday : null,
                        { fontSize: fs(11) }
                      ]}
                    >
                      {day.label}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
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
        </View>
      )}

      {activeTab === 'letgo' && (
        <View style={styles.tabContentContainer}>
          {letGoToastMessage && (
            <View style={styles.letGoToastBanner} pointerEvents="none">
              <Sprout size={sc(16)} color={Palette.warmApricot} />
              <Text style={[styles.letGoToastText, { fontSize: fs(12.5) }]}>
                {letGoToastMessage}
              </Text>
            </View>
          )}

          <View
            pointerEvents="none"
            style={styles.fixedLetGoIllustrationWrapper}
          >
            <Image
              source={require('@/assets/illustration/letgobackground.webp')}
              style={styles.fixedLetGoIllustration}
              resizeMode="stretch"
            />
          </View>

          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingTop: 6, paddingBottom: insets.bottom + 100 }
            ]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.letGoContainer}>
              <View style={styles.letGoHeroWrap}>
                <LetGoHeroBanner width={sc(345)} height={sc(165)} />
              </View>

              {reset.active ? (
                <>
                  <Pressable
                    style={styles.activeGoalCard}
                    onPress={() => setShowGoalDetails(true)}
                    accessibilityLabel="Goal details"
                  >
                    <View style={styles.activeGoalTopRow}>
                      <Text style={[styles.activeGoalBehaviorTitle, { fontSize: fs(18) }]}>
                        {reset.behavior}
                      </Text>
                    </View>

                    <Text style={[styles.activeGoalStreakNum, { fontSize: fs(38) }]}>
                      {reset.cleanStreakDays}{' '}
                      {reset.cleanStreakDays === 1 ? 'day' : 'days'}
                    </Text>
                    <Text
                      style={[
                        styles.activeGoalStreakSub,
                        { fontSize: fs(13) },
                        reset.bestStreak === 0 && { marginBottom: 16 }
                      ]}
                    >
                      {reset.cleanStreakDays === 0 ? 'Fresh start' : 'Current streak'}
                    </Text>
                    {reset.bestStreak > 0 && (
                      <Text style={[styles.activeGoalTotalDaysText, { fontSize: fs(12) }]}>
                        Best streak: {reset.bestStreak} {reset.bestStreak === 1 ? 'day' : 'days'}
                      </Text>
                    )}

                    <View style={styles.activeGoalProgressBarTrack}>
                      <View
                        style={[
                          styles.activeGoalProgressBarFill,
                          {
                            width: `${Math.min(
                              100,
                              Math.round(
                                (reset.cleanStreakDays / Math.max(1, reset.targetDays)) * 100
                              )
                            )}%`
                          }
                        ]}
                      />
                    </View>

                    <View style={styles.activeGoalProgressLabelsRow}>
                      <Text style={[styles.activeGoalProgressLeft, { fontSize: fs(12) }]}>
                        {reset.cleanStreakDays} / {reset.targetDays} days
                      </Text>
                      <Text style={[styles.activeGoalProgressRight, { fontSize: fs(12) }]}>
                        {reset.targetDays}-day goal
                      </Text>
                    </View>
                  </Pressable>

                  <Pressable
                    style={styles.primaryUrgeCta}
                    onPress={() => setShowPauseModal(true)}
                    accessibilityLabel="I feel an urge"
                  >
                    <Pause size={sc(16)} color={Palette.ctaText} fill={Palette.ctaText} />
                    <Text style={[styles.primaryUrgeCtaText, { fontSize: fs(15) }]}>
                      {'  '}I feel an urge{'  '}→
                    </Text>
                  </Pressable>

                  <Pressable
                    style={styles.logSlipLink}
                    onPress={() => setShowSlipModal(true)}
                    accessibilityLabel="Log a slip"
                  >
                    <Text style={[styles.logSlipLinkText, { fontSize: fs(13) }]}>Log a slip</Text>
                  </Pressable>

                  <Pressable
                    style={styles.whyStartedRow}
                    onPress={() => {
                      setEditWhyText(reset.whyIStarted || '');
                      setShowEditWhySheet(true);
                    }}
                    accessibilityLabel="Why I started"
                  >
                    <Sprout size={sc(20)} color={Palette.warmApricot} />
                    <View style={styles.whyStartedContent}>
                      <Text style={[styles.whyStartedTitle, { fontSize: fs(14) }]}>Why I started</Text>
                      <Text
                        style={[styles.whyStartedQuote, { fontSize: fs(12.5) }]}
                        numberOfLines={1}
                      >
                        {reset.whyIStarted || 'Add your reason...'}
                      </Text>
                    </View>
                    <ChevronRight size={sc(18)} color={Palette.obsidianTextSubtle} />
                  </Pressable>

                  <MilestoneTrack
                    milestones={getMilestonesForTarget(reset.targetDays)}
                    currentStreak={reset.cleanStreakDays}
                    earnedMilestones={reset.earnedMilestones || []}
                    onSelectMilestone={(days, isEarned, daysLeft) => {
                      setMilestoneModalDays(days);
                      setMilestoneModalEarned(isEarned);
                      setMilestoneModalDaysLeft(daysLeft);
                      setShowMilestoneModal(true);
                    }}
                  />
                </>
              ) : (
                <View style={styles.noActiveGoalCard}>
                  <Text style={[styles.noGoalHeading, { fontSize: fs(18) }]}>
                    Start a Goal of Letting Go
                  </Text>
                  <Text style={[styles.noGoalDescription, { fontSize: fs(13) }]}>
                    Choose a habit or pattern to gently release, without pressure or guilt.
                  </Text>
                  <Pressable
                    style={styles.startGoalCtaBtn}
                    onPress={() => setShowStartGoal(true)}
                    accessibilityLabel="Start a Goal"
                  >
                    <Text style={[styles.startGoalCtaBtnText, { fontSize: fs(14) }]}>
                      Start Goal →
                    </Text>
                  </Pressable>
                </View>
              )}
            </View>
          </ScrollView>

          <Pressable
            style={styles.floatingJarBtn}
            onPress={() => {
              clearUnreadFirefly();
              setShowFireflyJar(true);
            }}
            accessibilityLabel="Firefly Jar"
          >
            <JarIconSvg size={sc(21)} color={Palette.ctaBg} hasDot={hasUnreadFirefly} />
          </Pressable>
        </View>
      )}

      {activeTab !== 'letgo' && (
        <Pressable
          style={[styles.floatingQuickAddButton, { bottom: sc(20) }]}
          onPress={() => {
            if (activeTab === 'todos') {
              setShowAddTaskSheet(true);
            } else {
              setShowAddHabitModal(true);
            }
          }}
          accessibilityLabel={activeTab === 'todos' ? 'Add Task' : 'Add Habit'}
        >
          <Plus size={24} color={Palette.ctaText} strokeWidth={2.4} />
        </Pressable>
      )}

      <PullableBottomSheet
        visible={showAddTaskSheet}
        onClose={() => {
          setShowAddTaskSheet(false);
          setShowCalendarPicker(false);
          setShowTimePicker(false);
          setShowListPicker(false);
          setShowMoreAddFields(false);
        }}
        avoidKeyboard
      >
        <Text style={[styles.sheetHeading, { fontSize: fs(19) }]}>New Task</Text>

        <ScrollView
          style={{ maxHeight: 520 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <TextInput
            style={[styles.sheetTitleInput, { fontSize: fs(16), marginBottom: 10 }]}
            placeholder="What needs doing?"
            placeholderTextColor={Palette.obsidianTextSubtle}
            value={newTaskTitle}
            onChangeText={setNewTaskTitle}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={() => {
              if (newTaskTitle.trim()) {
                handleSaveTask();
              }
            }}
          />

          <View style={[styles.chipsSelectionRow, { marginBottom: 10 }]}>
            {(['Today', 'Tomorrow', 'Pick Date'] as const).map((opt) => {
              const isSelected =
                (opt === 'Today' && newTaskDueDate === 'Today' && !newTaskExactDate) ||
                (opt === 'Tomorrow' && newTaskDueDate === 'Tomorrow' && !newTaskExactDate) ||
                (opt === 'Pick Date' && (showCalendarPicker || !!newTaskExactDate));

              return (
                <Pressable
                  key={opt}
                  style={[styles.chipButton, isSelected ? styles.chipButtonActive : null]}
                  onPress={() => {
                    if (opt === 'Today') {
                      setNewTaskDueDate('Today');
                      setNewTaskExactDate('');
                      setShowCalendarPicker(false);
                    } else if (opt === 'Tomorrow') {
                      setNewTaskDueDate('Tomorrow');
                      setNewTaskExactDate('');
                      setShowCalendarPicker(false);
                    } else {
                      setShowCalendarPicker((prev) => !prev);
                      setShowTimePicker(false);
                      setShowListPicker(false);
                    }
                  }}
                  accessibilityLabel={opt}
                >
                  <CalendarIcon size={sc(13)} color={isSelected ? Palette.warmApricot : Palette.obsidianTextMuted} />
                  <Text style={[styles.chipButtonText, isSelected ? { color: Palette.warmApricot } : null, { fontSize: fs(12) }]}>
                    {opt === 'Pick Date' && newTaskExactDate ? newTaskExactDate : opt}
                  </Text>
                  {opt === 'Pick Date' && (
                    <ChevronDown size={sc(11)} color={isSelected ? Palette.warmApricot : Palette.obsidianTextMuted} />
                  )}
                </Pressable>
              );
            })}
          </View>

          {showCalendarPicker && (
            <View style={styles.calendarPickerContainer}>
              <View style={styles.calendarHeaderRow}>
                <Pressable
                  style={styles.calendarNavBtn}
                  onPress={() => {
                    if (calendarMonth === 0) {
                      setCalendarMonth(11);
                      setCalendarYear((y) => y - 1);
                    } else {
                      setCalendarMonth((m) => m - 1);
                    }
                  }}
                  accessibilityLabel="Previous month"
                >
                  <ChevronLeft size={sc(16)} color={Palette.obsidianText} />
                </Pressable>

                <Text style={[styles.calendarMonthTitle, { fontSize: fs(14) }]}>
                  {MONTH_NAMES[calendarMonth]} {calendarYear}
                </Text>

                <Pressable
                  style={styles.calendarNavBtn}
                  onPress={() => {
                    if (calendarMonth === 11) {
                      setCalendarMonth(0);
                      setCalendarYear((y) => y + 1);
                    } else {
                      setCalendarMonth((m) => m + 1);
                    }
                  }}
                  accessibilityLabel="Next month"
                >
                  <ChevronRight size={sc(16)} color={Palette.obsidianText} />
                </Pressable>
              </View>

              <View style={styles.calendarWeekdaysHeader}>
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((wd, i) => (
                  <Text key={i} style={[styles.calendarWeekdayLabel, { fontSize: fs(11) }]}>
                    {wd}
                  </Text>
                ))}
              </View>

              <View style={styles.calendarDaysGrid}>
                {getCalendarMatrix(calendarYear, calendarMonth).map((cell, idx) => {
                  const isChosen = newTaskExactDate === cell.dateStr;
                  return (
                    <Pressable
                      key={`${cell.dateStr}_${idx}`}
                      style={[
                        styles.calendarDayCell,
                        isChosen ? styles.calendarDayCellActive : null,
                        cell.isToday && !isChosen ? styles.calendarDayCellToday : null
                      ]}
                      onPress={() => {
                        setNewTaskExactDate(cell.dateStr);
                        if (cell.dateStr === todayDateStr) {
                          setNewTaskDueDate('Today');
                        } else {
                          setNewTaskDueDate('Upcoming');
                        }
                      }}
                    >
                      <Text
                        style={[
                          styles.calendarDayNumber,
                          !cell.isCurrentMonth ? styles.calendarDayNumberOtherMonth : null,
                          isChosen ? styles.calendarDayNumberActive : null
                        ]}
                      >
                        {cell.day}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          <View style={[styles.chipsSelectionRow, { marginBottom: 12 }]}>
            <Pressable
              style={[styles.chipButton, newTaskTime !== 'No Time' ? styles.chipButtonActive : null]}
              onPress={openTimePicker}
              accessibilityLabel="Select time"
            >
              <Clock size={sc(13)} color={newTaskTime !== 'No Time' ? Palette.warmApricot : Palette.obsidianTextMuted} />
              <Text style={[styles.chipButtonText, newTaskTime !== 'No Time' ? { color: Palette.warmApricot } : null, { fontSize: fs(12) }]}>
                {newTaskTime !== 'No Time' ? newTaskTime : 'Time'}
              </Text>
              <ChevronDown size={sc(11)} color={newTaskTime !== 'No Time' ? Palette.warmApricot : Palette.obsidianTextMuted} />
            </Pressable>

            <Pressable
              style={[styles.chipButton, styles.chipButtonActive]}
              onPress={() => {
                setShowListPicker((prev) => !prev);
                setShowCalendarPicker(false);
                setShowTimePicker(false);
              }}
              accessibilityLabel="Select category list"
            >
              <Folder size={sc(13)} color={Palette.warmApricot} />
              <Text style={[styles.chipButtonText, { color: Palette.warmApricot, fontSize: fs(12) }]}>
                {newTaskCategory}
              </Text>
              <ChevronDown size={sc(11)} color={Palette.warmApricot} />
            </Pressable>
          </View>

          {showTimePicker && (
            <View style={styles.clockPickerContainer}>
              <View style={styles.clockDisplayRow}>
                <Pressable
                  style={[styles.clockTimeUnitBox, clockMode === 'hour' ? styles.clockTimeUnitBoxActive : null]}
                  onPress={() => setClockMode('hour')}
                  accessibilityLabel="Pick hour"
                >
                  <Text style={[styles.clockTimeDigits, clockMode === 'hour' ? { color: Palette.warmApricot } : null]}>
                    {clockHour.toString().padStart(2, '0')}
                  </Text>
                </Pressable>

                <Text style={styles.clockColon}>:</Text>

                <Pressable
                  style={[styles.clockTimeUnitBox, clockMode === 'minute' ? styles.clockTimeUnitBoxActive : null]}
                  onPress={() => setClockMode('minute')}
                  accessibilityLabel="Pick minute"
                >
                  <Text style={[styles.clockTimeDigits, clockMode === 'minute' ? { color: Palette.warmApricot } : null]}>
                    {clockMinute.toString().padStart(2, '0')}
                  </Text>
                </Pressable>

                <View style={styles.clockAmPmWrapper}>
                  <Pressable
                    style={[styles.clockAmPmBtn, clockPeriod === 'AM' ? styles.clockAmPmBtnActive : null]}
                    onPress={() => setClockPeriod('AM')}
                  >
                    <Text style={[styles.clockAmPmText, clockPeriod === 'AM' ? styles.clockAmPmTextActive : null]}>AM</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.clockAmPmBtn, clockPeriod === 'PM' ? styles.clockAmPmBtnActive : null]}
                    onPress={() => setClockPeriod('PM')}
                  >
                    <Text style={[styles.clockAmPmText, clockPeriod === 'PM' ? styles.clockAmPmTextActive : null]}>PM</Text>
                  </Pressable>
                </View>
              </View>

              <Text style={[styles.fieldSubLabel, { fontSize: fs(10.5), marginBottom: 8, textAlign: 'center' }]}>
                {clockMode === 'hour' ? 'SELECT HOUR' : 'SELECT MINUTE'}
              </Text>

              {clockMode === 'hour' ? (
                <View style={styles.clockGrid}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((hr) => (
                    <Pressable
                      key={hr}
                      style={[styles.clockGridCell, clockHour === hr ? styles.clockGridCellActive : null]}
                      onPress={() => {
                        setClockHour(hr);
                        setClockMode('minute');
                      }}
                    >
                      <Text style={[styles.clockGridCellText, clockHour === hr ? styles.clockGridCellTextActive : null]}>
                        {hr}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : (
                <View style={styles.clockGrid}>
                  {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((mn) => (
                    <Pressable
                      key={mn}
                      style={[styles.clockGridCell, clockMinute === mn ? styles.clockGridCellActive : null]}
                      onPress={() => {
                        setClockMinute(mn);
                      }}
                    >
                      <Text style={[styles.clockGridCellText, clockMinute === mn ? styles.clockGridCellTextActive : null]}>
                        :{mn.toString().padStart(2, '0')}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}

              <View style={styles.clockActionsRow}>
                <Pressable style={styles.clockClearBtn} onPress={handleClearClockTime}>
                  <Text style={styles.clockClearBtnText}>Clear</Text>
                </Pressable>
                <Pressable
                  style={styles.clockSetBtn}
                  onPress={() => handleApplyClockTime()}
                >
                  <Text style={styles.clockSetBtnText}>Done</Text>
                </Pressable>
              </View>
            </View>
          )}

          {showListPicker && (
            <View style={[styles.chipsSelectionRow, { marginBottom: 12, flexWrap: 'wrap' }]}>
              {['Personal', 'Work', 'Wellness', 'College'].map((cat) => (
                <Pressable
                  key={cat}
                  style={[styles.chipButton, newTaskCategory === cat ? styles.chipButtonActive : null]}
                  onPress={() => {
                    setNewTaskCategory(cat);
                    setShowListPicker(false);
                  }}
                >
                  <Text style={[styles.chipButtonText, newTaskCategory === cat ? { color: Palette.warmApricot } : null, { fontSize: fs(11.5) }]}>
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          <Pressable
            style={styles.moreOptionsToggleRow}
            onPress={() => setShowMoreAddFields((prev) => !prev)}
            accessibilityLabel="Toggle more options"
          >
            <Plus size={sc(13)} color={Palette.obsidianTextMuted} style={showMoreAddFields ? { transform: [{ rotate: '45deg' }] } : undefined} />
            <Text style={[styles.moreOptionsToggleText, { fontSize: fs(12) }]}>
              {showMoreAddFields ? 'Fewer options' : 'More options'}
            </Text>
          </Pressable>

          {showMoreAddFields && (
            <View style={styles.moreOptionsContainer}>
              <TextInput
                style={[styles.sheetSubtitleInput, { fontSize: fs(13), minHeight: 44, marginTop: 4 }]}
                placeholder="Notes or description (optional)..."
                placeholderTextColor={Palette.obsidianTextSubtle}
                value={newTaskDescription}
                onChangeText={setNewTaskDescription}
                multiline
              />

              <Text style={[styles.fieldSubLabel, { fontSize: fs(10.5), marginTop: 12 }]}>REMINDER</Text>
              <View style={[styles.chipsSelectionRow, { flexWrap: 'wrap' }]}>
                {['None', 'At time', '15m before', '1h before', '1d before'].map((rem) => (
                  <Pressable
                    key={rem}
                    style={[styles.chipButton, newTaskReminder === rem ? styles.chipButtonActive : null]}
                    onPress={() => setNewTaskReminder(rem)}
                  >
                    <Bell size={sc(12)} color={newTaskReminder === rem ? Palette.warmApricot : Palette.obsidianTextMuted} />
                    <Text style={[styles.chipButtonText, newTaskReminder === rem ? { color: Palette.warmApricot } : null, { fontSize: fs(11.5) }]}>
                      {rem}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={[styles.fieldSubLabel, { fontSize: fs(10.5), marginTop: 12 }]}>SUBTASKS</Text>
              <View style={styles.subtaskInputRow}>
                <TextInput
                  style={[styles.subtaskTextInput, { fontSize: fs(13) }]}
                  placeholder="Add subtask..."
                  placeholderTextColor={Palette.obsidianTextSubtle}
                  value={newTaskSubtaskInput}
                  onChangeText={setNewTaskSubtaskInput}
                  onSubmitEditing={handleAddSubtaskDraft}
                />
                <Pressable style={styles.subtaskAddBtn} onPress={handleAddSubtaskDraft}>
                  <Plus size={sc(14)} color="#FAF5EE" />
                </Pressable>
              </View>

              {newTaskSubtasks.map((st, i) => (
                <View key={st.id} style={styles.draftSubtaskRow}>
                  <Circle size={sc(10)} color={Palette.warmApricot} />
                  <Text style={[styles.draftSubtaskText, { fontSize: fs(12.5) }]}>{st.text}</Text>
                  <Pressable onPress={() => setNewTaskSubtasks((prev) => prev.filter((_, idx) => idx !== i))}>
                    <X size={sc(12)} color={Palette.obsidianTextMuted} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}

          <Pressable
            style={[styles.primarySaveButton, !newTaskTitle.trim() ? styles.primarySaveButtonDisabled : null, { marginTop: 16 }]}
            onPress={handleSaveTask}
            accessibilityLabel="Save task"
            disabled={!newTaskTitle.trim()}
          >
            <Text style={[styles.primarySaveButtonText, { fontSize: fs(14) }]}>Save Task</Text>
          </Pressable>
        </ScrollView>
      </PullableBottomSheet>

      <PullableBottomSheet
        visible={!!selectedTask}
        onClose={() => setSelectedTask(null)}
      >
        {selectedTask && (
          <>
            <Text style={[styles.sheetHeading, { fontSize: fs(18) }]}>{selectedTask.title}</Text>
            <Text style={[styles.sheetSubheading, { fontSize: fs(12) }]}>
              {selectedTask.list.toUpperCase()} · {formatTaskDueDateDisplay(selectedTask.dueDate)}
            </Text>

            <View style={styles.taskDetailSubtasksBox}>
              <Text style={[styles.fieldSubLabel, { fontSize: fs(11) }]}>SUBTASKS</Text>
              {(selectedTask.subtasks || []).map((st) => (
                <Pressable
                  key={st.id}
                  style={styles.subtaskCheckRow}
                  onPress={() => {
                    toggleSubtask(selectedTask.id, st.id);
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
                <Pressable style={styles.subtaskAddBtn} onPress={handleAddDetailSubtask}>
                  <Plus size={sc(14)} color="#FAF5EE" />
                </Pressable>
              </View>
            </View>

            <View style={styles.sheetActionsList}>
              <Pressable
                style={styles.sheetActionRow}
                onPress={() => {
                  toggleTask(selectedTask.id);
                  setSelectedTask(null);
                }}
              >
                <CheckCircle2 size={sc(18)} color={Palette.warmApricot} />
                <Text style={[styles.sheetActionText, { fontSize: fs(14) }]}>
                  {selectedTask.completed ? 'Mark as incomplete' : 'Mark as complete'}
                </Text>
              </Pressable>

              <Pressable
                style={styles.sheetActionRow}
                onPress={() => {
                  const nextDate = getNextRescheduleDate(selectedTask.dueDate);
                  updateTask(selectedTask.id, { dueDate: nextDate });
                  setSelectedTask((prev) => prev ? { ...prev, dueDate: nextDate } : null);
                }}
              >
                <CalendarIcon size={sc(18)} color={Palette.obsidianTextMuted} />
                <Text style={[styles.sheetActionText, { fontSize: fs(14) }]}>
                  Reschedule ({formatTaskDueDateDisplay(getNextRescheduleDate(selectedTask.dueDate))})
                </Text>
              </Pressable>

              <Pressable
                style={styles.sheetActionRow}
                onPress={() => {
                  const categories = ['Personal', 'College', 'Wellness', 'Work'];
                  const nextIdx = (categories.indexOf(selectedTask.list) + 1) % categories.length;
                  const nextCat = categories[nextIdx];
                  updateTask(selectedTask.id, { list: nextCat });
                  setSelectedTask((prev) => prev ? { ...prev, list: nextCat } : null);
                }}
              >
                <Folder size={sc(18)} color={Palette.obsidianTextMuted} />
                <Text style={[styles.sheetActionText, { fontSize: fs(14) }]}>
                  Move to {selectedTask.list === 'Personal' ? 'College' : 'Personal'}
                </Text>
              </Pressable>

              <Pressable
                style={styles.sheetActionRow}
                onPress={() => {
                  deleteTask(selectedTask.id);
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
        visible={!!selectedHabit}
        onClose={() => setSelectedHabit(null)}
      >
        {activeSelectedHabit && (
          <ScrollView
            style={{ maxHeight: 580 }}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.habitDetailsHeaderCenter}>
              <View style={styles.habitHeroIconBox}>
                {renderHabitIcon(activeSelectedHabit.icon, sc(44), Palette.ctaBg)}
                {activeSelectedHabit.icon === 'plant' && <View style={styles.sproutGroundLine} />}
              </View>
              <Text style={[styles.habitDetailTitle, { fontSize: fs(22) }]}>{activeSelectedHabit.name}</Text>
              <Text style={[styles.habitDetailSub, { fontSize: fs(12.5) }]}>
                {activeSelectedHabit.paused ? 'Paused' : activeSelectedHabit.frequency}
              </Text>
            </View>

            <View style={styles.habitWeekStripWithLabels}>
              <View style={styles.habitWeekdayLabelsRow}>
                {currentWeekDays.map((day) => (
                  <Text
                    key={day.dateStr}
                    style={[
                      styles.habitWeekdayLabelText,
                      day.isToday && styles.habitWeekdayLabelTextToday,
                      { fontSize: fs(11) }
                    ]}
                  >
                    {day.fullLabel}
                  </Text>
                ))}
              </View>
              <View style={styles.habitWeekdayDotsRow}>
                {currentWeekDays.map((day) => {
                  const isScheduled = isHabitScheduledOn(activeSelectedHabit, day.dateStr);
                  const isDone = activeSelectedHabit.completedDates && activeSelectedHabit.completedDates.includes(day.dateStr);

                  return (
                    <Pressable
                      key={day.dateStr}
                      disabled={day.isFuture}
                      style={styles.habitWeekdayDotItem}
                      onPress={() => {
                        toggleHabit(activeSelectedHabit.id, day.dateStr);
                      }}
                      accessibilityLabel={`${day.fullLabel} ${!isScheduled ? 'rest day' : isDone ? 'completed' : 'incomplete'}`}
                    >
                      <View
                        style={[
                          styles.habitDetailDot,
                          !isScheduled
                            ? styles.habitDotRestDetail
                            : isDone
                              ? styles.habitDotCompleted
                              : day.isToday
                                ? styles.habitDotTodayIncomplete
                                : day.isFuture
                                  ? styles.habitDotFuture
                                  : styles.habitDotIncomplete
                        ]}
                      >
                        {!isScheduled ? (
                          <View style={styles.habitRestDetailDash} />
                        ) : isDone ? (
                          <Check size={sc(10)} color="#0C0A09" strokeWidth={3} />
                        ) : null}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.habitStreakCenterCard}>
              <Flame size={sc(28)} color={Palette.warmApricot} strokeWidth={1.8} />
              <View style={styles.habitStreakTextBlock}>
                <Text style={[styles.streakCardLabel, { fontSize: fs(11) }]}>Current Streak</Text>
                <Text style={[styles.streakCardNumber, { fontSize: fs(23) }]}>
                  {activeSelectedHabit.streak} days
                </Text>
                <Text style={[styles.streakCardQuote, { fontSize: fs(12) }]}>
                  {activeSelectedHabit.quote || 'Keep going!'}
                </Text>
              </View>
              <View style={{ width: sc(28) }} />
            </View>

            <View style={styles.habitDetailsGroupCard}>
              <Pressable
                style={styles.habitGroupRow}
                onPress={() => {
                  const freqs = ['Daily', 'Weekdays', 'Weekends'];
                  const nextIdx = (freqs.indexOf(activeSelectedHabit.frequency) + 1) % freqs.length;
                  const nextFreq = freqs[nextIdx];
                  updateHabit(activeSelectedHabit.id, { frequency: nextFreq, schedule: nextFreq });
                  setSelectedHabit((prev) => (prev ? { ...prev, frequency: nextFreq, schedule: nextFreq } : null));
                }}
              >
                <CalendarIcon size={sc(18)} color={Palette.obsidianTextMuted} />
                <Text style={[styles.habitGroupRowLabel, { fontSize: fs(14) }]}>Schedule</Text>
                <Text style={[styles.habitGroupRowValue, { fontSize: fs(13) }]}>
                  {activeSelectedHabit.schedule || activeSelectedHabit.frequency}
                </Text>
                <ChevronRight size={sc(16)} color={Palette.obsidianTextMuted} />
              </Pressable>

              <View style={styles.habitGroupDivider} />

              <Pressable
                style={styles.habitGroupRow}
                onPress={() => {
                  const reminders = ['7:00 AM', '8:30 AM', '1:00 PM', '6:00 PM', '9:00 PM', 'None'];
                  const nextIdx = (reminders.indexOf(activeSelectedHabit.reminder) + 1) % reminders.length;
                  const nextRem = reminders[nextIdx];
                  updateHabit(activeSelectedHabit.id, { reminder: nextRem });
                  setSelectedHabit((prev) => (prev ? { ...prev, reminder: nextRem } : null));
                }}
              >
                <Bell size={sc(18)} color={Palette.obsidianTextMuted} />
                <Text style={[styles.habitGroupRowLabel, { fontSize: fs(14) }]}>Reminder</Text>
                <Text style={[styles.habitGroupRowValue, { fontSize: fs(13) }]}>
                  {activeSelectedHabit.reminder || '9:00 PM'}
                </Text>
                <ChevronRight size={sc(16)} color={Palette.obsidianTextMuted} />
              </Pressable>
            </View>

            <View style={styles.habitDetailsGroupCard}>
              <Pressable
                style={styles.habitGroupRow}
                onPress={() => setShowHabitHistoryModal(true)}
              >
                <History size={sc(18)} color={Palette.obsidianTextMuted} />
                <Text style={[styles.habitGroupRowLabel, { fontSize: fs(14) }]}>View History</Text>
                <ChevronRight size={sc(16)} color={Palette.obsidianTextMuted} style={{ marginLeft: 'auto' }} />
              </Pressable>

              <View style={styles.habitGroupDivider} />

              <Pressable
                style={styles.habitGroupRow}
                onPress={() => {
                  toggleHabitPause(activeSelectedHabit.id);
                  setSelectedHabit((prev) => (prev ? { ...prev, paused: !prev.paused } : null));
                }}
              >
                {activeSelectedHabit.paused ? (
                  <Play size={sc(18)} color={Palette.warmApricot} />
                ) : (
                  <Pause size={sc(18)} color={Palette.obsidianTextMuted} />
                )}
                <Text style={[styles.habitGroupRowLabel, { fontSize: fs(14) }]}>
                  {activeSelectedHabit.paused ? 'Resume Habit' : 'Pause Habit'}
                </Text>
                <ChevronRight size={sc(16)} color={Palette.obsidianTextMuted} style={{ marginLeft: 'auto' }} />
              </Pressable>
            </View>

            <View style={styles.habitDetailsGroupCard}>
              <Pressable
                style={styles.habitGroupRow}
                onPress={() => {
                  deleteHabit(activeSelectedHabit.id);
                  setSelectedHabit(null);
                }}
              >
                <Trash2 size={sc(18)} color={Palette.destructiveText} />
                <Text style={[styles.habitGroupRowLabel, { color: Palette.destructiveText, fontSize: fs(14) }]}>
                  Delete Habit
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        )}
      </PullableBottomSheet>

      <PullableBottomSheet
        visible={showAddHabitModal}
        onClose={() => {
          setShowAddHabitModal(false);
          setShowHabitTimePicker(false);
          setShowHabitIconPicker(false);
          setShowHabitWhy(false);
        }}
        avoidKeyboard
      >
        <Text style={[styles.sheetHeading, { fontSize: fs(19), marginBottom: 12 }]}>New habit</Text>

        <ScrollView
          style={{ maxHeight: 520 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <TextInput
            style={[styles.sheetTitleInput, { fontSize: fs(16), marginBottom: 10 }]}
            placeholder="Habit name (e.g. Read)"
            placeholderTextColor={Palette.obsidianTextSubtle}
            value={newHabitName}
            onChangeText={setNewHabitName}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={() => {
              if (newHabitName.trim()) {
                handleCreateHabit();
              }
            }}
          />

          <View style={styles.chipsSelectionRow}>
            {(['Daily', 'Weekdays', 'Custom'] as const).map((freq) => (
              <Pressable
                key={freq}
                style={[styles.chipButton, newHabitFrequency === freq ? styles.chipButtonActive : null]}
                onPress={() => {
                  setNewHabitFrequency(freq);
                  if (freq === 'Daily') {
                    setNewHabitDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
                  } else if (freq === 'Weekdays') {
                    setNewHabitDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
                  }
                }}
              >
                <Text
                  style={[
                    styles.chipButtonText,
                    newHabitFrequency === freq ? { color: Palette.warmApricot } : null,
                    { fontSize: fs(12) }
                  ]}
                >
                  {freq}
                </Text>
              </Pressable>
            ))}
          </View>

          {newHabitFrequency === 'Custom' && (
            <View style={[styles.habitDaysToggleRow, { marginTop: 8, marginBottom: 4 }]}>
              {[
                { day: 'Mon', label: 'M' },
                { day: 'Tue', label: 'T' },
                { day: 'Wed', label: 'W' },
                { day: 'Thu', label: 'T' },
                { day: 'Fri', label: 'F' },
                { day: 'Sat', label: 'S' },
                { day: 'Sun', label: 'S' }
              ].map(({ day, label }) => {
                const active = newHabitDays.includes(day);
                return (
                  <Pressable
                    key={day}
                    style={[styles.habitDayPill, active ? styles.habitDayPillActive : null]}
                    onPress={() => {
                      if (active) {
                        if (newHabitDays.length > 1) {
                          setNewHabitDays(newHabitDays.filter((d) => d !== day));
                        }
                      } else {
                        setNewHabitDays([...newHabitDays, day]);
                      }
                    }}
                    accessibilityLabel={day}
                  >
                    <Text style={[styles.habitDayPillText, active ? styles.habitDayPillTextActive : null]}>
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          <View style={[styles.chipsSelectionRow, { marginTop: 8, marginBottom: 8 }]}>
            <Pressable
              style={[
                styles.chipButton,
                newHabitReminderEnabled ? styles.chipButtonActive : null
              ]}
              onPress={() => {
                if (!newHabitReminderEnabled) {
                  setNewHabitReminderEnabled(true);
                  setNewHabitReminder('8:00 AM');
                  openHabitTimePicker('8:00 AM');
                } else {
                  openHabitTimePicker(newHabitReminder);
                }
              }}
              accessibilityLabel="Habit reminder"
            >
              <Bell
                size={sc(13)}
                color={newHabitReminderEnabled ? Palette.warmApricot : Palette.obsidianTextMuted}
              />
              <Text
                style={[
                  styles.chipButtonText,
                  newHabitReminderEnabled ? { color: Palette.warmApricot } : null,
                  { fontSize: fs(12) }
                ]}
              >
                {newHabitReminderEnabled ? newHabitReminder : 'Remind me'}
              </Text>
              {newHabitReminderEnabled && (
                <Pressable
                  hitSlop={6}
                  onPress={(e) => {
                    e.stopPropagation();
                    handleClearHabitClockTime();
                  }}
                  accessibilityLabel="Clear habit reminder"
                >
                  <X size={sc(11)} color={Palette.warmApricot} />
                </Pressable>
              )}
            </Pressable>

            <Pressable
              style={[styles.chipButton, showHabitIconPicker ? styles.chipButtonActive : null]}
              onPress={() => {
                setShowHabitIconPicker((prev) => !prev);
                setShowHabitTimePicker(false);
              }}
              accessibilityLabel="Select habit icon"
            >
              {renderHabitIcon(newHabitIcon, sc(13), Palette.warmApricot)}
              <Text style={[styles.chipButtonText, { color: Palette.warmApricot, fontSize: fs(12) }]}>
                Icon
              </Text>
              <ChevronDown size={sc(11)} color={Palette.warmApricot} />
            </Pressable>
          </View>

          {showHabitTimePicker && (
            <View style={styles.clockPickerContainer}>
              <View style={styles.clockDisplayRow}>
                <Pressable
                  style={[styles.clockTimeUnitBox, clockMode === 'hour' ? styles.clockTimeUnitBoxActive : null]}
                  onPress={() => setClockMode('hour')}
                  accessibilityLabel="Pick hour"
                >
                  <Text style={[styles.clockTimeDigits, clockMode === 'hour' ? { color: Palette.warmApricot } : null]}>
                    {clockHour.toString().padStart(2, '0')}
                  </Text>
                </Pressable>

                <Text style={styles.clockColon}>:</Text>

                <Pressable
                  style={[styles.clockTimeUnitBox, clockMode === 'minute' ? styles.clockTimeUnitBoxActive : null]}
                  onPress={() => setClockMode('minute')}
                  accessibilityLabel="Pick minute"
                >
                  <Text style={[styles.clockTimeDigits, clockMode === 'minute' ? { color: Palette.warmApricot } : null]}>
                    {clockMinute.toString().padStart(2, '0')}
                  </Text>
                </Pressable>

                <View style={styles.clockAmPmWrapper}>
                  <Pressable
                    style={[styles.clockAmPmBtn, clockPeriod === 'AM' ? styles.clockAmPmBtnActive : null]}
                    onPress={() => setClockPeriod('AM')}
                  >
                    <Text style={[styles.clockAmPmText, clockPeriod === 'AM' ? styles.clockAmPmTextActive : null]}>AM</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.clockAmPmBtn, clockPeriod === 'PM' ? styles.clockAmPmBtnActive : null]}
                    onPress={() => setClockPeriod('PM')}
                  >
                    <Text style={[styles.clockAmPmText, clockPeriod === 'PM' ? styles.clockAmPmTextActive : null]}>PM</Text>
                  </Pressable>
                </View>
              </View>

              <Text style={[styles.fieldSubLabel, { fontSize: fs(10.5), marginBottom: 8, textAlign: 'center' }]}>
                {clockMode === 'hour' ? 'SELECT HOUR' : 'SELECT MINUTE'}
              </Text>

              {clockMode === 'hour' ? (
                <View style={styles.clockGrid}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((hr) => (
                    <Pressable
                      key={hr}
                      style={[styles.clockGridCell, clockHour === hr ? styles.clockGridCellActive : null]}
                      onPress={() => {
                        setClockHour(hr);
                        setClockMode('minute');
                      }}
                    >
                      <Text style={[styles.clockGridCellText, clockHour === hr ? styles.clockGridCellTextActive : null]}>
                        {hr}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : (
                <View style={styles.clockGrid}>
                  {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((mn) => (
                    <Pressable
                      key={mn}
                      style={[styles.clockGridCell, clockMinute === mn ? styles.clockGridCellActive : null]}
                      onPress={() => {
                        setClockMinute(mn);
                      }}
                    >
                      <Text style={[styles.clockGridCellText, clockMinute === mn ? styles.clockGridCellTextActive : null]}>
                        :{mn.toString().padStart(2, '0')}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}

              <View style={styles.clockActionsRow}>
                <Pressable style={styles.clockClearBtn} onPress={handleClearHabitClockTime}>
                  <Text style={styles.clockClearBtnText}>Clear</Text>
                </Pressable>
                <Pressable
                  style={styles.clockSetBtn}
                  onPress={() => handleApplyHabitClockTime()}
                >
                  <Text style={styles.clockSetBtnText}>Done</Text>
                </Pressable>
              </View>
            </View>
          )}

          {showHabitIconPicker && (
            <View style={[styles.iconSelectionRow, { marginBottom: 10 }]}>
              {(['plant', 'run', 'water', 'book', 'flame', 'bell', 'calendar', 'clock'] as const).map((ic) => (
                <Pressable
                  key={ic}
                  style={[styles.iconChoiceBtn, newHabitIcon === ic ? styles.iconChoiceBtnActive : null]}
                  onPress={() => {
                    setNewHabitIcon(ic);
                    setShowHabitIconPicker(false);
                  }}
                >
                  {renderHabitIcon(ic, sc(18), newHabitIcon === ic ? Palette.ctaBg : '#FAF5EE')}
                </Pressable>
              ))}
            </View>
          )}

          <Pressable
            style={styles.moreOptionsToggleRow}
            onPress={() => setShowHabitWhy((prev) => !prev)}
          >
            <Plus size={sc(13)} color={Palette.obsidianTextMuted} />
            <Text style={[styles.moreOptionsToggleText, { fontSize: fs(12) }]}>
              {showHabitWhy ? 'Hide why' : 'Add why'}
            </Text>
          </Pressable>

          {showHabitWhy && (
            <View style={[styles.moreOptionsContainer, { marginBottom: 12 }]}>
              <TextInput
                style={[styles.subtaskTextInput, { fontSize: fs(13), minHeight: 40, marginTop: 4 }]}
                placeholder="Why does this habit matter to you? (optional)..."
                placeholderTextColor={Palette.obsidianTextSubtle}
                value={newHabitMotivation}
                onChangeText={setNewHabitMotivation}
                multiline
              />
            </View>
          )}

          <Pressable
            style={[styles.primarySaveButton, !newHabitName.trim() ? styles.primarySaveButtonDisabled : null]}
            onPress={handleCreateHabit}
            disabled={!newHabitName.trim()}
          >
            <Text style={[styles.primarySaveButtonText, { fontSize: fs(14) }]}>Save habit</Text>
          </Pressable>
        </ScrollView>
      </PullableBottomSheet>

      <PullableBottomSheet
        visible={showHabitHistoryModal && !!activeSelectedHabit}
        onClose={() => setShowHabitHistoryModal(false)}
      >
        {activeSelectedHabit && (
          <>
            <Text style={[styles.sheetHeading, { fontSize: fs(18) }]}>Habit History</Text>
            <Text style={[styles.sheetSubheading, { fontSize: fs(12) }]}>
              {activeSelectedHabit.name} · {activeSelectedHabit.totalDays} Total Completions
            </Text>

            <View style={styles.historyListContainer}>
              {activeSelectedHabit.completedDates.slice(0, 10).map((d) => (
                <View key={d} style={styles.historyRow}>
                  <Check size={sc(14)} color={Palette.warmApricot} />
                  <Text style={[styles.historyRowDate, { fontSize: fs(13) }]}>{d}</Text>
                  <Text style={[styles.historyRowStatus, { fontSize: fs(11.5) }]}>Completed</Text>
                </View>
              ))}
              {activeSelectedHabit.completedDates.length === 0 && (
                <Text style={[styles.emptyListText, { fontSize: fs(13), marginVertical: 14 }]}>
                  No completions recorded yet.
                </Text>
              )}
            </View>

            <Pressable
              style={styles.primarySaveButton}
              onPress={() => setShowHabitHistoryModal(false)}
            >
              <Text style={[styles.primarySaveButtonText, { fontSize: fs(14) }]}>Done</Text>
            </Pressable>
          </>
        )}
      </PullableBottomSheet>

      <StartGoalModal
        visible={showStartGoal}
        onClose={() => setShowStartGoal(false)}
        onStart={(behavior, targetDays, whyIStarted) => {
          setupReset(behavior, targetDays, whyIStarted);
          showLetGoToast('Goal started. One day at a time.');
        }}
      />

      <ThePauseModal
        visible={showPauseModal}
        onClose={() => setShowPauseModal(false)}
        onUrgeResisted={() => {
          recordUrgeResisted();
        }}
        onLogSlip={() => {
          setShowPauseModal(false);
          setTimeout(() => {
            setShowSlipModal(true);
          }, 350);
        }}
      />

      <SlipReflectionModal
        visible={showSlipModal}
        cleanStreakDays={reset.cleanStreakDays}
        totalCleanDays={reset.totalDays}
        bestStreak={reset.bestStreak}
        onClose={() => setShowSlipModal(false)}
        onSubmit={(trigger, note) => {
          recordSlip(trigger, note);
          showLetGoToast("Reflection saved. You're starting fresh, and that takes courage.");
        }}
      />

      <MilestoneCelebrationModal
        visible={showMilestoneModal}
        days={milestoneModalDays}
        isEarned={milestoneModalEarned}
        daysLeft={milestoneModalDaysLeft}
        onClose={() => setShowMilestoneModal(false)}
      />

      <GoalDetailsModal
        visible={showGoalDetails}
        reset={reset}
        onClose={() => setShowGoalDetails(false)}
        onUpdateGoal={(updates) => {
          updateReset(updates);
        }}
        onEndGoal={() => {
          endReset();
        }}
      />

      <FireflyJarModal
        visible={showFireflyJar}
        fireflies={fireflies}
        onClose={() => setShowFireflyJar(false)}
        onReleaseAll={() => {
          releaseAllFireflies();
        }}
      />

      <PullableBottomSheet
        visible={showEditWhySheet}
        onClose={() => setShowEditWhySheet(false)}
        avoidKeyboard
      >
        <Text style={[styles.sheetHeading, { fontSize: fs(18) }]}>Why I Started</Text>
        <TextInput
          style={[
            styles.sheetSubtitleInput,
            { fontSize: fs(14), minHeight: 90, textAlignVertical: 'top' }
          ]}
          placeholder="What motivates you to let go? (e.g. I want my time and attention back)"
          placeholderTextColor={Palette.obsidianTextSubtle}
          value={editWhyText}
          onChangeText={setEditWhyText}
          multiline
          autoFocus
        />
        <Pressable
          style={[styles.primarySaveButton, !editWhyText.trim() ? styles.primarySaveButtonDisabled : null]}
          onPress={() => {
            updateReset({ whyIStarted: editWhyText.trim() });
            setShowEditWhySheet(false);
          }}
          accessibilityLabel="Save reason"
          disabled={!editWhyText.trim()}
        >
          <Text style={[styles.primarySaveButtonText, { fontSize: fs(14) }]}>Save</Text>
        </Pressable>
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
  rootContainer: {
    flex: 1,
    backgroundColor: Palette.obsidianBg
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14
  },
  headerTitle: {
    ...font('serif', '600'),
    color: Palette.obsidianText,
    letterSpacing: -0.3
  },
  headerSearchBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center'
  },
  primaryTabsBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderBottomWidth: 1,
    borderBottomColor: Palette.obsidianBorderSubtle,
    paddingHorizontal: 12,
    marginTop: 8,
    marginBottom: 16
  },
  primaryTabsBarLetGo: {
    marginBottom: 0
  },
  primaryTabItem: {
    paddingVertical: 10,
    alignItems: 'center',
    position: 'relative'
  },
  primaryTabText: {
    ...font('sans', '500')
  },
  primaryTabTextActive: {
    color: Palette.obsidianText
  },
  primaryTabTextInactive: {
    color: Palette.obsidianTextMuted
  },
  primaryTabUnderline: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 2.5,
    backgroundColor: Palette.warmApricot,
    borderRadius: 1.5
  },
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
  taskContainerCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 16,
    paddingVertical: 4
  },
  taskItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingVertical: 10
  },
  taskRowDivider: {
    height: 1,
    backgroundColor: Palette.obsidianBorderSubtle
  },
  taskCheckbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    marginRight: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  taskCheckboxIncomplete: {
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    backgroundColor: 'transparent'
  },
  taskCheckboxCompleted: {
    backgroundColor: Palette.completedAccent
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
  fixedTodoIllustrationWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
    zIndex: 1,
    overflow: 'hidden'
  },
  fixedTodoIllustration: {
    width: '100%',
    aspectRatio: 2172 / 610,
    maxHeight: 145
  },
  floatingQuickAddButton: {
    position: 'absolute',
    right: 20,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Palette.ctaBg,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    zIndex: 99
  },
  habitsListContainer: {
    gap: 12
  },
  habitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingVertical: 18,
    paddingHorizontal: 16
  },
  habitCardPaused: {
    opacity: 0.65
  },
  habitIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Palette.obsidianSurfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14
  },
  habitNameText: {
    ...font('serif', '500'),
    color: Palette.obsidianText
  },
  habitFrequencyText: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  habitDotsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  habitPastDot: {
    width: 11,
    height: 11,
    borderRadius: 5.5
  },
  habitTodayDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center'
  },
  habitRightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  habitWeekCirclesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5
  },
  habitSmallCircle: {
    width: 8,
    height: 8,
    borderRadius: 4
  },
  habitTodayCheckBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center'
  },
  habitCheckBtnCompleted: {
    backgroundColor: Palette.ctaBg
  },
  habitCheckBtnIncomplete: {
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    backgroundColor: 'transparent'
  },
  habitDotCompleted: {
    backgroundColor: Palette.ctaBg
  },
  habitDotTodayIncomplete: {
    borderWidth: 1.5,
    borderColor: Palette.ctaBg,
    backgroundColor: 'transparent'
  },
  habitDotIncomplete: {
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    backgroundColor: 'transparent'
  },
  habitDotFuture: {
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    backgroundColor: 'transparent'
  },
  habitDotRestWrapper: {
    width: 8,
    height: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  habitDotRestDash: {
    width: 5,
    height: 1.8,
    borderRadius: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.22)'
  },
  habitDotRestDetail: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  habitRestDetailDash: {
    width: 6,
    height: 1.8,
    borderRadius: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.22)'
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
  habitWeekdayLabelTextToday: {
    color: Palette.ctaBg,
    fontWeight: '600'
  },
  consistencyCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 18,
    marginTop: 16
  },
  consistencyHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14
  },
  consistencyTitle: {
    ...font('serif', '600'),
    color: Palette.obsidianText
  },
  consistencySubTag: {
    ...font('mono', '500'),
    color: Palette.obsidianTextMuted
  },
  consistencyBarsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 8
  },
  barColumn: {
    alignItems: 'center',
    gap: 6
  },
  barTrack: {
    width: 30,
    height: 64,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    justifyContent: 'flex-end',
    overflow: 'hidden'
  },
  barRestDash: {
    width: 8,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignSelf: 'center',
    marginVertical: 'auto'
  },
  barFill: {
    width: '100%',
    borderRadius: 8
  },
  barDayLabel: {
    ...font('mono', '400'),
    color: Palette.obsidianTextMuted
  },
  barDayLabelToday: {
    color: Palette.ctaBg,
    fontWeight: '600'
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'flex-end'
  },
  bottomSheetCard: {
    width: '100%',
    backgroundColor: '#18120E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32
  },
  sheetDragHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignSelf: 'center',
    marginBottom: 14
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
  sheetSubtitleInput: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 14,
    paddingVertical: 10,
    ...font('sans', '400'),
    color: Palette.obsidianText,
    marginTop: 8,
    marginBottom: 4
  },
  calendarPickerContainer: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 12,
    marginTop: 10,
    marginBottom: 12
  },
  calendarHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 4
  },
  calendarNavBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Palette.obsidianSurfaceElevated,
    alignItems: 'center',
    justifyContent: 'center'
  },
  calendarMonthTitle: {
    ...font('serif', '600'),
    color: Palette.obsidianText
  },
  calendarWeekdaysHeader: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 6
  },
  calendarWeekdayLabel: {
    ...font('mono', '500'),
    color: Palette.obsidianTextMuted,
    width: 32,
    textAlign: 'center'
  },
  calendarDaysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around'
  },
  calendarDayCell: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2
  },
  calendarDayCellActive: {
    backgroundColor: Palette.ctaBg
  },
  calendarDayCellToday: {
    borderWidth: 1,
    borderColor: Palette.warmApricot
  },
  calendarDayNumber: {
    ...font('mono', '400'),
    color: Palette.obsidianText,
    fontSize: 12.5
  },
  calendarDayNumberOtherMonth: {
    color: 'rgba(255, 255, 255, 0.2)'
  },
  calendarDayNumberActive: {
    color: Palette.ctaText,
    fontWeight: '700'
  },
  habitDaysToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 12
  },
  habitDayPill: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    alignItems: 'center',
    justifyContent: 'center'
  },
  habitDayPillActive: {
    backgroundColor: Palette.ctaBg,
    borderColor: Palette.ctaBg
  },
  habitDayPillText: {
    ...font('mono', '500'),
    color: Palette.obsidianTextMuted,
    fontSize: 11
  },
  habitDayPillTextActive: {
    color: Palette.ctaText,
    fontWeight: '700'
  },
  chipsSelectionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12
  },
  chipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12
  },
  chipButtonActive: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.12)'
  },
  chipButtonText: {
    ...font('sans', '500'),
    color: Palette.obsidianText
  },
  clockPickerContainer: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 14,
    marginBottom: 12
  },
  clockDisplayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    gap: 8
  },
  clockTimeUnitBox: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Palette.obsidianSurfaceElevated,
    borderWidth: 1.5,
    borderColor: 'transparent'
  },
  clockTimeUnitBoxActive: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.12)'
  },
  clockTimeDigits: {
    ...font('mono', '700'),
    fontSize: 22,
    color: Palette.obsidianText
  },
  clockColon: {
    ...font('mono', '700'),
    fontSize: 22,
    color: Palette.obsidianTextMuted
  },
  clockAmPmWrapper: {
    flexDirection: 'column',
    gap: 4,
    marginLeft: 6
  },
  clockAmPmBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: Palette.obsidianSurfaceElevated,
    borderWidth: 1,
    borderColor: 'transparent'
  },
  clockAmPmBtnActive: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.16)'
  },
  clockAmPmText: {
    ...font('mono', '600'),
    fontSize: 11,
    color: Palette.obsidianTextMuted
  },
  clockAmPmTextActive: {
    color: Palette.warmApricot
  },
  clockGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    marginBottom: 14
  },
  clockGridCell: {
    width: 44,
    height: 40,
    borderRadius: 8,
    backgroundColor: Palette.obsidianSurfaceElevated,
    borderWidth: 1,
    borderColor: Palette.obsidianBorderSubtle,
    alignItems: 'center',
    justifyContent: 'center'
  },
  clockGridCellActive: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.16)'
  },
  clockGridCellText: {
    ...font('mono', '500'),
    fontSize: 13,
    color: Palette.obsidianText
  },
  clockGridCellTextActive: {
    color: Palette.warmApricot,
    fontWeight: '700'
  },
  clockActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Palette.obsidianBorderSubtle
  },
  clockClearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8
  },
  clockClearBtnText: {
    ...font('sans', '500'),
    fontSize: 12.5,
    color: Palette.obsidianTextMuted
  },
  clockSetBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: Palette.ctaBg
  },
  clockSetBtnText: {
    ...font('sans', '600'),
    fontSize: 12.5,
    color: Palette.ctaText
  },
  moreToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 14,
    alignSelf: 'flex-start'
  },
  moreToggleText: {
    ...font('sans', '500'),
    color: Palette.obsidianTextMuted
  },
  moreFieldsContainer: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Palette.obsidianBorderSubtle
  },
  fieldSubLabel: {
    ...font('mono', '500'),
    color: Palette.obsidianTextMuted,
    marginBottom: 6
  },
  moreOptionsToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    marginTop: 2,
    marginBottom: 4
  },
  moreOptionsToggleText: {
    ...font('sans', '500'),
    color: Palette.obsidianTextMuted
  },
  moreOptionsContainer: {
    paddingTop: 6,
    paddingBottom: 6,
    borderTopWidth: 1,
    borderTopColor: Palette.obsidianBorderSubtle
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
  draftSubtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4
  },
  draftSubtaskText: {
    flex: 1,
    ...font('sans', '400'),
    color: Palette.obsidianText
  },
  primarySaveButton: {
    backgroundColor: Palette.ctaBg,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18
  },
  primarySaveButtonDisabled: {
    opacity: 0.5
  },
  primarySaveButtonText: {
    ...font('sans', '600'),
    color: Palette.ctaText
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
  taskDetailSubtasksBox: {
    marginTop: 8,
    marginBottom: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Palette.obsidianBorderSubtle
  },
  subtaskCheckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6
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
  habitDetailsHeaderCenter: {
    alignItems: 'center',
    marginBottom: 8
  },
  habitHeroIconBox: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4
  },
  sproutGroundLine: {
    width: 34,
    height: 1.5,
    backgroundColor: Palette.ctaBg,
    borderRadius: 1,
    marginTop: 4
  },
  habitDetailTitle: {
    ...font('serif', '600'),
    color: Palette.obsidianText,
    textAlign: 'center',
    marginTop: 6
  },
  habitDetailSub: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    textAlign: 'center',
    marginTop: 2
  },
  habitWeekStripWithLabels: {
    marginVertical: 14,
    paddingHorizontal: 4
  },
  habitWeekdayLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingHorizontal: 8
  },
  habitWeekdayLabelText: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    width: 36,
    textAlign: 'center'
  },
  habitWeekdayDotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8
  },
  habitWeekdayDotItem: {
    width: 36,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  habitDetailDot: {
    width: 14,
    height: 14,
    borderRadius: 7
  },
  habitStreakCenterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingVertical: 18,
    paddingHorizontal: 20,
    marginBottom: 12
  },
  habitStreakTextBlock: {
    flex: 1,
    alignItems: 'center'
  },
  streakCardLabel: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    letterSpacing: 0.2
  },
  streakCardNumber: {
    ...font('serif', '600'),
    color: Palette.obsidianText,
    marginVertical: 2
  },
  streakCardQuote: {
    ...font('serif', '400'),
    fontStyle: 'italic',
    color: Palette.obsidianTextMuted
  },
  habitDetailsGroupCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    marginBottom: 10,
    overflow: 'hidden'
  },
  habitGroupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 16
  },
  habitGroupRowLabel: {
    ...font('sans', '400'),
    color: Palette.obsidianText,
    flex: 1,
    marginLeft: 14
  },
  habitGroupRowValue: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    marginRight: 8
  },
  habitGroupDivider: {
    height: 1,
    backgroundColor: Palette.obsidianBorderSubtle,
    marginLeft: 48
  },
  iconSelectionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 6,
    justifyContent: 'center'
  },
  iconChoiceBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    alignItems: 'center',
    justifyContent: 'center'
  },
  iconChoiceBtnActive: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.15)'
  },
  historyListContainer: {
    maxHeight: 220,
    marginVertical: 10
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Palette.obsidianBorderSubtle
  },
  historyRowDate: {
    ...font('mono', '400'),
    color: Palette.obsidianText
  },
  historyRowStatus: {
    ...font('sans', '500'),
    color: Palette.warmApricot,
    marginLeft: 'auto'
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  fixedLetGoIllustrationWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 1,
    overflow: 'hidden'
  },
  fixedLetGoIllustration: {
    width: '100%',
    height: '100%'
  },
  floatingJarBtn: {
    position: 'absolute',
    top: 12,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(28, 22, 18, 0.88)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 4
  },
  letGoContainer: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 24
  },
  letGoHeroWrap: {
    alignItems: 'center',
    marginBottom: 8,
    overflow: 'visible'
  },
  activeGoalCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 20,
    marginBottom: 14
  },
  activeGoalTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  activeGoalBehaviorTitle: {
    ...font('serif', '400'),
    color: Palette.obsidianText
  },
  activeGoalStreakNum: {
    ...font('serif', '600'),
    color: Palette.obsidianText,
    textAlign: 'center',
    marginTop: 14
  },
  activeGoalStreakSub: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    textAlign: 'center',
    marginTop: 2
  },
  activeGoalTotalDaysText: {
    ...font('sans', '400'),
    color: Palette.obsidianTextSubtle,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16
  },
  activeGoalProgressBarTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#27201A',
    overflow: 'hidden'
  },
  activeGoalProgressBarFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: Palette.warmApricot
  },
  activeGoalProgressLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8
  },
  activeGoalProgressLeft: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted
  },
  activeGoalProgressRight: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted
  },
  whyStartedRow: {
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
    marginBottom: 18
  },
  whyStartedContent: {
    flex: 1
  },
  whyStartedTitle: {
    ...font('serif', '500'),
    color: Palette.obsidianText
  },
  whyStartedQuote: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  primaryUrgeCta: {
    height: 54,
    borderRadius: 27,
    backgroundColor: Palette.ctaBg,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6
  },
  primaryUrgeCtaText: {
    ...font('sans', '600'),
    color: Palette.ctaText
  },
  logSlipLink: {
    alignSelf: 'center',
    paddingVertical: 10,
    marginTop: 4
  },
  logSlipLinkText: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    textDecorationLine: 'underline'
  },
  letGoToastBanner: {
    position: 'absolute',
    top: 10,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(28, 22, 18, 0.96)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.3)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 6
  },
  letGoToastText: {
    ...font('sans', '500'),
    color: '#FAF5EE',
    flex: 1
  },
  noActiveGoalCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 24,
    alignItems: 'center',
    marginTop: 10
  },
  noGoalHeading: {
    ...font('serif', '500'),
    color: Palette.obsidianText,
    textAlign: 'center',
    marginBottom: 8
  },
  noGoalDescription: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20
  },
  startGoalCtaBtn: {
    height: 48,
    borderRadius: 24,
    backgroundColor: Palette.ctaBg,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center'
  },
  startGoalCtaBtnText: {
    ...font('sans', '600'),
    color: Palette.ctaText
  }
});
