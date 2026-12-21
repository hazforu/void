import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, X } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font, Radius } from '@/constants/Theme';
import { MAX_APP_WIDTH } from '@/constants/Responsive';
import { sendFeedback } from '@/services/analytics/analytics';
import { useKeyboardOffset } from '@/utils/useKeyboardOffset';

const CATEGORIES = ['Idea', 'Bug', 'Something I love', 'Other'];

export function FeedbackModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const { keyboardOffset, onContainerLayout } = useKeyboardOffset(visible);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const close = () => {
    onClose();
    setTimeout(() => {
      setSent(false);
      setMessage('');
      setCategory(CATEGORIES[0]);
    }, 250);
  };

  const submit = () => {
    if (!message.trim()) return;
    sendFeedback({ category, message });
    setSent(true);
  };

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      onRequestClose={close}
    >
      <KeyboardAvoidingView
        onLayout={onContainerLayout}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[
          styles.backdrop,
          keyboardOffset > 0 ? { paddingBottom: keyboardOffset } : null
        ]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={close} />
        <View style={[styles.sheet, { paddingBottom: keyboardOffset > 0 ? 14 : Math.max(insets.bottom, 16) + 8 }]}>
          <View style={styles.handle} />
          <View style={styles.headRow}>
            {sent ? <View /> : <Text style={styles.title}>Send feedback</Text>}
            <Pressable onPress={close} hitSlop={12} style={styles.closeBtn} accessibilityLabel="Close">
              <X size={18} color="#A89E96" />
            </Pressable>
          </View>

          {sent ? (
            <View style={styles.sentBlock}>
              <View style={styles.sentBadge}>
                <Check size={22} color={Palette.obsidianBg} strokeWidth={3} />
              </View>
              <Text style={styles.title}>Thank you</Text>
              <Text style={styles.sentText}>
                Got it. If you are offline, it will be sent the next time you are connected.
              </Text>
              <Pressable style={styles.primary} onPress={close} accessibilityRole="button">
                <Text style={styles.primaryText}>Done</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <Text style={styles.sub}>
                Tell us what would make Void better. This message is sent to the Void team, nothing else is attached.
              </Text>
              <View style={styles.chips}>
                {CATEGORIES.map((c) => (
                  <Pressable key={c} onPress={() => setCategory(c)} style={[styles.chip, category === c && styles.chipActive]}>
                    <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
                  </Pressable>
                ))}
              </View>
              <TextInput
                value={message}
                onChangeText={setMessage}
                placeholder="Write here…"
                placeholderTextColor="#7A7068"
                multiline
                maxLength={2000}
                style={styles.input}
                textAlignVertical="top"
              />
              <Pressable
                style={[styles.primary, !message.trim() && styles.primaryDisabled]}
                disabled={!message.trim()}
                onPress={submit}
                accessibilityRole="button"
              >
                <Text style={styles.primaryText}>Send</Text>
              </Pressable>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(8, 6, 5, 0.78)', justifyContent: 'flex-end' },
  sheet: {
    width: '100%',
    maxWidth: MAX_APP_WIDTH,
    alignSelf: 'center',
    backgroundColor: '#16110E',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.3)',
    paddingHorizontal: 22,
    paddingTop: 12,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignSelf: 'center',
    marginBottom: 14,
  },
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  title: { ...font('serif', '600'), fontSize: 22, color: Palette.obsidianText },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(40,32,26,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sub: { ...font('sans', '400'), fontSize: 13, lineHeight: 19, color: Palette.obsidianTextMuted, marginBottom: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: Radius.full, borderWidth: 1, borderColor: Palette.obsidianBorder },
  chipActive: { backgroundColor: Palette.pillActiveBg, borderColor: Palette.pillActiveBorder },
  chipText: { ...font('sans', '500'), fontSize: 12.5, color: Palette.obsidianTextMuted },
  chipTextActive: { color: Palette.pillActiveText },
  input: {
    ...font('sans', '400'),
    minHeight: 120,
    maxHeight: 200,
    backgroundColor: Palette.obsidianSurface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 14,
    fontSize: 14.5,
    lineHeight: 21,
    color: Palette.obsidianText,
    marginBottom: 14,
  },
  primary: {
    alignSelf: 'stretch',
    backgroundColor: Palette.ctaBg,
    borderRadius: Radius.lg,
    minHeight: 50,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryDisabled: { opacity: 0.4 },
  primaryText: { ...font('sans', '600'), fontSize: 15, color: Palette.ctaText },
  sentBlock: { alignItems: 'center', gap: 12, paddingTop: 4, paddingBottom: 6 },
  sentBadge: { width: 48, height: 48, borderRadius: 24, backgroundColor: Palette.warmApricot, alignItems: 'center', justifyContent: 'center' },
  sentText: { ...font('sans', '400'), fontSize: 14, lineHeight: 21, color: Palette.obsidianTextMuted, textAlign: 'center', marginBottom: 8 },
});
