import { StyleSheet, View, Text } from 'react-native';
import { ArrowRight, Droplets, Flower2, BookOpen, Leaf } from 'lucide-react-native';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { GrowSheetModal } from './GrowSheetModal';

interface HowGardenGrowsSheetProps {
  visible: boolean;
  onClose: () => void;
}

export function HowGardenGrowsSheet({ visible, onClose }: HowGardenGrowsSheetProps) {
  const rows = [
    {
      icon: <Droplets size={26} color={Palette.warmApricot} strokeWidth={1.8} />,
      title: 'Tasks',
      arrowLabel: 'fills the stream & pond'
    },
    {
      icon: <Flower2 size={26} color={Palette.warmApricot} strokeWidth={1.8} />,
      title: 'Habits',
      arrowLabel: 'plants & grows flowers'
    },
    {
      icon: <BookOpen size={26} color={Palette.warmApricot} strokeWidth={1.8} />,
      title: 'Journal',
      arrowLabel: 'grows your tree & diary'
    },
    {
      icon: <Leaf size={26} color={Palette.warmApricot} strokeWidth={1.8} />,
      title: 'Let Go',
      arrowLabel: 'butterflies & fireflies'
    }
  ];

  return (
    <GrowSheetModal
      visible={visible}
      onClose={onClose}
      closeLabel="Close explanation"
      headerAlign="flex-start"
      headerMarginBottom={20}
      sheetStyle={styles.sheetPad}
      headerLeft={<Text style={styles.headerTitle}>How your{'\n'}garden grows</Text>}
    >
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
    </GrowSheetModal>
  );
}

const styles = StyleSheet.create({
  sheetPad: {
    paddingHorizontal: 24
  },
  headerTitle: {
    ...font('serif', '600'),
    fontSize: 22,
    color: Palette.obsidianText,
    lineHeight: 28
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

