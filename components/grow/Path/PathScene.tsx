import { useState, useRef, useEffect, useMemo } from 'react';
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
  ArrowDown
} from 'lucide-react-native';
import { font } from '@/constants/Theme';
import { useSettings } from '@/constants/SettingsStore';
import { DayActivity } from '@/services/garden/activityAdapter';
import { formatLocalDate } from '@/utils/date';
import { PathDaySheet } from './PathDaySheet';
import { generatePathWorld, MarkerPoint } from './pathWorldGenerator';

interface PathSceneProps {
  days: DayActivity[];
  latestDayNumber: number;
  onBack: () => void;
}

const CHUNK_ASSETS: Record<string, any> = {
  path1: require('@/assets/grow/path/path_1.webp'),
  path2: require('@/assets/grow/path/path_2.webp'),
  path3: require('@/assets/grow/path/path_3.webp')
};

const MARKER_ASSETS: Record<MarkerPoint['markerType'], any> = {
  locked: require('@/assets/grow/path/stone_locked.webp'),
  current: require('@/assets/grow/path/stone_current.webp'),
  done: require('@/assets/grow/path/stone_done.webp')
};

export function PathScene({ days, latestDayNumber, onBack }: PathSceneProps) {
  const insets = useSafeAreaInsets();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const canvasWidth = Math.min(windowWidth, 480);

  const scrollRef = useRef<any>(null);
  const currentScrollYRef = useRef(0);
  const [selectedDay, setSelectedDay] = useState<DayActivity | null>(null);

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

  const activeDayNumbers = useMemo(() => {
    const set = new Set<number>();
    for (const d of days) {
      if (d.journalWritten || d.tasksDone > 0 || d.habitsChecked > 0 || d.urgesResisted > 0) {
        set.add(d.dayNumber);
      }
    }
    return set;
  }, [days]);

  const world = useMemo(
    () => generatePathWorld(activeDayNumbers, latestDayNumber, canvasWidth, windowHeight),
    [activeDayNumbers, latestDayNumber, canvasWidth, windowHeight]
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

  const fadeTo = (anim: Animated.Value, toValue: number, duration: number) => {
    if (effectiveReducedMotion) {
      anim.setValue(toValue);
      return;
    }
    Animated.timing(anim, {
      toValue,
      duration,
      easing: Easing.out(Easing.ease),
      useNativeDriver: Platform.OS !== 'web'
    }).start();
  };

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

  return (
    <View style={styles.root}>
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
              const isAbove = nodeY < scrollY + insets.top + 64;
              const isBelow = nodeY > scrollY + windowHeight - 40;
              const isOffscreen = isAbove || isBelow;

                if (isOffscreen !== todayVisibleRef.current) {
                  todayVisibleRef.current = isOffscreen;
                  setTodayVisible(isOffscreen);
                  fadeTo(todayAnim, isOffscreen ? 1 : 0, 200);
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
              if (chunk.isClipped) {
                return (
                  <View
                    key={chunk.id}
                    style={[
                      styles.clippedChunkContainer,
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
                        styles.clippedChunkImage,
                        {
                          top: chunk.imageOffsetTop,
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
              const markerW = marker.isCurrent ? 86 : marker.markerType === 'done' ? 78 : 70;
              const markerH = Math.round(markerW * (304 / 452));
              const assetSource = MARKER_ASSETS[marker.markerType];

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
                  hitSlop={{ top: 12, bottom: 14, left: 12, right: 12 }}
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
                        <Text style={styles.youAreHereText} numberOfLines={1}>YOU ARE HERE</Text>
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
                      styles.markerDayPill,
                      marker.markerType === 'current' && styles.markerDayPillCurrent,
                      marker.markerType === 'done' && styles.markerDayPillDone
                    ]}
                    pointerEvents="none"
                  >
                    <Text
                      style={[
                        styles.markerDayText,
                        marker.isCurrent && styles.markerDayTextCurrent
                      ]}
                    >
                      {marker.isCurrent ? `Day ${marker.dayNumber}` : marker.dayNumber}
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

      <View
        style={[styles.topHeader, { paddingTop: insets.top + 8 }]}
        pointerEvents="box-none"
      >
        <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width="100%" height="100%">
          <Defs>
            <LinearGradient id="pathHeaderScrim" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#090C07" stopOpacity="0.95" />
              <Stop offset="0.56" stopColor="#090C07" stopOpacity="0.74" />
              <Stop offset="1" stopColor="#090C07" stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#pathHeaderScrim)" />
        </Svg>

        <View style={styles.headerLeftGroup} pointerEvents="box-none">
          <Pressable
            style={styles.backBtn}
            onPress={onBack}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityLabel="Back to Grow"
            accessibilityRole="button"
          >
            <ChevronLeft size={20} color="#FAF5EE" />
          </Pressable>

          <View style={styles.headerTitleWrap} pointerEvents="none">
            <Text style={styles.headerTitle}>Your Path</Text>
            <Text style={styles.headerSubtitle}>A little progress, every day.</Text>
          </View>
        </View>
      </View>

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
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 34,
    zIndex: 50
  },
  headerLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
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
    backgroundColor: 'rgba(18, 20, 14, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.28)'
  },
  headerTitle: {
    ...font('serif', '600'),
    fontSize: 22,
    color: '#FAF5EE',
    lineHeight: 26,
    textShadowColor: 'rgba(0, 0, 0, 0.55)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4
  },
  headerSubtitle: {
    ...font('sans', '400'),
    fontSize: 13,
    color: '#EDE5DA',
    marginTop: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5
  },
  mapArea: {
    flex: 1,
    position: 'relative'
  },
  mapScrollView: {
    flex: 1,
    backgroundColor: '#14190C'
  },
  mapScrollContent: {
    alignSelf: 'center',
    position: 'relative',
    backgroundColor: '#14190C'
  },
  chunkImage: {
    position: 'absolute',
    left: 0
  },
  clippedChunkContainer: {
    position: 'absolute',
    left: 0,
    overflow: 'hidden'
  },
  clippedChunkImage: {
    position: 'absolute',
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
  markerDayPill: {
    position: 'absolute',
    bottom: -8,
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 9,
    backgroundColor: 'rgba(18, 16, 11, 0.90)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  markerDayPillCurrent: {
    borderColor: 'rgba(140, 224, 159, 0.65)',
    backgroundColor: 'rgba(16, 28, 18, 0.94)',
    paddingHorizontal: 9
  },
  markerDayPillDone: {
    borderColor: 'rgba(246, 201, 142, 0.48)'
  },
  markerDayText: {
    ...font('serif', '700'),
    fontSize: 11,
    color: '#EDE4D8',
    textAlign: 'center'
  },
  markerDayTextCurrent: {
    color: '#D9F7DF',
    fontSize: 11.5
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
    top: -20,
    minWidth: 94,
    alignItems: 'center',
    backgroundColor: '#EBD2B0',
    paddingHorizontal: 9,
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
  }
});
