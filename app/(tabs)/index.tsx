import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  Pressable,
  Modal,
  Image,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { G, Ellipse, Circle, Defs, RadialGradient, Stop, Path } from 'react-native-svg';
import {
  Check,
  Calendar as CalendarIcon,
  ChevronRight,
  X,
  CheckCircle2,
  Wind,
  Feather,
  User
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius, font } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { useScale } from '@/constants/Responsive';
import { useTasksStore } from '@/constants/TasksStore';
import { useMoodStore, formatDateKey, MoodType } from '@/constants/MoodStore';
import { ThePauseModal } from '@/components/tasks/letgo/ThePauseModal';

interface MoodConfigItem {
  name: MoodType;
  color: string;
}

const moodConfig: Record<MoodType, MoodConfigItem> = {
  Joyful: { name: 'Joyful', color: Palette.moodJoyful },
  Calm: { name: 'Calm', color: Palette.moodCalm },
  Loved: { name: 'Loved', color: Palette.moodLoved },
  Grateful: { name: 'Grateful', color: Palette.moodGrateful },
  Tired: { name: 'Tired', color: Palette.moodTired },
  Anxious: { name: 'Anxious', color: Palette.moodAnxious },
  Heavy: { name: 'Heavy', color: Palette.moodHeavy },
  Angry: { name: 'Angry', color: Palette.moodAngry },
};

const moodRows: [MoodType[], MoodType[]] = [
  ['Joyful', 'Calm', 'Loved', 'Grateful'],
  ['Tired', 'Anxious', 'Heavy', 'Angry']
];

interface DayBloom {
  day: number;
  weekday: string;
  dayName: string;
  mood?: MoodType;
  taskText?: string;
  tasksCompleted?: number;
  tasksTotal?: number;
  hasTasks?: boolean;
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

function getGreetingText(): string {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'GOOD MORNING';
  if (h >= 12 && h < 17) return 'GOOD AFTERNOON';
  if (h >= 17 && h < 22) return 'GOOD EVENING';
  return 'GOOD NIGHT';
}

function formatHeroDateTag(d: Date = new Date()): string {
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return `${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}`;
}

function HeroCard() {
  const { sc, fs } = useScale();
  const plantWidth = sc(256);
  const plantHeight = plantWidth * (1024 / 1536);
  const [liveTime, setLiveTime] = useState<string>('');
  const todayDateTag = useMemo(() => formatHeroDateTag(new Date()), []);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      const hourStr = String(hours ? hours : 12).padStart(2, '0');
      setLiveTime(`${hourStr}:${minutes}:${seconds} ${ampm}`);
    };
    updateTime();
    const timer: ReturnType<typeof setInterval> = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <View style={[styles.heroCard, { height: sc(156), borderRadius: sc(20), marginBottom: sc(18) }]}>
      <View
        style={{
          flex: 1,
          paddingLeft: sc(18),
          paddingTop: sc(15),
          zIndex: 2,
          maxWidth: '56%',
        }}
      >
        <View>
          <Text
            style={[
              styles.heroDateTag,
              { fontSize: fs(11), letterSpacing: sc(1.0), marginBottom: sc(6) },
            ]}
            allowFontScaling={false}
          >
            {todayDateTag}
          </Text>
          <Text
            style={[
              styles.heroQuoteSerif,
              { fontSize: fs(21), lineHeight: fs(26), letterSpacing: -0.2 },
            ]}
            allowFontScaling={false}
          >
            Small steps{'\n'}create big changes.
          </Text>
        </View>

