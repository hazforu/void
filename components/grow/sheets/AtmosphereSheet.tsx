import { type ComponentType } from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { Sun, Sunrise, Moon, CloudRain } from 'lucide-react-native';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { AtmosphereType } from '@/constants/GardenStore';
import { GrowSheetModal } from './GrowSheetModal';

interface AtmosphereSheetProps {
  visible: boolean;
  currentAtmosphere: AtmosphereType;
  onSelectAtmosphere: (atmo: AtmosphereType) => void;
  onClose: () => void;
}

const ATMOSPHERE_CONFIG: Record<
  AtmosphereType,
  { label: string; icon: ComponentType<any>; color: string; bg: string }
> = {
  morning: {
    label: 'Morning',
    icon: Sun,
    color: '#F59E0B',
    bg: 'rgba(245, 158, 11, 0.12)'
  },
  daylight: {
    label: 'Daylight',
    icon: Sun,
    color: '#FBBF24',
    bg: 'rgba(251, 191, 36, 0.12)'
  },
  sunset: {
    label: 'Sunset',
    icon: Sunrise,
    color: '#F97316',
    bg: 'rgba(249, 115, 22, 0.12)'
  },
  moonlit: {
    label: 'Moonlit',
    icon: Moon,
    color: Palette.warmApricot,
    bg: 'rgba(212, 163, 115, 0.12)'
  },
  rainy: {
    label: 'Rainy',
    icon: CloudRain,
    color: '#94A3B8',
    bg: 'rgba(148, 163, 184, 0.12)'
  }
};

export function AtmosphereSheet({
  visible,
  currentAtmosphere,
  onSelectAtmosphere,
  onClose
}: AtmosphereSheetProps) {
  const currentConfig = ATMOSPHERE_CONFIG[currentAtmosphere] || ATMOSPHERE_CONFIG.moonlit;
  const CurrentIcon = currentConfig.icon;
  const entries = Object.entries(ATMOSPHERE_CONFIG) as [
    AtmosphereType,
    (typeof ATMOSPHERE_CONFIG)[AtmosphereType]
  ][];

  return (
    <GrowSheetModal
      visible={visible}
      onClose={onClose}
      closeLabel="Close atmosphere sheet"
      title="Atmosphere"
      sheetStyle={styles.sheetAlign}
    >
      <View style={[styles.previewCircleWrap, { borderColor: currentConfig.color }]}>
        <View style={[styles.previewTintFill, { backgroundColor: currentConfig.bg }]} pointerEvents="none" />
        <CurrentIcon size={54} color={currentConfig.color} strokeWidth={1.8} />
      </View>

      <View style={styles.pillsRow}>
        {entries.map(([id, item]) => {
          const isSelected = currentAtmosphere === id;
          const IconComp = item.icon;

          return (
            <Pressable
              key={id}
              style={[styles.atmoPill, isSelected && styles.atmoPillSelected]}
              onPress={() => onSelectAtmosphere(id)}
              accessibilityRole="button"
              accessibilityLabel={item.label}
            >
              <IconComp
                size={15}
                color={isSelected ? Palette.warmApricot : '#9E928A'}
                strokeWidth={isSelected ? 2.2 : 1.8}
              />
              <Text style={[styles.atmoPillText, isSelected && styles.atmoPillSelectedText]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.breatheSubtext}>
        Let your garden breathe with you.
      </Text>
    </GrowSheetModal>
  );
}

const styles = StyleSheet.create({
  sheetAlign: {
    alignItems: 'center'
  },
  previewCircleWrap: {
    width: 160,
    height: 160,
    borderRadius: 80,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(212, 163, 115, 0.45)',
    marginVertical: 14,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16110E'
  },
  previewTintFill: {
    ...StyleSheet.absoluteFill
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
    width: '100%'
  },
  atmoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(28, 22, 18, 0.72)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.2)'
  },
  atmoPillSelected: {
    backgroundColor: 'rgba(44, 34, 26, 0.95)',
    borderColor: Palette.warmApricot
  },
  atmoPillText: {
    ...font('sans', '500'),
    fontSize: 12,
    color: '#9E928A'
  },
  atmoPillSelectedText: {
    color: Palette.warmApricot,
    ...font('sans', '600')
  },
  breatheSubtext: {
    ...font('serif', '400'),
    fontSize: 13,
    fontStyle: 'italic',
    color: Palette.obsidianTextMuted,
    marginTop: 18,
    textAlign: 'center'
  }
});
