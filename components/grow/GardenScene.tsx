import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import {
  Easing,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming
} from 'react-native-reanimated';
import { AtmosphereType } from '@/constants/GardenStore';
import { GardenHabitFlower } from '@/services/garden/deriveGarden';
import { storage } from '@/services/storage/storageAdapter';
import {
  AtmosphereLayer,
  Butterfly,
  Cam,
  FogDrift,
  Firefly,
  GrowSprite,
  RainLayer,
  SoilBed,
  Tuft,
  Water,
  WetTint,
  clamp01,
  perspective,
  useClock,
  useWind
} from './scene/sceneParts';
import {
  ATMOS,
  BG,
  BG_H,
  BG_W,
  FLOWER_CHECKINS,
  FLOWER_FAMILY,
  FLOWER_FRAMES,
  GROUND,
  MEMBERS,
  PATCHES,
  TREE_DAYS,
  TREE_FRAMES,
  TREE_POS,
  TREE_TUFTS,
  TUFTS,
  WATER_LEVELS,
  WATER_TASKS
} from './scene/sceneConfig';

interface GardenSceneProps {
  atmosphere?: AtmosphereType;
  stageIndex: number;
  habitFlowers: GardenHabitFlower[];
  onSelectElement?: (elementId: string) => void;
  cardHeight?: number;
  daysGrown?: number;
  totalTasks?: number;
  totalCompletedTasks?: number;
  cleanStreakDays?: number;
  urgesResistedCount?: number;
  releasedFirefliesCount?: number;
  firefliesCount?: number;
  instant?: boolean;
}

function stagePos(v: number, keys: number[]) {
  if (v <= keys[0]) return 0;
  for (let i = 1; i < keys.length; i++) {
    if (v <= keys[i]) return i - 1 + (v - keys[i - 1]) / (keys[i] - keys[i - 1]);
  }
  return keys.length - 1;
}

function waterLevel(tasks: number) {
  if (tasks <= 0) return 0;
  for (let i = 1; i < WATER_TASKS.length; i++) {
    if (tasks <= WATER_TASKS[i]) {
      const t = (tasks - WATER_TASKS[i - 1]) / (WATER_TASKS[i] - WATER_TASKS[i - 1]);
      return WATER_LEVELS[i - 1] + (WATER_LEVELS[i] - WATER_LEVELS[i - 1]) * t;
    }
  }
  return 1;
}

const SEEN_KEY = '@void_grow_scene_seen_v2';
const SLOT_KEY = '@void_grow_slots_v1';

interface Seen {
  days: number;
  tasks: number;
  flowers: Record<string, number>;
}

function readJSON<T>(key: string): T | null {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function writeJSON(key: string, value: unknown) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {}
}

const FIREFLY_SPOTS: [number, number][] = [
  [300, 700],
  [560, 760],
  [150, 780],
  [700, 720],
  [420, 950],
  [90, 680],
  [820, 860],
  [240, 900]
];
const FIREFLY_MS = [4500, 5400, 4900, 5100, 4200, 5800, 4700, 5300];

interface Layer {
  id: string;
  atmos: AtmosphereType;
  visible: boolean;
}

