import { getTasksState, formatLocalDate, MONTH_NAMES } from '@/constants/TasksStore';
import { syncActivityLog, getActivityLog, ActivityLogEntry } from './activityLog';

export interface DayActivity {
  dayNumber: number;
  dateKey: string;
  dateLabel: string;
  tasksDone: number;
  habitsChecked: number;
  journalWritten: boolean;
  urgesResisted: number;
  dayTitle: string;
  reflectionQuote: string;
  itemLabels?: string[];
}

export interface ActivitySummary {
  totalActiveDays: number;
  activeDays: DayActivity[];
  currentMonthName: string;
  currentMonthActiveDays: number;
  currentMonthTasksFinished: number;
  currentMonthDiaryPagesWritten: number;
  hasGapFollowedByReturn: boolean;
  totalCompletedTasks: number;
  totalHabitCheckIns: number;
  activeHabitsCount: number;
  cleanStreakDays: number;
  urgesResistedCount: number;
  journalEntriesCount: number;
}

function resolveDayTitle(activity: {
  tasksDone: number;
  habitsChecked: number;
  journalWritten: boolean;
  urgesResisted: number;
}): { title: string; quote: string } {
  if (activity.urgesResisted > 0) {
    return { title: 'Held Firm', quote: 'You paused and chose calm.' };
  }
  if (activity.habitsChecked > 1 && activity.tasksDone > 1) {
    return { title: 'Full Bloom', quote: 'Roots and blossoms growing together.' };
  }
  if (activity.tasksDone >= 2) {
    return { title: 'Busy Hands', quote: 'Quiet effort leaves gentle traces.' };
  }
  if (activity.journalWritten) {
    return { title: 'Reflective', quote: 'Words written in honest stillness.' };
  }
  if (activity.habitsChecked >= 1) {
    return { title: 'Rooted', quote: 'Roots grow deepest in quiet consistency.' };
  }
  return { title: 'Small Step', quote: 'Every little step becomes part of your story.' };
}

export function extractActivitySummary(): ActivitySummary {
  syncActivityLog();
  const log = getActivityLog();
  const tasksState = getTasksState();

  const now = new Date();
  const currentMonthIdx = now.getMonth();
  const currentMonthName = MONTH_NAMES[currentMonthIdx] || 'November';

  const dateMap = new Map<
    string,
    {
      tasksDone: number;
      habitsChecked: number;
      journalWritten: boolean;
      urgesResisted: number;
      rawDate: Date;
      itemLabels: string[];
    }
  >();

  let totalTasks = 0;
  let totalHabits = 0;
  let totalJournals = 0;
  let totalUrges = 0;

  log.forEach((entry) => {
    const key = entry.dateKey;
    const parts = key.split('-');
    const d = parts.length === 3 ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])) : new Date(entry.timestamp);
    const existing = dateMap.get(key) || {
      tasksDone: 0,
      habitsChecked: 0,
      journalWritten: false,
      urgesResisted: 0,
      rawDate: d,
      itemLabels: []
    };

    if (entry.type === 'task') {
      existing.tasksDone += 1;
      totalTasks += 1;
      if (entry.label) existing.itemLabels.push(entry.label);
    } else if (entry.type === 'habit') {
      existing.habitsChecked += 1;
      totalHabits += 1;
      if (entry.label) existing.itemLabels.push(entry.label);
    } else if (entry.type === 'journal') {
      existing.journalWritten = true;
      totalJournals += 1;
      if (entry.label) existing.itemLabels.push(entry.label);
    } else if (entry.type === 'urge') {
      existing.urgesResisted += 1;
      totalUrges += 1;
      if (entry.label) existing.itemLabels.push(entry.label);
    } else if (entry.type === 'reset_day') {
      if (entry.label) existing.itemLabels.push(entry.label);
    }

    dateMap.set(key, existing);
  });

  const sortedKeys = Array.from(dateMap.keys()).sort();

  const activeDays: DayActivity[] = sortedKeys.map((key, idx) => {
    const data = dateMap.get(key)!;
    const d = data.rawDate;
    const mName = MONTH_NAMES[d.getMonth()] || 'Nov';
    const dayNum = d.getDate();
    const dateLabel = `${mName} ${dayNum}`;
    const { title, quote } = resolveDayTitle(data);

    return {
      dayNumber: idx + 1,
      dateKey: key,
      dateLabel,
      tasksDone: data.tasksDone,
      habitsChecked: data.habitsChecked,
      journalWritten: data.journalWritten,
      urgesResisted: data.urgesResisted,
      dayTitle: title,
      reflectionQuote: quote,
      itemLabels: data.itemLabels
    };
  });

  const currentMonthPrefix = `${now.getFullYear()}-${String(currentMonthIdx + 1).padStart(2, '0')}-`;
  let currentMonthActive = 0;
  let currentMonthTasks = 0;
  let currentMonthDiary = 0;

  activeDays.forEach((a) => {
    if (a.dateKey.startsWith(currentMonthPrefix)) {
      currentMonthActive += 1;
      currentMonthTasks += a.tasksDone;
      if (a.journalWritten) currentMonthDiary += 1;
    }
  });

  let hasGapFollowedByReturn = false;
  const todayKey = formatLocalDate(now);
  const todayIdx = activeDays.findIndex((a) => a.dateKey === todayKey);
  if (todayIdx > 0) {
    const prevKey = activeDays[todayIdx - 1].dateKey;
    const prevTime = new Date(prevKey).getTime();
    const todayTime = new Date(todayKey).getTime();
    const diffDays = Math.round((todayTime - prevTime) / (1000 * 60 * 60 * 24));
    if (diffDays > 1) {
      hasGapFollowedByReturn = true;
    }
  }

  return {
    totalActiveDays: activeDays.length,
    activeDays,
    currentMonthName,
    currentMonthActiveDays: currentMonthActive,
    currentMonthTasksFinished: currentMonthTasks,
    currentMonthDiaryPagesWritten: currentMonthDiary,
    hasGapFollowedByReturn,
    totalCompletedTasks: totalTasks,
    totalHabitCheckIns: totalHabits,
    activeHabitsCount: tasksState.habits.length,
    cleanStreakDays: tasksState.reset?.cleanStreakDays || 0,
    urgesResistedCount: totalUrges,
    journalEntriesCount: totalJournals
  };
}
