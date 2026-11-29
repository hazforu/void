import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  Animated,
  Easing,
  Platform,
  AccessibilityInfo,
  useWindowDimensions
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import {
  ChevronLeft,
  ArrowUp,
  ArrowDown,
  List,
  Compass,
  Sprout
} from 'lucide-react-native';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { useSettings } from '@/constants/SettingsStore';
import { DayActivity } from '@/services/garden/activityAdapter';
import { formatLocalDate } from '@/utils/date';
import { PathDaySheet } from './PathDaySheet';
import { generatePathWorld } from './pathWorldGenerator';

interface PathSceneProps {
  days: DayActivity[];
  latestDayNumber: number;
  onBack: () => void;
}

const CHUNK_ASSETS: Record<string, any> = {
  path1: require('@/assets/grow/path/path_1.webp'),
  path2: require('@/assets/grow/path/path_2.webp'),
  path3: require('@/assets/grow/path/path_3.webp'),
  path1Base: require('@/assets/grow/path/path_1_base.webp'),
  path2Base: require('@/assets/grow/path/path_2_base.webp'),
  path3Base: require('@/assets/grow/path/path_3_base.webp')
};

const MARKER_ASSETS: Record<string, any> = {
  stoneA: require('@/assets/grow/path/stone_marker_a.webp'),
  stoneB: require('@/assets/grow/path/stone_marker_b.webp'),
  milestoneStone: require('@/assets/grow/path/milestone_stone.webp')
};

