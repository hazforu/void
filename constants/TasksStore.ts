import { useState, useEffect } from 'react';
import { Platform } from 'react-native';

export interface SubTask {
  id: string;
  text: string;
  done: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  dueDate: string;
  reminder: string;
  priority: 'Low' | 'Medium' | 'High';
  list: string;
  completed: boolean;
  subtasks: SubTask[];
  createdAt: number;
  completedAt?: string;
}

export interface HabitItem {
  id: string;
  name: string;
  category: string;
  icon: 'plant' | 'run' | 'water' | 'book' | 'flame' | 'bell' | 'calendar' | 'clock' | string;
  frequency: string;
  streak: number;
  totalDays: number;
  completedToday: boolean;
  schedule: string;
  reminder: string;
  quote: string;
  completedDates: string[];
  paused: boolean;
}

export interface UrgeRecord {
  id: string;
  date: string;
  timestamp: number;
}

export interface SlipRecord {
  id: string;
  date: string;
  trigger: string;
  note?: string;
}

export interface FireflyMemory {
  id: string;
  goalId: string;
  milestoneDays: number;
  title: string;
  message: string;
  earnedDate: string;
  released: boolean;
  releasedDate?: string;
}

export interface ResetJourney {
  id: string;
  behavior: string;
  targetDays: number;
  cleanStreakDays: number;
  bestStreak: number;
  totalDays: number;
  startDate: string;
  whyIStarted: string;
  slips: SlipRecord[];
  completedDays: string[];
  earnedMilestones: number[];
  urgesResisted: UrgeRecord[];
  active: boolean;
  completed?: boolean;
}

export const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec'
];

export function formatLocalDate(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDateStringToDate(str: string): Date {
  if (!str) return new Date();
  if (str.includes('-')) {
    const parts = str.split('-').map(Number);
    if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
      return new Date(parts[0], parts[1] - 1, parts[2]);
    }
  }
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    return parsed;
  }
  return new Date();
}

export function getDaysDifference(dateStr1: string, dateStr2: string): number {
  try {
    const dt1 = parseDateStringToDate(dateStr1);
    const dt2 = parseDateStringToDate(dateStr2);
    dt1.setHours(0, 0, 0, 0);
    dt2.setHours(0, 0, 0, 0);
    const diff = dt2.getTime() - dt1.getTime();
    return Math.max(0, Math.round(diff / 86400000));
  } catch {
    return 0;
  }
}

export function getMilestonesForTarget(targetDays: number): number[] {
  if (targetDays <= 7) return [1, 3, 5, 7];
  if (targetDays <= 14) return [3, 7, 10, 14];
  if (targetDays <= 30) return [3, 7, 14, 30];
  if (targetDays <= 60) return [7, 14, 30, 60];
  const m1 = Math.max(1, Math.round(targetDays * 0.1));
  const m2 = Math.max(m1 + 1, Math.round(targetDays * 0.25));
  const m3 = Math.max(m2 + 1, Math.round(targetDays * 0.5));
  return [m1, m2, m3, targetDays];
}

export function getPastDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return formatLocalDate(d);
}

export function calculateHabitStreak(completedDates: string[]): number {
  const set = new Set(completedDates);
  const today = formatLocalDate(new Date());
  let streak = 0;
  let checkDate = new Date();
  if (!set.has(today)) {
    checkDate.setDate(checkDate.getDate() - 1);
    if (!set.has(formatLocalDate(checkDate))) {
      return 0;
    }
  }
  while (set.has(formatLocalDate(checkDate))) {
    streak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }
  return streak;
}

