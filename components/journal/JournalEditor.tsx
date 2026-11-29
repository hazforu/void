import React, { useState, useEffect, useRef, useMemo } from 'react';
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
  Alert
} from 'react-native';
import { Image } from 'expo-image';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import {
  X,
  Trash2,
  Check,
  Eye,
  Edit3,
  Image as ImageIcon,
  Highlighter,
  Bold,
  Italic,
  Flower2,
  CloudMoon,
  RotateCcw,
  Camera,
  DoorOpen,
  Type
} from 'lucide-react-native';
import Svg, { Path, Circle } from 'react-native-svg';

import { Palette } from '@/constants/Colors';
import { font, Radius, Spacing } from '@/constants/Theme';
import { MoodType, moodConfig } from '@/constants/MoodStore';
import { JournalEntry, DreamEntry } from '@/constants/JournalStore';
import { FolderItem } from '@/constants/FoldersStore';
import { storage } from '@/services/storage/storageAdapter';
import {
  extractJournalPhotoFilename,
  getJournalPhotosDir,
  resolveJournalPhotoUri
} from '@/utils/media';
import {
  FormatRange,
  TextSpan,
  TypingOverride,
  applyTextEdit,
  buildSpans,
  getActiveFormats,
  legacySnippetsToRanges,
  toggleFormat,
  trimWithRanges
} from '@/components/richText';

const STORAGE_KEY_DRAFT = '@void_journal_draft_v1';

function ThoughtDumpIcon({ size = 20, color = '#A89E96' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M17.5 17a4.5 4.5 0 0 0 .5-8.97 6 6 0 0 0-11.83 1.5A4.5 4.5 0 0 0 7 17h10.5z"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="8" cy="20.5" r="1.1" fill={color} />
      <Circle cx="5.5" cy="21.5" r="0.8" fill={color} />
    </Svg>
  );
}

const EMOTION_THEMES: { id: string; label: MoodType | 'Default'; color: string }[] = [
  { id: 'none', label: 'Default', color: Palette.obsidianBorder },
  { id: 'joyful', label: 'Joyful', color: Palette.moodJoyful },
  { id: 'calm', label: 'Calm', color: Palette.moodCalm },
  { id: 'loved', label: 'Loved', color: Palette.moodLoved },
  { id: 'grateful', label: 'Grateful', color: Palette.moodGrateful },
  { id: 'tired', label: 'Tired', color: Palette.moodTired },
  { id: 'anxious', label: 'Anxious', color: Palette.moodAnxious },
  { id: 'heavy', label: 'Heavy', color: Palette.moodHeavy },
  { id: 'angry', label: 'Angry', color: Palette.moodAngry },
];

const DREAM_MODES = [
  { id: 'lucid', label: 'Lucid', color: Palette.moodGrateful, Icon: Eye },
  { id: 'happy', label: 'Peaceful', color: Palette.moodJoyful, Icon: Flower2 },
  { id: 'nightmare', label: 'Nightmare', color: Palette.moodAngry, Icon: CloudMoon },
  { id: 'recurring', label: 'Recurring', color: Palette.moodTired, Icon: RotateCcw },
  { id: 'memories', label: 'Memories', color: Palette.moodLoved, Icon: Camera },
  { id: 'surreal', label: 'Surreal', color: Palette.moodHeavy, Icon: DoorOpen },
] as const;

function spanTextStyle(span: TextSpan, family: 'serif' | 'sans' | 'mono', isPaperMode: boolean) {
  const st: any = { ...font(family, span.isBold ? '600' : '400') };
  if (span.isItalic) st.fontStyle = 'italic';
  if (span.isHighlight) {
    st.backgroundColor = isPaperMode ? 'rgba(212, 163, 115, 0.35)' : 'rgba(212, 163, 115, 0.28)';
    st.color = isPaperMode ? '#1C2421' : '#FAF5EE';
  }
  return st;
}

