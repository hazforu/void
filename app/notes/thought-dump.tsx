import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TextInput, 
  Pressable, 
  KeyboardAvoidingView, 
  Platform 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Check, Sparkles } from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { useFolders } from '@/constants/FoldersStore';

export default function ThoughtDumpScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const [content, setContent] = useState('');
  const [saved, setSaved] = useState(false);
  const { addDumpItem } = useFolders();

  const handleSave = () => {
    if (content.trim()) {
      addDumpItem(content.trim());
    }
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      router.back();
    }, 800);
  };

  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.topBar}>
        <View style={styles.taglineBox}>
          <Sparkles size={14} color={Palette.dustyRose} />
          <Text style={[styles.tagline, { color: theme.textMuted }]}>
            No title. No judgment. Just your thoughts.
          </Text>
        </View>

        <Pressable 
          style={[styles.savePill, { backgroundColor: theme.primary }]}
          onPress={handleSave}
        >
          {saved ? (
            <Check size={14} color="#FFFFFF" />
          ) : (
            <Text style={styles.savePillText}>Save</Text>
          )}
        </Pressable>
      </View>

      <TextInput
        style={[styles.editor, { color: theme.text }]}
        placeholder="Type whatever comes to mind... let it all out here."
        placeholderTextColor={theme.textMuted}
        multiline
        autoFocus
        value={content}
        onChangeText={setContent}
        textAlignVertical="top"
      />

      <View style={styles.bottomBar}>
        <Text style={[styles.wordCount, { color: theme.textMuted }]}>
          {content.trim() ? `${content.trim().split(/\s+/).length} words` : 'Empty canvas'}
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.base,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  taglineBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tagline: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
  },
  savePill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savePillText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  editor: {
    flex: 1,
    fontFamily: Typography.serif,
    fontSize: Typography.size.md,
    lineHeight: 28,
    paddingTop: Spacing.sm,
  },
  bottomBar: {
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'transparent',
  },
  wordCount: {
    fontFamily: Typography.sans,
    fontSize: 11,
  },
});
