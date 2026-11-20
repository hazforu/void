import React from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { ChevronRight, Sprout, BookOpen } from 'lucide-react-native';
import Svg, { Line } from 'react-native-svg';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';

interface DiaryPillProps {
  onPress: () => void;
  pagesCount: number;
}

export function DiaryPill({ onPress, pagesCount }: DiaryPillProps) {
  return (
    <Pressable
      style={styles.pillContainer}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Open Garden Diary"
    >
      <View style={styles.sproutGlowWrap}>
        <View style={styles.sproutAmbientGlow} />
        <BookOpen size={22} color={Palette.warmApricot} strokeWidth={2} />
      </View>

      <View style={styles.textColumn}>
        <Text style={styles.titleText}>Garden Diary</Text>
        <Text style={styles.subtitleText}>
          {pagesCount === 0
            ? 'Your first page is waiting'
            : `${pagesCount} ${pagesCount === 1 ? 'page written' : 'pages written'}`}
        </Text>
      </View>

      <ChevronRight size={18} color="#9E928A" strokeWidth={1.8} />
    </Pressable>
  );
}

interface SaplingPillProps {
  stageName: string;
  daysGrown: number;
  subtitle: string;
  onPress: () => void;
}

export function SaplingPill({ stageName, daysGrown, subtitle, onPress }: SaplingPillProps) {
  const hasNoDays = daysGrown === 0;
  return (
    <Pressable
      style={styles.pillContainer}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${stageName}, ${daysGrown} days grown`}
    >
      <View style={styles.sproutGlowWrap}>
        <View style={styles.sproutAmbientGlow} />
        <Sprout size={24} color={Palette.warmApricot} strokeWidth={2} />
      </View>

      <View style={styles.textColumn}>
        <Text style={styles.titleText}>
          {hasNoDays ? 'Seed' : `${stageName} · ${daysGrown} ${daysGrown === 1 ? 'day' : 'days'}`}
        </Text>
        <Text style={styles.subtitleText}>
          {hasNoDays ? 'Your first page is waiting' : subtitle}
        </Text>
      </View>

      <ChevronRight size={18} color="#9E928A" strokeWidth={1.8} />
    </Pressable>
  );
}

interface PathPillProps {
  onPress: () => void;
  latestDayNumber?: number;
}

export function PathPill({ onPress, latestDayNumber = 12 }: PathPillProps) {
  const latest = Math.max(1, latestDayNumber);

  let firstDay = 1;
  let showDashedGap = false;
  let remainingDays: number[] = [];

  if (latest <= 5) {
    showDashedGap = false;
    for (let i = 2; i <= latest; i++) {
      remainingDays.push(i);
    }
  } else {
    showDashedGap = true;
    remainingDays = [latest - 3, latest - 2, latest - 1, latest];
  }

  return (
    <Pressable
      style={[styles.pillContainer, styles.pathPillContainer]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Open Your Path journey"
    >
      <View style={styles.pathHeaderRow}>
        <Text style={styles.pathTitleText}>Your Path</Text>
        <ChevronRight size={18} color="#9E928A" strokeWidth={1.8} />
      </View>

      <View style={styles.stepperContainer}>
        <View style={styles.stepperRow}>
          <View style={styles.firstNodeCol}>
            <View style={styles.sproutAboveNode}>
              <Sprout size={13} color={Palette.warmApricot} strokeWidth={2.2} />
            </View>
            <View style={[styles.stoneNode, latest === 1 && styles.stoneNodeGlowing]}>
              {latest === 1 && <View style={styles.nodeGlowAura} />}
              <Text style={styles.stoneNodeText}>{firstDay}</Text>
            </View>
          </View>

          {showDashedGap && (
            <View style={styles.dashedGapLineWrap}>
              <Svg height={2} width="100%">
                <Line
                  x1="0"
                  y1="1"
                  x2="100%"
                  y2="1"
                  stroke="rgba(180, 160, 140, 0.45)"
                  strokeWidth="1.5"
                  strokeDasharray="4, 4"
                />
              </Svg>
            </View>
          )}

          {remainingDays.map((dayNum, idx) => {
            const isLast = dayNum === latest;
            return (
              <React.Fragment key={dayNum}>
                {!showDashedGap && idx === 0 ? (
                  <View style={styles.solidConnectorLine} />
                ) : idx > 0 ? (
                  <View style={styles.solidConnectorLine} />
                ) : null}

                <View style={styles.nodeWrapper}>
                  {isLast && <View style={styles.nodeGlowAura} />}
                  <View style={[styles.stoneNode, isLast && styles.stoneNodeGlowing]}>
                    <Text style={[styles.stoneNodeText, isLast && styles.stoneNodeGlowingText]}>
                      {dayNum}
                    </Text>
                  </View>
                </View>
              </React.Fragment>
            );
          })}
        </View>
      </View>

      <Text style={styles.pathQuoteText}>
        Every little step becomes part of your story.
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pillContainer: {
    alignSelf: 'stretch',
    marginHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(24, 19, 16, 0.92)',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.22)',
    paddingHorizontal: 18,
    paddingVertical: 14,
    marginTop: 12
  },
  sproutGlowWrap: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    position: 'relative'
  },
  sproutAmbientGlow: {
    position: 'absolute',
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(246, 201, 142, 0.15)'
  },
  textColumn: {
    flex: 1
  },
  titleText: {
    ...font('serif', '500'),
    fontSize: 19,
    color: '#FAF5EE',
    letterSpacing: -0.2
  },
  subtitleText: {
    ...font('sans', '400'),
    fontSize: 14,
    color: '#9E928A',
    marginTop: 3
  },
  pathPillContainer: {
    flexDirection: 'column',
    alignItems: 'stretch',
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginTop: 10
  },
  pathHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  pathTitleText: {
    ...font('serif', '500'),
    fontSize: 19,
    color: '#FAF5EE'
  },
  stepperContainer: {
    marginTop: 4,
    marginBottom: 4
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: 4
  },
  firstNodeCol: {
    alignItems: 'center',
    justifyContent: 'flex-end'
  },
  sproutAboveNode: {
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 3
  },
  nodeWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative'
  },
  stoneNode: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#C8B9A9',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 2
  },
  stoneNodeText: {
    ...font('sans', '600'),
    fontSize: 13,
    color: '#1C1510'
  },
  stoneNodeGlowing: {
    backgroundColor: '#F5C79E',
    borderWidth: 1.5,
    borderColor: Palette.warmApricot
  },
  stoneNodeGlowingText: {
    color: '#1C1510'
  },
  nodeGlowAura: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(246, 201, 142, 0.28)'
  },
  dashedGapLineWrap: {
    flex: 1.6,
    height: 2,
    justifyContent: 'center',
    paddingHorizontal: 4,
    marginBottom: 15
  },
  solidConnectorLine: {
    flex: 1,
    height: 1.5,
    backgroundColor: 'rgba(180, 160, 140, 0.45)',
    marginBottom: 15
  },
  pathQuoteText: {
    ...font('serif', '400'),
    fontSize: 13.5,
    fontStyle: 'italic',
    color: '#A89E96',
    marginTop: 14,
    textAlign: 'center'
  }
});