function FormattedTextView({
  text,
  formats,
  dumpSnippets = [],
  fontFamily = 'sans',
  isPaperMode = false,
  onOpenDump
}: {
  text: string;
  formats: FormatRange[];
  dumpSnippets?: string[];
  fontFamily?: 'serif' | 'sans' | 'mono';
  isPaperMode?: boolean;
  onOpenDump?: () => void;
}) {
  const spans = useMemo(() => buildSpans(text, formats, dumpSnippets), [text, formats, dumpSnippets]);

  return (
    <View style={styles.formattedTextWrapper}>
      <Text
        style={[
          styles.formattedTextRoot,
          font(fontFamily, '400'),
          fontFamily === 'serif' ? { fontSize: 16.5, lineHeight: 25 } : null,
          { color: isPaperMode ? '#2B3530' : '#FAF5EE' }
        ]}
      >
        {spans.map((span, idx) => (
          <Text key={idx} style={spanTextStyle(span, fontFamily, isPaperMode)}>
            {span.text}
          </Text>
        ))}
      </Text>
    </View>
  );
}

export interface JournalEditorSaveData {
  id?: string;
  title: string;
  body: string;
  mood?: MoodType;
  moodColor?: string;
  fontFamily: 'serif' | 'sans' | 'mono';
  photos: (number | string)[];
  formats: FormatRange[];
  dumpSnippets: string[];
  dreamTheme?: DreamEntry['theme'];
  folder?: string;
}

export interface JournalEditorProps {
  visible: boolean;
  editorType: 'entry' | 'dream' | 'note';
  initialData?: any;
  folders: FolderItem[];
  defaultMood?: MoodType;
  onClose: () => void;
  onSave: (data: JournalEditorSaveData) => void;
  onDelete?: (id: string) => void;
  onOpenDump: () => void;
  onSendSelectionToDump: (text: string) => void;
}

