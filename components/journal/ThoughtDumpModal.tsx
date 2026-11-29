import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { X, Trash2 } from 'lucide-react-native';
import { Palette } from '@/constants/Colors';
import { font, Radius, Spacing } from '@/constants/Theme';
import { useFolders } from '@/constants/FoldersStore';
import { formatRelativeDayTag, formatRelativeTimeLabel } from '@/utils/date';

interface ThoughtDumpModalProps {
  visible: boolean;
  onClose: () => void;
  onItemAdded?: (text: string) => void;
}

export function ThoughtDumpModal({ visible, onClose, onItemAdded }: ThoughtDumpModalProps) {
  const [input, setInput] = useState('');
  const { dumpItems, addDumpItem, deleteDumpItem } = useFolders();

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
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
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
            <TextInput
              style={styles.textInput}
              placeholder="Type whatever is weighing on you... no formatting, no judgment."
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
                <Text style={styles.saveBtnText}>Save</Text>
              </Pressable>
            </View>
          </View>

          <Text style={styles.sectionHeading}>Earlier dumps</Text>

          <ScrollView style={styles.streamScroll} showsVerticalScrollIndicator={false}>
            {dumpItems.length === 0 ? (
              <View style={styles.emptyWrap}>
                <Text style={styles.emptyText}>No thoughts dumped yet.</Text>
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
    backgroundColor: '#120F16',
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    paddingHorizontal: Spacing.base,
    paddingTop: 20,
    paddingBottom: 36,
    maxHeight: '85%',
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
    fontSize: 22,
    color: '#FAF5EE',
  },
  subtitle: {
    ...font('sans', '400'),
    fontSize: 13,
    color: '#A89E96',
    marginTop: 2,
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
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: Radius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 20,
  },
  textInput: {
    ...font('sans', '400'),
    color: '#FAF5EE',
    fontSize: 14.5,
    lineHeight: 22,
    minHeight: 80,
  },
  inputFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  saveBtnActive: {
    backgroundColor: Palette.warmApricot,
  },
  saveBtnText: {
    ...font('sans', '600'),
    fontSize: 13,
    color: '#0C0A09',
  },
  sectionHeading: {
    ...font('mono', '400'),
    fontSize: 11,
    letterSpacing: 1.2,
    color: '#A89E96',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  streamScroll: {
    maxHeight: 280,
  },
  emptyWrap: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyText: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.obsidianTextSubtle,
  },
  dumpCard: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: Radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    marginBottom: 10,
  },
  dumpText: {
    ...font('sans', '400'),
    color: '#FAF5EE',
    fontSize: 13.5,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  metaText: {
    ...font('mono', '400'),
    fontSize: 11,
    color: Palette.obsidianTextSubtle,
  },
});
