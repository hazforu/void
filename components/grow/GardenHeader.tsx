import React from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { Sun, Sunrise, Moon, CloudRain } from 'lucide-react-native';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { AtmosphereType } from '@/constants/GardenStore';

interface GardenHeaderProps {
  atmosphere: AtmosphereType;
  onOpenAtmosphere: () => void;
}

export function GardenHeader({ atmosphere, onOpenAtmosphere }: GardenHeaderProps) {
  const getAtmosphereIcon = () => {
    switch (atmosphere) {
      case 'morning':
        return <Sun size={20} color={Palette.warmApricot} strokeWidth={2} />;
      case 'daylight':
        return <Sun size={20} color={Palette.warmApricot} strokeWidth={2.2} />;
      case 'sunset':
        return <Sunrise size={20} color={Palette.warmApricot} strokeWidth={2} />;
      case 'moonlit':
        return <Moon size={20} color={Palette.warmApricot} strokeWidth={2} />;
      case 'rainy':
        return <CloudRain size={20} color={Palette.warmApricot} strokeWidth={2} />;
      default:
        return <Sun size={20} color={Palette.warmApricot} strokeWidth={2} />;
    }
  };

  return (
    <View style={styles.headerContainer}>
      <View style={styles.titleWrap}>
        <Text style={styles.titleText}>Grow</Text>
        <Text style={styles.subtitleText}>Your little world, growing with you.</Text>
      </View>

      <Pressable
        style={styles.atmosphereButton}
        onPress={onOpenAtmosphere}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        accessibilityLabel="Change atmosphere"
        accessibilityRole="button"
      >
        {getAtmosphereIcon()}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14
  },
  titleWrap: {
    flex: 1
  },
  titleText: {
    ...font('serif', '600'),
    fontSize: 34,
    color: Palette.obsidianText,
    letterSpacing: -0.4,
    lineHeight: 40
  },
  subtitleText: {
    ...font('sans', '400'),
    fontSize: 14,
    color: Palette.obsidianTextMuted,
    marginTop: 4
  },
  atmosphereButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(32, 26, 22, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 16
  }
});
