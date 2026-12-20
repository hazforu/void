import { Fragment, useState, useEffect, useMemo, useRef } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  Pressable,
  Modal,
  Platform,
  AppState,
  AppStateStatus
} from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming
} from 'react-native-reanimated';
import { useRouter, useIsFocused } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { G, Ellipse, Circle, Defs, RadialGradient, Stop, Path } from 'react-native-svg';
import {
  Check,
  Calendar as CalendarIcon,
  ChevronRight,
  ChevronLeft,
  X,
  PauseCircle,
  Feather,
  Settings,
  BookOpen,
  Flame,
  Sprout
} from 'lucide-react-native';

import { SPRITES } from '@/constants/DiscoverArt';

import { Palette } from '@/constants/Colors';
import { Spacing, Radius, font } from '@/constants/Theme';
import { MAX_APP_WIDTH, useScale } from '@/constants/Responsive';
import { useTasksStore, TaskItem, HabitItem } from '@/constants/TasksStore';
import { useMoodStore, formatDateKey, MoodType, moodConfig } from '@/constants/MoodStore';
import {
  MONTH_NAMES,
  MONTH_NAMES_FULL,
  WEEKDAY_NAMES,
  WEEKDAY_NAMES_FULL,
  formatTime12h,
  isTaskDueToday
} from '@/utils/date';
import { useGardenStore } from '@/constants/GardenStore';
import { ThePauseModal } from '@/components/tasks/letgo/ThePauseModal';
import { useSettings } from '@/constants/SettingsStore';
import { useJournalStore } from '@/constants/JournalStore';
import { useFolders } from '@/constants/FoldersStore';
import { getDaysSinceLastBackup } from '@/services/data/backup';

interface FocusItem {
  id: string;
  kind: 'habit' | 'task';
  title: string;
  completed: boolean;
  streak?: number;
  icon?: string;
}

const moodRows: [MoodType[], MoodType[]] = [
  ['Joyful', 'Calm', 'Loved', 'Grateful'],
  ['Tired', 'Anxious', 'Heavy', 'Angry']
];

interface MoodGuidanceItem {
  line: string;
  actionText: string;
  route?: string;
  actionType?: 'pause' | 'route';
}

const moodGuidance: Record<MoodType, MoodGuidanceItem> = {
  Joyful: {
    line: 'Hold onto this light.',
    actionText: 'Journal',
    route: '/(tabs)/journal',
    actionType: 'route'
  },
  Calm: {
    line: 'Stillness in your day.',
    actionText: 'Gentle Read',
    route: '/(tabs)/discover',
    actionType: 'route'
  },
  Loved: {
    line: 'Keep this warmth close.',
    actionText: 'Journal',
    route: '/(tabs)/journal',
    actionType: 'route'
  },
  Grateful: {
    line: 'Notice what supports you.',
    actionText: 'Reflect',
    route: '/(tabs)/journal',
    actionType: 'route'
  },
  Tired: {
    line: 'Rest is growth too.',
    actionText: '1-Min Pause',
    actionType: 'pause'
  },
  Anxious: {
    line: 'Let it out gently.',
    actionText: 'Thought Dump',
    route: '/notes/thought-dump',
    actionType: 'route'
  },
  Heavy: {
    line: 'Take one slow breath.',
    actionText: 'The Pause',
    actionType: 'pause'
  },
  Angry: {
    line: 'Let the heat out here.',
    actionText: 'Thought Dump',
    route: '/notes/thought-dump',
    actionType: 'route'
  }
};

interface DayBloom {
  dateKey: string;
  day: number;
  monthIndex: number;
  weekday: string;
  dayName: string;
  isToday: boolean;
  isPast: boolean;
  mood?: MoodType;
  hasScheduled: boolean;
  scheduleSummary: string;
  scheduledItems: { id: string; title: string; time: string; completed: boolean }[];
  historyDone: number;
  historyTotal: number;
}

function FigmaFlower({
  color = Palette.flowerNeutral,
  size = 28
}: {
  color?: string;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <G fill={color}>
        <Ellipse cx="20" cy="10" rx="5.2" ry="8" />
        <Ellipse cx="20" cy="10" rx="5.2" ry="8" transform="rotate(72 20 20)" />
        <Ellipse cx="20" cy="10" rx="5.2" ry="8" transform="rotate(144 20 20)" />
        <Ellipse cx="20" cy="10" rx="5.2" ry="8" transform="rotate(216 20 20)" />
        <Ellipse cx="20" cy="10" rx="5.2" ry="8" transform="rotate(288 20 20)" />
      </G>
      <Circle cx="20" cy="20" r="4" fill={Palette.flowerCenterDark} />
    </Svg>
  );
}

