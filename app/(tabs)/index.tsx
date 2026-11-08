import React, { useState } from 'react';
import { 
  StyleSheet, 
  ScrollView, 
  View, 
  Text, 
  Pressable, 
  Modal 
} from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Circle } from 'react-native-svg';
import { 
  Sun, 
  Check, 
  Calendar as CalendarIcon, 
  ChevronRight, 
  X, 
  Sparkles, 
  BookHeart, 
  CheckCircle2, 
  Heart 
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
  peaceful: { label: 'Peaceful', color: '#8A9A86', desc: 'Grounded and quiet' },
  grateful: { label: 'Grateful', color: '#E2A96F', desc: 'Sunlit and appreciative' },
  gentle: { label: 'Gentle', color: '#C89F9C', desc: 'Soft and kind to yourself' },
  tired: { label: 'Tired', color: '#B8A99A', desc: 'Resting and slowing down' },
  heavy: { label: 'Heavy', color: '#9B8EB9', desc: 'Holding space for tender sadness' },
  anxious: { label: 'Anxious', color: '#C87D75', desc: 'Big feelings being processed' },
};

function FlowerBloom({ color = '#8A9A86', size = 20 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="7.5" r="4" fill={color} opacity={0.9} />
      <Circle cx="7.5" cy="12" r="4" fill={color} opacity={0.9} />
      <Circle cx="16.5" cy="12" r="4" fill={color} opacity={0.9} />
      <Circle cx="9" cy="16" r="4" fill={color} opacity={0.9} />
      <Circle cx="15" cy="16" r="4" fill={color} opacity={0.9} />
      <Circle cx="12" cy="12.5" r="2.8" fill="#FFF6DA" />
    </Svg>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const [selectedEmotion, setSelectedEmotion] = useState<EmotionType>('peaceful');
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [selectedDayRecord, setSelectedDayRecord] = useState<DayBloom | null>(null);

  const [tasks, setTasks] = useState([
    { id: '1', title: 'Take 5 minutes for "The Pause"', category: 'Habit Reset', done: false },
    { id: '2', title: 'Evening walk or calm breathing', category: 'Personal Wellbeing', done: true },
    { id: '3', title: 'Write down one quiet thought', category: 'Thought Dump', done: false },
  ]);

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const weekBlooms: DayBloom[] = [
    { day: 2, weekday: 'M', emotion: 'grateful', tasksCompleted: 2, hasNote: true },
    { day: 3, weekday: 'T', emotion: 'peaceful', tasksCompleted: 3, hasNote: true },
    { day: 4, weekday: 'W', emotion: 'heavy', tasksCompleted: 1, hasNote: false },
    { day: 5, weekday: 'T', emotion: 'tired', tasksCompleted: 1, hasNote: true },
    { day: 6, weekday: 'F', emotion: 'gentle', tasksCompleted: 2, hasNote: false },
    { day: 7, weekday: 'S' },
    { day: 8, weekday: 'S', emotion: selectedEmotion, tasksCompleted: 1, hasNote: true },
  ];

  const monthDays: DayBloom[] = [
    { day: 1, weekday: 'S', emotion: 'grateful', tasksCompleted: 2, hasNote: true },
    { day: 2, weekday: 'M', emotion: 'grateful', tasksCompleted: 2, hasNote: true },
    { day: 3, weekday: 'T', emotion: 'peaceful', tasksCompleted: 3, hasNote: true },
    { day: 4, weekday: 'W', emotion: 'heavy', tasksCompleted: 1, hasNote: false },
    { day: 5, weekday: 'T', emotion: 'tired', tasksCompleted: 1, hasNote: true },
    { day: 6, weekday: 'F', emotion: 'gentle', tasksCompleted: 2, hasNote: false },
    { day: 7, weekday: 'S' },
    { day: 8, weekday: 'S', emotion: selectedEmotion, tasksCompleted: 1, hasNote: true },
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
      <View style={styles.headerSection}>
        <Text style={[styles.dateText, { color: theme.textMuted }]}>
          {currentDate.toUpperCase()}
        </Text>
        <Text style={[styles.titleText, { color: theme.text }]}>
          A little space to grow.
        </Text>
      </View>

      <View style={[styles.calmBanner, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
        <Sun size={18} color={Palette.sageGreen} style={{ marginTop: 2 }} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={[styles.calmQuote, { color: theme.text }]}>
            "Rest is part of the journey too. You can begin again at your own pace."
          </Text>
        </View>
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Today's Focus</Text>
        <Pressable onPress={() => router.push('/tasks' as any)} style={styles.arrowLink}>
          <Text style={[styles.arrowLinkText, { color: theme.primary }]}>All tasks</Text>
          <ChevronRight size={14} color={theme.primary} />
        </Pressable>
      </View>

      <View style={[styles.focusCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        {tasks.map((task, idx) => (
          <React.Fragment key={task.id}>
            <Pressable 
              style={styles.taskRow}
              onPress={() => toggleTask(task.id)}
            >
              <View 
                style={[
                  styles.taskCheckbox, 
                  { 
                    borderColor: task.done ? Palette.leafGreen : theme.border,
                    backgroundColor: task.done ? Palette.leafGreen : 'transparent' 
                  }
                ]}
              >
                {task.done && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text 
                  style={[
                    styles.taskTitle, 
                    { 
                      color: task.done ? theme.textMuted : theme.text,
                      textDecorationLine: task.done ? 'line-through' : 'none' 
                    }
                  ]}
                >
                  {task.title}
                </Text>
                <Text style={[styles.taskCategory, { color: theme.textMuted }]}>
                  {task.category}
                </Text>
              </View>
            </Pressable>
            {idx < tasks.length - 1 && (
              <View style={[styles.divider, { backgroundColor: theme.borderSubtle }]} />
            )}
          </React.Fragment>
        ))}
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>How is your heart feeling today?</Text>
      </View>

      <View style={styles.emotionRow}>
        {(Object.keys(emotionConfig) as EmotionType[]).map((emo) => {
          const cfg = emotionConfig[emo];
          const isSelected = selectedEmotion === emo;
          return (
            <Pressable
              key={emo}
              style={[
                styles.emotionChip,
                {
                  backgroundColor: isSelected ? cfg.color : theme.surface,
                  borderColor: isSelected ? cfg.color : theme.border,
                }
              ]}
              onPress={() => setSelectedEmotion(emo)}
            >
              <Text 
                style={[
                  styles.emotionChipText, 
                  { color: isSelected ? '#FFFFFF' : theme.text }
                ]}
              >
                {cfg.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.sectionHeaderRow}>
        <View>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>This Week's Bloom</Text>
          <Text style={[styles.sectionSubtitle, { color: theme.textMuted }]}>
            Flowers bloom in your heart's color
          </Text>
        </View>
        <Pressable 
          style={[styles.calendarExpandButton, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}
          onPress={() => setCalendarVisible(true)}
        >
          <CalendarIcon size={14} color={theme.text} />
          <Text style={[styles.calendarButtonText, { color: theme.text }]}>View Month</Text>
          <ChevronRight size={14} color={theme.text} />
        </Pressable>
      </View>

      <View style={[styles.weeklyBloomCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.weekGrid}>
          {weekBlooms.map((wb, index) => {
            const isToday = index === weekBlooms.length - 1;
            const emoCfg = wb.emotion ? emotionConfig[wb.emotion] : null;

            return (
              <Pressable
                key={index}
                style={[
                  styles.dayColumn,
                  isToday && { backgroundColor: theme.surfaceSubtle, borderRadius: Radius.md }
                ]}
                onPress={() => {
                  setSelectedDayRecord(wb);
                  setCalendarVisible(true);
                }}
              >
                <Text style={[styles.weekdayLabel, { color: theme.textMuted }]}>
                  {wb.weekday}
                </Text>

                <View style={styles.bloomSpot}>
                  {emoCfg ? (
                    <FlowerBloom color={emoCfg.color} size={22} />
                  ) : (
                    <View style={[styles.restDot, { backgroundColor: theme.border }]} />
                  )}
                </View>

                <View style={styles.dateNumberRow}>
                  <Text style={[styles.dayNumber, { color: isToday ? theme.primary : theme.text }]}>
                    {wb.day}
                  </Text>
                  {wb.tasksCompleted && wb.tasksCompleted > 0 ? (
                    <View style={[styles.taskMiniDot, { backgroundColor: Palette.leafGreen }]} />
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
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
          <View style={[styles.modalSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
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
                      isSelected && { borderColor: theme.primary, borderWidth: 1.5 }
                    ]}
                    onPress={() => setSelectedDayRecord(md)}
                  >
                    <View style={styles.cellBloom}>
                      {emoCfg ? (
                        <FlowerBloom color={emoCfg.color} size={20} />
                      ) : (
                        <View style={{ height: 20 }} />
                      )}
                    </View>
                    <View style={styles.cellFooter}>
                      <Text style={[styles.cellDateText, { color: theme.text }]}>
                        {md.day}
                      </Text>
                      {md.tasksCompleted && md.tasksCompleted > 0 ? (
                        <View style={[styles.cellTaskDot, { backgroundColor: Palette.leafGreen }]} />
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {selectedDayRecord && (
              <View style={[styles.daySummaryBox, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
                <View style={styles.summaryTop}>
                  <View style={styles.summaryTitleRow}>
                    {selectedDayRecord.emotion && (
                      <FlowerBloom color={emotionConfig[selectedDayRecord.emotion].color} size={22} />
                    )}
                    <View style={{ marginLeft: 8 }}>
                      <Text style={[styles.summaryDateHeading, { color: theme.text }]}>
                        November {selectedDayRecord.day}, 2026
                      </Text>
                      <Text style={[styles.summaryEmotionName, { color: theme.textMuted }]}>
                        {selectedDayRecord.emotion 
                          ? `${emotionConfig[selectedDayRecord.emotion].label} Bloom • ${emotionConfig[selectedDayRecord.emotion].desc}`
                          : 'A peaceful, restful day'}
                      </Text>
                    </View>
                  </View>
                  <Pressable onPress={() => setSelectedDayRecord(null)}>
                    <X size={16} color={theme.textMuted} />
                  </Pressable>
                </View>

                <View style={styles.summaryMetaRow}>
                  <View style={styles.metaPill}>
                    <CheckCircle2 size={13} color={Palette.leafGreen} />
                    <Text style={[styles.metaPillText, { color: theme.text }]}>
                      {selectedDayRecord.tasksCompleted ?? 0} tasks completed
                    </Text>
                  </View>

                  {selectedDayRecord.hasNote && (
                    <View style={styles.metaPill}>
                      <BookHeart size={13} color={theme.primary} />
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
    padding: Spacing.base,
    paddingBottom: Spacing.huge,
  },
  headerSection: {
    marginTop: Spacing.xs,
    marginBottom: Spacing.base,
  },
  dateText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    letterSpacing: 1.5,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  titleText: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.xxl,
    fontWeight: '700',
    lineHeight: 36,
  },
  calmBanner: {
    flexDirection: 'row',
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    marginBottom: Spacing.xl,
    alignItems: 'flex-start',
  },
  calmQuote: {
    fontFamily: Typography.serif,
    fontStyle: 'italic',
    fontSize: Typography.size.sm,
    lineHeight: 20,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.base,
    fontWeight: '600',
  },
  sectionSubtitle: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    marginTop: 2,
  },
  arrowLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  arrowLinkText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    fontWeight: '600',
  },
  focusCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.base,
    marginBottom: Spacing.xl,
    ...Shadows.soft,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  taskCheckbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskTitle: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.sm,
    fontWeight: '500',
  },
  taskCategory: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.sm,
  },
  emotionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.xl,
  },
  emotionChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  emotionChipText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    fontWeight: '600',
  },
  calendarExpandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  calendarButtonText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    fontWeight: '600',
  },
  weeklyBloomCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
    ...Shadows.soft,
  },
  weekGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayColumn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  weekdayLabel: {
    fontFamily: Typography.sans,
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 6,
  },
  bloomSpot: {
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dateNumberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 4,
  },
  dayNumber: {
    fontFamily: Typography.sans,
    fontSize: 11,
    fontWeight: '500',
  },
  taskMiniDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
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
    borderBottomColor: 'rgba(0, 0, 0, 0.06)',
  },
  modalMonthTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.lg,
    fontWeight: '700',
  },
  modalMonthDesc: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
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
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.sm,
    paddingVertical: 2,
  },
  cellBloom: {
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 1,
  },
  cellDateText: {
    fontFamily: Typography.sans,
    fontSize: 10,
    fontWeight: '500',
  },
  cellTaskDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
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
    fontSize: Typography.size.sm,
    fontWeight: '600',
  },
  summaryEmotionName: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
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
    fontSize: Typography.size.xs,
  },
});
