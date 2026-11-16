import React, { useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  ImageSourcePropType,
  ScrollView,
  Pressable,
  useWindowDimensions
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  cancelAnimation,
  Easing
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight, Info, Sprout, BookOpen, Sparkles } from 'lucide-react-native';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { TREE_STAGES } from '@/services/garden/growthRules';

interface SaplingHeroProps {
  daysGrown: number;
  stageName: string;
  stageIndex: number;
  nextStageName: string | null;
  daysToNextStage: number;
  currentMonthActiveDays: number;
  diaryPagesCount: number;
  collectionFoundCount: number;
  monthName?: string;
  onBack: () => void;
  onOpenInfo: () => void;
  onOpenPersonalGrowth: () => void;
  onOpenDiary: () => void;
  onOpenCollection: () => void;
}

const BG_W = 848;
const BG_H = 1264;
const BACKGROUND = require('@/assets/grow/garden/background.webp');

const TREE_IMAGES = [
  require('@/assets/grow/diary/plant_seed.webp'),
  require('@/assets/grow/diary/plant_sprout.webp'),
  require('@/assets/grow/diary/plant_sapling.webp'),
  require('@/assets/grow/diary/plant_young.webp'),
  require('@/assets/grow/diary/plant_mature.webp'),
  require('@/assets/grow/diary/plant_flourishing.webp')
];

const SHORT_NAMES = ['Seed', 'Sprout', 'Sapling', 'Young', 'Mature', 'Full'];

