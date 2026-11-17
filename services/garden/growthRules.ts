export interface TreeStageConfig {
  id: string;
  name: string;
  minDays: number;
  subtitle: string;
}

export const TREE_STAGES: TreeStageConfig[] = [
  { id: 'seed', name: 'Seed', minDays: 1, subtitle: 'A quiet beginning in dark soil.' },
  { id: 'sprout', name: 'Sprout', minDays: 3, subtitle: 'Tender leaves reaching upward.' },
  { id: 'sapling', name: 'Sapling', minDays: 7, subtitle: 'Your garden is thriving.' },
  { id: 'young_tree', name: 'Young Tree', minDays: 30, subtitle: 'Deep roots and resilient branches.' },
  { id: 'mature_tree', name: 'Mature Tree', minDays: 90, subtitle: 'A sheltering canopy of calm.' },
  { id: 'flourishing_tree', name: 'Flourishing Tree', minDays: 180, subtitle: 'Full radiant botanical life.' }
];

export interface HabitFlowerStageConfig {
  stage: 'seed' | 'sprout' | 'bud' | 'bloom';
  name: string;
  minCheckIns: number;
}

export const HABIT_FLOWER_STAGES: HabitFlowerStageConfig[] = [
  { stage: 'seed', name: 'Seed', minCheckIns: 1 },
  { stage: 'sprout', name: 'Sprout', minCheckIns: 3 },
  { stage: 'bud', name: 'Bud', minCheckIns: 7 },
  { stage: 'bloom', name: 'Bloom', minCheckIns: 21 }
];

export interface WaterStageConfig {
  stage: 'spring' | 'stream' | 'basin' | 'pond' | 'lily_pads';
  name: string;
  minTasks: number;
  description: string;
}

export const WATER_STAGES: WaterStageConfig[] = [
  { stage: 'spring', name: 'Gentle Spring', minTasks: 1, description: 'Fresh spring water bubbling softly from earth.' },
  { stage: 'stream', name: 'Flowing Stream', minTasks: 4, description: 'A winding brook nourishing garden roots.' },
  { stage: 'basin', name: 'Reflective Basin', minTasks: 8, description: 'Quiet pools catching golden sunlight.' },
  { stage: 'pond', name: 'Stone Pond', minTasks: 14, description: 'A stone-rimmed sanctuary reflecting the sky.' },
  { stage: 'lily_pads', name: 'Water Lily Haven', minTasks: 20, description: 'Luminous lily pads floating on still water.' }
];

export interface DiscoveryRule {
  id: string;
  title: string;
  category: 'flower' | 'water' | 'fauna' | 'stone' | 'light';
  unlockRequirement: string;
  story: string;
  condition: (context: {
    totalTasks: number;
    totalHabitCheckIns: number;
    activeHabitsCount: number;
    cleanStreakDays: number;
    urgesResistedCount: number;
    journalCount: number;
    activeDaysCount: number;
  }) => boolean;
}

export const DISCOVERY_RULES: DiscoveryRule[] = [
  {
    id: 'flower_white',
    title: 'White Blossom',
    category: 'flower',
    unlockRequirement: 'First habit routine begun',
    story: 'Delicate petals greeting the quiet morning.',
    condition: (c) => c.activeHabitsCount >= 1 || c.totalHabitCheckIns >= 1
  },
  {
    id: 'flower_daisy',
    title: 'Sunlit Daisy',
    category: 'flower',
    unlockRequirement: 'First reflection written in journal',
    story: 'Cheerful white petals welcoming honest thoughts into the light.',
    condition: (c) => c.journalCount >= 1
  },
  {
    id: 'flower_chamomile',
    title: 'Calm Chamomile',
    category: 'flower',
    unlockRequirement: '3 reflections written in journal',
    story: 'Soothing chamomile blossoms blooming through regular mindfulness.',
    condition: (c) => c.journalCount >= 3
  },
  {
    id: 'stone_pond',
    title: 'Stone Pond',
    category: 'water',
    unlockRequirement: 'Grows with more tasks',
    story: 'A calm stone basin sheltering gentle water lilies.',
    condition: (c) => c.totalTasks >= 4
  },
  {
    id: 'butterflies',
    title: 'Golden Butterfly',
    category: 'fauna',
    unlockRequirement: 'Grows with Let Go resilience',
    story: 'Golden wings dancing softly above the blossoms.',
    condition: (c) => c.urgesResistedCount >= 1 || c.cleanStreakDays >= 1
  },
  {
    id: 'lantern',
    title: 'Garden Lantern',
    category: 'light',
    unlockRequirement: 'Grows with evening reflection',
    story: 'Warm amber glow illuminating the evening pathway.',
    condition: (c) => c.journalCount >= 1 || c.activeDaysCount >= 5 || c.cleanStreakDays >= 3
  },
  {
    id: 'bridge',
    title: 'Arched Bridge',
    category: 'stone',
    unlockRequirement: 'Grows with 7 days of progress',
    story: 'A handcrafted wooden arch spanning the stream into calm.',
    condition: (c) => c.cleanStreakDays >= 7 || c.activeDaysCount >= 7
  },
  {
    id: 'lily_pad',
    title: 'Water Lilies',
    category: 'water',
    unlockRequirement: 'Grows with 8 completed tasks',
    story: 'Quiet floating lily pads resting upon still water.',
    condition: (c) => c.totalTasks >= 8
  },
  {
    id: 'flower_lavender',
    title: 'Wild Lavender',
    category: 'flower',
    unlockRequirement: 'Grows with habit consistency',
    story: 'Fragrant purple sprigs carrying tranquil scents.',
    condition: (c) => c.totalHabitCheckIns >= 7
  },
  {
    id: 'fireflies',
    title: 'Milestone Fireflies',
    category: 'fauna',
    unlockRequirement: 'Grows with memories collected in Let Go',
    story: 'Warm little embers of light drifting gently through dusk.',
    condition: (c) => c.urgesResistedCount >= 2 || c.cleanStreakDays >= 4
  }
];

export function getTreeStageForDays(daysGrown: number): {
  currentStage: TreeStageConfig;
  stageIndex: number;
  nextStage: TreeStageConfig | null;
  daysToNext: number;
} {
  const count = Math.max(1, daysGrown);
  let stageIndex = 0;
  for (let i = 0; i < TREE_STAGES.length; i++) {
    if (count >= TREE_STAGES[i].minDays) {
      stageIndex = i;
    } else {
      break;
    }
  }
  const currentStage = TREE_STAGES[stageIndex];
  const nextStage = stageIndex < TREE_STAGES.length - 1 ? TREE_STAGES[stageIndex + 1] : null;
  const daysToNext = nextStage ? Math.max(0, nextStage.minDays - count) : 0;
  return { currentStage, stageIndex, nextStage, daysToNext };
}