export function getMondayOfWeek(d: Date = new Date()): Date {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  date.setDate(diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

export const initialTasks: TaskItem[] = [
  {
    id: 't1',
    title: 'Finish project documentation',
    description: 'Ensure clean architecture and component hierarchy are recorded.',
    dueDate: 'Today',
    reminder: '2:00 PM',
    priority: 'High',
    list: 'Personal',
    completed: true,
    subtasks: [
      { id: 'st1', text: 'Review architecture diagram', done: true },
      { id: 'st2', text: 'Document navigation structure', done: true }
    ],
    createdAt: Date.now() - 3600000 * 5
  },
  {
    id: 't2',
    title: 'Study data structures',
    description: 'Tree traversals and priority queues practice.',
    dueDate: 'Today',
    reminder: '5:30 PM',
    priority: 'High',
    list: 'College',
    completed: true,
    subtasks: [
      { id: 'st3', text: 'Binary search tree algorithms', done: true },
      { id: 'st4', text: 'Heap sort implementation', done: false }
    ],
    createdAt: Date.now() - 3600000 * 3
  },
  {
    id: 't3',
    title: 'Read 10 pages',
    description: 'Focus on chapters 4 and 5 without phone distractions.',
    dueDate: 'Today',
    reminder: '8:00 PM',
    priority: 'Medium',
    list: 'Personal',
    completed: false,
    subtasks: [],
    createdAt: Date.now() - 3600000 * 2
  },
  {
    id: 't4',
    title: 'Go for a walk',
    description: 'Gentle 20-minute evening stroll around the park.',
    dueDate: 'Today',
    reminder: '7:00 PM',
    priority: 'Low',
    list: 'Wellness',
    completed: false,
    subtasks: [],
    createdAt: Date.now() - 3600000 * 1
  },
  {
    id: 't5',
    title: 'Morning reflection & tea',
    description: 'Five minutes of mindful stillness.',
    dueDate: 'Today',
    reminder: '8:00 AM',
    priority: 'Low',
    list: 'Wellness',
    completed: true,
    subtasks: [],
    createdAt: Date.now() - 3600000 * 8
  },
  {
    id: 't6',
    title: 'Prepare biology lab report',
    description: 'Compile microscope readings and diagrams.',
    dueDate: 'Upcoming',
    reminder: 'Tomorrow 10:00 AM',
    priority: 'Medium',
    list: 'College',
    completed: false,
    subtasks: [],
    createdAt: Date.now() - 3600000 * 10
  }
];

export const initialHabits: HabitItem[] = [
  {
    id: 'h1',
    name: 'Read 10 Pages',
    category: 'Learning',
    icon: 'plant',
    frequency: 'Daily',
    streak: 12,
    totalDays: 48,
    completedToday: true,
    schedule: 'Daily',
    reminder: '9:00 PM',
    quote: 'A calmer mind, a brighter you.',
    completedDates: [
      getPastDate(6),
      getPastDate(5),
      getPastDate(4),
      getPastDate(3),
      getPastDate(2),
      getPastDate(1),
      getPastDate(0)
    ],
    paused: false
  },
  {
    id: 'h2',
    name: 'Exercise',
    category: 'Movement',
    icon: 'run',
    frequency: 'Daily',
    streak: 5,
    totalDays: 22,
    completedToday: false,
    schedule: 'Daily',
    reminder: '7:30 AM',
    quote: 'Movement is medicine for the restless soul.',
    completedDates: [
      getPastDate(5),
      getPastDate(4),
      getPastDate(3),
      getPastDate(2),
      getPastDate(1)
    ],
    paused: false
  },
  {
    id: 'h3',
    name: 'Drink Water',
    category: 'Wellness',
    icon: 'water',
    frequency: 'Daily',
    streak: 19,
    totalDays: 34,
    completedToday: true,
    schedule: 'Daily',
    reminder: 'Throughout day',
    quote: 'Hydration clears both body and mind.',
    completedDates: [
      getPastDate(6),
      getPastDate(5),
      getPastDate(4),
      getPastDate(3),
      getPastDate(2),
      getPastDate(1),
      getPastDate(0)
    ],
    paused: false
  }
];

export function syncGoalMetrics(journey: ResetJourney): ResetJourney {
  if (!journey.startDate) return journey;
  const todayStr = formatLocalDate(new Date());
  const daysSinceStart = getDaysDifference(journey.startDate, todayStr) + 1;

  const slipDates = (journey.slips || []).map((s) => s.date);
  const slipDateSet = new Set(slipDates);
  const uniqueSlipDays = slipDateSet.size;
  const totalCleanDays = Math.max(0, daysSinceStart - uniqueSlipDays);

  const hasSlippedToday = slipDateSet.has(todayStr);

  let currentStreak = 0;
  if (!hasSlippedToday) {
    if (slipDates.length === 0) {
      currentStreak = daysSinceStart;
    } else {
      const sortedSlips = [...slipDates].sort((a, b) => b.localeCompare(a));
      const latestSlipDate = sortedSlips[0];
      currentStreak = getDaysDifference(latestSlipDate, todayStr);
    }
  }

  const bestStreak = Math.max(journey.bestStreak || 0, currentStreak, totalCleanDays);

  const completedDays: string[] = [];
  const startDt = parseDateStringToDate(journey.startDate);
  const todayDt = new Date();
  startDt.setHours(0, 0, 0, 0);
  todayDt.setHours(0, 0, 0, 0);

  const cursor = new Date(startDt);
  while (cursor <= todayDt) {
    const dStr = formatLocalDate(cursor);
    if (!slipDateSet.has(dStr)) {
      completedDays.push(dStr);
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return {
    ...journey,
    cleanStreakDays: currentStreak,
    totalDays: totalCleanDays,
    bestStreak,
    completedDays
  };
}

export function autoAwardMilestones(journey: ResetJourney, existingFireflies: FireflyMemory[]): {
  journey: ResetJourney;
  fireflies: FireflyMemory[];
  hasNewFirefly: boolean;
} {
  const targetMilestones = getMilestonesForTarget(journey.targetDays);
  let updatedMilestones = [...(journey.earnedMilestones || [])];
  let newFireflies = [...existingFireflies];
  let hasNew = false;

  const milestoneTitles: Record<number, { title: string; message: string }> = {
    1: { title: 'First Step Taken', message: 'A single moment of pause changes everything.' },
    3: { title: '3 Days of Freedom', message: 'Every journey begins with a single step.' },
    5: { title: '5 Days of Freedom', message: 'A gentle rhythm of peace is taking root.' },
    7: { title: '7 Days of Freedom', message: 'A little more peace, one day at a time.' },
    10: { title: '10 Days of Freedom', message: 'Double digits of choosing peace and clarity.' },
    14: { title: '14 Days of Freedom', message: 'Quiet strength grows deeper each day.' },
    30: { title: '30 Days of Freedom', message: 'A whole month of choosing peace and clarity.' },
    60: { title: '60 Days of Freedom', message: 'Two months of living with intentional freedom.' }
  };

  const todayStr = formatLocalDate(new Date());

  targetMilestones.forEach((m) => {
    const reached = journey.cleanStreakDays >= m || journey.totalDays >= m;
    if (reached && !updatedMilestones.includes(m)) {
      updatedMilestones.push(m);
      const meta = milestoneTitles[m] || {
        title: `${m} Days of Freedom`,
        message: 'A little more peace, one day at a time.'
      };
      newFireflies.unshift({
        id: `ff_${journey.id}_${m}`,
        goalId: journey.id,
        milestoneDays: m,
        title: meta.title,
        message: meta.message,
        earnedDate: todayStr,
        released: false
      });
      hasNew = true;
    }
  });

  const isCompleted = journey.totalDays >= journey.targetDays;
  let journeyCompleted = journey.completed;
  if (isCompleted && !journeyCompleted) {
    journeyCompleted = true;
    newFireflies.unshift({
      id: `ff_${journey.id}_target_completed`,
      goalId: journey.id,
      milestoneDays: journey.targetDays,
      title: `${journey.targetDays} Days Goal Reached!`,
      message: 'You achieved your intention with gentle, quiet strength.',
      earnedDate: todayStr,
      released: false
    });
    hasNew = true;
  }

  return {
    journey: {
      ...journey,
      earnedMilestones: updatedMilestones,
      completed: journeyCompleted
    },
    fireflies: newFireflies,
    hasNewFirefly: hasNew
  };
}

export const initialReset: ResetJourney = {
  id: 'r1',
  behavior: 'No Doomscrolling',
  targetDays: 30,
  cleanStreakDays: 12,
  bestStreak: 12,
  totalDays: 12,
  startDate: getPastDate(11),
  whyIStarted: 'I want my time and attention back.',
  slips: [],
  completedDays: [
    getPastDate(11),
    getPastDate(10),
    getPastDate(9),
    getPastDate(8),
    getPastDate(7),
    getPastDate(6),
    getPastDate(5),
    getPastDate(4),
    getPastDate(3),
    getPastDate(2),
    getPastDate(1),
    getPastDate(0)
  ],
  earnedMilestones: [3, 7],
  urgesResisted: [
    { id: 'u1', date: getPastDate(2), timestamp: Date.now() - 172800000 },
    { id: 'u2', date: getPastDate(0), timestamp: Date.now() - 3600000 }
  ],
  active: true,
  completed: false
};

export const initialFireflies: FireflyMemory[] = [
  {
    id: 'ff_3',
    goalId: 'r1',
    milestoneDays: 3,
    title: '3 Days of Freedom',
    message: 'Every journey begins with a single step.',
    earnedDate: 'Nov 4, 2026',
    released: false
  },
  {
    id: 'ff_7',
    goalId: 'r1',
    milestoneDays: 7,
    title: '7 Days of Freedom',
    message: 'A little more peace, one day at a time.',
    earnedDate: 'Nov 8, 2026',
    released: false
  }
];

interface TasksState {
  tasks: TaskItem[];
  habits: HabitItem[];
  reset: ResetJourney;
  archivedGoals: ResetJourney[];
  fireflies: FireflyMemory[];
  hasUnreadFirefly: boolean;
}

const STORAGE_KEY = '@void_tasks_store_v4';

const initialEvaluated = autoAwardMilestones(syncGoalMetrics(initialReset), initialFireflies);

let currentState: TasksState = {
  tasks: [...initialTasks],
  habits: [...initialHabits],
  reset: initialEvaluated.journey,
  archivedGoals: [],
  fireflies: initialEvaluated.fireflies,
  hasUnreadFirefly: false
};

const listeners = new Set<(state: TasksState) => void>();

function notify() {
  listeners.forEach((listener) => listener(currentState));
  persistState();
}

function persistState() {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState));
    }
  } catch {}
}

