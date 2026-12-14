import { useState, useEffect } from 'react';
import { AppState } from 'react-native';
import { storage } from '@/services/storage/storageAdapter';
import { trackCompleted, trackCreated } from '@/services/analytics/analytics';
import {
  scheduleTaskReminder,
  scheduleHabitReminder,
  cancelNotification,
  cancelAllScheduledNotifications
} from '@/services/notifications';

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
  time?: string;
  reminder: string;
  priority: 'Low' | 'Medium' | 'High';
  list: string;
  completed: boolean;
  subtasks: SubTask[];
  createdAt: number;
  completedAt?: string;
  notificationId?: string;
}

export interface HabitItem {
  id: string;
  name: string;
  category?: string;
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
  notificationId?: string;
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
  motivationPhoto?: string;
  slips: SlipRecord[];
  completedDays: string[];
  earnedMilestones: number[];
  urgesResisted: UrgeRecord[];
  active: boolean;
  completed?: boolean;
}

import {
  MONTH_NAMES,
  WEEKDAY_NAMES,
  formatLocalDate,
  parseDateStringToDate,
  getDaysDifference,
  getPastDate,
  getMondayOfWeek,
  isTaskDueToday,
  isTaskOverdue,
  formatTaskDueDateDisplay,
  getNextRescheduleDate,
  resolveDueDateToIso
} from '@/utils/date';

export {
  MONTH_NAMES,
  formatLocalDate,
  parseDateStringToDate,
  getDaysDifference,
  getPastDate,
  getMondayOfWeek,
  isTaskDueToday,
  isTaskOverdue,
  formatTaskDueDateDisplay,
  getNextRescheduleDate,
  resolveDueDateToIso
};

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

export function isHabitScheduledOn(h: HabitItem, dateStr: string): boolean {
  if (h.paused) return false;
  const d = parseDateStringToDate(dateStr);
  const name = WEEKDAY_NAMES[d.getDay()];
  if (!h.frequency || h.frequency === 'Daily') return true;
  if (h.frequency === 'Weekdays') return name !== 'Sat' && name !== 'Sun';
  if (h.frequency === 'Weekends') return name === 'Sat' || name === 'Sun';
  if (!h.schedule) return true;
  const scheduleDays = h.schedule.split(',').map((s) => s.trim().substring(0, 3));
  return scheduleDays.includes(name);
}

