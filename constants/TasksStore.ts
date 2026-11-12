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
  active: boolean;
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

export const initialReset: ResetJourney = {
  id: 'r1',
  behavior: 'No Doomscrolling',
  targetDays: 30,
  cleanStreakDays: 12,
  bestStreak: 12,
  totalDays: 12,
  startDate: 'Nov 1, 2026',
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
  active: true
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
  fireflies: FireflyMemory[];
  hasUnreadFirefly: boolean;
}

const STORAGE_KEY = '@void_tasks_store_v3';

let currentState: TasksState = {
  tasks: [...initialTasks],
  habits: [...initialHabits],
  reset: { ...initialReset },
  fireflies: [...initialFireflies],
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
          currentState = {
            tasks: parsed.tasks,
            habits: habitsWithUpdatedToday,
            reset: parsed.reset ? {
              ...initialReset,
              ...parsed.reset,
              completedDays: Array.isArray(parsed.reset.completedDays) ? parsed.reset.completedDays : initialReset.completedDays,
              earnedMilestones: Array.isArray(parsed.reset.earnedMilestones) ? parsed.reset.earnedMilestones : initialReset.earnedMilestones
            } : initialReset,
            fireflies: Array.isArray(parsed.fireflies) ? parsed.fireflies : initialFireflies,
            hasUnreadFirefly: Boolean(parsed.hasUnreadFirefly)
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
      task.id === id ? { ...task, completed: !task.completed } : task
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

export function setupResetJourney(behavior: string, targetDays: number, whyIStarted: string) {
  const now = new Date();
  const dateFormatted = `${MONTH_NAMES[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
  currentState = {
    ...currentState,
    reset: {
      id: `r_${Date.now()}`,
      behavior: behavior.trim(),
      targetDays,
      cleanStreakDays: 0,
      bestStreak: 0,
      totalDays: 0,
      startDate: dateFormatted,
      whyIStarted: whyIStarted.trim(),
      slips: [],
      completedDays: [],
      earnedMilestones: [],
      active: true
    }
  };
  notify();
}

export function updateResetJourney(updates: Partial<ResetJourney>) {
  currentState = {
    ...currentState,
    reset: {
      ...currentState.reset,
      ...updates
    }
  };
  notify();
}

export function recordSlip(trigger: string, note?: string) {
  const now = new Date();
  const dateFormatted = `${MONTH_NAMES[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
  const slip: SlipRecord = {
    id: `sl_${Date.now()}`,
    date: dateFormatted,
    trigger,
    note: note ? note.trim() : undefined
  };
  const updatedSlips = [slip, ...currentState.reset.slips];
  const newBest = Math.max(currentState.reset.bestStreak, currentState.reset.cleanStreakDays);
  currentState = {
    ...currentState,
    reset: {
      ...currentState.reset,
      slips: updatedSlips,
      cleanStreakDays: 0,
      bestStreak: newBest
    }
  };
  notify();
}

export function awardMilestone(milestoneDays: number): boolean {
  if (currentState.reset.earnedMilestones.includes(milestoneDays)) {
    return false;
  }
  const titles: Record<number, { title: string; message: string }> = {
    3: { title: '3 Days of Freedom', message: 'Every journey begins with a single step.' },
    7: { title: '7 Days of Freedom', message: 'A little more peace, one day at a time.' },
    14: { title: '14 Days of Freedom', message: 'Quiet strength grows deeper each day.' },
    30: { title: '30 Days of Freedom', message: 'A whole month of choosing peace and clarity.' }
  };
  const meta = titles[milestoneDays] || {
    title: `${milestoneDays} Days of Freedom`,
    message: 'A little more peace, one day at a time.'
  };
  const now = new Date();
  const earnedFormatted = `${MONTH_NAMES[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
  const newMemory: FireflyMemory = {
    id: `ff_${milestoneDays}_${Date.now()}`,
    goalId: currentState.reset.id,
    milestoneDays,
    title: meta.title,
    message: meta.message,
    earnedDate: earnedFormatted,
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
  currentState = {
    ...currentState,
    reset: {
      ...currentState.reset,
      active: false
    }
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
    awardMilestone,
    releaseAllFireflies,
    clearUnreadFirefly,
    endReset: endResetJourney
  };
}
