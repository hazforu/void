import React, { useState, useMemo, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RotateCcw, X, Sprout, ChevronRight } from 'lucide-react-native';
import { useGardenStore } from '@/constants/GardenStore';
import { GardenDiscoveryItem } from '@/services/garden/deriveGarden';
import { getTreeStageForDays } from '@/services/garden/growthRules';
import { getTasksState } from '@/constants/TasksStore';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';

import { GardenHeader } from '@/components/grow/GardenHeader';
import { GardenScene } from '@/components/grow/GardenScene';
import { PathPill, DiaryPill } from '@/components/grow/GardenPill';
import { PathScene } from '@/components/grow/Path/PathScene';
import { CollectionGrid } from '@/components/grow/Collection/CollectionGrid';
import { DiaryBook } from '@/components/grow/Diary/DiaryBook';

import { AtmosphereSheet } from '@/components/grow/sheets/AtmosphereSheet';
import { HowGardenGrowsSheet } from '@/components/grow/sheets/HowGardenGrowsSheet';
import { GardenItemSheet } from '@/components/grow/sheets/GardenItemSheet';

type GrowView = 'main' | 'path' | 'diary' | 'collection';

export default function GardenScreen() {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const calculatedHeroHeight = Math.max(340, Math.round(windowHeight - insets.top - insets.bottom - 380));
  const {
    derived,
    atmosphere,
    autoAtmosphere,
    newDiscovery,
    setAtmosphere,
    setAutoAtmosphere,
    dismissDiscovery
  } = useGardenStore();

  const [currentView, setCurrentView] = useState<GrowView>('main');
  const [atmosphereSheetVisible, setAtmosphereSheetVisible] = useState(false);
  const [howGrowsSheetVisible, setHowGrowsSheetVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<GardenDiscoveryItem | null>(null);
  const [isNewDiscovery, setIsNewDiscovery] = useState(false);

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

  const effectiveDiscoveries = useMemo(() => {
    if (!isReplaying) return derived.unlockedDiscoveries;
    const targetDateKey = derived.pathDays[replayDay - 1]?.dateKey;
    if (!targetDateKey) return derived.unlockedDiscoveries;
    return derived.unlockedDiscoveries.filter((d) => d.unlockedAt <= targetDateKey);
  }, [isReplaying, replayDay, derived.unlockedDiscoveries, derived.pathDays]);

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

  useEffect(() => {
    if (newDiscovery) {
      setSelectedItem(newDiscovery);
      setIsNewDiscovery(true);
      dismissDiscovery(newDiscovery.id);
    }
  }, [newDiscovery, dismissDiscovery]);

  const handleSelectElement = (elementId: string) => {
    const found = derived.unlockedDiscoveries.find((d) => d.id === elementId);
    if (found) {
      setSelectedItem(found);
      setIsNewDiscovery(false);
    } else {
      const habitFlower = derived.habitFlowers.find(
        (hf) => `flower_${hf.flowerType}` === elementId || hf.habitId === elementId
      );
      setSelectedItem({
        id: elementId,
        title: habitFlower
          ? `${habitFlower.habitName}${habitFlower.isPaused ? ' (Resting)' : ''}`
          : elementId === 'tree'
          ? effectiveStageName
          : 'Garden Blossom',
        category: 'flower',
        isUnlocked: true,
        unlockedAt: habitFlower?.isPaused ? 'Resting in your garden' : 'Growing with you',
        story: habitFlower?.isPaused
          ? 'This habit is currently resting. Its blossom remains peacefully in your soil.'
          : effectiveStageInfo.currentStage.subtitle,
        unlockRequirement: 'Living in your garden',
        iconName: elementId
      });
      setIsNewDiscovery(false);
    }
  };

  return (
    <View style={styles.root}>
      {currentView === 'main' && (
        <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
          <GardenHeader
            atmosphere={atmosphere}
            onOpenAtmosphere={() => setAtmosphereSheetVisible(true)}
            onOpenCollection={() => setCurrentView('collection')}
          />

          <ScrollView
            style={styles.mainScrollView}
            contentContainerStyle={styles.mainScrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.heroCardWrapper, { minHeight: calculatedHeroHeight }]}>
              <GardenScene
                atmosphere={atmosphere}
                unlockedDiscoveries={effectiveDiscoveries}
                habitFlowers={effectiveHabitFlowers}
                stageIndex={effectiveStageInfo.stageIndex}
                daysGrown={effectiveDays}
                totalCompletedTasks={effectiveCompletedTasks}
                onSelectElement={handleSelectElement}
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

            <Pressable
              style={styles.stageLineCard}
              onPress={() => setHowGrowsSheetVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="View tree growth guide"
            >
              <View style={styles.stageLineLeft}>
                <Sprout size={16} color={Palette.warmApricot} strokeWidth={2} />
                <Text style={styles.stageLineTitle}>
                  {effectiveStageName} · Day {effectiveDays}
                </Text>
              </View>
              <View style={styles.stageLineRight}>
                <Text style={styles.stageLineSubtitle}>
                  {effectiveNextStage
                    ? `${effectiveDaysToNext}d to ${effectiveNextStage.name}`
                    : 'Flourishing'}
                </Text>
                <ChevronRight size={15} color={Palette.obsidianTextMuted} />
              </View>
            </Pressable>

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

      {currentView === 'collection' && (
        <CollectionGrid
          unlockedItems={derived.unlockedDiscoveries}
          lockedItems={derived.lockedDiscoveries}
          onBack={() => setCurrentView('main')}
          onSelectItem={(item) => setSelectedItem(item)}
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

      <GardenItemSheet
        item={selectedItem}
        visible={!!selectedItem}
        isNew={isNewDiscovery}
        onClose={() => {
          setSelectedItem(null);
          setIsNewDiscovery(false);
        }}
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
  stageLineCard: {
    marginHorizontal: 20,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(32, 26, 22, 0.65)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.2)'
  },
  stageLineLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  stageLineTitle: {
    ...font('sans', '600'),
    fontSize: 13.5,
    color: Palette.obsidianText
  },
  stageLineRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  stageLineSubtitle: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianTextMuted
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
