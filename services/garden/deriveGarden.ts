import {
  TREE_STAGES,
  getTreeStageForDays,
  DISCOVERY_RULES,
  DiscoveryRule,
  HABIT_FLOWER_STAGES,
  WATER_STAGES
} from './growthRules';
import { extractActivitySummary, ActivitySummary, DayActivity } from './activityAdapter';
import { getTasksState } from '@/constants/TasksStore';
import { getJournalEntries, JournalEntry } from '@/constants/JournalStore';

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
  summary: ActivitySummary;
}

export function deriveGarden(): DerivedGardenState {
  const summary = extractActivitySummary();
  const tasksState = getTasksState();
  const journalEntries = getJournalEntries();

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
    const isUnlocked = rule.condition(context);
    const item: GardenDiscoveryItem = {
      id: rule.id,
      title: rule.title,
      category: rule.category,
      isUnlocked,
      unlockedAt: isUnlocked ? 'Unlocked' : rule.unlockRequirement,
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

  const habitFlowers: GardenHabitFlower[] = tasksState.habits.map((h, idx) => {
    const checkIns = (h.completedDates || []).length || 5;
    let stage: 'seed' | 'sprout' | 'bud' | 'bloom' = 'seed';
    if (checkIns >= 21) stage = 'bloom';
    else if (checkIns >= 7) stage = 'bud';
    else if (checkIns >= 3) stage = 'sprout';

    const flowerTypes: ('white' | 'lavender' | 'daisy' | 'chamomile')[] = ['white', 'lavender', 'daisy', 'chamomile'];
    const flowerType = flowerTypes[idx % flowerTypes.length];

    return {
      habitId: h.id,
      habitName: h.name,
      stage,
      checkIns,
      flowerType
    };
  });

  let waterStageName = WATER_STAGES[0].name;
  for (let i = WATER_STAGES.length - 1; i >= 0; i--) {
    if (summary.totalCompletedTasks >= WATER_STAGES[i].minTasks) {
      waterStageName = WATER_STAGES[i].name;
      break;
    }
  }

  const diaryMoments: GardenDiaryMoment[] = [];
  const totalDiaryPages = Math.max(12, journalEntries.length + 3);

  const seedMoments = [
    {
      dateLabel: 'Nov 12',
      momentTitle: 'A fresh stream began in my garden.',
      reflectionQuote: 'A quiet day finding calm in simple rhythms.',
      snapshotType: 'stream' as const
    },
    {
      dateLabel: 'Nov 10',
      momentTitle: 'A white flower opened by the fence.',
      reflectionQuote: 'You chose peace today.',
      snapshotType: 'bloom' as const
    },
    {
      dateLabel: 'Nov 8',
      momentTitle: 'Golden wings found the sanctuary.',
      reflectionQuote: 'Roots grow in quiet consistency.',
      snapshotType: 'bridge' as const
    },
    {
      dateLabel: 'Nov 4',
      momentTitle: 'The arched wooden bridge crossed the water.',
      reflectionQuote: 'Letting go made room for new light.',
      snapshotType: 'bridge' as const
    },
    {
      dateLabel: 'Oct 28',
      momentTitle: 'A tender sapling rose above the earth.',
      reflectionQuote: 'Patience blossoms in natural time.',
      snapshotType: 'sprout' as const
    }
  ];

  journalEntries.forEach((entry, idx) => {
    diaryMoments.push({
      id: `diary_${entry.id}`,
      pageNumber: idx + 1,
      totalPages: totalDiaryPages,
      dateLabel: entry.dateTag || 'Nov 12',
      momentTitle: entry.title || 'A gentle reflection.',
      reflectionQuote: entry.preview ? `"${entry.preview.slice(0, 110)}..."` : '"A quiet day finding calm in simple rhythms."',
      journalEntryId: entry.id,
      snapshotType: idx % 2 === 0 ? 'stream' : 'bloom'
    });
  });

  seedMoments.forEach((sm, idx) => {
    if (diaryMoments.length < totalDiaryPages) {
      diaryMoments.push({
        id: `diary_seed_${idx}`,
        pageNumber: diaryMoments.length + 1,
        totalPages: totalDiaryPages,
        dateLabel: sm.dateLabel,
        momentTitle: sm.momentTitle,
        reflectionQuote: sm.reflectionQuote,
        snapshotType: sm.snapshotType
      });
    }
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
    summary
  };
}

