import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Dimensions,
  Animated,
  Easing,
  Platform
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  ChevronRight,
  Info,
  Sprout,
  BookOpen,
  Sparkles,
  TreePine,
  Flower2
} from 'lucide-react-native';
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
  onBack: () => void;
  onOpenInfo: () => void;
  onOpenPersonalGrowth: () => void;
  onOpenDiary: () => void;
  onOpenCollection: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export function SaplingHero({
  daysGrown,
  stageName,
  stageIndex,
  nextStageName,
  daysToNextStage,
  currentMonthActiveDays,
  diaryPagesCount,
  collectionFoundCount,
  onBack,
  onOpenInfo,
  onOpenPersonalGrowth,
  onOpenDiary,
  onOpenCollection
}: SaplingHeroProps) {
  const insets = useSafeAreaInsets();
  const swayAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loopSway = Animated.loop(
      Animated.sequence([
        Animated.timing(swayAnim, {
          toValue: 1,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        }),
        Animated.timing(swayAnim, {
          toValue: 0,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        })
      ])
    );
    loopSway.start();
    return () => loopSway.stop();
  }, []);

  const swayScale = swayAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.025]
  });

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.topHeader}>
        <Pressable
          style={styles.backBtn}
          onPress={onBack}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityLabel="Back to Grow"
          accessibilityRole="button"
        >
          <ChevronLeft size={22} color="#FAF5EE" />
        </Pressable>

        <Text style={styles.headerTitle}>{stageName}</Text>

        <View style={styles.headerRight}>
          <Pressable
            style={styles.infoBtn}
            onPress={onOpenInfo}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="How your garden grows"
          >
            <Info size={18} color="#D4A373" />
          </Pressable>
          <Text style={styles.daysCountText}>{daysGrown} days</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <Animated.View style={[styles.heroImageWrap, { transform: [{ scale: swayScale }] }]}>
            <View style={styles.sproutGlowBackdrop} />
            <Sprout size={72} color={Palette.warmApricot} strokeWidth={1.8} />
          </Animated.View>

          <View style={styles.stageLineRow}>
            {TREE_STAGES.map((stg, idx) => {
              const isCurrent = idx === stageIndex;
              const isPast = idx < stageIndex;

              return (
                <React.Fragment key={stg.id}>
                  <View style={[styles.stageNode, isCurrent && styles.stageNodeCurrent]}>
                    {isCurrent ? (
                      <Sprout size={13} color={Palette.warmApricot} strokeWidth={2.4} />
                    ) : (
                      <View
                        style={[
                          styles.stageDot,
                          isPast && styles.stageDotPast
                        ]}
                      />
                    )}
                  </View>
                  {idx < TREE_STAGES.length - 1 && (
                    <View
                      style={[
                        styles.stageConnector,
                        isPast && styles.stageConnectorPast
                      ]}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </View>

          <Text style={styles.stageNextNote}>
            {nextStageName
              ? `${nextStageName} begins at day ${TREE_STAGES[stageIndex + 1]?.minDays}`
              : 'Your tree is flourishing'}
          </Text>
        </View>

        <View style={styles.pillsContainer}>
          <Pressable
            style={styles.navPill}
            onPress={onOpenPersonalGrowth}
            accessibilityRole="button"
            accessibilityLabel="Open Personal Growth"
          >
            <View style={styles.navPillIconWrap}>
              <Sprout size={18} color={Palette.warmApricot} />
            </View>
            <View style={styles.navPillTextCol}>
              <Text style={styles.navPillTitle}>Personal Growth</Text>
              <Text style={styles.navPillSubtitle}>
                {currentMonthActiveDays === 0
                  ? 'Your first page is waiting'
                  : `November · ${currentMonthActiveDays} ${currentMonthActiveDays === 1 ? 'day' : 'days'}`}
              </Text>
            </View>
            <ChevronRight size={18} color="#9E928A" />
          </Pressable>

          <Pressable
            style={styles.navPill}
            onPress={onOpenDiary}
            accessibilityRole="button"
            accessibilityLabel="Open Garden Diary"
          >
            <View style={styles.navPillIconWrap}>
              <BookOpen size={18} color={Palette.warmApricot} />
            </View>
            <View style={styles.navPillTextCol}>
              <Text style={styles.navPillTitle}>Garden Diary</Text>
              <Text style={styles.navPillSubtitle}>
                {diaryPagesCount === 0
                  ? 'Your first page is waiting'
                  : `${diaryPagesCount} ${diaryPagesCount === 1 ? 'page' : 'pages'}`}
              </Text>
            </View>
            <ChevronRight size={18} color="#9E928A" />
          </Pressable>

          <Pressable
            style={styles.navPill}
            onPress={onOpenCollection}
            accessibilityRole="button"
            accessibilityLabel="Open Collection"
          >
            <View style={styles.navPillIconWrap}>
              <Sparkles size={18} color={Palette.warmApricot} />
            </View>
            <View style={styles.navPillTextCol}>
              <Text style={styles.navPillTitle}>Collection</Text>
              <Text style={styles.navPillSubtitle}>
                {collectionFoundCount} found
              </Text>
            </View>
            <ChevronRight size={18} color="#9E928A" />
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
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212, 163, 115, 0.15)',
    backgroundColor: '#0D0A08'
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(36, 28, 22, 0.65)'
  },
  headerTitle: {
    ...font('serif', '600'),
    fontSize: 20,
    color: Palette.obsidianText
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  infoBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(36, 28, 22, 0.5)'
  },
  daysCountText: {
    ...font('serif', '500'),
    fontSize: 14,
    color: Palette.warmApricot
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 16
  },
  heroCard: {
    backgroundColor: 'rgba(24, 18, 14, 0.72)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.28)',
    paddingHorizontal: 16,
    paddingVertical: 20,
    alignItems: 'center'
  },
  heroImageWrap: {
    width: SCREEN_WIDTH - 80,
    height: 190,
    alignItems: 'center',
    justifyContent: 'center'
  },
  sproutGlowBackdrop: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(246, 201, 142, 0.12)'
  },
  stageLineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
    width: '100%',
    paddingHorizontal: 12
  },
  stageNode: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(36, 28, 22, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(180, 160, 140, 0.3)'
  },
  stageNodeCurrent: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(246, 201, 142, 0.16)',
    borderColor: Palette.warmApricot,
    borderWidth: 1.5,
    shadowColor: Palette.warmApricot,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 2
  },
  stageDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(180, 160, 140, 0.4)'
  },
  stageDotPast: {
    backgroundColor: Palette.warmApricot
  },
  stageConnector: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(180, 160, 140, 0.25)'
  },
  stageConnectorPast: {
    backgroundColor: 'rgba(246, 201, 142, 0.5)'
  },
  stageNextNote: {
    ...font('serif', '400'),
    fontSize: 12.5,
    fontStyle: 'italic',
    color: Palette.obsidianTextMuted,
    marginTop: 14,
    textAlign: 'center'
  },
  pillsContainer: {
    gap: 12,
    marginTop: 16
  },
  navPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(26, 20, 16, 0.78)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)',
    paddingHorizontal: 16,
    paddingVertical: 14
  },
  navPillIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
    ...font('serif', '600'),
    fontSize: 16,
    color: Palette.obsidianText
  },
  navPillSubtitle: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianTextMuted,
    marginTop: 2
  }
});