export function GardenScene({
  atmosphere = 'moonlit',
  stageIndex,
  habitFlowers,
  onSelectElement,
  cardHeight,
  daysGrown,
  totalTasks,
  totalCompletedTasks,
  cleanStreakDays,
  urgesResistedCount,
  releasedFirefliesCount,
  firefliesCount,
  instant = false
}: GardenSceneProps) {
  const window = useWindowDimensions();
  const [size, setSize] = useState({ w: window.width - 40, h: cardHeight ?? 400 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) setSize({ w: width, h: height });
  };

  const s = Math.max(size.w / BG_W, size.h / BG_H);
  const cam: Cam = { s, ox: (size.w - BG_W * s) / 2, oy: (size.h - BG_H * s) * 0.45 };
  const px = (x: number) => cam.ox + x * s;
  const py = (y: number) => cam.oy + y * s;

  const days = daysGrown ?? [1, 3, 7, 30, 90, 180][stageIndex] ?? 1;
  const tasks = totalTasks ?? totalCompletedTasks ?? 0;
  const treeTo = stagePos(Math.max(1, days), TREE_DAYS);
  const levelTo = waterLevel(tasks);

  const seenRef = useRef<Seen | null | undefined>(undefined);
  if (seenRef.current === undefined) seenRef.current = readJSON<Seen>(SEEN_KEY);
  const seen = seenRef.current;
  const treeFrom = seen ? stagePos(Math.max(1, seen.days), TREE_DAYS) : treeTo;
  const levelFrom = seen ? waterLevel(seen.tasks) : levelTo;

  const flowerSig = habitFlowers.map((h) => `${h.habitId}:${h.checkIns}`).join('|');
  useEffect(() => {
    if (instant) return;
    if (days === 0 && tasks === 0 && habitFlowers.length === 0) return;
    const t = setTimeout(() => {
      const cur: Seen = {
        days: Math.max(1, days),
        tasks,
        flowers: Object.fromEntries(habitFlowers.map((h) => [h.habitId, h.checkIns]))
      };
      writeJSON(SEEN_KEY, cur);
      seenRef.current = cur;
    }, 2500);
    return () => clearTimeout(t);
  }, [days, tasks, flowerSig, instant, habitFlowers]);

  const storedSlotsRef = useRef<Record<string, number> | null>(null);
  if (storedSlotsRef.current === null) {
    storedSlotsRef.current = readJSON<Record<string, number>>(SLOT_KEY) ?? {};
  }

  const slots = useMemo(() => {
    const stored = storedSlotsRef.current ?? {};
    const present = new Set(habitFlowers.map((h) => h.habitId));
    const next: Record<string, number> = {};
    const used = new Set<number>();
    Object.entries(stored).forEach(([id, slot]) => {
      if (present.has(id) && slot < PATCHES.length && !used.has(slot)) {
        next[id] = slot;
        used.add(slot);
      }
    });
    const prioritizedFlowers = [...habitFlowers].sort(
      (a, b) => Number(Boolean(a.isPaused)) - Number(Boolean(b.isPaused))
    );
    prioritizedFlowers.forEach((h) => {
      if (next[h.habitId] != null) return;
      for (let i = 0; i < PATCHES.length; i++) {
        if (!used.has(i)) {
          next[h.habitId] = i;
          used.add(i);
          break;
        }
      }
    });
    storedSlotsRef.current = next;
    return next;
  }, [habitFlowers]);
  useEffect(() => {
    if (!instant && Object.keys(slots).length > 0) writeJSON(SLOT_KEY, slots);
  }, [slots, instant]);

  const wind = useWind();
  const flowClock = useClock(3000);
  const slowClock = useClock(9000);
  const rippleClock = useClock(3600);

  const level = useSharedValue(levelFrom);
  const rainEvent = useSharedValue(0);
  const ambientRain = useSharedValue(0);
  const rain = useDerivedValue(() => Math.max(rainEvent.value, ambientRain.value));

  useEffect(() => {
    if (instant) {
      rainEvent.value = withTiming(0, { duration: 90 });
      level.value = withTiming(levelTo, { duration: 90, easing: Easing.out(Easing.quad) });
      return;
    }
    if (levelTo > level.value + 0.01) {
      rainEvent.value = withDelay(
        500,
        withSequence(
          withTiming(1, { duration: 1600 }),
          withDelay(4600, withTiming(0, { duration: 3000 }))
        )
      );
      level.value = withDelay(
        1900,
        withTiming(levelTo, { duration: 6500, easing: Easing.inOut(Easing.quad) })
      );
    } else if (levelTo < level.value - 0.01) {
      level.value = withTiming(levelTo, { duration: 2000 });
    }
  }, [levelTo, level, rainEvent, instant]);

  useEffect(() => {
    ambientRain.value = withTiming(atmosphere === 'rainy' ? 0.7 : 0, { duration: 1500 });
  }, [atmosphere, ambientRain]);

  const layerCount = useRef(0);
  const [layers, setLayers] = useState<Layer[]>([
    { id: `atm0_${atmosphere}`, atmos: atmosphere, visible: true }
  ]);
  useEffect(() => {
    setLayers((prev) => {
      const cur = prev[prev.length - 1];
      if (cur.atmos === atmosphere) return prev;
      layerCount.current += 1;
      return [
        { ...cur, visible: false },
        { id: `atm${layerCount.current}_${atmosphere}`, atmos: atmosphere, visible: true }
      ];
    });
    const t = setTimeout(() => setLayers((prev) => prev.filter((l) => l.visible)), 1500);
    return () => clearTimeout(t);
  }, [atmosphere]);

  const cfg = ATMOS[atmosphere] ?? ATMOS.moonlit;
  const items: { y: number; node: ReactNode }[] = [];

  const treeGrass = (p: number) => clamp01(p / 3);
  TREE_TUFTS.forEach((t, i) => {
    const g = GROUND[t[0]];
    const y = TREE_POS.y + t[2];
    items.push({
      y,
      node: (
        <Tuft
          key={`tt${i}`}
          src={g.src}
          w={g.w}
          h={g.h}
          dw={t[3]}
          flip={!!t[4]}
          from={treeGrass(treeFrom)}
          to={treeGrass(treeTo)}
          wind={wind}
          cam={cam}
          x={TREE_POS.x + t[1]}
          y={y}
          scale={perspective(TREE_POS.y)}
          phase={i * 1.3}
          duration={instant ? 90 : 3200}
        />
      )
    });
  });
  items.push({
    y: TREE_POS.y,
    node: (
      <GrowSprite
        key="tree"
        frames={TREE_FRAMES}
        from={treeFrom}
        to={treeTo}
        wind={wind}
        cam={cam}
        x={TREE_POS.x}
        y={TREE_POS.y}
        scale={1}
        windAmp={Math.max(0.5, 1.6 - 0.14 * treeTo)}
        phase={0}
        delay={instant ? 0 : 900}
        duration={instant ? 90 : 5200}
        shadowWidth={110 + treeTo * 28}
      />
    )
  });

  const patchBoxes: { key: string; x: number; y: number; w: number; h: number; id: string }[] = [];
  habitFlowers.forEach((h) => {
    const slot = slots[h.habitId];
    if (slot == null) return;
    const P = PATCHES[slot];
    const family = FLOWER_FAMILY[h.flowerType];
    const frames = FLOWER_FRAMES[family];
    const pTo = stagePos(h.checkIns, FLOWER_CHECKINS);
    const seenCount = seen?.flowers?.[h.habitId];
    const pFrom = seen ? (seenCount == null ? -1 : stagePos(seenCount, FLOWER_CHECKINS)) : pTo;
    const pers = perspective(P.y);

    items.push({
      y: P.y - 3,
      node: (
        <SoilBed
          key={`bed_${h.habitId}`}
          src={(slot % 2 === 0 ? GROUND.bed_a : GROUND.bed_b).src}
          w={(slot % 2 === 0 ? GROUND.bed_a : GROUND.bed_b).w}
          h={(slot % 2 === 0 ? GROUND.bed_a : GROUND.bed_b).h}
          from={pFrom}
          to={pTo}
          cam={cam}
          x={P.x}
          y={P.y + 8}
          scale={pers * 0.8}
          duration={instant ? 90 : 3200}
        />
      )
    });

    TUFTS.forEach((t, i) => {
      const g = GROUND[t[0]];
      const y = P.y + t[2];
      items.push({
        y,
        node: (
          <Tuft
            key={`tf_${h.habitId}_${i}`}
            src={g.src}
            w={g.w}
            h={g.h}
            dw={t[3]}
            flip={!!t[4]}
            from={clamp01(pFrom / 2)}
            to={clamp01(pTo / 2)}
            wind={wind}
            cam={cam}
            x={P.x + t[1]}
            y={y}
            scale={pers}
            phase={slot * 0.9 + i * 1.7}
            duration={instant ? 90 : 3200}
          />
        )
      });
    });

    MEMBERS.forEach((m, mi) => {
      const y = P.y + m[1];
      const lag = m[3];
      items.push({
        y,
        node: (
          <GrowSprite
            key={`pl_${h.habitId}_${mi}`}
            frames={frames}
            from={Math.max(-1, pFrom - lag)}
            to={Math.max(-1, pTo - lag)}
            wind={wind}
            cam={cam}
            x={P.x + m[0]}
            y={y}
            scale={perspective(y) * m[2]}
            windAmp={h.isPaused ? 0.6 : family === 'tulip' ? 1.6 : 2.3}
            windK={mi === 1 ? 2 : 1}
            phase={slot * 1.7 + mi * 2.3}
            delay={instant ? 0 : 700 + mi * 350 + slot * 180}
            duration={instant ? 90 : 3600}
            opacity={h.isPaused ? 0.68 : 0.91}
          />
        )
      });
    });

    patchBoxes.push({
      key: h.habitId,
      id: `flower_${h.flowerType}`,
      x: P.x - 100,
      y: P.y - 200 * pers,
      w: 200,
      h: 225 * pers
    });
  });

  items.sort((a, b) => a.y - b.y);

  const treeH = 130 + (390 * clamp01(treeTo / 8));
  const earnedFireflies = firefliesCount ?? (releasedFirefliesCount ?? 0);
  const isDay = atmosphere === 'daylight' || atmosphere === 'morning' || atmosphere === 'rainy';
  const fireflyCount = isDay
    ? Math.min(2, earnedFireflies)
    : Math.min(8, Math.max(atmosphere === 'moonlit' ? 2 : 0, earnedFireflies));

  const streak = cleanStreakDays ?? 0;
  const urges = urgesResistedCount ?? 0;
  let butterflyCount = 0;
  if (cfg.butterflies > 0) {
    if (streak >= 7) {
      butterflyCount = 2;
    } else if (urges >= 1) {
      butterflyCount = 1;
    }
  }

  return (
    <View
      style={[
        styles.cardFrame,
        cardHeight ? { height: cardHeight, minHeight: cardHeight } : null
      ]}
      onLayout={onLayout}
    >
      <Water
        cam={cam}
        level={level}
        rain={rain}
        flowClock={flowClock}
        slowClock={slowClock}
        rippleClock={rippleClock}
        bgSources={BG}
      />

      <FogDrift w={size.w} h={size.h} wind={wind} opacity={cfg.fog * 0.55} color="#DCE0EE" />

      {items.map((it) => it.node)}

      <WetTint rain={rain} />

      {layers.map((l) => (
        <AtmosphereLayer
          key={l.id}
          id={l.id}
          cfg={ATMOS[l.atmos]}
          visible={l.visible}
          w={size.w}
          h={size.h}
          cam={cam}
          rain={rain}
        />
      ))}

      <RainLayer w={size.w} h={size.h} rain={rain} />

      {FIREFLY_SPOTS.slice(0, fireflyCount).map(([x, y], i) => (
        <Firefly key={`ff${i}`} left={px(x)} top={py(y)} duration={FIREFLY_MS[i]} faint={isDay} />
      ))}
      {butterflyCount >= 1 && (
        <Butterfly left={px(330)} top={py(760)} color="#D4B57D" duration={4200} />
      )}
      {butterflyCount >= 2 && (
        <Butterfly left={px(640)} top={py(720)} color="#E3CFA2" duration={5200} />
      )}

      <Pressable
        style={[
          styles.hotspot,
          { left: px(TREE_POS.x - 200), top: py(TREE_POS.y - treeH), width: 400 * s, height: treeH * s }
        ]}
        onPress={() => onSelectElement?.('tree')}
        accessibilityRole="button"
        accessibilityLabel="Explore garden"
      />
      {patchBoxes.map((b) => (
        <Pressable
          key={`hit_${b.key}`}
          style={[styles.hotspot, { left: px(b.x), top: py(b.y), width: b.w * s, height: b.h * s }]}
          onPress={() => onSelectElement?.(b.id)}
          accessibilityRole="button"
          accessibilityLabel="Habit flowers"
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  cardFrame: {
    alignSelf: 'stretch',
    marginHorizontal: 20,
    flex: 1,
    minHeight: 400,
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.28)',
    backgroundColor: '#16120E',
    position: 'relative'
  },
  hotspot: {
    position: 'absolute'
  }
});
