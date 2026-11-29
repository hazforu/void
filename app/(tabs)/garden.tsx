import React, { useState, useMemo, useRef } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RotateCcw, X, Sprout } from 'lucide-react-native';
import { useGardenStore } from '@/constants/GardenStore';
import { getTreeStageForDays } from '@/services/garden/growthRules';
import { getTasksState, useTasksStore, formatLocalDate } from '@/constants/TasksStore';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';

import { GardenHeader } from '@/components/grow/GardenHeader';
import { GardenScene } from '@/components/grow/GardenScene';
import { PathPill, DiaryPill } from '@/components/grow/GardenPill';
import { PathScene } from '@/components/grow/Path/PathScene';
import { DiaryBook } from '@/components/grow/Diary/DiaryBook';

import { AtmosphereSheet } from '@/components/grow/sheets/AtmosphereSheet';
import { HowGardenGrowsSheet } from '@/components/grow/sheets/HowGardenGrowsSheet';

type GrowView = 'main' | 'path' | 'diary';

export default function GardenScreen() {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const calculatedHeroHeight = Math.max(340, Math.round(windowHeight - insets.top - insets.bottom - 380));

  const {
    derived,
    atmosphere,
    autoAtmosphere,
    setAtmosphere,
    setAutoAtmosphere
  } = useGardenStore();

  const { tasks, habits, fireflies } = useTasksStore();

  const [currentView, setCurrentView] = useState<GrowView>('main');
  const [atmosphereSheetVisible, setAtmosphereSheetVisible] = useState(false);
  const [howGrowsSheetVisible, setHowGrowsSheetVisible] = useState(false);

  const [isReplaying, setIsReplaying] = useState(false);
  const [replayDay, setReplayDay] = useState(1);
  const [sliderWidth, setSliderWidth] = useState(0);
  const trackPageXRef = useRef(0);

  const maxDays = Math.max(1, derived.daysGrown);
  const effectiveDays = isReplaying ? replayDay : derived.daysGrown;

  const effectiveStageInfo = useMemo(() => {
    return getTreeStageForDays(effectiveDays);
  }, [effectiveDays]);

  const effectiveStageName = effectiveStageInfo.currentStage.name;
  const effectiveNextStage = effectiveStageInfo.nextStage;
  const effectiveDaysToNext = effectiveStageInfo.daysToNext;

  const effectiveCompletedTasks = useMemo(() => {
    if (!isReplaying) return derived.summary.totalCompletedTasks;
    let count = 0;
    for (let i = 0; i < replayDay && i < derived.pathDays.length; i++) {
      count += derived.pathDays[i].tasksDone;
    }
    return count;
  }, [isReplaying, replayDay, derived.summary.totalCompletedTasks, derived.pathDays]);

  const effectiveHabitFlowers = useMemo(() => {
    if (!isReplaying) return derived.habitFlowers;
    const targetDateKey = derived.pathDays[replayDay - 1]?.dateKey;
    if (!targetDateKey) return derived.habitFlowers;
    const tasksState = getTasksState();
    return tasksState.habits.map((h) => {
      const pastDates = (h.completedDates || []).filter((d) => d <= targetDateKey);
      const checkIns = pastDates.length;
      let stage: 'seed' | 'sprout' | 'bud' | 'bloom' = 'seed';
      if (checkIns >= 21) stage = 'bloom';
      else if (checkIns >= 7) stage = 'bud';
      else if (checkIns >= 3) stage = 'sprout';

      const found = derived.habitFlowers.find((hf) => hf.habitId === h.id);
      return {
        habitId: h.id,
        habitName: h.name,
        stage,
        checkIns,
        flowerType: found?.flowerType || 'white',
        isPaused: Boolean(h.paused)
      };
    });
  }, [isReplaying, replayDay, derived.habitFlowers, derived.pathDays]);

  const todayKey = formatLocalDate(new Date());

  const tasksDoneToday = useMemo(() => {
    return tasks.filter((t) => {
      if (!t.completed) return false;
      const d = t.completedAt ? new Date(t.completedAt) : t.createdAt ? new Date(t.createdAt) : null;
      return d ? formatLocalDate(d) === todayKey : false;
    }).length;
  }, [tasks, todayKey]);

  const habitsDoneToday = useMemo(() => {
    return habits.filter((h) => (h.completedDates || []).includes(todayKey)).length;
  }, [habits, todayKey]);

  const todayStatusText = useMemo(() => {
    if (tasksDoneToday > 0 && habitsDoneToday > 0) {
      return `Today: ${tasksDoneToday} task${tasksDoneToday > 1 ? 's' : ''} watered it, ${habitsDoneToday} habit${habitsDoneToday > 1 ? 's' : ''} tended.`;
    }
    if (tasksDoneToday > 0) {
      return `Today: ${tasksDoneToday} task${tasksDoneToday > 1 ? 's' : ''} watered your garden.`;
    }
    if (habitsDoneToday > 0) {
      return `Today: ${habitsDoneToday} habit${habitsDoneToday > 1 ? 's' : ''} tended your garden.`;
    }
    return 'Nothing yet today. One small thing is enough.';
  }, [tasksDoneToday, habitsDoneToday]);

  const releasedFirefliesCount = useMemo(() => {
    return fireflies.filter((f) => f.released).length;
  }, [fireflies]);

  return (
    <View style={styles.root}>
      {currentView === 'main' && (
        <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
          <GardenHeader
            atmosphere={atmosphere}
            onOpenAtmosphere={() => setAtmosphereSheetVisible(true)}
            onOpenHowGrows={() => setHowGrowsSheetVisible(true)}
          />

          <ScrollView
            style={styles.mainScrollView}
            contentContainerStyle={styles.mainScrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.heroCardWrapper, { minHeight: calculatedHeroHeight }]}>
              <GardenScene
                atmosphere={atmosphere}
                habitFlowers={effectiveHabitFlowers}
                stageIndex={effectiveStageInfo.stageIndex}
                daysGrown={effectiveDays}
                totalCompletedTasks={effectiveCompletedTasks}
                cleanStreakDays={derived.summary.cleanStreakDays}
                urgesResistedCount={derived.summary.urgesResistedCount}
                releasedFirefliesCount={releasedFirefliesCount}
                firefliesCount={fireflies.length}
                cardHeight={calculatedHeroHeight}
              />

              <Pressable
                style={styles.replayToggleBtn}
                onPress={() => {
                  if (!isReplaying) {
                    setReplayDay(maxDays);
                    setIsReplaying(true);
                  } else {
                    setIsReplaying(false);
                  }
                }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel={isReplaying ? 'Exit replay' : 'Replay garden growth'}
              >
                {isReplaying ? (
                  <X size={14} color={Palette.warmApricot} strokeWidth={2.4} />
                ) : (
                  <RotateCcw size={14} color={Palette.warmApricot} strokeWidth={2.4} />
                )}
                <Text style={styles.replayToggleText}>
                  {isReplaying ? 'Exit' : 'Replay'}
                </Text>
              </Pressable>
            </View>

            {isReplaying && (
              <View style={styles.replayBarContainer}>
                <View style={styles.replayBarHeader}>
                  <Text style={styles.replayCurrentText}>
                    Day {replayDay} · {effectiveStageName}
                  </Text>
                  <Pressable
                    onPress={() => {
                      setReplayDay(maxDays);
                      setIsReplaying(false);
                    }}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Text style={styles.replayResetText}>Today</Text>
                  </Pressable>
                </View>

                <View
                  style={styles.sliderTrackTouchWrap}
                  onStartShouldSetResponder={() => true}
                  onMoveShouldSetResponder={() => true}
                  onResponderGrant={(e) => {
                    if (sliderWidth <= 0) return;
                    trackPageXRef.current = e.nativeEvent.pageX - e.nativeEvent.locationX;
                    const relX = Math.max(0, Math.min(sliderWidth, e.nativeEvent.pageX - trackPageXRef.current));
                    const ratio = relX / sliderWidth;
                    const picked = Math.max(1, Math.round(1 + ratio * (maxDays - 1)));
                    setReplayDay(picked);
                  }}
                  onResponderMove={(e) => {
                    if (sliderWidth <= 0) return;
                    const relX = Math.max(0, Math.min(sliderWidth, e.nativeEvent.pageX - trackPageXRef.current));
                    const ratio = relX / sliderWidth;
                    const picked = Math.max(1, Math.round(1 + ratio * (maxDays - 1)));
                    setReplayDay(picked);
                  }}
                  onLayout={(e) => setSliderWidth(e.nativeEvent.layout.width)}
                >
                  <View pointerEvents="none" style={styles.sliderTrackBg} />
                  <View
                    pointerEvents="none"
                    style={[
                      styles.sliderTrackFill,
                      {
                        width: maxDays <= 1 ? '100%' : `${Math.round(((replayDay - 1) / (maxDays - 1)) * 100)}%`
                      }
                    ]}
                  />
                  <View
                    pointerEvents="none"
                    style={[
                      styles.sliderThumb,
                      {
                        left: maxDays <= 1 ? 0 : `${Math.max(0, Math.min(94, Math.round(((replayDay - 1) / (maxDays - 1)) * 94)))}%`
                      }
                    ]}
                  />
                </View>

                <View style={styles.sliderLabelsRow}>
                  <Text style={styles.sliderBoundLabel}>Day 1</Text>
                  <Text style={styles.sliderBoundLabel}>Today ({maxDays}d)</Text>
                </View>
              </View>
            )}

            <View style={styles.gardenStatusBlock}>
              <View style={styles.gardenStageRow}>
                <View style={styles.gardenStageLeft}>
                  <Sprout size={14} color={Palette.warmApricot} strokeWidth={2.2} />
                  <Text style={styles.gardenStageTitle}>
                    {effectiveStageName} · Day {effectiveDays}
                  </Text>
                </View>
                <Text style={styles.gardenStageSubtitle}>
                  {effectiveNextStage
                    ? `${effectiveDaysToNext}d to ${effectiveNextStage.name}`
                    : 'Flourishing'}
                </Text>
              </View>

              <Text style={styles.gardenTodaySubtext}>
                {todayStatusText}
              </Text>
              {effectiveHabitFlowers.length > 6 && (
                <Text style={styles.gardenOverflowText}>
                  Showing 6 of {effectiveHabitFlowers.length} habits in garden.
                </Text>
              )}
            </View>

            {derived.summary.hasGapFollowedByReturn && (
              <Text style={styles.returnNoticeText}>
                You came back. The garden waited for you.
              </Text>
            )}

            <PathPill
              onPress={() => setCurrentView('path')}
              latestDayNumber={derived.latestDayNumber}
            />

            <DiaryPill
              onPress={() => setCurrentView('diary')}
              pagesCount={derived.summary.currentMonthDiaryPagesWritten}
            />
          </ScrollView>
        </View>
      )}

      {currentView === 'path' && (
        <PathScene
          days={derived.pathDays}
          latestDayNumber={derived.latestDayNumber}
          onBack={() => setCurrentView('main')}
        />
      )}

      {currentView === 'diary' && (
        <DiaryBook
          moments={derived.diaryMoments}
          onBack={() => setCurrentView('main')}
        />
      )}

      <AtmosphereSheet
        visible={atmosphereSheetVisible}
        currentAtmosphere={atmosphere}
        autoAtmosphere={autoAtmosphere}
        onSelectAtmosphere={(atmo) => setAtmosphere(atmo)}
        onToggleAuto={(val) => setAutoAtmosphere(val)}
        onClose={() => setAtmosphereSheetVisible(false)}
      />

      <HowGardenGrowsSheet
        visible={howGrowsSheetVisible}
        onClose={() => setHowGrowsSheetVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0A0806'
  },
  mainContainer: {
    flex: 1
  },
  mainScrollView: {
    flex: 1
  },
  mainScrollContent: {
    flexGrow: 1,
    paddingBottom: 24
  },
  heroCardWrapper: {
    flex: 1,
    minHeight: 400,
    marginBottom: 8,
    position: 'relative'
  },
  replayToggleBtn: {
    position: 'absolute',
    top: 14,
    right: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(28, 22, 18, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.35)',
    zIndex: 10
  },
  replayToggleText: {
    ...font('sans', '600'),
    fontSize: 12,
    color: Palette.warmApricot
  },
  replayBarContainer: {
    marginHorizontal: 20,
    marginBottom: 10,
    backgroundColor: 'rgba(28, 22, 18, 0.95)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.28)',
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  replayBarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10
  },
  replayCurrentText: {
    ...font('sans', '600'),
    fontSize: 13,
    color: '#FAF5EE'
  },
  replayResetText: {
    ...font('sans', '500'),
    fontSize: 12,
    color: Palette.warmApricot
  },
  sliderTrackTouchWrap: {
    height: 32,
    justifyContent: 'center',
    position: 'relative',
    width: '100%'
  },
  sliderTrackBg: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    width: '100%'
  },
  sliderTrackFill: {
    position: 'absolute',
    left: 0,
    height: 4,
    borderRadius: 2,
    backgroundColor: Palette.warmApricot
  },
  sliderThumb: {
    position: 'absolute',
    top: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Palette.warmApricot,
    borderWidth: 2,
    borderColor: '#1C1612',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2
  },
  sliderLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4
  },
  sliderBoundLabel: {
    ...font('sans', '400'),
    fontSize: 11,
    color: Palette.obsidianTextMuted
  },
  gardenStatusBlock: {
    marginHorizontal: 20,
    marginBottom: 2,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: 'rgba(28, 22, 18, 0.72)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.18)',
    gap: 4
  },
  gardenStageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  gardenStageLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7
  },
  gardenStageTitle: {
    ...font('sans', '600'),
    fontSize: 13,
    color: Palette.obsidianText,
    letterSpacing: -0.1
  },
  gardenStageSubtitle: {
    ...font('sans', '400'),
    fontSize: 11.5,
    color: Palette.obsidianTextMuted
  },
  gardenTodaySubtext: {
    ...font('sans', '400'),
    fontSize: 11.5,
    color: Palette.obsidianTextMuted,
    paddingLeft: 21,
    lineHeight: 16
  },
  gardenOverflowText: {
    ...font('sans', '400'),
    fontSize: 11.5,
    color: Palette.warmApricot,
    paddingLeft: 21,
    lineHeight: 16
  },
  returnNoticeText: {
    ...font('serif', '400'),
    fontSize: 12.5,
    fontStyle: 'italic',
    color: Palette.warmApricot,
    textAlign: 'center',
    marginHorizontal: 24,
    marginBottom: 10
  }
});