export function calculateHabitStreak(completedDates: string[], habit?: HabitItem): number {
  const set = new Set(completedDates);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let streak = 0;
  let cursor = new Date(today);

  for (let i = 0; i < 365; i++) {
    const dStr = formatLocalDate(cursor);
    const isToday = i === 0;
    const isDue = habit ? isHabitScheduledOn(habit, dStr) : true;

    if (!isDue) {
      cursor.setDate(cursor.getDate() - 1);
      continue;
    }

    if (set.has(dStr)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else if (isToday) {
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

export const initialTasks: TaskItem[] = [];

export const initialHabits: HabitItem[] = [];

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

  function longestRun(days: string[]) {
    let best = 0;
    let run = 0;
    let prev: Date | null = null;
    for (const s of days) {
      const d = parseDateStringToDate(s);
      run = prev && Math.round((d.getTime() - prev.getTime()) / 86400000) === 1 ? run + 1 : 1;
      best = Math.max(best, run);
      prev = d;
    }
    return best;
  }

  const bestStreak = Math.max(journey.bestStreak || 0, currentStreak, longestRun(completedDays));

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

  const streakDays = Math.max(0, journey.cleanStreakDays || 0);
  for (let d = 1; d <= streakDays; d++) {
    const dayFireflyId = `ff_${journey.id}_day_${d}`;
    const exists = newFireflies.some((ff) => ff.id === dayFireflyId);
    if (!exists) {
      newFireflies.unshift({
        id: dayFireflyId,
        goalId: journey.id,
        milestoneDays: d,
        title: `Day ${d} of Freedom`,
        message: d === 1
          ? 'A single day of choosing stillness and peace.'
          : `Quiet consistency for ${d} mindful days.`,
        earnedDate: todayStr,
        released: false
      });
      hasNew = true;
    }
  }

  targetMilestones.forEach((m) => {
    const reached = journey.cleanStreakDays >= m;
    if (reached && !updatedMilestones.includes(m)) {
      updatedMilestones.push(m);
      const milestoneFireflyId = `ff_${journey.id}_milestone_${m}`;
      const exists = newFireflies.some((ff) => ff.id === milestoneFireflyId);
      if (!exists) {
        const meta = milestoneTitles[m] || {
          title: `${m} Days Milestone`,
          message: 'A little more peace, one day at a time.'
        };
        newFireflies.unshift({
          id: milestoneFireflyId,
          goalId: journey.id,
          milestoneDays: m,
          title: meta.title,
          message: meta.message,
          earnedDate: todayStr,
          released: false
        });
        hasNew = true;
      }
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
  behavior: '',
  targetDays: 30,
  cleanStreakDays: 0,
  bestStreak: 0,
  totalDays: 0,
  startDate: formatLocalDate(new Date()),
  whyIStarted: '',
  slips: [],
  completedDays: [],
  earnedMilestones: [],
  urgesResisted: [],
  active: false,
  completed: false
};

export const initialFireflies: FireflyMemory[] = [];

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

let taskPersistTimeout: any = null;

export function flushTasksPersistence() {
  if (taskPersistTimeout) {
    clearTimeout(taskPersistTimeout);
    taskPersistTimeout = null;
  }
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(currentState));
  } catch (err) {
    if (__DEV__) {
      console.warn('Failed to flush tasks state:', err);
    }
  }
}

AppState.addEventListener('change', (nextState) => {
  if (nextState === 'background' || nextState === 'inactive') {
    flushTasksPersistence();
  } else if (nextState === 'active') {
    const todayStr = formatLocalDate(new Date());
    let habitsChanged = false;
    const updatedHabits = currentState.habits.map((h) => {
      const isDone = Array.isArray(h.completedDates) && h.completedDates.includes(todayStr);
      if (h.completedToday !== isDone) {
        habitsChanged = true;
        return { ...h, completedToday: isDone };
      }
      return h;
    });
    if (habitsChanged) {
      currentState = { ...currentState, habits: updatedHabits };
      listeners.forEach((listener) => listener(currentState));
    }
  }
});

function persistState() {
  if (taskPersistTimeout) {
    clearTimeout(taskPersistTimeout);
  }
  taskPersistTimeout = setTimeout(() => {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(currentState));
    } catch (err) {
      if (__DEV__) {
        console.warn('Failed to persist tasks state:', err);
      }
    }
  }, 300);
}

function migrateTaskDueDate(task: TaskItem, fallbackDateStr: string): TaskItem {
  if (task.dueDate !== 'Today') return task;
  const created = typeof task.createdAt === 'number' ? new Date(task.createdAt) : null;
  const resolved = created && !isNaN(created.getTime()) ? formatLocalDate(created) : fallbackDateStr;
  return { ...task, dueDate: resolved };
}

function loadPersistedState() {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.tasks) && Array.isArray(parsed.habits)) {
        const todayStr = formatLocalDate(new Date());
        let migratedAnyTask = false;
        const normalizedTasks = parsed.tasks.map((t: TaskItem) => {
          const next = migrateTaskDueDate(t, todayStr);
          if (next !== t) migratedAnyTask = true;
          return next;
        });
        const habitsWithUpdatedToday = parsed.habits.map((h: HabitItem) => ({
          ...h,
          completedToday: Array.isArray(h.completedDates) && h.completedDates.includes(todayStr),
          streak: calculateHabitStreak(h.completedDates || [], h)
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
          tasks: normalizedTasks,
          habits: habitsWithUpdatedToday,
          reset: journey,
          archivedGoals: Array.isArray(parsed.archivedGoals) ? parsed.archivedGoals : [],
          fireflies: updatedFireflies,
          hasUnreadFirefly: Boolean(parsed.hasUnreadFirefly) || hasNewFirefly
        };
        if (migratedAnyTask) {
          flushTasksPersistence();
        }
      }
    }
  } catch { }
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
  const existing = currentState.tasks.find((t) => t.id === id);
  const willComplete = existing ? !existing.completed : false;
  if (existing?.notificationId && willComplete) {
    cancelNotification(existing.notificationId);
  } else if (existing && !willComplete && existing.reminder && existing.reminder !== 'None') {
    scheduleTaskReminder(existing.id, existing.title, existing.dueDate, existing.reminder, existing.time).then((nId) => {
      if (nId) {
        currentState = {
          ...currentState,
          tasks: currentState.tasks.map((t) => (t.id === id ? { ...t, notificationId: nId } : t))
        };
        notify();
      }
    }).catch(() => {});
  }
  currentState = {
    ...currentState,
    tasks: currentState.tasks.map((task) =>
      task.id === id
        ? {
          ...task,
          completed: !task.completed,
          completedAt: !task.completed ? new Date().toISOString() : undefined,
          notificationId: willComplete ? undefined : task.notificationId
        }
        : task
    )
  };
  notify();
  if (willComplete) trackCompleted('task');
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
  flushTasksPersistence();

  if (newTask.reminder && newTask.reminder !== 'None') {
    scheduleTaskReminder(newTask.id, newTask.title, newTask.dueDate, newTask.reminder, newTask.time).then((nId) => {
      if (nId) {
        currentState = {
          ...currentState,
          tasks: currentState.tasks.map((t) => (t.id === newTask.id ? { ...t, notificationId: nId } : t))
        };
        notify();
      }
    }).catch(() => {});
  }

  trackCreated('task');
  return newTask;
}

