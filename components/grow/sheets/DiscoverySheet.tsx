import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Modal,
  Dimensions
} from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { GardenDiscoveryItem } from '@/services/garden/deriveGarden';

interface DiscoverySheetProps {
  discovery: GardenDiscoveryItem | null;
  visible: boolean;
  onExplore: (discovery: GardenDiscoveryItem) => void;
  onDismiss: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export function DiscoverySheet({
  discovery,
  visible,
  onExplore,
  onDismiss
}: DiscoverySheetProps) {
  if (!discovery) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.backdrop}>
        <View style={styles.cardContainer}>
          <View style={styles.haloGlow} pointerEvents="none" />

          <View style={styles.badgeWrap}>
            <Sparkles size={32} color={Palette.warmApricot} />
          </View>

          <Text style={styles.newHeader}>New!</Text>
          <Text style={styles.messageText}>
            {discovery.title} has bloomed{'\n'}in your garden.
          </Text>

          <Pressable
            style={styles.exploreBtn}
            onPress={() => onExplore(discovery)}
            accessibilityRole="button"
            accessibilityLabel="Explore new discovery"
          >
            <Text style={styles.exploreBtnText}>Explore</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(8, 6, 5, 0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24
  },
  cardContainer: {
    width: Math.min(SCREEN_WIDTH - 48, 320),
    backgroundColor: '#16110E',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: 'rgba(212, 163, 115, 0.45)',
    paddingHorizontal: 24,
    paddingVertical: 28,
    alignItems: 'center',
    position: 'relative',
    shadowColor: Palette.warmApricot,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8
  },
  haloGlow: {
    position: 'absolute',
    top: 20,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(246, 201, 142, 0.12)'
  },
  badgeWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(38, 30, 24, 0.85)',
    borderWidth: 1.5,
    borderColor: Palette.warmApricot,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14
  },
  newHeader: {
    ...font('serif', '700'),
    fontSize: 22,
    color: Palette.obsidianText,
    marginBottom: 6
  },
  messageText: {
    ...font('sans', '400'),
    fontSize: 14,
    color: Palette.obsidianTextMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 22
  },
  exploreBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: Palette.ctaBg,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Palette.warmApricot,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4
  },
  exploreBtnText: {
    ...font('sans', '600'),
    fontSize: 15,
    color: Palette.ctaText
  }
});
