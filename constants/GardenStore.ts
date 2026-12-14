import { useState, useEffect } from 'react';
import { AppState } from 'react-native';
import { subscribeTasksState } from './TasksStore';
import { subscribeJournal } from './JournalStore';
import {
  deriveGarden,
  DerivedGardenState
} from '@/services/garden/deriveGarden';
import { storage } from '@/services/storage/storageAdapter';

export type AtmosphereType = 'morning' | 'daylight' | 'sunset' | 'moonlit' | 'rainy';

interface GardenStoreState {
  atmosphere: AtmosphereType;
  autoAtmosphere: boolean;
  derived: DerivedGardenState;
  resetEpoch: number;
}

const STORAGE_KEY_SETTINGS = '@void_living_garden_settings_v1';

function getAutoAtmosphere(): AtmosphereType {
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (minutes >= 360 && minutes < 720) return 'morning';
  if (minutes >= 720 && minutes <= 1020) return 'daylight';
  if (minutes > 1020 && minutes <= 1170) return 'sunset';
  return 'moonlit';
}

let storedAtmosphere: AtmosphereType = 'moonlit';
let storedAutoAtmosphere = true;

function loadSettings() {
  try {
    const raw = storage.getItem(STORAGE_KEY_SETTINGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.atmosphere) storedAtmosphere = parsed.atmosphere;
      if (typeof parsed.autoAtmosphere === 'boolean') storedAutoAtmosphere = parsed.autoAtmosphere;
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
        autoAtmosphere: storedAutoAtmosphere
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

let currentDerived = deriveGarden();
let gardenResetEpoch = 0;
let gardenSyncSuspended = false;

let currentStoreState: GardenStoreState = {
  atmosphere: storedAutoAtmosphere ? getAutoAtmosphere() : storedAtmosphere,
  autoAtmosphere: storedAutoAtmosphere,
  derived: currentDerived,
  resetEpoch: gardenResetEpoch
};

export function setGardenSyncSuspended(paused: boolean) {
  gardenSyncSuspended = paused;
}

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
  if (gardenSyncSuspended) return;
  currentDerived = deriveGarden();
  currentStoreState = {
    ...currentStoreState,
    derived: currentDerived
  };
  notifyStore();
}

subscribeTasksState(() => {
  recomputeDerived();
});

subscribeJournal(() => {
  recomputeDerived();
});

function setGardenAtmosphere(atmosphere: AtmosphereType) {
  storedAtmosphere = atmosphere;
  storedAutoAtmosphere = false;
  currentStoreState = {
    ...currentStoreState,
    atmosphere,
    autoAtmosphere: false
  };
  notifyStore();
}

function setGardenAutoAtmosphere(enabled: boolean) {
  storedAutoAtmosphere = enabled;
  const atmo = enabled ? getAutoAtmosphere() : storedAtmosphere;
  currentStoreState = {
    ...currentStoreState,
    autoAtmosphere: enabled,
    atmosphere: atmo
  };
  notifyStore();
}

export function resetGardenToBeginning() {
  recomputeDerived();
}

export function exportGardenSettings() {
  return {
    atmosphere: storedAtmosphere,
    autoAtmosphere: storedAutoAtmosphere
  };
}

export function importGardenSettings(data?: { atmosphere?: AtmosphereType; autoAtmosphere?: boolean }) {
  storedAtmosphere = data?.atmosphere || 'moonlit';
  storedAutoAtmosphere = typeof data?.autoAtmosphere === 'boolean' ? data.autoAtmosphere : true;
  currentStoreState = {
    ...currentStoreState,
    autoAtmosphere: storedAutoAtmosphere,
    atmosphere: storedAutoAtmosphere ? getAutoAtmosphere() : storedAtmosphere,
    derived: deriveGarden()
  };
  storeListeners.forEach((fn) => fn(currentStoreState));
  flushGardenPersistence();
}

export function resetGardenStore() {
  if (gardenPersistTimeout) {
    clearTimeout(gardenPersistTimeout);
    gardenPersistTimeout = null;
  }
  storedAtmosphere = 'moonlit';
  storedAutoAtmosphere = true;
  gardenResetEpoch += 1;
  try {
    storage.removeItem(STORAGE_KEY_SETTINGS);
    storage.removeItem('@void_garden_unlocked_at_v1');
    storage.removeItem('@void_grow_scene_seen_v2');
    storage.removeItem('@void_grow_slots_v1');
  } catch {}
  currentDerived = deriveGarden();
  currentStoreState = {
    atmosphere: getAutoAtmosphere(),
    autoAtmosphere: true,
    derived: currentDerived,
    resetEpoch: gardenResetEpoch
  };
  storeListeners.forEach((fn) => fn(currentStoreState));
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
    setAtmosphere: setGardenAtmosphere,
    setAutoAtmosphere: setGardenAutoAtmosphere,
    resetGarden: resetGardenToBeginning,
    refreshGarden: recomputeDerived
  };
}

function subscribeGardenStore(listener: (state: GardenStoreState) => void) {
  storeListeners.add(listener);
  return () => {
    storeListeners.delete(listener);
  };
}
