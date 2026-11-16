import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Dimensions
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, ArrowRight, Check, BookOpen, Sprout } from 'lucide-react-native';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';

interface GardenComparisonProps {
  totalDays: number;
  currentMonthName: string;
  activeDaysCount: number;
  tasksFinishedCount: number;
  diaryPagesWrittenCount: number;
  showYouCameBackCard: boolean;
  onBack: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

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
  const [sliderIndex, setSliderIndex] = useState(3);

  const sliderSteps = totalDays > 0
    ? [1, Math.min(7, totalDays), Math.min(14, totalDays), totalDays]
    : [0, 0, 0, 0];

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
        <View style={styles.replayCard}>
          <View style={styles.comparisonRow}>
            <View style={styles.stageSide}>
              <Text style={styles.dayTag}>Day 1</Text>
              <View style={styles.stageImageWrap}>
                <Sprout size={36} color={Palette.warmApricot} strokeWidth={1.8} />
              </View>
            </View>

            <View style={styles.arrowWrap}>
              <ArrowRight size={18} color={Palette.warmApricot} strokeWidth={2} />
            </View>

            <View style={styles.stageSide}>
              <Text style={styles.dayTag}>Day {sliderSteps[sliderIndex]}</Text>
              <View style={styles.stageImageWrap}>
                <Sprout size={48} color={Palette.warmApricot} strokeWidth={2} />
              </View>
            </View>
          </View>

          <View style={styles.sliderTrackRow}>
            {sliderSteps.map((step, idx) => (
              <Pressable
                key={step}
                style={styles.sliderTouchTarget}
                onPress={() => setSliderIndex(idx)}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                accessibilityLabel={`Replay day ${step}`}
              >
                <View
                  style={[
                    styles.sliderDot,
                    idx <= sliderIndex && styles.sliderDotActive,
                    idx === sliderIndex && styles.sliderDotCurrent
                  ]}
                />
              </Pressable>
            ))}
            <View style={styles.sliderLine} />
          </View>

          <Text style={styles.sliderLabel}>DRAG TO REPLAY</Text>
        </View>

        <View style={styles.dividerLine} />

        <View style={styles.monthlySection}>
          <Text style={styles.monthHeader}>{currentMonthName}</Text>

          {activeDaysCount === 0 ? (
            <View style={styles.waitingCard}>
              <Text style={styles.waitingText}>Your first page is waiting</Text>
            </View>
          ) : (
            <View style={styles.metricsList}>
              <View style={styles.metricRow}>
                <View style={styles.metricCheckWrap}>
                  <Check size={14} color={Palette.warmApricot} strokeWidth={2.5} />
                </View>
                <Text style={styles.metricText}>
                  {activeDaysCount} {activeDaysCount === 1 ? 'day' : 'days'} you showed up
                </Text>
              </View>

              <View style={styles.metricRow}>
                <View style={styles.metricCheckWrap}>
                  <Check size={14} color={Palette.warmApricot} strokeWidth={2.5} />
                </View>
                <Text style={styles.metricText}>
                  {tasksFinishedCount} {tasksFinishedCount === 1 ? 'task' : 'tasks'} finished
                </Text>
              </View>

              <View style={styles.metricRow}>
                <View style={styles.metricCheckWrap}>
                  <BookOpen size={14} color={Palette.warmApricot} strokeWidth={2} />
                </View>
                <Text style={styles.metricText}>
                  {diaryPagesWrittenCount} {diaryPagesWrittenCount === 1 ? 'diary page' : 'diary pages'} written
                </Text>
              </View>
            </View>
          )}
        </View>

        {showYouCameBackCard && (
          <View style={styles.welcomingCard}>
            <View style={styles.welcomingIconCircle}>
              <Sprout size={16} color={Palette.warmApricot} />
            </View>
            <View style={styles.welcomingTextCol}>
              <Text style={styles.welcomingTitle}>You came back.</Text>
              <Text style={styles.welcomingBody}>
                Your garden was here when you returned.
              </Text>
            </View>
          </View>
        )}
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
  headerPlaceholder: {
    width: 36
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 18
  },
  replayCard: {
    backgroundColor: 'rgba(24, 18, 14, 0.76)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.28)',
    paddingHorizontal: 20,
    paddingVertical: 22,
    alignItems: 'center'
  },
  comparisonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 20
  },
  stageSide: {
    alignItems: 'center'
  },
  dayTag: {
    ...font('sans', '500'),
    fontSize: 12,
    color: Palette.obsidianTextMuted,
    marginBottom: 8
  },
  stageImageWrap: {
    width: 90,
    height: 90,
    alignItems: 'center',
    justifyContent: 'center'
  },
  stageImage: {
    width: '100%',
    height: '100%'
  },
  arrowWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(36, 28, 22, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  sliderTrackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '84%',
    position: 'relative',
    height: 30
  },
  sliderLine: {
    position: 'absolute',
    left: 8,
    right: 8,
    height: 2,
    backgroundColor: 'rgba(180, 160, 140, 0.25)',
    zIndex: 1
  },
  sliderTouchTarget: {
    zIndex: 5,
    padding: 6
  },
  sliderDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#3E3228',
    borderWidth: 1.5,
    borderColor: 'rgba(180, 160, 140, 0.35)'
  },
  sliderDotActive: {
    backgroundColor: Palette.warmApricot,
    borderColor: Palette.warmApricot
  },
  sliderDotCurrent: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FAF5EE',
    shadowColor: Palette.warmApricot,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 5,
    elevation: 3
  },
  sliderLabel: {
    ...font('sans', '600'),
    fontSize: 10,
    color: '#8A7E75',
    letterSpacing: 1.2,
    marginTop: 10
  },
  dividerLine: {
    height: 1,
    backgroundColor: 'rgba(212, 163, 115, 0.16)',
    marginVertical: 20
  },
  monthlySection: {
    backgroundColor: 'rgba(24, 18, 14, 0.65)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.22)',
    paddingHorizontal: 18,
    paddingVertical: 18
  },
  monthHeader: {
    ...font('serif', '600'),
    fontSize: 17,
    color: Palette.obsidianText,
    marginBottom: 14
  },
  metricsList: {
    gap: 12
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  metricCheckWrap: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(246, 201, 142, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(246, 201, 142, 0.25)'
  },
  metricText: {
    ...font('sans', '400'),
    fontSize: 14,
    color: '#E8DFD8'
  },
  welcomingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(26, 20, 16, 0.78)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
    marginTop: 14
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
  welcomingTextCol: {
    flex: 1
  },
  welcomingTitle: {
    ...font('serif', '600'),
    fontSize: 15,
    color: Palette.obsidianText
  },
  welcomingBody: {
    ...font('sans', '400'),
    fontSize: 12.5,
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  waitingCard: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center'
  },
  waitingText: {
    ...font('serif', '400'),
    fontSize: 15,
    fontStyle: 'italic',
    color: '#A89E96',
    textAlign: 'center'
  }
});