export function updateTaskDetails(id: string, updates: Partial<TaskItem>) {
  const existing = currentState.tasks.find((t) => t.id === id);
  currentState = {
    ...currentState,
    tasks: currentState.tasks.map((task) =>
      task.id === id ? { ...task, ...updates } : task
    )
  };
  notify();
  flushTasksPersistence();

  if (existing && (updates.dueDate !== undefined || updates.time !== undefined || updates.reminder !== undefined || updates.title !== undefined)) {
    const merged = { ...existing, ...updates };
    if (existing.notificationId) {
      cancelNotification(existing.notificationId);
    }
    if (!merged.completed && merged.reminder && merged.reminder !== 'None') {
      scheduleTaskReminder(merged.id, merged.title, merged.dueDate, merged.reminder, merged.time).then((nId) => {
        if (nId) {
          currentState = {
            ...currentState,
            tasks: currentState.tasks.map((t) => (t.id === id ? { ...t, notificationId: nId } : t))
          };
          notify();
        }
      }).catch(() => {});
    }
  }
}

export function removeTask(id: string) {
  const existing = currentState.tasks.find((t) => t.id === id);
  if (existing?.notificationId) {
    cancelNotification(existing.notificationId);
  }
  currentState = {
    ...currentState,
    tasks: currentState.tasks.filter((task) => task.id !== id)
  };
  notify();
  flushTasksPersistence();
}

export function toggleHabitCompletion(id: string, targetDateStr?: string) {
  const todayStr = formatLocalDate(new Date());
  const dateToToggle = targetDateStr || todayStr;
  const habitBefore = currentState.habits.find((h) => h.id === id);
  const completingHabit = !!habitBefore && !habitBefore.completedDates.includes(dateToToggle);
  currentState = {
    ...currentState,
    habits: currentState.habits.map((habit) => {
      if (habit.id !== id) return habit;
      const wasDone = habit.completedDates.includes(dateToToggle);
      let updatedDates = [...habit.completedDates];
      if (wasDone) {
        updatedDates = updatedDates.filter((d) => d !== dateToToggle);
      } else {
        updatedDates.push(dateToToggle);
      }
      const newStreak = calculateHabitStreak(updatedDates, habit);
      const newTotal = wasDone ? Math.max(0, habit.totalDays - 1) : habit.totalDays + 1;
      const isTodayDone = updatedDates.includes(todayStr);
      return {
        ...habit,
        completedToday: isTodayDone,
        completedDates: updatedDates,
        streak: newStreak,
        totalDays: newTotal
      };
    })
  };
  notify();
  if (completingHabit) trackCompleted('habit');
}

export const MAX_ACTIVE_GARDEN_HABITS = 6;

