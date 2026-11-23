import { storage } from '@/services/storage/storageAdapter';
import {
  TREE_STAGES,
  getTreeStageForDays,
  DISCOVERY_RULES,
  DiscoveryRule,
  HABIT_FLOWER_STAGES,
  WATER_STAGES
} from './growthRules';
import { extractActivitySummary, ActivitySummary, DayActivity } from './activityAdapter';
import { getTasksState, formatLocalDate } from '@/constants/TasksStore';
import { getJournalEntries, JournalEntry, getFirstLaunchDate } from '@/constants/JournalStore';

export interface GardenDiscoveryItem {
  id: string;
  title: string;
  category: 'flower' | 'water' | 'fauna' | 'stone' | 'light';
  isUnlocked: boolean;
  unlockedAt: string;
  story: string;
  unlockRequirement: string;
  iconName: string;
}

export interface GardenHabitFlower {
  habitId: string;
  habitName: string;
  stage: 'seed' | 'sprout' | 'bud' | 'bloom';
  checkIns: number;
  flowerType: 'white' | 'lavender' | 'daisy' | 'chamomile';
  isPaused?: boolean;
}

export interface GardenDiaryMoment {
  id: string;
  pageNumber: number;
  totalPages: number;
  dateLabel: string;
  momentTitle: string;
  reflectionQuote: string;
  journalEntryId?: string;
  snapshotType: 'stream' | 'pond' | 'sprout' | 'bridge' | 'bloom';
}

export interface DiaryDayItem {
  type: 'task' | 'habit' | 'journal' | 'urge';
  label: string;
}

export interface DiaryDay {
  dateKey: string;
  dateLabel: string;
  dayNumber: number;
  plantStage: ReturnType<typeof getTreeStageForDays>;
  isStageStart: boolean;
  items: DiaryDayItem[];
  unlockedToday: string | null;
}

export interface DerivedGardenState {
  daysGrown: number;
  stageName: string;
  stageSubtitle: string;
  stageIndex: number;
  nextStageName: string | null;
  daysToNextStage: number;
  unlockedDiscoveries: GardenDiscoveryItem[];
  lockedDiscoveries: GardenDiscoveryItem[];
  totalDiscoveriesCount: number;
  unlockedCount: number;
  habitFlowers: GardenHabitFlower[];
  waterStageName: string;
  pathDays: DayActivity[];
  latestDayNumber: number;
  diaryMoments: GardenDiaryMoment[];
  diaryDays: DiaryDay[];
  summary: ActivitySummary;
}

export interface GardenUnlockData {
  unlockedAtMap: Record<string, string>;
  stickyUnlockedIds: Record<string, boolean>;
}

const STORAGE_KEY_UNLOCKED_AT = '@void_garden_unlocked_at_v1';
const STORAGE_KEY_STICKY_DISCOVERIES = '@void_sticky_discoveries_v1';

let cachedUnlockedAtMap: Record<string, string> | null = null;
let cachedStickyUnlockedIds: Record<string, boolean> | null = null;

export function getGardenUnlockData(): GardenUnlockData {
  if (cachedUnlockedAtMap && cachedStickyUnlockedIds) {
    return {
      unlockedAtMap: { ...cachedUnlockedAtMap },
      stickyUnlockedIds: { ...cachedStickyUnlockedIds }
    };
  }
  let unlockedAtMap: Record<string, string> = {};
  let stickyUnlockedIds: Record<string, boolean> = {};
  try {
    const raw = storage.getItem(STORAGE_KEY_UNLOCKED_AT);
    if (raw) {
      unlockedAtMap = JSON.parse(raw);
    }
    const stickyRaw = storage.getItem(STORAGE_KEY_STICKY_DISCOVERIES);
    if (stickyRaw) {
      stickyUnlockedIds = JSON.parse(stickyRaw);
    }
  } catch {}
  cachedUnlockedAtMap = unlockedAtMap;
  cachedStickyUnlockedIds = stickyUnlockedIds;
  return {
    unlockedAtMap: { ...unlockedAtMap },
    stickyUnlockedIds: { ...stickyUnlockedIds }
  };
}

