import { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import { getTasksState } from './TasksStore';

export type AtmosphereType = 'morning' | 'daylight' | 'sunset' | 'moonlit' | 'rainy';

export interface GardenItem {
  id: string;
  type:
    | 'sprout'
    | 'water_stream'
    | 'water_pond'
    | 'water_birdbath'
    | 'flower_lavender'
    | 'flower_daisy'
    | 'flower_chamomile'
    | 'flower_bluebell'
    | 'butterflies'
    | 'fireflies'
    | 'bridge'
    | 'lantern';
  title: string;
  subtitle: string;
  description: string;
  unlockedAt: string;
  category: 'anchor' | 'water' | 'flora' | 'fauna' | 'stone';
  memoryQuote?: string;
}

export interface GardenMilestone {
  id: string;
  title: string;
  subtitle: string;
  unlockedDate: string;
  iconType: 'sprout' | 'stream' | 'butterfly' | 'flower';
}

export interface GardenMemory {
  id: string;
  date: string;
  quote: string;
  type: 'garden' | 'reflection';
  itemId?: string;
}

export interface GardenSettings {
  autoAtmosphere: boolean;
  manualAtmosphere: AtmosphereType;
  animationsEnabled: boolean;
  ambienceEnabled: boolean;
}

export interface GardenState {
  items: GardenItem[];
  milestones: GardenMilestone[];
  memories: GardenMemory[];
  settings: GardenSettings;
  firstLaunch: boolean;
  activeCelebration: GardenMilestone | null;
}

const STORAGE_KEY = '@void_garden_state_v2';

export function getAutoAtmosphere(): AtmosphereType {
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (minutes >= 360 && minutes < 720) return 'morning';
  if (minutes >= 720 && minutes <= 1020) return 'daylight';
  if (minutes > 1020 && minutes <= 1170) return 'sunset';
  return 'moonlit';
}

const initialSproutItem: GardenItem = {
  id: 'item_sprout',
  type: 'sprout',
  title: 'Central Sprout',
  subtitle: 'A little growth begins here.',
  description: 'The tender botanical anchor of your sanctuary, rooted deeply in natural soil and quiet hope.',
  unlockedAt: 'First Day',
  category: 'anchor',
  memoryQuote: 'A new chapter begins in stillness.'
};

const initialMemories: GardenMemory[] = [
  {
    id: 'mem_1',
    date: 'Nov 10',
    quote: 'You chose peace today.',
    type: 'garden',
    itemId: 'item_sprout'
  },
  {
    id: 'mem_2',
    date: 'Nov 8',
    quote: 'A quiet seed took root beneath the earth.',
    type: 'reflection',
    itemId: 'item_sprout'
  }
];

const defaultSettings: GardenSettings = {
  autoAtmosphere: true,
  manualAtmosphere: 'morning',
  animationsEnabled: true,
  ambienceEnabled: false
};

let currentGardenState: GardenState = {
  items: [initialSproutItem],
  milestones: [],
  memories: [...initialMemories],
  settings: { ...defaultSettings },
  firstLaunch: true,
  activeCelebration: null
};

const gardenListeners = new Set<(state: GardenState) => void>();

function notifyGarden() {
  gardenListeners.forEach((listener) => listener(currentGardenState));
  persistGardenState(currentGardenState);
}

function persistGardenState(state: GardenState) {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {}
}

function loadPersistedState() {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.items)) {
          currentGardenState = {
            ...currentGardenState,
            ...parsed,
            activeCelebration: null
          };
        }
      }
    }
  } catch {}
}

loadPersistedState();

export function getGardenState(): GardenState {
  return currentGardenState;
}

export function subscribeGardenState(listener: (state: GardenState) => void) {
  gardenListeners.add(listener);
  return () => {
    gardenListeners.delete(listener);
  };
}

