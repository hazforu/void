import { TREE_STAGES, TreeStageConfig } from '@/components/grow/scene/sceneConfig';
export { TREE_STAGES, TreeStageConfig };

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
