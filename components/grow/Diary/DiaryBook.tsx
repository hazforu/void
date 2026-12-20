import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Image,
  Animated,
  Easing,
  Platform,
  ScrollView,
  useWindowDimensions,
  AccessibilityInfo
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Maximize2,
  Minimize2
} from 'lucide-react-native';
import { font } from '@/constants/Theme';
import { useGardenStore } from '@/constants/GardenStore';
import { moodConfig } from '@/constants/MoodStore';
import { useSettings } from '@/constants/SettingsStore';
import { DiaryDay } from '@/services/garden/deriveGarden';
import { useFocusedHardwareBack } from '@/utils/useHardwareBack';
import { MONTH_NAMES_FULL } from '@/utils/date';
import { BookSpread, BookSpreadHandle } from './BookSpread';

type SpreadPageType = 'contents' | 'day' | 'intro' | 'empty' | 'future';

interface SpreadPageData {
  leftType: SpreadPageType;
  leftIndex: number | null;
  rightType: SpreadPageType;
  rightIndex: number | null;
}

interface DiaryBookProps {
  onBack: () => void;
}

const FALLBACK_PLANT = require('@/assets/illustration/flower.webp');

const PLANT_ASSETS: Record<string, any> = {
  seed: require('@/assets/grow/diary/plant_seed.webp'),
  sprout: require('@/assets/grow/diary/plant_sprout.webp'),
  sapling: require('@/assets/grow/diary/plant_sapling.webp'),
  young_tree: require('@/assets/grow/diary/plant_young.webp'),
  mature_tree: require('@/assets/grow/diary/plant_mature.webp'),
  flourishing_tree: require('@/assets/grow/diary/plant_flourishing.webp')
};

const BOOK_ASSETS = {
  coverClosed: require('@/assets/grow/diary/cover_closed.webp'),
  spreadOpen: require('@/assets/grow/diary/spread_open.webp'),
  pageRight: require('@/assets/grow/diary/page_right.webp'),
  pageLeft: require('@/assets/grow/diary/page_left.webp')
};

function getPlantAsset(stageId?: string) {
  if (!stageId) return PLANT_ASSETS.seed || FALLBACK_PLANT;
  return PLANT_ASSETS[stageId] || FALLBACK_PLANT;
}