export function syncGardenWithActivities() {
  const tasksState = getTasksState();
  const completedTasksCount = tasksState.tasks.filter((t) => t.completed).length;
  const cleanStreakDays = tasksState.reset.cleanStreakDays;
  const habitsCount = tasksState.habits.filter((h) => h.completedToday || h.streak > 0).length;

  const existingIds = new Set(currentGardenState.items.map((i) => i.id));
  const newItems: GardenItem[] = [...currentGardenState.items];
  const newMilestones: GardenMilestone[] = [...currentGardenState.milestones];
  const newMemories: GardenMemory[] = [...currentGardenState.memories];
  let celebrationToTrigger: GardenMilestone | null = null;

  if (completedTasksCount >= 1 && !existingIds.has('item_water_stream')) {
    newItems.push({
      id: 'item_water_stream',
      type: 'water_stream',
      title: 'Clear Flowing Stream',
      subtitle: 'Nourishment from completed tasks.',
      description: 'A quiet, winding stream of fresh spring water that sustains the garden soil with every completed task.',
      unlockedAt: '1 Completed Task',
      category: 'water',
      memoryQuote: 'Effort flows into natural nourishment.'
    });
    newMemories.unshift({
      id: `mem_${Date.now()}_stream`,
      date: 'Today',
      quote: 'A fresh spring stream began to flow.',
      type: 'garden',
      itemId: 'item_water_stream'
    });
  }

  if (completedTasksCount >= 4 && !existingIds.has('item_water_pond')) {
    newItems.push({
      id: 'item_water_pond',
      type: 'water_pond',
      title: 'Stone Pond',
      subtitle: 'Calm reflective water.',
      description: 'Deep stone basin reflecting the sky and sheltering gentle water lilies.',
      unlockedAt: '4 Completed Tasks',
      category: 'water',
      memoryQuote: 'Still waters hold deep clarity.'
    });
  }

  if (cleanStreakDays >= 1 && !existingIds.has('item_butterflies')) {
    newItems.push({
      id: 'item_butterflies',
      type: 'butterflies',
      title: 'Golden Butterflies & Fireflies',
      subtitle: 'Freedom from habit release.',
      description: 'Golden butterflies dance above the flora by day; at twilight, gentle fireflies illuminate the calm air.',
      unlockedAt: '1 Day Clean Streak',
      category: 'fauna',
      memoryQuote: 'Letting go made room for light.'
    });
    newMemories.unshift({
      id: `mem_${Date.now()}_butterflies`,
      date: 'Today',
      quote: 'Golden wings found their way to your blooms.',
      type: 'garden',
      itemId: 'item_butterflies'
    });
  }

  if (habitsCount >= 1 && !existingIds.has('item_flower_lavender')) {
    newItems.push({
      id: 'item_flower_lavender',
      type: 'flower_lavender',
      title: 'Wild Lavender',
      subtitle: 'Scent of mindful habit routines.',
      description: 'Slender stems with fragrant lilac buds that instill calmness and presence throughout the sanctuary.',
      unlockedAt: '1 Habit Routine',
      category: 'flora',
      memoryQuote: 'Patience blossoms in quiet purple hues.'
    });
  }

  if (habitsCount >= 2 && !existingIds.has('item_flower_daisy')) {
    newItems.push({
      id: 'item_flower_daisy',
      type: 'flower_daisy',
      title: 'Morning Daisies',
      subtitle: 'Bright cheerful blossoms.',
      description: 'Delicate cream petals surrounding pure golden centers, turning gently toward the sun.',
      unlockedAt: '2 Habit Routines',
      category: 'flora',
      memoryQuote: 'Simple consistency brings cheerful mornings.'
    });
  }

  if (completedTasksCount >= 3 && cleanStreakDays >= 3 && !existingIds.has('item_flower_chamomile')) {
    newItems.push({
      id: 'item_flower_chamomile',
      type: 'flower_chamomile',
      title: 'Sweet Chamomile',
      subtitle: 'Soothing restorative flora.',
      description: 'Gentle honey-scented chamomile flowers that offer restorative stillness after difficult days.',
      unlockedAt: 'Consistent Reflections',
      category: 'flora',
      memoryQuote: 'Gentleness is its own quiet strength.'
    });
  }

  if (cleanStreakDays >= 7 && !existingIds.has('item_bridge')) {
    newItems.push({
      id: 'item_bridge',
      type: 'bridge',
      title: 'Arched Garden Bridge',
      subtitle: 'A passage of transition and strength.',
      description: 'A handcrafted wooden arch spanning the stream, connecting your past efforts to new horizons.',
      unlockedAt: '7 Days of Progress',
      category: 'stone',
      memoryQuote: 'You crossed over into steady calm.'
    });
    const milestone7: GardenMilestone = {
      id: 'ms_7days',
      title: '7 Days of Progress',
      subtitle: 'Your garden shines with quiet resilience and new horizons.',
      unlockedDate: 'Today',
      iconType: 'butterfly'
    };
    if (!newMilestones.some((m) => m.id === milestone7.id)) {
      newMilestones.unshift(milestone7);
      celebrationToTrigger = milestone7;
    }
  }

  if (newItems.length !== currentGardenState.items.length || newMilestones.length !== currentGardenState.milestones.length) {
    currentGardenState = {
      ...currentGardenState,
      items: newItems,
      milestones: newMilestones,
      memories: newMemories,
      activeCelebration: celebrationToTrigger || currentGardenState.activeCelebration
    };
    notifyGarden();
  }
}

