import React, { useState } from 'react';
import { 
  StyleSheet, 
  ScrollView, 
  View, 
  Text, 
  Pressable, 
  Modal,
  Image 
} from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Circle } from 'react-native-svg';
import { 
  Check, 
  Calendar as CalendarIcon, 
  ChevronRight, 
  X, 
  Sparkles, 
  BookHeart, 
  CheckCircle2, 
  Heart, 
  Wind 
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

type EmotionType = 'peaceful' | 'grateful' | 'gentle' | 'tired' | 'heavy' | 'anxious';

interface DayBloom {
  day: number;
  weekday: string;
  emotion?: EmotionType;
  tasksCompleted?: number;
  hasNote?: boolean;
}

const emotionConfig: Record<EmotionType, { label: string; color: string; desc: string }> = {
  peaceful: { label: 'Peaceful', color: '#8FA287', desc: 'Grounded and quiet' },
  grateful: { label: 'Grateful', color: Palette.warmCaramel, desc: 'Sunlit and appreciative' },
  gentle: { label: 'Gentle', color: '#A89CD6', desc: 'Kind and soft to yourself' },
  tired: { label: 'Tired', color: '#CBA09A', desc: 'Resting and slowing down' },
  heavy: { label: 'Heavy', color: '#9B8FC4', desc: 'Holding space for tender sadness' },
  anxious: { label: 'Anxious', color: '#C87D75', desc: 'Big feelings being processed' },
};

function FlowerBloom({ 
  color = '#8FA287', 
  size = 26 
}: { 
  color?: string; 
  size?: number 
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Circle cx="14" cy="8.2" r="4.8" fill={color} opacity={0.95} />
      <Circle cx="8.6" cy="13.6" r="4.8" fill={color} opacity={0.95} />
      <Circle cx="19.4" cy="13.6" r="4.8" fill={color} opacity={0.95} />
      <Circle cx="10.6" cy="19.6" r="4.8" fill={color} opacity={0.95} />
      <Circle cx="17.4" cy="19.6" r="4.8" fill={color} opacity={0.95} />
      <Circle cx="14" cy="14" r="3.2" fill="#FFF8E7" />
      <Circle cx="14" cy="14" r="1.6" fill={Palette.warmGold} opacity={0.9} />
    </Svg>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const [selectedEmotion, setSelectedEmotion] = useState<EmotionType>('grateful');
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [selectedDayRecord, setSelectedDayRecord] = useState<DayBloom | null>(null);

  const [tasks, setTasks] = useState([
    { id: '1', title: 'Read a chapter', accentColor: Palette.warmCaramel, done: true, hasArrow: false },
    { id: '2', title: 'Practice the Pause', accentColor: Palette.flowerSage, done: false, hasArrow: true },
    { id: '3', title: 'Write something', accentColor: Palette.flowerLavender, done: false, hasArrow: true },
  ]);

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const completedCount = tasks.filter((t) => t.done).length;

  const currentDateText = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const weekBlooms: DayBloom[] = [
    { day: 2, weekday: 'M', emotion: 'grateful', tasksCompleted: 2, hasNote: true },
    { day: 3, weekday: 'T', emotion: 'peaceful', tasksCompleted: 3, hasNote: true },
    { day: 4, weekday: 'W', emotion: 'heavy', tasksCompleted: 1, hasNote: false },
    { day: 5, weekday: 'T', emotion: 'tired', tasksCompleted: 1, hasNote: true },
    { day: 6, weekday: 'F', emotion: 'gentle', tasksCompleted: 2, hasNote: false },
    { day: 7, weekday: 'S', tasksCompleted: 0 },
    { day: 8, weekday: 'S', emotion: selectedEmotion, tasksCompleted: completedCount, hasNote: true },
  ];

  const monthDays: DayBloom[] = [
    { day: 1, weekday: 'S', emotion: 'grateful', tasksCompleted: 2, hasNote: true },
    { day: 2, weekday: 'M', emotion: 'grateful', tasksCompleted: 2, hasNote: true },
    { day: 3, weekday: 'T', emotion: 'peaceful', tasksCompleted: 3, hasNote: true },
    { day: 4, weekday: 'W', emotion: 'heavy', tasksCompleted: 1, hasNote: false },
    { day: 5, weekday: 'T', emotion: 'tired', tasksCompleted: 1, hasNote: true },
    { day: 6, weekday: 'F', emotion: 'gentle', tasksCompleted: 2, hasNote: false },
    { day: 7, weekday: 'S' },
    { day: 8, weekday: 'S', emotion: selectedEmotion, tasksCompleted: completedCount, hasNote: true },
    { day: 9, weekday: 'M' },
    { day: 10, weekday: 'T' },
    { day: 11, weekday: 'W' },
    { day: 12, weekday: 'T' },
    { day: 13, weekday: 'F' },
    { day: 14, weekday: 'S' },
    { day: 15, weekday: 'S' },
    { day: 16, weekday: 'M' },
    { day: 17, weekday: 'T' },
    { day: 18, weekday: 'W' },
    { day: 19, weekday: 'T' },
    { day: 20, weekday: 'F' },
    { day: 21, weekday: 'S' },
    { day: 22, weekday: 'S' },
    { day: 23, weekday: 'M' },
    { day: 24, weekday: 'T' },
    { day: 25, weekday: 'W' },
    { day: 26, weekday: 'T' },
    { day: 27, weekday: 'F' },
    { day: 28, weekday: 'S' },
    { day: 29, weekday: 'S' },
    { day: 30, weekday: 'M' },
  ];

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View style={styles.greetingColumn}>
          <Text style={[styles.greetingSmallText, { color: theme.textMuted }]}>
            Good evening,
          </Text>
          <View style={styles.greetingTitleRow}>
            <Text style={[styles.greetingLargeText, { color: theme.text }]}>
              You're doing great
            </Text>
            <Heart size={16} color={Palette.warmSand} style={{ marginLeft: 6, marginTop: 2 }} />
          </View>
        </View>

        <Pressable 
          style={styles.avatarButton}
          onPress={() => router.push('/settings' as any)}
        >
          <View style={styles.avatarOuterRing}>
            <View style={styles.avatarHead} />
            <View style={styles.avatarBody} />
          </View>
        </Pressable>
      </View>

      <View style={styles.heroCardContainer}>
        <Image 
          source={require('@/assets/images/garden-flowers.webp')} 
          style={styles.heroBannerImage}
          resizeMode="stretch"
        />
        <View style={styles.heroTextOverlay}>
          <View style={styles.heroTextBackdrop}>
            <Text style={styles.heroDateTag}>
              {currentDateText.toUpperCase()}
            </Text>
            <Text style={styles.heroQuoteSerif}>
              "Rest is part of the journey too."
            </Text>
            <Text style={styles.heroSubQuote}>
              Begin again at your own pace.
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Today's Focus</Text>
        <Pressable onPress={() => router.push('/tasks' as any)} style={styles.counterBadge}>
          <Text style={styles.counterText}>
            {completedCount} / 5
          </Text>
          <ChevronRight size={13} color={Palette.warmSand} style={{ marginLeft: 2 }} />
        </Pressable>
      </View>

      <View style={[styles.darkFocusCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        {tasks.map((task, idx) => (
          <React.Fragment key={task.id}>
            <Pressable 
              style={styles.taskItemRow}
              onPress={() => toggleTask(task.id)}
            >
              <View 
                style={[
                  styles.taskCircleButton, 
                  { 
                    borderColor: task.done ? task.accentColor : 'rgba(255, 255, 255, 0.18)',
                    backgroundColor: task.done ? task.accentColor : 'rgba(255, 255, 255, 0.04)' 
                  }
                ]}
              >
                {task.done && <Check size={12} color="#07060A" strokeWidth={3} />}
              </View>

              <Text 
                style={[
                  styles.taskLabelText, 
                  { 
                    color: task.done ? theme.textMuted : theme.text,
                    textDecorationLine: task.done ? 'line-through' : 'none' 
                  }
                ]}
              >
                {task.title}
              </Text>

              {task.hasArrow && (
                <ChevronRight size={16} color={theme.tabIconDefault} style={{ marginLeft: 'auto' }} />
              )}
            </Pressable>
            {idx < tasks.length - 1 && (
              <View style={[styles.taskDivider, { backgroundColor: theme.borderSubtle }]} />
            )}
          </React.Fragment>
        ))}
      </View>

      <View style={[styles.moodCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.moodCardSubheader, { color: theme.textMuted }]}>
          Mood Check-in
        </Text>
        <Text style={[styles.moodCardTitle, { color: theme.text }]}>
          How are you feeling today?
        </Text>

        <View style={styles.emotionPillsRow}>
          {(Object.keys(emotionConfig) as EmotionType[]).map((emo) => {
            const cfg = emotionConfig[emo];
            const isSelected = selectedEmotion === emo;
            return (
              <Pressable
                key={emo}
                style={[
                  styles.emotionNamePill,
                  {
                    backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.08)' : '#191424',
                    borderColor: isSelected ? cfg.color : 'rgba(255, 255, 255, 0.06)',
                  }
                ]}
                onPress={() => setSelectedEmotion(emo)}
              >
                <Heart 
                  size={12} 
                  color={cfg.color} 
                  fill={cfg.color} 
                  style={{ marginRight: 6 }} 
                />
                <Text 
                  style={[
                    styles.emotionNameText, 
                    { 
                      color: cfg.color, 
                      fontWeight: isSelected ? '700' : '500' 
                    }
                  ]}
                >
                  {cfg.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.sectionHeaderRow}>
        <View>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>This Week's Bloom</Text>
          <Text style={[styles.sectionSubtitle, { color: theme.textMuted }]}>
            Flowers bloom in your heart's color
          </Text>
        </View>
        <Pressable 
          style={styles.monthExpandPill}
          onPress={() => setCalendarVisible(true)}
        >
          <CalendarIcon size={13} color="#FAF5EE" />
          <Text style={styles.monthExpandPillText}>View Month</Text>
          <ChevronRight size={13} color="#A69CAE" />
        </Pressable>
      </View>

      <View style={styles.weeklyBloomContainer}>
        <View style={styles.weeklyColumnsRow}>
          {weekBlooms.map((wb, index) => {
            const isToday = index === weekBlooms.length - 1;
            const emoCfg = wb.emotion ? emotionConfig[wb.emotion] : null;

            return (
              <Pressable
                key={index}
                style={[
                  styles.weekdayColumn,
                  isToday && styles.todayActiveCapsule
                ]}
                onPress={() => {
                  setSelectedDayRecord(wb);
                  setCalendarVisible(true);
                }}
              >
                <Text style={[styles.weekdayHeaderLabel, isToday && styles.todayHeaderLabel]}>
                  {wb.weekday}
                </Text>

                <View style={styles.flowerBloomSlot}>
                  {emoCfg ? (
                    <FlowerBloom color={emoCfg.color} size={25} />
                  ) : (
                    <View style={styles.restingDot} />
                  )}
                </View>

                <View style={styles.dateNumberIndicatorRow}>
                  <Text style={[styles.dateNumberText, isToday && styles.todayDateNumberText]}>
                    {wb.day}
                  </Text>
                  {wb.tasksCompleted && wb.tasksCompleted > 0 ? (
                    <View style={styles.taskGreenDot} />
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Mindful Sanctuary</Text>
      </View>

      <View style={styles.sanctuaryGrid}>
        <Pressable 
          style={[styles.sanctuaryCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          onPress={() => router.push('/tasks' as any)}
        >
          <View style={[styles.sanctuaryIconBox, { backgroundColor: 'rgba(216, 180, 212, 0.14)' }]}>
            <Wind size={18} color="#D8B4D4" />
          </View>
          <Text style={[styles.sanctuaryCardTitle, { color: theme.text }]}>The Pause</Text>
          <Text style={[styles.sanctuaryCardDesc, { color: theme.textMuted }]}>
            1-minute calm breath when urges arise
          </Text>
        </Pressable>

        <Pressable 
          style={[styles.sanctuaryCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          onPress={() => router.push('/notes/thought-dump' as any)}
        >
          <View style={[styles.sanctuaryIconBox, { backgroundColor: 'rgba(244, 114, 182, 0.14)' }]}>
            <BookHeart size={18} color="#F472B6" />
          </View>
          <Text style={[styles.sanctuaryCardTitle, { color: theme.text }]}>Thought Dump</Text>
          <Text style={[styles.sanctuaryCardDesc, { color: theme.textMuted }]}>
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
          setSelectedDayRecord(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: '#100D18', borderColor: theme.border }]}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={[styles.modalMonthTitle, { color: theme.text }]}>
                  November 2026
                </Text>
                <Text style={[styles.modalMonthDesc, { color: theme.textMuted }]}>
                  Every flower reflects your authentic emotional path
                </Text>
              </View>
              <Pressable 
                onPress={() => {
                  setCalendarVisible(false);
                  setSelectedDayRecord(null);
                }}
                style={[styles.closeCircle, { backgroundColor: theme.surfaceSubtle }]}
              >
                <X size={18} color={theme.text} />
              </Pressable>
            </View>

            <View style={styles.monthHeaderRow}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                <Text key={i} style={[styles.monthHeaderDay, { color: theme.textMuted }]}>
                  {day}
                </Text>
              ))}
            </View>

            <View style={styles.monthGrid}>
              {monthDays.map((md, idx) => {
                const emoCfg = md.emotion ? emotionConfig[md.emotion] : null;
                const isSelected = selectedDayRecord?.day === md.day;

                return (
                  <Pressable
                    key={idx}
                    style={[
                      styles.calendarCell,
                      isSelected && { borderColor: Palette.warmGold, borderWidth: 1.5, backgroundColor: '#1D172A' }
                    ]}
                    onPress={() => setSelectedDayRecord(md)}
                  >
                    <View style={styles.cellBloom}>
                      {emoCfg ? (
                        <FlowerBloom color={emoCfg.color} size={22} />
                      ) : (
                        <View style={[styles.restingDot, { opacity: 0.3 }]} />
                      )}
                    </View>
                    <View style={styles.cellFooter}>
                      <Text style={[styles.cellDateText, { color: theme.text }]}>
                        {md.day}
                      </Text>
                      {md.tasksCompleted && md.tasksCompleted > 0 ? (
                        <View style={[styles.cellTaskDot, { backgroundColor: Palette.warmCaramel }]} />
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {selectedDayRecord && (
              <View style={[styles.daySummaryBox, { backgroundColor: '#171322', borderColor: theme.border }]}>
                <View style={styles.summaryTop}>
                  <View style={styles.summaryTitleRow}>
                    {selectedDayRecord.emotion ? (
                      <FlowerBloom color={emotionConfig[selectedDayRecord.emotion].color} size={28} />
                    ) : (
                      <Sparkles size={20} color={Palette.warmGold} />
                    )}
                    <View style={{ marginLeft: 10 }}>
                      <Text style={[styles.summaryDateHeading, { color: theme.text }]}>
                        November {selectedDayRecord.day}, 2026
                      </Text>
                      <Text style={[styles.summaryEmotionName, { color: theme.textMuted }]}>
                        {selectedDayRecord.emotion 
                          ? `${emotionConfig[selectedDayRecord.emotion].label} Bloom • ${emotionConfig[selectedDayRecord.emotion].desc}`
                          : 'A gentle, restful day'}
                      </Text>
                    </View>
                  </View>
                  <Pressable onPress={() => setSelectedDayRecord(null)}>
                    <X size={16} color={theme.textMuted} />
                  </Pressable>
                </View>

                <View style={styles.summaryMetaRow}>
                  <View style={styles.metaPill}>
                    <CheckCircle2 size={13} color={Palette.warmCaramel} />
                    <Text style={[styles.metaPillText, { color: theme.text }]}>
                      {selectedDayRecord.tasksCompleted ?? 0} tasks completed
                    </Text>
                  </View>

                  {selectedDayRecord.hasNote && (
                    <View style={styles.metaPill}>
                      <BookHeart size={13} color={Palette.warmSand} />
                      <Text style={[styles.metaPillText, { color: theme.text }]}>
                        Personal entry recorded
                      </Text>
                    </View>
                  )}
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
    paddingTop: 54,
    paddingBottom: Spacing.huge,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  greetingColumn: {
    flex: 1,
  },
  greetingSmallText: {
    fontFamily: Typography.sans,
    fontSize: 14.5,
    fontWeight: '500',
    marginBottom: 2,
  },
  greetingTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greetingLargeText: {
    fontFamily: Typography.serif,
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  avatarButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A1424',
    borderWidth: 1.5,
    borderColor: '#382A4A',
  },
  avatarOuterRing: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#261B36',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarHead: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: Palette.warmSand,
  },
  avatarBody: {
    width: 17,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#9B8FC4',
    marginTop: 2,
  },
  heroCardContainer: {
    position: 'relative',
    height: 154,
    borderRadius: 22,
    overflow: 'hidden',
    marginBottom: Spacing.xl,
    backgroundColor: '#201332',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    ...Shadows.gentle,
  },
  heroBannerImage: {
    width: '100%',
    height: '100%',
    borderRadius: 22,
  },
  heroTextOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: '68%',
    justifyContent: 'center',
    paddingLeft: Spacing.md,
  },
  heroTextBackdrop: {
    backgroundColor: 'rgba(15, 11, 22, 0.76)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  heroDateTag: {
    fontFamily: Typography.sans,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    color: '#D8B4D4',
    marginBottom: 4,
  },
  heroQuoteSerif: {
    fontFamily: Typography.serif,
    fontSize: 17.5,
    fontWeight: '600',
    color: '#FAF5EE',
    lineHeight: 24,
    letterSpacing: -0.2,
  },
  heroSubQuote: {
    fontFamily: Typography.sans,
    fontSize: 11,
    color: '#D8B4D4',
    marginTop: 3,
    opacity: 0.9,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: Typography.serif,
    fontSize: 17.5,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  counterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  counterText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    color: Palette.warmSand,
  },
  sectionSubtitle: {
    fontFamily: Typography.sans,
    fontSize: 12,
    marginTop: 2,
  },
  darkFocusCard: {
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.xs,
    marginBottom: Spacing.xl,
    ...Shadows.soft,
  },
  taskItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  taskCircleButton: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  taskLabelText: {
    fontFamily: Typography.sans,
    fontSize: 14.5,
    fontWeight: '500',
  },
  taskDivider: {
    height: 1,
  },
  moodCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: Spacing.base,
    marginBottom: Spacing.xl,
    ...Shadows.soft,
  },
  moodCardSubheader: {
    fontFamily: Typography.sans,
    fontSize: 12.5,
    fontWeight: '600',
  },
  moodCardTitle: {
    fontFamily: Typography.serif,
    fontSize: 16.5,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: Spacing.md,
  },
  emotionPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  emotionNamePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
  },
  emotionNameText: {
    fontFamily: Typography.sans,
    fontSize: 12.5,
  },
  monthExpandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#1E172B',
    borderWidth: 1,
    borderColor: '#302544',
  },
  monthExpandPillText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    fontWeight: '600',
    color: '#FAF5EE',
  },
  weeklyBloomContainer: {
    backgroundColor: '#120F18',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    paddingVertical: 14,
    paddingHorizontal: 8,
    marginBottom: Spacing.xl,
    ...Shadows.soft,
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
    borderRadius: 16,
  },
  todayActiveCapsule: {
    backgroundColor: '#20182E',
    borderWidth: 1,
    borderColor: 'rgba(224, 169, 109, 0.28)',
    borderRadius: 16,
  },
  weekdayHeaderLabel: {
    fontFamily: Typography.sans,
    fontSize: 12,
    fontWeight: '600',
    color: '#847B90',
    marginBottom: 8,
  },
  todayHeaderLabel: {
    color: '#FAF5EE',
    fontWeight: '700',
  },
  flowerBloomSlot: {
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  restingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  dateNumberIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateNumberText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    fontWeight: '600',
    color: '#FAF5EE',
  },
  todayDateNumberText: {
    color: Palette.warmSand,
    fontWeight: '700',
  },
  taskGreenDot: {
    width: 4.5,
    height: 4.5,
    borderRadius: 2.5,
    backgroundColor: Palette.warmCaramel,
    marginLeft: 3.5,
  },
  sanctuaryGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  sanctuaryCard: {
    flex: 1,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    ...Shadows.soft,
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
    fontFamily: Typography.serif,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  sanctuaryCardDesc: {
    fontFamily: Typography.sans,
    fontSize: 11.5,
    lineHeight: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    height: '88%',
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderTopWidth: 1,
    padding: Spacing.base,
    ...Shadows.gentle,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  modalMonthTitle: {
    fontFamily: Typography.serif,
    fontSize: 20,
    fontWeight: '700',
  },
  modalMonthDesc: {
    fontFamily: Typography.sans,
    fontSize: 12,
    marginTop: 2,
  },
  closeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  monthHeaderDay: {
    flex: 1,
    textAlign: 'center',
    fontFamily: Typography.sans,
    fontSize: 11,
    fontWeight: '700',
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
    fontFamily: Typography.sans,
    fontSize: 10,
    fontWeight: '500',
  },
  cellTaskDot: {
    width: 3.5,
    height: 3.5,
    borderRadius: 2,
  },
  daySummaryBox: {
    marginTop: Spacing.md,
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    ...Shadows.soft,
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
    fontFamily: Typography.serif,
    fontSize: 15,
    fontWeight: '600',
  },
  summaryEmotionName: {
    fontFamily: Typography.sans,
    fontSize: 12,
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
    fontFamily: Typography.sans,
    fontSize: 11.5,
  },
});