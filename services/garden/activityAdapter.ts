import { getTasksState, formatLocalDate, MONTH_NAMES } from '@/constants/TasksStore';
import { getJournalEntries, getFirstLaunchDate } from '@/constants/JournalStore';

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
  const tasksState = getTasksState();
  const journalEntries = getJournalEntries();
  const fallbackLaunch = getFirstLaunchDate();

  const now = new Date();
  const currentMonthIdx = now.getMonth();
  const currentMonthName = MONTH_NAMES[currentMonthIdx] || 'November';

  const dateMap = new Map<
    string,
    { tasksDone: number; habitsChecked: number; journalWritten: boolean; urgesResisted: number; rawDate: Date }
  >();

  tasksState.tasks.forEach((t) => {
    if (t.completed) {
      const d = t.completedAt
        ? new Date(t.completedAt)
        : t.createdAt
        ? new Date(t.createdAt)
        : now;
      const key = formatLocalDate(d);
      const existing = dateMap.get(key) || { tasksDone: 0, habitsChecked: 0, journalWritten: false, urgesResisted: 0, rawDate: d };
      existing.tasksDone += 1;
      dateMap.set(key, existing);
    }
  });

  tasksState.habits.forEach((h) => {
    (h.completedDates || []).forEach((dateStr) => {
      const parts = dateStr.split('-');
      const d = parts.length === 3 ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])) : now;
      const existing = dateMap.get(dateStr) || { tasksDone: 0, habitsChecked: 0, journalWritten: false, urgesResisted: 0, rawDate: d };
      existing.habitsChecked += 1;
      dateMap.set(dateStr, existing);
    });
  });

  (tasksState.reset?.completedDays || []).forEach((dateStr) => {
    const parts = dateStr.split('-');
    const d = parts.length === 3 ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])) : now;
    const existing = dateMap.get(dateStr) || { tasksDone: 0, habitsChecked: 0, journalWritten: false, urgesResisted: 0, rawDate: d };
    dateMap.set(dateStr, existing);
  });

  (tasksState.reset?.urgesResisted || []).forEach((u) => {
    const d = u.timestamp ? new Date(u.timestamp) : now;
    const key = u.date || formatLocalDate(d);
    const existing = dateMap.get(key) || { tasksDone: 0, habitsChecked: 0, journalWritten: false, urgesResisted: 0, rawDate: d };
    existing.urgesResisted += 1;
    dateMap.set(key, existing);
  });

  journalEntries.forEach((j) => {
    const iso = j.createdAt || fallbackLaunch;
    const d = new Date(iso);
    const key = formatLocalDate(d);
    const existing = dateMap.get(key) || { tasksDone: 0, habitsChecked: 0, journalWritten: false, urgesResisted: 0, rawDate: d };
    existing.journalWritten = true;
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
      reflectionQuote: quote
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
  if (activeDays.length >= 2) {
    for (let i = 1; i < activeDays.length; i++) {
      const prevDate = new Date(activeDays[i - 1].dateKey).getTime();
      const currDate = new Date(activeDays[i].dateKey).getTime();
      if (currDate - prevDate > 86400000 * 1.5) {
        hasGapFollowedByReturn = true;
        break;
      }
    }
  }

  const completedTasksCount = tasksState.tasks.filter((t) => t.completed).length;
  let totalHabitCheckIns = 0;
  tasksState.habits.forEach((h) => {
    totalHabitCheckIns += (h.completedDates || []).length;
  });

  return {
    totalActiveDays: activeDays.length,
    activeDays,
    currentMonthName,
    currentMonthActiveDays: currentMonthActive,
    currentMonthTasksFinished: currentMonthTasks,
    currentMonthDiaryPagesWritten: currentMonthDiary,
    hasGapFollowedByReturn,
    totalCompletedTasks: completedTasksCount,
    totalHabitCheckIns,
    activeHabitsCount: tasksState.habits.length,
    cleanStreakDays: tasksState.reset?.cleanStreakDays || 0,
    urgesResistedCount: tasksState.reset?.urgesResisted?.length || 0,
    journalEntriesCount: journalEntries.length
  };
}
