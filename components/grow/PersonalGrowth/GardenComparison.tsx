


import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  LayoutChangeEvent,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Stop, Rect, Ellipse } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { ChevronLeft, Check, BookOpen, Flame, Sprout } from 'lucide-react-native';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { TREE_STAGES, getTreeStageForDays } from '@/services/garden/growthRules';

interface GardenComparisonProps {
  totalDays: number;
  currentMonthName: string;
  activeDaysCount: number;
  tasksFinishedCount: number;
  diaryPagesWrittenCount: number;
  showYouCameBackCard: boolean;
  onBack: () => void;
}

const PLANT_ASSETS: Record<string, any> = {
  seed: require('@/assets/illustration/diary/plant_seed.webp'),
  sprout: require('@/assets/illustration/diary/plant_sprout.webp'),
  sapling: require('@/assets/illustration/diary/plant_sapling.webp'),
  young_tree: require('@/assets/illustration/diary/plant_young.webp'),
  mature_tree: require('@/assets/illustration/diary/plant_mature.webp'),
  flourishing_tree: require('@/assets/illustration/diary/plant_flourishing.webp')
};

const GOLD = '#E9C48A';
const THUMB = 26;
const PLANT_BOX = 176;

interface Step {
  day: number;
  label: string;
}

export function GardenComparison({
  totalDays,
  currentMonthName,
  activeDaysCount,
  tasksFinishedCount,
  diaryPagesWrittenCount,
  showYouCameBackCard,
  onBack
}: GardenComparisonProps) {
  const insets = useSafeAreaInsets();


  const steps: Step[] = useMemo(() => {
    if (totalDays < 1) return [];
    const list: Step[] = TREE_STAGES.filter((t) => t.minDays <= totalDays).map((t) => ({
      day: t.minDays,
      label: String(t.minDays)
    }));
    const last = list[list.length - 1];
    if (!last || last.day !== totalDays) list.push({ day: totalDays, label: 'Today' });
    else last.label = 'Today';
    return list;
  }, [totalDays]);

  const [index, setIndex] = useState(Math.max(0, steps.length - 1));
  const indexRef = useRef(index);
  indexRef.current = index;

  useEffect(() => {
    setIndex(Math.max(0, steps.length - 1));
  }, [steps.length]);

  const hasGarden = steps.length > 0;
  const safeIndex = Math.min(index, Math.max(0, steps.length - 1));
  const selectedDay = hasGarden ? steps[safeIndex].day : 0;
  const stageInfo = getTreeStageForDays(selectedDay);
  const stage = stageInfo.currentStage;
  const stageIdx = stageInfo.stageIndex;


  const [shownStageId, setShownStageId] = useState(stage.id);
  const fade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (stage.id === shownStageId) return;
    Animated.timing(fade, {
      toValue: 0,
      duration: 120,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true
    }).start(() => {
      setShownStageId(stage.id);
      Animated.timing(fade, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      }).start();
    });
  }, [stage.id, shownStageId, fade]);

  const shownIdx = Math.max(
    0,
    TREE_STAGES.findIndex((t) => t.id === shownStageId)
  );
  const plantScale = 0.74 + shownIdx * 0.052;


  const [trackW, setTrackW] = useState(0);
  const trackWRef = useRef(0);
  const pos = useRef(new Animated.Value(0)).current;
  const dragging = useRef(false);
  const grabX = useRef(0);
  const stepsLenRef = useRef(steps.length);
  stepsLenRef.current = steps.length;

  const xFor = (i: number, w: number, n: number) => (n <= 1 ? 0 : (i / (n - 1)) * w);


  useEffect(() => {
    if (dragging.current || trackW === 0) return;
    Animated.spring(pos, {
      toValue: xFor(safeIndex, trackW, steps.length),
      friction: 8,
      tension: 90,
      useNativeDriver: false
    }).start();
  }, [safeIndex, trackW, steps.length, pos]);

  const tick = () => {
    if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => { });
  };

  const nearestIndex = (x: number) => {
    const n = stepsLenRef.current;
    const w = trackWRef.current;
    if (n <= 1 || w === 0) return 0;
    return Math.max(0, Math.min(n - 1, Math.round((x / w) * (n - 1))));
  };

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => stepsLenRef.current > 1,
        onMoveShouldSetPanResponder: () => stepsLenRef.current > 1,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          dragging.current = true;
          pos.stopAnimation();
          const x = Math.max(0, Math.min(trackWRef.current, e.nativeEvent.locationX - THUMB / 2));
          grabX.current = x;
          pos.setValue(x);
          const i = nearestIndex(x);
          if (i !== indexRef.current) {
            tick();
            setIndex(i);
          }
        },
        onPanResponderMove: (_, g) => {
          const x = Math.max(0, Math.min(trackWRef.current, grabX.current + g.dx));
          pos.setValue(x);
          const i = nearestIndex(x);
          if (i !== indexRef.current) {
            tick();
            setIndex(i);
          }
        },
        onPanResponderRelease: () => {
          dragging.current = false;
          Animated.spring(pos, {
            toValue: xFor(indexRef.current, trackWRef.current, stepsLenRef.current),
            friction: 8,
            tension: 90,
            useNativeDriver: false
          }).start();
        },
        onPanResponderTerminate: () => {
          dragging.current = false;
        }
      }),

    []
  );

  const onTrackLayout = (e: LayoutChangeEvent) => {
    const w = Math.max(0, e.nativeEvent.layout.width - THUMB);
    trackWRef.current = w;
    setTrackW(w);
  };


  const progressText =
    stageInfo.nextStage && selectedDay === totalDays && stageInfo.daysToNext > 0
      ? `${stageInfo.daysToNext} ${stageInfo.daysToNext === 1 ? 'day' : 'days'} until ${stageInfo.nextStage.name}`
      : null;

  const statTiles = [
    {
      key: 'days',
      value: activeDaysCount,
      label: activeDaysCount === 1 ? 'day showed up' : 'days showed up',
      icon: <Flame size={15} color={GOLD} strokeWidth={2} />
    },
    {
      key: 'tasks',
      value: tasksFinishedCount,
      label: tasksFinishedCount === 1 ? 'task finished' : 'tasks finished',
      icon: <Check size={15} color={GOLD} strokeWidth={2.4} />
    },
    {
      key: 'pages',
      value: diaryPagesWrittenCount,
      label: diaryPagesWrittenCount === 1 ? 'diary page' : 'diary pages',
      icon: <BookOpen size={15} color={GOLD} strokeWidth={2} />
    }
  ];

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.topHeader}>
        <Pressable
          style={styles.backBtn}
          onPress={onBack}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityLabel="Back to Sapling"
          accessibilityRole="button"
        >
          <ChevronLeft size={22} color="#FAF5EE" />
        </Pressable>
        <Text style={styles.headerTitle}>Personal Growth</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {}
        <View style={styles.heroCard}>
          <Text style={styles.eyebrow}>YOUR GARDEN OVER TIME</Text>

          <View style={styles.plantStage}>
            <Svg width={300} height={260} style={styles.glow} pointerEvents="none">
              <Defs>
                <RadialGradient id="glow" cx="50%" cy="52%" r="50%">
                  <Stop offset="0" stopColor={Palette.warmApricot} stopOpacity={0.2 + stageIdx * 0.04} />
                  <Stop offset="0.55" stopColor={Palette.warmApricot} stopOpacity={0.06} />
                  <Stop offset="1" stopColor={Palette.warmApricot} stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Rect x="0" y="0" width="300" height="260" fill="url(#glow)" />
            </Svg>

            <Svg width={170} height={34} style={styles.ground} pointerEvents="none">
              <Defs>
                <RadialGradient id="gnd" cx="50%" cy="50%" r="50%">
                  <Stop offset="0" stopColor="#000" stopOpacity={0.55} />
                  <Stop offset="1" stopColor="#000" stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Ellipse cx="85" cy="17" rx="85" ry="15" fill="url(#gnd)" />
            </Svg>

            <Animated.View
              style={{
                opacity: hasGarden ? fade : 0.35,
                transform: [
                  { scale: Animated.multiply(fade.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }), plantScale) }
                ]
              }}
            >
              <Image
                source={PLANT_ASSETS[hasGarden ? shownStageId : 'seed']}
                style={{ width: PLANT_BOX, height: PLANT_BOX }}
                resizeMode="contain"
              />
            </Animated.View>
          </View>

          {hasGarden ? (
            <>
              <Text style={styles.stageName}>{stage.name}</Text>
              <Text style={styles.stageMeta}>
                Day {selectedDay} <Text style={styles.metaDot}>·</Text> {stage.subtitle}
              </Text>
              {progressText && (
                <View style={styles.nextChip}>
                  <Sprout size={12} color={GOLD} strokeWidth={2.2} />
                  <Text style={styles.nextChipText}>{progressText}</Text>
                </View>
              )}
            </>
          ) : (
            <>
              <Text style={styles.stageName}>Not planted yet</Text>
              <Text style={styles.stageMeta}>Your garden begins with your first day.</Text>
            </>
          )}

          {steps.length > 1 && (
            <View style={styles.sliderBlock}>
              <View style={styles.sliderArea} {...pan.panHandlers}>
                <View style={styles.trackWrap} onLayout={onTrackLayout} pointerEvents="none">
                  <View style={styles.trackLine} />
                  <Animated.View style={[styles.trackFill, { width: pos }]} />

                  {steps.map((s, i) => (
                    <View
                      key={`${s.day}-${i}`}
                      style={[
                        styles.node,
                        { left: xFor(i, trackW, steps.length) + THUMB / 2 - 4 },
                        i <= safeIndex && styles.nodeOn
                      ]}
                    />
                  ))}

                  <Animated.View style={[styles.thumb, { transform: [{ translateX: pos }] }]}>
                    <View style={styles.thumbCore} />
                  </Animated.View>
                </View>
              </View>

              <View style={styles.labelsRow} pointerEvents="none">
                {steps.map((s, i) => (
                  <Text
                    key={`${s.day}-l-${i}`}
                    style={[
                      styles.stepLabel,
                      {
                        left: xFor(i, trackW, steps.length) + THUMB / 2 - 24,
                        color: i === safeIndex ? '#FAF5EE' : '#8A7E75'
                      }
                    ]}
                  >
                    {s.label}
                  </Text>
                ))}
              </View>

              <Text style={styles.hint}>Drag to replay your growth</Text>
            </View>
          )}
        </View>

        {}
        <View style={styles.sectionHead}>
          <Text style={styles.monthHeader}>{currentMonthName}</Text>
          <Text style={styles.monthCaption}>This month</Text>
        </View>

        {activeDaysCount === 0 ? (
          <View style={styles.waitingCard}>
            <Text style={styles.waitingText}>Your first page is waiting</Text>
          </View>
        ) : (
          <View style={styles.tilesRow}>
            {statTiles.map((t) => (
              <View key={t.key} style={styles.tile}>
                <View style={styles.tileIcon}>{t.icon}</View>
                <Text style={styles.tileValue}>{t.value}</Text>
                <Text style={styles.tileLabel}>{t.label}</Text>
              </View>
            ))}
          </View>
        )}

        {showYouCameBackCard && (
          <View style={styles.welcomingCard}>
            <View style={styles.welcomingIconCircle}>
              <Sprout size={16} color={Palette.warmApricot} />
            </View>
            <View style={styles.welcomingTextCol}>
              <Text style={styles.welcomingTitle}>You came back.</Text>
              <Text style={styles.welcomingBody}>Your garden was here when you returned.</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0806' },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(36, 28, 22, 0.65)'
  },
  headerTitle: { ...font('serif', '600'), fontSize: 20, color: Palette.obsidianText },
  headerPlaceholder: { width: 36 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 8 },


  heroCard: {
    backgroundColor: 'rgba(22, 17, 13, 0.9)',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(233, 196, 138, 0.18)',
    paddingTop: 20,
    paddingBottom: 22,
    paddingHorizontal: 20,
    alignItems: 'center',
    overflow: 'hidden'
  },
  eyebrow: {
    ...font('sans', '600'),
    fontSize: 10.5,
    letterSpacing: 1.6,
    color: '#8A7E75'
  },
  plantStage: {
    width: '100%',
    height: 230,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4
  },
  glow: { position: 'absolute' },
  ground: { position: 'absolute', bottom: 16 },
  stageName: {
    ...font('serif', '600'),
    fontSize: 28,
    color: '#FAF5EE',
    marginTop: 2
  },
  stageMeta: {
    ...font('sans', '400'),
    fontSize: 13.5,
    color: Palette.obsidianTextMuted,
    marginTop: 6,
    textAlign: 'center'
  },
  metaDot: { color: '#6B5F55' },
  nextChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(233, 196, 138, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(233, 196, 138, 0.22)'
  },
  nextChipText: { ...font('sans', '500'), fontSize: 12, color: GOLD },


  sliderBlock: { width: '100%', marginTop: 26 },
  sliderArea: { height: 44, justifyContent: 'center' },
  trackWrap: { height: THUMB, justifyContent: 'center' },
  trackLine: {
    position: 'absolute',
    left: THUMB / 2,
    right: THUMB / 2,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(180, 160, 140, 0.22)'
  },
  trackFill: {
    position: 'absolute',
    left: THUMB / 2,
    height: 3,
    borderRadius: 2,
    backgroundColor: Palette.warmApricot
  },
  node: {
    position: 'absolute',
    top: THUMB / 2 - 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3E3228',
    borderWidth: 1,
    borderColor: 'rgba(180, 160, 140, 0.35)'
  },
  nodeOn: { backgroundColor: Palette.warmApricot, borderColor: Palette.warmApricot },
  thumb: {
    position: 'absolute',
    left: 0,
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: 'rgba(233, 196, 138, 0.22)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  thumbCore: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FAF5EE',
    borderWidth: 3,
    borderColor: Palette.warmApricot
  },
  labelsRow: { height: 16, marginTop: 2 },
  stepLabel: {
    position: 'absolute',
    width: 48,
    textAlign: 'center',
    ...font('sans', '500'),
    fontSize: 11
  },
  hint: {
    ...font('sans', '500'),
    fontSize: 11,
    color: '#6B5F55',
    letterSpacing: 0.4,
    textAlign: 'center',
    marginTop: 14
  },


  sectionHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 28,
    marginBottom: 12,
    paddingHorizontal: 4
  },
  monthHeader: { ...font('serif', '600'), fontSize: 20, color: Palette.obsidianText },
  monthCaption: { ...font('sans', '500'), fontSize: 11.5, color: '#8A7E75', letterSpacing: 0.4 },
  tilesRow: { flexDirection: 'row', gap: 10 },
  tile: {
    flex: 1,
    backgroundColor: 'rgba(22, 17, 13, 0.9)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(233, 196, 138, 0.14)',
    paddingVertical: 16,
    paddingHorizontal: 12
  },
  tileIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(233, 196, 138, 0.1)',
    marginBottom: 12
  },
  tileValue: { ...font('serif', '600'), fontSize: 28, color: '#FAF5EE' },
  tileLabel: {
    ...font('sans', '400'),
    fontSize: 11.5,
    color: Palette.obsidianTextMuted,
    marginTop: 2,
    lineHeight: 15
  },
  waitingCard: {
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(233, 196, 138, 0.14)',
    backgroundColor: 'rgba(22, 17, 13, 0.9)'
  },
  waitingText: {
    ...font('serif', '400'),
    fontSize: 15,
    fontStyle: 'italic',
    color: '#A89E96',
    textAlign: 'center'
  },


  welcomingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(22, 17, 13, 0.9)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(233, 196, 138, 0.18)',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
    marginTop: 12
  },
  welcomingIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(246, 201, 142, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(246, 201, 142, 0.3)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  welcomingTextCol: { flex: 1 },
  welcomingTitle: { ...font('serif', '600'), fontSize: 15, color: Palette.obsidianText },
  welcomingBody: {
    ...font('sans', '400'),
    fontSize: 12.5,
    color: Palette.obsidianTextMuted,
    marginTop: 2
  }
});