function SwayingTree({ source, boxW, boxH }: { source: ImageSourcePropType; boxW: number; boxH: number }) {
  const v = useSharedValue(-1.2);

  useEffect(() => {
    v.value = withRepeat(
      withTiming(1.2, { duration: 3600, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    return () => cancelAnimation(v);
  }, [v]);

  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${v.value}deg` }]
  }));

  return (
    <Animated.View
      style={[
        {
          width: boxW,
          height: boxH,
          transformOrigin: '50% 100%'
        },
        style
      ]}
      pointerEvents="none"
    >
      <Image source={source} resizeMode="contain" style={{ width: '100%', height: '100%' }} />
    </Animated.View>
  );
}

export function SaplingHero({
  daysGrown,
  stageName,
  stageIndex,
  nextStageName,
  daysToNextStage,
  currentMonthActiveDays,
  diaryPagesCount,
  collectionFoundCount,
  monthName,
  onBack,
  onOpenInfo,
  onOpenPersonalGrowth,
  onOpenDiary,
  onOpenCollection
}: SaplingHeroProps) {
  const insets = useSafeAreaInsets();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  const heroW = windowWidth - 36;
  const heroH = Math.round(Math.min(Math.max(windowHeight * 0.46, 340), 460));
  const bgScale = Math.max(heroW / BG_W, heroH / BG_H);
  const bgW = BG_W * bgScale;
  const bgH = BG_H * bgScale;

  const currentStage = TREE_STAGES[stageIndex];
  const nextStage = TREE_STAGES[stageIndex + 1];
  const hasDays = daysGrown > 0;
  const progress = nextStage
    ? Math.max(
      0,
      Math.min(1, (daysGrown - currentStage.minDays) / (nextStage.minDays - currentStage.minDays))
    )
    : 1;

  const treeBoxW = heroW * 0.78;
  const treeBoxH = heroH * 0.6;
  const month = monthName ?? new Date().toLocaleString('en-US', { month: 'long' });

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.topHeader}>
        <Pressable
          style={styles.roundBtn}
          onPress={onBack}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityLabel="Back to Grow"
          accessibilityRole="button"
        >
          <ChevronLeft size={22} color={Palette.obsidianText} strokeWidth={2} />
        </Pressable>

        <Text style={styles.headerTitle}>Your Tree</Text>

        <Pressable
          style={styles.roundBtn}
          onPress={onOpenInfo}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityLabel="How your garden grows"
          accessibilityRole="button"
        >
          <Info size={18} color={Palette.warmApricot} strokeWidth={2} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.heroCard, { width: heroW, height: heroH }]}>
          <Image
            source={BACKGROUND}
            resizeMode="stretch"
            style={{
              position: 'absolute',
              left: (heroW - bgW) / 2,
              top: heroH - bgH,
              width: bgW,
              height: bgH
            }}
          />

          <View style={[styles.treeAnchor, { bottom: heroH * 0.26 }]} pointerEvents="none">
            <View style={styles.treeShadow} />
            <SwayingTree source={TREE_IMAGES[stageIndex]} boxW={treeBoxW} boxH={treeBoxH} />
          </View>

          <Svg width={heroW} height={heroH} style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
              <LinearGradient id="heroFade" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0.5" stopColor="#0A0806" stopOpacity="0" />
                <Stop offset="1" stopColor="#0A0806" stopOpacity="0.92" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width={heroW} height={heroH} fill="url(#heroFade)" />
          </Svg>

          <View style={styles.dayChip}>
            <Text style={styles.dayChipText}>
              {hasDays ? `Day ${daysGrown}` : 'Day 0'}
            </Text>
          </View>

          <View style={styles.heroTextWrap}>
            <Text style={styles.heroStageName}>{stageName}</Text>
            <Text style={styles.heroStageSubtitle}>
              {hasDays ? currentStage.subtitle : 'Your first page is waiting'}
            </Text>
          </View>
        </View>

        <View style={styles.growthCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>
              {nextStageName ? `Next: ${nextStageName}` : 'Fully grown'}
            </Text>
            <Text style={styles.progressMeta}>
              {nextStageName
                ? `${daysToNextStage} ${daysToNextStage === 1 ? 'day' : 'days'} to go`
                : 'Your tree is flourishing'}
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>

          <View style={styles.stageStrip}>
            {TREE_STAGES.map((stg, idx) => {
              const isCurrent = idx === stageIndex;
              const isPast = idx < stageIndex;
              return (
                <View key={stg.id} style={styles.stageCol}>
                  <View
                    style={[
                      styles.stageThumb,
                      isCurrent && styles.stageThumbCurrent,
                      isPast && styles.stageThumbPast
                    ]}
                  >
                    <Image
                      source={TREE_IMAGES[idx]}
                      resizeMode="contain"
                      style={[styles.stageThumbImage, !isCurrent && !isPast && styles.stageThumbLocked]}
                    />
                  </View>
                  <Text
                    style={[
                      styles.stageLabel,
                      isCurrent && styles.stageLabelCurrent,
                      !isCurrent && !isPast && styles.stageLabelLocked
                    ]}
                    numberOfLines={1}
                  >
                    {SHORT_NAMES[idx]}
                  </Text>
                  <Text style={[styles.stageDays, !isCurrent && !isPast && styles.stageLabelLocked]}>
                    {stg.minDays === 1 ? 'Day 1' : `${stg.minDays}d`}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.pillsContainer}>
          <Pressable
            style={styles.navPill}
            onPress={onOpenPersonalGrowth}
            accessibilityRole="button"
            accessibilityLabel="Open Personal Growth"
          >
            <View style={styles.navPillIconWrap}>
              <Sprout size={18} color={Palette.warmApricot} strokeWidth={2} />
            </View>
            <View style={styles.navPillTextCol}>
              <Text style={styles.navPillTitle}>Personal Growth</Text>
              <Text style={styles.navPillSubtitle}>
                {currentMonthActiveDays === 0
                  ? 'Your first page is waiting'
                  : `${month} · ${currentMonthActiveDays} ${currentMonthActiveDays === 1 ? 'day' : 'days'}`}
              </Text>
            </View>
            <ChevronRight size={18} color="#9E928A" strokeWidth={1.8} />
          </Pressable>

          <Pressable
            style={styles.navPill}
            onPress={onOpenDiary}
            accessibilityRole="button"
            accessibilityLabel="Open Garden Diary"
          >
            <View style={styles.navPillIconWrap}>
              <BookOpen size={18} color={Palette.warmApricot} strokeWidth={2} />
            </View>
            <View style={styles.navPillTextCol}>
              <Text style={styles.navPillTitle}>Garden Diary</Text>
              <Text style={styles.navPillSubtitle}>
                {diaryPagesCount === 0
                  ? 'Your first page is waiting'
                  : `${diaryPagesCount} ${diaryPagesCount === 1 ? 'page' : 'pages'}`}
              </Text>
            </View>
            <ChevronRight size={18} color="#9E928A" strokeWidth={1.8} />
          </Pressable>

          <Pressable
            style={styles.navPill}
            onPress={onOpenCollection}
            accessibilityRole="button"
            accessibilityLabel="Open Collection"
          >
            <View style={styles.navPillIconWrap}>
              <Sparkles size={18} color={Palette.warmApricot} strokeWidth={2} />
            </View>
            <View style={styles.navPillTextCol}>
              <Text style={styles.navPillTitle}>Collection</Text>
              <Text style={styles.navPillSubtitle}>{collectionFoundCount} found</Text>
            </View>
            <ChevronRight size={18} color="#9E928A" strokeWidth={1.8} />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0A0806'
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12
  },
  roundBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(32, 26, 22, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.22)'
  },
  headerTitle: {
    ...font('serif', '600'),
    fontSize: 22,
    color: Palette.obsidianText,
    letterSpacing: -0.2
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 4
  },
  heroCard: {
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.28)',
    backgroundColor: '#16120E'
  },
  treeAnchor: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'flex-end'
  },
  treeShadow: {
    position: 'absolute',
    bottom: -6,
    width: 120,
    height: 14,
    borderRadius: 999,
    backgroundColor: 'rgba(0, 0, 0, 0.3)'
  },
  dayChip: {
    position: 'absolute',
    top: 14,
    left: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(16, 12, 9, 0.62)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.3)'
  },
  dayChipText: {
    ...font('sans', '600'),
    fontSize: 12.5,
    color: Palette.pillActiveText,
    letterSpacing: 0.2
  },
  heroTextWrap: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 18
  },
  heroStageName: {
    ...font('serif', '600'),
    fontSize: 30,
    color: Palette.obsidianText,
    letterSpacing: -0.4
  },
  heroStageSubtitle: {
    ...font('sans', '400'),
    fontSize: 14,
    color: Palette.obsidianTextMuted,
    marginTop: 4
  },
  growthCard: {
    marginTop: 14,
    backgroundColor: 'rgba(24, 19, 16, 0.92)',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.22)',
    paddingHorizontal: 18,
    paddingVertical: 18
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between'
  },
  progressTitle: {
    ...font('serif', '500'),
    fontSize: 17,
    color: '#FAF5EE'
  },
  progressMeta: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.warmApricot
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(180, 160, 140, 0.18)',
    marginTop: 12,
    overflow: 'hidden'
  },
  progressFill: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Palette.warmApricot
  },
  stageStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18
  },
  stageCol: {
    flex: 1,
    alignItems: 'center'
  },
  stageThumb: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(36, 28, 22, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(180, 160, 140, 0.25)'
  },
  stageThumbPast: {
    borderColor: 'rgba(246, 201, 142, 0.45)'
  },
  stageThumbCurrent: {
    backgroundColor: 'rgba(246, 201, 142, 0.16)',
    borderColor: Palette.warmApricot,
    borderWidth: 1.5
  },
  stageThumbImage: {
    width: 32,
    height: 32
  },
  stageThumbLocked: {
    opacity: 0.28
  },
  stageLabel: {
    ...font('sans', '500'),
    fontSize: 11,
    color: Palette.obsidianText,
    marginTop: 7
  },
  stageLabelCurrent: {
    color: Palette.warmApricot
  },
  stageLabelLocked: {
    color: Palette.obsidianTextSubtle
  },
  stageDays: {
    ...font('sans', '400'),
    fontSize: 10.5,
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  pillsContainer: {
    gap: 10,
    marginTop: 14
  },
  navPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(24, 19, 16, 0.92)',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.22)',
    paddingHorizontal: 18,
    paddingVertical: 14
  },
  navPillIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(246, 201, 142, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(246, 201, 142, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14
  },
  navPillTextCol: {
    flex: 1
  },
  navPillTitle: {
    ...font('serif', '500'),
    fontSize: 17,
    color: '#FAF5EE'
  },
  navPillSubtitle: {
    ...font('sans', '400'),
    fontSize: 13,
    color: '#9E928A',
    marginTop: 2
  }
});
