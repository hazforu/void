import { useState, useEffect } from 'react';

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
  icon: 'plant' | 'run' | 'water' | 'book' | 'meditate' | 'heart';
  frequency: string;
  streak: number;
  totalDays: number;
  completedToday: boolean;
  schedule: string;
  reminder: string;
  quote: string;
  historyDays: number[];
  paused: boolean;
}

export interface SlipRecord {
  id: string;
  date: string;
  trigger: string;
  note?: string;
}

export interface ResetJourney {
  id: string;
  behavior: string;
  targetDays: number;
  cleanStreakDays: number;
  startDate: string;
  whyIStarted: string;
  slips: SlipRecord[];
  active: boolean;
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
    completed: false,
    subtasks: [
      { id: 'st3', text: 'Binary search tree algorithms', done: false },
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
    title: 'Prepare biology lab report',
    description: 'Compile microscope readings and diagrams.',
    dueDate: 'Upcoming',
    reminder: 'Tomorrow 10:00 AM',
    priority: 'Medium',
    list: 'College',
    completed: false,
    subtasks: [],
    createdAt: Date.now() - 3600000 * 10
  },
  {
    id: 't6',
    title: 'Morning reflection & tea',
    description: 'Five minutes of mindful stillness.',
    dueDate: 'Today',
    reminder: 'None',
    priority: 'Low',
    list: 'Wellness',
    completed: true,
    subtasks: [],
    createdAt: Date.now() - 3600000 * 8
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
    historyDays: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26],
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
    historyDays: [1, 2, 4, 5, 7, 8, 9, 10, 11, 14, 15, 16, 18, 19],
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
    historyDays: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24],
    paused: false
  }
];

export const initialReset: ResetJourney = {
  id: 'r1',
  behavior: 'Doomscrolling',
  targetDays: 30,
  cleanStreakDays: 12,
  startDate: 'Nov 1, 2025',
  whyIStarted: "You're doing this for a calmer, happier you.",
  slips: [],
  active: true
};

interface TasksState {
  tasks: TaskItem[];
  habits: HabitItem[];
  reset: ResetJourney;
}

let currentState: TasksState = {
  tasks: [...initialTasks],
  habits: [...initialHabits],
  reset: { ...initialReset }
};

const listeners = new Set<(state: TasksState) => void>();

function notify() {
  listeners.forEach((listener) => listener(currentState));
}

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

export function removeTask(id: string) {
  currentState = {
    ...currentState,
    tasks: currentState.tasks.filter((task) => task.id !== id)
  };
  notify();
}

export function toggleHabitCompletion(id: string) {
  const todayNum = 26;
  currentState = {
    ...currentState,
    habits: currentState.habits.map((habit) => {
      if (habit.id !== id) return habit;
      const nextDone = !habit.completedToday;
      const nextStreak = nextDone ? habit.streak + 1 : Math.max(0, habit.streak - 1);
      const nextTotal = nextDone ? habit.totalDays + 1 : Math.max(0, habit.totalDays - 1);
      let updatedHistory = [...habit.historyDays];
      if (nextDone && !updatedHistory.includes(todayNum)) {
        updatedHistory.push(todayNum);
      } else if (!nextDone) {
        updatedHistory = updatedHistory.filter((d) => d !== todayNum);
      }
      return {
        ...habit,
        completedToday: nextDone,
        streak: nextStreak,
        totalDays: nextTotal,
        historyDays: updatedHistory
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

export function addNewHabit(habitData: Omit<HabitItem, 'id' | 'streak' | 'totalDays' | 'completedToday' | 'historyDays' | 'paused'>): HabitItem {
  const newHabit: HabitItem = {
    ...habitData,
    id: `h_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    streak: 0,
    totalDays: 0,
    completedToday: false,
    historyDays: [],
    paused: false
  };
  currentState = {
    ...currentState,
    habits: [...currentState.habits, newHabit]
  };
  notify();
  return newHabit;
}

export function setupResetJourney(behavior: string, targetDays: number, whyIStarted: string) {
  currentState = {
    ...currentState,
    reset: {
      id: `r_${Date.now()}`,
      behavior,
      targetDays,
      cleanStreakDays: 0,
      startDate: 'Today',
      whyIStarted: whyIStarted.trim() || "You're doing this for a calmer, happier you.",
      slips: [],
      active: true
    }
  };
  notify();
}

export function recordSlip(trigger: string, note?: string) {
  const slip: SlipRecord = {
    id: `sl_${Date.now()}`,
    date: 'Today',
    trigger,
    note
  };
  currentState = {
    ...currentState,
    reset: {
      ...currentState.reset,
      slips: [slip, ...currentState.reset.slips]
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
    toggleTask: toggleTaskCompletion,
    addTask: addNewTask,
    deleteTask: removeTask,
    toggleHabit: toggleHabitCompletion,
    toggleHabitPause,
    addHabit: addNewHabit,
    setupReset: setupResetJourney,
    recordSlip
  };
}