export function JournalEditor({
  visible,
  editorType,
  initialData,
  folders,
  defaultMood,
  onClose,
  onSave,
  onDelete,
  onOpenDump,
  onSendSelectionToDump
}: JournalEditorProps) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [themeColor, setThemeColor] = useState<string>('');
  const [moodName, setMoodName] = useState<MoodType | undefined>(undefined);
  const [fontFamily, setFontFamily] = useState<'serif' | 'sans' | 'mono'>('sans');
  const [photos, setPhotos] = useState<(number | string)[]>([]);
  const [dreamTheme, setDreamTheme] = useState<DreamEntry['theme']>('lucid');
  const [folder, setFolder] = useState<string>('');
  const [paperMode, setPaperMode] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [dumpSnippets, setDumpSnippets] = useState<string[]>([]);
  const [formats, setFormats] = useState<FormatRange[]>([]);
  const [showTypographyMenu, setShowTypographyMenu] = useState(false);

  const [selection, setSelection] = useState<{ start: number; end: number }>({ start: 0, end: 0 });
  const [forcedSelection, setForcedSelection] = useState<{ start: number; end: number } | undefined>(undefined);
  const [typingOverride, setTypingOverrideState] = useState<TypingOverride>(null);
  const typingOverrideRef = useRef<TypingOverride>(null);
  const typingAnchorRef = useRef<number | null>(null);
  const selectionRef = useRef<{ start: number; end: number }>({ start: 0, end: 0 });
  const bodyInputRef = useRef<React.ElementRef<typeof TextInput>>(null);
  const snapshotRef = useRef({ title: '', body: '', photoKey: '' });

  const setTypingOverride = (val: TypingOverride) => {
    typingOverrideRef.current = val;
    setTypingOverrideState(val);
  };

  useEffect(() => {
    if (!visible) return;

    if (initialData) {
      setTitle(initialData.title || '');
      setBody(initialData.preview || initialData.body || '');
      setThemeColor(initialData.moodColor || initialData.categoryColor || '');
      setMoodName(initialData.mood);
      setFontFamily(initialData.fontFamily || (editorType === 'dream' ? 'serif' : 'sans'));
      setPhotos(initialData.photos || []);
      setDreamTheme(initialData.theme || 'lucid');
      setFolder(initialData.folder || '');
      setDumpSnippets(initialData.dumpSnippets || []);
      setFormats(
        initialData.formats ??
        legacySnippetsToRanges(
          initialData.preview || initialData.body || '',
          initialData.highlightSnippets,
          initialData.boldSnippets,
          initialData.italicSnippets
        )
      );
      setPreviewMode(false);
      snapshotRef.current = {
        title: initialData.title || '',
        body: initialData.preview || initialData.body || '',
        photoKey: (initialData.photos || []).map(String).join('|')
      };
    } else {
      snapshotRef.current = { title: '', body: '', photoKey: '' };
      let draftTitle = '';
      let draftBody = '';
      try {
        const rawDraft = storage.getItem(STORAGE_KEY_DRAFT);
        if (rawDraft) {
          const parsed = JSON.parse(rawDraft);
          if (parsed && parsed.type === editorType) {
            draftTitle = parsed.title || '';
            draftBody = parsed.body || '';
          }
        }
      } catch {}

      setTitle(draftTitle);
      setBody(draftBody);
      setPhotos([]);
      setDumpSnippets([]);
      setFormats([]);
      setPreviewMode(false);

      if (editorType === 'entry') {
        const initialMood = defaultMood || 'Joyful';
        setMoodName(initialMood);
        setThemeColor(moodConfig[initialMood]?.color || Palette.moodJoyful);
        setFontFamily('sans');
      } else if (editorType === 'dream') {
        setDreamTheme('lucid');
        setThemeColor(Palette.moodGrateful);
        setFontFamily('serif');
      } else {
        const target = folders[0]?.name || 'Ideas';
        setFolder(target);
        setThemeColor(Palette.moodCalm);
        setFontFamily('sans');
      }
    }

    selectionRef.current = { start: 0, end: 0 };
    typingAnchorRef.current = null;
    setSelection({ start: 0, end: 0 });
    setForcedSelection(undefined);
    setTypingOverride(null);
    setShowTypographyMenu(false);
  }, [visible, initialData, editorType, defaultMood]);

  const writeDraft = () => {
    if (initialData || (!title && !body)) return;
    try {
      storage.setItem(
        STORAGE_KEY_DRAFT,
        JSON.stringify({ type: editorType, title, body, updatedAt: new Date().toISOString() })
      );
    } catch {}
  };

  useEffect(() => {
    if (!visible || initialData) return;
    if (!title && !body) return;
    const t = setTimeout(writeDraft, 600);
    return () => clearTimeout(t);
  }, [title, body, visible, initialData, editorType]);

  const clearDraft = () => {
    try {
      storage.removeItem(STORAGE_KEY_DRAFT);
    } catch {}
  };

  const hasUnsavedChanges = initialData
    ? title !== snapshotRef.current.title ||
      body !== snapshotRef.current.body ||
      photos.map(String).join('|') !== snapshotRef.current.photoKey
    : title.trim().length > 0 || body.trim().length > 0;

  const handleCloseAttempt = () => {
    if (!hasUnsavedChanges) {
      onClose();
      return;
    }

    if (initialData) {
      if (Platform.OS === 'web') {
        if (window.confirm('Discard your changes?')) onClose();
      } else {
        Alert.alert('Discard changes?', 'Your edits to this page have not been saved.', [
          { text: 'Keep Editing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: onClose }
        ]);
      }
      return;
    }

    if (Platform.OS === 'web') {
      if (window.confirm('Discard unsaved draft?')) {
        clearDraft();
        onClose();
      }
    } else {
      Alert.alert('Unsaved Writing', 'Would you like to keep your draft or discard it?', [
        {
          text: 'Keep Draft',
          onPress: () => {
            writeDraft();
            onClose();
          }
        },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: () => {
            clearDraft();
            onClose();
          }
        }
      ]);
    }
  };

  const canSave = title.trim().length > 0 || body.trim().length > 0 || photos.length > 0;

  const handleSave = () => {
    if (!canSave) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const finalTitle = title.trim() || 'Untitled';
    const finalBody = body.trim();
    const finalFormats = trimWithRanges(body, formats).ranges;

    clearDraft();
    onSave({
      id: initialData?.id,
      title: finalTitle,
      body: finalBody,
      mood: moodName,
      moodColor: themeColor,
      fontFamily,
      photos,
      formats: finalFormats,
      dumpSnippets,
      dreamTheme,
      folder
    });
  };

  const handlePickPhoto = async () => {
    if (photos.length >= 4) {
      if (Platform.OS === 'web') {
        window.alert('You can add up to 4 photos to one page.');
      } else {
        Alert.alert('Photo limit', 'You can add up to 4 photos to one page.');
      }
      return;
    }
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8
      });
      if (!res.canceled && res.assets && res.assets.length > 0) {
        const sourceUri = res.assets[0].uri;
        if (sourceUri && photos.length < 4) {
          let persistentUri = sourceUri;
          try {
            const dir = getJournalPhotosDir();
            if (dir) {
              const dirInfo = await FileSystem.getInfoAsync(dir);
              if (!dirInfo.exists) {
                await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
              }
              const ext = sourceUri.split('.').pop() || 'jpg';
              const filename = `journal_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
              const targetUri = `${dir}${filename}`;
              await FileSystem.copyAsync({ from: sourceUri, to: targetUri });
              persistentUri = extractJournalPhotoFilename(targetUri);
            }
          } catch (copyErr) {
            if (__DEV__) {
              console.warn('Failed to copy journal photo to document directory:', copyErr);
            }
          }
          setPhotos((prev) => [...prev, persistentUri]);
        }
      }
    } catch (pickerErr) {
      if (__DEV__) {
        console.warn('Image picker error:', pickerErr);
      }
    }
  };

  const handleBodyChange = (nextText: string) => {
    const prevText = body;
    typingAnchorRef.current = null;

    const edit = applyTextEdit(formats, prevText, nextText, typingOverrideRef.current);
    setBody(nextText);
    setFormats(edit.ranges);

    const nextCursor = Math.max(0, Math.min(nextText.length, edit.cursor));
    selectionRef.current = { start: nextCursor, end: nextCursor };
    setSelection({ start: nextCursor, end: nextCursor });

    if (Platform.OS === 'web') {
      setForcedSelection(undefined);
    } else {
      setForcedSelection({ start: nextCursor, end: nextCursor });
      requestAnimationFrame(() => setForcedSelection(undefined));
    }
  };

  const handleBodySelectionChange = (e: any) => {
    const sel = e.nativeEvent.selection;
    selectionRef.current = sel;
    setSelection(sel);
    if (sel.start === sel.end) {
      typingAnchorRef.current = sel.start;
      setTypingOverride(null);
    }
  };

  const activeFormats = useMemo(() => {
    return getActiveFormats(formats, selection.start, selection.end, typingOverride);
  }, [formats, selection, typingOverride]);

  const handleToggleFormat = (type: 'bold' | 'italic' | 'highlight') => {
    const sStart = Math.min(selection.start, selection.end);
    const sEnd = Math.max(selection.start, selection.end);
    if (sEnd > sStart) {
      setFormats(toggleFormat(formats, type, sStart, sEnd));
    } else {
      const nextActive = !activeFormats[type];
      setTypingOverride({ ...(typingOverride || {}), [type]: nextActive });
    }
  };

  const hasSelection = selection.end > selection.start;
  const selectedSnippet = hasSelection ? body.slice(selection.start, selection.end) : '';

  const handleSendSelectionToDump = () => {
    if (!selectedSnippet.trim()) return;
    onSendSelectionToDump(selectedSnippet.trim());
    setDumpSnippets((prev) => [...prev, selectedSnippet.trim()]);
    setSelection({ start: selection.end, end: selection.end });
  };

  const editorSpans = useMemo(() => {
    return buildSpans(body, formats, dumpSnippets);
  }, [body, formats, dumpSnippets]);

  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;

  const dateLabel = useMemo(() => {
    const raw = initialData?.createdAt ? new Date(initialData.createdAt) : new Date();
    const d = isNaN(raw.getTime()) ? new Date() : raw;
    return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }, [initialData, visible]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleCloseAttempt}
    >
      <KeyboardAvoidingView
        style={styles.modalOverlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={[
            styles.sheetContainer,
            paperMode ? styles.sheetPaper : styles.sheetDark
          ]}
        >
          <View style={styles.headerRow}>
            <Pressable onPress={handleCloseAttempt} style={styles.headerBtn}>
              <Text style={[styles.cancelText, paperMode ? { color: '#667770' } : { color: '#A89E96' }]}>
                Cancel
              </Text>
            </Pressable>

            <View style={styles.headerTitleWrap}>
              <Text style={[styles.headerTitle, paperMode ? { color: '#1B2420' } : { color: '#FAF5EE' }]}>
                {editorType === 'entry' ? 'Daily Journal' : editorType === 'dream' ? 'Dream Journal' : 'Note'}
              </Text>
              <Text style={[styles.headerDate, paperMode ? { color: '#667770' } : { color: '#A89E96' }]}>
                {dateLabel}
              </Text>
            </View>

            <View style={styles.headerActions}>
              {Boolean(initialData?.id && onDelete) && (
                <Pressable
                  onPress={() => {
                    if (initialData?.id && onDelete) {
                      onDelete(initialData.id);
                    }
                    onClose();
                  }}
                  style={styles.deleteBtn}
                  accessibilityLabel="Delete entry"
                >
                  <Trash2 size={17} color="#C86658" strokeWidth={1.7} />
                </Pressable>
              )}
              <Pressable
                onPress={handleSave}
                disabled={!canSave}
                accessibilityRole="button"
                accessibilityLabel="Save"
                accessibilityState={{ disabled: !canSave }}
                style={[
                  styles.saveBtn,
                  paperMode ? styles.saveBtnPaper : styles.saveBtnDark,
                  !canSave && styles.saveBtnDisabled
                ]}
              >
                <Text style={[styles.saveBtnText, paperMode && styles.saveBtnTextPaper]}>Save</Text>
              </Pressable>
            </View>
          </View>

          <ScrollView
            style={styles.editorScroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {editorType === 'dream' && (
              <View style={styles.configStrip}>
                <Text style={styles.configLabel}>Dream Mode</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsRow}>
                  {DREAM_MODES.map((dm) => {
                    const isSel = dreamTheme === dm.id;
                    const ModeIcon = dm.Icon;
                    return (
                      <Pressable
                        key={dm.id}
                        style={[
                          styles.modePill,
                          {
                            borderColor: isSel ? dm.color : dm.color + '55',
                            backgroundColor: isSel ? dm.color + '33' : dm.color + '12',
                            borderWidth: isSel ? 1.8 : 1.2,
                          }
                        ]}
                        onPress={() => {
                          setDreamTheme(dm.id);
                          setThemeColor(dm.color);
                        }}
                      >
                        <ModeIcon size={14} color={dm.color} strokeWidth={isSel ? 2.2 : 1.6} />
                        <Text style={[styles.modePillText, isSel ? { fontWeight: '600' } : null]}>
                          {dm.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            {editorType === 'note' && (
              <View style={styles.configStrip}>
                <Text style={styles.configLabel}>Folder</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsRow}>
                  <Pressable
                    style={[styles.folderPill, !folder ? styles.folderPillActive : null]}
                    onPress={() => setFolder('')}
                  >
                    <Text style={[styles.folderPillText, !folder ? styles.folderPillTextActive : null]}>
                      No Folder
                    </Text>
                  </Pressable>
                  {folders.map((f) => {
                    const isSel = (folder || '').trim().toLowerCase() === f.name.trim().toLowerCase();
                    return (
                      <Pressable
                        key={f.id}
                        style={[styles.folderPill, isSel ? styles.folderPillActive : null]}
                        onPress={() => setFolder(f.name)}
                      >
                        <Text style={[styles.folderPillText, isSel ? styles.folderPillTextActive : null]}>
                          {f.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            {editorType !== 'dream' && (
              <View style={styles.configStrip}>
                <Text style={styles.configLabel}>Mood Tone</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.paletteRow}>
                  {EMOTION_THEMES.map((th) => {
                    const isSel = th.id === 'none'
                      ? (!themeColor || themeColor === Palette.obsidianBorder)
                      : themeColor === th.color;
                    return (
                      <Pressable
                        key={th.id}
                        style={[
                          styles.colorDot,
                          { backgroundColor: th.color },
                          isSel ? styles.colorDotActive : null
                        ]}
                        onPress={() => {
                          if (th.id === 'none') {
                            setThemeColor('');
                            setMoodName(undefined);
                          } else {
                            setThemeColor(th.color);
                            setMoodName(th.label as MoodType);
                          }
                        }}
                        accessibilityLabel={th.label}
                      >
                        {isSel && <Check size={12} color="#0C0A09" strokeWidth={3} />}
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            <View
              style={[
                styles.canvas,
                paperMode ? styles.canvasPaper : styles.canvasDark
              ]}
            >
              <TextInput
                style={[
                  styles.titleInput,
                  paperMode ? { color: '#1B2420' } : { color: '#FAF5EE' }
                ]}
                placeholder="Title (optional)"
                placeholderTextColor={paperMode ? '#7A8C84' : Palette.obsidianTextSubtle}
                value={title}
                onChangeText={setTitle}
              />

              {photos.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photosRow}>
                  {photos.map((photo, idx) => (
                    <View key={`${String(photo)}_${idx}`} style={styles.photoThumb}>
                      <Image source={resolveJournalPhotoUri(photo)} style={styles.photoImg} contentFit="cover" transition={150} />
                      <Pressable
                        style={styles.photoRemove}
                        onPress={() => setPhotos(photos.filter((_, i) => i !== idx))}
                        accessibilityLabel="Remove photo"
                      >
                        <X size={11} color="#FAF5EE" />
                      </Pressable>
                    </View>
                  ))}
                </ScrollView>
              )}

              {previewMode ? (
                <FormattedTextView
                  text={body || 'Nothing written yet.'}
                  formats={formats}
                  dumpSnippets={dumpSnippets}
                  fontFamily={fontFamily}
                  isPaperMode={paperMode}
                  onOpenDump={onOpenDump}
                />
              ) : (
                <View style={{ flex: 1 }}>
                  <TextInput
                    ref={bodyInputRef}
                    style={[
                      styles.bodyInput,
                      font(fontFamily, '400'),
                      fontFamily === 'serif' ? { fontSize: 16.5, lineHeight: 25 } : null,
                      paperMode ? { color: '#2B3530' } : { color: '#FAF5EE' }
                    ]}
                    placeholder="Start writing freely..."
                    placeholderTextColor={paperMode ? '#7A8C84' : Palette.obsidianTextSubtle}
                    multiline
                    autoFocus
                    {...(Platform.OS === 'web' ? { value: body } : {})}
                    onChangeText={handleBodyChange}
                    onSelectionChange={handleBodySelectionChange}
                    selection={forcedSelection}
                    textAlignVertical="top"
                  >
                    {Platform.OS === 'web'
                      ? null
                      : editorSpans.map((span, idx) => (
                        <Text key={idx} style={spanTextStyle(span, fontFamily, paperMode)}>
                          {span.text}
                        </Text>
                      ))}
                  </TextInput>

                  {dumpSnippets.length > 0 && (
                    <View style={styles.snippetsContainer}>
                      {dumpSnippets.map((ds, idx) => (
                        <View key={`dump_${idx}`} style={styles.dumpBadge}>
                          <Pressable
                            style={styles.dumpBadgeMain}
                            onPress={onOpenDump}
                            accessibilityLabel="Open Thought Dump"
                          >
                            <Text style={styles.dumpBadgeText} numberOfLines={1}>
                              {ds}
                            </Text>
                            <ThoughtDumpIcon size={12} color={Palette.warmApricot} />
                          </Pressable>
                          <Pressable
                            style={styles.dumpRemoveBtn}
                            onPress={() => setDumpSnippets((prev) => prev.filter((_, i) => i !== idx))}
                            accessibilityLabel="Unlink dump item"
                          >
                            <X size={10} color="#FAF5EE" />
                          </Pressable>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              )}
            </View>
          </ScrollView>

          {showTypographyMenu && (
            <View style={styles.typographyPopover}>
              <View style={styles.popoverSection}>
                <Text style={styles.popoverSectionTitle}>Font</Text>
                <View style={styles.popoverRow}>
                  {(['serif', 'sans', 'mono'] as const).map((f) => (
                    <Pressable
                      key={f}
                      style={[
                        styles.fontOptionPill,
                        fontFamily === f ? styles.fontOptionPillActive : null
                      ]}
                      onPress={() => setFontFamily(f)}
                    >
                      <Text
                        style={[
                          styles.fontOptionPillText,
                          fontFamily === f ? styles.fontOptionPillTextActive : null
                        ]}
                      >
                        {f.toUpperCase()}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={[styles.popoverSection, { marginTop: 12 }]}>
                <Text style={styles.popoverSectionTitle}>Paper Canvas</Text>
                <View style={styles.popoverRow}>
                  <Pressable
                    style={[
                      styles.fontOptionPill,
                      !paperMode ? styles.fontOptionPillActive : null
                    ]}
                    onPress={() => setPaperMode(false)}
                  >
                    <Text style={[styles.fontOptionPillText, !paperMode ? styles.fontOptionPillTextActive : null]}>
                      Obsidian
                    </Text>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.fontOptionPill,
                      paperMode ? styles.fontOptionPillActive : null
                    ]}
                    onPress={() => setPaperMode(true)}
                  >
                    <Text style={[styles.fontOptionPillText, paperMode ? styles.fontOptionPillTextActive : null]}>
                      Warm Paper
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          )}

          {!previewMode && hasSelection && selectedSnippet.trim().length > 0 && (
            <View style={styles.selectionBar}>
              <Pressable
                style={styles.selectionDumpBtn}
                onPress={handleSendSelectionToDump}
                accessibilityLabel="Send to Thought Dump"
              >
                <ThoughtDumpIcon size={14} color="#0C0A09" />
                <Text style={styles.selectionDumpText}>Dump</Text>
              </Pressable>
              <View style={styles.selectionDivider} />
              <Pressable
                style={[
                  styles.selectionFormatBtn,
                  activeFormats.highlight ? styles.selectionFormatBtnActive : null
                ]}
                onPress={() => handleToggleFormat('highlight')}
                accessibilityLabel="Highlight text"
              >
                <Highlighter size={13} color={Palette.warmApricot} />
                <Text style={styles.selectionFormatText}>Highlight</Text>
              </Pressable>
            </View>
          )}

          <View style={[styles.toolbar, paperMode ? styles.toolbarPaper : styles.toolbarDark]}>
            <View style={styles.toolbarLeft}>
              <Pressable
                style={[
                  styles.toolbarBtn,
                  showTypographyMenu ? styles.toolbarBtnActive : null
                ]}
                onPress={() => setShowTypographyMenu((prev) => !prev)}
                accessibilityLabel="Typography and paper menu"
              >
                <Type size={16} color={showTypographyMenu ? Palette.warmApricot : '#A89E96'} />
                <Text style={[styles.toolbarBtnText, showTypographyMenu ? { color: Palette.warmApricot } : null]}>
                  Aa
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.toolbarBtn,
                  activeFormats.bold ? styles.toolbarBtnActive : null
                ]}
                onPress={() => handleToggleFormat('bold')}
                accessibilityLabel="Toggle bold"
              >
                <Bold size={15} color={activeFormats.bold ? Palette.warmApricot : '#A89E96'} />
              </Pressable>

              <Pressable
                style={[
                  styles.toolbarBtn,
                  activeFormats.italic ? styles.toolbarBtnActive : null
                ]}
                onPress={() => handleToggleFormat('italic')}
                accessibilityLabel="Toggle italic"
              >
                <Italic size={15} color={activeFormats.italic ? Palette.warmApricot : '#A89E96'} />
              </Pressable>

              <Pressable
                style={[
                  styles.toolbarBtn,
                  activeFormats.highlight ? styles.toolbarBtnActive : null
                ]}
                onPress={() => handleToggleFormat('highlight')}
                accessibilityLabel="Highlight text"
              >
                <Highlighter size={15} color={activeFormats.highlight ? Palette.warmApricot : '#A89E96'} />
              </Pressable>

              <Pressable
                style={styles.toolbarBtn}
                onPress={handlePickPhoto}
                accessibilityLabel="Attach photo from gallery"
              >
                <ImageIcon size={15} color="#A89E96" />
              </Pressable>

              <Pressable
                style={[
                  styles.toolbarBtn,
                  previewMode ? styles.toolbarBtnActive : null
                ]}
                onPress={() => setPreviewMode((prev) => !prev)}
                accessibilityLabel="Toggle formatted preview"
              >
                {previewMode ? (
                  <Edit3 size={14} color={Palette.warmApricot} />
                ) : (
                  <Eye size={14} color="#A89E96" />
                )}
                <Text style={[styles.toolbarBtnText, previewMode ? { color: Palette.warmApricot } : null]}>
                  {previewMode ? 'Write' : 'Preview'}
                </Text>
              </Pressable>
            </View>

            <Text style={styles.wordCountText}>{wordCount}w</Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    height: '92%',
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  sheetDark: {
    backgroundColor: '#120F16',
  },
  sheetPaper: {
    backgroundColor: '#F4ECE1',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  headerBtn: {
    width: 96,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  cancelText: {
    ...font('sans', '400'),
    fontSize: 14.5,
  },
  headerTitle: {
    ...font('serif', '600'),
    fontSize: 17,
  },
  headerTitleWrap: {
    flex: 1,
    alignItems: 'center',
  },
  headerDate: {
    ...font('sans', '400'),
    fontSize: 11,
    marginTop: 1,
  },
  headerActions: {
    width: 96,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
  },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(200,102,88,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: Radius.full,
  },
  saveBtnDark: {
    backgroundColor: Palette.warmApricot,
  },
  saveBtnPaper: {
    backgroundColor: '#43584E',
  },
  saveBtnDisabled: {
    opacity: 0.35,
  },
  saveBtnTextPaper: {
    color: '#F4ECE1',
  },
  saveBtnText: {
    ...font('sans', '600'),
    fontSize: 13,
    color: '#0C0A09',
  },
  editorScroll: {
    flex: 1,
    paddingHorizontal: 16,
  },
  configStrip: {
    marginTop: 12,
    marginBottom: 4,
  },
  configLabel: {
    ...font('mono', '400'),
    fontSize: 11,
    letterSpacing: 1.0,
    color: '#A89E96',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  pillsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 4,
  },
  modePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  modePillText: {
    ...font('sans', '500'),
    fontSize: 12,
    color: '#FAF5EE',
  },
  folderPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  folderPillActive: {
    backgroundColor: 'rgba(212,163,115,0.18)',
    borderColor: Palette.warmApricot,
  },
  folderPillText: {
    ...font('sans', '400'),
    fontSize: 12,
    color: '#A89E96',
  },
  folderPillTextActive: {
    color: Palette.warmApricot,
    fontWeight: '600',
  },
  paletteRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 4,
  },
  colorDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  colorDotActive: {
    borderWidth: 2,
    borderColor: '#FAF5EE',
  },
  canvas: {
    marginTop: 10,
    borderRadius: Radius.lg,
    padding: 16,
    minHeight: 340,
    borderWidth: 1,
  },
  canvasDark: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderColor: 'rgba(255,255,255,0.06)',
  },
  canvasPaper: {
    backgroundColor: '#EAE1D3',
    borderColor: 'rgba(0,0,0,0.08)',
  },
  titleInput: {
    ...font('serif', '600'),
    fontSize: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
    marginBottom: 12,
  },
  bodyInput: {
    flex: 1,
    fontSize: 15.5,
    lineHeight: 24,
    minHeight: 220,
  },
  photosRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  photoThumb: {
    width: 64,
    height: 64,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  photoImg: {
    width: '100%',
    height: '100%',
  },
  photoRemove: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formattedTextWrapper: {
    paddingVertical: 4,
  },
  formattedTextRoot: {
    fontSize: 15.5,
    lineHeight: 24,
  },
  snippetsContainer: {
    marginTop: 14,
    gap: 6,
  },
  dumpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(212,163,115,0.1)',
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: 'rgba(212,163,115,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  dumpBadgeMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginRight: 6,
  },
  dumpBadgeText: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.warmApricot,
  },
  dumpRemoveBtn: {
    padding: 2,
  },
  typographyPopover: {
    position: 'absolute',
    bottom: 60,
    left: 16,
    right: 16,
    backgroundColor: '#1E1924',
    borderRadius: Radius.md,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    zIndex: 10,
  },
  popoverSection: {
  },
  popoverSectionTitle: {
    ...font('mono', '400'),
    fontSize: 11,
    letterSpacing: 1.0,
    color: '#A89E96',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  popoverRow: {
    flexDirection: 'row',
    gap: 8,
  },
  fontOptionPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 7,
    borderRadius: Radius.sm,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  fontOptionPillActive: {
    backgroundColor: 'rgba(212,163,115,0.2)',
    borderColor: Palette.warmApricot,
  },
  fontOptionPillText: {
    ...font('sans', '500'),
    fontSize: 12,
    color: '#A89E96',
  },
  fontOptionPillTextActive: {
    color: Palette.warmApricot,
    fontWeight: '600',
  },
  selectionBar: {
    position: 'absolute',
    bottom: 58,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF5EE',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.full,
    gap: 8,
    zIndex: 9,
  },
  selectionDumpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  selectionDumpText: {
    ...font('sans', '600'),
    fontSize: 12,
    color: '#0C0A09',
  },
  selectionDivider: {
    width: 1,
    height: 14,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  selectionFormatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  selectionFormatBtnActive: {
    backgroundColor: 'rgba(212,163,115,0.25)',
  },
  selectionFormatText: {
    ...font('sans', '500'),
    fontSize: 11.5,
    color: '#0C0A09',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  toolbarDark: {
    backgroundColor: '#120F16',
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  toolbarPaper: {
    backgroundColor: '#F4ECE1',
    borderTopColor: 'rgba(0,0,0,0.08)',
  },
  toolbarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  toolbarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  toolbarBtnActive: {
    backgroundColor: 'rgba(212,163,115,0.15)',
    borderColor: Palette.warmApricot,
  },
  toolbarBtnText: {
    ...font('mono', '500'),
    fontSize: 12,
    color: '#A89E96',
  },
  wordCountText: {
    ...font('mono', '400'),
    fontSize: 11,
    color: '#A89E96',
  },
});
