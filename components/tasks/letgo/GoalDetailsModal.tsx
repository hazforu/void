import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Modal,
  ScrollView,
  TextInput,
  Alert
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  ChevronRight,
  Trash2,
  Calendar as CalendarIcon,
  Sprout,
  Check
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import {
  ResetJourney,
  formatLocalDate,
  MONTH_NAMES
} from '@/constants/TasksStore';

interface GoalDetailsModalProps {
  visible: boolean;
  reset: ResetJourney;
  onClose: () => void;
  onUpdateGoal: (updates: Partial<ResetJourney>) => void;
  onEndGoal: () => void;
}

type DetailsTab = 'history' | 'triggers' | 'edit';

const FULL_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function GoalDetailsModal({
  visible,
  reset,
  onClose,
  onUpdateGoal,
  onEndGoal
}: GoalDetailsModalProps) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<DetailsTab>('history');

  const today = new Date();
  const [calendarYear, setCalendarYear] = useState(today.getFullYear());
  const [calendarMonth, setCalendarMonth] = useState(today.getMonth());

  const [editBehavior, setEditBehavior] = useState(reset.behavior);
  const [editTargetDays, setEditTargetDays] = useState(String(reset.targetDays));
  const [editWhy, setEditWhy] = useState(reset.whyIStarted);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const prevMonth = () => {
    if (calendarMonth === 0) {
      setCalendarMonth(11);
      setCalendarYear((y) => y - 1);
    } else {
      setCalendarMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarMonth(0);
      setCalendarYear((y) => y + 1);
    } else {
      setCalendarMonth((m) => m + 1);
    }
  };

  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const firstDayWeekday = new Date(calendarYear, calendarMonth, 1).getDay();

  const handleSaveEdit = () => {
    if (!editBehavior.trim()) return;
    const target = Math.max(1, parseInt(editTargetDays, 10) || reset.targetDays);
    onUpdateGoal({
      behavior: editBehavior.trim(),
      targetDays: target,
      whyIStarted: editWhy.trim()
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleEndGoalPress = () => {
    Alert.alert(
      'End Goal',
      'Are you sure you want to end this goal? Your past milestones and firefly memories will remain safely preserved.',
      [
        { text: 'Keep Goal', style: 'cancel' },
        {
          text: 'End Goal',
          style: 'destructive',
          onPress: () => {
            onEndGoal();
            onClose();
          }
        }
      ]
    );
  };

  const completedSet = new Set(reset.completedDays);
  const slipDateSet = new Set(reset.slips.map((s) => s.date));
  const todayStr = formatLocalDate(today);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.navBar}>
          <Pressable
            style={styles.backButton}
            onPress={onClose}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityLabel="Back"
          >
            <ChevronLeft size={22} color={Palette.obsidianText} />
          </Pressable>
          <Text style={styles.navTitle}>Goal Details</Text>
          <View style={styles.navPlaceholder} />
        </View>

        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerInfo}>
            <Text style={styles.goalTitle}>{reset.behavior}</Text>
            <Text style={styles.goalSubtitle}>Started on {reset.startDate}</Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{reset.cleanStreakDays} days</Text>
              <Text style={styles.statLabel}>Current Streak</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{reset.totalDays} days</Text>
              <Text style={styles.statLabel}>Total Days</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{reset.bestStreak} days</Text>
              <Text style={styles.statLabel}>Best Streak</Text>
            </View>
          </View>

          <View style={styles.calendarCard}>
            <View style={styles.calendarHeader}>
              <Pressable
                onPress={prevMonth}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityLabel="Previous Month"
              >
                <ChevronLeft size={18} color={Palette.obsidianTextMuted} />
              </Pressable>
              <Text style={styles.calendarMonthTitle}>
                {FULL_MONTH_NAMES[calendarMonth]} {calendarYear}
              </Text>
              <Pressable
                onPress={nextMonth}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityLabel="Next Month"
              >
                <ChevronRight size={18} color={Palette.obsidianTextMuted} />
              </Pressable>
            </View>

            <View style={styles.weekdaysRow}>
              {WEEKDAY_NAMES.map((w) => (
                <Text key={w} style={styles.weekdayText}>
                  {w}
                </Text>
              ))}
            </View>

            <View style={styles.calendarGrid}>
              {Array.from({ length: firstDayWeekday }).map((_, i) => (
                <View key={`empty_${i}`} style={styles.calendarCell} />
              ))}

              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const dateStr = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                const isClean = completedSet.has(dateStr);
                const isSlip = slipDateSet.has(dateStr);
                const isTodayDate = dateStr === todayStr;

                return (
                  <View key={dateStr} style={styles.calendarCell}>
                    <View
                      style={[
                        styles.dayCircle,
                        isClean && styles.dayCircleClean,
                        isSlip && styles.dayCircleSlip,
                        isTodayDate && !isClean && styles.dayCircleToday
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayNumberText,
                          isClean && styles.dayNumberTextClean,
                          isSlip && styles.dayNumberTextSlip
                        ]}
                      >
                        {dayNum}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.tabsRow}>
            {(['history', 'triggers', 'edit'] as const).map((tab) => {
              const isSelected = activeTab === tab;
              const labels = { history: 'History', triggers: 'Triggers', edit: 'Edit' };
              return (
                <Pressable
                  key={tab}
                  style={[styles.tabButton, isSelected && styles.tabButtonActive]}
                  onPress={() => setActiveTab(tab)}
                >
                  <Text style={[styles.tabButtonText, isSelected && styles.tabButtonTextActive]}>
                    {labels[tab]}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {activeTab === 'history' && (
            <View style={styles.tabContent}>
              <Text style={styles.subSectionTitle}>Milestones Reached</Text>
              <View style={styles.historyList}>
                {[3, 7, 14, 30].map((m) => {
                  const isEarned = reset.earnedMilestones.includes(m);
                  return (
                    <View key={m} style={styles.historyItem}>
                      <View style={[styles.historyIconWrap, isEarned && styles.historyIconWrapEarned]}>
                        <Sprout size={16} color={isEarned ? Palette.warmApricot : Palette.obsidianTextSubtle} />
                      </View>
                      <View style={styles.historyItemContent}>
                        <Text style={[styles.historyItemTitle, !isEarned && { color: Palette.obsidianTextMuted }]}>
                          {m} Days Milestone
                        </Text>
                        <Text style={styles.historyItemDate}>
                          {isEarned ? 'Earned & saved in Jar' : 'Upcoming'}
                        </Text>
                      </View>
                      {isEarned && <Check size={16} color={Palette.warmApricot} />}
                    </View>
                  );
                })}
              </View>

              <Text style={[styles.subSectionTitle, { marginTop: 20 }]}>Past Slips</Text>
              {reset.slips.length === 0 ? (
                <Text style={styles.emptyNote}>No slips recorded. Clean and steady.</Text>
              ) : (
                <View style={styles.historyList}>
                  {reset.slips.map((slip) => (
                    <View key={slip.id} style={styles.historyItem}>
                      <View style={styles.slipDot} />
                      <View style={styles.historyItemContent}>
                        <Text style={styles.historyItemTitle}>Trigger: {slip.trigger}</Text>
                        <Text style={styles.historyItemDate}>{slip.date}</Text>
                        {Boolean(slip.note) && (
                          <Text style={styles.historyItemNote}>"{slip.note}"</Text>
                        )}
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {activeTab === 'triggers' && (
            <View style={styles.tabContent}>
              <Text style={styles.subSectionTitle}>Slip Triggers Summary</Text>
              {reset.slips.length === 0 ? (
                <Text style={styles.emptyNote}>No triggers observed yet.</Text>
              ) : (
                <View style={styles.historyList}>
                  {reset.slips.map((slip) => (
                    <View key={slip.id} style={styles.triggerBreakdownCard}>
                      <View style={styles.triggerCardTop}>
                        <Text style={styles.triggerBadge}>{slip.trigger}</Text>
                        <Text style={styles.triggerDate}>{slip.date}</Text>
                      </View>
                      {Boolean(slip.note) && (
                        <Text style={styles.triggerNoteText}>{slip.note}</Text>
                      )}
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {activeTab === 'edit' && (
            <View style={styles.tabContent}>
              <Text style={styles.fieldLabel}>GOAL BEHAVIOR</Text>
              <TextInput
                style={styles.inputField}
                value={editBehavior}
                onChangeText={setEditBehavior}
                placeholder="Behavior..."
                placeholderTextColor={Palette.obsidianTextSubtle}
              />

              <Text style={styles.fieldLabel}>TARGET DURATION (DAYS)</Text>
              <TextInput
                style={styles.inputField}
                value={editTargetDays}
                onChangeText={setEditTargetDays}
                keyboardType="numeric"
                placeholder="30"
                placeholderTextColor={Palette.obsidianTextSubtle}
              />

              <Text style={styles.fieldLabel}>WHY I STARTED</Text>
              <TextInput
                style={[styles.inputField, { minHeight: 80, textAlignVertical: 'top' }]}
                value={editWhy}
                onChangeText={setEditWhy}
                multiline
                placeholder="Reason..."
                placeholderTextColor={Palette.obsidianTextSubtle}
              />

              <Pressable
                style={styles.saveChangesBtn}
                onPress={handleSaveEdit}
                accessibilityLabel="Save Changes"
              >
                <Text style={styles.saveChangesBtnText}>
                  {savedSuccess ? 'Changes Saved' : 'Save Changes'}
                </Text>
              </Pressable>
            </View>
          )}

          <Pressable
            style={styles.endGoalBtn}
            onPress={handleEndGoalPress}
            accessibilityLabel="End Goal"
          >
            <Trash2 size={16} color={Palette.destructiveText} />
            <Text style={styles.endGoalText}>End Goal</Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.obsidianBg
  },
  navBar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start'
  },
  navTitle: {
    ...font('serif', '500'),
    fontSize: 16,
    color: Palette.obsidianText
  },
  navPlaceholder: {
    width: 40
  },
  scrollArea: {
    flex: 1
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40
  },
  headerInfo: {
    marginBottom: 18
  },
  goalTitle: {
    ...font('serif', '500'),
    fontSize: 23,
    color: Palette.obsidianText
  },
  goalSubtitle: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.obsidianTextMuted,
    marginTop: 4
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20
  },
  statCard: {
    flex: 1,
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center'
  },
  statNumber: {
    ...font('serif', '600'),
    fontSize: 18,
    color: Palette.obsidianText,
    marginBottom: 4
  },
  statLabel: {
    ...font('sans', '400'),
    fontSize: 11,
    color: Palette.obsidianTextMuted,
    textAlign: 'center'
  },
  calendarCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 16,
    marginBottom: 24
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  calendarMonthTitle: {
    ...font('serif', '500'),
    fontSize: 15,
    color: Palette.obsidianText
  },
  weekdaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10
  },
  weekdayText: {
    ...font('sans', '500'),
    fontSize: 11,
    color: Palette.obsidianTextSubtle,
    width: 34,
    textAlign: 'center'
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  calendarCell: {
    width: '14.28%',
    height: 38,
    justifyContent: 'center',
    alignItems: 'center'
  },
  dayCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center'
  },
  dayCircleClean: {
    backgroundColor: Palette.warmApricot
  },
  dayCircleSlip: {
    borderWidth: 1.5,
    borderColor: Palette.destructiveText,
    backgroundColor: 'rgba(224, 109, 94, 0.12)'
  },
  dayCircleToday: {
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.3)'
  },
  dayNumberText: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianText
  },
  dayNumberTextClean: {
    ...font('sans', '600'),
    color: Palette.obsidianBg
  },
  dayNumberTextSlip: {
    color: Palette.destructiveText
  },
  tabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 18
  },
  tabButton: {
    paddingVertical: 10,
    marginRight: 24,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent'
  },
  tabButtonActive: {
    borderBottomColor: Palette.warmApricot
  },
  tabButtonText: {
    ...font('sans', '400'),
    fontSize: 13.5,
    color: Palette.obsidianTextMuted
  },
  tabButtonTextActive: {
    ...font('sans', '500'),
    color: Palette.obsidianText
  },
  tabContent: {
    marginBottom: 24
  },
  subSectionTitle: {
    ...font('sans', '500'),
    fontSize: 12,
    color: Palette.obsidianTextMuted,
    letterSpacing: 0.5,
    marginBottom: 10
  },
  historyList: {
    gap: 8
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    padding: 12,
    gap: 12
  },
  historyIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Palette.obsidianSurfaceSubtle,
    justifyContent: 'center',
    alignItems: 'center'
  },
  historyIconWrapEarned: {
    backgroundColor: 'rgba(212, 163, 115, 0.15)'
  },
  historyItemContent: {
    flex: 1
  },
  historyItemTitle: {
    ...font('serif', '500'),
    fontSize: 13.5,
    color: Palette.obsidianText
  },
  historyItemDate: {
    ...font('sans', '400'),
    fontSize: 11.5,
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  historyItemNote: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianTextSubtle,
    marginTop: 3,
    fontStyle: 'italic'
  },
  slipDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Palette.destructiveText
  },
  emptyNote: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.obsidianTextSubtle,
    fontStyle: 'italic'
  },
  triggerBreakdownCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    padding: 12
  },
  triggerCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  triggerBadge: {
    ...font('sans', '500'),
    fontSize: 12.5,
    color: Palette.warmApricot
  },
  triggerDate: {
    ...font('sans', '400'),
    fontSize: 11.5,
    color: Palette.obsidianTextSubtle
  },
  triggerNoteText: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianTextMuted,
    marginTop: 6
  },
  fieldLabel: {
    ...font('sans', '500'),
    fontSize: 11,
    color: Palette.obsidianTextMuted,
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 12
  },
  inputField: {
    ...font('sans', '400'),
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: Palette.obsidianText
  },
  saveChangesBtn: {
    height: 46,
    borderRadius: 23,
    backgroundColor: Palette.obsidianText,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18
  },
  saveChangesBtnText: {
    ...font('sans', '600'),
    fontSize: 14,
    color: Palette.obsidianBg
  },
  endGoalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
    marginTop: 8
  },
  endGoalText: {
    ...font('sans', '500'),
    fontSize: 14,
    color: Palette.destructiveText
  }
});