export function toggleHabitPause(id: string): boolean {
  const existing = currentState.habits.find((h) => h.id === id);
  if (!existing) return false;
  const willPause = !existing.paused;
  if (!willPause) {
    const activeCount = currentState.habits.filter((h) => !h.paused).length;
    if (activeCount >= MAX_ACTIVE_GARDEN_HABITS) {
      return false;
    }
  }
  if (existing.notificationId && willPause) {
    cancelNotification(existing.notificationId);
  } else if (!willPause && existing.reminder && existing.reminder !== 'None') {
    scheduleHabitReminder(existing.id, existing.name, existing.reminder).then((nId) => {
      if (nId) {
        currentState = {
          ...currentState,
          habits: currentState.habits.map((h) => (h.id === id ? { ...h, notificationId: nId } : h))
        };
        notify();
      }
    }).catch(() => {});
  }
  currentState = {
    ...currentState,
    habits: currentState.habits.map((habit) =>
      habit.id === id
        ? {
          ...habit,
          paused: willPause,
          notificationId: willPause ? undefined : habit.notificationId
        }
        : habit
    )
  };
  notify();
  flushTasksPersistence();
  return true;
}

export function addNewHabit(habitData: Omit<HabitItem, 'id' | 'streak' | 'totalDays' | 'completedToday' | 'completedDates' | 'paused'>): HabitItem {
  const activeCount = currentState.habits.filter((h) => !h.paused).length;
  const startPaused = activeCount >= MAX_ACTIVE_GARDEN_HABITS;
  const newHabit: HabitItem = {
    ...habitData,
    id: `h_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    streak: 0,
    totalDays: 0,
    completedToday: false,
    completedDates: [],
    paused: startPaused
  };
  currentState = {
    ...currentState,
    habits: [...currentState.habits, newHabit]
  };
  notify();
  flushTasksPersistence();

  if (!startPaused && newHabit.reminder && newHabit.reminder !== 'None') {
    scheduleHabitReminder(newHabit.id, newHabit.name, newHabit.reminder).then((nId) => {
      if (nId) {
        currentState = {
          ...currentState,
          habits: currentState.habits.map((h) => (h.id === newHabit.id ? { ...h, notificationId: nId } : h))
        };
        notify();
      }
    }).catch(() => {});
  }

  trackCreated('habit');
  return newHabit;
}

export function updateHabitDetails(id: string, updates: Partial<HabitItem>) {
  const existing = currentState.habits.find((h) => h.id === id);
  currentState = {
    ...currentState,
    habits: currentState.habits.map((habit) =>
      habit.id === id ? { ...habit, ...updates } : habit
    )
  };
  notify();
  flushTasksPersistence();

  if (existing && (updates.reminder !== undefined || updates.name !== undefined)) {
    const merged = { ...existing, ...updates };
    if (existing.notificationId) {
      cancelNotification(existing.notificationId);
    }
    if (!merged.paused && merged.reminder && merged.reminder !== 'None') {
      scheduleHabitReminder(merged.id, merged.name, merged.reminder).then((nId) => {
        if (nId) {
          currentState = {
            ...currentState,
            habits: currentState.habits.map((h) => (h.id === id ? { ...h, notificationId: nId } : h))
          };
          notify();
        }
      }).catch(() => {});
    }
  }
}

export function removeHabit(id: string) {
  const existing = currentState.habits.find((h) => h.id === id);
  if (existing?.notificationId) {
    cancelNotification(existing.notificationId);
  }
  currentState = {
    ...currentState,
    habits: currentState.habits.filter((h) => h.id !== id)
  };
  notify();
  flushTasksPersistence();
}

export function recordUrgeResisted() {
  if (!currentState.reset.active) return;
  const now = new Date();
  const dateFormatted = formatLocalDate(now);
  const urge: UrgeRecord = {
    id: `urge_${Date.now()}`,
    date: dateFormatted,
    timestamp: now.getTime()
  };
  const updatedReset = syncGoalMetrics({
    ...currentState.reset,
    urgesResisted: [urge, ...(currentState.reset.urgesResisted || [])]
  });

  const urgeFireflyId = `ff_${currentState.reset.id}_urge_${urge.id}`;
  const urgeFirefly: FireflyMemory = {
    id: urgeFireflyId,
    goalId: currentState.reset.id,
    milestoneDays: currentState.reset.cleanStreakDays || 1,
    title: 'Urge Resisted',
    message: 'You took a deep breath, paused, and held firm.',
    earnedDate: dateFormatted,
    released: false
  };

  const { journey, fireflies } = autoAwardMilestones(updatedReset, [
    urgeFirefly,
    ...currentState.fireflies
  ]);

  currentState = {
    ...currentState,
    reset: journey,
    fireflies,
    hasUnreadFirefly: true
  };
  notify();
  flushTasksPersistence();
}

export function setupResetJourney(
  behavior: string,
  targetDays: number,
  whyIStarted: string,
  motivationPhoto?: string
) {
  trackCreated('let_go_goal');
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
    motivationPhoto: motivationPhoto || undefined,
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
  flushTasksPersistence();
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
  flushTasksPersistence();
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
    slips: updatedSlips,
    earnedMilestones: []
  });
  currentState = {
    ...currentState,
    reset: synced
  };
  notify();
  flushTasksPersistence();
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

export async function resyncAllReminders(enabled: boolean): Promise<void> {
  await cancelAllScheduledNotifications();
  if (!enabled) {
    currentState = {
      ...currentState,
      tasks: currentState.tasks.map((t) => ({ ...t, notificationId: undefined })),
      habits: currentState.habits.map((h) => ({ ...h, notificationId: undefined }))
    };
    notify();
    return;
  }

  const nextTasks = [...currentState.tasks];
  for (let i = 0; i < nextTasks.length; i++) {
    const t = nextTasks[i];
    if (!t.completed && t.reminder && t.reminder !== 'None') {
      const nId = await scheduleTaskReminder(t.id, t.title, t.dueDate, t.reminder, t.time);
      nextTasks[i] = { ...t, notificationId: nId || undefined };
    }
  }

  const nextHabits = [...currentState.habits];
  for (let i = 0; i < nextHabits.length; i++) {
    const h = nextHabits[i];
    if (!h.paused && h.reminder && h.reminder !== 'None') {
      const nId = await scheduleHabitReminder(h.id, h.name, h.reminder);
      nextHabits[i] = { ...h, notificationId: nId || undefined };
    }
  }

  currentState = {
    ...currentState,
    tasks: nextTasks,
    habits: nextHabits
  };
  notify();
}

export function exportTasksData() {
  return {
    tasks: [...currentState.tasks],
    habits: [...currentState.habits],
    reset: { ...currentState.reset },
    archivedGoals: [...(currentState.archivedGoals || [])],
    fireflies: [...currentState.fireflies],
    hasUnreadFirefly: currentState.hasUnreadFirefly
  };
}

export function importTasksData(data: Partial<TasksState>) {
  const todayStr = formatLocalDate(new Date());
  const normalizedTasks = Array.isArray(data.tasks)
    ? data.tasks.map((t) => migrateTaskDueDate(t, todayStr))
    : [];
  const baseReset: ResetJourney = data.reset && typeof data.reset === 'object'
    ? syncGoalMetrics({ ...initialReset, ...data.reset })
    : { ...initialReset };
  currentState = {
    tasks: normalizedTasks,
    habits: Array.isArray(data.habits) ? data.habits : [],
    reset: baseReset,
    archivedGoals: Array.isArray(data.archivedGoals) ? data.archivedGoals : [],
    fireflies: Array.isArray(data.fireflies) ? data.fireflies : [],
    hasUnreadFirefly: Boolean(data.hasUnreadFirefly)
  };
  notify();
  flushTasksPersistence();
}

export function resetTasksStore() {
  if (taskPersistTimeout) {
    clearTimeout(taskPersistTimeout);
    taskPersistTimeout = null;
  }
  currentState = {
    tasks: [],
    habits: [],
    reset: {
      ...initialReset,
      startDate: formatLocalDate(new Date())
    },
    archivedGoals: [],
    fireflies: [],
    hasUnreadFirefly: false
  };
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {}
  listeners.forEach((listener) => listener(currentState));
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