function BloomingFlower({
  color,
  size,
  moodKey,
  reduceMotion
}: {
  color: string;
  size: number;
  moodKey?: MoodType;
  reduceMotion: ReduceMotion;
}) {
  const prevMoodRef = useRef<MoodType | undefined>(moodKey);
  const scale = useSharedValue(1);
  const rotate = useSharedValue(0);

  useEffect(() => {
    if (moodKey && prevMoodRef.current !== moodKey) {
      scale.value = withSequence(
        withTiming(0.76, { duration: 70, reduceMotion }),
        withTiming(1.22, { duration: 150, easing: Easing.out(Easing.back(1.6)), reduceMotion }),
        withSpring(1, { damping: 11, stiffness: 200, reduceMotion })
      );
      rotate.value = withSequence(
        withTiming(-12, { duration: 90, reduceMotion }),
        withSpring(0, { damping: 12, stiffness: 180, reduceMotion })
      );
    }
    prevMoodRef.current = moodKey;
  }, [moodKey, reduceMotion, rotate, scale]);

  const bloomStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotate.value}deg` }]
  }));

  return (
    <Animated.View style={bloomStyle}>
      <FigmaFlower color={color} size={size} />
    </Animated.View>
  );
}

function FocusCheckCircle({
  checked,
  size,
  iconSize,
  marginRight,
  reduceMotion
}: {
  checked: boolean;
  size: number;
  iconSize: number;
  marginRight: number;
  reduceMotion: ReduceMotion;
}) {
  const fill = useSharedValue(checked ? 1 : 0);
  const pop = useSharedValue(1);
  const prevRef = useRef(checked);

  useEffect(() => {
    fill.value = withTiming(checked ? 1 : 0, {
      duration: 180,
      easing: Easing.out(Easing.quad),
      reduceMotion
    });
    if (checked && !prevRef.current) {
      pop.value = withSequence(
        withTiming(1.18, { duration: 95, easing: Easing.out(Easing.quad), reduceMotion }),
        withSpring(1, { damping: 12, stiffness: 220, reduceMotion })
      );
    }
    prevRef.current = checked;
  }, [checked, fill, pop, reduceMotion]);

  const wrapStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pop.value }]
  }));

  const fillStyle = useAnimatedStyle(() => ({
    opacity: fill.value,
    transform: [{ scale: 0.35 + 0.65 * fill.value }]
  }));

  return (
    <Animated.View
      style={[
        styles.taskCircleButton,
        wrapStyle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          marginRight,
          borderColor: Palette.warmApricot,
          overflow: 'hidden'
        }
      ]}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          fillStyle,
          {
            backgroundColor: Palette.warmApricot,
            borderRadius: size / 2,
            alignItems: 'center',
            justifyContent: 'center'
          }
        ]}
      >
        <Check size={iconSize} color="#0C0A09" strokeWidth={3} />
      </Animated.View>
    </Animated.View>
  );
}

function HeroSunSvg({ size = 200 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="heroSunGrad" cx="38%" cy="32%" r="70%">
          <Stop offset="0%" stopColor="#F8E5B7" />
          <Stop offset="65%" stopColor="#E9BE78" />
          <Stop offset="100%" stopColor="#D99552" />
        </RadialGradient>
        <RadialGradient id="heroSunGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#E8B86D" stopOpacity={0.23} />
          <Stop offset="100%" stopColor="#E8B86D" stopOpacity={0} />
        </RadialGradient>
      </Defs>

      <Circle cx="100" cy="100" r="94" fill="url(#heroSunGlow)" />

      <G stroke="#D99B5B" strokeWidth={3} strokeLinecap="round">
        <Path d="M100 13V25" />
        <Path d="M100 13V25" transform="rotate(30 100 100)" />
        <Path d="M100 13V25" transform="rotate(60 100 100)" />
        <Path d="M100 13V25" transform="rotate(90 100 100)" />
        <Path d="M100 13V25" transform="rotate(120 100 100)" />
        <Path d="M100 13V25" transform="rotate(150 100 100)" />
        <Path d="M100 13V25" transform="rotate(180 100 100)" />
        <Path d="M100 13V25" transform="rotate(210 100 100)" />
        <Path d="M100 13V25" transform="rotate(240 100 100)" />
        <Path d="M100 13V25" transform="rotate(270 100 100)" />
        <Path d="M100 13V25" transform="rotate(300 100 100)" />
        <Path d="M100 13V25" transform="rotate(330 100 100)" />
      </G>

      <Circle cx="100" cy="100" r="65" fill="url(#heroSunGrad)" />

      <Path
        d="M65 77Q83 52 111 55"
        fill="none"
        stroke="#FFF0D0"
        strokeOpacity={0.48}
        strokeWidth={3}
        strokeLinecap="round"
      />

      <G fill="#A66C3F" opacity={0.3}>
        <Circle cx="76" cy="116" r="2" />
        <Circle cx="120" cy="75" r="2" />
        <Circle cx="131" cy="119" r="2.5" />
      </G>
    </Svg>
  );
}

function HeroMoonSvg({ size = 200 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="heroMoonGrad" cx="32%" cy="27%" r="75%">
          <Stop offset="0%" stopColor="#FFF3D9" />
          <Stop offset="65%" stopColor="#EAD8B7" />
          <Stop offset="100%" stopColor="#C8AA83" />
        </RadialGradient>
      </Defs>

      <Circle cx="100" cy="100" r="72" fill="url(#heroMoonGrad)" />

      <G fill="#B99C78" opacity={0.22}>
        <Circle cx="72" cy="72" r="10" />
        <Circle cx="124" cy="62" r="6" />
        <Circle cx="139" cy="111" r="12" />
        <Circle cx="88" cy="132" r="7" />
        <Circle cx="58" cy="108" r="4" />
      </G>

      <G fill="none" stroke="#FFF8E9" strokeOpacity={0.35} strokeWidth={2}>
        <Circle cx="72" cy="72" r="10" />
        <Circle cx="124" cy="62" r="6" />
        <Circle cx="139" cy="111" r="12" />
      </G>

      <Path
        d="M55 57 Q79 27 111 31"
        fill="none"
        stroke="#FFF9E9"
        strokeOpacity={0.5}
        strokeWidth={3}
        strokeLinecap="round"
      />

      <Circle cx="158" cy="42" r="2" fill="#E3C26B" />
      <Path
        d="M39 48l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"
        fill="#E3C26B"
      />
    </Svg>
  );
}

function MoodCircleSvg({
  color,
  isSelected,
  size = 40
}: {
  color: string;
  isSelected: boolean;
  size?: number;
}) {
  const rOuter = size / 2;
  const rInner = (size / 2) * 0.7;
  const strokeW = Math.max(1.5, Math.round((size / 22) * 10) / 10);

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {isSelected && (
        <Circle
          cx={rOuter}
          cy={rOuter}
          r={rOuter - strokeW}
          stroke="#FAF5EE"
          strokeWidth={strokeW}
          fill="none"
        />
      )}
      <Circle
        cx={rOuter}
        cy={rOuter}
        r={rInner}
        fill={color}
      />
    </Svg>
  );
}

function getGreetingHeader(): string {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'Good morning';
  if (h >= 12 && h < 17) return 'Good afternoon';
  return 'Quiet night';
}

function formatHeroDateTag(d: Date = new Date()): string {
  return `${WEEKDAY_NAMES[d.getDay()].toUpperCase()}, ${MONTH_NAMES[d.getMonth()].toUpperCase()} ${d.getDate()}`;
}

function isDayTime(d: Date = new Date()): boolean {
  const h = d.getHours();
  return h >= 6 && h < 18;
}

function formatHeroClock(d: Date = new Date()): string {
  return formatTime12h(d, true);
}

const HERO_REFLECTIONS: string[] = [
  'Small steps\ncreate big changes.',
  'One breath,\none step at a time.',
  'Quiet the noise,\nfind your ground.',
  'Begin softly,\nwithout rush.',
  'Peace begins\nwith a pause.',
  'Trust the quiet\nrhythm of growth.',
  'In stillness,\nclarity appears.',
  'Root deeply\nto reach high.',
  'Give yourself\nroom to breathe.',
  'Gently return\nto the present.',
  'Notice the calm\nalready within.',
  'Every morning\nis a clean slate.',
  'Softly now,\none thing at a time.',
  'Patience is\nprogress in disguise.'
];

function getDailyReflection(d: Date = new Date()): string {
  const startOfYear = new Date(d.getFullYear(), 0, 1);
  const diff = d.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return HERO_REFLECTIONS[dayOfYear % HERO_REFLECTIONS.length];
}

function HeroCard() {
  const { sc, fs } = useScale();
  const isFocused = useIsFocused();
  const plantWidth = sc(216);
  const plantHeight = plantWidth * (1024 / 1536);

  const { derived } = useGardenStore();
  const daysGrown = Math.max(1, derived.daysGrown);

  const initialIsDay = isDayTime();
  const sunProgress = useSharedValue(initialIsDay ? 1 : 0);
  const prevIsDayRef = useRef(initialIsDay);
  const appStateRef = useRef(AppState.currentState);

  const [liveClock, setLiveClock] = useState(() => formatHeroClock());
  const [dailyReflection, setDailyReflection] = useState(() => getDailyReflection());
  const todayDateTag = useMemo(() => formatHeroDateTag(new Date()), []);

  useEffect(() => {
    const handleAppState = (nextState: AppStateStatus) => {
      if ((appStateRef.current ?? '').match(/inactive|background/) && nextState === 'active') {
        const currentIsDay = isDayTime();
        prevIsDayRef.current = currentIsDay;
        sunProgress.value = currentIsDay ? 1 : 0;
        setLiveClock(formatHeroClock());
        setDailyReflection(getDailyReflection());
      }
      appStateRef.current = nextState;
    };

    const sub = AppState.addEventListener('change', handleAppState);
    return () => sub.remove();
  }, [sunProgress]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setLiveClock(formatHeroClock(now));
      setDailyReflection(getDailyReflection(now));

      const currentIsDay = isDayTime(now);
      if (currentIsDay !== prevIsDayRef.current) {
        prevIsDayRef.current = currentIsDay;
        if (isFocused && appStateRef.current === 'active') {
          sunProgress.value = withTiming(currentIsDay ? 1 : 0, {
            duration: 700,
            reduceMotion: ReduceMotion.System
          });
        } else {
          sunProgress.value = currentIsDay ? 1 : 0;
        }
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [isFocused, sunProgress]);

  const sunAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: sunProgress.value,
      transform: [{ scale: 0.95 + 0.05 * sunProgress.value }]
    };
  });

  const moonAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: 1 - sunProgress.value,
      transform: [{ scale: 1 - 0.05 * sunProgress.value }]
    };
  });

  return (
    <View style={[styles.heroCard, { minHeight: sc(130), borderRadius: sc(20), marginBottom: sc(16) }]}>
      <View
        style={{
          flex: 1,
          paddingLeft: sc(18),
          paddingTop: sc(12),
          paddingBottom: sc(12),
          zIndex: 2,
          maxWidth: '62%',
          justifyContent: 'center',
        }}
      >
        <Text
          style={[
            styles.heroDateTag,
            { fontSize: fs(11), letterSpacing: sc(1.0), marginBottom: sc(4) },
          ]}
        >
          {todayDateTag}
        </Text>
        <Text
          style={[
            styles.heroQuoteSerif,
            { fontSize: fs(19.5), lineHeight: fs(23), letterSpacing: -0.2 },
          ]}
        >
          {dailyReflection}
        </Text>

        {liveClock ? (
          <Text
            style={[
              styles.heroClockText,
              { fontSize: fs(15), lineHeight: fs(18), letterSpacing: sc(0.5), marginTop: sc(10) },
            ]}
          >
            {liveClock}
          </Text>
        ) : null}

        <View style={[styles.heroGrowingRow, { marginTop: sc(10) }]}>
          <Sprout size={sc(11)} color="#A89E96" strokeWidth={1.8} style={{ marginRight: sc(5) }} />
          <Text
            style={[
              styles.heroGrowingText,
              { fontSize: fs(11), lineHeight: fs(14), letterSpacing: sc(0.6) },
            ]}
            numberOfLines={2}
          >
            DAY {daysGrown} OF BECOMING BETTER
          </Text>
        </View>
      </View>

      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          right: sc(2),
          top: 0,
          bottom: 0,
          width: sc(188),
          alignItems: 'center',
          justifyContent: 'flex-end',
          overflow: 'hidden',
          zIndex: 1,
        }}
      >
        <View
          style={{
            position: 'absolute',
            top: sc(-16),
            transform: [{ translateX: sc(26) }]
          }}
        >
          <Animated.View style={sunAnimatedStyle}>
            <HeroSunSvg size={sc(178)} />
          </Animated.View>

          <Animated.View
            style={[
              { position: 'absolute', top: 0, left: 0 },
              moonAnimatedStyle
            ]}
          >
            <HeroMoonSvg size={sc(178)} />
          </Animated.View>
        </View>

        <Image
          source={require('@/assets/illustration/flower.webp')}
          contentFit="cover"
          style={{
            width: plantWidth,
            height: plantHeight,
            marginBottom: sc(-10),
          }}
        />
      </View>
    </View>
  );
}

function matchesScheduledDate(dueDate: string, dateKey: string, todayKey: string, tomorrowKey: string): boolean {
  if (!dueDate) return false;
  if (dueDate === dateKey) return true;
  if (dueDate === 'Today') return dateKey === todayKey;
  if (dueDate === 'Tomorrow') return dateKey === tomorrowKey;
  return false;
}

function getTaskClockTime(time?: string): string {
  const clean = time?.trim() || '';
  return clean && clean !== 'No Time' ? clean : '';
}

function formatScheduledSummary(sorted: TaskItem[]): string {
  if (sorted.length === 0) return 'Nothing scheduled';
  const first = sorted[0];
  const firstTime = getTaskClockTime(first.time);
  if (sorted.length === 1) {
    return firstTime ? `${first.title} · ${firstTime}` : first.title;
  }
  return firstTime
    ? `${sorted.length} scheduled · ${first.title} ${firstTime}`
    : `${sorted.length} scheduled · ${first.title}`;
}

function buildDayBloom(
  d: Date,
  allTasks: TaskItem[],
  allHabits: HabitItem[],
  allMoods: Record<string, MoodType>,
  todayKey: string,
  tomorrowKey: string
): DayBloom {
  const dateKey = formatDateKey(d);
  const isToday = dateKey === todayKey;
  const mood = allMoods[dateKey] || undefined;
  const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const dayNames = WEEKDAY_NAMES_FULL;

  const scheduledTasks = allTasks
    .filter((t) => matchesScheduledDate(t.dueDate, dateKey, todayKey, tomorrowKey))
    .sort(
      (a, b) => Number(Boolean(getTaskClockTime(b.time))) - Number(Boolean(getTaskClockTime(a.time)))
    );
  const scheduledIds = new Set(scheduledTasks.map((t) => t.id));
  const extraCompletedTasks = allTasks.filter(
    (t) => !scheduledIds.has(t.id) && t.completedAt && formatDateKey(new Date(t.completedAt)) === dateKey
  );
  const completedHabitsOnDay = allHabits.filter((h) => h.completedDates?.includes(dateKey)).length;
  const scheduledDone = scheduledTasks.filter((t) => t.completed).length;

  return {
    dateKey,
    day: d.getDate(),
    monthIndex: d.getMonth(),
    weekday: weekdays[d.getDay()],
    dayName: dayNames[d.getDay()],
    isToday,
    isPast: dateKey < todayKey,
    mood,
    hasScheduled: scheduledTasks.length > 0,
    scheduleSummary: formatScheduledSummary(scheduledTasks),
    scheduledItems: scheduledTasks.map((t) => ({
      id: t.id,
      title: t.title,
      time: getTaskClockTime(t.time),
      completed: t.completed
    })),
    historyDone: scheduledDone + extraCompletedTasks.length + completedHabitsOnDay,
    historyTotal: scheduledTasks.length + extraCompletedTasks.length + completedHabitsOnDay
  };
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { sc, fs } = useScale();

  const { todayMood, setDailyMood, allMoods } = useMoodStore();
  const [selectedDayKey, setSelectedDayKey] = useState<string>(() => formatDateKey(new Date()));
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [calendarViewDate, setCalendarViewDate] = useState(() => new Date());
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [modalSelectedRecord, setModalSelectedRecord] = useState<DayBloom | null>(null);

  const {
    tasks: allTasks,
    habits: allHabits,
    reset,
    toggleTask,
    toggleHabit,
    recordUrgeResisted
  } = useTasksStore();
  const { journalEntries, dreamEntries } = useJournalStore();
  const { notes, dumpItems } = useFolders();
  const { reducedMotion, lastBackupAt, lastBackupPromptDismissedAt, update: updateAppSettings } = useSettings();
  const motionPolicy = reducedMotion ? ReduceMotion.Always : ReduceMotion.System;

  const enterProgress = useSharedValue(reducedMotion ? 1 : 0);
  useEffect(() => {
    enterProgress.value = withTiming(1, {
      duration: 240,
      easing: Easing.out(Easing.quad),
      reduceMotion: motionPolicy
    });
  }, [enterProgress, motionPolicy]);

  const enterStyle = useAnimatedStyle(() => ({
    opacity: enterProgress.value,
    transform: [{ translateY: (1 - enterProgress.value) * 10 }]
  }));

  const hasLocalData =
    allTasks.length > 0 ||
    allHabits.length > 0 ||
    journalEntries.length > 0 ||
    dreamEntries.length > 0 ||
    notes.length > 0 ||
    dumpItems.length > 0;
  const daysSinceBackup = getDaysSinceLastBackup(lastBackupAt);
  const daysSinceDismissed = getDaysSinceLastBackup(lastBackupPromptDismissedAt);
  const showBackupNudge =
    hasLocalData &&
    (daysSinceBackup === null || daysSinceBackup >= 14) &&
    (daysSinceDismissed === null || daysSinceDismissed >= 7);

  const { displayItems, totalFocusCount, completedFocusCount } = useMemo(() => {
    const todayStr = formatDateKey(new Date());

    const habitItems: FocusItem[] = allHabits
      .filter((h) => !h.paused)
      .map((h) => ({
        id: h.id,
        kind: 'habit',
        title: h.name,
        completed: h.completedToday,
        streak: h.streak,
        icon: h.icon
      }));

    const taskItems: FocusItem[] = allTasks
      .filter((t) => isTaskDueToday(t.dueDate, todayStr) || (t.completedAt && formatDateKey(new Date(t.completedAt)) === todayStr))
      .map((t) => ({
        id: t.id,
        kind: 'task',
        title: t.title,
        completed: t.completed
      }));

    const combined = [...habitItems, ...taskItems];
    combined.sort((a, b) => (a.completed === b.completed ? 0 : a.completed ? 1 : -1));

    const completedCount = combined.filter((item) => item.completed).length;

    return {
      displayItems: combined.slice(0, 4),
      totalFocusCount: combined.length,
      completedFocusCount: completedCount
    };
  }, [allHabits, allTasks]);

  const { weekBlooms, todayKey, tomorrowKey } = useMemo(() => {
    const now = new Date();
    const tKey = formatDateKey(now);
    const tm = new Date(now);
    tm.setDate(now.getDate() + 1);
    const tmKey = formatDateKey(tm);
    const list: DayBloom[] = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(now);
      d.setDate(now.getDate() - offset);
      list.push(buildDayBloom(d, allTasks, allHabits, allMoods, tKey, tmKey));
    }
    return { weekBlooms: list, todayKey: tKey, tomorrowKey: tmKey };
  }, [allTasks, allHabits, allMoods]);

  const currentSelectedRecord =
    weekBlooms.find((w) => w.dateKey === selectedDayKey) ?? weekBlooms[weekBlooms.length - 1];

  const monthCells = useMemo(() => {
    const year = calendarViewDate.getFullYear();
    const month = calendarViewDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startDayOfWeek = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (DayBloom | null)[] = [];
    for (let i = 0; i < startDayOfWeek; i++) {
      cells.push(null);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const cur = new Date(year, month, d);
      cells.push(buildDayBloom(cur, allTasks, allHabits, allMoods, todayKey, tomorrowKey));
    }

    while (cells.length < 42) {
      cells.push(null);
    }

    return cells;
  }, [calendarViewDate, allTasks, allHabits, allMoods, todayKey, tomorrowKey]);

  const { monthMoodCounts, monthBloomTotal } = useMemo(() => {
    const counts: Partial<Record<MoodType, number>> = {};
    let total = 0;
    for (const cell of monthCells) {
      if (cell?.mood) {
        counts[cell.mood] = (counts[cell.mood] ?? 0) + 1;
        total += 1;
      }
    }
    return { monthMoodCounts: counts, monthBloomTotal: total };
  }, [monthCells]);

  const calendarMonthTitle = `${MONTH_NAMES_FULL[calendarViewDate.getMonth()]} ${calendarViewDate.getFullYear()}`;
  const [todayYear, todayMonth] = todayKey.split('-').map(Number);
  const isViewingCurrentMonth =
    calendarViewDate.getFullYear() === todayYear && calendarViewDate.getMonth() === todayMonth - 1;
  const todayBloomRecord = weekBlooms.find((w) => w.isToday) ?? null;

  const handleOpenCalendar = () => {
    setCalendarViewDate(new Date(todayYear, todayMonth - 1, 1));
    setModalSelectedRecord(todayBloomRecord);
    setCalendarVisible(true);
  };

  const handleJumpToToday = () => {
    setCalendarViewDate(new Date(todayYear, todayMonth - 1, 1));
    setModalSelectedRecord(todayBloomRecord);
  };

  const handlePrevMonth = () => {
    setCalendarViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    setModalSelectedRecord(null);
  };

  const handleNextMonth = () => {
    setCalendarViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    setModalSelectedRecord(null);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: Palette.obsidianBg }]}
      contentContainerStyle={[styles.contentContainer, { paddingTop: insets.top + 16 }]}
      showsVerticalScrollIndicator={false}
    >
      <Animated.View style={enterStyle}>
        <View style={styles.headerRow}>
        <Text style={[styles.greetingLargeText, { fontSize: fs(24) }]}>
          {getGreetingHeader()}
        </Text>

        <Pressable
          style={[styles.avatarButton, { width: sc(40), height: sc(40), borderRadius: sc(20) }]}
          onPress={() => router.push('/settings')}
          accessibilityLabel="Open settings"
        >
          <Settings size={sc(18)} color="#FAF5EE" strokeWidth={1.8} />
        </Pressable>
      </View>

      <HeroCard />

      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { fontSize: fs(19) }]}>
          Daily Focus
        </Text>
        <Pressable
          onPress={() => router.push('/tasks')}
          style={styles.taskCounterPill}
          accessibilityLabel="View all daily items"
        >
          <Text style={styles.taskCounterPillText}>
            {completedFocusCount} / {totalFocusCount}
          </Text>
          <ChevronRight size={13} color={Palette.warmApricot} style={{ marginLeft: 3 }} />
        </Pressable>
      </View>

      <View style={[styles.cardSurface, { borderRadius: sc(20), paddingHorizontal: sc(16), paddingVertical: sc(12), marginBottom: sc(18) }]}>
        {displayItems.length === 0 ? (
          <Pressable
            style={{ alignItems: 'center', paddingVertical: sc(10) }}
            onPress={() => router.push('/tasks')}
          >
            <Text style={{ ...font('sans', '400'), color: Palette.obsidianTextMuted, fontSize: fs(13.5), textAlign: 'center' }}>
              No habits or tasks scheduled for today. Tap to set your intentions.
            </Text>
          </Pressable>
        ) : (
          <>
            {displayItems.map((item, index) => (
              <Fragment key={`${item.kind}_${item.id}`}>
                {index > 0 && <View style={styles.taskDivider} />}
                <Pressable
                  style={[styles.taskItemRow, { paddingVertical: sc(9) }]}
                  onPress={() => {
                    if (Platform.OS !== 'web') {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                    }
                    if (item.kind === 'habit') {
                      toggleHabit(item.id);
                    } else {
                      toggleTask(item.id);
                    }
                  }}
                >
                  <FocusCheckCircle
                    checked={item.completed}
                    size={sc(22)}
                    iconSize={sc(13)}
                    marginRight={sc(14)}
                    reduceMotion={motionPolicy}
                  />

                  <Text
                    style={[styles.taskLabelText, { fontSize: fs(14.5), flex: 1 }, item.completed && styles.taskLabelDone]}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {item.title}
                  </Text>

                  {item.kind === 'habit' ? (
                    item.streak && item.streak > 0 ? (
                      <View style={styles.focusStreakBadge}>
                        <Flame size={sc(11)} color={Palette.warmApricot} />
                        <Text style={[styles.focusStreakText, { fontSize: fs(10.5) }]}>
                          {item.streak}d
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.focusKindBadge}>
                        <Text style={[styles.focusKindText, { fontSize: fs(9.5) }]}>HABIT</Text>
                      </View>
                    )
                  ) : (
                    <View style={styles.focusKindBadgeTask}>
                      <Text style={[styles.focusKindTextTask, { fontSize: fs(9.5) }]}>TASK</Text>
                    </View>
                  )}
                </Pressable>
              </Fragment>
            ))}
            {totalFocusCount > 4 && (
              <Pressable
                style={styles.viewMoreTasksRow}
                onPress={() => router.push('/tasks')}
              >
                <Text style={styles.viewMoreTasksText}>
                  View all {totalFocusCount} items
                </Text>
                <ChevronRight size={14} color={Palette.warmApricot} />
              </Pressable>
            )}
          </>
        )}
      </View>

      <View style={styles.sectionHeaderRowStacked}>
        <Text style={[styles.sectionTitle, { fontSize: fs(19) }]}>Mood Check-in</Text>
        <Text style={[styles.sectionSubtitle, { fontSize: fs(13) }]}>How are you feeling today?</Text>
      </View>

      <View style={[styles.cardSurfaceMood, { borderRadius: sc(20), paddingVertical: sc(10), paddingHorizontal: sc(8), marginBottom: sc(16) }]}>
        {moodRows.map((row, rowIdx) => (
          <View key={rowIdx} style={[styles.moodRow, rowIdx > 0 && { marginTop: sc(4) }]}>
            {row.map((mood) => {
              const cfg = moodConfig[mood];
              const isSelected = todayMood === mood;
              return (
                <Pressable
                  key={mood}
                  style={styles.moodItemContainer}
                  hitSlop={4}
                  onPress={() => {
                    if (Platform.OS !== 'web') {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                    }
                    setDailyMood(mood);
                  }}
                  accessibilityLabel={cfg.name}
                >
                  <View style={[styles.moodSvgWrapper, { width: sc(34), height: sc(34) }]}>
                    <MoodCircleSvg
                      color={cfg.color}
                      isSelected={isSelected}
                      size={sc(34)}
                    />
                  </View>

                  <Text
                    style={[
                      styles.moodItemLabel,
                      { fontSize: fs(11), color: isSelected ? '#FAF5EE' : Palette.obsidianTextMuted }
                    ]}
                  >
                    {cfg.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}

        {todayMood && moodGuidance[todayMood] ? (
          <View style={styles.moodGuidanceBox}>
            <Text style={styles.moodGuidanceLine} numberOfLines={1} ellipsizeMode="tail">
              {moodGuidance[todayMood].line}
            </Text>
            <Pressable
              style={styles.moodGuidanceButton}
              onPress={() => {
                const item = moodGuidance[todayMood];
                if (item.actionType === 'pause') {
                  setShowPauseModal(true);
                } else if (item.route) {
                  router.push(item.route as any);
                }
              }}
            >
              <Text style={styles.moodGuidanceButtonText} numberOfLines={1}>
                {moodGuidance[todayMood].actionText}
              </Text>
              <ChevronRight size={12} color="#0C0A09" />
            </Pressable>
          </View>
        ) : (
          <View style={styles.quickReadLinkRow}>
            <Pressable
              style={styles.quickNavPill}
              onPress={() => router.navigate('/journal')}
            >
              <Feather size={12} color="#C8B89E" />
              <Text style={styles.quickNavPillText}>Continue writing</Text>
            </Pressable>
            <Pressable
              style={styles.quickNavPill}
              onPress={() => router.navigate('/discover')}
            >
              <BookOpen size={12} color="#C8B89E" />
              <Text style={styles.quickNavPillText}>Today's gentle read</Text>
            </Pressable>
          </View>
        )}
      </View>

      <View style={styles.sectionHeaderRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.sectionTitle, { fontSize: fs(19) }]}>Weekly Bloom</Text>
          <Text style={[styles.sectionSubtitle, { fontSize: fs(13) }]}>Every feeling has room to grow.</Text>
        </View>
        <Pressable
          style={styles.viewMonthTabletButton}
          onPress={handleOpenCalendar}
          accessibilityLabel="View month"
        >
          <CalendarIcon size={13} color="#C8B89E" />
          <Text style={styles.viewMonthTabletText}>View month</Text>
          <ChevronRight size={13} color="#C8B89E" />
        </Pressable>
      </View>

      <View style={[styles.weeklyBloomCard, { borderRadius: sc(20), paddingHorizontal: sc(10), paddingTop: sc(14), paddingBottom: sc(16), marginBottom: sc(18) }]}>
        <View style={styles.weeklyColumnsRow}>
          {weekBlooms.map((wb) => {
            const isSelected = currentSelectedRecord.dateKey === wb.dateKey;
            const flowerColor = wb.mood ? moodConfig[wb.mood].color : Palette.flowerNeutral;

            return (
              <Pressable
                key={wb.dateKey}
                style={[
                  styles.weekdayColumn,
                  isSelected && styles.weekdayColumnSelected,
                  wb.isToday && !isSelected && styles.weekdayColumnToday
                ]}
                onPress={() => setSelectedDayKey(wb.dateKey)}
              >
                <Text
                  style={[
                    styles.weekdayHeaderLabel,
                    isSelected && styles.weekdayHeaderLabelSelected,
                    { fontSize: fs(11) }
                  ]}
                >
                  {wb.weekday}
                </Text>

                <View
                  style={[
                    styles.dateNumberCircle,
                    isSelected && styles.dateNumberCircleSelected,
                    wb.isToday && !isSelected && styles.dateNumberCircleToday
                  ]}
                >
                  <Text
                    style={[
                      styles.dateNumberText,
                      isSelected && styles.dateNumberTextSelected,
                      wb.isToday && !isSelected && styles.dateNumberTextToday,
                      { fontSize: fs(12.5) }
                    ]}
                  >
                    {wb.day}
                  </Text>
                </View>

                <View style={[styles.flowerBloomSlot, { height: sc(26) }]}>
                  <BloomingFlower
                    color={flowerColor}
                    size={sc(22)}
                    moodKey={wb.mood}
                    reduceMotion={motionPolicy}
                  />
                </View>

                <View style={styles.dotSlot}>
                  {wb.hasScheduled ? <View style={styles.taskDotIndicator} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.bloomCardDivider} />

        <View style={styles.selectedDayDetailRow}>
          <Text style={[styles.selectedDayDateTitle, { fontSize: fs(14) }]}>
            {currentSelectedRecord.dayName}, {MONTH_NAMES_FULL[currentSelectedRecord.monthIndex]} {currentSelectedRecord.day}
          </Text>
          <View style={styles.selectedDayMetaBadges}>
            {currentSelectedRecord.mood && (
              <View style={[styles.moodTagBadge, { backgroundColor: `${moodConfig[currentSelectedRecord.mood].color}22` }]}>
                <Text style={[styles.moodTagBadgeText, { color: moodConfig[currentSelectedRecord.mood].color }]}>
                  {moodConfig[currentSelectedRecord.mood].name}
                </Text>
              </View>
            )}
            <Text style={[styles.selectedDayMetaLabel, { fontSize: fs(11.5) }]}>
              {currentSelectedRecord.isToday ? 'Today' : 'Selected day'}
            </Text>
          </View>
        </View>

        <Pressable
          style={styles.selectedDayTaskRow}
          onPress={() => router.push('/tasks')}
          disabled={!currentSelectedRecord.hasScheduled}
        >
          <View
            style={[
              styles.scheduleDot,
              !currentSelectedRecord.hasScheduled && styles.scheduleDotEmpty
            ]}
          />
          <Text
            style={[
              styles.selectedDayTaskText,
              { fontSize: fs(13.5), flex: 1 },
              !currentSelectedRecord.hasScheduled && styles.selectedDayTaskMuted
            ]}
            numberOfLines={1}
          >
            {currentSelectedRecord.scheduleSummary}
          </Text>
          {currentSelectedRecord.isPast && currentSelectedRecord.historyTotal > 0 && (
            <Text style={[styles.selectedDayHistoryText, { fontSize: fs(11.5) }]}>
              {currentSelectedRecord.historyDone} of {currentSelectedRecord.historyTotal} done
            </Text>
          )}
        </Pressable>
      </View>

      <View style={{ marginBottom: sc(10) }}>
        <Text style={[styles.takeMomentLabel, { fontSize: fs(11.5) }]}>TAKE A MOMENT</Text>
      </View>

      <View style={[styles.momentPillsRow, { gap: sc(8) }]}>
        <Pressable
          style={({ pressed }) => [
            styles.momentPill,
            { minHeight: sc(44), paddingVertical: sc(7), borderRadius: sc(14), paddingHorizontal: sc(10) },
            pressed && styles.momentPillPressed,
          ]}
          onPress={() => setShowPauseModal(true)}
          accessibilityLabel="The Pause"
        >
          <View style={[styles.momentIconWrap, { width: sc(28), height: sc(28) }]}>
            <PauseCircle size={sc(16)} color={Palette.warmApricot} strokeWidth={1.8} />
          </View>
          <Text style={[styles.momentTitle, { fontSize: fs(13), flex: 1 }]} numberOfLines={1}>
            The Pause
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.momentPill,
            { minHeight: sc(44), paddingVertical: sc(7), borderRadius: sc(14), paddingHorizontal: sc(10) },
            pressed && styles.momentPillPressed,
          ]}
          onPress={() => router.push('/notes/thought-dump' as any)}
          accessibilityLabel="Thought Dump"
        >
          <View style={[styles.momentIconWrap, { width: sc(28), height: sc(28) }]}>
            <Feather size={sc(15)} color={Palette.flowerSage} strokeWidth={1.8} />
          </View>
          <Text style={[styles.momentTitle, { fontSize: fs(13), flex: 1 }]} numberOfLines={1}>
            Thought Dump
          </Text>
        </Pressable>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.discoverStripCard,
          {
            minHeight: sc(64),
            paddingVertical: sc(10),
            borderRadius: sc(16),
            paddingHorizontal: sc(12),
            marginTop: sc(16),
            marginBottom: sc(24),
          },
          pressed && { opacity: 0.88, transform: [{ scale: 0.99 }] },
        ]}
        onPress={() => router.navigate('/discover')}
        accessibilityLabel="Explore quiet perspectives on being human"
      >
        <Image
          source={SPRITES.aster}
          style={{ width: sc(44), height: sc(44) }}
          contentFit="contain"
        />
        <View style={styles.discoverStripTextCol}>
          <Text style={[styles.discoverStripTitle, { fontSize: fs(13), lineHeight: fs(17) }]}>
            {'Explore quiet perspectives\non being human'}
          </Text>
        </View>
        <View style={[styles.discoverOutlinePill, { paddingHorizontal: sc(12), paddingVertical: sc(6) }]}>
          <Text style={[styles.discoverOutlineText, { fontSize: fs(12) }]}>Explore</Text>
        </View>
      </Pressable>

      {showBackupNudge && (
        <View style={[styles.backupNudgeCard, { borderRadius: sc(14), paddingHorizontal: sc(14), paddingVertical: sc(11), marginBottom: sc(20) }]}>
          <Pressable
            style={{ flex: 1 }}
            onPress={() => router.push('/settings')}
            accessibilityLabel="Back up your VOID data"
          >
            <Text style={[styles.backupNudgeTitle, { fontSize: fs(12.5) }]}>
              {daysSinceBackup === null ? 'Keep an encrypted backup' : `Last backup ${daysSinceBackup} days ago`}
            </Text>
            <Text style={[styles.backupNudgeSub, { fontSize: fs(11) }]}>
              Save your entries and photos locally in Settings
            </Text>
          </Pressable>
          <Pressable
            hitSlop={10}
            onPress={() => updateAppSettings({ lastBackupPromptDismissedAt: new Date().toISOString() })}
            accessibilityLabel="Dismiss backup reminder"
          >
            <X size={16} color={Palette.obsidianTextMuted} />
          </Pressable>
        </View>
      )}
      </Animated.View>

      <ThePauseModal
        visible={showPauseModal}
        onClose={() => setShowPauseModal(false)}
        onUrgeResisted={
          reset.active
            ? () => {
                recordUrgeResisted();
                setShowPauseModal(false);
              }
            : undefined
        }
      />

      <Modal
        visible={calendarVisible}
        animationType="fade"
        transparent={true}
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => {
          setCalendarVisible(false);
          setModalSelectedRecord(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => {
              setCalendarVisible(false);
              setModalSelectedRecord(null);
            }}
          />
          <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, 18) + 12 }]}>
            <View style={styles.modalHandleBar} />
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleCol}>
                <Text style={styles.modalMonthTitle} numberOfLines={1} adjustsFontSizeToFit>
                  {calendarMonthTitle}
                </Text>
                <Text style={styles.modalMonthDesc} numberOfLines={1}>
                  Your mood blooms and daily rhythm
                </Text>
              </View>
              <View style={styles.monthNavButtons}>
                {!isViewingCurrentMonth && (
                  <Pressable
                    onPress={handleJumpToToday}
                    style={styles.todayJumpPill}
                    accessibilityLabel="Jump to today"
                  >
                    <Text style={styles.todayJumpPillText}>Today</Text>
                  </Pressable>
                )}
                <Pressable
                  onPress={handlePrevMonth}
                  style={styles.monthNavButton}
                  accessibilityLabel="Previous month"
                >
                  <ChevronLeft size={16} color="#E6DDD3" />
                </Pressable>
                <Pressable
                  onPress={handleNextMonth}
                  style={styles.monthNavButton}
                  accessibilityLabel="Next month"
                >
                  <ChevronRight size={16} color="#E6DDD3" />
                </Pressable>
                <Pressable
                  onPress={() => {
                    setCalendarVisible(false);
                    setModalSelectedRecord(null);
                  }}
                  style={[styles.closeCircle, { marginLeft: 4 }]}
                  accessibilityLabel="Close"
                >
                  <X size={16} color="#A89E96" />
                </Pressable>
              </View>
            </View>

            <View style={styles.monthHeaderRow}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                <Text key={i} style={styles.monthHeaderDay}>
                  {day}
                </Text>
              ))}
            </View>

            <View style={styles.monthGrid}>
              {monthCells.map((md, idx) => {
                if (!md) {
                  return <View key={`blank_${idx}`} style={styles.calendarCell} />;
                }
                const isSelected = modalSelectedRecord?.dateKey === md.dateKey;
                const isFuture = !md.isPast && !md.isToday;
                const flowerColor = md.mood
                  ? moodConfig[md.mood].color
                  : isSelected || md.isToday
                    ? '#4D423A'
                    : Palette.flowerNeutral;

                return (
                  <Pressable
                    key={md.dateKey}
                    style={[
                      styles.calendarCell,
                      md.isToday && !isSelected && styles.calendarCellToday,
                      isSelected && styles.calendarCellSelected
                    ]}
                    onPress={() => setModalSelectedRecord(md)}
                  >
                    <View style={styles.cellBloom}>
                      {isFuture && !md.mood ? (
                        <View style={styles.futureDayDot} />
                      ) : (
                        <FigmaFlower
                          color={flowerColor}
                          size={md.mood ? 24 : 20}
                        />
                      )}
                    </View>
                    <View style={styles.cellFooter}>
                      <Text
                        style={[
                          styles.cellDateText,
                          !md.mood && !md.isToday && !isSelected && styles.cellDateTextMuted,
                          isFuture && !md.mood && !isSelected && styles.cellDateTextFuture,
                          md.isToday && styles.cellDateTextToday
                        ]}
                      >
                        {md.day}
                      </Text>
                      {md.hasScheduled ? (
                        <View style={styles.cellTaskDot} />
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.moodLegendSection}>
              <Text style={styles.moodLegendTotal}>
                {monthBloomTotal === 0
                  ? 'No blooms yet'
                  : `${monthBloomTotal} ${monthBloomTotal === 1 ? 'bloom' : 'blooms'}`}
              </Text>
              <View style={styles.moodLegendGrid}>
                {(Object.keys(moodConfig) as MoodType[]).map((mood) => {
                  const count = monthMoodCounts[mood] ?? 0;
                  return (
                    <View
                      key={mood}
                      style={[styles.moodLegendItem, count === 0 && styles.moodLegendItemEmpty]}
                    >
                      <View
                        style={[
                          styles.moodLegendDot,
                          { backgroundColor: moodConfig[mood].color }
                        ]}
                      />
                      <Text
                        style={[
                          styles.moodLegendLabel,
                          count > 0 && styles.moodLegendLabelActive
                        ]}
                        numberOfLines={1}
                      >
                        {moodConfig[mood].name}
                        {count > 0 && (
                          <Text style={styles.moodLegendCount}> ({count})</Text>
                        )}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>

            <View style={styles.daySummaryBox}>
              {modalSelectedRecord ? (
                <>
                  <View style={styles.summaryTop}>
                    <View style={styles.summaryTitleRow}>
                      <FigmaFlower
                        color={modalSelectedRecord.mood ? moodConfig[modalSelectedRecord.mood].color : '#4D423A'}
                        size={28}
                      />
                      <View style={{ marginLeft: 10 }}>
                        <Text style={styles.summaryDateHeading}>
                          {calendarMonthTitle.split(' ')[0]} {modalSelectedRecord.day}, {calendarMonthTitle.split(' ')[1]}
                        </Text>
                        <Text style={styles.summaryEmotionName}>
                          {modalSelectedRecord.mood
                            ? `${moodConfig[modalSelectedRecord.mood].name} Bloom`
                            : !modalSelectedRecord.isPast && !modalSelectedRecord.isToday
                              ? 'Ahead of you'
                              : 'A quiet, unrecorded day'}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.summaryTopRight}>
                      {modalSelectedRecord.isPast && modalSelectedRecord.historyTotal > 0 && (
                        <Text style={styles.selectedDayHistoryText}>
                          {modalSelectedRecord.historyDone} of {modalSelectedRecord.historyTotal} done
                        </Text>
                      )}
                      <Pressable onPress={() => setModalSelectedRecord(null)} hitSlop={8}>
                        <X size={16} color="#A89E96" />
                      </Pressable>
                    </View>
                  </View>

                  {modalSelectedRecord.scheduledItems.length === 0 ? (
                    <View style={styles.summaryMetaRow}>
                      <View style={styles.metaPill}>
                        <View style={[styles.scheduleDot, styles.scheduleDotEmpty]} />
                        <Text style={[styles.metaPillText, styles.selectedDayTaskMuted]}>
                          Nothing scheduled
                        </Text>
                      </View>
                    </View>
                  ) : (
                    <ScrollView
                      style={styles.summaryEventsList}
                      nestedScrollEnabled
                      showsVerticalScrollIndicator={false}
                    >
                      {modalSelectedRecord.scheduledItems.map((ev) => (
                        <Pressable
                          key={ev.id}
                          style={styles.summaryEventRow}
                          onPress={() => {
                            setCalendarVisible(false);
                            setModalSelectedRecord(null);
                            router.push('/tasks');
                          }}
                        >
                          <View
                            style={[
                              styles.scheduleDot,
                              ev.completed && styles.scheduleDotEmpty
                            ]}
                          />
                          <Text
                            style={[
                              styles.metaPillText,
                              { flex: 1 },
                              ev.completed && styles.taskLabelDone
                            ]}
                            numberOfLines={1}
                          >
                            {ev.title}
                          </Text>
                          {ev.time ? (
                            <Text style={styles.summaryEventTime}>{ev.time}</Text>
                          ) : null}
                        </Pressable>
                      ))}
                    </ScrollView>
                  )}
                </>
              ) : (
                <View style={styles.summaryEmptyState}>
                  <Text style={styles.summaryEmptyText}>
                    Select a day to view mood and plans
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: Spacing.base,
    paddingTop: Platform.OS === 'ios' ? 16 : 24,
    paddingBottom: Spacing.huge,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
    marginTop: Platform.OS === 'web' ? 8 : 4,
  },
  greetingLargeText: {
    ...font('serif', '600'),
    color: Palette.obsidianText,
    letterSpacing: -0.3,
  },
  avatarButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.obsidianSurfaceElevated,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    marginRight: 0,
  },
  heroCard: {
    backgroundColor: Palette.heroBase,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    overflow: 'hidden',
    flexDirection: 'row',
    position: 'relative',
  },
  heroDateTag: {
    ...font('mono', '400'),
    color: '#A89E96',
  },
  heroQuoteSerif: {
    ...font('serif', '400'),
    color: '#FAF5EE',
    includeFontPadding: false,
  },
  heroClockText: {
    ...font('mono', '400'),
    color: '#E6D5BC',
    includeFontPadding: false,
  },
  heroGrowingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroGrowingText: {
    ...font('mono', '400'),
    color: '#A89E96',
    includeFontPadding: false,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionHeaderRowStacked: {
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    ...font('serif', '600'),
    color: Palette.obsidianText,
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    marginTop: 4,
  },
  taskCounterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  taskCounterPillText: {
    ...font('sans', '600'),
    fontSize: 13,
    color: Palette.warmApricot,
  },
  cardSurface: {
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
  },
  taskDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginLeft: 40,
  },
  taskItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskCircleButton: {
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskLabelText: {
    ...font('sans', '400'),
    color: '#FAF5EE',
  },
  taskLabelDone: {
    textDecorationLine: 'line-through',
    color: Palette.obsidianTextMuted,
  },
  cardSurfaceMood: {
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  moodItemContainer: {
    width: '25%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  moodSvgWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodItemLabel: {
    ...font('sans', '400'),
    marginTop: 2,
    textAlign: 'center',
    includeFontPadding: false,
  },
  viewMonthTabletButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  viewMonthTabletText: {
    ...font('sans', '500'),
    fontSize: 12,
    color: '#C8B89E',
  },
  weeklyBloomCard: {
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
  },
  weeklyColumnsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 3,
  },
  weekdayColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 12,
  },
  weekdayColumnSelected: {
    borderWidth: 1,
    borderColor: '#D4A373',
    backgroundColor: 'rgba(212, 163, 115, 0.08)',
  },
  weekdayColumnToday: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  weekdayHeaderLabel: {
    ...font('sans', '500'),
    color: Palette.obsidianTextMuted,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  weekdayHeaderLabelSelected: {
    color: '#D4A373',
    ...font('sans', '600'),
  },
  dateNumberCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'transparent',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  dateNumberCircleSelected: {
    backgroundColor: '#D4A373',
    borderColor: '#D4A373',
  },
  dateNumberCircleToday: {
    borderColor: 'rgba(212, 163, 115, 0.6)',
  },
  dateNumberText: {
    ...font('sans', '600'),
    color: '#FAF5EE',
  },
  dateNumberTextSelected: {
    color: '#0C0A09',
  },
  dateNumberTextToday: {
    color: '#D4A373',
  },
  flowerBloomSlot: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  dotSlot: {
    height: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskDotIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D4A373',
  },
  bloomCardDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    marginTop: 14,
    marginBottom: 14,
  },
  selectedDayDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    marginBottom: 10,
  },
  selectedDayDateTitle: {
    ...font('sans', '600'),
    color: '#FAF5EE',
  },
  selectedDayMetaLabel: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
  },
  selectedDayMetaBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  moodTagBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  moodTagBadgeText: {
    ...font('sans', '500'),
    fontSize: 11,
  },
  selectedDayTaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
  },
  scheduleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Palette.warmApricot,
  },
  scheduleDotEmpty: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  selectedDayTaskText: {
    ...font('sans', '400'),
    color: '#FAF5EE',
  },
  selectedDayTaskMuted: {
    color: Palette.obsidianTextMuted,
  },
  selectedDayHistoryText: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    marginLeft: 8,
  },
  takeMomentLabel: {
    ...font('sans', '600'),
    letterSpacing: 1.4,
    color: Palette.obsidianTextMuted,
  },
  momentPillsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  momentPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
  },
  momentPillPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.985 }],
  },
  momentIconWrap: {
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.035)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  momentTitle: {
    ...font('serif', '500'),
    color: Palette.obsidianText,
  },
  discoverStripCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    overflow: 'hidden',
  },
  discoverStripTextCol: {
    flex: 1,
    justifyContent: 'center',
  },
  discoverStripTitle: {
    ...font('serif', '400'),
    color: '#FAF5EE',
  },
  discoverOutlinePill: {
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Palette.warmApricot,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  discoverOutlineText: {
    ...font('sans', '500'),
    color: Palette.warmApricot,
  },
  backupNudgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(212, 163, 115, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.22)',
  },
  backupNudgeTitle: {
    ...font('sans', '600'),
    color: Palette.obsidianText,
  },
  backupNudgeSub: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    marginTop: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(8, 6, 5, 0.78)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalSheet: {
    width: '100%',
    maxWidth: MAX_APP_WIDTH,
    maxHeight: '88%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: 'rgba(212, 163, 115, 0.24)',
    backgroundColor: '#16110E',
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  modalHandleBar: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignSelf: 'center',
    marginBottom: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Palette.obsidianBorderSubtle,
  },
  modalTitleCol: {
    flex: 1,
  },
  modalMonthTitle: {
    ...font('serif', '600'),
    fontSize: 21,
    color: Palette.obsidianText,
    letterSpacing: -0.2,
  },
  modalMonthDesc: {
    ...font('sans', '400'),
    fontSize: 12,
    marginTop: 2,
    color: Palette.obsidianTextMuted,
  },
  closeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
  },
  monthHeaderRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  monthHeaderDay: {
    width: '14.2857%',
    textAlign: 'center',
    ...font('sans', '600'),
    fontSize: 11,
    letterSpacing: 0.5,
    color: Palette.obsidianTextSubtle,
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 4,
  },
  calendarCell: {
    width: '14.2857%',
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  calendarCellToday: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  calendarCellSelected: {
    borderColor: 'rgba(212, 163, 115, 0.55)',
    backgroundColor: 'rgba(212, 163, 115, 0.06)',
  },
  cellBloom: {
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  futureDayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  cellFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  cellDateText: {
    ...font('sans', '600'),
    fontSize: 11,
    color: Palette.obsidianText,
  },
  cellDateTextMuted: {
    ...font('sans', '400'),
    color: Palette.obsidianTextSubtle,
  },
  cellDateTextFuture: {
    opacity: 0.55,
  },
  cellDateTextToday: {
    color: Palette.warmApricot,
  },
  cellTaskDot: {
    width: 3.5,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: Palette.leafGreen,
  },
  moodLegendSection: {
    marginTop: 10,
    paddingTop: 10,
    paddingBottom: 2,
    borderTopWidth: 1,
    borderTopColor: Palette.obsidianBorderSubtle,
  },
  moodLegendTotal: {
    ...font('sans', '500'),
    fontSize: 11.5,
    color: Palette.obsidianTextMuted,
    marginBottom: 8,
  },
  moodLegendGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 6,
  },
  moodLegendItem: {
    width: '25%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingRight: 2,
  },
  moodLegendItemEmpty: {
    opacity: 0.52,
  },
  moodLegendDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    flexShrink: 0,
  },
  moodLegendLabel: {
    ...font('sans', '400'),
    fontSize: 10.5,
    color: Palette.obsidianTextMuted,
    flexShrink: 1,
  },
  moodLegendLabelActive: {
    ...font('sans', '500'),
    color: Palette.obsidianText,
  },
  moodLegendCount: {
    ...font('mono', '400'),
    fontSize: 10,
    color: Palette.obsidianTextMuted,
  },
  daySummaryBox: {
    height: 118,
    marginTop: 12,
    paddingHorizontal: Spacing.base,
    paddingVertical: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    backgroundColor: Palette.obsidianSurface,
  },
  summaryEmptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryEmptyText: {
    ...font('sans', '400'),
    fontSize: 12.5,
    color: Palette.obsidianTextSubtle,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  summaryTopRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  summaryEventsList: {
    flex: 1,
    marginTop: 2,
  },
  summaryEventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  summaryEventTime: {
    ...font('mono', '400'),
    fontSize: 11,
    color: Palette.obsidianTextMuted,
  },
  summaryTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryDateHeading: {
    ...font('serif', '600'),
    fontSize: 15,
    color: Palette.obsidianText,
  },
  summaryEmotionName: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianTextMuted,
    marginTop: 2,
  },
  summaryMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  metaPillText: {
    ...font('sans', '400'),
    fontSize: 11.5,
    color: Palette.obsidianText,
  },
  viewMoreTasksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingTop: 10,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  viewMoreTasksText: {
    ...font('sans', '500'),
    fontSize: 12.5,
    color: Palette.warmApricot,
  },
  moodGuidanceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 8,
    marginHorizontal: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(212, 163, 115, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.18)',
  },
  moodGuidanceLine: {
    ...font('sans', '400'),
    fontSize: 12,
    color: '#FAF5EE',
    flex: 1,
    includeFontPadding: false,
  },
  moodGuidanceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: Palette.warmApricot,
  },
  moodGuidanceButtonText: {
    ...font('sans', '600'),
    fontSize: 11,
    color: '#0C0A09',
    includeFontPadding: false,
  },
  quickReadLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
    paddingTop: 7,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  quickNavPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  quickNavPillText: {
    ...font('sans', '500'),
    fontSize: 11.5,
    color: '#C8B89E',
  },
  monthNavButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  todayJumpPill: {
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(212, 163, 115, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.28)',
    marginRight: 2,
  },
  todayJumpPillText: {
    ...font('sans', '500'),
    fontSize: 11.5,
    color: Palette.warmApricot,
  },
  monthNavButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
  },
  focusStreakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    backgroundColor: 'rgba(212, 163, 115, 0.12)',
    marginLeft: 'auto',
  },
  focusStreakText: {
    ...font('mono', '600'),
    color: Palette.warmApricot,
  },
  focusKindBadge: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    backgroundColor: 'rgba(143, 162, 135, 0.12)',
    marginLeft: 'auto',
  },
  focusKindText: {
    ...font('sans', '600'),
    color: Palette.flowerSage,
    letterSpacing: 0.4,
  },
  focusKindBadgeTask: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginLeft: 'auto',
  },
  focusKindTextTask: {
    ...font('sans', '600'),
    color: Palette.obsidianTextMuted,
    letterSpacing: 0.4,
  },
});
