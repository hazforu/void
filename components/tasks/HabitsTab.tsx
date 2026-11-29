import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  Pressable,
  TextInput,
  Image
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Check,
  Calendar as CalendarIcon,
  ChevronRight,
  ChevronDown,
  Flame,
  Bell,
  History,
  Sprout,
  Footprints,
  Droplets,
  BookOpen,
  Clock,
  Pause,
  Play,
  Trash2,
  Plus,
  X
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { useScale } from '@/constants/Responsive';
import { HabitItem, isHabitScheduledOn, MAX_ACTIVE_GARDEN_HABITS } from '@/constants/TasksStore';
import { PullableBottomSheet } from '@/components/PullableBottomSheet';
import { TimePickerInline } from '@/components/tasks/TimePickerInline';
import { formatLocalDate, getMondayOfWeek } from '@/utils/date';

export interface HabitsTabProps {
  habits: HabitItem[];
  toggleHabit: (id: string, dateStr?: string) => void;
  toggleHabitPause: (id: string) => boolean | void;
  addHabit: (habit: Omit<HabitItem, 'id' | 'streak' | 'totalDays' | 'completedToday' | 'completedDates' | 'paused'>) => void;
  updateHabit: (id: string, updates: Partial<HabitItem>) => void;
  deleteHabit: (id: string) => void;
  showAddHabitModal: boolean;
  setShowAddHabitModal: (visible: boolean) => void;
}

function renderHabitIcon(icon: string | undefined, size: number, color: string) {
  switch (icon) {
    case 'run':
      return <Footprints size={size} color={color} />;
    case 'water':
      return <Droplets size={size} color={color} />;
    case 'book':
      return <BookOpen size={size} color={color} />;
    case 'flame':
      return <Flame size={size} color={color} />;
    case 'bell':
      return <Bell size={size} color={color} />;
    case 'calendar':
      return <CalendarIcon size={size} color={color} />;
    case 'clock':
      return <Clock size={size} color={color} />;
    case 'plant':
    default:
      return <Sprout size={size} color={color} />;
  }
}

