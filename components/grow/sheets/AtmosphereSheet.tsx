import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Modal,
  Dimensions
} from 'react-native';
import { X, Sun, Sunrise, Moon, CloudRain } from 'lucide-react-native';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { AtmosphereType } from '@/constants/GardenStore';

interface AtmosphereSheetProps {
  visible: boolean;
  currentAtmosphere: AtmosphereType;
  autoAtmosphere: boolean;
  onSelectAtmosphere: (atmo: AtmosphereType) => void;
  onToggleAuto: (enabled: boolean) => void;
  onClose: () => void;
}

const ATMOSPHERE_CONFIG: Record<
  AtmosphereType,
  { label: string; icon: React.ComponentType<any>; color: string; bg: string }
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

const ATMOSPHERES: { id: AtmosphereType; label: string; icon: React.ComponentType<any> }[] = [
  { id: 'morning', label: 'Morning', icon: Sun },
  { id: 'daylight', label: 'Daylight', icon: Sun },
  { id: 'sunset', label: 'Sunset', icon: Sunrise },
  { id: 'moonlit', label: 'Moonlit', icon: Moon },
  { id: 'rainy', label: 'Rainy', icon: CloudRain }
];

export function AtmosphereSheet({
  visible,
  currentAtmosphere,
  autoAtmosphere,
  onSelectAtmosphere,
  onToggleAuto,
  onClose
}: AtmosphereSheetProps) {
  const currentConfig = ATMOSPHERE_CONFIG[currentAtmosphere] || ATMOSPHERE_CONFIG.moonlit;
  const CurrentIcon = currentConfig.icon;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheetContainer} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handleBar} />

          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>Atmosphere</Text>
            <Pressable
              onPress={onClose}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={styles.closeBtn}
              accessibilityLabel="Close atmosphere sheet"
            >
              <X size={18} color="#A89E96" />
            </Pressable>
          </View>

          <View style={[styles.previewCircleWrap, { backgroundColor: currentConfig.bg, borderColor: currentConfig.color }]}>
            <CurrentIcon size={54} color={currentConfig.color} strokeWidth={1.8} />
            <View style={styles.previewInnerBorder} pointerEvents="none" />
          </View>

          <View style={styles.pillsRow}>
            {ATMOSPHERES.map((item) => {
              const isSelected = currentAtmosphere === item.id;
              const IconComp = item.icon;

              return (
                <Pressable
                  key={item.id}
                  style={[styles.atmoPill, isSelected && styles.atmoPillSelected]}
                  onPress={() => onSelectAtmosphere(item.id)}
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
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(8, 6, 5, 0.78)',
    justifyContent: 'flex-end'
  },
  sheetContainer: {
    backgroundColor: '#16110E',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.3)',
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 36,
    alignItems: 'center'
  },
  handleBar: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    marginBottom: 16
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 18
  },
  headerTitle: {
    ...font('serif', '600'),
    fontSize: 20,
    color: Palette.obsidianText
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(40, 32, 26, 0.6)',
    alignItems: 'center',
    justifyContent: 'center'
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
    backgroundColor: '#1C1510',
    shadowColor: Palette.warmApricot,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4
  },
  previewInnerBorder: {
    ...StyleSheet.absoluteFill,
    borderRadius: 80,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)'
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
