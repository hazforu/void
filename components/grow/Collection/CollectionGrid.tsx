import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Dimensions
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, Flower2, Droplets, Sparkles, Sun, Flame, Sprout } from 'lucide-react-native';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { GardenDiscoveryItem } from '@/services/garden/deriveGarden';

interface CollectionGridProps {
  unlockedItems: GardenDiscoveryItem[];
  lockedItems: GardenDiscoveryItem[];
  onBack: () => void;
  onSelectItem: (item: GardenDiscoveryItem) => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ITEM_WIDTH = Math.floor((SCREEN_WIDTH - 64) / 3);

export function CollectionGrid({
  unlockedItems,
  lockedItems,
  onBack,
  onSelectItem
}: CollectionGridProps) {
  const insets = useSafeAreaInsets();

  const renderItemIcon = (id: string) => {
    switch (id) {
      case 'flower_white':
        return <Flower2 size={28} color={Palette.warmApricot} strokeWidth={1.8} />;
      case 'stone_pond':
        return <Droplets size={28} color={Palette.warmApricot} strokeWidth={1.8} />;
      case 'butterflies':
        return <Sparkles size={28} color={Palette.warmApricot} strokeWidth={1.8} />;
      case 'lantern':
        return <Sun size={28} color={Palette.warmApricot} strokeWidth={1.8} />;
      case 'bridge':
        return <Flame size={28} color={Palette.warmApricot} strokeWidth={1.8} />;
      case 'lily_pad':
        return <Droplets size={28} color={Palette.warmApricot} strokeWidth={1.8} />;
      default:
        return <Sprout size={28} color={Palette.warmApricot} strokeWidth={1.8} />;
    }
  };

  const nextItem = lockedItems[0];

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

        <Text style={styles.headerTitle}>Collection</Text>

        <Text style={styles.foundCountText}>{unlockedItems.length} found</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {nextItem && (
          <View style={styles.nextBanner}>
            <Text style={styles.nextBannerLabel}>Next discovery:</Text>
            <Text style={styles.nextBannerTitle}>{nextItem.title}</Text>
          </View>
        )}

        <View style={styles.gridWrap}>
          {unlockedItems.map((item) => (
            <Pressable
              key={item.id}
              style={styles.cardUnlocked}
              onPress={() => onSelectItem(item)}
              accessibilityRole="button"
              accessibilityLabel={item.title}
            >
              <View style={styles.imageWrap}>
                {renderItemIcon(item.id)}
              </View>
              <Text style={styles.itemTitleText} numberOfLines={1}>
                {item.title}
              </Text>
            </Pressable>
          ))}

          {lockedItems.map((item) => (
            <View key={item.id} style={styles.cardLocked}>
              <View style={styles.questionCircle}>
                <Text style={styles.questionMarkText}>?</Text>
              </View>
              <Text style={styles.lockedNoteText} numberOfLines={2}>
                {item.unlockRequirement}
              </Text>
            </View>
          ))}
        </View>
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
  foundCountText: {
    ...font('serif', '500'),
    fontSize: 14,
    color: Palette.warmApricot
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16
  },
  nextBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(28, 22, 18, 0.72)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.2)',
    marginBottom: 18
  },
  nextBannerLabel: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.obsidianTextMuted
  },
  nextBannerTitle: {
    ...font('serif', '600'),
    fontSize: 13.5,
    color: Palette.warmApricot
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },
  cardUnlocked: {
    width: ITEM_WIDTH,
    backgroundColor: 'rgba(26, 20, 16, 0.8)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.28)',
    padding: 10,
    alignItems: 'center'
  },
  imageWrap: {
    width: '100%',
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6
  },
  thumbnailImage: {
    width: '80%',
    height: '80%'
  },
  itemTitleText: {
    ...font('serif', '500'),
    fontSize: 11.5,
    color: '#E8DFD8',
    textAlign: 'center'
  },
  cardLocked: {
    width: ITEM_WIDTH,
    height: 106,
    backgroundColor: 'rgba(18, 14, 12, 0.55)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(180, 160, 140, 0.22)',
    borderStyle: 'dashed',
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  questionCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(40, 32, 26, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6
  },
  questionMarkText: {
    ...font('serif', '600'),
    fontSize: 13,
    color: '#9E928A'
  },
  lockedNoteText: {
    ...font('sans', '400'),
    fontSize: 10,
    color: '#8A7E75',
    textAlign: 'center',
    lineHeight: 13
  }
});

