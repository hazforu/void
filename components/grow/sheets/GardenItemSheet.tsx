import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Modal,
  Dimensions
} from 'react-native';
import { X, Sparkles, Flower2, Droplets, Sun, Flame, Sprout } from 'lucide-react-native';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { GardenDiscoveryItem } from '@/services/garden/deriveGarden';

interface GardenItemSheetProps {
  item: GardenDiscoveryItem | null;
  visible: boolean;
  onClose: () => void;
  isNew?: boolean;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export function GardenItemSheet({ item, visible, onClose, isNew }: GardenItemSheetProps) {
  if (!item) return null;

  const renderItemIcon = (id: string) => {
    switch (id) {
      case 'flower_white':
        return <Flower2 size={32} color={Palette.warmApricot} />;
      case 'stone_pond':
        return <Droplets size={32} color={Palette.warmApricot} />;
      case 'butterflies':
        return <Sparkles size={32} color={Palette.warmApricot} />;
      case 'lantern':
        return <Sun size={32} color={Palette.warmApricot} />;
      case 'bridge':
        return <Flame size={32} color={Palette.warmApricot} />;
      case 'lily_pad':
      case 'tree':
      default:
        return <Sprout size={32} color={Palette.warmApricot} />;
    }
  };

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
            <View style={styles.thumbnailCircle}>
              {renderItemIcon(item.id)}
            </View>

            <Pressable
              onPress={onClose}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={styles.closeBtn}
              accessibilityLabel="Close item details"
            >
              <X size={18} color="#A89E96" />
            </Pressable>
          </View>

          {isNew && (
            <View style={styles.newBadgeWrap}>
              <Sparkles size={12} color={Palette.warmApricot} strokeWidth={2.2} />
              <Text style={styles.newBadgeText}>New Discovery</Text>
            </View>
          )}

          <Text style={styles.itemTitle}>{item.title}</Text>
          <Text style={styles.itemCategory}>{item.unlockRequirement}</Text>

          <View style={styles.storyCard}>
            <Text style={styles.storyText}>"{item.story}"</Text>
          </View>

          <View style={styles.statusRow}>
            <Sparkles size={13} color={Palette.warmApricot} />
            <Text style={styles.statusText}>Part of your living garden</Text>
          </View>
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
    paddingHorizontal: 24,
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
    marginBottom: 14
  },
  thumbnailCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(38, 30, 24, 0.9)',
    borderWidth: 1.5,
    borderColor: 'rgba(212, 163, 115, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden'
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(40, 32, 26, 0.6)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  newBadgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: 'rgba(212, 163, 115, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.35)',
    marginBottom: 8,
    marginTop: 4
  },
  newBadgeText: {
    ...font('sans', '600'),
    fontSize: 12,
    color: Palette.warmApricot,
    letterSpacing: 0.3
  },
  itemTitle: {
    ...font('serif', '600'),
    fontSize: 22,
    color: Palette.obsidianText,
    textAlign: 'center',
    marginTop: 8
  },
  itemCategory: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.warmApricot,
    marginTop: 4,
    textAlign: 'center'
  },
  storyCard: {
    backgroundColor: 'rgba(24, 18, 14, 0.72)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.18)',
    paddingHorizontal: 18,
    paddingVertical: 16,
    width: '100%',
    marginTop: 18
  },
  storyText: {
    ...font('serif', '400'),
    fontSize: 14,
    fontStyle: 'italic',
    color: '#E8DFD8',
    textAlign: 'center',
    lineHeight: 20
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 18
  },
  statusText: {
    ...font('sans', '500'),
    fontSize: 12,
    color: Palette.obsidianTextMuted
  }
});
