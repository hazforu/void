import { Fragment } from 'react';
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
  const countLabel =
    pagesCount === 0
      ? 'No pages yet'
      : `${pagesCount} ${pagesCount === 1 ? 'page' : 'pages'}`;

  return (
    <Pressable
      style={styles.pillCard}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Open Garden Diary"
    >
      <View style={styles.pillRow}>
        <View style={styles.pillHeaderLeft}>
          <BookOpen size={14} color={Palette.warmApricot} strokeWidth={2.1} />
          <Text style={styles.pillTitleText}>Garden Diary</Text>
        </View>
        <View style={styles.pillHeaderRight}>
          <Text style={styles.pillMetaText}>{countLabel}</Text>
          <ChevronRight size={16} color="#9E928A" strokeWidth={1.8} />
        </View>
      </View>
    </Pressable>
  );
}

interface PathPillProps {
  onPress: () => void;
  latestDayNumber?: number;
}

export function PathPill({ onPress, latestDayNumber = 1 }: PathPillProps) {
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
      style={[styles.pillCard, styles.pathPillCard]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Open Your Path journey"
    >
      <View style={styles.pathHeaderRow}>
        <View style={styles.pillHeaderLeft}>
          <Sprout size={14} color={Palette.warmApricot} strokeWidth={2.1} />
          <Text style={styles.pillTitleText}>Your Path</Text>
        </View>
        <View style={styles.pillHeaderRight}>
          <Text style={styles.pillMetaText}>Day {latest}</Text>
          <ChevronRight size={16} color="#9E928A" strokeWidth={1.8} />
        </View>
      </View>

      <View style={styles.stepperRow}>
        <View style={styles.nodeWrapper}>
          {latest === 1 && <View style={styles.nodeGlowAura} />}
          <View style={[styles.stoneNode, latest === 1 && styles.stoneNodeGlowing]}>
            <Text style={[styles.stoneNodeText, latest === 1 && styles.stoneNodeGlowingText]}>
              {firstDay}
            </Text>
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
                stroke="rgba(180, 160, 140, 0.42)"
                strokeWidth="1.5"
                strokeDasharray="4, 4"
              />
            </Svg>
          </View>
        )}

        {remainingDays.map((dayNum, idx) => {
          const isLast = dayNum === latest;
          return (
            <Fragment key={dayNum}>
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
            </Fragment>
          );
        })}
      </View>

      <Text style={styles.pathQuoteText}>
        Every little step becomes part of your story.
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pillCard: {
    alignSelf: 'stretch',
    marginHorizontal: 20,
    backgroundColor: 'rgba(24, 19, 16, 0.92)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.22)',
    paddingHorizontal: 16,
    paddingVertical: 17,
    marginTop: 10
  },
  pathPillCard: {
    paddingVertical: 11
  },
  pillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  pathHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  pillHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  pillHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5
  },
  pillTitleText: {
    ...font('serif', '500'),
    fontSize: 16.5,
    color: '#FAF5EE',
    letterSpacing: -0.2
  },
  pillMetaText: {
    ...font('mono', '400'),
    fontSize: 11,
    color: '#9E928A'
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    marginVertical: 2
  },
  nodeWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative'
  },
  stoneNode: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#C8B9A9',
    alignItems: 'center',
    justifyContent: 'center'
  },
  stoneNodeText: {
    ...font('sans', '600'),
    fontSize: 11.5,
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
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(246, 201, 142, 0.25)'
  },
  dashedGapLineWrap: {
    flex: 1.4,
    height: 2,
    justifyContent: 'center',
    paddingHorizontal: 4
  },
  solidConnectorLine: {
    flex: 1,
    height: 1.5,
    backgroundColor: 'rgba(180, 160, 140, 0.42)'
  },
  pathQuoteText: {
    ...font('serif', '400'),
    fontSize: 11.5,
    fontStyle: 'italic',
    color: '#968C83',
    marginTop: 8,
    textAlign: 'center'
  }
});
