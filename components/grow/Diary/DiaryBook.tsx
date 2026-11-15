import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Dimensions
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight, BookOpen, Flower2, Droplets, Sprout } from 'lucide-react-native';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { GardenDiaryMoment } from '@/services/garden/deriveGarden';

interface DiaryBookProps {
  moments: GardenDiaryMoment[];
  onBack: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BOOK_WIDTH = SCREEN_WIDTH - 36;

export function DiaryBook({ moments, onBack }: DiaryBookProps) {
  const insets = useSafeAreaInsets();
  const [pageIndex, setPageIndex] = useState(0);

  const currentMoment = moments[pageIndex] || moments[0];
  const totalPages = moments.length || 1;

  const handlePrev = () => {
    if (pageIndex > 0) setPageIndex(pageIndex - 1);
  };

  const handleNext = () => {
    if (pageIndex < totalPages - 1) setPageIndex(pageIndex + 1);
  };

  const renderSnapshotIcon = (type?: string) => {
    switch (type) {
      case 'stream':
        return <Droplets size={36} color="#8C6E56" strokeWidth={1.8} />;
      case 'pond':
        return <Droplets size={36} color="#8C6E56" strokeWidth={1.8} />;
      case 'sprout':
        return <Sprout size={36} color="#8C6E56" strokeWidth={1.8} />;
      case 'bridge':
        return <BookOpen size={36} color="#8C6E56" strokeWidth={1.8} />;
      case 'bloom':
      default:
        return <Flower2 size={36} color="#8C6E56" strokeWidth={1.8} />;
    }
  };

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

        <Text style={styles.headerTitle}>Garden Diary</Text>

        <View style={styles.headerPlaceholder} />
      </View>

      <View style={styles.bookArea}>
        <View style={styles.bookCoverOuter}>
          <View style={styles.bookCoverInner}>
            <View style={styles.leftPage}>
              <View style={styles.snapshotFrame}>
                {renderSnapshotIcon(currentMoment?.snapshotType)}
              </View>
              <Text style={styles.leafTagText}>botanical memory</Text>
            </View>

            <View style={styles.spineDivider} />

            <View style={styles.rightPage}>
              <Text style={styles.pageHeaderLabel}>
                {currentMoment?.dateLabel} · {pageIndex + 1} / {totalPages}
              </Text>

              <Text style={styles.momentTitleText}>
                {currentMoment?.momentTitle}
              </Text>

              <View style={styles.quoteSeparator} />

              <Text style={styles.reflectionQuoteText}>
                {currentMoment?.reflectionQuote}
              </Text>
            </View>
          </View>

          <View style={styles.ribbonBookmark} pointerEvents="none" />
        </View>

        <View style={styles.pageTurnRow}>
          <Pressable
            style={[styles.turnPageBtn, pageIndex === 0 && styles.turnPageBtnDisabled]}
            onPress={handlePrev}
            disabled={pageIndex === 0}
            accessibilityLabel="Previous page"
          >
            <ChevronLeft size={18} color={pageIndex === 0 ? '#6E6660' : Palette.warmApricot} />
            <Text style={[styles.turnPageText, pageIndex === 0 && styles.turnPageTextDisabled]}>
              Previous
            </Text>
          </Pressable>

          <Text style={styles.pageCounterText}>
            Page {pageIndex + 1} of {totalPages}
          </Text>

          <Pressable
            style={[styles.turnPageBtn, pageIndex === totalPages - 1 && styles.turnPageBtnDisabled]}
            onPress={handleNext}
            disabled={pageIndex === totalPages - 1}
            accessibilityLabel="Next page"
          >
            <Text style={[styles.turnPageText, pageIndex === totalPages - 1 && styles.turnPageTextDisabled]}>
              Next
            </Text>
            <ChevronRight size={18} color={pageIndex === totalPages - 1 ? '#6E6660' : Palette.warmApricot} />
          </Pressable>
        </View>
      </View>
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
  headerPlaceholder: {
    width: 36
  },
  bookArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18
  },
  bookCoverOuter: {
    width: BOOK_WIDTH,
    height: 380,
    backgroundColor: '#32231A',
    borderRadius: 18,
    padding: 8,
    borderWidth: 2,
    borderColor: 'rgba(212, 163, 115, 0.35)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 6,
    position: 'relative'
  },
  bookCoverInner: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#F7EFE4',
    borderRadius: 12,
    overflow: 'hidden'
  },
  leftPage: {
    flex: 1,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5ECE0'
  },
  snapshotFrame: {
    width: '92%',
    height: 170,
    backgroundColor: '#FFFBF5',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(160, 130, 100, 0.25)',
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2
  },
  snapshotImage: {
    width: '100%',
    height: '100%'
  },
  leafTagText: {
    ...font('serif', '400'),
    fontSize: 10.5,
    fontStyle: 'italic',
    color: '#9C8E82',
    marginTop: 10
  },
  spineDivider: {
    width: 2,
    backgroundColor: 'rgba(120, 95, 70, 0.25)'
  },
  rightPage: {
    flex: 1.1,
    padding: 16,
    justifyContent: 'center',
    backgroundColor: '#FAF5EE'
  },
  pageHeaderLabel: {
    ...font('sans', '600'),
    fontSize: 11,
    color: '#8A7B6E',
    letterSpacing: 0.5,
    marginBottom: 8
  },
  momentTitleText: {
    ...font('serif', '600'),
    fontSize: 15,
    color: '#281E17',
    lineHeight: 20
  },
  quoteSeparator: {
    width: 28,
    height: 1.5,
    backgroundColor: 'rgba(180, 140, 100, 0.4)',
    marginVertical: 12
  },
  reflectionQuoteText: {
    ...font('serif', '400'),
    fontSize: 13,
    fontStyle: 'italic',
    color: '#524338',
    lineHeight: 18
  },
  ribbonBookmark: {
    position: 'absolute',
    top: 0,
    right: 48,
    width: 14,
    height: 48,
    backgroundColor: '#8C3D2B',
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4
  },
  pageTurnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: BOOK_WIDTH,
    marginTop: 22,
    paddingHorizontal: 8
  },
  turnPageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(36, 28, 22, 0.75)',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)'
  },
  turnPageBtnDisabled: {
    opacity: 0.4,
    borderColor: 'transparent'
  },
  turnPageText: {
    ...font('sans', '600'),
    fontSize: 12,
    color: Palette.warmApricot
  },
  turnPageTextDisabled: {
    color: '#6E6660'
  },
  pageCounterText: {
    ...font('serif', '500'),
    fontSize: 13,
    color: Palette.obsidianTextMuted
  }
});

