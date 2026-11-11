import React, { useState } from 'react';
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
  BookHeart,
  User
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius, font } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

type MoodType = 'Joyful' | 'Calm' | 'Loved' | 'Grateful' | 'Tired' | 'Anxious' | 'Heavy' | 'Angry';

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
}

function FigmaFlower({
  color = Palette.flowerNeutral,
  size = 28
}: {
  color?: string;
  size?: number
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

function HeroMoonSvg({ size = 204 }: { size?: number }) {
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
  isSelected
}: {
  color: string;
  isSelected: boolean;
}) {
  return (
    <Svg width={44} height={44} viewBox="0 0 44 44">
      {isSelected && (
        <Circle
          cx="22"
          cy="22"
          r="20"
          stroke="#FAF5EE"
          strokeWidth="2"
          fill="none"
        />
      )}
      <Circle
        cx="22"
        cy="22"
        r="15"
        fill={color}
      />
    </Svg>
  );
}

const HERO_REF_WIDTH = 488;
const HERO_HEIGHT = 180;

function HeroCard() {
  const [width, setWidth] = useState(0);
  const s = width ? Math.min(width / HERO_REF_WIDTH, 1) : 1;
  const shift = (1 - s) * 180;

  return (
    <View
      style={[styles.heroCard, { height: HERO_HEIGHT }]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      <View
        style={{
          flex: 1,
          paddingLeft: 22 * s,
          paddingTop: 18,
          paddingBottom: 16,
          zIndex: 2,
        }}
      >
        <Text
          style={[
            styles.heroDateTag,
            { fontSize: 12 * s, letterSpacing: 1.5 * s, marginBottom: 6 },
          ]}
        >
          THU, NOV 7
        </Text>
        <Text
          style={[
            styles.heroQuoteSerif,
            { fontSize: 28 * s, lineHeight: 34 * s, letterSpacing: -0.4 * s },
          ]}
        >
          Small steps{'\n'}create big changes.
        </Text>
      </View>

      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          right: -2 - shift,
          top: -2,
          bottom: -2,
          width: 250,
          overflow: 'hidden',
          zIndex: 1,
        }}
      >
        <View style={{ position: 'absolute', right: -10, top: -20 }}>
          <HeroMoonSvg size={256} />
        </View>
        <Image
          source={require('@/assets/illustration/hero_plant.png')}
          resizeMode="cover"
          style={{
            position: 'absolute',
            right: -4,
            bottom: 0,
            width: 232,
            height: 154,
          }}
        />
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const [selectedMood, setSelectedMood] = useState<MoodType>('Joyful');
  const [selectedDay, setSelectedDay] = useState<number>(11);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [modalSelectedRecord, setModalSelectedRecord] = useState<DayBloom | null>(null);

  const [tasks, setTasks] = useState([
    { id: '1', title: 'Read a chapter', done: true, color: Palette.moodCalm },
    { id: '2', title: 'Practice the Pause', done: false, color: Palette.moodJoyful },
    { id: '3', title: 'Write something', done: false, color: Palette.moodLoved },
  ]);

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const completedCount = tasks.filter((t) => t.done).length;

  const weekBlooms: DayBloom[] = [
    { day: 9, weekday: 'M', dayName: 'Monday', mood: 'Joyful', taskText: 'Morning meditation', tasksCompleted: 1 },
    { day: 10, weekday: 'T', dayName: 'Tuesday', mood: undefined, taskText: 'Gentle walk', tasksCompleted: 1 },
    { day: 11, weekday: 'W', dayName: 'Wednesday', mood: 'Joyful', taskText: 'Finshed reading', tasksCompleted: 1 },
    { day: 12, weekday: 'T', dayName: 'Thursday', mood: undefined, taskText: 'Quiet breathing', tasksCompleted: 1 },
    { day: 13, weekday: 'F', dayName: 'Friday', mood: 'Tired', taskText: 'Write in journal', tasksCompleted: 1 },
    { day: 14, weekday: 'S', dayName: 'Saturday', mood: 'Heavy', taskText: 'Water the plants', tasksCompleted: 1 },
    { day: 15, weekday: 'S', dayName: 'Sunday', mood: 'Grateful', taskText: 'Evening gratitude', tasksCompleted: 1 },
  ];

  const currentSelectedRecord = weekBlooms.find((w) => w.day === selectedDay) ?? weekBlooms[2];

  const monthDays: DayBloom[] = [
    { day: 1, weekday: 'S', dayName: 'Sunday', mood: 'Joyful', tasksCompleted: 1 },
    { day: 2, weekday: 'M', dayName: 'Monday', mood: 'Grateful', tasksCompleted: 1 },
    { day: 3, weekday: 'T', dayName: 'Tuesday', mood: 'Calm', tasksCompleted: 1 },
    { day: 4, weekday: 'W', dayName: 'Wednesday', mood: 'Heavy', tasksCompleted: 1 },
    { day: 5, weekday: 'T', dayName: 'Thursday', mood: 'Tired', tasksCompleted: 1 },
    { day: 6, weekday: 'F', dayName: 'Friday', mood: 'Loved', tasksCompleted: 1 },
    { day: 7, weekday: 'S', dayName: 'Saturday', tasksCompleted: 0 },
    { day: 8, weekday: 'S', dayName: 'Sunday', mood: 'Calm', tasksCompleted: 1 },
    { day: 9, weekday: 'M', dayName: 'Monday', mood: 'Joyful', tasksCompleted: 1 },
    { day: 10, weekday: 'T', dayName: 'Tuesday', tasksCompleted: 1 },
    { day: 11, weekday: 'W', dayName: 'Wednesday', mood: 'Joyful', tasksCompleted: 1 },
    { day: 12, weekday: 'T', dayName: 'Thursday', tasksCompleted: 1 },
    { day: 13, weekday: 'F', dayName: 'Friday', mood: 'Tired', tasksCompleted: 1 },
    { day: 14, weekday: 'S', dayName: 'Saturday', mood: 'Heavy', tasksCompleted: 1 },
    { day: 15, weekday: 'S', dayName: 'Sunday', mood: 'Grateful', tasksCompleted: 1 },
    { day: 16, weekday: 'M', dayName: 'Monday' },
    { day: 17, weekday: 'T', dayName: 'Tuesday' },
    { day: 18, weekday: 'W', dayName: 'Wednesday' },
    { day: 19, weekday: 'T', dayName: 'Thursday' },
    { day: 20, weekday: 'F', dayName: 'Friday' },
    { day: 21, weekday: 'S', dayName: 'Saturday' },
    { day: 22, weekday: 'S', dayName: 'Sunday' },
    { day: 23, weekday: 'M', dayName: 'Monday' },
    { day: 24, weekday: 'T', dayName: 'Tuesday' },
    { day: 25, weekday: 'W', dayName: 'Wednesday' },
    { day: 26, weekday: 'T', dayName: 'Thursday' },
    { day: 27, weekday: 'F', dayName: 'Friday' },
    { day: 28, weekday: 'S', dayName: 'Saturday' },
    { day: 29, weekday: 'S', dayName: 'Sunday' },
    { day: 30, weekday: 'M', dayName: 'Monday' },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: Palette.obsidianBg }]}
      contentContainerStyle={[styles.contentContainer, { paddingTop: insets.top + 16 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View style={styles.greetingColumn}>
          <Text style={styles.greetingSmallText}>
            GOOD EVENING
          </Text>
          <Text style={styles.greetingLargeText}>
            You're doing great
          </Text>
        </View>

        <Pressable
          style={styles.avatarButton}
          onPress={() => router.push('/settings' as any)}
          accessibilityLabel="Open settings"
        >
          <User size={20} color="#FAF5EE" strokeWidth={1.8} />
        </Pressable>
      </View>

      <HeroCard />

      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Today's Overview</Text>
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

      <View style={styles.cardSurface}>
        {tasks.map((task, index) => (
          <React.Fragment key={task.id}>
            {index > 0 && <View style={styles.taskDivider} />}
            <Pressable
              style={styles.taskItemRow}
              onPress={() => toggleTask(task.id)}
            >
              <View
                style={[
                  styles.taskCircleButton,
                  {
                    borderColor: task.color,
                    backgroundColor: task.done ? task.color : 'transparent'
                  }
                ]}
              >
                {task.done && <Check size={14} color="#0C0A09" strokeWidth={3} />}
              </View>

              <Text style={[styles.taskLabelText, task.done && styles.taskLabelDone]}>
                {task.title}
              </Text>

              {!task.done && (
                <ChevronRight size={18} color={Palette.obsidianTextMuted} style={{ marginLeft: 'auto' }} />
              )}
            </Pressable>
          </React.Fragment>
        ))}
      </View>

      <View style={styles.sectionHeaderRowStacked}>
        <Text style={styles.sectionTitle}>Mood Check-in</Text>
        <Text style={styles.sectionSubtitle}>How are you feeling today?</Text>
      </View>

      <View style={styles.cardSurfaceMood}>
        {moodRows.map((row, rowIdx) => (
          <View key={rowIdx} style={styles.moodRow}>
            {row.map((mood) => {
              const cfg = moodConfig[mood];
              const isSelected = selectedMood === mood;
              return (
                <Pressable
                  key={mood}
                  style={styles.moodItemContainer}
                  onPress={() => setSelectedMood(mood)}
                  accessibilityLabel={cfg.name}
                >
                  <View style={styles.moodSvgWrapper}>
                    <MoodCircleSvg
                      color={cfg.color}
                      isSelected={isSelected}
                    />
                  </View>

                  <Text
                    style={[
                      styles.moodItemLabel,
                      { color: isSelected ? '#FAF5EE' : Palette.obsidianTextMuted }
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
          <Text style={styles.sectionTitle}>Weekly Bloom</Text>
          <Text style={styles.sectionSubtitle}>Every feeling has room to grow.</Text>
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

      <View style={styles.weeklyBloomCard}>
        <View style={styles.weeklyColumnsRow}>
          {weekBlooms.map((wb) => {
            const isSelected = selectedDay === wb.day;
            const flowerColor = wb.mood ? moodConfig[wb.mood].color : Palette.flowerNeutral;
            const formattedDayNumber = String(wb.day).padStart(2, '0');

            return (
              <Pressable
                key={wb.day}
                style={[
                  styles.weekdayColumn,
                  isSelected && styles.weekdayColumnSelected
                ]}
                onPress={() => setSelectedDay(wb.day)}
              >
                <Text style={styles.weekdayHeaderLabel}>
                  {wb.weekday}
                </Text>

                <View style={styles.flowerBloomSlot}>
                  <FigmaFlower color={flowerColor} size={28} />
                </View>

                <Text style={styles.dateNumberText}>
                  {formattedDayNumber}
                </Text>

                <View style={styles.taskDotIndicator} />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.bloomCardDivider} />

        <View style={styles.selectedDayDetailRow}>
          <Text style={styles.selectedDayDateTitle}>
            {currentSelectedRecord.dayName}, {String(currentSelectedRecord.day).padStart(2, '0')}
          </Text>
          <Text style={styles.selectedDayMetaLabel}>
            Selected day
          </Text>
        </View>

        <View style={styles.selectedDayTaskRow}>
          <View style={styles.selectedDayTaskCheckCircle}>
            <Check size={11} color="#D4A373" strokeWidth={2.8} />
          </View>
          <Text style={styles.selectedDayTaskText}>
            {currentSelectedRecord.taskText ?? 'Finished reading'}
          </Text>
        </View>
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Mindful Sanctuary</Text>
      </View>

      <View style={styles.sanctuaryGrid}>
        <Pressable
          style={styles.sanctuaryCard}
          onPress={() => router.push('/tasks' as any)}
        >
          <View style={[styles.sanctuaryIconBox, { backgroundColor: 'rgba(216, 180, 212, 0.12)' }]}>
            <Wind size={18} color="#D8B4D4" />
          </View>
          <Text style={styles.sanctuaryCardTitle}>The Pause</Text>
          <Text style={styles.sanctuaryCardDesc}>
            1-minute calm breath when urges arise
          </Text>
        </Pressable>

        <Pressable
          style={styles.sanctuaryCard}
          onPress={() => router.push('/notes/thought-dump' as any)}
        >
          <View style={[styles.sanctuaryIconBox, { backgroundColor: 'rgba(244, 114, 182, 0.12)' }]}>
            <BookHeart size={18} color="#F472B6" />
          </View>
          <Text style={styles.sanctuaryCardTitle}>Thought Dump</Text>
          <Text style={styles.sanctuaryCardDesc}>
            Empty your heavy mind without judgment
          </Text>
        </Pressable>
      </View>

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
                  November 2026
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
              {monthDays.map((md, idx) => {
                const flowerColor = md.mood ? moodConfig[md.mood].color : Palette.flowerNeutral;
                const isSelected = modalSelectedRecord?.day === md.day;

                return (
                  <Pressable
                    key={idx}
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
                      {md.tasksCompleted && md.tasksCompleted > 0 ? (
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
                        November {modalSelectedRecord.day}, 2026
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
    fontSize: 12,
    letterSpacing: 1.2,
    color: Palette.obsidianTextMuted,
    marginBottom: 4,
  },
  greetingLargeText: {
    ...font('serif', '600'),
    fontSize: 22,
    color: Palette.obsidianText,
    letterSpacing: -0.3,
  },
  avatarButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.obsidianSurfaceElevated,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    marginRight: 0,
  },
  heroCard: {
    height: 180,
    borderRadius: 22,
    backgroundColor: Palette.heroBase,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    overflow: 'hidden',
    flexDirection: 'row',
    marginBottom: Spacing.lg,
    position: 'relative',
  },
  heroTextSection: {
    flex: 1,
    paddingLeft: 22,
    paddingTop: 18,
    paddingBottom: 16,
    justifyContent: 'flex-start',
    zIndex: 2,
  },
  heroDateTag: {
    ...font('mono', '400'),
    fontSize: 12,
    letterSpacing: 1.5,
    color: '#A89E96',
    marginBottom: 6,
  },
  heroQuoteSerif: {
    ...font('serif', '500'),
    fontSize: 28,
    lineHeight: 34,
    color: '#FAF5EE',
    letterSpacing: -0.4,
  },
  heroArtworkContainer: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    top: -2,
    width: 250,
    overflow: 'hidden',
    zIndex: 1,
  },
  heroMoonWrapper: {
    position: 'absolute',
    right: -10,
    top: -20,
  },
  heroPlantIllustration: {
    position: 'absolute',
    right: -4,
    bottom: 0,
    width: 232,
    height: 154,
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
    fontSize: 22,
    color: Palette.obsidianText,
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    ...font('sans', '400'),
    fontSize: 14,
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
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 18,
    paddingVertical: 14,
    marginBottom: Spacing.lg,
  },
  taskDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginLeft: 40,
  },
  taskItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  taskCircleButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  taskLabelText: {
    ...font('sans', '400'),
    fontSize: 15,
    color: '#FAF5EE',
  },
  taskLabelDone: {
    textDecorationLine: 'line-through',
    color: Palette.obsidianTextMuted,
  },
  cardSurfaceMood: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginBottom: Spacing.lg,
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
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodItemLabel: {
    ...font('sans', '400'),
    fontSize: 12,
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
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 18,
    marginBottom: Spacing.lg,
  },
  weeklyColumnsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weekdayColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 14,
  },
  weekdayColumnSelected: {
    borderWidth: 1,
    borderColor: '#D4A373',
    borderRadius: 14,
    backgroundColor: 'rgba(212, 163, 115, 0.08)',
  },
  weekdayHeaderLabel: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianTextMuted,
    marginBottom: 8,
  },
  flowerBloomSlot: {
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  dateNumberText: {
    ...font('mono', '400'),
    fontSize: 13,
    color: '#FAF5EE',
    marginBottom: 4,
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
    fontSize: 15,
    color: '#FAF5EE',
  },
  selectedDayMetaLabel: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianTextMuted,
  },
  selectedDayTaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  selectedDayTaskCheckCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.8,
    borderColor: '#D4A373',
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  selectedDayTaskText: {
    ...font('sans', '400'),
    fontSize: 14,
    color: '#FAF5EE',
  },
  sanctuaryGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  sanctuaryCard: {
    flex: 1,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    backgroundColor: Palette.obsidianSurface,
    padding: Spacing.md,
  },
  sanctuaryIconBox: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  sanctuaryCardTitle: {
    ...font('serif', '600'),
    fontSize: 14,
    color: Palette.obsidianText,
    marginBottom: 4,
  },
  sanctuaryCardDesc: {
    ...font('sans', '400'),
    fontSize: 11.5,
    lineHeight: 16,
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