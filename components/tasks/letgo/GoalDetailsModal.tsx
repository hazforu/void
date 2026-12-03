import { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput
} from 'react-native';
import {
  ChevronLeft,
  ChevronRight,
  Trash2,
  Sprout,
  Check
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import {
  ResetJourney,
  formatLocalDate,
  getMilestonesForTarget
} from '@/constants/TasksStore';
import { PullableBottomSheet } from '@/components/PullableBottomSheet';
import { MotivationPhotoField } from './MotivationAnchor';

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
  const [activeTab, setActiveTab] = useState<DetailsTab>('history');
  const [showEndConfirm, setShowEndConfirm] = useState(false);

  const today = new Date();
  const [calendarYear, setCalendarYear] = useState(today.getFullYear());
  const [calendarMonth, setCalendarMonth] = useState(today.getMonth());

  const [editBehavior, setEditBehavior] = useState(reset.behavior);
  const [editTargetDays, setEditTargetDays] = useState(String(reset.targetDays));
  const [editWhy, setEditWhy] = useState(reset.whyIStarted);
  const [editPhoto, setEditPhoto] = useState<string | undefined>(reset.motivationPhoto);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (visible) {
      setEditBehavior(reset.behavior);
      setEditTargetDays(String(reset.targetDays));
      setEditWhy(reset.whyIStarted);
      setEditPhoto(reset.motivationPhoto);
    }
  }, [visible, reset.behavior, reset.targetDays, reset.whyIStarted, reset.motivationPhoto]);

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
      whyIStarted: editWhy.trim(),
      motivationPhoto: editPhoto
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleEndGoalPress = () => {
    setShowEndConfirm(true);
  };

  const completedSet = new Set(reset.completedDays);
  const slipDateSet = new Set(reset.slips.map((s) => s.date));
  const todayStr = formatLocalDate(today);

  return (
    <PullableBottomSheet
      visible={visible}
      onClose={() => {
        setShowEndConfirm(false);
        onClose();
      }}
      avoidKeyboard
    >
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.sheetTitle}>Goal Details</Text>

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
            <Text style={styles.statLabel}>Total Clean</Text>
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
              {getMilestonesForTarget(reset.targetDays).map((m) => {
                const isEarned = (reset.earnedMilestones || []).includes(m);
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

            <MotivationPhotoField
              photo={editPhoto}
              onChange={setEditPhoto}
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

        {showEndConfirm ? (
          <View style={styles.confirmCard}>
            <Text style={styles.confirmTitle}>End Goal?</Text>
            <Text style={styles.confirmMessage}>
              Your past milestones and firefly memories will remain safely preserved.
            </Text>
            <View style={styles.confirmActions}>
              <Pressable
                style={styles.confirmKeepBtn}
                onPress={() => setShowEndConfirm(false)}
              >
                <Text style={styles.confirmKeepText}>Keep Goal</Text>
              </Pressable>
              <Pressable
                style={styles.confirmDeleteBtn}
                onPress={() => {
                  setShowEndConfirm(false);
                  onEndGoal();
                  onClose();
                }}
              >
                <Text style={styles.confirmDeleteText}>End Goal</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable
            style={styles.endGoalBtn}
            onPress={handleEndGoalPress}
            accessibilityLabel="End Goal"
          >
            <Trash2 size={16} color={Palette.destructiveText} />
            <Text style={styles.endGoalText}>End Goal</Text>
          </Pressable>
        )}
      </ScrollView>
    </PullableBottomSheet>
  );
}

const styles = StyleSheet.create({
  scrollArea: {
    flexGrow: 0,
    flexShrink: 1
  },
  scrollContent: {
    paddingTop: 4,
    paddingBottom: 24
  },
  sheetTitle: {
    ...font('serif', '500'),
    fontSize: 16,
    color: Palette.obsidianTextMuted,
    marginBottom: 8
  },
  headerInfo: {
    marginBottom: 16
  },
  goalTitle: {
    ...font('serif', '500'),
    fontSize: 22,
    color: Palette.obsidianText
  },
  goalSubtitle: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.obsidianTextMuted,
    marginTop: 3
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18
  },
  statCard: {
    flex: 1,
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center'
  },
  statNumber: {
    ...font('serif', '600'),
    fontSize: 16,
    color: Palette.obsidianText
  },
  statLabel: {
    ...font('sans', '400'),
    fontSize: 11,
    color: Palette.obsidianTextMuted,
    marginTop: 3
  },
  calendarCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 14,
    marginBottom: 18
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  calendarMonthTitle: {
    ...font('serif', '500'),
    fontSize: 15,
    color: Palette.obsidianText
  },
  weekdaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8
  },
  weekdayText: {
    ...font('sans', '400'),
    fontSize: 11,
    color: Palette.obsidianTextSubtle,
    width: 32,
    textAlign: 'center'
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  calendarCell: {
    width: `${100 / 7}%`,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 2
  },
  dayCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center'
  },
  dayCircleClean: {
    backgroundColor: 'rgba(212, 163, 115, 0.18)',
    borderWidth: 1,
    borderColor: Palette.warmApricot
  },
  dayCircleSlip: {
    backgroundColor: 'rgba(235, 138, 90, 0.18)',
    borderWidth: 1,
    borderColor: '#EB8A5A'
  },
  dayCircleToday: {
    borderWidth: 1,
    borderColor: Palette.obsidianBorder
  },
  dayNumberText: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianTextMuted
  },
  dayNumberTextClean: {
    color: Palette.warmApricot,
    fontWeight: '600'
  },
  dayNumberTextSlip: {
    color: '#EB8A5A',
    fontWeight: '600'
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 12,
    padding: 3,
    marginBottom: 16
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center'
  },
  tabButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)'
  },
  tabButtonText: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.obsidianTextMuted
  },
  tabButtonTextActive: {
    color: Palette.obsidianText,
    fontWeight: '600'
  },
  tabContent: {
    marginBottom: 16
  },
  subSectionTitle: {
    ...font('serif', '500'),
    fontSize: 15,
    color: Palette.obsidianText,
    marginBottom: 12
  },
  historyList: {
    gap: 8
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 12,
    padding: 12,
    gap: 12
  },
  historyIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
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
    ...font('sans', '500'),
    fontSize: 13,
    color: Palette.obsidianText
  },
  historyItemDate: {
    ...font('sans', '400'),
    fontSize: 11,
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  historyItemNote: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianTextSubtle,
    fontStyle: 'italic',
    marginTop: 4
  },
  slipDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#EB8A5A'
  },
  emptyNote: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.obsidianTextSubtle,
    fontStyle: 'italic',
    paddingVertical: 8
  },
  triggerBreakdownCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)'
  },
  triggerCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  triggerBadge: {
    ...font('sans', '600'),
    fontSize: 12.5,
    color: Palette.warmApricot
  },
  triggerDate: {
    ...font('sans', '400'),
    fontSize: 11,
    color: Palette.obsidianTextMuted
  },
  triggerNoteText: {
    ...font('sans', '400'),
    fontSize: 12.5,
    color: Palette.obsidianTextMuted,
    fontStyle: 'italic',
    marginTop: 6
  },
  fieldLabel: {
    ...font('sans', '600'),
    fontSize: 11,
    color: Palette.obsidianTextSubtle,
    letterSpacing: 0.5,
    marginBottom: 6,
    marginTop: 8
  },
  inputField: {
    ...font('sans', '400'),
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: Palette.obsidianText,
    marginBottom: 8
  },
  saveChangesBtn: {
    height: 46,
    borderRadius: 23,
    backgroundColor: Palette.ctaBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12
  },
  saveChangesBtnText: {
    ...font('sans', '600'),
    fontSize: 14,
    color: Palette.ctaText
  },
  endGoalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    marginTop: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)'
  },
  endGoalText: {
    ...font('sans', '600'),
    fontSize: 14,
    color: Palette.destructiveText
  },
  confirmCard: {
    marginTop: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#1B1511',
    borderWidth: 1,
    borderColor: 'rgba(200, 102, 88, 0.3)'
  },
  confirmTitle: {
    ...font('serif', '600'),
    fontSize: 17,
    color: Palette.obsidianText,
    marginBottom: 6
  },
  confirmMessage: {
    ...font('sans', '400'),
    fontSize: 13,
    lineHeight: 19,
    color: Palette.obsidianTextMuted,
    marginBottom: 14
  },
  confirmActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10
  },
  confirmKeepBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.06)'
  },
  confirmKeepText: {
    ...font('sans', '600'),
    fontSize: 13,
    color: '#D6CBC0'
  },
  confirmDeleteBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(200, 102, 88, 0.18)'
  },
  confirmDeleteText: {
    ...font('sans', '600'),
    fontSize: 13,
    color: Palette.destructiveText
  }
});

