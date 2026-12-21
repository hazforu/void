import { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, ChevronLeft, Feather, Trash2 } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font, Spacing, Radius } from '@/constants/Theme';
import { useFolders } from '@/constants/FoldersStore';
import { formatRelativeDayTag, formatRelativeTimeLabel } from '@/utils/date';
import { useKeyboardOffset } from '@/utils/useKeyboardOffset';

export default function ThoughtDumpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { keyboardOffset, onContainerLayout } = useKeyboardOffset(true);
  const [content, setContent] = useState('');
  const [saved, setSaved] = useState(false);
  const { dumpItems, addDumpItem, deleteDumpItem } = useFolders();

  const handleSave = () => {
    const trimmed = content.trim();
    if (!trimmed) return;
    addDumpItem(trimmed);
    setContent('');
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
    }, 900);
  };

  return (
    <KeyboardAvoidingView
      onLayout={onContainerLayout}
      style={[
        styles.root,
        keyboardOffset > 0 ? { paddingBottom: keyboardOffset } : null
      ]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.headerBar, { paddingTop: Math.max(insets.top, 16) + 8 }]}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        >
          <ChevronLeft size={22} color={Palette.obsidianText} strokeWidth={2} />
        </Pressable>
        <Text style={styles.headerTitle}>Thought Dump</Text>
        <Pressable
          style={[styles.savePill, !content.trim() && !saved && styles.savePillDisabled]}
          onPress={handleSave}
          disabled={!content.trim() && !saved}
          accessibilityLabel="Save thought"
        >
          {saved ? (
            <Check size={14} color={Palette.ctaText} strokeWidth={2.5} />
          ) : (
            <Text style={styles.savePillText}>Dump</Text>
          )}
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom, 20) + 20 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.taglineBox}>
          <Feather size={14} color={Palette.warmApricot} />
          <Text style={styles.tagline}>
            No title. No judgment. Just your thoughts.
          </Text>
        </View>

        <View style={styles.editorCard}>
          <TextInput
            style={styles.editor}
            placeholder="Spill whatever is weighing on you..."
            placeholderTextColor={Palette.obsidianTextSubtle}
            multiline
            autoFocus
            value={content}
            onChangeText={setContent}
            textAlignVertical="top"
          />
          <View style={styles.editorFooter}>
            <Text style={styles.wordCount}>
              {content.trim() ? `${content.trim().split(/\s+/).length} words` : 'Empty canvas'}
            </Text>
          </View>
        </View>

        <Text style={styles.streamHeading}>RECENT THOUGHTS</Text>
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
                  accessibilityLabel="Delete thought"
                >
                  <Trash2 size={14} color={Palette.obsidianTextSubtle} />
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.obsidianBg,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: Palette.obsidianBorder,
    backgroundColor: Palette.obsidianBg,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  headerTitle: {
    ...font('serif', '600'),
    fontSize: 19,
    color: Palette.obsidianText,
  },
  savePill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.full,
    backgroundColor: Palette.ctaBg,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 64,
  },
  savePillDisabled: {
    opacity: 0.45,
  },
  savePillText: {
    ...font('sans', '600'),
    fontSize: 12.5,
    color: Palette.ctaText,
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.base,
  },
  taglineBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: Spacing.md,
  },
  tagline: {
    ...font('sans', '400'),
    fontSize: 12.5,
    color: Palette.obsidianTextMuted,
  },
  editorCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: Spacing.base,
    marginBottom: Spacing.lg,
  },
  editor: {
    ...font('serif', '400'),
    fontSize: 16,
    lineHeight: 24,
    color: Palette.obsidianText,
    minHeight: 130,
  },
  editorFooter: {
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Palette.obsidianBorderSubtle,
    marginTop: Spacing.sm,
  },
  wordCount: {
    ...font('sans', '400'),
    fontSize: 11,
    color: Palette.obsidianTextSubtle,
  },
  streamHeading: {
    ...font('sans', '600'),
    fontSize: 11.5,
    letterSpacing: 0.6,
    color: Palette.obsidianTextMuted,
    marginBottom: Spacing.sm,
  },
  emptyWrap: {
    paddingVertical: Spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.obsidianTextSubtle,
  },
  dumpCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 14,
    marginBottom: Spacing.sm,
  },
  dumpText: {
    ...font('sans', '400'),
    fontSize: 14,
    lineHeight: 20,
    color: Palette.obsidianText,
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