export function detectAndPersistGardenUnlocks(
  summary: ActivitySummary,
  unlockedAtMapArg?: Record<string, string>,
  stickyUnlockedIdsArg?: Record<string, boolean>
): { hasNewUnlock: boolean; newlyUnlockedItem: GardenDiscoveryItem | null } {
  const current = getGardenUnlockData();
  const unlockedAtMap = unlockedAtMapArg ? { ...unlockedAtMapArg } : current.unlockedAtMap;
  const stickyUnlockedIds = stickyUnlockedIdsArg ? { ...stickyUnlockedIdsArg } : current.stickyUnlockedIds;

  let changed = false;
  let newlyUnlockedItem: GardenDiscoveryItem | null = null;

  const context = {
    totalTasks: summary.totalCompletedTasks,
    totalHabitCheckIns: summary.totalHabitCheckIns,
    activeHabitsCount: summary.activeHabitsCount,
    cleanStreakDays: summary.cleanStreakDays,
    urgesResistedCount: summary.urgesResistedCount,
    journalCount: summary.journalEntriesCount,
    activeDaysCount: summary.totalActiveDays
  };

  DISCOVERY_RULES.forEach((rule) => {
    const conditionMet = rule.condition(context);
    const wasUnlocked = Boolean(stickyUnlockedIds[rule.id]);
    if (conditionMet && !wasUnlocked) {
      stickyUnlockedIds[rule.id] = true;
      changed = true;
      const activeLast = summary.activeDays[summary.activeDays.length - 1];
      const unlockDate = activeLast ? activeLast.dateKey : formatLocalDate(new Date());
      unlockedAtMap[`discovery_${rule.id}`] = unlockDate;
      if (!newlyUnlockedItem) {
        newlyUnlockedItem = {
          id: rule.id,
          title: rule.title,
          category: rule.category,
          isUnlocked: true,
          unlockedAt: unlockDate,
          story: rule.story,
          unlockRequirement: rule.unlockRequirement,
          iconName: rule.id
        };
      }
    }
  });

  summary.activeDays.forEach((day, idx) => {
    const plantStage = getTreeStageForDays(day.dayNumber);
    const prevPlantStage = idx > 0 ? getTreeStageForDays(summary.activeDays[idx - 1].dayNumber) : null;
    const isStageStart = idx === 0 || (prevPlantStage !== null && plantStage.currentStage.id !== prevPlantStage.currentStage.id);
    const stageKey = `stage_${plantStage.currentStage.id}`;
    if (isStageStart && !unlockedAtMap[stageKey]) {
      unlockedAtMap[stageKey] = day.dateKey;
      changed = true;
    }
  });

  if (changed) {
    cachedUnlockedAtMap = { ...unlockedAtMap };
    cachedStickyUnlockedIds = { ...stickyUnlockedIds };
    try {
      storage.setItem(STORAGE_KEY_UNLOCKED_AT, JSON.stringify(unlockedAtMap));
      storage.setItem(STORAGE_KEY_STICKY_DISCOVERIES, JSON.stringify(stickyUnlockedIds));
    } catch {}
  }

  return {
    hasNewUnlock: changed,
    newlyUnlockedItem
  };
}

