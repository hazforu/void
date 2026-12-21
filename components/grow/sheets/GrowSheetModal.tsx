import { type ReactNode } from 'react';
import { Modal, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { MAX_APP_WIDTH } from '@/constants/Responsive';

interface GrowSheetModalProps {
  visible: boolean;
  onClose: () => void;
  closeLabel: string;
  title?: string;
  headerLeft?: ReactNode;
  headerAlign?: 'center' | 'flex-start';
  headerMarginBottom?: number;
  sheetStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
}

export function GrowSheetModal({
  visible,
  onClose,
  closeLabel,
  title,
  headerLeft,
  headerAlign = 'center',
  headerMarginBottom = 18,
  sheetStyle,
  children
}: GrowSheetModalProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheetContainer,
            { paddingBottom: Math.max(insets.bottom, 16) + 14 },
            sheetStyle
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.handleBar} />
          <View style={[styles.headerRow, { alignItems: headerAlign, marginBottom: headerMarginBottom }]}>
            {headerLeft ?? <Text style={styles.headerTitle}>{title}</Text>}
            <Pressable
              onPress={onClose}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={styles.closeBtn}
              accessibilityLabel={closeLabel}
            >
              <X size={18} color="#A89E96" />
            </Pressable>
          </View>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(8, 6, 5, 0.78)',
    justifyContent: 'flex-end',
    alignItems: 'center'
  },
  sheetContainer: {
    width: '100%',
    maxWidth: MAX_APP_WIDTH,
    backgroundColor: '#16110E',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: 'rgba(212, 163, 115, 0.3)',
    paddingHorizontal: 22,
    paddingTop: 12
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
    justifyContent: 'space-between',
    width: '100%'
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
  }
});
