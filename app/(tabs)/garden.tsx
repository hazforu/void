import React, { useState } from 'react';
import { 
  StyleSheet, 
  ScrollView, 
  View, 
  Text, 
  Pressable 
} from 'react-native';
import Svg, { 
  Circle, 
  Path, 
  Rect, 
  G, 
  Defs, 
  LinearGradient, 
  Stop 
} from 'react-native-svg';
import { 
  Sun, 
  Moon, 
  CloudRain, 
  Sunrise, 
  Award, 
  Info 
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

type Atmosphere = 'morning' | 'sunset' | 'moonlit' | 'rainy';

export default function GardenScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const [atmosphere, setAtmosphere] = useState<Atmosphere>('morning');

  const atmosphereStyles = {
    morning: {
      skyStart: '#FDFBF7',
      skyEnd: '#F2EFEB',
      grass: '#7B9A76',
      accent: Palette.leafGreen,
      name: 'Morning Light',
      desc: 'Soft dawn sunlight and waking leaves',
    },
    sunset: {
      skyStart: '#FDEEE8',
      skyEnd: '#F2D7CE',
      grass: '#6E8A68',
      accent: Palette.dustyRose,
      name: 'Golden Sunset',
      desc: 'Warm evening glow and quiet horizon',
    },
    moonlit: {
      skyStart: '#201C2B',
      skyEnd: '#13111B',
      grass: '#354335',
      accent: Palette.softerPlum,
      name: 'Moonlit Night',
      desc: 'Stars, fireflies, and restful silence',
    },
    rainy: {
      skyStart: '#E8EFF2',
      skyEnd: '#D0DFE5',
      grass: '#5C7A60',
      accent: Palette.rainBlue,
      name: 'Rainy Garden',
      desc: 'Gentle raindrops nourishing deep roots',
    },
  };

  const currentAtmo = atmosphereStyles[atmosphere];

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.canvasCard, { borderColor: theme.border }]}>
        <Svg width="100%" height={260} viewBox="0 0 340 260">
          <Defs>
            <LinearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={currentAtmo.skyStart} stopOpacity="1" />
              <Stop offset="1" stopColor={currentAtmo.skyEnd} stopOpacity="1" />
            </LinearGradient>
          </Defs>

          <Rect x="0" y="0" width="340" height="260" rx="16" fill="url(#skyGrad)" />

          {atmosphere === 'moonlit' ? (
            <G transform="translate(260, 45)">
              <Circle cx="0" cy="0" r="18" fill="#FDF3CE" opacity="0.9" />
              <Circle cx="6" cy="-4" r="15" fill={currentAtmo.skyStart} />
              <Circle cx="-120" cy="110" r="3" fill="#FEE75C" opacity="0.8" />
              <Circle cx="-60" cy="80" r="2.5" fill="#FEE75C" opacity="0.7" />
              <Circle cx="-180" cy="95" r="3" fill="#FEE75C" opacity="0.9" />
            </G>
          ) : atmosphere === 'rainy' ? (
            <G opacity="0.6">
              <Path d="M40,30 L30,60" stroke="#7CA9BA" strokeWidth="1.5" strokeLinecap="round" />
              <Path d="M120,20 L110,50" stroke="#7CA9BA" strokeWidth="1.5" strokeLinecap="round" />
              <Path d="M220,35 L210,65" stroke="#7CA9BA" strokeWidth="1.5" strokeLinecap="round" />
              <Path d="M290,25 L280,55" stroke="#7CA9BA" strokeWidth="1.5" strokeLinecap="round" />
            </G>
          ) : (
            <Circle cx="260" cy="50" r="22" fill={atmosphere === 'sunset' ? '#F49D7E' : '#FFE599'} opacity="0.85" />
          )}

          <Path 
            d="M0,195 Q90,175 180,190 T340,185 L340,260 L0,260 Z" 
            fill={currentAtmo.grass} 
            opacity="0.95" 
          />
          <Path 
            d="M0,215 Q120,205 240,215 T340,210 L340,260 L0,260 Z" 
            fill={currentAtmo.grass} 
          />

          <G transform="translate(170, 205)">
            <Path 
              d="M0,0 Q-4,-35 2,-70" 
              stroke="#55754C" 
              strokeWidth="4" 
              strokeLinecap="round" 
              fill="none" 
            />

            <Path 
              d="M-1,-30 Q-28,-42 -22,-20 Q-15,-20 0,-26" 
              fill="#6E9662" 
            />

            <Path 
              d="M1,-45 Q26,-58 20,-36 Q14,-36 0,-41" 
              fill="#7AA76E" 
            />

            <G transform="translate(2, -72)">
              <Circle cx="0" cy="-10" r="8" fill={Palette.petalPink} opacity="0.9" />
              <Circle cx="-10" cy="-2" r="8" fill={Palette.petalPink} opacity="0.9" />
              <Circle cx="10" cy="-2" r="8" fill={Palette.petalPink} opacity="0.9" />
              <Circle cx="-6" cy="8" r="8" fill={Palette.petalPink} opacity="0.9" />
              <Circle cx="6" cy="8" r="8" fill={Palette.petalPink} opacity="0.9" />
              <Circle cx="0" cy="0" r="6" fill="#FEE75C" />
            </G>
          </G>

          <G transform="translate(85, 218)">
            <Path d="M0,0 Q-2,-16 0,-25" stroke="#55754C" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <Path d="M0,-14 Q-12,-20 -9,-10 Q-5,-10 0,-12" fill="#7AA76E" />
            <Path d="M0,-20 Q12,-25 9,-16 Q5,-16 0,-18" fill="#8BB97F" />
          </G>
        </Svg>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Atmosphere</Text>
        <Text style={[styles.currentAtmoDesc, { color: theme.textMuted }]}>{currentAtmo.desc}</Text>
      </View>

      <View style={styles.atmoRow}>
        {(['morning', 'sunset', 'moonlit', 'rainy'] as Atmosphere[]).map((atm) => {
          const isActive = atmosphere === atm;
          const icons = {
            morning: Sun,
            sunset: Sunrise,
            moonlit: Moon,
            rainy: CloudRain,
          };
          const Icon = icons[atm];

          return (
            <Pressable
              key={atm}
              style={[
                styles.atmoChip,
                { 
                  backgroundColor: isActive ? theme.primary : theme.surface, 
                  borderColor: isActive ? theme.primary : theme.border 
                }
              ]}
              onPress={() => setAtmosphere(atm)}
            >
              <Icon size={16} color={isActive ? '#FFFFFF' : theme.text} />
              <Text style={[styles.atmoChipText, { color: isActive ? '#FFFFFF' : theme.text }]}>
                {atm.charAt(0).toUpperCase() + atm.slice(1)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.philosophyCard, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
        <Info size={18} color={Palette.sageGreen} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={[styles.philosophyTitle, { color: theme.text }]}>The Garden Promise</Text>
          <Text style={[styles.philosophyBody, { color: theme.textMuted }]}>
            Flowers never wither or die from inactivity. Missing days is never punished. Rest is recognized as growth.
          </Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Garden Discoveries</Text>
      </View>

      <View style={[styles.discoveryCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Award size={20} color={Palette.sunGold} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.discoveryTitle, { color: theme.text }]}>The First Seed Blossom</Text>
          <Text style={[styles.discoverySub, { color: theme.textMuted }]}>
            Planted on your very first day with VOID.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.base,
    paddingBottom: Spacing.huge,
  },
  canvasCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
    ...Shadows.gentle,
  },
  sectionHeader: {
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.md,
    fontWeight: '600',
  },
  currentAtmoDesc: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    marginTop: 2,
  },
  atmoRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  atmoChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  atmoChipText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    fontWeight: '600',
  },
  philosophyCard: {
    flexDirection: 'row',
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: Spacing.xl,
    alignItems: 'flex-start',
  },
  philosophyTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.sm,
    fontWeight: '600',
  },
  philosophyBody: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    lineHeight: 18,
    marginTop: 2,
  },
  discoveryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    ...Shadows.soft,
  },
  discoveryTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.sm,
    fontWeight: '600',
  },
  discoverySub: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    marginTop: 2,
  },
});
