import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Modal,
  Dimensions
} from 'react-native';
import { X, ArrowRight, Droplets, Flower2, BookOpen, Sparkles } from 'lucide-react-native';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';

interface HowGardenGrowsSheetProps {
  visible: boolean;
  onClose: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export function HowGardenGrowsSheet({ visible, onClose }: HowGardenGrowsSheetProps) {
  const rows = [
    {
      icon: <Droplets size={26} color={Palette.warmApricot} strokeWidth={1.8} />,
      title: 'Tasks',
      arrowLabel: 'water'
    },
    {
      icon: <Flower2 size={26} color={Palette.warmApricot} strokeWidth={1.8} />,
      title: 'Habits',
      arrowLabel: 'flowers'
    },
    {
      icon: <BookOpen size={26} color={Palette.warmApricot} strokeWidth={1.8} />,
      title: 'Journal',
      arrowLabel: 'blooms'
    },
    {
      icon: <Sparkles size={26} color={Palette.warmApricot} strokeWidth={1.8} />,
      title: 'Let Go',
      arrowLabel: 'butterflies and bridge'
    }
  ];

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
            <Text style={styles.headerTitle}>How your{'\n'}garden grows</Text>
            <Pressable
              onPress={onClose}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={styles.closeBtn}
              accessibilityLabel="Close explanation"
            >
              <X size={18} color="#A89E96" />
            </Pressable>
          </View>

          <View style={styles.rowsList}>
            {rows.map((row, idx) => (
              <View key={idx} style={styles.rowItem}>
                <View style={styles.iconFrame}>
                  {row.icon}
                </View>

                <View style={styles.rowTextCol}>
                  <Text style={styles.rowTitle}>{row.title}</Text>
                  <View style={styles.arrowLabelWrap}>
                    <ArrowRight size={13} color={Palette.warmApricot} strokeWidth={2} />
                    <Text style={styles.rowArrowLabel}>{row.arrowLabel}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.divider} />

          <Text style={styles.footerPoem}>
            A calmer mind.{'\n'}A greener tomorrow.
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
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 36
  },
  handleBar: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignSelf: 'center',
    marginBottom: 16
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 20
  },
  headerTitle: {
    ...font('serif', '600'),
    fontSize: 22,
    color: Palette.obsidianText,
    lineHeight: 28
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(40, 32, 26, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2
  },
  rowsList: {
    gap: 16
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(28, 22, 18, 0.75)',
    borderRadius: 18,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.2)'
  },
  iconFrame: {
    width: 58,
    height: 52,
    borderRadius: 12,
    backgroundColor: 'rgba(20, 16, 13, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)',
    marginRight: 14,
    overflow: 'hidden'
  },
  rowImage: {
    width: '85%',
    height: '85%'
  },
  rowTextCol: {
    flex: 1
  },
  rowTitle: {
    ...font('serif', '600'),
    fontSize: 16,
    color: Palette.obsidianText
  },
  arrowLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2
  },
  rowArrowLabel: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.warmApricot
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(212, 163, 115, 0.18)',
    marginTop: 24,
    marginBottom: 16
  },
  footerPoem: {
    ...font('serif', '400'),
    fontSize: 13.5,
    fontStyle: 'italic',
    color: Palette.obsidianTextMuted,
    textAlign: 'center',
    lineHeight: 20
  }
});