export function PathScene({ days, latestDayNumber, onBack }: PathSceneProps) {
  const insets = useSafeAreaInsets();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const canvasWidth = Math.min(windowWidth, 480);

  const scrollRef = useRef<any>(null);
  const currentScrollYRef = useRef(0);
  const [selectedDay, setSelectedDay] = useState<DayActivity | null>(null);
  const [isListView, setIsListView] = useState(false);

  const [todayVisible, setTodayVisible] = useState(false);
  const [todayDirection, setTodayDirection] = useState<'up' | 'down'>('up');
  const todayVisibleRef = useRef(false);
  const todayDirectionRef = useRef<'up' | 'down'>('up');

  const todayAnim = useRef(new Animated.Value(0)).current;
  const arrowAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const { reducedMotion: appReducedMotion } = useSettings();
  const [osReducedMotion, setOsReducedMotion] = useState(false);
  const effectiveReducedMotion = appReducedMotion || osReducedMotion;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setOsReducedMotion).catch(() => {});
  }, []);

  useEffect(() => {
    if (effectiveReducedMotion) {
      pulseAnim.setValue(0);
      return;
    }
    const loopGlow = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== 'web'
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== 'web'
        })
      ])
    );
    loopGlow.start();
    return () => loopGlow.stop();
  }, [effectiveReducedMotion]);

  const world = useMemo(
    () => generatePathWorld(days.length, latestDayNumber, canvasWidth, windowHeight),
    [days.length, latestDayNumber, canvasWidth, windowHeight]
  );

  const overlayHeightAnim = useRef(new Animated.Value(world.overlayHeight)).current;
  const prevDayRef = useRef(latestDayNumber);
  const prevTotalHeightRef = useRef(world.totalHeight);

  useEffect(() => {
    if (prevDayRef.current !== latestDayNumber && !effectiveReducedMotion) {
      Animated.timing(overlayHeightAnim, {
        toValue: world.overlayHeight,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false
      }).start();
      prevDayRef.current = latestDayNumber;
    } else {
      overlayHeightAnim.setValue(world.overlayHeight);
      prevDayRef.current = latestDayNumber;
    }
  }, [world.overlayHeight, latestDayNumber, effectiveReducedMotion]);

  useEffect(() => {
    if (prevTotalHeightRef.current > 0 && world.totalHeight !== prevTotalHeightRef.current) {
      const delta = world.totalHeight - prevTotalHeightRef.current;
      if (delta > 0 && scrollRef.current && currentScrollYRef.current > 0) {
        scrollRef.current.scrollTo({
          y: currentScrollYRef.current + delta,
          animated: false
        });
      }
    }
    prevTotalHeightRef.current = world.totalHeight;
  }, [world.totalHeight]);

  const scrollToToday = (animated: boolean = true) => {
    const currentMarker = world.markers.find((m) => m.isCurrent);
    if (currentMarker && scrollRef.current) {
      const targetY = Math.max(
        0,
        Math.min(world.totalHeight - windowHeight, currentMarker.y - windowHeight * 0.58)
      );
      scrollRef.current.scrollTo({
        y: targetY,
        animated: animated && !effectiveReducedMotion
      });
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      scrollToToday(false);
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  const handleSelectDayNumber = (dayNum: number) => {
    const found = days.find((d) => d.dayNumber === dayNum);
    if (found) {
      setSelectedDay(found);
    } else {
      setSelectedDay({
        dayNumber: dayNum,
        dateKey: formatLocalDate(new Date()),
        dateLabel: `Day ${dayNum}`,
        tasksDone: 0,
        habitsChecked: 0,
        journalWritten: false,
        urgesResisted: 0,
        dayTitle: 'Quiet Day',
        reflectionQuote: 'Every step planted deeply in earth becomes growth.'
      });
    }
  };

  const haloScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.28]
  });

  const haloOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 0.85]
  });

  const displayDaysDescending = [...days].sort((a, b) => b.dayNumber - a.dayNumber);

  return (
    <View style={styles.root}>
      <View style={[styles.topHeader, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerLeftGroup}>
            <Pressable
              style={styles.backBtn}
              onPress={onBack}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              accessibilityLabel="Back to Grow"
              accessibilityRole="button"
            >
              <ChevronLeft size={20} color="#FAF5EE" />
            </Pressable>

            <View style={styles.headerTitleWrap}>
              <Text style={styles.headerTitle}>Your Path</Text>
              <Text style={styles.headerSubtitle}>A little progress, every day.</Text>
            </View>
          </View>

          <Pressable
            style={styles.iconCircleBtn}
            onPress={() => setIsListView(!isListView)}
            accessibilityLabel="Toggle list view"
            accessibilityRole="button"
          >
            {isListView ? (
              <Compass size={17} color={Palette.warmApricot} />
            ) : (
              <List size={17} color="#A89E96" />
            )}
          </Pressable>
        </View>
      </View>

      {isListView ? (
        <ScrollView
          contentContainerStyle={[
            styles.listContainer,
            { paddingTop: 16, paddingBottom: insets.bottom + 40 }
          ]}
          showsVerticalScrollIndicator={false}
        >
          {displayDaysDescending.map((day) => (
            <Pressable
              key={day.dayNumber}
              style={[
                styles.listCard,
                day.dayNumber === latestDayNumber && styles.listCardCurrent
              ]}
              onPress={() => setSelectedDay(day)}
            >
              <View style={styles.listCardLeft}>
                <View
                  style={[
                    styles.listNodeCircle,
                    day.dayNumber === latestDayNumber && styles.listNodeCurrentCircle
                  ]}
                >
                  <Text
                    style={[
                      styles.listNodeNumber,
                      day.dayNumber === latestDayNumber && styles.listNodeCurrentNumber
                    ]}
                  >
                    {day.dayNumber}
                  </Text>
                </View>

                <View>
                  <Text style={styles.listCardTitle}>
                    Day {day.dayNumber} · {day.dayTitle}
                  </Text>
                  <Text style={styles.listCardDate}>{day.dateLabel}</Text>
                </View>
              </View>

              <Text style={styles.listCardAction}>View</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.mapArea}>
          <ScrollView
            ref={scrollRef}
            style={styles.mapScrollView}
            contentContainerStyle={[
              styles.mapScrollContent,
              {
                width: canvasWidth,
                height: world.totalHeight
              }
            ]}
            onScroll={(e) => {
              const scrollY = e.nativeEvent.contentOffset.y;
              currentScrollYRef.current = scrollY;
              const currentMarker = world.markers.find((m) => m.isCurrent);
              if (currentMarker) {
                const nodeY = currentMarker.y;
                const isAbove = nodeY < scrollY + 40;
                const isBelow = nodeY > scrollY + windowHeight - 40;
                const isOffscreen = isAbove || isBelow;

                if (isOffscreen !== todayVisibleRef.current) {
                  todayVisibleRef.current = isOffscreen;
                  setTodayVisible(isOffscreen);
                  if (effectiveReducedMotion) {
                    todayAnim.setValue(isOffscreen ? 1 : 0);
                  } else {
                    Animated.timing(todayAnim, {
                      toValue: isOffscreen ? 1 : 0,
                      duration: 200,
                      easing: Easing.out(Easing.ease),
                      useNativeDriver: Platform.OS !== 'web'
                    }).start();
                  }
                }

                if (isOffscreen) {
                  const nextDirection = isAbove ? 'up' : 'down';
                  if (nextDirection !== todayDirectionRef.current) {
                    todayDirectionRef.current = nextDirection;
                    setTodayDirection(nextDirection);
                    if (effectiveReducedMotion) {
                      arrowAnim.setValue(1);
                    } else {
                      Animated.sequence([
                        Animated.timing(arrowAnim, {
                          toValue: 0,
                          duration: 75,
                          useNativeDriver: Platform.OS !== 'web'
                        }),
                        Animated.timing(arrowAnim, {
                          toValue: 1,
                          duration: 75,
                          useNativeDriver: Platform.OS !== 'web'
                        })
                      ]).start();
                    }
                  }
                }
              }
            }}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
          >
            {world.chunks.map((chunk, idx) => {
              if (chunk.isPartial) {
                return (
                  <View
                    key={chunk.id}
                    style={[
                      styles.partialChunkContainer,
                      {
                        top: chunk.top,
                        height: chunk.height,
                        width: chunk.width,
                        zIndex: idx + 1
                      }
                    ]}
                  >
                    <Image
                      source={CHUNK_ASSETS[chunk.chunkKey]}
                      style={[
                        styles.partialChunkImage,
                        {
                          height: chunk.fullHeight,
                          width: chunk.width,
                          transform: chunk.isFlipped ? [{ scaleX: -1 }] : undefined
                        }
                      ]}
                      resizeMode="cover"
                    />
                  </View>
                );
              }

              return (
                <Image
                  key={chunk.id}
                  source={CHUNK_ASSETS[chunk.chunkKey]}
                  style={[
                    styles.chunkImage,
                    {
                      top: chunk.top,
                      height: chunk.height,
                      width: chunk.width,
                      zIndex: idx + 1,
                      transform: chunk.isFlipped ? [{ scaleX: -1 }] : undefined
                    }
                  ]}
                  resizeMode="cover"
                />
              );
            })}

            <Animated.View
              style={[
                styles.dimOverlay,
                {
                  width: canvasWidth,
                  height: overlayHeightAnim,
                  zIndex: 25
                }
              ]}
              pointerEvents="none"
            >
              <Svg
                style={StyleSheet.absoluteFill}
                width={canvasWidth}
                height="100%"
              >
                <Defs>
                  <LinearGradient id="dimGradient" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor="#201E0A" stopOpacity="1" />
                    <Stop offset="0.25" stopColor="#201E0A" stopOpacity="0.88" />
                    <Stop offset="0.60" stopColor="#201E0A" stopOpacity="0.65" />
                    <Stop offset="0.90" stopColor="#201E0A" stopOpacity="0.25" />
                    <Stop offset="1" stopColor="#201E0A" stopOpacity="0" />
                  </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width={canvasWidth} height="100%" fill="url(#dimGradient)" />
              </Svg>
            </Animated.View>

            <Svg
              style={StyleSheet.absoluteFill}
              width={canvasWidth}
              height={world.totalHeight}
              pointerEvents="none"
            >
              <Path
                d={world.trailPathString}
                stroke="#FCE8B3"
                strokeWidth={2}
                fill="none"
                strokeLinecap="round"
                strokeDasharray="3, 14"
                opacity={0.35}
              />
            </Svg>

            {world.markers.map((marker) => {
              const isMilestoneOrCurrent = marker.isMilestone || marker.isCurrent;
              const assetSource = isMilestoneOrCurrent
                ? MARKER_ASSETS.milestoneStone
                : marker.markerType === 'stoneA'
                ? MARKER_ASSETS.stoneA
                : MARKER_ASSETS.stoneB;

              const markerW = isMilestoneOrCurrent ? 66 : 56;
              const markerH = isMilestoneOrCurrent ? 112 : 92;

              return (
                <Pressable
                  key={`marker_${marker.dayNumber}`}
                  style={[
                    styles.markerContainer,
                    {
                      left: marker.x - markerW / 2,
                      top: marker.y - markerH / 2,
                      width: markerW,
                      height: markerH,
                      zIndex: marker.isCurrent ? 100 : 30 + marker.dayNumber
                    }
                  ]}
                  onPress={() => handleSelectDayNumber(marker.dayNumber)}
                  hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                  accessibilityRole="button"
                  accessibilityLabel={`Day ${marker.dayNumber}`}
                >
                  {marker.isCurrent && (
                    <>
                      <Animated.View
                        style={[
                          styles.haloGlow,
                          {
                            transform: [{ scale: haloScale }],
                            opacity: haloOpacity
                          }
                        ]}
                        pointerEvents="none"
                      />
                      <View style={styles.youAreHereTooltip} pointerEvents="none">
                        <Text style={styles.youAreHereText}>YOU ARE HERE</Text>
                      </View>
                    </>
                  )}

                  <Image
                    source={assetSource}
                    style={styles.markerBaseImage}
                    resizeMode="contain"
                  />

                  <View
                    style={[
                      styles.markerTextOverlay,
                      isMilestoneOrCurrent && styles.markerTextOverlayMilestone
                    ]}
                  >
                    {marker.isCurrent && (
                      <Sprout
                        size={12}
                        color="#FCE8B3"
                        strokeWidth={2.4}
                        style={styles.currentCrestIcon}
                      />
                    )}
                    <Text
                      style={[
                        styles.markerDayText,
                        marker.isCurrent && styles.markerDayTextCurrent
                      ]}
                    >
                      {marker.dayNumber}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>

          <Animated.View
            style={[
              styles.todayFloatingWrapper,
              {
                opacity: todayAnim,
                transform: [
                  {
                    scale: todayAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.85, 1]
                    })
                  }
                ]
              }
            ]}
            pointerEvents={todayVisible ? 'auto' : 'none'}
          >
            <Pressable
              style={styles.todayFloatingBtn}
              onPress={() => {
                if (Platform.OS !== 'web') {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                }
                scrollToToday(true);
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityLabel="Scroll to today"
              accessibilityRole="button"
            >
              <Animated.View style={{ opacity: arrowAnim }}>
                {todayDirection === 'up' ? (
                  <ArrowUp size={15} color="#1C1510" strokeWidth={2.4} />
                ) : (
                  <ArrowDown size={15} color="#1C1510" strokeWidth={2.4} />
                )}
              </Animated.View>
              <Text style={styles.todayFloatingText}>Today</Text>
            </Pressable>
          </Animated.View>
        </View>
      )}

      <PathDaySheet
        day={selectedDay}
        visible={!!selectedDay}
        onClose={() => setSelectedDay(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#201E0A'
  },
  topHeader: {
    backgroundColor: '#0D0A08',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212, 163, 115, 0.16)',
    paddingHorizontal: 20,
    paddingBottom: 12,
    zIndex: 50
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  headerLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1
  },
  headerTitleWrap: {
    flex: 1
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(38, 28, 22, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)'
  },
  headerTitle: {
    ...font('serif', '600'),
    fontSize: 22,
    color: '#FAF5EE',
    lineHeight: 26
  },
  headerSubtitle: {
    ...font('sans', '400'),
    fontSize: 13,
    color: '#A89E96',
    marginTop: 2
  },
  iconCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(38, 28, 22, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.2)',
    marginLeft: 12
  },
  mapArea: {
    flex: 1,
    position: 'relative'
  },
  mapScrollView: {
    flex: 1,
    backgroundColor: '#201E0A'
  },
  mapScrollContent: {
    alignSelf: 'center',
    position: 'relative',
    backgroundColor: '#201E0A'
  },
  chunkImage: {
    position: 'absolute',
    left: 0
  },
  partialChunkContainer: {
    position: 'absolute',
    left: 0,
    overflow: 'hidden'
  },
  partialChunkImage: {
    position: 'absolute',
    bottom: 0,
    left: 0
  },
  dimOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden'
  },
  markerContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center'
  },
  markerBaseImage: {
    width: '100%',
    height: '100%'
  },
  markerTextOverlay: {
    position: 'absolute',
    top: '52%',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center'
  },
  markerTextOverlayMilestone: {
    top: '44%'
  },
  currentCrestIcon: {
    marginBottom: 1
  },
  markerDayText: {
    ...font('serif', '700'),
    fontSize: 13.5,
    color: '#FAF5EE',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3
  },
  markerDayTextCurrent: {
    color: '#FFF2C6',
    fontSize: 14.5
  },
  haloGlow: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(246, 201, 142, 0.28)',
    zIndex: 1
  },
  youAreHereTooltip: {
    position: 'absolute',
    top: -22,
    backgroundColor: '#EBD2B0',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 3,
    elevation: 4,
    zIndex: 10
  },
  youAreHereText: {
    ...font('sans', '700'),
    fontSize: 8.5,
    color: '#1A140E',
    letterSpacing: 0.7
  },
  todayFloatingWrapper: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    zIndex: 100
  },
  todayFloatingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#E8B982',
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 6
  },
  todayFloatingText: {
    ...font('sans', '600'),
    fontSize: 13.5,
    color: '#1C1510'
  },
  listContainer: {
    paddingHorizontal: 20
  },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(26, 20, 16, 0.85)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 10
  },
  listCardCurrent: {
    borderColor: Palette.warmApricot,
    backgroundColor: 'rgba(38, 28, 20, 0.95)'
  },
  listCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  listNodeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(54, 42, 34, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.35)'
  },
  listNodeCurrentCircle: {
    backgroundColor: Palette.warmApricot,
    borderColor: '#FFF2C6'
  },
  listNodeNumber: {
    ...font('sans', '600'),
    fontSize: 13,
    color: '#FAF5EE'
  },
  listNodeCurrentNumber: {
    color: '#1C1510'
  },
  listCardTitle: {
    ...font('serif', '500'),
    fontSize: 15,
    color: '#FAF5EE'
  },
  listCardDate: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  listCardAction: {
    ...font('sans', '500'),
    fontSize: 12.5,
    color: Palette.warmApricot
  }
});