export function DiaryBook({ onBack }: DiaryBookProps) {
  const router = useRouter();
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const bookWidth = Math.min(winWidth - 20, 440);
  const singlePageWidth = Math.min(winWidth - 36, 360);
  const singlePageHeight = Math.min(winHeight * 0.65, 510);

  const insets = useSafeAreaInsets();
  const { derived } = useGardenStore();
  const rawDiaryDays = derived.diaryDays || [];

  const [isOpen, setIsOpen] = useState(false);
  const [osReduceMotion, setOsReduceMotion] = useState(false);
  const { reducedMotion: appReduceMotion } = useSettings();
  const reduceMotion = osReduceMotion || appReduceMotion;
  const [showSwipeHint, setShowSwipeHint] = useState(true);

  const [zoomedPageIndex, setZoomedPageIndex] = useState<number | null>(null);

  const hasContents = rawDiaryDays.length > 14;
  const isZeroDays = rawDiaryDays.length === 0;
  const isOneDay = rawDiaryDays.length === 1;

  const totalPages = useMemo(() => {
    if (isZeroDays) return 1;
    if (hasContents) return rawDiaryDays.length + 1;
    return rawDiaryDays.length;
  }, [rawDiaryDays.length, hasContents, isZeroDays]);

  const totalSpreads = useMemo(() => {
    if (isZeroDays || isOneDay) return 1;
    return Math.ceil(totalPages / 2);
  }, [totalPages, isZeroDays, isOneDay]);

  const initialSpread = Math.max(0, totalSpreads - 1);
  const [spreadIndex, setSpreadIndex] = useState(initialSpread);
  const spreadIndexRef = useRef(initialSpread);
  spreadIndexRef.current = spreadIndex;

  const idleFloatAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const zoomAnim = useRef(new Animated.Value(0)).current;
  const bookRef = useRef<BookSpreadHandle>(null);
  const [zoomSide, setZoomSide] = useState<'left' | 'right'>('right');


  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      setOsReduceMotion(enabled);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (reduceMotion || isOpen) {
      idleFloatAnim.setValue(0.5);
      return;
    }
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(idleFloatAnim, {
          toValue: 1,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true
        }),
        Animated.timing(idleFloatAnim, {
          toValue: 0,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true
        })
      ])
    );
    floatLoop.start();
    return () => floatLoop.stop();
  }, [reduceMotion, isOpen]);

  useEffect(() => {
    if (reduceMotion) {
      pulseAnim.setValue(0);
      return;
    }
    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true
        })
      ])
    );
    glowLoop.start();
    return () => glowLoop.stop();
  }, [reduceMotion]);

  const triggerHaptic = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => { });
    }
  }, []);

  const handleOpenBook = () => {
    if (isOpen) return;
    triggerHaptic();
    setIsOpen(true);
  };

  const handleCloseBook = () => {
    if (zoomedPageIndex !== null) {
      handleCloseZoom();
      return;
    }
    triggerHaptic();
    setIsOpen(false);
    setTimeout(onBack, reduceMotion ? 0 : 320);
  };

  useFocusedHardwareBack(() => {
    handleCloseBook();
    return true;
  });

  const flipToSpread = useCallback((newSpread: number, speed: number = 420) => {
    bookRef.current?.flipTo(newSpread, reduceMotion ? 0 : speed);
  }, [reduceMotion]);

  const handleNextSpread = () => flipToSpread(spreadIndex + 1);
  const handlePrevSpread = () => flipToSpread(spreadIndex - 1);

  const handleOpenZoom = (pageIdx: number | null) => {
    if (pageIdx === null) return;
    triggerHaptic();
    setZoomedPageIndex(pageIdx);
    if (reduceMotion) {
      zoomAnim.setValue(1);
    } else {
      Animated.spring(zoomAnim, {
        toValue: 1,
        friction: 7,
        tension: 38,
        useNativeDriver: true
      }).start();
    }
  };

  const handleCloseZoom = () => {
    triggerHaptic();
    if (reduceMotion) {
      zoomAnim.setValue(0);
      setZoomedPageIndex(null);
      return;
    }
    Animated.timing(zoomAnim, {
      toValue: 0,
      duration: 240,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true
    }).start(() => {
      setZoomedPageIndex(null);
    });
  };

  const monthsSummary = useMemo(() => {
    const map = new Map<string, { monthName: string; count: number; firstSpread: number }>();
    rawDiaryDays.forEach((d, idx) => {
      const parts = (d.dateKey || '').split('-');
      let mName = 'Month';
      if (parts.length >= 2) {
        const mIdx = parseInt(parts[1], 10) - 1;
        mName = MONTH_NAMES_FULL[mIdx] || 'Month';
      }
      const pageNum = hasContents ? idx + 1 : idx;
      const targetSpread = Math.floor(pageNum / 2);
      const existing = map.get(mName) || { monthName: mName, count: 0, firstSpread: targetSpread };
      existing.count += 1;
      map.set(mName, existing);
    });
    return Array.from(map.values()).reverse();
  }, [rawDiaryDays, hasContents]);

  const getDaySummaryLine = (day: DiaryDay) => {
    const parts: string[] = [];
    if (day.mood) parts.push(moodConfig[day.mood].name);
    if (day.statsSummary) parts.push(day.statsSummary);
    if (parts.length === 0 && day.items.length > 0) parts.push(day.items[0].label);
    return parts.join(' · ');
  };

  const getSpreadPageData = (spreadIdx: number): SpreadPageData => {
    if (isZeroDays) {
      return {
        leftType: 'intro',
        leftIndex: null,
        rightType: 'empty',
        rightIndex: 0
      };
    }

    if (isOneDay) {
      return {
        leftType: 'intro',
        leftIndex: null,
        rightType: 'day',
        rightIndex: 0
      };
    }

    const leftPageNum = spreadIdx * 2;
    const rightPageNum = spreadIdx * 2 + 1;

    let leftType: SpreadPageType = 'day';
    let rightType: SpreadPageType = 'day';

    let leftIdx: number | null = null;
    let rightIdx: number | null = null;

    if (hasContents) {
      if (leftPageNum === 0) {
        leftType = 'contents';
        leftIdx = 0;
      } else {
        leftType = 'day';
        leftIdx = leftPageNum - 1;
      }

      if (rightPageNum - 1 < rawDiaryDays.length) {
        rightType = 'day';
        rightIdx = rightPageNum - 1;
      } else {
        rightType = 'future';
        rightIdx = null;
      }
    } else {
      leftType = 'day';
      leftIdx = leftPageNum;

      if (rightPageNum < rawDiaryDays.length) {
        rightType = 'day';
        rightIdx = rightPageNum;
      } else {
        rightType = 'future';
        rightIdx = null;
      }
    }

    return {
      leftType,
      leftIndex: leftIdx,
      rightType,
      rightIndex: rightIdx
    };
  };

  const renderSpreadPageContent = (
    type: 'contents' | 'day' | 'intro' | 'empty' | 'future',
    rawDayIndex: number | null
  ) => {
    if (type === 'intro') {
      return (
        <View style={styles.spreadPageContent}>
          <Text style={styles.spreadIntroHeading}>Garden Diary</Text>
          <View style={styles.spreadIntroIconWrap}>
            <Image
              source={PLANT_ASSETS.sprout}
              style={styles.spreadIntroPlantImage}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.spreadIntroQuote}>
            A record of every step planted deeply into the earth.
          </Text>
          <Text style={styles.spreadPageNumber}>Prologue</Text>
        </View>
      );
    }

    if (type === 'empty') {
      return (
        <View style={styles.spreadPageContent}>
          <Text style={styles.spreadDateText}>Day 1</Text>
          <View style={styles.spreadPlantBox}>
            <Image
              source={PLANT_ASSETS.seed}
              style={styles.spreadPlantImage}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.spreadEmptyNotice}>Your first page is waiting</Text>
          <Text style={styles.spreadPageNumber}>1 / 1</Text>
        </View>
      );
    }

    if (type === 'future') {
      return (
        <View style={styles.spreadPageContent}>
          <Text style={styles.spreadDateText}>Tomorrow</Text>
          <View style={styles.spreadPlantBox}>
            <Image
              source={PLANT_ASSETS.seed}
              style={[styles.spreadPlantImage, { opacity: 0.4 }]}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.spreadFutureNotice}>
            The next page unfolds as your garden continues to grow.
          </Text>
          <Text style={styles.spreadPageNumber}>Next</Text>
        </View>
      );
    }

    if (type === 'contents') {
      return (
        <View style={styles.spreadPageContent}>
          <Text style={styles.spreadContentsHeading}>Contents</Text>
          <View style={styles.spreadContentsList}>
            {monthsSummary.slice(0, 5).map((m) => (
              <Pressable
                key={m.monthName}
                style={styles.spreadContentsRow}
                onPress={() => flipToSpread(m.firstSpread, 380)}
                hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
              >
                <Text style={styles.spreadContentsMonth} numberOfLines={1}>
                  {m.monthName}
                </Text>
                <View style={styles.spreadContentsDots} />
                <Text style={styles.spreadContentsPageLink}>p. {m.firstSpread + 1}</Text>
              </Pressable>
            ))}
            {monthsSummary.length > 5 && (
              <Text style={styles.spreadMoreText}>+{monthsSummary.length - 5} more months</Text>
            )}
          </View>
          <Text style={styles.spreadPageNumber}>Contents</Text>
        </View>
      );
    }

    const day = rawDayIndex !== null ? rawDiaryDays[rawDayIndex] : null;
    if (!day) return null;

    const stageId = day.plantStage?.currentStage?.id;
    const plantSource = getPlantAsset(stageId);

    const glowScale = pulseAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 1.25]
    });
    const glowOpacity = pulseAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0.3, 0.75]
    });

    const moodInfo = day.mood ? moodConfig[day.mood] : null;
    const excerptText = day.journalExcerpt || day.journalTitle || day.reflectionQuote;
    const summaryLine = getDaySummaryLine(day);

    return (
      <View style={styles.spreadPageContent}>
        <View style={styles.spreadTopRow}>
          <View style={styles.spreadDateGroup}>
            {moodInfo && (
              <View style={[styles.spreadMoodDot, { backgroundColor: moodInfo.color }]} />
            )}
            <Text style={styles.spreadDateText} numberOfLines={1}>
              {day.dateLabel}
            </Text>
          </View>
          <Maximize2 size={10} color="#7D6247" />
        </View>

        <View style={styles.spreadPlantBox}>
          {day.isStageStart && (
            <Animated.View
              style={[
                styles.spreadPlantGlow,
                { transform: [{ scale: glowScale }], opacity: glowOpacity }
              ]}
            />
          )}
          <Image source={plantSource} style={styles.spreadPlantImage} resizeMode="contain" />
        </View>

        <Text
          style={day.journalExcerpt ? styles.spreadExcerptQuote : styles.spreadReflectionQuote}
          numberOfLines={3}
        >
          {day.journalExcerpt ? `“${excerptText}”` : excerptText}
        </Text>

        {day.unlockedToday ? (
          <View style={styles.spreadMilestoneBadge}>
            <Text style={styles.spreadMilestoneText} numberOfLines={1}>
              {day.unlockedToday}
            </Text>
          </View>
        ) : summaryLine ? (
          <Text style={styles.spreadSummaryLine} numberOfLines={1}>
            {summaryLine}
          </Text>
        ) : null}

        <Text style={styles.spreadPageNumber}>
          Day {day.dayNumber}
        </Text>
      </View>
    );
  };

  const renderSinglePageFullView = (pageIdx: number) => {
    let day: DiaryDay | null = null;
    let isContents = false;

    if (isZeroDays) {
      day = null;
    } else if (hasContents) {
      if (pageIdx === 0) {
        isContents = true;
      } else {
        day = rawDiaryDays[pageIdx - 1] || null;
      }
    } else {
      day = rawDiaryDays[pageIdx] || null;
    }

    if (isContents) {
      return (
        <View style={styles.singlePageInner}>
          <View style={styles.singlePageHeader}>
            <Text style={styles.singlePageHeading}>Contents</Text>
            <Pressable
              style={styles.singlePageCloseBtn}
              onPress={handleCloseZoom}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityLabel="Return to spread view"
            >
              <Minimize2 size={16} color="#FAF5EE" />
            </Pressable>
          </View>

          <ScrollView
            style={styles.singlePageContentsScroll}
            contentContainerStyle={styles.singlePageContentsList}
            showsVerticalScrollIndicator={false}
          >
            {monthsSummary.map((m) => (
              <Pressable
                key={m.monthName}
                style={styles.singlePageContentsRow}
                onPress={() => {
                  handleCloseZoom();
                  flipToSpread(m.firstSpread, 380);
                }}
              >
                <Text style={styles.singlePageContentsMonth}>{m.monthName}</Text>
                <View style={styles.singlePageContentsDots} />
                <Text style={styles.singlePageContentsDays}>
                  {m.count} {m.count === 1 ? 'day' : 'days'}
                </Text>
                <Text style={styles.singlePageContentsPageLink}>p. {m.firstSpread + 1}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <Text style={styles.singlePageBottomHint}>Tap button above to return to book</Text>
        </View>
      );
    }

    if (!day) {
      return (
        <View style={styles.singlePageInner}>
          <View style={styles.singlePageHeader}>
            <Text style={styles.singlePageDate}>Garden Diary</Text>
            <Pressable
              style={styles.singlePageCloseBtn}
              onPress={handleCloseZoom}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Minimize2 size={16} color="#FAF5EE" />
            </Pressable>
          </View>

          <View style={styles.singlePagePlantBox}>
            <Image
              source={PLANT_ASSETS.seed}
              style={styles.singlePagePlantImage}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.singlePageEmptyNotice}>Your first page is waiting</Text>
          <Text style={styles.singlePageBottomHint}>Tap button above to return to book</Text>
        </View>
      );
    }

    const stageId = day.plantStage?.currentStage?.id;
    const plantSource = getPlantAsset(stageId);

    const glowScale = pulseAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 1.25]
    });
    const glowOpacity = pulseAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0.3, 0.75]
    });

    const moodInfo = day.mood ? moodConfig[day.mood] : null;
    const summaryLine = getDaySummaryLine(day);

    return (
      <View style={styles.singlePageInner}>
        <View style={styles.singlePageHeader}>
          <View>
            <Text style={styles.singlePageDate}>{day.dateLabel}</Text>
            <View style={styles.singlePageMetaRow}>
              <Text style={styles.singlePageDayNum}>Day {day.dayNumber}</Text>
              {moodInfo && (
                <View style={styles.singlePageMoodPill}>
                  <View style={[styles.singlePageMoodDot, { backgroundColor: moodInfo.color }]} />
                  <Text style={styles.singlePageMoodText}>{moodInfo.name}</Text>
                </View>
              )}
            </View>
          </View>

          <Pressable
            style={styles.singlePageCloseBtn}
            onPress={handleCloseZoom}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel="Return to spread view"
          >
            <Minimize2 size={16} color="#FAF5EE" />
          </Pressable>
        </View>

        <View style={styles.singlePagePlantBox}>
          {day.isStageStart && (
            <Animated.View
              style={[
                styles.singlePagePlantGlow,
                { transform: [{ scale: glowScale }], opacity: glowOpacity }
              ]}
            />
          )}
          <Image source={plantSource} style={styles.singlePagePlantImage} resizeMode="contain" />
        </View>

        <ScrollView
          style={styles.singlePageItemsScroll}
          contentContainerStyle={styles.singlePageMemoryBody}
          showsVerticalScrollIndicator={false}
        >
          {day.journalTitle || day.journalExcerpt ? (
            <View style={styles.singlePageMemoryCard}>
              {day.journalTitle && (
                <Text style={styles.singlePageJournalTitle} numberOfLines={2}>
                  {day.journalTitle}
                </Text>
              )}
              {day.journalExcerpt && (
                <Text style={styles.singlePageJournalExcerpt}>
                  “{day.journalExcerpt}”
                </Text>
              )}
              <Pressable
                style={styles.singlePageJournalLink}
                onPress={() => {
                  handleCloseZoom();
                  router.navigate('/journal');
                }}
              >
                <BookOpen size={13} color="#5C4229" strokeWidth={2} />
                <Text style={styles.singlePageJournalLinkText}>
                  {day.journalCount > 1 ? `Open journal (${day.journalCount} notes)` : 'Open in Journal'}
                </Text>
              </Pressable>
            </View>
          ) : (
            <Text style={styles.singlePageReflectionText}>
              {day.reflectionQuote}
            </Text>
          )}

          {summaryLine ? (
            <Text style={styles.singlePageSummaryText}>{summaryLine}</Text>
          ) : null}
        </ScrollView>

        {day.unlockedToday && (
          <View style={styles.singlePageMilestoneBox}>
            <Text style={styles.singlePageMilestoneText}>
              Your garden reached {day.unlockedToday}
            </Text>
          </View>
        )}

        <Text style={styles.singlePageBottomHint}>
          Tap outside or icon above to return
        </Text>
      </View>
    );
  };

  const idleFloatY = idleFloatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-4, 4]
  });

  const renderPage = (idx: number, side: 'left' | 'right') => {
    const d = getSpreadPageData(idx);
    return side === 'left'
      ? renderSpreadPageContent(d.leftType, d.leftIndex)
      : renderSpreadPageContent(d.rightType, d.rightIndex);
  };

  const onPagePress = (side: 'left' | 'right') => {
    const d = getSpreadPageData(spreadIndex);
    const pageType = side === 'left' ? d.leftType : d.rightType;
    if (pageType === 'intro' || pageType === 'future') return;
    setZoomSide(side);
    if (pageType === 'contents') {
      handleOpenZoom(0);
      return;
    }
    const idx = side === 'left' ? d.leftIndex : d.rightIndex;
    if (idx !== null) handleOpenZoom(hasContents ? idx + 1 : idx);
  };

  return (
    <View style={styles.root}>
      <View style={[styles.backdrop, { opacity: isOpen ? 0.75 : 0 }]} pointerEvents="none" />

      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <Pressable
          style={styles.backBtn}
          onPress={isOpen ? handleCloseBook : onBack}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityLabel="Back"
          accessibilityRole="button"
        >
          <ChevronLeft size={22} color="#FAF5EE" />
        </Pressable>

        <Text style={styles.barTitle}>{isOpen ? 'Garden Diary' : ''}</Text>
        <View style={styles.barPlaceholder} />
      </View>

      <View style={styles.stageArea}>
        <Animated.View style={{ transform: [{ translateY: idleFloatY }] }}>
          <BookSpread
            ref={bookRef}
            width={bookWidth}
            spreadIndex={spreadIndex}
            totalSpreads={totalSpreads}
            opened={isOpen}
            coverSource={BOOK_ASSETS.coverClosed}
            spreadSource={BOOK_ASSETS.spreadOpen}
            pageLeftSource={BOOK_ASSETS.pageLeft}
            pageRightSource={BOOK_ASSETS.pageRight}
            renderPage={renderPage}
            onSpreadChange={setSpreadIndex}
            onPagePress={onPagePress}
            onCoverPress={handleOpenBook}
            onFlipStart={() => {
              if (showSwipeHint) setShowSwipeHint(false);
              triggerHaptic();
            }}
            onFlipEnd={triggerHaptic}
          />
        </Animated.View>

        {!isOpen && (
          <Text style={styles.closedPagesSubtitle}>
            {rawDiaryDays.length} {rawDiaryDays.length === 1 ? 'page' : 'pages'}
          </Text>
        )}

        {isOpen && (
          <View style={styles.spreadBottomControls}>
            <Pressable
              style={[styles.turnArrowBtn, spreadIndex === 0 && styles.turnArrowBtnDisabled]}
              onPress={handlePrevSpread}
              disabled={spreadIndex === 0}
              hitSlop={10}
              accessibilityLabel="Previous spread"
            >
              <ChevronLeft size={16} color={spreadIndex === 0 ? '#4A3B2C' : '#FAF5EE'} />
            </Pressable>

            <View style={styles.spreadCounterBadge}>
              <Text style={styles.spreadCounterText}>
                {spreadIndex + 1} / {totalSpreads}
              </Text>
            </View>

            <Pressable
              style={[
                styles.turnArrowBtn,
                spreadIndex === totalSpreads - 1 && styles.turnArrowBtnDisabled
              ]}
              onPress={handleNextSpread}
              disabled={spreadIndex === totalSpreads - 1}
              hitSlop={10}
              accessibilityLabel="Next spread"
            >
              <ChevronRight
                size={16}
                color={spreadIndex === totalSpreads - 1 ? '#4A3B2C' : '#FAF5EE'}
              />
            </Pressable>
          </View>
        )}

        {isOpen && showSwipeHint && totalSpreads > 1 && (
          <View style={styles.swipeHintBadge}>
            <Text style={styles.swipeHintText}>Swipe or use arrows to turn · Tap page to zoom</Text>
          </View>
        )}

        {zoomedPageIndex !== null && (
          <Animated.View
            style={[
              styles.singlePageModalOverlay,
              {
                opacity: zoomAnim,
                transform: [
                  {
                    translateX: zoomAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [zoomSide === 'left' ? -90 : 90, 0]
                    })
                  },
                  {
                    scale: zoomAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.45, 1]
                    })
                  }
                ]
              }
            ]}
          >
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={handleCloseZoom}
              accessibilityLabel="Close zoomed page"
            />
            <View style={[styles.singlePageCard, { width: singlePageWidth, height: singlePageHeight }]}>
              <Image
                source={zoomSide === 'left' ? BOOK_ASSETS.pageLeft : BOOK_ASSETS.pageRight}
                style={StyleSheet.absoluteFill}
                resizeMode="stretch"
              />
              <View style={styles.singlePageGutterGlow} />
              {renderSinglePageFullView(zoomedPageIndex)}
            </View>
          </Animated.View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0A0806'
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#000000'
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 10,
    zIndex: 50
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
  barTitle: {
    ...font('serif', '600'),
    fontSize: 19,
    color: '#FAF5EE'
  },
  barPlaceholder: {
    width: 36
  },
  stageArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 20
  },
  closedPagesSubtitle: {
    ...font('serif', '500'),
    fontSize: 13.5,
    color: '#C9A86A',
    letterSpacing: 0.5,
    marginTop: 18
  },
  spreadPageContent: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 2
  },
  spreadTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4
  },
  spreadDateGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1
  },
  spreadMoodDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    flexShrink: 0
  },
  spreadDateText: {
    ...font('serif', '600'),
    fontSize: 12,
    color: '#3B2A1A',
    letterSpacing: 0.2
  },
  spreadPlantBox: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    marginVertical: 1
  },
  spreadPlantImage: {
    width: 44,
    height: 44
  },
  spreadPlantGlow: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E8B66D'
  },
  spreadExcerptQuote: {
    ...font('serif', '400'),
    fontSize: 10.5,
    lineHeight: 14,
    color: '#3B2A1A',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingHorizontal: 2
  },
  spreadReflectionQuote: {
    ...font('serif', '400'),
    fontSize: 10,
    lineHeight: 13.5,
    color: '#6E553C',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingHorizontal: 2
  },
  spreadSummaryLine: {
    ...font('sans', '500'),
    fontSize: 9.5,
    color: '#6E553C',
    textAlign: 'center',
    marginTop: 2
  },
  spreadMoreText: {
    ...font('serif', '400'),
    fontSize: 10,
    fontStyle: 'italic',
    color: '#7D6247',
    marginTop: 1
  },
  spreadMilestoneBadge: {
    backgroundColor: 'rgba(201, 168, 106, 0.24)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'center',
    marginTop: 1
  },
  spreadMilestoneText: {
    ...font('serif', '500'),
    fontSize: 10.5,
    color: '#4A341E',
    fontStyle: 'italic'
  },
  spreadPageNumber: {
    ...font('serif', '400'),
    fontSize: 11,
    color: '#7D6247',
    textAlign: 'center',
    marginTop: 2
  },
  spreadIntroHeading: {
    ...font('serif', '600'),
    fontSize: 14,
    color: '#3B2A1A',
    textAlign: 'center',
    marginTop: 6
  },
  spreadIntroIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 58
  },
  spreadIntroPlantImage: {
    width: 50,
    height: 50
  },
  spreadIntroQuote: {
    ...font('serif', '400'),
    fontSize: 11,
    color: '#5C4229',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingHorizontal: 8,
    lineHeight: 15
  },
  spreadEmptyNotice: {
    ...font('serif', '500'),
    fontSize: 11,
    color: '#5C4229',
    textAlign: 'center',
    fontStyle: 'italic',
    paddingHorizontal: 6
  },
  spreadFutureNotice: {
    ...font('serif', '400'),
    fontSize: 11,
    color: '#7D6247',
    textAlign: 'center',
    fontStyle: 'italic',
    paddingHorizontal: 6,
    lineHeight: 15
  },
  spreadContentsHeading: {
    ...font('serif', '600'),
    fontSize: 13,
    color: '#3B2A1A',
    textAlign: 'center',
    marginBottom: 4
  },
  spreadContentsList: {
    gap: 3
  },
  spreadContentsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 1.5
  },
  spreadContentsMonth: {
    ...font('serif', '500'),
    fontSize: 9,
    color: '#3B2A1A',
    width: 58
  },
  spreadContentsDots: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(125, 98, 71, 0.35)',
    borderStyle: 'dotted',
    marginHorizontal: 3
  },
  spreadContentsPageLink: {
    ...font('serif', '400'),
    fontSize: 8.5,
    color: '#7D6247'
  },
  spreadBottomControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginTop: 18
  },
  turnArrowBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(46, 34, 25, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(201, 168, 106, 0.3)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  turnArrowBtnDisabled: {
    opacity: 0.35,
    borderColor: 'rgba(201, 168, 106, 0.1)'
  },
  spreadCounterBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(38, 28, 20, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(201, 168, 106, 0.25)'
  },
  spreadCounterText: {
    ...font('serif', '500'),
    fontSize: 12,
    color: '#FAF5EE',
    letterSpacing: 0.4
  },
  swipeHintBadge: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(28, 20, 14, 0.65)'
  },
  swipeHintText: {
    ...font('sans', '400'),
    fontSize: 10.5,
    color: '#A89E96',
    letterSpacing: 0.3
  },
  singlePageModalOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 8, 6, 0.88)',
    zIndex: 90
  },
  singlePageCard: {
    borderRadius: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.6,
    shadowRadius: 24,
    elevation: 18,
    overflow: 'hidden'
  },
  singlePageGutterGlow: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 14,
    backgroundColor: 'rgba(40, 24, 12, 0.12)'
  },
  singlePageInner: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 24,
    paddingBottom: 16,
    justifyContent: 'space-between'
  },
  singlePageHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between'
  },
  singlePageDate: {
    ...font('serif', '600'),
    fontSize: 16,
    color: '#3B2A1A'
  },
  singlePageDayNum: {
    ...font('sans', '500'),
    fontSize: 12,
    color: '#7D6247'
  },
  singlePageMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 3
  },
  singlePageMoodPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: 'rgba(59, 42, 26, 0.08)'
  },
  singlePageMoodDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5
  },
  singlePageMoodText: {
    ...font('sans', '500'),
    fontSize: 11,
    color: '#4A341E'
  },
  singlePageHeading: {
    ...font('serif', '600'),
    fontSize: 20,
    color: '#3B2A1A'
  },
  singlePageCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(59, 42, 26, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(201, 168, 106, 0.4)'
  },
  singlePagePlantBox: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 120,
    marginVertical: 4
  },
  singlePagePlantImage: {
    width: 110,
    height: 110
  },
  singlePagePlantGlow: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E8B66D'
  },
  singlePageItemsScroll: {
    flex: 1,
    marginVertical: 4
  },
  singlePageMemoryBody: {
    gap: 12,
    paddingVertical: 6,
    alignItems: 'center'
  },
  singlePageMemoryCard: {
    width: '100%',
    borderRadius: 10,
    padding: 12,
    backgroundColor: 'rgba(59, 42, 26, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(125, 98, 71, 0.22)',
    gap: 6
  },
  singlePageJournalTitle: {
    ...font('serif', '600'),
    fontSize: 14,
    color: '#3B2A1A'
  },
  singlePageJournalExcerpt: {
    ...font('serif', '400'),
    fontSize: 13,
    lineHeight: 19,
    color: '#4A341E',
    fontStyle: 'italic'
  },
  singlePageJournalLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    alignSelf: 'flex-start'
  },
  singlePageJournalLinkText: {
    ...font('sans', '600'),
    fontSize: 12,
    color: '#5C4229'
  },
  singlePageReflectionText: {
    ...font('serif', '400'),
    fontSize: 14,
    lineHeight: 20,
    color: '#5C4229',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingHorizontal: 10
  },
  singlePageSummaryText: {
    ...font('sans', '500'),
    fontSize: 12,
    color: '#7D6247',
    textAlign: 'center'
  },
  singlePageMilestoneBox: {
    backgroundColor: 'rgba(201, 168, 106, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(160, 124, 66, 0.25)',
    alignItems: 'center'
  },
  singlePageMilestoneText: {
    ...font('serif', '600'),
    fontSize: 12.5,
    color: '#4A341E',
    fontStyle: 'italic'
  },
  singlePageEmptyNotice: {
    ...font('serif', '500'),
    fontSize: 15,
    color: '#5C4229',
    textAlign: 'center',
    fontStyle: 'italic'
  },
  singlePageBottomHint: {
    ...font('sans', '400'),
    fontSize: 10.5,
    color: '#7D6247',
    textAlign: 'center',
    marginTop: 4
  },
  singlePageContentsScroll: {
    flex: 1,
    marginVertical: 8
  },
  singlePageContentsList: {
    gap: 10,
    paddingVertical: 4
  },
  singlePageContentsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4
  },
  singlePageContentsMonth: {
    ...font('serif', '600'),
    fontSize: 13.5,
    color: '#3B2A1A'
  },
  singlePageContentsDots: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(125, 98, 71, 0.35)',
    borderStyle: 'dotted',
    marginHorizontal: 8
  },
  singlePageContentsDays: {
    ...font('sans', '400'),
    fontSize: 11.5,
    color: '#7D6247',
    marginRight: 10
  },
  singlePageContentsPageLink: {
    ...font('serif', '500'),
    fontSize: 12,
    color: '#4A341E'
  }
});

