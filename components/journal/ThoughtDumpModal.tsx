import { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions
} from 'react-native';
import { X, Trash2 } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { useFolders } from '@/constants/FoldersStore';
import { formatRelativeDayTag, formatRelativeTimeLabel } from '@/utils/date';
import { useKeyboardOffset } from '@/utils/useKeyboardOffset';

interface ThoughtDumpModalProps {
  visible: boolean;
  onClose: () => void;
  onItemAdded?: (text: string) => void;
}

export function ThoughtDumpModal({ visible, onClose, onItemAdded }: ThoughtDumpModalProps) {
  const [input, setInput] = useState('');
  const { dumpItems, addDumpItem, deleteDumpItem } = useFolders();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const { keyboardOffset, onContainerLayout } = useKeyboardOffset(visible);
  const availableSheetHeight = Math.max(
    260,
    windowHeight - keyboardOffset - insets.top - 16
  );

  const handleSave = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    addDumpItem(trimmed);
    onItemAdded?.(trimmed);
    setInput('');
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        onLayout={onContainerLayout}
        style={[
          styles.overlay,
          keyboardOffset > 0 ? { paddingBottom: keyboardOffset } : null
        ]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={[
            styles.sheet,
            {
              maxHeight: availableSheetHeight,
              paddingBottom: keyboardOffset > 0 ? 14 : Math.max(24, insets.bottom + 12)
            }
          ]}
        >
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.title}>Thought Dump</Text>
              <Text style={styles.subtitle}>
                Things that need to get off your chest.
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Close Thought Dump"
            >
              <X size={18} color="#FAF5EE" />
            </Pressable>
          </View>

          <View style={styles.inputCard}>
            <Text style={styles.inputEyebrow}>A PRIVATE SPACE</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Spill whatever is weighing on you..."
              placeholderTextColor={Palette.obsidianTextSubtle}
              multiline
              autoFocus
              value={input}
              onChangeText={setInput}
              textAlignVertical="top"
            />
            <View style={styles.inputFooter}>
              <Pressable
                style={[
                  styles.saveBtn,
                  input.trim() ? styles.saveBtnActive : null
                ]}
                onPress={handleSave}
              >
                <Text style={[styles.saveBtnText, input.trim() ? styles.saveBtnTextActive : null]}>
                  Let it go
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.historyHeader}>
            <Text style={styles.sectionHeading}>Earlier thoughts</Text>
            <Text style={styles.historyCount}>{dumpItems.length}</Text>
          </View>

          <ScrollView style={styles.streamScroll} showsVerticalScrollIndicator={false}>
            {dumpItems.length === 0 ? (
              <View style={styles.emptyWrap}>
                <Text style={styles.emptyTitle}>A little more room to breathe.</Text>
                <Text style={styles.emptyText}>
                  Anything you leave here stays private until you decide what to do with it.
                </Text>
              </View>
            ) : (
              dumpItems.map((item) => (
                <View key={item.id} style={styles.dumpCard}>
                  <Text style={styles.dumpText}>{item.text}</Text>
                  <View style={styles.metaRow}>
                    <Text style={styles.metaText}>
                      {formatRelativeDayTag(item.createdAt, item.dayTag)} · {formatRelativeTimeLabel(item.createdAt, item.time)}
                    </Text>
                    <Pressable
                      onPress={() => deleteDumpItem(item.id)}
                      hitSlop={8}
                      accessibilityLabel="Delete dump item"
                    >
                      <Trash2 size={14} color={Palette.obsidianTextSubtle} />
                    </Pressable>
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#100D0A',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 28,
    height: '91%',
    maxHeight: '91%',
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  title: {
    ...font('serif', '600'),
    fontSize: 25,
    color: '#FAF5EE',
  },
  subtitle: {
    ...font('sans', '400'),
    fontSize: 13,
    lineHeight: 19,
    color: '#A89E96',
    marginTop: 5,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputCard: {
    backgroundColor: '#17120E',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    marginBottom: 24,
  },
  inputEyebrow: {
    ...font('sans', '600'),
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#968C83',
    marginBottom: 8,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  historyCount: {
    ...font('sans', '500'),
    fontSize: 11.5,
    color: '#968C83',
  },
  emptyTitle: {
    ...font('serif', '600'),
    fontSize: 18,
    color: '#EDE3D8',
    marginBottom: 7,
    textAlign: 'center',
  },
  textInput: {
    ...font('sans', '400'),
    color: '#FAF5EE',
    fontSize: 15,
    lineHeight: 24,
    minHeight: 112,
  },
  inputFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  saveBtn: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  saveBtnActive: {
    backgroundColor: Palette.warmApricot,
  },
  saveBtnText: {
    ...font('sans', '600'),
    fontSize: 12.5,
    color: '#A89E96',
  },
  saveBtnTextActive: {
    color: '#0C0A09',
  },
  sectionHeading: {
    ...font('sans', '600'),
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#A89E96',
    textTransform: 'uppercase',
  },
  streamScroll: {
    flex: 1,
    maxHeight: 360,
  },
  emptyWrap: {
    paddingVertical: 34,
    paddingHorizontal: 22,
    alignItems: 'center',
  },
  emptyText: {
    ...font('sans', '400'),
    fontSize: 13,
    lineHeight: 20,
    color: Palette.obsidianTextSubtle,
    textAlign: 'center',
  },
  dumpCard: {
    backgroundColor: '#17120E',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    marginBottom: 10,
  },
  dumpText: {
    ...font('sans', '400'),
    color: '#FAF5EE',
    fontSize: 14,
    lineHeight: 22,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  metaText: {
    ...font('sans', '400'),
    fontSize: 11,
    color: Palette.obsidianTextSubtle,
  },
});