        {liveTime ? (
          <View style={[styles.heroClockWrapper, { marginTop: sc(20) }]}>
            <Text
              style={[
                styles.heroClockText,
                { fontSize: fs(18), letterSpacing: sc(0.5) },
              ]}
              allowFontScaling={false}
            >
              {liveTime}
            </Text>
          </View>
        ) : null}
      </View>

      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          right: sc(2),
          top: 0,
          bottom: 0,
          width: sc(195),
          alignItems: 'center',
          justifyContent: 'flex-end',
          overflow: 'hidden',
          zIndex: 1,
        }}
      >
        <View style={{ position: 'absolute', top: sc(-18), transform: [{ translateX: sc(22) }] }}>
          <HeroMoonSvg size={sc(205)} />
        </View>
        <Image
          source={require('@/assets/illustration/flower.webp')}
          resizeMode="cover"
          style={{
            width: plantWidth,
            height: plantHeight,
            marginBottom: sc(-11),
          }}
        />
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { sc, fs } = useScale();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const { todayMood, setDailyMood, getMoodForDate, allMoods } = useMoodStore();
  const [selectedMood, setSelectedMood] = useState<MoodType | null>(() => todayMood);
  const [selectedDay, setSelectedDay] = useState<number>(() => new Date().getDate());
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [modalSelectedRecord, setModalSelectedRecord] = useState<DayBloom | null>(null);

  useEffect(() => {
    setSelectedMood(todayMood);
  }, [todayMood]);

  const { tasks: allTasks, toggleTask, recordUrgeResisted } = useTasksStore();
  const tasks = useMemo(() => {
    const todayStr = formatDateKey(new Date());
    const todayList = allTasks.filter(
      (t) => t.dueDate === 'Today' || t.dueDate <= todayStr
    );
    return (todayList.length > 0 ? todayList : allTasks.filter((t) => !t.completed)).slice(0, 4);
  }, [allTasks]);

  const completedCount = tasks.filter((t) => t.completed).length;

  const weekBlooms = useMemo(() => {
    const now = new Date();
    const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    const list: DayBloom[] = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(now);
      d.setDate(now.getDate() - offset);
      const dateKey = formatDateKey(d);
      const dayNum = d.getDate();
      const mood = allMoods[dateKey] || undefined;
      const isToday = offset === 0;

      const tasksOnDay = allTasks.filter((t) => {
        if (t.completedAt && formatDateKey(new Date(t.completedAt)) === dateKey) {
          return true;
        }
        if (t.dueDate === dateKey || (isToday && t.dueDate === 'Today')) {
          return true;
        }
        return false;
      });

      const completedOnDay = tasksOnDay.filter((t) => t.completed);

      list.push({
        day: dayNum,
        weekday: weekdays[d.getDay()],
        dayName: dayNames[d.getDay()],
        mood,
        tasksCompleted: completedOnDay.length,
        tasksTotal: tasksOnDay.length,
        hasTasks: tasksOnDay.length > 0,
        taskText: completedOnDay.length > 0 ? completedOnDay[0].title : (tasksOnDay.length > 0 ? tasksOnDay[0].title : undefined)
      });
    }
    return list;
  }, [allTasks, allMoods]);

  const currentSelectedRecord = weekBlooms.find((w) => w.day === selectedDay) ?? weekBlooms[weekBlooms.length - 1];

  const monthCells = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1);
    const startDayOfWeek = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (DayBloom | null)[] = [];
    for (let i = 0; i < startDayOfWeek; i++) {
      cells.push(null);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const cur = new Date(year, month, d);
      const dateKey = formatDateKey(cur);
      const mood = allMoods[dateKey] || undefined;
      const isToday = cur.toDateString() === now.toDateString();

      const tasksOnDay = allTasks.filter((t) => {
        if (t.completedAt && formatDateKey(new Date(t.completedAt)) === dateKey) {
          return true;
        }
        if (t.dueDate === dateKey || (isToday && t.dueDate === 'Today')) {
          return true;
        }
        return false;
      });

      const completedOnDay = tasksOnDay.filter((t) => t.completed);

      cells.push({
        day: d,
        weekday: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][cur.getDay()],
        dayName: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][cur.getDay()],
        mood,
        tasksCompleted: completedOnDay.length,
        tasksTotal: tasksOnDay.length,
        hasTasks: tasksOnDay.length > 0,
        taskText: completedOnDay.length > 0 ? completedOnDay[0].title : (tasksOnDay.length > 0 ? tasksOnDay[0].title : undefined)
      });
    }

    return cells;
  }, [allTasks, allMoods]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const currentMonthTitle = `${monthNames[new Date().getMonth()]} ${new Date().getFullYear()}`;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: Palette.obsidianBg }]}
      contentContainerStyle={[styles.contentContainer, { paddingTop: insets.top + 16 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View style={styles.greetingColumn}>
          <Text style={[styles.greetingSmallText, { fontSize: fs(11.5) }]} allowFontScaling={false}>
            {getGreetingText()}
          </Text>
          <Text style={[styles.greetingLargeText, { fontSize: fs(22) }]} allowFontScaling={false}>
            You're doing great
          </Text>
        </View>

        <Pressable
          style={[styles.avatarButton, { width: sc(40), height: sc(40), borderRadius: sc(20) }]}
          onPress={() => router.push('/settings' as any)}
          accessibilityLabel="Open settings"
        >
          <User size={sc(18)} color="#FAF5EE" strokeWidth={1.8} />
        </Pressable>
      </View>

      <HeroCard />

      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { fontSize: fs(19) }]}>Today's Overview</Text>
        <Pressable
          onPress={() => router.push('/tasks' as any)}
          style={styles.taskCounterPill}
          accessibilityLabel="View all tasks"
        >
          <Text style={styles.taskCounterPillText}>
            {completedCount} / {tasks.length}
          </Text>
          <ChevronRight size={13} color={Palette.warmApricot} style={{ marginLeft: 3 }} />
        </Pressable>
      </View>

      <View style={[styles.cardSurface, { borderRadius: sc(20), paddingHorizontal: sc(16), paddingVertical: sc(12), marginBottom: sc(18) }]}>
        {tasks.length === 0 ? (
          <Pressable
            style={{ alignItems: 'center', paddingVertical: sc(10) }}
            onPress={() => router.push('/tasks' as any)}
          >
            <Text style={{ ...font('sans', '400'), color: Palette.obsidianTextMuted, fontSize: fs(13.5) }}>
              No tasks scheduled for today. Tap to plan your day.
            </Text>
          </Pressable>
        ) : (
          tasks.map((task, index) => (
            <React.Fragment key={task.id}>
              {index > 0 && <View style={styles.taskDivider} />}
              <Pressable
                style={[styles.taskItemRow, { paddingVertical: sc(9) }]}
                onPress={() => toggleTask(task.id)}
              >
                <View
                  style={[
                    styles.taskCircleButton,
                    {
                      width: sc(22),
                      height: sc(22),
                      borderRadius: sc(11),
                      marginRight: sc(14),
                      borderColor: Palette.warmApricot,
                      backgroundColor: task.completed ? Palette.warmApricot : 'transparent'
                    }
                  ]}
                >
                  {task.completed && <Check size={sc(13)} color="#0C0A09" strokeWidth={3} />}
                </View>

                <Text style={[styles.taskLabelText, { fontSize: fs(14.5) }, task.completed && styles.taskLabelDone]}>
                  {task.title}
                </Text>

                {!task.completed && (
                  <ChevronRight size={sc(17)} color={Palette.obsidianTextMuted} style={{ marginLeft: 'auto' }} />
                )}
              </Pressable>
            </React.Fragment>
          ))
        )}
      </View>

      <View style={styles.sectionHeaderRowStacked}>
        <Text style={[styles.sectionTitle, { fontSize: fs(19) }]}>Mood Check-in</Text>
        <Text style={[styles.sectionSubtitle, { fontSize: fs(13) }]}>How are you feeling today?</Text>
      </View>

      <View style={[styles.cardSurfaceMood, { borderRadius: sc(20), paddingVertical: sc(12), paddingHorizontal: sc(6), marginBottom: sc(18) }]}>
        {moodRows.map((row, rowIdx) => (
          <View key={rowIdx} style={styles.moodRow}>
            {row.map((mood) => {
              const cfg = moodConfig[mood];
              const isSelected = selectedMood === mood;
              return (
                <Pressable
                  key={mood}
                  style={styles.moodItemContainer}
                  onPress={() => {
                    setSelectedMood(mood);
                    setDailyMood(mood);
                  }}
                  accessibilityLabel={cfg.name}
                >
                  <View style={[styles.moodSvgWrapper, { width: sc(40), height: sc(40) }]}>
                    <MoodCircleSvg
                      color={cfg.color}
                      isSelected={isSelected}
                      size={sc(40)}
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
      </View>

      <View style={styles.sectionHeaderRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.sectionTitle, { fontSize: fs(19) }]}>Weekly Bloom</Text>
          <Text style={[styles.sectionSubtitle, { fontSize: fs(13) }]}>Every feeling has room to grow.</Text>
        </View>
        <Pressable
          style={styles.viewMonthTabletButton}
          onPress={() => setCalendarVisible(true)}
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
            const isSelected = selectedDay === wb.day;
            const flowerColor = wb.mood ? moodConfig[wb.mood].color : Palette.flowerNeutral;
            const isToday = wb.day === new Date().getDate();

            return (
              <Pressable
                key={wb.day}
                style={[
                  styles.weekdayColumn,
                  isSelected && styles.weekdayColumnSelected,
                  isToday && !isSelected && styles.weekdayColumnToday
                ]}
                onPress={() => setSelectedDay(wb.day)}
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
                    isToday && !isSelected && styles.dateNumberCircleToday
                  ]}
                >
                  <Text
                    style={[
                      styles.dateNumberText,
                      isSelected && styles.dateNumberTextSelected,
                      isToday && !isSelected && styles.dateNumberTextToday,
                      { fontSize: fs(12.5) }
                    ]}
                  >
                    {wb.day}
                  </Text>
                </View>

                <View style={[styles.flowerBloomSlot, { height: sc(26) }]}>
                  <FigmaFlower color={flowerColor} size={sc(22)} />
                </View>

                <View style={styles.dotSlot}>
                  {wb.hasTasks ? <View style={styles.taskDotIndicator} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.bloomCardDivider} />

        <View style={styles.selectedDayDetailRow}>
          <Text style={[styles.selectedDayDateTitle, { fontSize: fs(14) }]}>
            {currentSelectedRecord.dayName}, {monthNames[new Date().getMonth()]} {currentSelectedRecord.day}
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
              {currentSelectedRecord.day === new Date().getDate() ? 'Today' : 'Selected day'}
            </Text>
          </View>
        </View>

        <View style={styles.selectedDayTaskRow}>
          <View
            style={[
              styles.selectedDayTaskCheckCircle,
              {
                width: sc(18),
                height: sc(18),
                borderRadius: sc(9),
                borderColor: currentSelectedRecord.hasTasks
                  ? (currentSelectedRecord.tasksCompleted ?? 0) === (currentSelectedRecord.tasksTotal ?? 0) && (currentSelectedRecord.tasksTotal ?? 0) > 0
                    ? '#D4A373'
                    : '#A89E96'
                  : 'rgba(255, 255, 255, 0.15)'
              }
            ]}
          >
            {(currentSelectedRecord.tasksCompleted ?? 0) > 0 && (
              <Check size={sc(10)} color="#D4A373" strokeWidth={2.8} />
            )}
          </View>
          <Text style={[styles.selectedDayTaskText, { fontSize: fs(13.5) }]}>
            {currentSelectedRecord.hasTasks
              ? (currentSelectedRecord.tasksCompleted ?? 0) > 0
                ? `${currentSelectedRecord.tasksCompleted} of ${currentSelectedRecord.tasksTotal} task${(currentSelectedRecord.tasksTotal ?? 0) === 1 ? '' : 's'} completed`
                : `${currentSelectedRecord.tasksTotal} task${(currentSelectedRecord.tasksTotal ?? 0) === 1 ? '' : 's'} scheduled for this day`
              : 'No tasks scheduled for this day'}
          </Text>
        </View>
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { fontSize: fs(19) }]}>Mindful Sanctuary</Text>
      </View>

      <View style={[styles.sanctuaryGrid, { gap: sc(12), marginBottom: sc(28) }]}>
        <Pressable
          style={({ pressed }) => [
            styles.sanctuaryCard,
            pressed && styles.sanctuaryCardPressed,
            { borderRadius: sc(20), padding: sc(15) }
          ]}
          onPress={() => setShowPauseModal(true)}
          accessibilityLabel="The Pause - 1-minute calm breath"
        >
          <View style={styles.sanctuaryCardTopRow}>
            <View style={[styles.sanctuaryIconBox, styles.sanctuaryIconBoxPause, { width: sc(36), height: sc(36), borderRadius: sc(12) }]}>
              <Wind size={sc(18)} color={Palette.warmApricot} strokeWidth={1.9} />
            </View>
            <View style={[styles.sanctuaryPillTag, styles.sanctuaryPillTagPause]}>
              <Text style={[styles.sanctuaryPillTagText, { color: Palette.warmApricot, fontSize: fs(9.5) }]}>
                BREATHE
              </Text>
            </View>
          </View>

          <View style={styles.sanctuaryCardBottomBlock}>
            <Text style={[styles.sanctuaryCardTitle, { fontSize: fs(15) }]}>The Pause</Text>
            <Text style={[styles.sanctuaryCardDesc, { fontSize: fs(11.5), lineHeight: fs(16) }]}>
              1-min calm breath when urges arise
            </Text>
          </View>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.sanctuaryCard,
            pressed && styles.sanctuaryCardPressed,
            { borderRadius: sc(20), padding: sc(15) }
          ]}
          onPress={() => router.push('/notes/thought-dump' as any)}
          accessibilityLabel="Thought Dump - Empty your mind"
        >
          <View style={styles.sanctuaryCardTopRow}>
            <View style={[styles.sanctuaryIconBox, styles.sanctuaryIconBoxDump, { width: sc(36), height: sc(36), borderRadius: sc(12) }]}>
              <Feather size={sc(18)} color={Palette.flowerSage} strokeWidth={1.9} />
            </View>
            <View style={[styles.sanctuaryPillTag, styles.sanctuaryPillTagDump]}>
              <Text style={[styles.sanctuaryPillTagText, { color: Palette.flowerSage, fontSize: fs(9.5) }]}>
                WRITE
              </Text>
            </View>
          </View>

          <View style={styles.sanctuaryCardBottomBlock}>
            <Text style={[styles.sanctuaryCardTitle, { fontSize: fs(15) }]}>Thought Dump</Text>
            <Text style={[styles.sanctuaryCardDesc, { fontSize: fs(11.5), lineHeight: fs(16) }]}>
              Unburden your mind without judgment
            </Text>
          </View>
        </Pressable>
      </View>

      <ThePauseModal
        visible={showPauseModal}
        onClose={() => setShowPauseModal(false)}
        onUrgeResisted={() => {
          recordUrgeResisted();
          setShowPauseModal(false);
        }}
      />

      <Modal
        visible={calendarVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setCalendarVisible(false);
          setModalSelectedRecord(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalMonthTitle}>
                  {currentMonthTitle}
                </Text>
                <Text style={styles.modalMonthDesc}>
                  Every flower reflects your authentic emotional path
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  setCalendarVisible(false);
                  setModalSelectedRecord(null);
                }}
                style={styles.closeCircle}
                accessibilityLabel="Close"
              >
                <X size={18} color="#FAF5EE" />
              </Pressable>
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
                const flowerColor = md.mood ? moodConfig[md.mood].color : Palette.flowerNeutral;
                const isSelected = modalSelectedRecord?.day === md.day;

                return (
                  <Pressable
                    key={md.day}
                    style={[
                      styles.calendarCell,
                      isSelected && styles.calendarCellSelected
                    ]}
                    onPress={() => setModalSelectedRecord(md)}
                  >
                    <View style={styles.cellBloom}>
                      <FigmaFlower color={flowerColor} size={22} />
                    </View>
                    <View style={styles.cellFooter}>
                      <Text style={styles.cellDateText}>
                        {md.day}
                      </Text>
                      {md.hasTasks ? (
                        <View style={styles.cellTaskDot} />
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {modalSelectedRecord && (
              <View style={styles.daySummaryBox}>
                <View style={styles.summaryTop}>
                  <View style={styles.summaryTitleRow}>
                    <FigmaFlower
                      color={modalSelectedRecord.mood ? moodConfig[modalSelectedRecord.mood].color : Palette.flowerNeutral}
                      size={28}
                    />
                    <View style={{ marginLeft: 10 }}>
                      <Text style={styles.summaryDateHeading}>
                        {currentMonthTitle.split(' ')[0]} {modalSelectedRecord.day}, {currentMonthTitle.split(' ')[1]}
                      </Text>
                      <Text style={styles.summaryEmotionName}>
                        {modalSelectedRecord.mood
                          ? `${moodConfig[modalSelectedRecord.mood].name} Bloom`
                          : 'A quiet, unrecorded day'}
                      </Text>
                    </View>
                  </View>
                  <Pressable onPress={() => setModalSelectedRecord(null)}>
                    <X size={16} color="#A89E96" />
                  </Pressable>
                </View>

                <View style={styles.summaryMetaRow}>
                  <View style={styles.metaPill}>
                    <CheckCircle2 size={13} color={Palette.warmApricot} />
                    <Text style={styles.metaPillText}>
                      {modalSelectedRecord.tasksCompleted ?? 0} tasks completed
                    </Text>
                  </View>
                </View>
              </View>
            )}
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
  greetingColumn: {
    flex: 1,
  },
  greetingSmallText: {
    ...font('mono', '400'),
    letterSpacing: 1.2,
    color: Palette.obsidianTextMuted,
    marginBottom: 4,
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
  },
  heroClockWrapper: {
    justifyContent: 'center',
  },
  heroClockText: {
    ...font('mono', '400'),
    color: '#EAE2D7',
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
    ...font('mono', '500'),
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
    paddingVertical: 2,
  },
  moodItemContainer: {
    width: '25%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodSvgWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodItemLabel: {
    ...font('sans', '400'),
    marginTop: 4,
    textAlign: 'center',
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
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  dateNumberCircleSelected: {
    backgroundColor: '#D4A373',
  },
  dateNumberCircleToday: {
    borderWidth: 1,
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
    paddingHorizontal: 8,
  },
  selectedDayTaskCheckCircle: {
    borderWidth: 1.8,
    borderColor: '#D4A373',
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  selectedDayTaskText: {
    ...font('sans', '400'),
    color: '#FAF5EE',
  },
  sanctuaryGrid: {
    flexDirection: 'row',
  },
  sanctuaryCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    backgroundColor: Palette.obsidianSurface,
    justifyContent: 'space-between',
    minHeight: 136,
  },
  sanctuaryCardPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  sanctuaryCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sanctuaryIconBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sanctuaryIconBoxPause: {
    backgroundColor: 'rgba(212, 163, 115, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.24)',
  },
  sanctuaryIconBoxDump: {
    backgroundColor: 'rgba(143, 162, 135, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(143, 162, 135, 0.24)',
  },
  sanctuaryPillTag: {
    paddingHorizontal: 7,
    paddingVertical: 3.5,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  sanctuaryPillTagPause: {
    backgroundColor: 'rgba(212, 163, 115, 0.08)',
    borderColor: 'rgba(212, 163, 115, 0.22)',
  },
  sanctuaryPillTagDump: {
    backgroundColor: 'rgba(143, 162, 135, 0.08)',
    borderColor: 'rgba(143, 162, 135, 0.22)',
  },
  sanctuaryPillTagText: {
    ...font('mono', '600'),
    letterSpacing: 0.8,
  },
  sanctuaryCardBottomBlock: {
    marginTop: 18,
  },
  sanctuaryCardTitle: {
    ...font('serif', '600'),
    color: Palette.obsidianText,
    marginBottom: 4,
  },
  sanctuaryCardDesc: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.82)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    height: '88%',
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderTopWidth: 1,
    borderColor: Palette.obsidianBorder,
    backgroundColor: '#120F16',
    padding: Spacing.base,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Palette.obsidianBorderSubtle,
  },
  modalMonthTitle: {
    ...font('serif', '700'),
    fontSize: 20,
    color: Palette.obsidianText,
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
    backgroundColor: Palette.obsidianSurfaceElevated,
  },
  monthHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  monthHeaderDay: {
    flex: 1,
    textAlign: 'center',
    ...font('mono', '700'),
    fontSize: 11,
    color: Palette.obsidianTextMuted,
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarCell: {
    width: '14.28%',
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.sm,
    paddingVertical: 2,
  },
  calendarCellSelected: {
    borderColor: Palette.warmApricot,
    borderWidth: 1.5,
    backgroundColor: Palette.obsidianSurfaceElevated,
  },
  cellBloom: {
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  cellDateText: {
    ...font('mono', '500'),
    fontSize: 10,
    color: Palette.obsidianText,
  },
  cellTaskDot: {
    width: 3.5,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: Palette.leafGreen,
  },
  daySummaryBox: {
    marginTop: Spacing.md,
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    backgroundColor: Palette.obsidianSurface,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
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
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaPillText: {
    ...font('sans', '400'),
    fontSize: 11.5,
    color: Palette.obsidianText,
  },
});