export function setGardenAtmosphere(atmosphere: AtmosphereType) {
  currentGardenState = {
    ...currentGardenState,
    settings: {
      ...currentGardenState.settings,
      manualAtmosphere: atmosphere,
      autoAtmosphere: false
    }
  };
  notifyGarden();
}

export function setGardenAutoAtmosphere(enabled: boolean) {
  currentGardenState = {
    ...currentGardenState,
    settings: {
      ...currentGardenState.settings,
      autoAtmosphere: enabled
    }
  };
  notifyGarden();
}

export function setGardenAnimationsEnabled(enabled: boolean) {
  currentGardenState = {
    ...currentGardenState,
    settings: {
      ...currentGardenState.settings,
      animationsEnabled: enabled
    }
  };
  notifyGarden();
}

export function setGardenAmbienceEnabled(enabled: boolean) {
  currentGardenState = {
    ...currentGardenState,
    settings: {
      ...currentGardenState.settings,
      ambienceEnabled: enabled
    }
  };
  notifyGarden();
}

export function dismissMilestoneCelebration() {
  currentGardenState = {
    ...currentGardenState,
    activeCelebration: null
  };
  notifyGarden();
}

export function addGardenMemory(quote: string, type: 'garden' | 'reflection' = 'garden', itemId?: string) {
  const newMemory: GardenMemory = {
    id: `mem_${Date.now()}`,
    date: 'Today',
    quote,
    type,
    itemId
  };
  currentGardenState = {
    ...currentGardenState,
    memories: [newMemory, ...currentGardenState.memories]
  };
  notifyGarden();
}

export function resetGardenToBeginning() {
  currentGardenState = {
    items: [initialSproutItem],
    milestones: [],
    memories: [...initialMemories],
    settings: { ...defaultSettings },
    firstLaunch: false,
    activeCelebration: null
  };
  notifyGarden();
}

export function calculateGardenProgressPercentage(items: GardenItem[]): number {
  if (items.length <= 1) return 12;
  if (items.length <= 2) return 28;
  if (items.length <= 3) return 46;
  if (items.length <= 4) return 65;
  if (items.length <= 5) return 82;
  return 100;
}

export function useGardenStore() {
  const [state, setState] = useState<GardenState>(getGardenState);

  useEffect(() => {
    syncGardenWithActivities();
    return subscribeGardenState(setState);
  }, []);

  const effectiveAtmosphere = state.settings.autoAtmosphere
    ? getAutoAtmosphere()
    : state.settings.manualAtmosphere;

  const progressPercentage = calculateGardenProgressPercentage(state.items);

  return {
    state,
    items: state.items,
    milestones: state.milestones,
    memories: state.memories,
    settings: state.settings,
    effectiveAtmosphere,
    progressPercentage,
    activeCelebration: state.activeCelebration,
    syncActivities: syncGardenWithActivities,
    setAtmosphere: setGardenAtmosphere,
    setAutoAtmosphere: setGardenAutoAtmosphere,
    setAnimations: setGardenAnimationsEnabled,
    setAmbience: setGardenAmbienceEnabled,
    dismissCelebration: dismissMilestoneCelebration,
    addMemory: addGardenMemory,
    resetGarden: resetGardenToBeginning
  };
}