function loadPersistedState() {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.tasks) && Array.isArray(parsed.habits)) {
          const todayStr = formatLocalDate(new Date());
          const habitsWithUpdatedToday = parsed.habits.map((h: HabitItem) => ({
            ...h,
            completedToday: Array.isArray(h.completedDates) && h.completedDates.includes(todayStr)
          }));
          const loadedReset = parsed.reset
            ? syncGoalMetrics({
                ...initialReset,
                ...parsed.reset,
                urgesResisted: Array.isArray(parsed.reset.urgesResisted) ? parsed.reset.urgesResisted : []
              })
            : syncGoalMetrics(initialReset);

          const { journey, fireflies: updatedFireflies, hasNewFirefly } = autoAwardMilestones(
            loadedReset,
            Array.isArray(parsed.fireflies) ? parsed.fireflies : initialFireflies
          );

          currentState = {
            tasks: parsed.tasks,
            habits: habitsWithUpdatedToday,
            reset: journey,
            archivedGoals: Array.isArray(parsed.archivedGoals) ? parsed.archivedGoals : [],
            fireflies: updatedFireflies,
            hasUnreadFirefly: Boolean(parsed.hasUnreadFirefly) || hasNewFirefly
          };
        }
      }
    }
  } catch {}
}

loadPersistedState();

