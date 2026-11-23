import { useState, useEffect } from 'react';
import { AppState } from 'react-native';
import { subscribeTasksState } from './TasksStore';
import { subscribeJournal } from './JournalStore';
import {
  deriveGarden,
  DerivedGardenState,
  GardenDiscoveryItem,
  detectAndPersistGardenUnlocks
} from '@/services/garden/deriveGarden';
import { extractActivitySummary } from '@/services/garden/activityAdapter';
import { storage } from '@/services/storage/storageAdapter';

export type AtmosphereType = 'morning' | 'daylight' | 'sunset' | 'moonlit' | 'rainy';

export interface GardenItem {
  id: string;
  type: string;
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

export interface GardenStoreState {
  atmosphere: AtmosphereType;
  autoAtmosphere: boolean;
  dismissedDiscoveryIds: string[];
  derived: DerivedGardenState;
  newDiscovery: GardenDiscoveryItem | null;
}

const STORAGE_KEY_SETTINGS = '@void_living_garden_settings_v1';

export function getAutoAtmosphere(): AtmosphereType {
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (minutes >= 360 && minutes < 720) return 'morning';
  if (minutes >= 720 && minutes <= 1020) return 'daylight';
  if (minutes > 1020 && minutes <= 1170) return 'sunset';
  return 'moonlit';
}

let storedAtmosphere: AtmosphereType = 'moonlit';
let storedAutoAtmosphere = true;
let storedDismissedDiscoveryIds: string[] = [];

function loadSettings() {
  try {
    const raw = storage.getItem(STORAGE_KEY_SETTINGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.atmosphere) storedAtmosphere = parsed.atmosphere;
      if (typeof parsed.autoAtmosphere === 'boolean') storedAutoAtmosphere = parsed.autoAtmosphere;
      if (Array.isArray(parsed.dismissedDiscoveryIds)) storedDismissedDiscoveryIds = parsed.dismissedDiscoveryIds;
    }
  } catch {}
}

loadSettings();

let gardenPersistTimeout: any = null;

function flushGardenPersistence() {
  if (gardenPersistTimeout) {
    clearTimeout(gardenPersistTimeout);
    gardenPersistTimeout = null;
  }
  try {
    storage.setItem(
      STORAGE_KEY_SETTINGS,
      JSON.stringify({
        atmosphere: storedAtmosphere,
        autoAtmosphere: storedAutoAtmosphere,
        dismissedDiscoveryIds: storedDismissedDiscoveryIds
      })
    );
  } catch (err) {
    if (__DEV__) {
      console.warn('Failed to persist garden settings:', err);
    }
  }
}

function persistSettings() {
  if (gardenPersistTimeout) {
    clearTimeout(gardenPersistTimeout);
  }
  gardenPersistTimeout = setTimeout(() => {
    flushGardenPersistence();
  }, 300);
}

try {
  AppState.addEventListener('change', (nextState) => {
    if (nextState.match(/inactive|background/)) {
      flushGardenPersistence();
    }
  });
} catch {}

const initialSummary = extractActivitySummary();
detectAndPersistGardenUnlocks(initialSummary);
let currentDerived = deriveGarden();

function computeNewDiscovery(derived: DerivedGardenState): GardenDiscoveryItem | null {
  const newlyUnlocked = derived.unlockedDiscoveries.find(
    (item) => !storedDismissedDiscoveryIds.includes(item.id)
  );
  return newlyUnlocked || null;
}

let currentStoreState: GardenStoreState = {
  atmosphere: storedAutoAtmosphere ? getAutoAtmosphere() : storedAtmosphere,
  autoAtmosphere: storedAutoAtmosphere,
  dismissedDiscoveryIds: storedDismissedDiscoveryIds,
  derived: currentDerived,
  newDiscovery: computeNewDiscovery(currentDerived)
};

const storeListeners = new Set<(state: GardenStoreState) => void>();

function notifyStore() {
  const effAtmo = currentStoreState.autoAtmosphere ? getAutoAtmosphere() : currentStoreState.atmosphere;
  currentStoreState = {
    ...currentStoreState,
    atmosphere: effAtmo
  };
  storeListeners.forEach((fn) => fn(currentStoreState));
  persistSettings();
}

function recomputeDerived() {
  const summary = extractActivitySummary();
  detectAndPersistGardenUnlocks(summary);
  currentDerived = deriveGarden();
  currentStoreState = {
    ...currentStoreState,
    derived: currentDerived,
    newDiscovery: computeNewDiscovery(currentDerived)
  };
  notifyStore();
}

subscribeTasksState(() => {
  recomputeDerived();
});

subscribeJournal(() => {
  recomputeDerived();
});

export function setGardenAtmosphere(atmosphere: AtmosphereType) {
  storedAtmosphere = atmosphere;
  storedAutoAtmosphere = false;
  currentStoreState = {
    ...currentStoreState,
    atmosphere,
    autoAtmosphere: false
  };
  notifyStore();
}

export function setGardenAutoAtmosphere(enabled: boolean) {
  storedAutoAtmosphere = enabled;
  const atmo = enabled ? getAutoAtmosphere() : storedAtmosphere;
  currentStoreState = {
    ...currentStoreState,
    autoAtmosphere: enabled,
    atmosphere: atmo
  };
  notifyStore();
}

export function dismissGardenDiscovery(id: string) {
  if (!storedDismissedDiscoveryIds.includes(id)) {
    storedDismissedDiscoveryIds = [...storedDismissedDiscoveryIds, id];
    currentStoreState = {
      ...currentStoreState,
      dismissedDiscoveryIds: storedDismissedDiscoveryIds,
      newDiscovery: null
    };
    notifyStore();
  }
}

export function resetGardenToBeginning() {
  storedDismissedDiscoveryIds = [];
  currentStoreState = {
    ...currentStoreState,
    dismissedDiscoveryIds: []
  };
  recomputeDerived();
}

export function useGardenStore() {
  const [state, setState] = useState<GardenStoreState>(() => currentStoreState);

  useEffect(() => {
    recomputeDerived();
    return subscribeGardenStore(setState);
  }, []);

  return {
    state,
    derived: state.derived,
    atmosphere: state.atmosphere,
    autoAtmosphere: state.autoAtmosphere,
    newDiscovery: state.newDiscovery,
    hasUnreadUnlock: Boolean(state.newDiscovery),
    setAtmosphere: setGardenAtmosphere,
    setAutoAtmosphere: setGardenAutoAtmosphere,
    dismissDiscovery: dismissGardenDiscovery,
    resetGarden: resetGardenToBeginning,
    refreshGarden: recomputeDerived
  };
}

export function subscribeGardenStore(listener: (state: GardenStoreState) => void) {
  storeListeners.add(listener);
  return () => {
    storeListeners.delete(listener);
  };
}