function hashHabitId(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function deriveGarden(unlockData?: GardenUnlockData): DerivedGardenState {
  const summary = extractActivitySummary();
  const tasksState = getTasksState();
  const journalEntries = getJournalEntries();
  const fallbackLaunch = getFirstLaunchDate();

  const data = unlockData || getGardenUnlockData();
  const unlockedAtMap = data.unlockedAtMap;
  const stickyUnlockedIds = data.stickyUnlockedIds;

  const daysGrown = summary.totalActiveDays;
  const stageInfo = getTreeStageForDays(daysGrown);

  const context = {
    totalTasks: summary.totalCompletedTasks,
    totalHabitCheckIns: summary.totalHabitCheckIns,
    activeHabitsCount: summary.activeHabitsCount,
    cleanStreakDays: summary.cleanStreakDays,
    urgesResistedCount: summary.urgesResistedCount,
    journalCount: summary.journalEntriesCount,
    activeDaysCount: daysGrown
  };

  const unlockedDiscoveries: GardenDiscoveryItem[] = [];
  const lockedDiscoveries: GardenDiscoveryItem[] = [];

  DISCOVERY_RULES.forEach((rule) => {
    const conditionMet = rule.condition(context);
    const isUnlocked = Boolean(stickyUnlockedIds[rule.id]) || conditionMet;
    const itemKey = `discovery_${rule.id}`;

    const item: GardenDiscoveryItem = {
      id: rule.id,
      title: rule.title,
      category: rule.category,
      isUnlocked,
      unlockedAt: isUnlocked ? (unlockedAtMap[itemKey] || 'Unlocked') : rule.unlockRequirement,
      story: rule.story,
      unlockRequirement: rule.unlockRequirement,
      iconName: rule.id
    };
    if (isUnlocked) {
      unlockedDiscoveries.push(item);
    } else {
      lockedDiscoveries.push(item);
    }
  });

  const habitFlowers: GardenHabitFlower[] = tasksState.habits.map((h) => {
    const checkIns = (h.completedDates || []).length;
    let stage: 'seed' | 'sprout' | 'bud' | 'bloom' = 'seed';
    if (checkIns >= 21) stage = 'bloom';
    else if (checkIns >= 7) stage = 'bud';
    else if (checkIns >= 3) stage = 'sprout';

    const flowerTypes: ('white' | 'lavender' | 'daisy' | 'chamomile')[] = [
      'white',
      'lavender',
      'daisy',
      'chamomile'
    ];
    const flowerType = flowerTypes[hashHabitId(h.id) % flowerTypes.length];

    return {
      habitId: h.id,
      habitName: h.name,
      stage,
      checkIns,
      flowerType,
      isPaused: Boolean(h.paused)
    };
  });

  let waterStageName = WATER_STAGES[0].name;
  for (let i = WATER_STAGES.length - 1; i >= 0; i--) {
    if (summary.totalCompletedTasks >= WATER_STAGES[i].minTasks) {
      waterStageName = WATER_STAGES[i].name;
      break;
    }
  }

  const diaryDays: DiaryDay[] = summary.activeDays.map((day, idx) => {
    const plantStage = getTreeStageForDays(day.dayNumber);
    const prevPlantStage = idx > 0 ? getTreeStageForDays(summary.activeDays[idx - 1].dayNumber) : null;
    const isStageStart = idx === 0 || (prevPlantStage !== null && plantStage.currentStage.id !== prevPlantStage.currentStage.id);

    const stageKey = `stage_${plantStage.currentStage.id}`;
    let unlockedToday: string | null = null;
    if (isStageStart && unlockedAtMap[stageKey] === day.dateKey) {
      unlockedToday = plantStage.currentStage.name;
    } else {
      for (const disc of unlockedDiscoveries) {
        if (unlockedAtMap[`discovery_${disc.id}`] === day.dateKey) {
          unlockedToday = disc.title;
          break;
        }
      }
    }

    const items: DiaryDayItem[] = [];

    const tasksOnDay = tasksState.tasks.filter((t) => {
      if (!t.completed) return false;
      const d = t.completedAt ? new Date(t.completedAt) : t.createdAt ? new Date(t.createdAt) : null;
      return d ? formatLocalDate(d) === day.dateKey : false;
    });

    if (tasksOnDay.length > 0) {
      tasksOnDay.forEach((t) => {
        items.push({ type: 'task', label: t.title });
      });
    } else if (day.tasksDone > 0) {
      items.push({
        type: 'task',
        label: `Finished ${day.tasksDone} ${day.tasksDone === 1 ? 'task' : 'tasks'}`
      });
    }

    const habitsOnDay = tasksState.habits.filter((h) =>
      (h.completedDates || []).includes(day.dateKey)
    );
    if (habitsOnDay.length > 0) {
      habitsOnDay.forEach((h) => {
        items.push({ type: 'habit', label: h.name });
      });
    } else if (day.habitsChecked > 0) {
      items.push({
        type: 'habit',
        label: `Completed ${day.habitsChecked} ${day.habitsChecked === 1 ? 'habit' : 'habits'}`
      });
    }

    const journalsOnDay = journalEntries.filter((j) => {
      const d = new Date(j.createdAt || fallbackLaunch);
      return formatLocalDate(d) === day.dateKey;
    });
    if (journalsOnDay.length > 0) {
      journalsOnDay.forEach((j) => {
        items.push({ type: 'journal', label: j.title || 'Journal entry' });
      });
    } else if (day.journalWritten) {
      items.push({ type: 'journal', label: 'Wrote in journal' });
    }

    const urgesOnDay = (tasksState.reset?.urgesResisted || []).filter((u) => {
      const d = u.timestamp ? new Date(u.timestamp) : null;
      const k = u.date || (d ? formatLocalDate(d) : null);
      return k === day.dateKey;
    });
    if (urgesOnDay.length > 0) {
      items.push({
        type: 'urge',
        label: `Resisted ${urgesOnDay.length} ${urgesOnDay.length === 1 ? 'urge' : 'urges'}`
      });
    } else if (day.urgesResisted > 0) {
      items.push({
        type: 'urge',
        label: `Resisted ${day.urgesResisted} ${day.urgesResisted === 1 ? 'urge' : 'urges'}`
      });
    }

    return {
      dateKey: day.dateKey,
      dateLabel: day.dateLabel,
      dayNumber: day.dayNumber,
      plantStage,
      isStageStart,
      items,
      unlockedToday
    };
  });

  const diaryMoments: GardenDiaryMoment[] = diaryDays.map((dd, idx) => {
    const primaryItem = dd.items[0]?.label || dd.plantStage.currentStage.name;
    const snapType: GardenDiaryMoment['snapshotType'] =
      dd.items.some((it) => it.type === 'journal')
        ? 'bloom'
        : dd.items.some((it) => it.type === 'habit')
          ? 'sprout'
          : dd.items.some((it) => it.type === 'task')
            ? 'bridge'
            : 'stream';

    return {
      id: `diary_day_${dd.dayNumber}`,
      pageNumber: idx + 1,
      totalPages: diaryDays.length || 1,
      dateLabel: dd.dateLabel,
      momentTitle: dd.unlockedToday ? `Unlocked ${dd.unlockedToday}` : primaryItem,
      reflectionQuote: dd.isStageStart
        ? `A new season begins: ${dd.plantStage.currentStage.subtitle}`
        : 'Every little step becomes part of your story.',
      snapshotType: snapType
    };
  });

  return {
    daysGrown,
    stageName: stageInfo.currentStage.name,
    stageSubtitle: stageInfo.currentStage.subtitle,
    stageIndex: stageInfo.stageIndex,
    nextStageName: stageInfo.nextStage?.name || null,
    daysToNextStage: stageInfo.daysToNext,
    unlockedDiscoveries,
    lockedDiscoveries,
    totalDiscoveriesCount: DISCOVERY_RULES.length,
    unlockedCount: unlockedDiscoveries.length,
    habitFlowers,
    waterStageName,
    pathDays: summary.activeDays,
    latestDayNumber: daysGrown,
    diaryMoments,
    diaryDays,
    summary
  };
}