export function getTasksState(): TasksState {
  return currentState;
}

export function subscribeTasksState(listener: (state: TasksState) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function toggleTaskCompletion(id: string) {
  currentState = {
    ...currentState,
    tasks: currentState.tasks.map((task) =>
      task.id === id
        ? {
            ...task,
            completed: !task.completed,
            completedAt: !task.completed ? new Date().toISOString() : undefined
          }
        : task
    )
  };
  notify();
}

export function toggleSubtaskCompletion(taskId: string, subtaskId: string) {
  currentState = {
    ...currentState,
    tasks: currentState.tasks.map((task) => {
      if (task.id !== taskId) return task;
      const updatedSubtasks = task.subtasks.map((st) =>
        st.id === subtaskId ? { ...st, done: !st.done } : st
      );
      return {
        ...task,
        subtasks: updatedSubtasks
      };
    })
  };
  notify();
}

export function addNewTask(taskData: Omit<TaskItem, 'id' | 'createdAt'>): TaskItem {
  const newTask: TaskItem = {
    ...taskData,
    id: `t_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    createdAt: Date.now()
  };
  currentState = {
    ...currentState,
    tasks: [newTask, ...currentState.tasks]
  };
  notify();
  return newTask;
}

export function updateTaskDetails(id: string, updates: Partial<TaskItem>) {
  currentState = {
    ...currentState,
    tasks: currentState.tasks.map((task) =>
      task.id === id ? { ...task, ...updates } : task
    )
  };
  notify();
}

export function removeTask(id: string) {
  currentState = {
    ...currentState,
    tasks: currentState.tasks.filter((task) => task.id !== id)
  };
  notify();
}

export function toggleHabitCompletion(id: string) {
  const todayStr = formatLocalDate(new Date());
  currentState = {
    ...currentState,
    habits: currentState.habits.map((habit) => {
      if (habit.id !== id) return habit;
      const wasDone = habit.completedDates.includes(todayStr);
      let updatedDates = [...habit.completedDates];
      if (wasDone) {
        updatedDates = updatedDates.filter((d) => d !== todayStr);
      } else {
        updatedDates.push(todayStr);
      }
      const newStreak = calculateHabitStreak(updatedDates);
      const newTotal = wasDone ? Math.max(0, habit.totalDays - 1) : habit.totalDays + 1;
      return {
        ...habit,
        completedToday: !wasDone,
        completedDates: updatedDates,
        streak: newStreak,
        totalDays: newTotal
      };
    })
  };
  notify();
}

export function toggleHabitPause(id: string) {
  currentState = {
    ...currentState,
    habits: currentState.habits.map((habit) =>
      habit.id === id ? { ...habit, paused: !habit.paused } : habit
    )
  };
  notify();
}

export function addNewHabit(habitData: Omit<HabitItem, 'id' | 'streak' | 'totalDays' | 'completedToday' | 'completedDates' | 'paused'>): HabitItem {
  const newHabit: HabitItem = {
    ...habitData,
    id: `h_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    streak: 0,
    totalDays: 0,
    completedToday: false,
    completedDates: [],
    paused: false
  };
  currentState = {
    ...currentState,
    habits: [...currentState.habits, newHabit]
  };
  notify();
  return newHabit;
}

export function updateHabitDetails(id: string, updates: Partial<HabitItem>) {
  currentState = {
    ...currentState,
    habits: currentState.habits.map((habit) =>
      habit.id === id ? { ...habit, ...updates } : habit
    )
  };
  notify();
}

export function removeHabit(id: string) {
  currentState = {
    ...currentState,
    habits: currentState.habits.filter((h) => h.id !== id)
  };
  notify();
}

export function recordUrgeResisted() {
  const now = new Date();
  const urge: UrgeRecord = {
    id: `urge_${Date.now()}`,
    date: formatLocalDate(now),
    timestamp: now.getTime()
  };
  const updatedReset = {
    ...currentState.reset,
    urgesResisted: [urge, ...(currentState.reset.urgesResisted || [])]
  };
  currentState = {
    ...currentState,
    reset: updatedReset
  };
  notify();
}

export function setupResetJourney(behavior: string, targetDays: number, whyIStarted: string) {
  const todayStr = formatLocalDate(new Date());
  const newGoal: ResetJourney = {
    id: `r_${Date.now()}`,
    behavior: behavior.trim(),
    targetDays,
    cleanStreakDays: 1,
    bestStreak: 1,
    totalDays: 1,
    startDate: todayStr,
    whyIStarted: whyIStarted.trim(),
    slips: [],
    completedDays: [todayStr],
    earnedMilestones: [],
    urgesResisted: [],
    active: true,
    completed: false
  };

  const archived = currentState.reset.active
    ? [currentState.reset, ...(currentState.archivedGoals || [])]
    : currentState.archivedGoals || [];

  const synced = syncGoalMetrics(newGoal);
  const { journey, fireflies, hasNewFirefly } = autoAwardMilestones(synced, currentState.fireflies);

  currentState = {
    ...currentState,
    reset: journey,
    archivedGoals: archived,
    fireflies,
    hasUnreadFirefly: currentState.hasUnreadFirefly || hasNewFirefly
  };
  notify();
}

export function updateResetJourney(updates: Partial<ResetJourney>) {
  const updated = syncGoalMetrics({
    ...currentState.reset,
    ...updates
  });
  const { journey, fireflies, hasNewFirefly } = autoAwardMilestones(updated, currentState.fireflies);
  currentState = {
    ...currentState,
    reset: journey,
    fireflies,
    hasUnreadFirefly: currentState.hasUnreadFirefly || hasNewFirefly
  };
  notify();
}

export function recordSlip(trigger: string, note?: string) {
  const now = new Date();
  const dateFormatted = formatLocalDate(now);
  const slip: SlipRecord = {
    id: `sl_${Date.now()}`,
    date: dateFormatted,
    trigger: trigger.trim(),
    note: note ? note.trim() : undefined
  };
  const updatedSlips = [slip, ...(currentState.reset.slips || [])];
  const synced = syncGoalMetrics({
    ...currentState.reset,
    slips: updatedSlips
  });
  currentState = {
    ...currentState,
    reset: synced
  };
  notify();
}

export function awardMilestone(milestoneDays: number): boolean {
  if (currentState.reset.earnedMilestones.includes(milestoneDays)) {
    return false;
  }
  const milestoneTitles: Record<number, { title: string; message: string }> = {
    1: { title: 'First Step Taken', message: 'A single moment of pause changes everything.' },
    3: { title: '3 Days of Freedom', message: 'Every journey begins with a single step.' },
    5: { title: '5 Days of Freedom', message: 'A gentle rhythm of peace is taking root.' },
    7: { title: '7 Days of Freedom', message: 'A little more peace, one day at a time.' },
    10: { title: '10 Days of Freedom', message: 'Double digits of choosing peace and clarity.' },
    14: { title: '14 Days of Freedom', message: 'Quiet strength grows deeper each day.' },
    30: { title: '30 Days of Freedom', message: 'A whole month of choosing peace and clarity.' },
    60: { title: '60 Days of Freedom', message: 'Two months of living with intentional freedom.' }
  };
  const meta = milestoneTitles[milestoneDays] || {
    title: `${milestoneDays} Days of Freedom`,
    message: 'A little more peace, one day at a time.'
  };
  const todayStr = formatLocalDate(new Date());
  const newMemory: FireflyMemory = {
    id: `ff_${currentState.reset.id}_${milestoneDays}`,
    goalId: currentState.reset.id,
    milestoneDays,
    title: meta.title,
    message: meta.message,
    earnedDate: todayStr,
    released: false
  };
  currentState = {
    ...currentState,
    reset: {
      ...currentState.reset,
      earnedMilestones: [...currentState.reset.earnedMilestones, milestoneDays]
    },
    fireflies: [newMemory, ...currentState.fireflies],
    hasUnreadFirefly: true
  };
  notify();
  return true;
}

export function releaseAllFireflies() {
  const now = new Date();
  const releasedFormatted = `${MONTH_NAMES[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
  currentState = {
    ...currentState,
    fireflies: currentState.fireflies.map((ff) => ({
      ...ff,
      released: true,
      releasedDate: releasedFormatted
    }))
  };
  notify();
}

export function clearUnreadFirefly() {
  if (currentState.hasUnreadFirefly) {
    currentState = {
      ...currentState,
      hasUnreadFirefly: false
    };
    notify();
  }
}

export function endResetJourney() {
  const ended = {
    ...currentState.reset,
    active: false
  };
  currentState = {
    ...currentState,
    reset: ended,
    archivedGoals: [ended, ...(currentState.archivedGoals || [])]
  };
  notify();
}

export function useTasksStore() {
  const [state, setState] = useState<TasksState>(getTasksState);

  useEffect(() => {
    return subscribeTasksState(setState);
  }, []);

  return {
    tasks: state.tasks,
    habits: state.habits,
    reset: state.reset,
    archivedGoals: state.archivedGoals,
    fireflies: state.fireflies,
    hasUnreadFirefly: state.hasUnreadFirefly,
    toggleTask: toggleTaskCompletion,
    toggleSubtask: toggleSubtaskCompletion,
    addTask: addNewTask,
    updateTask: updateTaskDetails,
    deleteTask: removeTask,
    toggleHabit: toggleHabitCompletion,
    toggleHabitPause,
    addHabit: addNewHabit,
    updateHabit: updateHabitDetails,
    deleteHabit: removeHabit,
    setupReset: setupResetJourney,
    updateReset: updateResetJourney,
    recordSlip,
    recordUrgeResisted,
    awardMilestone,
    releaseAllFireflies,
    clearUnreadFirefly,
    endReset: endResetJourney
  };
}