export function HabitsTab({
  habits,
  toggleHabit,
  toggleHabitPause,
  addHabit,
  updateHabit,
  deleteHabit,
  showAddHabitModal,
  setShowAddHabitModal
}: HabitsTabProps) {
  const insets = useSafeAreaInsets();
  const { sc, fs } = useScale();

  const [selectedHabit, setSelectedHabit] = useState<HabitItem | null>(null);
  const [showEditHabitReminderPicker, setShowEditHabitReminderPicker] = useState(false);
  const [showHabitHistoryModal, setShowHabitHistoryModal] = useState(false);

  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitMotivation, setNewHabitMotivation] = useState('');
  const [newHabitFrequency, setNewHabitFrequency] = useState<'Daily' | 'Weekdays' | 'Custom'>('Daily');
  const [newHabitDays, setNewHabitDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  const [newHabitReminder, setNewHabitReminder] = useState('8:00 AM');
  const [newHabitReminderEnabled, setNewHabitReminderEnabled] = useState(false);
  const [showHabitTimePicker, setShowHabitTimePicker] = useState(false);
  const [newHabitIcon, setNewHabitIcon] = useState<'plant' | 'run' | 'water' | 'book' | 'flame' | 'bell' | 'calendar' | 'clock'>('plant');
  const [showHabitIconPicker, setShowHabitIconPicker] = useState(false);
  const [showHabitWhy, setShowHabitWhy] = useState(false);

  const todayDateStr = formatLocalDate(new Date());

  const currentWeekDays = useMemo(() => {
    const monday = getMondayOfWeek(new Date());
    const days: { dateStr: string; label: string; fullLabel: string; isToday: boolean; isFuture: boolean }[] = [];
    const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const full = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    for (let i = 0; i < 7; i++) {
      const cur = new Date(monday);
      cur.setDate(cur.getDate() + i);
      const dStr = formatLocalDate(cur);
      days.push({
        dateStr: dStr,
        label: labels[i],
        fullLabel: full[i],
        isToday: dStr === todayDateStr,
        isFuture: dStr > todayDateStr
      });
    }
    return days;
  }, [todayDateStr]);

  const weeklyConsistency = useMemo(() => {
    const activeHabits = habits.filter((h) => !h.paused);
    return currentWeekDays.map((day) => {
      let dueCount = 0;
      let doneCount = 0;
      activeHabits.forEach((h) => {
        if (isHabitScheduledOn(h, day.dateStr)) {
          dueCount++;
          if (h.completedDates && h.completedDates.includes(day.dateStr)) {
            doneCount++;
          }
        }
      });
      const isRest = dueCount === 0;
      const ratio = dueCount > 0 ? doneCount / dueCount : 0;
      return {
        ...day,
        dueCount,
        doneCount,
        isRest,
        ratio
      };
    });
  }, [habits, currentWeekDays]);

  const weeklyProgressSummary = useMemo(() => {
    const pastDays = weeklyConsistency.filter((d) => !d.isFuture);
    const totalDue = pastDays.reduce((acc, d) => acc + d.dueCount, 0);
    const totalDone = pastDays.reduce((acc, d) => acc + d.doneCount, 0);
    if (totalDue === 0) return '0%';
    return `${Math.round((totalDone / totalDue) * 100)}%`;
  }, [weeklyConsistency]);

  const activeHabitsCount = useMemo(
    () => habits.filter((h) => !h.paused).length,
    [habits]
  );
  const atHabitCap = activeHabitsCount >= MAX_ACTIVE_GARDEN_HABITS;

  const activeSelectedHabit = useMemo(() => {
    if (!selectedHabit) return null;
    return habits.find((h) => h.id === selectedHabit.id) || selectedHabit;
  }, [habits, selectedHabit]);

  const handleCreateHabit = () => {
    if (!newHabitName.trim() || atHabitCap) return;
    const scheduleStr =
      newHabitFrequency === 'Daily'
        ? 'Daily'
        : newHabitFrequency === 'Weekdays'
        ? 'Mon, Tue, Wed, Thu, Fri'
        : newHabitDays.join(', ');

    addHabit({
      name: newHabitName.trim(),
      frequency: newHabitFrequency,
      schedule: scheduleStr,
      reminder: newHabitReminderEnabled ? newHabitReminder : 'None',
      icon: newHabitIcon,
      quote: newHabitMotivation.trim() || 'A calmer mind, a brighter you.'
    });

    setNewHabitName('');
    setNewHabitMotivation('');
    setNewHabitFrequency('Daily');
    setNewHabitDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    setNewHabitReminder('8:00 AM');
    setNewHabitReminderEnabled(false);
    setShowHabitTimePicker(false);
    setShowHabitIconPicker(false);
    setShowHabitWhy(false);
    setShowAddHabitModal(false);
  };

  return (
    <View style={styles.tabContentContainer}>
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 160 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.habitsListContainer}>
          {habits.map((habit) => {
            const todayDone = habit.completedDates && habit.completedDates.includes(todayDateStr);
            return (
              <Pressable
                key={habit.id}
                style={[styles.habitCard, habit.paused ? styles.habitCardPaused : null]}
                onPress={() => {
                  setSelectedHabit(habit);
                  setShowEditHabitReminderPicker(false);
                }}
                accessibilityLabel={habit.name}
              >
                <View style={styles.habitIconBox}>
                  {renderHabitIcon(habit.icon, sc(18), habit.paused ? Palette.obsidianTextMuted : Palette.ctaBg)}
                </View>

                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={[styles.habitNameText, { fontSize: fs(15.5) }]} numberOfLines={1} ellipsizeMode="tail">
                    {habit.name}
                  </Text>
                  <Text style={[styles.habitFrequencyText, { fontSize: fs(12) }]} numberOfLines={1}>
                    {habit.paused ? 'Paused' : habit.frequency}
                  </Text>
                </View>

                <View style={styles.habitRightSection}>
                  <View style={styles.habitWeekCirclesRow}>
                    {currentWeekDays.map((day) => {
                      const isScheduled = isHabitScheduledOn(habit, day.dateStr);
                      const isDone = habit.completedDates && habit.completedDates.includes(day.dateStr);

                      if (!isScheduled) {
                        return (
                          <View
                            key={day.dateStr}
                            style={styles.habitDotRestWrapper}
                          >
                            <View style={styles.habitDotRestDash} />
                          </View>
                        );
                      }

                      return (
                        <Pressable
                          key={day.dateStr}
                          disabled={day.isFuture}
                          onPress={(e) => {
                            e.stopPropagation?.();
                            toggleHabit(habit.id, day.dateStr);
                          }}
                          hitSlop={4}
                          style={[
                            styles.habitSmallCircle,
                            isDone
                              ? styles.habitDotCompleted
                              : day.isToday
                                ? styles.habitDotTodayIncomplete
                                : day.isFuture
                                  ? styles.habitDotFuture
                                  : styles.habitDotIncomplete
                          ]}
                          accessibilityLabel={`${day.fullLabel} ${isDone ? 'completed' : 'incomplete'}`}
                        />
                      );
                    })}
                  </View>

                  <Pressable
                    style={[
                      styles.habitTodayCheckBtn,
                      todayDone ? styles.habitCheckBtnCompleted : styles.habitCheckBtnIncomplete
                    ]}
                    onPress={(e) => {
                      e.stopPropagation?.();
                      toggleHabit(habit.id);
                    }}
                    hitSlop={6}
                    accessibilityLabel={`Toggle today check-in for ${habit.name}`}
                  >
                    {todayDone && <Check size={sc(12)} color="#0C0A09" strokeWidth={3} />}
                  </Pressable>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.consistencyCard}>
          <View style={styles.consistencyHeaderRow}>
            <Text style={[styles.consistencyTitle, { fontSize: fs(15) }]}>Consistency</Text>
            <Text style={[styles.consistencySubTag, { fontSize: fs(11) }]}>{weeklyProgressSummary}</Text>
          </View>

          <View style={styles.consistencyBarsRow}>
            {weeklyConsistency.map((day) => (
              <View key={day.dateStr} style={styles.barColumn}>
                <View style={styles.barTrack}>
                  {!day.isFuture && day.isRest ? (
                    <View style={styles.barRestDash} />
                  ) : !day.isFuture && day.ratio > 0 ? (
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: `${Math.round(day.ratio * 100)}%`,
                          backgroundColor: day.isToday ? Palette.ctaBg : 'rgba(212, 163, 115, 0.45)'
                        }
                      ]}
                    />
                  ) : null}
                </View>
                <Text
                  style={[
                    styles.barDayLabel,
                    day.isToday ? styles.barDayLabelToday : null,
                    { fontSize: fs(11) }
                  ]}
                >
                  {day.label}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View
        pointerEvents="none"
        style={styles.fixedTodoIllustrationWrapper}
      >
        <Image
          source={require('@/assets/illustration/todoillustration.webp')}
          style={styles.fixedTodoIllustration}
          resizeMode="cover"
        />
      </View>

      <PullableBottomSheet
        visible={!!activeSelectedHabit}
        onClose={() => {
          setSelectedHabit(null);
          setShowEditHabitReminderPicker(false);
        }}
      >
        {activeSelectedHabit && (
          <ScrollView
            style={{ flexShrink: 1 }}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.habitDetailsHeaderCenter}>
              <View style={styles.habitHeroIconBox}>
                {renderHabitIcon(activeSelectedHabit.icon, sc(44), Palette.ctaBg)}
                {activeSelectedHabit.icon === 'plant' && <View style={styles.sproutGroundLine} />}
              </View>
              <Text style={[styles.habitDetailTitle, { fontSize: fs(22) }]}>{activeSelectedHabit.name}</Text>
              <Text style={[styles.habitDetailSub, { fontSize: fs(12.5) }]}>
                {activeSelectedHabit.paused ? 'Paused' : activeSelectedHabit.frequency}
              </Text>
            </View>

            <View style={styles.habitWeekStripWithLabels}>
              <View style={styles.habitWeekdayLabelsRow}>
                {currentWeekDays.map((day) => (
                  <Text
                    key={day.dateStr}
                    style={[
                      styles.habitWeekdayLabelText,
                      day.isToday && styles.habitWeekdayLabelTextToday,
                      { fontSize: fs(11) }
                    ]}
                  >
                    {day.fullLabel}
                  </Text>
                ))}
              </View>
              <View style={styles.habitWeekdayDotsRow}>
                {currentWeekDays.map((day) => {
                  const isScheduled = isHabitScheduledOn(activeSelectedHabit, day.dateStr);
                  const isDone = activeSelectedHabit.completedDates && activeSelectedHabit.completedDates.includes(day.dateStr);

                  return (
                    <Pressable
                      key={day.dateStr}
                      disabled={day.isFuture}
                      style={styles.habitWeekdayDotItem}
                      onPress={() => {
                        toggleHabit(activeSelectedHabit.id, day.dateStr);
                      }}
                      accessibilityLabel={`${day.fullLabel} ${!isScheduled ? 'rest day' : isDone ? 'completed' : 'incomplete'}`}
                    >
                      <View
                        style={[
                          styles.habitDetailDot,
                          !isScheduled
                            ? styles.habitDotRestDetail
                            : isDone
                              ? styles.habitDotCompleted
                              : day.isToday
                                ? styles.habitDotTodayIncomplete
                                : day.isFuture
                                  ? styles.habitDotFuture
                                  : styles.habitDotIncomplete
                        ]}
                      >
                        {!isScheduled ? (
                          <View style={styles.habitRestDetailDash} />
                        ) : isDone ? (
                          <Check size={sc(10)} color="#0C0A09" strokeWidth={3} />
                        ) : null}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.habitStreakCenterCard}>
              <Flame size={sc(28)} color={Palette.warmApricot} strokeWidth={1.8} />
              <View style={styles.habitStreakTextBlock}>
                <Text style={[styles.streakCardLabel, { fontSize: fs(11) }]}>Current Streak</Text>
                <Text style={[styles.streakCardNumber, { fontSize: fs(23) }]}>
                  {activeSelectedHabit.streak} days
                </Text>
                <Text style={[styles.streakCardQuote, { fontSize: fs(12) }]}>
                  {activeSelectedHabit.quote || 'Keep going!'}
                </Text>
              </View>
              <View style={{ width: sc(28) }} />
            </View>

            <View style={styles.habitDetailsGroupCard}>
              <Pressable
                style={styles.habitGroupRow}
                onPress={() => {
                  const freqs = ['Daily', 'Weekdays', 'Weekends'];
                  const nextIdx = (freqs.indexOf(activeSelectedHabit.frequency) + 1) % freqs.length;
                  const nextFreq = freqs[nextIdx];
                  updateHabit(activeSelectedHabit.id, { frequency: nextFreq, schedule: nextFreq });
                  setSelectedHabit((prev) => (prev ? { ...prev, frequency: nextFreq, schedule: nextFreq } : null));
                }}
              >
                <CalendarIcon size={sc(18)} color={Palette.obsidianTextMuted} />
                <Text style={[styles.habitGroupRowLabel, { fontSize: fs(14) }]}>Schedule</Text>
                <Text style={[styles.habitGroupRowValue, { fontSize: fs(13) }]}>
                  {activeSelectedHabit.schedule || activeSelectedHabit.frequency}
                </Text>
                <ChevronRight size={sc(16)} color={Palette.obsidianTextMuted} />
              </Pressable>

              <View style={styles.habitGroupDivider} />

              <Pressable
                style={styles.habitGroupRow}
                onPress={() => setShowEditHabitReminderPicker((prev) => !prev)}
                accessibilityLabel="Edit habit reminder"
              >
                <Bell size={sc(18)} color={Palette.obsidianTextMuted} />
                <Text style={[styles.habitGroupRowLabel, { fontSize: fs(14) }]}>Reminder</Text>
                <Text style={[styles.habitGroupRowValue, { fontSize: fs(13) }]}>
                  {activeSelectedHabit.reminder && activeSelectedHabit.reminder !== 'None' ? activeSelectedHabit.reminder : 'Off'}
                </Text>
                <ChevronRight
                  size={sc(16)}
                  color={Palette.obsidianTextMuted}
                  style={showEditHabitReminderPicker ? { transform: [{ rotate: '90deg' }] } : undefined}
                />
              </Pressable>

              {showEditHabitReminderPicker && (
                <View style={{ marginTop: 10, marginBottom: 4 }}>
                  <TimePickerInline
                    initialTime={activeSelectedHabit.reminder && activeSelectedHabit.reminder !== 'None' ? activeSelectedHabit.reminder : '9:00 PM'}
                    clearLabel="Turn Off"
                    onApply={(newTime) => {
                      updateHabit(activeSelectedHabit.id, { reminder: newTime });
                      setSelectedHabit((prev) => (prev ? { ...prev, reminder: newTime } : null));
                      setShowEditHabitReminderPicker(false);
                    }}
                    onClear={() => {
                      updateHabit(activeSelectedHabit.id, { reminder: 'None' });
                      setSelectedHabit((prev) => (prev ? { ...prev, reminder: 'None' } : null));
                      setShowEditHabitReminderPicker(false);
                    }}
                  />
                </View>
              )}
            </View>

            <View style={styles.habitDetailsGroupCard}>
              <Pressable
                style={styles.habitGroupRow}
                onPress={() => setShowHabitHistoryModal(true)}
              >
                <History size={sc(18)} color={Palette.obsidianTextMuted} />
                <Text style={[styles.habitGroupRowLabel, { fontSize: fs(14) }]}>View History</Text>
                <ChevronRight size={sc(16)} color={Palette.obsidianTextMuted} style={{ marginLeft: 'auto' }} />
              </Pressable>

              <View style={styles.habitGroupDivider} />

              <Pressable
                style={[
                  styles.habitGroupRow,
                  activeSelectedHabit.paused && atHabitCap ? { opacity: 0.5 } : null
                ]}
                disabled={activeSelectedHabit.paused && atHabitCap}
                onPress={() => {
                  if (activeSelectedHabit.paused && atHabitCap) return;
                  if (toggleHabitPause(activeSelectedHabit.id) === false) return;
                  setSelectedHabit((prev) => (prev ? { ...prev, paused: !prev.paused } : null));
                }}
              >
                {activeSelectedHabit.paused ? (
                  <Play size={sc(18)} color={Palette.warmApricot} />
                ) : (
                  <Pause size={sc(18)} color={Palette.obsidianTextMuted} />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={[styles.habitGroupRowLabel, { fontSize: fs(14) }]}>
                    {activeSelectedHabit.paused ? 'Resume Habit' : 'Pause Habit'}
                  </Text>
                  {activeSelectedHabit.paused && atHabitCap && (
                    <Text style={{ fontSize: fs(11), color: Palette.warmApricot, marginTop: 2 }}>
                      Pause another habit first (6 active max).
                    </Text>
                  )}
                </View>
                <ChevronRight size={sc(16)} color={Palette.obsidianTextMuted} style={{ marginLeft: 'auto' }} />
              </Pressable>
            </View>

            <View style={styles.habitDetailsGroupCard}>
              <Pressable
                style={styles.habitGroupRow}
                onPress={() => {
                  deleteHabit(activeSelectedHabit.id);
                  setSelectedHabit(null);
                  setShowEditHabitReminderPicker(false);
                }}
              >
                <Trash2 size={sc(18)} color={Palette.destructiveText} />
                <Text style={[styles.habitGroupRowLabel, { color: Palette.destructiveText, fontSize: fs(14) }]}>
                  Delete Habit
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        )}
      </PullableBottomSheet>

      <PullableBottomSheet
        visible={showAddHabitModal}
        onClose={() => {
          setShowAddHabitModal(false);
          setShowHabitTimePicker(false);
          setShowHabitIconPicker(false);
          setShowHabitWhy(false);
        }}
        avoidKeyboard
      >
        <Text style={[styles.sheetHeading, { fontSize: fs(19), marginBottom: 12 }]}>New habit</Text>

        <ScrollView
          style={{ flexShrink: 1 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <TextInput
            style={[styles.sheetTitleInput, { fontSize: fs(16), marginBottom: 10 }]}
            placeholder="Habit name (e.g. Read)"
            placeholderTextColor={Palette.obsidianTextSubtle}
            value={newHabitName}
            onChangeText={setNewHabitName}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={() => {
              if (newHabitName.trim() && !atHabitCap) {
                handleCreateHabit();
              }
            }}
          />

          <View style={styles.chipsSelectionRow}>
            {(['Daily', 'Weekdays', 'Custom'] as const).map((freq) => (
              <Pressable
                key={freq}
                style={[styles.chipButton, newHabitFrequency === freq ? styles.chipButtonActive : null]}
                onPress={() => {
                  setNewHabitFrequency(freq);
                  if (freq === 'Daily') {
                    setNewHabitDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
                  } else if (freq === 'Weekdays') {
                    setNewHabitDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
                  }
                }}
              >
                <Text
                  style={[
                    styles.chipButtonText,
                    newHabitFrequency === freq ? { color: Palette.warmApricot } : null,
                    { fontSize: fs(12) }
                  ]}
                >
                  {freq}
                </Text>
              </Pressable>
            ))}
          </View>

          {newHabitFrequency === 'Custom' && (
            <View style={[styles.habitDaysToggleRow, { marginTop: 8, marginBottom: 4 }]}>
              {[
                { day: 'Mon', label: 'M' },
                { day: 'Tue', label: 'T' },
                { day: 'Wed', label: 'W' },
                { day: 'Thu', label: 'T' },
                { day: 'Fri', label: 'F' },
                { day: 'Sat', label: 'S' },
                { day: 'Sun', label: 'S' }
              ].map(({ day, label }) => {
                const active = newHabitDays.includes(day);
                return (
                  <Pressable
                    key={day}
                    style={[styles.habitDayPill, active ? styles.habitDayPillActive : null]}
                    onPress={() => {
                      if (active) {
                        if (newHabitDays.length > 1) {
                          setNewHabitDays(newHabitDays.filter((d) => d !== day));
                        }
                      } else {
                        setNewHabitDays([...newHabitDays, day]);
                      }
                    }}
                    accessibilityLabel={day}
                  >
                    <Text style={[styles.habitDayPillText, active ? styles.habitDayPillTextActive : null]}>
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          <View style={[styles.chipsSelectionRow, { marginTop: 8, marginBottom: 8 }]}>
            <Pressable
              style={[
                styles.chipButton,
                newHabitReminderEnabled ? styles.chipButtonActive : null
              ]}
              onPress={() => {
                if (!newHabitReminderEnabled) {
                  setNewHabitReminderEnabled(true);
                  setNewHabitReminder('8:00 AM');
                }
                setShowHabitTimePicker(true);
                setShowHabitIconPicker(false);
              }}
              accessibilityLabel="Habit reminder"
            >
              <Bell
                size={sc(13)}
                color={newHabitReminderEnabled ? Palette.warmApricot : Palette.obsidianTextMuted}
              />
              <Text
                style={[
                  styles.chipButtonText,
                  newHabitReminderEnabled ? { color: Palette.warmApricot } : null,
                  { fontSize: fs(12) }
                ]}
              >
                {newHabitReminderEnabled ? newHabitReminder : 'Remind me'}
              </Text>
              {newHabitReminderEnabled && (
                <Pressable
                  hitSlop={6}
                  onPress={(e) => {
                    e.stopPropagation();
                    setNewHabitReminder('None');
                    setNewHabitReminderEnabled(false);
                    setShowHabitTimePicker(false);
                  }}
                  accessibilityLabel="Clear habit reminder"
                >
                  <X size={sc(11)} color={Palette.warmApricot} />
                </Pressable>
              )}
            </Pressable>

            <Pressable
              style={[styles.chipButton, showHabitIconPicker ? styles.chipButtonActive : null]}
              onPress={() => {
                setShowHabitIconPicker((prev) => !prev);
                setShowHabitTimePicker(false);
              }}
              accessibilityLabel="Select habit icon"
            >
              {renderHabitIcon(newHabitIcon, sc(13), Palette.warmApricot)}
              <Text style={[styles.chipButtonText, { color: Palette.warmApricot, fontSize: fs(12) }]}>
                Icon
              </Text>
              <ChevronDown size={sc(11)} color={Palette.warmApricot} />
            </Pressable>
          </View>

          {showHabitTimePicker && (
            <TimePickerInline
              initialTime={newHabitReminder}
              clearLabel="No Reminder"
              onApply={(formatted) => {
                setNewHabitReminder(formatted);
                setNewHabitReminderEnabled(true);
                setShowHabitTimePicker(false);
              }}
              onClear={() => {
                setNewHabitReminder('None');
                setNewHabitReminderEnabled(false);
                setShowHabitTimePicker(false);
              }}
            />
          )}

          {showHabitIconPicker && (
            <View style={[styles.iconSelectionRow, { marginBottom: 10 }]}>
              {(['plant', 'run', 'water', 'book', 'flame', 'bell', 'calendar', 'clock'] as const).map((ic) => (
                <Pressable
                  key={ic}
                  style={[styles.iconChoiceBtn, newHabitIcon === ic ? styles.iconChoiceBtnActive : null]}
                  onPress={() => {
                    setNewHabitIcon(ic);
                    setShowHabitIconPicker(false);
                  }}
                >
                  {renderHabitIcon(ic, sc(18), newHabitIcon === ic ? Palette.ctaBg : '#FAF5EE')}
                </Pressable>
              ))}
            </View>
          )}

          <Pressable
            style={styles.moreOptionsToggleRow}
            onPress={() => setShowHabitWhy((prev) => !prev)}
          >
            <Plus size={sc(13)} color={Palette.obsidianTextMuted} />
            <Text style={[styles.moreOptionsToggleText, { fontSize: fs(12) }]}>
              {showHabitWhy ? 'Hide why' : 'Add why'}
            </Text>
          </Pressable>

          {showHabitWhy && (
            <View style={[styles.moreOptionsContainer, { marginBottom: 12 }]}>
              <TextInput
                style={[styles.subtaskTextInput, { fontSize: fs(13), minHeight: 40, marginTop: 4 }]}
                placeholder="Why does this habit matter to you? (optional)..."
                placeholderTextColor={Palette.obsidianTextSubtle}
                value={newHabitMotivation}
                onChangeText={setNewHabitMotivation}
                multiline
              />
            </View>
          )}

          {atHabitCap && (
            <Text style={[styles.moreOptionsToggleText, { fontSize: fs(11.5), color: Palette.warmApricot, marginBottom: 8 }]}>
              All 6 garden slots are active. Pause or delete a habit first.
            </Text>
          )}

          <Pressable
            style={[
              styles.primarySaveButton,
              (!newHabitName.trim() || atHabitCap) ? styles.primarySaveButtonDisabled : null
            ]}
            onPress={handleCreateHabit}
            disabled={!newHabitName.trim() || atHabitCap}
          >
            <Text style={[styles.primarySaveButtonText, { fontSize: fs(14) }]}>Save habit</Text>
          </Pressable>
        </ScrollView>
      </PullableBottomSheet>

      <PullableBottomSheet
        visible={showHabitHistoryModal && !!activeSelectedHabit}
        onClose={() => setShowHabitHistoryModal(false)}
      >
        {activeSelectedHabit && (
          <>
            <Text style={[styles.sheetHeading, { fontSize: fs(18) }]}>Habit History</Text>
            <Text style={[styles.sheetSubheading, { fontSize: fs(12) }]}>
              {activeSelectedHabit.name} · {activeSelectedHabit.totalDays} Total Completions
            </Text>

            <View style={styles.historyListContainer}>
              {activeSelectedHabit.completedDates.slice(0, 10).map((d) => (
                <View key={d} style={styles.historyRow}>
                  <Check size={sc(14)} color={Palette.warmApricot} />
                  <Text style={[styles.historyRowDate, { fontSize: fs(13) }]}>{d}</Text>
                  <Text style={[styles.historyRowStatus, { fontSize: fs(11.5) }]}>Completed</Text>
                </View>
              ))}
              {activeSelectedHabit.completedDates.length === 0 && (
                <Text style={[styles.emptyListText, { fontSize: fs(13), marginVertical: 14 }]}>
                  No completions recorded yet.
                </Text>
              )}
            </View>

            <Pressable
              style={styles.primarySaveButton}
              onPress={() => setShowHabitHistoryModal(false)}
            >
              <Text style={[styles.primarySaveButtonText, { fontSize: fs(14) }]}>Done</Text>
            </Pressable>
          </>
        )}
      </PullableBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  tabContentContainer: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden'
  },
  scrollArea: {
    flex: 1,
    zIndex: 2
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16
  },
  habitsListContainer: {
    gap: 12,
    marginBottom: 20
  },
  habitCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center'
  },
  habitCardPaused: {
    opacity: 0.6
  },
  habitIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  habitNameText: {
    ...font('sans', '500'),
    color: Palette.obsidianText
  },
  habitFrequencyText: {
    ...font('mono', '400'),
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  habitRightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  habitWeekCirclesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  habitDotRestWrapper: {
    width: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  habitDotRestDash: {
    width: 6,
    height: 1.5,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 1
  },
  habitSmallCircle: {
    width: 14,
    height: 14,
    borderRadius: 7
  },
  habitDotCompleted: {
    backgroundColor: Palette.completedAccent
  },
  habitDotTodayIncomplete: {
    borderWidth: 1.5,
    borderColor: Palette.warmApricot,
    backgroundColor: 'transparent'
  },
  habitDotFuture: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)'
  },
  habitDotIncomplete: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)'
  },
  habitTodayCheckBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  habitCheckBtnCompleted: {
    backgroundColor: Palette.completedAccent
  },
  habitCheckBtnIncomplete: {
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    backgroundColor: 'transparent'
  },
  consistencyCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 16,
    marginBottom: 20
  },
  consistencyHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14
  },
  consistencyTitle: {
    ...font('serif', '600'),
    color: Palette.obsidianText
  },
  consistencySubTag: {
    ...font('mono', '500'),
    color: Palette.warmApricot
  },
  consistencyBarsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 90
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end'
  },
  barTrack: {
    width: 8,
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 4,
    justifyContent: 'flex-end',
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 6
  },
  barRestDash: {
    width: 4,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 1,
    marginBottom: 4
  },
  barFill: {
    width: '100%',
    borderRadius: 4
  },
  barDayLabel: {
    ...font('mono', '400'),
    color: Palette.obsidianTextMuted
  },
  barDayLabelToday: {
    color: Palette.warmApricot,
    fontWeight: '700'
  },
  fixedTodoIllustrationWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 120,
    justifyContent: 'flex-end',
    zIndex: 1,
    overflow: 'hidden'
  },
  fixedTodoIllustration: {
    width: '100%',
    height: 120
  },
  habitDetailsHeaderCenter: {
    alignItems: 'center',
    marginBottom: 16
  },
  habitHeroIconBox: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: 'rgba(212, 163, 115, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12
  },
  sproutGroundLine: {
    position: 'absolute',
    bottom: 12,
    width: 28,
    height: 2,
    backgroundColor: Palette.ctaBg,
    borderRadius: 1
  },
  habitDetailTitle: {
    ...font('serif', '600'),
    color: Palette.obsidianText,
    marginBottom: 4
  },
  habitDetailSub: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted
  },
  habitWeekStripWithLabels: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingVertical: 12,
    paddingHorizontal: 10,
    marginBottom: 14
  },
  habitWeekdayLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8
  },
  habitWeekdayLabelText: {
    ...font('mono', '400'),
    color: Palette.obsidianTextMuted,
    width: 32,
    textAlign: 'center'
  },
  habitWeekdayLabelTextToday: {
    color: Palette.warmApricot,
    fontWeight: '700'
  },
  habitWeekdayDotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around'
  },
  habitWeekdayDotItem: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center'
  },
  habitDetailDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  habitDotRestDetail: {
    backgroundColor: 'transparent'
  },
  habitRestDetailDash: {
    width: 8,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 1
  },
  habitStreakCenterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 16,
    marginBottom: 14
  },
  habitStreakTextBlock: {
    flex: 1,
    alignItems: 'center'
  },
  streakCardLabel: {
    ...font('mono', '400'),
    color: Palette.obsidianTextMuted
  },
  streakCardNumber: {
    ...font('serif', '700'),
    color: Palette.obsidianText,
    marginVertical: 2
  },
  streakCardQuote: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    fontStyle: 'italic'
  },
  habitDetailsGroupCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 16,
    marginBottom: 14
  },
  habitGroupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14
  },
  habitGroupRowLabel: {
    ...font('sans', '400'),
    color: Palette.obsidianText,
    marginLeft: 12,
    flex: 1
  },
  habitGroupRowValue: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    marginRight: 6
  },
  habitGroupDivider: {
    height: 1,
    backgroundColor: Palette.obsidianBorderSubtle
  },
  sheetHeading: {
    ...font('serif', '600'),
    color: Palette.obsidianText,
    marginBottom: 4
  },
  sheetSubheading: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    marginBottom: 14
  },
  sheetTitleInput: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 14,
    paddingVertical: 12,
    ...font('sans', '400'),
    color: Palette.obsidianText,
    marginTop: 8
  },
  chipsSelectionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12
  },
  chipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12
  },
  chipButtonActive: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.12)'
  },
  chipButtonText: {
    ...font('sans', '500'),
    color: Palette.obsidianText
  },
  habitDaysToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6
  },
  habitDayPill: {
    flex: 1,
    height: 36,
    borderRadius: 10,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    alignItems: 'center',
    justifyContent: 'center'
  },
  habitDayPillActive: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.15)'
  },
  habitDayPillText: {
    ...font('mono', '500'),
    color: Palette.obsidianTextMuted,
    fontSize: 12
  },
  habitDayPillTextActive: {
    color: Palette.warmApricot
  },
  iconSelectionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6
  },
  iconChoiceBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    alignItems: 'center',
    justifyContent: 'center'
  },
  iconChoiceBtnActive: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(212, 163, 115, 0.15)'
  },
  moreOptionsToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    marginTop: 2,
    marginBottom: 4
  },
  moreOptionsToggleText: {
    ...font('sans', '500'),
    color: Palette.obsidianTextMuted
  },
  moreOptionsContainer: {
    paddingTop: 6,
    paddingBottom: 6,
    borderTopWidth: 1,
    borderTopColor: Palette.obsidianBorderSubtle
  },
  subtaskTextInput: {
    flex: 1,
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 12,
    paddingVertical: 8,
    ...font('sans', '400'),
    color: Palette.obsidianText
  },
  primarySaveButton: {
    backgroundColor: Palette.ctaBg,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18
  },
  primarySaveButtonDisabled: {
    opacity: 0.5
  },
  primarySaveButtonText: {
    ...font('sans', '600'),
    color: Palette.ctaText
  },
  historyListContainer: {
    maxHeight: 220,
    marginVertical: 10
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Palette.obsidianBorderSubtle
  },
  historyRowDate: {
    ...font('mono', '400'),
    color: Palette.obsidianText
  },
  historyRowStatus: {
    ...font('sans', '500'),
    color: Palette.warmApricot,
    marginLeft: 'auto'
  },
  emptyListText: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    textAlign: 'center'
  }
});
