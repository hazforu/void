import React from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import Svg, { Path, Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';

interface MilestoneTrackProps {
  milestones: number[];
  currentStreak: number;
  earnedMilestones: number[];
  onSelectMilestone: (days: number, isEarned: boolean, daysLeft: number) => void;
}

function SproutIcon({ earned }: { earned: boolean }) {
  const stroke = earned ? '#E8B878' : 'rgba(255, 255, 255, 0.32)';
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 21 V10"
        stroke={stroke}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M12 14 C9 14 6 11 6 8 C9 8 12 11 12 14 Z"
        stroke={stroke}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12 12 C15 12 18 9 18 6 C15 6 12 9 12 12 Z"
        stroke={stroke}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function MilestoneTrack({
  milestones,
  currentStreak,
  earnedMilestones,
  onSelectMilestone
}: MilestoneTrackProps) {
  const totalCount = milestones.length;
  if (totalCount === 0) return null;

  let progressRatio = 0;
  if (totalCount > 1) {
    if (currentStreak >= milestones[totalCount - 1]) {
      progressRatio = 1;
    } else if (currentStreak <= 0) {
      progressRatio = 0;
    } else if (currentStreak < milestones[0]) {
      progressRatio = (currentStreak / milestones[0]) / (totalCount - 1);
    } else {
      for (let i = 0; i < totalCount - 1; i++) {
        const start = milestones[i];
        const end = milestones[i + 1];
        if (currentStreak >= start && currentStreak < end) {
          const frac = (currentStreak - start) / (end - start);
          progressRatio = (i + frac) / (totalCount - 1);
          break;
        }
      }
    }
  }

  const nextMilestone = milestones.find((m) => !earnedMilestones.includes(m));
  const daysLeft = nextMilestone ? Math.max(1, nextMilestone - currentStreak) : 0;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Milestones</Text>
        <Text style={styles.helperText}>
          {nextMilestone
            ? `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} to your ${nextMilestone}-day milestone`
            : 'All milestones earned!'}
        </Text>
      </View>

      <View style={styles.trackWrapper}>
        <View style={styles.trackLineBase} />
        <View
          style={[
            styles.trackLineActive,
            { width: `${Math.max(0, Math.min(100, progressRatio * 100))}%` }
          ]}
        />

        <View style={styles.nodesRow}>
          {milestones.map((m) => {
            const isEarned = earnedMilestones.includes(m);
            const remaining = Math.max(0, m - currentStreak);

            return (
              <Pressable
                key={m}
                style={styles.nodeColumn}
                onPress={() => onSelectMilestone(m, isEarned, remaining)}
                accessibilityLabel={`${m} days milestone`}
              >
                <View style={styles.circleContainer}>
                  {isEarned && (
                    <View style={styles.glowWrapper} pointerEvents="none">
                      <Svg width={64} height={64} viewBox="0 0 64 64">
                        <Defs>
                          <RadialGradient id={`glow_${m}`} cx="50%" cy="50%" r="50%">
                            <Stop offset="0" stopColor="#F6C98E" stopOpacity="0.55" />
                            <Stop offset="0.55" stopColor="#E8B878" stopOpacity="0.22" />
                            <Stop offset="1" stopColor="#D99D5D" stopOpacity="0" />
                          </RadialGradient>
                        </Defs>
                        <Circle cx={32} cy={32} r={32} fill={`url(#glow_${m})`} />
                      </Svg>
                    </View>
                  )}

                  <View
                    style={[
                      styles.circleNode,
                      isEarned ? styles.circleNodeEarned : styles.circleNodeLocked
                    ]}
                  >
                    <SproutIcon earned={isEarned} />
                  </View>
                </View>

                <Text
                  style={[
                    styles.daysNumber,
                    isEarned ? styles.daysNumberEarned : styles.daysNumberLocked
                  ]}
                >
                  {m}
                </Text>
                <Text
                  style={[
                    styles.daysUnit,
                    isEarned ? styles.daysUnitEarned : styles.daysUnitLocked
                  ]}
                >
                  days
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
    marginBottom: 20
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 16
  },
  sectionTitle: {
    ...font('serif', '400'),
    fontSize: 20,
    color: Palette.obsidianText
  },
  helperText: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.warmApricot
  },
  trackWrapper: {
    position: 'relative',
    paddingTop: 8,
    paddingBottom: 4
  },
  trackLineBase: {
    position: 'absolute',
    top: 31,
    left: 23,
    right: 23,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.12)'
  },
  trackLineActive: {
    position: 'absolute',
    top: 31,
    left: 23,
    height: 2.5,
    backgroundColor: '#D4A373'
  },
  nodesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  nodeColumn: {
    alignItems: 'center',
    width: 60
  },
  circleContainer: {
    width: 46,
    height: 46,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative'
  },
  glowWrapper: {
    position: 'absolute',
    width: 64,
    height: 64,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1
  },
  circleNode: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#120F0D',
    borderWidth: 1.8,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2
  },
  circleNodeEarned: {
    borderColor: '#E8B878'
  },
  circleNodeLocked: {
    borderColor: 'rgba(255, 255, 255, 0.18)'
  },
  daysNumber: {
    ...font('serif', '600'),
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center'
  },
  daysNumberEarned: {
    color: '#FAF5EE'
  },
  daysNumberLocked: {
    color: 'rgba(255, 255, 255, 0.45)'
  },
  daysUnit: {
    ...font('sans', '400'),
    fontSize: 11.5,
    marginTop: 1,
    textAlign: 'center'
  },
  daysUnitEarned: {
    color: Palette.obsidianTextMuted
  },
  daysUnitLocked: {
    color: Palette.obsidianTextSubtle
  }
});

